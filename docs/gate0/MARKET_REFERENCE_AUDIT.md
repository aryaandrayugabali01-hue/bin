## Run 329 candidate status and unresolved external-display gate

- Market Reference remains visual-only and is not consumed by outcome, payout, stake or Koin valuation.
- PR #124 remains OPEN/unmerged. Its isolated CI #1941 reports 438/438 passing, but external-display commercial entitlement, exchange/region rights, production plan/secret and exact BTC/USDT + ETH/USDT exchange mapping remain BELUM DIKETAHUI.
- Existing main provider mapping still lacks exact XAU/USD, EUR/USD and 30m coverage. PR #124 is candidate-only; no production secret or D1 migration was applied.
- Market Reference acceptance remains **NO-GO**.

Evidence: `evidence/run329-live-authority-ci-d1-reconciliation-20261219-1031wib.md`.

---

## Current visual-only Market Reference audit — Run 327 (2026-12-19)

Older provider and symbol conclusions below are historical; this section records the current source mapping and remaining required-pair gaps.

- Product rule: Market Reference is visual only; it cannot determine MENANG/KALAH, payout, stake, Koin valuation or settlement.
- Current main `src/market-data.js` uses public Binance and Kraken endpoints with provider fallback. It contains 5-second ticker cache TTL, 60-second maximum stale cache age, 7-second market request timeout and validation for candle/order-book/ticker payloads.
- Current provider mapping supports BTC/USDT and ETH/USDT, plus other crypto symbols and a PAXG proxy for GOLD. GOLD/PAXG is not an exact XAU/USD instrument. EUR/USD is not mapped.
- Supported source intervals include 1m, 5m, 15m, 1h, 4h, 1d, 1w and 1M; the required 30m interval is absent. 1H is normalized to 1h. Exact XAU/USD and EUR/USD mapping remains absent.
- `src/koin-engine.js` does not use market prices to choose the outcome. However the required four-symbol/five-timeframe display contract, stale/missing/disconnect UX, provider entitlement and external display rights are not fully proven.
- Market Reference remains **NO-GO** for required symbol/timeframe acceptance; visual-only separation from outcome is source-supported.

Evidence: `src/market-data.js`, `src/koin-engine.js`, and Run 327 production/source snapshot.

---

## Run 304 — canonical Market Reference revalidation (2026-12-18)

Current main still renders Market Reference placeholders in the Member Arena. PR #124 is a non-production Twelve Data candidate for `BTC/USDT`, `ETH/USDT`, `XAU/USD`, and `EUR/USD`; its supported interval set has been narrowed to exactly `1m`, `5m`, `15m`, `30m`, `1H` to match the active ZIP.

Candidate validation: OHLC and timestamp ordering, minimum candle count, 7-second timeout, 15-second cache, and stale cache fallback up to 60 seconds. The API key is read from Worker secret `TWELVE_DATA_API_KEY` and sent in Authorization header. The feed remains visual-only and is not read by the outcome selector.

PR #124 remains OPEN and unmerged. Latest observed head at 2026-12-18T14:37:37Z: `b13c9730a6dc6b648d4ea7bdcf02e87478422379`; Actions run `50317302803` was queued. Initial exact-head CI exposed three regression failures; state initialization, disclosure copy, and interval scope were corrected, but current-head CI must finish before acceptance.

Unresolved:
- Production Worker v89 lacks `TWELVE_DATA_API_KEY`.
- Provider plan entitlement for XAU/USD and commercial/external display rights are unknown.
- The active ZIP does not define a source-candle age threshold. Candidate marks a new provider response `stale:false` without checking age of the latest candle; this remains BELUM DIKETAHUI.
- Upstream HTTP 429 is collapsed to generic 503; Retry-After/backoff are not preserved.
- Cache and fallback are in-memory per isolate, not persistent across Worker restart.

Full evidence: [Run 304 reconciliation](evidence/run304-current-main-production-reconciliation-20261218.md).

---

## Run 282 — deployed Worker v89 Member market references

The active Worker bundle's actual Koin Member views use legacy symbols: Home quote rows `XAUUSD.vxc`, `BTCUSD.vxc`, `EURUSD.vxc`, `XAGUSD.vxc`, `ETHUSD.vxc`; Arena and All Symbols use `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`. No canonical `XAU/USD` is present in the deployed bundle; `EUR/USD` appears only in a legacy non-Koin prototype string, not the active Koin view. Prices and charts in the Koin views remain unavailable placeholders.

The Koin Arena offers durations 15s/30s/45s/60s/5m but no usable canonical market chart in the active view. Separate legacy trade market functions use PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and do not satisfy the required BTC/USDT, ETH/USDT, XAU/USD, EUR/USD reference map. Market source and API route mismatch remains NO-GO; no evidence indicates market prices drive outcomes.

---

## Run 282 — provider, symbol and timeframe source audit

- Main `src/market-data.js` `getLiveMarketSnapshot()` uses provider fallback Kraken → Binance → CoinGecko, 5-second cache TTL, 60-second maximum stale cache, and returns 503 when all providers fail without usable cache (lines 175–178 and 299–332).
- Its mapped bases are PAXG, BTC, ETH, BNB, SOL, XRP plus USDT; this does not provide the required XAU/USD or EUR/USD reference.
- `getLiveTradeMarketData()` uses Binance then Kraken, 5-second cache and 60-second stale fallback, but only accepts PAXG/BTC/ETH/BNB/SOL/XRP/GOLD. GOLD/PAXG is a PAXGUSDT proxy, not XAU/USD. Supported intervals omit 30m (lines 1–3, 55–87, 132–174, 334–365).
- Main `src/index.js` imports only `getLiveMarketSnapshot`; `/api/market?symbol=...` is routed to the generic snapshot and does not call `getLiveTradeMarketData` (lines 3, 130–133, 580–582, 657–662). The query parameter is not mapped to a requested pair/timeframe.
- Main Koin input validation accepts the four ZIP symbols, but the public market API cannot supply XAU/USD or EUR/USD and has no 30m timeframe. This is a source-level integration mismatch. Market data remains visual-only; no evidence shows it is used to calculate outcomes.

---

## Run 282 — production symbol constraint refresh

- Production `koin_rounds` table CHECK remains limited to legacy `.vxc` symbols. Main contains migration `0030_koin_canonical_market_reference_symbols.sql`, but production D1 has applied only through migration 0028; canonical symbols are therefore not yet accepted by the production schema.
- Main source validates BTC/USDT, ETH/USDT, XAU/USD, EUR/USD. This creates a source/schema mismatch until the migration is reviewed and Gate 0 permits the schema change. No migration was applied.

---

## Run 11 — current market source mapping — 2026-12-12T00:35:34.387+07:00

Current main market source: src/market-data.js blob d6913319fcdf4268022f8ef6cee02b157f24fc43.

- Provider code uses Kraken OHLC/depth/ticker endpoints (lines 135-139, 219), Binance Spot hosts data-api.binance.vision and api.binance.com (lines 57, 250), and CoinGecko simple-price fallback (line 281).
- Source maps GOLD to PAXGUSDT / PAXGUSD as a PAX Gold proxy (lines 56, 135-139). REQUIRED_MARKET_BASES at line 183 is PAXG, BTC, ETH, BNB, SOL, XRP; there is no direct XAU/USD or EUR/USD mapping in this source. The new required visual symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD therefore are not implemented as the specified exact reference set on production main.
- Existing active-v65 public smoke evidence returned GET /api/market HTTP 200, source Kraken, live=true and stale=false, but this is a legacy multi-asset ticker snapshot, not proof of the required four-symbol/timeframe contract.
- The new Member scope must keep Market Reference visual-only. Current legacy market feed is coupled to existing trading surfaces; no Koin outcome engine is present on main and no outcome should be inferred from these prices.
- Required-symbol mapping, 1m/5m/15m/30m/1H completeness, provider timestamp/freshness thresholds, stale/error fallback and disconnect recovery remain PARTIAL / BELUM DIKETAHUI.

---

## Current execution refresh — 2026-12-11

- Main `src/market-data.js` is the legacy market service. Provider fallback uses Kraken/Binance/CoinGecko; ticker cache TTL is 5 seconds and stale fallback is 60 seconds. The timestamp exposed by the service is server fetch/cache time; a provider-source timestamp/freshness contract for each symbol is not established.
- Legacy symbols include BTC/USDT and ETH/USDT; gold is represented through PAXGUSDT/PAXGUSD, not a verified XAU/USD feed. EUR/USD is absent. Legacy chart intervals include 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M; 30m is absent.
- Koin UI shows the requested market symbols/timeframes as static reference content but does not fetch the existing market API. No Koin outcome code consumes market data. The required XAU/USD and EUR/USD provider mapping, source timestamps, stale threshold, disconnect/rate-limit/fallback behavior, and 30m interval remain BELUM DIKETAHUI for the final reference panel.


---

# Market Reference Audit

**Source:** `src/market-data.js` and `src/index.js` at current main SHA.  
**Required Koin symbols:** BTC/USDT, ETH/USDT, XAU/USD, EUR/USD.  
**Required timeframes:** 1m, 5m, 15m, 30m, 1H.

## Current legacy provider architecture

### Ticker snapshot

`getLiveMarketSnapshot()` tries providers in sequence:
1. Kraken
2. Binance
3. CoinGecko

Observed code facts:
- Ticker request timeout: 5 seconds (`AbortSignal.timeout(5000)`).
- Successful snapshot cached for 5 seconds (`MARKET_TICKER_TTL_MS=5000`).
- Maximum stale cache age: 60 seconds (`MARKET_TICKER_MAX_STALE_MS=60000`).
- If all providers fail and an eligible cached snapshot exists, response is returned with `stale:true`; otherwise throws 503 `MARKET_DATA_UNAVAILABLE`.
- Snapshot maps PAXG, BTC, ETH, BNB, SOL, XRP and USDT. PAXG is a gold-token proxy, not direct XAU/USD.
- No EUR/USD pair in current ticker mapping.

### Legacy chart/order-book request

`getLiveTradeMarketData(symbol, intervalKey)`:
- Supported symbols: PAXG, BTC, ETH, BNB, SOL, XRP, GOLD.
- Binance first; then Kraken fallback.
- Binance uses `PAXGUSDT` for PAXG/GOLD and `{symbol}USDT` for other supported assets.
- Kraken maps BTC to XBTUSD; ETH, BNB, SOL, XRP to USD pairs; PAXG/GOLD to PAXGUSD.
- Candle request, depth and ticker are fetched with 7-second request timeout.
- Per-symbol/interval cache is 5 seconds; if both providers fail, cached data up to 60 seconds may be returned marked stale; otherwise 503 `MARKET_DATA_UNAVAILABLE`.

## Compatibility against Koin visual reference

| Required symbol | Current direct mapping | Status |
|---|---|---|
| BTC/USDT | BTCUSDT (Binance) / BTC or XBT USD pairs (Kraken fallback) | Partial match; quote conventions differ by provider. |
| ETH/USDT | ETHUSDT / ETHUSD | Partial match. |
| XAU/USD | PAXGUSDT/PAXGUSD proxy for gold | Not direct XAU/USD; must label accurately if used. |
| EUR/USD | No mapping found | Not implemented. |

| Required timeframe | Current map | Status |
|---|---|---|
| 1m | Yes | Supported |
| 5m | Yes | Supported |
| 15m | Yes | Supported |
| 30m | Not present in `TRADE_INTERVALS` inspected | Not implemented |
| 1H | Yes (`1h` underlying) | Supported |

## Failure states / refresh behavior

- Network request has AbortSignal timeouts.
- Binance and Kraken fallback paths exist for legacy chart data.
- Cache may surface stale values up to 60 seconds.
- Explicit stale/missing state reaches legacy trading UI via source label and market error handling.
- Current Koin Arena UI uses a placeholder SVG and static timeframe labels. It does not fetch the existing market API in the inspected view.
- Koin view is not proven to implement loading, stale, disconnected, rate-limited or recovery states for actual market data.
- Provider rate-limit details/thresholds and live consumer behavior are BELUM DIKETAHUI unless separately tested.

## Outcome isolation requirement

The new package says Market Reference is visual only and must not determine Koin round outcome. Existing market-data code supports the legacy trading flow; it does not constitute the future Koin outcome engine and must remain separate.

## Gate 0 gap

Direct XAU/USD and EUR/USD availability, 30m interval, source timestamps/freshness display for all four required Koin symbols, and complete browser error-state verification remain open. No market provider changes were made.

## Source recheck against final Koin reference — 2026-12-11T08:31:36+07:00

Fresh main source blob: `src/market-data.js` = `d6913319fcdf4268022f8ef6cee02b157f24fc43`.

Exact current-source facts:
- `TRADE_INTERVALS` maps 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; it does not contain 30m. 1H maps to provider value `1h`.
- Chart symbols accepted by `getLiveTradeMarketData`: PAXG, BTC, ETH, BNB, SOL, XRP, GOLD. There is no EUR symbol. GOLD/PAXG is mapped to PAXGUSDT for Binance and PAXGUSD for Kraken; this is a token proxy, not a direct XAU/USD feed.
- Ticker snapshot mapping includes PAXG, BTC, ETH, BNB, SOL, XRP and USDT. Kraken is attempted first, then Binance, then CoinGecko. There is no EUR/USD mapping.
- Ticker fetch timeout is 5 seconds; ticker cache TTL is 5 seconds and maximum stale cache age is 60 seconds.
- Chart provider requests use a 7-second timeout; Binance is attempted before Kraken; per-symbol/interval cache TTL is 5 seconds and cached chart data up to 60 seconds may be returned marked stale.
- These are legacy trading-market functions. The current Koin Arena view is a placeholder and is not proven to consume these providers. No market source is used as a Koin outcome authority.

| Final required reference | Current source | Gate 0 result |
|---|---|---|
| BTC/USDT | Binance BTCUSDT; Kraken fallback uses XBTUSD | PARTIAL provider quote mapping |
| ETH/USDT | Binance ETHUSDT; Kraken fallback uses ETHUSD | PARTIAL provider quote mapping |
| XAU/USD | PAXGUSDT/PAXGUSD proxy only | NOT DIRECT |
| EUR/USD | No mapping | NOT IMPLEMENTED |
| 1m / 5m / 15m / 1H | Present | SOURCE-SUPPORTED |
| 30m | Absent | NOT IMPLEMENTED |

Direct EUR/USD, direct XAU/USD, 30m candles, and full Koin UI loading/stale/disconnect/rate-limit/recovery verification remain open. No market provider or production source was changed.


## Current source recheck against the locked Koin market reference — 2026-12-11T05:39:47.487Z (2026-12-11 12:39:47 Asia/Jakarta)

Source blobs on current main: `src/market-data.js` = `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `src/index.js` = `3404333204784e93bfa5aaba4bcc00dd12041dae`; `src/ui.js` = `69928dc7dc539207d15e042b90d11c15574256d0`.

### Legacy provider implementation
- Ticker snapshot provider order: Kraken (`api.kraken.com/0/public/Ticker`) -> Binance (`data-api.binance.vision` then `api.binance.com`, `/api/v3/ticker/24hr`) -> CoinGecko (`api.coingecko.com/api/v3/simple/price`). Ticker set is PAXG, BTC, ETH, BNB, SOL, XRP plus fixed USDT; it does not include EUR/USD or direct XAU/USD.
- Detailed candles/order-book provider order: Binance first, Kraken fallback. Binance maps `GOLD`/`PAXG` to `PAXGUSDT`; Kraken maps GOLD/PAXG to `PAXGUSD`, BTC to XBTUSD, and ETH to ETHUSD. PAXG is a token proxy, not a direct XAU/USD instrument.
- `TRADE_INTERVALS`: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. No 30m. Target 1H maps to provider `1h`.
- Ticker fetch timeout 5s; chart/order-book fetch timeout 7s. Ticker cache TTL 5s and max stale 60s; per-symbol/interval chart cache TTL 5s and stale fallback up to 60s; chart cache maximum 48 items.
- `updatedAt` is generated from Worker receipt/fetch time (`new Date(fetchedAt).toISOString()` / `new Date().toISOString()`), not a provider-supplied source timestamp. Ticker cache under 5s is returned fresh; provider failure can return cached data marked `stale:true` up to 60s; after that it returns 503 `MARKET_DATA_UNAVAILABLE`. Chart provider HTTP failures fall through to the next provider; there is no explicit Retry-After/backoff policy or per-provider rate-limit handling.
- `/api/market` without symbol returns ticker snapshot; `/api/market?symbol=...&interval=...` returns detailed legacy chart/order-book data. For all-provider failure on default snapshot, endpoint returns 200 with `marketAvailable:false`; symbol-specific failures return 503.

### Current Koin UI vs required reference
- `memberKoinHomeView()` (`src/ui.js:4670+`) lists BTC/USDT, ETH/USDT and XAU/USD as placeholders; it does not load quotes. The picker includes BTC/USDT, ETH/USDT, XAU/USD and EUR/USD but labels each `Harga belum tersedia`.
- `memberKoinArenaView()` shows a dashed static SVG placeholder and timeframe `<span>` labels 1m/5m/15m/30m/1H. They are not wired to a chart request or selection handler. The preview says market data is visual only and no request is sent.
- Current Koin UI therefore has no provider mapping, quote timestamp, stale threshold, loading/missing/disconnect/rate-limit/error/reconnect behavior. Those states remain BELUM DIKETAHUI / not implemented for Koin.

### Critical isolation conflict
`src/index.js:1432-1468` calls `getLiveTradeMarketData(symbol,'1m')` when opening a legacy LONG/SHORT position and uses the returned market price to calculate margin, persist `entry_price`, and store provider/timestamp. This is legacy trade execution logic, not a visual-only Koin reference. It must not be reused by Koin; legacy trade routes must be isolated from the final Member path. No provider or production source was changed.


## Production Biner-scoped provider telemetry — 2026-12-11T14:05:34+07:00

Cloudflare Observability query (dataset `otel`, `cloudflare.script_name=biner`, 24h ending 2026-12-11T14:03:19.470+07:00) found:
- `api.kraken.com /0/public/Ticker`: GET 200, 52 requests.
- `/api/market` on `biner.my.id`: GET 200, 53 requests.
- Unique Biner-scoped server addresses: `biner.my.id`, `biner.premiumdigital-id.workers.dev`, `api.kraken.com`. Binance and CoinGecko hosts were not observed in this sample. That does not remove their source-code configuration or prove they will never be called; the observed provider traffic in this sample is dominated by Kraken ticker.
- 17 requests to the workers.dev hostname were only `GET /` HTTP 200; no API route appeared there.
- No XAU/USD direct endpoint, EUR/USD endpoint or 30m chart support was added. Existing code mapping gaps documented above remain unchanged.
- Telemetry queries were aggregate-only; no user payload, IP, cookie or account data was read. No provider test call or market setting change was made.


## Run 5 provider and symbol audit — current main

Source: `src/market-data.js`, blob SHA `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `src/index.js` `/api/market` handler, blob SHA `3404333204784e93bfa5aaba4bcc00dd12041dae`.

- Ticker snapshot provider order: Kraken → Binance → CoinGecko. Snapshot cache TTL: 5 seconds; last-good stale allowance: 60 seconds; response includes ISO `updatedAt` and `stale`. Ticker request timeout is 5 seconds.
- Chart/order-book provider order: Binance first, Kraken fallback. Request timeout: 7 seconds. Cache TTL: 5 seconds; a cached chart may be returned as stale for up to 60 seconds; after that the endpoint returns `503 MARKET_DATA_UNAVAILABLE`.
- Existing chart symbol contract accepts `PAXG`, `BTC`, `ETH`, `BNB`, `SOL`, `XRP`, `GOLD`; it does not directly accept the final display strings `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`. BTC/USDT and ETH/USDT require a mapping layer. GOLD is only a PAXG proxy, not a direct XAU/USD feed. EUR/USD is unsupported.
- Existing interval contract supports `1m`, `5m`, `15m`, `1H`, `4H`, `1D`, `1W`, `1M`; required `30m` is absent.
- Explicit provider rate-limit/backoff/Retry-After behavior is not evidenced. Failures fall through to the next provider; stale cache is used within the 60-second bound; after that the chart endpoint returns 503.
- Main Koin Arena uses a static SVG/reference placeholder and does not load the market API. Candidate PR #38 also uses a placeholder. Therefore freshness/loading/disconnected behavior for the Koin Arena is not implemented.
- Candidate outcome creation uses symbol/direction/stake/duration/policy only; no market quote is read to decide MENANG/KALAH. Market Reference remains a visual-only source as required.


## Run 7 market reference source revalidation — 2026-12-11T20:29:46+07:00

Current src/market-data.js is 367 lines. Exact source mapping:

- Chart intervals: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M (src/market-data.js:1-3). Required 30m is absent.
- Supported trade bases include PAXG, BTC, ETH, BNB, SOL, XRP and GOLD (src/market-data.js:183,334-339). BTC/USDT and ETH/USDT are mapped; GOLD/PAXG is a PAXG proxy, not a direct XAU/USD source. EUR/USD is not supported.
- Binance and Kraken provide chart/ticker sources; CoinGecko is a ticker fallback. GOLD/PAXG maps to PAXGUSDT/PAXGUSD (src/market-data.js:55-80,132-170,219,249-293).
- Ticker cache TTL is 5 seconds and maximum stale cache is 60 seconds (src/market-data.js:175-176); provider request timeouts are 5–7 seconds in the inspected helpers.
- Koin Arena UI displays BTC/USDT, ETH/USDT, XAU/USD and EUR/USD and timeframes 1m/5m/15m/30m/1H as static labels/placeholders (src/ui.js:4672-4718); it does not call the live market-data API.
- Current legacy chart providers are not a valid implementation of the required Koin visual-only contract. XAU/USD, EUR/USD and 30m require a separate verified mapping before Koin market reference acceptance. Market values must remain display-only and must never feed outcome selection.



## Run 8 — live v65 market endpoint and required-symbol reconciliation (2026-12-11T14:33:33Z)

A fresh Cloudflare Browser Rendering navigation to `GET https://biner.my.id/api/market` returned HTTP 200. Parsed response metadata:

- `source=Kraken`, `isLive=true`, `stale=false`, `marketAvailable=true`.
- `updatedAt=2026-12-11T14:33:33.459Z` (server response timestamp).
- Returned symbols: `PAXGUSDT`, `BTCUSDT`, `ETHUSDT`, `BNBUSDT`, `SOLUSDT`, `XRPUSDT`, `USDT` (7 total).
- This is the legacy trading ticker endpoint. It is not wired to the Koin Member views and is not an outcome input.

Source and live response agree on the required gaps:
- BTC/USDT and ETH/USDT have legacy provider mappings; current payload uses `BTCUSDT` and `ETHUSDT`.
- The gold-like entry is `PAXGUSDT`, a token proxy, not direct XAU/USD.
- EUR/USD is absent.
- Legacy candle intervals include 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; 30m is absent.
- Legacy ticker cache TTL is 5 seconds and stale fallback is bounded at 60 seconds; provider timeouts are 5–7 seconds. `updatedAt` is generated by Worker fetch/receipt time rather than a provider-supplied exchange timestamp. Explicit provider rate-limit/backoff/Retry-After behavior remains BELUM DIKETAHUI.
- Main Koin Home/Arena still render placeholders/static labels and do not call the live market API. Loading, missing, stale, disconnect, rate-limit and reconnect states for the Koin visual-only reference remain unimplemented.

The required Koin reference set remains BTC/USDT, ETH/USDT, XAU/USD and EUR/USD with 1m/5m/15m/30m/1H. Current production market endpoint does not satisfy XAU/USD, EUR/USD or 30m; it remains legacy-only. No market/provider code or production setting was changed.



### Additional current-main provider host confirmation
The current `src/market-data.js` source blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` (367 lines) uses Binance hosts `data-api.binance.vision` / `api.binance.com`, Kraken `api.kraken.com` for OHLC/Depth/Ticker, and CoinGecko `api.coingecko.com` as ticker fallback. The live v65 response at 14:33:33.459Z used Kraken and returned seven symbols only. This provider evidence does not change the Koin requirement: Market Reference remains visual-only and cannot determine outcome.



### Run 8 consolidated market snapshot
The 38-URL Browser Rendering evidence file `evidence/public/public-v65-smoke.json` confirms `GET /api/market` HTTP 200, source Kraken, `isLive=true`, `stale=false`, timestamp `2026-12-11T14:39:40.947Z`, and exactly seven legacy symbols: PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT, XRPUSDT, USDT. Required direct XAU/USD, EUR/USD and 30m remain absent. This endpoint remains legacy market data, not a Koin outcome source.


## Run 12 — current market-data source contract

- Current main source: src/market-data.js blob d6913319fcdf4268022f8ef6cee02b157f24fc43. Legacy chart providers are Binance Spot with fallback to Kraken; market ticker fallback order is Kraken, Binance, then CoinGecko. Request timeouts are 7 seconds for chart endpoints and 5 seconds for ticker endpoints.
- Legacy symbols map PAXG, BTC, ETH, BNB, SOL and XRP. BTC/ETH can be represented against USDT or USD depending on provider. GOLD/XAU is mapped to PAXG (PAX Gold) proxy, not direct XAU/USD. EUR/USD is not supported by the source.
- Legacy chart intervals include 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; required 30m is absent. Chart cache TTL is 5 seconds; a cached chart may be returned stale for up to 60 seconds after both providers fail. Ticker fallback may return stale cache for up to 60 seconds; provider timestamps are assigned at fetch time.
- Candidate PR #38 Koin Arena renders a static illustrative SVG and labels 1m/5m/15m/30m/1H; it does not call the market-data provider and has no live timestamp/freshness/error/disconnect state. It also does not use market data to determine outcome, which matches the visual-only boundary but does not satisfy the required reference-data acceptance.
- Required Koin symbols BTC/USDT, ETH/USDT, XAU/USD and EUR/USD plus timeframe 30m, provider mapping, freshness, loading/missing/stale/disconnect/rate-limit/error/fallback are not fully implemented. Market reference remains NO-GO.

## Run 15 — current-main Market Reference and Member placeholder revalidation (2026-12-12T04:39:32+07:00)

- Current-main `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0`.
- Provider order for ticker snapshots is Kraken → Binance → CoinGecko; ticker timeout 5 seconds, cache TTL 5 seconds, maximum stale allowance 60 seconds. Chart/order-book path is Binance first then Kraken, request timeout 7 seconds, cache TTL 5 seconds and stale cache up to 60 seconds. `updatedAt` is assigned by the Worker at fetch/receipt time; provider-supplied exchange timestamp/freshness is not persisted.
- Legacy chart mapping supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD. GOLD/PAXG is a PAXG proxy, not direct XAU/USD; EUR/USD is unsupported. Intervals are 1m/5m/15m/1H/4H/1D/1W/1M; required 30m is absent. Explicit Retry-After/backoff handling is not evidenced.
- Current-main Member Koin UI `src/ui.js:4672-4718` renders static SVG/placeholder chart data and labels 1m/5m/15m/30m/1H. Its selection list contains BTC/USDT, ETH/USDT, XAU/USD and EUR/USD labels but says price is unavailable; it does not call the live market API. The current UI uses separate stage-picker and preview modal render paths, not the final single-sheet behavior. These are nonfunctional UI shells, not market-data acceptance.
- No market data is used by a production Koin outcome engine because no such engine exists. Required symbols/timeframes, timestamps, freshness/error/reconnect states remain NO-GO; any future reference data must remain display-only.
- No provider configuration, UI, Worker or production data was changed.


## Run 19 — market-driven outcome candidate conflict (2026-12-12T08:36:00+07:00)

- Active README states that Market Reference is visual only and is not the outcome source (README lines 117–118 and required disclosure line 179). Production main still has no Koin outcome engine or Koin market-feed contract.
- PR #38 candidate adds `resolveHybrid5mRound` in `src/koin-round-rules.js:95–147`. When the price delta reaches two pips, the function decides MENANG/KALAH from `closingTicks > entryTicks` and the selected direction. That makes the reference market movement an outcome input and conflicts with the authoritative package.
- Candidate `createRound` currently rejects 300-second rounds with `HYBRID_5M_FEED_NOT_READY` and all round creation remains disabled by `KOIN_ROUND_ENGINE_READY=false`; the conflicting path is not live. Do not enable it as currently written.
- The active package leaves supported duration list and stake min/max as BELUM DIKETAHUI in `04_DATA_DAN_API/04_KONTRAK_DATA_DAN_INVARIANT.md:95–101`. Candidate constants must not be promoted to accepted configuration without authoritative evidence.


## Run 20 — market reference versus candidate outcome boundary — 2026-12-12T09:30:22+07:00

- Current-main market endpoint `GET /api/market` supports public snapshot, legacy symbol/interval data, and an exchange-rate query. The legacy trade-open handler consumes `getLiveTradeMarketData` for its own asset-position engine; this is a legacy trading contract, not an approved Koin outcome source.
- The active ZIP's product decision and README require Market Reference to be visual only and never determine Koin MENANG/KALAH.
- PR #38 candidate violates this boundary for 5m: `src/koin-round-rules.js` blob `604f40fcb76aab500a3d0bfbc045f5bf04f8ce43`, lines 136–146 compare closing ticks with entry ticks and direction to compute `won`; the test suite explicitly asserts this market-driven result. A missing/stale exact-expiry tick also selects a technical refund path rather than leaving outcome to the Admin Winrate policy.
- PR #38 is currently fail-closed and draft; no Koin round is enabled or deployed. The presence of this code in a candidate branch is a conformance blocker, not production behavior.
- Existing legacy provider map and PAXG-as-Gold proxy remain unsuitable evidence for direct `XAU/USD` and `EUR/USD` reference contracts. Provider mapping, timestamps, stale threshold, refresh and fallback for all final symbols/timeframes remain incomplete for the Koin visual-only surface.
- No new market request, production mutation or screenshot capture was performed in this run.


## Run 47 — G0-MARKET-REFERENCE-047 current-main symbol/timeframe conformance

- Exact authoritative ZIP reopened and verified: SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; ZIP integrity PASS; manifest 64/64 files and root README hash verified.
- Current main source blobs inspected: market-data.js `d6913319fcdf4268022f8ef6cee02b157f24fc43`, index.js `3404333204784e93bfa5aaba4bcc00dd12041dae`, ui.js `69928dc7dc539207d15e0422b90d11c15574256d0`.
- Verified the Koin Arena still displays static symbol/timeframe labels and does not fetch Koin market data. Legacy Worker supports BTC/ETH via exchange-specific pairs, GOLD via PAXG proxy, but not direct XAU/USD or EUR/USD; 30m is absent.
- Existing tests cover provider fallback, 60s stale cache, PAXG proxy and provider-offline response. No tests cover the final Koin symbols, 30m, or Koin reference freshness states.
- Evidence: `evidence/market-reference-symbol-timeframe-audit-20261212.md`. Market mapping is source-inventoried; Koin reference contract remains NO-GO.
- No npm test rerun; no code or production change. Worker/D1/public/auth/data remain unchanged.
- **Next exact task:** G0-UI-LEGACY-ROUTE-048 — trace all Member navigation entry points and direct API reachability for legacy deposit/withdrawal/exchange/Dipay/trading routes; classify whether any are reachable from the current Koin Member experience and preserve all unverified external-consumer dependencies.


## Run 55 — G0-MARKET-REFERENCE-AUDIT-055 (2026-12-12T17:29:36+07:00)

- Current legacy ticker providers: Kraken → Binance → CoinGecko; ticker TTL 5s, max stale 60s, provider timeout 5s. Chart provider order Binance → Kraken; chart cache 5s, stale fallback 60s, request timeout 7s.
- Legacy bases are PAXG/BTC/ETH/BNB/SOL/XRP plus USDT/USD reference. GOLD is a PAXG proxy, not direct XAU/USD. EUR/USD and 30m are unsupported. Legacy chart intervals are 1m/5m/15m/1H/4H/1D/1W/1M.
- Koin Home/Arena use static labels/placeholders for BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and 1m/5m/15m/30m/1H. No Koin market API/fetch, timestamp, freshness, stale, loading, disconnect or rate-limit state is integrated. Member UI test asserts no production API calls.
- Legacy chart UI polls every 15s; legacy trade open consumes market price for separate USDT positions and rejects stale quotes. No current Koin code consumes market prices for outcomes; Koin preview copy says market is visual only.
- Existing tests cover legacy provider fallback/stale/error and PAXG proxy; no Koin-specific feed/error/freshness test.
- Evidence: `evidence/market-reference-current-main-audit-20261212.md`.

**Result:** legacy feed behavior verified; required Koin market reference is still a static placeholder and does not match the legacy provider mapping. Outcome isolation is currently by absence of Koin integration, not by a completed server-side engine. Gate 0 remains NO-GO.


## Run 74 — current-main source and freshness revalidation — 2026-12-12T23:22:11+07:00

- Rechecked current main blobs: `src/market-data.js` `d6913319fcdf4268022f8ef6cee02b157f24fc43` (367 lines) and `src/ui.js` `69928dc7dc539207d15e042b90d11c15574256d0`.
- Legacy provider/freshness remains Kraken→Binance→CoinGecko for ticker (5s timeout/TTL, 60s stale cap) and Binance→Kraken for chart (7s timeout, 5s cache, 60s stale cap). GOLD remains PAXG proxy; EUR/USD and 30m are absent; provider timestamp is Worker fetch time.
- Koin Home has 3 placeholder cards (BTC/USDT, ETH/USDT, XAU/USD); picker includes EUR/USD as unavailable; Arena renders static SVG and static timeframes without fetch, timestamp or error/reconnect state. No Koin outcome reads market data.
- Live runtime refresh could not be completed: web open internal error; Browser Rendering JSON returned 429/error 2001 and asked to wait 26,873 seconds. No retry. Last successful runtime evidence remains 11 December, not a current check.
- Evidence: `evidence/market-reference-current-source-refresh-20261212-2322wib.md`. No source/provider/production change.



## Run 86 — G0-MARKET-REFERENCE-PROVIDER-FRESHNESS-086 — 2026-12-13T00:23:49.662+07:00 (Asia/Jakarta)

- Reopened the exact authoritative ZIP; archive SHA-256 and 64/64 manifest payload hashes PASS. Root README SHA-256: `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.
- Rechecked current main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`, active Worker v65 (100%), deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, D1 binding `DB` / `biner-db`.
- Source audit now closes the legacy provider sequence, timeout/cache/stale/error behavior, and exact Koin compatibility. Ticker: Kraken→Binance→CoinGecko, 5s request timeout, 5s cache TTL, 60s stale cap. Chart: Binance→Kraken, 7s timeout, 5s cache, 60s stale cap. Worker `updatedAt` is fetch time, not provider event time.
- Required Koin mapping remains incomplete: BTC/USDT and ETH/USDT are partial across USD/USDT provider pairs; XAU/USD is only a PAXG/GOLD proxy; EUR/USD is absent; 30m is absent. The Koin timeframes are static labels and are not connected to the legacy chart API.
- Koin Home/Arena/preview are local placeholders; UI tests assert no production API calls. No Koin outcome engine or market-consuming round API exists on main. The current Koin display is visual-only by absence of integration, not proof of a completed outcome-isolation engine.
- Legacy market mapper labels Kraken/CoinGecko USD quotes as USDT; record this as a legacy quote-denomination risk, not a Koin integration.
- Public GET runtime probe was URL-not-accessible before response; no status or live provider health claimed. Exact Worker etag→Git commit association remains BELUM DIKETAHUI.
- Evidence: `docs/gate0/evidence/market-reference-provider-freshness-20261213-0023wib.md`. **Market reference source audit complete; Koin market contract remains PARTIAL/NO-GO.** No code/provider/production change.

**Next task after Run 87:** `G0-API-DIPAY-CALLBACK-POSITIVE-PATH-088` — verify the positive signed callback path and its external-consumer dependency in isolated local D1, without touching production or retiring the legacy endpoint.


## Run 115 — current-main Market Reference and outcome boundary — 2026-12-13T04:02:40+07:00

- Current source rechecked: `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `src/ui.js` blob `69928dc7dc539207d15e0422b90d11c15574256d0`; `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`.
- Legacy provider sequence/freshness confirmed: ticker Kraken→Binance→CoinGecko (5s timeout, 5s cache, stale up to 60s); chart Binance→Kraken (7s timeout, 5s cache, stale up to 60s). `updatedAt` is Worker fetch time, not provider event time.
- Legacy symbols remain PAXG/BTC/ETH/BNB/SOL/XRP with GOLD→PAXG proxy. Direct XAU/USD, EUR/USD and 30m are unsupported.
- Koin Member renderers at `src/ui.js:4672–4720` show static visual placeholders and timeframes; no `/api/market` fetch, provider timestamp, stale/reconnect/error state or live price is wired into Koin Home/Arena. Legacy UI's three `/api/market` calls are outside the Koin Member renderer.
- Legacy trading open uses live price for entry/margin and stale rejection; legacy Admin settlement uses Admin-supplied P/L, not Koin outcome. Current main has no Koin round/outcome endpoint.
- Candidate PR #38 head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0` still contains market-direction outcome for 5m at >=2 pips (`HYBRID_5M_MARKET`, `policyUsed=false`), contrary to visual-only rule. PR remains draft and fail-closed; do not promote this path.
- Evidence: `evidence/market-reference-live-data-20261213-0402wib.md`.
- No provider calls, source changes or production changes.


## Run 127 — exact PR #38 outcome-source exclusion refresh

- Current PR #38 head no longer contains the earlier 5-minute market-direction outcome branch. `createRound` resolves outcome from the server-side accepted Admin Winrate policy and secure random ticket; `src/koin-engine.js` does not call `src/market-data.js` or any provider. Symbol/direction are round metadata only.
- Koin Member market cards remain static visual placeholders. No provider event timestamp, freshness/stale threshold, refresh, missing/disconnected/rate-limit/error state or fallback is wired into the Koin renderer.
- Required Market Reference symbols/timeframes therefore remain incomplete in live data handling even though outcome-source separation is now evidenced in the candidate.
- Current production main has no Koin renderer/API integration; legacy market feed remains separate and has unsupported XAU/USD, EUR/USD and 30m mapping.
- Evidence: `evidence/koin-technical-state-no-auto-refund-20261213-0533wib.md`.

## Run 131 — current main Market Reference implementation audit

- Providers: Binance Spot, Kraken public API, CoinGecko ticker fallback. Chart requests have 7-second timeout; ticker requests have 5-second timeout.
- Cache: ticker snapshot TTL 5 seconds, maximum stale fallback 60 seconds; chart cache TTL 5 seconds, stale cached chart fallback 60 seconds. UI refresh interval 15 seconds.
- Timestamp: `updatedAt` is generated locally after fetch; provider source timestamps are not preserved. All-provider failure beyond cache freshness returns 503 `MARKET_DATA_UNAVAILABLE`.
- Symbols currently supported for chart: PAXG, BTC, ETH, BNB, SOL, XRP, GOLD. GOLD maps to PAXG proxy. Required XAU/USD and EUR/USD are not implemented; no EUR pair.
- Intervals currently supported: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. Required 30m is missing.
- UI has loading/error/stale states and a 15-second refresh loop. No dedicated disconnected state; no explicit provider 429 backoff/rate-limit policy. Legacy `/api/market?symbol=...` returns 410 in current main; default `/api/market` snapshot remains for public ticker.
- The current simulator prototype says market reference is informational only, but still displays disabled IDR/Rp/85%/DATA CONTOH content and old periods. It is not a compliant Koin Member Market Reference screen.
- No active Koin-specific visual-only market adapter. No evidence of market data being consumed by Koin outcome code; candidate engine is not deployed.
- **Market Reference Gate 0: NO-GO.** Evidence: `evidence/owner-bootstrap-ci-663-and-market-reference-20261213-0635wib.md`.

## Run 141 — current-main source and final symbol coverage recheck

- Current main `src/market-data.js` blob `d1aa55fa212f58a6cef5c6bc557ee7adeda3f2bd`; `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.
- Legacy provider order remains Kraken/Binance/CoinGecko for ticker and Binance/Kraken for chart. Current chart symbols PAXG/BTC/ETH/BNB/SOL/XRP; GOLD is a PAXG proxy. Required XAU/USD and EUR/USD remain unsupported. Current intervals include 1m/5m/15m/1H but omit 30m.
- Current `/api/config` says `KOIN_PREVIEW`, engine NOT_CONFIGURED, rounds disabled, and Global/Per User Winrate NOT_CONFIGURED. No Koin-specific visual market adapter, freshness/stale/error/reconnect handling, or Koin outcome integration is deployed. Market Reference remains visual-only by product contract.
- Market Reference Gate 0 remains NO-GO. Evidence: `evidence/gate0-run141-live-public-d1-market-20261213-0837wib.md`.

## Run 143 — current-main source revalidation

- Current main `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.
- Current Worker route imports and calls only `getLiveMarketSnapshot`; `GET /api/market` is handled at `src/index.js:436-469`. No `getLiveTradeMarketData` call exists in current `src/index.js`; legacy symbol queries are rejected at line 446.
- Providers: ticker Kraken → Binance → CoinGecko; chart Binance → Kraken. Chart timeout 7s; ticker timeout 5s. Ticker cache 5s with max stale 60s; chart cache 5s with max stale 60s.
- `updatedAt` is generated locally after fetch; provider event timestamps are not preserved. Provider errors fall through to the next provider; beyond stale window returns 503 `MARKET_DATA_UNAVAILABLE`. No explicit 429 Retry-After/backoff or Koin disconnected-state contract found.
- Supported chart symbols remain PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; GOLD is a PAXG proxy. Ticker supports PAXG/BTC/ETH/BNB/SOL/XRP/USDT. XAU/USD and EUR/USD are absent; 30m interval is absent.
- Current Member renderer has no Koin-specific visual market adapter. Required Koin disclosure and visual-only market contract are not implemented in production.
- **Market Reference Gate 0: NO-GO.** Evidence: `evidence/gate0-market-reference-source-revalidation-run143-20261213.md`.

## Run 145 — current-main provider and final-spec parity recheck

- Current provider consumers are Binance, Kraken and CoinGecko. Public ticker fallback order is Kraken → Binance → CoinGecko; ticker timeout 5s, cache TTL 5s, stale fallback up to 60s.
- Legacy chart helper uses Binance → Kraken, 7s provider timeout, 5s cache and up to 60s stale fallback. It is exported but not imported by current src/index.js; no active Koin chart adapter exists.
- updatedAt is generated from Worker fetch time; provider event timestamps are not used.
- Current symbols include BTC/USDT, ETH/USDT, BNB/USDT, SOL/USDT, XRP/USDT and PAXG/USDT; GOLD is a PAXG proxy. Direct XAU/USD and EUR/USD are absent.
- Current interval map includes 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; required 30m is absent.
- No Koin-specific loading/missing/stale/disconnect/rate-limit/error state contract is wired to Member screens. Market data is not connected to an outcome engine.
- **Market Reference final-spec acceptance remains NO-GO.**
- Evidence: evidence/gate0-api-external-consumer-inventory-run145-20261213.md.


## Run 147 — current-main Market Reference revalidation

- Current main sources inspected: `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`, `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`, `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`.
- Member home only lists BTC/USDT, ETH/USDT and XAU/USD placeholders; EUR/USD absent. Member Arena uses a static SVG placeholder and has no market fetch, selected symbol control, price, timestamp, loading/error/stale/disconnect/retry state.
- Arena timeframe labels 1m, 5m, 15m, 30m, 1H are non-interactive spans, not data controls.
- Authenticated Member refresh skips `/api/market` entirely. Public `GET /api/market` is used only when there is no authenticated user.
- Worker `GET /api/market` calls `getLiveMarketSnapshot()`, which supplies tickers for PAXG/BTC/ETH/BNB/SOL/XRP and USDT. PAXG is only a gold proxy, not XAU/USD; EUR/USD is absent.
- The legacy chart helper advertises 1m/5m/15m/1H/4H/1D/1W/1M, with no 30m. It is not imported by the Worker route; `GET /api/market?symbol=...` is blocked with HTTP 410 by the legacy financial route guard.
- Provider order: Kraken → Binance → CoinGecko. Worker fetch timestamps are used as `updatedAt`; provider event timestamps are not available/validated for the ticker snapshot. Cache TTL 5 seconds, stale fallback up to 60 seconds. A fast-cache stale condition is unreachable; provider failure beyond max stale returns helper 503 but Worker wraps it as HTTP 200 with `marketAvailable=false`.
- Provider 429/non-2xx responses fall through to the next provider; explicit Retry-After/backoff/circuit breaker not found.
- No current market data path feeds Koin outcome; Market Reference remains visual-only in the active Member path.
- **Required symbol/timeframe/Member integration acceptance: NO-GO. Outcome separation: source-level PASS.**
- Evidence: `evidence/gate0-run147-market-reference-source-revalidation-20261213.md`.


## Run 149 — exact market provider and Member wiring revalidation

- `src/market-data.js` current main blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`: ticker providers Kraken → Binance → CoinGecko; chart providers Binance → Kraken.
- Existing bases are PAXG, BTC, ETH, BNB, SOL, XRP and USDT. `GOLD` is a PAXG proxy. XAU/USD and EUR/USD are not provided.
- Existing chart intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. Required 30m is absent.
- Ticker cache TTL 5 seconds and max stale fallback 60 seconds; chart cache TTL 5 seconds and stale fallback 60 seconds. Request timeouts are 5 seconds (ticker) and 7 seconds (chart/order book).
- Snapshot `updatedAt` is generated from Worker fetch time, not provider/exchange event time. Provider timestamp and a separate freshness field are not propagated.
- `src/index.js` current main blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`: `GET /api/market` calls only `getLiveMarketSnapshot()`; query variants `?symbol=` and `?rates=` return 410 `LEGACY_FEATURE_DISABLED`. `getLiveTradeMarketData()` is not wired into Worker routes.
- `src/ui.js` current main blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`: authenticated Member refresh skips `/api/market`; active Koin view block has no market API call; Arena renders a static chart placeholder and 1m/5m/15m/30m/1H chips. Home references BTC/USDT, ETH/USDT and XAU/USD as unavailable.
- Market Reference integration remains **NO-GO**. It is not an outcome source, but current Member screens are not connected to a data provider and required symbols/timeframe/freshness are not met.
- Evidence: `evidence/gate0-run149-active-member-market-wiring-20261213.md`.

## Run 154 — current market-source and Member wiring reconciliation

- Current main `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- Legacy chart provider mapping: Binance Spot first, then Kraken; ticker snapshot provider order Kraken -> Binance -> CoinGecko. CoinGecko IDs cover PAX Gold, Bitcoin, Ethereum, BNB, Solana and Ripple. There is no EUR/USD provider mapping.
- Legacy symbol allowlist is PAXG, BTC, ETH, BNB, SOL, XRP and GOLD. GOLD/PAXG is a PAXG proxy (PAXGUSDT on Binance or PAXGUSD on Kraken), not a direct XAU/USD quote. No EUR/USD symbol is accepted. Kraken fallback requests USD pairs (PAXGUSD/XBTUSD/ETHUSD etc.) while the common ticker mapper labels output quote as USDT; this is a quote-label mismatch in the legacy market snapshot path.
- Legacy chart interval map at lines 1–4 is 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; required 30m is absent. Kraken candle interval map at line 133 also does not include 30m.
- Cache/freshness: ticker TTL 5,000 ms; ticker maximum stale fallback 60,000 ms; chart cache 5,000 ms and cached fallback up to 60,000 ms. Ticker request timeout 5,000 ms; chart/order-book request timeout 7,000 ms. Snapshot `updatedAt` is generated from Worker fetch time, not the provider/exchange event timestamp.
- The active Koin Member UI is a separate preview scaffold in `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`: home lists BTC/USDT, ETH/USDT and XAU/USD as unavailable; the reference selector lists all four required symbols including EUR/USD, with “Harga belum tersedia”; Arena shows static 1m/5m/15m/30m/1H labels and a chart placeholder. No active Koin Member call to `/api/market` is present.
- The legacy `GET /api/market` endpoint remains public and is observed 25x HTTP 200 in the 24-hour telemetry window; source labels its response `tradingMode: SANDBOX`. It is not wired into the Koin preview screens and is not an outcome source.
- Required final reference symbols/timeframes are not met by the legacy provider; the new Koin screen only displays placeholders. Market Reference remains reference-only in the Koin copy, but live reference integration, freshness contract and error/loading/stale UX are not complete.
- Evidence: `evidence/run154-live-public-config-d1-telemetry-20261213.md`.


## Run 158 — market provider, symbol and timeframe gap (2026-12-13T16:43:13.936Z (2026-12-13T23:43:13.936+07:00, Asia/Jakarta))

- src/market-data.js is deployed (blob d6913319fcdf4268022f8ef6cee02b157f24fc43). Ticker provider fallback order: Kraken → Binance → CoinGecko; chart provider order: Binance → Kraken. Ticker cache TTL=5s, maximum stale fallback=60s; chart cache TTL=5s, maximum stale fallback=60s. Ticker requests timeout=5s; chart requests timeout=7s. Provider non-2xx responses surface provider HTTP errors and trigger fallback; if all providers fail and cached data exceeds 60s, API returns MARKET_DATA_UNAVAILABLE/503.
- Existing market bases are PAXG, BTC, ETH, BNB, SOL, XRP, plus USDT. GOLD/XAU is represented by a PAXG proxy (Binance PAXGUSDT / Kraken PAXGUSD), not an XAU/USD spot feed. EUR/USD is unsupported. Required 30m interval is absent; code supports 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M.
- The Member Arena UI lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD plus 1m/5m/15m/30m/1H, but current Member refresh() does not fetch /api/market; the Arena chart is an SVG placeholder. The legacy market provider is not integrated into the Koin reference surface.
- Therefore required symbol/timeframe mapping, timestamp/freshness behavior and provider fallback are only partially implemented for legacy market UI; Koin Market Reference acceptance remains NO-GO. No market data or external provider settings were changed.

## Run 159 — current-main provider and Koin Arena source cross-check (2026-12-14T00:59:23+07:00)

Current main: `109877939349191b5951fd765bf57c581642762e`.

Source evidence:
- `src/market-data.js`, blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`: lines 1–3 expose `1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M`; `30m` is absent.
- Same file lines 56 and 135 map `GOLD`/XAU-like display to `PAXGUSDT` and `PAXGUSD` proxy pairs. Lines 183 and 338–339 allow only `PAXG, BTC, ETH, BNB, SOL, XRP, GOLD`; EUR/USD is not supported.
- Same file lines 175–176 set ticker cache TTL=5s and maximum stale age=60s; lines 305–329 show ticker fallback order Kraken → Binance → CoinGecko and stale-cache fallback. Chart fallback starts Binance at line 346 and then Kraken at line 355. Request timeouts are 5s for ticker and 7s for chart (lines 189 and 50).
- `src/index.js`, blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`: lines 105–107 wrap `getLiveMarketSnapshot()`; lines 469–475 expose only `GET /api/market` and return a legacy public ticker snapshot with `tradingMode: SANDBOX`, or an unavailable response. The Koin screen does not call this endpoint.
- `src/ui.js`, blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`: lines 4392–4397 render the Koin Arena chart as a static SVG placeholder, display the 1m/5m/15m/30m/1H labels as non-interactive spans, and explicitly say no reference price has been loaded in preview. No Koin market hook/fetch is present in this renderer.
- Legacy trading UI uses different symbols and timeframes (PAXG/BTC/ETH/BNB/SOL/XRP and 1m/5m/15m/1H/4H/1D); it does not satisfy the locked Koin visual reference contract.

Conclusion: provider/cache/fallback behavior is evidenced for the legacy market surface only. Required Koin symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and timeframe 1m/5m/15m/30m/1H are not integrated. XAU is a PAXG proxy, EUR/USD and 30m are unsupported, and the Koin chart remains static. Market Reference acceptance remains NO-GO; no market API/provider setting or production data was changed.


## Run 163 — current market source and Koin Arena integration

Production main SHA: `109877939349191b5951fd765bf57c581642762e`.

- `GET /api/market` in `src/index.js` calls `getLiveMarketSnapshot()` from `src/market-data.js`; the Worker imports only that snapshot function. The separate `getLiveTradeMarketData()` candle helper is not imported into the active Worker route map.
- Ticker provider fallback order is Kraken → Binance → CoinGecko. `MARKET_TICKER_TTL_MS=5000`, maximum stale cache age 60,000 ms, ticker request timeout 5 seconds. Snapshot includes ISO `updatedAt` and `stale`; when no provider and no valid cache exist, the snapshot call throws and `/api/market` returns `marketAvailable:false` with an empty market list.
- Active ticker bases are PAXG, BTC, ETH, BNB, SOL, XRP (USDT quote). There is no EUR/USD feed. Gold is a PAXG proxy, not a direct XAU/USD feed. The candle helper interval map is 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M; 30m is absent. That helper has no active API route.
- `GET /api/market?symbol=...` and `?rates=...` are blocked by the legacy financial API guard with HTTP 410. The unparameterized `/api/market` snapshot remains available.
- `memberKoinArenaView()` and `memberKoinModalHtml()` display BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and timeframe controls, but the Arena view makes no `/api/market` call. It displays `Harga belum tersedia` and states that the graph is only an educational visual reference. Thus current Koin Arena has no live market feed, freshness UI, or provider fallback.
- No market data is used to determine Koin outcome. No outcome engine is configured. Explicit per-client rate limiting for the unparameterized market snapshot was not found; provider timeouts and server cache are present.

**Conclusion:** the existing generic market snapshot is not the four-symbol/timeframe reference contract in the final ZIP, and it is not wired to Koin Arena. Provider timestamps/staleness exist only in the generic snapshot helper; the target Member Arena's loading/missing/stale/disconnect states remain `BELUM DIKETAHUI`/not implemented.

---

## Run 168 — production-main Market Reference source check (2026-12-14T08:41:47.941+07:00)

- Koin home view (`src/ui.js:4373–4385`) shows BTC/USDT, ETH/USDT and XAU/USD as visual cards only; the Arena selector (`4414`) includes BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. Timeframe labels are 1m, 5m, 15m, 30m and 1H (`4396`).
- Koin Arena uses a static SVG placeholder and text `Harga belum tersedia`; no provider call, symbol mapping, price field, server timestamp, freshness threshold, stale handling, refresh interval, disconnect handling, rate-limit handling or fallback feed is wired to these Koin views.
- Legacy `GET /api/market` exists in `src/index.js:469+` and returns legacy market data with `tradingMode: SANDBOX`; no Koin view calls it. It is not an outcome source.
- Conclusion: current Koin Market Reference is visual placeholder only, matching the non-authoritative intent but not a live/reference-data implementation. Exact provider/freshness contract remains **BELUM DIKETAHUI**; Gate 0 remains NO-GO for round integration.


---

## Run 169 — market-reference scope and non-authoritative conversion note (2026-12-14T09:24:17+07:00)

- The authoritative ZIP continues to define BTC/USDT, ETH/USDT, XAU/USD, and EUR/USD Market Reference as visual-only and not an outcome source. Provider freshness, stale threshold, and all failure-state behavior remain incompletely evidenced in production.
- PR #58 adds a 14 December addendum containing a backend 1 Koin = Rp100 asset-price normalization. That addendum is outside the authoritative ZIP and is not adopted as an active product decision in this run. No price-to-Koin conversion is added to production.
- No market data source, mapping, refresh, cache, fallback, or outcome behavior was changed in production.
- Gate 0 remains NO-GO for market-data-dependent functional work.

 
## Run 176 — deployed Market Reference source cross-check (2026-12-14T15:31:33+07:00, Asia/Jakarta)

Current main commit 5dfa1a2 and deployed source commit 4d7076d have identical src/market-data.js blob d6913319fcdf4268022f8ef6cee02b157f24fc43 and src/ui.js blob bd414ee9187e4690a13b92da92634bc5d75a82a8. Worker v74 therefore runs the same market/UI source inspected here.

- Legacy ticker provider fallback remains Kraken → Binance → CoinGecko; ticker TTL 5 seconds; maximum stale cache age 60 seconds; request timeout 5 seconds. The legacy chart helper uses Binance then Kraken, 5-second cache and 7-second provider timeout.
- Supported legacy bases are PAXG, BTC, ETH, BNB, SOL and XRP, plus USDT. Gold/XAU is a PAXG proxy, not a direct XAU/USD feed. EUR/USD is unsupported.
- Legacy chart intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M. Required 30m is absent.
- GET /api/market returns only the generic legacy snapshot. Requests with symbol or rates query parameters are retired with HTTP 410. Koin Arena still renders a static SVG reference placeholder and does not fetch the market API.
- No Koin-specific price mapping, server timestamp, freshness/stale threshold, refresh, loading/missing/stale/disconnected/rate-limit/error/fallback state is wired to the Arena. Market data is not an outcome source.

**Decision:** legacy provider implementation is evidenced, but the exact four-symbol/five-timeframe Koin visual reference contract is not integrated. Market Reference remains NO-GO for functional acceptance.


## Run 179 — current-main provider mapping cross-check (2026-12-14T17:45:39+07:00, Asia/Jakarta)

Source blobs on main: `src/index.js` 7223896e43dfb229afc0d0d1e7d84a41874dbd18; `src/market-data.js` d6913319fcdf4268022f8ef6cee02b157f24fc43; `src/ui.js` bd414ee9187e4690a13b92da92634bc5d75a82a8.

- The Worker imports and uses only `getLiveMarketSnapshot()` for `GET /api/market`. The separate candle helper `getLiveTradeMarketData()` is not imported by the active Worker route.
- Generic ticker provider order is Kraken → Binance → CoinGecko. Bases are PAXG, BTC, ETH, BNB, SOL and XRP; USDT is a fixed row. Cache TTL 5s, max stale age 60s, ticker timeout 5s.
- Chart helper uses Binance then Kraken, 5s cache, max stale age 60s and 7s request timeout. Supported intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; 30m is absent.
- Gold is a PAXG proxy; direct XAU/USD and EUR/USD feeds are absent. Koin Arena has no live call to this helper.
- Required Koin symbols/timeframes therefore remain unmet. Market data is not an outcome source.


## Run 188 — current market provider and mapping (2026-12-15T00:36:46.563+07:00)

- Current `src/market-data.js` uses Binance and Kraken for candles/order book/ticker data, with CoinGecko as a ticker fallback. GOLD maps to PAXG (`PAXGUSDT` / `PAXGUSD`), not an exact XAU/USD feed.
- Current ticker bases are PAXG, BTC, ETH, BNB, SOL, XRP. EUR/USD is absent. The current interval map includes 1m, 5m, 15m, 1h, 4h, 1d, 1w and 1M; 30m is absent.
- Ticker cache TTL is 5,000 ms and maximum stale cache is 60,000 ms. Snapshot requests use 7-second timeout; ticker requests use 5-second timeout. The code falls back between Kraken/Binance and CoinGecko for ticker data.
- This is legacy trading market data. The Koin Member UI does not call it for round outcomes; it is not an approved source of game outcome. Required Koin visual references BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and timeframe 1m/5m/15m/30m/1H are not fully mapped by current code. Provider freshness and error-state acceptance for the Koin-only visual reference remain open.


## Run 188 live market response addendum (2026-12-15T00:40+07:00)

- Live `GET /api/market` on Worker v75 returned HTTP 200, source Kraken, `isLive=true`, `stale=false`, updated `2026-12-14T17:40:14.821Z`.
- Returned symbols: PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT, XRPUSDT, USDT. The required EUR/USD is absent and the gold instrument is PAXGUSDT, not XAU/USD. The current endpoint is legacy market data and remains separate from game outcomes.


## Run 189 — live Worker v78 market endpoint (2026-12-15T01:09:32.492+07:00)

- Fresh `GET https://biner.my.id/api/market` returned HTTP 200 on active Worker v78. Response: `source=Kraken`, `isLive=true`, `stale=false`, `marketAvailable=true`, `tradingMode=SANDBOX`; snapshot timestamp `2026-12-14T18:09:16.663Z`.
- Returned bases: PAXG, BTC, ETH, BNB, SOL, XRP, USDT. Gold is `PAXGUSDT` / PAX Gold proxy; no direct XAU/USD. No EUR/USD. BTCUSDT and ETHUSDT are present, but the Koin Arena UI does not consume this endpoint.
- Source fallback order remains Kraken → Binance → CoinGecko. Ticker TTL 5s; max stale 60s; ticker timeout 5s; chart timeout 7s. Legacy chart intervals include 1m/5m/15m/1H/4H/1D/1W/1M; no 30m. Koin-required 1m/5m/15m/30m/1H selector and stale/disconnected/error UI are not wired.
- The market endpoint is legacy visual data and must not determine Koin outcome. Required Koin reference symbols remain mismatched; Market Reference acceptance is NO-GO.


## Run 189 correction — live snapshot version attribution (2026-12-15T01:16:13.355+07:00)

- The live market snapshot at `2026-12-14T18:09:16.663Z` was retrieved after v79 deployment `2026-12-14T18:08:22Z`; correct runtime attribution is Worker v79, not v78. Previous v78 label is superseded.
- v79 live result: HTTP 200, Kraken, live/non-stale, marketAvailable=true, SANDBOX. Returned PAXG/BTC/ETH/BNB/SOL/XRP/USDT. PAXG remains a gold proxy, not direct XAU/USD; EUR/USD absent.
- Koin UI still hardcodes .vxc instruments and does not consume the generic market endpoint. Required Koin symbols and 30m timeframe remain missing; no outcome use is permitted.


## Run 190 — current v79 visual market reference boundary (2026-12-15T01:28:51+07:00)

- Active v79 `GET /api/market` returned HTTP 200 in the current route smoke. This confirms endpoint availability only; the current Koin Member refresh does not call it while a Member is signed in.
- Current `src/market-data.js` remains the legacy provider pipeline (Kraken → Binance → CoinGecko for ticker fallback). Gold is a PAXG proxy, not direct XAU/USD; EUR/USD is absent; chart intervals omit 30m. The Member Arena still uses hardcoded `.vxc` symbols and has no required 1m/5m/15m/30m/1H market-timeframe control.
- Market feed remains visual-only legacy data and is not an outcome source. Koin reference mapping/freshness/error-state acceptance remains NO-GO.


## Run 192 — live market provider and Member-reference mismatch

Source evidence: `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`; `src/ui.js` blob `44be5c618e1bd45d0c40200d2b570fd1f4a5e20a`.

### Existing public market API

- `GET /api/market` is the public ticker snapshot route (`src/index.js:469`) and calls `getLiveMarketSnapshot()`. It is used by the unauthenticated public landing page; Member `refresh()` skips market fetch when `state.user` exists.
- Ticker providers: Kraken → Binance → CoinGecko fallback. Supported bases: PAXG, BTC, ETH, BNB, SOL, XRP; USDT/USD is also reported. Gold is represented by PAXG proxy, not XAU/USD spot. EUR/USD is absent.
- Ticker cache TTL is 5 seconds; maximum stale fallback is 60 seconds. If all providers fail, cached data is returned only within the 60-second stale window; otherwise the API returns 503. The response exposes source/stale/update metadata.
- `updatedAt` is generated from the server fetch time, not a provider-supplied market timestamp. Provider timestamp/freshness provenance is therefore not independently preserved.
- Request timeouts: 7 seconds for Binance hosts and 5 seconds for other providers. Binance and Kraken provide trade candles/order-book/ticker data; CoinGecko is ticker fallback.
- Separate trade-data intervals: 1m, 5m, 15m, 1h, 4h, 1d, 1w, 1M. The final required 30m interval is absent.
- Separate trade-data symbols: PAXG, BTC, ETH, BNB, SOL, XRP, GOLD; GOLD maps to PAXGUSDT/PAXGUSD proxy. This is not the required four-symbol set.

### Active Member Koin Arena

- Current UI All Symbols list: XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, XAGUSD.vxc (`src/ui.js:4856-4866)); Home quick symbols include XAUUSD.vxc, BTCUSD.vxc, EURUSD.vxc, XAGUSD.vxc, ETHUSD.vxc. These differ from final required BTC/USDT, ETH/USDT, XAU/USD, EUR/USD.
- Arena/All Symbols render static symbols and dash prices; the active Koin screen blocks contain no `api()` call. The existing `/api/market` endpoint is not wired into the Member Koin Arena.
- Current UI timeframes for the final Market Reference contract are not present/verified; the existing trade interval list is a legacy chart contract and lacks 30m.
- No evidence that market prices drive Koin outcome exists. The Koin engine is explicitly NOT_CONFIGURED; Market Reference is currently not integrated into the Member Koin Arena at all.

### Required-vs-actual result

| Requirement | Actual | Status |
|---|---|---|
| BTC/USDT | BTCUSDT exists only in public ticker provider; Member UI label BTCUSD.vxc | PARTIAL / mismatch |
| ETH/USDT | ETHUSDT exists only in public ticker provider; Member UI label ETHUSD.vxc | PARTIAL / mismatch |
| XAU/USD | PAXG proxy / XAUUSD.vxc label | NOT EQUIVALENT |
| EUR/USD | EURUSD.vxc in UI, no EUR/USD provider mapping | NOT IMPLEMENTED |
| 1m, 5m, 15m, 30m, 1H | legacy trade intervals 1m,5m,15m,1h,4h,1d,1w,1M | 30m missing; legacy contract |
| Visual-only | no Koin outcome engine; public ticker is separate | no market-derived Koin outcome evidenced |

Existing `tests/market-fallback.test.mjs` and trade-market regression tests cover provider fallback/market data resilience, but do not establish final Koin symbol/timeframe mapping or Member UI integration. Market Reference acceptance remains NO-GO.


## Run 199 — current-main provider and route revalidation (2026-12-15T08:31:42+07:00)

Source evidence: `src/market-data.js` and `src/index.js` on main `38c5998dcdb11eb49f3b150d4f19836ef637239c`.

- `TRADE_INTERVALS` at `src/market-data.js:1-3`: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M; 30m is absent.
- Provider chain at `src/market-data.js:301-332`: Kraken → Binance → CoinGecko; ticker TTL 5s; stale cache fallback up to 60s. Individual ticker requests time out at 5s; candle/order-book requests at 7s.
- Required legacy bases at `src/market-data.js:176-183`: PAXG, BTC, ETH, BNB, SOL, XRP; USDT is appended as a static USD quote. No EUR/USD mapping.
- GOLD is mapped to PAXG on Binance/Kraken and explicitly described as a PAXG proxy (`src/market-data.js:55-87,132-172`); it is not a direct XAU/USD feed.
- Symbol-specific `getLiveTradeMarketData` supports only PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and has 1m/5m/15m/1H/4H/1D/1W/1M intervals (`src/market-data.js:334-367`).
- Router `src/index.js:408-447` returns 410 `LEGACY_FEATURE_DISABLED` for `GET /api/market?symbol=...` or `?rates=...`. Plain `GET /api/market` at lines 455–475 serves the legacy public ticker snapshot.
- Therefore the required visual-only reference set BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and timeframes 1m/5m/15m/30m/1H is not currently wired. XAU/USD is proxied by PAXG in legacy code, EUR/USD and 30m are absent, and symbol-specific requests are retired. Koin-specific stale/loading/disconnect/fallback acceptance remains BELUM DIKETAHUI. Market data is not an outcome source.

## Run 200 — current source and UI still do not meet final market reference contract

Current market-data source uses bases PAXG, BTC, ETH, BNB, SOL and XRP; GOLD maps to a PAXG proxy. Supported chart intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M. The final required 30m interval and EUR/USD pair are absent; XAU/USD is represented through a PAXG proxy rather than a direct XAU/USD source. Required BTC/USDT and ETH/USDT labels/mapping are not exposed as the final four-symbol contract.

The Member Arena still lists six legacy .vxc symbols and src/ui.js has no Koin API calls. Market data remains separate from the outcome engine. Existing ticker cache is 5 seconds with a 60-second maximum stale window, but Koin-specific loading/missing/stale/disconnect/rate-limit/fallback acceptance remains BELUM DIKETAHUI. See evidence/run200-live-production-rebaseline-20261215.md.

## Run 202 delta — symbol contract mismatch

Current `validateRoundInput()` in `src/koin-engine.js` accepts `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, and `XAGUSD.vxc`. The active specification requires the visual-only references BTC/USDT, ETH/USDT, XAU/USD, and EUR/USD. ETH/USDT is absent and three unsupported instruments are accepted. Provider mapping, source timestamps, freshness threshold, stale/disconnected fallback, and exact visual-only separation remain BELUM DIKETAHUI.


## Run 207 live source/provider audit — 2026-12-15 13:35 WIB

Sources: `src/market-data.js`, `src/index.js` lines 421–492, `src/koin-engine.js` lines 150–283.

- Ticker provider order: Kraken → Binance → CoinGecko. Ticker cache TTL 5 seconds; stale fallback maximum 60 seconds. Provider requests use 5-second timeout.
- Chart provider order: Binance Spot → Kraken. Chart cache TTL 5 seconds; stale fallback maximum 60 seconds. Chart requests use 7-second timeout.
- Ticker symbols are PAXG, BTC, ETH, BNB, SOL, XRP and USDT. Gold is represented by PAXG proxy. No EUR/USD market is returned.
- Chart symbols include PAXG, BTC, ETH, BNB, SOL, XRP and GOLD; GOLD/PAXG map to PAXGUSDT/PAXGUSD. No EUR/USD or explicit XAU/USD chart mapping exists.
- Supported chart intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. Required 30m is absent.
- `GET /api/market` without query returns ticker snapshot. `isLegacyFinancialApiRoute()` returns HTTP 410 for `/api/market?symbol=...` and `?rates=...`, so the symbol chart route is currently blocked.
- `startRound()` selects MENANG/KALAH using the server-side policy random draw and does not read market prices; Market Reference is not an outcome input in current source.
- UI loading/missing/stale/disconnected presentation and the exact client polling path remain **BELUM DIKETAHUI**.
- Conclusion: current market provider, symbols, interval list and route behavior do not satisfy the active ZIP's BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and 1m/5m/15m/30m/1H visual-reference contract. Keep Gate 0 NO-GO.

## Run 209 — canonical market-reference contract check — 2026-12-15T15:25:00+07:00

- `src/market-data.js` blob is identical in current main and active Worker v89: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- Providers observed in source: Binance, Kraken, CoinGecko; 7-second candle request timeout, 5-second ticker request timeout, 5-second per-symbol cache, 60-second stale fallback. Market ticker cache/fallback returns stale state; provider errors are recorded internally.
- Required market bases in this source are PAXG, BTC, ETH, BNB, SOL and XRP. GOLD is mapped to PAXG proxy. Direct XAU/USD and EUR/USD are not implemented; EUR/USD is unsupported.
- Trade intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; required 30m is absent.
- The current Koin UI/API uses canonical symbol labels in main, but market-data source still accepts PAXG/BTC/ETH/BNB/SOL/XRP/GOLD only. This mapping mismatch is a critical blocker.
- Market prices are visual references; no source evidence connects these prices to the Koin outcome sampler. Provider freshness, stale fallback and loading/error paths are source-verified; live v89 endpoint behavior remains BELUM DIKETAHUI.

## Run 210 — canonical market source recheck — 2026-12-15T16:38:49+07:00

- Current main Member picker contains BTC/USDT, ETH/USDT, XAU/USD, EUR/USD, but the Koin views render placeholder prices and do not call a Koin market-reference endpoint.
- Existing `src/market-data.js` providers are Kraken, Binance, and CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP legacy bases. Trade chart path supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; no verified EUR/USD feed mapping or canonical XAU/USD instrument is wired to the Koin UI. PAXG is not a verified XAU/USD mapping.
- Active Worker v89 UI source map has no canonical four-symbol Koin picker or Koin market feed callsites. Current v89 HTTP/freshness behavior remains BELUM DIKETAHUI because network DNS failed.
- Evidence: `docs/gate0/evidence/run210-live-worker-source-map-d1-recheck-20261215.md`. Market data remains visual-only in the product contract; no provider result is used for outcome.


## Run 213 — Koin Market Reference and active Worker source audit — 2026-12-15T18:35:43+07:00

- Current main `src/ui.js` blob `f1118847...`: Beranda line 5034 and Arena line 5053 show the four canonical labels but render em-dash/“Feed visual belum tersedia” or chart placeholder. Koin UI API call inventory contains policy/account/rounds/ledger only; no Koin market endpoint call. Arena exposes round durations, not the required chart timeframes.
- Current main `src/koin-engine.js` blob `a7f05d48...` validates BTC/USDT, ETH/USDT, XAU/USD and EUR/USD at line 205; outcome is selected by server policy and does not consume market price.
- Legacy `src/market-data.js` blob `d6913319...` maps PAXG/BTC/ETH/BNB/SOL/XRP; GOLD is a PAXG proxy. It has no canonical XAU/USD or EUR/USD mapping. Interval map has 1m/5m/15m/1H/4H/1D/1W/1M, but not 30m. Ticker TTL 5s, stale fallback 60s; ticker `updatedAt` is server fetch time, not provider time.
- `src/index.js` imports only `getLiveMarketSnapshot`; public `/api/market` GET returns legacy ticker snapshot, while `/api/market?symbol=...` is classified as a disabled legacy route. Koin UI does not call it.
- Active production Worker v89 script source contains legacy Arena symbols `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`; prices/chart remain placeholders. No `/api/koin/market` or canonical `XAU/USD` marker in deployed bundle.
- Acceptance: canonical labels PARTIAL; XAU/USD FAIL; EUR/USD FAIL; 30m FAIL; provider timestamp/freshness FAIL; Koin stale/error states FAIL; market excluded from outcome PASS.
- Decision remains NO-GO. Evidence: `docs/gate0/evidence/run213-market-reference-source-audit-20261215.md`.


## Run 213 — production D1 symbol contract — 2026-12-15T18:47:54+07:00

- Actual production `koin_rounds.symbol` CHECK still accepts only `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`. Canonical four symbols are not accepted until migration 0030; production D1 is only through 0028.
- Active Worker v89 UI also uses the legacy `.vxc` set; current main Koin UI labels canonical pairs but renders placeholders. This is source/deployment/schema drift.
- Evidence: production D1 `sqlite_master` SELECT, rowsWritten=0; `docs/gate0/evidence/run213-koin-trigger-outcome-contract-audit-20261215.md`.

## Run 215 — live market endpoint and Koin UI revalidation (2026-12-15T19:44:28+07:00)

- Live `GET /api/market` returned HTTP 200 from Kraken at `2026-12-15T12:44:27.664Z`, `isLive=true`, `stale=false`, `tradingMode=SANDBOX`. Returned legacy tickers: PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT, XRPUSDT and USDT.
- PAXG is not a direct XAU/USD feed; EUR/USD is absent. Legacy market data is used by the public landing surface; Koin Arena does not call this endpoint and remains a visual placeholder. It is not an outcome source.
- Current runtime endpoint proves legacy ticker availability only. The required Koin visual set BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and 1m/5m/15m/30m/1H loading/freshness/stale/disconnect/error/fallback contract remains incomplete. Detailed evidence: `docs/gate0/evidence/run215-live-audit-20261215.md`.


## Run 216 — current provider, symbol and freshness contract (2026-12-15T13:08:20.277Z / 2026-12-15T20:08:20.277+07:00)

- Main src/market-data.js uses Kraken → Binance → CoinGecko fallback for the legacy set PAXG, BTC, ETH, BNB, SOL and XRP, plus USDT. It does not provide EUR/USD.
- Gold is a PAXG/PAXGUSDT proxy, not direct XAU/USD. Koin Arena has no dedicated market-reference endpoint.
- Ticker cache TTL is 5 seconds and maximum stale fallback is 60 seconds. Chart cache TTL is 5 seconds with cached fallback up to 60 seconds.
- Chart intervals include 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; required 30m is missing.
- Current main Koin engine accepts BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, but deployed Worker v89 still accepts legacy .vxc round symbols. Source/deployment drift remains.
- Existing public /api/market is a legacy public market endpoint, not a source of outcome. Required visual-only symbols/timeframes and loading/missing/stale/disconnected/rate-limit/error/fallback UI are not yet accepted.
- Evidence: docs/gate0/evidence/run216-live-worker-source-20261215.md; src/market-data.js lines 1-4, 55-80, 175-215, 217-332, 334-365.


## Run 219 — live market endpoint revalidation (2026-12-15T22:07:31+07:00)

- `GET /api/market` HTTP 200: Kraken, live, not stale at `2026-12-15T15:11:26.839Z`; markets are PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT, XRPUSDT and USDT.
- PAXGUSDT is a PAX Gold proxy, not XAU/USD; EUR/USD is absent. Extra BNB/SOL/XRP/USDT symbols are exposed.
- `src/market-data.js`: providers Kraken → Binance → CoinGecko; ticker TTL 5s, maximum stale 60s; chart intervals 1m/5m/15m/1H/4H/1D/1W/1M (no 30m); symbols PAXG/BTC/ETH/BNB/SOL/XRP/GOLD (no EUR/USD or exact XAU/USD).
- Market data endpoint labels response SANDBOX. Outcome-engine independence remains separately audited; do not infer it from this endpoint response.
- Market reference acceptance remains NO-GO. Evidence: `docs/gate0/evidence/run219-live-market-reference-20261215.md`.


### Run 219 — outcome-feed separation source proof (2026-12-15T22:07:31+07:00)

- Main `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`, lines 205–280: `validateRoundInput` validates the four symbol labels only; `startRound` chooses outcome using `secureRandomInt(10000) < policy.effectiveWinrateBp` and does not read market price/candles/ticker/order book.
- This source evidence supports Market Reference being visual-only for outcome. Market data acceptance remains NO-GO due symbol/timeframe mismatch and stale/fallback contract gaps.
- Evidence: `docs/gate0/evidence/run219-live-market-reference-20261215.md`.


## Run 221 - current main market-source recheck (2026-12-15T23:31:45+07:00)

- `src/market-data.js:56` maps GOLD/PAXG to `PAXGUSDT`; this is not a direct XAU/USD feed.
- `src/market-data.js:176-183` retains 5-second ticker cache TTL, 60-second maximum stale fallback, and legacy required bases PAXG/BTC/ETH/BNB/SOL/XRP.
- Current source contains no EUR/USD or 30m marker. Required canonical symbol/timeframe acceptance remains NO-GO.
- Evidence: `docs/gate0/evidence/run221-readonly-source-schema-review-20261215-2331wib.md`.


## Run 224 — live Worker and Member Market Reference reconciliation (2026-12-16T02:32:46+07:00)

- Active Worker v89 content and main `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` confirm two separate paths:
  - `getLiveMarketSnapshot`: Kraken → Binance → CoinGecko 24-hour ticker fallback. Required bases are PAXG/BTC/ETH/BNB/SOL/XRP, mapped to USDT symbols; PAXG is a gold proxy, not exact XAU/USD; EUR/USD is absent. Ticker cache TTL 5s, maximum stale cache 60s, request timeout 5s; if all providers fail and cache is older than 60s, returns 503 `MARKET_DATA_UNAVAILABLE`.
  - `getLiveTradeMarketData`: chart helper accepts PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; GOLD maps to PAXG. Intervals include 1m/5m/15m/1H/4H/1D/1W/1M; 30m is absent. Provider order Binance then Kraken, cache 5s, stale fallback up to 60s, provider timeout 7s.
- Main `src/index.js` imports only `getLiveMarketSnapshot`; `GET /api/market` returns 24-hour ticker snapshot. No main-source caller for `getLiveTradeMarketData` was found; `/api/market?symbol=...` is classified as legacy financial API. Candle/timeframe helper is not exposed to Member API.
- Main `src/ui.js` `memberKoinHomeView` / `memberKoinArenaView` show required BTC/USDT, ETH/USDT, XAU/USD and EUR/USD labels but render “—”, “Feed visual belum tersedia” / “Market Reference belum tersedia”; Arena chart is a placeholder. No live quote or candle is rendered in the Member Arena.
- Market is not used as outcome source, consistent with the product boundary, but the required visual reference data is not integrated. Exact XAU/USD, EUR/USD and 30m remain unsupported. Market Reference: NO-GO.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.

## Run 230 — fresh current-main market source and Member UI cross-check (2026-12-16)

- Main `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`:
  - `TRADE_INTERVALS` accepts 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; required 30m is absent.
  - Required ticker bases are PAXG, BTC, ETH, BNB, SOL and XRP; USDT is added as a fixed USD-like quote. EUR/USD is absent.
  - GOLD/PAXG maps to PAXGUSDT on Binance and PAXGUSD on Kraken. This is a PAX Gold token proxy, not direct XAU/USD.
  - Ticker provider order is Kraken → Binance → CoinGecko, cache TTL 5s, maximum stale cache 60s, request timeout 5s. Chart helper provider order is Binance → Kraken, chart cache TTL 5s, stale fallback up to 60s, request timeout 7s.
  - `getLiveTradeMarketData` accepts PAXG/BTC/ETH/BNB/SOL/XRP/GOLD only. No EUR/USD or exact XAU/USD mapping exists.
- Main `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e` exposes only the legacy `GET /api/market` ticker snapshot via `marketData()`, returning `tradingMode: SANDBOX`. It does not expose a Koin market-reference endpoint or chart timeframe query; no call to `getLiveTradeMarketData` is present in the Worker router.
- Main `src/ui.js` blob `f11188470a6e39df566a3844792b4538eee3dbe4`:
  - Home renders BTC/USDT, ETH/USDT, XAU/USD and EUR/USD with price `—` and “Feed visual belum tersedia” (lines 5042–5048).
  - Arena renders the same four labels, “Market Reference belum tersedia”, and a static chart placeholder with no timeframe control or live quote/candle (lines 5053–5068).
  - Member Koin UI network calls are policy/account/rounds/ledger only; no market feed call is made.
- Current source therefore satisfies the boundary that market price does not determine outcome, but it does not supply the required visual reference feed. Required symbols/timeframes, loading/missing/stale/disconnected/rate-limit/error/fallback presentation are not implemented for Member. Market Reference remains NO-GO.
- Evidence: current source blobs above; `tests/member-koin-ui.test.mjs` blob `437d415ff9c94746df92de2ee6b0588cabf5471d` asserts the four canonical labels but explicitly expects the unavailable-feed placeholder.


## Run 232 — canonical symbol source/DB mismatch (2026-12-16T07:41:41+07:00)

Current main `validateRoundInput()` accepts BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. Production D1 remains at 0028 and its current `koin_rounds` symbol constraint accepts legacy .vxc symbols only. Migration 0030 adds the canonical symbols, but is unapplied. Provider, quote freshness, stale threshold and error/fallback behavior remain BELUM DIKETAHUI; the market reference must remain visual-only and cannot determine outcome.


## Run 232 — live production symbol constraint (2026-12-16T07:41:41+07:00)

Production `koin_rounds` table CHECK currently accepts only legacy .vxc symbols; canonical BTC/USDT, ETH/USDT, XAU/USD and EUR/USD are absent until pending migration 0030. Main API validates only canonical symbols. This is a confirmed source/production-schema mismatch. The market provider, freshness and fallback contract remain BELUM DIKETAHUI.


## Run 233 — source-level provider and symbol revalidation (2026-12-16T08:28:58+07:00)

- Current `src/market-data.js` chart interval map contains 1m, 5m, 15m, 1H and longer intervals, but no 30m.
- Chart symbol support is BTC, ETH, PAXG/GOLD proxy and other crypto symbols; GOLD maps to PAXGUSDT/PAXGUSD, not a direct XAU/USD source. EUR/USD is not supported. Ticker snapshot bases are PAXG, BTC, ETH, BNB, SOL and XRP.
- Ticker provider fallback order is Kraken → Binance → CoinGecko; chart fallback is Binance → Kraken. Cache TTL is 5 seconds, stale fallback maximum is 60 seconds, and fetch timeouts are 5/7 seconds. `updatedAt` is generated at server fetch time; provider event timestamp/freshness is not preserved.
- Koin outcome code does not import market data, so current outcome calculation remains independent of the visual market feed.
- Active ZIP requires BTC/USDT, ETH/USDT, XAU/USD and EUR/USD with 1m/5m/15m/30m/1H. Current source is therefore NOT CONFORMANT; provider/symbol/freshness acceptance remains NO-GO.
- Evidence: [Run 233](evidence/run233-current-source-worker-d1-ci-20261216-0828wib.md).

## Run 249 — current provider, symbol and freshness audit (2026-12-16T23:25:40+07:00)

- Current `src/market-data.js` ticker fallback order: Kraken → Binance → CoinGecko.
- Ticker bases: PAXG, BTC, ETH, BNB, SOL, XRP, plus USDT display value. Candle symbols: PAXG, BTC, ETH, BNB, SOL, XRP, GOLD.
- Supported intervals include 1m, 5m, 15m, 1H plus 4H/1D/1W/1M.
- Ticker cache TTL 5s, maximum stale fallback 60s; candle cache TTL 5s, stale cached candle fallback up to 60s.
- `GOLD`/PAXG maps to PAXGUSDT/PAXGUSD proxy, not a verified XAU/USD spot source. EUR/USD is absent from supported symbols/provider mappings.
- The Koin engine validates canonical symbols on current main, but the market-data module still exposes the older PAXG/BTC/ETH/BNB/SOL/XRP/GOLD contract. Deployed v89 Koin engine still validates historical `.vxc` symbols.
- Source evidence does not yet prove all four required references are displayed as visual-only data. The Koin outcome engine uses server-side policy; no market-price-derived outcome was found in the audited Koin handler.
- Gate 0 market area remains PARTIAL / NO-GO until symbol mapping, visual-only UI binding, and all required states are acceptance-tested.
- Evidence: [Run 249 production schema/source/market audit](docs/gate0/evidence/run249-production-schema-deployed-source-and-market-audit-20261216-2325wib.md).



## Run 250 — production symbol contract compared with active ZIP (2026-12-17T00:36:29+07:00)

- Active Worker v89 source map still uses the six legacy .vxc symbol names in `src/koin-engine.js`; current main accepts only BTC/USDT, ETH/USDT, XAU/USD, EUR/USD.
- Production `koin_rounds` table CHECK still allows only legacy .vxc symbols because migration 0030 is not applied. A synthetic replay of the exact production CHECK rejected all four canonical ZIP symbols and accepted XAUUSD.vxc.
- Main migration `0030_koin_canonical_market_reference_symbols.sql` is a candidate schema update only; it preserves historical .vxc values and has not been applied to production.
- This proves the deployed round symbol contract is not yet aligned with the ZIP. Provider mapping, quote timestamp/freshness, stale threshold, refresh, missing/disconnected/error behavior and visual-only binding remain separate acceptance items.
- See [Run 250 evidence](evidence/run250-production-worker-schema-and-outcome-repro-20261217-0036wib.md).


### Run 250 — provider, symbol, timeframe and freshness source audit (2026-12-17T00:36:29+07:00)

- Deployed `src/market-data.js` exactly matches current main. Providers and fallback order: Kraken -> Binance -> CoinGecko.
- Required bases are PAXG, BTC, ETH, BNB, SOL, XRP. XAU/GOLD is a PAXG proxy, not spot XAU/USD. EUR/USD is absent. The chart allow-list likewise omits EUR/USD.
- Available chart intervals: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. ZIP requires 1m, 5m, 15m, 30m, 1H; 30m is absent.
- Ticker TTL 5s; max stale cache 60s; ticker timeout 5s; chart timeout 7s. The code stamps updatedAt at fetch time and does not preserve/validate provider quote timestamps against a freshness threshold. Provider fallback and stale-cache behavior exist, but source-timestamp freshness remains BELUM DIKETAHUI.
- `/api/market` is separate from `handleKoinRequest`; `src/koin-engine.js` does not import market data. This confirms the feed is not the round-outcome source, but the feed contract is not ZIP-complete.
- Production `/api/health` still advertises min/max stake 100–100,000 and payout 1.85x–1.95x; active ZIP requires 1.89x–1.95x total and does not define min/max stake.


## Run 259 — Active Koin Market Reference integration audit (2026-12-17T04:45:24+07:00)

- Current public market provider supports PAXG/BTC/ETH/BNB/SOL/XRP/USDT, not the active Koin set BTC/USDT, ETH/USDT, XAU/USD, EUR/USD. Legacy chart helper supports BTC/ETH/etc and GOLD→PAXG proxy, but no EUR/USD or true XAU/USD.
- Provider order: Kraken → Binance → CoinGecko for public ticker; Binance → Kraken for legacy chart helper. Public ticker cache 5s, max stale 60s, timeout 5s; chart cache 5s, max stale 60s, timeout 7s. Ticker `updatedAt` is fetch time, not exchange timestamp; candles retain provider timestamps.
- `GET /api/market` returns old public ticker. Query forms with `symbol` or `rates` are classified legacy-disabled and return 410. The legacy chart UI still calls the retired query route.
- Koin Home/Arena UI explicitly shows feed/chart placeholders; authenticated Member does not receive the public ticker fetch. No Koin market-data hook was found. Round outcome source is independent of market price.
- Existing tests cover legacy provider fallback/stale handling only; no tests cover the four Koin pairs or Koin UI stale/disconnect states.
- Decision: Koin Market Reference integration NO-GO / not implemented; market remains visual-only by source separation. Evidence: [Run 259](evidence/run259-market-reference-provider-freshness-audit-20261217-044524wib.md).


## Run 263 — canonical symbol persistence audit (2026-12-17T06:38:31+07:00)

- Main `validateRoundInput` accepts exactly `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD` (src/koin-engine.js:205) and returns the symbol unchanged (line 215); `startRound` persists that exact value (line 268).
- Main migration 0030 adds those four canonical symbols to the `koin_rounds` CHECK while preserving historical .vxc values. Production D1 is only at migration 0028, whose symbol CHECK accepts only .vxc values. Local synthetic SQLite test using the exact production CHECK rejects `BTC/USDT` and accepts `XAUUSD.vxc`.
- Therefore the current main handler and production schema are incompatible for new canonical-symbol rounds. Whether deployed Worker v89 includes a mapping is BELUM DIKETAHUI; Cloudflare version metadata has no Git commit SHA and v89 predates current main commit.
- Provider/API, source timestamp, freshness/stale threshold, refresh, missing/stale/disconnected/rate-limit behavior and fallback remain BELUM DIKETAHUI. Market Reference remains visual only by product decision; no market price may determine outcome.

## Run 266 — Koin feed and symbol contract recheck (2026-12-17T09:27:59+07:00)

- Koin Home and Arena still render static "Feed visual belum tersedia" / chart placeholders. The Member Koin refresh path loads Koin policy, account, rounds and ledger; it does not request the legacy /api/market feed.
- Koin Arena has no timeframe selector for 1m, 5m, 15m, 30m, 1H. Provider timestamp, freshness threshold, stale handling, disconnect, rate-limit and missing-feed states are not wired into Koin Member.
- src/market-data.js remains a legacy market provider module and is not connected to Koin Member. Its existing asset mappings are not evidence of a Koin visual feed for all required pairs, especially EUR/USD. Koin outcome resolution does not read market prices; it uses server-side Winrate policy.
- Production Worker v89 source map retains legacy broker-style .vxc symbols. Current main UI/engine use the canonical pairs BTC/USDT, ETH/USDT, XAU/USD, EUR/USD, but production D1 migration 0028 still rejects those values. Migration 0030 is not applied.
- Market Reference remains **NO-GO** until the Koin-only visual feed, all four symbols, all five timeframes, timestamp/freshness and error states are implemented and tested. Outcome must remain independent of market price.



## Run 267 — Market Reference refresh (2026-12-17T10:31:26+07:00)

Current-main Member UI shows BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as canonical references. Koin Home/Arena still show “Feed visual belum tersedia” placeholders. No provider fetch, quote timestamp, freshness/stale threshold, refresh, disconnect/rate-limit handling or fallback is wired into the Koin view. Arena renders round durations 15s/30s/45s/60s/5m; required Market Reference timeframes 1m/5m/15m/30m/1H are absent.

Current-main validateRoundInput() accepts canonical symbols, while production D1 koin_rounds still constrains legacy .vxc symbols because migration 0030 is unapplied. Worker v89 uses the older Run 265 source snapshot, so current-main symbol support is not deployed. Legacy market-data code is separate from Koin and no Koin callsite was found. Outcome uses server-side policy probability and does not read market price. Provider/API mapping and freshness policy remain BELUM DIKETAHUI.


## Run 269 Koin Market Reference source audit — 2026-12-17T12:27:01+07:00 (Asia/Jakarta)

- Active ZIP requires BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, with 1m, 5m, 15m, 30m and 1H intervals; Market Reference is visual only and must not determine outcomes.
- Koin Member UI is currently static: src/ui.js:5042 and 5048 render four home quotes as dashes and “Feed visual belum tersedia”; lines 5059–5060 render Arena quotes as “Market Reference belum tersedia”; lines 5067–5069 render an empty chart placeholder; lines 5074–5082 render dashes in all-symbols.
- Authenticated Member refresh skips the market endpoint (src/ui.js:4062–4077); it fetches /api/market only when unauthenticated. No Koin-specific market feed/cache/loading/stale/error state is wired.
- Koin engine validates the exact four symbols but has no provider call or price dependency (src/koin-engine.js:200–215). This preserves visual-only outcome separation but leaves the required feed unimplemented.
- Existing public snapshot provider set is Kraken → Binance → CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP plus USDT (src/market-data.js:179–214, 217–296). PAXG is a proxy, not XAU/USD; EUR/USD is absent.
- Legacy chart supports 1m/5m/15m/1H/4H/1D/1W/1M, not 30m; supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD, not EUR/USD; GOLD maps to PAXG proxy (src/market-data.js:1–4, 132–135, 334–365). Cache TTL 5s, stale fallback 60s, request timeout 7s. Ticker updatedAt is fetch time rather than provider event time. Explicit Retry-After handling is BELUM DIKETAHUI.
- The public /api/market route serves only the unfiltered snapshot (src/index.js:485–491); symbol-query requests are rejected by the legacy-route gate at lines 437 and 446–448. The legacy trade UI still calls /api/market?symbol=... (src/ui.js:3844–3845), so it is not a safe Koin feed path.
- Existing market fallback tests passed in CI #1510, but they cover legacy market providers, not Koin's four required symbols or 30m interval. Gate 0 item 7 remains NO-GO.

## Run 274 — direct provider and interval source recheck (2026-12-17T17:31:21+07:00)

- Legacy `src/market-data.js:1-4` supports 1m, 5m, 15m and 1H plus 4H/1D/1W/1M; 30m is absent.
- Ticker provider chain is Kraken → Binance → CoinGecko. Mappings cover PAXG/BTC/ETH/BNB/SOL/XRP and USDT; PAXG is a gold proxy, not direct XAU/USD, and EUR/USD is absent.
- Existing ticker cache TTL is 5 seconds with a 60-second maximum stale fallback; ticker request timeout is 5 seconds. Legacy chart path uses 7-second provider timeout and 5-second cache with 60-second stale fallback. `updatedAt` is generated from local fetch time, not provider event time.
- These are legacy market-data capabilities, not a Koin Member integration. Koin Home/Arena still use placeholders and the Koin refresh path does not wire the four required pairs/five timeframes. Market outcome remains independent of market data.
- Market Reference Gate 0 remains NO-GO. No market/UI/public code changed.
- Evidence: [Run 274](evidence/run274-owner-bootstrap-pr102-deployment-binding-recheck-20261217-1730wib.md).


## Run 275 — live market API path and symbol mapping recheck (2026-12-17T18:31:23+07:00)

- Deployed Koin engine still validates legacy `.vxc` symbols, not the final canonical four pairs.
- The in-repo chart caller requests `GET /api/market?symbol=...`; the live legacy-route guard returns HTTP 410 for `symbol` and `rates` query parameters. Only no-query `GET /api/market` bypasses that guard.
- Member Koin UI has no Member Koin API calls, so final pair/timeframe freshness and loading/stale/disconnect behavior remain BELUM DIKETAHUI.
- Evidence: [Run 275](evidence/run275-api-inventory-owner-route-enforcement-20261217-1831wib.md).

## Run 276 — active Worker symbol contract

Downloaded active Worker v89 source has legacy `.vxc` symbols (including `XAUUSD.vxc` and `BTCUSD.vxc`) and zero occurrences of canonical `BTC/USDT`, `ETH/USDT`, or `XAU/USD`. Current main `src/ui.js` line 5070 still advertises legacy symbols; migration 0030 (main only, not applied to production) introduces the four canonical visual references while retaining historical symbols. The production Worker/D1 therefore remain on the legacy symbol contract. No quote provider/freshness behavior is inferred from symbol presence alone.

## Run 278 — deployed market symbol revalidation

- Active Worker v89 Member home bundle uses legacy `.vxc` symbols: `XAUUSD.vxc`, `BTCUSD.vxc`, `EURUSD.vxc`, `XAGUSD.vxc`, `ETHUSD.vxc`.
- Canonical `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD` strings were not found in the deployed bundle. Koin home quote rows render `—` / `Belum tersedia`; old PAXG trade state remains in the bundle.
- Main migration 0030 adds canonical symbols but retains legacy `.vxc` values in the round CHECK constraint; it is not applied in production. Production remains at migration 0028.
- Provider freshness, stale threshold, timestamp mapping, and fallback behavior for the required four-symbol visual reference remain BELUM DIKETAHUI. [Run 278 evidence](evidence/run278-owner-bootstrap-policy-conformance-20261217-2123wib.md)

## Run 279 addendum — deployed Member symbol mapping (2026-12-17T22:28:56+07:00)

- Direct active Worker v89 bundle contains Member quote assets `XAUUSD.vxc`, `BTCUSD.vxc`, `EURUSD.vxc`, `XAGUSD.vxc`, and `ETHUSD.vxc`.
- These are not the active ZIP's canonical visual references `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`.
- This is deployed-bundle evidence, not a guess from current main source. No market provider or quote API was changed.


## Run 280G — deployed market provider and Member Arena mapping

The deployed Worker v89 source map confirms src/market-data.js matches main exactly. Legacy ticker providers are Kraken -> Binance -> CoinGecko with 5s cache TTL, 60s maximum stale cache, 5s ticker timeout and 503 MARKET_DATA_UNAVAILABLE after stale expiry. Legacy trade snapshots use Binance -> Kraken, 5s cache and 60s stale fallback; 7s provider request timeout. Supported bases are PAXG, BTC, ETH, BNB, SOL, XRP and GOLD/PAXG proxy. No true XAU/USD or EUR/USD feed exists in this module.

Member Arena lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD but displays Feed visual belum tersedia / Grafik referensi belum tersedia; no Koin market-data hook or required 1m/5m/15m/30m/1H selector is connected. Legacy trading UI has a different symbol/timeframe set. The Koin engine does not read market prices/candles/tickers for outcomes; the market reference remains visual-only. Evidence: evidence/run280-market-reference-provider-audit-20261217-2343wib.md.

## Run 282 — current source and live market-reference mapping (2026-12-18)

The Koin Member Arena source (src/ui.js around lines 5042–5087) renders canonical labels BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, but quote/chart values are placeholders and no market fetch hook/timeframe selector is connected. The Koin engine does not consume ticker/candle values to determine outcomes; the server stores a planned MENANG/KALAH outcome from the effective policy. This satisfies the visual-only/not-outcome boundary but does not implement the visual feed.

Legacy GET /api/market calls getLiveMarketSnapshot() in src/index.js around line 636. src/market-data.js uses Kraken → Binance → CoinGecko ticker fallback, 5-second cache TTL, 60-second maximum stale cache, and returns 503 MARKET_DATA_UNAVAILABLE after stale expiry. Supported bases are PAXG, BTC, ETH, BNB, SOL and XRP; GOLD is a PAXG proxy. There is no true XAU/USD or EUR/USD feed in this module.

A separate getLiveTradeMarketData helper supports Binance/Kraken candles for PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and intervals 1m/5m/15m/1h/4h/1d/1w/1M. src/index.js imports only getLiveMarketSnapshot; the candle helper is not exposed to Koin Member by a route. The legacy UI's /api/market?symbol=... call is blocked by the legacy financial route guard (410). Provider/freshness data for the four required Member symbols remains BELUM DIKETAHUI / unavailable. The legacy provider is not accepted as the Member feed.

## Run 282 — live market endpoint probe (2026-12-18)

Fresh GET https://biner.my.id/api/market returned JSON body ok=false, error=MARKET_DATA_UNAVAILABLE. The Browser Rendering wrapper did not expose the upstream HTTP status in this response, so the status code is BELUM DIKETAHUI; source getLiveMarketSnapshot returns 503 after provider failure and stale-cache expiry. The endpoint currently supplies no usable ticker snapshot.

This is an additional blocker: Koin Arena itself does not call this endpoint and renders placeholders; the legacy market endpoint is also currently unavailable. No market data is used for outcome.


## Run 284 Member feed recheck — 2026-12-18 03:33 WIB
- Current Member Home and Arena still render placeholder quotes/chart; the authenticated Member refresh path does not call `/api/market`. Public/legacy market code is not evidence of a Member market feed.
- Market Reference remains separate from outcome, but provider freshness/stale behavior for the four required Member symbols is not verified through a live Member request. Full source references: [Run 284 evidence](evidence/run284-live-worker-v89-d1-outcome-ui-ci-and-owner-preflight-20261218-0333wib.md).


## Run 287 — Member Market Reference source trace — 2026-12-18T06:38:57+07:00

- `src/ui.js:5034-5050` renders BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as static placeholders (`—`, “Feed visual belum tersedia”).
- `src/ui.js:5053-5090` renders the same symbols and a static chart placeholder; no Member market fetch/cache/refresh path exists. Loading, fresh, stale, disconnected, rate-limit and provider-error states are not implemented in the Member area.
- Separate `GET /api/market` uses `getLiveMarketSnapshot` (`src/index.js:129-130,635-642`). General provider order is Kraken → Binance → CoinGecko; ticker cache TTL 5s, max stale 60s, request timeout 5s. Detailed chart snapshots use Binance → Kraken, cache 5s, stale fallback 60s, timeout 7s. `updatedAt` is fetch time, not provider-origin time.
- That separate general feed covers PAXG/BTC/ETH/BNB/SOL/XRP plus USDT; GOLD is a PAXG proxy, not spot XAU/USD, and EUR/USD is absent. The public shell fetches it only when no authenticated user exists; Member home/Arena do not consume it.
- Koin outcome code remains policy/snapshot driven and does not read market prices. The “visual reference only” invariant is preserved, but the Member feed is disconnected.
- Decision: **NO-GO / BELUM DIINTEGRASIKAN** until the four required symbols have verified mapping, freshness, loading/missing/stale/disconnect/error states and tests after Gate 0.
- Detailed evidence: [Run 287 market reference audit](evidence/run287-member-market-reference-source-audit-20261218-0638wib.md).


## Run 289 — source and live Market Reference recheck — 2026-12-18
- `src/market-data.js` source map is unchanged between deployed Worker v89 and current main. Provider order is Kraken → Binance → CoinGecko fallback; current live `GET /api/market` returned source `Kraken`, `isLive=true`, `stale=false`, `updatedAt=2026-12-18T01:42:40.159Z`.
- Runtime ticker symbols: `PAXGUSDT`, `BTCUSDT`, `ETHUSDT`, `BNBUSDT`, `SOLUSDT`, `XRPUSDT`, `USDT`. The chart module also maps `GOLD` to PAXG (gold proxy), not XAU/USD. EUR/USD is absent. This does not match the ZIP's exact reference list BTC/USDT, ETH/USDT, XAU/USD, EUR/USD.
- Supported chart symbols in current main: PAXG, BTC, ETH, BNB, SOL, XRP, GOLD; chart intervals: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. The required 30m interval is absent. Ticker cache TTL is 5 seconds; stale fallback threshold is 60 seconds. Ticker provider timeout is 5 seconds; chart-provider timeout is 7 seconds. If all providers fail, stale cache is used only within the 60-second threshold; otherwise API returns MARKET_DATA_UNAVAILABLE (503).
- Current main `src/koin-engine.js` chooses outcome with server-side `secureRandomInt(10000) < effectiveWinrateBp`; no market price or ticker is used to determine outcome. This is aligned with the visual-only separation, while symbol/timeframe coverage remains incompatible.
- Evidence: `src/market-data.js` lines 1–20, 55–87, 132–176, 176–333, 334–363; `src/koin-engine.js` lines 120–140, 201–215, 260–270; live `/api/market` response in [Run 289 route smoke](evidence/public/run289-live/route-smoke.json).


## Run 294 — market reference source and contract audit — 2026-12-18T13:45:30+07:00

- Active ZIP README lines 245, 251 and 328 and WBS line 144 require visual-only reference symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and timeframes 1m, 5m, 15m, 30m, 1H.
- Current main `src/index.js` imports only `getLiveMarketSnapshot` from `src/market-data.js` (line 3); `GET /api/market` calls it and returns `tradingMode: 'SANDBOX'` plus `marketAvailable` (lines 635–640). The scheduled `settleDueRounds` call is separate (lines 987–992); `src/koin-engine.js` has no market-data import. The market feed is not the outcome source in the inspected code path.
- Ticker provider chain is Kraken → Binance → CoinGecko; 5s cache, 5s request timeout, 60s maximum stale fallback, then HTTP 503 `MARKET_DATA_UNAVAILABLE` (market-data.js lines 178–331). Per-symbol candle requests use Binance first, Kraken fallback, 7s timeout, 5s cache and 60s stale fallback (lines 49–55, 334–367).
- Current ticker base set is PAXG, BTC, ETH, BNB, SOL, XRP plus USDT. Gold is represented by PAXG proxy, not spot XAU/USD. EUR/USD is absent. The chart symbol allowlist is PAXG, BTC, ETH, BNB, SOL, XRP, GOLD; the timeframe map includes 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M and omits 30m (lines 1–4, 55–56, 132–139, 178–185, 334–367).
- Ticker `updatedAt` is generated from local fetch time, not an upstream provider timestamp. Candle timestamps are present, but the public snapshot does not expose the provider's source timestamp. The active ZIP does not specify an approved stale threshold; current 60s behavior is implementation evidence, not a product acceptance decision.
- Existing fallback/resilience tests cover current provider order, PAXG proxy and stale-cache behavior; they do not assert the active ZIP's four symbols/five timeframes. The `getLiveTradeMarketData` export has no caller found in `src/index.js`; production caller ownership remains BELUM DIKETAHUI.
- **Gate 0 market status: NO-GO** until the four required symbols and five timeframes are mapped, EUR/USD/XAU/USD are served correctly, upstream timestamps/freshness are surfaced, stale threshold is approved, and error/rate-limit behavior is accepted.


## Run 299 follow-up — current-main Market Reference contract (2026-12-18T17:30:25+07:00)

- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`: chart intervals are 1m/5m/15m/1H/4H/1D/1W/1M (30m absent); chart symbols are PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; Kraken/Binance/CoinGecko ticker sources cover PAXG/BTC/ETH/BNB/SOL/XRP, not XAU/USD or EUR/USD. Cache TTL is 5s; stale cached fallback up to 60s.
- `src/index.js` blob `703d651298f3c33f82819ee94c4afff0263de876`, lines 635–640: GET `/api/market` calls `marketData()` without passing the symbol query and returns a generic snapshot or an unavailable payload. The query parameter is accepted by the route guard but not dispatched to the chart-symbol loader.
- Active ZIP requires BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and 1m/5m/15m/30m/1H. Current main source does not match the symbol/timeframe contract. Active Worker v89 predates current main; exact deployed source mapping remains BELUM DIKETAHUI.
- Market Reference remains NO-GO; no implementation or live market/trading action was performed. Evidence: `evidence/run299-market-reference-source-recheck-20261218.md`.


## Run 300 — current-main Market Reference revalidation (2026-12-18T17:58:31+07:00)

- Re-fetched src/market-data.js at current main; blob remains d6913319fcdf4268022f8ef6cee02b157f24fc43. The source supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD, not XAU/USD or EUR/USD; required 30m interval is absent. Cache TTL is 5s and stale fallback is 60s.
- GET /api/market still does not pass the symbol query to the chart loader in current main. This is source evidence only; active Worker v89 source-to-commit mapping remains BELUM DIKETAHUI.
- Market Reference remains NO-GO. No market outcome dependency or live trade operation was changed. Evidence: evidence/run300-live-d1-worker-source-recheck-20261218-1758wib.md.


## Run 300 — Member Arena feed and freshness acceptance (2026-12-18T17:58:31+07:00)

- Active artboard 02 requires a live symbol/price card and chart. Current Member Arena at src/ui.js:5055–5084 explicitly renders Market Reference belum tersedia and a chart placeholder; All Symbols rows show dashes. Authenticated Member refresh skips /api/market, so the Member Arena is not connected to the ticker feed.
- src/index.js imports getLiveMarketSnapshot only; GET /api/market calls marketData() without symbol/timeframe. getLiveTradeMarketData() is not wired to a Worker route; legacy loadTradeMarket() expects candles/order book from a route that returns a generic ticker snapshot.
- src/market-data.js uses 5s ticker cache, 60s stale fallback, 5s ticker timeout and 7s candle timeout. Ticker fallback: Kraken→Binance data-api→Binance API→CoinGecko; chart fallback: Binance→Kraken. Stale fallback can carry isLive=true and stale=true.
- Required XAU/USD, EUR/USD and 30m are absent; PAXG/GOLD is not an exact XAU/USD mapping. Tests cover provider fallback but not Member Arena chart integration, required symbols/timeframes or stale badge semantics. Market visual integration NO-GO; outcome independence PASS.
- Evidence: evidence/run300-market-reference-freshness-integration-20261218.md.


## Run 301 — deployed v89 market symbol contract parity (2026-12-18T18:42:47.187+07:00)

- Deployed v89 `src/koin-engine.js` is source-map matched to commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` and accepts legacy symbols `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`.
- Current main changed the Koin symbol allowlist to `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`, matching the active ZIP's reference symbols. This change is not in deployed v89.
- `src/market-data.js` is unchanged between v89 and current main; it still maps PAXG/BTC/ETH/BNB/SOL/XRP/GOLD for live chart/ticker helpers and does not provide exact XAU/USD, EUR/USD, or 30m Member chart integration. `GET /api/market` remains a generic snapshot route.
- Production telemetry observed 60 successful GETs to `/api/market` and no `/api/koin/*` requests in the last 24 hours. The observed market feed is therefore not proof of the required Member Arena contract.
- Market Reference remains **NO-GO**. Evidence: `docs/gate0/evidence/run301-api-external-consumer-compatibility-20261218.md`.


### Follow-up — PR #124 exact-head refresh (2026-12-18T14:40:47Z)

PR #124 remains OPEN/unmerged. Its branch advanced again to `c8590504beacd19513e154636f495f72f6118543`; exact-head Actions run `50317770095` is IN_PROGRESS. The PR body now states that CI must be checked against the current head after each branch update. No production change or deployment occurred.

### Follow-up — official Twelve Data contract check (2026-12-18T14:42:29Z)

Official documentation confirms: `time_series` supports 1min/5min/15min/30min/1h, costs 1 API credit per symbol, and is listed Basic+; the recommended credential transport is `Authorization: apikey ...`. The `XAU/USD` commodity and `EUR/USD` forex pairs are documented. The public crypto catalog example is `BTC/USD`; exact `BTC/USDT` and `ETH/USDT` were not found in the catalog documentation, so those two required symbols and exchange mapping remain **BELUM DIKETAHUI** pending authenticated symbol search.

The Basic plan has an 800-credit/day cap. Candidate 15-second refresh of four symbols consumes approximately 23,040 credits/day per continuously active isolate (4 symbols × 4 refreshes/min × 60 × 24), so the actual provider plan/quota must be verified or refresh/cache design changed. Twelve Data's `datetime` is the candle-open time; source-candle age threshold is not defined by the active ZIP and remains unresolved. The candidate maps upstream 429 to generic 503 without preserving Retry-After/backoff.

Official sources: [time_series](https://twelvedata.com/docs/market-data/time-series), [authentication and rate limits](https://twelvedata.com/docs/introduction/quickstart), [commodities](https://twelvedata.com/docs/asset-catalogs/commodities-list), [crypto catalog](https://twelvedata.com/docs/asset-catalogs/cryptocurrencies-list).

### Follow-up — PR #124 latest head and provider quota (2026-12-18T14:42:29Z)

PR #124 remains OPEN/unmerged. The branch advanced to `fa7796616aecdbe5d4252c83bd6f96ecf6b4263b`; exact-head Actions run `50318206069` is PENDING. Official Twelve Data docs confirm header auth, 1 credit per symbol, Basic 800/day, and documented XAU/USD/EUR/USD catalogs; exact BTC/USDT and ETH/USDT were not found in the public catalog. Four symbols refreshed every 15 seconds would consume approximately 23,040 credits/day per continuously active isolate, above the Basic daily cap. Exact crypto pair support, plan quota, source freshness threshold, and 429 retry behavior remain open.

### Follow-up — PR #124 current exact-head status (2026-12-18T14:43:40Z)

The candidate branch retains the five allowed intervals exactly, restores `koinLastResult:null`, includes the non-outcome disclosure, and includes an interval regression test. Current PR #124 head is `fa7796616aecdbe5d4252c83bd6f96ecf6b4263b`; exact-head Actions run `50318206069` is IN_PROGRESS. PR remains OPEN/unmerged; no production changes.

## Run 308 — exact-head candidate CI and current provider entitlement (2026-12-18T22:24:00+07:00)

- PR #124 remains OPEN/unmerged at head `91f478c7a54e48d9feed60ab81651de483c4c99d`. Exact-head Actions #1941 passed 438/438 (0 fail, 0 skip, 0 TODO), full isolated local D1 migrations passed, and production deploy was skipped.
- Candidate implements Member-only `GET /api/koin/market`, shared D1 cache, 700/day UTC credit budget, candle freshness checks, stale fallback, OHLC validation, Retry-After and client backoff. Migration 0034 remains candidate-only.
- Production `TWELVE_DATA_API_KEY` binding is absent. Exact account entitlement for BTC/USDT and ETH/USDT, exchange mapping and commercial display rights remain BELUM DIKETAHUI.
- Official Twelve Data business pricing and usage guidance state Basic is internal/non-display; Venture or Enterprise is required for user-facing app/site prices/charts, subject to exchange licensing and additional regional approval. Attribution is required next to external data. Sources: https://twelvedata.com/pricing-business ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://support.twelvedata.com/en/articles/12647398-attribution-rules .
- No production key, D1 cache migration or Worker change occurred.


## Run 310 — official commercial-use and symbol-catalog recheck (2026-12-19)

- Official Twelve Data business pricing currently lists Venture from USD 149/month for 610 API credits/minute. Venture/Enterprise permit commercial external display subject to exchange licensing; price data for regions outside the United States requires additional commercial approval.
- Basic is internal/non-display only with 800 API credits/day. It does not satisfy the user-facing Member chart/display requirement. Redistribution into another company's system is a separate Enterprise+ use case.
- Official symbol-catalog guidance directs crypto pair verification to `/cryptocurrencies` and its available-exchange metadata. Direct API catalogue access through the current web reader failed; exact-pair searches for BTC/USDT and ETH/USDT returned no result. Exact pairs, exchange mapping and account entitlement remain BELUM DIKETAHUI.
- PR #124 remains open/unmerged; exact-head CI #1941 had 438 passing tests and deploy skipped. No Twelve Data secret binding or production route is present in Worker v89.
- Sources: https://twelvedata.com/pricing-business ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://twelvedata.com/terms ; https://support.twelvedata.com/en/articles/5620513-how-to-find-all-available-symbols-at-twelve-data .
- Evidence: `evidence/run310-live-d1-public-provider-branch-recheck-20261219-0023wib.md`.



## Run 311 — official external-display licensing recheck (2026-12-19T01:38:10+07:00)

Official Twelve Data pricing/usage pages reviewed on 19 December 2026:

- Basic is internal-only and not licensed for external display.
- Venture/Enterprise are commercial plans for external display; exchange licensing applies, and data shown outside the US requires additional approval.
- Venture lists 610 API credits/min at USD 149/month; current account plan, exchange entitlements, and exact BTC/USDT + ETH/USDT symbol support remain BELUM DIKETAHUI.

Sources: https://twelvedata.com/pricing, https://twelvedata.com/pricing-business, https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data. Evidence: `docs/gate0/evidence/run311-owner-zip-authority-20261219.md`.


## Run 311 — current Worker provider and symbol mapping (2026-12-19)

- `src/index.js:653-659`: GET `/api/market` calls `getLiveMarketSnapshot()`; on failure it returns `marketAvailable=false`, empty `markets`, `updatedAt=null`. No outcome engine consumes this feed.
- `src/market-data.js:175-333`: ticker providers are Kraken → Binance → CoinGecko; required bases are PAXG/BTC/ETH/BNB/SOL/XRP, with USDT/USD shown as a fixed 1. No Twelve Data integration or EUR/USD/XAU/USD direct pair.
- `src/market-data.js:55-85`: Binance maps GOLD/PAXG to PAXGUSDT. `src/market-data.js:132-172`: Kraken maps GOLD/PAXG to PAXGUSD. Both are PAXG proxy, not XAU/USD spot.
- `src/market-data.js:1-4` interval map: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. Required 30m is absent.
- Chart allowlist `src/market-data.js:135` includes BTC, ETH, BNB, SOL, XRP, PAXG, GOLD; EUR/USD is absent. Exported `getLiveTradeMarketData` is not imported by `src/index.js` in the inspected Worker source.
- Ticker cache TTL 5s, max stale 60s, fetch timeout 5s. Chart cache TTL 5s, stale fallback 60s, fetch timeout 7s. If all providers fail, a stale cache is served up to 60s; otherwise `/api/market` returns an unavailable empty snapshot.
- Active ZIP exact pairs/timeframes are not fully served. New Member Koin UI currently shows placeholder prices/charts for all four symbols. Market Reference remains visual-only, but provider/mapping acceptance is NO-GO.


## Run 321 — Member market-feed and disclosure audit (2026-12-19T08:35:22+07:00)

Current main source has Kraken → Binance → CoinGecko ticker fallback and Binance → Kraken chart fallback, with 5-second cache TTL, 60-second maximum stale fallback, and 5/7-second request timeouts. However, provider symbols are PAXG/BTC/ETH/BNB/SOL/XRP/USDT and chart symbols are PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; exact XAU/USD and EUR/USD are absent. The chart interval map lacks 30m.

The Member UI does not consume the market API: authenticated `refresh()` skips `/api/market`, `loadMemberKoinData()` fetches only Koin policy/account/rounds/ledger, and Arena renders `Market Reference belum tersedia` for every symbol. The chart data function is not wired in `src/index.js`. Provider licensing and production v89 source parity remain BELUM DIKETAHUI.

The exact disclosure required by active ZIP README line 179 is absent from `memberKoinConfirmHtml()`; current UI shows a shorter generic statement and a separate Winrate grid cell. Existing CI tests pass but assert the placeholder and old 1.85x–1.95x copy, not ZIP conformance.

Evidence: `evidence/run321-market-reference-and-member-disclosure-20261219.md`.



## Run 323 — production round-symbol constraint cross-check (2026-12-19T08:58:26+07:00)

- The live `koin_rounds.symbol` CHECK still allows only legacy `.vxc` identifiers (`XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`).
- A synthetic insert using canonical `BTC/USDT` is rejected by that CHECK. The active ZIP lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as visual Market Reference symbols. Exact mapping between these display symbols and persisted internal symbols remains BELUM DIKETAHUI.
- This is a schema/source integration blocker; no production round was created and no migration was run.

---

## Run 331 — provider rights and exact market mapping — 2026-12-19T12:39:52+07:00

- Product contract remains visual-only: Market Reference cannot determine outcome, payout, stake or Koin value.
- PR #124 candidate head `91f478c7a54e48d9feed60ab81651de483c4c99d`; CI #1941 reports 438/438 PASS; deploy SKIPPED. Candidate uses Twelve Data `time_series` with BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; intervals 1min, 5min, 15min, 30min, 1h; OHLC/order/timestamp validation; D1 shared cache; interval TTL/freshness; maximum stale fallback 6h labelled STALE; 7s request timeout; Retry-After handling; 700 credits/day default ceiling.
- Candidate `startRound` and settlement do not consume Market Reference values. The endpoint is Member-session protected. Migration 0034 is candidate-only and not applied to production.
- Twelve Data official guidance: attribution is required when data is visible outside the company, while internal use does not need attribution. The Basic/internal-only entitlement described by the candidate does not prove rights to display charts to app users. Business display rights and exchange/region licensing must be verified against the actual account. Sources: https://support.twelvedata.com/en/articles/12647398-attribution-rules, https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data, https://twelvedata.com/pricing-business.
- Worker v89 settings contain no `TWELVE_DATA_API_KEY` binding. Actual subscription tier, display entitlement and exchange licenses are BELUM DIKETAHUI. Exact BTC/USDT and ETH/USDT exchange mapping is also BELUM DIKETAHUI; XAU/USD and EUR/USD catalog support alone does not prove production freshness/coverage.
- PR #124 remains OPEN/unmerged. No production secret or migration 0034 was added. Market acceptance remains NO-GO pending documented display rights, pair mapping, live freshness/error/stale tests and attribution verification.

---

## Run 331 official license wording — 2026-12-19

Twelve Data's current support article, updated 18 Dec 2026, defines Basic as internal use only; Venture/Enterprise as internal and external use; Enterprise+ as redistribution. It explicitly lists app/client-portal charts and public website prices as Venture/Enterprise use. The current Business Pricing page says Basic is for API evaluation only and is not licensed for commercial use; Venture/Enterprise include external display access, subject to exchange licensing, and price data for regions outside the US requires additional approval. Attribution must be shown beside the data when external users see it. Sources:

- https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data (lines 20–32, 41–45, 65–75, 100–111)
- https://twelvedata.com/pricing-business (lines 73–83, 104–115, 211–232)
- https://support.twelvedata.com/en/articles/12647398-attribution-rules (lines 17–40)

Therefore PR #124's Basic-plan proposal is not approved for Member-facing chart display unless BOS's actual account has documented Venture/Enterprise rights and the exact datasets/exchanges are licensed. Current entitlement remains BELUM DIKETAHUI; no key or license proof exists in production Worker settings.


## Run 333 entitlement refresh — 2026-12-19T14:31:57+07:00

- Current Twelve Data Terms distinguish internal-use rights from external display; Venture/Enterprise permit commercial app-user display subject to exchange licensing, while redistribution requires separate rights. Business Pricing also requires additional approval for non-US regional data.
- Deployed Worker v89 has no `TWELVE_DATA_API_KEY` binding. Actual plan tier, exchange entitlements, Indonesia/regional approval and exact BTC/USDT / ETH/USDT venue mapping remain BELUM DIKETAHUI.
- Member-facing live Market Reference remains NO-GO until entitlement, mapping, attribution, freshness and failure-state tests are evidenced.
- Sources: https://twelvedata.com/terms ; https://twelvedata.com/pricing-business ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://support.twelvedata.com/en/articles/12647398-attribution-rules .
- Evidence: [Run 333](`docs/gate0/evidence/run333-pr133-test-repair-live-d1-market-20261219.md`).


## Run 334 — source-backed provider and symbol audit — 2026-12-19T15:31:21+07:00

Current main source `src/market-data.js` blob SHA `d6913319fcdf4268022f8ef6cee02b157f24fc43` uses Binance (chart primary), Kraken (chart fallback), and Kraken → Binance → CoinGecko for ticker fallback. The current main source does not call Twelve Data.

- Chart bases are PAXG, BTC, ETH, BNB, SOL, XRP and GOLD; GOLD maps to PAXG proxy. Required BTC/USDT and ETH/USDT are available as source mappings, but exact XAU/USD is not provided (PAXG proxy is not XAU/USD) and EUR/USD is absent.
- Source intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M. Required 30m is absent.
- Chart cache TTL 5s, stale fallback max 60s, provider request timeout 7s. Ticker cache TTL 5s, stale fallback max 60s, request timeout 5s. Returned `updatedAt` is local fetch time; provider event timestamp is not carried in the returned object. If no provider succeeds and no eligible cache exists, source returns 503 `MARKET_DATA_UNAVAILABLE`.
- Current main `src/koin-engine.js` contains no `BATCH_QUOTA` or `koin_policy_batches` allocator reference; new policy writes set `PROBABILITY`. Production round trigger rejects non-PROBABILITY and non-null batch IDs. The legacy batch table remains for compatibility.
- Worker v89 parity with current main remains **BELUM DIKETAHUI**. External-display rights, attribution and Indonesia/venue entitlement for Binance, Kraken and CoinGecko remain **BELUM DIKETAHUI**.
- This supersedes any earlier assumption that Twelve Data is the active main-source provider.
- Full evidence: [Run 334](evidence/run334-execution-evidence-20261219.md).

 
## Run 334 — official provider licensing evidence — 2026-12-19T15:33:40+07:00

Current main source `src/ui.js` line 4004 renders the provider source label and local timestamp. The source line does not provide an attribution hyperlink; full app-wide attribution compliance remains BELUM DIKETAHUI. Current main source uses Binance/Kraken/CoinGecko, not Twelve Data.

Official provider documentation checked 2026-12-19:
- CoinGecko's API page says standard paid commercial plans allow public display with prominent attribution and a hyperlink; redistribution/syndication requires custom rights. Its API Terms latest version is dated 5 September 2025. The actual BINER plan and required attribution placement are not proven.
- Kraken's API introduction says prior permission is required for certain non-personal commercial use of public endpoints, including market data. BINER's permission is not evidenced.
- Binance's market-data-only endpoints are publicly accessible without authentication; this does not prove external-display rights for BINER.

Market Reference remains NO-GO until plan/permission, attribution, and exchange/region rights are evidenced. Source evidence: [Run 334 market licensing check](evidence/run334-market-licensing-check.md).

 
## Run 334 continuation — deployed v89 source parity — 2026-12-19T15:42:30+07:00

The active Worker v89 source map confirms `src/market-data.js` exactly matches current main, while index.js, koin-engine.js and ui.js do not. Deployed v89 market source maps GOLD to PAXG proxy, supports PAXG/BTC/ETH/BNB/SOL/XRP, and does not provide exact XAU/USD or EUR/USD; required 30m interval is absent. The Koin Member home UI still references XAUUSD.vxc/BTCUSD.vxc/EURUSD.vxc/XAGUSD.vxc/ETHUSD.vxc rather than the exact approved reference symbol list. The current provider mapping and external rights remain NO-GO. Full evidence: [Worker v89 source parity](evidence/run334-worker-v89-source-parity.md).


## Run 339 — current main provider mapping and live bindings — 2026-12-19T19:22:50+07:00

- Current main `src/market-data.js` SHA `d6913319fcdf4268022f8ef6cee02b157f24fc43`: Binance chart primary, Kraken chart fallback; ticker fallback Kraken → Binance → CoinGecko. No Twelve Data API call is present in this source.
- The current mapping provides BTC/USDT and ETH/USDT, but GOLD is a PAXG proxy rather than exact XAU/USD; EUR/USD is absent. Chart intervals include 1m, 5m, 15m and 1H but not required 30m.
- Chart cache TTL 5s, stale fallback up to 60s, provider timeout 7s; ticker cache TTL 5s, stale fallback up to 60s, timeout 5s. `updatedAt` is local fetch time, not provider event time.
- Live Worker binding names include no Twelve Data key. External display/redistribution permission, attribution compliance and provider venue/region rights remain BELUM DIKETAHUI. Market Reference remains visual-only and not an outcome source.
- Evidence: `docs/gate0/evidence/run339-current-main-live-d1-auth-market-20261219.md`.


## Run 340 — exact Market Reference source and licensing recheck (2026-12-19T20:26:15+07:00)

Current main source blob: `src/market-data.js` = `d6913319fcdf4268022f8ef6cee02b157f24fc43`.

Source facts rechecked:
- `getLiveMarketSnapshot()` provider order remains Kraken → Binance → CoinGecko. Ticker timeout 5s; cache TTL 5s; maximum stale fallback 60s. Its required bases are PAXG, BTC, ETH, BNB, SOL and XRP plus a fixed USDT row; it does not map EUR/USD.
- `getLiveTradeMarketData()` accepts PAXG, BTC, ETH, BNB, SOL, XRP and GOLD. GOLD/PAXG maps to PAXGUSDT/PAXGUSD, not a direct XAU/USD instrument. No EUR/USD mapping exists.
- `TRADE_INTERVALS` includes 1m, 5m, 15m and 1H (provider value `1h`), but no 30m.
- The current main market service therefore does not satisfy the exact four-symbol/five-timeframe visual contract. Existing API documentation and public endpoints do not prove BINER's external-display entitlement.

Official provider documentation reviewed:
- Twelve Data's symbol lookup documents EUR/USD as a supported forex pair and its Forex API v2 documents XAU and 1-minute-to-1-month candles. This establishes technical availability, not BINER entitlement.
- Twelve Data states customer-facing external display requires a Venture or Enterprise business plan; redistribution requires a separate agreement. The actual BINER plan, exchange add-ons and redistribution rights are BELUM DIKETAHUI.
- Kraken's API guide states prior permission is required for certain non-personal commercial uses of public endpoints, including market data. Its public endpoint being unauthenticated does not grant external-display permission. BINER permission is BELUM DIKETAHUI.
- CoinGecko's current licensing page allows customer-facing display under paid commercial plans with prominent attribution; redistribution/syndication requires a custom license. BINER plan and required attribution implementation are BELUM DIKETAHUI.
- GoldAPI's Terms of Service (last updated 2026-08-21) permit displaying data to an application's end users under stated conditions, while restricting independent API redistribution and substantial data reproduction. BINER account/plan, exact pair entitlement and upstream third-party data rights are BELUM DIKETAHUI.
- Binance market-data-only documentation confirms public unauthenticated endpoints, but the reviewed page does not establish BINER's external-display rights.

Sources:
- Twelve Data symbol lookup: https://support.twelvedata.com/en/articles/5620513-how-to-find-all-available-symbols-at-twelve-data
- Twelve Data Forex API v2: https://support.twelvedata.com/en/articles/12520817-forex-api-v2
- Twelve Data data-use rules: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- Twelve Data business licensing: https://twelvedata.com/pricing-business
- Kraken API guide / prior permission: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- Kraken public endpoints: https://support.kraken.com/articles/360000919986-public-endpoint-examples-you-can-try-them-directly-in-a-web-browser-
- CoinGecko licensing: https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses
- GoldAPI Terms: https://www.goldapi.io/kb/tos
- Binance market-data-only endpoints: https://developers.binance.me/en/docs/products/spot/faqs/market_data_only

**Result:** Market Reference remains NO-GO. Exact XAU/USD, EUR/USD and 30m implementation, provider freshness/error-state acceptance, provider account/plan evidence and external-display permission remain open. No market provider or production configuration was changed.


## Run 341 — CoinGecko contractual restriction and current deployed-source parity — 2026-12-19T21:01:01+07:00

The official CoinGecko API Terms page currently identifies its latest version as 5 September 2025. Section 4.1.7.2 prohibits use of the API “for or to promote gambling”; section 4.3 requires prominent “Powered by Coingecko” attribution. BINER's product is a closed-loop non-cash Koin game. This audit does not make a legal classification of that game against the provider clause; written provider clarification is required before CoinGecko may be relied upon for the Koin product. The existing source fallback must not be treated as proof of permission.

Kraken's current official API guide states that prior permission is required for certain non-personal commercial uses of public endpoints, including market data. Binance public market-data documentation proves endpoint access mode only, not external-display rights.

Current main and deployed Worker v89 use the same `src/market-data.js` blob, but the source still maps GOLD through PAXG, omits EUR/USD and 30m, and the current Koin Arena UI remains a placeholder rather than a proven feed integration. Worker v89's `src/index.js`, `src/ui.js`, and `src/koin-engine.js` blobs differ from current main; migrations 0030–0033 are absent from the deployed tree.

Official evidence:
- CoinGecko API Terms §§4.1.7.2, 4.3: https://www.coingecko.com/en/api_terms
- Kraken API guide, Notices: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- Binance Spot REST API information: https://developers.binance.com/en/docs/products/spot/rest-api

**Result:** Market Reference remains NO-GO. Exact pair/timeframe implementation, provider plan/permission, attribution, venue/region rights and CoinGecko contractual applicability remain unresolved. Full evidence: [Run 341](evidence/run341-live-source-parity-control-login-market-licensing-20261219.md).

## Run 342 — exact Koin market feed remains absent

- Current Koin UI lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD but renders dash placeholders for change, Bid and Ask; Arena copy says the market reference is awaiting validation.
- `src/market-data.js` supports `1m`, `5m`, `15m`, `1H`, `4H`, `1D`, `1W`, `1M`; required `30m` is absent. Supported market assets are PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; EUR/USD is absent and GOLD is a PAXG proxy.
- The existing legacy feed does not establish the required four-symbol/five-timeframe Koin panel. Provider commercial rights, region/venue entitlement and attribution remain unverified. Market Reference stays NO-GO.



## Run 343 — production market source parity (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- Deployed v89 `src/market-data.js` blob equals current main blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- Source providers are Kraken, Binance and CoinGecko for the legacy ticker feed; chart feed uses Binance then Kraken, with 5-second cache and up to 60-second stale fallback. Gold is mapped through PAXG proxy.
- Required Koin symbols `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD` and required `30m` timeframe are not implemented by this module. Koin Arena UI displays placeholders and does not call the market endpoint. Provider permission/terms acceptance for the intended Koin display remains **BELUM DIKETAHUI**.



## Run 343 — production market source parity (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- Deployed v89 `src/market-data.js` blob equals current main blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- Source providers are Kraken, Binance and CoinGecko for the legacy ticker feed; chart feed uses Binance then Kraken, with 5-second cache and up to 60-second stale fallback. Gold is mapped through PAXG proxy.
- Required Koin symbols `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD` and required `30m` timeframe are not implemented by this module. Koin Arena UI displays placeholders and does not call the market endpoint. Provider permission/terms acceptance for the intended Koin display remains **BELUM DIKETAHUI**.

## Run 346 — deployed Market Reference parity and provider gate

- Deployed v89 source scan found no exact `XAU/USD`; legacy Koin symbols remain `.vxc`. Current main `src/market-data.js` uses Kraken/Binance/CoinGecko fallback, 5-second ticker cache, 60-second maximum stale cache and 5–7-second request timeouts; PAXG is a gold proxy, not XAU/USD; EUR/USD and 30m are absent from the legacy mapping.
- PR #124 remains open/unmergeable. Its Twelve Data candidate adds target symbol/timeframe handling, D1 cache and retry support, but external-display plan, region/exchange rights, exact BTC/USDT and ETH/USDT pair mapping, and production secret availability remain BELUM DIKETAHUI.
- PR #124 migration 0034 (`koin_market_cache`) conflicts with PR #133 migration 0034 (`auth_epoch`). The candidates cannot both merge unchanged; future integration requires ordered migration renumbering/rebase and full isolated-D1 revalidation.
- Market Reference remains visual-only and not an outcome/payout/Koin-value input. Acceptance remains NO-GO.

## Run 347 — Market Reference mapping recheck (2026-12-20T01:23:12+07:00; Asia/Jakarta)

- Current main Koin API accepts `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`; the round outcome path does not call market data and therefore treats Market Reference as visual only.
- Current main `src/market-data.js` supports PAXG/BTC/ETH/BNB/SOL/XRP via Kraken, Binance and CoinGecko. PAXG is not XAU/USD; EUR/USD and 30m are absent. Binance BTCUSDT/ETHUSDT is exact, but Kraken/CoinGecko USD fallback is labelled USDT without conversion.
- Requests use a 5-second timeout and stale fallback up to 60 seconds. Provider display rights/entitlements and exact quote-source parity remain **BELUM DIKETAHUI**.
- Deployed v89 Koin UI still uses legacy `.vxc` symbols and placeholder quote rows. Market acceptance remains NO-GO.
