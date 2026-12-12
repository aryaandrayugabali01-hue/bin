# API CSRF, request-body, method and rate-limit audit

- Task: `G0-API-CSRF-BODY-SECURITY-062`
- Audit timestamp: 2026-12-12T21:33:30+07:00 (Asia/Jakarta)
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Repository: `aryaandrayugabali01-hue/bin`
- Current main: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
- Audit branch before this run: `11eecdd49fcf8deb1f43982b468d3ef66d9bfb46`
- Production Worker: `biner`, v65, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, 100% traffic.
- D1: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Source evidence: `src/index.js` main blob `3404333204784e93bfa5aaba4bcc00dd12041dae`; `wrangler.jsonc` main blob `e413ba3f6f7005e860617ee98336f97a177cdfd5`.

## 1. Verification results

| Check | Evidence | Result |
|---|---|---|
| ZIP SHA and integrity | exact package hash + `unzip -t` | PASS |
| Main and audit branch identity | GitHub commit/branch API | PASS |
| D1 identity/schema | Cloudflare GET database + one `sqlite_master` SELECT | PASS |
| D1 read safety | D1 Studio metadata `rowsWritten=0`; no DML/DDL call | PASS |
| Origin header enforcement | full current-main source scan | Not present |
| Referer enforcement | full current-main source scan | Not present |
| CSRF token middleware | full current-main source scan | Not present |
| JSON request body ceiling | `readJson` source and route call sites | Not present globally |
| OPTIONS handling | routeApi method scan | Not present |
| Explicit 405 behavior | current-main source scan | only Dipay callback |
| Rate-limit coverage | call-site scan | auth + trade-open only |
| Source static assertions | 14 assertions against pinned main blob | 14/14 PASS |
| Pre-fix parser reproduction | exact pre-fix helper behavior, Node 22 synthetic Request | 3/3 PASS |
| Candidate PR CI | PR #42, run #570, commit `9c82e78026a9c23e6963f3b88e0338010d7f0281` | PASS; validation success, production deploy SKIPPED |

## 2. CSRF and browser-origin controls

- `CORS_HEADERS` at `src/index.js:63–68` contains response security headers, not an allow-origin policy.
- `sessionCookie` at `src/index.js:236–237` sets Secure and HttpOnly; default User/Admin cookie policy is SameSite=Lax, Owner login passes Strict.
- No `request.headers.get('Origin')`, Referer check, CSRF token, or Sec-Fetch-Site validation exists in current main.
- `routeApi` at `src/index.js:905–911` has no OPTIONS branch. The same-origin UI helper and CSP are already mapped in Run 61.
- Public MOU signing uses a UUID bearer capability and does not require a session cookie; its conditional update `WHERE id=? AND status='PENDING_SIGNATURE'` prevents a second successful state transition.
- Assessment: explicit CSRF defense-in-depth is absent. A direct exploitable browser CSRF path was **not demonstrated** in this run: current API requests are JSON, current same-origin/CORS policy does not grant cross-origin JavaScript access, and session cookies are SameSite=Lax/Strict. Same-site untrusted subdomain behavior and private consumers remain BELUM DIKETAHUI. Do not mark CSRF closed.

## 3. Request-body limits and reproduced behavior

Current main:
- `readJson(request)` at `src/index.js:79–82` delegates directly to `request.json()`; it does not inspect Content-Length or cap streamed bytes.
- Public `POST /api/public/mous/:id/sign` calls `readJson` before checking `signatureDataUrl.length <= 600000` at `src/index.js:921–927`. Therefore that field check occurs after the complete JSON body has been parsed.
- Deposit proof validation has a decoded-file limit of 1,350,000 bytes, but it also runs after JSON parsing.
- Dipay callback reads `request.text()` before checking its 65,536-character ceiling; this is a post-buffer validation, not an ingress streaming limit.
- Synthetic reproduction using the exact pre-fix `readJson` helper: a 2 MiB JSON body with an unrelated padding field was parsed; valid JSON with `Content-Type: text/plain` was accepted; malformed JSON mapped to 400. This is a helper-level reproduction, not a load test against the production Worker.

Candidate remediation:
- PR #42: [fix(api): bound public MOU signing request body](https://github.com/aryaandrayugabali01-hue/bin/pull/42).
- Branch: `fix/gate0-public-mou-body-limit`; head commit `9c82e78026a9c23e6963f3b88e0338010d7f0281`.
- Adds a streaming 700 KiB ceiling to the unauthenticated public MOU signing endpoint only. The cap exceeds the existing 600,000-character signature-field ceiling plus normal recipient fields.
- Rejects declared Content-Length and streamed overflow with HTTP 413 / `PAYLOAD_TOO_LARGE` before D1 access.
- Four regression tests cover streamed overflow, declared overflow, in-limit validation, and malformed JSON.
- GitHub Actions run #570 passed `npm run check && npm test`; the production deploy job was skipped. PR remains draft/unmerged. No production code changed.
- Scope limitation: other routes using default `readJson(request)`, including public auth/control-login routes, remain unbounded pending their own route-specific review.

## 4. Method handling

- Dipay callback is dispatched before the common route tree and explicitly rejects non-POST methods with HTTP 405 / `METHOD_NOT_ALLOWED` (source around `src/index.js:751`).
- Other routes are implemented as path-and-method conditions. There is no common method allowlist, consistent 405 response, or `Allow` header. Unsupported methods generally fall through to the generic 404 or authentication/authorization path.
- OPTIONS is not handled in Worker source. Prior edge preflight 403 is not evidence of a Worker-generated 405/403 contract.
- Assessment: inconsistent API method contract; no production change made.

## 5. Rate-limit coverage

- Auth failure limiter: 8 failures in a 900-second window, keyed by IP + identifier for User login, IP for registration, and IP + role for control login. Source: `src/index.js:553–605, 991–995, 1028, 1041–1048`.
- Trade-open limiter: 30 requests per User per 60 seconds. Source: `src/index.js:339–350, 1413–1415`.
- No general API limiter or per-route limiter was found for public MOU signing, Dipay invoice creation/callback, profile/password changes, notifications, deposit/withdrawal/exchange, Owner controls, or Admin/Owner mutation routes.
- Idempotency keys on selected financial mutations are duplicate protection, not a request-rate limit.
- Cloudflare edge rules from Run 61 include only a leaked-credential-specific rule; no generic API edge rate limit was found.

## 6. Production D1 snapshot

- Cloudflare D1 database metadata confirms `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 19 application tables.
- Read-only `sqlite_master` query returned 19 application tables plus Cloudflare internal `_cf_KV`.
- D1 Studio reports `rowsWritten=0`. No production D1 statement other than SELECT was issued; `changed_db=false`.

## 7. Decision and next work

- API security remains PARTIAL / NO-GO.
- Confirmed gap: global JSON body parsing has no application-level cap; the public MOU path has a candidate-only fix in PR #42.
- Remaining: auth/control-login body limits; general per-route abuse/rate-limit matrix; consistent method contract; explicit CSRF/origin policy after consumer inventory; same-site subdomain and private/no-Origin consumers.
- Next exact task: `G0-API-AUTH-BODY-LIMIT-063` — inspect auth/control-login request payload contracts, set route-specific safe ceilings on a candidate branch, add runtime tests, and validate by PR CI. Keep current production and approved pages unchanged.
