# Run 636 — Restore, rollback and Owner production parity recheck

**Task ID:** G0-636-RESTORE-ROLLBACK-OWNER-PRODUCTION-PARITY-RECHECK-001  
**Timestamp:** 2026-12-30T19:27:10.791+07:00 (Asia/Jakarta)  
**Mode:** production read-only inspection; QA restore only on isolated local D1.

## Authority package

- Library file: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP CRC: PASS; manifest: 64 files; all 64 internal SHA-256 values match.
- README is the package's highest authority. BOS's explicit 15/19 December amendments override only the exact conflicting fields: PROBABILITY only, BATCH_QUOTA retired, Global 50.00%, stake 100.00–50,000.00 Koin, closed-loop non-cash, no Koin-to-IDR conversion, profit component r=0.85–0.95 in 0.01 steps and total return 1.85x–1.95x.

## Repository and candidate state

- Current main: `41f0116a1629fdaedbdd035d454d587c6a737f7c`.
- Audit branch before this evidence: `840fef072d71b0ae83a58c45b28865202ef5d1f8`; compare with main: 1,775 ahead, 2 behind, 300 changed paths. It remains a documentation/evidence branch, not merge-ready.
- PR #170 exact head after Run 636 trigger: `5e086a1a40ec317581d9c83f460f2fb4dbfc4049`; branch `qa/gate0-owner-auth-clean-main-20261224-run468`; OPEN/DRAFT/UNMERGED; 167 commits ahead, 2 behind, 60 changed files, zero formal reviews.
- Current main has two commits after PR #170's merge base. They remove verified orphan files and a duplicate Member UI test; the candidate overlaps on `tests/member-koin-ui.test.mjs`. Exact candidate synchronization remains open.

## Live Cloudflare identity

- Worker `biner`: active v89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `biner.my.id`; cron `* * * * *`.
- Worker v89 binding `DB` points to D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Active v89 secret binding names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner secret names are absent. Secret values were not accessed.
- D1 metadata: 24 tables, 446,464 bytes, APAC. Current Time Travel bookmark lookup succeeded; no production restore was run.

## Production D1 read-only findings

- Latest applied migration: `0028_winrate_multiplier_contract.sql`, id 28.
- `users.auth_epoch` and `sessions.auth_epoch` are absent; `admin_user_assignments` is absent.
- `owner_guard` exists with zero rows. User role/status counts: one Admin/CLOSED, five user/ACTIVE, eleven user/CLOSED; no Owner or active Admin.
- Koin row counts: accounts 0, ledger 0, rounds 0, policy versions 0.
- Live stake trigger permits 100,000.00 Koin; the 50,000.00 cap is not live.
- `koin_round_probability_only` is present and enforces PROBABILITY, no batch fields, server-owned payout fields and 1.85x–1.95x payout snapshot bounds. `koin_policy_distribution_probability_only` is absent.
- Only batch trigger found is `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards are absent.
- All SQL/PRAGMA operations were read-only: `rows_written=0`, `changed_db=false`.

## Candidate migration and rollback evidence

- Main migration files include 0031 Global 50 seed, 0032 50,000 stake cap and 0033 batch INSERT guards. Candidate PR #170 adds 0035 auth_epoch, 0039 Admin–Member assignment and 0040 complete BATCH_QUOTA write retirement.
- Migration 0031 creates Global 50.00% only when an active Admin actor exists. Current production's only Admin is CLOSED, so no Global policy exists.
- Candidate `tests/historic-worker-v89-rollback-compatibility.test.mjs` pins historical Worker source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` and its index/Koin source hashes. It verifies v89 fails closed on schema 0035/0039, then verifies the retained schema-aware candidate Worker works after migrations 0035/0039/0040 on the same isolated local D1 clone.
- Candidate `scripts/worker-version-control.mjs` snapshots version IDs, captures exactly one newly uploaded version only when deployed at 100%, and reasserts the pinned schema-aware version through a Cloudflare deployment plus read-after-write check. No candidate Worker version has been deployed; no production rollback was executed.

## Exact-head QA execution

- Candidate restore workflow run [52749515764](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52749515764): exact candidate checkout PASS; read-only production D1 export PASS; exact 0028 snapshot verification PASS; isolated local restore and candidate migration PASS; restored-clone integrity, foreign-key and policy verifier PASS; full candidate source/regression suite IN_PROGRESS at capture.
- G0-537 Owner direct credential / Admin / Global 50 run [52749515736](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52749515736): disposable local D1 setup PASS; source/regression suite IN_PROGRESS; direct Owner/Admin/Global-50 acceptance pending at capture.
- Candidate Biner CI run [52749523850](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52749523850): source packing, dependency install and full local migration history PASS; `npm run check && npm test` IN_PROGRESS at capture.
- Previous candidate CI run [52740848185](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52740848185) is SUCCESS for prior head `cf8afc1521a7763ce283c6dc3777613455f77af4`; it does not replace exact-head Run 636 results.
- Candidate release workflow now checks a protected `production` environment for an independent required reviewer and `prevent_self_review=true`, and scopes Cloudflare token use to individual steps. Actual environment protection configuration is BELUM DIKETAHUI through the connected reader. Current main branch protection is disabled.

## Decision and production-change statement

**GATE0_DECISION: NO-GO.** Production parity, Owner, Admin assignment, 50,000 cap, complete batch retirement, public baseline, market rights, exact rollback and live acceptance are not all PASS. Pending workflows do not close Gate 0.

Public/auth pages: unchanged. Production Worker: unchanged. Production D1: unchanged. Secrets/bindings: unchanged. Users, balances, ledger, rounds and settlements: unchanged. No production deployment, migration, provisioning or mutation occurred. Snapshot export is read-only; all restore/migration/testing after export occurred on isolated local D1.

**Next task:** G0-637-EXACT-HEAD-RESTORE-RESULT-AND-CANDIDATE-MAINLINE-SYNC-ACCEPTANCE-001.


## Run 636D — D1 Time Travel and Worker version inventory

- D1 database version is `production`; current Time Travel bookmark retrieval succeeded. The exact bookmark value is intentionally not copied into reports.
- Worker version inventory: 89 versions. Active v89 is pinned at 100%; v88 is the immediately preceding 100% deployment.
- Cloudflare documentation: Time Travel restore is an in-place destructive operation, requires D1 Write permission and cancels in-flight queries/transactions. No production Time Travel restore was performed; retention window is BELUM DIKETAHUI.
- The candidate production-export/local-restore workflow is a non-destructive backup/restore rehearsal, not a production restore/undo test. Live Worker rollback remains unverified.
