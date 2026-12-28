# Run 481 — current authority, production D1, QA, public screenshots and market licensing recheck

**Timestamp:** 2026-12-24T21:30:30.113+07:00 (Asia/Jakarta; UTC 2026-12-24T14:30:30.113Z)  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive:** 65 entries; `unzip -t` PASS.

## 1. Repository and deployed identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`, head `8b6b769786310653c8a0b8880817e97bc54d2e6b` before this addendum.
- Audit branch Biner CI run **#2967 / 51594632058**: SUCCESS on the exact audit head. Restore workflow #314 / 51594632048: SKIPPED.
- Cloudflare Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare Worker architecture was read-only. No Worker deployment, binding, route, schedule or traffic change occurred.

## 2. Production D1 — SELECT-only verification

The Cloudflare D1 read-only query view rechecked the production database:

- Latest applied migration: `0028_winrate_multiplier_contract.sql`, applied at `2026-12-15 04:30:11`.
- User roles: 1 ACTIVE Admin, 11 ACTIVE Members; no Owner role row.
- `owner_guard`: 0 rows.
- `koin_accounts`: 0; `koin_ledger`: 0; `koin_rounds`: 0; `koin_policy_versions`: 0; `koin_policy_audit`: 0.
- `koin_policy_batches` has only `koin_policy_batches_no_delete`. Production INSERT/UPDATE retirement guards are absent.
- Every query returned `rows_written=0`; no write statement, DDL, DML or migration was executed. `changed_db=false`.

## 3. Candidate migration/source evidence

Read-only source inspection of PR #170 candidate branch `qa/gate0-owner-auth-clean-main-20261224-run468`, exact head `406af69609ba0d32a52e94439fcb9a07d5fc7442`:

- `0031_seed_global_winrate_50.sql` seeds a single Global 50.00% PROBABILITY policy only when an ACTIVE Admin exists and appends the initial audit event.
- `0032_koin_max_stake_50000.sql` constrains new rounds to 100.00–50,000.00 Koin (integer cents 10,000–5,000,000).
- `0033_retire_batch_policy_writes.sql` blocks batch-policy INSERT/UPDATE and enforces PROBABILITY-only policy writes.
- `0040_retire_batch_quota_write_paths.sql` additionally blocks policy and round INSERT/UPDATE paths that carry batch fields, blocks batch-table INSERT/UPDATE/DELETE, and makes legacy BATCH_QUOTA policy rows immutable.
- `0035_auth_session_generation.sql` adds `auth_epoch` to users/sessions; `0039_admin_user_assignments.sql` creates exclusive Admin–Member assignment and associated guards.
- These migrations are candidate/QA source only. None is applied to production.

## 4. PR and QA status

- PR #127 is MERGED; merge commit `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`. Its body pins the 15/19 December BOS product amendments and explicitly does not authorize production deployment or migration.
- PR #170 remains Draft/open/unmerged at `406af69609ba0d32a52e94439fcb9a07d5fc7442`, based on current main.
- PR #170 exact-head Biner CI #2950 / run `51587208446`: SUCCESS. Production-snapshot restore #310 / run `51587199599`: SUCCESS on isolated local D1; 477 regression tests passed; deploy skipped.
- The P1 job-scoped Cloudflare token finding has been remediated: the credential is scoped to the read-only export step and regression assertions cover job/install-step scope.
- Formal PR review submissions remain empty. The remediation comment is not an independent review event; separate human review is still required. PR #170 remains unmerged.

## 5. Public baseline — persisted screenshot hashes

The existing audit branch contains eight persisted SVG screenshot artifacts. SHA-256 was computed over the exact decoded repository file bytes:

| Screenshot | Bytes | SHA-256 |
|---|---:|---|
| `run465-admin-login-1440x900.svg` | 311,406 | `4760c00619aadfe38935a71c2e60b9b51862a7a7675f1d27cf2cab8fab68402f` |
| `run465-owner-login-1440x900.svg` | 333,158 | `88bf94161761def3cf324497f39db9787f3c84874449884c081f2b902ce882ef` |
| `run465-public-privacy-1440x900.svg` | 682,618 | `96a11aa5f1be7ec463c96f97c999beb13183f0c39756b78afd3a0170c88e263f` |
| `run465-public-root-1440x900.svg` | 34,846 | `9adaa334c3736fff80c45edb65d01fe9ef55882cb98c38cc0d3c61d5ea6e56b2` |
| `run465-public-root-390x844.svg` | 29,413 | `b5f37ab2ca6b0b5ea56a0096953b62e37741c199d8346f3385c4d908ea8ea47b` |
| `run465-public-root-loaded-1440x900.svg` | 778,685 | `b6f2db69f465b618ac6c80ab9235fe4a07e835b7671b04077d191414185662e0` |
| `run465-public-root-loaded-390x844.svg` | 332,184 | `488ba74a6d68309ab0b446365df9e0065cec3887b38b7678f7e56c97e37d2224` |
| `run465-public-terms-1440x900.svg` | 659,420 | `3706770cfaa65441cdc07ae54e09231582761a4286358bfb20a25607939b2ed4` |

Run 478 Browser Rendering evidence records HTTP 200 for `/`, `/index.html`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/admin`, `/owner`, `/admin/login`, `/owner/login`, `/favicon.svg` (final 200 after redirect), and `/manifest.webmanifest`; `/mou/{uuid}` returned 410 and `/not-found` returned 404. Public GET APIs `/api/health`, `/api/config`, and `/api/market` returned 200 in that run.

A fresh web retrieval retry in Run 481 for `/`, `/privacy`, and `/terms` returned an inaccessible-URL error without an HTTP status. This is not evidence of site downtime. Remaining gaps: persisted screenshots for the complete route set, 360/430 viewport captures, current public smoke retry, and same-viewport visual/pixel comparison. Public baseline remains NO-GO.

## 6. Market Reference — current official terms recheck

Official Twelve Data pages checked on 2026-12-24:

- Terms of Use: https://twelvedata.com/terms — external display/redistribution must be expressly authorized by subscription tier, add-on or separate written agreement.
- How you can use the data: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data — Venture/Enterprise for external use; Enterprise+ for redistribution.
- Individual pricing: https://twelvedata.com/pricing — individual plans are internal-use only; data shown to app users/public requires a business plan.
- Business pricing: https://twelvedata.com/pricing-business — external display plans remain subject to exchange licensing.
- Forex API v2: https://support.twelvedata.com/en/articles/12520817-forex-api-v2 — lists EUR/USD and precious metals including XAU; intraday intervals from 1 minute to 1 month.

Public documentation supports a possible coverage path for XAU/USD and EUR/USD but does not prove account-specific entitlement. Exact BTC/USDT and ETH/USDT access, applicable exchange permissions, account plan, external-display rights, BINER timestamp/freshness thresholds, stale/disconnect/rate-limit handling and fallback remain BELUM DIKETAHUI. No provider account, credential, API key, Worker secret or market-data code was changed. Market Reference remains visual-only and cannot influence outcome, payout or Koin value.

## 7. Decision and change boundary

**GATE 0: NO-GO.**

Critical blockers remain:
1. Production D1 is 0028; Global 50% seed, 50,000 Koin cap and batch INSERT/UPDATE retirement guards are not live.
2. Production Owner/owner_guard, auth_epoch and Admin–Member assignment are absent.
3. Worker v89 has not been proven at candidate source/schema parity; v89 is not the approved rollback target after auth/assignment migrations.
4. Public route/screenshot coverage and same-viewport visual comparison remain incomplete.
5. Market Reference entitlement, exact symbols, freshness and UI integration remain unverified.
6. PR #170 lacks formal independent human security review.
7. Live acceptance and production rollback/change-control evidence remain incomplete.

No public/auth page, production Worker, D1, balance, ledger, round, settlement, user, secret, domain, binding or traffic was changed in this run.

**Next exact work:** obtain independent security review for PR #170; complete the remaining public screenshot/visual comparison evidence; close Market Reference entitlement/freshness; then re-evaluate production parity and rollback acceptance. No functional round/ledger/schema/provisioning operation is authorized while Gate 0 remains NO-GO.


## 8. Direct Worker version metadata and workflow token-scope verification

Cloudflare's read-only Get Worker Script Version API confirmed version 89 metadata: created `2026-12-15T04:30:15.055542Z`, source `wrangler`, handlers `scheduled` and `fetch`, script etag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`. Active secret binding names are `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; no Owner bootstrap binding is present. Secret values were not read.

PR #170 candidate workflow blob `15656c9642159c4798d8f2b37a8e117c9f1db2ec` was inspected directly. The Cloudflare token is absent from job-level environment and dependency-install steps, and present only on the read-only production snapshot export step. Regression test blob `eedef5e8c974e9eda775419b9b6cd1c07bbec7e1` explicitly asserts that scope. This verifies the QA candidate's P1 remediation; production/main remains unchanged until the reviewed candidate is accepted.


## 9. Deployed Worker v89 bundle provenance

The Cloudflare Worker Script Content v2 endpoint was read directly for the active `biner` script. The returned multipart bundle contains `index.js` only: **1,204,895 bytes**, SHA-256 `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`. This exactly matches the digest pinned by the PR #170 deployed-artifact verification script.

GitHub deployment workflow run #1232 / `49463356231` is SUCCESS on source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; its workflow records the active Cloudflare version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`. Thus Worker v89 source provenance is now evidenced, not merely inferred from a stale run summary.

The deployed source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` differs from current main `242fe22363af465aa926dbb27acfd1e89f68d711`. Production parity remains NO-GO. PR #170's exact-head rollback test proves v89 is not a safe rollback target after auth_epoch and Admin–Member assignment migrations; the schema-aware candidate is the QA rollback target only.


## 10. BOS payout correction reconciliation

The active 19 December BOS correction is applied over the immutable 11 December ZIP wherever the exact payout term conflicts: profit component `r=0.85–0.95` inclusive in `0.01` steps; `N=M×r`; `H=M+N`; total return 1.85x–1.95x including stake. Admin effective Winrate remains a separate server-side MENANG/KALAH distribution percentage, not a payout factor. Production settlement trigger currently enforces `win_profit_percent` 85–95 and total multiplier 18,500–19,500 basis points. No 0.89 lower bound was restored.


## 11. Direct deployed v89 Member UI contract inspection

The same deployed v89 bundle was searched read-only after its SHA-256 was verified:

- Member Log contains a clickable `data-koin-log-detail="topup"` action labelled “Pratinjau Detail Top Up”; a `koin-topup-detail` route and `memberKoinTopUpDetailView()` renderer are present. This is not the approved inert “Segera Hadir” placeholder.
- Deployed Member Arena symbols are `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, and `XAGUSD.vxc`, not the four approved Member symbols.
- Current main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9` instead maps the Member render allowlist to v1.1 Member views, uses the four approved symbols, and renders Top Up as a disabled “Segera Hadir” button. Its Member chart remains an explicit unconnected visual placeholder.
- Current main `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` is still a legacy Binance/Kraken trade feed (PAXG/BTC/ETH/BNB/SOL/XRP and legacy intervals); it is not a validated Member Market Reference adapter.

This confirms a production Worker/UI parity defect, not merely an unknown. No source, deployment, public page, D1 or account data was changed.


## 12. Browser Rendering API retry

A direct Cloudflare Browser Rendering screenshot API request for `https://biner.my.id/` at 390×844, DPR 1 returned HTTP 429 (Ray ID `a6f05f90bb722c47-SJC`) with `Retry-After: 33446` seconds. No screenshot was produced. The retry is deferred until the provider's stated window expires; repeated attempts before then are expected to be rejected. Existing Run465 screenshot artifacts and Run478 route smoke evidence remain valid historical evidence, but same-viewport current comparison is still open.
