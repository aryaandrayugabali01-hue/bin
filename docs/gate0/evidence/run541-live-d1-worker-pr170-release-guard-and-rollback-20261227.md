# Run 541 — live D1/Worker recheck, release-guard hardening and rollback boundary

**Timestamp:** 2026-12-27T04:33:17+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** `unzip -t` PASS  
**Mode:** production read-only; QA branch source-only changes; no production write/deploy.

## 1. Repository and PR identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch pre-run HEAD: `1c2ce4be7d09073824fb0b9b65644d3b9b1ff13d`.
- PR #127 is merged; product reconciliation remains in main history.
- PR #170 remains OPEN / DRAFT / UNMERGED, base `main`, head branch `qa/gate0-owner-auth-clean-main-20261224-run468`.
- PR #170 formal review submissions: 0; requested reviewers: none.
- PR #170 candidate head after this run's QA-only commits: `8bb41058913f17ca8e635017a09bb23423840a98`.

## 2. Exact-head CI and restore evidence

| Workflow | Run | Result | Test evidence | Deployment |
|---|---:|---|---|---|
| Biner CI on candidate | 51997122486 | SUCCESS | 491 tests; 490 pass, 0 fail, 1 skipped | Worker deploy SKIPPED |
| Owner/Admin/Global QA | 51997117942 | SUCCESS | 491 tests; 490 pass, 0 fail, 1 skipped; direct Owner, Admin creation/login, role separation and Global 50.00% acceptance PASS | No production deploy |
| Production snapshot restore | 51997117956 | SUCCESS | 491/491 pass after read-only export, exact 0028 verification, isolated local restore, candidate migrations and regression | No production restore |
| Audit-branch Biner CI | 52004575678 | SUCCESS | Source pack, full local migrations, check and regression tests PASS | Worker deploy SKIPPED |
| New PR #170 candidate CI | 52011778494 | QUEUED at audit timestamp | Pending after Run 541 changes | PR validation only |

The workflow job summaries and test logs were inspected. The production snapshot was exported read-only, restored only into isolated local D1, and temporary snapshot files were removed from the runner.

## 3. Release workflow security finding and QA-only correction

Static review found a false-green release condition in the PR #170 candidate's `.github/workflows/deploy.yml`: when a manually authorized release had no supported Cloudflare API token secret, deployment and migration steps were skipped but the final notice step succeeded. The workflow could therefore finish green while the authorized production actions had not run.

Corrected on the existing QA branch:
- Commit `fb8f55e223c10d1652862f508947849b07c2600e`: missing-token step now emits an error and exits 1.
- Commit `8bb41058913f17ca8e635017a09bb23423840a98`: added regression test `tests/owner-secret-preflight.test.mjs` asserting the authorized release fails closed when the token is absent.
- New exact-head CI `52011778494` was queued; no result is claimed yet.

The candidate deploy job remains guarded by `workflow_dispatch`, `refs/heads/main`, explicit release authorization, separate D1-migration and Worker-deploy approvals, exact audit-branch HEAD equality, Gate 0 GO marker, and backup/rollback evidence markers. PR validation does not execute the production deployment job.

This is a self-audit finding and remediation, not an independent formal security approval. PR #170 still has zero formal reviews.

## 4. Active Worker and production D1

Cloudflare deployment API:
- Worker: `biner`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Active version: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Traffic: 100%.
- Deployment timestamp: `2026-12-15T04:30:16.168586Z`.

Cloudflare D1:
- Database: `biner-db`.
- UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Binding: `DB`.
- D1 storage version: `production`.
- Application tables: 24.
- Applied migration head: `0028_winrate_multiplier_contract.sql`, applied at `2026-12-15 04:30:11`.

Read-only D1 findings:
- Users: 12 total — 1 Admin CLOSED, 11 Members CLOSED.
- `owner_guard`: 0 rows.
- `admin_user_assignments`: table absent.
- `users.auth_epoch` and `sessions.auth_epoch`: absent.
- Koin accounts, ledger, rounds, policy versions and policy audit: all 0 rows.
- `koin_policy_batches` remains with legacy quota columns. Its only table trigger is `koin_policy_batches_no_delete`; direct INSERT and UPDATE retirement guards are absent.
- Policy-version and round triggers already reject BATCH_QUOTA/new batch references, but direct legacy batch-table writes are not blocked by the production table itself.
- `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents: 100.00–100,000.00 Koin. The production maximum is still twice the approved 50,000.00 Koin ceiling.
- Worker secret metadata names are `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. No Owner credential or bootstrap-key secret name is configured. Secret values were not read.

The D1 SELECT API response explicitly reported `rows_written=0` and `changed_db=false`. No DDL, DML or migration was executed.

## 5. D1 Time Travel and restore boundary

The D1 database reports storage version `production`. Cloudflare's current D1 Time Travel documentation says production-storage databases support Time Travel, with retention of 7 days on Workers Free or 30 days on Workers Paid; the account's actual plan/retention is **BELUM DIKETAHUI**. A current bookmark was successfully retrieved:

`000003b5-00000002-0000514d-2b6dcd4c6b6684fab5e11b3dee8510cd`

Cloudflare documents Time Travel restore as destructive and in-place, overwriting database state and cancelling in-flight queries; the restore response supplies a previous bookmark that can be used to undo the restore. No production restore was attempted. Isolated snapshot restore remains the verified rehearsal path.

Official references:
- https://developers.cloudflare.com/d1/reference/time-travel/
- https://developers.cloudflare.com/api/d1/time-travel/methods/get-bookmark/
- https://developers.cloudflare.com/api/d1/time-travel/methods/restore/

## 6. Public baseline

Existing audit artifacts remain available: Run 465 desktop screenshots for root/privacy/terms at 1440×900 and Admin/Owner login captures, plus the Run 491 root mobile capture at 390×844. Run 478 route-status evidence remains historical runtime evidence.

The last Browser Rendering response supplied Retry-After 16,346 seconds at approximately 02:25:38 WIB; the wait was still active at this run's 04:33:17 WIB timestamp (earliest retry approximately 06:58:04 WIB). No new screenshot was requested during the wait. A direct web open of `https://biner.my.id/` again returned a tool-level internal error, not an origin HTTP status. Current public runtime status and same-viewport visual comparison remain incomplete.

## 7. Gate 0 decision and change boundary

**Gate 0: NO-GO.**

Critical blockers:
1. Production Owner is absent, Owner credentials/bootstrap secret names are absent, and all 12 existing accounts are CLOSED.
2. Production D1 remains at 0028; auth_epoch and assignment schema are absent.
3. Production stake ceiling remains 100,000.00 Koin.
4. Legacy batch table lacks direct INSERT/UPDATE retirement guards.
5. Production Worker v89 is not the schema-aware candidate.
6. PR #170 still lacks independent formal security review; the new fail-closed workflow test is pending CI.
7. Public route/screenshot/visual comparison matrix remains incomplete.
8. Market provider entitlement, exact four-symbol/timeframe coverage and freshness/error acceptance remain unverified.
9. Production rollback compatibility after auth/assignment migrations and account plan retention are not fully accepted.
10. Full 9-screen, 14-state and 3-Admin-screen acceptance is not evidenced.

Change boundary:
- Public/auth source: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Production users, balances, ledger, rounds and settlements: unchanged.
- Production secrets/bindings/domain: unchanged.
- Production SQL: SELECT-only, `rows_written=0`, `changed_db=false`.
- QA branch only: release workflow missing-token fail-closed guard and regression test.


## Worker version metadata qualification

A second read-only Worker Versions API lookup confirmed version 89's metadata and bindings: compatibility date `2026-11-16`, `nodejs_compat`, handlers `fetch` and `scheduled`, and D1 binding `DB` to the same production UUID. Version annotations contain only `workers/triggered_by=version_upload`; `workers/commit_sha`, repository URL and PR annotations are absent. Therefore the exact Git commit that produced deployed Worker v89 is **BELUM DIKETAHUI**; current main SHA must not be assumed to be the deployed source SHA. The deployed version binding list also contains only Admin and Google secret names, no Owner credential/bootstrap binding. No secret values were retrieved.


## Candidate CI completion — Run 541

CI #52011778494 completed **SUCCESS** at `2026-12-26T21:40:16Z` (2026-12-27 04:40:16 WIB). Validate job PASS; existing BINER Worker deployment job SKIPPED. `npm run source:pack` PASS; `npm run check` PASS; `npm test` PASS: 492 tests, 491 passed, 0 failed, 1 skipped. The new test `Authorized production release fails closed when Cloudflare token is missing` passed as test 274. This verifies the release workflow false-green correction on the QA candidate only.
