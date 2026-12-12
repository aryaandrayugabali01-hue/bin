## Run 11B — isolated legacy A/B test coverage inspected — 2026-12-12T00:36:59.010+07:00

PR #32 branch fix/gate0-owner-bootstrap-session (not merged/deployed) contains these synthetic tests:

- tests/gate0-account-ownership.test.mjs, blob 7b1e2837eace3177c7b2e75e20856f65f6b05b95: A/B sessions receive only their own wallet rows, transaction/ledger history and position history; profile PATCH ignores a foreign client userId; MOU list is session-scoped and a foreign MOU signing ID returns 404.
- tests/gate0-member-owner-isolation.test.mjs, blob 97409ad084822fcd4784c22194dde5f97d4cdcdd: A/B wallet, notification, MOU, position and auth-profile isolation; foreign notification/MOU IDs return 404 without writes; foreign user_id query parameters do not change the session owner; profile update binds to the session user.
- tests/gate0-extended-ownership.test.mjs, blob 38e86f6d5749e1f1bc142b2717dec7bfca9d6e6d: A/B deposits, withdrawals, exchange, ledger and positions; wrong-role tokens are rejected across Admin/Owner route namespaces, including wallet adjustment, Admin settlement and Owner proof/system/admin routes.
- tests/owner-bootstrap-runtime.test.mjs, blob 076ba9d5771f5b06827b32b818bb3a0dfe928546: Member-session bootstrap, separate Owner cookie, same-member recovery, atomic rollback on audit/session failure, invalid key, wrong cookie, Admin-role rejection, existing Owner guard and dedicated credential mode.
- tests/owner-scope.test.mjs and tests/owner-admin-management.test.mjs are source/UI contract tests for Owner global monitoring/pause and Admin account lifecycle; they do not replace runtime A/B testing of privileged target mutations.

Coverage boundary: these tests are isolated legacy asset/API fixtures, not production access and not Koin tests. No valid-Admin A/B test was found for body.userId targeting in POST /api/admin/wallet/adjust; the current wrong-role test only proves a Member/Owner cannot invoke the route. No Koin round, Koin ledger, Koin statistics, Koin notification or Admin Winrate target-isolation test exists in this PR. The privileged target matrix and all Koin-specific isolation remain open.

---

## Run 11 — Admin/Owner target ownership refinement — 2026-12-12T00:35:34.387+07:00

Current main source blobs: src/index.js 3404333204784e93bfa5aaba4bcc00dd12041dae; src/ui.js 69928dc7dc539207d15e042b90d11c15574256d0.

- Session identity is server-derived in currentUser() (src/index.js:239-251); requireUser() and requireRole() are at lines 253-260. Admin and Owner namespace cookies are selected at line 1092 and the namespace role gate is at lines 1506-1507.
- Owner global access is intentionally privileged: wallet/activity/system/audit and proof reads span all Member records. These endpoints are not Member resource-owner endpoints and require Owner-only route tests.
- Admin global access is intentionally privileged for trade settlement, MOU, overview, account/user, deposit/withdrawal, positions and audit operations. Resource IDs are taken from path parameters and target rows are fetched server-side for the settlement and user-status handlers.
- The legacy POST /api/admin/wallet/adjust takes body.userId as an Admin-selected target, not as the acting identity. Its handler does not show a target-role predicate; verify User-vs-Admin/Owner target behavior with synthetic QA accounts before any future reuse. It is an economic-asset adjustment route and cannot serve as Koin provisioning.
- POST /api/admin/users/:id/status blocks self-targeting and refuses targets whose role is not user. Owner Admin-management routes restrict targets to role admin and prevent removal of the last active Admin.
- The Owner bootstrap defect remains on production main: the selector at src/index.js:1092 chooses biner_owner_session for /api/owner/bootstrap, while the handler at line 1492 expects the Member session that it will promote. PR #32 contains the correction and synthetic regression suite (390/390), but remains draft/unmerged; production still has no Owner identity/guard row and lacks the Owner/bootstrap secret bindings.
- Koin-specific A/B account ownership, round/log/ledger/statistics/notification resource-ID tampering, and Admin Winrate target isolation remain NOT TESTED because those APIs/tables do not exist on main. Existing legacy A/B tests do not close this gap.

---

## Current execution refresh — 2026-12-11

- Member sessions are hashed before storage and resolved through the server session table; Member endpoints derive owner IDs from the resolved session user. Admin and Owner use separate cookies and role namespaces. PR #32 synthetic A/B tests cover wallet, transaction/ledger, deposit/withdrawal/exchange, positions, notifications, MOU, profile mutation, foreign resource IDs, and wrong-role access; CI #426 passed.
- Main production still has the Owner bootstrap cookie-selection defect: `/api/owner/bootstrap` is routed through `biner_owner_session` before an Owner exists. PR #32 fixes this with Member-session authentication, active-user role restriction, one-time guard, atomic guard/role/audit/session batch, and a separate Owner cookie. PR #32 remains draft and undeployed.
- Current production evidence: 4 users (1 Admin, 3 Member), zero Owner guard rows. Worker secret names do not include `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD`. Therefore production Owner bootstrap/login remains unprovisioned; no secret values were read or changed.
- Koin A/B isolation cannot be tested yet because Koin endpoints/tables are absent. Existing legacy isolation tests do not prove Koin ownership, Koin resource-ID tampering, or Admin policy target scoping.


---

# Authentication and Account Isolation Audit

**Source:** `src/index.js`, current production D1 SELECT results, existing auth/role tests list.

## Current account snapshot

Read-only production query:
- 1 active Admin.
- 3 active Users.
- 0 Owner.
- `owner_guard` count 0.
- No PII or credential values are reproduced in this report.

## Authentication implementation observed

- Session cookie token is hashed before lookup.
- `currentUser()` joins `sessions` and `users`, requires session expiry later than current time and `users.status='ACTIVE'`.
- `requireUser()` returns 401 `UNAUTHENTICATED` if no valid session.
- Cookie namespaces are separate for member/admin/owner paths.
- `requireRole()` enforces Admin vs Owner route groups.
- Password update verifies current password, requires new password length 10–128, revokes old sessions and issues a replacement session.
- Registration/login use authentication attempt throttling.
- Google identity table `auth_identities` exists and OAuth start/callback routes are implemented.

## Resource ownership checks observed

Examples of user-bound server-side identity:
- `GET /api/wallet`: wallet rows queried using session-derived `user.id`.
- `GET /api/transactions`: ledger/deposit/withdrawal/exchange/position queries bind session `user.id`.
- `GET /api/trading/positions`: positions filtered by session `user.id`.
- `GET/POST /api/notifications`: notifications scoped to session `user.id`.
- `GET /api/mous`, `POST /api/mous/:id/sign`: row query binds both document ID and session user ID.
- `GET /api/dipay/invoices/:id/status`: deposit/invoice query binds invoice ID and session user ID.

Admin/Owner endpoints are role-gated at the common `/api/admin/*` and `/api/owner/*` prefix gate.

## Critical gaps / not established

- No Owner account currently exists; `owner_guard` is empty.
- Owner initialization requires `BINER_BOOTSTRAP_KEY`; whether the corresponding Worker secret is configured is BELUM DIKETAHUI. Never expose secret values.
- Complete A-vs-B account resource tampering tests were not run for every route/resource type.
- No Koin round, log, Koin balance or Koin ledger endpoints exist to test ownership isolation.
- Authentication recovery/reset/credential rotation end-to-end coverage in production is BELUM DIKETAHUI.
- Role enforcement for every specific Admin/Owner route should be covered by negative tests; existing repository tests include `role-isolation.test.mjs`, `owner-scope.test.mjs`, `admin-owner-controls.test.mjs`, `control-login-flow.test.mjs`, but test names alone are not proof of all route coverage.
- User-facing Member notification view uses generic notification subsystem, but Koin event-type mapping and dedup semantics are not proven.

## No provisioning performed

No User/Admin/Owner accounts, sessions or secrets were created or modified. No PII, password hashes, tokens or secret values were read into the report.

## Live Worker credential-name inventory — 2026-12-11T03:32:41.735+07:00

Cloudflare read-only GET /accounts/{account_id}/workers/scripts/biner/secrets returned only these secret names:

- ADMIN_PASSWORD
- ADMIN_USERNAME
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET

The live Worker settings response also shows the existing D1 binding DB and those four secret bindings. No secret/binding named OWNER_USERNAME, OWNER_PASSWORD, or BINER_BOOTSTRAP_KEY was present in the inspected live configuration. Secret values were not requested or read.

Source confirmation: src/index.js lines 1492–1503 implement POST /api/owner/bootstrap; the handler checks env.OWNER_USERNAME/env.OWNER_PASSWORD and requires env.BINER_BOOTSTRAP_KEY to match a supplied key of at least 32 characters before attempting the one-time owner_guard insert. The current production D1 has zero Owner users and zero owner_guard rows. Therefore Owner bootstrap readiness is NOT CONFIGURED / NOT PROVEN from the live binding inventory; no bootstrap or provisioning request was attempted.

Session enforcement source was rechecked at src/index.js lines 239–258: currentUser() hashes the session cookie, joins the session to its user, requires an unexpired session and ACTIVE user; requireRole() rejects roles outside the route's allowed set. This confirms the shared gate mechanism, not exhaustive resource-ID tampering safety for every endpoint.

No users, credentials, sessions, roles, secrets or personal records were changed or exposed.

## Additional role and target-ownership review — 2026-12-11

Source reviewed: main `src/index.js`, lines 1492–2096.
- The common Admin/Owner route prefix gate enforces `requireRole(user, ['admin'])` for `/api/admin/*` and `requireRole(user, ['owner'])` for `/api/owner/*`. Unauthenticated requests are rejected earlier by the shared session gate.
- Owner bootstrap is a separate exceptional path before the common Owner prefix gate. It requires an already authenticated Member session plus a valid server-side bootstrap secret unless Owner username/password login is configured. Production Worker binding inspection did not show the required Owner variables; D1 Owner count and owner_guard rows are both zero. Readiness remains NOT CONFIGURED / NOT PROVEN; no attempt was made.
- Admin target management is role-gated and constrained: user-status change only targets role=user, rejects the acting Admin and rejects roles other than user; Admin-wallet adjustment intentionally receives a target `userId` from the Admin UI and is a cross-user administrative mutation, protected by Admin role/idempotency/audit rather than Member self-ownership.
- Owner Admin-account create/delete and global system pause are separately Owner-gated. Owner can view global wallet, activity, proof and audit resources by design. Admin and Owner audit scopes differ.
- This does not prove route-by-route authorization tests, resource UUID tampering resistance, or absence of IDOR in every proof/MOU/admin target route. A/B tests remain not executed.
- Koin account isolation is not implementable/testable from current production schema because no Koin rounds, balances, ledger, logs, statistics or winrate policy resources exist yet.

Boundary: source reviewed read-only; no sessions, users, roles, bootstrap secrets, balances, ledgers or production records were modified.


## Session and account creation details — source inspection

- Member registration currently creates zeroed rows for each legacy asset in the `ASSETS` constant along with the user and session. This is legacy wallet initialization and is not a Koin account/balance implementation.
- Member session cookie is HttpOnly, Secure, SameSite=Lax and defaults to 7 days. Admin session is 2 hours with Lax; Owner session is 4 hours with Strict. Sessions are stored by token hash, not raw cookie token.
- Authentication attempts are tracked by IP/identifier keys. The source throttles repeated failures and can return 429 `RATE_LIMITED`; password input validation differs between Member registration (6–128 chars) and managed Admin creation (10–128 chars).
- Owner control-login source returns 503 `CONTROL_LOGIN_NOT_CONFIGURED` if no Owner credentials are configured. Live Worker binding inventory did not show those credentials, so no Owner login readiness is evidenced.
- Existing application-wide `system_control` pause is enforced before standard route dispatch; it is separate from the ZIP's required Winrate GLOBAL pause policy.
- The helper's explicit response headers include security headers, but complete CORS/preflight policy remains BELUM DIKETAHUI.
- No authentication, account creation, or session endpoint was invoked during this audit.


## Fresh live Worker binding verification — 2026-12-11T04:23:36+07:00

Cloudflare read-only `GET /workers/scripts/biner/settings` returned binding names/types only:

| Binding name | Type |
|---|---|
| `ADMIN_PASSWORD` | `secret_text` |
| `ADMIN_USERNAME` | `secret_text` |
| `DB` | `d1` |
| `GOOGLE_CLIENT_ID` | `secret_text` |
| `GOOGLE_CLIENT_SECRET` | `secret_text` |

The separate secret-name endpoint returned the same four secret names. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the current Worker binding inventory. Secret values were never requested or read.

Source lines 1492–1503 of main `src/index.js` show Owner bootstrap requires either configured Owner username/password or `BINER_BOOTSTRAP_KEY`; production D1 currently has zero Owner users and zero `owner_guard` rows. Therefore Owner login/bootstrap is not configured/proven in the live Worker configuration. No account creation, login attempt, bootstrap request, or provisioning action was performed.


## Existing automated test scope review — 2026-12-11T04:24:20+07:00

The following test files were inspected at main SHA `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`:

- `tests/role-isolation.test.mjs`: two runtime tests reject wrong-portal cookies and requests without a session. The D1 object is a mock that fails if protected queries are reached. These tests do not authenticate two valid User accounts or attempt cross-account resource-ID substitution.
- `tests/user-runtime.test.mjs`: five runtime tests use an in-memory/mock D1 and a single synthetic User identity; they cover missing-session rejection and legacy wallet/position response behavior, not A-vs-B ownership.
- `tests/owner-scope.test.mjs`: six source-marker/UI assertions for Owner routes and controls; not an authenticated database isolation test.
- `tests/admin-owner-controls.test.mjs`: ten source-level assertions for separate session namespaces, role controls and legacy Admin/Owner behavior; not a full per-endpoint IDOR matrix.

No valid A/B authenticated session pair or two-account resource-tampering test was found in these inspected tests. This confirms the current coverage gap; it does not prove an exploitable IDOR. A/B ownership validation remains a critical Gate 0 task and must use isolated QA fixtures, not production user records.


## Source-path and test-coverage correction — 2026-12-11T05:23:22+07:00

### Existing notification A/B isolation test found

A reinspection of the full test directory corrected the earlier overbroad statement that no cross-account resource-ID test exists.

- tests/notifications-runtime.test.mjs (blob SHA 3d11c0b4edf99eafdb81a9b22d8d26c63e61d354) creates User A's valid Member session and a mock D1 notification row owned by another synthetic account.
- Its runtime assertions verify GET returns only User A's notifications, marking A's notification does not mutate the other account's row, attempting to mark the other account's notification ID returns 404, and mark-all only updates A's rows.
- This is valid, resource-specific mocked-D1 isolation coverage for notifications. It is not a live production test, not a two-session A/B test, and does not prove isolation for balances, profile, rounds, logs, statistics, Koin history or other resource IDs.
- tests/user-runtime.test.mjs still uses one synthetic User for wallet, transactions and positions. tests/role-isolation.test.mjs checks wrong-portal and missing cookies, not A/B ownership. Existing deposit, settlement and other runtime tests primarily exercise one synthetic account.
- Therefore the accurate status is: **notifications A/B resource isolation = PARTIAL/PASS in mock runtime; remaining resource ownership matrix = NOT TESTED; overall Gate 0 account-isolation criterion = NO-GO**.

### Owner bootstrap source-path defect

The current main source chooses biner_owner_session for every /api/owner/* path and calls requireUser before the POST /api/owner/bootstrap handler (src/index.js:1088–1093). The bootstrap handler then expects to promote a non-Owner user after validating BINER_BOOTSTRAP_KEY (src/index.js:1492–1503), but a normal Member session is stored in biner_session. The ordinary Member login path therefore cannot reach this bootstrap handler with its standard cookie. The special bootstrap handler also has no explicit requireRole guard; currentUser validates token hash, expiry and ACTIVE status but not role. This is a source-level defect/risk, not a runtime exploit finding. No bootstrap request or production session was used.

Live Worker settings at this execution still expose binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, DB, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. D1 read-only counts show no Owner user and no owner_guard row. Secret values were never read.

### Same-origin API transport

The UI api helper at src/ui.js:3378 calls relative fetch(path) with credentials=include. Worker CORS_HEADERS at src/index.js:54–61 contains security headers only; no Access-Control-Allow-* header, explicit OPTIONS route or Origin validation was found. First-party same-origin calls are the observed client contract; cross-origin browser API use is not supported/proven. Google OAuth and Dipay callback are the identified external integration entry points.

Nine source assertions passed (9/9) for session-derived identity, role cookie selection, bootstrap path ordering/guard, CORS absence, same-origin fetch, absence of Koin API endpoints and package scripts. These checks do not substitute for authenticated A/B endpoint tests.


## Source isolation verification refresh — 2026-12-11T06:24:41+07:00

Fourteen bounded assertions against current main passed 14/14: session token/user join, requireUser, Member wallet/profile/password/transaction/notification/MOU scoping, Admin/Owner role dispatch, Owner bootstrap ordering/cookie namespace, legacy route alias, absence of Koin routes, and same-origin UI fetch.

This does not close the A/B acceptance matrix. The existing notification mock-runtime test is the only confirmed cross-account resource slice. Wallet/balance, transactions/ledger, positions/rounds, profile, statistics, Koin history and remaining direct resource-ID tampering lack equivalent A/B coverage. No live user sessions or production records were used. Owner bootstrap remains blocked by route/cookie mismatch and absent Owner secret names.


## A/B ownership matrix refresh — 2026-12-11T07:28:58+07:00

Current main source blob: `src/index.js` SHA `3404333204784e93bfa5aaba4bcc00dd12041dae`. Source inspection confirms session-derived ownership on Member routes:

| Resource | Source evidence | Existing test evidence | Current result |
|---|---|---|---|
| Wallet/balance | `walletRows(env,user.id)`, helper binds `userId` to `wallets WHERE user_id=?` (lines 352–355, 1132–1134) | `user-runtime.test.mjs` is single-user fixture; its `all(sql)` mock does not accept/assert bind args | Source-scoped; A/B runtime test newly added, CI pending |
| Transactions/ledger | All five history queries bind `user.id` (lines 1171–1176) | Same single-user mock limitation | Source-scoped; A/B runtime test newly added, CI pending |
| Positions | `WHERE user_id=?` bound to `user.id` (line 1399) | Single-user fixture only | Source-scoped; A/B runtime test newly added, CI pending |
| Profile | PATCH and password lookup/update bind `user.id` (lines 1115, 1123–1127) | No dedicated two-user profile runtime test found | Source-scoped; A/B mutation test newly added, CI pending |
| MOU | List filters by `user_id=user.id`; detail/sign SELECT and UPDATE include both `id` and `user.id` (lines 1231–1252) | Existing MOU tests are mainly static/flow assertions | Source-scoped; list and foreign-ID rejection tests newly added, CI pending |
| Notifications | SELECT/UPDATE all include `user.id` (lines 1263–1284) | `notifications-runtime.test.mjs` tests User A vs User B, foreign ID returns 404, and mark-all isolation | Mock A/B PASS |
| Statistics/Koin history | No corresponding current Koin endpoints or persistence tables | No runtime tests possible against absent endpoints | **BELUM DIKETAHUI / absent implementation** |

A new isolated test file was committed to the existing QA PR branch:
- File: `tests/gate0-account-ownership.test.mjs`
- Commit: `f816407d5aa7e409ada6da66404fb8c9f8d0a765`
- PR: [#31](https://github.com/aryaandrayugabali01-hue/bin/pull/31)
- It creates synthetic User A/User B sessions and fixtures, then tests wallet rows, transaction/ledger history, positions, profile mutation ignoring a client-supplied foreign `userId`, MOU list scoping, and foreign MOU identifier rejection.
- The test is isolated from production data and does not call the production Worker or D1.
- GitHub Actions check run `149636512875` was **in progress** at the time of this audit refresh; its result must be verified before treating this added coverage as passing.

The current main test gap remains real production A/B runtime validation and coverage of every protected resource family. A passing synthetic test would close only the listed mock-runtime slices, not prove live production authorization. Admin/Owner global target-resource operations remain separately protected by role gates and are not Member self-service ownership routes.


## A/B CI failure analysis and correction — 2026-12-11T07:28:58+07:00

The first CI execution of the new synthetic A/B suite was run #344 (commit `f816407d5aa7e409ada6d8f0a765` is recorded separately below as the exact commit `f816407d5aa7e409ada6da66404fb8c9f8d0a765`). Result: 383/384 tests passed. The only failure was the transaction-history assertion: the implementation intentionally merges position-derived history rows into `/api/transactions`, while the test expected only the ledger row. The actual output contained the correct same-user position and ledger rows; no foreign-account row appeared. The other four new A/B tests (wallet, positions, profile, MOU) passed.

The test expectation was corrected to include the owning user's position record and ledger record, sorted for stable comparison. Correction commit: `e75a44d44501e1c1415d052e1bdb2ad1562039c3`. The new head is present on the QA branch and PR #31. A new successful CI result for this corrected commit has not yet been observed. Therefore A/B coverage remains **PENDING CI**, not PASS.


## Corrected A/B test result — 2026-12-11T07:35:11+07:00

The corrected two-account test suite now passes in PR #31 CI run #346:
- Head commit: `613ca5366a4eaa36de8d3dd0fd38f68816775f80`.
- Validation job: `149637537567`, conclusion SUCCESS.
- Test summary: 384 passed, 0 failed.
- Five new synthetic A/B tests pass for wallet, combined transaction/ledger history, position history, profile mutation with foreign `userId` ignored, and MOU list/foreign-ID rejection.
- Existing notification A/B test remains covered by the same full suite.
- Local D1 migration step also passed; production deploy job was skipped.

This is a **PASS for the listed synthetic Worker/D1 fixture paths only**. It is not a live production A/B penetration test and does not cover Koin rounds, Koin ledger, statistics, per-user policy visibility, or production data isolation. Gate 0 ownership remains PARTIAL until those resources exist and are tested.


## Final CI confirmation and branch integrity — 2026-12-11T07:36:50+07:00

- PR #31 current QA head: `87b72218a2654d74e298b1b9e8b5fb5b3573c6c5`.
- GitHub Actions run #347: SUCCESS; validation job `149638498937`; `npm run db:local` passed on isolated local D1; `npm run check && npm test` passed 384/384; production deployment job `149638798625` was SKIPPED.
- The technical design document was explicitly downgraded to a draft proposal and now marks unit scale, provisioning grant, outcome timing, stale PROCESSING threshold, Cron cadence, schema names, API names and Owner grants as unapproved/unknown until reconciled with the authoritative ZIP.
- Audit branch head: `c04e15fe0b176d9494287ad5032c03d9eceb631d`. A tree comparison against current `main` confirms the audit branch changes only the 12 `docs/gate0/*.md` deliverables; no source, tests, workflow, public/auth or application assets are changed on that branch.
- Current `main` remains `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`. Production Worker deployment/version/traffic and D1 were not changed.
- Gate 0 remains **NO-GO**. Passing QA fixtures and local migration validation do not create missing production Koin schema/API/outcome, do not prove live public HTTP/SHA-256, and do not replace backup/restore or rollback drills.

## Synthetic A/B test result — final CI verification, 2026-12-11T08:31:36+07:00

The current QA evidence is stronger than the earlier pending notes above. PR #31 run #347 completed successfully on head `87b72218a2654d74e298b1b9e8b5fb5b3573c6c5`: 384 tests passed, 0 failed; isolated local D1 migrations passed; production deploy job was skipped.

The dedicated fixture file `tests/gate0-account-ownership.test.mjs` (QA PR branch, blob `7b1e2837eace3177c7b2e75e20856f65f6b05b95`) creates separate hashed sessions for synthetic User A and User B and proves these current legacy Member-handler slices:
- Wallet response returns only the current session owner's wallet rows.
- Transaction history returns only that owner's ledger and position-derived rows.
- Position history returns only that owner's positions.
- Profile PATCH ignores a client-supplied foreign `userId` and updates only the session owner.
- MOU list is owner-scoped and a foreign MOU identifier is rejected with 404 without mutating the foreign record.
- Existing `tests/notifications-runtime.test.mjs` separately proves notification A/B isolation and foreign notification ID rejection.

**Result:** PASS for the listed synthetic mock-D1 runtime slices only. The previous pending-CI statements in this report are superseded by run #347.

Still PARTIAL / NO-GO:
- These are isolated synthetic fixtures, not live production A/B sessions or penetration tests.
- No Koin round, Koin balance/ledger, statistics, or policy-visibility endpoint/table exists to test.
- Admin/Owner global target-resource authorization and resource-ID tampering do not have a complete A/B runtime matrix.
- Owner initialization remains unproven: production has 0 Owner users and 0 owner_guard rows; inspected Worker settings do not expose Owner credential/bootstrap binding names; bootstrap cookie selection mismatch remains.
- Public live HTTP and production auth smoke remain BELUM DIKETAHUI due DNS failure from this runtime.

No production account, session, balance, ledger, or user data was created or modified.


## Owner bootstrap runtime defect — 2026-12-11

### Verified source cause
- Active `routeApi` selected `biner_owner_session` for every `/api/owner/*` path before dispatching the bootstrap handler.
- The one-time bootstrap handler is designed to promote the authenticated Member identified by `biner_session` after validating `BINER_BOOTSTRAP_KEY`. Therefore a normal Member session could not reach its intended bootstrap handler.
- On successful promotion, the previous handler returned no `biner_owner_session` cookie, so the browser remained without the distinct session required by Owner routes.

### Non-production remediation
- PR #32: https://github.com/aryaandrayugabali01-hue/bin/pull/32 (draft, open, unmerged).
- Branch: `fix/gate0-owner-bootstrap-session`; head `aac9943d49074791713a1b0d1e1881b023ea6469`.
- Source change: special-case `POST /api/owner/bootstrap` to authenticate with `biner_session`; permit promotion only for an active `user` role; update the role conditionally; remove the newly-created guard if promotion fails; issue a separate HttpOnly/Secure/Strict Owner cookie after success.
- Added isolated runtime tests for success, owner-cookie separation, wrong/missing key, pre-existing Owner guard, Admin-role rejection, and the dedicated Owner credential path.
- CI run #353 was in progress at documentation time; no test result is claimed until GitHub reports completion.

### Remaining Gate 0 status
- Production Worker still has no verified `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD` binding names in the last inspected configuration snapshot. No secret values were read or changed.
- The PR is not merged and is not deployed. Owner provisioning in production remains unverified and must stay NO-GO until the intended existing secrets are configured through the owner-controlled Cloudflare process and the flow is validated in isolated QA.
- This fix does not add a Koin endpoint, schema, balance, ledger, or outcome engine.


## Owner bootstrap fix CI result — 2026-12-11T09:31+07:00

- PR #32 validation run #353 completed SUCCESS: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48698684406
- Validation job succeeded, including source packing and the `npm run check && npm test` step. The production Worker deploy job was SKIPPED.
- This confirms the Owner bootstrap runtime regression suite passes on the PR branch. No test count is claimed here because the run summary exposed the job conclusion but not the test output line count.
- PR #32 remains draft/open/unmerged. No code has reached `main` or production.
- Production Owner/bootstrap binding names and secret configuration remain unverified; no secret values were read or changed. Gate 0 remains NO-GO.


## Owner bootstrap atomic remediation — PR #32 (candidate only; not deployed)

Source branch: `fix/gate0-owner-bootstrap-session`; PR: [#32](https://github.com/aryaandrayugabali01-hue/bin/pull/32). Latest branch head at this audit: `b67e0e40551e8824e398fcb1c48760fd35c3dbc2`. Base `main` remains `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; PR remains draft/open and is not merged.

The PR now routes only `POST /api/owner/bootstrap` through the authenticated Member cookie, retains the one-time `owner_guard`, requires an active Member role, and issues the distinct Strict Owner cookie after successful initialization. The guard insert, Member-to-Owner role update, audit row, and Owner session insert now execute in one D1 `batch()`; audit/session inserts are gated by SQLite `changes()=1`, and the guard cleanup statement removes a newly inserted guard when the role promotion did not succeed. A same-user stale guard can be recovered; a guard owned by another account remains protected.

New runtime regression coverage includes same-user stale-guard recovery and transaction rollback when audit or Owner-session insertion fails. An isolated in-memory SQLite harness executed five SQL scenarios: fresh bootstrap, same-user guard recovery, conflicting other-owner guard, injected audit failure, and injected session failure. Success/recovery scenarios produced one role promotion, one audit row and one Owner session; conflicting guard made no changes to the target account; injected failures rolled back guard/role/audit/session. This is SQLite semantics validation, not a D1 production or D1-local drill.

CI history: run [#48706220882](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48706220882) failed one test because `tests/audit-context.test.mjs` still expected the pre-batch direct `audit()` call. That assertion was updated in commit `b67e0e4` to verify the request-context JSON and atomic audit SQL. New CI run [#48706344813](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48706344813) is in progress at the time of this report; passing status is not yet established.

Live production readiness remains blocked independently of the code candidate: Cloudflare's active Worker secret-name inventory contains only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. A fresh aggregate D1 SELECT reports 0 active Owner users, 0 `owner_guard` rows, and 0 consistent owner/guard pairs. Secret values were not accessed. No bootstrap request was attempted.

This PR is a non-production remediation candidate. It does not close Owner readiness until CI passes and the existing production Owner configuration is deliberately provisioned/verified through the approved secure change process.

## PR #32 CI verification result — 2026-12-11T10:27+07:00

Latest head `b67e0e40551e8824e398fcb1c48760fd35c3dbc2` completed GitHub Actions run [#48706344813](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48706344813) successfully. The validation job completed `npm run check && npm test`; test summary: **377 passed, 0 failed**. Production deploy job was skipped for the pull-request event. PR #32 remains draft/open, not merged. This verifies the candidate source/tests in CI, not the production Owner secret configuration or live bootstrap path.

## Live Worker identity and role revalidation — 2026-12-11T11:29:29+07:00

The exact GET /workers/scripts/biner/settings response exposes only binding metadata (names/types), and the dedicated GET /workers/scripts/biner/secrets response exposes secret names without values:
- DB: D1 binding.
- ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET: secret_text.
- Plain-text Worker variable map: empty.
- OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY: absent from both binding and secret-name inventories.

The active Worker version is 64, 921bb7a3-0e26-43e5-8f6b-85911d1364c7, at 100% traffic. D1 currently has one active Admin, three active Users, no Owner and zero owner_guard rows. Owner login/bootstrap readiness is therefore not configured or evidenced. No secret values, account records or sessions were exposed.

PR #32 remains draft/open and unmerged. Its earlier source-fix head b67e0e40551e8824e398fcb1c48760fd35c3dbc2 passed CI run #48706344813, with 377/377 tests and production deploy skipped. The new Gate 0 regression file tests/gate0-extended-ownership.test.mjs was added at head c81de4bcbf59665c87920cb4b18c1994b7263b39; its CI result is pending at this report. It adds synthetic A/B transaction-source checks for deposits, withdrawals, exchanges, ledger and positions, plus 12 valid-session wrong-role checks across Admin/Owner route shapes. This is QA-fixture evidence only, not live production authentication evidence.


## Extended Gate 0 CI result — 2026-12-11T11:31:07+07:00

PR #32 head c81de4bcbf59665c87920cb4b18c1994b7263b39 passed [GitHub Actions run #48713513169](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48713513169). The validation job ran npm run check and npm test; **379/379 tests passed, 0 failed**. The production Worker deployment job was SKIPPED. The new A/B transaction-source and wrong-role route tests therefore pass against the non-production branch containing the Owner bootstrap source fix. This remains synthetic test evidence, not a live production account test.

The PR32 diff against main is limited to src/index.js, tests/audit-context.test.mjs, tests/owner-bootstrap-runtime.test.mjs and tests/gate0-extended-ownership.test.mjs. No public page, Member/Admin/Owner UI, workflow, migration or D1 file is changed. PR #32 remains draft/open/unmerged.


## Additional Member ownership coverage — 2026-12-11T05:35:51.202Z (2026-12-11 12:35:51 Asia/Jakarta)

A new synthetic regression test was added on the existing non-production branch `fix/gate0-owner-bootstrap-session`:
- File: `tests/gate0-member-owner-isolation.test.mjs`.
- Commits: `fc4ab2f21bb668c4cf6e963be1feb7e157a19491` (test file), `b24873b8e9f7fe01bd38d30684c1d49a8e33df07` (fixture pause-query support).
- A/B checks cover wallet rows, notification lists, MOU lists, position lists and `/api/auth/me` profile identity.
- Resource-ID tampering: Member A attempts to mark Member B's notification and sign Member B's MOU; expected 404 and zero writes.
- Profile ownership: Member A submits Member B's `userId` in PATCH body; expected SQL binds Member A's server-session ID and audit actor.
- Local `node --check` on the exact test file passed. GitHub Actions has no run for head `b24873b8e9f7fe01bd38d30684c1d49a8e33df07` yet; runtime/CI acceptance is PENDING, not passed.

This is isolated QA-fixture evidence only. It does not establish production A/B sessions, and it does not cover Koin rounds/statistics because those routes do not exist in current main. Existing PR #32 run #48714344758 (384/384) belongs to the previous head `415d8ac7c6d5d0add993fdc19d2d942e67b1ec19`, not this new test.


## Member ownership test CI acceptance — 2026-12-11T05:37:01.795Z (2026-12-11 12:37:01 Asia/Jakarta)

PR #32 head `b24873b8e9f7fe01bd38d30684c1d49a8e33df07` completed GitHub Actions run [#48721532940](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48721532940): overall SUCCESS. The `validate` job passed all steps, including source packing, dependency install, isolated local D1 migration apply, local D1 export/isolated SQLite restore, and `Validate source and regression tests`. The production Worker deployment job was SKIPPED. This run includes `tests/gate0-member-owner-isolation.test.mjs`, so its synthetic A/B wallet/notification/MOU/position/profile and wrong-owner ID cases are CI-verified. Exact test count was not retrievable from the run log endpoint (log blob returned 404); no count is claimed. This remains fixture-based CI evidence, not live production A/B account testing. PR #32 remains draft/open/unmerged.


## Owner bootstrap source-to-deployment proof — 2026-12-11T05:42:03.599Z (2026-12-11 12:42:03 Asia/Jakarta)

Current main `src/index.js` facts:
- `controlLogin()` uses `OWNER_USERNAME` and `OWNER_PASSWORD`; if either is absent it returns 503 `CONTROL_LOGIN_NOT_CONFIGURED` (`src/index.js:544-550`).
- `POST /api/owner/bootstrap` requires an authenticated user session and `BINER_BOOTSTRAP_KEY` with at least 32 characters; otherwise returns 403 `INVALID_BOOTSTRAP_KEY` (`src/index.js:1492-1502`). It writes `owner_guard` and promotes the session user to role `owner` only after the one-time guard insert succeeds.
Active Worker version 64 binding metadata exposes secret names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` only; neither `OWNER_USERNAME`, `OWNER_PASSWORD` nor `BINER_BOOTSTRAP_KEY` is bound. Production D1 has 0 Owner users and `owner_guard` count 0. This proves production Owner login/bootstrap is not configured. No secret values were read or changed. PR #32 is a tested non-production fix candidate but remains open/unmerged; no production auth change occurred.


## Owner bootstrap regression coverage in PR #32 — 2026-12-11T05:42:44.834Z (2026-12-11 12:42:44 Asia/Jakarta)

`tests/owner-bootstrap-runtime.test.mjs` on the existing non-production PR #32 branch covers: authenticated Member bootstrap; separate `biner_owner_session` issuance; Member cookie rejected by Owner session check; interrupted guard recovery for the same Member; atomic rollback of guard/role/audit/session when audit or session insert fails; missing/wrong bootstrap key rejection; missing Member session rejection; Admin-role rejection; already-initialized guard rejection; and dedicated Owner credential mode disabling bootstrap. The PR #32 validation run `48721532940` passed. This proves the synthetic runtime path under QA D1 mocks, not production configuration. Production remains blocked because version 64 lacks `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`; D1 has no Owner user and `owner_guard=0`.


## Member provisioning and credential lifecycle — 2026-12-11T05:45:56.225Z (2026-12-11 12:45:56 Asia/Jakarta)

Current main `src/index.js` evidence:
- `POST /api/auth/register` validates Indonesian phone, optional email, display name, password 6–128 chars; rate-limits by IP; creates an ACTIVE `user` and zero-balance wallet rows for every legacy `ASSETS` code in one D1 batch, then creates a Member session. It does not validate an invite code despite `invite_codes` table existing; `invite_code_used` is stored empty. This is legacy registration, not the final per-player Koin provisioning/allocation mechanism.
- `POST /api/auth/login` accepts email or phone + password, checks ACTIVE status, rate-limits by IP/identifier, and issues a session. Session tokens are hashed in D1; current session lifetime is 7 days; cookie is HttpOnly/Secure/SameSite=Lax.
- `POST /api/profile/password` is an authenticated password change only: verifies current password, requires new password 10–128 chars, deletes the user's existing sessions, and issues a new session. No forgot-password/reset endpoint or recovery-token flow exists in current main. The final package does not define a new password-reset mechanism; this remains BELUM DIKETAHUI, not an invitation to invent one.
- `POST /api/auth/register` minimum password length 6 differs from password-change minimum 10. This legacy policy mismatch should be resolved in the later auth acceptance design, without modifying the frozen public/auth surface during Gate 0.
- Production D1 has 3 active Member accounts and 3 sessions, but no evidence that these are the intended demo-player accounts. The package explicitly says provisioning mechanism and initial Koin allocation must be determined from existing system after Gate 0; no provisioning or seed was performed.
- Owner credentials/bootstrap remain unconfigured as documented above. Admin secret names exist; no values read.


## Foreign user_id query tampering CI acceptance — 2026-12-11T05:48:56.627Z (2026-12-11 12:48:56 Asia/Jakarta)

Updated PR #32 head `c2bf618aa51622722ba7128e2c3fd91876774e78` passed [CI run #48723360803](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48723360803). The `validate` job passed source packing, dependency installation, local D1 migration apply, local D1 export/isolated SQLite restore, and source/regression tests; production deploy was SKIPPED. The added test sends Member A's session with Member B's `user_id` query parameter to wallet, notifications, MOU and positions endpoints and asserts only A's records are returned. Existing wrong-owner notification/MOU resource-ID attempts and profile body `userId` tampering remain covered. This is synthetic A/B CI evidence; no production account was accessed or changed. PR #32 remains draft/open/unmerged.


## Latest Owner bootstrap and A/B ownership CI — 2026-12-11T12:56:50+07:00 (Asia/Jakarta; run start)

PR #32 (`fix/gate0-owner-bootstrap-session`) head `c371bce8a1eaa576608c4967524c94bc30dba14f` passed GitHub Actions run [#48723360803](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48723360803): **389 tests passed, 0 failed**. The validation job also applied existing migrations to isolated local D1 and exported/restored into isolated SQLite; production deployment was skipped.

Synthetic QA tests cover A/B session ownership for wallet, deposits, withdrawals, exchange, ledger/transaction history, positions, notifications, MOU and profile; foreign `user_id` query tampering; foreign notification/MOU resource-ID tampering; client-supplied `userId` profile mutation; wrong-role access to Admin/Owner namespaces; and Owner bootstrap success, separate Owner cookie issuance, guard recovery, atomic rollback, invalid/missing key, missing Member session, Admin-role rejection and already-initialized guard.

This closes a tested QA regression slice, not live production account isolation. Production Worker still has no `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY` binding; production D1 still has 0 Owner users and `owner_guard=0`. PR #32 remains draft/open/unmerged. No account, session, secret or production record was created or changed.

## PR #32 current branch and regression suite — 2026-12-11T06:13:17Z (13:13:17 Asia/Jakarta)

PR #32 current head is `458c726059095b523745279bcfef07dabcc4cd36`; CI #48726702692 passed 389/389 with the Owner-bootstrap/A-B ownership tests and the 22-asset read-only probe. The temporary Node MOU test was removed because Cloudflare Browser Check challenged the non-browser request; the MOU route itself was verified through Browser Rendering. PR #32 remains draft/open/unmerged and no Owner credentials/account were provisioned.

## Owner configuration and current regression status — 2026-12-11T13:56:17+07:00

Cloudflare Worker settings and secret metadata were read by name only:
- Present bindings: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 binding `DB`.
- Absent from current Worker bindings: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`.
- Production D1 has no Owner account and `owner_guard=0` (aggregate result previously recorded); no Owner bootstrap or account provisioning was attempted.

PR #32 remains draft/open/unmerged. Its current head is `ff6ab132f5a6ee1d8a8bb9f326c7a08e0e72d08d`; GitHub Actions run [#48727403292](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48727403292) completed SUCCESS with 390/390 tests, local D1 migrations, isolated export/SQLite restore, and deployment skipped. This proves isolated regression coverage for tested Owner bootstrap/A-B flows; it does not configure a production Owner or prove every live resource route.


## Per-route role matrix and Owner bootstrap regression refresh — 2026-12-11T14:10:00+07:00

### Main-vs-PR bootstrap finding
- Current main remains `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`. In main, the session cookie selection is based only on the `/api/owner/` prefix, which routes `POST /api/owner/bootstrap` through `biner_owner_session`. Bootstrap is intended to start from an authenticated Member session, so this blocks the first Owner initialization path. Main remains unchanged.
- PR #32 changes the exception so `/api/owner/bootstrap` uses the Member `biner_session`, rejects non-Member roles, validates a configured bootstrap key, creates a separate Owner session, and commits guard, role, audit and Owner session atomically using existing tables. No schema change is required.
- PR #32 is still open/draft/unmerged. Head commit `75a876b441066315fc9888851befc3e987bce461`; base is current main. Production Owner account, `owner_guard` row, and bindings `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` remain absent. This is regression-fix evidence in an isolated branch, not production Owner readiness.

### Endpoint namespace and role coverage
In the PR branch `src/index.js` SHA `7733657af525cc13546c2d219fc57b36b2b93356`:
- `currentUser()` resolves an active session by token hash and active user record. `requireUser()` returns 401 for absent/expired/invalid session; `requireRole()` returns 403 unless the session user role is in the allowed list.
- Namespace guard at source line 1537 enforces Admin-only for every `/api/admin/*` route and Owner-only for every `/api/owner/*` route. Explicit route-level requireRole checks also exist on the dynamic Admin/Owner handlers.
- Admin endpoints: login/logout; trades list and per-trade settlement; MOU list/create/detail/acknowledge; overview; accounts; users list/status; deposits list/proof/approve/reject; withdrawals list/proof/approve/reject; positions; wallet adjustment; invites list/create; audit.
- Owner endpoints: login/logout/bootstrap; wallets; activity; admins list/create/delete; system GET/POST; deposits proof; withdrawals proof; audit.

### CI route-denial matrix
- Expanded `tests/gate0-extended-ownership.test.mjs` from 12 to **29** role-denial request scenarios, including Accounts, User status, Deposit detail/proof/action, Withdrawal detail/proof/action, Position, Trade settlement, MOU detail/acknowledge, Invite write, Admin audit, Owner Admin create/delete.
- Each case sends a valid session cookie for the wrong role and asserts HTTP 403 before a protected handler can mutate data. It supplements existing A/B tests for wallet, transaction/ledger history, positions, profile, MOU, notification, client user_id tampering, and resource-ID tampering.
- The update is commit `75a876b441066315fc9888851befc3e987bce461`. GitHub Actions run [#48735024635](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48735024635) completed SUCCESS. Dependency install, source pack, local D1 migration, isolated SQL export/SQLite restore, `npm run check`, and `npm test` steps succeeded. Production deploy job was SKIPPED.
- Test harness uses synthetic sessions and in-memory D1 mocks. These tests prove source-level authorization branches for the covered requests; they are not a live production Owner test or exhaustive A/B data isolation proof for every Admin/Owner resource.

### External caller repository search
- GitHub repository listing for the connected owner exposed seven repositories; file-code search for `biner.my.id` and `biner_session` returned no matches in the indexed results. The BINER repo itself and one other repo were not marked code-search-indexed, so absence of hits is not proof of no external consumer.
- Separate `nexus` repo has similar Owner endpoint names but no `biner.my.id` or `biner_session` references in indexed search; Cloudflare confirms it is a different Worker and D1, not a Biner consumer.
- Biner-scoped production telemetry has no Origin/Referer value for attribution. External clients behind the same hostname or outside the 24h sample remain BELUM DIKETAHUI.

**Readiness:** Owner bootstrap bug fix and expanded role matrix are validated only on PR #32 branch. Main/production Owner readiness remains NO-GO until branch is accepted under change control and the configured production Owner bootstrap prerequisites can be verified safely.


## Production identity and PR regression refresh — 2026-12-11T14:25:56+07:00

Fresh aggregate production D1 SELECTs confirm 1 active Admin, 3 active Users, no Owner and zero `owner_guard` rows. Current Worker binding-name inspection confirms `DB`, Admin username/password secrets and Google OAuth secrets only; `OWNER_USERNAME`, `OWNER_PASSWORD` and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.

Current main `src/index.js` selects the Owner session cookie for every `/api/owner/*` path, including `POST /api/owner/bootstrap`. The first bootstrap is intended to begin from an authenticated Member session, so the main-branch path remains defective. PR #32 (`fix/gate0-owner-bootstrap-session`) contains the isolated correction and the 29-case wrong-role route matrix. Its latest inspected head is `75a876b441066315fc9888851befc3e987bce461`; it remains unmerged. CI run #48735024635 succeeded; production deployment was skipped.

The CI test log includes A/B transaction history isolation, foreign `user_id` query rejection, profile mutation ignoring a client-supplied foreign userId, MOU ownership checks, notification read isolation, and the extended wrong-role matrix. These are synthetic/in-memory D1 tests, not exhaustive live production authorization proof. Resource-level A/B coverage for every future Koin balance/round/ledger/statistics/notification/profile endpoint is not applicable yet because those endpoints do not exist.

External API caller identity and cross-origin authorization remain BELUM DIKETAHUI. Production Owner readiness remains NO-GO. No session, user, role, owner_guard, credential, secret or production record was modified.


## Source-level route matrix recheck — 2026-12-11T15:32:13+07:00

- PR #32 remains open, draft and unmerged. Base `main` SHA `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; head `fix/gate0-owner-bootstrap-session` SHA `75a876b441066315fc9888851befc3e987bce461`.
- Inspected `tests/gate0-extended-ownership.test.mjs` at blob `38e86f6d5749e1f1bc142b2717dec7bfca9d6e6d`: synthetic A/B transaction-history isolation covers deposit, withdrawal, exchange, ledger and position rows; the wrong-role matrix contains 29 Admin/Owner endpoint scenarios and asserts 403 before protected handlers.
- Inspected `tests/role-isolation.test.mjs` at blob `8d106ec0948af8d70446125fa4ab282047a74287`: cross-portal cookies and missing session cookies are rejected with 401; the mock database throws if unauthenticated requests reach protected data queries.
- GitHub Actions run #48735024635 for the PR head is completed SUCCESS. This validates the tested source branch and synthetic D1 harness only. It does not provision a production Owner or establish production Owner credentials.
- Fresh production D1 aggregate SELECT still reports roles admin=1/user=3, no Owner, and owner_guard=0. Current Worker binding-name list still lacks Owner bootstrap/login secret names. No values were read.
- **Readiness remains PARTIAL / NO-GO:** production Owner bootstrap cannot be verified until the tested repair is accepted through change control and production bootstrap prerequisites are present. No production user, role, session, credential, secret, or guard row was changed.


## Run 5 session and ownership revalidation — 2026-12-11T18:23:30+07:00

- Production D1 aggregate SELECT: 1 active Admin, 3 active Member; `owner_guard` has 0 rows; no Koin account/round/policy schema exists.
- Current main still has the existing route-specific session selection and `requireUser` flow. The Koin candidate invokes `handleKoinApi` only after `requireUser`; Member handlers use the server session's `user.id` for summary/history/round queries, and direct round lookup filters both round ID and owner ID.
- Candidate Admin handlers call `assertAdmin`; PER_USER writes validate the target as a Member and require active/verified status. Client user_id is not accepted as the Member owner for reads or round creation.
- No Owner Koin recovery/reconciliation route exists in candidate code. Current production has no Owner guard row and no confirmed Owner account.
- Candidate unit tests and CI provisioning check do not prove the complete A/B real-D1 matrix for balance, active round, log, ledger, statistics, notifications, profile and resource-ID tampering. This remains **BELUM DIKETAHUI**.
- No Koin-specific rate-limit control was found in the candidate handler; CORS/preflight and external-client access controls remain **BELUM DIKETAHUI**.

 
## Run 6 production identity and Owner recheck — 2026-12-11T19:29:18+07:00

- Fresh D1 aggregate SELECT: active roles are 1 Admin and 3 Member; `owner_guard` has 0 rows. No account IDs, names, emails, phone numbers or other PII were retrieved.
- Active Worker version 65 binding metadata lists `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap secret binding name is present in this active version. Secret values were not read.
- PR #32 current head `75a876b441066315fc9888851befc3e987bce461`, open/draft/unmerged. Its latest inspected CI run #426 (`48735024635`) completed successfully: local migration application, local D1 export/restore and validation all passed; tests 390/390. Production deploy job was skipped.
- PR #32 therefore supplies a tested non-production Owner bootstrap/session fix, but does not provision an Owner or configure production credentials. Production Owner readiness remains **NO-GO**.
- Current main `GET /api/wallet` and `GET /api/transactions` query by the server-authenticated `user.id`; the full Admin/Owner resource matrix and live A/B tampering tests remain incomplete.
- No production user, role, session, credential, secret or Owner guard was changed.


## Run 6 public-capability and control-route ownership audit — 2026-12-11T19:36:00+07:00

- Current main exposes `POST /api/public/mous/:uuid/sign` before the authenticated session guard. It selects a pending MOU by UUID, validates submitted identity/signature fields, updates the MOU and writes an audit row. The handler has no separate token verification in the inspected source. UUID-as-capability intent and abuse/rate-limit controls are **BELUM DIKETAHUI**; this endpoint is a legacy public MOU flow, not a Koin member resource.
- `POST /api/dipay/callback` is a provider callback protected by HMAC-SHA256 signature verification and invoice/ref/amount/sandbox matching. Active Worker v65 has no Dipay API-key secret binding names, so the inspected handler would return `DIPAY_CREDENTIALS_MISSING` unless configuration is supplied through another unobserved mechanism.
- `GET /api/wallet` and `GET /api/transactions` derive the resource owner from the authenticated session `user.id`; all inspected SQL filters use that ID. Admin/Owner routes use route-specific session cookies and `requireRole`; a complete per-resource A/B tampering matrix is still not available.
- The current-main Owner bootstrap cookie-routing defect remains reproducible from route order. PR #32 head `75a876b441066315fc9888851befc3e987bce461` passes CI #426 (390/390) but remains draft/unmerged, and active production has no Owner record or Owner credential binding names.


## Run 7 production Owner/account isolation recheck — 2026-12-11T20:29:46+07:00

- Fresh production D1 aggregates: 1 active Admin, 3 active Member accounts, 0 owner_guard rows. No personal records were returned.
- Current main selects the Owner session cookie for every /api/owner/* path before the /api/owner/bootstrap handler. The handler's intended one-time bootstrap promotes the current authenticated Member, so the production path remains inaccessible to a normal Member session until the tested PR #32 correction is merged and deployed.
- PR #32 latest verified CI #426 passed 390/390, but the PR remains draft/open/unmerged and its deployment job was skipped. Production Owner credentials/bootstrap secret bindings and an initialized Owner guard remain absent.
- Legacy GET /api/wallet and GET /api/transactions derive ownership from the authenticated session's user.id; this does not prove every Admin/Owner route or any future Koin A/B resource-ID isolation path.
- No Koin A/B account test, Koin round/ledger tampering test, or real-D1 Owner recovery test has been accepted. Auth/account isolation remains NO-GO for the new product.



## Run 8 — live auth-shell and Owner-readiness recheck (2026-12-11)
- Current v65 Browser Rendering returned HTTP 200 for `/admin/login` and `/owner/login` at 390×844/DPR1. This proves only that the login HTML shell is served; it does not prove successful Admin/Owner authentication or endpoint-level role enforcement.
- A current v65 Admin-login screenshot is stored at `evidence/auth/admin-login-v65-390.jpeg` with SHA-256 `fdc2ff8cb1568fbe0cad0137ce544a30fc02a8a4d95374664b18a1f3ae2706d6`.
- PR #32 Owner bootstrap correction remains draft/unmerged; exact validation run #426 passed 390/390 and deployment was skipped. Production Worker settings expose only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET as secret names; no Owner bootstrap secret binding name is present. Production `owner_guard` remains 0 rows and no Owner account role exists in aggregate counts.
- A/B resource-ID tampering, full Admin/Owner route matrix, successful Owner bootstrap, and session revocation remain unverified in production. No credentials, secrets or personal records were read.



### Run 8 route-shell reachability (not auth proof)
The consolidated v65 smoke confirms `/admin`, `/owner`, `/admin/login`, and `/owner/login` all return HTTP 200 application HTML. These unauthenticated shell responses do not prove session issuance, successful Owner bootstrap, role enforcement or access to protected data. PR #32 remains the only tested Owner bootstrap correction (390/390 pass, draft/unmerged); production Owner binding names and Owner account remain absent.



### Active-v65 Owner login screenshot
- `/owner/login` navigation returned HTTP 200 and title `Owner Login | Biner`; screenshot stored at `evidence/auth/owner-login-v65-390.jpeg`, 390×844/DPR1, 20,079 bytes, SHA-256 `6c55925e6708ddab11970807b0597017993e3b94eaaab98ca042eaa9d52378df`.
- This remains only the unauthenticated login shell. No Owner credential was entered and no Owner session was created. Production Owner binding/guard gaps remain.



## Run 8 — synthetic A/B ownership and Owner bootstrap security review

PR #32 branch `fix/gate0-owner-bootstrap-session` adds and passes these read-only/synthetic Gate 0 tests in CI run #426 (390/390):

- `tests/gate0-member-owner-isolation.test.mjs`: Member A/B isolation for wallet, notifications, MOU, positions and profile; direct foreign notification/MOU resource IDs return 404 with no write; profile update ignores client-supplied `userId` and uses session owner; foreign `user_id` query parameters do not change account scope.
- `tests/gate0-extended-ownership.test.mjs`: A/B isolation for legacy deposit, withdrawal, exchange, ledger and position history; wrong-role requests are denied across 28 Admin/Owner route cases.
- `tests/gate0-api-cors-preflight.test.mjs`: production OPTIONS probe from GitHub Actions; exact log: `status=403`, `allowOrigin=null`, `allowMethods=null`, `allowHeaders=null`, Cloudflare Ray `a682b5ac6d76ff1a-PDX`. The test asserts no `Access-Control-Allow-Origin`; the response's precise edge-vs-Worker origin remains BELUM DIKETAHUI.
- `tests/gate0-public-assets-http.test.mjs`: all 22 embedded static assets expected to return HTTP 200 and correct media type; CI passed.

These tests use synthetic D1 and test legacy resources; they do not prove Koin balance/round/log/statistics endpoints because those endpoints do not exist on main. PR #32 is draft/unmerged, so its fixes are not active production code.

### Owner bootstrap remains a critical unresolved authorization issue
PR #32 `src/index.js:1492-1532` requires a `BINER_BOOTSTRAP_KEY` of at least 32 characters for `POST /api/owner/bootstrap`; the key is checked server-side before a Member session can be promoted. The test fixture injects a synthetic key. Current production Worker settings expose only secret names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; **`BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, and `OWNER_PASSWORD` are absent**. Production `owner_guard` remains empty and there is no Owner role row.

The ZIP does not designate which existing Member is authorized to become Owner or define a bootstrap-secret provisioning procedure. Therefore PR #32's passing synthetic tests do not establish production Owner readiness; do not deploy it or assume a Member may self-select as Owner. This remains BELUM DIKETAHUI / NO-GO pending an authoritative owner-authorization mechanism.

## Run 9 — live Owner readiness and auth evidence (2026-12-11T22:30:32+07:00)

- Live Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Worker settings expose D1 binding `DB`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present in this live settings/secret-name response.
- Production D1 aggregate still shows 4 users, 3 sessions and 0 `owner_guard` rows. No production Owner account/guard is established.
- PR #32 (`fix/gate0-owner-bootstrap-session`, head `75a876b441066315fc9888851befc3e987bce461`) has a successful historical CI run #426, but remains draft and its recorded base SHA is `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`, older than current main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`. Its test evidence does not configure the production Owner secret or create an Owner user.
- Owner readiness therefore remains NO-GO. Do not infer that a passing isolated bootstrap test establishes a production Owner identity.
- No production user, session, role, secret or guard row was changed.

## Run 9 supplemental role snapshot (2026-12-11T22:31:20+07:00)

- Fresh read-only aggregate confirms 1 ACTIVE Admin, 3 ACTIVE Member users, and no Owner role; `owner_guard` remains empty.
- Legacy wallet rows are 3 per asset (BTC, ETH, HT, IDR, TEST, USDT); available and locked aggregates are zero for every asset.
- This aggregate does not substitute for account A/B resource-ID tampering tests. Owner readiness remains unproven because the live Worker lacks the Owner credential/bootstrap secret names.

## Run 10 — production Owner readiness refresh

- Live Worker settings and secret-name list contain ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; OWNER_USERNAME, OWNER_PASSWORD, and BINER_BOOTSTRAP_KEY are absent. Secret values were not accessed.
- Current D1 read-only aggregate: 1 ACTIVE Admin, 3 ACTIVE Member users, 3 sessions, and 0 owner_guard rows. No production Owner identity/guard is established.
- PR #32 (fix/gate0-owner-bootstrap-session) remains draft and its recorded CI pass is against an older base commit. It cannot establish production Owner readiness without an authorized production bootstrap/credential process. No Owner provisioning or secret change was attempted.
- Legacy account A/B synthetic test evidence remains limited to the earlier PR #32 test suite. Koin-specific A/B balance/round/log/ledger/statistics/notification/profile isolation remains untestable because Koin production schema and routes do not exist.
- Auth/ownership remains NO-GO. Do not equate HTTP 200 on an Admin/Owner login shell with authenticated role authorization.

## Run 10B — Owner bootstrap source defect and existing QA fix

A source-level control-flow defect is confirmed in current main:

- Main src/index.js line 1092 selects biner_owner_session for every /api/owner/* path, including POST /api/owner/bootstrap.
- The bootstrap handler at main src/index.js line 1492 expects the authenticated user to be a Member and promotes that Member after validating BINER_BOOTSTRAP_KEY.
- Therefore a normal Member session cookie is rejected before the handler can run; the intended one-time bootstrap path is unreachable for the Member identity it is designed to promote.

An existing non-production fix is already present on branch fix/gate0-owner-bootstrap-session (PR #32):

- The branch changes the session selection so only /api/owner/bootstrap uses biner_session; all other Owner endpoints still use biner_owner_session.
- The handler rejects non-Member roles, atomically initializes owner_guard, promotes the active Member, writes audit, creates a distinct Owner session and returns the HttpOnly/Secure/SameSite=Strict biner_owner_session cookie.
- New synthetic tests in tests/owner-bootstrap-runtime.test.mjs cover successful Member-session bootstrap, same-member recovery, atomic rollback on audit/session failures, invalid key, cookie separation, Admin-role rejection, pre-existing Owner guard and dedicated Owner credential mode.
- PR #32 validation run #426 completed successfully (390/390 as recorded in the branch evidence).

This closes the source-root-cause and isolated regression-test portion of the Owner bootstrap defect. Production readiness remains NO-GO: PR #32 is still draft, its base is db34a2608b48de7ac52a9d8d8c442a1dfd12feb1 (two commits behind current main), live Worker lacks OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY, and D1 owner_guard remains empty. No production secret, account, role, session or database row was changed.


## Run 12 — Owner bootstrap fix rebased and CI-verified on current main

- Reconfirmed current-main defect in src/index.js: the session selector routes every /api/owner/* path through biner_owner_session, so a Member cannot reach the one-time /api/owner/bootstrap handler that is designed to promote an authenticated Member.
- Created current-main QA branch fix/gate0-owner-bootstrap-session-main-current and draft PR #40, base 1f05f2d08072441ac14f5890cfcab4c39efcd66b. The branch carries the one-route session-cookie exception, atomic Owner guard/role/audit/session flow, synthetic A/B and wrong-role tests, and local-only D1 export/restore CI checks.
- PR #40 head before the additional MOU test, 73852f7f9f6f8dc8a1bd81a4fee27fe6c670c7b0, passed GitHub Actions run #494: 390/390 tests, 0 failures; local D1 export restored to isolated SQLite with 19 tables, 22 migrations and 0 foreign-key violations. Production deploy job was skipped. The branch then added tests/gate0-mou-public-signing.test.mjs; new head c8ef8826cbdbabc9e05bddbb6815596c157b6bf9 is under CI run #495, still in progress at capture.
- Live Worker secret-name/settings recheck confirms only ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET plus D1 binding DB; BINER_BOOTSTRAP_KEY, OWNER_USERNAME, and OWNER_PASSWORD remain absent. D1 still has 1 Admin, 3 Members and zero owner_guard rows.
- The ZIP does not identify an authorized production Owner identity or a credential/bootstrap-secret provisioning authority. Therefore Owner readiness remains NO-GO even though the candidate source fix and isolated test suite pass. No secret, account, role, session or production row was changed.


### Run 12 continuation — Owner candidate CI #495

- PR #40 updated head c8ef8826cbdbabc9e05bddbb6815596c157b6bf9 passed run #495: 393/393 tests, 0 failures, including the new public MOU synthetic tests. Local D1 export/SQLite restore passed with 19 tables, 22 migrations and 0 FK violations; production deploy job skipped.
- This confirms the Owner bootstrap source/test candidate is current-main-based and its full regression suite passes. It does not resolve production Owner authorization: the live Worker still lacks BINER_BOOTSTRAP_KEY, OWNER_USERNAME and OWNER_PASSWORD, and D1 owner_guard remains empty.
- PR #40 remains draft and unmerged. No production secret, user, role, session or D1 row was changed.

## Run 13 — production Owner readiness refresh (2026-12-12T02:26:50+07:00)

- Live Worker settings exposed secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`, plus D1 binding `DB`. Names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the current settings response. No secret values were read.
- Production D1 aggregate remains 1 ACTIVE Admin and 3 ACTIVE Members; `owner_guard` has zero rows. Therefore there is no evidenced production Owner identity or completed Owner bootstrap.
- PR #40 remains a draft, open, unmerged current-main QA candidate. Its head `c8ef8826cbdbabc9e05bddbb6815596c157b6bf9` passed CI run #495 (393/393); this proves the isolated code/test path only, not production Owner authorization or secret provisioning.
- The active ZIP specifies Admin Winrate role authorization but does not identify an authorized production Owner identity, credential issuer, or bootstrap-secret authority. Those items remain **BELUM DIKETAHUI**; no production account, role, session, secret, or guard row was created or changed.

## Run 14 — Admin target-role isolation regression (2026-12-12T04:29:12+07:00)

- Reproduced the source-level target boundary gap in production main: the Admin session correctly authenticates the actor, but `POST /api/admin/wallet/adjust` accepted a request-supplied target `userId` without checking that the target role was `user`.
- PR #40 now performs the target-role lookup before creating an idempotency ticket and rejects Admin/Owner targets. Its wallet UPDATE repeats the Member-role predicate inside the atomic D1 batch to close the lookup-to-write race.
- `tests/gate0-admin-wallet-target-role.test.mjs` verifies: (1) Admin target rejected, (2) Owner target rejected, (3) Member target succeeds with exactly one wallet adjustment, ledger event and audit row, and (4) a synthetic role change after eligibility lookup is rejected by the atomic UPDATE with no wallet/ledger/idempotency/audit residue.
- The existing `tests/idempotency-batch-failure.test.mjs` fixture now returns a synthetic Member target for the new lookup, preserving the original failed-batch cleanup assertion.
- PR #40 head `daddc68a97825d872f3eed6a74a0cb451fd888f6` passed CI #534: 396/396 tests. The CI local D1 migration and export/restore checks also passed; production deploy was skipped.
- This closes the candidate-source and isolated-regression portion of the legacy Admin target-role issue only. Production main remains unchanged and still has the old route; PR #40 remains draft/unmerged. Production Owner readiness is still NO-GO because the live Owner identity/credential/bootstrap authority and `owner_guard` are not established. Koin-specific A/B ownership remains untestable while production Koin endpoints/schema are absent.

## Run 15 — privileged target-role regression and live Owner readiness (2026-12-12T04:39:32+07:00)

- Current-main `POST /api/admin/wallet/adjust` uses the authenticated Admin as actor but accepts body `userId` as target without a target-role check. This was confirmed by reading current-main `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`.
- PR #40 candidate adds both a pre-idempotency target-role lookup and a role predicate in the atomic wallet UPDATE. Synthetic SQLite tests reject Admin/Owner targets, allow a Member target with one ledger/audit record, and reject a role-change race with no writes. CI #534 passed 396/396. The fix is not in production main.
- Production Worker settings were re-read as names/types only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` remain absent; no secret values were read.
- Production D1 aggregates remain 1 ACTIVE Admin, 3 ACTIVE Members and `owner_guard=0`. The current-main session selector still assigns `biner_owner_session` to all `/api/owner/*` routes, including bootstrap; PR #40 changes only `/api/owner/bootstrap` to use the authenticated Member cookie before the one-time promotion path.
- The active ZIP does not identify an authorized production Owner identity, credential issuer or bootstrap-secret provisioning authority. These remain BELUM DIKETAHUI. No Owner account, role, session, guard row or secret was created.
- Koin-specific A/B isolation remains untestable on production because Koin round/balance/ledger/notification endpoints and tables do not exist. Existing A/B tests are isolated legacy API fixtures and do not establish Koin ownership acceptance.
- Decision: candidate Admin target-role test PASS in QA; production Admin target fix and production Owner readiness remain NO-GO. No production user/session/role/secret/data changed.


## Run 16 — production Owner binding and identity readiness recheck — 2026-12-12T05:27:01+07:00

- Read deployed Worker script settings for `biner`. The returned binding inventory lists D1 `DB` and secret-text bindings `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. No Owner-specific binding name (`OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`) appears in the deployed settings response. Secret values were not read.
- Fresh production D1 aggregate SELECT: role counts remain 1 Admin and 3 Member users; `owner_guard` has 0 rows. No Owner identity is evidenced in production.
- Draft PR #40 still contains the current-main-based Member-session bootstrap correction and synthetic regression coverage, but it is not merged or deployed. Its passing isolated tests do not establish a configured production Owner credential/bootstrap authority.
- Production Owner identity, credential issuer, bootstrap authority and secret provisioning remain **BELUM DIKETAHUI / NO-GO**. No account, role, session, secret, public/auth page, Worker or D1 record was changed.

## Run 17 — current-main Owner bootstrap reachability and QA candidate verification (2026-12-12T06:25:15+07:00)

- Current main src/index.js blob 3404333204784e93bfa5aaba4bcc00dd12041dae selects biner_owner_session for all /api/owner/* routes, including /api/owner/bootstrap. The bootstrap handler is dispatched after requireUser. A Member session using biner_session is therefore rejected before the handler; an Owner session reaches the handler but is rejected as already initialized. This proves the current-main bootstrap path is unreachable for its intended Member caller.
- PR #40 candidate changes only the bootstrap route's session selector to biner_session and creates a distinct Owner session after the guarded bootstrap. The synthetic runtime test covers success, separate cookie, wrong cookie, Admin rejection, invalid key, interrupted guard recovery and atomic rollback for failed audit/session inserts.
- Production aggregate still shows 1 ACTIVE Admin, 3 ACTIVE Members and owner_guard=0. No Owner identity is established by this snapshot.
- PR #40 also closes the legacy Admin wallet-adjust target-role gap in candidate code with a role check before idempotency and a role predicate inside the atomic wallet UPDATE. The SQLite regression covers Admin/Owner target rejection, Member success and a synthetic role-change race.
- Candidate CI #534 passed 396/396 tests; this closes candidate regression evidence only. PR #40 remains draft/open/unmerged and production main still contains the defects.
- The authorized production Owner identity, credential issuer and bootstrap-secret provisioning authority remain BELUM DIKETAHUI. Owner-specific secret values were not read; no production secret, account, role, session or owner_guard row was changed.
- Koin-specific A/B isolation remains unavailable because production Koin APIs/tables do not exist. Legacy synthetic A/B tests are not Koin acceptance evidence.

## Run 18 — live Owner readiness and candidate route guard verification — 2026-12-12T07:25:01+07:00

- Deployed Worker settings for `biner` were fetched from Cloudflare and filtered to binding names/types only. Present secret-text names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; D1 binding: `DB`. No Owner username/password or bootstrap-key binding name appears. Secret values were never read.
- Production D1 aggregate SELECT still shows 1 ACTIVE Admin, 3 ACTIVE Members and `owner_guard=0`. No production Owner identity or completed bootstrap is evidenced.
- Current-main source still selects the Owner cookie for every `/api/owner/*` route, including `/api/owner/bootstrap`, before the bootstrap handler executes. The handler is intended for an authenticated Member session, so current-main Member bootstrap is unreachable. The same current-main Admin wallet-adjust path accepts a request-supplied target user ID without a Member-role target check.
- PR #40 (`fix/gate0-owner-bootstrap-session-main-current`) remains open, draft and unmerged; head `daddc68a97825d872f3eed6a74a0cb451fd888f6`, base current main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`. Candidate changes the bootstrap selector to the Member cookie for the single bootstrap route, returns a separate Owner session, and adds an Admin target-role check both before idempotency and inside the atomic wallet update.
- Synthetic regression coverage on PR #40 includes bootstrap success, separate Owner cookie, wrong cookie/role/key, existing singleton guard, rollback on audit/session failure, Admin/Owner wallet target rejection, Member target success and a role-change race with no ledger/audit residue. CI run #534 passed 396/396; this is candidate-only evidence and does not prove production provisioning.
- Production Owner identity, authorized credential issuer, and authority to provision `BINER_BOOTSTRAP_KEY` remain BELUM DIKETAHUI. Koin-specific A/B ownership cannot be tested against production because Koin routes and schema do not exist. No account, role, session, secret, owner guard, or production data was changed.


## Run 19 — fresh production account-state evidence (2026-12-12T08:36:00+07:00)

- Read-only production aggregate confirms 1 ACTIVE Admin and 3 ACTIVE Members; the singleton `owner_guard` contains 0 rows. No personal account identifiers or credential/session values were queried.
- The existing PR #40 Owner bootstrap and Admin target-role fix remains a separate draft candidate. CI run #534 (`48879634418`) passed 396/396 tests, including synthetic bootstrap, role/cookie, target-role and race regressions; local D1 export/restore to isolated SQLite passed; production deployment was skipped.
- This candidate evidence does not create an authorized production Owner identity, prove the source/authority for `BINER_BOOTSTRAP_KEY`, or repair current main until merged and deployed under approved release control. Production Owner readiness remains **BELUM DIKETAHUI**. No production user, role, session, owner_guard row or secret was changed.


## Run 20 — current-main identity, Owner bootstrap and A/B evidence refresh — 2026-12-12T09:30:22+07:00

- Current-main source `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`: `currentUser` hashes the session cookie, joins it to `sessions.user_id` and `users.id`, checks expiry and ACTIVE status; `requireUser` derives the actor server-side. Member wallet, transaction/ledger history, deposit, withdrawal, exchange, positions, MOU, notifications and profile queries bind `user.id`; no Member endpoint uses a free client `user_id` as the owner of these resources in the inspected routes.
- Admin/Owner namespace guard at `src/index.js:1506-1508` selects separate cookies and applies Admin or Owner role checks. Additional sensitive route guards are mapped in API_INVENTORY.md.
- Two current-main defects remain: (1) `/api/owner/bootstrap` selects the Owner cookie before the bootstrap handler, so an authenticated Member cannot reach it; (2) `/api/admin/wallet/adjust` accepts a target ID without checking that the target is a Member before writing wallet/ledger. Exact source locations are recorded in API_INVENTORY.md.
- PR #40 (`daddc68a97825d872f3eed6a74a0cb451fd888f6`, branch `fix/gate0-owner-bootstrap-session-main-current`) contains isolated fixes and regression tests. It remains open/draft/unmerged. CI run #534 / `48879634418` passed 396/396; local D1 export restored 19 tables/22 migrations with zero FK violations; production deployment job was skipped.
- PR #40 tests cover A/B wallet, ledger/transaction history, positions, notifications, MOU and profile; foreign notification/MOU IDs; ignored foreign `user_id` query/profile input; wrong-role Admin/Owner route access; Owner bootstrap cookie separation/atomic rollback; Admin adjustment target Admin/Owner rejection, Member success and role-change race. These are synthetic legacy tests, not production A/B sessions and not Koin-specific tests.
- Fresh Worker secret-name inventory (values not retrieved): `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY` binding is present. Fresh production D1 aggregate: 0 `owner_guard` rows; 1 ACTIVE Admin, 3 ACTIVE Members. Production Owner identity and authorized bootstrap-secret issuer remain BELUM DIKETAHUI.
- No Koin balance, round, log, statistics, policy, ledger or notification endpoint exists on main; Koin A/B ownership and resource-ID tampering therefore cannot yet be exercised against the production contract.

**Decision:** legacy Member owner-binding tests are promising candidate evidence, but production Owner readiness, current-main role fixes, Koin ownership coverage and live account isolation remain NO-GO. No user, role, session, Owner guard or secret value was changed.

## Run 24 supplemental — existing PR #40 authorization candidate review — 2026-12-12T12:30:00+07:00

- PR #40 remains open/draft/unmerged. Current main's `/api/owner/bootstrap` cannot be reached with the Member cookie because the session selector chooses the Owner cookie before dispatch. Current main Admin wallet adjustment lacks a target-role restriction.
- Candidate fixes are source-reviewed: exact bootstrap route uses Member session, Member role is enforced, guard/role/audit/Owner session are written in one D1 batch, and a separate Owner cookie is returned; Admin wallet target must be a Member and the role predicate is repeated inside the wallet UPDATE.
- Candidate synthetic tests cover bootstrap success/rollback/role/cookie/key, Admin/Owner target rejection, Member success, role-change race, A/B legacy resources and public MOU single-use signing. CI #534 passes 396/396; production deploy job skipped.
- Production Owner identity/secret authority remains BELUM DIKETAHUI: last inspected v65 binding names omit Owner credentials/bootstrap key; D1 owner_guard=0. Koin A/B isolation remains untestable because Koin routes/tables do not exist.
- Evidence: `docs/gate0/evidence/pr40-authorization-candidate-review-20261212.md`. No PR approval/merge, secret access or production mutation.


## Run 25 — Admin/Owner role boundary and target ownership matrix (2026-12-12T13:32:00+07:00)

- Current-main central namespace gate: /api/admin/* requires role=admin; /api/owner/* requires role=owner. Session resolution is server-side from hashed role-specific cookies; caller cannot select actor user_id in these control routes.
- Owner bootstrap is the exception path but is currently unreachable for a Member: path selection chooses biner_owner_session before the bootstrap handler. Production readiness is further blocked by absent Owner secret binding names and the read-only aggregate showing zero active Owner and zero owner_guard rows.
- Current-main POST /api/admin/wallet/adjust accepts targetId from request body and does not verify target.role=user before wallet/ledger mutation. PR #40 candidate adds a precheck and repeats role='user' inside the atomic UPDATE; candidate test coverage is synthetic and not deployed.
- Admin /api/admin/users and /api/admin/accounts queries do not filter user roles; they can include control-account rows with profile/bank data. Expected visibility of Owner control-account data to Admin is BELUM DIKETAHUI.
- Owner wallet listing filters target users to role=user. Owner proof routes validate UUID and require APPROVED status. Owner admin create/delete and pause/system routes are separately role-guarded.
- Some control writes commit audit in the same D1 batch; Owner system, Admin create/delete, user status and MOU acknowledge write audit separately. Route-specific rate limits and idempotency are absent on these paths.
- A/B tests on PR #40 cover synthetic legacy resources, but do not prove live sessions, every privileged resource, or Koin ownership. Koin tables/endpoints do not exist.
- Fresh production read-only aggregate: owner_guard=0, active Owner=0, active Admin=1, active Member=3; rowsWritten=0. No PII rows or credential/session values were retrieved.
- Gate 0 auth/ownership remains NO-GO. No user, role, session, secret or production data changed.


## Run 25 supplemental — synthetic Admin/Owner isolation coverage audit (2026-12-12T13:36:00+07:00)

- Evidence: docs/gate0/evidence/admin-owner-isolation-coverage-20261212.md; PR #40 candidate tests inspected at commit daddc68a97825d872f3eed6a74a0cb451fd888f6.
- Candidate tests cover Member A/B wallet, transaction/ledger, position, profile, MOU and notification ownership; foreign notification/MOU IDs and client-supplied foreign user_id are rejected in synthetic fixtures.
- Candidate extended test checks wrong-role Admin/Owner namespace access across overview, wallets, activity, admin management, system, proof, deposits, withdrawals, positions, trades, MOU, invites and audit route families.
- Dedicated candidate tests prove Admin wallet adjustment rejects Admin/Owner targets, allows a Member target with one ledger/idempotency/audit event, and rejects a role-change race; Owner bootstrap tests prove Member cookie, separate Owner cookie, one-time guard, wrong role/key and atomic rollback.
- **Coverage limit:** wrong-role namespace 403 tests are not full authorized-role resource-ID tampering tests. Target isolation for every Admin/Owner deposit, withdrawal, trade, MOU, proof, account, system and audit resource remains PARTIAL. Admin list endpoints still lack role filters; intended Owner data visibility to Admin is BELUM DIKETAHUI.
- Koin A/B cannot be tested because Koin tables/endpoints do not exist. Production Owner identity remains unproven: no Owner secret names, owner_guard=0, active Owner=0 in read-only D1 aggregate.
- Candidate CI #534 passed 396/396; no local rerun or authenticated production request occurred. PR #40 remains OPEN/DRAFT/unmerged.
- Auth/ownership remains NO-GO. No account, role, session, secret, source or production data changed.


## Run 26 — Admin/Owner target-resource matrix and race regressions — 2026-12-12T14:31:00+07:00

Evidence: [Admin/Owner Target-Resource Matrix](evidence/admin-owner-target-resource-matrix-20261212.md).

- Completed a source-backed matrix for all 13 current Admin/Owner ID-bearing route families plus the separate public MOU bearer-capability route. The matrix distinguishes intentionally global Admin/Owner oversight from Member-owned resources and records exact target-ID source, target role/state predicate, mutation/audit behavior, and test evidence.
- Reproduced two candidate-only integrity defects with synthetic SQLite fixtures: concurrent Owner deletion of the last two active Admins; and stale Admin User-status target after role changed between SELECT and UPDATE. CI run #545 failed on both regression expectations as intended.
- Candidate source commit `ddf1095cf224f52034703b535a3b2d2afe49bd24` adds conditional count/role/status predicates and atomic audit gating. Commit `348ffb1ecce32e5f2bf36526edb2c6ea53e7dea6` corrects the Owner route regex after CI exposed a syntax error in the first patch.
- The first post-fix run #547 failed at source syntax validation due to that regex; corrected commit #348ffb1 triggers run #548, which is queued at report time.
- Test coverage still partial: Owner/Admin deposit and withdrawal proof/action targets and Admin MOU detail/acknowledge have source mapping but no dedicated authenticated target-ID runtime fixture. Production Owner route tests cannot run because no active Owner and no Owner credential/bootstrap bindings are configured.
- No production sessions or PII were read; no production API mutation was attempted. Koin resources remain absent and therefore not testable at this stage.
- **Result:** Admin/Owner source route matrix COMPLETED; two defects reproduced and candidate fixes committed; post-fix CI pending. Overall account-isolation criterion remains NO-GO.


### Run 26 post-fix verification — 2026-12-12T14:33:00+07:00

- Candidate PR #40 head `a74028abc0ac5c664aad0a709fb52a2dc8f286a1`; CI #549 / `48947476303` completed successfully: `npm run check && npm test`, 402/402 passed.
- Synthetic target-race tests now pass for (a) concurrent Owner deletion preserving at least one active Admin, (b) Admin status update refusing a target whose role changes after lookup, and (c) normal Member-only status change with one matching audit row.
- Local D1 migrations/export/restore in the same CI run: 22 migrations, 19 tables, 0 FK violations. Deployment job skipped.
- This closes the candidate regression test for the two reproduced races only. Production main remains unchanged; Admin/Owner proof/action/MOU target runtime coverage, live Owner authority, Member A/B Koin isolation and remaining Gate 0 evidence remain open.


### Run 26 Worker binding refresh — 2026-12-12T14:34:00+07:00

Cloudflare Worker settings returned binding names/types only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB` (D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`), `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. No Owner-specific `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD` binding was present. Secret values were not read. Production D1 confirms zero Owner guard rows and zero active Owner users. This keeps production Owner bootstrap/readiness **NO-GO**.


## Run 27 — remaining Admin/Owner target runtime fixtures — 2026-12-12T14:39:00+07:00

- Added `tests/gate0-admin-owner-target-runtime.test.mjs` on the PR #40 candidate branch. Ten in-memory SQLite tests cover exact target selection for Admin/Owner deposit and withdrawal proof reads, deposit approve/reject, withdrawal proof upload, withdrawal approve/reject, Owner approved-only proof access, and Admin MOU detail/acknowledgement.
- Together with the previous race tests, wallet target-role tests, Admin settlement runtime tests, Owner Admin lifecycle tests and wrong-role namespace tests, the candidate now exercises every currently identified Admin/Owner ID-bearing route family.
- CI #553 / `48947979800` passed `npm run check && npm test`: 412/412 tests. All ten new target tests passed. Local D1 migration/export/restore passed: 22 migrations, 19 tables, 0 FK violations. Production deploy skipped.
- Candidate test fixes: run #550/#551 exposed fixture SQL quoting issues; commits `5902997a32e1f192bc24a59877372861c4cc97d1` and `af8967f0d159ad9d7e58ead231104fc10751fb8c` corrected them.
- Coverage boundary: these are synthetic legacy-route tests, not production Admin/Owner sessions or Koin resources. Production Owner remains uninitialized (owner_guard=0, active Owner=0, no Owner credential/bootstrap binding names). Koin account isolation is not yet implemented.


### Run 28 — privileged resource-ID verification — 2026-12-12T14:53:06+07:00

- Task G0-AUTH-ISOLATION-029: **PASS for synthetic legacy privileged target-ID regression coverage**. Dedicated tests cover Owner deletion targets, last-active-Admin invariant and concurrent deletion; Admin status target role/self checks and role-change race; exact Admin/Owner deposit/withdrawal proof/action targets; MOU detail/acknowledgement target; wallet adjustment target role; and Member A/B ownership.
- Candidate PR #40 head 86bac9e33f17d399f910e14cca0d68c5d604b45f; CI #555 48949576673 SUCCESS. npm run check PASS; npm test 412/412 PASS. Local D1 migration/export/isolated restore PASS: 19 application tables, 22 migrations, 0 FK violations. Production deployment skipped.
- Temporary duplicate assertions introduced in the preceding experiment were removed after run #554 exposed two Node SQLite null-prototype deep-equality failures; the existing dedicated target-race/runtime tests remain the accepted coverage. Final run #555 is clean.
- Production Owner remains uninitialized: owner_guard=0, active Owner=0, active Admin=1, active Members=3. Worker secret-name inventory has no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY; secret values were not read.
- Koin A/B resource isolation remains BELUM DAPAT DIUJI because production main/D1 has no Koin resources. Admin users/accounts list role filtering is absent; whether Admin may see Owner control-account details is BELUM DIKETAHUI from the authoritative package.
- Evidence: docs/gate0/evidence/admin-owner-resource-id-tampering-20261212.md.
- No production source, Worker, D1 schema/data, balance, ledger, round, settlement, user, session or secret value changed. D1 SELECT reads reported rows_written=0.
- **Result:** synthetic privileged resource-ID test coverage closes this task only; production Owner readiness and overall Gate 0 remain **NO-GO**.


## Run 48 — Member access to legacy economic routes

- Current-main generic API dispatch authenticates Member via `biner_session` but does not enforce the new Koin non-cash feature boundary for legacy wallet, deposit, withdrawal, Dipay, exchange or trading endpoints.
- Existing synthetic tests use a Member role/session to exercise `POST /api/deposits` and `POST /api/trading/open`. Endpoint SQL binds the authenticated `user.id`, so the observed issue is scope exposure rather than demonstrated A/B account crossover.
- Koin navigation currently has no explicit route allowlist; legacy views remain in the shared base view map. Normal Koin menu does not link them, but deep-link/stale route reachability remains unverified.
- Candidate PR #41 adds route/API boundaries and synthetic tests; CI #556 was in progress at capture. No production auth/session/Worker/D1 change.
- External consumers remain BELUM DIKETAHUI; Gate 0 remains NO-GO.


### Run 48 validation addendum — 2026-12-12T15:37:05+07:00

- Candidate PR #41 head: `f82516c6fade3c0f99d3bb12514dc0b16cdfc537`.
- GitHub Actions Biner CI run **#566** (`48953126348`) completed **SUCCESS** on this head: `npm run check` passed and `npm test` passed **348/348**, zero failures, zero skipped.
- Earlier candidate CI failures were corrected: shared auth/public renderers were restored after the initial UI block replacement, and the non-cash disclosure assertion was aligned with the explicit wording. Final CI #566 is the passing evidence; cancelled/intermediate runs are not counted.
- PR #41 is open and unmerged. The change is candidate-only. The external-consumer inventory remains BELUM DIKETAHUI, so no merge or production deployment is authorized by this evidence.
- No public/auth renderer, main branch, Worker, D1, balances, ledger, rounds, settlements, users, sessions or secrets changed in production.


## Run 49 — observed Member API caller identity

- Seven-day Worker telemetry attributes 31 calls each to wallet, transaction and asset-position GET endpoints to Referer host `biner.my.id`; this matches the Member `refresh()` implementation. Two Dipay invoice POST attempts also came from Origin/Referer host `biner.my.id` and returned HTTP 503.
- No external Origin was observed for the listed legacy endpoints after applying an explicit AND filter. This does not exclude server-to-server clients without Origin or private/non-GitHub consumers; those remain BELUM DIKETAHUI.
- No account IDs, cookies, request bodies or personal records were collected. The candidate PR #41 blocks these endpoints for Member role and passed CI #566, but production remains unchanged.


## Run 50 — production Owner state refresh

- Current D1 role aggregates: admin=1, user=3, owner=0. `owner_guard` row count=0. This confirms no Owner bootstrap has completed in production.
- Owner bootstrap/role enforcement remains a critical NO-GO. The existing PR #40 candidate is the next source/test audit target; no production account provisioning or auth mutation was performed.


## Run 51 — G0-OWNER-BOOTSTRAP-050 — 2026-12-12T16:29:51.823+07:00

- Current-main source confirms a bootstrap routing defect: `/api/owner/bootstrap` is assigned the Owner cookie before the handler runs, so an authenticated Member's `biner_session` cannot reach the bootstrap handler (`src/index.js` around lines 1092–1093 and 1492–1503).
- Existing PR #40 candidate `86bac9e33f17d399f910e14cca0d68c5d604b45f` corrects the bootstrap-only session selection, adds Member-role validation and batches owner_guard, role promotion, audit and Owner-session creation atomically.
- Candidate runtime tests use synthetic identities for success, same-owner guard recovery, batch rollback, invalid key, wrong cookie, Admin-role rejection, existing guard and dedicated Owner credentials.
- GitHub Actions Biner CI #555 succeeded on the exact candidate head; local D1 migration/export/isolated restore and `npm run check && npm test` passed; production deploy was skipped.
- Fresh Cloudflare settings contain no `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD` binding names. Fresh production D1 aggregate remains `owner_guard=0`, active Owner=0, Admin=1, Member=3. Secret values and personal records were not read.
- **Assessment:** candidate code/test fix verified; production Owner readiness remains NO-GO. PR #40 remains draft/unmerged/un-deployed; no Owner provisioning or secret mutation was performed.
- Evidence: `evidence/owner-bootstrap-pr40-review-20261212.md`.


## Run 52 — privileged namespace and caller attribution (2026-12-12T17:29:36+07:00)

- Current main routes Admin and Owner namespaces through distinct session cookies and role gates at `src/index.js:1506–1507`. Admin financial routes remain privileged legacy controls; they are not Member self-service Koin APIs.
- Admin wallet adjustment takes an Admin-selected target `userId` from the body. Current main handler does not show target-role validation; PR #40 candidate adds target role='user' validation and repeats it inside the atomic UPDATE. Trade settlement target account is resolved from the position row selected by path ID, not a client-supplied target user ID.
- Owner global wallet/activity/proof routes are Owner-only. Owner system pause/resume is a legacy application-wide control, not Koin Winrate GLOBAL pause.
- Seven-day aggregate telemetry: 24 Admin/Owner requests without Referer returned 401; no successful no-Referer privileged API call was observed in this window. 88 Referer-present Admin/Owner events used host `biner.my.id`; successful Admin dashboard reads are consistent with the same-origin Admin UI. External private clients and traffic outside the observation window remain BELUM DIKETAHUI.
- Evidence: `evidence/admin-owner-legacy-financial-consumer-map-20261212.md`. No account/session/auth/secret or production change.


## Run 56 — Member API generic-session role bypass (2026-12-12T17:29:36+07:00)

- Fresh source inspection found that `requireUser()` validates an active session but does not enforce `role='user'`. Generic API paths use `biner_session`; only Admin/Owner namespaces had explicit role gates.
- Synthetic reproduction on PR #40: Admin token copied into `biner_session` reached `GET /api/wallet` and returned HTTP 200 instead of 403. CI #567 reproduced it: 414/415 pass, 1 new regression failure (`200 !== 403`).
- Candidate commit `da17d319dc19b5aac3b2475535e663769ab9f2f1` adds a shared User-role guard for all `biner_session` routes, except exact POST `/api/owner/bootstrap`, whose handler independently requires an active User. Admin/Owner namespaces keep separate cookies and role gates.
- The correction is pending CI; PR #40 remains draft/unmerged/undeployed. Evidence: `evidence/member-api-session-role-bypass-20261212.md`.

**Decision:** confirmed current-main role-boundary defect; candidate correction pending CI. Auth/ownership remains NO-GO.


### Candidate validation — generic Member API role guard (2026-12-12T17:29:36+07:00)

- PR #40 commit `da17d319dc19b5aac3b2475535e663769ab9f2f1` adds a shared User-role check for all `biner_session` routes, except exact POST `/api/owner/bootstrap`, which retains its own active-User check.
- CI #567 first reproduced the Admin token bypass (414/415, 1 failure: expected 403, got 200). After the correction, CI #568 SUCCESS: `npm run check` PASS; `npm test` 415/415 PASS. The local migration/export/restore stage also passed (22 migrations, 19 tables, 0 FK violations); production deploy skipped.
- The correction is still only on an OPEN/draft PR and is not in main or production. Production Owner readiness and Koin A/B isolation remain NO-GO.


## Run 59 — fresh production Owner readiness check — 2026-12-12T18:31:11.200+07:00 (Asia/Jakarta)

- Cloudflare Worker settings were read by name/type only. Existing bindings: ADMIN_PASSWORD secret_text, ADMIN_USERNAME secret_text, DB D1, GOOGLE_CLIENT_ID secret_text, GOOGLE_CLIENT_SECRET secret_text. No OWNER_USERNAME, OWNER_PASSWORD, or BINER_BOOTSTRAP_KEY binding was present. Secret values were not requested or exposed.
- Production D1 aggregate-only SELECT: owner_guard=0, active Owner=0, active Admin=1, active Member=3, sessions=3; 22 migrations applied through 0022_dipay_qris_invoices.sql.
- The generic Member API role bypass correction remains candidate-only on PR #40; the fresh production snapshot does not promote that candidate to production evidence. Production role bypass remains a release blocker until the approved correction is in main and deployed.
- Koin-specific balance/round/log/ledger/statistics/notification/profile resources remain absent, so Koin A/B resource-ID tampering cannot yet be tested against actual Koin endpoints.
- All D1 statements were SELECT-only; rows_written=0; changed_db=false. No production account, role, session, credential or secret was changed.


## Run 65 — production Owner configuration recheck (2026-12-12T21:40:20+07:00)

- Fresh Cloudflare Worker secret/settings GET (names only): ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET are present; OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. No secret values were read.
- Current-main code requires OWNER_USERNAME + OWNER_PASSWORD for Owner control login, otherwise returns 503 `CONTROL_LOGIN_NOT_CONFIGURED`. The alternative `POST /api/owner/bootstrap` requires BINER_BOOTSTRAP_KEY and a signed-in non-Owner account.
- Production D1 aggregate-only SELECT: 0 active Owner, 1 active Admin, 3 active User, 4 total users; `owner_guard` contains 0 rows. D1 Studio `rowsWritten=0`.
- Owner readiness is NOT READY. No production user was promoted, no secret was added, and no session/role/data was changed.
- Existing candidate PR #40 remains draft/unmerged; its CI evidence does not change production Owner readiness.
- Koin-specific A/B resource isolation remains untestable until the Koin resources exist after Gate 0.
- Evidence: `evidence/external-consumer-owner-config-20261212.md`.
- Next: `G0-AUTH-OWNER-BOOTSTRAP-QA-066` — synthetic QA test of bootstrap key validation, one-winner owner_guard semantics, and fail-closed behavior when the key is absent.


## Run 66 — Owner bootstrap route reproduction and candidate fix (2026-12-12T21:45:20+07:00)

Confirmed current-main defect:
- `src/index.js:1092–1093` selects `biner_owner_session` for every `/api/owner/*` route, including `POST /api/owner/bootstrap`.
- The bootstrap handler expects an authenticated non-Owner User, so a normal Member's `biner_session` is rejected with HTTP 401 before bootstrap-key validation.
- Diagnostic PR #43 on current main reproduced 401 where the missing-key path should return 403 and configured-key path should proceed. PR #43 was closed as superseded; CI failure remains evidence.

Candidate remediation:
- PR #40 changes only the exact bootstrap path to use `biner_session`; all other Owner routes remain on `biner_owner_session`.
- It restricts bootstrap to an active User, atomically claims `owner_guard`, promotes the first User, records audit, creates a separate strict Owner session and cleans up failed guard claims.
- Candidate tests cover missing key fail-closed, first claimant success + Owner session, second claimant rejection, and missing Owner login credentials.
- Candidate CI run #576 PASS: `npm run check`, `npm test` 418/418; local D1 migration/export/restore PASS (19 tables, 22 migrations, 0 foreign-key violations); production deploy SKIPPED.
- PR #40 remains draft/unmerged and has not changed production.

Production readiness:
- Worker settings still have no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY.
- Production D1 aggregate-only SELECT: active Owner 0, active Admin 1, active User 3, total 4; owner_guard rows 0.
- The code defect has a tested candidate fix, but production Owner setup remains NOT READY. No production secret or user/role/session was changed.
- Evidence: `evidence/owner-bootstrap-session-repro-20261212.md`.
- Gate 0 remains NO-GO. Next: `G0-AUTH-ROLE-ISOLATION-067` synthetic A/B session and resource-ownership tests across existing User/Admin/Owner routes; Koin resources remain BELUM DIKETAHUI.
