BINER exact deployed Worker v89 rollback rehearsal — retry after read-only snapshot workflow correction.
Candidate branch: qa/biner-v11-12-symbols-qris-sync-20261224
Candidate commit: supplied by the push event.
Read-only production operations:
- Export production D1 biner-db and verify schema 0028 baseline before migration.
- Fetch active Worker biner version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b through the Cloudflare version API.
- Verify the deployed index.js module SHA-256 da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7.
Local-only rollback rehearsal:
- Restore production snapshot to isolated local D1 and apply exact candidate migration chain through 0041.
- Run actual deployed v89 artifact against the migrated local clone.
- Verify v89 auth/session-generation and Admin assignment incompatibility, and verify Koin ledger and paid Top Up records remain unchanged.
- Run the schema-aware candidate Worker on the same migrated clone and verify current auth/assignment fences.
All Cloudflare credentials are limited to the snapshot-export and version-fetch GET steps. No production D1 writes, migrations, Worker deployments, traffic changes, secrets changes, provisioning, Koin writes or payment actions.
Remove SQL snapshots, raw Worker bundle and temporary metadata after the job; retain only CI logs and non-secret hash evidence.

Retry 2: exporter, snapshot variable aliases and SQLite integrity validation corrected. Execute on exact current branch HEAD.

Retry 3: exact current head includes the Member visible-symbol test fix and the updated artifact/token-scope workflow assertions. Re-run restore and v89 compatibility checks on this commit.

Retry 4: local post-v89 SQL export now explicitly uses the same Wrangler --persist-to directory as the tested Worker and D1 clone. Re-run exact-head test.

Retry 5: post-v89 integrity/foreign-key verification now opens the exact SQLite file under the isolated Wrangler persist directory by identifying the koin_ledger table. No unsupported d1 export persistence flag is used.

Retry 6: stop the v89 local Worker before opening its persisted SQLite file for integrity and foreign-key checks; candidate Worker restarts on the same clone afterward.

Retry 7: candidate release workflow now deploys the schema-aware Worker before remote D1 migrations, limits Cloudflare credentials to individual read-only/preflight/deploy/migrate steps, and has an assertion against dependency-install token exposure. Re-run the complete restore/rollback rehearsal on this exact branch head.
Retry 8: normalize SQLite aggregate rows to ordinary objects before invariant comparison; increase the shared Wrangler local Worker lock wait and rehearsal timeout to prevent parallel-test lock starvation; align Owner preflight assertions with the current deploy-before-migration workflow. Re-run actual deployed v89 artifact rollback compatibility on the exact triggering HEAD.
Retry 9: exact-head Biner CI exposed parallel Wrangler Worker integration tests competing for the shared local socket lock; serialise test-file execution with --test-concurrency=1 and assert the new npm test command. Re-run the exact deployed v89 restore/rollback suite on this exact head, with the same actual-v89 artifact, schema-0028 snapshot and candidate migrations through 0041.
Retry 10: exact-head CI clarified that the no-snapshot fallback path retained the historical Worker while starting the candidate Worker, so the shared Wrangler lock correctly blocked its own second startup. Stop the historical Worker unconditionally before candidate restart (snapshot and non-snapshot modes). Restore normal parallel test-file execution after lifecycle fix; rerun exact-head CI and actual deployed-v89 rehearsal.
Retry 11: rerun the verified actual-v89 artifact rollback rehearsal against the final Gate 0 evidence-trigger commit; exact commit supplied by the push event.

Retry 12 — 2026-12-27:
Run the deployed-v89 rollback rehearsal on the exact current candidate head immediately before this trigger update: e8df3ad31e65afe7ef17c8f7fe1d71ddf7e4542d. The workflow must export production D1 read-only at schema 0028, fetch the pinned deployed v89 artifact read-only, restore only to isolated local D1, apply the candidate migration chain through 0041, and execute the exact-head regression suite. Do not deploy, migrate or write production.
