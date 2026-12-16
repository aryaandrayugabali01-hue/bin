# Run 213 — Member A/B ownership and ledger integration test audit

**Timestamp:** 2026-12-15T18:54:49+07:00  
**Main:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.  
**Test:** `tests/koin-engine-d1.integration.test.mjs`, blob `9ce5cd6f1fc64a9a30511a8c1b52f94b1a0be81f`.  
**Exact PR head test run:** Actions #1310, 360/360 PASS on isolated local D1.

## Verified QA isolation evidence

- Test provisions two synthetic Member accounts A/B on isolated local D1.
- A starts a round; B requests A's round ID and receives 404 `ROUND_NOT_FOUND` (test lines 189–191).
- A's available/reserved balances and `ROUND_RESERVED` ledger event are checked independently (193–196).
- Settlement is retried after a synthetic transient failure and invoked concurrently; only one caller settles the RUNNING round (198–205).
- A's account balance reconciles to its ledger aggregate; ledger update is rejected as IMMUTABLE (214–222).
- Per User policy for A is verified as PER_USER while B remains on GLOBAL (224–233).
- B receives its own provisioning, starts a separate round, loses under Global 0%, and its own available/reserved balance reconciles independently (240–261).
- Source `src/koin-engine.js` member handlers use authenticated `user.id` for account, round list, round detail, and ledger queries; round detail SQL filters by both round ID and `user_id`. Member request body `user_id` is not used for ownership.
- The route layer derives `user` from the server session cookie before calling `handleKoinRequest`.

## Remaining isolation scope

- This is synthetic local-D1 QA, not production account access. Production Koin account/round/ledger rows remain zero.
- API-level cross-user tests for ledger/account/statistics/notification/profile should be confirmed separately; source filtering is visible, but all those endpoints are not covered by this one test.
- Owner session access to Admin Koin endpoints is not defined in the final ZIP. Router selects `biner_admin_session` for `/api/admin/*`; Owner login sets `biner_owner_session`, while Koin Admin handler accepts role admin/owner. Mark Owner access scope **BELUM DIKETAHUI** rather than inferring intended access.

## Acceptance mismatch captured by the same test

- Existing test lines 210–213 asserts win profit 85–95% and total multiplier 1.85–1.95. This conflicts with the final ZIP requirement 89–95% and 1.89–1.95. The test passes because it encodes the existing wrong range; it must be updated only in the approved functional stage after Gate 0 GO.

## Conclusion

A/B round ownership and ledger reconciliation are evidenced by isolated local-D1 integration tests. Production isolation is not activated because there are no Koin accounts/rounds and no Owner readiness. Gate 0 remains NO-GO due policy/payout/market/security/release blockers.
