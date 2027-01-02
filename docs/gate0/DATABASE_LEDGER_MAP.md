
### Run 664 — production D1 parity and trigger recheck (2026-12-31T16:27:24.705+07:00)

- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration history count 28, latest `0028_winrate_multiplier_contract.sql`.
- Read-only aggregates: Owner 0, active Admin 0, non-active Admin 1, active Member 5, non-active Member 11; `owner_guard` 0; `koin_accounts` 0; `koin_ledger` 0; `koin_rounds` 0; enabled Global policies 0; enabled BATCH_QUOTA policies 0; global pause 0. D1 SELECT meta: `rows_written=0`, `changed_db=false`.
- Production schema lacks `admin_user_assignments`, `users.auth_epoch`, and `sessions.auth_epoch`. Candidate migrations 0035 and 0039 are not applied.
- Production Koin trigger inventory: 19 triggers. Existing `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policy inserts; `koin_round_probability_only` rejects non-PROBABILITY/batch-linked new rounds. The legacy `koin_policy_batches` table remains, with a no-delete trigger; the Run 664 inventory did not find the candidate migration 0040 insert/update retirement guards. Candidate `0040_retire_batch_quota_write_paths.sql` is not live. Current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` contains PROBABILITY-only writes.
- Production stake trigger still enforces 10,000,000 cents = 100,000.00 Koin, not the approved 50,000.00 cap. Migration 0032 cap is not live.
- Production settlement triggers enforce winning profit 85–95 and total multiplier 18,500–19,500 basis points, matching the 19 December correction. Admin Winrate remains separate from payout.
- Candidate migration 0031 seeds Global 50.00% only when an ACTIVE Admin actor exists. Production ACTIVE Admin count is 0, so that migration would not seed Global until the authorized Owner/Admin path is established.


### Run 665 — production schema and aggregate recheck

- D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 migrations, latest `0028_winrate_multiplier_contract.sql`.
- SELECT-only aggregates: users 17 (admin/CLOSED 1, user/ACTIVE 5, user/CLOSED 11); owner_guard 0; auth_identities 1; Koin accounts/admin operations/ledger/rounds/policies/audit/batches/notifications all 0.
- `admin_user_assignments` is absent; `users.auth_epoch` and `sessions.auth_epoch` are absent. Legacy `wallets` and `ledger` remain.
- `koin_accounts` holds materialized available/reserved integer hundredths; immutable `koin_ledger` records events. No production Koin rows exist to reconcile.
- Probability-only triggers reject BATCH_QUOTA inserts, but schema fields and `koin_policy_batches` remain. No batch insert/update retirement guard is present in production.
- Stake trigger remains 10,000–10,000,000 internal hundredths (100.00–100,000.00 Koin), above the approved 50,000.00 cap. Settlement trigger bounds remain 85–95 profit and 18,500–19,500 total multiplier basis points.
- Every query reported `rows_written=0`, `changed_db=false`. Evidence: `evidence/run665-restore-market-public-recheck-20261231.md`.

### Run 666 — production D1 trigger and stake-bound recheck (2026-12-31T18:33:44+07:00)

- Read-only D1 query confirmed latest applied migration row is id 28, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11. Database metadata reports storage version `production`.
- Current Koin aggregates: `koin_accounts`=0, `koin_ledger`=0, `koin_policy_versions`=0; `owner_guard`=0. User aggregate=17. No personal rows selected.
- Current triggers include `koin_policy_config_only_winrate` (blocks non-PROBABILITY Global policy inserts and Per User batch fields) and `koin_round_probability_only` (blocks new non-PROBABILITY or batch-linked rounds).
- The legacy `koin_policy_batches` table has `koin_policy_batches_no_delete` only. No INSERT/UPDATE retirement guard is present. Candidate migration `0040_retire_batch_quota_write_paths.sql` adds batch INSERT/UPDATE rejection plus immutable legacy policy guards; candidate blob SHA `a19fc872eaea4a78093f18413eae0505c1d8e10b`. It is not applied in production.
- `koin_round_validate_stake_bounds` still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin); approved max is 5,000,000 cents (50,000.00 Koin). Migration 0032 is not live.
- Existing settlement triggers enforce profit 85–95 and total multiplier 18,500–19,500 bp, consistent with BOS 19 December correction.
- All D1 reads reported `rows_written=0`, `changed_db=false`. No DDL/DML or migration ran. Evidence: `evidence/run666-live-cloudflare-d1-runner-market-recheck-20261231.md`.

### Run 666A — candidate migration source inspection

- Candidate `migrations/0031_seed_global_winrate_50.sql` (blob `a0ed1a0f79921de10ca0b5b094ad61b9aa278f9b`) seeds the initial 50.00% Global policy only by selecting an ACTIVE Admin actor; when no active Admin exists, the SELECT returns no row and no Global seed is created. The migration also writes the corresponding policy audit row only when the seed row exists. Production active Admin count is 0, so this prerequisite is currently unmet.
- Candidate `migrations/0032_koin_max_stake_50000.sql` (blob `af3bfd614b092669232414fd8494529bc5fd0e62`) replaces the stake trigger maximum with 5,000,000 cents = 50,000.00 Koin while preserving historical rounds.
- Candidate `migrations/0040_retire_batch_quota_write_paths.sql` (blob `a19fc872eaea4a78093f18413eae0505c1d8e10b`) blocks batch-table INSERT/UPDATE/DELETE and legacy batch-policy updates while retaining historical rows for read-only compatibility.
- These are source inspections only. No migration was executed; production remains at 0028.


## Run 667 — actual production D1 recheck (2026-12-31T19:26:17+07:00)

- D1 metadata: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version `production`, 24 tables; `d1_migrations` latest row is ID 28 / `0028_winrate_multiplier_contract.sql`.
- Aggregate users: Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11. Active Admin=0; Owner=0; `owner_guard` rows=0.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches` each have 0 rows.
- `admin_user_assignments`, `auth_epoch`, `koin_topup_orders` are absent.
- Both `system_control` and `koin_policy_control` report `is_paused=0`.
- Actual trigger `koin_round_validate_stake_bounds` still allows up to 10,000,000 cents = 100,000.00 Koin. The 50,000.00 Koin cap is not live.
- `koin_policy_config_only_winrate` and `koin_round_probability_only` enforce PROBABILITY-only policy/round inserts. `koin_policy_batches_no_delete` only blocks DELETE; batch-table INSERT/UPDATE retirement guards remain absent. Candidate migration 0040 is not live.
- `koin_round_validate_settlement` enforces winning profit 85–95 and total multiplier 18,500–19,500 basis points, consistent with the BOS 19 December correction. Full live outcome/settlement lifecycle remains unverified.
- Every D1 operation was SELECT-only; per-query metadata `rows_written=0`, `changed_db=false`. Evidence: `evidence/run667-live-d1-owner-runner-recheck-20261231-1926.md`.


## Run 668 — production D1 schema and ledger recheck (2026-12-31T20:30:14+07:00)

- Latest applied migration remains ID 28, `0028_winrate_multiplier_contract.sql`; production D1 has 24 tables.
- User role/status aggregates: Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11; Owner=0. `owner_guard`=0; active Admin=0.
- Koin table counts: accounts=0, admin operations=0, ledger=0, rounds=0, policy versions=0, policy audit=0, batch rows=0.
- `admin_user_assignments` and `koin_topup_orders` are absent; `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Trigger evidence: Global policy insert is restricted to PROBABILITY/no batch fields; new rounds are restricted to PROBABILITY/no batch linkage; policy rows are immutable. The legacy batch table has only a no-delete trigger, with no INSERT/UPDATE retirement guards in production. Candidate migration 0040 adds those guards but is not live.
- Stake trigger remains 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 cap. Settlement trigger bounds remain 85–95 profit and 18,500–19,500 total multiplier basis points.
- All SQL/PRAGMA reads were read-only; every result reported `rows_written=0`, `changed_db=false`. Evidence: `evidence/run668-live-d1-owner-seed-batch-runner-recheck-20261231-2030.md`.


## Run 669 — production D1 parity (2026-12-31T21:29:59+07:00)

- Direct D1 schema query confirms 24 tables and latest migration ID 28, `0028_winrate_multiplier_contract.sql`.
- Role/status aggregate: Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11; Owner=0; active Admin=0; `owner_guard`=0.
- Counts: `koin_accounts`=0, `koin_ledger`=0, `koin_rounds`=0, `koin_policy_versions`=0, `koin_policy_audit`=0, `koin_policy_batches`=0, `koin_admin_operations`=0.
- `admin_user_assignments` table and `auth_epoch` columns remain absent.
- Live stake-bound trigger remains 100.00–100,000.00 Koin. `koin_policy_batches` has only an explicit no-delete trigger; INSERT/UPDATE retirement guards remain absent. Policy and round insert triggers enforce PROBABILITY, but legacy BATCH_QUOTA columns/table remain in schema.
- Settlement trigger still validates 85–95 profit component and 1.85x–1.95x total return.
- All production queries were SELECT-only; every D1 query reports `rows_written=0`; no D1 mutation was sent. Evidence: `evidence/run669-live-owner-first-admin-runner-retry-20261231-2129.md`.


## Run 670 — production D1 parity and trigger recheck (2026-12-31T22:31:45+07:00)

- Direct read-only D1 query confirms 28 migrations, latest ID 28 `0028_winrate_multiplier_contract.sql`; 24 tables are enumerated by D1 Studio.
- Owner=0, `owner_guard`=0, active Admin=0. Koin accounts, ledger, rounds and policy versions each have 0 rows. `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent.
- `koin_round_validate_stake_bounds` still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 maximum.
- `koin_policy_batches_no_delete` is the only batch-table guard; INSERT/UPDATE retirement guards are absent. Candidate migration 0040 remains unapplied.
- Global policy and round INSERT triggers enforce PROBABILITY/no batch linkage. Settlement trigger enforces profit 85–95 and total multiplier 18,500–19,500 bp, consistent with BOS's 19 December correction.
- Direct D1 API metadata for all queries: `changed_db=false`, `rows_written=0`, `changes=0`. Evidence: `evidence/run670-exact-head-runner-owner-d1-recheck-20261231-2231.md`.

## Run 671 — production schema/trigger verification (2026-12-31T23:39:19+07:00)
Direct SELECT-only D1 inspection reconfirms 24 tables and migration 0028. Koin tables are empty: koin_accounts, koin_ledger, koin_rounds, koin_policy_versions, koin_policy_audit and koin_policy_batches all have zero rows. koin_rounds schema still accepts legacy *.vxc symbols and its stake trigger permits 100.00–100,000.00 Koin; current main API validates BTC/USDT, ETH/USDT, XAU/USD and EUR/USD with 100.00–50,000.00 Koin. Canonical symbol and cap migrations are not live. Existing policy INSERT trigger rejects GLOBAL modes other than PROBABILITY and rejects PER_USER distribution/batch fields; round INSERT trigger rejects BATCH_QUOTA, batch IDs/positions and non-null payout_factor_bp/client payout values. koin_policy_batches currently has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. Settlement trigger evidence confirms materialized koin_accounts balances, append-only koin_ledger with unique user/idempotency key, reserve-on-round-insert, and one RUNNING→SETTLED transition. MENANG credits total payout; KALAH consumes reserved stake without credit. The settlement validator enforces planned outcome, immutable round/policy snapshot, r=85–95, multiplier 1.85x–1.95x and ceiling arithmetic. Query meta: changed_db=false; rows_written=0.

## Run 672 — direct production D1 read-only recheck (2027-01-01 00:34 WIB)

D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` contains 24 tables and is still at migration 0028. `owner_guard` exists with 0 rows; `admin_user_assignments` is absent; `auth_epoch` is absent from `users` and `sessions`. Aggregate accounts: 0 active Owner, 0 active Admin, 1 closed Admin, 5 active Member, 11 closed Member. Koin accounts, ledger, rounds, policy versions, policy audit and batch rows are all 0.

The production `koin_round_validate_stake_bounds` trigger still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 100.00–50,000.00 cap. `koin_round_probability_only` rejects new BATCH_QUOTA rounds and payout fields; settlement trigger enforces profit 85–95 and total multiplier 18,500–19,500 bp. `koin_policy_config_only_winrate` rejects new non-PROBABILITY GLOBAL policy rows; policy version update/delete are blocked. The legacy batch table has only `koin_policy_batches_no_delete`; INSERT/UPDATE protections are not present in this production snapshot. All statements were read-only; `rows_written=0`, `changed_db=false`.



### Run 673 — direct production D1 recheck (2027-01-01T01:31:17+07:00)

- `d1_migrations` latest: ID 28, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`; migrations 0031/0032 and later candidates are not applied.
- `sqlite_master` lists 26 tables including internal `_cf_KV` and `sqlite_sequence` (24 application tables). User role/status aggregate: admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11; Owner=0; `owner_guard`=0.
- Koin counts: `koin_accounts`=0; `koin_ledger`=0; `koin_rounds`=0; `koin_policy_versions`=0; `koin_policy_audit`=0; `koin_policy_batches`=0; `koin_admin_operations`=0.
- `admin_user_assignments` is absent; prior unchanged schema inspection confirms no `auth_epoch` in `users` or `sessions`. No production Koin balance or ledger exists to reconcile.
- Policy INSERT trigger rejects non-PROBABILITY Global rows and Per User batch fields; round INSERT trigger rejects BATCH_QUOTA and client payout fields. `koin_policy_batches` still has only its no-delete trigger; INSERT/UPDATE retirement guards are absent.
- Stake trigger still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 cap. Settlement trigger enforces profit 85–95 and total multiplier 18,500–19,500 bp.
- Every SELECT/PRAGMA query reports `rows_written=0`, `changes=0`, `changed_db=false`. No DDL/DML/migration was executed.

## Run 674 — direct production D1 recheck (2027-01-01T02:32:06.452+07:00 Asia/Jakarta)

D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` remains at migration 0028. The aggregate read returned 26 total SQLite tables; Owner=0, active Admin=0, active Member=5; `owner_guard` exists with 0 rows; `admin_user_assignments` is absent. `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit` and `koin_policy_batches` each have 0 rows. `koin_policy_batches` has only the existing no-delete trigger; INSERT/UPDATE retirement guards remain absent. Latest query metadata: `rows_written=0`, `changes=0`, `changed_db=false`. No DDL/DML/migration was executed.

### Run 674 final D1 trigger detail

Direct read-only trigger inspection confirms `koin_round_validate_stake_bounds` still rejects only stakes below 10,000 cents or above 10,000,000 cents (100.00–100,000.00 Koin). The only trigger on `koin_policy_batches` remains `koin_policy_batches_no_delete`; no `no_insert` or `no_update` trigger exists. Query metadata: `rows_written=0`, `changes=0`, `changed_db=false`.


### Run 675 live D1 read-only recheck — 2027-01-01T03:31:13+07:00

- Production D1 remains at migration 0028, with 24 tables and 446,464 bytes. Koin account, ledger, round, policy-version, policy-audit and policy-batch tables each contain 0 rows.
- Aggregate user status: one Admin CLOSED, five Users ACTIVE, eleven Users CLOSED; Owner=0 and owner_guard=0. `admin_user_assignments` is absent.
- The live stake trigger still permits 100,000.00 Koin; the 50,000.00 cap migration is not live. The batch table has a no-delete trigger but no INSERT/UPDATE retirement guards.
- Every live SQL statement was SELECT/PRAGMA only; API metadata reports `rows_written=0`, `changed_db=false`.
- Full schema/trigger/query evidence: `evidence/run675-live-d1-policy-market-recheck-20270101-0331.md`.


### Run 675 addendum — complete schema and Koin transaction path

- D1 contains 24 application tables plus `_cf_KV`; the complete table list and applied migration 0001–0028 are recorded in `evidence/run675-live-d1-policy-market-recheck-20270101-0331.md`.
- The legacy `wallets`/`ledger` and payment/trade tables remain separate from the Koin subsystem. Koin uses `koin_accounts.available_cents/reserved_cents` as the materialized balance and `koin_ledger` as the append-only event journal with after-balance snapshots. Integer cents are only a two-decimal internal unit, not an IDR exchange rate.
- Round creation, reservation and `ROUND_RESERVED` ledger entry are atomic through the `koin_rounds` AFTER INSERT trigger. Settlement, reserved release, optional MENANG credit and one settlement ledger entry are atomic through the AFTER UPDATE trigger. The RUNNING→SETTLED conditional transition is the concurrency guard; round and ledger idempotency keys are unique.
- No separate reservation/lock or Koin positions table exists. `koin_rounds` uses RUNNING/SETTLED and MENANG/KALAH. Production Koin tables are all empty, so live balance/ledger reconciliation is not yet evidenced.
- Migrations 0029–0033 exist in main but are not live. Migration 0031 requires an ACTIVE Admin/Owner actor; current production has none, so its 50.00% seed would no-op until Owner/Admin custody is established. Migration 0030 canonical symbols, 0032 50,000.00 cap and 0033 batch INSERT/UPDATE retirement guards remain unapplied.


### Run 675 source/schema addendum — symbol and legacy compatibility

- Production `koin_rounds.symbol` CHECK still contains only the historical `.vxc` symbols because migration 0030 is not applied. Main `validateRoundInput()` accepts the four canonical visual references; this source/schema mismatch is a production parity blocker.
- The initial 0023 schema allows GLOBAL BATCH_QUOTA and stores quota fields in `koin_policy_batches`. Migration 0028 adds new-insert probability/payout guards, but the production batch table still has no INSERT/UPDATE retirement guards; migration 0033 adds them.
- Legacy financial tables (`wallets`, `ledger`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`) remain present and separate from Koin. No Koin conversion to IDR/Rupiah exists in the Koin account schema or engine.
- Source-level atomicity: `koin_admin_operation_apply`, `koin_round_reserve_stake`, and `koin_round_apply_settlement` triggers update the materialized account and append immutable ledger events inside the originating D1 statement.


### Run 676 — live D1 aggregate and trigger precision (2027-01-01T04:27:00+07:00)

- SELECT-only aggregates: 17 users total (5 ACTIVE Member, 11 CLOSED Member, 1 CLOSED Admin); Owner=0; owner_guard=0; Admin assignment table absent; users/sessions auth_epoch absent.
- Koin accounts=0; Koin ledger=0; Koin rounds=0; Koin policy versions=0; Koin policy audit=0; Koin admin operations=0; Koin policy control singleton=1; Koin policy batches=0.
- Legacy deposit_requests, withdrawal_requests, exchange_trades, wallets and ledger tables remain present but each has 0 rows.
- Trigger correction: production 0028 already has koin_policy_config_only_winrate (INSERT-only policy validation), koin_policy_versions_no_update, koin_round_probability_only (round INSERT guard), and koin_policy_batches_no_delete. It does not have the later explicit koin_policy_batches retired INSERT/UPDATE/DELETE guards or policy/round UPDATE retirement guards from migration 0040. The batch table remains writable as a legacy table; it is currently empty.
- Migration head remains 0028. Migrations 0030–0033, 0035, 0039 and 0040 remain unapplied.
- All SQL was SELECT-only; rows_written=0, changed_db=false. Evidence: `evidence/run676-live-primary-d1-v89-source-runner-recheck-20270101-0427.md`.


## Run 677 live read-only recheck — 2027-01-01 05:28 WIB

- D1 `biner-db` still ends at migration 0028; 24 application tables.
- `owner_guard`: 0; `koin_accounts`: 0; `koin_ledger`: 0; `koin_rounds`: 0; `koin_policy_versions`: 0; `koin_policy_audit`: 0; `koin_policy_batches`: 0; `koin_admin_operations`: 0.
- `koin_policy_control` has one singleton row with `is_paused=0`; this is not a Global policy seed.
- `koin_policy_batches` currently has no live INSERT/UPDATE retirement trigger. Only no-delete protection is present. Migration 0033 remains unapplied.
- Live stake trigger still permits up to 100,000.00 Koin. Migration 0032 is not live.
- User aggregate only: admin/CLOSED 1; user/ACTIVE 5; user/CLOSED 11.
- Every query was read-only; `rows_written=0`, `changed_db=false`.
- Evidence: `evidence/run677-github-actions-rerun-and-live-d1-recheck-20270101-0528.md`.


## Run G0-R680 — live D1 trigger and schema recheck (2027-01-01 10:24 WIB)

**Database:** `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`. Latest applied migration: `0028_winrate_multiplier_contract.sql`.

- Table inventory: 24 tables. `admin_user_assignments` is absent. `users.auth_epoch` and `sessions.auth_epoch` columns are absent.
- Current role/status counts: Admin/CLOSED 1; Member/ACTIVE 5; Member/CLOSED 11. No Owner.
- Koin accounts, ledger, rounds, policy versions and policy audit tables each have 0 rows.
- `koin_round_validate_stake_bounds` accepts 100.00–100,000.00 Koin. The required maximum is 50,000.00 Koin; migration 0032 is not live.
- `koin_policy_config_only_winrate` rejects GLOBAL policies unless PROBABILITY and batch_size NULL; it rejects PER_USER rows carrying distribution mode or batch size.
- `koin_round_probability_only` rejects non-PROBABILITY new rounds and batch references. `koin_policy_batches` still exists; the only trigger on that table is `koin_policy_batches_no_delete`. No INSERT/UPDATE retirement trigger was found.
- `koin_round_reserve_stake` and `koin_round_apply_settlement` implement reserve/settlement ledger transitions; `koin_ledger_no_update` and `koin_ledger_no_delete` protect ledger immutability. There are no live round/ledger rows to prove end-to-end recovery or idempotency.
- Each D1 Studio query was SELECT-only and returned `rowsWritten=0`; no D1 mutation was sent.


## Production D1 recheck — 2027-01-01 10:50 WIB

Database UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, binding DB, database biner-db. Latest applied migration is 0028_winrate_multiplier_contract.sql (applied 2026-12-15 04:30:11 UTC).

SELECT-only results:
- Users: Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11.
- owner_guard=0.
- koin_accounts, koin_ledger, koin_rounds, koin_policy_versions, koin_policy_audit and koin_policy_batches all have 0 rows.
- admin_user_assignments and koin_topup_orders do not exist.
- Stake trigger upper bound is 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000 cents (50,000.00 Koin).
- Policy insert trigger requires GLOBAL distribution_mode PROBABILITY with null batch_size and PER_USER null distribution_mode/batch_size. Round insert trigger rejects non-PROBABILITY and batch fields.
- koin_policy_batches has a no-delete trigger only; no INSERT/UPDATE retirement trigger was found.

All seven read-only query steps returned rowsWritten=0. No DDL/DML or migration was executed.


## Production D1 recheck — Run G0-R682 (2027-01-01 11:29:53 WIB)

Read-only SQL against D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding DB, latest migration 0028:

- Role/status: Admin/CLOSED 1; Member/ACTIVE 5; Member/CLOSED 11; Owner 0. `owner_guard` 0.
- `admin_user_assignments`, `koin_topup_orders`, `users.auth_epoch` and `sessions.auth_epoch` are absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: 0 rows.
- `koin_round_validate_stake_bounds` still permits 10,000,000 cents (100,000.00 Koin), above the approved 5,000,000-cent cap.
- `koin_policy_batches` has only a no-delete trigger; INSERT/UPDATE retirement triggers remain absent.
- Every query was SELECT-only; `rows_written=0`, `changed_db=false`. No DDL/DML/migration.


## Run G0-R683 — live production D1 parity recheck (2027-01-01 12:29 WIB)

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding DB: 24 tables, 446,464 bytes; latest applied migration remains 0028.
- Role/status counts: Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11; Owner=0. `owner_guard`=0.
- `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches`: all 0 rows.
- `admin_user_assignments` absent; `PRAGMA table_info(users)` confirms no `auth_epoch` column; `koin_topup_orders` absent.
- Live `koin_round_validate_stake_bounds` still allows 10,000,000 cents (100,000.00 Koin). Main migration 0032 sets 5,000,000 cents (50,000.00 Koin), but 0032 is not applied.
- Live `koin_policy_batches` has only `koin_policy_batches_no_delete`; no INSERT/UPDATE retirement triggers. Main migration 0033 adds those guards, but 0033 is not applied.
- Existing round and policy triggers reject non-PROBABILITY and batch references/configuration. This does not retire writes to the legacy batch table itself.
- All D1 queries were SELECT/reporting PRAGMA only; `rows_written=0`, `changed_db=false`. No DDL/DML/migration.


## Run G0-R684 — live D1 schema and ledger parity (2027-01-01 13:25 WIB)

Read-only Cloudflare D1 evidence:

- Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; 24 tables.
- `d1_migrations` latest row is 0028 `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- Role/status aggregate: Admin/CLOSED=1, Member/ACTIVE=5, Member/CLOSED=11, Owner=0; `owner_guard`=0.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit` each contain 0 rows.
- Production `koin_rounds` CHECK still contains only historical `.vxc` symbols. Migration 0030 is not applied.
- `koin_round_validate_stake_bounds` still allows 10,000,000 cents (100,000.00 Koin). Migration 0032's 5,000,000-cent cap is not applied.
- `koin_policy_config_only_winrate` is present. `koin_policy_batches_no_delete` is present, but no INSERT/UPDATE retirement trigger exists; migration 0033 is not applied.
- Migration 0031 Global 50.00% seed is absent. Its actor SELECT requires an ACTIVE Admin or Owner; production has neither, so the seed cannot be assumed to create a policy until custody preconditions are met.
- All statements were read-only; rows_written=0, changed_db=false. No production schema/data mutation occurred.


### Run G0-R684A — migration-control QA

A local in-memory SQLite test used only synthetic migration-0028-compatible table definitions:

- Migration 0031 creates the 50.00% Global PROBABILITY seed only when an ACTIVE Admin/Owner exists. With no actor it inserts nothing; after a synthetic ACTIVE Owner is added it inserts 5000 bp and one audit row; rerun remains idempotent.
- Migration 0032 accepts 5,000,000 cents and rejects 5,000,001 cents with `KOIN_STAKE_OUT_OF_RANGE`.
- Migration 0033 rejects new batch inserts, updates to an existing historical batch, and new GLOBAL BATCH_QUOTA policies with their intended error codes.
- This verifies targeted SQL trigger semantics only. Full migration history including 0030 also passes the isolated Wrangler D1 CI step. No populated production data was exported or used.
- Live D1 policy counts: `koin_policy_batches`=0, `koin_policy_control`=1, active Global policy=0, Global pause=0. The 0031 seed actor precondition is unmet in production.

## Run G0-R685 — current production schema recheck (2027-01-01 14:29 WIB)

- D1 `biner-db` contains 24 tables and 28 applied migration rows, `0001_initial.sql` through `0028_winrate_multiplier_contract.sql`.
- `owner_guard` table exists, but rows=0. `admin_user_assignments` and `koin_topup_orders` are absent. `users.auth_epoch` and `users.auth_version` are absent.
- Read-only counts: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`.
- Live stake trigger bounds: 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 100.00–50,000.00 range. Migration 0032 is not live.
- `koin_policy_config_only_winrate` rejects non-PROBABILITY policy inserts; `koin_round_probability_only` rejects new non-PROBABILITY rounds. `koin_policy_batches` only has a no-delete trigger; no insert/update guard is live. `koin_rounds` retains legacy BATCH_QUOTA CHECK/columns; compatibility remains but new rounds are blocked by the insert trigger.
- Global 50.00% seed migration 0031 and stake cap migration 0032 are not applied. All D1 queries reported `rows_written=0`, `changed_db=false`.
- Evidence: `evidence/run685-authority-worker-d1-parity-20270101-1429.md`.

## Run G0-R685 — live reservation/settlement trigger semantics

Read-only `sqlite_master` query verified these production D1 triggers:

- `koin_round_validate_reservation` (BEFORE INSERT): initial RUNNING state, no terminal outcome and sufficient available balance.
- `koin_round_reserve_stake` (AFTER INSERT): atomically moves `stake_cents` from available to reserved and appends `ROUND_RESERVED` ledger event with deterministic `round:<id>:reserve` idempotency key.
- `koin_round_validate_settlement` (BEFORE UPDATE): only RUNNING→SETTLED, immutable identity/policy snapshot, due-time, reserved balance, MENANG/KALAH and 85–95% payout math.
- `koin_round_apply_settlement` (AFTER UPDATE OF status): releases reserved stake, credits total payout only on MENANG, appends `ROUND_SETTLED_WIN` or `ROUND_SETTLED_LOSS` with `round:<id>:settlement` key.
- `koin_ledger_no_update` / `koin_ledger_no_delete` and `koin_accounts_no_delete` protect ledger/account history.

The app's conditional update `WHERE status='RUNNING' AND ends_at<=?` plus trigger guards prevents duplicate settlement. No production account/ledger/round rows exist, so end-to-end settlement has not been accepted. `admin_user_assignments` and `users.auth_epoch`/`auth_version` are absent but no active current-main source reference was found; they are not established as requirements by the direct BOS contract. `koin_topup_orders` is absent as expected while Top Up is disabled.

### Run G0-R686 — direct production D1 schema and row-count recheck

- D1 table inventory: 24 tables. `d1_migrations` max id 28; latest `0028_winrate_multiplier_contract.sql`.
- Read-only aggregate returned: owner_guard=0; active Owner=0; policy versions=0; Koin accounts=0; Koin ledger=0; Koin rounds=0; legacy batch rows=0.
- Actual `koin_rounds.symbol` CHECK still permits six legacy `.vxc` symbols. Actual `koin_policy_versions` and `koin_rounds` CHECK constraints still contain `BATCH_QUOTA`. The production schema has not applied migrations 0030–0033, including canonical-symbol, Global 50% seed, 50,000 stake cap and batch-write retirement.
- This is schema parity evidence, not proof that active Worker code executes batch mode. Current main engine is PROBABILITY-only; production DB constraints remain legacy.
- Query metadata: rows_written=0; changed_db=false. Exact DDL and aggregate evidence: [Run 686](evidence/run686-production-source-provenance-and-d1-readonly-20270101.md).


## Run G0-R687 — live D1 schema and ledger recheck

- Current live D1 inventory: 24 tables; latest applied migration id 28, `0028_winrate_multiplier_contract.sql`.
- Aggregate counts: users=17 (Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11); owner_guard=0; koin_accounts=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0. No personal fields returned.
- Actual DDL still allows six legacy `.vxc` symbols in `koin_rounds` and retains BATCH_QUOTA checks/columns in policy/round tables.
- Live triggers include PROBABILITY-only policy and round INSERT guards, immutable policy/ledger/account guards and reservation/settlement guards. `koin_policy_batches` has only `koin_policy_batches_no_delete`; no INSERT/UPDATE retirement guard is live.
- `koin_round_validate_stake_bounds` still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin); 50,000 cap migration is not live.
- D1 Time Travel bookmark exists at metadata level; no restore rehearsal was performed.
- Direct D1 SELECT probe metadata: `rows_written=0`, `changes=0`, `changed_db=false`. Evidence: `evidence/run687-live-cloudflare-github-recheck-20270101-1626.md`.


## Run G0-R687 follow-up — existing QA D1 lineage

- Existing QA Worker `biner-qa` v1 (100%) is bound to `biner-qa-db`, UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`.
- QA D1 has 26 tables, latest migration id 38 / `0041_koin_topup_qris.sql`; the applied history includes 0031 Global seed, 0032 50,000 cap, 0033 batch retirement, 0038 market master, 0039 Admin assignments and 0040 batch write-path retirement.
- QA aggregate counts: users=2, owner_guard=1, koin_accounts=0, koin_ledger=0, koin_rounds=0, koin_topup_orders=0. No PII was returned.
- Current main migration directory ends at 0033. The existing QA D1 is on a divergent later migration chain and contains an Owner Guard row; it was not modified or used as a clean target.
- Local export/restore integration test passed in CI #53108239448 (subtest 61) using two disposable local D1 roots. Production restore remains unverified.

## Run G0-R688 — direct production D1 count and trigger recheck

- D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, latest migration 0028, 24 tables.
- One aggregate SELECT returned: owner_guard=0, Owner users=0, active Admin=0, Koin accounts=0, Koin ledger=0, Koin rounds=0, active Global policy=0, batch INSERT guard=0, batch UPDATE guard=0.
- Existing trigger inventory still shows the batch no-delete trigger only; INSERT/UPDATE retirement guards are absent. The stake validation trigger still allows up to 10,000,000 cents (100,000.00 Koin), above the approved 5,000,000-cent cap.
- All queries were SELECT-only. D1 metadata: rows_written=0, changed_db=false.


## Run G0-R689 — current production D1 schema and data recheck (2027-01-01 18:32 WIB)

- Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; 24 tables; latest applied migration is `0028_winrate_multiplier_contract.sql`. Migrations 0029–0033 are not applied.
- Read-only aggregates: users=17 (Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11); owner_guard=0; koin_accounts=0; koin_admin_operations=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0; user_notifications=0. `koin_policy_control.is_paused=0`; no active Global policy exists.
- `koin_accounts` stores integer `available_cents` and `reserved_cents`. `koin_ledger` stores integer-cent deltas and post-event balances, with user ownership, reference, actor and idempotency fields. `koin_rounds` stores integer-cent stake, policy snapshot/version, outcome and payout fields.
- Live trigger inventory: reservation validation and reserve-stake ledger append exist; settlement validation and settlement ledger append exist; immutable policy/ledger/account guards exist; PROBABILITY-only policy/round INSERT guards exist.
- Critical parity gaps: `koin_round_validate_stake_bounds` still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 5,000,000-cent cap. `koin_policy_batches` has only `koin_policy_batches_no_delete`; INSERT and UPDATE retirement guards are absent. Global 50.00% seed is not live.
- Production has no Koin account/ledger/round/policy rows, so trigger-level schema evidence does not prove populated-account end-to-end settlement or recovery.
- Query metadata: rows_written=0; changed_db=false. No migration, DDL or DML was executed.


## Run G0-R690 — live production, Owner, D1 and Member market recheck (2027-01-01 19:30:21 WIB)

- Re-ran SELECT-only production schema and aggregate checks on `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. `d1_migrations` contains 28 applied rows; head is 0028. Koin account, ledger, round, policy, policy-audit and batch tables contain no rows.
- Current DDL confirms materialized account state in `koin_accounts.available_cents/reserved_cents`; append-only event/balance snapshots in `koin_ledger`; round stake/outcome/policy snapshot fields in `koin_rounds`. The live reservation trigger moves available→reserved and appends `ROUND_RESERVED`; settlement trigger consumes reserved and appends one WIN/LOSS ledger event. Immutable ledger/policy triggers are present.
- Live `koin_round_validate_stake_bounds` still permits up to 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000 cents (50,000.00 Koin). Live `koin_policy_batches` has only a no-delete trigger; INSERT and UPDATE retirement guards are absent.
- Live `koin_policy_config_only_winrate` rejects non-PROBABILITY policy inserts and `koin_round_probability_only` rejects non-PROBABILITY round inserts. However the policy/round DDL still contains BATCH_QUOTA compatibility columns/checks and the batch table remains writable through direct INSERT/UPDATE until migration 0033.
- D1 role/status aggregates: Admin/CLOSED=1, Member/ACTIVE=5, Member/CLOSED=11; no Owner. Active Owner=0, owner_guard=0, active Admin=0. All queried counts were aggregate-only; no personal records were read.
- Query metadata: rows_written=0; changed_db=false. No DDL/DML/migration was run.


## Run G0-R692 — live schema and ledger verification

- Rechecked production D1 using SELECT only. sqlite_master reports 26 table objects and 34 triggers; 24 non-internal tables remain after excluding _cf_KV and sqlite_sequence (d1_migrations included).
- d1_migrations latest row is id 28, 0028_winrate_multiplier_contract.sql. Migrations 0029–0033 are not applied.
- Aggregate state: owner_guard=0; Owner=0; active Admin=0; Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11. Koin accounts, ledger, rounds, policy versions, policy audit, policy batches and Admin operations are all 0. Legacy wallets and ledger are also 0.
- koin_policy_control contains one row with is_paused=0; active Global policies=0.
- Live stake trigger allows 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin. Approved maximum is 5,000,000 cents, i.e. 50,000.00 Koin; migration 0032 is not live.
- PROBABILITY-only policy and round INSERT triggers are live. The legacy batch table has only a no-delete trigger; INSERT/UPDATE retirement guards from migration 0033 are absent.
- koin_admin_operation_validate_user checks active Member target existence; actor authorization is enforced by the authenticated Admin/Owner API session, not by this trigger.
- Every query returned rows_written=0 and changed_db=false. No DDL/DML/migration ran.


## Run G0-R693 — live production schema and restore metadata recheck

- Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`, storage version `production`.
- Latest `d1_migrations` row remains id 28 / `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11). Migrations 0029–0033 are not applied.
- `sqlite_master` reports 26 table objects (24 application tables plus `_cf_KV` and `sqlite_sequence`) and 34 triggers.
- Aggregate counts: users=17; owner_guard=0; koin_accounts=0; koin_admin_operations=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0; user_notifications=0.
- `koin_round_validate_stake_bounds` still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 5,000,000-cent maximum.
- `koin_policy_config_only_winrate` enforces PROBABILITY-only policy inserts; `koin_policy_batches` still has only a no-delete trigger. INSERT/UPDATE retirement guards are absent.
- Current and historical D1 Time Travel bookmark GETs succeeded for the current state, 2026-12-24T00:00:00Z, and 2026-12-08T17:00:00Z. These are metadata only; no restore was performed.
- All successful queries returned `rows_written=0`, `changed_db=false`. Evidence: `docs/gate0/evidence/run693-biquote-provider-live-d1-owner-recheck-20270101-2135.md`.

## Run 694 — direct production D1 SELECT recheck (2027-01-01T22:30:38+07:00)

- Latest applied migration: id 28, 0028_winrate_multiplier_contract.sql, applied 2026-12-15 04:30:11. Main migrations 0029–0033 are not live.
- Aggregate counts: users=17; owner_guard=0; koin_accounts=0; koin_admin_operations=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0; user_notifications=0. Role/status: admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11. No Owner or active Admin.
- owner_guard table exists but has no row. koin_policy_control=1; system_control=1.
- Live koin_rounds symbol CHECK remains legacy .vxc only and retains the historical BATCH_QUOTA enum. The round insert trigger rejects non-PROBABILITY; policy insert trigger rejects batch policy config. koin_policy_batches has only no-delete protection; INSERT/UPDATE retirement guards are absent.
- Live stake trigger allows 100.00–100,000.00 Koin. Main migration 0032 sets 50,000.00 but is not live; migration 0030 canonical symbol support is also not live.
- Migration 0031 seeds Global 50.00% only if an active Admin/Owner actor exists. Production currently has neither, so the seed cannot create a Global policy before Owner/Admin provisioning.
- Every successful query was SELECT-only; rows_written=0, changed_db=false.

## Run G0-R695 — production D1 read-only parity (2027-01-01 23:24 WIB)

- 24 application tables / 34 triggers; latest applied migration remains 0028 `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11).
- User aggregates: 5 ACTIVE users, 11 CLOSED users, 1 CLOSED Admin; no active Owner.
- `owner_guard=0`; `koin_accounts=0`; `koin_admin_operations=0`; `koin_ledger=0`; `koin_rounds=0`; `koin_policy_versions=0`; `koin_policy_audit=0`; notifications=0; active Global policy=0.
- `koin_policy_control.is_paused=0`. `admin_user_assignments` table not present.
- Legacy deposit/withdrawal/exchange/wallet/ledger tables and `koin_policy_batches` contain 0 rows. The batch table currently has a no-delete trigger only; migration 0033 INSERT/UPDATE guards are not applied.
- Current symbol constraint is legacy `.vxc`; migration 0030 not applied. Current stake ceiling is 100,000 Koin; migration 0032 not applied. Migration 0031 seed requires an active Admin/Owner actor, which production does not currently have.
- Every D1 query was SELECT-only: `rows_written=0`, `changed_db=false`.
- Evidence: [Run G0-R695](docs/gate0/evidence/run695-production-worker-d1-member-source-audit-20270101-2324.md).


## Run G0-R696 — refreshed production D1 snapshot (2027-01-02 00:30 WIB)

- \`d1_migrations\` has 28 rows; max ID 28; latest \`0028_winrate_multiplier_contract.sql\` applied 2026-12-15 04:30:11.
- Counts: users 17 (5 ACTIVE, 11 CLOSED, 1 CLOSED Admin); Owner 0; owner_guard 0; admin_user_assignments table absent; Koin accounts/ledger/rounds/policy versions/policy audit/batches/admin operations all 0; Top Up orders table absent.
- \`koin_policy_control\` singleton exists with \`is_paused=0\`. Stake-bound trigger still allows 100–100,000 Koin. Batch table remains and only no-delete trigger is present; INSERT/UPDATE retirement guards are absent.
- Successful queries report \`rows_written=0\`, \`changed_db=false\`.
- See [Run G0-R696](evidence/run696-live-v92-authority-drift-public-boot-and-owner-audit-20270102-0030.md).

## G0-R697 — 2027-01-02 01:31 WIB

- Production migration remains 0028. No Owner guard row, Koin account, Koin ledger, round, policy version/audit/batch row or Top Up order table exists.
- Aggregate users: 1 Admin/CLOSED, 5 user/ACTIVE, 11 user/CLOSED; no Owner. Policy control has one unpaused row.
- Koin trigger audit: 19 triggers; PROBABILITY insert guards exist, but the legacy policy-batch table has no INSERT/UPDATE retirement guard. Stake trigger maximum is 10,000,000 cents = 100,000.00 Koin, exceeding the approved 50,000.00 cap.
- SELECT-only; rows_written=0; changed_db=false. Details: [Run 697](evidence/run697-live-v95-d1-trigger-topup-market-owner-recheck-20270102-0131.md).



## G0-R698 — production D1 schema and aggregate recheck (2027-01-02T02:30:23+07:00)

- D1 SELECT/PRAGMA confirms 24 application tables and migration head `0028_winrate_multiplier_contract.sql`.
- Owner=0, owner_guard=0, active Admin=0, closed Admin=1. `admin_user_assignments`, `users.auth_epoch`, `sessions.auth_epoch`, and `koin_topup_orders` are absent.
- Koin accounts, ledger, rounds, policy versions and policy audit each contain 0 rows.
- `koin_policy_batches` is present with 0 rows and only a BEFORE DELETE immutability trigger; no INSERT/UPDATE retirement trigger is present. Legacy `batch_id`/`batch_position` and `batch_size` columns remain in the 0028 schema.
- Read-only query metadata: rows_written=0; changed_db=false. No DDL/DML/migration executed. Evidence: [Run G0-R698](evidence/run698-live-v95-owner-d1-market-rollback-recheck-20270102-0230.md).


## Run G0-R699 — direct production D1 recheck (2027-01-02T03:24:28+07:00)

- Production D1 remains at migration 0028 (`0028_winrate_multiplier_contract.sql`). Inventory: 24 application tables and 34 triggers.
- Aggregated users: 5 ACTIVE users, 11 CLOSED users, 1 CLOSED Admin; owner_guard=0.
- koin_accounts=0, koin_ledger=0, koin_rounds=0, koin_policy_versions=0, koin_policy_audit=0.
- users.auth_epoch and sessions.auth_epoch absent; admin_user_assignments absent; koin_topup_orders absent.
- koin_policy_batches has only a no-delete trigger; no INSERT/UPDATE retirement guard. Stake trigger permits up to 10,000,000 cents (100,000.00 Koin), above the approved 50,000.00 cap.
- All statements were read-only; rows_written=0; changed_db=false. See [Run 699 evidence](docs/gate0/evidence/run699-current-v95-live-parity-public-d1-ci-recheck-20270102-0324.md).

## G0-R700 — production and QA D1 recheck

Production `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` remains at migration `0028`; SQL catalog reports 24 tables and 34 triggers. Read-only counts: 5 active Member, 11 closed Member, 1 closed Admin; Owner guard 0; Koin accounts/ledger/rounds 0; policy control 1 row with `is_paused=0`; policy versions 0; policy audit 0; batch rows 0. D1 REST metadata `num_tables=0` conflicts with the SQL catalog and is not used as schema evidence.

Stake trigger maximum remains 10,000,000 cents (100,000.00 Koin). The PROBABILITY trigger rejects batch references for new rounds. Settlement trigger validates profit 85–95 and total multiplier 18,500–19,500 basis points with round-up arithmetic. Batch table has a no-delete trigger only; no INSERT/UPDATE guard exists.

Main migration 0031 requires an active Admin/Owner actor to seed Global 50.00%; none exists in production, so the seed would not be created. Migration 0032's 50,000.00 Koin cap is not applied. Migrations 0039/0040 are absent from main. Read-only D1 export completed at bookmark `000003e6-00000002-00005153-d7e304b92767bc07bab53d411598f2a3`; download/restore remains unverified.

Existing QA D1 `biner-qa-db` UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a` is at migration 0041 with 26 tables, one active Owner, one active Admin, owner_guard 1, assignments 0, Koin accounts/ledger 0, policy control/version/audit 1 each, and a Top Up orders table. QA is isolated but includes the superseded Top Up schema.


## G0-R702 production D1 parity recheck — 2027-01-02 05:02 WIB

Read-only Cloudflare D1 SELECTs against `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` confirmed migration head 0028, 24 tables and 34 triggers. Aggregate rows: Owner 0; active Admin 0; closed Admin 1; active Member 5; owner_guard 0; Koin accounts 0; Koin ledger 0; rounds 0; policy versions 0; policy audit 0; policy batches 0. The `admin_user_assignments` and `koin_topup_orders` tables are absent. Every query reported `rows_written=0` and `changed_db=false`.

The live `koin_round_validate_stake_bounds` trigger permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the required 100.00–50,000.00 Koin. The only batch trigger found is `koin_policy_batches_no_delete`; INSERT and UPDATE retirement guards are absent. Main contains migrations 0031, 0032 and 0033, but production has not applied them. No DDL/DML/migration was run.

The absent Top-Up table is consistent with the 19-Dec disabled Top-Up contract; active Top-Up handlers in Worker v95 are a separate source/deployment mismatch.



## G0-R703 — production D1 schema and row-count recheck (2027-01-02 05:25 WIB)

Direct Cloudflare D1 API read-only inspection reconfirmed database `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 24 tables, 34 triggers, and applied migration 0028 (`0028_winrate_multiplier_contract.sql`). Migrations 0031 Global seed and 0032 50,000.00 stake cap are not live.

Count-only SELECTs: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`; `owner_guard=0`; `koin_policy_control.is_paused=0`. `admin_user_assignments` and `koin_topup_orders` are absent. `users.auth_epoch` and `sessions.auth_epoch` are absent.

Schema blockers:
- `koin_rounds.symbol` CHECK still allows six legacy symbols: XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, XAGUSD.vxc.
- `koin_rounds.distribution_mode` and `koin_policy_versions` CHECK constraints still admit BATCH_QUOTA.
- The only trigger on `koin_policy_batches` is `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards are absent.
- `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 100.00–50,000.00 range.
- Settlement triggers enforce the corrected 85–95 profit component and 18,500–19,500 bp total return snapshot; that payout range is aligned, while the other schema constraints remain out of parity.

All queries were SELECT or PRAGMA only; every query returned `rows_written=0` and `changed_db=false`. No migration or data change. Detailed SQL and evidence: [Run 703](`docs/gate0/evidence/run703-live-v95-d1-readonly-20270102-0525.md`).


## G0-R704 — production D1 read-only refresh (2027-01-02T06:29:29+07:00)

- Applied migration remains 0028 (`0028_winrate_multiplier_contract.sql`); 24 tables / 34 triggers.
- Aggregate users: Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11; Owner=0; owner_guard=0.
- Koin accounts, ledger, rounds, policy versions, policy audit and batch rows are all 0. `admin_user_assignments` and `koin_topup_orders` tables are absent.
- Stake trigger still allows 100.00–100,000.00 Koin. `koin_rounds` and `koin_policy_versions` CHECK constraints still admit BATCH_QUOTA; the batch table has only a no-delete trigger. Round symbol CHECK still uses six legacy `*.vxc` symbols.
- Every statement was SELECT-only; `rows_written=0`; `changed_db=false`. No migration/DDL/DML executed.
- Detailed SQL results: [G0-R704 evidence](evidence/run704-ci-d1-owner-recheck-20270102-0629.md).


### G0-R704 Time Travel bookmark evidence — 2027-01-02 06:43 WIB

Read-only Cloudflare D1 Time Travel bookmark API results for `biner-db`: current bookmark `000003e7-00000000-00005153-cf96499aca7a4041356d33c314d0eabf`; bookmark at/before `2026-12-24T00:00:00Z` is `000003a1-0000000c-0000514b-9906565817ad42ab19cbd0da25f0760d`. Query at `2026-12-08T00:00:00Z` returned Cloudflare error 7400: requested time is before this database existed. No restore was executed. The existing audit-branch restore workflow is manual-dispatch only and requires `confirm_export=true` plus `ALLOW_PRODUCTION_D1_EXPORT=true`; its trigger sentinel explicitly prohibits another automatic export.


## G0-R705 — production D1 schema recheck (2027-01-02T07:00:00+07:00)

A fresh Cloudflare D1 Studio SELECT-only inventory reconfirmed migration 0028, 24 application tables and 34 triggers. Aggregate result: Owner=0, owner_guard=0, active Admin=0, closed Admin=1; assignment table and both auth_epoch columns absent; Koin account, ledger, round, policy-version and policy-audit counts all 0.

The schema still has a 100,000.00 Koin stake ceiling, legacy six-symbol round CHECK, and BATCH_QUOTA in policy/round CHECK constraints. Insert triggers reject BATCH_QUOTA for new policy/round rows, but the batch table has only a no-delete trigger, so retirement is not complete at schema level. Settlement constraints for profit 85–95 and total multiplier 1.85x–1.95x are aligned. All statements were SELECT-only; rows_written=0; changed_db=false. Evidence: [G0-R705](evidence/run705-ci-boot-splash-d1-market-recheck-20270102-0700.md).

## G0-R706 — production D1 schema confirmation (2027-01-02T07:27:00+07:00)

Read-only D1 Studio inspection reconfirmed database biner-db / binding DB / UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, migration head 0028, 24 tables and 34 triggers.

- Role/status aggregate: Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11; Owner=0; owner_guard=0.
- admin_user_assignments absent; users.auth_epoch and sessions.auth_epoch absent.
- Koin account, ledger, round, policy-version and policy-audit rows all 0.
- Stake trigger permits 10,000–10,000,000 cents (100.00–100,000.00 Koin).
- koin_rounds CHECK still admits six legacy *.vxc symbols and BATCH_QUOTA; koin_policy_versions CHECK still admits BATCH_QUOTA.
- koin_policy_batches has only no-delete protection; INSERT/UPDATE retirement guards are absent.
- users and sessions PRAGMA column lists confirm no auth_epoch field.

All statements were SELECT/PRAGMA only (rows_written=0, changed_db=false). No schema/data mutation.

## G0-R707 — fresh production and QA D1 parity (2027-01-02T08:22:41+07:00)

Production D1 read-only recheck:
- Latest applied migration: `0028_winrate_multiplier_contract.sql`; 24 tables / 34 triggers.
- Owner=0; owner_guard rows=0; Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11.
- `admin_user_assignments`, `koin_topup_orders`, `users.auth_epoch`, and `sessions.auth_epoch` are absent.
- Koin accounts, ledger, rounds, policy versions, policy audit and batch rows are all 0.
- Stake guard remains 100.00–100,000.00 Koin; six legacy symbols and BATCH_QUOTA remain in schema constraints; batch table has only a no-delete trigger.
- D1 API query metadata: `changed_db=false`, `rows_written=0`.

Existing QA D1 recheck:
- 38 applied migrations; latest `0041_koin_topup_qris.sql`.
- Owner/ACTIVE=1; Admin/ACTIVE=1; owner_guard=1; assignment rows=0; auth_epoch columns exist.
- Koin accounts=0; one policy version at Global 50.00% was previously observed; Top Up order rows=0.
- Retired batch INSERT/UPDATE/DELETE guards are present.
- QA is not production parity evidence; the QA schema includes Top Up table 0041 while current BOS authority requires Top Up disabled.

All SQL was SELECT-only; no migration/DDL/DML. Detailed evidence: [G0-R707](evidence/run707-production-qa-parity-restore-guard-20270102-0822.md).

## G0-R708 — production D1 correction (2027-01-02T09:25+07:00)

Direct Cloudflare D1 Studio SELECT/metadata refresh:
- Latest applied migration: `0028_winrate_multiplier_contract.sql`.
- `sqlite_master`: 26 tables (24 application tables plus two internal/system tables) and 34 triggers.
- `owner_guard` table exists, but row count is 0; Owner users=0; active Admin=0.
- `admin_user_assignments` and `users.auth_epoch` are absent.
- Koin account, Koin ledger, Koin round, policy-version and policy-audit counts are all 0.
- Stake trigger currently permits 10,000–10,000,000 cents (100.00–100,000.00 Koin).
- The only trigger on `koin_policy_batches` is `koin_policy_batches_no_delete`; no INSERT/UPDATE retirement guards were found.
- Production D1 remains migration 0028. No DDL/DML or migration was run; every query was SELECT-only and `rows_written=0`.

Evidence: [G0-R708](evidence/run708-policy-resolver-ci-d1-live-20270102-0925.md).



## G0-R709 — production D1 schema and count refresh (2027-01-02T10:28+07:00)

- Cloudflare D1 metadata: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production, 24 application tables.
- D1 Studio `sqlite_master`: 26 total SQLite tables including `_cf_KV` and `sqlite_sequence`; 34 triggers.
- Latest `d1_migrations` row: id 28, `0028_winrate_multiplier_contract.sql`.
- Owner=0; owner_guard=0; active Admin=0; Koin accounts=0; Koin ledger=0; Koin rounds=0; policy versions=0; policy audit=0; policy batches=0.
- Schema confirms legacy deposit/exchange/withdrawal/wallet tables; `koin_rounds.symbol` CHECK retains six legacy `.vxc` symbols; `koin_policy_versions` and `koin_rounds` CHECK constraints still permit BATCH_QUOTA; `koin_policy_batches` has only a no-delete trigger.
- Stake trigger ceiling is 10,000,000 cents = 100,000.00 Koin, not the active 50,000.00 maximum.
- D1 Studio SELECT metadata: `rows_written=0`. No DDL/DML, migration, provisioning, or restore.

Evidence: [G0-R709](evidence/run709-exact-head-ci-d1-worker-20270102-1028.md).


## G0-R710 — fresh Cloudflare production SELECT inventory (2027-01-02T11:29+07:00)

- `d1_migrations`: 28 rows; latest id 28, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- 24 application tables and 34 triggers.
- Role/status aggregate: admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11; Owner=0; owner_guard=0.
- `admin_user_assignments`, `koin_topup_orders`, and `users.auth_epoch` are absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`, `koin_admin_operations`, and `user_notifications` all have 0 rows.
- Legacy `wallets`, `ledger`, deposit, withdrawal and exchange tables remain present but each has 0 rows.
- Stake trigger permits 10,000–10,000,000 cents (100.00–100,000.00 Koin). `koin_rounds` CHECK still admits six legacy `.vxc` symbols and `BATCH_QUOTA`.
- All statements were SELECT-only; `rows_written=0`, `changed_db=false`. No migration or data mutation.
- Evidence: [G0-R710](evidence/run710-ci-pr176-contract-d1-20270102-1129.md).

## G0-R712 — fresh production D1 schema and source mismatch (2027-01-02T13:24+07:00)

- Direct production SELECT confirms migration 0028, 24 application tables and 34 triggers. Owner=0, owner_guard=0, active Admin=0; Koin accounts/ledger/rounds/policies/audit/batches/admin operations all 0 rows.
- `koin_rounds.symbol` CHECK still admits six legacy `.vxc` symbols, while current main `src/koin-engine.js` validates BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. The current application values cannot satisfy the production table symbol CHECK; source/schema parity is not proven.
- Production stake trigger allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), while current main input validation caps at 50,000.00 Koin. Migration 0032 is not applied.
- Production table CHECK constraints still allow BATCH_QUOTA in policy versions and rounds. Triggers reject new non-PROBABILITY policy/round inserts, but the schema retains legacy mode columns/constraints. PR #186 fail-closed resolver fix remains Draft/unmerged; its exact-head CI passes.
- SELECT-only metadata: `rows_written=0`; no DDL/DML/migration/restore. Evidence: [G0-R712](evidence/run712-live-worker-d1-ci-market-20270102-1324.md).


## G0-R713 — current production D1 schema and count refresh (2027-01-02T14:32+07:00)

- Latest applied migration: id 28, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- Fresh D1 Studio inventory returned 24 application tables. Owner=0, active Admin=0, owner_guard=0; Koin accounts/ledger/rounds/policy versions/policy audit/batch rows all 0.
- `admin_user_assignments`, `koin_topup_orders`, `users.auth_epoch`, and `sessions.auth_epoch` are absent.
- Schema DDL confirms `koin_policy_versions` and `koin_rounds` still admit `BATCH_QUOTA`; `koin_rounds.symbol` still allows six legacy `.vxc` symbols.
- `koin_round_validate_stake_bounds` still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin). The approved 50,000.00 cap is not live.
- `koin_accounts` uses integer `available_cents` and `reserved_cents`; `koin_ledger` stores integer-cent deltas and after-balances with per-user idempotency uniqueness. Actual production rows remain zero, so no live balance/settlement behavior can be inferred from data.
- All D1 Studio queries were SELECT-only; `rowsWritten=0`. No DDL, DML, migration, restore, or provisioning.
- Evidence: [G0-R713](evidence/run713-live-worker-d1-pr176-qa-recheck-20270102-1433.md).

## G0-R714 — direct production D1 schema and trigger refresh (2027-01-02T15:28+07:00)

Cloudflare D1 Studio/API SELECT/PRAGMA recheck confirms database UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 24 application tables, 34 triggers, and latest applied migration ID 28 / `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11). Koin tables exist but are empty: accounts=0, ledger=0, rounds=0, policy versions=0, policy audit=0, batches=0. Owner=0, owner_guard=0; aggregate roles: Admin/CLOSED=1, user/ACTIVE=5, user/CLOSED=11. `admin_user_assignments`, `users.auth_epoch`, and `sessions.auth_epoch` remain absent.

Actual production trigger definitions: `koin_policy_config_only_winrate` rejects new non-PROBABILITY GLOBAL inserts and Per User batch fields; `koin_round_probability_only` rejects new BATCH_QUOTA rounds, batch linkage, and client payout fields. However `koin_policy_batches` still has only a no-delete trigger, so legacy batch-table INSERT/UPDATE retirement guards are not live. `koin_round_validate_stake_bounds` still allows 10,000,000 cents = 100,000.00 Koin, above the approved 50,000.00 cap. `koin_rounds` retains six legacy .vxc symbols and batch columns/checks. Settlement trigger bounds are 85–95 profit and 18,500–19,500 total multiplier bp, matching the 19-Dec BOS correction; `payout_factor_bp` must be NULL on new rounds. `koin_policy_control.is_paused=0`.

Every D1 SELECT/PRAGMA result reported `rows_written=0`, `changed_db=false`, `changes=0`. No DDL/DML/migration was issued. Full evidence: [G0-R714](evidence/run714-live-d1-worker-source-public-parity-20270102-1528.md).

## G0-R714G — Worker/D1 stake parity check

Live `GET /api/config` from both hosts reports `maximumPerRound=50000` and `minimumPerRound=100`. Production D1 `koin_round_validate_stake_bounds` still allows 10,000,000 cents = 100,000.00 Koin. Worker and D1 stake caps therefore differ by 2×. Production D1 remains migration 0028; no DML/DDL was issued. Evidence: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53273539790 and [G0-R714](evidence/run714-live-d1-worker-source-public-parity-20270102-1528.md).


## G0-R718 — fresh production D1 ledger and trigger evidence (2027-01-02T17:32+07:00)

Direct Cloudflare D1 Studio/API SELECT recheck confirms 24 application tables, 34 triggers, and latest applied migration id 28 / `0028_winrate_multiplier_contract.sql`. Owner=0, owner_guard=0, active Admin=0. Koin accounts, Koin ledger, Koin rounds, policy versions and policy audit rows are all zero. `admin_user_assignments` is absent; current `users` and `sessions` table definitions contain no `auth_epoch`.

Actual trigger review confirms:
- `koin_round_validate_stake_bounds` still permits 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin, while the active product maximum is 50,000.00.
- `koin_round_probability_only` rejects new BATCH_QUOTA rounds and client-supplied payout fields. The table CHECK still retains legacy BATCH_QUOTA columns/values and six legacy `.vxc` symbols.
- `koin_policy_batches` has only `koin_policy_batches_no_delete`; there is no INSERT/UPDATE retirement trigger in production. This remains a database-level archive-write gap even though new round inserts reject BATCH_QUOTA.
- Settlement validation enforces profit 85–95 and total multiplier 18,500–19,500 bp; `payout_factor_bp` must be NULL. Ledger update/delete guards remain present.

All SELECTs report `rows_written=0`, `changed_db=false`, `changes=0`. No production DDL/DML/migration/restore occurred. Evidence: [G0-R718](evidence/run718-exact-head-d1-provider-recheck-20270102.md).


## G0-R719 — fresh production D1 schema and trigger recheck (2027-01-02T17:56:38+07:00)

Direct Cloudflare D1 SELECT/PRAGMA confirms latest migration 0028_winrate_multiplier_contract.sql, 24 application tables and 34 triggers. owner_guard exists with 0 rows; Owner=0; Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11. admin_user_assignments, users.auth_epoch and sessions.auth_epoch are absent. Koin accounts, admin operations, ledger, rounds, policy versions, policy audit and policy batches each contain 0 rows. The stake trigger still allows 100,000.00 Koin. The policy batch table has only a no-delete trigger; no INSERT/UPDATE retirement guards are live. All D1 query metadata: rows_written=0, changed_db=false, changes=0. No DDL/DML/migration/restore. Evidence: [G0-R719](evidence/run719-mainline-authority-sync-and-live-readonly-recheck-20270102.md).



## G0-R723 — current production D1 read-only inventory (2027-01-02T21:28:40+07:00)

- Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, Worker binding `DB`; latest migration `0028_winrate_multiplier_contract.sql`.
- 25 tables total including `_cf_KV` (24 excluding `_cf_KV`); 34 triggers.
- Aggregate user counts: Admin/CLOSED=1, Admin/ACTIVE=0, user/ACTIVE=5, user/CLOSED=11; Owner=0. `owner_guard` table exists, rows=0; assignment and auth_epoch tables absent.
- `koin_accounts`=0, `koin_ledger`=0, `koin_rounds`=0, `koin_policy_versions`=0, `koin_policy_audit`=0, `koin_policy_batches`=0, `koin_admin_operations`=0; `koin_policy_control`=1 with `is_paused=0`.
- `koin_round_validate_stake_bounds` still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), exceeding the active 50,000.00 cap.
- Production `koin_policy_batches` only has `koin_policy_batches_no_delete`; candidate migration 0040's insert/update/delete retirement guards are not live. Production round trigger separately rejects non-PROBABILITY and batch-linked rounds.
- Latest D1 SELECT metadata: `rows_written=0`, `changed_db=false`. No DML/DDL/migration/export/restore.


## G0-R724 — current production D1 inventory and stake guard

Direct Cloudflare D1 SELECT recheck at 2027-01-02 22:28 WIB:

- Latest applied migration is `0028_winrate_multiplier_contract.sql` (28 applied migrations).
- `sqlite_master` contains 26 table entries: `_cf_KV`, `sqlite_sequence`, and `d1_migrations` are included in that raw count; 34 triggers are present.
- `owner_guard` exists with 0 rows; Owner=0; active Admin=0. `admin_user_assignments` is absent; `auth_epoch` is absent from the inspected schema.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, and `koin_policy_versions` each have 0 rows. The production Top Up order table is absent.
- `koin_round_validate_stake_bounds` still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the active 50,000.00 maximum.
- Query was SELECT-only; `rows_written=0`. No DDL/DML/migration/export/restore was performed. Evidence: [G0-R724](evidence/run724-pr176-ci-ui-pr170-nav-fix-d1-recheck-20270102-2228.md).


## G0-R725 — actual production D1 schema and row recheck (2027-01-02T23:28:10+07:00)

- `d1_migrations` contains 28 applied migrations; latest is ID 28, `0028_winrate_multiplier_contract.sql`. No migration after 0028 is present.
- Direct read-only `sqlite_master` enumeration: 24 application tables, 34 triggers and 31 explicit indexes. Cloudflare database-list metadata reported `num_tables=0`, inconsistent with direct SQL; direct SQLite enumeration is the evidence used for the schema count.
- Role/status aggregate: Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11; Owner=0. `owner_guard`=0.
- `admin_user_assignments` absent; `users.auth_epoch` absent; `sessions.auth_epoch` absent.
- Koin table counts: `koin_accounts`=0; `koin_admin_operations`=0; `koin_ledger`=0; `koin_rounds`=0; `koin_policy_versions`=0; `koin_policy_audit`=0; `koin_policy_batches`=0. Legacy `wallets`=0 and `ledger`=0; `deposit_requests`=0.
- Production schema still permits `BATCH_QUOTA` in the CHECK constraints for `koin_policy_versions` and `koin_rounds`; `koin_policy_batches` remains. Existing policy/round insert triggers reject non-PROBABILITY writes, but the batch table has only a no-delete trigger; migration 0040 INSERT/UPDATE retirement guards are not live.
- `koin_round_validate_stake_bounds` still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), above the approved 50,000.00 maximum. Settlement trigger bounds remain profit 85–95 and total multiplier 18,500–19,500 bp.
- Every successful D1 query was SELECT-only with `rows_written=0` and `changed_db=false`. An oversized UNION count was rejected by SQLite as too many compound SELECT terms; separate SELECT COUNT queries succeeded.
- Evidence: `evidence/run725-owner-qa-production-d1-recheck-20270102-2328.md`.
