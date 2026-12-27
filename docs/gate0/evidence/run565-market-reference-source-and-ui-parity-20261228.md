# Run 565 — Market Reference source, UI and provider parity

**Timestamp:** 2026-12-28T00:39:00+07:00 (Asia/Jakarta)  
**Task ID:** G0-565-MARKET-REFERENCE-SOURCE-UI-AND-PROVIDER-PARITY-001  
**Mode:** GitHub source read-only; no code, D1, Worker or public-page mutation.

## 1. Source identity

- Current main `src/market-data.js` blob: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- Deployed-v89 source commit: `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- Deployed-v89 `src/market-data.js` blob is identical: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- Current main `src/ui.js` blob: `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.
- Deployed-v89 `src/ui.js` blob: `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65`.

## 2. Approved Koin UI behavior

- Current-main `memberKoinHomeView` lines 5068–5070 renders BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as Market Reference rows with price `—` and text `Feed visual belum tersedia`.
- Current-main `memberKoinArenaView` lines 5080–5100 renders the same four symbols; quote and chart remain placeholders, with explicit disclosure that the chart is visual only and the server policy determines outcomes.
- Koin Arena has no call to `loadTradeMarket`, no `/api/market?symbol=...` fetch, and no chart timeframe selector. The visible 15s/30s/45s/60s/5m controls are round durations, not market chart timeframes.
- Deployed-v89 UI has the same placeholder behavior: home quote placeholders around line 4860, symbol list around line 4884, and chart placeholder around line 4901.
- The `/api/market?symbol=...` call around current-main `src/ui.js` line 3844 belongs to the legacy trade workspace, not the Koin Arena component.

## 3. Existing market-data module

- `TRADE_INTERVALS` supports 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; the approved 30m interval is absent.
- `REQUIRED_MARKET_BASES` is PAXG, BTC, ETH, BNB, SOL and XRP, plus a USDT/USD peg row. It does not provide EUR/USD.
- `getLiveTradeMarketData` accepts PAXG, BTC, ETH, BNB, SOL, XRP and GOLD. It does not accept EUR/USD or the approved XAU/USD symbol.
- GOLD is mapped to PAXGUSD/PAXGUSDT and labelled as a PAXG proxy; this is not a direct XAU/USD spot feed.
- Ticker providers/fallback order: Kraken → Binance → CoinGecko. Chart providers/fallback order: Binance → Kraken. Request timeouts are 5s for ticker requests and 7s for chart requests.
- Ticker cache TTL is 5s; maximum stale cache is 60s. Chart cache TTL is 5s; cached chart fallback is accepted up to 60s with `stale=true`.
- The Koin UI does not consume this module, so its loading, stale, disconnected, provider rate-limit and error states are **BELUM DIKETAHUI / NOT IMPLEMENTED** for the Koin feed.

## 4. Gate 0 conclusion

**Market Reference: NO-GO / incomplete.**

1. The four approved Koin symbols are visible, but live quotes and chart are not connected.
2. XAU/USD has no direct provider mapping; the legacy GOLD mapping is a PAXG proxy.
3. EUR/USD is not supported by the existing market-data module.
4. The approved 30m timeframe is missing; the Koin UI exposes no chart timeframe.
5. Provider licensing/terms and production rate-limit behavior have not been verified.
6. The UI disclosure correctly states that Market Reference is visual-only; no Koin outcome path is wired to market data in the Koin component.

## 5. Safety

No code changed. No D1 query or write occurred. No Worker deployment, public/auth page, balance, ledger, round, settlement or user changed.

**Next active task:** finish `G0-564-OWNER-BOOTSTRAP-ACTIVE-ADMIN-AND-GLOBAL-50-SEED-REHEARSAL-001` after its isolated local-D1 CI result completes.
