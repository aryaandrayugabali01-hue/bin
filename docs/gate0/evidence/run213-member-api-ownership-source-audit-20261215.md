# Run 213 — Member API ownership source audit

**Timestamp:** 2026-12-15T18:55:45+07:00  
**Main:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.  
**Sources:** `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`; `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`.

## Server-session ownership

- `src/index.js` calls `requireUser(request, env, sessionName)` before `handleKoinRequest`. Member paths use `biner_session`; Admin paths use `biner_admin_session`; Owner paths use `biner_owner_session`.
- `handleKoinRequest` allows Member Koin routes only for role `user`; Admin Koin routes only for role `admin` or `owner`.
- Member handlers derive account/round/ledger scope from the authenticated `user.id`; they do not use client-provided `user_id`.
- `GET /api/koin/rounds/:id` SQL filters both `id=?` and `user_id=?`.
- `GET /api/notifications` filters by `user.id`; POST read/mark-read queries filter by both notification ID and `user.id`.
- `PATCH /api/profile` and `POST /api/profile/password` update only `user.id`.
- Statistics are returned through the per-user `/api/koin/account` aggregation and per-user round list; no separate Koin stats endpoint is present.

## Test coverage

- Local-D1 integration test verifies Member B cannot read Member A's round (404), A/B balances and ledger aggregates reconcile independently, and Per User policy for A does not alter B's Global policy.
- Exact PR #102 Actions #1310 passed 360/360 tests.
- No dedicated A/B API tampering test was found for notification IDs or profile endpoints. Source-level ownership filters are present; dynamic cross-account tests for those resources remain **BELUM DIKETAHUI**.

## Owner/Admin route-scope uncertainty

- `/api/admin/*` always selects `biner_admin_session`; Owner login sets `biner_owner_session`.
- `handleKoinRequest` permits role `owner` for `/api/admin/koin/*`, but an Owner cookie cannot satisfy the Admin session lookup on that path. No `/api/owner/koin/*` route exists in the inspected source.
- Final ZIP does not define whether Owner must access Admin Winrate Control. Mark **BELUM DIKETAHUI**; do not infer access policy.

## Conclusion

Member session-derived ownership is source-verified for Koin account/round/ledger, notifications and profile. A/B round and ledger tests pass on isolated local D1. Dynamic notification/profile cross-account tests and Owner-to-Admin-Koin access semantics remain open. No production data or code was changed.
