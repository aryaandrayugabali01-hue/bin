# Run 132 — Member profile and notification account isolation

**Timestamp:** 2026-12-13T06:38:05+07:00 (Asia/Jakarta)  
**Production main:** `431a01a8738d7545fa4ba40d4486e43927562db0`  
**Non-production PR:** #48, head `e5f8a73a251948c3a92c9ac3fc8678897fbfaec5`.

## Source ownership

- `src/index.js:581-588`: `PATCH /api/profile` updates `users WHERE id=?` with `user.id` from the server session. Body `user_id`/resource IDs are ignored.
- `src/index.js:602-625`: notification GET/POST queries and updates always include `user_id=?` bound to `user.id`; mark-one checks `id AND user_id`; mark-all updates only own rows.
- Existing `tests/notifications-runtime.test.mjs` has six runtime tests, including Member A cannot read/mark Member B's notification and mark-all does not affect B. These tests pass in the PR #48 full suite.
- PR #48 adds `tests/profile-ownership-runtime.test.mjs`: Member A profile update includes forged Member B `user_id`/id in the request body; only A is updated and audit actor/entity remain A. Admin role in a Member cookie receives 403; an Admin cookie alone receives 401.
- PR #48 also enforces `requireRole(user,['user'])` for Member-session API routes, except the explicit Member bootstrap POST. This prevents Admin/Owner roles from using a Member cookie for Member mutations.

## CI evidence

- PR #48 head `e5f8a73a251948c3a92c9ac3fc8678897fbfaec5`.
- Actions #665 validate step completed successfully: `npm run source:pack`, `npm install`, `npm run check`, `npm test`; 293 tests passed, 0 failed. Deploy job is skipped for pull_request.
- PR #48 remains non-production and unmerged.

## Coverage gaps

- Koin balance, round, history/log, ledger and statistics endpoints are not present in production main; D1 has no Koin tables. A/B isolation for those future endpoints is BELUM DIKETAHUI.
- Candidate PR #38 is not deployed and has no exact-head CI evidence; no A/B integration proof for its Koin resources is claimed here.
- No production account, balance, ledger, round, settlement or session was modified.
