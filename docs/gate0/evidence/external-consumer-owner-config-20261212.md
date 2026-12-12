# External consumer, provider configuration and Owner readiness audit

- Task: `G0-API-EXTERNAL-CONSUMERS-065`
- Timestamp: 2026-12-12T21:40:20+07:00 (Asia/Jakarta)
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Repository main: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
- Audit branch before this evidence: `13c44ad4daeddc4cb0c6094f568d38644e18f492`
- Worker snapshot: `biner` v65, 100% traffic; deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 1. Deployed Worker architecture

Cloudflare `workers_diagram` read-only snapshot (2026-12-12T14:40:01.978Z):
- Worker `biner` is reached through custom domain `biner.my.id` and `biner.premiumdigital-id.workers.dev`.
- Resource binding `DB` points to the existing D1 `biner-db`.
- No named incoming service binding, queue, schedule or other Worker caller was discovered in the one-hop configuration scan; discovery coverage for Worker settings, deployed bindings, routes, domains, queues and incoming services was complete. This is configuration discovery, not proof that no external HTTP caller exists.
- No new resource, route or binding was created.

## 2. Cloudflare Worker configuration — names only

Read-only GET of Worker script secrets/settings; secret values were not requested or printed.

Present secret binding names:
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

D1 binding:
- `DB`

No plain-text `vars` were returned.

Not present by name:
- `OWNER_USERNAME`
- `OWNER_PASSWORD`
- `BINER_BOOTSTRAP_KEY`
- `DIPAY_API_KEY`
- `DIPAY_SANDBOX_API_KEY`
- `DIPAY_MODE`
- `DIPAY_FEE_BY`
- `DIPAY_QRIS_TYPE`

## 3. External provider and callback map from current-main source

### Google OAuth
- Browser redirect starts through `GET /api/auth/google/start`.
- Browser returns to `GET /api/auth/google/callback`.
- `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` secret bindings are present.
- `GOOGLE_REDIRECT_URI` is optional; source defaults to `https://biner.my.id/api/auth/google/callback`.
- Flow uses state, nonce, PKCE S256, Google JWKS signature validation, issuer/audience/expiry checks and verified-email requirement.
- This is an OAuth browser redirect, not a server-to-server callback API consumer.

### Dipay
- Outbound provider base: `https://www.dipayuk.com/api`; invoice creation calls `/create`.
- Inbound server-to-server endpoint: `POST https://biner.my.id/api/dipay/callback`.
- Callback signature is HMAC-SHA256 using the mode-specific Dipay API key; the code reads `X-Dipay-Signature`.
- `DIPAY_MODE` defaults to sandbox when absent. Sandbox callback/invoice requires `DIPAY_SANDBOX_API_KEY`; live mode requires `DIPAY_API_KEY`.
- Neither key nor the mode variable is configured in current Worker settings. The callback returns `503 DIPAY_CREDENTIALS_MISSING`; sandbox invoice creation also returns 503 before outbound provider request.
- Prior seven-day telemetry recorded two `POST /api/dipay/invoices` attempts with HTTP 503. A Dipay callback event count was not queried in this run and remains BELUM DIKETAHUI.
- The legacy payment route remains in source, but provider credentials are absent. It is outside the locked non-cash BINER v1.1 product scope and must not be treated as a usable Member capability.

### Other consumers
- No additional inbound private/no-Origin HTTP consumer was established from deployed Worker bindings, current-main source or the previously captured seven-day telemetry. This is not proof of absence; unobserved callers remain BELUM DIKETAHUI.
- Market-data HTTP providers are outbound reference-data dependencies, not callers of BINER API endpoints.

## 4. Owner bootstrap readiness — aggregate-only production check

Current-main source:
- `controlLogin(..., 'owner')` returns HTTP 503 / `CONTROL_LOGIN_NOT_CONFIGURED` when `OWNER_USERNAME` and `OWNER_PASSWORD` are absent.
- `POST /api/owner/bootstrap` requires an authenticated non-Owner session and `BINER_BOOTSTRAP_KEY`; the first successful call inserts the singleton `owner_guard` row and promotes that user to Owner.
- Current Worker settings contain neither Owner credential secret nor bootstrap-key binding.

Production D1 SELECT-only evidence:
- Aggregate query over `users`: total users 4; active Owner 0; active Admin 1; active User 3.
- `owner_guard` row count: 0.
- D1 Studio metadata: `rowsWritten=0`; no production data was modified.

Conclusion: production has no active Owner and no configured Owner login/bootstrap credential. Owner administration, recovery and Owner-only policy controls cannot be proven available. This is a critical Gate 0 blocker. No Owner account was created and no secret was changed.

## 5. Gate 0 assessment

- Google OAuth configuration: secret names present; source flow includes state/nonce/PKCE and ID-token validation. Actual login success with current credential values was not tested.
- Dipay integration: unconfigured and outside the locked product scope; legacy routes remain in source.
- Owner bootstrap: NOT READY; active Owner count zero, guard empty, required secret names absent.
- Private/no-Origin consumers: Dipay is the only explicit server-to-server callback route in source; observed callback traffic and any private consumer beyond it remain BELUM DIKETAHUI.
- Gate 0 remains NO-GO because Owner readiness and external-consumer ownership are not fully evidenced.

## 6. Safety and next action

- All Cloudflare calls were GET-only; D1 queries were SELECT-only.
- No secret values were read; no secrets, users, roles, sessions, D1 data, Worker versions, routes, rulesets or production settings were changed.
- `rows_written=0`; `changed_db=false`.
- Next exact task: `G0-AUTH-OWNER-BOOTSTRAP-QA-066` — validate the existing bootstrap path with a synthetic QA user, synthetic bootstrap key and isolated D1/mock transaction; verify one-winner guard behavior and fail-closed behavior with no key. Do not provision or promote a production user during Gate 0.
