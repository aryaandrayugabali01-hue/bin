# Authentication and Account Isolation Audit — Gate 0

## 1. Production identity

- Active Worker: v89, 100% traffic.
- Active D1 migration: 0028.
- Users: 1 Admin and 11 Member.
- Owner: 0.
- `owner_guard`: 0 rows.
- `users.auth_epoch`: absent.
- `sessions.auth_epoch`: absent.
- `admin_user_assignments`: absent.
- Active Worker binding metadata has Admin and Google secret names plus D1 binding; Owner username/password and bootstrap-key bindings are absent.

## 2. Production source risks

- Worker v89 source has no `auth_epoch` or `admin_user_assignments` enforcement.
- Admin Member-list source is not assignment-scoped in the deployed v89 audit.
- A stale Admin/Member session cannot be proven invalidated by a per-user auth generation in production.
- Owner bootstrap route exists in source, but no Owner exists and active Worker bindings do not contain Owner/bootstrap settings.
- Owner/Admin role enforcement on every production route is not proven.

## 3. Session and Member ownership

- Main source resolves Member identity from the server-side session cookie.
- Member Koin account, rounds, and ledger queries use the authenticated `user.id`; client-supplied user IDs are not used as the owner selector in the Member handlers.
- Direct resource-ID tampering and A/B cross-account isolation still require QA evidence.
- Production Member sessions do not have auth_epoch generation binding.

## 4. QA remediation in PR #161

PR #161 QA branch now contains a schema-aware compatibility bridge:
- D1 0028 compatibility mode allows Member-only sessions using the legacy sessions schema.
- Admin/Owner routes fail closed with schema-required 503 until auth_epoch and Admin–Member assignment are present.
- Koin APIs fail closed until auth_epoch and the approved Koin contract migrations are present.
- Legacy Member password change revokes all existing sessions before issuing a new session.
- Regression test covers Member login/session, password-session revocation, blocked Admin/Owner bootstrap, and blocked Koin API on isolated D1 0028.

This remediation is **pending CI verification** at head `9a2cae97e44734f157dcbc023ed8f8a1b84befb3`; it is not deployed.

## 5. Owner and assignment acceptance still required

- Apply/verify approved migrations only after Gate 0 GO and release approval.
- Bootstrap exactly one Owner with a secure existing Worker binding process.
- Verify owner_guard singleton, role/session generation, and Owner recovery.
- Assign Admin–Member ownership and test A/B access, revocation, re-assignment, and direct resource-ID tampering.
- Verify every balance, round, ledger, statistics, notification, profile, and policy read is account-scoped.

**Gate 0:** NO-GO.


## Run 461 follow-up — 2026-12-24T04:52:00+07:00

- PR #161 current QA head: `266417682ec2e67043c8709f75d25ee29ee66521`.
- Exact-head validation run: `51446023869`, currently IN PROGRESS at this timestamp; source packing and isolated full D1 migration step have passed, regression test step is running.
- Earlier run `51443516340` on head `9a2cae97...` failed with 24 test failures. The first bridge implementation incorrectly treated schema-probe failures as D1 0028 and gated all privileged routes before normal auth/legacy-route checks.
- Follow-up fixes distinguish a failed/unknown schema probe from a confirmed old schema, preserve strict behavior for test doubles, narrow the legacy-schema gate to Admin/Owner login and Owner bootstrap, run the Koin schema gate only after Member authentication, and allow Owner login/bootstrap on auth_epoch schema before the assignment table while keeping Admin login and Owner Admin-management gated on assignment schema.
- Test fixture phone was normalized to `6281234567890`; the assignment-table count assertion now uses numeric conversion.
- These fixes are QA-only. No production Worker, D1, secret, user, balance, ledger, round, settlement, or public page was changed.


## Run 462 live Worker binding and Owner bootstrap recheck — 2026-12-24T05:38:04+07:00

Cloudflare Worker settings were queried read-only. Only binding names/types were returned; no secret values were requested or printed.

Active Worker secret bindings:
- ADMIN_PASSWORD
- ADMIN_USERNAME
- GOOGLE_CLIENT_ID
- GOOGLE_CLIENT_SECRET

Other binding: DB (D1). Plain variable names: none.

Missing Owner bootstrap bindings:
- OWNER_USERNAME
- OWNER_PASSWORD
- BINER_BOOTSTRAP_KEY

Production D1 still has 0 Owner users and 0 owner_guard rows. The deployed v89 currentUser() resolver does not compare session.auth_epoch with users.auth_epoch and does not enforce Admin–Member assignment. The deployed source commit is 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f. The assignment table is absent in production D1.

This confirms a production Owner bootstrap and privileged-session enforcement blocker. The QA candidate adds schema-aware fail-closed behavior and passed 458/458 tests on its prior exact head; the new 0035/0039/0040 matrix is still running. No secret was created or modified.


## Run 463 PR #161 QA schema matrix — 2026-12-24T06:22:16+07:00

PR #161 exact-head CI `51454703398` passed on `26c4398a22cb82dcd33fa1c1657ee2ac80bb0c04`; the dedicated test file blob is `5e11064a759444698d8aea73b5c77841bd44b460`.
- D1 0028 compatibility test: candidate allows Member-only legacy session operation, revokes old Member sessions on password change, and does not create an Owner or owner_guard.
- D1 0035 state: Owner login works with auth_epoch; Admin login fails closed with `ADMIN_ASSIGNMENT_SCHEMA_REQUIRED` until assignment migration is present.
- D1 0039 state: Admin login and claim of an unassigned QA Member succeed; cross-Admin Member visibility is rejected by the test.
- D1 0040 state: legacy BATCH_QUOTA endpoint returns 410 `LEGACY_FEATURE_DISABLED`.
- Historic Worker v89 test demonstrates that v89 accepts stale Admin sessions and does not enforce Admin–Member assignment after the newer schema is present. This confirms v89 is not an acceptable rollback target after those migrations.

The CI job ran `npm run check && npm test`: 462/462 passed, 0 failed, 0 skipped. The deployment job was SKIPPED. PR #161 remains Draft and unmerged.

Production remains at migration 0028 with no Owner, no owner_guard, no auth_epoch columns and no assignment table. QA results do not establish production Owner bootstrap or production account isolation. Gate 0 remains NO-GO.

## Run 464 live account and Owner login verification — 2026-12-24

Production D1 read-only account counts: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner. `owner_guard` has 0 rows; `admin_user_assignments` table is absent; `users.auth_epoch` is absent on migration 0028.

New QA integration test `tests/owner-control-login-d1.integration.test.mjs` (PR #161 head `c689cc453851ceef7daeade857dc12f03a1a0ae4`) covers secret-configured Owner control login, singleton owner_guard creation, logout/re-login without duplicate Owner, and fail-closed Admin/Owner login on D1 0028. CI is still running; this test is not yet accepted as passing evidence.

Production Owner bootstrap and Admin assignment remain blocked by the current production schema and missing Owner account/guard. No user record or secret was changed.

### Run 464 Cloudflare Worker binding/secret-name recheck

Cloudflare Worker settings API (read-only) returned these secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner-specific secret names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not requested or exposed.

Worker settings also confirm compatibility date `2026-11-16`, `nodejs_compat`, D1 binding `DB` to the existing `biner-db`, and observability enabled. This confirms the Owner bootstrap configuration blocker at the deployed Worker level.


## Run 465 deployed Auth/Owner binding recheck — 2026-12-24T08:39:22.419+07:00

Cloudflare Worker settings were read without retrieving any secret values. Binding names/types:
- DB — D1, existing database UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Secret names present: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET.
- Owner-specific secret names absent: OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY.

Production D1 aggregate confirms 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner, 0 owner_guard, no users/sessions auth_epoch and no admin_user_assignments table. Therefore deployed Owner login/bootstrap and Admin–Member assignment are not operationally provisioned in the current production snapshot.

PR #161 exact head c689cc453851ceef7daeade857dc12f03a1a0ae4 now has CI run 51473969498 / #2786 SUCCESS. The PR remains Draft; review list and review threads are empty. Its 37-file diff includes auth/session generation, Owner bootstrap, assignment, Koin engine, UI and migrations. Green CI is QA evidence only, not an independent security approval or production release authorization.


## Run 466 — PR #161 static auth/ownership review — 2026-12-24T08:56:18+07:00

Reviewed the PR #161 candidate at head `c689cc453851ceef7daeade857dc12f03a1a0ae4` (37 changed files; exact-head CI run #2786 passed; PR remains Draft and has no submitted reviews). Inspected the session resolver, Owner bootstrap, Admin assignment routes, assignment migration and Koin handlers:

- `src/index.js` Owner bootstrap (lines 1025–1124) checks the bootstrap key, rate limits by IP and user, enforces the singleton Owner/guard relation, checks session generation, issues an Owner-only cookie and writes an audit event.
- Admin Member list/claim/status routes (lines 1130–1174) derive the acting Admin from the authenticated session and filter Member access by an ACTIVE `admin_user_assignments` row. Status writes recheck the Admin session epoch in the same SQL write batch.
- Owner Admin lifecycle routes (lines 1185–1290) require the Owner role and singleton guard, increment auth_epoch when Admin status changes, revoke sessions, and release assignments on permanent Admin disable.
- `src/koin-engine.js` uses a server-session actor predicate with role/status/auth_epoch and Owner guard (lines 59–72). Member account/round handlers bind ownership to the authenticated `user.id`; Admin queries filter by active assignment. The inspected Member round/account/history paths do not consume a client-supplied `user_id`.
- `migrations/0039_admin_user_assignments.sql` enforces one ACTIVE assignment per Member, validates Admin/Member roles, restricts release to Owner, and prevents assignment-history deletion. Koin provisioning and PER_USER policy writes are guarded by assignment ownership in the candidate source/migration path.

No direct authorization bypass was found in the inspected paths. This is a preliminary source review only, not the required independent security review. PR #161 is 76 commits ahead and 1 commit behind current main, so it must be reconciled with current main and revalidated before review/merge. Production remains on migration 0028 with no auth_epoch columns, no assignment table and zero Owner guard rows; the candidate is not production-ready.


## Run 467 — production account and Owner isolation recheck — 2026-12-24T09:27:57+07:00

Read-only D1 aggregate evidence:
- User roles/status: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner.
- `owner_guard` has 0 rows. `admin_user_assignments` is absent.
- `users.auth_epoch` and `sessions.auth_epoch` are absent from the live table definitions.
- There are 11 session rows and 5 Google auth identity rows; no account identifiers or personal records were selected.
- Koin accounts, Admin provisioning operations, ledger, rounds and policy versions have zero rows. Legacy wallets remain 18 rows.
- The live Worker v89 exposes only the Admin/Google secret binding names documented in the previous settings audit; Owner bootstrap binding names remain absent.

PR #161 review status was rechecked: exact head `c689cc453851ceef7daeade857dc12f03a1a0ae4`, CI #2786 SUCCESS, 76 commits ahead / 1 behind current main, Draft, zero review submissions and zero review threads. Its base branch is the QA candidate branch that contains the unauthorized 12-symbol/QRIS Top Up scope. The PR head must not be treated as a clean auth-only release candidate. No direct bypass was found in the previously inspected candidate paths, but independent security review and clean-main reconciliation remain open.

No production account, role, session, assignment, Koin balance, ledger, round or Owner record was changed.

## Run 468 — clean-main Owner/auth candidate and live schema recheck — 2026-12-24T10:23:06+07:00

Production D1 was rechecked with aggregate SELECTs only. It remains at migration 0028; `users.auth_epoch` and `sessions.auth_epoch` are absent; `admin_user_assignments` is absent; `owner_guard` has zero rows. There is one ACTIVE Admin and eleven ACTIVE Members, with no Owner. Koin account/operation/ledger/round/policy tables remain empty. All queries report `rows_written=0` and `changed_db=false`.

The earlier PR #161 candidate was not used as a branch base. A clean QA branch was created directly from current main:
- Branch: `qa/gate0-owner-auth-clean-main-20261224-run468`
- Commit: `410b46d0c1b30a0827a923f246f3e81ffa8b11cd`
- PR: #170, Draft, open, mergeable, not merged.
- Base: `main` at `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Scope: auth session generation, stale-session write fencing, singleton Owner bootstrap/control, exclusive Admin–Member assignment, assignment-scoped Koin admin operations, PROBABILITY-only migration guards, and regression tests.

The clean branch tree was reconstructed from the candidate's 37-file diff against current main. It excludes `migrations/0038_koin_market_master_v3_symbols.sql`, `migrations/0041_koin_topup_qris.sql`, `src/koin-topup.js`, Top Up detail UI and the legacy `.vxc` market catalog. `src/ui.js` changes are limited to Owner Admin freeze/reactivate controls; the public page source is not part of the intended change. Legacy Dipay/finance API paths remain blocked by the central HTTP 410 guard.

Migration 0031 in the clean candidate seeds Global 50.00% only when an ACTIVE Admin exists, matching the Admin-only policy actor guard in migration 0039. Migration 0035 adds session generation fields; migration 0039 adds exclusive Admin assignment and server-side assignment guards; migration 0040 makes BATCH_QUOTA write paths archive-only. These are QA branch files only and have not been applied to production.

PR #170 Actions #2834 was still running at the time of this audit. The source-pack and full local migration-history steps had passed; regression test execution was in progress. Independent security review has not yet been submitted. Production Owner bootstrap secret names remain absent from the deployed Worker settings, and no Owner account/guard exists.

Decision: source-level reconciliation has progressed, but production auth/Owner/account isolation is still NO-GO. No production role, session, assignment, secret or user record was changed.

### Run 468 — schema-aware release preflight and session compatibility

The release preflight previously referenced `owner_guard` directly, so it could not run against current production D1 0028 where that table does not exist. PR #170 adds a read-only `sqlite_master` schema probe and a no-guard state query. It accepts the uninitialized zero-Owner state only; if an Owner record exists without the singleton guard, preflight fails.

The candidate Worker uses a deliberate D1 0028 compatibility boundary: Member registration/session lookup remains available; Admin and Owner login fail closed before privileged account writes until auth generation and assignment migrations are present. New tests exercise this boundary. The release workflow is changed on the QA branch to deploy the schema-aware Worker before migrations, preventing v89 from remaining active after the new auth/assignment schema is applied.

This change is QA-only and pending exact-head CI. Production still has no Owner guard or Admin assignments. Owner secret names/values are not configured or changed in this run. Production role enforcement remains NO-GO until migration, deployment and live acceptance evidence exist.

### Run 468 — deployed Owner secret-name inventory

Cloudflare Worker settings were read without requesting secret values. Present secret names are `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`. The required Owner names `OWNER_USERNAME`, `OWNER_PASSWORD` and `BINER_BOOTSTRAP_KEY` are absent. No secret value was read or recorded.

The Owner release preflight therefore remains blocked on production configuration even after the QA schema-aware preflight fix. No secrets were created, changed or exposed.



### Run 469 — live Owner/auth prerequisites and clean-main QA result

- Production D1 has 0 Owner records and 0 rows in the existing `owner_guard` singleton table. The table exists in migration 0028; the blocker is the missing Owner/guard row and missing auth-generation/assignment schema, not a missing `owner_guard` table.
- Production `users` and `sessions` have no `auth_epoch` column; `admin_user_assignments` is absent.
- Production Worker secret-name inventory contains Admin and Google names only. Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were never requested.
- PR #170's clean-main candidate includes migration 0035 auth generation, migration 0039 Admin–Member assignment, schema-aware Owner preflight and assignment-scoped Koin Admin guards. Exact source head `2690d0dfc321a31e221d027e2fc95f13bfe24678` passed CI #2848 (471/471; check and full local migrations PASS). PR remains Draft and has 0 independent reviews.
- The QA marker commit `273ac2f9a14250c79dc2826e5e2596292270ec24` does not change runtime auth code. Candidate restore remains pending because the default-branch restore workflow does not yet activate the candidate-aware workflow revision.
- Production Owner bootstrap and account isolation remain NO-GO until the approved Owner configuration, schema rollout, Worker compatibility, assignment data and cross-account live acceptance are proven under change control.

No production user, session, Owner record, assignment, secret, Worker, D1 row or public/auth page was changed.


### Run 470 — Owner bootstrap fail-closed regression

A source audit found that `POST /api/owner/bootstrap` used auth_epoch-dependent writes without an explicit schema capability preflight. On D1 0028, a Member with a configured bootstrap key could reach a SQL error rather than a controlled fail-closed 503. This was reproduced by code-path analysis against the verified D1 0028 schema.

QA fix committed on PR #170 branch as `5faf8ab81c5a08e42c4fcbcd03460b5ab79c74f2`: Owner bootstrap now returns `AUTH_SCHEMA_UPGRADE_REQUIRED` when the schema probe is unknown or auth_epoch is absent, before rate-limit or Owner writes. Added local-D1 regression test creates a synthetic Member session on migration 0028, supplies a random 256-bit bootstrap key, and asserts 503, zero Owner, zero owner_guard rows, zero auth_attempts and preserved Member session.

The fix is under CI #2861 and candidate production-snapshot restore run #253. No production Owner, session, user, secret or D1 row was changed. Independent security review remains outstanding.


### Run 470 supplement — deployed v89 historical source and rollback risk

The active Worker v89 source is now authoritatively mapped to commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` by successful deploy job #152266075106 in Actions run #1232; the logged version ID matches Cloudflare's active version ID.

The candidate test `historic-worker-v89-rollback-compatibility.test.mjs` pins this exact commit and source hashes. Its isolated harness demonstrates missing auth_epoch fencing for stale Admin sessions, missing Admin–Member assignment isolation, and an unsafe Owner-session boundary. Consequently v89 must not be used as rollback after migrations 0035/0039. The first schema-aware Worker candidate must be retained and verified as the rollback baseline. This is a source-harness result; no production rollback or live account mutation occurred.

## Run 471 — Owner bootstrap and assignment candidate recheck — 2026-12-24T11:26:12+07:00

- Production remains at migration 0028: 0 active Owner, 0 `owner_guard` rows, no `auth_epoch` columns, and no `admin_user_assignments` table. Active Worker v89 bindings expose Admin/Google secret names only; Owner bootstrap names remain absent. Secret values were not read.
- Current clean-main QA PR #170 head is `80a2951b8757357542f893a0b886c7435618e4ca`, based on main `242fe22363af465aa926dbb27acfd1e89f68d711`. Source now performs the Owner bootstrap auth-schema capability check before the bootstrap handler/rate-limit path and returns `AUTH_SCHEMA_UPGRADE_REQUIRED` when auth_epoch is absent or the probe is unknown (`src/index.js`, route dispatch preflight).
- The QA candidate includes local D1 0028 fail-closed coverage, auth_epoch session-generation tests, Owner singleton checks and Admin–Member assignment tests. Exact-head CI #2887 and production-snapshot restore rehearsal #265 are in progress; both have passed their setup/migration prerequisites but the source/regression suite is not yet complete.
- PR #170 has no submitted independent review. No production Owner provisioning, secret mutation, schema migration or session/account change occurred. Production cross-account A/B acceptance remains unproven.

## Run 472 — Owner/auth production and QA recheck — 2026-12-24T12:34:21.709+07:00 (Asia/Jakarta; UTC 2026-12-24T05:34:21.709Z)

Production D1 SELECT confirms 0 active Owner, 0 owner_guard rows, no users.auth_epoch, no sessions.auth_epoch, and no admin_user_assignments table. Active Worker v89 settings expose ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and D1 binding DB; OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Secret values were not read.

Two isolated QA-only test corrections were committed on PR #170 branch:
- tests/owner-control-login-d1.integration.test.mjs now asserts absence of owner-bootstrap:% rate-limit rows rather than requiring the entire auth_attempts table to be empty; the separate Member registration limiter legitimately creates its own row.
- tests/owner-session-generation-race.test.mjs now creates and populates Wrangler-compatible d1_migrations metadata while applying migrations to its in-memory SQLite fixture. Without this metadata, authSchemaCapabilities() treated the complete test schema as unknown and returned 503 before the intended session-generation race assertion.

Commits: 4732a1452b72d697e3358058acc374bd67b5a51f and ef2026699db84971639f9ae6df01bc5bbe5031c3. Exact-head CI #2894 / Actions 51518474665 is running; source packing, dependency installation and full local migration history passed, regression tests are in progress. PR #170 remains Draft with no independent review. Production Owner/bootstrap/account state was not changed.

## Run 474 — Owner/auth candidate review status

- PR #170 exact head `ac0578cf36d11941dfa71f3c0e3b91313ff0016f` passes exact-head CI and local D1 restore rehearsal. Tests cover Owner bootstrap, auth generation, assignment schema, Member-A/Member-B isolation and rollback compatibility.
- GitHub reports 0 review submissions, 0 inline review threads and 0 comments on PR #170. Independent security review is still outstanding; QA pass is not security acceptance.
- Production D1 has 0 Owner and 0 `owner_guard` rows; `auth_epoch` is absent from users/sessions; `admin_user_assignments` is absent. Worker settings expose only existing Admin/Google secret binding names; no Owner credential/bootstrap binding is present.
- No production user, session, role, secret or assignment was changed.

## Run 475 — clean-main Owner/auth candidate verification — 2026-12-24

PR #170 current QA head `ac0578cf36d11941dfa71f3c0e3b91313ff0016f` passed exact-head CI #2903 / `51530445599`: 476/476 tests, 0 failed, 0 skipped; Worker deployment skipped. Current-head restore #278 / `51530436078` also passed using a read-only production D1 export and isolated local D1 restore. The restored candidate verified migration history, integrity, foreign keys, Global 50.00% policy seed, and one active Global policy.

Production remains on migration 0028 with no Owner, zero owner_guard rows, no auth_epoch columns, and no admin_user_assignments table. Therefore candidate QA proves the tested code path only; it does not prove production bootstrap, assignment, or live account isolation. PR #170 remains Draft/unmerged and independent security review remains outstanding.

Full evidence: [Run 475 evidence](evidence/run475-production-d1-ci-recheck-20261224.md).


## Run 476 — fresh production Owner/role aggregate — 2026-12-24T16:31:09+07:00

Read-only D1 aggregate confirms 1 ACTIVE Admin and 11 ACTIVE Members, with no Owner role row and 0 `owner_guard` rows. Current table inventory also contains no `admin_user_assignments` table. This is aggregate-only evidence; no PII was queried or exposed. Production Owner/bootstrap and Admin–Member assignment remain NO-GO.


## Run 477 — fresh production auth schema and role aggregate

Current production D1 still has no Owner role row and zero `owner_guard` rows. `admin_user_assignments` is absent; `users.auth_epoch` and `sessions.auth_epoch` are absent. The aggregate contains 1 ACTIVE Admin and 11 ACTIVE Members. No personal records were selected. All checks were read-only with `rows_written=0` and `changed_db=false`.

PR #170 remains Draft/open with zero submitted reviews; its QA tests do not establish production Owner bootstrap or assignment. Auth/account-isolation remains **NO-GO**. See [Run 477 evidence](evidence/run477-frontend-source-coverage-d1-public-recheck-20261224.md).


## Run 480 — Owner/auth production parity and QA candidate — 2026-12-24T20:22:08+07:00

Production D1 still has no Owner row or owner_guard record, no `users.auth_epoch`, no `sessions.auth_epoch`, and no `admin_user_assignments` table. Current production remains on migration 0028. PR #170 candidate head `406af69609ba0d32a52e94439fcb9a07d5fc7442` passed exact-head CI and isolated restore, but the candidate remains Draft/unmerged and has no formal independent review submission. This is QA evidence only; production Owner/bootstrap and Admin–Member assignment acceptance remains NO-GO.

Full evidence: [Run 480](evidence/run480-d1-market-public-ci-recheck-20261224.md).


## Run 481 — production auth/Owner isolation recheck — 2026-12-24

Read-only D1 inspection confirms: no Owner role row, `owner_guard` count 0, no `users.auth_epoch`, no `sessions.auth_epoch`, and no `admin_user_assignments` table. Production currently has 1 ACTIVE Admin and 11 ACTIVE Members. No user identity or personal record was selected.

PR #170's isolated QA candidate adds auth generation and assignment enforcement, and its exact-head CI/restore are green, but production schema and Worker v89 have not been upgraded. The candidate remains Draft/unmerged and has no formal independent review submission. Production ownership parity is therefore still NO-GO.

All D1 checks were SELECT-only (`rows_written=0`, `changed_db=false`). No user, session, role, assignment, credential or secret was modified. Full evidence: [Run 481](evidence/run481-current-recheck-20261224.md).


### Run 481 — deployed Owner bootstrap binding verification

Cloudflare's direct active-version metadata lists only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` as secret bindings. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. This matches the production D1 finding of 0 Owner and 0 `owner_guard` rows. No secret values were read or changed. Owner bootstrap remains a production blocker.

## Run 482 — production Owner/auth and candidate recheck — 2026-12-24T22:26:49+07:00

Cloudflare active Worker settings were read via GET. Only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` secret names are present; Owner bootstrap names are absent. No secret values were read.

Live D1 aggregate and schema SELECTs confirm 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner, 0 owner_guard rows, no `users.auth_epoch`, no `sessions.auth_epoch`, and no `admin_user_assignments` table. No personal records were selected.

PR #170 candidate HEAD `406af69609ba0d32a52e94439fcb9a07d5fc7442` remains Draft/unmerged. Exact-head CI `51587208446` and isolated production-snapshot restore `51587199599` both completed SUCCESS; PR evidence reports 477/477 tests, with deployment skipped. GitHub review submissions and inline review threads remain empty. A separate formal human security review is still required.

Production account/role/session/assignment state was not changed. Gate 0 remains NO-GO. Full evidence: [Run 482](evidence/run482-live-readonly-20261224.md).

## Run 482 — A/B ownership source proof and test coverage boundary — 2026-12-24

Current-main source confirms Member ownership is taken from the hashed session cookie:
- `src/index.js` `currentUser()` joins the session's server-side `user_id` to the active user; no client-selected Member owner is used.
- `src/koin-engine.js` scopes Koin policy/account/round list/detail/ledger queries and round idempotency to `user.id`. Foreign round detail IDs return 404.
- `src/index.js` profile/password and notification list/read operations are scoped to `user.id`.
- Current-main Admin Koin endpoints do not enforce Admin–Member assignment for Per User policy, provisioning and account detail. PR #170 candidate adds assignment predicates for these paths and filters Admin overview/audit to assigned Member accounts, but it remains QA-only.
- Current-main `tests/koin-engine.test.mjs` has a specific foreign-round detail isolation test. It does not establish full A/B negative coverage for balance, ledger, statistics, profile and notifications; broader test evidence remains BELUM DIKETAHUI.
- Current-main session query has no `auth_epoch` check. PR #170 adds session-generation fencing; production D1 and Worker remain on the old schema/source.

No API, session, user or Koin state was changed. Gate 0 remains NO-GO.


## Run 484 — Live source, Worker, D1, and Arena regression recheck (2026-12-25)

Source-level main audit confirms authenticated session-derived Member identity and per-user SQL predicates for account, rounds, round detail, and ledger. Admin Koin routes accept Admin/Owner roles. Production identity remains incomplete: 0 Owner, owner_guard 0 rows, no Admin–Member assignment table, and active Worker v89 has no OWNER_USERNAME / OWNER_PASSWORD / BINER_BOOTSTRAP_KEY bindings. PR #170 remains Draft with no submitted review; production Owner/assignment acceptance is unverified.


## Run 484 follow-up — PR #170 candidate QA and CI verification

PR #170 candidate source adds auth_epoch capability gating, fail-closed privileged sessions while legacy D1 0028 is active, Owner bootstrap credential/key validation, and exclusive Admin–Member assignment triggers. Its migrations 0035, 0039, and 0040 are present on the QA branch; candidate CI and isolated restore pass. Active production Worker v89 still lacks OWNER_USERNAME, OWNER_PASSWORD, and BINER_BOOTSTRAP_KEY bindings; production D1 lacks auth_epoch and admin_user_assignments. No independent review has been submitted.

## Run 485 — deployed-v89 session and Owner parity

Direct inspection of active Worker v89 confirms that Member identity is resolved from the hashed session cookie and the server-side `sessions.user_id` join. Member Koin operations bind to that resolved `user.id`; no client-supplied Member owner is used by the inspected paths.

The deployed v89 session query does not enforce `auth_epoch` and does not include the current-main Owner-guard predicate. Admin Koin dispatch checks `user.role` for Admin/Owner but has no Admin–Member assignment predicate. Production D1 confirms:
- 0 users with role Owner;
- 0 `owner_guard` rows;
- no `users.auth_epoch` or `sessions.auth_epoch`;
- no `admin_user_assignments` table.

The active Worker version metadata contains no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding names. Secret values were not read. Owner bootstrap/login remains unavailable on the active v89 configuration until the required release path and production acceptance are completed.

PR #170 candidate HEAD `406af69609ba0d32a52e94439fcb9a07d5fc7442` has passing exact-head CI and isolated restore evidence, but remains Draft/unmerged. GitHub formal review submissions and inline review threads are empty; separate human security approval remains outstanding.

Full evidence: [Run 485](evidence/run485-deployed-v89-api-owner-d1-pr171-20261225.md). Production auth/ownership Gate 0 remains NO-GO.


## Run 486 — Owner binding and review-state recheck

Cloudflare Worker settings GET returned only ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and D1 binding DB. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; secret values were not read. Production D1 still has no Owner account, no owner_guard row, no users.auth_epoch, no sessions.auth_epoch and no admin_user_assignments table.

PR #170 remains Draft/unmerged. Exact-head CI is green and isolated restore passed, but GitHub formal review submissions and inline review threads remain empty. No independent human security approval is evidenced. The current production Worker remains v89 and does not enforce auth_epoch or Admin–Member assignment. Auth/Owner Gate 0 remains NO-GO.

Full evidence: evidence/run486-api-external-consumers-live-d1-20261225.md.


## Run 488 — A/B account ownership matrix

| Resource | Candidate evidence | Production-v89 result |
|---|---|---|
| Balance + aggregate stats | koin-engine-d1.integration.test.mjs lines 323–336; foreign user_id ignored for A and B | Member session-scoped in inspected source; auth_epoch absent |
| Round log/list | same test lines 338–342 | Member session-scoped |
| Round detail | same test lines 240–242; foreign Member receives 404 ROUND_NOT_FOUND | Member session-scoped |
| Ledger | same test lines 343–350; A/B rows remain separate | Member session-scoped |
| Profile | user-runtime.test.mjs lines 64–83; A/B body user_id spoof ignored | Profile update uses resolved user.id |
| Notifications | notifications-runtime.test.mjs lines 178–221; A/B session, query/body tampering, foreign ID 404 and mark-all scope | Reads and writes use resolved user.id |
| Admin assignment | admin-user-assignment.test.mjs lines 46–85; cross-Admin provisioning/policy/detail denied | v89 has no assignment table or predicate |
| Role portal | role-isolation.test.mjs lines 61–130 | v89 has separate role cookies but no auth_epoch/Owner guard generation check |

Candidate PR #170 source and tests are QA-only. New notification A/B test commit 871f5634118a59d36845db4f1bd9db47b892d93f is awaiting CI run 51670111299; validation is still in progress. Production D1 confirms no Owner, no owner_guard, no auth_epoch columns and no admin_user_assignments table. Production account/ledger/round/policy rows remain zero. External HTTP consumers remain BELUM DIKETAHUI.

**Decision:** Member A/B query ownership is supported by inspected source and candidate tests, but production Owner/Admin assignment isolation is not release-ready. Gate 0 remains NO-GO. Full evidence: evidence/run488-api-owner-isolation-20261225.md.

## Run 490 — production parity and PR #170 review recheck

Production D1 SELECT confirms migration 0028, 0 Owner rows, 0 owner_guard rows, no `admin_user_assignments`, no `users.auth_epoch` or `sessions.auth_epoch`, and zero Koin account/ledger/round/policy-version rows. `rows_written=0`; `changed_db=false`.

PR #170 remains Draft/open at exact head `871f5634118a59d36845db4f1bd9db47b892d93f`. Exact-head CI `51670111299` passed, but formal review submissions and inline review threads are both empty. The candidate source includes Owner singleton/session-generation checks and Admin–Member assignment enforcement, but these candidate controls are not deployed to Worker v89/D1 0028. Independent human security review and production Owner/assignment acceptance remain NO-GO.

Full evidence: [Run 490](evidence/run490-public-baseline-d1-owner-review-20261225.md).


## Run 492 — production Owner and account-isolation snapshot

Production D1 aggregate counts: 1 active Admin, 11 active Members, 0 Owner; `owner_guard` table exists with 0 rows; `admin_user_assignments` table is absent; `users.auth_epoch` and `sessions.auth_epoch` columns are absent; 11 sessions exist. Worker v89 bindings include Admin username/password, Google client ID/secret and D1 only; no Owner bootstrap binding appears. Secret values were not accessed.

PR #170 still has 0 formal review submissions and 0 inline review threads. Candidate source/CI evidence does not establish production Owner bootstrap, Admin–Member assignment enforcement or auth-generation parity. Owner/account-isolation gate remains NO-GO.

Full evidence: [Run 492](evidence/run492-production-d1-market-public-20261225.md).

## Run 493 — production Admin assignment trigger check

D1 trigger koin_admin_operation_validate_user only checks target_user_id resolves to an ACTIVE role=user. No Admin–Member assignment predicate is present in the trigger. The admin_user_assignments table is absent in production schema 0028; owner_guard exists but has zero rows. This does not prove every API route is exploitable, but database-level assignment enforcement is not present. PR #170 candidate remains unmerged and undeployed.

## Run 494 — Owner/assignment candidate restore

- PR #170 remains Draft/open with 0 formal review submissions; independent security review is still required.
- Candidate branch head after trigger-only commit: `967d4e1a5f4d8257474b1b4bf82145a4e6953ddb`. The preceding code commit `871f5634118a59d36845db4f1bd9db47b892d93f` differs only in `tests/notifications-runtime.test.mjs` (A/B notification ownership regression).
- Exact candidate restore workflow #413 / `51718585066` checks out the exact triggering candidate commit. Read-only D1 export, pre-migration 0028 verification, isolated restore, candidate migrations, integrity/foreign-key and Global-policy verification have passed; exact candidate source/regression suite is still running.
- Candidate verifier checks `users.auth_epoch`, `sessions.auth_epoch`, `admin_user_assignments`, migrations 0035/0039/0040, Koin 50,000 cap, PROBABILITY-only and batch retirement guards. It does not create or provision a production Owner.
- No production Owner, assignment, auth_epoch, Koin account, or ledger provisioning was performed.


## Run 495 live Owner and candidate-auth recheck — 2026-12-25 11:28 WIB (Asia/Jakarta)

Production D1 read-only results: role aggregate 1 Admin / 11 Member / 0 Owner; `owner_guard` 0 rows; `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent. Current Worker secret-name list contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; Owner bootstrap secret names are absent. Secret values were not accessed.

PR #170 candidate head `967d4e1a5f4d8257474b1b4bf82145a4e6953ddb` passed Biner CI #3101 (478/478) and isolated production-snapshot restore #413 (478/478; candidate migrations applied only to local D1). Candidate behavior on production D1 0028 is explicitly fail-closed for privileged Admin/Owner paths; it does not provision an Owner in production. PR #170 remains Draft/open/unmerged with 0 formal reviews and no requested reviewers. Independent security review and production Owner/bootstrap/assignment acceptance remain open.


## Run 496 candidate source audit — 2026-12-25 11:46 WIB (Asia/Jakarta)

Candidate branch `qa/gate0-owner-auth-clean-main-20261224-run468`, current head `0a54734a920290c25aa7ea9c26ace7180b8251b1` (PR #170, Draft/unmerged):

- `src/index.js` schema capability and session lookup distinguishes legacy D1 0028 from the auth-generation schema. On D1 0028, Member sessions retain a legacy compatibility path; Admin/Owner privileged paths fail closed until `auth_epoch` exists. Owner sessions additionally require the exact singleton `owner_guard` binding.
- First Owner claim requires a 256-bit bootstrap key and a Member session, then batches singleton guard insert, Member→Owner role promotion, auth-generation increment, Owner session creation, old Member-session revocation and audit event. The integration test covers audit failure rollback, successful claim, one-winner concurrent claim, old-session revocation and Owner recovery. Direct Owner credentials are required after the singleton is initialized; bootstrap key is first-claim only.
- `src/admin-member-assignment.js` binds assignment claims to an active Admin session/auth generation; active assignment is unique per Member; assigned-Member detail uses the assignment predicate in the same query. Migration 0039 adds database guards for Admin/Member roles, exclusive assignment, Owner-only release with reason, and assignment checks on Koin Admin operations and Per User policy/audit writes.
- `src/koin-engine.js` checks privileged actor/session generation and assignment ownership before Admin-scoped Koin/policy operations.
- Candidate migration sequence: 0031 Global 50.00% seed only when an active Admin exists; 0032 50,000.00 Koin stake cap; 0033 batch-policy INSERT/UPDATE retirement; 0035 auth_epoch; 0039 Admin–Member assignments; 0040 policy/round INSERT+UPDATE guards, batch-table INSERT+UPDATE+DELETE guards, and immutable legacy BATCH_QUOTA policy rows.
- Production D1 is still at 0028, so none of these candidate migrations is live. Production Owner state and secret-name gaps remain unchanged.

Source/test evidence: `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`, `tests/owner-control-login-d1.integration.test.mjs`, `tests/owner-secret-preflight.test.mjs`, `tests/check-owner-secrets-schema-compatibility.test.mjs`, `tests/admin-user-assignment.test.mjs`, and `tests/historic-worker-v89-rollback-compatibility.test.mjs`. These are candidate QA evidence, not production acceptance. Independent formal security review remains outstanding.


## Run 497 — live Owner bootstrap preflight

Cloudflare GET secret-binding metadata (names/types only) shows `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. The required `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` bindings are absent; no secret values were retrieved.

Production D1 SELECT confirms 0 Owner rows and 0 `owner_guard` rows. `admin_user_assignments` is absent, and `users.auth_epoch` / `sessions.auth_epoch` are absent. Candidate `scripts/check-owner-secrets.mjs` evaluates this live metadata as `OWNER_AUTH_MODE_NOT_CONFIGURED`; the production deployment workflow runs this check before Worker deployment and D1 migration. The preflight was not run through a production deployment, and no Owner was provisioned.

PR #170 candidate tests cover direct Owner credentials, first-claim bootstrap-only mode, singleton state, fail-closed behavior and D1 0028 compatibility. Candidate CI #3107 and restore #419 pass 479/479 in isolated QA; PR #170 remains Draft with zero formal reviews. Production Owner acceptance remains NO-GO. Evidence: [Run 497](evidence/run497-owner-preflight-rollback-20261225.md).


## Run 499 — independent review identity check (2026-12-25)

- PR #170 currently has zero formal review submissions, zero inline review threads and no requested reviewers.
- Its two inspected issue comments are authored by the repository owner.
- The 100 most recent repository commits and 100 most recent listed PRs identify only the repository owner as author.
- The second linked GitHub identity is `indrabli00-bot`; GitHub profile and repository permission checks identify it as a bot with read-only permission. It is not an eligible independent human reviewer.
- No independent human reviewer is identified by the current connected evidence. The independent review requirement remains open; no approval was fabricated.


## Run 502 — production auth and ownership recheck (2026-12-25)

Fresh aggregate D1 SELECT confirms 1 ACTIVE Admin, 11 ACTIVE `user` accounts, 0 Owner and 0 `owner_guard` rows. Both auth_epoch columns and `admin_user_assignments` remain absent in production migration 0028. Deployed Worker v89 binding metadata contains DB and Admin/Google secret names only; Owner bootstrap bindings are absent. No secret values or user PII were accessed.

PR #170 candidate exact-head CI and isolated restore both pass 483/483 and include Owner/auth/assignment migration checks on an isolated D1 clone. This does not establish production Owner bootstrap or live A/B account isolation. PR #170 still has no independent formal reviewer. Gate 0 remains NO-GO.


## Run 503 — fresh production identity and assignment recheck (2026-12-25T17:28:32+07:00)

Read-only aggregate SELECT reconfirms 1 ACTIVE Admin, 11 ACTIVE Members, 0 ACTIVE Owners and 0 `owner_guard` rows. Production schema still has no `admin_user_assignments`, `users.auth_epoch`, or `sessions.auth_epoch`. Koin account/ledger/round/policy tables remain empty. No PII was selected or emitted; no credentials or secret values were accessed. Production Owner bootstrap and A/B isolation remain NO-GO.


## Run 503 — Owner bootstrap source and schema-generation parity

Current-main Owner bootstrap source `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` and PR #170 candidate blob `ae55a2932a2af4e99e5cb391451b5c9e8b09064f` use the Owner secret pair or a first-claim bootstrap key and require `users.auth_epoch` / `sessions.auth_epoch` for session-generation fencing. Production D1 0028 lacks both columns; migration `0035_auth_session_generation.sql` is not live. Production v89 has no Owner secret binding names, 0 Owner rows and 0 owner_guard rows. Candidate preflight `scripts/check-owner-secrets.mjs` would fail closed with `OWNER_AUTH_MODE_NOT_CONFIGURED` for this state. Candidate CI includes passing tests for D1-0028 fail-closed bootstrap, no configured Owner auth mode, real Wrangler/local-D1 bootstrap and concurrent singleton claims; this is not production acceptance.

Migration `0039_admin_user_assignments.sql` is also absent from production 0028 and is required for exclusive Admin-to-Member ownership. Migration `0040_retire_batch_quota_write_paths.sql` contains the active batch retirement guards; those are not live. No secret values, PII or production state were modified.

## Run 503 — deployed Worker v89 Owner/auth source parity

The actual deployed v89 script-content response was fetched read-only (response SHA-256 4450c74f7112e71e289c63c3041d3002e6d5e272dda9edc8073f5a1ec1107328; 2,570,868 bytes). It contains the legacy Owner bootstrap path but no auth_epoch or admin_user_assignments references. The bootstrap key is compared using direct string equality; owner_guard insertion, role promotion and audit are separate writes. This differs from the PR #170 candidate's constant-time key validation, generation-fenced Owner session and atomic batch.

Production Worker v89 binding metadata contains no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY names. Direct Owner login is therefore not configured; first-claim bootstrap has no configured key. Owner production authentication remains NO-GO. The deployed source hash is evidence of the script content response, not a Git commit SHA; source commit parity remains BELUM DIKETAHUI.


## Run 506 — deployed-v89 Owner bootstrap and authorization correction

The Run503 statement that deployed v89 `POST /api/owner/bootstrap` uses the Member session path is incorrect and is superseded by direct source evidence. Deployed `src/index.js` lines 593–596 route every `/api/owner/*` request, including bootstrap, through `biner_owner_session` before the handler. Lines 651–662 then reject `user.role==='owner'` with 409. A Member cannot reach first claim; an Owner reaches the handler only to be rejected. The production route is unusable.

Live secret-name metadata contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner username/password/bootstrap-key names are absent. No secret values were accessed. Production D1 has 0 Owner rows, 0 owner_guard rows, no `users.auth_epoch`, no `sessions.auth_epoch`, and no `admin_user_assignments`.

Current main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` has a first-claim Member-session fallback, Origin/Sec-Fetch-Site mutation validation and atomic guard/role/session/audit batch. It fails closed when auth_epoch schema capability is missing; production remains at migration 0028.

PR #170 candidate head `0734662318b75f47d58800b142b5f516a66e8fc9` adds generation-fenced sessions, Owner guard binding, constant-time bootstrap-key comparison, dual-scope bootstrap throttling, atomic bootstrap/recovery and Admin–Member assignment checks. Exact-head CI #51755738504 and isolated restore #51755731361 pass 483/483. PR #170 remains Draft/unmerged with zero formal review submissions and zero inline review comments.

Member Koin/profile/notification reads are session-scoped; round detail and notification ID queries include session-derived `user.id`. Admin Koin target UUIDs are not assignment-scoped in deployed v89. Admin status changes also lack assignment predicates. Production A/B assignment isolation remains NO-GO. No production auth/account/session/ledger mutation occurred.



## Run 507 — auth-generation and Admin assignment source correction

Fresh current-main source inspection supersedes the prior statement that current main fails closed when auth_epoch is missing:

- Current main src/index.js blob c2cd7b2ba170b2858e347dc96e1bc340ec1b2735 contains zero auth_epoch references and zero admin_user_assignments references. currentUser() checks session token hash, expiry, user ACTIVE status, and Owner singleton guard; it does not compare a session generation.
- Current main requireKoinAdminUser() checks the Admin session, then the Owner session, and returns either identity. It has no assignment predicate. Admin Koin target-user operations therefore remain unscoped to an assigned Member.
- Current main Owner bootstrap does use one D1 batch for guard, role promotion, Owner session issuance, audit and Member-session deletion, and its route can use the Member session for first claim. This fixes the v89 route dead-end but does not provide auth-generation revocation.
- The exact PR #170 candidate branch source blob ae55a2932a2af4e99e5cb391451b5c9e8b09064f contains 55 auth_epoch references and 8 admin_user_assignments references. Candidate HEAD 0734662318b75f47d58800b142b5f516a66e8fc9; exact-head CI #51755738504 and isolated restore #51755731361 succeeded. PR remains Draft/unmerged with zero formal review submissions.
- Production D1 users has 14 columns and no auth_epoch; admin_user_assignments does not exist; owner_guard has zero rows. Owner and Admin assignment remain NO-GO.

No user/session/account data was changed. Evidence: evidence/run507-api-contract-error-retry-external-consumer-closure-20261225.md.

## Run 510 — production ownership schema recheck (2026-12-26T00:31:51+07:00)

Fresh production D1 SELECT/PRAGMA evidence confirms 12 users (1 ACTIVE Admin, 11 ACTIVE Members), 0 Owner rows and 0 owner_guard rows. The users table has no auth_epoch column; admin_user_assignments is absent. The seven Koin account/operation/ledger/round/policy/audit/batch tables remain empty.

The deployed-v89 Admin Koin path therefore has no production assignment table to enforce. PR #170 remains a Draft QA candidate with auth-generation and Admin–Member assignment changes; its exact candidate head is not production evidence and has no independent formal reviewer approval. Owner and Admin–Member assignment acceptance remain NO-GO. No user or session data was selected or changed.

## Run 510B — independent review state

GitHub review submissions were rechecked for PR #170 and PR #60. Both returned zero submitted reviews. PR #170 remains Draft/unmerged; PR #60 remains Draft/unmerged. The PR #170 QA candidate and its passing CI/isolated restore rehearsal do not satisfy the required independent security reviewer approval. Owner and Admin–Member assignment remain NO-GO.


## Run 511 — independent review availability

- PR #170 remains Draft/open at head `0734662318b75f47d58800b142b5f516a66e8fc9`; no requested reviewers, 0 submitted reviews and 0 inline review threads.
- PR #60 remains Draft/open at audit head `f8c6a80f79b4a2cfb38de1b69b019079ed318c93`; no requested reviewers and 0 submitted reviews.
- Main repository root and `.github` contain no CODEOWNERS, SECURITY.md or CONTRIBUTING.md; `.github` contains only workflows.
- GitHub branch-protection read is HTTP 403 to the connected integration; required-review policy is BELUM DIKETAHUI.
- Collaborator-list endpoint is unavailable through the connected GitHub fetch action; no eligible independent reviewer was identified. No review was fabricated or substituted with the secondary bot identity.

**Independent human security review: NOT PROVIDED / NO-GO.** Full evidence: `evidence/run511-public-baseline-telemetry-independent-review-20261226.md`.


## Independent review brief prepared — Run511

Added `docs/gate0/INDEPENDENT_SECURITY_REVIEW_BRIEF.md` for PR #170 exact head `0734662318b75f47d58800b142b5f516a66e8fc9`. It scopes Owner bootstrap, auth_epoch, Admin–Member assignment, policy/round snapshot, BATCH_QUOTA retirement, Koin rounding/settlement, GET side effects, Market Reference, deploy/rollback and privacy minimization. The reviewer brief is not a substitute for a formal independent human review; no reviewer is currently assigned.


### Run 513 addendum — Owner bootstrap and rollback boundary (2026-12-26T03:33:08+07:00)

- Live Worker secret metadata has only ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. No secret values were read.
- Production Owner state is empty: 0 Owner users, 0 owner_guard rows, 0 matching guard; admin_user_assignments is absent; users.auth_epoch and sessions.auth_epoch are absent on D1 0028.
- Candidate Owner preflight explicitly fails the observed production binding set as OWNER_AUTH_MODE_NOT_CONFIGURED. Candidate local D1 tests prove direct Owner credentials create exactly one guarded Owner after auth_epoch exists, and D1 0028 Owner bootstrap fails before rate-limit/account writes.
- Candidate source is generation-bound and role-bound. However the active v89 rollback test proves v89 accepts stale Admin sessions, lists cross-Admin/unassigned Members, and accepts a Member token copied into the Owner cookie namespace to bootstrap Owner after auth_epoch/assignment migrations.
- Therefore v89 cannot be an approved rollback target after migrations 0035/0039. Gate 0 remains NO-GO pending a schema-aware rollback target, Owner secret preflight, and independent security review.
- Evidence: `docs/gate0/evidence/run513-owner-bootstrap-assignment-production-parity-restore-review-20261226.md`.


## Run 515 — Owner and account-isolation live binding recheck (2026-12-26T05:37:51+07:00)

Cloudflare Worker settings were read without exposing secret values. Active binding names are `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner credential/bootstrap binding is configured. Production D1 still has 0 Owner rows, 0 `owner_guard` rows, no `admin_user_assignments`, and no auth-generation columns in users or sessions. The 1 Admin / 11 Member population does not satisfy Owner bootstrap or Admin–Member assignment acceptance.

PR #170 remains a Draft QA candidate with no submitted formal review. Its successful exact-head CI and isolated restore rehearsal do not replace production Owner setup or the required independent human security review. Owner/account isolation remains NO-GO.



## Run 517 — live Owner and account-isolation binding recheck (2026-12-26T07:30:42+07:00)

Cloudflare Worker settings expose only the Admin/Google secret binding names; Owner username/password/bootstrap-key bindings are absent. Production D1 remains at migration 0028 with 0 Owner rows, 0 owner_guard rows, no admin_user_assignments table, and no auth_epoch columns on users or sessions. The aggregate user count remains 1 ACTIVE Admin and 11 ACTIVE Members.

PR #170 remains Draft/open at actual head `ec95c22a4cf877d4264618f121f0afe8a5cfc30d`, with no requested reviewers and zero formal reviews. Its exact-head CI and isolated restore pass are QA-only and do not establish production Owner bootstrap or A/B assignment enforcement. Owner/account isolation remains NO-GO.

No secret values, user PII, production account, role, session, or D1 data were read beyond aggregate/schema metadata or changed. Full evidence: `evidence/run517-production-d1-worker-recheck-20261226.md`.

## Run 520 — Admin A/B assignment evidence and live boundary (2026-12-26T10:22+07:00 Asia/Jakarta)

PR #170 candidate exact head `ec95c22a4cf877d4264618f121f0afe8a5cfc30d` contains an Admin–Member assignment implementation and isolated regressions. The integration test at `tests/koin-engine-d1.integration.test.mjs:144–159` proves Admin A can claim a Member and Admin B receives 404 for cross-Admin claim, provisioning, PER_USER policy and account-detail access; `250–257` proves the overview only exposes rounds belonging to the calling Admin's assigned Members. The test uses an in-memory SQLite D1 adapter and synthetic QA identities. Separate assignment tests cover exclusive concurrent claim, stale auth_epoch, assignment-trigger enforcement, Owner-only release and immutable history.

Exact-head CI `51851488482` passed 484/484; isolated snapshot restore `51851486321` passed through migration 0040. These results are candidate QA only. PR #170 remains Draft/unmerged with zero formal reviews and zero inline review threads.

Production remains unprotected by Admin–Member assignment: main source has no assignment predicates, production D1 migration is 0028, `admin_user_assignments` and auth_epoch columns are absent, and the active v89 Worker is not the candidate. Owner count is zero. Therefore A/B assignment is **not accepted in production** and the Auth/ownership Gate 0 row remains NO-GO. Full Worker-level Admin claim/list route tests and a candidate A/B test against the restored local D1 clone remain open.
undefined

## Run 522 — restored-production-clone Admin A/B HTTP isolation PASS

Candidate PR #170 head `fc1fbe9a7cf9e47363e4160ae809b07e2fced973`, restore workflow run `51903304765` / #518. The test ran the real candidate Worker under Wrangler local HTTP against the non-empty production D1 snapshot restored into ephemeral local D1, after candidate migrations through 0040.

The gated test `tests/admin-assignment-restored-d1-http.integration.test.mjs` passed:
- Anonymous Admin list: 401.
- Member cookie sent to the Admin-only session namespace: 401. This is correct because Admin routes resolve only `biner_admin_session`; no source authorization change was needed.
- Admin A list/claim/status response schemas: PASS.
- Admin B cross-Admin claim/list/status attempts and unassigned/foreign resources: 404.
- Repeat claim idempotency: PASS.
- Foreign `user_id` query/body tampering does not redirect target ownership: PASS.
- Freeze/reactivate advances `auth_epoch` and revokes Member sessions: PASS.
- Exactly one assignment audit row in the local clone: PASS.

Restore run result: 485 tests passed, 0 failed, 0 skipped. The test and synthetic identities were confined to ephemeral local D1. This is candidate QA evidence only; production D1 0028 has no `auth_epoch` columns or `admin_user_assignments` table, and PR #170 is still Draft/unmerged with no independent formal review.

## Run 524 — production Owner and assignment parity recheck (2026-12-26T14:31:20+07:00 Asia/Jakarta)

Fresh production D1 SELECT confirms 1 Admin, 11 Members and 0 Owner; `owner_guard` row count is 0; `admin_user_assignments` table is absent; `auth_epoch` is absent from `users` and `sessions`. The Global policy-control singleton exists and is unpaused, but no policy versions exist. Candidate Admin A/B HTTP regression remains isolated QA evidence only and does not establish production assignment enforcement. Auth/Owner isolation remains NO-GO.

## Run 527 — production auth parity and candidate review refresh (2026-12-26T16:31:19.359+07:00 Asia/Jakarta)

Fresh production D1 PRAGMA/SELECT confirms `users.auth_epoch` and `sessions.auth_epoch` are absent, `admin_user_assignments` is absent, Owner count is 0 and `owner_guard` count is 0. The current deployed Worker remains v89 at 100%; production is still migration 0028.

PR #170 remains Draft/open/unmerged at exact head `fc1fbe9a7cf9e47363e4160ae809b07e2fced973`. Formal review submissions: 0; inline review threads: 0. Its current candidate CI #3471 passed 484 tests, 0 failed, 1 skipped; isolated production-snapshot restore #518 passed 485/485. These are candidate QA results, not production auth acceptance or independent security approval.

Auth/ownership Gate 0 remains NO-GO until Owner/bootstrap and assignment enforcement are present and verified in the existing production architecture under the approved release process.
Full evidence: `docs/gate0/evidence/run527-public-route-and-production-parity-20261226.md`.

## Run 527 auth render follow-up (2026-12-26T16:33:11.686+07:00 Asia/Jakarta)

Fresh Playwright render evidence confirms the public `/?auth=login` and `/?auth=register` forms render (HTTP 200), and both privileged login pages render username/password inputs (HTTP 200). No credentials were entered and no form was submitted. This does not prove Owner account provisioning or successful Owner authentication. Production still has 0 Owner, 0 owner_guard rows, no admin_user_assignments table, and no auth_epoch columns. Auth/ownership remains NO-GO.


## Run 528 — fresh session/Owner/Admin assignment parity

Fresh current-main source review confirms Member Koin ownership is session-derived, but current-main Worker source has no `auth_epoch` or `admin_user_assignments` references. Admin Koin overview/detail/provisioning/PER_USER policy are not assignment-scoped, and the Koin Admin router still accepts Owner. The deployed-v89 source is weaker: `currentUser()` does not enforce the Owner singleton guard and does not validate a session generation; its bootstrap path relies on the Owner-cookie namespace and separate guard/role writes.

Fresh production D1 SELECTs confirm migration 0028, zero Owner, zero `owner_guard` rows, no assignment table, and no `auth_epoch` columns in users/sessions. The aggregate population is one active Admin and eleven active Members. No Koin account, ledger, round or policy records exist.

PR #170 candidate source contains session/user auth_epoch comparison, guarded Owner identity, Owner Koin denial and Admin assignment predicates. Its assignment migration and A/B/HTTP tests are candidate-only; PR remains Draft/unmerged with zero formal reviews and zero inline threads. Candidate CI/restore passes do not establish production acceptance. Auth/account isolation remains **NO-GO** pending reviewed candidate, Owner bootstrap proof, production parity and exact release/rollback acceptance.

## Run 529 — Owner/Auth generation and Admin assignment candidate review

PR #170 exact candidate HEAD `fc1fbe9a7cf9e47363e4160ae809b07e2fced973` remains Draft/open/unmerged. Candidate source implements role-specific session cookies, `auth_epoch` checks, singleton Owner guard, Owner bootstrap/recovery, and exclusive Admin–Member assignment checks. Targeted review of `src/index.js`, `src/admin-member-assignment.js`, migrations 0035/0039 and restored-D1 HTTP tests found no direct bypass in the inspected paths. This is not an independent security review.

The restored-D1 HTTP regression covers anonymous/Member-cookie rejection, Admin A/B assignment isolation, repeat-claim idempotency, foreign `user_id` tampering, cross-Admin 404, status validation, freeze/reactivate session revocation and one assignment audit row. Exact-head candidate CI #3471 passed 484/485 with one skipped; restored snapshot #518 passed 485/485. Deployment was skipped in both.

Fresh production checks still show 0 Owner, 0 owner_guard rows, absent `auth_epoch` columns and absent assignment table. Production Worker secret-name inventory contains Admin/Google names only; `OWNER_USERNAME`, `OWNER_PASSWORD` and `BINER_BOOTSTRAP_KEY` are absent. Owner login/bootstrap is not provisioned in production. PR #170 has zero formal review submissions and no requested reviewer. Gate 0 remains NO-GO.

## Run 530 — Owner credential recovery regression

Bootstrap-only mode is first-claim only. Direct Owner credentials are required after the Owner singleton is created; the current valid Owner session can use the bootstrap endpoint to reissue a session, and guarded Google identity can provide the separate Google recovery path. A preflight warning was added on PR #170 to tell operators to configure both direct credentials before the four-hour Owner session expires. The warning exposes secret names only, never values. No Owner login/authorization runtime code changed. PR #170 remains Draft and has zero formal reviews; production Owner and Owner secrets are absent. Gate 0 remains NO-GO.


## Run 531 — Owner recovery exact-head acceptance and production binding recheck — 2026-12-26 19:25 WIB (Asia/Jakarta)

### Production evidence (Cloudflare read-only)

- Worker `biner`: active version **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, **100% traffic**.
- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: applied migration history contains 28 rows and ends at `0028_winrate_multiplier_contract.sql`.
- `owner_guard` table **exists** in migration 0028, but contains **0 rows**. Owner users: 0.
- `users.auth_epoch` and `sessions.auth_epoch` are absent; `admin_user_assignments` is absent.
- Active accounts: 1 Admin and 11 Members.
- `koin_policy_control`: 1 row; policy versions and policy audit: 0; Koin accounts, ledger and rounds: 0.
- Owner secret-binding metadata lookup returned none of `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. Secret values were not requested or read.
- All D1 inspection was SELECT-only; every query reported `rows_written=0`. No production write occurred.

### QA candidate Owner recovery proof

PR #170 candidate `4b7f0de006789090d0c7df4cf54442cda3c1254f` contains:
- Owner preflight that reads only secret binding names/types and checks the Owner singleton with SELECT queries.
- Bootstrap-key mode accepted only while no Owner exists; an initialized Owner requires the direct credential pair for the release preflight.
- Invalid secret type, partial credential pair, disabled Owner, inconsistent singleton/guard state, missing auth mode, malformed Cloudflare response, or nonzero D1 `rows_written` fail closed.
- Google OAuth recovery test accepts only the active singleton Owner whose identity matches `owner_guard`; it creates a Strict four-hour Owner-only session and audit event. Mismatched guard and multiple Owner rows are rejected.
- Secret-value access is explicitly prohibited by tests; only binding metadata is retained.

### Acceptance boundary

QA Owner recovery and preflight tests pass on the candidate, but production still has no Owner, no Owner secret bindings, no auth-generation columns, and no Admin–Member assignment table. PR #170 remains Draft and has zero formal reviews. Independent security approval and production parity remain open.

**Gate 0: NO-GO.**


## Run 532 independent-review and live Owner parity recheck — 2026-12-26 20:31 WIB

- PR #170 remains Draft/open/unmerged at HEAD `4b7f0de006789090d0c7df4cf54442cda3c1254f`; requested reviewers and formal review submissions are both empty.
- The current connected project identity is the PR author, so it cannot provide the independent approval required by Gate 0. No secondary GitHub identity was used.
- Candidate CI #3676 and isolated restore #589 pass, but production still has no Owner, no Owner secret names, empty `owner_guard`, no `auth_epoch` columns, and no `admin_user_assignments` table.
- Production role aggregate is 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner. The candidate's QA bootstrap/assignment tests do not prove production Owner provisioning or route-level isolation.
- Independent security approval and production auth/assignment parity remain critical NO-GO items.
- Evidence: `evidence/run532-independent-security-public-market-rollback-20261226.md`.


## Run 533 — Owner and Admin assignment route comparison

- Current-main `requireKoinAdminUser()` can return an Owner session for the Admin Koin router; the current-main Koin Admin endpoints have no Admin–Member assignment predicate. General Admin user listing/status routes also lack the assignment table because migration 0039 is absent from main.
- Current-main Member Koin ownership is session-derived and round/detail/ledger queries bind to the session user. This does not close the Admin assignment boundary.
- PR #170 candidate exact HEAD `4b7f0de006789090d0c7df4cf54442cda3c1254f` changes Koin Admin authentication to Admin-only, rejects Owner with `OWNER_ADMIN_OPERATIONS_FORBIDDEN`, validates `auth_epoch`, and adds exclusive assignment claim/list/status paths.
- Candidate source has an atomic `INSERT OR IGNORE` claim guarded by active Admin identity and session generation. Status updates require the Member to be assigned to the current Admin, increment auth generation, revoke Member sessions and add an audit record.
- Candidate CI #3676 and isolated restore #589 pass; these are QA-only. PR #170 remains Draft/unmerged with no requested reviewer, formal review submission or inline review thread.
- Production D1 recheck confirms 0 Owner, 0 owner_guard rows, no users/sessions auth_epoch and no admin_user_assignments table. Owner secret names are absent from current production metadata (values not read).
- Full external consumer ownership and production request-origin inventory remain BELUM DIKETAHUI.

**Auth/account isolation remains NO-GO.** Evidence: [Run 533](evidence/run533-api-external-consumer-rollback-control-20261226.md).


### Run 533 follow-up — Direct production Worker source proof

The exact active Worker version 89 bundle was fetched from Cloudflare. It has no `auth_epoch` or `admin_user_assignments` symbols and no Owner credential/bootstrap binding names. D1 separately confirms 0 Owner rows, 0 owner_guard rows, and no auth-generation or assignment schema. PR #170 assignment-aware code remains candidate-only; production route isolation is not accepted.

Evidence: [Run 533](evidence/run533-api-external-consumer-rollback-control-20261226.md).


### Run 533 candidate regression extension — pending exact-head verification

The existing PR #170 QA branch received a table-driven extension to `tests/role-isolation.test.mjs` covering Owner denial across nine Admin Koin endpoints, Member denial across Admin Koin/general Admin/Owner routes, Owner-cookie rejection on general Admin routes and Admin-cookie rejection on Owner routes.

Candidate test commit: `ce32db97b912146d8ad16acf5ab47c994e7a0e43`; restore trigger commit: `b72f2191ce4c07f634f0ea5197d723b6b84bb413`. GitHub returned no workflow run or commit status for these exact commits. The new test is NOT YET VERIFIED and does not clear the production Owner/assignment gap.

Evidence: [Run 533 candidate regression](evidence/run533-route-isolation-regression-candidate-20261226.md).


## Run 534 — production Owner and user-state recheck

Current production D1 recheck (two SELECT aggregates) returned 1 Admin with status CLOSED and 11 Users with status CLOSED. No Owner record and no owner_guard row exist. `admin_user_assignments` is absent; `auth_epoch` is absent from both `users` and `sessions`. Cause of the changed user statuses compared with the prior Run 533 snapshot is BELUM DIKETAHUI and requires a non-PII audit trail explanation before any activation or Owner acceptance.

The current PR #170 test candidate also exposed a test-harness defect: cookie-authenticated mutation requests omitted same-origin metadata and were rejected by the CSRF guard before role assertions. The test helper was corrected on the QA branch in commit `b86409a6ef404c3c6703d40c1329f8121997e0ef`; runtime auth code was not changed. Exact-head CI #3749 was still running at capture time.


### Run 534 follow-up — unexplained all-CLOSED production account state

A second read-only aggregate confirms all 12 production user rows are CLOSED (1 Admin, 11 User), with no Owner and zero owner_guard rows. Aggregate audit_logs contains registration/login/logout/profile events but no status/close/disable action. Current main registration source omits status and the D1 default is ACTIVE; the reason for all-CLOSED status is therefore BELUM DIKETAHUI. No user PII or audit metadata payload was read. This is a critical live-auth acceptance blocker.


### Run 534 follow-up — Owner secret binding and status-trigger evidence

Worker settings expose only the existing Admin and Google secret names; no Owner credential or bootstrap secret name exists. No secret values were retrieved. Production `users` has default status ACTIVE and no triggers, yet all 12 existing rows are CLOSED. The aggregate audit log contains no status-change event. The cause of the all-CLOSED state is BELUM DIKETAHUI.


## Run 536 — Owner bootstrap mode and current account state

- Current production has zero Owner, zero owner_guard rows, no auth_epoch, no Admin–Member assignment table, and all 12 existing accounts CLOSED. No status-change audit event explains this state; cause remains BELUM DIKETAHUI.
- Cloudflare Worker secret-name list exposes only existing Admin and Google secret names. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent; no secret values were read.
- Candidate PR #170 provides a direct Owner credential mode: paired `OWNER_USERNAME` + `OWNER_PASSWORD` resolves to `DIRECT_CREDENTIALS`; `ensureOwnerControlUser` creates the singleton and owner_guard when no Owner exists. This mode does not require an ACTIVE Member. The separate one-time bootstrap-key endpoint does require an ACTIVE Member session.
- This direct-credential route is a viable QA/release bootstrap path for the current all-CLOSED Member snapshot, but it is not configured or deployed. Production remains NO-GO pending schema-aware Worker, migrations, credentials and controlled acceptance.
- Candidate Admin assignment trigger accepts ACTIVE/FROZEN Member only; CLOSED accounts are not eligible for assignment. Existing CLOSED Members have no Admin-side reactivation path in the candidate route inventory; whether those accounts should remain permanently closed or require a separately authorized recovery path is BELUM DIKETAHUI.
- Evidence: [Run 536](evidence/run536-deployed-v89-source-d1-auth-default-market-20261226.md).



## Run 537 — direct Owner credential and Admin role-boundary QA

- On the existing isolated QA D1 (`biner-qa-db`, UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`), the actual candidate Worker was started locally with a remote QA D1 binding. No deployed Worker was changed.
- Direct Owner credential login succeeded without the bootstrap key. The first Owner claim created exactly one active Owner and one `owner_guard` singleton row.
- The Owner created exactly one active managed Admin; the Admin logged in using the managed-account password verifier.
- Role separation passed: Owner access to Admin Koin controls returned 403; Admin access to Owner account-management returned 401/403.
- QA D1 now retains two synthetic control users, one Owner guard, one Global policy and one audit row. No QA Koin account, ledger or round was created.
- Production remains unchanged: zero Owner/guard, no Owner secret names, no `auth_epoch`, no `admin_user_assignments`, and 12 existing accounts remain CLOSED. Their status provenance remains BELUM DIKETAHUI.
- This closes the direct-credential/Owner singleton/Admin creation rehearsal only in QA. Production Owner bootstrap, account-status provenance, independent review and live acceptance remain NO-GO.
- Evidence: [Run 537](evidence/run537-owner-direct-credential-global-50-qa-acceptance-20261227.md).

## Run 538 production/QA isolation delta

- Production D1 lacks \`auth_epoch\` on both users and sessions, lacks \`admin_user_assignments\`, has zero active Owner/Admin and zero \`owner_guard\` rows. Current Worker settings expose no Owner credential/bootstrap secret names; secret values were not read.
- Candidate PR #170 includes migration 0035 auth-session generation and migration 0039 exclusive Admin assignment, plus tests for Google Owner recovery, stale-session generation races and Admin-only Global seed.
- Existing Run 537 QA fixture has one active Owner, one active Admin, one Owner guard and one Global 50 policy/audit; no Koin accounts, ledger or rounds. Run 538 did not write to QA D1 because the browser workflow failed before executing its script.
- Production account isolation remains unverified and NO-GO until the candidate migrations and live Owner/Admin readiness are proven through approved release evidence.


## Run 540 — Owner/Admin QA acceptance finalized; production remains blocked

The three exact-trigger workflows completed successfully on candidate commit `2aab281de9d853d784339e44111199808ba895e3`. G0-537 QA confirms direct Owner credential login without bootstrap key, singleton Owner/guard, Owner-created Admin, managed Admin login, strict Owner/Admin route separation, and initial Global 50.00% PROBABILITY policy with Admin actor/audit. The existing QA D1 readback confirms one ACTIVE Owner, one ACTIVE Admin and one owner_guard row; no Member assignment was created in this rehearsal.

Production remains unchanged and does not meet parity: 0 Owner, 0 owner_guard rows, no Owner secret names, no auth_epoch columns, no Admin assignment table, and all 12 current users are CLOSED. The cause/provenance of the all-CLOSED state remains **BELUM DIKETAHUI**. PR #170 remains Draft/unmerged with zero formal reviews and zero review threads; the candidate's passing tests are QA evidence, not independent security approval or production acceptance.

Evidence: [Run 540](evidence/run540-final-qa-restore-and-production-recheck-20261227.md); QA run [#51997117942](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51997117942).


### Run 540 follow-up — Owner source support is present but not configured in production

Cloudflare active Worker settings list Admin and Google secret names only; Owner username/password/bootstrap bindings are not configured. The v89 source nevertheless contains the Owner control-login branch reading `env.OWNER_USERNAME` and `env.OWNER_PASSWORD`. Production D1 still lacks auth_epoch columns and the Admin assignment table, and Owner/owner_guard counts remain zero. This is a configuration/schema parity gap, not proof that the Owner login code is absent. No secret values were read or changed.


## Run 541 — Owner credential and candidate release review (2026-12-27T04:33:17+07:00)

- Active Worker secret metadata contains only Admin and Google secret names; no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. Secret values were not accessed.
- Production D1 has 12 CLOSED accounts (1 Admin, 11 Members), 0 Owner, 0 owner_guard rows, no auth_epoch columns and no admin_user_assignments table.
- PR #170 remains OPEN/DRAFT/UNMERGED with zero formal reviews and no requested reviewer. QA-only release guard now fails closed if an authorized production release lacks a Cloudflare token; regression test is pending exact-head CI #52011778494.
- Owner direct credential/Admin/Global 50.00% acceptance remains proven only in isolated QA; production Owner/account recovery and ownership isolation remain NO-GO.


## Run 541 deployed Worker binding confirmation (2026-12-27T04:36:24+07:00)

Active version 89 bindings include D1 `DB`, Admin secret names and Google OAuth secret names only. No Owner credential or bootstrap secret binding is present. Version metadata has no `workers/commit_sha` annotation, so deployed source commit identity remains BELUM DIKETAHUI. Secret values were not retrieved.


## Run 541 release guard regression result (2026-12-27T04:40:16+07:00)

PR #170 candidate CI #52011778494 passed the new test `Authorized production release fails closed when Cloudflare token is missing` (test 274). This confirms missing Cloudflare credentials cannot produce a green authorized release job on the candidate. Independent formal security review remains 0; PR #170 is still Draft/unmerged.

## Run 542 production and QA account-isolation recheck (2026-12-27T05:29:04+07:00 Asia/Jakarta)

Production aggregate remains 1 Admin CLOSED and 11 users CLOSED, with no Owner and owner_guard row count 0. users.auth_epoch and sessions.auth_epoch are absent; admin_user_assignments is absent. No production Koin account, ledger, round or policy records exist. These facts keep live Owner/Admin and A/B account-isolation acceptance blocked.

Existing remote QA D1 has one ACTIVE Owner, one ACTIVE Admin, one Owner guard row, one Admin-attributed Global policy at 5000 bp / PROBABILITY and one policy audit. This QA database has 38 migrations through 0041 and is schema-drifted from current main/PR #170, so the remote QA rehearsal is not exact-candidate schema proof. The exact candidate production-snapshot restore workflow is running against an isolated local clone; regression suite outcome remains pending at this timestamp.

Evidence: [Run 542](evidence/run542-exact-head-restore-prod-qa-schema-recheck-20261227.md).
## Run 543 — Owner/Admin HTTP acceptance extended to exact restored production clone (2026-12-27T06:34:11+07:00)

On the existing PR #170 QA branch, tests/admin-assignment-restored-d1-http.integration.test.mjs now boots the local Worker against the restored production snapshot clone with ephemeral Owner credentials, logs in through the direct Owner route, verifies the Owner singleton guard, creates two Admins through Owner management, logs both Admins in, checks Owner cannot access Admin Koin controls and Admin cannot access Owner management, and checks Global 50.00% / PROBABILITY / enabled with an Admin actor and one audit event. Existing Admin A/B assignment isolation, foreign user_id tampering, freeze/reactivate auth_epoch and session-revocation assertions remain.

The new exact-head restore/HTTP workflow is Run #52025511838 and was IN_PROGRESS at capture after the read-only export, exact 0028 check, local restore/migrations and integrity verifier passed. This does not prove production Owner readiness: production still has zero Owner and owner_guard rows, migration 0035 auth_epoch and migration 0039 assignment are not applied. Formal independent security review remains absent.


## Run 545 — Owner/Admin direct credential and exact restored-clone isolation acceptance

The exact candidate Owner/Admin acceptance is now proven in two isolated contexts:
- Existing `biner-qa-db`: fresh direct Owner credential login without bootstrap key, Owner singleton guard, Owner-created Admin, Admin direct login and Owner/Admin route separation passed in G0-537 run `51982902703`.
- Exact restored-production-snapshot clone: candidate Worker local HTTP test passed direct Owner credential login, Owner guard, creation/login of two managed Admins, Owner denial on Admin Koin APIs, Admin denial on Owner management, and initial Global 50.00% / PROBABILITY / enabled policy with Admin actor and one audit event. The same test retained Admin A/B assignment isolation, foreign `user_id` tampering rejection and freeze/reactivate auth-generation/session-revocation checks. Exact restore run: `52031938441`, candidate HEAD `55754515f74b20e40f7a10711cead51986a0aeb4`.
- The later G0-537 run `52031938444` only re-verified the persisted QA fixture; the direct-creation proof is from the earlier fresh run and the exact restored-clone HTTP integration test.

Production auth/account isolation remains **NO-GO**: D1 is still migration 0028, has no Owner or owner_guard row, no auth_epoch columns and no Admin assignment table; all 12 existing user rows are CLOSED and their status provenance is BELUM DIKETAHUI. Active Worker v89 has no Owner credential/bootstrap binding names. PR #170 remains Draft/unmerged with zero formal review submissions. These QA proofs do not authorize production migration, provisioning or deployment.

Evidence: [Run 545](evidence/run545-g0-537-direct-owner-admin-global50-exact-restore-20261227.md).

## Run 546 exact restored-clone acceptance and production identity (2026-12-27T09:32:29+07:00)

- Exact candidate restored-production-snapshot workflow `52031938441` passed 492/492 tests with zero skipped. The restore-only Owner/Admin/Global HTTP integration test ran in this context.
- Remote G0-537 acceptance workflow `52031938444` also passed: direct Owner credential, singleton guard, Owner-created Admin, Admin login/role boundary, Global 50.00% PROBABILITY and audit acceptance. Its QA database has historical schema drift and is not the exact-candidate schema proof.
- Live production D1 remains migration 0028 with 12 CLOSED users (1 Admin, 11 Members), 0 Owner, 0 owner_guard, no auth_epoch columns and no admin_user_assignments table. Active Worker settings have Admin and Google secret names only; Owner secret names are absent.
- PR #170 remains Draft/unmerged with no formal reviews. Codex review could not run because of usage limits. QA acceptance does not establish production Owner provisioning or live account isolation.

**Gate 0:** NO-GO.


## 9. Additional Gate 0 security regression found and fixed

Source review of PR #170 found that `authSchemaCapabilities()` required migrations 0031/0032/0033 but did not require migration 0040, and the Koin API route allowed requests to proceed when the schema capability probe returned unknown. This left a fail-open path if the batch-retirement guard migration were missing or the schema probe failed.

Fixes on the existing candidate branch:
- `src/index.js`: require migration `0040_retire_batch_quota_write_paths.sql` (four required Koin contract migrations) and fail closed for Koin API requests when the schema probe is unknown or the required contract is incomplete. Commit `1e62c2d0a741ef106e970464cf3ce7c3dfa6cf9d`.
- `tests/auth-runtime.test.mjs`: add runtime regression for missing migration 0040 and unknown schema probe; deterministic token follow-up. Commits `0fe2722d6db643b2561bef024e568a9804999170` and `f50a20aafc181f10844f1b22b4c2cd753480fbff`.
- `docs/gate0/evidence/run468-restore-rehearsal.trigger`: retrigger exact production-snapshot restore for the latest candidate. Commit `221b91b947af33048e92f203ce20a1500ae6995f`.

Latest candidate head: `221b91b947af33048e92f203ce20a1500ae6995f`. CI run `52045808205`, G0-537 QA run `52045801688`, and restored-production-snapshot run `52045801684` are in progress. No PASS is claimed for this new patch until those workflows complete.


## Run 546 PR #170 shared-file impact review

The changed-file inventory contains `src/index.js` and `src/ui.js`, so both shared files were inspected. The `src/ui.js` patch hunks are limited to Admin, Owner and Member Koin views/navigation; no public landing or login-page markup/style hunk was found. The `src/index.js` patch changes backend session/auth, Owner/Admin API enforcement, assignment-scoped data access and Koin schema gating; no public landing HTML/CSS route was changed. Auth backend changes are tied to the evidenced production schema gaps (missing auth_epoch/assignment/Owner state) and have regression coverage in auth-runtime, google-auth, role-isolation, Owner bootstrap and restored-D1 HTTP tests. Independent formal review remains outstanding; PR #170 is still Draft.


## Run 548 Owner/auth production recheck — 2026-12-27T11:29:58+07:00

The existing Worker secret-binding metadata was rechecked by name only. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. The current production D1 snapshot has 12 CLOSED users (1 Admin, 11 Member), no Owner, an existing `owner_guard` table with 0 rows, no `auth_epoch`, and no `admin_user_assignments`.

Candidate source requires direct Owner credentials for `/api/owner/login`; the bootstrap key is only a first-claim path when no direct credentials exist. The `check-owner-secrets.mjs` preflight accepts direct credentials or a bootstrap key while no Owner exists. With all three bindings absent, production Owner authentication is not configured. No secret was created or changed, and no production identity was provisioned.

The separate QA D1 fixture remains evidence only for the isolated Owner/Admin rehearsal. Production Owner/auth isolation remains NO-GO pending gated schema parity and authorized Owner credential bootstrap.


## Run 549 — Owner guard and exact-clone acceptance correction

Production D1 0028 contains the `owner_guard` table, but the table has 0 rows and there is no active Owner identity. `users.auth_epoch` and `sessions.auth_epoch` are absent; `admin_user_assignments` is absent. The production user aggregate is 1 Admin/CLOSED and 11 user/CLOSED. All observations came from read-only schema/aggregate queries (`rows_written=0`).

On exact candidate head `9834ed4e574cf5ca70811ae8350a51e23ef206ca`, the production-snapshot restore workflow #739 passed the restored-clone HTTP integration test for direct Owner credential login, Owner-created Admins, role separation, Admin A/B assignment isolation, and initial Global 50.00% / PROBABILITY with Admin-attributed audit. Separate remote QA workflow #16 failed closed because its existing `biner-qa-db` contains out-of-scope migrations 0038/0041 and the Top Up table; this does not invalidate the isolated restored-clone pass and is not production evidence.


## Run 549 — Worker v89 source-to-repository and test parity

Cloudflare API reports active Worker v89 created 2026-12-15T04:30:15.055542Z, deployed at 100% traffic. The active version ETag and binding names are recorded in `GATE0_BASELINE.md`. The deployed script scan found legacy `.vxc` symbol validation and a 100,000.00 Koin stake maximum, while current main/candidate `src/koin-engine.js` use the four canonical symbols and 50,000.00 Koin. The active deployed script does not contain the candidate migration capability gate. Git commit provenance for version 89 remains BELUM DIKETAHUI.

Exact candidate CI #4190 and isolated production-snapshot restore #739 pass; these do not establish deployed v89 parity. G0-537 remote QA #16 correctly fails closed on the stale 0038/0041 QA D1. Production remains unchanged.


## Run 549 — exact v89 rollback security regression

The passing CI test `tests/historic-worker-v89-rollback-compatibility.test.mjs` verifies the active Worker v89 source against historical commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` and reproduces, on an isolated D1 clone, three post-migration security failures in v89: stale Admin session remains accepted after `auth_epoch` rotation; Admin list/claim scope exposes Members assigned to another Admin or unassigned; and a Member session copied into the Owner cookie namespace can pass the historic Owner bootstrap path. The current candidate rejects those cases. This test is QA evidence only; no production identity or session was touched.

The same CI test confirms the current candidate supports Member-only operation on production D1 migration 0028 while failing closed for Owner/Admin and Koin APIs until required auth/Koin migrations are present. The test title still contains a historical PR #161 label; the test ran on the current PR #170 candidate head.

## Run 552 — Owner binding and account aggregate recheck (2026-12-27T15:27:14+07:00)

Read-only Worker settings metadata lists Admin and Google secret binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Secret values were not accessed.

Production D1 has no Owner role in the aggregate, owner_guard=0, no admin_user_assignments table, and no auth_epoch column in users or sessions. Role/status aggregate: 1 Admin/CLOSED, 2 Members/ACTIVE, 11 Members/CLOSED. One additional ACTIVE Member was created at 2026-12-27T07:49:14.818Z, after the Run 551 snapshot. This is a new account-state observation, not a change made by this audit run; creation actor/source remains BELUM DIKETAHUI. No user identity or PII was queried.

PR #170 remains Draft/open; GitHub currently reports 0 formal review submissions and 0 inline review comments. Owner/Admin A/B and Global 50.00% acceptance remains QA-only on an isolated restored production snapshot. Production Owner bootstrap and account-isolation acceptance remain NO-GO.

## Run 553 — password-registration provenance and Owner preflight (2026-12-27T16:31:14+07:00 Asia/Jakarta)

Fresh non-PII production aggregates show 1 Admin/CLOSED, 2 Member/ACTIVE and 11 Member/CLOSED; active Owner count is 0 and owner_guard row count is 0. The admin_user_assignments table is absent; users.auth_epoch and sessions.auth_epoch are absent. Worker settings expose only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET as secret binding names; OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. Secret values were not accessed.

The account delta previously marked BELUM DIKETAHUI is now traced without selecting identity fields: a USER_REGISTERED audit event at 2026-12-27T07:49:14.818Z has registrationMethod=password; joining its entity_id to users by role/status matched exactly one ACTIVE Member row with the same created_at timestamp. This confirms the registration method, not the human actor's identity. No email, phone, user ID or raw metadata was read.

PR #170 still has zero formal review submissions and zero inline review threads. Candidate Owner/Admin assignment tests remain isolated QA evidence; production Owner authentication and account isolation are not ready.

**Gate 0: NO-GO.** No production user, role, session, secret, binding, assignment or account data was changed.


## Run 556 — production Owner secret and account-state preflight (2026-12-27T19:34:36+07:00)

Read-only Cloudflare Worker secret-binding metadata contains no `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY`; four other secret bindings are present. Secret values were not requested or printed.

Read-only D1 Studio aggregate/schema checks confirm latest migration 0028; 1 Admin/CLOSED, 2 Member/ACTIVE and 11 Member/CLOSED; `owner_guard` has 0 rows; `admin_user_assignments` is absent; `koin_accounts`, `koin_ledger` and `koin_rounds` each contain 0 rows. All queries were SELECT-only. Production Owner authentication and Admin assignment parity remain **NO-GO**; no credential or account was provisioned.


## Run 557 — Owner binding and D1 preflight (2026-12-27T20:30:01+07:00 Asia/Jakarta)

Read-only Worker settings returned only binding names/types: ADMIN_PASSWORD (secret_text), ADMIN_USERNAME (secret_text), DB (d1), GOOGLE_CLIENT_ID (secret_text), GOOGLE_CLIENT_SECRET (secret_text). Owner bootstrap binding names remain absent; secret values were not retrieved. D1 latest migration is 0028; owner_guard=0; admin_user_assignments table absent; Koin accounts/ledger/rounds each 0. User aggregate is 1 Admin/CLOSED, 3 Member/ACTIVE, 11 Member/CLOSED; latest ACTIVE Member delta source is BELUM DIKETAHUI. All SQL/PRAGMA operations were read-only with rowsWritten=0 and changed_db=false.


## Run 558 — Owner auth and session ownership source audit

Main source `src/index.js` uses server session cookies `biner_session`, `biner_admin_session`, `biner_owner_session`; Koin routes enforce role-specific access and round owner is derived from session user.id. Owner first-claim bootstrap requires an active Member session plus `BINER_BOOTSTRAP_KEY` when direct credentials are absent; direct Owner login requires `OWNER_USERNAME` and `OWNER_PASSWORD`, and direct credentials remain required after Owner initialization. Live Worker settings expose only ADMIN_USERNAME, ADMIN_PASSWORD, DB, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Owner binding names are absent; D1 owner_guard=0 and no Owner exists. The only Admin is CLOSED. `admin_user_assignments` is not used by active main source; current Admin provisioning is via Owner-managed `/api/owner/admins` and `users.role`. Owner/auth remains NO-GO.


## Run 559 — deployed Owner configuration and production data recheck (2026-12-27T21:28:57+07:00 Asia/Jakarta)

- Cloudflare Worker v89 settings were read directly. Binding names/types only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding exists. Secret values were not read.
- Production SELECT-only aggregate: Owner users=0; `owner_guard` rows=0; active Admin users=0. Koin accounts, ledger, rounds, policy versions, policy audit and policy batches each contain 0 rows; `koin_policy_control` contains 1 row whose semantic state was not queried.
- Latest applied migration remains 0028. Owner bootstrap and Admin/Global initialization are not production-accepted.
- The active main role model uses `users.role` and Owner-managed Admin endpoints; absence of `admin_user_assignments` is not independently treated as a blocker.
- SQL metadata: rows_written=0; changed_db=false. No account, credential, session, role, balance or ledger was changed.
- Evidence: `evidence/run559-production-owner-qa-public-recheck-20261227.md`.


## Run 564 — Owner/Admin QA rehearsal isolation

- PR #170 candidate contains direct Owner credential login and Owner-created Admin role-boundary acceptance, but its previous remote QA rehearsal failed closed because shared `biner-qa-db` contained out-of-scope migrations 0038 and 0041 plus `koin_topup_orders`.
- Read-only Cloudflare verification confirmed that shared QA D1 migration history; no cleanup or mutation was performed.
- Updated the existing PR #170 acceptance harness to use a disposable local D1 and local Worker, with local migration apply and cleanup. No Cloudflare token or remote D1 is used by the new test path.
- Exact-head Owner/Admin acceptance is pending (run #21); Biner CI is in progress (run #4439). No PASS claim yet.
- Production remains blocked: active Owner=0, active Admin=0, owner_guard rows=0, Admin assignment/auth_epoch schema absent.
- Evidence: `evidence/run564-owner-qa-local-d1-isolation-20261228.md`.


## Run 566 — production role and Owner prerequisite recheck (2026-12-28T01:32:31+07:00 Asia/Jakarta)

- SELECT-only role/status aggregate remains 1 Admin/CLOSED, 4 Member/ACTIVE and 11 Member/CLOSED. Active Admin=0; active Owner=0.
- `owner_guard` exists but contains 0 rows. `admin_user_assignments` is absent. Neither `users` nor `sessions` has an `auth_epoch` column.
- Koin accounts, Admin operations, ledger, rounds and policy rows remain empty. No personal account fields or credentials were selected.
- PR #170 remains OPEN / DRAFT / NOT MERGED with no formal review submissions. The current QA branch head is `846fce9dbfc100dc08f5a6bbf7f970a5aecc20cc`; the only change in this run was a regression-test assertion correction.
- Exact-head Biner CI `52153011543` is IN_PROGRESS. Owner/Admin local-D1 acceptance has not yet been rerun on the repaired head.
- Production Owner bootstrap, active Admin, role/session generation and assignment enforcement remain NO-GO. No credential, session, role or account was changed.
- Evidence: [Run 566](evidence/run566-owner-qa-assertion-repair-and-production-d1-recheck-20261228.md).


### Run 566 follow-up — current-main Koin session ownership proof

- `src/index.js` `currentUser()` resolves the account through the hashed session cookie and `sessions.user_id`, requires an unexpired session and ACTIVE user, and applies Owner singleton guard checks.
- The Koin API dispatcher obtains the server-side user from the role-specific session cookie. `src/koin-engine.js` uses `user.id` for round ownership and does not accept a client `user_id` in round input.
- `handleKoinRequest()` checks Admin/Owner role on Admin Koin routes and Member role on Member Koin routes.
- This is current-main source evidence only. Production v89 parity remains unverified; live D1 still lacks `auth_epoch` and `admin_user_assignments`, and active Owner/Admin counts are zero. Admin–Member assignment enforcement and live account-A/B tamper tests remain open.

## Run 567 — Owner/Admin local acceptance and production secret recheck (2026-12-28T02:29:21+07:00 Asia/Jakarta)

- Production Worker settings expose only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and D1 binding `DB`. No `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY` binding exists; secret values were not read.
- Production D1 aggregate remains 1 Admin/CLOSED, 4 Member/ACTIVE, 11 Member/CLOSED; active Admin=0, active Owner=0, `owner_guard` rows=0. `users.auth_epoch` and `sessions.auth_epoch` are absent. No production Owner credential or account was provisioned.
- G0-537 local-D1 acceptance on prior exact PR #170 head `3de4d5b` passed: direct Owner credential login without bootstrap key, singleton Owner guard, Owner-created Admin, Admin login and role boundary, Global 50.00% PROBABILITY seed and immutable audit event. The harness source explicitly uses `remote:false`, `--local`, disposable local persistence and no Cloudflare API token or remote D1.
- The QA-only assertion message was corrected to identify the disposable local D1. Latest QA branch head is `a73b4250`; no new workflow run/status exists for this newer head, so it remains unverified after the text-only correction.
- `admin_user_assignments` is absent but current main provisioning uses Owner-managed `/api/owner/admins` and `users.role`; absence is not independently a blocker. Production Owner bootstrap, active Admin and auth_epoch/session-generation parity remain NO-GO. Account-A/B resource tamper and notification/statistics isolation acceptance remain open.

No production identity, credential, session, role, user or account changed. Evidence: [Run 567](evidence/run567-owner-admin-global50-market-recheck-20261228.md).


## Run 571 — production Owner/Auth parity and exact-head candidate status (2026-12-28T05:54:08+07:00 Asia/Jakarta)

- Production Worker v89 settings expose only ADMIN_USERNAME, ADMIN_PASSWORD, DB, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; secret values were not accessed.
- Production D1 has 1 Admin/CLOSED, 4 Member/ACTIVE and 11 Member/CLOSED; Owner=0; owner_guard=0. users.auth_epoch and sessions.auth_epoch are absent. admin_user_assignments is absent. No production Owner or active Admin can complete the candidate's required Owner/Admin acceptance path.
- Current main src/index.js blob c2cd7b2ba170b2858e347dc96e1bc340ec1b2735 lines 835–864 requires Owner credential configuration or BINER_BOOTSTRAP_KEY for first Owner bootstrap; direct Owner login reads OWNER_USERNAME/OWNER_PASSWORD. The deployed Worker settings lack all three bindings.
- Current main source uses session-derived user ownership for Koin routes, but production v89 has no auth_epoch generation check. Candidate PR #170 adds 0035 auth_epoch, 0039 Admin–Member assignment and 0040 BATCH_QUOTA write retirement. The absence of admin_user_assignments in production is recorded as a candidate parity difference; it is not independently treated as a product requirement outside the candidate's assignment enforcement.
- PR #170 exact head a73b425045ae9987c36cdb62842108285da48eb6: Biner CI 52160334450 PASS (494 total, 493 pass, 0 fail, 1 skipped); G0-537 local Owner/Admin/Global-50 52160328770 PASS; production snapshot read-only export plus isolated local restore 52160328769 PASS (494/494). Production deploy was skipped.
- PR #170 remains Draft/open/unmerged with 0 formal reviews and 0 review threads. Independent security approval is absent. No production credential, session, role, assignment or account changed.
- Gate 0 Owner/Auth remains NO-GO. Evidence: evidence/run571-production-v89-parity-and-owner-readiness-reconciliation-20261228.md.

## Run 572 — Owner preflight and role-boundary recheck (2026-12-28T06:39:47+07:00 Asia/Jakarta)

- The exact Owner-state SELECTs were re-run against production D1. Both returned `changed_db=false` and `rows_written=0`. The `owner_guard` table exists but contains zero rows; there are zero Owner rows. Role counts remain 1 Admin/CLOSED, 4 Member/ACTIVE and 11 Member/CLOSED. Koin accounts/ledger/rounds remain zero.
- Production Worker secret-binding names only include `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; all three Owner auth bindings (`OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`) are absent. No secret values were retrieved. Production Owner auth readiness is NO-GO.
- Candidate preflight code was hardened in commit `87845a210f98e58bef6077ac5d3d51439462c71b`: both D1 reads must prove `changed_db === false` and `rows_written === 0`. Regression tests reject `changed_db=true`, missing `changed_db`, nonzero writes and missing `rows_written`.
- G0-537 #25 passed on disposable local D1: direct Owner credential login, singleton guard, Owner-created Admin, Admin role boundary, Global 50.00% PROBABILITY policy and Admin-only policy actor all passed. Owner remains denied Admin Koin operations.
- **BELUM DIKETAHUI:** candidate `controlLogin('admin')` still accepts the legacy `ADMIN_USERNAME/PASSWORD` secret pair and may create an Admin account through `ensureControlUser` if no matching managed account exists. Prior decisions establish that Owner manages Admin lifecycle and Admin performs manual Koin provisioning; they do not explicitly settle whether this legacy secret-based Admin-account bootstrap remains permitted. This requires security disposition before release; no speculative code change was made.
- PR #170 remains Draft/unmerged with zero formal reviews. No production credential, role, session or account was changed.

#### Run 572 CI completion (2026-12-28T06:42:00+07:00 Asia/Jakarta)

Biner CI #4536 completed SUCCESS on the exact candidate head: `npm run source:pack`, `npm run check`, and `npm test` passed (495 tests, 494 passed, 0 failed, 1 skipped). Production Worker deployment job was skipped. This is QA evidence only; production Owner bindings remain absent and PR #170 remains Draft/unreviewed.



## Run 575 Owner bootstrap and Admin control-login source review (2026-12-28T09:37:59+07:00 Asia/Jakarta)

Candidate branch only: PR #170, `qa/gate0-owner-auth-clean-main-20261224-run468`, head da3e5ce300bef63406e313ed6802edcb50d9e52a. This is not production code.

- Candidate `src/index.js` defines a singleton Owner guard. When no Owner/guard exists, `/api/owner/bootstrap` requires an authenticated Member session, a valid 256-bit hexadecimal `BINER_BOOTSTRAP_KEY`, no existing Owner, and a successful atomic Owner + owner_guard + audit sequence. Owner bootstrap fails closed when Owner credentials are partially configured or when the required auth_epoch schema is absent. The integration test also injects an audit failure and verifies that Owner/guard rows are not partially created and the Member session remains intact.
- Candidate tests: `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`, `tests/owner-control-login-d1.integration.test.mjs`, and `tests/owner-admin-management.test.mjs`. The latter asserts Owner-only Admin list/create/disable controls. Run 572's isolated QA reported 495 tests, 494 passed, 0 failed, 1 skipped; this is not production acceptance.
- Candidate `controlLogin('admin')` still calls `ensureControlUser` after a successful configured `ADMIN_USERNAME/ADMIN_PASSWORD` secret match when the corresponding internal Admin account does not yet exist. This can create a control Admin through the legacy secret-login path, separate from the Owner-only Admin management API. The authoritative ZIP requires verified existing provisioning and Owner-approved release but does not explicitly state whether this legacy secret bootstrap path is allowed. Record this exact policy as **BELUM DIKETAHUI**; no speculative auth code change was made.
- Production v89 secret-binding names previously read are `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner credential/bootstrap names are absent. Production D1 still has Owner=0 and owner_guard=0. No secret values or PII were read.
- Candidate PR #170 remains OPEN/DRAFT/UNMERGED with zero formal reviews. Production Owner readiness remains NO-GO.



## Run 575 current-main Admin/Owner Koin role-boundary review (2026-12-28T09:37:59+07:00 Asia/Jakarta)

- Current main obtains the actor from the server session. Member endpoints require role `user`; Admin Koin endpoints currently allow both `admin` and `owner`, and the D1 schema permits both actor roles for Koin Admin operations/policy audit.
- Candidate PR #170 uses a narrower Admin-only guard for Koin Admin APIs and includes Owner/Admin separation tests. The final ZIP does not expressly define Owner permission on Koin provisioning/Winrate APIs. This boundary remains **BELUM DIKETAHUI** and is a critical review item; no speculative role change was made.
- Local D1 integration test covers A/B Member account, round, ledger isolation and tampered user_id query parameters; the separate `gate0-koin-account-isolation.test.mjs` uses a mocked DB. Production D1 contains no Koin records, so live A/B isolation and resource-ID tampering remain unaccepted.
- Production Owner remains absent: no Owner account, owner_guard row, admin_user_assignments table or users.auth_epoch column; Owner credential/bootstrap secret names remain absent from v89 bindings.


## Run 577 — current-main and deployed-v89 API/session ownership recheck (2026-12-28T11:22:04+07:00 Asia/Jakarta)

- Re-read current-main `src/index.js` and `src/koin-engine.js`, then compared the active Cloudflare Worker v89 source map against current-main source modules.
- Current main resolves `/api/admin/koin/*` through `requireKoinAdminUser()` (Admin cookie then Owner cookie); `handleKoinRequest()` accepts `admin|owner`. Member Koin paths require the Member session and role `user`. Member identity is bound from server session `user.id` for account, round and ledger queries.
- Current main Owner session resolution requires an `owner_guard` singleton row and exactly one Owner. Production D1 has 0 Owner guard rows, no Owner, no `admin_user_assignments`, and no `users.auth_epoch`.
- Production user aggregate contains 1 Admin/CLOSED, 4 Member/ACTIVE, 11 Member/CLOSED. No PII was read or recorded.
- The deployed v89 `currentUser()` source does not contain current-main Owner guard enforcement; the deployed Koin dispatcher also uses the older Admin-cookie routing. Current-main and production Owner/Koin role behavior are therefore not at parity.
- Owner permission on Koin Admin APIs remains **BELUM DIKETAHUI** under the final ZIP. Current main permits Admin and Owner; the unmerged PR #170 candidate narrows this to Admin-only. No role change was made.
- Candidate PR #170 remains Draft/unmerged; its formal independent review status remains open. Production Owner bootstrap credentials/bindings and live Owner acceptance remain NO-GO.
- All production database checks were SELECT-only; successful query metadata reported `rows_written=0`, `changed_db=false`.


## Run 578 live Owner authentication preflight (2026-12-28T12:31:28+07:00 Asia/Jakarta)

Cloudflare Worker secret metadata was queried with GET only. No secret values were requested or read. Present secret names: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Required Owner names from current-main scripts/check-owner-secrets.mjs are OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY; all three are absent.

The exact current-main Owner-state SELECT returned owner_count=0, owner_guard_count=0, active_owner_count=0, guard_match_count=0. Metadata: rows_written=0, changed_db=false.

The current-main resolveOwnerAuthMode logic ignores the Admin/Google names for Owner authentication and returns OWNER_AUTH_MODE_NOT_CONFIGURED with all three Owner secret names missing for this state. Existing tests/owner-secret-preflight.test.mjs explicitly cover this fail-closed case and verify secret values are never accessed.

Result: Owner bootstrap/re-auth preflight cannot pass on current production. This is a critical Gate 0 auth blocker and also prevents migration 0031 from selecting an active privileged actor. No secrets were created, modified, deleted or revealed.

## Run 579 — manual Admin provisioning and Owner bootstrap enforcement (2026-12-28T13:39:31+07:00 Asia/Jakarta)

### Verified source defect
- Candidate PR #170 before Run 579 accepted configured `ADMIN_USERNAME/ADMIN_PASSWORD` secrets in `controlLogin('admin')`. After a matching secret pair, it called generic `ensureControlUser(env, 'admin', username)`, which could insert an internal Admin row without Owner-created provisioning.
- This behavior conflicts with BOS's locked rule: **manual Admin provisioning only**. Production Worker v89/current main remain unchanged and still require a controlled release to receive the fix.

### Candidate-only correction
- PR #170 candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`; latest head `0413b847b5f45d746bed1101bc803552d618d935`.
- Runtime patch commit: `26ca78a7e25c070e0eec7adf6affd6f9e43984aa`. Admin login no longer reads legacy Admin secret pairs; it resolves the existing `managed-admin-*` row and verifies its stored PBKDF2 password. Missing/frozen/invalid accounts fail authentication and do not create an Admin row.
- Defense-in-depth commit: `0413b847b5f45d746bed1101bc803552d618d935`. Generic `ensureControlUser` now rejects every role other than `owner` with `ADMIN_PROVISIONING_REQUIRES_OWNER`; it cannot insert Admin rows.
- Regression coverage added/updated: four control-login unit tests, one local D1 integration test for legacy Admin secrets vs Owner-created Admin, and one source test proving the bootstrap helper is Owner-only.
- The local D1 integration scenario applies the full candidate migration chain to an empty disposable database. Migration 0031 initially has no active Admin and therefore no Global row; legacy Admin secret login must return `401 INVALID_CREDENTIALS` without creating an Admin; direct Owner credentials create the singleton Owner/guard; `POST /api/owner/admins` creates the first managed Admin; that Admin logs in; Owner Admin creation must re-seed exactly one enabled 50.00% PROBABILITY Global policy and exactly one immutable `POLICY_ENABLED` audit row attributed to the active Admin.
- Migration 0031 source is Admin-actor gated. The candidate Owner Admin creation batch includes the idempotent Global 50.00% re-seed and audit sequence, addressing the one-shot case where 0031 was applied before any active Admin. This remains candidate/QA evidence, not production acceptance.

### Production state and unresolved boundaries
- Production remains Worker v89 / 100% and D1 migration 0028. Owner=0, owner_guard=0, active Admin=0, Admin/CLOSED=1.
- Owner secret metadata names are absent; existing Admin secret names remain present. No values were accessed or changed.
- Current-main/production Owner and Admin Koin API role boundary remains **BELUM DIKETAHUI** under the final ZIP: current main permits Owner and Admin for Koin Admin APIs; PR #170 candidate restricts those APIs to Admin. No speculative policy change was made.
- PR #170 remains Draft/unmerged with zero formal review submissions. Candidate code has not been deployed.

## Run 579 test follow-up (2026-12-28 13:50 WIB)

- First candidate CI attempt #52240687204 reported 9 test failures after the Admin secret path was removed. The failures were stale expectations/fixtures: fake-D1 tests assumed Admin secret auto-login; schema-bridge tests logged in before Owner provisioning; source assertions referred to the old `managed` variable; the new integration fixture had escaped newline/cookie matcher errors.
- Corrected candidate tests now seed a managed Admin identity in fake D1, use legacy Admin secrets that differ from the managed login, provision Admin through Owner after migration 0039, assert the generic control bootstrap is Owner-only, and correct local `.dev.vars`/cookie handling.
- Final candidate source/test head at the current exact-head workflow is `26a5e2d794c236d263461ad9bebb7f28ee4c2905`. Final exact-head regression is still running; no PASS claim yet.
- Current-main/production remain unchanged and retain the legacy Admin secret behavior until a controlled post-Gate0 release.


## Run 580 — exact-head Owner/Admin Koin role boundary (2026-12-28T14:27:16+07:00 Asia/Jakarta)

- Candidate PR #170 exact HEAD `26a5e2d794c236d263461ad9bebb7f28ee4c2905` passed the restored-production-D1 HTTP integration in restore run #875 / `52242249464`.
- On the isolated restored D1 clone, Owner `GET /api/admin/koin/overview` is rejected with HTTP 403 and a managed Admin is accepted with HTTP 200. The same test covers Admin A/B assignment and cross-account isolation.
- Current main still permits both Admin and Owner through `requireKoinAdminUser()`. The final ZIP says manual Admin Koin provisioning only but does not explicitly settle Owner access to Koin policy/provisioning APIs. Record Owner Koin permission as **BELUM DIKETAHUI**; candidate behavior is not production authority.
- G0-537 exact-head direct Owner credential/Admin creation/Global 50.00% QA passed on disposable local D1. Restore run #875 passed 498/498 with zero skipped. PR #170 remains Draft/unmerged with zero formal reviews.
- Production Owner=0, owner_guard=0, active Admin=0; Owner credential/bootstrap secret names remain absent. Production v89 and D1 0028 are unchanged. All production SELECT metadata: rowsWritten=0, changed_db=false.
- Evidence: `evidence/run580-owner-koin-role-boundary-and-exact-head-restore-acceptance-20261228.md`.

## Run 584 — direct deployed-v89 Owner session enforcement recheck (2026-12-28T18:26:22+07:00 Asia/Jakarta)

- Cloudflare active Worker v89 source was retrieved read-only through Script Content v2 (2,571,499-byte response; SHA-256 `f0fb0c319998e65040874e7c47c3a8f2892542c308627129b2585c0f6a651ee4`).
- Deployed v89 `currentUser()` checks the session token hash, session expiry and `users.status='ACTIVE'`, but does not join/check `owner_guard` or enforce exactly one Owner. The bundle contains Owner bootstrap code and owner_guard references; that does not establish session-time enforcement.
- Deployed v89 has no `auth_epoch` or `admin_user_assignments` marker. Its current-user helper differs from current main.
- Active Worker version metadata contains no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding names. Only binding names were inspected; no secret values were accessed.
- Current main `currentUser()` checks Owner identity against singleton `owner_guard` and verifies exactly one Owner. Current main also uses a separate Admin/Owner Koin session helper. This current-main behavior is not present in deployed v89.
- PR #170 remains OPEN/DRAFT/UNMERGED; current PR head `26a5e2d794c236d263461ad9bebb7f28ee4c2905`; review submissions currently empty. Independent security review remains outstanding.
- Owner production authentication, singleton Owner state and Admin–Member assignment are **NO-GO** until a schema-aware Worker and authorized Owner configuration are validated through the release gate.
- Evidence: `docs/gate0/evidence/run584-api-external-consumer-options-and-route-security-completeness-20261228.md`.

### Run 584 production identity/control-state count (read-only)

A fresh D1 SELECT returned: Owner users 0; owner_guard rows 0; active Admin users 0; active Global policy 0; Koin accounts 0; Koin ledger rows 0; Koin rounds 0. Query metadata: rowsRead=33, rowsWritten=0. This confirms the production Owner/Admin/Global baseline is not provisioned; no personal records were selected.


## Run 585 — v89 Owner-session guard reproduction prepared (2026-12-28T19:31:55+07:00 Asia/Jakarta)

- Active Worker v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` has no Owner singleton/`owner_guard` condition in `currentUser()`. Current main checks exact guard ownership and exactly one Owner.
- Production D1 currently has Owner=0 and owner_guard=0; the mismatch is latent in the current data snapshot, but the deployed v89 code does not enforce the singleton guard for any future or drifted Owner session.
- Current main also rejects cross-origin unsafe methods; v89 has no equivalent guard. The new synthetic integration test is committed on the audit branch and awaits CI.
- PR #170 exact candidate head `26a5e2d794c236d263461ad9bebb7f28ee4c2905` adds auth_epoch and Admin–Member assignment schema-aware session checks. On D1 0028 it intentionally fails privileged Admin/Owner sessions closed until the required migrations are present. Candidate restore passed; PR remains Draft/unmerged with zero formal reviews.
- Candidate code denies Owner Koin Admin operations (`OWNER_ADMIN_OPERATIONS_FORBIDDEN`). Owner permission on Koin policy/provisioning APIs is not expressly settled by the final product authority and remains BELUM DIKETAHUI.
- Production Owner/Admin/assignment provisioning remains NO-GO. No PII or secret values were accessed; no production data was changed.


## Run 586 — v89 Owner-session and Origin-guard regression correction (2026-12-28T20:29:42+07:00 Asia/Jakarta)

**Task:** `G0-586-V89-LOCAL-D1-0028-OWNER-SESSION-AND-CSRF-REGRESSION-EXECUTION-001`.

- Reopened the exact Library authority ZIP. SHA-256 verified as `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` passed with no archive errors.
- Repository main remains `242fe22363af465aa926dbb27acfd1e89f68d711`. Audit branch `audit/gate0-v11` contains correction commit `a2196411f7b1f09de52bacffe0d2f87842dbbbcd`.
- First exact-head CI run `52296829604` completed with 441 passed / 1 failed / 0 skipped. The only failure was the new regression's response-shape assertion at test line 264: it read `mainError.code`, while the existing `fail()` helper in `src/index.js` returns `{ok:false,error:{code,message}}`. The test was corrected to assert `mainError.error?.code`; no application source was changed.
- Rerun Biner CI `52304833312` (push) and `52304840515` (pull request) are both in progress. Source packing, dependency installation and full isolated local D1 migration have passed; the validation/test step is still running. **No PASS is claimed yet.**
- Fresh Cloudflare D1 Studio SELECT confirms migration count 28, latest `0028_winrate_multiplier_contract.sql`; Owner 0; owner_guard 0; active Admin 0; Koin accounts/ledger/rounds 0; `admin_user_assignments` absent; enabled Global policy 0. Query metadata reports `rowsWritten=0`; no production data was changed.
- Owner permission boundary: the ZIP's Admin Winrate security section requires Admin authorization for policy updates. The clean-main candidate's `src/index.js` helper accepts only `role='admin'` and rejects an Owner Koin Admin operation with HTTP 403 `OWNER_ADMIN_OPERATIONS_FORBIDDEN` (candidate lines 166–171). This is consistent with Admin-only Koin policy operations. Owner's separate Admin-account lifecycle/provisioning authority is not the same permission and does not grant Koin policy/provisioning access.
- PR #170 remains OPEN / DRAFT / UNMERGED at head `26a5e2d794c236d263461ad9bebb7f28ee4c2905`; exact-head Biner CI `52242255414` and production-snapshot isolated restore `52242249464` are SUCCESS. Formal review submissions: 0; inline review threads: 0. This remains QA evidence, not production approval.
- Worker biner remains v89 at 100% traffic. Production D1 remains migration 0028. Public/auth pages, Worker, D1, balances, ledger, rounds, settlements, users and secrets were not changed.

**Gate 0:** NO-GO. Remaining critical items include exact-head regression rerun completion, independent formal review of PR #170, production Owner/bootstrap and Admin-assignment parity, market/public/live acceptance and rollback release evidence.

**Next exact task:** `G0-587-VERIFY-RUN586-EXACT-HEAD-CI-AND-OWNER-ADMIN-RELEASE-BOUNDARY-001` — inspect both Run 586 CI conclusions and the failing/passing test output; then reconcile the final Owner/Admin permission statement into the candidate evidence without merging or deploying.


## Run 587 — Owner/Admin Koin permission boundary and release preflight (2026-12-28T21:36:06.945+07:00 WIB)

- Current main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` still allows either an Admin session or an Owner session through `requireKoinAdminUser()`. This is not aligned with the Admin-only policy-update rule in the active Admin Winrate specification.
- PR #170 candidate `src/index.js` blob `e584da7f6ae3bac650e90fda47b5b60d29b9c6b4` requires `role='admin'` for Koin Admin operations and returns 403 `OWNER_ADMIN_OPERATIONS_FORBIDDEN` for an Owner session. Owner's separate ability to create/freeze/reactivate/disable managed Admin accounts remains in the candidate and does not grant Koin policy permissions.
- Candidate PR #170 remains OPEN / DRAFT / UNMERGED at `26a5e2d794c236d263461ad9bebb7f28ee4c2905`; formal review submissions = 0. Candidate exact-head CI and isolated restore evidence remain QA-only.
- Cloudflare production Worker secret metadata contains Admin and Google secret names only. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent; no secret values were read. Production Owner count = 0, owner_guard = 0 and active Admin count = 0.
- Run 586 local-D1 regression CI now passes 442/442 with 0 skipped. It reproduces v89 Owner-session and cross-origin-write gaps against current main without touching production.
- The production D1 policy schema permits `actor_role IN ('admin','owner')`; therefore Worker authorization remains essential. Candidate migration 0031 now selects only an active Admin as the Global 50.00% seed actor, and its test covers Owner-only/frozen-Admin states. The production release ordering that creates an Admin before applying this one-shot seed remains **BELUM DIKETAHUI**.
- Auth/account isolation remains NO-GO until Owner credential/bootstrap setup, guarded singleton state, manual Admin provisioning/assignment, deployed Worker parity and independent review are evidenced.

## Run 589 — Owner/Admin candidate source and runtime acceptance coverage (2026-12-28T23:29:06+07:00 Asia/Jakarta)

- Production v89 remains the deployed security baseline: Run 588 source inspection found Owner bootstrap requires `BINER_BOOTSTRAP_KEY` or configured Owner credentials, while the current Worker settings lack `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME` and `OWNER_PASSWORD`; production `owner_guard` remains empty and no Owner exists. No secret values were read.
- Candidate PR #170 source now contains a single D1 batch for Owner guard insertion, Member→Owner role transition, Owner session creation, bootstrap audit and old Member-session deletion. The Owner actor is checked against singleton guard and current auth generation.
- Candidate `ensureControlUser()` rejects non-Owner roles and delegates to `ensureOwnerControlUser()`; Admin accounts are not auto-created from legacy Admin credential bindings.
- Candidate `POST /api/owner/admins` requires Owner role and batches Admin account insertion, `ADMIN_CREATED` audit, initial Global 50.00% PROBABILITY policy and `POLICY_ENABLED` audit. Koin Admin APIs remain Admin-only; Owner account lifecycle is separate.
- Added exact local-D1 regression for migration 0031 applied without an active Admin, followed by Owner bootstrap and first manual Admin provisioning. It injects an `ADMIN_CREATED` audit failure and checks rollback of Admin + Global policy + audit, then checks one successful Admin-attributed Global seed and replay protection.
- Existing G0-537 workflow independently tests direct Owner credential login, Owner-only Admin creation, new Admin login, Owner/Admin Koin role boundary, one 50.00% Global policy and one immutable Admin-attributed audit.
- Exact-head G0-537 workflow #32 and production-snapshot restore workflow #907 were IN PROGRESS at capture. No PASS is claimed for this new regression yet.
- PR #170 remains Draft/unmerged with zero formal review submissions. Production v89 remains deployed; no production Owner/Admin provisioning or secret update occurred.

### Run 589 Admin-to-Member assignment isolation source review

- Candidate migration `0039_admin_user_assignments.sql` creates an exclusive assignment table with a partial unique index allowing only one ACTIVE Admin per Member. Existing Members are not auto-distributed; Admins explicitly claim from the UNASSIGNED queue.
- `src/admin-member-assignment.js` checks the actor is an active Admin with current `auth_epoch`, claims only ACTIVE/FROZEN user accounts without an existing active assignment, and batches the claim with its audit event. Concurrent claim attempts produce one winner; the other Admin receives the non-disclosing 404 `MEMBER_NOT_FOUND_OR_NOT_ASSIGNED`.
- Assignment release requires an active singleton Owner, records release reason/actor/time, and preserves immutable history. Admin disable releases its active assignments; a new Admin can claim the released Member afterward.
- `tests/admin-user-assignment.test.mjs` covers exclusive/concurrent claim, stale Admin session rejection, Owner claim denial, cross-Admin Koin provisioning and PER_USER policy rejection, Owner-only release, immutable history and assignment-scoped detail reads. `tests/admin-assignment-restored-d1-http.integration.test.mjs` runs against the restored production clone and exercises Admin A/B HTTP isolation.
- Candidate restore workflow #907 runs the restored-clone integration suite after the exact 0028 snapshot restore. Its full test step remains IN PROGRESS at this evidence capture.
- Production D1 0028 has no `admin_user_assignments` table; this isolation contract is candidate-only and remains a production parity blocker.

### Run 589 historical Worker rollback security finding

- Candidate test `tests/historic-worker-v89-rollback-compatibility.test.mjs` pins the exact Worker v89 source and demonstrates three concrete rollback regressions after `auth_epoch` and Admin assignment migrations: stale Admin sessions remain accepted, Admin A can read Admin B/UNASSIGNED Member records, and a Member session copied into the Owner cookie namespace can claim Owner.
- The same test verifies the schema-aware candidate fails closed on D1 0028, then works after 0035/0039/0040, and that the exact pre-migration schema-aware Worker remains a safe rollback build after the migrations. It also checks Member session revocation through auth_epoch after freeze.
- **Release boundary:** active production v89 is not a safe rollback target after the new auth/assignment schema is applied. The schema-aware Worker must be deployed and retained before migrations; rollback after migration must return to that retained schema-aware build, not v89.
- Exact-head CI execution is still pending; no runtime acceptance PASS is claimed.

## Run 590 — production Owner/Admin and candidate QA evidence (2026-12-29 00:35 WIB)

- Production Worker secret binding names are ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET only; no Owner credential binding exists. Secret values were not read.
- Production D1 read-only checks: owner users=0, owner_guard rows=0, active Admins=0, admin_user_assignments table absent, auth_epoch absent from users/sessions, enabled Global policies=0.
- Candidate G0-537 QA run #32 succeeded on isolated D1: direct Owner credential login without bootstrap key, owner_guard singleton, Owner-created Admin, Admin login and Global 50.00% seed/audit passed.
- This proves candidate QA only, not production readiness. Production Owner/Admin provisioning and A/B account isolation remain NO-GO until candidate approval, production parity and live acceptance.
- PR #170 remains Draft/open/unmerged; formal reviews=0. The connected author identity cannot supply an independent review.


## Run 591 — production role-state clarification (2026-12-29T01:30:31+07:00 Asia/Jakarta)

- Fresh aggregate-only D1 query confirms one Admin account exists but its status is CLOSED; therefore active Admin count is 0. There are 15 role=user accounts and 0 Owner accounts.
- owner_guard has 0 rows; admin_user_assignments is absent; auth_epoch is absent from users and sessions.
- Active Worker v89 exposes only secret binding names ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. No Owner credential binding is present. Secret values were not read.
- No account PII was retrieved. All checks were read-only; rowsWritten=0; changed_db=false.
- Owner/bootstrap and active Admin prerequisites remain production NO-GO.

## Run 592 — production role and Worker binding refresh (2026-12-29T02:30:38+07:00 Asia/Jakarta)

- Fresh aggregate D1 result: Admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11; Owner=0; active Admin=0. No account PII was queried.
- owner_guard=0; admin_user_assignments table absent; auth_epoch absent from users and sessions.
- Active Worker v89 has D1 binding DB → biner-db and secret names ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET only. No Owner credential binding is present; secret values were not read.
- PR #170's Owner/auth candidate remains OPEN/DRAFT/UNMERGED with zero formal reviews. Candidate CI #4734 passes 498 tests, but deployment is skipped and this does not establish production Owner bootstrap or account-isolation acceptance.
- Production Owner/Admin prerequisite remains NO-GO. All D1 checks were read-only; rows_written=0; changed_db=false.

## Run 593 — Owner/Admin QA and deployed v89 provisioning parity (2026-12-29T03:45:04+07:00 Asia/Jakarta)

- Production Worker v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, `src/index.js` lines 344–377, still accepts legacy `ADMIN_USERNAME`/`ADMIN_PASSWORD` pairs and calls `ensureControlUser` to create Admin accounts during login. This conflicts with the approved manual-Admin-provisioning-only contract.
- Active Worker secret metadata contains only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. No OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY binding exists. Values were not read.
- Production D1 aggregate state: Owner=0; owner_guard=0; Admin ACTIVE=0; Admin CLOSED=1; Member ACTIVE=4; Member CLOSED=11; `auth_epoch` and `admin_user_assignments` absent.
- PR #170 candidate `8ccf8b4d41fba21bc86197e6fb78c3286d29a887` removes legacy Admin secret provisioning: Admin login requires an existing managed Admin; Owner direct credentials are separate; only the Owner endpoint creates Admin accounts. Candidate exact trigger commit `cff01d05321112c6669fe0df48776d34207cf23a` changes only a QA trigger document.
- Exact candidate G0-537 QA #33 passed on disposable local D1: direct Owner login, singleton owner_guard, Owner-created Admin, Admin login and role boundary, Global 50.00% PROBABILITY, Admin actor and immutable policy audit.
- Exact restored production-clone suite #936 passed the Admin A/B assignment HTTP test, Owner bootstrap/recovery, concurrent singleton bootstrap, and first Owner-created Admin Global-50 seed test after migration 0031 skipped without an active Admin.
- CI #4782 passed 498/499 tests (one expected integration skip); restored-clone suite passed 499/499. No production secrets, account or role changes occurred.
- PR #170 remains Draft/unmerged with zero formal reviews. Independent review remains a release blocker.


## Run 594 — Owner/Admin production preflight recheck (2026-12-29T04:27:52+07:00 Asia/Jakarta)

- Aggregate-only user status: Admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11; Owner=0; active Admin=0. No user PII was selected.
- `owner_guard` rows=0; assignment table absent; auth_epoch columns absent from users/sessions.
- Active Worker v89 secret binding names remain ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET only. Owner credential/bootstrap names are absent; values were not read.
- Existing v89 source still uses legacy ADMIN_USERNAME/ADMIN_PASSWORD auto-provisioning; candidate PR #170 removes that path and requires Owner-managed Admin provisioning. Candidate Owner/Admin/Global-50 QA passed on isolated D1, but production has no Owner or active Admin.
- PR #170 remains Draft/unmerged with 0 formal reviews and 0 inline review comments. Independent security approval remains missing.
- Production auth/account-isolation acceptance remains NO-GO; all reads were aggregate-only and read-only.


## Run 596 — Owner/Admin production parity and secret preflight (2026-12-29T06:26:26+07:00 Asia/Jakarta)

- Current main still lets `requireKoinAdminUser` fall back to an Owner session and retains legacy Admin secret auto-provisioning through ADMIN_USERNAME/ADMIN_PASSWORD.
- PR #170 candidate separates roles: Owner manages/provisions Admin; only a managed Admin may log into Admin/Koin operations; Owner receives 403 on Koin Admin operations. Candidate session resolution binds cookie namespace to role and requires auth_epoch after migration 0035.
- Candidate migration 0039 adds exclusive Admin–Member assignments and DB-side actor/target guards. Owner/Admin routes fail closed on D1 0028 until assignment/auth_epoch schema is available.
- Production Worker binding names show only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and DB. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; no secret values were read.
- Production D1: Owner=0; owner_guard=0; Admin ACTIVE=0; Admin CLOSED=1; assignment table absent; auth_epoch absent from users/sessions. No user PII was selected.
- Candidate `resolveOwnerAuthMode` returns `OWNER_AUTH_MODE_NOT_CONFIGURED` for this observed no-Owner/no-Owner-secret state. Test `tests/owner-secret-preflight.test.mjs` explicitly proves ADMIN_USERNAME alone is not an Owner authentication mode.
- Candidate exact-head G0-537 QA #33 proves Owner direct credential login, singleton guard, manual Owner-created Admin, Admin login and role separation on disposable local D1 only. This is not production acceptance.
- PR #170 remains Draft/open/unmerged with 0 formal reviews and 0 inline review comments. Independent authorized human review remains outstanding.
- Auth/ownership production status: **NO-GO**.


## Run 599 — live Owner/Admin and assignment parity refresh (2026-12-29T10:31:08+07:00 Asia/Jakarta)

- Fresh production aggregate SELECT: `owner_guard` rows 0; users with role Owner 0; active Admins 0; Koin accounts, Admin operations, ledger, rounds, policy versions and policy audit rows all 0.
- `admin_user_assignments` is absent. Live `users` and `sessions` table definitions do not include `auth_epoch`; Owner guard exists but is unclaimed.
- Production Owner bootstrap, manual Admin provisioning and Admin–Member assignment acceptance therefore remain NO-GO. QA-only PR #170 tests do not prove production readiness.
- D1 reads were SELECT-only; rows_written=0; changed_db=false. No account, credential, session, balance or ledger changed.

## Run 600 — exact-head Owner/Admin QA versus production readiness (2026-12-29T11:27:18+07:00 Asia/Jakarta)

- G0-537 QA #34 completed successfully on a disposable local D1 clone at candidate migration head 0040 (36 migrations): direct Owner credential login PASS; singleton `owner_guard` PASS; Owner-created first Admin PASS; Admin direct login and role boundary PASS; exactly one enabled Global Winrate 50.00% / PROBABILITY policy PASS; Admin-attributed Global audit PASS. The test confirms the bootstrap key was not used. Disposable QA rows and local D1 were removed.
- The same workflow explicitly states local Worker + local D1 only; no Cloudflare API, remote D1 or deployment.
- Fresh production aggregate SELECT still shows Owner=0, active Admin=0, `owner_guard`=0. Production D1 lacks the assignment table and `auth_epoch` columns. Candidate QA does not establish production Owner provisioning or Admin–Member assignment acceptance.
- PR #170 remains OPEN / DRAFT / UNMERGED at HEAD `53d836b6ba83bbe3d2448acc247f0fab680fc382`; formal review submissions remain zero. Independent human security approval is still outstanding.
- Auth/ownership production status remains **NO-GO**; no production identity, credential, session or account was changed.


## Run 601 — production Owner/Admin state and bootstrap binding recheck (2026-12-29T12:30:24+07:00 Asia/Jakarta)

- Production D1 aggregate shows 1 admin account in CLOSED status, 4 user accounts ACTIVE and 11 user accounts CLOSED. Active Admin=0; no Owner role is present in the aggregate.
- `owner_guard` table exists with 0 rows. `admin_user_assignments` does not exist. `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Cloudflare Worker secret-name inventory contains `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner bootstrap names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Secret values were not retrieved.
- PR #170 remains OPEN / DRAFT / UNMERGED at `53d836b6ba83bbe3d2448acc247f0fab680fc382`. Formal review submissions=0 and requested reviewers=none. Local Owner/Admin QA does not replace independent human security review or production bootstrap acceptance.
- Auth/account isolation remains NO-GO; no production identity, credential, session, assignment or user record was changed.


## Run 602 Owner authentication preflight recheck (2026-12-29T13:27:31+07:00 Asia/Jakarta)

- Cloudflare GET Worker secret metadata returned names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Secret values were not retrieved.
- Candidate `scripts/check-owner-secrets.mjs` declares `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` as the Owner auth secret names. All three are absent in the current Worker metadata.
- Fresh production D1 aggregate: Owner count=0; owner_guard rows=0; Admin/CLOSED=1; Member/ACTIVE=4; Member/CLOSED=11. With no Owner and no bootstrap key, `resolveOwnerAuthMode()` returns `OWNER_AUTH_MODE_NOT_CONFIGURED`; production release preflight fails.
- Local G0-537 QA proves direct Owner credentials, Owner-created Admin, Admin-only Winrate control, and initial Global 50.00% policy/audit on disposable local D1. It does not prove production Owner auth or authorize production secret/provisioning changes.
- No secret values were read or changed; no production user, role, session or assignment was changed.

### Run 603 — Owner auth preflight rechecked against live Cloudflare metadata

- Current Worker secret metadata names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Secret values were not retrieved.
- Candidate preflight requires `OWNER_USERNAME` + `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` while no Owner exists. All three Owner names are absent; production Owner=0 and owner_guard=0. Exact resolver outcome is `OWNER_AUTH_MODE_NOT_CONFIGURED`.
- Production `users` and `sessions` schemas do not yet contain `auth_epoch`; the Admin–Member assignment table is absent. Candidate migrations 0035 and 0039 are still pending in production.
- PR #170 remains Draft/unmerged with zero formal review submissions and no requested reviewers. Local Owner/Admin QA does not establish production Owner custody.
- No secret values or personal records were read, printed, generated, or changed. No production account/session/role mutation occurred.


## Run 607 — Owner custody and isolated QA closeout (2026-12-29T17:30:19+07:00 Asia/Jakarta)

- Cloudflare secret metadata names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Secret values were not retrieved.
- Candidate scripts/check-owner-secrets.mjs requires OWNER_USERNAME + OWNER_PASSWORD for direct Owner credentials, or BINER_BOOTSTRAP_KEY for first Owner claim. The live production metadata contains none of these names.
- Production Owner=0, owner_guard=0 and active Admin=0. The candidate resolver therefore returns OWNER_AUTH_MODE_NOT_CONFIGURED. Production Owner login/bootstrap is not configured.
- Exact candidate PR #170 HEAD 0ea7c5c3082b27946f225871e6c0e9f14ccb34d0 passed G0-537 on disposable local D1: direct Owner credentials without bootstrap key; singleton guard; Owner-created Admin; Admin direct login and role boundary; initial Global 50.00% PROBABILITY policy and Admin-attributed audit event.
- Local QA credentials are generated randomly for the disposable test and removed at exit; they are not production credentials or production Owner custody.
- PR #170 remains OPEN / DRAFT / UNMERGED. Formal review submissions=0; requested reviewers=none. Independent human security review remains open.
- Auth/account isolation production status remains NO-GO. No production identity, secret, session, assignment, role or user record changed.

## Run 615 — production Owner custody and schema recheck (2026-12-29T22:41:00+07:00 Asia/Jakarta)

- Cloudflare Worker secret metadata exposes names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD` and `BINER_BOOTSTRAP_KEY` are absent; no secret values were read.
- Production `owner_guard` row count remains zero. `admin_user_assignments` and `auth_epoch` are absent from production schema.
- PR #170 exact-head CI, isolated restore and G0-537 Owner/Admin/Global-50 QA remain successful, but PR #170 is OPEN/DRAFT/UNMERGED with zero formal reviews and no requested reviewers. Local QA is not production Owner custody.
- Production Owner/Admin provisioning, session changes, roles and user records were not changed. Auth/account isolation remains NO-GO.

Full evidence: `docs/gate0/evidence/run615-exact-head-ci-and-release-blocker-recheck-20261229.md`.

## Run 616 — Owner custody and PR #170 review-readiness recheck (2026-12-29T23:22:09+07:00 Asia/Jakarta)

- Fresh Worker secret metadata confirms only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; no secret values were retrieved.
- Production Owner count is 0; `owner_guard` count is 0; `users.auth_epoch` and `sessions.auth_epoch` are absent; `admin_user_assignments` is absent.
- Production role/status aggregate: 1 CLOSED Admin, 4 ACTIVE Members, 11 CLOSED Members.
- PR #170 prior exact head `0ea7c5c3082b27946f225871e6c0e9f14ccb34d0` passed G0-537 direct Owner/Admin/Global-50 QA on disposable local D1. This is not production Owner custody.
- PR #170 remains OPEN/DRAFT/UNMERGED. Formal review submissions=0; requested reviewers=none. Secondary connected GitHub identity permission lookup returned null; independent human review remains unresolved.
- This run found that PR #170 `.github/workflows/deploy.yml` lacked a GitHub Environment reference. QA-only fix adds `environment: production` and a regression assertion; latest candidate head `0eae9c4ca8c33763fc21c12c23462e5a07d61747`, CI #5005 is IN_PROGRESS. Actual Environment required-reviewer configuration remains BELUM DIKETAHUI.
- No production secret, user, role, session, Owner guard or assignment mutation occurred.
- Full evidence: `docs/gate0/evidence/run616-exact-head-ci-owner-custody-and-protected-release-gate-20261229.md`.
\n\n## Run 617 — production Owner custody recheck (2026-12-30T00:27:20+07:00 Asia/Jakarta)\n\n- Cloudflare Worker settings GET exposed secret binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential binding name was present; secret values were not read.\n- Production D1 SELECT counts: `owner_guard=0`, `owner_users=0`; Koin accounts, ledger, rounds, policy versions and policy audit all 0 rows.\n- Production D1 migration head remains 0028. No `auth_epoch` or Admin–Member assignment parity was established by this run.\n- PR #170 candidate Owner/Admin/Global-50 QA remains QA-only. PR formal reviews remain 0; connected secondary bot permission is `none`.\n- No Owner credential, user PII or secret value was captured or changed.\n\nEvidence: `docs/gate0/evidence/run617-pr170-environment-protection-and-owner-custody-recheck-20261230.md`.\n

## Run 618 Owner custody / production parity recheck — 2026-12-30T01:30:09+07:00

- Worker secret metadata still exposes only the names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner credential binding name is present. Values were not read.
- Production D1 counts: `owner_guard=0`, Owner users=0. `admin_user_assignments` is absent and `users.auth_epoch` is absent.
- PR #170 remains Draft with zero formal reviews. Candidate Owner/Admin/Global-50 QA is not production Owner custody or production parity.
- No production account, user PII, credential, session or balance record was read or changed.

**Decision:** Owner custody and account isolation remain NO-GO. Evidence: `docs/gate0/evidence/run618-market-reference-live-schema-release-guard-20261230.md`.


## Run 618 Owner bootstrap contract recheck — 2026-12-30

- Main `src/index.js` requires the `OWNER_USERNAME` + `OWNER_PASSWORD` pair for direct Owner login. First-claim bootstrap requires `BINER_BOOTSTRAP_KEY` in 64-character hexadecimal format (256-bit); an initialized Owner requires direct credentials for future login/recovery.
- `ensureOwnerControlUser()` and session lookup enforce one active Owner and exact `owner_guard` match. The Owner session is rejected if the singleton count/guard differs.
- `scripts/check-owner-secrets.mjs` declares the required secret names exactly: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. It reads metadata only and requires direct credentials after an Owner already exists.
- Current Worker secret metadata contains none of those three names. Production D1 has Owner users=0 and `owner_guard=0`. Therefore no production Owner auth mode is currently configured; first-claim bootstrap cannot run yet.
- `tests/gate0-owner-guard-source.test.mjs` covers exact guard binding, bootstrap batch atomicity and Google recovery source constraints. `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` exercises synthetic failure rollback, member A/B isolation and Owner bootstrap/recovery on isolated local D1. These tests are not evidence of production Owner custody.
- Production `users.auth_epoch` and `admin_user_assignments` are absent, while PR #170 candidate source uses them; production schema parity remains NO-GO.

**Decision:** Owner custody remains NO-GO until required Worker secrets, singleton Owner/guard state, and production schema parity are verified under the protected release process. No credential values were read or written.


## Run 619 — Owner custody and schema parity (2026-12-30T02:30:02+07:00 Asia/Jakarta)

- Current Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Required Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` remain absent; secret values were not read.
- D1 aggregate: Owner users=0; `owner_guard=0`. Role/status aggregate: Admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11.
- `users.auth_epoch` and `sessions.auth_epoch` are absent; `admin_user_assignments` is absent. Production auth generation and Admin–Member assignment parity remain NO-GO.
- PR #170 candidate QA does not establish production Owner custody. PR #170 remains OPEN/DRAFT/UNMERGED with zero formal reviews.
- No PII or secret values were read; no production account, role, session, credential or assignment was changed.
- Full evidence: `docs/gate0/evidence/run619-owner-custody-d1-schema-and-pr170-ci-root-cause-20261230.md`.


### Run 619 Global seed actor dependency

- The active production Admin/Owner actor count is 0. Migration 0031 selects only ACTIVE Admin/Owner as the actor for the default Global 50.00% policy and audit row; on the current production identity state the migration would be a no-op for those inserts.
- This confirms Owner/Admin custody must be resolved before the Global seed migration can satisfy its acceptance criteria. No provisioning or migration was executed.


## Run 620 — Owner custody and account isolation recheck

- Worker v89 binding metadata contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and D1 `DB`. Owner credential names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent; secret values were not read.
- Production Owner users=0 and `owner_guard=0`; Admin/CLOSED=1, active Admin/Owner actor count=0.
- `users.auth_epoch` and `sessions.auth_epoch` are absent; `admin_user_assignments` is absent. Production session-generation and exclusive Admin–Member assignment enforcement are not at candidate parity.
- PR #170 exact HEAD `ba0141482fb8b42e1a501bfb15b8d528480dd940` has Biner CI run `52597953484` SUCCESS (518 passed, 0 failed, 1 skipped), but PR remains Draft/unmerged and formal review count is 0. Candidate QA is not production Owner custody.
- Required Owner credential provisioning and protected release remain an external owner-controlled prerequisite. No credentials or PII were read or changed.
- Evidence: `docs/gate0/evidence/run620-exact-head-ci-d1-production-owner-custody-recheck-20261230.md`.

## Run 621 — Owner custody and privileged-role parity

- Live Worker settings metadata lists secret bindings `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Secret values were never read.
- Production Owner=0, `owner_guard=0`; `users.auth_epoch` and `sessions.auth_epoch` absent; `admin_user_assignments` absent.
- PR #170 candidate source uses direct Owner credentials only; legacy Admin secret bindings no longer create Admin identities. Admin provisioning is Owner-only; the first active Admin creation inserts the idempotent 50.00% PROBABILITY Global policy and audit event.
- Exact-head Owner/Admin/Global-50 QA run `52618320765` is IN_PROGRESS; direct Owner/Admin acceptance has not yet completed.
- PR #170 remains OPEN/DRAFT/UNMERGED with zero formal reviews and zero requested reviewers. No Owner custody or production account state was changed.
- Evidence: `docs/gate0/evidence/run621-live-d1-exact-head-restore-and-owner-custody-recheck-20261230.md`.


## Run 622 Owner custody and candidate QA delta — 2026-12-30

Evidence: `docs/gate0/evidence/run622-exact-head-restore-owner-global50-d1-retention-recheck-20261230.md`.

- Production Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner credential binding names are absent. No secret values were read.
- Production D1 has no Owner, no `owner_guard` row, no active Admin, no `users.auth_epoch`, no `sessions.auth_epoch`, and no `admin_user_assignments` table. User aggregate is 16: one CLOSED Admin, four ACTIVE Members, eleven CLOSED Members.
- PR #170 exact candidate `0acfa1cbdfa98558907480fbee969c6940d5558e` passed direct Owner credential, singleton claim, Admin/Global-50 and isolated local-D1 acceptance (run `52618320765`; script output G0-537 PASS). Restore integration and Admin A/B isolation passed in run `52618320744`.
- PR #170 remains Draft/unmerged with zero formal reviews and zero requested reviewers. Candidate QA does not prove production Owner custody or release approval. Auth/account-isolation Gate 0 remains NO-GO.


## Run 623 — direct Owner custody and release-review recheck (2026-12-30T06:28:45+07:00)

- Active Worker v89 secret metadata contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. Values were never read.
- Candidate PR #170 source requires direct Owner credential pair for Owner login; bootstrap key is first-claim only. Candidate preflight fails closed when Owner auth bindings or singleton state are missing.
- Production Owner=0; `owner_guard` rows=0; active Admin=0; Admin/CLOSED=1; User/ACTIVE=4; User/CLOSED=11.
- `users.auth_epoch` and `sessions.auth_epoch` absent; `admin_user_assignments` absent. Candidate direct Owner/Admin/Global-50 tests passed only on isolated local D1; they do not create production Owner custody.
- PR #170 candidate HEAD `0acfa1cbdfa98558907480fbee969c6940d5558e` remains OPEN/DRAFT/UNMERGED, with zero formal reviews and no requested reviewers.
- Main branch protection read returned 403 through the primary connection and 404 through the secondary connection; rulesets read returned 403. Actual private-repository plan entitlement and production Environment required-reviewer/self-review rules remain BELUM DIKETAHUI.
- Evidence: `docs/gate0/evidence/run623-owner-custody-release-protection-recheck-20261230.md`.


## Run 625 — Owner custody and identity schema recheck (2026-12-30T08:25:11+07:00)

- Active Worker v89 binding metadata exposes only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and D1 DB. No Owner credential binding names are present; secret values were not read.
- Production D1 aggregate: active Owner=0, active Admin=0, active Member=4, owner_guard=0. admin_user_assignments is absent; users.auth_epoch and sessions.auth_epoch are absent.
- Candidate PR #170 exact HEAD 0acfa1cbdfa98558907480fbee969c6940d5558e retains successful isolated local-D1 Owner/Admin/Global-50 acceptance (run 52618320765) and isolated production-snapshot restore (run 52618320744). Candidate-only tests do not prove production Owner custody.
- PR #170 remains OPEN/DRAFT/UNMERGED with zero formal review submissions and no requested reviewers. Production Owner authentication and exclusive Admin–Member assignment remain NO-GO.
- No credentials or PII were read, displayed, provisioned or changed. Production D1 was SELECT-only; rows_written=0 and changed_db=false.

Evidence: docs/gate0/evidence/run625-live-production-d1-and-market-api-acceptance-20261230.md.

## Run 626 fresh Worker/D1 identity addendum — 2026-12-30T09:33:30+07:00 Asia/Jakarta

- Cloudflare Worker version endpoint confirms `biner` version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployed deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` remains at 100% traffic.
- Worker settings binding-name inventory (names only; secret values were not read): `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 binding `DB`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.
- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables; migration head `0028_winrate_multiplier_contract.sql`.
- Current role aggregate: Admin/CLOSED=1; User/ACTIVE=4; User/CLOSED=11. Owner role row=0; `owner_guard`=0.
- Koin account, ledger, rounds, policy versions, policy audit and policy batches each have zero rows. `users.auth_epoch`, `sessions.auth_epoch`, and `admin_user_assignments` are absent. `koin_policy_batches` has only a no-delete trigger; no INSERT/UPDATE retirement guard found. Global policy control is not paused.
- Every D1 statement was SELECT-only; each query reports `rows_written=0` and `changed_db=false`. No production data or configuration changed.

## Run 627 — Owner custody and independent review recheck

- Production Admin/CLOSED=1; User/ACTIVE=4; User/CLOSED=11; Owner=0; owner_guard=0. auth_epoch and admin_user_assignments remain absent.
- PR #170 remains OPEN/DRAFT at HEAD 0acfa1cbdfa98558907480fbee969c6940d5558e, with zero formal reviews and no requested reviewers. Linked secondary GitHub identity indrabli00-bot has collaborator permission none.
- Candidate Owner/Admin/Global-50 QA passed only on disposable local D1; it is not production acceptance.
- Main branch metadata reports protected=false; direct branch-protection read returned 403; production Environment reviewer rules remain BELUM DIKETAHUI.
- Evidence: docs/gate0/evidence/run627-current-main-production-migration-parity-owner-review-market-rights-20261230.md.


## Run 628 production Owner/auth parity — 2026-12-30

- Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner credential/bootstrap binding names are absent. No secret values were read.
- Production D1: Owner=0, active Admin=0, owner_guard=0; `admin_user_assignments`, `users.auth_epoch`, and `sessions.auth_epoch` are absent.
- Candidate PR #170 has guarded Owner singleton login/creation, Owner-only Admin provisioning, exclusive Admin–Member assignment, and idempotent Global 50.00% seed + audit in the first Admin creation batch. Restored-D1 HTTP tests assert Admin A is the policy actor.
- Candidate acceptance does not prove production custody. PR #170 remains Draft/unmerged with zero formal reviews and no requested reviewers.
- Evidence: `docs/gate0/evidence/run628-migration-owner-release-parity-20261230.md`.

## Run 630 — Owner credential custody and schema parity (2026-12-30T13:30:57+07:00 Asia/Jakarta)

- Cloudflare Worker binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`. Secret values were not read.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the active Worker settings.
- Current-main `src/index.js` Owner bootstrap route checks the Owner credential pair and, when that pair is absent, requires a valid `BINER_BOOTSTRAP_KEY`. With all three bindings absent, bootstrap fails closed with configuration error; no production Owner can be initialized through the current deployed configuration.
- Production D1: Owner=0, `owner_guard`=0, active Admin=0; `users.auth_epoch` absent; `admin_user_assignments` absent.
- PR #170 remains OPEN/DRAFT/UNMERGED at exact head `0acfa1cbdfa98558907480fbee969c6940d5558e`; review API returned zero submitted reviews and zero requested reviewers. Main branch metadata reports `protected=false`; production Environment required-reviewer rules remain BELUM DIKETAHUI.
- Candidate QA is isolated-only and does not establish production Owner custody. No secret was created, read or changed; no user was provisioned.



## Run 631 — fresh Owner credential custody and schema verification (2026-12-30T14:31:05+07:00 Asia/Jakarta)

- Active Worker secret binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- Current deployed Worker v89 source uses the direct Owner credential pair or first-claim bootstrap key. With all three names absent, Owner login/bootstrap is not configured.
- D1 migration head 0028: `owner_guard` table exists but contains 0 rows; Owner=0; active Admin=0. User aggregate: one CLOSED Admin, four ACTIVE Members, eleven CLOSED Members.
- `admin_user_assignments` and `users.auth_epoch` are absent. Koin accounts/ledger/rounds/policy versions and Global 50.00% seed rows are 0.
- No production credentials or users were provisioned. No secret values were read or changed.
- Evidence: `docs/gate0/evidence/run631-owner-credential-custody-release-protection-acceptance-20261230.md`.


## Run 632 — Owner and account-isolation metadata recheck (2026-12-30T15:31:36.212+07:00 Asia/Jakarta)

- Worker secret binding names (metadata only): `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; D1 binding `DB`. Owner binding names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.
- D1 role aggregate: one `admin/CLOSED`, four `user/ACTIVE`, eleven `user/CLOSED`; no Owner role row. `owner_guard`=0; active Admin=0.
- PR #170 remains Draft/unmerged with zero formal reviews and no requested reviewers. Its candidate deployment workflow checks required reviewers and prevents self-review, but the actual production Environment configuration is BELUM DIKETAHUI and private-repository entitlement is unresolved.
- No Owner credentials were created, rotated or provisioned. No user or account data was changed.
- Evidence: `docs/gate0/evidence/run632-private-repo-release-guard-entitlement-and-independent-review-acceptance-20261230.md`.

## Run 634 — Owner session, Admin boundary and Member ownership (2026-12-30T17:28:17+07:00 Asia/Jakarta)

- Current main src/index.js blob c2cd7b2ba170b2858e347dc96e1bc340ec1b2735: currentUser() at lines 82–99 resolves identity from the hashed session cookie and sessions.user_id, checks expiry and ACTIVE status, and requires Owner session identity to match the single owner_guard row.
- Current main Member Koin API uses the resolved user.id; round detail filters by both resource UUID and session user ID. Account, round list, ledger, profile and notification reads/updates are session-scoped. Source proof: src/koin-engine.js:293–339 and src/index.js:782–832.
- Current main Koin Admin authentication accepts Admin and Owner sessions (src/index.js:107–112; src/koin-engine.js:525–536). Current main has no admin_user_assignments or auth_epoch references and no assignment-scoped Admin–Member queries. Admin Koin account detail/provisioning and Per User policy target are not constrained by an Admin–Member assignment in current main.
- Production D1 confirms admin_user_assignments absent; users and sessions definitions have no auth_epoch. Owner users=0, owner_guard=0, active Admin=0.
- Active Worker secret metadata contains only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. No secret values were read. Owner bootstrap/login is therefore not configured in production.
- Candidate PR #170 exact head 6650170a20dcec942aa71a7fb107f7e556dafb33 contains auth_epoch, assignment checks and denies Owner operational access to Koin Admin with 403 OWNER_ADMIN_OPERATIONS_FORBIDDEN. Candidate CI passed 484/485 with one skip; the PR remains Draft/unmerged with 0 formal reviews and 0 review threads.
- Member session ownership is source-proven, but production Admin assignment, auth-generation revocation, Owner custody and A/B runtime isolation remain NO-GO. Candidate tests are not production evidence.
- Evidence: evidence/run634-api-inventory-owner-session-reconciliation-20261230.md.

## Run 634 source-control correction — current PR heads and exact candidate QA

- PR #170 current head is 0acfa1cbdfa98558907480fbee969c6940d5558e (not the earlier historical candidate commit 6650170a20dcec942aa71a7fb107f7e556dafb33). The current head source blob src/index.js is 0fa2a6145c617aaeea2e1c4622b07f5766cd2a6e and contains auth_epoch session checks, Admin–Member assignment enforcement, and explicit 403 OWNER_ADMIN_OPERATIONS_FORBIDDEN for Owner sessions on Koin Admin endpoints.
- Current PR #170 exact-head CI run 52618328309 completed SUCCESS: 519 tests, 518 passed, 0 failed, 1 skipped; deployment job SKIPPED. PR #170 remains OPEN/DRAFT/UNMERGED with 0 formal review submissions and 0 requested reviewers. Candidate QA does not establish production custody or release approval.
- The earlier 6650170a20dcec942aa71a7fb107f7e556dafb33 / run 51897648121 result (484 passed, 1 skipped) is historical candidate evidence, not the current PR #170 HEAD; it is superseded for current-candidate reporting.
- PR #127 is CLOSED and MERGED to main at merge commit 5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd. Its merged contract pins r=0.85–0.95, PROBABILITY-only, BATCH_QUOTA retired, Global default 50%, stake 100–50,000 Koin and closed-loop non-cash.
- PR #103 is CLOSED but not merged; its atomic GLOBAL pause fix is confirmed present in current main. PR #102 remains OPEN and is auth/security scope only. PR #153 remains OPEN/DRAFT and its body explicitly identifies Top Up/payment/Rupiah changes conflicting with the active 15/19 December authority; it is not an approved implementation source.

## Run 635 - A/B ownership recheck

Production D1 still has no users.auth_epoch, sessions.auth_epoch or admin_user_assignments; owner_guard has 0 rows. Current main still allows an Owner session into /api/admin/koin/* (src/index.js:107-114; src/koin-engine.js:525-556), so Owner/Koin Admin separation is not production-proven.

Candidate PR #170 (head cf8afc1521a7763ce283c6dc3777613455f77af4) contains the assignment-scoped implementation and existing unit tests. The prior restored-D1 run #52618320744 passed the Admin A/B claim/list/status integration on earlier head 0acfa1cbdfa98558907480fbee969c6940d5558e. Run 635 extended tests/admin-assignment-restored-d1-http.integration.test.mjs:171-591 to exercise synthetic Member A/B sessions and Admin A/B assignments against the disposable restored-D1 clone, including provision, round, account, ledger, foreign-ID rejection and error-code assertions. New assertions are not yet proven; candidate CI #52740848185 is in progress and the restore-specific workflow has not run on cf8afc1521a7763ce283c6dc3777613455f77af4.


## Run 636 — deployed Owner custody and candidate auth parity

- Active Worker v89 metadata lists secret binding names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner direct-credential or bootstrap-key secret names are present. Secret values were not read.
- Production D1 has no Owner, no Owner guard row, one CLOSED Admin, no active Admin, no `users.auth_epoch`, no `sessions.auth_epoch`, and no `admin_user_assignments` table.
- PR #170 exact candidate moved to `5e086a1a40ec317581d9c83f460f2fb4dbfc4049` after the Run 636 restore trigger. It remains OPEN/DRAFT, 167 commits ahead and 2 behind current main, with 60 changed files and zero formal reviews.
- Candidate G0-537 QA script confirms all Owner/Admin work uses disposable local D1; it creates a synthetic Owner and one Admin, verifies Owner-only Admin provisioning, denies Owner access to Admin Koin API, denies Admin access to Owner management, and verifies exactly one Admin-attributed 50.00% PROBABILITY Global policy and audit event. Run 52749515736 was still running at capture.
- Candidate release workflow adds `environment: production`, an independent required-reviewer / no-self-review preflight, and step-scoped Cloudflare token use. The actual GitHub production-environment protection configuration remains BELUM DIKETAHUI because the environment endpoint was not available through the connected GitHub reader. Current main branch protection is disabled.


## Run 637 — Owner custody and Admin assignment recheck (2026-12-30T20:24:00+07:00 Asia/Jakarta)

- Production D1 still has no `auth_epoch` in users or sessions and no `admin_user_assignments` table. `owner_guard` row count is 0; one legacy Admin account is CLOSED; no active Admin was found in the aggregate role/status result.
- PR #170 candidate contains the schema-aware Owner/Admin and Admin–Member assignment implementation, but it remains a Draft/unmerged QA branch. No formal review submissions or requested reviewers are present.
- The restored-D1 A/B test failure was traced to an incorrect test expectation, not a runtime authorization defect: after Admin B claims Member B, the endpoint's global `unassigned` list correctly excludes Member B. The test incorrectly expected Member B to remain globally unassigned.
- Corrected assertion committed as `b757dc3e2cea1d29c3b6694385825acae5de0a1e`; restore trigger commit `528a42ebee5e7109e3550a45ed92cef979d0a9e5`. Exact-head CI and restore reruns are pending at the evidence checkpoint.
- Production Owner custody, direct credential/binding parity and assignment enforcement remain NO-GO; synthetic Owner/Admin QA does not provision production identities.

### Run 637D — live Owner binding custody confirmation

Direct Cloudflare Worker settings API inventory (binding names/types only; secret values were never read) confirms active v89 has `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 binding `DB`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Production Owner credential custody/bootstrap therefore remains NO-GO.


## Run 638 — live Owner/Admin custody recheck (2026-12-30T21:29:45+07:00 Asia/Jakarta)

- Worker v89 remains active at 100%. Current binding names/types: D1 `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; secret bindings `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present. Secret values were not read.
- Production D1 has no `users.auth_epoch`, no `sessions.auth_epoch`, no `admin_user_assignments`, and 0 `owner_guard` rows. Role/status aggregate remains one CLOSED Admin and no active Admin/Owner.
- PR #170's Owner/Admin/assignment implementation remains unmerged QA code. Synthetic Owner/Admin acceptance is not production custody evidence.
- Repository is private. Official GitHub documentation limits required-reviewer deployment environment rules on private repositories to Enterprise; current account plan and environment protection configuration remain BELUM DIKETAHUI. No production release is authorized by this evidence.


## Run 638D — deployed v89 source vs Owner custody contract

- Read-only Worker source inspection confirms the active v89 code directly reads `env.ADMIN_USERNAME` and `env.ADMIN_PASSWORD` inside `controlLogin`; Owner login reads `env.OWNER_USERNAME` and `env.OWNER_PASSWORD`. Worker settings have ADMIN_* and Google bindings only; no OWNER_* binding. No secret values were read.
- v89 source does not contain `auth_epoch` or `admin_user_assignments`; production D1 has no corresponding columns/table. It contains `owner_guard` code, but production `owner_guard` has 0 rows and production has no active Owner/Admin.
- Result: manual Owner-only Admin provisioning, session-generation enforcement and per-Admin member ownership are not production-proven. The direct ADMIN_* credential path conflicts with the locked manual Admin provisioning rule. Candidate PR #170 contains the new custody path but remains draft/unmerged and its restored-D1 test is failing/pending diagnosis.

## Run 638F — Admin provisioning session-generation failure

- Restored-D1 QA returned `SESSION_GENERATION_CHANGED` from the Admin Koin provisioning actor guard. The guarded INSERT requires matching actor id, role, ACTIVE status and current `auth_epoch`.
- Exact mismatched field remains BELUM DIKETAHUI. QA-only diagnostic logging is in candidate commit `f08ed88967c59ab9a4c69878c686cb89cbe28400`; new restore run `52772336742` is pending.
- Production remains unaffected; deployed v89 lacks auth_epoch and Admin assignment schema.


## Run 639 — restored Admin provisioning failure narrowed (2026-12-30T22:26:05+07:00 Asia/Jakarta)

- Candidate PR #170 head before this diagnostic was `f08ed88967c59ab9a4c69878c686cb89cbe28400`. Its restored-D1 integration test returned HTTP 401 `SESSION_GENERATION_CHANGED` at `tests/admin-assignment-restored-d1-http.integration.test.mjs:425` when Admin A attempted synthetic Koin provisioning. The restore workflow had 518 passed and 1 failed test.
- Source trace: `src/index.js` resolves Admin sessions by matching `sessions.auth_epoch=users.auth_epoch`; `src/koin-engine.js` then guards the provisioning INSERT by actor id, role, ACTIVE status and the session's auth epoch. A zero-row guarded INSERT returns `SESSION_GENERATION_CHANGED`. The failing request therefore reached the privileged actor predicate; the exact mismatching field is still BELUM DIKETAHUI.
- Added QA-only diagnostic evidence in commit `daf6ea20e7e18d8c71f2623c53c111192feb918f`: a SELECT-only pre-provision snapshot of synthetic Admin A's status, account epoch and session epoch, plus the local Worker log in the assertion failure. This changes test diagnostics only; no runtime source or production resource was changed.
- Triggered exact-head rechecks through commit `b954570ee972ac52f6922efebb68b4c0a1af24d2`. Restore run `52781022777` and Owner/Admin/Global-50 QA run `52781022781` were queued at capture. Their results are pending; no PASS is inferred.
- Live production D1 still has no `users.auth_epoch`, no `sessions.auth_epoch`, no Admin assignment table, zero Owner guard rows, zero Owner users and zero active Admin users. Synthetic QA does not satisfy production custody.

## Run 639D — Owner/Admin/Global-50 isolated acceptance

- Dedicated G0-537 QA acceptance `52781022781` passed on disposable local D1 at migration head 0040: direct Owner credentials, Owner guard singleton, Owner-created Admin, Admin direct login/role boundary, and initial Global 50.00% PROBABILITY policy plus audit all passed.
- This proves the tested path on an isolated migrated clone only. It does not establish production Owner custody or account isolation because live D1 remains at 0028 with no auth_epoch columns, no admin_user_assignments, no Owner guard row, no Owner user and no active Admin.
- Restored-production-D1 Admin A/B integration workflow `52781022777` remains in progress; its diagnostic evidence is still pending.

## Run 640 — Admin A actor predicate narrowed; Worker diagnostics enabled

- Restore workflow `52781022777` reproduced the same HTTP 401 `SESSION_GENERATION_CHANGED` at Admin A provisioning. New pre-provision SELECT showed the account row is `status=ACTIVE`, `users.auth_epoch=0`, and the exact session row `sessions.auth_epoch=0`. Therefore the stored user/session epoch pair matches; a frozen account or stale stored epoch is not the cause in this run.
- The Worker log was empty because the test launched Wrangler with `--log-level error`, suppressing the existing `[G0-638] ADMIN_PROVISION_ACTOR` diagnostic. Changed only the QA integration test to `--log-level info` so the next restore run captures the actual Worker-side user id/role/session epoch and actor-row predicate values.
- QA test commit: `b510823f7ca0c2bb2cd1313c749032467e050cae`; restore trigger commit: `71149ec448dab62a74c9ab016c010d7c9de7fa1b`. New restore run `52782681194` and Owner/Admin/Global-50 QA run `52782681180` are queued.
- Exact mismatch remains BELUM DIKETAHUI until Worker-side logs are captured. No runtime code changed.

## Run 645 production and candidate auth recheck — 2026-12-30T23:38:14+07:00

Production D1 has no Owner, no owner_guard row, one CLOSED Admin and no active Admin. Owner secret binding names OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent from Worker biner; secret values were not read. users.auth_epoch and sessions.auth_epoch are absent, and admin_user_assignments does not exist.

Candidate QA source head 7e924972a947b264eba9e95d83c922e8406a3fe8 passed the isolated production-snapshot restore suite (520/520) and Owner/Admin/Global-50 acceptance (519 passed, 0 failed, 1 skipped). QA proved Owner singleton and Admin A/B role/assignment behavior on disposable local D1 only. This does not close production Owner custody or production account-isolation gaps.

## Run 646 — production Owner custody and candidate QA (2026-12-31T00:25:31+07:00 Asia/Jakarta)

- Cloudflare Worker secrets GET returned names/types only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; no secret value was read.
- Fresh D1 SELECT: Owner=0, active Admin=0, owner_guard=0, admin_user_assignments absent, users.auth_epoch absent, sessions.auth_epoch absent.
- Isolated QA workflow 52789285067 passed 519/520 tests (0 failed, 1 skipped); G0-537 direct Owner login, Owner singleton, Owner-created Admin, Admin role boundary and Global 50.00% PROBABILITY audit passed on disposable local D1 only.
- This QA success does not establish production Owner custody or live Admin/Member isolation. Production remains NO-GO.


## Run 647 — production Owner custody and schema recheck (2026-12-31T01:32:16+07:00 Asia/Jakarta)

- Cloudflare secret listing was reduced to name/type only. Existing names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner binding names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret value was read or logged.
- D1 SELECT confirms no active Owner, no active Admin and zero `owner_guard` rows.
- `admin_user_assignments` is absent; `users.auth_epoch` and `sessions.auth_epoch` are absent. Production account isolation cannot be proven under the required assignment/session-generation model.
- Koin accounts, ledger, rounds and policy rows are zero; no real production Admin provisioning or Member isolation can be exercised.
- Isolated QA workflows passed on local D1 only; they do not establish production Owner custody or production A/B account isolation.
- Gate 0 Auth/Owner/Isolation remains FAIL. No PII or secret values were emitted. Evidence: `evidence/run647-live-readonly-branch-protection-pr-recheck-20261231.md`.

## Run 648 — Owner bindings, role counts and candidate regression closure (2026-12-31T02:31+07:00 Asia/Jakarta)

- Worker settings names/types only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `DB`; Owner binding names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` absent. Secret values were not read.
- D1 aggregate: Owner=0, active Admin=0, one CLOSED Admin, five active Members and eleven closed Members. `owner_guard`=0; assignment table and auth_epoch columns absent.
- Candidate PR #170 restore run `52789285372` passed 520/520, including Admin A/B restored-D1 HTTP isolation. Owner/Admin/Global-50 run `52789285067` passed 519/520 with that same integration intentionally skipped because the separate restore workflow executes it.
- The earlier candidate `SESSION_GENERATION_CHANGED` regression is closed on isolated QA. Production Owner custody and production account isolation remain FAIL until the required schema and Owner bindings are present and verified.
- No PII or secret values emitted. No production mutation.

## Run 649 — production role and session schema recheck

- Role aggregates: Owner 0; Admin 1 CLOSED; User 5 ACTIVE and 11 CLOSED. `owner_guard` has 0 rows.
- Deployed Worker binding list contains ADMIN_USERNAME/ADMIN_PASSWORD and Google client secrets, but no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY.
- `admin_user_assignments` is absent. `auth_epoch` is absent from both users and sessions. Production Owner bootstrap and session-generation/assignment parity remain NO-GO.
- No user PII or secret values were read or recorded.

## Run 650 — session and assignment source evidence

Candidate source `63895459598805640eb760824762b565e6a52e30`:

- `src/index.js:831–868`: server resolves session identity before dispatching Member/Admin Koin handlers.
- `src/koin-engine.js:394–442`: Member account/round/ledger operations use the session-derived `user.id`; round detail is filtered by round ID + owner ID.
- `src/koin-engine.js:523–655`: Admin APIs are Admin-only; policy/account/audit queries filter through active Admin-to-Member assignment.
- `src/admin-member-assignment.js:3–28`: Admin claim requires active Admin and current session auth epoch; a Member can have only one active assignment.
- `migrations/0039_admin_user_assignments.sql`: unique active assignment per Member; triggers validate Admin role/status, Member role/status, immutable history, Admin-only Koin operations and assignment-scoped Per User policy/audit.
- `src/koin-engine.js:56–69`: privileged actor SQL predicate fences writes by role/status/auth_epoch; Owner additionally requires the singleton owner_guard and exactly one Owner.
- `src/index.js:1096–1125`: Owner-only Admin list/create; Admin creation is audited and seeds Global 50.00% idempotently.

QA candidate branch has Owner bootstrap, Owner control login, restored-D1 assignment and Admin A/B isolation tests. Current candidate workflow is still running; results are pending.

Production blockers: D1 0028 lacks `auth_epoch` and `admin_user_assignments`; production has no active Owner or Admin; Owner secret bindings are absent. No production user/account provisioning occurred.

## Run 651 — Owner/Admin login boundary recheck

- Candidate src/index.js commit 9abc0f922d8db8ecdfbc1f5e53d08319d24e0438 moves IP+username dual rate limiting before managed Admin account lookup and PBKDF2 password verification.
- Candidate Admin login no longer reads ADMIN_USERNAME / ADMIN_PASSWORD Worker secret bindings. Admin login requires an already-provisioned active managed Admin account. ensureControlUser explicitly rejects Admin creation; Owner remains the only control-account provisioning path.
- Static source assertions: 8/8 PASS, including no legacy Admin secret fallback, rate-limit-before-lookup/PBKDF2, and Owner-only bootstrap.
- Deployed Worker secret binding names (values not read): ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent.
- Production Worker remains v89; the candidate auth change is not deployed. Production D1 remains 0028 with no auth_epoch, admin_user_assignments, active Owner, active Admin or owner_guard row.
- Latest candidate CI/Owner QA did not execute because GitHub Actions jobs failed before runner assignment (runner_id=0, zero steps, logs 404). Full account-isolation regression on the latest head remains BELUM DIKETAHUI.
- No production account, role, session, secret or database mutation.


## Run 652 — production role/session schema and binding confirmation

- Production role aggregates: Admin 1 CLOSED; User 5 ACTIVE and 11 CLOSED; Owner 0. owner_guard=0.
- PR #170 candidate requires auth_epoch and admin_user_assignments; production users/sessions have no auth_epoch column and admin_user_assignments is absent.
- Worker binding names (values not read): ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, DB. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent.
- Candidate CI/Owner/Admin QA did not execute on the latest head because the GitHub jobs returned no step/log metadata after retry. Exact platform cause is BELUM DIKETAHUI.
- No PII or secret values recorded; no production user, session, role or account mutation.


## Run 653 production role and session snapshot

Read-only aggregate of production `users`: 5 ACTIVE users, 11 CLOSED users, 1 CLOSED Admin, 0 Owner. `owner_guard` contains 0 rows. The `admin_user_assignments` table is absent. `users.auth_epoch` and `sessions.auth_epoch` are absent. No personal identifiers were queried or recorded.

The latest QA source maps the Member/Admin session namespaces explicitly: `currentUser()` chooses the expected role from the requested cookie name (`biner_session`, `biner_admin_session`, or `biner_owner_session`). The Admin users route requires an Admin session. A Member cookie presented to the Admin namespace is unauthenticated (401), not an authenticated wrong-role session (403). Current restored-D1 test expectation is 401.

PR #170 remains Draft with no formal review submissions. GitHub branch metadata reports `main.protected=false`; required status checks are off. Production environment reviewer settings remain BELUM DIKETAHUI via the available connector. Owner secret values were not read or recorded.

Evidence: `evidence/run653-exact-head-restore-retry-auth-contract-live-d1-20261231.md`.

## Run 654 — production Owner and session-schema recheck (2026-12-31T06:30:48+07:00 Asia/Jakarta)

- Production aggregate: Admin/CLOSED=1; User/ACTIVE=5; User/CLOSED=11; Owner=0.
- `owner_guard`=0; `admin_user_assignments` is absent; `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Worker settings expose only binding names ADMIN_PASSWORD, ADMIN_USERNAME, DB, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET. Owner login/bootstrap bindings OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; values were not requested.
- Main branch is unprotected (`protected=false`); required status checks are off. PR #170 remains Draft with 0 formal reviews.
- Candidate auth/assignment migrations 0035, 0039 and 0040 are QA-branch-only and have not been applied to production. Candidate exact-head CI/restore still did not execute (runner_id=0, steps=[]).
- D1 operations were read-only; no account/session/role mutation.
- Evidence: `evidence/run654-live-d1-schema-owner-market-ci-runner-recheck-20261231.md`.


## Run 656 — Owner/session recheck (2026-12-31T08:31:39+07:00 Asia/Jakarta)
- Live Worker binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, DB. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; values were not read.
- Production: Owner=0, owner_guard=0, Admin/CLOSED=1, User/ACTIVE=5, User/CLOSED=11; auth_epoch absent from users/sessions; admin_user_assignments absent.
- Candidate PR #170 Owner login requires direct Owner credentials after bootstrap; Admin provisioning is Owner-only. Candidate secret preflight checks names/types and Owner singleton state without reading secret values.
- Candidate first-Admin creation seeds Global 50.00% and audit event with Admin actor. Restored-D1 tests cover Owner/Admin A/B assignment and Member-cookie rejection (401), but exact candidate tests did not execute in this run.
- main.protected=false; PR #170 has 0 formal reviews. Branch-protection detail API returned 403; production environment reviewer settings remain BELUM DIKETAHUI.


## Run 657 — live Worker bindings and production role snapshot (2026-12-31T09:29:37+07:00 Asia/Jakarta)

- Actual BINER Worker biner is in Cloudflare Primary account ID 67d2069a9ae076d3ce63a9aca629ea8b. The separate Zaindodi account connection returned 404 for this Worker; no resource was created or modified.
- Worker v89 settings expose D1 binding DB -> 25ca82bc-ff0a-48ef-8a53-71cfa9832485 and secret binding names ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET only. No Owner bootstrap binding names were found; no secret values were read.
- Production role aggregate: 1 CLOSED Admin, 5 ACTIVE Members, 11 CLOSED Members, 0 Owner; owner_guard=0. admin_user_assignments is absent. users.auth_epoch and sessions.auth_epoch are absent.
- D1-level Admin operation validation only confirms target user role=user and status=ACTIVE; no Admin–Member assignment table/check exists in production.
- PR #170 remains Draft at head 433e5d9ca18708732060b943b1210c0ff1e5cda4 with zero submitted reviews. Full candidate account-isolation tests remain NOT EXECUTED on this head because GitHub Actions did not allocate a runner.
- No PII was queried or recorded. No account, role, session, secret, balance, ledger, round or settlement was changed.
\n\n## Run 658 Owner binding and session ownership delta\n\n- Worker v89 version bindings contain Admin username/password, Google client ID/secret and D1 DB only. Owner username/password secret bindings are absent. No secret values were read or recorded.\n- Production Owner count and owner_guard rows remain zero; user role/status counts are Admin/CLOSED 1, User/ACTIVE 5, User/CLOSED 11.\n- Main source session ownership is correctly derived server-side and Koin account/round/ledger reads bind to authenticated `user.id`. Production Owner bootstrap remains NO-GO until the required Owner credentials and guarded singleton record exist under approved release control. [Run 658 evidence](evidence/run658-live-d1-worker-market-ci-20261231.md).

## Run 659 — Owner bootstrap and role/session isolation

PR #170 QA candidate source was inspected at final head `236ea6a7f18f19ed316f0f9bf9fb518754398a20`.

- Member, Admin and Owner cookies map to distinct expected roles. Session acceptance checks token hash, expiry, ACTIVE account status and matching auth epoch. Owner requires the singleton owner_guard and exactly one Owner row.
- D1 0028 compatibility is fail-closed: Member legacy sessions can continue; Admin/Owner sessions are rejected until migrations 0035/0039 provide auth_epoch and assignment schema.
- First Owner claim supports direct Owner credentials or a 64-hex one-time bootstrap key. The bootstrap path checks role/session, rate-limits attempts, compares the key in constant time, batches guard/role/session/audit changes, and removes the Member session. Direct credentials are required for later Owner login/recovery after a singleton Owner exists.
- Admin–Member assignment is exclusive and session-epoch-bound. Admin can claim an unassigned Member; assignment plus audit is batched. Per User policy/provisioning/detail and audit views are assignment-scoped. Owner-only release is enforced by migration 0039 triggers.
- Candidate tests exist for Owner bootstrap, direct Owner login, session-generation races, role isolation and restored-D1 Admin A/B HTTP isolation. The restored-D1 Admin A/B test requires `BINER_RESTORED_D1_INTEGRATION=1`; it has not run on this head.
- Production still has no Owner, no Owner secret names, no auth_epoch, no Admin assignment table and no active Admin. Candidate source controls are not production evidence.
- Exact source references, test gating and live counts: [Run 659](evidence/run659-owner-bootstrap-session-isolation-release-guard-20261231.md).

## Run 661 — Owner custody and independent reviewer recheck (2026-12-31T13:34:31+07:00 Asia/Jakarta)

- Active production Worker binding inventory contains `ADMIN_USERNAME`, `ADMIN_PASSWORD`, Google OAuth secret names and D1 binding `DB`; Owner secret names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- Production D1 read-only counts: Owner=0, owner_guard=0, active Admin=0. Candidate Owner bootstrap/first-Admin flow remains QA-only until exact-head restore and G0-537 acceptance actually execute.
- PR #170 formal review submissions remain 0. The connected secondary GitHub identity `indrabli00-bot` has repository permission `none`; it is not an eligible independent reviewer. The primary account is the PR author, so self-approval is not a valid substitute.
- GitHub production branch protection endpoint returned 403 through the current connector; current environment reviewer settings are BELUM DIKETAHUI. Candidate workflow contains a required-reviewer and prevent-self-review preflight, but no live environment protection proof was obtained.
- No Owner/Admin provisioning, role/session change, secret change, D1 write, Worker deploy or user mutation occurred.


## Run 662 Owner secret-binding metadata addendum (2026-12-31T14:24:30+07:00 Asia/Jakarta)

Cloudflare's read-only Worker secret-binding metadata endpoint returned four names/types only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` (all `secret_text`). No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present. No secret value was requested, read, or recorded.

Candidate PR #170 `scripts/check-owner-secrets.mjs` accepts either the direct Owner credential pair or, while the Owner singleton is uninitialized, `BINER_BOOTSTRAP_KEY`. Given the live Owner=0 / owner_guard=0 state and the observed secret names, the candidate release preflight resolves to `OWNER_AUTH_MODE_NOT_CONFIGURED`. The candidate test `tests/owner-secret-preflight.test.mjs` explicitly covers the same observed production binding set and expects fail-closed behavior.

This is a verified production Owner-custody blocker, not a missing test assertion. No secret was changed and no Owner was provisioned.


## Run 663 — Owner custody and independent reviewer recheck (2026-12-31T15:33:00+07:00 Asia/Jakarta)

- Fresh deployed Worker binding metadata lists `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` and D1 `DB`; Owner credential pair and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- Production aggregate counts remain Owner=0, active Admin=0, owner_guard=0. Migration 0031 cannot create Global 50.00% policy/audit in the current no-actor state; no provisioning or migration was attempted.
- PR #170 remains Draft/open/unmerged at head `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`; formal review submissions=0; requested reviewers empty.
- Secondary connected GitHub identity `indrabli00-bot` has repository permission `none`; primary connected identity is the PR author. Independent reviewer acceptance is not established.
- GitHub branch metadata explicitly reports main `protected=false`. Candidate PR workflow adds a required-reviewer and prevent-self-review preflight under `environment: production`, but this code is not live. Production Environment reviewer settings remain BELUM DIKETAHUI.
- No Owner/Admin provisioning, secret change, session/role change, production D1 write, Worker deploy or user mutation occurred.
- Evidence: `evidence/run663-release-guard-market-d1-recheck-20261231.md`.
