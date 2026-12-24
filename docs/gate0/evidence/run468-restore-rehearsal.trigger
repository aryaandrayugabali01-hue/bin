BINER Gate 0 Run 470 restore rehearsal trigger.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate source fix commit: 2d49b8bf000a9789878eaee9bdbaaa5a44c3ff28
Scope: export production D1 read-only from v89/migration 0028; restore backup to isolated local D1; apply the exact clean-main candidate migrations; verify integrity, auth_epoch, Owner guard, Admin assignment, and v89/ schema-aware rollback regressions.
No production D1 writes, migrations, provisioning, balance/ledger/round mutations or Worker deployment.
