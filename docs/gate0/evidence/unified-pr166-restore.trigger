GATE0_CANDIDATE_RESTORE: RUN
CANDIDATE_BRANCH: qa/biner-v11-12-symbols-qris-sync-20261224
CANDIDATE_PARENT: 98eb0b782c2f58c243b0333dbca2039f494b90f9
ROLLBACK_BUNDLE_BUILD: REQUIRED
PURPOSE: Re-run exact-head production D1 read-only export, isolated local restore through migration 0041, full regression suite, and pinned v89 negative / retained schema-aware Worker positive rollback proof. No production writes or deployment.
