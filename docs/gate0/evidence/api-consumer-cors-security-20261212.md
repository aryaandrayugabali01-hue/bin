# API Consumer, CORS and Edge Security Supplement — Run 61

**Task ID:** G0-API-EXTERNAL-CONSUMERS-061  
**Captured:** 2026-12-12T20:34:40+07:00 (Asia/Jakarta)  
**Authoritative package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository:** aryaandrayugabali01-hue/bin  
**Main commit:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Audit branch parent:** 7b7634d047958777c0eab28bbd942260f4ee476a  
**Worker snapshot:** biner v65; deployment 96b26110-9432-4d9d-915b-2e7193fd9c54; source version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5.

## 1. Scope and method

Read-only source/configuration and Cloudflare Observability review. Telemetry queries used the cloudflare-workers dataset, Worker filter biner, dry=true, and a seven-day window from 2026-12-05T13:29:00Z through 2026-12-12T13:29:00Z. Raw IP addresses, cookies, user-agent strings, request bodies, email addresses and personal records were not retained. No production API mutation or D1 statement was issued.

## 2. Source-level browser API contract

- Current main source blob: src/index.js 3404333204784e93bfa5aaba4bcc00dd12041dae; src/ui.js 69928dc7dc539207d15e042b90d11c15574256d0; wrangler.jsonc e413ba3f6f7005e860617ee98336f97a177cdfd5.
- src/index.js:63–72 defines CORS_HEADERS, but it contains only X-Content-Type-Options, Referrer-Policy, X-Frame-Options and Permissions-Policy. No Access-Control-Allow-Origin, Access-Control-Allow-Methods, Access-Control-Allow-Headers or Vary: Origin is present.
- src/index.js:905–911 begins routeApi, normalizes the URL path and method, and dispatches handlers. No OPTIONS/preflight branch is present. A source scan found no Origin, Referer or CSRF-token enforcement in routeApi.
- src/ui.js:3378 calls fetch with a relative path and credentials include. It does not configure an external API base URL.
- src/index.js:2074 and 2083 set Content-Security-Policy connect-src self for the main app and MOU page. src/ui.js:4817 rejects MOU iframe postMessage messages unless event.origin equals location.origin.
- Session cookie helper src/index.js:236–237 sets HttpOnly, Secure and SameSite=Lax by default. This limits some cross-site cookie transmission but is not an explicit CSRF token or Origin-validation middleware.
- Public MOU signing route src/index.js:921 onward uses a UUID bearer capability, validates the payload, and conditionally changes PENDING_SIGNATURE to SIGNED. No Origin/Referer check or route-specific rate limiter was found in the handler. The conditional state update prevents a second successful signature but does not identify the caller.
- Google OAuth callback is a redirect-based inbound flow, not a browser API CORS consumer. Dipay callback is a server-to-server HMAC path, not a browser CORS consumer.

**Source conclusion:** bundled browser API access is same-origin-only. Cross-origin browser JavaScript cannot read authenticated API responses under the current source/CSP contract.

## 3. Seven-day Worker telemetry

### Same-origin API events

The read-only events query returned 1,126 matching same-origin API events (query run pforaremr71ibyop5q9320p1). High-volume examples:

| Method and route | Observed events | Status |
|---|---:|---:|
| GET /api/market | 408 | 200 |
| GET /api/auth/me | 315 | 401 |
| GET /api/notifications | 96 | 200 |
| GET /api/auth/me | 64 | 200 |
| GET /api/admin/login | 34 | 401 |
| GET /api/wallet | 32 | 200 |
| GET /api/transactions | 32 | 200 |
| GET /api/trading/positions | 32 | 200 |
| GET /api/admin/trades | 5 | 200 |
| GET /api/admin/withdrawals | 5 | 200 |
| GET /api/admin/mous | 5 | 200 |
| GET /api/admin/deposits | 5 | 200 |
| POST /api/dipay/invoices | 2 | 503 |

The wallet, transaction and position reads are consistent with the current-main Member refresh() source calls. They are legacy economic-asset dependencies, not Koin APIs. The two invoice POST responses were 503; no invoice creation or payment success is inferred.

### Cross-site API events

The filtered events query returned 8 cross-site API events (query run sekl3zo343nvz7r9knhpthen):

- Four GET /api/health returned HTTP 200 with Sec-Fetch-Site=cross-site and no Origin or Referer header. The route is public and returns service/database mode and integration readiness.
- Four GET /api/auth/google/callback returned HTTP 302 with Referer host accounts.google.com and no Origin header. This is consistent with the expected Google OAuth redirect callback.
- No other cross-site API route was present in this filtered event result.
- A separate Worker telemetry query found zero OPTIONS API events in the same window (query run 0sm67o13ter0qszrdtzs6wwj). The earlier candidate CI #553 preflight probe returned HTTP 403 with no CORS allow headers at the Cloudflare edge; that status was not attributed to the Worker route.

The cross-site requests do not demonstrate an external browser API client. Private/server-to-server callers without Origin, undocumented callers outside the repository, and callers outside the seven-day observation window remain BELUM DIKETAHUI.

## 4. Cloudflare edge response-header and rate-limit configuration

Read-only zone ruleset inventory returned five active rulesets. No http_response_headers_transform phase ruleset was present. The custom http_ratelimit ruleset contains one enabled rule for leaked-credential detection only: five requests per ten seconds, keyed by source IP and colo. No general API endpoint rate-limit rule was present in the zone ruleset inventory.

Read-only zone settings:

| Setting | Observed value | Security meaning |
|---|---|---|
| always_use_https | off | Zone-level HTTPS redirect is not enabled |
| automatic_https_rewrites | on | Rewriting embedded HTTP links is not equivalent to redirecting HTTP requests |
| security_header.strict_transport_security.enabled | false | HSTS is disabled; max_age is 0 |
| security_header.nosniff | false | Zone-level nosniff setting is off; Worker source separately adds X-Content-Type-Options: nosniff |
| min_tls_version | 1.0 | Legacy TLS versions remain permitted by the configured minimum |
| ssl | full | Cloudflare-to-origin mode |
| tls_1_3 | on | TLS 1.3 is enabled |

The Worker does not add Strict-Transport-Security in its response helper. HTTPS redirect, HSTS and minimum TLS are therefore material edge-hardening gaps in the observed configuration. No zone setting, ruleset, CORS rule or Worker configuration was changed.

## 5. Findings and Gate 0 decision

1. **CORS:** verified same-origin-only. No CORS allowlist, no OPTIONS handler, and no response-header transform ruleset were found.
2. **Observed consumers:** bundled same-origin Member/Admin UI, Google OAuth redirect, public MOU UUID capability, and the intended Dipay HMAC callback. Same-origin telemetry still shows legacy Member wallet/transaction/position dependencies on current main.
3. **External consumers:** no cross-site browser API client was identified in the seven-day event sample. Private/non-GitHub and server-to-server clients remain BELUM DIKETAHUI; the evidence does not justify retiring legacy Admin/Owner routes.
4. **CSRF:** session cookies are Secure/HttpOnly/SameSite=Lax, but no explicit Origin/Referer or CSRF-token enforcement was found. Public MOU signing is a separate UUID-capability endpoint and has no caller-origin check.
5. **Edge security:** HTTPS redirect is off, HSTS is disabled, minimum TLS is 1.0, and there is no general API edge rate-limit rule. Treat this as a HIGH security-hardening risk; remediation requires separate change control and regression verification.

**Task result:** source CORS contract and current observed cross-site traffic are verified; external no-Origin/private caller ownership remains BELUM DIKETAHUI. API consumer/CORS inventory is PARTIAL, not complete. **Overall Gate 0 remains NO-GO.**

## 6. Safety boundary

- No source code, public page, auth page, Worker version, route, zone setting, ruleset, D1 schema/data, balance, ledger, round, settlement, user, session or secret was changed.
- No D1 query/write or deployment was issued; rows_written=0 and changed_db=false.
- All Cloudflare requests in this run were read-only GETs or dry=true Observability queries.
