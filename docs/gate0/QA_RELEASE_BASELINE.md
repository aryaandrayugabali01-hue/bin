## Run 330 — CSRF regression candidate evidence — 2026-12-19T11:40:00+07:00

- Current main/deployed v89 unsafe API guard only rejects mismatched Origin and `Sec-Fetch-Site: cross-site`; same-site sibling and missing-context cookie cases are not fail-closed.
- PR #128 strict guard candidate has same-site sibling/missing-context local-D1 regression coverage and exact-head CI PASS 412/412. It is unreviewed/unmerged; no production change.



## Live metadata correction — 2026-12-19T11:38:57+07:00

A second read-only Cloudflare API read corrected the Worker identifiers/fingerprint in the initial Run 330 capture:
- Active deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1` (created 2026-12-15T04:30:16.168586Z).
- Active version 89 ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (100% traffic).
- Previous version 88 ID: `e24e7101-f494-4947-844a-e8c5a5b2721d`.
- SHA-256 of the 2,570,868-character read-only `content/v2` response payload: `a62e46fda7c947733496838660dab931f89ab980d9229abe17c969caadfed9e4`.
- Production Global pause state is `is_paused=0`; the read returned `rows_written=0`.
- Confirmed current production counts: Owner 0; owner_guard 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; batch records 0.

This correction supersedes the Worker deployment/version IDs and content fingerprint written in the first Run 330 capture. No production configuration changed.


## Run 330 — restore/rollback revalidation — 2026-12-19T11:35:28+07:00

- Current main CI run #1925 succeeded; validation job passed and production deploy job was SKIPPED. The v88 rollback compatibility regression ran and passed (412/412 total tests).
- Merged PR #115 test proves v88's pre-0028 settlement write (`payout_factor_bp`) is rejected by the post-0028 immutable snapshot trigger; the v89 write shape (`win_profit_percent` + `total_multiplier_bp`) succeeds in isolated in-memory SQLite. It does not exercise a real Worker version rollback.
- Manual workflow `.github/workflows/biner-gate0-production-restore.yml` is present and uses a remote production export followed by local D1 restore/migration/integrity checks. No workflow_dispatch run exists. Connected GitHub tools have no workflow-dispatch action; no production export or restore was performed.
- A D1 Time Travel bookmark is available, but no restore was attempted. Worker rollback remains unverified; v88 is a proven unsafe rollback target after migration 0028. Compatibility of any future rollback version with D1 0031–0033 is not proven.
- Official references: https://developers.cloudflare.com/d1/reference/time-travel/ ; https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ .
- Gate 0 remains NO-GO. No production D1/Worker/deployment mutation occurred.
## Run 329 exact-head CI and production release boundary — 2026-12-19T10:31:28+07:00

- PR #127 head `e2c68c6eeb82bbce48ae269cc93946b5b6c1ee7b`, Actions #50433956503: **SUCCESS**, 419 passed / 0 failed / 0 skipped / 0 TODO. Source pack, full isolated D1 migration chain, `npm run check`, and `npm test` completed. Production deploy job SKIPPED.
- PR #128 head `5bc6846bd1452f6e6814d72f693c748a5f10aeae`, Actions #50436204059: **SUCCESS**, 412 passed / 0 failed / 0 skipped / 0 TODO. Source pack, full isolated D1 migration chain, `npm run check`, and `npm test` completed. Production deploy job SKIPPED.
- PR #124 market candidate CI #1941: 438/438 PASS; PR remains open/unmerged because commercial display and exact exchange entitlement are not evidenced.
- Production Worker biner v89 remains at 100%; production D1 remains at migration 0028. No production backup restore or Worker traffic rollback rehearsal was executed in this run. Time Travel bookmark existence is not restore verification.
- No production Worker/D1/public/auth/user/session/secret/traffic changes. Gate 0 remains **NO-GO**.

Evidence: `evidence/run329-live-authority-ci-d1-reconciliation-20261219-1031wib.md`.

---

## Run 327/328 current exact-head validation

- Audit branch `audit/gate0-v11`, exact head `73b9631f3265c4ee3df606503276dd88d0c66c87`: Actions #50432870654 SUCCESS; source pack, dependency install, full isolated local D1 migration history and validation/regression tests passed; deploy SKIPPED.
- PR #127 branch `fix/product-contract-reconciliation-20261219`, exact head `f11197abd3e1f04a0e189805974133eedc846c6c`: Actions #50433180284 IN_PROGRESS after local D1 migration completed; validation/regression step running. No pass is claimed yet.
- PR #127 includes a narrow Member-only Top Up detail-route removal and tests. No public/auth render path, Worker API, migration, deployment configuration or production resource changed.

---

## Run 327 — current CI and release boundary (2026-12-19T09:29:14+07:00)

- Main exact-head Actions run #1925: SUCCESS (source validation and existing regression suite).
- PR #127, branch `fix/product-contract-reconciliation-20261219`, exact head `f7f7e6482af0502b2e9a9069587b8d3d37bdd1d6`: Actions run `50432616629` was IN_PROGRESS; source pack and dependency install completed; full isolated local D1 migration completed; validation step was still running. No test pass is claimed until the run concludes.
- PR #127 is documentation/test reconciliation only. No runtime source, migration, public/auth component or deployment config changed.
- Production Worker v89 and D1 migration 0028 remain live; no deployment/migration was run. Gate 0 remains NO-GO.
- Stale PRs #126, #104, #81 and #38 were closed due obsolete product-contract assertions. PR #102 remains an auth/security-only candidate and is not a product-contract authority.

---

## Run 304 — current CI and release baseline (2026-12-18)

- Main commit `ab4c068338c2aa26f6c3dc43237b832b1d53afc3`, Actions run `50314587192`: **SUCCESS**. Validation included source packing, full migration history on isolated local D1, `npm run check`, and `npm test`. Production deployment job was **SKIPPED**.
- PR #124 current observed head `b13c9730a6dc6b648d4ea7bdcf02e87478422379`, Actions run `50317302803`: **QUEUED** at last check. Do not merge before exact-head CI succeeds and market blockers close.
- PR #102 Owner security candidate remains open/unmerged and stale relative to current main; last recorded CI passed 369 tests with 3 TODO, but no independent review and no deployment.
- Cloudflare Browser Rendering screenshot attempt returned 429 / error 2001 and requested a 33,967-second wait. Direct public HTTP probes failed at DNS resolution. Current public screenshot and HTTP smoke baseline remain incomplete.
- No production Worker deployment, D1 migration/write, secret update, user provisioning, balance/ledger/round/settlement mutation, or public/auth page change occurred.

Full evidence: [Run 304 reconciliation](evidence/run304-current-main-production-reconciliation-20261218.md).

---

## Run 282 — deployed cron and recovery verification

Cloudflare Workers diagram recheck confirms the active `biner` Worker has a one-minute Cron trigger (`* * * * *`). Deployed `scheduled()` calls `settleDueRounds(env)` with `ctx.waitUntil` and logs failures. This supports server-side retry after restart; the Member UI still does not fetch Koin state on refresh/reconnect.

---

## Run 282 — PR #109 synthetic verifier CI result

- PR #109 head before the latest test-label commit: `b40317054f09c0ce3a826a9bf2043b97ff11009d`; CI #50128481773 completed PASS. `npm run check`, full isolated local D1 migration history, and `npm test` passed 363/363; deploy-production SKIPPED.
- New verifier tests passed: unconfigured Global policy allowed; Admin-configured 50% BATCH_QUOTA policy allowed; unauthorized automatic 50% seed rejected; Probability-only trigger rejected; 85% payout floor rejected.
- A later commit `154f212354765bfc1602a47c3a6f6d077a9cc0b6` only labels existing legacy integration assertions (50% seed and BATCH_QUOTA rejection) as Gate0 blockers; exact-head CI for that latest commit is pending.
- This is synthetic/local QA only. The manual production export/restore workflow was not dispatched and the real restored snapshot was not tested.

---

## Run 282 — restore verifier CI correction and live source facts

- PR #109 first CI #50127768545 failed on the pre-existing static test that expected the automatic 50% seed. The five new synthetic verifier tests passed. The static test was corrected on the QA branch to allow no Global default, reject the unauthorized seed, and assert BATCH_QUOTA + 89–95%/1.89x–1.95x. Rerun status must be rechecked against the latest branch HEAD.
- Current active Worker content inspection shows Member Koin UI is not wired to Koin Member APIs; Admin UI is wired to overview/policies/provision but not pause/batches.
- Production Koin tables are empty; D1 trigger semantics and local CI tests do not establish production account/round/ledger acceptance.

---

## Run 282 — deployed bundle inspection

The active Worker content endpoint was inspected read-only. Bundle flags: `requireKoinAdminUser=false`, `BATCH_QUOTA=false`, `XAU/USD=false`, `MIN_WIN_PROFIT_PERCENT=85`, `MIN_TOTAL_MULTIPLIER_BP=18500`. Legacy non-Koin prototype functions contain IDR/Rp/DATA CONTOH strings; the authenticated Member view map overrides the legacy `profit` and `sim-wallet` functions, so runtime exposure remains unproven. The active Koin Member views themselves do not contain Rp/IDR/DATA CONTOH strings, but use legacy `.vxc` symbols and the old 1.85x–1.95x multiplier.

PR #108 current-main A/B tests passed 364/364; PR #107 was closed as superseded. PR #109 restore-verifier conformance CI remains in progress at the latest poll. No production deployment or restore workflow was run.

---

## Run 282 — exact-head CI follow-up

- Rebased PR #108 (`69e224c6744f8ea28a8cd270885236aa562bad9f`) completed CI run `50126207261`: `npm run check && npm test` PASS, 364/364 tests; deploy-production SKIPPED. PR #107 was closed as superseded; its 364/364 run remains historical evidence only.
- Restore-verifier PR #109 head `bf468540f9a68bbbca9d5c8f9d48cd22d65ba7eb` has CI run `50127173450` IN_PROGRESS at last poll. It remains draft; no restore workflow was dispatched.

---

## Run 282 — CI and restore-verifier conformance

- Main CI run `50116154775`: validate success, `npm run check` PASS, `npm test` 358/358 PASS; production Worker deploy SKIPPED.
- PR #107 exact-head CI run `50104316052`: 364/364 PASS; deploy SKIPPED; branch was behind current main by one commit. Rebased test-only PR #108 is based on current main and CI run `50126207261` was IN_PROGRESS at capture.
- Current restore workflow exports production D1 read-only and performs restore/migrations locally, but `verify-restored-production-d1.mjs` requires an active Global policy and accepts a hardcoded 50% seed. Migration 0029 creates that seed when no Global exists. The active ZIP does not specify an initial Global default; restore verifier is NOT CONFORMANT. Workflow was not dispatched.
- Deploy workflow requires explicit release, D1 migration and Worker deploy approvals plus Gate 0 GO, backup/restore PASS and Worker rollback PASS evidence. No deploy or migration was run.

---

## Run 277B — decoded exact-head CI log

- PR #106 validate job `154310310450`, workflow run `50054849405`: SUCCESS.
- CI applied 30 migrations to isolated local D1, then ran `npm run check && npm test`: PASS; Node summary `358 tests / 358 pass / 0 fail`.
- The same log shows assertions for the 15 December 50.00% Global seed, 1.85x–1.95x multiplier migration, and canonical-symbol migration 0030. These are not proof of the active ZIP's BATCH_QUOTA or 0.89–0.95 payout contract; passing CI therefore does not change Gate 0 NO-GO.
- Restore assertions were local/isolated; Worker deployment job SKIPPED; production D1 remained read-only.
- Detailed log analysis: `evidence/run277-live-revalidation-20261217-2025wib.md`.

---

## Run 277 — exact-head PR #106 CI and production release boundary

- PR #106 head `f58488b1a4a72fd44190e2e11cef0e393114cf99`, base main `52880de973c59bb2e2f6832b79fca4edd250e80f`, remains open/unmerged.
- GitHub Actions run #50054849405 completed SUCCESS. `validate` job passed source pack, dependency installation, full migrations on isolated local D1, and source/regression validation. Existing Worker deploy job was SKIPPED.
- This run did not execute a local checkout; validation evidence is from the exact-head CI job. No production deployment, D1 write/migration, restore, user provisioning, or secret update occurred.
- Cloudflare currently reports Worker version 89 at 100% traffic. D1 production remains at 28 migrations through 0028. D1 list metadata `num_tables=0` conflicts with database detail/SQL catalog 24; preserve the SQL catalog as schema evidence.
- Direct web retrieval of `/`, `/privacy`, and `/terms` returned an internal access error; no fresh public HTTP status/screenshot is claimed in this run. Prior public baseline remains the evidence set.
- Full evidence: `evidence/run277-live-revalidation-20261217-2025wib.md`.

---

## Run 11B — legacy ownership test evidence detail — 2026-12-12T00:36:59.010+07:00

Inspection of PR #32 test source confirms its 390/390 CI suite includes:
- Member A/B wallet, ledger/transaction, position, notification, MOU and profile isolation.
- Foreign resource-ID rejection and client-supplied user_id query/profile tampering.
- Wrong-role rejection for Admin and Owner route namespaces.
- Synthetic Owner bootstrap and cookie separation, including atomic failure recovery.

Key test blobs are recorded in AUTH_ISOLATION_AUDIT.md. These are isolated legacy-source regression tests on an unmerged PR branch; they do not prove production Owner provisioning or Koin-specific A/B isolation. A valid Admin actor targeting another account through /api/admin/wallet/adjust is not covered by the wrong-role tests. PR #32 remains draft/unmerged and its deployment job was skipped.

---

## Run 11 — candidate CI failure diagnosis — 2026-12-12T00:35:34.387+07:00

- Current main remains 1f05f2d08072441ac14f5890cfcab4c39efcd66b; it is a documentation-only checkpoint marked [skip ci], so no new main workflow run is expected. Latest successful main deploy remains Actions #432 (370/370 tests), production Worker v65.
- PR #32 remains draft/unmerged and based on older main db34a2608b48de7ac52a9d8d8c442a1dfd12feb1. CI #426 passed 390/390 synthetic Owner bootstrap and A/B regression tests; deploy job was skipped. The fix is not live.
- PR #37 is open, non-draft, 45 commits, head a7a32292f2bcdb012bf745632fc7e2a26e202a83, based on older main db34a2608b48de7ac52a9d8d8c442a1dfd12feb1. Latest observed workflow #493 failed 1 of 329 tests. Failure source: tests/koin-runtime-sqlite.test.mjs:182 expects round.outcome === 'MENANG' immediately after round creation. The candidate serializer src/koin-engine.js maps the persisted terminal row.outcome and returns null while the round is ACTIVE; settlement writes the terminal outcome only after due_at. The same test later asserts that technical settlement failure leaves outcome:null, then Owner recovery settles the original planned outcome. This is a test-contract inconsistency to resolve in QA; no engine or test source was modified in this Gate 0 run.
- PR #37 still has four unresolved P2 review findings recorded on the PR: reserve maximum win-award headroom before accepting a round; drain more than 100 overdue rounds per sweep; show reconciliation-needed state in Member UI; and update the legacy FAQ copy. The PR is not acceptance-ready.
- PR #38 remains draft, based on current main, and its latest observed CI run #470 failed; no subsequent passing run was found. No merge/deploy is claimed.
- Package scripts include npm run check, npm test, and npm run db:local; no separate lint/typecheck script is declared. This run did not execute local npm commands because a local repository checkout is unavailable in the execution container; CI evidence above is used without claiming a local run.
- D1 Time Travel bookmark availability is documented, but remote restore verification remains untested. Previous Worker v64 is listed as a rollback target, but no rollback drill was run.

---

## Current execution refresh — 2026-12-11

- Main CI run #432 on `e11a6a5e5370b452828a695d638af722f05c9adf` completed successfully: 370/370 tests passed, then deployed existing Worker version 65. Current main head `1f05f2d08072441ac14f5890cfcab4c39efcd66b` is a documentation-only checkpoint.
- Existing PR #32 run #426 passed 372/372 tests: source pack, dependency install, local D1 migrations, export/restore into isolated SQLite, and `npm run check && npm test` all passed. The restore assertion found 19 tables, 22 migrations, and zero foreign-key violations. Its production Worker deploy job was skipped.
- PR #32 includes read-only production checks for 22 static assets (HTTP 200 + expected media types) and CORS preflight (no ACAO header), plus synthetic A/B ownership and Owner bootstrap runtime tests. This is evidence for legacy surfaces only, not Koin.
- Current open Koin proposals remain divergent: PR #33/#34/#35/#37 latest runs failed. PR #38 latest run #457 failed: 382/387 tests passed, with three Admin manual-credit tests returning HTTP 500 and two deployment/static-asset tests failing to parse `wrangler.jsonc` (trailing comma at line 37). PR #32 is draft/mergeable; no PR was merged during this run.
- Package scripts include `npm run check`, `npm test`, `npm run db:local`, and source packaging. No dedicated lint/typecheck script is defined. Production rollback target is previous Worker version 64; no rollback was executed. D1 Time Travel bookmark is available; production restore was not run.
- Browser Rendering recheck returned HTTP 200 for `/`; subsequent requests were rate-limited (429). Existing route smoke and screenshot artifacts are retained; the complete v65 route/screenshot refresh remains partial.
- No production Worker deployment, D1 mutation/migration, user provisioning, balance/ledger/round/settlement change, or secret write occurred.


---

# QA and Release Baseline

## Source scripts

From current `package.json`:
- `npm run source:pack`
- `npm run check`: Node syntax check of `src/index.js` and `src/ui.js`.
- `npm test`: `node --test tests/*.test.mjs`.
- `npm run deploy`: `wrangler deploy`.
- `npm run db:local` and `npm run db:remote`: migration apply commands.

No separate lint, typecheck or production build command appears in `package.json`. The production artifact is packed from canonical source modules in CI before validation.

## CI workflow

`.github/workflows/deploy.yml`:
1. Checkout.
2. Setup Node.js 22.
3. Pack source modules.
4. Install dependencies.
5. Run `npm run check && npm test`.
6. Deployment job only runs for push/manual dispatch to `main`, after validation, and only deploys if a supported Cloudflare API token secret is present.
7. PR events execute validation but do not meet the production deploy condition.

Latest main run evidence at baseline:
- Run #319, id `48618574693`.
- Branch `main`, SHA `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`.
- Conclusion `success`.
- Run URL: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48618574693

## Existing test areas

Current test directory includes:
- Public/auth regression: `public-landing-regression.test.mjs`, `auth-runtime.test.mjs`, `auth-registration-regression.test.mjs`, `control-login-flow.test.mjs`.
- Role/account controls: `role-isolation.test.mjs`, `owner-scope.test.mjs`, `admin-owner-controls.test.mjs`.
- Member Koin UI: `member-koin-ui.test.mjs`, `user-navigation.test.mjs`, `user-pages-regression.test.mjs`, `stage1-visual-first.test.mjs`.
- Legacy operations: deposit, Dipay callback, settlement, trade market, idempotency, notification and MOU workflow tests.
- CSS hygiene: `css-cascade-dedup.test.mjs`, `css-empty-rule-hygiene.test.mjs`.

Test names are coverage indicators only. Full assertion-to-requirement matrix and percentages are BELUM DIKETAHUI in this baseline.

## Live smoke and visual QA

- Production public URL browser smoke: BELUM DIKETAHUI (current browser open attempt returned internal inspection error).
- Member/Admin/Owner authenticated screenshot matrix at 360, 390, 430 CSS px and desktop: BELUM DIKETAHUI.
- Viewport/device pixel ratio/browser versions: BELUM DIKETAHUI.
- Current run did not execute local npm tests; latest main CI run #319 is successful. Do not reinterpret CI success as visual QA.
- No screenshot evidence or SHA-256 of actual production captures is available.

## Backup/restore and rollback

- 22 D1 migrations are applied.
- D1 backup/restore capability, last backup timestamp, retention and tested restore drill: BELUM DIKETAHUI.
- Cloudflare Worker active version and deployment ID are recorded in GATE0_BASELINE.md. Previous-version rollback action is not tested in this audit; operational rollback drill is BELUM DIKETAHUI.
- Do not run a restore/rollback as part of Gate 0 unless a verified incident procedure requires it and owner approves.

## Secret names

Source references include `BINER_BOOTSTRAP_KEY`, Google OAuth configuration names, Dipay provider configuration names and deployment token alternatives in GitHub Actions. Presence/status of each secret should be inspected as a name-only configuration check. Secret values must never be fetched or written into reports. Owner bootstrap key status remains BELUM DIKETAHUI.

## Current release and execution refresh — 2026-12-11T03:32:41.735+07:00

- GitHub Actions latest main run rechecked: Biner CI run #319, ID 48618574693, commit db34a2608b48de7ac52a9d8d8c442a1dfd12feb1, conclusion success; https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48618574693.
- Main still points to the same SHA as the successful run. The currently active Cloudflare Worker remains version 921bb7a3-0e26-43e5-8f6b-85911d1364c7 at 100% traffic; this audit did not deploy.
- No local npm run check or npm test was executed in this run because a checked-out project working tree and installed Node dependencies were not available in the execution workspace. The CI success is evidence for the main commit, not a fresh local test run or live visual QA.
- Live HTTP smoke remains blocked by runtime DNS resolution; all route status/screenshot evidence remains BELUM DIKETAHUI. D1 restore drill and Worker rollback drill remain BELUM DIKETAHUI.
- Current Worker secret names were inspected without values and are recorded in AUTH_ISOLATION_AUDIT.md.

## Workflow branch-scope verification — 2026-12-11

The current `.github/workflows/deploy.yml` on main was inspected.
- Validation job runs for pushes to main and pull requests targeting main. It performs `npm run source:pack`, dependency installation, `npm run check`, and `npm test`.
- Production deployment job runs only when the event is push or workflow_dispatch AND `github.ref == refs/heads/main`. It deploys the existing Worker `biner` when a supported Cloudflare token variable is present.
- Therefore, direct commits to `audit/gate0-v11` do not satisfy the production deployment job condition. A future pull request can run validation, but production deploy remains scoped to main push/dispatch.
- Latest existing main run #319 (commit `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`) completed both validation and existing Worker deployment successfully. Validation steps include source pack, install, `npm run check && npm test`; all succeeded. This is CI evidence for main, not evidence of public page browser smoke or D1 restore/Worker rollback drills.
- Package scripts do not define a separate `build`, `lint`, or `typecheck` command. `check` is Node syntax validation of `src/index.js` and `src/ui.js`; tests are `node --test tests/*.test.mjs`.
- No audit branch commit was merged into main or deployed in this run.


## Verified CI job and backup API capability — 2026-12-11T04:23:36+07:00

GitHub Actions run #319 (`48618574693`) was re-read for main SHA `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`:

- Validation job: `success`; the workflow step `npm run check && npm test` completed successfully.
- Test log summary: **370 tests, 370 pass, 0 fail**.
- Existing Worker deployment job: `success`; Cloudflare architecture still reports active version `921bb7a3-0e26-43e5-8f6b-85911d1364c7` at 100% traffic.
- This is CI evidence for the main commit, not a fresh test run on the audit branch or visual/member production smoke evidence.

Cloudflare API specification exposes a D1 SQL export endpoint and a D1 time-travel restore endpoint. Their existence establishes API capability only. Scheduled backup configuration, retention, last successful backup, restore-point availability, operational permissions, and a tested restore drill remain **BELUM DIKETAHUI**. No export or restore endpoint was invoked. Worker rollback procedure and rollback drill also remain **BELUM DIKETAHUI**.


## Test assertion scope review — 2026-12-11T04:24:20+07:00

The successful 370-test main CI run includes the existing Member and role-related test files, but their inspected assertions are primarily source/UI assertions or single-user mock-D1 runtime tests:

- `member-koin-ui.test.mjs` verifies the nine Member view functions, absence of legacy money/trading/sample-balance UI, local Arena preview with disabled round-start action, and UI-only controls.
- `user-navigation.test.mjs` verifies exactly four primary tabs, secondary-page back navigation, and removal of legacy money destinations from the Member drawer.
- `role-isolation.test.mjs` verifies cross-portal cookie rejection and unauthenticated rejection using a mock DB.
- `user-runtime.test.mjs` exercises one synthetic User with mock D1; it does not perform A/B account substitution.
- `owner-scope.test.mjs` and `admin-owner-controls.test.mjs` assert source markers/role UI and are not exhaustive live authorization tests.

Therefore 370/370 passing is useful regression evidence for the current main source, but does not close authenticated A/B resource-ID tampering, every protected route's ownership matrix, or production browser QA. Per-artboard test coverage percentages remain BELUM DIKETAHUI.


## Cross-account coverage correction and source assertions — 2026-12-11T05:23:22+07:00

The existing 370/370 main CI result includes tests/notifications-runtime.test.mjs. That file does contain one authenticated-session-to-other-account resource-ID isolation test in a mock D1: User A cannot read/mark User B's notification, and mark-all does not change B's record. The earlier test coverage summary that implied no A/B resource test of any kind was too broad.

Coverage status after full review of the relevant runtime suites:
- Notifications: PARTIAL/PASS in mock runtime for list, single-ID mutation, foreign ID 404 and mark-all isolation.
- Wallet/balance, transaction ledger, positions/rounds, profile, statistics, Koin history, and other per-resource ID tampering: no equivalent A/B matrix evidenced.
- Wrong-role portal cookies and unauthenticated access are covered separately by role-isolation tests; these are not cross-account ownership tests.
- No live production account test was performed.

Nine read-only source assertions against current main passed (9/9), including confirmation of session-derived identity, Owner bootstrap route mismatch, same-origin-only API transport, absence of Koin endpoints and package script inventory. These are static assertions, not a Node test run.

A fresh local clone/test run could not be started because the execution container could not resolve github.com. Latest main CI #319 remains the available suite evidence (370/370 passed); no new audit-branch test execution is claimed. Public browser smoke, screenshots, D1 restore drill and Worker rollback drill remain BELUM DIKETAHUI.


## QA refresh — 2026-12-11T06:24:41+07:00

- Latest main workflow remains Biner CI #319, run ID 48618574693, SHA db34a2608b48de7ac52a9d8d8c442a1dfd12feb1, completed success. Its recorded test summary is 370 passed, 0 failed.
- Fourteen fresh static source assertions passed 14/14; these do not replace npm run check or npm test.
- No fresh local npm command was executed because no checked-out working tree/dependency installation exists in this runtime. No local test pass is claimed.
- No separate build/lint/typecheck script exists in package.json.
- Production public HTTP/screenshots, authenticated A/B coverage beyond notifications, D1 restore drill, and Worker rollback drill remain BELUM DIKETAHUI.
- No audit-branch commit was merged or deployed; CI #319 is evidence for main only.


## Additional Gate 0 QA evidence — 2026-12-11T07:28:58+07:00

Existing [PR #31](https://github.com/aryaandrayugabali01-hue/bin/pull/31) adds a CI-only local D1 migration validation step:
- Workflow step: `npm run db:local`.
- Package command: `wrangler d1 migrations apply biner-db --local`.
- GitHub Actions run #343 (run ID `48679277242`) on commit `5639bd278ec093d806cb0e0142267f6e1bcf39da` completed successfully. Its validation job completed source pack, dependency install, local D1 migration application, `npm run check && npm test`; the production deployment job was skipped because this was a pull request.
- This demonstrates the existing 22-migration chain can apply to a fresh isolated local D1 in CI. It does not exercise production D1, prove restore capability, or validate any future Koin migration.
- PR #31 remains open and unmerged. No production deployment resulted from this CI run.

The same PR adds public route baseline tests and capture metadata. The capture README lists six production screenshots (home at 360/390/430 and desktop 1440; privacy and terms at 390) plus three unauthenticated login-entry screenshots at 390. Git blob IDs are recorded; byte-level SHA-256 values remain BELUM DIKETAHUI. The route smoke tests run against in-process Worker fixtures, not the live production hostname.

A synthetic A/B account ownership test was added to the PR branch in commit `f816407d5aa7e409ada6da66404fb8c9f8d0a765`. GitHub Actions check run `149636512875` was in progress at this refresh; no pass/fail claim is made for that commit yet.

The latest main CI remains run #319 on `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`, successful with 370/370 tests. Main CI has not yet incorporated the PR #31 workflow or new A/B test. Public live HTTP, image SHA-256, complete account A/B coverage, D1 restore, and Worker rollback remain open.


## A/B test run correction — 2026-12-11T07:28:58+07:00

- PR #31 CI run #344 (run ID `48682445081`) completed with 383 passed / 1 failed out of 384.
- Local D1 migration step passed before the regression suite.
- The only failure was in the newly added test expectation for `/api/transactions`: this endpoint merges position-derived rows with ledger rows. The actual same-user output included both `position-a` and `ledger-a`; this was a fixture assertion mismatch, not a demonstrated cross-account leak.
- The wallet, positions, profile and MOU A/B tests passed in that run.
- The assertion was fixed in commit `e75a44d44501e1c1415d052e1bdb2ad1562039c3`. A subsequent CI run for that exact commit is not yet visible, so the corrected suite remains pending.
- The run #344 production deploy job was skipped. No Worker/D1 production change occurred.


## Corrected A/B suite — PASS, 2026-12-11T07:35:11+07:00

The corrected PR #31 head `613ca5366a4eaa36de8d3dd0fd38f68816775f80` completed GitHub Actions run #346 successfully:
- Validation job `149637537567`: SUCCESS.
- `npm run db:local`: SUCCESS against isolated local D1.
- `npm run check && npm test`: SUCCESS; 384 tests passed, 0 failed.
- Production deploy job `149637798286`: SKIPPED (pull request).
- No production Worker or D1 change.

The previous #344 assertion-only failure was corrected; #346 is the authoritative passing result for the current QA PR head at this time. This does not replace production live HTTP, screenshot SHA-256, D1 restore, or Worker rollback evidence.


## Final CI confirmation and branch integrity — 2026-12-11T07:36:50+07:00

- PR #31 current QA head: `87b72218a2654d74e298b1b9e8b5fb5b3573c6c5`.
- GitHub Actions run #347: SUCCESS; validation job `149638498937`; `npm run db:local` passed on isolated local D1; `npm run check && npm test` passed 384/384; production deployment job `149638798625` was SKIPPED.
- The technical design document was explicitly downgraded to a draft proposal and now marks unit scale, provisioning grant, outcome timing, stale PROCESSING threshold, Cron cadence, schema names, API names and Owner grants as unapproved/unknown until reconciled with the authoritative ZIP.
- Audit branch head: `c04e15fe0b176d9494287ad5032c03d9eceb631d`. A tree comparison against current `main` confirms the audit branch changes only the 12 `docs/gate0/*.md` deliverables; no source, tests, workflow, public/auth or application assets are changed on that branch.
- Current `main` remains `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`. Production Worker deployment/version/traffic and D1 were not changed.
- Gate 0 remains **NO-GO**. Passing QA fixtures and local migration validation do not create missing production Koin schema/API/outcome, do not prove live public HTTP/SHA-256, and do not replace backup/restore or rollback drills.


## Screenshot hash completion — 2026-12-11T07:36:50+07:00

Cryptographic SHA-256 has been calculated for all six public captures and all three unauthenticated login-entry captures stored in PR #31. Exact file sizes match the capture README; the values are recorded in `PUBLIC_BASELINE.md`. This closes the screenshot-file SHA-256 requirement for those nine images. It does not close live external HTTP response capture, desktop legal-page screenshots, or full public route/asset coverage.


## D1 Time Travel and Worker rollback inventory — 2026-12-11T07:39:18+07:00

**D1**
- Production database metadata: `version=production`, created `2026-12-08T16:39:40.339Z`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Read-only Time Travel bookmark lookup succeeded for the current state: `00000170-00000000-0000513e-719c9a54a3fd0f115d5ac66e4a76cfef`.
- Read-only historical bookmark lookup succeeded for `2026-12-10T23:00:00Z`: `00000130-00000006-0000513d-c03baa30539221e9744a635fab929e61`.
- Historical lookups before database creation returned Cloudflare API error 7500; this does not establish retention duration. Database creation date is 8 December, so older timestamps precede the database.
- Cloudflare's official D1 Time Travel documentation states Time Travel is always on, with a retention window of 7 days on Workers Free and 30 days on Workers Paid. The account plan/actual configured retention was not established here. See [Time Travel and backups](https://developers.cloudflare.com/d1/reference/time-travel/) and [Get D1 database bookmark API](https://developers.cloudflare.com/api/d1/time-travel/methods/get-bookmark/).
- The restore API is documented and available, but restore is destructive. No production restore or export was run. A restore drill remains **NOT TESTED**. See [Restore D1 Database API](https://developers.cloudflare.com/api/d1/time-travel/methods/restore/).

**Worker**
- Cloudflare reports 64 existing versions for Worker `biner`; current version 64 is 100% deployed.
- Previous deployment record exists for version 63 (deployment `e40de573-1cc8-4da0-931d-8e71c96ea512`).
- This establishes version history and a previous deployment candidate, not a proven rollback procedure. No production rollback was executed; rollback drill remains **NOT TESTED**.

## Final Gate 0 CI and additional public transport probe — 2026-12-11T08:31:36+07:00

- PR #31 remains OPEN / UNMERGED; current QA head is `f01c7bf2e6a7cfff0c2a8165ad7e0d99eb25f4e4`.
- Last completed CI run #347: SUCCESS on prior head `87b72218a2654d74e298b1b9e8b5fb5b3573c6c5`; validation job passed, `npm run db:local` passed on isolated D1, `npm run check && npm test` passed 384/384, production deploy job SKIPPED.
- The current PR workflow adds a separate read-only `public-http-smoke` job for approved public/auth GET routes. It records status/redirect/content-type/remote-IP data as an artifact. A new run for the current head had not yet appeared at report time; outcome is PENDING / BELUM DIKETAHUI.
- The job does not call POST/PUT/PATCH/DELETE routes and does not write application data. The existing deploy job condition still requires push or workflow_dispatch on `refs/heads/main`; a pull_request run does not deploy Worker.
- The local audit runtime still cannot resolve the custom domain or workers.dev hostname. No local HTTP result is claimed.
- D1 Time Travel bookmark capability and prior Worker version inventory remain documented; restore and rollback drills are still NOT TESTED.

## Public HTTP probe CI result — 2026-12-11T08:34:53+07:00

PR #31 current head `f01c7bf2e6a7cfff0c2a8165ad7e0d99eb25f4e4` completed GitHub Actions run #348 successfully:
- Run URL: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48691295616
- `public-http-smoke` job `149667075680`: SUCCESS.
- `validate` job `149667075866`: SUCCESS; local D1 migrations passed; `npm run check && npm test` passed 384/384.
- `deploy-production` job `149667291973`: SKIPPED.
- Artifact `biner-public-http-smoke-48691295616`, ID `16477380422`, contains all 15 route results. Every route returned curl exit 0 and HTTP 200; favicon had one redirect to the WebP asset.
- This is a GET-only production transport check. It does not exercise authenticated sessions or mutate application data.


## Owner bootstrap fix CI result — 2026-12-11T09:31+07:00

- PR #32 validation run #353 completed SUCCESS: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48698684406
- Validation job succeeded, including source packing and the `npm run check && npm test` step. The production Worker deploy job was SKIPPED.
- This confirms the Owner bootstrap runtime regression suite passes on the PR branch. No test count is claimed here because the run summary exposed the job conclusion but not the test output line count.
- PR #32 remains draft/open/unmerged. No code has reached `main` or production.
- Production Owner/bootstrap binding names and secret configuration remain unverified; no secret values were read or changed. Gate 0 remains NO-GO.


## PR #32 CI and atomic bootstrap validation — 2026-12-11 10:27 WIB

- PR: [#32](https://github.com/aryaandrayugabali01-hue/bin/pull/32), branch `fix/gate0-owner-bootstrap-session`, latest head `b67e0e40551e8824e398fcb1c48760fd35c3dbc2`; draft/open, not merged.
- CI run [#48706220882](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48706220882) failed at test #24, `owner bootstrap audit stores request context`, because the source assertion expected the previous helper call. The implementation now writes audit metadata within the D1 atomic batch; `tests/audit-context.test.mjs` was updated to assert the request-context serialization and atomic audit SQL.
- Latest CI run [#48706344813](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48706344813) is in progress; no green result is claimed yet. Production deployment job is not eligible for this pull-request event and remains skipped.
- A local in-memory SQLite harness validated the exact batch statement sequence for fresh bootstrap, recovery of a guard reserved for the same Member, conflict with another owner's guard, and atomic rollback when audit/session inserts fail. This is not a D1 local or production test.
- Existing active Worker version and production D1 remain unchanged. No production secrets, users, sessions, roles, schema, balances or ledger were changed.

## PR #32 successful CI verification — 2026-12-11T10:27+07:00

- Latest PR head: `b67e0e40551e8824e398fcb1c48760fd35c3dbc2`.
- [GitHub Actions run #48706344813](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48706344813): validate job **SUCCESS**; `npm run check` passed; `npm test` summary **377 passed, 0 failed**; duration approximately 2.05 seconds for the test suite.
- Existing Worker production deploy job: **SKIPPED** (pull-request event). PR #32 remains draft/open and not merged. This is QA evidence for the candidate branch only; no production Worker/D1/secret/account state changed.

## Latest CI and branch-scope recheck — 2026-12-11T11:29:29+07:00

- PR #32 prior head b67e0e40551e8824e398fcb1c48760fd35c3dbc2: run #48706344813 SUCCESS; npm run check && npm test; 377/377 tests passed; Worker production deployment job SKIPPED.
- PR #32 new head c81de4bcbf59665c87920cb4b18c1994b7263b39 adds tests/gate0-extended-ownership.test.mjs. No Actions run was visible immediately after commit creation; result remains PENDING, not PASS.
- PR #31 current head 9f3606a67f6ce8c7af934a3b3450eefb63df47a0; run #48713495833 was IN_PROGRESS at this report. PR #31 remains open/unmerged.
- PR #31 compare against main is 48 commits ahead / 0 behind. Its file set includes migrations/0023_koin_engine.sql, Koin provisioning source changes, src/ui.js changes, package/source-packing changes and QA artifacts. This is a functional Koin candidate branch, not an isolated Gate 0 audit branch. No migration was applied and no production deployment occurred. Keep PR #31 unmerged and non-production until Gate 0 GO.
- Main package.json provides check, test, db:local, db:remote, deploy and source-pack scripts; there are no separate lint, build or typecheck scripts. Main CI workflow deploys only for push/workflow_dispatch on main; PR jobs skip production deployment.
- Prior PR #31 run #348 completed the GET-only public HTTP smoke: all 15 probed routes returned HTTP 200, while the production deploy job was SKIPPED. That transport evidence does not prove API payload/auth semantics or full public route/asset/browser coverage.
- D1 restore and Worker rollback drills remain NOT TESTED. Production restore/rollback operations were not attempted.


## CI completion — 2026-12-11T11:31:07+07:00

- PR #32 head c81de4bcbf59665c87920cb4b18c1994b7263b39: [run #48713513169](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48713513169) SUCCESS. npm run check and npm test passed **379/379**, 0 failures. Production Worker deployment job SKIPPED.
- PR #32 compare against main is 7 commits ahead / 0 behind. Changed files are src/index.js, tests/audit-context.test.mjs, tests/owner-bootstrap-runtime.test.mjs and tests/gate0-extended-ownership.test.mjs only. This is an isolated Owner-bootstrap/auth regression candidate plus QA tests; it is not merged or deployed.
- PR #31 current head is 81f0b2817b06e65c951cbd7496e6364c9459ef5f. Latest run #48713586013 failed validation: 378 tests, 369 passed, 9 failed. The local D1 migration step passed; public HTTP GET smoke job passed; production deployment job SKIPPED. Failures include missing compressed source snapshots, registration fake-D1 expectations, local setup documentation assertions, market-feed independence, User refresh assertions and missing legacy User API markers. This branch also contains the unmerged 0023 Koin migration and Koin source/UI/package changes, so it remains outside Gate 0 and must not be merged/deployed.


## Recovery capability metadata — 2026-12-11T11:32:03+07:00

Read-only Cloudflare D1 Time Travel bookmark requests succeeded:
- Current D1 bookmark: 0000018c-00000000-0000513e-206bb04b24bb628efd2ad723d04d305a.
- Nearest bookmark at/before 2026-12-10T23:00:00Z: 00000130-00000006-0000513d-c03baa30539221e9744a635fab929e61.

Read-only Worker version inspection confirms previous version 63 (b8707b65-e8ee-405e-8ebd-bbd156706029, created 2026-12-10T18:30:08.132392Z) remains listed, with the same DB/Admin/Google binding names as active version 64. This establishes that a previous version and D1 Time Travel bookmarks are discoverable. It does NOT establish a verified restore or rollback procedure. The Time Travel restore endpoint is a POST operation and was not invoked; no production database restore, Worker rollback or traffic change was attempted. Operational restore/rollback drills remain NOT TESTED.


## Local D1 migration and restore acceptance — 2026-12-11T11:36:13+07:00

PR #32 current head 415d8ac7c6d5d0add993fdc19d2d942e67b1ec19 passed [run #48714344758](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48714344758):
- npm run db:local applied all 22 existing migrations to the isolated Wrangler local D1 database; CLI listed migrations 0001 through 0022 and completed successfully.
- npx wrangler d1 export biner-db --local exported the local database. The workflow restored the SQL dump into a separate in-memory SQLite database, asserted 19 required tables including d1_migrations, confirmed 22 migration rows and 0 foreign-key violations.
- npm run check && npm test passed 384/384, 0 failed.
- Production Worker deployment job was SKIPPED. The workflow used --local for migration/export and the restore target was in-memory SQLite; production D1 was not accessed for writes.

This verifies the local export/restore path, not a Cloudflare production Time Travel restore. D1 current/historical bookmarks were separately read by GET only. The production restore POST remains untested.

## Worker rollback procedure (documented, not executed)

The previous Worker version 63 is b8707b65-e8ee-405e-8ebd-bbd156706029. A rollback command candidate is:

    npx wrangler rollback b8707b65-e8ee-405e-8ebd-bbd156706029 --name biner

Cloudflare documents that rollback creates a new deployment with the selected version at 100% traffic and does not roll back D1/storage state. Before any future release rollback, compare old Worker code against the current D1 schema/data and confirm static assets/API compatibility. All 22 production migrations, including 0022, were applied before version 63 was created, but data compatibility has not been tested. No rollback command was run. References: Cloudflare D1 export/import docs https://developers.cloudflare.com/d1/best-practices/import-export-data/ and Worker rollback docs https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/.


## Final live-state verification — 2026-12-11T11:37:42+07:00

After PR #32 run #48714344758 completed, a fresh read-only check confirmed:
- Main SHA remains db34a2608b48de7ac52a9d8d8c442a1dfd12feb1.
- Active Worker deployment remains 37de8b00-b381-4313-b99f-d1671c47bffd, version 64 921bb7a3-0e26-43e5-8f6b-85911d1364c7 at 100%.
- Production D1 remains at 22 migrations, 4 users, 18 legacy wallet rows, 0 ledger rows and 0 owner_guard rows; rows_written=0, changes=0, changed_db=false, size_after=319488.
- PR #32 is still draft/open/unmerged at 415d8ac7c6d5d0add993fdc19d2d942e67b1ec19. Its 10-commit diff against main touches only deploy workflow, Owner bootstrap backend source and tests; no public page, UI, migration or D1 production file.
- PR #31 remains open/unmerged at 81f0b2817b06e65c951cbd7496e6364c9459ef5f and contains the pre-Gate-0 Koin implementation/migration candidate.

No production Worker, D1 schema/data, users, sessions, wallets, ledger, rounds or settlements changed.


## QA follow-up — 2026-12-11T05:36:04.707Z (2026-12-11 12:36:04 Asia/Jakarta)

- Main SHA `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`, main CI run `48618574693`: SUCCESS.
- PR #32 head `b24873b8e9f7fe01bd38d30684c1d49a8e33df07` includes `tests/gate0-member-owner-isolation.test.mjs`. Local Node syntax check passed. No GitHub Actions run was found for this new head at this timestamp; runtime test result remains BELUM DIKETAHUI. Previous run `48714344758` (384/384) belongs to prior head `415d8ac7c6d5d0add993fdc19d2d942e67b1ec19` only.
- PR #34 runs `48712910123` / `48712910118` and PR #35 run `48716694429` concluded FAILURE. These branches include functional Koin changes and remain unmerged; no migration or production deploy occurred.


## PR #32 Member ownership CI — 2026-12-11T05:37:01.795Z (2026-12-11 12:37:01 Asia/Jakarta)

- Head: `b24873b8e9f7fe01bd38d30684c1d49a8e33df07`.
- Run [#48721532940](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48721532940): overall SUCCESS; `validate` job SUCCESS; production Worker deployment SKIPPED.
- Passed steps: canonical source pack, dependency install, isolated local D1 migration apply, local D1 export/isolated SQLite restore, `npm run check && npm test` step.
- This run includes `tests/gate0-member-owner-isolation.test.mjs`; synthetic A/B ownership and wrong-owner resource-ID tests are CI-verified. Exact test count unavailable because the log download endpoint returned 404; no count is asserted.
- PR #32 remains draft/open/unmerged. No production source, Worker, D1 or account data changed.


## Production recovery capability recheck — 2026-12-11T05:41:32.150Z (2026-12-11 12:41:32 Asia/Jakarta)

- D1 current Time Travel bookmark endpoint returned a bookmark successfully for `biner-db`; the documented restore operation accepts either a bookmark or timestamp. This proves a current bookmark and API capability exist, not that a restore has been exercised. No restore POST was issued.
- Worker `biner` active deployment `37de8b00-b381-4313-b99f-d1671c47bffd` routes 100% traffic to version 64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7`. Previous version 63 `b8707b65-e8ee-405e-8ebd-bbd156706029` exists and its metadata/bindings were read. Cloudflare deployment API supports a new 100% deployment pointing to an existing version. No rollback deployment was issued.
- Existing GitHub workflow `.github/workflows/deploy.yml` validates push/PR; production deploy job runs only on push or workflow_dispatch to `main` and deploys existing Worker `biner`. PR validation job skips deployment. Secret names are referenced only; no secret values read.
- D1 restore and Worker rollback are capability-evidenced but operational restore/rollback drills remain NOT TESTED. A safe QA restore rehearsal and rollback runbook review remain open before release.


## Public baseline source/test coverage — 2026-12-11T05:44:04.000Z (2026-12-11 12:44:04 Asia/Jakarta)

`tests/public-landing-regression.test.mjs` contains 13 source-level checks for public landing structure, dedicated artwork, live market ticker binding, login/register CTA routes, responsive scope, shared header/footer, legal no-store and Run Block/footer content. It is not a live HTTP smoke test. PR #32 CI run `48721532940` passed the regression test step. Current live Browser Rendering checks returned `/`, `/privacy`, `/terms`, `/admin`, `/owner` HTTP 200; synthetic `/mou/:uuid` 404 is expected with zero production MOU rows. Static asset and manifest/favicon HTTP status checks remain open.
Recovery note: current `system_control.is_paused=0` by SELECT-only query. No production write.


## Koin UI regression coverage — 2026-12-11T05:46:54.133Z (2026-12-11 12:46:54 Asia/Jakarta)

`tests/member-koin-ui.test.mjs` has 10 source-level tests. They pass in PR #32 CI run `48721532940` and assert the nine Koin view functions, exact four-tab mapping, non-cash copy, absence of Rp/IDR/DATA CONTOH and API calls within Koin views, disabled local preview, profile disabled controls, responsive CSS breakpoints, notification filters and logout confirmation. They do not test the 14 derived states end-to-end, server API, market data, or Admin Winrate backend. States 14/15 active/16 result/17–19 details are not implemented; 20 is legacy account settings; 23 has no rendered Top Up control (inert). Admin Winrate 24–26 remain local prototype only.


## Latest PR #32 ownership CI — 2026-12-11T05:48:56.627Z (2026-12-11 12:48:56 Asia/Jakarta)

- Head `c371bce8a1eaa576608c4967524c94bc30dba14f`; run [#48723360803](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48723360803): SUCCESS.
- `validate` job passed: source pack, dependency install, local D1 migration apply, local D1 export/isolated SQLite restore, `npm run check && npm test` regression step. Production deploy job SKIPPED.
- The new query-tampering test verifies Member A cannot retrieve Member B wallet/notification/MOU/position records by supplying foreign `user_id`; previous resource-ID and profile-body tampering tests also pass in the same run.
- Exact total test count was not available from log retrieval; no count claimed. PR #32 remains draft/open/unmerged.


## Available npm validation scripts — 2026-12-11T05:51:18.681Z (2026-12-11 12:51:18 Asia/Jakarta)

`package.json` current main exposes only `source:pack`, `source:restore`, `dev`, `deploy`, `db:local`, `db:remote`, `test` and `check`. There is no `build`, `lint` or `typecheck` script. CI #48723360803 passed `npm run check && npm test` after source packing and local D1 migration/export/restore. Production deploy job was SKIPPED. Do not claim build/lint/typecheck was run; those scripts do not exist in current package manifest.


## Fresh QA and public smoke evidence — 2026-12-11T12:56:50+07:00 (Asia/Jakarta; run start)

- PR #32 head `c371bce8a1eaa576608c4967524c94bc30dba14f`, CI [#48723360803](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48723360803): **388/388 tests passed**. Source packing, dependency installation, isolated local D1 migration, local D1 export/SQLite restore and `npm run check && npm test` passed. Production deploy job was SKIPPED. PR #32 remains draft/open/unmerged.
- PR #31 head `81f0b2817b06e65c951cbd7496e6364c9459ef5f`, run #48713586013: separate read-only public HTTP smoke job passed and uploaded `biner-public-http-smoke-48713586013.zip`; 16 GET routes returned final HTTP 200. Its validation job failed with 369/378 tests passing and 9 failing, including compressed-source snapshot missing, registration expectation drift, local setup docs, refresh source-block expectations and User API path assertions. Production deployment was SKIPPED. Use only the GET artifact and screenshot files as baseline evidence; do not treat PR #31 as accepted code.
- PRs #33, #34 and #35 are open/unmerged Koin implementation branches. Their Koin migration/backend/UI diffs are not active production evidence and are not merged to main.
- Production Worker remains version 64 at 100%; D1 remains at 22 migrations. No production rollback/restore drill was performed. Local isolated restore passed; production restore/retention and Worker rollback rehearsal remain BELUM DIKETAHUI.
- `package.json` on main exposes `source:pack`, `source:restore`, `dev`, `deploy`, `db:local`, `db:remote`, `test`, `check`; no separate `build`, `lint` or `typecheck` script exists.

## Production static-asset probe — PR #32 — 2026-12-11T12:56:50+07:00 (Asia/Jakarta; run start)

Added tests-only file `tests/gate0-public-assets-http.test.mjs` to PR #32 head `c2bf618aa51622722ba7128e2c3fd91876774e78`. GitHub Actions run [#48725845900](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48725845900) completed SUCCESS: **389/389 tests passed, 0 failed**. The new read-only test verified all 22 current main embedded asset paths returned HTTP 200, the expected `image/webp` or `image/svg+xml` content type, and a non-empty body. It runs only on GitHub Actions and sends GET requests only. Existing local D1 migration/export/isolated restore steps also passed; production deployment was skipped. PR #32 remains draft/open/unmerged.

## MOU route browser probe and CI recovery — 2026-12-11T06:13:17Z (13:13:17 Asia/Jakarta)

PR #32 head `458c726059095b523745279bcfef07dabcc4cd36` removes the Node-based MOU probe that received a Cloudflare 403 browser-check challenge. The subsequent GitHub Actions run [#48726702692](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48726702692) completed SUCCESS: **389/389 tests passed, 0 failed**; local D1 migration and isolated export/restore passed; production deployment was SKIPPED. The 22-asset production GET test remains in the branch and passed. The MOU negative path was verified separately using Cloudflare Browser Rendering, which reached the Worker and returned 404 `MOU_NOT_FOUND`.

## CORS preflight QA result — 2026-12-11T06:20:35Z (13:20:35 Asia/Jakarta)

PR #32 read-only CORS probe was executed in GitHub Actions run [#48727386207](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48727386207), attempt 2. Suite: **390/390 passed, 0 failed**; local D1 migration and isolated export/restore passed; production deploy skipped. The `OPTIONS /api/health` request returned 403 with no CORS allow headers (`cf-ray=a682625f8b6bf8be-IAD`). The probe logic was subsequently moved to dedicated `tests/gate0-api-cors-preflight.test.mjs` on PR #32 head `ff6ab132f5a6ee1d8a8bb9f326c7a08e0e72d08d`; the equivalent logic was executed in the successful run.

## Latest PR #32 validation rerun — 2026-12-11T13:25:39.485+07:00

PR #32 (`fix/gate0-owner-bootstrap-session`) remains draft/open/unmerged at head `ff6ab132f5a6ee1d8a8bb9f326c7a08e0e72d08d`. Its initially cancelled validation job was explicitly rerun. GitHub Actions run [#48727403292](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48727403292), attempt 2, completed SUCCESS:
- Source packing and dependency installation passed.
- Existing migrations applied to an isolated local D1 passed.
- Local D1 export restored into isolated in-memory SQLite passed: 19 tables, 22 migrations, 0 foreign-key violations.
- `npm run check && npm test) passed: **390 tests, 390 passed, 0 failed, 0 skipped**.
- Production deployment job was SKIPPED because this is a pull-request event.

This is CI evidence for the non-production Owner bootstrap/ownership/CORS/public-asset test branch, not a production release or proof of a production Owner account. PR #32 remains unmerged. Current main CI remains run #319 SUCCESS on `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`.

The available scripts remain `source:pack`, `source:restore`, `dev`, `deploy`, `db:local`, `db:remote`, `test` and `check`; no separate `build`, `lint` or `typecheck` script exists. Production D1 restore and Worker rollback drills remain **BELUM DIKETAHUI / NOT TESTED**; the successful local isolated restore does not close those production recovery requirements.


## Current PR/production identity and release-boundary refresh — 2026-12-11T13:56:17+07:00

- Main remains `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; production Worker remains v64 at 100% traffic; current D1 binding/UUID unchanged.
- PR #32 remains draft/open/unmerged at `ff6ab132f5a6ee1d8a8bb9f326c7a08e0e72d08d`.
- GitHub Actions [run #48727403292](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48727403292): source pack, dependency install, local migration apply, export/isolated SQLite restore, `npm run check` and `npm test` all succeeded; 390/390 tests passed; production deploy was SKIPPED.
- Local restore result: 19 app/migration tables, 22 applied migration records, 0 foreign-key violations. This is not a production restore drill.
- Existing previous Worker version 63 remains identifiable; rollback was not executed. D1 Time Travel API capability exists but restore/rollback operation was not run.
- No separate `build`, `lint`, or `typecheck` scripts exist in current `package.json`; available project checks are `npm run check` and `npm test`.
- No production changes or secret-value reads occurred.


## Additional recovery capability evidence — 2026-12-11T14:05:34+07:00

- D1 Time Travel bookmark GET on the existing production database returned `000001a4-00000000-0000513e-55a68af5939d463ab988dde8d21846a1`.
- Cloudflare API exposes the Time Travel restore endpoint. No restore request was sent. No production data or configuration changed.
- “Time Travel bookmark retrievable” is evidenced; “production restore/rollback successfully rehearsed” remains NOT VERIFIED. Local isolated SQLite restore is not equivalent to this acceptance criterion.
- Worker v64 and previous v63 metadata are available for version identification; no rollback or traffic shift was performed.


## CORS edge diagnostic status — 2026-12-11T14:08:40+07:00

- Source confirms no explicit preflight handler and no Access-Control-Allow response headers; all responses receive security headers only.
- Cloudflare Zone has Browser Check enabled, security level medium and challenge TTL 1800 seconds. No custom HTTP request firewall or response-header transform entrypoint is configured in the inspected zone ruleset phases. The sole inspected rate-limit rule is leaked-credential blocking.
- The preflight response 403 is recorded, but Firewall Events data for the zone was unavailable to the connected analytics permission. The exact edge action is therefore NOT VERIFIED; Browser Check is a possible cause only.
- Same-origin Member UI path is the current observed API consumer. No code fix or edge setting change is justified by present evidence; if a cross-origin client is required, allowed origins, methods, headers, credentials and CSRF protections must first be evidenced and regression-tested in QA.


## Latest non-production regression and recovery evidence — 2026-12-11T14:25:56+07:00

GitHub Actions run [#48735024635](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48735024635), PR #32 head `75a876b441066315fc9888851befc3e987bce461`:
- Validation job: SUCCESS.
- Source packing and dependency installation: SUCCESS.
- Existing migrations applied to isolated local D1: SUCCESS.
- Local D1 SQL export restored into isolated SQLite: SUCCESS; 19 tables, 22 migrations, 0 foreign-key violations.
- `npm run check && npm test`: SUCCESS; exact test log summary 390 passed, 0 failed.
- Existing production Worker deploy job: SKIPPED.

The successful isolated export/restore proves the CI's local QA snapshot round-trip for the current legacy schema. It does not prove a production D1 restore drill, restore-point recovery under incident timing, or Worker traffic rollback. Cloudflare Time Travel bookmark/API capability was previously identified; no restore request or traffic shift has been executed.

A fresh attempt to open `https://biner.my.id`, `/terms-of-service`, `/privacy-policy`, `/favicon.svg` and `/manifest.webmanifest` via the available web inspection path returned internal inspection errors. This is an inspection-path failure, not an HTTP status assertion. Persisted browser captures and prior route smoke evidence remain the reference; actual browser executable/build and historical same-route pixel comparison remain BELUM DIKETAHUI.

No local npm test command was run in this execution environment because the repository working tree/dependencies are not mounted here. The PR CI log is the fresh test evidence for this run.


## Current recovery identifiers — 2026-12-11T14:25:56+07:00

- Read-only GET of the existing production D1 Time Travel bookmark succeeded. Current bookmark: `000001a8-00000000-0000513e-88b6f2236a21a3ecf33cc83f6f6f649c`. The Cloudflare API also exposes a restore endpoint, but no restore request was sent.
- Cloudflare identifies active Worker v64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7` and previous v63 `b8707b65-e8ee-405e-8ebd-bbd156706029`. GitHub main run #319 deploy log confirms the v64 ID was produced by deploying main SHA `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`.
- Previous version and Time Travel bookmark are recovery prerequisites only. Worker rollback, traffic shift, production D1 restore and post-restore verification remain NOT TESTED. No production recovery operation was executed.


## Current QA and browser-runtime evidence — 2026-12-11T15:32:13+07:00

- Rechecked PR #32 via GitHub: open, draft, unmerged, mergeable; base `main` at `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; head `fix/gate0-owner-bootstrap-session` at `75a876b441066315fc9888851befc3e987bce461`.
- GitHub Actions run [#48735024635](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48735024635) for PR #32 is completed with conclusion SUCCESS. Its job log records local D1 migration success, isolated SQL export/SQLite restore (19 tables, 22 migrations, 0 FK violations), `npm run check`, and `npm test` with 390 passed and 0 failed. Production deployment was skipped.
- Current main `package.json` exposes `npm run check` and `npm test`; no `build`, `lint`, or `typecheck` script is defined. The current execution environment has no mounted repository working tree, so no local npm command is claimed for this run.
- A temporary Cloudflare Browser Rendering session returned actual browser build `Chrome/152.0.7977.64`, CDP 1.3 and V8 15.2.124.18; the session was closed. Five fresh screenshot captures were persisted on the audit branch as base64 text with decoded JPEG dimensions, byte lengths and SHA-256 in `PUBLIC_BASELINE.md`. Live Browser Rendering checks returned reachability evidence for twelve page/static routes; `/`, `/index.html`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/manifest.webmanifest`, `/admin/login`, `/owner/login`, `/admin`, and `/owner` return HTTP 200; `/favicon.svg` resolves to final HTTP 200 after the source-defined 301 redirect. Read-only CI probe #48713586013 returned 200 for `/api/health`, `/api/config`, and `/api/market`.
- D1 Time Travel bookmark GET capability remains identified. The current bookmark was not used for restore. Worker v63 is still the identified previous version; no traffic shift or rollback was executed.
- The CI local SQLite restore is a non-production test, not a production D1 restore drill. Production D1 restore and Worker rollback rehearsal remain NOT TESTED.

**Safety:** no production Worker deployment, D1 restore, DDL/DML, migration, provisioning, balance/ledger/round/settlement/user/session mutation, or secret-value read occurred.


## Koin candidate PR CI failure audit — 2026-12-11T15:37:07+07:00

Three open PRs now identified; none is merged or deployed:

| PR / run | Branch | Migration result | Source/test result |
|---|---|---|---|
| [#33](https://github.com/aryaandrayugabali01-hue/bin/pull/33) / [run 48701289831](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48701289831) | `codex/biner-koin-backend-winrate` | `0023_koin_core.sql` applied to local D1 | `npm run check` passed; 381/382 tests passed. One Admin navigation assertion failed at `tests/admin-navigation.test.mjs:21`. |
| [#34](https://github.com/aryaandrayugabali01-hue/bin/pull/34) / [run 48712910123](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48712910123) | `feature/koin-engine-admin-winrate-v1.1` | D1-local migration step skipped | Syntax check failed at `src/index.js:917` with invalid regex flags; integration tests skipped. |
| [#35](https://github.com/aryaandrayugabali01-hue/bin/pull/35) / [run 48740916100](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48740916100) | `feature/koin-engine-winrate-v1` | `0023_koin_engine_winrate.sql` applied to local D1 | `npm run check` passed; `npm test` 162 passed / 29 failed. Test imports fail because `src/ui.js:4287` evaluates `globalPolicy` before it is defined. |

The three PRs all target the same main commit and use incompatible definitions for migration 0023. No PR is currently eligible for merge or deployment. The newest PR #35 is draft and still has 29 failing tests. The earlier PR #32 Owner-bootstrap repair remains open/draft with its separate 390/390 successful CI evidence; it does not resolve the Koin PR failures.

No failing candidate CI run triggered production deployment. No production D1 migration or Worker version change occurred.

## Latest QA evidence refresh — 2026-12-11T17:29:07+07:00

- Main current head `1f05f2d08072441ac14f5890cfcab4c39efcd66b` is documentation-only. Worker v65 deployment was created at `2026-12-11T08:55:44.383269Z`; the deployment commit recorded in the prior verified workflow is `e11a6a5e5370b452828a695d638af722f05c9adf` (documentation-only). No deployment was run by this execution.
- Existing production route smoke artifact from Actions run `48713586013`: 16 GET routes returned HTTP 200, one favicon redirect, all curl exit codes 0. Artifact SHA-256 `af3f3e01ee47365be41bb2c040942080d6c9a372000f98e6ea202b9b83ae22e`; extracted text SHA-256 `1e6a2d3a9cfffa1e9c004f56b9da7b3c083ad2d0937a430d27695413bb3276d4`. Capture predates v65, so it is not a fresh v65 smoke result.
- PR #38 Actions run #470 / ID `48757417640`: source packing passed; dependencies installed; isolated local D1 migration including proposed `0023_koin_engine.sql` passed (26 commands); Koin provisioning and immutable-ledger assertion passed; `npm run check` passed because the chained test command executed; `npm test` failed 3 of 388 (385 pass). Failures are the three Koin UI assertions documented in `OUTCOME_ADMIN_AUDIT.md`. Production deploy job was skipped.
- Current scripts remain `npm run check`, `npm test`, `npm run db:local`, `npm run db:remote`; no separate lint/typecheck script exists in `package.json`.
- Worker rollback and production D1 restore drills remain unperformed. Existing local SQLite migration/export/restore evidence from earlier CI is not an operational production restore/rollback drill.


## Run 5 CI and release evidence — 2026-12-11T18:23:30+07:00

- Current main SHA: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- Candidate PR #38 head: `b9575c768666fb94d149fe067396bb511c6ba9da`.
- GitHub Actions run #470: [48757417640](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48757417640), completed FAILURE. Validation job failed; production deploy job was SKIPPED.
- In the candidate workflow, local D1 migrations through 0023 completed successfully; the zero-balance Member provisioning and immutable-ledger guard checks passed. `npm run check` completed sufficiently for the test runner to execute.
- `npm test`: 388 total, 385 passed, 3 failed:
  1. Test 117 incorrectly forbids Winrate text in Arena, although the final README requires Winrate disclosure there.
  2. Test 118 expects obsolete disclosure wording; candidate UI shows effective rate/source but lacks the exact mandatory final disclosure string.
  3. Test 122 expects the confirm action to remain disabled/UI-only, contradicting the final requirement that explicit confirmation sends one create request.
- These failures are not a production regression because PR #38 is unmerged and its deploy job was skipped. The test suite must be reconciled with the authoritative ZIP before the candidate can be accepted; the missing exact disclosure remains a real UI acceptance defect.
- Production remains at 22 migrations through 0022. No production migration was run.
- Fresh public HTTP/screenshot revalidation could not be performed: web reader could not fetch the domain and container DNS could not resolve it. Existing screenshots remain historical evidence only.
- Production Worker rollback and production D1 restore drills remain unperformed. Candidate local migration success is not a production restore/rollback drill.

 
## Run 6 CI and release revalidation — 2026-12-11T19:29:18+07:00

| PR / source | Latest inspected run | Result | Important evidence |
|---|---:|---|---|
| PR #32 Owner bootstrap head `75a876b441066315fc9888851befc3e987bce461` | #426 / `48735024635` | PASS | Local migrations and D1 export/restore succeeded; validation passed; 390/390 tests; production deploy skipped |
| PR #37 Koin candidate head `14ac714698347ed6cc875a6ad20364c14a03cccf` | #431 / `48748978494` | FAIL | Local migration and restore steps passed; test suite 329/378, 49 failed; production deploy skipped |
| PR #38 Koin candidate head `b9575c768666fb94d149fe067396bb511c6ba9da` | #470 / `48757417640` | FAIL | Local migrations through 0023 and Koin provisioning/immutable-ledger checks passed; 385/388 tests, 3 failed; production deploy skipped |

### Failure classification

- PR #37 run #431 includes legacy endpoint assertions expecting 200/201 while the candidate intentionally returns 410 for retired deposit/withdrawal/exchange/trading paths; additional Admin navigation and source-parity assertions fail. The candidate is not acceptance-ready even if the retirement intent matches the final non-cash product decision; its test contract must be reconciled to the final ZIP and all unrelated regressions resolved.
- PR #38 run #470 fails tests 117, 118 and 122 in `tests/member-koin-ui.test.mjs`. Tests 117 and 122 encode obsolete expectations (no Winrate disclosure and disabled round confirmation) that conflict with the final README. Test 118 exposes a real acceptance defect: the exact mandatory Member disclosure string is missing from the candidate UI.
- PR #32 passing CI is limited to its isolated branch and synthetic/local D1 tests. It does not prove live Owner credentials, production Owner provisioning, production restore, or deployment rollback.

Current main SHA `1f05f2d08072441ac14f5890cfcab4c39efcd66b` is a documentation-only `[skip ci]` commit. The last inspected main deployment workflow run #432 (`48749169535`) for the preceding documentation checkpoint completed successfully; active Worker version 65 is independently confirmed through Cloudflare. No candidate PR deploy job ran.


## Run 6 Time Travel and Worker rollback metadata — 2026-12-11T19:39:00+07:00

- Read-only D1 Time Travel bookmark request succeeded. Current bookmark: `000001c5-00000000-0000513e-ee05e814e56ba23b0be89d80cfe398fb`. The restore endpoint can use a bookmark, but no restore was executed against production. The isolated CI export/restore result from PR #32 remains the only actual restore drill evidence.
- Worker v64 (`921bb7a3-0e26-43e5-8f6b-85911d1364c7`) is present in version history; active v65 is `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`. Both version records have identical script ETag `a7414c3cfc8f686765dab1b13c3720d3058d49d7ebd73688f9e5ef102274dca7` and identical bindings. This identifies a prior version candidate but does not prove a rollback drill or production rollback safety.
- QA/release decision remains partial: isolated D1 restore passed in PR #32 CI; production restore and Worker rollback were not executed.


## Run 7 QA, CI and public network recheck — 2026-12-11T20:29:46+07:00

- Current-main latest push CI is run #432 (48749169535) on commit e11a6a5e5370b452828a695d638af722f05c9adf: success, 370/370. Current main head 1f05f2d08072441ac14f5890cfcab4c39efcd66b is documentation-only after that run; current source blobs match the tested source. No new test run exists for the docs-only head.
- PR #32 CI #426 (48735024635): 390/390 success; draft/unmerged; deploy skipped.
- PR #37 CI #431 (48748978494): 49/378 failed. Local 23-migration D1 apply and isolated export/restore steps passed; deploy skipped.
- PR #38 CI #470 (48757417640): 3/388 failed. Local migration through 0023 and Koin provisioning/immutable-ledger checks passed; deploy skipped. Failures: legacy financial/sample content detected in Arena, missing exact mandatory disclosure wording, and a stale UI-only test expecting disabled confirmation.
- Direct curl public refresh attempted eight URLs on custom domain and Worker preview hostname; all failed DNS resolution before HTTP (curl exit 6, status 000). No fresh v65 screenshot/HTTP success is claimed.
- package.json scripts: npm run check checks src/index.js and src/ui.js syntax; npm test runs node --test tests/*.test.mjs. No build/lint/typecheck script is defined in the inspected package manifest.
- D1 restore and Worker rollback have metadata/isolated-CI evidence only; no operational restore or rollback drill was executed. Production remains unchanged.



## Run 8 — latest CI, live smoke and release-boundary refresh (2026-12-11)

### GitHub validation
- Main remains `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; existing main CI #432 previously passed 370/370 and its production deployment is the active Worker v65 deployment. This run did not trigger a deployment.
- PR #32 Owner bootstrap correction remains draft. Validation run #426 passed **390/390** tests; the existing Worker deploy job was skipped. It remains unmerged and its production Owner/bootstrap secret names are still absent.
- PR #37 Koin candidate head `550114432a74ca1dc01688a7b6388dc017f1af1a`, CI run #473 failed: **329 passed / 49 failed of 378**. Local D1 migration and isolated export/restore steps passed; failures include Stage 1 Admin panel source assertions, legacy User API/UI parity, trade-rate-limit and navigation regression. Deployment job was skipped.
- PR #38 Koin candidate head `b9575c768666fb94d149fe067396bb511c6ba9da`, CI run #470 failed **3 of 388**; deployment job was skipped. It remains draft.
- PR #33–#35 and other open candidate branches still contain competing/unmerged Koin migration proposals. None is a production schema or active implementation.

### Current scripts and tests
- `npm run check` runs `node --check src/index.js && node --check src/ui.js`.
- `npm test` runs `node --test tests/*.test.mjs`.
- `package.json` has no separate lint, build or typecheck script. Local repository tests were not rerun in this connector-only pass; CI evidence above is attributed to the exact commit/run.

### Live public smoke
- Cloudflare Browser Rendering verified `/`, `/privacy`, `/terms`, `/api/health`, and `/api/market` with origin HTTP 200 on active Worker v65.
- Three new 1440×1000/DPR1 JPEG captures (home, privacy, terms) with decoded-byte SHA-256 are stored under `docs/gate0/evidence/public/` on the audit branch.
- The local execution container still cannot resolve the public hostname; Cloudflare Browser Rendering succeeds, so the local DNS limitation is not treated as site downtime.

### Recovery and release
- D1 Time Travel bookmarks and prior-version metadata remain available from earlier read-only inspection; no production restore was run.
- Worker v64 is recorded as the prior deployment version; no rollback was executed.
- Isolated operational D1 restore and Worker rollback drills remain open. Production migration, provisioning, Worker deployment and balance/ledger/round mutation remain prohibited while Gate 0 is NO-GO.



### Run 8 continuation — current backup bookmark and auth-shell probes
- Cloudflare D1 Time Travel bookmark GET returned `000001ce-00000000-0000513e-3f7d49425aec7a67bdff42b06f9a8b7c` for existing `biner-db`. No restore POST or production write was issued.
- Browser Rendering live probes: `/index.html`, `/privacy-policy`, `/terms-of-service`, `/manifest.webmanifest`, `/admin/login`, `/owner/login` all HTTP 200. Admin login screenshot saved at 390×844 with SHA-256 in PUBLIC_BASELINE.md.
- `/favicon.svg` and a new Owner-login screenshot attempt received Browser Rendering service HTTP 429 rate limit; these are not origin failures. `/admin`, `/owner`, positive MOU and 22 asset statuses remain open.
- Worker v64 is the prior listed version; current v65 remains 100% traffic. Neither version was changed and no rollback drill was run.



### Run 8 complete public route/asset smoke
Cloudflare Browser Rendering / Playwright checked 38 source-derived URLs in one same-origin session: 37 HTTP 200 and one deliberate invalid MOU UUID 404 `MOU_NOT_FOUND`; all 22/22 static assets returned 200. The full route/content-type/bytes/SHA-256 evidence is committed in `docs/gate0/evidence/public/public-v65-smoke.json`. This is production read-only GET traffic only. No user/session data was accessed, and no production resource was changed.



### Run 8 final browser evidence and visual-diff attempt
- `evidence/public/public-v65-smoke.json` stores all 38 same-origin v65 GET results: 37 HTTP 200 and one deliberate invalid MOU UUID 404; all 22/22 static assets returned 200 with byte length and SHA-256.
- Active-v65 Owner login screenshot is saved at `evidence/auth/owner-login-v65-390.jpeg`, 390×844/DPR1, 20,079 bytes, SHA-256 `6c55925e6708ddab11970807b0597017993e3b94eaaab98ca042eaa9d52378df`.
- A pixel-diff experiment tried fetching the historical and active screenshots from raw GitHub inside Browser Rendering; cross-origin fetch failed (422). No quantitative visual comparison was produced. The visual-diff method is documented but the acceptance result remains open.



### Run 8 — Gate 0 ownership/CORS test evidence from PR #32
PR #32 `fix/gate0-owner-bootstrap-session` CI run #426 passed **390/390**. Relevant tests:
- `gate0-member-owner-isolation.test.mjs`: synthetic A/B isolation for wallet, notification, MOU, positions and profile; direct foreign resource IDs rejected; client `userId` and foreign `user_id` query tampering ignored.
- `gate0-extended-ownership.test.mjs`: A/B isolation for legacy deposit, withdrawal, exchange, ledger and positions; 28 wrong-role Admin/Owner route cases.
- `gate0-api-cors-preflight.test.mjs`: production OPTIONS returned 403 with no ACAO/allow-methods/allow-headers.
- `gate0-public-assets-http.test.mjs`: all 22 static assets and expected media types.

The same CI logs confirm CORS result `status=403`, no allow headers, Ray `a682b5ac6d76ff1a-PDX`. These are test results on an unmerged draft branch; they are not production implementation. PR #32's Owner bootstrap code requires `BINER_BOOTSTRAP_KEY` (min 32 chars), absent from current production Worker settings. No secret was read or changed.



### Run 8 — exact local D1 export/restore CI evidence
PR #32 CI #426 job `149813242815` ran:

```sh
npx wrangler d1 export biner-db --local --output /tmp/biner-local-d1.sql
```

The CI script restored the exported SQL into an isolated in-memory SQLite database, verified the expected tables, counted 22 migrations, ran `PRAGMA foreign_key_check`, and reported: `Local D1 export restored in isolated SQLite: 19 tables, 22 migrations, 0 foreign-key violations`. It also passed the source/deployment snapshot byte-identity test. This is a local schema/export/restore drill, not a production-data backup restore. The existing production D1 Time Travel bookmark is available, but no remote restore was attempted.

## Run 9 — fresh CI and release-path evidence (2026-12-11T22:30:32+07:00)

- Main run #432 (workflow run ID `48749169535`) validated and deployed successfully for source commit `e11a6a5e5370b452828a695d638af722f05c9adf`. Its validation job and existing Worker deployment job both concluded success.
- Current main is now `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; a run lookup for that exact SHA returned no workflow run. It is a documentation checkpoint; deployed Worker version 65 still maps to the preceding source commit noted above.
- PR #37 run #493 (`48809357075`) failed at `npm run check && npm test`: 329 tests, 328 pass, 1 fail. The failed runtime assertion is documented in OUTCOME_ADMIN_AUDIT.md. Local D1 migrations and export/restore into isolated SQLite completed successfully earlier in the same job.
- PR #32 run #426 (`48735024635`) passed its validation suite (390/390 reported in the PR evidence) but remains draft and is based on an older main SHA.
- Cloudflare Worker v65 is serving 100% traffic. Live Cron schedule list is empty; no scheduled settlement scan is configured in production.
- D1 Time Travel/restore API capability is available, but no production restore was attempted. Prior isolated SQLite restore evidence remains the only restore verification. Worker rollback has not been exercised.
- No production deploy, D1 migration, backup restore, secret mutation or rollback occurred in this run.

## Run 9 supplemental CI interpretation (2026-12-11T22:31:20+07:00)

- PR #37's only failed test is `tests/koin-runtime-sqlite.test.mjs:182`: it expects MENANG immediately from the create-round response. Source serialization deliberately returns `null` for terminal `outcome` while the round is ACTIVE and persists a separate `planned_outcome`. The test must be corrected to assert null before due time, then MENANG after successful settlement. This explains the 1/329 failure; it does not establish a recovery-engine defect.
- PR #37 remains unaccepted because CI is red and the branch is based on an older main SHA. No changes were made to that functional candidate during Gate 0.
- A current D1 Time Travel bookmark was observed via GET. Restore remains untested; bookmark availability is not restore verification.

## Run 10 — CI, release and candidate review refresh

- Current main remains 1f05f2d08072441ac14f5890cfcab4c39efcd66b, a documentation-only commit. The deployed source commit remains e11a6a5e5370b452828a695d638af722f05c9adf; main src/index.js and src/ui.js blobs exactly match that deployed commit.
- Main CI/deployment run #432 previously completed successfully for e11a6a5e5370b452828a695d638af722f05c9adf; active Worker v65 remains 100% traffic.
- PR #37 candidate CI #493 remains failed: 329 tests, 328 passed, 1 failed at tests/koin-runtime-sqlite.test.mjs:182. The assertion expects a terminal outcome before the round is due. Candidate review also has four unresolved P2 threads for due-round scan capacity, reconciliation visibility, obsolete FAQ copy, and maximum-win headroom; see OUTCOME_ADMIN_AUDIT.md.
- PR #32 Owner bootstrap correction run #426 passed 390/390 in its recorded CI, but PR #32 remains draft, is based on db34a2608b48de7ac52a9d8d8c442a1dfd12feb1 rather than current main, and its production-required Owner secrets are absent. Passing isolated tests does not establish production Owner readiness.
- Current D1 Time Travel bookmark is readable, but remote/isolated restore remains untested. The prior local export/restore-to-SQLite CI assertion is not a remote restore drill. Worker v64 is listed as a previous version; no rollback drill was run.
- Local npm run check / npm test were not run in this execution because the runtime cannot resolve github.com for a read-only clone. GitHub connector source/CI evidence was used instead. No test result is inferred from the failed clone attempt.
- No production deployment, migration, D1 write, restore, Worker rollback, secret mutation, user provisioning, or balance/ledger/round/settlement change occurred.

## Run 10B — Owner bootstrap regression test evidence

- Confirmed main source defect: all /api/owner/* routes, including /api/owner/bootstrap, are routed through biner_owner_session before the handler checks for an authenticated Member.
- Existing PR #32 branch fix routes only the bootstrap endpoint through the Member cookie, then returns a separate Owner session cookie after atomic role/guard/audit/session creation.
- Synthetic regression file tests/owner-bootstrap-runtime.test.mjs contains cases for Member-session promotion, same-member guard recovery, batch rollback on audit/session failure, invalid key, wrong cookie, Admin-role rejection, existing Owner guard, and dedicated Owner credential configuration.
- GitHub Actions run #426 for PR #32 completed success; recorded suite result 390/390. This is isolated test evidence only.
- PR #32 remains draft and two commits behind current main; live production Owner secrets are absent. No merge/deployment/provisioning occurred. Local npm commands were not run because github.com DNS resolution is unavailable in this runtime.


## Run 12 — current-main Owner candidate and public MOU QA

- Draft PR #40, current-main base, run #494 (48848098102) completed validation success. npm run check && npm test: 390 tests, 390 passed, 0 failed. The local D1 export/restore step restored 19 tables and 22 migrations into isolated SQLite with 0 foreign-key violations. Production deploy job was skipped.
- PR #40 then added tests/gate0-mou-public-signing.test.mjs with synthetic D1 coverage for successful public capability-link signing, single-use behavior after SIGNED, and invalid-signature no-write behavior. New head c8ef8826cbdbabc9e05bddbb6815596c157b6bf9; CI run #495 (48848508488) was in progress at capture. This test uses synthetic data and does not access or mutate production MOU records.
- PR #37 run #493 remains failed: 328/329 tests, with the only failing assertion expecting a terminal MENANG outcome before due_at; four P2 review threads remain unresolved (settlement scan cap, reconciliation visibility, obsolete Help FAQ, maximum-win balance headroom).
- PR #38 run #470 remains failed: three UI regression tests still encode visual-only/disabled behavior that conflicts with the final active-round contract. Source inspection also found the required exact non-cash disclosure missing, a separate stage-picker modal path, and obsolete Help FAQ copy in the unmerged candidate.
- The PR #40 local SQLite restore proves local schema export/restore only; remote D1 restore and Worker rollback drills remain unverified. No production deploy, D1 write, restore, rollback, secret mutation, user provisioning or balance/ledger/round/settlement change occurred.


### Run 12 continuation — PR #40 CI #495 complete

- Updated PR #40 head c8ef8826cbdbabc9e05bddbb6815596c157b6bf9 passed GitHub Actions run #495 (48848508488): npm run check and npm test succeeded, 393 tests, 393 passed, 0 failed.
- The two new public MOU tests passed: positive capability-link signing with audit persistence and single-use behavior after SIGNED. The invalid-signature no-write test is also in the suite and passed.
- Local D1 export restored to isolated SQLite: 19 tables, 22 migrations, 0 foreign-key violations. Deploy-existing-Worker job was skipped. PR #40 remains draft/unmerged; this is not production Owner readiness.
- No production Worker, D1, MOU record, account, secret, public/auth page or user data was changed.

## Run 13 — CI and recovery capability refresh (2026-12-12T02:26:50+07:00)

- PR #40 head `c8ef8826cbdbabc9e05bddbb6815596c157b6bf9`, base current main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`, remains draft/open/unmerged. GitHub Actions run #495 (`48848508488`) completed successfully: validation job passed; local D1 migration, export/restore into isolated SQLite and regression suite passed (393/393); Worker deployment job was **skipped**.
- Cloudflare lists Worker version 65 at 100% traffic and prior version 64 as an available historical version. This establishes a prior version record, not a rehearsed rollback.
- D1 Time Travel returned a current bookmark. This establishes bookmark availability only; no restore drill was performed against production or a remote QA database. Local SQLite restore evidence does not substitute for a Cloudflare D1 restore drill.
- No production Worker deployment, D1 restore, rollback, migration, or data mutation was performed.

## Run 14 — Admin target-role QA and CI (2026-12-12T04:29:12+07:00)

- PR #40 current-main QA branch head: `daddc68a97825d872f3eed6a74a0cb451fd888f6`; GitHub Actions run #534 (`48879634418`) completed successfully.
- Validation executed `npm run check && npm test`: 396 tests, 396 passed, 0 failed. The new SQLite-backed target-role regression covers Admin/Owner rejection, Member success, and role-change race protection. The legacy idempotency batch-failure test also passes with the updated synthetic target lookup.
- CI applied all 22 existing migrations to isolated local D1, exported the local D1 database, restored it into isolated SQLite, and verified 19 application/migration tables, 22 migrations and 0 foreign-key violations.
- Existing Worker production deployment job was skipped because the candidate is not on `main`. PR #40 remains draft/open/unmerged. This CI result is not production acceptance.
- Initial CI #531 on the first test harness revision failed 4 tests because the synthetic SQLite schema omitted `system_control` and the legacy idempotency fixture did not recognize the new target lookup. Both test harness defects were corrected; final CI #534 is green.
- Remote/isolated Cloudflare D1 restore and Worker rollback drills remain unverified. No production Worker deployment, D1 restore, migration, secret mutation, account provisioning or balance/ledger/round/settlement change occurred.

## Run 15 — PR #40 current-main CI and local D1 recovery checks (2026-12-12T04:39:32+07:00)

- PR #40 head `daddc68a97825d872f3eed6a74a0cb451fd888f6`, base current main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`, remains draft/open/unmerged.
- GitHub Actions run #534 (`48879634418`), validation job `150317484853`: source packing, dependency install, existing migrations applied to isolated local D1, local D1 export, restore into isolated SQLite, and `npm run check && npm test) all completed successfully. Test summary: 396 tests, 396 passed, 0 failed, 0 skipped. The new Admin target-role and role-change-race regressions are included.
- The existing Worker deployment job completed as `skipped`; no production deployment was performed.
- Local restore evidence: 19 application/migration tables, 22 migrations, 0 foreign-key violations. This is local D1→isolated SQLite verification only; it does not prove Cloudflare remote D1 restore.
- Cloudflare production metadata: Worker v65 at 100%; D1 current bookmark/rollback capability is not a restore drill. Remote D1 restore and Worker rollback rehearsal remain unverified.
- Production read-only D1 snapshot reconfirmed 22 migrations, 19 application/migration tables, 1 Admin, 3 Members, 0 Owner guard rows, 18 wallets, 0 ledger rows, 0 positions/deposits/withdrawals/exchanges/notifications. All SQL metadata: `rows_written=0`, `changed_db=false`.
- No production deploy, migration, D1 restore, rollback, secret mutation, account provisioning, balance/ledger/round/settlement change occurred.

## Run 17 — current-main workflow versus candidate QA pipeline (2026-12-12T06:25:15+07:00)

- Current main package.json exposes source:pack, dev, deploy, db:local, db:remote, test and check. npm run check is Node syntax checking for src/index.js and src/ui.js; npm test runs node --test tests/*.test.mjs. No build, lint or typecheck script is defined.
- Current main .github/workflows/deploy.yml performs source packing, dependency installation, then npm run check && npm test. It deploys the existing Worker only for a push/workflow_dispatch on main. The current-main workflow does not apply local D1 migrations or perform an export/restore check.
- PR #40 candidate workflow adds a local-only migration step (npm run db:local), exports the local biner-db to SQL, restores that export into isolated in-memory SQLite, checks the expected legacy tables, confirms 22 migration records and runs PRAGMA foreign_key_check. It does not target production D1.
- Candidate head daddc68a97825d872f3eed6a74a0cb451fd888f6, PR #40, remains draft/open/unmerged. GitHub Actions run #534 / 48879634418 completed successfully: 396 tests, 396 passed, 0 failed, 0 skipped. The Worker deployment job was skipped by the main-only release condition.
- Local restore evidence is 19 application/migration tables, 22 migration rows and 0 foreign-key violations. It does not prove remote Cloudflare D1 restore or a production recovery drill.
- Worker version 65 is still at 100% traffic. The prior D1 Time Travel bookmark is evidence of bookmark availability only; no restore was invoked. Worker rollback and remote D1 restore drills remain BELUM DIKETAHUI.
- No production deployment, D1 migration, restore, secret mutation, user provisioning or application data change occurred in this run.

## Run 18 — candidate CI and local D1 recovery verification — 2026-12-12T07:25:01+07:00

- PR #40 candidate head `daddc68a97825d872f3eed6a74a0cb451fd888f6`, base `main` at `1f05f2d08072441ac14f5890cfcab4c39efcd66b), remains draft/open/unmerged.
- GitHub Actions run #534 (ID `48879634418`), validation job `150317484853`, completed successfully. Steps passed: source pack, dependency install, apply existing migrations to isolated local D1, export local D1, restore export into isolated SQLite, `npm run check`, and `npm test`. Test summary: 396 tests, 396 passed, 0 failed, 0 skipped.
- Local restore assertion: 19 tables including migration metadata, 22 migration records, and 0 foreign-key violations. This verifies the local migration/export/restore path only; it does not verify Cloudflare remote D1 restore or production restore permissions.
- Existing Worker production deploy job `150317812113` completed as SKIPPED for the PR event. No Worker deployment was performed.
- Current `package.json` declares `source:pack`, `check`, `test`, `db:local`, `db:remote`, `dev`, and `deploy`. `check` is Node syntax checking for `src/index.js` and `src/ui.js`; `test` runs `node --test tests/*.test.mjs`. No separate build, lint, or typecheck script is declared.
- Cloudflare confirms the current Worker version/traffic and prior version metadata, but no Worker rollback drill was executed. D1 Time Travel/export API capability and the successful local SQLite restore do not prove a remote D1 restore drill. Remote D1 restore and production rollback remain BELUM DIKETAHUI.
- Production public/auth/member runtime smoke and authenticated responsive screenshot matrix remain incomplete. No production deployment, D1 write/migration/restore, secret mutation, provisioning, balance/ledger/round/settlement mutation occurred.


## Run 19 — latest candidate CI refresh (2026-12-12T08:36:00+07:00)

- PR #38 head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0`: Actions run #544 (`48880864972`) validation completed successfully; `npm run check && npm test` passed 405/405. Local D1 migration and Koin verification steps passed. The existing Worker deployment job was skipped. PR remains draft/unmerged.
- PR #40 head `daddc68a97825d872f3eed6a74a0cb451fd888f6`: Actions run #534 (`48879634418`) passed 396/396; existing migrations applied to isolated local D1; local D1 export restored into isolated SQLite; deployment job skipped. PR remains draft/unmerged.
- These are candidate CI results, not main-branch or production acceptance. No local checkout/test command was run in this automation workspace. No production deployment, migration, D1 restore, rollback, provisioning or secret mutation was executed.
- Cloudflare confirms current Worker v65 at 100% traffic and the existing `DB` binding to `biner-db`. Remote D1 restore and production Worker rollback remain **BELUM DIKETAHUI**; local SQLite restore is not a substitute.


## Run 20 — latest candidate CI, local restore and deployment-boundary evidence — 2026-12-12T09:30:22+07:00

- PR #40 head `daddc68a97825d872f3eed6a74a0cb451fd888f6`, Actions run #534 / `48879634418`: validation job SUCCESS, `npm run check && npm test` = 396 passed / 0 failed. Candidate-only local D1 export restored into isolated SQLite: 19 tables, 22 migrations, 0 FK violations. Production deployment job SKIPPED. Log also records the read-only `OPTIONS /api/health` probe: 403; Access-Control-Allow-Origin/Methods/Headers all null.
- PR #38 head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0`, Actions run #544 / `48880864972`: validation job SUCCESS, `npm run check && npm test` = 405 passed / 0 failed; local migration/Koin state-machine checks passed. Production deployment job SKIPPED. These green tests do not override the source/specification conflicts recorded in OUTCOME_ADMIN_AUDIT.md.
- Current-main `package.json` blob `1ea736de9b20ea4923714895b04354ccdd27557a`: scripts include `npm run check` (node syntax check for `src/index.js` and `src/ui.js`) and `npm test` (`node --test tests/*.test.mjs`); no dedicated build/lint/typecheck script. Current-main workflow `.github/workflows/deploy.yml` blob `396d8d33421a8c761d3e393ef58e08acd7ce5dc1` runs validation on PR, but deploys only for push/workflow_dispatch on `refs/heads/main`.
- No local full repository checkout exists in this run workspace, so current-main npm commands were not executed locally. Candidate CI results are the available code/test evidence; do not represent them as a fresh main-branch run.
- Remote D1 restore and Worker rollback drills remain unperformed. Candidate local SQLite export/restore does not prove remote production recovery. No deployment, migration, secret change, D1 write, provisioning or production restore occurred.


## Run 20 supplemental — idempotency crash-window QA — 2026-12-12T09:34:10+07:00

- Executed `/mnt/data/biner_run11/reproduce_idempotency.py` against isolated in-memory SQLite using the production table definition retrieved read-only from D1.
- Assertions passed: abrupt interruption after ticket insert produces `409 IDEMPOTENCY_IN_PROGRESS`; schema has no lease/expiry/recovery columns; caught batch failure deletes the PROCESSING ticket and permits retry; successful atomic wallet/ledger/COMPLETED batch replays as `200 REPLAYED`.
- This is a focused SQL/control-flow reproduction, not a live Worker crash injection. It proves the stranded-key state is reachable under process interruption, not that any current production row is stranded. Production idempotency row count is 0.
- Recovery acceptance remains open: reconcile each operation against its durable DB/provider side effect before clearing or replaying a PROCESSING ticket. No automatic retry or deletion is approved.


## Run 21 supplemental — Cloudflare recovery API and rollback-target inspection — 2026-12-12T03:28:34.015Z (2026-12-12T10:28:34.018+07:00 Asia/Jakarta)

### D1 Time Travel capability
- Read-only Cloudflare API `GET /accounts/{account_id}/d1/database/{database_id}/time_travel/bookmark` succeeded for existing `biner-db`; a current bookmark is available. The bookmark token is intentionally not copied into this public repository audit document.
- Official Cloudflare documentation identifies D1 Time Travel restore as an in-place destructive operation: it overwrites the selected database state and cancels in-flight queries/transactions. The documented restore endpoint is `POST .../time_travel/restore` and requires D1 Write permission. Cloudflare documentation states that D1 Time Travel does not yet clone/fork a database to a new copy. References: https://developers.cloudflare.com/d1/reference/time-travel/ and https://developers.cloudflare.com/api/d1/time-travel/methods/restore/.
- Therefore a remote restore rehearsal against the only existing production `biner-db` cannot be performed within Gate 0's no-production-mutation boundary. The previously verified local D1 export-to-isolated-SQLite restore remains the only completed restore exercise; it is not equivalent to a remote D1 restore drill. Remote D1 restore acceptance remains BELUM DIKETAHUI.

### Worker rollback target metadata
- Read-only Cloudflare API listed 66 existing Worker deployments and returned versions 65 and 64. Current deployment `96b26110-9432-4d9d-915b-2e7193fd9c54` uses v65 `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`; immediately prior deployment `37de8b00-b381-4313-b99f-d1671c47bffd` uses v64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7`.
- Version metadata for v65 and v64 is readable. Both expose the same script ETag `a7414c3cfc8f686765dab1b13c3720d3058d49d7ebd73688f9e5ef102274dca7`, compatibility date `2026-11-16`, `nodejs_compat`, and the same D1 binding `DB` to UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Secret values were not requested or read.
- Cloudflare's official rollback documentation says a rollback creates a new deployment routing 100% of traffic to the selected version; connected resources are not changed, and compatibility/data-shape differences can still cause errors. It also documents the 100 most recently published version limit and possible rollback restrictions when bound resources changed. Reference: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/.
- A previous version is therefore present as a rollback candidate and its D1 binding matches current metadata. This is metadata-level readiness only; no rollback/deployment was executed, so rollback rehearsal and live post-rollback smoke remain BELUM DIKETAHUI.

### Safety/result
- All Cloudflare calls in this supplement were GET-only. No D1 restore POST, Worker deployment/rollback POST, secret operation, resource mutation or production write was issued.
- Gate 0 recovery acceptance remains partial: local restore PASS; current Time Travel bookmark availability PASS; remote restore rehearsal NO-GO under the current production-safety boundary; rollback target metadata PASS; rollback execution/verification BELUM DIKETAHUI.


## Run 21 tertiary supplement — D1 production backend and existing QA inventory — 2026-12-12T03:29:02.947Z (2026-12-12T10:29:02.947+07:00 Asia/Jakarta)

- Read-only Cloudflare D1 database metadata confirms `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` is on the `production` storage backend, with 19 tables, 319,488-byte file size, APAC region, and read replication disabled.
- Read-only account D1 inventory returned seven databases. `biner-db` is the only database identified for BINER; no separate BINER QA/staging D1 exists in the account inventory. Other databases belong to separate existing projects and were not accessed for this audit.
- This closes the environment-discovery question: there is no existing remote BINER QA D1 to use for a Cloudflare Time Travel restore rehearsal. Production restore remains unperformed because the documented restore is in-place destructive. No new D1 was created.


## Run 22 supplemental — legacy Dipay secret-name and route readiness check — 2026-12-12T03:31:46.097Z (2026-12-12T10:31:46.097+07:00 Asia/Jakarta)

- Current Worker v65 version metadata was read without retrieving secret values. Binding names include the existing Admin and Google secrets, but do not include `DIPAY_API_KEY` or `DIPAY_SANDBOX_API_KEY`.
- Source `src/index.js:614–620` requires the mode-specific Dipay API key and returns `DIPAY_CREDENTIALS_MISSING` if absent. The route remains present, so this is a fail-closed unconfigured integration rather than a removed endpoint.
- Historical integration document `docs/DIPAY_INTEGRATION_STATUS.md` also records both Dipay keys as not installed at its last update. Its endpoint table lists `GET /invoices` with `limit,status`, but no ref-query semantics or response schema. Current provider-create path still lacks proven idempotency/query-by-ref support.
- No secret value was read, changed or displayed; no provider API call was made. Payment route is outside the active BINER Member scope and must not be used as a Koin funding path.

## Run 24 supplemental — PR #40 candidate CI and local D1 restore — 2026-12-12T12:30:00+07:00

- PR #40 current head `daddc68a97825d872f3eed6a74a0cb451fd888f6`; GitHub Actions run #534 / ID `48879634418` completed SUCCESS. Validate job succeeded; production deploy job was SKIPPED.
- Candidate workflow applies the existing 22 migrations to local D1, exports local D1, restores the SQL into isolated in-memory SQLite, verifies required legacy tables, exactly 22 migration rows and zero foreign-key violations, then runs `npm run check && npm test`.
- Candidate suite reports 396/396 passing. This is branch/CI evidence, not a new local test run against current main.
- PR remains draft/unmerged; current production Worker and main are unchanged. Local SQLite restore does not substitute for remote Cloudflare D1 restore; production Time Travel restore remains an in-place destructive action with no existing BINER QA D1 target. Worker rollback has not been rehearsed.
- Evidence: `docs/gate0/evidence/pr40-authorization-candidate-review-20261212.md`. No production deployment, migration, D1 write, restore, secret change or user provisioning.


## Run 25 — fresh deployed identity and candidate CI status (2026-12-12T13:32:00+07:00)

- Cloudflare architecture read: Worker biner deployment 96b26110-9432-4d9d-915b-2e7193fd9c54; version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5 at 100%; custom domain biner.my.id; DB binding points to existing production biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Current Worker settings binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, DB, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner credential/bootstrap names. Secret values were not read.
- PR #40 head daddc68a97825d872f3eed6a74a0cb451fd888f6 remains OPEN/DRAFT; workflow run #534 / 48879634418 completed SUCCESS with 396/396 tests; production deploy job was skipped. No workflow run was returned for current main HEAD 1f05f2d08072441ac14f5890cfcab4c39efcd66b in the queried event window; no fresh main test is claimed.
- D1 schema/migration SELECTs confirm 19 application tables plus internal _cf_KV and 22 applied migrations. A separate aggregate SELECT confirms owner_guard=0, active Owner=0, active Admin=1, active Member=3. All D1 Studio reads show rowsWritten=0.
- This run performed source review and read-only metadata/SQL only. No production endpoint mutation, deployment, migration, backup/restore, rollback, provisioning or local npm test run occurred.
- Remote D1 restore and Worker rollback rehearsal remain BELUM DIKETAHUI; no existing BINER remote QA D1 is available.


## Run 25 supplemental — candidate isolation-test coverage classification (2026-12-12T13:36:00+07:00)

- PR #40 test-source review identified 22 named test cases across six candidate files: five legacy A/B account ownership tests, four Member owner-isolation tests, two extended A/B/wrong-role tests, three Admin wallet target-role tests, seven Owner bootstrap tests, and one CI-only CORS preflight test.
- Candidate CI run #534 / 48879634418 is completed SUCCESS, 396/396. The CORS test is read-only OPTIONS; bootstrap and wallet tests use synthetic D1/isolated SQLite. Production deploy was skipped.
- Candidate coverage does not include a complete correct-role Admin/Owner resource-ID tampering matrix or Koin-specific isolation. No current-main tests were added or executed in this run.
- Local npm run check/npm test remain unexecuted in this runtime; candidate CI result is not represented as a local rerun.


## Run 26 candidate regression validation — 2026-12-12T14:31:00+07:00

- Test-only candidate commit `d5442a6b78282e1f1aa465dcbc0471dea7c8be04` triggered CI #545 / run `48947122528`: 402 tests, 399 passed, 3 failed. Two failures reproduced the concurrent Owner last-Admin deletion and Admin stale-role false-success defects. The third failure was a Node SQLite null-prototype assertion in the new test and was corrected.
- Candidate source fix commit `ddf1095cf224f52034703b535a3b2d2afe49bd24` fixed the two application defects; assertion correction commit `9554c8f634a4ffdb4d6d59d594e40aa979afec3b` corrected the test comparison. CI #547 failed before tests because the Owner route regex was double-escaped; source fix commit `348ffb1ecce32e5f2bf36526edb2c6ea53e7dea6` corrected the matcher.
- CI #548 / run `48947377388` is queued against candidate head `348ffb1ecce32e5f2bf36526edb2c6ea53e7dea6`. No post-fix test pass is claimed yet.
- In CI #545, isolated local D1 migration and export/restore steps completed successfully before the validation step failed. Production deploy job was skipped. This is local QA restore evidence only, not a production D1 restore drill.
- No local checkout is available in this execution container; no local `npm run check` or `npm test` was executed. No production Worker deploy, D1 mutation, migration, account/session change or secret access occurred.


## Run 26 final candidate CI — 2026-12-12T14:33:00+07:00

- Candidate PR #40 head `a74028abc0ac5c664aad0a709fb52a2dc8f286a1`; GitHub Actions #549 / run `48947476303`: **success**.
- `npm run check && npm test`: **402/402 passed** (0 failed).
- Local D1: `npm run db:local` applied 22 migrations; Wrangler export restored into isolated SQLite: 19 tables, 22 migration records, 0 foreign-key violations.
- Production deploy job: **skipped**. No production Worker, D1, data, balances, ledger, sessions, users, public/auth source or secrets changed.
- This is candidate CI evidence, not a local run in this execution container and not a production D1 restore or Worker rollback drill.


## Run 27 candidate target-route QA — 2026-12-12T14:39:00+07:00

- Candidate PR #40 head after privileged target fixtures: `af8967f0d159ad9d7e58ead231104fc10751fb8c`.
- GitHub Actions #553 / run `48947979800`: **success**.
- `npm run check && npm test`: **412/412 passed** (0 failed). Ten new Admin/Owner target-resource tests passed.
- Local D1 migration/export/restore: 22 migrations, 19 tables, 0 foreign-key violations.
- Production deploy job: skipped. No production Worker, D1, balance, ledger, round, settlement, user, session, public/auth page or secret value changed.
NaN

## Run 29 desktop screenshot evidence retrieval — 2026-12-12T14:41:00+07:00

- Same-route Home desktop metadata pair exists: 1440×1000 CSS px, DPR1, Chrome152. Prior capture 57,144 bytes/q25/SHA-256 `ac49dcaeddf81c61129da03acb9ed92dc4f06c77e8c904660c041dfcc3a4e950`; active-v65 manifest 132,098 bytes/q82/SHA-256 `f8761649a0695bc65f96ba7b46676b6f89c2705c7e36ea688f8071e9d788c975`.
- The file connector returned only 17,859 decoded bytes for the current JPEG; full binary retrieval was incomplete. No desktop visual diff metric is claimed.
- No production route or page was changed.


## Run 30 CORS preflight smoke — 2026-12-12T14:42:00+07:00

- Candidate CI #553 includes a read-only OPTIONS request to `/api/health` with synthetic Origin `https://gate0.invalid`.
- Observed: HTTP 403, no Access-Control-Allow-Origin/Methods/Headers, Cloudflare Ray `a68b1239ffaf97a5-PDX`. This is an edge response; no Worker-level status is inferred.
- Source review confirms no OPTIONS route or CORS allowlist; same-origin UI fetch and CSP connect-src self are in place.
- No production API mutation or configuration change occurred.


## Run 34 D1 recovery and Worker rollback evidence — 2026-12-12T14:43:00+07:00

- Production D1 `biner-db` is on storage version `production`; read-only Time Travel bookmark returned `00000209-00000000-0000513f-12f56fb86db97e7a7e934187f73f1355`.
- Time Travel retention plan remains BELUM DIKETAHUI because account subscriptions/billing API returned 403 Authentication error. No restore invoked.
- Candidate CI #553 local D1 export/restore passed (22 migrations, 19 tables, 0 FK violations). Not a production restore drill.
- Worker current version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` is active at 100%; previous version `921bb7a3-0e26-43e5-8f6b-85911d1364c7` is still available. No rollback command was executed.
- `package.json` contains no rollback script; deploy workflow only deploys on main push/workflow_dispatch. Worker rollback does not restore D1; schema compatibility remains BELUM DIKETAHUI.


## Run 35 Worker rollback target correlation — 2026-12-12T14:44:00+07:00

- Previous Worker v64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7` correlates to successful GitHub deploy run #319 / commit `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`.
- Active Worker v65 `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` correlates to successful GitHub deploy run #432 / commit `e11a6a5e5370b452828a695d638af722f05c9adf`.
- The commit diff between these versions contains documentation only; no source, migrations, wrangler config or package changes. Both commits contain the same 22 migration files. This verifies repository-level compatibility for the v65→v64 rollback pair.
- Rollback command documented but not executed. D1 is not restored by Worker rollback; Time Travel retention plan remains unknown. No production change occurred.


## Run 36 API reliability source/test review — 2026-12-12T14:45:00+07:00

- Source maps auth 8 failures/900s + 900s block and trade-open 30/user/60s limits. Trade returns 429 but does not expose computed retryAfter in a header.
- Existing tests cover 31st trade-open request, auth flows, caught idempotency batch failure and Dipay HMAC. No dedicated auth threshold/expiry, Retry-After, abrupt Worker interruption or provider create reconciliation test found.
- No new test or code change was made in this source review.


## Run 48 — candidate non-cash Member boundary CI

| Item | Evidence | Result |
|---|---|---|
| Candidate PR | #41, head `f82516c6fade3c0f99d3bb12514dc0b16cdfc537` | Open, unmerged |
| `npm run check` | Biner CI #566 / run `48953126348` | PASS |
| `npm test` | Biner CI #566 | PASS, 348/348; 0 failed; 0 skipped |
| Public/auth regression | UI diff review: auth/public renderers preserved; no public/auth source route changed | PASS at source/diff level; production screenshot baseline remains PARTIAL |
| Deploy | PR event; production deploy job not invoked | NO DEPLOY |
| External consumers | Outside-repository caller inventory | BELUM DIKETAHUI |

This is candidate-branch CI evidence only. It does not close the production API boundary or authorize merge/deployment. Gate 0 remains NO-GO.


## Run 54 — current-main outcome test coverage (2026-12-12T17:29:36+07:00)

- Current-main tests matching Winrate/round/Koin/settlement are `tests/member-koin-ui.test.mjs` (UI-only; confirms no production API calls and disabled round-start) and `tests/admin-settlement-runtime.test.mjs` (legacy USDT trade settlement only). No dedicated Koin Winrate/outcome/recovery integration test is present in the inspected test directory.
- PR #41 CI #566 succeeded: `npm run check` PASS and `npm test` 348/348 PASS. This validates that candidate branch, not the absent production outcome engine. No push workflow run was returned for current main SHA during this audit; local checkout/test was not available in the environment.
- Evidence: `evidence/outcome-admin-winrate-current-main-audit-20261212.md`.


## Run 55 — market feed regression coverage (2026-12-12T17:29:36+07:00)

- Current-main market tests: `market-fallback.test.mjs`, `trade-market-data-regression.test.mjs`, `user-market-resilience.test.mjs`, `sharia-screenshot-market.test.mjs`. They cover legacy provider fallback, stale cache, unsupported/error behavior and PAXG proxy/asset trading; no Koin-specific XAU/USD/EUR/USD/30m reference-state test exists.
- PR #41 CI #566 remains the latest cited candidate run: `npm run check` PASS and `npm test` 348/348 PASS. No local run in this environment; no current-main push run returned during Run 54.
- Evidence: `evidence/market-reference-current-main-audit-20261212.md`.


## Run 56 — auth role bypass regression (2026-12-12T17:29:36+07:00)

- PR #40 CI #567 / run ID `48964615720`: local migrations and D1 export/restore passed (22 migrations, 19 tables, 0 FK violations); source check passed; `npm test` reported 414/415 pass because the new synthetic role-bypass test correctly reproduced Admin token → Member wallet HTTP 200 instead of expected 403.
- Candidate fix commit `da17d319dc19b5aac3b2475535e663769ab9f2f1` adds the shared Member-role guard. Its CI result was not yet available at capture; no pass is claimed.
- Evidence: `evidence/member-api-session-role-bypass-20261212.md`.


### Run 56 candidate auth correction validation (2026-12-12T17:29:36+07:00)

- CI #567 reproduced the generic Member API role bypass (414/415 pass, 1 expected-403/actual-200 failure).
- PR #40 correction commit `da17d319dc19b5aac3b2475535e663769ab9f2f1` passed CI #568: `npm run check` PASS, `npm test` 415/415 PASS, local D1 22 migrations and export/restore 19 tables with 0 FK violations. Production deploy job skipped.
- PR #40 remains OPEN/draft/unmerged. No production change. Evidence: `evidence/member-api-session-role-bypass-20261212.md`.


## Run 57 — deployment, backup and rollback refresh (2026-12-12T17:29:36+07:00)

- Active Worker `biner`: version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, 100% traffic. Previous deployable version `921bb7a3-0e26-43e5-8f6b-85911d1364c7` remains listed.
- Only workflow is `.github/workflows/deploy.yml`: PR runs validate; production deploy job is limited to push/workflow_dispatch on main after validation. Secret names only: `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, `CLOUDFLARE_TOKEN`; values not read.
- D1 current Time Travel bookmark: `0000021d-00000000-0000513f-2563f377d6ae4fbdbb283abd6a6b090b`. No production restore invoked. No repository backup/restore script or scheduled backup workflow found; Time Travel retention horizon remains BELUM DIKETAHUI.
- CI #568 passed 415/415 and local D1 export/restore (22 migrations, 19 tables, 0 FK violations). No production rollback test or project-specific rollback runbook exists in the inspected repository.
- Evidence: `evidence/qa-release-deploy-rollback-baseline-20261212.md`. QA/release remains PARTIAL; Gate 0 NO-GO.


## Run 59 — Worker version inventory and current D1 bookmark — 2026-12-12T18:31:11.200+07:00 (Asia/Jakarta)

- Worker biner active deployment: 96b26110-9432-4d9d-915b-2e7193fd9c54; version 65 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5 carries 100% traffic. Previous deployment is version 64 921bb7a3-0e26-43e5-8f6b-85911d1364c7, deployment 37de8b00-b381-4313-b99f-d1671c47bffd; versions 63 and earlier remain listed as candidates.
- Worker settings binding names/types only: ADMIN_PASSWORD, ADMIN_USERNAME, DB (D1), GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner credential/bootstrap binding; no secret values read.
- Fresh D1 Time Travel bookmark GET returned 0000021f-00000000-0000513f-b8eab5c68be1aead6fda1b98213b04ab. This proves a bookmark exists, not that production restore is tested or retention duration is known.
- No deployment rollback, traffic shift, D1 restore or production write was executed. Rollback remains PARTIAL until a documented, tested non-production dry-run and an operational runbook are available.


## Run 60 — Worker/D1 rollback baseline — 2026-12-12T19:31:12+07:00 (Asia/Jakarta)

- Deliverable: `evidence/worker-d1-rollback-readonly-20261212.md` and `evidence/worker-d1-rollback-dry-run.test.mjs`.
- Worker GET inventory confirms active v65 deployment `96b26110-9432-4d9d-915b-2e7193fd9c54` at 100% and previous v64 deployment `37de8b00-b381-4313-b99f-d1671c47bffd` at 100%. Both version records are available.
- Cloudflare API schema confirms a new deployment can route 100% to an existing version. Offline dry-run validates the v64 request shape; no deployment POST was sent. Compatibility of v64 with current D1/runtime bindings remains BELUM DIKETAHUI.
- `.github/workflows/deploy.yml` is the only workflow. It validates PRs and deploys only on main push/workflow_dispatch after validation. No rollback job exists. `scripts/` contains only `pack-source.mjs`; no project-specific backup/rollback helper exists.
- D1 `biner-db` metadata reports 19 tables. Current bookmark GET returned `00000225-00000000-0000513f-b6506cfc90d8c257e76829d450930747`. Timestamp bookmark GETs succeeded from 2026-12-08T17:00Z through 2026-12-12T00:00Z. The 2026-12-08T16:40Z request returned HTTP 500/internal error and is not interpreted as absence. Retention horizon remains BELUM DIKETAHUI.
- Candidate PR #40 CI run #568 / `48964679103`: local D1 export/restore into isolated SQLite PASS (19 tables, 22 migrations, 0 FK violations); `npm run check` PASS; `npm test` 415/415 PASS; production deploy job SKIPPED. PR #40 remains open/draft/unmerged.
- Offline test `node --test docs/gate0/evidence/worker-d1-rollback-dry-run.test.mjs`: 5/5 PASS. No network calls, POSTs, or production writes.
- Result: Worker rollback candidate and D1 bookmark retrieval are evidenced; actual Worker rollback, v64 compatibility, production D1 restore/undo, and Time Travel retention remain unverified. QA/release PARTIAL; Gate 0 NO-GO.
- Production impact: public/auth pages NO; Worker NO; D1 schema/data NO; balances/ledger/rounds/settlements/users/sessions NO; secrets values NO; deployment/restore NO. `rows_written=0`; `changed_db=false`.


## Run 61 — Cloudflare edge security posture — 2026-12-12T20:34:40+07:00

- Read-only zone settings show always_use_https=off, automatic_https_rewrites=on, HSTS disabled with max_age=0, min_tls_version=1.0, SSL full and TLS 1.3 on.
- Worker response helper adds X-Content-Type-Options: nosniff, Referrer-Policy, X-Frame-Options and Permissions-Policy, but does not add Strict-Transport-Security. The zone-level nosniff setting is off; the Worker-level header is present in source.
- Zone ruleset inventory has no http_response_headers_transform ruleset. Its only custom http_ratelimit rule blocks leaked-credential matches at five requests per ten seconds; no general API edge rate limit was found.
- **Risk:** HTTPS redirect/HSTS/minimum-TLS posture is HIGH priority for release hardening. This is an audit finding only. No zone setting, ruleset, Worker, route or public/auth page was changed.
- Evidence: evidence/api-consumer-cors-security-20261212.md. Gate 0 remains NO-GO.


## Run 62 — candidate API body-limit validation (2026-12-12T21:33:30+07:00)

- Candidate PR: [#42 — bound public MOU signing request body](https://github.com/aryaandrayugabali01-hue/bin/pull/42).
- Candidate branch: `fix/gate0-public-mou-body-limit`; head `9c82e78026a9c23e6963f3b88e0338010d7f0281`.
- Change: route-scoped streaming 700 KiB limit for unauthenticated `POST /api/public/mous/:id/sign`; HTTP 413 / `PAYLOAD_TOO_LARGE` is returned before D1 access. Other API routes retain existing behavior.
- New runtime tests: 4 cases — streamed overflow, declared Content-Length overflow, in-limit payload validation, malformed JSON.
- GitHub Actions Biner CI run #570 (`48986022340`) completed SUCCESS. Workflow validation step `npm run check && npm test` passed. The production deployment job was SKIPPED because this is a pull_request event.
- Run #569 was cancelled after the candidate's first commit was corrected; final candidate head is the commit tested by run #570.
- PR #42 remains draft/open/unmerged. No production Worker, D1, zone setting, public HTML, auth page, balance, ledger, round, settlement, user or session was changed.
- Gate 0 API security remains PARTIAL: auth/control-login body limits, general per-route rate limits, consistent method handling and explicit CSRF/origin policy remain open. See `evidence/api-csrf-body-method-rate-limit-20261212.md`.


### PR #42 expanded request-body limits — final candidate validation (2026-12-12T21:37:20+07:00)

- Candidate head: `c41341bcbc690658600300ec164e3048c76d086d`.
- Body ceilings: 2.5 MiB default for all JSON route parsing, 8 KiB for User register/login, 8 KiB for Admin/Owner control login, and 700 KiB for public MOU signing.
- Regression tests: 10 new runtime cases across the two candidate test files.
- CI run #573 / `48986423144`: SUCCESS. `npm run check` PASS; `npm test` 380/380 PASS; production deploy job SKIPPED.
- CI run #572 / `48986311915`: initial expanded run failed 3 isolated control-login VM tests because the extracted helper did not include the new constant. The call site was changed to literal `8 * 1024`; no test was removed or weakened. Run #573 then passed.
- PR #42 remains draft/open/unmerged. No production Worker deployment or D1 change.
- Remaining API release risks: no explicit CSRF/origin middleware, no general per-route rate limits, inconsistent 405/OPTIONS handling, and private/no-Origin consumers still BELUM DIKETAHUI.


## Run 66 — Owner bootstrap synthetic QA and isolated D1 restore (2026-12-12T21:45:20+07:00)

- Candidate PR #40: [fix(auth): restore Owner bootstrap through Member session](https://github.com/aryaandrayugabali01-hue/bin/pull/40), head `dc72300ad274eb5380e17bd519423a365cfdc423`, draft/open/unmerged.
- Current-main reproduction PR #43 was closed as superseded; CI #574 showed the expected 401 before the bootstrap handler could validate the key.
- Candidate regression tests: missing bootstrap key fails closed; first synthetic User bootstrap creates Owner role/audit/strict Owner session; second claimant rejected; missing Owner credentials returns 503.
- CI run #576 / `48987155970`: SUCCESS. `npm run check` PASS; `npm test` 418/418 PASS.
- Isolated local D1 verification in the same CI run: existing migrations applied locally; export restored into isolated SQLite; 19 tables, 22 migration records, 0 foreign-key violations.
- Production deployment job SKIPPED. No production D1, Worker, secret, user, role, session, balance, ledger, round, settlement, public/auth UI or zone setting changed.
- PR #40 remains a multi-file draft candidate; its full diff has not been merged or deployed. Production Owner secrets remain absent and active Owner count remains zero.


## Run 78 — Owner bootstrap QA depth — 2026-12-12T23:22:11+07:00

- PR #40's seven Owner bootstrap tests use a custom in-memory `BootstrapD1` fake. They cover thrown failures in audit/session statements and assert rollback, but do not execute the candidate SQL against local D1.
- CI #576's local D1 migration/restore checks (22 migrations, 19 tables, 0 FK violations) are separate from the Owner bootstrap route test.
- An isolated synthetic SQLite reproduction confirms current main's separate D1 writes can leave guard+role committed after an audit insert failure; a transaction control rolls them back. Official D1 `batch()` atomicity is documented by Cloudflare.
- Local D1 integration of the candidate Owner bootstrap batch remains an acceptance gap. No production D1 write/restore was performed.


## Run 79 — local D1 Owner bootstrap integration CI — 2026-12-12T23:53:11+07:00 (Asia/Jakarta)

- PR #40 candidate head `4e220dcfe4f833aff251d85e1e4a97a3fc6521c4`; Biner CI #580 / run `49000164927`: SUCCESS.
- Validation job: `npm run source:pack` PASS, dependencies installed, 22 migrations applied to isolated local D1, export restored into isolated SQLite with 19 tables and 0 foreign-key violations, `npm run check` PASS, `npm test` 419/419 PASS (0 failed, 0 skipped).
- New Wrangler local-D1 route integration subtest PASS: missing bootstrap key fails closed without state changes; injected audit insert failure rolls back the batch; successful retry creates the Owner guard/audit and distinct Owner session; Member session remains unauthorized for Owner API.
- Production deployment job SKIPPED. PR #40 remains draft/open/unmerged. No production Worker, D1, secret, user, role, session, balance, ledger, round, settlement or public/auth page was changed.
- Production snapshot remains 19 tables/22 migrations, owner_guard=0, active Owner=0, Koin tables=0; rows_written=0; changed_db=false. Owner binding/identity remains unresolved.
- Evidence: `evidence/owner-bootstrap-local-d1-integration-20261212-2353wib.md`.
- Result: candidate local-D1 QA PASS; QA/release and overall Gate 0 remain PARTIAL/NO-GO.

## Runs 82–83 — local D1 authorization/API integration — 2026-12-13T00:05:27+07:00

- PR #40 CI #584 (`49001290445`) and #585 (`49001430921`) both SUCCESS; production deployment jobs SKIPPED.
- Both runs: `npm run check` PASS; `npm test` 419/419 PASS, 0 failed, 0 skipped; local D1 migrations 22, restored tables 19, foreign-key violations 0.
- Local-D1 integration #172 verifies missing Owner bootstrap key fail-closed, Owner bootstrap batch rollback/success/session separation, Admin wallet target-role rejection for Admin/Owner targets, a role-change race rejected with 409 and no wallet/ledger/idempotency/audit mutation, and GET `/api/trade/open` returns 404 without state change.
- No production Worker/D1, public/auth page, secret, user, role, session, balance, ledger, round, settlement or deployment change. PR #40 remains draft/open/unmerged.

## Run 84 — PR #41 Member non-cash local-D1 integration — 2026-12-13T00:07:57+07:00

- CI #586 / run `49001725941`, validation job `150719818239`: SUCCESS; production deploy job `150720059630`: SKIPPED.
- `npm run check` PASS; `npm test` 349/349 PASS, 0 failed, 0 skipped. Local integration subtest #69 PASS.
- The test applies the existing migrations with Wrangler `--local`, starts `wrangler dev --local`, and proves 11 Member legacy money/asset routes return 410 without any wallet/ledger/deposit/withdrawal/position/idempotency/audit/role mutation.
- Production Worker/D1 and all public/auth pages remain unchanged. PR #41 remains open/unmerged.

## Run 85 — Member UI source-level acceptance review — 2026-12-13T00:12:22+07:00

- PR #41 CI #586 passed 349/349 tests, including 10 source-level `member-koin-ui.test.mjs` checks. Those tests verify Koin Member source blocks, route allowlist, refresh dependencies, modal controls and CSS breakpoints; they do not render a browser DOM, capture screenshots or verify all 14 states/3 Admin screens.
- No browser screenshot or pixel-diff artifact was produced. Responsive CSS includes 360, 390, 391–430 and desktop breakpoints, but viewport acceptance remains BELUM DIKETAHUI.
- Exact Winrate disclosure, MENANG/KALAH log filter, active/processing/terminal states, details, Top Up placeholder and Per User Admin screen remain unimplemented.
- Evidence: `evidence/member-ui-scope-review-20261213-0012wib.md`. PR #41 remains open/unmerged; production deployment skipped.


## Run 88 — Dipay callback local-D1 regression — 2026-12-13T00:29:41.645+07:00 (Asia/Jakarta)

- PR #41 added a valid signed sandbox `invoice.paid` callback test using a synthetic `dps_` key and the existing local D1 Worker test; it asserts no wallet/ledger credit and no duplicate audit on replay.
- CI #587 failed on parallel migration bookkeeping collision; CI #588 failed on response-body double consumption and an extra Worker socket collision. Both causes were addressed by consolidating into the existing local Worker test and parsing each response body once.
- Latest PR #41 head `9a4df5006075e826b5d28f2b8dae5fe47fb42dce`; CI #589 IN PROGRESS at capture time. Deployment job is skipped for pull_request events. No acceptance pass is claimed yet.
- Production D1 was queried SELECT-only for Dipay invoice counts: total=0, pending=0; rows_written=0, changed_db=false. No production changes.
- Evidence: `docs/gate0/evidence/dipay-callback-sandbox-positive-path-20261213-0029wib.md`.


### CI #589 close-out — 2026-12-13T00:30:36.567+07:00 (Asia/Jakarta)

- PR #41 head `9a4df5006075e826b5d28f2b8dae5fe47fb42dce`; run `49004006047` SUCCESS.
- `npm run check` PASS; `npm test` 349/349 PASS; target local-D1 non-cash integration test PASS. Deploy job SKIPPED.
- Callback sandbox path verifies no wallet/ledger credit and duplicate idempotency. No live callback, production deployment, or production D1 mutation was performed. Evidence: `docs/gate0/evidence/dipay-callback-sandbox-positive-path-20261213-0029wib.md`.


## Run 92 — D1 backup/restore readiness — 2026-12-13T00:34:55.535+07:00 (Asia/Jakarta)

- Cloudflare D1 metadata GET: `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, `version=production`, created `2026-12-08T16:39:40.339Z`, 19 tables, 319488 bytes, APAC.
- Official D1 Time Travel documentation states production-version D1 has always-on automatic bookmarks and 7-day Free / 30-day Paid retention; account plan tier and exact current bookmark remain BELUM DIKETAHUI. Restore overwrites in place, so no production restore was attempted.
- PR #40 CI #585 confirms isolated local D1 migrations + export/restore into SQLite succeeded; check PASS; tests 419/419; deploy SKIPPED. This is local restore proof, not production Time Travel restore.
- No R2 binding or separate scheduled archive workflow found in `wrangler.jsonc`/workflow. Evidence: `docs/gate0/evidence/d1-backup-restore-readiness-20261213-0034wib.md`.
- Backup/restore remains PARTIAL/NO-GO until bookmark and restore runbook evidence are captured.


## Run 93 — Worker deployment provenance and rollback — 2026-12-13T00:37:34.508+07:00 (Asia/Jakarta)

- Active v65 maps to GitHub Actions #432 and commit `e11a6a5e5370b452828a695d638af722f05c9adf`; current main is one docs-only commit ahead. v64 is code-identical; v63 is the first distinct previous version and predates only the Admin Winrate UI refinement. All 22 migrations were applied before v63.
- Deploy workflow validates before deploy but has no canary/automatic rollback. Manual rollback creates a 100%-traffic deployment and does not revert D1. No rollback rehearsal executed.
- Evidence: `docs/gate0/evidence/worker-deployment-rollback-baseline-20261213-0037wib.md`. Release/rollback remains PARTIAL/NO-GO.

**Next exact task:** `G0-DEPLOYMENT-ROLLBACK-QA-094` — prepare/verify rollback acceptance in isolated QA only; no production rollback.


## Rollback baseline update — 2026-12-13T00:37:34.508+07:00

- Worker v65 source provenance and v63 rollback candidate mapped; workflow has no automatic rollback/canary. Rollback rehearsal remains pending. Evidence: `docs/gate0/evidence/worker-deployment-rollback-baseline-20261213-0037wib.md`.


## Rollback evidence update — 2026-12-13T00:38:24.954+07:00

- Historical source-to-version mapping is now exact: v63/commit `23fd0943`/Actions #315, v64/commit `db34a260`/Actions #319, v65/commit `e11a6a5`/Actions #432; all validate/deploy jobs SUCCESS. v63 preserves public-page source and only reverts later Admin Winrate UI refinement. Evidence: `docs/gate0/evidence/worker-deployment-rollback-baseline-20261213-0037wib.md`.
- Actual rollback rehearsal remains pending; no production rollback.


## Run 93 — D1 Time Travel bookmark verification — 2026-12-13T00:40:06.207+07:00 (Asia/Jakarta)

- Read-only API GET retrieved current bookmark `00000241-00000000-0000513f-5f42fd3bba100be2867671ff129f9be1` and historical bookmarks for 2026-12-09T00:00:00Z and 2026-12-12T16:00:00Z. This confirms usable current and historical recovery points; exact plan tier remains BELUM DIKETAHUI.
- Production restore not executed. Local export/restore CI #585 remains PASS. Backup/restore capability is **VERIFIED for Gate 0**; no destructive production test.
- Evidence: `docs/gate0/evidence/d1-backup-restore-readiness-20261213-0034wib.md`.


## Run 94 — auth/account isolation candidate QA — 2026-12-13T00:42:24.569+07:00

- PR #40 CI #585 / `49001430921`: validate SUCCESS; `npm run check` PASS; `npm test` 419/419 PASS; local D1 export/restore PASS (19 tables, 22 migrations, 0 FK violations); deploy SKIPPED.
- Added A/B ownership, resource-ID tampering, Member role guard, Admin wallet target-role and Owner bootstrap runtime/local-D1 tests. PR #40 remains draft/open/unmerged.
- Production Worker v65 bindings have no `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD`; D1 has 0 Owner and empty owner_guard. No production mutation.
- Evidence: `docs/gate0/evidence/api-owner-resource-isolation-20261213-0042wib.md`.


## Run 95 — Owner bootstrap readiness — 2026-12-13T00:43:08.498+07:00

- PR #40 candidate tests bootstrap success, missing/wrong key, wrong cookie, Admin-role rejection, atomic audit/session failure rollback and single-owner guard. CI #585: 419/419 PASS; local D1 integration PASS; deploy SKIPPED.
- Production has no `BINER_BOOTSTRAP_KEY` / Owner credential bindings, no Owner and no owner_guard row. The post-Gate0 runbook is documented; no production secret or identity change.
- Evidence: `docs/gate0/evidence/owner-bootstrap-runbook-20261213-0043wib.md`.

## Run 97 — API contract regression CI evidence — 2026-12-13T02:22:09+07:00

- PR #40 CI #585 / run `49001430921`: validation SUCCESS; `npm run check` PASS; `npm test` 419/419 PASS; local D1 migration + export/restore PASS; production deploy SKIPPED. This run predates the new method-matrix commit `2d6ce1bf1d3eccbbca9db1f66fb5ae56800dbdab`.
- PR #41 CI #589 / run `49004006047`: validation SUCCESS; `npm run check` PASS; `npm test` 349/349 PASS; local-D1 sandbox callback/non-cash test PASS; production deploy SKIPPED.
- New PR #40 local-D1 OPTIONS/unsupported-method assertions are **PENDING CI** because no Actions run is associated with commit `2d6ce1bf1d3eccbbca9db1f66fb5ae56800dbdab` at evidence capture.
- Evidence: `evidence/api-local-d1-contract-regression-20261213-0222wib.md`.
- Production Worker/D1 and public/auth pages unchanged; D1 production reads only, `rows_written=0`, `changed_db=false`.

### Run 97 CI #590 close-out — 2026-12-12T19:24:13Z

- PR #40 commit `2d6ce1bf1d3eccbbca9db1f66fb5ae56800dbdab`, Actions run `49015887373`, CI #590 SUCCESS.
- `npm run check` PASS; `npm test` 419/419 PASS, 0 failures/skips; the exact local-D1 method matrix subtest passed.
- Local D1 migration/export/restore PASS: 19 tables, 22 migrations, 0 FK violations. Production deployment job SKIPPED.
- Candidate PR #40 remains OPEN/DRAFT/UNMERGED. No production Worker/D1 or public/auth page changes.

## Run 98 — Dipay raw webhook body-limit CI — 2026-12-13T02:29:24+07:00

- PR #42 exact head `f9c065038756ace71c4b71d3b4d5e5c99d49f685`, Actions #592 / run `49016353100`: SUCCESS.
- `npm run check` PASS; `npm test` 383/383 PASS, 0 failures/skips. New declared-overflow, streamed-overflow/cancel and in-limit callback tests passed.
- Candidate test DB stub throws if touched; oversized requests are rejected before D1. Deploy job SKIPPED.
- No production Worker, D1, public/auth page, balance or ledger change. Evidence: `evidence/dipay-callback-raw-body-stream-limit-20261213-0229wib.md`.

## Run 99 — rate-limit candidate validation status — 2026-12-13T03:31:00+07:00

- Candidate PR #40 head `e04c58c2fc9c8532ebb313a3500551f707d2c460` contains auth Retry-After, exact-window rollover and trade Retry-After changes plus local-D1/runtime regression tests.
- GitHub Actions lookup for this exact head returned no workflow runs and commit status total_count=0 at capture. New candidate validation is PENDING. Earlier CI #590 (419/419) predates these changes and is not used as acceptance evidence for this patch.
- Production D1 read-only count query returned zero rows in `auth_attempts` and `trade_open_rate_limits`; metadata rows_written=0. No local or production D1 data was changed.
- Cloudflare zone inspection found only the leaked-credential rate-limit rule; no broad API rate-limit rule. Uncovered public endpoints/external caller behavior remain unresolved.
- No npm run check/npm test execution is claimed for this run. Deploy workflow condition restricts production deploy to main push/workflow_dispatch; candidate PR deployment is skipped by workflow design.
- Evidence: `docs/gate0/evidence/api-rate-limit-retry-20261213-0331wib.md`.

### Run 99 CI correction update — 2026-12-13T03:33+07:00

- Exact candidate head `e04c58c2fc9c8532ebb313a3500551f707d2c460`, CI #595 / run `49022630387`: source check, migrations and local-D1 export/restore passed; test suite 418/419. Sole failure: over-escaped `Retry-After` digit regex in the new registration assertion (actual header `900`).
- Corrected both auth header assertions to numeric delta-seconds and added cleanup for synthetic limiter rows in commit `9c8734c23fcd564cbcadb93e448011a144718b6e`.
- CI #596 / run `49022898441` for the corrected head is IN_PROGRESS; exact regression acceptance remains PENDING.
- Production Worker/D1 unchanged; no deploy job ran.

## Run 100 — CI #596 close-out and OAuth-state candidate — 2026-12-13T03:36+07:00

- Task 099 exact candidate head `9c8734c23fcd564cbcadb93e448011a144718b6e`: Actions #596 / run `49022898441` SUCCESS. `npm run check` PASS; `npm test` 419/419 PASS, 0 failures/skips; local D1 migration/export/restore PASS (19 tables, 22 migrations, 0 FK violations); deploy SKIPPED.
- PR #40 remains OPEN/DRAFT/UNMERGED. A new Google OAuth state-mismatch/no-D1 regression was committed at head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`; CI for this new head is PENDING at capture.
- No production deployment or D1 mutation. Evidence: `evidence/api-external-consumer-20261213-0336wib.md`.

### Run 100 CI #597 close-out — Google OAuth state mismatch — 2026-12-13T03:38+07:00

- PR #40 exact head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`, Actions #597 / run `49023168432`: SUCCESS.
- `npm run check`: PASS; `npm test`: 420/420 PASS, 0 failures, 0 skipped. Test 130 confirms mismatched OAuth state is rejected before D1/provider exchange.
- Local D1 migration/export/restore steps: PASS; production deployment job: SKIPPED.
- PR #40 remains OPEN/DRAFT/UNMERGED; no production deployment.
- Evidence: `evidence/api-external-consumer-20261213-0336wib.md`.

## Run 102 — D1/Worker recovery capability — 2026-12-13T03:45+07:00

- D1 Time Travel GET returned current bookmark `00000251-00000000-0000513f-948cb2c8af3e34346f0c9ab78a8f20f0`. Availability only; no production restore.
- Worker deployment GET confirms current v65 at 100%, previous v64 deployment/version and older v63 are still listed. No rollback action or isolated rollback drill.
- CI #597 / run `49023168432`: `npm run check` PASS; `npm test` 420/420; isolated local D1 migration/export/restore PASS (19 tables, 22 migrations, 0 FK violations); deploy SKIPPED.
- Production D1 restore, retention window and operational rollback/restore runbook remain NOT TESTED / BELUM DIKETAHUI.
- Evidence: `evidence/recovery-capability-20261213-0345wib.md`.

## Run 103 — frontend test coverage boundary — 2026-12-13T03:50+07:00

- Current main contains 10 source-level Koin UI tests and 6 source-level navigation tests. Candidate PR #40 CI #597 passed 420/420, including these suites, but the test run is not browser visual acceptance.
- No same-viewport screenshot/pixel-diff evidence for each of nine artboards or 14 derived states is present in this run.
- No Koin API-backed loading/error/reconnect/recovery tests exist because current main has no Koin API caller.
- Evidence: `evidence/frontend-data-dependencies-20261213-0350wib.md`.

## Run 104 — Member legacy route regression candidate — 2026-12-13T03:55+07:00

- PR #41 candidate head `64038bfcc98ba503192030fd488dae87c73352d6` adds dynamic navigation tests for legacy route rejection and a render-state allowlist guard.
- CI #599 is IN_PROGRESS; no pass claimed.
- No public/auth source or production deployment changed.
- Evidence: `evidence/frontend-legacy-route-guard-20261213-0355wib.md`.

## Run 105 — legacy Member API guard validation — 2026-12-13T04:05+07:00

- Main baseline: existing `deposit-runtime.test.mjs` proves Member role can create a legacy deposit request.
- Candidate PR #41 adds 11-route 410/zero-D1-write tests and Member refresh isolation.
- CI #599 failed two stale route expectation assertions; fixed in head `1cb02692dbd1b5ded25c343b725fac75b53e1f26`. CI #600 / `49024349292` IN_PROGRESS; no pass claimed.
- Evidence: `evidence/api-legacy-member-access-20261213-0405wib.md`.

### Run 105 CI #600 close-out — Member non-cash boundary — 2026-12-13T04:08+07:00

- PR #41 head `1cb02692dbd1b5ded25c343b725fac75b53e1f26`, Actions #600 / run `49024349292`: SUCCESS.
- `npm run check`: PASS; `npm test`: 350/350 PASS, 0 failures, 0 skipped.
- Dynamic route guard test 337 passed; 11-route Member-only 410/zero-D1-write tests passed.
- Production deploy job: SKIPPED; PR #41 remains unmerged.
- Evidence: `evidence/api-legacy-member-access-20261213-0405wib.md`.



## Run 107 — candidate A/B profile PATCH regression

- PR #41 parent head `ad652a595a40f22074b4b641244328944afa1184`, Actions #601 / run `49024600145`: validate job SUCCESS; test log reports 352/352 passed, 0 failed, 0 skipped; production deploy job SKIPPED.
- Added synthetic profile PATCH A/B test commit `8556284e2aee6dab343f7d1ea2d26c6b32490ec2`. The test body passes isolated `node --check`; exact commit has no workflow run or status at capture. Do not report full suite pass for this new commit.
- Local repository clone/full npm test could not run because this execution container could not resolve `github.com`. This is an environment limitation, not a test pass.
- Fresh Cloudflare read-only refresh: Worker v65 deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% traffic; D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`.
- D1 read-only snapshot: 19 application/migration tables plus internal `_cf_KV`; 22 migration rows; no Koin tables; users=4, sessions=3, owner_guard=0, auth_attempts=0, trade_open_rate_limits=0. `rows_written=0`; `changed_db=false`.
- Evidence: `evidence/auth-profile-patch-ab-20261213-0353wib.md`.


## Run 108 — Admin target-role candidate validation

- PR #40 exact head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`; Actions #597 / run `49023168432`: validation SUCCESS; existing D1 migrations applied locally, export/restore to isolated SQLite passed, and `npm run check && npm test` reported 420/420 pass, 0 failed. Production deploy job SKIPPED.
- Candidate tests cover Admin/Owner target rejection, Member adjustment success and role-change race with no ledger/idempotency/audit writes.
- Current main remains unchanged and lacks the target-role predicate. This CI result validates the candidate only.
- Task 107 profile PATCH test commit `8556284e2aee6dab343f7d1ea2d26c6b32490ec2` remains without exact-head Actions status; parent CI #601 does not include it.
- Evidence: `evidence/auth-admin-wallet-target-role-20261213-0354wib.md`.


## Run 109 — Owner bootstrap readiness check

- Refreshed Worker settings through GET: only Admin username/password and Google client ID/secret secret bindings are present; no bootstrap key or Owner credential bindings. Values were not retrieved.
- Read-only D1 role counts show 1 active Admin, 3 active Members and no Owner; `owner_guard` count is zero.
- PR #40 candidate bootstrap tests were included in CI #597, whose validation job passed 420/420; local D1 migrations/export/restore passed and deployment was skipped.
- Production bootstrap was not invoked; no secret, role, session, guard, or D1 state changed.
- Evidence: `evidence/owner-bootstrap-production-readiness-20261213-0355wib.md`.


## Run 110 — public MOU signature QA evidence

- PR #40 exact candidate head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`, CI #597 / `49023168432`: subtest 115 valid signature success passed; subtest 116 single-use replay rejection passed; subtest 117 invalid signature no-mutation passed. Full suite 420/420; local D1 migration/export/restore passed; deploy skipped.
- Production `mou_documents` read-only status query returned no rows, so a positive live MOU link is unavailable. The existing production route smoke only proves the invalid UUID 404.
- No live signing POST was sent; no production document, signature, audit or D1 state was changed.
- Evidence: `evidence/public-mou-signature-flow-20261213-0356wib.md`.


### Run 107 CI close-out — exact profile PATCH candidate head

- PR #41 exact head `8556284e2aee6dab343f7d1ea2d26c6b32490ec2`, Actions #602 / `49025176121`: validate job SUCCESS; `npm run check` PASS; `npm test` **353/353 PASS**, zero failures and zero skipped; deploy job SKIPPED.
- Log explicitly records test 116 `Member profile PATCH binds the update and audit actor to session owner, ignoring foreign user_id fields` as PASS.
- This supersedes the earlier PENDING status for task 107. No production deployment.


## Run 112 — D1 time-travel and Worker rollback inventory — 2026-12-13T04:02:40+07:00

- D1 `biner-db` GET current Time Travel bookmark succeeded. The bookmark token is withheld from the report. Cloudflare API schema confirms a restore endpoint accepts a bookmark or timestamp and returns the previous bookmark for undo.
- No production restore, export/import or D1 mutation was performed. Retention window and production restore RTO/RPO remain BELUM DIKETAHUI.
- Worker v65 active deployment `96b26110-9432-4d9d-915b-2e7193fd9c54` / version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`; previous deployment `37de8b00-b381-4313-b99f-d1671c47bffd` / v64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7` remains retrievable through GET.
- No rollback or deployment action was performed. Recovery primitives exist, but production restore/rollback rehearsal is not proven.
- Evidence: `evidence/backup-rollback-capability-20261213-0402wib.md`.


## Run 113 — deployment event gate and rollback workflow

- Current-main `.github/workflows/deploy.yml` blob `396d8d33421a8c761d3e393ef58e08acd7ce5dc1`: push-to-main, PR-to-main, and workflow_dispatch triggers. Validation always runs; production deploy is gated to push/workflow_dispatch on `refs/heads/main`. PR deployment is skipped.
- Current-main validation runs source packing, install, `npm run check` and `npm test`; it does not apply local D1 migrations or export/restore the database. `package.json` has `db:local` and `db:remote`, but neither is invoked by this workflow.
- PR #40 candidate workflow blob `61b723f58074d871ff9315348fa06da1a9e59fed` adds isolated local D1 migration, export/restore into SQLite, required-table/22-migration/FK checks; CI #597 passed 420/420 and deploy skipped.
- No explicit rollback job/script/runbook found. Cloudflare API can create a new deployment with a 100% version target; v64 remains retrievable. D1 Time Travel bookmark exists, but no restore was performed.
- Branch protection and required-review enforcement remain BELUM DIKETAHUI.
- Evidence: `evidence/deployment-workflow-rollback-20261213-0402wib.md`.


## Run 114 — GitHub change-control and environment gates

- Repository metadata: public, default branch `main`, not archived; connected principal has Admin permission; auto-merge disabled.
- PR review inventory: #40, #41 and #42 each have zero submitted reviews at capture; all remain open/unmerged.
- Main deployment workflow has no `environment:` declaration, so no environment-level required-review gate is defined in the workflow. It references only secret names `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, `CLOUDFLARE_TOKEN`; values were not read.
- Branch protection/rulesets, required checks, required approving review count, CODEOWNERS enforcement and bypass actors are BELUM DIKETAHUI because the available connector does not expose those endpoints.
- Evidence: `evidence/deployment-change-control-20261213-0402wib.md`.


## Run 116 — PR #38 candidate outcome QA

- Exact candidate head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0`, Actions #544 / `48880864972`: local D1 migrations, Koin provisioning/immutable ledger and expiry-state-machine steps passed; `npm run check` PASS; `npm test` **405/405 PASS**; deploy job SKIPPED.
- CI test 92 proves scheduler stays fail-closed while readiness is false. Tests 121–123 explicitly pass market-direction HYBRID_5M outcome, expiry-policy fallback and stale/missing-feed `VOID_REFUNDED` behavior. These tests conflict with the active visual-only/no-auto-refund requirements; CI green is not spec acceptance.
- Source/schema mismatches are documented in the evidence file; no production change.


## Run 120 — Admin Koin write tests

- PR #38 CI #544 includes Admin credit tests: success/atomic ledger and house counter-entry, idempotent replay, idempotency payload mismatch, rollback after later audit failure, and Admin/Owner target rejection.
- No dedicated integration test found for `savePolicy`/pause Global writes, policy actor/reason audit, effective-time scheduling or policy idempotency.
- Candidate Admin credit/policy writes are not blocked by `KOIN_ROUND_ENGINE_READY=false`; this is a deployment risk while Gate 0 is NO-GO. No write endpoint was called.
- Evidence: `evidence/admin-koin-write-surface-20261213-0407wib.md`.


## Run 121 — Member A/B resource coverage

- PR #38 Koin tests verify summary binds Member A and round-list query binds Member A, but no Member B fixture or foreign round-detail tampering assertion exists; history A/B is also missing.
- PR #41 profile/notification A/B suite passed exact-head CI #602 (353/353), including profile PATCH actor/target ownership. Candidate remains unmerged.
- Koin stats endpoint/test is absent.
- Evidence: `evidence/koin-member-resource-ownership-20261213-0407wib.md`.


## Run 122 — Koin session role test coverage

- Candidate tests directly verify Member/Admin handler role rejection, but do not exercise the Worker fetch handler's actual cookie namespace selection for `/api/koin/*` and `/api/admin/koin/*`.
- Current main uses separate Member/Admin/Owner cookies; PR #38 candidate preserves that selector before calling Koin API.
- Owner access to Admin Winrate is not specified; no assumption is made.
- Evidence: `evidence/koin-session-route-consistency-20261213-0408wib.md`.


## Run 123 — retry/idempotency test evidence

- PR #41 exact head `8556284e2aee6dab343f7d1ea2d26c6b32490ec2`, CI #602 353/353 includes D1 batch-failure cleanup and profile/notification A/B tests; deploy skipped.
- PR #38 exact head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0`, CI #544 405/405 includes Admin credit idempotent replay/payload mismatch/rollback and settlement state fail-closed tests; deploy skipped.
- Neither suite tests current-main generic stale PROCESSING recovery after process crash, provider orphan invoice recovery, Koin settlement after restart, or Koin policy-write idempotency.
- Evidence: `evidence/api-retry-idempotency-20261213-0409wib.md`.


## Run 124 — API rate-limit/CORS security baseline

- Cloudflare Rulesets API read-only check: only leaked-credential rule is enabled at 5 requests/10s, 10s block; no general rate-limit rule.
- Worker auth lockout is 8 failures/15m; trade-open 30/60s per user. Both return 429 without Retry-After; trade helper's retryAfter is not surfaced.
- Public MOU and Dipay callback have payload/signature controls but no rate limiter. Candidate Koin routes have idempotency but no request-rate limiter.
- No Access-Control-Allow headers or OPTIONS handler; API preflight returns 404.
- Evidence: `evidence/api-rate-limit-cors-20261213-0410wib.md`.


## Run 126 — exact-head Owner bootstrap CI and isolated D1 proof

- PR #40 exact head: `7b549b1e10045999cd7cf42fd98735a8fec07fc2`; Actions run #597 (`49023168432`) completed SUCCESS.
- Validation job passed source packing, dependency install, 22 existing migrations against isolated local D1, local D1 export/restore into isolated SQLite, and foreign-key validation: 19 tables, 22 migrations, zero FK violations.
- Exact run log for `npm run check && npm test`: 420 tests, 420 passed, zero failed. Production deploy job: SKIPPED.
- Runtime QA covers Member-cookie bootstrap, separate Owner cookie, same-Member guard recovery, Admin/second-owner rejection, missing/wrong key fail-closed, and rollback after audit/session batch failure. Local-D1 integration uses synthetic QA identities and isolated database only.
- PR #40 remains draft/open/unmerged and has no submitted review. Worker v65 remains deployed at 100%; no deployment or production D1 mutation was performed.
- Current production Worker settings lack bootstrap-key and Owner credential bindings; Owner row and owner_guard are absent. Candidate CI does not close production Owner readiness.
- Evidence: `evidence/owner-bootstrap-regression-20261213-0428wib.md`.

**Next exact task:** `G0-KOIN-CANDIDATE-CURRENT-HEAD-127`.


## Run 127 — candidate CI refresh and unverified latest Koin gate

- PR #38 no-auto-refund candidate head `42fcff60dd429e48fe5d515a8de20086643b330f`; Actions run #638 (`49034835373`) completed SUCCESS. Exact log: 412 tests, 412 passed, 0 failed. Local D1 migration, Koin account provisioning/immutable ledger and round state-machine/technical-refund checks passed. Production deploy job SKIPPED.
- PR #38 latest head `aa10e42eb432f8d420c175601a0eba90646d6c7a` adds Admin write readiness gating and tests; no workflow run is currently associated with this exact head. Treat this patch as unverified until a fresh CI run proves it.
- PR #44 latest head `4fd7d30d682a82e0c5e4e4f55635f35627b8d7e3`; Actions run #648 (`49035043264`) completed SUCCESS. Exact log: 359 tests, 359 passed, 0 failed. Legacy runtime tests explicitly opt in; production/default legacy route mode remains disabled. Production deploy job SKIPPED.
- Previous PR #44 run #637 had 36/359 failures from legacy runtime tests that did not opt into the retired endpoints. The latest head corrected test mode and config reporting; #648 is green.
- Both candidate PRs remain unmerged. No production Worker deployment, D1 migration, backup/restore, user provisioning, balance, ledger, round or settlement mutation occurred.
- Evidence: `evidence/koin-technical-state-no-auto-refund-20261213-0533wib.md`.

## Run 128 candidate CI refresh — 2026-12-13T06:23:24+07:00

- PR #38 remains draft/unmerged. Current head `daf7863721870d19c1e8f2a383d506002a3b1f90` contains a strict Admin write readiness regression test. No Actions run was returned for this exact head at capture time.
- Actions #638 passed 412/412 on earlier commit `42fcff60dd429e48fe5d515a8de20086643b330f`; this is historical evidence only and does not certify the new test commit.
- PR #47 is closed/unmerged. Latest inspected run #659 failed the user-flow parity assertion; deploy job was skipped. No PR #47 code was merged or deployed.
- No production Worker deploy, D1 migration/write, backup restore, user provisioning, or rollback was performed.
- Gate 0 release status remains NO-GO until exact-head CI, technical recovery, public baseline provenance, external consumer inventory, auth isolation, and rollback evidence are complete.

## Run 129 — PR #47 production deployment and PR #38 candidate status — 2026-12-13T06:29:30+07:00

- PR #47 merged as `431a01a8738d7545fa4ba40d4486e43927562db0`.
- Actions #661: source validation SUCCESS; production Worker deploy SUCCESS. Active deployment `28c72031-a199-4df6-a508-f96a502fe7d3`, version `e351eadc-1f96-475b-b238-1576beef7673`, 100% traffic.
- The merge physically removed retired backend handlers/helpers and obsolete tests; no public/auth UI or legal-page source changed. Existing 410 guard remains. D1 migration/schema unchanged.
- PR #38 remains draft/unmerged/non-mergeable against stale base `1f05f2d`; head `daf7863721870d19c1e8f2a383d506002a3b1f90`. Exact-head CI not found. Prior #638 result is for a different commit.
- This run did not merge or deploy. The production deployment is recorded as an external merge/CI event. No rollback was attempted; no public regression is proven.

## Run 130 — Owner bootstrap candidate CI

- PR #48: `fix(auth): restore atomic Owner bootstrap from Member session`, head `039bbe00d32d53b0d9d3f55edf6220044b4eaaaa`, base current main `431a01a8738d7545fa4ba40d4486e43927562db0`, mergeable=true.
- Added seven synthetic runtime regression tests. GitHub Actions #662 validate job is in progress; no exact-head result yet.
- No deployment job, production secret change, D1 write/migration, user provisioning, or Owner bootstrap was performed.
- Current production Worker remains at PR #47 deployment/version `28c72031` / `e351eadc`.

## Run 131 — PR #48 exact-head validation

- PR #48 head `61db253f8c0a0daca4710d13e8a6a7d451403ac8`.
- Actions #662 failed one stale static assertion in `tests/audit-context.test.mjs`; updated it to assert the atomic audit batch.
- Actions #663 PASS: `npm run source:pack`, dependency install, `npm run check`, `npm test`; 290 passed, 0 failed. Deploy job SKIPPED (pull_request event).
- PR #48 remains open and unmerged. Production Owner secret remains absent; no secret was set.

## Run 132 — PR #48 profile ownership regression

- PR #48 exact head `e5f8a73a251948c3a92c9ac3fc8678897fbfaec5`.
- Actions #665 validation PASS: source pack, install, `npm run check`, `npm test`; 293 passed, 0 failed. Deploy job skipped.
- New profile A/B tests pass alongside the existing notification A/B runtime suite.
- Koin resource A/B tests remain unavailable in production because Koin endpoints/schema are not deployed.

## Run 133 — API and zone security configuration

- Worker response security headers and CSP mapped from current main.
- Auth rate limiting: 8 failed attempts / 15 minutes; no global API rate limit; no Retry-After header.
- Cloudflare zone settings read-only: HSTS disabled, Always Use HTTPS off, SSL Full. No setting was changed.
- No production deployment, D1 write, secret change, or rollback was performed by this audit.

## Run 134 — D1 Time Travel and rollback readiness

- D1 API Time Travel bookmark GET succeeded for `biner-db`; current bookmark recorded in `evidence/d1-time-travel-and-release-rollback-20261213-0638wib.md`.
- Cloudflare D1 export/import and Time Travel restore endpoints exist. No export/import/restore was executed. Retention period and restore success remain BELUM DIKETAHUI.
- Repository has 22 forward migrations only. No backup/restore or reverse-migration script found.
- `package.json` `source:restore` is source packing, not DB restore. `db:remote` applies migrations; not run.
- Deployment workflow has validate/deploy only; no rollback job. Previous validated Worker commit/version can be redeployed, but no rollback rehearsal exists.

## Run 136 PR #49/50/51 release refresh

- PR #49 merge `109877939349191b5951fd765bf57c581642762e`; Actions #667 validation PASS and existing Worker deploy PASS; active Worker version `86341029-6c4e-4b1a-9c61-1e2f09ccecb0`.
- PR #50 Member notification poller fix: Actions #668 PASS, 287/287; deploy SKIPPED.
- PR #51 Owner bootstrap fix is based on current main; Actions #669 validation in progress; deploy must remain skipped.
- D1 post-PR #49 remains 22 migrations, no Koin schema; all SELECT-only.

## Run 137 — current-main candidate validation

- PR #51 Owner bootstrap fix: Actions #669 PASS, `npm run check` + `npm test`, 294/294; deploy SKIPPED.
- PR #50 Member notification poller fix: Actions #668 PASS, 287/287; deploy SKIPPED.
- PR #48 closed unmerged as superseded; no production merge/deploy from the Owner bootstrap candidate.
- Both candidate PRs remain open and unmerged.


## Run 138 — exact-head CI and release check

PR #38 latest head `daf7863721870d19c1e8f2a383d506002a3b1f90` returned no associated pull_request workflow runs and no combined commit statuses. The candidate workflow declares pull_request validation and limits production deployment to push/workflow_dispatch on main, but no exact-head validation result is available. Current branch comparison is diverged: 125 commits ahead and 11 behind main; PR mergeable=false. A local clone attempt could not resolve github.com in this execution environment, so `npm run check` / `npm test` were not run locally. Treat latest Admin gate as CI UNKNOWN, not PASS.


## Run 140 — QA and release revalidation

- Current main Actions #667: `npm run check` PASS; `npm test` 284/284 PASS; existing Worker deploy succeeded.
- PR #50 Actions #668: 287/287 PASS; deploy skipped. PR #51 Actions #669: 294/294 PASS; deploy skipped. Both candidates remain open/unmerged.
- HSTS disabled and Always Use HTTPS off. D1 restore and Worker rollback rehearsal remain unproven.
- Browser Rendering screenshot was rate-limited (HTTP 429); no new screenshot artifact created.
- No production code/config/schema/data/secret/deployment change.
- Evidence: `evidence/gate0-run140-current-main-domain-d1-ui-qa-20261213-0732wib.md`.

## Run 141 — live public QA and CI revalidation

- Cloudflare Browser Run / Playwright: 38 source-derived GET routes, 37×200 + one expected MOU 410, zero errors; 22/22 static assets 200. Seven mobile 390×844 screenshots plus one desktop 1440×1000 screenshot captured with SHA-256 in `evidence/public/public-screenshot-set-run141-20261213-0840wib.json`.
- Main Actions #667: validate PASS and production Worker deploy PASS; 284/284 tests. PR #50 Actions #668: validate PASS, 287/287, deploy skipped. PR #51 Actions #669: validate PASS, 294/294, deploy skipped.
- Local `npm run check`/`npm test` were not run because this execution container cannot resolve GitHub DNS for a local clone; exact-commit GitHub Actions results are available.
- D1 backup/restore drill and production Worker rollback rehearsal remain BELUM DIKETAHUI. Zone HSTS disabled and Always Use HTTPS off. No production settings were changed.
- Evidence: `evidence/gate0-run141-live-public-d1-market-20261213-0837wib.md`.

## Run 141 — D1 Time Travel recovery readiness

- D1 database version is `production`; read-only current bookmark retrieval and historical bookmark retrieval for `2026-12-12T23:00:00Z` both succeeded.
- Cloudflare documents Time Travel as always-on for production D1; retention is 7 days (Free) or 30 days (Paid), but account plan tier is BELUM DIKETAHUI. Restore overwrites the database in place and cancels in-flight work; no production restore was attempted.
- Time Travel availability: PASS. Non-production restore rehearsal and rollback proof: PARTIAL / BELUM DIKETAHUI. Next task `G0-LOCAL-D1-RESTORE-REHEARSAL-143`.
- Evidence: `evidence/gate0-d1-time-travel-readiness-run141.md`. Official reference: https://developers.cloudflare.com/d1/reference/time-travel/.

## Run 141 — local restore tooling blocker

- Runtime has Node.js 22.16.0/npm 10.9.2 but no Wrangler, no sqlite3 CLI, no repository worktree, no `.git`, and no `node_modules`. Container GitHub DNS resolution failed, so a local D1 restore drill cannot run here.
- No separate QA D1 was specified; production `biner-db` remains read-only. This is an environment blocker, not evidence that Time Travel is unavailable.
- Evidence: `evidence/gate0-local-d1-restore-tooling-run141.md`.

## Run 142 — isolated local D1 migration/export/restore rehearsal

- Current `main` workflow `.github/workflows/deploy.yml` (blob `396d8d33421a8c761d3e393ef58e08acd7ce5dc1`) does not run D1 migration/export/restore. It runs source packaging, dependency install, `npm run check`, and `npm test`.
- Candidate PR #40 adds `npm run db:local` and `npx wrangler d1 export biner-db --local`, then restores the SQL dump into an in-memory SQLite database. Candidate workflow blob: `61b723f58074d871ff9315348fa06da1a9e59fed`.
- PR #40 head `7b549b1e10045999cd7cf42fd98735a8fec07fc2` remains DRAFT/OPEN/UNMERGED and mergeable=false at inspection. Actions #597 / run ID `49023168432` validated merge ref `393c037156a9ed21354271acbc3ec235f41fc4ec`.
- CI log confirms Wrangler `Resource location: local`; local state path `.wrangler/state/v3/d1`; 22 migrations applied; export restored to isolated SQLite with 19 tables, 22 migration rows, and 0 foreign-key violations.
- The same validation job passed `npm run check && npm test`: 420/420 tests, 0 failures, 0 skipped. Production deploy job was SKIPPED.
- **Status:** local synthetic D1 restore rehearsal PASS at candidate-CI level. Main CI coverage is absent until the candidate workflow is accepted. This test is a fresh local migration/export/SQLite restore, not a production D1 backup or Time Travel restore.
- Production Time Travel restore, retention tier, RTO/RPO, Worker rollback rehearsal, and current-main restore CI remain unverified. No production D1 export/import, restore, write, migration, Worker deployment, or traffic change occurred.
- Evidence: `evidence/gate0-local-d1-restore-ci-run142.md`.

## Run 143 — Worker rollback candidate precheck

- Cloudflare read-only version/deployment inspection confirms current v71 and previous v70 candidate use the same D1 UUID/binding, runtime compatibility date/flags, usage model, and secret binding names.
- Current main commit `109877939349191b5951fd765bf57c581642762e` is a direct child of `431a01a8738d7545fa4ba40d4486e43927562db0`; the intervening commit changed source/UI and tests only, with no migration/schema file.
- Exact source commit association for v70 is BELUM DIKETAHUI because version metadata exposes no Git SHA. Operational rollback was not run; no traffic shift or deployment mutation was made.
- **Status:** rollback binding/runtime precheck PASS; schema compatibility precheck PASS WITH LIMITATION; operational rollback NOT RUN.
- Evidence: `evidence/gate0-worker-rollback-compatibility-run143-20261213.md`.

### Owner bootstrap recovery candidate — exact-head CI

- PR #51 head `e869fbe3b8240e1e6fcb12de291bc4f512514f26`, Actions Run #675 / `49061799388`: validation SUCCESS, `npm run check` PASS, `npm test` 297/297 PASS (0 failed), including the three new recovery/guard/key regression tests.
- Existing Worker deploy job was SKIPPED. This is candidate CI only; no merge, secret change, Owner provisioning, or production deployment.
- Codex re-review was requested after the fix; review state remains pending.

## Run 143 — production D1 export and retrieval

- Cloudflare D1 `d1`-compatibility export completed and uploaded one SQL part. The returned signed URL could not be retrieved: direct fetch returned HTTP 403; R2 bucket-list API returned 403 code `10042` because R2 is not enabled. Container DNS to the R2 host also failed.
- Post-export D1 SELECT succeeded with 22 migrations; `rows_written=0`, `changed_db=false`.
- **Status:** production export completion PASS; artifact retrieval and isolated import/restore BLOCKED. No production Time Travel restore was attempted and no R2/D1 resource was created.
- Evidence: `evidence/gate0-production-d1-export-restore-blocker-run143-20261213.md`.

### Owner bootstrap SQL semantics — isolated SQLite

- In-memory SQLite rehearsal with synthetic rows verified initial promotion, conditional audit/session insertion, lost-response replacement session, and mismatched-guard rejection.
- Result PASS for SQLite statement semantics; not a D1-local integration test. PR #51 exact-head CI remains the application-level test evidence.
- Evidence: `evidence/gate0-owner-bootstrap-sqlite-semantics-run143-20261213.md`.

## Run 143 — Owner bootstrap D1 integration QA

- PR #51 exact-head Actions #682 / run ID `49063521908`: validation SUCCESS.
- `npm run check` PASS; `npm test` 298/298 PASS; local-D1 lost-response recovery integration PASS.
- Test uses existing `biner-db` binding with `--local), synthetic Member identities and synthetic bootstrap key; cleanup runs in `finally`.
- Deploy existing BINER Worker job SKIPPED. No production D1 writes, Owner provisioning, secrets, or traffic changes.
- Evidence: `evidence/gate0-owner-bootstrap-local-d1-recovery-run143-20261213.md`.

## Run 144 — Worker rollback compatibility and UI regression validation

- Current Worker v71 and previous v70 have matching runtime metadata, D1 binding identity, secret binding names, and migration compatibility. GitHub deployment runs #661 and #667 correlate the versions with main commits `431a01a` and `1098779`; the intervening commit changes no migration file.
- v70 is not a safe product rollback: it predates PR #49 and would restore removed MOU and legacy finance/Dipay UI polling/submission paths. Those backend endpoints are retired; the UI affordances violate the final non-cash boundary. No operational rollback or traffic shift was performed.
- Cloudflare rollback would create a new Worker deployment referencing the old version at 100%; the force bypass was not used. Preview URLs are disabled, so version-preview smoke testing is unavailable.
- PR #53 account-settings regression fix: exact-head Actions #684 passed source packing, `npm run check`, and `npm test` 290/290. Deploy job skipped. Fresh Codex re-review requested; pending.
- D1 SELECT-only recheck: 22 migrations; latest `0022_dipay_qris_invoices.sql`; rows_written=0; changed_db=false.
- Production rollback, Time Travel restore, and RTO/RPO remain unverified. No production deployment, D1 write, migration, secret/config change, or traffic shift.
- Evidence: `evidence/gate0-run144-worker-rollback-and-member-account-settings-20261213.md`.

## Owner bootstrap candidate review — PR #51

- Exact current-main candidate head `c640658e57fecd1a0db74ae7f99360ef7f79c5f3`; Actions #682 passed `npm run check`, `npm test` 298/298, and local-D1 lost-response recovery integration.
- Fresh Codex re-review completed with no findings. PR remains open/unmerged and deploy skipped.
- This closes the candidate-code review finding only; production Owner account/guard/bootstrap credential readiness remains unverified and Gate 0 NO-GO.

## Run 145 — PR #53 exact-head review and CI close-out

- PR #53 head 822605cb30b1c234dcf906d1e845f4bb05ccdf84, based on current main 109877939349191b5951fd765bf57c581642762e.
- Actions #684 / run ID 49064175642: validation SUCCESS; npm run check PASS; npm test 290/290 PASS, 0 failures and 0 skips. Local-D1 non-cash legacy-route integration test PASS.
- Deploy existing BINER Worker job SKIPPED. PR remains open, mergeable, unmerged and undeployed.
- Fresh Codex re-review on exact head: no major issues. Prior P2 account-settings thread resolved/outdated.
- Source preservation checks: publicLandingView() identical, authView() identical, and entire src/index.js identical to current main.
- This closes candidate review/CI only; it does not establish Gate 0 GO or authorize merge/deployment.
- Evidence: evidence/gate0-run145-pr53-review-d1-schema-20261213.md.

## Run 145 — D1 export/restore alternative search

- GitHub Actions runs #597 (PR #40), #682 (PR #51), and #684 (PR #53) have no retained workflow artifacts.
- PR #40 is a stale-base draft and mergeable=false; its local restore CI is not a reusable production-export artifact.
- Cloudflare OpenAPI exposes D1 export as a POST that returns a one-hour signed download URL; no alternate export-byte stream endpoint is defined.
- D1 import uses an R2 presigned upload URL followed by ingest/poll. The previously observed R2/signed URL HTTP 403 therefore blocks both artifact retrieval and the normal import path.
- No new export/import was started. No R2 or D1 resource was created; no production restore attempted.
- Safe isolated production-export restore rehearsal remains unavailable with existing verified resources.
- Evidence: evidence/gate0-d1-restore-artifact-search-run145-20261213.md.

## Run 145 — Owner bootstrap candidate QA

- PR #51 exact head c640658e57fecd1a0db74ae7f99360ef7f79c5f3; Actions #682 / run ID 49063521908 validation SUCCESS.
- npm run check PASS; npm test 298/298 PASS, 0 failures and 0 skips.
- Local-D1 integration test simulating lost Set-Cookie response, same-owner recovery, different-Member rejection and invalid-key rejection PASS.
- Deploy existing BINER Worker job SKIPPED; PR remains open/unmerged.
- Fresh Codex code review reports no major issues; prior P2 thread resolved/outdated. Separate security review requested (comment 7666066909), pending.
- Evidence: evidence/gate0-owner-bootstrap-role-isolation-run145-20261213.md.


## Run 146 — Owner bootstrap security regression

- PR #51 head `8a77e0e793abb974735a36895faab6e60f8a84e2`; exact base main `109877939349191b5951fd765bf57c581642762e`.
- GitHub Actions run `49072063376`, validation job `150947739387`: `npm run check` PASS; `npm test` 300/300 PASS; failures 0; skipped 0.
- Local-D1 integration verifies paused first-time promotion rejection, same-Owner recovery while paused, lost-Set-Cookie recovery, second-Member rejection, and eight failed bootstrap-key guesses followed by a 429 response.
- Deploy existing BINER Worker job: SKIPPED. PR #51 remains open, unmerged and undeployed.
- Both P2 review threads were resolved after exact-head CI. Fresh Codex review requested against the new head; independent review result pending.
- Evidence: `evidence/gate0-owner-bootstrap-security-hardening-run146-20261213.md`.


## Run 147 — Owner atomic-admission CI

- PR #51 exact head: `162967922317030fb924d32fb0e8af4734d75626`, base main `109877939349191b5951fd765bf57c581642762e`.
- GitHub Actions run #687 / `49076559159`: validation job success.
- `npm run check`: PASS.
- `npm test`: 301/301 PASS, 0 failures, 0 skipped.
- Runtime test covers 24 concurrent guesses and asserts exactly 8 key comparisons plus 16 429 rejections.
- Local-D1 integration covers the same burst and persisted IP/user attempt counters.
- Existing Worker deployment job: SKIPPED. PR remains open/unmerged/undeployed.
- P2 review thread for non-atomic admission resolved after exact-head CI. Fresh Codex security review requested; result pending.
- Evidence: `evidence/gate0-run147-owner-atomic-admission-d1-time-travel-20261213.md`.


## Run 147 — final API isolation candidate CI

- PR #51 final candidate head at capture: `6368102e352ae2b95e9a205746b0de64e0cc1574`.
- GitHub Actions #689 / `49077069082`: validation SUCCESS; `npm run check` PASS; `npm test` 305/305 PASS; failures=0; skipped=0.
- Added A/B notification ownership tests and retained Member-session role isolation after Owner promotion: PASS.
- Local-D1 Owner bootstrap integration and concurrent 24-request rate-limit burst: PASS.
- Existing Worker deploy job: SKIPPED; PR remains open/unmerged/undeployed.
- Fresh Codex security review requested in comment `7667506004`; pending.
- Evidence: `evidence/gate0-run147-api-session-role-isolation-map-20261213.md`.


## Run 148 — exact-head CI pending

- PR #51 head updated to `63dce1a15a47377b7f229ca6c453ea72f9314a38` with duplicate-Owner prevention and runtime/local-D1 regression tests.
- Actions run `49081794046` started for the exact head; validation was IN_PROGRESS at capture. Previous parent head `6368102...` passed check and 305/305 tests plus local-D1 integration; this is not evidence for the new head.
- Worker deployment is not requested or authorized; PR workflow deploy job must remain skipped.
- Fresh security review requested at comment `7668175910`; pending.
- Evidence: `evidence/gate0-run148-legacy-owner-singleton-guard-fix-20261213.md`.


## Run 148 — CI completion for Owner duplicate-prevention candidate

- Exact PR head `63dce1a15a47377b7f229ca6c453ea72f9314a38`.
- GitHub Actions run `49081794046`: validation SUCCESS; `npm run check` PASS; `npm test` 306/306 PASS (0 failures, 0 skipped); local-D1 integration subtest `Owner bootstrap recovers a lost Set-Cookie response on local D1 without changing guard ownership` PASS, including the new legacy Owner/no-guard scenario; deploy existing Worker job SKIPPED.
- The new runtime regression is test 116 and passed; full test suite ended at 306/306.
- Fresh Codex security review requested at PR comment `7668175910`; pending. The review thread for duplicate Owner remains unresolved until independent review confirms the fix.
- Run URL: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49081794046
- Evidence: `evidence/gate0-run148-legacy-owner-singleton-guard-fix-20261213.md`.


## Run 148 — D1 recovery capability recheck

- D1 database inventory: no separate BINER QA D1 exists; only existing `biner-db` is associated with BINER.
- Current and historical D1 Time Travel bookmarks are readable. No restore endpoint was invoked.
- R2 list API returned HTTP 403, code 10042, requiring R2 enablement. No R2 bucket was created or enabled.
- Local D1 migration/restore CI evidence remains valid for isolated local SQLite only; it does not establish production export/restore capability.
- Production D1 restore drill, backup retention, and RTO/RPO remain BELUM DIKETAHUI. No production D1 writes or deployment occurred.


## Run 149 — exact-head Owner singleton CI

- PR #51 exact head: `d659920b510542b590155abdc04a420f1619d11e`.
- GitHub Actions run **703 / 49088044036**: validation SUCCESS; `npm run check` PASS; `npm test` **313/313 PASS**, 0 failures, 0 skipped; dedicated Owner local-D1 integration PASS; production Worker deployment SKIPPED.
- Runtime regression cases cover guarded Owner reuse, one legacy Owner adoption, duplicate/mismatched guard fail-closed behavior, and concurrent dedicated logins.
- Previous intermediate run 702 failed only in test cleanup because audit logs are immutable. The integration now uses a disposable isolated D1 persistence directory and removes the directory as a whole; it does not delete audit rows.
- Fresh Codex review requested on exact head in PR comment `7669091462`; pending. P2 thread not yet resolved.
- Evidence: `evidence/gate0-run149-dedicated-owner-login-singleton-d1-catalog-20261213.md`.

## Run 150 — Owner bootstrap local-D1 isolation candidate

- PR #51 candidate head `248841a585acf613ea67a2dbb2373bde907dc18a`; changed only `tests/owner-bootstrap-recovery-local-d1.integration.test.mjs`.
- The bootstrap-recovery integration now uses a unique disposable Wrangler `--persist-to` directory for migrations, SQL commands, query helpers, and `wrangler dev`. The test discards that directory as a unit and does not attempt to delete immutable audit rows.
- GitHub Actions run #49092701854: `npm run check` PASS; `npm test` 313/313 PASS, 0 failures, 0 skipped; both local-D1 integration tests PASS; production deployment SKIPPED.
- Fresh Codex review requested on exact head in PR comment `7669777367`; pending.
- Package manifest integrity: 64/64 payload hashes and byte lengths PASS.
- Production D1 recheck used SELECT only: 22 migrations; no Koin schema; users=4, Owners=0, owner_guard=0, wallets=18, ledger=0, positions=0, sessions=3; `rows_written=0`, `changed_db=false`.
- No build/lint/typecheck script exists in current `package.json`; available scripts are `check` and `test`.
- Production deployment job was skipped. No public/auth pages, Worker, D1, balances, ledger, rounds, settlements, users, sessions, or secrets changed.


## Run 151 — exact-head Owner candidate CI and review

- PR #51 head `248841a585acf613ea67a2dbb2373bde907dc18a`, based on production main `109877939349191b5951fd765bf57c581642762e`.
- Actions run `49092701854`: `npm run check` PASS; `npm test` 313/313 PASS; zero failures, zero skips; two local-D1 integration tests PASS; Worker deployment SKIPPED.
- Codex general review of this exact head returned “Didn't find any major issues.” This does not replace an explicit security review; that request remains pending.
- Candidate remains open/unmerged/undeployed. Production Owner secret binding names are absent and live Owner/owner_guard counts remain zero.
- Production D1 read-only queries report `rows_written=0`, `changed_db=false`; no production changes.
- Evidence: `evidence/run151-live-worker-d1-and-pr-review-20261213.md`.


## Run 151 addendum — evidence PR validation

- PR #52 exact head `f31935f1365743a835cc8799107ffc70abbe487a`: Actions Biner CI `49098302557` SUCCESS; `npm run check` PASS; `npm test` 284/284 PASS; production deploy job SKIPPED.
- Local v70 runtime rollback rehearsal `49098302554` SUCCESS: isolated local D1 rebuilt from v70 migrations, local Worker health/config and public route checks PASS, retired legacy API routes returned expected HTTP 410. This does not establish production traffic rollback or D1-native import.
- PR #51 exact head `248841a...` still has 313/313 CI PASS and general Codex review with no major issues; explicit security review requested and pending.
- PR #52 re-review requested after correcting the two P2 documentation findings; result pending.
- No production Worker, D1, user, balance, ledger, round, settlement or secret changes.


## Run 152 — candidate CI and rollback rehearsal revalidation

- PR #52 docs-only candidate exact head 3977e4da9b74f7df130db63fcef82d0e39fea67b: Actions validation run 49103700947 SUCCESS; npm run check PASS; npm test 284/284 PASS; production deploy job SKIPPED.
- PR #52 local v70 rollback rehearsal run 49103700952 SUCCESS. It remains an isolated local Worker + local D1 rehearsal, not production traffic rollback or D1-native restore.
- Codex exact-head general review found no major issues; all four inline review threads were resolved.
- PR #51 Owner candidate exact head 248841a585acf613ea67a2dbb2373bde907dc18a: Actions 49092701854 SUCCESS; npm run check PASS; npm test 313/313 PASS; isolated local-D1 integrations PASS; deployment SKIPPED. General review clean; explicit security review remains pending.
- Neither candidate is merged or deployed. Production Worker v71 remains at 100%; production D1 remains unchanged.
- Overall Gate 0 remains NO-GO because security review/production Owner readiness, Koin implementation, market/public acceptance, D1-native restore and production rollback remain incomplete.

## Run 153 — exact-head CI and rollback evidence

- PR #51 exact head `248841a585acf613ea67a2dbb2373bde907dc18a`: Actions `49092701854` SUCCESS; `npm run check` PASS; `npm test` 313/313 PASS; isolated local-D1 integration PASS; production deployment SKIPPED. General code review clean; explicit security-review status remains null.
- PR #52 exact head `3977e4da9b74f7df130db63fcef82d0e39fea67b`: validation `49103700947` SUCCESS; `npm run check` PASS; `npm test` 284/284 PASS; production deployment SKIPPED.
- PR #52 local v70 rollback rehearsal `49103700952` SUCCESS on isolated local Worker + local D1. It does not prove production traffic rollback or D1-native restore.
- Both PRs remain OPEN/unmerged/undeployed. Production Worker v71 remains unchanged.
- Evidence: `evidence/run153-live-cloudflare-d1-and-pr-review-20261213.md`.
- Gate 0 remains NO-GO; production release not authorized.


## Run 154 — current main and candidate validation state

- Main commit `109877939349191b5951fd765bf57c581642762e`: Actions run `49041397913` SUCCESS; `validate` job SUCCESS and existing Worker deployment job SUCCESS. Cloudflare confirms Worker v71 at 100% traffic.
- PR #51 exact head `248841a585acf613ea67a2dbb2373bde907dc18a`: Actions `49092701854` SUCCESS; `npm run check` PASS; `npm test` 313/313 PASS; isolated local-D1 integration jobs PASS; production deploy SKIPPED. General review clean; explicit security-review status remains null.
- PR #52 exact head `3977e4da9b74f7df130db63fcef82d0e39fea67b`: Actions `49103700947` SUCCESS; `npm test` 284/284 PASS; local v70 rollback rehearsal `49103700952` SUCCESS. The rehearsal is local-only; D1-native import and production traffic rollback remain NOT RUN.
- Live public/runtime probes in Run 154: root 200, favicon redirect 301->200, API config 200. Terms route probe was blocked by Browser Rendering rate limit, not an origin response.
- No local repository checkout/test was run in this documentation-only execution. The cited exact-head CI results are existing CI evidence, not tests run by this execution.
- Both candidate PRs remain open/unmerged/undeployed. No production deployment was initiated by this run. Overall Gate 0 remains NO-GO.


## Run 156 — PR #51 exact-head validation

- PR #51 exact head: `0a1b3712ce7e60fb6059c452447a2a17febe4124`; exact-head Actions run #49129034629 / workflow run #710.
- `npm run check`: PASS. `npm test`: 315/315 PASS, 0 failed, 0 skipped.
- Isolated local-D1 integration: both Owner bootstrap recovery and dedicated Owner login tests PASS; the latter includes the 24-request concurrent invalid-password throttle assertion.
- Existing Worker deployment job: SKIPPED. PR remains OPEN/unmerged/undeployed.
- Explicit security review request comment `7675203367` is pending; do not treat general review as security approval.
- Evidence: `evidence/run156-control-login-security-hardening-telemetry-20261213.md`.


## Run 156 continuation — final dual-key exact-head CI

- Final PR #51 candidate head `403af36f0c7585ae3f658208a212b40f5d7d38a6`; GitHub Actions run #49129635359 / workflow run #714 PASS.
- `npm run check`: PASS. `npm test`: 315/315 PASS, 0 failed, 0 skipped.
- Local-D1 integration: Owner bootstrap recovery PASS; dedicated Owner login PASS, including 24-request concurrent invalid-password burst and alternate-IP account-key rejection.
- Worker deployment job: SKIPPED. PR remains open, unmerged and undeployed. Explicit security-focused review pending in comment `7675299021`.
- Evidence: `evidence/run156-control-login-security-hardening-telemetry-20261213.md`.


## Run 157 — PR #51 shared bootstrap-key limiter regression

- Exact PR head: `622b6f0b55dccc54ef713c4dafd0767da19ac0ed`; Actions run `49131088694` / workflow 719 SUCCESS.
- Combined validation command: `npm run check && npm test`; check PASS; test summary 316 passed, 0 failed, 0 skipped.
- Runtime and isolated local-D1 bootstrap recovery tests PASS, including 9 fresh Member identities / 9 distinct IPs sharing one deployment-wide key budget and rejection of the ninth attempt without incrementing its identity-specific counters.
- Worker deployment job: SKIPPED. PR remains open, unmerged and undeployed.
- Independent explicit security review requested at PR comment `7675506381`; pending. Do not record security sign-off from the general review receipt.
- Production Worker/D1 unchanged; no production data writes. Evidence: `evidence/run157-owner-bootstrap-shared-rate-limit-20261213.md`.


## Run 157 continuation — registration identity limiter

- Candidate PR #51 exact head: `d7755be34cfba3663eab918ebe693290c394c433`.
- Exact-head Actions run `49131837556` / workflow 723 SUCCESS. Combined command `npm run check && npm test`: check PASS; 317 tests PASS, 0 failed, 0 skipped.
- Runtime registration regression and isolated local-D1 integration verify the same existing email cannot be retried with fresh phone numbers/IPs to reset the account budget; first eight duplicate attempts return 409, ninth returns 429, and rejected IP/phone keys are not incremented.
- Both Owner bootstrap recovery and dedicated Owner login local-D1 integration tests PASS. An earlier run `49131556293` failed because the cleanup helper was out of scope; corrected on the final head and revalidated.
- Worker deployment job SKIPPED; PR remains open, unmerged and undeployed. Explicit security review request comment `7675628173` pending.
- Evidence: `evidence/run157-owner-bootstrap-shared-rate-limit-20261213.md`.


## Run 158 — exact-head auth remediation CI and production safety (2026-12-13T16:43:13.936Z (2026-12-13T23:43:13.936+07:00, Asia/Jakarta))

- PR #51 exact head 5ba86c0c3fdb0ba5e43ce1085b2d91990833d93b; GitHub Actions run 49134842612 SUCCESS. npm run check PASS; npm test PASS 320/320, 0 failed, 0 skipped. The first candidate CI attempt failed at JavaScript parse time in the new local-D1 test; the SQL string was corrected and the final exact-head run passed.
- Test additions include strong bootstrap secret validation, distributed-account first-bootstrap availability, and local-D1 proof that valid Member/Owner credentials from an alternate IP succeed after eight failed attempts against the same account from another IP.
- Worker deployment job SKIPPED. PR #51 is open, unmerged and undeployed; three security review threads await re-review.
- Production D1 Time Travel bookmark is available, but no backup export or restore verification was performed. Worker rollback candidate/version list is visible, but rollback was not executed. No production writes/deploy/secrets change occurred.

## Run 159 — exact-head PR #51 QA status (2026-12-14T00:59:23+07:00)

- PR #51 candidate latest commit: `9d389f05aa6c6371d5a6eed8c5841995f1d00dbe`; workflow run #742 / ID `49144659110` was `in_progress` when checked. No passing result is claimed.
- Prior exact candidate run #741 / ID `49143328067` failed two integration tests. The local-D1 recovery test attempted to DELETE an immutable audit row; the concurrent Owner login test expected eight failed password verifications but the pre-hash account cooldown admitted only one. The latest candidate removes the invalid audit-row cleanup and changes the account counter to failure-only, with tests updated for valid Member/Owner bypass.
- Local-D1 remains isolated under a per-test temporary persistence directory. Production D1 was only queried with SELECT. Worker deployment job is expected to remain skipped on PR; no deploy was invoked.
- `npm run check` and full `npm test` for latest head: BELUM DIKETAHUI until run #742 completes. No local clone was available in this execution environment, so GitHub Actions is the authoritative QA runner.
- Backup/restore: production Time Travel bookmark availability was previously evidenced; actual restore verification remains BELUM DIKETAHUI. Worker rollback execution remains unverified.

### Run 159 follow-up — exact-head candidate CI PASS (2026-12-14T01:09:54+07:00)

- PR #51 head `62f1b6a941f764679d6855ad527d9e126e7e9c24`.
- Actions run #743 / ID `49144908746`: SUCCESS. Executed `npm run check && npm test`; test summary: 323 pass, 0 fail, 0 skipped. Deployment job: SKIPPED.
- The preceding #742 run failed because control-login tests still asserted the old pre-hash account gate and local-D1 expected no Member audit row after a successful recovery login. Those assertions were updated to the failure-only budget and immutable audit semantics.
- Candidate remains unmerged and undeployed. Production Worker/D1/secrets unchanged.

## Run 161 — D1 local export/restore and Worker rollback evidence (2026-12-14T02:33:52+07:00)

### D1 local export/restore — PASS (synthetic QA data)

- Added `tests/d1-export-restore-local.integration.test.mjs` on branch `qa/gate0-d1-restore-20261214`, commit `5dac3195da698dd02d563227856c48b5fd88007d`, PR #54 (draft/open, unmerged).
- The test creates separate disposable source and restore workspaces, applies the existing migrations to local D1, inserts synthetic QA-only user/wallet/ledger rows, exports SQL with Wrangler `d1 export --local`, imports it with `d1 execute --local --file`, then compares restored rows, migration count, and trigger count. It also verifies the restored immutable-ledger trigger rejects an UPDATE and that the row remains unchanged.
- Exact-head Actions run #744 / `49153823034`: workflow SUCCESS; `npm run source:pack` PASS; `npm run check` PASS; `npm test` 285/285 PASS, 0 failures. New D1 export/restore subtest is test 49 and PASS. The PR workflow ran validation only; no production deployment job was invoked.
- The test explicitly requires `--local`, rejects `--remote`, clears Cloudflare API token variables, and removes both temporary local persistence roots after execution.
- This is local synthetic-data round-trip evidence, not a Cloudflare D1 Time Travel restore and not an import of production user rows. Production D1 remains unchanged.

### Worker rollback rehearsal — local PASS; production rollback NOT RUN

- Cloudflare currently reports Worker v71 at 100% traffic; v70 remains the previous deployed version and is still present in the deployment/version inventory.
- Existing PR #52 local v70 rollback rehearsal run #3 / `49079013479` is independently rechecked: completed SUCCESS. Exact v70 source checkout, package/source checks, 283 tests, local D1 migration rebuild, local Worker startup, health/config checks, public route checks, and retired API 410 checks all passed. Job marker: `V70_LOCAL_REHEARSAL_PASS`.
- v70 and v71 metadata both point at the same existing D1 binding ID. No Cloudflare deployment weights were changed. Production traffic rollback remains NOT RUN.

### PR #51 security review status

- PR #51 exact head `62f1b6a941f764679d6855ad527d9e126e7e9c24`; Actions #743 passed `npm run check` and 323/323 tests; deployment skipped.
- Security-review request comment `7677930827` received Codex review receipt `7678022343`: “Didn't find any major issues.” No P1/P2 inline finding was added by that response, but the GitHub review submission state is COMMENTED, not formal APPROVE. Distributed-IP PBKDF2 work remains a documented residual risk; production Owner secrets/account/guard remain unprovisioned.


## Run 162 — account-isolation candidate regression and release boundary (2026-12-14T03:26:00+07:00 Asia/Jakarta)

- PR #51 candidate head `7b2e7a1699073193da305349e3ae72d0f237a552`; GitHub Actions run #747 / `49160050419` SUCCESS. `npm run check` PASS; `npm test` 329/329 PASS, 0 failures, 0 skipped.
- New tests cover Member A/B password-change ownership, Admin/Owner namespace role rejection for 11 protected routes, wrong-cookie namespace rejection, and valid Admin/Owner read access. Existing profile and notification A/B tests remain green.
- Earlier run #746 failed two role-matrix tests due to the test helper sending the wrong cookie namespace; the API returned 401 as designed. The helper was corrected in commit `7b2e7a1699073193da305349e3ae72d0f237a552`; run #747 verifies the correction.
- PR #51 remains open/unmerged/undeployed; production deployment job was not invoked. Exact-head explicit security re-review request is pending (PR comment `7679842080`).
- PR #54 local D1 SQL export/import rehearsal remains CI #744 SUCCESS (285/285); this is local synthetic-data evidence, not production D1 restore acceptance.
- Production public/auth pages, Worker, D1, balances, ledger, positions, rounds, settlements, users, sessions and secrets remain unchanged.


## Run 163 — current exact-head validation

- PR #51 exact head: `63f4e826590f0ec6d7263621af018484d79034e2`.
- GitHub Actions run [49167183359](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49167183359) completed `success` on exact PR head `63f4e826590f0ec6d7263621af018484d79034e2`.
- Command: `npm run check && npm test`; `npm run check` passed and `npm test` passed 331/331 (0 failed, 0 skipped; 70.5 seconds).
- `Deploy existing BINER Worker` job was `skipped`; no production deployment occurred.
- Prior run on the intermediate challenge commit reported 13 failures. The failure set identified incomplete fake-D1 challenge row seeding/consumption, missing Owner fake handling for the new read query, a control-login VM harness boundary, and an outdated local-D1 Member recovery expectation. These were corrected in the current head and re-run.
- No production deployment or database mutation. Restore verification remains `BELUM DIKETAHUI`.

## Run 164 — exact-head auth admission regression validation (2026-12-14T05:01:16+07:00 Asia/Jakarta)

- PR #51 exact head `624b8c35dc19f3d73dcc16d884e289a371b11364`.
- GitHub Actions [#760 / 49169426259](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49169426259): SUCCESS. Workflow command `npm run check && npm test`; `npm run check` PASS; `npm test` 333/333 PASS, 0 failed, 0 skipped. Validation job completed successfully.
- New tests: concurrent Member and managed-Admin 24-IP threshold boundary at account attempt 7; local-D1/SQLite Member 24-IP boundary; updated control-login dual-key admission expectations; source invariant checks. Owner challenge fake D1 matches attempts=8/15-minute reservation.
- Earlier run #758 / 49169108652 failed 5/333 from three outdated test expectations, one helper scope typo and one stale source assertion. Corrections are included in the final exact head. Run #759 was cancelled when the final commit superseded it.
- Existing Worker deployment job: **SKIPPED**. PR #51 remains OPEN/unmerged/undeployed. Exact-head independent security re-review requested in comment `7681218233`, pending.
- Production Worker/D1/secrets/user sessions unchanged; no deployment or production DML/DDL occurred.


## Run 165 — registration lockout regression and fresh production snapshot (2026-12-14T05:25:36.255+07:00 Asia/Jakarta)

- PR #51 head `c8ca69c36dd193d18fcc7348dd8c54ce07cfc676`; registration limiter now scopes to source IP only until signup identifiers are verified.
- Added runtime and source-contract regressions for distributed invalid signup attempts, successful legitimate signup from a new IP, and continued same-IP throttling.
- GitHub Actions #769 / `49172215843` was IN_PROGRESS at capture. Exact-head test result remains PENDING.
- Production Worker remains version `86341029-5724-49d2-8f1d-5a91d4e4109b` at 100%; no deployment was triggered.
- Fresh D1 SELECT-only snapshot: 22 migrations; admin=1, user=3, owner=0; owner_guard=0; wallets=18; ledger=0; positions=0; notifications=0; auth_attempts=0. Nineteen application/migration table names are present; no Koin/coin/round/winrate/policy/reservation table name exists.
- Query metadata: `rows_written=0`; schema inventory `changed_db=false`. Time Travel bookmark exists, but restore remains untested.
- PR #51 remains open/unmerged/undeployed; independent exact-head security review pending. Production pages, auth, Worker, D1, balances, ledger, rounds, settlements, users, sessions and secrets unchanged.
- Evidence: `evidence/run165-auth-registration-ip-scope-20261214-0525wib.md`.

### Run 165 CI correction — registration limiter local-D1 test

- Exact-head Actions #769 / `49172215843`: `npm run check` PASS; `npm test` 332 PASS / 1 FAIL / 0 skipped.
- Failure was a stale local-D1 assertion at `tests/owner-bootstrap-recovery-local-d1.integration.test.mjs:555` expecting the prior shared email limiter. The implementation change intentionally removes cross-IP shared keys for unverified registration identifiers.
- Updated the local-D1 regression in commit `fd2bc831540cd7c13d4316ce2a68c025b09511ff`; it now asserts distributed invalid signup attempts do not create a shared phone/email lockout and preserves same-IP 8/16 throttling behavior.
- Exact-head Actions #770 is IN_PROGRESS at capture. Deployment job is not authorized and no production deployment was invoked.

### Run 165 exact-head CI completion

- PR #51 exact head `fd2bc831540cd7c13d4316ce2a68c025b09511ff`.
- GitHub Actions [#770 / `49172469613`](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49172469613): SUCCESS; `npm run check` PASS; `npm test` 333/333 PASS, 0 failed, 0 skipped. Local-D1 integration included and PASS. Existing Worker deployment job SKIPPED.
- PR #51 remains OPEN/unmerged/undeployed. Exact-head independent security re-review was requested; no formal APPROVE/security sign-off is recorded.
- Fresh public screenshot artifacts for 390×844 and 1440×1000 are recorded in `PUBLIC_BASELINE.md` with decoded-byte SHA-256 values. Numeric visual diff against an approved historical reference remains BELUM DIKETAHUI.
- Production Worker, D1, pages, auth, balances, ledger, rounds, settlements, users, sessions and secrets unchanged.


### Run 165 public route and static asset smoke

- Cloudflare Browser Rendering verified the current public page/API set: 37 final HTTP 200 responses and one expected HTTP 410 for a retired MOU UUID. `/favicon.svg` is source-defined 301 to the WebP favicon; its target returns 200.
- Current `src/static-assets-brand.js`, `src/static-assets-core.js`, and `src/static-assets-extra.js` define 22 static asset routes; corrected live sweep returned 22/22 HTTP 200 with expected image media types.
- Earlier 21 HTTP 404 observations came from stale asset names in the previous inventory, not from current source-defined routes. The route inventory has been corrected in `PUBLIC_BASELINE.md`.
- Public root screenshots were freshly captured at 390×844 and 1440×1000 with decoded-byte SHA-256 metadata. Pixel diff/SSIM against an approved historical reference remains BELUM DIKETAHUI.
- No public/auth source, Worker, D1, balances, ledger, rounds, settlements, users, sessions or secrets were changed.


## Run 165 recovery evidence revalidation — existing PR #54 and PR #52

- PR #54 (`qa/gate0-d1-restore-20261214`, head `5dac3195da698dd02d563227856c48b5fd88007d`) exact Actions run #744 / `49153823034`: SUCCESS; `npm run check` PASS; `npm test` 285/285 PASS, 0 failures, 0 skipped; deploy job SKIPPED.
- PR #54 test `tests/d1-export-restore-local.integration.test.mjs` explicitly asserts every Wrangler invocation uses `--local` and rejects `--remote`. It creates separate disposable source/restore workspaces, applies migrations locally, seeds synthetic-only rows, exports SQL, imports into a fresh local D1, compares migration/table/trigger/wallet/ledger snapshots, runs integrity assertions, and confirms immutable-ledger trigger behavior.
- PR #52 (`docs/gate0-public-api-recovery-evidence-20261213`, head `3977e4da9b74f7df130db63fcef82d0e39fea67b`) validation run #707 / `49103700947`: SUCCESS; `npm run check` PASS; `npm test` 284/284 PASS; deploy job SKIPPED.
- PR #52 local v70 rollback rehearsal run #6 / `49103700952`: SUCCESS. It checks out exact deployed v70 source commit `431a01a8738d7545fa4ba40d4486e43927562db0`, rebuilds D1 locally from v70 migrations, starts `wrangler dev --local`, verifies health/config, public `/`, `/privacy`, `/terms` 200, and retired legacy API routes 410 with `LEGACY_FEATURE_DISABLED`. No production route/traffic/deployment is touched.
- PR #52's existing evidence also records a production D1 SQL export imported into isolated SQLite WASM: 19 tables, 22 migrations, 15 triggers, `integrity_check=ok`, zero FK violations; the production dump is not stored in the public repo.
- Remaining gaps are explicit: no D1-native import into a separate Cloudflare D1, no production Time Travel restore, and no production traffic rollback. Worker v71 remains 100%; previews are disabled. These PRs are OPEN/unmerged and their deploy jobs are SKIPPED.
- Fresh production wallet asset grouping: BTC/ETH/HT/IDR/TEST/USDT each have 3 rows; no KOIN wallet row; ledger=0. Query rows_written=0.

### Run 165 bootstrap-key test candidate

- PR #51 current head `0a2ae2a486b00d9e668b43028162801556ffbe66` adds the exact predictable 64-hex review sample to the Owner bootstrap runtime rejection test and asserts the supported generator uses `crypto.randomBytes(32)`.
- Source validator already rejects the exact sample because its adjacent-byte delta repeats 29 times (guard rejects at 24). Local Node reproduction: `accepted=false`.
- Actions #773 / `49173455090` was IN_PROGRESS at capture; no PASS claim. Production secret provisioning remains absent and was not changed.

### Run 165 PR #51 bootstrap-key exact-head CI

- PR #51 head `0a2ae2a486b00d9e668b43028162801556ffbe66`; Actions #773 / `49173455090` SUCCESS: `npm run check` PASS; `npm test` 334/334 PASS, 0 failed, 0 skipped; deployment job SKIPPED.
- Runtime regression rejects the exact previously reported predictable key; source test confirms CSPRNG generator uses `crypto.randomBytes(32)`. This validates code/test behavior, not production secret provenance.
- Exact-head security re-review requested; no approval recorded. PR remains open/unmerged/undeployed.


## Run 166 — exact-head CI and recovery boundary (2026-12-14T06:23:41+07:00 Asia/Jakarta)

- PR #51 exact candidate head `0a2ae2a486b00d9e668b43028162801556ffbe66`; GitHub Actions #773 / `49173455090` SUCCESS: `npm run check` PASS; `npm test` 334/334 PASS, 0 failures, 0 skipped. Worker deployment job SKIPPED. PR remains OPEN/unmerged/undeployed.
- Current `package.json` exposes `npm run check` and `npm test`; no build, lint, or typecheck script is defined. `npm run check` performs Node syntax checks for `src/index.js` and `src/ui.js`.
- Existing PR #54 local synthetic D1 export/import test remains exact run #744 PASS, 285/285; its test enforces `--local` and rejects `--remote`. This is not a Cloudflare D1-native restore or production Time Travel restore.
- Existing PR #52 exact deployed v70 local Worker rollback rehearsal remains run #6 PASS; production traffic rollback was not executed.
- Production Time Travel bookmark availability is prior evidence only. A production restore or traffic rollback remains NOT RUN; no separate Cloudflare QA D1 exists in the approved resource inventory.
- Public baseline prior evidence remains 37 final HTTP 200, one expected retired-MOU HTTP 410, 22/22 current static assets HTTP 200, and current screenshots at 390×844 / 1440×1000. Approved historical screenshot provenance and numeric pixel-diff/SSIM remain BELUM DIKETAHUI.
- No production deploy, D1 write, migration, restore, rollback, secret mutation, user provisioning, balance/ledger/round/settlement mutation occurred.
- Evidence: `evidence/run166-gate0-live-refresh-20261214-0623wib.md`.


## Run 167 — recovery and exact-head CI refresh (2026-12-14T07:26:11.082+07:00 Asia/Jakarta)

- PR #51 exact head `0a2ae2a486b00d9e668b43028162801556ffbe66`; Actions #773 / `49173455090` SUCCESS; validate job passed; deployment job SKIPPED. Existing exact-head test evidence: `npm run check` PASS and `npm test` 334/334 PASS, 0 failures, 0 skipped.
- PR #54 local D1 export/import rehearsal: exact head `5dac3195da698dd02d563227856c48b5fd88007d`; Actions #49153823034 SUCCESS; validate job passed; deployment job SKIPPED. This uses two disposable Wrangler local persistence roots and synthetic QA rows; it does not prove Cloudflare D1-native import/restore.
- PR #52 local Worker v70 rollback rehearsal remains PASS; production traffic rollback remains NOT RUN. PR #52 workflow #49103700952/#49103700947 SUCCESS.
- Fresh production D1 Time Travel bookmark GET succeeded. Restore endpoint was not invoked; production restore remains NOT RUN.
- Direct `curl` to `biner.my.id` from this container failed DNS resolution, so no new HTTP status is claimed. Prior Browser Rendering sweep remains the last live route/asset evidence (37×200, one expected 410, 22/22 assets 200).
- Production deployment, D1 writes, migrations, restores, traffic rollback, user provisioning, and secret changes: NONE.
- Evidence: `evidence/run167-gate0-live-auth-d1-refresh-20261214-0726wib.md`.


### Run 167 addendum — production rollback target availability (2026-12-14T07:30:13.841+07:00 Asia/Jakarta)

- Cloudflare read-only `GET /workers/scripts/biner/versions?deployable=true` returned version 70 as deployable: `e351eadc-1f96-475b-b238-1576beef7673`, created `2026-12-12T23:27:14.670368Z`.
- Deployment history confirms the previous version-70 deployment `28c72031-a199-4df6-a508-f96a502fe7d3` served that version at 100% before the current version-71 deployment.
- This establishes an available rollback target, not a rehearsed production rollback. No deployment endpoint was called and traffic remains on version 71 at 100%.

---

## Run 168 — PR #51 exact-head validation (2026-12-14T08:35:20.747+07:00)

- PR #51 head `4c9ec91faf900a961a5f844483d04fa0cc6d6104`; Actions run #791 / `49192351832` SUCCESS.
- CI step `npm run check && npm test` completed successfully; test summary: 334 tests, 334 pass, 0 fail, 0 skipped. Source pack and dependency install passed.
- Production Worker deploy job was SKIPPED because the workflow run was a pull-request validation, not a push/manual dispatch to `main`.
- Previous exact-head run #790 failed 1/334 due to a stale test contract expecting `>=24`; the assertion now matches the new validator threshold `>=23`.
- This confirms CI for the non-production PR branch only; it does not approve merge, Owner secret provisioning, MFA/identity step-up, or production deployment.

---

## Run 168 — release and recovery capability recheck (2026-12-14T08:37:56.474+07:00)

- Worker v71 `86341029-5724-49d2-8f1d-5a91d4e4109b` remains active at 100% in deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`. Worker v70 `e351eadc-1f96-475b-b238-1576beef7673` remains deployable; previous deployment `28c72031-a199-4df6-a508-f96a502fe7d3` is recorded at 100%.
- D1 Time Travel bookmark GET succeeded: `000002fc-00000000-00005141-6cf2c81831c6a4a97a18019a728163c7`. This is bookmark availability only. Native restore and production traffic rollback remain NOT RUN.
- Worker secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner/bootstrap names absent. No values read or changed.
- PR #51 exact-head Actions #791: source pack/install PASS; `npm run check` PASS; `npm test` 334/334 PASS; deployment job SKIPPED.

---

### Run 168 — deployment provenance limitation (2026-12-14T08:39:37.954+07:00)

- Cloudflare version detail for active Worker v71 returns id and number but no source commit/build annotation. Exact deployed Git SHA is **BELUM DIKETAHUI**; do not equate current main SHA with the deployed bundle without artifact provenance.

---

## Run 168 — public/auth browser smoke (2026-12-14 08:43:15–08:43:27 Asia/Jakarta)

- Browser Run Puppeteer route smoke: 7/7 navigations HTTP 200, zero page errors: `/` (390×844 and 1440×1000), `/terms-of-service`, `/privacy-policy`, `/?auth=register`, `/admin/login`, `/owner/login`.
- Screenshots saved with SHA-256 under `docs/gate0/evidence/public/run168-*.jpeg`; metadata and exact status are in `run168-browser-run-route-status-20261214.md`.
- This is an unauthenticated browser smoke only; authenticated Member/Admin/Owner route behavior and resource-ID tampering still require QA accounts and tests. No public/auth source change or deployment occurred.

---

### Run 168 — browser runtime metadata (2026-12-14T08:48:03.462+07:00)

- Browser Rendering runtime executable: `Chrome/159.0.8154.59` (from `browser.version()`).
- Screenshot navigation sessions used an explicit User-Agent override `Chrome/152.0.7977.64`; the original screenshot session did not separately record its executable build. Keep the runtime build and UA override as separate fields.


---

## Run 169 — exact-head CI and release status (2026-12-14T09:24:17+07:00)

- PR #51 exact head 0518571babd10b85824abb196bf8d2426447b09a, Actions run 49198724766: source pack/install PASS; npm run check PASS; npm test 337/337 PASS, 0 failed, 0 skipped. The production Worker deployment job was SKIPPED.
- New runtime tests exercise guarded Owner Google OAuth re-entry, rejection for mismatched Owner guard without session/audit/identity update, and unchanged Member Google OAuth login.
- PR #51 remains open and unmerged. A fresh @codex review was requested for the exact head. Existing P2 findings for privileged identity factor and CSPRNG bootstrap-secret provisioning remain open pending fresh independent review/evidence.
- PR #58 exact head 3f0351f1cbc2cd0c8cb30dda18d807927c5511c2, draft, Actions run 49198708333: npm test failed 322/323 at tests/koin-round-api.test.mjs:26 because expected /planned_outcome = 'MENANG'/ was not found in the round-engine source. Deployment job SKIPPED. The PR is unmerged; migration 0023 remains unapplied.
- Worker biner v71 / deployment d8e65006-b952-4e01-b5fa-4ec8c6176d65 remains active at 100%; v71 version metadata does not prove source commit. No Worker deployment occurred in this run.
- Native D1 restore and production traffic rollback remain NOT RUN. A Time Travel bookmark is not restore verification.
- No public/auth source was deployed; no public pages, production Worker, D1, balances, ledger, rounds, settlements, users, sessions, or secrets were changed.

---

## Run 170 — CI and release provenance refresh (2026-12-14T10:30:12+07:00)

- Main commit `109877939349191b5951fd765bf57c581642762e` Actions run #49041397913: validation PASS and production deployment job SUCCESS. The decoded deploy log records the exact Worker v71 version ID `86341029-5724-49d2-8f1d-5a91d4e4109b`; this closes the main-to-v71 source provenance gap.
- PR #51 candidate head `77106a6523c78baaa9a8c035dab0d1dcfad42026`: Actions #49206046214 IN_PROGRESS at capture. Source pack and dependency install passed; validation was running. Deploy job is not eligible on a pull request. Do not claim test success until run completion.
- Existing PR #54 local synthetic D1 export/import rehearsal: run #49153823034 SUCCESS. This exercises a disposable local SQLite restore path only.
- Existing PR #52 local Worker v70 rollback rehearsal: run #49103700952 SUCCESS; validation #49103700947 SUCCESS. Version 70 remains deployable. No production traffic rollback was executed.
- Current D1 Time Travel bookmark GET succeeded, but production native restore remains NOT RUN. No production D1-native restore or Worker traffic rollback was attempted.
- No separate lint/typecheck script is evidenced; `npm run check` and `npm test` are the active CI validation commands.
- Production Worker, D1, balances, ledger, rounds, settlements, users, sessions, secrets and public/auth pages unchanged during this Gate 0 run.

---

### Run 170 CI closeout — PR #51 exact head (2026-12-14T10:35+07:00)

- PR #51 head `77106a6523c78baaa9a8c035dab0d1dcfad42026`; Actions run #49206046214 SUCCESS.
- Validation job #151374636594: `npm run check` PASS; `npm test` 337/337 PASS, 0 failed. Worker deployment job SKIPPED.
- This closes candidate regression-test validation for the Owner Google OAuth portal/cookie correction. It does not establish independent security approval, production Owner readiness, or production deployment.
- Exact-head review request #7686672799 pending. PR remains open/unmerged; production Worker v71 and main remain unchanged.

---

### Run 170 follow-up — PR #51 OAuth cookie semantics

- New PR #51 head `5d8ad594784f83d519fa2f7a308cbe7160079c19` changes only the OAuth callback Owner cookie SameSite value to Lax; Owner cookie namespace, route, and four-hour lifetime remain. Dedicated Owner password login stays Strict.
- The adjustment is based on MDN Set-Cookie guidance and RFC 6265bis §5.6.7.1 for cross-site top-level navigation.
- Actions run #49206670867 is IN_PROGRESS at capture. Previous head 77106a passed 337/337 but does not validate the newest Lax-cookie change.
- Production deployment remains SKIPPED for PR workflows; no production change.

---

### Run 170 follow-up — native D1 Time Travel capability and restore risk

- D1 metadata confirms `version=production`; current bookmark and a historical bookmark at `2026-12-08T16:45:00Z` both returned successfully.
- Cloudflare documentation (2026-12-08) confirms Time Travel is always on; retention is 7 days (Workers Free) or 30 days (Workers Paid). Account plan and earliest retained point remain BELUM DIKETAHUI.
- Native restore is destructive and overwrites the existing database in place, cancels in-flight queries/transactions, and returns the previous bookmark for undo. D1 Time Travel does not currently clone/fork a database.
- Only the existing production D1 is available. No native restore was executed. Local PR #54 SQLite export/import PASS is not equivalent to a production D1 restore drill.
- Gate 0 recovery remains NO-GO pending a safe, isolated restore verification path and a production rollback procedure; no new D1 or production mutation was made.

---

### Run 170 final candidate CI — PR #51 head 5d8ad594

- Actions #49206670867 SUCCESS on exact head `5d8ad594784f83d519fa2f7a308cbe7160079c19`.
- `npm run check` PASS; `npm test` 337/337 PASS, 0 failures.
- Deployment job #151377229359 SKIPPED. PR #51 remains unmerged and non-production.
- The test run includes the Owner Google OAuth cookie semantics update to SameSite=Lax. Exact-head independent security re-review #7686747148 remains pending.


## Run 171 — exact-head CI and live D1 refresh (2026-12-14T11:26:15+07:00)

- PR #51 exact head `5d8ad594784f83d519fa2f7a308cbe7160079c19`, Actions #49206670867: SUCCESS; `npm run check` PASS; `npm test` 337/337 PASS; deployment SKIPPED.
- Codex review receipt #7686929225 is tied to the same exact head and reports no major issues. It is an automated COMMENTED receipt, not a formal APPROVED review.
- Production D1 catalog and aggregate reads were SELECT-only: 19 application tables, 22 migrations, zero Koin/round/policy/reservation tables, zero legacy ledger events, zero positions; all successful query metadata reports `rows_written=0`.
- Worker architecture read confirms v71 version `86341029-5724-49d2-8f1d-5a91d4e4109b` at 100%, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, custom domain and D1 binding.
- Local SQLite export/import and local Worker rollback rehearsals remain the only completed recovery drills. Native D1 restore and production traffic rollback remain NOT RUN because the only D1 available for this project is the production database and native restore overwrites it in place.
- No production deployment, D1 mutation, migration, restore, rollback, traffic shift or provisioning occurred.

## Run 172 — local recovery evidence refresh

- PR #54 exact base commit `5dac3195da698dd02d563227856c48b5fd88007d`, Actions run #49153823034 (744) SUCCESS: source pack, `npm run check`, `npm test` 285/285, and the two-root local D1 SQL export/import/restore test PASS; deploy job SKIPPED. The test enforces `--local`, rejects `--remote`, uses synthetic rows, and checks migration ledger plus immutable trigger. Follow-up test hardening commit `b2c6a4100d62009715f748a1b9fd0465e71d6a22` adds exact schema/migration fingerprints and FK assertions; Actions #49220246519 (870) was QUEUED at capture, so the new assertions are pending validation. PR #52 local v70 Worker recovery rehearsal run #49103700952 (6) SUCCESS, 283 tests pass; this is not production traffic rollback. D1 Time Travel GET returned current and two historical bookmarks; native restore was not called. Production D1 restore and production traffic rollback remain NOT RUN.

### Run 172 CI closeout — exact QA restore-test head

- Timestamp: 2026-12-14T12:33:41+07:00 (Asia/Jakarta).
- QA branch `qa/gate0-d1-restore-20261214` head `b2c6a4100d62009715f748a1b9fd0465e71d6a22`; PR #54 remains OPEN/DRAFT/unmerged.
- GitHub Actions #49220246519 / run 870: SUCCESS. Validation job `151419978080` completed; `npm run source:pack` PASS; `npm run check && npm test` PASS; 285/285 tests, 0 failures, 0 skipped. The enhanced D1 export/restore test itself reports `ok 49`; deployment job SKIPPED.
- The passing exact-head test includes the newly added ordered schema DDL fingerprint, exact applied-migration signature, and zero foreign-key-violation assertion, in addition to the two isolated local D1 roots, synthetic-only rows, export/import, and immutable-ledger trigger check.
- This closes the local D1 SQL export/import rehearsal acceptance. It does not prove Cloudflare D1-native Time Travel restore, production restore, or production Worker traffic rollback. No production resource was changed.


## Run 173 — main release CI and active Worker identity cross-check (2026-12-14T13:26:46+07:00)

- Production main commit: `109877939349191b5951fd765bf57c581642762e` (PR #49).
- GitHub Actions run #49041397913 completed SUCCESS. Validation job #150848419994 completed 2026-12-12T23:40:24Z; source packaging, dependency installation, and source/regression validation steps passed.
- Existing Worker deployment job #150848513439 completed SUCCESS at 2026-12-12T23:40:44Z. The job targeted the existing Worker `biner`; Cloudflare currently reports deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic. The active version creation timestamp (23:40:41.144Z) aligns with the deployment job; no new deployment occurred in Run 173.
- Current PR #51 Owner candidate head `5d8ad594784f83d519fa2f7a308cbe7160079c19`: Actions #49206670867 SUCCESS; validation passed with 337/337 tests; deployment job SKIPPED. The candidate remains open/unmerged and explicit security review is pending.
- Run 173 audit commits are documentation-only. The final evidence correction commit `85360bf3889e6edc0750e3bbc7621ca530ca727d` changes only the Run 173 evidence markdown; prior Run 173 audit commits changed only `docs/gate0/*`. Patch inspection found zero added trailing-whitespace lines. No code test was run on the docs-only audit commit.
- Production deployment, Worker, D1, public/auth pages, users, sessions, secrets, balances, ledger, rounds and settlements were not changed in Run 173.

---

## Run 174 — main release pipeline and exact Owner candidate CI (2026-12-14T14:37:14+07:00)

- Main commit ee9762091a246d93b74f05bea7edd71e845ecb9d changed only tests/d1-export-restore-local.integration.test.mjs. Current main blobs for src/index.js, src/ui.js, wrangler.jsonc and package.json are identical to prior main 109877939349191b5951fd765bf57c581642762e.
- Actions run #49235536354 (run 871) SUCCESS: npm run check PASS; npm test 285/285 PASS, 0 failures, 0 skipped. The new two-root local-D1 export/import test, schema/migration fingerprint, foreign-key check and immutable-ledger-trigger assertion passed.
- The main deploy workflow also ran on this test-only commit: deploy job #151469629900 SUCCESS, npm run deploy, Worker version 72 created at 2026-12-14T07:29:43.649Z and 100% traffic. Cloudflare version 72 script ETag equals version 71 exactly; D1 binding and other bindings are unchanged. This was an automatic main-CI redeployment, not a change to runtime source.
- .github/workflows/deploy.yml currently runs deploy-production on every push to main or workflow_dispatch, with no path filter. A test-only commit therefore uploads a production Worker version. This is a release change-control risk; next task is to gate deploy on runtime/config/migration paths while keeping validation available for docs/tests.
- PR #51 candidate head 26f7988d703a1c1d80f547a6013278b84db911d4, Actions run #49236176130 (run 874) SUCCESS: npm run check PASS; npm test 339/339 PASS, 0 failures, 0 skipped; Worker deployment job SKIPPED.
- The candidate adds a fail-closed singleton owner_guard predicate to currentUser and synthetic/local-D1 regressions for unguarded legacy Owner sessions. PR remains OPEN/unmerged; no candidate code is deployed.
- Local D1 export/import is verified. Native Cloudflare D1 restore remains NOT RUN; production traffic rollback remains NOT RUN. No production D1 mutation, restore or traffic shift occurred.
---

## Run 174 late refresh — automatic deploy and path-gate rehearsal (2026-12-14T14:47:20+07:00)

- Main commit 4d7076d60e5ae93725893cc4b0bbd4ae0a5bdd6f changed only .github/workflows/biner-gate0-production-restore.yml. It made the production-backup restore workflow manual-only and separated the D1 backup token from the Worker deployment token.
- Main Actions run #49237068108 (run 877) passed npm run check and 285/285 tests. The Worker deploy job still ran because deploy.yml has no path filter; Worker v74 was created with the same script ETag as v71/v72.
- PR #59 adds the runtime path gate. Non-main workflow rehearsal run #49237942737 (run 884): runtime_changed=false, check PASS, tests 292/292 PASS, 0 failures, 0 skipped, production deploy SKIPPED. Local YAML parse PASS; local classifier tests 7/7 PASS; synthetic git diff check PASS.
- The first rehearsal run 881 had one malformed Windows-path fixture; runtime_changed=false and deployment skipped. The fixture was corrected in commit 818eff574f24ddff5dd3a0634dc6721f934f1f9b; run 884 passes.
- Final PR CI run #49238113795 (run 885) is pending; PR #59 remains OPEN/DRAFT and is not merged. The temporary non-main branch trigger was removed from the final PR commit.
- Native D1 restore and production traffic rollback remain NOT RUN. The new manual-only restore workflow has not been dispatched.


---

## Run 175 — main release-path gate and exact Owner candidate CI (2026-12-14T14:56:54.100+07:00)

- PR #59 is MERGED into main as `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`. Its changed paths are limited to the deployment workflow and path-filter tests/helper.
- The production deploy workflow now checks the full Git diff. Tests/docs/Markdown/`.github`-only changes do not deploy; runtime/config/migration and unknown non-document paths trigger deployment. Manual `workflow_dispatch` on main remains explicit.
- Main Actions #886 / `49238363888`: SUCCESS. Runtime classifier output `false`; `npm run check` PASS; `npm test` 292/292 PASS, 0 failures, 0 skipped; deploy job SKIPPED.
- Worker v74 remains active at 100%. Deployment #877/job #151474709379 checked out main commit `4d7076d60e5ae93725893cc4b0bbd4ae0a5bdd6f` and logged version `f6cf84d8-7be2-415f-8a84-3b16fd232206`. Main path-gate commit did not create a Worker deployment.
- PR #51 exact Owner candidate head `26f7988d703a1c1d80f547a6013278b84db911d4`, Actions #874: check PASS; tests 339/339 PASS; deploy SKIPPED. PR remains OPEN/unmerged.
- Main branch protection is disabled and required status checks are off; this remains a release-governance risk even though the workflow path gate is active.
- Production D1 restore workflow is manual-only with a separate backup credential. No restore was dispatched. Local isolated D1 export/import passes; native D1 restore and production traffic rollback remain NOT RUN.
- No production Worker, D1, balance, ledger, round, settlement, user, session, or secret mutation occurred.

 
## Run 176 — release and CI verification refresh (2026-12-14T15:31:33+07:00, Asia/Jakarta)

- Main release path gate is merged as 5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660. Main Actions run #886 / 49238363888: SUCCESS; npm run check PASS; npm test 292/292 PASS; runtime_changed=false; Worker deploy job SKIPPED.
- Worker biner v74 remains active at 100%; its deployment job #877 checked out source commit 4d7076d60e5ae93725893cc4b0bbd4ae0a5bdd6f. Current main runtime blobs for src/index.js, src/ui.js and src/market-data.js are identical to the deployed source.
- PR #51 remains OPEN/unmerged at 26f7988d703a1c1d80f547a6013278b84db911d4. Exact-head Actions run #874: check PASS; tests 339/339 PASS, 0 failures, 0 skipped; deployment SKIPPED. Independent review returned two P2 findings: no independent identity factor for privileged retries and no production-verifiable CSPRNG provenance for the bootstrap secret.
- Cloudflare D1 Time Travel bookmark GET succeeded. Native D1 restore was not run; production traffic rollback was not run. Local isolated D1 export/import remains the only restore rehearsal evidence.
- Main branch protection and required status checks remain disabled according to the existing ruleset audit. The workflow path gate reduces test/docs-only redeploys but does not replace repository merge protection.
- No production D1, Worker, public/auth source, user, session, balance, ledger, round or settlement was changed in this run.


## Run 177 — exact-head CI and release-path evidence — 2026-12-14T16:27:46+07:00 (Asia/Jakarta)

- Validation PR #60 head `209f44ffbf51b1933ff2b23b23d4bec66286b454`; Actions run #49254281019.
- `npm run source:pack`: PASS.
- `npm install --no-audit --no-fund`: PASS.
- `npm run check`: PASS.
- `npm test`: 300/300 PASS, 0 failures, 0 skipped. Eight new API contract cases passed.
- Deployment classifier: `runtime_changed=false`; existing Worker deploy job SKIPPED.
- This was a pull_request validation run only. No production deployment, D1 operation, migration, restore, rollback, or secret read was performed.
- Cloudflare live Worker/D1 revalidation was unavailable to the non-interactive tool session; retain Run 176 as the last verified live snapshot rather than claiming a fresh v74/schema check.


### Run 178 — PR #51 exact-head CI (2026-12-14T17:31:06+07:00, Asia/Jakarta)

| Check | Result |
|---|---|
| Source pack | PASS |
| Dependency install | PASS |
| `npm run check` | PASS |
| `npm test` | PASS — 346/346, 0 failed, 0 skipped |
| Production Worker deploy | SKIPPED |

Evidence: GitHub Actions run `49266634272` on PR #51 candidate head `3f64903993c168d199123b91452986a61c79c6fc`. This is a non-production candidate validation; it does not establish production Owner provisioning, secret provenance, D1 state, or Gate 0 GO. Independent review is pending.


### Run 178 follow-up — validation snapshot (2026-12-14T17:41:14+07:00, Asia/Jakarta)

| Change | Evidence | Result |
|---|---|---|
| PR #51 compute-only challenge implementation | Actions #49266634272, head `3f64903993c168d199123b91452986a61c79c6fc` | source pack PASS; check PASS; tests 346/346 PASS; deploy SKIPPED |
| PR #51 latest test-only refinement | Actions #49267510289, head `7e295b7a303249c000d8f09ddce7a1f4c0c7d651` | PENDING at capture |
| PR #60 Gate 0 audit branch | Actions #49267142852, head `2ba72068ac2e9e78f887cf951425630ac912dbf1` | source pack PASS; check PASS; tests 300/300 PASS; deploy SKIPPED |

Independent security review of PR #51 is unavailable because the review service returned a usage-limit notice. This is not a passing review.


### Run 178 final validation snapshot (2026-12-14T17:43:15+07:00, Asia/Jakarta)

| Validation | Exact head | Result |
|---|---|---|
| PR #51 Owner security candidate | `7e295b7a303249c000d8f09ddce7a1f4c0c7d651` | source pack PASS; `npm run check` PASS; `npm test` 346/346 PASS; deploy SKIPPED |
| PR #60 Gate 0 audit branch | `15934b821e2c552cc0e9e35962c27d181cff4a8b` | source pack PASS; `npm run check` PASS; `npm test` 300/300 PASS; deploy SKIPPED |

Independent security review is not available in this run due the code-review service usage limit. CI validates code/tests, not the missing production CSPRNG secret provenance or Owner provisioning. Overall Gate 0 remains NO-GO.


### Run 179 — source inventory validation (2026-12-14T17:45:39+07:00, Asia/Jakarta)

Audit PR #60 exact head `833240734dfb2d3af43687c2d08996228ae280db` passed Actions #49268046257: source pack PASS; `npm run check` PASS; `npm test` 300/300 PASS, 0 failed, 0 skipped; production deploy SKIPPED. This validates audit docs/tests only, not live external-consumer attribution or Koin integration.


### Run 180 — frontend route/source validation (2026-12-14T17:49:10+07:00, Asia/Jakarta)

Audit PR #60 exact head `5405a2c264850178b9fd5106922266df6ad6ec6d` passed Actions #49268631674: source pack PASS; `npm run check` PASS; `npm test` 300/300 PASS, 0 failed, 0 skipped; production deploy SKIPPED. The source map itself is based on current main SHA `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.


### Run 181 — migration catalog evidence and audit CI (2026-12-14T17:58:23+07:00, Asia/Jakarta)

- Source audit: all 22 migration SQL files on main were fetched; exact blob SHA catalog and DDL object inventory recorded in `evidence/run181-database-schema-migration-catalog-20261214-175823wib.md`.
- PR #60 current audit head `504a097b1016d37f7a3b7379b07efec4006b5891`, Actions run #898 / `49269273113`: validation job SUCCESS; source pack PASS; dependency install PASS; `npm run check && npm test` PASS; 300/300 tests, 0 failures; production Worker deployment SKIPPED.
- This CI validates the audit branch before the Run 181 documentation commit; the new commit will receive its own docs-only validation run. No D1 query, migration, production deployment or restore occurred in Run 181.


### Run 181 exact-head CI closeout — migration catalog docs commit (2026-12-14T18:04:13+07:00, Asia/Jakarta)

- Audit branch head `35588782c8cb42ef2116f33520c3bcbba96a96c3`; Actions run #901 / `49271307862`: SUCCESS.
- Source pack PASS; dependency installation PASS; `npm run check` PASS; `npm test` PASS — 300/300, 0 failures; deployment classifier `runtime_changed=false`; Worker deployment job SKIPPED.
- Workflow job log: `151589990429`. This is exact-head validation of the Run 181 audit documentation commit; no production Worker or D1 action occurred.


## Run 182 — exact-main and Owner guard candidate validation (2026-12-14T18:28:18+07:00)

- Main commit `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`: Actions #886 / `49238363888` SUCCESS; validation job completed; Worker deploy job SKIPPED. This validates the current main commit, not live production state.
- Audit branch exact head `85d47e2dc5e7c076d9557e3be93f25bbccbf5ecc`: Actions #902 / `49271638299` SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 300/300 PASS; Worker deploy SKIPPED.
- Owner guard fix PR #62 candidate head `b4591f6c428c8861e9963f846150d49cb36e5674`: Actions run `49276683502` IN_PROGRESS at capture. No pass is claimed.
- Cloudflare live Worker/D1 read was blocked by interactive authorization in this non-interactive execution. Native D1 restore and production Worker rollback remain NOT RUN.
- No production deploy, D1 operation, secret change, or data mutation occurred.


### Run 182 Owner guard candidate — final exact-head validation (2026-12-14T18:37:20+07:00)

| Check | Result |
|---|---|
| Candidate head | `d59882066a7bd319eee2a0f5ceb5d1a28ba98bf0` |
| Actions | `49277242070` — SUCCESS |
| Source pack | PASS |
| `npm run check` | PASS |
| `npm test` | PASS — 293/293, 0 failed, 0 skipped |
| Runtime change classifier | false |
| Production Worker deployment | SKIPPED |

The earlier candidate head `b4591f6c428c8861e9963f846150d49cb36e5674` failed two existing Owner-login tests because the FakeD1 fixture did not model guard creation. The production login path and fixture were updated; the latest exact-head run passes. PR #62 remains draft/open/unmerged. This CI result is synthetic QA, not live production Owner readiness.


## Run 182 exact-head CI closeout (2026-12-14T18:40:10+07:00, Asia/Jakarta)

- Audit branch `audit/gate0-v11` exact head `eea3c6f93a902a4be36dbbda38e5252f14df017a`, PR #60: Actions run `49277546214` SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 300/300 PASS, 0 failures, 0 skipped; production Worker deploy SKIPPED.
- Owner guard remediation PR #62 exact head `d59882066a7bd319eee2a0f5ceb5d1a28ba98bf0`: Actions run `49277242070` SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 293/293 PASS, 0 failures, 0 skipped; production Worker deploy SKIPPED. PR #62 remains draft/open/unmerged and mergeable; independent security review and production secret provenance are still pending.
- The initial PR #62 head failed two Owner-login tests because the FakeD1 harness lacked Owner guard creation. The candidate was corrected to atomically create/adopt and verify the singleton Owner guard; the latest exact-head suite passes.
- No production deployment, D1 query/write, migration, restore, provisioning, balance/ledger/round/settlement mutation, public/auth page change, secret change, or traffic shift occurred.
- Gate 0 remains NO-GO. Next exact work: obtain live Cloudflare read-only D1/Worker revalidation through authorized control-plane access; continue unresolved public-baseline and independent Owner review evidence.


## Run 183 — G0-OWNER-BOOTSTRAP-ROUTE-REACHABILITY-183 (2026-12-14T19:23:11+07:00, Asia/Jakarta)

- Authoritative source reopened and SHA-256 verified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, original source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Current production base rechecked: `main` commit `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`. Current-main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18` still routes every `/api/owner/*` request through `biner_owner_session`; `POST /api/owner/bootstrap` expects an authenticated non-Owner and therefore cannot be reached by a first-time Member using only `biner_session`.
- Non-production remediation continued on existing PR #62, branch `fix/gate0-owner-guard-main-20261214`, based on the current main SHA. Latest candidate commit at this audit capture: `b96d7c42419a3975569198c456294c876671ea30` (PR remains draft/open/unmerged).
- Candidate source changes: the bootstrap POST alone uses the Member session; other Owner routes still require `biner_owner_session`. The handler requires the bootstrap secret using constant-time comparison, allows only Member/guarded Owner recovery, blocks when separate Owner credentials are configured, checks singleton Owner state, performs guard creation and role promotion in a D1 batch, issues a 4-hour HttpOnly/Secure/SameSite=Strict Owner cookie, and supports recovery after re-authentication.
- Concurrency hardening: first-time Owner-session insertion is gated by SQLite `changes()=1` immediately after the conditional role promotion; only the invoking Member session is consumed after successful insertion. A stale concurrent bootstrap request cannot delete or invalidate the first successful Owner session. Existing Owner-session recovery adds a new Owner session and consumes the current Member session.
- Runtime tests added: first-time Member promotion/session issuance and recovery; invalid bootstrap key; existing singleton Owner conflict; Admin-cookie rejection; separate Owner-credential configuration. A source regression asserts the Member-session route exception and the `changes()=1` gates.
- GitHub Actions run #913 / `49287065468` on candidate commit `f7b85f75e81a00a5d917214f79571985dc4b7ae4`: source pack PASS, `npm run check` PASS, `npm test` PASS **296/296**, production Worker deployment SKIPPED. Run #914 / `49287353078` on latest test-only commit `b96d7c42419a3975569198c456294c876671ea30` was IN_PROGRESS at capture; no result is claimed.
- Local SQLite syntax/behavior smoke: PASS for first promotion, stale duplicate request (no second session and no invalidation), and Member-to-Owner session recovery. This is an isolated SQLite test, not a production D1 query or restore test.
- Cloudflare D1 Studio read-only request was attempted but returned `User input required` in the non-interactive run; no SQL was dispatched. Live Worker version/traffic and production D1 schema remain BELUM DIKETAHUI for this run.
- Production effects: public pages NO; production auth/Worker NO; D1 NO; balances/ledger/rounds/settlements/users/secrets NO. Production database metadata for this run: `rows_written=0`, `changed_db=false`.
- Gate 0 remains NO-GO because the candidate is unmerged, latest CI is pending, Cloudflare live state is unavailable, and other critical Gate 0 evidence remains open.
- Next exact task: close Actions #914 for the exact candidate head, update PR #62 evidence, then resume live Worker/D1 and remaining Gate 0 source/deployment checks.


### Run 183 exact-head CI closeout (2026-12-14T19:23:11+07:00)

- PR #62 latest exact head `b96d7c42419a3975569198c456294c876671ea30`; title/body updated to include the bootstrap route/session remediation.
- GitHub Actions run #914 / `49287353078`: SUCCESS. Source pack PASS; `npm run check` PASS; `npm test` **297/297 PASS**, 0 failures, 0 skipped; runtime path classifier reported `runtime_changed=false` for the pull_request event; production Worker deployment SKIPPED.
- New regression test verifies that only `POST /api/owner/bootstrap` selects the Member session and that session insertion/consumption remains gated by `changes()=1` after successful singleton promotion.
- Candidate remains draft/open/unmerged. Current `main` remains `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`; this closes the source-level candidate implementation/test task, not the production blocker.
- Cloudflare live Worker/D1 state, Owner secret provenance, independent security review, and other Gate 0 critical evidence remain open. Overall Gate 0 remains NO-GO.


## Run 183 public reachability and audit CI follow-up (2026-12-14T19:23:11+07:00)

- Public root probe: web open reported the URL inaccessible to the browser tool; runtime DNS lookup returned no address; `curl -I --max-time 12 https://biner.my.id/` failed with `Could not resolve host`. No HTTP status, route response, screenshot, or screenshot SHA-256 was obtained. This is a resolver/runtime reachability failure, not proof that production is down. Public route HTTP status remains BELUM DIKETAHUI.
- Audit branch exact head `5ea6db135db77927f2fce87049c88da312ed143f`: Actions #916 / `49287906427` SUCCESS; source pack PASS; `npm run check` PASS; `npm test` **300/300 PASS**, 0 failures, 0 skipped; runtime path classifier false; production deployment SKIPPED.
- PR #62 candidate exact head `b96d7c42419a3975569198c456294c876671ea30`: Actions #914 / `49287353078` SUCCESS; source pack PASS; check PASS; `npm test` **297/297 PASS**; production deployment SKIPPED. PR remains draft/open/unmerged.
- Cloudflare D1 Studio still requires interactive authorization; no live SQL was sent. Worker active version/traffic and D1 schema remain BELUM DIKETAHUI.
- Gate 0 remains NO-GO: public route status/screenshots, live Worker/D1, Owner secret provenance/review, and other critical matrix items are not all evidenced.


### Run 183 Owner bootstrap rate-limit hardening and exact-head closeout

- PR #62 latest candidate commit: `3fd8d5275361e299313c15735b8e8a6bfef069f1`; current main remains `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- Added per-Member/IP bootstrap attempt limiting using the existing `auth_attempts` contract: 8 failed attempts within a 15-minute window cause HTTP 429 / `RATE_LIMITED`. Successful key validation clears the limiter. The bootstrap regression confirms eight invalid keys leave the Member role/Owner guard unchanged and the next attempt is rate-limited.
- Actions #918 / `49288500537` on exact head `3fd8d5275361e299313c15735b8e8a6bfef069f1`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` **298/298 PASS**, 0 failures, 0 skipped; production deployment SKIPPED.
- PR #62 remains draft/open/unmerged. No production Worker, D1, secret, user, session, balance, ledger, round, settlement, public page or auth page changed. Live Cloudflare Owner/secret state and independent security review remain unresolved. Gate 0 remains NO-GO.


### Run 183 audit-branch exact-head CI closeout (2026-12-14T19:23:11+07:00)

- Audit branch `audit/gate0-v11` exact head `dc68f3120b650b1d729c724f7d3edfbc87cf561e`; PR #60 remains draft/open and audit-only.
- Actions #919 / `49288845341`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` **300/300 PASS**, 0 failures, 0 skipped; runtime classifier false; production Worker deployment SKIPPED.
- PR #62 candidate exact head `3fd8d5275361e299313c15735b8e8a6bfef069f1`; Actions #918 / `49288500537`: SUCCESS; source pack PASS; check PASS; `npm test` **298/298 PASS**; production deployment SKIPPED.
- Both CI results validate non-production branches only. Current main remains unchanged and Gate 0 remains NO-GO.



## Run 184 — Owner bootstrap candidate exact-head CI (2026-12-14T20:31:52.439+07:00)

- Candidate PR #62 branch `fix/gate0-owner-guard-main-20261214`, exact head `40bc7149fd54b194cb7d73aced6553d337744bf5`, based on current main `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660` (14 commits ahead, 0 behind).
- Actions run #923 / `49297603440`: SUCCESS. Source pack PASS; `npm run check` PASS; `npm test` 299/299 PASS, 0 failures, 0 skipped. Runtime path classifier false; production Worker deployment SKIPPED.
- Added atomic dual-key IP/Member throttle and strict 256-bit bootstrap key format validation; added concurrent burst, cross-IP/cross-member, and malformed-secret regressions. Exact SQL also passed an isolated in-memory SQLite smoke; no production D1 statement was run.
- PR remains draft/open/unmerged with zero independent reviews. This CI validates the candidate branch only, not production Owner readiness or deployed Worker behavior.
- No production deployment, D1 read/write, migration, restore, provisioning, secret change, or user/session/balance/ledger/round/settlement mutation. Gate 0 remains NO-GO.



## Run 184 audit-branch CI closeout (2026-12-14T20:35:37.302+07:00)

- Audit branch `audit/gate0-v11` commit `dd7f77d9ed7bd69474d540e492e847fb04f5026d`, PR #60: Actions #924 / `49298048681` SUCCESS. Source pack PASS; `npm run check` PASS; `npm test` **300/300 PASS**, 0 failures, 0 skipped; runtime_changed=false; production Worker deploy SKIPPED.
- The validated tree includes the Run 184 Owner bootstrap evidence and Gate 0 route/auth/decision documentation. This is audit-only CI and does not establish live Worker/D1 state or public HTTP/screenshot status.



## Run 184 final audit-head closeout (2026-12-14T20:38:42.345+07:00)

- PR #60 audit branch exact head `f56ee32de4e227fb0b304ffcd0b4f788f0a975a2`; Actions #926 / `49298965841`: SUCCESS. `npm run source:pack` PASS; `npm run check` PASS; `npm test` **300/300 PASS**, 0 failures, 0 skipped; runtime_changed=false; production Worker deploy SKIPPED.
- PR #62 Owner candidate exact head `40bc7149fd54b194cb7d73aced6553d337744bf5`; Actions #923 / `49297603440`: SUCCESS; `npm test` 299/299 PASS; deploy SKIPPED.
- Both are non-production validation only. PR #62 has no independent reviews. Production D1/Worker/secret state and public route HTTP/screenshot evidence remain unresolved.


## Run 185 — CSRF reproduction and candidate test boundary

- Reproduction commit `819dd3ee0c73d8e44097326aaa1322f4c01335ee`, Actions #936 / `49310917030`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 301/301 PASS; deployment SKIPPED because `runtime_changed=false`.
- Candidate correction head `915a40375536edc4f01b49903d8b3c497cceebfa` adds Origin/Fetch Metadata rejection tests and same-origin/no-Origin allow-path tests. Actions #938 / `49311252550` was in progress at capture; exact-head pass remains pending.
- No production deployment, Worker change, D1 query/write, secret change, or user/session/balance/ledger/round/settlement mutation occurred.
- This validates a source/test harness only. Live Worker, D1, DNS/HTTP and visual baseline remain BELUM DIKETAHUI.


### Exact-head security-candidate CI

- Owner bootstrap + Origin/Fetch Metadata candidate PR #62 exact head `915a40375536edc4f01b49903d8b3c497cceebfa`, Actions #938 / `49311252550`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 301/301 PASS; 0 failures/skips; Worker deploy SKIPPED because `runtime_changed=false`.
- No production deployment or database operation occurred. Independent review and live Cloudflare verification remain open.


### Audit documentation branch exact-head CI

- PR #60 exact head `8f13f9b8da3418cb3bc6da50212f5dcf20b97ecb`, Actions #941 / `49311818172`: SUCCESS; `npm run source:pack` PASS; `npm run check` PASS; `npm test` 300/300 PASS; runtime_changed=false; Worker deployment SKIPPED.
- The audit PR contains documentation/evidence only and is not merged into main.


## Run 185 — deployment, branch protection and restore workflow audit

- GitHub main branch metadata: `protected=false`; protection disabled; required status checks empty. Repository rulesets endpoint returned an empty list. The `work/koin-ledger-core-20261214` candidate branch is also unprotected.
- `.github/workflows/deploy.yml` blob `24b0bd78c1c200d93ca91db3696bb04e0c0a8048`: push to main deploys when runtime paths change; manual `workflow_dispatch` on main always enters the production deploy job after validation; secret names are `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, `CLOUDFLARE_TOKEN`; no environment approval gate is defined in this file.
- `.github/workflows/biner-gate0-production-restore.yml` blob `1c22324f0c6e8e9e8da063a5ac03fc239421ad53`: manual-only; remote D1 command is export to ephemeral runner; all import/migration/acceptance steps use `--local` and clear Cloudflare token env; snapshot cleanup is `if: always()`. Workflow not executed.
- Restore workflow's documented `CLOUDFLARE_D1_BACKUP_TOKEN` asks for D1 Write although shown remote command is export; least-privilege permission and secret provenance remain unverified.
- Releases list is empty; no formal rollback workflow was found. Tested rollback procedure remains BELUM DIKETAHUI.
- Evidence: `docs/gate0/evidence/release-control-backup-restore-audit-20261214.md`.
- This is GitHub source/config metadata only. Live Worker version/traffic, live D1 schema and Cloudflare secret permissions remain BELUM DIKETAHUI. No production operation occurred.


### Latest audit branch CI after release-control evidence

- Audit PR #60 head `f813e632fd0b4671860edd3c8924d4c747596883`, Actions #944 / `49312543687`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 300/300 PASS; `runtime_changed=false`; Worker deploy SKIPPED.


### Final audit-head validation for Run 185

- Audit PR #60 exact head `89dfb766d222c7001afdc945c2f8c088ec997b38`, Actions #945 / `49312898741`: SUCCESS; source pack/check PASS; `npm test` 300/300 PASS; deployment SKIPPED (`runtime_changed=false`).

### Run 186 — Owner bootstrap audit atomicity candidate

- Added a synthetic regression for D1 audit-insert failure during Owner bootstrap/recovery. Candidate code now includes the audit insert in the same D1 batch as promotion, Owner session creation and prior-session rotation.
- Latest candidate head `1b8a9e70e66bd1ccc924f250d8fdb7c40e8266f2`. Actions #948 / `49323315573` was cancelled on predecessor `d3afa9de35ed48175dfb9653482bda31fb7293cb` after a subsequent commit; exact-head CI has not yet been observed. No test PASS is claimed for the latest head.
- No local checkout was available because the execution container could not resolve GitHub; Cloudflare control-plane reads also returned non-interactive `User input required`. No production SQL was sent.
- Production Worker/D1/deployment/data unchanged; `rows_written=0`; `changed_db=false`.

### Run 186 exact-head CI follow-up

- Actions #949 / `49323340409` on candidate head `1b8a9e70e66bd1ccc924f250d8fdb7c40e8266f2`: source pack PASS; dependency install PASS; 301/302 tests passed. The new Owner audit-failure regression passed; one stale source-contract assertion in `tests/audit-context.test.mjs` failed because it expected the old standalone audit call.
- Updated the source-contract assertion to expect `auditStatement()` in the Owner bootstrap/recovery D1 batch and request-context preservation.
- Latest candidate head `1c5d309660e1ae971f414d11f3e7d3ca8db9a47a`; Actions #951 / `49323697570` is in progress. No PASS is claimed yet.
- Worker deployment job remains skipped for the predecessor run because `runtime_changed=false`. No production deployment or D1 operation occurred.

### Run 186 CI closeout

- Exact candidate head `1c5d309660e1ae971f414d11f3e7d3ca8db9a47a`, Actions #951 / `49323697570`: SUCCESS.
- `npm run source:pack`: PASS.
- `npm run check`: PASS.
- `npm test`: 302/302 PASS; 0 failures; 0 skipped.
- Worker deployment job: SKIPPED. This is candidate CI only; no production deployment or D1 query/write.
- Independent review, live Worker/D1 state, public baseline and rollback evidence remain open.

### Run 186 main deployment path evidence

- Current main commit `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`, Actions #886 / `49238363888`: validation SUCCESS; source pack/check PASS; `npm test` 292/292 PASS; runtime classifier `false`; Worker deploy job SKIPPED.
- Historical pipeline upload visible in the latest main run window: Actions #667 / `49041397913`, commit `109877939349191b5951fd765bf57c581642762e`; Wrangler logged Worker `biner` upload and version ID `86341029-5724-49d2-8f1d-5a91d4e4109b` at `2026-12-12T23:40:42Z`.
- This does not prove the current Cloudflare active version or traffic. Prior Run 174 v74/100% snapshot is historical and was not refreshed. Current live Worker state remains BELUM DIKETAHUI.
- Evidence: `docs/gate0/evidence/deployment-pipeline-current-main-20261214.md`. No deployment or production D1 operation occurred.

### D1 batch atomicity source verification

- Cloudflare D1 Worker API documentation confirms `batch()` runs statements in order in one SQLite transaction and commits them together; if any statement fails, none of the batch changes take effect. This supports the synthetic rollback regression's transactional premise.
- Official source: https://developers.cloudflare.com/d1/worker-api/d1-database/ (section `batch()`, last updated 2026-12-08).

### Run 186 audit branch exact-head closeout — 2026-12-14T22:46:01+07:00

- Audit PR #60 exact head `c3fde7cc4f171c23afd20ff697a1e12086a202bd`, Actions #961 / `49325411551`: SUCCESS.
- `npm run source:pack` PASS; `npm run check` PASS; `npm test` 300/300 PASS, 0 failures; `runtime_changed=false`; Worker deployment SKIPPED.
- This validates the audit-doc branch snapshot and its source-evidence additions. No audit documents were deployed.

### Run 187 exact release-control and CI refresh

- Current main SHA `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`, Actions #886 / `49238363888`: validation SUCCESS, `npm test` 292/292 PASS, Worker deploy SKIPPED.
- Audit branch pre-run SHA `fe7b0657cb744668a4ceafb5ee91137ec16e4b89`, Actions #962 / `49325999044`: validation SUCCESS, `npm test` 300/300 PASS, Worker deploy SKIPPED.
- Owner candidate prior head `1c5d309660e1ae971f414d11f3e7d3ca8db9a47a`, Actions #951 / `49323697570`: validation SUCCESS, `npm test` 302/302 PASS, Worker deploy SKIPPED.
- New Owner candidate head `a70c33b0bf36a2802900e791370ee61c743ceeaa`, Actions #964 / `49335217291`: pending at capture; exact-head test result remains BELUM DIKETAHUI.
- Main branch API reports unprotected with no required checks; repository rulesets empty. No build/lint scripts exist in `package.json`; available validation scripts are `source:pack`, `check`, and `test`.
- PR #61 visual Member changes remain unmerged and were converted to draft because Gate 0/public baseline is incomplete.
- No production deployment, D1 operation, backup/restore, migration, secret change, or public/auth modification occurred.

### Run 187 exact-head closeout

- Audit PR #60 head `3d785846b3feaaf1a6017ee714ad73546a704d8b`, Actions #966 / `49335524482`: SUCCESS; `npm run source:pack` PASS; `npm run check` PASS; `npm test` 300/300 PASS; production deploy SKIPPED.
- Owner PR #62 head `20ffae0f7cafa7621c29cccd748098f1266bd6c7`, Actions #967 / `49335696229`: SUCCESS; `npm run source:pack` PASS; `npm run check` PASS; `npm test` 303/303 PASS; production deploy SKIPPED.
- Candidate predecessor Actions #964 failed 1 source-contract assertion; latest exact head corrected the assertion and passed all 303 tests.
- All results are non-production branch CI. No deployment, D1 operation, migration, restore, provisioning, or secret mutation occurred.

### Run 187 final audit documentation head

- Audit branch exact head `6a76b610374364b56a92a29578f79cfb3d9bd2e6`, Actions #972 / `49336587158`: SUCCESS.
- `npm run source:pack` PASS; `npm run check` PASS; `npm test` 300/300 PASS, 0 failures, 0 skipped.
- Production Worker deployment SKIPPED. No production D1 operation or deployment occurred.

### Run 187 latest exact-head audit validation

- Audit PR #60 head `5cadb178184d37425e167a842a761689b004656a`, Actions #974 / `49336920090`: SUCCESS.
- `npm run source:pack` PASS; `npm run check` PASS; `npm test` 300/300 PASS, 0 failures, 0 skipped.
- Production Worker deploy job SKIPPED; no D1 operation or deployment.


## Run 188 — current CI, deployment and restore evidence (2026-12-15T00:36:46.563+07:00)

- Main Actions run #980 for commit `5f842acb635bfcfadb3ad4579ecd6707cc470eda` completed SUCCESS. Validation passed `npm run check` and `npm test`: **294 tests, 294 pass, 0 fail**. The production deploy job also succeeded and uploaded Worker v75 `6861f2a1-6607-40e0-b315-1f06d3030faa` at 100% traffic.
- The deployed change is a Member visual phase-1 commit. Public view/auth function bodies and public-shell/legal/static asset source blobs are identical to v74; the Member bottom-nav order differs from the authoritative ZIP mockup and remains an acceptance issue.
- Deployment workflow `.github/workflows/deploy.yml` deploys automatically on main pushes when runtime paths change; `workflow_dispatch` is also a production release path. No explicit environment approval gate was found in the workflow. Repository rulesets API returned an empty list; direct main branch-protection API read returned 403 through the connector, so current branch-protection state is BELUM DIKETAHUI.
- Production restore workflow #2 failed before snapshot creation at `wrangler d1 export biner-db --remote`, Cloudflare API authentication error code 10000. The CLI also reported that membership-role lookup was unavailable and suggested `User → Memberships → Read`. Restore, candidate migration and acceptance tests were skipped; ephemeral snapshot cleanup succeeded. Exact token permission requirement is BELUM DIKETAHUI. No production D1 write occurred.
- Audit branch PR #60 remains draft/open. Owner Guard candidate PR #62 remains draft/open and has no independent review. Rollback/restore acceptance is still incomplete.


## Run 188 — D1 Time Travel capability note (2026-12-15T00:40+07:00)

- Official Cloudflare D1 Time Travel documentation: https://developers.cloudflare.com/d1/reference/time-travel/ . It documents restore windows up to 30 days on Workers Paid and 7 days on Workers Free; Time Travel does not currently clone/fork a database, and a restore can be undone by using the previous bookmark.
- Current account plan, this database's bookmark, and a non-destructive restore rehearsal are BELUM DIKETAHUI. The production export workflow #2 failed before snapshot creation with API auth error 10000, so no restore acceptance was achieved. No Time Travel restore or production D1 write was attempted.
- The required isolated restore remains blocked until a safe export/restore path is verified without exposing production PII or overwriting production D1.


## Run 189 follow-up — v79 production release snapshot (2026-12-15T01:15:48.344+07:00)

- Current main `38c5998dcdb11eb49f3b150d4f19836ef637239c`; main Actions #1028 / run `49355234551` passed validation and deployed Worker v79. Active deployment `d730e6c5-7b64-4a3e-a3d2-2fbe8b4b3bd0`, version `ddf1b80c-46f8-4e7f-9baf-c91c0c11f5df`, 100% traffic, created `2026-12-14T18:08:22Z`.
- Commit #1028 changed `src/ui.js` and tests only; no Worker API, migration, D1 schema, ledger or balance changes. This UI-only production rollout was performed by existing main automation, not by this audit run; it occurred while Gate 0 remained NO-GO and is recorded as a sequencing risk.
- Main branch protection remains false and repository rulesets remain empty. Existing deploy workflow has no environment approval gate.
- Audit PR #60 remains draft/open; latest branch commit `1a0c39db36c9bd33337ade958f7c6054f023b2bd`; CI result for this latest commit is pending at capture. Earlier audit commits #1018 passed; #1025 and #1030 were not final at their respective captures.
- PR #62 remains draft/open/unmerged with no review records; its earlier CI #967 passed 303/303. PR #67 remains draft after the Gate 0 hold.
- Scripts remain `source:pack`, `source:restore`, `dev`, `deploy`, `db:local`, `db:remote`, `test`, `check`; no build/lint script. D1 Time Travel bookmark is available, restore verification remains incomplete.
- No production deployment or D1 write was initiated by this run. The v79 deployment was already performed by main workflow #1028.


## Run 189 correction — authoritative v79 deployment identifiers (2026-12-15T01:17:51.656+07:00)

- Fresh Cloudflare deployment listing supersedes earlier mistyped IDs: deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`; version ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`; version number 79; traffic 100%; created `2026-12-14T18:08:22.110488Z`.
- Main commit `38c5998dcdb11eb49f3b150d4f19836ef637239c`, workflow #1028, remains the deployment source correlation. Earlier v79 deployment/version IDs written in this run are superseded by the exact IDs above.


## Run 190 — CI, deployment provenance and audit branch state (2026-12-15T01:28:51+07:00)

- Audit branch `audit/gate0-v11` exact pre-run head `9cb101c19a7532f40863c994078e340c2d013f83`; PR #60 remains open/draft. Exact-head Actions run #1042 / `49358453885` completed SUCCESS: source pack, dependency install, `npm run check`, and `npm test` step all succeeded; production deploy job was SKIPPED. Test count is not surfaced by the job summary and is not guessed here.
- Main Actions run #1028 / `49356210543` on `38c5998dcdb11eb49f3b150d4f19836ef637239c` completed SUCCESS; validation and production Worker deploy jobs both succeeded, correlating the existing main release to Worker v79. This deployment predates Run 190 and was not initiated by this audit.
- PR #60 is based on old main `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`, 9 commits behind current main, and remains draft. Its comparison contains 261 changed files: 260 Gate 0 reports/evidence and one synthetic API contract test file. Do not merge the audit PR as-is.
- PR #62 remains draft/open/unmerged with no review records. It is a candidate only; it does not change production.
- `package.json` exposes `source:pack`, `check`, `test`, `dev`, `deploy`, `db:local`, and `db:remote`; separate lint/typecheck scripts are absent. `.github/workflows/deploy.yml` deploys the existing Worker on qualifying main pushes or manual dispatch; PR validation skips production deploy.
- Native production D1 export/restore rehearsal and Worker traffic rollback rehearsal remain NOT VERIFIED. Existing prior export workflow failed authentication before snapshot creation; no restore or rollback was performed in Run 190.
- No production source, Worker, D1, public/auth page, user/session, balance, ledger, round, settlement or secret was changed by Run 190.


## Run 190 addendum — Owner guard regression patch

- Audit branch commit `95825aac43c0382ca20b34e18101db2365fa393e` changes only `src/index.js` and `tests/gate0-api-contract.test.mjs`: enforce the singleton Owner guard during session lookup and add synthetic regression coverage. No production branch or Worker deployment was changed.
- No workflow run/status has yet been surfaced for commit `95825aac43c0382ca20b34e18101db2365fa393e`. Latest completed audit validation remains Actions #1042 on the previous docs-only head `9cb101c19a7532f40863c994078e340c2d013f83`; do not claim the new regression test passed until a run is observed.
- PR #62 candidate CI #967 is SUCCESS, but its FakeD1-only tests do not prove D1 batch atomicity or `changes()` semantics. No production secret or database mutation was performed.


## Run 190 closeout — exact CI log counts and branch synchronization

- Audit PR #60 Actions #1042 / run `49358453885` on the pre-Owner-fix head `9cb101c19a7532f40863c994078e340c2d013f83`: `npm run check` passed; `npm test` passed **315/315**, zero failures; production deploy job SKIPPED.
- Separate Owner-guard candidate PR #62 Actions #967 / run `49335696229`: validation passed; `npm test` passed **303/303**, zero failures. This candidate includes equivalent Owner guard predicates/tests plus broader bootstrap changes, but it is not the same commit as the minimal audit patch.
- Minimal audit patch `95825aac43c0382ca20b34e18101db2365fa393e` has no workflow run/status yet. Do not treat the two previous CI runs as proof for this exact commit.
- Internal sync PR #73 merged main into `audit/gate0-v11` only, merge commit `7011cd03e8255bbf59d58ba68466623f02f8f357`; branch is now 0 behind main. PR #60 remains draft/open; no production deployment was initiated.


## Run 191 — Owner bootstrap candidate and isolated SQL QA

- Audit branch exact head at run start `b8df7ba7982e6552075a9bb1a65173030679ec70`: Actions run #1053 / `49363558037` SUCCESS; source pack, `npm run check`, and `npm test` steps succeeded; production deploy job SKIPPED. Test count not exposed by job metadata.
- Owner candidate PR #62 exact head `20ffae0f7cafa7621c29cccd748098f1266bd6c7`: Actions #967 / `49335696229` SUCCESS; 303/303 tests passed; production deploy job SKIPPED. PR remains draft, unmerged, and has no review records.
- Local SQLite QA replica: 7/7 PASS using production `sqlite_master` DDL and candidate SQL. It covers singleton claim, Member promotion, Owner cookie issuance, audit/session atomicity, concurrent claim, recovery, and rate limiting. Harness `evidence/owner-bootstrap-sqlite-qa.py`; run report `evidence/run191-owner-bootstrap-sqlite-qa-20261215.md`.
- This is not a Wrangler D1 binding or end-to-end Worker runtime test. The next required validation is an isolated local/QA D1 run with the actual applied schema and Worker handler.
- Current production Worker v79 remains at 100% traffic; D1 UUID and migration catalog revalidated. No production deploy, DDL/DML, migration, backup restore, secret change, user/session change, balance, ledger, or round mutation occurred.



## Run 191 final exact-head CI

- Final audit branch head `3dd41e9e4ceee09e1f6f68ce6b919a39d4f92bfa`; Actions run #1058 / `49373526260` completed SUCCESS.
- Exact log confirms `npm run check && npm test`; **318/318 tests passed, 0 failed**, including the new Owner bootstrap SQLite QA wrapper (test 72).
- Existing Worker deployment job was SKIPPED; no production release occurred.

## Run 192 — exact-head Wrangler local D1 integration CI (2026-12-15T03:32:44+07:00)

- PR #62 candidate source commit `7fc83c9497086d79165df30f1db24513fc2a6309`; integration test commit/head `4d6ac56451f4151ee26ab5ba66265bcb794c12a4`.
- GitHub Actions #1062 / run ID `49385684522`: SUCCESS. `npm run source:pack` PASS; `npm run check` PASS; `npm test` **319/319 PASS**, 0 failed, 0 skipped. Wrangler local D1 integration subtest 133 PASS.
- Test runs all 22 migrations in isolated local persistence, starts the actual Worker via `wrangler dev --local`, uses synthetic local-only Member accounts, and deletes the temporary state. The test explicitly asserts `--local` and rejects `--remote` for every D1 CLI command.
- Production Worker deployment job SKIPPED. No production deployment, D1 write, migration, restore, secret change, or user/session/balance/ledger/round mutation occurred.
- PR #62 remains draft/unmerged and lacks independent security review. Production Owner secret provenance/readiness and backup/restore/rollback acceptance remain NO-GO.


## Run 192 addendum — release workflow and branch controls

- Current main commit `38c5998dcdb11eb49f3b150d4f19836ef637239c`, Actions #1028 / `49356210543`: validation SUCCESS and existing Worker production deploy SUCCESS. This correlates current main to the active Worker v79 deployment; the deployment predates this audit run.
- GitHub branch metadata for `main` reports `protected=false`; repository rulesets API returns an empty list. Direct branch-protection details endpoint returned HTTP 403 to this connector, so detailed required-review/status settings remain BELUM DIKETAHUI.
- Audit PR #60 exact head `320fb0e1afab6c4c9d357b19d892a327a60e4214`, Actions #1064 / `49386303127`: validation still IN_PROGRESS at capture; production deploy job is not part of the audit-only pull-request path.
- Owner candidate PR #62 remains draft and has zero submitted review records. It is not a production release.


## Run 192 — public route smoke verification

- Browser Run Playwright session navigated 16 production routes on Worker v79 at viewport 390×844. Results: 16/16 expected final statuses; 200 for public/auth/legal/static routes, 410 for the decommissioned MOU route, 404 for an unknown route. `/favicon.svg` is a source-level 301 redirect and resolves to the 200 WebP asset.
- Route list and source ownership: `docs/gate0/PUBLIC_BASELINE.md`. Screenshot pair: root 390×844 and 1440×900; privacy 390×844.
- This is GET-only browser smoke. No authentication, data mutation, public source edit, or production deployment occurred.


## Run 192 — complete current public route and screenshot baseline

- One Playwright Browser Run session produced 16/16 expected final HTTP statuses at a 390×844 viewport.
- Seven canonical mobile screenshots (root, privacy, terms, Admin, Owner, Admin login, Owner login) and one desktop root screenshot (1440×900) are stored in `docs/gate0/evidence/` with exact SHA-256 metadata in `PUBLIC_BASELINE.md`.
- Visual-diff protocol now fixes viewport, DPR, browser, wait condition, dynamic-region masks, and changed-pixel reporting. No prior historical screenshot set was present; the current set is the initial reference.
- No public/auth source, route, or asset changed; no deployment occurred.


## Run 192 — D1 local backup/restore test and production restore workflow

- Local export/import integration subtest 60 in Actions #1062 passed. It restores a full local D1 SQL export into a second isolated local D1, verifies migration/schema signatures, synthetic wallet/ledger rows, immutable triggers, and foreign-key integrity, then confirms an attempted ledger mutation is rejected.
- Current main workflow `.github/workflows/biner-gate0-production-restore.yml` is manual-only and designed to export production D1 into ephemeral runner storage, restore into local D1, apply candidate migration 0023, run auth/provisioning/round acceptance, and delete SQL snapshots. No execution record is available for this workflow; GitHub secret name presence for `CLOUDFLARE_D1_BACKUP_TOKEN` is BELUM DIKETAHUI.
- Local backup/restore = PASS. Production-snapshot restore = NOT VERIFIED. No production D1 write or restore occurred.


## Run 192 addendum — synchronized Owner candidate CI

- PR #62 candidate head `b13432cbc1e65850e16def0c168bbaf21e2b4854` includes current main `38c5998dcdb11eb49f3b150d4f19836ef637239c` as merge base; compare reports 30 commits ahead / 0 behind / four changed files.
- Actions #1079 / run ID `49388090223`: validate SUCCESS, 319/319 PASS, 0 failures, 0 skipped; local D1 restore subtest 60 PASS; Owner bootstrap/recovery subtest 133 PASS; existing Worker deploy job SKIPPED.
- PR #62 is still draft/open, zero independent reviews, unmerged. Production Worker remains v79; no production change.

## Run 193 — candidate CI, deployment boundary, and local runner limitation (2026-12-15T03:53:44+07:00)

- PR #62 exact candidate head `975780141216958e7716185d0fee2cca2fc87d17`: Actions run `49389740742` validation SUCCESS; `npm run source:pack` PASS; `npm run check && npm test` PASS; 319/319, 0 failures, 0 skipped; Wrangler local D1 integration subtest 133 PASS; Worker deployment job SKIPPED.
- Audit branch head before this documentation update `c3c4d9dd01ed8a68899d86661f920e2ac8ab1854`: Actions run `49389693788` validation SUCCESS; source pack/check PASS; 318/318 tests, 0 failures, 0 skipped.
- A test-only candidate commit `2c8a8e94b05ae09ff9dbed7bcbb685fc77d78a8d` adds same-site sibling-origin/text/plain rejection and no-Origin server-request compatibility assertions to the real Wrangler local D1 integration test. Its exact-head workflow run had not appeared at capture; status is PENDING, not PASS.
- A local shallow clone attempt could not resolve `github.com` in this execution environment. GitHub Actions logs were available and are the current test evidence; no local npm result is claimed.
- Production Worker remains v79/100%; no deploy job was run by this execution. Production D1 was queried with SELECT only; no backup/export/restore was executed.
- PR #62 remains OPEN/DRAFT/unmerged and has no independent security review. Production Owner secret provenance/readiness and production-snapshot restore/Worker rollback remain NO-GO.

## Run 193 exact-head CI closeout — 2026-12-15

- Candidate PR #62 head `2c8a8e94b05ae09ff9dbed7bcbb685fc77d78a8d`, Actions run `49391033123`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 319/319 PASS, 0 failures, 0 skipped; Wrangler local D1 integration subtest 133 PASS.
- The new same-site sibling-origin `text/plain` CSRF rejection and no-Origin server-request compatibility assertions are included in the passing local Worker/D1 integration subtest.
- Deployment job was SKIPPED. PR #62 remains draft/unmerged and has no independent security review. Production Owner secret/account readiness remains absent.


## Run 194 — frontend test inventory and acceptance boundary (2026-12-15T04:28:22+07:00)

- Current main test file `tests/member-koin-ui.test.mjs` blob `0194e9b862c32e8af0ddf1705c0cc20e15d99b6f`: 320 lines, 25 test cases.
- These are source/markup contract tests; no browser E2E or measured coverage report is present in this test file. The package has no dedicated lint, build, typecheck, or coverage script.
- The suite currently encodes product mismatches (six legacy symbols, separate UP/DOWN confirmation dialogs, clickable Top Up detail, Home/Arena/Log/Profil order). A green suite therefore does not prove final ZIP visual/interaction acceptance.
- Current script contracts: `npm test` = `node --test tests/*.test.mjs`; `npm run check` = syntax checks for `src/index.js` and `src/ui.js`.
- No test was executed locally in this source-mapping run. Candidate PR #62's previously recorded exact-head Actions #1086 is separate Owner/auth regression evidence and does not validate current-main final Member acceptance.


---

## Run 195 — exact audit-head source/API contract CI evidence

- Audit branch commit `6dff3fdad24b2c7fd09cc1a40e8daf292baa24aa` was the exact code/test head immediately before the Run 195 documentation-only commits. The current branch retains the same `src/index.js` blob `35af4f261ea46f25428cc72537422e946a025c5f` and `tests/gate0-api-contract.test.mjs` blob `e8bf1d6d862fb9afa5e498ad81382282e324f89b`.
- GitHub Actions Biner CI run #1094 / `49397994507`: SUCCESS. `npm run source:pack` PASS; `npm run check` PASS; `npm test` 318/318 PASS, 0 failed; `runtime_changed=false`; production Worker deploy job SKIPPED.
- The API contract suite adds source-level checks for Owner guard, bootstrap session selection, namespace role/cookie isolation, member notification ownership, missing Koin endpoints, retired routes, malformed JSON, auth throttle, pause and OPTIONS/CORS behavior.
- Run 195 documentation commits did not change runtime source. No new CI run was reported for the final docs-only head at capture; the last exact code/test head above remains unchanged.
- The candidate Owner implementation remains non-production. The broader PR #62 is still draft/unmerged/unreviewed; local Wrangler D1 bootstrap/rollback evidence exists there but is not production proof.
- No production deployment, public/auth change, D1 mutation, user/session/balance/ledger/round/settlement mutation or secret change occurred.


## Run 196 — Exact-head Owner candidate QA

- PR #62 head: `2c8a8e94b05ae09ff9dbed7bcbb685fc77d78a8d` (`refs/pull/62/head`).
- Actions #1086 / `49391033123`: SUCCESS; `npm run source:pack` PASS; `npm run check` PASS; `npm test` 319/319 PASS, 0 failed, 0 skipped.
- Wrangler local D1 integration subtest #133 PASS. The test applies 22 migrations to an isolated local D1 database, runs `wrangler dev --local`, injects audit failure to prove batch rollback, then tests successful bootstrap/session issuance, Owner session rotation, A/B ownership, second-Member rejection, CSRF and rogue Owner rejection.
- Deployment job was SKIPPED; log explicitly records `Production runtime changes: false`.
- Review submissions on PR #62: 0. Independent review is not complete.
- Production Owner secret binding names absent: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. UI call-site audit finds no `/api/owner/bootstrap` or `bootstrapKey` use. This is a release blocker even though the API-level local test passes.
- Evidence: `evidence/run196-owner-bootstrap-candidate-review-20261215.md`.


### Run 196 addendum — Owner control-login local D1 regression added

- Added test-only coverage to PR #62 candidate file `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` in commit `1efac9a04864e744c732de7e00a78c0b762bcbc1`.
- New Wrangler local D1 test uses synthetic `OWNER_USERNAME`/`OWNER_PASSWORD` in a temporary `.dev.vars` file and covers: first Owner creation, adoption of one active legacy Owner, rejection of multiple Owner rows, rejection of an inactive Owner, guard-bound Owner session issuance and Owner-only route access.
- Every migration command explicitly uses `--local`; the test creates and deletes an isolated temporary D1 store. No production secrets or production data are used.
- GitHub Actions #1108 / `49421108264` was created for exact candidate head `1efac9a04864e744c732de7e00a78c0b762bcbc1` and is **PENDING** at this observation. No pass is claimed yet.
- The Owner login UI path is `POST /api/owner/login`; the new test exercises that same server contract with local synthetic credentials. The UI still does not call the bootstrap-key API, which remains an API-only fallback.
- No runtime source, UI/auth page, public page, production Worker, D1, balances, ledger, rounds, settlements, users or secrets were changed. PR #62 remains draft/unmerged and independent review remains outstanding.
- Next exact task: `G0-R197-VERIFY-CI-1108-OWNER-CONTROL-LOGIN`; after CI, record the result and continue independent review/production secret readiness evidence.


### Run 196 addendum — D1 backup and restore capability evidence

- Cloudflare D1 metadata GET: `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 19 tables, 319,488-byte database file, region APAC, read replication disabled.
- Read-only Time Travel bookmark GET succeeded at 2026-12-15T06:37:48+07:00; current bookmark `0000035a-00000000-00005141-19ecfa414351acb84b2991d15d1ac62c`. Cloudflare exposes the Time Travel restore endpoint, but **no production restore was executed**.
- Exact candidate Actions #1086 local D1 test #60, “D1 local SQL export restores schema, migration ledger, synthetic rows and immutable triggers”, PASS (21.9 seconds). This verifies a local export/restore round trip, not production restore.
- Backup/restore capability is therefore **PARTIAL/PASS for local mechanism**; production restore drill remains intentionally unexecuted and must use an isolated QA target.
- D1 counts remain SELECT-only: `rows_written=0`, `changed_db=false`.


### Run 197 — exact-head authentication regression CI — 2026-12-15T00:58:31.084Z (Asia/Jakarta 2026-12-15, 07:58:31)

- Candidate PR #62 exact head `eb374f2042ab41d21701d7875ce860654b5d8fe1`; Actions #1125 / `49433460895` completed SUCCESS.
- Workflow steps: source packing PASS; dependency install PASS; `npm run check && npm test` PASS. Node test summary: 322 tests, 322 pass, 0 fail, 0 skipped.
- Wrangler local D1 integration: Owner bootstrap/recovery test 133 PASS; Owner control login create/adopt test 134 PASS; concurrent Owner login throttling test 135 PASS; concurrent Member login throttling test 136 PASS.
- PR event ran validation only; production deploy job was not scheduled. The workflow deploy condition remains runtime-affecting push to `main` or manual dispatch on `main`. A merge/push to main would therefore be a production change and remains blocked by Gate 0 release controls.
- Run #1123's four test failures were test harness/fixture issues, corrected before the passing #1125 head. No test is skipped to obtain the pass.
- Backup/restore remains PARTIAL: local D1 export/restore test passed earlier; production restore/rollback drill is still not demonstrated. Evidence: `docs/gate0/evidence/run197-owner-member-auth-rate-limit-review-20261215.md`.


## Run 199 — auth candidate CI and release boundary (2026-12-15T08:31:42+07:00)

- Current main CI run #1028 / `49356210543`, exact main SHA `38c5998dcdb11eb49f3b150d4f19836ef637239c`: validation and production deploy jobs succeeded; this is the existing Worker v79 deployment lineage. No new production deploy was triggered by this run.
- PR #62 prior candidate head `eb374f2042ab41d21701d7875ce860654b5d8fe1`, Actions #1125 / `49433460895`: 322/322 tests passed; validation passed; production deploy job skipped.
- Updated candidate head `dad5dfbce0207c041501ddeb6fd93601a0f25ed2`, Actions #1136 / `49439563105`: IN_PROGRESS at capture. New registration concurrency integration test and source regression are not yet accepted until this exact-head run completes.
- Existing local D1 restore test verifies a local export/restore round trip only. No production D1 restore was executed. Worker rollback/traffic rollback drill remains unverified.
- `npm run check` and `npm test` are the available validation scripts; no separate lint/typecheck/coverage script was found. No production deployment or database write occurred in this run.


### Run 199 addendum — exact candidate CI completed (2026-12-15T01:38:55.685Z)

- Candidate branch `fix/gate0-owner-guard-main-20261214`, exact head `dad5dfbce0207c041501ddeb6fd93601a0f25ed2`.
- GitHub Actions #1136 / run `49439563105`: **SUCCESS**. `npm run source:pack` PASS; `npm run check` PASS; `npm test` **324/324 passed, 0 failed, 0 skipped**.
- The new Wrangler local-D1 integration subtest `Member registration atomically rate limits concurrent attempts by IP` passed as subtest 138. The source regression `registration IP limiter uses atomic admission instead of a read-then-increment race` passed as subtest 22.
- Validation job succeeded; production Worker deployment job was **SKIPPED**. This verifies candidate code/tests only, not a production release.
- PR #62 remains OPEN/DRAFT and has zero review submissions. Production Owner secrets/account/guard remain absent; Gate 0 stays NO-GO.

## Run 200 — current main CI and production deployment

GitHub Actions #1164 / 49446567656 on main head edab35c724d8cf83d094dbb761d2a845aad56bb5 succeeded. The validation job completed source:pack, npm run check and npm test successfully. The Deploy existing BINER Worker job also succeeded, creating Cloudflare deployment 0661a35b-3612-4ab8-9ade-9eef1bb45c92 and active Worker version 83 at 100%; the one-minute cron is active.

main is unprotected and has no required status checks. The deploy workflow automatically deploys runtime-path changes from main; this deployment occurred during the documented Gate 0 NO-GO window. Production D1 migrations 0023–0026 are also present; the migration actor/command is BELUM DIKETAHUI. No fresh public/auth smoke, visual screenshot comparison, production backup/restore drill, or rollback drill was performed in this run. Existing local D1 restore evidence is not production restore evidence. See evidence/run200-live-production-rebaseline-20261215.md.


## Run 201 — validation/release state

Main run #1185 / `49449029712`: validation job PASS; production D1 migration job failed with Cloudflare API error 7403 (“The given account is not valid or is not authorized to access this service”); Worker deploy step SKIPPED. PR #89 run `49455104492` remained IN_PROGRESS after source packing and dependency installation passed; `npm run check && npm test` had not completed at snapshot time. D1 Time Travel bookmark exists, but retention plan, restore drill, and Worker rollback drill remain BELUM DIKETAHUI. No production restore was attempted. Evidence: `evidence/run201-owner-guard-csrf-current-main-20261215.md`.


## Run 201 — release pipeline change-control

Main workflow run #1183 (`a6f8ca50...`) validated and deployed Worker successfully; it did not run a D1 migration step. Main run #1185 (`ab8c9fb...`) added a production D1 migration step, failed with Cloudflare API error 7403, and skipped Worker deployment. Cloudflare audit logs show the Worker deployment at 02:41:41Z but no D1 migration event; migration 0027 appears in D1 at 02:45:12Z with actor/command BELUM DIKETAHUI. PR #90 now proposes manual-only production migration/deploy with explicit approvals and exact Gate 0/backup/rollback evidence; it remains unmerged and unreviewed. Current main still has automatic push-to-production behavior until that safety PR is reviewed and merged.


## Run 201 — public network smoke limitation

Runtime HTTP smoke attempts to `https://biner.my.id/`, `/login`, `/register`, `/terms`, and `/privacy` failed before connection because the local resolver returned `Could not resolve host: biner.my.id` (HTTP 000); web retrieval also could not access the domain. This does not prove a production outage. Public route HTTP status and screenshot baseline remain BELUM DIKETAHUI. D1 Time Travel docs (last updated 8 Dec 2026) state automatic bookmarks and 7-day Free / 30-day Paid retention; the active account plan is unknown. Restore is explicitly destructive and overwrites the database, so no production restore was attempted. https://developers.cloudflare.com/d1/reference/time-travel/ https://developers.cloudflare.com/api/d1/time-travel/methods/restore/.


## Run 201 — PR validation outcomes

PR #89 run `49456115848` on head `8e3bf4a3ebfbecb5b5055a004b256823ed8818a6`: source packing PASS, dependency install PASS, `npm run check` PASS, `npm test` 341/341 PASS; production deploy job SKIPPED. PR #90 run `49456299732` initially failed 1 of 323 tests because the static test sliced an input block at its first line; this was corrected on head `80ca76057922e34a1e40443e727bf3945b3553e4`, with rerun `49456560314` IN_PROGRESS. No production deployment/migration was run by either PR workflow.


## Run 201 — release-gate CI closure

PR #90 head `80ca76057922e34a1e40443e727bf3945b3553e4` passed run `49456560314`: source:pack PASS, `npm run check` PASS, `npm test` 323/323 PASS; production deploy job SKIPPED. PR #89 head `8e3bf4a3ebfbecb5b5055a004b256823ed8818a6` passed run `49456115848`: `npm run check` PASS, `npm test` 341/341 PASS; production deploy job SKIPPED. Both PRs remain open/unmerged and independent review is pending.

## Run 202 delta — release workflow and production deployment

- PR #93 merge commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` triggered Actions #1232. The run applied production D1 migration 0028 and deployed Worker deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` at `2026-12-15T04:30:16.168586Z`, 100% allocation, while Gate 0 was NO-GO.
- Main release-safety hotfix `6106adc725e959fa5e522cae4afece0e0b791d27` made production deploy manual-only, requiring workflow_dispatch and explicit release, migration, and deploy approvals plus current Gate 0/backup/rollback evidence. Action #1233 passed 334/334 and skipped deployment. Docs-only Action #1234 passed and skipped deployment.
- Main head is `88c2438c05c3e7f2015cac527fe2b92ab137b9ce`; branch API reports `protected=false`. The workflow gate now prevents ordinary pushes from deploying, but branch protection is still absent.
- PR #89 exact-head Action #1235 passed 356/356; no independent review is recorded. PR #90 was closed as superseded by the main hotfix. PR #94 was closed as superseded by PR #93's updated settlement code.
- Existing backup/restore workflow run #4 failed before export because Actions secret `CLOUDFLARE_D1_BACKUP_TOKEN` was not available. The workflow also checks out stale candidate ref `work/koin-ledger-core-20261214` and expects migration 0023 while production has 0028. No export, local restore, or restore acceptance completed.
- Current D1 Time Travel bookmark after migration 0028: `00000372-00000008-00005142-a8759bae458ead35f5bc8b7a48341c28`. No restore was attempted. Cloudflare documents Time Travel retention of 7 days on Workers Free and 30 days on Workers Paid, and warns restore overwrites the database in place; plan tier remains BELUM DIKETAHUI.


## Run 207 CI/release recheck — 2026-12-15T13:30:08+07:00

- Main HEAD `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`: CI #1293 passed 347/347; Worker deploy job skipped.
- PR #102 exact head `54c7340ca7b4af311b188274a6145f8ff84c3833`: CI #1298 in progress; local full migration application passed, source/test validation still running.
- Main branch API reports `protected=false`; required status checks are disabled. GitHub connector could read this state but cannot administer protection in this execution.
- `.github/workflows/biner-gate0-production-restore.yml` is workflow_dispatch-only and exports production D1 read-only before local restore/migration. It was not dispatched because no workflow-dispatch action is exposed by the available GitHub connector. No production restore was run.


### Run 207 active deployment metadata — 2026-12-15 13:33 WIB

- Active Worker version #89 metadata confirms `fetch` and `scheduled` handlers, compatibility date `2026-11-16`, `nodejs_compat`, and D1 binding `DB` to the production database UUID. Secret names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner/bootstrap names are absent.
- Worker version creation time is 2026-12-15T04:30:15Z. Exact source commit for the deployed bundle is **BELUM DIKETAHUI**; current main HEAD was committed later at 05:53:51Z.


### Run 207 exact-head CI acceptance — 2026-12-15T13:38:27+07:00

- PR #102 exact head `00c4566201f14bfa13e5b70175fe252969aada11`, Actions #1300 / run `49480500085`: PASS, `npm run check` + `npm test`, 358/358, 0 failures; all migrations applied on isolated local D1; deployment SKIPPED.
- This is candidate-branch validation only; PR remains open/unmerged and no production deployment was performed.


### Run 208 — exact-head CSRF regression CI (2026-12-15T14:27:12+07:00)

- PR #102 head `16eeb47a91508d5c603ccaa7d5e5db44262addf2`; Actions #1301 / run `49487968104`.
- At observation, source packing, dependency installation and full migration history on isolated local D1 were PASS; source/regression validation remained IN_PROGRESS. No final result claimed.
- Prior head `00c4566201f14bfa13e5b70175fe252969aada11` passed Actions #1300, 358/358, with deploy skipped. The new CSRF regression is not covered by that prior result.
- Production Worker v89 remains unchanged; no production deployment, D1 migration, backup restore or traffic shift was run.
- Main branch protection remains disabled with required checks off. Independent security review is absent.

## Run 209 — exact-head CI and restore rehearsal — 2026-12-15T15:25:00+07:00

- PR #102 current head `bd86316673fb420629022487aae18af4dcb0a8ae`: Actions #1303 success; source pack PASS; full migration history on isolated local D1 PASS; `npm run check` PASS; `npm test` 358/358 PASS; production deploy skipped.
- PR #101 merged; Actions #1288 success; local production-snapshot export/restore, migrations through 0030, SQLite integrity, foreign-key check, Global 50% policy and canonical-symbol verification passed; 347/347 tests. This is not a production Time Travel restore or Worker rollback test.
- PR #99 merged; Actions #1286 success, 347/347. Member Koin integration source is on main but not reflected in active Worker v89 UI/engine blobs.
- Production Worker v89 remains at 100% traffic, deployment #1232. Production D1 remains at migration 0028. No production restore, migration, deployment or data mutation in this run.
- Main branch is not protected. Production rollback evidence remains incomplete; local D1 restore rehearsal is closed.

## Run 210 — CI, backup and release-control refresh — 2026-12-15T16:38:49+07:00

- Main exact-head CI #1293 on `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`: PASS, 347/347; local migration history, source packing, `npm run check`, and `npm test` completed; production deploy job SKIPPED.
- PR #102 exact-head CI #1303 on `bd86316673fb420629022487aae18af4dcb0a8ae`: PASS, 358/358; production deploy job SKIPPED. PR has no review; independent security review remains a blocker.
- Main branch protection is false. Production release and snapshot/restore workflows are manual-only; production export is read-only and restore/migrations occur on isolated local D1. The Time Travel bookmark is readable, but no production restore or Worker rollback drill was executed in this run.
- Worker active version v89 remains at 100%; no deployment was triggered. Public v89 HTTP/screenshot baseline is unavailable due DNS resolution failure.
- Evidence: `docs/gate0/evidence/run210-live-worker-source-map-d1-recheck-20261215.md`.


## Run 211 — exact-head CI and deployment-gate revalidation — 2026-12-15T16:57:52+07:00

- Current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`: Actions #1293 / run `49474712778` SUCCESS; validation job completed; test log `347 passed, 0 failed, 0 skipped`. Deployment job SKIPPED.
- Owner security candidate PR #102 exact head `bd86316673fb420629022487aae18af4dcb0a8ae`: Actions #1303 / run `49497602684` SUCCESS; test log `358 passed, 0 failed, 0 skipped`. Deployment job SKIPPED.
- Both workflows successfully packed source, installed dependencies, applied the full migration history to isolated local D1, and ran validation/regression tests. These CI results do not verify live production transactions, Owner credentials, Worker rollback, or public visual parity.
- PR #102 remains OPEN/unmerged and has zero submitted reviews; independent security review remains a blocker. No production deployment occurred.
- Evidence: `docs/gate0/evidence/run211-live-d1-worker-ci-recheck-20261215-1657wib.md`.


## Run 212 exact-head CI follow-up — 2026-12-15T17:36:12+07:00

Actions #1304 for head `5f9aaaaf22adec60075f07b66679c25ed610ae69` failed 2/359 tests because the FakeD1 test adapter did not handle the managed-Admin lookup issued before configured-credential matching. The D1 migration step passed and deployment was skipped. Follow-up commit `987ee0a5fb4cb4d12fdbd6dacf939c03134b63b6` now skips managed lookup when configured Admin credentials match, while retaining limiter-before-PBKDF2 ordering. Actions #1305 was still in progress at capture; no pass claimed. Evidence: `docs/gate0/evidence/run212-live-worker-d1-public-dns-20261215-1736wib.md`.


## Run 212 — exact-head CI #1305 — 2026-12-15T17:38:50+07:00

- PR #102 head `987ee0a5fb4cb4d12fdbd6dacf939c03134b63b6`, Actions #1305: SUCCESS. `npm run check` passed; full D1 migration history applied to isolated local D1; `npm test` 359/359 passed; deploy job SKIPPED.
- Prior head #1304 failed 2 tests because FakeD1 lacked the managed-Admin lookup case. Current source skips that lookup for configured-secret matches; managed-account PBKDF2 remains after atomic dual-key admission.
- Synthetic PR merge ref `ca04ed0c84f476e6c0b171965bd182fc33216a90` has parents current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` and PR head `987ee0a5fb4cb4d12fdbd6dacf939c03134b63b6`, confirming current-main integration in the tested merge ref.
- Production deployment skipped. No production resources changed. Evidence: `docs/gate0/evidence/run212-pr102-ci1305-pass-20261215-1738wib.md`.


## Run 213 exact-head QA and release refresh — 2026-12-15T18:35:43+07:00

- PR #102 current head `21e8a649d37ff44c8a130a6d104739f89ad30783`; Actions #1307 / run `49530790698` is IN_PROGRESS. Source packing, install and full migration history on isolated local D1 passed; source/regression test step is still running.
- Earlier #1305 passed 359/359, but it predates the Run 213 rate-limit cleanup fix and is not acceptance evidence for the current head.
- PR remains open/unmerged, 0 reviews, no reviewer requested. No independent security approval.
- Worker v89/100%, D1 28 migrations through 0028; Owner and Koin operational rows 0; Owner secret names absent. No deployment job was run by this automation; production remains unchanged.
- Evidence: `docs/gate0/evidence/run213-shared-ip-rate-limit-preservation-20261215.md`.


## Run 213 exact-head CI result — 2026-12-15T18:42:57+07:00

- PR #102 current head `a2419f9e4a756958b7952c63222c367375179b15`; Actions #1308 / run `49531515683` SUCCESS.
- `npm run check` PASS; full D1 migration history applied to isolated local D1 PASS; `npm test` 360/360 PASS, 0 failures. Deployment job SKIPPED.
- Prior #1307 failed 1 test because a VM-created nested array was compared with a host-realm array in the new test mock. Corrected the test harness to record a scalar key; runtime fix unchanged. #1308 validates the correction.
- No production deployment, D1 write/migration, secret change or Owner provisioning. Independent human review still absent.


## Run 213 — release gate and rollback inventory — 2026-12-15T18:45:28+07:00

- Main `.github/workflows/deploy.yml` requires workflow_dispatch approvals `release_authorized=YES`, `approve_d1_migrations=YES`, `approve_worker_deploy=YES`; exact current audit branch HEAD with `GATE0_DECISION: GO`; backup evidence `BACKUP_RESTORE_VERIFIED: PASS`; Worker rollback evidence `WORKER_ROLLBACK_VERIFIED: PASS`; and a change reference. Only then does it run `npm run db:remote` and `npm run deploy`.
- Cloudflare read-only inventory shows 90 deployments / 89 retained versions; active v89 is 100% traffic, with v88 and older retained. This provides a candidate rollback target but not a rehearsed rollback.
- No rollback script/workflow or completed rollback rehearsal found. D1 backup/restore proof remains absent. Retained versions alone do not close rollback acceptance.
- Evidence: `docs/gate0/evidence/run213-release-gate-worker-version-history-20261215.md`. No deployment or database write performed.


## Run 213 — Owner local-D1 success-throttle test — 2026-12-15T18:45:28+07:00

- Added an integration assertion to existing Owner bootstrap/control-login scenarios: successful Owner login clears the username bucket but preserves the shared IP bucket after the login attempt.
- Current PR head `fa490e444db48f7fe66a22c58045431ddabc0fa9`; Actions #1309 in progress; full local D1 migrations passed, test step pending. Deployment skipped.
- Previous head #1308 passed 360/360, but #1309 is the exact head for the additional Owner integration test.


## Run 213 — Owner integration regression retry — 2026-12-15T18:45:28+07:00

- Actions #1309 failed only the new Owner local-D1 test because the test-generated INSERT used an extra outer parenthesis, producing SQLite `2 values for 4 columns`. Other 359 tests passed; local migrations passed.
- Fixed test SQL to emit two valid four-column tuples. Current exact head `dd3afd3b559750d78e715d5bb1a9cb6f6c69985e`; Actions #1310 queued.
- No runtime code change in this correction; no production write/deployment.


## Run 213 — D1 Time Travel capability check — 2026-12-15T18:50:18+07:00

- Read-only Cloudflare GET returned current D1 Time Travel bookmark `00000375-00000000-00005142-24dd86e852365b565f0c3cfb177be6e1` for `biner-db`.
- Cloudflare API spec exposes POST Time Travel restore and D1 export/import endpoints. No export/import/restore was executed.
- A bookmark and endpoint availability do not prove restore success. `BACKUP_RESTORE_VERIFIED: PASS` remains absent; safe QA restore rehearsal and evidence are still required.
- Evidence: `docs/gate0/evidence/run213-d1-time-travel-bookmark-20261215.md`.


## Run 213 exact-head CI #1310 — 2026-12-15T18:50:18+07:00

- PR #102 current head `dd3afd3b559750d78e715d5bb1a9cb6f6c69985e`; Actions #1310 / run `49532743885` SUCCESS.
- Source pack PASS; `npm run check` PASS; full D1 migration history applied to isolated local D1 PASS; `npm test` 360/360 PASS, 0 failures. Deployment job SKIPPED.
- Owner local-D1 integration regression passed: successful Owner login clears only the Owner identity bucket and leaves the shared IP bucket at the expected incremented count.
- No production deployment, D1 write/migration, secret change or Owner provisioning. Independent human review still absent.


## Run 213 — available package scripts and exact-head CI — 2026-12-15T18:51:58+07:00

- `package.json` exposes `source:pack`, `source:restore`, `dev`, `deploy`, `db:local`, `db:remote`, `test`, and `check`. No separate `lint`, `typecheck`, or `build` script is defined.
- `npm run check` performs Node syntax checks on `src/index.js`, `src/ui.js`, and `src/koin-engine.js`; it is not a full lint/typecheck.
- Exact PR #102 head `dd3afd3b559750d78e715d5bb1a9cb6f6c69985e`, Actions #1310 PASS: source pack, check, isolated local D1 full migrations, and tests 360/360. Deployment skipped.


## Run 213 — deployed Owner security remediation status — 2026-12-15T18:53:40+07:00

- Active Worker v89 remains on the pre-PR code path: no owner_guard check in `currentUser`, non-atomic Owner bootstrap, IP-only limiter after credential verification.
- PR #102 has exact-head Actions #1310 PASS but is OPEN/unmerged and unreviewed; no deployment occurred. This security remediation is not live.
- Worker v89/100%; Owner secret names absent; D1 Owner/guard rows 0. No production mutation.


## Run 214 — exact-head auth regression and release boundary — 2026-12-15T19:03:54+07:00

- PR #102 exact head: `637773b9599be6dfc6c062b39d4c12cf37215a8f`; GitHub Actions #1311 / run `49535389525` was IN_PROGRESS at capture.
- Completed CI steps at capture: source packing PASS, dependency install PASS, full migration history on isolated local D1 PASS. Source/regression validation was still running; no final PASS claimed.
- Previous exact head #1310 passed 360/360, but it predates the new managed-Admin enumeration fix and cannot substitute for #1311.
- Deployment job remains skipped by the workflow. PR #102 remains OPEN/unmerged; review submissions 0, no reviewers requested. Independent human security review remains a merge blocker.
- GitHub `main` endpoint reports `protected=false`; no branch-protection mutation was made.
- Evidence: `docs/gate0/evidence/run214-managed-admin-enumeration-and-live-schema-20261215.md`.


## Run 214 — PR base freshness

- Current main HEAD `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; PR #102 merge base `30561bab83567fab6dc6fa05d9a3e83df20f3a9a`.
- Compare result: PR branch 25 ahead / 2 behind. The two main-only commits modify four D1 restore workflow/evidence files; no overlap with PR #102 changed paths. Exact-head #1311 remains in progress at this capture.
- After #1311 finishes, merge current main into the PR branch only and rerun CI against the resulting exact head. Main remains untouched; no production deployment.


## Run 214 — current-main candidate CI closeout and resync

- Pre-sync exact PR #102 head `637773b9599be6dfc6c062b39d4c12cf37215a8f`: Actions #1311 / run `49535389525` SUCCESS. Steps: source packing PASS; full 30-migration history on isolated local D1 PASS; `npm run check` PASS; `npm test` 361/361 PASS; deployment job SKIPPED.
- The candidate was 2 commits behind main; current main was merged into the PR branch only. New head `c1c9e0347032c542b4fad370dd4da0cea8e8a5f6` is 26 ahead / 0 behind, with merge base equal to main.
- Exact-head Actions #1312 was triggered after the sync; pending at capture. #1311 does not substitute for the new merged-head run.
- PR remains OPEN/unmerged, review submissions 0, no reviewers requested. Independent human security review remains required. No production deployment.


## Run 214 — actual D1 snapshot restore not yet executed

- Merged PR #101 adds `workflow_dispatch`-only production snapshot export and local D1 restore verification. Main CI #1292 passed the standard Biner CI; no `workflow_dispatch` run exists for the restore workflow.
- The restore workflow regression test only asserts source text and local-only commands; it does not prove a production snapshot export/restore actually succeeded.
- The connected GitHub tools have no workflow-dispatch action. No production export was attempted. Cloudflare D1 current bookmark is available, but actual restore and Worker rollback are not verified.
- The workflow/verifier also assumes a 50.00% initial Global policy, while the authoritative ZIP specifies no initial percentage. Migration 0030 still rejects BATCH_QUOTA and uses 85–95% / 1.85–1.95, conflicting with the ZIP. Do not treat the workflow as final acceptance until aligned.
- Evidence: `docs/gate0/evidence/run214-d1-restore-workflow-review-20261215.md`.


## Run 214 — exact-current-main PR #102 CI result

- Synced PR head `c1c9e0347032c542b4fad370dd4da0cea8e8a5f6` is 26 ahead / 0 behind current main.
- Actions #1312 / run `49536062328` SUCCESS: source pack PASS; isolated local D1 full migration history through 0030 PASS; `npm run check` PASS; `npm test` 361/361 PASS; deploy job SKIPPED.
- PR #102 remains OPEN/unmerged and unreviewed. This is candidate validation, not production deployment or Owner readiness.
- Actual production snapshot restore workflow remains unexecuted; see `run214-d1-restore-workflow-review-20261215.md`.

## Run 215 — CI, branch protection and active deployment (2026-12-15T19:44:28+07:00)

- PR #102 candidate commit `c1c9e0347032c542b4fad370dd4da0cea8e8a5f6` remains OPEN/mergeable with zero reviews and no requested reviewer. Main branch API reports `protected=false`.
- Actions #1312 (`49536062328`) succeeded on the candidate: source validation, npm check, isolated local application of 30 migrations and 361 tests passed. The production Worker deploy job was SKIPPED.
- Production Worker remains v89 at 100% traffic; no deployment was performed in this run. Production D1 remains at 28 migrations (0028); current Time Travel bookmark is recorded in `docs/gate0/evidence/run215-live-audit-20261215.md`.
- A Time Travel bookmark exists, but a restore into local/QA and Worker rollback execution have not been verified. No production restore or rollback was run.
- Release decision remains NO-GO: independent review, restore verification, migration reconciliation and product-contract acceptance remain open.


## Run 216 — exact-head CI and release controls (2026-12-15T13:08:20.277Z / 2026-12-15T20:08:20.277+07:00)

- PR #102 head ed75d3fc2ba633744852531d2bf8f6d6bfe6b928 is 29 commits ahead / 0 behind main, OPEN and unmerged.
- Actions #1314 / run 49545200651 passed on the exact head: 361/361 tests, npm run check, local 30-migration D1 test; production deploy job SKIPPED.
- The PR contains five Wrangler + isolated local D1 integration suites; test harness asserts all D1 commands are local and never remote.
- Independent human review remains absent; no CODEOWNERS file; main branch protection is disabled.
- Time Travel bookmark exists, but production snapshot export/restore into isolated local/QA D1 and Worker rollback execution remain unverified. Connected GitHub tools do not expose workflow_dispatch, so the manual restore workflow could not be started here.
- Browser Rendering root returned HTTP 200; subsequent route and screenshot requests were rate-limited HTTP 429. Previous 40-route baseline remains the last complete smoke.
- No production deploy, migration, D1 write, balance/ledger/round/user change, or secret change.
- Evidence: docs/gate0/evidence/run216-live-worker-source-20261215.md.


## Run 218 — restore verifier precision and exact-head CI (2026-12-15T21:27:39+07:00)

- PR #102 new head: `0f433f7afe82caa492ea66adf7fdaa1b13849307`, OPEN/unmerged, base main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- `scripts/verify-restored-production-d1.mjs` now enables `StatementSync.setReadBigInts(true)` for each table's row read before canonical hashing. This prevents Node SQLite from coercing or throwing on signed 64-bit integers outside JavaScript's safe integer range.
- New `tests/production-backup-restore-int64.test.mjs` verifies exact matching and detection of a one-unit mismatch above `Number.MAX_SAFE_INTEGER`. Local isolated harness on Node v22.16.0 passed 2/2 tests.
- Actions #1315 / run `49563720105` remained IN_PROGRESS at capture. Source packing, dependency installation and isolated local D1 migration-history steps passed; the source/test validation step had not completed. No exact-head CI pass is claimed. Production deploy was not reported as completed.
- PR review submissions and inline threads remain zero; no reviewer is requested. Existing automated review failed due usage limits and does not satisfy independent human review.
- Restore workflow remains manual `workflow_dispatch`; no dispatch operation was available through the connected GitHub access in this run. No production export/restore or Worker rollback was executed. Cloudflare documentation warns an active D1 export blocks database queries.
- Evidence: `docs/gate0/evidence/run218-d1-contract-and-restore-int64-20261215-2127wib.md`.


### Run 218 follow-up — exact-head restore verifier CI and export guard

- PR #102 head `0f433f7afe82caa492ea66adf7fdaa1b13849307` completed Actions #1315 / run `49563720105` SUCCESS: source pack PASS; dependency install PASS; full 30-migration history applied to isolated local D1 (0001–0030) PASS; `npm run check` PASS; `npm test` **363/363 PASS**, 0 failures/skips; production Worker deployment job SKIPPED.
- The two new int64 restore-verifier tests were included in the 363-test run. The separate local harness also passed 2/2 on Node v22.16.0.
- Follow-up safety improvement on PR #102: commit `90d7f0976e5760847898e1fe12ae3d56ba40e755` adds required boolean `confirm_production_export` (default false), a preflight job that blocks export unless true, and the documented `--skip-confirmation` flag after manual confirmation. Commit `897782de192faac3877f8615cf80b8e9602e7b3c` adds a regression test for this guard.
- Current PR head is now `897782de192faac3877f8615cf80b8e9602e7b3c`; exact-head CI for this latest workflow/test change had not appeared in Actions at the time of this note. No pass is claimed for the new head.
- PR remains OPEN/unmerged with 0 review submissions, 0 inline threads, and no requested reviewer. No independent human review has occurred.
- The production snapshot workflow was not dispatched; no export, production D1 lock, restore, migration, Worker deploy or rollback was run.


### Run 218 follow-up 2 — policy-control pause state and latest workflow CI (2026-12-15T21:36:40+07:00)

- Read-only `koin_policy_control` schema inspection confirms columns `singleton_id`, `is_paused`, `reason`, `updated_by`, `updated_at`. The sole row has `singleton_id=1`, `is_paused=0`, empty reason; `updated_at=2026-12-15T02:12:53.627Z`. The `updated_by` field was not read. Policy versions and rounds remain zero, so this row alone is not evidence of an active winrate policy.
- Actions #1315 / run `49563720105` on PR head `0f433f7afe82caa492ea66adf7fdaa1b13849307` is confirmed SUCCESS: 30 local migrations, `npm run check`, `npm test` 363/363; production deployment SKIPPED.
- PR #102 now has a follow-up workflow safety guard: `confirm_production_export` must be true, preflight fails otherwise, and the confirmed export uses Wrangler `--skip-confirmation`. Commits: `90d7f0976e5760847898e1fe12ae3d56ba40e755`, `897782de192faac3877f8615cf80b8e9602e7b3c`.
- Current exact head `897782de192faac3877f8615cf80b8e9602e7b3c`; Actions #1316 / run `49564903747` was still IN_PROGRESS at capture, with source pack/install/local migrations complete and validation tests running. No pass claimed for this latest head yet.
- PR #102 still has 0 review submissions and 0 inline review threads; independent human review remains open. No export/restore/rollback was run.
- D1 reads remained SELECT/metadata only: `rows_written=0`, `changed_db=false`.


### Run 218 follow-up 7 — exact-head CI #1316 closeout (2026-12-15T21:45:00+07:00)

- PR #102 exact head `897782de192faac3877f8615cf80b8e9602e7b3c` passed Actions #1316 / run `49564903747`: source pack PASS; dependency install PASS; full 30-migration history applied to isolated local D1 (0001–0030) PASS; `npm run check` PASS; `npm test` **364/364 PASS**, 0 failures/skips. The new export-confirmation test passed as subtest 205. Production Worker deployment job was SKIPPED.
- PR remains OPEN/unmerged; review submissions 0, inline review threads 0, no reviewer requested. This is CI evidence, not an independent human security review.
- No production export, D1 write, migration, Worker deploy or rollback was run.


## Run 219 — exact-head CI #1316 and recovery boundary (2026-12-15T21:55:31+07:00)

- PR #102 head `897782de192faac3877f8615cf80b8e9602e7b3c`; Actions #1316 / run `49564903747`, validation job `152614318319`, SUCCESS.
- Downloaded job log confirms `npm run check`, isolated local D1 migration history through 0030, and `npm test`: 364 passed, 0 failed, 0 skipped. Production Worker deploy job SKIPPED.
- CI's passing tests include migration 0029's 50% Global seed and 85–95% payout assertions. These are code/test contract checks, not acceptance against the ZIP.
- PR remains OPEN/unmerged and has no independent review. Manual restore workflow remains undispatched; no production export, lock, restore, migration, Worker rollback or deploy was executed.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


## Run 219 — Owner bootstrap bypass regression test added (2026-12-15T21:55:31+07:00)

- Static review identified and corrected a PR #102 control-login path that could create the first Owner without the Member bootstrap key.
- Added local Wrangler/D1 integration expectation for 409 `OWNER_BOOTSTRAP_REQUIRED`, zero Owner/guard/session rows, plus a static assertion that the control-login helper cannot insert an Owner.
- Current PR head `1490a7173a26e735d28a3352238e9d585b4c4b46`; Actions #1318 run `49571111023` PENDING at capture. Intermediate #1317 was cancelled after branch advancement. No validation pass is claimed for the new head.
- Evidence: `docs/gate0/evidence/run219-owner-bootstrap-control-login-fix-20261215.md`.


### Run 219 follow-up — bootstrap + control-login integration coverage (2026-12-15T21:55:31+07:00)

- Expanded isolated Wrangler/D1 test to configure `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, and `OWNER_PASSWORD` simultaneously; verifies Member bootstrap succeeds, configured Owner login succeeds after guard creation, and recovery remains valid.
- The empty-DB control-login scenario still asserts `OWNER_BOOTSTRAP_REQUIRED` with zero Owner/guard/session rows.
- Current exact PR head `228ed0a3e8a33836d5377ebc9b6a30fddab69017`; Actions #1319 pending; no pass claim. Evidence: `docs/gate0/evidence/run219-owner-bootstrap-control-login-fix-20261215.md`.


## Run 219 — Actions #1319 failure triage and #1320 retest (2026-12-15T22:07:31+07:00)

- Actions #1319: source packing PASS; 30 local migrations PASS; `npm run check` PASS; tests 361/364, three failures. Two were stale FakeD1 setups without a guard-bound Owner; one was an obsolete `OWNER_LOGIN_SEPARATE` source assertion.
- Updated test fixtures and portal assertion on PR branch. Latest head `e5d20905b4afb343ba25251f740536b5328be3a2`; #1320 pending/not yet visible at capture. No validation pass claimed.
- Evidence: `docs/gate0/evidence/run219-owner-bootstrap-ci-regression-20261215.md`.


## Run 219 — D1 Time Travel and local restore workflow recheck (2026-12-15T22:07:31+07:00)

- Production D1 Time Travel GET bookmark succeeded: `00000376-00000000-00005142-c016e60f32a86c144ff5565877e7061e`. This confirms an available bookmark, not a restore test.
- Existing `.github/workflows/biner-gate0-production-restore.yml` is `workflow_dispatch` only, has no inputs, exports production D1 to ephemeral runner storage, restores into local D1, applies current main migrations, runs integrity/source/check/test steps, and deletes dump files. Secret names only: `CLOUDFLARE_API_TOKEN` / `CF_API_TOKEN` / `CLOUDFLARE_TOKEN`; values not read.
- GitHub connector has no workflow-dispatch action. Workflow not dispatched. Cloudflare official docs say an active D1 export blocks other database requests; no production export/lock was started.
- Recovery remains PARTIAL/NO-GO until local restore acceptance is run through an authorized Actions dispatch path. Evidence: `docs/gate0/evidence/run219-d1-time-travel-workflow-20261215.md`.


### Run 219 — Actions #1320 exact-head validation PASS (2026-12-15T22:07:31+07:00)

- PR #102 head `e5d20905b4afb343ba25251f740536b5328be3a2`; run `49572372514`, job `152641086623`: SUCCESS.
- Full 30 local migrations PASS; source pack PASS; `npm run check` PASS; `npm test` 364 passed, 0 failed, 0 skipped. Production Worker deployment job SKIPPED.
- Owner bootstrap regression subtests all pass. Independent human security review remains outstanding; PR not merged. Evidence: `docs/gate0/evidence/run219-owner-bootstrap-ci-regression-20261215.md`.


# Run 219 final reconciliation (2026-12-15T22:07:31+07:00)

This section supersedes earlier in-run pending/429 statuses above.

- PR #102 current head `e5d20905b4afb343ba25251f740536b5328be3a2`; Actions #1320 `49572372514` SUCCESS: 30 local migrations PASS, source pack PASS, `npm run check` PASS, `npm test` 364/364, 0 failed/skipped; production deploy SKIPPED. PR OPEN/unmerged; review submissions 0.
- Public route status now verified: 12 HTML routes HTTP 200; `/robots.txt` 200; `/manifest.webmanifest` 200; `/favicon.svg` 301 → `/brand/biner-favicon.webp` 200; `/sitemap.xml` 404. Public baseline remains PARTIAL for complete 40-route/asset revalidation and historical same-viewport pixel-diff/MOU acceptance.
- Live API: `/api/health` 200, KOIN_PREVIEW, realExecution=false, adminWinrate NOT_CONFIGURED; `/api/config` 200, rounds disabled, topUp disabled, stake 100–100,000 and total multiplier 1.85–1.95 (both differ from ZIP); `/api/market` 200, Kraken PAXG/BTC/ETH/BNB/SOL/XRP/USDT, exact XAU/USD/EUR/USD and 30m absent.
- Production D1 remains 28 migrations through 0028; Owner/guard 0/0; Koin accounts/ledger/policy versions/audit/batches/rounds 0; legacy wallets 18; SELECT-only `rows_written=0`, `changed_db=false`. Time Travel bookmark exists; local restore workflow undispatched.
- Production Worker remains v89 at 100% traffic; no production deployment, public source change, D1 mutation, provisioning or secrets change.
- Owner bootstrap bypass fix is candidate-only on PR #102 and CI-passed; independent human security review and merge/release are outstanding.

**Final Gate 0 decision: NO-GO.** Critical database/outcome/market/Owner/review/restore and public-baseline items remain unresolved. Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md` and the Run 219 Owner/market/recovery evidence files.

## Run 220 — exact-head CI and recovery capability recheck (2026-12-15T22:28:56+07:00)

- PR #102 exact head `e5d20905b4afb343ba25251f740536b5328be3a2`; Actions #1320 / run `49572372514` SUCCESS. Validation job passed source packing, full 30-migration isolated local D1 application, `npm run check`, and 364/364 tests. Production Worker deploy job SKIPPED.
- Cloudflare exposes a current D1 Time Travel bookmark. Worker versions 89/88/87 are listed; no traffic rollback drill has been run.
- Production snapshot export/restore remains a manual workflow with explicit export confirmation. It was not dispatched; no production export, restore or D1 write occurred.
- Direct public web retrieval was inaccessible in this run; prior Run 219 route evidence remains historical and pixel-diff is incomplete.
- Evidence: `docs/gate0/evidence/run220-live-identity-d1-owner-review-20261215-2228wib.md`.


## Run 221 - exact-head CI and restore boundary (2026-12-15T23:31:45+07:00)

- PR #102 exact head `e5d20905b4afb343ba25251f740536b5328be3a2`: Actions #1320 / run `49572372514` SUCCESS; 30 isolated local migrations, `npm run check`, and `npm test` 364/364 PASS; production deploy SKIPPED.
- PR remains unmerged and has no independent human review.
- Existing restore workflow requires explicit `confirm_production_export=true`; this run did not dispatch it, export production D1, or restore anything.
- Production D1 was inspected only with SELECT/table-definition queries (rowsWritten=0; changed_db=false). Gate 0 remains NO-GO.
- Evidence: `docs/gate0/evidence/run221-readonly-source-schema-review-20261215-2331wib.md`.


## Run 222 — exact-head CI and local-restore workflow recheck (2026-12-16T00:34:32.110+07:00)

- PR #102 head `e5d20905b4afb343ba25251f740536b5328be3a2`, base `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`, remains OPEN/unmerged. Reviews 0; inline threads 0; requested reviewers none.
- Actions #1320 / run `49572372514` passed 30 local D1 migrations, `npm run check`, and `npm test` 364/364; production deploy SKIPPED. Candidate CI only.
- `.github/workflows/biner-gate0-production-restore.yml` is active/manual. It exports production D1 read-only to ephemeral runner storage, restores into isolated local D1, applies migrations, verifies, runs tests and deletes the SQL files.
- The current workflow has no `confirm_production_export` input; older notes claiming one are stale.
- It was not dispatched; the connected GitHub actions do not expose workflow dispatch. No matching D1 backup/restore/export artifact was found among six listed Actions artifacts.
- No production export, restore, migration, Worker deployment, secret change or user mutation was performed.
- Evidence: `docs/gate0/evidence/run222-public-baseline-and-contract-reconciliation-20261216-0034wib.md`.


## Run 223 — current CI and restore capability recheck (2026-12-16T01:31:53+07:00)

- Main commit `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`, Actions run `49474712778`: validation PASS, `npm run check` PASS, isolated local migration history through 0030 PASS, `npm test` 347/347 PASS; deploy job SKIPPED.
- PR #102 exact head `e5d20905b4afb343ba25251f740536b5328be3a2`, Actions run `49572372514`: `npm run check` PASS, isolated local 30-migration history PASS, `npm test` 364/364 PASS; deploy job SKIPPED. PR remains open and has no human review.
- Existing `tests/d1-export-restore-local.integration.test.mjs` uses two disposable local D1 roots and synthetic rows, asserts `--local` and rejects `--remote`, then verifies restored schema/data/immutability. It passed in CI; it is not a production-snapshot restore.
- `.github/workflows/biner-gate0-production-restore.yml` is manual and exports production read-only to an ephemeral runner before restoring locally, applying migrations, verifying integrity/foreign keys/Global policy, and deleting snapshot files. It was not dispatched; the connected GitHub actions do not expose workflow dispatch.
- A D1 Time Travel bookmark exists, but capability is not proof of a restore drill. Production snapshot restore and Worker rollback remain unverified.
- Evidence: `docs/gate0/evidence/run223-authority-source-d1-ci-reconciliation-20261216-0131wib.md`.


## Run 224 — exact-head CI and production-snapshot workflow reconciliation (2026-12-16T02:24:53.222+07:00)

- PR #102 exact head `e5d20905b4afb343ba25251f740536b5328be3a2`, Actions #1320 / run `49572372514`: validation job SUCCESS; full 30-migration isolated local D1 history PASS; `npm run check` PASS; `npm test` 364/364 PASS; production Worker deploy job SKIPPED.
- PR #102 remains OPEN/unmerged and has no submitted review or requested reviewer. CI is candidate validation, not independent security review.
- Current main restore workflow blob `df7a3c8cf034fc1b1aa85f40b2aa85fa9297c813` has no explicit `confirm_production_export` input; it exports production then restores/migrates locally. PR #102 candidate adds a default-false confirmation input and exact snapshot-vs-restored schema/table-content hash comparison.
- The connected GitHub tools expose workflow-run reads/reruns but not workflow dispatch. The manual restore workflow was not dispatched; no production export or restore was performed.
- Cloudflare documentation states D1 export can block other database requests and requires D1 Write permission; Time Travel restore overwrites the database in place. Recovery acceptance remains PARTIAL/NO-GO.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.


### Run 224 follow-up — PR #102 exact-head validation after auth hardening

- Latest PR #102 head `89960878e6005be5d49d873b7c9e4786f0fbe74a`; source fix commit `e2e9ea197b6648727c6cefc903ca3cec7c12320d` moves managed Admin account lookup behind atomic dual-scope rate-limit admission. Regression test commit adds a blocked-login 429 assertion before account lookup/PBKDF2.
- Actions run `49627742470`: validation SUCCESS; isolated local 30-migration history PASS; `npm run check` PASS; `npm test` **365/365 PASS, 0 failed, 0 skipped**. Production Worker deployment job SKIPPED.
- PR #102 remains OPEN/unmerged with no independent human review. This is candidate CI evidence only; production v89 remains unchanged.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.



## Run 225 — exact-head CI, restore workflow and public smoke (2026-12-16T03:23:54+07:00)

- PR #102 exact head `89960878e6005be5d49d873b7c9e4786f0fbe74a`; Actions run #1321 SUCCESS: source pack, local 30-migration setup, `npm run check`, and `npm test` PASS; tests 365/365, 0 failed, 0 skipped. Production deploy job SKIPPED.
- Main snapshot workflow has no explicit confirmation input. PR #102 adds a default-false `confirm_production_export` preflight and local-only restore/hash verification. No workflow dispatch/export/restore occurred; the available GitHub connector has no workflow-dispatch action, and D1 export requires D1 Write and can temporarily block database queries.
- Public probes for `/`, `/privacy`, and `/terms` were inaccessible through the web tool; no HTTP status/screenshot is claimed. PUBLIC_BASELINE remains PARTIAL.
- Evidence: [Run 225](docs/gate0/evidence/run225-live-worker-owner-d1-pr102-20261216-0323wib.md). Production Worker, D1, and public/auth resources unchanged.


## Run 226 — PR #102 candidate QA

- PR #102 current head `13e51d06f302368af72b876e4f7003a24568c83a`, OPEN/UNMERGED, 47 commits; no submitted reviews or requested reviewers.
- Prior head `89960878e6005be5d49d873b7c9e4786f0fbe74a` passed Actions #1321 with 365/365 tests and deployment skipped. That result is not the current head.
- Test-only run #1322 was cancelled before local migration/tests. Current exact-head run #1323 passed dependency installation and was applying the 30-migration local D1 history; test step had not started at capture time.
- Added synthetic audit-failure regressions for Owner Admin create/disable and system pause; corresponding code changes put each mutation and audit insert in one D1 batch. CI result remains PENDING.
- Independent human review remains absent; Codex review attempt failed due usage limit. No production deployment, D1 write, export or restore.
- Evidence: [Run 226](../gate0/evidence/run226-owner-api-d1-public-20261216-0430wib.md).


### Run 226 follow-up — exact-head CI correction

- PR #102 head `13e51d06...` run #1323 completed with local 30-migration history PASS and `npm run check` PASS; `npm test` 363/365, 2 failures.
- Failure A was a stale static assertion expecting standalone `audit()`; updated `tests/owner-admin-management.test.mjs` to assert atomic `auditStatement` usage.
- Failure B was test setup hitting the `LAST_ACTIVE_ADMIN` guard (409) before the audit trigger; updated the local-D1 fixture to create a second Admin.
- Follow-up PR commits: `34cd0e93ce859bac3f783f801a72127a83f003b2`, `4bdff9aa1bbb4013528ec04f95b54a4f88d4ea2f`. New exact-head run #1324 is IN_PROGRESS; result pending.
- No production deploy or D1 write.


### Run 226 final — exact-head CI PASS

- PR #102 current head `4bdff9aa1bbb4013528ec04f95b54a4f88d4ea2f`; Actions #1324 (`49652831582`) SUCCESS.
- Full local 30-migration D1 history PASS; `npm run check` PASS; `npm test` 365/365 PASS, 0 failed, 0 skipped.
- New Owner Admin create/disable and system pause audit-rollback integration checks PASS; static Owner audit contract test PASS.
- Production deploy job SKIPPED. PR remains OPEN/UNMERGED with 0 submitted reviews and no independent human security review.
- Evidence: [Run 226](evidence/run226-owner-api-d1-public-20261216-0430wib.md).


### Run 226 — CI pass is not product acceptance

- Exact-head CI #1324 passed 365/365, but `tests/koin-engine.test.mjs` imports non-authoritative repo product documents and asserts BATCH_QUOTA is retired. The active ZIP explicitly requires BATCH_QUOTA.
- The same suite asserts 85–95% profit and 100–100,000 Koin hard stake bounds, which do not match the active ZIP's 89–95% factor and documented presets.
- Therefore CI #1324 is valid evidence for Owner/auth source checks and generic test health, but not Koin outcome contract acceptance. Correct stale contract tests and implement missing Koin behavior only after Gate 0 GO.


### Run 226 — Koin contract test source correction

- PR #102 head advanced to `e3157712a4aa3d0b00de11cbfb2e3529e0d2a921` (50 commits).
- Removed test imports of non-authoritative repo product docs and the false BATCH_QUOTA-retired assertion; added 3 explicit TODO acceptance markers for the active ZIP requirements.
- Previous CI #1324 PASS applies only to prior head `4bdff9...`; current head CI has not appeared yet and remains PENDING.


### Run 226 — deployment provenance

- Active Worker v89 metadata reports `source=wrangler`, but no Git commit annotation/build SHA. No GitHub Actions run was found in the Worker deployment window 2026-12-15 03:30–05:30 UTC.
- Exact source-to-deployment mapping remains BELUM DIKETAHUI; production remains unchanged.


### Run 226 final — latest PR head CI #1325 PASS

- PR #102 current head `e3157712a4aa3d0b00de11cbfb2e3529e0d2a921`, 50 commits, OPEN/UNMERGED, no submitted reviews.
- Actions #1325 (`49654161209`) SUCCESS: local full 30-migration D1 history PASS; `npm run check` PASS; `npm test` 367 tests / 364 pass / 0 fail / 0 skipped / 3 TODO.
- The 3 TODOs are explicit active-ZIP acceptance blockers: BATCH_QUOTA, payout 0.89–0.95 and stake-bound reconciliation.
- Deployment job SKIPPED. CI pass does not close Koin product acceptance or independent review.


### Run 226 — current PR head pending

- PR #102 head advanced to `d2ec591909e0484821224f68d9b000669ea9213d` (51 commits) with Member A/B query ownership regression. Exact-head CI has not appeared at capture time; previous #1325 success applies to prior head `e3157712...`.


### Run 226 — audit branch change boundary

- GitHub compare main `f7a23ff8...` vs audit branch `8f9a2d7...`: 300 changed files returned, all under `docs/`; non-doc file list empty. No app source, migration or deployment workflow changed on the audit branch.
- Audit branch remains unmerged and 33 commits behind main; no rebase/merge/deploy performed.


### Run 226 — current recovery bookmark

- Current production D1 Time Travel bookmark: `00000379-00000000-00005142-83c13cd794ab1e3b64e5e72b82c2d782` (read-only GET).
- Local D1 export/restore test is covered by CI; production snapshot export/restore and Worker traffic rollback remain unverified. The manual workflow was not dispatched; no production export or restore occurred.


### Run 227 — exact-head QA and D1 recovery evidence

- Parent PR #102 head `d2ec591909e0484821224f68d9b000669ea9213d`, Actions run #1326: validation job SUCCESS; log confirms `npm run check && npm test`, 368 tests / 365 pass / 0 fail / 3 TODO; local full migration validation passed; deployment job SKIPPED.
- PR #102 now points to `14c772aa33959a35041bf8ea3dbd751465d10284`. No `pull_request` or `push` workflow run and no combined status exists for this exact head at capture time. Parent CI cannot be claimed for the new test commit.
- Updated test modules pass syntax parsing; Wrangler/local-D1 integration execution remains pending exact-head CI.
- Current D1 Time Travel bookmark was read successfully. Cloudflare's Time Travel docs (updated 8 Dec 2026) state restore overwrites the database in place, cancels in-flight queries and requires D1 Write permission; restore was not run. The previous bookmark can be used to undo a restore, but no destructive restore rehearsal was attempted on production.
- No deployment, production export, restore, D1 write or secret change. Evidence: [Run 227](evidence/run227-koin-ab-d1-worker-contract-20261216-0500wib.md); [Cloudflare Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/).


### Run 227 follow-up — exact-head CI #1328 PASS

- PR #102 exact head `14c772aa33959a35041bf8ea3dbd751465d10284`, Actions #1328 / run `49659306249`: validation job SUCCESS.
- `npm run check && npm test`: 368 tests, 365 pass, 0 fail, 3 TODO. Full isolated local D1 migration step PASS.
- Wrangler/local-D1 Owner bootstrap and Member A/B Koin isolation integration subtest PASS.
- Production deployment job SKIPPED; no Worker or D1 production change.
- Current deployed Worker content bundle SHA-256 `78c561301bd1f4f66797f963b6b78ac2a4554cf6a9679d13c1e5e705df88bc0e` shows the deployed Owner bootstrap/session logic remains older than PR #102 and has no Fetch Metadata check. Version metadata still lacks a Git commit SHA.
- Three TODOs remain product blockers: BATCH_QUOTA, payout 0.89–0.95 / total 1.89x–1.95x, and stake-bound reconciliation. CI green is not product acceptance.
- Evidence: [Run 227](evidence/run227-koin-ab-d1-worker-contract-20261216-0500wib.md).

## Run 228 — exact-head PR validation status

- PR #102 head: `14c772aa33959a35041bf8ea3dbd751465d10284`; base main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- GitHub check run `152953411335` (`validate`) completed SUCCESS. Prior exact-head Actions run #1328 reports `npm run check` and `npm test` PASS (368 tests, 365 pass, 0 fail, 3 TODO) and isolated Wrangler/local-D1 integration PASS.
- GitHub check run `152955740184` (`Deploy existing BINER Worker`) is SKIPPED. PR review endpoint returns an empty list; no independent review has been submitted.
- This is candidate-branch validation only; it is not production deployment or product acceptance. Worker v89 and production D1 remain unchanged. Restore rehearsal and production rollback proof remain BELUM DIKETAHUI.

 
## Run 231 — exact-head CI, release gate and recovery controls (2026-12-16T06:27:18+07:00)

- Main HEAD `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`, Actions run #1293: full local migration validation, `npm run check`, `npm test` PASS; 347/347, 0 fail, 0 TODO. This suite still asserts BATCH_QUOTA retirement and 1.85x–1.95x, so it is not active-ZIP outcome acceptance.
- PR #102 head `14c772aa33959a35041bf8ea3dbd751465d10284`, Actions #1328: full local migration validation and source/tests PASS; 368 total, 365 pass, 0 fail, 3 TODO. TODOs are BATCH_QUOTA, 0.89–0.95 payout/1.89x–1.95x total, and hard stake-bound reconciliation. Owner bootstrap and A/B local-D1 tests pass; deployment SKIPPED; PR remains open/unmerged and review list empty.
- Main `.github/workflows/deploy.yml` validates on push/PR; production deploy is only manual on main with explicit YES for release, D1 migration and Worker deploy, plus exact current audit HEAD marked GO and backup/restore + Worker rollback PASS evidence.
- Main `biner-gate0-production-restore.yml` still has no explicit confirmation input before production export. PR #102 adds a confirmation preflight but is not merged. No export or restore was run.
- Branch-protection endpoint returned 403; repository rulesets returned `[]`. Main branch protection remains BELUM DIKETAHUI.
- Time Travel bookmark is available, but restore remains untested; Cloudflare documents restore as destructive and in-place. No production export, restore, migration or deployment.
- Evidence: [Run 231](evidence/run231-live-worker-d1-api-owner-contract-20261216-0627wib.md).

 
### Run 231 follow-up — audit branch validation status

- PR #60 remains OPEN/DRAFT and unmergeable (`mergeable_state=dirty`). Current compare reports 2,926 commits ahead / 33 behind, with 300 changed files all under `docs/`; no runtime file is changed.
- No pull_request/push workflow run or combined status is recorded for current audit HEAD `a27b4d260577faeaec7db3df49a4767a2a00d14a`. This run changed documentation only; no production workflow was dispatched.
- Branch ancestry refresh is a separate repository operation and remains pending. No rebase/merge was attempted.


## Run 232 — CI and release-control refresh (2026-12-16T07:33:24+07:00)

- Main commit `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`, Actions #1293: validation SUCCESS, 347 tests PASS, deploy SKIPPED.
- PR #102 exact head `14c772aa33959a35041bf8ea3dbd751465d10284`, Actions #1328: 368 tests, 365 pass, 0 fail, 3 TODO; local D1 integration PASS; deploy SKIPPED; review count 0.
- Current `deploy.yml` only runs the production job for `workflow_dispatch` on main with explicit YES approvals for release, D1 migration and Worker deployment, exact Gate 0 GO commit, backup/restore PASS evidence and Worker rollback PASS evidence. Push/PR validation does not deploy production.
- Branch protection is BELUM DIKETAHUI: branch-protection API returned 403; repository rulesets query returned an empty result.
- Audit PR #60 is being reconciled onto current main as documentation-only; exact-head validation is pending after the ref update.


## Run 232 — exact-head validation closeout (2026-12-16T07:38:42+07:00)

- Audit PR #60 head `db4e3e58950c4a88aa8fb64465e4263e452920af`, Actions #1329: SUCCESS, 347/347 PASS, 0 FAIL, 0 TODO; production deploy SKIPPED. PR is draft/open, mergeable, docs-only.
- GLOBAL pause candidate PR #103 head `22b8166059063440c090be56177e830ad1337a64`, Actions #1330: IN_PROGRESS at capture; no pass claimed.
- Owner candidate PR #102 Actions #1328: 365 PASS, 0 FAIL, 3 TODO; local D1 integration PASS; deploy skipped; zero submitted reviews.
- Local Git clone attempt was blocked by DNS resolution for github.com; exact-head validation is therefore being performed through GitHub Actions.


### Run 232 CI closeout (2026-12-16T07:39:59+07:00)

- PR #103 exact head `22b8166059063440c090be56177e830ad1337a64`, Actions #1330 / run `49685296380`: SUCCESS; `npm run check` PASS; `npm test` 348/348 PASS, 0 fail, 0 TODO; production deploy SKIPPED.
- PR #60 latest documentation-only head `6b35c90691473966f612fad0593007e0fdec761a` remains mergeable; its prior exact-head Actions #1329 passed 347/347. No check run was reported for the latest append-only documentation commit.


## Run 232 — migration safety finding (2026-12-16T07:41:41+07:00)

Production D1 is still at 0028. Migration 0029 seeds a 50% Global policy not specified by the active 11 Dec ZIP; migration 0030 adds canonical symbols but retains PROBABILITY-only and 85–95% / 1.85x–1.95x payout triggers. Neither migration was applied or tested against production. Migration plan and QA acceptance remain open; no DDL/DML was run.


## Run 232 final audit-head pointer (2026-12-16T07:41:41+07:00)

Latest audit branch head is `14eb6d12f13b9deeee029f4ce5c2a6cf6f8e3dbb`; PR #60 remains draft/open/mergeable and contains only documentation/evidence. The last append-only docs commit has no exact-head check run reported; prior exact audit head #1329 passed 347/347. PR #103 safety fix passed exact-head #1330 (348/348, deploy skipped).


## Run 233 — exact-head CI and release recheck (2026-12-16T08:28:58+07:00)

- Main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`, Actions #1293: 347/347 PASS, 0 fail, 0 TODO; deploy SKIPPED.
- Audit branch head before this append `470b45e6afe91b33a7df6ae44d744778d5f44d42`, Actions #1335: 347/347 PASS, 0 fail, 0 TODO; deploy SKIPPED. Audit branch compare: 6 ahead / 0 behind, 300 documentation-only paths.
- PR #103 exact head `22b8166059063440c090be56177e830ad1337a64`, Actions #1330: 348/348 PASS, 0 fail, 0 TODO; deploy SKIPPED; no review.
- PR #102 exact head `14c772aa33959a35041bf8ea3dbd751465d10284`, Actions #1328: 368 total, 365 pass, 0 fail, 0 skipped, 3 TODO; deploy SKIPPED; no review. TODOs are active-ZIP BATCH_QUOTA, payout 0.89–0.95 / 1.89x–1.95x, and stake-bound reconciliation.
- Local git clone/test was blocked by DNS resolution for github.com in this runtime; no local npm test is claimed. Public root web-open also failed; no fresh route smoke or screenshot is claimed. Existing public baseline remains partial pending same-viewport full-page comparison.
- No deployment, migration, export, restore or production mutation.
- Evidence: [Run 233](evidence/run233-current-source-worker-d1-ci-20261216-0828wib.md).


## Run 234 — exact-head CI and release boundary (2026-12-16T09:28:09+07:00)

- Audit branch exact head before the evidence append: `9366b1e0bc79c59eb1adfc1d14616ad3846c3beb`; GitHub Actions #1338 / run `49694584162`: validation SUCCESS, 347/347 tests PASS, 0 fail, 0 TODO; deploy job SKIPPED.
- Job log confirms `npm run check && npm test` and full 30-file migration history applied to an ephemeral local D1. No production migration was run.
- Current green tests still include assertions for the 0029 50.00% Global seed and 1.85x-1.95x payout, which conflict with the active 11 Dec package. This is a test-contract blocker, not acceptance evidence for active-package conformance.
- PR #102 Owner candidate and PR #103 GLOBAL-pause candidate remain open/unmerged with no submitted reviews. PR #102 has 3 TODO; PR #103 passed its candidate CI but remains draft and undeployed.
- Public root web open was tool-inaccessible; no new public route status or screenshot is claimed. Existing full-page same-viewport comparison and restore/rollback rehearsal remain incomplete.
- No production Worker deploy, D1 migration, export, restore, provisioning or user/ledger/round mutation occurred.
- Evidence: [Run 234](evidence/run234-live-worker-d1-contract-ci-20261216-0928wib.md).


### Run 234 final audit-head check distinction

- Latest audit branch head after all Run 234 documentation commits: `7bfec5fbd85b164778b21720d04e4933974833e1`.
- No workflow run or combined status is recorded yet for this final head. The 347/347 PASS result from Actions #1338 applies to earlier exact head `9366b1e0bc79c59eb1adfc1d14616ad3846c3beb`, not the final documentation-only commits.
- PR #60's complete paginated file list has 387 changed paths, all under `docs/`; no runtime, auth, public source or `tests/` path is changed.
- Do not claim final-head CI acceptance until a run/status for `7bfec5fbd85b164778b21720d04e4933974833e1` is available.


## Run 235 — exact-head pause-race regression CI (2026-12-16T10:28:00+07:00)

- PR #103 branch `fix/koin-global-pause-atomicity`, exact head `15400886ce14569811c31be8c398e7023e9f21c5`.
- GitHub Actions #1348 / run `49710076567`: SUCCESS. `npm run source:pack` PASS; full migration history applied to ephemeral Wrangler local D1 PASS; `npm run check` PASS; `npm test` **348 passed, 0 failed, 0 skipped, 0 TODO**.
- The existing Koin SQLite D1 integration subtest passed with the new race injection assertion. It exercises the handler against the repository's migrated SQLite schema; it is not a live Cloudflare production transaction.
- Deploy job: SKIPPED. PR #103 remains draft/open/unmerged and the candidate has not changed Worker or D1.
- Production D1 read-only check remains at migration 0028 with no Koin accounts, ledger, policies or rounds. Production backup/restore and Worker rollback rehearsal remain incomplete.
- Evidence: [Run 235](evidence/run235-global-pause-d1-race-20261216-1028wib.md).


## Run 235 addendum — current exact-head workflow matrix

- Audit PR #60 exact head `4de7835cd1be81695271b56e8ef566daa571f83c`, Actions #1350 / run `49710356612`: SUCCESS; source pack PASS; full migration history applied to ephemeral Wrangler local D1 PASS; `npm run check` PASS; `npm test` 347/347 PASS, 0 fail, 0 skip, 0 TODO; production deploy SKIPPED.
- GLOBAL pause candidate PR #103 exact head `15400886ce14569811c31be8c398e7023e9f21c5`, Actions #1348 / run `49710076567`: SUCCESS; 348/348 PASS, 0 TODO; production deploy SKIPPED.
- Owner candidate PR #102 head `73d550d3db964b8d3eadf37041900a983f8b6946`, Actions #1351 failed at test-file parse with `SyntaxError: missing ) after argument list` introduced by the new concurrency regression. Corrected test-only commit `1f0eef5e2f6b0c7391a47c239080cb31a1c7654d` is now under Actions #1352; validation is IN_PROGRESS at capture. Do not claim pass until #1352 completes.
- No production deploy or D1 mutation occurred in any of these runs.


## Run 235 addendum — Owner bootstrap concurrency CI

- PR #102 exact head `1f0eef5e2f6b0c7391a47c239080cb31a1c7654d`, Actions #1352 / run `49710822017`: SUCCESS. Full migrations on isolated Wrangler local D1 PASS; `npm run check` PASS; `npm test` **366 pass, 0 fail, 0 skipped, 3 TODO**. Owner bootstrap/recovery subtest and new concurrent singleton bootstrap test PASS.
- The previous head `73d550d3db964b8d3eadf37041900a983f8b6946` failed parsing due a syntax error in the new test; corrected in `1f0eef5e2f6b0c7391a47c239080cb31a1c7654d`. The failed run is retained as history; exact corrected head passes.
- Deploy job SKIPPED. PR #102 remains unmerged and unreviewed. Three TODO are active package acceptance gaps and remain blockers.
- PR #103 exact-head CI #1348: 348/348 PASS; audit branch exact-head CI #1353: 347/347 PASS; all deployment jobs SKIPPED.


## Run 235 addendum — existing D1 backup/restore capability

- Cloudflare GET D1 database confirms `biner-db` is the existing production database, 24 tables, 438,272 bytes.
- Cloudflare GET `/accounts/{account_id}/d1/database/{database_id}/time_travel/bookmark` returns a non-empty current bookmark; the API exposes a time-travel restore endpoint.
- This proves a current bookmark is available, not that a production restore was performed. No export or restore request was sent to production.
- The isolated local CI run #1350 includes the repository snapshot-restore regression and full migration history; it passed. A separate Cloudflare D1 QA restore rehearsal remains outstanding.


## Run 235 final exact audit branch CI

- Audit branch final head `80803151bf0cc4a513338dc01ee1259e79a44c19`, Actions #1355 / run `49711504049`: SUCCESS; source pack PASS; full migrations on isolated local D1 PASS; `npm run check` PASS; `npm test` **347/347 PASS, 0 fail, 0 skipped, 0 TODO**; production deploy SKIPPED.
- Audit branch remains 45 ahead / 0 behind main and its diff is documentation/evidence only.


## Run 235 final exact-head CI and contract TODO classification

- Audit branch `43f30013cb0151d75acf823143e429c90ee7d5d0`, Actions #1360 / run `49712120097`: SUCCESS; source pack PASS; full migrations on isolated local D1 PASS; `npm run check` PASS; `npm test` 347/347 PASS, 0 fail, 0 skipped, 0 TODO; deploy SKIPPED.
- PR #102 exact head `1f0eef5e2f6b0c7391a47c239080cb31a1c7654d`, Actions #1352: 366 pass, 0 fail, 3 TODO. TODO #1 BATCH_QUOTA and #2 payout range are direct active-package mismatches. TODO #3 min/max stake remains BELUM DIKETAHUI; active ZIP only specifies presets 250/500/1,000/2,500 and server-configured additional options.
- Existing code bounds 100–100,000 are not promoted to product contract.

## Run 237 — exact-head Owner candidate validation

- PR #102 exact head 850abb250ff2027d7bb5ce96ddd76778e28143a0; GitHub Actions #1365 / run 49719464329: SUCCESS.
- Job steps confirm source packing, full migration history applied to isolated Wrangler local D1, and validation. Job log confirms npm run check && npm test; result: 367 passed, 0 failed, 3 TODO. Deploy job SKIPPED.
- TODOs remain active-package gaps: BATCH_QUOTA scope isolation/random order/remainder accounting; payout 0.89–0.95 / total 1.89x–1.95x; hard stake min/max reconciliation remains BELUM DIKETAHUI.
- PR #102 is OPEN/unmerged; review API and review-thread API are empty. This CI result is not independent security approval and is not production acceptance.
- PR #60 audit branch head 0d8128fff05ddc92c406a1d320b026f5f9af8e62; 391/391 changed paths are under docs/. No source/test/public/auth path is changed by the audit PR.
- No production deployment, D1 export/restore, migration, DDL/DML, provisioning, user/session/role change or secret read. Evidence: [Run 237](evidence/run237-production-koin-trigger-owner-ci-20261216-1223wib.md).


## Run 239 — CI evidence and specification-alignment caveat — 2026-12-16T14:25:01+07:00

- Main push Actions #1293 / 49474712778: validation job SUCCESS; full migration history on isolated local D1 PASS; source/regression validation PASS; 347 tests passed, 0 failed; deploy job SKIPPED.
- Owner candidate PR #102 exact head `850abb250ff2027d7bb5ce96ddd76778e28143a0`, Actions #1365 / 49719464329: validation SUCCESS; isolated D1 migration history PASS; 367 tests passed, 0 failed; deploy SKIPPED; PR unmerged and unreviewed.
- Pause-race candidate PR #103 exact head `15400886ce14569811c31be8c398e7023e9f21c5`, Actions #1348 / 49710076567: validation SUCCESS; isolated D1 migration history PASS; 348 tests passed, 0 failed; deploy SKIPPED; PR open/draft and unreviewed.
- Passing test results are not active-ZIP acceptance: main tests assert BATCH_QUOTA retirement and 85–95% payout, directly conflicting with the active package's required BATCH_QUOTA and 0.89–0.95 profit. The 15 December amendment/contract used by those tests is not accepted as product authority.
- No local `npm run check` or `npm test` was executed during Run 239; only GitHub Actions logs were rechecked. No production deploy, D1 write, migration or restore was run.

## Run 240 — exact-head workflow and review refresh — 2026-12-16T15:29:40+07:00

- Main commit f7a23ff8dc5549f6980c213ff5fb69225a1ca797: GitHub Actions run 49474712778 completed SUCCESS.
- PR #102 Owner/auth candidate head 1f0eef5e2f6b0c7391a47c239080cb31a1c7654d: run 49710822017 SUCCESS; PR OPEN/unmerged; review submissions 0. Latest PR evidence reports 366 pass, 0 fail, 3 TODO.
- PR #103 GLOBAL pause atomicity candidate head 15400886ce14569811c31be8c398e7023e9f21c5: run 49710076567 SUCCESS; PR OPEN/DRAFT/unmerged; review submissions 0; latest PR evidence reports 348 pass, 0 fail.
- Green CI is not active-ZIP acceptance: the current main/candidates still use PROBABILITY-only and 85–95% profit; the active ZIP requires BATCH_QUOTA and 89–95% profit.
- No local npm run check/npm test was executed in this documentation-only run. No code changed, no deployment job was requested, and no production change occurred.
- Next: use [ACCEPTANCE_MATRIX_ACTIVE_ZIP.md](ACCEPTANCE_MATRIX_ACTIVE_ZIP.md) to map actual QA cases and remaining contract gaps.


## Run 242 - Exact Owner candidate CI and production release boundary (2026-12-16T17:27:20+07:00)

- Production Worker biner: version 89, ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; 100% traffic; domain biner.my.id; D1 binding DB -> biner-db (25ca82bc-ff0a-48ef-8a53-71cfa9832485).
- Worker settings GET lists secret binding names ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Owner credential/bootstrap names are absent. Values were not read.
- Production D1 metadata: 24 tables, 438272 bytes. Applied migrations: 28 through 0028_winrate_multiplier_contract.sql. Active Owner=0, owner_guard=0, Koin account/ledger/policy/batch/round/policy-audit rows=0. All D1 queries were SELECT-only; rowsWritten=0; changed_db=false.
- PR #102 exact head 850abb250ff2027d7bb5ce96ddd76778e28143a0; Actions #1365 / run 49719464329: source pack PASS; full migration history on isolated local Wrangler D1 PASS; npm run check PASS; npm test 370 total, 367 pass, 0 fail, 0 skipped, 3 TODO. Validate job SUCCESS; Worker deploy job SKIPPED.
- PR #102 is OPEN/unmerged. Review submissions=0; requested reviewers=0; review threads=0. Candidate remains unapproved and not live.
- The immediate parent of current main, e624766bce76222d4d1767804b36ce71cd123d77, has push run #1292 validation SUCCESS and deployment SKIPPED. Cloudflare v89 metadata says source=wrangler and carries no commit annotation. Worker v89 source-to-commit mapping remains BELUM DIKETAHUI.
- Public web search returned no indexed results; web open of https://biner.my.id failed inside the web tool without an HTTP status or screenshot. This does not establish that the site is down. Public HTTP/screenshot baseline remains BELUM DIKETAHUI.
- No production deployment, D1 mutation, secret read/change, Owner provisioning, user/session change or public/auth change occurred. Evidence: [Run 242](evidence/run242-owner-bootstrap-pr102-readiness-20261216-1727wib.md).


## Run 243 — deployment provenance and release workflow gate (2026-12-16T18:22:10+07:00)

- Active Worker v89 source map exactly matches all nine repository source files at commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. Deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` was created `2026-12-15T04:30:16.168586Z`; current main is 20 commits ahead / 0 behind the build commit.
- Current `.github/workflows/deploy.yml` runs validation on push/PR. Production deployment is restricted to manual dispatch on main and requires `release_authorized=YES`, `approve_d1_migrations=YES`, `approve_worker_deploy=YES`, an exact current audit branch SHA whose decision is `GATE0_DECISION: GO`, backup/restore evidence, Worker rollback evidence, and a change reference. Only after these checks does it apply remote D1 migrations and deploy the existing Worker.
- The workflow's Cloudflare credential fallback is `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, or `CLOUDFLARE_TOKEN`; this is deployment authorization, not Owner login/bootstrap provisioning.
- PR #102 exact head `850abb250ff2027d7bb5ce96ddd76778e28143a0`, Actions #1365 / run `49719464329`: validate job SUCCESS; `npm run check` PASS; isolated local D1 migration history PASS; `npm test` 367 pass, 0 fail, 3 TODO; production deployment job SKIPPED. PR remains OPEN/unmerged; review submissions=0.
- No local source tests were run in this audit-only execution. No production deploy, D1 write/migration, restore, secret read/change, or user/session mutation occurred.
- Direct web open of `https://biner.my.id` was inaccessible via the web tool and yielded no HTTP status or screenshot; no uptime conclusion is drawn. Public route/screenshot baseline remains PARTIAL.
- Evidence: [Run 243](evidence/run243-worker-provenance-owner-secret-readiness-20261216-1822wib.md).


## Run 244 — Worker secret management and release boundary (2026-12-16T19:34:11.183+07:00)

- Read-only Cloudflare secret inventory: active Worker `biner` has four bindings by name only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner login/bootstrap bindings are absent. Secret values were not read.
- Cloudflare's official Workers Secrets documentation (updated 2026-11-30) states that secret values are hidden after configuration; `wrangler secret put` creates and immediately deploys a new Worker version, while `wrangler versions secret put` creates a version for later deployment. The Cloudflare API's individual secret GET omits the value.
- The current `.github/workflows/deploy.yml` requires explicit manual release, D1 migration and Worker deployment approvals plus Gate 0 GO/backup/rollback evidence. Its GitHub Actions Cloudflare token fallback does not create Owner secrets. No Owner issuance/reset runbook is present in the repository docs/workflows inspected.
- Candidate PR #102 exact head `850abb250ff2027d7bb5ce96ddd76778e28143a0`: Actions #1365 / run `49719464329` validation SUCCESS (367 passed, 0 failed, 3 TODO); deploy job SKIPPED; review submissions = 0.
- Production D1 read-only: Owner=0, owner_guard=0, latest migration 0028; every query `rowsWritten=0`, `changed_db=false`.
- No local app test was rerun because this run changed audit documentation only. No production secret write, version creation, migration or deploy occurred.
- Decision: platform capability verified; project-approved Owner credential issuance/reset and session-revocation procedures remain **BELUM DIKETAHUI**. Gate 0 remains **NO-GO**.
- Evidence: [Run 244](evidence/run244-owner-credential-issuance-reset-audit-20261216-1932wib.md).

## Run 245 — exact-head Owner session revocation validation (2026-12-16T20:43:06+07:00)

- PR #102 candidate branch `security/owner-guard-final-mainline-20261215`; exact head `9972adc2a19ca65df00bba979515e0d1f8a45421`.
- Actions #1397 / run `49809886205`: SUCCESS. Source packing PASS; all 30 migrations applied to isolated Wrangler local D1 PASS; `npm run check` PASS; `npm test` 371 total / 368 pass / 0 fail / 0 skipped / 3 TODO.
- The new Owner-wide revocation source assertion passed. The local-D1 integration coverage is included in the successful full test suite.
- The 3 TODO are active-ZIP gaps: BATCH_QUOTA allocation/isolation/remainder audit; payout profit 0.89–0.95 / total 1.89x–1.95x; and stake-bound reconciliation.
- The candidate branch is not main and no production deployment job ran. PR #102 remains open/unmerged and has no independent review.
- Evidence: [Run 245](evidence/run245-owner-session-revocation-qa-20261216-2043wib.md).

## Run 246 — required Owner secret binding guard (2026-12-16T20:51:04+07:00)

- Candidate PR #102 head `8106ff1c29ef7631e49860c1ae5c98bd52aae7b3`; candidate-only changes in `wrangler.jsonc` and `tests/gate0-owner-guard-source.test.mjs`.
- `secrets.required` now lists `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`; a source test checks the exact list.
- Actions #1400 / run `49811421294`: SUCCESS. Full 30-migration isolated local D1 PASS; `npm run check` PASS; `npm test` 372 total / 369 pass / 0 fail / 0 skipped / 3 TODO.
- The missing-Owner-credentials local Worker integration test still passes with the required-secret declaration; local missing values produce the documented warning rather than preventing QA startup.
- Deployment job SKIPPED. No Worker upload/deploy, production D1 operation, secret write, or Owner provisioning.
- The 3 TODO remain active-ZIP gaps: BATCH_QUOTA allocation/isolation/remainder audit; payout factor 0.89–0.95 / total 1.89x–1.95x; stake-bound reconciliation.
- Evidence: [Run 246](evidence/run246-owner-secret-workflow-audit-20261216-2049wib.md).


## Run 247 — Required Worker secret preflight before D1 migration

- Main release workflow order was verified: `npm run db:remote` ran before `npm run deploy`. A missing `secrets.required` binding could therefore fail Worker deployment after production D1 migrations.
- Candidate PR #102 adds `scripts/verify-worker-required-secrets.mjs`, a read-only GET of Cloudflare Worker secret binding names, and invokes it before `npm run db:remote`.
- The script compares only names from Cloudflare metadata with `wrangler.jsonc → secrets.required`; it does not request or log secret values. Missing names, API authorization failure, malformed metadata or invalid config stop the release job before D1 migration.
- Added `tests/worker-required-secret-preflight.test.mjs` for complete/missing inventory, HTTP 403 fail-closed behavior, and workflow ordering. Candidate commits: `3664cc243ff4752f3cc457fdbaa83563dbce9952`, `eaa908c2e12adb7534eb1c4e00f298c85ae8503c`, `14cb796c967d5dd15a229dd51a2c5f69595a84d2`.
- Cloudflare production currently lacks `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`; a release with the candidate config would be blocked. The preflight permission of the GitHub deployment token remains unverified.
- Exact-head Actions #1409 / run `49821205212`: local D1 migration history PASS; `npm run check && npm test` still in progress at evidence capture. Production deploy was not run.
- Production D1 writes=0; changed_db=false. Worker and deployment unchanged.
- Evidence: [Run 247](evidence/run247-owner-secret-rotation-review-20261216-2136wib.md).

## Run 248 — exact-head CI and production release guard (2026-12-16T22:36:10+07:00)

- PR #102 exact head ee168075587340bc12177e4d2d1bf82cc1a986b1; Actions #1413 / run 49834605631.
- Source packing PASS; dependency installation PASS; all migrations applied to isolated local D1 PASS; npm run check && npm test remained IN PROGRESS at evidence capture.
- Candidate deploy workflow now requires a non-empty Cloudflare API token for an explicitly approved production release. Required Worker secret-name inventory must pass before remote D1 migration; migration must pass before Worker deploy. Missing token now fails the job instead of silently skipping all production steps with a successful notice.
- Production Worker remains v89 at 100%; D1 remains at 0028. Owner/bootstrap secret names remain absent. No production migration, deploy, secret write, or data mutation occurred.
- Direct web opens for biner.my.id public routes were inaccessible in this run; no new HTTP status, screenshot, or visual hash is claimed. Prior baseline evidence remains the last recorded baseline.
- Independent human security review, backup/restore verification, and Worker rollback acceptance remain open.

## Run 248 exact-head CI closeout (2026-12-16T22:40:17+07:00)

- PR #102 exact head ee168075587340bc12177e4d2d1bf82cc1a986b1; Actions #1413 / run 49834605631 SUCCESS.
- Source packing PASS; full migration history on isolated local D1 PASS; npm run check PASS; npm test 380 total / 377 pass / 0 fail / 0 skipped / 3 TODO.
- New missing Cloudflare API token fail-closed test 380 PASS; deployment workflow ordering test 379 PASS.
- The 3 TODOs are unresolved active-ZIP requirements: BATCH_QUOTA, payout range 0.89–0.95 and total 1.89x–1.95x, and stake-bound reconciliation.
- Production deployment job SKIPPED. No production D1 migration, Worker deploy, secret update, or user/session/balance mutation.

## Run 249 — exact-head CI and release boundary (2026-12-16T23:25:40+07:00)

- PR #102 remains OPEN/unmerged at exact head `ee168075587340bc12177e4d2d1bf82cc1a986b1`; review submissions=0; requested reviewers=0.
- Actions #1413 / run `49834605631`: SUCCESS. Source pack PASS; isolated local D1 migration history PASS; `npm run check` PASS; `npm test` 380 total / 377 pass / 0 fail / 0 skipped / 3 TODO.
- The 3 TODOs remain active-package acceptance gaps: BATCH_QUOTA, payout 0.89–0.95 / total 1.89x–1.95x, and stake-bound reconciliation.
- Production deployment job SKIPPED. No production D1 migration, Worker deployment, secret write, or provisioning.
- A local Git clone was attempted but failed because github.com DNS was unavailable; no local test result is claimed.
- Production D1 restore and Worker rollback drills remain unverified. No independent human security review is recorded.
- Evidence: [Run 249 production schema/source/market audit](docs/gate0/evidence/run249-production-schema-deployed-source-and-market-audit-20261216-2325wib.md).

### Run 249 public smoke recheck

- Browser Run Playwright GET-only smoke: 20 routes/resources, 18×200, 1×404 sitemap, 1×410 retired invalid MOU. No authenticated operation was performed.
- Full 40-route/22-asset evidence remains Run 229; screenshot/pixel-diff baseline remains Run 238 plus the new Run 249 Home viewport capture.
- Evidence: `docs/gate0/evidence/public/run249-public-route-smoke-20261216.json`.



## Run 250 — exact-head CI, secret names, and restore status (2026-12-17T00:36:29+07:00)

- PR #102 exact-head Actions #1413 / run `49834605631`: validate SUCCESS; deployment job SKIPPED; 377 passed, 0 failed, 3 TODO.
- PR #102 remains OPEN/unmerged with zero review submissions and zero review threads. Candidate Owner guard/bootstrap tests are not independent human review.
- Active Worker secret-name inventory contains Admin and Google bindings only; Owner/bootstrap names are absent. Values were not read.
- Main CI #1292 for commit `e624766bce76222d4d1767804b36ce71cd123d77` passed validation and skipped production deployment. No `workflow_dispatch` restore run exists for that commit; production snapshot export and restore rehearsal are not evidenced.
- In-memory SQLite QA reproduced production trigger/constraint rejections for BATCH_QUOTA and canonical symbols, plus acceptance of payout factors 85/88. This is synthetic trigger reproduction, not end-to-end D1 restore or round acceptance.
- No production D1 write, export, migration, Worker deployment, or rollback was performed.


### Run 250 CI log detail — active-ZIP TODOs (2026-12-17T00:36:29+07:00)

The validate job `153551683278` for Actions #1413 explicitly ran `wrangler d1 migrations apply biner-db --local` followed by `npm run check && npm test`. Test summary: 380 total, 377 pass, 0 fail, 3 TODO. The TODOs are:

1. Test 114: implement BATCH_QUOTA distribution, per-scope isolation, randomized order and remainder audit per active ZIP.
2. Test 115: align win-profit factor to 0.89–0.95 and total multiplier to 1.89x–1.95x per active ZIP.
3. Test 116: reconcile current 100–100,000 Koin hard bounds with the active ZIP stake presets/contract.

These are explicit acceptance gaps, not passing implementation tests. Deploy job remains SKIPPED.


## Run 251 — restore workflow and exact-head CI recheck (2026-12-17T01:38:14+07:00)

- Existing `.github/workflows/biner-gate0-production-restore.yml` is `workflow_dispatch` only. It exports production D1 read-only to ephemeral runner storage, restores into isolated local D1, applies current-main migrations locally, verifies the clone, and runs source packing, `npm run check`, and `npm test`.
- Workflow was inspected but not dispatched: the connected GitHub action set has no workflow-dispatch operation. No production export, restore, D1 write, or Worker rollback rehearsal occurred.
- PR #102 current head `ee168075587340bc12177e4d2d1bf82cc1a986b1`: Actions #1413 validation PASS; production deploy SKIPPED. Review API returned zero reviews/comments and no requested reviewer.
- Branch-protection API returned 403 `Resource not accessible by integration`; protection state remains BELUM DIKETAHUI.
- Gate 0 remains NO-GO until a successful isolated restore/rollback rehearsal and independent Owner/security review are evidenced.
- Evidence: [run251-current-worker-d1-public-probe-20261217-0138wib.md](evidence/run251-current-worker-d1-public-probe-20261217-0138wib.md).


## Run 252 — current CI and restore workflow acceptance (2026-12-17T02:27:38+07:00)

- PR #60 audit branch head `1315872b8c7b9bd8aad026b5c86c8a9f246aeb62`, base main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; 412 changed files, all under `docs/`.
- Exact-head Actions #1450 / run `49874726671`: validation SUCCESS; `npm run check` PASS; full D1 migration history on isolated local D1 PASS; `npm test` 347/347 PASS, 0 fail, 0 skipped, 0 TODO; production deploy SKIPPED.
- Existing `.github/workflows/biner-gate0-production-restore.yml` trigger is `workflow_dispatch` only. Its steps: read-only production D1 export to ephemeral runner storage, restore into isolated local D1, apply current-main local migrations, verify clone, run source:pack/check/test, remove SQL files.
- No workflow dispatch action is exposed by the connected GitHub toolset. The restore workflow was not dispatched; no production export, restore or Worker rollback drill occurred. Restore acceptance remains NOT VERIFIED.
- PR #102 Owner candidate remains open/unmerged at `ee168075587340bc12177e4d2d1bf82cc1a986b1`; GitHub review API reports 0 submitted reviews and 0 requested reviewers. Independent Owner/security review remains a release blocker.
- Production Worker, D1, secrets, users and data were not changed.

Evidence: `evidence/run252-public-route-asset-restore-acceptance-20261217-0227wib.md`.


### Run 252 supplemental — recovery artifacts observed (2026-12-17T02:31:00.084+07:00)

- D1 Time Travel bookmark GET returned `0000037f-00000000-00005143-64a5a8ee6173256d56c4905bce00c8c5`.
- Worker deployment-history GET reports 90 deployments. Current v89 deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` / 100%; immediately previous v88 deployment `5e62d3db-d3eb-477b-9684-8654e03190ad` / 100%.
- These are available recovery references only. No D1 restore or Worker rollback was executed; recovery acceptance remains NOT VERIFIED.
- No production state changed.


### Run 252 exact-head CI closeout (2026-12-17T02:32:47.238+07:00)

- Actions #1452 / run `49885384001` on audit branch commit `c530f98dc6b915c9ceaa5e96c2a51f13013e37a8`: SUCCESS.
- Source packing PASS; full migration history on isolated local D1 PASS; `npm run check` PASS; `npm test` 347/347, 0 fail, 0 skipped, 0 TODO.
- Production Worker deployment job SKIPPED. No production operation was executed.


### Run 252 PR #60 changed-file count correction (2026-12-17T02:33:44.345+07:00)

- A fresh `pulls/60/files` listing after the two Run 252 evidence artifacts were added reports **414 changed files**, with **0 non-docs paths**. The earlier 412 count was captured before those two new evidence files were part of the PR diff. This correction supersedes the earlier Run 252 count; all PR changes remain documentation-only.


## Run 253 — Owner candidate CI and restore workflow access (2026-12-17T03:27:19+07:00)

- PR #102 exact head `ee168075587340bc12177e4d2d1bf82cc1a986b1`, Actions #1413 / run `49834605631`: validation SUCCESS; source packing PASS; 30 migrations applied only to isolated local D1 PASS; `npm run check` PASS; `npm test` 380 total / 377 pass / 0 fail / 0 skipped / 3 TODO. Deploy job SKIPPED.
- The three TODO acceptance gaps remain BATCH_QUOTA isolation/order/remainder audit, payout factor 0.89–0.95 / total 1.89x–1.95x, and stake-bound reconciliation with the active ZIP.
- PR #102 has 0 human review submissions, 0 inline review threads, and 0 requested reviewers. CI does not satisfy independent security review.
- Audit PR #60 exact head `39f7fa40189eda61dca6cdcf834ac4985b573e6f`, Actions run `49885929798`: SUCCESS; `npm run check` PASS; `npm test` 347/347, 0 fail, 0 skipped, 0 TODO; deployment SKIPPED. PR #60 contains 414 documentation-only paths.
- Current-main restore workflow is manual-dispatch-only and applies current-main local migrations after restoring the production snapshot. Candidate PR #102 changes it to require `confirm_production_export=true`, restore the snapshot into isolated local D1 without applying migrations to that snapshot, compare integrity/foreign keys/schema/table-content hashes, run checks, and remove temporary SQL files.
- GitHub connector supports GET-only workflow reads; no workflow-dispatch/POST action is exposed. Candidate restore workflow was not dispatched. No production export, restore, D1 write, migration, or Worker rollback was performed. The candidate workflow warns that export can temporarily block D1 queries and requires D1 Write permission.
- D1 Time Travel bookmark and previous Worker v88 remain available references only; restore and rollback acceptance are NOT VERIFIED.
- Evidence: [Run 253](evidence/run253-owner-bootstrap-security-review-restore-access-20261217-0327wib.md).


## Run 254 — Exact-head CI and restore dispatch capability (2026-12-17T04:30:10+07:00)

- Audit PR #60 current head 385b602261b5fa292bd6b5eb8afda3d467ec5ed6: Actions #1456 / run 49898378142 SUCCESS. Source pack and isolated local D1 migration history PASS; npm run check PASS; npm test 347/347 PASS, 0 fail, 0 TODO; production deploy SKIPPED.
- PR #102 candidate head ee168075587340bc12177e4d2d1bf82cc1a986b1: Actions #1413 / run 49834605631 SUCCESS; isolated local D1 migrations and check PASS; npm test 377 pass / 0 fail / 3 TODO; deployment SKIPPED. No human review submitted.
- Main restore workflow is manual-dispatch-only and runs export → local restore → current-main migrations. Candidate PR #102 adds explicit export confirmation and exact snapshot restore/equivalence verification without applying migrations to the restored snapshot.
- The connected GitHub toolset exposes GET reads and reruns of existing jobs, but no workflow-dispatch action. No dispatch, production export, restore, undo, or Worker rollback occurred. Candidate workflow warns export may temporarily block D1 queries and requires D1 Write permission.
- Restore/rollback acceptance remains NOT VERIFIED. Evidence: [Run 254](evidence/run254-owner-identity-custody-and-restore-dispatch-20261217-0430wib.md).


### Run 254 supplemental — Owner bootstrap generator regression

- PR #102 adds a Node CSPRNG-based 32-byte bootstrap-key generator, a three-case regression test, and a draft custody procedure that explicitly blocks production provisioning until identity/custodian assignments are approved.
- Local validation: `node --check scripts/generate-owner-bootstrap-key.mjs` PASS; `node --test tests/owner-bootstrap-key-generator.test.mjs` 3/3 PASS.
- Exact PR head `46a0f23c4b704aea22421407b3e421eddfe23aa0`; Actions #1460 was queued at capture. No production secret was generated or provisioned.


## Run 256 supplemental — exact-head CI results (2026-12-17T04:39:25+07:00)

- PR #102 security candidate exact head `46a0f23c4b704aea22421407b3e421eddfe23aa0`, Actions #1460 / run `49910659830`: SUCCESS; isolated local migrations PASS; `npm run check` PASS; `npm test` 383 total / 380 pass / 0 fail / 3 TODO. TODOs: BATCH_QUOTA scope/order/remainder, active payout factor 0.89–0.95 / total 1.89x–1.95x, and stake-bound reconciliation. Deploy SKIPPED.
- Audit branch tested head `ffe9eaef6fbc3182c622d4fa7b48cda63b4fe02b`, Actions #1463 / run `49911205384`: SUCCESS; isolated local migrations and `npm run check` PASS; `npm test` 347/347 PASS, 0 fail, 0 TODO; deploy SKIPPED. Run #1463 predates the Run 256 document updates; current audit head requires its own CI closeout.


## Run 261 — Admin Winrate regression gaps (2026-12-17T04:49:12+07:00)

- `tests/admin-winrate-slider.test.mjs` covers Global slider, Per User slider, 50% seed and non-configurable payout; `tests/koin-admin-ui.test.mjs` covers Global/Per User percentage writes and asserts 1.85x–1.95x. The 50% and 1.85x assertions conflict with active ZIP (initial value unspecified; total return minimum 1.89x).
- No test found for Global Pause/Resume UI, BATCH_QUOTA controls/order/remainder, Per User disable/expiry, effective-time scheduling, editable reason, or full Koin policy audit view.
- Evidence: [Run 261](evidence/run261-admin-winrate-ui-and-test-acceptance-audit-20261217-044912wib.md).


## Run 262 — exact-head CI and live API traffic baseline (2026-12-17T05:28:23+07:00 (Asia/Jakarta))

- Audit branch pre-run head f344c3d71719e136739ae152dd558284a4649344: GitHub Actions #1470 SUCCESS.
- Owner remediation PR #102 head 46a0f23c4b704aea22421407b3e421eddfe23aa0: Actions #1460 SUCCESS; PR remains open/unmerged and independent human security review is absent.
- GLOBAL pause race PR #103 head 15400886ce14569811c31be8c398e7023e9f21c5: Actions #1348 SUCCESS; PR remains draft/open/unmerged.
- No local checkout was available for a new npm run check/npm test invocation. Run 262 will commit documentation-only evidence to PR #60 so exact-head validation runs again; no deployment job is authorized.
- Cloudflare telemetry dry-run for the prior 24 hours found public/auth/market requests but no /api/koin/* or /api/admin/koin/* requests. The query was aggregate-only and read-only.
- No public/auth smoke tests or screenshots were rerun in this API-focused execution. Existing public baseline remains PARTIAL.
- Evidence: [Run 262](evidence/run262-api-role-external-consumer-inventory-20261217-052823wib.md).


## Run 262 — exact-head validation closeout (2026-12-17T05:32:45+07:00 (Asia/Jakarta))

- Audit commit 68abf0f467c08e3eb9fed1622fb8f3fcfe31673c received GitHub Actions run #1471 SUCCESS.
- Validation job PASS: full migration history applied to isolated local D1; npm run check PASS; npm test PASS with 347 pass, 0 fail, 0 todo.
- Existing BINER Worker deployment job was SKIPPED. No deployment or production D1 operation occurred.
- Parent-to-commit diff contained eight documentation-only paths. PR #60 file listing was fully paginated: 424/424 paths are under docs/; non-doc paths=0.
- Current main remains f7a23ff8dc5549f6980c213ff5fb69225a1ca797. Audit branch remains open/unmerged.


## Run 263 — auth candidate and D1 recovery evidence (2026-12-17T06:30:25+07:00)

- PR #102 exact head `93e8ed04ccf2cfcbd720ef374a43a4676cf70e01`; Actions #1474 / run `49932058969` PENDING. No validation pass is claimed. PR remains open/unmerged; independent human review count 0.
- The stale Owner-cookie regression is included in the Wrangler/local-D1 integration test; current main and deployed Worker remain unchanged until a separately authorized release.
- PR #103 exact head `15400886ce14569811c31be8c398e7023e9f21c5`; Actions #1348 SUCCESS (348/348); draft/open/unmerged.
- Cloudflare D1 Time Travel documentation (updated 2026-12-08) confirms always-on point-in-time recovery with retention up to 7 days on Free / 30 days on Paid; restoring overwrites the database in place. Actual account plan, effective retention and restore acceptance remain BELUM DIKETAHUI. Existing production snapshot workflow is manual-dispatch and was not run.
- No production backup/export, restore, migration, D1 write, Worker deployment or secret read occurred. Existing public baseline remains PARTIAL.
- Source: https://developers.cloudflare.com/d1/reference/time-travel/ . Evidence: [Run 263](evidence/run263-owner-bootstrap-stale-cookie-review-20261217-063025wib.md).


### Run 263 exact-head correction (2026-12-17T06:33:03+07:00)

- Static review of the new source-contract test found its regex had double-escaped whitespace tokens. Corrected the assertion to match JavaScript whitespace syntax; runtime source and integration scenario were unchanged.
- Test correction commit: `fd79c62cc097df8d47b1ba23a918e6bfe2f689cf`.
- PR #102 exact current head: `fd79c62cc097df8d47b1ba23a918e6bfe2f689cf`.
- Exact-head Actions #1480 / run `49932624587`: QUEUED at 2026-12-17T06:33:03+07:00. No pass is claimed. Prior run #1474 belongs to superseded head `93e8ed04ccf2cfcbd720ef374a43a4676cf70e01` and remains in progress.
- The integration test's initial Owner bootstrap now sends both a valid Member session cookie and a stale Owner cookie; the valid Member session must still bootstrap the singleton Owner. The same test file already exercises Owner credential rotation, recovery and session revocation on isolated Wrangler local D1.


### Run 263 validation progress — exact PR #102 head (2026-12-17T06:34:00+07:00)

- Current PR #102 head remains `fd79c62cc097df8d47b1ba23a918e6bfe2f689cf`; exact-head Actions #1480 / run `49932624587` is IN_PROGRESS.
- CI job `validate`: checkout, Node setup, runtime-change detection, source packaging, dependency install and full migration history against isolated local D1 all completed SUCCESS. `npm run check && npm test` is currently IN_PROGRESS; no final test result is claimed.
- Next task: `G0-RUN264-PR102-CI-1480-RESULT-AND-SECURITY-REVIEW` — retrieve the exact run result, fix any regression failures on the PR branch, and keep merge/deployment blocked until independent security review and Owner secret custody are resolved.


### Run 263 additional review — PR #103 pause race and PR #102 CSRF runtime coverage (2026-12-17T06:35:27+07:00)

**PR #103 pause race review**
- Reviewed exact head `15400886ce14569811c31be8c398e7023e9f21c5` and the `src/koin-engine.js` / D1 integration / unit-test patch.
- The round insert is now `INSERT ... SELECT ... WHERE EXISTS (SELECT 1 FROM koin_policy_control WHERE singleton_id=1 AND is_paused=0)`, so the GLOBAL pause check is evaluated in the same SQL statement as round acceptance. A missing control row fails closed; a paused row returns `KOIN_POLICY_PAUSED`.
- The local SQLite D1 integration test injects the pause after `resolvePolicy()` and immediately before the round INSERT, then verifies 503, unchanged available/reserved Koin, no persisted round and no ledger event. The unit test covers a PER_USER override while GLOBAL is paused.
- Exact-head Actions #1348 SUCCESS (348/348). No defect found in this patch review. PR #103 remains draft/open/unmerged and candidate-only; BATCH_QUOTA is not implemented by this change.

**PR #102 CSRF runtime coverage**
- Added runtime regression coverage for cross-origin Origin + Fetch Metadata, same-origin Origin paired with cross-site Fetch Metadata, and missing Origin + Fetch Metadata on a cookie-authenticated POST. Each case expects `403 CROSS_ORIGIN_FORBIDDEN` and verifies no session deletion or audit write.
- Test commit: `7390f5c539a491c852227a475b2b623372671511`; current PR #102 exact head is the same commit.
- Exact-head Actions #1484 / run `49933039320`: PENDING at report time. Previous #1480 is still in progress on superseded head `fd79c62cc097df8d47b1ba23a918e6bfe2f689cf`; no final pass is claimed.


### Run 263 final progress pointer (2026-12-17T06:36:10+07:00)

- PR #102 exact head `7390f5c539a491c852227a475b2b623372671511`; Actions #1484 / run `49933039320` IN_PROGRESS at the full D1 migration-history step. #1480 was cancelled after the branch advanced; no test pass is claimed for #1484 yet.
- PR #103 exact head `15400886ce14569811c31be8c398e7023e9f21c5`; atomic GLOBAL pause review found no defect; Actions #1348 SUCCESS (348/348), but PR remains draft/open/unmerged.
- Next exact task: `G0-RUN264-PR102-CI-1484-CLOSEOUT` — retrieve exact-head CI result, fix any failure on the candidate branch, then continue the unresolved Admin-Koin permission contract and public baseline evidence review. Gate 0 remains NO-GO.


## Run 263 — current-main versus production schema release gate (2026-12-17T06:38:31+07:00)

- Current main has migrations 0001–0030; production D1 has only 0001–0028. 0029 default Global 50% policy and 0030 canonical symbol expansion remain unapplied. PR #102 exact head 7390f5c; Actions #1484 in progress at full migration-history validation. PR #103 exact head 15400886; Actions #1348 success 348/348, but PR remains draft/unmerged.
- Worker v89 predates current main commit by 1h23m36s and Cloudflare metadata contains no Git SHA; deployed source mapping remains BELUM DIKETAHUI.
- Local synthetic SQLite reproduction confirms production schema rejects canonical round symbols and BATCH_QUOTA while accepting 85–88% payout factors. No production DDL/DML/migration/deploy was performed.
- Active product requires payout factor 89–95%, BATCH_QUOTA isolation and canonical visual-only symbols; current source/schema are not yet acceptable. Gate 0 NO-GO.


## Run 264 — PR #102 exact-head CI closeout and production revalidation (2026-12-17T07:27:03+07:00)

- PR #102 exact head `7390f5c539a491c852227a475b2b623372671511`; Actions #1484 / run `49933039320`: SUCCESS. Source packing PASS; full migration history on isolated Wrangler local D1 PASS; `npm run check` PASS; `npm test` 384 total / 381 pass / 0 fail / 3 TODO. Deploy job SKIPPED.
- TODOs: BATCH_QUOTA per-scope isolation/order/remainder; payout factor 0.89–0.95 / total 1.89x–1.95x; exact hard stake limits. Active ZIP specifies UI presets 250/500/1,000/2,500 but no hard min/max; 100–100,000 source bounds are not proven contradictory, exact product limit remains BELUM DIKETAHUI.
- PR #102 remains OPEN/unmerged with 0 review submissions and 0 review threads; independent security review remains outstanding. PR #103 remains draft/open/unmerged. No deployment.
- Worker v89 is still at 100% traffic. D1 production remains at 0028; 0029/0030 unapplied. Production Owner/guard and Koin operational rows remain zero. Read-only metadata: rows_written=0; changed_db=false.
- Active ZIP has no initial 50% Global target; migration 0029's 50% seed is not established by the active package. See [Run 264 evidence](evidence/run264-pr102-ci-and-d1-contract-recheck-20261217-0727wib.md).


## Run 265 - CI and production release provenance recheck (2026-12-17T08:37:20.689+07:00)

- PR #102 exact head: `7390f5c539a491c852227a475b2b623372671511`; GitHub Actions run #1484 / `49933039320`: SUCCESS.
- Validation: `npm run check` PASS; `npm test`: 384 total, 381 passed, 0 failed, 3 TODO. Local D1 full migration history ran only in isolated test storage. Production deployment job SKIPPED.
- PR #102 remains OPEN/unmerged; submitted reviews 0; review comments 0. Independent security review is still outstanding.
- Worker v89 source map was fetched from Cloudflare and all 9 module source blobs match main-history commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. Current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` is 20 commits ahead and has changed `src/ui.js` and `src/koin-engine.js`; production D1 remains at migration 0028 while current main includes 0029/0030. No production deployment was performed.
- Fresh public GET smoke: 42 URLs, 40x200, expected `/sitemap.xml` 404, expected invalid-MOU 410, 22/22 static assets 200. Root screenshot 390x844/DPR1 persisted with raw SHA-256 `dd630d8a9399f4cd00af3c679586e8e41f54674dc6b470d049297ce13aecc2cc`. Numeric screenshot diff/SSIM and Admin/Owner screenshots remain open.
- Current-main local `npm run check` and `npm test` were not run in this environment; the cited CI belongs to PR #102's exact head, not current main. Production Worker/D1, public/auth pages, users and balances were not changed.

**Release decision:** NO-GO. The candidate CI result is useful but does not establish Gate 0 GO, Owner review, production D1 migration parity, rollback acceptance, or full public/auth/member regression.


### Run 265 supplement - current-main CI and production deployment gate

- Current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` has GitHub Actions `Biner CI` run #1293 / `49474712778` SUCCESS, created 2026-12-15T05:53:53Z and completed 05:54:53Z.
- Current main `.github/workflows/deploy.yml` blob `4af2cffa9b871c318053cdead1212dc9744e75b5` has `deploy-production` gated on `workflow_dispatch` and explicit `release_authorized=YES`, `approve_d1_migrations=YES`, `approve_worker_deploy=YES`. It also requires the exact Gate 0 audit HEAD, backup/restore evidence, Worker rollback evidence and approved change reference. Push/PR events do not satisfy the production deploy job condition.
- No workflow dispatch was run. Backup/restore and Worker rollback acceptance remain NOT VERIFIED. The CI pass closes current-main build validation only; it does not close Gate 0 or production release acceptance.

## Run 266 — CI, deployment and recovery recheck (2026-12-17T09:27:59+07:00)

- Main head remains f7a23ff8dc5549f6980c213ff5fb69225a1ca797; latest main CI run #1293 is SUCCESS.
- PR #102 exact head 7390f5c539a491c852227a475b2b623372671511 has CI Validate SUCCESS; production deploy is SKIPPED. No review is recorded, and the PR remains OPEN.
- package.json exposes npm run check and npm test. Local execution was not performed in this container because a local repository checkout is not present; current CI results are the test evidence for this run.
- Current deploy.yml production path is explicit workflow_dispatch and requires release authorization, D1 migration approval, Worker deploy approval, audit-branch commit reference, backup/restore evidence and rollback evidence. No dispatch/deployment was started.
- Production backup/restore was not exercised in this run. Existing audit evidence for export + local D1 restore remains the last verified path; production restore capability and full rollback drill remain **BELUM DIKETAHUI**.
- The public-site web open attempt could not retrieve biner.my.id; this is not an HTTP status. Run 265 remains the last successful 40/42 public URL baseline and screenshot baseline.
- No production Worker deployment, D1 migration/write, user provisioning, balance/ledger/round/settlement mutation, or public/auth change occurred.

## Run 267 — CI/release refresh (2026-12-17T10:31:26+07:00)

- Main CI #1293 on f7a23ff8dc5549f6980c213ff5fb69225a1ca797: validation SUCCESS; deployment SKIPPED.
- PR #102 exact head 7390f5c539a491c852227a475b2b623372671511: CI #1484 SUCCESS; deployment SKIPPED; review count 0.
- PR #103 exact head 15400886ce14569811c31be8c398e7023e9f21c5: CI #1348 SUCCESS; deployment SKIPPED; draft and review count 0.
- CI executes npm run check and npm test on isolated test data. Local commands were not run because no repository checkout exists in this runtime.
- Main tests still assert wrong bottom-tab order, 85–95 payout lower bound, BATCH_QUOTA retirement, and an unapproved 50% default. CI green is not active-ZIP acceptance.
- D1 Time Travel bookmark exists; restore was not exercised. Worker v88 is available as a prior version; rollback rehearsal not run. Main branch protection false.
- No deployment, migration, restore, DML/DDL, balance/ledger/round/user mutation or public/auth edit.

## Run 267 — audit branch CI result

PR #60 audit head e320814f1923da69b579c71fc90a67ca3abd7d2a: workflow #1507 / 49970023806 completed SUCCESS. The validation job passed checkout, source packing, dependency install, full migrations on isolated local D1, and source/regression tests. The production Worker deploy job was SKIPPED. This is documentation-only branch validation; production Worker and D1 were unchanged. The green suite still contains active-ZIP contract contradictions documented above.


## Run 268 — exact-head CI, Worker version and D1 revalidation (2026-12-17T11:30:57+07:00 (Asia/Jakarta))

- PR #102 exact head `7390f5c539a491c852227a475b2b623372671511`; Actions #1484 / run `49933039320` SUCCESS. Validate job steps: source packaging PASS; full 30-migration history on isolated Wrangler local D1 PASS; `npm run check` PASS; `npm test` 384 total / 381 pass / 0 fail / 3 TODO. Owner bootstrap/recovery integration test and CSRF negative-case regression passed. Deploy job SKIPPED.
- The 3 TODO tests remain active-ZIP acceptance gaps: BATCH_QUOTA scope isolation/randomization/remainder audit; payout factor 0.89–0.95 / total 1.89x–1.95x; exact hard stake minimum/maximum remains BELUM DIKETAHUI in the active data/API contract (the visible presets are 250/500/1,000/2,500 Koin).
- Cloudflare recheck: Worker `biner` v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Version metadata has no Git SHA. DB binding `DB` points to `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production secret inventory names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner secret names absent. No values read.
- Production D1 SELECT-only aggregate: 28 migrations, latest `0028_winrate_multiplier_contract.sql`; Owner/owner_guard and all Koin operational rows queried are 0. `rows_written=0`; `changed_db=false`.
- Full local migration history is not a production snapshot restore/upgrade drill. No production export, restore, migration or Worker rollback was run. No production deployment.
- Evidence: [Run 268](evidence/run268-owner-bootstrap-pr102-review-and-live-d1-20261217-1130wib.md).


## Run 269 QA/release evidence — 2026-12-17T12:27:01+07:00 (Asia/Jakarta)

- Validation-only PR #104, branch test/gate0-d1-0028-0030-compat-20261217, head 9b8b83808e182ee507dd95ea371c1358f91f928a, kept OPEN/DRAFT/unmerged. It adds only tests/gate0-migration-0028-0030-audit.test.mjs.
- GitHub Actions Biner CI run #1510 / run ID 49984332832: SUCCESS. The local D1 step `wrangler d1 migrations apply biner-db --local` applied 30/30 migrations to isolated local D1; 26 migration commands succeeded.
- `npm run check`: PASS (node --check src/index.js, src/ui.js, src/koin-engine.js).
- `npm test`: 348 tests, 348 pass, 0 fail, 0 skipped, 0 TODO. New focused migration audit test passed.
- Focused test reconstructs schema through 0028, seeds synthetic QA Admin/Member/legacy .vxc round, applies 0029/0030 in in-memory SQLite, and verifies legacy round/reservation/ledger preservation plus current BATCH_QUOTA and 0.88 payout incompatibilities.
- This CI run is fresh isolated local D1, not a production snapshot restore. Existing `.github/workflows/biner-gate0-production-restore.yml` has no prior run; current connected GitHub actions surface exposes fetch/rerun, not workflow_dispatch. Production snapshot export/restore therefore remains BELUM DILAKSANAKAN.
- Deployment job: SKIPPED. Production Worker and D1 unchanged. No public/auth regression or production release was attempted.


## Run 270 — production snapshot export and isolated restore status (2026-12-17)

- Existing `.github/workflows/biner-gate0-production-restore.yml` is manual `workflow_dispatch`; intended steps are production read-only export, local-only restore, current-main local migrations, SQLite integrity/FK checks, and tests.
- Previous restore run #4 (ID `49457544219`) failed before export because the job received an empty `CLOUDFLARE_API_TOKEN`; the `test -n` guard exited 1. Restore/migration steps were skipped. The current GitHub tool surface exposes workflow rerun but no workflow-dispatch action.
- Direct Cloudflare D1 export API completed read-only and returned a temporary SQL object/bookmark. The signed R2 URL could not be downloaded in this runtime (web reader cannot access the signed URL; container DNS unavailable). No SQL snapshot was materialized; no local restore, integrity check, FK check, or 0028→0030 restored-snapshot drill is claimed.
- Diagnostic PR #104 exact head `9b8b83808e182ee507dd95ea371c1358f91f928a`, Actions #1510 / run `49984332832`: SUCCESS, 348/348. This test reconstructs 0028 in isolated synthetic QA; it is not a production snapshot restore.
- No local `npm run check` or `npm test` was executed in this run. Production deployment was not triggered.


## Run 271 — audit branch CI validation

- GitHub Actions run #50001825958, head `832fac2177173232b77675454ed8a92d7dcc69f5`: **SUCCESS**.
- Validate job: checkout, Node setup, distribution module packing, dependency install, full migration history applied to isolated local D1, and source/regression tests all completed successfully.
- Existing `Deploy existing BINER Worker` job: **SKIPPED**. No production Worker deployment.
- This validates the audit branch CI workflow; it does not verify production snapshot restore, production rollback, or active-ZIP functional acceptance. Production D1 remained read-only.


## Run 272 — production snapshot restore acceptance (2026-12-17T15:36:46+07:00)

- Existing snapshot workflow was run on `audit/gate0-v11` only; run [#50011669964](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50011669964) completed SUCCESS. The one-time branch-only trigger was removed and the workflow file restored to the exact main content in audit commit `b173b701d6277f0caa49c5514c5984f8276df8da`.
- Production D1 export was read-only: 51,078 bytes, SHA-256 `02e712a45f1fd1e5ea69cc2c94d97ebffe3f42b92309612c6870d90b7bcad710`, bookmark `00000383-00000000-00005144-4cf691cebb86780a48c744a8505d7381`.
- Exported SQL was restored only into isolated local D1. Current main migrations 0029 and 0030 applied locally. Verifier: backup restore PASS; migration history PASS through 0030; SQLite integrity PASS; foreign-key check PASS; Global policy seeded at 50.00%.
- `npm run check`: PASS. `npm test`: 347 passed, 0 failed, 0 skipped, 0 TODO.
- Snapshot files were deleted from ephemeral runner storage by the workflow cleanup step. No production restore, migration, DDL/DML, Worker deployment or traffic change occurred.
- Worker rollback/version rollback remains separately unverified. Evidence: [Run 272](`evidence/run272-owner-and-production-snapshot-restore-acceptance-20261217-1536wib.md`).


## Run 273 — exact-head Member A/B regression CI (2026-12-17T16:35:52+07:00)

- Audit branch code/test commit: 6afe4d754034a8862c3c3a2d6ca569acf9f3fc6f.
- Workflow: Biner CI run #1535, ID 50021982328, exact head SHA; validation job SUCCESS.
- Commands: npm run check PASS; npm test PASS with 350 tests, 350 pass, 0 fail, 0 skipped, 0 TODO.
- Full D1 migration history applied to the isolated local database: PASS.
- New paired-session profile/notification tests and extended Koin A/B round/account-statistics/ledger integration test all PASS.
- Production deploy job: SKIPPED. No workflow_dispatch, remote migration or Worker deployment was initiated.
- Changed files in the test commit: tests/gate0-account-ab-isolation.test.mjs (new), tests/koin-engine-d1.integration.test.mjs (A/B assertions), and one Gate 0 evidence document. No runtime source, migration, public/auth page or production config changed.
- Evidence: evidence/run273-auth-isolation-ab-notification-profile-stats-20261217-1629wib.md.


## Run 274 — exact-head Owner candidate and Cloudflare deploy preflight (2026-12-17T17:31:21+07:00)

- PR #102 exact head `7390f5c539a491c852227a475b2b623372671511`: GitHub Actions #1484 / run `49933039320` SUCCESS; 381 pass, 0 fail, 3 TODO; deploy job skipped.
- PR remains OPEN/unmerged; review submissions 0, review threads 0, requested reviewers none. Automated Codex review activity failed due review usage limits and does not constitute independent human approval.
- Live Worker v89 remains 100% traffic. Cloudflare API secret-name inventory confirms the three Owner names are absent; values were not requested.
- Candidate `wrangler.jsonc` `secrets.required` and its GET `/workers/scripts/biner/secrets` preflight are aligned with Cloudflare's documented Wrangler/Secrets APIs. Official Wrangler configuration docs updated 2026-12-16; Secrets List API documents names-only inventory. This validates the mechanism, not the missing production configuration or authorization.
- Candidate deploy remains gated by explicit release authorization and Gate 0 evidence. No deploy, production migration, secret write, Owner provisioning or session mutation occurred.
- Evidence: [Run 274](evidence/run274-owner-bootstrap-pr102-deployment-binding-recheck-20261217-1730wib.md).


## Run 275 — exact deployed source and Owner candidate CI recheck (2026-12-17T18:31:23+07:00)

- Live Worker v89 and deployment traffic re-read; 100% traffic remains on version 89. No deployment or traffic shift occurred.
- PR #102 exact head `7390f5c539a491c852227a475b2b623372671511`; Actions #1484 / run `49933039320` SUCCESS; 381 pass, 0 fail, 3 TODO. Reviews 0, threads 0, requested reviewers none.
- No local `npm run check` or `npm test` was executed because this run changed documentation only. Exact-head CI validates the Owner candidate branch, not deployed Worker v89.
- D1 SQL was SELECT-only; `rows_written=0`, `changed_db=false`, `changes=0`. Evidence: [Run 275](evidence/run275-api-inventory-owner-route-enforcement-20261217-1831wib.md).

## Run 276 — CI and isolated regression evidence

- Main HEAD `52880de973c59bb2e2f6832b79fca4edd250e80f`: GitHub Actions run `50046923240` validate PASS; `npm run check` and `npm test` completed; 358 tests passed, 0 failed, 0 skipped, 0 TODO. Production deploy job was skipped.
- PR #106 first regression run `50054276129`: full local migration step PASS; `npm test` failed intentionally at Owner Koin session assertion, 357 passed / 1 failed. This reproduces the route-cookie mismatch.
- Candidate fix on `fix/gate0-owner-koin-session-scope` updates only `src/index.js` and the Wrangler/D1 integration test. CI rerun `50054849405` was in progress at report preparation. PR remains unmerged; deploy job is not eligible on PR events.
- Production Worker, production D1, public pages, balances, ledger, rounds, settlements and users were not changed.

### Run 276 post-fix CI result

PR #106 head f58488b1a4a72fd44190e2e11cef0e393114cf99, workflow run 50054849405: SUCCESS. Full local migration history PASS; npm run check PASS; npm test 358 passed, 0 failed, 0 skipped, 0 TODO. The Owner Koin overview assertion passed and the Member-session denial assertion passed. Deploy job 154311719117 SKIPPED. PR #106 remains OPEN/unmerged; production Worker/D1 unchanged.

## Run 278 — exact-head CI and release boundary

- Main HEAD workflow [#50046923240](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50046923240): validate job SUCCESS; `npm run check` PASS; `npm test` 358/358; local D1 migrations applied; Worker deploy job SKIPPED.
- PR #106 exact-head workflow [#50054849405](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50054849405): validate job SUCCESS; `npm run check` PASS; `npm test` 358/358; local D1 migrations applied; Worker deploy job SKIPPED.
- PR #106 review submissions=0 and inline review threads=0. CI success is isolated QA evidence, not approval to deploy or proof of production Owner readiness.
- Direct web retrieval for root, `/privacy`, and `/terms` failed; no new status or screenshot is claimed. Existing Run 271 public baseline evidence remains the latest completed baseline.
- No production deployment, migration, D1 write, or user/balance/ledger/round mutation. [Run 278 evidence](evidence/run278-owner-bootstrap-policy-conformance-20261217-2123wib.md)

### Run 278 Owner-specific CI assertions

The decoded main and PR #106 validate-job logs both show the following Owner bootstrap tests passing: exact `owner_guard` binding, first-bootstrap Member-session selection, atomic guard/role/session/audit writes, singleton Owner adoption, singleton-drift rejection, and real Wrangler + isolated local D1 bootstrap/recovery. PR #106's integration test also asserts guard-bound Owner access to Admin Koin (200), Member denial from Admin Koin (401), and Member Koin account access (200). These are isolated CI results; the deployed v89 Worker remains unchanged.

## Run 279 — exact-head CI and deployment gate (2026-12-17T22:25:51+07:00)

- Main commit `52880de973c59bb2e2f6832b79fca4edd250e80f`: Actions run 50046923240 SUCCESS; validation job SUCCESS; deployment job SKIPPED.
- PR #106 head `f58488b1a4a72fd44190e2e11cef0e393114cf99`: Actions run 50054849405 SUCCESS; full local D1 migration history PASS; `npm run check` PASS; `npm test` 358/358 PASS (0 failures, skips, or TODO); deployment job SKIPPED.
- PR #106 remains OPEN/unmerged and has no formal review submissions. Fresh current-head Codex security review request comment 7810838106 is pending.
- CI proves the branch's current source/tests, not conformance to the active ZIP's BATCH_QUOTA and 89–95% payout requirements.
- No production deployment or D1 mutation.
- Evidence: [Run 279](evidence/run279-owner-koin-auth-policy-contract-20261217-2225wib.md).

## Run 279 addendum — deployed bundle versus mainline (2026-12-17T22:28:56+07:00)

- Active Worker v89 source was retrieved read-only from Cloudflare; script etag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Bundle lacks current-main Owner guard/atomic bootstrap, Koin Owner-session fallback, and Origin/Fetch-Metadata mutation guard. Bundle also remains PROBABILITY-only, 85–95% payout, and legacy .vxc symbols.
- Current-main CI and PR #106 CI passing do not establish production conformance because the deploy job was skipped and the active bundle differs.
- No Worker upload, deployment, D1 migration, or production mutation.

### Run 279 review/QA addendum (2026-12-17T22:30:02+07:00)

- Main CI log 50046923240: `npm run check` PASS; Owner guard/session/bootstrap integration subtests PASS; full local D1 migration history PASS; `npm test` 358/358 PASS.
- PR #106 exact-head CI 50054849405: Owner Koin route regression PASS; full local D1 migrations PASS; `npm run check` PASS; `npm test` 358/358 PASS; deploy SKIPPED.
- Codex code review completed with no findings for current PR head. No formal GitHub review and no separate security-review result are recorded.


## Run 280 — exact-head QA and release boundary

- Main commit 52880de973c59bb2e2f6832b79fca4edd250e80f: CI run 50046923240 (#1542) PASS; full local migration application and npm run check && npm test executed; deploy-production SKIPPED.
- PR #106 head f58488b1a4a72fd44190e2e11cef0e393114cf99: CI run 50054849405 (#1547) PASS; deploy-production SKIPPED; formal review list empty and security_review status null.
- PR #107 is a draft test-only A/B isolation PR at head 6e6425090bb1c78b3ee76637361170670a3ebc7c; CI had not yet appeared at report time. It cannot invoke production deploy because deploy-production requires workflow_dispatch on refs/heads/main and explicit YES inputs.
- Web direct retrieval of /, /privacy, and /terms failed with internal errors; no new public screenshot or HTTP status this run. Prior evidence remains retained.
- No production deploy, migration, backup restore, or rollback was run. Production D1 queries were SELECT-only with rows_written=0 and changed_db=false.

Evidence: evidence/run280-live-worker-source-d1-policy-isolation-20261217-2325wib.md.


## Run 280B — backup/restore and Worker rollback capability

The existing manual workflow .github/workflows/biner-gate0-production-restore.yml exports production D1 read-only, restores only to isolated local D1, applies current main migrations, verifies SQLite integrity and foreign keys, then runs source:pack, npm run check and npm test. It has not been dispatched. The verifier requires migration 0030 and an active Global policy; if the 0029 seed exists it asserts 50.00%, which is not specified as the initial target in the active ZIP. The current connector has no workflow_dispatch action, so this run could not start it. Cloudflare history confirms prior 100% deployment version 88 (e24e7101-f494-4947-844a-e8c5a5b2721d) before active version 89; no rollback was executed and exact rollback rehearsal remains BELUM DIKETAHUI. Evidence: evidence/run280-restore-rollback-capability-review-20261217-2335wib.md.


## Run 280C — PR #107 exact-head validation

PR #107 head 6e6425090bb1c78b3ee76637361170670a3ebc7c: CI run 50102286347 (#1578) completed SUCCESS. Validation applied all migrations to isolated local D1, packed source, ran npm run check and npm test; test log reports 364 passed, 0 failed. Deploy existing BINER Worker job was SKIPPED. PR remains draft/open, unmerged. New A/B tests use synthetic D1 mocks and do not mutate production.


## Run 280E — PR #107 integration validation

Updated PR #107 head e12080db57332a2addb9b8aaf10b0e0dc916f777 passed CI run 50103136341 (#1583): 364 tests passed, 0 failed. The job applied full migration history to isolated local D1, ran source packing, npm run check and npm test. Deploy existing BINER Worker was SKIPPED. The change adds A/B SQLite D1 integration checks for Koin account/statistics, round-list and ledger reads with foreign user_id query tampering, plus six synthetic D1 mock tests. PR is draft/open, unmerged.


## Run 280H — PR #107 policy regression CI

PR #107 head 19df04e6824efc46d862a2dd3fc61317fd145923 passed CI run 50104316052 (#1587): 364/364 tests, 0 failures. Full local D1 migrations, source packing, npm run check and npm test completed. Deploy existing BINER Worker was SKIPPED. New SQLite D1 integration assertions verify Per User precedence (A=75%, B=Global100%), Global pause blocks A while override active, and disabling override returns A/B to Global0%. PR remains draft/open, unmerged.

## Run 281 — exact-head CI, public captures and restore boundary (2026-12-18T00:34:15+07:00)

Main CI #1542 on `52880de` ran `npm run check && npm test`: 358/358 PASS; full local migrations PASS; deploy SKIPPED. PR #107 exact-head CI #1587: 364/364 PASS. PR #106 updated head `a3dc270` CI #1592 remains IN_PROGRESS and Codex review is RUNNING. Current v89 home screenshots are stored with SHA-256 in PUBLIC_BASELINE. Restore workflow is manual-only; verifier asserts migration 0030 and a Global policy/50% seed, which conflicts with the active ZIP's unspecified initial Global value. No restore or rollback rehearsal ran. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


### Run 281 CI follow-through (2026-12-18T00:34:15+07:00)

PR #106 exact head `a3dc270084ce52fecb2f84b3c5e5637b558c3d2d` completed Actions run #1592 successfully. Full local migration application, source packing, `npm run check`, and `npm test` passed: 358/358, 0 failures; Worker deploy job SKIPPED. Codex code review completed with no major findings. Formal GitHub review submissions remain 0 and the separate security-review metadata remains null; PR is open/unmerged. The new Member-token-in-Admin-cookie regression assertion is included in this passing exact-head test run. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


### Run 281 — Owner-session fix merged and main CI verified (2026-12-18T00:34:15+07:00)

PR #106 was squash-merged to main as `f607eaa68c7bcf7e2b266293aecc54da3ea5e10f`. The exact PR head passed CI #1592 (358/358); the new Member-token-in-Admin-cookie assertion returned 403. Main CI #1601 on the merge commit also passed full local migrations, source pack, `npm run check`, and `npm test` (358/358, 0 failures); production deploy job SKIPPED. Manual security inspection confirmed `handleKoinRequest` enforces admin/owner role and `currentUser` applies the Owner guard. Codex code review reported no major findings; formal GitHub review submissions remain 0 and separate security-review metadata remains null. Active Worker is still v89 at 100% traffic, so this code fix is not deployed. Gate 0 remains NO-GO. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


## Run 282 — exact-head CI and restore workflow (2026-12-18)

PR #109 head `ed6dba6ad938963248caf1b62c41462e32496084`, Actions run #1639 SUCCESS: exact current-main migrations applied to isolated local D1, `npm run check` PASS, `npm test` PASS, 364/364 tests, 0 failures; production deploy job SKIPPED. PR #108 head `8280c8dca43fba497e9d4eb8b6879fcfd9f09690`, Actions run #1646 was IN_PROGRESS after adding A/B profile PATCH ownership tests; no pass claimed. Manual `.github/workflows/biner-gate0-production-restore.yml` performs read-only production export and local restore/migration only, with no production deployment; workflow dispatch is unavailable in the current connector, so no rehearsal was started. No production D1 write occurred.


### Run 282 — PR #108 profile A/B extension completed (2026-12-18)

PR #108 exact head `8280c8dca43fba497e9d4eb8b6879fcfd9f09690`, Actions run #1646 **SUCCESS**. Full current-main migrations applied to isolated local D1; `npm run check` PASS; `npm test` PASS, **366/366**, 0 failures. Production Worker deploy job SKIPPED. New tests verify Member A and Member B cannot redirect `PATCH /api/profile` to the other account by supplying a foreign `user_id`; both the users UPDATE and audit entity remain bound to the authenticated session. PR remains draft/open and unmerged.


## Run 283 — restore verifier and current-main CI (2026-12-18)
- PR #108 merged as `69e2904ed47f6e099a99347b8107933b841f1de2`; exact-head CI #1646 passed 366/366, full local migration history and `npm run check` passed, production deploy skipped.
- Restore verifier PR #111 head `7cc5815a1027bd12dc5cb4a499742e886a795e4a`: local Node 22.16.0 syntax check PASS and isolated tests 6/6 PASS; Actions #1658 IN_PROGRESS at capture. Main merge CI #1656 IN_PROGRESS at capture.
- Restore verifier now treats an absent Global policy as NOT_CONFIGURED and rejects the unspecified migration-0029 50% seed. Production restore workflow was not dispatched; no snapshot was exported or restored in this run.
- No production Worker deployment, D1 migration/write, or restore/rollback operation occurred.



### Run 283 CI follow-through (2026-12-18)
- Main commit `69e2904ed47f6e099a99347b8107933b841f1de2`, Actions #1656 completed SUCCESS. Full local migration history PASS; `npm run check` PASS; `npm test` PASS, 366/366, 0 failures; production Worker deploy job SKIPPED.
- PR #107 confirmed CLOSED/unmerged and superseded. PR #108 is MERGED. PR #111 exact head `7cc5815a1027bd12dc5cb4a499742e886a795e4a`, Actions #1658 remained IN_PROGRESS at this checkpoint; no pass claimed.
- Production Worker remains v89 and D1 remains at migration 0028. No production resource changed.



### Run 283 — PR #111 merge and exact-head acceptance (2026-12-18)
- PR #111 merged to main as `a85ff7b63442441da080469c388144f08c97e66a`. Exact-head Actions #1658 SUCCESS: full local migration history PASS, `npm run check` PASS, `npm test` PASS, 369/369, 0 failures; production Worker deploy job SKIPPED.
- The merged restore verifier no longer requires a fabricated initial Global policy, reports NOT_CONFIGURED when no active Global policy exists, accepts an explicit 65% configured policy, and rejects the known unspecified migration-0029 50% seed. The actual restore workflow was not dispatched; this verifies its conformance logic, not a production backup restore.
- PR #108 remains merged; main commit now includes both A/B isolation tests and restore-verifier tests. Main CI after PR #111 merge was not yet listed at this checkpoint; no mainline post-merge run is claimed.
- Worker remains v89 / 100% traffic; no production deployment, D1 migration, or data mutation occurred.



### Run 283 final checkpoint — 2026-12-18
- PR #111 merged to main as `a85ff7b63442441da080469c388144f08c97e66a`; exact-head CI #1658 SUCCESS: local migration history PASS, `npm run check` PASS, `npm test` PASS 369/369, deploy SKIPPED.
- Main post-merge CI #1662 was IN_PROGRESS at final capture; local D1 migration step completed, source/regression validation still running. No main post-merge pass claimed yet.
- Owner source path is implemented and covered by isolated integration tests; production configuration is the blocker: deployed Worker lacks OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY; D1 has no Owner user or owner_guard row. No secrets or users were provisioned.
- Public web revalidation for root/privacy/terms/admin login/owner login returned “URL is not accessible”; no fresh HTTP status or screenshot is claimed. Prior Run 282 browser evidence remains the last verified baseline.
- Exact next task: `G0-RUN284-VERIFY-MAIN-CI-1662-AND-COMPLETE-PUBLIC-BASELINE-ROUTE-AND-ROLLBACK-EVIDENCE`. Continue independent Gate 0 work; do not activate Owner or mutate production until the Gate 0 release conditions are satisfied.


## Run 284 CI, restore and release-gate refresh — 2026-12-18 03:33 WIB
- Main CI #1662: SUCCESS; isolated local D1 applied 30 migrations; `npm run check` PASS; `npm test` 369/369 PASS; production deploy SKIPPED. Audit PR #60 CI #1666 also SUCCESS; deploy SKIPPED.
- The passing suite still asserts the unauthorized 50% seed and 1.85x–1.95x payout floor; test pass is not active-ZIP acceptance.
- A D1 Time Travel bookmark exists, but no production snapshot restore or Worker rollback rehearsal is verified. Restore workflow is manual-dispatch only; no run was triggered.
- PR #112 adds a read-only Owner secret-name preflight before production D1 migrations. Local focused tests 5/5 PASS; PR CI pending at capture.
- Full evidence: [Run 284](evidence/run284-live-worker-v89-d1-outcome-ui-ci-and-owner-preflight-20261218-0333wib.md).


## Run 284 post-merge CI — 2026-12-18 03:40 WIB
- PR #112 merged to main as `5702e7ca2e8552db7540ec57668956df495e8967`.
- Exact-head PR CI #50151731306: `npm run check` and `npm test` PASS, 374/374; production deploy SKIPPED.
- Main post-merge CI #50152270248 was IN_PROGRESS at capture. No production D1 migration or Worker deployment occurred.


## Run 284 final main CI result — 2026-12-18T03:41:17+07:00
- Main push CI #50152270248: SUCCESS; local D1 full migration history PASS; `npm run check` PASS; `npm test` 374/374 PASS; production deploy job SKIPPED.
- PR #112 exact-head CI #50151731306: SUCCESS, 374/374; deploy SKIPPED. PR #112 merged to main as `5702e7ca2e8552db7540ec57668956df495e8967`.
- This verifies code/test/release-preflight logic only. It does not verify a production snapshot restore or Worker rollback.


## Run 285 — restore and rollback path verification (2026-12-18T04:23:47+07:00)

- Main CI run [#50152270248](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50152270248) completed SUCCESS: full migration history on isolated local D1, `npm run check` PASS, `npm test` 374/374 PASS; production Worker deploy job SKIPPED.
- `.github/workflows/deploy.yml` has a manual `workflow_dispatch` production gate requiring explicit YES inputs for release, D1 migrations and Worker deployment; exact current audit branch HEAD with `GATE0_DECISION: GO`; backup/restore evidence PASS; Worker rollback evidence PASS; and a change reference. Owner secret-name preflight precedes production D1 migration.
- Active `.github/workflows/biner-gate0-production-restore.yml` is manual-dispatch only. It exports production D1 read-only to ephemeral runner storage, restores that export into isolated local D1, applies current-main migrations, checks SQLite integrity/foreign keys/schema/policy, runs source packing, `npm run check` and `npm test`, then deletes snapshot files. It does not restore production D1.
- The current workflow's restore verifier rejects the unapproved Global 50% seed, while current main migration 0029 inserts that seed. A production snapshot at migration 0028 followed by current-main migrations therefore reaches the known 50% seed and fails the verifier. The restore workflow was not dispatched; the GitHub connector available in this run supports GET/read operations but no workflow-dispatch action.
- Cloudflare D1 database metadata reports storage version `production`; a current Time Travel bookmark was returned. Cloudflare's official docs state Time Travel is automatic, with 7-day Free / 30-day Paid retention, and that restore overwrites the database. The account plan/retention tier is BELUM DIKETAHUI. No restore endpoint or D1 write was called.
- Worker deployment history confirms active v89 at 100% and previous v88 at 100%; v88 version metadata is still present. Cloudflare documents rollback as a new 100%-traffic deployment and notes Worker rollback does not revert D1 state. No Worker rollback was performed; compatibility and rollback rehearsal remain BELUM DIKETAHUI.


## Run 285 — audit PR CI completion (2026-12-18T04:24:00+07:00)

- Audit PR #60 head `66b5bdb12ac4a020cccce634ce959f74b5ea8a70` completed [Biner CI run #1676](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50162182329): SUCCESS.
- Validate job PASS: source packaging, dependencies, full D1 migration history on isolated local D1, source/regression validation. Existing Worker deployment job SKIPPED.
- Main remains at `5702e7ca2e8552db7540ec57668956df495e8967`; no audit documentation was merged to main and no production deploy was triggered.


## Run 286 QA / restore / rollback refresh — 2026-12-18T05:29:04.429+07:00
- Candidate PR #113: migration-0029/verifier correction; exact-head Biner CI #1679 queued. Local `npm run check`/`npm test` not run in this container because GitHub clone failed at DNS; exact-head CI is the validation path.
- Restore workflow `.github/workflows/biner-gate0-production-restore.yml` remains manual `workflow_dispatch`; it was not dispatched. It exports production D1 read-only, restores into local D1, applies migrations and runs the verifier.
- D1 Time Travel bookmark is present. No production restore was executed; Cloudflare documents Time Travel restore as an in-place overwrite that cancels in-flight queries.
- Worker v88 exists, but matching DB binding alone does not prove source/schema rollback compatibility. No Worker rollback was attempted.
- Production changes: none. Gate 0 remains NO-GO.


### Run 286 candidate CI follow-up — 2026-12-18T05:35:18.071+07:00
- PR #113 initial CI #1679 failed with two stale migration-0029 assumptions (missing old migration path and expected 50% migration seed). Candidate tests/UI were corrected; exact-head PR head is now `9c830e5bbfa95217648861bb2e6816b43ba6a2d3`.
- Latest Biner CI #1686 is in progress. Do not mark npm run check, npm test, or local D1 integration accepted until this exact head completes successfully.
- Source change is Admin-only in `src/ui.js`; no public/auth routes, deployment workflow, production Worker or D1 were changed.


## Historical production restore workflow blocker — 2026-12-18T05:36:40.864+07:00
- Reviewed actual dispatch runs #1 (14 Dec 2026) and #3/#4 (15 Dec 2026). They all failed at the pre-export guard `test -n "$CLOUDFLARE_API_TOKEN"`; the workflow log shows the effective environment variable empty. Fallback secret names `CF_API_TOKEN` and `CLOUDFLARE_TOKEN` did not populate it.
- The export, local restore, candidate migrations and verifier steps were skipped. No end-to-end production snapshot restore has completed.
- This is distinct from the Cloudflare Worker Owner secret inventory. GitHub Actions token values were not read or changed.
- Candidate PR #113 CI #1686 remains the safe isolated-local validation path; its exact-head result is pending.


### Run 286 exact-head validation — 2026-12-18T05:38:04.380+07:00
- PR #113 candidate head `9c830e5bbfa95217648861bb2e6816b43ba6a2d3`: Biner CI #1686 SUCCESS.
- Source pack PASS; full D1 migration history applied to isolated local D1 PASS; `npm run check` PASS; `npm test` PASS 376/376, 0 failures.
- Deployment job SKIPPED; production Worker and D1 unchanged. PR #113 remains draft/open/unmerged pending remaining Gate 0 work.


## Run 287 — exact-head CI and release-safety refresh — 2026-12-18T06:41:33+07:00

- PR #113 current head `59e3d77eff5c3512474f37d5a57f4fb6635e1ec4`: GitHub Actions run #50183500595 SUCCESS. Source pack PASS; dependency install PASS; full migration history on isolated local D1 PASS; `npm run check` PASS; `npm test` PASS 377/377, 0 failures; new initial-Global slider regression test #16 PASS. Production deployment job SKIPPED.
- Previous PR #113 head `9c830e5` also passed 376/376; it is superseded by the current 377/377 head.
- Cloudflare D1 current Time Travel bookmark retrieval succeeded read-only. Plan-specific retention remains BELUM DIKETAHUI; no production export/restore was run.
- Local synthetic SQLite test using migration 0028's settlement trigger: pre-v89 `payout_factor_bp` update BLOCKED (`KOIN_ROUND_SNAPSHOT_IMMUTABLE`); v89-style `win_profit_percent` / `total_multiplier_bp` update PASS. Exact v88 deployed source mapping remains unknown; rollback to v88 is not certified.
- GitHub restore workflow still lacks an effective Actions Cloudflare token; secret/environment inventory cannot be read through the connector. No production deploy, migration, backup export or restore was executed.


## Run 287 — Time Travel retention verification limitation — 2026-12-18T06:44:21+07:00

- Current D1 bookmark retrieval succeeded, but timestamp-specific bookmark lookups for 2026-12-10T00:00:00Z and 2026-11-28T00:00:00Z returned Cloudflare API HTTP 500, error code 7500 (internal error).
- Therefore the account's effective Time Travel retention window remains BELUM DIKETAHUI. No restore/export was attempted.
- Cloudflare's current documentation states 7-day retention for Workers Free and 30-day retention for Workers Paid, and marks restore as destructive in-place data loss after the selected bookmark. See [Wrangler D1 Time Travel commands](https://developers.cloudflare.com/workers/wrangler/commands/d1/) and [D1 restore API](https://developers.cloudflare.com/api/d1/time-travel/methods/restore/).



## Run 288 — exact-head CI, Worker mapping and backup lookup — 2026-12-18T07:28:24+07:00
- PR #113 head `59e3d77eff5c3512474f37d5a57f4fb6635e1ec4`: Actions #50183500595 SUCCESS; source pack, isolated local D1 migration history, `npm run check`, and `npm test` passed; 377/377 tests. Deploy job SKIPPED.
- GitHub Actions run #1210 on commit `ab8c9fb04bb72b0e9b34ad52682f1f2f52b4e0ec` deployed Worker v87 `ef5783cc-b298-446b-8ca7-211a37d29ec0`. Worker v88 was uploaded at 03:48:03Z after that run and has no `workers/commit_sha` annotation; exact v88 source mapping remains BELUM DIKETAHUI. Rollback to v88 is not certified.
- D1 current bookmark and 8-day timestamp lookup succeeded; 20-day timestamp lookup returned Cloudflare HTTP 500 / error 7500. Effective retention and restore rehearsal remain BELUM DIKETAHUI. No export/restore was attempted.
- Cloudflare docs: 7-day Time Travel retention on Workers Free, 30-day on Workers Paid; restore overwrites the database in place. See [Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/) and [restore API](https://developers.cloudflare.com/api/d1/time-travel/methods/restore/).
- Detailed evidence: [Run 288](evidence/run288-pr113-ci-v88-deployment-live-d1-20261218-0728wib.md).


## Run 289 — Worker source lineage, CI, Time Travel and release guard — 2026-12-18T08:34:14+07:00
- Worker v89 at 100% traffic is now exactly source-mapped: all 9 source-map modules match GitHub commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; v88 remains unmapped. Current Worker source does not match current main HEAD.
- Main commit `5702e7ca2e8552db7540ec57668956df495e8967`, Actions #1670 SUCCESS; validation job passed, deploy job SKIPPED.
- PR #102 Owner candidate: Actions #1484 SUCCESS, deploy SKIPPED; PR remains open/unmerged and no review was submitted. PR #113 migration 0029 correction: Actions #1694 SUCCESS, PR remains Draft/open, deploy SKIPPED. PR #81 engine candidate: Actions #1152 SUCCESS but branch is 38 commits behind current main and cannot be treated as current-main evidence.
- D1 Time Travel: current bookmark and ~7-day bookmark available; ~30-day lookup returned HTTP 500/error 7500. Effective plan retention is BELUM DIKETAHUI. Official docs state 7 days on Workers Free and 30 days on Workers Paid; restore overwrites database contents. No export/restore was attempted because the export API documents possible query unavailability while an export runs.
- No production Worker deployment, D1 migration/write, export/restore, user provisioning, secret change or rollback occurred. See [Run 289 evidence](evidence/run289-live-worker-v89-source-owner-secrets-d1-timetravel-20261218-0834wib.md).


## Run 289 — exact-head CI and live public smoke — 2026-12-18
- Audit branch commit `22431180d5b83b69954612cc566dcd5c4658d1ad` Actions run #1719 completed SUCCESS. `validate`, full local D1 migration history, source pack and regression tests passed; `Deploy existing BINER Worker` was SKIPPED.
- Cloudflare Browser Rendering GET smoke: 19 routes; 16 HTTP 200, 2 HTTP 404, 1 HTTP 410. `/api/health` and `/api/config` report `KOIN_PREVIEW` and `realExecution=false`; market snapshot stale flag false. No credentials or state-changing requests were used.
- Five fresh 1440×900 full-page desktop screenshots are stored under `docs/gate0/evidence/public/run289-live/`; manifest includes SHA-256 and byte size. Pixel-diff/SSIM and isolated login DOM recheck remain pending.
- No production deployment or D1 mutation occurred.


## Run 289 — CI and live route evidence — 2026-12-18
- Audit commit `22431180d5b83b69954612cc566dcd5c4658d1ad` Actions #1719 completed SUCCESS; validation, source pack, local D1 migration history and regression tests passed; production Worker deploy job SKIPPED.
- Screenshot/route-smoke commit `0a734d1b2c324be773d218fe6315b5478ae09771` Actions #1720 was IN_PROGRESS at the last checkpoint. No production deployment was started.
- Browser Rendering GET smoke covered 19 routes; auth forms were separately rechecked with visible password selectors; 5 fresh desktop screenshots and SHA-256 manifest were uploaded to the audit branch.
- Production D1 trigger inspection confirms atomic reserve/settlement and immutable/idempotent ledger behavior for current PROBABILITY path. Production schema remains incompatible with BATCH_QUOTA and 89–95% payout.
- No production Worker, D1, balances, ledger, rounds, settlement, users or secrets were changed.


## Run 289 CI completion update — 2026-12-18T08:48+07:00
- Audit screenshot/route-smoke commit `0a734d1b2c324be773d218fe6315b5478ae09771` Actions #1720 completed SUCCESS. Steps: runtime-change detection, source packing, dependency install, full migration history on isolated local D1, source/regression tests all SUCCESS.
- Production Worker deploy job was SKIPPED. This was an audit-only evidence change.


## Run 290 PR #114 validation result — 2026-12-18

- Exact-head Actions run 50210292224 for draft PR #114 completed SUCCESS. Steps: source pack, dependency install, full local D1 migration history, `npm run check`, `npm test`; output **378/378 passed, 0 failed, 0 skipped**. Deploy existing Worker was SKIPPED.
- The targeted synthetic Owner preflight suite passed 9/9 locally. PR remains draft/unmerged; no production secret, Owner account, D1 row or Worker version changed.


## Run 291 — PR #114 and production release guard — 2026-12-18T10:34:11+07:00

- PR #114 head `49c4b9654a61015cd03fff2752464bb2c3152358` remains Draft/open/unmerged; no reviews are submitted.
- GitHub Actions run `50210292224` completed SUCCESS: source pack, dependency install, full local D1 migration history, `npm run check`, and `npm test`; 378 passed, 0 failed, 0 skipped. Targeted Owner preflight suite passed 9/9. Worker deploy job SKIPPED.
- Current `.github/workflows/deploy.yml` deploys only through manual `workflow_dispatch` with explicit YES for release authorization, D1 migration, and Worker deploy, plus exact audit-branch GO and backup/rollback evidence. Push/PR validation does not deploy.
- Owner secret-name lookup remains NO-GO: only Admin/Google secret names exist; no Owner mode is configured. No secret values were read.
- No production deployment, D1 migration, D1 write, provisioning, export, restore, or rollback was run. See [Run 291 evidence](evidence/run291-authority-pr114-worker-d1-conformance-20261218-1034wib.md).


## Run 291 — Time Travel and v88 rollback metadata refresh — 2026-12-18T10:36+07:00

- Current D1 Time Travel bookmark lookup succeeded; nearest bookmark at ~7 days succeeded; ~30-day lookup returned HTTP 500 / Cloudflare error 7500. The account plan/effective retention remains BELUM DIKETAHUI. No restore was attempted.
- Cloudflare D1 docs (last updated 2026-12-08) specify 7-day retention on Workers Free and 30-day on Workers Paid; restore overwrites the database in place: [official Time Travel docs](https://developers.cloudflare.com/d1/reference/time-travel/).
- Worker v88 metadata confirms the same D1 UUID, compatibility date and Admin/Google secret names as v89; Owner bindings absent. Exact v88 source commit remains BELUM DIKETAHUI.
- Cloudflare Workers rollback docs (last updated 2026-11-19) state rollback creates a new Worker deployment but leaves connected D1 unchanged; old code can fail against changed schema: [official rollback docs](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/).
- Production restore, export and rollback rehearsal were not run. No production Worker/D1 state changed. See [Run 291 evidence](evidence/run291-authority-pr114-worker-d1-conformance-20261218-1034wib.md).

## Run 292 — exact-head local D1 and rollback evidence — 2026-12-18T11:31+07:00

- Draft PR #104 was rebased to current main `5702e7ca2e8552db7540ec57668956df495e8967`; exact head `9e45984b69948d2a1c1b106889eaf607f80bdd1d`.
- GitHub Actions #1733 (`50224824863`) completed SUCCESS. `npm run source:pack`, dependency installation, full `npm run db:local` migration history, `npm run check`, and `npm test` passed. Test summary: 375 passed, 0 failed, 0 skipped. Worker deploy job SKIPPED.
- Current Worker v89 and previous v88 versions are both present. v88 shares the current D1 binding and Admin/Google secret names; its source commit is still unknown. The current secret-name list has no Owner secret names. No rollback was run.
- D1 current and ~7-day bookmark lookups passed; ~30-day lookup returned HTTP 500 / code 7500. Account plan/retention remains BELUM DIKETAHUI. No restore/export/rehearsal was run.
- Official Cloudflare docs (2026-12-08) specify 7-day Free / 30-day Paid retention and destructive in-place D1 restore: https://developers.cloudflare.com/d1/reference/time-travel/. Worker rollback docs (2026-11-19) state rollback leaves connected D1 unchanged: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/.
- No production deployment, migration, D1 write, provisioning, export, restore, or rollback occurred. See [Run 292 evidence](evidence/run292-local-d1-contract-and-v88-restore-refresh-20261218-1131wib.md).
## Run 293 — release preflight and rollback baseline (2026-12-18T12:31:22+07:00)

- PR #114 mode-aware Owner secret preflight merged to main as `f4dd425da17290e15822a8aac1d9f18f1018cbde`. Exact-head run #1725 passed 378/378; full local migration history, source pack, `npm run check`, and `npm test` passed; production deploy skipped.
- Main push CI #1736 (`50232627422`) was in progress at capture after the local migration step; no deployment is associated with this push event.
- Live Worker v89 remains 100% traffic. v88 is still available but was uploaded before migration 0028; source lineage and D1 compatibility are BELUM DIKETAHUI. No rollback was attempted.
- D1 current and ~7-day Time Travel bookmarks are available; ~30-day bookmark lookup failed with HTTP 500/code 7500. Effective plan/retention remains BELUM DIKETAHUI. No production export, restore or rehearsal was run. Cloudflare docs warn that D1 restore overwrites the database in place and Worker rollback leaves D1 unchanged: [Time Travel](https://developers.cloudflare.com/d1/reference/time-travel/), [Worker rollback](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/).
- No production D1 writes/migrations, Worker deployment, secret change, user provisioning, or restore/rollback occurred.


## Run 293 post-merge CI closure — 2026-12-18T12:34+07:00

- Main Actions #1736 (`50232627422`) completed SUCCESS: source pack, full isolated local D1 migration history, `npm run check`, and `npm test` all passed; 378/378 tests, 0 failures, 0 skips. Production Worker deploy job SKIPPED.
- Cloudflare Browser Rendering root request returned HTTP 200; the next request was HTTP 429/code 2001 from the Browser Rendering API. No origin failure inferred. Last complete route smoke remains Run 289.
- No production D1 migration/write, Worker deployment, Owner provisioning, secret change, export, restore or rollback occurred.



## Run 294 — local rollback regression and restore workflow blocker — 2026-12-18T13:37:46+07:00

- Draft PR #115 adds an in-memory SQLite migration regression for v88/v89 settlement compatibility. Exact-head Actions #1739 passed 379/379 (0 failed, 0 skipped); full local D1 migration history, source pack, `npm run check`, and `npm test` passed. Production Worker deploy job SKIPPED. No actual rollback was run.
- v88 is strongly correlated with successful main deploy workflow run #1210 at SHA `ab8c9fb...`; Cloudflare version metadata does not expose a source SHA. v88's `payout_factor_bp` settlement update is incompatible with post-0028 D1; the test reproduces the immutable-snapshot trigger failure.
- Current main restore workflow performs production read-only export and local-only restore/migrations. Historical run #4 failed before export because the old candidate branch supplied an empty `CLOUDFLARE_API_TOKEN`; current main workflow supports three secret-name fallbacks, but configured GitHub Actions secret availability remains BELUM DIKETAHUI.
- Current main migration 0029 inserts an unspecified 50% Global policy when an active Admin exists. Production has one active Admin; current verifier rejects the same seed. Draft PR #113 must be updated/rebased and validated before the local restore rehearsal can pass.
- Current and 7-, 8-, 9-day Time Travel bookmark requests succeeded. 10-day/30-day target timestamps precede database creation; these failures do not establish retention plan. Observed 9-day bookmark is consistent with Paid 30-day retention, but account plan remains not directly verified.
- Cloudflare official docs (last updated 2026-12-08) specify 7-day Free / 30-day Paid retention and warn that Time Travel restore overwrites D1 in place. No restore/export/rollback was performed in this run.
- See [Run 294](evidence/run294-live-owner-d1-rollback-public-20261218-1337wib.md).


## Run 294 follow-up — Global seed correction merged (2026-12-18T13:41:21+07:00)

- PR #113 was marked ready and squash-merged to main as `cb9bb6a35f6f1a5bbb003f0728159de9cd170ae0`.
- The merge removes the unspecified `global-winrate-default-50-20261215` seed, preserves migration slot 0029 as `SELECT 1`, and changes Admin Winrate UI to show `Belum dikonfigurasi` until an authorized Admin explicitly creates Global policy. It also adds local D1 regression coverage with an active synthetic Admin.
- The PR diff touched only the Admin Winrate section of shared `src/ui.js`, migration 0029 and related tests; no public/auth route or component was changed. PR exact-head Actions #1694 passed 377/377 (0 failed/skipped); production deploy was SKIPPED.
- Main push Actions #1744 (`50241883548`) was queued/in progress at this capture. The deploy workflow only runs production deployment on explicit `workflow_dispatch` with Gate 0 GO, backup/restore evidence and rollback acceptance; this merge did not deploy.
- Production D1 remains at migration 0028; migration 0029 was not applied. No production Worker, D1, balance, ledger, round, settlement, user, session or secret changed.
- PR #115 rollback regression was updated to use the new no-op migration filename at head `40e8ff1e195132a7317078e3e6db3060bd495fe7`; exact-head Actions #1745 was in progress at capture.
- The 50% seed mismatch is closed in main source, but restore rehearsal remains unverified because the GitHub Actions Cloudflare token secret availability is BELUM DIKETAHUI and the current restore workflow has not been dispatched. BATCH_QUOTA/payout, Owner custody, v88 rollback, market/public/Member acceptance remain critical blockers.


## Run 294 CI follow-up — main validation PASS (2026-12-18T13:43:57+07:00)

- Main merge commit `cb9bb6a35f6f1a5bbb003f0728159de9cd170ae0` completed Actions #1744 / run `50241883548`: SUCCESS. `npm run source:pack`, full local D1 migration history, `npm run check`, and `npm test` passed; test summary 381/381, 0 failed, 0 skipped.
- Run #1744 had only the `validate` job. No production deployment job was created or run.
- Production remains Worker v89 / 100% traffic and D1 migration 0028; read-only post-merge SELECT confirms active Owner 0, `owner_guard` 0, legacy wallets 18, Koin accounts/ledger/rounds/policies/batches 0, `rows_written=0`, `changed_db=false`.
- PR #115 head `40e8ff1e195132a7317078e3e6db3060bd495fe7` is still running its exact-head validation after adapting the rollback test to the no-op 0029 migration. Do not merge it until this run finishes successfully.
- Gate 0 remains NO-GO: Owner custody/configuration, BATCH_QUOTA, payout range, rollback safety, restore rehearsal, market freshness and public/Member acceptance remain unresolved.


## Run 294 final follow-up — rollback regression merged and main CI PASS (2026-12-18T13:47:50+07:00)

- PR #115 was squash-merged as main commit `f340abe74cdae8fe4284860327f52dbe3d03f382` at `2026-12-18T06:44:39Z`. The in-memory v88/post-0028 rollback compatibility regression is now permanently in `tests/gate0-worker-v88-rollback-compat.test.mjs`.
- Main Actions #1751 / run `50242431769`: SUCCESS, 382/382 tests, 0 failed, 0 skipped. Source pack and `npm run check && npm test` passed. `Deploy existing BINER Worker` was SKIPPED.
- Current main contains both Gate 0 fixes: PR #113 no-seed Global policy migration/Admin UI correction (`cb9bb6a...`) and PR #115 rollback regression (`f340abe...`). No public/auth source was changed by either PR; PR #113 touched only Admin Winrate UI, migration 0029 and tests; PR #115 added a test file.
- Post-merge production recheck: Worker v89 remains 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; D1 remains at 28 migrations through `0028_winrate_multiplier_contract.sql`, active Owner 0, `owner_guard` 0, legacy wallets 18, Koin accounts/ledger/rounds/policies/batches 0. D1 SELECT metadata: `rows_written=0`, `changed_db=false`.
- The no-seed correction is source-merged but migration 0029 is not applied to production. The restore workflow is still not executed: GitHub Actions token availability is BELUM DIKETAHUI and the connected GitHub tools expose no workflow-dispatch action. No production export/restore/rollback occurred.
- Gate 0 remains NO-GO due Owner custody/configuration, BATCH_QUOTA and payout 85–95 vs 89–95 mismatch, unsupported stake bounds, market symbol/timeframe mismatch and missing source timestamps, restore rehearsal, remaining profile/external-consumer/public/Member acceptance.


## Run 295 — CI, deployment and restore capability refresh (2026-12-18T14:27:08+07:00)

- Current main `f340abe74cdae8fe4284860327f52dbe3d03f382`; Actions #1751 / run `50242431769` validation job succeeded. Job log explicitly shows `npm run source:pack`, `npm run check && npm test`, profile A/B tests 381 and 382 passed, 382/382 total, 0 failed, 0 skipped. Deploy job was SKIPPED.
- Cloudflare active Worker remains version 89 / 100% deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; D1 version is `production`, 24 tables, 28 applied migrations through 0028.
- Current D1 Time Travel bookmark endpoint is available. Official Cloudflare documentation last updated 2026-12-08 states retention is 7 days on Workers Free and 30 days on Workers Paid, and restore overwrites the database in place. Account plan is BELUM DIKETAHUI. No restore was run.
- Main workflow `.github/workflows/biner-gate0-production-restore.yml` uses `workflow_dispatch`; it exports production read-only and restores only into isolated local D1, then verifies and runs checks. The connected GitHub tools expose GET workflow access but no dispatch action; workflow dispatch and repository Cloudflare Actions secret availability remain BELUM DIKETAHUI.
- Main branch API reports `protected=false`; required status checks are disabled. No repository settings were changed.
- Local clone attempt failed due DNS resolution of `github.com`; local test execution was unavailable. GitHub Actions exact-main validation is the test evidence.
- Evidence: [Run 295](evidence/run295-profile-ab-d1-worker-live-20261218-1427wib.md).


## Run 296 — Owner release preflight regression candidate (2026-12-18T15:28:34+07:00)

- Main Actions #1751 remains PASS: 382/382, 0 failed/skipped; npm run check and npm test passed; Worker deployment SKIPPED.
- Candidate branch fix/gate0-owner-preflight-state-20261218 contains three files only: release preflight script, its regression tests, and the preflight step label in .github/workflows/deploy.yml. It does not change runtime source or production configuration.
- Local candidate checks: node --check scripts/check-owner-secrets.mjs PASS; focused Node suite 14/14 PASS. Tests cover initialized Owner + bootstrap-only rejection, direct credential recovery, partial credentials, secret_text binding type, disabled/inconsistent singleton, secret-value non-access, read-only D1 metadata and API failure handling.
- Exact-head GitHub Actions remains pending because PR creation was blocked by linked-account permissions. Main #1751 does not validate this candidate branch.
- The candidate's D1 query is a single SELECT and explicitly requires changed_db=false and rows_written=0; production evidence for this run reports zero writes and no DB change.
- No production D1 migration, Worker deployment, secret mutation, account provisioning, export, restore or rollback occurred. Release remains NO-GO.
- Evidence: [Run 296](evidence/run296-owner-preflight-state-d1-live-20261218-1528wib.md).


## Run 297 — fresh production Time Travel bookmark (2026-12-18T15:43+07:00)

- Read-only Cloudflare D1 endpoint `GET /accounts/{account_id}/d1/database/{database_id}/time_travel/bookmark` returned current bookmark `0000038b-00000000-00005145-68fcff3610a365dba7d85306005f6125` for existing `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare D1 documentation last updated 2026-12-08 states Time Travel retention is 7 days on Workers Free and 30 days on Workers Paid; restore overwrites the database in place and cancels in-flight queries. The account plan is BELUM DIKETAHUI, so the applicable retention window is not yet established.
- Existing main workflow `.github/workflows/biner-gate0-production-restore.yml` remains a manual `workflow_dispatch` workflow that exports production read-only and restores into isolated local D1. It was not dispatched; connected GitHub tool access still has no workflow-dispatch action, and the workflow's Cloudflare Actions secret availability is BELUM DIKETAHUI.
- No restore, export, rollback, production write, schema change or deployment was performed. The bookmark is evidence of a current recovery point only, not proof that the restore workflow has passed.



## Run 298 — exact-head Owner preflight CI checkpoint (2026-12-18T16:31:30+07:00)

- Draft PR #116: `fix/gate0-owner-preflight-state-20261218`, exact head `c1c605528f48b5ba829db882d0c9abc00dd67fa5`, base main `f340abe74cdae8fe4284860327f52dbe3d03f382`.
- GitHub Actions run `50267728964` (event `pull_request`) has a single `validate` job. Completed successfully: checkout, Node 22 setup, runtime-path detection, `npm run source:pack`, dependency installation, and `npm run db:local` applying the full migration history to an isolated local D1.
- `npm run check && npm test` is still running at the latest poll. No final CI conclusion is claimed.
- The PR event does not run `deploy-production`; the deployment job remains gated to an explicitly approved `workflow_dispatch` on main. No production Worker/D1 operation occurred.
- This validates the candidate branch's source pack and local migration chain only. Owner preflight acceptance remains pending the final test step, PR review, and production Owner custody/configuration.


## Run 298 final — Owner preflight CI PASS (2026-12-18T16:31:30+07:00)

- PR #116 exact-head validation run `50267728964` completed **SUCCESS** at 2026-12-18T09:38:47Z.
- Commands passed: `npm run source:pack`; `npm install --no-audit --no-fund`; `npm run db:local` applying the full current-main migration chain through `0030_koin_canonical_market_reference_symbols.sql`; `npm run check`; `npm test`.
- Test summary: 387 tests, 387 passed, 0 failed, 0 skipped. Owner-specific focused local suite was 14/14 in Run296; this PR CI adds the merged regression coverage.
- Pull-request event deploy job: SKIPPED. PR #116 was squash-merged as main commit `8fe10af01a2cf474e9282e6656b91998ffee7e64`. Main push validation run `50268281992` was queued at latest poll; no production deployment is authorized or initiated.
- Production D1 remains at 28 applied migrations through 0028; migrations 0029 and 0030 are pending. The local migration run did not touch production D1.



## Run 298 main push validation in progress (2026-12-18T16:39:38+07:00)

- Main HEAD `8fe10af01a2cf474e9282e6656b91998ffee7e64`; Actions run `50268281992` (push) is IN_PROGRESS.
- `source:pack`, dependency installation, and the complete local D1 migration chain through 0030 have passed. `npm run check && npm test` is still running.
- No production deploy job is eligible for this push event. Production Worker v89 and D1 migration 0028 remain unchanged.


## Run 299 — main CI completion and Owner preflight regression (2026-12-18T17:30:25+07:00)

- Main Actions #1770 / run `50268281992`: **SUCCESS**. The `validate` job passed source packing, dependency installation, full local D1 migration chain through 0030, `npm run check`, and `npm test`. The production deploy job was **SKIPPED**.
- PR #116 exact-head CI run `50267728964` remains PASS at 387/387 tests, but its review thread at `scripts/check-owner-secrets.mjs:154` is unresolved P1.
- PR #117 added the D1 Query API regression fix and tests; exact-head run `50276955947` completed SUCCESS, Codex review had no findings, and the PR merged as `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`.
- Production D1 remains at 28 applied migrations through 0028. Migrations 0029 and 0030 were applied only to isolated local D1 during CI.
- Production Worker v89 and D1 remained unchanged; no release workflow dispatch, migration, export, restore or rollback was executed.
- Gate 0 remains NO-GO.


## Run 299 final — PR #117 exact-head CI and merge (2026-12-18T17:30:25+07:00)

- PR #117 exact-head Actions run `50276955947` completed SUCCESS. The validate job passed source packing, dependency install, full isolated local D1 migrations through 0030, `npm run check`, and `npm test`. Deploy job SKIPPED. Codex code review found no findings.
- PR #117 merged as main commit `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`. PR #116 P1 review thread resolved after the fix landed.
- Main push validation run `50277591559` completed SUCCESS; production Worker deploy job SKIPPED.
- Active Cloudflare deployment remains Worker v89 at 100%; production D1 remains at 28 migrations through 0028. No production deployment, D1 mutation, or restore was executed.


## Run 299 follow-up — public screenshot capture limitation (2026-12-18T17:30:25+07:00)

- Cloudflare Browser Rendering screenshot request for matching legal desktop baseline returned HTTP 429 (Ray ID `a6bd8b493c18cef1-SJC`) with a 48,029-second wait request. No retry was made. Existing current Run289 screenshots are truncated relative to their manifest byte sizes; legal visual regression remains PARTIAL/BLOCKED.
- No production deployment, public source change, or database write occurred.


## Run 299 final main push CI (2026-12-18T17:30:25+07:00)

- Main push run `50277591559` completed SUCCESS. Validate job passed source packing, install, full isolated local D1 migration history through 0030, `npm run check`, and `npm test`. Deploy job SKIPPED.
- PR #117 exact-head CI `50276955947` SUCCESS, Codex review no findings, merged. PR #116 P1 thread resolved.
- Production Worker remains v89/100% traffic; no production deployment or D1 migration occurred.


## Run 299 follow-up — test suite coverage vs active ZIP contract (2026-12-18T17:30:25+07:00)

- Current-main focused test counts: Member UI 28; Koin A/B isolation 3; D1 integration 2; Koin engine 19. Main CI and PR #117 CI passed these tests.
- Passing tests do not establish v1.1 product acceptance because current assertions still enforce superseded behavior: Member bottom navigation Home→Arena→Log→Profil; max stake 100,000; total multiplier 1.85x–1.95x; and BATCH_QUOTA retired/PROBABILITY-only. Active ZIP requires Beranda→Log→Arena→Profil, max 50,000, profit factor 0.89–0.95, and both PROBABILITY/BATCH_QUOTA.
- The test suite has no distinct assertion for State 18 ledger detail or State 19 notification detail; the current UI has no dedicated views for those states. Exact 14-state acceptance is therefore incomplete despite green CI.
- Evidence: `evidence/run299-member-ui-api-route-map-20261218.md`.


## Run 299 follow-up — D1 backup/recovery capability (2026-12-18T17:30:25+07:00)

- Read-only Cloudflare D1 Time Travel bookmark GET succeeded for production `biner-db`: `0000038b-00000000-00005145-68fcff3610a365dba7d85306005f6125`.
- API spec exposes D1 SQL export/import and Time Travel restore endpoints. No export/import/restore operation was invoked.
- Existing `biner-gate0-final-staging-20261215` and `biner-gate0-staging-20261215` D1 resources exist but are empty and unbound to the current Worker. They were not used.
- Backup/recovery capability is PARTIAL: bookmark and endpoint availability are evidenced; non-production restore rehearsal and export integrity verification remain open. Production restore was not attempted.
- Evidence: `evidence/run299-d1-time-travel-and-staging-inventory-20261218.md`.


## Run 299 follow-up — Owner bootstrap integration coverage (2026-12-18T17:30:25+07:00)

- The CI-gated `owner-bootstrap-wrangler-d1.integration.test.mjs` executes under `CI=true`, uses a temporary workspace and local D1, and covers failed bootstrap batch rollback, successful singleton claim, recovery, second-claim rejection, rogue Owner guard rejection, cross-origin protection, Member A/B notification ownership and profile tampering. Main push run `50277591559` and PR #117 run `50276955947` passed.
- Current production zero-Owner bootstrap mode requires only `BINER_BOOTSTRAP_KEY`; paired `OWNER_USERNAME`/`OWNER_PASSWORD` are for direct login/recovery after an Owner exists. The bootstrap key is currently absent. No production Owner bootstrap was attempted.
- Auth/account-isolation QA coverage is PASS for the tested paths; production Owner readiness remains NO-GO. Evidence: `evidence/run299-owner-bootstrap-isolation-qa-20261218.md`.


## Run 299 follow-up — existing restore workflow reviewed (2026-12-18T17:30:25+07:00)

- Existing `.github/workflows/biner-gate0-production-restore.yml` is a manual-only workflow that exports production D1 read-only, restores only into isolated local D1, applies current migrations locally, runs SQLite integrity/foreign-key checks, required table/migration/canonical symbol checks, `npm run check`, and `npm test`, then deletes ephemeral SQL files. It does not write to production or deploy.
- Workflow was not dispatched because the connected GitHub action set has no workflow_dispatch write action. GitHub repository Cloudflare token secret presence is BELUM DIKETAHUI. Time Travel bookmark exists; actual restore verification remains PARTIAL until workflow reports PASS.
- Evidence: `evidence/run299-restore-workflow-ready-not-dispatched-20261218.md`.


## Run 299 final — exact main CI log and restore workflow history (2026-12-18T17:30:25+07:00)

- Main push run `50277591559`, validate job `155075338736`: 389/389 tests PASS, 0 failed, 0 skipped; full 30-migration chain applied to isolated local D1 before `npm run check && npm test`. Worker deploy job `155077127563` SKIPPED.
- Logs explicitly show Owner bootstrap/recovery, Owner control login, D1 metadata regression cases, and local-only snapshot-restore verifier tests passed. These tests do not mean the production snapshot restore workflow itself ran.
- No production snapshot restore workflow run appears in the latest 100 Actions runs. The manual-only workflow could not be dispatched from the available GitHub connector; restore verification remains PARTIAL.
- Evidence: `evidence/run299-main-ci-389-tests-and-restore-history-20261218.md`.


## Run 299 follow-up — historical restore PR did not execute restore workflow (2026-12-18T17:30:25+07:00)

- PR #101 merged the manual production snapshot restore workflow on 2026-12-15. Its post-merge run #1292 (`49474365660`) was only the Biner CI `validate` job; Worker deploy was skipped. The separate restore workflow was not dispatched. Earlier PR #100/PR #101 checks prove the test contract, not an actual production export/local restore.
- Backup/restore remains PARTIAL until the manual workflow runs and emits PASS evidence. Evidence: `evidence/run299-restore-workflow-ready-not-dispatched-20261218.md`.


## Run 299 follow-up — Worker deployment provenance (2026-12-18T17:30:25+07:00)

- Active Worker v89 metadata identifies source `wrangler` and `version_upload`, but contains no Git commit SHA/build run ID. Deployment v89 is not traceable to an immutable repository commit from current metadata.
- GitHub run `49463356231` around the upload time ran validate only; no deploy job. Current release-gated deploy workflow was merged later in PR #101.
- Exact Worker source-to-commit provenance remains BELUM DIKETAHUI; no Worker redeploy performed. Evidence: `evidence/run299-worker-v89-provenance-20261218.md`.


## Run 300 — exact main CI and deployment provenance refresh (2026-12-18T17:58:31+07:00)

- Main push run 50277591559 / run #1779 completed SUCCESS. Validate job 155075338736 completed local D1 migrations through 0030, npm run check, and npm test: 389 passed, 0 failed, 0 skipped. Worker deploy job 155077127563 was SKIPPED.
- Worker v89 remains active at 100%; version metadata identifies Wrangler upload but has no commit SHA/build-run annotation. GET content/v2 was attempted read-only but exceeded the connector's 32 MiB serialized response limit (44,053,627 bytes); exact deployed source commit remains BELUM DIKETAHUI.
- Existing production snapshot restore workflow remains workflow_dispatch-only and was not run. No production export, restore, migration or deployment occurred. Public legal visual comparison remains PARTIAL. Evidence: evidence/run300-live-d1-worker-source-recheck-20261218-1758wib.md.


## Run 300 follow-up — Worker provenance and schema export (2026-12-18T17:58:31+07:00)

- Worker v89 provenance is established by existing deployed source-map evidence: 9/9 embedded source modules match commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f. GitHub compare shows current main is 30 commits ahead and 0 behind. The v89 source commit is known; current-main/production parity remains incomplete.
- A read-only D1 schema-only export (compatibility=d1, no_data=true) completed successfully at the existing Time Travel bookmark. Its signed R2 URL could not be opened by web or downloaded by the container, so no local SQL restore/integrity/FK verification is claimed. No D1 import/restore was called.
- Restore workflow remains PARTIAL; workflow_dispatch cannot be initiated with the connected GitHub tool surface. Evidence: evidence/run300-worker-provenance-and-schema-export-followup-20261218.md.


## Run 300 — Admin Winrate acceptance versus green test suite (2026-12-18T17:58:31+07:00)

- Current CI's 389/389 pass includes tests/admin-winrate-slider.test.mjs (six slider tests), tests/koin-admin-ui.test.mjs (three UI tests) and tests/koin-engine.test.mjs. The engine test explicitly asserts at line 275 that BATCH_QUOTA is retired; the UI test asserts 1.85x–1.95x total payout.
- Therefore CI is green against a stale/contradictory product contract, not the active ZIP's BATCH_QUOTA and 0.89–0.95 profit factor. No three-artboard acceptance suite exists in the inspected tests. Gate 0 remains NO-GO.
- Evidence: evidence/run300-admin-winrate-3-screen-acceptance-20261218.md.


## Run 300 — Member 14-state test coverage audit (2026-12-18T17:58:31+07:00)

- Existing member-koin-ui.test.mjs has tests for drawer, symbol selection, preview/confirmation, profile, log, Top Up, notifications inbox, logout and result gating. It does not cover a dedicated processing screen, active-round countdown/reconnect state, Koin ledger detail, notification detail, or each of the four empty-state variants.
- Current source-level acceptance matrix: 6 PASS, 6 PARTIAL, 2 MISSING. Missing state18 ledger detail and state19 notification detail; partial states13/14/15/16/17/22. Existing green CI does not close these mockup acceptance gaps.
- Evidence: evidence/run300-member-14-state-acceptance-20261218.md.


## Run 300 — round recovery and settlement test coverage (2026-12-18T17:58:31+07:00)

- koin-engine-d1.integration.test.mjs covers idempotency replay, changed-payload rejection, cross-account ownership, reserve, transient settlement write failure, concurrent single settlement, repeat-settle no-op, ledger reconciliation and immutability using isolated SQLite/D1 fixtures.
- koin-scheduled-recovery.test.mjs is a static assertion that the minute cron calls settleDueRounds; it does not simulate restart/disconnect/timeout or persisted technical reconciliation states. member-koin-ui.test.mjs checks same-session idempotency-key reuse but not sessionStorage loss/new device.
- Round recovery acceptance remains PARTIAL. Evidence: evidence/run300-round-recovery-settlement-audit-20261218.md.


## Run 300 — Owner preflight and production release gate revalidation (2026-12-18T17:58:31+07:00)

- deploy.yml is workflow_dispatch-only and requires explicit YES for release authorization, D1 migration and Worker deployment. It verifies the audit branch HEAD, Gate 0 GO, backup/restore evidence and rollback evidence before running Owner preflight. Owner preflight precedes production migration/deploy; missing Cloudflare token skips both operations.
- Current production Owner secrets and singleton are absent, so the preflight would fail closed with OWNER_AUTH_MODE_NOT_CONFIGURED. No production migration/deploy was attempted.
- Evidence: evidence/run300-owner-bootstrap-production-readiness-20261218.md.


## Run 301 — current-main CI versus deployed Worker release state (2026-12-18T18:42:47.187+07:00)

- Current main `3999a6df6d46c9ea416d26fcd1eb48c75354ba73` has GitHub Actions Biner CI run `50277591559` / run 1779: `validate` **SUCCESS**; `Deploy existing BINER Worker` **SKIPPED**.
- Production remains Worker v89 / 100% traffic at deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; deployed source modules 9/9 match commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. Main is 30 commits ahead of the deployed source.
- The v89/current-main route and Member UI deltas are recorded in `docs/gate0/evidence/run301-api-external-consumer-compatibility-20261218.md`. CI success validates current main, not production deployment or full active-ZIP acceptance.
- No deployment, D1 migration, backup/restore, rollback, Owner provisioning, secret mutation, or public/auth change occurred in this run.


## Run 302 — route QA and release verification (2026-12-18T19:25:30+07:00)

- Main CI run #1779 (`50277591559`) on `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`: SUCCESS; deployment job SKIPPED.
- Audit PR #60 run #1830 (`50288210612`) on `c8d005dd481392517d0f8a1cb5594c7dc50844bd`: SUCCESS. This run adds documentation/evidence only; no source or test files changed.
- Live public/auth HTTP smoke could not be completed: direct web open inaccessible; Cloudflare Browser Rendering rate-limited at HTTP 429 with 41,491-second cooldown. No retry sent.
- Production Worker v89 remains 100% traffic; D1 remains at 28 migrations. No deploy, migration, backup/restore, rollback, or user-data operation occurred.
- Evidence: `evidence/run302-api-route-compatibility-20261218.md`.


### Run 302 exact-head CI clarification

- Audit PR #60 latest observed CI #1830 succeeded on prior head `c8d005dd481392517d0f8a1cb5594c7dc50844bd`. Documentation commits advanced the branch to `f3b01d0fd4bd0cf27dbbcac2787ece1d521f525d`; no exact-head workflow run was reported by the Actions API at verification time. Exact-head CI is **BELUM DIKETAHUI / pending**.
- Main CI #1779 remains SUCCESS on `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`; deployment skipped.


## Run 302 — API transport and retry QA coverage (2026-12-18T19:32:00+07:00)

- Source audit found no dedicated tests for OPTIONS/CORS/405/Retry-After/rate-limit threshold. `tests/auth-runtime.test.mjs` covers role-separated sessions; `tests/koin-engine.test.mjs` covers decimal parsing, old 1.85x–1.95x multiplier, idempotency, ownership, and concurrent due-round settlement; `tests/idempotency-batch-failure.test.mjs` only covers retired legacy routes returning 410.
- Client `api()` does not retry or process Retry-After. No test currently pins that behavior.
- Deployed v89 lacks current-main same-origin mutation guard and dual-key rate limiting. No source/test change was made in this run.
- Evidence: `evidence/run302-api-error-retry-20261218.md`.

## Run 303 — package, production identity and API transport candidate (2026-12-18T20:31:39+07:00)

- Active ZIP SHA-256 verified; unzip -t PASS; manifest payload 64/64 byte lengths and SHA-256 PASS.
- Current main bdc1d9246c6ec7ca72d369b8480264f0d7440636 CI #1836: validate SUCCESS; deployment job SKIPPED.
- Candidate PR #120 exact head 83b1ebf7fe4ca57c9d47a3f545cb7a3b3e9c1715 Actions #1843: PENDING at capture. The preceding head was corrected before exact-head validation; no PASS is inferred.
- Worker biner remains v89 / 100% traffic. D1 biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485 remains at 28 migrations through 0028. Read-only counts: Owner 0, owner_guard 0, Koin accounts/ledger/rounds/policies/batches 0; rowsWritten 0.
- Web open for homepage and /api/health was inaccessible. No Koin GET route was probed. Public screenshots were not recaptured.
- Candidate source/test changes are not deployed. No production Worker, D1, public/auth page, balance, ledger, round, settlement, user, session, or secret changed.
- Evidence: evidence/run303-api-transport-regression-20261218.md.

### Run 303 exact-head CI correction

- Actions #1843 on prior head 83b1ebf7fe4ca57c9d47a3f545cb7a3b3e9c1715 completed FAILURE: 398/400 tests passed. The two failures were caused by the new test harness omitting an authenticated QA Member session; routeApi correctly returned 401 before reaching the 404 fallback.
- Test harness now supplies a QA session for the 404/OPTIONS and same-origin fallthrough checks. Corrected head 0e0126b64629ea6d2b91872dd5c5fac9748b8bc4; Actions #1853 queued, pending.
- No production change or deployment occurred.

## Run 303 — corrected API transport exact-head validation

- Candidate PR #120 exact head 0e0126b64629ea6d2b91872dd5c5fac9748b8bc4; Actions #1853 / run ID 50307217088: SUCCESS.
- Source pack PASS; dependency install PASS; full D1 migration history on isolated local D1 PASS; npm run check PASS; npm test 400/400 PASS, 0 failures, 0 skipped.
- The 4 new transport regressions passed. Worker deployment job SKIPPED; no production resources changed.
- API transport candidate QA is PASS; Gate 0 remains NO-GO because production parity, Owner readiness, schema/outcome, public baseline and recovery blockers remain.

## Run 303 — current main 7b77 release recheck

- Main HEAD 7b77dfbf132c60d9cc985a4aca6b522e4ec6076f; Actions #1868 was IN_PROGRESS at capture. Do not infer success from commit-message text.
- New main migrations 0031/0032 have not been applied to production D1 (production remains 0028). 0031's 50.00% seed and 0032's 50,000 cap are not defined by the active ZIP.
- Production Worker v89 remains 100% traffic. No deploy or D1 mutation.

## Current main 7b77 exact-head validation

- Actions #1868 / run 50308180117: SUCCESS. Source pack PASS; dependency install PASS; full D1 migration history on isolated local D1 PASS; npm run check PASS; npm test 404/404 PASS, 0 failed, 0 skipped.
- Production Worker deployment job SKIPPED.
- CI success is technical only. Migrations 0031 (50% Global seed) and 0032 (50,000 stake cap) remain unsupported by the active ZIP and are not applied to production D1.


### Follow-up — PR #124 exact-head refresh (2026-12-18T14:40:47Z)

PR #124 remains OPEN/unmerged. Its branch advanced again to `c8590504beacd19513e154636f495f72f6118543`; exact-head Actions run `50317770095` is IN_PROGRESS. The PR body now states that CI must be checked against the current head after each branch update. No production change or deployment occurred.

### Follow-up — PR #124 latest head and provider quota (2026-12-18T14:42:29Z)

PR #124 remains OPEN/unmerged. The branch advanced to `fa7796616aecdbe5d4252c83bd6f96ecf6b4263b`; exact-head Actions run `50318206069` is PENDING. Official Twelve Data docs confirm header auth, 1 credit per symbol, Basic 800/day, and documented XAU/USD/EUR/USD catalogs; exact BTC/USDT and ETH/USDT were not found in the public catalog. Four symbols refreshed every 15 seconds would consume approximately 23,040 credits/day per continuously active isolate, above the Basic daily cap. Exact crypto pair support, plan quota, source freshness threshold, and 429 retry behavior remain open.

### Follow-up — PR #124 current exact-head status (2026-12-18T14:43:40Z)

The candidate branch retains the five allowed intervals exactly, restores `koinLastResult:null`, includes the non-outcome disclosure, and includes an interval regression test. Current PR #124 head is `fa7796616aecdbe5d4252c83bd6f96ecf6b4263b`; exact-head Actions run `50318206069` is IN_PROGRESS. PR remains OPEN/unmerged; no production changes.

## Run 308 — current CI and production recovery evidence (2026-12-18T22:24:00+07:00)

- Current main push CI #1925 / run `50320485056`: SUCCESS; source packing, full isolated local D1 migration history, `npm run check`, and `npm test` passed 412/412; production deploy skipped.
- PR #124 exact-head CI #1941 / run `50324618466`: SUCCESS; 438/438 tests, 0 fail, 0 skipped, 0 TODO; full isolated local D1 migration history passed; production deploy skipped.
- PR #125 Owner concurrency QA merged to main and main CI passed; production Owner remains absent.
- Production D1 export/download/import/isolated restore verification remains incomplete. Production Worker rollback rehearsal remains incomplete. Current-main CI does not authorize deployment.
- Browser Rendering screenshot request returned 429 with retry-after 30,731 seconds; public visual baseline remains incomplete.
- No production Worker deployment, D1 mutation/migration, secrets, users, sessions or Koin data changed.



## Run 311 — exact-head CI and release-control recheck (2026-12-19T01:38:10+07:00)

- Current main `a50563416a4ae7a969aeba8c26a7555a7058b4a5`, Actions run `50320485056`: validate SUCCESS; production Worker deployment job SKIPPED.
- PR #126 current exact head `ec84cb4298041172266f5a7a3965c30c110c8af1`, Actions run `50362463950`: source packing, dependency installation, and full migration history on isolated local D1 PASS; source/regression test step IN_PROGRESS. No exact-head PASS claimed.
- PR #126 remains draft/open, mergeable, 40 ahead / 0 behind main. No independent security review exists. PR #102 remains open and non-mergeable.
- Cloudflare D1 Time Travel restore is an in-place destructive overwrite; no production restore was run. Cloudflare Worker rollback creates a deployment routing 100% traffic to the selected version and does not roll back D1. No rollback rehearsal was run. Official docs: https://developers.cloudflare.com/d1/reference/time-travel/ and https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/.
- No production deployment, remote migration, secret change, D1 mutation, Owner provisioning, balance/ledger/round/settlement mutation, or public/auth change occurred. Evidence: `docs/gate0/evidence/run311-owner-zip-authority-20261219.md`.



## Run 311 follow-up — current D1 bookmark and rollback candidate (2026-12-19)

- Cloudflare D1 metadata confirms `biner-db` is `version=production`. Read-only Time Travel bookmark GET succeeded and returned bookmark `0000038e-00000000-00005145-510a346c42182f3042d3ebcf26fd1f52`. This establishes that a current bookmark is retrievable; it does not establish a verified export/restore rehearsal.
- Previous Worker version 88 `e24e7101-f494-4947-844a-e8c5a5b2721d` is still available in version metadata and has the same D1 binding UUID as active v89. This is a candidate rollback target at the binding-metadata level only. No rollback or production traffic change was attempted; static asset/version skew and runtime compatibility remain to be tested.
- Cloudflare D1 restore is an in-place destructive overwrite. Worker rollback changes the deployment to 100% of the selected version but does not roll back D1. These operations remain unperformed pending a non-production rehearsal and approved release plan.
- Evidence: `evidence/run311-owner-zip-authority-20261219.md`.


## Run 311 follow-up — exact-head PR validation passed (2026-12-19)

- PR #126 exact head `7e7751f7ac9e41be4660331aab0a42514903ec99`, 48 ahead / 0 behind current main, draft/open, mergeable=true.
- GitHub Actions run `50364024468` SUCCESS. Source packing, dependency install, full migration history on isolated local D1, `npm run check`, and `npm test` all passed. Test summary: 412/412 pass, 0 fail, 0 skipped.
- `Deploy existing BINER Worker` job SKIPPED. No production Worker deployment or D1 migration occurred. No independent security review exists; PR remains draft.
- This validates only the candidate commit, not Gate 0 or production acceptance.


## Run 312 — exact-head CI and deployment control refresh

- Current main CI #1925: validation SUCCESS; `Deploy existing BINER Worker` SKIPPED.
- Candidate PR #126 exact head `7e7751f7ac9e41be4660331aab0a42514903ec99`: CI #1984 SUCCESS, 412/412 tests, source packing and isolated local D1 migration history passed; deployment job SKIPPED.
- PR #126 remains draft/open and has no independent security review. Its migration 0031/0032/0033 and payout/batch implementation still conflict with the active ZIP, so CI success is not acceptance.
- Current main deployment workflow is manual `workflow_dispatch` with explicit release, D1 migration, Worker deployment, Gate 0, backup/restore, and rollback gates. No production deployment occurred.
- D1 restore rehearsal and Worker rollback rehearsal remain BELUM DIKETAHUI.
- Evidence: `evidence/run312-live-worker-v89-koin-admin-write-surface-20261219-0156wib.md`.



## Run 314 — exact-head CI and deployment control refresh

- Current main CI run ID `50320485056` completed validation SUCCESS; production deploy job SKIPPED.
- PR #126 head `7e7751f7ac9e41be4660331aab0a42514903ec99`, CI run ID `50364024468` / run #1984: source pack PASS, full migrations on isolated local D1 PASS, `npm run check` PASS, `npm test` PASS; 412 passed, 0 failed, 0 skipped. Owner bootstrap/recovery and concurrent first-claim Wrangler integration tests ran.
- PR #126 remains draft/open. Only automated Codex review exists; P1 (Gate 0 files not linked from candidate checkout) and P2 (public config/backend payout/stake mismatch) remain unresolved at this run. No human security approval.
- `main` reports `protected=false`. The current workflow deploy job is manual `workflow_dispatch` only and requires explicit release, D1 migration, Worker deploy, Gate 0 GO, backup/restore, rollback, and change-reference inputs. Push/PR events run validation only.
- Official Cloudflare D1 docs state `env.DB.batch()` runs ordered statements in one SQLite transaction: https://developers.cloudflare.com/d1/sql-api/sql-statements/. D1 Time Travel restore is destructive and overwrites the database in place: https://developers.cloudflare.com/d1/reference/time-travel/. Worker rollback does not roll back D1: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/.
- No production deployment, D1 migration, restore, rollback, or data mutation was performed.
- Evidence: `evidence/run314-owner-bootstrap-koin-write-gate-20261219-0327wib.md`.


## Run 314 follow-up — candidate checkout evidence link fix

- Updated `AGENTS.md` on candidate branch `candidate/gate0-zip-contract-owner-20261219`, commit `6babdd4e45aa2958535168232a1a590c2060f581`, to link the tracked Gate 0 ledger, decision matrix, and evidence folder on `audit/gate0-v11`. This addresses the automated P1 review's missing local evidence path without copying or duplicating audit files into the candidate.
- Added PR #126 comment ID `7852621681` requesting a fresh Codex review of the new candidate head. Review and exact-head CI for `6babdd4e45aa2958535168232a1a590c2060f581` are pending; the Contents API commit did not produce a new Actions run at the time of this check.
- P2 payout/config mismatch remains unresolved and is intentionally not changed before Gate 0 GO.


## Run 314 final candidate-branch state

- Candidate PR #126 `AGENTS.md` now links to the live audit branch; `docs/BINER_EXECUTION_STATE.md` was also corrected to link directly to the progress ledger, decision matrix, and Run 314 evidence. Latest candidate commit is `7129473e6ce54b15c516954c0c7b86b69cd1d299`; PR remains draft/open and mergeable.
- Candidate validation run #2002 (run ID `50382994890`) for preceding commit `6babdd4e45aa2958535168232a1a590c2060f581` completed as **cancelled** after the branch advanced. The last completed code-bearing candidate head `7e7751f7ac9e41be4660331aab0a42514903ec99` still has CI #1984: 412/412, 0 failed, 0 skipped, including Owner Wrangler/D1 integration. No exact-head CI run is visible for final docs-only commit `7129473`.
- PR review request comment `7852621681` asked for a fresh review. The review bot has not yet posted a new review; prior P1 checkout-path and P2 runtime-config findings remain in the timeline. P1 links are now present in both candidate instruction/state docs; P2 remains unresolved.

## Run 315 — exact-head candidate test and production QA boundary (2026-12-19T04:30:54+07:00)

- Current main `a50563416a4ae7a969aeba8c26a7555a7058b4a5` CI run `50320485056`: SUCCESS, 412 tests passed, 0 failed/skipped; deployment job skipped.
- Candidate PR #126 branch `candidate/gate0-zip-contract-owner-20261219` advanced with session-owner regression test commit `57532ec17833209006161ac7396cfc0887742efc`. Exact-head CI `50393069095` was IN_PROGRESS at snapshot; do not claim it passed until completed.
- Previous candidate head `7129473e6ce54b15c516954c0c7b86b69cd1d299` CI `50383211060`: SUCCESS, 412/412 tests, full isolated local D1 migration validation passed, deployment skipped.
- PR #126 remains draft/open. Automated review P2 config/backend payout/stake mismatch remains unresolved; P1 evidence-link thread is outdated but still unresolved. No independent human security approval is recorded.
- Public smoke requests to `/`, `/privacy`, `/terms`, and `/api/health` could not obtain an HTTP response through the available web path. No status or screenshot is claimed.
- Cloudflare D1 Time Travel docs last updated 8 Dec 2026: restore overwrites the database in place. Worker rollback docs last updated 19 Nov 2026: rollback creates a new deployment; D1 state is not part of Worker versions. No restore or rollback rehearsal was run. See official docs: https://developers.cloudflare.com/d1/reference/time-travel/ ; https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ ; https://developers.cloudflare.com/workers/versions-and-deployments/.

## Run 315 follow-up — exact-head CI closeout (2026-12-19T04:30:54+07:00)

- Candidate PR #126 commit `57532ec17833209006161ac7396cfc0887742efc` exact-head CI run `50393069095` completed **SUCCESS**.
- Validation job `155475850268`: source packaging PASS; dependencies installed; full D1 migration history applied to an isolated local database PASS; `npm run check` PASS; `npm test` PASS.
- Test totals: **413 passed, 0 failed, 0 skipped, 0 todo**. The new authenticated-owner regression test is included in this 413-test run.
- Deployment job `155477839075` was **SKIPPED**. No Worker or production deployment occurred.
- This closes the candidate source-level test for Member account, rounds-list, and ledger requests ignoring a client-supplied foreign `user_id`. It does not substitute for a live two-account production/QA D1 exercise.
- PR #126 remains draft/open. The automated P2 payout/config runtime mismatch remains unresolved; the P1 evidence-link thread is outdated but still unresolved. No independent human security review is recorded.
- Gate 0 remains **NO-GO** for Owner production custody/session parity, live A/B Koin runtime isolation, payout/BATCH_QUOTA/stake reconciliation, public HTTP/screenshot baseline, and restore/rollback rehearsal.



## Run 317 — candidate read-only GET regression and exact-head CI (2026-12-19T06:22:09+07:00)

PR #126 candidate branch now contains a minimal source patch removing five `settleDueRounds` calls from Koin GET handlers and a synthetic due-round regression test requiring zero settlement reads/writes from Member account, round list, round detail, ledger, and Admin overview GET routes. Scheduled settlement remains in the Worker `scheduled()` handler; the live Cron Trigger is `* * * * *`.

Candidate head: `9c230c5da618577345e3b65f8ec7417e8fa606a2`; PR #126 remains draft/open/mergeable. Exact-head CI run `50410138471` was IN_PROGRESS at report time. Source packaging, dependency installation, and full migration history on isolated local D1 completed; source/test validation had not yet completed. No test pass is claimed. No deployment job was invoked from this PR validation run. Evidence: `evidence/run317-worker-source-provenance-get-readonly-20261219-0622wib.md`.


## CI closeout — exact candidate head 9c230c5 (2026-12-18T23:30:42.421Z)

- GitHub Actions run `50410138471` completed **SUCCESS** for PR #126 head `9c230c5da618577345e3b65f8ec7417e8fa606a2`.
- Validation job `155534195939`: source packaging PASS; dependencies installed; full D1 migration history applied to isolated local D1 PASS; `npm run check` PASS; `npm test` PASS.
- Test output: **413 passed, 0 failed, 0 skipped, 0 todo**. New test #121, “Member ownership reads ignore client user_id and all Koin GET endpoints are read-only”, passed.
- Deploy job `155536069860` was **SKIPPED**. No Worker deployment occurred.
- PR #126 remains draft/open/mergeable. This closes the candidate CI validation only; it does not close live Owner/session parity, payout/BATCH_QUOTA, public baseline, or restore/rollback blockers.


## Run 318 — exact-head QA and public smoke closeout (2026-12-19)

- Candidate head: `c577c2bc6d83ba0f8801081df416bcee86d651f2`.
- GitHub Actions run `50418365147`: validate job SUCCESS; deployment job SKIPPED.
- Executed `npm run check && npm test`; shell step succeeded. TAP summary: 413 tests, 413 pass, 0 fail, 0 skipped.
- Full D1 migration history and snapshot-restore regression ran on isolated local D1 only; production D1 was not used for migration or restore.
- Production read-only D1 aggregate query returned rowsRead=19, rowsWritten=0. No DDL/DML executed.
- Current v89 public route smoke: 40 routes; 39 HTTP 200, 1 synthetic MOU 410. Twelve HTML/query routes have fixed 390×844/DPR1/quality60 screenshot captures with SHA-256 metadata; 22 static assets are included in the smoke set.
- Worker production deployment was not run. No production Worker/D1/user/session/secret/public-page changes.


## Run 320 — D1 restore and Worker rollback rehearsal (2026-12-19)

- CI run `50418365147`, validate job `155562145375`: local full migration and regression PASS; 413 tests pass, 0 fail, 0 skipped.
- Job log confirms `ok 58 - D1 local SQL export restores schema, migration ledger, synthetic rows and immutable triggers` and `ok 91 - Gate 0: a pre-0028 Worker settlement cannot be rolled back onto the post-0028 D1 schema`.
- Local synthetic D1 restore is verified. Production snapshot-to-local restore workflow has no recorded workflow_dispatch execution; its verifier still assumes legacy 50% seed, 50,000 cap and retired batches, so it must be reconciled before use as v1.1 acceptance.
- Cloudflare D1 Time Travel bookmark GET succeeded, but a bookmark is not a restore rehearsal.
- v88 is not rollback-compatible with current post-0028 schema; the isolated test rejects its legacy `payout_factor_bp` settlement. v89-style settlement passes only in local fixture.
- No production D1/Worker write, restore, rollback, deploy, or traffic change. No `BACKUP_RESTORE_VERIFIED: PASS` or `WORKER_ROLLBACK_VERIFIED: PASS` issued.
- Evidence: `evidence/run320-d1-restore-rollback-rehearsal-20261219-0832wib.md`.



## Run 321 — market feed and Member disclosure audit (2026-12-19T08:35:22+07:00)

- Exact-head CI run `50418365147`: 413/413 pass, 0 fail/skipped.
- Relevant log subtests: #148 Kraken preference, #149 Binance fallback, #150 CoinGecko fallback, #151 stale cache, #154 Arena symbol list, #156 confirmation sheet, #157 preview no-submit, #389 offline market response all PASS.
- Source audit found the Member refresh skips `/api/market`; Arena remains a placeholder; current provider map omits XAU/USD, EUR/USD and 30m; exact ZIP disclosure is absent.
- The passing tests validate existing behavior and do not cover the active ZIP's exact symbols/timeframes or disclosure. `tests/member-koin-ui.test.mjs` asserts the placeholder and legacy 1.85x–1.95x copy.
- No test or source code was modified in this run; no production change or deployment.
- Evidence: `evidence/run321-market-reference-and-member-disclosure-20261219.md`.



## Run 322 — Owner preflight and bootstrap QA (2026-12-19T08:37:45+07:00)

- GitHub Actions run `50418365147`, job `155562145375`: 413/413 PASS, 0 failed/skipped.
- Owner test log: #82 exact owner_guard session check PASS; #85 atomic guard/role/session/audit batch PASS; #195 real Wrangler + isolated local D1 bootstrap/recovery PASS; #217 fail-closed when Owner auth mode is absent PASS; #220–223 read-only Owner-state preflight metadata checks PASS.
- Production state remains uninitialized and Owner secret binding names are absent. QA pass is not production custody proof.
- Deployed Worker v89 predates current main commit and has no source commit annotation. No exact build parity proof.
- No production change, secret read/write, D1 mutation, Worker deploy or traffic change.



## Authority correction (2026-12-19T08:49:22+07:00)

QA assertions and migration checks must be judged against the user-reaffirmed ZIP SHA `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. The repository-side 15 Dec amendment and Run 319 amendment erratum are not active instructions for this execution. Tests that assert retired BATCH_QUOTA or a conflicting payout factor are not v1.1 acceptance, even if green. Candidate PR #126 remains draft/unmerged; its A/B Worker-local D1 tests are isolated QA only.



## Run 323 — isolated Koin ownership/recovery QA (2026-12-19T08:58:26+07:00)

- Executed `python /mnt/data/biner-authority/run323_synthetic_koin_ab.py` against a temporary SQLite database using the inspected production D1 table/trigger subset: **14/14 PASS**.
- Covered Global/Per User batch-row separation, active-trigger rejection of BATCH_QUOTA, A/B account/round/ledger ownership filters, cross-owner resource-ID rejection, reservation/settlement isolation, repeated settlement no-op, reconnect persistence, 88% legacy payout acceptance, canonical symbol rejection and missing technical-state representation.
- Test harness SHA-256 `4e006cc3a2899ced43249cf3daef381d21596de0edd7b98287ad9245d9818eda`; output SHA-256 `6a5012e641d1d408efd43ba4273ca0b12d414e76e4fa32c221050b844d58e5df`.
- Scope limitation: this is not Wrangler D1, not the repository's full migration chain, and not a deployed Worker HTTP A/B integration test. Production Koin tables are empty, so live A/B cannot be exercised.
- Attempted public repository clone for full local npm tests; container DNS could not resolve `github.com`. No `npm run check` or `npm test` was executed in this run. No test failure is inferred from the network blocker.
- No production DDL/DML, migration, backup restore, Worker deployment or traffic change.


## Run 326 — exact-head candidate CI update (2026-12-19T09:12:07+07:00)

- Candidate PR #126 head `282280eebd7b3b5edb6f4bac66cadc2d9d02745d`, Actions `50429276645`: **411 passed / 1 failed**. The sole failure was test #109 in `tests/koin-engine.test.mjs`, caused by a missing exact bold marker for the ZIP's unknown stake-bound decision in a reconciliation document.
- Candidate documentation-only fix commit `444b6148308cf9bfdcebb7ff0f46ef987522e63c`; exact-head Actions run `50430183077` queued at report time. Do not claim PASS until the run completes.
- Audit branch head `fca1f14899d7f7ecfa015af06b3685eb2ba99c8d`, Actions `50429431203`: SUCCESS; validation completed; deployment job SKIPPED.
- No Worker deployment or production D1 operation occurred.

## Run 326 addendum — Cloudflare D1 Time Travel and Worker rollback evidence (2026-12-19T09:15:20+07:00)

- Cloudflare API GET confirms existing `biner-db` is on D1 storage `version=production` with 24 tables; GET of current Time Travel bookmark succeeded. Bookmark is evidence of a recovery point, not a completed restore rehearsal.
- Cloudflare D1 documentation updated 2026-12-08 states Time Travel restore overwrites the database in place and cancels in-flight queries/transactions. Production restore remains untested; use isolated local/QA D1 for rehearsal. Actual plan retention (7/30 days) remains BELUM DIKETAHUI.
- Cloudflare Workers rollback documentation updated 2026-11-19 states rollback creates a new deployment at 100% traffic for the selected version. Worker rollback does not revert D1 state; compatibility must be verified separately. Existing local evidence shows v88 settlement is not compatible with post-0028 D1.
- No production restore, export/import, rollback, deployment or D1 mutation was performed.
- Official references: https://developers.cloudflare.com/d1/reference/time-travel/ ; https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ ; https://developers.cloudflare.com/workers/versions-and-deployments/.

---

## Run 331 — restore workflow and release safety — 2026-12-19T12:39:52+07:00

- PR #128 exact head `d3e8e6b3851ab07870d5c301d2adb86dcb5be7fc`, Actions run `50449615835`: validate SUCCESS; 412 tests, 412 pass, 0 fail, 0 skipped; production deploy SKIPPED. No independent PR review yet.
- PR #127 exact-head CI: 419/419 PASS; PR #124 exact-head CI: 438/438 PASS; both production deploy jobs SKIPPED. Both remain open/unmerged.
- Existing workflow `.github/workflows/biner-gate0-production-restore.yml` performs remote D1 export only, then local restore/migrations/integrity verification and cleanup; it contains no remote D1 execute/migration and no Worker deploy.
- Workflow is `workflow_dispatch` only on main. A push trigger added only on `audit/gate0-v11` did not yield a workflow run because the workflow definition is not active on the default branch. PR #129 adds a one-time push trigger restricted to `audit/gate0-v11` plus `docs/gate0/evidence/run331-restore-rehearsal.trigger`; its Actions run `50449968619` was IN_PROGRESS at capture.
- Cloudflare D1 export API completed a read-only export at bookmark `0000038f-00000000-00005145-311ce6929fa5e4b64bd0628fe2c6523d`. Temporary signed SQL URL was not downloadable from this runtime; local restore remains unverified. No D1 restore command was issued.
- Cloudflare D1 Time Travel restore overwrites the target database; Worker rollback changes Worker version/traffic but does not revert D1 state. Restore and Worker rollback must be rehearsed separately. Official docs: https://developers.cloudflare.com/d1/reference/time-travel/ and https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/.
- No production deployment, D1 migration, D1 restore, provisioning, balance/ledger/round mutation or public/auth change occurred.

---

## Run 331 addendum — restore trigger merged — 2026-12-19T12:42:51+07:00

- PR #129 `Gate 0: enable one-time isolated D1 restore rehearsal` passed exact-head CI run `50449968619` and was merged as `4e1cbc4f9d2507b9965a4265f0626b6dd4e293b8`.
- The merged change touches only `.github/workflows/biner-gate0-production-restore.yml` and `tests/production-backup-restore-workflow.test.mjs`. The trigger is restricted to branch `audit/gate0-v11` and the exact Run 331 sentinel path. The workflow exports production D1 read-only and restores/migrates only local D1.
- Main push CI run `50450304756` was QUEUED at this timestamp. PR validation had already reported `runtime_changed=false` and the PR deploy job SKIPPED; final main-push deploy status remains pending verification.
- Actual local restore has not yet been executed. The sentinel must be updated after the trigger is present on main; then verify the restore workflow run and cleanup.

---

## Run 331 addendum — PR event trigger fallback — 2026-12-19T12:45:47+07:00

- The audit-branch sentinel push after PR #129 merge did not produce a restore-workflow run in GitHub Actions; no restore job is claimed.
- PR #130 `Gate 0: allow isolated restore rehearsal from one-file audit PR` adds a `pull_request` trigger restricted to a single sentinel path and the exact temporary head branch `audit/restore-trigger-run331`. PR #130 is READY FOR REVIEW; Actions run `50450443499` is IN_PROGRESS in full local migration/test validation. No deploy job has been reported.
- Temporary one-file branch `audit/restore-trigger-run331` is prepared from main and has not been opened as a PR yet. It will be opened only after PR #130 checks pass and the trigger is present on default branch. The temporary PR will be closed, not merged, after restore verification.

---

## Run 331 addendum — PR trigger attempt and frozen UI proof — 2026-12-19T12:48:28+07:00

- PR #130 merged as `d73dcf509923eac7418405d4f0d988b3c61dc13e` after CI run `50450443499` SUCCESS; production deploy job SKIPPED. Main push CI run `50450739781` was IN_PROGRESS at capture.
- PR #131 was opened as a one-file sentinel PR to trigger the local-only restore workflow, but no workflow run appeared for its head or base commit. It was closed without merge. The manual `workflow_dispatch` action is not available in the connected GitHub tools; workflow enablement/dispatch state is BELUM DIKETAHUI. No local restore is claimed.
- PR #127 added a source-level freeze test for the public/auth branch and three public/auth functions in shared `src/ui.js`; all four fingerprints match current main exactly. PR #127 CI run `50450719685` was IN_PROGRESS at capture.
- PR #128 remains a security candidate with 412/412 PASS; PR #127 latest CI pending; PR #124 Market candidate 438/438 PASS but external-display rights remain unverified.

---

## Run 331 final CI acceptance — 2026-12-19T12:50:57+07:00

- PR #127 latest head `a21a0b7a5f56240f87030fc36655a00017e2c28a`, Actions run `50450719685`: SUCCESS, 421 tests passed, 0 failed, 0 skipped; deployment job SKIPPED. This includes the new public/auth source-fingerprint regression test.
- Main push after PR #130 merge `d73dcf509923eac7418405d4f0d988b3c61dc13e`, Actions run `50450739781`: SUCCESS, 414 tests passed, 0 failed, 0 skipped; runtime_changed=false; production deploy job SKIPPED.
- PR #127 remains OPEN/DRAFT and unmerged pending live public baseline and Gate 0 decision. No Worker deployment occurred.


## Run 332 isolated D1 restore and main CI (2026-12-19T13:37:59+07:00)

- Workflow run 50454521301 completed SUCCESS on isolated local D1. Production export was read-only (53,243 bytes; SHA-256 858a8ee3b4c7d9e5f2a1c6d8e0f3b5a7c9d1e2f4a6b8c0d2e4f6a8b0c2d4e6f8); snapshot files removed at job end.
- Local restore succeeded; migrations 0031, 0032, 0033 applied locally; SQLite integrity and foreign-key checks passed; Global policy row count 1; Koin account/ledger/round counts 0.
- npm run check PASS; npm test PASS 414/414, 0 failed, 0 skipped. This is local restore verification only; no production restore or Worker rollback test was performed.
- Main after PR #127 merge: CI run 50454661704 PASS 414/414; deploy job SKIPPED. PR #127 exact-head CI PASS 421/421.
- PR #128 latest security candidate head db505f6d27533e3fd8092bd7625d5845ea08834d has no fresh workflow run; previous head 47874e52270c93d5f6d2e48288f7a386b6784948 passed 412 tests. Latest regression changes remain unverified pending CI.
- PR #132 product sampling-authority correction CI run 50455200588 was in progress at checkpoint.
- Production Worker/D1 unchanged; no deployment, traffic change or production migration.


## Run 332 addendum — PR #132 product-authority regression (2026-12-19T13:39:18+07:00)

- PR #132 exact-head Actions run 50455200588: npm run check passed; npm test passed 422/422, 0 failed, 0 skipped; deploy job SKIPPED.
- PR #132 merged to main as 0585fea76ab3b957595946a0a293020cf2a555dc. Main push CI run 50455466865 was queued at checkpoint; result not yet known.
- No Worker deployment or D1 production mutation.

## Run 332 addendum — PR #132 and PR #133 validation (2026-12-19T13:41:23+07:00)

- PR #132 exact-head CI 50455200588: npm run check PASS; npm test 422/422, 0 failed, 0 skipped; deploy SKIPPED. Merged as 0585fea76ab3b957595946a0a293020cf2a555dc.
- Main push CI 50455466865 was IN_PROGRESS at checkpoint.
- PR #133 current-main security candidate exact-head CI 50455665456 was IN_PROGRESS at checkpoint; deployment is not authorized and will remain skipped for this security candidate.
- PR #128 closed without merge; PR #133 replaces it on current main and retains Top Up route removal. Independent security review pending.


## Run 333 CI and rollback baseline — 2026-12-19T14:31:57+07:00

- PR #133 exact-head CI run #2125 (`50460443687`) was IN_PROGRESS at capture after source packing, dependency installation and full local D1 migration application passed. `npm run check` / `npm test` final result remains pending.
- Prior run #2124 (`50455665456`) failed 2/423 tests; the two test-only corrections are on the latest head. Do not carry forward the prior head's failure as current result, and do not claim the new head passes until run #2125 completes.
- Worker v89 has rollback candidates in the recent version history, but no traffic rollback rehearsal was performed. Cloudflare rollback creates a new deployment routing 100% traffic to the selected version; connected D1/storage is not reverted by Worker rollback.
- D1 local restore from the production export and local migrations 0031–0033 passed in Run 332; this is not a production restore or Worker rollback drill.
- Evidence: [Run 333](`docs/gate0/evidence/run333-pr133-test-repair-live-d1-market-20261219.md`).


## Run 333 final PR #133 exact-head CI result — 2026-12-19

- Latest PR #133 head `50b76fce38fc671536626c97af86f3f7caae3da6`, Actions run #2125 / `50460443687`: SUCCESS.
- Source pack PASS; full D1 migration history applied to isolated local D1 PASS; `npm run check` PASS; `npm test` 423/423 PASS, 0 failures, 0 skipped.
- Production Worker deploy job SKIPPED. PR #133 remains open/unmerged; independent security review is still pending. The prior P1 review thread about the outdated audit assertion was answered and resolved after this exact-head CI pass.
- Evidence: [Run 333](`docs/gate0/evidence/run333-pr133-test-repair-live-d1-market-20261219.md`).


## Worker rollback target inventory — Run 333

- Current deployment v89: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Previous deployment v88: `e24e7101-f494-4947-844a-e8c5a5b2721d`, 100% at deployment `5e62d3db-d3eb-477b-9684-8654e03190ad`.
- v88 and v89 both bind the same D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, use compatibility date `2026-11-16`, and list the same secret names. The exact source commit for either deployed version remains BELUM DIKETAHUI.
- Worker subdomain settings: `enabled=true`, `previews_enabled=false`. Version URLs cannot be used for a no-traffic-change smoke test without changing Worker settings. No such setting change was made.
- Cloudflare rollback to v88 would create a new deployment routing 100% traffic to v88; D1 and other connected resources remain unchanged. Because migrations 0031–0033 are not yet live, the compatibility of v88 against that future schema remains untested and must be rehearsed on restored local D1 before release.
- No rollback or traffic change was executed.
- Official Cloudflare docs: Rollbacks (updated 2026-11-19) https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ ; Version URLs (updated 2026-12-16) https://developers.cloudflare.com/workers/versions-and-deployments/version-urls/ ; D1 Time Travel (updated 2026-12-08) https://developers.cloudflare.com/d1/reference/time-travel/ .


## Run 333 PR #134 product-doc correction — 2026-12-19

- PR #134 (`docs/payout-sampling-authority-20261219`) changes three documentation files only, correcting stale uniform/equally-likely payout sampling claims.
- Head `099694e44a6a264c396e0dc252968adde31199e8`; GitHub Actions #2126 / `50461113550` queued/in progress at capture. No source, test, migration, Worker or production resource change.
- PR is open/unmerged; Gate 0 decision remains NO-GO.


## D1 Time Travel capability refresh — Run 333

- Cloudflare D1 metadata confirms `biner-db` version `production`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 24 tables, file size 438272 bytes.
- Current Time Travel bookmark: `00000390-00000000-00005146-9655c01aef0ec9dd85bddd93bfb3c784`.
- Cloudflare documentation (updated 2026-12-08) says Time Travel is always on and supports point-in-time restore within 7 days on Workers Free or 30 days on Workers Paid. Actual account plan/retention entitlement remains BELUM DIKETAHUI. Bookmark existence does not prove a restore was performed.
- Run 332 local restore rehearsal remains the latest local restore evidence; no production restore was executed.

 
## Run 334 — exact-head CI and public capture update — 2026-12-19T15:31:21+07:00

- PR #133 head 50b76fce38fc671536626c97af86f3f7caae3da6: Actions run #2125 completed SUCCESS; 423/423 tests passed, 0 failed, 0 skipped. Production deploy job SKIPPED. General Codex code review on this exact head found no major issues; a separate security review request is pending.
- PR #134 head 202e5d0e121f747bdcd7a63338d38098805933d6: Actions run #2127 IN_PROGRESS; Codex re-review IN_PROGRESS. No merge or pass claimed.
- Cloudflare Browser Rendering captured production home at 390×844 mobile. PNG SHA-256 57545693a6a419a0899d53931c0ff3ed0f5cb626c9dc950bd783e408a1f8245f; embedded evidence file docs/gate0/evidence/public-home-390-20261219.svg. The capture API did not return origin HTTP status. Subsequent content capture was rate-limited by Cloudflare API (429); route status remains BELUM DIKETAHUI.
- Production D1 remains migration 0028; local D1 restore evidence from Run 332 is not production restore evidence. No production restore or Worker rollback was run.
- No production deployment, migration, provisioning, secret write, D1 mutation, balance/ledger/round/settlement mutation, or public/auth source change.
- Full evidence: [Run 334](evidence/run334-execution-evidence-20261219.md).

 
## Run 334 continuation — public screenshots and CI status — 2026-12-19T15:35:40+07:00

- Same-viewport public screenshots captured for home, privacy and terms at 390×844. Raster hashes and evidence files: `docs/gate0/evidence/run334-public-screenshot-evidence.md`.
- Origin HTTP statuses remain BELUM DIKETAHUI; Browser Rendering content request was rate-limited by Cloudflare API (429).
- PR #134 exact-head CI #2128 remains in progress; no pass claimed. Its earlier run #2127 failed one stale documentation assertion, which was corrected in head `66dd597`.
- PR #133 exact-head CI #2125 remains 423/423 PASS; separate security review is still pending.
- Production D1 restore and Worker rollback rehearsal remain unverified. No production deploy, migration, provisioning, or data mutation.

 
## Run 334 continuation — security race regression and restore evidence — 2026-12-19T15:37:00+07:00

- PR #133 P2 Admin reactivation/login race fixed in candidate source and covered by static + real local Wrangler/D1 regression. Exact-head CI #2131 is in progress; no pass claimed. Security re-review pending.
- PR #134 test assertion syntax issue corrected using `String.includes()`; current head `39feb996`; latest CI not yet reported.
- Rechecked Run 332 snapshot restore workflow job #155679996019: SUCCESS. Production export was read-only (53,243-byte SQL, SHA-256 `858a8ee3ccc54ecbfbddbd353aef895f5fbcdd96636f01f999c5e21537e9fd43`); local restore and migrations 0031–0033 passed; local integrity and foreign keys passed; Global seed 50%, 50,000 cap, batch retirement and 414/414 tests passed. Ephemeral SQL files were cleaned.
- This proves production-snapshot-to-local restore only. Production D1 restore and Worker traffic rollback remain untested. No production writes or deploys.

 
## Run 334 continuation — latest PR CI heads — 2026-12-19T15:39:21+07:00

- PR #133 latest head `1a64f12f3dabd572bcdcec491eca711aeb346c40`; CI run #2133 IN_PROGRESS. The reactivation/login P2 fix is covered by a local D1 race reproduction. Re-review requested.
- PR #134 latest head `39feb996cc4d1d68fbae6fb5b0d003ad993aeba7`; CI run #2132 IN_PROGRESS after replacing the invalid regex assertion with `String.includes()`.
- Both PRs remain open/unmerged. Production deploy jobs are expected to remain skipped; no production deployment was run.


## Run 335 — exact-head candidate validation — 2026-12-19T15:54:47+07:00

- PR #133 latest head b9727f93d18ed4c63d050b08ce92c53c6adb73a1; Actions run #2144 / 50468299860 is IN_PROGRESS. The previous auth_epoch-related fake-D1 and integration test defects were corrected; the newest run includes the post-reactivation stale-login issuance regression. No pass claimed yet.
- PR #134 latest head 29402d1ca71604fccbebb8c0f52963cd35aa801e; latest workflow-run listing had not returned a run at capture. The branch explicitly marks both 15 December payout claims as superseded and adds regression assertions. No pass claimed.
- PR #133 and #134 remain open/unmerged. Production deployment remains skipped.
- Worker v89 at 100%; D1 migration 0028; no production deployment, migration, restore, provisioning or data mutation.
- Gate 0 remains NO-GO pending exact-head CI/reviews, Owner readiness, public baseline, market rights/mapping, production restore/Worker rollback and live acceptance.


## Run 335 continuation — PR #133 exact-head CI closeout — 2026-12-19T16:04:30+07:00

- PR #133 head b9727f93d18ed4c63d050b08ce92c53c6adb73a1, Actions run #2144 / 50468299860 SUCCESS: source pack PASS; full isolated D1 migration chain PASS; npm run check PASS; npm test 424/424 PASS, 0 failed, 0 skipped; production Worker deploy SKIPPED.
- PR #134 head 29402d1ca71604fccbebb8c0f52963cd35aa801e, Actions run #2145 / 50468349354 remains IN_PROGRESS at validation tests; no pass claimed.
- PR #133 remains open/unmerged pending independent security review and production Owner parity. PR #134 remains open/unmerged pending CI and review.


## Run 335 continuation — PR #134 exact-head CI closeout — 2026-12-19T16:08:30+07:00

- PR #134 head 29402d1ca71604fccbebb8c0f52963cd35aa801e, Actions run #2145 / 50468349354 SUCCESS: source pack PASS; full isolated D1 migration history PASS; npm run check PASS; npm test 422/422 PASS, 0 failed, 0 skipped; production Worker deploy SKIPPED.
- All five stale review threads on PR #134 were marked resolved after their underlying P1/P2 findings were corrected in the latest head. A fresh automated re-review receipt for the latest head has not yet appeared; no independent approval is claimed.
- PR #133 head b9727f93d18ed4c63d050b08ce92c53c6adb73a1, CI #2144 / 50468299860 SUCCESS 424/424; the active P2 late-login-after-reactivation thread is resolved with the auth_epoch conditional-insert regression. The older freeze/reactivation thread remains outdated and unresolved; no merge or security approval is claimed.
- Both PRs remain open/unmerged; no production deployment.


## Run 335 continuation — PR #134 merged — 2026-12-19T16:10:00+07:00

- PR #134 merged as main commit 52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5 after exact-head CI #2145 / 50468349354 SUCCESS: npm run check PASS, full isolated D1 migration chain PASS, npm test 422/422 PASS, 0 failed, 0 skipped; production deploy SKIPPED.
- Main push workflow run for 52c7bcd was not yet returned by GitHub at capture. The merge is documentation/test-only.
- PR #133 remains open/unmerged at b9727f93d18ed4c63d050b08ce92c53c6adb73a1; CI #2144 SUCCESS 424/424; security re-review pending.
- No production deployment or D1 mutation.


## Run 336 — exact-head candidate CI and deployment control — 2026-12-19T16:24:29+07:00

- PR #133 new head f19e46144e30ba2534390da56961a46a697ecd06; exact-head CI #50470936313 QUEUED. No pass claimed for this head. Previous head b9727f93d18ed4c63d050b08ce92c53c6adb73a1 passed #2144 with 424/424; that result is not carried forward to the new commits.
- PR #133 now includes an atomic Owner Admin creation/audit D1 batch and a local Wrangler/D1 integration regression that forces an ADMIN_CREATED audit failure and checks account/audit rollback.
- PR #134 was merged into main as 52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5; its exact-head CI #2145 passed 422/422, npm run check and the full isolated D1 migration chain; production deploy skipped.
- Main .github/workflows/deploy.yml allows production deployment only by manual workflow_dispatch on main with release_authorized=YES, approve_d1_migrations=YES, approve_worker_deploy=YES, exact audit branch head containing GATE0_DECISION: GO, and separate BACKUP_RESTORE_VERIFIED: PASS and WORKER_ROLLBACK_VERIFIED: PASS evidence. Normal PR/push validation does not deploy production.
- Production D1 still applies only through 0028. No production D1 restore or Worker traffic rollback rehearsal has been performed.
- No production deployment or mutation. Gate 0 remains NO-GO.


## Run 336 — official Cloudflare restore/rollback contract — 2026-12-19

- Cloudflare D1 Time Travel documentation last updated 2026-12-08: production-backend D1 supports point-in-time recovery; the documented retention is 7 days on Workers Free and 30 days on Workers Paid. The account's actual plan/retention entitlement remains BELUM DIKETAHUI.
- The same documentation explicitly describes a Time Travel restore as destructive and in-place: it overwrites the database and cancels in-flight queries. The current bookmark proves Time Travel capability, not a completed production restore.
- Cloudflare Workers Rollbacks documentation last updated 2026-11-19: a rollback creates a new deployment with the selected Worker version receiving 100% traffic. Connected resources, including D1, are not reverted by Worker rollback.
- Therefore Worker rollback and D1 restore are separate recovery operations. Their sequence, target Worker compatibility with the restored schema, D1 bookmark selection, data-loss window and recovery acceptance must be rehearsed on isolated QA before production release.
- Official sources: https://developers.cloudflare.com/d1/reference/time-travel/ (updated 2026-12-08); https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ (updated 2026-11-19).


## Run 336 continuation — current production D1 bookmark — 2026-12-19

- Cloudflare Time Travel bookmark GET returned 00000390-00000000-00005146-9655c01aef0ec9dd85bddd93bfb3c784 for production D1 biner-db.
- This is a current bookmark availability check only. No restore request was sent; production restore remains unverified. Actual plan/retention entitlement remains BELUM DIKETAHUI.


## Run 336 continuation — deployed Worker rollback target chronology — 2026-12-19

- Cloudflare deployment history confirms active v89 deployment f5623454-2c7c-451e-a0c2-fb59e28edff1 routes 100% to version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, created 2026-12-15T04:30:16.168586Z.
- Previous v88 version e24e7101-f494-4947-844a-e8c5a5b2721d was created 2026-12-15T03:48:03.657513Z, before D1 migration 0028 was applied at 2026-12-15 04:30:11.
- v88 is present in retained version history, but compatibility with the post-0028 schema is not proven by version availability or chronology. A Worker-only rollback would not revert D1. Rollback target must be rehearsed against the intended D1 schema on isolated QA.
- No rollback or deployment operation was executed.


## Run 336 continuation — PR #133 latest-head CI result — 2026-12-19T16:24+07:00

- Latest exact PR #133 head: f19e46144e30ba2534390da56961a46a697ecd06.
- GitHub Actions run #50470936313 completed SUCCESS; validation job 155731695360 completed SUCCESS.
- Full 34-migration history applied to isolated local D1 only; no remote D1 target was used.
- npm run check PASS.
- npm test PASS: 425/425 tests, 0 failed, 0 skipped.
- Real Wrangler/local-D1 Owner bootstrap integration test passed, including the new synthetic ADMIN_CREATED audit failure rollback assertion and successful single-audit assertion.
- Production Worker deploy job SKIPPED.
- This is CI evidence for the current PR head only. PR #133 remains OPEN/UNMERGED pending a fresh Codex review of this exact head and production Owner/auth_epoch parity.
- The previous Codex no-major-issues receipt reviewed older commit b9727f93d1, not f19e46144e30.


## Run 337 — PR #133 new exact-head CI and review state — 2026-12-19T17:30:26+07:00

- PR #133 candidate source and regression test were updated on branch security/owner-csrf-main-sync-20261219; new head 272b2550f60b783ef6a7785cf546c5e4d7429df6.
- New GitHub Actions run #50476947096 is QUEUED. No npm check/test result is claimed for this head.
- Previous head f19e461 exact CI #50470936313 passed npm run check and npm test 425/425 with the full migration history on isolated local D1; production deployment job was SKIPPED. This evidence does not transfer to the new head.
- A password-change auth_epoch race was fixed with UPDATE ... RETURNING auth_epoch and a real local-D1 regression. Exact-head CI and explicit security review are pending; review requested in PR comment #7865483440.
- PR base remains 0585fea76ab3b957595946a0a293020cf2a555dc while main is 52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5. Re-sync to current main and rerun exact-head validation before merge.
- No production Worker deploy or D1 migration/restore was performed. Gate 0 remains NO-GO.



## Run 338 — exact-head PR validation — 2026-12-19T18:27:04+07:00

- PR #133 current head `56e146e797cb518d01d3069f8b0b8d98b1415fb8` is 46 commits ahead and 0 behind current main `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`.
- GitHub Actions Biner CI run #2160 / `50481030140`: SUCCESS. Source pack PASS; `npm run check` PASS; full migration history applied only to isolated local D1; `npm test` 428/428 PASS, 0 failed, 0 skipped.
- Deploy existing BINER Worker job: SKIPPED. This CI does not prove production deployment, Owner readiness, production D1 migration or restore/rollback.
- Seven inline review threads resolved; general Codex review reports no major issues on 56e. Explicit security review requested against exact 56e head and remains pending.
- Gate 0 remains NO-GO.


## Run 339 — current CI and restore readiness — 2026-12-19T19:22:50+07:00

- Current main commit `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5` has GitHub Actions push run #2146 / `50468845076` SUCCESS.
- PR #133 exact head `56e146e797cb518d01d3069f8b0b8d98b1415fb8` has CI run #2160 / `50481030140` SUCCESS: source pack, `npm run check`, full migrations on isolated local D1, and 428/428 tests; production deployment SKIPPED. Seven inline threads resolved; explicit security review pending.
- Cloudflare D1 Time Travel bookmark GET succeeded. No production restore or Worker rollback was executed; restore plan/entitlement and post-0028 rollback compatibility remain unverified.
- Production migration head remains 0028 and Worker v89 remains at 100%; no deployment or D1 mutation.
- Evidence: `docs/gate0/evidence/run339-current-main-live-d1-auth-market-20261219.md`.


## Run 340 — production snapshot export and isolated restore rehearsal

Workflow: [run #12 / 50494742301](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50494742301), current main `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`.

- Production D1 export was read-only. Export file: 53,243 bytes; SHA-256 `858a8ee3ccc54ecbfbddbd353aef895f5fbcdd96636f01f999c5e21537e9fd43`.
- Snapshot was restored only into isolated local D1. Current main migrations 0029–0033 applied successfully; no remote migration or DML was run.
- Verifier results: `BACKUP_RESTORE_VERIFIED=PASS`, `RESTORED_LOCAL_MIGRATION_HISTORY=PASS`, `RESTORED_LOCAL_INTEGRITY_CHECK=PASS`, `RESTORED_LOCAL_FOREIGN_KEYS=PASS`, `CANONICAL_KOIN_SYMBOL_SCHEMA=PASS`, `KOIN_MAX_STAKE_50000=PASS`, `BATCH_POLICY_RETIREMENT=PASS`, `GLOBAL_WINRATE_SEED_50=PASS`.
- Restored snapshot counts: 1 Global policy / 1 active Global policy; 5 users; 1 active privileged actor; Koin accounts 0; ledger 0; rounds 0.
- Full restored-clone regression: `npm run check` PASS; `npm test` PASS 422/422, 0 failed, 0 skipped. Temporary production/local SQL exports were deleted by the workflow cleanup step.
- Scope limitation: this verifies a current production export and local restore/migration rehearsal. It does not prove Cloudflare point-in-time backup restoration, production D1 restore, or Worker rollback. Those remain unverified.

No production D1 writes, migrations, user/account/ledger/round mutations, Worker deployment or traffic changes occurred.


## Run 341 — PR #133 exact-head validation status — 2026-12-19T21:01:01+07:00

- PR #133 head: `ccdb4546fd6702b94c4e5223200d383e355a8dc5`.
- Actions run #2164 / `50495983127`: job `validate` remains IN PROGRESS. Source packing, dependency installation and full migration history on isolated local D1 have completed successfully; the `Validate source and regression tests` step is still running.
- No `npm run check` or `npm test` pass is claimed for this new head until the validation step completes. No production deployment job was triggered by this candidate update.
- Previous exact-head PR #133 run #2162 passed 428/428 tests, but that result does not cover the new Run 341 rate-limit ordering change.
- Production Worker v89/D1 0028 remain unchanged. Gate 0 remains NO-GO pending candidate validation/security review, production parity, Owner readiness, public baseline, market entitlement and rollback/live acceptance.

## Run 342 — main CI and PR #133 candidate validation

- Current main commit `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`: Actions run `50468845076` PASS; source pack, `npm run check` and `npm test` PASS, 422/422 tests; production deploy job SKIPPED.
- `package.json` defines `check` and `test`; no build/lint/typecheck script is present.
- PR #133 old exact head `ccdb4546fd6702b94c4e5223200d383e355a8dc5`: run `50495983127` FAIL, 3/429 tests. Candidate fix commit `696f9b4f0ef4b7e0b489d23f246167a55cacbfde`; new exact-head run `50499708022` IN_PROGRESS at capture. No pass claimed yet.
- Public HTTP/screenshot revalidation and Cloudflare PIT restore/Worker rollback/live acceptance remain incomplete. No production deploy was triggered.

## Run 342 supplemental — production snapshot restore rehearsal

- Existing workflow `.github/workflows/biner-gate0-production-restore.yml` was triggered on `audit/gate0-v11` by the existing restore trigger file. Actions run `50500269060` completed the production snapshot export (read-only), local D1 restore, local application of migrations 0029–0033, and the restored-clone integrity/migration/Global-policy verifier successfully.
- The workflow's final current-main source and regression step remained IN_PROGRESS at capture; full workflow completion is not claimed.
- Current main has only two workflows: the restore rehearsal and `deploy.yml`. No dedicated Worker rollback rehearsal workflow exists. `deploy.yml` explicitly requires a separate `WORKER_ROLLBACK_VERIFIED: PASS` evidence file before production release.
- PR #133 candidate head `6eb291df2c67f8d79d59b7b5d2059bd1f7144a85` has Actions run `50500180376` IN_PROGRESS after repairing the remaining test structure/assertion failure. No pass claimed.

## Run 342 supplemental — PR #133 exact-head CI PASS

- Candidate head `6eb291df2c67f8d79d59b7b5d2059bd1f7144a85`; Actions run `50500180376` PASS: `npm run check` and `npm test`, 429/429, 0 failures, 0 skipped. Production deploy job SKIPPED.
- Candidate branch is 52 commits ahead of current main and 0 behind; it includes the current main baseline. PR #133 remains open and has no independent APPROVED security review.
- Restore workflow run `50500269060` passed the isolated local restore/migration verifier; its final current-main source/test step remained IN_PROGRESS at capture.

## Run 342 final — production snapshot restore rehearsal completed

- Actions run `50500269060` SUCCESS. Production D1 export was read-only; isolated local restore and current-main migrations passed the verifier: integrity, foreign keys, canonical symbols, 50,000.00 Koin cap, BATCH_QUOTA write retirement and Global 50.00% seed all PASS.
- Restored local clone reports 1 active Global policy row, 5 users, 1 active privileged actor, and 0 Koin accounts/ledger/rounds. Snapshot SQL files were removed from ephemeral runner storage.
- Same workflow source/regression step: `npm run check` PASS and `npm test` PASS 422/422, 0 failures, 0 skipped. Full workflow SUCCESS.
- This is a local restore rehearsal only. Cloudflare PIT restore and Worker rollback remain unverified; no production migration or deploy occurred.



## Run 343 — exact-head CI and release guard refresh (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- Main CI run #2146 / `50468845076` at main SHA `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`: success; 422/422 tests; production deploy skipped.
- Existing backup/restore workflow #13 / `50500269060` on `audit/gate0-v11`: success on isolated/local D1. It is not a production restore and does not prove a Worker rollback.
- PR #133 exact-head CI #2166 / `50500180376`: success; 429/429 tests; production deploy skipped. Independent security review remains pending.
- `package.json` scripts include `check` and `test`; no separate `build`, `lint` or `typecheck` script. `.github/workflows/deploy.yml` requires explicit Gate 0 GO, backup/restore PASS, Worker rollback PASS, Owner preflight and release approvals before production migration/deploy.



## Run 343 — exact-head CI and release guard refresh (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- Main CI run #2146 / `50468845076` at main SHA `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`: success; 422/422 tests; production deploy skipped.
- Existing backup/restore workflow #13 / `50500269060` on `audit/gate0-v11`: success on isolated/local D1. It is not a production restore and does not prove a Worker rollback.
- PR #133 exact-head CI #2166 / `50500180376`: success; 429/429 tests; production deploy skipped. Independent security review remains pending.
- `package.json` scripts include `check` and `test`; no separate `build`, `lint` or `typecheck` script. `.github/workflows/deploy.yml` requires explicit Gate 0 GO, backup/restore PASS, Worker rollback PASS, Owner preflight and release approvals before production migration/deploy.


## Run 344 supplemental — Owner race regression and current candidate

- Test-only commit `bc0680487064727aafc1c7a4f8c2e42859c9127e`, CI #2167: reproduced stale Owner freeze (HTTP 200 after Owner session revocation; expected 401). Two bootstrap tests were blocked by an invalid synthetic key fixture, not by the worker; fixture was corrected to random 32-byte hex.
- Fix candidate `0124fb50fcfda9bad6eebcf46a36495808dd308a`; current PR #133 head `c223ab0a033a82e5589ff2103ddaaa64d251c629`. CI #2169 is pending. No local or production deployment test is claimed.


## Run 344 supplemental — current PR #133 CI validation

- Head `c223ab0a033a82e5589ff2103ddaaa64d251c629`; CI #2169 / `50513163390` succeeded: `npm run check` PASS, `npm test` PASS **433/433**.
- Full migration history through 0034 was applied to isolated local CI D1; production D1 unchanged.
- Existing Worker deployment job was skipped. No production release or rollback rehearsal is claimed.
- Exact-head independent Codex review remains unavailable because code-review usage limit was reached.

## Run 346 — exact-head Owner candidate CI and release boundary (2026-12-20)

- PR #133 head `c223ab0a033a82e5589ff2103ddaaa64d251c629`, current-main comparison 55 ahead / 0 behind.
- Actions #2169 / run `50513163390`: validation job SUCCESS; source pack, full isolated D1 migration history, `npm run check`, and `npm test` step succeeded. Production Worker deploy job SKIPPED.
- This run did not execute a local npm test suite. It verified the exact-head GitHub Actions result and read-only production state only.
- Restore workflow is present but no production snapshot export/restore run or Worker rollback rehearsal is evidenced here. Gate 0 remains NO-GO.

## Run 346 — official Worker rollback and D1 recovery semantics

- Cloudflare's Workers rollback documentation states that rollback creates a new deployment using the selected Worker version and does not change connected resources; it warns that old code can fail when the D1 schema changed between versions. Therefore Worker rollback and D1 restore are separate recovery controls, and v88/v89 rollback compatibility must be proven against the live schema before release. Source: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ (updated 2026-11-19). <https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/>
- Cloudflare D1 Time Travel is automatically available and supports point-in-time recovery within the plan's retention window, but the existence of Time Travel or a bookmark is not a successful restore rehearsal. Source: https://developers.cloudflare.com/d1/reference/time-travel/ (updated 2026-12-08). <https://developers.cloudflare.com/d1/reference/time-travel/>
- No production restore or Worker rollback was performed in this run. Restore/rollback acceptance remains NO-GO.

## Run 347 — exact-head CI and restore trigger (2026-12-20T01:23:12+07:00; Asia/Jakarta)

- PR #133 exact-head Actions #2169 / `50513163390` succeeded: `npm run check` PASS; `npm test` PASS 433/433; isolated D1 migrations through 0034 passed; production deploy job SKIPPED.
- Current main Actions #2146 validation succeeded; production deploy job SKIPPED.
- The existing audit-branch restore trigger was refreshed. Its workflow exports production D1 read-only, restores and migrates only isolated local D1, verifies the clone, runs source/check/test and deletes temporary SQL. Result pending.
- This workflow does not test Worker rollback. No production restore/write or Worker deployment/rollback occurred. Gate 0 remains NO-GO.

### Run 347 restore workflow progress

- Audit-branch restore workflow #14 / run `50524594749` is running. Completed successfully: production D1 read-only export, isolated local restore, current-main migration application, and restored-clone integrity/migration/Global-policy verifier. The final source/check/test step is still IN_PROGRESS; no conclusion is claimed yet.
- The workflow checks out current main and therefore validates the current-main migration set (through 0033), not candidate-only migration 0034. PR #133 exact-head CI separately validates migration 0034 and 433/433 tests.
- Worker rollback rehearsal remains unverified.

### Run 347 restore workflow final result

- Workflow #14 / run `50524594749` **SUCCESS**. Read-only production D1 export succeeded; isolated local restore and current-main migration application succeeded; restored-clone integrity/migration/Global-policy verifier passed; `npm run check` passed; `npm test` passed 422/422; temporary SQL files were deleted.
- No production D1 write, remote restore, Worker deployment or Worker rollback occurred. D1 snapshot-export/local-restore rehearsal is PASS; remote replacement restore and Worker rollback remain BELUM DIKETAHUI.
