# Public callback contract matrix — Gate 0

**Capture time:** 2026-12-12T12:27:15+07:00 (Asia/Jakarta)  
**Repository source:** `main` at `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Source blobs:** `src/index.js` = `3404333204784e93bfa5aaba4bcc00dd12041dae`; `src/ui.js` = `69928dc7dc539207d15e042b90d11c15574256d0`; `src/mou-template.js` = `d2d9c9a76749d58d5f04aab6c5924144733cbbe1`.  
**Method:** source and test inspection through GitHub read-only APIs; no callback was replayed against production and no provider credentials were read.

## 1. Google OAuth redirect/callback

| Item | Verified contract |
|---|---|
| Start route | `GET /api/auth/google/start` |
| Callback route | `GET /api/auth/google/callback` |
| Consumer | Google OpenID Connect is the configured identity provider; exact user/browser caller identity beyond the same-origin SPA is **BELUM DIKETAHUI**. |
| Start response | HTTP 302 to the trusted Google authorization endpoint. Missing client ID/secret redirects to `/?auth=login&google_error=not_configured`; discovery failure redirects with `google_error=unavailable`. |
| Browser state | Random state, nonce and PKCE verifier are stored in HttpOnly, Secure, SameSite=Lax cookies scoped to `/api/auth/google`, max-age 600 seconds. PKCE uses S256. |
| Callback validation | Requires code, state, matching state cookie, nonce and verifier. Exchanges authorization code at Google's token endpoint. ID token must use RS256 and pass trusted issuer, audience/authorized-party, expiry, issued-at, nonce, subject, email and verified-email checks. |
| Success side effects | Stable provider subject is looked up in `auth_identities`. A first-time identity creates a normal `user` account, auth identity, legacy zero-value asset wallet rows and audit record in a D1 batch. Active `user` role is required. A hashed server-side session is created; response redirects HTTP 302 to `/` and sets the HttpOnly session cookie. |
| Error response | Redirects to the public login page with `google_error=cancelled`, `state`, `not_configured`, `account_unavailable` or generic `failed`; errors are not exposed as detailed JSON. |
| Rate/CORS | No OAuth-handler-specific rate-limit call or explicit OPTIONS/CORS allow-header handler was found in the inspected source. This does not prove edge-level controls are absent. |

**Source:** `src/index.js:371-437`, `443-515`, `913-919`, session helpers `236-260`.  
**Tests:** `tests/google-auth.test.mjs:9-30` checks source-level PKCE/JWT requirements, stable subject and missing-configuration redirect. It does not execute a complete successful OAuth callback with a signed token, mocked discovery/JWKS/token exchange and D1 persistence.  
**Status:** protocol controls are source-verified; positive callback integration and operational redirect URI/client configuration are **BELUM DIKETAHUI** in this run. No OAuth flow was initiated.

## 2. Public MOU bearer-link signing

| Item | Verified contract |
|---|---|
| Public page | `GET /mou/{uuid}`; no authenticated session is required. Existing pending documents render the recipient form; signed documents render the saved signature; unknown ID returns 404 and inactive status returns 410. |
| Signing API | `POST /api/public/mous/{uuid}/sign`; the route is dispatched before session authentication. The link UUID is the only route-level bearer capability visible in the source; no separate signing token is validated. |
| Client | `src/mou-template.js` sends same-origin JSON using `credentials: 'same-origin'`; body contains five recipient fields and `signatureDataUrl`. |
| Validation | PNG data URL 100–600,000 characters and strict PNG-base64 prefix; name 2–120 chars; normalized phone 8–24 digits with optional leading plus; address 5–500 chars; investment amount positive safe integer; tenor 1–36,500 days. |
| Ownership/state | Public path selects document by UUID and requires `PENDING_SIGNATURE`; conditional UPDATE includes `WHERE id=? AND status='PENDING_SIGNATURE'`. It is intentionally not user-session-owned. A separate authenticated `POST /api/mous/{id}/sign` requires role `user` and filters both document ID and `user.id`. |
| Success | HTTP 200 JSON `{ok:true,id,status:'SIGNED',signedAt}`; audit actor is null and action is `MOU_SIGNED_PUBLIC`. |
| Errors | 400 for invalid signature/name/phone/address/amount/tenor; 404 `MOU_NOT_FOUND`; 409 `MOU_NOT_PENDING` or `MOU_ALREADY_PROCESSED`. |
| Response protection | Public page uses no-store, no-referrer, noindex and a restrictive CSP. |
| Rate/CSRF/CORS | No route-specific rate limiter, Origin validation, CSRF token or separate bearer token is visible in this handler. The UUID link is the capability. No explicit OPTIONS/CORS allow-header handler was found. Edge-level controls remain **BELUM DIKETAHUI**. |

**Source:** `src/index.js:921-958`, authenticated counterpart `1229-1255`, public page `2043-2075`; client submit `src/mou-template.js` decoded script lines 24–27.  
**Tests:** `tests/mou-workflow.test.mjs:45-83` checks Admin link creation and source invariants; lines 62–74 check the no-session public link and page headers. The suite is primarily static/source assertions and does not run a successful or concurrent public-sign POST against a D1 test double.  
**Status:** bearer-link contract is source-verified; bearer-link entropy/expiry policy, anti-abuse controls and dynamic concurrency regression are **BELUM DIKETAHUI**. MOU is a legacy public contract, not a Koin endpoint.

## 3. Dipay legacy payment callback

| Item | Verified contract |
|---|---|
| Callback | `POST /api/dipay/callback`; any other method returns 405 `METHOD_NOT_ALLOWED`. |
| Intended consumer | Dipay merchant webhook according to `docs/DIPAY_INTEGRATION_STATUS.md`; actual caller identity for observed requests is **BELUM DIKETAHUI**. |
| Payload | Raw JSON body, non-empty and at most 65,536 characters. A boolean `sandbox` flag is required for non-test events. |
| Authentication | `X-Dipay-Signature` must equal HMAC-SHA256(raw body, mode-specific Dipay API key), compared as 64 hex characters in constant time. The selected key is determined by the signed payload's sandbox flag. |
| Special test event | `event:'test'` returns HTTP 200 acknowledgement before checking sandbox flag, API key or HMAC. This path performs no D1 lookup or mutation. |
| Paid event | Only signed `invoice.paid` is processed. Other signed events return HTTP 200 with `ignored:true`. Invoice lookup requires both provider invoice ID and reference. Stored invoice ID, ref, amount, total and sandbox mode must match and provider status must be `paid`. |
| Settlement | Sandbox marks the invoice paid without wallet/ledger credit. Live mode uses conditional pending-state update, wallet credit, idempotent ledger key and audit in one D1 batch. Duplicate delivery does not credit twice; inconsistent batch state returns 503 reconciliation error. |
| Errors | 400 malformed/empty body or missing sandbox flag; 401 invalid HMAC; 404 invoice not found; 405 non-POST; 409 payment mismatch/not paid/already processed; 503 mode-specific credentials missing/invalid or ledger reconciliation failure. |
| Rate/replay | No callback-specific rate limiter or timestamp/replay-window check was found. Duplicate credit protection is state/idempotency-based, not a signature timestamp window. |
| Current configuration | The last inspected active v65 binding-name inventory (Run 23, 11:26 WIB) contained Admin and Google names only; no Dipay API-key binding names. No values were read. Source therefore fails closed with 503 `DIPAY_CREDENTIALS_MISSING` for paid callbacks while those bindings remain absent. |

**Source:** `src/index.js:606-705`, `766-792`, `911-912`, invoice create/status `793-897`.  
**Provider contract record:** `docs/DIPAY_INTEGRATION_STATUS.md` documents Dipay GET merchant API endpoints and the raw-body HMAC webhook. It does not document provider idempotency or lookup-by-reference for a create-side-effect crash window.  
**Telemetry:** the seven-day aggregate recorded one POST callback 503 and two GET callback 405 responses; these counts do not identify the caller. Log Explorer access remains unavailable under the current entitlement.  
**Tests:** `tests/dipay-callback.test.mjs:13-103` covers missing key, missing sandbox flag, invalid HMAC, non-POST and test-event acknowledgement. It does not cover valid signed settlement, mismatched invoice fields, duplicate paid callback or crash/reconciliation recovery.  
**Status:** HMAC and state guards are source-verified; positive provider callback, provider caller attribution and provider-side create idempotency/query-by-ref are **BELUM DIKETAHUI**. This is a legacy payment route and is excluded from the final non-cash Koin scope.

## 4. Cross-cutting conclusion

- Same-origin SPA, Google OIDC, public MOU recipient link and intended Dipay webhook are the only source-defined consumers/integration entry points established in this pass.
- Arbitrary external HTTP caller identities remain **BELUM DIKETAHUI**. Aggregate analytics cannot attribute requests to a named app or principal.
- No complete live positive-path callback test exists in the inspected callback suites. Existing CI success does not replace these missing cases.
- No explicit API CORS allow-header or OPTIONS handler is present in the inspected route source; seven observed OPTIONS 403 responses are consistent with that source finding. Exact edge rule remains **BELUM DIKETAHUI**.
- Dipay and MOU are legacy non-Koin contracts. Their existing behavior is recorded for blast-radius awareness only; neither is an acceptable Koin balance, provisioning, round or settlement interface.
- No source, public/auth page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, session or secret was changed. No callback or provider request was sent.


## Run 52 supplemental — Dipay callback and invoice state (2026-12-12T17:29:36+07:00)

- Rechecked current-main callback handler at `src/index.js:767–790` (source blob `3404333204784e93bfa5aaba4bcc00dd12041dae`). It accepts POST only, caps raw payload at 65,536 characters, requires boolean sandbox for non-test events, validates HMAC-SHA256 using the mode-specific Dipay key, and processes only signed `invoice.paid`. A test event is acknowledged before key/HMAC checks and does not perform D1 writes.
- Live settlement is guarded by invoice ID+reference+amount+total+mode matching and pending-state checks; wallet credit, idempotent ledger insertion and audit are batched. This is a legacy cash-payment path, not a Koin API.
- Fresh seven-day aggregate query `cm0wae6tog8dfq84xdso7gvy` found: `POST /api/dipay/callback` = 1 event / HTTP 503; `GET /api/dipay/callback` = 2 events / HTTP 405; all three were on host `biner.my.id`. No successful callback was observed. The exact caller remains BELUM DIKETAHUI.
- Fresh production D1 read: `deposit_requests` schema includes Dipay provider invoice/ref/status/credit columns, but the table has 0 rows; provider invoice/reference rows=0; paid-or-credited rows=0. `rowsWritten=0`; `changed_db=false`.
- The last verified active-v65 secret-name inventory had no `DIPAY_API_KEY` or `DIPAY_SANDBOX_API_KEY` binding names. Active Worker version remains v65; secret values were not read. Exact current secret metadata was not re-read in this supplemental check.
- PR #41 does not change the external callback route. The Member-only guard blocks Member invoice creation/status; it does not retire the provider callback. The callback currently has no evidence of a successful live payment settlement, but the route remains in source and must stay classified as legacy/out-of-scope.
- Positive signed callback settlement, duplicate callback and crash/reconciliation recovery remain unverified by the current callback test suite. No callback was replayed against production.

**Decision:** Dipay is not a Koin dependency and production currently shows no invoice/deposit records or successful callback. The legacy callback remains a privileged external integration boundary; keep its caller and retirement status BELUM DIKETAHUI. Gate 0 remains NO-GO.
