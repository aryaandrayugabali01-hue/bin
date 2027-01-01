run548-exact-candidate-restore-and-owner-qa
candidate=qa/gate0-owner-auth-clean-main-20261224-run468
reason=Koin API schema gate now requires migration 0030 canonical market symbols in addition to 0031 0032 0033 and 0040; regression asserts fail-closed when any one of five required Koin contract migrations is absent

run548-schema-drift-guard
reason=QA acceptance now verifies the exact candidate migration manifest before accepting the existing Owner/Admin fixture and rejects the out-of-scope 0038 market-master and 0041 QRIS Top Up schema

run550-schema-aware-rollback-first-admin-global50
task=G0-550-ROLLBACK-TARGET-AND-PRODUCTION-RELEASE-SEQUENCE-ACCEPTANCE-001
candidate=qa/gate0-owner-auth-clean-main-20261224-run468
reason=Re-run exact production snapshot restore with enhanced retained pre-migration Worker test: apply migrations 0035/0039/0040, restart the same schema-aware build, verify Owner-created first Admin and exactly one 50.00% PROBABILITY Global policy plus immutable Admin-attributed audit; all work remains on isolated local D1.

run550-final-cookie-matcher-regression
candidate_head=e6f61e548df69c9ac68db66482073ca71553490b
reason=Re-run CI, exact production snapshot restore and remote QA fail-closed preflight after correcting the Admin session-cookie matcher in the new rollback/first-Admin Global 50.00% acceptance test.

run566-exact-head-owner-admin-global50-and-restore
candidate_head=846fce9dbfc100dc08f5a6bbf7f970a5aecc20cc
reason=Re-run disposable local-D1 direct Owner credential, Owner-created Admin and exactly-one Global 50.00% acceptance after repairing the stale migration-order assertion; concurrently export production D1 read-only, verify baseline 0028, restore only to isolated local D1, apply exact candidate migrations, verify candidate/rollback compatibility and clean ephemeral snapshot files.
run567-exact-head-local-owner-global50-and-restore-recheck
reason=QA-only readiness assertion now explicitly identifies disposable local D1; rerun local Owner/Admin/Global-50 acceptance, Biner CI and read-only production-snapshot isolated restore on the exact candidate head. No runtime source or production change.
run572-owner-preflight-readonly-metadata-and-exact-head-rollback
candidate_head=87845a210f98e58bef6077ac5d3d51439462c71b
reason=Require Cloudflare D1 Owner preflight to prove both changed_db=false and rows_written=0; rerun exact-head CI, direct Owner/Admin/Global-50 QA on disposable local D1, and read-only production snapshot restore with 0035/0039/0040 rollback compatibility. No production mutation or deployment.
run579-owner-manual-admin-provisioning-and-global50
candidate_head=ec99b5e652aa3364397a41be29bfc9e823ec22be
task=G0-579-OWNER-BOOTSTRAP-GLOBAL-SEED-RELEASE-SEQUENCE-AND-PRIVILEGED-ROLE-QA-001
reason=Verify legacy ADMIN_USERNAME/ADMIN_PASSWORD bindings cannot create Admin accounts; only an authenticated Owner may provision Admin; the first Owner-created Admin must seed exactly one enabled 50.00% PROBABILITY Global policy and one immutable Admin-attributed audit event after migration 0031 has already run without an Admin. Re-run full regression on disposable local D1 and export production D1 read-only, verify schema 0028, restore only to isolated local D1, apply exact candidate migrations, verify integrity and retained Worker rollback compatibility. No production writes, secret changes, migration or deployment.
run579-final-head-owner-only-bootstrap-restore
candidate_head=0413b847b5f45d746bed1101bc803552d618d935
reason=Exact-final-head restore rehearsal after adding the defense-in-depth guard that makes ensureControlUser Owner-only. Export production D1 read-only, verify schema 0028, restore only to isolated local D1, apply exact candidate migrations, verify integrity/Global policy and v89 rollback compatibility, then run full source/regression suite including manual Admin provisioning tests. No production write, secret change, migration or deployment.
run579-final-manual-admin-provisioning-regression-suite
candidate_head=daedb405e03699ea3431ec09fc0aeb2ec58c8b7d
reason=Re-run the complete CI and read-only D1 restore rehearsal on the final Owner-only Admin provisioning implementation and corrected regression suite. Unit tests seed only Owner-managed Admin identities; schema bridge tests provision Admin through Owner after migration 0039; full local D1 integration rejects legacy Admin secret auto-creation and verifies Global 50.00% seed/audit. Production export is read-only and restore target is isolated local D1. No production writes, secrets changes, migrations or deployment.
run579-final-owner-admin-test-contract
candidate_code_test_head=9e7672d72a7941fbfbe2f072bc49e8610ccd7d98
reason=Run full regression and exact-head restore after updating runtime/auth fixtures to use Owner-provisioned managed Admin identities. The legacy Admin secret pair is deliberately different from the managed Admin login in fake-D1 runtime tests; schema bridge states 0039/0040 provision Admin via Owner before login; migration 0031 no-Admin seed behavior is covered by the local-D1 integration. No production writes or deployment.
run589-owner-bootstrap-admin-global50-atomicity
candidate_head=8139dc050e2ce65a31438a4b1352ab8b719e7a39
task=G0-589-OWNER-BOOTSTRAP-ATOMICITY-AND-ADMIN-GLOBAL-SEED-QA-REHEARSAL-001
reason=Verify on a disposable local D1 that migration 0031 runs with no active Admin and leaves Global unseeded; a Member can claim the singleton Owner; Owner-only first Admin provisioning creates exactly one enabled 50.00% PROBABILITY Global policy and one immutable Admin-attributed audit; synthetic ADMIN_CREATED audit failure rolls back the Admin and both Global records; duplicate provisioning does not duplicate the seed. In parallel, read-only production D1 export is restored only into isolated local D1 for exact candidate migration and regression acceptance. No production writes, secrets changes, migration or deployment.

run593-exact-candidate-owner-admin-global50-restore
 task=G0-593-OWNER-BOOTSTRAP-AND-CANDIDATE-RESTORE-ACCEPTANCE-001
 candidate=qa/gate0-owner-auth-clean-main-20261224-run468
 reason=Run the existing disposable local-D1 Owner direct-credential and manual Admin provisioning acceptance, then export production D1 read-only, verify exact migration-0028 baseline, restore only to isolated local D1, apply this exact candidate migration history, verify schema/Owner/Admin/Global seed/PROBABILITY/BATCH_QUOTA retirement and retained rollback compatibility. No production D1 writes, secret changes, Worker deployment or production provisioning.

run599-cron-recovery-propagation-acceptance
task=G0-599-DEPLOYED-V89-CRON-RECOVERY-PARITY-AND-EXTERNAL-API-ACCEPTANCE-001
candidate_head_before=cff01d05321112c6669fe0df48776d34207cf23a
reason=Apply the already regression-tested audit-branch await/log/rethrow scheduled recovery handler to the current PR #170 QA candidate; add runtime D1 failure propagation and empty-scan success tests; re-run full CI and read-only production snapshot restore into isolated local D1 only. No production Worker or D1 mutation/deployment.

run605-schema-aware-worker-version-pin-and-smoke-acceptance
task=G0-605-RELEASE-WORKFLOW-SCHEMA-AWARE-ROLLBACK-PIN-AND-POST-DEPLOY-SMOKE-ACCEPTANCE-001
candidate_head=a936b02e3cfba460333860403bacb2219077d935
reason=Run the exact candidate source/regression suite and export production D1 read-only; verify the exact migration-0028 snapshot, restore only to isolated local D1, apply the exact candidate migration chain, verify schema integrity and retained schema-aware rollback compatibility. No production Worker deployment, D1 mutation, provisioning or secret change.

run606-exact-head-owner-admin-global50-schema-aware-rollback-restore
task=G0-606-EXACT-HEAD-OWNER-ADMIN-GLOBAL50-AND-SCHEMA-AWARE-ROLLBACK-RESTORE-ACCEPTANCE-001
candidate_parent=f4420163d601c0b1ef70f854a9b6f197c9669223
run_on=exact triggering commit created by this push
reason=Re-run Biner CI, direct Owner credential and Owner-created Admin plus exactly-one 50.00% PROBABILITY Global policy acceptance on disposable local D1, and read-only production D1 snapshot export restored only to isolated local D1. Verify the exact candidate migration chain, integrity, schema-aware retained Worker rollback compatibility, and all source/regression tests. No production D1 writes, secrets changes, Worker deployment, user provisioning or balance/ledger/round mutation.


run621-exact-head-restore-and-gate0-custody-recheck
candidate_head_before=ba0141482fb8b42e1a501bfb15b8d528480dd940
task=G0-621-PR170-EXACT-HEAD-RESTORE-AND-OWNER-CUSTODY-PROTECTED-RELEASE-ACCEPTANCE-001
reason=Re-run the existing read-only production D1 export and isolated local restore on the exact current PR #170 candidate after Run 620 CI passed. Verify migration-0028 snapshot, apply only candidate migrations in ephemeral local D1, run restored-clone verifier and full source/regression suite, and clean local snapshot files. No production D1 writes, Worker deployment, secret changes, provisioning, balance/ledger/round mutation, or public/auth changes.

run636-exact-head-production-snapshot-restore-and-rollback-parity
 task=G0-636-RESTORE-ROLLBACK-OWNER-PRODUCTION-PARITY-RECHECK-001
candidate_head_before=cf8afc1521a7763ce283c6dc3777613455f77af4
reason=Re-run the existing read-only production D1 export and exact candidate restore on isolated local D1. Verify the exported snapshot is exactly migration 0028 with no auth_epoch or Admin assignment schema, apply only the candidate migration chain through 0040, run integrity/foreign-key/Global-50/PROBABILITY/50,000-stake/BATCH_QUOTA-retirement checks, and execute the exact candidate's restored-D1 Owner/Admin/A-B acceptance plus full npm run check and npm test. Record the schema-aware Worker rollback target and confirm v89 incompatibility after migrations 0035/0039/0040. No production D1 writes, Worker deployment, secret changes, provisioning, balance/ledger/round mutation, or public/auth changes.

run637-admin-unassigned-contract-after-cross-admin-claim
 task=G0-637-RESTORE-RESULT-AND-CANDIDATE-MAINLINE-SYNC-ACCEPTANCE-001
 candidate_head_after_test_fix=b757dc3e2cea1d29c3b6694385825acae5de0a1e
 reason=Correct the restored-D1 Admin A/B integration assertion: after Admin B claims Member B, that Member must no longer appear in the global unassigned list returned to Admin A. Re-run exact-head production snapshot export read-only, restore only into isolated local D1, verify migration 0028 baseline and candidate migrations, run Admin A/B HTTP acceptance plus full source/regression suite, and clean ephemeral snapshot. No production D1 writes, Worker deployment, secret changes, provisioning, balance/ledger/round mutation, or public/auth changes.

run638-provision-admin-a-auth-epoch-diagnostic
candidate_head_before=528a42ebee5e7109e3550a45ed92cef979d0a9e5
task=G0-638-RESTORED-D1-ADMIN-A-KOIN-PROVISION-401-DIAGNOSTIC-001
reason=Expose only the sanitized JSON error body on the restored-D1 Admin A provisioning assertion, then rerun the existing read-only production export and isolated local restore to identify whether the 401 is session resolution or the privileged actor epoch predicate. No production mutation or deployment.

run638F-admin-provision-actor-predicate-debug
candidate_head_before=ed1947e77eb755cfce9fe84cee6e1303470023dd
task=G0-638F-ADMIN-PROVISION-ACTOR-PREDICATE-DIAGNOSTIC-001
reason=Add QA-only SELECT/logging of synthetic Admin role/status/session epoch immediately before the guarded provisioning INSERT to identify why the current actor predicate returns zero rows. No production deployment or data mutation.


run639-admin-a-provision-state-and-worker-log
candidate_head=after-run639-diagnostic-commit
task=G0-639-RESTORED-D1-ADMIN-A-PROVISION-STATE-AND-WORKER-LOG-001
reason=Capture sanitized pre-provision Admin A DB/session epoch and local Worker log when the guarded Koin provisioning request fails; re-run read-only production D1 export, isolated local restore, exact migration chain and regression suite. No production mutation, secret change or deployment.


run640-capture-worker-info-logs-for-admin-a-actor-predicate
task=G0-640-ADMIN-ACTOR-PREDICATE-DEBUG-LOG-001
reason=The restored-D1 diagnostic shows Admin A DB/session epochs both 0 and ACTIVE, but WorkerLog was empty because Wrangler was started with --log-level error. Re-run with --log-level info to capture the existing G0-638 actor predicate diagnostics. Local-only; no production mutation.


run641-sanitize-actor-diagnostic-output
task=G0-641-SANITIZED-ACTOR-LOG-001
reason=Limit the Worker log captured on failure to the existing G0-638 actor diagnostic, which contains only presence/role/status/epoch booleans and no user identifiers. Keep production snapshot data out of test output.


run642-correct-newline-filter-for-sanitized-actor-diagnostic
task=G0-642-DIAGNOSTIC-FILTER-REGRESSION-001
reason=Use String.fromCharCode(10) to split captured Worker logs, ensuring only the sanitized G0-638 actor diagnostic is emitted on failure.

Run 52782960078 actor predicate diagnostic retry after read-only probe addition; no production writes.
run643-admin-provision-triggered-d1-meta-changes-false-negative
task=G0-643-ADMIN-PROVISION-PERSISTED-OPERATION-ACCEPTANCE-001
candidate_head=source-fix-and-restored-d1-regression-retry
reason=Fix the restored-clone false SESSION_GENERATION_CHANGED result: exact Admin actor predicate and assignment both match, and the append-only koin_admin_operations row is persisted, so do not infer parent-row insertion from D1 meta.changes exact equality when the insert has account/ledger AFTER triggers. Verify the precise persisted operation row by id, actor, target and idempotency key; rerun read-only production snapshot restore and Admin A/B HTTP isolation on ephemeral local D1. No production write, migration, secret change or Worker deployment.
run644-exact-head-restore-after-actor-helper-test-contract-correction
task=G0-644-RESTORED-D1-ADMIN-AB-FINAL-ACCEPTANCE-001
candidate=qa/gate0-owner-auth-clean-main-20261224-run468
reason=Re-run read-only production snapshot export and isolated local restore after correcting the QA source test to assert the parameterized currentPrivilegedActorPredicate helper itself. Run 643 restored clone and Admin A/B HTTP integration passed; only the newly-added static guard incorrectly looked for actor.auth_epoch literally inside the route rather than the helper. Re-run exact-head full regression, restored Admin A/B, and Owner/Admin/Global-50 QA. No production writes, migrations, secrets changes, Worker deployment or traffic change.
run653-exact-head-restore-after-member-cookie-namespace-contract-correction
candidate_head_before=a708f7efb04e7ef4a2412ac6ff7582296ff3ef95
task=G0-653-EXACT-HEAD-RESTORE-ADMIN-AB-AND-OWNER-ACCEPTANCE-001
reason=Run the existing read-only production D1 snapshot export and isolated local restore against the current PR #170 head after the restored-D1 HTTP test corrected the Member-cookie namespace expectation from 403 to 401. Verify migration-0028 baseline, exact candidate migration chain through 0040, restored Worker Admin A/B ownership and session isolation, Owner-created Admin and Global 50.00% policy/audit, then run npm run check and npm test. No production D1 writes, Worker deployment, secrets changes, provisioning, balance/ledger/round mutation, or public/auth source changes.


run659-release-evidence-newline-guard-and-owner-auth-rehearsal
task=G0-659-OWNER-BOOTSTRAP-SESSION-ISOLATION-AND-RELEASE-GUARD-001
candidate_head_before=433e5d9ca18708732060b943b1210c0ff1e5cda4
reason=Fix the production release workflow's three Gate 0 evidence checks: printf '%s\\n' emitted a literal backslash-n, so exact-line grep failed even for valid GO/backup/rollback evidence. Add a regression test, then rerun exact-head CI, read-only production D1 export, isolated local restore, and Owner/Admin A-B acceptance. Production resources remain read-only.

run661-exact-head-owner-admin-global50-restore
task=G0-661-EXACT-HEAD-OWNER-ADMIN-GLOBAL50-RESTORE-AND-RELEASE-GUARD-ACCEPTANCE-001
candidate_head_before=236ea6a7f18f19ed316f0f9bf9fb518754398a20
reason=Re-run Biner CI, G0-537 direct Owner/Admin/Global-50 QA and read-only production D1 snapshot export with isolated local restore on the exact current candidate. Verify migration 0028 baseline, exact candidate migrations, Owner-only first Admin provisioning, exactly one enabled 50.00% PROBABILITY Global policy and immutable audit, restored Admin A/B ownership, release evidence marker regression and schema-aware rollback compatibility. Production export remains read-only; all migrations, fixtures and restore operations remain isolated local QA. No production D1 writes, Worker deployment, secret changes, provisioning, balances, ledger, rounds, settlements, or public/auth changes.

run671-exact-candidate-owner-admin-global50-restore
task=G0-671-LOCAL-OWNER-FIRST-ADMIN-WRANGLER-QA-AND-RESTORE-REHEARSAL-001
candidate=qa/gate0-owner-auth-clean-main-20261224-run468
candidate_head_before=ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2
reason=After the 31 December GitHub Actions runner incident was marked resolved, retrigger the existing disposable-local-D1 Owner direct-credential, Owner-created first Admin, exactly-one Global 50.00% PROBABILITY policy and immutable Admin-attributed audit acceptance; concurrently export production D1 read-only, verify migration 0028, restore only into isolated local D1, apply exact candidate migrations through 0040, verify integrity/foreign keys, Admin A/B assignment isolation and schema-aware rollback compatibility, then run npm run check and npm test. No production D1 writes, Worker deployment, secret changes, user provisioning, balance/ledger/round mutation, or public/auth changes.

run674-exact-head-owner-admin-global50-restore
task=G0-674-OWNER-ASSIGNMENT-AND-RESTORE-WORKFLOW-SOURCE-REVIEW-001
candidate_head_before=7c8948c6b4ab061c65a7abe939649f364c2b071e
reason=After pinning the G0-537 Owner/Admin QA workflow to the exact triggering commit, rerun disposable-local-D1 Owner direct-credential, Owner-created first Admin, exactly-one Global 50.00% PROBABILITY policy and immutable Admin-attributed audit acceptance. Export production D1 read-only, verify migration 0028, restore only into isolated local D1, apply exact candidate migrations, verify integrity and Admin A/B assignment isolation, and run full source/regression checks. No production D1 writes, Worker deployment, secret changes, provisioning, balance/ledger/round mutations, or public/auth changes.


run679-exact-head-admin-login-uniform-401-and-restore
task=G0-679-ADMIN-LOGIN-UNIFORM-FAILURE-AND-RESTORE-TEST-FIX-001
candidate_source_test_head=5ed9e1884dd463342dfb5193d863fbfdb5c73662
reason=The prior exact-head CI #53055694845 exposed four actionable auth test mismatches and one malformed regex that caused tests/production-backup-restore-workflow.test.mjs to fail at module parse. Candidate src/index.js now returns the same 401 INVALID_CREDENTIALS for missing/unprovisioned/invalid Admin credentials and uses the managedAccount name expected by the active tests; the restore workflow test regex is corrected. Re-run the exact triggering candidate's source/regression suite, direct Owner/Admin/Global-50 QA and read-only production D1 export restored only to isolated local D1. No production writes, migrations, secrets changes, provisioning or deployment.
