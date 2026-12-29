# Gate 0 Run 597 — Market feed source rights and freshness acceptance

- **Task ID:** G0-597-MARKET-FEED-SOURCE-RIGHTS-AND-FRESHNESS-ACCEPTANCE-001
- **Timestamp:** 2026-12-29T07:30:05+07:00 (Asia/Jakarta)
- **Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- **Original package name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- **SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- **Package integrity:** `unzip -t` PASS; embedded `MANIFEST.json` verified 64/64 files, 0 mismatch.
- **Authority reconciliation:** ZIP remains immutable. The explicit BOS 19 December override remains active: payout profit component 85–95% (step 1%), not the ZIP's historical 89–95%; no Koin/IDR conversion; BATCH_QUOTA retired; Market Reference visual-only.

## 1. Identity and production read-only snapshot

| Resource | Current evidence |
|---|---|
| Repository main | `242fe22363af465aa926dbb27acfd1e89f68d711` |
| Audit branch before run | `c9486ebacf411520c5df9762d50f2b22ac289081` |
| Worker | `biner`, active version 89 at 100% traffic |
| Active deployment | `f5623454-2c7c-451e-a0c2-fb59e28edff1` |
| Domain | `https://biner.my.id` |
| D1 | `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| Latest applied migration | id 28, `0028_winrate_multiplier_contract.sql` |
| D1 aggregate | active Owner 0; active Admin 0; active Member 4; owner_guard 0; Koin accounts/ledger/rounds/policy versions/policy audit/batch rows all 0 |
| SQL mode | SELECT-only; latest migration query rowsWritten=0; aggregate query rowsWritten=0 |

The Cloudflare Worker architecture lookup completed and confirmed the existing Worker/domain/D1 deployment. No production control-plane mutation was performed.

## 2. Current public provider evidence (retrieved 2026-12-29)

Biquote's current public instrument pages report the following source labels:

| BINER display symbol | Biquote instrument | Current public page source label | Upstream identity / rights |
|---|---|---|---|
| BTC/USDT | BTCUSDT | `arwenprime.com` | Upstream display permission not established |
| ETH/USDT | ETHUSDT | `aggr` | Upstream identity and permission BELUM DIKETAHUI |
| XAU/USD | XAUUSD | `arwenprime.com` | Upstream display permission not established |
| EUR/USD | EURUSD | `arwenprime.com` | Upstream display permission not established |

Public page evidence:
- BTCUSDT: https://api.biquote.io/crypto/btcusdt
- ETHUSDT: https://api.biquote.io/crypto/ethusdt
- XAUUSD: https://api.biquote.io/commodities/xauusd
- EURUSD: https://api.biquote.io/forex/eurusd

**Delta from Run 593:** Run 593 recorded BTCUSDT and ETHUSDT as `aggr`. The current BTCUSDT public page now reports `arwenprime.com`, while ETHUSDT still reports `aggr`. This demonstrates that the source label is not a stable contract. The public pages are not proof of the current raw REST response; direct `GET /api/{symbol}` responses could not be independently retrieved through the web inspection path in this run. Treat the live per-symbol source as BELUM DIKETAHUI until a runtime response is captured and retained.

The current docs' `/api/active` example also varies across public snapshots: the opened docs example shows `arwenprime.com`, while a current search-index snapshot showed `ScoreCM.com`. Do not hardcode a provider from an example or catalogue metadata.

## 3. Rights and licensing findings

### Biquote
Official Terms of Use, last updated 30 September 2026: https://api.biquote.io/terms.html
- Permits product use, customer display and caching only to the extent Biquote is able to grant those rights.
- Prohibits raw-feed resale/redistribution, public raw-data API exposure, bulk downloads and sublicensing.
- Explicitly says upstream source terms may also apply and providers/instruments can change without notice.
- Free service has no SLA or uptime guarantee.

### Identified upstream labels
- Arwen Prime legal page: https://arwenprime.com/en/legal/ . Its terms describe CFD prices derived from liquidity providers; no downstream BINER display/API licence was found in the published terms.
- ScoreCM terms: https://www.scorecm.com/en/company/legal-documents/terms-and-conditions . Section 8.4 says content from its electronic systems is confidential and may not be republished/distributed/reproduced/disclosed without prior written consent. This is a conditional blocker if ScoreCM is the current source; current per-symbol runtime applicability is BELUM DIKETAHUI.
- `aggr` is not resolved to a legal entity or upstream licence.

### Twelve Data
- Terms: https://twelvedata.com/terms (last updated 28 November 2026).
- Customer-facing display requires a Venture or Enterprise business plan, subject to exchange licensing; redistribution requires Enterprise+ / a separate agreement.
- Non-US market-data display requires additional approval under the business pricing guidance.
- Attribution is required where users outside the customer organisation see the data.
- No BINER Twelve Data account, plan, exchange add-on or written permission is evidenced.

### Binance
Official Spot API docs: https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md
- Kline intervals include 1m, 5m, 15m, 30m and 1h, so the requested crypto chart intervals are technically available.
- This API does not provide the required XAU/USD and EUR/USD instruments; no Binance source is a complete four-symbol provider.
- Public API documentation alone does not establish downstream customer-display rights for BINER.

**Rights decision:** no provider is approved for production Koin display. Written upstream rights for each actual source, current runtime source identity, any exchange restrictions and continuity terms remain unresolved.

## 4. Freshness, interval and failure contract

Current Biquote docs: https://api.biquote.io/docs/
- Tick REST: `GET /api/{symbol}`; fields include UTC `timestamp`, `source`, `marketState`, `stale`, `quoteAgeSeconds`, and `lastQuoteAt`.
- Closed market: HTTP 200 with last known quote and `marketState=closed`; display must distinguish “market closed — last price” and suppress ended-session change data.
- Strict freshness: `allowStale=false` returns 404 when quote age exceeds five minutes. Unknown/unquoted symbols can also return 404.
- Errors: 400 invalid request; 404 unknown/old quote; 429 with `Retry-After` (documented 60 seconds); 500 server error; 503 data-store outage with `Retry-After`.
- Rate limit: 15,000 anonymous REST requests/minute/IP. Docs recommend one SignalR connection or batched `/api/latest`, not per-symbol polling.
- OHLC intervals: 1m, 5m, 15m, 30m, 1h. BINER 1H maps to provider `1h`. `openTime` is UTC; bars expose `isOpen`; `backfilled=true` may indicate data rebuilt from source history and can differ from mid-price bars.
- SignalR: `ReceiveTick` / `ReceiveCandle`; no sequence numbers; older ticks can be dropped under load; subscriptions do not survive reconnect; reconnect requires re-subscribe and history gap-fill. A quiet symbol may have no tick for several seconds; a candle closes on the first tick of the next window.

Provider freshness is documented, but BINER has not implemented its own display-age policy, closed-market state, stale label, fallback policy, rate-limit backoff, disconnect recovery or gap-fill acceptance for Koin.

## 5. Current BINER source and tests

Current main source blobs:
- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`: legacy market workspace only. `TRADE_INTERVALS` includes 1m/5m/15m/1H plus legacy 4H/1D/1W/1M (lines 1–3); chart providers are Binance then Kraken (lines 55–174); legacy ticker fallback is Kraken → Binance → CoinGecko with 5-second cache and 60-second maximum stale window (lines 175–333); supported chart symbols are PAXG/BTC/ETH/BNB/SOL/XRP/GOLD (lines 334–366). GOLD is a PAXG proxy, not XAU/USD.
- `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`: imports `getLiveMarketSnapshot` from the legacy module (line 3), wraps it in `marketData()` (lines 129–131), and serves it from legacy `GET /api/market` (lines 653–660). This is not a Koin market endpoint.
- `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`: Home and Arena render the four canonical labels with unavailable-feed placeholders (lines 5068, 5074, 5085–5096); All Symbols rows remain blank placeholders (lines 5100–5108). The Koin Arena has no market timeframe selector.
- `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: policy snapshot sets `distributionMode: 'PROBABILITY'` (lines 136–138); round input validates the four canonical labels but does not fetch market data (lines 200–208). Market values are not used for outcome.
- `tests/member-koin-ui.test.mjs` blob `504ba906ad31609dc993dbb60da262a347087d00`: test lines 345–351 asserts the canonical four symbols and that price does not determine outcome. The existing test protects the placeholder boundary; it does not prove live-feed integration.

## 6. Acceptance matrix update

| Requirement | Current result |
|---|---|
| Exact four symbol labels | Public Biquote pages found for all four; current runtime API/source not independently verified |
| Stable per-symbol source identity | NO-GO; source labels vary and `aggr` is unresolved |
| Written upstream display rights | NO-GO |
| 1m/5m/15m/30m/1H intervals | Provider docs support all five; Koin UI selector/integration absent |
| UTC timestamp and freshness | Provider fields documented; Koin implementation absent |
| Closed/stale/missing states | Provider behavior documented; Koin UI/API behavior absent |
| 429/503/retry and rate limiting | Provider behavior documented; Koin backoff absent |
| Disconnect/reconnect/history gap-fill | Provider behavior documented; Koin recovery absent |
| Visual-only isolation from outcome | PASS in current Koin engine/UI contract and regression test |
| Production acceptance | NO-GO |

## 7. Production impact and decision

- No code or migration changed.
- No public/auth page, production Worker, D1, balance, ledger, round, settlement, user, secret, binding, domain or traffic changed.
- Production SQL was SELECT-only; rowsWritten=0; changed_db=false.
- Audit branch only: evidence/report documentation.
- **Market Reference remains NO-GO. Overall Gate 0 remains NO-GO.** The product rule that Market Reference is visual-only remains active; no feed integration or outcome dependency is authorized before Gate 0 GO.

## 8. Next exact task

`G0-598-API-EXTERNAL-CONSUMER-AND-RECOVERY-INVENTORY-001` — inspect current-main Worker route consumers, external callers, retry/idempotency/error contracts and technical-state recovery; retain Owner/active Admin, production parity and market rights as separate critical blockers.
