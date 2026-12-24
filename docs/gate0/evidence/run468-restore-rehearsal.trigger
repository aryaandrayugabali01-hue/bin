BINER Gate 0 Run 472 restore and rollback rehearsal trigger.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate source fix commit: 9585acad7aeef867a1c912262138299117b52a4e
Scope: export production D1 read-only from active Worker v89 / migration 0028; verify exported snapshot baseline before restore; restore to isolated local D1; apply exact clean-main candidate migrations; verify integrity, auth_epoch, Owner singleton, Admin assignment, exact historic-v89 incompatibility, and retained schema-aware Worker rollback baseline.
Each exact candidate uses a separate restore workflow concurrency group.
No production D1 writes, migrations, provisioning, balance/ledger/round mutations or Worker deployment.
