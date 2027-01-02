# Run 677 — GitHub runner, PR #175 policy guard, Cloudflare Worker and D1 recheck

**Timestamp:** 2027-01-01T05:28:30+07:00 (Asia/Jakarta) / 2026-12-31T22:28:30Z  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive validation:** SHA-256 match; ZIP CRC PASS; manifest 64/64 PASS.  
**Mode:** read-only production inspection + non-production GitHub QA branch.

## 1. Git identity and PR heads

- Repository: `aryaandrayugabali01-hue/bin`
- Current main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`
- Audit branch before this evidence update: `audit/gate0-v11` at `f7187840e85abc2277ccb9742c00d73682056cc7`
- PR #170 QA head: `f27ce70fe7a79b5126e4912f65871a9e920fff62` (Draft, unmerged)
- PR #175 candidate head: `a526db219f01af65a8c194a62d22367175da9498` (Draft, unmerged)
- Main CI run #52756784966 completed SUCCESS on main; exact log reports `npm test` 419/419 PASS, 0 failures.

## 2. Exact-head runner retry results

Failed jobs were re-run once using GitHub's rerun-failed-jobs action. The new attempts all failed before any runner or step was assigned:

| Workflow run | Attempt | Job | runner_id | steps | Result |
|---|---:|---:|---:|---:|---|
| #53025596966 G0-537 Owner QA | 3 | 164265118418 | 0 | 0 | failure |
| #53025596904 production snapshot restore | 3 | 164265124383 | 0 | 0 | failure |
| #53025600238 PR #170 Biner CI | 4 | 164265128114 | 0 | 0 | failure |
| #53009304401 PR #175 Biner CI | 7 | 164265134267 | 0 | 0 | failure |
| #53048722504 PR #175 new exact head | 1 | 164265620000 | 0 | 0 | failure |

The new PR #175 job log request returned Azure `BlobNotFound`; no test step ran. Deploy jobs were skipped. The GitHub Status page currently reports Actions Operational. Its runner-start-delay incident was resolved at 2026-12-31 00:19 UTC; the above retry jobs were created around 2026-12-31 22:28–22:30 UTC, well after that resolution. Therefore the public incident does not establish the cause of this repository-specific failure.

GitHub's private-repository billing documentation states standard hosted-runner compute is charged to the repository owner and usage is blocked when included compute is consumed without a valid payment method; budgets can also cap spend. The account's current usage, payment method and budget state are **BELUM DIKETAHUI** because the connected GitHub integration does not expose billing usage or check-run annotations. Do not label billing as the confirmed cause.

## 3. GitHub release-control entitlement

- Repository is private.
- GitHub rulesets API returned HTTP 403 with: `Upgrade to GitHub Pro or make this repository public to enable this feature.`
- GitHub documentation confirms branch protection and rulesets for private repositories require Pro, Team or Enterprise; GitHub Free exposes these features for public repositories.
- Branch-protection endpoint returned 403 `Resource not accessible by integration`; repository metadata still reports main as unprotected. Exact classic protection configuration is **BELUM DIKETAHUI**.
- PR #170 has zero formal review submissions.
- Primary GitHub identity has admin permission and is the PR author. Connected secondary identity `indrabli00-bot` has `permission=none`, so it cannot provide independent review.
- Production environment protection remains unverified. PR #170 comment #8194124570 recorded a prior GET 404 for `/environments/production`; current connector does not allow that endpoint.

No repository visibility or billing-plan change was made. No reviewer was invented or requested.

## 4. PR #175 additional policy hardening

Source review found a second retired-mode edge case: an enabled historical PER_USER row with non-null `distribution_mode` or `batch_size` could still be selected as a winrate override while the resolver emitted synthetic PROBABILITY.

PR #175 was updated on its existing QA branch:

- Source commit: `a6e91da8416ab228fc3305e8eff7e5ed25767482`
- Test commit / PR head: `a526db219f01af65a8c194a62d22367175da9498`
- `resolvePolicy()` now accepts a PER_USER override only when `distribution_mode IS NULL` and `batch_size IS NULL`; invalid legacy rows fall back to valid GLOBAL.
- Regression test covers BATCH_QUOTA, non-null PROBABILITY mode, and non-null batch_size PER_USER rows.
- PR #175 description updated. PR remains Draft.
- Static source/workflow checks: 8/8 PASS.
- Runtime test of this new head: **NOT RUN**; exact-head CI #53048722504 failed before runner assignment.

## 5. Cloudflare production Worker and D1

Cloudflare Primary connection resolves Worker `biner` in account `67d2069a9ae076d3ce63a9aca629ea8b`. Zaindodi connection does not resolve this Worker or D1.

- Active Worker version: v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`
- Deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`
- Traffic: 100%
- Created: 2026-12-15T04:30:16.168186Z
- D1 binding `DB`: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`
- Worker compatibility date: `2026-11-16`
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential binding exists in the live settings. Secret values were not requested or displayed.

D1 read-only snapshot:
- 24 application tables; latest `d1_migrations` row is 0028.
- `owner_guard`: 0 rows.
- `koin_accounts`, `koin_ledger`, `koin_rounds`: 0 rows each.
- `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`, `koin_admin_operations`: 0 rows each.
- `koin_policy_control`: singleton row exists, `is_paused=0`.
- User aggregate only: admin/CLOSED 1; user/ACTIVE 5; user/CLOSED 11. No PII displayed.
- Live triggers include Global policy Winrate-only insert validation, PROBABILITY-only round insert, settlement validation and stake bounds. `koin_policy_batches` has no-delete protection, but no live INSERT or UPDATE retirement trigger; migration 0033 is not applied.
- Live stake maximum remains 100,000.00 Koin. Migrations 0031/0032/0033 are not live.

All D1 statements were SELECT/metadata reads. `rows_written=0`; `changed_db=false`.

## 6. Restore and rollback documentation check

Cloudflare's current D1 Time Travel documentation states that restoring is destructive and overwrites the database in place; in-flight queries are cancelled. The previous bookmark can be used to undo a restore. No production restore was attempted. The existing candidate workflow exports production read-only and restores only to isolated local D1.

Clarification: current official documentation retrieved in this run does not establish that a D1 export itself makes the database unavailable. Any earlier assertion of export-caused unavailability remains **BELUM DIKETAHUI** and is not used as a decision basis.

Cloudflare Workers rollback documentation states rollback creates a new deployment at 100% for the selected version and does not change bindings. Schema compatibility must therefore be included in any future rollback rehearsal.

## 7. Security and public baseline

- PR #170 restore workflow token is step-scoped to the read-only export step.
- Static assertions verify no Cloudflare token is present at job scope or in the npm install step.
- Owner QA and restore workflows pin checkout to the exact triggering commit SHA.
- Static workflow/source review: 8/8 PASS.
- Public baseline remains the previously accepted Run 655 evidence: 48/48 captures, 28/28 HTTP checks, 26/26 visual comparisons. No public/auth source was changed. A fresh public-site fetch was not available in this run; no new screenshot claim is made.

## 8. Gate 0 disposition

**NO-GO.** Critical blockers remain:
1. Production Owner bootstrap/guard and Admin assignment/auth_epoch parity.
2. Production D1 still 0028, cap 100,000, no Global 50% policy seed, and no batch INSERT/UPDATE retirement guards.
3. Exact-head CI and isolated restore have not executed on a runner.
4. Private-repository branch protection/ruleset entitlement and production environment protection are not established.
5. Independent reviewer with repository review permission is unavailable through connected identities.
6. Market Reference provider, four symbols, five timeframes, freshness and usage rights remain incomplete.

Production public pages, auth pages, Worker, D1, bindings, secrets, users, balances, ledger, rounds and settlements were not changed.
