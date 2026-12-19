# Run 344 — Owner session-generation race reproduction and fix candidate

- Timestamp: 2026-12-19T23:48:32.077+07:00 (Asia/Jakarta).
- PR #133 regression-test-only commit: `bc0680487064727aafc1c7a4f8c2e42859c9127e`.
- CI run #2167 / `50512555646` reproduced stale Owner Admin freeze: the Owner session was revoked after `currentUser()` resolved, but the route still returned HTTP 200 and froze the Admin; test expected 401. This confirms the missing atomic Owner actor fence.
- The same run's Member bootstrap and Owner recovery tests returned `BOOTSTRAP_KEY_CONFIGURATION_INVALID` because the synthetic test key fixture was rejected; the fixture was corrected to use `randomBytes(32).toString('hex')`.
- Fix candidate commit: `0124fb50fcfda9bad6eebcf46a36495808dd308a`; current PR head after fixture correction: `c223ab0a033a82e5589ff2103ddaaa64d251c629`.
- Changed files: `src/index.js` (Owner actor predicate, atomic Admin create/freeze/reactivate/disable/system writes, bootstrap/recovery session-epoch checks), `tests/owner-admin-management.test.mjs` (static coverage for all Owner writes), `tests/owner-session-generation-race.test.mjs` (three synthetic D1 race tests and DB cleanup).
- Current-head CI run #2169 / `50513163390` is PENDING; no pass claim. Exact-head Codex review request comment `7870862946` is pending.
- No merge, production deployment, production D1 migration or data mutation occurred.
