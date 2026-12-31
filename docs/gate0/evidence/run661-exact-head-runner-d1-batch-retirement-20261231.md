# BINER Gate 0 — Run 661 evidence

**Timestamp:** 2026-12-31T13:34:31+07:00 Asia/Jakarta

## Authority package

- File: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP CRC: PASS; 65 archive entries; 64 manifest files.
- README root is the highest authority inside the immutable package. BOS amendments of 15 and 19 December supersede only the exact conflicting decisions: PROBABILITY only, BATCH_QUOTA retired, Global 50.00%, stake 100.00–50,000.00 Koin, profit component 0.85–0.95, total return 1.85x–1.95x. No Koin/Rupiah conversion.

## Identity

- Repository: `aryaandrayugabali01-hue/bin`, private; main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Audit branch: `audit/gate0-v11`; pre-update head `1f2ae0036f0df58628fe237aa72361bc4a2a65fa`.
- PR #170 candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`; exact Run661 trigger commit/head `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`.
- Worker `biner`: version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `https://biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration 0028.

## Work performed

1. Rechecked PR #170 head and candidate workflow files. Candidate remains Draft/open, 199 commits and 62 files. PR #127 is merged.
2. Confirmed candidate snapshot workflow exposes Cloudflare credentials only in the read-only export step; install and local restore/test steps are token-free.
3. Appended Run661 trigger to existing `docs/gate0/evidence/run468-restore-rehearsal.trigger` on the existing QA branch. Commit: `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`.
4. The trigger started G0-537 #55 / run `52916630320`, snapshot restore #1147 / run `52916630321`, and Biner CI #5517 / run `52916636429` on the exact new head.
5. GitHub rerun API accepted all three retries. Subsequent jobs again failed before any step: `163826840623`, `163826847370`, `163826855687`. Step lists were empty and log retrieval returned 404 `BlobNotFound`; Biner deploy job skipped. No test, production export, migration or restore ran.
6. Official GitHub Status records the runner start-delay incident resolved at 2026-12-31 00:19 UTC. Later exact-head runs still failed before steps. Repository/account-level cause is BELUM DIKETAHUI. https://www.githubstatus.com/.
7. PR #170 formal review count is 0. Secondary GitHub identity `indrabli00-bot` has repository permission `none`. Branch-protection API read returned 403 `Resource not accessible by integration`; live environment reviewer settings remain BELUM DIKETAHUI.
8. Cloudflare Worker bindings contain Admin/Google secret names and D1 only; Owner secret names are absent. No secret values were read.
9. D1 read-only inventory found 24 application tables, migration 0028, Owner=0, owner_guard=0, active Admin=0, Koin accounts/ledger/rounds/policy versions/batches all 0. Direct query metadata: `changed_db=false`, `rows_written=0`.
10. Production INSERT triggers enforce PROBABILITY-only for policy versions and rounds, but the batch table has only a no-delete trigger; INSERT/UPDATE retirement guards from migration 0033 are absent. Stake cap trigger still allows 100,000.00 Koin; main migration 0032 sets 50,000.00. Migration 0031 requires an active Admin/Owner actor; current production has neither.
11. Current main CI #5320 / run `52756784966` remains PASS at 419/419. This is not exact-candidate acceptance.

## Gate 0 decision

**GATE0_DECISION: NO-GO.** Critical gaps remain: exact candidate CI/restore never executed, Owner custody/first Admin/Global seed not accepted, production stake cap and batch-table retirement guards not in schema, independent reviewer and live environment protection unverified, market provider/entitlement/freshness and rollback/live acceptance incomplete.

## Production boundary

No public/auth pages, Worker deployment, D1 schema/data, secrets, bindings, domain, traffic, users, balances, ledger, rounds or settlements were changed. All D1 operations were SELECT-only; `changed_db=false`, `rows_written=0`.

## Next exact task

G0-662: obtain independent human review and verified production-environment protection; resolve runner dispatch/account access; rerun exact-head Biner CI, G0-537 and isolated restore until the test steps execute and pass; continue Owner/Global-50 and production schema parity acceptance.

## Market provider and licensing addendum

- Current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` uses Kraken/Binance/CoinGecko 24-hour tickers only, with PAXG/BTC/ETH/BNB/SOL/XRP/USDT, 5-second TTL and 60-second maximum stale fallback. It does not implement the four required Member instruments and five timeframes.
- Twelve Data docs support XAU/USD, EUR/USD, and 1min/5min/15min/30min/1h intervals. Customer-facing external display requires Venture/Enterprise; redistribution requires Enterprise+ or separate rights; non-US and exchange permissions may be additional. Exact BTC/USDT and ETH/USDT pair availability and BINER account entitlement remain BELUM DIKETAHUI.
- Binance market-data terms limit the default licence to non-commercial use and require a separate written enterprise licence for commercial use. CoinGecko paid plans permit customer-facing display with attribution; redistribution/white-label requires custom rights. Kraken requires prior permission for certain non-personal commercial uses of public market data. BINER's executed licences/plan entitlements remain BELUM DIKETAHUI.
- Market Reference is visual-only and does not feed round outcome.
- Sources: https://twelvedata.com/pricing-business ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://support.twelvedata.com/en/articles/12520817-forex-api-v2 ; https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices ; https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf ; https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses ; https://docs-legacy.kraken.com/api/docs/guides/global-intro/ .

### Run661 GitHub Status interpretation correction (2026-12-31T13:36+07:00 Asia/Jakarta)

The official GitHub Status page currently shows All Systems Operational and marks the Actions runner start-delay incident resolved at 00:19 UTC. Its 00:11 UTC update explicitly said the backlog had cleared on all but one partition and some jobs could still have delayed starts. The BINER run-to-partition mapping is not exposed by the available connector. Therefore the repeated zero-step failures cannot be attributed specifically to repository/account configuration; the exact cause and partition remain **BELUM DIKETAHUI**. This corrects any earlier shorthand that implied a repository/account-level cause. Source: https://www.githubstatus.com/.

## Atomic GLOBAL pause provenance check

- PR #103 is CLOSED / unmerged. The atomic fix is already in current main via commit `ab4c068338c2aa26f6c3dc43237b832b1d53afc3`; comparing this commit to current main returns main ahead by 14, behind by 0, so the fix is an ancestor of main.
- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` uses D1 `batch([update,audit])` for `POST /api/admin/koin/pause` (lines 444–451) and includes `koin_policy_control.is_paused=0` in the round INSERT predicate (lines 269–279). This is the required atomic Global pause and race guard.
- No PR #103 cherry-pick or merge is needed; this item is source-verified PASS.

### Run 661 — legacy wallet/payment footprint counts

A further read-only count pass found zero rows in legacy `wallets`, legacy `ledger`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `koin_admin_operations`, and `user_notifications`. All seven queries were SELECT-only; D1 Studio reported rowsWritten=0. The separate Koin account, Koin ledger, round and policy counts also remain zero. This proves no stored legacy payment/trading activity in those tables at this snapshot; it does not remove the legacy schema. Production schema/migrations remain unchanged.
