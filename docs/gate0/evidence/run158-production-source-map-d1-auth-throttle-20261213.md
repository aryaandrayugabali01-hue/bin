# Run 158 — BINER v1.1 Gate 0 live evidence

Timestamp: 2026-12-13T16:43:13.936Z (2026-12-13T23:43:13.936+07:00, Asia/Jakarta)

## Authoritative package
- File: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- Internal manifest: 64/64 files SHA-256 verified.
- Revision: final documentation package dated 2026-12-11; README root remains top authority.

## Repository and deployment identity
- Repository: aryaandrayugabali01-hue/bin, main 109877939349191b5951fd765bf57c581642762e.
- Candidate PR #51 branch: fix/gate0-owner-bootstrap-main-20261213-current, head 5ba86c0c3fdb0ba5e43ce1085b2d91990833d93b.
- Worker: biner; active version 86341029-5724-49d2-8f1d-5a91d4e4109b, 100% traffic; deployment d8e65006-b952-4e01-b5fa-4ec8c6176d65, created 2026-12-12T23:40:41.144535Z.
- D1: biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, binding DB.
- Deployed Worker script download includes source map with 8 source modules. Embedded source contents match current main Git blob SHAs exactly:
  - src/public-shell.js: 6434c250fd31318fcda08d19b8545d2073522eec
  - src/ui.js: bd414ee9187e4690a13b92da92634bc5d75a82a8
  - src/legal-pages.js: 83f212262ac46d6ccbe3fa48a3a26c7503663d6c
  - src/market-data.js: d6913319fcdf4268022f8ef6cee02b157f24fc43
  - src/static-assets-core.js: 31d00596ac6efe372c19497bba5f297c1137196f
  - src/static-assets-extra.js: fd11281d511e001c9126ba3f2481175a97f1cb86
  - src/static-assets-brand.js: 1ae4a61cbf8c526575f171e942a1ca11b60cb463
  - src/index.js: 7223896e43dfb229afc0d0d1e7d84a41874dbd18
- Worker version metadata has no Git commit annotation; source equivalence to main is established by all 8 source-map blob matches.

## Production D1 read-only snapshot
- Applied migrations: 22, latest 0022_dipay_qris_invoices.sql.
- Table catalog: 18 application tables; no table name matching coin, round, winrate or policy.
- Counts: users 4 (admin 1, user 3, owner 0); auth identities 3; sessions 3; owner_guard 0; wallets 18; ledger 0; positions 0; deposit requests 0; withdrawal requests 0; exchange trades 0; user notifications 0; idempotency requests 0; trade open rate limits 0; system_control 1 with is_paused=0.
- Wallet aggregate: BTC, ETH, HT, IDR, TEST, USDT each have 3 rows; available_units=0 and locked_units=0 for every asset.
- Legacy schema still contains wallets, ledger, positions, deposit_requests, withdrawal_requests and exchange_trades. Active legacy money/trading APIs are disabled/410. No Koin round, policy, reservation or Koin ledger schema exists.
- D1 Time Travel bookmark endpoint returned 000002bc-00000000-00005140-30b2fca71d205d3610c7a5bc6fc9fb01. Backup restore was not tested.
- All SQL statements were SELECT-only; metadata confirms rows_written=0 and changed_db=false.

## Authentication and release state
- Production Worker settings secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent.
- Production owner count=0 and owner_guard=0. Production Owner login/bootstrap is not ready.
- PR #51 candidate fixes three P2 review findings:
  1. Removes deployment-wide bootstrap shared lockout; requires a 64-character hex key with 256-bit format, at least 24 distinct byte pairs and Shannon entropy >=3.5; rate limits per source IP and authenticated user.
  2. Account failure budget is checked only after invalid credentials; valid Member/Owner/Admin credentials bypass and clear a prior account failure budget.
  3. Distributed Member/IP bootstrap guesses no longer deny all first-time bootstrap; regression verifies the correct key can still initialize Owner in isolated runtime.
- Exact-head GitHub Actions run 49134842612: npm run check PASS; npm test 320/320 PASS; 0 failed, 0 skipped; deployment job SKIPPED.
- Three inline security review threads remain unresolved for reviewer re-check. PR remains open, unmerged and undeployed.

## Product/API/frontend findings
- GET /api/config reports KOIN_PREVIEW, realExecution=false, koin.engine=NOT_CONFIGURED, rounds.enabled=false, adminWinrate global/perUser NOT_CONFIGURED.
- No active Koin balance/provisioning/round/history/result/settlement/ledger/statistics/policy/Winrate API.
- Nine Member renderer functions exist; only profile and notifications have data hooks. Home, Arena, running rounds, log, statistics, and Koin bag remain placeholders/empty states. Bottom navigation has four primary destinations; secondary routes do not highlight a tab.
- Admin UI has one disabled Winrate panel, not three functional screens.
- Market data provider fallback is Kraken → Binance → CoinGecko for ticker and Binance → Kraken for chart; TTL 5s, max stale 60s. PAXG is used as GOLD/XAU proxy; EUR/USD unsupported; 30m timeframe missing. Koin Arena does not fetch market data and displays an SVG placeholder.

## Gate 0 decision and impact
- Gate 0 remains NO-GO. Critical blockers: Koin schema/API/engine absent; production Owner not provisioned/configured; Market Reference does not meet required symbols/timeframes; frontend screens remain placeholders; D1 restore and Worker rollback are not verified; historical approved public reference remains unknown.
- Public pages, auth pages, production Worker, production D1, balances, ledger, rounds, settlements, users, sessions and secrets were not changed. Only the non-production PR branch and audit documentation branch were updated.
