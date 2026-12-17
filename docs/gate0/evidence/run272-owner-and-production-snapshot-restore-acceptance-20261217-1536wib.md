# Run 272 — Production D1 snapshot restore acceptance

Timestamp: 2026-12-17T15:36:46+07:00 (Asia/Jakarta)  
Task ID: `G0-RUN272-OWNER-BOOTSTRAP-AND-PRODUCTION-SNAPSHOT-RESTORE-ACCEPTANCE`

## Authority and identity

- Active package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Expected SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Actual SHA-256: exact match. ZIP CRC: PASS. Manifest: 64/64 file byte-length and SHA-256 checks PASS.
- Repository main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch: `audit/gate0-v11`; final branch commit after temporary trigger cleanup: `b173b701d6277f0caa49c5514c5984f8276df8da`.
- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, backend version `production`.

## Production D1 read-only snapshot

- D1 catalog query returned 24 application tables; `sqlite_master` confirms the Koin and Owner tables exist.
- Applied migrations: 28, latest `0028_winrate_multiplier_contract.sql`.
- Owner users: 0; `owner_guard`: 0; ACTIVE Admin: 1; ACTIVE Member users: 3; sessions: 3.
- Koin accounts, Koin ledger, Koin rounds, policy versions, policy batches, policy audit and Admin operations: 0 rows.
- Legacy `wallets`: 18 rows. Global pause: `is_paused=0`.
- D1 API metadata reports `num_tables=0`, while the direct SQL catalog returns 24 application tables (26 including internal objects). Keep this as a metadata discrepancy, not an empty-database claim.
- All SQL inspection was SELECT-only; every D1 Studio query reported `rowsWritten=0`. `changed_db=false`.

## Snapshot restore rehearsal

The existing workflow `.github/workflows/biner-gate0-production-restore.yml` was run on the audit branch only. A temporary push trigger was added to `audit/gate0-v11` for the one-time run, then reverted to the exact main workflow content in commit `b173b701d6277f0caa49c5514c5984f8276df8da`. The trigger and marker were never merged to main.

- Workflow run: [#50011669964](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50011669964), conclusion SUCCESS.
- Trigger commit: `4ce71f837bd0951077b0ddc3064b070a4de181a8`.
- Production snapshot export: read-only; 51,078 bytes; SHA-256 `02e712a45f1fd1e5ea69cc2c94d97ebffe3f42b92309612c6870d90b7bcad710`.
- D1 bookmark: `00000383-00000000-00005144-4cf691cebb86780a48c744a8505d7381`.
- The export completed; the SQL snapshot was restored only into isolated local D1. Migrations 0029 and 0030 were applied locally.
- Verifier output: `BACKUP_RESTORE_VERIFIED: PASS`; `RESTORED_LOCAL_MIGRATION_HISTORY: PASS`; `RESTORED_LOCAL_INTEGRITY_CHECK: PASS`; `RESTORED_LOCAL_FOREIGN_KEYS: PASS`; `GLOBAL_POLICY_AFTER_MIGRATION: SEEDED_50_PERCENT`.
- Current-main checks: `npm run check` PASS; `npm test` 347 passed, 0 failed, 0 skipped, 0 TODO.
- Snapshot SQL was removed from ephemeral runner storage by the workflow's always-run cleanup step.

## Owner bootstrap and remaining blockers

- Current main `src/index.js` still has no `owner_guard` enforcement in `currentUser()`; the current main bootstrap path uses separate writes.
- PR #102 candidate adds guard-bound Owner session enforcement, singleton checks, atomic Member-first bootstrap/recovery, CSRF checks, session revocation and required secret preflight. Exact head `7390f5c539a491c852227a475b2b623372671511`; CI run #1484 passed. PR remains OPEN/unmerged with zero submitted reviews, zero review threads and no requested reviewers.
- Worker v89 binding metadata does not contain `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY`. No secret values were read.
- Production Owner and guard rows remain zero. No production Owner provisioning or secret mutation was performed.
- Active ZIP outcome mismatches remain: current source/triggers reject `BATCH_QUOTA`; production payout constraints allow 0.85–0.95 instead of 0.89–0.95; exact stake bounds remain unverified against the active contract.

## Change boundary

- Public/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data, balances, ledger, rounds, settlements, users and sessions: unchanged.
- Production D1 export was read-only; all restore and migrations ran on isolated local D1.
- No production deployment, migration, DDL, DML, provisioning, settlement or secret write.

## Decision and next task

Gate 0 remains **NO-GO**. Snapshot restore acceptance is now PASS; Owner bootstrap/review/readiness and active outcome-contract compatibility remain unresolved.

Next exact task: `G0-RUN273-AUTH-ISOLATION-A-B-NOTIFICATION-PROFILE-STATS-REGRESSION`.
