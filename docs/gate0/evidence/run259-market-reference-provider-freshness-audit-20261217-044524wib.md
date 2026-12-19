# Run 259 — Market Reference provider, symbol mapping, freshness and fallback audit

**Timestamp:** 2026-12-17T04:45:24+07:00 (Asia/Jakarta)  
**Task ID:** `G0-RUN259-MARKET-REFERENCE-PROVIDER-FRESHNESS-AND-FALLBACK-TRACE`  
**Current main:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`  
**Sources:** `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`; `src/ui.js` blob `f11188470a6e39df566a3844792b4538eee3dbe4`.  
**Active package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## 1. Active ZIP contract

The active ZIP requires Market Reference symbols:

- BTC/USDT
- ETH/USDT
- XAU/USD
- EUR/USD

Timeframes: 1m, 5m, 15m, 30m, 1H. Market Reference is visual only and must never determine round outcome.

## 2. Current provider implementation

### Public ticker endpoint

- `src/index.js:485–494` exposes unauthenticated `GET /api/market` and calls `getLiveMarketSnapshot()`.
- `getLiveMarketSnapshot()` in `src/market-data.js:299–332` uses provider fallback order Kraken → Binance → CoinGecko.
- Kraken mapping is PAXGUSD, XBTUSD, ETHUSD, BNBUSD, SOLUSD, XRPUSD. Binance fallback maps PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT, XRPUSDT. CoinGecko fallback maps pax-gold, bitcoin, ethereum, binancecoin, solana, ripple.
- Public ticker output contains PAXG, BTC, ETH, BNB, SOL, XRP and USDT. It does not provide the required four-pair Koin Market Reference contract.

### Legacy chart data helper

- `getLiveTradeMarketData()`, `src/market-data.js:334–367`, accepts base symbols PAXG, BTC, ETH, BNB, SOL, XRP and GOLD. GOLD is explicitly mapped to PAXGUSDT/PAXGUSD proxy; this is not XAU/USD.
- Binance is primary (data-api.binance.vision, then api.binance.com); Kraken is fallback.
- `TRADE_INTERVALS`, lines 1–4, supports 1m, 5m, 15m, 30m, 1H, 4H, 1D, 1W and 1M. The required timeframe set is representable, but no active Koin route invokes this helper.
- EUR/USD is not supported. XAU/USD is not supported as a real XAU pair; GOLD is a PAXG proxy.

## 3. Freshness, cache, stale and errors

- Public ticker cache: `MARKET_TICKER_TTL_MS=5000`, maximum stale `60000ms` (lines 175–178).
- Public ticker provider request timeout: 5 seconds (lines 186–191).
- Chart request timeout: 7 seconds (lines 45–52).
- Chart cache: 5 seconds per symbol/interval; stale cached chart can be returned for up to 60 seconds (lines 341–364).
- On total provider failure, public ticker returns stale validated data only while within 60 seconds; after that it throws `MARKET_DATA_UNAVAILABLE` (503).
- `GET /api/market` catches provider failure and returns HTTP 200 JSON with `source='UNAVAILABLE'`, `isLive=false`, `stale=false`, `updatedAt=null`, `markets=[]`, `marketAvailable=false`.
- `updatedAt` is generated from local fetch time (`Date.now()` / `new Date().toISOString()`), not a provider exchange timestamp. Candle rows retain provider candle timestamps. Therefore ticker freshness is fetch-time freshness, not verified source-event freshness.
- No dedicated Koin stale threshold, reconnect state, or explicit rate-limit state exists for the four required symbols.

## 4. Route and UI integration gap

- `isLegacyFinancialApiRoute()` in `src/index.js:430–437` classifies `/api/market?symbol=...` and `/api/market?rates=...` as legacy financial API routes.
- `routeApi()` returns HTTP 410 `LEGACY_FEATURE_DISABLED` for those query forms before the normal `/api/market` handler.
- Legacy chart UI `src/ui.js:3844` still requests `/api/market?symbol=...&interval=...`; that request path is retired and cannot serve the helper above.
- Koin Home and Arena UI at `src/ui.js:5042–5105` explicitly renders `Feed visual belum tersedia`, `Market Reference belum tersedia`, empty bid/ask values and a chart placeholder. No Koin market data hook/fetch was found.
- Public ticker fetch in `src/ui.js:4064` is executed only when `state.user` is absent; authenticated Member UI does not receive that public market snapshot.
- `src/koin-engine.js` round outcome is server-side Probability policy and does not consume market price; the Koin Market Reference is not used to determine outcome.

## 5. Existing test coverage

- `tests/market-fallback.test.mjs`, blob `c9424f34a5c99b0dc3d30ec06028136ea2ef547a`: tests Kraken preference, Binance fallback, CoinGecko fallback, stale cache up to 60 seconds and unavailable error after stale expiry.
- `tests/trade-market-data-regression.test.mjs`, blob `18146f221fdb72e779f7c5f72efd828f8d6c56db`: tests old BTC order book precision, GOLD/PAXG proxy, Kraken monthly aggregation, BNB/SOL/XRP chart feeds.
- `tests/user-market-resilience.test.mjs`, blob `2eafcb9afc88c42eb1b12e63f5ba5cf6db71aaba`: tests public `/api/market` returns HTTP 200 with empty unavailable payload when all providers fail.
- No test covers the active Koin four-pair Market Reference feed, Koin UI loading/stale/disconnect state, EUR/USD, true XAU/USD, or an assertion that a market update cannot alter round outcome.

## 6. Gate 0 decision

**MARKET REFERENCE: NO-GO / NOT IMPLEMENTED FOR KOIN.**

Provider fallback and public-market resilience exist for legacy PAXG/BTC/ETH/BNB/SOL/XRP assets, but the active Koin symbols and authenticated Member UI are not connected. The old symbol-query route is deliberately disabled. Current Koin screens show placeholders. Market data does not feed round outcome, which is consistent with the active ZIP's visual-only rule.

No provider API key, secret, production Worker, D1, round, balance, ledger, user or public page was changed.

**Next exact task:** `G0-RUN260-FRONTEND-ROUTE-MAP-9-ARTBOARDS-STATE-AND-DATA-HOOK-TRACE`. Complete source route/entry, shared component ownership, navigation/drawer, data hooks, loading/error/empty states, CSS dependencies and preserved controls for all nine active artboards and 14 derived states. Continue on the existing audit branch.
