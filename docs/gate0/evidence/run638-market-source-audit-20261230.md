# Run 638C — Member Market Reference source audit

Timestamp: 2026-12-30T21:42+07:00 Asia/Jakarta

## Source evidence on current main

- `src/market-data.js:1-145`: separate ticker module, 5s cache TTL, 60s maximum stale fallback, 5s request timeout; providers in order Kraken, Binance, CoinGecko; data are 24h ticker values.
- Symbol mapping: PAXG, BTC, ETH, BNB, SOL, XRP, plus USDT/USD placeholder. PAXG is not the required XAU/USD symbol; EUR/USD is absent.
- `src/index.js:129` wraps `getLiveMarketSnapshot()`; legacy `GET /api/market` route is `src/index.js:578`.
- `src/ui.js:3800`: `loadTradeMarket()` polls the legacy trade/legacy-trade surface and expects price, candles, asks and bids.
- `src/ui.js:4986-5010`: Member Home hardcodes BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, displays `—` and “Feed visual belum tersedia”, and explicitly states market does not determine round results.
- `src/ui.js:5005+`: Member Arena declares the same four symbols; no Member market fetch/cache hook is wired in the inspected section.

## Finding

Member Market Reference is outcome-independent and currently a static visual placeholder. The separate legacy ticker does not satisfy Member feed requirements: no XAU/USD or EUR/USD, no 1m/5m/15m/30m/1H Member feed, and no proven Member loading/missing/stale/disconnected/rate-limit/error/fallback states. Provider rights and customer-display licence remain unresolved. Market Reference acceptance remains NO-GO.
