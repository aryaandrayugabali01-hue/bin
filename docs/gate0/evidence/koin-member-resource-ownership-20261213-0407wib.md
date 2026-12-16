# Gate 0 Evidence — Member resource ownership and A/B isolation

**Task:** `G0-KOIN-MEMBER-RESOURCE-OWNERSHIP-121`  
**Captured:** 2026-12-13T04:07:00+07:00 (Asia/Jakarta)

## Candidate Koin API ownership

- PR #38 candidate `src/koin-engine.js` blob `c559b64e7d1b9c6fa64e3b32c954b3b83742d6aa`.
- `memberSummary` line 223 reads `coin_accounts WHERE user_id=user.id`.
- `memberHistory` line 242 reads `coin_ledger WHERE user_id=user.id`.
- `listMemberRounds` line 761 reads `coin_rounds WHERE user_id=user.id`.
- `getMemberRound` line 772 reads `coin_rounds WHERE id=? AND user_id=?`; foreign round IDs return 404 `ROUND_NOT_FOUND`.
- `createRound` line 375 derives the account and all ledger/round writes from the authenticated `user.id`; request body has no owner override.
- `handleKoinApi` line 918 requires active Member role for `/api/koin/*` and active Admin role for `/api/admin/koin/*`. Current Worker passes the server-session user into the handler (`src/index.js` main line 1096).
- `settleDueRounds` is called with `user.id` for Member list/detail reads, but remains fail-closed. When enabled, its user-scoped query filters `user_id=?`.

## Existing candidate tests

- `tests/koin-engine.test.mjs` tests Member summary binding to authenticated Member A and verifies integer minor units.
- Round list test asserts the SQL filters `user_id=?` and binds Member A; it does not include Member B rows or attempt foreign round-ID access.
- No Member Koin history A/B test and no explicit round-detail tampering A/B test were found.
- No Koin stats endpoint exists; stats screen remains unimplemented/static.
- Current-main profile PATCH uses `user.id` (main `src/index.js` lines 1111–1117). PR #41 adds an A/B profile PATCH test and passes Actions #602, 353/353.
- Current-main notification GET/read paths bind to session user. PR #41 tests 110–201 cover own-only list, one-record read, all-own read, foreign `user_id` ignored, profile identity and PATCH actor binding; exact PR #41 CI #602 passed 353/353.

## Decision

Source filters are consistently session-owned for balance, history and round list/detail. Profile/notification A/B candidate tests pass. Koin history and round-detail cross-account tests are missing; stats API is absent. PR #38 remains draft/fail-closed and PR #41 remains unmerged. **Member resource isolation: SOURCE PASS / Koin A/B integration coverage PARTIAL.** No production data or routes changed.
