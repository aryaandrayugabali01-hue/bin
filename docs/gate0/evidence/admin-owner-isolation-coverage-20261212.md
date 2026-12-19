# Admin/Owner Isolation Test Coverage Review — Gate 0

**Task ID:** G0-AUTH-ISOLATION-028  
**Inspection time:** 2026-12-12T13:36:00+07:00 (Asia/Jakarta)  
**Candidate PR:** #40, branch fix/gate0-owner-bootstrap-session-main-current  
**Candidate commit:** daddc68a97825d872f3eed6a74a0cb451fd888f6  
**Current main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Candidate CI:** run #534 / 48879634418, SUCCESS, 396/396 tests; production deploy job skipped.  
**Evidence type:** test-source inspection and CI result read; no local rerun or production mutation.

## 1. Existing candidate test files and proven scope

| Test file | Test cases found | Coverage actually asserted | Boundary |
|---|---:|---|---|
| tests/gate0-account-ownership.test.mjs | 5 | A/B sessions receive only their own wallet rows, transaction/ledger history, position history; profile ignores client-supplied foreign userId; foreign MOU ID rejected | Synthetic Worker + fake D1. Does not cover Koin or live production sessions. |
| tests/gate0-member-owner-isolation.test.mjs | 4 | A/B Member wallet, notification, MOU, position and auth-profile ownership; foreign notification/MOU resource IDs rejected; profile owner is session-derived; foreign user_id query ignored | Synthetic Worker + fake D1. No Koin routes, statistics or round ownership. |
| tests/gate0-extended-ownership.test.mjs | 2 | A/B deposit, withdrawal, exchange, ledger and position history; wrong-role sessions receive 403 on a broad Admin/Owner route matrix | Synthetic Worker + fake D1. Wrong-role route checks are not equivalent to authorized-role cross-target ID tampering. |
| tests/gate0-admin-wallet-target-role.test.mjs | 3 | Admin cannot adjust Admin/Owner wallet; Member target succeeds with exactly one ledger/idempotency/audit row; target role race is rechecked inside atomic UPDATE | Candidate Worker + isolated SQLite DatabaseSync. Strong candidate regression for this one target mutation. |
| tests/owner-bootstrap-runtime.test.mjs | 7 | Member-cookie bootstrap, separate Owner session, one-time guard, interrupted-guard recovery, rollback when audit/session batch fails, invalid key, wrong cookie, Admin-role rejection, dedicated Owner login mode | Candidate Worker + synthetic D1 adapter. Does not prove production credential authority or deployment. |
| tests/gate0-api-cors-preflight.test.mjs | 1 | CI-only read-only OPTIONS probe confirms no Access-Control-Allow-Origin is advertised | Production GET/OPTIONS probe only; it does not test authenticated data routes or establish edge-rule ownership. |

## 2. Admin/Owner namespace matrix in synthetic tests

The extended test attempts the following current-main route families using valid sessions belonging to the wrong role and expects HTTP 403:

- Admin: overview, trades, wallet adjustment, users, MOU list, accounts, user status, deposits, deposit proof/review, withdrawals, withdrawal proof upload/read/review, positions, trade settlement, MOU detail/acknowledgement, invites, audit.
- Owner: wallets, activity, admins list/create/delete, system read/pause, audit, deposit proof, withdrawal proof.

This proves the central role namespace gate for the enumerated wrong-role requests in the candidate test fixture. It does not prove the complete business behavior of every route using the correct role, and it does not test all target-ID ownership rules for Admin/Owner records.

## 3. Coverage gaps that remain

1. **Admin/Owner target-resource tampering:** no complete authorized-Admin/Owner A/B matrix proves that a valid privileged session cannot alter or disclose every foreign target class. Current tests cover wrong-role namespace access and the specific Admin wallet target role correction; they do not exhaustively exercise target IDs for deposit, withdrawal, trade, MOU, proof, Admin account, system or audit resources.
2. **Admin list data minimization:** no test proves whether /api/admin/users and /api/admin/accounts should include Owner control-account rows or bank/account fields. Source currently lacks a role=user filter; intended policy remains BELUM DIKETAHUI.
3. **Owner identity and bootstrap authority:** candidate runtime tests use an injected synthetic bootstrap key. Production Worker has no Owner credential/bootstrap binding names, D1 owner_guard is empty, and no active Owner exists in the read-only aggregate. An authorized Owner identity and secret issuer remain BELUM DIKETAHUI.
4. **Koin A/B isolation:** cannot be tested because current production main and D1 have no Koin balance, round, history, statistics, notification, policy or Admin Winrate routes/tables.
5. **Live production session behavior:** no production Admin/Owner authenticated requests were made. The only candidate production probe is the read-only CORS OPTIONS check.
6. **Full dynamic endpoint success/failure coverage:** synthetic route-namespace tests mostly assert 403 for wrong roles; they do not cover all response schemas, state transitions, rate limits, idempotency replay, concurrency and rollback paths for every Admin/Owner handler.

## 4. Decision

- Candidate synthetic Member A/B ownership coverage: PASS for the listed legacy resources.
- Candidate wrong-role Admin/Owner namespace coverage: PASS for the listed test cases.
- Candidate Owner bootstrap and Admin wallet target-role regressions: PASS in PR #40 candidate CI only.
- Complete privileged target-ID isolation: PARTIAL.
- Production Owner readiness: NO-GO.
- Koin account isolation: BELUM DAPAT DIUJI.
- Overall Gate 0 auth/ownership: NO-GO.

PR #40 remains OPEN/DRAFT and unmerged. No source, tests, production Worker, D1 schema/data, account, role, session or secret was changed by this review.