# Gate 0 Run 147 — API Session, Role and Account Isolation Map

**Timestamp:** 2026-12-13T06:30:32Z / 2026-12-13 13:30:32 WIB  
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Current main baseline:** `109877939349191b5951fd765bf57c581642762e`  
**Main source:** `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`  
**Main UI callsites:** `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`

## 1. Current main session and role enforcement

- `routeApi()` selects `biner_admin_session` for `/api/admin/*`, `biner_owner_session` for `/api/owner/*`, otherwise `biner_session` (`src/index.js:577`).
- `requireUser()` resolves the user from the session token hash and active user row (`src/index.js:82-98`).
- Admin/Owner route group applies `requireRole(user, ['admin'])` or `requireRole(user, ['owner'])` (`src/index.js:647-648`), with additional explicit guards on sensitive handlers.
- Current main does not apply a global `requireRole(user, ['user'])` to Member-scoped routes after `requireUser`. The candidate PR #51 adds this guard for all `biner_session` routes except the bootstrap handler.
- Current main Owner bootstrap is a proven deadlock: `/api/owner/bootstrap` falls under the Owner prefix and therefore selects `biner_owner_session` before the handler (`src/index.js:577-578`), while the first-time bootstrap caller has only `biner_session`. The handler also lacks attempt throttling and uses direct key equality (`src/index.js:633-645`).
- PR #51 candidate special-cases only `POST /api/owner/bootstrap` to use the Member session, restricts normal Member-session routes to role `user`, verifies the singleton owner guard, adds constant-time key comparison, atomic attempt admission, and same-Owner recovery. Candidate remains unmerged/undeployed.

## 2. Current API route inventory

### Public/authentication

- `GET /api/health`
- `GET /api/config`
- `GET /api/market` without legacy query parameters
- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/logout`
- `GET /api/auth/me`
- `GET /api/auth/google/start`
- `GET /api/auth/google/callback`
- `GET/POST /api/admin/login`, `POST /api/admin/logout`
- `GET/POST /api/owner/login`, `POST /api/owner/logout`

### Member/session-scoped

- `PATCH /api/profile`
- `POST /api/profile/password`
- `GET /api/notifications`
- `POST /api/notifications`
- `POST /api/owner/bootstrap` (current main session-selection deadlock; PR #51 candidate fixes).

### Admin

- `GET /api/admin/users`
- `POST /api/admin/users/:id/status`
- `GET /api/admin/invites`
- `POST /api/admin/invites` (returns 403 `INVITATION_WHITELIST_LOCKED`)
- `GET /api/admin/audit`

### Owner

- `GET/POST /api/owner/admins`
- `DELETE /api/owner/admins/:id`
- `GET/POST /api/owner/system`
- `GET /api/owner/audit`

### Retired API surface

Legacy wallet, transaction, deposit, withdrawal, exchange, trading, settlement, Dipay invoice/callback, MOU and old market query routes are intercepted before their handlers and return HTTP 410 `LEGACY_FEATURE_DISABLED`. Unknown API routes return 404. No active Koin balance, round, log, statistics, ledger, reservation, result/settlement or Admin Winrate endpoints exist on current main.

## 3. Account ownership and resource-ID tampering

- Profile update/password SQL uses the session-resolved `user.id`; the client-supplied `user_id` or `id` is ignored.
- Notifications list/unread queries use `user.id`; mark-all-read update uses `user.id`; individual notification lookup/update requires both notification ID and `user.id`.
- Admin user-status mutation validates the UUID, rejects self-targeting and non-`user` roles, then updates only the selected user row.
- Owner Admin deletion validates the target exists and has role `admin`, and preserves at least one active Admin.
- Admin audit is scoped to the current Admin actor and Admin actors; Owner audit is intentionally global and guarded by Owner role.
- No current balance/round/log/ledger/statistics API exists to test A/B ownership for those resources; acceptance is not applicable until those APIs are designed after Gate 0 GO.
- External consumers beyond the first-party browser UI and documented external provider calls are **BELUM DIKETAHUI**; no separate API consumer contract was found in the inspected repository.

## 4. A/B regression tests added to PR #51 candidate

- Existing `tests/profile-ownership-runtime.test.mjs` verifies Member A cannot update Member B profile by supplying B's IDs, Admin role cannot use a Member cookie, and an Admin cookie is not accepted as a Member session.
- New `tests/notifications-ownership-runtime.test.mjs` verifies Member A list isolation, Member A cannot mark Member B notification read by ID (404), and mark-all-read affects only A's rows.
- New Owner regression verifies a promoted Owner's retained Member cookie cannot call Member-scoped `GET /api/notifications`; only the dedicated Owner session or the narrowly scoped bootstrap-recovery route is accepted.
- Exact-head CI run #689 / `49077069082` for candidate `6368102e352ae2b95e9a205746b0de64e0cc1574` was in progress at evidence capture. Final outcome will be recorded after completion.

## Decision

- Admin/Owner role guards: source-level PASS for current Admin/Owner routes.
- Current main Owner bootstrap/session selection: NO-GO; candidate fix and regression tests are in PR #51.
- Member session role enforcement: missing in current main; candidate PR adds the guard.
- Profile A/B ownership: source-level and candidate runtime tests.
- Notifications A/B ownership: source-level and new candidate runtime tests.
- Balance/round/log/ledger/statistics ownership: no active APIs exist; BELUM DIKETAHUI for future implementation.
- External consumers: BELUM DIKETAHUI beyond inspected first-party UI and provider integrations.

Overall Gate 0 remains NO-GO. No production changes were made.


## Exact-head CI completion — 2026-12-13T06:32:07Z

- Candidate PR #51 head `6368102e352ae2b95e9a205746b0de64e0cc1574`.
- GitHub Actions run #689 / `49077069082`: validation job SUCCESS.
- `npm run check`: PASS.
- `npm test`: 305/305 PASS, 0 failures, 0 skipped.
- New tests PASS: Member A notification list isolation; Member A cannot mark Member B notification read; mark-all-read only changes A; promoted Owner cannot use retained Member session on Member-scoped API.
- Existing local-D1 Owner bootstrap recovery integration PASS with concurrent 24-request throttle assertions.
- Deploy existing BINER Worker job SKIPPED.
- Fresh Codex security review requested for exact head in PR comment `7667506004`; result pending.
