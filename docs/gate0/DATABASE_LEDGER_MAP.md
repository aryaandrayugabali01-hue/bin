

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


## Run 569 — production trigger-level read-only recheck (2026-12-28T04:38:33+07:00 Asia/Jakarta)

- D1 remains at migration 0028; latest registry row is `0028_winrate_multiplier_contract.sql` applied 2026-12-15 04:30:11.
- Production counts: `owner_guard=0`, `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`; `koin_policy_control.is_paused=0`.
- Reservation trigger `koin_round_reserve_stake` debits available and increments reserved, then writes unique `ROUND_RESERVED` ledger event. Settlement trigger `koin_round_apply_settlement` decrements reserved; MENANG credits total payout once; KALAH credits no payout; both append unique settlement event.
- Validation triggers enforce immutable round/policy snapshot, planned outcome, due time, reserved balance, 85–95 profit component and 1.85–1.95 total return. The PROBABILITY-only insert trigger blocks BATCH_QUOTA for new rounds; policy insert trigger blocks BATCH_QUOTA policies.
- Gaps: `koin_policy_batches` has only a no-delete trigger, not INSERT/UPDATE retirement guards; table CHECKs still admit BATCH_QUOTA; round symbol CHECK still allows only legacy `.vxc` symbols; stake trigger still caps at 100,000.00 Koin. Migrations 0029–0033 are not live.
- All statements were SELECT/metadata-only; D1 Studio reported rowsWritten=0. No database change. Full SQL evidence: [Run 569](evidence/run569-public-assets-telemetry-market-source-and-schema-aware-qa-artifact-20261228.md).


## Run 571 — live production schema and ledger recheck (2026-12-28T05:54:08+07:00 Asia/Jakarta)

- D1 metadata: biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, backend production, 24 tables, 446,464 bytes.
- Applied migration registry: 28 rows; latest 0028_winrate_multiplier_contract.sql. Migrations 0029–0033 are present on current main but not applied in production.
- Production role/status aggregate: 1 Admin/CLOSED, 4 user/ACTIVE, 11 user/CLOSED. owner_guard=0. Koin accounts, Admin operations, Koin ledger, Koin rounds, policy versions, policy audit and policy batches each contain 0 rows.
- users.auth_epoch and sessions.auth_epoch are absent; admin_user_assignments is absent.
- koin_round_validate_stake_bounds still checks 10,000–10,000,000 cents (100.00–100,000.00 Koin). koin_policy_batches has only a no-delete trigger; no INSERT/UPDATE retirement guards exist. Existing policy/round insert triggers reject BATCH_QUOTA for new policy/round rows.
- koin_admin_operation_validate_user validates an ACTIVE Member target but does not enforce assignment. koin_policy_control and system_control are both unpaused.
- Payout trigger contract remains 85–95 profit component and 18,500–19,500 total multiplier basis points, consistent with the BOS 19 December correction.
- Every successful query returned rows_written=0 and changed_db=false. No production DDL/DML or migration was issued.


## Run 574 — production schema and ledger read-only confirmation (2026-12-28T08:28:23+07:00 Asia/Jakarta)

- D1 biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485 remains at latest applied migration 0028_winrate_multiplier_contract.sql.
- sqlite_master confirms koin_policy_batches still exists. koin_policy_versions and koin_rounds CHECK definitions still admit BATCH_QUOTA; koin_rounds.symbol CHECK still contains the legacy .vxc symbol set.
- Direct aggregate SELECT returned Owner=0, owner_guard=0, koin_accounts=0, koin_ledger=0 and koin_rounds=0.
- The three successful SELECT statements returned rows_written=0 and changed_db=false. No DDL, DML, migration, provisioning or restore was run against production.
- Evidence: docs/gate0/evidence/run574-market-reference-api-failure-contract-and-upstream-rights-review-20261228.md.



## Run 575 production D1 read-only evidence (2026-12-28T09:37:59+07:00 Asia/Jakarta)

- D1 database biner-db / UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest migration row 0028_winrate_multiplier_contract.sql; migration registry contains 28 applied rows.
- Aggregate users: admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11. owner_guard rows=0. admin_user_assignments table absent. users.auth_epoch column absent.
- Row counts: koin_accounts=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0.
- koin_policy_control.is_paused=0; system_control.is_paused=0.
- Trigger `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policy and non-null batch_size; trigger `koin_round_probability_only` rejects non-PROBABILITY round inserts, batch_id/batch_position, and invalid payout snapshot. Therefore retained BATCH_QUOTA columns/CHECK values are compatibility residue, not accepted active insert policy.
- Trigger `koin_round_validate_settlement` validates win profit component 85–95, total multiplier 18,500–19,500 bp, includes stake, and uses integer-cent rounding. This matches BOS's 19 December correction; Admin Winrate remains separate from payout component.
- Critical parity defect: `koin_round_validate_stake_bounds` still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 100.00–50,000.00 Koin cap. The schema also retains legacy .vxc symbol values and BATCH_QUOTA compatibility CHECK values.
- Every successful SELECT reported rows_written=0 and changed_db=false. No DDL, DML, migration, restore, or production write was performed.



## Run 575 current-main and production trigger cross-check (2026-12-28T09:37:59+07:00 Asia/Jakarta)

- Current-main `accountSummary()` reads materialized `available_cents` and `reserved_cents` from `koin_accounts`; the ledger is append-only event history, not the live balance aggregation source.
- Production `koin_admin_operations` insert triggers validate active target/actor/amount/reason, then create/upsert the Koin account, credit available cents and append one PROVISION ledger event. Operation idempotency is unique by actor + key.
- Production `koin_rounds` insert trigger reserves stake atomically from available to reserved and appends ROUND_RESERVED. Settlement validation accepts only due RUNNING → SETTLED with planned MENANG/KALAH and the immutable snapshot; the after-update trigger releases reserved cents, credits the total payout only on MENANG, consumes the stake on KALAH and appends one settlement event.
- UNIQUE constraints exist for (user_id,idempotency_key) on rounds and ledger, and (actor_user_id,idempotency_key) on Admin operations. The append-only ledger and policy/audit triggers reject update/delete.
- These triggers make the materialized balance + event ledger design source/schema-verifiable. However production account/ledger/round/policy tables are empty, so the live settlement path remains unexercised. Current main local D1 integration test covers provisioning, reservation, settlement, retry, A/B ownership and ledger reconciliation.
- Residual production parity: stake trigger still allows 100,000.00 Koin; production batch archive lacks the migration 0033 INSERT/UPDATE retirement triggers; applied migration remains 0028; legacy symbols remain in round CHECK constraints.


## Run 577 — direct production schema, trigger and account aggregate recheck (2026-12-28T11:22:04+07:00 Asia/Jakarta)

- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; `d1_migrations` contains 28 applied rows and ends at `0028_winrate_multiplier_contract.sql`.
- Aggregate counts: users 16; owner_guard 0; koin_accounts 0; koin_admin_operations 0; koin_ledger 0; koin_rounds 0; koin_policy_versions 0; koin_policy_audit 0; koin_policy_batches 0; admin_user_assignments table absent.
- Role/status aggregate: 1 Admin/CLOSED, 4 Member/ACTIVE, 11 Member/CLOSED; no Owner. `users.auth_epoch` is absent.
- `koin_policy_control` and `system_control` each have one row; active Global policy count is 0.
- `koin_accounts` stores materialized `available_cents` and `reserved_cents`. `koin_ledger` stores immutable append-only deltas and post-event balances; unique `(user_id,idempotency_key)`. `koin_admin_operations` is PROVISION-only and immutable. Round insert/settlement triggers move available↔reserved and create one reservation/settlement ledger event.
- Production `koin_rounds` schema still permits legacy `BATCH_QUOTA` compatibility fields and `*.vxc` symbol values. Stake-bound trigger is 10,000–10,000,000 cents (100.00–100,000.00 Koin). Current main has 50,000 cap and canonical four-symbol validation.
- Production `koin_policy_batches` has only `koin_policy_batches_no_delete`; no INSERT/UPDATE retirement triggers. `koin_policy_config_only_winrate` and `koin_round_probability_only` block new non-PROBABILITY policy/round inserts, but they do not make the batch table itself read-only.
- The winning-settlement trigger requires `payout_factor_bp IS NULL`, `win_profit_percent` 85–95, `total_multiplier_bp` 18,500–19,500, and matching ROUND_UP amounts. This is schema evidence only; production Koin rows are empty.
- Every successful SELECT in this run returned metadata `rows_written=0`, `changed_db=false`. No DDL/DML/migration ran.


## Run 578 — database, ledger, trigger and recovery completeness (2026-12-28T12:24:33+07:00 Asia/Jakarta)

Authority ZIP SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; unzip integrity PASS. Main 242fe22363af465aa926dbb27acfd1e89f68d711; audit base a68cd0bb5b69fa1ded19759cc504bc277b0d592f. Worker biner v89 / 100%, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b. D1 binding DB → biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; domain biner.my.id; cron every minute.

### Production D1 read-only snapshot
- d1_migrations: 28 applied; latest 0028_winrate_multiplier_contract.sql. Migrations 0029–0033 unapplied.
- Roles: admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11. Owner=0; owner_guard=0; admin_user_assignments absent.
- koin_accounts, koin_admin_operations, koin_ledger, koin_rounds, koin_policy_versions, koin_policy_audit, koin_policy_batches each contain 0 rows. koin_policy_control and system_control are unpaused; active Global policy count=0.
- Every successful D1 statement was SELECT-only and returned rows_written=0, changed_db=false.

### Verified balance and ledger model
- koin_accounts.available_cents and reserved_cents are the materialized balance source. koin_ledger is immutable append-only event history with deltas and post-event balance snapshots.
- Admin provisioning insert triggers create/upsert the account, credit available cents and append one PROVISION event. Operation idempotency is unique by actor + key.
- Round reservation triggers require RUNNING initial state and sufficient available cents, move available to reserved, and append one ROUND_RESERVED event. Round idempotency is unique by user + key.
- Settlement validation requires RUNNING→SETTLED, due time, planned MENANG/KALAH, immutable policy/round snapshot and sufficient reserved balance. Settlement trigger releases reserved, credits total payout only for MENANG, credits zero for KALAH, and appends one settlement event. Ledger uniqueness and no-update/no-delete triggers prevent duplicate or altered entries.
- Current-main settlement arithmetic uses profit component 85–95 inclusive, total multiplier 18,500–19,500 bp including stake, and keeps Admin Winrate separate from payout.

### Production parity gaps
- Production stake trigger remains 10,000–10,000,000 cents (100.00–100,000.00 Koin); migration 0032 sets 5,000,000 cents (50,000.00 Koin).
- Production round symbol CHECK still contains legacy .vxc values; migration 0030 adds canonical visual reference symbols while preserving historical rows.
- Production koin_policy_batches has only no-delete protection; migration 0033 adds INSERT/UPDATE retirement triggers. Existing policy/round insert triggers already reject new BATCH_QUOTA policies/rounds.
- Production Koin tables are empty, so live settlement/recovery acceptance remains unexercised.

### Global 50.00% seed ordering finding
Migration 0031 creates one audited Global 50.00% PROBABILITY policy only when an ACTIVE Admin or Owner exists and no Global policy exists. It does not invent an actor. A local SQLite rehearsal reproduced this one-shot hazard: if 0031 is recorded while no active privileged actor exists, it creates no policy; adding an Owner later does not rerun the migration. Current production has one CLOSED Admin and no Owner. The controlled post-Gate-0 release sequence must establish the approved active Owner/Admin before applying 0031. This is a sequencing dependency, not permission to provision or migrate during Gate 0.

### Recovery and idempotency
- settleDueRounds selects due RUNNING rounds and conditionally updates only when the row is still RUNNING and due; concurrent callers cannot both settle.
- Worker scheduled handler invokes settlement recovery every minute. Member GET account, rounds, round detail and ledger routes also settle due rounds before returning server state.
- Failed settlement writes leave the round RUNNING for later cron/API retry. Same Idempotency-Key and same payload replays the existing round; changed payload returns 409.
- Existing current-main integration tests cover transient write failure, concurrent settlement exactly once, retry no-op, ledger reconciliation, immutable ledger, A/B isolation and foreign user_id query tampering.

### QA
- Added audit-only test tests/gate0-global-seed-actor-order.test.mjs.
- Direct local command: node --test tests/gate0-global-seed-actor-order.test.mjs. Result 1/1 PASS, 0 fail, 0 skip.
- SQLite rehearsal: migration 0032 accepts 50,000.00 and rejects 50,000.01; migration 0033 blocks batch INSERT/UPDATE and BATCH_QUOTA policy writes, preserves historical batch data, and permits PROBABILITY.
- Existing source tests inspected: koin-engine-d1.integration.test.mjs, koin-scheduled-recovery.test.mjs, koin-batch-policy-retirement.test.mjs, koin-release-contract-migrations.test.mjs and production-backup-restore-workflow.test.mjs.
- Full npm test and npm run check were not run in this execution environment; audit-head CI validation remains pending.

## Run 584 — production D1 schema parity recheck (2026-12-28T18:26:22+07:00 Asia/Jakarta)

- Cloudflare D1 read-only inspection reconfirmed latest applied migration `0028_winrate_multiplier_contract.sql`; D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production `koin_rounds.symbol` CHECK still permits the legacy `.vxc` symbol set, while current main round validation accepts the four approved visual symbols `BTC/USDT`, `ETH/USDT`, `XAU/USD`, and `EUR/USD`.
- Production `koin_rounds` stake trigger still enforces 100.00–100,000.00 Koin; the approved current cap is 50,000.00 Koin.
- `koin_policy_batches` and batch compatibility fields remain in the schema. The current production `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers reject new non-PROBABILITY policy/round use, but the compatibility batch table has no dedicated INSERT/UPDATE retirement trigger. No application write route for batch records is active; direct external/manual DML consumers remain **BELUM DIKETAHUI**.
- `koin_policy_versions` retains a historical CHECK that mentions BATCH_QUOTA, with a BEFORE INSERT trigger that permits only GLOBAL PROBABILITY and PER_USER without a distribution mode. This is compatibility schema, not an active product mode.
- The inspection used only `d1_migrations` and `sqlite_master` SELECTs. The schema query read 153 rows; `rowsWritten=0`; no DDL/DML ran; `changed_db=false`.
- Evidence: `docs/gate0/evidence/run584-api-external-consumer-options-and-route-security-completeness-20261228.md`.

### Run 584 production control-state count (read-only)

Fresh production D1 SELECT returned zero for Owner users, owner_guard rows, active Admin users, active Global policy, Koin accounts, Koin ledger and Koin rounds. Query metadata: rowsRead=33, rowsWritten=0; changed_db=false. No production provisioning, migration or ledger/round operation was performed.


## Run 585 — production D1 0028 Owner/auth schema recheck (2026-12-28T19:31:55+07:00 Asia/Jakarta)

- Read-only SELECT reconfirmed 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- Control/schema counts: Owner 0; owner_guard 0; active Admin 0; `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent; active Global policy 0; Koin accounts 0; Koin ledger 0; Koin rounds 0.
- Query metadata: rowsRead=203; rowsWritten=0; changed_db=false. No production migration, DDL, DML, provisioning or ledger/round mutation.
- The audit-only regression test uses a separate Wrangler `--local` D1 0028 clone and synthetic Owner session; its CI result is still pending.


## Run 587 — fresh production schema, stake cap and Global seed actor (2026-12-28T21:36:06.945+07:00 WIB)

- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration remains `0028_winrate_multiplier_contract.sql` (28 rows in `d1_migrations`).
- Fresh SELECT counts: users 16; Owner 0; active Admin 0; owner_guard 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; enabled Global policy 0; `admin_user_assignments` table absent.
- Production `koin_round_validate_stake_bounds` still caps new stakes at 10,000,000 cents (100,000.00 Koin). Current main source and migration 0032 set the cap to 5,000,000 cents (50,000.00 Koin); migration 0032 is not live.
- Production `koin_policy_config_only_winrate` and `koin_round_probability_only` reject new non-PROBABILITY policy/round writes and validate the 18,500–19,500 bp total-payout snapshot. Compatibility batch schema remains; the production batch table has only a no-delete trigger. Migration 0033 adds insert/update retirement guards and is not live.
- The production `koin_policy_versions.actor_role` constraint still permits Admin and Owner. Current-main API code also accepts Owner for Koin Admin routes; PR #170 candidate restricts the route to Admin.
- Current-main migration 0031 can use an active Admin or Owner as seed actor. PR #170 candidate migration 0031 uses an active Admin only; its unit test verifies no seed with Owner-only/frozen-Admin state and 50.00% PROBABILITY seed/audit with an active Admin. Production currently has no active Admin, so the candidate migration would not seed if applied before manual Admin provisioning.
- Query metadata: `rows_written=0`; `changed_db=false`. No production DDL/DML/migration or data mutation.

## Run 589 — fresh production trigger and Owner/Admin seed-order evidence (2026-12-28T23:29:06+07:00 Asia/Jakarta)

- Fresh production D1 Studio SELECT confirms 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- Production `koin_round_validate_stake_bounds` remains 10,000–10,000,000 cents (100.00–100,000.00 Koin). Migration 0032 is not live.
- Production `koin_round_probability_only` rejects non-PROBABILITY new rounds and non-null batch identifiers on INSERT.
- Production `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policy inserts and PER_USER distribution/batch settings. `koin_policy_versions_no_update/no_delete` preserve policy immutability.
- Production `koin_policy_batches` has only `koin_policy_batches_no_delete`; there is no INSERT/UPDATE retirement trigger. Candidate migrations 0033/0040 add the required retirement guards; they are not live. This remains a production schema-parity blocker for archive-only batch compatibility.
- Candidate Owner Admin creation batch includes Admin insert, `ADMIN_CREATED` audit, Global 50.00% PROBABILITY policy insert and `POLICY_ENABLED` audit. The new isolated integration test verifies the one-shot 0031 skip is recovered only after an Owner manually creates the first Admin, and verifies batch rollback under a synthetic audit failure.
- Production counts remain Owner=0, owner_guard=0, active Admin=0, Global policy=0, Koin accounts=0, Koin ledger=0, Koin rounds=0. D1 Studio metadata rowsWritten=0; no production data was changed.

## Run 590 — production D1 schema and ledger parity refresh (2026-12-29 00:35 WIB)

- D1 UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; 24 tables; applied migration history ends at 0028.
- Read-only counts: owner_guard=0; active Admin=0; koin_accounts=0; koin_admin_operations=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0. admin_user_assignments absent; auth_epoch absent. koin_policy_control and system_control each have one row and is_paused=0.
- Production stake trigger still allows 100.00–100,000.00 Koin. The 50,000 cap migration 0032 is not live.
- Live policy/round triggers enforce PROBABILITY-only creation and payout snapshot bounds 1.85x–1.95x including stake. The legacy batch table has only a no-delete trigger; INSERT/UPDATE retirement guards are not live.
- All SQL was SELECT-only; rows_written=0; changed_db=false. No DML/DDL/migration was run.


## Run 591 — fresh production D1 inventory and cap/retirement trigger recheck (2026-12-29T01:30:31+07:00 Asia/Jakarta)

- D1 biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Direct sqlite_master query lists 24 tables. Cloudflare database-list metadata reported num_tables=0; this conflicts with direct schema inventory and is recorded as metadata inconsistency, not as an empty database.
- d1_migrations columns are id/name/applied_at; latest applied row is 28, 0028_winrate_multiplier_contract.sql. Migrations 0031/0032/0033 remain unapplied.
- users aggregate: 15 user-role accounts and one Admin with status=CLOSED; Owner count 0. owner_guard count 0. admin_user_assignments absent. auth_epoch absent from users and sessions.
- koin_accounts=0; koin_ledger=0; koin_rounds=0. No production Koin balance or round rows were exposed.
- koin_round_validate_stake_bounds still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin); approved 50,000.00 cap is not live.
- koin_policy_batches still has only a no-delete trigger; INSERT/UPDATE retirement guards remain absent. Koin round probability/payout/reservation/settlement triggers remain present, but the account/ledger/round tables have no production rows.
- Every D1 Studio query was SELECT-only or a read-only schema inspection; rowsWritten=0; changed_db=false. No migration or DML was executed.


### Run 591 final D1 policy-control SELECT addendum (2026-12-29)

- koin_policy_versions=0; enabled GLOBAL policies=0; koin_policy_audit=0; koin_policy_batches=0; koin_admin_operations=0.
- koin_policy_control contains one row with is_paused=0; system_control contains one row with is_paused=0. Both are currently unpaused, but no Global policy or Koin account exists.
- All queries were read-only; rowsWritten=0. No production mutation occurred.

## Run 592 — fresh production schema and ledger snapshot (2026-12-29T02:30:38+07:00 Asia/Jakarta)

- D1 biner-db UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: 28 applied migrations, latest 0028. Current-main migrations 0029–0033 are not live.
- Aggregate accounts: Admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11; Owner=0; active Admin=0. owner_guard=0; admin_user_assignments absent; auth_epoch absent from users and sessions.
- Koin tables: accounts=0, admin_operations=0, ledger=0, rounds=0, policy_versions=0, policy_audit=0, policy_batches=0. koin_policy_control and system_control are unpaused, but there is no effective Global policy.
- Production koin_rounds CHECK still permits only historical .vxc symbols; canonical symbols require migration 0030. Live stake trigger remains 100.00–100,000.00 Koin; migration 0032's 50,000.00 cap is not live.
- Table CHECK still includes BATCH_QUOTA. Probability-only policy/round triggers exist, but batch table INSERT/UPDATE retirement guards from migration 0033 are not live (only no-delete trigger exists).
- Migration 0031 Global 50.00% seed requires an active Admin/Owner actor; none exists in production, so the seed cannot create a policy yet.
- Read-only SELECT/schema evidence: rows_written=0; changed_db=false. Restore workflow #929 exported production D1 read-only, restored locally, applied current-main migrations and passed the restored-clone verifier; source/regression tests were still running at capture time.

### Run 592 restore completion addendum — 2026-12-29

- Restore workflow #929 completed SUCCESS: read-only production snapshot export; isolated local D1 restore; current-main migrations through 0033; integrity and foreign-key checks PASS; canonical symbol schema PASS; 50,000.00 Koin cap PASS; BATCH_QUOTA write retirement PASS.
- The restored clone has no active Admin/Owner actor. Verifier output: `GLOBAL_WINRATE_SEED_50: NO_ACTIVE_PRIVILEGED_ACTOR`, `GLOBAL_POLICY_STATE: NOT_CONFIGURED`, `GLOBAL_POLICY_ROWS: 0`, `ACTIVE_GLOBAL_POLICY_ROWS: 0`. This confirms the migration/restore path but also proves the initial Global policy is not created until Owner/Admin bootstrap is available.
- The local restore does not change production D1. Production remains at migration 0028 with the old symbol and 100,000.00 Koin cap constraints recorded above. rows_written=0; changed_db=false.

## Run 593 — live D1 parity and restored production-clone QA (2026-12-29T03:45:04+07:00 Asia/Jakarta)

- Live D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 application tables, latest applied migration 0028.
- Aggregate-only SELECT confirms Owner=0; owner_guard=0; Admin ACTIVE=0; Admin CLOSED=1; Member ACTIVE=4; Member CLOSED=11; Koin accounts/ledger/rounds/policy versions/policy audit/policy batches all 0.
- `admin_user_assignments` is absent; `auth_epoch` is absent from users and sessions.
- Production stake constraint remains 100.00–100,000.00 Koin; historical `.vxc` symbol constraints remain; BATCH_QUOTA remains permitted by legacy table CHECK constraints and production lacks the candidate INSERT/UPDATE batch-retirement guards.
- Exact candidate restore #936 exported production D1 read-only, verified migration 0028, restored only into isolated local D1, applied migrations through 0040, passed integrity/foreign-key/schema verification and all 499 tests. Restored clone was cleaned up.
- On that restored clone, the Owner/Admin/Global seed and Admin A/B assignment HTTP integration test passed. The first Owner-created Admin creates exactly one enabled 50.00% PROBABILITY Global policy with one immutable Admin-attributed audit event after migration 0031 correctly skipped because no active Admin existed in the snapshot.
- D1 Time Travel current bookmark lookup succeeded read-only: `000003bc-00000000-0000514f-3df49538643ee8238eda06e39b5f9c6c`. No Time Travel restore was performed; account plan/retention is BELUM DIKETAHUI.
- All production D1 reads were SELECT/PRAGMA; rows_written=0; changed_db=false.


## Run 594 — direct production schema/ledger parity recheck (2026-12-29T04:27:52+07:00 Asia/Jakarta)

- Direct sqlite_master inventory: 24 application tables; applied migration head remains 0028.
- Aggregate rows: Koin accounts 0; Admin operations 0; Koin ledger 0; rounds 0; policy versions 0; policy audit 0; policy batches 0.
- `koin_rounds` retains the historical `.vxc` symbol CHECK and legacy BATCH_QUOTA fields/check. The stake trigger still enforces 100.00–100,000.00 Koin; the approved 50,000.00 maximum is not live.
- `koin_policy_batches` has only a no-delete trigger. The INSERT/UPDATE retirement triggers are absent. Existing policy/round triggers reject non-PROBABILITY inserts, but this does not close direct batch-table writes.
- Owner/assignment parity: `owner_guard` exists with 0 rows; `admin_user_assignments` is absent; `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Production D1 migration history query confirms latest id 28 / `0028_winrate_multiplier_contract.sql`.
- SELECT/schema-only evidence: all D1 Studio query metadata reported rows_written=0. No DML/DDL/migration occurred.


## Run 596 — fresh production D1 schema and aggregate recheck (2026-12-29T06:26:26+07:00 Asia/Jakarta)

- Database metadata: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 tables, size 446,464 bytes.
- Applied migration history still ends at id 28: `0028_winrate_multiplier_contract.sql`.
- `owner_guard` exists but has 0 rows. `admin_user_assignments` table is absent.
- `users` columns do not include `auth_epoch`; `sessions` columns do not include `auth_epoch`.
- Aggregate-only counts: Owner=0; active Admin=0; closed Admin=1; Koin accounts=0; Koin ledger=0; Koin rounds=0; policy versions=0; policy audit=0.
- D1 Time Travel current bookmark retrieval succeeded. No restore or migration was run. Plan-specific retention remains BELUM DIKETAHUI.
- All queries were SELECT/PRAGMA only; each returned `rows_written=0` and `changed_db=false`.


## Run 599 — fresh production Koin schema, trigger and aggregate recheck (2026-12-29T10:31:08+07:00 Asia/Jakarta)

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables; latest applied migration 0028 (`0028_winrate_multiplier_contract.sql`).
- Fresh aggregate SELECT: Owner guard 0; Owner users 0; active Admins 0; Koin accounts 0; Admin operations 0; ledger 0; rounds 0; policy versions 0; policy audit 0. `admin_user_assignments` and `koin_topup_orders` are absent.
- Live `koin_policy_versions` and `koin_rounds` CHECK definitions still contain BATCH_QUOTA compatibility values. Insert triggers restrict new policy/round writes to PROBABILITY, but `koin_policy_batches` has only `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards are absent.
- `koin_round_validate_stake_bounds` still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 maximum. The live `koin_rounds.symbol` CHECK still lists legacy `.vxc` symbols.
- All queries were SELECT-only; metadata `rowsWritten=0`; no DML/DDL/migration occurred. Production parity remains NO-GO.

## Run 600 — live D1 trigger and migration parity (2026-12-29T11:27:18+07:00 Asia/Jakarta)

- Fresh D1 metadata: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 24 application tables. Fresh migration ledger SELECT: latest row id 28, `0028_winrate_multiplier_contract.sql`.
- Aggregate-only SELECT: Owner=0; active Admin=0; `owner_guard`=0; Koin accounts=0; Koin ledger=0; Koin rounds=0; policy versions=0; policy audit=0. No user PII was selected.
- Live trigger inventory includes `koin_policy_config_only_winrate`, `koin_round_probability_only`, and `koin_policy_batches_no_delete`. It does **not** include `koin_policy_batches_retired_insert`, `koin_policy_batches_retired_update`, `koin_policy_versions_probability_only_update`, `koin_rounds_probability_only_update`, or `koin_policy_versions_legacy_batch_immutable`.
- Therefore current production insert triggers constrain new policy/round inserts to PROBABILITY, but the legacy `koin_policy_batches` table still lacks direct INSERT/UPDATE retirement guards. Candidate migration `0040_retire_batch_quota_write_paths.sql:38–63` adds those batch-table guards and legacy-policy immutability; migration 0040 is not applied in production.
- Live `koin_round_validate_stake_bounds` trigger still caps new stakes at 10,000,000 cents (100,000.00 Koin). Candidate `migrations/0032_koin_max_stake_50000.sql` changes the cap to 5,000,000 cents (50,000.00 Koin); migration 0032 is not applied in production.
- Live `koin_rounds` retains legacy symbol and BATCH_QUOTA compatibility columns/checks. The production schema also lacks the Admin–Member assignment table and `auth_epoch` columns. Production parity remains **NO-GO**.
- All queries were SELECT-only; D1 Studio metadata reported `rows_written=0`. No DML, DDL, migration, restore or data mutation occurred.


## Run 601 — direct production D1 schema and cap verification (2026-12-29T12:30:24+07:00 Asia/Jakarta)

Fresh Cloudflare D1 SELECT/PRAGMA evidence (all queries: `rows_written=0`, `changed_db=false`):

- Applied migration count is 28; latest is `0028_winrate_multiplier_contract.sql`. No 003x/004x migration is present in `d1_migrations`.
- Role/status aggregate: 1 admin CLOSED, 4 user ACTIVE, 11 user CLOSED. No active Admin exists; 4 Member accounts are ACTIVE.
- `owner_guard` exists but contains 0 rows. `admin_user_assignments` is absent. `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Koin accounts, ledger, rounds, policy versions, policy audit, policy batches and Admin operations all contain 0 rows. `koin_policy_control` has one row with `is_paused=0`; it is not a policy seed.
- Live stake-bound trigger is `stake_cents <= 10000000` (100,000.00 Koin). Required 50,000.00 cap migration 0032 is not applied.
- Live `koin_rounds` still permits `BATCH_QUOTA` in its CHECK constraint and retains `batch_id/batch_position`; legacy `.vxc` symbol constraints remain.
- `koin_policy_batches` has 0 rows. Only `koin_policy_batches_no_delete` exists; INSERT/UPDATE retirement guards from migration 0040 are absent.
- D1 Time Travel bookmark GET succeeds. No production restore was attempted.

This direct snapshot supersedes any earlier wording that implied the `owner_guard` table itself was absent: the table exists, but it is empty. Production DB parity remains NO-GO.


## Run 602 migration chain and production schema parity (2026-12-29T13:27:31+07:00 Asia/Jakarta)

- Fresh D1 `d1_migrations` SELECT: 28 applied rows, latest 0028. Pending repository files are 0029, 0030, 0031, 0032, 0033, 0035, 0039 and 0040.
- Production stake trigger remains 100.00–100,000.00 Koin; candidate 0032 lowers only the new-round maximum to 50,000.00 Koin.
- Production has no Owner, no owner_guard row, no assignment table, no auth_epoch columns, no Global policy, and no batch retirement INSERT/UPDATE/DELETE guards. Koin accounts, Admin operations, ledger, rounds, policies, policy audit and legacy batch rows each have zero rows.
- Candidate 0031 is Admin-actor-only, unlike main's Admin-or-Owner actor selector. Candidate Owner Admin provisioning retries the idempotent 50.00% Global seed after the first Admin is created; G0-537 local QA validates the policy and audit actor.
- 0033 adds initial batch policy/table INSERT/UPDATE guards; 0040 completes batch policy/round INSERT/UPDATE and batch INSERT/UPDATE/DELETE guards and makes historical batch policy rows immutable. 0035 adds auth_epoch; 0039 adds exclusive Admin–Member assignment and enforcement.
- Candidate migration/restore tests passed on an isolated local clone of production 0028. No production DDL, DML, migration, provisioning, restore or ledger/round mutation occurred.

### Run 603 — direct production D1 schema and trigger verification

- Applied migration history remains 0028. Production D1 has 24 application tables.
- `users` has no `auth_epoch`; `sessions` has no `auth_epoch` or `revoked_at`. `admin_user_assignments` is absent. `owner_guard` exists but has 0 rows.
- Aggregates: Admin/CLOSED=1; Member/ACTIVE=4; Member/CLOSED=11; Owner=0. Koin accounts, Admin operations, ledger, rounds, policy versions, policy audit and policy batches all have 0 rows.
- `koin_policy_control` contains one row with `is_paused=0`. The live stake trigger maximum remains 10,000,000 cents (100,000.00 Koin).
- Current batch table has only the no-delete trigger. Existing 0028 policy and round insert triggers already enforce PROBABILITY, but batch-table INSERT/UPDATE and policy/round UPDATE retirement guards are absent. Candidate migration 0040 adds the complete retirement guards and archive immutability.
- D1 Studio statements were SELECT/PRAGMA only; every query reported `rowsWritten=0`. No production schema/data changed. See `evidence/run603-owner-auth-preflight-and-schema-aware-rollback-acceptance-20261229.md`.


## Run 606 — fresh production D1 schema and ledger snapshot (2026-12-29T17:00:27+07:00 Asia/Jakarta)

- Database: `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest `d1_migrations` row is ID 28, `0028_winrate_multiplier_contract.sql`.
- Read-only aggregate: Owner=0; `owner_guard`=0; active Admin=0; `koin_accounts`=0; `koin_ledger`=0; `koin_rounds`=0; `koin_policy_versions`=0; `koin_policy_batches`=0. The last count query reports `rowsRead=0`, `rowsWritten=0`.
- `users` has no `auth_epoch`; `sessions` has no `auth_epoch`; `admin_user_assignments` is absent from `sqlite_master`.
- Production `koin_round_validate_stake_bounds` still checks 10,000–10,000,000 cents (100.00–100,000.00 Koin). The approved 50,000.00 ceiling from migration 0032 is not live.
- `koin_policy_batches` still exists with only `koin_policy_batches_no_delete`; no INSERT or UPDATE retirement trigger is present. The table currently contains 0 rows. `koin_rounds` and `koin_policy_versions` schema checks still mention BATCH_QUOTA, while `koin_round_probability_only` and `koin_policy_config_only_winrate` triggers reject BATCH_QUOTA for new rounds/policy inserts. Full 0040 retirement guard is not live.
- Payout schema keeps `win_profit_percent` within 85–95 and `total_multiplier_bp` within 18500–19500; `target_winrate_bp` is separately constrained to 0–10000. This matches the 19 December separation of Admin Winrate from payout.
- Legacy tables remain present: `wallets`, `ledger`, `deposit_requests`, `withdrawal_requests`, and `exchange_trades`. Current-main Worker source routes the legacy money/Dipay/trading API family through the 410 retirement guard; deployed-v89 full parity remains unverified.
- All D1 inspection was SELECT-only. `rows_written=0`; `changed_db=false`. No DDL, DML, migration, provisioning, balance, ledger, round or settlement mutation occurred.

**Database/ledger gate:** NO-GO until migration parity, Owner/Admin setup, Global seed, stake cap, BATCH_QUOTA retirement and deployed Worker/API parity are proven through approved QA and release evidence.


## Run 607 — production D1 schema, triggers and ledger recheck (2026-12-29T17:30:19+07:00 Asia/Jakarta)

- D1 biner-db / DB binding / UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Applied migration ledger: 28 rows; latest 0028_winrate_multiplier_contract.sql. Migrations 0031/0032 and candidate 0035/0039/0040 remain unapplied.
- Selected Koin schema uses integer cents: koin_accounts stores available_cents/reserved_cents; koin_ledger stores available/reserved deltas, post-event balances and a unique per-user idempotency key. Ledger update/delete triggers are present.
- koin_rounds has reservation and settlement triggers; its stake validation still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin). The 50,000.00 maximum is not live.
- Production counts: koin_accounts=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0. Owner=0; owner_guard=0; active Admin=0.
- users and sessions have no auth_epoch columns; admin_user_assignments is absent.
- koin_policy_batches has only koin_policy_batches_no_delete. INSERT and UPDATE retirement guards are absent. The policy/round table CHECK constraints still mention BATCH_QUOTA; the current round insert trigger rejects batch-mode rounds, but the archive table remains writable through missing guards.
- koin_policy_control and system_control each contain one row. Their current values were not read in this run.
- Production user aggregate: Admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11.
- D1 Studio used SELECT/PRAGMA only; direct D1 Query API confirms changed_db=false and rows_written=0. No migration, DDL or DML was run.

## Run 615 — production D1 trigger and pause-state recheck (2026-12-29T22:41:00+07:00 Asia/Jakarta)

- Applied migrations remain 1–28; latest `0028_winrate_multiplier_contract.sql`. Migrations 0031 Global 50% seed, 0032 50,000.00 stake cap, and 0033 BATCH archive write guards are not live.
- `koin_policy_control.is_paused=0` and `system_control.is_paused=0`; no Global policy row exists. Koin account/ledger/round/policy/audit/batch tables remain empty.
- `koin_policy_batches` has exactly one trigger: `koin_policy_batches_no_delete`. INSERT and UPDATE guards are absent in production. Main migration `0033_retire_batch_policy_writes.sql` adds both guards and preserves historical rows, but remains unapplied.
- Production stake trigger still permits up to 100,000.00 Koin; 50,000.00 is not live.
- `owner_guard` exists with zero rows; `admin_user_assignments` and `auth_epoch` are absent.
- D1 Studio used SELECT-only reads. `rowsWritten=0`; `changed_db=false`; no migration, DDL or DML was executed.

Full evidence: `docs/gate0/evidence/run615-exact-head-ci-and-release-blocker-recheck-20261229.md`.

## Run 616 — exact production schema and data recheck (2026-12-29T23:22:09+07:00 Asia/Jakarta)

- D1 database version is `production`; `d1_migrations` latest record is id 28, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- Production `users` has no `auth_epoch`; `sessions` has no `auth_epoch`; `admin_user_assignments` table is absent.
- `owner_guard` table exists but contains 0 rows.
- Role/status aggregate: Admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11; no Owner role row.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches` each contain 0 rows.
- Candidate assignment/auth migrations remain unapplied in production. No production migration/DDL/DML was run.
- D1 Studio steps were SELECT/PRAGMA only; every step reports `rowsWritten=0`; database change flag `changed_db=false`.
- Full evidence: `docs/gate0/evidence/run616-exact-head-ci-owner-custody-and-protected-release-gate-20261229.md`.


## Run 618 production D1 schema / trigger recheck — 2026-12-30T01:30:09+07:00

- Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, file size 446,464 bytes. Direct `sqlite_master` SELECT counted 25 tables; Cloudflare list metadata returned `num_tables=0`, a metadata discrepancy.
- Applied migration head remains `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11). Migrations 0029, 0030, 0031, 0032 and 0033 are absent.
- Owner/Koin read-only counts: `owner_guard=0`, Owner users=0, Koin accounts=0, Koin ledger=0, Koin rounds=0, policy versions=0, policy audit=0. `admin_user_assignments` and `users.auth_epoch` are absent.
- The live `koin_rounds` symbol CHECK still accepts legacy `.vxc` symbols only; the four canonical symbols require unapplied migration 0030.
- Live trigger `koin_round_validate_stake_bounds` sets maximum 10,000,000 cents (100,000.00 Koin), not the approved 50,000.00 cap. Migration 0032 is absent.
- Live trigger `koin_round_probability_only` rejects non-PROBABILITY round inserts and any batch ID/position. Live trigger `koin_policy_config_only_winrate` rejects GLOBAL batch mode and PER_USER distribution/batch fields.
- `koin_policy_batches` remains present with a no-delete trigger only. No no-insert/no-update guard exists in the complete live trigger list; migration 0033 retirement guards are absent. API source is PROBABILITY-only, but direct database write protection is incomplete.
- Legacy `wallets`, `ledger`, `deposit_requests`, `withdrawal_requests` and `exchange_trades` tables remain present. Their row counts were not queried; no personal rows were read.
- All queries were SELECT-only. D1 metadata consistently returned `rows_written=0`, `changed_db=false`.

**Decision:** production schema parity remains NO-GO. Evidence: `docs/gate0/evidence/run618-market-reference-live-schema-release-guard-20261230.md`.


## Run 619 — exact production schema and migration recheck (2026-12-30T02:30:02+07:00 Asia/Jakarta)

- Direct `sqlite_master` SELECT returns 26 table objects; `d1_migrations` contains 28 rows, latest ID 28: `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11).
- Koin table counts: accounts=0, ledger=0, admin operations=0, policy versions=0, policy audit=0, policy batches=0, rounds=0. `koin_policy_control` has singleton row `is_paused=0`.
- Live `koin_rounds.symbol` CHECK remains legacy `.vxc` only. Stake trigger remains 100.00–100,000.00 Koin. Canonical symbols and 50,000.00 maximum are not live.
- Schema checks still contain BATCH_QUOTA compatibility branches. Live insert triggers reject non-PROBABILITY Global policy and BATCH_QUOTA round creation; `koin_policy_batches` still has only a no-delete trigger, without INSERT/UPDATE retirement guards.
- Legacy finance tables `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `wallets`, and `ledger` each have 0 rows but remain present in schema.
- Owner guard=0 and Owner users=0. `users.auth_epoch`, `sessions.auth_epoch`, and `admin_user_assignments` are absent.
- All SQL was SELECT-only; rowsWritten=0; changed_db=false. Full evidence: `docs/gate0/evidence/run619-owner-custody-d1-schema-and-pr170-ci-root-cause-20261230.md`.


### Run 619 seed precondition

- Main migration `0031_seed_global_winrate_50.sql` requires an ACTIVE `admin` or `owner` row as the actor for its Global policy and audit inserts.
- Production SELECT shows `active_admin_or_owner=0` (Admin/CLOSED=1; Owner=0). If 0031 is applied before an authorized active actor exists, its SELECT-driven seed will insert neither Global policy nor audit event. This is a concrete dependency for migration planning and remains NO-GO; no migration was run.


### Run 619 D1 metadata reconciliation

- Cloudflare Get D1 Database confirms `version=production`, `num_tables=24`, file size 446,464 bytes, region APAC; current Time Travel bookmark is available.
- Direct `sqlite_master` reports 26 table rows, which includes the internal `_cf_KV` and `sqlite_sequence` tables. Excluding these two system tables reconciles to the API's 24 application tables. The earlier metadata-count discrepancy is resolved.
- Subscription/plan lookup remains blocked by HTTP 403 requiring `billing:read`; actual Time Travel retention remains BELUM DIKETAHUI. No restore or database mutation was attempted.


## Run 620 — fresh production D1 counts, triggers and cap

- Applied migration history: 28 rows, latest `0028_winrate_multiplier_contract.sql`; 0029–0033 are not applied.
- Role/status aggregate: `admin/CLOSED=1`, `user/ACTIVE=4`, `user/CLOSED=11`, `owner=0`.
- Current Koin row counts: `koin_accounts=0`, `koin_admin_operations=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`; `owner_guard=0`.
- Current production trigger inventory includes `koin_round_probability_only`, `koin_policy_batches_no_delete`, and the round reservation/settlement guards. It does not include `koin_policy_distribution_probability_only` or batch INSERT/UPDATE retirement guards from migration 0033.
- Live `koin_round_validate_stake_bounds` trigger still allows `stake_cents <= 10000000` (100,000.00 Koin). Migration 0032's approved cap is 5,000,000 cents (50,000.00 Koin) and is not live.
- The round INSERT trigger's PROBABILITY check does not retire writes to the policy/batch tables. Migration 0033 is required for those guards.
- Legacy `wallets` / `ledger` and deposit/withdrawal/exchange tables remain in schema; no new Koin data is present.
- Every D1 query was SELECT-only; `rows_written=0`, `changed_db=false`. No migration/DDL/DML or restore was run.
- Evidence: `docs/gate0/evidence/run620-exact-head-ci-d1-production-owner-custody-recheck-20261230.md`.

## Run 621 — direct D1 schema and row-count recheck

- Applied migration head remains `0028_winrate_multiplier_contract.sql`; 0030 canonical symbols, 0031 Global seed, 0032 50,000 cap, 0033 batch write retirement, 0035 auth_epoch, 0039 assignment and 0040 final batch retirement are not applied in production.
- D1 metadata: `version=production`, 24 application tables, 446,464 bytes; current Time Travel bookmark exists.
- Aggregate role/status: users total 16; Admin/CLOSED=1, user/ACTIVE=4, user/CLOSED=11, Owner=0.
- Row counts: `owner_guard=0`, `koin_accounts=0`, `koin_admin_operations=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`.
- Schema probes: `users.auth_epoch` absent; `sessions.auth_epoch` absent; `admin_user_assignments` absent.
- Production `koin_policy_batches` has only `koin_policy_batches_no_delete`; no INSERT or UPDATE retirement trigger is present.
- Live `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin). Migration 0032's 5,000,000-cent maximum is not live.
- Every D1 request was SELECT-only; the aggregate query reports `rows_written=0`, `changed_db=false`. No migration, DDL, DML, restore or provisioning occurred.
- Evidence: `docs/gate0/evidence/run621-live-d1-exact-head-restore-and-owner-custody-recheck-20261230.md`.


## Run 622 live D1 snapshot — 2026-12-30T05:27:19+07:00

Evidence: `docs/gate0/evidence/run622-exact-head-restore-owner-global50-d1-retention-recheck-20261230.md`.

- D1 `biner-db` / binding `DB` / UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables; applied migration head 0028.
- Current aggregate: 16 users; Admin/CLOSED 1; user/ACTIVE 4; user/CLOSED 11; Owner 0; `owner_guard` 0.
- Koin accounts, Admin operations, Koin ledger, rounds, policy versions, policy audit and policy batches are all 0 rows. Legacy `wallets`, `ledger`, deposits, withdrawals and exchange trades are also 0 rows.
- `koin_round_validate_stake_bounds` remains 100.00–100,000.00 Koin. `koin_policy_batches_no_delete` exists, but no batch-table INSERT/UPDATE retirement trigger is present. Existing policy/round insert guards require PROBABILITY; full migration-0033 table retirement is not applied.
- `users.auth_epoch`, `sessions.auth_epoch` and `admin_user_assignments` remain absent.
- All queries were SELECT-only; `rows_written=0`, `changed_db=false`. A prior Run 462 note reported 18 wallet rows; the current direct count is 0 and the intervening cause is BELUM DIKETAHUI.


## Run 623 — exact production D1 schema and migration recheck (2026-12-30T06:28:45+07:00)

- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production storage; applied migration head remains `0028_winrate_multiplier_contract.sql`.
- Migrations 0030 canonical market symbols, 0031 Global 50 seed, 0032 max stake 50,000 and 0033 batch write retirement exist on main but are not applied in production.
- Owner users=0; `owner_guard` rows=0; active Admin=0. `users.auth_epoch`, `sessions.auth_epoch`, and `admin_user_assignments` remain absent.
- Koin account/admin-operation/ledger/round/policy-version/policy-audit/policy-batch row counts remain zero.
- Live stake trigger remains 10,000–10,000,000 cents (100.00–100,000.00 Koin). `koin_policy_batches` has only a no-delete trigger; INSERT/UPDATE retirement guards are absent.
- Production SQL was SELECT-only; every returned query meta showed `rows_written=0`, `changed_db=false`. A 20-day-old Time Travel bookmark lookup returned a bookmark; no restore was attempted.
- Evidence: `docs/gate0/evidence/run623-owner-custody-release-protection-recheck-20261230.md`.


## Run 625 — production D1 schema and aggregate recheck (2026-12-30T08:25:11+07:00)

- Cloudflare D1 GET detail confirms biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, version production, 24 application tables, file size 446,464 bytes.
- Aggregate SELECT: active Admin 0; active Owner 0; active Member 4; owner_guard rows 0; Koin accounts 0; Koin ledger rows 0; Koin rounds 0; Koin policy versions 0; Koin policy audit rows 0; Koin policy batches 0; legacy wallet rows 0; legacy ledger rows 0.
- Schema SELECT: admin_user_assignments absent; users.auth_epoch absent; sessions.auth_epoch absent; batch policy INSERT/UPDATE retirement triggers absent; assignment triggers absent. Koin policy pause=0 and system pause=0.
- Applied migration head remains 0028. Existing Koin round probability-only insert guard remains, but production stake ceiling is still 100,000.00 Koin and the BATCH_QUOTA compatibility schema/write-guard gap remains. Migrations 0031 Global seed and 0032 50,000 cap are not live.
- Query metadata: rows_read=392, rows_written=0, changed_db=false. All statements were SELECT-only. No DDL, DML, migration, restore or provisioning occurred.
- Current zero legacy-wallet count is consistent with Run 622/623 and differs from an older Run 462 count of 18; historical cause remains BELUM DIKETAHUI.

Evidence: docs/gate0/evidence/run625-live-production-d1-and-market-api-acceptance-20261230.md.

## Run 627 — fresh production schema/trigger parity

- D1 has 24 application tables; migration head remains 0028.
- Aggregate: Admin/CLOSED=1; User/ACTIVE=4; User/CLOSED=11; Owner=0; owner_guard=0. Koin accounts/ledger/rounds/policy versions/policy audit/batches/Admin operations=0; policy_control=1; system_control=1; wallets=0.
- Production stake trigger permits 10,000,000 cents (100,000.00 Koin); main migration 0032 lowers it to 5,000,000 cents (50,000.00 Koin).
- Production batch table has only no-delete trigger; INSERT/UPDATE retirement guards absent. Admin operation trigger has no Admin–Member assignment check.
- Main migrations 0029–0033 and candidate migrations 0035/0039/0040 remain unapplied in production.
- 0028 production triggers already enforce PROBABILITY-only round inserts and r=85–95 / total multiplier 1.85x–1.95x settlement arithmetic.
- Evidence: docs/gate0/evidence/run627-current-main-production-migration-parity-owner-review-market-rights-20261230.md.


## Run 628 live D1 verification — 2026-12-30

- D1 detail: production, 24 application tables, 446,464 bytes; applied migration head remains `0028_winrate_multiplier_contract.sql`.
- Read-only aggregate: Koin accounts, Admin operations, ledger, rounds, policy versions, policy audit and policy batches all 0 rows.
- Current stake trigger remains 100.00–100,000.00 Koin; migration 0032's 50,000.00 cap is not applied.
- Existing 0028 triggers enforce PROBABILITY-only policy/round inserts and the corrected 85–95 profit component / 1.85x–1.95x total-return range. The batch table has only a no-delete trigger; final 0033/0040 retirement guards are not live.
- All SQL was SELECT-only. Each successful query reported `rows_written=0`, `changed_db=false`. No schema/data mutation occurred.
- Evidence: `docs/gate0/evidence/run628-migration-owner-release-parity-20261230.md`.

## Run 630 — production schema, ledger and policy trigger snapshot (2026-12-30T13:30:57+07:00 Asia/Jakarta)

- Direct `sqlite_master` inspection confirms 24 application tables and the current production trigger set.
- `koin_round_probability_only` and `koin_round_validate_settlement` are present; migration 0028 therefore already enforces PROBABILITY-only new rounds and the 0.85–0.95 profit component / 1.85x–1.95x total return contract.
- `koin_round_validate_stake_bounds` still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin). Main migration `0032_koin_max_stake_50000.sql` is present but not applied.
- `koin_policy_batches` remains in the compatibility schema and has only `koin_policy_batches_no_delete`; production INSERT/UPDATE retirement guards are absent. Main migration `0033_retire_batch_policy_writes.sql` defines both guards but is not applied.
- Owner/ledger/round/policy data counts are all zero. The Koin account, ledger and round tables therefore do not yet provide live production acceptance evidence.
- No account balance, ledger event, round, outcome, settlement, user or schema was changed. SELECT/PRAGMA metadata: `rows_written=0`, `changed_db=false`.



## Run 633 — production schema parity refresh (2026-12-30T16:29:18+07:00 Asia/Jakarta)

Fresh Cloudflare D1 read-only inspection of biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485 reconfirmed migration head 0028 and these source-level schema facts:

- koin_accounts stores materialized available_cents and reserved_cents; koin_ledger stores immutable events and resulting balances. Production currently has zero rows in both tables and zero koin_rounds.
- Reservation/settlement triggers exist: koin_round_reserve_stake, koin_round_apply_settlement, and koin_round_validate_settlement; koin_ledger_no_update and koin_ledger_no_delete enforce ledger immutability.
- koin_round_validate_stake_bounds still accepts 10,000–10,000,000 cents (100.00–100,000.00 Koin). The approved 50,000.00 cap is not present in production; migration 0032 is not applied.
- koin_rounds.symbol still has the six legacy .vxc symbols. Canonical four-symbol constraint migration 0030 is not applied.
- koin_policy_versions retains legacy BATCH_QUOTA in its table CHECK constraint, while koin_policy_config_only_winrate rejects non-PROBABILITY Global policy inserts and koin_round_probability_only rejects non-PROBABILITY round inserts and non-null batch identifiers. koin_policy_batches remains present with a no-delete trigger; INSERT/UPDATE retirement guards are not present in this production schema snapshot.
- Applied migration head is 0028_winrate_multiplier_contract.sql; migrations 0029–0033, including Global seed 0031, canonical symbols 0030, 50,000 cap 0032 and batch retirement 0033, are not live.
- owner_guard=0, koin_accounts=0, koin_ledger=0, koin_rounds=0; no active Admin or Owner row exists. Aggregate-only queries returned no PII.
- Direct D1 Query API metadata: changed_db=false, changes=0, rows_written=0. All statements were SELECT-only.

## Run 634 — actual production D1 schema and identity parity (2026-12-30T17:28:17+07:00 Asia/Jakarta)

- Reopened Cloudflare D1 biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, through read-only D1 Studio. The table inventory contains 23 application tables plus d1_migrations; Cloudflare internal _cf_KV is also present in sqlite_master.
- Applied migration count is 28; latest is 0028_winrate_multiplier_contract.sql.
- Aggregate SELECT result: Owner users=0, active Admin=0, owner_guard=0, admin_user_assignments absent, and Koin accounts/ledger/rounds/policy versions/policy audit all 0 rows. No account-level PII was selected.
- Actual users and sessions table definitions have no auth_epoch columns. Assignment/auth-generation candidate schema is not live.
- Existing koin_policy_batches remains with a no-delete trigger only; INSERT/UPDATE retirement guards are absent. Legacy BATCH fields remain in table CHECK constraints. Current policy/round triggers reject non-PROBABILITY inserts, but the archive table is not fully write-retired at the D1 layer.
- koin_round_validate_stake_bounds still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin); migration 0032's 50,000.00 cap is not applied. koin_rounds.symbol retains six legacy .vxc symbols; migration 0030 is not applied.
- koin_accounts, koin_ledger, koin_rounds, policy versions and policy audit have zero production rows. No live balance/ledger/round settlement acceptance can be inferred.
- D1 Studio executed SELECT-only statements and reported rowsWritten=0. No DML, DDL, migration, provisioning or restore occurred.
- Evidence: evidence/run634-api-inventory-owner-session-reconciliation-20261230.md.

## Run 635 - actual production schema recheck

Production D1 biner-db (25ca82bc-ff0a-48ef-8a53-71cfa9832485) reports migration head 0028. users.auth_epoch and sessions.auth_epoch are absent; admin_user_assignments is absent. owner_guard exists with 0 rows. Read-only aggregate counts are 0 for koin_accounts, koin_admin_operations, koin_ledger, koin_rounds, koin_policy_versions and koin_policy_audit. system_control and koin_policy_control are both unpaused; no triggers were found on either table. rows_written=0; changed_db=false. Retained batch compatibility table/columns remain present in the live schema and are not evidence of an active BATCH_QUOTA policy.


## Run 636 — production D1 schema, Owner and write-guard recheck

- Fresh Cloudflare D1 inventory: 24 application tables. `d1_migrations` confirms the latest applied migration is `0028_winrate_multiplier_contract.sql` (id 28, applied 2026-12-15 04:30:11). Current main has migrations 0029–0033; candidate PR #170 additionally has 0035, 0039 and 0040. None after 0028 is live in production.
- `users` has 14 columns and no `auth_epoch`; `sessions` has 4 columns and no `auth_epoch`. `admin_user_assignments` is absent. `owner_guard` exists with 0 rows. Aggregate role/status counts: one Admin/CLOSED, five user/ACTIVE, eleven user/CLOSED; no Owner or active Admin.
- Production Koin row counts: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`.
- Actual `koin_round_validate_stake_bounds` trigger permits up to 10,000,000 cents = 100,000.00 Koin. The final 50,000.00 Koin cap from migration 0032 is not live.
- `koin_round_probability_only` is present and rejects non-PROBABILITY rounds, non-null batch fields, client-supplied payout fields, and invalid total payout snapshot bounds (18,500–19,500 basis points). `koin_policy_distribution_probability_only` is absent.
- Only one trigger currently references the batch table: `koin_policy_batches_no_delete`. Production has no batch INSERT/UPDATE retirement guards. Candidate migration 0040 adds policy/round INSERT+UPDATE guards and batch INSERT+UPDATE+DELETE guards; it remains unapplied.
- Migration 0031 seeds the initial 50.00% Global policy only when an active Admin actor exists. The only production Admin is CLOSED, and policy-version count is zero; no production Global policy exists.
- Read-only D1 evidence: `rows_written=0`, `changed_db=false`. No migration, DDL, DML, provisioning, balance, ledger, round or settlement write occurred.


## Run 637 — direct production D1 schema and trigger recheck (2026-12-30T20:24:00+07:00 Asia/Jakarta)

Read-only Cloudflare D1 inspection against `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`:

- 24 tables present; `d1_migrations` latest row is id 28, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- `users` has no `auth_epoch`; `sessions` has no `auth_epoch`; table `admin_user_assignments` is absent.
- `owner_guard` exists but contains 0 rows. Role/status counts: admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11. No personal identifiers were selected.
- `koin_accounts`=0, `koin_ledger`=0, `koin_rounds`=0, `koin_policy_versions`=0 rows.
- Existing triggers: `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policy and non-null batch_size; `koin_round_probability_only` rejects non-PROBABILITY and non-null batch_id/batch_position on new rounds; payout snapshot validation enforces win profit 85–95 and total multiplier 18,500–19,500 basis points.
- Production stake trigger `koin_round_validate_stake_bounds` still allows 10,000–10,000,000 cents = 100.00–100,000.00 Koin. Final ceiling 50,000.00 Koin is not live.
- `koin_policy_batches` still exists. The only batch-related trigger returned by the read-only trigger inventory is `koin_policy_batches_no_delete`; no INSERT/UPDATE retirement trigger was found. New policy/round triggers reject batch fields, but direct batch-table write retirement is not fully enforced in production.
- `koin_policy_versions` still has nullable `batch_size`; `koin_rounds` retains batch_id/batch_position compatibility columns. Their presence is not evidence that BATCH_QUOTA is active, but the production write-path retirement guard is incomplete.

All queries were SELECT/PRAGMA only. Rows written: 0; database changed: false.


## Run 638 — live production D1 recheck (2026-12-30T21:29:45+07:00 Asia/Jakarta)

- `d1_migrations` latest row remains id 28, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- Direct read-only schema query reconfirmed `users` and `sessions` lack `auth_epoch`; `admin_user_assignments` is absent. `owner_guard` row count is 0.
- Aggregate role/status counts remain admin/CLOSED=1, user/ACTIVE=5, user/CLOSED=11.
- Direct count query returned 0 for `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and legacy `koin_policy_batches`.
- No production schema or data changed. SELECT-only D1 query metadata reports `rowsWritten=0`; no migration, DDL, DML, provisioning, balance, ledger, round or settlement mutation occurred.

## Run 638E — deployed Worker/D1 versus current-main contract

- Production D1 `koin_rounds.symbol` CHECK still allows historical broker symbols `BTCUSD.vxc`, `ETHUSD.vxc`, `XAUUSD.vxc`, `EURUSD.vxc`, `CADJPY.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`; it does not allow canonical `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`.
- Production D1 `koin_round_validate_stake_bounds` still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin). Current main `src/koin-engine.js:197-205` validates the four canonical symbols and caps stake at 5,000,000 cents (50,000.00 Koin).
- Main migration `0030_koin_canonical_market_reference_symbols.sql` expands the symbol CHECK while preserving historical symbols. Main migration `0032_koin_max_stake_50000.sql` lowers the new-round cap to 5,000,000 cents. Neither is applied in production D1 0028.
- Main migration `0031_seed_global_winrate_50.sql` seeds 5,000 bp (50.00%) only when an active Admin/Owner actor exists. Production currently has no active Admin or Owner, so the seed's actor SELECT would return no row even if migration 0031 were run before custody is established.
- Active Worker v89 source uses the old `.vxc` symbol identifiers and `100000 * 100` maximum stake, matching D1 0028 but not the current product contract. Production Worker and D1 are internally aligned to the obsolete 100,000 cap/old symbols, not current main.


## Run 639 — fresh production D1 schema/auth snapshot (2026-12-30T22:26:05+07:00 Asia/Jakarta)

- Reopened the exact Library archive `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 verified as `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Root README and `00_PANDUAN/00_MASTER_PLAN.md` were read. BOS's 15/19 December overrides remain authoritative for the exact amended fields.
- Fresh read-only Cloudflare D1 `sqlite_master` inventory returned 124 table/index/trigger rows. The latest applied migration remains `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11). No migration after 0028 was observed in `d1_migrations`.
- Production `users` has no `auth_epoch`; `sessions` has no `auth_epoch`; `admin_user_assignments` is absent. The `owner_guard` table exists but has zero rows.
- Aggregate custody/policy query returned zero Owner guard rows, zero Owner users, zero active Admin users, and zero enabled Global policy rows. No identifiers or personal records were selected.
- Legacy schema tables remain present, including `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `wallets`, and legacy `ledger`. Their continued presence is a schema fact, not proof that current UI/API uses them; full legacy data/route retirement remains separately evidenced.
- All D1 calls were SELECT-only. Query metadata: `rowsWritten=0`; no DDL, DML, migration, provisioning, balance, ledger, round or settlement change occurred.

## Run 643 — production round constraint and reserve-trigger evidence

- Fresh read-only query of production `sqlite_master` returned the exact `koin_rounds` definition and two triggers. `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents, equivalent to 100.00–100,000.00 Koin. The approved maximum is 50,000.00 Koin; migration 0032 is not live.
- Production `koin_rounds` still permits `distribution_mode='BATCH_QUOTA'`, `batch_id` and `batch_position` under its CHECK constraint. This proves the old schema still accepts the retired mode; it does not prove the current Worker actively writes it. Runtime retirement and migration 0040 still require separate evidence.
- The same table's symbol CHECK still lists legacy `.vxc` symbols. Current-main canonical symbol mapping is not reflected in this production schema snapshot.
- `koin_round_reserve_stake` is an AFTER INSERT trigger that subtracts stake from available, adds it to reserved, and inserts a `ROUND_RESERVED` Koin ledger event. This confirms the production reservation semantics at migration 0028.
- Schema constraints include `payout_factor_bp` 85–95, `win_profit_percent` 85–95 and `total_multiplier_bp` 18,500–19,500. These numeric bounds are consistent with BOS's 0.85–0.95 profit component and 1.85x–1.95x total return; the column label `payout_factor_bp` remains semantically ambiguous and needs source-level mapping before functional changes.
- Query metadata: rowsRead=127, rowsWritten=0; changed_db=false.

## Run 645 production D1 snapshot — 2026-12-30T23:32:56+07:00

Database biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, remains at migration 0028. SELECT-only aggregate:
- users total 17: admin/CLOSED 1; user/ACTIVE 5; user/CLOSED 11; Owner 0.
- owner_guard exists with 0 rows; admin_user_assignments absent; users.auth_epoch absent; sessions.auth_epoch absent.
- koin_accounts 0; koin_admin_operations 0; koin_ledger 0; koin_rounds 0; koin_policy_versions 0; koin_policy_audit 0; koin_policy_batches 0.
- Live stake trigger permits 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000 cents (50,000.00 Koin).
- koin_rounds symbol CHECK still uses legacy .vxc symbols; canonical symbol migration 0030 is not applied.
- koin_policy_config_only_winrate and koin_round_probability_only triggers reject non-PROBABILITY policy/round inserts and enforce payout snapshot bounds. Historical BATCH_QUOTA columns/table remain, but these triggers reject new batch-mode writes; migration 0040 complete retirement guards are not live.

All D1 statements were SELECT/PRAGMA only. Query metadata: rows_written=0, changed_db=false. No production migration, DDL or DML occurred.


## Run 647 — direct production D1 schema and ledger recheck (2026-12-31T01:32:16+07:00 Asia/Jakarta)

- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration history ends at `0028_winrate_multiplier_contract.sql`.
- `sqlite_master` confirms `admin_user_assignments` absent. `PRAGMA table_info(users)` and `PRAGMA table_info(sessions)` show no `auth_epoch` column.
- Read-only aggregates: Owner=0; active Admin=0; owner_guard=0; Koin accounts=0; Koin ledger=0; Koin rounds=0; policy versions=0; policy audit=0; batch policy rows=0.
- `koin_rounds` table CHECK still lists `PROBABILITY` and `BATCH_QUOTA`; the `koin_round_probability_only` BEFORE INSERT trigger rejects any mode other than PROBABILITY and rejects batch identifiers/positions. Runtime insert is therefore blocked for batch, but the persisted schema contract still contains the retired mode and the empty legacy batch table remains.
- `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin). Approved maximum is 50,000.00 Koin; production parity is not met.
- `koin_round_reserve_stake` moves available to reserved and appends ROUND_RESERVED; `koin_round_apply_settlement` releases reserved stake and credits total payout only for MENANG. These are trigger definitions, not evidence of live settled rounds; current Koin account/ledger/round counts are zero.
- Legacy round symbol CHECK contains `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`, not the four Market Reference pairs. Market Reference mapping remains a separate UI/provider acceptance item.
- All SQL was SELECT/PRAGMA only; every D1 query reported rows_written=0 and changed_db=false. No migration/DDL/DML executed. Evidence: `evidence/run647-live-readonly-branch-protection-pr-recheck-20261231.md`.

## Run 648 — direct production D1 schema and ledger snapshot (2026-12-31T02:31+07:00 Asia/Jakarta)

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration history ends at 0028.
- Aggregate users: admin/CLOSED=1, user/ACTIVE=5, user/CLOSED=11; Owner=0, active Admin=0. `owner_guard` rows=0.
- `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent.
- Koin accounts/operations/ledger/rounds/policy versions/policy audit/batch rows all 0. Legacy wallet/ledger/deposit/withdrawal/exchange rows all 0.
- Stake trigger enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin); approved cap is 5,000,000 cents. Production `koin_policy_versions` CHECK still permits BATCH_QUOTA.
- Reserve trigger semantics: available decreases, reserved increases, and `ROUND_RESERVED` is inserted. There are no production Koin rows to reconcile.
- SELECT/PRAGMA only; rows_written=0; changed_db=false. Evidence: `evidence/run648-live-d1-owner-candidate-qa-public-baseline-20261231.md`.

## Run 649 — production D1 schema and row-count recheck

- Applied migration history is exactly 0001–0028; latest `0028_winrate_multiplier_contract.sql`.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, and `koin_admin_operations` each contain 0 rows. Available/reserved totals are 0.
- Legacy `wallets`, `ledger`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `idempotency_requests`, and `user_notifications` each contain 0 rows but their tables remain present.
- `koin_rounds` still checks legacy .vxc symbols and permits 100,000.00 Koin in trigger `koin_round_validate_stake_bounds`; expected cap is 50,000.00. Its table CHECK still lists BATCH_QUOTA, while `koin_round_probability_only` rejects new batch-mode inserts. The policy trigger `koin_policy_config_only_winrate` also rejects BATCH_QUOTA.
- Balance source is materialized `koin_accounts.available_cents/reserved_cents`, with immutable deltas and after-balances in `koin_ledger`. No production account or ledger row exists. All queries were read-only; rows_written=0; changed_db=false.

## Run 650 — migration/ledger candidate evidence

- Candidate merge commit `63895459598805640eb760824762b565e6a52e30` now contains the latest mainline migrations plus PR #170 auth/assignment migrations 0035, 0039 and 0040.
- `migrations/0039_admin_user_assignments.sql` creates one active Admin assignment per Member, immutable release history, Admin-only Koin operation/policy/audit triggers. Existing Members are not auto-distributed.
- Koin account creation and ledger provisioning are triggered by an append-only `koin_admin_operations` PROVISION record; initial account state is zero before Admin provisioning.
- `koin_accounts` is the materialized available/reserved balance; `koin_ledger` is the append-only event history; round triggers reserve stake and apply one settlement. Internal unit is integer cents (100 subunits per Koin), not Rupiah.
- QA workflow #52835778030 has completed the full migration-history application to isolated local D1 successfully. Source regression portion is still running.
- Production D1 remains at 0028 with zero Koin policy/account/ledger/round rows at the last read-only snapshot. No production migration or DML was executed; `rows_written=0`, `changed_db=false`.



## Run 653 live D1 read-only recheck

- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, Worker binding `DB`; Cloudflare metadata reports 24 tables.
- Applied migration head is 0028 (`0028_winrate_multiplier_contract.sql`, 2026-12-15 04:30:11). Migration 0031 Global seed, 0032 50,000 cap, auth generation and Admin assignment schema are not applied.
- `admin_user_assignments` is absent; `users.auth_epoch` and `sessions.auth_epoch` are absent. `owner_guard` has 0 rows.
- Counts: Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy audit 0.
- User role/status aggregate: 5 ACTIVE users, 11 CLOSED users, 1 CLOSED Admin, 0 Owner.
- Successful D1 metadata queries: `rows_written=0`, `changed_db=false`. All statements were SELECT/metadata inspection. No production data or schema changed.
- Gate 0 remains NO-GO; candidate migration tests remain isolated to local D1.

Evidence: `evidence/run653-exact-head-restore-retry-auth-contract-live-d1-20261231.md`.

## Run 654 — production trigger and schema parity recheck (2026-12-31T06:30:48+07:00 Asia/Jakarta)

- Applied migration head remains 0028; migration 0030 canonical symbol schema, 0031 Global 50 seed, 0032 50,000 cap and 0033 batch-write retirement are not applied.
- Actual production round symbol CHECK still permits legacy .vxc symbols; current main validation accepts BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. New canonical-symbol rounds cannot pass the production 0028 table CHECK.
- Actual stake trigger remains 10,000–10,000,000 cents (100.00–100,000.00 Koin), while approved main migration 0032 caps at 5,000,000 cents (50,000.00 Koin).
- Existing policy and round INSERT triggers reject new BATCH_QUOTA modes. The batch table has only a no-delete trigger; INSERT/UPDATE retirement triggers from migration 0033 are not present. Legacy table/column CHECKs still admit BATCH_QUOTA.
- 19 Koin triggers were inspected. Reservation and settlement triggers atomically update materialized `koin_accounts` and append `koin_ledger` events; settlement validates RUNNING→SETTLED, immutable round snapshot, planned outcome, due time, reserved balance and payout range.
- Current counts: Koin accounts=0, ledger=0, rounds=0, policy versions=0, policy audit=0. `koin_policy_control` and `system_control` each have one unpaused singleton row.
- Role aggregate: Admin/CLOSED=1, User/ACTIVE=5, User/CLOSED=11, Owner=0; owner_guard=0. Assignment/auth-generation schema is absent.
- D1 reads only; rows_written=0; changed_db=false.
- Evidence: `evidence/run654-live-d1-schema-owner-market-ci-runner-recheck-20261231.md`.

## Run 654 supplemental — legacy table counts (2026-12-31T06:33:55+07:00 Asia/Jakarta)

- Read-only counts: `wallets=0`, legacy `ledger=0`, `deposit_requests=0`, `withdrawal_requests=0`, `exchange_trades=0`.
- No legacy financial rows were selected or changed. All statements were SELECT-only; rows_written=0; changed_db=false.
- Evidence: `evidence/run654-live-d1-schema-owner-market-ci-runner-recheck-20261231.md`.

## Run 656 — live D1 schema delta (2026-12-31T08:31:39+07:00 Asia/Jakarta)
- Latest applied migration: ID 28, `0028_winrate_multiplier_contract.sql`, stored applied_at `2026-12-15 04:30:11`. sqlite_master has 26 tables including internal _cf_KV and sqlite_sequence (24 application tables).
- Aggregate roles: Admin/CLOSED=1; User/ACTIVE=5; User/CLOSED=11; Owner=0. owner_guard rows=0; users/sessions auth_epoch absent; admin_user_assignments absent.
- Koin counts: accounts=0, ledger=0, rounds=0, policy_versions=0, policy_audit=0, policy_batches=0.
- Production stake trigger remains 10,000–10,000,000 cents (100–100,000 Koin); migration 0032 cap 5,000,000 cents is not live. Production round CHECK retains .vxc symbols; migration 0030 canonical symbol mapping is not live.
- 0028 rejects BATCH_QUOTA round inserts, but 0033/0040 batch-table and update-retirement protections are not live. Historical batch schema remains; batch table count=0.
- Migration 0031 seeds Global 50.00% only when an ACTIVE Admin exists. Current production has none, so the migration alone would not seed now. Candidate first Owner-created Admin path also performs an idempotent Global-50 seed attributed to the first Admin; candidate test asserts this.
- All successful D1 queries SELECT-only; rows_written=0, changed_db=false.


## Run 657 — direct D1 schema, trigger and row-count refresh (2026-12-31T09:29:37+07:00 Asia/Jakarta)

- Cloudflare account: Primary account ID 67d2069a9ae076d3ce63a9aca629ea8b. Existing D1 biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; Worker binding DB points to this UUID.
- D1 migration table reports 28 applied migrations, maximum ID 28. sqlite_master lists 25 tables including internal _cf_KV (24 application tables).
- Production role aggregate: admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11; Owner=0. owner_guard=0. admin_user_assignments absent; users.auth_epoch and sessions.auth_epoch absent.
- Koin counts: koin_accounts=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0.
- Nineteen relevant Koin/Admin/round/policy triggers were inspected. koin_round_probability_only rejects non-PROBABILITY and non-null batch fields. koin_policy_config_only_winrate enforces the current Global/Per User policy shape. koin_round_validate_settlement checks planned outcome and the 85–95 profit component / 1.85x–1.95x total payout contract.
- Critical production mismatch: koin_round_validate_stake_bounds still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), while the approved maximum is 5,000,000 cents (50,000.00 Koin). The 0032 cap is not applied.
- koin_policy_batches has a no-delete trigger but no INSERT/UPDATE retirement guard in the inspected trigger set. The legacy table remains present (zero rows).
- koin_admin_operation_validate_user checks that the target is an ACTIVE user; the assignment table is absent and this trigger does not enforce an Admin–Member assignment.
- All D1 operations were read-only SELECT/metadata reads. Every query reported rowsWritten=0; changed_db=false. No DDL/DML/migration was executed.
\n\n## Run 658 production D1 parity delta\n\n- Read-only production snapshot confirms latest migration 0028 (`0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11). `koin_policy_control` has one unpaused row; policy versions and batches are zero. Owner guard, Koin accounts, admin operations, Koin ledger, rounds and policy audit are all zero.\n- Legacy `wallets`, `ledger`, deposit/withdrawal requests, exchange trades, idempotency requests and user notifications are present but empty.\n- Stake trigger still caps at 100,000.00 Koin. Batch table remains; only no-delete trigger found, with no INSERT/UPDATE retirement triggers.\n- All SELECT/PRAGMA queries report rowsWritten=0. Full counts and trigger details: [Run 658 evidence](evidence/run658-live-d1-worker-market-ci-20261231.md).

## Run 659 — live Owner/auth/assignment and trigger parity

Cloudflare D1 `biner-db` was queried using SELECT/metadata only. Latest applied migration remains 0028 (28 rows in migration history, max ID 28).

- Owner users=0; active Admin users=0; owner_guard rows=0.
- `users.auth_epoch` absent; `sessions.auth_epoch` absent; `admin_user_assignments` table absent.
- Koin accounts=0; Koin ledger=0; Koin rounds=0; Koin policy versions=0; Global control row=1 and unpaused; legacy policy batch rows=0.
- Trigger inventory: `koin_admin_operation_apply`, `koin_admin_operation_validate_user`, `koin_admin_operations_no_delete`, `koin_admin_operations_no_update`, `koin_policy_batches_no_delete`.
- Production `koin_admin_operation_validate_user` only validates target user role='user' and status='ACTIVE'; no assignment predicate exists because migration 0039 is not live.
- `koin_policy_batches_no_delete` exists; the INSERT/UPDATE retirement triggers from migration 0040 are absent.
- Candidate migrations 0035, 0039 and 0040 remain QA-only. All SELECT query metadata: rows_written=0, changed_db=false. No migration or DML was executed.
- Evidence: [Run 659](evidence/run659-owner-bootstrap-session-isolation-release-guard-20261231.md).

## Run 661 — production schema, BATCH_QUOTA retirement and stake cap recheck (2026-12-31T13:34:31+07:00 Asia/Jakarta)

Cloudflare D1 `biner-db` was queried read-only through the Cloudflare D1 API and D1 Studio. Latest `d1_migrations` row is ID 28, `0028_winrate_multiplier_contract.sql`. Direct query metadata confirmed `changed_db=false` and `rows_written=0`.

- Production application table inventory: 24 tables. Owner users=0; `owner_guard` rows=0; active Admin users=0. `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, and `koin_policy_batches` each have 0 rows.
- The production `koin_policy_config_only_winrate` BEFORE INSERT trigger requires GLOBAL distribution mode PROBABILITY with no batch size and PER_USER with no distribution mode/batch size. The `koin_round_probability_only` BEFORE INSERT trigger requires PROBABILITY and NULL batch ID/position. Thus current policy/round insert paths reject BATCH_QUOTA.
- The production `koin_policy_batches` table still has only `koin_policy_batches_no_delete`; no INSERT or UPDATE retirement trigger exists. The table remains writable by direct DB operations despite being retired by BOS. Main migration `0033_retire_batch_policy_writes.sql` creates both INSERT and UPDATE guards but is not live.
- `koin_policy_versions` and `koin_rounds` table CHECK constraints still contain historical BATCH_QUOTA-compatible shapes; active INSERT triggers are the policy/round enforcement boundary. Keep the compatibility schema readable, but the batch table write guards remain a production parity gap.
- `koin_round_validate_stake_bounds` currently enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin). Main migration `0032_koin_max_stake_50000.sql` changes the upper bound to 5,000,000 cents (50,000.00 Koin); not applied in production.
- Main migration `0031_seed_global_winrate_50.sql` selects an ACTIVE Admin/Owner actor before inserting Global 50.00% and its audit. Since production has no active Admin or Owner, the actor subquery yields no row; migration 0031 alone cannot seed the initial Global policy in the current live state. Candidate Owner-created first-Admin provisioning and Global seed atomicity require exact-head isolated QA proof.
- Existing production settlement trigger validates profit component 85–95 and total multiplier 18,500–19,500 basis points; this is consistent with BOS's 19 December correction and remains separate from Admin Winrate.

Evidence: [Run 661](evidence/run661-exact-head-runner-d1-batch-retirement-20261231.md).

### Run 661 — legacy wallet/payment footprint counts

A further read-only count pass found zero rows in legacy `wallets`, legacy `ledger`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `koin_admin_operations`, and `user_notifications`. All seven queries were SELECT-only; D1 Studio reported rowsWritten=0. The separate Koin account, Koin ledger, round and policy counts also remain zero. This proves no stored legacy payment/trading activity in those tables at this snapshot; it does not remove the legacy schema. Production schema/migrations remain unchanged.


## Run 662 — live D1 and BATCH_QUOTA retirement parity (2026-12-31T14:23:13+07:00 Asia/Jakarta)

- Fresh Cloudflare D1 read confirms latest applied migration remains `0028_winrate_multiplier_contract.sql`; the production `d1_migrations` registry does not include 0031, 0032 or 0033.
- Production aggregate counts: active Owner=0, active Admin=0, owner_guard=0, Koin accounts=0, Koin ledger=0, Koin rounds=0, policy versions=0, policy batches=0.
- Production `koin_policy_config_only_winrate` and `koin_round_probability_only` INSERT triggers reject BATCH_QUOTA policy/round creation. `koin_policy_batches` has only a no-delete trigger; direct INSERT/UPDATE retirement guards are absent.
- Current main contains migration `0033_retire_batch_policy_writes.sql` and `tests/koin-batch-policy-retirement.test.mjs`. Migration 0033 preserves historical batch records, rejects new BATCH_QUOTA policy inserts and rejects direct batch-table INSERT/UPDATE.
- Independent local in-memory SQLite execution of exact migration 0033 passed: historical rows preserved, PROBABILITY policies accepted, new BATCH_QUOTA policy rejected, batch INSERT/UPDATE rejected, integrity_check=ok. This is isolated local QA, not production D1.
- Production stake trigger remains 100.00–100,000.00 Koin; migration 0032 is not live. Migration 0031 requires an ACTIVE Admin/Owner actor; current production has none, so the seed cannot create Global 50 in the current live state by itself.
- Every successful production query was SELECT/metadata-only: `rows_written=0`, `changed_db=false`, `changes=0`.
- Evidence: `evidence/run662-authority-zip-d1-batch-retirement-runner-retry-20261231.md`.


## Run 662 migration rehearsal addendum (2026-12-31T14:25:10+07:00 Asia/Jakarta)

Two additional exact-source migration rehearsals passed in isolated in-memory SQLite using Node v22.16.0:

- Migration 0031: with no active Admin/Owner, it creates neither Global policy nor audit row; with one active Admin, it creates the audited 50.00% PROBABILITY Global policy. This confirms the live zero-Admin/zero-Owner state cannot produce the initial Global seed through migration 0031 alone.
- Migration 0032: preserves a historical round above the new cap, accepts a new 50,000.00 Koin stake and rejects 50,000.01 Koin.

These are local SQLite migration rehearsals, not D1 production writes or restores. Current production remains at migration 0028; `rows_written=0`, `changed_db=false`.


## Run 663 — production Koin policy and settlement trigger parity (2026-12-31T15:34:00+07:00 Asia/Jakarta)

- Read-only `koin_policy_control` query: one singleton row, `is_paused=0`, `updated_by IS NULL`; `koin_policy_versions` count=0. The control row is unpaused, but no effective Global or Per User policy exists.
- The deployed `koin_round_probability_only` trigger rejects non-PROBABILITY mode, batch identifiers, client-provided payout fields and snapshots outside 18,500–19,500 total multiplier basis points.
- The deployed `koin_round_validate_settlement` trigger requires winning profit component 85–95 percent and total multiplier 18,500–19,500 basis points. It verifies integer-ceiling win amount and total payout formulas. This matches BOS's 19 December `r=0.85–0.95` correction; Admin Winrate is not a payout factor.
- The deployed stake trigger still accepts up to 10,000,000 cents = 100,000.00 Koin. The approved 50,000.00 Koin cap is not live.
- The batch table has only a no-delete trigger; current production does not yet have the INSERT/UPDATE retirement guards in migration 0033.
- All queries were SELECT/PRAGMA only; `rows_written=0`, `changed_db=false`, `changes=0`. Evidence: `evidence/run663-release-guard-market-d1-recheck-20261231.md`.
