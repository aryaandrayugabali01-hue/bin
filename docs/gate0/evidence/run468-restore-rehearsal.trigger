BINER Gate 0 Run 473 restore and rollback rehearsal trigger.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate source fix commit: 0ddd63c70d55826c76a646bf71afdd2c8f9dc677
Scope: export production D1 read-only through Cloudflare D1 export/poll API with bounded retries; verify the exported snapshot is exactly v89/migration 0028 before restore; restore to isolated local D1; apply exact clean-main candidate migrations; verify integrity, auth_epoch, Owner singleton, Admin assignment, exact historic-v89 incompatibility, and retained schema-aware Worker rollback baseline.
No production D1 writes, migrations, provisioning, balance/ledger/round mutations or Worker deployment.
