# Run 574 — Market Reference API failure contract and upstream-rights review

**Task ID:** G0-574-MARKET-REFERENCE-API-FAILURE-CONTRACT-AND-UPSTREAM-RIGHTS-REVIEW-001  
**Timestamp:** 2026-12-28T08:28:23+07:00 (Asia/Jakarta)  
**Authority package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Expected SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Verified SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Archive integrity:** unzip -t PASS; embedded MANIFEST.json verified 64/64 files, 0 missing, 0 hash mismatches.

## 1. Current production identity

- Repository main: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Existing audit branch: audit/gate0-v11, pre-run head 25612cadcd83a6cd943f7181bc4ef58a2fc3c17b.
- Cloudflare Worker: biner, active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, traffic 100%.
- Domain: https://biner.my.id.
- D1 binding DB: biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- D1 migration registry latest: 0028_winrate_multiplier_contract.sql.
- Inspection mode: production read-only. No credentials or secret values read.

## 2. Product boundary

The approved BOS contract treats BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as Market Reference only. Market data must never determine MENANG/KALAH, payout, stake acceptance, or Koin value. The current 15 December amendment keeps PROBABILITY only, retires BATCH_QUOTA, and keeps Koin closed-loop non-cash. The 19 December correction keeps the profit component at 0.85–0.95 inclusive, separate from Admin Winrate.

## 3. Provider mapping and timeframe support

Current Biquote instrument pages identify these provider symbols and source labels:

| BINER display | Biquote symbol | Provider source label | Evidence |
|---|---|---|---|
| BTC/USDT | BTCUSDT | aggr | https://api.biquote.io/crypto/btcusdt |
| ETH/USDT | ETHUSDT | aggr | https://api.biquote.io/crypto/ethusdt |
| XAU/USD | XAUUSD | ScoreCM.com | https://api.biquote.io/commodities/xauusd |
| EUR/USD | EURUSD | ScoreCM.com | https://api.biquote.io/forex/eurusd |

The official API reference supports OHLC intervals 1m, 5m, 15m, 30m and 1h. BINER display label 1H maps to provider interval 1h. The OHLC response is an envelope containing symbol, interval and bars; the current forming candle is marked isOpen=true. Use the UTC openTime and tick timestamp, not MetaTrader's display-only time field. FX/CFD feeds may return last=0 and volume=0; use mid for a single displayed price.

The four mapping pages were indexed/crawled on 28 December 2026. They confirm catalogue mapping and source labels, not a fresh raw-JSON quote timestamp for this run.

## 4. Documented API failure and recovery contract

Official reference: https://api.biquote.io/docs/

- GET /api/{symbol}: latest tick. Quote payload exposes timestamp (UTC), source, marketState, stale, quoteAgeSeconds and lastQuoteAt. The API documents allowStale=false as strict mode; a quote older than five minutes returns 404. Closed markets may return HTTP 200 with the last known quote and marketState=closed.
- GET /api/latest: batch latest quotes. Repeat the symbols query parameter for each symbol; comma-separated symbols are not supported.
- GET /api/{symbol}/ohlc: intervals 1m, 5m, 15m, 30m, 1h, 4h and 1d; rolling history, not an archive. Current forming candle has isOpen=true. A time window with no quote can have no candle. Backfilled bars can use bid or last rather than mid and can differ by approximately half a spread.
- HTTP 400: invalid/missing parameters.
- HTTP 404: unknown symbol or no quote for more than seven days; strict allowStale=false also returns 404 after the five-minute freshness limit. The client must distinguish error reason from payload/headers and must not treat every 404 as a closed market.
- HTTP 429: rate limit. Honor Retry-After (documented default 60 seconds) and X-RateLimit-* headers. Do not retry in a tight loop.
- HTTP 500: provider server error.
- HTTP 503: market-data store unavailable. Honor Retry-After.
- HTTP 200 with marketState=closed: last quote, not a live market. Show a closed/last-price state and suppress day-change values when the session is closed.
- SignalR hub: https://biquote.io/hubs/tick. Tick events are sampled, have no sequence numbers, and older events may be dropped under load. After reconnect, subscriptions must be re-established and short gaps backfilled through /api/{symbol}/history. Candle subscriptions do not survive reconnect. A candle event is sent only after the first tick of the next window; a quiet window can therefore close late or have no candle.

**Recommended future UI/API failure policy, not yet implemented:** fail closed for missing, malformed, stale, rate-limited or unavailable feed data; display a clear loading, closed, stale, disconnected or unavailable state with provider timestamp; retain a cached value only with an explicit stale label and age; resubscribe and backfill after reconnect; never synthesize a quote or silently switch source; never block or alter Koin round outcome because Market Reference is visual-only. Add deterministic tests for 400/404/429/500/503, timeout, malformed JSON, stale quote, closed market, missing candle, SignalR reconnect and backfill before integration acceptance.

## 5. Upstream-rights review

Biquote Terms of Use: https://api.biquote.io/terms.html (last updated 30 September 2026).

- Biquote permits use of its data inside a product, display to authenticated/paying users, and caching/storing quotes and OHLC for the product.
- It prohibits resale or redistribution of the raw feed, public raw-feed APIs, bulk downloads as a data product, sublicensing, and presenting data as exchange-licensed or guaranteed/tradable prices.
- It describes prices as indicative and potentially delayed, interrupted, incomplete or wrong.
- It explicitly states that it can grant only the rights it has and that original-source terms may also apply.
- The free service has no SLA and may change, suspend or discontinue endpoints, instruments or sources without notice. Attribution is appreciated but not mandatory.

ScoreCM Terms & Conditions: https://www.scorecm.com/en/company/legal-documents/terms-and-conditions

- Section 8.4 states that content from ScoreCM Electronic Systems is confidential and prohibits republishing, distributing, reproducing or disclosing that content to any person without prior written consent.
- Section 8.7 warns that electronic content may be delayed or not fully updated.

The Biquote instrument pages attribute XAUUSD and EURUSD to ScoreCM.com, while BTCUSDT and ETHUSDT show the source label aggr. The public material does not establish whether the specific ScoreCM-labelled Biquote observations are within the scope of ScoreCM section 8.4, what licence Biquote holds for those source observations, or whether downstream BINER Member display is authorized. The identity and licence of aggr are also not established by the reviewed public material. This is a rights-evidence gap, not a finding of infringement. Written confirmation from Biquote and, where required, the upstream source is required before production display.

## 6. Current BINER source audit

Current-main source blobs:

- src/ui.js: bb73f7d4692acde9a56854ede8ba950310c8e3b9. Member Koin home and Arena list the four approved symbols but render quote/chart placeholders and the text that the visual feed is unavailable. No Koin chart/timeframe feed is wired.
- src/index.js: c2cd7b2ba170b2858e347dc96e1bc340ec1b2735. GET /api/market returns the legacy public market snapshot. This is not a Koin-specific four-symbol/five-timeframe feed.
- src/market-data.js: d6913319fcdf4268022f8ef6cee02b157f24fc43. Legacy provider chain is Kraken, Binance and CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP; GOLD uses a PAXG proxy. It is not the approved Koin market contract.
- src/koin-engine.js: 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4. Koin round logic has no market-data import/call; source-level outcome isolation is preserved.

No Koin-specific provider endpoint, quote cache, freshness state, loading/error state, SignalR lifecycle or reconnect/backfill implementation is accepted in current main. No code was changed in this run.

## 7. Runtime evidence and limits

- Prior isolated GitHub Actions market QA run #2 / ID 52195246994 (Run 573) passed: provider health 200, 4/4 exact symbols fresh with strict allowStale=false, and 20/20 symbol/timeframe OHLC combinations. Its report and artifact hashes are recorded in the Run 573 ledger entry.
- This run's web search confirmed current provider instrument pages and source labels, but the web reader could not fetch raw API JSON endpoints. Container DNS could not resolve biquote.io. Therefore no new raw tick timestamp or 429/503/SignalR fault injection is claimed for Run 574.
- Last successful executable runtime sample remains Run 573 at 2026-12-28T00:29:43.1353646Z provider time. It is not a substitute for a fresh acceptance run after integration.

## 8. Production D1 read-only snapshot

Three SELECT-only D1 Query API statements were executed against biner-db:

1. Latest applied migration rows from d1_migrations.
2. Table/trigger definitions from sqlite_master.
3. Aggregate counts for Owner, owner_guard, Koin accounts, Koin ledger and Koin rounds.

Latest migration is 0028_winrate_multiplier_contract.sql. The schema still contains koin_policy_batches; koin_policy_versions and koin_rounds CHECK constraints still admit BATCH_QUOTA; koin_rounds.symbol CHECK still lists legacy .vxc symbols. Owner=0, owner_guard=0, koin_accounts=0, koin_ledger=0 and koin_rounds=0. Each successful query returned rows_written=0 and changed_db=false. No production DDL/DML/migration occurred.

## 9. Decision

**Market Reference remains NO-GO for production integration/release.** Provider mapping, timeframe and documented failure semantics are now recorded. Remaining blockers are source-rights evidence, Koin-specific integration, deterministic failure/reconnect tests and a fresh runtime acceptance run against the final integrated code. Market Reference remains visual-only and cannot determine outcome, payout or Koin value.

## 10. Production change boundary

Public pages: unchanged. Production Worker: unchanged. Production D1: unchanged. Balances, ledger, rounds, settlements and users: unchanged. Secrets, bindings, domain and traffic: unchanged. No deployment or migration.
