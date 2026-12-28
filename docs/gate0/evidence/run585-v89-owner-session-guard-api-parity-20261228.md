# G0-585 — Deployed v89 Owner-session and unsafe-method parity

**Timestamp:** 2026-12-28T19:31:55+07:00 (Asia/Jakarta)  
**Task ID:** `G0-585-V89-PRODUCTION-OWNER-SESSION-GUARD-AND-API-PARITY-REGRESSION-001`  
**Mode:** Production read-only inspection + synthetic isolated local-D1 regression test definition.  
**Decision:** Gate 0 remains **NO-GO**.

## 1. Authority and baseline identity

- Reopened `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP integrity: `unzip -t` PASS. Manifest: 64/64 listed file hashes PASS.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch `audit/gate0-v11` HEAD before this run: `85180038e95e842592c0a9e122c43ef8f709713d`.
- Audit-only regression-test commit: `708c9cc3a48535fbd7381e57c422e5a9ca5fe2ab`.
- Existing BINER Worker: `biner`, active version **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Fresh Script Content v2 extraction parsed two modules. Active `index.js` module SHA-256: `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`.
- Deployment run #1232 / `49463356231` is SUCCESS and pins deployed v89 source to commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- Worker D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; domain `https://biner.my.id`.

## 2. Fresh production D1 read-only snapshot

One SELECT statement returned:

| Field | Result |
|---|---:|
| Applied migration count | 28 |
| Latest applied migration | `0028_winrate_multiplier_contract.sql` |
| Owner users | 0 |
| `owner_guard` rows | 0 |
| Active Admin users | 0 |
| `admin_user_assignments` table | absent |
| `users.auth_epoch` | absent |
| `sessions.auth_epoch` | absent |
| Active Global policy | 0 |
| Koin accounts | 0 |
| Koin ledger rows | 0 |
| Koin rounds | 0 |

Query metadata: `rows_read=203`, `rows_written=0`, `changed_db=false`. No production DDL, DML, migration, provisioning or balance/ledger/round operation was executed.

## 3. Direct v89 versus current-main source comparison

| Control | Deployed v89 | Current main |
|---|---|---|
| Owner session lookup | `src/index.js:82-92`; token hash, expiry and ACTIVE status only. No `owner_guard` or singleton Owner count in the query. | `src/index.js:82-100`; Owner session must match `owner_guard` and the database must contain exactly one Owner. |
| Unsafe-method origin check | No `Origin`, `Sec-Fetch-Site` or `CROSS_ORIGIN_FORBIDDEN` check in the deployed bundle. | `src/index.js:604-612`; POST/PUT/PATCH/DELETE reject mismatched Origin or cross-site Fetch Metadata with `CROSS_ORIGIN_FORBIDDEN`. |
| Koin settlement schema | `src/koin-engine.js:163-181`; writes `win_profit_percent` and `total_multiplier_bp`. | Same settlement columns and conditional RUNNING→SETTLED transition. |

The deployed v89 bundle contains Owner bootstrap and `owner_guard` references, but those references do not enforce the guard during `currentUser()` session resolution. This is a latent authorization gap: current production has no Owner row and no guard row, so no existing production Owner session was observed.

The current-main Origin/Fetch Metadata guard is not present in deployed v89. This is a concrete deployed/current-main API security parity gap.

## 4. Retained schema-aware candidate verification

PR #170 remains **OPEN / DRAFT / UNMERGED** at exact head `26a5e2d794c236d263461ad9bebb7f28ee4c2905`; formal review submissions: 0.

Candidate source/migrations inspected:

- `migrations/0035_auth_session_generation.sql`: adds `users.auth_epoch` and `sessions.auth_epoch`.
- `migrations/0039_admin_user_assignments.sql`: creates exclusive Admin–Member assignment constraints.
- `migrations/0040_retire_batch_quota_write_paths.sql`: blocks new/update/delete use of retired batch records and prevents legacy batch policies/rounds from being reactivated.
- Candidate `src/index.js:83-153`: probes schema capabilities; on D1 0028 it permits Member sessions but fails privileged Admin/Owner session resolution closed until auth-generation schema is present.
- Candidate `src/index.js:170`: denies Owner Koin Admin operations with `OWNER_ADMIN_OPERATIONS_FORBIDDEN`. The final product authority specifies Admin Winrate and manual Admin provisioning but does not explicitly settle Owner permission on Koin policy/provisioning APIs. This permission remains **BELUM DIKETAHUI** and needs a documented product/security decision before candidate acceptance.

Exact-head restore workflow #875 / run `52242249464` on the candidate head completed SUCCESS:

1. Exported production D1 snapshot read-only.
2. Verified the exported snapshot was exactly D1 migration 0028 before migration.
3. Restored the snapshot into isolated local D1 and applied the candidate migration chain.
4. Verified restored-clone integrity, migration state and Global policy.
5. Ran the exact candidate regression suite: **498 passed, 0 failed, 0 skipped**.
6. Removed production snapshot files from the ephemeral runner.

Exact-head Biner CI #4610 / run `52242255414`: SUCCESS; `npm run check && npm test` completed with **497 passed, 0 failed, 1 skipped**. Production deployment job: **SKIPPED**.

The restore rehearsal proves the candidate migration chain against a fresh production 0028 snapshot in an isolated local database. It does not approve production migration/deployment or resolve the Owner Koin permission question.

## 5. New audit-only regression test

Created `tests/gate0-v89-owner-session-guard-api-parity.test.mjs` on `audit/gate0-v11` (commit `708c9cc3a48535fbd7381e57c422e5a9ca5fe2ab`).

The test creates two temporary Git worktrees pinned to the deployed v89 source commit and current main, applies only migrations 0001–0028 to an isolated local D1 database, seeds a synthetic Owner session without an `owner_guard` row, and probes:

- v89 `GET /api/owner/audit` expected HTTP 200; current main expected HTTP 401.
- v89 cross-origin POST to an unknown Owner route expected route dispatch/HTTP 404; current main expected HTTP 403 `CROSS_ORIGIN_FORBIDDEN`.
- The probes assert no audit/application rows are created.

All D1 CLI commands in the test require `--local` and reject `--remote`. The test was committed but no workflow run exists yet for commit `708c9cc3a48535fbd7381e57c422e5a9ca5fe2ab`; its execution result is **PENDING CI**. The existing PR #60 remains Draft, so this new test must not be reported as passed.

## 6. Gate 0 decision and next action

- Item 1: PASS for fresh read-only identity.
- Item 4: PARTIAL / NO-GO; deployed v89 lacks current-main Owner session and unsafe-method protections.
- Item 5: production D1 baseline confirmed at 0028; no writes.
- Item 8: NO-GO; Owner/guard/admin-assignment schema is not provisioned in production and Owner auth binding names remain unverified in this run.
- Item 9: candidate restore and candidate CI passed; new v89 parity regression is pending CI; PR #170 has no formal review.
- Overall Gate 0: **NO-GO**.

**Next exact task:** `G0-586-V89-LOCAL-D1-0028-OWNER-SESSION-AND-CSRF-REGRESSION-EXECUTION-001` — obtain an exact-head CI execution for the newly committed integration regression, inspect its Worker/D1 results, then close the remaining Owner permission and schema-aware rollback acceptance questions. Continue read-only/QA only.
