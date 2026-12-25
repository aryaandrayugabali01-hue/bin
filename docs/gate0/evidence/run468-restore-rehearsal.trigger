BINER Gate 0 exact-head restore and rollback rehearsal trigger — Run 494, 2026-12-25T10:42+07:00 Asia/Jakarta.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate HEAD before trigger: 871f5634118a59d36845db4f1bd9db47b892d93f
This push requests a fresh exact-candidate rehearsal, including the final A/B notification ownership regression commit. Required proof: read-only production D1 export; verify exact pre-migration production baseline 0028; restore only into isolated local D1; apply candidate migrations including 0035, 0039 and 0040; verify integrity, foreign keys, migration state, Global policy, batch retirement, Owner/Admin assignment and session-generation constraints; run npm run source:pack, npm run check and npm test.
Security boundary: Cloudflare export token is available only to the snapshot-export step. Dependency installation, verification, restore and regression test steps must not inherit the token.
No production D1 writes, migrations, provisioning, balance/ledger/round/settlement mutations, secret changes, Worker deployment or public/auth changes. QA evidence only.
