# Current-main Owner bootstrap route proof — Run 184

Captured: 2026-12-14T20:41:41.078+07:00 (Asia/Jakarta)

## Exact current-main source

- Repository: `aryaandrayugabali01-hue/bin`
- Main commit: `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`
- `src/index.js` blob: `7223896e43dfb229afc0d0d1e7d84a41874dbd18` (761 lines).

## Reproduced route/session defect

1. `currentUser()` at `src/index.js:81` validates token hash, session expiry and active user, but does not require an Owner's ID to match `owner_guard(singleton_id=1)`.
2. `routeApi()` selects `biner_owner_session` for every path beginning `/api/owner/` at line 577. This includes `POST /api/owner/bootstrap`.
3. The bootstrap handler begins at line 633. It rejects `user.role === 'owner'`, so the route requires an Owner cookie and then rejects the Owner account; a normal Member cookie is never selected. The first-time bootstrap flow is therefore unreachable through its intended Member session.
4. The same handler compares the supplied bootstrap key with ordinary string inequality, has no rate-limit admission, inserts `owner_guard`, then updates the user role and writes audit data as separate statements rather than one atomic batch. It does not issue a new Owner session in this handler.
5. The route does not check `changes()` on the role update before recording success. These are source facts; no production request was made.

## Candidate correction on PR #62

Candidate source commit `596ee61649ed437b9a405bf49b196140d91fde9f` changes the session selection so only `POST /api/owner/bootstrap` uses `biner_session`; all other Owner routes continue to use `biner_owner_session`. It adds an Owner-guard check to `currentUser()`, validates Member/guarded Owner recovery, constant-time key comparison, atomic dual-scope IP+Member throttling, and batches guard/promotion/session/audit operations with `changes()=1` gates.

Exact candidate head: `40bc7149fd54b194cb7d73aced6553d337744bf5`; PR #62 remains draft/open/unmerged. Actions #923 / `49297603440` passed source pack, `npm run check`, and `npm test` 299/299; deployment was skipped. Independent review count remains zero.

## Boundary

No production code, Worker, D1, session, secret, user, balance, ledger, round, settlement, public page or auth page changed. No production SQL was dispatched; `rows_written=0`; `changed_db=false`. The current-main defect remains present until an approved candidate is reviewed and released. Gate 0 remains NO-GO.
