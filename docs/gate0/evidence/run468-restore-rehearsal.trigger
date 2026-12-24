BINER Gate 0 Run 474 restore and rollback rehearsal trigger.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate source fix commit: a4719c5f28e9ee71d0629a7de315480d8c5ba04b
Scope: export production D1 read-only through Cloudflare D1 export/poll API with bounded retries; verify snapshot is exactly v89/migration 0028 before restore; restore to isolated local D1; apply exact clean-main candidate migrations; verify integrity, auth_epoch, Owner singleton, Admin assignment, and exact historic-v89 negative / retained schema-aware Worker positive rollback regressions. Checkout full Git history so the pinned v89 source archive is available.
No production D1 writes, migrations, provisioning, balance/ledger/round mutations or Worker deployment.
