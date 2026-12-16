# Run 224 — live Worker, D1 contract, PR #102 and restore-path reconciliation

**Task ID:** G0-RUN-224-READONLY-RECONCILIATION  
**Timestamp:** 2026-12-16T02:24:53.222+07:00 (Asia/Jakarta)  
**Mode:** Production control-plane metadata + D1 SELECT-only; no mutations.

## 1. Authoritative package

- File: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP integrity: PASS.
- `MANIFEST.json`: 64/64 file hashes PASS.
- Active root authority read: `README.md`; supporting master plan, final product decisions, 11 December revision, Admin Winrate specification, Gate 0 checklist, data/API contract, WBS and QA/change-control templates were reopened. `99_ARSIP_NON_AKTIF` was not used as an instruction source.

## 2. Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch: `audit/gate0-v11`; pre-run head `eb86006079619e8527b749058c990e152dab6cad`.
- Worker `biner`: active version number **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Version script ETag: `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Exact Git commit that produced active Worker v89: **BELUM DIKETAHUI**. Version metadata exposes the script ETag and upload/deployment metadata, not a repository commit annotation.
- Secret names visible on active v89: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No values were read. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the active version's binding list.

## 3. Production D1 read-only snapshot

- Database: `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare metadata: `version=production`, `num_tables=24`, `file_size=438272`, region `APAC`.
- D1 Studio catalog lists 24 application tables. Applied migration history has **28** entries; latest is `0028_winrate_multiplier_contract.sql`. Migrations 0029/0030 are not applied to production.
- Row counts: `koin_accounts=0`; `koin_admin_operations=0`; `koin_ledger=0`; `koin_policy_versions=0`; `koin_policy_audit=0`; `koin_policy_batches=0`; `koin_rounds=0`; `owner_guard=0`; legacy `wallets=18`.
- `koin_policy_control` contains one singleton row: `is_paused=0`, empty reason, `updated_by=NULL`, timestamp `2026-12-15T02:12:53.627Z`. This control row does not constitute an effective Global Winrate policy because `koin_policy_versions` is empty.
- All queries were SELECT-only. D1 tool metadata reports `rowsWritten=0`; no DDL/DML, export, migration, provisioning or restore was executed. `changed_db=false`.

## 4. Active source and database contract mismatch

- Current main `src/koin-engine.js`, blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`, line 137 hardcodes `distributionMode: 'PROBABILITY'` and `batchSize: null`; the active resolver contains no `BATCH_QUOTA` implementation.
- Production trigger `koin_policy_config_only_winrate` rejects Global policy inserts unless mode is PROBABILITY.
- Production trigger `koin_round_probability_only` rejects non-PROBABILITY rounds, any batch ID/position, and payout snapshots outside the current 1.85x–1.95x total contract.
- Migration `0026_koin_round_stake_limits.sql`, blob `9e76a7eb5a0930d7c73fba34c1f81ab8fb265ddd`, enforces 100.00–100,000.00 Koin per round. This range is not specified by the active ZIP.
- Migration `0027_koin_payout_factor_range.sql`, blob `c7e9ed8881c2e50643d6832d5d514cd25674a9a1`, retains 85–95% winning profit.
- Migration `0028_winrate_multiplier_contract.sql`, blob `424607f5f8ba7c0cb1789a495315a70882dbb9f1`, and live triggers enforce 85–95% profit / 1.85x–1.95x total. The active ZIP requires 89–95% profit / 1.89x–1.95x total.
- Table CHECK constraints retain BATCH_QUOTA enum branches, but engine and active triggers reject the mode. Table-level allowance is not runtime support.
- No functional/schema changes were made because Gate 0 is not GO.

## 5. Owner security candidate and CI

- PR #102: OPEN, unmerged, non-draft; base `main` at `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; head `security/owner-guard-final-mainline-20261215` at `e5d20905b4afb343ba25251f740536b5328be3a2`.
- GitHub review submissions: 0. Inline review threads: 0. Requested reviewers: none.
- Exact-head Actions run `49572372514` / job `152641086623`: SUCCESS; full 30-migration isolated local D1 history PASS; `npm run check` PASS; `npm test` 364/364 PASS. Production Worker deployment job `152643723992`: SKIPPED.
- Candidate source includes Owner singleton guard, Member-session + bootstrap-key first initialization, atomic guard/role/session/audit batch, origin/Fetch Metadata checks and dual-scope login rate limiting.
- Candidate branch also adds `confirm_production_export` default false to the manual restore workflow. This candidate-only change is not active on main or Worker v89.
- Independent human security review remains outstanding. The automation did not submit a review as a substitute for a human reviewer.

## 6. Production snapshot-to-local restore path

- Current main workflow `.github/workflows/biner-gate0-production-restore.yml`, blob `df7a3c8cf034fc1b1aa85f40b2aa85fa9297c813`, is `workflow_dispatch` only. It currently has no explicit `confirm_production_export` input; it exports production, restores into local D1, applies local migrations, verifies and deletes temporary SQL files.
- Current main verifier `scripts/verify-restored-production-d1.mjs`, blob `764c66a4cc4e3261c8e946bd18b5c75d27fa9c5f`, expects 30 migrations and a Global policy after local migration.
- PR #102 candidate changes this workflow to require explicit export confirmation, restore an exact local clone without applying migrations to that clone, and compare source/restored schema and table-content hashes. Its separate CI job already verifies clean local 30-migration history.
- Connected GitHub actions available in this run expose workflow-run reads and reruns, but no workflow-dispatch action. The workflow was not dispatched. No production export or local production-snapshot restore was performed.
- Cloudflare official D1 docs: export can block other database requests while running and requires D1 Write permission; Time Travel restore overwrites the database in place. Therefore no direct production export/restore was attempted from this run. References: https://developers.cloudflare.com/d1/best-practices/import-export-data/ and https://developers.cloudflare.com/d1/reference/time-travel/ (Time Travel page last updated 2026-12-08).

## 7. Public baseline and access

- Direct web retrieval attempts for `/`, `/api/health`, `/api/config`, and `/api/market` returned tool-level “not accessible” errors. These are not HTTP statuses and are not evidence of an origin outage.
- No new screenshot or public route result is claimed in this run. The existing Run 222 route/asset checks and six matched pixel-diff comparisons remain the latest evidence; public baseline stays PARTIAL because positive MOU flow and complete provenance/coverage are unresolved.

## 8. Gate 0 decision and change boundary

**Overall Gate 0: NO-GO.**

Critical blockers still include: active ZIP versus source/trigger distribution and payout mismatch; no provisioned Koin accounts, ledger or effective Global policy; no Owner/guard and missing active bootstrap/control secret names; PR #102 without independent human review; no production-snapshot local restore rehearsal; exact Worker source commit mapping unknown; public baseline remains partial.

No public/auth source, production Worker, D1, balance, ledger, round, settlement, user, session or secret was changed. No production deployment. D1 reads only; `rowsWritten=0`; `changed_db=false`.

## 9. Next exact work

1. Continue the independent static security review of PR #102 and obtain a real independent human review before merge/release; do not represent CI as a security review.
2. Use the existing manual restore workflow only through an authorized dispatch path after its production-export confirmation control is present and the export impact is accepted; restore only to isolated local D1.
3. Keep Gate 0 NO-GO until active ZIP contract mismatches, Owner readiness, market reference, public baseline, source/deployment mapping and recovery evidence are resolved. No functional or production mutation is authorized by this report.


## 10. Run 224 follow-up — targeted Owner/auth hardening and guard schema

- Targeted review of PR #102 found that managed-Admin account lookup was executed before the atomic IP + username rate-limit admission. Although PBKDF2 was already deferred, unauthenticated requests could still issue the indexed user lookup before throttling.
- Candidate-only fix on PR #102: compute whether a managed lookup is needed, perform the atomic dual-key limiter first, and only then calculate the managed identifier and query the account. Source commit `e2e9ea197b6648727c6cefc903ca3cec7c12320d`; updated source blob `6c7ddf50ffc1713b1200e24cf405fe7137bf9dd4`.
- Regression test now verifies a rate-limited request returns 429 before managed-account lookup and PBKDF2; existing unknown/known credential cases assert admission precedes lookup and password verification. Test commit `89960878e6005be5d49d873b7c9e4786f0fbe74a`; test blob `e8e50057534cd6635f82d95cf79bc9507d8e1d6b`.
- Exact-head Actions run `49627742470` was IN_PROGRESS at capture; isolated 30-migration history passed, validation step was still running. No CI pass is claimed until completion.
- Fresh production `owner_guard` DDL: singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1), owner_user_id TEXT NOT NULL REFERENCES users(id), created_at timestamp; no table-specific triggers. It guarantees at most one guard row and FK integrity, while the candidate application logic must enforce role=owner and one active Owner identity. Current table row count remains zero.
- Fresh D1 Time Travel bookmark GET succeeded. No restore was performed. All D1 reads remained SELECT-only with rowsWritten=0.
- Evidence source: Cloudflare D1 Studio catalog/metadata and GitHub exact-head PR/source reads. No production or public mutation.


## 11. Run 224 follow-up — deployed Worker content and Market Reference proof (2026-12-16T02:32:46.000+07:00)

### Deployed Worker source content

- Cloudflare GET `/accounts/{account_id}/workers/scripts/biner/content/v2` returned the active script multipart content (2,570,866 characters). Version ETag remains `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Critical runtime functions in the deployed bundle match current main `src/index.js` source signatures: `currentUser` (main line 82), `controlLogin` (line 344), Owner route cookie selection (line 593), and Owner bootstrap handler (line 651). This is partial source-to-deployment corroboration, not a full reproducible build/commit proof; exact source commit remains BELUM DIKETAHUI.
- Deployed `currentUser` does not query `owner_guard`. `routeApi` selects `biner_owner_session` for every `/api/owner/*` route, including `/api/owner/bootstrap`; therefore a first-time Member session cannot reach the bootstrap handler. The handler then performs guard insert, user-role update and audit as separate writes rather than one atomic batch. Active Worker bindings also lack `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, and `OWNER_PASSWORD`. With Owner and guard counts at zero, first Owner initialization/login is not operational.
- Deployed `controlLogin` still uses the old IP-only check and does managed-account lookup/password verification before its later rate-limit write. PR #102 candidate moves lookup and PBKDF2 behind atomic IP+username admission.
- Active bundle contains no `BATCH_QUOTA`, `isValidBootstrapKeyFormat`, or candidate Owner guard error identifiers; PR #102 security fixes remain undeployed.

### Market Reference

- Current main `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`: ticker providers are Kraken → Binance → CoinGecko. Kraken requests PAXGUSD/XBTUSD/ETHUSD/BNBUSD/SOLUSD/XRPUSD; Binance requests PAXGUSDT/BTCUSDT/ETHUSDT/BNBUSDT/SOLUSDT/XRPUSDT; CoinGecko uses pax-gold/bitcoin/ethereum/binancecoin/solana/ripple with USD.
- Ticker snapshot requires PAXG, BTC, ETH, BNB, SOL, XRP and maps every base to a USDT symbol. PAXG is a gold proxy, not exact XAU/USD; EUR/USD is absent. Ticker cache TTL is 5 seconds, maximum stale cache 60 seconds, provider request timeout 5 seconds. If all providers fail and cache exceeds 60 seconds, API returns `MARKET_DATA_UNAVAILABLE` (503).
- Chart helper `getLiveTradeMarketData` accepts PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; GOLD maps to PAXG proxy. `TRADE_INTERVALS` supports 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; 30m is absent. Chart requests use Binance then Kraken, 5-second cache and 60-second stale fallback, with 7-second provider timeout.
- `src/index.js` imports only `getLiveMarketSnapshot`; `GET /api/market` returns the ticker snapshot, not candle data. No caller for `getLiveTradeMarketData` was found in the main source search. The legacy `/api/market?symbol=...` path is classified by `isLegacyFinancialApiRoute` (main line 437).
- `src/ui.js` `memberKoinHomeView` and `memberKoinArenaView` (around lines 5034 and 5053) render BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as placeholders; each quote is “—” / “Feed visual belum tersedia” or “Market Reference belum tersedia”, and the Arena chart says the reference chart is not available. Thus required Member symbols are shown but not populated from the live feed.
- The required timeframe 30m and exact EUR/USD/XAU/USD feeds are not available to the Member Arena. The existing market API is visual-only and is not read by the Koin outcome engine. Market Reference acceptance remains NO-GO.

### PR #102 CI closeout

- PR #102 latest head: `89960878e6005be5d49d873b7c9e4786f0fbe74a`.
- New security fix: source commit `e2e9ea197b6648727c6cefc903ca3cec7c12320d`; regression test commit `89960878e6005be5d49d873b7c9e4786f0fbe74a`.
- Exact-head Actions run `49627742470`: validation job SUCCESS; 30 local D1 migrations PASS; `npm run check` PASS; `npm test` **365/365 PASS, 0 fail, 0 skipped**. New blocked-login regression passes. Production Worker deploy job SKIPPED.
- PR remains OPEN/unmerged, with no independent human review. No production deployment.
