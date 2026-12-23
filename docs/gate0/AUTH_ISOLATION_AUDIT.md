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
