# Gate 0 Evidence — Koin Member/Admin/Owner session routing

**Task:** `G0-KOIN-OWNER-SESSION-ROUTE-CONSISTENCY-122`  
**Captured:** 2026-12-13T04:08:00+07:00 (Asia/Jakarta)

## Current main

- Main `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae` routes `/api/admin/*` through `biner_admin_session`, `/api/owner/*` through `biner_owner_session`, and all other authenticated API paths through `biner_session` (lines 1092–1093).
- `GET /api/admin/login` explicitly requires role=admin; `GET /api/owner/login` explicitly requires role=owner. Member `/api/auth/me` resolves the default Member session.
- Current main does not import or call `handleKoinApi`; no Koin route is active in production.

## Candidate PR #38

- Candidate `src/index.js` blob `426fcfffd8d382f4147c24c72e5ac4e5ddcac00f` uses the same session selector, then calls `handleKoinApi(request,env,user)` after `requireUser` (lines 1093–1096).
- `/api/koin/*` requires active role=user; `/api/admin/koin/*` requires active role=admin. `assertAdmin` does not accept role=owner. There is no `/api/owner/koin/*` route. This matches the named Admin surface, but whether Owner should also have access is not specified in the active package and remains BELUM DIKETAHUI.
- Direct handler tests verify Member cannot access Admin routes and Admin cannot access Member routes, but no integration test exercises actual cookie selection through the Worker fetch handler for Koin routes.
- PR #40 candidate Owner bootstrap exception routes only the bootstrap POST through the Member cookie; dedicated Owner login remains on `biner_owner_session`. PR #40 is unmerged.

## Decision

Session namespaces and role checks are source-consistent for Member and Admin Koin endpoints. Owner access to Admin Winrate is not defined; cookie-level Koin integration tests are missing. **Session route source: PASS; end-to-end Koin cookie/role matrix: PARTIAL.** No production auth/session change was made.
