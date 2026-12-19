# Run 321 — Market Reference and Member disclosure audit

- Task: `G0-RUN321-MARKET-REFERENCE-AND-MEMBER-DISCLOSURE-AUDIT`
- Timestamp: 2026-12-19T08:35:22+07:00 (Asia/Jakarta).
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Repository main: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; audit branch before this commit: `833ce1b729887b72181f9228c6d241b0d9a823a4`.
- Worker remains v89 / version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` / deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` at 100%. Deployed source-to-main parity is BELUM DIKETAHUI because version metadata has no commit annotation.

## Active ZIP requirements

- `README.md` line 179: exact Member disclosure must state the configured Admin Winrate, effective value and scope, and that Market Reference is visual only and not outcome authority.
- `README.md` lines 245, 251: BTC/USDT, ETH/USDT, XAU/USD examples and timeframes 1m, 5m, 15m, 30m, 1H.
- `README.md` lines 249–254: Arena must show symbol/name, reference value, feed status, selected state, chart and timeframe controls.
- `README.md` line 328: selector includes BTC/USDT, ETH/USDT, XAU/USD, EUR/USD, current price, feed status and active selection.
- `04_DATA_DAN_API/04_KONTRAK_DATA_DAN_INVARIANT.md` line 70: market data contract includes provider, symbol, price, provider/server timestamp, and quality/stale status.

## Current main source findings

1. Provider implementation in `src/market-data.js`:
   - Ticker snapshot providers: Kraken, Binance, CoinGecko; order is Kraken → Binance → CoinGecko (`getLiveMarketSnapshot`, line 299).
   - Chart data providers: Binance → Kraken (`getLiveTradeMarketData`, line 334).
   - Public endpoints used: Kraken Ticker/OHLC/Depth; Binance ticker/klines/depth; CoinGecko simple-price. No API key appears in these calls. Provider redistribution/license entitlement remains BELUM DIKETAHUI.
   - Ticker cache TTL 5 seconds, maximum stale age 60 seconds; request timeout 5 seconds for ticker and 7 seconds for chart calls (lines 175–176 and request helpers).
   - When all ticker providers fail, a cached snapshot is returned as stale for up to 60 seconds; after that the function returns `MARKET_DATA_UNAVAILABLE` (lines 299–332). Chart data similarly uses a 5-second cache and 60-second stale fallback.
   - Ticker bases are PAXG, BTC, ETH, BNB, SOL, XRP plus USDT/USD (lines 183–215). Chart symbols accepted are PAXG, BTC, ETH, BNB, SOL, XRP, GOLD (line 338); GOLD is mapped to a PAXG proxy. `TRADE_INTERVALS` line 1 has 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M, but no 30m. Exact XAU/USD and EUR/USD market symbols are absent.
   - No explicit provider-specific 429/Retry-After/backoff policy was found; non-2xx provider responses fall through to the next provider. Rate-limit behavior beyond fallback remains BELUM DIKETAHUI.

2. API wiring in `src/index.js`:
   - `marketData()` line 129 wraps `getLiveMarketSnapshot()`.
   - Public `GET /api/market` route begins line 653 and returns `marketAvailable:false` with an empty list if all providers are unavailable.
   - `getLiveTradeMarketData` is not imported or routed in current `src/index.js`; the chart fetcher is not connected to an API route.

3. Member UI wiring in `src/ui.js`:
   - `refresh()` line 4063 explicitly skips `/api/market` when `state.user` exists: `marketTask=state.user?Promise.resolve():api('/api/market')`.
   - `loadMemberKoinData()` line 4903 fetches policy, account, rounds and ledger only; it does not fetch market data.
   - `memberKoinArenaView()` line 5079 renders the four required symbol labels, but line 5085 always displays `Market Reference belum tersedia`; the chart says reference data is unavailable and no current price/feed status is rendered.
   - The member Arena has a static symbol list but no provider-backed market snapshot, timestamp, stale indicator or active quote. Therefore market provider/fallback tests do not prove the Member Arena is live.

4. Exact disclosure:
   - `memberKoinConfirmHtml()` line 5117 shows effective Winrate and source in a separate grid cell, and line 5126 renders: `SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.`
   - The exact required sentence from README line 179 is absent; source checks confirm neither `Hasil ronde mengikuti winrate simulasi yang dikonfigurasi Admin` nor `Market Reference hanya referensi visual, bukan penentu hasil` is present.
   - Current Member UI still displays the legacy 1.85x–1.95x total multiplier in the Arena/confirmation flow; this is already tracked as the payout-contract blocker in Run 319.

## Existing test evidence

GitHub Actions run `50418365147`, validate job `155562145375`, completed with 413/413 tests passing, 0 failed/skipped. Job log confirms:
- #148 Kraken ticker preference PASS.
- #149 Binance fallback PASS.
- #150 CoinGecko fallback PASS.
- #151 stale cache up to 60 seconds PASS.
- #154 Arena symbol-list mockup PASS.
- #156 confirmation sheet PASS.
- #157 preview does not submit a round PASS.
- #389 offline market endpoint returns an unavailable response PASS.

These tests do not verify the active ZIP pair/timeframe contract or live Member market rendering. `tests/member-koin-ui.test.mjs` lines 59, 76 and 86 explicitly assert the current `Market Reference belum tersedia` placeholder and 1.85x–1.95x payout copy. Green CI therefore confirms the current implementation, not ZIP acceptance.

## Decision

- Provider/fallback code exists in current main: **PARTIAL**.
- Required BTC/USDT and ETH/USDT references exist in the provider map; exact XAU/USD and EUR/USD are missing; 30m is missing: **NO-GO**.
- Member Arena consumes live market data: **NO-GO** (authenticated refresh skips the endpoint; UI remains placeholder).
- Timestamp/stale handling exists for the public snapshot, but provider entitlement and Member feed quality state remain **BELUM DIKETAHUI**.
- Exact pre-confirmation disclosure: **NO-GO** (required sentence absent).
- Market data is not used to determine outcomes in the current Koin engine; the outcome is server policy-driven. This part remains consistent with the visual-reference boundary.

No source code, Worker, D1, public/auth page, balance, ledger, round, settlement, user, session or secret was changed. No deployment. Gate 0 remains **NO-GO**.

Next exact task: `G0-RUN322-OWNER-CUSTODY-SECRET-BINDING-AND-DEPLOYED-SOURCE-PARITY` — verify Owner identity/custody/recovery authority and compare the deployed Worker v89 source/bindings with the exact current main commit, without reading secret values or changing production.
