# Run 623 — Owner custody dan protected-release recheck

**Timestamp:** 2026-12-30T06:28:45+07:00 (Asia/Jakarta)  
**Task ID:** `G0-623-OWNER-CREDENTIAL-CUSTODY-AND-PRIVATE-REPO-REVIEWER-PROTECTION-RESOLUTION-001`  
**Mode:** production metadata + D1 SELECT-only; GitHub candidate CI/restore pada QA terisolasi.

## 1. Authority package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Archive: 65 entries; `unzip -t` PASS, no CRC error.
- Root README is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`. Its document order and Gate 0 sequence were reopened. The 15/19 December BOS overrides remain authoritative for the exact scopes they cover.

## 2. Current identity snapshot

| Resource | Observed value |
|---|---|
| Repository main | `aryaandrayugabali01-hue/bin` |
| Main HEAD | `242fe22363af465aa926dbb27acfd1e89f68d711` |
| Audit branch pre-run HEAD | `d506600f063acf9528df22f893b6b42976e30caa` |
| PR #170 candidate branch / HEAD | `qa/gate0-owner-auth-clean-main-20261224-run468` / `0acfa1cbdfa98558907480fbee969c6940d5558e` |
| Worker | `biner`, v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic |
| Active deployment | `f5623454-2c7c-451e-a0c2-fb59e28edff1` |
| Domain | `https://biner.my.id` |
| D1 | `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| D1 storage | `version=production`, 24 application tables, 446,464 bytes |

PR #127 is merged (merge commit `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`) and pins the 15/19 December contract: r=0.85–0.95, PROBABILITY only, stake 100.00–50,000.00 Koin, zero initial Member Koin, manual Admin provisioning and disabled Top Up.

## 3. Owner credential custody

Cloudflare Worker secret metadata was read as **name/type only**. No secret values were requested or read.

Observed production secret bindings:
- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

Observed Worker bindings also include D1 `DB`. The required Owner bindings `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.

Candidate source evidence on PR #170:
- `src/index.js:566` uses the Owner-only `OWNER_USERNAME` + `OWNER_PASSWORD` pair and returns `CONTROL_LOGIN_NOT_CONFIGURED` when absent.
- `src/index.js:1011–1041` permits bootstrap only with a valid 256-bit key and an authenticated Member/Owner session; the bootstrap key is a first-claim path, not Owner-session recovery after the singleton exists.
- `scripts/check-owner-secrets.mjs` defines the three required Owner secret names, reads metadata only, and fails closed for missing credentials or inconsistent singleton state.
- Candidate release workflow runs this preflight before production migrations/deploy.

Current production D1 SELECT results:
- Owner users: 0.
- `owner_guard` table exists; rows: 0.
- Active Admin: 0; Admin/CLOSED: 1.
- User/ACTIVE: 4; User/CLOSED: 11.
- `users.auth_epoch`: absent.
- `sessions.auth_epoch`: absent.
- `admin_user_assignments`: absent.
- `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: each 0 rows.

**Finding:** candidate Owner authentication passed on disposable local D1, but production Owner custody is not configured. No production provisioning or credential mutation was attempted.

## 4. Production D1 parity

- Latest applied migration: `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- Main contains migrations 0030 canonical symbols, 0031 Global 50 seed, 0032 max stake 50,000, and 0033 batch write retirement; these are not applied in production.
- Live `koin_round_validate_stake_bounds` still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin).
- The only trigger on `koin_policy_batches` is `koin_policy_batches_no_delete`; INSERT and UPDATE retirement guards are absent.
- Every production D1 query in this run was SELECT-only. Query metadata reported `rows_written=0` and `changed_db=false`. No migration, DDL, DML, restore, or provisioning was executed.

A Time Travel bookmark was returned for `2026-12-09T23:28:00Z` (approximately 20 days before this run). This proves a bookmark is available at that timestamp; it is not a restore test and does not establish the account plan.

## 5. PR #170 and release protection

- PR #170 is OPEN / DRAFT / UNMERGED, based on current main, candidate HEAD `0acfa1cbdfa98558907480fbee969c6940d5558e`.
- Formal review submissions: 0. Requested reviewers: none.
- Exact candidate Biner CI run `52618328309`: SUCCESS; validation job SUCCESS; production deploy job SKIPPED; 518/519 passed, 0 failed, 1 intentional restore-only skip.
- Exact candidate restore run `52618320744`: SUCCESS; 519/519 passed using a read-only production export restored into isolated local D1.
- Owner/Admin/Global-50 QA run `52618320765`: SUCCESS; 518/519 passed, 0 failed, 1 same intentional skip; G0-537 direct Owner/Admin/Global-50 acceptance PASS on isolated local D1.
- Current main CI run `51418185764`: SUCCESS; deploy job SKIPPED.

Release-control access:
- Main branch-protection GET: primary GitHub connection returned 403 `Resource not accessible by integration`; secondary connection returned 404.
- Repository rulesets GET returned 403 with a plan/visibility restriction message.
- Production Environment settings could not be positively read through the connected GitHub action. Required reviewers and prevent-self-review therefore remain **BELUM DIKETAHUI**.
- PR #170 workflow has `environment: production` and a fail-closed preflight requiring a non-empty `required_reviewers` rule and `prevent_self_review=true` before Cloudflare credential steps. The environment label itself is not evidence of protection.

Current GitHub documentation states that required-reviewer deployment protection on Free, Pro and Team is available only for public repositories; private-repository access to that rule therefore depends on Enterprise entitlement. The repository is private; the actual account plan is **BELUM DIKETAHUI**. References:
- https://docs.github.com/en/actions/how-tos/deploy/configure-and-manage-deployments/manage-environments
- https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments

Cloudflare's D1 Time Travel documentation (last updated 2026-12-08) specifies 7-day retention on Workers Free and 30 days on Workers Paid. The observed 20-day bookmark is positive history evidence, but the account plan remains **BELUM DIKETAHUI**:
- https://developers.cloudflare.com/d1/reference/time-travel/

## 6. Decision and boundary

**GATE 0: NO-GO.**

Critical blockers still open:
1. Owner credential/bootstrap bindings absent; no Owner or owner_guard row; no active Admin.
2. Production schema remains 0028; auth generation, Admin–Member assignment, 50,000 cap, canonical symbol and complete batch retirement migrations are not live.
3. PR #170 has no independent formal review; private-repository Environment protection/plan entitlement is not verified.
4. Market rights/freshness and live post-deploy/public/auth/rollback acceptance remain open.

Production boundary: no public/auth source, Worker version/traffic, D1 schema/data, secrets, bindings, domain, users, balances, ledger, rounds, outcomes, settlements, or payment state changed. No production deploy, migration, restore, or provisioning occurred.

## 7. Next task

`G0-624-MARKET-REFERENCE-PROVIDER-RIGHTS-FRESHNESS-ACCEPTANCE-001` — continue the independent Market Reference provider, symbol/timeframe, rights, timestamp freshness, stale/error/fallback acceptance audit.
