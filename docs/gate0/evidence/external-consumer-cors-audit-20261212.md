# External API Consumers and CORS Audit — Gate 0

**Task ID:** G0-API-EXTERNAL-CONSUMERS-033  
**Inspection time:** 2026-12-12T14:42:00+07:00 (Asia/Jakarta)  
**Authoritative package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository:** aryaandrayugabali01-hue/bin  
**Main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Source blobs:** `src/index.js` 3404333204784e93bfa5aaba4bcc00dd12041dae; `src/ui.js` 69928dc7dc539207d15e042b90d11c15574256d0; `src/market-data.js` d6913319fcdf4268022f8ef6cee02b157f24fc43; `wrangler.jsonc` e413ba3f6f7005e860617ee98336f97a177cdfd5; `.github/workflows/deploy.yml` 396d8d33421a8c761d3e393ef58e08acd7ce5dc1.

## 1. Browser client API origin

- `src/ui.js:3378`: `api(path, options)` calls `fetch(path, ...)` with a relative path and `credentials:'include'`. No API base URL, external hostname or origin override is configured in the client.
- `src/ui.js:4817`: MOU iframe `postMessage` handler rejects messages unless `event.origin === location.origin`.
- `src/index.js:2074–2083`: browser Content-Security-Policy sets `connect-src 'self'`.
- `src/index.js:63–68`: `CORS_HEADERS` contains security headers only: nosniff, Referrer-Policy, X-Frame-Options and Permissions-Policy. It has no `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`, or `Vary: Origin`.
- `src/index.js:905–910`: `routeApi` normalizes the path and method and dispatches callbacks/routes; there is no OPTIONS preflight branch. `src/index.js:2020` dispatches all `/api/*` requests to `routeApi`.

**Conclusion:** the bundled browser client is same-origin. No cross-origin browser API allowlist is implemented in current main.

## 2. Documented inbound/alternate origins

| Inbound path / origin | Use | Auth/capability | CORS requirement |
|---|---|---|---|
| `https://biner.my.id` | Primary custom-domain web application and API | Same-origin cookies/session | No cross-origin CORS needed |
| `https://biner.premiumdigital-id.workers.dev` | Workers.dev alias for the same Worker, documented in root README | Same Worker sessions | Browser calls from this origin to the custom domain would be cross-origin; no CORS support is configured |
| `/api/auth/google/callback` | Google OAuth redirect callback | OAuth state/code validation and server-side token exchange | Redirect/server-side flow, not browser API CORS |
| `/api/dipay/callback` | Dipay payment-provider callback | HMAC/signature and invoice verification in server-side handler | Server-to-server callback, not browser API CORS |
| `/mou/:uuid` and `/api/public/mous/:uuid/sign` | Public MOU capability link and signature submission | UUID bearer capability and pending-state check | Same-origin page script; no external client origin documented |

No Telegram Mini App, partner frontend, mobile application, third-party API client, or other external consumer origin is declared in the repository/configuration reviewed. Whether any undocumented consumer exists outside this repository is **BELUM DIKETAHUI**.

## 3. Server-side outbound dependencies (not API consumers)

| Source | External service | Purpose | Direction |
|---|---|---|---|
| `src/index.js:27` | `open.er-api.com` | USD/IDR reference rate | Worker → provider |
| `src/index.js:38` | `api.coingecko.com` | Tether/IDR reference rate | Worker → provider |
| `src/index.js:386–402` | Google OIDC discovery/JWKS/token endpoints | Google OAuth identity verification | Worker → Google |
| `src/index.js:606–631` | `www.dipayuk.com/api` | Legacy payment provider API | Worker → Dipay |
| `src/market-data.js:57,137–139,250,281` | Binance, Kraken, CoinGecko | Legacy market reference/ticker data | Worker → market providers |

These upstream fetches do not call Biner's API from a browser origin and do not create a CORS allowlist requirement for the Biner API.

## 4. Live preflight evidence

Candidate PR #40 test `tests/gate0-api-cors-preflight.test.mjs` performs a read-only OPTIONS request:

- URL: `https://biner.my.id/api/health`
- Origin: `https://gate0.invalid`
- Requested method: GET
- Requested header: content-type
- CI #553 / run `48947979800` output: status 403; `access-control-allow-origin=null`; `access-control-allow-methods=null`; `access-control-allow-headers=null`; Cloudflare Ray `a68b1239ffaf97a5-PDX`.

The 403 is a Cloudflare-edge response (Ray ID present); it is not asserted to be the Worker route's own response. The absence of CORS response headers is consistent with the source configuration. No API mutation occurred.

## 5. Findings

1. Current main does not support cross-origin browser clients. CORS allowlist and OPTIONS handling are absent.
2. Existing bundled UI calls relative same-origin API paths with cookies.
3. The MOU iframe message bridge also enforces same-origin.
4. Google OAuth and Dipay callbacks are inbound server-side flows; Binance/Kraken/CoinGecko/ER-API/Google/Dipay are outbound providers.
5. The documented Workers.dev alias is another hostname for the same Worker; no evidence shows it is used as a cross-origin API base by the browser client.
6. Undocumented external consumers outside the repository remain BELUM DIKETAHUI.

## 6. Safety and Gate 0 impact

- Read-only source/config inspection and one read-only OPTIONS probe only.
- No CORS configuration change, no new origin allowlist, no API code change.
- No production Worker, D1, balance, ledger, round, settlement, user, session, public page, auth page or secret changed.
- **Task result:** repository external-consumer map COMPLETED; current CORS contract VERIFIED as same-origin-only; external consumers outside repo BELUM DIKETAHUI.
- **Gate 0:** NO-GO for functional Koin changes until external consumer inventory is reconciled with the deployment owner and all other critical gates are complete.
