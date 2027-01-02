# Run 606 — exact-head CI, production-snapshot restore and Owner/Admin QA

**Timestamp:** 2026-12-29T16:58:29+07:00 (Asia/Jakarta)  
**Task:** G0-606-EXACT-HEAD-OWNER-ADMIN-GLOBAL50-AND-SCHEMA-AWARE-ROLLBACK-RESTORE-ACCEPTANCE-001  
**Mode:** Read-only production inspection + isolated local D1 QA. No production release.

## Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP integrity: PASS.
- Manifest: 64/64 files SHA-256 verified, 0 missing, 0 mismatch.
- Reopened root `README.md`, Master Plan, final product decisions, 11 December revision, Admin Winrate specification, Gate 0 checklist, data/API contract, QA acceptance and change-control.

## Repository and production identity

- Main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this update: `b1b19e75678dc4449cd61e1d688983b4a23fd3a6`.
- QA branch before trigger: `f4420163d601c0b1ef70f854a9b6f197c9669223`.
- QA trigger commit: `0ea7c5c3082b27946f225871e6c0e9f14ccb34d0`.
- PR #170: OPEN / DRAFT / UNMERGED; current head is the QA trigger commit; formal reviews: 0; requested reviewers: 0.
- PR #127: merged.
- Worker `biner`: v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration 0028 (`0028_winrate_multiplier_contract.sql`).
- D1 read-only aggregate: Owner=0, owner_guard=0, active Admin=0, Koin accounts=0, Koin ledger=0, Koin rounds=0, policy versions=0. Production SQL metadata: `rowsWritten=0`; no database mutation.
- Cloudflare secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` remain absent; no secret values were read.
- Current production schema has no `auth_epoch` columns or Admin–Member assignment table. Stake-bound trigger remains 100,000.00 Koin; migration 0032 is not live. Batch table has only its no-delete trigger; insert/update retirement guards are absent. Migration 0031 Global seed is not live.

## QA release workflow and regression

- Inspected candidate `scripts/worker-version-control.mjs`, `scripts/post-deploy-smoke.mjs`, `.github/workflows/deploy.yml`, `tests/release-workflow-rollback.test.mjs`, and `tests/post-deploy-smoke.test.mjs`.
- Release sequence: Owner preflight → pre-deploy version snapshot → schema-aware Worker deploy → exact new-version capture and 100% traffic verification → D1 migrations → public/health/config/auth smoke. On migration or smoke failure, the workflow re-pins the captured schema-aware version and verifies the deployment through Cloudflare read-after-write.
- Cloudflare official Create Worker Deployment API accepts `strategy: percentage` with version IDs and traffic percentages totaling 100%; the candidate uses a single version at 100%. Cloudflare version docs state the 100 most recent versions are retained, with older versions retained for 30 days. References: https://developers.cloudflare.com/api/workers/deployments/methods/create/ and https://developers.cloudflare.com/workers/versions-and-deployments/.
- Prior exact head `6aea2163d21ff608e6fc5c18d2bacc4813faad31` failed one pause smoke test because the test reused a consumed Response body. Commit `f4420163d601c0b1ef70f854a9b6f197c9669223` corrected the fixture to construct a fresh Response for each request.
- Parent exact-head Biner CI #52493220799: SUCCESS; 516 tests, 515 passed, 0 failed, 1 skipped; deploy job skipped.
- Updated existing QA trigger file `docs/gate0/evidence/run468-restore-rehearsal.trigger` to launch exact-head CI, production-snapshot restore and G0-537 QA on commit `0ea7c5c3082b27946f225871e6c0e9f14ccb34d0`.
- Current exact-head workflows at evidence capture:
  - Biner CI #52495459245: IN_PROGRESS.
  - Production snapshot restore #52495449413: IN_PROGRESS. Read-only production export, exact 0028 watermark, isolated local restore/migrations, and restored-clone integrity/Global-policy verification have passed; source/regression suite is running.
  - G0-537 Owner/Admin/Global-50 QA #52495449377: IN_PROGRESS. Dependency install and source packing passed; regression suite is running; direct Owner/Admin QA has not started.
- No PASS is claimed for the three in-progress exact-head runs.

## API/legacy route source check

- Current main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`, lines 574–615: legacy wallet, deposit, withdrawal, exchange, trading, Dipay invoice/callback/status and legacy admin/owner money routes are centrally rejected with HTTP 410 `LEGACY_FEATURE_DISABLED`.
- Lines 607–612 reject unsafe cross-origin methods with HTTP 403 `CROSS_ORIGIN_FORBIDDEN`. No OPTIONS handler is present; previous live OPTIONS checks remain HTTP 404. External browser/mobile/partner consumers remain BELUM DIKETAHUI.
- This is source-level current-main evidence, not a claim that every deployed-v89 route has been live-smoke-tested.

## Decision and safety

- Gate 0 remains **NO-GO**.
- Critical open items: production Owner custody/provisioning; production migration parity (0031/0032/0035/0039/0040); production Admin/Global policy; independent formal review of PR #170; market provider/symbol/freshness acceptance; complete 9-screen/14-state frontend acceptance; external API consumer inventory; production rollback and live post-deploy acceptance.
- Public/auth pages, production Worker, D1 data/schema, secrets, bindings, users, balances, ledger, rounds, settlements, domain and traffic were not changed.
- All production D1 queries were SELECT-only; `rowsWritten=0`; `changed_db=false`.

**Next exact action:** close the three exact-head workflows, inspect their test/restore results, repair any failures on the same QA branch, then update the Gate 0 decision matrix with exact-head evidence. Production remains untouched.


### Run 606 exact-head CI closeout (2026-12-29T17:01:37+07:00 Asia/Jakarta)

- Exact QA trigger commit `0ea7c5c3082b27946f225871e6c0e9f14ccb34d0` Biner CI #52495459245 / run `52495459245`: **SUCCESS**.
- Full local D1 migration history passed; `npm run check` and `npm test` passed: 516 tests, 515 passed, 0 failed, 1 skipped. Production deployment job: SKIPPED.
- Exact-head production-snapshot restore #52495449413 remains IN_PROGRESS. Read-only export, 0028 watermark verification, isolated local restore/migrations, and restored-clone integrity/Global-policy verification passed; exact source/regression suite remains running.
- Exact-head G0-537 Owner/Admin/Global-50 QA #52495449377 remains IN_PROGRESS at source/regression checks; direct Owner/Admin acceptance has not started.
- No production deployment or D1 write occurred. Gate 0 remains NO-GO until restore and Owner/Admin QA close and remaining production/review/market/live-acceptance blockers are resolved.
