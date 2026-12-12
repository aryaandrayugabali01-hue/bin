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
