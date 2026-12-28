# Gate 0 Run 543 — exact restored-clone Owner/Admin/Global acceptance

- Captured: 2026-12-27T06:34:11+07:00 (Asia/Jakarta).
- Authority package: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip.
- Original name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip.
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; exact match and unzip -t passed.
- Repository: aryaandrayugabali01-hue/bin; main HEAD 242fe22363af465aa926dbb27acfd1e89f68d711.
- Audit branch: audit/gate0-v11; pre-run HEAD 683066a12eb224355753b2e573b3cc1ca51af543; comparison to main: ahead 994, behind 0.
- Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468; test commit aa48ad36736617e228b41ae4b9e9d9648e078af9; trigger commit bfff66f0c42a3f1ca2eebcd6b567d4f10d5093a9.
- PR #170: open, Draft, unmerged; formal review submissions 0.
- Worker: biner, version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic. Cloudflare re-read at 2026-12-26T23:34:11Z confirms custom domain biner.my.id, D1 binding DB to biner-db and the existing one-minute cron.
- Production D1: biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, latest applied migration 0028_winrate_multiplier_contract.sql.
- Execution mode: read-only production inspection plus candidate QA tests. No production writes.

## 1. New candidate regression coverage

Updated only tests/admin-assignment-restored-d1-http.integration.test.mjs on the existing PR #170 QA branch. The restored-production-snapshot HTTP test now:

1. Creates temporary random Owner credentials in a root .dev.vars file using exclusive-create mode and removes that file in finally.
2. Logs in through POST /api/owner/login on the local Worker backed by the restored local D1 clone.
3. Verifies one active Owner and one matching owner_guard singleton row.
4. Creates two managed Admin accounts through the Owner API and logs both in through the Admin credential route.
5. Verifies Owner is denied Admin Koin controls and Admin is denied Owner management.
6. Verifies the first Global policy is 50.00% / 5000 bp, enabled, PROBABILITY, attributed to Admin A, and has one matching POLICY_ENABLED audit event.
7. Retains the existing Admin A/B assignment isolation, foreign user_id tampering, freeze/reactivate, auth_epoch, and session-revocation checks.

The test is gated by CI=true and BINER_RESTORED_D1_INTEGRATION=1; it targets the ephemeral local clone restored from the production snapshot, not production D1. The trigger file docs/gate0/evidence/run468-restore-rehearsal.trigger was updated on the same candidate branch to run the restore workflow.

## 2. Current exact-head workflows

At capture time the following workflows were still running:

| Workflow | Run | Candidate SHA | State |
|---|---:|---|---|
| Biner CI | 52025515926 | bfff66f0c42a3f1ca2eebcd6b567d4f10d5093a9 | IN_PROGRESS |
| Production snapshot restore to isolated local D1 | 52025511838 | bfff66f0c42a3f1ca2eebcd6b567d4f10d5093a9 | IN_PROGRESS |
| G0-537 remote QA acceptance | 52025511904 | bfff66f0c42a3f1ca2eebcd6b567d4f10d5093a9 | IN_PROGRESS |

The new restore run had already completed: read-only production snapshot export, exact migration-0028 verification, local restore, exact candidate migrations, and restored-clone integrity/Global-policy verifier. Its exact-candidate source/regression suite was still running. No result is claimed for the new Owner/Admin HTTP assertions until that workflow finishes.

The previous exact-head runs before this test addition passed:
- Biner CI #52018519709: 492 tests, 491 passed, 0 failed, 1 skipped; production deployment job SKIPPED.
- Snapshot restore #52018512654: 492 tests, 492 passed, 0 failed, 0 skipped; production snapshot exported read-only and all restore/migrations ran locally.
- Remote QA #52018512645: 492 tests, 491 passed, 0 failed, 1 skipped. Its repeat execution took the script's ALREADY_VERIFIED branch, which re-read the persistent QA fixture; it did not repeat the initial Owner login/Admin creation HTTP sequence. The original direct Owner acceptance is documented in Run 537.

## 3. Fresh production D1 read-only findings

Cloudflare D1 Studio SELECT-only queries returned rows_written=0:

- Existing production user aggregates: 0 Owner, 1 Admin, 11 Member; 12 CLOSED accounts; 0 owner_guard rows.
- Koin aggregates: 0 koin_accounts, 0 koin_ledger rows, 0 koin_rounds, 0 policy versions and 0 policy audit rows.
- The live koin_rounds triggers include koin_round_validate_stake_bounds with minimum 10,000 cents and maximum 10,000,000 cents, i.e. 100,000.00 Koin, not the approved 50,000.00 cap.
- koin_round_probability_only rejects non-PROBABILITY rounds and non-null batch IDs/positions. The legacy koin_policy_batches table still exists and only has a no-delete trigger; no direct INSERT/UPDATE retirement triggers were found. The policy/round schema still carries legacy batch columns.
- The production schema is still migration 0028; candidate migrations 0031/0032 and later are not live.

These findings keep production parity NO-GO even if the candidate QA test passes.

## 4. Public baseline check

A current web open of https://biner.my.id/ returned a tool-level Internal Error. No HTTP status or page content is inferred from that failure. The current public route/viewport HTTP and screenshot baseline remains incomplete.

## 5. Change boundary

- Public pages/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1/schema/data: unchanged; all SQL was SELECT-only, rows_written=0.
- Production balances, ledger, rounds, settlements, users: unchanged.
- Production secrets, bindings, domain and routes: unchanged.
- Candidate changes are limited to QA integration test and restore trigger on the existing PR #170 branch.

## 6. Gate 0 decision and next task

GATE 0 = NO-GO. Candidate QA evidence is not production parity or release acceptance. Formal independent security review remains absent; production Owner/auth_epoch/assignment and 50,000 cap migrations remain unapplied; public baseline and Market Reference entitlement/freshness acceptance remain incomplete.

Next exact task: G0-544-POLL-EXACT-RESTORE-OWNER-ADMIN-GLOBAL-HTTP-AND-CI-001. If the restored-clone HTTP test fails, inspect the failing step and correct only the QA test/implementation on the candidate branch. If it passes, preserve the run URL and continue the independent security review, public baseline capture and schema-aware rollback evidence.