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
