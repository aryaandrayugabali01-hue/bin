# API Local-D1 Contract Regression — Run 97

- **Task:** G0-API-LOCAL-D1-CONTRACT-REGRESSION-097
- **Timestamp:** 2026-12-13T02:22:09+07:00 (Asia/Jakarta)
- **Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- **SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match; `unzip -t` PASS.
- **Current main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
- **Audit branch before this report:** `audit/gate0-v11` at `c384970462b0771bbd7f08ddfa4049b36f29c791`
- **Worker:** `biner`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, traffic 100%.
- **D1:** binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- **Read-only schema refresh:** `sqlite_master` lists 18 application tables plus `d1_migrations`; no Koin/round/policy/batch tables. The query returned 35 table/trigger DDL rows, metadata `rows_read=117`, `rows_written=0`. No DDL/DML executed.

## Regression evidence

### 1. Unsupported methods and OPTIONS

- Existing PR #40 local-D1 integration proves `GET /api/trade/open` normalizes to the POST-only canonical handler and returns `404 NOT_FOUND`; before/after counts for positions, wallets, ledger and idempotency are identical. CI #585 validation passed (419/419).
- Existing production preflight probe `tests/gate0-api-cors-preflight.test.mjs` sends `OPTIONS /api/health` and confirms no `Access-Control-Allow-Origin`; it does not assert the response status.
- **New candidate-only test added:** commit `2d6ce1bf1d3eccbbca9db1f66fb5ae56800dbdab`, file `tests/owner-bootstrap-local-d1.integration.test.mjs`. It exercises local Wrangler/D1:
  - unauthenticated `OPTIONS /api/health` → expected `401`, with no CORS allow-origin/methods/headers;
  - authenticated Member `OPTIONS /api/wallet`, `POST /api/health`, `DELETE /api/wallet`, and `PUT /api/profile` → expected `404 NOT_FOUND`;
  - compares wallet totals/counts, ledger, positions, idempotency, audit and profile before/after.
- **CI status for commit 2d6ce1:** no workflow run was returned at evidence capture. The prior CI #585 run is on parent commit `49b28aa4aae512a1b1d73d82f4f5f3ddcdbc47a1`; therefore the newly added OPTIONS/method matrix is **PENDING CI**, not PASS.
- Finding: there is no explicit OPTIONS handler or CORS allow policy on current main. The test records the fail-closed same-origin behavior; it does not implement CORS/CSRF protection.

### 2. Member/Admin/Owner cookie separation

Candidate PR #40 tests in `tests/gate0-user-session-role-guard.test.mjs`:
- Admin/Owner token copied into `biner_session` is rejected with `403 FORBIDDEN` before wallet reads/writes.
- `biner_admin_session` or `biner_owner_session` alone does not authenticate Member APIs (`401`).
- A valid Member session remains authorized and reads only its own wallet.
- CI #585 / run `49001430921`: `npm run check` PASS; `npm test` 419/419 PASS; local-D1 migration/export/restore PASS; deploy job SKIPPED.
- Candidate remains PR #40 OPEN/DRAFT/UNMERGED; production main is not protected by this candidate yet.

### 3. Foreign resource IDs and A/B isolation

Candidate PR #40 tests:
- `tests/gate0-account-ownership.test.mjs`: session-derived wallet, ledger/transaction, position and profile ownership; client-supplied foreign `userId` is ignored; foreign MOU ID returns `404 MOU_NOT_FOUND`.
- `tests/gate0-member-owner-isolation.test.mjs`: A/B wallet, notification, MOU, position and profile isolation; Member A cannot mark Member B notification or sign Member B MOU; both foreign IDs return 404 with zero writes.
- `tests/gate0-extended-ownership.test.mjs`: wrong-role Admin/Owner namespace access returns 403.
- CI #585 passed 419/419. These are candidate tests; merge/release is still pending.

### 4. Admin target-role filtering

Candidate PR #40 local-D1 test `tests/owner-bootstrap-local-d1.integration.test.mjs`:
- Admin wallet adjustment against Admin and Owner targets returns `403 WALLET_TARGET_ROLE_FORBIDDEN`.
- Wallet values, ledger, idempotency and audit snapshots remain identical.
- A synthetic SQLite trigger promotes a Member target to Owner between lookup and batch; the in-batch role predicate returns 409 and prevents wallet/ledger/idempotency/audit changes.
- CI #585 local-D1 integration subtest passed. Candidate remains unmerged.

### 5. Dipay callback failure and sandbox paths

Candidate PR #41:
- `tests/deposit-runtime.test.mjs` covers missing mode-specific API key, omitted sandbox flag, invalid HMAC before invoice access, and non-POST rejection.
- `tests/gate0-member-noncash-boundary-local-d1.integration.test.mjs` runs the Worker with isolated local D1 and a synthetic sandbox key. A valid signed `invoice.paid` callback updates provider status only, returns `walletCredited=false`, leaves wallet/ledger unchanged, writes one sandbox audit event, and duplicate replay is idempotent with no second audit.
- CI #589 / run `49004006047`: `npm run check` PASS; `npm test` 349/349 PASS; local-D1 non-cash/callback integration PASS; deploy job SKIPPED.
- Production callback and live credit path were not executed. Dipay provider dashboard registration/external callback configuration remains **BELUM DIKETAHUI**.

## Gate 0 status

- Method dispatch, cookie-role separation, A/B resource isolation, Admin target-role filtering and sandbox callback paths now have source/test evidence in candidate branches.
- New OPTIONS/unsupported-method local-D1 assertions are pending CI.
- Current main still has no explicit OPTIONS/Origin-CSRF policy, no common Member role guard, Owner bootstrap is not production-ready, and Admin target-role guard is candidate-only. PR #40 and PR #41 remain unmerged.
- Koin API/schema/outcome/ledger implementation remains absent; this task does not authorize functional Koin work before Gate 0 GO.

## Change boundary

- Changed: one candidate-only regression test file on PR #40 branch; Gate 0 evidence/report documents on `audit/gate0-v11`.
- Not changed: public pages, auth source on main, production Worker, production D1, balances, ledger, rounds, settlements, users, roles, sessions, secrets.
- Production D1 was read only: `rows_written=0`, `changed_db=false`.
- Overall Gate 0: **NO-GO**.
- Next task: `G0-API-LOCAL-D1-CONTRACT-CI-098` — obtain CI execution for commit `2d6ce1bf1d3eccbbca9db1f66fb5ae56800dbdab`; fix any failing local-D1 method assertions before closing this regression item.

### Run 97 CI #590 close-out — 2026-12-12T19:24:13Z (GitHub Actions UTC)

- Commit `2d6ce1bf1d3eccbbca9db1f66fb5ae56800dbdab` now has Actions run `49015887373` / CI #590: **SUCCESS**; validation job PASS; deploy job SKIPPED.
- The exact local-D1 integration subtest `Owner bootstrap, Admin wallet target-role guard and trade alias method fallback work against local D1` passed as test 172. This includes the newly added OPTIONS and unsupported-method matrix.
- Workflow command `npm run check && npm test` PASS; test summary: 419 passed, 0 failed, 0 cancelled, 0 skipped, 0 todo.
- Local D1 migration + export/restore PASS: 19 tables, 22 migrations, 0 foreign-key violations.
- OPTIONS behavior observed: unauthenticated preflight returns 401; authenticated unsupported methods return 404/NOT_FOUND; no CORS allow headers; before/after local business-state snapshot identical.
- Candidate PR #40 remains OPEN/DRAFT/UNMERGED. Production deploy skipped; no production mutation.
