# Run 286 — Migration 0029 / restore-verifier reconciliation

- **Timestamp:** 2026-12-18T05:29:04.429+07:00 (UTC 2026-12-17T22:29:04.429Z)
- **Task ID:** `G0-RUN286-RECONCILE-0029-WITH-ACTIVE-ZIP-AND-VERIFY-RESTORE-ROLLBACK-READINESS`
- **Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- **Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- **Package verification:** `sha256sum` exact match; `unzip -t` PASS; manifest 64/64 file hashes and byte lengths PASS.
- **Repository:** `aryaandrayugabali01-hue/bin`
- **Main HEAD:** `5702e7ca2e8552db7540ec57668956df495e8967`
- **Existing Gate 0 branch:** `audit/gate0-v11` at `dd3846cc540f5c43e6f35d62b399db3207e8d671` (diverged from current main: compare reports 715 ahead / 5 behind; source remediation isolated on a current-main child branch).
- **Candidate branch:** `audit/gate0-v11-run286-restore`
- **Candidate commit:** `c0093feb478a9a3c1c3552265cd6a29ca82801f6`
- **Candidate PR:** [#113](https://github.com/aryaandrayugabali01-hue/bin/pull/113), draft/open, base `main`.
- **Exact-head CI:** Biner CI run [#1679](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50173001053), queued at capture; no pass/fail claimed.

## 1. Authoritative package interpretation

The active root README and the active 11 December documents define:
- GLOBAL as the fallback/default **scope** for accounts without an effective PER_USER override.
- Winrate target range 0–100%.
- PER_USER overrides only its selected user.
- No numeric initial Global target is specified in the active README, `02_KEPUTUSAN_PRODUK_FINAL.md`, `03_CATATAN_REVISI_11_DESEMBER_2026.md`, or `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`.

The active ZIP's phrase “GLOBAL default” is a scope/precedence rule, not a numeric 50.00% seed. The ZIP also says facts not established by source remain unknown; an initial percentage must therefore be explicitly configured through the authorized Admin policy flow.

## 2. Defect reproduced from current main source

At main commit `5702e7c`, `migrations/0029_seed_global_winrate_50.sql` inserted a GLOBAL policy at 5000 basis points and an audit row whenever an active Admin/Owner existed. The migration reason itself cites a 15 December decision, outside the active 11 December package.

The current restore verifier `scripts/verify-restored-production-d1.mjs` deliberately rejects the row ID `global-winrate-default-50-20261215` with `UNSPECIFIED_GLOBAL_POLICY_SEED`. The manual restore workflow `.github/workflows/biner-gate0-production-restore.yml` exports production D1 read-only, restores the export to isolated local D1, runs `npm run db:local` (thereby applying 0029/0030), then invokes that verifier. With an active Admin in the snapshot, the old migration would create the row that the verifier rejects. This is a real migration/verifier contract contradiction, not merely a stale note.

## 3. Candidate remediation in PR #113

- Replaced `0029_seed_global_winrate_50.sql` with `0029_global_winrate_requires_explicit_admin_configuration.sql`.
- The replacement preserves migration slot 0029 as an executable `SELECT 1;` no-op. It creates no policy or audit event.
- The first numeric Global policy remains an authenticated Admin action. Until an effective Global policy exists, round creation remains fail-closed.
- Added a regression assertion that migration 0029 contains no policy/audit INSERT and no 5000/50.00% seed.
- Extended the local D1 export/restore integration test: after applying the full migration chain, it inserts a synthetic active Admin, re-executes migration 0029 on local D1, and asserts the Global policy count remains zero.
- Retained the restore verifier test that accepts an unconfigured Global policy and rejects the obsolete 50% seed.

Changed paths (candidate PR only):
- `migrations/0029_global_winrate_requires_explicit_admin_configuration.sql` (added)
- `migrations/0029_seed_global_winrate_50.sql` (removed)
- `tests/production-backup-restore-workflow.test.mjs` (modified)
- `tests/d1-export-restore-local.integration.test.mjs` (modified)

## 4. Live Cloudflare / production D1 recheck

Cloudflare API read-only evidence:
- Worker `biner`: version 89 / 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production storage.
- Worker v88 exists as the previous deployment version and uses the same D1 binding UUID. Its code/schema compatibility with current main and current D1 was **not proven**; no rollback was attempted.
- Worker secret-name inventory contains `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; it does not contain `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. Secret values were not requested or read.
- Production D1: 28 migrations, latest `0028_winrate_multiplier_contract.sql`; 18 legacy wallet rows; 0 Koin accounts, 0 Koin ledger rows, 0 Koin rounds, 0 Global policy rows, 0 rows for the 0029 50% seed; one active Admin, zero active Owners, zero owner_guard rows, one policy-control singleton, zero enabled Global policies.
- Live `sqlite_master` triggers confirm `koin_policy_config_only_winrate` rejects non-PROBABILITY policy configuration and `koin_round_probability_only` rejects non-PROBABILITY rounds/batch identifiers. The same round trigger hard-codes total payout 18500–19500 bp and win-profit 85–95%, while the active ZIP requires 89–95% profit (total multiplier 18900–19500 bp). Current table CHECK still lists legacy `.vxc` symbols; migration 0030 is not applied in production.
- D1 queries were SELECT-only: `rows_written=0`; `changed_db=false`.

## 5. Restore and rollback evidence boundary

- D1 Time Travel bookmark is available. No production restore was executed.
- Cloudflare's current Time Travel documentation states that restore overwrites the database in place and cancels in-flight queries; the restore API requires D1 Write permission. A production restore is therefore not an acceptable rehearsal.
- The repository restore workflow is `workflow_dispatch` only. This execution did not dispatch it; the available GitHub connector supports reads and repository/PR writes but does not expose a workflow-dispatch action. Exact production snapshot export + isolated-local restore remains unexecuted.
- The local D1 integration test is the safe rehearsal path and is included in CI; Run 286 exact-head CI is queued, so its result remains pending.
- Worker v88 rollback compatibility remains **BELUM DIKETAHUI** beyond matching the D1 binding UUID. No deployment or rollback was attempted.

## 6. Production boundary

No public/auth page, production Worker, D1 schema/data, secrets, Owner/Admin account, session, balance, legacy wallet, Koin account, ledger, round, settlement, or user record was changed. No migration, provisioning, deployment, export, restore, or rollback was run against production.

## 7. Decision and next task

**Gate 0 remains NO-GO.** PR #113 is a candidate remediation only and has not passed exact-head CI or been merged. Remaining critical blockers include Owner configuration/guard, BATCH_QUOTA and payout-range/schema mismatch, deployed Worker/source drift, Member market feed and exact disclosure/navigation, complete public visual comparison, and restore/rollback rehearsal.

**Next exact action:** verify CI #1679 on PR #113; if green, merge only the isolated migration/test fix through normal review. Then continue the Gate 0 rollback-compatibility and public-baseline checks without touching production.

## Official Cloudflare references checked in Run 286
- [D1 Time Travel and backups](https://developers.cloudflare.com/d1/reference/time-travel/) — last updated 8 December 2026; restore overwrites the database in place and cancels in-flight queries.
- [D1 Time Travel restore API](https://developers.cloudflare.com/api/d1/time-travel/methods/restore/) — destructive operation; accepted token permission includes D1 Write.
- [D1 bookmark API](https://developers.cloudflare.com/api/d1/time-travel/methods/get-bookmark/) — bookmark retrieval is read-only and accepts D1 Read.


## Candidate PR follow-up — 2026-12-18T05:35:18.071+07:00
- PR #113 now points to exact head `9c830e5bbfa95217648861bb2e6816b43ba6a2d3` (base main `5702e7ca2e8552db7540ec57668956df495e8967`), remains draft/open.
- Initial exact-head CI #1679 failed on two stale test assumptions: Admin slider test still read the removed migration filename; Koin D1 test required the old migration filename and its implicit 50% seed. Those tests were updated to use the no-op migration and create the 50% value only through an explicit synthetic Admin API call in isolated QA data.
- The Admin Winrate screen was corrected: no configured Global policy now displays “Belum dikonfigurasi”; no 50.00% default claim remains; first Global policy is created only after explicit Admin slider interaction; Per User slider is disabled until Global is active.
- Candidate PR changes 7 files (migration rename/no-op, Admin-only UI section/event handling, and four regression/integration test updates). The `src/ui.js` diff is confined to `adminView` and Admin slider event handling; public/auth route code is untouched.
- CI runs #1684/#1685 were cancelled as the branch advanced. Latest exact-head CI [#1686](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50174225822) is in progress; no pass is claimed yet.


## Restore workflow execution correction — 2026-12-18T05:36:40.864+07:00
A review of the actual historical GitHub Actions logs clarifies the restore boundary:
- Restore workflow dispatch runs #1 (14 Dec 2026), #3 and #4 (15 Dec 2026) failed before export/restore because the workflow's effective `CLOUDFLARE_API_TOKEN` environment variable was empty; the failing command was `test -n "$CLOUDFLARE_API_TOKEN"`. The workflow's `CF_API_TOKEN` / `CLOUDFLARE_TOKEN` fallback did not produce an effective token in those runs.
- Therefore those attempts did **not** export production D1, apply migration 0029 to a restored snapshot, or execute the restore verifier. The source-level migration/verifier contradiction is proven by code and unit-test assertions, but not by a completed end-to-end production-snapshot restore.
- The workflow remains blocked until an authorized GitHub Actions secret supplies the effective token. No secret values were read or changed.
- Run 286 did not dispatch the manual workflow. Its latest PR #113 CI #1686 runs isolated local migrations/tests only and does not need production credentials.


## Exact-head validation result — 2026-12-18T05:38:04.380+07:00
- Candidate PR #113 head `9c830e5bbfa95217648861bb2e6816b43ba6a2d3`; Biner CI run [#1686](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50174225822) completed **SUCCESS**.
- Source pack PASS; full D1 migration history applied to isolated local D1 PASS; `npm run check` PASS; `npm test` PASS **376/376, 0 failures**; local D1 export/restore integration included.
- Deployment job `Deploy existing BINER Worker` was SKIPPED. No production deployment or production D1 mutation occurred.
- PR #113 remains draft/open and unmerged because Gate 0 is still NO-GO for other independent critical blockers.
