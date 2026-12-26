# Run 528 — API/Auth/Owner Enforcement Inventory

**Timestamp:** 2026-12-26T10:02:57.773Z (Asia/Jakarta 2026-12-26 17:02:57)  
**Authority ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Mode:** source/deployment inspection + production D1 SELECT-only; no production writes.

## 1. Baseline identity

- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`; head at run start `c271cc18cc8e3fb99d07d71f950286a6f0b06552`; test correction commit `7f725d24e1f6fd37752c989cc8ee643a2a1dd5f0`.
- Current-main source blobs: `src/index.js` `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- Deployed-v89 source reference: commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; blobs `src/index.js` `10ba2752bc426e1678fba64361c849df13e9471e`, `src/koin-engine.js` `4affc928b4700af7db2c58a5f0486c3e5c7fb45f`.
- Cloudflare Worker architecture read at `2026-12-26T09:56:10.505Z`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Production D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 2. Current-main API route inventory

- Public: GET `/api/health`, `/api/config`, `/api/market`.
- OAuth/auth: GET `/api/auth/google/start`, `/api/auth/google/callback`; POST `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`; GET `/api/auth/me`.
- Control sessions: GET/POST `/api/admin/login`; POST `/api/admin/logout`; GET/POST `/api/owner/login`; POST `/api/owner/logout`; POST `/api/owner/bootstrap`.
- Member account: PATCH `/api/profile`; POST `/api/profile/password`; GET/POST `/api/notifications`.
- Member Koin: GET `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds`, `/api/koin/rounds/{uuid}`, `/api/koin/ledger`; POST `/api/koin/rounds`.
- Admin Koin: GET `/api/admin/koin/overview`, `/api/admin/koin/policies`, `/api/admin/koin/accounts/{uuid}`, `/api/admin/koin/audit`; POST `/api/admin/koin/policies/global`, `/api/admin/koin/policies/per-user`, `/api/admin/koin/pause`, `/api/admin/koin/accounts/{uuid}/provision`; GET `/api/admin/koin/batches` returns 410 in current main.
- General Admin: GET `/api/admin/users`, `/api/admin/invites`, `/api/admin/audit`; POST `/api/admin/users/{uuid}/status`, `/api/admin/invites` (locked/403).
- Owner: GET/POST `/api/owner/admins`; DELETE `/api/owner/admins/{uuid}`; GET/POST `/api/owner/system`; GET `/api/owner/audit`.
- Central legacy retirement guard returns 410 for wallet/transactions/deposit/withdrawal/exchange/trading, old Admin/Owner finance, Dipay callback/invoice/status, MOU signing/admin endpoints and `/api/market?rates=...` or `?symbol=...`. `/api/trade/open` normalizes to the retired `/api/trading/open` path.

## 3. Auth, ownership and reliability findings

- Current-main `currentUser()` resolves `user.id` from the hashed server session cookie, checks expiry and ACTIVE status, and for Owner checks the singleton `owner_guard`. It does not compare `auth_epoch`; neither current-main `src/index.js` nor `src/koin-engine.js` contains `auth_epoch` or `admin_user_assignments` references.
- Member Koin account/policy/round/detail/ledger reads and round creation use the server-resolved `user.id`, not a client owner ID.
- Current-main Admin Koin overview, account detail, provisioning and PER_USER policy are not assignment-scoped; general Admin user listing is global. Current-main Koin Admin router also permits Owner. This is a critical source-level isolation gap.
- Deployed-v89 `currentUser()` does not apply the current-main Owner singleton guard predicate or an auth-generation check. Its Owner bootstrap path uses the Owner-cookie namespace, bootstrap-key equality and separate guard/role writes; it lacks current-main format/constant-time/atomic-batch protections.
- Mutating requests reject mismatched Origin or `Sec-Fetch-Site: cross-site` with 403 `CROSS_ORIGIN_FORBIDDEN`. Shared headers include nosniff, Referrer-Policy, X-Frame-Options and Permissions-Policy. No explicit Access-Control-Allow-Origin allowlist or OPTIONS handler was found.
- Registration/login/control login and Owner bootstrap use dual rate-limit state. No dedicated Koin endpoint rate limiter was found. Round, policy, pause and provisioning mutations require Idempotency-Key. Full endpoint response/error schemas and retry policy remain BELUM DIKETAHUI.
- Member GET account/round/detail/ledger and Admin GET overview invoke `settleDueRounds()`; these GETs can trigger settlement/reconciliation writes.
- Cloudflare architecture discovery found no named incoming/outgoing service binding; external HTTP consumers remain BELUM DIKETAHUI.

## 4. Fresh production D1 SELECT evidence

- Applied migration head: 0028 `0028_winrate_multiplier_contract.sql`.
- Aggregate roles: 1 ACTIVE Admin, 11 ACTIVE Members, 0 ACTIVE Owner; `owner_guard` has 0 rows.
- `admin_user_assignments` is absent; `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Koin accounts, ledger, rounds, policy versions and policy audit each contain 0 rows.
- Live stake-bound trigger still allows up to 10,000,000 cents (100,000.00 Koin). Batch-related triggers include only `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards are absent.
- The probability-only round trigger is present, but it does not complete physical/behavioral retirement of the batch table.
- Every D1 Studio statement was SELECT-only and returned `rowsWritten=0`. No DDL/DML/migration or production mutation occurred.

## 5. Candidate and CI status

- PR #170 remains Draft/open/unmerged with 0 formal reviews and 0 inline review threads. Candidate source includes auth_epoch, guarded Owner identity, Owner Koin denial and Admin assignment predicates. Recorded candidate CI #3471 (484 passed, 0 failed, 1 skipped) and restored-production-snapshot QA #518 (485 passed, 0 failed) are not production acceptance or independent security approval.
- Audit-head CI #3624 passed 435/435 at prior head `7d4a5f9ef80d05770e0e737bfbb0cbe2f76d8b60`.
- CI on `c271cc18...` failed one stale route-count assertion (expected 18, observed 21). Test-only fix committed as `7f725d24e1f6fd37752c989cc8ee643a2a1dd5f0`: expected count 21 plus explicit checks for both query-auth states and the retired MOU sentinel. Replacement CI run `51931575616` was in progress at capture; no PASS is claimed until it completes.

## 6. Decision and production boundary

API inventory **PARTIAL**; Auth/account isolation **NO-GO**; production parity **NO-GO**. Exact request/response contracts, all external consumers, Owner live bootstrap, Admin assignment enforcement and independent security approval remain unproven.

Public/auth source NO CHANGE; production Worker NO CHANGE; production D1 NO CHANGE; balances, ledger, rounds, settlements and users NO CHANGE; secrets, bindings, domain and traffic NO CHANGE. Only audit-branch test/documentation files were changed.
