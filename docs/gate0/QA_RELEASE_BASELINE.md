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
