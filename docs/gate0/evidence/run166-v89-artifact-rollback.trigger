BINER exact production-v89 artifact rollback rehearsal.
Candidate branch: qa/biner-v11-12-symbols-qris-sync-20261224
Run against the exact commit that contains this sentinel.
Read-only production operations:
- Export production D1 biner-db to ephemeral runner storage and verify exact pre-migration baseline 0028.
- Fetch the currently active Worker biner version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100% traffic using Cloudflare Get Worker Version include=modules.
- Verify the deployed index.js module SHA-256 da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7.
Local-only rehearsal:
- Restore the production snapshot into isolated local D1.
- Apply exact candidate migrations through 0041.
- Execute the retrieved deployed-v89 bundle against the migrated clone.
- Verify v89 auth/assignment incompatibility and preserve Koin ledger and paid Top Up invariants.
- Execute the schema-aware candidate Worker against the same migrated clone and verify the auth/assignment fences.
No production D1 writes, migrations, Worker deploys, traffic changes, secrets changes, Owner/Admin provisioning, Koin balance/ledger/round mutations or payment actions are permitted.
Remove all snapshot and raw Worker artifacts from runner temp storage after test; retain only test logs and metadata/hash evidence.
