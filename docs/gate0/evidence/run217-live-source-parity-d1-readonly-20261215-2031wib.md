# Run 217 — live Worker source parity and production D1 read-only reconciliation

**Captured:** 2026-12-15T20:31:42+07:00 (Asia/Jakarta).  
**Mode:** production read-only; audit branch only; no production mutation.

## 1. Authoritative package and repository identity

- Package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- Root README and active 00_PANDUAN documents reopened.
- `MANIFEST.json`: 64/64 declared files passed byte-length and SHA-256 verification.
- Main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Existing audit branch before this run: `audit/gate0-v11` at `c5f985f996ea9277eb9592a5bb0fbf6f0f6ae0e7`.

## 2. Active Worker and deployed-source comparison

Cloudflare API read-only inspection confirms:

- Worker: `biner`, active version **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`, 100% traffic.
- Binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Previous version 88 remains listed; no rollback was executed.
- Worker source map was downloaded through the Cloudflare read-only Script API. Git blob comparisons:
  - `src/index.js`: deployed blob `10ba2752bc426e1678fba64361c849df13e9471e` = main blob; exact match.
  - `src/market-data.js`: deployed blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` = main blob; exact match.
  - `src/koin-engine.js`: deployed blob `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` ≠ main blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`.
- A line-by-line comparison found exactly one differing line in the 548-line `src/koin-engine.js` source:
  - Main line 205 accepts `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`.
  - Deployed version 89 line 205 still accepts `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`.
- Exact commit corresponding to deployed Worker version remains **BELUM DIKETAHUI**. No version deployment or code upload was performed.

## 3. Production D1 metadata and aggregate counts

- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production/APAC, 24 tables, 438,272 bytes.
- Applied migration history: 28; latest `0028_winrate_multiplier_contract.sql`.
- Aggregate counts only (no personal records read):
  - users 4; Owner users 0; `owner_guard` 0; sessions 3.
  - legacy wallets 18; legacy ledger 0; deposit requests 0; withdrawal requests 0.
  - Koin accounts 0; Koin ledger 0; Koin admin operations 0.
  - policy versions 0; policy controls 1; policy audit 0; policy batches 0; rounds 0; idempotency requests 0.
  - notifications 0; audit logs 10; auth attempts 0; auth identities 3.
- Production reads were SELECT/metadata only. D1 query metadata reported `rowsWritten=0`; no DDL/DML/migration/provisioning was issued, so `changed_db=false`.

## 4. Confirmed schema and source contract mismatches

Production `sqlite_master` confirms:

- `koin_policy_config_only_winrate` requires Global distribution mode `PROBABILITY` and NULL batch size.
- `koin_round_probability_only` rejects `BATCH_QUOTA`, batch ID/position, and snapshots outside the current payout contract.
- `koin_round_validate_settlement` enforces winning profit 85–95% and total multiplier 1.85–1.95.
- Main `src/koin-engine.js` hardcodes `distributionMode: 'PROBABILITY'`, rejects Admin request fields `distributionMode`/`mode`/`batchSize`, and uses 85–95% payout.
- Main code imposes 100.00–100,000.00 Koin stake bounds; the active ZIP does not specify those bounds.
- Main migration 0029 seeds a 50.00% Global policy; the active ZIP does not specify an initial Global percentage.
- Main migration 0030 changes the symbol contract but does not resolve the BATCH_QUOTA or payout mismatch. Production D1 remains at migration 0028, so 0029/0030 are not applied.
- Materialized Koin balance columns are `koin_accounts.available_cents/reserved_cents`; append-only `koin_ledger` records deltas and post-event balances. The production Koin account/ledger tables are empty.

## 5. Market-reference audit revalidation

Main `src/market-data.js` (byte-identical to deployed source):

- Chart intervals: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M; required 30m is absent.
- Ticker providers/fallback order: Kraken → Binance → CoinGecko.
- Required ticker bases are PAXG, BTC, ETH, BNB, SOL, XRP; EUR/USD is absent.
- Gold is mapped through PAXG/PAXGUSDT proxy, not direct XAU/USD.
- Ticker cache TTL is 5 seconds with 60-second maximum stale fallback. Chart cache TTL is 5 seconds with 60-second cached fallback.
- `getLiveTradeMarketData` accepts PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; EUR/USD is unsupported.
- `GET /api/market` is a generic legacy ticker endpoint. The Koin Member handler has no dedicated `/api/koin/market` route; market-reference integration into Arena remains unproven/unimplemented.

## 6. PR #102, CI and review governance

- PR #102 exact head: `ed75d3fc2ba633744852531d2bf8f6d6bfe6b928`.
- Actions #1314 / run `49545200651`: validation job SUCCESS; source pack, full isolated local D1 migration history, `npm run check`, and `npm test` succeeded (361/361); production deployment job SKIPPED.
- PR remains OPEN/unmerged. GitHub review submissions: 0; review threads: 0.
- Main branch API reports `protected=false`; repository rulesets response is empty. Independent human security review remains **BELUM TERPENUHI**.

## 7. Restore-workflow execution blocker

- Existing `.github/workflows/biner-gate0-production-restore.yml` is `workflow_dispatch` only. It exports production read-only, restores and migrates only isolated local D1, verifies integrity/FKs/migration history, then runs source checks/tests.
- Connected GitHub actions expose no workflow-dispatch operation; this run did not trigger the workflow.
- Cloudflare's official D1 export API documentation states that an in-progress export can block other database requests and must be polled until completion. The export endpoint requires D1 Write permission. A direct export was not invoked; no availability-impacting production export was started.
- Therefore snapshot restore remains unverified. Existing Time Travel bookmark availability is not equivalent to a successful restore drill.

## 8. Public route recheck

- Web retrieval of `https://biner.my.id/`, `/privacy`, `/terms`, and `/terms-of-service` returned internal inspection errors, not HTTP statuses.
- No route status or visual result is inferred from those failures. Existing Run 216 screenshot/route evidence remains the last valid evidence; full current public route smoke is still PARTIAL.

## 9. Gate decision and change declaration

**Gate 0 remains NO-GO.** Critical blockers: independent PR #102 security review; Owner guard/Owner production readiness; production migration 0028 vs main 0030 drift; BATCH_QUOTA absent/rejected; payout 85–95% vs ZIP 89–95%; unsupported stake bounds/default seed; production Koin account/ledger/policy/round rows empty; market symbols/timeframe/integration incomplete; snapshot restore and Worker rollback unverified; public route recheck incomplete.

Production/public change declaration:

- Public pages: NO.
- Production Worker/version/traffic: NO.
- Production D1/schema/data: NO.
- Balances, ledger, rounds, settlements, users, sessions: NO.
- Secrets: NO.
- Migration/DDL/DML/provisioning: NO.
- D1 write metadata: `rowsWritten=0`; `changed_db=false`.

**Next exact task:** obtain an independent human review for PR #102; have the existing restore workflow dispatched through an authorized GitHub UI/API path and verify only its isolated local restore; continue the public-route browser smoke and retain the existing Worker rollback target without executing rollback. No functional round/ledger/schema/provisioning phase may begin until the Gate 0 decision matrix is GO.
