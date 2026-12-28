# BINER Gate 0 — Run 589 Owner Bootstrap / Manual Admin / Global 50.00% QA

**Timestamp:** 2026-12-28T23:29:06+07:00 (Asia/Jakarta)  
**Task:** G0-589-OWNER-BOOTSTRAP-ATOMICITY-AND-ADMIN-GLOBAL-SEED-QA-REHEARSAL-001  
**Mode:** production read-only inspection; QA uses disposable local D1 only.

## Authority and repository identity

- Authority package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP integrity: `unzip -t` PASS; 65/65 entries.
- BOS amendments: PROBABILITY only; BATCH_QUOTA retired; Global initial 50.00%; stake 100.00–50,000.00 Koin; non-cash Koin; initial Member Koin 0; manual Admin provisioning; Top Up disabled; payout profit component r=0.85–0.95 inclusive, step 0.01.
- Repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch `audit/gate0-v11` pre-run HEAD: `21f3e3bb7bfa0c5b247928aae53a82cdad8f94b7`.
- Existing candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`; exact QA trigger commit: `e05c3a84540cf71b312714e7f07905d3fc62cfb7`.
- PR #170 remains OPEN / DRAFT / UNMERGED. Formal review submissions: 0.

## Production identity and read-only D1 evidence

- Worker: `biner`; active version number 89; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; traffic 100%.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Latest production migration: `0028_winrate_multiplier_contract.sql` (28 applied migrations).
- Aggregate user state: one Admin/CLOSED, four User/ACTIVE, eleven User/CLOSED; Owner count 0.
- `owner_guard` rows: 0. Active Global policy: 0. Koin accounts, ledger and rounds: 0.
- Production trigger inspection confirms stake cap remains 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000 cents (50,000.00 Koin).
- Production `koin_policy_batches` has only a no-delete trigger; INSERT/UPDATE retirement guards from candidate migrations 0033/0040 are not live. Production round INSERT is restricted to PROBABILITY, but batch table writes are not yet blocked at schema level.
- SELECT-only D1 Studio results: `rowsWritten=0`; no DDL/DML/migration/provisioning performed.

## Candidate source findings

Reviewed exact candidate branch source, migrations and tests:

1. `src/index.js` Owner bootstrap uses one D1 batch for singleton guard insertion, Member→Owner role transition, Owner session insertion, bootstrap audit and former Member-session deletion. Conditional Owner actor checks bind the singleton guard and current auth generation.
2. `ensureControlUser()` rejects any role other than Owner and delegates Owner creation to `ensureOwnerControlUser()`; legacy Admin secret bindings do not auto-create Admin accounts.
3. `POST /api/owner/admins` provisions an Admin only from an authenticated Owner session. One D1 batch includes Admin account insertion, `ADMIN_CREATED` audit, default Global 50.00% PROBABILITY policy insertion, and the corresponding `POLICY_ENABLED` audit.
4. Migration `0031_seed_global_winrate_50.sql` is intentionally applied without inventing an actor when no active Admin exists. The Owner-created first-Admin path retries the idempotent default seed after the Admin row exists.
5. `src/koin-engine.js` uses profit component 85–95 and total return 1.85x–1.95x including stake; Admin Winrate remains a separate probability setting.

## New regression test committed to candidate branch

File: `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`  
Test: `first Owner-created Admin seeds Global 50.00% after migration 0031 skipped without an active Admin`.

The new local-D1 integration test:
- applies the complete candidate migration chain before any Admin exists;
- proves migration 0031 is recorded but creates no Global policy/audit without an active Admin actor;
- bootstraps the singleton Owner using a synthetic Member and local-only bootstrap key;
- injects a failing `ADMIN_CREATED` audit trigger and proves the Admin row, Global policy and both audit records all roll back;
- removes the synthetic trigger and provisions the first Admin through the Owner API;
- verifies exactly one enabled 50.00% PROBABILITY Global policy and one immutable audit attributed to that Admin;
- verifies duplicate Admin provisioning and subsequent Admin creation do not duplicate the Global seed/audit.

Candidate test commits: `62e77619f76cc840ba52fc15e6a5647eceb5d31f`, `e32d2728c5480c3d188f63e3aa9364ba4d76f7bd`, `8139dc050e2ce65a31438a4b1352ab8b719e7a39`.  
Exact workflow-trigger commit: `e05c3a84540cf71b312714e7f07905d3fc62cfb7`.

## Exact-head workflow status at capture

- G0-537 Owner Direct Credential and Global 50 QA Acceptance: run #32 / ID `52338225057`; job `Regression and isolated local D1 QA rehearsal`; dependency install and source pack PASS; source/regression step IN PROGRESS; direct Owner/Admin/Global acceptance step PENDING.
- BINER Gate 0 Production Snapshot Restore: run #907 / ID `52338225137`; read-only production export PASS; exact production 0028 verification PASS; restore into isolated local D1 PASS; candidate migration chain PASS; restored-clone integrity/Global-policy verification PASS; full candidate source/regression suite IN PROGRESS.
- Both workflows target the candidate branch and exact commit above. Neither workflow deploys the Worker or writes production D1. The restore workflow exports production D1 read-only and performs restore/migration only in the ephemeral local runner.

## Gate 0 decision

**NO-GO.** The candidate now has an explicit end-to-end test for the previously unproven migration-0031 → Owner bootstrap → manual first Admin → Global 50.00% sequence, plus a rollback test for the Admin/policy/audit batch. CI is still in progress at this evidence capture, so no test PASS is claimed for the new regression yet.

Remaining critical items include exact-head CI completion, independent formal review of PR #170, production Owner/bootstrap and Admin-assignment parity, production migration 0031/0032/0033/0040 parity, Market Reference acceptance, public/live acceptance and verified Worker/D1 rollback.

## Production change statement

- Public pages/auth pages: unchanged.
- Production Worker: unchanged.
- Production D1: unchanged; `rowsWritten=0`.
- Balances, ledger, rounds, settlements and users: unchanged.
- Secrets, bindings, domain and traffic: unchanged.
- No production migration, provisioning, settlement, deployment or data mutation.

## Run 589 additional exact-head evidence (2026-12-28T23:43:52+07:00 Asia/Jakarta)

### PR and workflow confirmation

- GitHub API confirms PR #170 is OPEN, DRAFT, UNMERGED; head branch `qa/gate0-owner-auth-clean-main-20261224-run468` at exact commit `e05c3a84540cf71b312714e7f07905d3fc62cfb7`, base `main` at `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Biner CI PR run #4702 / ID `52338233041`: source pack, dependency installation and isolated local migration PASS; source/regression step IN PROGRESS. Only the `validate` job exists for this pull_request event; production deployment job is not eligible.
- G0-537 direct Owner/Global QA run #32 / ID `52338225057`: source pack and dependency installation PASS; source/regression step IN PROGRESS; direct Owner/Admin/Global acceptance pending.
- Production Snapshot Restore run #907 / ID `52338225137`: read-only production export, exact 0028 verification, isolated local restore, candidate migrations and restored-clone integrity/Global verifier PASS; full exact-candidate regression step IN PROGRESS.
- Job-log retrieval returned BlobNotFound while jobs remained in progress; no test result was inferred from the missing log blob.

### Rollback and assignment test coverage reviewed

- `tests/historic-worker-v89-rollback-compatibility.test.mjs` pins exact active v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` and contains four end-to-end cases: v89 unsafe after auth/assignment migrations; Member-only compatibility on 0028; PR #170 schema bridge through 0035/0039/0040; and exact schema-aware pre-migration Worker retained as a safe post-migration rollback build.
- The test specifically asserts v89 accepts stale Admin sessions, exposes Admin B/UNASSIGNED Member records to Admin A, and accepts a Member session in the Owner cookie namespace. Candidate assertions verify Member session continuity, Owner/Admin login, Global 50.00% policy/audit, Admin assignment, BATCH_QUOTA endpoint retirement and auth_epoch revocation.
- Candidate `src/admin-member-assignment.js` and migration 0039 implement one active Admin per Member, explicit UNASSIGNED claim, Admin actor/session-generation validation, atomic claim+audit, and Owner-only release preserving history. Unit tests cover concurrent claims, cross-Admin policy/provision denial, stale Admin session and assignment-scoped detail. Restored-D1 HTTP integration covers Admin A/B isolation.
- These tests are present on exact candidate head but remain unaccepted until the three workflows complete successfully.

### Final status at this addendum

Gate 0 remains **NO-GO**. Production v89/0028 is unchanged. Production D1 writes remain 0. The schema-aware Worker is the required candidate rollback target after migration 0035/0039; v89 is not safe for post-migration rollback.
