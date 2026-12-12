# Admin/Owner Target-Resource Authorization Matrix — Gate 0

**Task ID:** G0-AUTH-ISOLATION-029  
**Inspection time:** 2026-12-12T14:30:00+07:00 (Asia/Jakarta; run-local checkpoint)  
**Authoritative package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository:** aryaandrayugabali01-hue/bin  
**Current main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Source reviewed:** main `src/index.js`, blob `3404333204784e93bfa5aaba4bcc00dd12041dae`, Admin/Owner dispatch approximately lines 1631–2011.  
**Candidate:** PR #40, branch `fix/gate0-owner-bootstrap-session-main-current`; source fix commit `ddf1095cf224f52034703b535a3b2d2afe49bd24`; test assertion correction `9554c8f634a4ffdb4d6d59d594e40aa979afec3b`.  
**Environment:** source review and isolated synthetic SQLite/D1 fixtures only. No authenticated production route was invoked.

## 1. Authorization model used for this matrix

- `/api/admin/*` is restricted to a valid Admin session by the common route gate. Admin is an intentionally privileged operator for legacy Member deposits, withdrawals, trades, and MOU records. These are global operational resources, so cross-Member access by a valid Admin is not Member IDOR by itself.
- `/api/owner/*` is restricted to a valid Owner session. Owner proof routes are global read-only oversight; Owner Admin-management routes are limited to target rows whose database role is `admin`.
- Member self-service ownership is a separate contract: resource ownership must come from the authenticated session and foreign Member IDs must not be accepted. Existing synthetic A/B tests cover wallet, transaction/ledger history, positions, profile, MOU, and notifications, not the new Koin resources.
- Request-supplied IDs are selectors, not authority. For every privileged mutation, the target type/state and the actor's role must be rechecked inside the mutation transaction where a race can change eligibility.

## 2. ID-bearing route matrix

| # | Method / route | Required actor | Target ID source and server-side scope | Current-main evidence / result | Existing or candidate test coverage |
|---:|---|---|---|---|---|
| 1 | GET `/api/owner/deposits/:id/proof` | Owner | Path ID; strict 36-character UUID pattern; SELECT exact deposit ID with `status='APPROVED'`; read audit | Global Owner oversight by design. Missing, pending, or proofless target returns 404. No Member self-ownership condition is intended for Owner. | Candidate wrong-role namespace test only; no authenticated Owner + approved/pending/foreign-ID runtime fixture. **Runtime target matrix BELUM DIKETAHUI.** |
| 2 | GET `/api/owner/withdrawals/:id/proof` | Owner | Path ID; strict UUID; SELECT exact withdrawal ID with `status='APPROVED'`; read audit | Global Owner oversight by design; proof is not returned before approval. | Candidate wrong-role namespace test only. **Runtime target matrix BELUM DIKETAHUI.** |
| 3 | DELETE `/api/owner/admins/:id` | Owner | Path ID; target SELECT must resolve to `role='admin'`; last-active-Admin guard; update and revoke target sessions | Main checked active Admin count before a separate batch, then updated by ID/role. Two concurrent Owner requests could both observe count=2 and close both Admins. This was reproduced in candidate CI run #545. | Existing `owner-admin-management.test.mjs` checks role target and last-Admin rule but not concurrency. New synthetic race test reproduces the defect. Candidate fix applies the count predicate inside the atomic UPDATE and gates audit/session revocation on that successful update. |
| 4 | POST `/api/admin/users/:id/status` | Admin | Path ID; target SELECT must be `role='user'`; self-target forbidden; allowed states ACTIVE/FROZEN | Main UPDATE repeated `role='user'`, but did not check affected rows and wrote audit separately. A target role change after lookup returned false success and an audit record despite no status mutation. Reproduced in candidate CI run #545. | Existing admin-owner-controls test is source-level. New synthetic role-race test reproduces it. Candidate fix uses expected previous status + role predicate in one D1 batch and returns 409 on a lost race. |
| 5 | POST `/api/admin/trades/:id/settle` | Admin | Path ID; open position is loaded by exact ID; settlement target user_id comes from the stored position, not request body | Main validates OPEN state, locked margin, wallet, idempotency key, and commits position/wallet/ledger/notification/idempotency/audit in one D1 batch. Legacy asset-trading path, not Koin outcome. | `admin-settlement-runtime.test.mjs` exercises exact position ID, success, retry replay, closed/not-pending, and margin mismatch. It is one synthetic target fixture; arbitrary cross-user target matrix remains partial. |
| 6 | POST `/api/admin/wallet/adjust` | Admin | Body `userId`; target lookup must be a Member; update must recheck Member role | Main had no target-role check. Candidate PR #40 adds target lookup and role='user' predicate in the atomic wallet UPDATE. | `gate0-admin-wallet-target-role.test.mjs`: Member success; Admin/Owner targets rejected without ledger/idempotency/audit writes; role-change race rejected. Candidate CI #534 passed this test family. |
| 7 | GET `/api/admin/deposits/:id/proof` | Admin | Path ID; exact deposit ID; returns proof when present | Admin has global review visibility; source does not require APPROVED status, consistent with reviewing pending deposits. ID pattern is permissive hex/hyphen rather than strict UUID; SQL remains exact-ID. | Candidate wrong-role namespace test; no Admin exact-target proof runtime fixture. **Runtime target matrix BELUM DIKETAHUI.** |
| 8 | POST `/api/admin/deposits/:id/approve` or `/reject` | Admin | Path ID; target must be PENDING; stored request supplies user_id/asset/amount | Review transition is conditional on PENDING. Approval batches request status, wallet credit, ledger, verification and audit; rejection batches status and audit. Dipay-managed approval is explicitly rejected. | Existing source/UI coverage; no dedicated Admin target-ID A/B runtime fixture identified. **Runtime target matrix BELUM DIKETAHUI.** |
| 9 | POST `/api/admin/withdrawals/:id/proof` | Admin | Path ID; exact withdrawal; target must be APPROVED; image type/size validated | Update and audit are batched; upload is limited to approved payout records. | Existing proof UI/source assertions; no target-ID mutation fixture. **Runtime target matrix BELUM DIKETAHUI.** |
| 10 | GET `/api/admin/withdrawals/:id/proof` | Admin | Path ID; exact withdrawal; target must be APPROVED and have proof | Admin review read is status-gated and audited. | Candidate wrong-role namespace test only; no Admin exact-target runtime fixture. **Runtime target matrix BELUM DIKETAHUI.** |
| 11 | POST `/api/admin/withdrawals/:id/approve` or `/reject` | Admin | Path ID; target must be PENDING; stored row supplies user_id/asset/amount | Conditional state transition; approval consumes locked units, rejection releases them; ledger and audit are in the D1 batch. | Existing source/UI coverage; no dedicated Admin target-ID runtime fixture identified. **Runtime target matrix BELUM DIKETAHUI.** |
| 12 | GET `/api/admin/mous/:id` | Admin | Strict UUID path; SELECT exact MOU ID | Admin global MOU review is intentional. Response includes investor details and document content; minimization of Owner/control-account visibility remains a separate unresolved policy question. | MOU workflow tests cover document creation and public recipient capability, not Admin detail cross-target runtime authorization. **Runtime target matrix BELUM DIKETAHUI.** |
| 13 | POST `/api/admin/mous/:id/acknowledge` | Admin | Strict UUID path; UPDATE exact MOU only when SIGNED and not previously acknowledged | Conditional state transition; audit is a subsequent operation, so business mutation/audit atomicity remains partial. | `mou-workflow.test.mjs` checks source/UI/audit wiring; no dedicated runtime target-ID fixture. **Runtime target matrix BELUM DIKETAHUI.** |
| 14 | POST `/api/public/mous/:id/sign` (capability route; not Admin/Owner) | Bearer capability only | Path ID is the unguessable document link; target must be PENDING_SIGNATURE; one successful signature only | Public route intentionally has no session; state transition is conditional and the document ID is the capability reference. This is not an Admin/Owner route, but is included because it is an externally reachable ID-bearing mutation. | `gate0-mou-public-signing.test.mjs` covers one successful signature, second-use 409, and invalid input with no mutation. |
 
## 3. Findings and candidate fixes

### Reproduced defect A — concurrent Owner Admin deletion

The pre-fix handler performed a count check before the mutation batch. With two active Admin accounts, two concurrent requests for different Admin IDs could both read count=2, then both close their respective target. Candidate test `concurrent Owner target deletions preserve at least one active Admin` failed on the pre-fix candidate: both responses were 200 instead of one 200 and one 409.

Candidate source commit `ddf1095cf224f52034703b535a3b2d2afe49bd24` now:
- Rechecks the active-Admin count inside the conditional UPDATE in the same D1 batch.
- Requires target role=admin and status=ACTIVE in that UPDATE.
- Inserts the ADMIN_DISABLED audit only when the UPDATE changed one row.
- Revokes sessions only when the corresponding audit row exists.
- Returns a conflict when another concurrent operation consumed the last available Admin slot.

### Reproduced defect B — stale Admin user-status target

The pre-fix handler checked `role='user'` before UPDATE, but did not require the previously read status and did not inspect affected-row count. If the target role changed after lookup, the UPDATE changed zero rows, while the handler still returned HTTP 200 and wrote a misleading audit.

Candidate source commit `ddf1095cf224f52034703b535a3b2d2afe49bd24` now:
- Adds both role='user' and expected prior status to the UPDATE predicate.
- Batches the audit INSERT behind `changes()=1`.
- Returns 409 `USER_STATUS_CONFLICT` when the target changed after lookup.

### Candidate test status

- Test-only commit `d5442a6b78282e1f1aa465dcbc0471dea7c8be04` triggered CI run #545 / 48947122528. The two race tests failed as expected against the pre-fix source, proving both defects. A third failure was a test-only Node SQLite null-prototype assertion mismatch, not an application defect.
- Source fix commit: `ddf1095cf224f52034703b535a3b2d2afe49bd24`.
- Test assertion correction commit: `9554c8f634a4ffdb4d6d59d594e40aa979afec3b`.
- CI run #547 / 48947216532 is the post-fix validation for the latest candidate head; final result is recorded in the progress ledger when completed.
- The candidate remains a draft PR and is not merged or deployed.

## 4. Test coverage classification

| Coverage family | Result |
|---|---|
| Wrong-role access to Admin/Owner namespaces | PASS in candidate synthetic matrix; this proves portal-role rejection, not every target ID. |
| Member A/B wallet, transaction/ledger, positions, profile, MOU, notifications | PASS in candidate synthetic fixtures; limited to listed resources and mock D1. |
| Admin wallet adjustment target role | PASS in candidate CI #534 for Member/Admin/Owner and role race. |
| Admin trade settlement target | PARTIAL/PASS in existing runtime test; one position fixture and idempotent replay. |
| Owner Admin target role and last-Admin guard | PARTIAL in existing tests; concurrency now has a dedicated candidate regression. |
| Admin User status target role | PARTIAL in source tests; stale-role race now has a dedicated candidate regression. |
| Owner/Admin deposit and withdrawal proof/action target IDs | BELUM DIKETAHUI at runtime; source behavior mapped above. |
| Admin MOU detail/ack target IDs | BELUM DIKETAHUI at runtime; source/UI assertions only. |
| Production Owner authenticated target tests | NOT EXECUTED; live D1 has no active Owner and Worker lacks Owner credential/bootstrap binding names. |
| Koin round, Koin ledger, statistics, Winrate policy target isolation | NOT IMPLEMENTED in current main schema/API; cannot be tested before Gate 0 GO and later approved implementation. |

## 5. Boundaries and Gate 0 impact

- All new test fixtures use synthetic accounts and in-memory SQLite. No production account or PII was loaded.
- No production API mutation was invoked.
- No production D1 write, migration, backup, restore, or provisioning occurred.
- No public page, auth page, main source, production Worker, D1, balance, legacy ledger, round, settlement, user, session, or secret changed.
- The candidate source/test changes are isolated to PR #40. They are not deployed.
- This task closes the source mapping for all currently identified Admin/Owner ID-bearing route families and reproduces two concurrency/TOCTOU integrity defects. It does **not** close the full live A/B or Koin ownership criteria.

**Task result:** source target-route matrix = COMPLETED; synthetic Admin/Owner race regression = ADDED; post-fix CI = PENDING at report creation.  
**Overall Gate 0:** NO-GO.


## Post-fix CI verification — 2026-12-12T14:33:00+07:00

- CI #548 / run `48947377388` exposed two follow-up issues in the candidate: a literal backslash-n sequence in the new test file caused a JavaScript parse error, and an existing source-contract test still expected the former `audit()` helper call instead of the new atomic audit INSERT.
- Test formatting fix: `61b8b5cd2977863f3db093755dd8367b5fbc554f`.
- Existing Owner audit source-contract test updated for the atomic D1 audit insert: `a74028abc0ac5c664aad0a709fb52a2dc8f286a1`.
- **CI #549 / run `48947476303`: PASS.** Candidate validation completed `npm run check && npm test`; 402/402 tests passed. Local D1 migration applied 22 migrations, export/restore into isolated SQLite produced 19 tables and 0 foreign-key violations. Production deployment job was skipped.
- Candidate PR #40 remains draft/open/unmerged. The fixes are not on main or production.


## Remaining privileged target runtime fixtures — 2026-12-12T14:39:00+07:00

Candidate PR #40 adds `tests/gate0-admin-owner-target-runtime.test.mjs` with ten synthetic A/B target tests:

1. Admin deposit proof reads only the selected deposit ID and audits that ID.
2. Owner deposit proof reads an approved target and rejects a pending target.
3. Admin deposit approval changes only the selected Member deposit/wallet and writes the matching ledger/audit rows.
4. Admin deposit rejection changes only the selected pending deposit and writes no credit.
5. Admin withdrawal proof read is approved-only and target-ID exact.
6. Admin payout proof upload changes only the selected approved withdrawal and writes the matching audit.
7. Owner withdrawal proof reads an approved target and rejects a pending target.
8. Admin withdrawal approval changes only the selected Member lock and writes one settlement journal.
9. Admin withdrawal rejection releases only the selected Member lock.
10. Admin MOU detail and acknowledgement operate only on the requested document ID.

Together with `tests/gate0-admin-owner-target-races.test.mjs`, existing `admin-settlement-runtime.test.mjs`, `gate0-admin-wallet-target-role.test.mjs`, `owner-admin-management.test.mjs`, and the wrong-role namespace matrix, all currently identified Admin/Owner ID-bearing route families now have source or synthetic target-runtime coverage on the candidate branch.

**CI #553 / run `48947979800`: PASS.** `npm run check && npm test`, 412/412 tests passed. The ten new target tests all passed. Local D1 migration/export/restore: 22 migrations, 19 tables, 0 foreign-key violations. Production deploy job skipped.

This is isolated candidate evidence only. It does not establish live production Owner authentication, third-party caller behavior, or future Koin ownership semantics.
