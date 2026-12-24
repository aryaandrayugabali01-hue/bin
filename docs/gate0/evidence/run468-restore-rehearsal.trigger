BINER Gate 0 Run 468 exact-head restore and rollback rehearsal trigger.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate source commit: 052530bc658c8eec0f74c70e2dbb408b568032ad
Candidate CI: 51527018719 (success; 476 tests passed, 0 failed).
Scope: export production D1 read-only through Cloudflare D1 export/poll API with bounded retries; assert the snapshot is exactly production D1 migration 0028 before any local restore; restore only into isolated local D1; apply the exact candidate migration history including migrations 0035, 0039, 0040, and 0041 if present; verify clone integrity and the exact candidate source/regression suite, including historical Worker v89 negative compatibility and retained schema-aware Worker positive compatibility against the migrated clone.
No production D1 writes, migrations, provisioning, balance/ledger/round mutations, secret changes, or Worker deployment. QA evidence only.
