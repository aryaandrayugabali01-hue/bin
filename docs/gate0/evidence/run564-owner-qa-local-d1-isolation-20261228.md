# Run 564 — Owner/Admin QA isolation and contaminated shared QA D1

**Timestamp:** 2026-12-28T00:40:00+07:00 (Asia/Jakarta)  
**Task ID:** G0-564-OWNER-BOOTSTRAP-ACTIVE-ADMIN-AND-GLOBAL-50-SEED-REHEARSAL-001  
**Mode:** GitHub branch source update; Cloudflare D1 SELECT-only; no remote QA or production mutation.

## 1. Failure reproduction and root cause

- Existing PR #170 branch: `qa/gate0-owner-auth-clean-main-20261224-run468`.
- Previous exact-head Biner CI #4254 passed on commit `df60c3abf188a8b2c44da5e7860452c911e9b695`; production snapshot restore run #762 passed.
- G0-537 Owner/Admin acceptance run #18 (run ID `52068962046`) failed closed at the exact migration-manifest assertion.
- Failure log showed the candidate source manifest ended at `0040_retire_batch_quota_write_paths.sql`, while shared QA D1 had additional migrations `0038_koin_market_master_v3_symbols.sql` and `0041_koin_topup_qris.sql`. The QA D1 also contained `koin_topup_orders`.
- Cloudflare read-only verification confirms the existing `biner-qa-db` UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`, 26 tables, and applied migrations through 0041, including 0038 and 0041. All four SELECT checks reported `rows_written=0`, `changed_db=false`.
- The acceptance script was correct to stop: the shared QA D1 does not match the candidate's approved 0040 migration manifest and contains out-of-scope Top Up schema. No attempt was made to clean, restore or rewrite that shared database.

## 2. Non-production test-harness correction

Committed on the existing PR #170 branch, not main:

- `scripts/run-g0-537-qa-acceptance.mjs`: replaced Cloudflare API / remote D1 access with a disposable local D1. It now applies the candidate migration directory using `wrangler d1 migrations apply --local --persist-to`, executes verification queries with `wrangler d1 execute --local --json`, runs the Worker locally against the same isolated persistence directory, and removes the temporary local state in `finally`.
- Removed the Cloudflare API token requirement and remote database UUID. The local-only binding uses a zero UUID and `remote: false`; no Cloudflare D1 is created or contacted.
- Fixed the migration filename matcher to `/^\d+_.+\.sql$/`.
- `.github/workflows/g0-537-qa-acceptance.yml`: removed the Cloudflare API token secret and changed the acceptance step to disposable local D1.
- PR #170 branch commits: `e59df0ab13854933862810b0e97b12d063c8db9d` (local-D1 conversion), `a4c94e3778f40d8c394764bcdfbb852184854f98` (regex correction), `f522616b576fc3c6ea7a499354fdae326ac1d9c8` (local-only harness marker / push trigger).
- Latest observed PR #170 head: `f522616b576fc3c6ea7a499354fdae326ac1d9c8`; PR remains Draft and unmerged.

## 3. Verification status

- The old run #19 is still processing the intermediate `e59df0a` commit; its migration regex is superseded by the corrected `a4c94e3` / latest `f522616` head.
- Latest exact-head Owner QA workflow run #21 (run ID `52146442997`) is **PENDING** on `f522616`.
- Latest exact-head Biner CI run #4439 (run ID `52146448152`) is **IN_PROGRESS** on `f522616`.
- No Owner/Admin acceptance PASS is claimed until both the full regression and local D1 rehearsal complete successfully.
- Production D1 `biner-db` remains unchanged at migration 0028; active Owner=0 and active Admin=0.

## 4. Safety

- Shared `biner-qa-db`: SELECT-only; no data/schema/migration change.
- Production `biner-db`: no query or mutation in this task.
- Worker `biner`, domain, bindings, secrets, traffic and public/auth pages: unchanged.
- Candidate changes are limited to the existing PR #170 test script and workflow; no application source, migration or production deployment changed.

**Decision:** Owner/Admin QA acceptance remains **PENDING / NO-GO**.  
**Next exact task:** monitor exact-head run #21 and #4439, inspect logs, correct any failure, then rerun local D1 Owner → Admin → Global 50.00% acceptance.
