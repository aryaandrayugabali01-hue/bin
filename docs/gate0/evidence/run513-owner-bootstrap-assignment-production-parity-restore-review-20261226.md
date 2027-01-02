# Run 513 — Owner/bootstrap, assignment, production parity and rollback review

**Timestamp:** 2026-12-26T03:33:08+07:00 Asia/Jakarta  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Main HEAD:** `242fe22363af465aa926dbb27acfd1e89f68d711`  
**Audit branch:** `audit/gate0-v11`  
**Audit HEAD before this run:** `21947060af1cb0cf252ce581de49942c5b4eb1cf`  
**Mode:** read-only production inspection + isolated QA evidence review.

## 1. Production identity and read-only snapshot

- Worker `biner`: v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; Cron `* * * * *`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 tables, 442,368 bytes.
- Latest applied migration: `0028_winrate_multiplier_contract.sql`; 28 migration rows.
- Owner state: owner_count=0, active_owner_count=0, owner_guard_count=0, guard_match_count=0.
- `admin_user_assignments` table is absent.
- `users.auth_epoch` and `sessions.auth_epoch` columns are absent.
- Koin accounts, ledger, rounds, policy versions, policy audit, batches and admin operations each contain 0 rows.
- All D1 calls in this run were SELECT/schema queries; every returned query meta reported `rows_written=0`, `changed_db=false`, `changes=0`.

## 2. Owner secret preflight

Cloudflare Worker secret metadata was read without accessing values. Observed names only:

- `ADMIN_PASSWORD`
- `ADMIN_USERNAME`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

The required Owner auth names are absent: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`.

Candidate `scripts/check-owner-secrets.mjs` validates secret names/types and the Owner singleton read-only. Candidate test `tests/owner-secret-preflight.test.mjs` explicitly feeds the exact observed production name set and expects `OWNER_AUTH_MODE_NOT_CONFIGURED`. Production Owner preflight therefore fails closed before deployment/migration.

Candidate code uses direct Owner credential login to create one guarded Owner when no Owner exists; its local D1 test verifies exactly one Owner and one `owner_guard`, followed by logout/re-login. Bootstrap-key mode is first-claim only. The Owner direct credential pair remains required for later login/recovery.

## 3. Migration and assignment review

Candidate PR #170 exact head is `0734662318b75f47d58800b142b5f516a66e8fc9` (verified via `refs/pull/170/head`; 60 commits ahead of main, 0 behind).

- Main migration 0032 sets the new-round maximum to 5,000,000 cents (50,000.00 Koin); it is not applied in production.
- Main migration 0033 rejects new batch policy/batch-table insert and update writes; it is not applied in production.
- Candidate migration 0031 seeds GLOBAL 50.00% only when an ACTIVE Admin exists. Production currently has one ACTIVE Admin, but the seed is not live.
- Candidate migration 0035 adds `users.auth_epoch` and `sessions.auth_epoch`.
- Candidate migration 0039 adds exclusive Admin–Member assignments, Owner-only release, immutable assignment history, and assignment guards for Admin Koin operations and PER_USER policy/audit writes.
- Candidate migration 0040 adds policy/round batch-field update guards and batch-table DELETE protection, completing the retired BATCH_QUOTA write-path fence.

A local SQLite trigger-composition check applied the exact 0033 trigger definitions before 0040. Because 0040 uses `CREATE TRIGGER IF NOT EXISTS` with the same names for `koin_policy_batches_retired_insert/update`, the 0033 trigger definitions remain and return `KOIN_POLICY_BATCHES_RETIRED`; the isolated 0040 unit test returns `BATCH_QUOTA_RETIRED`. Both reject writes, so this is an error-code/test-coverage discrepancy, not a write-path bypass. Add a full-chain regression or explicitly normalize the error contract in the candidate after Gate 0.

## 4. Critical Worker rollback incompatibility

Candidate test `tests/historic-worker-v89-rollback-compatibility.test.mjs` explicitly proves the active production v89 build is unsafe as a rollback target after `auth_epoch` and assignment migrations:

1. v89 accepts a stale Admin session after the user's auth generation changes.
2. v89 Admin Member-list query exposes Members assigned to another Admin and unassigned Members.
3. v89 accepts a Member session copied into the Owner cookie namespace and promotes that Member to Owner using the bootstrap path.

The candidate build rejects the stale generation, limits the Admin list to the Admin's active assignments, and rejects a Member identity in the Owner cookie namespace.

Existing `WORKER_V89_ROLLBACK_AUDIT_2026-12-24.md` remains `WORKER_ROLLBACK_VERIFIED: FAIL`. The candidate's separate schema-aware rollback test is not proof that v89 is safe. Do not mark rollback PASS until a rollback target with the candidate's auth-generation and assignment enforcement is pinned and rehearsed.

Candidate `.github/workflows/deploy.yml` has manual release, D1 migration and Worker deployment approvals; verifies Gate 0 GO plus backup/restore and rollback evidence; runs Owner preflight; deploys the schema-aware Worker first; then applies D1 migrations. This sequence is fail-closed on D1 0028 and prevents v89 from serving the new schema, but it cannot pass while Owner preflight and rollback evidence fail.

## 5. Exact candidate QA evidence

- Candidate PR #170 head: `0734662318b75f47d58800b142b5f516a66e8fc9`.
- Biner CI #3124 / run `51755738504`: SUCCESS; full migration history applied to isolated local D1; source/regression tests passed; production deploy skipped.
- Production snapshot restore #434 / run `51755731361`: SUCCESS; production D1 export read-only; snapshot verified as migration 0028; restored only into isolated local D1; candidate migrations applied; integrity, migration and Global policy verified; exact candidate test suite passed; temporary snapshot removed.
- Current audit branch CI #3325 / run `51837363195`: SUCCESS on audit HEAD `21947060af1cb0cf252ce581de49942c5b4eb1cf`; source validation and full local D1 migration history passed; deployment skipped.
- PR #170 review submissions: 0; inline review threads: 0. PR #60 review submissions: 0; inline review threads: 0. No independent human security approval is evidenced.
- Root `CODEOWNERS`, `.github/CODEOWNERS` and `SECURITY.md` were not found. The connected GitHub tool does not expose a collaborator list; reviewer identity/permission remains BELUM DIKETAHUI.

## 6. Gate decision and production boundary

**GATE0_DECISION: NO-GO**

Critical blockers remain:
- Owner direct credentials/bootstrap secret names are absent; production Owner singleton is empty.
- Migration 0035/0039/0040 and the 50,000 Koin cap/Global seed are not live.
- v89 is demonstrably unsafe as rollback after auth-generation and assignment migrations.
- Independent security review is not recorded.
- Public visual baseline, Market Reference acceptance and production restore/rollback/live acceptance remain open.

No public/auth pages, production Worker, D1 schema/data, secrets, balances, ledger, rounds, settlements, users, bindings, domain or traffic were changed. No production deployment or migration was run.
