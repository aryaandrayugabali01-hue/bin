# Security review — PR #183 (Owner provisioning for Admin accounts)

**Date:** 2027-01-01 (WIB) · **Reviewer:** automated review by the same agent that
maintains the branch (NOT an independent security reviewer — G0-3/G0-11 remain open).
**Subject:** PR #183 `fix/gate0-admin-owner-provisioning-20270101`, head `ad83c8a8…`,
base rewritten `main` `7a6f04e`.

## 1. Scope and overlap with this branch

PR #183's functional change (`70a5aec0` "fix(auth): require Owner provisioning for Admin
accounts") is **already present in `arena/02e8dc21-bin`**, ported during the v1.1 merge:

- `ensureControlUser(env, role, username)` rejects any non-Owner role with
  `403 ADMIN_PROVISIONING_REQUIRES_OWNER`.
- `controlLogin` configures credentials only for `owner`
  (`[{ username: env.OWNER_USERNAME, password: env.OWNER_PASSWORD }]`); for `admin` the
  list is empty, so legacy `ADMIN_USERNAME` / `ADMIN_PASSWORD` / `ADMIN_USERNAME2` /
  `ADMIN_PASSWORD2` bindings cannot authenticate or bootstrap an Admin.
- A managed Admin authenticates only through the stored `password_hash` of an existing
  `role='admin'` row matched by the deterministic `managed-admin-<fingerprint>` email.
- Failed logins never create rows; success clears only the username limiter key.

Verified live against isolated local D1 (test
`Admin accounts require manual Owner provisioning; legacy Admin secrets cannot create an
account`): legacy secret login → `401 INVALID_CREDENTIALS` and no Admin row created; Owner
creates an Admin through `POST /api/owner/admins` → managed Admin logs in → Admin portal
works; final state: 1 Owner, 1 guard, 1 managed Admin, 0 legacy-secret Admins.

## 2. Defect found during review — FIXED in this branch

**Managed Admin login dropped the authentication generation.**

`controlLogin` selected the managed Admin without the `auth_epoch` column:

```sql
SELECT id,email,display_name,role,status,password_hash FROM users WHERE email=? AND role='admin'
```

`sessionForUser(env, account.id, maxAge, account.auth_epoch)` then received `undefined`
→ `NaN` → the session insert `... AND u.auth_epoch=?` never matched and the login failed
with `401 SESSION_GENERATION_CHANGED`. Any managed Admin whose epoch had been advanced by
the Owner (freeze → reactivate, permanent-disable guard, password change) could **never
log in again**. Reproduced on isolated local D1: epoch 0 → freeze/reactivate → epoch 2 →
login `401 SESSION_GENERATION_CHANGED`.

Fix: the SELECT now reads `auth_epoch` (`password_hash,auth_epoch`), and a regression test
`managed Admin login binds the session to the current auth_epoch after Owner
freeze/reactivate` locks the behaviour (new session carries the current epoch; the Admin
portal remains usable). The existing source assertion in
`tests/owner-admin-management.test.mjs` was ported to the new SELECT string; its intent
(rate-limit before lookup and PBKDF2) is unchanged.

## 3. Findings assessed and accepted

| # | Area | Result |
|---|---|---|
| 1 | Legacy `ADMIN_*` secret bindings | Not referenced by `controlLogin`; source assertion forbids them. Production still has `ADMIN_USERNAME`/`ADMIN_PASSWORD` bound — they are inert for login and must be removed during the approved G0-8 step. |
| 2 | Admin bootstrap via login | Impossible: non-Owner roles are rejected inside `ensureControlUser` and `controlLogin` returns 401 before any insert. |
| 3 | Owner singleton | `ensureOwnerControlUser` enforces one owner + one `owner_guard` row inside a `batch`; concurrent claims collapse to one row (covered by owner bootstrap tests). |
| 4 | Rate limiting | Dual key (IP + username) inserted before managed lookup/PBKDF2; success deletes only the username key. No change from PR #183. |
| 5 | Session generation | Fixed as above; Owner path already selected `auth_epoch`. |
| 6 | Cookie scope | Owner cookie `Strict`, Admin cookie `Lax`, `HttpOnly`, role-specific names; unchanged. |
| 7 | Schema gates | Admin/Owner login fail closed on D1 without `auth_epoch` (`AUTH_SCHEMA_UPGRADE_REQUIRED`) and Admin login requires the assignment schema (`ADMIN_ASSIGNMENT_SCHEMA_REQUIRED`). |
| 8 | Error surfaces | Managed lookup failures return the same generic `INVALID_CREDENTIALS`; no account enumeration beyond existing behaviour. |
| 9 | Password hash disclosure | Admin responses never return `password_hash`; verified by test. |

## 4. Verdict

**Code-level: PASS with the auth_epoch fix applied** (this branch, commit
`fix(auth): bind managed Admin login session to current auth_epoch`).
**Gate 0 G0-3 / G0-11: still BLOCKED** — this review is not independent. PR #183 should
not be merged as-is for two reasons: it still carries the `auth_epoch` defect, and its
base is the 19-Dec authority whose product rules conflict with the owner's 2027-01-01
ruling (Top Up active, 12 symbols, `1 Koin = Rp 100`). Its Owner-only bootstrap change is
already integrated here in the ruling-consistent form.
