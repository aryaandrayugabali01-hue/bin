BINER Gate 0 exact-head restore and rollback rehearsal trigger.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate source commit before trigger: 51546687dc781ded7ebb37ff5b7974e9e49b08bc
Required proof: read-only export of production D1; verify exact pre-migration production baseline; restore only into isolated local D1; apply candidate migration history including 0035, 0039 and 0040; verify integrity, foreign keys, migration state, historical v89 rejection, and retained schema-aware Worker rollback compatibility.
Security hardening: production Cloudflare export token is available only to the snapshot-export step. Dependency installation, verification, restore and regression test steps must not inherit the token.
No production writes, migrations, provisioning, balance/ledger/round mutations, secret changes or Worker deployment. QA evidence only.
