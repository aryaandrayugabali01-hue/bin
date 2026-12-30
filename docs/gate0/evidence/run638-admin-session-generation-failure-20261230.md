# Run 638F — restored-D1 Admin provisioning actor mismatch

Timestamp: 2026-12-30T21:43:57+07:00 Asia/Jakarta

- Restore workflow: `52770145000`, candidate head `ed1947e77eb755cfce9fe84cee6e1303470023dd`.
- Test: `tests/admin-assignment-restored-d1-http.integration.test.mjs:425`.
- Actual HTTP response: 401 with error code `SESSION_GENERATION_CHANGED`; expected 201.
- Source path: `src/koin-engine.js` `adminHandler()` builds `currentPrivilegedActorPredicate('actor')` and inserts the Koin admin operation with a SELECT from `users actor` requiring matching actor id, role, ACTIVE status and auth_epoch. A zero-row insert returns `stalePrivilegedSessionReply()`, whose code is `SESSION_GENERATION_CHANGED`.
- Root cause field (id/role/status/session auth_epoch): BELUM DIKETAHUI.
- QA diagnostic commit: `f08ed88967c59ab9a4c69878c686cb89cbe28400`, adding a SELECT-only log of actor role/status/session epoch and match booleans immediately before the guarded insert. No PII or secrets are logged.
- New exact-head restore run `52772336742` and Owner/Admin/Global-50 run `52772336859` were in progress at the last check.
- Production Worker/D1, public/auth pages, balances, ledger, rounds, settlements and users unchanged.
