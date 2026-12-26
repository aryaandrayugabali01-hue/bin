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


Run 497 exact candidate Owner preflight regression — 2026-12-25T12:25+07:00 Asia/Jakarta.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate HEAD after regression test: 0cdc2ce12f9677c0e3868efb9bb3ad132c26b489
Regression: assert the exact observed production Worker secret-name set (ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET), with Owner count 0 and owner_guard count 0, fails closed as OWNER_AUTH_MODE_NOT_CONFIGURED. No secret values are used.
Required proof: exact candidate CI, read-only production D1 export, migration-0028 baseline verification, isolated local restore and candidate migrations, full source/regression suite, batch-retirement and rollback compatibility checks.
Production boundary: no Worker deployment, D1 writes/migrations, secret changes, Owner/Admin provisioning, balance/ledger/round/settlement mutations, or public/auth changes.


Run 500 exact candidate UI-contract restore rehearsal — 2026-12-25T15:26:00+07:00 Asia/Jakarta.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate source/test HEAD before trigger: feaa584fdbd315894c07eefcc8b8091327b71c3e
Member-only Gate 0 corrections: exact approved non-cash winrate disclosure before confirmation; clear preview direction on Batal, backdrop close and Escape; map unknown/technical round states to MENUNGGU SINKRONISASI; exclude non-terminal/unknown outcomes from net result statistics.
Required proof: export production D1 read-only; verify migration 0028 baseline; restore only into isolated local D1; apply candidate migrations; verify integrity, foreign keys, Global policy, Owner/Auth/assignment and batch retirement; run source pack, npm run check and npm test on exact triggered HEAD.
Production boundary: no production D1 writes/migrations, Owner/Admin provisioning, Koin balance/ledger/round/settlement mutations, secrets changes, Worker deployment or public/auth changes. QA only.


Run 514 full-chain retirement and rollback rehearsal — 2026-12-26T04:30+07:00 Asia/Jakarta.
Candidate source/test updates: replace the migration 0040 batch INSERT/UPDATE retirement triggers after migration 0033, then test the full 0033→0040 chain for historical-row readability, rejected batch INSERT/UPDATE/DELETE, immutable legacy policy rows, and rejected batch references on new/updated rounds.
Candidate parent HEAD before this trigger update: 2e77e973f76b26652ebef1617018c81e31bf2f02.
Required proof: exact-head Biner CI; read-only production D1 export; verify migration 0028; restore only into isolated local D1; apply all candidate migrations; run npm run source:pack, npm run check and npm test; verify Owner bootstrap, auth_epoch, assignment isolation, rollback bridge and batch retirement.
Production boundary: no production D1 writes/migrations, Owner/Admin provisioning, Koin balance/ledger/round/settlement changes, secret changes, Worker deployment, or public/auth changes. QA only.


Run 514 restore-verifier alignment — 2026-12-26T04:37+07:00 Asia/Jakarta.
First exact-head restore #51851201390 reached full local migration application and failed only because scripts/verify-restored-production-d1.mjs still expected the migration-0033 error KOIN_POLICY_BATCHES_RETIRED after migration 0040 had correctly replaced the trigger with BATCH_QUOTA_RETIRED. The restore fixture in tests/production-backup-restore-workflow.test.mjs had the same stale expected trigger message. Both verifier and fixture are updated to the final 0040 error contract. Re-run exact-head Biner CI and read-only production snapshot/local restore on this new HEAD.
Prior failed restore job: 160304216092; failure at verifier assertions for koin_policy_batches_retired_insert/update. Production export and all local migrations succeeded; exact failure is recorded in Run 514 evidence.
Production boundary unchanged: read-only export only; all restore/migrations/tests local; no Worker deployment, D1 production writes, secrets or user/ledger/round mutations.



Run 521 restored-D1 Admin A/B HTTP contract regression — 2026-12-26T11:30+07:00 Asia/Jakarta.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468.
New test: tests/admin-assignment-restored-d1-http.integration.test.mjs. The test is gated by BINER_RESTORED_D1_INTEGRATION=1 and runs Wrangler Worker locally against the exact restored local D1 persistence directory under RUNNER_TEMP. It verifies that the clone contains the production snapshot's existing users and candidate migrations 0031, 0032, 0033, 0035, 0039 and 0040 before adding synthetic QA identities.
HTTP acceptance: unauthenticated Admin list is 401; Member cookie sent to the Admin-only cookie namespace is 401 (not an Admin session); Admin A list/claim/status responses are schema-checked; Admin B cannot claim, list or change status for Admin A's assigned Member; same-Admin claim is idempotent; foreign user_id query/body values do not change the target; freeze/reactivate advances auth_epoch and revokes Member sessions; exactly one assignment audit row is written in the local clone.
Workflow change: preserve one explicit --persist-to directory across snapshot import, candidate migrations, export and local Wrangler Worker runtime. The ephemeral local D1 state is removed by the always-run cleanup step. The Cloudflare API token remains scoped only to the read-only export step.
Required proof: exact-head Biner CI and this restore workflow must both pass. No production D1 writes, migrations, Worker deploy, secret changes, user provisioning, balance/ledger/round/settlement mutations or public/auth changes.


Run 521 workflow correction — 2026-12-26T11:37+07:00 Asia/Jakarta.
The first Run 521 restore attempt (GitHub Actions #51897466512) correctly restored the read-only production snapshot and applied migrations 0029–0040 into isolated local D1, but failed at the subsequent export step because Wrangler 4.45.0 d1 export does not accept --persist-to (log: Unknown arguments: persist-to, persistTo). No production mutation occurred.
Correction: use Wrangler's default local .wrangler/state consistently for snapshot import, npm run db:local, local export and wrangler dev --local. The restored-D1 HTTP regression now uses that same local state, verifies the non-empty production snapshot and exact candidate migration set before adding synthetic QA rows, and is enabled only in the restore workflow. The workflow cleanup removes .wrangler/state and both SQL snapshots after completion.
Required proof: rerun exact-head Biner CI and the corrected production snapshot restore workflow; record the Admin A/B HTTP test result separately. Production remains read-only; no Worker deployment, production D1 write/migration, secrets, user, balance, ledger, round or settlement mutation.


Run 522 Admin HTTP auth-namespace assertion correction — 2026-12-26T12:28+07:00 Asia/Jakarta.
Candidate test commit: 0eb2108d78db890f4a670e0f981e692dc089d611.
The restored-D1 Worker HTTP run #510 failed one assertion: the test expected 403 for a Member cookie on GET /api/admin/users, but the actual response was 401. Source inspection of src/index.js confirms the Admin route selects only biner_admin_session before currentUser() checks the expected role; a biner_session cookie is not an authenticated Admin session and correctly receives 401. The route's requireRole() 403 applies only after a valid Admin-namespace session resolves. Updated the test expectation to 401; production authorization source was not changed.
Required proof: rerun exact-head Biner CI and the read-only production snapshot restore against the new candidate HEAD. The integration test must retain 401 for anonymous and Member-namespace cookies, 200 for valid Admin A/B sessions, and 404 for cross-Admin/unassigned resources.
Production boundary: snapshot export read-only; all restore, migrations, synthetic identities and Worker HTTP tests run only in ephemeral local D1. No production D1 write/migration, Worker deploy, secret change, user provisioning, balance/ledger/round/settlement mutation, or public/auth change.


Run 530 Owner recovery credential-mode regression — 2026-12-26T18:31+07:00 Asia/Jakarta.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Task: G0-530-OWNER-RECOVERY-CREDENTIAL-MODE-AND-BOOTSTRAP-REGRESSION-001.
Change: Owner preflight now emits a non-secret operational warning when BOOTSTRAP_KEY is the selected first-claim mode. It explicitly requires OWNER_USERNAME and OWNER_PASSWORD to be configured before the four-hour Owner session expires; the bootstrap key cannot recover an expired Owner session after singleton creation. Direct-credential mode emits no warning. Added a unit regression for the notice and a no-bootstrap-value assertion.
Required proof: exact-head Biner CI (source pack, npm run check, npm test) and restored-production-D1 QA workflow. Restore must export production D1 read-only, verify migration 0028, restore and migrate only in isolated local D1, and run Owner/Admin/session-generation/assignment/batch-retirement regression tests.
Production boundary: no production Worker deployment, D1 write/migration, Owner/Admin provisioning, secrets change, balance/ledger/round/settlement mutation, or public/auth source change. QA only.


Run 533/534 exact candidate Admin/Owner route-isolation rehearsal — 2026-12-26T21:36+07:00 Asia/Jakarta.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate test HEAD before this trigger update: ce32db97b912146d8ad16acf5ab47c994e7a0e43
New regression in tests/role-isolation.test.mjs: Owner session must receive 403 OWNER_ADMIN_OPERATIONS_FORBIDDEN on every Admin Koin GET/POST endpoint; Member session must receive 401 across Admin Koin, general Admin and Owner endpoints; Owner cookie must not authenticate general Admin routes; Admin cookie must not authenticate Owner routes. Test requests are rejected before protected route dispatch and do not mutate QA or production data.
Required proof: export production D1 read-only; verify exact migration 0028 baseline; restore and apply candidate migrations only in isolated local D1; run source pack, npm run check, npm test, Admin A/B assignment HTTP integration, role namespace regression, Owner bootstrap and v89 rollback compatibility.
Production boundary: no production D1 writes/migrations, Worker deployment, secrets/bindings changes, Owner/Admin provisioning, balance/ledger/round/settlement mutations or public/auth source changes. QA only.


Run 534 exact-head restored-D1 HTTP route-isolation rehearsal — 2026-12-26T22:40+07:00 Asia/Jakarta.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468
Candidate source/test HEAD: b86409a6ef404c3c6703d40c1329f8121997e0ef.
Biner CI #3749 / run 51968690424 passed on this exact HEAD: npm run source:pack, dependency install, full isolated local D1 migration, npm run check and npm test; 488 passed, 0 failed, 1 skipped. Production deployment job was SKIPPED.
Route-isolation test helper now sends same-origin Origin and Sec-Fetch-Site metadata so the existing CSRF guard does not mask the role/portal assertions. Request a fresh read-only production snapshot export, verify migration 0028, restore and apply candidate migrations only in isolated local D1, then run the restored-D1 Admin A/B HTTP, Owner/Admin/Member role-isolation and rollback-compatibility tests against the exact candidate HEAD created by this trigger push.
Production boundary: no D1 production writes/migrations, Owner/Admin provisioning, balance/ledger/round/settlement mutations, secret changes, Worker deployment or public/auth source changes.

Run 537 direct Owner credential and Global Winrate 50.00% QA acceptance — 2026-12-26 Asia/Jakarta.
Task: G0-537-OWNER-DIRECT-CREDENTIAL-AND-GLOBAL-50-DEFAULT-QA-ACCEPTANCE-001.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468.
Candidate HEAD before ledger trigger: 865c0a6b06b483153235787b0f159985dbb65f8b.
Finding: D1 QA is already at 38 migration records through 0041, but users, owner_guard and Global policy/audit were empty. Migration 0031 therefore ran before the first Admin existed and could not create the initial Global 50.00% policy. Admin creation did not retry that seed.
Source correction: Owner Admin creation transaction now performs the idempotent initial Global policy seed only if no Global policy exists. It selects the earliest active Admin as actor, records 5000 bp / PROBABILITY, writes the corresponding POLICY_ENABLED audit, and never attributes Admin policy authority to Owner. Existing Global policy is preserved.
QA execution: scripts/run-g0-537-qa-acceptance.mjs and .github/workflows/g0-537-qa-acceptance.yml run branch Worker code locally with only the D1 binding marked remote to biner-qa-db (9e9c1359-db5b-4837-a53e-bc63ef38a07a). The run must start from empty users/Owner guard/Global policy state, authenticate Owner with direct OWNER_USERNAME/OWNER_PASSWORD environment credentials without BINER_BOOTSTRAP_KEY, create one Admin, verify Admin login and role separation, then verify one Global policy at 50.00% with PROBABILITY and an Admin-attributed immutable audit.
Production boundary: remote D1 writes are limited to the named biner-qa-db rehearsal. No production D1/Worker access, production bindings, secret changes, deployed Worker changes, or production provisioning. The deployed biner Worker and biner-qa Worker are not redeployed; QA test credentials exist only in the ephemeral runner .dev.vars and are removed at exit.
Required evidence: exact-head Biner CI/regression, this remote D1 QA acceptance workflow, and fresh exact-head read-only production restore verification. QA fixture Owner/Admin/policy records are retained in biner-qa-db for inspection after a successful run; no production state changes.


Run 539 — exact-head production snapshot restore and Owner/Admin A/B regression — 2026-12-27T02:25:38+07:00 Asia/Jakarta.
Task: G0-539-EXACT-HEAD-RESTORE-AND-OWNER-SESSION-REGRESSION-001.
Candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468.
Candidate HEAD before trigger: f4684c51c2853168cba4f46e47193d8c2bb63d4e.
Trigger reason: exact-head Biner CI #51991701052 completed SUCCESS on the candidate with 490 passed, 0 failed, 1 skipped; request the missing exact-head restored-production-D1 rehearsal for this same candidate plus the newly added Admin Winrate UI readback test.
Required proof: read-only export of production D1; verify migration high-water mark 0028 before restore; restore only into isolated local D1; apply candidate migrations only to that local clone; verify SQLite integrity, foreign keys, migration history, Global 50.00% policy, Owner bootstrap, Admin–Member assignment, auth_epoch/session generation, batch write retirement, and v89 rollback incompatibility; run source:pack, npm run check, npm test, and restored-D1 HTTP regression against the exact triggering HEAD.
Security boundary: Cloudflare API token must remain scoped to the snapshot-export step only. No token in dependency install, verification, restore, or test steps. Temporary production snapshot and restored SQL must be removed from the ephemeral runner.
Production boundary: no production D1 writes/migrations, Owner/Admin provisioning, balance/ledger/round/settlement mutations, secret changes, Worker deployment, traffic shift, or public/auth source changes. QA/isolated-local acceptance only.