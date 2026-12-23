# Market Reference Audit — Gate 0

## 1. Approved product contract

Member Market Reference is visual only and never determines outcome, payout, or Koin value. Required symbols: BTC/USDT, ETH/USDT, XAU/USD, EUR/USD. Required visual timeframes: 1m, 5m, 15m, 30m, 1H.

## 2. Current source providers

`src/market-data.js` currently uses:
- Kraken
- Binance (including the public data API host)
- CoinGecko for ticker fallback

Current market ticker bases are PAXG, BTC, ETH, BNB, SOL, and XRP, plus USDT. Gold is represented through PAXG proxy in the old market module. EUR/USD is not present in the current market base mapping.

## 3. Freshness and cache behavior

- Market ticker cache TTL is 5 seconds.
- Market ticker maximum stale fallback is 60 seconds.
- Chart snapshot cache is 5 seconds; a cached chart may be returned stale for up to 60 seconds after provider failure.
- Requests use a 5-second timeout for ticker calls and 7-second timeout for chart calls.
- Snapshot `updatedAt` is set to server fetch time; exchange-provided event timestamp freshness is not established.
- Current chart interval map includes 1m, 5m, 15m, 1H, 4H, 1D, 1W, and 1M. Required 30m is missing.

## 4. Koin UI integration

- The Koin Home and Arena UI list the four approved symbols.
- The current Koin Arena chart displays “Market Reference belum tersedia”; the UI does not load a live Koin chart.
- The generic `/api/market` endpoint serves the legacy market module, but the Koin UI does not call it through `loadMemberKoinData()`.
- XAU/USD and EUR/USD mapping, provider support, chart timestamp, freshness threshold, stale/disconnect/error states, and rate-limit handling for the approved symbols are **BELUM DIKETAHUI**.

## 5. Outcome isolation

The Koin outcome engine does not import or consume `src/market-data.js`. Outcome is selected from server-side Winrate policy. Market Reference therefore remains separate from the outcome path in current source.

## 6. Required next evidence

- Map BTC/USDT, ETH/USDT, XAU/USD, EUR/USD to supported providers without PAXG substitution for XAU/USD.
- Add the required 30m interval.
- Capture provider timestamps, freshness/stale threshold, refresh, rate-limit, missing-symbol, disconnect, and fallback behavior.
- Prove the feed remains visual-only and cannot influence round outcome or Koin accounting.
- Complete provider/license and external-display permission review before any live feed release.

**Gate 0:** NO-GO; approved market feed is not yet implemented or evidenced.


## Run 462 source-level verification — 2026-12-24T05:24:46+07:00

Main source was re-read at the production baseline commit. Blob identities:
- src/market-data.js: d6913319fcdf4268022f8ef6cee02b157f24fc43
- src/ui.js: bb73f7d4692acde9a56854ede8ba950310c8e3b9
- src/koin-engine.js: 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4
- src/index.js: c2cd7b2ba170b2858e347dc96e1bc340ec1b2735

Verified details:
- src/market-data.js lines 1–3: chart intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M; 30m is absent.
- Lines 55–82: Binance maps GOLD/PAXG to PAXGUSDT and all other symbols to SYMBOLUSDT; chart calls fetch klines, depth and ticker.
- Lines 132–173: Kraken maps GOLD/PAXG to PAXGUSD, BTC to XBTUSD and other listed crypto assets; XAU/USD is not a direct instrument.
- Lines 175–183: ticker cache TTL 5 seconds, max stale 60 seconds; required bases are PAXG, BTC, ETH, BNB, SOL and XRP, plus USDT. EUR/USD is absent.
- Lines 185–190: ticker request timeout is 5 seconds. Chart requests use 7 seconds at lines 46–51.
- Lines 217–297: Kraken, Binance and CoinGecko ticker providers are attempted in order.
- Lines 299–332: cached ticker is reused for 5 seconds; provider fallback is attempted; stale data is returned up to 60 seconds, after which the endpoint reports unavailable.
- Lines 334–365: chart snapshots accept PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and the legacy intervals; 5-second cache and 60-second stale fallback.
- src/ui.js lines 5080–5094: Koin Arena lists the four required symbols, but quote values are placeholders and the chart explicitly says reference feed is unavailable.
- src/ui.js lines 4903–4926: loadMemberKoinData fetches Koin policy, account, rounds and optional ledger only; it does not call /api/market.
- src/index.js lines 653–659: GET /api/market serves the legacy market snapshot and returns a safe unavailable payload when providers fail.
- src/koin-engine.js lines 54–65 and 260: outcome is sampled server-side using secureRandomInt and effective Winrate; the engine does not import or consume market-data.js. Lines 173–193 calculate the independent random winning-profit component.

Conclusion: source-level outcome isolation is confirmed. The Koin UI is currently honest about the unavailable visual feed, but the four required instruments and 30m timeframe are not connected to a live provider. Market Reference acceptance remains NO-GO.


## Run 462 deployed-v89 source correction

Production v89 UI source uses six legacy symbols (XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, XAGUSD.vxc), while current main uses the four approved canonical symbols. The deployed v89 chart remains a placeholder and the Koin UI does not load the generic /api/market feed. The shared market-data module blob is identical between v89 and main, but it does not support direct XAU/USD or EUR/USD mapping and does not include 30m. XAU is only represented as PAXG proxy in the legacy market module.

The outcome engine is independent of this feed. Production v89 koin-engine uses secure random and server-side Winrate; no market-data import or price input is present. Market Reference acceptance remains NO-GO because the deployed UI/catalog and live provider mapping do not meet the approved four-symbol/timeframe contract.
