# Run 90 — G0-API-CORS-SECURITY-090

- **Timestamp:** 2026-12-13T00:32:03.400+07:00 (Asia/Jakarta) / 2026-12-12T17:32:03.400Z (UTC)
- **Authoritative package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- **Package verification:** ZIP integrity PASS; 64/64 manifest payload SHA-256/byte-length checks PASS; README SHA-256 `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.
- **Repository:** main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch `audit/gate0-v11` parent `0e84e3138b4890cc5165c63b1325de06ef99c11c`.
- **Production:** Worker `biner` v65 active 100%; D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## CORS and request-origin handling

- Current main `src/index.js` defines `CORS_HEADERS` at lines 63-68, but the object contains only security headers: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and `Permissions-Policy`. It contains no `Access-Control-Allow-Origin`, `Access-Control-Allow-Credentials`, `Access-Control-Allow-Headers`, or `Access-Control-Allow-Methods`.
- The common `response()` helper applies those headers to all Worker responses (`70-74`). The name `CORS_HEADERS` is therefore misleading; no CORS allowlist is implemented in this source.
- No explicit `OPTIONS`/preflight handler was found in `routeApi`; no `Origin`, `Referer`, `Sec-Fetch-Site`, or CSRF-token validation was found in the inspected request path. Cross-origin browser API access is not enabled by response headers; server-side Origin enforcement is also not evidenced.
- Session cookies are `HttpOnly; Secure; SameSite=Lax; Path=/` by default; Owner session uses `SameSite=Strict` (`sessionCookie`, `src/index.js:236-238`; Owner cookie call at `584`). This is a browser cookie mitigation, not an explicit CSRF-token/Origin check.

## Security headers and cache

- Common responses carry `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and `Permissions-Policy` (`63-75`).
- JSON responses default to `Cache-Control: no-store` (`73-75`).
- CSP is set on legal pages, MOU pages and main app HTML (`src/index.js:2037-2041,2069-2075,2079-2084`).
- No `Strict-Transport-Security` header is set in Worker source. Cloudflare zone-level HSTS configuration is **BELUM DIKETAHUI**.

## Rate limit and retry behavior

- Auth/registration limiter uses D1 `auth_attempts`: failures increment a 15-minute window; the 8th attempt sets `blocked_until=now+900s`; successful auth clears the key (`src/index.js:587-604`).
- Registration key is IP-only (`992-995`); Member login key is IP + normalized email/phone (`1039-1049`); Admin/Owner control login key is role + IP (`551-574`).
- Trade-open limiter is per `user_id`, 30 requests per 60 seconds, using `trade_open_rate_limits` (`339-350`, migration `0012_trade_open_rate_limit.sql`). The 31st request returns 429 `TRADE_RATE_LIMITED` (`1413-1416`).
- No `Retry-After` response header was found for 429 responses; the body contains a retry message only. No general IP/API rate limiter was found for `/api/market`, `/api/health`, `/api/config`, public MOU signing, or the Dipay callback. The callback relies on HMAC for `invoice.paid`; event=test is acknowledged separately.
- No provider-specific retry/backoff or 429 `Retry-After` handling was found in the API request paths audited here.

## Test coverage

- `tests/trade-rate-limit-runtime.test.mjs` verifies the 31st trade-open request is rejected with 429 `TRADE_RATE_LIMITED`.
- `tests/auth-runtime.test.mjs` fake D1 models auth_attempts increment/reset, but no dedicated test for the exact 8-attempt/900-second block threshold was found.
- No dedicated CORS/preflight/Origin/CSRF test file was found in current main. No test asserts `OPTIONS` behavior or `Retry-After` headers.
- Latest candidate CI #589 on PR #41 passed 349/349, but that run is not a dedicated CORS/CSRF coverage result.

## Decision

- Source-level CORS/security/rate-limit mapping is **COMPLETE**.
- CORS is not enabled in Worker source; app is same-origin. Server-side Origin/CSRF enforcement is absent from inspected source; SameSite cookies provide browser mitigation. HSTS edge configuration and any Cloudflare-level WAF/rate limiting are **BELUM DIKETAHUI**.
- Rate limits exist for auth and trade opening, but no global API limit and no `Retry-After` header are evidenced. CORS/CSRF and general API abuse coverage remain a Gate 0 security gap.
- API/security matrix remains **PARTIAL / NO-GO**. No auth or API code was changed during this audit.

## Change boundary

No source, public/auth page, main, production Worker, D1 schema/data, session, user, role, balance, ledger, round, settlement, or secret was changed. This is a source/test inventory only.
