# Run 653 — exact-head restore retry, auth-contract diagnosis, and live D1 recheck

**Timestamp:** 2026-12-31T05:25:30+07:00 Asia/Jakarta  
**Task:** G0-653-EXACT-HEAD-RESTORE-ADMIN-AB-AND-OWNER-ACCEPTANCE-001  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original package name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** ZIP CRC passed; manifest 64/64 file SHA-256 and byte-length checks passed. Root README and the specified Master Plan, product decision, 11 December revision, Admin Winrate specification, Gate 0 checklist, QA acceptance and release change-control documents were reopened. The explicit 15 and 19 December BOS amendments remain controlling for their exact scopes.

## 1. Repository and candidate identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Audit branch before this report: `audit/gate0-v11` at `54a51dd4439cea56c27e6b9206d611980d88b94c`.
- PR #170: Draft, open, 194 commits, 62 changed files, 7,101 additions and 399 deletions. Latest QA branch head after the trigger-only commit: `433e5d9ca18708732060b943b1210c0ff1e5cda4`. PR is reported mergeable; no formal review submissions exist.
- The prior candidate source/test head was `a708f7efb04e7ef4a2412ac6ff7582296ff3ef95`. The new commit only appends the exact-head restore trigger; it does not change application source or migrations.

## 2. Restored-D1 test failure diagnosis

Historical restore run `51897644405`, job `160453434993`, checked out candidate `6650170a20dcec942aa71a7fb107f7e556dafb33`. Snapshot export, exact 0028 verification, local restore, candidate migrations and restored-clone verifier all passed. The regression suite recorded 484 passed and one failed.

The sole failure was the Member-cookie namespace assertion in `tests/admin-assignment-restored-d1-http.integration.test.mjs`: the older test expected HTTP 403 but received HTTP 401. The current source deliberately resolves an Admin route using the `biner_admin_session` cookie namespace; a Member `biner_session` is not an authenticated Admin session. Evidence in current candidate source:
- `src/index.js` lines 111–123: role is derived from the requested session-cookie namespace.
- `src/index.js` lines 1037–1041: Admin route requires the Admin role.
- Current test lines 343–347: Member-cookie request expects 401 with the namespace-specific explanation.

The current candidate therefore corrected the test contract to 401. This was a QA assertion correction, not a production auth-code change. However, the corrected test has not yet passed in a full restored-D1 run on the latest head.

## 3. Exact-head workflow execution

- Previous candidate Biner CI run `52838147333` on `a708f7ef...` failed before runner allocation: job `163584490286`, `runner_id=0`, empty `steps`.
- Trigger commit `433e5d9...` started:
  - Biner CI `52852378012`;
  - G0-537 Owner/Admin/Global QA `52852371347`;
  - Gate 0 production snapshot restore `52852371387`.
- Failed-job rerun was accepted for all three. Attempt 2 again completed as failure before any step ran. GitHub Jobs API reports `runner_id=0`, empty runner name and `steps=[]` for each job. Logs are unavailable because no runner executed the jobs.
- No PASS is claimed for the current exact head. The prior CI success on the older `6650170...` commit does not validate the latest head.

## 4. Current production read-only snapshot

- Worker: `biner`, version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`, 24 tables.
- Applied migration head: 0028, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- User role/status aggregate (no personal records): 5 active users, 11 closed users, 1 closed Admin, 0 Owner.
- `owner_guard`: 0 rows. `admin_user_assignments`: table absent. `users.auth_epoch` and `sessions.auth_epoch`: absent.
- Koin accounts, Koin ledger, Koin rounds, policy versions and policy audit: all 0 rows.
- All D1 statements in this run were SELECT/metadata inspection. Every successful query reported `rows_written=0` and `changed_db=false`.

## 5. Protection and review

The GitHub branch endpoint reports `main.protected=false`, with required status-check enforcement off and no required contexts. The QA and audit branches are also unprotected. PR #170 has no formal review submissions. The production environment reviewer configuration is not readable through the available connector endpoint and remains **BELUM DIKETAHUI**.

## 6. Gate 0 decision

**NO-GO.** The latest exact-head CI/restore has not executed because GitHub assigned no runner. Production remains Worker v89 / 100% and D1 0028. Owner custody, active Admin provisioning prerequisite, auth/assignment schema parity, branch protection/reviewer configuration, market-data entitlement and live rollback/post-deploy acceptance remain open.

**Production changes:** none. Public pages/auth pages, Worker, D1, secrets, bindings, domain, traffic, users, balances, ledger, rounds and settlements were not changed.

**Next task:** G0-654 — recover GitHub Actions runner allocation, rerun Biner CI + G0-537 + read-only production-snapshot isolated restore on exact PR #170 head; then obtain independent review and close Owner/release-protection custody evidence.
