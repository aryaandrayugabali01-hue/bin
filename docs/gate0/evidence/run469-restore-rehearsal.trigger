BINER Gate 0 Run 469 restore rehearsal trigger.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate parent before trigger: 2690d0dfc321a31e221d027e2fc95f13bfe24678
Scope: export production D1 read-only; restore the snapshot and apply candidate migrations only in isolated local D1; run integrity, migration, source and regression verification.
Production D1 writes, migrations, Worker deployment, provisioning and balance/ledger/round mutations are not authorized.
