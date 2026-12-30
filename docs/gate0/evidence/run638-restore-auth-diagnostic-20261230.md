# Run 638 — BINER Gate 0 exact-head restore diagnostic and live baseline

Timestamp: 2026-12-30T21:29:45+07:00 (Asia/Jakarta)

## Authority package

- File: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP CRC test: passed; internal MANIFEST.json: 64/64 files matched recorded byte counts and SHA-256.
- README root and 00_MASTER_PLAN were reopened. Later BOS overrides remain applied: PROBABILITY only; BATCH_QUOTA retired; 50.00% initial Global; stake 100.00–50,000.00; no cash value or exchange rate; r=0.85–0.95 in 0.01 steps, independent of Admin Winrate.

## Repository and candidate

- Repository: `aryaandrayugabali01-hue/bin`; default branch main.
- Current main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Existing audit branch before this report: `audit/gate0-v11` at `2b92e590d7c2c6f6cf970210ed5fc9e53ea17f98`.
- PR #127 is merged (2026-12-19); current product reconciliation remains in main.
- PR #170 remains OPEN/DRAFT, 60 changed files, 170 commits ahead and 4 behind current main; no merge or production release. Its candidate head before this run was `528a42ebee5e7109e3550a45ed92cef979d0a9e5`.
- QA-only diagnostic commit created on the existing PR #170 candidate branch: `ed1947e77eb755cfce9fe84cee6e1303470023dd`. It changes only the restored-D1 test assertion message and existing restore trigger; no runtime/public/auth source changed.

## Cloudflare production snapshot

- Worker: `biner`, active version 89, 100% traffic.
- Active version ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; active deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`; deployment created 2026-12-15T04:30:16.168586Z.
- Worker settings: compatibility date 2026-11-16; `nodejs_compat`.
- D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap secret binding was present. Secret values were not read.

## Production D1 — read-only evidence

- Latest applied migration: id 28, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- `users` has no `auth_epoch`; `sessions` has no `auth_epoch`; `admin_user_assignments` table is absent.
- `owner_guard` exists with 0 rows.
- Aggregate roles: admin/CLOSED=1; user/ACTIVE=5; user/CLOSED=11. No active Admin or Owner.
- Row counts: `koin_accounts=0`, `koin_admin_operations=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`.
- Production stake trigger still permits up to 100,000.00 Koin; migration 0032's 50,000.00 cap is not live. Migration 0031 Global seed and 0032 cap are not applied.
- Production batch retirement remains incomplete: batch table INSERT/UPDATE guards from migration 0040 are not live.
- Every Cloudflare D1 query in this run was SELECT-only. D1 metadata reported `rowsWritten=0`; no DDL/DML/migration was executed.

## Restored-D1 QA failure and next diagnostic

- Previous restore workflow `52759171714` on candidate head `528a42ebee5e7109e3550a45ed92cef979d0a9e5` completed read-only export, 0028 verification, isolated local restore/migrations and integrity/policy checks, then failed in `tests/admin-assignment-restored-d1-http.integration.test.mjs:425`.
- The actual failing assertion was Admin A's first Koin provisioning response: expected HTTP 201, received HTTP 401. The run finished with 518 passed and 1 failed. `npm run check` passed. This is a different failure from the earlier unassigned-list assertion, which was already corrected in commit `b757dc3e2cea1d29c3b6694385825acae5de0a1e`.
- Candidate source path: `src/koin-engine.js` `adminHandler()` provisioning uses an actor id/role/status/auth_epoch predicate and returns `SESSION_GENERATION_CHANGED` if its guarded INSERT affects zero rows. The exact response body was not captured by the failed run.
- Diagnostic commit `ed1947e77eb755cfce9fe84cee6e1303470023dd` adds the sanitized JSON error body to that assertion and appends the existing restore trigger.
- Exact-head restore run `52770145000` and Owner/Admin/Global-50 QA run `52770145100` were IN_PROGRESS at the last status check. The restore workflow had passed export, migration-0028 verification, isolated restore/migration and restored-clone integrity checks; full source/regression remained pending. No PASS is claimed.

## Market-data rights recheck

- Binance API Market Data Terms v1.0, last updated 2026-12-04, state commercial utilization requires a separate written enterprise data licence.
- Binance's official FAQ dated 2026-12-21 says free access does not grant unrestricted display/redistribution; commercial customer display requires an enterprise licence.
- No BINER licence evidence is present. A closed-loop/non-cash product decision does not by itself settle whether the planned customer-facing use is commercial. Market provider remains unapproved and outcome remains independent of market data.
- Sources: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf ; https://github.com/binance/binance-public-data/blob/master/FAQ.md

## GitHub release protection

- Repository visibility is private. Main branch protection was previously observed disabled; current environment protection configuration and plan entitlement remain BELUM DIKETAHUI.
- Official GitHub docs state that on Free/Pro/Team, required reviewers for deployment environments are available only on public repositories; private repositories require Enterprise for this protection rule. This is a release-control risk until verified: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/review-deployments ; https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments

## Change accounting

- Public pages/auth pages: unchanged.
- Production Worker and traffic: unchanged.
- Production D1 schema/data: unchanged; no migration.
- Balances, ledger, rounds, settlements, users, secrets: unchanged.
- Gate 0: NO-GO.
