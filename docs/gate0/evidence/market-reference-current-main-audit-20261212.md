# Current-Main Market Reference and Provider Boundary Audit

**Task ID:** G0-MARKET-REFERENCE-AUDIT-055  
**Captured:** 2026-12-12T17:29:36+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Source blobs:** `src/market-data.js` `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `src/index.js` `3404333204784e93bfa5aaba4bcc00dd12041dae`; `src/ui.js` `69928dc7dc539207d15e042b90d11c15574256d0`.

## 1. Existing provider and legacy API

The current `src/market-data.js` is a legacy asset-trading market module, not a Koin-specific reference feed.

**Ticker snapshot path**
- Provider order: Kraken → Binance → CoinGecko.
- Kraken pairs: PAXGUSD, XBTUSD, ETHUSD, BNBUSD, SOLUSD, XRPUSD.
- Binance symbols: PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT, XRPUSDT; it tries `data-api.binance.vision` then `api.binance.com`.
- CoinGecko IDs: pax-gold, bitcoin, ethereum, binancecoin, solana, ripple.
- Required bases: PAXG, BTC, ETH, BNB, SOL, XRP; USDT/USD is appended as a fixed 1:1 reference.
- Request timeout: 5 seconds per ticker provider request.
- Cache TTL: 5 seconds; maximum stale cache age: 60 seconds. On provider failure, the last validated snapshot is returned with `stale:true` only while within 60 seconds; beyond that the API reports unavailable.
- `updatedAt` is the server fetch time, not an exchange-provided ticker event timestamp.

**Candlestick/order-book path**
- Provider order: Binance → Kraken.
- Request timeout: 7 seconds per request.
- Per-symbol/interval cache TTL: 5 seconds; stale cache fallback up to 60 seconds.
- Supported symbols: PAXG, BTC, ETH, BNB, SOL, XRP, GOLD. GOLD is explicitly a PAXG proxy, not a direct XAU/USD feed.
- Supported chart intervals: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. 30m is not supported.
- Unsupported symbols/intervals return 400 (`UNSUPPORTED_MARKET_SYMBOL` / `INVALID_MARKET_INTERVAL`); unavailable providers with no acceptable cache return 503 `MARKET_DATA_UNAVAILABLE`.
- HTTP non-OK responses (including rate-limit responses) fall through to the next provider; no explicit Retry-After/backoff policy is implemented.

## 2. Required Koin references do not match the legacy feed

| Active Koin reference | Current provider mapping | Finding |
|---|---|---|
| BTC/USDT | BTCUSDT | Available in legacy ticker/chart feed |
| ETH/USDT | ETHUSDT | Available in legacy ticker/chart feed |
| XAU/USD | GOLD → PAXG proxy / PAXGUSDT or PAXGUSD | Not a direct XAU/USD quote; proxy must not be mislabeled as XAU/USD |
| EUR/USD | No EUR/USD mapping | Unsupported |
| Timeframe 1m | Supported | Legacy chart feed |
| Timeframe 5m | Supported | Legacy chart feed |
| Timeframe 15m | Supported | Legacy chart feed |
| Timeframe 30m | Not supported | Unsupported |
| Timeframe 1H | Supported as 1h | Legacy chart feed |

## 3. Current Koin UI integration

- `memberKoinHomeView()` lists BTC/USDT, ETH/USDT and XAU/USD as static cards marked unavailable.
- `memberKoinArenaView()` renders a dashed static SVG placeholder, static timeframe labels 1m/5m/15m/30m/1H, and text that the chart has not loaded/prices are unavailable.
- The asset picker lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as labels only; it says prices are unavailable.
- These timeframe labels are spans, not a live-data selector. There is no Koin market fetch, provider, timestamp, freshness display, loading/error/stale/disconnected/rate-limit state or fallback.
- `tests/member-koin-ui.test.mjs` asserts that Koin Member screens make no production API calls. The preview text explicitly says the market chart is educational/reference-only and not the basis for settlement.
- Current legacy UI calls `/api/market` for public/legacy ticker data and `/api/market?symbol=...&interval=...` for the old trade page. The old trade page refreshes its chart every 15 seconds and marks the existing chart stale on fetch failure.
- Current `POST /api/trades/open` uses legacy market price for entry/margin and rejects stale/unavailable quotes. This is an economic-asset trade flow, not a Koin outcome engine. No Koin API or outcome code imports/consumes that market price in current main.

## 4. Loading, error and fallback behavior

| Surface | Loading | Missing/error | Stale/disconnect | Refresh |
|---|---|---|---|---|
| Legacy ticker `GET /api/market` | Provider fetch | If all providers fail and no acceptable cache, response is HTTP 200 with `marketAvailable:false`, empty markets, null updatedAt | Cached snapshot up to 60s returns stale=true; beyond threshold unavailable | Cache TTL 5s; caller-driven refresh |
| Legacy chart `GET /api/market?symbol&interval` | UI `tradeMarketLoading` | 400 unsupported symbol/interval; 503 provider unavailable | Cached chart up to 60s returned stale=true; UI sets `tradeMarketError` | UI polls every 15s while on legacy trade page |
| Koin Arena | No data-loading hook | Static “Grafik belum dimuat / Harga belum tersedia” placeholder | No stale/disconnect/rate-limit/error states | No refresh; no API call |

There is no explicit rate-limit retry/backoff; a provider HTTP error is caught and the next configured provider is tried.

## 5. Outcome isolation

The current Koin UI has no market API call and its preview copy says the chart is not a settlement source. The current backend has no Koin round/outcome implementation. The legacy trade-open handler consumes market prices for a separate USDT asset position; this legacy market path must never be reused to decide Koin MENANG/KALAH.

## 6. Test coverage

Current-main market tests:
- `market-fallback.test.mjs`: Kraken preference, Binance fallback, CoinGecko fallback, stale snapshot up to 60 seconds, then `MARKET_DATA_UNAVAILABLE`.
- `trade-market-data-regression.test.mjs`: chart/order-book provider behavior, GOLD/PAXG proxy mapping, supported legacy assets and interval behavior.
- `user-market-resilience.test.mjs`: `/api/market` remains HTTP 200 with `marketAvailable:false` when providers are offline.
- `sharia-screenshot-market.test.mjs`: legacy asset ticker and IDR conversion behavior.
- No test validates the Koin-required XAU/USD/EUR/USD/30m feed, Koin stale/loading/error UI, or a Koin outcome independence invariant beyond the Member UI-only test.

## 7. Decision

- Legacy provider contract is documented and has fallback/resilience tests for legacy asset trading.
- The exact Koin symbol/timeframe set is only static UI copy; XAU/USD is not direct, EUR/USD and 30m are unsupported, and no Koin live reference feed is integrated.
- Market data is separate from Koin outcome in current main because the Koin UI makes no API call and no Koin backend exists. The legacy trade engine does consume live prices for its separate economic-asset flow.
- **Gate 0 remains NO-GO** for implementation. This audit does not authorize a new provider, symbol mapping, API, schema or outcome integration.
