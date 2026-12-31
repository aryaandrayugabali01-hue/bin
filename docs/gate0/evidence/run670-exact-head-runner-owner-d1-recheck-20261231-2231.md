# Run 670 — exact-head runner retry, Owner custody and production D1 parity

**Timestamp:** 2026-12-31T22:31:45+07:00 (Asia/Jakarta)  
**Task ID:** `G0-670-EXACT-HEAD-CI-RUNNER-DISPATCH-AND-OWNER-PRODUCTION-PARITY-RECHECK-001`

## Authority and repository identity

- Reopened `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP CRC check passed; manifest contains 64 files and all 64 SHA-256/byte-length entries matched.
- Root README and priority documents were read. The package's 11 December r=0.89–0.95 text is superseded only for the profit component by BOS's 19 December r=0.85–0.95 correction. The 15 December PROBABILITY-only amendment remains active.
- GitHub main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Audit branch pre-run HEAD: `e689e7cbf525989e086cf6dd6d73c88cf582e462`.
- PR #170: open/Draft/unmerged; candidate HEAD `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`; zero requested reviewers in the current PR response.

## Production identity and read-only D1 evidence

- Worker `biner`: active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created 2026-12-15T04:30:16.168586Z.
- Domain: `biner.my.id`. Worker D1 binding `DB` targets `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Active Worker binding metadata names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.
- D1 schema enumeration returned 24 tables. A direct SELECT returned 28 applied migrations; latest is ID 28, `0028_winrate_multiplier_contract.sql`.
- Read-only counts: active Owner 0; `owner_guard` rows 0; active Admin 0; Koin accounts/ledger/rounds/policy versions 0. `admin_user_assignments` is absent; `users.auth_epoch` and `sessions.auth_epoch` are absent.
- Direct D1 API metadata: `changed_db=false`, `rows_written=0`, `changes=0`. No DDL/DML/migration was issued.

## Trigger and product-parity evidence

- Global policy INSERT trigger enforces PROBABILITY and no batch size.
- New-round INSERT trigger enforces PROBABILITY, no batch linkage, and the 1.85x–1.95x payout snapshot.
- Settlement trigger enforces profit component 85–95 and total multiplier 18,500–19,500 bp, consistent with the 19 December correction.
- Live stake trigger still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 maximum.
- The legacy batch table has only `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards are absent. Candidate migration 0040 is not live.

## Owner candidate source review

- Main `src/index.js` blob: `d44b03c4647336718de6e3e606899743bdec4a81`; it contains Owner route references but no `auth_epoch` or `admin_user_assignments` references.
- PR #170 candidate `src/index.js` blob: `461a31dd3958583c60d337c687b30e8943085800`; candidate code includes Owner actor/session-generation enforcement and Admin assignment handling.
- Candidate first-Admin creation batches the Admin insert, conditional Admin audit, Global 50.00% PROBABILITY seed and policy audit. The audit statement uses `WHERE changes()=1` to avoid writing an Admin-created audit if the preceding insert did not create a row.
- Candidate integration test `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` includes the skipped-Global-seed case, first Owner claim, failed Admin-audit rollback, successful first Admin/Global seed and duplicate protection. Source/test presence is not full Worker acceptance; the exact-head integration run did not reach its test steps.

## Exact-head QA and runner recovery

- Re-ran failed jobs for Biner CI run `52916636429`, G0-537 Owner/Admin acceptance run `52916630320`, and isolated restore run `52916630321`.
- All reached attempt 13, then failed before runner allocation. Latest job IDs: `164073838517`, `164073844085`, `164073856544`. All returned zero steps; job-log requests returned HTTP 404 `BlobNotFound`. No candidate test, production snapshot export, local restore or rollback step executed.
- Main CI `52756784966` on main HEAD remains SUCCESS; validate job completed and deploy job was SKIPPED. This is not exact PR #170 candidate acceptance.
- GitHub Status currently reports All Systems Operational and Actions Operational. Its 31 December runner-start incident is marked resolved at 00:19 UTC, but the repository's post-resolution attempt 13 still failed before runner assignment: https://www.githubstatus.com/ (incident timeline lines 121–147).

## Decision and change boundary

**Result: PARTIAL / GATE 0 NO-GO.** Owner credential custody, production auth/assignment parity, the 50,000 Koin cap, batch write-retirement guards, exact-head QA, isolated restore/rollback, market-provider rights/coverage and final live acceptance remain open.

No public/auth page, production Worker, D1, binding, secret, balance, ledger, round, settlement, user or traffic was changed. Production D1 reads were SELECT-only with `rows_written=0` and `changed_db=false`.

**Next exact task:** `G0-671-LOCAL-OWNER-FIRST-ADMIN-WRANGLER-QA-AND-RESTORE-REHEARSAL-001` — run the candidate Owner-first/Admin/Global-50 test and exact migration 0031/0032/0035/0039/0040 against an isolated local D1; retry exact-head Actions only after a runner is assigned. Continue independent public/market/rollback evidence in parallel.
