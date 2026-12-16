# Gate 0 Evidence — A/B Profile PATCH ownership

**Task:** `G0-AUTH-AB-RESOURCE-TAMPERING-107`  
**Captured:** 2026-12-13T03:53:56+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive check:** `unzip -t` passed; no CRC errors.

## Current-main source evidence

- Repository: `aryaandrayugabali01-hue/bin`; main HEAD `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- `src/index.js` blob: `3404333204784e93bfa5aaba4bcc00dd12041dae`.
- `currentUser()` resolves the cookie token hash through `sessions.user_id` and returns the server-side user row; `requireUser()` returns that user object (source lines 239–260).
- `GET /api/auth/me` resolves the same session identity (line 1063).
- `PATCH /api/profile` reads only `body.name`, then updates `users.id = user.id` and writes the audit event with the same session user (lines 1111–1117). No body/query `user_id` is used as the target.
- `GET/POST /api/notifications` binds reads and updates to `user.id` (lines 1257–1272).

## Candidate regression

- PR #41 branch: `fix/gate0-member-noncash-boundary`.
- Prior candidate head `ad652a595a40f22074b4b641244328944afa1184`: Actions run #601 / `49024600145` completed successfully; validation job passed, production deployment job skipped. Job log reports **352/352** tests passed, zero failed/skipped.
- Added test in `tests/notifications-runtime.test.mjs`; commit `8556284e2aee6dab343f7d1ea2d26c6b32490ec2`.
- New synthetic A/B test sends `PATCH /api/profile?user_id=another-user` with both `user_id` and `userId` set to the foreign account. It asserts Member A is updated, Member B remains unchanged, and both audit actor and entity target remain Member A.
- Isolated `node --check` of the added test body passed.
- **Exact new commit CI: PENDING.** GitHub Actions returned no workflow run and no status for `8556284e2aee6dab343f7d1ea2d26c6b32490ec2`. The successful #601 run predates this added test and is not evidence for it. Full repository tests were not run locally because the execution container cannot resolve `github.com`.

## Production read-only evidence

- Worker `biner`: deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% traffic.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 inventory: 19 application/migration tables plus internal `_cf_KV`; 22 applied migration rows. No Koin tables found.
- Read-only counts: users 4, sessions 3, owner_guard 0, auth_attempts 0, trade_open_rate_limits 0.
- Query metadata: `rows_written=0`; `changed_db=false`.

## Decision and impact

The legacy profile PATCH target is source-proven session-owned and now has an additional candidate A/B regression, but that new test is not CI-validated yet. Broader Admin-target and Koin-resource ownership remain open. **Gate 0 remains NO-GO.**

No public/auth page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, role, session, secret, or deployment was changed.
