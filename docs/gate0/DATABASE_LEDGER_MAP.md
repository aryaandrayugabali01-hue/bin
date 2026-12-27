# Database and Ledger Map — BINER v1.1 Gate 0

**Database:** Cloudflare D1 `biner-db`  
**UUID:** `25ca82bc-ff0a-48ef-8a53-71cfa9832485`  
**Applied production migration:** 0028  
**Inspection mode:** SELECT/PRAGMA only; `rows_written=0`; `changed_db=false`.

## 1. Production migration and table state

The production database contains 24 tables. Applied migration history ends at `0028_winrate_multiplier_contract.sql`. The repository main contains migrations 0031, 0032, and 0033, but they are not live. PR #161 proposes 0035, 0039, and 0040 on a QA branch.

Production has:
- 12 user records: 1 Admin and 11 Member.
- 0 Owner and 0 `owner_guard` rows.
- No `users.auth_epoch` or `sessions.auth_epoch` columns.
- No `admin_user_assignments` table.
- 0 Koin accounts, ledger rows, rounds, policy versions, or Koin admin operations.
- 18 legacy `wallets` rows; legacy `ledger`, deposits, withdrawals, exchange trades, notifications, and idempotency rows are 0.

## 2. Actual Koin schema

### `koin_accounts`

| Column | Type | Meaning |
|---|---|---|
| `user_id` | TEXT PK | Member account key |
| `available_cents` | INTEGER NOT NULL DEFAULT 0 | Available Koin in integer hundredths |
| `reserved_cents` | INTEGER NOT NULL DEFAULT 0 | Koin reserved for active rounds |
| `created_at`, `updated_at` | TEXT | Timestamps |

This is a materialized balance table. Source `accountSummary()` reads `koin_accounts`; it does not compute the balance by summing ledger rows.

### `koin_ledger`

Contains `id`, `user_id`, `event_type`, `delta_available_cents`, `delta_reserved_cents`, post-event available/reserved balances, reference type/ID, actor, idempotency key, note, and timestamp. Triggers reject UPDATE and DELETE. It is an immutable event/audit record.

### `koin_rounds`

Contains round/user IDs, symbol, direction, stake cents, duration, technical status, planned/terminal outcome, policy scope and versions, effective winrate, legacy batch columns, policy timestamps/target/snapshot, legacy `payout_factor_bp`, win amount, total payout, idempotency key, start/end/settled timestamps, `win_profit_percent`, and `total_multiplier_bp`.

### `koin_policy_versions`

Contains scope, target user, version, target winrate basis points, distribution mode, legacy batch size, enabled flag, effective/expiry time, reason, actor, request ID, and creation time. Production row count is 0.

### Other policy/owner tables

- `koin_policy_control`: singleton global pause control.
- `koin_policy_audit`: immutable policy audit history.
- `koin_policy_batches`: legacy table still present in migration 0028.
- `owner_guard`: singleton Owner guard table, currently empty.
- `admin_user_assignments`: absent in production.

## 3. Production trigger findings

- `koin_round_validate_reservation`: rejects a new round unless the account has enough available Koin.
- `koin_round_reserve_stake`: after round insert, decreases available and increases reserved; appends `ROUND_RESERVED` ledger event.
- `koin_round_validate_settlement`: permits only RUNNING → SETTLED, checks immutable round/policy fields, planned outcome, due time, reserved balance, and win/loss payout arithmetic.
- `koin_round_apply_settlement`: on the terminal transition, releases reserved stake; MENANG credits total payout, KALAH credits zero; appends one settlement ledger event.
- `koin_ledger_no_update` / `koin_ledger_no_delete`: ledger is immutable.
- `koin_policy_versions_no_update` / `koin_policy_versions_no_delete`: policy versions are immutable.
- `koin_policy_config_only_winrate`: new policy rows are restricted to probability/winrate fields.
- `koin_round_probability_only`: new rounds must be PROBABILITY and cannot use batch IDs/positions.
- `koin_round_validate_stake_bounds`: current production maximum is 10,000,000 cents = 100,000.00 Koin.

## 4. Accounting semantics

- Unit: integer hundredths of Koin; no Rupiah/IDR value or exchange rate.
- Reservation: a new round debits available cents and moves the same amount into reserved cents; total available + reserved is unchanged at reservation.
- MENANG settlement: reserved stake is released and total payout (stake + profit) is credited to available. Net effect versus pre-round available is the profit component.
- KALAH settlement: reserved stake is released with no available credit; the full stake is consumed.
- Payout arithmetic in migration 0028 uses integer ceiling to one cent. The current authority sets profit component `r=0.85–0.95` inclusive in 0.01 steps, `N=M×r`, `H=M+N`, total return 1.85x–1.95x including stake.
- Idempotency is enforced by round request keys and unique constraints; terminal transition only settles a RUNNING round.
- Scheduled settlement is invoked by the Worker cron and also by Member read endpoints. Restart/reconnect recovery must be confirmed with QA tests.

## 5. Migration parity blockers

- Migration 0031 Global 50.00% seed: not applied; no production policy row exists.
- Migration 0032 maximum stake 50,000.00 Koin: not applied; production trigger still allows 100,000.00.
- Migration 0033 batch-write retirement: not applied; API source returns 410 for batch endpoint, but legacy `koin_policy_batches` table has not received the 0033 write-block triggers.
- Migration 0035 auth generation and 0039 Admin–Member assignment: absent from production.
- No production Koin balances or rounds exist to reconcile.

**Safety:** no DML, DDL, migration, account provisioning, or ledger mutation was performed.


## Run 463 production D1 read-only recheck — 2026-12-24T06:22:16+07:00

D1 Studio was used for read-only migration, schema and non-PII count checks.
- Applied migration history ends at ID 28, `0028_winrate_multiplier_contract.sql`.
- `users` has no `auth_epoch` column.
- `sessions` has no `auth_epoch` column.
- `admin_user_assignments` does not exist; the read-only probe returned `no such table`.
- Users by role/status: 1 ACTIVE Admin and 11 ACTIVE Members; Owner count 0; owner_guard rows 0.
- Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy audit 0; archived batch rows 0.
- Legacy wallets 18; legacy deposit requests 0; legacy withdrawal requests 0; legacy legacy-ledger rows 0.
- The database currently exposes 24 application tables; the Koin tables exist structurally, but runtime account/round/policy data is empty.

All successful D1 queries were SELECT or reporting PRAGMA only. D1 Studio query metadata reported `rows_written=0`; `changed_db=false`. No migration, DDL, DML, user provisioning, balance, ledger, round or settlement mutation occurred.

## Run 464 production D1 recheck — 2026-12-24T07:35:21+07:00

Live D1 `biner-db` metadata confirms the production database UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 442,368 bytes, and 24 application tables. Latest applied migration is `0028_winrate_multiplier_contract.sql`.

Schema inventory includes `users`, `sessions`, `owner_guard`, `wallets`, legacy `ledger`, `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_control`, `koin_policy_batches`, `koin_admin_operations`, and other legacy application tables.

Read-only counts:
- users: 1 active Admin and 11 active Members; 0 Owner.
- owner_guard rows: 0.
- `admin_user_assignments` table: absent.
- `koin_accounts`: 0 rows.
- `koin_ledger`: 0 rows.
- `koin_rounds`: 0 rows.
- `koin_policy_versions`: 0 rows.

`users` columns do not include `auth_epoch`; this is consistent with migration 0028. D1 query metadata reports `rows_written=0` and `changed_db=false` for all reads.

Source: Cloudflare D1 query endpoint and D1 Studio read-only snapshot, 2026-12-24T00:35Z.

## Run 464 restored-snapshot migration proof — PASS

Workflow #201 (`51475611177`) exported the production D1 snapshot read-only (64,393 bytes; SHA-256 `b803ad82b529062ee645fd6877a2a107135797433e449538099e0e732ecf75b5`), restored it to isolated local D1, then applied current main migrations through 0033.

Verified restored clone: SQLite integrity PASS; foreign-key check PASS; migration history PASS; Global Winrate seed 50.00% PASS; exactly one active Global policy; 12 user rows and one active privileged actor preserved; Koin accounts/ledger/rounds remain zero. No production DML or migration was executed.

Candidate migrations 0035/0039/0040 remain a separate rollback/restore acceptance item.


## Run 465 live production D1 snapshot — 2026-12-24T08:39:22.419+07:00

All statements below were SELECT or PRAGMA only against the existing biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

- Applied migration head: ID 28, 0028_winrate_multiplier_contract.sql, applied_at 2026-12-15 04:30:11; preceding latest rows include 0027, 0026, 0025 and 0024.
- User role/status aggregate: admin / ACTIVE = 1; user / ACTIVE = 11; Owner = 0.
- owner_guard rows = 0; admin_user_assignments table absent.
- users.auth_epoch absent; sessions.auth_epoch absent.
- koin_policy_control: singleton row 1 exists, is_paused=0; this does not create a Global policy version.
- koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0; rounds with batch_id = 0.
- koin_accounts=0; koin_ledger=0; koin_rounds=0; koin_admin_operations=0.
- Legacy wallets=18; legacy ledger=0; deposit requests=0; withdrawal requests=0; exchange trades=0; user notifications=0; idempotency requests=0.
- users schema still contains legacy account fields (email, display_name, password_hash, role, status, phone, bank/account fields, verification flag) but no auth_epoch. sessions contains token_hash, user_id, expires_at, created_at only. koin_accounts stores available_cents and reserved_cents as INTEGER columns, but no production account rows exist.
- Query metadata: rows_written=0, changed_db=false on every successful query. No production DDL/DML/migration was run.

Interpretation: production remains on the pre-auth-generation/pre-assignment schema and has no Owner or Koin ledger/account state. The main-branch restore rehearsal through migration 0033 does not prove production parity or PR #161 candidate rollback safety.


## Run 466 — production D1 read-only recheck — 2026-12-24T08:56:18+07:00

D1 binding `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, was queried with SELECT-only statements:

- Latest applied migration remains `0028_winrate_multiplier_contract.sql`, applied at `2026-12-15 04:30:11`. Migrations 0030, 0031, 0032 and 0033 are not applied in production.
- `users.auth_epoch` and `sessions.auth_epoch` are absent; `admin_user_assignments` is absent; the `owner_guard` table exists but has zero rows.
- Row counts: users 12; owner_guard 0; koin_accounts 0; koin_admin_operations 0; koin_ledger 0; koin_rounds 0; koin_policy_versions 0; koin_policy_audit 0.
- The live schema therefore has no Owner assignment/auth-generation layer and no Koin account, provisioning, ledger, round or policy rows. Existing tables do not prove the current main migration chain is deployed.
- Query metadata reported `rowsWritten=0`; `changed_db=false`. No DDL, DML, migration, provisioning or other production mutation was performed.

This live snapshot confirms the production-parity blocker; it does not authorize a migration or Worker deployment.


## Run 467 — live D1 schema, migration and trigger verification — 2026-12-24T09:27:57+07:00

Cloudflare D1 API was re-read against the existing production database using SELECT-only SQL.

Identity:
- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`.
- D1 metadata: production version, 24 tables, file size 442,368 bytes, read replication disabled, region APAC.
- Applied migration ledger contains exactly 28 entries, ending at `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11). Main contains 0029–0033, which are not applied in production.

Live row counts (aggregate only; no PII read):
- `users`: 12 (1 ACTIVE admin, 11 ACTIVE user); `sessions`: 11; `auth_identities`: 5.
- `owner_guard`: 0; `admin_user_assignments`: table absent; `users.auth_epoch` and `sessions.auth_epoch`: absent.
- `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: all 0 rows.
- `koin_policy_control`: one singleton row, `is_paused=0`; this is not a Global Winrate policy and does not seed 50.00%.
- Legacy `wallets`: 18; `ledger`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `user_notifications`, and `idempotency_requests`: 0 rows.
- `koin_topup_orders`: absent.

Production trigger evidence:
- `koin_policy_config_only_winrate` rejects non-PROBABILITY GLOBAL policy inserts and rejects mode/batch fields on PER_USER policy inserts.
- `koin_round_probability_only` rejects non-PROBABILITY round inserts and any batch ID/position. It also checks the immutable payout snapshot range of 18,500–19,500 bp.
- `koin_round_validate_stake_bounds` currently allows 10,000–10,000,000 cents (100.00–100,000.00 Koin). Main migration 0032 changes the upper bound to 5,000,000 cents (50,000.00 Koin); migration 0032 is not live.
- `koin_policy_batches` remains as a zero-row compatibility table. Main migration 0033 adds explicit INSERT/UPDATE retirement triggers; migration 0033 is not live. The deployed v89 source has a read-only legacy batch-list endpoint, while no batch-write path was found in its Koin engine.
- Reservation, settlement and immutability triggers are present: `koin_round_reserve_stake`, `koin_round_apply_settlement`, `koin_ledger_no_update`, `koin_ledger_no_delete`, `koin_policy_versions_no_update`, and `koin_policy_versions_no_delete`.
- The settlement trigger enforces the 85–95 profit-component range and 18,500–19,500 bp total return, separate from effective Admin Winrate. No production Koin rows exist to prove end-to-end settlement behavior.

Every successful D1 query returned `rows_written=0` and `changed_db=false`. No DDL, DML, migration, provisioning, balance, ledger, round, settlement or user mutation was performed.

## Run 468 — production D1 and Time Travel metadata recheck — 2026-12-24T10:23:06+07:00

Cloudflare D1 metadata for `biner-db` (UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`) returned:
- Storage version: `production`.
- File size: 442,368 bytes.
- Read replication: disabled.
- Current Time Travel bookmark endpoint: successful. The bookmark value is intentionally omitted from this audit artifact.
- Applied migration history: 28 rows, latest `0028_winrate_multiplier_contract.sql`.

Aggregate SELECT results:
- 1 ACTIVE Admin; 11 ACTIVE Members; 0 Owner; no `owner_guard` row.
- No `auth_epoch` column on users or sessions; no `admin_user_assignments` table.
- `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit` and `koin_policy_batches` all have 0 rows.
- Legacy `wallets` has 18 rows.

Every successful query returned `rows_written=0` and `changed_db=false`. No production DDL/DML, migration, balance or ledger mutation occurred.

Restore evidence:
- GitHub Actions run `51475611177` / #201 exported the production D1 snapshot read-only to ephemeral runner storage (64,393 bytes; SHA-256 `b803ad82b529062ee645fd6877a2a107135797433e449538099e0e732ecf75b5`).
- The snapshot was restored only into isolated local D1, current-main migrations were applied locally, and the restored clone verifier passed integrity, foreign-key, migration-history, Global 50% seed, 50,000 Koin cap and BATCH_QUOTA retirement checks. Current-main tests passed 422/422.
- The workflow removed the exported and restored SQL files from ephemeral runner storage after validation.
- This proves a current-main local restore rehearsal, not production restore execution and not the new 0035/0039 candidate migration rehearsal.

Cloudflare's current D1 documentation states Time Travel is available on production-storage D1, with retention of 7 days on Workers Free and 30 days on Workers Paid; restoring overwrites the database in place and returns a prior bookmark for undo. Account plan/retention tier is BELUM DIKETAHUI. No restore was attempted against production. Reference: https://developers.cloudflare.com/d1/reference/time-travel/ (last updated 2026-12-08).

Current D1 version is `production`, so the Time Travel endpoint is available. Restore/undo must still be rehearsed only on an isolated local/QA copy. Production migration head remains 0028; Gate 0 remains NO-GO.



### Run 469 — exact production schema and row-state recheck

Read-only D1 inspection on 2026-12-24T10:50+07:00 confirms:
- Latest applied migration: `0028_winrate_multiplier_contract.sql`.
- 24 application tables plus Cloudflare internal `_cf_KV`.
- `owner_guard` table exists but is empty; `admin_user_assignments` does not exist.
- `users` and `sessions` do not contain `auth_epoch`.
- Aggregate roles: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit` and `koin_policy_batches` each contain 0 rows.
- `koin_policy_control` and `system_control` each contain one singleton row.
- `koin_accounts` uses integer `available_cents` and `reserved_cents` materialized balance fields. The table has no production account rows.
- The active round insert trigger enforces PROBABILITY-only new rounds and validates the 0.85–0.95 profit component / 1.85x–1.95x total-return snapshot. The live stake-bound trigger is still 10,000–10,000,000 cents (100.00–100,000.00 Koin), so the approved 50,000.00 maximum is not live.

Direct Cloudflare D1 API aggregate SELECT metadata: `rows_written=0`, `changed_db=false`, `changes=0`. No user-level or PII rows were selected. No migration, DDL, DML, provisioning, ledger, balance, round or settlement mutation occurred.


### Run 469 supplement — pending migration parity

Current main's migration directory contains migrations 0029–0033, while production D1 is still at 0028. Therefore the following source contracts are not live in production:
- 0030 canonical Market Reference symbols: main migration expands the round-symbol CHECK to include BTC/USDT, ETH/USDT, XAU/USD and EUR/USD while retaining historical .vxc rows. Production 0028 still has only the six .vxc symbols in the round-symbol CHECK.
- 0031 initial Global 50.00% seed: not applied.
- 0032 50,000.00 Koin stake cap: not applied; live trigger still caps at 100,000.00 Koin.
- 0033 explicit BATCH_QUOTA write retirement: not applied. Production already blocks new BATCH_QUOTA policy versions and rounds through existing triggers, but the live `koin_policy_batches` table has only its no-delete trigger; insert/update retirement triggers are absent.
- Candidate PR #170 adds 0040 to strengthen batch write retirement and 0035/0039 for auth generation and Admin–Member assignment. None of those candidate migrations are live.

The 0030–0033 migration files were read from current main; the production facts above were confirmed from the live D1 schema and trigger inventory. No migration was executed against production.

## Run 471 — production D1 read-only confirmation — 2026-12-24T11:26:12+07:00

- `d1_migrations` schema is `(id, name, applied_at)`; latest applied row is migration 0028, `0028_winrate_multiplier_contract.sql`, at `2026-12-15 04:30:11` UTC.
- Current role counts: 1 ACTIVE `admin`, 11 ACTIVE `user`; no Owner. `owner_guard` row count 0. `users.auth_epoch` and `sessions.auth_epoch` are absent; no `admin_user_assignments` table.
- Current production Koin data rows: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`.
- Schema confirms integer-cent storage: `koin_accounts.available_cents/reserved_cents`; ledger deltas and after-balances are integer cents. Account and ledger rows are empty, so production balance-source reconciliation and actual Member provisioning semantics remain unproven.
- Production `koin_round_validate_stake_bounds` still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 100.00–50,000.00 Koin.
- Production policy trigger `koin_policy_config_only_winrate` rejects non-PROBABILITY GLOBAL policies and PER_USER batch fields. Round trigger `koin_round_probability_only` rejects non-PROBABILITY/batch rounds and requires the 1.85x–1.95x payout snapshot. However, the legacy `koin_policy_batches` table has only a no-delete trigger in production; the 0033/0040 full batch write-retirement path is not live. Direct legacy batch-table insert/update retirement is therefore not proven.
- Production settlement trigger requires terminal MENANG/KALAH, immutable policy snapshot, no client payout factor, and winning profit component 85–95 with total multiplier 18,500–19,500 bp. No live round/account rows exist to demonstrate runtime settlement or recovery.
- Read-only D1 query metadata for this run: `rows_written=0`; no production DDL/DML/migration was performed.

## Run 472 — production schema and ledger snapshot — 2026-12-24T12:34:21.709+07:00 (Asia/Jakarta; UTC 2026-12-24T05:34:21.709Z)

Read-only Cloudflare D1 inspection reconfirmed database biner-db (25ca82bc-ff0a-48ef-8a53-71cfa9832485) at migration 0028_winrate_multiplier_contract.sql; 24 application tables are present.

- users.auth_epoch: absent.
- sessions.auth_epoch: absent.
- admin_user_assignments: absent.
- owner_guard: present, 0 rows.
- koin_accounts, koin_ledger, koin_rounds, koin_policy_versions: present, each 0 rows.
- koin_policy_batches: present, 0 rows; only the no-delete trigger exists. Insert/update retirement triggers from the approved retirement migration are absent.
- Legacy wallets: 18 rows.
- Live koin_round_validate_stake_bounds trigger accepts 100,000.00 Koin maximum (stake_cents <= 10,000,000), not the approved 50,000.00 Koin cap.
- Applied migrations 0031, 0032, 0033, 0035, 0039 and 0040 are absent from d1_migrations.
- koin_policy_control contains one row with is_paused=0; no policy-version or round data exists.

All statements were SELECT/metadata reads. Cloudflare query metadata reports rows_written=0; changed_db=false. No DDL, DML, migration, provisioning or restore was run against production. Balance source/ledger reconciliation for actual Member Koin remains BELUM DIKETAHUI because production Koin accounts and ledger are empty; legacy wallet rows are not treated as Koin balance evidence.



## Run 473 — direct production D1 schema and trigger verification — 2026-12-24T13:27:59+07:00

Cloudflare D1 API and D1 Studio were re-run read-only against `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

- Applied migration head remains 0028, `0028_winrate_multiplier_contract.sql`, applied at `2026-12-15 04:30:11`.
- D1 Studio lists 24 application tables. `sqlite_master` returns 26 table entries when the internal `_cf_KV` and `sqlite_sequence` tables are included; the Cloudflare list metadata field `num_tables=0` is not used as the schema count.
- `users` and `sessions` both lack `auth_epoch`; `admin_user_assignments` is absent; `owner_guard` exists with 0 rows.
- Production counts: `users` roles = 1 Admin and 11 Member; `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_batches=0`. The existing policy-control singleton remains present with `is_paused=0` per the preceding read-only check.
- The live `koin_round_validate_stake_bounds` trigger still accepts 10,000–10,000,000 cents (100.00–100,000.00 Koin); the 50,000.00 Koin maximum is not live.
- `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policy configuration and batch fields on Per User policy. `koin_round_probability_only` rejects non-PROBABILITY/batch-linked rounds and requires the payout snapshot bounds 18,500–19,500 bp.
- `koin_policy_batches` still has only a no-delete trigger; no insert/update retirement triggers are present in production. The table is empty, but full write retirement is not proven.
- The settlement trigger validates winning profit component 85–95 and total multiplier 18,500–19,500 bp, consistent with the BOS 19 December correction when interpreted as 0.85–0.95 profit component. No live rounds exist to demonstrate runtime settlement/recovery.

The direct Cloudflare queries reported `rows_written=0`, `changed_db=false`, `changes=0`. No production DDL/DML, migration, provisioning, balance, ledger, round, policy or settlement mutation occurred. Actual Member balance-source reconciliation remains BELUM DIKETAHUI because Koin accounts and ledger are empty.

## Run 474 — fresh production D1 schema and trigger recheck

- Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables; migration ledger has 28 rows and latest is `0028_winrate_multiplier_contract.sql` applied `2026-12-15 04:30:11`.
- Non-PII counts: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner, 0 `owner_guard`, 0 Koin accounts, 0 Koin ledger, 0 Koin rounds, 0 policy versions, 0 policy batches, 18 legacy wallet rows; `admin_user_assignments` absent.
- Production `koin_round_validate_stake_bounds` still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 100.00–50,000.00 range.
- `koin_policy_batches_no_delete` exists, but no `koin_policy_batches` INSERT/UPDATE retirement trigger exists in production. Migration 0040's retirement guards are not live.
- Settlement trigger validates only planned MENANG/KALAH, RUNNING→SETTLED, immutable snapshot, `payout_factor_bp IS NULL`, profit component 85–95 and total multiplier 18,500–19,500 bp. Reserve and settlement triggers write ledger events atomically on accepted round lifecycle; no production round or ledger rows exist to prove live settlement/recovery.
- All queries were SELECT-only; `rows_written=0`; no production DB change. Exact-head restore evidence is recorded in the Run 474 evidence file.

## Run 475 — live D1 schema confirmation — 2026-12-24T15:27:52+07:00

Fresh Cloudflare D1 SELECT-only queries reconfirmed exactly 28 applied migrations, ending at `0028_winrate_multiplier_contract.sql`. Aggregate role/status: 1 ACTIVE Admin and 11 ACTIVE Members; no Owner. Counts: `owner_guard` 0; Koin accounts/admin operations/ledger/rounds/policy versions/policy audit/batch rows all 0; `admin_user_assignments` is absent. `users.auth_epoch` and `sessions.auth_epoch` are absent.

The live `sqlite_master` DDL confirms that the production-0028 schema still contains `koin_policy_batches`, and both policy and round `distribution_mode` constraints still permit `BATCH_QUOTA`; round batch columns remain. This is a migration-parity blocker against the 15 December retirement amendment. It does not establish that current-main API/source writes use the retired mode.

All successful reads reported `rows_written=0` and `changed_db=false`. Full evidence: [Run 475 evidence](evidence/run475-production-d1-ci-recheck-20261224.md).


## Run 476 — fresh production D1 read-only counts — 2026-12-24T16:31:09+07:00

- Re-read table inventory: 24 tables; no `admin_user_assignments` table.
- Re-read `d1_migrations`: 28 rows, latest `0028_winrate_multiplier_contract.sql`.
- Aggregate role/status: 1 ACTIVE Admin, 11 ACTIVE Members, no Owner row.
- Counts: `owner_guard=0`, `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`.
- Every query was SELECT-only with `rows_written=0`; database unchanged.
- Evidence was gathered from production D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; no schema/data mutation occurred.


## Run 476 — actual production Koin trigger and ledger semantics

Cloudflare D1 read-only query against `sqlite_master` returned 13 triggers on `koin_accounts`, `koin_admin_operations`, `koin_ledger`, and `koin_rounds`. No write statement was executed.

### Verified production behavior

- `koin_round_validate_stake_bounds`: accepts `stake_cents` from 10,000 to 10,000,000 cents. With 100 cents per Koin, this is **100.00–100,000.00 Koin**. The current locked cap is 50,000.00 Koin; production therefore has a cap mismatch until migration 0032 is applied.
- `koin_round_probability_only`: rejects any new round whose distribution mode is not `PROBABILITY`, or whose `batch_id`/`batch_position` is non-null. It also requires payout fields to be unset on initial insert and validates the immutable 1.85x–1.95x payout snapshot. This is a production enforcement point for the BOS retirement of BATCH_QUOTA, even though historical batch columns/table remain.
- `koin_round_validate_reservation`: requires initial state RUNNING, no outcome/settled timestamp, and sufficient available balance.
- `koin_round_reserve_stake` (AFTER INSERT): moves stake from available to reserved and appends one `ROUND_RESERVED` ledger event with before/after balance snapshots.
- `koin_round_validate_settlement`: permits only RUNNING → SETTLED, requires the round to be due, validates the planned outcome and immutable policy snapshot, and rejects a settlement without sufficient reserved balance. MENANG validates profit percent 85–95 and the rounded total payout; KALAH requires zero payout.
- `koin_round_apply_settlement` (AFTER UPDATE): releases reserved stake; MENANG credits `total_payout_cents` once, KALAH credits zero; appends one corresponding settlement ledger event.
- `koin_admin_operation_validate_user` and `koin_admin_operation_apply`: provisioning is restricted to active Member accounts, updates the materialized account balance, and appends a PROVISION ledger event.
- `koin_ledger_no_update`, `koin_ledger_no_delete`, `koin_admin_operations_no_update`, `koin_admin_operations_no_delete`, and `koin_accounts_no_delete` enforce immutability/deletion protection.

### Accounting conclusion from source + deployed triggers

- The account summary is materialized in `koin_accounts` (`available_cents` + `reserved_cents`); `koin_ledger` stores immutable event history and post-event available/reserved balances. It is not a live aggregate of all ledger rows.
- Reservation is confirmed: accepted round INSERT moves available → reserved. Settlement is one conditional RUNNING → SETTLED UPDATE; its trigger applies the account and ledger effects. The source's conditional update and trigger guards prevent a second successful settlement of the same RUNNING round.
- Production tables and trigger definitions are present, but current row counts remain zero for accounts, ledger, rounds, policies and policy audit. This is schema/source evidence, not live settlement acceptance.
- Production stake cap remains 100,000.00 Koin; required cap is 50,000.00 Koin. **Gate 0 NO-GO** until production migration parity and live acceptance are proven.
- All D1 queries in this run were SELECT-only; `rows_written=0`, `changed_db=false`.


### Run 476 policy/batch trigger cross-check

A second read-only `sqlite_master` query returned:
- `koin_policy_config_only_winrate` rejects Global policy inserts unless `distribution_mode='PROBABILITY'` and `batch_size IS NULL`; Per User policy inserts require both distribution mode and batch size to be null.
- `koin_policy_versions_no_update` and `koin_policy_versions_no_delete` protect policy versions.
- `koin_policy_batches_no_delete` exists, but there is no production insert/update retirement trigger on `koin_policy_batches`. The table is still present and has 0 rows. Current-main API returns 410 for the legacy batch read route; historical v89 API behavior is separately documented.
- No trigger was returned for `koin_policy_control`.

The active policy/round triggers block BATCH_QUOTA policy/round use, but table-level batch immutability is incomplete in production. This is a schema parity/defense-in-depth gap; no DML was attempted.


## Run 477 — fresh schema and account-isolation read-only confirmation

A new Cloudflare D1 read-only snapshot reconfirmed migration 0028 as the live head. The 26-table inventory includes `koin_policy_batches`, `wallets` and legacy `ledger`; the assignment table `admin_user_assignments` is absent. `users` and `sessions` do not contain `auth_epoch`. Koin account, Admin operation, ledger, round, policy-version, policy-audit and historical batch row counts are all zero. The role aggregate is 1 ACTIVE Admin and 11 ACTIVE Members; `owner_guard` is empty.

All queries were SELECT/PRAGMA only, with `rows_written=0` and `changed_db=false`. This confirms the previously recorded production parity blockers; it is not live settlement or ledger reconciliation evidence. See [Run 477 evidence](evidence/run477-frontend-source-coverage-d1-public-recheck-20261224.md).


## Run 478 — direct production schema/trigger and legacy-row recheck — 2026-12-24T11:37:44.481Z (2026-12-24T18:37:44.481+07:00)

- 24 application tables; migration head 0028. Migrations 0029–0033 in main are not applied in production.
- owner_guard rows 0; admin_user_assignments absent; users.auth_epoch and sessions.auth_epoch absent.
- Koin accounts, ledger, rounds, policy versions, policy audit and batch rows all zero.
- Legacy wallets has 18 rows; legacy ledger, deposit_requests, withdrawal_requests and exchange_trades each zero. Only counts were read; no wallet amounts or personal data were selected.
- Stake trigger permits 10,000,000 cents (100,000.00 Koin); approved maximum is 5,000,000 cents; migration 0032 pending.
- koin_policy_batches_no_delete is the only batch-table write guard; insert/update retirement triggers absent; migration 0033 pending.
- Policy/round triggers enforce PROBABILITY and 1.85x–1.95x payout snapshot.
- koin_rounds.symbol still contains legacy .vxc symbols; migration 0030 pending. Global 50.00% seed 0031 pending.
- D1 SELECT-only; rows_written=0; changed_db=false.

Full evidence: [Run 478](evidence/run478-production-api-d1-public-http-20261224.md).


## Run 479 — fresh production schema/trigger verification — 2026-12-24T19:23:05+07:00

Cloudflare D1 Studio re-read the production schema with SELECT/PRAGMA only:

- Applied migration high-water mark: 0028 (0028_winrate_multiplier_contract.sql).
- Application table inventory: 24 tables. admin_user_assignments is absent.
- users columns do not include auth_epoch; sessions columns do not include auth_epoch.
- koin_rounds retains historical batch_id, batch_position, payout_factor_bp, win_profit_percent, and total_multiplier_bp columns. koin_policy_versions retains distribution_mode and batch_size; koin_policy_batches remains present.
- koin_round_validate_stake_bounds allows 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin. The approved maximum is 5,000,000 cents (50,000.00 Koin); migration 0032 is not live.
- koin_round_probability_only requires PROBABILITY and null batch IDs/positions for new rounds; koin_policy_config_only_winrate requires Global PROBABILITY with null batch_size and Per User with null distribution/batch fields.
- koin_policy_batches_no_delete is present. No INSERT or UPDATE retirement trigger exists on koin_policy_batches; migration 0033 is not live.
- Production row counts: owner_guard=0, koin_accounts=0, koin_ledger=0, koin_rounds=0, koin_policy_versions=0, koin_policy_batches=0. Aggregate user roles: 1 ACTIVE Admin, 11 ACTIVE Members, no Owner role row.

All production queries were read-only; every query reported rows_written=0. No migration, DDL, DML, provisioning or production state change occurred. The production stake cap, Owner/auth/assignment schema and batch-table retirement remain Gate 0 blockers.


## Run 480 — direct D1 schema, trigger and row-count recheck — 2026-12-24T20:22:08+07:00

- Migration high-water mark remains 0028; 24 application tables.
- `users.auth_epoch`, `sessions.auth_epoch` and `admin_user_assignments` remain absent. `owner_guard=0`; roles are 1 ACTIVE Admin and 11 ACTIVE Members.
- `koin_policy_control` has one unpaused row; policy versions, accounts, ledger, rounds, audit and batch rows are all zero. Legacy `wallets=18`.
- Stake validation still permits 100.00–100,000.00 Koin; approved maximum is 50,000.00 Koin.
- Batch table has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. Global policy and new-round triggers reject batch policy/round use, but table-level retirement remains incomplete.
- Every SELECT-only response returned `rows_written=0` and `changed_db=false`.
- Full SQL/source evidence: [Run 480](evidence/run480-d1-market-public-ci-recheck-20261224.md).


## Run 481 — production D1 schema and trigger recheck — 2026-12-24T21:30:30+07:00

Read-only D1 queries reconfirmed migration high-water mark `0028_winrate_multiplier_contract.sql`; `users.auth_epoch`, `sessions.auth_epoch`, and `admin_user_assignments` are absent. Production role counts remain 1 ACTIVE Admin and 11 ACTIVE Members; `owner_guard` is empty.

The deployed `koin_round_validate_stake_bounds` trigger still allows up to **10,000,000 cents = 100,000.00 Koin**, above the approved 5,000,000-cent / 50,000.00 Koin maximum. `koin_policy_batches` still has only a no-delete trigger; direct INSERT/UPDATE retirement guards are absent. Existing policy/round triggers enforce PROBABILITY on insert and the payout snapshot/85–95 profit component on settlement, but production has not received candidate migration 0032/0033/0040.

Koin account, ledger, round, policy-version and policy-audit counts remain zero; legacy wallets remain present from the prior full inventory. Every D1 query returned `rows_written=0`; no DDL/DML/migration ran and `changed_db=false`.

Candidate migrations 0032, 0033 and 0040 were inspected in PR #170 source only; none is live. Gate 0 remains NO-GO. Full evidence: [Run 481](evidence/run481-current-recheck-20261224.md).

## Run 482 — production D1 trigger and ledger recheck — 2026-12-24T22:26:49+07:00

The live D1 migration ledger ends at `0028_winrate_multiplier_contract.sql`. Read-only `sqlite_master` and aggregate SELECTs reconfirmed 24 application tables, no assignment table, and no auth_epoch columns.

- Stake trigger maximum remains 10,000,000 cents = 100,000.00 Koin; approved maximum is 5,000,000 cents = 50,000.00 Koin.
- The probability-only round insert trigger and Global/Per User policy insert guard are present.
- Batch table has only its no-delete trigger. Batch INSERT/UPDATE retirement triggers are absent, so the complete BATCH_QUOTA retirement is not live.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`, and `koin_admin_operations` each have zero rows. Policy control and system control each have one unpaused row.
- Settlement/reservation triggers exist, including immutable snapshot and 85–95 profit component / 1.85x–1.95x total-return checks. These schema constraints do not establish live round acceptance because there are no production Koin accounts or rounds.
- All D1 statements were SELECT-only; rows_written=0 and changed_db=false. No migration or mutation was run.

Full evidence: [Run 482](evidence/run482-live-readonly-20261224.md). Gate 0 remains NO-GO.


## Run 483 — direct production D1 schema/trigger recheck — 2026-12-24T23:29:40+07:00

Cloudflare D1 Studio was run against the existing `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` using SELECT-only statements.

- Table inventory: 24 application tables.
- Migration ledger: latest ID 28, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- `owner_guard` exists with 0 rows; `admin_user_assignments` is absent.
- `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Roles/status: 1 ACTIVE Admin and 11 ACTIVE Member users; no Owner.
- Koin accounts, ledger, rounds, policy versions and policy audit are all 0 rows.
- Live stake trigger allows 10,000–10,000,000 cents (100.00–100,000.00 Koin); approved 50,000.00 cap is not live.
- Batch table has only a no-delete trigger; INSERT and UPDATE retirement guards are absent.
- Probability-only round trigger and payout snapshot guard are present; the snapshot requires 18,500–19,500 bp total multiplier, separate from Admin Winrate.

All seven D1 steps were SELECT-only and reported `rowsWritten=0`; no production mutation. Full evidence: [Run 483](evidence/run483-library-live-d1-pr-recheck-20261224.md).


## Run 483 supplement — legacy rows and control-state inspection — 2026-12-24T23:29:40+07:00

Additional SELECT-only counts:

- Legacy `wallets`: 18 rows.
- Legacy `ledger`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`: 0 rows each.
- `system_control`: one singleton row, `is_paused=0`.
- `koin_policy_control`: one singleton row, `is_paused=0`, empty reason, no actor ID; updated `2026-12-15T02:12:53.627Z`.

Exact live trigger definitions re-read:

- `koin_round_validate_stake_bounds`: 10,000–10,000,000 cents.
- `koin_round_probability_only`: rejects non-PROBABILITY/batch fields and any client-supplied payout values; requires immutable snapshot `payout_rule.mode=RANDOM_PER_WIN`, `includes_stake=1`, min total multiplier 18,500 bp, max 19,500 bp.
- `koin_policy_config_only_winrate`: GLOBAL policy requires PROBABILITY and no batch size; PER_USER policy has no distribution mode and no batch size.
- `koin_policy_batches_no_delete`: only DELETE protection exists. INSERT/UPDATE guards are absent in production.

All additional reads were SELECT-only; rows written 0. No production state changed.


## Run 484 — Live source, Worker, D1, and Arena regression recheck (2026-12-25)

Production D1 recheck is SELECT-only. Latest migration is 0028 (2026-12-15 04:30:11). Koin tables exist but all have zero rows: accounts 0, Admin operations 0, ledger 0, policy versions 0, policy audit 0, policy batches 0, rounds 0. Role aggregates: 1 ACTIVE Admin, 11 ACTIVE User, 0 Owner; owner_guard 0; assignment table absent; Global pause is_paused=0.

Schema parity gaps: stake trigger maximum remains 10,000,000 cents (100,000.00 Koin); round symbol CHECK contains only legacy .vxc values; only koin_policy_batches_no_delete exists, with no INSERT/UPDATE retirement triggers. Main migrations 0030–0033 exist but are not applied to production. All query metadata reported rowsWritten=0.

## Run 485 — fresh production D1 schema and trigger snapshot

Read-only D1 Studio recheck on 2026-12-25T01:27:48+07:00 confirms the latest applied migration is `0028_winrate_multiplier_contract.sql` and the database still has 24 application tables. The `users` and `sessions` schemas have no `auth_epoch`; `admin_user_assignments` is absent. Owner count and `owner_guard` count are both zero.

Production Koin data counts are zero for `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches`. The `koin_policy_control` singleton exists and is unpaused.

Fresh trigger inspection confirms:
- `koin_accounts` has a no-delete trigger.
- `koin_ledger` rejects UPDATE and DELETE.
- `koin_policy_versions` rejects UPDATE and DELETE; insert policy is PROBABILITY-only with no batch size.
- `koin_rounds` rejects non-PROBABILITY/batch round inserts and client-supplied payout values; the immutable snapshot requires RANDOM_PER_WIN and total multiplier 18,500–19,500 bp.
- Reservation and settlement triggers move integer-cent balances and append ledger events.
- Settlement validation requires the immutable planned outcome, due time, and 85–95 profit component; loss has no payout and win total includes stake.
- `koin_round_validate_stake_bounds` remains 10,000–10,000,000 cents (100.00–100,000.00 Koin). The approved 50,000.00 maximum is not live.

All queries were SELECT/PRAGMA/schema reads with `rowsWritten=0`; `rows_written=0`, `changed_db=false`. No migration or mutation was run. Full evidence: [Run 485](evidence/run485-deployed-v89-api-owner-d1-pr171-20261225.md).


## Run 486 — production D1 table and migration parity recheck

Production D1 was re-read with SELECT/PRAGMA only. Latest applied migration remains 0028_winrate_multiplier_contract.sql (2026-12-15T04:30:11Z). The 24 application tables remain present alongside sqlite_sequence and _cf_KV. users has 12 records (1 active Admin, 11 User, 0 Owner); owner_guard has 0 rows. users.auth_epoch and sessions.auth_epoch are absent; admin_user_assignments is absent. Koin accounts, ledger, rounds, policy versions, policy audit and policy batches each have 0 rows.

The actual koin_rounds table CHECK still allows only the six legacy .vxc symbols; BTC/USDT, ETH/USDT, XAU/USD and EUR/USD are not accepted by the live schema. The live stake trigger remains 10,000–10,000,000 cents (100.00–100,000.00 Koin), while main migration 0032 changes the upper bound to 5,000,000 cents. Migration 0030 expands canonical symbol support; 0031 seeds Global 50.00%; 0032 applies the 50,000.00 cap; 0033 adds batch INSERT/UPDATE retirement triggers. All remain unapplied because production is at 0028. Migration 0029 is a no-op SELECT 1.

The live koin_policy_batches table has only the no-delete trigger. No INSERT or UPDATE trigger exists. The live koin_policy_config_only_winrate trigger rejects BATCH_QUOTA policy inserts, and koin_round_probability_only rejects batch round inserts, but direct batch-table writes are not yet blocked at the D1 layer. Main migration 0033_retire_batch_policy_writes.sql adds those guards and is not live.

All reads returned rows_written=0 and changed_db=false. No DDL, DML or migration was executed. Full schema and migration evidence: evidence/run486-api-external-consumers-live-d1-20261225.md.


## Run 492 — production D1 schema and trigger recheck

Read-only Cloudflare D1 SELECT/metadata evidence: migration head 0028; 24 application tables plus `_cf_KV`; 1 active Admin, 11 active Members, no Owner; `owner_guard` 0; `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent. `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit` and `koin_policy_batches` each contain 0 rows; legacy `wallets` contains 18; legacy `ledger`, deposit, withdrawal, exchange-trade and idempotency tables contain 0 rows. `rows_written=0`; `changed_db=false`.

Trigger/schema findings: `koin_round_validate_stake_bounds` still permits 100.00–100,000.00 Koin; `koin_rounds.symbol` CHECK retains six legacy `.vxc` values. `koin_round_probability_only` blocks new non-PROBABILITY rounds and batch references; `koin_policy_config_only_winrate` blocks new batch-mode policy inserts. `koin_policy_batches` has a no-delete trigger but no insert/update guard in the inspected trigger inventory. Batch columns and BATCH_QUOTA CHECK values remain in schema. Ledger and policy-version immutability triggers are present; round reserve/settlement triggers exist, but no production Koin rows exist to validate runtime behavior.

Current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` validates 100.00–50,000.00 Koin and accepts `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`. The live D1 trigger still allows 100,000.00 and its symbol CHECK is legacy; production/main schema parity is not established. Migrations 0031/0032 are not live.

Full evidence: [Run 492](evidence/run492-production-d1-market-public-20261225.md).

## Run 493 — production trigger-level verification (2026-12-25T09:27:14+07:00, Asia/Jakarta)

A fresh read-only D1 Studio query inspected all 34 production triggers. No DDL/DML was executed; the query returned rows_written=0.

- PROBABILITY-only enforcement is present at database trigger level: koin_policy_config_only_winrate rejects GLOBAL policy inserts unless distribution_mode is PROBABILITY and batch_size is NULL; PER_USER rejects any distribution_mode or batch_size.
- koin_round_probability_only rejects new rounds unless distribution_mode is PROBABILITY and batch_id/batch_position are NULL. It also rejects client-supplied payout fields and validates the immutable payout snapshot range at 18,500–19,500 basis points.
- koin_round_validate_settlement enforces the BOS profit component 85–95, total multiplier 18,500–19,500, ceiling arithmetic for the profit component, and total payout = stake + profit.
- Critical production mismatch remains: koin_round_validate_stake_bounds allows stake_cents up to 10,000,000 (100,000.00 Koin), twice the approved 50,000.00 maximum.
- koin_policy_batches has only a no-delete trigger; no INSERT/UPDATE retirement trigger is present. New policy and round triggers block BATCH_QUOTA use, but direct legacy batch-table writes are not independently blocked at D1 level.
- koin_admin_operation_validate_user checks only that the target is an ACTIVE role=user. It does not enforce an Admin–Member assignment. The admin_user_assignments table is absent, and owner_guard has zero rows.
- koin_admin_operation_apply would create/update a Koin account and append a PROVISION ledger event when an operation is inserted; production operation/account/ledger counts remain zero.
- Legacy deposit_requests, withdrawal_requests and exchange_trades tables plus their notification triggers remain in production. Whether their Worker/API routes are still reachable must be proven in the API inventory; schema presence alone does not prove endpoint reachability.

Production schema remains migration 0028. The above is evidence of database guard behavior, not permission to migrate or mutate production.
## Run 493 addendum — legacy finance tables versus API reachability

Production D1 retains deposit_requests, withdrawal_requests and exchange_trades tables plus historical notification triggers. Direct inspection of deployed Worker v89 source (commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f; src/index.js blob 10ba2752bc426e1678fba64361c849df13e9471e, lines 413–447) proves the corresponding legacy finance APIs are routed to HTTP 410 / LEGACY_FEATURE_DISABLED before auth/Koin dispatch. This is source evidence, not a fresh runtime status check; Browser Rendering API 429 prevented route-by-route HTTP confirmation. Tables are retained schema residue; no rows were changed.

## Run 494 production schema/trigger recheck

Read-only D1 Studio evidence for `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`:
- Latest applied migration is id 28, `0028_winrate_multiplier_contract.sql`.
- `auth_epoch`, `admin_user_assignments`, and `admin_member_assignments` are absent; `owner_guard` row count is 0.
- `koin_accounts`, `koin_ledger`, and `koin_rounds` row counts are 0; `wallets` has 18 legacy rows.
- Live `koin_round_validate_stake_bounds` allows up to 10,000,000 cents (100,000.00 Koin). Current-main migration `0032_koin_max_stake_50000.sql` changes this to 5,000,000 cents (50,000.00 Koin).
- Live `koin_policy_batches` has only `koin_policy_batches_no_delete`. Current-main migration `0033_retire_batch_policy_writes.sql` adds INSERT and UPDATE rejection triggers. These are not applied to production.
- Live `koin_round_probability_only` rejects non-PROBABILITY round inserts and batch IDs for new rounds, but the batch table itself remains writable because the 0033 insert/update guards are absent.
- All checks were SELECT-only; rows_written=0; changed_db=false.


## Run 495 production D1 schema recheck — 2026-12-25 11:28 WIB (Asia/Jakarta)

Fresh SELECT-only inspection against D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` confirms latest applied migration 0028. Aggregate user roles are 1 Admin and 11 Member; Owner role count is 0. `owner_guard` has 0 rows; `admin_user_assignments` is absent; `users.auth_epoch` and `sessions.auth_epoch` are absent. `koin_accounts`, `koin_ledger`, `koin_rounds`, and `koin_policy_versions` are empty; legacy `wallets` has 18 rows.

The live `koin_policy_batches` table has only its no-delete trigger, with no INSERT/UPDATE retirement guards. The live round insert trigger rejects non-PROBABILITY mode and batch fields, but the table definition still retains legacy BATCH_QUOTA fields. The live stake-bound trigger permits up to 10,000,000 cents (100,000.00 Koin), not the approved 50,000.00 cap. Migration 0032 cap and 0033 batch-table write guards are not applied in production.

All queries were SELECT/metadata reads only. Query metadata consistently reports `rows_written=0` and `changed_db=false`. No account, balance, ledger, round, policy, or schema data was changed.


## Run 496 candidate migration/source comparison — 2026-12-25 11:46 WIB (Asia/Jakarta)

Candidate branch migrations were inspected directly. 0031 inserts the Global 50.00% PROBABILITY seed only when an active Admin actor exists; 0032 changes the new-round maximum to 5,000,000 cents (50,000.00 Koin); 0033 blocks new batch policy INSERT/UPDATE; 0035 adds `users.auth_epoch` and `sessions.auth_epoch`; 0039 creates exclusive Admin–Member assignment and Koin/policy actor/target guards; 0040 keeps legacy batch-table rows readable while blocking batch-table INSERT/UPDATE/DELETE; blocks policy/round writes that use BATCH_QUOTA; and prevents updates to legacy BATCH_QUOTA policy rows. Production D1 remains at 0028 and therefore does not contain these changes. Candidate migrations passed the isolated production-snapshot restore rehearsal #419; no production migration was run.


## Run 497 — live D1 guard and BATCH_QUOTA retirement recheck

Production D1 remains at migration 0028. The actual live schema retains BATCH_QUOTA-compatible columns/check constraints in `koin_policy_versions`, `koin_rounds` and `koin_policy_batches`.

Live trigger inspection found:
- `koin_policy_versions`: PROBABILITY-only INSERT trigger; policy UPDATE and DELETE are immutable.
- `koin_rounds`: PROBABILITY-only INSERT trigger; settlement validation preserves immutable round policy fields.
- `koin_policy_batches`: only the no-delete trigger exists. Batch INSERT and UPDATE retirement guards are absent.
- Live stake-bound trigger upper limit is 10,000,000 cents (100,000.00 Koin); approved limit is 5,000,000 cents (50,000.00 Koin). Migration 0032 is not live.
- Migration 0040 candidate adds batch INSERT/UPDATE/DELETE retirement guards and policy/round update guards; it is not live.

Live counts: Owner 0; owner_guard 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; Koin policy versions 0. `admin_user_assignments` is absent. `users` and `sessions` lack `auth_epoch`. D1 query metadata: `rows_written=0`; only SELECT statements were issued. Full evidence: [Run 497](evidence/run497-owner-preflight-rollback-20261225.md).

## Run 498 — actual production schema recheck (2026-12-25T13:25:05+07:00 (Asia/Jakarta))

- Cloudflare D1 read-only `sqlite_master` query returned 60 objects: 24 application tables and 36 triggers.
- Applied migration high-water mark: `0028_winrate_multiplier_contract.sql`.
- Live counts: active Owner 0; `owner_guard` 0; `koin_accounts` 0; `koin_ledger` 0; `koin_rounds` 0; `koin_policy_versions` 0; `koin_policy_audit` 0; `koin_policy_batches` 0; legacy `wallets` 18.
- Query metadata: `rows_written=0`, `changed_db=false`, `changes=0`. No production row, schema or migration was changed.
- The production balance source and reservation/settlement behavior remain unproven by live records because Koin account, ledger and round tables are empty. Candidate/local tests do not replace live acceptance.


## Run 499 — fresh production D1 snapshot (read-only, 2026-12-25)

- Latest applied migration: 0028 `0028_winrate_multiplier_contract.sql`.
- Active roles: Owner 0, Admin 1, Member 11; `owner_guard` rows 0.
- `admin_user_assignments` table absent; `users.auth_epoch` column absent.
- Koin account/ledger/round/policy-version/policy-audit rows: 0/0/0/0/0.
- Legacy wallets 18; legacy ledger 0.
- Active `koin_round_validate_stake_bounds` trigger uses `NEW.stake_cents > 10000000`, i.e. 100,000.00 Koin. This remains above the approved 50,000.00 cap.
- Batch-table INSERT and UPDATE guard counts are both 0; the table is not yet write-retired at the database trigger layer.
- Cloudflare D1 query metadata: `rows_written=0`, `changed_db=false`, `changes=0`. No DDL/DML/migration was run.


## Run 499 — migration-source versus production parity

Current main contains:
- `0031_seed_global_winrate_50.sql` SHA `1b90497a6dbceb30b165dcfdbae07f0a4853d75d`: seeds 50.00% Global policy when absent and records Admin actor/audit.
- `0032_koin_max_stake_50000.sql` SHA `af3bfd614b092669232414fd8494529bc5fd0e62`: replaces stake trigger with minimum 10,000 cents and maximum 5,000,000 cents (50,000.00 Koin).
- `0033_retire_batch_policy_writes.sql` SHA `097ccc326ecb3ed96bf34c2af5071fc47ea4dac7`: blocks new batch policy/records via INSERT/UPDATE triggers.

Production D1 remains migration 0028; its current stake trigger still permits 10,000,000 cents and batch INSERT/UPDATE guard count is zero. The migration source is present on main but not applied in production. All production inspection remained SELECT-only.


## Run 499 — trigger-level lifecycle and migration parity

- Production D1 `koin_round_validate_reservation` and `koin_round_reserve_stake` validate/reserve Koin and write the reserve ledger on round INSERT.
- `koin_round_validate_settlement` validates due time, immutable snapshot, planned outcome and payout math. `koin_round_apply_settlement` handles RUNNING→SETTLED, updates account balances and writes the settlement ledger once. Ledger UPDATE/DELETE are blocked.
- `koin_round_probability_only` and `koin_policy_config_only_winrate` enforce PROBABILITY for new rounds and Global policy inserts. Policy versions are immutable.
- Current `koin_policy_batches` only has a no-delete trigger; INSERT/UPDATE remain possible until candidate migration 0040.
- Main migration 0030 (SHA `51fbf26192e2f14c321256c55307ba8fad6dff40`) changes symbol CHECK to the four canonical references while preserving legacy symbols. Production D1 is still 0028, so migration 0030 and subsequent parity are not live.
- Candidate restore #425 applied 0030, 0031, 0032, 0033, 0035, 0039, 0040 locally and passed integrity plus 480/480 tests.


## Run 501 — approved cap versus live trigger reconciliation (2026-12-25)

The approved product maximum for every new round is **50,000.00 Koin** (minimum 100.00), under the 15 December 2026 amendment retained by the 19 December clarification. Current-main server validation, Member Arena validation, public config and migration 0032 all implement this product contract.

A fresh read-only D1 query in Run 501 inspected the live `koin_round_validate_stake_bounds` trigger in `biner-db`. It still enforces `NEW.stake_cents > 10000000`, equal to 100,000.00 Koin. The most recent production migration head recorded in the audit is 0028; migration 0032 is therefore not live. This is the current production schema condition, not the approved product limit.

Migration 0032 drops and recreates the trigger with a 5,000,000-cent upper bound. An isolated SQLite replay verified the 50,000.00 boundary, rejection of 50,000.01, rejection below 100.00, and preservation of a historical 80,000.00 round. Migration 0026 remains immutable history and must stay in the migration chain; its old bound is superseded by 0032 after migration application.

**Status:** source/migration contract PASS; live production schema parity NO-GO until the authorized release path applies 0032 and verifies the deployed trigger. Run 501 made no production writes (`rows_written=0`).

## Run 502 — current production D1 schema and ledger recheck (2026-12-25T16:25:57+07:00)

All operations were SELECT/PRAGMA only. Each query returned `rows_written=0`, `changes=0`, and `changed_db=false`.

- Applied migration ledger has 28 rows; latest is `0028_winrate_multiplier_contract.sql`.
- Current object counts: 24 application tables, 34 triggers and 64 indexes. The raw table-object count is 26 including internal `_cf_KV` and `sqlite_sequence`. Run 498 previously reported 36 triggers; the current 34-trigger result is fresh but the historical count discrepancy remains **BELUM DIKETAHUI** pending reconciliation.
- Active role counts: 1 Admin, 11 `user` accounts, 0 Owner. `owner_guard` has 0 rows. `users.auth_epoch`, `sessions.auth_epoch`, and `admin_user_assignments` remain absent.
- Koin accounts, ledger, rounds, policy versions, policy audit and policy batches all contain 0 rows. Legacy `wallets` contains 18 rows.
- Live `koin_round_validate_stake_bounds` still has a 10,000-cent minimum and 10,000,000-cent maximum (100.00–100,000.00 Koin), so the approved 50,000.00 maximum is not live.
- The only trigger on `koin_policy_batches` is `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards from migration 0033 are not live. Migration 0033 remains unapplied.
- `koin_policy_config_only_winrate` enforces GLOBAL `PROBABILITY` with null batch size and PER_USER with null distribution mode/batch size. `koin_round_apply_settlement` is scoped to RUNNING→SETTLED and writes the terminal settlement ledger. No production Koin rows exist for live acceptance.
- Candidate restore run 51755731361 applied the candidate migrations only in isolated local D1 and passed integrity/foreign-key/Global-policy/cap/batch-retirement checks. This does not change the production snapshot.


## Run 503 — production D1 schema and ledger counts (2026-12-25T17:28:32+07:00)

Fresh read-only D1 queries reconfirm:
- Latest applied migration: `0028_winrate_multiplier_contract.sql`.
- 24 application tables, 34 application triggers, 31 named application indexes; raw SQLite count is 64 indexes and 26 tables when internal objects are included.
- 1 ACTIVE Admin, 11 ACTIVE Members, 0 ACTIVE Owners; `owner_guard` 0; `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent.
- Koin accounts, ledger, rounds, policy versions, policy audit and policy batches: 0 rows each. Legacy `wallets`: 18 rows. `koin_policy_control` and `system_control`: one row each.
- All SQL was SELECT-only; query metadata reported `rows_written=0`. No schema or data mutation occurred.
- The 31/64 index difference is a counting-scope difference: 31 excludes `sqlite_*` and `_cf_*` internal index names; 64 counts all SQLite indexes.


## Run 503 — Owner/session and batch-retirement migration dependency

Candidate source confirms the following production schema dependencies:
- `0035_auth_session_generation.sql`: adds `users.auth_epoch` and `sessions.auth_epoch`, required by Owner bootstrap and session-generation fencing.
- `0039_admin_user_assignments.sql`: creates exclusive Admin-to-Member assignment and validates policy/provisioning actor-target relationships.
- `0040_retire_batch_quota_write_paths.sql`: rejects new BATCH_QUOTA policy, round and batch writes; preserves old batch records as immutable archive.

Production D1 remains at 0028 and lacks the auth_epoch columns and assignment table; the Run 503 read-only schema check also confirms the Koin policy-batch retirement triggers are absent. These candidate migrations were not applied to production. No DML/DDL was run.

## Run 503 — production Koin ledger, settlement and policy trigger mapping

Fresh read-only D1 trigger/schema inspection confirms:
- koin_accounts uses integer available_cents/reserved_cents; deletion is blocked.
- koin_ledger has unique(user_id,idempotency_key), immutable update/delete triggers and event types PROVISION, ROUND_RESERVED, ROUND_SETTLED_WIN and ROUND_SETTLED_LOSS.
- koin_round_reserve_stake moves stake from available to reserved and inserts ROUND_RESERVED ledger event in the same trigger execution as round insert.
- koin_round_apply_settlement releases reserved stake, credits total_payout_cents only for MENANG, and inserts one settlement ledger event in the same trigger execution as the RUNNING→SETTLED update.
- koin_round_validate_settlement protects immutable identity/policy snapshot fields, requires outcome equal planned_outcome, settlement not before ends_at, sufficient reserved balance, MENANG payout component 85–95 and multiplier 18500–19500 with exact ceil-to-cent arithmetic; KALAH must have zero payout fields.
- koin_round_probability_only blocks new rounds with non-PROBABILITY distribution or non-null batch identifiers. koin_policy_config_only_winrate blocks new GLOBAL policy without PROBABILITY or with batch_size, and blocks Per User distribution/batch fields. Policy versions are immutable after insert.
- koin_policy_batches currently has only a no-delete trigger; it does not yet block direct INSERT/UPDATE. Migration 0040 adds these guards and legacy batch immutability. The current Worker has only GET /api/admin/koin/batches for archive listing; no POST batch route was found.
- koin_round_validate_stake_bounds in production 0028 allows up to 10,000,000 cents (100,000.00 Koin). Current main migration 0032 replaces it with 5,000,000 cents (50,000.00 Koin); not applied in production.
- Production account/round/ledger/policy row counts are zero; all inspection queries were SELECT-only and metadata rows_written=0.


## Run 506 — actual production schema and counts

Read-only D1 snapshot for `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest migration 0028:

- 25 tables including internal `_cf_KV` (24 application tables); 34 triggers.
- `owner_guard` table exists but has 0 rows; Owner users 0.
- `admin_user_assignments` absent; `users.auth_epoch` absent; `sessions.auth_epoch` absent.
- `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: 0 rows each. Legacy `wallets`: 18 rows.
- The only trigger matching batch is `koin_policy_batches_no_delete`; INSERT/UPDATE guards are absent. BATCH_QUOTA compatibility schema remains. Round/policy triggers constrain new policy/round use, but the archive table is not write-immutable.
- Stake-bound trigger still allows 100,000.00 Koin; migration 0032 cap is not live.
- Every query was SELECT/PRAGMA and returned `rows_written=0`, `changed_db=false`, `changes=0`.

No DDL, DML, migration, restore overwrite, or production data mutation occurred. Full query/source evidence: [Run 506](evidence/run506-api-dynamic-route-ownership-20261225.md).



## Run 507 — fresh production schema and row-count verification

Read-only D1 snapshot for biner-db at 2026-12-25T21:28:40+07:00:

- Latest applied migration remains 0028.
- users: 12 rows; sessions: 11; owner_guard: 0.
- users schema has 14 columns; no auth_epoch. admin_user_assignments table is absent.
- koin_accounts, koin_ledger, koin_rounds, koin_policy_versions, koin_policy_audit, koin_policy_batches, and koin_admin_operations: 0 rows each.
- The previous 34-trigger inventory remains applicable; only koin_policy_batches_no_delete guards the batch archive table. No INSERT/UPDATE retirement guard is present.
- Production stake trigger remains 100,000.00 Koin; current main code validates 50,000.00 Koin, but its migration is not live.
- Every D1 query was SELECT/PRAGMA only; rows_written=0, changed_db=false. No migration, DDL, DML, restore overwrite, or production mutation occurred.

Koin GET API settlement side effects are recorded in Run507 API inventory; they are relevant to balance/ledger reconciliation and will be traced separately in Run508.

## Run 510 — actual production D1 schema and trigger recheck (2026-12-26T00:31:51+07:00)

D1 biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485 was queried through SELECT/PRAGMA only. Migration history still ends at 0028.

- SQLite objects: 26 table objects (24 application tables plus internal tables), 34 triggers, 64 indexes.
- Users: 12 total; 1 ACTIVE admin and 11 ACTIVE user rows. Owner rows: 0. owner_guard rows: 0.
- users has 14 columns and no auth_epoch column. admin_user_assignments is absent.
- Legacy wallets: 18 rows; legacy ledger: 0 rows.
- koin_accounts, koin_admin_operations, koin_ledger, koin_rounds, koin_policy_versions, koin_policy_audit and koin_policy_batches: 0 rows each.
- koin_policy_control and system_control each have one control row; both is_paused values are 0.
- The 11 relevant triggers inspected across koin_rounds, koin_admin_operations and koin_policy_batches include koin_round_validate_stake_bounds with maximum 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000-cent cap. Migration 0032 is not live.
- koin_policy_batches has only koin_policy_batches_no_delete. No INSERT or UPDATE retirement guard exists in production. The koin_round_probability_only trigger blocks new rounds with a non-PROBABILITY mode or non-null batch identifiers, but the historical batch table itself is not write-immutable.
- koin_admin_operation_validate_user checks that the target is an ACTIVE Member; the production schema has no Admin–Member assignment table.
- Trigger definitions retain the atomic reserve/settlement model: round insert reserves stake and appends ROUND_RESERVED; RUNNING→SETTLED releases reserved stake and appends one terminal settlement event. These tables currently contain no production Koin records.

Query metadata for the table inventory, role aggregate, row counts, trigger definitions, users columns and control rows consistently reported rows_written=0, changed_db=false and changes=0. No DDL, DML, migration or restore overwrite was executed.

## Run 510B — session schema and rollback-snapshot confirmation

PRAGMA table_info(sessions) returned only token_hash, user_id, expires_at and created_at. The production sessions table has no auth_epoch column. A separate SELECT against sqlite_master confirmed admin_user_assignments is absent. All metadata remained rows_written=0 and changed_db=false.

The isolated snapshot restore rehearsal for PR #170 candidate head 0734662318b75f47d58800b142b5f516a66e8fc9 passed. It exported the production D1 snapshot read-only, verified the snapshot was exactly migration 0028, restored it into an isolated local D1, applied the candidate migrations and verified integrity/policy state. No production D1 restore or overwrite was attempted.


## Run 511 — fresh production D1 parity check (2026-12-26T01:36+07:00)

Read-only D1 recheck against `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`:
- Migration ledger: 28 rows; latest `0028_winrate_multiplier_contract.sql`.
- Users 12; ACTIVE Admin 1; Owner 0; owner_guard 0.
- `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent.
- Koin accounts, ledger, rounds, policy versions, policy audit and policy batches all 0.
- `koin_round_validate_stake_bounds` still permits 10,000,000 cents (100,000.00 Koin), so the 50,000.00 cap is not live.
- Direct D1 query metadata: `rows_written=0`, `changed_db=false`, `changes=0`.

No DDL/DML/migration/restore overwrite. Full evidence: `evidence/run511-public-baseline-telemetry-independent-review-20261226.md`.


## Run 515 — current production schema and trigger evidence (2026-12-26T05:37:51+07:00)

Fresh SELECT-only production recheck against D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` confirms migration 0028 is still latest.

- `koin_round_validate_stake_bounds` rejects below 10,000 cents and above 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000-cent (50,000.00 Koin) maximum. Migration 0032 is not applied.
- `koin_policy_batches` has only `koin_policy_batches_no_delete`; no INSERT or UPDATE retirement trigger is present. Migration 0033 and candidate migration 0040 are not live. `koin_round_probability_only` rejects non-PROBABILITY rounds and non-null batch IDs, but the batch table itself remains writable.
- `koin_round_apply_settlement`, `koin_round_reserve_stake`, `koin_round_validate_reservation` and `koin_round_validate_settlement` retain the reserve/settlement and ledger trigger model. Related production Koin tables currently contain no rows, so live settlement acceptance remains unproven.
- Production D1 remains 24 application tables, 12 users, 18 legacy wallet rows and zero Koin account/round/ledger/policy records. Control rows are unpaused.

The trigger query returned `rows_written=0`; no schema or data mutation occurred.



## Run 517 — production schema, ledger and trigger recheck (2026-12-26T07:30:42+07:00)

Production D1 `biner-db` was read with SELECT/PRAGMA only. Latest applied migration is `0028_winrate_multiplier_contract.sql` (28 applied migrations). Actual SQLite catalog contains 24 application tables; D1 list metadata reported `num_tables=0`, a discrepancy recorded without treating the metadata value as the live schema.

- Users: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner; 0 owner_guard rows.
- `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent.
- `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches`: 0 rows each.
- Legacy `wallets`: 18 rows; legacy `ledger`: 0; idempotency requests: 0; notifications: 0.
- `koin_policy_control` and `system_control` are unpaused.
- `koin_round_validate_stake_bounds` still allows 10,000,000 cents (100,000.00 Koin) maximum; 0032 is not applied.
- `koin_policy_batches_no_delete` is the only batch-table retirement trigger; INSERT/UPDATE remain unguarded. The new-round and policy-insert guards reject BATCH_QUOTA execution/configuration, but historical batch storage is not write-immutable until the missing retirement migrations are applied.
- Atomic reserve/settlement triggers and separate 85–95 profit / 1.85x–1.95x return validation are present. No production Koin rows exist, so live settlement/recovery acceptance remains BELUM DIKETAHUI.

D1 query metadata: `rows_written=0`, `changed_db=false`, `changes=0`. No DDL, DML, migration or restore overwrite was executed. Full evidence: `evidence/run517-production-d1-worker-recheck-20261226.md`.

## Run 520 — production D1 assignment parity recheck (2026-12-26T10:22+07:00 Asia/Jakarta)

Cloudflare D1 Studio read-only checks against `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` reconfirmed:
- Applied migration history ends at `0028_winrate_multiplier_contract.sql`; migrations 0031/0032 and candidate 0039 are not live.
- `owner_guard` exists; `admin_user_assignments` does not. Neither `users.auth_epoch` nor `sessions.auth_epoch` exists.
- Aggregate roles: 1 ACTIVE Admin, 11 ACTIVE Members; no Owner.
- `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit` and `koin_policy_batches` each contain zero rows.
- Every executed D1 Studio step was SELECT-only and reported `rowsWritten=0`. The separate Cloudflare D1 query metadata reported `rows_written=0` and `changed_db=false`.

PR #170's assignment migration 0039 is candidate-only. No DDL, DML, migration, restore, provisioning, or production data mutation was executed.


## Run 521 — fresh production D1 schema and product-parity SELECT

Cloudflare D1 query against `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`:

| Check | Observed production result |
|---|---|
| Latest applied migration | `0028_winrate_multiplier_contract.sql` |
| `users.auth_epoch` / `sessions.auth_epoch` | Both absent |
| `admin_user_assignments` | Table absent |
| `owner_guard` rows / Owner users | 0 / 0 |
| Active Admin / active Member | 1 / 11 |
| Koin accounts / Admin operations / ledger / rounds | 0 / 0 / 0 / 0 |
| Policy versions / audit / batches | 0 / 0 / 0 |
| Live maximum stake trigger | `stake_cents > 10000000` rejected; live maximum remains 100,000.00 Koin |
| Batch retirement triggers | Only `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards absent |

All query metadata: `rows_written=0`, `changed_db=false`, `changes=0`. This is a fresh read-only snapshot and confirms that migrations 0031/0032/0035/0039/0040 and their product/auth/assignment guards are not live. No DDL, DML, migration, restore or production data mutation was executed.

## Run 522 — live production D1 schema and trigger verification (2026-12-26T12:28:45+07:00 Asia/Jakarta)

Fresh Cloudflare D1 Studio read-only SELECTs against `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` verified the actual deployed schema, not the candidate schema.

- `d1_migrations` contains IDs 1–28 only; latest applied migration is 0028.
- `users.auth_epoch` and `sessions.auth_epoch` are absent; `admin_user_assignments` is absent.
- Roles remain 0 Owner, 1 ACTIVE Admin, 11 ACTIVE Members; `owner_guard` has 0 rows.
- Koin accounts, Admin operations, ledger, rounds, policy versions, policy audit and legacy batch rows are all 0.
- `koin_accounts` stores `available_cents` and `reserved_cents` as integer cents. `koin_ledger` has immutable UPDATE/DELETE triggers. These tables are present but empty; there is no production Koin balance to reconcile.
- `koin_rounds` still has the six legacy `.vxc` symbol CHECK, batch-related columns and schema values accepting `BATCH_QUOTA`. The current production trigger `koin_round_probability_only` rejects batch-mode new rounds and rejects client-supplied payout fields, but the batch table has only its no-delete trigger; INSERT/UPDATE retirement guards from the later migration are not live.
- The live stake-bound trigger rejects `stake_cents > 10000000`, so the production cap remains 100,000.00 Koin, not the approved 50,000.00 Koin.
- Reservation trigger moves available cents into reserved cents and appends a ROUND_RESERVED ledger event on round insert. Settlement trigger applies only on RUNNING→SETTLED and appends a single win/loss ledger event; these are schema capabilities, not live acceptance because production Koin tables are empty.

Evidence: D1 Studio table list (24 tables); applied migration SELECT (28 rows); `sqlite_master` table definitions (11 relevant tables); role/auth/Koin aggregate SELECT; `sqlite_master` trigger definitions (13 triggers). All statements were SELECT-only; `rows_written=0`, `changed_db=false`. No DDL/DML/migration or production mutation occurred.

**Gate 0 status:** NO-GO. Production schema and data remain below the approved product/auth contract.

## Run 524 — fresh production D1 schema and ledger recheck (2026-12-26T14:31:20+07:00 Asia/Jakarta)

Read-only D1 Studio checks against `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` confirm:

- Latest migration is ID 28, `0028_winrate_multiplier_contract.sql`.
- Schema inventory contains 24 application tables.
- Roles: 1 Admin, 11 Member, 0 Owner.
- `owner_guard` has 0 rows; `admin_user_assignments` table is absent; `auth_epoch` is absent from both `users` and `sessions`.
- `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_policy_audit`, `koin_policy_batches`, `koin_policy_versions`, and `koin_rounds` each have 0 rows.
- `koin_policy_control` has its singleton row with `is_paused=0`; there are no policy versions.
- `koin_round_validate_stake_bounds` still allows up to 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000 cents (50,000.00 Koin).
- `users` and `sessions` have no `auth_epoch` column.
- The live `koin_rounds` table CHECK still contains BATCH_QUOTA compatibility branches; the `koin_round_probability_only` BEFORE INSERT trigger rejects new non-PROBABILITY rows and any batch reference.
- `koin_policy_versions` table CHECK still contains BATCH_QUOTA; `koin_policy_config_only_winrate` BEFORE INSERT rejects new non-PROBABILITY Global policy rows.
- `koin_policy_batches` has only `koin_policy_batches_no_delete`; no INSERT/UPDATE retirement guards are present.
- The live round schema retains the profit component range 85–95 and total multiplier range 18,500–19,500 basis points. The `payout_factor_bp` field is forced NULL by round insertion/settlement guards.

Every production D1 statement in Run524 was SELECT-only; D1 Studio metadata reports `rowsWritten=0`. No D1 state changed.

## Run 525 — production D1 read-only parity refresh (2026-12-26T15:41:00+07:00)

Fresh Cloudflare D1 Studio SELECT/PRAGMA against `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`:
- `d1_migrations` ends at ID 28, `0028_winrate_multiplier_contract.sql`.
- Catalog confirms the 24 application tables. `owner_guard` exists with 0 rows; `admin_user_assignments` is absent.
- Aggregate users: 1 ACTIVE Admin, 11 ACTIVE Members; 0 Owner. `users.auth_epoch` and `sessions.auth_epoch` are absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds` and `koin_policy_versions` each contain 0 rows.
- `koin_rounds` retains BATCH_QUOTA compatibility in its table CHECK; the active probability-only insert trigger rejects new batch-mode rounds, but the batch table retirement is incomplete.
- The live stake trigger still permits 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000-cent cap.
- All steps were SELECT/PRAGMA only. D1 Studio reported rowsWritten=0; changed_db=false. No DDL, DML, migration, restore overwrite or production mutation.

## Run 526 — fresh production D1 schema and ledger snapshot (2026-12-26T16:02:47+07:00 Asia/Jakarta)

Read-only D1 Studio checks at 15:58:51.493+07 and 16:01:09.702+07 confirmed:
- Applied migrations end at ID 28, `0028_winrate_multiplier_contract.sql`.
- 24 application tables; roles: 1 ACTIVE Admin, 11 ACTIVE Members; Owner count 0; `owner_guard` count 0; `admin_user_assignments` table absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches` each contain 0 rows.
- `koin_policy_control` has its singleton row with `is_paused=0`.
- Live `koin_round_validate_stake_bounds` rejects `stake_cents > 10000000`; production maximum remains 100,000.00 Koin.
- `koin_policy_batches` has only `koin_policy_batches_no_delete`; no INSERT/UPDATE retirement guards are present.
- `koin_round_probability_only` is present and rejects non-PROBABILITY rounds or batch references. This does not complete physical/behavioral retirement of the historical batch table.
- Last Run 524 evidence still records `users.auth_epoch` and `sessions.auth_epoch` as absent; those columns were not re-read in Run 526.

All D1 Studio statements were SELECT-only and reported `rowsWritten=0`. The direct Cloudflare D1 query endpoint independently reported `rows_written=0`, `changed_db=false`, and `changes=0` for the fresh migration-head query. No DDL, DML, migration, restore overwrite or production mutation occurred.

**Gate 0: NO-GO.** Production schema/data remain below the approved 50,000 Koin cap, Owner/assignment and persisted-policy requirements. See `docs/gate0/evidence/run526-public-production-parity-20261226.md`.

## Run 526 — mainline migration availability versus production application

Current main source contains the approved follow-up migrations:
- `migrations/0031_seed_global_winrate_50.sql` (blob `1b90497a6dbceb30b165dcfdbae07f0a4853d75d`) seeds a 50.00% Global policy only when none exists and an ACTIVE Admin/Owner actor is available.
- `migrations/0032_koin_max_stake_50000.sql` (blob `af3bfd614b092669232414fd8494529bc5fd0e62`) replaces the new-round maximum trigger with 5,000,000 cents (50,000.00 Koin).
- `migrations/0033_retire_batch_policy_writes.sql` (blob `097ccc326ecb3ed96bf34c2af5071fc47ea4dac7`) blocks new BATCH_QUOTA policy rows and INSERT/UPDATE on the retained historical batch table.

Production D1 remains at migration 0028, so none of 0031–0033 is live. The current production 100,000.00 Koin cap and absent batch INSERT/UPDATE guards are therefore consistent with the applied schema snapshot. Mainline migration presence is not production parity.


## Run 528 — production D1 ownership and product parity refresh

Fresh D1 Studio SELECT-only evidence against `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` confirms migration head 0028, 24 application tables, one ACTIVE Admin, eleven ACTIVE Members and zero Owner. `owner_guard` is empty; `admin_user_assignments` is absent; `users.auth_epoch` and `sessions.auth_epoch` are absent. Koin accounts, ledger, rounds, policy versions and policy audit are empty.

The live stake trigger still allows up to 10,000,000 cents (100,000.00 Koin). The probability-only round trigger is present, but the batch table has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. The 50,000.00 Koin cap and full batch write retirement are not live. Every query returned `rowsWritten=0`; no production DDL/DML/migration occurred. Full source/query/deployment identifiers: [Run 528 evidence](evidence/run528-api-auth-owner-enforcement-20261226.md).

## Run 529 — fresh production D1 schema and ownership snapshot

Cloudflare SELECT-only queries reconfirm migration head 0028, 24 application tables, 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner, 0 `owner_guard` rows, no `admin_user_assignments`, and no `auth_epoch` columns on `users` or `sessions`. Koin accounts, Koin ledger, Koin rounds, policy versions and policy audit remain empty; legacy wallets remain 18 rows.

Fresh trigger/schema evidence:
- `koin_round_validate_stake_bounds` still permits 10,000,000 cents (100,000.00 Koin).
- `koin_policy_batches` still has only a no-delete trigger; no INSERT/UPDATE retirement guards.
- Policy and round CHECK constraints still retain BATCH_QUOTA compatibility; the round insert trigger rejects non-PROBABILITY mode, but the legacy batch table is not fully write-retired.
- `koin_policy_control` is unpaused, but there are zero Global policy versions and zero Global policy audit rows.
- The current round symbol CHECK retains six legacy `.vxc` symbols; this does not prove the required visual Market Reference mapping.

All successful statements were SELECT-only; `rows_written=0`, `changed_db=false`, `changes=0`. No DDL/DML/migration occurred. See `evidence/run529-owner-auth-assignment-candidate-review-20261226.md`.

## Run 530 — fresh production schema snapshot

D1 Studio confirmed 24 tables and migration 0028. `users` and `sessions` lack `auth_epoch`; `owner_guard` exists but is empty; `admin_user_assignments` is absent. Production has no Owner, one active Admin and eleven active Members. The live stake trigger still permits 10,000,000 cents (100,000.00 Koin). Batch table has only a no-delete trigger. Koin account/ledger/round/policy-version/policy-audit tables are empty; legacy wallets contain 18 rows. All queries were read-only with `rows_written=0`. See Run 530 evidence.


## Run 531 — production D1 exact schema recheck — 2026-12-26 19:25 WIB (Asia/Jakarta)

Cloudflare D1 Studio confirmed 24 application tables and 28 applied migrations, with the ledger ending at `0028_winrate_multiplier_contract.sql`.

Verified schema facts:
- `owner_guard` exists as a singleton table, but has 0 rows.
- `users` has no `auth_epoch`; `sessions` has no `auth_epoch`.
- `admin_user_assignments` is absent.
- `koin_policy_versions` still has a CHECK constraint accepting both `PROBABILITY` and legacy `BATCH_QUOTA`; the retired mode has not been fully removed from the production schema contract.
- `koin_policy_control` has 1 row; `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`, `koin_accounts`, `koin_ledger`, and `koin_rounds` each have 0 rows.
- Account counts: 0 Owner, 1 ACTIVE Admin, 11 ACTIVE Members.

This confirms that migration 0031 Global seed, 0032 50,000 Koin cap, 0033 batch-write retirement, 0035 auth generation, 0039 Admin–Member assignment, and 0040 candidate retirement guards are not applied to production; the actual applied migration ledger stops at 0028. The production stake trigger remains at 100,000.00 Koin according to the existing 0028 schema audit.

All inspection statements were SELECT-only. D1 metadata reported `rows_written=0`; production data and schema were unchanged.


## Run 532 production D1 schema and ledger recheck — 2026-12-26 20:31 WIB

- Production D1 still has 24 tables and 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`.
- Read-only role aggregate: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner. `owner_guard` has 0 rows; `admin_user_assignments` is absent; `users.auth_epoch` and `sessions.auth_epoch` are absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches` each have 0 rows; legacy `wallets` has 18 rows.
- `koin_policy_batches` and legacy batch columns remain. Its only live table trigger is `koin_policy_batches_no_delete`; 0040 write-retirement is not live. The round insert trigger requires PROBABILITY and null batch references, but this does not replace the missing schema retirement migration.
- Production stake trigger still enforces 100.00–100,000.00 Koin; the approved 50,000.00 cap is not live. Global policy seed remains absent.
- SELECT/PRAGMA only; every D1 query returned `rows_written=0`, `changed_db=false`, `changes=0`.
- Evidence: `evidence/run532-independent-security-public-market-rollback-20261226.md`.


## Run 534 — production schema and trigger delta

Read-only Cloudflare D1 inspection reconfirmed 24 application tables and applied migration head 0028. Koin accounts, Admin operations, ledger, rounds, policy versions and policy audit rows are all zero. `koin_accounts` uses integer-cent available/reserved columns; `koin_ledger` uses integer-cent deltas/post-balances and has no-update/no-delete triggers.

Production `koin_rounds` has a probability-only insert trigger and a stake-bound trigger of 10,000–10,000,000 cents (100.00–100,000.00 Koin). Production `koin_policy_versions` has a trigger that rejects non-PROBABILITY Global policy inserts. Historical BATCH_QUOTA values remain in table CHECK constraints, but active policy/round insertion triggers reject them. The batch table is empty and has only a no-delete trigger; production does not yet have the no-insert/no-update triggers from main migration `0033_retire_batch_policy_writes.sql`. Migration 0032's 50,000 cap is also not applied.

`koin_policy_control.is_paused=0`; there is no Global policy row. `rows_written=0` for every query. Evidence: `evidence/run534-owner-route-regression-and-production-parity-20261226.md`.


### Run 534 follow-up — status audit gap

Two read-only aggregate checks returned 12 CLOSED user rows and zero active users. Aggregate audit_logs has no status/close/disable event that explains this state. Registration source and schema default indicate ACTIVE for new records, so the cause remains BELUM DIKETAHUI. No PII or metadata payload was queried.


## Run 536 — fresh production D1 aggregate and trigger verification

- Read-only schema inventory: 24 application tables, 60 table/trigger objects; `d1_migrations` has 28 rows, latest `0028_winrate_multiplier_contract.sql`.
- User aggregate: 1 Admin CLOSED + 11 Members CLOSED; zero active Admins/Members. All 12 `updated_at` values are `2026-12-26T15:23:40.944Z`.
- Owner rows 0; `owner_guard` rows 0; `admin_user_assignments` table absent; `users.auth_epoch` absent.
- Koin accounts, ledger, rounds, policy versions and policy audit all 0 rows. `koin_policy_batches` has 0 rows. Production lacks batch insert/update retirement triggers; stake trigger remains 100,000.00 Koin.
- Legacy wallets/deposit_requests/withdrawal_requests/exchange_trades are currently 0 rows.
- Aggregated audit_logs contains registration/login/logout/profile/Admin login events but no USER_STATUS_CHANGED, USER_CLOSED or ADMIN_DISABLED event. Worker D1-write telemetry for 15:15Z–15:35Z returned no matching write event. Status-change cause remains BELUM DIKETAHUI.
- Direct D1 API metadata: `rows_written=0`, `changed_db=false`; SELECT only.
- Evidence: [Run 536](evidence/run536-deployed-v89-source-d1-auth-default-market-20261226.md).



## Run 537 — isolated QA D1 state after Owner/Admin acceptance

- Existing QA database: `biner-qa-db`, UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`; 38 applied migrations, latest `0041_koin_topup_qris.sql`.
- The QA rehearsal retained two synthetic control users (one active Owner, one active Admin), one Owner guard row, one Global policy row and one Global policy audit row.
- QA `koin_accounts`, `koin_ledger`, and `koin_rounds` remain empty. No Koin balances or gameplay records were created by the Owner/Admin acceptance.
- Production database `biner-db` remains at migration 0028; the latest read-only query returned `rows_written=0`, `changed_db=false`. Production Koin accounts/ledger/rounds and Global policy/audit remain empty.
- Evidence: [Run 537](evidence/run537-owner-direct-credential-global-50-qa-acceptance-20261227.md).

## Run 538 production schema refresh

- Production D1 migration head remains 0028. Read-only schema inspection confirms \`users.auth_epoch\` and \`sessions.auth_epoch\` are absent and \`admin_user_assignments\` does not exist.
- Candidate migration 0035 adds the two auth-generation columns; 0039 creates exclusive Admin-to-Member assignments. Neither is production-applied.
- Production \`koin_round_validate_stake_bounds\` still permits 10,000,000 cents (100,000.00 Koin); candidate/source migration 0032 sets 5,000,000 cents (50,000.00 Koin), not production-applied.
- Production \`koin_policy_batches\` has no insert/update retirement guards in the observed trigger inventory. Candidate migration 0040 adds insert/update/delete and legacy immutability guards. It is not production-applied.
- Production aggregate remains 12 users, all CLOSED; zero active Owner/Admin, zero Owner guard, zero Global policy, zero Koin accounts, zero Koin ledger rows and zero Koin rounds. All Run 538 production queries were SELECT-only: \`rows_written=0\`, \`changed_db=false\`.
- See the Run 538 evidence file for source paths, migration names and D1 IDs.


## Run 539 production D1 recheck — 2026-12-27T02:25:38+07:00 Asia/Jakarta

- Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration ledger has 28 rows, latest `0028_winrate_multiplier_contract.sql`.
- Direct `sqlite_master` SELECT returned 24 application tables plus Cloudflare `_cf_KV`. Cloudflare D1 list metadata reported `num_tables=0`, which conflicts with the live schema query; table inventory is based on the SELECT result.
- User aggregate: `admin/CLOSED=1`, `user/CLOSED=11`; Owner absent. `owner_guard=0`; `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent.
- `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`. The legacy `koin_policy_batches` table remains present with quota columns.
- Live `koin_round_validate_stake_bounds` trigger still allows 10,000,000 cents (100,000.00 Koin), exceeding the approved 50,000.00 Koin maximum. Candidate 0032 is not production-applied.
- Live round insertion guard enforces PROBABILITY and null batch references, but direct batch-table retirement guards are not present in the observed production trigger inventory.
- Every query was SELECT-only and reported `rows_written=0`, `changed_db=false`.
- Evidence: [Run 539](evidence/run539-exact-head-ci-production-d1-public-recheck-20261227.md).


### Run 539 settlement-trigger addendum

Production `koin_round_probability_only` enforces PROBABILITY-only round creation, null batch references and the 1.85x–1.95x total-return snapshot. `koin_round_validate_settlement` enforces `win_profit_percent=85..95` and integer ceiling arithmetic for the profit and total payout. This confirms the 19 December payout correction is present in the production D1 triggers. The separate stake-bound trigger still allows 100,000.00 Koin; `koin_policy_batches` remains in schema without direct-write retirement guards. No policy/account/round rows exist. SELECT-only, rows_written=0, changed_db=false.


## Run 540 — production and existing QA D1 schema/readback

Production `biner-db` was re-read using SELECT-only D1 Studio queries:
- Applied migration high-water mark is 0028 (`0028_winrate_multiplier_contract.sql`).
- `sqlite_master` contains 24 application tables plus Cloudflare `_cf_KV`.
- `owner_guard` exists with 0 rows; `admin_user_assignments` is absent. `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Aggregate user status is 1 Admin CLOSED and 11 User CLOSED; no Owner.
- Koin accounts, Admin provisioning operations, Koin ledger, rounds, policy versions and policy audit counts are all 0.
- `koin_policy_batches` remains. Production has PROBABILITY-only policy/round triggers, but no dedicated direct batch-table insert/update retirement guards in the inspected trigger inventory.
- `koin_round_validate_stake_bounds` still enforces the old 10,000,000-cent upper bound (100,000.00 Koin), not 5,000,000 cents.
- Read-only query metadata: `rows_written=0`; no DDL/DML/migration.

Existing QA `biner-qa-db` was also read-only checked: 38 migrations through 0041; one ACTIVE Owner, one ACTIVE Admin, one owner_guard; one enabled Global policy version at 5000 bp / PROBABILITY and one Admin-attributed POLICY_ENABLED audit; assignment rows 0; Koin accounts/ledger/rounds 0. No QA rows were changed in this run.

Evidence: [Run 540](evidence/run540-final-qa-restore-and-production-recheck-20261227.md).


## Run 541 — exact production D1 read-only schema recheck (2026-12-27T04:33:17+07:00)

- Migration ledger latest row: ID 28, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- `users` and `sessions` definitions do not contain `auth_epoch`; `admin_user_assignments` is absent; `owner_guard` exists with 0 rows.
- User aggregate: 1 Admin CLOSED, 11 Members CLOSED. Koin accounts, ledger, rounds, policy versions and policy audit each contain 0 rows.
- `koin_policy_batches` still contains historical quota columns. Its only trigger is `koin_policy_batches_no_delete`; production direct INSERT/UPDATE retirement triggers are absent. Existing policy-version/round guards still reject batch fields on new policy/round records.
- `koin_round_validate_stake_bounds` currently allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), above the approved 50,000.00 maximum.
- D1 database version is `production`; current Time Travel bookmark was retrieved. Retention entitlement remains BELUM DIKETAHUI; no restore/write was performed.
- D1 API SELECT metadata: `rows_written=0`, `changed_db=false`.


## Run 541 follow-up — remote QA schema drift (2026-12-27T04:36:24+07:00)

Existing `biner-qa-db` has applied migrations 0031, 0032, 0033, 0035, 0038, 0039, 0040 and 0041. It contains `koin_topup_orders` plus indexes. Migration files 0038 and 0041 are absent from current main, PR #170 candidate and audit branch. The G0-537 remote acceptance script uses this database without validating its migration chain. Treat its Owner/Admin/Global acceptance as a specific workflow rehearsal only, not exact-candidate schema proof. The production-snapshot restore workflow is the exact candidate local schema rehearsal, but it does not run the direct Owner/Admin/Global acceptance script. See [Run 541 follow-up](evidence/run541-followup-qa-d1-drift-and-member-contract-audit-20261227.md).

## Run 542 — production D1 and remote QA schema recheck (2026-12-27T05:29:04+07:00)

Production biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485 remains at migration 0028. Read-only schema inspection confirms users.auth_epoch and sessions.auth_epoch are absent, admin_user_assignments is absent, and owner_guard has 0 rows. Aggregate user status remains 1 Admin CLOSED and 11 users CLOSED. Koin accounts, ledger, rounds, policy versions and policy audit are all 0. The stake trigger still permits 10,000,000 cents (100,000.00 Koin); koin_policy_batches has only a no-delete trigger, with direct INSERT/UPDATE retirement guards absent. All production queries were SELECT-only and reported rows_written=0.

Existing biner-qa-db UUID 9e9c1359-db5b-4837-a53e-bc63ef38a07a remains at 38 migrations through 0041_koin_topup_qris.sql; its schema contains koin_topup_orders. Current main/PR #170 migration directory ends at 0040_retire_batch_quota_write_paths.sql; 0041 is absent. QA currently contains one ACTIVE Owner, one ACTIVE Admin, one Owner guard row, one Global policy at 5000 bp / PROBABILITY with Admin actor role, and one policy audit; Koin accounts/ledger/rounds remain 0. Treat remote QA as schema-drifted and do not use it as exact-candidate migration proof.

Evidence: [Run 542](evidence/run542-exact-head-restore-prod-qa-schema-recheck-20261227.md).
## Run 543 — production D1 schema recheck (2026-12-27T06:34:11+07:00)

Read-only Cloudflare D1 queries against biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485 reconfirmed migration 0028 and rows_written=0. Current aggregate counts: Owner 0, Admin 1, Member 11, CLOSED accounts 12, owner_guard 0, Koin accounts/ledger/rounds/policy versions/policy audit all 0.

Live trigger definitions confirm the stake guard remains 10,000–10,000,000 cents (100.00–100,000.00 Koin). koin_round_probability_only rejects non-PROBABILITY round inserts and non-null batch IDs/positions, but the legacy koin_policy_batches table remains with only a no-delete trigger; no direct INSERT/UPDATE retirement trigger exists. Legacy batch columns remain in the schema. Production cap and complete BATCH_QUOTA retirement therefore remain NO-GO until migration/production parity is proven.


## Run 545 — current production D1 schema and ledger read-only recheck (2026-12-27T08:30:34+07:00)

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration head remains `0028_winrate_multiplier_contract.sql`. Migrations 0031, 0032, 0033, 0035, 0039 and 0040 are absent.
- Role/status aggregate: `admin/CLOSED=1`, `user/CLOSED=11`; Owner count 0. `owner_guard=0`; `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent.
- Koin records: `koin_accounts=0`, `koin_admin_operations=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`.
- Live trigger re-read confirms `koin_round_probability_only` rejects non-PROBABILITY and non-null batch references; it validates the immutable payout snapshot at 1.85x–1.95x. `koin_round_validate_settlement` enforces profit component 85–95 and integer ceiling arithmetic.
- `koin_round_validate_stake_bounds` still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), above the approved 50,000.00 cap. `koin_policy_batches` remains in schema; its trigger inventory contains only no-delete protection, not direct INSERT/UPDATE retirement guards.
- Each query was SELECT/PRAGMA only and reported `rows_written=0`, `changed_db=false`. No DDL/DML/migration was run.
- Evidence: [Run 545](evidence/run545-g0-537-direct-owner-admin-global50-exact-restore-20261227.md).

## Run 546 production D1 exact-schema recheck (2026-12-27T09:32:29+07:00)

Cloudflare D1 REST queries against production were SELECT-only. Each query reported `rows_written=0` and `changed_db=false`.

- `d1_migrations` still ends at `0028_winrate_multiplier_contract.sql`.
- `sqlite_master` query returns 24 application tables; D1 database-list metadata separately reported `num_tables=0`, which conflicts with the actual SQL inventory and is not used as schema evidence.
- Users: 12 total, 1 Admin CLOSED, 11 Member CLOSED, 0 Owner. `owner_guard` rows 0. `admin_user_assignments` absent. `sessions` has no `auth_epoch` column.
- Koin accounts 0, Koin ledger 0, Koin rounds 0, policy versions 0, policy audit 0, batch rows 0.
- `koin_policy_batches` has exactly one trigger, `koin_policy_batches_no_delete`; explicit INSERT/UPDATE retirement triggers are absent in production.
- Existing `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers reject new BATCH_QUOTA policy/round inserts. Policy versions are immutable. Candidate migration 0040 adds batch INSERT/UPDATE/DELETE archive protection and update-path policy/round retirement guards; its candidate regression tests preserve historic rows while rejecting new batch writes.
- Production stake trigger still allows 10,000,000 cents = 100,000.00 Koin. Candidate migration 0032 changes the maximum for new rounds to 5,000,000 cents = 50,000.00 Koin.

Production migration, schema and data remain unchanged. Gate 0 migration parity remains NO-GO.


## 9. Additional Gate 0 security regression found and fixed

Source review of PR #170 found that `authSchemaCapabilities()` required migrations 0031/0032/0033 but did not require migration 0040, and the Koin API route allowed requests to proceed when the schema capability probe returned unknown. This left a fail-open path if the batch-retirement guard migration were missing or the schema probe failed.

Fixes on the existing candidate branch:
- `src/index.js`: require migration `0040_retire_batch_quota_write_paths.sql` (four required Koin contract migrations) and fail closed for Koin API requests when the schema probe is unknown or the required contract is incomplete. Commit `1e62c2d0a741ef106e970464cf3ce7c3dfa6cf9d`.
- `tests/auth-runtime.test.mjs`: add runtime regression for missing migration 0040 and unknown schema probe; deterministic token follow-up. Commits `0fe2722d6db643b2561bef024e568a9804999170` and `f50a20aafc181f10844f1b22b4c2cd753480fbff`.
- `docs/gate0/evidence/run468-restore-rehearsal.trigger`: retrigger exact production-snapshot restore for the latest candidate. Commit `221b91b947af33048e92f203ce20a1500ae6995f`.

Latest candidate head: `221b91b947af33048e92f203ce20a1500ae6995f`. CI run `52045808205`, G0-537 QA run `52045801688`, and restored-production-snapshot run `52045801684` are in progress. No PASS is claimed for this new patch until those workflows complete.


## Run 547 — direct production D1 recheck (2026-12-27T10:28:10+07:00 Asia/Jakarta)

Direct SELECT recheck confirms D1 migration 0028 is still the latest applied migration. Aggregate counts: 12 users (1 Admin CLOSED, 11 Member CLOSED); owner_guard=0; no auth_epoch columns and no admin_user_assignments; legacy wallets=0, ledger=0; koin_accounts=0, koin_admin_operations=0, koin_ledger=0, koin_rounds=0, koin_policy_versions=0, koin_policy_audit=0, koin_policy_batches=0. Both pause controls are unpaused.

The live stake trigger still allows 100.00–100,000.00 Koin. The production trigger inventory lacks migration 0040's batch INSERT/UPDATE retirement guards; the legacy batch table is only protected against DELETE. Production D1 therefore remains out of parity with the approved 50,000.00 cap and PROBABILITY-only contract. Each SELECT returned rows_written=0 and changed_db=false. See [Run 547 evidence](evidence/run547-koin-schema-gate-regression-and-production-d1-20261227.md).


## Run 547 — QA D1 preflight and exact fixture recheck (2026-12-27T10:30+07:00 Asia/Jakarta)

The existing QA target is distinct from production: biner-qa-db, UUID 9e9c1359-db5b-4837-a53e-bc63ef38a07a (production biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485). Read-only SELECT confirms 38 migrations with head 0041_koin_topup_qris.sql; 2 active QA users (1 Owner, 1 Admin); one owner_guard row linked to the active Owner; one enabled Global policy at 5,000 bp / 50.00% / PROBABILITY; and one matching POLICY_ENABLED audit row attributed to the Admin. Query metadata: rows_written=0, changed_db=false.

The exact G0-537 acceptance script checks this precise existing fixture and exits with QA_ALREADY_VERIFIED rather than recreating identities when the fixture matches. Workflow #52050668310 is still running its source/regression stage; the remote QA acceptance step has not yet completed. The production D1 remains untouched.


## Run 547 — current migration and symbol contract

Current main includes migrations 0029–0033 after 0028; the QA candidate additionally contains 0035, 0039 and 0040. Production D1 remains at 0028. The live koin_rounds symbol CHECK permits only historical .vxc symbols, while current-main validation accepts BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. Migration 0030 expands the schema to those four canonical references while retaining historical rows, but is not applied in production.

Migration 0031's 50.00% Global seed requires an active Admin/Owner actor. The current production user aggregate is 12 CLOSED accounts, so its actor SELECT returns no row and the seed would not create a Global policy on the current snapshot. The separate QA D1 contains an active Owner/Admin fixture and a verified Global 50.00% policy. Production remains NO-GO.


## Run 547 — legacy financial API and table recheck

Current-main src/index.js lines 575–615 place legacy wallet, transaction, deposit, withdrawal, exchange, trading, Dipay invoice/callback and old Admin/Owner financial routes behind isLegacyFinancialApiRoute(); routeApi() returns HTTP 410 LEGACY_FEATURE_DISABLED before normal handlers. The production D1 still retains deposit_requests, withdrawal_requests and exchange_trades tables, but each currently has 0 rows. No dipay_invoices, trades or positions table exists in the current D1 schema. Koin accounts, Koin ledger and Koin rounds also have 0 rows.

This is current-main source plus a production read-only count; the deployed v89 endpoint behavior is separately supported by the Run 546 live config and deployed-source evidence. No production write occurred (rows_written=0, changed_db=false).


## Run 547 final restore result (2026-12-27T10:35:03+07:00 Asia/Jakarta)

Restore workflow #52050668350 on exact candidate HEAD 54964a0a6d3bd205c8bea6cf21d930885a6e63cb: SUCCESS.

- Production D1 export was read-only: 55,053 bytes; SHA-256 395271c9399669c477ae8ab02a78bb9bd0a985856666ffbe2ad87afc52d61baa.
- Snapshot verifier: exact migration 0028, integrity PASS, foreign-key check PASS; auth_epoch ABSENT; Admin assignments ABSENT; Top Up orders ABSENT; Owner count 0; owner_guard count 0; user count 12.
- Restore and candidate migrations ran only on isolated local D1. Restored local migration history, integrity, foreign keys, canonical Koin symbols, 50,000.00 Koin cap and BATCH_QUOTA retirement all PASS.
- Important: the Global seed did NOT create a policy on the restored production snapshot. Exact verifier output: GLOBAL_WINRATE_SEED_50=NO_ACTIVE_ADMIN_ACTOR; GLOBAL_POLICY_STATE=NOT_CONFIGURED; GLOBAL_POLICY_ROWS=0; ACTIVE_GLOBAL_POLICY_ROWS=0. This is expected from the snapshot's 12 CLOSED users and zero Owner. The restore workflow completed successfully because it records this missing-actor state; this is not Global 50.00% acceptance.
- Exact candidate source/regression suite on the restored clone: 493 tests, 493 passed, 0 failed, 0 skipped. Ephemeral production and restored SQL files plus Wrangler state were removed by the workflow cleanup step.
- Separate biner-qa-db Owner/Admin/Global 50 acceptance remains PASS; prior fresh direct Owner credential / Owner-created Admin rehearsal is documented in Run 537 workflow #51982902703. Current Run 547 QA workflow #52050668310 verified the existing fixture and did not recreate identities.

This closes the exact-head restore and regression subtask, but not Gate 0. Production still has no active Owner/Admin, no Global policy, D1 0028, the 100,000.00 cap and legacy symbol/batch write guards.


## Run 548 production snapshot recheck — 2026-12-27T11:29:58+07:00

Fresh read-only D1 inspection confirms migration head `0028` and 24 known tables. Counts: users 12; owner_guard 0; koin_accounts 0; koin_admin_operations 0; koin_ledger 0; koin_rounds 0; koin_policy_versions 0; koin_policy_audit 0. User role/status aggregate: one Admin CLOSED and eleven Member/user accounts CLOSED. No Owner exists. Query metadata: rows_written=0; no migration or write statement executed.

Candidate schema capability review also found that the Koin API gate omitted `0030_koin_canonical_market_reference_symbols.sql`. The existing QA candidate now requires 0030, 0031, 0032, 0033 and 0040 before enabling Koin APIs; exact-head CI/QA/restore evidence is pending. Production remains at 0028 and is not changed.


## Run 548 QA-only schema drift finding — 2026-12-27

The existing QA D1 migration history contains 38 records, while the current candidate repository contains 36 migration files ending at 0040. QA-only extra records are `0038_koin_market_master_v3_symbols.sql` and `0041_koin_topup_qris.sql`. The QA database contains an empty `koin_topup_orders` table with IDR/DIPAY/QRIS/payment URL/credit-token columns. It has zero rows, but its schema is outside the approved Top Up-disabled contract.

The current candidate does not contain 0038 or 0041. The QA acceptance script previously exited early on the existing Owner/Admin fixture before checking migration history, so the old QA PASS did not establish schema parity. The script is now changed to compare the exact ordered migration manifest and reject the Top Up table before accepting the fixture. No QA or production D1 writes were performed.


## Run 549 — direct production D1 schema correction

Read-only Cloudflare D1 Studio recheck at 2026-12-27T12:28:23+07:00 confirms 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`, and 24 tables. `owner_guard` is a real table but has 0 rows; no active Owner user exists. `users.auth_epoch` and `sessions.auth_epoch` are absent. `admin_user_assignments` and `koin_topup_orders` are absent. `koin_policy_batches` remains in the 0028 schema. Aggregate user state is 1 Admin/CLOSED and 11 user/CLOSED. `koin_accounts`, `koin_ledger`, `koin_rounds`, and `koin_policy_versions` each contain 0 rows. Query metadata for all statements: `rows_written=0`.

This supersedes any shorthand that described the `owner_guard` table itself as absent: the table exists; its singleton row is absent. Production schema and data were not changed.


## Run 549 — deployed schema versus current-main Koin contract

Production D1 is at migration 0028. Direct schema inspection shows `koin_rounds.symbol` permits only `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, and `XAGUSD.vxc`; the live stake trigger permits up to 10,000,000 cents (100,000.00 Koin). Current-main `src/koin-engine.js` validates only `BTC/USDT`, `ETH/USDT`, `XAU/USD`, and `EUR/USD`, and caps stake at 5,000,000 cents (50,000.00 Koin). Migration 0030 expands the schema to canonical symbols while retaining historical `.vxc` rows; migration 0032 changes the DB stake trigger to 5,000,000 cents. Neither is applied in production. The active Worker v89 source still validates legacy `.vxc` symbols and 100,000.00 Koin, matching the old production schema rather than current main.

The `koin_policy_batches` table has only `koin_policy_batches_no_delete`; there are no INSERT or UPDATE retirement triggers in production 0028. The table has 0 rows. Migration 0033 adds INSERT/UPDATE rejection and migration 0040 adds policy/round update retirement plus archive immutability. Both remain unapplied. Existing `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers reject BATCH_QUOTA policy/round inserts, but the batch table itself is not fully archive-only until 0033/0040 are applied.

The production D1 schema already enforces profit component 85–95 and total multiplier 18,500–19,500 bp, consistent with the 19 December correction. No Koin round, account, ledger, or policy records exist. All inspection was read-only (`rows_written=0`).


## Run 551 — fresh production D1 snapshot correction

At 2026-12-27T14:26:25+07:00, Cloudflare D1 Studio performed read-only SELECTs against the existing `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

- 24 application tables; migration ledger has 28 entries and ends at `0028_winrate_multiplier_contract.sql`.
- Fresh aggregate: 1 Admin/CLOSED, 1 Member/ACTIVE, 11 Members/CLOSED (13 total). Run 550 recorded 12 total; cause of the difference is BELUM DIKETAHUI. No personal records were selected.
- `owner_guard` table exists, 0 rows.
- `admin_user_assignments` table absent.
- `users.auth_epoch` and `sessions.auth_epoch` columns absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds` each contain 0 rows.
- `koin_policy_versions` schema still permits legacy `BATCH_QUOTA`; `koin_rounds` still permits `BATCH_QUOTA` and legacy `.vxc` symbols.
- Production stake bound remains the legacy 100,000.00 Koin trigger from the Run 550 schema inspection; migration 0032 remains unapplied.

Every D1 Studio query was SELECT-only and returned `rowsWritten=0`; `changed_db=false`. No schema, row or account was changed.

## Run 552 — production schema and ledger recheck (2026-12-27T15:27:14+07:00)

Direct D1 SELECTs reconfirmed 28 applied migrations through 0028 and 24 application tables. Current aggregate is 1 Admin/CLOSED, 2 Members/ACTIVE, 11 Members/CLOSED. The second ACTIVE Member was created at 2026-12-27T07:49:14.818Z after Run 551; no PII was selected and actor/source is BELUM DIKETAHUI.

Counts: owner_guard=0; koin_accounts=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0; koin_policy_control=1; system_control=1. Both pause rows are unpaused. No active Global policy exists.

The actual `koin_rounds` stake trigger still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin); migration 0032's 5,000,000-cent cap is not applied. The table CHECK still uses historical `.vxc` symbols; migration 0030 is not applied. The payout trigger uses `win_profit_percent` 85–95 and `total_multiplier_bp` 18,500–19,500, consistent with the 19 December correction, and rejects legacy `payout_factor_bp`.

The Global policy insert trigger and round insert trigger enforce PROBABILITY only. However, `koin_policy_batches` has no retired INSERT/UPDATE triggers in production; only the no-delete trigger is present. Migration 0033/0040 guards are not live, so direct writes to the retired compatibility table remain a D1-layer gap. Current-main `src/koin-engine.js` contains no batch-table reference and always sets PROBABILITY, but deployed v89/current production D1 parity is not established.

All successful SQL statements were SELECT-only; each returned rows_written=0 and changed_db=false. No production DDL/DML or migration was run.

## Run 553 — production schema, trigger and ledger recheck (2026-12-27T16:31:14+07:00 Asia/Jakarta)

Cloudflare D1 Studio read-only inspection of biner-db (UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485) confirms 24 application tables and migration head 0028_winrate_multiplier_contract.sql. All statements were SELECT-only; rows_written=0 and changed_db=false.

Current production row counts: koin_accounts=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0. Active effective GLOBAL policy rows=0. koin_policy_control.is_paused=0. The schema contains Koin structures but no live Member account, ledger, round or Global policy data.

Trigger findings:
- koin_round_validate_stake_bounds permits 100.00–100,000.00 Koin; the 50,000.00 cap from migration 0032 is not live.
- koin_rounds retains the legacy .vxc symbol CHECK.
- koin_round_probability_only rejects new non-PROBABILITY rounds and batch references.
- koin_policy_config_only_winrate rejects non-PROBABILITY Global policy and Per User batch configuration.
- koin_policy_batches has only koin_policy_batches_no_delete; the INSERT/UPDATE retirement guards from migrations 0033/0040 are absent. Its current row count is 0, but direct writes are not blocked at the D1 layer.
- Settlement validation enforces win_profit_percent 85–95 and total_multiplier_bp 18,500–19,500, with total payout including the stake. The 19 December payout correction is live in migration 0028.
- users and sessions lack auth_epoch; admin_user_assignments is absent; owner_guard exists with 0 rows.

Production remains schema-incompatible with the active BOS contract for the new-round maximum, canonical symbols, retired batch-table writes and Owner/Admin assignment/session-generation requirements. No migration, DDL or DML was run.


## Run 558 — live D1 schema and ledger trigger audit

Production D1 remains at migration 0028. Read-only `sqlite_master` inspection confirms materialized `koin_accounts`, immutable `koin_ledger`, round reservation/settlement triggers, probability-only policy/round insert guards, and legacy batch table/columns. Current DB symbol CHECK still accepts only legacy `.vxc` values, while main API validates the four canonical symbols; migration 0030 is required before canonical rounds can be accepted. Current DB stake trigger max is 100,000 Koin; migration 0032 is required for 50,000. Batch table direct INSERT/UPDATE retirement triggers from 0033 are absent. Migration 0031 requires an ACTIVE Admin/Owner actor; current production has no active Admin or Owner. Detailed schema/trigger findings and rows_written=0 are in [Run 558 evidence](evidence/run558-source-and-production-parity-audit-20261227.md).


## Run 563 — production D1 schema, Owner and stake-cap recheck

- Cloudflare D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: production version, 24 tables, 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- SELECT-only role aggregate: 1 Admin/CLOSED, 4 Member/ACTIVE, 11 Member/CLOSED; active Admin=0; active Owner=0.
- `owner_guard` exists with 0 rows. `admin_user_assignments` absent. `users` and `sessions` schemas both lack `auth_epoch`.
- Koin rows: accounts=0, Admin operations=0, ledger=0, rounds=0, policy versions=0, policy audit=0, policy batches=0. Legacy wallets=0 and legacy ledger=0. Policy/system control rows exist (1 each), both unpaused.
- Production stake trigger still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin). Batch table has only a no-delete trigger; retired INSERT/UPDATE guards from migration 0033 are absent.
- Main migrations 0030–0033 are not applied. Migration 0031's seed actor query requires an ACTIVE Admin/Owner; current production has none, so the 50.00% Global seed cannot be inserted by that migration in the current actor state.
- Production 0028 payout constraints already enforce profit component 85–95 and total multiplier 18,500–19,500 bp, consistent with the 19 December BOS correction.
- All successful SQL statements: `rows_written=0`, `changed_db=false`. No DDL/DML/migration executed.
- Evidence: `evidence/run563-api-config-production-parity-and-deployed-v89-route-inventory-20261228.md`.


## Run 566 — production D1 schema, trigger and ledger recheck (2026-12-28T01:32:31+07:00 Asia/Jakarta)

- Cloudflare D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: 24 application tables; 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- Role/status aggregate: 1 Admin/CLOSED, 4 Member/ACTIVE, 11 Member/CLOSED; active Admin=0; active Owner=0.
- `owner_guard` rows=0; `admin_user_assignments` absent; `users.auth_epoch` absent; `sessions.auth_epoch` absent.
- Koin account, Admin operation, Koin ledger, round, policy-version, policy-audit and legacy batch tables each have 0 rows. Legacy `wallets` and legacy `ledger` also have 0 rows. `koin_policy_control` has one row with `is_paused=0`; no Global policy row exists.
- `admin_user_assignments` and `koin_topup_orders` are absent.
- Production `koin_rounds.symbol` CHECK still permits only six legacy `.vxc` symbols. The approved four-symbol Market Reference contract is not represented in the live D1 constraint.
- Production `koin_round_validate_stake_bounds` still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin). Migration 0032's 5,000,000-cent maximum (50,000.00 Koin) is not live.
- `koin_policy_batches` has only a no-delete trigger. The INSERT/UPDATE retirement guards from migration 0033 are absent. Existing 0028 policy/round triggers reject new BATCH_QUOTA policy/round inserts, but the production batch table itself remains directly writable.
- Migration 0028 settlement checks enforce profit component 85–95 inclusive and total multiplier 18,500–19,500 basis points including stake, matching the 19 December BOS correction.
- Migration 0031 is not live. Its seed query requires an ACTIVE Admin/Owner actor; production currently has no active Admin or Owner, so the current actor-selection query returns no seed actor.
- Main contains migrations 0030–0033, but none is applied to production. This is a schema/source parity blocker, not permission to migrate.
- Every successful SQL statement was SELECT-only; `rows_written=0`; `changed_db=false`. No DDL, DML or migration ran.
- Evidence: [Run 566](evidence/run566-owner-qa-assertion-repair-and-production-d1-recheck-20261228.md).

## Run 567 — live D1 read-only identity and ledger snapshot (2026-12-28T02:29:21+07:00 Asia/Jakarta)

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, backend `version=production`; 24 application tables; latest applied migration ID 28, `0028_winrate_multiplier_contract.sql`.
- User aggregate: 1 Admin/CLOSED, 4 Member/ACTIVE, 11 Member/CLOSED. `owner_guard`=0; `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions` each have 0 rows. `koin_topup_orders` is absent.
- Current and historical D1 Time Travel bookmark reads succeeded, including timestamp `2026-12-15T00:00:00Z`. No restore request was sent. Exact account retention entitlement remains BELUM DIKETAHUI.
- Every successful SQL statement was SELECT-only with `rows_written=0` and `changed_db=false`. No migration, DDL or DML ran.

Production remains at migration 0028; the 50,000.00 Koin cap, canonical four-symbol constraints, batch write retirement and Owner/auth_epoch parity are not live. Evidence: [Run 567](evidence/run567-owner-admin-global50-market-recheck-20261228.md).
