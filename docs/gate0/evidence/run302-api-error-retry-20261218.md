# Run 302 — API Error, Retry, Rate-Limit and CORS Contract

**Timestamp:** 2026-12-18T19:32:00+07:00  
**Task:** `G0-API-ERROR-RETRY-CONTRACT-067` — source audit completed; live smoke remains blocked  
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Worker:** `biner` v89, 100% traffic; deployed source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; current main `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`.

## 1. Error envelope and status behavior

- Top-level `fail()` and Koin `errorReply()` return `{ok:false,error:{code,message}}` with `Cache-Control: no-store`.
- Koin handler maps validation to 400, unauthenticated to 401 at the outer dispatcher, forbidden role to 403, missing target/round to 404, idempotency/policy/provision conflicts to 409, paused/unconfigured service to 503, and unexpected backend errors to 500.
- Unknown Koin path and wrong method both fall through to `NOT_FOUND` (404); there is no explicit 405 Method Not Allowed response or `Allow` header.
- Malformed JSON is thrown by `readJson()` with status 400 but no explicit error code; the top-level handler assigns `REQUEST_FAILED`, while the Koin handler assigns `KOIN_REQUEST_FAILED`. Error-code behavior is therefore not fully uniform.
- No `Retry-After` response header was found on 429 or 503 paths.

Source references:
- [main fail/readJson](https://github.com/aryaandrayugabali01-hue/bin/blob/3999a6df6d46c9ea416d26fcd1eb48c75354ba73/src/index.js#L22-L35)
- [main Koin error envelope and key validation](https://github.com/aryaandrayugabali01-hue/bin/blob/3999a6df6d46c9ea416d26fcd1eb48c75354ba73/src/koin-engine.js#L1-L17)
- [main Koin dispatch/error mapping](https://github.com/aryaandrayugabali01-hue/bin/blob/3999a6df6d46c9ea416d26fcd1eb48c75354ba73/src/koin-engine.js#L517-L548)
- [main route fallback and catch](https://github.com/aryaandrayugabali01-hue/bin/blob/3999a6df6d46c9ea416d26fcd1eb48c75354ba73/src/index.js#L975-L1035)

## 2. Rate-limit and retry behavior

- Deployed v89 uses `authBlocked()` plus `rateLimitAuth()` with one key per operation identity. Failed attempts increment a 15-minute window; attempt 8 sets `blocked_until = now + 900`; successful authentication clears that key.
- Current main adds `admitDualRateLimitAttempt()` for distinct IP and account keys. It atomically refuses when either key is blocked or has 8 attempts within 900 seconds; the block lasts another 900 seconds. Registration, Member login, and Owner bootstrap use this dual-key path. Current-main Admin/Owner control login also uses the dual-key helper.
- Both implementations return HTTP 429 with `RATE_LIMITED` for blocked auth attempts. Neither source path adds a `Retry-After` header or a machine-readable retry timestamp.
- Client `api()` uses same-origin relative fetch, `credentials:'include'`, JSON, and optional `Idempotency-Key`; it does not implement automatic retry, backoff, `Retry-After` parsing, or network reconnect replay.
- Koin mutating routes require `Idempotency-Key` matching 16–128 characters. Same key/same payload replays the stored operation; same key/different payload returns 409 `IDEMPOTENCY_KEY_REUSED`. This is an application-level replay contract, not an automatic client retry policy.

## 3. CORS, CSRF and preflight

- Deployed v89 has security headers in `CORS_HEADERS` but no `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, or `Access-Control-Allow-Headers`; no explicit `OPTIONS` handler was found.
- Current main also has no CORS allow headers or explicit `OPTIONS` handler. It adds a same-origin guard for POST/PUT/PATCH/DELETE: a mismatched `Origin` or `Sec-Fetch-Site: cross-site` returns 403 `CROSS_ORIGIN_FORBIDDEN`. This guard is absent from deployed v89.
- GET requests are not subject to that mutation guard. Browser cross-origin readability is not granted because no CORS allow headers are emitted.
- Exact HTTP result for an OPTIONS preflight remains **BELUM DIKETAHUI** because live smoke was blocked; source has no explicit preflight branch.
- No rate-limit, CORS, OPTIONS, 405, or Retry-After-specific test file was found in the current test tree. Existing auth tests cover session separation; Koin tests cover validation/idempotency/owner scoping/concurrent settlement; legacy idempotency test only verifies retired money-movement routes return 410.

## 4. Evidence and limitations

- Current main source inspected: `src/index.js`, `src/koin-engine.js`, `src/ui.js`; deployed v89 source map inspected for `src/index.js`, `src/koin-engine.js`, and `src/ui.js`.
- Current main route fallback uses 404 for unknown/method mismatch. No 405 contract.
- Browser Rendering remained rate-limited from the previous route smoke attempt; no production API route was invoked, especially no Koin GET endpoint that can settle due rounds.
- CI #1832 was queued/in progress on audit head `f35a23864911f0798089c17125f2b29b585c9880` at the last poll. Its final conclusion is not yet evidenced here.
- No source, test, workflow, public/auth page, Worker, D1, balance, ledger, round, settlement, user, session, secret or credential was changed.

## 5. Gate 0 result

**Task 067: source-level audit complete; acceptance PARTIAL.** Missing live OPTIONS/method/status proof, no rate-limit/CORS/Retry-After regression tests, no client retry policy, and no exact-head CI result at the time of this report.  
**Overall Gate 0: NO-GO.** The route/session and data-contract blockers from Task 066 remain open.

**Next exact task:** `G0-API-ERROR-RETRY-REGRESSION-068` — add isolated unit tests for 404-versus-405 behavior, OPTIONS/CORS policy, 429 response metadata, dual-key rate-limit thresholds, and no-retry client behavior on a non-production branch; do not exercise production Koin GET routes.
