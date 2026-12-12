# Market Reference Symbol/Timeframe Conformance Audit — Gate 0

**Task ID:** G0-MARKET-REFERENCE-047  
**Inspection time:** 2026-12-12T15:23:34+07:00 (Asia/Jakarta)  
**Authoritative package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Package manifest:** revision 7, 64/64 listed files match byte count and SHA-256; ZIP CRC/integrity PASS.  
**Root README SHA-256:** 31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e  
**Repository:** aryaandrayugabali01-hue/bin  
**Current main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Source blobs:** src/market-data.js d6913319fcdf4268022f8ef6cee02b157f24fc43; src/index.js 3404333204784e93bfa5aaba4bcc00dd12041dae; src/ui.js 69928dc7dc539207d15e0422b90d11c15574256d0.  
**Mode:** source/test inspection + prior same-turn read-only Worker/D1 metadata; no provider mutation or production writes.

## 1. Final Koin reference contract

The active package requires BTC/USDT, ETH/USDT, XAU/USD and EUR/USD with 1m, 5m, 15m, 30m and 1H reference intervals. The reference feed is visual only and cannot determine MENANG/KALAH. This audit does not treat the legacy asset-trading feed as a Koin outcome source.

## 2. Current Koin UI wiring

- `src/ui.js:4689-4707` renders the Arena chart as a static illustrative SVG and labels the five requested timeframes.
- `src/ui.js:4708-4722` lists the four requested symbols as labels and explicitly shows price unavailable. The picker/preview handlers update local state; no Koin market request, timestamp, freshness, stale, disconnected, retry or provider-error state is wired.
- `src/ui.js:4792` maps the Member page state to the Koin view functions. The Koin Arena view itself does not call `api()`.
- `refresh()` at `src/ui.js:3623-3645` calls the legacy `GET /api/market` ticker snapshot for the application, but that does not connect the Koin Arena's selected symbol/timeframe to a Koin reference contract.

## 3. Legacy Worker market route

- `src/index.js:970-979` exposes `GET /api/market`. Without a requested symbol it returns `getLiveMarketSnapshot()`; with a symbol it calls `getLiveTradeMarketData(requestedSymbol, interval)` and labels the response as SANDBOX trading.
- The legacy chart allowlist in `src/market-data.js:334-340` accepts only PAXG, BTC, ETH, BNB, SOL, XRP and GOLD. It does not accept XAU/USD or EUR/USD.
- `TRADE_INTERVALS` at `src/market-data.js:1-4` accepts 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M. The required 30m interval is absent. Kraken's chart interval map at lines 132-135 also has no 30m entry.
- Binance maps GOLD/PAXG to PAXGUSDT; Kraken maps GOLD to PAXGUSD. This is a PAXG proxy, not a direct XAU/USD spot feed. BTC and ETH map to BTCUSDT/ETHUSDT on Binance and XBTUSD/ETHUSD on Kraken.
- The ticker snapshot's required bases are PAXG, BTC, ETH, BNB, SOL and XRP plus USDT; EUR/USD is absent. CoinGecko fallback also maps pax-gold/bitcoin/ethereum/etc., not EUR/USD.

## 4. Provider, freshness and fallback facts

- Ticker snapshot providers are attempted Kraken, then Binance, then CoinGecko. Existing source/tests document a 5-second request timeout, short cache and stale snapshot fallback capped at 60 seconds.
- Chart/order-book path tries Binance hosts first and Kraken second. `requestJson()` uses a 7-second timeout; per-symbol/interval cache is 5 seconds and a cached response can be returned stale for up to 60 seconds.
- The `updatedAt` fields are assigned with `new Date().toISOString()` when the Worker receives/builds the response. The inspected mapping does not preserve a provider-native exchange timestamp or calculate provider event age.
- Existing provider fallback is therefore a legacy display/trading-data mechanism, not evidence that the Koin reference symbols/timeframes have a compliant freshness contract.

## 5. Existing tests inspected

- `tests/market-fallback.test.mjs`: Kraken preference, Binance fallback, CoinGecko fallback, and 60-second stale snapshot behavior.
- `tests/trade-market-data-regression.test.mjs`: order-book precision, GOLD→PAXG proxy labeling, monthly candle aggregation, and BNB/SOL/XRP support.
- `tests/user-market-resilience.test.mjs`: all providers offline yields an HTTP 200 unavailable/empty snapshot.
- No test in the inspected set asserts direct XAU/USD or EUR/USD mapping, 30m support, Koin Arena live refresh/freshness states, or that Koin never uses market data for outcome.

No npm command was run in this documentation-only task. The existing PR #40 candidate CI #555 result of 412/412 remains prior CI evidence, not a test run performed here.

## 6. Decision matrix

| Requirement | Current-main evidence | Result |
|---|---|---|
| BTC/USDT | Legacy BTC→BTCUSDT/XBTUSD mapping; not wired to Koin Arena | PARTIAL |
| ETH/USDT | Legacy ETH→ETHUSDT/ETHUSD mapping; not wired to Koin Arena | PARTIAL |
| XAU/USD | Only GOLD/PAXG proxy; no direct XAU/USD mapping | NO-GO |
| EUR/USD | Not in legacy symbol allowlist/ticker snapshot | NO-GO |
| 1m / 5m / 15m / 1H | Legacy chart intervals exist; Koin labels are static | PARTIAL |
| 30m | Absent from Worker interval allowlist and Kraken interval map | NO-GO |
| Timestamp/freshness | Worker receipt timestamp; no provider timestamp/age contract | PARTIAL |
| Loading/missing/stale/disconnect/rate limit/error | Legacy fallback exists; Koin UI states are absent | NO-GO |
| Visual-only outcome boundary | No Koin outcome engine exists on current main; legacy trade engine is separate | NO-GO for Koin readiness; no market-driven Koin outcome observed |

**Conclusion:** market-reference source mapping is complete for current main, but the required Koin market contract is not implemented. The existing legacy feed cannot be connected to Koin without direct XAU/EUR mapping, 30m support, provider timestamp/freshness rules, Koin UI loading/error states, and tests that enforce the visual-only boundary. Gate 0 remains NO-GO.

**Production impact:** none. No UI, API, Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, secrets or public/auth pages changed.
