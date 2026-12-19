# Run 219 — live market-reference endpoint and source contract

**Captured:** 2026-12-15T22:07:31+07:00 (Asia/Jakarta).  
**Mode:** production GET only; no mutations.

## Live endpoint

`GET https://biner.my.id/api/market` returned HTTP 200, `application/json; charset=utf-8`.

- `source=Kraken`, `isLive=true`, `stale=false`.
- `updatedAt=2026-12-15T15:11:26.839Z`.
- Returned markets: `PAXGUSDT`, `BTCUSDT`, `ETHUSDT`, `BNBUSDT`, `SOLUSDT`, `XRPUSDT`, `USDT`.
- Gold-like entry is PAXG (PAX Gold) quoted in USDT, not XAU/USD. No EUR/USD entry. BNB, SOL, XRP and USDT are additional non-required symbols.
- The API route adds `tradingMode=SANDBOX` and `marketAvailable=true`; this response does not expose timeframe selection.

## Source map — `src/market-data.js` on main

- Ticker provider order: Kraken → Binance → CoinGecko.
- Required ticker bases: PAXG, BTC, ETH, BNB, SOL, XRP; USDT/USD is appended.
- Ticker cache TTL: 5,000 ms; maximum stale cache: 60,000 ms. Provider request timeout: 5,000 ms for ticker; 7,000 ms for candle/order-book requests.
- Chart intervals: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. Required 30m is absent.
- Chart symbols: PAXG, BTC, ETH, BNB, SOL, XRP, GOLD. `GOLD`/PAXG maps to PAXGUSDT on Binance or PAXGUSD on Kraken, not XAU/USD. EUR/USD is absent.
- On provider failure, the ticker snapshot falls through to the next provider; a cached snapshot may be returned stale for up to 60 seconds, after which `/api/market` returns an unavailable response with no markets.

## Gate decision

Market reference is **NO-GO** against the ZIP contract: required XAU/USD and EUR/USD are absent; PAXG is a proxy and not XAU/USD; 30m is absent; extra symbols are exposed. The live endpoint is a display-data surface and reports SANDBOX, but the separate outcome-engine source audit remains the authority for proving market data is never used for round outcome.

No production code, Worker, D1, market provider configuration, or user data was changed.


## Outcome-engine separation cross-check

Current main `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2` (lines 205–280): the round input validator checks only the symbol string against BTC/USDT, ETH/USDT, XAU/USD, EUR/USD. The round outcome is calculated by `secureRandomInt(10000) < policy.effectiveWinrateBp`; the inspected start/settlement path does not read market ticker, candle, price or order-book data. This supports the locked rule that Market Reference is not an outcome source. The same code still has the separately recorded payout/stake and PROBABILITY-only mismatches.
