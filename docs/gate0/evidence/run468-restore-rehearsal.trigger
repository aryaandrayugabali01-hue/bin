BINER Gate 0 Run 469 restore rehearsal trigger.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate source fix commit: 5faf8ab81c5a08e42c4fcbcd03460b5ab79c74f2
Scope: production D1 export read-only; restore and apply candidate migrations only in isolated local D1; run integrity and regression verification.
No production D1 writes, migrations, provisioning, balance/ledger/round mutations or Worker deployment.
