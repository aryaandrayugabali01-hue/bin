
### Run 664 — Owner custody and session/assignment parity (2026-12-31T16:27:24.705+07:00)

- Production role aggregates: Owner ACTIVE 0; Admin ACTIVE 0 / non-active 1; Member ACTIVE 5 / non-active 11. `owner_guard` rows 0. No personal identifiers were selected.
- Active Worker v89 binding metadata (names/types only): `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`. Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent; no secret values were read.
- Production D1 has no `admin_user_assignments`, no `users.auth_epoch`, and no `sessions.auth_epoch`. Current-main `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81` has Owner bootstrap references but 0 `auth_epoch` and 0 `admin_user_assignments` occurrences. PR #170 candidate blob `461a31dd3958583c60d337c687b30e8943085800` contains the session-generation and assignment path.
- Candidate migrations `0035_auth_session_generation.sql` and `0039_admin_user_assignments.sql` are present only on PR #170's QA branch, not in production D1. Candidate Owner preflight script `scripts/check-owner-secrets.mjs` fails closed for the observed live binding set with `OWNER_AUTH_MODE_NOT_CONFIGURED`.
- Candidate Owner bootstrap accepts either direct Owner credential pair or a one-time bootstrap key for first claim; current production has neither. No Owner/Admin provisioning or secret mutation was performed.
- PR #170 remains Draft/open/unmerged at `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`; formal reviews=0 and requested reviewers=0. The primary connected identity is the PR author; the secondary connected identity has repository permission `none`. Independent review remains unproven.


### Run 665 — live Owner custody recheck

- Worker v89 active bindings contain only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`; Owner credential/bootstrap binding names are absent. Secret values were not read.
- Production roles remain Owner 0, active Admin 0, closed Admin 1, active Member 5, closed Member 11; `owner_guard`=0.
- Production schema still lacks `admin_user_assignments`, `users.auth_epoch`, and `sessions.auth_epoch`. PR #170 remains Draft/unmerged with no formal or requested independent review.
- Owner custody, Admin assignment and session-generation parity remain NO-GO. Evidence: `evidence/run665-restore-market-public-recheck-20261231.md`.

### Run 666 — live Owner credential custody recheck (2026-12-31T18:33:44+07:00)

- Cloudflare Worker secret metadata lists `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` only. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were never read.
- Production D1 Owner=0, `owner_guard`=0, active Admin=0. D1 is still migration 0028.
- Candidate `scripts/check-owner-secrets.mjs` declares the required Owner names and validates only binding name/type metadata. It fails closed with `OWNER_AUTH_MODE_NOT_CONFIGURED` for the current live state. Candidate tests cover direct credential mode, first-claim bootstrap-only mode, missing/partial secret pair, disabled Owner, invalid singleton state, and non-access to secret values.
- No Owner credential or bootstrap secret was provisioned or changed. Owner custody and first claim remain unresolved.
- PR #170 remains Draft/unmerged with zero formal reviews and zero requested reviewers. Evidence: `evidence/run666-live-cloudflare-d1-runner-market-recheck-20261231.md`.


## Run 667 — Owner custody and account aggregate recheck (2026-12-31T19:26:17+07:00)

- Live user aggregate: one Admin account is CLOSED; five Member accounts ACTIVE and eleven Member accounts CLOSED. No Owner row; `owner_guard`=0; active Admin=0.
- Live Worker secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` remain absent. Secret values were not read or changed.
- Candidate PR #170 source `scripts/check-owner-secrets.mjs` checks secret name/type metadata and Owner singleton state, failing closed when no Owner auth mode is configured.
- Candidate `src/index.js` around lines 1115–1130 places Admin creation, Admin audit, idempotent Global 50.00% PROBABILITY seed and policy audit in one `DB.batch`. Candidate integration test `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` around lines 1450–1641 covers first Owner claim, skipped Global seed with no Admin, failed Admin-audit rollback, successful first Admin seed and duplicate protection. Current exact-head CI rerun did not execute these tests; no new PASS is claimed.
- PR #170 remains open/Draft; formal review list returned zero submissions. Owner custody and independent review remain unresolved.
- Evidence: `evidence/run667-live-d1-owner-runner-recheck-20261231-1926.md`.


## Run 668 — Owner-first Admin source and live custody recheck (2026-12-31T20:30:14+07:00)

- Live D1 role aggregate: Owner=0; `owner_guard`=0; active Admin=0; one Admin is CLOSED. The `users` and `sessions` tables have no `auth_epoch`; `admin_user_assignments` is absent.
- Active Worker v89 binding names/types remain `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent; no secret values were read.
- Candidate PR #170 source `src/index.js` blob `461a31dd3958583c60d337c687b30e8943085800` contains Owner-session enforcement and first Admin creation with Admin audit plus Global 50.00% policy/audit seed. Candidate migration 0031 seeds only with an active Admin actor.
- Exact candidate unit checks for active-Admin-only Global seed passed locally (1/1). The full local Wrangler Worker / Owner-first-Admin workflow was inspected but not run; exact-head GitHub runner attempts failed before steps. Owner provisioning remains blocked by missing production Owner binding names and missing auth/assignment schema.
- PR #170 remains Draft/unmerged with no formal independent review recorded. Evidence: `evidence/run668-live-d1-owner-seed-batch-runner-recheck-20261231-2030.md`.


## Run 669 — active Worker Owner binding and candidate path review (2026-12-31T21:29:59+07:00)

- Cloudflare GET of active Worker settings and version metadata confirmed only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 binding `DB`. Owner credential/bootstrap names are absent; values were not read.
- Candidate PR #170 has two explicit Owner paths: direct credentials using `OWNER_USERNAME` + `OWNER_PASSWORD`, or Member-session bootstrap using `BINER_BOOTSTRAP_KEY`. Neither path is configured in active production Worker metadata.
- Candidate Admin provisioning source batches Admin row, Admin audit, Global 50.00% PROBABILITY policy seed and policy audit; candidate G0-537 workflow uses disposable local D1 and verifies Owner login, first Admin creation, Admin login and role boundary. This code is not deployed.
- Live D1 still has Owner=0, owner_guard=0, active Admin=0, and no `auth_epoch` or `admin_user_assignments`.
- Owner custody remains a critical NO-GO. No secret was read, created, changed or deployed. Evidence: `evidence/run669-live-owner-first-admin-runner-retry-20261231-2129.md`.


## Run 670 — Owner custody and production/candidate parity (2026-12-31T22:31:45+07:00)

- Active Worker v89 binding metadata contains `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`; `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- Production D1 still has Owner=0, owner_guard=0, active Admin=0, no `admin_user_assignments`, and no `auth_epoch` columns in `users` or `sessions`.
- Current main `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81` has Owner route references but no auth-generation or assignment references. PR #170 candidate blob `461a31dd3958583c60d337c687b30e8943085800` includes those paths and first-Admin/Global seed logic.
- Candidate source review confirms first-Admin insert, conditional Admin audit, Global 50.00% PROBABILITY seed and policy audit are batched. The Owner bootstrap integration test contains first-claim, audit-failure rollback, successful first-Admin seed and duplicate protection cases; exact-head end-to-end execution remains blocked before runner allocation.
- PR #170 remains Draft/open/unmerged and no independent reviewer is requested. Owner custody and production parity remain critical NO-GO items.

## Run 671 — live Owner custody and Admin isolation (2026-12-31T23:39:19+07:00)
Production D1 has 0 Owner rows, 0 owner_guard rows, 0 ACTIVE Admins and 1 CLOSED Admin. admin_user_assignments is absent; users.auth_epoch and sessions.auth_epoch are absent. Live Worker secret metadata contains no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY names (values were not read). Deployed Worker v89 bundle contains Owner login/bootstrap code but has no auth_epoch or admin_user_assignments logic. Candidate PR #170 adds Owner auth generation, Admin–Member assignment guards and assignment-scoped Admin Koin queries; candidate Owner/Admin integration tests exist, including fail-closed D1-0028 coverage. PR #170 remains Draft with 0 reviews and 0 review threads. Production Admin A/B isolation is not evidenced and remains a critical NO-GO.


### Run 673 — Owner and Admin custody recheck (2027-01-01T01:31:17+07:00)

- Active Worker settings expose binding names/types only: `ADMIN_PASSWORD` (secret_text), `ADMIN_USERNAME` (secret_text), `GOOGLE_CLIENT_ID` (secret_text), `GOOGLE_CLIENT_SECRET` (secret_text), and `DB` (D1). No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present; secret values were not read.
- Production D1 role/status aggregate: admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11; Owner=0; `owner_guard`=0. `admin_user_assignments` is absent; `users.auth_epoch` and `sessions.auth_epoch` remain absent.
- PR #170 remains Draft at `6e71ff09bbf31cba2a3dacb3bb543d03a45d0573`, with no independent formal review recorded. Owner custody and Admin A/B isolation remain critical NO-GO items. No account or secret was provisioned or changed.

## Run 674 — PR #170 Owner/auth-generation/Admin assignment source review (2027-01-01T02:32:06.452+07:00 Asia/Jakarta)

- PR #170 exact head: `f27ce70fe7a79b5126e4912f65871a9e920fff62`; source files and candidate integration tests inspected.
- Owner direct credential path requires `OWNER_USERNAME` + `OWNER_PASSWORD`; alternative first-claim path requires a 256-bit `BINER_BOOTSTRAP_KEY`. Owner singleton and `owner_guard` are checked in session lookup and privileged SQL predicates.
- Active production Worker exposes only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB` binding names. No Owner credential or bootstrap-key binding is present; values were not read.
- Production D1: Owner=0; owner_guard table exists with 0 rows; active Admin=0; `admin_user_assignments` absent; auth-generation migrations not live.
- Candidate `claimAdminMember()` derives Admin identity from the session object, checks role/status/`sessionAuthEpoch`, inserts assignment plus audit atomically, and confirms the active assignment belongs to that Admin. Admin API ownership filters use the session Admin ID. Candidate A/B HTTP tests cover cross-Admin 404, foreign-ID tampering, idempotent claim, role boundaries and session revocation.
- G0-537 QA is disposable local D1 only. Latest run #53025596966 failed before runner allocation (`runner_id=0`, `steps=[]`); no Owner/Admin test executed. Owner custody and production isolation remain critical NO-GO.


### Run 675 live Owner/Admin custody recheck — 2027-01-01T03:31:13+07:00

- Production D1 has no Owner row, zero owner_guard rows, one CLOSED Admin, and five ACTIVE Members. `admin_user_assignments` and `auth_epoch` are absent.
- Active Worker secret metadata exposes only the names `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner credential/bootstrap name is present. Secret values were not read.
- PR #170 remains Draft/unmerged. Its exact-head Biner CI, G0-537 and restore reruns all failed before runner assignment; no Owner/Admin integration or restore acceptance ran.
- Gate 0 auth/ownership remains NO-GO. Evidence: `evidence/run675-live-d1-policy-market-recheck-20270101-0331.md`.


### Run 675 addendum — session and Owner bootstrap source

- `currentUser()` resolves identity from the server-side `sessions` row and rejects inactive users. Owner sessions additionally require exactly one Owner user and a matching singleton `owner_guard` row.
- `requireKoinAdminUser()` checks the Admin session, then the Owner session; Koin Admin handlers allow only Admin/Owner roles. Member handlers allow only role `user`.
- Member Koin endpoints use the authenticated `user.id` from the session; round detail explicitly filters by both round id and user id. Client-supplied `user_id` is not used as the account owner.
- Active Worker binding inventory contains ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and D1 binding DB. No OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY binding/variable is configured. Owner bootstrap therefore cannot be completed against the current deployed Worker configuration.
- Current production D1 has Owner=0, owner_guard=0, active Admin=0, one CLOSED Admin, and no `admin_user_assignments` or `auth_epoch`. Source-level session ownership is present; live Owner/Admin A/B and resource-tampering tests remain unexecuted.


### Run 675 source-level ownership check

- Member Koin policy/account/round/history/ledger paths are dispatched only after server session resolution. The round detail query filters both resource id and authenticated user id, so foreign round IDs return 404 at source level.
- Koin Admin routes resolve Admin or Owner sessions, then `handleKoinRequest()` checks role. Current production has no Owner, no active Admin, and no bootstrap key/Owner credential bindings; source capability is not live Owner acceptance.
- Production migration 0031's default 50.00% seed chooses an ACTIVE Admin/Owner as its immutable audit actor. With zero ACTIVE Admin/Owner, the seed SELECT returns no row and the migration does not create a Global policy. Owner/Admin custody must be established before this seed is applied.


### Run 676 — deployed v89 versus main Owner/Admin custody (2027-01-01T04:27:00+07:00)

- Active Worker settings contain ADMIN_USERNAME and ADMIN_PASSWORD names but no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY. No secret values were read.
- Deployed v89 `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`: currentUser() checks session hash, expiry and active status but does not require the Owner singleton owner_guard predicate.
- Current main `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81` adds the Owner singleton guard. However current main still supports ADMIN_USERNAME/ADMIN_PASSWORD control login and can create a managed Admin after matching those credentials.
- PR #170 candidate `f27ce70fe7a79b5126e4912f65871a9e920fff62` changes direct control login to Owner-only and makes Admin creation Owner-authenticated/manual; it also adds auth_epoch and Admin–Member assignment. The required schema and Owner secrets are absent in production and exact-head CI did not execute.
- Production role aggregates: 5 ACTIVE Members, 11 CLOSED Members, 1 CLOSED Admin, 0 Owner; owner_guard=0; admin_user_assignments absent; auth_epoch absent.
- Gate 0 auth/ownership remains NO-GO. Evidence: `evidence/run676-live-primary-d1-v89-source-runner-recheck-20270101-0427.md`.


## Run 677 Owner and independent-review recheck — 2027-01-01 05:28 WIB

- Live Worker v89 settings expose secret binding names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner credential binding name exists. Values were not read.
- Live D1 `owner_guard` rows: 0. User aggregate: admin/CLOSED 1; user/ACTIVE 5; user/CLOSED 11. No PII was displayed.
- PR #170 has zero formal review submissions. Primary GitHub identity is the PR author/admin; connected secondary identity `indrabli00-bot` has repository permission `none` and cannot independently approve.
- Repository is private. Rulesets API returned 403 requiring GitHub Pro or public visibility. Current account plan label and billing dashboard remain BELUM DIKETAHUI. No visibility or plan change was made.
- PR #170 comment #8194124570 records the prior production environment GET 404; current connector does not expose that endpoint. Production environment protection remains BELUM DIKETAHUI.


## Run 679 — current repository and Admin login candidate recheck (2027-01-01T07:31+07:00)

### Repository access correction
- Fresh GitHub repository metadata reports visibility `public`, default branch `main`, not private. The prior Run 677 statement that the repository was private is corrected and must not be used as current evidence.
- Main branch-protection GET still returns HTTP 403 `Resource not accessible by integration`; this is an integration permission limitation, not proof that protection is enabled or disabled.
- Repository rulesets GET returns an empty array. Current formal branch-protection configuration remains **BELUM DIKETAHUI**; repo metadata in prior checks reports `protected=false`.

### Production account state
- Fresh production D1 role/status SELECT: 1 Admin/CLOSED, 5 Member/ACTIVE, 11 Member/CLOSED; no Owner row.
- Earlier read-only schema check still records `owner_guard` empty, `admin_user_assignments` absent, and `users/sessions.auth_epoch` absent at migration 0028.
- Production Worker remains v89 at 100% traffic. Previously inspected binding names include legacy Admin and Google OAuth names, with no Owner credential binding; secret values were not read.

### QA-only Admin login fix
- PR #170 candidate `src/index.js` blob `90c345da83339e91614a0a7da97f8b865728c162`: `controlLogin()` around line 510 now uses the managed account lookup only for an already provisioned Admin; the account must be ACTIVE and pass the PBKDF2 verifier. Missing/unprovisioned/incorrect Admin credentials all return the same 401 `INVALID_CREDENTIALS`. The old 503 response revealed whether an Admin account/configuration existed.
- `ensureControlUser()` remains Owner-only; legacy `ADMIN_USERNAME/ADMIN_PASSWORD` values do not bootstrap an Admin identity.
- This is a QA-branch-only candidate change. Production Worker v89 and production auth pages were not changed.
- Exact-head CI and direct Owner/Admin acceptance remain pending; no authentication acceptance PASS is claimed.

**Gate 0:** auth/ownership remains NO-GO until Owner custody, schema parity, assignment enforcement, exact-head QA, and A/B account-isolation evidence are complete.


### Current-main versus QA candidate — Owner-only Admin provisioning

- Current main `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81`, `controlLogin()` around line 510, still loads `ADMIN_USERNAME/ADMIN_PASSWORD` and the second legacy Admin pair. A successful matching legacy credential can reach `ensureControlUser(env, role, username)`, which creates a managed Admin. This contradicts the locked manual Owner-provisioning contract.
- QA candidate `src/index.js` blob `90c345da83339e91614a0a7da97f8b865728c162` removes direct Admin secret authentication; only an already provisioned ACTIVE managed Admin can authenticate. Missing, unknown, closed and incorrect Admin credentials share the generic 401 response. Owner direct bootstrap remains separate and `ensureControlUser()` rejects non-Owner roles.
- The candidate is not merged and is not deployed. Current main/production remains the blocker; candidate acceptance is pending CI and isolated Owner/Admin QA.


## Run G0-R679 — current candidate Member market / Top Up ownership

Candidate PR #179 head `3e9db27d762d69d32be6d292204c8b486e8ed6cf` was inspected; this is not deployed.

- `routeApi` resolves the role-specific user from the signed server session before the Member instrument and Top Up handlers. Member instrument catalogue/quote/candle routes therefore require an authenticated session.
- `handleKoinTopupRequest` rejects non-Member roles. Top Up order creation uses the session-resolved `user.id`; list/status queries include `user_id=?` from that session. Client request body does not supply an owner/user ID.
- Callback `POST /api/dipay/callback` is sessionless by design and verifies the mode-specific HMAC signature and sandbox flag before reading the invoice. The global system-pause guard rejects callbacks with 503 before callback handling; this is explicitly asserted by `tests/koin-topup.test.mjs`. Provider retry/reconciliation behavior remains BELUM DIKETAHUI.
- `tests/koin-topup.test.mjs` contains synthetic sandbox/live separation, invalid-signature, duplicate-credit and immutable-ledger checks. An explicit A/B account-ID tampering test for Top Up order reads was not found in the inspected test assertions; this acceptance remains BELUM DIKETAHUI.
- Production D1 0028 lacks `koin_topup_orders` and auth-generation schema, so these candidate APIs are not production-ready. No account, credential, secret or production schema was changed.


## Run G0-R680 — Owner custody and exact-head QA (2027-01-01 10:24 WIB)

- Current production Worker settings metadata contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` plus D1 binding `DB`. No Owner credential pair or bootstrap-key binding is configured. Secret values were not read.
- Production D1 role/status counts: Admin/CLOSED 1; Member/ACTIVE 5; Member/CLOSED 11; no Owner. `owner_guard` has 0 rows.
- Production `users.auth_epoch`, `sessions.auth_epoch` and `admin_user_assignments` are absent at migration 0028.
- PR #170 candidate is not deployed. A stale test assertion in `tests/owner-admin-management.test.mjs:124` referred to `managed.password_hash`; inspected `controlLogin()` uses `managedAccount.password_hash`. Corrected the assertion in commit `91564df2320e7090ddd9074c686ba1a5a76cc146`.
- G0-537 exact-head run #53081911717 is in progress; source and direct Owner/Admin/Global-50 acceptance are not yet complete. Auth/account isolation remains NO-GO until exact-head tests and A/B ownership tests pass on isolated D1, then production custody/configuration is resolved through approved release controls.


## Production role/Owner recheck — 2027-01-01 10:50 WIB

Read-only production counts: Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11; Owner role rows=0; owner_guard rows=0. admin_user_assignments is absent. The Owner-first bootstrap/credential path remains unverified against production. No user PII was queried or recorded.


## Run G0-R682 — Admin provisioning source regression (2027-01-01 11:29:53 WIB)

- Current main `src/index.js` still accepts `ADMIN_USERNAME`/`ADMIN_PASSWORD` direct credentials and can create an Admin through `ensureControlUser()`. This contradicts manual Owner-only Admin provisioning.
- Added a minimal current-main fix on `fix/gate0-admin-owner-provisioning-20270101`, Draft PR #183. Direct bootstrap is Owner-only; Admin login requires an existing ACTIVE managed Admin with a verified stored password hash. Legacy Admin secret bindings are ignored. Tests cover legacy-secret rejection, no-bootstrap behavior, managed Admin password success/failure, Owner bootstrap preservation and the Owner-only guard.
- Exact-head CI #53088593011: isolated full migration PASS; source/regression step pending at report time.
- Production remains unchanged: Owner rows 0, owner_guard 0, Admin/CLOSED 1, admin_user_assignments absent, auth_epoch absent. No user was provisioned and no production D1 write occurred.
- PR #170 has passing isolated Owner/Admin QA and snapshot restore evidence but is 211 commits ahead/1 behind current main and changes 62 files; no cherry-pick/merge performed.


### Worker settings and PR #183 follow-up — 2027-01-01 11:39 WIB

- Current Worker settings metadata exposes `DB`, Google OAuth binding names, and legacy `ADMIN_USERNAME`/`ADMIN_PASSWORD` pairs; no `OWNER_USERNAME`/`OWNER_PASSWORD` names are present. No secret values were read or recorded.
- Active Member Koin views are isolated from legacy finance/trading pages by the `render()` Member allowlist. Cross-role route tests remain in the suite; PR #183 now tests existing managed Admin authentication rather than direct secret bootstrap.
- PR #183 initial CI exposed 3 stale test assumptions. Runtime fixtures were corrected to seed a managed ACTIVE Admin; latest exact-head CI #53089414105 is still in progress.


### PR #183 exact-head result — 2027-01-01 11:43:54 WIB

- The minimal Owner-only Admin provisioning fix now passes exact-head CI #53089804661: isolated D1 migration history PASS, 422/422 tests PASS.
- Draft PR #183 remains unmerged; current main and production still retain the legacy Admin secret path until this candidate is reviewed and merged. No production user was provisioned and no production D1 write occurred.


### A/B ownership regression evidence — 2027-01-01 11:44 WIB

- `tests/koin-engine-d1.integration.test.mjs`: Member A/B account summaries/statistics, round lists and ledger reads remain session-owned; Member B reading Member A's round detail returns 404.
- `tests/gate0-koin-account-isolation.test.mjs`: foreign `user_id` query parameters do not override the session user for account, round list or ledger.
- `tests/user-runtime.test.mjs`: profile update uses session user ID and ignores a foreign `user_id`.
- `tests/notifications-runtime.test.mjs`: notification list/read operations are scoped to the signed-in user.
- `tests/owner-scope.test.mjs` and `tests/role-isolation.test.mjs`: Owner/Admin/User route separation is covered.
- These tests run on isolated synthetic/local data. They do not prove production Worker v89 parity or live account isolation.


### Run G0-R683 — live Worker custody and auth schema recheck (2027-01-01 12:29 WIB)

- Active Worker v89 secret metadata lists only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. The `DB` binding is present. No Owner credential/bootstrap binding name is present; secret values were not read.
- Production D1 role/status counts: Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11; Owner=0; `owner_guard`=0.
- `PRAGMA table_info(users)` confirms no `auth_epoch` column. `admin_user_assignments` is absent. These are production parity failures, not proof that the isolated candidate is incorrect.
- PR #183 remains Draft/open/unmerged. Its exact-head CI #53089804661 passes 422/422, but current main and Worker v89 still contain the legacy Admin secret bootstrap path.
- No secret values, credentials, user PII, provisioning, or production writes were accessed or changed.


## Run G0-R684 — Owner/Admin custody recheck (2027-01-01 13:25 WIB)

- Current Worker settings names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; D1 binding `DB`. No Owner credential/bootstrap secret name was present. Values were not read.
- Production has Owner=0, owner_guard=0, Admin/CLOSED=1; there is no active Admin control account.
- Current main source still permits direct Admin secret login to create an Admin through `ensureControlUser()`, which violates manual Owner provisioning.
- PR #183 branch `fix/gate0-admin-owner-provisioning-20270101`, head `13ee9a7a5a5c1bf776de0a07531c76b80fe3cf07`, passes exact-head CI #53089804661 with 422/422 tests. It is Draft/open/unmerged and not deployed.
- Member A/B ownership tests remain synthetic/local evidence only; they do not establish production Worker v89 parity.
- No Owner/Admin was provisioned; no secret values or user PII were accessed; production D1 remained unchanged.

## Run G0-R685 — Owner/Admin production custody recheck (2027-01-01 14:29 WIB)

- Production Owner count=0; `owner_guard` count=0; Admin ACTIVE=0; Admin CLOSED=1. Member aggregate counts: ACTIVE=5, CLOSED=11. No PII was read or recorded.
- Worker secret binding metadata names: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent; secret values were not read.
- `admin_user_assignments` and `users.auth_epoch`/`auth_version` are absent from production D1.
- PR #183 Owner-only Admin provisioning fix passed exact-head CI #53089804661 (422/422) but remains Draft/unmerged and is based on the prior main SHA. Exact-head QA must be rerun after updating it to current main. No production provisioning or secret changes.

## Run G0-R685 — Owner and manual Admin provisioning source audit

- Current source `POST /api/owner/bootstrap` requires an authenticated Member, a valid 256-bit `BINER_BOOTSTRAP_KEY`, no existing Owner, and a singleton `owner_guard`; Owner role update, guard, session and audit are committed through one D1 batch. Wrangler+D1 integration tests verify atomic rollback on audit failure, concurrent singleton claim, and Member A/B profile/notification ownership isolation.
- `GET/POST /api/owner/admins` requires the Owner session. POST creates a managed Admin user with a password hash and audit record; it does not expose password hashes. This is the manual Admin provisioning path.
- Production has no Owner row or owner_guard row. Secret-binding metadata has no `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME` or `OWNER_PASSWORD`, so neither Member bootstrap nor Owner control login can be performed in production at this time.
- Production Worker v89 still allows direct Admin secret login and `ensureControlUser` bootstrap from `ADMIN_USERNAME`/`ADMIN_PASSWORD`; this violates manual Owner-only Admin provisioning. PR #183 fixes the code on a non-production branch. Exact-head CI #53107309977 passed 422/422 before the additional manual-provisioning integration test; the additional test's corrected exact-head run is pending.
- `admin_user_assignments`, `users.auth_epoch` and `users.auth_version` are absent and not referenced by the active source paths examined; absence alone is not a proven blocker under the current BOS contract.

### Run G0-R685 — Owner-only Admin integration acceptance

The corrected PR #183 head `ad83c8a847a96dc61e8b1af9d64aba187762be59` passed CI #53108239448 (422/422). Its Wrangler+D1 integration test now proves: guarded Owner bootstrap, Owner-only manual Admin creation, managed Admin login, duplicate Admin ID rejected with 409, password hash not returned, and Member/Admin sessions denied by the Owner role guard (403). This is QA-sandbox evidence only. PR #183 remains Draft/unmerged; production Worker v89 still has direct Admin-secret bootstrap, and production has no Owner/bootstrap secret bindings.

### Run G0-R686 — Owner/Admin custody recheck

- Cloudflare active Worker secret-name listing returned only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY were not present in the secret-name listing. Their existence as non-secret vars is BELUM DIKETAHUI. No secret values were read.
- Current main `src/index.js` still contains legacy direct Admin secret fallback. PR #183 removes that fallback and has 422/422 exact-head CI evidence, but remains Draft/open/unmerged with no review submissions.
- Production D1 has zero active Owner and zero owner_guard rows. Production Owner bootstrap custody is therefore not accepted.
- Main branch-protection endpoint returned 403 through the connected GitHub integration; protection state is BELUM DIKETAHUI.


## Run G0-R687 — Owner custody and Admin control recheck

- Active Worker secret-name listing: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the active secret-name listing. Values were not read; existence as non-secret vars is BELUM DIKETAHUI.
- Current main `src/index.js` still has the direct Admin secret fallback. PR #183 removes that path in the non-production branch and limits Admin login to an existing managed Admin record.
- PR #183 was synchronized with current main using merge commit `9a6b38ae3a76139cd851538b3b78bce35a551606`; ahead 14 / behind 0. It remains Draft/open with no review submissions. Previous unchanged tree passed CI #53108239448 (422/422); no workflow run is attached to the new merge commit.
- Production Owner=0 and owner_guard=0. Owner bootstrap custody is not accepted until the required credentials/bootstrap key are securely provisioned and the exact production path is proven under release control.
- User role/status aggregate only: Admin/CLOSED=1, user/ACTIVE=5, user/CLOSED=11. No PII was read or recorded.

## Run G0-R688 — Owner bootstrap path and PR review

- PR branch `src/index.js` exposes `POST /api/owner/bootstrap` for a signed-in active Member/Owner session. Initial Member bootstrap requires `BINER_BOOTSTRAP_KEY` (32 bytes / 64 hex characters), per-IP/per-user rate limiting, and constant-time comparison.
- The first Owner claim is protected by the singleton `owner_guard` and an atomic D1 batch: guard insertion, Member→Owner promotion, Owner session issuance, append-only audit event, and retirement of the prior Member session. The local Wrangler+D1 integration test injects an audit failure and confirms no partial Owner/guard/session state remains.
- Paired `OWNER_USERNAME` and `OWNER_PASSWORD` secrets select the separate Owner login path; setting only one returns a configuration error. If both are present, the bootstrap route returns `OWNER_LOGIN_SEPARATE`.
- Owner-only `GET/POST /api/owner/admins` enforces the Owner session. PR #183 removes direct Admin secret bootstrap and requires an existing managed Admin with a stored password hash.
- Live Worker v89 secret-name listing contains no `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD`. Production Owner bootstrap/login is therefore not configured. No secret values were read or changed.
- PR #183 head `9a6b38ae3a76139cd851538b3b78bce35a551606` is Ready for review; exact-head CI #53119331234 PASS (422/422), deploy SKIPPED. Review submissions and requested reviewers remain empty. The linked secondary GitHub identity has read permission only; the authoring account cannot provide an independent review.
- Gate 0 remains NO-GO. Production v89 still contains the legacy direct Admin-secret path until a reviewed release is authorized.


## Run G0-R689 — Owner custody and Admin login security recheck (2027-01-01 18:32 WIB)

- Cloudflare Worker secret-name listing (names only) contains ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME` and `OWNER_PASSWORD` are absent. Secret values were not read.
- Production D1 aggregates: Owner=0, owner_guard=0, Admin/CLOSED=1, Member/ACTIVE=5, Member/CLOSED=11. No Owner bootstrap state or Koin account exists.
- Current main `src/index.js` still accepts the legacy Admin username/password secret pair and can call `ensureControlUser` to create the Admin account. This is a proven Owner-only provisioning violation.
- PR #183 head `9a6b38ae3a76139cd851538b3b78bce35a551606` removes the direct Admin-secret bootstrap and requires managed Admin records; exact-head CI #53119331234 passes 422/422. PR remains open/unmerged; review submissions and requested reviewers are both empty. Independent security review is still required.
- GitHub branch-protection endpoint returned 403 `Resource not accessible by integration`; branch protection state is BELUM DIKETAHUI, not assumed disabled.
- No Owner/Admin was provisioned, no secret value was read or changed, and no production auth/session/user data was mutated.


## Run G0-R690 — live production, Owner, D1 and Member market recheck (2027-01-01 19:30:21 WIB)

- Cloudflare GET of Worker secret metadata reconfirmed names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap names are absent; values were not read.
- Production D1 grouped role/status count: Admin/CLOSED=1, Member/ACTIVE=5, Member/CLOSED=11; Owner=0. `owner_guard`=0; active Admin=0.
- Current main `src/index.js` lines 402–451 still configures direct Admin login from `ADMIN_USERNAME/ADMIN_PASSWORD` and calls `ensureControlUser` for a matching Admin secret, so the Owner-only manual Admin provisioning rule is not met by deployed v89/current main.
- PR #183 head `9a6b38ae3a76139cd851538b3b78bce35a551606` removes the direct Admin-secret bootstrap, allows only an existing ACTIVE managed Admin with a stored password hash, and makes `ensureControlUser` Owner-only. Exact-head CI #53119331234 is SUCCESS (422/422), deploy SKIPPED. PR is open, mergeable, not merged; reviews=[] and requested_reviewers=[].
- The latest automated code-review attempt on PR #183 failed because the connected code-review service reached its usage limit. Independent review remains outstanding. Main branch metadata reports `protected=false`; rulesets endpoint returned an empty list. Branch-protection details endpoint returned 403.
- Owner bootstrap custody remains unavailable in production until the approved Owner credentials/bootstrap mechanism is provisioned under release control. No secret values or user PII were accessed.


## Run G0-R692 — Owner custody and role-state recheck

- Worker settings GET returned only secret binding names ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET; no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY. Secret values were not read.
- Production D1 aggregates: Owner=0, owner_guard=0, active Admin=0, Admin/CLOSED=1. No admin assignment table exists.
- Current main src/index.js still has direct Admin-secret login/bootstrap at lines 408–430. PR #183 removes that path and requires existing managed Admin credentials; its Owner route provisions Admins. PR #183 remains open/unmerged with zero review submissions and zero requested reviewers.
- Branch-protection read returned 403 and rulesets returned []; branch protection remains BELUM DIKETAHUI.
- No credential, secret, account, session or user record was read or mutated.


## Run G0-R693 — current Owner secret and state recheck

- Cloudflare secret-name API returned only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. Secret values were not read.
- Production D1 `owner_guard` count remains 0. No Owner state is provisioned.
- PR #183 exact head `9a6b38ae3a76139cd851538b3b78bce35a551606` still has validation SUCCESS (422/422) with deployment SKIPPED, but PR is open/unmerged and has no independent review submission or requested reviewer.
- No secret, credential, session, user, or role data was changed. Aggregate-only evidence is in `docs/gate0/evidence/run693-biquote-provider-live-d1-owner-recheck-20270101-2135.md`.

## Run 694 — Owner custody and PR #183 recheck (2027-01-01T22:30:38+07:00)

- Worker secret-name listing returned ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET only; OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Secret values were not read.
- owner_guard row=0; one Admin is CLOSED; no active Admin and no Owner.
- PR #183 remains open, ready for review, mergeable and unmerged at 9a6b38ae3a76139cd851538b3b78bce35a551606. Exact CI #53119331234 SUCCESS; validate job, isolated D1 migration and source/regression checks PASS; Worker deploy SKIPPED; 422/422 tests.
- Formal review count=0. Latest Codex code-review attempt failed because the connected review service reached its usage limit; no successful independent review was produced.

## Run G0-R695 — deployed Owner/Admin path (2027-01-01 23:24 WIB)

- Active Worker secret-name inventory includes `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. Secret values were not read.
- Deployed v89 source-map `src/index.js`: `controlLogin` around line 344 still accepts the direct Admin secret path; Owner bootstrap around line 651 requires the missing bootstrap key.
- Production `owner_guard=0`; no active Owner; the only Admin record is CLOSED.
- PR #183 remains OPEN/unmerged, head `9a6b38ae3a76139cd851538b3b78bce35a551606`, CI #53119331234 PASS, zero formal PR reviews. Codex review attempt failed; connected secondary GitHub account has read-only permission.
- Owner custody and independent review remain critical blockers. Evidence: [Run G0-R695](docs/gate0/evidence/run695-production-worker-d1-member-source-audit-20270101-2324.md).


## Run G0-R696 — live Owner/Admin custody recheck (2027-01-02 00:30 WIB)

- Worker secret-name inventory still has legacy Admin and Google OAuth names only; Owner username/password/bootstrap secret names are absent. Secret values were not read.
- Deployed v92 control login requires Owner credentials from Owner bindings; Admin login requires an existing ACTIVE managed Admin. Production has zero Owner and one CLOSED Admin, owner_guard 0, and no admin_user_assignments table.
- Control access is therefore not currently exercisable. PR #183 remains open/unmerged with zero formal reviews; its exact-head CI passed but does not prove production Owner custody.
- See [Run G0-R696](evidence/run696-live-v92-authority-drift-public-boot-and-owner-audit-20270102-0030.md).


## Live deployment v93 addendum (2027-01-02 00:35 WIB)

- Current active Worker is v93 at 100% traffic, sourced from PR #176 commit `5b37d86efd7141f8c38c5500ff0f167d57703c5a`; PR #176 remains open/draft/unmerged.
- v93 source still contains the 12-symbol catalog, H4 timeframe, IDR-per-Koin constants, Top Up UI and Top Up GET/POST route. Production D1 remains at migration 0028 and has no `koin_topup_orders` table.
- The v93 source removes the stale carousel reference, but post-v93 browser acceptance remains unverified because the preceding UI Boot QA run failed before Chromium and the v93 commit has no exact-head CI run.
- See [Run G0-R696 evidence](evidence/run696-live-v92-authority-drift-public-boot-and-owner-audit-20270102-0030.md).

## G0-R697 — 2027-01-02 01:31 WIB

- Production user aggregate: 1 Admin/CLOSED, 5 user/ACTIVE, 11 user/CLOSED; no Owner and `owner_guard` is empty.
- Active Worker v95 bindings include Admin and Google credentials only; no Owner/bootstrap binding. The source mentions Owner/bootstrap environment names, but the deployed version has no matching bindings.
- A/B ownership acceptance, Owner bootstrap and live Owner custody remain **BELUM TERBUKTI**. No PII was queried or recorded. See [Run 697](evidence/run697-live-v95-d1-trigger-topup-market-owner-recheck-20270102-0131.md).



## G0-R698 — Owner custody and assignment schema recheck (2027-01-02T02:30:23+07:00)

- v95 binding metadata contains `ADMIN_USERNAME`, `ADMIN_PASSWORD`, Google OAuth names and D1 `DB`; Owner credential/bootstrap names are absent. No secret values were read.
- Aggregate D1 role state: Admin/CLOSED=1, Member/ACTIVE=5, Member/CLOSED=11, Owner=0; owner_guard=0; active Admin=0.
- `users.auth_epoch`, `sessions.auth_epoch` and `admin_user_assignments` are absent.
- PR #183 exact head `9a6b38ae3a76139cd851538b3b78bce35a551606` remains OPEN/UNMERGED with 0 formal reviews. Exact-head CI #53119331234 passed and deployment was skipped; production Owner custody remains absent.
- A/B ownership acceptance and production Owner bootstrap remain BELUM TERBUKTI. No PII or individual user records were queried or recorded. Evidence: [Run G0-R698](evidence/run698-live-v95-owner-d1-market-rollback-recheck-20270102-0230.md).


## Run G0-R699 — Owner and account isolation recheck (2027-01-02T03:24:28+07:00)

- Production aggregate: no active Admin; one CLOSED Admin; owner_guard=0.
- Worker secret names do not include Owner bootstrap/recovery names. Only ADMIN_PASSWORD, ADMIN_USERNAME and Google OAuth names are present; values were not read.
- users.auth_epoch and sessions.auth_epoch are absent; admin_user_assignments table is absent. PR #183 remains open/unmerged with zero formal reviews, despite exact-head CI 422/422 PASS and deployment skipped.
- Owner custody and Admin-to-Member assignment production parity remain NO-GO. See [Run 699 evidence](docs/gate0/evidence/run699-current-v95-live-parity-public-d1-ci-recheck-20270102-0324.md).

## G0-R700 — Owner and QA identity recheck

Production D1 has Owner guard 0 and no active Admin/Owner; one Admin is CLOSED. Production Worker secret names are `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner credential, bootstrap key or Dipay key names are present. Values were not retrieved.

PR #183 is open/unmerged; its exact-head CI passed 422/422, but no formal independent security review exists. Its Owner-managed Admin access fix requires a valid Owner path, which production does not yet have. Existing QA Worker `biner-qa` has a separate D1 with one active Owner and one active Admin, owner_guard 1, and a `BINER_BOOTSTRAP_KEY` binding. QA admin assignments remain 0. No PII was read or printed.

## G0-R700 — Owner preflight logic and live secret state

Main scripts/check-owner-secrets.mjs defines required secret names OWNER_USERNAME, OWNER_PASSWORD, and BINER_BOOTSTRAP_KEY. Its resolveOwnerAuthMode permits bootstrap-key-only mode only before the Owner singleton exists; once an Owner exists, direct Owner credentials are required for login/recovery.

Production has no Owner, no owner_guard row, and none of those three secret names. Its resolved Owner auth mode is OWNER_AUTH_MODE_NOT_CONFIGURED. Existing QA has one active Owner and one matching guard row, but its Worker secret inventory contains only BINER_BOOTSTRAP_KEY; its resolved mode is OWNER_REAUTH_CREDENTIALS_REQUIRED. Thus the live QA Owner cannot pass the documented re-auth preflight until direct Owner credentials are provisioned.

Main src/index.js still accepts legacy ADMIN_USERNAME/ADMIN_PASSWORD (and second pair) and can call ensureControlUser during Admin login. PR #183 changes this to Owner-managed Admin access; it remains open/unmerged, with 422/422 CI and no independent review. The main CI Owner bootstrap integration test passed using synthetic credentials and isolated local D1; that does not prove production or live QA Owner access. No secret values or PII were accessed.


## G0-R702 Owner custody and QA re-auth recheck — 2027-01-02 05:02 WIB

Production D1 remains Owner=0, active Admin=0, closed Admin=1, owner_guard=0; `admin_user_assignments` is absent. No production user or role was changed.

Existing isolated QA Worker `biner-qa` is version 3 at 100% with D1 `biner-qa-db` UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`, migration head 0041. Read-only QA counts: owner_guard=1, active Owner=1, active Admin=1, Admin assignment rows=0, Koin accounts=0, one GLOBAL policy at 50.00% / PROBABILITY. QA batch INSERT/UPDATE/DELETE retirement triggers are present.

QA Worker v3 binding metadata contains `BINER_BOOTSTRAP_KEY`, `DB`, and `DIPAY_MODE=sandbox`; `OWNER_USERNAME` and `OWNER_PASSWORD` are absent. Main `scripts/check-owner-secrets.mjs` explicitly returns `OWNER_REAUTH_CREDENTIALS_REQUIRED` when an Owner already exists without both direct Owner credential bindings. Live QA Owner re-auth acceptance is therefore blocked. No QA secret, Owner, Admin, user, session or D1 row was changed.



## G0-R703 — production Owner and account-isolation evidence (2027-01-02 05:25 WIB)

Production role/status aggregation returned Admin/CLOSED=1, user/ACTIVE=5, user/CLOSED=11; no Owner row and `owner_guard` count 0. The active Worker v95 binding list contains `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner credential/bootstrap names are absent. No secret values were read.

Production D1 has no `admin_user_assignments` table and no `auth_epoch` columns in `users` or `sessions`. Koin account/ledger/round/policy tables exist but are empty. Live Owner custody, Owner re-authentication and exclusive Admin–Member assignment therefore remain unverified/NO-GO. Detailed evidence: [Run 703](`docs/gate0/evidence/run703-live-v95-d1-readonly-20270102-0525.md`).


### G0-R704 Owner authentication preflight — 2027-01-02 06:49 WIB

Current main `src/index.js` requires `OWNER_USERNAME` + `OWNER_PASSWORD` for direct Owner login, or a 64-character hexadecimal `BINER_BOOTSTRAP_KEY` for first Owner claim while no Owner exists. `scripts/check-owner-secrets.mjs` defines these three secret names and fails closed with `OWNER_AUTH_MODE_NOT_CONFIGURED` when Owner count is zero and none is configured; after initialization, direct credentials are required for re-authentication. Current production Worker v95 binding metadata lists only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; all three Owner secret names are absent. Production D1 has Owner count 0 and owner_guard count 0. Therefore Owner first-claim and recovery preflight cannot pass with the current production bindings. Secret values were not read. The bootstrap endpoint additionally requires an authenticated Member session, rate-limited 256-bit key verification and atomic guard/role/session/audit batch; it is not an unauthenticated claim endpoint.

## G0-R706 — production Owner and auth-generation schema recheck (2027-01-02T07:27:00+07:00)

Cloudflare active Worker v95 binding metadata exposes Admin, DB and Google binding names only; OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. D1 role/status aggregation returns one CLOSED Admin, five ACTIVE users and eleven CLOSED users; Owner count is 0 and owner_guard count is 0.

admin_user_assignments is absent. PRAGMA confirms users.auth_epoch and sessions.auth_epoch are absent. Owner first-claim and Owner re-authentication therefore cannot pass current production preflight; exclusive Admin–Member assignment and session-generation revocation are not production-ready. No secret values or PII were read.

## G0-R707 — Owner custody and QA re-authentication refresh (2027-01-02T08:22:41+07:00)

- Production Owner=0, owner_guard=0; Admin/CLOSED=1; no active Admin. Production Worker v95 binding names do not include `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. Secret values were not read.
- Production lacks `admin_user_assignments`, `users.auth_epoch`, and `sessions.auth_epoch`.
- Existing QA has Owner/ACTIVE=1, Admin/ACTIVE=1 and owner_guard=1; auth_epoch exists, but Admin assignment rows=0.
- QA Worker v3 has `BINER_BOOTSTRAP_KEY`, `DB`, and `DIPAY_MODE=sandbox` binding names; direct Owner credential names are absent. Since an Owner already exists, current preflight returns `OWNER_REAUTH_CREDENTIALS_REQUIRED` without both `OWNER_USERNAME` and `OWNER_PASSWORD`. QA Owner re-authentication is not accepted.
- No Owner/Admin/user/session or secret was changed. Evidence: [G0-R707](evidence/run707-production-qa-parity-restore-guard-20270102-0822.md).


## G0-R709 — live Owner binding refresh (2027-01-02T10:28+07:00)

Cloudflare Worker `biner` secret-binding metadata lists only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. The Owner authentication names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not requested or read. Production D1 still has Owner=0 and owner_guard=0; active Admin=0. Owner first-claim/re-authentication and release preflight remain blocked.

No binding, secret, user, session, role, assignment, or D1 row was changed. Evidence: [G0-R709](evidence/run709-exact-head-ci-d1-worker-20270102-1028.md).


## G0-R710 — Owner custody and role aggregate refresh (2027-01-02T11:29+07:00)

- Production D1 role/status aggregate: Owner=0, owner_guard rows=0, Admin/CLOSED=1, user/ACTIVE=5, user/CLOSED=11. No personal identifiers were read or recorded.
- `admin_user_assignments` absent; `users.auth_epoch` absent. Worker secret binding names show only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; Owner bootstrap names OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY are absent. Secret values were not read.
- Owner custody, Owner re-authentication and end-to-end Admin-Member assignment remain BELUM TERBUKTI in production. Existing QA evidence is not production parity.
- Evidence: [G0-R710](evidence/run710-ci-pr176-contract-d1-20270102-1129.md).


### G0-R710A — isolated Owner test result

PR #176 CI passed the real Wrangler Worker + isolated local D1 Owner bootstrap/recovery test, Owner control-login provisioning/adoption test, and direct Owner credential logout/re-login test. The restored-production-D1 Admin A/B HTTP isolation test was skipped. Thus Owner code path is locally exercised; production Owner custody and restored-production-D1 A/B isolation remain BELUM TERBUKTI. Production role counts and missing secret/schema facts are in [G0-R710](evidence/run710-ci-pr176-contract-d1-20270102-1129.md).


## G0-R711 — Owner custody and A/B acceptance refresh (2027-01-02T12:31+07:00)

- A fresh Cloudflare Worker secret-binding metadata GET returned only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. Owner bindings `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` remain absent; secret values were not read.
- Production D1 SELECT confirms Owner=0, `owner_guard`=0 and active Admin=0. `admin_user_assignments` and `users.auth_epoch` are absent.
- PR #176 local isolated-D1 CI passed Owner bootstrap/recovery, Owner control-login provisioning/adoption and configured Owner credential logout/re-login tests. The restored-production-D1 Admin A/B HTTP isolation integration test was skipped; therefore it does not prove production A/B isolation or Owner custody.
- Production Owner custody, direct re-authentication and end-to-end Admin-Member assignment remain **BELUM TERBUKTI**. No user, role, session, secret or binding was changed.
- Evidence: [G0-R711](evidence/run711-exact-head-ci-worker-d1-owner-20270102-1231.md).

## G0-R712 — fresh Owner and role aggregate (2027-01-02T13:24+07:00)

- Fresh production role/status aggregate: admin/CLOSED=1, user/ACTIVE=5, user/CLOSED=11; Owner=0; `owner_guard`=0. No personal identifiers were queried or recorded.
- Worker secret-binding names remain only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Owner bindings OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; values were not read.
- `admin_user_assignments`, `users.auth_epoch` and `sessions.auth_epoch` remain absent. PR #176's local Owner tests pass, but production Owner custody and restored-production-D1 Admin A/B integration remain unproven; the A/B test is skipped in exact-head CI.
- No user, role, session, binding, secret or D1 row changed. Evidence: [G0-R712](evidence/run712-live-worker-d1-ci-market-20270102-1324.md).


## G0-R713 — fresh production Owner and assignment schema refresh (2027-01-02T14:32+07:00)

- Owner=0, active Admin=0, `owner_guard` rows=0.
- Worker secret binding names remain `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No values were read.
- Production has no `admin_user_assignments` table and no `auth_epoch` column on `users` or `sessions`.
- PR #176's local Owner tests pass, but production Owner custody/re-authentication and Admin–Member assignment remain unproven. The restored-production-D1 A/B HTTP integration test is skipped in the ordinary CI run because it requires `BINER_RESTORED_D1_INTEGRATION=1`; the dedicated restore workflow requires explicit production export approval and was not dispatched.
- No user, role, session, binding, secret, or D1 row changed.
- Evidence: [G0-R713](evidence/run713-live-worker-d1-pr176-qa-recheck-20270102-1433.md).

## G0-R714 — production Owner and auth-generation refresh (2027-01-02T15:28+07:00)

Fresh D1 role/status aggregate: Admin/CLOSED=1, user/ACTIVE=5, user/CLOSED=11; Owner=0 and `owner_guard`=0. `admin_user_assignments` is absent. `PRAGMA table_info(users)` and `PRAGMA table_info(sessions)` show no `auth_epoch` column. Cloudflare Worker settings GET exposes binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, DB, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; Owner binding names OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. No secret values or individual user records were read.

Production Owner first claim/re-authentication, exclusive Admin–Member assignment, and auth-generation invalidation remain BELUM TERBUKTI. Local isolated-D1 Owner tests on PR #176 do not establish production custody; its restored-production-D1 Admin A/B HTTP integration test remains the one skipped test. Evidence: [G0-R714](evidence/run714-live-d1-worker-source-public-parity-20270102-1528.md).

## G0-R714D — Owner bootstrap and restored-D1 test gate (2027-01-02T15:40+07:00)

Active Worker source `f7d53334da560831c409a8425130416a13dce748` was traced through `src/index.js`: Owner direct login requires both `OWNER_USERNAME` and `OWNER_PASSWORD`; when absent, `controlLogin` returns HTTP 503 `CONTROL_LOGIN_NOT_CONFIGURED`. First-claim `POST /api/owner/bootstrap` requires a valid 64-hex `BINER_BOOTSTRAP_KEY`, a Member/Owner session, and auth_epoch-compatible schema; the binding is absent and production `users.auth_epoch`/`sessions.auth_epoch` columns are absent. Owner and owner_guard rows remain zero. Admin provisioning is Owner-only; legacy ADMIN_USERNAME/ADMIN_PASSWORD do not provision an Admin.

PR #176 local integration tests use local D1 only and cover first Owner bootstrap/recovery, session role separation, Owner controls and Admin assignment. The dedicated restored-production-D1 Admin A/B HTTP integration test is gated by `CI=true && BINER_RESTORED_D1_INTEGRATION=1` and requires a non-empty restored production snapshot. Its workflow requires explicit `confirm_export=YES` and repository variable `ALLOW_PRODUCTION_D1_EXPORT=true` before any read-only production D1 export. This approval has not been supplied and no export was performed. Therefore local synthetic isolation tests pass, but production-snapshot Admin A/B HTTP acceptance remains BELUM TERBUKTI. Evidence: [G0-R714](evidence/run714-live-d1-worker-source-public-parity-20270102-1528.md).

## G0-R714E — unauthenticated control-route live response

The settled public baseline browser observed workers.dev `GET /api/admin/login` HTTP 503 and `GET /api/owner/login` HTTP 503 on desktop/mobile. This matches source-level Owner credential configuration failure and missing auth_epoch/assignment schema. `GET /api/auth/me` HTTP 401 on public/member pages is an unauthenticated session probe, not a successful login. No authenticated Admin/Owner session or A/B ownership test was performed against production. Evidence: Run 14 public baseline artifact 18454749722.


## G0-R717 — fresh production Owner custody recheck (2027-01-02T16:34:23.166+07:00)

- Current main `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81` contains Owner singleton/guard checks, separate Owner session cookie, direct Owner credential login and first-claim bootstrap route. Direct Owner login requires `OWNER_USERNAME` and `OWNER_PASSWORD`; first claim requires `BINER_BOOTSTRAP_KEY` and schema-compatible auth generation.
- Fresh production Worker settings GET exposes only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner credential/bootstrap names are absent; no values were read.
- Fresh production D1 SELECT confirms Owner=0, `owner_guard` rows=0, active Admin=0, and no Admin–Member assignment or auth_epoch schema. The existing Owner guard table is present but empty.
- PR #176 local synthetic-D1 Owner/bootstrap tests pass in its CI suite. The restored-production-D1 Admin A/B HTTP isolation test is the one skipped test; it requires a restored production snapshot and `BINER_RESTORED_D1_INTEGRATION=1`. Production Owner custody, first-claim, re-authentication and A/B isolation remain BELUM TERBUKTI.
- No user/role/session, binding/secret or production D1 row changed. Evidence: [G0-R715](evidence/run715-live-worker-d1-pr176-qa-market-recheck-20270102.md).


## G0-R718 — restored-production Admin A/B test remains gated (2027-01-02T17:32+07:00)

Re-polled PR #176 exact-head CI #53242072447. It completed SUCCESS with 603 tests, 602 pass, 0 fail and 1 skipped. The skipped test is specifically `Admin list, claim and status HTTP contracts isolate Admin A/B on restored production D1 clone`. Source `tests/admin-assignment-restored-d1-http.integration.test.mjs` enables it only when `CI=true` and `BINER_RESTORED_D1_INTEGRATION=1`; it also requires a non-empty restored production snapshot. The manual restore workflow requires explicit export approval. No production snapshot export or restore was run.

Local synthetic-D1 Owner bootstrap, Owner login, assignment, and concurrent A/B claim tests passed in the same candidate CI, but they do not establish production Owner custody or restored-production A/B isolation. Fresh production D1 still has Owner=0, owner_guard=0, active Admin=0, no `admin_user_assignments`, and no `auth_epoch` on users/sessions. Production Owner secret binding names remain absent per the prior fresh Worker settings evidence; no secret values were read.

No user, role, session, secret, binding or D1 row changed. Evidence: [G0-R718](evidence/run718-exact-head-d1-provider-recheck-20270102.md).


## G0-R719 — fresh Owner custody and account-isolation read-only check (2027-01-02T17:56:38+07:00)

Cloudflare settings GET exposes only ADMIN_PASSWORD, ADMIN_USERNAME, DB, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET; Owner credential/bootstrap names are absent and no secret values were read. D1 role/status aggregate is Admin/CLOSED=1, user/ACTIVE=5, user/CLOSED=11, Owner=0. The owner_guard table exists but contains 0 rows. admin_user_assignments is absent; PRAGMA confirms no auth_epoch on users or sessions. Production Owner custody, first-claim, re-authentication, Admin–Member assignment and A/B resource isolation remain BELUM TERBUKTI. All SQL was SELECT/PRAGMA only; rows_written=0 and changed_db=false. Evidence: [G0-R719](evidence/run719-mainline-authority-sync-and-live-readonly-recheck-20270102.md).


## G0-R720 — Owner custody and deployed credential metadata (2027-01-02T18:24:53+07:00)

Fresh Cloudflare GET confirms only ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET secret binding names. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; no values were read. Production D1 SELECT confirms Owner=0, owner_guard=0 and active Admin=0. admin_user_assignments is absent, and the actual users / sessions table definitions have no auth_epoch columns. PR #176 local CI tests do not establish production custody; its optional restored-production-D1 A/B integration test was skipped. Owner custody and A/B account isolation remain BELUM TERBUKTI. Evidence: [G0-R720](evidence/run720-live-authority-worker-d1-ci-20270102-1824.md).


## G0-R720A — current-main Owner local-D1 regression result (2027-01-02T18:24+07:00)

- Current main CI #53107088704, exact main SHA 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab, validation job 164452604447: SUCCESS; npm run check and npm test passed 419/419, 0 failed, 0 skipped. Worker deploy job was SKIPPED.
- The mainline test suite ran the real Wrangler Worker against disposable local D1. Owner bootstrap/recovery, concurrent first-Owner singleton claim, Owner control login/adoption, Owner/Admin role boundaries and rate-limit regression tests passed. These tests do not access Cloudflare production D1.
- Current main has 33 migration files, latest 0033_retire_batch_policy_writes.sql. Production remains at 0028. Current main has Owner login/bootstrap code, but production still has no Owner account, owner_guard row or Owner secret binding names. Admin assignment/auth_epoch migrations are not in current main; PR #176 adds them but also carries conflicting Top Up/Dipay migration 0041.
- This closes the current-main Owner local-D1 source test evidence only; production Owner custody, assignment/auth-generation parity and authenticated live A/B isolation remain BELUM TERBUKTI.


## G0-R720B — Owner/Admin local acceptance on clean non-cash candidate

PR #170 exact-head G0-537 #53084309497 passed on disposable local D1: direct Owner credential login, singleton owner_guard, Owner-created Admin, Admin direct login and role boundary, and initial Global 50.00% PROBABILITY policy with Admin as actor and immutable audit. The candidate explicitly requires Top Up schema absent. This proves candidate local behavior only; production Owner=0, owner_guard=0, active Admin=0, Owner secret names absent, assignment/auth_epoch schema absent, and authenticated production A/B isolation remains unproven. Candidate is 2 commits behind current main and needs 19-Dec authority reconciliation plus exact-head rerun.


## G0-R721 — Owner provisioning candidate versus production custody (2027-01-02T19:23:20+07:00)

- PR #183 head 9a6b38ae3a76139cd851538b3b78bce35a551606 adds Owner-only managed Admin provisioning through /api/owner/admins and rejects Member/Admin provisioning attempts. Exact-head Biner CI #53119331234 passed 422/422, 0 failed, 0 skipped; deploy job SKIPPED.
- This is source/local-D1 evidence only. Production secret binding names still omit OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY; no secret values were read. Production Owner=0, owner_guard=0 and active Admin=0.
- Production admin_user_assignments is absent; auth_epoch is absent from users and sessions. PR #176's restored-production-D1 Admin A/B HTTP integration test remains skipped in CI #53242072447. Authenticated production A/B isolation is still BELUM TERBUKTI.
- PR #170 remains the clean non-cash Owner/Admin candidate, but its branch is 2 commits behind current main and requires current authority reconciliation plus exact-head rerun.
- No user, role, session, credential, secret, binding or D1 row changed. Evidence: [G0-R721](evidence/run721-current-worker-d1-pr176-owner-public-market-recheck-20270102-1923.md).



## G0-R723 — Owner/Admin QA and production role isolation refresh (2027-01-02T21:28:40+07:00)

- Previous PR #170 exact-head G0-537 run #53084309497 passed direct Owner credential login, Owner singleton, Owner-created Admin, Admin direct login/role boundary, Global Winrate 50.00% PROBABILITY and policy audit on disposable local D1. Full suite: 519 pass, 0 fail, 1 skip. Skip: restored-production-D1 Admin A/B HTTP isolation.
- PR #170 now has current main merged at `442832835402bfa32fe8a242debbf59694ac803a`, compare 212 ahead / 0 behind. Exact-head Biner CI #53310960435 and G0-537 #53310954883 were still running at capture.
- Production remains Owner=0, owner_guard rows=0, Admin/ACTIVE=0, Admin/CLOSED=1. Assignment/auth_epoch schema and Owner credential/bootstrap secret binding names are absent. Production Admin A/B resource isolation is NOT VERIFIED.
- QA fixtures were synthetic and confined to disposable local D1; no production users, roles, sessions, secrets or Koin records were changed.


## G0-R724 — Owner custody and candidate A/B evidence

- Fresh production D1 SELECT confirms Owner=0, `owner_guard` rows=0, active Admin=0, and no `admin_user_assignments` or `auth_epoch` schema. The `owner_guard` table itself exists.
- PR #176 CI #53242072447 passed 602/603 tests; the one skipped test is the restored-production-D1 Admin A/B HTTP isolation test. It requires a non-empty restored production snapshot and `BINER_RESTORED_D1_INTEGRATION=1`. No production snapshot export or restore was performed.
- PR #176 local synthetic-D1 Owner/bootstrap and assignment tests are not proof of production Owner custody or authenticated A/B isolation.
- PR #170 corrected Member bottom-navigation routing on its QA branch; exact-head CI #53318018032 was still running at capture. This UI-only change does not establish auth/ownership acceptance.
- Owner credential/bootstrap binding names remain absent from the prior fresh Cloudflare settings GET; no secret values were read or changed. Owner custody and production A/B isolation remain BELUM TERBUKTI. Evidence: [G0-R724](evidence/run724-pr176-ci-ui-pr170-nav-fix-d1-recheck-20270102-2228.md).



## G0-R724B — direct Cloudflare Worker binding-name verification

- Read-only Cloudflare GET of Worker script settings confirms bindings: `ADMIN_PASSWORD` (secret_text), `ADMIN_USERNAME` (secret_text), `DB` (D1), `GOOGLE_CLIENT_ID` (secret_text), and `GOOGLE_CLIENT_SECRET` (secret_text).
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the deployed Worker settings. No secret values were requested or read.
- GET of active version `64964be0-4b03-451b-a4ab-f89bad948723` confirms source annotation `f7d53334da560831c409a8425130416a13dce748`, PR #176 lineage.
- This confirms the Owner custody blocker remains live. No binding or secret was changed. Exact-head Biner CI #53318332171 and G0-537 #53318327783 remain IN_PROGRESS at this evidence point.



## G0-R724C — source-level Top Up conflict and safe Owner QA harness

- Reopened PR #176 candidate source. `migrations/0041_koin_topup_qris.sql` lines 118–153 creates `koin_topup_orders` and indexes; the replacement ledger allows `TOPUP_CREDIT`.
- `src/koin-topup.js` lines 3–4 defines the Dipay API and callback; lines 137–184 implement invoice creation, QRIS configuration, provider API calls and ledger credit.
- `src/index.js` line 8 imports the Top Up handlers; lines 620 and 675–689 expose Dipay invoice/callback routes; line 752 reports `topUp.enabled: true`; lines 912–950 route Koin Top Up requests. The production D1 Top Up table is absent and readiness is false, but the deployed v95 source lineage is PR #176 and its configuration is not the required disabled placeholder. This is a direct product-contract conflict; PR #176 remains Draft/unmerged.
- Reopened PR #170 `scripts/run-g0-537-qa-acceptance.mjs`: it explicitly uses disposable local D1, applies migrations with Wrangler `--local`, checks Top Up schema is absent, and states no Cloudflare API token, remote D1 binding or deployed Worker is used. It then tests direct Owner login, Owner-created Admin, role boundaries, and initial Global 50.00% policy/audit. This is an acceptable non-production QA harness.
- Exact-head Biner CI #53318332171 and G0-537 #53318327783 remain IN_PROGRESS on PR #170 head `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1` at this capture.


## G0-R725 — Owner/Admin candidate QA versus production custody (2027-01-02T23:28:10+07:00)

- Exact PR #170 head `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1` completed G0-537 QA run #53318327783 successfully on disposable isolated local D1 migrated through 0040.
- Direct Owner credential login, singleton Owner guard, Owner-created Admin, Admin login/role boundary, Global initial 50.00% PROBABILITY policy and policy audit all passed. The QA script explicitly used local Worker/local D1 only and removed its synthetic fixtures at exit.
- This closes the exact-head local Owner/Admin/Global-50 QA execution item, not production Owner custody.
- Production remains Owner=0, `owner_guard`=0, Admin/CLOSED=1, no `admin_user_assignments`, no `users.auth_epoch` or `sessions.auth_epoch`. Active Worker secret binding names do not include Owner credentials/bootstrap names; secret values were not read.
- Production D1 remains at migration 0028. No production Owner, Admin, Member, balance, ledger or Koin row was created or changed. Gate 0 remains NO-GO.
- Evidence: `evidence/run725-owner-qa-production-d1-recheck-20270102-2328.md`.


### G0-R725 exact Owner binding source proof

- The active Worker v95 source annotation is commit `f7d53334da560831c409a8425130416a13dce748` (PR #176 lineage). Its `src/index.js` direct Owner login path reads `OWNER_USERNAME` and `OWNER_PASSWORD`; absent pair returns `503 CONTROL_LOGIN_NOT_CONFIGURED`.
- Its alternate first-Owner bootstrap path requires `BINER_BOOTSTRAP_KEY` when the direct credential pair is not configured. Current production Worker secret metadata contains none of these three names. The existing `ADMIN_USERNAME`/`ADMIN_PASSWORD` bindings do not satisfy the Owner credential path.
- Production Owner custody is therefore still blocked even though the candidate's isolated local Owner/Admin QA passed. Evidence: `evidence/run725-owner-qa-production-d1-recheck-20270102-2328.md`.
