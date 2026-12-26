# Gate 0 Run 538 — Owner recovery, Global 50 UI readback, production parity

- Timestamp: 2026-12-27T01:46:27+07:00 (Asia/Jakarta).
- Authority: \`BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip\`; SHA-256 \`37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad\`.
- Repository: \`aryaandrayugabali01-hue/bin\`; production source branch \`main\`; observed main commit \`242fe22363af465aa926dbb27acfd1e89f68d711\`.
- Audit branch: \`audit/gate0-v11\`; PR #60 remains draft. QA candidate branch: \`qa/gate0-owner-auth-clean-main-20261224-run468\`; test commit \`f4684c51c2853168cba4f46e47193d8c2bb63d4e\` in PR #170.
- Production Worker: \`biner\`, version 89, 100% traffic; active deployment version ID \`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b\`. Domain \`https://biner.my.id\`.
- Production D1: \`biner-db\`, UUID \`25ca82bc-ff0a-48ef-8a53-71cfa9832485\`; applied migration head 0028. Existing QA D1: \`biner-qa-db\`, UUID \`9e9c1359-db5b-4837-a53e-bc63ef38a07a\`.

## Verified production facts

1. Read-only aggregate query: 12 user rows, all CLOSED; zero active Owner/Admin; zero \`owner_guard\`; zero GLOBAL policy rows; zero Koin accounts, ledger rows and rounds. \`rows_written=0\`; \`changed_db=false\`.
2. Production \`users\` and \`sessions\` schemas do not contain \`auth_epoch\`; \`admin_user_assignments\` table is absent. The schema inspection returned 18 column rows across the two existing tables; no matching auth-generation columns or assignment table were present.
3. Production stake trigger \`koin_round_validate_stake_bounds\` still permits up to 10,000,000 cents (100,000.00 Koin). Source migration \`0032_koin_max_stake_50000.sql\` defines 5,000,000 cents (50,000.00 Koin), but migration 0032 is not applied.
4. Production retains \`koin_policy_batches\`. The deployed trigger inventory showed only its delete guard; the insert/update and legacy immutability guards in candidate migration \`0040_retire_batch_quota_write_paths.sql\` are not live.
5. Production migration head 0028 predates 0031 Global seed, 0032 stake cap, 0035 auth-session generation, 0039 Admin assignment and 0040 batch-write retirement.

## Source and candidate findings

- Main migration \`0031_seed_global_winrate_50.sql\` currently permits an active Owner as a fallback actor when no Admin exists. That conflicts with the Admin-only seed contract and the candidate regression test. PR #170 candidate changes the seed actor predicate to \`role='admin'\` only; \`tests/global-winrate-seed-admin-only.test.mjs\` covers Owner-only/no-Admin cases.
- PR #170 candidate adds migration 0035 (\`users.auth_epoch\`, \`sessions.auth_epoch\`), migration 0039 (exclusive Admin-to-Member assignment), and migration 0040 (reject batch policy/round/batch-table writes). These are candidate-only; not production-applied.
- Main \`src/koin-engine.js\` uses PROBABILITY, server-side random outcome selection, profit component 85–95% in 1% steps, and total return 1.85x–1.95x including stake. It does not import the market-data provider for outcome selection.
- Main \`src/market-data.js\` is an older market adapter for PAXG/BTC/ETH/BNB/SOL/XRP using Kraken, Binance and CoinGecko, with 5-second cache and 60-second stale threshold. It does not provide the required XAU/USD or EUR/USD reference mapping.
- Active Member rendering routes to the Koin views; old IDR/DATA CONTOH prototype functions remain in source but are not selected by the active Member route map. The current Koin home lists the four required symbols but displays “Feed visual belum tersedia” and has no active timeframe selector. The Log view's Top Up tab is clickable, although its content is a disabled placeholder. Admin Winrate is one combined Global/Per User panel, not three separate Admin screens.

## QA and CI

- Run 537's existing QA acceptance on the existing QA D1 passed previously: singleton Owner, managed Admin creation/login, Global 50 seed/audit, and no Koin accounts/ledger/rounds.
- Run 538 added \`tests/admin-koin-ui.test.mjs\` to the existing PR #170 QA branch. It renders the current Admin view against a mocked authenticated API and asserts 50.00%, 5000 bp, slider bounds 0–100/step 0.01, and the current single combined panel. It is a render-function test, not a browser screenshot.
- Exact-head Biner CI run #51991701052 for commit \`f4684c51c2853168cba4f46e47193d8c2bb63d4e\` was still in progress at report time.
- A browser workflow attempt failed before executing its QA script: Playwright 1.58.2 could not install OS dependencies on the \`ubuntu-latest\` runner image (Ubuntu 26.04). The initial setup-node cache issue was separately identified; temporary workflow/script/lockfile artifacts were removed. No QA D1 write resulted from that failed attempt.

## Public baseline and release gates

- Current external HTTP status and consistent baseline screenshots remain unverified. The current environment's direct DNS/HTTP attempt did not return an origin status; previous evidence records edge HTTP 403 for screenshot retrieval.
- Exact-head production restore/rollback evidence, independent security reviewer approval, live Owner readiness, production auth/assignment parity, market feed acceptance and live acceptance remain incomplete.
- Decision remains **NO-GO**. No round, outcome, ledger, balance, provisioning or schema change is authorized.

## Change boundary

- Production public/auth pages: unchanged.
- Production Worker/deployment: unchanged.
- Production D1/schema/data: unchanged.
- Production balances, ledger, rounds, settlements and users: unchanged.
- QA D1: unchanged during Run 538; the browser workflow failed before its test script ran.
- Repository changes: test-only addition on existing PR #170 QA branch; evidence/report updates on existing audit branch. No merge or production deployment.
