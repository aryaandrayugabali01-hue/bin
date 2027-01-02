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
task=G0-572-OWNER-BOOTSTRAP-READONLY-PREFLIGHT-AND-ROLLBACK-ACCEPTANCE-001
reason=Require Cloudflare D1 Owner preflight to prove both changed_db=false and rows_written=0; rerun exact-head CI, direct Owner/Admin/Global-50 acceptance and isolated restore with rollback compatibility. No production writes.

run579-owner-manual-admin-provisioning-and-global50
task=G0-579-OWNER-BOOTSTRAP-GLOBAL-SEED-RELEASE-SEQUENCE-AND-PRIVILEGED-ROLE-QA-001
candidate_head=ec99b5e652aa3364397a41be29bfc9e823ec22be
reason=Verify Owner-only Admin provisioning and exactly one enabled 50.00% PROBABILITY Global policy with immutable audit; rerun full regression on disposable local D1 and read-only production snapshot restore.

run589-owner-bootstrap-admin-global50-atomicity
task=G0-589-OWNER-BOOTSTRAP-ATOMICITY-AND-ADMIN-GLOBAL-SEED-QA-REHEARSAL-001
candidate_head=8139dc050e2ce65a31438a4b1352ab8b719e7a39
reason=Verify on disposable local D1 that migration 0031 runs with no active Admin and leaves Global unseeded; Owner-only first Admin provisioning creates exactly one enabled 50.00% PROBABILITY Global policy and one immutable Admin-attributed audit; synthetic audit failure rolls back all records. In parallel, export production D1 read-only and restore only to isolated local D1. No production writes.

run593-exact-candidate-owner-admin-global50-restore
task=G0-593-OWNER-BOOTSTRAP-AND-CANDIDATE-RESTORE-ACCEPTANCE-001
candidate=qa/gate0-owner-auth-clean-main-20261224-run468
reason=Run existing disposable local-D1 Owner/Admin/Global-50 acceptance, then export production D1 read-only, verify migration-0028 baseline, restore only into isolated local D1, apply exact candidate migrations, verify integrity, policy and rollback compatibility. No production mutation.

run599-cron-recovery-propagation-acceptance
task=G0-599-DEPLOYED-V89-CRON-RECOVERY-PARITY-AND-EXTERNAL-API-ACCEPTANCE-001
candidate_head_before=cff01d05321112c6669fe0df48776d34207cf23a
reason=Apply the already regression-tested audit-branch scheduled recovery handler to the current PR #170 QA candidate; add runtime D1 failure propagation and empty-scan success tests; rerun full CI and read-only production snapshot restore. No production deployment.

run605-schema-aware-worker-version-pin-and-smoke-acceptance
candidate_head=a936b02e3cfba460333860403bacb2219077d935
reason=Run exact candidate source/regression suite and export production D1 read-only; verify migration-0028 snapshot, restore only to isolated local D1, apply candidate migration chain, verify schema integrity and rollback compatibility. No production deployment.

run606-exact-head-owner-admin-global50-schema-aware-rollback-restore
task=G0-606-EXACT-HEAD-OWNER-ADMIN-GLOBAL50-AND-SCHEMA-AWARE-ROLLBACK-RESTORE-ACCEPTANCE-001
candidate_parent=f4420163d601c0b1ef70f854a9b6f197c9669223
run_on=exact triggering commit created by this push
reason=Re-run Biner CI, direct Owner/Admin/Global-50 acceptance and read-only production snapshot export restored only to isolated local D1. Verify migration chain, integrity, rollback compatibility and full source/regression tests. No production writes.

run621-exact-head-restore-and-gate0-custody-recheck
candidate_head_before=ba0141482fb8b42e1a501bfb15b8d528480dd940
task=G0-621-PR170-EXACT-HEAD-RESTORE-AND-OWNER-CUSTODY-PROTECTED-RELEASE-ACCEPTANCE-001
reason=Re-run read-only production D1 export and isolated local restore on exact current PR #170 candidate after CI passed. Verify migration-0028 snapshot, candidate migrations, restored-clone verifier and full regression suite. No production mutation.

run636-exact-head-production-snapshot-restore-and-rollback-parity
task=G0-636-RESTORE-ROLLBACK-OWNER-PRODUCTION-PARITY-RECHECK-001
candidate_head_before=cf8afc1521a7763ce283c6dc3777613455f77af4
reason=Re-run read-only production D1 export and exact candidate restore on isolated local D1. Verify migration-0028 baseline, apply migrations through 0040, run integrity/foreign-key/Global-50/PROBABILITY/50,000-stake/BATCH_QUOTA-retirement checks, and execute exact candidate restored-D1 Owner/Admin/A-B acceptance plus full check/test. No production mutation.

run637-admin-unassigned-contract-after-cross-admin-claim
candidate_head_after_test_fix=b757dc3e2cea1d29c3b6694385825acae5de0a1e
reason=Correct restored-D1 Admin A/B assertion: after Admin B claims Member B, Member B no longer appears in Admin A's global unassigned list. Rerun read-only production export, isolated restore, exact migrations and Admin A/B HTTP acceptance. No production mutation.

run638-admin-provision-actor-predicate-diagnostic
candidate_head_before=528a42ebee5e7109e3550a45ed92cef979d0a9e5
reason=Expose sanitized JSON error on restored-D1 Admin A provisioning assertion and identify session resolution versus actor epoch predicate. No production mutation.

run639-admin-a-provision-state-and-worker-log
candidate_head=after-run639-diagnostic-commit
reason=Capture sanitized pre-provision Admin A DB/session epoch and local Worker log when guarded provisioning fails. No production mutation.

run643-admin-provision-triggered-d1-meta-changes-false-negative
task=G0-643-ADMIN-PROVISION-PERSISTED-OPERATION-ACCEPTANCE-001
reason=Fix restored-clone false SESSION_GENERATION_CHANGED result by verifying the persisted operation row by id, actor, target and idempotency key rather than inferring parent insertion from D1 meta.changes with AFTER triggers. No production mutation.

run644-exact-head-restore-after-actor-helper-test-contract-correction
task=G0-644-RESTORED-D1-ADMIN-AB-FINAL-ACCEPTANCE-001
reason=Rerun read-only production snapshot export and isolated restore after correcting static guard to assert the parameterized currentPrivilegedActorPredicate helper. No production mutation.

run653-exact-head-restore-after-member-cookie-namespace-contract-correction
task=G0-653-EXACT-HEAD-RESTORE-ADMIN-AB-AND-OWNER-ACCEPTANCE-001
reason=Run read-only production D1 snapshot export and isolated local restore on current PR #170 head. Verify migration-0028 baseline, exact candidate migrations through 0040, restored Worker Admin A/B ownership/session isolation, Owner-created Admin and Global 50.00% policy/audit, then npm run check and npm test. No production mutation.

run659-release-evidence-newline-guard-and-owner-auth-rehearsal
task=G0-659-OWNER-BOOTSTRAP-SESSION-ISOLATION-AND-RELEASE-GUARD-001
reason=Fix release workflow evidence-line parsing, add regression test, rerun exact-head CI, read-only production snapshot export, isolated restore and Owner/Admin A-B acceptance. No production mutation.

run661-exact-head-owner-admin-global50-restore
task=G0-661-EXACT-HEAD-OWNER-ADMIN-GLOBAL50-RESTORE-AND-RELEASE-GUARD-ACCEPTANCE-001
candidate_head_before=236ea6a7f18f19ed316f0f9bf9fb518754398a20
reason=Rerun Biner CI, direct Owner/Admin/Global-50 QA and read-only production D1 snapshot export with isolated local restore. Verify migration 0028 baseline, candidate migrations, Owner-only first Admin provisioning, exactly one enabled 50.00% PROBABILITY Global policy and immutable audit, Admin A/B isolation, release evidence guard and schema-aware rollback. No production mutation.

run671-exact-candidate-owner-admin-global50-restore
task=G0-671-LOCAL-OWNER-FIRST-ADMIN-WRANGLER-QA-AND-RESTORE-REHEARSAL-001
candidate=qa/gate0-owner-auth-clean-main-20261224-run468
candidate_head_before=ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2
reason=Rerun disposable-local-D1 Owner direct-credential, Owner-created first Admin, exactly-one Global 50.00% PROBABILITY policy and immutable Admin-attributed audit acceptance; concurrently export production D1 read-only, verify migration 0028, restore only into isolated local D1, apply candidate migrations through 0040, verify integrity/foreign keys, Admin A/B assignment isolation and schema-aware rollback compatibility, then run npm run check and npm test. No production mutation.

run674-exact-head-owner-admin-global50-restore
task=G0-674-OWNER-ASSIGNMENT-AND-RESTORE-WORKFLOW-SOURCE-REVIEW-001
candidate_head_before=7c8948c6b4ab061c65a7abe939649f364c2b071e
reason=After pinning G0-537 QA to the exact triggering commit, rerun disposable-local-D1 Owner/Admin/Global-50 acceptance, read-only production export and isolated restore, exact migrations, integrity and Admin A/B isolation. No production mutation.

run679-exact-head-admin-login-uniform-401-and-restore
task=G0-679-ADMIN-LOGIN-UNIFORM-FAILURE-AND-RESTORE-TEST-FIX-001
candidate_source_test_head=5ed9e1884dd463342dfb5193d863fbfdb5c73662
reason=Correct Admin login uniform 401 and malformed restore test regex, then rerun exact source/regression suite, direct Owner/Admin/Global-50 QA and read-only production snapshot restore. No production mutation.

run681-exact-head-restore-after-owner-admin-global50-acceptance
task=G0-681-EXACT-HEAD-RESTORE-AND-OWNER-CUSTODY-ACCEPTANCE-001
candidate_head_before=91564df2320e7090ddd9074c686ba1a5a76cc146
reason=Owner/Admin/Global-50 acceptance run 53081911717 passed on the exact candidate head. Re-run read-only production D1 export, verify migration-0028 snapshot, restore only to isolated local D1, apply exact candidate migrations through 0040, verify integrity/foreign keys/Global-50/PROBABILITY/50,000-stake/BATCH_QUOTA retirement and Admin A/B ownership; run full source/regression suite and verify schema-aware rollback compatibility. No production D1 writes, secrets changes, Worker deployment, provisioning, balance/ledger/round mutation, or public/auth changes.
