GATE0_CANDIDATE_RESTORE: RUN
CANDIDATE_BRANCH: qa/biner-v11-12-symbols-qris-sync-20261224
CANDIDATE_PARENT: 3f63f5e4799e30492bd318bced11ea996343b9b0
ROLLBACK_BUNDLE_BUILD: REQUIRED
PURPOSE: Exact-head read-only production snapshot restore through migration 0041, validate expected fail-closed auth/password/assignment/Koin schema gates, explicit Top Up schema assertion, full regression suite, and pinned v89 negative / retained candidate rollback positive proof. No production writes or deployment.

RUN 2 AFTER OWNER ROUTE TEST CORRECTION
EXPECTED_PARENT: 2805d31d49d989f62512fcb64e74493a3d5be02c
CHECKOUT: exact commit from push event; migrations and Worker requests only on isolated local D1.
