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
