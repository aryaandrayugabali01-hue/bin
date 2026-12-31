# Run 672 — live D1, retired-policy enforcement, and exact-head CI recheck

- Timestamp: 2027-01-01T00:34:26+07:00 (Asia/Jakarta).
- Authority package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC and 64-entry manifest verification PASS.
- Main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Existing audit branch: `audit/gate0-v11`; compare against main reports 2,060 commits ahead, 0 behind, 300 changed paths (292 docs, 8 workflow files; no runtime source or migration path in the returned 300-file diff). This is an accumulated audit branch, not a merge-ready small diff.
- Owner QA branch `qa/gate0-owner-auth-clean-main-20261224-run468`: compare reports 200 commits ahead, 0 behind, 62 changed files. PR #170 remains open/Draft; formal review submissions and review threads are both 0.

## Cloudflare production identity and D1

- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Domain: `https://biner.my.id`.
- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; latest applied migration 0028.
- Worker was found in the connected Primary Cloudflare account. The separate `zaindodi` connection returned no `biner` Worker; no account or resource was changed.
- Read-only binding metadata lists `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; no Owner credential/bootstrap binding name is present. Secret values were not read.
- `owner_guard` exists with 0 rows. `admin_user_assignments` is absent. `auth_epoch` is absent from both `users` and `sessions`.
- Aggregate account counts: active Owner 0; active Admin 0; closed Admin 1; active Member 5; closed Member 11. No user identifiers or personal records were read.
- Koin tables: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`.
- Production triggers: round insertion enforces PROBABILITY and the 1.85x–1.95x payout snapshot; settlement validates profit 85–95; stake bounds remain 10,000–10,000,000 cents (100.00–100,000.00 Koin). Policy INSERT trigger rejects new non-PROBABILITY GLOBAL rows and batch fields. Policy versions are immutable. The retired batch table has a no-delete trigger only; no INSERT/UPDATE guard was found.
- Every D1 query in this run was SELECT or schema metadata inspection: `rows_written=0`; `changed_db=false`.

## Reproduced current-main product-contract defect

- Current-main `src/koin-engine.js` blob: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- Current-main `tests/koin-engine.test.mjs` blob: `2ea4090bf5839392f106525d2eec8a2e2099552f`.
- Current-main `resolvePolicy()` does not validate the selected GLOBAL row's `distribution_mode` or `batch_size`; it always emits `distributionMode: 'PROBABILITY'`. Its existing Global/Per User test fixture supplies `BATCH_QUOTA` and expects that row to be accepted as PROBABILITY.
- Synthetic Node source-level reproduction using the exact current-main and candidate function logic: current main returned `configured=true`, `effective_distribution=PROBABILITY` for a historical GLOBAL `BATCH_QUOTA` row. The guarded candidate returned `configured=false`, reason `GLOBAL_POLICY_MODE_RETIRED`.
- PR #170 candidate already contains the guard and a dedicated regression test; candidate source blob `0c533b21ec398eca2dca88fc0b3c3f6864649d0d`, test blob `97f77da8e5e653c79d16fd593c7fc8489e867e15`. PR #170 remains Draft and unreviewed.

## Minimal non-production fix created

- Branch: `fix/g0-reject-legacy-batch-global-policy-20270101`.
- PR #175: https://github.com/aryaandrayugabali01-hue/bin/pull/175 (open, Draft).
- Head: `b09962dce1d34280b48cc515e50d8fed7310fb2a`.
- Two files changed: `src/koin-engine.js` rejects a GLOBAL policy unless `distribution_mode='PROBABILITY'` and `batch_size IS NULL`; `tests/koin-engine.test.mjs` changes the valid fixture and adds regression cases for both legacy BATCH_QUOTA and non-null batch size.
- Source blob after update: `81d824dfcb8b4034f7bbf7dc1725117560fa55c7`; test blob after update: `2e0fa5bc7b85fbabb136fad1358958bef7094361`.
- Local synthetic reproduction passed: current-main path accepts the retired row; guarded path rejects it. Full repository test suite remains unverified because the candidate CI runner did not start.

## CI and public baseline

- Main Biner CI run `52756784966`: validate job PASS; log confirms 419 tests, 419 passed, 0 failed; deployment job SKIPPED.
- PR #170 candidate reruns: Biner CI `53000570023`, G0-537 `53000562936`, restore `53000562928`. All failed before steps; job steps/logs were absent. Log retrieval returned HTTP 404 `BlobNotFound` at 2026-12-31T17:30:29Z.
- PR #175 Biner CI `53009304401`: validate job failed before steps; job log retrieval returned HTTP 404 `BlobNotFound` at 2026-12-31T17:34:21Z. Failed-job rerun was accepted; latest poll had no jobs yet.
- GitHub Status currently reports All Systems Operational. The Dec 31 Actions runner-start-delay incident was marked resolved at 00:19 UTC, but the repository-specific runner failure remains unproven.
- Browser Rendering Quick Action captured a supplemental root mobile JPEG at 390×844; 88,976 bytes; SHA-256 `8474db2c3f2d9973e5793e9ac39ad61447efd2297c3037f750a798caaa9e2176`. It was not persisted as a repository artifact and is not counted as a new accepted baseline capture.
- A subsequent Browser Run route-matrix script was rate-limited with HTTP 429/code 2001 and a 20-second retry instruction. Direct web-reader opens were inaccessible; no HTTP status was inferred. Retain accepted Run 575 baseline: 48/48 captures, 28/28 HTTP checks, 24/24 visual pairs.

## Gate 0 decision

**NO-GO.** Critical blockers remain: production Owner/bootstrap absent; production schema still 0028 with 100,000 Koin cap and incomplete retired-batch write protection; current main has a reproducible legacy GLOBAL BATCH_QUOTA policy acceptance defect; PR #175 fix is Draft and exact-head CI has not run; Owner/A-B isolation and restore/rollback acceptance remain unverified.

Production public/auth pages, Worker, D1, secrets, bindings, balances, ledger, rounds, settlements, and users were not changed.

## Run 672 follow-up — local policy guard matrix and latest CI retry

- Local Node source-level regression matrix: `node /mnt/data/biner-g0-672-policy-guard-regression.mjs` → **PASS 3/3**. Cases: legacy GLOBAL BATCH_QUOTA rejected; PROBABILITY with non-null batch_size rejected; valid PROBABILITY with null batch_size accepted.
- PR #175 failed-job rerun was accepted, but validate job still failed before steps. New job ID `164135047037` had no steps/log URL; log retrieval returned HTTP 404 `BlobNotFound` at 2026-12-31T17:35:22Z. Full exact-head CI remains unverified.

