# G0-R709B — current-main Market Reference source audit

**Timestamp:** 2027-01-02T10:30+07:00 (Asia/Jakarta)  
**Source revision:** main `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.

## Exact source blobs
- `src/market-data.js`: `bc918d5466e2a308682e8bd54561ed3f8d0c2357`.
- `src/index.js`: `d44b03c4647336718de6e3e606899743bdec4a81`.
- `src/koin-engine.js`: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.

## Findings
- `src/market-data.js` requires PAXG, BTC, ETH, BNB, SOL and XRP, then appends USDT/USD. Providers are Kraken → Binance → CoinGecko. It requests 24-hour ticker snapshots only; cache TTL 5 seconds, maximum stale fallback 60 seconds, request timeout 5 seconds. No 1m/5m/15m/30m/1H OHLC/candle request path exists in this module.
- `src/index.js` imports `getLiveMarketSnapshot()` and serves it through `GET /api/market` (lines 578–583). The fallback response still references Wallet/account use. This is a legacy public ticker endpoint, not proof of the required Member Market Reference feed.
- `src/koin-engine.js` validates the four round symbols BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, and validates the approved stake/duration. Source search found no market price, ticker, candle, provider or OHLC dependency in the Koin outcome engine. This supports the intended separation: market data is not an outcome input.
- The current main source therefore has the correct four-symbol round allowlist but does not implement the required visual market feed for those four pairs and five timeframes. Provider mapping, exchange timestamp, freshness threshold, stale/missing/disconnect UI states, and provider rights remain BELUM DIKETAHUI.

## Decision
Market Reference remains a critical Gate 0 blocker. No provider call, source edit or production change was made. Evidence was derived from the exact main source blobs above.
