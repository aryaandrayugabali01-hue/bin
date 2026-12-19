# Run 190 — Owner session guard regression evidence

Captured: 2026-12-15T01:28:51+07:00.

## Production defect
Current main `src/index.js` at blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`, lines 81–93, queries an active session by token hash, expiry and user status only. It does not check that an Owner row matches `owner_guard.singleton_id=1`. This allows an Owner-role session to authenticate even when the singleton guard is absent or points to a different user. Live D1 currently has no Owner row and `owner_guard=0`, so the scenario is not exercised with a production account.

## Non-production regression patch
- Audit branch commit: `95825aac43c0382ca20b34e18101db2365fa393e`
- Changed files: `src/index.js`, `tests/gate0-api-contract.test.mjs`
- Code change: `currentUser()` adds `AND (u.role<>'owner' OR EXISTS (SELECT 1 FROM owner_guard g WHERE g.singleton_id=1 AND g.owner_user_id=u.id))`.
- Synthetic regression test creates an Owner session and asserts 401 for missing guard, 401 for mismatched guard, and 200 for matching guard. Member/Admin session resolution remains unchanged.
- Test execution status for this exact commit: PENDING; no Actions run/status was surfaced at capture time. Do not claim pass until CI reports completion.

## Separate bootstrap blocker
The current production `POST /api/owner/bootstrap` route still resolves `/api/owner/*` through `biner_owner_session`. An initial Member only has `biner_session`; therefore the initial bootstrap request cannot reach the handler. The current handler also does not issue a dedicated Owner session cookie after promotion. This was intentionally not changed in the minimal guard patch because a safe fix needs atomic owner promotion, session issuance, audit write and rollback semantics.

## PR #62 candidate review
PR #62 branch `fix/gate0-owner-guard-main-20261214` changes `src/index.js`, `tests/audit-context.test.mjs` and `tests/auth-runtime.test.mjs`. It includes Owner guard binding, bootstrap session issuance/recovery, singleton conflict checks, dual rate limiting, key-format checks, audit batch behavior and cross-origin mutation rejection. Its Actions run #967 is SUCCESS. The PR is still open/draft with no submitted review records. Tests use FakeD1; no real D1 local/QA integration proves batch atomicity, SQLite `changes()` behavior, key provisioning or restore. Candidate is not merged/deployed.

## Impact
Only the audit branch was changed. Production Worker, D1, secrets, public/auth pages, users, sessions, balances and ledgers were not changed. Gate 0 remains NO-GO.
