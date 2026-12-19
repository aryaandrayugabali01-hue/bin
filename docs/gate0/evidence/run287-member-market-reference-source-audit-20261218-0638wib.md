# Run 287 — Member Market Reference source and feed audit

Timestamp: 2026-12-18T06:38:57+07:00 (Asia/Jakarta)  
Source: current remote `main` `5702e7ca2e8552db7540ec57668956df495e8967`.

## 1. Active Member UI

- `src/ui.js:5034-5050` — `memberKoinHomeView` renders the four required symbols `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD` as static buttons with quote `—` and text “Feed visual belum tersedia”.
- `src/ui.js:5053-5090` — `memberKoinArenaView` and `memberKoinAllSymbolsView` render the same four symbols with quote placeholders and a static “Grafik referensi belum tersedia” chart. No Member fetch/cache/refresh call appears in these functions.
- `src/ui.js:5091+` — confirmation disclosure says the chart is only a visual reference and the server policy determines the result.
- Therefore the Member Market Reference is **not connected to a market feed**. It has a static missing-feed state only; no Member loading, fresh, stale, disconnected, rate-limited, retry or provider-error state is implemented.

## 2. Separate general market service (not the Member feed)

- `src/index.js:3,129-130,635-642` imports `getLiveMarketSnapshot` and exposes it through `GET /api/market` as a SANDBOX public-market response.
- `src/market-data.js:175-183,189-190,299-332` — general ticker snapshot cache TTL 5 seconds, maximum stale age 60 seconds, ticker request timeout 5 seconds, provider order Kraken → Binance → CoinGecko. The service reports `updatedAt` generated at fetch time, not an exchange-origin timestamp.
- `src/market-data.js:1-50,334-370` — detailed chart snapshots use Binance then Kraken fallback, 5-second cache, 60-second stale fallback, and 7-second request timeout.
- General ticker bases are PAXG, BTC, ETH, BNB, SOL and XRP, plus USDT at USD=1. BTC/USDT and ETH/USDT exist in this separate service. GOLD maps to PAXG proxy, not XAU spot; EUR/USD is not provided.
- The public shell fetches `/api/market` only when `state.user` is absent (current `src/ui.js` around line 4064); Member home/Arena functions do not consume this response.

## 3. Outcome independence

The current Koin engine resolves outcomes from Admin policy and persisted round snapshots; it does not read market data. This preserves the active ZIP's “visual reference only” rule, but the Member visual feed itself is still disconnected.

## 4. Decision

**MARKET REFERENCE: NO-GO / BELUM TERINTEGRASI.** The required four symbols are visible in Member UI but have no live quote/chart provider mapping or Member freshness/error state. The separate general market endpoint is not an acceptable substitute: XAU is a PAXG proxy and EUR/USD is absent. No production code or configuration was changed.
