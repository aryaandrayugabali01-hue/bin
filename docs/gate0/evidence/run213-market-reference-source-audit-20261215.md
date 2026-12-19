# Run 213 — Market Reference source and active Worker audit

**Timestamp:** 2026-12-15T18:35:43+07:00  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (verified this run).  
**Main commit inspected:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.

## Main-source evidence

- `src/ui.js` blob `f11188470a6e39df566a3844792b4538eee3dbe4`:
  - `memberKoinHomeView` line 5034 renders BTC/USDT, ETH/USDT, XAU/USD and EUR/USD quotes as `—` with “Feed visual belum tersedia”.
  - `memberKoinArenaView` line 5053 renders those four labels, “Market Reference belum tersedia”, and a chart placeholder; it has no market timeframe selector. Its visible selector is round duration (15s/30s/45s/60s/5m), not chart timeframe.
  - Koin UI API call inventory contains policy/account/rounds/ledger only; no `/api/koin/market` and no `/api/market` call from Koin screens.
- `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`: `validateRoundInput` line 200 accepts the four canonical labels at line 205 and round durations at line 208. The engine uses server-side policy outcome logic; no market provider call is present. Market Reference is not an outcome input.
- `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`: imports only `getLiveMarketSnapshot` from market data (line 3); public `/api/market` snapshot handler is line 485. Requests to `/api/market` carrying `symbol` or `rates` are classified as legacy financial/trading at line 437 and return 410 before the normal handler. This is not a Koin chart endpoint.

## Legacy provider inventory in current main

- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`:
  - Chart interval map line 1: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. Required 30m is absent.
  - Binance/Kraken chart mappings at lines 55 and 132 support BTC/ETH and PAXG/GOLD proxy plus legacy crypto symbols; no XAU/USD or EUR/USD mapping.
  - Ticker bases at line 183 are PAXG, BTC, ETH, BNB, SOL and XRP; no EUR/USD.
  - Ticker providers are Kraken, Binance and CoinGecko; each request has a 5-second timeout. Snapshot cache TTL is 5 seconds and stale fallback is 60 seconds (lines 175–176, 185–191, 299–332).
  - Ticker `updatedAt` is assigned from server fetch time, not a provider/exchange timestamp. Provider freshness SLA and source timestamp are not established.
  - `getLiveTradeMarketData` line 334 accepts PAXG/BTC/ETH/BNB/SOL/XRP/GOLD, not the canonical Koin pairs; this export is not imported by `src/index.js`.
- GOLD/PAXG is a PAXG proxy, not an evidenced XAU/USD spot feed.

## Active production Worker v89 evidence

A read-only GET of the deployed Worker script (version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`) shows a different Koin Arena symbol set: `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`. The deployed Arena displays em-dash prices and a chart waiting for market reference. No `/api/koin/market` marker or canonical `XAU/USD` marker is present in the active bundle. The legacy ticker provider code is bundled, but it is not wired into the Koin Arena UI.

## Acceptance result

| Requirement | Evidence | Result |
|---|---|---|
| BTC/USDT and ETH/USDT | Canonical labels in main UI; no Koin feed | PARTIAL |
| XAU/USD | UI label only; provider supports PAXG proxy, not verified XAU/USD | FAIL |
| EUR/USD | UI label only; no provider mapping | FAIL |
| 1m/5m/15m/30m/1H | Legacy provider lacks 30m; Koin UI has no chart timeframe selector | FAIL |
| Provider/source timestamp | Server fetch time only for ticker | FAIL |
| Fresh/stale/disconnected/error states | Legacy helper has TTL/fallback; Koin UI does not consume it | FAIL |
| Market excluded from outcome | Koin engine uses policy outcome, not market price | PASS |

**Decision: NO-GO.** Current main's Koin Market Reference is a visual placeholder. Active Worker v89 has a legacy symbol list and no Koin feed integration. The existing legacy market provider does not satisfy the final ZIP's canonical symbols/timeframes/freshness contract. Do not infer provider availability from the legacy helper or PAXG proxy.
