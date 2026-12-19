# Run 347 — live authority, D1, Worker and Owner recheck

- Timestamp: 2026-12-20T01:23:12+07:00 (Asia/Jakarta).
- Authority file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC PASS; manifest revision 7; 64/64 files matched SHA-256 and byte size. The 11 December ZIP remains immutable. BOS amendments control the exact later decisions: PROBABILITY only, BATCH_QUOTA retired, Global 50.00%, stake 100.00–50,000.00 Koin, closed-loop non-cash/no IDR value, initial Member Koin 0/manual Admin provisioning/Top Up disabled, and profit component r=0.85–0.95 with total return 1.85x–1.95x including stake.

## Identity

- Main `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; audit branch before this update `audit/gate0-v11` at `df8c690147910044cec7c9fd13b1739431c37594`.
- Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; domain `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration 0028, applied 2026-12-15 04:30:11.
- Binding names observed: `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner bootstrap binding names `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, `OWNER_PASSWORD` absent. Secret values were not read.

## D1 SELECT-only findings

- Counts: users 5; Owner role 0; owner_guard 0; Koin accounts 0; Koin Admin operations 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy audit 0; policy batches 0; legacy wallets 18; legacy ledger 0; deposit requests 0; withdrawal requests 0; exchange trades 0.
- `users` and `sessions` have no `auth_epoch`. Live `koin_rounds` still permits legacy `.vxc` symbols and a BATCH_QUOTA enum; probability-only triggers reject BATCH_QUOTA policy/round inserts, but `koin_policy_batches` has only a no-delete trigger. Migration 0033 INSERT/UPDATE guards are not live.
- Live stake trigger permits 100–100,000 Koin; migration 0032's 50,000 cap and migration 0031's Global 50.00% seed are not live. Settlement trigger enforces profit 85–95 and total multiplier 18,500–19,500 bp. Global pause is 0. No Global policy or Koin account/round/ledger rows exist.
- Koin balances are materialized in `koin_accounts.available_cents/reserved_cents`; round insert reserves stake and writes `ROUND_RESERVED`; conditional RUNNING→SETTLED releases reserve and credits total payout only for MENANG. No live Koin rows exist to validate reconciliation.
- Every successful query was SELECT/catalog-only; `rows_written=0`; `changed_db=false`.

## Owner and PR #133

- Deployed v89 `currentUser()` has no `auth_epoch` or Owner guard predicate; `requireKoinAdminUser` and `currentOwnerActorPredicate` are absent from the deployed bundle.
- PR #133 head `c223ab0a033a82e5589ff2103ddaaa64d251c629` is 55 ahead / 0 behind current main, open/unmerged. Exact-head Actions #2169 / `50513163390` passed `npm run check`, `npm test` 433/433 and isolated D1 migrations through 0034; production deploy skipped.
- Candidate binds Owner guard claim and promotion to captured `user.sessionAuthEpoch`; the regression `revoked Member generation cannot bootstrap Owner after currentUser has resolved` verifies 401 and zero guard/Owner/audit/session rows. The stale-generation review thread was replied to and resolved. Reviews remain COMMENTED only; no independent human APPROVED review.
- Migration 0034 is candidate-only and not live. Production Owner identity/custodian and bootstrap authorization remain BELUM DIKETAHUI.

## Current-main Market Reference and outcome

- Current main accepts canonical Koin symbols, but `src/market-data.js` still serves PAXG/BTC/ETH/BNB/SOL/XRP via Kraken/Binance/CoinGecko; PAXG is not XAU/USD; EUR/USD and 30m are absent. Kraken/CoinGecko USD fallback is labelled USDT without conversion. Provider display rights remain BELUM DIKETAHUI.
- Koin round creation does not call market data. Market Reference is visual only. Current main chooses profit component in `settleDueRounds()`; sampling distribution and factor-lock moment remain BELUM DIKETAHUI at product level.

## Restore/release boundary

- Updated the existing `run331-restore-rehearsal.trigger` file. The audit-branch workflow exports production D1 read-only, restores/migrates only isolated local D1, verifies the clone, runs check/tests and deletes temporary SQL. Workflow result pending.
- Worker rollback rehearsal and paired same-browser public screenshot/pixel comparison remain incomplete.
- No public/auth page, production Worker, D1, balances, ledger, rounds, settlements, users, sessions or secrets changed. Only PR #133 review metadata and audit-branch documentation/trigger changed. Gate 0 remains NO-GO.
