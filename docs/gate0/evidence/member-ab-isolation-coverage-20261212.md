# Member A/B, role namespace, and target-ID isolation — Gate 0

**Task ID:** G0-AUTH-ROLE-ISOLATION-067  
**Inspection:** 2026-12-12T22:26:39.426+07:00 (Asia/Jakarta)  
**Authoritative package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Manifest:** 64/64 payload SHA-256 and byte-length checks PASS; ZIP CRC check PASS; root README SHA-256 31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e.  
**Repository:** aryaandrayugabali01-hue/bin  
**Current main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Audit branch before this update:** audit/gate0-v11 at f228c65f6c455629cde8fc10f95646ad328fb8b5  
**Candidate:** PR #40, branch fix/gate0-owner-bootstrap-session-main-current, head dc72300ad274eb5380e17bd519423a365cfdc423, OPEN/DRAFT/unmerged.  
**Production:** Worker biner v65, active version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5 at 100%; deployment 96b26110-9432-4d9d-915b-2e7193fd9c54. Existing D1 biner-db, binding DB, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.  
**Mode:** production metadata and D1 SELECT-only; runtime tests use synthetic SQLite/QA identities.

## 1. Source-backed identity and route ownership

Candidate source PR #40:

- `currentUser()` at `src/index.js:239–251` hashes the cookie token, joins `sessions.user_id` to `users.id`, checks expiry and requires an ACTIVE user. The authenticated owner is therefore resolved from the server-side session row, not from a client-supplied `userId`.
- The common dispatcher at `src/index.js:1092–1094` selects the Member cookie for ordinary Member API routes, Admin cookie for `/api/admin/*`, and Owner cookie for `/api/owner/*`. Only the exact `POST /api/owner/bootstrap` uses the Member cookie. The candidate then applies `requireRole(user, ['user'])` to all other Member-cookie routes.
- Admin and Owner handlers retain explicit role checks; representative candidate source gates are at lines 1569 and 1663.
- Member resource queries bind the resolved `user.id`: wallet line 1133; profile line 1112; transaction/ledger history line 1171; positions line 1399; notifications lines 1258 and 1273. Notification updates also match both notification ID and `user.id`.

## 2. Synthetic A/B and role test coverage inspected

The following existing candidate tests were inspected by file content and test names; no duplicate tests were added:

| Candidate test file | Cases | Verified behavior |
|---|---:|---|
| `tests/gate0-account-ownership.test.mjs` | 5 | A/B wallet rows; transaction/ledger history; position history; profile update ignores foreign client userId; MOU list and foreign MOU ID rejection. |
| `tests/gate0-member-owner-isolation.test.mjs` | 4 | A/B wallet, notification, MOU, position and auth-profile data; foreign notification/MOU IDs rejected; profile owner comes from session; foreign `user_id` query parameter does not change owner. |
| `tests/gate0-extended-ownership.test.mjs` | 2 | A/B deposit, withdrawal, exchange, ledger and position history; wrong-role sessions cannot enter enumerated Admin/Owner namespaces. |
| `tests/gate0-user-session-role-guard.test.mjs` | 3 | Admin/Owner token copied into `biner_session` is rejected; valid Member session remains scoped; Admin/Owner cookie alone does not authenticate Member API. |
| `tests/role-isolation.test.mjs` | 2 | User/Admin/Owner cookie namespace separation and missing-session rejection. |
| `tests/gate0-admin-wallet-target-role.test.mjs` | 3 | Admin cannot target Admin/Owner wallet; Member target succeeds with one journal/idempotency/audit record; target-role race is rejected without mutation. |
| `tests/gate0-admin-owner-target-runtime.test.mjs` | 10 | Exact selected target for Admin/Owner deposit and withdrawal proof/review flows and MOU detail/acknowledgement. |
| `tests/gate0-admin-owner-target-races.test.mjs` | 6 | Owner cannot target Member/Owner as Admin deletion; last Admin preserved; concurrent deletion safe; Admin status target role is rechecked and Admin/Owner/self targets rejected. |

Test source blob IDs are retained in the GitHub candidate branch. These are synthetic regression fixtures, not authenticated production requests.

## 3. Current-main defects versus candidate corrections

Two role-boundary defects remain on current production main:

1. **Generic Member API role bypass:** current main `requireUser()` validates an active session but does not enforce `role='user'` for the generic Member-cookie route group. Run 56 previously reproduced an Admin token copied into `biner_session` reaching `GET /api/wallet` with HTTP 200 instead of 403. The current main SHA is unchanged. PR #40 adds the shared Member-role guard; its regression test is included in the passing candidate suite.
2. **Admin wallet target role:** current main `POST /api/admin/wallet/adjust` accepts body `userId` and did not validate that the target row is a Member. PR #40 adds a target-role lookup and repeats `role='user'` in the atomic wallet UPDATE, with a regression test for Admin/Owner target rejection and role-change race.

The Owner bootstrap cookie-selection defect is also still on current main. PR #40 contains the synthetic correction, but production Owner readiness is separate and remains NO-GO.

## 4. Candidate CI and isolated database QA

- GitHub Actions Biner CI run #576, run ID 48987155970, exact PR #40 head dc72300ad274eb5380e17bd519423a365cfdc423: **SUCCESS**.
- `npm run check`: PASS.
- `npm test`: **418/418 PASS**, 0 failed, 0 skipped. The validate job log was inspected.
- Candidate local D1 workflow: 22 existing migrations applied; export restored into isolated SQLite; 19 tables; 0 foreign-key violations.
- Production deploy job: **SKIPPED**.
- PR #40 remains OPEN/DRAFT/unmerged. Candidate CI is not production acceptance.

## 5. Production D1 read-only snapshot

Fresh D1 Studio SELECT-only results:

- 19 application tables; 22 applied migrations, latest `0022_dipay_qris_invoices.sql`.
- Active Owner 0; active Admin 1; active Member 3; `owner_guard` rows 0.
- No table names matching Koin/Coin/round/winrate/policy.
- Schema confirms legacy `wallets`, `ledger`, `positions`, `sessions`, `user_notifications`, and `owner_guard`; these are not Koin resources.
- D1 query metadata: `rowsWritten=0`; `changed_db=false`.

No user PII, credential or secret values were read or recorded.

## 6. Koin isolation boundary

Current-main API route inventory contains no Koin balance, round creation/active-round, round-log, Koin-ledger, Koin-statistics, Winrate policy or outcome routes. There is no dedicated statistics API route. Current production D1 has no Koin/round/policy tables.

Therefore the requested A/B tests for Koin balance, round, log, Koin ledger, statistics, Winrate target and Koin notification/resource IDs are **BELUM DAPAT DIUJI** because the resources do not exist in production main. Legacy positions/transactions are not substitutes for Koin rounds/logs. Do not mark Koin isolation PASS by extrapolating legacy tests.

## 7. Task decision

- Legacy Member A/B data isolation in synthetic QA: **PASS** for the listed wallet, transaction/ledger, position, profile, notification and MOU resources.
- Legacy Admin/Owner namespace and target-ID candidate tests: **PASS** in PR #40 synthetic CI.
- Current production generic Member-role enforcement: **NO-GO** until the PR #40 correction is reviewed, merged through change control and deployed.
- Production Owner readiness: **NO-GO**; no active Owner, no guard row and no Owner/bootstrap secret names.
- Koin-specific A/B ownership: **BELUM DAPAT DIUJI** until Koin resources exist after Gate 0.

**Overall Gate 0 remains NO-GO.**

## 8. Change boundary

Only this audit evidence and Gate 0 reports are updated on `audit/gate0-v11`. No main source, public/auth page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, role, session, secret, zone setting or deployment was changed. All production D1 statements in this run were SELECT-only.
