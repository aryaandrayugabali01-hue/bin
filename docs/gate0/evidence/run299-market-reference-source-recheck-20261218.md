# Run 299 follow-up — Market Reference source recheck

- Timestamp: 2026-12-18T17:30:25+07:00 (Asia/Jakarta).
- Current main: `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`.
- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`:
  - Lines 1–4 define chart intervals `1m`, `5m`, `15m`, `1H`, `4H`, `1D`, `1W`, `1M`; required `30m` is absent.
  - Lines 55–56 map GOLD/PAXG to `PAXGUSDT`; other chart symbols are mapped by appending `USDT`.
  - Lines 132–139 map Kraken pairs to XBTUSD, ETHUSD, BNBUSD, SOLUSD, XRPUSD, PAXGUSD and GOLD→PAXGUSD; no XAU/USD or EUR/USD mapping.
  - Lines 175–176 define ticker cache TTL 5 seconds and maximum stale fallback 60 seconds.
  - Lines 180–183 define required ticker bases PAXG, BTC, ETH, BNB, SOL, XRP.
  - Lines 217–294 show provider loaders for Kraken, Binance, CoinGecko using PAXG/BTC/ETH/BNB/SOL/XRP; no EUR/USD or direct XAU/USD feed.
  - Lines 301–328 show 5-second cache, provider fallback order Kraken→Binance→CoinGecko, and stale cached snapshot up to 60 seconds.
  - Lines 334–364 show chart-symbol allowlist PAXG/BTC/ETH/BNB/SOL/XRP/GOLD, chart cache TTL 5 seconds, Binance then Kraken fallback, and stale cached chart data up to 60 seconds.
- `src/index.js` blob `703d651298f3c33f82819ee94c4afff0263de876`:
  - Lines 635–640 implement GET `/api/market` by calling `marketData()` without passing the requested `symbol` query. The route returns a generic market snapshot; failures return `source=UNAVAILABLE`, `isLive=false`, `stale=false`, `markets=[]`.
  - Lines 580 and 635 permit the query parameter but do not route it to `getLiveTradeMarketData`.
- Active ZIP requires visual-only Market Reference symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and timeframes 1m, 5m, 15m, 30m, 1H. Current main source does not satisfy the required symbol or 30m set. The 5s/60s cache behavior is known from source, but ZIP-specific stale thresholds, UI freshness disclosure, and deployed Worker-to-main source mapping remain BELUM DIKETAHUI.
- The current production Worker remains v89, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; deployment timestamp 2026-12-15T04:30:16Z. Because the active Worker predates current main changes and no immutable source-to-version mapping was retrieved, current-main market code is not asserted as exact deployed runtime code.
- Decision: **Market Reference NO-GO**. It is not verified that the active UI uses the required symbols/timeframes or that data is solely visual. No implementation changes made.
- Production boundary: no public/auth source, Worker deployment, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets changed. No market API request or trading action was invoked.
