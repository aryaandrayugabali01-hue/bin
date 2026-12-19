# Run 190 — Owner guard schema and SQL predicate probe

Captured: 2026-12-15T01:43+07:00 (Asia/Jakarta).

## Live production schema
SELECT `name, sql FROM sqlite_master WHERE type='table' AND name IN ('owner_guard','users','sessions','auth_attempts')` returned:
- `owner_guard`: `singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1)`; `owner_user_id TEXT NOT NULL REFERENCES users(id)`; `created_at TEXT NOT NULL`.
- `sessions`: `token_hash TEXT PRIMARY KEY`, `user_id TEXT NOT NULL REFERENCES users(id)`, `expires_at TEXT NOT NULL`.
- `users.role`: CHECK-constrained to `user|admin|owner`.
- `auth_attempts`: keyed rate-limit table with `attempts`, `window_started_at`, `blocked_until`.

## Predicate probe
Read-only SELECT evaluated the same predicate used by audit commit `95825aac43c0382ca20b34e18101db2365fa393e`:
- Member role without an Owner guard: `member_session_allowed=1`.
- Owner role without a matching singleton guard: `owner_session_without_guard_allowed=0`.
- D1 metadata: `rows_written=0`, `changes=0`, `changed_db=false`, `size_after=319488`.

## Conclusion
The minimal audit patch uses actual production column names and its SQL predicate behaves as intended. This is schema/syntax evidence only; no live Owner session exists to test. Exact-commit CI and full Member-to-Owner bootstrap/session issuance remain open. Production was not modified.
