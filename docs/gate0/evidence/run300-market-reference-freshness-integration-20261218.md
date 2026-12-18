# Run 300 — Market Reference provider, freshness and UI integration audit

Timestamp: 2026-12-18T17:58:31+07:00 (Asia/Jakarta).

## Active ZIP and visual acceptance
- Active product contract requires Market Reference BTC/USDT, ETH/USDT, XAU/USD and EUR/USD with 1m, 5m, 15m, 30m and 1H timeframes. Market Reference is visual only and must not feed the outcome engine.
- Authoritative artboard 02_Arena_Tantangan.png shows a live symbol/price card and line chart. The Member home artboard also contains Market Reference quote cards.

## Current main provider implementation
- src/market-data.js blob d6913319fcdf4268022f8ef6cee02b157f24fc43: MARKET_CACHE_TTL_MS=5000 and MAX_STALE_MS=60000; ticker fetch timeout 5s, candle fetch timeout 7s.
- Provider fallback order for ticker: Kraken, Binance data-api, Binance api.binance.com, then CoinGecko. Chart helper fallback uses Binance then Kraken. Tests exercise provider fallback and stale-cache fallback.
- Current symbol set contains PAXG/BTC/ETH/BNB/SOL/XRP/GOLD. PAXG/GOLD is not the specified XAU/USD pair; EUR/USD is absent. TRADE_INTERVALS has 1m/5m/15m/1H/4H/1D/1W/1M; required 30m is absent.
- Stale ticker fallback can return isLive=true together with stale=true for up to 60 seconds. The stale flag exists, but the simultaneous isLive=true status can mislabel stale data if the UI keys only on isLive.

## API and Member UI integration
- src/index.js imports getLiveMarketSnapshot only. marketData() lines 129–150 returns a generic market snapshot. GET /api/market at line 635 calls marketData() without passing URL symbol or interval.
- The exported getLiveTradeMarketData() chart helper is not imported/wired into the Worker route. The legacy UI loadTradeMarket() requests /api/market?symbol=...&interval=... and expects candles/order-book fields, while the route returns the generic ticker snapshot; no chart API contract is implemented.
- Current Member UI refresh skips market fetch for authenticated users (src/ui.js line 4064: state.user ? Promise.resolve() : api('/api/market')).
- Member Arena source at src/ui.js lines 5055–5084 explicitly renders 'Market Reference belum tersedia' and a chart placeholder with aria-label 'Market reference belum tersedia'. The symbol list uses dashes and no live price; All Symbols rows also render dashes. The selected duration buttons are game-round durations, not the required market chart timeframes.
- Therefore the current Koin Member Arena does not display the live price/chart shown in artboard 02. The current feed is not connected to the Member Arena.

## Tests and outcome separation
- market-fallback.test.mjs tests ticker provider fallback and stale cache, not the Member Arena chart/API integration.
- trade-market-data-regression.test.mjs tests getLiveTradeMarketData() helper behavior directly, not GET /api/market?symbol=... route wiring.
- user-market-resilience.test.mjs tests unavailable provider behavior. No test covers XAU/USD, EUR/USD, 30m, Member Arena live chart, stale badge semantics or chart endpoint response shape.
- Koin engine outcome is selected from server-side policy/planned_outcome and does not import Market Reference; outcome separation is PASS at source level.

## Acceptance decision
- Market Reference visual integration: NO-GO. Provider helpers exist but required symbols/timeframe and Member Arena chart/API wiring are incomplete; stale status semantics are ambiguous.
- Outcome independence from market feed: PASS at source level.
- No code, test, Worker, D1, user, balance, ledger, round, public/auth page or production resource was changed.