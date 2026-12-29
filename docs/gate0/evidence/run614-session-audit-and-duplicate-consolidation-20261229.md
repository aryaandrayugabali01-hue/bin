# Run 614 — Session audit, duplicate cleanup and release boundary

**Task ID:** G0-614-SESSION-AUDIT-AND-DUPLICATE-CONSOLIDATION-001  
**Timestamp:** 2026-12-29T22:34:10+07:00 Asia/Jakarta  
**Repository:** `aryaandrayugabali01-hue/bin`  
**PR:** https://github.com/aryaandrayugabali01-hue/bin/pull/166  
**QA branch:** `qa/biner-v11-12-symbols-qris-sync-20261224`  
**Current exact HEAD:** `30b013943ef4571da5c0bdf27e60e885161c107c`  
**Disposition:** duplicate cleanup committed; latest exact-head CI is queued/in progress; Gate 0 remains NO-GO.

## 1. Owner credential custody

- Username chosen in chat: `owner`.
- The supplied candidate password was rejected as too weak and was not stored as a Cloudflare Worker secret.
- No Owner credential, bootstrap key, or production secret was written or changed in this session.
- Production Worker secret metadata currently exposes only these names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner or Dipay secrets are present. Secret values were not read.

## 2. Repository duplicate audit and cleanup

- Current candidate tree at HEAD `30b013943ef4571da5c0bdf27e60e885161c107c`: 211 tracked blobs; exact duplicate Git blob groups: 0.
- Original main baseline tree checked earlier in this session: 168 blobs; exact duplicate Git blob groups: 0.
- Static asset modules `src/static-assets-core.js`, `src/static-assets-extra.js`, `src/static-assets-brand.js`: 22 asset entries parsed; duplicate binary payloads: 0.
- `src/member-market.js` and `src/market-data.js`: no duplicate named function declarations were found in the inspected exported/runtime functions; they serve different Member market and legacy trade-market functions.
- `.env.example` and `.dev.vars.example` have different purposes and no duplicate variable names.
- Historical Top Up documentation overlaps in subject but represents separate dates/scopes: 24 December is the current binding BOS product decision; the 22 December files retain the earlier amendment and implementation evidence. They were not deleted or treated as current authority where superseded.

### Committed cleanup

- Removed the unreachable “Report missing Cloudflare token” step after the production credential guard exits non-zero.
- Removed redundant workflow-level `npm run source:pack` invocations from `deploy.yml`, the candidate restore workflow, and the former production restore workflow. `npm test` retains the canonical single source-pack invocation.
- Added regression tests for fail-closed deployment credential handling and one source-pack invocation per CI job.
- Found and corrected over-escaped test regex assertions before final CI.
- Consolidated duplicate production snapshot/v89 rollback workflows. The former `biner-gate0-production-restore.yml` was deleted. Its `run331` and `run166` triggers, audit-branch PR sentinel guard, and exact-PR-head checkout were moved into `biner-v89-artifact-rollback.yml`; existing `run469` trigger, Time Travel retention evidence, Owner preflight, private export diagnostics handling, local-only restore through migration 0041, actual v89 compatibility regression, and cleanup steps were retained.
- The separate `biner-gate0-candidate-restore.yml` remains because it tests candidate schema/Admin acceptance without substituting for the historical v89 rollback test.

## 3. Exact-head CI after cleanup

Latest exact candidate: `30b013943ef4571da5c0bdf27e60e885161c107c`.

- Push CI run `52553413828`: queued at the time of this evidence capture.
- PR CI run `52553428153`: queued at the time of this evidence capture.
- Prior runs on intermediate heads were cancelled when subsequent fixes/cleanup commits superseded those heads. They are not counted as failed tests and do not establish acceptance for the current HEAD.
- The previous unmodified workflow baseline commit `aefc210d9f29e56f5845172a24639e5d8827d88e` passed exact-head CI 553/553, but that is not the current candidate after duplicate cleanup.
- The current candidate's test/build result is therefore **PENDING**. No current-head artifact is claimed as PASS until the two latest runs finish.

## 4. Revisi 8 authority ZIP audit

Original uploaded archive:
- Filename: `BINER_Member_v1.1_ACUAN_FINAL_REVISI_8_2026-12-24.zip`
- SHA-256: `e1194d621f1ad96e9220086e3949d8652acd198f77aa28d5f2460cfbd7641934`
- Manifest file count: 84; independently recomputed hashes: 84/84 PASS.
- ZIP entries: 85; duplicate paths: 0; duplicate file-content groups: 0.
- The internal status document incorrectly stated `Revisi paket: 7`, while the archive name and manifest stated revision 8.

Corrected copy created in the conversation:
- Filename: `BINER_Member_v1.1_ACUAN_FINAL_REVISI_8_2026-12-24_AUDIT_FIX.zip`
- SHA-256: `e7d4545775cae23bfbbcf63802c701eeac1f75711e4a970d8027f326e6052fc1`
- Manifest hashes: 84/84 PASS; no duplicate paths or identical-content groups.
- Only the internal status revision label and manifest metadata/hash were updated. All 65 files in the preserved 11 December baseline are byte-identical to the original archive.

## 5. Production Cloudflare read-only state

- Worker: `biner`; latest production deployment remains deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- D1: `biner-db`; migration history ends at `0028_winrate_multiplier_contract.sql`.
- Owner count: 0. `owner_guard` rows: 0.
- `auth_epoch` columns absent; `admin_user_assignments` absent; `koin_topup_orders` absent.
- No Owner credentials or Dipay credentials are configured in the current Worker secret inventory.
- All statements in this recheck were read-only. Every D1 query returned `rows_written=0` and `changed_db=false`.

## 6. Release approvals and gate decision

- PR #166 remains OPEN / DRAFT / NOT MERGED. Formal reviews: 0; inline review threads: 0.
- PR #170 remains OPEN / DRAFT / NOT MERGED. Formal reviews: 0. A prior automated review failure was on an older PR head and is not a current-head independent security review.
- GitHub `production` Environment reviewer/prevent-self-review settings remain **BELUM DIKETAHUI**; the connected GitHub interface did not expose the required Environment settings endpoint.
- Production backup-retention proof is not complete; previous inspection was blocked by account permission.
- The deployed Worker v89 has not been demonstrated compatible against the candidate schema after migrations 0035/0039/0041; the older rollback acceptance remains unproven.
- Current Gate 0 decision remains **NO-GO**.

No Worker deployment, D1 production migration/write, Owner bootstrap, secret mutation, traffic change, Koin/ledger/round mutation, or payment action was performed.

## Next exact task

`G0-615-EXACT-HEAD-CI-CLOSEOUT-AND-RELEASE-BLOCKER-RECHECK-001` — close push and PR CI on `30b013943ef4571da5c0bdf27e60e885161c107c`, retain current schema-aware artifact integrity, then continue only with the independent security review, verified Environment protection, backup-retention evidence, and production-compatible rollback acceptance.
