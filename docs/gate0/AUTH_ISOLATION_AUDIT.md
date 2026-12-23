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
