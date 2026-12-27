

## Run 568 — production schema/ledger recheck (2026-12-28T03:27:22+07:00 Asia/Jakarta)

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, backend `production`.
- Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`.
- Aggregate account status: 1 Admin/CLOSED; 4 Member/ACTIVE; 11 Member/CLOSED. `owner_guard` exists with 0 rows; `admin_user_assignments` and `koin_topup_orders` are absent.
- Koin/policy tables `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches` each contain 0 rows. `koin_policy_control` has one row with `is_paused=0`.
- Actual table CHECK constraints still admit `BATCH_QUOTA` in `koin_policy_versions` and `koin_rounds`; current insert triggers restrict new policy/round creation to PROBABILITY and reject batch references. The batch table has only `koin_policy_batches_no_delete`; production INSERT/UPDATE retirement triggers are absent.
- Actual `koin_rounds.symbol` CHECK still lists legacy `.vxc` symbols, not the approved visual-only symbols BTC/USDT, ETH/USDT, XAU/USD and EUR/USD.
- Actual `koin_round_validate_stake_bounds` trigger remains 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 maximum.
- Current production payout constraints retain the 85–95 profit-component and 18,500–19,500 total-multiplier contract; the round insert trigger requires the payout snapshot and keeps the legacy payout factor NULL.
- Migrations 0030–0033 remain unapplied. In particular 0031 Global 50.00% seed, 0032 50,000.00 cap and 0033 batch INSERT/UPDATE retirement are not live.
- SELECT-only metadata for all successful statements: `rows_written=0`, `changed_db=false`. No migration, DDL, DML, account, balance, ledger, round or policy mutation.
- Evidence: `evidence/run568-public-route-status-viewport-matrix-and-visual-baseline-closeout-20261228.md`.
