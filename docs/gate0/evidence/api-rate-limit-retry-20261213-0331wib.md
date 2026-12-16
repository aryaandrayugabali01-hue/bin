# Gate 0 Evidence — API Rate Limit and Retry-After

**Task:** `G0-API-RATE-LIMIT-RETRY-099`  
**Captured:** 2026-12-13 03:31 Asia/Jakarta  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Candidate:** PR [#40](https://github.com/aryaandrayugabali01-hue/bin/pull/40), branch `fix/gate0-owner-bootstrap-session-main-current`, head `e04c58c2fc9c8532ebb313a3500551f707d2c460` (OPEN / DRAFT / UNMERGED).

## 1. Current-main rate-limit behavior (source evidence)

Source: `src/index.js`, blob `3404333204784e93bfa5aaba4bcc00dd12041dae`.

- User login: key is `CF-Connecting-IP + identifier`; eight failed attempts are recorded in a 900-second window, with a 900-second lockout after the eighth failure. Successful login deletes the key row.
- Registration: key is the client IP; attempts are consumed before registration field validation. The same eight-failure / 900-second lockout applies; successful registration clears the key.
- Admin and Owner control login: key is role + client IP; the same threshold applies; successful control login clears the key.
- Trade opening: `consumeTradeOpenRateLimit` allows 30 requests per user per 60 seconds and already calculates `retryAfter`, but the current-main 429 response does not emit the value.
- The current-main `fail()` helper cannot pass extra response headers. Auth 429 responses do not emit `Retry-After`.
- Auth window rollover uses `elapsed > 900`; an exact 900-second boundary does not reset the counter and can immediately re-lock if all eight failures occurred within the same second.

Relevant current-main source ranges: `fail` 76–78; trade limiter 339–350; control login 552–553; auth limiter 587–604; registration 994; Member login 1041; trade open 1413–1415.

## 2. Candidate implementation committed

Candidate source blob: `75e7d52a2bc55284a074dbc3be079bbcd1cac11e`.

- `fail(message,status,code,headers)` now forwards response headers.
- `authBlocked()` returns remaining lockout seconds rather than a boolean.
- Admin/Owner control login, Member login, and registration return HTTP 429 with `Retry-After: <delta-seconds>`.
- Auth window rollover now uses `>= 900` and clears `blocked_until` when a new window begins.
- Trade-open 429 now emits the existing computed `rate.retryAfter` as `Retry-After`.
- No new schema or migration is required.

Candidate source commit: `13bd7996c08edfa0687429b35f58c129b2dcd177`.

## 3. Regression tests committed

- `tests/owner-bootstrap-local-d1.integration.test.mjs`, blob `260d4a0f6c8cb6f2de95722fc9b0aaa077f2264d`: synthetic Admin control-login test verifies eight 401 responses, ninth 429, Retry-After, exact 900-second window reset, and successful-login counter reset. The same local-D1 Worker test verifies the registration and Member-login thresholds and Retry-After.
- `tests/trade-rate-limit-runtime.test.mjs`, blob `31e092302df74aac3e7855cf1e6a4b40bdff271d`: verifies the 30/60-second allowance, 31st-request 429 with Retry-After, and fresh-window reset.
- Test commits: `ed7889a465b44fecfe27ea5b7f807aeac86c9bc8` and `e04c58c2fc9c8532ebb313a3500551f707d2c460`.

**Validation status:** exact candidate head `e04c58c2fc9c8532ebb313a3500551f707d2c460` has no GitHub Actions run/status check at evidence capture. The pre-existing PR #40 CI #590 (419/419) predates these rate-limit changes and is not counted as validation of this patch. New checks are **PENDING CI**. No local test run is claimed.

## 4. Uncovered endpoints and edge controls

Fresh read-only Cloudflare zone/ruleset inspection for `biner.my.id` found five zone rulesets and one enabled `http_ratelimit` rule: leaked-credential matches only, five requests per ten seconds per source IP + colo, ten-second mitigation. No general `/api/*` rate-limit rule was found.

Current-main source scan found no application-level general limiter for public market/health/config reads, public MOU signing, Dipay callback, or OAuth callback paths. External caller inventories and provider retry semantics remain **BELUM DIKETAHUI**; do not impose a webhook limit without that evidence.

Production D1 read-only query returned zero rows in both `auth_attempts` and `trade_open_rate_limits`. Query metadata: `rows_written=0`; `changed_db=false`.

## 5. Gate 0 result and safety

- Rate-limit source inventory: COMPLETE for the current source call sites.
- Candidate Retry-After/window-reset fix: COMMITTED; CI PENDING.
- General API/edge coverage and external consumer behavior: PARTIAL / BELUM DIKETAHUI.
- API security acceptance: PARTIAL / NO-GO. Overall Gate 0 remains **NO-GO**.
- Public/auth pages: unchanged.
- Production Worker: unchanged (v65, 100% traffic).
- Production D1/schema/data: unchanged.
- Balances, ledger, rounds, settlements, users, roles, sessions and secrets: unchanged.
- No production deployment, DDL, DML, migration, or stress/brute-force test was run.

## 6. Unprotected route and external-consumer map

Current-main source `src/index.js`, blob `3404333204784e93bfa5aaba4bcc00dd12041dae`:

- `POST /api/public/mous/:id/sign` is public, writes the MOU document/signature and an audit row, and has no application rate-limit call. It accepts legacy investment-amount data and stores signer identity/contact fields. It is outside BINER v1.1 Koin scope and is not changed here.
- `POST /api/dipay/callback` dispatches before the common pause/auth path. The Worker itself emits this URL in Dipay invoice creation. The provider-side registered callback configuration and retry policy remain BELUM DIKETAHUI.
- `GET /api/auth/google/start` and `GET /api/auth/google/callback` are provider redirect/callback paths; the configured Google redirect URI and OAuth provider-side rate-limit behavior remain BELUM DIKETAHUI.
- `GET /api/health`, `GET /api/config`, and `GET /api/market` are public read endpoints without application-level rate limiting.
- No app-wide limiter or API path limiter is present in current-main source. Cloudflare architecture discovery found no named incoming Worker service binding or queue consumer; this does not prove that arbitrary HTTP clients are absent.

## 7. CI failure and correction

- CI #595 / run `49022630387` on candidate head `e04c58c2fc9c8532ebb313a3500551f707d2c460` completed with 418/419 tests passing. The only failure was the new registration Retry-After assertion using an over-escaped digit regex; the Worker returned the expected `900` delta-seconds.
- Corrected both registration and Member-login regex assertions to `/^\\d+$/` and added pre/post cleanup for synthetic local-D1 `auth_attempts` keys.
- Fix commit: `9c8734c23fcd564cbcadb93e448011a144718b6e`.
- CI #596 / run `49022898441` is running on the corrected exact head at this addendum; no pass is claimed yet.
