BINER Gate 0 exact-head restore and rollback rehearsal trigger — Run 494, 2026-12-25T10:42+07:00 Asia/Jakarta.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate HEAD before trigger: 871f5634118a59d36845db4f1bd9db47b892d93f
This push requests a fresh exact-candidate rehearsal, including the final A/B notification ownership regression commit. Required proof: read-only production D1 export; verify exact pre-migration production baseline 0028; restore only into isolated local D1; apply candidate migrations including 0035, 0039 and 0040; verify integrity, foreign keys, migration state, Global policy, batch retirement, Owner/Admin assignment and session-generation constraints; run npm run source:pack, npm run check and npm test.
Security boundary: Cloudflare export token is available only to the snapshot-export step. Dependency installation, verification, restore and regression test steps must not inherit the token.
No production D1 writes, migrations, provisioning, balance/ledger/round/settlement mutations, secret changes, Worker deployment or public/auth changes. QA evidence only.

Run 496 exact candidate restore rehearsal — 2026-12-25T11:31+07:00 Asia/Jakarta.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate parent HEAD: 967d4e1a5f4d8257474b1b4bf82145a4e6953ddb
Security change: move the Cloudflare API token from deploy-production job scope to only the Owner preflight, Worker deploy, and D1 migration steps. npm install must receive only a non-secret boolean token-presence flag.
Required proof: exact candidate Biner CI; read-only production D1 export; verify exact production migration 0028; restore only to isolated local D1; apply candidate migrations; verify integrity, foreign keys, Global policy, Owner/auth/assignment and batch-retirement contracts; run full source/regression tests.
Production boundary: no production Worker deploy, D1 writes/migrations, secrets changes, Owner/Admin provisioning, balance/ledger/round/settlement mutations, or public/auth changes.

Run 496 regression correction — 2026-12-25T11:33+07:00 Asia/Jakarta.
The token-scope regression now checks the boolean token-presence guard with correct JavaScript string/regex escaping. Re-run exact candidate CI and isolated production snapshot restore. Production remains read-only; no deployment or provisioning.

Run 496 assertion correction — 2026-12-25T11:35+07:00 Asia/Jakarta.
The job-header regression now checks for a job-level CLOUDFLARE_API_TOKEN assignment rather than the harmless secret-name references inside the boolean presence expression. Re-run exact candidate CI and isolated restore.

Run 496 whitespace-regex correction — 2026-12-25T11:36+07:00 Asia/Jakarta.
The regression now uses a real whitespace matcher for job-level token assignments. Re-run exact candidate CI and isolated production snapshot restore.
