BINER Gate 0 exact production artifact rollback rehearsal.

Candidate branch: qa/biner-v11-12-symbols-qris-sync-20261224
Required evidence:
- Read-only Cloudflare D1 production snapshot, verified exactly at migration 0028.
- Read-only retrieval of the exact active production Worker biner v89 artifact from Cloudflare, pinned to version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b and module SHA-256 da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7.
- Restore snapshot only to isolated local D1 and apply candidate migrations through 0041.
- Verify legacy Koin ledger rows survive the 0041 ledger table rebuild.
- Execute the fetched v89 artifact against the migrated clone and verify its auth_epoch/assignment incompatibility and absence of Koin ledger / paid Top Up corruption.
- Run the retained schema-aware candidate Worker against the same migrated clone to prove positive application rollback compatibility.
- No production migration, Worker deployment, D1 write, Owner bootstrap, credential/secret change, provisioning, balance/ledger write, or payment action.

Cloudflare credentials may be exposed only to the read-only snapshot export and artifact retrieval steps. Dependency installation, restore, migrations and test steps must not receive Cloudflare credentials.

RUN 2 AFTER OWNER ROUTE TEST CORRECTION
CHECKOUT: exact commit from push event.
Retain the pinned active v89 artifact digest and verify schema-0028 snapshot, migration 0041 ledger preservation, v89 negative compatibility, candidate positive compatibility. Production remains read-only.
RUN 3 STRICT EXACT BRANCH HEAD
CHECKOUT: exact push-event SHA, verify git rev-parse HEAD equals GITHUB_SHA.
PURPOSE: Fetch the active deployed v89 artifact read-only, clone verified production schema 0028 to isolated local D1, apply through 0041, test v89 negative compatibility and schema-aware candidate positive rollback on local D1. No production writes or deployment.

RUN 4 STRICT BRANCH HEAD
CHECKOUT: exact push-event SHA; verify git rev-parse HEAD equals GITHUB_SHA. Read-only fetch active v89 artifact and schema-0028 snapshot; migrate only isolated local clone through 0041; test v89 negative compatibility and schema-aware candidate positive rollback. No production writes or deployment.
RUN 5 EXACT CANDIDATE HEAD
Fetch deployed Worker v89 and production schema-0028 snapshot read-only; restore/migrate only isolated local D1 through 0041; verify actual v89 compatibility and exact-candidate regressions. No production writes/deploy.

RUN 6 G0-550 EXACT-HEAD ROLLBACK ACCEPTANCE
Task: G0-550-ROLLBACK-TARGET-AND-PRODUCTION-RELEASE-SEQUENCE-ACCEPTANCE-001
Checkout: exact push-event commit; require git rev-parse HEAD == GITHUB_SHA.
Rehearse on the newest branch head:
- Read-only export of the current production D1 baseline and verify migration 0028.
- Read-only fetch of the exact deployed production Worker v89 artifact and verify the pinned immutable module digest.
- Restore only into isolated local D1; apply exact candidate migrations through 0041.
- Verify SQLite integrity, foreign keys, legacy ledger preservation, assignment schema and Top Up ledger contract.
- Verify the actual v89 artifact is rejected as an unsafe rollback target after auth_epoch/assignment migrations.
- Verify the retained schema-aware candidate Worker remains a usable rollback target across 0035/0039/0041 and preserves Owner/Admin/Member session and assignment boundaries.
- Run exact-head regressions, including Owner bootstrap, Admin provisioning and Admin-attributed Global Winrate seed.
- Delete ephemeral production snapshot and raw deployed artifact after the run; retain only non-secret CI evidence.
No production D1 writes/migrations, Worker deployment, traffic changes, Owner bootstrap, credential/secret writes, Admin provisioning, Koin balance/ledger writes or payment actions.

RUN 7 G0-550 AFTER ACCEPTANCE FIXES
Exact branch HEAD before push: 6f5e24f99aa5c1fec385c201ebb14ffddd88e7a4
Changes included:
- Production snapshot verifier treats preserved CLOSED historical Admin/Member accounts as valid snapshot state; active actor checks occur only in isolated test fixtures.
- Historic rollback rehearsal creates temporary ACTIVE Admin/Member fixtures only in restored local D1, before legacy ledger and migration 0041 checks.
- Owner integration verifies first Owner bootstrap, creates two Admins, verifies Admin-authored Global Winrate 50.00% and immutable audit, then continues assignment/Koin regression.
- Added regression for a valid production schema-0028 snapshot with only CLOSED historical accounts.
Re-run read-only production export, actual deployed Worker v89 fetch/digest verification, isolated restore through 0041, legacy ledger preservation, v89 negative compatibility, schema-aware candidate rollback positive compatibility, and cleanup.
No production writes, migration, traffic/deployment, secret update, Owner bootstrap, Admin provisioning, Koin balance/ledger or payment action.

RUN 8 G0-550 SQL FIXTURE VALIDATION
Pre-trigger commit: ee6fdce569354741b9e3f88418de3186ac9ce64f
The closed-account snapshot regression now joins SQL statements using an actual newline separator (String.fromCharCode(10)).
Re-run full exact-head validation and the v89 artifact rollback rehearsal using the repository's existing Cloudflare secret. Keep production read-only and all fixture activations/migrations inside the isolated restored D1 clone.

RUN 9 G0-550 RETENTION EVIDENCE
Exact-head requirements:
- Capture the current D1 Time Travel bookmark via GET.
- Read account subscription metadata via GET and report the supported backup retention window (Workers Free 7 days / Workers Paid 30 days); report UNKNOWN if Billing Read permission or plan identification is unavailable.
- Do not call any restore, delete, update, migration, deployment or traffic mutation endpoint.
- Continue exact production snapshot 0028 restore to isolated local D1, migrations through 0041, historical v89 negative compatibility, schema-aware candidate positive rollback, owner/admin/global 50.00% QA, and ephemeral artifact cleanup.

RUN 10 G0-550 OWNER DIRECT CREDENTIAL PREFLIGHT
- Run scripts/check-owner-secrets.mjs against the live Worker secret-binding metadata and production D1 Owner singleton state using read-only API calls.
- In isolated Wrangler D1 integration, bootstrap Owner once using the bootstrap credential, authenticate the resulting singleton with OWNER_USERNAME + OWNER_PASSWORD, then provision Admin and create the audited 50.00% Global Winrate using Admin identity.
- Verify migration 0035 auth_epoch and migration 0039 Admin assignment remain compatible with the schema-aware Worker rollback candidate.
- Capture D1 Time Travel current bookmark and Workers plan-derived D1 retention window.
No production writes, secrets, migrations, deployment or traffic changes.

RUN 11 G0-550 ROLLBACK CONTINUATION
Production preflight findings from Run 10:
- D1 Time Travel is enabled and the current bookmark was captured successfully.
- D1 backup retention plan is UNKNOWN because Cloudflare account subscription GET returned HTTP 403 / error 10000 (Billing Read not authorized).
- Production Owner preflight found no OWNER_USERNAME, OWNER_PASSWORD, or BINER_BOOTSTRAP_KEY secret binding while the Owner singleton/guard are uninitialized.
These are recorded as release blockers. The read-only Owner preflight remains visible but must not prevent the isolated artifact rollback rehearsal from continuing. No production configuration or data is changed.
Continue: verify schema 0028 snapshot, fetch pinned deployed Worker v89 artifact, restore local D1 through 0041, test v89 negative compatibility and schema-aware Worker positive rollback, verify ledger preservation and cleanup.

RUN 12 G0-550 RETEST AFTER OWNER SEQUENCE AND HARNESS FIXES
Current branch HEAD before trigger: 62daea22db3134e6bbe6c449454f10277006afaf
Owner integration now tests the approved sequence:
1. bootstrap Member-to-Owner while only BINER_BOOTSTRAP_KEY is configured;
2. restart the isolated Worker with direct OWNER_USERNAME + OWNER_PASSWORD configured;
3. authenticate the same existing Owner singleton, without creating a second Owner;
4. Owner provisions Admin; Admin records the audited Global Winrate 50.00%.
The snapshot/retention workflow test now uses literal string assertions rather than fragile path regex syntax.
Run exact-head CI and actual v89 artifact rollback rehearsal again, with no production mutations.

RUN 13 G0-550 DIRECT OWNER RECOVERY FIX
Pre-trigger commit: 3320aa831f8ac3bd36fdacb6e710208cf61e6ceb
The Owner integration now exercises:
- Member bootstrap with bootstrap key only;
- configure direct Owner credentials after singleton creation;
- direct Owner login and re-login as Owner recovery;
- bootstrap endpoint closed with OWNER_LOGIN_SEPARATE once direct credentials are configured;
- existing Owner sessions remain accepted.
Run exact-head CI and production-v89 rollback rehearsal. Production remains read-only.

RUN 14 G0-550 OWNER SESSION AUDIT EXPECTATION
Pre-trigger commit: 269a1c93ef3372aecfd065a4b9c3a08b159af185
The Owner integration state now records:
- three valid Owner sessions (bootstrap, initial direct login, direct-login recovery);
- one OWNER_BOOTSTRAPPED audit;
- two OWNER_LOGIN audit events for the two direct-credential logins.
No OWNER_SESSION_RECOVERED event is expected in direct-credential mode, because the bootstrap recovery branch is disabled once OWNER_USERNAME/OWNER_PASSWORD are configured.
Run exact-head CI and deployed-v89 rollback rehearsal again; no production writes.
