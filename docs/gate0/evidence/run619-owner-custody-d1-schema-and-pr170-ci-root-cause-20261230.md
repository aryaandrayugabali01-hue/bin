# Run 619 — Owner custody, production D1 schema and PR #170 CI root cause

**Timestamp:** 2026-12-30T02:30:02+07:00 Asia/Jakarta  
**Task ID:** G0-619-OWNER-CUSTODY-AND-D1-PARITY-ROOT-CAUSE-RECHECK-001  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** `unzip -t` PASS; manifest 64/64 entries checked; 0 SHA-256 mismatches.

## 1. Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`, private, default branch `main`.
- Current `main` HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this evidence update: `audit/gate0-v11` at `598726a8e68e149e2aa66a997e01bd9062471797`.
- GitHub API reports `main` as unprotected; required status-check enforcement is off.
- Cloudflare Worker: `biner`; active deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; active version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100%.
- Custom domain: `biner.my.id`; D1 binding: `DB`; D1 database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker schedule: `* * * * *`; workers.dev hostname: `biner.premiumdigital-id.workers.dev`.
- All production database inspection was read-only.

## 2. Production D1 schema and migration evidence

Direct `sqlite_master` SELECT returned 26 table objects (including D1/SQLite system tables). The applied migration ledger contains exactly 28 entries; the latest is `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.

Read-only aggregates:

- `owner_guard=0`; users with role `owner` = 0.
- Role/status counts: Admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11.
- `koin_accounts=0`; `koin_ledger=0`; `koin_admin_operations=0`; `koin_policy_versions=0`; `koin_policy_audit=0`; `koin_policy_batches=0`; `koin_rounds=0`.
- `koin_policy_control` has one row with `is_paused=0`.
- Legacy `deposit_requests=0`; `withdrawal_requests=0`; `exchange_trades=0`; `wallets=0`; legacy `ledger=0`.
- `users.auth_epoch` absent; `sessions.auth_epoch` absent; `admin_user_assignments` table absent.

Schema parity findings:

- `koin_rounds.symbol` CHECK still lists legacy `.vxc` symbols; canonical market symbols are not live.
- Live stake trigger permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 50,000.00 maximum.
- `koin_policy_versions` and `koin_rounds` schema checks still contain `BATCH_QUOTA` compatibility branches.
- Existing `koin_policy_config_only_winrate` blocks GLOBAL non-PROBABILITY policy inserts; `koin_round_probability_only` blocks BATCH_QUOTA round inserts and requires system-side payout settlement fields to be unset at creation.
- `koin_policy_batches` has only a no-delete trigger; no live INSERT/UPDATE retirement guards were found.
- Migrations 0029, 0030, 0031, 0032 and 0033 remain unapplied in production.

All D1 statements were SELECT-only; every query reported `rowsWritten=0`; `changed_db=false`.

## 3. Owner custody

Cloudflare Worker secret metadata names only:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

Required Owner secret names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not retrieved. D1 confirms Owner users=0 and `owner_guard=0`. Production Owner custody is not configured.

## 4. PR #170 protected-release CI root cause and remediation

- PR #170 remains OPEN / DRAFT / UNMERGED; base `main`; latest candidate HEAD after this run's candidate commits: `99f6ad4ccae7f1ecdaf4f81564126ff50aad5ad2`.
- Run `52587191866` on candidate `0196b267925fd8f667cf8b420d77ff3f8facb297`: validation job PASS; PR-only environment-preflight job FAIL; production deploy job SKIPPED.
- Exact job log: `gh api ... /environments/production` returned HTTP 404 `Not Found`. This proves the PR-only preflight cannot inspect a production Environment record; it does not prove reviewer protection exists.
- Candidate commit `a8d1a19d1bb3896000ed1f85728a7f18b3ded03a` removes only the PR-only environment preflight job, so ordinary QA validation no longer depends on production Settings.
- Candidate commit `99f6ad4ccae7f1ecdaf4f81564126ff50aad5ad2` updates regression coverage to assert PR validation is independent while the production deploy job retains `environment: production` and its fail-closed required-reviewer / prevent-self-review check before any Cloudflare credential exposure, Worker deployment or D1 migration.
- New exact-head Biner CI run `52597358456` is IN_PROGRESS at evidence capture. No PASS is claimed.
- PR #170 formal review submissions remain 0.

## 5. Gate 0 decision

**GATE0_DECISION: NO-GO.**

Critical blockers: Owner custody, production schema parity, independent reviewer/production Environment protection, market provider rights/freshness, backup retention, live restore/rollback and live acceptance. Candidate QA changes do not authorize production provisioning, migration, deployment or data mutation.

## 6. Change boundary

- Public/auth pages: unchanged.
- Production Worker, D1 schema/data, secrets, bindings, domain, traffic: unchanged.
- Production users, balances, ledger, rounds, outcomes, settlements and payment state: unchanged.
- D1 writes: 0.
- Changes in this run: two workflow/test commits on PR #170 QA branch and this audit evidence update on `audit/gate0-v11`.


## 7. Global 50.00% seed actor precondition

- Main migration `0031_seed_global_winrate_50.sql` selects its audit actor only from `users` where role is `admin` or `owner` and status is `ACTIVE`; the seed policy and audit insert are driven by that selected actor row.
- Fresh production SELECT returns `active_admin_or_owner=0`. The live role/status aggregate is Admin/CLOSED=1, user/ACTIVE=4, user/CLOSED=11; Owner=0.
- Therefore, if migration 0031 were applied to the current production state before an authorized active Admin or Owner exists, its SELECT-driven INSERT would create no Global policy and no audit row. This is a verified migration precondition, not a proposed production action.
- Gate 0 still forbids provisioning or applying the migration until the required Owner custody, release protection, schema and rollback gates are evidenced.


## 8. Current platform-plan constraints (public documentation)

- GitHub's current Actions documentation says environment protection rules and required reviewers are plan-dependent for private repositories; required reviewers are limited to public repositories on Free/Pro/Team, while private repository access to environment features requires an eligible paid plan. The repository is private; the connected GitHub plan is not exposed by the API used in this run and remains BELUM DIKETAHUI.
- Cloudflare D1 Time Travel documentation, updated 2026-12-08, states point-in-time retention is 7 days on Workers Free and 30 days on Workers Paid. The actual account plan/retention remains BELUM DIKETAHUI because billing:read access is unavailable; the existence of bookmarks alone does not establish the retention window.
- References: https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments ; https://developers.cloudflare.com/d1/reference/time-travel/ .


## 9. Exact-head CI follow-up

- The first QA-only workflow/test correction produced candidate head `99f6ad4ccae7f1ecdaf4f81564126ff50aad5ad2` and CI run `52597358456` (still in progress at the next poll).
- Source review found the new regression test had over-escaped two regular expressions. Corrected the test-only source in commit `ba0141482fb8b42e1a501bfb15b8d528480dd940`; the correction affects only `tests/deploy-release-gate.test.mjs`.
- Latest PR #170 head is `ba0141482fb8b42e1a501bfb15b8d528480dd940`; exact-head CI run `52597953484` is QUEUED. No PASS is claimed for the latest head.
- Production deployment remains skipped by the workflow event/input conditions; no Cloudflare or D1 mutation was invoked.


## 10. D1 metadata and Time Travel refresh

- Cloudflare Get D1 Database confirms `version=production`, `num_tables=24`, file size 446,464 bytes, region APAC, read replication disabled.
- Direct `sqlite_master` SELECT returns 26 table rows because it includes `_cf_KV` and `sqlite_sequence`; excluding those two system tables yields the same 24 application tables reported by the D1 metadata endpoint. This resolves the earlier 25/0 metadata-count inconsistency.
- Current Time Travel bookmark is present: `000003c8-00000000-00005150-a5c0f6512ec466aaba99ea65f973e7f9`.
- Account subscription GET returned HTTP 403 because the connected Cloudflare token lacks `billing:read`; actual Workers plan and 7-day/30-day retention remain BELUM DIKETAHUI. No restore was attempted.


## 11. Final Run 619 CI poll

- Exact-head PR #170 CI run `52597953484` on `ba0141482fb8b42e1a501bfb15b8d528480dd940` is IN_PROGRESS.
- Completed steps: runner setup, checkout, Node setup, runtime-change detection, source packing, dependency installation, and full migration history on isolated local D1.
- `npm run check && npm test` is still running. No final test count or PASS is claimed.
- Production deploy job is not part of this PR validation run; no production mutation occurred.


## 12. GitHub Environment behavior and permission interpretation

- Repository visibility is private. The PR preflight job had `GITHUB_TOKEN` permissions `actions: read` and `contents: read`; GitHub's REST documentation lists Actions: read for GET Environment. The observed HTTP 404 therefore means the Environment record was not visible/found; it is not explained by a missing Actions: read scope.
- GitHub's current docs state that referencing a nonexistent environment from a workflow auto-creates it without protection rules or secrets. Therefore `environment: production` alone is not a security control. The retained deploy-job API guard must verify a non-empty required-reviewer rule and `prevent_self_review=true` before any Cloudflare credential step.
- GitHub docs also state that required reviewers are plan-limited for private repositories. Actual plan and configured reviewer identity remain BELUM DIKETAHUI; no reviewer was selected or settings mutated by this run.
- References: https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments ; https://docs.github.com/en/rest/deployments/environments ; https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens .
