## Run 330 — CSRF context parity finding — 2026-12-19T11:40:00+07:00

- Main and deployed v89 `src/index.js:607-610` reject Origin mismatch and `Sec-Fetch-Site: cross-site`, but allow a cookie-authenticated unsafe request when Origin is absent and Fetch Metadata is `same-site`; they also do not fail closed when both context headers are missing.
- PR #128 candidate implements exact-Origin / same-origin Fetch Metadata enforcement and rejects missing cookie request context (`src/index.js:612-622`). Its local-D1 integration test covers sibling-origin and missing-context cases (around lines 474-489); exact-head CI passed 412/412.
- PR #128 remains an unreviewed draft, not merged/deployed. BOS-designated PR #102 is auth/security only but diverged 61 ahead / 15 behind main and has no independent review. Security Gate 0 remains NO-GO.



## Live metadata correction — 2026-12-19T11:38:57+07:00

A second read-only Cloudflare API read corrected the Worker identifiers/fingerprint in the initial Run 330 capture:
- Active deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1` (created 2026-12-15T04:30:16.168586Z).
- Active version 89 ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (100% traffic).
- Previous version 88 ID: `e24e7101-f494-4947-844a-e8c5a5b2721d`.
- SHA-256 of the 2,570,868-character read-only `content/v2` response payload: `a62e46fda7c947733496838660dab931f89ab980d9229abe17c969caadfed9e4`.
- Production Global pause state is `is_paused=0`; the read returned `rows_written=0`.
- Confirmed current production counts: Owner 0; owner_guard 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; batch records 0.

This correction supersedes the Worker deployment/version IDs and content fingerprint written in the first Run 330 capture. No production configuration changed.


## Run 330 — production Owner parity — 2026-12-19T11:35:28+07:00

- Current main source contains Owner singleton enforcement in `src/index.js:82-99` and atomic Member-first bootstrap/session/audit in `src/index.js:883-900`; Admin/Member role checks exist in `src/koin-engine.js:530-536`. This is source evidence, not production deployment evidence.
- Deployed Worker v89's `currentUser` query does not bind Owner sessions to `owner_guard`; its bootstrap sequence performs guard insert, role promotion and audit as separate D1 operations. Production Worker remains v89 at 100% traffic.
- Production D1 has 0 Owner users and 0 owner_guard rows. Worker secret binding names contain no `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY`; no secret values were read.
- BOS-designated auth/security PR #102 is open/unmergeable (61 ahead / 15 behind current main) and has no independent human review. Core Owner singleton/atomic-bootstrap logic is already present in current main; PR #102's remaining changes require exact-main reconciliation and independent review before release.
- Owner identity, approver, primary/backup custodian and recovery authority remain BELUM DIKETAHUI. No Owner provisioning or secret change occurred.
## Run 329 Owner/auth candidate validation

- PR #128 is the current narrow User/Admin/Owner role-boundary and CSRF candidate; exact head `5bc6846bd1452f6e6814d72f693c748a5f10aeae`, Actions #50436204059: **412/412 PASS**, deploy SKIPPED.
- Scope is limited to `src/index.js` and Wrangler/local-D1 auth integration tests. It tests role-cookie swaps, Admin/Owner Koin access, Owner singleton bootstrap and CSRF origin handling.
- PR #128 remains OPEN/DRAFT; no independent review thread was present at this check. Production Worker v89 is unchanged.
- Production Owner=0 and `owner_guard=0`; Owner credential binding/custody and production Owner readiness remain BELUM DIKETAHUI. Live Koin A/B isolation cannot be exercised while production Koin data is empty.
- Auth/account isolation remains **NO-GO** pending independent review, deployed parity and controlled acceptance.

Evidence: `evidence/run329-live-authority-ci-d1-reconciliation-20261219-1031wib.md`.

---

## Current Koin session and ownership snapshot — Run 327 (2026-12-19)

This section supersedes older statements below that Koin APIs do not exist on current main; those statements are historical snapshots.

- Current main routes Koin requests through `handleKoinRequest` after the Worker resolves the authenticated session user. Member account, round and ledger reads use that server-resolved `user.id`; create-round uses the same server-side user object.
- Admin policy/provisioning routes are separated under `/api/admin/koin/*` and guarded by the Admin role. Per User target ID is accepted only on the Admin policy route.
- Main tests cover round ownership, idempotency and Koin account isolation at source/local-D1 level. Production Koin accounts, ledger, rounds, policy versions and audit rows are all zero, so live A/B Koin resource tampering is not exercised.
- Production Owner count=0 and `owner_guard`=0. Owner secret binding names and secure Owner identity/bootstrap evidence remain BELUM DIKETAHUI. PR #102 is an open auth/security candidate, not deployed proof.
- Gate 0 auth/ownership remains NO-GO until deployed Worker parity, Owner authority/bootstrap and production-safe A/B acceptance are evidenced. No PII or secret values are included.

Evidence: Run 327 production read-only snapshot; PR #102 auth/security scope.

---

## Run 304 — production Owner and session isolation revalidation (2026-12-18)

Production D1 aggregate snapshot: users=5 (admin=1, Member=4, Owner=0); `owner_guard`=0; Koin accounts/ledger/rounds=0. Deployed Worker v89 has no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding names. No secret values were read.

Current main source expects those Owner secret names for bootstrap/login, while the existing production Worker is still v89 and was not updated. Current main's Owner authorization path does not yet enforce the full singleton guard contract present in candidate PR #102.

PR #102 remains OPEN/unmerged at head `7390f5c539a491c852227a475b2b623372671511`, based on `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`, which predates current main `ab4c068338c2aa26f6c3dc43237b832b1d53afc3`. Its last recorded exact-head validation passed 369 tests with 3 TODO; it has no independent review and has not been deployed. It must be synced and revalidated against current main in a non-production branch before review.

Member Koin endpoints use server-session `user.id` for account/round/ledger ownership. Per User policy target IDs are validated against active, verified Member accounts. This source-level ownership check is not a substitute for A/B live acceptance; production has no Koin accounts or rounds to test.

Full evidence: [Run 304 reconciliation](evidence/run304-current-main-production-reconciliation-20261218.md).

---

## Run 282 — deployed Worker Owner-session mismatch

Active Worker v89 content confirms the route-level cookie selection: `/api/admin/koin/*` resolves only `biner_admin_session`; `biner_owner_session` is selected only for `/api/owner/*`. The deployed bundle does not contain `requireKoinAdminUser`, although current main does. Worker settings lack `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`; production counts remain Owner=0 and `owner_guard`=0.

The main-source helper is not evidence of deployed Owner authorization. PR #108 covers Koin handler A/B ownership reads but is not a full browser/session or Owner-route test. Owner/Koin Admin isolation remains NO-GO.

---

## Run 282 follow-up — PR #108 exact-head validation

PR #108 carries the A/B Koin account/statistics, round-list and ledger read-isolation tests on current main. CI #50126207261 passed 364/364 and deploy-production was skipped. PR #107 was closed as superseded. The tests exercise the Koin handler with session-resolved user objects and foreign `user_id` query parameters; a full live A/B browser/session acceptance remains unproven. Production Owner credentials and guard remain absent/zero.

---

## Run 282 — Owner and Koin account isolation refresh

- Current main session code uses hashed server session tokens; Owner sessions are accepted for Koin Admin only when Owner identity passes the guard. Active Worker v89 has no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding; production Owner and `owner_guard` counts are zero.
- PR #107 test head was stale by one main commit (base `52880de`, current main `f607eaa`), despite CI 364/364 passing. Test-only changes were rebased onto current main in PR #108 (`69e224c6744f8ea28a8cd270885236aa562bad9f`); CI run `50126207261` was in progress at capture.
- PR #108 covers session-supplied user IDs at the Koin handler boundary for account/statistics, rounds and ledger. Full live A/B session verification remains unproven; no production users or sessions were changed.

---

## Run 277 — active Owner bootstrap and Koin Admin session blocker

- Live Worker version 89 source selects `biner_admin_session` for `/api/admin/*`, while Owner control login issues `biner_owner_session`; Koin Admin dispatch is behind the Admin session check. Owner cannot access `/api/admin/koin/*` on the active Worker.
- The deployed `/api/owner/bootstrap` route itself requires `biner_owner_session`, then checks `BINER_BOOTSTRAP_KEY`. Production has 0 Owner rows and 0 `owner_guard` rows, and the active version binding metadata omits `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`. First Owner bootstrap is therefore unreachable in the current deployment.
- Current main has an `isOwnerBootstrap` special case absent from the active Worker. PR #106 adds `requireKoinAdminUser` for Koin Admin routes; it remains open/unmerged. Its exact-head validation CI passed, but the deploy job was skipped.
- These are production facts; no Owner/session was provisioned or changed. No secret values were read.
- Full source/CI/D1 evidence: `evidence/run277-live-revalidation-20261217-2025wib.md`.

---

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


## Run 67 — Member A/B and role-boundary coverage — 2026-12-12T22:26:39.426+07:00

- Evidence: `evidence/member-ab-isolation-coverage-20261212.md`.
- Candidate PR #40 contains synthetic tests for A/B wallet, transaction/ledger, position, profile, notification and MOU isolation; foreign notification/MOU IDs are rejected, and client-supplied `userId` / `user_id` cannot change the Member session owner.
- Candidate privileged tests cover Admin/Owner namespace separation, exact target IDs, Member-only Admin wallet target, Admin/Owner target rejection, role-change races and last-active-Admin protection.
- Candidate source `currentUser()` resolves identity through the hashed session token and server-side `sessions.user_id`; the common Member-cookie route group adds `requireRole(user, ['user'])`. Member queries bind `user.id` for wallet, transaction/ledger, position, notification and profile data.
- Current production main remains unchanged and still lacks the generic Member-role guard. Run 56's synthetic reproduction showed an Admin token copied into `biner_session` could read `/api/wallet` (HTTP 200); PR #40 corrects this candidate-only. Current main's Admin wallet-adjust target-role check is also absent; PR #40 adds the Member-only predicate inside the atomic update.
- PR #40 CI #576 passed `npm run check` and `npm test` 418/418; local D1 migration/export/isolated restore passed (22 migrations, 19 tables, 0 FK violations); production deploy skipped. PR remains draft/unmerged.
- Fresh production D1 SELECT: 19 tables, 22 migrations, 0 active Owner, 1 active Admin, 3 active Members, owner_guard=0, 0 Koin-related tables; rowsWritten=0; changed_db=false.
- Koin balance/round/log/ledger/statistics/Winrate and Koin notification resource-ID isolation remains **BELUM DAPAT DIUJI** because current main/production has no Koin APIs or tables. Legacy asset positions/transactions do not satisfy this acceptance.
- Result: legacy synthetic A/B and candidate role-boundary coverage PASS; production auth/Owner readiness and Koin isolation remain NO-GO. No production change.


## Run 76 — production Owner bootstrap binding/state recheck — 2026-12-12T23:22:11+07:00

- Cloudflare Worker settings GET confirms only `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` bindings. `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME` and `OWNER_PASSWORD` are absent. Secret values were not read.
- Production D1 SELECT counts: `owner_guard=0`, active Owner users=0, active Admin users=1, active Member users=3; `rows_written=0`, `changed_db=false`.
- Current main contains no `POST /api/owner/bootstrap` route. PR #40 remains OPEN/DRAFT/UNMERGED; candidate route requires `BINER_BOOTSTRAP_KEY`. Its missing/incorrect-key regression test is present, but a passing candidate test does not provision the production secret or Owner.
- Evidence: `evidence/owner-bootstrap-secret-binding-readonly-20261212-2322wib.md`. No provisioning, secret mutation, role/session change or deployment.



## Run 77 — correction: current-main Owner bootstrap route exists — 2026-12-12T23:22:11+07:00

- Direct source inspection supersedes the earlier GitHub code-search result: current main contains `POST /api/owner/bootstrap` at `src/index.js` around line 1492.
- The handler takes target identity from the authenticated server session (`getSessionUser()` hashes the session cookie and joins `sessions` to `users`); it does not trust a client-supplied `user_id`.
- The route requires the missing `BINER_BOOTSTRAP_KEY`, then performs guard insert/read, role update and audit insert sequentially; it does not create a distinct Owner session/cookie and has no batch rollback cleanup. It is therefore present but unusable with current deployed bindings and has a partial-failure risk if later statements fail.
- Production `owner_guard=0`, active Owner=0. PR #40 candidate adds atomic batch/session behavior but remains draft/unmerged and still needs the missing key through release control.
- This corrects Run 76's statement “no route in main”; the correct status is **route exists, binding absent, Owner not bootstrapped**.



## Run 78 — Owner bootstrap partial-failure reproduction — 2026-12-12T23:22:11+07:00

- Current-main `POST /api/owner/bootstrap` uses separate `prepare().run()` statements for guard insert, role update and audit insert. An isolated synthetic SQLite reproduction injected an audit-insert abort after the first two writes.
- Result: sequential current-main path left `owner_guard=1` and user role `owner` with no audit row. Atomic transaction control left guard=0 and role=user after the same injected failure.
- PR #40 candidate uses `env.DB.batch([...])` and a separate Owner session; its seven fake-D1 tests cover audit/session thrown failures. Candidate tests are not yet a local D1 integration test.
- Cloudflare D1 docs specify batch atomicity; see the evidence file links. Production remains unchanged and currently has owner_guard=0/active Owner=0 because the bootstrap key is not bound.
- Evidence: `evidence/owner-bootstrap-partial-failure-sqlite-repro-20261212-2322wib.md`.


## Run 79 — real Wrangler local-D1 Owner bootstrap integration — 2026-12-12T23:53:11+07:00 (Asia/Jakarta)

- Candidate PR #40 head `4e220dcfe4f833aff251d85e1e4a97a3fc6521c4`; GitHub Actions CI #580 / run `49000164927` SUCCESS.
- New integration test `tests/owner-bootstrap-local-d1.integration.test.mjs` runs the candidate route through `wrangler dev --local` against the existing schema/migrations. It verifies missing-key HTTP 403 with zero state changes; an injected audit-trigger failure returns 500 and rolls back guard/role/audit/Owner-session changes; a retry succeeds; the distinct Owner cookie can read Owner API while the original Member cookie receives 401.
- The integration subtest passed in CI; `npm run check` PASS; `npm test` 419/419 PASS, 0 failures, 0 skipped. Local D1 export/restore: 22 migrations, 19 tables, 0 FK violations. Production deploy job SKIPPED.
- Fresh production version inspection confirms `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; active Worker v65 / deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, 100%. Owner bootstrap/credential bindings remain absent.
- Fresh production D1 SELECT: 19 tables, 22 migrations, owner_guard=0, active Owner=0, active Admin=1, active Member=3, Koin-specific table count=0. `rows_written=0`; `changed_db=false`.
- PR #40 remains OPEN/DRAFT/UNMERGED. This closes the local-D1 candidate test gap only; production Owner readiness and Koin A/B isolation remain NO-GO.
- Evidence: `evidence/owner-bootstrap-local-d1-integration-20261212-2353wib.md`.

## Run 82 — Admin wallet target-role and race protection on local D1 — 2026-12-13T00:05:27+07:00

- PR #40 candidate head `2a60b57bbeb06c284fa1d0aa425f38da725a72a3`; CI #584 validation SUCCESS, 419/419 tests, 0 skipped.
- A real Wrangler local-D1 Admin session attempts wallet adjustment against Admin and Owner targets. Both return 403 / `WALLET_TARGET_ROLE_FORBIDDEN`; wallet balances, ledger, idempotency and audit remain unchanged.
- A local SQLite trigger changes a Member target to Owner after the initial eligibility lookup and before the D1 batch. The in-batch `role='user'` predicate rejects the adjustment with 409; no wallet/ledger/idempotency/audit mutation remains.
- CI #585 adds the direct trade alias method test; validation SUCCESS, 419/419 tests, 0 skipped. See `evidence/admin-wallet-adjustment-local-d1-20261213-0005wib.md`.
- PR #40 remains draft/open/unmerged. Production Owner readiness remains NO-GO; no production account or role was changed.

## Run 84 — Member non-cash boundary against real local D1 — 2026-12-13T00:07:57+07:00

- PR #41 candidate head `27c26cfb28f77284f742131150bbb04f6f368d77`; CI #586 validation SUCCESS, 349/349 tests, 0 skipped.
- New Wrangler local-D1 integration uses a valid synthetic Member session and verifies all 11 legacy wallet/transaction/position/deposit/withdrawal/exchange/Dipay/trading routes return 410 / `KOIN_NON_CASH_SCOPE`.
- The test seeds only isolated local wallet/ledger fixtures, snapshots wallet/ledger/deposit/withdrawal/position/idempotency/audit/role state, and proves no mutation after the 11 blocked requests. Synthetic data is cleaned up.
- Production deployment job SKIPPED; PR #41 remains open/unmerged. Production main still has legacy Member routes until candidate release; no production data or account changed.
- Evidence: `evidence/member-noncash-local-d1-20261213-0007wib.md`.


## Run 87 — G0-AUTH-OWNER-BOOTSTRAP-PRODUCTION-READINESS-087 — 2026-12-13T00:23:49.662+07:00 (Asia/Jakarta)

- Production D1 read-only SELECT snapshot: `users` role counts admin=1, user=3, owner=0; `owner_guard` exists and contains 0 rows. The table's singleton guard references `users(id)`.
- Cloudflare active Worker v65 bindings contain only names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `DB`; `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, and `OWNER_PASSWORD` are absent. No secret values were read.
- Current main `src/index.js:1092-1093` sends every `/api/owner/*` route through `biner_owner_session`, so a Member cannot reach first-Owner bootstrap.
- PR #40 candidate head `49b28aa4aae512a1b1d73d82f4f5f3ddcdbc47a1` fixes exact POST bootstrap routing and uses `BINER_BOOTSTRAP_KEY`, but that binding is absent from deployed v65. PR #40 remains draft/open/unmerged.
- CI #585 / run `49001430921`: validation SUCCESS, local D1/export/restore steps SUCCESS, `npm run check` PASS, `npm test` 419/419 PASS; production deploy SKIPPED.
- Evidence: `docs/gate0/evidence/owner-bootstrap-production-readiness-20261213-0023wib.md`. **Owner production readiness remains NO-GO.**
- Production D1 SQL was SELECT-only; all queries report `rows_written=0`, `changed_db=false`. No production Worker/D1/user/role/session/secret/page/data mutation.

**Next exact task:** `G0-API-DIPAY-CALLBACK-POSITIVE-PATH-088` — test the valid signed callback flow with isolated local D1 and synthetic provider data; document external consumers and idempotency without a production callback or DML.


## Run 94 — G0-API-OWNER-RESOURCE-ISOLATION-094 — 2026-12-13T00:42:24.569+07:00 (Asia/Jakarta)

- Session owner is derived from `sessions.user_id` joined to active `users` after hashing the named cookie; Member data endpoints use `user.id`, not client `user_id`. Route-by-route source mapping and A/B evidence are in `docs/gate0/evidence/api-owner-resource-isolation-20261213-0042wib.md`.
- Current main has no explicit Member-role guard after `requireUser`; owner bootstrap is incorrectly routed to Owner cookie. Production v65 has no bootstrap/Owner credential bindings; D1 has 0 Owner and empty owner_guard.
- PR #40 candidate adds Member-role guard, bootstrap session fix, atomic Owner bootstrap, Admin wallet target-role guard, and A/B/resource-ID tests. CI #585 PASS: 419/419, check PASS, local D1 restore PASS; deploy SKIPPED. PR remains draft/open/unmerged.
- Auth/account isolation remains PARTIAL/NO-GO until candidate accepted and Owner bootstrap readiness is resolved.


## Run 95 — Owner bootstrap readiness/runbook — 2026-12-13T00:43:08.498+07:00 (Asia/Jakarta)

- PR #40 candidate contract is mapped: exact `POST /api/owner/bootstrap` uses Member cookie, role=user, requires `BINER_BOOTSTRAP_KEY` and JSON `bootstrapKey`, atomically claims `owner_guard`, promotes Member, audits, creates Owner session; separate Owner credentials disable bootstrap.
- Production v65 has no bootstrap/Owner credential bindings; D1 has 0 Owner and empty owner_guard. PR #40 is draft/unmerged, CI #585 419/419 PASS, deploy SKIPPED.
- Post-Gate0 runbook documented in `docs/gate0/evidence/owner-bootstrap-runbook-20261213-0043wib.md`; no secret provisioning or Owner promotion executed.
- Auth/account isolation remains PARTIAL/NO-GO.

## Run 97 — candidate cookie and resource isolation regression — 2026-12-13T02:22:09+07:00

- PR #40 candidate test `gate0-user-session-role-guard.test.mjs`: copied Admin/Owner token in Member cookie → 403 before DB access; separate Admin/Owner cookie alone → 401 on Member API; valid Member cookie → 200 and own wallet only.
- A/B tests cover wallet, ledger/transactions, positions, notifications, MOU and profile; foreign notification/MOU IDs are rejected with 404 and no writes; client-supplied foreign `userId` does not change the session owner.
- Real local-D1 Admin wallet target-role test rejects Admin/Owner targets with 403; synthetic role race returns 409; wallet/ledger/idempotency/audit remain unchanged.
- CI #585 passed 419/419 and local-D1 integration. Candidate PR #40 remains OPEN/DRAFT/UNMERGED, so these protections are not yet present in production main.
- Production still has no configured bootstrap key/Owner credential and no active Owner; this run did not create or promote any account.
- Evidence: `evidence/api-local-d1-contract-regression-20261213-0222wib.md`.
- Auth/account isolation remains PARTIAL/NO-GO.

### Run 97 CI #590 close-out — 2026-12-12T19:24:13Z

- PR #40 exact head `2d6ce1bf1d3eccbbca9db1f66fb5ae56800dbdab` passed CI #590, including the local-D1 Owner bootstrap/Admin target-role/OPTIONS/method matrix.
- The role-cookie, A/B foreign-ID and Admin target-role assertions are passing candidate evidence, not production protection; PR #40 remains OPEN/DRAFT/UNMERGED.
- No production Owner/account/role/session or secret was created or changed. Auth/account isolation remains PARTIAL/NO-GO.

## Run 100 — OAuth external callback controls — 2026-12-13T03:36+07:00

- Source confirms Google OAuth authorization-code + PKCE S256, random state/nonce/verifier cookies, state-cookie comparison before token exchange, RS256 ID-token verification, issuer/audience/expiry/email_verified checks and nonce comparison.
- Google provider-side client and exact authorized redirect URI registration are BELUM DIKETAHUI. Google official guidance requires exact redirect URI match and state validation; see `https://developers.google.com/identity/protocols/oauth2/web-server`.
- Candidate PR #40 adds a regression test for mismatched state rejecting before any D1 call; commit `7b549b1e10045999cd7cf42fd98735a8fec07fc2`; exact-head CI PENDING.
- Dipay provider account and callback registration remain BELUM DIKETAHUI; current code protocol does not match the publicly indexed `docs.dipay.id` QRIS notify header format. No provider probe or secret inspection.
- Evidence: `evidence/api-external-consumer-20261213-0336wib.md`.

### Run 100 addendum — OAuth negative-state test and production secret-name inventory

- PR #40 adds a negative Google OAuth callback test: mismatched `state` returns the state-error redirect before provider token exchange or D1 access. Exact head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`, CI #597 SUCCESS; test 130 passed.
- Production Worker secret names only: `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` are present. Actual values and Google Cloud Console authorized redirect URI list were not retrieved.
- No Dipay API key secret names appear in the Worker secret list; plain-text variables were not inspected. Dipay provider readiness remains BELUM DIKETAHUI.
- Evidence: `evidence/api-external-consumer-20261213-0336wib.md`.

## Run 105 — legacy Member API role/scope finding

- Current-main authenticated Member role is allowed to reach legacy deposit/withdrawal/exchange/trading/Dipay invoice handlers; the handlers derive owner from the server session `user.id`, but do not restrict role to a non-cash scope.
- Existing deposit runtime test confirms a Member session can create an IDR deposit request (HTTP 201, D1 write).
- Candidate PR #41 adds Member-only 410 scope guards before legacy D1 reads/writes and a zero-write regression suite across 11 routes. Exact head `1cb02692dbd1b5ded25c343b725fac75b53e1f26`; CI #600 pending.
- This closes neither third-party consumer inventory nor public Dipay callback semantics. No production mutation.
- Evidence: `evidence/api-legacy-member-access-20261213-0405wib.md`.

### Run 105 CI close-out — Member non-cash scope guard

- Candidate PR #41 exact head `1cb02692dbd1b5ded25c343b725fac75b53e1f26`, CI #600 PASS (350/350).
- Member-only server guard returns 410 `KOIN_NON_CASH_SCOPE` before legacy D1 access for 11 money/trading routes; tests use a synthetic session and a D1 stub that fails on non-session reads/writes.
- Member navigation blocks legacy pages; account-settings aliases to Profile. No public/auth page code or production deployment.
- Current-main legacy APIs remain accessible until approved release; PR #41 remains unmerged.
- Evidence: `evidence/api-legacy-member-access-20261213-0405wib.md`.

## Run 106 — A/B account ownership evidence — 2026-12-13T04:15+07:00

- Source owner derivation is session-based: `requireUser` supplies `user.id`; wallet, transactions/ledger/deposit/withdrawal/exchange/positions, notification, profile and Dipay status queries bind that ID.
- Dipay status uses invoice ID + session `user.id`; profile/password update uses `user.id`; notification read uses notification ID + `user.id`.
- Existing notifications runtime suite uses A/B synthetic accounts and verifies cross-account list/read isolation (6 tests). Candidate adds `/api/auth/me?user_id=B` and `/api/notifications?user_id=B` tests; exact PR #41 head CI pending.
- No dedicated A/B test for wallet/transactions/positions/profile PATCH/Dipay status. Koin balance/round/log/ledger/stats APIs absent, so future isolation cannot be tested.
- Candidate PR #41 Member-only 410 guard blocks 11 legacy financial/trading endpoints before D1 reads/writes; CI #600 passed 350/350.
- Evidence: `evidence/auth-ab-ownership-20261213-0415wib.md`.



## Run 107 — A/B profile PATCH target ownership

- Source evidence: current-main `src/index.js` lines 239–260 derive the actor from the hashed session cookie; lines 1111–1117 update `users.id=user.id` and audit the same `user.id`. The profile PATCH handler reads `body.name` only; client-supplied `user_id`/ `userId` cannot select another account.
- Candidate PR #41 adds a synthetic A/B PATCH test at `tests/notifications-runtime.test.mjs`, commit `8556284e2aee6dab343f7d1ea2d26c6b32490ec2`. The test checks Member A update, Member B unchanged, and audit actor/entity binding to A.
- Isolated `node --check` of the added test body passed. Exact commit CI is PENDING; CI #601 (352/352) validated the parent head only.
- Legacy profile target ownership is source-proven; candidate regression is not yet CI-proven. Admin wallet adjustment target-role eligibility and Koin resource isolation remain open. Production Owner guard remains empty (0 rows); Owner bootstrap and Koin-specific A/B remain NO-GO.
- Evidence: `evidence/auth-profile-patch-ab-20261213-0353wib.md`.


## Run 108 — Admin target-role enforcement

- Current main Admin wallet adjustment accepts `body.userId` and does not restrict target role before wallet/ledger batch writes (source `src/index.js` lines 1922–1935). A valid Admin can target an Admin/Owner wallet if that target has the requested asset row; this is a source-level defect, not a production mutation test.
- PR #40 candidate checks target role before idempotency and repeats the Member-role predicate inside the atomic wallet UPDATE to close a role-change race.
- Synthetic regression in `tests/gate0-admin-wallet-target-role.test.mjs` verifies Admin/Owner target rejection with zero ledger/idempotency/audit writes, Member target success, and role-change race rejection.
- Exact PR #40 candidate head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`, CI #597: 420/420 PASS; deploy SKIPPED. Candidate remains unmerged; current main/production is still unprotected.
- Profile PATCH A/B test from task 107 remains PENDING exact-head CI. Koin resource isolation remains untestable because current main has no Koin schema/API. Owner bootstrap remains unprovisioned on production.
- Evidence: `evidence/auth-admin-wallet-target-role-20261213-0354wib.md`.


## Run 109 — production Owner bootstrap readiness

- Current main routes `POST /api/owner/bootstrap` through the Owner cookie namespace while its handler expects a Member session. The route is unreachable to the intended first Member bootstrap path.
- Worker secret binding names are limited to Admin credentials and Google OAuth credentials; `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, and `OWNER_PASSWORD` are absent. No values were inspected.
- D1 role counts: one active Admin, three active Members, zero Owner; singleton `owner_guard` is empty.
- PR #40 candidate fixes the exact route-cookie selection, enforces active Member role, and atomically creates the Owner role, guard, audit row and separate strict Owner session. Its runtime tests cover success, invalid key, wrong role, cookie separation, existing guard and batch rollback. CI #597 passed 420/420; PR remains unmerged.
- Production Owner bootstrap is NOT READY. No live bootstrap attempt or production write was made.
- Evidence: `evidence/owner-bootstrap-production-readiness-20261213-0355wib.md`.


### Run 107 CI close-out — A/B profile PATCH

- Exact PR #41 head `8556284e2aee6dab343f7d1ea2d26c6b32490ec2`, Actions #602: 353/353 PASS, zero failures/skips; test 116 confirms Member A owns the PATCH and audit target despite foreign Member B identifiers in query/body.
- Source ownership and candidate regression are now both verified. PR #41 remains unmerged; this is candidate evidence only.
- Koin account ownership remains untestable until Koin APIs/schema are present on main. Current production resources remain unchanged.


## Run 121 — Member resource ownership map

- Candidate Koin balance/history/round list/detail queries all use session-derived `user.id`; detail additionally constrains `id=? AND user_id=?` and returns 404 for a foreign round.
- `createRound` uses `user.id` for account, reservation, ledger and round writes; Member API requires active role=user. Current Worker passes the user resolved from the server session.
- Candidate tests prove summary binds Member A and list query binds Member A, but do not include Member B records or a foreign round-ID attempt. No Koin history A/B or round-detail tampering test exists.
- No Koin stats API exists. Profile/notification A/B tests in PR #41 pass exact-head CI #602 (353/353); PR #41 remains unmerged.
- Evidence: `evidence/koin-member-resource-ownership-20261213-0407wib.md`.
- Source ownership PASS; Koin A/B integration coverage PARTIAL.


## Run 122 — Koin session namespace and role routing

- Current main and candidate use `biner_admin_session` for `/api/admin/*`, `biner_owner_session` for `/api/owner/*`, and `biner_session` for other authenticated API routes.
- Candidate PR #38 calls `handleKoinApi` only after `requireUser`; Member Koin routes require active role=user and Admin Koin routes require active role=admin. Owner is not accepted by `assertAdmin`; no Owner Koin route exists.
- This is source-consistent for the named Member/Admin surfaces. Whether Owner should also access Admin Winrate is BELUM DIKETAHUI. No integration test exercises actual cookie selection for Koin routes; existing tests invoke handler with role objects.
- Evidence: `evidence/koin-session-route-consistency-20261213-0408wib.md`.


## Run 125 — complete route-group role map

- Current-main `/api/admin/*` and `/api/owner/*` groups have explicit group-level role guards (admin and owner respectively). Member routes use Member session.
- Public provider callback uses HMAC; public MOU signing uses capability token and one-time state. Health/config/market and auth login/register are public.
- Owner bootstrap is the exception: session selector chooses Owner cookie before the first-owner handler can use the intended bootstrap identity. PR #40 candidate fixes the route-specific session selection but is unmerged.
- Full route/method/session map: `evidence/api-route-method-manifest-20261213-0410wib.md`.


## Run 126 — Owner bootstrap authentication and first-owner readiness

- Source proof: current main routes all `/api/owner/*` requests through `biner_owner_session` before the bootstrap handler; an active Member only has `biner_session`, so `POST /api/owner/bootstrap` returns 401 before bootstrap-key validation.
- Current handler then performs separate guard/role/audit writes and does not issue an Owner cookie. This leaves a partial-failure and session-transition defect.
- PR #40 candidate fixes only the exact bootstrap route's cookie namespace, requires active Member role, rejects Admin/Owner, atomically writes owner_guard/role/audit/separate Owner session, and tests cookie separation and failure rollback. Exact-head CI #597 passed 420/420; deployment skipped.
- Production D1 remains 1 Admin / 3 Members / 0 Owner; owner_guard has 0 rows. Current Worker settings do not expose bootstrap-key or Owner credential binding names. No bootstrap request, role promotion, credential provisioning, or session write was performed.
- PR #40 remains DRAFT/OPEN/UNMERGED with no submitted review. Candidate proof does not establish production readiness.
- Evidence: `evidence/owner-bootstrap-regression-20261213-0428wib.md`.
- **Decision:** Owner bootstrap/auth readiness NO-GO until current-main defect is safely integrated through change control and production bootstrap/login prerequisites are configured and verified. No public/auth page UI was changed.

**Next exact task:** `G0-KOIN-CANDIDATE-CURRENT-HEAD-127`.


## Run 127 — Koin session ownership and OAuth legacy-wallet regression

- PR #38 dispatch selects the server session cookie namespace by route, calls `requireUser`, then passes the resolved server-side user to `handleKoinApi`; client-supplied Member `user_id` is not used as the owner for summary/history/round/detail reads.
- Candidate SQL scopes Member history, summary and round detail by authenticated `user.id`. Comprehensive A/B tampering tests for all requested resource families remain missing; stats/notification/profile endpoints are not implemented in the candidate.
- PR #44 removes legacy multi-asset wallet-row insertion from Google OAuth registration and adds a regression assertion. Auth UI is unchanged. PR #44 CI #648 passed 359/359; branch remains unmerged/undeployed.
- Production Owner bootstrap remains NO-GO from Run 126; PR #40 is still unmerged and production Owner/bootstrap configuration remains absent.
- Evidence: `evidence/koin-technical-state-no-auto-refund-20261213-0533wib.md`.

## Run 130 — production Owner bootstrap defect and fix candidate — 2026-12-13T06:34:01+07:00

### Production evidence
- Current main `src/index.js:577` selects `biner_owner_session` for every `/api/owner/*`, including `POST /api/owner/bootstrap`; Member login issues `biner_session`. The Member cannot reach bootstrap.
- Current `src/index.js:633-645` splits owner_guard, role promotion and audit into separate writes and returns no Owner session cookie.
- Worker settings expose binding names/types only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credentials or `BINER_BOOTSTRAP_KEY`.
- Live D1 role count: 1 Admin, 3 Member; `owner_guard=0`. No Owner account is initialized.

### Non-production fix
- PR #48, branch `fix/gate0-owner-bootstrap-main-20261213-run11`, based on current main `431a01a`.
- `src/index.js:577` now routes only `POST /api/owner/bootstrap` through the authenticated Member cookie; all other Member-session API paths require role `user`.
- `src/index.js:634-675` performs Owner guard reservation, role promotion, audit and separate Owner session creation in one D1 batch, and returns a secure `biner_owner_session` cookie.
- Seven synthetic runtime regression tests added in `tests/owner-bootstrap-runtime.test.mjs`.
- PR #48 head `039bbe00d32d53b0d9d3f55edf6220044b4eaaaa`; Actions #662 validation in progress. No production deployment or D1 mutation.

### Blockers
- `BINER_BOOTSTRAP_KEY` is absent from production Worker settings. The code fix cannot initialize the first Owner until the secret is provisioned under change control.
- Exact-head CI pending. Account A/B coverage for current active profile/notification routes and future Koin endpoints remains incomplete.
- **Auth/Owner isolation: NO-GO** until CI, controlled secret provisioning and full regression evidence.
- Evidence: `evidence/owner-bootstrap-blocker-and-fix-20261213-0634wib.md`.

## Run 131 — Owner bootstrap exact-head CI result

- PR #48 head `61db253f8c0a0daca4710d13e8a6a7d451403ac8` passes Actions #663: `npm run check` and `npm test`, 290/290, 0 failures. Deploy job skipped.
- Actions #662 failed only the old static audit assertion expecting the previous non-atomic helper; the assertion was updated to verify the atomic audit INSERT and the next exact-head run passed.
- Current production still lacks `BINER_BOOTSTRAP_KEY` and has no Owner/owner_guard row. PR #48 remains unmerged; production bootstrap remains blocked pending controlled secret provisioning.
- Evidence: `evidence/owner-bootstrap-ci-663-and-market-reference-20261213-0635wib.md`.

## Run 132 — Member A/B profile and notification ownership tests

- Profile source `src/index.js:581-588` binds update to server-session `user.id`; client `user_id` is ignored.
- Notification source `src/index.js:602-625` scopes GET, mark-one and mark-all to session `user.id`.
- Existing six `notifications-runtime.test.mjs` tests include A/B notification isolation and passed in the full suite.
- Added `tests/profile-ownership-runtime.test.mjs` on PR #48: A's forged B identifier cannot update B; audit remains attributed to A; Admin role through Member cookie gets 403; Admin cookie alone gets 401.
- PR #48 exact head `e5f8a73a251948c3a92c9ac3fc8678897fbfaec5` passed Actions #665: `npm run check` + `npm test`, 293/293, 0 failures; deploy skipped.
- Koin balance/round/log/ledger/stats A/B isolation remains BELUM DIKETAHUI because those endpoints/tables do not exist in production main. PR #38 candidate is unmerged and not exact-head CI certified.
- Evidence: `evidence/profile-notification-account-isolation-20261213-0638wib.md`.

## Run 133 — transport security and API throttling

- Auth/login/register throttling is 8 failed attempts per 900 seconds with a 900-second block; 429 code `RATE_LIMITED`, no `Retry-After`.
- No global API rate limiter; no CORS allow-origin/preflight. Same-origin only.
- Cloudflare zone `biner.my.id`: HSTS disabled, `always_use_https=off`, SSL mode `full`; Worker emits no HSTS. This is a critical security release blocker.
- Evidence: `evidence/api-security-cors-rate-limit-20261213-0638wib.md`.

## Run 136 PR #51 current-main Owner bootstrap rebase

- PR #48 was based on `431a01a` and became non-mergeable after PR #49 advanced main.
- Recreated the same Owner bootstrap fix on branch `fix/gate0-owner-bootstrap-main-20261213-current`, based on current main `1098779`; PR #51 head `4c43bc0971fa18151043921104d2b54ec5fd42c0`.
- Includes atomic Owner bootstrap, Member role isolation, seven bootstrap tests and three profile A/B tests. Actions #669 validation in progress.
- Production Owner secret remains absent; no production Owner exists; no secret or D1 mutation.

## Run 137 — Owner bootstrap current-main CI completed

- PR #51 based on current main `1098779`, head `4c43bc0971fa18151043921104d2b54ec5fd42c0`, ready for review and mergeable.
- Actions #669 PASS: `npm run check` + `npm test`, 294/294, 0 failures; deployment skipped.
- PR #48 closed unmerged as superseded. PR #51 remains unmerged; `BINER_BOOTSTRAP_KEY` is still absent from production Worker settings, so first Owner remains uninitialized.
- PR #50 notification poller candidate also passes CI #668 (287/287), but remains unmerged.
- Evidence: `evidence/owner-bootstrap-blocker-and-fix-20261213-0634wib.md`.


## Run 140 — Owner and account-isolation revalidation

- Current main resolves Member identity from the server session and scopes profile/notification reads and writes to `user.id`.
- First Owner bootstrap remains unreachable on current main because `/api/owner/bootstrap` requires the Owner session cookie before the bootstrap handler.
- PR #51 current-main candidate `4c43bc0971fa18151043921104d2b54ec5fd42c0`: Actions #669, `npm run check` PASS, 294/294 tests PASS; deploy skipped; PR open/unmerged.
- Production has Owner=0 and owner_guard=0; Worker lacks `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, and `OWNER_PASSWORD`. Secret values were not read.
- Koin balance/round/log/ledger/statistics A/B isolation remains BELUM DIKETAHUI because the resources and endpoints do not exist in production.
- Evidence: `evidence/gate0-run140-current-main-domain-d1-ui-qa-20261213-0732wib.md`.

## Run 141 — production identity aggregate and bootstrap recheck

- Aggregate-only D1 query: 4 users total (1 active Admin, 3 active User), 0 Owner, 0 `owner_guard` rows, 3 sessions. No personal records or balances selected.
- Worker secret names include Admin and Google OAuth only; `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, and `OWNER_PASSWORD` are absent. Secret values were not read.
- PR #51 current-main Owner bootstrap candidate remains open/unmerged; Actions #669 validates 294/294 and skips deploy. Current-main bootstrap session-cookie ordering remains a critical defect; production Owner cannot be initialized from the current state.
- Koin A/B account isolation remains BELUM DIKETAHUI because no production Koin routes/schema exist. Existing legacy wallets are not evidence of Koin ownership isolation.
- Evidence: `evidence/gate0-run141-live-public-d1-market-20261213-0837wib.md`.

## Owner bootstrap lost-response recovery candidate — 2026-12-13

- PR #51 review identified a reproducible recovery gap: if the initial atomic Owner bootstrap commits but the response containing `Set-Cookie` is lost, the original Member session resolves to role Owner and the retry was rejected before a replacement Owner session could be issued.
- Non-production candidate branch `fix/gate0-owner-bootstrap-main-20261213-current` now allows recovery only when: the authenticated session resolves to the same active Owner, `owner_guard.singleton_id=1` belongs to that user, the bootstrap key is valid, and dedicated Owner credentials are not configured.
- Recovery inserts a fresh four-hour `biner_owner_session` and append-only `OWNER_BOOTSTRAP_SESSION_RECOVERED` audit event in one D1 batch. It does not alter role or guard ownership.
- Added synthetic runtime tests for successful recovery, guard-owner mismatch rejection, and invalid-key rejection. Candidate head: `e869fbe3b8240e1e6fcb12de291bc4f512514f26`.
- CI for the exact new head was not yet returned at documentation time; mark candidate test verification PENDING. No merge, production secret, Owner provisioning, D1 write, or deployment.
- Production remains NO-GO: active Owner count 0 and `owner_guard` count 0; bootstrap secret/configuration readiness remains BELUM DIKETAHUI.

### Owner bootstrap recovery CI result — exact PR #51 head

- Exact head `e869fbe3b8240e1e6fcb12de291bc4f512514f26`; GitHub Actions Run #675 / run ID `49061799388`.
- Validation job SUCCESS; `npm run check` PASS; `npm test` 297/297 PASS, 0 failures; new recovery tests #100–102 all PASS.
- Deploy job SKIPPED. No production change.
- Requested a fresh Codex review on the updated head; review resolution is pending.

### Owner bootstrap SQLite semantics check

- Replayed the initial promotion and lost-response recovery SQL statement sequence against isolated in-memory SQLite using synthetic IDs.
- Verified `changes()=1` chains for Owner promotion/session/audit, replacement Owner session/audit, and zero insert on mismatched singleton guard.
- Result: SQLite SQL semantics PASS. This is not a D1-local integration test and not production evidence.
- Evidence: `evidence/gate0-owner-bootstrap-sqlite-semantics-run143-20261213.md`.

### Member route allowlist candidate CI

- PR #53 head `05a78c5be38ffd3102f4c1628130567c51991abd` adds a Member-only route allowlist and safe navigation fallback.
- Exact-head Actions #681: `npm run check` PASS, `npm test` 289/289 PASS, local-D1 legacy-route integration PASS.
- Public/auth renderer and auth API blocks remain byte-identical to current main. No backend auth or API source changes in PR #53.
- PR is open and mergeable; fresh code review pending; no production merge/deploy.

## Run 143 — Owner bootstrap local-D1 recovery regression

- PR #51 exact head `c640658e57fecd1a0db74ae7f99360ef7f79c5f3`, based on current main, mergeable=true, not merged.
- Added `tests/owner-bootstrap-recovery-local-d1.integration.test.mjs` using existing `biner-db` binding with Wrangler `--local) only and synthetic QA users.
- The test verifies lost Set-Cookie recovery using the original Member session, replacement Owner session acceptance, singleton owner_guard, bootstrap/recovery audit events, rejection of a second Member, and rejection of an invalid key.
- Actions #682: `npm run check` PASS; `npm test` 298/298 PASS; local-D1 integration PASS; deployment job SKIPPED.
- Fresh code review requested; response pending. Production Owner count remains 0 and owner_guard remains empty; no production bootstrap was performed.
- Evidence: `evidence/gate0-owner-bootstrap-local-d1-recovery-run143-20261213.md`.

## Owner bootstrap candidate re-review — PR #51

- Current-main candidate PR #51 exact head: `c640658e57fecd1a0db74ae7f99360ef7f79c5f3`.
- Actions #682 / run `49063521908`: `npm run check` PASS; `npm test` 298/298 PASS; local-D1 lost-response recovery integration PASS; production deploy skipped.
- Fresh Codex re-review on exact head completed with no findings.
- Candidate remains open/unmerged. Production Owner readiness remains NO-GO: active Owner and singleton `owner_guard` are absent, and production bootstrap credential readiness is not verified. No production Owner was provisioned and no secret/session changed.

## Run 145 — Member settings route candidate and Owner binding recheck

- PR #53 exact head 822605cb30b1c234dcf906d1e845f4bb05ccdf84 now allowlists account-settings, exposes the existing profile/password forms, and leaves secondary-page bottom navigation unselected.
- The prior P2 review thread is resolved/outdated; fresh Codex re-review on the exact head reports no major issues.
- Current main and candidate publicLandingView() and authView() are byte-identical; entire src/index.js is byte-identical. The existing profile/password API handlers remain session-bound and update using server-resolved user.id.
- PR #53 remains open/unmerged; production main still does not contain this candidate fix.
- Fresh Worker settings metadata lists only Admin, D1, and Google OAuth binding names; BINER_BOOTSTRAP_KEY, OWNER_USERNAME, and OWNER_PASSWORD are absent. Secret values were not read.
- Production identity aggregate remains Owner=0 and owner_guard=0. Owner readiness: NO-GO. Koin A/B ownership remains BELUM DIKETAHUI because Koin endpoints/tables are absent.
- Evidence: evidence/gate0-run145-pr53-review-d1-schema-20261213.md.

## Run 145 — Member render-boundary and data-loading correction

- Current main render() already applies an inline Member route allowlist and resets disallowed routes to home before view selection.
- memberNavigate() itself does not reject invalid routes before state mutation; memberBack() can choose legacy fallback targets, but render-time allowlist resets them. PR #53 adds earlier route rejection and safe back-target validation.
- The account-settings route is already in the current-main allowlist and maps to accountSettingsView. PR #53 changes secondary tab highlighting and navigation hardening; it is not the first allowlist.
- Member refresh clears wallet, walletTotalIdr, transactions and positions, and loads only notifications and auth/me. Koin endpoints do not exist.
- No A/B Koin ownership test is possible because there are no Koin tables/endpoints.
- Evidence: evidence/gate0-koin-member-fixture-boundary-audit-run145-20261213.md.

## Run 145 — Admin Winrate authorization boundary

- Current Admin UI data fetches are /api/admin/users and /api/admin/audit; these are behind the Admin session and requireRole(user,['admin']).
- No Winrate policy API or endpoint-specific permission check exists. Admin authorization for policy create/update/pause/audit therefore remains BELUM DIKETAHUI / NOT IMPLEMENTED, not inferred from the general Admin role guard.
- No per-user target user_id validation or policy target ownership isolation exists in source because no Per User policy endpoint exists.
- Evidence: evidence/gate0-admin-winrate-source-audit-run145-20261213.md.

## Run 145 — Owner bootstrap and role-isolation recheck

- Current main selects biner_owner_session for all /api/owner/* paths before requireUser(); /api/owner/bootstrap is therefore unreachable from a Member biner_session. Owner login returns 503 when OWNER_USERNAME/OWNER_PASSWORD are absent.
- PR #51 exact head c640658e57fecd1a0db74ae7f99360ef7f79c5f3 selects biner_session only for POST /api/owner/bootstrap, restricts normal Member-session requests to role user, and uses owner_guard ownership for same-user lost-cookie recovery.
- Candidate bootstrap/recovery writes owner_guard, role, audit event and Owner session in a D1 batch; a different Member and invalid key are rejected.
- Current production Worker settings have no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY names. Production active Owner=0, owner_guard=0.
- Candidate route has no route-specific authBlocked/rateLimitAuth call; external Cloudflare rate-limit rule is BELUM DIKETAHUI. Security review requested; result pending.
- Evidence: evidence/gate0-owner-bootstrap-role-isolation-run145-20261213.md.


## Run 146 — Owner bootstrap security hardening candidate

- Fresh review found that the prior PR #51 candidate lacked route-specific throttling for bootstrap-key guesses and that the global pause gate blocked same-Owner lost-cookie recovery.
- Candidate PR #51 head `8a77e0e793abb974735a36895faab6e60f8a84e2` now uses two persistent attempt keys: Cloudflare client IP and authenticated user ID. Existing `authBlocked`/ `rateLimitAuth` are applied before request-body parsing and secret comparison; eight attempts trigger the existing 15-minute block; successful key validation clears both counters. Secret comparison uses `constantTimeEqual`.
- `/api/owner/bootstrap` is pause-exempt only to reach the handler. The handler blocks first-time Member promotion while paused; same-Owner recovery still requires active Owner role, matching `owner_guard.singleton_id=1`, and the configured bootstrap key.
- Runtime regression tests and local-D1 integration cover rate limiting, 429 behavior, paused Member rejection, paused same-Owner recovery, guard ownership, and session/audit invariants.
- Actions #49072063376: check PASS; tests 300/300 PASS; local-D1 integration PASS; deploy skipped.
- Both related P2 review threads resolved. Fresh Codex security review remains pending at capture.
- Production secret binding names read without values: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner/bootstrap secret names present. Active Owner=0; owner_guard=0.
- **Candidate auth behavior: source/CI PASS. Production Owner readiness: NO-GO.** No Owner account or secret provisioned.
- Evidence: `evidence/gate0-owner-bootstrap-security-hardening-run146-20261213.md`.


## Run 147 — atomic Owner bootstrap admission

- Revalidated current production Owner readiness: active Owner=0; owner_guard=0; no Owner bootstrap secret binding names. No secret values were read.
- Latest Codex P2 found a race in separate `authBlocked` reads and `rateLimitAuth` writes.
- PR #51 now uses one atomic D1 statement for both IP and authenticated-user admission/counters. If either dimension is blocked, neither is incremented and the key is not compared.
- Runtime regression: 24 concurrent guesses → 8 admitted invalid-key comparisons (403), 16 rejected (429), both counters stop at 8.
- Local-D1 integration exercises the same concurrent burst and verifies persisted counters and block state.
- Actions #687 / `49076559159`: check PASS; tests 301/301 PASS; local-D1 integration PASS; deploy skipped.
- P2 thread `PRRT_kwDOWLwST87DaS99` resolved after fix and CI. Fresh independent Codex security review requested against head `162967922317030fb924d32fb0e8af4734d75626`, pending.
- **Candidate auth hardening: source/CI PASS. Production Owner readiness: NO-GO.**
- Evidence: `evidence/gate0-run147-owner-atomic-admission-d1-time-travel-20261213.md`.


## Run 147 — route-by-route role and A/B ownership revalidation

- Current main Admin/Owner API group enforces `admin` or `owner` roles after session resolution; sensitive status/admin-management/system/audit handlers repeat explicit guards.
- Current main does not globally require role `user` for Member-scoped profile/notification routes. PR #51 candidate adds `requireRole(user,['user'])` for all Member-cookie routes except `POST /api/owner/bootstrap`.
- Current main Owner bootstrap route selects `biner_owner_session` due its path prefix, preventing the initial Member session from reaching bootstrap. Candidate PR #51 special-cases the bootstrap route to use the authenticated Member cookie and validates role/guard ownership.
- Profile SQL uses session-derived `user.id`; notification list/unread/mark-all/individual-read SQL also scopes to `user.id`.
- Existing candidate profile tests verify Member A cannot update Member B profile using client-supplied IDs and Admin cannot use a Member cookie.
- New candidate notification tests verify Member A sees only A notifications, cannot mark B's notification read, and mark-all-read leaves B untouched.
- New candidate Owner test verifies the retained Member cookie cannot access Member notification APIs after Owner promotion.
- Balance/round/log/ledger/statistics A/B ownership is BELUM DIKETAHUI because those APIs do not exist on current main.
- External consumers beyond first-party browser UI/providers: BELUM DIKETAHUI.
- Evidence: `evidence/gate0-run147-api-session-role-isolation-map-20261213.md`.


### Run 147 exact-head CI result

- PR #51 head `6368102e352ae2b95e9a205746b0de64e0cc1574`.
- New A/B notification tests and retained Member-session role-isolation test passed.
- Actions #689 / `49077069082`: `npm run check` PASS; `npm test` 305/305 PASS, 0 failures, 0 skipped; local-D1 integration PASS; Worker deployment skipped.
- Fresh independent Codex security review requested on exact head, pending.
- Production Owner readiness remains NO-GO; no Owner/secret provisioning was performed.


## Run 148 — legacy Owner without owner_guard P2

- Codex review on PR #51 head `6368102e352ae2b95e9a205746b0de64e0cc1574` found that a pre-existing `users.role='owner'` row created by `controlLogin` could lack `owner_guard`, allowing bootstrap to promote a second Owner if dedicated credentials were later removed.
- Fixed on existing PR branch in commit `63dce1a15a47377b7f229ca6c453ea72f9314a38`: guard insertion and promotion both require no existing Owner row inside the same D1 batch; failed promotion detects a legacy Owner and returns `409 OWNER_ALREADY_INITIALIZED`.
- Added runtime and local-D1 regression coverage for the legacy Owner/no-guard state and verified no second role, guard, session, or audit mutation in the synthetic scenario.
- New exact-head CI run `49081794046` was IN_PROGRESS at evidence capture; previous parent CI 305/305 PASS. Fresh security review requested in PR comment `7668175910`, pending.
- PR #51 remains open/unmerged/undeployed. Production Owner readiness remains NO-GO because Owner secrets and active Owner/guard rows are absent.
- Evidence: `evidence/gate0-run148-legacy-owner-singleton-guard-fix-20261213.md`.


### Run 148 — exact-head duplicate-Owner regression result

- PR #51 head: `63dce1a15a47377b7f229ca6c453ea72f9314a38`.
- Fix prevents bootstrap when a legacy `users.role='owner'` row exists without `owner_guard`: guard insert and role promotion both require no existing Owner row in the same D1 batch; failed promotion detects the existing Owner and returns `409 OWNER_ALREADY_INITIALIZED`.
- Runtime regression and local-D1 integration scenario both pass. The integration seeds a synthetic legacy Owner without guard, verifies Member bootstrap is rejected without role/guard/session/audit changes, removes the synthetic row, then continues the normal recovery flow.
- Actions run `49081794046`: `npm run check` PASS; `npm test` 306/306 PASS, 0 failures, 0 skipped; local-D1 integration PASS; Worker deployment job SKIPPED.
- Fresh Codex security review of exact head requested in PR comment `7668175910`; review result and P2 thread resolution remain pending.
- PR #51 remains open/unmerged/undeployed. Production Owner readiness remains NO-GO.
- Evidence: `evidence/gate0-run148-legacy-owner-singleton-guard-fix-20261213.md`.


## Run 149 — dedicated Owner login singleton P2 candidate

- Codex review identified a second-Owner path in dedicated `POST /api/owner/login`: `controlLogin()` called `ensureControlUser()`, which could create a new Owner independently of the Member-bootstrap `owner_guard`.
- PR #51 candidate head `d659920b510542b590155abdc04a420f1619d11e` now routes Owner account resolution through `ensureOwnerControlUser()`.
- Candidate reuses the only active guarded Owner; adopts exactly one active legacy Owner without a guard; atomically creates a new Owner plus guard when no Owner exists; and fails closed with `409 OWNER_SINGLETON_CONFLICT` for duplicate Owners or inconsistent/orphan guard state. Disabled Owner returns a controlled denial. Failure occurs before session/audit creation.
- Runtime coverage verifies fresh/repeated login, Member-bootstrap Owner reuse, one-legacy-Owner adoption, duplicate Owner rejection, guard mismatch rejection, and 12 concurrent logins converging on one Owner.
- Local-D1 integration verifies the SQL path for first and repeated dedicated login using disposable `--persist-to` state.
- Actions run 703 / `49088044036`: `npm run check` PASS; `npm test` 313/313 PASS; failures 0; skipped 0; local-D1 integration PASS; deployment skipped.
- Fresh Codex review requested on exact head in PR comment `7669091462`; review pending. The P2 thread remains unresolved pending independent confirmation.
- PR #51 remains open/unmerged/undeployed. Current main still lacks this candidate fix. Production Owner readiness remains NO-GO: Owner secret binding names absent; Owner rows=0; owner_guard rows=0.
- Evidence: `evidence/gate0-run149-dedicated-owner-login-singleton-d1-catalog-20261213.md`.


## Run 152 — Owner bootstrap candidate review status

- PR #51 exact head 248841a585acf613ea67a2dbb2373bde907dc18a includes the lost-response recovery, dual-dimension bootstrap throttling, atomic attempt admission, paused same-Owner recovery, existing-Owner guard, dedicated-login singleton and disposable local-D1 test fixes.
- Exact-head Actions 49092701854 passes npm run check, npm test 313/313 and both local-D1 integration tests; production deployment skipped.
- Codex general review of exact head reports no major issues; all seven inline review threads are resolved.
- Explicit security-review request 7670571790 remains PENDING; the current PR review summary reports no security-review commit/status. This is not security approval.
- Production Worker has no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY secret binding names; no secret values were read. Production active Owner=0 and owner_guard=0.
- Candidate remains open/unmerged/undeployed. Production Owner provisioning/readiness remains NO-GO.
- Evidence: evidence/run152-package-worker-d1-and-pr-review-20261213.md.


### Manual PR #51 source walkthrough — Run 152

- Reviewed exact PR source commit 248841a585acf613ea67a2dbb2373bde907dc18a. Cookie flags, token-hash session lookup, expiry/active-status checks, role routing, owner_guard singleton logic, atomic IP/user rate admission, paused recovery scope, D1 batch writes and regression coverage were inspected.
- No concrete P1/P2 exploit was reproduced in this manual walkthrough. This is not an independent security sign-off; explicit Codex security review remains pending.
- Partial Owner credential pair behavior remains BELUM DIKETAHUI because the active package does not define whether one of OWNER_USERNAME / OWNER_PASSWORD alone must disable bootstrap.
- Production Owner remains absent; no Owner secrets are bound; candidate remains open/unmerged/undeployed.

## Run 153 — Owner candidate security review status

- PR #51 exact head remains `248841a585acf613ea67a2dbb2373bde907dc18a`, OPEN/unmerged/undeployed.
- Exact-head CI `49092701854`: `npm run check` PASS; `npm test` 313/313 PASS; isolated local-D1 integration PASS; deployment SKIPPED.
- All seven inline threads are resolved; general code review is complete with no findings.
- The Codex summary's machine-readable state still has `security_review.status=null` and `security_review.commit_sha=null`. This remains pending, not security approval.
- Scoped review was re-requested in comment `7672193078`. Await an actual security_review state or explicit findings before marking this item complete.
- Production active Owner=0, owner_guard=0, and Owner credential/bootstrap binding names are absent. No production Owner provisioning occurred.
- Evidence: `evidence/run153-live-cloudflare-d1-and-pr-review-20261213.md`.


## Run 154 — production Owner readiness and candidate review refresh

- Worker settings show only binding names `DB`, `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner credential/bootstrap binding names are absent. No secret values were read.
- Fresh production D1 counts: users=4; active Owner=0; owner_guard=0; sessions=3. No PII was selected or printed.
- PR #51 exact head `248841a585acf613ea67a2dbb2373bde907dc18a` remains OPEN/unmerged/undeployed. Exact-head CI 49092701854 passes 313/313 plus isolated local-D1 integration; seven review threads resolved and general code review clean. Explicit security-review status remains `null`, so independent scoped security sign-off is still pending.
- PR #52 exact head `3977e4da9b74f7df130db63fcef82d0e39fea67b` remains OPEN/unmerged/undeployed; its documentation/API consumer review is clean, but it does not establish production Owner readiness.
- No production Owner provisioning, role/session mutation or secret change occurred. Koin A/B ownership and resource-ID tampering acceptance remain unimplemented/unverified.
- Evidence: `evidence/run154-live-public-config-d1-telemetry-20261213.md`.


## Run 156 — control-login concurrency finding and candidate remediation

- Manual source walkthrough found a P2 rate-limit race in the prior PR #51 `controlLogin`: `authBlocked` read the current block state before password verification, while `rateLimitAuth` wrote the failed-attempt count afterward. Concurrent guesses could all pass the read before the first write committed.
- PR #51 candidate head `0a1b3712ce7e60fb6059c452447a2a17febe4124` now uses atomic D1 admission through `admitControlLoginAttempt` and `INSERT ... ON CONFLICT ... WHERE ... RETURNING key`. The successful credential path clears the counter.
- Runtime regression: 16 simultaneous invalid Owner logins -> 8×401 + 8×429; no Owner or session creation. Local-D1 integration: 24 simultaneous invalid Owner logins -> 8×401 + 16×429; owner_guard, Owner count, session count and audit count unchanged.
- Exact-head Actions run #49129034629 passes `npm run check`, `npm test` 315/315, and both local-D1 integration tests. Worker deployment job SKIPPED.
- The previous intermediate CI run failed because two test harnesses did not implement the new D1 `RETURNING` admission query. The harnesses were corrected; the latest exact-head run is green.
- Explicit security review was requested on the exact head in comment `7675203367`; no explicit security-review result has returned. General review is not a security sign-off.
- Scope limitation: Member login and registration still use their separate read-before-write throttling paths and require a separate review. Production Owner=0, owner_guard=0, and Owner credential/bootstrap secret names remain absent.
- Evidence: `evidence/run156-control-login-security-hardening-telemetry-20261213.md`.


## Run 156 continuation — final dual-key control-login fix

- Final PR #51 head `403af36f0c7585ae3f658208a212b40f5d7d38a6` supersedes the earlier single-key candidate. `controlLogin` now uses `control-login:ip:<role>:<ip>` and `control-login:user:<role>:<normalized-username>`, admitted atomically by the same two-key D1 statement used for Owner bootstrap. Either blocked dimension rejects the request without incrementing the other key. Successful login clears both keys.
- Exact-head CI run #49129635359 PASS: `npm run check`; `npm test` 315/315, 0 failed, 0 skipped; local-D1 Owner bootstrap and dedicated login integration tests PASS; deploy job SKIPPED.
- Local-D1 regression proves an alternate IP for the same Owner account is blocked by the account key and does not create an IP counter. Owner, owner_guard, sessions and audit counts remain unchanged by the failed burst.
- Explicit security-focused review request comment `7675299021` is pending. Member login and registration retain separate read-before-write throttling paths and remain open audit items.
- Evidence: `evidence/run156-control-login-security-hardening-telemetry-20261213.md`.


## Run 157 — Shared bootstrap-key budget (candidate only)

- PR #51 latest candidate head: `622b6f0b55dccc54ef713c4dafd0767da19ac0ed`; exact-head CI run `49131088694` passes `npm run check` and `npm test` 316/316 (0 failures, 0 skips), including runtime and isolated local-D1 distributed-account bootstrap regressions.
- Previous P2 finding: account-scoped bootstrap limiter could be reset with fresh Member accounts and distributed IPs.
- Candidate fix: first-time Member promotion atomically consumes IP + authenticated user ID + deployment-wide `owner-bootstrap:shared:v1` budget (8 attempts / 15 minutes). Same-Owner recovery uses IP/account dimensions only. The shared key budget is not reset by creating a new Member identity.
- Candidate remains unmerged/undeployed. Explicit security review request comment `7675506381` is pending; general code review is not security sign-off.
- Production Owner remains absent: active Owner=0, `owner_guard`=0; Owner/bootstrap secret bindings absent. Member login/register throttle review remains open. Auth/account-isolation Gate 0 status remains NO-GO.
- Evidence: `evidence/run157-owner-bootstrap-shared-rate-limit-20261213.md`.


## Run 157 continuation — Member registration identity budget

- Follow-up source audit found that the password registration limiter previously selected only one identity dimension (`phone || email`). With a phone supplied, a caller could reuse one existing email while varying phone numbers and IPs, resetting the email's registration budget.
- Candidate PR #51 head `d7755be34cfba3663eab918ebe693290c394c433` now atomically consumes source IP + canonical phone/account identity + normalized email when both phone and email are supplied. Successful registration clears all applicable keys.
- Password login continues to use stable `user.id` for known accounts; existing local-D1 coverage verifies that a blocked account key rejects attempts from alternate IPs without incrementing the new IP key.
- Runtime regression: one existing email + nine fresh phone numbers/IPs -> eight 409 responses, ninth 429; rejected identity-specific counters are not incremented.
- Local-D1 integration repeats the alias-bypass test and verifies the three-key duplicate-registration budget.
- Exact-head Actions run `49131837556` / workflow 723: `npm run check` PASS; `npm test` 317/317 PASS, 0 failures, 0 skipped; Owner bootstrap recovery and dedicated Owner login local-D1 tests PASS; deployment job SKIPPED.
- Intermediate run `49131556293` failed one integration test because the cleanup helper was scoped to the other test. The test now defines `runLocalSql` in its own isolated-D1 scope; final exact-head run passes.
- Explicit security review request for exact head posted as PR comment `7675628173`; pending. Candidate remains unmerged/undeployed. Production Owner/guard remain 0; complete OAuth and all-route security review remains open.
- Evidence: `evidence/run157-owner-bootstrap-shared-rate-limit-20261213.md`.


## Run 158 — production Owner readiness and PR #51 security remediation (2026-12-13T16:43:13.936Z (2026-12-13T23:43:13.936+07:00, Asia/Jakarta))

- Production D1 role aggregate: admin=1, Member user=3, Owner=0; owner_guard=0; sessions=3; auth_identities=3. Worker settings expose only secret names ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Dedicated Owner credentials and bootstrap key names are absent, so production Owner login/bootstrap cannot be completed from current bindings.
- Current main source selects the Owner cookie for /api/owner/bootstrap; PR #51 candidate adds a narrowly scoped Member-session exception and keeps the Member role check on every other route.
- PR #51 candidate head 5ba86c0c3fdb0ba5e43ce1085b2d91990833d93b addresses three P2 security findings: removes the deployment-wide shared bootstrap lockout and requires a 64-hex-character 256-bit key with diversity/entropy checks; keeps bootstrap rate limiting per source IP and authenticated user; applies account failure budgets only after failed credentials so correct Member/Owner/Admin credentials are not denied by a failure-only account lockout. Registration retains its IP/account/email atomic limiter.
- New regressions cover weak bootstrap configuration, nine distributed Member identities/IPs followed by successful first bootstrap, valid Owner/Member login from an alternate IP after the account failure budget is full, and blocked invalid control credentials. Exact-head CI run 49134842612 passes 320/320 tests. Three inline security review threads remain unresolved pending reviewer re-check; PR remains unmerged/undeployed.
- Production Owner readiness remains NO-GO. No PII, secret values, user identifiers or session tokens were recorded.


### PR #51 review follow-up (2026-12-13T16:45:34.565Z)

- Posted replies to all three unresolved P2 inline threads (comment IDs 4904911503, 4904999100, 4904999104) with exact-head implementation and CI evidence.
- Posted top-level re-review request comment 7676203137, explicitly asking Codex to re-review head 5ba86c0c3fdb0ba5e43ce1085b2d91990833d93b.
- Threads remain unresolved; no reviewer sign-off has been received yet. PR remains unmerged/undeployed.

## Run 159 — PR #51 account-lockout regression remediation (2026-12-14T00:59:23+07:00)

- Candidate branch: `fix/gate0-owner-bootstrap-main-20261213-current`; latest commit `9d389f05aa6c6371d5a6eed8c5841995f1d00dbe`. No merge/deploy.
- Source change: Member and control login no longer run the account cooldown gate before password verification. Source-IP admission remains pre-verification. A stable account failure counter is recorded only after invalid credentials; a correct Member/Owner credential can be verified and clears the account counter even when that counter is currently blocked.
- Regression changes: Member invalid attempts are recorded after verification; Member and Owner correct credentials bypass an active account failure budget from another IP; local-D1 bootstrap recovery now seeds an active account failure budget and proves successful correct login without manually expiring it. Immutable audit rows are no longer deleted during disposable local-D1 cleanup.
- Previous candidate CI #741 failed in two places: local-D1 cleanup attempted to delete immutable audit_logs; concurrent Owner test expected the prior pre-hash account gate's 1/15 response split. Both were corrected in the latest candidate commits; exact-head CI #742 was still running at this capture.
- **Remaining P2 security gap:** because the account failure counter must not block a possibly valid password before verification, distributed source IPs can still cause repeated PBKDF2 verification. No step-up challenge/MFA path is evidenced in the current auth UI. This is explicitly documented in `docs/gate0/OWNER_BOOTSTRAP_PROVISIONING.md` on the candidate branch and remains open for independent review.
- Production account isolation evidence remains incomplete for Koin-specific resources; production Owner=0 and owner_guard=0. No PII, credential values or session tokens recorded.

### Run 159 follow-up — security regression suite green (2026-12-14T01:09:54+07:00)

- Latest candidate head `62f1b6a941f764679d6855ad527d9e126e7e9c24`; Actions #743 `49144908746` SUCCESS: `npm run check` passed; `npm test` 323/323, 0 failed, 0 skipped.
- New Member/control login behavior is verified by runtime and isolated local-D1 tests: correct credentials bypass a pre-existing active account failure budget; invalid credentials increment the account counter after verification; source-IP throttling remains the pre-verification admission control.
- Bootstrap-key pattern regression is present for the reported sequential byte pattern; the format guard rejects long repeated byte-delta runs. The generator uses CSPRNG `crypto.randomBytes(32)`. No production secret was set.
- PR review comment `6321361610` requests re-review at the exact head. Inline review threads have not yet received reviewer sign-off.
- Remaining P2: distributed source IPs can still invoke PBKDF2 verification because account budget is failure-only; step-up/MFA challenge is not evidenced. Production Owner=0, owner_guard=0, Owner/bootstrap secret readiness not proven. Auth/account isolation Gate 0 remains NO-GO.

### Run 159 follow-up — production Owner secret readiness (2026-12-14T01:10+07:00)

- Read-only Cloudflare Secrets API result for existing Worker `biner`: exactly four names returned — `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. All are `secret_text`; values were not requested or printed.
- Missing names: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. Production D1 SELECT still shows Owner=0 and owner_guard=0.
- No production secret provisioning, Owner creation, D1 mutation or Worker deployment occurred. Production Owner authentication/bootstrap acceptance remains NO-GO.


## Run 162 — Member A/B and Admin/Owner role matrix (2026-12-14T03:26:00+07:00 Asia/Jakarta)

### Source and production data
- Current main: `109877939349191b5951fd765bf57c581642762e`; `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.
- Production D1 SELECT-only snapshot: 22 migrations through `0022_dipay_qris_invoices.sql`; Admin=1, Member=3, Owner=0; `owner_guard`=0; wallets=18; legacy ledger=0; sessions=3; notifications=0. All query metadata `rowsWritten=0`; `changed_db=false`.
- Current Member-owned APIs are profile PATCH, password POST, and notifications GET/POST. Koin balance/round/log/ledger/statistics endpoints are absent, so their A/B acceptance remains NOT TESTABLE until the functional APIs exist after Gate 0 GO.

### Existing candidate tests inspected
- `tests/profile-ownership-runtime.test.mjs`: Member A submits B's `id` and `user_id`, but only A is updated; B remains unchanged. Admin role/cookie is rejected.
- `tests/notifications-ownership-runtime.test.mjs`: A's list contains only A; B's notification ID returns 404 without changing either row; mark-all-read changes only A.

### New candidate regressions added to PR #51
- Commit `60cb87b40232de8aa3b20f1ec64d91cd7682c348`, `tests/control-route-role-isolation-runtime.test.mjs`: Member and opposite privileged role are denied across 5 Admin and 6 Owner routes, including path-ID mutation routes; wrong session-cookie namespace returns 401; correct Admin/Owner read routes return 200. Denied paths perform no D1 write.
- Commit `959821075a105fbc526917e6a8cc864d4feaf106`, `tests/profile-password-ownership-runtime.test.mjs`: Member A password change ignores B's body IDs, updates only A, revokes only A sessions, and audits A; wrong current password produces no mutation.
- PR #51 latest candidate head: `959821075a105fbc526917e6a8cc864d4feaf106`; OPEN/unmerged/undeployed. Exact-head CI #746 `49159783108` is in progress; no test PASS claim is made yet. Earlier #745 was cancelled after a later commit superseded its head.

### Remaining risks and decision
- PR #51 explicit Codex review receipt is for older head `62f1b6a941f764679d6855ad527d9e126e7e9c24`, not the current candidate head. Formal security re-review of exact current head is still required.
- Distributed-IP PBKDF2 workload and a safe step-up/challenge remain BELUM DIKETAHUI. No independent security sign-off is recorded.
- Production Owner=0, `owner_guard`=0; previous secret-name inventory showed Owner credential/bootstrap names absent. No Owner provisioning was performed.
- Full Koin A/B ownership, foreign round/ledger resource-ID tampering, Admin Winrate target isolation and recovery cannot be verified because those production APIs/tables are not present.
- Auth/account-isolation Gate 0 remains NO-GO. No production auth, account, session, Worker, D1 or secret changes occurred.
- Evidence: `evidence/run162-current-api-and-ownership-20261214-0326wib.md`.


### Run 162 follow-up — role-matrix test failure and correction

- Exact-head CI #746 (`49159783108`) reported 327 pass / 2 fail. Both failures were test-harness expectation errors: the helper sent a Member token using the Member cookie name to an Admin/Owner route, so the server correctly returned 401 (unauthenticated) before reaching the role gate. This was not a production authorization regression.
- Updated `tests/control-route-role-isolation-runtime.test.mjs` so the cookie namespace is selected from the requested route prefix and the token identity remains Member/opposite privileged role. Fix commit `7b2e7a1699073193da305349e3ae72d0f237a552`.
- Password ownership test file passed in the failed run; the role-matrix retest is pending on the new exact head. No production source was changed.


### Run 162 follow-up — exact-head CI and security re-review

- Fixed role-matrix cookie selection on the test branch; exact-head PR #51 commit `7b2e7a1699073193da305349e3ae72d0f237a552` CI #747 / `49160050419` SUCCESS: `npm run check` PASS; `npm test` 329/329 PASS, 0 failed, 0 skipped.
- New Member A/B password ownership and Admin/Owner route matrix tests are now green alongside existing profile and notification A/B tests.
- Posted explicit security re-review request against this exact head, PR comment `7679842080`. Older review receipt does not count; new review remains pending.
- PR #51 remains unmerged/undeployed. Production Owner=0, owner_guard=0; Koin-specific ownership remains untestable until its APIs/schema exist.


## Run 163 — account step-up mitigation on PR #51

PR #51 head `63f4e826590f0ec6d7263621af018484d79034e2` adds a one-time 20-bit proof-of-work challenge before PBKDF2 for blocked Member, managed Admin, Admin, and Owner login attempts. The proof is account-bound, expires after 180 seconds, is consumed atomically with the account-budget reset, and permits one password attempt. Parallel challenges coexist so a remote source cannot invalidate another active proof. The login UI solves it without changing page layout. This is PR-only and not deployed.

Residual risk: proof-of-work raises automated retry cost but is not MFA or human identity verification. The existing Cloudflare account returned zero Turnstile widgets; no OTP delivery path is evidenced. Independent security review must decide whether this mitigation is sufficient. Account isolation for Koin/round/ledger resources remains `BELUM DIKETAHUI` because those resources do not exist in the active schema/API.


### Run 163 CI/review follow-up

Exact PR head `63f4e826590f0ec6d7263621af018484d79034e2` passed GitHub Actions run [49167183359](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49167183359): `npm run check` passed; `npm test` passed 331/331, 0 failures, 0 skips. The Worker deployment job was skipped. Independent review was requested on the exact head in PR comment [7680877022](https://github.com/aryaandrayugabali01-hue/bin/pull/51#issuecomment-7680877022). Security sign-off remains pending; proof-of-work is not an identity factor.

## Run 164 — atomic account budget reservation before password verification (2026-12-14T05:01:16+07:00 Asia/Jakarta)

- PR #51 exact head `624b8c35dc19f3d73dcc16d884e289a371b11364` addresses Codex P1 `4906417387`.
- Ordinary Member and control/managed-Admin login use one atomic D1 admission for both account and source-IP keys before PBKDF2. The consumed proof-of-work path reserves the account slot in the D1 batch (attempts=8, 15-minute block) before the verifier call. Post-verification account-failure writes were removed; successful login clears counters.
- Regression coverage: 24 distinct source IPs from attempt 7 for Member and managed Admin; isolated local-D1/SQLite Member burst; control-login source contract; fake-D1 Owner challenge reservation. Exact-head CI #760 / `49169426259` PASS, 333/333, zero failures/skips; deployment skipped.
- Earlier #758 had 5 test failures caused by stale expected limiter-call shape, one local-D1 helper-scope typo and one stale source assertion. All corrected; #760 is the final exact-head PASS.
- Explicit security re-review requested against this exact head in PR comment `7681218233`; no review sign-off received yet.
- P2 `4906417395` remains open: client automatically solves the public proof-of-work, which is compute friction, not human or account-holder identity verification. No Turnstile, OTP or MFA factor is evidenced. Do not claim identity step-up.
- Production Owner=0 and owner_guard=0. Koin balance/round/log/ledger/statistics/Winrate APIs are absent from production main; their A/B ownership remains BELUM DIKETAHUI/NOT TESTABLE.
- PR remains open/unmerged/undeployed. No production auth source, page, Worker, D1, session or secret was changed.


## Run 165 — registration limiter scope and exact-head review (2026-12-14T05:25:36.255+07:00 Asia/Jakarta)

- Fresh review thread identified a cross-IP denial-of-registration risk: shared account/email limiter keys were applied to unverified phone/email identifiers before validation.
- PR #51 candidate head `c8ca69c36dd193d18fcc7348dd8c54ce07cfc676` now limits registration by source IP only. Unverified phone/email identifiers no longer receive shared cross-IP lockout keys.
- Regression coverage: eight invalid attempts from eight distinct IPs cannot lock the same unverified phone; a legitimate registration from a ninth IP succeeds; the ninth attempt from one source IP is still rate-limited after eight admitted validations.
- Commits: source `43093f5eabb7aa1854d82402b6e84becbadf8698`; runtime test `0b728ec1c0063ce26212a79a306538acdc335510`; source invariant `c8ca69c36dd193d18fcc7348dd8c54ce07cfc676`.
- Exact-head CI #769 / `49172215843` was IN_PROGRESS at capture; no PASS claim.
- Review thread remains open pending exact-head re-review. Proof-of-work remains compute friction, not an identity factor; independent security sign-off is absent. Production Owner=0 and owner_guard=0. Auth/account-isolation Gate 0 remains NO-GO.
- Evidence: `evidence/run165-auth-registration-ip-scope-20261214-0525wib.md`.

### Run 165 follow-up — local-D1 registration expectation corrected

- Actions #769 / `49172215843`: `npm run check` PASS; `npm test` 332/333 PASS. The sole failure was the local-D1 integration assertion expecting the removed shared email limiter.
- Updated the integration acceptance in PR #51 commit `fd2bc831540cd7c13d4316ce2a68c025b09511ff` to assert source-IP-only registration: distributed unverified identifiers cannot be locked across IPs, while same-IP throttling remains effective.
- Exact-head Actions #770 for `fd2bc831540cd7c13d4316ce2a68c025b09511ff` is IN_PROGRESS at capture. Security sign-off and the P2 identity-factor issue remain open.

### Run 165 exact-head CI completion

- PR #51 head `fd2bc831540cd7c13d4316ce2a68c025b09511ff`; Actions #770 / `49172469613` SUCCESS: `npm run check` PASS; `npm test` 333/333 PASS, 0 failed, 0 skipped. Worker deployment job SKIPPED.
- The local-D1 integration now passes with source-IP-only registration admission; the previous #769 failure was the stale shared-email-limiter assertion, corrected in the current head.
- Exact-head security re-review requested in PR comment `7681698408`; P1/P2 replies posted. No formal independent security approval received. Proof-of-work is still not an identity factor; Owner provisioning remains absent in production.


### Run 165 follow-up — bootstrap-key pattern regression and CSPRNG provenance

- Re-examined the unresolved P2 review sample `00112233445566778899aabbccddeeff0112233445566778899aabbccddeeff0`. Current `isValidBootstrapKeyFormat` rejects it: 32 distinct byte pairs notwithstanding, adjacent delta `0x11` occurs 29 times and exceeds the existing maximum of 23. A local Node reproduction returned `accepted=false`.
- Added the exact reviewer sample to `tests/owner-bootstrap-runtime.test.mjs` so it must return `BOOTSTRAP_KEY_CONFIGURATION_INVALID` before attempt-budget consumption or Owner promotion (commit `7715e389cbb10effc752df8e337010fdf236954c`).
- Added source-contract coverage that `npm run owner:bootstrap-secret` invokes `scripts/generate-owner-bootstrap-secret.mjs` and that the generator uses `crypto.randomBytes(32)` rather than `Math.random` (commit `a230919267b74771cbb9d3022742733eb96b23be`).
- Clarified provisioning evidence: format heuristics cannot prove entropy; only CSPRNG generation plus secure Worker secret provisioning is acceptable. Production currently has no `BINER_BOOTSTRAP_KEY` binding, Owner=0 and owner_guard=0. No secret was created or changed. P2 remains open until authorized CSPRNG provisioning and independent security review.
- Exact-head PR #51 is now `0a2ae2a486b00d9e668b43028162801556ffbe66`; Actions #773 / `49173455090` was IN_PROGRESS at capture. No PASS claim.
- Evidence and docs updated on audit branch; production source/Worker/D1/pages/users/secrets unchanged.

### Run 165 bootstrap-key exact-head validation

- Current PR #51 head `0a2ae2a486b00d9e668b43028162801556ffbe66`; Actions #773 / `49173455090` SUCCESS, `npm run check` PASS, `npm test` 334/334 PASS, 0 failures/skips; deployment skipped.
- Exact review-sample pattern is now a runtime rejection regression; the current delta guard rejects its 29 repeated `0x11` deltas. Source-contract test verifies the CSPRNG generator uses `crypto.randomBytes(32)`.
- Exact-head security review requested in PR comment `7681819256`; P2 thread reply `4906624066`. No independent review result yet. Production secret absent; Owner=0; identity-factor P2 remains open.


## Run 166 — exact-head auth review and production readiness (2026-12-14T06:23:41+07:00 Asia/Jakarta)

### Production main (deployed source baseline)
- Main commit remains `109877939349191b5951fd765bf57c581642762e`; Worker v71 remains 100% traffic.
- Main `src/index.js` resolves the session namespace from the route prefix. `POST /api/owner/bootstrap` is classified under the Owner namespace and therefore selects `biner_owner_session`; a Member session cannot reach the bootstrap handler. This is the previously identified Owner-bootstrap reachability defect in production main.
- Main profile/password and notification queries bind records to the authenticated `user.id`; Admin and Owner routes use distinct session-cookie namespaces and server-side role checks. These are source observations, not Koin A/B acceptance, because no Koin resources exist.

### PR #51 candidate only — not production
- Exact head `0a2ae2a486b00d9e668b43028162801556ffbe66`; Actions #773 / `49173455090` SUCCESS, 334/334 tests, deployment skipped.
- Candidate `admitDualRateLimitAttempt` reserves both account and source-IP admission before password verification in one SQL statement.
- Candidate proof-of-work challenge is account-bound, 20-bit SHA-256, 180-second expiry, single-use, and reserves the next account attempt in a D1 batch before PBKDF2. Runtime and local-D1 threshold tests are included in the passing suite.
- The candidate UI automatically solves the public proof-of-work. This is compute friction only, not proof of a human or account-holder identity. No Turnstile, OTP, WebAuthn, or MFA factor is evidenced. The independent P2 identity-factor/security acceptance remains open.
- Candidate bootstrap validator enforces a 64-hex/32-byte format and heuristic pattern checks; a source test verifies the supported generator uses `crypto.randomBytes(32)`. Neither proves that a configured production secret was generated by that tool.
- Production Worker settings do not expose `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`; D1 Owner=0 and owner_guard=0. No production Owner provisioning occurred.
- PR #51 remains OPEN/unmerged/undeployed. Candidate fixes do not alter production readiness until reviewed and merged through the approved release path.
- Koin A/B isolation, round ownership, policy ownership, and ledger ownership remain BELUM DIKETAHUI / unimplemented because those endpoints and tables are absent.
- Evidence: `evidence/run166-gate0-live-refresh-20261214-0623wib.md`.


## Run 167 — exact-head privileged login risk disposition (2026-12-14T07:26:11.082+07:00 Asia/Jakarta)

- PR #51 remains OPEN/unmerged/undeployed at exact head `0a2ae2a486b00d9e668b43028162801556ffbe66`; exact-head Actions #773 / `49173455090` SUCCESS, 334/334 tests; deployment skipped.
- Current review finding at `src/ui.js:3373`: the client automatically computes the public 20-bit proof-of-work challenge and resubmits the password. This is compute friction only, not MFA, human verification, or account-holder identity. No Turnstile, OTP, WebAuthn, or MFA path is evidenced. No explicit owner acceptance of compute-only friction is recorded; P2 remains OPEN.
- Current review finding at `src/index.js:343`: validator heuristics plus the `crypto.randomBytes(32)` generator source test cannot prove the production bootstrap secret's provenance. `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, and `OWNER_PASSWORD` are absent from live Worker bindings; Owner=0 and owner_guard=0. No provisioning occurred.
- The prior distributed registration-identifier lockout finding has a code/test remediation reply on the PR branch; the identity-factor and CSPRNG-provenance findings remain open.
- Member/Admin/Owner role and resource isolation in the PR remains candidate-only. No Koin resources exist in production, so Koin A/B isolation and policy-target isolation remain BELUM DIKETAHUI / unimplemented.
- Evidence: `evidence/run167-gate0-live-auth-d1-refresh-20261214-0726wib.md`.

---

## Run 168 — bootstrap key pattern regression (2026-12-14T08:35:20.747+07:00)

- PR #51 candidate now rejects the second reviewer-provided patterned 32-byte bootstrap key by lowering the maximum repeated adjacent-byte-delta count from 24 to 23.
- Exact regression added to `tests/owner-bootstrap-runtime.test.mjs`; source-contract assertion in `tests/source.test.mjs` updated. Exact-head CI #791 passed 334/334.
- The exact sample is now blocked before attempt-budget consumption and Owner promotion in the synthetic runtime test. This is a format heuristic; it cannot establish that an arbitrary configured value was generated by CSPRNG.
- Production `BINER_BOOTSTRAP_KEY` is not configured; Owner count=0 and `owner_guard` count=0. No secret was generated or changed.
- Residual P2 remains: client-side automatic 20-bit proof-of-work does not prove human/account-holder identity for privileged retries. Independent exact-head review requested in PR #51 comment `7684683690`; pending.

---

### Run 168 addendum — live secret inventory and Owner rows (2026-12-14T08:38:42.984+07:00)

- Cloudflare Worker secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`; values were not read.
- Production D1: Admin=1, Member=3, Owner=0; `owner_guard=0`. No Owner provisioning or secret write occurred.
- Account isolation for future Koin/round/log/ledger/statistics/notifications remains BELUM DIKETAHUI because those resources and endpoints are absent from production D1/API inventory.

---

## Run 168 — production-main versus PR #51 auth hardening (2026-12-14T08:45:20.644+07:00)

**Production main SHA:** `109877939349191b5951fd765bf57c581642762e`; `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.

- Production-main `controlLogin()` uses `authBlocked(env, 'control-login:' + role + ':' + ip)` only (lines 345–355). No account-key limiter is applied in that login path. A distributed-IP attacker can avoid a per-IP-only budget; account-wide lockout protection is not evidenced in main.
- Production-main `POST /api/owner/bootstrap` (lines 633–646) accepts any configured `BINER_BOOTSTRAP_KEY` with length ≥32 and exact equality. It has no format/entropy validator, CSPRNG provenance check, or route-level attempt budget. The `owner_guard` insert uses `ON CONFLICT DO NOTHING`, which is the singleton race guard. Because the Owner secret is absent, current attempts cannot succeed; this does not remove the latent weakness if a weak secret is configured later.
- PR #51 non-production candidate adds atomic account+IP reservation, a challenge after account/IP threshold, a format heuristic for patterned keys, and exact regression coverage. It is not merged/deployed; current production main still has the older IP-only login limiter and length-only bootstrap-key validation.
- PR #51 exact-head CI #791 passes 334/334, but the privileged identity-factor P2 remains: the 20-bit challenge is browser-solvable compute friction, not proof of the account holder. Production CSPRNG secret provisioning remains unproven.
- Live secret inventory: only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner/bootstrap secret names. D1 Owner=0 and `owner_guard=0`.

**Decision:** critical auth/Owner readiness remains NO-GO until the hardened candidate is independently reviewed and a secure, authorized Owner provisioning/identity-factor path is evidenced. No merge, secret write, provisioning or production deployment occurred.

---

## Run 168 — unverified registration identity and bootstrap budget (2026-12-14T08:46:16.106+07:00)

- Production main and PR #51 candidate `POST /api/auth/register` accept a syntactically valid phone number without OTP/phone ownership proof, and do not require an invitation code. PR #51 tests explicitly assert that registration does not require invite codes.
- PR #51 registration rate limit is source-IP-only by design because phone/email are unverified. Successful registration clears the registration limiter and immediately issues a session. A caller can therefore create additional unverified Member identities across source IPs; per-account login/bootstrap budgets are not a durable identity boundary.
- PR #51 login challenge is automatically solved by the client after the threshold. It is compute friction, not proof that the phone/email/account holder is present. Codex P2 finding remains applicable; exact-head review is pending.
- The final ZIP does not specify an invite-only registration rule, so this audit does not assume one. The verified security limitation is the lack of ownership verification for registration identifiers and the resulting ability to replenish per-account budgets.
- No registration, invite, account or production auth data was changed.


---

## Run 169 — guarded Owner Google OAuth re-entry regression (2026-12-14T09:24:17+07:00)

- Independent code review on PR #51 identified a real recovery regression: after a Google-only Member is promoted to Owner, the callback rejected the retained Google identity, so a missing/expired session on a new device could lock out the only Owner.
- PR #51 exact head 0518571babd10b85824abb196bf8d2426447b09a now permits Owner Google OAuth only when owner_guard.owner_user_id matches the same account and the database contains exactly one active Owner. The identity last-login update occurs only after the guard passes.
- Three runtime regression tests pass: guarded Owner re-entry succeeds; mismatched guard is rejected without session/audit/identity update; Member OAuth remains unchanged.
- Exact-head Actions #49198724766 passes npm run check and npm test 337/337; deployment skipped. A fresh independent review was requested.
- This fix exists only on the non-production PR branch. Production main still has not been updated; no Owner exists in production and owner_guard=0.
- Critical auth blockers remain: post-threshold proof-of-work is not an independent identity factor; production CSPRNG bootstrap-secret provisioning is unproven; no Owner/bootstrap secret binding is present. Registration identifiers are not proven phone/email ownership. The current source evidence does not justify Owner provisioning or production release.

Decision: Auth/account isolation remains NO-GO. No auth UI, public page, production session, user, secret, or Worker deployment was changed.

---

## Run 170 — Google Owner OAuth portal/cookie regression (2026-12-14T10:30:12+07:00)

- Exact-head Codex inline review comment `4907746554` found that the guarded Owner Google callback accepted the correct singleton Owner but still redirected to `/` and issued `biner_session`; the existing `/owner` boot path requires `biner_owner_session`. This is a concrete P2 regression in the candidate branch, not a production-main change.
- PR #51 candidate fix on `fix/gate0-owner-bootstrap-main-20261213-current`: source commit `47b0999c5f3b1f6fd70b8e15b3f3b4b3fe6adbdc`; test commit/current head `77106a6523c78baaa9a8c035dab0d1dcfad42026`.
- Owner Google callback now uses the Owner cookie namespace, `SameSite=Strict`, four-hour expiry, and redirects to `/owner`. Member callback remains at `/` with `biner_session` and `SameSite=Lax`.
- Runtime tests cover Owner portal/cookie/expiry and Member unchanged behavior; static source contract updated.
- Exact-head Actions #49206046214 was still in progress at capture; no pass is claimed. Exact-head security re-review requested in PR comment `7686672799`; outcome pending.
- Residual critical auth blockers remain: no production Owner or guard row; no Owner/bootstrap secret binding; CSPRNG secret provisioning not evidenced; browser-computed proof-of-work is not an independent identity/MFA factor; phone/email ownership at registration is not verified.
- Production main is unchanged. No auth UI, public page, Worker, D1, account, session, or secret changed. Auth/account isolation remains NO-GO.

---

### Run 170 CI closeout — Owner Google OAuth routing P2 (2026-12-14T10:35+07:00)

- PR #51 exact head `77106a6523c78baaa9a8c035dab0d1dcfad42026` now passes GitHub Actions #49206046214: `npm run check` PASS; `npm test` 337/337 PASS; 0 failures; deployment job SKIPPED.
- Inline P2 comment #4907746554 received a code/test response in reply #4908048158. The fix is candidate-only and PR #51 remains open/unmerged.
- Exact-head security re-review request #7686672799 remains pending; the latest Codex review receipt still refers to the earlier head. No independent security sign-off is claimed.
- Remaining identity-factor, registration identifier ownership, CSPRNG provisioning provenance, and production Owner readiness blockers remain NO-GO. Production main/Worker/D1/users/sessions/secrets unchanged.

---

### Run 170 follow-up — OAuth callback SameSite adjustment (2026-12-14T10:39+07:00)

- Standards review confirmed that SameSite=Strict is withheld on top-level navigation initiated from a cross-site document context; Google OAuth returns via a cross-site top-level callback. See MDN Set-Cookie SameSite guidance and RFC 6265bis §5.6.7.1.
- PR #51 candidate head is now `5d8ad594784f83d519fa2f7a308cbe7160079c19`. Owner Google callback retains the Owner-only cookie and `/owner` redirect but uses `SameSite=Lax` for the OAuth return; dedicated Owner password login remains Strict. Member OAuth remains Lax.
- Source commit `a18e96c5d1acf4ac1b90bf739744c47d4fd2b89b`; runtime/source-contract tests updated.
- Actions #49206670867 was IN_PROGRESS at capture. Prior head 77106a passed 337/337 but is superseded; no final pass claim for 5d8ad594 yet.
- Exact-head security re-review request #7686747148 is pending. Production auth, Worker, D1, sessions, users and secrets remain unchanged.

---

### Run 170 final candidate CI — OAuth callback Lax cookie (2026-12-14T10:44+07:00)

- Current PR #51 head `5d8ad594784f83d519fa2f7a308cbe7160079c19` completed Actions #49206670867 SUCCESS.
- Validation job #151376544253: `npm run check` PASS; `npm test` 337/337 PASS, 0 failures. Worker deployment job #151377229359 SKIPPED.
- Owner Google callback uses `biner_owner_session`, four-hour expiry, `/owner` redirect and `SameSite=Lax` for the cross-site OAuth top-level return. Dedicated Owner password login remains Strict; Member OAuth remains Lax.
- Exact-head security re-review request #7686747148 is pending; latest Codex review receipt still targets prior head 0518571. No independent security sign-off.
- PR #51 remains OPEN/unmerged. Production main, Worker v71, D1, public/auth pages, users, sessions and secrets unchanged.


## Run 171 — exact-head Owner OAuth review receipt (2026-12-14T11:26:15+07:00)

- PR #51 remains OPEN/unmerged at exact head `5d8ad594784f83d519fa2f7a308cbe7160079c19`.
- Exact-head Actions #49206670867 SUCCESS: `npm run check` PASS; `npm test` 337/337 PASS; production deployment SKIPPED.
- Codex receipt #7686929225 explicitly reviewed `5d8ad59478` and returned “Didn't find any major issues.” This closes the stale statement that no exact-head automated review response had arrived. The GitHub review API shows COMMENTED receipts, not a formal APPROVED review.
- This review receipt does not resolve the separate identity-factor P2: browser-computed proof-of-work is not an independent identity factor; phone/email ownership at registration is unverified; CSPRNG bootstrap-secret provenance is not yet evidenced; production Owner and owner_guard remain absent; Owner/bootstrap secret names remain absent from production bindings.
- Decision: auth/Owner readiness remains NO-GO. Candidate-only fix; no merge, secret write, provisioning or production deployment. See `evidence/run171-exact-head-review-d1-readonly-20261214-1126wib.md`.


## Run 171 follow-up — identity-factor and registration verification source scan

- Candidate `src/index.js` blob `fab22542884472dcff78583537f4e279e3fe98d7`: lines 565–636 implement a one-time account-bound 20-bit SHA-256 proof-of-work challenge with 180-second expiry.
- Candidate `src/ui.js` blob `619bdf2d3de14b551178d4ead5c53b059d6f0054`, lines 3372–3373 automatically solves that challenge in the browser. It is compute friction, not an independent identity factor.
- Candidate registration handler `src/index.js` lines 710–752 explicitly labels phone/email identifiers unverified, creates the account and immediately issues a session. No OTP or phone/email ownership proof is present.
- Google OIDC's `email_verified` claim check (candidate line 238) applies only to Google login; it does not verify local password-registration identifiers.
- Production-main source has OAuth PKCE but no MFA/OTP/TOTP/WebAuthn/passkey/Turnstile path. Candidate `wrangler.jsonc` has no identity-challenge binding. Cloudflare's read-only secret-name inventory shows only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; values were not read.
- Exact-head Codex receipt #7686929225 is a no-major-issues receipt, not a formal APPROVED review and not an explicit acceptance of the residual identity-factor risk.
- Decision: auth/Owner isolation remains NO-GO. No source/auth page, production Worker, D1, user/session or secret changed. Evidence: `evidence/run171-identity-factor-source-scan-20261214-1126wib.md`.


---

## Run 173 — live Owner bootstrap binding and candidate readiness recheck (2026-12-14T13:26:46+07:00)

- Production Worker secret names, read-only GET only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Worker settings report no plain `vars`; resource bindings contain `DB` and those four secret names only. No values were read.
- Missing production bindings: `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, `OWNER_PASSWORD`.
- Main source `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`, lines 633–645, contains the bootstrap route but requires `env.BINER_BOOTSTRAP_KEY`; current Worker configuration cannot satisfy that requirement. Main also lacks the candidate's same-owner lost-cookie recovery path.
- Production D1 SELECT: 22 migrations (latest `0022_dipay_qris_invoices.sql`), active Owner 0, owner_guard 0, active Admin 1, active Members 3; 18 legacy wallets with zero available/locked aggregates; legacy ledger 0; positions 0. `rows_written=0`, `changed_db=false`.
- Existing PR #51 exact head `5d8ad594784f83d519fa2f7a308cbe7160079c19` remains OPEN/unmerged. Exact-head Actions #49206670867 SUCCESS: check PASS, tests 337/337 PASS, deployment SKIPPED. Candidate adds atomic bootstrap/recovery and rate-limit handling; no candidate code was merged.
- The exact-head general Codex receipt is `COMMENTED`, not an explicit security sign-off. The current exact-head security re-review request remains pending. The 20-bit browser-computed proof-of-work remains compute friction, not an independent identity factor.
- Owner readiness remains **NO-GO** until the security review and production provisioning evidence are resolved under the post-Gate-0 change-control boundary. No production secret or Owner was created.

---

## Run 174 — singleton Owner guard enforced on every session (2026-12-14T14:37:14+07:00)

- Review of PR #51 exact candidate identified that currentUser accepted any active Owner role session without requiring the singleton owner_guard. The downstream Owner API middleware checked role but not guard ownership; a legacy/inconsistent Owner session without the guard could pass Owner authorization.
- Fix in candidate commit 884457c599410e1a53b0c1647cf1970c71ca6ff5 adds an EXISTS predicate to the shared currentUser query. Every Owner session now requires owner_guard.singleton_id=1 and owner_guard.owner_user_id=u.id. The predicate also protects Owner login status and bootstrap recovery; Member/Admin behavior is unchanged.
- Synthetic regression in tests/control-route-role-isolation-runtime.test.mjs covers missing and mismatched guard across Owner login and Owner routes. Local-D1 integration in tests/owner-bootstrap-recovery-local-d1.integration.test.mjs seeds a legacy Owner session without a guard and asserts 401 on Owner login and Owner API.
- Candidate PR #51 head 26f7988d703a1c1d80f547a6013278b84db911d4; Actions #49236176130 (run 874) SUCCESS: npm run check PASS, npm test 339/339 PASS, 0 failures, 0 skipped; deployment SKIPPED. PR remains OPEN/unmerged.
- Atomic dual-key admission before PBKDF2, concurrent threshold-boundary behavior, one-time challenge replay, bootstrap D1 batch atomicity, same-Owner recovery, pause scope and OAuth SameSite=Lax behavior are covered by existing runtime/local-D1 tests.
- Residual: proof-of-work is compute friction, not an independent identity factor; local phone/email identifiers are not verified; production CSPRNG secret provenance is not evidenced. Generator uses crypto.randomBytes(32), but production Owner/bootstrap secret bindings and owner_guard row are absent.
- Live production aggregate remains Owner 0, owner_guard 0, Admin 1, Members 3. No production secret values were read. No production D1/user/session/auth source change was made by the PR candidate.


---

## Run 175 — exact Owner candidate and production provisioning recheck (2026-12-14T14:56:54.100+07:00)

- Reopened authoritative package; ZIP integrity PASS and MANIFEST 64/64 SHA-256/byte-length checks PASS.
- PR #51 remains OPEN/unmerged at exact head `26f7988d703a1c1d80f547a6013278b84db911d4`. Exact-head Actions #49236176130 / run 874: `npm run check` PASS; `npm test` 339/339 PASS, 0 failures, 0 skipped; Worker deployment SKIPPED.
- Candidate shared `currentUser` requires an `owner_guard(singleton_id=1, owner_user_id=u.id)` match for every Owner session. Bootstrap routes use the Member cookie only for the bootstrap endpoint; ordinary Member APIs still require role `user`. The bootstrap batch records guard, role promotion, audit and Owner session; a cleanup statement removes a guard that does not end with an active Owner. Same-Owner lost-cookie recovery is separately covered.
- Exact test log evidence: role-matrix guard rejection #59; Google Owner callback #77–78; isolated local-D1 recovery and dedicated Owner creation #120–121; atomic-batch rollback #133; concurrent bootstrap admission #131; concurrent Owner login limiting #145.
- Production settings still expose only Admin and Google secret names. No `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD`; no values read. Production D1 remains Owner=0 and owner_guard=0; latest migration is `0022_dipay_qris_invoices.sql`.
- Targeted source review found no additional P1/P2 code defect in the reviewed paths beyond the already recorded identity/provisioning risks. This is not an independent sign-off. Exact-head Codex security review requested in PR comment #7691595181; pending.
- Residual: 20-bit browser-solved proof-of-work is not an independent identity factor; local phone/email identifiers remain unverified; no MFA/OTP/Turnstile path is evidenced; CSPRNG generator source does not prove production secret provenance.
- Auth/Owner readiness remains **NO-GO**. No production account, session, secret, or auth code changed.


---

## Run 175 continuation — Owner route telemetry cross-check (2026-12-14T15:01:57.744+07:00)

- Fresh 24h Worker Observability aggregate for script `biner`: `/api/owner/login` 4×401 and `/api/owner/audit` 2×401; no successful Owner route response was present in the grouped status rows.
- All observed API requests in the filtered sample used host `biner.my.id`; grouped referers were same-origin and no Origin value was returned. This is aggregate telemetry only and does not identify any user or prove absence of server-to-server clients.
- Combined with production D1 Owner=0 / owner_guard=0 and missing Owner/bootstrap secret names, the active production Owner portal remains unprovisioned. No Owner credentials, session, or account data were read.

 
## Run 176 — independent Owner candidate security review returned (2026-12-14T15:31:33+07:00, Asia/Jakarta)

PR #51 remains OPEN/unmerged at exact head 26f7988d703a1c1d80f547a6013278b84db911d4. Exact-head Actions run #874 / 49236176130 passed npm run check and npm test 339/339 (0 failures, 0 skipped); deployment was SKIPPED.

The independent review returned two active P2 findings on that exact head:

1. src/ui.js:3373 — loginWithStepUp automatically solves the public 20-bit SHA-256 proof-of-work and resubmits a password for Member/Admin/Owner. A scripted distributed caller can perform the same computation. This is compute friction, not an independent human or account-holder identity factor. No MFA, TOTP, WebAuthn, OTP or Turnstile path is evidenced. The production Admin has no Google-linked identity, so current Google OAuth cannot be treated as an existing second factor for that account.
2. src/index.js:356 — bootstrap key format checks cannot prove that a configured 64-hex secret came from a CSPRNG. The generator source uses crypto.randomBytes(32), but production provenance is not evidenced. The existing Worker has no BINER_BOOTSTRAP_KEY binding, and no Owner/bootstrap credential bindings; the bootstrap flow remains unavailable in production.

Production D1 aggregate: Admin=1, Members=3, Owner=0, owner_guard=0; Google-linked identities: Admin=0, Member=3. Production secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No secret values were read.

The unmerged candidate also contains the singleton owner_guard predicate and fixes the first-bootstrap cookie selection. These candidate fixes are not production fixes until merged/deployed under change control. The two P2 findings remain open; security sign-off and Owner readiness remain NO-GO. No production auth code, account, session, secret or D1 state was changed.


## Run 177 — API role and foreign-resource regression — 2026-12-14T16:27:46+07:00 (Asia/Jakarta)

- `tests/gate0-api-contract.test.mjs` adds synthetic role-matrix coverage: a Member identity on the Admin portal cookie returns 403, an Admin identity on the Owner portal cookie returns 403, and a Member cookie is not accepted for an Admin namespace (401).
- The foreign notification-ID test supplies a resource owned by Member B while authenticating Member A. The mocked D1 lookup records the bound owner as `memberA.id`; the Worker returns 404 `NOTIFICATION_NOT_FOUND` and performs zero writes.
- The exact-head PR #60 Actions run #49254281019 passed `npm run check` and `npm test` 300/300, including all eight new cases; Worker deploy skipped.
- This closes only the tested legacy route contracts. Koin A/B balance, round, ledger, statistics and policy ownership remain NOT IMPLEMENTED / BELUM DIKETAHUI because the Koin API and schema are absent. Production Owner remains unprovisioned and the two P2 findings from PR #51 remain open.


## Run 178 — PR #51 privileged retry and bootstrap provenance review (2026-12-14T17:31:06+07:00, Asia/Jakarta)

- Reviewed exact PR #51 head `26f7988d703a1c1d80f547a6013278b84db911d4`; independent review returned two P2 findings.
- P2 privileged retry: automatic 20-bit proof-of-work is compute friction, not identity proof. Candidate commit `3f64903993c168d199123b91452986a61c79c6fc` explicitly marks API purpose `anti_automation_compute_friction`, `identityVerified=false`, renames the browser helpers, and adds runtime/source regressions. This is a semantic/security-boundary correction, not an added identity factor; independent review pending.
- Existing Google OIDC capability in the candidate: linked Member and guarded Owner; managed Admin linking is not implemented/evidenced. MFA/OTP and WebAuthn are not implemented/evidenced.
- P2 bootstrap provenance: generator uses CSPRNG but production secret provisioning is not proven. Last verified live snapshot (Run 176) lacked the Owner/bootstrap binding names and had Owner=0 and owner_guard=0. Fresh control-plane state is BELUM DIKETAHUI in Run 178.
- PR #51 remains open/unmerged and based on older main SHA `109877939349191b5951fd765bf57c581642762e`; do not merge until current-main compatibility and independent review are proven.
- No production auth, public page, Worker, D1, user, session, secret, balance, ledger, round or settlement changed.


### Run 178 exact-head validation (2026-12-14T17:31:06+07:00, Asia/Jakarta)

- PR #51 candidate commit `3f64903993c168d199123b91452986a61c79c6fc` passed exact-head Actions run `49266634272`: `npm run check` PASS and `npm test` 346/346 PASS; deployment skipped.
- Independent security re-review requested in PR #51 comment `7695784606`; response pending.
- The proof-of-work challenge is explicitly compute-only; it is not an identity factor. Managed-Admin identity linking and MFA/OTP/WebAuthn remain not implemented/evidenced.
- Production CSPRNG secret provenance remains unverified. No secret, account, session or production resource changed.


### Run 178 follow-up — exact candidate regression coverage (2026-12-14T17:41:14+07:00, Asia/Jakarta)

- The latest PR #51 head `7e295b7a303249c000d8f09ddce7a1f4c0c7d651` adds negative source assertions that the old identity-step-up helper names and wording are absent, and adds managed-Admin assertions for `purpose=anti_automation_compute_friction` and `identityVerified=false`.
- The earlier exact head `3f64903993c168d199123b91452986a61c79c6fc` passed 346/346. Latest head CI #49267510289 is pending.
- Independent review was requested but the review service returned a usage-limit notice. The challenge remains compute-only and no independent identity factor is claimed.
- Production secret provenance and Owner readiness remain open; no production identity or secret was provisioned.


### Run 178 final validation addendum (2026-12-14T17:43:15+07:00, Asia/Jakarta)

- Latest PR #51 head `7e295b7a303249c000d8f09ddce7a1f4c0c7d651` passed source pack, `npm run check`, and 346/346 tests in Actions #49267510289; deploy skipped.
- The test suite now asserts compute-only purpose and `identityVerified=false` for Member, managed Admin and Owner challenge paths, and asserts that old step-up helper names/copy are absent.
- Independent security review was unavailable due a Codex usage-limit response. The candidate does not add an identity factor; the P2 is not marked independently closed.
- Production CSPRNG provenance / Owner provisioning remain open; no production identity or secret was changed.


## Run 182 — Owner singleton-guard authorization finding (2026-12-14T18:28:18+07:00)

**Finding:** current-main `currentUser()` authenticates an active session and active user but does not require `role='owner'` to match `owner_guard(singleton_id=1, owner_user_id=user.id)`. Owner login and all Owner API routes consume this shared lookup. The schema's singleton guard is defined in `migrations/0001_initial.sql` lines 122–126; source is `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`, lines 81–90 and 564–568.

**Candidate remediation:** PR #62 adds the Owner guard predicate in `currentUser()` and a synthetic runtime regression for missing, mismatched, and matching guard ownership. Candidate head `b4591f6c428c8861e9963f846150d49cb36e5674`; Actions `49276683502` was in progress. Candidate remains unmerged and undeployed; no security-review sign-off is claimed.

**Production status:** last verified live snapshot remains Run 176 (Owner=0 and owner_guard=0). Fresh Cloudflare state is BELUM DIKETAHUI because the control-plane request required interactive authorization. No production identity/session/data was changed. The finding is source-level and must be remediated before any Owner provisioning/release.


## Run 182 follow-up — Owner guard candidate CI closeout (2026-12-14T18:37:20+07:00, Asia/Jakarta)

- First PR #62 head `b4591f6c428c8861e9963f846150d49cb36e5674` failed 2 of 293 tests. The new guard regression passed; the two existing Owner login tests exposed that the synthetic FakeD1 did not model Owner guard creation performed by the production login path.
- Remediation was made on the same non-production branch: `ensureOwnerControlUser()` now verifies exactly one active Owner and the singleton guard, adopts a single legacy Owner when safe, or creates the Owner and guard in a D1 batch; inconsistent/duplicate Owner state returns a controlled 409. The FakeD1 harness now models owner enumeration, guard reads, and guarded creation.
- Latest PR #62 head: `d59882066a7bd319eee2a0f5ceb5d1a28ba98bf0`. GitHub Actions run `49277242070`: source pack PASS; `npm run check` PASS; `npm test` PASS **293/293**, 0 failed, 0 skipped; runtime classifier false; production Worker deployment SKIPPED.
- The candidate is still draft/open/unmerged. No independent security review or production secret-provenance evidence is claimed.
- No production Worker, D1, user, session, secret, balance, ledger, round, settlement, or public/auth page changed.
- Gate 0 remains NO-GO. Next: preserve the candidate unmerged; obtain independent review and controlled production Owner/secret evidence only through the release process, while continuing the other critical Gate 0 items.


## Run 182 follow-up — Owner bootstrap route/session mismatch (2026-12-14T18:42:20+07:00)

- Current-main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`, line 577: generic `path.startsWith('/api/owner/')` selects `biner_owner_session` for `POST /api/owner/bootstrap`.
- The same handler at line 633 expects a non-Owner authenticated user and the bootstrap key, then promotes that user. A first-time Member has only `biner_session`, so the bootstrap handler is unreachable through its intended Member-session flow. This is a source-level routing defect; no live bootstrap attempt was made.
- PR #51's broader candidate contains a session-name exception and Owner-cookie issuance/recovery, but it remains unmerged, based on an older main SHA, and has unresolved independent security/secret-provenance review. PR #62 currently fixes singleton Owner session/guard only; it does not yet close this bootstrap route mismatch.
- Last verified live settings from Run 176 did not show Owner-specific secret binding names; current live settings remain BELUM DIKETAHUI because Cloudflare control-plane access was unavailable in this run.
- **Next exact task:** `G0-OWNER-BOOTSTRAP-ROUTE-REACHABILITY-183` — implement the minimal Member-session route exception, server-side Member-role boundary, atomic singleton guard/promotion, and Owner-session issuance/recovery on a non-production branch; add runtime regressions and CI. Do not provision a production Owner or secret during Gate 0.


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


### Run 183 Owner bootstrap rate-limit hardening and exact-head closeout

- PR #62 latest candidate commit: `3fd8d5275361e299313c15735b8e8a6bfef069f1`; current main remains `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- Added per-Member/IP bootstrap attempt limiting using the existing `auth_attempts` contract: 8 failed attempts within a 15-minute window cause HTTP 429 / `RATE_LIMITED`. Successful key validation clears the limiter. The bootstrap regression confirms eight invalid keys leave the Member role/Owner guard unchanged and the next attempt is rate-limited.
- Actions #918 / `49288500537` on exact head `3fd8d5275361e299313c15735b8e8a6bfef069f1`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` **298/298 PASS**, 0 failures, 0 skipped; production deployment SKIPPED.
- PR #62 remains draft/open/unmerged. No production Worker, D1, secret, user, session, balance, ledger, round, settlement, public page or auth page changed. Live Cloudflare Owner/secret state and independent security review remain unresolved. Gate 0 remains NO-GO.



## Run 184 — Owner bootstrap concurrency and key-provenance hardening (2026-12-14T20:31:52.439+07:00)

- Evidence: `docs/gate0/evidence/owner-bootstrap-concurrency-hardening-20261214-2030wib.md`; candidate PR #62 exact head `40bc7149fd54b194cb7d73aced6553d337744bf5`; current main remains `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- Source review found the prior candidate's separate pre-check/increment rate-limit sequence could admit a concurrent burst and its composite Member+IP key could be reset by IP rotation.
- Candidate now validates the bootstrap key as a 256-bit hexadecimal secret, uses independent IP and Member keys, and atomically admits both keys in one D1 upsert/RETURNING statement. Successful key verification clears both counters. Singleton promotion/session logic remains in the existing batch.
- Regression: 24 concurrent requests produce 8 invalid-key responses and 16 rate-limit responses; same-Member IP rotation and same-IP second Member remain blocked; malformed configured secret returns 503 before any limiter counter is written.
- PR #62 exact-head Actions #923 / `49297603440`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 299/299 PASS; runtime_changed=false; production deploy SKIPPED. Local in-memory SQLite exact-query smoke PASS; not production D1 evidence.
- PR #62 has zero independent reviews/review threads at capture and remains draft/open/unmerged. Current main is unchanged. Production Owner secret provenance and live Owner readiness remain BELUM DIKETAHUI.
- No production Worker, D1, user, session, balance, ledger, round, settlement, secret, public page or auth page changed; rows_written=0; changed_db=false.
- Gate 0 remains NO-GO. Next: independent security review, then fresh read-only Cloudflare Worker/D1 evidence and public baseline status capture.



## Run 184 — current-main Owner bootstrap route reachability proof (2026-12-14T20:41:41.078+07:00)

- Current main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`: `currentUser()` line 81 does not bind Owner sessions to `owner_guard`; `routeApi()` line 577 chooses `biner_owner_session` for every `/api/owner/*` path, including bootstrap; bootstrap handler line 633 then rejects `user.role==='owner'`. Thus the intended Member-cookie bootstrap path is unreachable in current main.
- The same main handler compares bootstrap key with ordinary string inequality and performs guard insert, role update and audit as separate statements; no atomic batch/session issuance or attempt throttle is present in this handler.
- Exact evidence: `docs/gate0/evidence/owner-bootstrap-current-main-route-proof-20261214-2040wib.md`. This is a source proof; no production HTTP request or D1 query was made.
- PR #62 candidate changes only `POST /api/owner/bootstrap` to the Member cookie, enforces the Owner guard on Owner session lookup, and uses constant-time comparison, atomic dual-key rate limiting, D1 batch/changes gates and Owner session issuance. Exact head `40bc7149fd54b194cb7d73aced6553d337744bf5`; Actions #923 299/299 PASS; PR remains draft/open/unmerged with zero independent reviews.
- Production main still contains the defect; no production change. Gate 0 remains NO-GO pending independent review and live Owner/secret evidence.


## Run 185 — Owner partial-secret configuration regression

- Candidate PR #62 exact head `60790d598c5c154e7ca364fd9724a5529512113a` adds a paired-secret invariant for `OWNER_USERNAME` and `OWNER_PASSWORD`.
- Before the patch, `controlLogin()` required both values to populate its credentials list, but bootstrap was disabled if either value existed. A partial binding therefore returned `CONTROL_LOGIN_NOT_CONFIGURED` on login and `OWNER_LOGIN_SEPARATE` on bootstrap.
- Candidate now returns HTTP 503 / `OWNER_CREDENTIAL_CONFIGURATION_INVALID` from both login and bootstrap when exactly one variable is set. Both variables present preserve the separate-login path; neither present preserves bootstrap eligibility subject to the 256-bit bootstrap-key check.
- Regression test covers username-only and password-only cases and asserts no role promotion or owner_guard mutation.
- New exact-head CI is pending/unavailable at this capture. Previous exact head passed 299/299; this is not evidence for the new commit.
- PR #62 remains draft/open/unmerged with zero independent reviews. Production Owner secret provenance/readiness remains BELUM DIKETAHUI. Gate 0 remains NO-GO.


### Run 185 exact-head CI result

- Exact candidate head `60790d598c5c154e7ca364fd9724a5529512113a` passed Actions #932 / `49310101278`: source pack PASS, `npm run check` PASS, `npm test` 300/300 PASS, 0 failures, 0 skipped; Worker deployment SKIPPED because `runtime_changed=false`.
- The paired-secret regression passed for username-only and password-only configurations. This is CI evidence on PR #62 only, not a live production configuration check.
- PR #62 remains draft/open/unmerged and has zero independent review submissions.

### Run 186 — Owner bootstrap audit atomicity review

- Candidate PR #62 source review found that the first-time Owner promotion/session batch committed before the Owner audit insert. If the audit insert failed, the handler returned HTTP 500 after deleting the Member session and storing an Owner session whose random token was never returned. This could strand a bootstrap-only Owner account.
- Candidate fix on `fix/gate0-owner-guard-main-20261214`: added `auditStatement()`; the Owner bootstrap/recovery audit row is now inserted in the same D1 batch as guard/promotion/session issuance, before prior-session deletion. Audit failure therefore fails the batch atomically.
- Regression added to `tests/auth-runtime.test.mjs`: inject audit failure and assert Member role, owner_guard and Member session remain unchanged/usable. Candidate source blob `e5506957666f23345a0cc12f7902d7e143943b17`; test blob `c5bf4a9aca9b894d20703a4e818f108861a132fc`; latest candidate commit `1b8a9e70e66bd1ccc924f250d8fdb7c40e8266f2`.
- Actions #948 / `49323315573` for predecessor commit `d3afa9de35ed48175dfb9653482bda31fb7293cb` was cancelled after a subsequent push. Exact-head CI for `1b8a9e70e66bd1ccc924f250d8fdb7c40e8266f2` was not yet listed; no PASS is claimed.
- This is a source-level review and synthetic regression, not an independent external security review. PR #62 remains draft/open/unmerged; current main still contains the previously documented Owner bootstrap defect.
- No production Worker, D1, secret, user, session, balance, ledger, round, settlement, public/auth page or deployment changed. `rows_written=0`; `changed_db=false`.
- Gate 0 remains NO-GO. Next: obtain exact-head CI and independent security review; continue live Cloudflare and public-baseline checks if their access gates permit.

### Run 186 exact-head CI follow-up

- Candidate PR #62 head `1b8a9e70e66bd1ccc924f250d8fdb7c40e8266f2` passed the new audit-failure regression but Actions #949 / `49323340409` failed the existing `tests/audit-context.test.mjs` source assertion, which still expected the old standalone `audit()` call.
- Updated that assertion to verify `auditStatement()` is used in both bootstrap/recovery D1 batches and preserves request context.
- Latest candidate head: `1c5d309660e1ae971f414d11f3e7d3ca8db9a47a`; Actions #951 / `49323697570` is in progress at capture. No exact-head PASS is claimed.
- Candidate remains draft/open/unmerged. Production main is unchanged. Independent security review and production Owner secret provenance remain unresolved.
- No production Worker/D1/secrets/users/sessions/balances/ledger/rounds/settlements/public/auth changes; `rows_written=0`; `changed_db=false`.

### Run 186 CI closeout

- Exact latest candidate head `1c5d309660e1ae971f414d11f3e7d3ca8db9a47a` completed Actions #951 / `49323697570` SUCCESS.
- Workflow steps: `npm run source:pack` PASS; `npm run check` PASS; `npm test` PASS, 302/302 tests, 0 failures, 0 skipped.
- Worker deployment job: SKIPPED. The candidate remains draft/open/unmerged.
- This validates the candidate's synthetic Owner audit-failure rollback regression; it is not an independent external security review or live D1/production verification.
- No production Worker, D1, secret, user/session, balance, ledger, round, settlement, public/auth page or deployment changed. `rows_written=0`; `changed_db=false`.

### D1 batch semantics reference

Cloudflare's D1 Worker API documentation confirms that `batch()` executes prepared statements in order in one SQLite transaction and commits them together; if any statement fails, none of the batch changes take effect. This is the transaction guarantee relied on by the candidate Owner audit-failure fix. Source: https://developers.cloudflare.com/d1/worker-api/d1-database/ (section `batch()`, updated 2026-12-08).

## Run 187 — concurrent Owner bootstrap race regression

- Review of PR #62 candidate head `1c5d309660e1ae971f414d11f3e7d3ca8db9a47a` identified a race not covered by the previous sequential claimant test: two Members can both read no Owner/guard; after one transaction claims the singleton guard, the losing transaction's conditional session insert can make zero changes, but the unconditional audit INSERT then makes SQLite `changes()=1`, allowing the following Member-session DELETE to remove the losing Member session.
- Candidate PR #62 now makes bootstrap/recovery audit inserts conditional on the immediately preceding successful Owner-session insert (`INSERT ... SELECT ... WHERE changes()=1`). The subsequent session rotation is therefore gated by the successful audit insert, which itself is gated by successful session issuance.
- Added regression `concurrent Owner bootstrap conflict preserves the losing Member session`; a synthetic competing Owner claim is injected after the initial guard read and before the D1 batch. It asserts HTTP 409, unchanged Member role, preserved Member session, and successful `/api/auth/me` retry.
- Candidate commit `a70c33b0bf36a2802900e791370ee61c743ceeaa`; exact-head Actions #964 / `49335217291` was pending at capture. No test PASS is claimed for this new commit yet.
- PR #62 remains draft/open/unmerged. Independent security review and production Owner secret provenance/readiness remain unresolved. This is candidate source/test evidence only.
- Production Worker/D1/secrets/users/sessions/balances/ledger/rounds/settlements/public/auth pages unchanged; `rows_written=0`; `changed_db=false`.

## Run 187 exact-head race regression closeout

- Latest Owner candidate PR #62 head `20ffae0f7cafa7621c29cccd748098f1266bd6c7`, Actions #967 / `49335696229`: SUCCESS; 303/303 tests passed, 0 failures, 0 skipped; deployment SKIPPED.
- The new concurrent bootstrap race regression passed. Candidate audit rows are inserted only when the preceding Owner-session insert succeeds; session rotation is therefore not triggered by an audit row after a failed session insert.
- Predecessor head `a70c33b0bf36a2802900e791370ee61c743ceeaa` failed one stale source-contract assertion in `tests/audit-context.test.mjs`; updated assertion now expects `request, true`. Latest exact head passed.
- PR #62 remains draft/open/unmerged. Synthetic FakeD1/CI is not an independent security review and does not prove production D1 behavior or secret readiness.
- Production main, Worker, D1, secrets, users/sessions, balances, ledger, rounds, settlements, and public/auth pages unchanged; `rows_written=0`; `changed_db=false`.


## Run 188 — active Worker credentials and Owner bootstrap status (2026-12-15T00:36:46.563+07:00)

- Active Worker v75 version metadata lists secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner bootstrap credential/key name appears in the deployed version binding list; values were not read.
- Current source derives the user through the session cookie/token hash and joins the session to `users`; role checks use `requireRole`. `owner_guard`, `sessions`, `auth_identities`, and `auth_attempts` tables exist. This confirms session-based identity plumbing, not complete account isolation across every route/resource.
- Owner bootstrap route exists, but active Owner credential/bootstrap secret configuration and recovery are not proven. Candidate PR #62 remains draft/open at `20ffae0f7cafa7621c29cccd748098f1266bd6c7`, has no review records, and is not merged/deployed.
- No synthetic A/B account ownership tests were run against live data. Balance, round, log, ledger, stats, notification and profile resource-ID tampering checks remain BELUM DIKETAHUI. No PII or credential values were read or recorded.


## Run 189 v79 recheck — active Owner control state (2026-12-15T01:16:59.484+07:00)

- After Worker v79 became active, Cloudflare secret listing still contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner credential/bootstrap secret names are bound. Values were not read.
- Live D1 SELECT: 1 ACTIVE Admin, 3 ACTIVE Member, no Owner role; `owner_guard` rows=0. `ledger` and `positions` rows=0. `rows_written=0`; `changed_db=false`.
- Worker v79 is a UI-only release; `src/index.js` unchanged. Active bundle still lacks `CROSS_ORIGIN_FORBIDDEN`, `BOOTSTRAP_KEY_CONFIGURATION_INVALID`, `OWNER_CREDENTIAL_CONFIGURATION_INVALID`, and `OWNER_SESSION_CONSUME_FAILED`; `currentUser()` still does not bind Owner sessions to `owner_guard`.
- PR #62 remains draft/open/unmerged with no review records; its passing CI does not change production. A/B resource-ID tampering and account-isolation acceptance remain untested.


## Run 190 — live Owner/session binding and synthetic isolation evidence (2026-12-15T01:28:51+07:00)

- Active Worker v79 version metadata exposes binding names only: D1 `DB` plus `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential or bootstrap-key binding name is present; secret values were not read.
- Fresh D1 aggregate counts remain ACTIVE Admin 1, ACTIVE Member 3, Owner 0; `owner_guard=0`.
- Production `currentUser()` validates session-token hash, session expiry and ACTIVE user status, but does not compare an Owner session to `owner_guard`. The separate bootstrap route does check the singleton guard; that does not protect existing Owner sessions.
- Audit PR #60 synthetic tests reject a Member on the Admin cookie, an Admin on the Owner cookie, a missing/wrong portal cookie, and a foreign notification ID when the session-derived owner is used. No live A/B account tests for balance, rounds, logs, ledger, statistics, notifications and profile resource IDs have been executed.
- PR #62 Owner-guard candidate remains open/draft/unmerged with no submitted review records. Production Owner bootstrap/CSPRNG secret provisioning and independent security review remain unresolved. Gate 0 NO-GO.


## Run 190 addendum — Owner session authorization regression

- Proven source gap: production `currentUser()` resolves a valid active Owner session by token hash/expiry/status without verifying `owner_guard`. A synthetic Owner user/session with no guard or a mismatched guard would be accepted by the production query.
- Minimal non-production fix added on `audit/gate0-v11` commit `95825aac43c0382ca20b34e18101db2365fa393e`: Owner sessions require `owner_guard.singleton_id=1` to point to the same `user.id`; Member/Admin behavior is unchanged. Regression test covers missing, mismatched and matching guard states.
- Production remains unchanged at Worker v79; the D1 currently has Owner 0 and owner_guard 0. The bootstrap route still requires the Owner cookie for its first call and does not issue a dedicated Owner cookie; bootstrap completion remains NO-GO.
- PR #62 is a broader candidate, not merged. It adds bootstrap recovery, key-format checking, dual rate limiting, audit batching and cross-origin rejection. CI #967 succeeded, but it has no submitted review and no real D1 integration/atomicity test. Owner credential/bootstrap secret names are still absent from production bindings.


## Run 191 — Owner guard and bootstrap validation

- Current main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18` still resolves Owner sessions without matching `owner_guard(singleton_id=1, owner_user_id)`. The `/api/owner/bootstrap` route is selected with the Owner cookie in current main, while its handler expects a Member, so initial Member bootstrap is unreachable.
- Candidate PR #62 head `20ffae0f7cafa7621c29cccd748098f1266bd6c7` adds the guard predicate, selects the Member cookie only for bootstrap, preserves Owner-cookie enforcement for all other Owner routes, and batches singleton claim, role promotion, Owner session issuance, audit insert, and Member-session revocation.
- Candidate also adds a 256-bit bootstrap-key format gate, atomic dual IP+Member rate-limit SQL, and Origin/Sec-Fetch-Site validation for mutating API requests. Candidate CI #967 succeeded with 303/303 tests; deploy skipped. PR #62 remains draft and has no review records.
- A local SQLite replica using the current production DDL and candidate SQL passed 7/7 cases: success, competing Member, audit-failure rollback, guard mismatch, Owner session recovery, concurrent two-connection bootstrap, and dual-key rate limiting. Reproducible harness: `evidence/owner-bootstrap-sqlite-qa.py`.
- Limit: this does not replace a Wrangler D1 local/QA Worker integration test. Current production has 0 Owner rows and 0 owner_guard rows; production secret inventory lacks `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`. No Owner account/session was provisioned.
- Auth/ownership remains **PARTIAL / NO-GO** until candidate review, real D1 local/QA integration, approved secret readiness, deployed source evidence, and A/B/resource-ID isolation tests are complete.



## Run 191 CI regression closure

- The Owner bootstrap SQLite QA wrapper was added to the existing Node test suite. Exact audit-head CI #1058 passed test 72 and the full suite 318/318 with zero failures.
- This validates the local SQLite replica assertions in CI; it does not replace a Wrangler D1 binding test or verify production Owner secret provisioning. Auth/ownership remains PARTIAL / NO-GO.

## Run 192 — Wrangler local D1 Owner bootstrap integration (2026-12-15T03:32:44+07:00)

- PR #62 candidate head `4d6ac56451f4151ee26ab5ba66265bcb794c12a4` adds a route-selection correction: first-time `POST /api/owner/bootstrap` uses the Member cookie when no Owner cookie is present; a re-authenticated Owner cookie now selects the Owner session and reaches the recovery branch. Before this correction the Owner recovery branch was unreachable because the route always selected `biner_session`.
- Actual Worker source was run through Wrangler local mode against a separate local D1 database initialized from all 22 repository migrations. No remote D1 mode or production token was used.
- Integration verified audit-failure batch rollback, Member-session preservation, first-time singleton Owner claim, Owner-cookie issuance, Member-session revocation, Owner-session recovery/rotation, second-Member rejection, cross-origin mutation rejection, and denial of a rogue Owner session not matching `owner_guard`.
- Exact candidate Actions #1062 / `49385684522`: 319/319 PASS, including the Wrangler D1 integration subtest; production deploy SKIPPED.
- Current production still has 0 Owner, 0 `owner_guard`, and no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding names. PR #62 remains draft/open/unmerged and has no independent review. Auth/ownership remains PARTIAL / NO-GO; A/B resource-ID tests for balance/round/log/ledger/stats/notifications/profile remain outstanding.


## Run 192 addendum — Owner candidate synced to current main

- PR #62 head now `b13432cbc1e65850e16def0c168bbaf21e2b4854`; current main `38c5998dcdb11eb49f3b150d4f19836ef637239c` is an ancestor of the candidate. GitHub compare: 30 commits ahead, 0 behind, merge base exactly current main, four candidate-only changed files, no merge conflict; PR metadata reports mergeable=true.
- Exact-head Actions #1079 / `49388090223`: SUCCESS; 319/319 PASS, including local D1 export/restore test 60 and Owner bootstrap/recovery Wrangler D1 test 133; production deploy job SKIPPED.
- PR remains draft/open with zero independent review records. This proves candidate CI on the synchronized tree, not production Owner secret/account readiness. No merge or deployment occurred.

## Run 193 — exact Owner candidate head and security regression expansion (2026-12-15T03:53:44+07:00)

- Current main remains `38c5998dcdb11eb49f3b150d4f19836ef637239c`. Source blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18` still lacks an Owner-session `owner_guard` predicate and selects the Owner cookie for the first-time Member bootstrap route.
- PR #62 candidate head before the test-only addition was `975780141216958e7716185d0fee2cca2fc87d17`; current-main comparison was 32 ahead / 0 behind with four candidate-only source/test files. PR is OPEN/DRAFT/unmerged and has zero submitted review records.
- Exact-head Actions #1079 / run `49389740742` succeeded: `source:pack`, `npm run check`, and `npm test`; 319/319 passed, 0 failed, 0 skipped; Wrangler local D1 Owner bootstrap/recovery subtest 133 passed; production deployment skipped.
- This run added a test-only commit `2c8a8e94b05ae09ff9dbed7bcbb685fc77d78a8d` to the same candidate branch. The Wrangler local D1 integration now explicitly covers a same-site sibling-origin `PATCH /api/profile` with `Sec-Fetch-Site: same-site` and `text/plain`, asserts 403 and unchanged Member B profile, and verifies no-Origin server requests remain supported.
- The new candidate head is 33 commits ahead / 0 behind current main with the same four candidate-only files. Exact-head CI for `2c8a8e94...` was not yet visible at capture; the new assertions are PENDING CI and are not claimed as passed.
- Live production D1 remains 0 Owner users and 0 guard rows. Active Worker bindings lack `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`. No secret values were read and no Owner account/session was provisioned.
- This execution's source review is not an independent human security review. Auth/ownership remains PARTIAL / NO-GO; full A/B resource-ID isolation for Koin balance/round/log/ledger/stats/notifications/profile is not proven because Koin APIs/schema are absent.
- Evidence: `docs/gate0/evidence/run193-live-d1-owner-candidate-review-20261215.md`.

## Run 193 CI closeout — same-site CSRF and no-Origin compatibility verified

- Candidate exact head `2c8a8e94b05ae09ff9dbed7bcbb685fc77d78a8d` passed Actions run `49391033123`: 319/319 tests, 0 failures, 0 skipped; Wrangler local D1 integration subtest 133 PASS.
- The real Worker/local-D1 integration now rejects the same-site sibling-origin `text/plain` mutation with 403 and confirms Member B's profile is unchanged. It also confirms a no-Origin server request remains supported.
- Current-main-to-candidate comparison: 33 ahead / 0 behind, four candidate-only files. PR #62 remains draft/unmerged with zero independent review records. Production Owner user/guard and Owner secret bindings remain absent.
- This closes candidate QA for the added CSRF regression only. It does not close production Owner readiness or the full Koin A/B ownership matrix.


---

## Run 195 — audit-branch Owner guard/bootstrap candidate revalidation

Current production main still has the two source-proven defects: `currentUser()` accepts an Owner session without checking `owner_guard`, and the generic `/api/owner/*` selector chooses `biner_owner_session` before `POST /api/owner/bootstrap` can process the intended first-time Member session.

The existing `audit/gate0-v11` branch already contains a minimal non-production candidate patch in `src/index.js`:
- `currentUser()` now requires an Owner session's user ID to match `owner_guard(singleton_id=1, owner_user_id)`.
- Only `POST /api/owner/bootstrap` selects the Member cookie; other Owner routes still require the Owner cookie.
- Current audit-branch source blob: `35af4f261ea46f25428cc72537422e946a025c5f`; current main source blob: `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.

Regression coverage in `tests/gate0-api-contract.test.mjs` (blob `e8bf1d6d862fb9afa5e498ad81382282e324f89b`) covers missing/mismatched/matching Owner guard, first-time Member cookie routing, Admin/Owner role and cookie separation, notification owner scoping, pause, auth throttle, malformed JSON, retired routes, missing Koin API, and OPTIONS/CORS absence.

Exact code/test blobs were already present at audit commit `6dff3fdad24b2c7fd09cc1a40e8daf292baa24aa`; GitHub Actions run #1094 / `49397994507` passed `npm run source:pack`, `npm run check`, and `npm test`: 318/318 passed, 0 failed. The production deploy job was skipped (`runtime_changed=false`).

This is a source-level candidate only. It does not prove successful bootstrap D1 atomicity, production secret provisioning, live Owner identity, independent security review, or production deployment. The broader PR #62 candidate remains OPEN/DRAFT/UNMERGED with zero submitted reviews and is not a production fix. Current main and production remain unchanged; Auth/Owner Gate 0 stays NO-GO.


## Run 196 — Owner bootstrap candidate and UI integration

- Minimal audit-branch candidate `src/index.js` blob `35af4f261ea46f25428cc72537422e946a025c5f` adds the `owner_guard` predicate and first-time Member-cookie route selection, but retains the old non-atomic bootstrap handler. It does not issue an Owner session, revoke the Member session, or enforce the no-existing-Owner invariant before claiming the guard. It is not mergeable.
- PR #62 exact head `2c8a8e94b05ae09ff9dbed7bcbb685fc77d78a8d` is the preferred code candidate for further review. Its `currentUser()` enforces the singleton guard; `ensureOwnerControlUser()` rejects inconsistent/multiple Owner rows and adopts one active legacy Owner; bootstrap creates the Owner session and audit record in one D1 batch and consumes the old Member session; rate limiting and same-origin checks are covered.
- Exact-head Wrangler local D1 integration subtest #133 passed in Actions #1086; it covers rollback on audit failure, first-time bootstrap, Owner session rotation, second-Member rejection, same-site sibling-origin CSRF, A/B ownership, and rogue Owner rejection.
- Candidate `src/ui.js` has zero references to `/api/owner/bootstrap` and `bootstrapKey`; the Owner control form calls `/api/owner/login`. Production has no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` secret binding names. Thus the API candidate's local integration success does not establish a usable production Owner bootstrap/login flow.
- PR #62 has zero review submissions; no CODEOWNERS file was found. Independent review remains outstanding. Evidence: `evidence/run196-owner-bootstrap-candidate-review-20261215.md`.
- Production Owner rows and `owner_guard` remain 0. No auth UI, production secret, Worker, or D1 changes were made.


### Run 196 addendum — Owner control-login local D1 regression added

- Added test-only coverage to PR #62 candidate file `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` in commit `1efac9a04864e744c732de7e00a78c0b762bcbc1`.
- New Wrangler local D1 test uses synthetic `OWNER_USERNAME`/`OWNER_PASSWORD` in a temporary `.dev.vars` file and covers: first Owner creation, adoption of one active legacy Owner, rejection of multiple Owner rows, rejection of an inactive Owner, guard-bound Owner session issuance and Owner-only route access.
- Every migration command explicitly uses `--local`; the test creates and deletes an isolated temporary D1 store. No production secrets or production data are used.
- GitHub Actions #1108 / `49421108264` was created for exact candidate head `1efac9a04864e744c732de7e00a78c0b762bcbc1` and is **PENDING** at this observation. No pass is claimed yet.
- The Owner login UI path is `POST /api/owner/login`; the new test exercises that same server contract with local synthetic credentials. The UI still does not call the bootstrap-key API, which remains an API-only fallback.
- No runtime source, UI/auth page, public page, production Worker, D1, balances, ledger, rounds, settlements, users or secrets were changed. PR #62 remains draft/unmerged and independent review remains outstanding.
- Next exact task: `G0-R197-VERIFY-CI-1108-OWNER-CONTROL-LOGIN`; after CI, record the result and continue independent review/production secret readiness evidence.


### Run 197 — atomic Owner and Member login throttling verified on candidate — 2026-12-15T00:58:16.441Z (Asia/Jakarta 2026-12-15, 07:58:16)

- Source-level audit found the prior `authBlocked()` SELECT followed by `rateLimitAuth()` increment after password verification in control login and Member login. Concurrent guesses could pass the initial read before increments were committed.
- Candidate branch `fix/gate0-owner-guard-main-20261214`, head `eb374f2042ab41d21701d7875ce860654b5d8fe1`, now uses atomic `admitDualRateLimitAttempt` on separate IP and username/identifier keys. The 15-minute window admits at most eight attempts per scope; successful login clears both keys after audit.
- Exact-head Actions #1125 / `49433460895` PASS: 322/322 tests, 0 skipped. Wrangler local-D1 tests 134–136 prove Owner create/adopt, guard-bound session, concurrent Owner throttling, and concurrent Member throttling; IP and identity rotation are rejected.
- Production D1 `auth_attempts` schema supports `key`, `attempts`, `window_started_at`, `blocked_until`; current row count 0. Owner guard schema has singleton PK/check and FK, but users has no unique role-owner index, so runtime guard remains necessary.
- Production remains unchanged: Worker v79, Owner count 0, owner_guard 0; secret binding names for Owner/bootstrap are absent. PR #62 is still draft with zero review submissions; candidate tests do not prove production provisioning.
- Evidence: `docs/gate0/evidence/run197-owner-member-auth-rate-limit-review-20261215.md`. Gate 0 auth area remains PARTIAL/NO-GO until production Owner readiness and independent review are evidenced.


## Run 199 — Owner readiness and registration concurrency (2026-12-15T08:31:42+07:00)

- Production Owner readiness remains NO-GO: users contain 0 Owner, `owner_guard` contains 0 rows, and Worker secret names include only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Missing names: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. No values were read.
- PR #62 candidate `fix/gate0-owner-guard-main-20261214` now points to `dad5dfbce0207c041501ddeb6fd93601a0f25ed2`. It includes the Owner guard session predicate, first-time Member-cookie bootstrap routing, Owner control create/adopt/singleton handling, and atomic IP+identifier throttles for Owner/Admin and Member password login.
- Run #1125 on prior exact head `eb374f2042ab41d21701d7875ce860654b5d8fe1` passed 322/322, including local Wrangler/D1 tests for Owner create/adopt, multiple/inactive Owner rejection, guard-bound session, Owner/Member concurrent login throttles, A/B notification/profile ownership, and bootstrap batch rollback.
- This run found the registration endpoint still used a non-atomic read-then-increment IP limiter. Candidate commit `dad5dfb...` replaces it with atomic admission and adds source + local-D1 concurrency regression. Exact-head CI #1136 was still in progress at capture.
- PR #62 remains OPEN/DRAFT with zero submitted reviews and zero requested reviewers. No independent security review is evidenced. Candidate fixes are not on main or production.
- Main still lacks the candidate Owner session guard and first-time bootstrap route correction. A/B live-production ownership acceptance and Owner secret provisioning remain unverified. No production identity/session/secret was changed.


### Run 199 addendum — exact-head auth regression PASS

- Updated candidate head `dad5dfbce0207c041501ddeb6fd93601a0f25ed2` passed Actions #1136 / `49439563105`: 324/324, zero failures/skips.
- Local Wrangler/D1 registration concurrency test passed: 24 synthetic invalid registrations from one IP yielded 8 validation responses and 16 rate-limit responses; auth_attempts recorded 8 attempts and the 15-minute block; no user/session rows were created. A separate synthetic valid registration succeeded and cleared its limiter key.
- Existing Owner bootstrap/control-login and Owner/Member concurrent login regression tests remained green in the same exact-head suite.
- Deployment job skipped. This is not production auth remediation: PR #62 remains draft/unreviewed, main remains unchanged, and Owner/bootstrap secret names plus Owner/guard rows are still absent in production.

## Run 200 — production Owner blocker reconfirmed

Current main/Worker v83 still resolves Owner sessions without checking owner_guard identity. The shared route selector sends /api/owner/bootstrap through biner_owner_session, so first-time Member bootstrap cannot use the required Member session. Production has 0 Owner users and 0 owner_guard rows. Worker settings expose only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET; Owner/bootstrap secret names are absent.

PR #62 remains open/draft/unmerged with zero review submissions. Its current head dad5dfbce0207c041501ddeb6fd93601a0f25ed2 is 44 commits behind current main and must be ported/revalidated against current code before merge. The Member Koin endpoints do bind account/round/ledger reads to the server session user ID, but this does not close the Owner security blocker. See evidence/run200-live-production-rebaseline-20261215.md.

## Run 200 — unsafe request origin guard also absent from current main

Additional source scan: current main src/index.js blob ec86d296536a2fa1efe21444a777caeebfad029e contains neither Sec-Fetch-Site handling nor CROSS_ORIGIN_FORBIDDEN rejection. The PR #62 candidate blob 7a8f87635beb4e20ff22cf18796ec3f5a099d307 contains both. PR #62 documents a prior synthetic same-site sibling-origin PATCH /api/profile using a text/plain JSON body and a Member cookie that changed the profile before the candidate fix. This run did not replay the mutation against production. Current production still lacks this candidate protection; port and independently review it against current main before release.


## Run 201 — Owner security port status

Current main still lacks exact Owner/owner_guard session binding and unsafe-request Origin / Fetch Metadata rejection. Fresh current-main branch `fix/gate0-owner-guard-current-main-20261215`, commit `662d42f3bd36da14549f3a90dc54f08b33d2dd49`, PR #89 adds these controls, Member-cookie first-time bootstrap, atomic Owner guard/role/session/audit batch, and atomic rate limiting. Wrangler local-D1 integration and source regression tests were added. PR #89 is open/unmerged; CI run `49455104492` was still running; independent security review pending. Production remains 0 Owner and 0 owner_guard rows; Owner secret names are not evidenced as configured. No production identity/session/secret mutation. Evidence: `evidence/run201-owner-guard-csrf-current-main-20261215.md`.


## Run 201 — Owner guard regression CI

Fresh current-main PR #89 head `8e3bf4a3ebfbecb5b5055a004b256823ed8818a6` passed run `49456115848`: `npm run check` PASS and `npm test` 341/341 PASS. The suite includes actual Wrangler + isolated local-D1 tests for first-time Member-session bootstrap, Owner recovery, singleton conflict, audit-batch rollback, account isolation, and concurrent rate limits. Deploy job SKIPPED. PR #89 is open/unmerged; independent security review remains pending. Production Owner/owner_guard remain 0 rows; this branch result is not production acceptance.

## Run 202 delta — current main and candidate auth findings

Current main `currentUser()` validates session token, expiry, and ACTIVE user status, but does not join/check `owner_guard` for every Owner request. The Owner bootstrap route inserts the singleton guard and promotes a Member, but the guard is not enforced in the shared session lookup. No Origin/Sec-Fetch-Site CSRF rejection was found in current main.

PR #89 candidate adds Owner guard enforcement, separate Owner-session recovery, Origin/Sec-Fetch checks, and atomic rate limiting. Review found that successful registration previously cleared its per-IP counter; this was corrected on the candidate branch and a regression test added. Candidate head `094fc0d25c6bef44ce94a61021bb98fec02f9bab`; Actions #1235 passed 356/356. PR #89 remains OPEN, 9 commits ahead/7 behind current main, mergeable, with no submitted review. Independent security review is still outstanding.


## Run 207 auth/ownership recheck — 2026-12-15T13:30:08+07:00

- Production roles: 1 ACTIVE admin, 3 ACTIVE users, 0 Owner; `owner_guard` contains 0 rows.
- Current main `currentUser()` does not bind Owner sessions to `owner_guard` or verify a singleton Owner count. Current main API router does not reject mismatched Origin / cross-site Fetch Metadata for unsafe methods.
- PR #102 adds those checks, atomic bootstrap/adoption, and dual-scope IP + identifier rate limiting. Current head `54c7340ca7b4af311b188274a6145f8ff84c3833`; CI #1298 was still running at capture. No PR review exists; Codex review attempt failed because usage limit was reached. Independent security review remains outstanding.
- A/B resource-ID isolation has not been demonstrated against production accounts; production QA data is absent. Keep this item NO-GO.


### Run 207 Owner bootstrap deadlock — 2026-12-15 13:30 WIB

- Current main `src/index.js` line 593 chooses `biner_owner_session` for every `/api/owner/*` route, including `POST /api/owner/bootstrap`.
- The bootstrap handler at lines 651+ expects a non-Owner Member session and rejects an already-Owner user. Because the router requires an Owner session before the handler runs, first-time bootstrap cannot be reached by a Member and cannot be completed by an existing Owner. This is a reproduced source-level control-flow defect; production Owner and guard counts are also both zero.
- PR #102 changes session selection so bootstrap uses the Member session unless an Owner cookie is explicitly present, then atomically binds the singleton guard and changes role/session. Candidate CI must pass and independent review must be obtained before this closes.


### Run 207 active Worker secret-name check — 2026-12-15 13:33 WIB

- Active Worker version #89 binding metadata lists only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` as secret names.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the active Worker version. No secret values were read.
- Combined with 0 Owner rows and 0 `owner_guard` rows, production Owner provisioning is not configured. PR #102 cannot be considered deploy-ready until the approved Owner bootstrap path and required secret names are configured through release change control.


### Run 207 candidate CSRF review note — 2026-12-15 13:33 WIB

- PR #102 candidate rejects a provided mismatched Origin and `Sec-Fetch-Site: cross-site` on POST/PUT/PATCH/DELETE.
- Candidate does not reject unsafe requests when both Origin and Sec-Fetch-Site are absent, and does not explicitly require `same-origin` when Origin is absent. SameSite cookie behavior may reduce exposure, but browser and external-consumer behavior has not been verified. Treat CSRF acceptance as **not yet closed** pending tests for missing headers, same-site cross-origin, cross-site, and legitimate same-origin requests plus independent review.


### Run 207 PR #102 CI follow-up — 2026-12-15T13:35:16+07:00

- CI #1298: 356/358 passed; two failures were test-harness reference/equality issues, not a reported production regression. Both harness defects have been corrected in PR head `00c4566201f14bfa13e5b70175fe252969aada11`.
- Exact-head CI #1300 is in progress; security closure is not yet established.
- Active Worker v89 lacks Owner/bootstrap secret binding names. PR #102 is open and no independent review is recorded.


### Run 207 exact-head acceptance — 2026-12-15T13:38:27+07:00

- PR #102 exact head `00c4566201f14bfa13e5b70175fe252969aada11` now passes CI #1300: 358/358 tests; full migrations applied to isolated local D1; deployment skipped.
- This closes candidate CI only. It does not close production Owner readiness, because Owner/guard rows are zero and active Worker v89 has no Owner/bootstrap secret bindings. It also does not replace an independent security review or resolve the missing-Origin/Fetch-Metadata CSRF policy.


### Run 208 — cookie-authenticated CSRF context hardening (2026-12-15T14:27:12+07:00)

- Source-level finding: the prior PR #102 candidate allowed an unsafe request carrying a valid session cookie when both `Origin` and `Sec-Fetch-Site` were absent. Its integration test explicitly accepted a no-Origin cookie-authenticated profile mutation.
- Candidate fix: `src/index.js` commit `1efdc4fcd031927a8d5fd4b3bf647cc5b330e8ba` now requires an exact Origin or `Sec-Fetch-Site: same-origin` for cookie-authenticated unsafe methods, rejects any supplied mismatched Origin and rejects any present Fetch Metadata value other than `same-origin`.
- Regression coverage: `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` commit `16eeb47a91508d5c603ccaa7d5e5db44262addf2` rejects missing-origin/no-fetch-metadata and same-site-without-origin cookie mutations; accepts same-origin Fetch Metadata-only; verifies rejected mutations do not alter Member data.
- Exact-head Actions #1301 / `49487968104` was IN_PROGRESS at capture. No CI pass is claimed.
- Independent review remains unavailable: PR #102 review list is empty. Owner readiness remains NO-GO because production Owner/guard rows are zero and Worker v89 has no Owner/bootstrap secret binding names. External API clients that might rely on cookie-authenticated requests without browser-origin metadata remain BELUM DIKETAHUI and must be inventoried before release.

## Run 209 — Owner/CSRF and account isolation evidence — 2026-12-15T15:25:00+07:00

- PR #102 head `bd86316673fb420629022487aae18af4dcb0a8ae`, OPEN/non-draft/mergeable. Exact-head Actions #1303 passed 358/358; full D1 migration history applied only to isolated local D1; deployment skipped.
- This run updated only test fixtures/assertions on PR #102: same-origin Origin is supplied for cookie-authenticated mutation fixtures; notification fixtures model same-origin context; CSRF source test now asserts the actual fail-closed predicate. No new production auth source change in this run.
- Independent security review remains absent. Codex review attempt failed due code-review usage quota; no independent human review is recorded.
- Fresh Worker settings names/types show ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, DB only. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent.
- Production Owner count 0 and owner_guard count 0. GitHub branch API reports main.protected=false. The connected GitHub integration did not expose branch-protection write capability.
- Koin Member API source binds balance/round/detail/ledger queries to session-derived user.id. Full deployed A/B tampering test against Worker v89 remains BELUM DIKETAHUI; production has no Koin accounts/rounds to exercise.

### Supplemental review and branch-rule check — Run 209

- PR #102 review API returns an empty review list; requested reviewers and requested teams are null. Independent security review is therefore not merely pending in comments; none is recorded.
- GitHub repository rulesets endpoint returns an empty list. Branch API reports `main.protected=false`. No branch ruleset/protection is evidenced for main.

### Supplemental Owner route-ownership finding — Run 209

Owner login issues `biner_owner_session`; API routing chooses `biner_admin_session` for `/api/admin/koin/*`; Koin handler then allows both admin and owner roles. Thus Owner session access to Koin Admin endpoints is unreachable/inconsistent, while Admin session is the expected path. Whether Owner should access Admin Winrate is BELUM DIKETAHUI in the authoritative ZIP. Record as an unresolved role/route ownership blocker; no auth source was changed. See `docs/gate0/evidence/run209-owner-koin-session-routing-audit-20261215.md`.

## Run 210 — Owner readiness and route authorization recheck — 2026-12-15T16:38:49+07:00

- Production D1 has no Owner role row and no `owner_guard` row. Active Worker bindings expose Admin/Google secret names only; Owner/bootstrap secret names are absent. No secret values were read.
- Current main and active Worker `src/index.js` still route first-time `/api/owner/bootstrap` through the Owner cookie before its handler, while the first-bootstrap path expects a non-Owner Member session. PR #102 contains a candidate fix using Member session for first bootstrap, singleton guard, atomic D1 batch, CSRF Origin/Fetch-Metadata checks and dual-scope rate limiting.
- PR #102 exact-head CI #1303 passes 358/358, but the PR has 0 reviews and independent security review remains outstanding. No production Owner bootstrap or secret mutation was attempted.
- Separate route ambiguity remains: `/api/admin/koin/*` chooses Admin cookie while Koin handler accepts admin/owner roles. Whether Owner should access Admin Winrate is BELUM DIKETAHUI from the ZIP.
- Evidence: `docs/gate0/evidence/run210-live-worker-source-map-d1-recheck-20261215.md`.

## Run 210 — Admin login page smoke

- Browser Rendering confirmed `/admin/login` HTTP 200 with title `Admin Login | Biner`; no credentials submitted. This verifies only page availability, not successful login or role isolation.
- Owner login page and Owner session flow remain unverified in the live browser.

## Run 210 — Owner login page smoke

- Browser Rendering confirmed `/owner/login` HTTP 200 with title `Owner Login | Biner`; no credentials submitted.
- This is page availability only. Production D1 still has no Owner role/guard row, and active Worker binding names do not include Owner/bootstrap credentials. Authentication and authorization remain unverified.

## Run 210 role-boundary clarification

- The route-level session selector binds `/api/admin/*` to Admin session and `/api/owner/*` to Owner session. Admin Winrate routes are `/api/admin/koin/*`, matching the package's Admin role. The Koin helper's additional Owner allowance is not reachable through the Admin route's session cookie; this is not a product blocker because the ZIP does not grant Owner Admin-Winrate access.
- The remaining Owner blocker is the first-bootstrap session-selection defect on main, missing Owner/Bootstrap secret bindings and absent production `owner_guard` row. PR #102 remains the unmerged candidate fix.


## Run 211 — production Owner identity and secret-name revalidation — 2026-12-15T16:57:52+07:00

- Production D1 has no Owner role row and `owner_guard` count remains 0; role aggregate contains 1 active Admin and 3 active Members.
- Cloudflare Worker secret inventory (names only) contains `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- PR #102 exact head `bd86316673fb420629022487aae18af4dcb0a8ae` passes Actions #1303 (358/358), but remains open/unmerged with zero reviews and no requested reviewers. CI does not establish independent security approval or production Owner readiness.
- Owner bootstrap readiness remains **NO-GO** until the required secret/identity path and independent security review are evidenced. No production secret or account was changed.
- Evidence: `docs/gate0/evidence/run211-live-d1-worker-ci-recheck-20261215-1657wib.md`.


## Run 212 — PR #102 managed-admin rate-limit source review — 2026-12-15T17:28:39+07:00

Reviewed the corrected Owner/CSRF candidate at PR #102. Found a rate-limit ordering regression in the pre-correction head: managed Admin password verification used PBKDF2 (100,000 iterations) before atomic IP+username admission, so blocked guesses still paid the expensive derivation cost. Corrected on the existing PR branch: `src/index.js` now admits the dual-key limiter before `verifyPassword`; source regression test in `tests/gate0-owner-guard-source.test.mjs` asserts this order. Source lines in corrected head: `controlLogin` 427, limiter 458, PBKDF2 call 464; regression assertion line 33. Existing local-D1 integration suite covers cross-site, same-site sibling, missing-origin, same-origin metadata, Owner bootstrap rollback/guard and concurrency cases. Exact-head CI #1304 was still in progress at capture; no pass claimed. PR #102 has zero reviews and no requested reviewer. This static review is not an independent human review. Production Owner readiness remains unverified; no production secret/D1/Worker changes. Evidence: `docs/gate0/evidence/run212-pr102-managed-admin-rate-limit-review-20261215-1728wib.md`.


## Run 212 Owner and authentication revalidation — 2026-12-15T17:36:12+07:00

Live Worker secret names remain Admin/Google only; OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Production has zero Owner rows and zero owner_guard rows. PR #102's corrected source now moves managed Admin PBKDF2 behind atomic IP+username admission and skips managed lookup for a configured-secret match; candidate head `987ee0a5fb4cb4d12fdbd6dacf939c03134b63b6`. Exact-head Actions #1305 was running at capture. PR remains open/unmerged with zero independent reviews. Owner readiness remains NO-GO. Evidence: `docs/gate0/evidence/run212-pr102-managed-admin-rate-limit-review-20261215-1728wib.md` and `docs/gate0/evidence/run212-live-worker-d1-public-dns-20261215-1736wib.md`.


## Run 212 — PR #102 corrected-head validation — 2026-12-15T17:38:50+07:00

Current PR head `987ee0a5fb4cb4d12fdbd6dacf939c03134b63b6` passed Actions #1305: `npm run check`, full migration history on isolated local D1, and `npm test` (359/359, 0 failures); deploy job skipped. The prior head #1304 failure (2 FakeD1 query-adapter failures) was fixed by skipping managed-account lookup when configured Admin credentials already match. Managed-account PBKDF2 remains after atomic IP+username admission. Current source line map: controlLogin 427, configured match 440, limiter 459, PBKDF2 465; regression assertion in `tests/gate0-owner-guard-source.test.mjs:33`. PR #102 is still open/unmerged with zero review submissions and no requested reviewers. Independent human security review remains mandatory. Evidence: `docs/gate0/evidence/run212-pr102-ci1305-pass-20261215-1738wib.md`.


## Run 213 — dual-scope rate-limit success cleanup audit — 2026-12-15T18:35:43+07:00

- Found a security weakness in PR #102: successful login removed both the identifier bucket and the shared IP bucket, allowing a valid account login to erase accumulated IP-wide failures and weaken brute-force throttling across other identities from the same IP.
- Fixed both Member and Admin/Owner control-login paths in PR branch `security/owner-guard-final-mainline-20261215`: success now clears only `limiterKeys[1]` (identity bucket); shared IP bucket remains.
- Added control-login test asserting only the identity bucket is deleted and Member runtime test asserting a successful login preserves the shared IP counter.
- Source commits: `a95a0eaa215ec694a21952a1beb9665d5f5be04c`, `21e8a649d37ff44c8a130a6d104739f89ad30783`; test commits `8b7f67e6207aecd241016534e84ec4ad2cc71eb8`, `734ee0256f134cdea32a0919d3916565b64e064c`.
- Actions #1307 for current head `21e8a649...` is IN_PROGRESS; no current-head test pass claimed. PR #102 remains OPEN/unmerged, with 0 reviews and no requested reviewer. Independent human security review is still required.
- Production Owner rows/guard remain 0 and Owner/bootstrap secret names are absent. No production secret, session or account was changed.
- Evidence: `docs/gate0/evidence/run213-shared-ip-rate-limit-preservation-20261215.md`.


## Run 213 exact-head security regression — 2026-12-15T18:42:57+07:00

- PR #102 head `a2419f9e4a756958b7952c63222c367375179b15`; Actions #1308 passed. The new Admin control-login regression and Member runtime regression both pass.
- Verified the fix preserves shared IP failed-login count after successful Member/Admin/Owner login while clearing only the identifier-specific bucket.
- `npm run check` PASS; full migration history PASS on isolated local D1; `npm test` 360/360 PASS. Deploy job SKIPPED.
- PR #102 remains OPEN/unmerged with zero reviews and no requested reviewer. Independent human security review remains required; Gate 0 is still NO-GO.


## Run 213 — Owner success/IP throttle integration regression — 2026-12-15T18:45:28+07:00

- Extended existing Owner control-login isolated local-D1 integration test to seed both IP and identity counters before a valid Owner login; asserts only the identity bucket is deleted and the shared IP bucket remains at the incremented count.
- PR #102 head `fa490e444db48f7fe66a22c58045431ddabc0fa9`; Actions #1309 / run `49532366314` is running. Full isolated D1 migration step passed; source/regression test step pending. No pass claimed yet.
- No production Owner/session/rate-limit rows changed. Independent human review still absent.


## Run 213 — Owner integration test harness correction — 2026-12-15T18:45:28+07:00

- Owner success/IP-throttle local-D1 regression initially failed because its generated seed SQL wrapped two row tuples in an extra parenthesis (`2 values for 4 columns`). This was a test-fixture SQL construction error; the runtime security fix and Member regression passed in that run.
- Corrected the seed builder to use `VALUES (...), (...)` and committed `dd3afd3b559750d78e715d5bb1a9cb6f6c69985e`.
- Current Actions #1310 / run `49532743885` is queued for exact head `dd3afd3b...`; no pass claimed yet.
- No production Owner, session or auth_attempts data changed.


## Run 213 — Owner success-throttle local-D1 integration PASS — 2026-12-15T18:50:18+07:00

- Current PR #102 head `dd3afd3b559750d78e715d5bb1a9cb6f6c69985e`; Actions #1310 PASS. Owner bootstrap/control-login local-D1 integration now verifies successful Owner login clears only the identity bucket and preserves the shared IP bucket.
- `npm run check` PASS; full D1 migration history on isolated local D1 PASS; `npm test` 360/360 PASS, 0 failed. Deployment skipped.
- PR remains OPEN/unmerged with 0 reviews and no requested reviewer. Independent human security review remains a blocker; production Owner secrets/rows remain absent.


## Run 213 — deployed Worker v89 Owner-security gap — 2026-12-15T18:53:40+07:00

- Read-only GET of active Worker v89 shows `currentUser` validates session token/expiry/status but does not verify `owner_guard` singleton binding.
- Owner bootstrap in v89 inserts `owner_guard`, then updates the user role and writes audit in separate statements, not one atomic D1 batch. Control login uses IP-only throttling and performs credential verification before rate-limit admission.
- PR #102 head `dd3afd3b559750d78e715d5bb1a9cb6f6c69985e` contains the stronger singleton check, atomic bootstrap/session/audit batch, dual-scope IP+identity limiter and CSRF checks; Actions #1310 passed 360/360. PR remains open/unmerged, no review/requested reviewer; remediation is not live.
- Worker settings do not include Owner secret names; production Owner rows/guard remain 0. No secret values were read.
- Critical auth readiness remains NO-GO. Evidence: `docs/gate0/evidence/run213-active-worker-owner-security-drift-20261215.md`.


## Run 213 — Member A/B integration ownership proof — 2026-12-15T18:54:49+07:00

- Current main `src/koin-engine.js` derives all Member account/round/ledger queries from authenticated `user.id`; round detail query filters by both resource ID and `user_id`. Member body `user_id` is not used for ownership.
- `tests/koin-engine-d1.integration.test.mjs` lines 189–191 verifies Member B cannot read Member A's round (404 ROUND_NOT_FOUND); lines 193–222 verify A balance/ledger reconciliation and ledger immutability; lines 224–233 verify A Per User override while B remains Global; lines 240–261 verify B's separate provisioning/settlement/ledger reconciliation.
- Actions #1310 on PR head `dd3afd3b...` passed this test suite (360/360) on isolated local D1.
- This closes synthetic A/B round/ledger ownership coverage. Production account rows remain zero. API-level cross-user notification/profile/statistics checks remain partially unknown.
- Owner session access to Admin Koin routes remains BELUM DIKETAHUI: router selects Admin cookie for `/api/admin/*`, Owner login sets Owner cookie, while handler role allow-list includes owner. Final ZIP does not define this scope.
- Evidence: `docs/gate0/evidence/run213-member-ab-isolation-integration-audit-20261215.md`.


## Run 213 — session ownership and resource-ID tampering map — 2026-12-15T18:55:45+07:00

- Member Koin routes receive user from server session and use `user.id` for account/round/ledger. Round detail uses `WHERE id=? AND user_id=?`; notification GET/POST and profile/password updates also filter by `user.id`.
- A/B local-D1 test verifies cross-member round ID tampering returns 404 and separate ledger/account reconciliation; notification/profile cross-account dynamic tests remain unverified.
- Owner-to-Admin-Koin route semantics remain BELUM DIKETAHUI because Admin routes select `biner_admin_session` while Owner login uses `biner_owner_session`.
- Evidence: `docs/gate0/evidence/run213-member-api-ownership-source-audit-20261215.md`.


## Run 214 — managed Admin identifier enumeration — 2026-12-15T19:03:54+07:00

- Static review found a response discrepancy on PR #102: when Admin secrets were absent, an unknown managed-Admin username returned 503 before limiter admission, while a known managed account with a wrong password returned 401 after limiter admission. This disclosed managed Admin username existence and let unknown-name attempts bypass counters.
- Candidate fix on PR branch `security/owner-guard-final-mainline-20261215`: `src/index.js:449-472` removes the pre-limiter branch, enforces dual IP + identifier admission first, performs dummy PBKDF2 for unknown/inactive Admin identifiers, and returns the same generic 401 response as a known wrong-password attempt.
- Regression tests: `tests/control-login-configuration.test.mjs:58-90` assert identical response class/body and rate-limit-before-PBKDF2 ordering.
- Exact head `637773b9599be6dfc6c062b39d4c12cf37215a8f`; Actions #1311 was IN_PROGRESS at capture. PR remains unreviewed/unmerged; this candidate fix is not deployed.
- Main branch protection is disabled per GitHub branch endpoint (`protected=false`); no settings changed.
- Evidence: `docs/gate0/evidence/run214-managed-admin-enumeration-and-live-schema-20261215.md`.


## Run 214 — exact-head CI and current-main sync

- Managed Admin enumeration fix is present on PR #102; source lines 449–472 and tests 58–90.
- Pre-sync exact head passed Actions #1311: `npm run check`, full isolated local D1 migrations and `npm test` 361/361.
- Current main was merged into the PR branch only. New head `c1c9e0347032c542b4fad370dd4da0cea8e8a5f6` is 26 ahead / 0 behind main. New exact-head CI #1312 pending; no production deployment.
- Independent human review remains absent; PR #102 is open/unmerged. The candidate is not active on Worker v89.


## Run 214 — Owner security candidate current-main CI closeout

- PR #102 current-main-synced head `c1c9e0347032c542b4fad370dd4da0cea8e8a5f6` passed Actions #1312, including `npm run check` and 361/361 tests on isolated local D1.
- PR branch is 26 ahead / 0 behind main. No public/UI files are in the PR changed-file set.
- PR remains open/unmerged; review submissions 0, no reviewers requested. Independent human security review remains outstanding. Worker v89 still runs the pre-PR security path; no production deployment.

## Run 215 — production Owner guard and session isolation revalidation (2026-12-15T19:44:28+07:00)

- Production Worker v89 has secret binding names ADMIN_USERNAME/ADMIN_PASSWORD and Google credentials; Owner secret/bootstrap names OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Production owner users=0 and owner_guard=0.
- Main `currentUser()` validates session expiry and ACTIVE user status but does not enforce the singleton `owner_guard`. Main Owner bootstrap performs guard insert, role promotion and audit as separate statements, allowing partial bootstrap state. PR #102 candidate adds guard validation and atomic bootstrap/session/audit, but is OPEN, has zero reviews and is not deployed.
- Runtime unauthenticated GETs to Member Koin policy/rounds/ledger, Admin Koin overview and Owner system all returned 401. Source binds Member account/round/ledger queries to the authenticated session `user.id`; round detail includes both round ID and user ID. Admin Koin routes require Admin/Owner role; Member routes require role user.
- Cross-account A/B tests remain BELUM DIKETAHUI: there are no QA Member accounts or Koin accounts in production. Gate 0 remains NO-GO pending independent PR review and owner bootstrap/ownership proof. Detailed evidence: `docs/gate0/evidence/run215-live-audit-20261215.md`.


## Run 216 — active Owner guard and candidate security review status (2026-12-15T13:08:20.277Z / 2026-12-15T20:08:20.277+07:00)

- Active Worker v89 script currentUser validates session hash, expiry and ACTIVE status but does not check owner_guard. Production owner_guard rows=0 and Owner users=0.
- Active Worker v89 bindings contain ADMIN_USERNAME/ADMIN_PASSWORD and Google credentials plus DB; OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Values were not read.
- PR #102 exact head ed75d3fc2ba633744852531d2bf8f6d6bfe6b928 adds singleton owner_guard checks, atomic bootstrap/session/audit batch, same-origin write guard, and IP+username rate limiting before managed Admin PBKDF2.
- Candidate exact-head CI #1314 passes 361/361 and includes five Wrangler + isolated local D1 integration suites. This is candidate validation, not production enforcement.
- PR remains open/unmerged with zero review submissions and no requested reviewer. No CODEOWNERS file exists; main branch protection is disabled. Independent human security review remains outstanding.
- Cross-account A/B resource-ID tampering tests remain BELUM DIKETAHUI; production has no QA Member/Koin accounts.
- Evidence: docs/gate0/evidence/run216-live-worker-source-20261215.md.


## Run 219 — Owner readiness and candidate review status (2026-12-15T21:55:31+07:00)

- Production aggregate read: Owner users 0; `owner_guard` 0; sessions 3. No personal records were read.
- PR #102 latest head `897782de192faac3877f8615cf80b8e9602e7b3c` remains OPEN/unmerged. Review submissions 0, inline review threads 0, requested reviewers none. No independent human security review is established.
- Candidate CI #1316 passes 364/364 on isolated local D1, but production Worker v89 still runs the pre-PR security path until reviewed, merged and separately deployed through the release gate.
- Owner secret binding names remain absent from the active Worker settings; values were not read. Production Owner readiness remains NO-GO.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


## Run 219 — Owner control-login bootstrap bypass found and fixed in PR branch (2026-12-15T21:55:31+07:00)

- Reproduction source: PR #102's local Wrangler/D1 integration scenario previously expected `POST /api/owner/login` with configured secrets to create the first Owner when `users.role='owner'` and `owner_guard` were empty. This bypassed the stated Member-session + `BINER_BOOTSTRAP_KEY` first-time bootstrap route.
- Fix on PR #102 branch: `ensureOwnerControlUser()` now fails closed with 409 `OWNER_BOOTSTRAP_REQUIRED` when no singleton Owner exists. It can still adopt one existing active legacy Owner; duplicate/inactive Owner cases remain rejected. The approved Member bootstrap path remains covered by the separate local-D1 integration test.
- Regression test now expects zero Owner rows, zero guard rows and zero sessions after first-time Owner control login; source test asserts the helper contains the bootstrap-required failure and no Owner insert.
- Current PR head `1490a7173a26e735d28a3352238e9d585b4c4b46`; Actions #1318 pending at capture; no pass claim. PR review submissions 0, threads 0, reviewers none.
- Evidence: `docs/gate0/evidence/run219-owner-bootstrap-control-login-fix-20261215.md`. Production Worker v89 and D1 unchanged; Owner/guard production counts remain 0/0.


### Run 219 follow-up — configured Owner secrets do not block Member-first bootstrap (2026-12-15T21:55:31+07:00)

- The initial `OWNER_BOOTSTRAP_REQUIRED` fix exposed a deadlock: `POST /api/owner/bootstrap` still rejected when both Owner control secrets were configured.
- PR branch removed that rejection while retaining paired-secret validation, Member-session selection, 256-bit bootstrap-key validation, rate limits, singleton guard and atomic writes. The first Owner must still be claimed through Member bootstrap; subsequent control login uses the guard-bound Owner.
- Local-D1 integration now configures synthetic bootstrap + Owner login secrets, verifies Member bootstrap succeeds and configured Owner login then succeeds against the same identity. Empty-DB control login remains 409 with no Owner/guard/session rows.
- Current PR head `228ed0a3e8a33836d5377ebc9b6a30fddab69017`; Actions #1319 pending. Evidence: `docs/gate0/evidence/run219-owner-bootstrap-control-login-fix-20261215.md`.


## Run 219 — Owner bootstrap CI regression and test-fixture correction (2026-12-15T22:07:31+07:00)

- Exact-head Actions #1319 failed 3/364 tests: two FakeD1 auth tests lacked a pre-existing guard-bound Owner fixture (expected 200, received the intended 409); one portal source test still expected obsolete `OWNER_LOGIN_SEPARATE`.
- Corrected both FakeD1 tests to seed one synthetic active Owner + matching `owner_guard`; updated portal source test to require Member-first bootstrap key and `OWNER_BOOTSTRAP_REQUIRED` while rejecting the removed gate.
- Current PR head `e5d20905b4afb343ba25251f740536b5328be3a2`; exact-head CI #1320 status pending. No pass claim.
- Evidence: `docs/gate0/evidence/run219-owner-bootstrap-ci-regression-20261215.md`.


### Run 219 — exact-head Owner bootstrap regression PASS (2026-12-15T22:07:31+07:00)

- PR #102 head `e5d20905b4afb343ba25251f740536b5328be3a2`, Actions #1320 run `49572372514`: SUCCESS. Local D1 30 migrations PASS; `npm run check` PASS; `npm test` 364/364.
- The first-Owner bypass is now blocked in candidate code; Member bootstrap works with configured Owner secrets; post-bootstrap Owner login and guarded recovery pass in isolated local D1.
- This is candidate-branch evidence only. PR remains unmerged and has 0 independent human reviews/threads/requested reviewers; production Owner/guard remain 0/0.
- Evidence: `docs/gate0/evidence/run219-owner-bootstrap-ci-regression-20261215.md`.


# Run 219 final reconciliation (2026-12-15T22:07:31+07:00)

This section supersedes earlier in-run pending/429 statuses above.

- PR #102 current head `e5d20905b4afb343ba25251f740536b5328be3a2`; Actions #1320 `49572372514` SUCCESS: 30 local migrations PASS, source pack PASS, `npm run check` PASS, `npm test` 364/364, 0 failed/skipped; production deploy SKIPPED. PR OPEN/unmerged; review submissions 0.
- Public route status now verified: 12 HTML routes HTTP 200; `/robots.txt` 200; `/manifest.webmanifest` 200; `/favicon.svg` 301 → `/brand/biner-favicon.webp` 200; `/sitemap.xml` 404. Public baseline remains PARTIAL for complete 40-route/asset revalidation and historical same-viewport pixel-diff/MOU acceptance.
- Live API: `/api/health` 200, KOIN_PREVIEW, realExecution=false, adminWinrate NOT_CONFIGURED; `/api/config` 200, rounds disabled, topUp disabled, stake 100–100,000 and total multiplier 1.85–1.95 (both differ from ZIP); `/api/market` 200, Kraken PAXG/BTC/ETH/BNB/SOL/XRP/USDT, exact XAU/USD/EUR/USD and 30m absent.
- Production D1 remains 28 migrations through 0028; Owner/guard 0/0; Koin accounts/ledger/policy versions/audit/batches/rounds 0; legacy wallets 18; SELECT-only `rows_written=0`, `changed_db=false`. Time Travel bookmark exists; local restore workflow undispatched.
- Production Worker remains v89 at 100% traffic; no production deployment, public source change, D1 mutation, provisioning or secrets change.
- Owner bootstrap bypass fix is candidate-only on PR #102 and CI-passed; independent human security review and merge/release are outstanding.

**Final Gate 0 decision: NO-GO.** Critical database/outcome/market/Owner/review/restore and public-baseline items remain unresolved. Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md` and the Run 219 Owner/market/recovery evidence files.

## Run 220 — Owner bootstrap candidate and review status (2026-12-15T22:28:56+07:00)

- PR #102 head `e5d20905b4afb343ba25251f740536b5328be3a2`, base main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; OPEN/unmerged, no review submissions and no requested reviewers.
- Exact-head Actions #1320 / run `49572372514` passed source packing, 30 local D1 migrations, `npm run check`, and `npm test` 364/364; production deploy skipped.
- Source inspection confirms exact owner_guard + singleton enforcement, Member-session + bootstrap-key first initialization, and atomic guard/role/session/audit batch. Integration tests cover bootstrap rollback, duplicate Owner conflict, Owner login/recovery, cross-origin/same-site/missing-Origin CSRF and concurrent dual-key rate limiting.
- This is candidate-only code. Independent human security review, merge and separately authorized production release remain outstanding. Production Owner/guard rows are still 0/0.
- Evidence: `docs/gate0/evidence/run220-live-identity-d1-owner-review-20261215-2228wib.md`.


## Run 221 - Owner candidate review status (2026-12-15T23:31:45+07:00)

- PR #102 head `e5d20905b4afb343ba25251f740536b5328be3a2` remains OPEN/unmerged; exact-head Actions #1320 passed 364/364, but deploy was skipped.
- Fresh GitHub review and thread reads returned zero review submissions and zero inline review threads; requested reviewers is empty. Independent human security review is still outstanding.
- Production aggregate read confirms Owner users 0 and owner_guard rows 0; sessions count 3. No personal records or secrets were read.
- Candidate security code is not active in production. Gate 0 remains NO-GO. Evidence: `docs/gate0/evidence/run221-readonly-source-schema-review-20261215-2331wib.md`.


## Run 223 — production Owner readiness and PR #102 review status (2026-12-16T01:31:53+07:00)

- Worker settings expose secret names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner bootstrap/control names are absent. Secret values were not read.
- D1 role counts: one admin, three users; `owner_guard=0`; no Owner role in the returned grouping.
- PR #102 remains OPEN/unmerged at head `e5d20905b4afb343ba25251f740536b5328be3a2`. Exact-head CI passed, but review submissions and inline review threads are both zero and no reviewers are requested.
- Independent human security review remains a critical release prerequisite. No production Owner provisioning or secret change occurred.
- Evidence: `docs/gate0/evidence/run223-authority-source-d1-ci-reconciliation-20261216-0131wib.md`.


## Run 224 — active Owner readiness and PR #102 review state (2026-12-16T02:24:53.222+07:00)

- Active Worker v89 secret-name inventory: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent; secret values were not read.
- Production D1: Owner guard 0; no Owner user in the previously verified role aggregate; no Koin account or ledger rows.
- PR #102 head `e5d20905b4afb343ba25251f740536b5328be3a2` remains OPEN/unmerged; exact-head CI #1320 passes 364/364, but review submissions=0, inline threads=0, requested reviewers=none.
- Candidate includes Owner singleton enforcement and Member-first bootstrap; it is not active in Worker v89. Independent human security review and production secret/account readiness remain unresolved.
- No Owner provisioning, secret mutation, session mutation or deployment occurred.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.


### Run 224 follow-up — pre-rate-limit managed-account lookup

- Targeted source review of PR #102 found an indexed managed-Admin account lookup before the atomic IP + username limiter. PBKDF2 was already after admission, but the database read still occurred before throttling.
- Candidate-only PR #102 fix moves both managed identifier derivation and indexed account lookup after successful dual-key admission. New regression asserts blocked requests return 429 before account lookup and PBKDF2; existing cases assert limiter-before-lookup/password verification.
- Source commit `e2e9ea197b6648727c6cefc903ca3cec7c12320d`; test commit `89960878e6005be5d49d873b7c9e4786f0fbe74a`. Exact-head CI run `49627742470` was still in progress at capture; no pass claimed.
- Fresh `owner_guard` schema has singleton primary key and user FK but no table trigger enforcing role=owner; the candidate session query/bootstrap logic provides the role/singleton checks. Production guard rows remain zero.
- Independent human review remains outstanding. No production auth/session/Owner/secret change.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.


### Run 224 follow-up — deployed first-Owner bootstrap deadlock

- Active Worker v89 bundle confirms current main `src/index.js`: `currentUser` at line 82 does not enforce `owner_guard`; route selection at line 593 uses `biner_owner_session` for every `/api/owner/*` request; bootstrap handler at line 651 therefore cannot be reached by the first Member session.
- Bootstrap handler writes guard, user role and audit as separate statements; no atomic batch/session rotation. Active Worker binding list lacks `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, and `OWNER_PASSWORD`; Owner/guard rows remain zero.
- This is a live first-Owner readiness blocker. PR #102 candidate changes route cookie selection, guard enforcement, bootstrap atomicity and key validation, but remains unmerged and has no independent human review.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.



## Run 225 — PR #102 security review revalidation (2026-12-16T03:23:54+07:00)

- PR #102 exact head `89960878e6005be5d49d873b7c9e4786f0fbe74a`; OPEN/UNMERGED; exact-head Actions #1321 PASS, 365/365 tests. Deployment skipped.
- GitHub review submissions 0, inline review threads 0, requested reviewers none. Independent human security review remains NOT VERIFIED.
- Static source review confirms Owner sessions require matching `owner_guard` plus exactly one Owner row; first bootstrap requires a Member session and 256-bit-format bootstrap key, and its guard/role/session/audit/member-session-revocation operations run in one D1 batch.
- Regression coverage includes rollback on audit failure, second bootstrap rejection, recovery, A/B ownership, cross-origin and missing-origin rejection, and dual IP/username rate limiting.
- Koin router checks Admin/Owner role for `/api/admin/koin/*` and `user` role for `/api/koin/*`; Member resource queries bind authenticated `user.id`.
- Live Worker has no Owner/bootstrap secret bindings; production has 0 Owner users and 0 `owner_guard` rows. Owner bootstrap is therefore not ready in production.
- Evidence: [Run 225](docs/gate0/evidence/run225-live-worker-owner-d1-pr102-20261216-0323wib.md). Gate 0 remains NO-GO.


## Run 226 — independent Owner/API source review

- PR #102 candidate enforces Owner singleton guard and role checks; bootstrap performs guard, role, session, audit and Member-session revocation in one D1 batch. CSRF checks Origin and Fetch Metadata on unsafe methods.
- Member resource queries bind authenticated `user.id`; tests cover profile/notification and round-detail A/B ownership, but Koin account/ledger/statistics A/B integration coverage remains incomplete.
- Owner/Admin Koin access contract remains ambiguous: handler allows Owner, outer route selects Admin cookie for `/api/admin/koin/*`; Owner cookie alone is denied (fail-closed).
- Found non-atomic Owner audit operations for Admin create/disable and system pause/resume. Added synthetic local-D1 trigger regressions and changed these mutations to use a D1 batch with `auditStatement` in PR #102. Current head `13e51d06f302368af72b876e4f7003a24568c83a`; CI #1323 pending at report time.
- Production Worker v89 lacks Owner secrets, Owner guard code and bootstrap readiness; production Owner users/guard rows are zero. PR remains open/unreviewed.
- Evidence: [Run 226](../gate0/evidence/run226-owner-api-d1-public-20261216-0430wib.md).


### Run 226 follow-up — Owner audit regression test correction

- The first exact-head CI for the atomic Owner mutation change confirmed `npm run check` and local D1 migrations pass, but 2 tests failed: one stale static assertion and one integration test stopped at the last-active-Admin guard (409) before exercising audit rollback.
- Updated the static contract assertion and created a second QA Admin in the local-D1 scenario so the synthetic `ADMIN_DISABLED` audit failure reaches the transaction boundary.
- PR #102 head is now `4bdff9aa1bbb4013528ec04f95b54a4f88d4ea2f`; run #1324 is in progress. Atomic audit fix remains candidate-only until CI passes and independent review is obtained.


### Run 226 final — Owner audit atomicity regression PASS

- PR #102 head `4bdff9aa1bbb4013528ec04f95b54a4f88d4ea2f` includes atomic D1 batches for Owner Admin create, Admin disable, and system pause/resume with audit insertion in the same transaction.
- Synthetic local-D1 triggers aborting `ADMIN_CREATED`, `ADMIN_DISABLED`, and `SYSTEM_PAUSED` audit inserts now prove that the associated mutation rolls back. Exact-head CI #1324 PASS: `npm run check`, 30 local migrations, and 365/365 tests (0 failed, 0 skipped).
- PR remains candidate-only and has no independent human review. Production Worker v89 has no Owner secret bindings or Owner guard rows.


### Run 226 — Koin ownership source proof

- Current main `src/koin-engine.js` lines 293–327 binds account totals, round counts, round list, round detail and ledger reads to the authenticated `user.id`; round detail binds both `id=?` and `user_id=?`.
- `GET /api/koin/account` contains the statistics summary; no separate stats endpoint is present.
- Existing explicit A/B runtime coverage remains partial: profile, notifications and round detail are tested; Koin account/ledger/statistics A/B assertions are not yet present. Add those after Gate 0 route/schema acceptance is complete.


### Run 226 final — latest candidate CI

- PR #102 head `e3157712...` CI #1325 PASS: `npm run check`, 30 local migrations, 367 tests (364 pass, 0 fail, 0 skipped, 3 TODO). Atomic Owner audit rollback tests pass.
- No independent review is recorded; PR remains OPEN/UNMERGED and production Worker v89 remains pre-PR.


### Run 226 — Member Koin A/B query regression added

- PR #102 commit `d2ec591909e0484821224f68d9b000669ea9213d` adds a synthetic A/B test for `GET /api/koin/account`, `/api/koin/rounds` and `/api/koin/ledger`. It sends a foreign `user_id` query parameter while the server session is Member A/B and asserts every account/statistics/round/ledger SQL query binds only the authenticated user ID.
- Existing tests cover round detail owner binding and real Worker/D1 profile/notification A/B isolation. The new test uses a mocked D1 query recorder; full seeded-D1 A/B Koin integration remains pending.
- Exact-head CI for `d2ec5919...` pending.


### Run 227 — Owner guard and Member A/B integration coverage

- Candidate source rechecked: `src/index.js` line 82 binds session identity to `sessions.user_id` and accepts an Owner only when the singleton `owner_guard` row matches and exactly one Owner exists; line 588 begins unsafe-method origin/Fetch Metadata enforcement.
- Owner bootstrap uses a Member session when no Owner cookie is present, validates a 256-bit key, rate-limits by IP and user, and batches guard claim, role change, Owner session, mandatory audit and Member-session revocation.
- Added a real Wrangler Worker/local-D1 A/B integration test for Koin account balances, embedded statistics, round list/detail and ledger ownership. Foreign query `user_id` values are supplied and foreign round IDs must return 404. Test code syntax parses successfully; exact-head CI has not run yet.
- Production still has no Owner row/guard row and deployed Worker lacks the Owner bootstrap secret names. No provisioning or secrets were changed.
- Outer route dispatch uses the Admin cookie/role for `/api/admin/*` and Owner cookie/role for `/api/owner/*`; whether Owner should access Admin Winrate routes is not specified by the active ZIP and remains BELUM DIKETAHUI.
- Evidence: [Run 227](evidence/run227-koin-ab-d1-worker-contract-20261216-0500wib.md).


### Run 227 follow-up — deployed Owner enforcement is not equivalent to candidate PR

- Production bundle inspection confirms `owner_guard` is referenced, but the deployed `currentUser` query checks only session hash, expiry and active user status; it does not enforce guard ownership or a single Owner identity.
- Production bootstrap uses separate guard INSERT, guard SELECT, role UPDATE and audit INSERT calls. A failure between these calls can leave a partially initialized Owner state; it is not the atomic D1 batch in PR #102.
- Production bootstrap rejects when both `OWNER_USERNAME` and `OWNER_PASSWORD` are configured, requires `BINER_BOOTSTRAP_KEY`, and returns no dedicated Owner session cookie. All three Owner secret names are absent from deployed secret metadata.
- Deployed bundle has no `Sec-Fetch-Site` check. Candidate PR #102 includes guard-bound `currentUser`, same-origin/Fetch Metadata checks, dual-scope rate limiting and atomic bootstrap/session/audit operations.
- PR #102 exact-head CI #1328 passed the real Wrangler/local-D1 Owner bootstrap + A/B Koin isolation test, but its deployment job was SKIPPED. Production still has zero Owner rows and zero guard rows.
- This is a confirmed production-vs-candidate gap. No production mutation was performed. Evidence: [Run 227](evidence/run227-koin-ab-d1-worker-contract-20261216-0500wib.md).

## Run 228 — current production Owner population and guard check

- Fresh production D1 aggregate query: ACTIVE roles = Admin 1, Member 3, Owner 0; `owner_guard=0`. No PII values were selected.
- Active Worker remains v89 at 100% traffic. Version bindings include the existing D1 `DB`, Admin username/password secret names, and Google OAuth secret names; no Owner-specific bootstrap secret binding is present in the version metadata.
- Current source/deployed bundle mismatch with candidate PR #102 remains: deployed Worker has no proven Owner guard enforcement in session resolution and no `Sec-Fetch-Site` Fetch Metadata check. The candidate's local-D1 bootstrap regression tests do not prove production behavior.
- PR #102 review list is empty; no independent security review recorded. Owner/Admin route authorization and Owner session cookie contract remain NO-GO.
- D1 queries were SELECT-only; `rowsWritten=0`; `changed_db=false`.

 
## Run 231 — deployed Owner/session/CSRF state versus candidate PR #102 (2026-12-16T06:27:18+07:00)

- Active Worker v89 bundle SHA for `index.js`: `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`. `currentUser` checks token hash, expiry and ACTIVE status but not `owner_guard` or single-Owner consistency.
- Deployed bundle has no Origin validation or `Sec-Fetch-Site` Fetch Metadata check. Owner bootstrap is routed using `biner_owner_session`, requires an Owner cookie before it can bootstrap, and executes guard/role/audit steps separately. Owner bootstrap secret names are absent; Owner count and guard count are both zero.
- Candidate PR #102 exact head `14c772aa33959a35041bf8ea3dbd751465d10284` adds guard-bound Owner session validation, same-origin/Fetch Metadata checks, Member-session bootstrap, and atomic D1 batch for Owner role/session/audit. Exact-head CI #1328 passed local Wrangler/D1 Owner bootstrap and A/B ownership tests; deploy was SKIPPED and review list is empty.
- Admin Koin route checks permit roles Admin/Owner internally, but outer path dispatch uses the Admin cookie for `/api/admin/*` and Owner cookie for `/api/owner/*`; whether Owner must access the Admin Winrate UI remains BELUM DIKETAHUI from the active ZIP.
- No production session, user, role, secret, Worker or D1 mutation. Evidence: [Run 231](evidence/run231-live-worker-d1-api-owner-contract-20261216-0627wib.md).


## Run 232 — Owner candidate status refresh (2026-12-16T07:33:24+07:00)

PR #102 head `14c772aa33959a35041bf8ea3dbd751465d10284` passed Actions #1328: 368 tests, 365 pass, 0 fail, 3 TODO; local D1 Owner bootstrap integration passed; deploy skipped. The candidate binds Owner sessions to owner_guard and batches bootstrap promotion/session/audit/rotation. It remains open/unmerged with zero submitted reviews. Production has 0 Owner rows and 0 owner_guard rows. This is candidate evidence only; independent security review and production readiness remain unresolved.


## Run 233 — production Owner readiness and candidate status (2026-12-16T08:28:58+07:00)

- Fresh production aggregate: ACTIVE roles Admin 1, Member 3, Owner 0; `owner_guard=0`.
- Worker secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. `OWNER_USERNAME`, `OWNER_PASSWORD` and `BINER_BOOTSTRAP_KEY` are absent; values were not read.
- Current main `currentUser()` binds session hash, expiry and ACTIVE user status but does not bind Owner sessions to the singleton `owner_guard`. PR #102 candidate adds guard-bound Owner session validation, CSRF/Fetch Metadata enforcement and atomic Member-first bootstrap/session/audit.
- PR #102 exact head `14c772aa33959a35041bf8ea3dbd751465d10284` passed CI #1328 (365 pass, 0 fail, 3 TODO), but remains unmerged with no submitted review; production Worker v89 is unchanged. Owner bootstrap cannot be considered production-ready without the required secret bindings and independent security review.
- No PII selected; no user, role, session, secret or Worker mutation.
- Evidence: [Run 233](evidence/run233-current-source-worker-d1-ci-20261216-0828wib.md).


## Run 235 addendum — Owner bootstrap secret readiness

A fresh Cloudflare API GET of Worker `biner` settings returned only these secret binding names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. The D1 binding is `DB`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding exists on the deployed Worker. Values were not read.

Production D1 aggregate remains Owner 0 / owner_guard 0. Current main still routes first-time Owner bootstrap through the Owner session and rejects bootstrap when both Owner login secrets are configured; the deployed Worker therefore has no proven safe first-time bootstrap path. PR #102 is a non-production candidate only; its independent review list and review threads are empty. No production secret or account change was made.


## Run 235 addendum — concurrent bootstrap and credential readiness

- PR #102 exact head `1f0eef5e2f6b0c7391a47c239080cb31a1c7654d` passes Actions #1352: 366 passed, 0 failed, 3 TODO. Its new Wrangler/local-D1 regression sends four simultaneous Member bootstrap requests and confirms exactly one Owner/guard/audit/session; all three losing Member sessions remain valid. Deploy SKIPPED.
- Independent review API and review-thread API still return empty arrays. Candidate remains unmerged.
- Candidate bootstrap currently rejects only a partial `OWNER_USERNAME` / `OWNER_PASSWORD` pair. If both are absent, bootstrap can proceed; the Owner control-login path then returns not-configured. Production settings have neither Owner credential secret name nor `BINER_BOOTSTRAP_KEY`. The active ZIP does not define whether credentials must be provisioned before bootstrap, so that precondition is **BELUM DIKETAHUI** and remains a release blocker.
- Production has Owner 0 / owner_guard 0. No secrets, users, sessions, Worker or D1 records were changed.


## Run 236 — Owner bootstrap recovery guard

- Reopened the active package and verified its 64-file manifest. The package asks Gate 0 to audit credential issuance/reset and record secret names only; it does not prescribe literal Owner secret names. No real credentials were placed in this report.
- Rechecked deployed Worker \`biner\` settings by read-only GET. Binding names include \`DB\`, \`ADMIN_USERNAME\`, \`ADMIN_PASSWORD\`, \`GOOGLE_CLIENT_ID\`, and \`GOOGLE_CLIENT_SECRET\`; Owner login/bootstrap secret names are absent. No values were read.
- Production D1 SELECT confirms Owner 0, \`owner_guard\` 0, Koin account/ledger/round counts 0; latest applied migration 0028; rows_written=0.
- PR #102 candidate static review found a recovery gap: both Owner credential variables could be absent during bootstrap, although \`controlLogin()\` returns 503 without them. The previous flow could consume the Member session and issue only a four-hour Owner session, leaving no supported re-login path after expiry.
- Added an isolated Wrangler/local-D1 regression requiring bootstrap to return 503 \`OWNER_CREDENTIAL_CONFIGURATION_REQUIRED\` when Owner control credentials are absent, with no Owner/guard mutation and the Member session preserved.
- Added the corresponding fail-closed guard to PR #102 \`src/index.js\`. Candidate commits: test \`9740ae9b61bf040552a1757629363156d0bb39b7\`; source \`850abb250ff2027d7bb5ce96ddd76778e28143a0\`.
- Exact-head CI #1365 was still running at evidence capture. Independent review APIs remain empty; candidate is not merged/deployed.
- No production secret, user, session, Worker, D1, balance, ledger or round was changed.

The credential prerequisite is an implementation-safety condition derived from the current Owner login path; it is not claimed as a separately specified product rule in the active ZIP.

## Run 237 — Owner recovery guard exact-head closeout

- PR #102 exact head 850abb250ff2027d7bb5ce96ddd76778e28143a0 is OPEN and unmerged. Actions #1365 / run 49719464329 completed SUCCESS: full local D1 migration history, source packing, npm run check and npm test passed; 367 passed, 0 failed, 3 TODO; production deploy SKIPPED.
- Candidate source blob 43afcac0194c684eea5c6c0cf696eb22aec265c8: currentUser requires the singleton owner_guard row to point to the Owner and exactly one Owner identity to exist (lines 82–99); unsafe mutations reject mismatched Origin/Fetch Metadata and missing cookie context (lines 589–600); bootstrap requires both Owner login credentials and a valid 256-bit key (lines 823–846), then batches guard claim, role promotion, Owner session, mandatory audit and Member-session revocation (lines 874–905).
- Isolated Wrangler/local-D1 regression covers missing Owner credentials, atomic rollback on audit failure, concurrent four-Member bootstrap (exactly one Owner), Member A/B profile/notification/Koin account/round/ledger isolation, and foreign round/notification IDs. Exact-head CI passes.
- Review API and review-thread API return empty arrays; requested reviewers are absent. This static inspection is not an independent human security approval. PR remains unmerged/undeployed.
- Production Worker v89 remains unchanged. Current Worker settings contain no Owner/bootstrap secret binding names; values were not read. Production Owner and owner_guard counts remain 0. No production role/session/secret changes.
- D1 checks were SELECT-only; rows_written=0; changed_db=false. Evidence: [Run 237](evidence/run237-production-koin-trigger-owner-ci-20261216-1223wib.md).


## Run 239 — Owner readiness and candidate review refresh — 2026-12-16T14:25:01+07:00

- Production read-only counts: active Owner=0; `owner_guard`=0. The GLOBAL policy-control singleton exists; it is unpaused. Koin account/round/policy rows remain empty.
- Main source role gates: `requireUser` supplies the session user before `handleKoinRequest`; Admin Koin routes accept `admin` or `owner`; Member Koin routes accept only `user`. Deployed Worker v89 source-to-commit mapping remains **BELUM DIKETAHUI**.
- Owner remediation PR #102 remains OPEN/unmerged at `850abb250ff2027d7bb5ce96ddd76778e28143a0`; exact-head CI #1365 passed, but review submissions=0 and requested reviewers=0. This is candidate evidence only, not production Owner readiness.
- GLOBAL pause race remediation PR #103 remains OPEN/DRAFT/unmerged at `15400886ce14569811c31be8c398e7023e9f21c5`; CI #1348 passed, reviews=0. Production source still reads pause separately from round INSERT.
- No Owner provisioning, secret access/change, account/session mutation or production write occurred. See [Run 239 evidence](evidence/run239-outcome-contract-reconciliation-20261216-1425wib.md).


## Run 242 - Owner bootstrap and credential readiness recheck (2026-12-16T17:27:20+07:00)

- Reopened the exact authoritative ZIP: SHA-256 matches, CRC PASS, MANIFEST 64/64. No archived instruction was used.
- Production Worker biner is active on version 89 (dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b), deployment f5623454-2c7c-451e-a0c2-fb59e28edff1 at 100% traffic. Current settings expose secret binding names ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET only. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; no values were read.
- Production D1 SELECT-only checks show active Owner=0 and owner_guard=0. owner_guard is a singleton table with owner_user_id FK to users. No Koin accounts, ledger, policy versions, batches, rounds or policy audit rows exist. Latest applied migration is 0028. Every query reports rowsWritten=0; changed_db=false.
- Main src/index.js blob 10ba2752bc426e1678fba64361c849df13e9471e does not enforce owner_guard in currentUser (lines 82-99); first-time bootstrap lines 654-662 executes guard insert, role promotion and audit as separate statements. Production Worker v89 source-to-commit mapping is BELUM DIKETAHUI, so this main-source observation is not attributed to the deployed binary.
- PR #102 candidate head 850abb250ff2027d7bb5ce96ddd76778e28143a0 remains OPEN/unmerged. Candidate src/index.js blob 43afcac0194c684eea5c6c0cf696eb22aec265c8 enforces owner_guard singleton checks (lines 82-99), requires both Owner recovery credentials plus a valid 256-bit bootstrap key (lines 823-846), and batches guard claim, role promotion, Owner session, audit and Member-session revocation (lines 874-905).
- Candidate Wrangler/local-D1 test blob ef6b0fe73b00f9aca2a1ccb75bdd38a53d0f0f78 includes rollback-on-audit-failure, A/B isolation, foreign round-ID rejection, rogue Owner-session rejection, missing-credential fail-closed, and four-way concurrent bootstrap assertions. These are isolated test assertions, not production proof.
- Exact-head Actions #1365 / run 49719464329: source pack, full isolated local-D1 migration history and npm run check PASS; npm test 370 total / 367 pass / 0 fail / 0 skipped / 3 TODO. Validation SUCCESS; deploy SKIPPED. TODOs remain BATCH_QUOTA, payout factor range and stake-bound reconciliation.
- PR #102 review submissions=0, requested reviewers=0, review threads=0. Independent human security review is not evidenced.
- Decision: production Owner readiness NO-GO. Missing secret binding names, zero Owner/guard records, unreviewed/unmerged/undeployed candidate and unknown Worker source provenance prevent closure.
- No public/auth code, Worker, D1, balances, ledger, rounds, settlements, users, sessions or secret values were changed. See [Run 242 evidence](evidence/run242-owner-bootstrap-pr102-readiness-20261216-1727wib.md).


## Run 243 — deployed Owner guard and credential binding recheck (2026-12-16T18:22:10+07:00)

- Cloudflare Worker v89 source provenance is now proven by exact source-map comparison: all nine deployed `sourcesContent` files match commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. Active Worker v89 was deployed from this source snapshot; current main is 20 commits ahead.
- The deployed `src/index.js` source matches blob `10ba2752bc426e1678fba64361c849df13e9471e`. Its `currentUser()` query does not check `owner_guard`; `POST /api/owner/bootstrap` inserts the guard, promotes the role, and writes audit as separate statements. This is confirmed in the active v89 source map.
- Cloudflare settings and secret list show ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET only. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Secret values were not read or changed.
- Current main workflow/repository search does not document an Owner secret issuance/reset path; `OWNER_USERNAME`, `BINER_BOOTSTRAP_KEY` and `wrangler secret put` searches returned no main-branch results. Approved credential recovery/provisioning procedure remains **BELUM DIKETAHUI**.
- Production D1 SELECT: admin=1, user=3, owner=0; owner_guard=0. Koin accounts/ledger/policies/batches/rounds/audit/admin operations=0. rows_written=0; changed_db=false.
- PR #102 candidate head `850abb250ff2027d7bb5ce96ddd76778e28143a0` adds owner_guard enforcement and fail-closed credential/key checks, but remains OPEN/unmerged with 0 reviews and 0 requested reviewers. It is not deployed.
- Decision: Owner readiness remains **NO-GO**. Evidence: [Run 243](evidence/run243-worker-provenance-owner-secret-readiness-20261216-1822wib.md).


## Run 244 — Owner credential issuance/reset audit (2026-12-16T19:34:11.183+07:00)

- Fresh Cloudflare Worker secret inventory contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent; no values were read.
- Current main `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e` uses Owner username/password secrets for control login (lines 346-352) and a separate bootstrap key (lines 652-661). With Owner login secrets absent, control login returns 503; the deployed bootstrap path remains non-atomic.
- Candidate PR #102 head `850abb250ff2027d7bb5ce96ddd76778e28143a0` requires both Owner login secrets and a 32-byte/64-hex bootstrap key before first-time bootstrap (candidate blob `43afcac0194c684eea5c6c0cf696eb22aec265c8`, lines 821-845). It remains OPEN/unmerged with zero review submissions and zero requested reviewers.
- Active ZIP requires credential issuance/reset audit (WBS 0.6; Gate 0 checklist §8) and forbids recording secret values (change-control §1). The ZIP does not prescribe literal secret names or an approved operator/reset runbook.
- Cloudflare supports secret add/update/delete; its API lists names and omits values on individual GET. `wrangler secret put` deploys immediately; versioned secret put stages a Worker version. These are provider controls, not a project-approved BINER procedure.
- Candidate source has no Owner password-reset/rotation endpoint. `/api/profile/password` is Member-session scoped and changes the normal `password_hash`; Owner login uses Cloudflare secrets. Owner logout deletes only the current token; Owner sessions last four hours. Secret rotation does not revoke other existing Owner sessions in the inspected code.
- Fresh D1 SELECT-only snapshot: Owner=0, owner_guard=0, admin=1, user=3; latest migration 0028. `rowsWritten=0`; `changed_db=false`.
- Decision: **Owner credential issuance/reset = BELUM DIKETAHUI; Owner readiness NO-GO.** Evidence: [Run 244](evidence/run244-owner-credential-issuance-reset-audit-20261216-1932wib.md).

## Run 245 — Owner-wide session revocation candidate (2026-12-16T20:43:06+07:00)

- Added candidate-only `POST /api/owner/sessions/revoke-all` on PR #102 head `9972adc2a19ca65df00bba979515e0d1f8a45421`.
- The route derives Owner identity from the authenticated server-side Owner session, requires role `owner`, verifies the exact `owner_guard` singleton, and requires an audit reason. It deletes all sessions for that Owner and writes `OWNER_SESSIONS_REVOKED` in one D1 batch; the audit INSERT uses `WHERE changes() > 0` to avoid a false audit on a concurrent no-op. The response clears the Owner cookie and requires reauthentication.
- Added a Wrangler/local-D1 regression covering invalid reason, injected audit failure rollback, all three previously issued Owner sessions revoked, audit count exactly one, old tokens rejected, Member B unaffected, and successful fresh Owner reauthentication. Added a source contract assertion.
- Exact-head Actions #1397 / run `49809886205`: PASS; full 30-migration isolated local D1 PASS; `npm run check` PASS; `npm test` 371 total / 368 pass / 0 fail / 0 skipped / 3 TODO. Deployment not run.
- Production recheck: Owner=0, owner_guard=0, active Owner sessions=0; only four existing secret names remain and Owner/bootstrap secret bindings are absent. Production D1 remains at migration 0028; `rows_written=0`, `changed_db=false`.
- PR #102 remains OPEN/unmerged, 63 commits ahead/0 behind main, review submissions=0, requested reviewers=0. The candidate route is not live.
- Credential issuance/reset runbook remains **BELUM DIKETAHUI**. Owner readiness remains **NO-GO** until candidate review/release, production credential readiness and all other Gate 0 evidence are complete.
- Evidence: [Run 245](evidence/run245-owner-session-revocation-qa-20261216-2043wib.md).
- Production public/auth pages, Worker, D1, balances, ledger, rounds, settlements, users, sessions, and secrets were not changed.

## Run 246 — Owner secret workflow and deploy guard (2026-12-16T20:51:04+07:00)

- Rechecked main `wrangler.jsonc`: no `secrets.required`; main deploy workflow only uses the Cloudflare deployment token and does not issue/reset Owner credentials.
- Candidate PR #102 adds `secrets.required` for `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`. This makes future Wrangler deploy/version-upload validation fail closed when any candidate Owner binding is absent; no secret value is added.
- Exact-head Actions #1400 / run `49811421294` SUCCESS on `8106ff1c29ef7631e49860c1ae5c98bd52aae7b3`: 30 migrations on isolated local D1 PASS; `npm run check` PASS; `npm test` 372 total / 369 pass / 0 fail / 0 skipped / 3 TODO. New required-secret assertion subtest 82 PASS; Owner-wide revocation assertion subtest 81 PASS; local-D1 Owner bootstrap/recovery subtest 174 PASS; missing-Owner-credentials fail-closed subtest 179 PASS. Deploy job SKIPPED.
- Cloudflare official documentation (last updated 2026-11-30) confirms local missing required secrets warn, while `wrangler deploy` and `wrangler versions upload` fail if required bindings are absent. `wrangler secret put` deploys immediately; `wrangler versions secret bulk` stages secret changes in a new version, later promoted with `wrangler versions deploy`. This is provider capability, not project authorization.
- Production secret names remain only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; Owner/bootstrap bindings absent. No values were read.
- The active ZIP does not prescribe literal secret names, operator identity/approval, key custody/distribution, reset authority, rollback, or the exact rotation sequence. Project-approved issuance/reset runbook remains **BELUM DIKETAHUI**.
- Manual Owner-wide revocation from Run 245 is candidate-only; secret rotation itself does not automatically invalidate old sessions until the revoke-all operation is executed. This dependency must be part of any approved rotation runbook.
- PR #102 remains OPEN/unmerged, no independent review, and not deployed. Production Owner readiness remains **NO-GO**.
- Evidence: [Run 246](evidence/run246-owner-secret-workflow-audit-20261216-2049wib.md).


## Run 247 — Owner secret rotation and session isolation

- Candidate PR #102 head: `14cb796c967d5dd15a229dd51a2c5f69595a84d2`; OPEN, unmerged; review submissions=0 and review threads=0.
- Production Cloudflare secret metadata contains `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner secret names are absent. Values were not read.
- Production D1 read-only aggregate: Owner users=0, owner_guard=0, Owner sessions=0. First-time Owner bootstrap has not occurred.
- Candidate source uses `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. No Owner password-reset endpoint exists; secret issuance/rotation is an external Cloudflare Worker operation.
- `POST /api/owner/sessions/revoke-all` requires an authenticated Owner session and singleton guard. It revokes all Owner sessions and records one audit event atomically; it cannot be used before initial Owner bootstrap.
- Added local Wrangler/D1 integration test simulating old/new Owner username, password and bootstrap key, explicit revocation of all Owner sessions, rejection of old credentials/key, successful new login, and preservation of Member B session. Candidate commits: `2d6d8d3a9a57c0f0d6003f986d3497b68e101222`, `52d570c54e9b2cc5af5f626197fadfaf0a6df1e4`.
- Exact-head CI #1409 was still running when recorded; test acceptance remains pending until final conclusion is verified.
- Credential custodian, issuance authority, reset authority, recovery contact, distribution method and approved rotation runbook: **BELUM DIKETAHUI** from the active ZIP and repository.
- No production credentials, sessions or user rows changed. Gate 0 remains NO-GO.
- Evidence: [Run 247](evidence/run247-owner-secret-rotation-review-20261216-2136wib.md).

## Run 248 — Owner singleton and credential readiness refresh (2026-12-16T22:36:10+07:00)

- Current main f7a23ff8dc5549f6980c213ff5fb69225a1ca797: currentUser() still accepts any active Owner session without checking owner_guard; /api/owner/bootstrap inserts owner_guard, promotes role and writes audit as separate operations.
- Candidate PR #102 head ee168075587340bc12177e4d2d1bf82cc1a986b1 contains owner_guard enforcement, atomic bootstrap/session/audit changes, and Owner-wide session revocation. It remains OPEN/unmerged with zero review submissions and no requested reviewers; exact-head CI #1413 was still running.
- Production Owner count 0 and owner_guard count 0. Active user roles: 1 Admin and 3 Members; all 3 Members are unverified.
- Production Worker secret names include ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET only. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; values were not read.
- The project-approved Owner credential issuance, bootstrap-key custody/distribution, reset authority and recovery runbook remain BELUM DIKETAHUI. No production secrets, users, sessions or roles were changed.

## Run 248 Owner candidate CI closeout (2026-12-16T22:40:17+07:00)

- PR #102 exact head ee168075587340bc12177e4d2d1bf82cc1a986b1 passed Actions #1413: npm run check PASS; npm test 377 pass / 0 fail / 0 skipped / 3 TODO; full isolated local D1 migration history PASS.
- Owner session/secret-preflight candidate regressions pass, including missing Cloudflare API token fail-closed test 380. Deployment was SKIPPED.
- PR #102 remains OPEN/unmerged with zero review submissions and zero requested reviewers. Candidate CI is not an independent human security review and is not production acceptance.
- Production Owner=0, owner_guard=0, Owner/bootstrap secret names absent. No production secrets, sessions, users, roles or Worker changes.

## Run 249 — session ownership and Owner singleton recheck (2026-12-16T23:25:40+07:00)

- Current `src/index.js:82-94` resolves the account from the hashed server session cookie; Koin dispatch occurs after `requireUser` at lines 593–596.
- Member Koin account/round/history/detail/ledger queries bind `user.id`; round detail also filters by both round ID and user ID. This is source evidence of server-session ownership for the audited Koin routes.
- Current main `currentUser` does not verify that an Owner session matches `owner_guard`. Production Owner count=0 and owner_guard=0.
- PR #102 remains OPEN/unmerged at `ee168075587340bc12177e4d2d1bf82cc1a986b1`; 0 reviews, 0 requested reviewers. Candidate code adds Owner singleton validation in `currentUser` and a secret-name preflight, but is not deployed and has not received an independent human security review.
- Active v89 secret binding names: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET only; OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY absent. Secret values were not read.
- Production Koin tables are empty; Member A/B Koin isolation cannot yet be proven with production data. Continue synthetic QA after Gate 0 source/schema mapping is complete.
- Evidence: [Run 249 production schema/source/market audit](docs/gate0/evidence/run249-production-schema-deployed-source-and-market-audit-20261216-2325wib.md).



## Run 253 — Owner bootstrap candidate security review (2026-12-17T03:27:19+07:00)

- Reopened the exact active ZIP; SHA-256 exact, CRC PASS, manifest 64/64 PASS. The active Gate 0 checklist requires credential issuance/reset and account ownership mapping (checklist lines 136–145; WBS 0.6 lines 74–82) but does not define a designated Owner identity, credential custodian, bootstrap-key custodian, reset authority, or distribution procedure.
- PR #102 head `ee168075587340bc12177e4d2d1bf82cc1a986b1` remains OPEN/unmerged. GitHub review submissions=0, inline threads=0, requested reviewers=0. Exact-head Actions #1413: source pack and isolated local migrations PASS; `npm run check` PASS; `npm test` 380 total / 377 pass / 0 fail / 0 skipped / 3 TODO; deployment SKIPPED.
- Candidate source lines 82–99 enforce the Owner singleton in session resolution; lines 342–355 validate bootstrap-key shape; lines 364–403 reject implicit first-Owner creation; lines 853 onward require Owner login secrets and atomically batch guard/role/session/audit changes; lines 767 onward add guarded Owner-wide session revocation. Synthetic local-D1 tests cover Member A/B ownership, audit failure rollback, concurrent singleton claim, missing recovery credentials, secret rotation, and session revocation.
- Security limitation: a deterministic value generated from a fixed public input passes `isValidBootstrapKeyFormat`. The code explicitly says this format check cannot prove entropy. Secret generation/custody must therefore be a separately approved CSPRNG-based operator procedure; none is documented yet.
- Identity limitation: the candidate integration fixture uses `OWNER_USERNAME=qa-owner-control` while the promoted Member A email is `qa-owner-a-…@example.test`. The bootstrap key plus authenticated Member session selects the Owner row; the configured Owner login username is not matched to the Member identity. This is an unresolved identity/custody requirement, not a decision to bind the username to email without product authority.
- Active v89 Worker secret names are only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner users=0; owner_guard=0. No secret values were read or changed.
- D1 SELECT-only aggregate: 24 tables, 28 migrations, Owner=0, guard=0, sessions=3, Koin accounts/policy versions/rounds=0. rows_written=0; changed_db=false.
- Gate 0 remains NO-GO pending Owner identity/custody definition, Owner secret provisioning, independent human review, and all other critical gates.
- Evidence: [Run 253](evidence/run253-owner-bootstrap-security-review-restore-access-20261217-0327wib.md).


## Run 254 — Owner identity, secret custody and production recheck (2026-12-17T04:30:10+07:00)

- Reopened the exact active ZIP; SHA-256 matches, archive integrity PASS, manifest 64/64 PASS. Active WBS lines 74–82 and Gate 0 checklist lines 136–145 require credential issuance/reset and account-provisioning audit, but the active package does not name a designated Owner, secret custodian, bootstrap-key custodian, reset authority, or distribution process. Those identities remain **BELUM DIKETAHUI**.
- Fresh production Worker v89 / 100% GET inventory: secret names are only ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; no secret values were read.
- Fresh production D1 SELECT-only: Owner=0, owner_guard=0, sessions=3, auth_attempts=0, audit_logs=10; 28 migrations through 0028; Koin accounts/ledger/policy/batches/rounds/policy-audit all 0. The actual sqlite_master inventory is 24 application tables plus internal _cf_KV; D1 metadata num_tables=0 conflicts with that SQL inventory. rows_written=0; changed_db=false.
- PR #102 remains open/unmerged at ee168075587340bc12177e4d2d1bf82cc1a986b1, with zero submitted reviews, inline threads, and requested reviewers. Candidate exact-head CI #1413 is 377 pass / 0 fail / 3 TODO; deploy skipped. Static review confirms the bootstrap-key format heuristic cannot prove entropy, and configured OWNER_USERNAME is not bound to the authenticated Member being promoted. No identity was inferred from QA fixtures.
- Owner readiness remains NO-GO pending a designated identity/custodian procedure, secure CSPRNG provisioning/reset process, production secret readiness, and independent human review.
- Evidence: [Run 254](evidence/run254-owner-identity-custody-and-restore-dispatch-20261217-0430wib.md).


### Run 254 supplemental — secure bootstrap-key generator candidate

- Existing PR #102 adds `scripts/generate-owner-bootstrap-key.mjs` using Node `crypto.randomBytes(32)`; a companion test verifies CSPRNG source, exact 32-byte/64-hex output, and 128 distinct generated values.
- Added a draft secret-custody runbook explicitly leaving designated Owner, approver, primary/recovery custodians, and reset authority **BELUM DIKETAHUI**. It does not authorize provisioning or set secrets.
- Local checks: `node --check` PASS; generator test 3/3 PASS. PR #102 exact head `46a0f23c4b704aea22421407b3e421eddfe23aa0`; Actions #1460 queued at capture.
- No key was generated; no production secret, Owner, session, user, Worker, or D1 data was changed. Owner identity/custody and independent human review remain NO-GO.


## Run 255 — Current-main API ownership and Owner guard trace (2026-12-17T04:36:36+07:00)

- Source evidence: `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`; `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`; `tests/koin-engine.test.mjs` blob `c960690b375eb61b1928d817b29ac9bee36fa165`.
- Member identity is session-derived: cookie token hash resolves `sessions.user_id` to `users.id` (index.js 82–100), then the Koin router passes the server-resolved user (593–596). Member account/stats/round/policy/ledger, profile/password and notification queries bind to `user.id`; no Member Koin client-supplied user_id override was found.
- Direct round resource-ID tampering is explicitly tested: koin-engine.test.mjs 213–223 expects 404 and asserts `WHERE id=? AND user_id=?` uses Member B. Equivalent explicit A/B runtime coverage for every other resource family was not all found; overall isolation acceptance PARTIAL.
- Current main still lacks Owner guard binding in session resolution (index.js 82–95) and uses non-atomic bootstrap writes (651–662). Candidate PR #102 has guard/atomic remediation but remains unmerged and without human review. Owner authorization remains NO-GO.
- Evidence: [Run 255](evidence/run255-current-main-api-owner-scoping-resource-id-audit-20261217-0436wib.md).


## Run 262 — current-main session, role and CSRF route verification (2026-12-17T05:28:23+07:00 (Asia/Jakarta))

- Member Koin read/write identity remains derived from the authenticated server session; the round detail query includes both id and user_id. The cross-account round-ID 404 regression is present; complete A/B coverage for all other resource families remains BELUM DIKETAHUI / PARTIAL.
- Current Owner bootstrap is not reachable by a first Owner: the /api/owner/* path selects biner_owner_session before POST /api/owner/bootstrap is dispatched. Production has zero active Owner and zero owner_guard rows.
- currentUser does not enforce the owner_guard singleton. Candidate PR #102 adds exact guard binding, Member-first atomic bootstrap and Owner session issuance, but it is open/unmerged and has no independent human security review.
- Current main has no exact-Origin or Sec-Fetch-Site validation for unsafe cookie-authenticated API requests. Candidate PR #102 adds those checks; they are not live.
- /api/admin/koin/* is selected through biner_admin_session although handleKoinRequest allows admin or owner. Whether Owner access is intended is BELUM DIKETAHUI; current source routing and role contract are inconsistent.
- Auth limiter uses a 15-minute failure window and blocks after eight failures per key; control login's admission key is IP-based. No general or Koin-specific rate limiter was found.
- See [Run 262 evidence](evidence/run262-api-role-external-consumer-inventory-20261217-052823wib.md). No auth/public source or production account/session/secret changed.


## Run 263 — Owner bootstrap stale-cookie regression review (2026-12-17T06:30:25+07:00)

- Current main still lacks Owner singleton binding and CSRF Origin/Fetch-Metadata enforcement; production Worker v89 remains unchanged.
- PR #102 candidate now resolves `biner_owner_session` through `currentUser()` and selects it only when the resolved account role is exactly `owner`. A stale Owner cookie therefore no longer shadows a valid Member session during first bootstrap.
- Added a Wrangler/local-D1 integration case sending both a valid Member cookie and a stale Owner cookie. Updated the source-contract test to assert validated Owner-session selection. Exact PR head `93e8ed04ccf2cfcbd720ef374a43a4676cf70e01`; Actions #1474 is PENDING, so runtime acceptance is not yet claimed.
- PR #102 remains open/unmerged with zero review submissions and zero review threads. Production Owner secret binding names remain absent; values were not read. Owner authority/custody remains BELUM DIKETAHUI.
- Evidence: [Run 263](evidence/run263-owner-bootstrap-stale-cookie-review-20261217-063025wib.md).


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


## Run 265 - fresh production account/Owner aggregate snapshot (2026-12-17T08:37:20.689+07:00)

Read-only aggregate queries against production D1 `biner-db` (UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`): active Owner users 0; active Admin users 1; active Member users 3; `owner_guard` rows 0; legacy `wallets` rows 18. Koin accounts, ledger, rounds, policy versions, policy batches, policy audit and admin operations are all 0. No user records or PII were selected or exposed. All statements were SELECT-only; `rows_written=0`; `changed_db=false`.

**Interpretation:** Owner bootstrap/readiness is not evidenced by production account data or guard rows. Existing active Admin presence does not establish Owner-role isolation. No provisioning or auth mutation was performed. The source-to-deployment evidence for Worker v89 is recorded in `evidence/run265-public-baseline-and-worker-source-provenance-20261217-0837wib.md`; its source map matches commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, while current main is later. Gate 0 auth/account isolation remains NO-GO until Owner bootstrap and A/B resource ownership tests are evidenced.

## Run 266 — Owner bootstrap and secret readiness recheck (2026-12-17T09:27:59+07:00)

Production evidence:
- Active Worker version 89 is 100% traffic. Secret inventory was read by name only; it contains the existing Admin and Google secret names but no OWNER_USERNAME, OWNER_PASSWORD, or BINER_BOOTSTRAP_KEY.
- Production D1 has zero users with role owner and zero owner_guard rows.
- Main src/index.js still routes every /api/owner/* request, including /api/owner/bootstrap, through the Owner session cookie. The first Owner bootstrap handler expects the Member session. Main also performs guard insert, role update and audit as separate writes rather than one atomic D1 batch.
- Owner guard/session enforcement is therefore not ready for first-owner bootstrap in production.

Candidate fix:
- PR #102 remains OPEN at head 7390f5c539a491c852227a475b2b623372671511 on security/owner-guard-final-mainline-20261215.
- Exact-head CI Validate is SUCCESS; production deploy job is SKIPPED. Review history is empty (no independent review recorded).
- Candidate adds Member-first bootstrap, rate limiting, constant-time credential comparison, owner-guard checks, atomic guard/role/audit writes, and regression tests. It requires the three Owner secrets above; production currently has none of them.
- Do not merge/deploy the candidate until independent security review is recorded and the required secret names are configured through the existing Worker change-control process. Secret values are not recorded here.

Member account ownership:
- Koin account, round, round-detail and ledger source queries bind the authenticated session's user.id; round detail also filters by both round ID and user ID. Admin per-user target is validated against an active verified Member.
- Production has no Koin accounts/rounds/ledger rows, so A/B tampering and cross-account isolation have not been tested against real data. Mark empirical A/B acceptance **BELUM DIKETAHUI**.

## Run 267 — Owner and account-isolation refresh (2026-12-17T10:31:26+07:00)

- Current-main Member Koin endpoints derive user ownership from the authenticated session object; no client user_id is used as the Member owner. Admin routes enforce Admin/Owner role. Synthetic D1 integration tests cover round ownership, retry and ledger reconciliation; no production A/B Koin rows exist.
- Production aggregate: Owner 0, Admin 1, Member 3, owner_guard 0, sessions 3. No PII was read.
- Current main routes /api/owner/bootstrap through biner_owner_session before the bootstrap handler and currentUser() does not enforce owner_guard. Active Worker v89 lacks OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY bindings.
- PR #102 candidate adds Member-session bootstrap, singleton Owner guard and secret preflight; exact-head CI #1484 passed, but it remains open/unmerged with zero reviews. No production change.
- Cross-account production A/B verification remains BELUM DIKETAHUI.

## Run 267 — exact A/B test scope

The current synthetic D1 integration test uses distinct Member identities and exercises session-owner scoping for account/round/ledger operations, including round detail ownership and retry/reconciliation. This supports code-level A/B isolation for the Koin round/account/ledger path. It does not establish production A/B behavior because production Koin tables are empty. Separate A/B assertions for notifications, profile, and client-derived statistics were not found; those remain BELUM DIKETAHUI pending targeted tests.


## Run 268 — exact-head Owner bootstrap review and live readiness (2026-12-17T11:30:57+07:00 (Asia/Jakarta))

- PR #102 exact head `7390f5c539a491c852227a475b2b623372671511`, OPEN/unmerged; review API 0 reviews and 0 review threads. The PR author is the repository-owner account connected for this run, so this static review does not satisfy independent human review.
- Exact-head Actions #1484 / run `49933039320`: SUCCESS; 384 tests total, 381 pass, 0 fail, 3 TODO; deployment SKIPPED. The real Wrangler/local-D1 Owner bootstrap/recovery integration test passed.
- Static review confirms candidate `currentUser()` binds Owner sessions to the exact `owner_guard` row and singleton count; bootstrap resolves a valid Member session unless a guarded Owner session is present for recovery; guard/role/session/audit writes are batched; CSRF Origin/Fetch-Metadata checks apply to unsafe cookie-authenticated requests. No reproducible defect was found in these reviewed paths. This is not a human approval.
- Production Worker v89 remains at 100% traffic. Secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; required Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Values were not read.
- Production D1 SELECT-only snapshot: Owner users 0, owner_guard 0; Koin accounts/ledger/rounds/policy versions/batches/audit 0; 28 applied migrations through `0028_winrate_multiplier_contract.sql`. `rows_written=0`; `changed_db=false`.
- Owner identity-to-control-username mapping and secret custody remain BELUM DIKETAHUI. No production Owner bootstrap or secret change was performed.
- Evidence: [Run 268](evidence/run268-owner-bootstrap-pr102-review-and-live-d1-20261217-1130wib.md).


## Run 270 — production Owner binding and independent review status (2026-12-17)

- Worker v89 binding metadata contains D1 `DB` and secret names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present. No secret values were read.
- Production D1 counts: Owner users 0; `owner_guard` rows 0; ACTIVE Admin users 1. Koin account/ledger/round/policy/audit/admin-operation rows remain zero.
- PR #102 remains open and unmerged at head `7390f5c539a491c852227a475b2b623372671511`; review submissions = 0; review threads = 0. Independent security review remains outstanding.
- Deployed source bundle references Owner binding names, but the deployed version metadata does not declare them. Owner bootstrap readiness remains NO-GO.


## Run 272 — Owner bootstrap and live readiness refresh (2026-12-17T15:36:46+07:00)

- Production D1: Owner users 0, `owner_guard` 0, active Admin 1, active Member users 3, sessions 3. No Owner provisioning or session mutation was performed.
- Current main `src/index.js` `currentUser()` does not bind Owner sessions to `owner_guard`; the current-main bootstrap path uses separate writes. This is a source-proven production auth blocker.
- PR #102 candidate adds exact guard-bound Owner session checks, singleton validation, atomic Member-first bootstrap/recovery, CSRF checks, Owner session revocation and required-secret preflight. Exact head `7390f5c539a491c852227a475b2b623372671511`; CI #1484 passed 381 tests with 0 failures and 3 TODO. PR remains OPEN/unmerged; review submissions 0, review threads 0, requested reviewers none. This does not count as independent human security approval.
- Worker v89 does not expose binding names `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`; secret values were not read. Owner identity/control-username custody remains BELUM DIKETAHUI.
- Production A/B data remains unavailable for Koin paths because Koin accounts/ledger/rounds are empty. Synthetic Koin tests cover round/account/ledger ownership, but separate A/B assertions for notifications, profile and statistics remain BELUM DIKETAHUI.
- No public/auth source, production Worker, D1 data/schema, balances, ledger, rounds, settlements, users, sessions or secrets changed. Evidence: [Run 272](`evidence/run272-owner-and-production-snapshot-restore-acceptance-20261217-1536wib.md`).


## Run 273 — paired Member A/B profile, notification and statistics regression (2026-12-17T16:35:52+07:00)

**Synthetic A/B acceptance: PASS. Production A/B empirical acceptance: NOT AVAILABLE. Overall auth Gate 0 remains NO-GO.**

Source evidence from current main:
- src/index.js:82-99 — currentUser hashes the biner_session cookie, resolves sessions.user_id to users.id, and requireUser returns that server-resolved user.
- src/index.js:599-605 — PATCH /api/profile binds the UPDATE predicate to user.id; the request body userId is not used.
- src/index.js:620-650 — notification list and unread count filter by user.id; single-read lookup and update filter by notification ID plus user.id; mark-all filters by user.id.
- src/koin-engine.js:293-306 — account statistics aggregate only rows with user_id=user.id.
- src/koin-engine.js:307-322 — round list and status filters are scoped to user.id.
- src/koin-engine.js:323-330 — ledger listing is scoped to user.id.
- src/ui.js:4898 onward loads /api/koin/rounds?status=all; src/ui.js:5191-5206 derives the Member statistics view from state.koinRounds. No separate Member statistics endpoint exists.

Regression evidence:
- tests/gate0-account-ab-isolation.test.mjs adds two independently authenticated synthetic Member sessions. Profile writes with the other account's userId in the body update and audit only the session owner. Notification list/unread count, cross-account single-read rejection, and mark-all-read isolation all pass.
- tests/koin-engine-d1.integration.test.mjs now asserts Member A/B round-list isolation, account-statistics isolation before and after separate settlements, and ledger reference isolation.
- Exact-head GitHub Actions run #1535 / 50021982328 on commit 6afe4d754034a8862c3c3a2d6ca569acf9f3fc6f: PASS. npm run check PASS; npm test 350/350 PASS, 0 failures, 0 skipped, 0 TODO. Full local D1 migration job PASS. Production deploy job SKIPPED.
- Compare 5e41554...6afe4d confirms only two test files and one evidence document changed; no runtime source or migration changed.

Production data availability:
- Read-only D1 aggregate: active Member users 3; user_notifications rows 0 / distinct notification accounts 0; koin_accounts 0; koin_rounds 0; koin_ledger 0.
- Applied migration latest remains 0028_winrate_multiplier_contract.sql.
- rows_written=0; changed_db=false. No user-level records or PII were selected.
- Consequently synthetic paired-account tests prove source-level isolation for these routes, but production A/B data-path behavior cannot be empirically exercised until legitimate production records exist.

Independent Owner blocker:
- PR #102 remains OPEN, unmerged, exact head 7390f5c539a491c852227a475b2b623372671511; review submissions 0 and review comments 0.
- Production Worker biner v89 remains 100% traffic. Required Owner binding names OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY remain absent; no secret values were read.
- Production Owner users 0 and owner_guard rows 0.
- Owner bootstrap readiness and independent security approval remain NO-GO. No production auth, session, secret or Worker change was performed.


## Run 274 — Owner bootstrap candidate and production binding recheck (2026-12-17T17:31:21+07:00)

- PR #102 remains OPEN/unmerged at exact head `7390f5c539a491c852227a475b2b623372671511`, 82 ahead / 0 behind main. Exact-head Actions #1484 succeeded with 381 pass, 0 fail, 3 TODO; review submissions 0, review threads 0, requested reviewers none. No independent human security approval is recorded.
- Current main `src/index.js:82-99` still does not bind Owner sessions to `owner_guard`; current-main bootstrap at lines 651-661 uses separate writes. Candidate PR code adds guard-bound Owner session checks at `src/index.js:94-97`, Member-first bootstrap and atomic batch path at lines 858-945, and requires both Owner control credentials before promotion at lines 858-865.
- Live Worker `biner` remains v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic. Live secret-name inventory contains only ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; no secret values were read.
- Candidate secret-custody note still leaves designated Owner identity, approver, primary/recovery custodians, reset/revocation authority and control-username-to-Member identity relationship BELUM DIKETAHUI.
- Production D1 aggregate: active Owner 0; owner_guard 0; active Admin 1; active Member 3; sessions 3. Notifications and Koin operational tables remain empty. SELECT-only; rows_written=0; changed_db=false.
- Cloudflare exact secret-list API confirms only names are returned. Wrangler `secrets.required` is supported and validates presence on deploy/version upload (official docs updated 2026-12-16). Candidate is not deployed.
- Auth/Owner Gate 0 remains NO-GO. No Owner bootstrap, secret provisioning, session mutation, Worker deployment or production data change occurred.
- Evidence: [Run 274](evidence/run274-owner-bootstrap-pr102-deployment-binding-recheck-20261217-1730wib.md).


## Run 275 — live Owner session and route enforcement recheck (2026-12-17T18:31:23+07:00)

- Deployed `currentUser()` validates cookie hash, session expiry and active user status, but has no `owner_guard` predicate or exactly-one-Owner check. Current bootstrap writes guard, role and audit separately rather than atomically.
- Production Owner 0; `owner_guard` 0. Live Worker secret-name inventory contains only Admin and Google names; `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` absent. Values were not read.
- Owner login issues `biner_owner_session`; `/api/admin/koin/*` selects `biner_admin_session` even though Koin handler accepts role `owner`. End-to-end Owner access remains inconsistent/unverified.
- Member profile, notification, Koin account, round and ledger operations bind to session-derived `user.id`; round detail and notification detail include owner predicates.
- No deployed Origin/Fetch-Metadata mutation guard or explicit OPTIONS/CORS allow-origin handler. PR #102 candidate adds guard-bound Owner sessions, atomic Member-first bootstrap and CSRF checks but remains open/unmerged/unreviewed.
- Exact-head CI #1484 SUCCESS: 381 pass, 0 fail, 3 TODO; reviews 0, threads 0, requested reviewers none. Evidence: [Run 275](evidence/run275-api-inventory-owner-route-enforcement-20261217-1831wib.md).

## Run 276 — live Owner authentication revalidation

- Active Worker v89 `currentUser()` query checks session expiry and `users.status='ACTIVE'`, but does not bind Owner session validity to `owner_guard`. In the downloaded production script, `owner_guard` appears only in bootstrap insertion/lookup; currentUser has no guard predicate.
- Production Owner bootstrap performs guard INSERT, user role UPDATE, audit insert, and session creation as separate calls, not one atomic batch. It requires `env.BINER_BOOTSTRAP_KEY`; the active Worker version binding inventory has no binding with that name.
- Production D1 read-only counts: `owner_guard=0`, active Owner users=0. No personal records returned.
- Main HEAD `52880de973c59bb2e2f6832b79fca4edd250e80f` has a guard-bound Owner session check and atomic bootstrap regression coverage; this source fix is not present in Worker v89. The active Worker version predates the latest main commit.
- A separate mainline defect remains: Owner login sets `biner_owner_session`, while `/api/admin/koin/*` is resolved only from `biner_admin_session`. The Admin Koin handler accepts role `owner`, but route authentication fails first. Reproduced by PR #106 CI run `50054276129` (357 pass, 1 fail at Owner Koin API assertion). Fix candidate on `fix/gate0-owner-koin-session-scope`; rerun `50054849405` pending.
- Critical status: production Owner bootstrap/guard is not release-safe; Owner Koin session scope requires regression pass. Gate 0 remains NO-GO.

### Run 276 post-fix status

The isolated session-scope fix is now verified on feature branch PR #106. Exact-head CI run 50054849405 PASS (local migrations, npm run check, 358/358 tests). The regression confirms a guard-bound Owner session reaches /api/admin/koin/overview, while a Member session remains denied. This does not close production Owner readiness: active Worker v89 still uses the old cookie mapping and lacks per-request owner_guard enforcement; no production deploy occurred.

## Run 278 — current-main versus deployed Owner boundary

- Current main `currentUser()` now requires a matching `owner_guard` singleton and exactly one Owner identity for sessions with role `owner`.
- Current main also has the first-bootstrap exception: `POST /api/owner/bootstrap` may use the Member session if no Owner cookie is present; the route still requires `BINER_BOOTSTRAP_KEY` with at least 32 characters.
- Active Worker v89 does not contain the guard predicate or first-bootstrap exception. Its bootstrap route requires an Owner session before checking the bootstrap key. Active Worker binding names do not include `BINER_BOOTSTRAP_KEY`.
- Production D1 SELECT snapshot: active Owner=0; `owner_guard`=0. No Owner account or guard was provisioned.
- PR #106 fixes Owner-session access to Admin Koin APIs but remains open/unmerged, with no formal review. Exact-head isolated CI passed 358/358; deploy job skipped.
- **Decision:** source-level Owner correction on main is not yet deployed; production bootstrap and Admin Koin Owner access remain NO-GO. [Run 278 evidence](evidence/run278-owner-bootstrap-policy-conformance-20261217-2123wib.md)

## Run 279 — Owner readiness and PR #106 (2026-12-17T22:25:51+07:00)

- Current main `src/index.js` has a guard-bound Owner session query and a first-Owner bootstrap path using the Member session, a 256-bit `BINER_BOOTSTRAP_KEY`, and atomic D1 batch statements.
- Deployed Worker v89 does not contain the current-main Owner guard/bootstrap correction. Live secret-name inventory does not contain `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`; no values were read.
- Production Owner=0 and owner_guard=0; active Admin=1; active Member=3; sessions=3.
- PR #106 fixes Owner-cookie routing for Koin Admin APIs and passes exact-head CI 358/358, but remains open/unmerged and has zero formal review submissions. A fresh Codex security review was requested for current head f58488b; pending.
- Production Owner readiness remains NO-GO.
- Evidence: [Run 279](evidence/run279-owner-koin-auth-policy-contract-20261217-2225wib.md).

## Run 279 addendum — deployed Worker source is directly verified (2026-12-17T22:28:56+07:00)

- Cloudflare read-only content retrieval of active v89 confirms `currentUser()` has no `owner_guard` predicate and no exactly-one-Owner check; `owner_guard` appears only in bootstrap code.
- Deployed dispatcher requires `biner_owner_session` for `/api/owner/bootstrap`; the handler cannot be reached by the Member session for first initialization. Bootstrap mutations are separate D1 calls, not one atomic batch.
- `BINER_BOOTSTRAP_KEY` is referenced in code but absent from active bindings. Owner and guard rows remain zero.
- Deployed bundle contains no `Sec-Fetch-Site` / `CROSS_ORIGIN_FORBIDDEN` mutation guard. Current main now contains a mutation Origin/Fetch-Metadata guard at `src/index.js:581–588`; current-main source/runtime tests cover cross-origin and sibling-origin rejection, but v89 does not include that code.
- This resolves the earlier uncertainty: production Owner bootstrap, Owner-session isolation, and CSRF guard remain NO-GO until a reviewed release of current-main fixes is deployed under change control.

### Run 279 review/QA addendum (2026-12-17T22:30:02+07:00)

- Current-main CI log 50046923240 confirms Owner guard, first-bootstrap Member-session selection, atomic guard/role/session/audit batch, singleton drift rejection, and real Wrangler + isolated D1 bootstrap/recovery tests all pass.
- PR #106 Codex code review completed with no findings on exact head f58488b; formal GitHub review submissions remain 0 and the separate security_review metadata remains null. PR is still open/unmerged.
- These source/CI results do not resolve active Worker v89 drift or absent Owner secret bindings.

## Run 279 — Member A/B ownership coverage (2026-12-17T22:39:23+07:00)

- Main Koin router enforces `admin|owner` for `/api/admin/koin/*` and `user` for `/api/koin/*`. Member account summary, rounds, detail, statistics and ledger queries bind the session-derived `user.id`; the only client-supplied target user ID is in the Admin PER_USER policy handler.
- Profile PATCH/password update bind the authenticated `user.id`. Notifications GET/mark-all/mark-one bind `user.id`, and mark-one selects/updates by both notification ID and owner ID.
- Cross-user tests found: Koin round detail (Member B requesting Member A's round → 404); notification mark-one (Member A cannot mark Member B's notification, remains unread); role-cookie cross-portal rejection.
- Deployed v89 bundle also contains 11 `WHERE user_id=?` and 4 `WHERE id=? AND user_id=?` predicates plus the Member role gate.
- Explicit A/B regression tests remain missing for Koin account/balance, round list, ledger, aggregate stats, and profile update/password. Mark those test-coverage items PARTIAL, not PASS.
- These Member ownership checks do not resolve the separate production Owner guard/bootstrap, Koin Owner-session routing, and CSRF Origin/Fetch-Metadata drift.


## Run 280 — deployed Owner/session boundary and Koin A/B coverage

Direct Cloudflare content/v2 retrieval of active Worker v89 source map confirms src/index.js:593 selects biner_owner_session for all /api/owner/* requests, including /api/owner/bootstrap. The handler at lines 651–659 then requires the bootstrap key, so a first Member cannot reach it. The active version binding metadata does not contain OWNER_USERNAME, OWNER_PASSWORD, or BINER_BOOTSTRAP_KEY. The deployed source also lacks CROSS_ORIGIN_FORBIDDEN protection and requireKoinAdminUser fallback for /api/admin/koin/*.

Current main 52880de973c59bb2e2f6832b79fca4edd250e80f contains the Owner bootstrap session exception and Origin/Fetch-Metadata guard, but main CI #1542 deploy job was skipped; active v89 was uploaded on 2026-12-15, before the main security commit on 2026-12-17. PR #106's Owner fallback is still open; exact-head CI #1547 passed, but no formal review records or security_review completion are present.

Production D1 SELECT: users role counts = 1 admin, 3 user, 0 owner; owner_guard=0. Existing main tests cover Owner bootstrap atomicity, Member A/B profile and notification isolation, and one Koin foreign-round detail 404. Main does not yet have explicit A/B tests for Koin account/balance, round list, ledger, or aggregate statistics. Draft PR #107 adds synthetic session-owned A/B tests for those Koin reads and rejects foreign user_id query parameters; exact-head CI is pending.

No user, session, role, Owner guard, or secret was changed. Full source and evidence: evidence/run280-live-worker-source-d1-policy-isolation-20261217-2325wib.md.


## Run 280C — Koin A/B service-level tests

PR #107 adds six synthetic tests for Member A and Member B covering /api/koin/account (including aggregate round statistics), /api/koin/rounds list, and /api/koin/ledger. Each request supplies the other Member's user_id query parameter; all ownership SQL binds remain tied to the authenticated user object. Exact-head CI run 50102286347 (#1578) passed 364/364 tests, including npm run check and full local migration application. The deploy job was skipped. These are service-level tests with a synthetic D1 mock; full Worker + local D1 integration and Koin Admin Per User target isolation remain open. PR #107 is draft/open and not merged.


## Run 280E — Koin A/B read isolation acceptance tests

PR #107 now includes in-memory SQLite D1 integration assertions for Member A/B GET /api/koin/account (balance and aggregate statistics), GET /api/koin/rounds, and GET /api/koin/ledger. Each call includes a foreign user_id query parameter; returned records and aggregate counts remain scoped to the authenticated Member object. It also retains six synthetic D1 mock tests asserting all user_id binds are session-owned. Exact-head CI #1583 passed 364/364 tests and deploy was skipped. This is strong service/SQLite coverage, but the full Worker HTTP cookie/session path for Koin and Admin Winrate target-user authorization still need dedicated integration tests. PR #107 remains draft/open and unmerged.

## Run 281 — active Owner bindings and PR #106 hardening (2026-12-18T00:34:15+07:00)

Active Worker settings expose only ADMIN_USERNAME/ADMIN_PASSWORD, Google OAuth client IDs and DB binding; Owner credential and bootstrap-key names are absent. D1 has zero Owner and zero owner_guard rows. PR #106 head `a3dc270084ce52fecb2f84b3c5e5637b558c3d2d` adds Owner-session fallback and a regression test that a Member token copied into the Admin cookie namespace receives 403. Exact-head CI #1592 is IN_PROGRESS; Codex review is RUNNING; formal GitHub reviews 0 and security review incomplete. PR remains open/unmerged. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


### Run 281 CI follow-through (2026-12-18T00:34:15+07:00)

PR #106 exact head `a3dc270084ce52fecb2f84b3c5e5637b558c3d2d` completed Actions run #1592 successfully. Full local migration application, source packing, `npm run check`, and `npm test` passed: 358/358, 0 failures; Worker deploy job SKIPPED. Codex code review completed with no major findings. Formal GitHub review submissions remain 0 and the separate security-review metadata remains null; PR is open/unmerged. The new Member-token-in-Admin-cookie regression assertion is included in this passing exact-head test run. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


### Run 281 — Owner-session fix merged and main CI verified (2026-12-18T00:34:15+07:00)

PR #106 was squash-merged to main as `f607eaa68c7bcf7e2b266293aecc54da3ea5e10f`. The exact PR head passed CI #1592 (358/358); the new Member-token-in-Admin-cookie assertion returned 403. Main CI #1601 on the merge commit also passed full local migrations, source pack, `npm run check`, and `npm test` (358/358, 0 failures); production deploy job SKIPPED. Manual security inspection confirmed `handleKoinRequest` enforces admin/owner role and `currentUser` applies the Owner guard. Codex code review reported no major findings; formal GitHub review submissions remain 0 and separate security-review metadata remains null. Active Worker is still v89 at 100% traffic, so this code fix is not deployed. Gate 0 remains NO-GO. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


## Run 282 — Owner and profile ownership evidence (2026-12-18)

Production Worker v89 remains at 100% traffic and exposes binding names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `DB`; Owner-specific binding names are absent. Production D1 has 0 Owner users and 0 `owner_guard` rows. Main contains the PR #106 Owner session fix at `f607eaa68c7bcf7e2b266293aecc54da3ea5e10f`, but the deployed v89 source predates it. Existing `tests/notifications-runtime.test.mjs` verifies notification ownership and rejects cross-user notification IDs. PR #108 adds A/B Koin account, round list, ledger, statistics and two profile PATCH tests that submit the other Member's `user_id` but assert the SQL update/audit owner comes from the authenticated session. Latest PR #108 head `8280c8dca43fba497e9d4eb8b6879fcfd9f09690`; CI #1646 was still running at capture. Production A/B accounts are absent; all test records remain isolated QA fixtures.


### Run 282 — profile A/B regression test CI completed (2026-12-18)

PR #108 latest head `8280c8dca43fba497e9d4eb8b6879fcfd9f09690`, CI #1646 SUCCESS, 366/366, `npm run check` and `npm test` pass, production deploy skipped. Two profile PATCH tests now assert that a foreign body `user_id` cannot change Member A/B ownership and that audit actor/entity use the authenticated session. Existing notification test continues to reject cross-user notification IDs. These are isolated QA tests; production still has no Owner users/guard and no Koin accounts.


## Run 283 — deployed Owner bindings and Member A/B test coverage (2026-12-18)
- Deployed Worker binding inventory exposes names ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and D1 DB. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent; no values were read.
- PR #108 merged to main. Exact-head CI #1646 passed 366/366 and adds A/B ownership coverage for Koin account/statistics, round list, ledger, and profile PATCH; it also covers Global pause/resume and Per User disable fallback.
- Production still has zero Owner users and zero owner_guard rows. Owner bootstrap and production identity remain unverified/not configured; Gate 0 remains NO-GO.



## Run 283 — Owner bootstrap/login source proof (2026-12-18)
- Current main `src/index.js:372–415` implements `ensureOwnerControlUser`: it creates or adopts exactly one active Owner and inserts the singleton `owner_guard` binding through a D1 batch; conflicting Owner/guard states return 409.
- `src/index.js:435–443` requires both `OWNER_USERNAME` and `OWNER_PASSWORD` for Owner login; otherwise it returns `CONTROL_LOGIN_NOT_CONFIGURED` (503).
- `src/index.js:817–840` permits first-Owner bootstrap only when Owner login credentials are not configured and a valid 256-bit `BINER_BOOTSTRAP_KEY` is present; missing/invalid key returns 503. Bootstrap then batches guard, role, Owner session, audit, and Member-session revocation.
- Existing `tests/owner-bootstrap-wrangler-d1.integration.test.mjs:214–476, 535–622` covers atomic rollback on audit failure, first bootstrap, recovery, second-attempt rejection, and Owner login/guard binding. `tests/gate0-owner-guard-source.test.mjs` checks session guard and atomic batch structure.
- Deployed Worker settings lack all three required Owner binding names; production has 0 Owner users and 0 owner_guard rows. This is an environment/provisioning blocker, not a proven source defect. No secrets or Owner user were created during Gate 0.


## Run 284 deployed Owner/session recheck — 2026-12-18 03:33 WIB
- Active Worker v89 still lacks the `owner_guard` check in `currentUser`; deployed bootstrap is not one atomic D1 batch. Current main contains the guard/atomic fix but it is not deployed.
- Worker secret-name inventory lacks `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`; production has 0 Owner users and 0 owner_guard rows. PR #102 remains unmerged, unreviewed and not mergeable.
- PR #112 adds a read-only, fail-closed Owner secret-name preflight before production D1 migrations. It does not read/write secret values and has not been merged or deployed. See [Run 284 evidence](evidence/run284-live-worker-v89-d1-outcome-ui-ci-and-owner-preflight-20261218-0333wib.md).


## Run 284 post-merge update — 2026-12-18 03:40 WIB
- PR #112's Owner secret-name preflight is merged to main as `5702e7ca2e8552db7540ec57668956df495e8967`; PR CI passed 374/374 and deployment was skipped.
- This closes the release-workflow gap that previously allowed remote D1 migration steps without first checking Owner secret names. It does not provision Owner credentials or repair the active v89 runtime. Production Worker secret inventory still lacks the three Owner names; the preflight will fail closed if a release is attempted now.


## Run 284 final release-preflight verification — 2026-12-18T03:41:17+07:00
- PR #112 is merged to main as `5702e7ca2e8552db7540ec57668956df495e8967`. Main CI #50152270248 and PR CI #50151731306 both passed 374/374; production deploy jobs were SKIPPED.
- The preflight is a read-only GET of secret names only. The active production inventory still lacks `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`; Owner identity and values remain unprovisioned. The release gate now fails closed before D1 migrations if the required names are missing.


## Run 285 — Owner issuance and credential custody (2026-12-18T04:23:47+07:00)

- Live Cloudflare Worker secret-name inventory was read through the documented GET list-secrets endpoint; no secret values were requested or returned.
- Required Owner names from main `scripts/check-owner-secrets.mjs`: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. All three are absent from active Worker `biner`. The names present are `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`.
- Production D1 SELECT counts: users=4 (role/status aggregation: admin=1 ACTIVE, user=3 ACTIVE); owner-role users=0; `owner_guard` rows=0; sessions=3. No account IDs, email addresses, credentials, or session tokens were retrieved.
- Main source `src/index.js`: `controlLogin` reads `OWNER_USERNAME`/`OWNER_PASSWORD` for Owner login; `POST /api/owner/bootstrap` requires a 64-hex `BINER_BOOTSTRAP_KEY`, rate-limits by IP and account, verifies the key in constant time, and atomically creates/validates the singleton `owner_guard`, role, session and audit record (source lines 437–442 and 817–895).
- PR #112 is merged as main commit `5702e7ca2e8552db7540ec57668956df495e8967`. Its read-only preflight fails closed when any required Owner secret name is absent and runs before production D1 migrations. Main CI #50152270248 passed 374/374; production deployment was skipped.
- Result: Owner identity is not provisioned in production and the Owner login/bootstrap path cannot complete with the current binding inventory. Secret values/custody remain unverified and must be established through the owner's approved secret-management process; this audit did not set secrets or provision a user.


## Run 286 Owner prerequisite refresh — 2026-12-18T05:29:04.429+07:00
- Cloudflare secret-name inventory contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` for the active Worker; required `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent.
- D1 read-only counts: one active Admin, zero active Owner, zero `owner_guard` rows. No secret values or user PII were read.
- Owner custody remains NO-GO. No secrets, Owner identity, session or user record was created.


## Run 287 — production Owner readiness refresh — 2026-12-18T06:41:33+07:00

- Read-only production counts: active Owner users 0; active Admin users 1; `owner_guard` rows 0.
- Active Worker v89 and previous v88 binding inventories were re-read. Both bind the existing D1 database and have the existing Admin/Google secret names, but neither exposes `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`.
- D1 still has no Koin account/ledger/round/policy rows. No user or account record was read or disclosed.
- GitHub Actions environment/secret inventory endpoints are not exposed by the connected GitHub action, so whether a required Cloudflare token is repository-scoped or environment-scoped is BELUM DIKETAHUI. The restore workflow receives an empty effective `CLOUDFLARE_API_TOKEN`.
- Owner bootstrap and account isolation remain NO-GO. No provisioning, credential changes, user mutations or production D1 writes occurred.



## Run 288 — live Owner secret-name and identity verification — 2026-12-18T07:28:24+07:00
- Read-only Cloudflare Worker secret inventory returned only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`.
- Required `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were requested or returned.
- Production D1 SELECT counts: active Owner 0; active Admin 1; `owner_guard` 0. Owner bootstrap remains NO-GO.
- Main commit `5702e7ca2e8552db7540ec57668956df495e8967` adds a read-only preflight before production migration. With no effective Cloudflare token, migration/deploy steps remain skipped; no secret or user was provisioned.
- Detailed evidence: [Run 288](evidence/run288-pr113-ci-v88-deployment-live-d1-20261218-0728wib.md).


## Run 289 — live Owner binding and review recheck — 2026-12-18T08:34:14+07:00
- Main `scripts/check-owner-secrets.mjs` requires `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`; the code only inspects names, never values.
- Live Cloudflare v89 secret inventory returned `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. The three required Owner names are absent from both the secret inventory and active version settings.
- Production D1 role counts: ACTIVE Admin 1, ACTIVE users 3; Owner 0; `owner_guard` 0. No Owner account or guard was provisioned.
- PR #102 current head `7390f5c539a491c852227a475b2b623372671511`, Actions #1484 SUCCESS/deploy SKIPPED; PR open/unmerged, review API returned zero reviews. Its custody document leaves Owner identity, approver, primary/recovery custodians, reset authority and username-to-identity relationship BELUM DIKETAHUI.
- No secret values were requested or returned. No production secret, session, user or D1 row was changed. See [Run 289 evidence](evidence/run289-live-worker-v89-source-owner-secrets-d1-timetravel-20261218-0834wib.md).


## Run 289 — Owner bootstrap and server-session ownership proof — 2026-12-18
- Current main dispatcher selects the role-specific cookie and resolves the user through `currentUser/requireUser`; Koin Member handlers use the resulting server-side `user.id`. Round detail uses `WHERE id=? AND user_id=?`; ledger/account/history/notifications are similarly user-scoped. Admin and Owner prefixes enforce role checks after session resolution.
- Owner direct login requires both `OWNER_USERNAME` and `OWNER_PASSWORD`. If both are absent, first-time bootstrap requires an authenticated Member session and `BINER_BOOTSTRAP_KEY` passing a 256-bit-hex format check, plus constant-time key comparison, dual IP/user rate limiting, and singleton `owner_guard` checks. If direct Owner credentials are present, bootstrap is deliberately disabled and direct Owner login is required.
- Main secret-preflight requires all three Owner names, while runtime supports two mutually exclusive modes (direct Owner credentials OR bootstrap-key mode). The exact operational mode/custodian contract is not documented; record this as BELUM DIKETAHUI until reconciled. Live v89 inventory still lacks all three names; production Owner and owner_guard counts are zero.
- No credentials, bootstrap key, session or user were created or changed. No A/B production data was read. A/B ownership regression tests remain required in isolated QA.


## Run 290 Owner preflight fix CI result — 2026-12-18

- PR #114 mode-aware secret preflight fix passed exact-head Actions run 50210292224: 378/378 tests, 0 failed; local D1 migration history, source pack and `npm run check` passed. Production deploy SKIPPED.
- The targeted synthetic suite passed 9/9 locally. The PR remains draft/unmerged; no production Owner secret or account was created.
## Run 293 — Owner auth-mode and production custody recheck (2026-12-18T12:31:22+07:00)

- Main source `src/index.js` supports direct Owner login only when `OWNER_USERNAME` and `OWNER_PASSWORD` are both present; otherwise first-time bootstrap requires an authenticated Member session and valid `BINER_BOOTSTRAP_KEY`, with constant-time comparison, 256-bit format check, dual IP/user rate limit, and singleton guard. Direct credentials take precedence and disable bootstrap.
- PR #114 fixed the release preflight to mirror these two mutually exclusive runtime modes; it rejects partial direct credentials and never reads secret values. Merged main commit: `f4dd425da17290e15822a8aac1d9f18f1018cbde`. Exact-head Actions #1725: 378/378 PASS; deploy SKIPPED.
- Live Worker secret names remain Admin/Google only. All three Owner secret names are absent. Production D1 Owner user count = 0 and `owner_guard` count = 0. No secret values, user records, or PII were read.
- Owner identity, approver, primary/recovery custodian, bootstrap-key custody, direct credential custody, and reset authority remain **BELUM DIKETAHUI**. This is an environment/custody blocker, not a remaining defect in the merged preflight.
- No Owner provisioning, session issuance, secret change, or production D1 mutation occurred. Gate 0 remains NO-GO.



## Run 294 — live Owner secret and account custody recheck — 2026-12-18T13:37:46+07:00

- Live Worker secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` names. No secret values were read.
- Read-only production D1 aggregate counts: active Admin = 1; active Owner = 0; `owner_guard` = 0.
- PR #114 mode-aware Owner preflight fix is merged to main (`f4dd425...`) and CI passed, but active Worker remains v89 and does not contain the merged preflight. Production Owner provisioning/custody is still absent.
- Owner identity, approver, primary/recovery custodians, bootstrap-key/direct-credential custody, reset authority and account-to-person relationship remain BELUM DIKETAHUI. No user records or PII were read; only aggregate counts.
- No Owner provisioning, credential/reset action, secret mutation, session issuance, or production D1 mutation occurred. See [Run 294](evidence/run294-live-owner-d1-rollback-public-20261218-1337wib.md).


## Run 294 — authenticated API and account-isolation source map — 2026-12-18T13:47:02+07:00

### Session and role enforcement
- `src/index.js` `currentUser()` (lines 94–111) reads the selected HttpOnly session cookie, SHA-256 hashes the token, joins `sessions.user_id` to `users.id`, requires unexpired session and ACTIVE user, and for Owner requires an exact `owner_guard` binding plus exactly one Owner row.
- `requireUser()` enforces an authenticated session. `requireKoinAdminUser()` checks Admin session then Owner session; `handleKoinRequest()` enforces `admin|owner` for `/api/admin/koin/*` and `user` for `/api/koin/*`.
- Member Koin handlers use `user.id` from the server-resolved session for every account, round, ledger and policy query. Client `user_id` query/body values do not select Member ownership. Per-user Admin policy target IDs are a separate Admin-only operation and are validated against an ACTIVE, verified Member.
- POST/PUT/PATCH/DELETE requests reject mismatched Origin and `Sec-Fetch-Site: cross-site`; responses set nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy and no-store.

### Koin API routes and data ownership
- Member session: `GET /api/koin/policy`; `GET /api/koin/account` (available/reserved + aggregate round statistics); `POST /api/koin/rounds`; `GET /api/koin/rounds?status=all|active|finished`; `GET /api/koin/rounds/:id`; `GET /api/koin/ledger?limit=1..100`.
- There is no dedicated `/api/koin/stats` or separate `/api/koin/history` endpoint in the inspected handler; statistics are returned by `/api/koin/account`, and history is the rounds list.
- Admin/Owner session: `GET /api/admin/koin/overview`; `GET /api/admin/koin/policies`; `POST /api/admin/koin/policies/global`; `POST /api/admin/koin/policies/per-user`; `POST /api/admin/koin/pause`; `POST /api/admin/koin/accounts/:id/provision`; `GET /api/admin/koin/accounts/:id`; `GET /api/admin/koin/audit`; `GET /api/admin/koin/batches`.
- Profile: `GET /api/auth/me`; `PATCH /api/profile`; `POST /api/profile/password`. Password change invalidates the user's sessions then issues a new member session.
- Notifications: `GET /api/notifications?unread=&limit=1..100`; `POST /api/notifications` with `notificationId` or `markAllRead`. SQL filters by session `user.id`; MOU notifications are excluded.
- Auth/control: member register/login/logout; Google start/callback; Admin login/logout; Owner login/logout; Owner bootstrap. Legacy wallet/deposit/withdrawal/exchange/trading APIs return 410 `LEGACY_FEATURE_DISABLED`.

### Idempotency, retries, side effects and test coverage
- Round create uses `Idempotency-Key` and unique `(user_id,idempotency_key)`; retries return the existing round only for the same authenticated user. Admin policy/provision/pause operations also use request idempotency and audit rows.
- Koin-specific rate-limit middleware was not found in the inspected handlers; registration and login have dual IP/identifier rate limits. Koin retry behavior is idempotency/replay based.
- GET `/api/koin/account`, rounds list/detail, ledger and Admin overview call `settleDueRounds` before reading. These GET routes can therefore cause due-round settlement writes; this is source-observed behavior and requires explicit acceptance/recovery testing.
- Existing tests: `gate0-koin-account-isolation.test.mjs` covers A/B session ownership for account/statistics, round list and ledger and ignores foreign `user_id` query tampering; `koin-engine.test.mjs` covers round-detail owner filter, duplicate round idempotency, concurrent settlement and recovery; `notifications-runtime.test.mjs` verifies foreign notification IDs return 404 and other-user rows remain unchanged; `role-isolation.test.mjs` rejects cross-portal role cookies; `owner-bootstrap-wrangler-d1.integration.test.mjs` uses isolated local Wrangler D1 only.
- No dedicated profile A/B ownership test was found. No external API consumers were established from the inspected source; deployment/client inventory remains BELUM DIKETAHUI.
- Production has zero Koin accounts/rounds/ledger and zero Owner rows, so runtime A/B testing against provisioned production QA accounts was not performed. Synthetic source-level tests are not production account evidence.

**Gate 0 API/auth status: PARTIAL.** Session-derived ownership is source-verified and synthetic tests cover the main Koin paths, but profile A/B coverage, external consumers, Koin-specific rate limits, GET-triggered settlement acceptance and real QA account evidence remain open.


## Run 295 — profile A/B ownership regression verified (2026-12-18T14:27:08+07:00)

- The Run 294 statement that no dedicated profile A/B ownership test was found is superseded: current main `tests/user-runtime.test.mjs` blob `78eb5ac20d16f1c6f2f8b9133450ef00ef9e0032` contains two synthetic Member A/B tests for `PATCH /api/profile`. Each request includes the other account's `user_id`; the test asserts the SQL UPDATE and audit actor use the session user ID, not the foreign ID.
- Current main `src/index.js` blob `703d651298f3c33f82819ee94c4afff0263de876`: `currentUser()` lines 94–102 resolves identity from the hashed HttpOnly session; profile UPDATE lines 765–767 binds `user.id` from that server-resolved session.
- Main Actions #1751 / run `50242431769`, job `154957970978`: profile A test passed as test 381; profile B passed as test 382; total 382/382, 0 failed, 0 skipped. `npm run check && npm test` succeeded. This is synthetic source-level QA, not live production A/B session evidence.
- Live production recheck: active Worker v89; D1 has active Owner 0 and `owner_guard` 0. Worker secret binding names are limited to `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner credential/bootstrap bindings are absent from that list. Owner identity, custody, reset authority and effective runtime configuration remain BELUM DIKETAHUI.
- **Auth/account isolation status: PARTIAL / NO-GO.** Profile A/B source regression is closed; live QA accounts, Owner runtime/bootstrap readiness, external consumers and remaining account-resource tests remain open.
- Evidence: [Run 295](evidence/run295-profile-ab-d1-worker-live-20261218-1427wib.md).


## Run 296 — Owner runtime readiness and recovery audit (2026-12-18T15:28:34+07:00)

- Active Worker secret metadata contains only Admin/Google bindings; the Owner direct credential pair and bootstrap key are absent. Secret values were not read.
- Production D1 aggregate SELECT shows no Owner and no owner_guard row. Active Admin and Member counts were recorded without PII.
- Current source controlLogin() requires OWNER_USERNAME and OWNER_PASSWORD for direct Owner login. The bootstrap route uses BINER_BOOTSTRAP_KEY for first claim only. Once Owner exists, a Member bootstrap attempt is rejected; the bootstrap key alone cannot restore an expired Owner session.
- PR #114's merged name-only preflight has an unresolved P2 review finding because bootstrap-only mode is accepted even when an Owner already exists. Current main has not added the D1-state condition.
- Candidate branch fix/gate0-owner-preflight-state-20261218 adds read-only Owner/owner_guard state inspection, secret type validation and fail-closed reauthentication checks. Local focused suite: 14/14 PASS. Exact-head GitHub CI is still blocked because neither linked GitHub connector identity could create a PR (Primary ineligible; secondary HTTP 422 collaborator requirement).
- **Status: PARTIAL / NO-GO.** Owner identity/custody, approved credential issuance and production runtime authentication remain unresolved. No Owner account or secret was created or changed.
- Evidence: [Run 296](evidence/run296-owner-preflight-state-d1-live-20261218-1528wib.md).



## Run 298 — Owner binding and production role refresh (2026-12-18T16:31:30+07:00)

- Active Worker settings expose only binding names/types: `ADMIN_PASSWORD` secret_text, `ADMIN_USERNAME` secret_text, `DB` D1, `GOOGLE_CLIENT_ID` secret_text, `GOOGLE_CLIENT_SECRET` secret_text. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret value was requested or read.
- Production D1 SELECT-only role grouping: `admin/ACTIVE=1`, `user/ACTIVE=3`; Owner rows 0; `owner_guard` rows 0. The stored Member role value is `user`, not `member`. No PII selected.
- Owner preflight candidate PR #116 now exists at exact head `c1c605528f48b5ba829db882d0c9abc00dd67fa5`; exact-head validation run `50267728964` is in progress. This is not evidence of an initialized Owner or credential custody.
- Auth/Owner remains **NO-GO** until exact-head CI passes, review is complete, and the Owner identity/credential/bootstrap custody process is established under approved operations.


## Run 298 final — Owner preflight guard merged and CI verified

- PR #116 `fix(gate0): require Owner auth mode and singleton state before release` merged as main commit `8fe10af01a2cf474e9282e6656b91998ffee7e64`.
- The merged release preflight reads Worker secret binding metadata by name/type only and obtains Owner/owner_guard singleton counts with a SELECT-only query. It rejects bootstrap-only mode after an Owner exists, incomplete direct credential pairs, invalid secret types, and inconsistent/disabled Owner state. Secret values are never read.
- Exact-head CI run `50267728964` passed `npm run check` and `npm test` with 387/387 tests, 0 failures, 0 skipped. The local D1 migration chain through 0030 passed; production deploy was skipped.
- Production remains uninitialized: Owner=0, owner_guard=0, and the three Owner secret binding names remain absent. The code guard is merged, but Owner identity, credential issuance/custody, and live login acceptance remain **NO-GO**.


## Run 299 — live Owner custody recheck and preflight review finding (2026-12-18T17:30:25+07:00)

- Cloudflare Worker secret binding metadata (names/types only) again lists Admin and Google bindings; `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` remain absent. Secret values were never requested or read.
- Production D1 read-only SELECT reconfirmed Owner=0, `owner_guard`=0, active Admin=1, active user-role Members=3. No PII selected; `rows_written=0`.
- PR #116 is merged, but its D1 preflight currently rejects the documented Cloudflare D1 Query API example where `changed_db=true` and `rows_written=0`. This is a preflight compatibility defect, not evidence of a production write.
- PR #117 corrects the condition to require `rows_written===0` and adds synthetic regression cases. Exact-head CI run `50276955947` passed and the PR merged; the PR #116 P1 thread is resolved. Owner custody remains NO-GO.
- No Owner was provisioned, no credential was issued, and no secret binding or user row was changed.
- Evidence: `evidence/run299-live-owner-d1-main-ci-and-preflight-regression-20261218-1730wib.md`.


## Run 299 final — Owner preflight metadata finding closed (2026-12-18T17:30:25+07:00)

- PR #117 merged as `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`; exact-head CI PASS and Codex review no findings. The D1 SELECT metadata guard now checks `rows_written===0`; PR #116 P1 thread is resolved.
- This does not initialize the Owner. Live D1 remains Owner=0 and owner_guard=0; Worker secret metadata still lacks `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`. Secret values were never read.
- Owner identity, credential issuance/custody and live Owner session acceptance remain NO-GO. No user/session/secret was changed.


## Run 299 final CI verification (2026-12-18T17:30:25+07:00)

- PR #117 fix merged as main `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`; exact-head CI and post-merge main push CI both SUCCESS; Codex review no findings; PR #116 P1 thread resolved.
- Owner provisioning/custody remains unresolved: live Owner=0, owner_guard=0; direct Owner and bootstrap secret bindings absent. No Owner or credentials were created.


## Run 299 follow-up — Member session/owner scoping and test coverage (2026-12-18T17:30:25+07:00)

- `src/index.js` lines 751–762 selects `biner_session` for Member and invokes `requireUser`; Admin Koin calls `requireKoinAdminUser` (107–115). `src/koin-engine.js` gates Member endpoints to role user and Admin endpoints to admin/owner (519–540).
- Create-round and account/round/ledger queries use authenticated `user.id`; round detail also constrains both round id and user id. A/B synthetic isolation tests (3 tests) reject foreign user_id query tampering for account/statistics, rounds and ledger; D1 integration tests cover cross-member round lookup and ledger reconciliation. Coverage of profile/notification A/B ownership is not demonstrated by these Koin-specific tests.
- Evidence: `evidence/run299-member-ui-api-route-map-20261218.md`.


## Run 299 follow-up — Owner bootstrap and A/B isolation QA closure (2026-12-18T17:30:25+07:00)

- CI-gated Wrangler integration test `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` (6 tests) runs with `CI=true`, applies the full migration chain to a temporary local D1, and uses synthetic Member A/B plus a synthetic 256-bit bootstrap key. Main push CI `50277591559` and PR #117 exact-head CI `50276955947` both passed.
- QA coverage verifies atomic rollback when Owner audit insert fails; successful singleton Owner claim; Owner session authorization; Koin Admin role separation; session recovery; second Member bootstrap rejected; rogue Owner without matching owner_guard rejected; cross-origin profile writes rejected; Member A cannot read/mark Member B notifications; forged profile `user_id` updates only the session owner. Separate tests cover notification runtime, portal cookie isolation, and Koin account/round/ledger A/B ownership.
- Bootstrap mode is clarified by `scripts/check-owner-secrets.mjs`: when Owner count is zero, `BINER_BOOTSTRAP_KEY` alone is the first-claim secret; paired `OWNER_USERNAME` + `OWNER_PASSWORD` are required after an Owner exists for direct login/recovery. A partial pair fails closed.
- Live production still has Owner=0, owner_guard=0 and lacks all three binding names; immediate first-claim blocker is missing `BINER_BOOTSTRAP_KEY`. No secret value read or changed; no Owner/user/session provisioned.
- Auth/account-isolation QA coverage is PASS for tested paths; production Owner readiness remains NO-GO. Evidence: `evidence/run299-owner-bootstrap-isolation-qa-20261218.md`.


## Run 300 — production Owner custody refresh (2026-12-18T17:58:31+07:00)

- Current Worker settings/secret metadata (names/types only) still contains ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and DB. BINER_BOOTSTRAP_KEY, OWNER_USERNAME and OWNER_PASSWORD remain absent; no secret values were requested or read.
- Production SELECT confirms owner_guard=0 and role counts admin=1/user=3; no Owner exists. The first-claim blocker is the missing BINER_BOOTSTRAP_KEY binding. Synthetic Owner claim/recovery and Member A/B isolation tests pass in CI, but production Owner readiness remains NO-GO.
- No user, Owner, credential, session or secret was provisioned or changed. Evidence: evidence/run300-live-d1-worker-source-recheck-20261218-1758wib.md.


## Run 300 — session-derived identity and A/B isolation revalidation (2026-12-18T17:58:31+07:00)

- currentUser() resolves the caller from the session cookie/token hash and sessions JOIN users; Owner sessions additionally require singleton owner_guard match. Route selection keeps Member/Admin/Owner cookies separate. Koin handlers require role=user for Member routes and admin/owner for Admin Koin routes; actor identity is always user.id/user.role from session.
- A/B regression coverage: Koin account/stats/round-list/ledger ignores foreign user_id query values; round detail returns 404 for foreign owner; notifications list/read is user-scoped and cross-user IDs return 404. Profile/password source binds user.id, but no dedicated A/B tampering test was found; mark profile coverage PARTIAL.
- Production Owner remains NO-GO: Owner count/owner_guard/active Owner/guard match are all zero; OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent from Worker binding names. Secret values were not accessed. Evidence: evidence/run300-owner-session-isolation-20261218.md.


## Run 300 — Owner bootstrap and release preflight readiness (2026-12-18T17:58:31+07:00)

- scripts/check-owner-secrets.mjs accepts only OWNER_USERNAME + OWNER_PASSWORD as a pair or BINER_BOOTSTRAP_KEY for first claim while owner_count=0. It reads names/types only and validates a fixed SELECT with rows_written=0. After an Owner exists, direct credentials are required; bootstrap key alone cannot recover it.
- Current production has no Owner, no owner_guard and none of the three required Owner secret bindings. Expected preflight result: OWNER_AUTH_MODE_NOT_CONFIGURED. The bootstrap route requires a 256-bit/64-hex key, dual rate limit and one atomic batch to create singleton guard, promote the first Member, issue Owner session, audit and revoke Member session.
- deploy.yml verifies exact audit branch HEAD, Gate 0 GO, backup/restore PASS and Worker rollback PASS before Owner preflight, migrations and deploy. Production release remains blocked by Owner preflight. Evidence: evidence/run300-owner-bootstrap-production-readiness-20261218.md.


## Run 301 — deployed v89 Admin Koin and Owner bootstrap session parity (2026-12-18T18:42:47.187+07:00)

- The deployed v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` is proven by 9/9 source-map SHA-256 matches. In v89 `src/index.js`, `sessionName` selects `biner_admin_session` for every `/api/admin/*` path and `biner_owner_session` for every `/api/owner/*` path before calling `requireUser` and `handleKoinRequest`.
- The v89 Koin handler accepts Admin or Owner roles, but an Owner authenticated only with `biner_owner_session` is not selected for `/api/admin/koin/*`; the Admin route path selects `biner_admin_session`. This is a restrictive route-compatibility gap, not evidence of an authorization bypass.
- Current main adds `requireKoinAdminUser`, which checks Admin session and then Owner session, and adds a first-claim exception for POST `/api/owner/bootstrap`. Those changes are not in deployed v89.
- Production Owner readiness remains NO-GO (prior read-only baseline: no Owner/owner_guard and required bootstrap bindings absent). No production Owner session was available or tested; this review is source-level only.
- External API consumers remain **BELUM DIKETAHUI** where callers are uninstrumented or omit identifying headers. Evidence: `docs/gate0/evidence/run301-api-external-consumer-compatibility-20261218.md`.
- No auth code, account, session, credential, secret, Worker, or D1 was changed in this run.


## Run 302 — Admin/Owner session dispatch parity (2026-12-18T19:25:30+07:00)

- Production Worker v89 dispatcher selects `biner_admin_session` for every `/api/admin/*` route and `biner_owner_session` for every `/api/owner/*` route before `requireUser`. Therefore Admin Koin routes do not accept the Owner session at the dispatcher, and first-claim `POST /api/owner/bootstrap` requires an Owner cookie that cannot exist before the first claim.
- Current main fixes both dispatch paths: `/api/admin/koin/*` uses `requireKoinAdminUser` (Admin then Owner session); first-claim `POST /api/owner/bootstrap` uses the authenticated Member session unless an Owner cookie is already present. Handler additionally validates Owner credential pairing, 256-bit bootstrap-key format, dual rate limit, constant-time key match, and singleton Owner/guard constraints.
- Fresh Worker settings inspection shows D1 binding `DB` to production biner-db UUID. Existing secret binding names include Admin and Google credentials only; Owner/bootstrap secret names were not present. Secret values were not read.
- Read-only production D1 counts: Owner=0, owner_guard=0, Koin accounts/rounds/ledger/policies/batches=0; 28 migrations applied. No production QA account or Owner session was available.
- Task 066 source/session parity is PARTIAL. Production Owner readiness remains NO-GO; no credential/bootstrap mutation or auth code change occurred.
- Evidence: `evidence/run302-api-route-compatibility-20261218.md`.


## Run 302 — rate-limit and request-origin security delta (2026-12-18T19:32:00+07:00)

- Deployed v89 authentication throttling uses one key per IP/identifier, 8 failures in a 900-second window, with a 900-second block. Current main uses dual IP+account keys and atomically blocks when either reaches the same threshold; current main also adds same-origin checks for mutating methods. These main-only protections are not active on v89.
- Neither source emits `Retry-After`; neither has explicit OPTIONS/CORS allow handling. Current main blocks cross-site mutations with 403 `CROSS_ORIGIN_FORBIDDEN`; deployed v89 lacks this guard.
- Existing auth tests cover role-separated sessions but no explicit 429 threshold, OPTIONS, CORS, or Retry-After regression was found.
- Evidence: `evidence/run302-api-error-retry-20261218.md`.


## Run 308 — current-main Owner QA vs production state (2026-12-18T22:24:00+07:00)

- PR #125 is merged into main at `a50563416a4ae7a969aeba8c26a7555a7058b4a5`. Its exact-head CI #1924 passed 412/412 and adds four-way concurrent Member Owner bootstrap regression on isolated Wrangler local D1. Main push CI #1925 also passed 412/412; deploy skipped.
- Production D1 currently has users roles admin=1/user=4/owner=0 and `owner_guard`=0. Worker v89 has no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding names.
- PR #102 remains OPEN/unmerged and currently unmergeable; base is stale and independent security review is absent. Do not count its old CI as current-main evidence.
- Current-main race QA closes only the regression test gap; it does not provision Owner or update production Worker v89. Production identity/custody and guarded Owner preflight remain NO-GO.
- No account/session/secret/Owner mutation occurred.



## Run 311 — Owner singleton, secret metadata and candidate status (2026-12-19T01:38:10+07:00)

- Production D1 aggregate roles: Admin=1, user=4, Owner=0; owner_guard=0. Koin accounts/ledger/rounds/policy versions/batches are 0 rows. No PII rows were emitted.
- Worker v89 secret metadata only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Secret values were not accessed.
- Candidate PR #126 adds fail-closed guard-bound Owner login, no implicit Owner create/adopt on login, first-claim bootstrap via authenticated Member session + bootstrap key + credential pair, same-origin mutation checks, and pre-lookup dual rate limiting. Wrangler/local-D1 tests cover concurrent singleton claim and rejected states.
- PR #126 head `ec84cb4298041172266f5a7a3965c30c110c8af1`, draft/open, mergeable, 40 ahead/0 behind current main. Exact-head CI #50362463950 still in progress; no independent review. PR #102 remains 82 ahead/15 behind and non-mergeable.
- Production Owner identity, approver, custodian, reset/revoke authority, and Member-to-Owner identity mapping remain BELUM DIKETAHUI. No Owner or secret was provisioned.
- Gate 0 Owner readiness remains NO-GO. Evidence: `docs/gate0/evidence/run311-owner-zip-authority-20261219.md`.


## Run 311 follow-up — Owner candidate exact-head CI (2026-12-19)

- PR #126 candidate head `7e7751f7ac9e41be4660331aab0a42514903ec99` is 48 ahead / 0 behind current main, draft/open, mergeable=true.
- Exact-head CI `50364024468` SUCCESS: 412/412 tests pass; source pack, dependency install, and full isolated local D1 migration history pass. Deployment job skipped.
- This is automated regression evidence, not independent security review. Production Owner identity, custodian, approver, recovery authority and Owner secret bindings remain BELUM DIKETAHUI/absent. No Owner provisioning occurred.


## Run 312 — active Worker Owner guard discrepancy

- Production Worker v89 `currentUser` does not verify `owner_guard` or enforce exactly one Owner. Its `ensureControlUser` can create an Owner when Owner secrets are configured; the active bootstrap route uses separate D1 statements for guard, role, and audit.
- Worker settings do not contain `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`; production currently has Owner users 0 and `owner_guard` rows 0. Secret values were not read.
- Current main `currentUser` checks the singleton guard, but its Owner control-login helper still has an auto-create path. Candidate PR #126 requires a pre-existing matching guard and includes concurrent bootstrap tests.
- PR #126 is draft/open; exact-head CI #1984 passed 412/412 and deployment was skipped. No independent security review or Owner custodian/approver/recovery authority is recorded.
- D1 has no trigger referencing `owner_guard`; enforcement depends on Worker code. Production v89 is not aligned with current source.
- Evidence: `evidence/run312-live-worker-v89-koin-admin-write-surface-20261219-0156wib.md`.



## Run 314 — deployed Owner bootstrap and session gate recheck

- Deployed Worker v89 `currentUser()` does not enforce `owner_guard` or exactly-one-Owner consistency. Its `/api/owner/*` route selector assigns `biner_owner_session` to `/api/owner/bootstrap` as well, so first bootstrap requires an Owner session before the first Owner exists.
- Worker v89 binding metadata has no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`; production has 0 Owner rows and 0 `owner_guard` rows. First-claim Owner bootstrap is therefore deadlocked in the deployed version.
- Deployed v89 performs guard insert, role update, and audit as separate D1 writes; it does not use an atomic batch for the first claim.
- Current main has owner_guard verification in `currentUser`, dedicated Admin/Owner session routing, Member-session routing for first bootstrap, and a single `env.DB.batch(statements)` for guard/role/session/audit. Source is not yet deployed.
- PR #126 exact head CI passed 412/412 with the real Wrangler + isolated local D1 Owner bootstrap/recovery and concurrent first-claim tests enabled by CI. PR remains draft, with automated review findings and no independent human security approval.
- Owner identity/custodian, approval authority, recovery authority, and production secret provisioning remain BELUM DIKETAHUI. No Owner was provisioned.
- Evidence: `evidence/run314-owner-bootstrap-koin-write-gate-20261219-0327wib.md`.


## Run 314 D1 enforcement follow-up

- Read-only inspection of `sqlite_master` confirms `owner_guard` has `singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1)` and `owner_user_id TEXT NOT NULL REFERENCES users(id)`.
- No D1 trigger SQL references `owner_guard`; current DB enforcement of the Owner/session relationship therefore depends on Worker code, not a database trigger. Owner rows and guard rows remain 0/0. Query metadata reports `rowsWritten=0`.

## Run 315 — authenticated Member Koin ownership and Owner/session recheck (2026-12-19T04:30:54+07:00)

- Reopened the authoritative ZIP; SHA-256 matched and 64/64 manifest entries passed hash/size verification.
- Current main `src/index.js:82–98` derives identity from the session token hash joined to `sessions.user_id` and `users.id`. Owner sessions require an exact `owner_guard` match and exactly one Owner role. `routeApi` passes this session-resolved actor to the Koin handler.
- `handleKoinRequest` rejects non-Admin/non-Owner callers on Admin Koin routes and rejects non-Member callers on Member Koin routes. Member account/statistics, round list/detail, and ledger handlers bind the authenticated `user.id`; round detail filters both ID and owner. Profile and notification handlers also bind the session actor.
- Existing tests cover profile session ownership, notification A/B isolation, and foreign round-detail 404. A new candidate-branch regression test (commit `57532ec17833209006161ac7396cfc0887742efc`) now checks account, rounds, and ledger ignore `?user_id=member-B` when the authenticated actor is `member-A`.
- Exact-head CI `50393069095` was IN_PROGRESS at the audit snapshot. The previous candidate head passed 412/412; that does not certify the new commit. Production Koin A/B runtime testing remains BELUM DIKETAHUI because production Koin accounts/ledger/rounds are empty.
- Worker settings still expose no Owner credential/bootstrap-key binding names. Production has zero Owner and zero `owner_guard` rows. The deployed Worker bundle fetch was truncated before route dispatch; deployed v89 parity remains unresolved. See `evidence/run315-owner-session-koin-account-isolation-20261219-0430wib.md`.
- All D1 checks were SELECT-only (`rowsWritten=0`, `changed_db=false`). No production or public/auth changes.

## Run 315 follow-up — exact-head CI closeout (2026-12-19T04:30:54+07:00)

- Candidate PR #126 commit `57532ec17833209006161ac7396cfc0887742efc` exact-head CI run `50393069095` completed **SUCCESS**.
- Validation job `155475850268`: source packaging PASS; dependencies installed; full D1 migration history applied to an isolated local database PASS; `npm run check` PASS; `npm test` PASS.
- Test totals: **413 passed, 0 failed, 0 skipped, 0 todo**. The new authenticated-owner regression test is included in this 413-test run.
- Deployment job `155477839075` was **SKIPPED**. No Worker or production deployment occurred.
- This closes the candidate source-level test for Member account, rounds-list, and ledger requests ignoring a client-supplied foreign `user_id`. It does not substitute for a live two-account production/QA D1 exercise.
- PR #126 remains draft/open. The automated P2 payout/config runtime mismatch remains unresolved; the P1 evidence-link thread is outdated but still unresolved. No independent human security review is recorded.
- Gate 0 remains **NO-GO** for Owner production custody/session parity, live A/B Koin runtime isolation, payout/BATCH_QUOTA/stake reconciliation, public HTTP/screenshot baseline, and restore/rollback rehearsal.



## Run 317 — deployed Owner/Koin Admin session parity (2026-12-19T06:22:09+07:00)

The v89 Worker source map exactly matches commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, not current `main`. Deployed `src/index.js` has no `requireKoinAdminUser` function and no `owner_guard` predicate inside `currentUser`; current `main` defines the dedicated resolver and checks `owner_guard` in `currentUser`. The deployed version metadata exposes only Admin username/password, D1, and Google OAuth binding names; no Owner/bootstrap binding name is present. Secret values were not read.

Production D1 reports one Admin and four Member accounts, zero Owner rows, and zero `owner_guard` rows. No production account/session was changed. This source drift keeps Owner/Koin Admin session parity critical and unverified in the live Worker. Evidence: `evidence/run317-worker-source-provenance-get-readonly-20261219-0622wib.md`.


## Owner QA evidence from exact-head CI #50410138471

The successful 413-test run also passed these source/QA checks on candidate head `9c230c5da618577345e3b65f8ec7417e8fa606a2`:

- Test #82: Owner sessions require an exact `owner_guard` binding.
- Test #85: Owner bootstrap batches guard, role, session, and audit writes.
- Test #87: Owner session rejects singleton drift.
- Test #195: Owner bootstrap/recovery use real Wrangler Worker plus isolated local D1 batch semantics.
- Test #196: concurrent Member bootstrap claims exactly one Owner singleton.
- Test #197: Owner control login requires an already claimed singleton and never provisions/adopts Owner rows.
- Test #121: Member ownership reads ignore client `user_id` and all Koin GET endpoints remain read-only.

These are candidate/local-QA results only. The live v89 Worker source is still the older commit identified above, and the deployed version has no Owner username/password binding names. They do not prove production Owner activation or live account isolation.


## Run 318 — Admin/Owner Koin session-role boundary (2026-12-19T07:29:43+07:00)

- Current main and the candidate both resolve sessions from the token hash joined to `sessions.user_id`; Owner sessions additionally require exactly one Owner and a matching `owner_guard` row.
- Candidate `requireKoinAdminUser` previously returned any resolved user from `biner_admin_session` without checking that the role was Admin. The Koin engine already rejected roles outside `admin|owner` for the entire `/api/admin/koin/*` prefix, so this was defense-in-depth hardening, not a proven privilege escalation.
- Candidate commit `3faf91602cb2b0864df40fc11b8fdb8ba6fc46e1` now enforces Admin role on the Admin cookie and Owner role on the Owner cookie, returning 403 for a valid session in the wrong role namespace and 401 when no valid session exists.
- Candidate integration test commit `c577c2bc6d83ba0f8801081df416bcee86d651f2` adds a synthetic Admin session and checks correct Admin/Owner cookies plus Admin-in-Owner, Owner-in-Admin, Member-in-Owner, and Member-in-Admin cookie mismatch cases. The test uses isolated local Wrangler/D1 only.
- Exact-head CI `50418365147` was IN_PROGRESS at capture; no final test result is claimed.
- Production Worker remains v89/100% on source older than current main. Live secret metadata confirms only Admin and Google OAuth names; Owner username/password/bootstrap names are absent. Production D1 has Owner 0 and owner_guard 0, with 1 active Admin and 4 active Members. Koin account/ledger/round/policy rows remain 0.
- Owner identity, approver, custodian, and recovery authority remain BELUM DIKETAHUI. No Owner provisioning or secret write was attempted.
- Evidence: `docs/gate0/evidence/run318-owner-admin-session-role-parity-20261219-0729wib.md`.
- Production Worker, D1, sessions, users, secrets, public/auth pages, and traffic unchanged.


### Run 318 verification closeout

- Candidate source/test exact head `c577c2bc6d83ba0f8801081df416bcee86d651f2` passed Actions run `50418365147`: 413/413 tests, 0 failed/skipped; local D1 migration history applied in isolated QA; deploy skipped.
- Role-to-cookie regression matrix is included in the Wrangler/D1 integration suite. Production Worker v89 has not received this candidate change.
- Production secret metadata still has no Owner username/password/bootstrap-key names; Owner and `owner_guard` rows remain 0/0. Owner custody remains BELUM DIKETAHUI.


## Run 322 — production Owner custody and secret binding recheck (2026-12-19T08:37:45+07:00)

Fresh production SELECT-only state: Owner rows 0, owner_guard rows 0, active Owner rows 0, Owner sessions 0; no trigger SQL references owner_guard. All statements report rows_written=0 and changed_db=false.

Worker v89 version metadata exposes only ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and DB. The required Owner names OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. With an uninitialized Owner singleton and no Owner secret names, `resolveOwnerAuthMode` returns `OWNER_AUTH_MODE_NOT_CONFIGURED`. No secret values were read.

Current main has an isolated Wrangler/D1 bootstrap path and exact owner_guard session checks; CI tests #82/#85/#195/#217/#220–223 pass. This proves QA logic only. Production Owner custody remains absent.

Evidence: `evidence/run322-owner-custody-source-parity-20261219.md`.



## Run 323 — deployed source and A/B ownership acceptance (2026-12-19T08:58:26+07:00)

- Cloudflare read-only script download and source-map inspection identifies deployed v89 source blobs: `src/index.js` Git blob `10ba2752bc426e1678fba64361c849df13e9471e`; `src/koin-engine.js` Git blob `4affc928b4700af7db2c58a5f0486c3e5c7fb45f`. Both match commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, not current main.
- Deployed v89 `currentUser` resolves the user from hashed session token joined to `sessions.user_id`, but its query has no `owner_guard` predicate. `biner_owner_session` exists as a cookie name; dedicated `requireKoinAdminUser` is absent. Current main has the owner_guard predicate and dedicated resolver.
- v89 Member Koin handlers use `user.id` from the resolved session for account, round list, detail and ledger filters. Round detail checks both `id` and `user_id`. No Member Koin query in the inspected handler accepts a client-supplied owner ID.
- Production Koin accounts, rounds and ledger are all empty. Therefore no real A/B account pair exists for production/QA HTTP acceptance. Owner/owner_guard counts remain 0/0 per the latest prior read-only Owner audit; this run did not provision or inspect personal records.
- Synthetic SQLite reproduction based on deployed D1 DDL/trigger definitions passed 14/14 assertions: A/B account/round/ledger isolation, cross-owner resource ID rejection, settlement isolation, one-time settlement and reconnect persistence. This is source/schema-level QA only, not a live Worker integration test.
- Owner identity, approver, primary/backup custodian and recovery authority remain BELUM DIKETAHUI. No credentials or secret values were read. No user/session/secret, Worker, D1, public or auth changes.

---

## Run 331 — Owner and role-bound CSRF recheck — 2026-12-19T12:39:52+07:00

- Current main HEAD `a50563416a4ae7a969aeba8c26a7555a7058b4a5` contains Owner singleton/atomic bootstrap source, but production Worker v89 settings expose only secret names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner bootstrap names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` were not present. No secret values were read.
- Live production role aggregate: 1 active Admin, 4 active Members, 0 Owner; `owner_guard=0`. Owner bootstrap/ownership acceptance is therefore not live.
- Main `currentUser` still lacks cookie-namespace-to-role binding and strict missing-context CSRF enforcement. PR #128 candidate adds expected role checks for Member/Admin/Owner session cookies and rejects mismatched Origin, same-site sibling Fetch Metadata and missing context for cookie-authenticated unsafe methods.
- Added regression coverage for Admin and Owner cookie namespaces: sibling-origin and missing-context requests must return `CROSS_ORIGIN_FORBIDDEN`; same-origin requests must pass the context guard and reach their existing non-mutating locked/validation response; admin/owner counts must remain unchanged.
- PR #128 head `d3e8e6b3851ab07870d5c301d2adb86dcb5be7fc`; Actions run `50449615835` SUCCESS, 412/412, 0 skipped, production deploy SKIPPED. PR remains OPEN/DRAFT; review list and review threads are empty. Candidate not accepted for production.
- Production authentication, secrets, Owner provisioning and user rows were unchanged. Gate 0 Auth/Ownership remains NO-GO until candidate review, merge/QA, Owner bootstrap custody and live A/B resource-tampering acceptance are evidenced.


## Run 332 Owner/Admin transaction review (2026-12-19T13:37:59+07:00)

- Production D1 still has 0 Owner rows and 0 owner_guard rows; Worker v89 settings have no Owner-specific credential/secret binding. Owner bootstrap and production Owner session remain BELUM DIKETAHUI/unavailable.
- PR #128 candidate source review found that a rejected last-Admin freeze could still revoke sessions after the guarded UPDATE failed. Candidate fix makes session deletion conditional on the preceding successful audit insert; regression asserts status/session/audit preservation.
- The permanent Admin disable path also had a pre-check race. Candidate now guards the UPDATE atomically against the active-Admin count and conditions audit/session revocation on successful UPDATE; regression issues concurrent disable requests and asserts exactly one succeeds, one active Admin and one session remain, and no false audit is written.
- Latest candidate head db505f6d27533e3fd8092bd7625d5845ea08834d has no fresh CI run; previous head 47874e52270c93d5f6d2e48288f7a386b6784948 passed 412 tests. Independent security review pending. PR #128 is draft, mergeable=false, behind main and still carries the obsolete koin-topup-detail route in src/ui.js; it must be synchronized before merge.
- No production Owner provisioning, credential/secret changes, auth changes or user mutations occurred.

## Run 332 addendum — current-main security candidate PR #133 (2026-12-19T13:41:23+07:00)

- PR #128 closed without merge because it was stale and its UI would reintroduce koin-topup-detail.
- PR #133 is based on current main 0585fea76ab3b957595946a0a293020cf2a555dc and is mergeable. Head 64bc337408a020ec180f28a952bcc0f83ab59c36; exact-head CI 50455665456 in progress.
- PR #133 carries role-bound session cookies, same-origin CSRF checks, Admin Member query isolation, Owner Admin freeze/reactivate and atomic permanent-disable guards. It preserves the current main Top Up disabled/detail-route removal.
- New local regression asserts rejected last-Admin freeze preserves sessions and audit state; concurrent permanent disable allows exactly one close and retains one active Admin session. These new assertions remain unverified until exact-head CI completes.
- Independent security review pending. Production Owner/owner_guard remain 0; no Owner provisioning or production auth change.


## Run 333 PR #133 and production Owner readiness — 2026-12-19T14:31:57+07:00

- PR #133 exact head after test-only fixes: `50b76fce38fc671536626c97af86f3f7caae3da6`; base main `0585fea76ab3b957595946a0a293020cf2a555dc`; 13 commits ahead, 0 behind.
- Previous exact-head run #2124 failed two test cases. The test-only correction now checks the batched `auditStatement` path and seeds fresh sessions for both Admin accounts in the concurrent-disable integration case. Latest run #2125 / `50460443687` is IN_PROGRESS; no merge approval is inferred.
- Independent security review remains pending. Production still has 0 Owner rows and `owner_guard=0`.
- Cloudflare secret-name inventory contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; no Owner credential secret is bound. Values were not read.
- Production Member/Admin A/B resource-tampering acceptance and Owner bootstrap/custody remain unverified.
- Evidence: [Run 333](`docs/gate0/evidence/run333-pr133-test-repair-live-d1-market-20261219.md`).


## Run 333 final PR #133 validation — 2026-12-19

- PR #133 latest head `50b76fce38fc671536626c97af86f3f7caae3da6`: exact-head CI #2125 SUCCESS, 423/423 tests, 0 failed, 0 skipped; production deploy skipped.
- Test-only changes corrected the batch-audit static assertion and concurrent Admin session fixture. The prior P1 review thread is replied to and resolved. No runtime code was changed in these two commits.
- A fresh Codex re-review was requested on the latest head; no new review result had arrived at capture. Independent security review remains pending, so PR #133 is not merge-approved.
- Production Owner row/guard remain 0; Owner credential secret names remain absent.
- Evidence: [Run 333](`docs/gate0/evidence/run333-pr133-test-repair-live-d1-market-20261219.md`).


## Owner bootstrap secret contract — source verification

- PR #133 source and `scripts/check-owner-secrets.mjs` require the exact Owner secret names: `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`.
- When no Owner exists, the preflight accepts either the direct credential pair or a bootstrap key. Once an Owner exists, direct `OWNER_USERNAME` + `OWNER_PASSWORD` are required for subsequent login/recovery; the bootstrap key alone is not a recovery credential.
- Current deployed Worker secret inventory contains none of those three names. Production Owner count and owner_guard remain zero. The preflight script reads secret names/types only and runs a fixed SELECT for singleton counts; secret values are never accessed.


## Run 334 — Owner readiness and exact-head review status — 2026-12-19T15:31:21+07:00

Cloudflare Worker secret inventory was read for names/types only. Present: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Absent: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. Secret values were not requested or exposed. Production D1 still has zero Owner rows and zero `owner_guard` rows; role counts are one active Admin and four active Members.

PR #133 candidate head `50b76fce38fc671536626c97af86f3f7caae3da6` passed exact-head CI run #2125 with 423/423 tests. General Codex review on that exact head reported no major issues. A separate explicit Codex security review was requested on 2026-12-19 and remains pending at this checkpoint. Candidate Owner bootstrap uses a single D1 batch to bind `owner_guard`, promote the first Member, issue the Owner session, write audit, and revoke the former Member session; its local D1 integration tests include rollback on audit failure and second-Member rejection. This is candidate-source/local-QA evidence, not deployed production proof.

Production Owner readiness remains **NO-GO** because the required secret names are absent and provisioning is not permitted during Gate 0. Full evidence: [Run 334](evidence/run334-execution-evidence-20261219.md).

 
## Run 334 continuation — Admin reactivation race found and patched — 2026-12-19T15:37:00+07:00

Codex review of PR #133 identified a P2 race: an Admin login could pass the ACTIVE check before freeze, insert a session after the freeze batch revoked existing sessions, then become valid again when the account was reactivated.

Candidate fix on PR #133 head `9d694e6d04e449d79a2ebb21fc19cd97c5326073`:
- Reactivation now batches the guarded FROZEN→ACTIVE update, `ADMIN_UNFROZEN` audit insert, and `DELETE FROM sessions WHERE user_id=? AND changes()=1`.
- Added static regression asserting session revocation is in the reactivation batch.
- Added real Wrangler/local-D1 reproduction: freeze Admin, insert a synthetic late session (models the in-flight login race), reactivate, assert zero sessions remain and the late token receives 401.
- PR #133 exact-head CI run #2131 is IN_PROGRESS at this checkpoint. Security re-review requested; no pass claimed.
- Production Owner remains absent and required Owner secret names remain absent. No production changes.

 
## Run 334 continuation — latest PR #133 head and CI — 2026-12-19T15:39:21+07:00

The latest PR #133 head is now `1a64f12f3dabd572bcdcec491eca711aeb346c40` (17 commits). The source fix, static regression and D1 integration race reproduction are all included. Exact-head CI run #2133 is IN_PROGRESS. A fresh `@codex review` request was submitted against this exact head; no re-review result is claimed yet.

 
## Run 334 continuation — active Worker v89 auth parity — 2026-12-19T15:42:30+07:00

The deployed v89 source map confirms the Worker includes `/api/owner/bootstrap` and Owner secret names, but does not contain the Origin/Sec-Fetch-Site CSRF guard or PR #133 role-bound cookie/session logic. PR #133 remains open and its fixes are not in v89. Owner secrets are absent; Owner=0 and owner_guard=0. Exact bundle hash and module parity are in [Worker v89 source parity](evidence/run334-worker-v89-source-parity.md). This is a critical production security/Owner blocker.


## Run 335 — auth generation candidate and production parity — 2026-12-19T15:54:47+07:00

- PR #133 candidate b9727f93d18ed4c63d050b08ce92c53c6adb73a1 adds auth_epoch to users/sessions through migration 0034, requires session insertion to select an ACTIVE user at the same auth epoch captured during credential verification, and checks sessions.auth_epoch=users.auth_epoch during current-session resolution.
- Candidate source increments auth_epoch on password change, Owner promotion, Member status change, Admin freeze/reactivation and Admin disable. This prevents a login that began before a freeze/reactivation transition from inserting a valid session afterward.
- Regression updates: tests/auth-runtime.test.mjs models auth_epoch-aware D1 session creation/resolution; tests/google-auth.test.mjs expects generation-bound session insertion; tests/google-owner-recovery.test.mjs models Owner session epoch; tests/owner-bootstrap-wrangler-d1.integration.test.mjs seeds current-epoch Admin sessions and tests a stale pre-freeze login attempting insertion after reactivation.
- PR #133 exact-head CI #2144 / 50468299860 is IN_PROGRESS; independent security review is pending. No pass is claimed.
- Production D1 remains at migration 0028 and has no auth_epoch columns; Worker v89 is unchanged and does not include the candidate changes. Owner/owner_guard remain 0/0; Owner secret binding names are absent.
- Auth/Owner Gate 0 remains NO-GO until candidate review/CI, controlled Owner bootstrap rehearsal, production parity and live ownership acceptance are evidenced.


## Run 335 continuation — PR #133 exact-head CI pass — 2026-12-19T16:04:30+07:00

- PR #133 head b9727f93d18ed4c63d050b08ce92c53c6adb73a1; Actions run #2144 / 50468299860 SUCCESS. Source pack, full isolated D1 migration history, npm run check, and npm test all passed; 424/424 tests, 0 failures, 0 skipped. Production deploy job SKIPPED.
- The passing head includes the auth_epoch session-generation guard and the post-reactivation stale-login issuance regression. Independent security re-review is still pending; the active P2 review thread is not marked resolved.
- Production D1 users/sessions still lack auth_epoch; migration 0034 is not live. Worker v89 is unchanged. Auth/Owner remains NO-GO.


## Run 335 continuation — isolated Owner bootstrap acceptance — 2026-12-19T16:10:00+07:00

- PR #133 exact-head CI #2144 applied the full migration history to isolated local D1 and passed the Owner bootstrap Wrangler/D1 integration suite as part of 424/424 tests.
- Synthetic local Owner bootstrap and session-generation acceptance is now covered on the candidate branch; this is not production Owner provisioning or live Owner identity/custody evidence.
- Production Worker v89 still lacks Owner secret bindings; production Owner and owner_guard are 0/0; users/sessions lack auth_epoch. Migration 0034 is not live.
- Auth/Owner Gate 0 remains NO-GO pending independent security review, production parity and controlled live ownership acceptance.


## Run 336 — PR #133 latest-head security review and production Owner parity — 2026-12-19T16:24:29+07:00

- PR #133 latest candidate head: f19e46144e30ba2534390da56961a46a697ecd06, OPEN/UNMERGED. Exact-head CI #50470936313 is QUEUED; the previous 424/424 result applies only to older head b9727f93d18ed4c63d050b08ce92c53c6adb73a1.
- New review finding: Owner Admin creation previously inserted the user row and ADMIN_CREATED audit in separate D1 operations. A failure of the audit insert could leave an unaudited Admin and a failed response. Candidate fix commits the user insert and conditional immutable audit statement in one D1 batch; concurrent duplicate email returns 409. Added a local Wrangler/D1 regression using a synthetic audit trigger failure and verifying both account and audit rows remain absent.
- Existing role-bound cookies, Owner singleton check, CSRF request-context guard and auth_epoch generation checks remain present in the candidate. currentUser checks sessions.auth_epoch=users.auth_epoch; session issuance conditionally selects only ACTIVE users at the epoch captured during credential verification. All sessionForUser call sites in the inspected candidate pass the account auth_epoch.
- Fresh @codex security review requested for latest head through PR comment #7864657585. No latest-head receipt/approval yet. Previous no-major-issues review is tied to older head b9727f93d1.
- Production D1 is migration 0028 and lacks auth_epoch on both users and sessions; migration 0034 is not live. Owner=0 and owner_guard=0. Worker secret-name inventory has Admin and Google names only; Owner username/password/bootstrap names absent. No secret values read.
- Production auth/Owner parity is therefore NO-GO. Synthetic local Owner bootstrap tests do not prove a live Owner identity or production secret custody.
- Production D1 reads only; rows_written=0; changed_db=false. No production auth/user/session/secret or Worker mutation.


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


## Run 337 — password-change generation race correction — 2026-12-19T17:30:26+07:00

- Source audit of PR #133 head f19e461 found that /api/profile/password updated auth_epoch, then performed a separate SELECT to obtain the session generation. A concurrent account transition between those operations could cause the earlier request to adopt a newer generation.
- Candidate source now uses UPDATE users ... RETURNING auth_epoch and passes the exact returned epoch to sessionForUser. Conditional session insertion fails if any later transition advanced the generation.
- Added real Wrangler/local-D1 regression using a synthetic AFTER UPDATE trigger to advance the generation after the password mutation. The stale request must return SESSION_GENERATION_CHANGED and issue no session; a subsequent login with the new password must succeed at the current generation.
- Candidate head: 272b2550f60b783ef6a7785cf546c5e4d7429df6. CI #50476947096 is QUEUED; acceptance is pending. Fresh code/security review requested in PR comment #7865483440; no receipt yet.
- Previous general Codex review of f19e461 reported no major issues, but it is not a separate explicit security-review approval.
- Production D1 users/sessions still lack auth_epoch; Owner=0 and owner_guard=0; migration 0034 remains candidate-only. No production auth mutation. Gate 0 auth/Owner remains NO-GO.


## Run 337 continuation — unresolved inline review threads — 2026-12-19T17:30+07:00

- PR #133 head 272b2550f60b783ef6a7785cf546c5e4d7429df6 remains under validation; CI #50476947096 is in progress. The new password-generation race regression has not yet been accepted by CI.
- GitHub review-thread inspection found three unresolved historical findings: P1 Admin-audit static assertion (PRRT_kwDOWLwST87GcWXo), P2 Admin reactivation/login race (PRRT_kwDOWLwST87GdQjK), and P2 stale login issuance after reactivation (PRRT_kwDOWLwST87GdVCS). Candidate replies describe fixes on older heads; these threads are not marked resolved. Exact-head CI/review must verify the fixes before resolution or merge.
- Codex general review of f19e461 found no major issues; explicit security review for current head 272b2550 remains pending.



## Run 338 — PR #133 current-head authentication status — 2026-12-19T18:27:04+07:00

- Current PR #133 head `56e146e797cb518d01d3069f8b0b8d98b1415fb8` is synchronized with current main (46 ahead, 0 behind).
- Exact-head CI #2160 / `50481030140` passes source packing, `npm run check`, the full migration chain in isolated local D1, and 428/428 tests. Production deployment skipped.
- Candidate `0034_auth_session_generation.sql` adds `auth_epoch` to users/sessions. `currentUser` binds cookie namespace to role and enforces session/user epoch equality. `sessionForUser` only inserts for ACTIVE user at the captured epoch.
- Password-change UPDATE includes the authenticated session epoch predicate and uses `RETURNING auth_epoch`; the local Wrangler/D1 test reproduces an intervening epoch advance and verifies no stale session is issued.
- Seven review threads are marked resolved. General review receipt on 56e reports no major issues. Explicit security review requested against 56e in PR comment `7866187604`; pending.
- Production Worker v89 does not include candidate migration 0034. Production users/sessions lack auth_epoch; Owner=0, owner_guard=0; Owner secret names are absent. No live Owner acceptance or production parity.
- Auth/Owner remains NO-GO. No production auth/user/session/secret mutation occurred.


## Run 339 — production Owner/auth generation parity — 2026-12-19T19:22:50+07:00

- Production D1 users/sessions lack `auth_epoch`; migration 0034 is in PR #133 only and is not merged/applied.
- Production aggregate roles: 1 ACTIVE Admin, 4 ACTIVE Members, 0 Owner; `owner_guard=0`.
- Live Worker settings contain Admin and Google secret binding names plus DB only. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent; values were not read. Owner bootstrap cannot be accepted as production-ready from current evidence.
- PR #133 head `56e146e797cb518d01d3069f8b0b8d98b1415fb8`: CI #2160 passed 428/428 and deploy was skipped; seven inline review threads resolved; general review no-major-issues receipt exists. Explicit security review was requested again in comment `7867030769` and remains pending.
- Evidence: `docs/gate0/evidence/run339-current-main-live-d1-auth-market-20261219.md`. No production auth/user/session/secret changes.


## Run 340 — live Owner/auth-generation configuration recheck (2026-12-19T20:26:15+07:00)

- Cloudflare Worker `biner` secret-binding metadata was read by name/type only. Present names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` or `TWELVE_DATA_API_KEY` binding name is present. Secret values were not read.
- Production D1 `PRAGMA table_info(users)` and `PRAGMA table_info(sessions)` confirm neither table has `auth_epoch`. Applied migration head remains 0028; migration 0034 is not live.
- Production user role counts remain 1 ACTIVE Admin, 4 ACTIVE Members, 0 Owner; `owner_guard` count 0.
- This confirms an environment/schema blocker, not a proven source defect. PR #133's Owner/auth-generation candidate remains non-production and cannot establish production Owner readiness.
- Both PRAGMA queries were read-only; `rows_written=0`. No production change occurred.


## Run 340 — candidate stale Admin write fence validation

- PR #133 candidate `d6c01ab80c9b4b7925509c5d33050e2b12814f88` now fences Global/Per User policy creation, Global pause/resume and manual provisioning against the actor's current ACTIVE status and captured auth_epoch in the protected SQL statement/transaction.
- Local D1 integration regression passes on exact-head Actions #2162: 428/428 tests; `npm run check` and full isolated migrations PASS. Production deploy SKIPPED.
- The P2 in-flight Admin write review thread is resolved. Explicit security re-review requested on exact head; formal receipt pending.
- Production still has no auth_epoch columns, Owner identity or Owner/bootstrap secret bindings. This candidate does not change production parity.


## Run 341 — control-login rate-limit ordering remediation — 2026-12-19T21:01:01+07:00

Current main/PR #133 source review found `controlLogin()` performed managed Admin PBKDF2 verification before `admitDualRateLimitAttempt()`. This allowed repeated requests for an existing managed Admin username to incur expensive password verification even when the rate limiter would reject the request. On successful control login, only the username key was cleared; the IP key continued accumulating.

A minimal non-production PR #133 candidate change moved the dual IP/username limiter ahead of managed-account lookup/password verification and clears both keys on successful authentication. Added regression coverage in `tests/owner-admin-management.test.mjs`.

- Candidate PR head: `ccdb4546fd6702b94c4e5223200d383e355a8dc5`.
- Worker source commit: `0e8034e1a1f213758cbd18b7a5ef468a8df7bd1c`.
- Test commit: `ccdb4546fd6702b94c4e5223200d383e355a8dc5`.
- Exact-head Actions validation run `50495983127` was IN PROGRESS at capture; no pass is claimed.
- PR #133 remains OPEN/UNMERGED; explicit security review remains pending.

This candidate is not deployed. Production still has Owner=0, `owner_guard=0`, no `auth_epoch` columns, and no Owner/bootstrap secret binding names. Auth/Owner remains NO-GO. Full evidence: [Run 341](evidence/run341-live-source-parity-control-login-market-licensing-20261219.md).

## Run 342 — production auth gap and candidate rate-limit repair

- Current main `currentUser()` resolves server-side session tokens but does not bind each cookie namespace to its expected role. The unsafe-request guard does not fail closed for missing request context or same-site sibling origin.
- Production D1 has no Owner and no `owner_guard` row; `users`/`sessions` lack `auth_epoch`. Production Owner readiness is NO-GO.
- PR #133 exact head `ccdb4546...` failed 3/429 tests because successful control login cleared the shared IP bucket and missing Admin configuration consumed an attempt. Fixed in candidate commit `696f9b4f0ef4b7e0b489d23f246167a55cacbfde`: preserve the shared IP quota and preflight missing Admin configuration before recording an attempt. New exact-head CI run `50499708022` was still in progress at capture.
- PR #133 has no independent APPROVED security review; candidate remains unmerged and undeployed.

## Run 342 supplemental — PR #133 exact-head test repair — 2026-12-19T21:42:36+07:00

- After source commit `696f9b4f0ef4b7e0b489d23f246167a55cacbfde`, Actions run `50499708022` reported 2 failures: the Owner Admin test block lacked a closing boundary and still expected both IP and username limiter keys to be cleared.
- Corrected `tests/owner-admin-management.test.mjs` in commit `6eb291df2c67f8d79d59b7b5d2059bd1f7144a85`. The test now verifies only the username limiter key is cleared after success and the shared IP quota remains. The missing-Admin-configuration preflight remains before attempt consumption.
- Exact-head Actions run `50500180376` was IN_PROGRESS at capture. No CI pass is claimed. PR #133 remains OPEN/UNMERGED with no independent APPROVED security review.
- The candidate branch is 52 commits ahead of current main and 0 behind; this confirms it includes current main but does not authorize merge or deployment.

## Run 342 supplemental — PR #133 auth candidate exact-head validation

- Candidate commit `6eb291df2c67f8d79d59b7b5d2059bd1f7144a85` passed Actions run `50500180376`: `npm run check` and `npm test` PASS, 429/429, 0 failures. The regression now verifies that successful control login clears only the username bucket and preserves the shared IP quota; missing Admin configuration returns before attempt consumption.
- Candidate branch is 52 commits ahead of current main and 0 behind. PR #133 is still OPEN/UNMERGED and has no independent APPROVED security review. Production Owner=0, `owner_guard`=0, and `auth_epoch` remains absent; this CI pass does not establish production Owner readiness.



## Run 343 — deployed auth and Owner parity (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- v89 source map proves deployed `currentUser()` does not enforce the `owner_guard` singleton, and deployed `routeApi()` contains no Origin / Fetch Metadata CSRF guard. Current main adds the Owner singleton check but still lacks fail-closed same-origin handling for missing Origin/same-site sibling requests.
- Production aggregate state: 0 Owner, 0 `owner_guard` rows, no Owner credential/bootstrap secret names, and no `auth_epoch` columns in users/sessions.
- PR #133 remains open/unmerged, head `6eb291df2c67f8d79d59b7b5d2059bd1f7144a85`, 52 commits ahead / 0 behind current main. Exact-head CI #2166 passed 429/429, but all recorded review states are COMMENTED; independent approved security review is still missing. Candidate migration 0034 is not live.
- Account A/B live ownership tests cannot be proven from production Koin data because Koin accounts, ledger and rounds are empty. Gate 0 remains NO-GO.



## Run 343 — deployed auth and Owner parity (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- v89 source map proves deployed `currentUser()` does not enforce the `owner_guard` singleton, and deployed `routeApi()` contains no Origin / Fetch Metadata CSRF guard. Current main adds the Owner singleton check but still lacks fail-closed same-origin handling for missing Origin/same-site sibling requests.
- Production aggregate state: 0 Owner, 0 `owner_guard` rows, no Owner credential/bootstrap secret names, and no `auth_epoch` columns in users/sessions.
- PR #133 remains open/unmerged, head `6eb291df2c67f8d79d59b7b5d2059bd1f7144a85`, 52 commits ahead / 0 behind current main. Exact-head CI #2166 passed 429/429, but all recorded review states are COMMENTED; independent approved security review is still missing. Candidate migration 0034 is not live.
- Account A/B live ownership tests cannot be proven from production Koin data because Koin accounts, ledger and rounds are empty. Gate 0 remains NO-GO.


## Run 344 supplemental — deployed auth_epoch absence confirmed

Production D1 schema inspection shows `users` and `sessions` both lack `auth_epoch`; Owner and singleton `owner_guard` counts are both zero. Koin accounts, ledger, rounds and policy versions are also zero. Therefore PR #133's migration-0034/session-generation fence is not active in production. All checks were read-only; rows_written=0; changed_db=false. Evidence: `evidence/run344-owner-koin-production-schema-readonly.md`.


## Run 344 — P2 exact-head security finding

Codex review receipt `6424915974` on PR #133 head `6eb291df2c67f8d79d59b7b5d2059bd1f7144a85` reported P2: Member Owner bootstrap is not bound to the authenticated session generation between `currentUser()` and the D1 batch. The stale request can promote a revoked Member and issue a fresh Owner session. Required fix: bind owner_guard claim and role promotion to captured `user.sessionAuthEpoch`; failed checks must leave no guard/session/audit rows. Regression tests were added in commit `bc0680487064727aafc1c7a4f8c2e42859c9127e`; CI #2167 is still running. Manual review also identified Owner Admin create/status/delete and Owner system POST writes lacking an atomic captured-epoch Owner predicate. Evidence: `evidence/run344-pr133-codex-review-p2.md`.


## Run 344 supplemental — reproduced and patched Owner session-generation race

Synthetic D1 regression CI #2167 reproduced a real stale Owner write: after Owner session revocation between `currentUser()` and the D1 batch, `/api/owner/admins/:id/status` still returned 200 and froze the target Admin. Candidate fix commit `0124fb50fcfda9bad6eebcf46a36495808dd308a` adds atomic current-Owner predicate checks to Owner Admin create/freeze/reactivate/permanent-disable and Owner system pause/resume, and binds bootstrap/recovery to captured session epoch. Current head `c223ab0a033a82e5589ff2103ddaaa64d251c629`; CI #2169 pending; exact-head Codex review requested. Evidence: `evidence/run344-pr133-owner-epoch-race-fix.md`.


## Run 344 supplemental — Owner race fix CI passed

Current PR #133 head `c223ab0a033a82e5589ff2103ddaaa64d251c629` passed CI #2169: `npm run check` and `npm test` **433/433**, including three synthetic stale-session race tests for Owner Admin freeze, Member Owner bootstrap and Owner session recovery. The Owner write SQL now binds the captured active Owner generation in the same D1 batch. Independent exact-head Codex review is still blocked by usage limit (request `7870862946`, response `7870866293`). PR remains open/unmerged; production Owner/auth_epoch parity is still absent. Evidence: `evidence/run344-pr133-owner-epoch-fix-validation.md`.


## Run 345 — PR #133 and live Owner/session recheck (2026-12-19T23:54:19+07:00; Asia/Jakarta)

- PR #133 remains OPEN/UNMERGED at head `c223ab0a033a82e5589ff2103ddaaa64d251c629`; base SHA `0585fea76ab3b957595946a0a293020cf2a555dc` is behind current main `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`.
- Latest candidate CI run `50513163390` passed validation; production deploy job was skipped.
- GitHub review state remains COMMENTED only, with 9 review threads unresolved and no independent APPROVED security review.
- Production D1 remains migration 0028; active Owner=0, owner_guard=0; users/sessions lack auth_epoch. Candidate migration 0034 is not live.
- Gate 0 auth/Owner remains NO-GO. Evidence: `evidence/run345-live-authority-worker-d1-20261219-2354wib.md`.

## Run 346 — Owner security candidate and production identity

- Production D1 still has 0 Owner rows and 0 owner_guard rows; active Worker v89 bundle does not contain `auth_epoch` or `requireKoinAdminUser`. Production Owner bootstrap/security parity is therefore not proven.
- PR #133 head `c223ab0a033a82e5589ff2103ddaaa64d251c629` is 55 ahead / 0 behind current main. Exact-head Actions #2169 / `50513163390` passed validation; production deploy skipped.
- The current candidate binds Owner guard claim and Member-to-Owner promotion to `user.sessionAuthEpoch`. `tests/owner-session-generation-race.test.mjs` includes a deterministic D1 batch-hook race proving stale Member generation cannot bootstrap Owner after `currentUser` resolves; expected 401 and zero guard/Owner/audit/session writes.
- Nine review threads are still recorded. The stale Member-bootstrap P2 thread is technically addressed but remains unresolved; no independent human security approval is recorded. PR #133 remains open/unmerged.
- Production Owner identity, credential custodians, bootstrap authorization and recovery authority remain BELUM DIKETAHUI. No Owner provisioning or secret mutation occurred.
