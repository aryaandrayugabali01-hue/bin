BINER Gate 0 Run 476 restore and rollback rehearsal trigger.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate source fix commit: 2cf25937dea9eb2bd0ec9a02880d14519a490070
Scope: export production D1 read-only through Cloudflare D1 export/poll API with bounded retries; verify snapshot is exactly v89/migration 0028 before restore; restore to isolated local D1; apply exact clean-main candidate migrations; verify integrity, auth_epoch, Owner singleton, Admin assignment, and exact historic-v89 negative / retained schema-aware Worker positive rollback regressions. Restore checkout fetches full Git history.
No production D1 writes, migrations, provisioning, balance/ledger/round mutations or Worker deployment.
