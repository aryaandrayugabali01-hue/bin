# BINER Gate 0 — Run 514 Evidence

Timestamp: 2026-12-26T04:30:41+07:00 (Asia/Jakarta); GitHub candidate workflow started 2026-12-26T21:33:32Z.
Task: `G0-514-SCHEMA-AWARE-WORKER-ROLLBACK-AND-OWNER-BOOTSTRAP-ATOMICITY-LOCAL-RESTORE-001`
Mode: GitHub QA branch and local SQLite test; Cloudflare production inspection read-only.

## Authority file availability

The exact Library archive `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` was not present in the currently accessible Library listing during this run. `files.list("/biner")` returned only the `backend/` folder; `/biner/backend` contained `migrations/`, `src/`, and `tests/`; exact-name Library search returned no ZIP. The pinned SHA-256 below is carried forward from prior verified evidence and was not recomputed in this run:

`37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

No claim is made that the ZIP was reopened or rehashed in this run. BOS amendments remain the active precedence for the 15/19 December product decisions.

## Current repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`; default branch `main`.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`; pre-update HEAD: `d4c992ae59461e4f87e477739bb0876505704405`.
- QA candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`; PR #170 updated to exact HEAD `75552b5a7b2ae2982785f9688e95c8f69d89b51a`; base is current main `242fe223...`; PR remains open/Draft.
- Cloudflare Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Rechecked through Cloudflare Worker deployments and versions API.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration ledger remains at `0028_winrate_multiplier_contract.sql` (28 applied migrations).

## Work performed

### 1. Migration 0033 → 0040 trigger composition defect

Source inspection confirmed migration 0033 creates `koin_policy_batches_retired_insert` and `koin_policy_batches_retired_update` with error `KOIN_POLICY_BATCHES_RETIRED`. Migration 0040 previously used `CREATE TRIGGER IF NOT EXISTS` with the same trigger names and new error `BATCH_QUOTA_RETIRED`. SQLite therefore retained the earlier 0033 definitions; 0040 did not replace them.

Applied QA-only fix in migration 0040: explicitly `DROP TRIGGER IF EXISTS` for the two overlapping trigger names before recreating the 0040 definitions. This preserves the historical table and rows while making the final migration-chain error contract deterministic.

Added a full-chain regression to `tests/koin-batch-policy-retirement.test.mjs`:
- Applies 0033 then 0040 in that order.
- Confirms historical BATCH_QUOTA policy and batch rows remain readable.
- Confirms valid GLOBAL/PROBABILITY and PER_USER policy inserts remain allowed.
- Confirms new batch INSERT/UPDATE are rejected with `BATCH_QUOTA_RETIRED`.
- Confirms batch DELETE and legacy batch-policy mutation are rejected.
- Confirms batch references on new or updated rounds are rejected.
- Runs SQLite integrity check.

Local standalone SQLite reproduction: `node /tmp/biner-run514.mjs` — PASS, 13 assertions. This is a targeted migration-chain test, not a full repository `npm test` result.

### 2. Owner bootstrap and rollback test coverage inspected

Existing candidate tests cover:
- `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`: synthetic audit-trigger failure aborts the full Owner bootstrap D1 batch; original Member session and zero Owner/guard/audit rows remain; successful bootstrap consumes the Member session; second bootstrap is rejected; concurrent Member bootstrap claims exactly one singleton Owner.
- `tests/owner-control-login-d1.integration.test.mjs`: Owner direct-credential login/re-login, D1 0028 fail-closed behavior, and bootstrap schema preflight before rate-limit/account writes.
- `tests/owner-session-generation-race.test.mjs`: revoked Member/Owner/Admin generation races reject stale requests before writes.
- `tests/historic-worker-v89-rollback-compatibility.test.mjs`: D1 0028 candidate fail-closed test; schema matrix for 0035, 0039 and 0040; retained schema-aware Worker compatibility; explicit proof that deployed v89 is not a safe post-migration rollback.

The v89 incompatibility remains a critical NO-GO: stale Admin session acceptance, cross-Admin/unassigned Member exposure, and Member-to-Owner cookie namespace bootstrap were reproduced by the existing QA regression. The retained schema-aware candidate is the only tested rollback build; it does not certify v89.

### 3. Exact-head QA and restore triggered

Three QA-branch commits:
- Migration fix: `e4082b1b6e86c49c314d515e1ec29cf42708071c`.
- Full-chain regression: `2e77e973f76b26652ebef1617018c81e31bf2f02`.
- Exact-head restore trigger: `75552b5a7b2ae2982785f9688e95c8f69d89b51a`.

New workflows on exact candidate HEAD `75552b5a...`:
- Biner CI #51851207076 — IN PROGRESS at last check; source packing and dependency install passed; full local D1 migration step was running.
- Production snapshot restore #51851201390 — IN PROGRESS at last check; checkout/setup passed; dependency installation was running. The workflow exports production D1 read-only, verifies schema 0028, restores only into isolated local D1, applies candidate migrations, verifies integrity and runs the exact candidate regression suite. No production deployment step is part of this restore workflow.

## Production boundary

Cloudflare D1 schema and migration checks were SELECT-only. D1 Studio reported 59 table/trigger metadata rows and 28 migration rows; `rows_written=0`. No D1 mutation was made. No production Worker deployment, D1 migration, Owner/Admin provisioning, secrets/bindings changes, balances, ledger, rounds, settlements, users, public/auth pages, domain or traffic were changed.

## Gate 0 decision

`NO-GO`. This run fixes a QA migration-chain inconsistency and starts fresh exact-head CI/restore. Remaining critical blockers include Owner auth/assignment/auth_epoch production parity, production cap/Global seed parity, valid public visual baseline, Market Reference provider/feed acceptance, independent security review, and production rollback/live acceptance. The exact authoritative ZIP also needs to be made available in the Library before its mandatory per-run rehash can be performed again.

## Next exact action

Verify Biner CI #51851207076 and snapshot restore #51851201390 on exact HEAD `75552b5a7b2ae2982785f9688e95c8f69d89b51a`. Inspect failed job logs if either is red; if green, record full-chain 0033/0040, Owner bootstrap atomicity, schema-aware rollback and restore evidence. Keep production unchanged.


### Run 514 follow-up — restore verifier mismatch and correction (2026-12-26T04:38+07:00 Asia/Jakarta)

- First exact-head restore #51851201390 (job 160304216092) completed the read-only production D1 export, verified the snapshot at migration 0028, restored the snapshot to isolated local D1, and applied all candidate migrations through 0040 successfully.
- The restore then failed in `scripts/verify-restored-production-d1.mjs:92-93`: verifier expected `KOIN_POLICY_BATCHES_RETIRED`, while migration 0040 correctly replaced the 0033 triggers with `BATCH_QUOTA_RETIRED`. This is a stale verifier expectation, not a migration-apply failure.
- Updated the restored-schema verifier and its synthetic snapshot fixture in `tests/production-backup-restore-workflow.test.mjs` to assert the final 0040 error contract. Commits: verifier `70221c623ab0aa3f718bfa12c842a391b98532d5`; fixture `ec1f98572d268885f2c0c480117bd1eb92a0d8e2`; restore trigger / exact candidate HEAD `ec95c22a4cf877d4264618f121f0afe8a5cfc30d`.
- New exact-head Biner CI #51851488482 is PENDING; new production-snapshot restore #51851486321 is IN PROGRESS at last check. The new restore had completed checkout/setup and was installing dependencies. The earlier CI #51851207076 remained IN PROGRESS on previous HEAD `75552b5a...` at last check.
- No production writes or deployment. Snapshot export is read-only; restore and migrations ran only on isolated local D1. See GitHub jobs #51851201390 and #51851486321.


### Run 514 follow-up — D1 Time Travel capability and corrected restore progress (2026-12-26T04:39+07:00 Asia/Jakarta)

- Cloudflare D1 database metadata GET: `version=production`, `num_tables=24`, region `APAC`, read replication disabled. This confirms the database uses the D1 production storage subsystem that supports Time Travel.
- Read-only current bookmark GET succeeded: `000003b1-00000002-0000514c-6c597fcdc1c2b4d252759a474057a83d`. Bookmark retrieval does not modify D1. The account's Workers plan and exact retention entitlement remain BELUM DIKETAHUI.
- Official Cloudflare D1 documentation says Time Travel retention is 7 days on Workers Free and 30 days on Workers Paid, and a Time Travel restore overwrites the database in place. This is a destructive recovery operation, not a safe QA clone. The existing restore rehearsal correctly uses read-only export and local-only restore.
- After correcting the stale restore verifier expectation, new restore #51851486321 passed production export, exact 0028 verification, isolated local restore, full migration application and restored-clone integrity/foreign-key/Global-policy verification. Its exact candidate source/regression suite was still IN PROGRESS at last check. Biner CI #51851488482 was also IN PROGRESS at source/regression tests. No final PASS is claimed yet.
