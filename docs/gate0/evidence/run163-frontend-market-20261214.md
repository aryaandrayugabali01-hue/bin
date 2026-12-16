# Run 163 — frontend, API, outcome, and market source evidence

- Executed: 2026-12-13T21:47:03.990Z (2026-12-14, 04:47:03 Asia/Jakarta)
- Authoritative ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (verified; archive integrity passed).
- Production main: `109877939349191b5951fd765bf57c581642762e`.

## Source facts

- Router: `src/index.js` lines 713–760. Application shell: `src/ui.js`. Legal pages: `src/legal-pages.js`. Asset maps: brand/core/extra static asset modules.
- Public page routes and source-defined status are recorded in `PUBLIC_BASELINE.md`; direct HTTP smoke/screenshot/visual comparison remain unknown.
- Member page map and 14 derived-state assessment are recorded in `FRONTEND_ROUTE_MAP.md`.
- Active health/config responses explicitly show `KOIN_PREVIEW`, `realExecution:false`, `legacyFeatures:DISABLED`, `koinEngine:NOT_CONFIGURED`, `adminWinrate:NOT_CONFIGURED`, and `rounds.enabled:false`.
- Legacy financial routes are rejected with 410 `LEGACY_FEATURE_DISABLED` before their handlers. No active round, Koin ledger, or Winrate API was found.
- Generic `/api/market` uses Kraken → Binance → CoinGecko fallback, 5-second cache, 60-second maximum stale cache, and ticker bases PAXG/BTC/ETH/BNB/SOL/XRP. The Koin Arena UI does not call it. EUR/USD, direct XAU/USD, and 30m candle interval are absent from the active route contract.

## QA and impact

- PR #51 exact head `63f4e826590f0ec6d7263621af018484d79034e2`: `npm run check` PASS; `npm test` 331/331 PASS, 0 failed, 0 skipped. Worker deployment job skipped.
- Production Worker version remains `86341029-5724-49d2-8f1d-5a91d4e4109b` at 100% traffic. Production D1 remains read-only; `rows_written=0`, `changed_db=false`.
- Public pages, Worker, D1, balances, ledger, rounds, settlements, and users were not changed.
- Gate 0 remains `NO-GO` because the UI is not functionally integrated, the outcome engine is not configured, and public/restore evidence is incomplete.
