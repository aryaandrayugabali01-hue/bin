# Run 666 — live Cloudflare, D1, batch-retirement, runner and market-rights recheck

**Timestamp:** 2026-12-31T18:33:44+07:00 Asia/Jakarta  
**Task ID:** `G0-666-EXACT-HEAD-RESTORE-RUNNER-RECOVERY-AND-OWNER-CUSTODY-RECHECK-001`  
**Mode:** production metadata/read-only SQL + GitHub exact-head CI retry + public provider-terms research. No production mutation.

## Authority
- Reopened `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (matches BOS authority).
- ZIP integrity: PASS; manifest: 64/64 hashes PASS.
- Root `README.md`, Master Plan, product decisions, 11 December revision notes, Admin Winrate specification, Gate 0 checklist, data invariants and QA/change-control docs re-read.
- BOS 19 December correction remains controlling for payout: `r=0.85–0.95`, step 0.01; `N=M×r`; `H=M+N`; total 1.85x–1.95x including stake. Admin Winrate remains separate 0–100% MENANG/KALAH distribution. 15 December amendment keeps PROBABILITY only, retires BATCH_QUOTA, stake 100–50,000 Koin, closed-loop non-cash, initial Member Koin 0, manual Admin provisioning, Top Up disabled.

## Repository and deployment identity
- Main HEAD: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Audit branch pre-run HEAD: `56a138950d3669a527838345f409dfd6a8f39a5e`.
- PR #170 candidate HEAD: `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`; Draft/open/unmerged; formal reviews=0; requested reviewers=0.
- Worker `biner`: deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100% traffic; fetched at `2026-12-31T11:33:29.315Z`.
- Domain: `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 metadata: version `production`; current bookmark available. A bookmark for `2026-12-08T17:00:00Z` is also available. No restore was executed.

## Owner custody — metadata only
- Cloudflare Worker secret binding names returned: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.
- No secret values were read.
- Production D1: Owner=0, owner_guard=0, active Admin=0; users aggregate=17. Koin accounts=0, Koin ledger=0, Koin policy versions=0.
- Candidate `scripts/check-owner-secrets.mjs` declares the three Owner names and fails closed with `OWNER_AUTH_MODE_NOT_CONFIGURED` when the live binding set and Owner state are as observed. Candidate Owner preflight regression tests cover bootstrap-only first claim, direct credential pair, missing/partial bindings, disabled Owner, invalid singleton state and secret-value non-access.
- Owner credential custody and the first authorized Owner claim remain unresolved. No provisioning or secret change was performed.

## Production D1 — SELECT-only schema evidence
- `d1_migrations` latest row: id 28, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- `koin_policy_versions` and `koin_rounds` retain legacy BATCH_QUOTA compatibility columns/checks.
- `koin_policy_config_only_winrate` blocks non-PROBABILITY Global policy inserts and batch fields on Per User policy.
- `koin_round_probability_only` blocks new non-PROBABILITY/batch-linked round inserts.
- `koin_policy_batches_no_delete` is present, but no production INSERT or UPDATE retirement guard exists on `koin_policy_batches`. Candidate migration `0040_retire_batch_quota_write_paths.sql` adds INSERT/UPDATE guards for batch records and immutable legacy policy guards; candidate file blob SHA `a19fc872eaea4a78093f18413eae0505c1d8e10b`. Migration 0040 is not live.
- `koin_round_validate_stake_bounds` currently allows 10,000–10,000,000 cents (100.00–100,000.00 Koin). Approved maximum is 50,000.00 Koin (5,000,000 cents); migration 0032 is not live.
- Settlement triggers enforce profit component 85–95 and total multiplier 18,500–19,500 basis points. This matches the 19 December correction.
- Read-only query metadata: `rows_written=0`, `changed_db=false`. No DML/DDL/migration was executed.

## Exact-head CI and isolated restore
- Re-ran failed jobs for Biner CI #52916636429, G0-537 #52916630320 and isolated production-snapshot restore #52916630321.
- Attempt 8: all three jobs completed failure before any workflow step. Job IDs: `163960476352`, `163960482358`, `163960491951`; all report `steps=[]`. All three job-log retrievals returned HTTP 404 `BlobNotFound`.
- The restore run was initially queued, then completed failure without steps. No production snapshot export, local restore, migration or acceptance test ran on attempt 8.
- Main CI #52756784966 remains the last evidenced green main run: 419/419 tests passed; deployment skipped.
- GitHub Status marked the 31 December Actions runner-start incident resolved at 00:19 UTC. However, the exact PR #170 candidate still failed before steps at 11:33 UTC. The specific repository/account dispatch cause remains BELUM DIKETAHUI; no runner-side root cause is inferred.

## Market Reference rights — official terms checked 31 December 2026
- Twelve Data terms: display to authorized users is governed by subscription tier/add-ons; external display/redistribution requires explicit rights via tier, add-on or separate written agreement; Free Tier data cannot be used commercially. Source: https://twelvedata.com/terms
- Binance Market Data Terms: commercial use of datasets requires a commercial license. Source: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- CoinGecko: paid commercial plans allow customer-facing display with attribution; redistribution/resale requires separate custom rights. Its API Terms also prohibit using the API for or to promote gambling. Whether BINER's closed-loop non-cash game falls within that contractual prohibition is BELUM DIKETAHUI and requires provider clarification before use. Sources: https://www.coingecko.com/en/api and https://www.coingecko.com/en/api_terms
- Kraken: public endpoints provide market data, but certain non-personal commercial uses of public market data require prior permission. Source: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- BINER's current provider entitlements, written approvals, attribution layout and classification under provider terms remain BELUM DIKETAHUI. Existing source coverage still does not meet the four exact symbols and five required timeframes.

## Public baseline
- Run 655 baseline remains accepted: 48/48 captures, 28/28 HTTP checks, 26/26 visual pairs.
- No fresh screenshot/HTTP result is inferred in this run.

## Change boundary
- No public/auth source, production Worker, D1, binding, secret, domain, user, balance, ledger, round or settlement changed.
- D1 `rows_written=0`; `changed_db=false`.
- No production deployment or migration.

## Decision
**GATE0_DECISION: NO-GO**  
**BACKUP_RESTORE_VERIFIED: NOT_VERIFIED**  
**WORKER_ROLLBACK_VERIFIED: NOT_VERIFIED**

Critical blockers remain: Owner custody and active Admin, D1 cap and BATCH_QUOTA table write retirement parity, current-head CI/restore/rollback acceptance, market provider rights/coverage, independent review and live release acceptance.

## Next exact task
`G0-667-OWNER-CUSTODY-AND-MARKET-RIGHTS-DISPOSITION-WITH-EXACT-HEAD-QA-RETRY-001`
