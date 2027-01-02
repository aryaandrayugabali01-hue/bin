# Run 578 — Database, Ledger, Applied Schema, Trigger and Recovery Completeness

Timestamp: 2026-12-28T12:24:33+07:00 (Asia/Jakarta)  
Authority: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
Mode: production read-only inspection + isolated local SQLite QA  
Repository: aryaandrayugabali01-hue/bin  
Main: 242fe22363af465aa926dbb27acfd1e89f68d711  
Audit base: a68cd0bb5b69fa1ded19759cc504bc277b0d592f

## 1. Authority and deployment identity
- ZIP SHA-256 matches exactly; unzip -t reports no archive errors.
- Root README states that the package is product authority, not proof that source/API/database/deployment are complete.
- Worker biner: deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100%.
- Custom domain biner.my.id; D1 binding DB to biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; cron every minute.

## 2. Production D1 actual snapshot
All queries in this run were SELECT-only.
- d1_migrations: 28 applied rows; latest 0028_winrate_multiplier_contract.sql.
- Roles: admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11.
- Owner=0; owner_guard=0; admin_user_assignments absent.
- Koin accounts/admin operations/ledger/rounds/policies/audit/batches: all 0 rows.
- koin_policy_control and system_control are unpaused; active Global policy count=0.
- Every successful query returned rows_written=0 and changed_db=false.

## 3. Balance, ledger, reservation and settlement semantics
Balance source: koin_accounts.available_cents and reserved_cents are materialized account state. koin_ledger is immutable append-only event history with deltas and post-event balance snapshots.

Provisioning: insert into koin_admin_operations validates an active Member target. Its AFTER INSERT trigger upserts koin_accounts, credits available cents and appends one PROVISION ledger event. Actor+idempotency key is unique.

Reservation: before-insert trigger requires RUNNING state and sufficient available balance. After-insert trigger subtracts stake from available, adds it to reserved, and appends one ROUND_RESERVED event. The round unique key is (user_id,idempotency_key).

Settlement: before-update trigger allows only RUNNING→SETTLED, due time, matching planned MENANG/KALAH, immutable policy/round snapshot, reserved-balance sufficiency and valid payout. After-update trigger releases reserved stake, credits total payout only on MENANG, credits zero on KALAH and appends one settlement ledger event. Ledger has unique (user_id,idempotency_key) and no-update/no-delete triggers.

Outcome arithmetic: current-main source uses a server-generated profit component 85–95 inclusive; total multiplier 18,500–19,500 basis points including stake; Admin Winrate remains separate.

## 4. Production parity gaps
- Migration head is 0028, not 0033.
- Production stake trigger allows 100.00–100,000.00 Koin; current-main migration 0032 sets 100.00–50,000.00.
- Production round symbol CHECK still contains legacy .vxc values; migration 0030 adds canonical visual references while preserving history.
- Production koin_policy_batches has no-delete only; migration 0033 adds INSERT and UPDATE retirement triggers.
- Production Koin rows are empty, so live settlement/recovery acceptance is not exercised.

## 5. Global 50.00% migration ordering finding
Migration 0031 chooses an ACTIVE Admin or Owner as actor and inserts the Global 50.00% PROBABILITY policy plus audit event only when no Global policy exists. It does not create a synthetic actor.

A local SQLite regression reproduced the one-shot migration hazard:
1. With one CLOSED Admin and no Owner, migration 0031 creates no policy/audit row.
2. The migration runner still records 0031 as applied.
3. Adding an active Owner afterward does not replay an already-recorded migration; the Global seed remains absent.

Current production has Admin/CLOSED=1 and Owner=0. Therefore the controlled release sequence must establish the authorized active Owner/Admin before applying migration 0031. This is a post-Gate-0 release sequencing dependency; no production provisioning/migration was performed.

## 6. Recovery and idempotency
- settleDueRounds selects due RUNNING rounds and conditionally updates only where the row is still RUNNING and due; only one concurrent caller can settle.
- Worker scheduled handler invokes it every minute.
- Member GET account, round list, round detail and ledger routes also invoke due-round settlement before returning server state.
- Same Idempotency-Key and same payload replays the existing round; same key with changed payload returns 409.
- Existing current-main integration tests cover transient settlement write failure, concurrent settlement exactly once, retry no-op, ledger reconciliation, immutable ledger, A/B isolation and foreign user_id query tampering.
- Production Koin tables are empty, so live recovery/settlement remains unaccepted.

## 7. QA executed
- Added tests/gate0-global-seed-actor-order.test.mjs on audit branch only.
- Direct command on isolated local copy with exact current-main migration 0031 SQL: node --test tests/gate0-global-seed-actor-order.test.mjs.
- Result: 1 test, 1 pass, 0 fail, 0 skip.
- In-memory SQLite rehearsal: migration 0032 accepts 50,000.00 Koin and rejects 50,000.01; migration 0033 blocks batch INSERT/UPDATE and BATCH_QUOTA policy writes while preserving historical batch data; PROBABILITY insert passes.
- Existing tests inspected: koin-engine-d1.integration.test.mjs, koin-scheduled-recovery.test.mjs, koin-batch-policy-retirement.test.mjs, koin-release-contract-migrations.test.mjs, production-backup-restore-workflow.test.mjs.
- Full npm test / npm run check not run in this execution environment; exact audit-head CI remains pending.

## 8. Gate 0 decision
Database/ledger source semantics and recovery are mapped. Production parity and live acceptance remain NO-GO because deployed schema is 0028, production cap is 100,000 Koin, migrations 0030/0032/0033 are unapplied, no active Owner/Admin exists for Global seed, and production Koin tables are empty.

Production changes: none. Public/auth pages, Worker, D1, balances, ledger, rounds, settlements, users, secrets and bindings unchanged.  
Next task: G0-579-OWNER-BOOTSTRAP-GLOBAL-SEED-RELEASE-SEQUENCE-AND-PRIVILEGED-ROLE-QA-001.


## 9. Owner secret metadata preflight (read-only)
- Cloudflare GET /accounts/{account}/workers/scripts/biner/secrets returned metadata names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET.
- Required current-main Owner names OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. No secret value was fetched or accessed.
- Exact Owner-state SELECT returned owner_count=0, owner_guard_count=0, active_owner_count=0, guard_match_count=0; rows_written=0 and changed_db=false.
- scripts/check-owner-secrets.mjs resolves this combination to OWNER_AUTH_MODE_NOT_CONFIGURED. Existing owner-secret-preflight.test.mjs covers the fail-closed case and verifies secret values are not read.
- This confirms the current production Owner bootstrap/re-auth blocker and the migration 0031 privileged-actor sequencing dependency.
