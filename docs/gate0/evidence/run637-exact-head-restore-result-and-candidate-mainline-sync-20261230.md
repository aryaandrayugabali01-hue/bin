# Run 637 — Exact-head restore result and candidate mainline sync

**Timestamp:** 2026-12-30T20:24:00+07:00 Asia/Jakarta
**Task:** G0-637-EXACT-HEAD-RESTORE-RESULT-AND-CANDIDATE-MAINLINE-SYNC-ACCEPTANCE-001
**Authority:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip — SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## 1. Authority verification

- Exact Library file located at `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` and materialized for inspection.
- SHA-256 matches the required value.
- `unzip -t` reports no compressed-data errors.
- `MANIFEST.json` declares 64 files; all 64 file sizes and SHA-256 digests match.
- README root confirms the package is a product/reference plan, not proof that source, API, database or deployment is complete. The 19 December BOS override remains authoritative for the 0.85–0.95 profit component and 1.85x–1.95x total return; the ZIP's old 0.89–0.95 sentence is superseded only for that value.

## 2. Fresh GitHub state

- Repository is private; default branch main.
- Main HEAD: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`, committed 2026-12-30T13:10:05Z.
- Main CI run `52756784966`: SUCCESS; 419 tests passed, 0 failed, 0 skipped; deploy job SKIPPED.
- PR #170 remains OPEN/DRAFT/UNMERGED, base SHA `242fe22363af465aa926dbb27acfd1e89f68d711`, candidate branch `qa/gate0-owner-auth-clean-main-20261224-run468`, head after Run 637 `528a42ebee5e7109e3550a45ed92cef979d0a9e5`; 169 commits, 60 changed files, 0 formal reviews, 0 requested reviewers.
- Main branch protection is false according to the GitHub branch API.

## 3. Candidate QA result and root cause

- Candidate CI run `52749523850` on previous head `5e086a1a40ec317581d9c83f460f2fb4dbfc4049`: SUCCESS, 514 passed, 0 failed, 1 skipped; deploy SKIPPED.
- G0-537 Owner/Admin/Global-50 run `52749515736`: SUCCESS, 518 passed, 0 failed, 1 skipped. Logs confirm direct Owner credential login, singleton Owner guard, Owner-created Admin, Admin role boundary and Global policy audit PASS on disposable local D1.
- Production snapshot restore run `52749515764`: FAILED 518 passed, 1 failed. Exact failure: `assert.ok(assignedListA.unassigned.some(row => row.id === memberB))`.
- Source review of candidate `src/index.js` confirms `unassigned` is the global set of active/frozen users with no active assignment to any Admin. After Admin B claims Member B, Member B must be absent from Admin A's unassigned list. The test expected the opposite. This was a test expectation defect, not evidence of an API ownership leak.
- Corrected assertion to require Member B not appear in the global unassigned list. Test fix commit: `b757dc3e2cea1d29c3b6694385825acae5de0a1e`.
- Appended a new existing restore trigger entry and committed `528a42ebee5e7109e3550a45ed92cef979d0a9e5` to rerun exact-head snapshot restore and candidate CI. At the evidence checkpoint, no new workflow run was returned for either commit; rerun status is PENDING.

## 4. Fresh Cloudflare and production D1 evidence

- Worker `biner` active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `biner.my.id`; D1 binding `DB` to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 has 24 application tables and latest applied migration 0028.
- `users` and `sessions` lack `auth_epoch`; `admin_user_assignments` does not exist; `owner_guard` has 0 rows.
- Role/status aggregate: one Admin/CLOSED; five User/ACTIVE; eleven User/CLOSED.
- `koin_accounts`, `koin_ledger`, `koin_rounds` and `koin_policy_versions` each contain zero rows.
- Existing stake trigger still allows 100,000.00 Koin; final maximum 50,000.00 Koin is not live.
- New policy and round triggers enforce PROBABILITY and reject batch fields, but `koin_policy_batches` has only a no-delete trigger in the current production trigger inventory; INSERT/UPDATE retirement guard is not evidenced.
- All production SQL used SELECT/PRAGMA only. Every query returned rows_written=0; changed_db=false.

## 5. Release protection and current public documentation

- GitHub's official documentation states required reviewers for deployment environments are only available on public repositories for Free/Pro/Team plans; private repositories need Enterprise for that protection rule. Repository plan remains BELUM DIKETAHUI. Official references: [Reviewing deployments](https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/review-deployments) and [Deployments and environments](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments).
- Main branch is currently unprotected; PR #170 has no independent formal review.

## 6. Production change boundary

No public/auth pages, Worker production, D1 production, secrets, bindings, accounts, balances, ledger, rounds, settlements, traffic or domain were changed. No production migration, restore, provisioning or deployment occurred.

## 7. Decision and next task

**Gate 0 remains NO-GO.** The corrected exact-head restore/CI must complete, candidate/mainline divergence must be reconciled, and production Owner, migration parity, public visual, market rights, rollback and release acceptance must still be evidenced.

Next task: `G0-638-EXACT-HEAD-RESTORE-RERUN-AND-MAINLINE-RECONCILIATION-001`.

## 8. Live Worker Owner binding inventory

Cloudflare GET Worker script settings returned binding names/types only; secret values were not requested or read. Active Worker v89 bindings: `ADMIN_PASSWORD` (secret_text), `ADMIN_USERNAME` (secret_text), `DB` (D1), `GOOGLE_CLIENT_ID` (secret_text), `GOOGLE_CLIENT_SECRET` (secret_text). `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Observability logs/traces are enabled. No settings were changed.


### Run 637E — exact-head rerun status checkpoint (2026-12-30T20:26+07:00)

- The existing restore trigger on candidate head `528a42ebee5e7109e3550a45ed92cef979d0a9e5` started production-snapshot restore workflow `52759171714` and G0-537 Owner/Admin/Global-50 workflow `52759171687`.
- At this checkpoint both workflows remain IN_PROGRESS. The restore workflow completed read-only export, exact migration-0028 snapshot verification, isolated restore/migrations and restored-clone integrity/foreign-key/policy verification; its full source/regression step is still running. The Owner QA workflow completed setup, dependency install and source packing; its source/regression step is still running.
- No exact-head PASS is claimed. No current-head Biner CI workflow run was returned for the test-fix commit; the restore workflow includes the full candidate source/regression suite.
- Next checkpoint must inspect both workflow conclusions and only accept the fixed Admin A/B assertion after the exact-head restored-D1 test passes.
