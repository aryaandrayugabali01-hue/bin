# Run 280G — market reference provider and Member Arena integration audit

Timestamp: 2026-12-17T23:43:25+07:00 (Asia/Jakarta)

## Deployed provider module

The active Worker v89 source map contains src/market-data.js. Its content matches current main exactly (GitHub blob d6913319fcdf4268022f8ef6cee02b157f24fc43; 16,839 characters).

Provider behavior:
- Ticker snapshot fallback order: Kraken, Binance, CoinGecko.
- Ticker cache TTL: 5 seconds.
- Maximum stale cache age: 60 seconds. If providers fail and cache is within 60 seconds, cached data is returned with stale=true; otherwise HTTP 503 MARKET_DATA_UNAVAILABLE.
- Ticker request timeout: 5 seconds.
- Candle/order-book/ticker snapshot request timeout: 7 seconds.
- Trade snapshot cache TTL: 5 seconds; stale fallback maximum age: 60 seconds.
- Trade snapshot provider order: Binance first, then Kraken. Gold is mapped to PAXG proxy.
- The module's supported bases are PAXG, BTC, ETH, BNB, SOL, XRP, and GOLD/PAXG proxy. It does not implement EUR/USD or XAU/USD as a real FX/spot pair.

## Active-package symbol/timeframe mismatch

The active ZIP's Member Market Reference symbols are BTC/USDT, ETH/USDT, XAU/USD, and EUR/USD, with 1m, 5m, 15m, 30m, and 1H timeframes.

Current Member Arena UI in src/ui.js lists the four canonical symbols but renders placeholder values and messages such as Feed visual belum tersedia / Grafik referensi belum tersedia. No Member Arena market-data hook is connected. The legacy trading UI uses PAXG, BTC, ETH, BNB, SOL, XRP, and GOLD/PAXG proxy; its period selector is 1m, 5m, 15m, 1H, 4H, 1D, not the required Member timeframe set. EUR/USD is not supported by the provider module, and XAU/USD is only approximated by PAXG in legacy code.

## Outcome separation

src/koin-engine.js contains no market-data import, quote, candle, ticker, or price lookup in its round creation/settlement path. Outcomes are derived from server-side planned_outcome and the Admin policy. The UI explicitly says market reference is visual and not the result source. This confirms the intended separation, but Member Arena feed integration remains incomplete.

## Deployment/source drift

The active Worker source map's src/market-data.js matches main exactly. Its src/ui.js (560,844 characters) and src/koin-engine.js (35,447 characters) do not exactly match current main (580,405 and 35,411 characters respectively). No deployment was made to reconcile this drift.

## Gate 0 status

Market provider/freshness/fallback behavior is now source-verified for the legacy module. The canonical Member symbols and timeframe feed are not integrated; Member Arena still displays placeholders. Gate 0 remains NO-GO. No production data, Worker, domain or UI was changed.
