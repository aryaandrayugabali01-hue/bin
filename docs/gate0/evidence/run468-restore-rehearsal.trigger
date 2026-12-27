run548-exact-candidate-restore-and-owner-qa
candidate=qa/gate0-owner-auth-clean-main-20261224-run468
reason=Koin API schema gate now requires migration 0030 canonical market symbols in addition to 0031 0032 0033 and 0040; regression asserts fail-closed when any one of five required Koin contract migrations is absent

run548-schema-drift-guard
reason=QA acceptance now verifies the exact candidate migration manifest before accepting the existing Owner/Admin fixture and rejects the out-of-scope 0038 market-master and 0041 QRIS Top Up schema
