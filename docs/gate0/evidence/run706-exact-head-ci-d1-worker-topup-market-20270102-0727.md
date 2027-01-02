# G0-R706 — Exact-head QA repair and production parity recheck

**Timestamp:** 2027-01-02T07:27:00+07:00 (2027-01-02T00:27:00Z)  
**Authority package:** \`BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip\`  
**Original source name:** \`BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip\`  
**SHA-256:** \`37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad\`  
**Integrity:** \`unzip -t\` PASS; embedded \`MANIFEST.json\` 64/64 file hashes PASS.

## 1. Repository and candidate identity

- Current \`main\`: \`7a6f04e0846617e91a0cd6b0dd75bf91856b85ab\`.
- Existing audit branch before this run: \`audit/gate0-v11\` at \`b60ebcd620385b52d40e083104a4148b7608ce55\`; Draft PR #60.
- Audit branch after this run's QA-test-only updates: \`816d232c8bd1713960629458f651125bb3d137b1\`.
- PR #176 remains open, Draft and unmerged. Its exact head after the loader-test correction is \`1bfde78427566365a9f298162569c987d2e59d3a\`.
- Candidate test correction commit: \`1bfde78427566365a9f298162569c987d2e59d3a\`; \`tests/boot-splash.test.mjs\` now asserts the approved logo-only loader, official logo, and absence of the visible caption. Final file blob: \`11cf3b9a9e5ff1fc1f26391dee347dbd4368c4c5\`.

## 2. Active production Worker

Cloudflare API deployment/version metadata:

- Worker: \`biner\`.
- Active version: **v95**, 100% traffic.
- Version ID: \`64964be0-4b03-451b-a4ab-f89bad948723\`.
- Deployment ID: \`836d7011-5551-432f-9756-cbd4b7406a8e\`.
- Deployment created: \`2027-01-01T17:42:34.072586Z\`.
- Deployed source annotation: \`f7d53334da560831c409a8425130416a13dce748\`, PR #176.
- Active version binding names: \`ADMIN_PASSWORD\`, \`ADMIN_USERNAME\`, \`DB\`, \`GOOGLE_CLIENT_ID\`, \`GOOGLE_CLIENT_SECRET\`. Owner credential/bootstrap binding names are absent. Secret values were not read.

## 3. Production D1 — read-only evidence

Database \`biner-db\`, binding \`DB\`, UUID \`25ca82bc-ff0a-48ef-8a53-71cfa9832485\`.

- Applied migration head: **0028**.
- Application tables: 24.
- Triggers: 34.
- User role/status aggregate: Admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11; Owner=0.
- \`owner_guard\` rows: 0.
- \`admin_user_assignments\`: absent.
- \`users.auth_epoch\`: absent.
- \`sessions.auth_epoch\`: absent.
- Koin accounts, ledger, rounds, policy versions and policy audit rows: all 0.
- Stake trigger still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 ceiling.
- \`koin_rounds.symbol\` CHECK still allows six legacy \`*.vxc\` symbols.
- \`koin_rounds.distribution_mode\` and \`koin_policy_versions\` constraints still admit \`BATCH_QUOTA\`.
- \`koin_policy_batches\` has only a no-delete trigger; INSERT/UPDATE retirement guards are absent.

The run used SELECT and PRAGMA only. \`rows_written=0\`; \`changed_db=false\`. No DDL/DML/migration was executed.

## 4. Deployed source versus the 19-Dec BOS authority

The deployed v95 source commit \`f7d53334da560831c409a8425130416a13dce748\` still:

- imports and calls \`handleKoinTopupRequest\` and \`handleDipayTopupCallback\`;
- contains \`POST/GET /api/koin/topups\` handling and \`POST /api/dipay/callback\`;
- has \`IDR_PER_KOIN=100\` in \`src/koin-topup.js\`;
- has \`INTERNAL_NOMINAL_PER_COIN_IDR=100\` and a 12-symbol catalogue in \`src/config/catalog.js\`;
- has FX display-conversion helpers in \`src/member-market.js\`.

Production D1 has no \`koin_topup_orders\` table and lacks the required auth-generation schema, so the Top Up route is schema-blocked in the current database. The deployed code still contains the disallowed API/payment implementation and must not be treated as an approved Top Up feature.

Current \`main\` does not contain \`src/koin-topup.js\` or the Top Up handler import. Current-main Member UI lists the four approved visual symbols as placeholders; its legacy \`src/market-data.js\` ticker is a separate six-asset 24-hour feed with no required OHLC/timeframe path. Exact four-symbol × five-timeframe Market Reference runtime, provider rights and entitlements remain BELUM DIKETAHUI.

Current-main \`src/koin-engine.js\` resolves any enabled Global row as PROBABILITY without rejecting a historical \`BATCH_QUOTA\` row. PR #176 candidate adds a fail-closed \`GLOBAL_POLICY_MODE_RETIRED\` check. This candidate fix is unmerged; production D1 constraints still permit BATCH_QUOTA.

## 5. CI and restore-workflow evidence

- PR #176 pre-fix Biner CI run \`53219760880\` and UI Boot QA run \`53219760896\`: each had 603 pass, 1 fail, 1 skipped. The sole failure was \`tests/boot-splash.test.mjs\` requiring the removed \`MEMUAT BINER\` caption.
- The test was corrected on the existing PR #176 branch. New exact-head Biner CI run \`53223016185\` and UI Boot QA run \`53223016090\` were still in progress at evidence capture; no PASS is claimed. Production Live Observation run \`53223016053\` completed SUCCESS.
- PR #60 audit-branch CI run \`53220106120\` had 437 pass and 3 stale workflow-test failures. Two test-only corrections were committed on the existing audit branch: \`06d2e47bcbe5197db5020244b6e5f0c30e956b09\` and \`816d232c8bd1713960629458f651125bb3d137b1\`. No exact-head CI run was returned for the updated audit branch, so those corrections are not yet test-verified.
- The audit branch's restore workflow remains manual-only and requires \`confirm_export=true\` plus \`ALLOW_PRODUCTION_D1_EXPORT=true\`.
- PR #176's candidate restore workflow changes this to push-sentinel triggers and lacks the explicit confirmation/variable gate. That candidate workflow change is a release-safety blocker and must not be merged as-is.
- No production snapshot export or restore was initiated. The existing production export step may temporarily lock D1; the audit workflow's explicit confirmation gate remains in force.

## 6. Change boundary

- Public pages/auth pages: unchanged.
- Production Worker/traffic: unchanged.
- Production D1/schema/data: unchanged.
- Secrets/bindings: unchanged.
- Users/roles/provisioning: unchanged.
- Koin balances/ledger/rounds/settlements: unchanged.
- Only test files changed on existing PR #176 and audit branches; no production deployment.

## 7. Gate 0 decision

**GATE 0: NO-GO.**

Critical blockers: Owner custody and required Owner bindings absent; production D1 remains at 0028 and is out of schema parity; deployed v95 contains withdrawn Top Up/IDR/12-symbol code; current-main historical BATCH_QUOTA resolver guard is missing; Market Reference runtime/provider rights are not accepted; current-v95 public visual comparison and D1 restore/Worker rollback acceptance remain incomplete; exact-head candidate CI is pending.

**Next task:** poll exact-head PR #176 CI/UI Boot QA; verify the updated audit-branch test suite on an exact commit; continue independent Owner/account-isolation and public-baseline evidence; retain NO-GO until all critical items are evidenced.

## 8. Live observation detail

Production Live Observation run 53223016053 completed SUCCESS as a non-mutating probe. On workers.dev, root and /api/health returned HTTP 200; /api/ready returned HTTP 503 with NOT_READY; /api/config returned HTTP 200 but schemaReady=false and market resolution NOT_READY; unauthenticated Member instruments/auth/me/Top Up probes returned HTTP 401. On biner.my.id, all tested routes returned HTTP 403 Cloudflare challenge. No origin status is inferred from the challenge response.
