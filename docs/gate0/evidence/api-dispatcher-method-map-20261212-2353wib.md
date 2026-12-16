# API dispatcher method mapping — Gate 0

**Task:** G0-API-DISPATCHER-METHOD-MAP-080  
**Captured:** 2026-12-12T23:53:11+07:00 (Asia/Jakarta)  
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Source:** `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`.

## 1. Legacy trade-open alias

- `src/index.js:905–909`: `routeApi` reads the path and rewrites exact `/api/trade/open` to `/api/trading/open` before method dispatch.
- `src/index.js:1413+`: the canonical handler is guarded by exact `path === '/api/trading/open' && method === 'POST'`.
- `src/index.js:2040`: unmatched API routes return HTTP 404 / `NOT_FOUND`. Therefore the alias's supported operation is POST; other methods are normalized to the canonical path and fall through to the generic API 404 after the common session gate. There is no dedicated 405 response for this alias.
- Existing `tests/trade-rate-limit-runtime.test.mjs` blob `d33e62ba6012dc6292964a179077c34aadcf7f40` exercises the canonical `/api/trading/open` path, not the alias. A direct alias runtime regression test remains absent.

## 2. Dipay callback dispatcher and method contract

- `src/index.js:911`: exact `/api/dipay/callback` dispatches to `dipayCallback` before the normal session gate.
- `src/index.js:766–792`: the handler explicitly accepts POST only (405 / `METHOD_NOT_ALLOWED`); rejects empty/oversized raw bodies (>65,536 characters) and invalid JSON (400 / `DIPAY_INVALID_CALLBACK`); acknowledges `event=test` with HTTP 200 before database access; requires boolean `sandbox` (400 / `DIPAY_SANDBOX_FLAG_MISSING`); requires the mode-specific Dipay key (503 if absent/invalid); verifies `X-Dipay-Signature` HMAC-SHA256 using constant-time comparison (401 / `DIPAY_SIGNATURE_INVALID`); acknowledges unsupported event types as ignored; resolves paid invoices by provider invoice ID plus provider reference; returns 404 / `DIPAY_INVOICE_NOT_FOUND` when no invoice matches; and delegates paid settlement to the conditional D1 batch.
- Existing test file `tests/dipay-callback.test.mjs` blob `e94405d2a254bd2daf26402033515c4023cccdc3` covers missing provider key, missing sandbox flag, invalid HMAC before database access, non-POST 405, and test-event acknowledgement.
- No valid signed `invoice.paid` settlement success test was found in the current test directory. Production active Worker bindings do not include Dipay API keys; seven-day telemetry previously recorded no callback event. Successful live provider settlement remains BELUM DIKETAHUI.

## 3. Gate 0 API decision

The two dispatcher exceptions are now mapped at source and test level. The Dipay callback's method guard and negative-path tests are evidenced; the trade alias's POST-only contract is source-proven, with a remaining direct alias regression-test gap.

API inventory overall remains **PARTIAL / NO-GO** because complete external-consumer ownership, positive provider callback flow, CORS/CSRF, consistent method handling and route-specific rate-limit coverage remain unresolved. Current main still has no Koin API dispatcher.
