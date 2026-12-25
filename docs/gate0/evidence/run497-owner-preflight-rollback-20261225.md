# Run 497 — live Owner preflight, D1 guard and rollback-lineage recheck

**Timestamp:** 2026-12-25T12:25:40+07:00 (Asia/Jakarta)  
**Authority ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Authority SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** PASS (`unzip -t`; 65 entries)  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Main HEAD:** `242fe22363af465aa926dbb27acfd1e89f68d711`  
**Audit branch pre-run HEAD:** `3186a9007e093936714b6d16a27d55aee5fd119c`  
**QA candidate:** PR #170, commit `0a54734a920290c25aa7ea9c26ace7180b8251b1` (Draft/open/unmerged)

## 1. Current production identity

- Worker: `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, traffic 100%, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Latest Cloudflare Worker version inventory is v89. The latest deployment assigns v89 100%; the PR #170 candidate has no deployed Worker version ID.
- Domain: `https://biner.my.id`; workers.dev remains enabled.
- D1 binding `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production migration high-water mark: `0028_winrate_multiplier_contract.sql`.

## 2. Owner bootstrap preflight — production read-only evidence

Cloudflare GET Worker secrets returned metadata only (name/type; no secret values were read). Existing names:

- `ADMIN_PASSWORD`
- `ADMIN_USERNAME`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

The required Owner bindings `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.

D1 SELECT-only snapshot:

- Active Owner rows: 0.
- `owner_guard` rows: 0.
- `admin_user_assignments` table: absent.
- `users.auth_epoch` and `sessions.auth_epoch`: absent.
- Koin accounts, Koin ledger, Koin rounds and Koin policy versions: 0 rows.

Candidate source `scripts/check-owner-secrets.mjs` at `0a54734a920290c25aa7ea9c26ace7180b8251b1` defines the three required Owner secret names and checks only metadata. With the live metadata above, `resolveOwnerAuthMode` resolves to `OWNER_AUTH_MODE_NOT_CONFIGURED` (no direct credential pair and no first-claim key). The deployment workflow runs this preflight before Worker deployment and D1 migrations. The live preflight was not invoked through the production deployment workflow because no deployment was authorized; the observed live state is sufficient to establish that Owner acceptance is blocked.

Candidate Owner tests cover:
- direct credential mode before and after first claim;
- bootstrap-key-only mode only while no Owner exists;
- fail-closed behavior for incomplete credentials, invalid secret type, disabled/inconsistent Owner singleton and missing auth mode;
- read-only D1 Owner-state lookup with `rows_written=0`;
- first Owner claim, singleton guard, logout/re-login and D1 0028 fail-closed behavior.

## 3. Rollback lineage — QA proof versus production acceptance

Cloudflare version/deployment inventory confirms that production still has only the previously active v89 deployment at 100%. The candidate commit `0a54734a920290c25aa7ea9c26ace7180b8251b1` is not deployed and has no production Worker version ID.

Candidate test `tests/historic-worker-v89-rollback-compatibility.test.mjs` provides an isolated local-D1 rehearsal:
1. Build the schema-aware candidate Worker against a clone at migration 0028.
2. Confirm Member auth remains available while Admin/Owner routes fail closed before auth-generation/assignment schema exists.
3. Apply migrations 0035, 0039 and 0040 to the same isolated clone.
4. Restart the same retained schema-aware candidate build, then verify Member session, Owner login, Admin login, Admin–Member assignment and `auth_epoch` revocation.
5. Separately prove historical Worker v89 accepts stale auth/assignment states and is not a safe rollback target after those migrations.

Exact-head QA evidence:
- Biner CI #3107 / run `51725835614`: SUCCESS, 479/479 tests, 0 failed, 0 skipped; Worker deploy job SKIPPED.
- Production-snapshot restore #419 / run `51725829697`: SUCCESS, read-only production export, exact D1 0028 precheck, isolated local restore and candidate migrations, integrity/foreign-key/Global-policy verification and 479/479 tests; Worker deploy not part of restore.
- PR #170 remains Draft/open/unmerged with 0 formal review submissions. No independent security approval is evidenced.

**Rollback conclusion:** the schema-aware candidate build is QA-compatible across the tested 0028 → 0035/0039/0040 sequence; Worker v89 is not. A production-deployed candidate version ID, production rollback rehearsal/operational runbook and independent security approval are still **BELUM DIKETAHUI / NOT ACCEPTED**. Do not mark `WORKER_ROLLBACK_VERIFIED: PASS` for production.

## 4. Additional live D1 retirement-guard finding

Production D1 0028 contains the legacy `koin_policy_batches` table and BATCH_QUOTA-compatible columns/check constraints.

Live trigger inspection confirms:
- `koin_policy_versions` has an insert-only PROBABILITY policy guard plus immutable update/delete guards.
- `koin_rounds` has a PROBABILITY-only insert guard and immutable settlement validation.
- `koin_policy_batches` has only a no-delete trigger. It does not yet have insert/update retirement triggers.

Candidate migration `0040_retire_batch_quota_write_paths.sql` adds batch INSERT/UPDATE/DELETE guards and policy/round update guards. Migration 0040 is not live. The live stake-bound trigger still caps stake at 10,000,000 cents (100,000.00 Koin), not the approved 5,000,000 cents (50,000.00 Koin); migration 0032 is not live.

## 5. Public lookup and change boundary

Direct web open of `https://biner.my.id/` returned a tool-level inaccessible result; it did not provide an origin HTTP status. No new route screenshot or visual baseline is claimed.

Only Cloudflare GET and D1 SELECT operations were used for production inspection. D1 query metadata reported `rows_written=0`. No DDL, DML, migration, provisioning, deployment or secret update was performed.

**Production change statement:** public/auth pages NO; Worker NO; D1 NO; secrets NO; users/Owner NO; balances NO; ledger NO; rounds NO; settlements NO; traffic NO.

**Gate 0:** NO-GO.


## Run 497 follow-up — exact live Owner-binding regression (2026-12-25 12:25 WIB)

A candidate-only regression was added to `tests/owner-secret-preflight.test.mjs` on PR #170. It uses the exact observed production secret-binding names (`ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) with an uninitialized Owner singleton and asserts the preflight fails closed with `OWNER_AUTH_MODE_NOT_CONFIGURED`. It contains no secret values and does not modify runtime source.

- Test commit: `0cdc2ce12f9677c0e3868efb9bb3ad132c26b489`.
- Exact-head candidate branch head after restore trigger: `38469820f91c576e0a3ed95102d6a66a19417495`.
- Biner CI #3113 / run `51732378500`: dependency install and full isolated local migration history PASS; source/regression test step IN PROGRESS at last poll.
- Production-snapshot restore #425 / run `51732375514`: read-only production export, exact migration-0028 check, isolated restore/migrations and integrity/foreign-key/Global-policy verification PASS; source/regression test step IN PROGRESS at last poll.
- Worker deployment is not part of these runs. No production D1 writes, migrations, secret changes, provisioning, Worker deployment, public/auth changes or Koin mutations.
