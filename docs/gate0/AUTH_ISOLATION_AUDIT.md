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
