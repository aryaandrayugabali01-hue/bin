# Run 344 — PR #133 exact-head Codex security finding

- Timestamp: 2026-12-19T23:45:40.545+07:00 (Asia/Jakarta).
- PR #133 head reviewed: `6eb291df2c67f8d79d59b7b5d2059bd1f7144a85`.
- Codex review receipt: comment `6424915974`; P2 finding: comment `4988842070`.
- Finding: Member Owner bootstrap promotion was not bound to the authenticated session's captured `auth_epoch`. If the session is revoked after `currentUser()` resolves but before the D1 batch, the stale request can still promote the account and issue a new Owner session using the incremented epoch.
- The finding explicitly requires the owner_guard claim and role promotion to be bound to `user.sessionAuthEpoch`, and a failed epoch check to leave no guard, session or audit rows.
- Regression test-only commit added to PR #133: `bc0680487064727aafc1c7a4f8c2e42859c9127e`, file `tests/owner-session-generation-race.test.mjs`. It covers stale Owner Admin freeze, stale Member bootstrap and stale Owner session recovery. CI run `50512555646` / #2167 is still in progress at this checkpoint; no test conclusion is claimed.
- Manual source audit also found Owner Admin create/status/delete and `/api/owner/system` POST writes rely on preflight `requireRole` without an atomic captured-epoch Owner predicate. These are included in the planned minimal fix and static regression checks.
- PR #133 remains open/unmerged; no production deployment or D1 mutation occurred.
