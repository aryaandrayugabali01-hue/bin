# Run 480 — D1 production, Worker, candidate CI, public retrieval and market-source recheck

**Timestamp:** 2026-12-24T20:22:08+07:00 (UTC 2026-12-24T13:22:08Z)  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive validation:** `unzip -t` PASS; 65 entries.

## 1. Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this run: `audit/gate0-v11` at `4c9df6af8a9d9bda72707f8000ec6fa6f87764dc`.
- Worker: `biner`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare architecture was read-only and returned the custom domain, D1 binding and existing cron trigger. No deployment, binding or traffic change occurred.

## 2. Production D1 — SELECT-only verification

Read-only SQL inspected `sqlite_master`, `d1_migrations`, table-valued `pragma_table_info`, aggregate counts and trigger definitions.

- Applied migration high-water mark: **0028** (`0028_winrate_multiplier_contract.sql`).
- Application tables: **24**.
- `users.auth_epoch`: absent; `sessions.auth_epoch`: absent.
- `admin_user_assignments`: absent.
- `owner_guard`: 0 rows; production roles: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner.
- `koin_policy_control`: one row, `is_paused=0`; `koin_policy_versions`: 0 rows.
- `koin_accounts`: 0; `koin_ledger`: 0; `koin_rounds`: 0; `koin_policy_audit`: 0; `koin_policy_batches`: 0.
- Legacy `wallets`: 18 rows. No wallet amounts or personal records were selected.
- Stake trigger still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin); approved upper bound is 5,000,000 cents (50,000.00 Koin).
- `koin_policy_batches` has only `koin_policy_batches_no_delete`; no INSERT or UPDATE retirement trigger is present.
- The Global policy trigger rejects non-PROBABILITY / batch-size writes, and the round trigger rejects non-PROBABILITY or batch references. However, legacy batch schema remains and direct batch-table INSERT/UPDATE is not guarded.
- Round symbol CHECK still contains legacy `.vxc` symbols. Production parity with the approved reference catalog is not demonstrated.

Every D1 response reported `rows_written=0` and `changed_db=false`. No DDL, DML, migration or provisioning was executed.

## 3. Owner/auth QA candidate and workflow security

- PR #170 remains **Draft / open / unmerged**.
- QA branch `qa/gate0-owner-auth-clean-main-20261224-run468` is at exact candidate head `406af69609ba0d32a52e94439fcb9a07d5fc7442`, based on current main.
- Biner CI run `51587208446` completed SUCCESS on that exact head.
- Production snapshot restore run `51587199599` completed SUCCESS on that exact head; the restore was to isolated local D1 and the deploy job was skipped. The PR record reports 477 passed, 0 failed.
- P1 finding about job-scoped Cloudflare credentials was remediated. Source inspection confirms the token is scoped only to the read-only production-export step; the workflow test asserts job scope and dependency-install step do not contain Cloudflare token variables.
- GitHub formal review endpoint returned an empty array. The security finding comment is not a formal independent review; separate human approval is still absent.

These QA results do not change production schema or prove production Owner/auth parity.

## 4. Public HTTP retry

Direct web retrieval was attempted for `/`, `/robots.txt`, `/sitemap.xml`, `/api/health` and `/api/config`. All returned an inaccessible-URL retrieval error and no HTTP status. This is not evidence of site downtime. Browser Rendering remains rate-limited from the Run 479 HTTP 429 retry window; current screenshot/visual comparison evidence is still incomplete.

## 5. Official Market Reference source review

Official Twelve Data pages were rechecked on 2026-12-24:

- Forex API v2 describes EUR/USD and XAU coverage and intraday candle intervals from 1 minute to 1 month: https://support.twelvedata.com/en/articles/12520817-forex-api-v2
- Commodity and Forex exchange pages show XAU/USD and EUR/USD trial symbols and intraday intervals from 1 minute to 8 hours: https://twelvedata.com/exchanges/commodity?group=reference and https://twelvedata.com/exchanges/physical_currency?group=reference
- Twelve Data's reference-data guide says the public catalog is not equivalent to plan entitlement: https://support.twelvedata.com/en/articles/5620513-how-to-find-all-available-symbols-at-twelve-data
- Current Terms limit external display/redistribution to what the subscription tier, add-on or separate written agreement expressly permits: https://twelvedata.com/terms
- Individual pricing is described as personal/internal use; showing data to app users/public requires the business-use plan: https://twelvedata.com/pricing

The provider's commodity marketing page also states no additional licensing for commodity data, while the general Terms/Pricing pages impose external-display restrictions. This public-documentation scope conflict and missing account-specific entitlement require written provider/account evidence. Exact BTC/USDT and ETH/USDT entitlement, BINER freshness threshold, stale/error fallback and approved external-display rights remain **BELUM DIKETAHUI**. Market data remains visual-only.

## 6. Decision

**GATE 0: NO-GO.** Critical blockers remain production Owner/bootstrap/auth_epoch/assignment parity, 50,000 Koin cap, complete batch-table retirement, public screenshot/visual baseline, exact Market Reference entitlement/freshness, formal independent security review and full live acceptance.

No public/auth page, production Worker, D1, balance, ledger, round, settlement, user, secret, domain, binding or traffic was changed.
