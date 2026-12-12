# API Rate Limit, Retry, Idempotency and Error Contract Audit — Gate 0

**Task ID:** G0-API-CONTRACT-036  
**Inspection time:** 2026-12-12T14:45:00+07:00 (Asia/Jakarta)  
**Authoritative package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository:** aryaandrayugabali01-hue/bin  
**Main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Sources:** `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`; `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0`; `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`.

## 1. Standard error envelope

- `fail(message,status=400,code='BAD_REQUEST')` returns `{ok:false,error:{code,message}}` with the supplied HTTP status.
- `json()` adds `Content-Type: application/json` and `Cache-Control: no-store`.
- Worker-level catch maps `error.status` or 500, uses `error.code` or `REQUEST_FAILED`, and returns a generic server message for 5xx.
- Invalid JSON throws status 400 without a specific code; it is surfaced as `REQUEST_FAILED`.
- Many validation failures use default `BAD_REQUEST`; some business errors have explicit codes (for example `UNAUTHENTICATED`, `FORBIDDEN`, `RATE_LIMITED`, `TRADE_RATE_LIMITED`, `MISSING_IDEMPOTENCY_KEY`, `INVALID_IDEMPOTENCY_KEY`, `IDEMPOTENCY_KEY_REUSED`, `IDEMPOTENCY_IN_PROGRESS`).
- No explicit 405 method-not-allowed envelope was found; unsupported path/method falls through to 404 `NOT_FOUND` or the route's own not-found response.

## 2. Rate limits

| Endpoint family | Key/scope | Threshold/window | Response | Test evidence |
|---|---|---|---|---|
| Password register/login | `CF-Connecting-IP + normalized identifier` | 8 failed attempts within 900 seconds; block 900 seconds after threshold; successful login/registration clears attempts | 429 `RATE_LIMITED` | `auth-runtime.test.mjs` covers auth/session flows, but no dedicated threshold/expiry test was found |
| Admin/Owner control login | `role + CF-Connecting-IP` (username not part of key) | Same shared 8-failure / 15-minute block | 429 `RATE_LIMITED` | No dedicated control-login threshold test found |
| Legacy trade open | authenticated `user_id` | 30 requests per 60 seconds | 429 `TRADE_RATE_LIMITED` | `trade-rate-limit-runtime.test.mjs` asserts the 31st request is rejected |
| Other Member reads/writes, Admin/Owner operations, public MOU, Dipay callback | No generic route-level limiter found | **BELUM DIKETAHUI / no source limit** | No standard rate-limit response | No dedicated endpoint abuse test found |

The trade limiter computes a `retryAfter` number of seconds from the window reset, but the caller does not use it. Neither auth nor trade limit responses include a `Retry-After`, `RateLimit-Limit`, or `RateLimit-Remaining` header.

## 3. Idempotency and retry behavior

- `Idempotency-Key` is required for balance-changing operations using the shared helper; accepted length 16–128, characters `A-Z a-z 0-9 . _ : -`.
- Key scope: `(user_id, operation, idempotency_key)`; request payload is hashed.
- Same key + same payload + COMPLETED replays stored response with `replayed:true`.
- Same key + different payload returns 409 `IDEMPOTENCY_KEY_REUSED`.
- Existing PROCESSING returns 409 `IDEMPOTENCY_IN_PROGRESS`.
- Operations using the helper: Dipay invoice, deposit, withdrawal, exchange, trade-open, trade-settlement and Admin wallet adjustment.
- `runIdempotentBatch` releases PROCESSING after a caught D1 batch exception. No generic HTTP/client retry is implemented. `src/ui.js:3378` sends the key and throws an Error for non-2xx responses; it does not retry.
- The PROCESSING row has no lease/expiry/sweeper. Abrupt Worker interruption after ticket creation but before local atomic batch can strand a key; existing source/QA reproduction is documented in API inventory Run 20 supplemental.
- Dipay invoice creation is different: external provider create occurs before the local D1 batch. A crash after provider creation but before persistence can orphan a provider invoice; do not automatically retry without provider idempotency or lookup-by-ref evidence. Provider support for either remains BELUM DIKETAHUI.
- Provider fetches use timeouts (FX 5s, Dipay 12s, market candles 7s, ticker 5s) and market host/provider fallback. These are not general retries; no exponential retry/backoff loop was found.
- Google OIDC discovery/JWKS/token fetches do not show a configured timeout in the inspected source.

## 4. CORS, transport and security

- Browser API helper uses relative paths and `credentials:'include'`; CSP `connect-src 'self'`.
- MOU iframe message bridge checks `event.origin === location.origin`.
- No CORS allowlist, `Access-Control-Allow-*` headers or OPTIONS handler exists. Read-only production preflight in CI #553 returned 403 at Cloudflare edge and no CORS headers; the edge rule causing 403 remains BELUM DIKETAHUI.
- API JSON responses use `Cache-Control: no-store`; cookies are role-separated for Member/Admin/Owner.
- Secret values are not part of this inspection.

## 5. Existing test coverage and gaps

| Test | What it covers | What it does not cover |
|---|---|---|
| `trade-rate-limit-runtime.test.mjs` | 31st trade-open request from same User returns 429 `TRADE_RATE_LIMITED` | `Retry-After` header, reset boundary, cross-user isolation under concurrent load |
| `auth-runtime.test.mjs` | Registration/login, role-specific control sessions | 8-attempt threshold, 900-second expiry, lockout key isolation |
| `idempotency-batch-failure.test.mjs` | Caught D1 batch exception releases PROCESSING for withdrawal/exchange/Admin wallet adjustment | Abrupt interruption before batch, Dipay provider-created/local-persist-failed recovery |
| `dipay-callback.test.mjs` | HMAC, missing key, invalid method, fail-closed callback | Provider create idempotency, provider lookup by ref, callback/create crash reconciliation |
| `gate0-api-cors-preflight.test.mjs` | Read-only OPTIONS probe; confirms no CORS allow headers | Exact Worker-level preflight response; edge 403 source |

## 6. Gate 0 impact

- Current API route family inventory remains source-based; complete machine-readable OpenAPI schemas are not present.
- Rate-limit/error/retry/idempotency behavior is mapped above. No generic retry is safe for legacy provider side effects.
- No code/config change, no new rate-limit rule, no header change.
- No production API mutation, D1 write, migration, balance, ledger, round, settlement, user/session or secret change.
- **Task result:** source rate-limit/retry/error contract COMPLETED; test coverage gaps documented.
- **Gate 0:** NO-GO because Owner readiness, Koin API/schema/outcome, public visual acceptance, external consumer ownership and recovery retention remain incomplete.
