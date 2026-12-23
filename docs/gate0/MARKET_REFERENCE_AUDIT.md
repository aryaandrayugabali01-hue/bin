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
