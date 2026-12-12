# Biner Worker External-Consumer Telemetry — 7-day Window

**Task:** G0-EXTERNAL-CONSUMER-INVENTORY-049  
**Captured:** 2026-12-12T15:42:38+07:00 (Asia/Jakarta)  
**Window:** 2026-12-05T15:42:38+07:00 to 2026-12-12T15:42:38+07:00  
**Worker:** `biner`  
**Source:** Cloudflare Workers Observability `cloudflare-workers` dataset, filtered to `$workers.scriptName = biner`. Queries were read-only and used aggregate/value views; no raw IP, cookie, user-agent, body, email or account data was retained.

## 1. Observed endpoint events

A 7-day events query filtered to the exact legacy endpoint set returned **101 events**:

| Path | Method | Events | Origin / Referer evidence | Worker outcome |
|---|---:|---:|---|---|
| `/api/wallet` | GET | 31 | Origin absent; Referer host `biner.my.id` | `ok` |
| `/api/transactions` | GET | 31 | Origin absent; Referer host `biner.my.id` | `ok` |
| `/api/trading/positions` | GET | 31 | Origin absent; Referer host `biner.my.id` | `ok` |
| `/api/dipay/invoices` | POST | 2 | Origin and Referer host `biner.my.id` | `ok` |
| `/api/dipay/invoices/` | GET | 2 | Origin/Referer absent | `ok` |
| `/api/trade/open` | GET | 3 | Origin/Referer absent | `ok` |
| `/api/deposits` | GET | 1 | Origin/Referer absent | `ok` |

No `POST /api/withdrawals` or `POST /api/exchange` event appeared in this exact 7-day endpoint query.

## 2. Invoice response result

For the two same-origin `POST /api/dipay/invoices` events, the response-status value query returned **503**. The Worker execution outcome was `ok`, meaning the Worker completed the handler; it does **not** mean an invoice was successfully created or paid. Provider configuration is unavailable for this path in the current production state.

## 3. Consumer attribution

- The 31 GET calls each to `/api/wallet`, `/api/transactions`, and `/api/trading/positions` are same-site browser-shaped traffic (Referer host `biner.my.id`). The current-main `refresh()` source calls these three endpoints, so the UI-to-API dependency is source-confirmed and telemetry-observed.
- The two invoice POST calls also have `Origin` and `Referer` host `biner.my.id`, consistent with the legacy same-site Dipay form.
- With an explicit AND filter for Worker name and the listed endpoint paths, the only observed Origin value was `https://biner.my.id`. No external Origin was observed for these endpoints in this seven-day window.
- An initial value query without an explicit AND filter returned unrelated origins; it was discarded. The final evidence uses a grouped AND filter.
- `wrangler.jsonc` routes the Worker to `biner.my.id/*` and `www.biner.my.id/*`, and declares D1 `DB`; no Worker service binding, queue or external service binding is configured.
- `src/index.js` has no `Access-Control-Allow-Origin` header or explicit `OPTIONS` CORS handler. Any dashboard-level transform or other CORS layer remains **BELUM DIKETAHUI**.
- GitHub code search found no exact public repository reference to `nexustrade.web.id` or the Biner API endpoints. This does not cover private repositories, non-GitHub apps, or server-to-server clients.

## 4. Decision

**Observed repository consumer:** the same-site Biner Member UI.  
**Observed external-origin consumer for the listed endpoints:** none in the seven-day window.  
**Server-to-server consumers without Origin, dashboard-level CORS, and private/non-GitHub consumers:** **BELUM DIKETAHUI**.

The telemetry confirms that current-main Member refresh still generates legacy wallet/transaction/position reads and that the old Dipay form attempted invoice creation twice, receiving HTTP 503. Candidate PR #41 removes these Member calls and blocks direct Member API use with HTTP 410. The candidate passed CI #566 (348/348), but remains unmerged/un-deployed.

**Production impact:** read-only telemetry only. No Worker, D1, balance, ledger, round, settlement, user, session, secret, route or deployment change.
