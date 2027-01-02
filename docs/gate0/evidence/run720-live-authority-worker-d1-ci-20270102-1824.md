# G0-R720 — fresh authority, Worker/D1 and exact-head CI recheck

**Timestamp:** 2027-01-02T18:24:53+07:00 (Asia/Jakarta)
**Task ID:** G0-R720-LIVE-AUTHORITY-WORKER-D1-CI-RECHECK-001
**Mode:** GitHub read-only; Cloudflare metadata GET; production D1 SELECT-only; isolated CI/local-D1 evidence only.
**Authority package:** /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad

## 1. Authority package

- Re-materialized the exact Library ZIP for this run.
- SHA-256 matches the pinned value.
- unzip -t passed.
- MANIFEST.json: all 64/64 entries matched their recorded byte lengths and SHA-256 values.
- Root README and priority documents were reopened. The immutable 11-Dec package remains the base; the 15-Dec amendment and direct 19-Dec BOS correction override only their stated scopes.
- Active product contract remains: PROBABILITY only; BATCH_QUOTA retired; Global default 50.00%; new stake 100.00–50,000.00 Koin; closed-loop non-cash; initial Member Koin 0; manual Admin provisioning; Top Up disabled; no IDR/Rupiah conversion. Winning profit component is r=0.85–0.95 inclusive, step 0.01, separate from Admin Winrate.

## 2. Repository and pull requests

- Repository: aryaandrayugabali01-hue/bin.
- Current main: 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab.
- Existing audit branch audit/gate0-v11 pre-run HEAD: fff79cd8c3ed3b2e9283b6654470f64bd971c000.
- GitHub compare main...audit/gate0-v11: diverged, audit branch 2,901 commits ahead and 2 behind. It remains an evidence branch, not a merge candidate.
- PR #176 remains Draft/open/unmerged, head ab64edd4a1dd74fbb324be38129eb543f55e02be, base main.
- PR #186 remains Draft/open/unmerged, head bc30161458f47dd7c093280d782a127234460756, base main.

## 3. Exact-head CI and browser QA

- PR #176 Biner CI #53242072447: SUCCESS. Validation job #164879475910 completed the full candidate migration history, npm run check, and npm test: 603 tests, 602 passed, 0 failed, 1 skipped. The skipped test is the restored-production-D1 Admin A/B HTTP integration test. The Worker deploy job was SKIPPED.
- PR #176 CI's isolated restore rehearsal passed on a synthetic local migration-0028 snapshot, applying 38 candidate migrations through 0041; candidate runtime and schema-aware v89 rollback rehearsal passed. This is local synthetic QA, not production D1 restore evidence.
- PR #176 UI Boot QA #53242072442: SUCCESS at 393×852 mobile emulation, root navigation HTTP 200, breathing logo observed, old spinner/orbit absent, zero page errors and zero failed requests. The only console error was the expected unauthenticated /api/auth/me 401 probe. It is root-only boot QA, not authenticated Member/Admin acceptance. Artifact SHA-256: 72515f83128f561efaa13197cb0139917d52d3ef4e42f73d1796c9748d4bec13.
- PR #176 Production Live Observation #53242072485: SUCCESS as an observation workflow. Custom-domain routes were all HTTP 403 at the edge; workers.dev root and health were HTTP 200; readiness was HTTP 503 NOT_READY, with topup_schema=false, admin_assignment_schema=false, auth_epoch_schema=false, and owner_guard_schema=true. Browser boot had zero page errors and zero failed requests.
- PR #186 Biner CI #53235613205: SUCCESS, 422/422 passed, 0 failed, 0 skipped; deploy job SKIPPED. This validates its fail-closed retired-BATCH_QUOTA policy fix in CI only.
- Audit branch Biner CI #53288728831 on the current audit HEAD: SUCCESS, 445/445 passed, 0 failed, 0 skipped; deploy job SKIPPED. This closes the audit-branch source/check/test baseline only.

## 4. Deployed Worker identity and source authority

- Cloudflare confirms Worker biner version 95 at 100% traffic.
- Active version: 64964be0-4b03-451b-a4ab-f89bad948723.
- Deployment: 836d7011-5551-432f-9756-cbd4b7406a8e.
- Deployed source annotation: commit f7d53334da560831c409a8425130416a13dce748, PR #176 lineage.
- Worker architecture scan confirms the existing custom domain, workers.dev hostname, D1 resource and one-minute schedule. No architecture or binding changes were made.
- Secret binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap names OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY are absent. No secret values were read.
- The exact deployed commit contains src/koin-topup.js and migrations/0041_koin_topup_qris.sql. Deployed src/index.js imports the Dipay Top Up handler and returns topUp.enabled=true in its config payload; the module contains IDR_PER_KOIN=100. Current main's src/index.js instead reports topUp: DISABLED. This is a confirmed production-source/mainline authority mismatch. Production readiness currently fails because the required Top Up schema is absent; that does not make the deployed Top Up code compliant with the active 19-Dec authority.

## 5. Production D1 — SELECT-only

- Database: existing biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, Worker binding DB.
- Latest applied migration: 0028_winrate_multiplier_contract.sql; 24 application tables and 34 triggers.
- Owner rows: 0. owner_guard rows: 0. Active Admin rows: 0.
- admin_user_assignments is absent. users.auth_epoch and sessions.auth_epoch are absent.
- Koin accounts, Koin ledger, Koin rounds, Koin Admin operations, policy versions, policy audit and policy batch rows: all 0.
- koin_policy_control contains one row with is_paused=0; there is no Global policy version configured in the production policy table.
- The stake-bound trigger still permits up to 10,000,000 cents = 100,000.00 Koin, above the active 50,000.00 Koin maximum.
- koin_policy_batches has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. The round and policy table CHECK constraints still contain legacy BATCH_QUOTA fields and old .vxc symbols.
- Every D1 query in this run was SELECT-only; reported rows_written=0. No DDL/DML or migration was executed.

## 6. Restore and rollback evidence

- D1 Time Travel GET returned a current bookmark and a bookmark at/nearest to 2026-12-26T11:25:00Z.
- Worker v94 remains in the version history as a prior version.
- No production D1 restore POST, Worker rollback, export or overwrite was performed. Production restore/rollback acceptance remains NOT VERIFIED; bookmark/version availability alone is not a rehearsal.

## 7. Gate 0 decision

**GATE 0: NO-GO.**

Critical unresolved evidence:
1. Owner custody and Owner credential/bootstrap binding are absent in production; no active Admin exists.
2. Production D1 lacks Admin assignment and auth-generation schema, retains a 100,000.00 Koin stake cap, and lacks INSERT/UPDATE guards on the legacy batch table.
3. The deployed Worker is PR #176 lineage and contains Top Up/Dipay/IDR code contrary to the active BOS authority; current main is not the deployed source.
4. Full public baseline acceptance remains NO-GO: the latest live observation confirms custom-domain 403 and workers.dev readiness 503; previous full capture evidence still has expected HTTP/asset failures.
5. Exact four-pair × five-timeframe Market Reference coverage and provider rights/entitlements remain BELUM DIKETAHUI.
6. Production D1 restore and Worker rollback have not been rehearsed; authenticated Member/Admin live A/B isolation is not proven.

## 8. Change boundary

No production Worker, deployment, D1 schema/data, binding, secret, user, role, session, balance, ledger, round, settlement, public page or auth page was changed. No production provisioning, migration, export, restore or rollback was performed. No production secret values or personal records were read.

## G0-R720A — current-main Owner local-D1 regression result (2027-01-02T18:24+07:00)

- Current main CI #53107088704, exact main SHA 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab, validation job 164452604447: SUCCESS; npm run check and npm test passed 419/419, 0 failed, 0 skipped. Worker deploy job was SKIPPED.
- The mainline test suite ran the real Wrangler Worker against disposable local D1. Owner bootstrap/recovery, concurrent first-Owner singleton claim, Owner control login/adoption, Owner/Admin role boundaries and rate-limit regression tests passed. These tests do not access Cloudflare production D1.
- Current main has 33 migration files, latest 0033_retire_batch_policy_writes.sql. Production remains at 0028. Current main has Owner login/bootstrap code, but production still has no Owner account, owner_guard row or Owner secret binding names. Admin assignment/auth_epoch migrations are not in current main; PR #176 adds them but also carries conflicting Top Up/Dipay migration 0041.
- This closes the current-main Owner local-D1 source test evidence only; production Owner custody, assignment/auth-generation parity and authenticated live A/B isolation remain BELUM TERBUKTI.


## G0-R720B — clean non-cash Owner/Auth QA and production-snapshot local restore (2027-01-02T18:30:56+07:00)

Existing PR #170 is the clean Owner/Auth candidate: branch qa/gate0-owner-auth-clean-main-20261224-run468, exact head 0b69e95d0204aa2799cba80a3425e4bcbdb32ae5, Draft/unmerged, 211 commits ahead and 2 behind current main. Its migration chain contains 36 files through 0040_retire_batch_quota_write_paths.sql; no 0041 Top Up migration. Its G0-537 script explicitly asserts the Top Up table is absent and migration head is 0040.

- G0-537 run #53084309497 on exact head 0b69e95d0204aa2799cba80a3425e4bcbdb32ae5: SUCCESS. npm run check and npm test passed 519/520, 0 failed, 1 skipped; the isolated local-D1 G0-537 acceptance then passed. Direct Owner credential login without bootstrap key, singleton owner_guard, Owner-created Admin, Admin direct login/role boundary, initial Global Winrate 50.00% (5000 bp), PROBABILITY distribution, Admin as policy actor and immutable policy audit all passed.
- Production-snapshot restore run #53084309482 on the same exact head: SUCCESS. It performed a read-only production D1 export (62,950 bytes; SHA-256 093569dd29a69c9a84ab5ac3fbe898583449d9a942e3372e1cdd8b3606a026b8), verified the exported snapshot was D1 migration 0028, restored it only into isolated local D1, applied the 36 candidate migrations through 0040, and passed integrity, foreign-key, migration-history, canonical-symbol, 50,000.00 Koin stake-cap and BATCH_QUOTA-retirement checks. Temporary SQL snapshot files were deleted from the ephemeral runner.
- The restore workflow's exact candidate regression suite passed 520/520, 0 failed, 0 skipped. Its local compatibility tests mark historical Worker v89 as unsafe after auth_epoch/assignment migrations and a retained schema-aware candidate Worker as the safe local rollback target. This does not prove a production rollback of the currently active Worker v95.
- The export/local-restore rehearsal is evidence for read-only backup export and isolated restore capability. No production D1 restore, D1 write, migration, Worker rollback, deployment, provisioning or account mutation occurred in those workflow steps.
- PR #170 remains Draft and is 2 commits behind current main. The two missing main commits are c3f0ecfac17869714e78ef89ff9c4ada4f4330e7 (1-Jan authority consolidation) followed by 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab (explicit 19-Dec authority restoration). The QA branch must be reconciled with current main's final 19-Dec authority and rerun before it can be treated as current-head acceptance.
- This closes local Owner/Admin/Global-50 acceptance and read-only production-snapshot-to-local restore evidence. Production Owner custody, current-v95 rollback, assignment/auth_epoch production parity, public acceptance, market provider rights/coverage and authenticated live A/B isolation remain open.

Evidence IDs: G0-537 #53084309497; production snapshot/local restore #53084309482; exact branch/PR #170.

## G0-R720C — active Member renderer and non-cash UI regression evidence (2027-01-02T18:32:48+07:00)

- Current main src/ui.js blob 42ff35cb316b221f7deb80b0598f4f821d11be34: render() detects authenticated Member role and overrides the generic legacy view map with the nine Koin-specific screens: Home, Arena, Rounds, Log, Stats, Koin Bag, Profile, Notifications and Help; detail states use dedicated Koin detail views.
- The generic legacy renderer still contains historical IDR/sample prototype functions, but the authenticated Member path does not call them. It maps contracts/profit/sim-wallet to memberKoinRoundsView/memberKoinStatsView/memberKoinBagView and profile to memberKoinProfileView.
- Current main tests/member-koin-ui.test.mjs blob 04f4efddfe201165d2c4908e2a2e64897137b1af contains 27 tests. It explicitly asserts active Koin Member screens do not render DATA CONTOH, IDR, legacy trading, deposit or withdrawal labels; Member Profile is non-wallet; Top Up is a disabled Segera Hadir placeholder and does not call a Top Up API.
- Clean PR #170 QA branch tests/member-koin-ui.test.mjs blob 9ec81a8c947f179f298e480a0bb712e0ff5f010b contains 30 tests, including the same non-cash/Top Up-disabled assertions. The exact-head restore regression run #53084309482 passed 520/520, 0 skipped, so those UI assertions passed in the candidate suite.
- Source-level active Member UI contract: PASS. Full visual acceptance across all 9 screens, 14 derived states, 3 Admin Winrate screens and 360/390/430/desktop viewports remains incomplete; this does not close Gate 0.

