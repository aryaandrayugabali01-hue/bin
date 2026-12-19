# Admin wallet target-role and trade alias local-D1 integration — Gate 0

**Tasks:** G0-ADMIN-WALLET-ADJUSTMENT-TARGET-ROLE-082; G0-API-TRADE-ALIAS-LOCAL-D1-TEST-083
**Captured:** 2026-12-13T00:05:27+07:00 (Asia/Jakarta)
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
**Main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
**Audit branch before this update:** `audit/gate0-v11` at `962c4ef97ec6cec3575132a3338d9d0844dc1315`
**Candidate:** PR [#40](https://github.com/aryaandrayugabali01-hue/bin/pull/40), branch `fix/gate0-owner-bootstrap-session-main-current`, head `49b28aa4aae512a1b1d73d82f4f5f3ddcdbc47a1` (OPEN, DRAFT, UNMERGED).

## 1. Real local-D1 Admin target-role and race regression

Candidate test: `tests/owner-bootstrap-local-d1.integration.test.mjs`, test name `Owner bootstrap, Admin wallet target-role guard and trade alias method fallback work against local D1`.

CI #584, run `49001290445`, head `2a60b57bbeb06c284fa1d0aa425f38da725a72a3`: validation SUCCESS; production deploy SKIPPED.
CI #585, run `49001430921`, head `49b28aa4aae512a1b1d73d82f4f5f3ddcdbc47a1`: validation SUCCESS; production deploy SKIPPED.

Both runs passed `npm run check` and `npm test` with **419/419 tests, 0 failed, 0 skipped**. The local D1 export was restored into isolated SQLite with 19 tables, 22 migrations and 0 foreign-key violations. Integration subtest #172 passed.

### Target-role rejection

- A synthetic Admin actor sends `POST /api/admin/wallet/adjust` against a synthetic Admin target and the bootstrapped Owner target.
- Both return HTTP 403 / `WALLET_TARGET_ROLE_FORBIDDEN`.
- The test snapshots owner/Admin/member wallet balances, ledger count, idempotency count and Admin wallet-adjust audit count before and after; all remain identical.

### Role-change race

- A temporary local SQLite `AFTER INSERT ON idempotency_requests` trigger changes a synthetic Member target to role `owner` after the route's initial eligibility lookup and before the D1 batch.
- The candidate batch's in-statement `EXISTS(users.role='user')` predicate rejects the wallet update; the API returns HTTP 409.
- The target's synthetic role change is visible, but wallet balance remains unchanged; no ledger row, retained idempotency row or wallet-adjust audit event is created.
- The temporary trigger and all synthetic accounts, sessions, wallets, ledger/idempotency/audit rows and Owner guard are removed in test cleanup.

## 2. Trade-open alias method regression

- With a valid synthetic Member session, `GET /api/trade/open` is normalized to `/api/trading/open`, but the canonical open handler is POST-only.
- The local Worker returns HTTP 404 / `NOT_FOUND` and the test confirms no position, wallet, ledger or idempotency state changed.
- This closes the direct alias runtime-test gap for the non-POST method. The legacy POST trade-open route remains separately guarded only by the unmerged PR #41 Member non-cash boundary candidate.

## 3. Combined local-D1 Owner bootstrap coverage

The same test continues to prove: missing `BINER_BOOTSTRAP_KEY` returns 403 with zero state changes; an injected audit insert failure returns 500 and rolls back the batch; a successful retry creates the Owner guard/audit and a distinct Owner session; the Owner cookie can read Owner API while the Member cookie receives 401.

## 4. Decision

**Tasks 082 and 083 PASS for candidate local-D1 behavior.** These are candidate-only tests on PR #40. PR #40 remains draft/open/unmerged; production deployment was skipped.

Production main, public/auth pages, Worker, D1, balances, ledger, rounds, settlements, users, roles, sessions, secrets and deployment were not changed. Production D1 remains SELECT-only; `rows_written=0`; `changed_db=false`.

Production Owner readiness remains NO-GO: active Worker has no Owner bootstrap/credential binding and production D1 still has owner_guard=0 and active Owner=0. The test does not provision an Owner.

**Next exact task:** `G0-MEMBER-NONCASH-LOCAL-D1-084` — add a real Wrangler local-D1 integration for PR #41's Member-only legacy money/asset guard, proving every blocked Member route returns 410 before any wallet, ledger, deposit, withdrawal, position, idempotency or audit mutation.