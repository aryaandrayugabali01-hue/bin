# Run 282 — frontend, API and market source audit

Capture: 2026-12-18, approximately 02:05–02:15 WIB. Repository main: f607eaa68c7bcf7e2b266293aecc54da3ea5e10f. Active package SHA verified: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad.

## Frontend map

Nine Member screens are implemented as home, arena, contracts, results, profit, sim-wallet, profile, messages and help in src/ui.js lines 5292–5307. Shared data loader loadMemberKoinData (4898–4924) loads policy/account/rounds/ledger; polling is 2s with active round and 30s idle (4925–4943); api() (3817) uses credentials:'include' and optional Idempotency-Key.

Navigation defect: memberNavTarget highlights bottom tabs on all-symbols, koin-round-detail, koin-topup-detail and account/security subpages. The active package requires secondary/detail pages to leave all bottom tabs unselected.

Confirmation defect: memberKoinConfirmHtml copy differs from the required exact disclosure and displays 1.85x–1.95x instead of 1.89x–1.95x. Arena has placeholders and no market timeframe selector. Current UI hardcodes durations [15,30,45,60,300] and bounds 100–100000 Koin, but the active package marks approved duration and nominal bounds BELUM DIKETAHUI. Top Up tab is disabled; a static detail view remains, with no Top Up API/mutation from the placeholder.

## API and ownership

Member endpoints: GET policy/account/rounds/round detail/ledger; POST rounds. Admin endpoints: GET overview/policies/account/audit/batches; POST Global policy, Per User policy, pause and account provisioning. handleKoinRequest role-gates Admin Koin to admin/owner and Member Koin to user. Member queries bind user.id from server session. Round detail checks both round ID and owner ID.

Round creation is idempotent, validates input, checks pause/provisioning/available balance, snapshots policy and plans MENANG/KALAH server-side. Admin insertPolicy rejects distributionMode/mode/batchSize and startRound hardcodes PROBABILITY, so BATCH_QUOTA is not implemented. Koin-specific per-user rate limit was not found; cross-origin mutation guard exists. Legacy financial APIs return 410.

Health endpoint returns HTTP 200 but reports KOIN_PREVIEW, engine NOT_CONFIGURED and Admin Winrate NOT_CONFIGURED. System info reports current bounds 100–100000, durations 15/30/45/60/300 and payout 1.85–1.95; these are runtime observations, not all authorized by the package.

## Market Reference

Koin Arena uses no market fetch hook. Legacy /api/market uses Kraken → Binance → CoinGecko, 5s cache, 60s stale limit and bases PAXG/BTC/ETH/BNB/SOL/XRP; GOLD is a PAXG proxy. A separate candle helper supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and 1m/5m/15m/1h/4h/1d/1w/1M, but is not exposed to Koin Member by src/index.js. No true XAU/USD or EUR/USD provider/freshness is present in the inspected Member path. Market prices do not feed the outcome engine.

## Decision

These source findings are additional Gate 0 blockers. No production runtime, Worker, D1, public/auth page, balance, ledger, round, settlement or user was changed.
