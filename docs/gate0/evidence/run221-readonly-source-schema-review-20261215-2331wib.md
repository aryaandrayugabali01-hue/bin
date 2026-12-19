# Run 221 - Read-only source and production schema recheck

**Audit timestamp:** 2026-12-15T23:31:45+07:00  
**Mode:** read-only production inspection; isolated candidate CI evidence only  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original package name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Package integrity

- ZIP SHA-256 matches the required value.
- `unzip -t` completed without errors.
- `MANIFEST.json` declares 64 files; all 64 file SHA-256 values matched.
- Root README, Master Plan, final product decisions, 11 December revision, Admin Winrate specification, Gate 0 checklist and public-baseline template were reopened.
- README confirms this package is the active authority and explicitly says it is not evidence of source-code or deployment completion.

## 2. Repository and deployed identity

- Repository: `aryaandrayugabali01-hue/bin`, default branch `main`.
- Main HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Existing audit branch before this run's report commit: `audit/gate0-v11` at `76a96d87beaffa1267d2bf3d8a0cb7123761ff4f`.
- Existing Worker: `biner`.
- Cloudflare deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Active Worker version ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% of deployed-version traffic; architecture observation fetched at `2026-12-15T16:30:00.799Z`.
- Existing D1: `biner-db`; binding `DB`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Domain: `biner.my.id`.

## 3. Production D1 - SELECT-only evidence

Production D1 exposes 24 application tables. Applied migration watermark is 28, latest `0028_winrate_multiplier_contract.sql`.

Aggregate counts:
- users: 4; Owner-role users: 0; `owner_guard`: 0; sessions: 3.
- legacy `wallets`: 18.
- `koin_accounts`: 0; `koin_ledger`: 0.
- `koin_policy_versions`: 0; `koin_policy_audit`: 0; `koin_policy_batches`: 0; `koin_rounds`: 0.

Actual `sqlite_master` table definitions confirm:
- `koin_policy_versions.distribution_mode` permits `PROBABILITY` and `BATCH_QUOTA`.
- `koin_rounds.symbol` still permits only legacy `.vxc` symbols: `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`.
- `koin_rounds.payout_factor_bp` and `win_profit_percent` checks allow 85..95.
- `koin_rounds.total_multiplier_bp` check allows 18500..19500.

All D1 calls in this run were read-only SELECT/table-definition queries. Tool metadata reported `rowsWritten=0` for every query; `changed_db=false`. No personal rows were selected.

## 4. Current main source versus final package

Fresh source read from main:
- `src/koin-engine.js:137` sets `distributionMode: 'PROBABILITY'` and `batchSize: null` unconditionally in policy resolution. A search of this current file found no `BATCH_QUOTA` token. The active resolver therefore does not implement the package's Batch Quota mode, despite the schema accepting that enum.
- `src/koin-engine.js:174` states the winning profit component is random from 85% to 95%, with total return 1.85x to 1.95x. The package requires profit factor 0.89..0.95 (total 1.89x..1.95x).
- `src/market-data.js:56` maps GOLD/PAXG to `PAXGUSDT`.
- `src/market-data.js:176-183` sets ticker cache TTL 5 seconds, max stale 60 seconds, and required legacy bases PAXG/BTC/ETH/BNB/SOL/XRP. No EUR/USD or 30m marker was found in this source. PAXG proxy is not direct XAU/USD.

These are source/schema contract mismatches, not proposed changes. Functional implementation and migrations remain blocked by Gate 0.

## 5. PR #102 Owner security candidate

- PR #102 remains OPEN, unmerged and mergeable; head `e5d20905b4afb343ba25251f740536b5328be3a2`, base main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Exact-head Actions run #1320 / run ID `49572372514` completed SUCCESS on 2026-12-15. PR records 30 isolated local migrations PASS, `npm run check` PASS, and `npm test` 364/364 PASS; production deployment was SKIPPED.
- Fresh review API reads: review submissions 0; inline review threads 0; requested reviewers none.
- Static source inspection confirms the candidate adds exact `owner_guard` and singleton checks to Owner session resolution, routes first bootstrap through the Member session plus bootstrap key, and batches guard/role/session/audit writes. This is candidate evidence, not independent human review and not live production enforcement.
- Production Owner and guard counts remain 0/0. No Owner provisioning or secret access was performed.

## 6. Gate 0 decision and change boundary

**Gate 0 remains NO-GO.** Critical blockers remain: independent human security review and PR disposition; production Owner readiness; source/schema payout and Batch Quota mismatch; canonical market symbols/timeframe/freshness; public baseline visual comparison and complete route evidence; restore rehearsal.

No public source, production Worker, D1 schema/data, balance, ledger, round, settlement, user, session, secret or deployment was changed. No migration, DDL, DML, provisioning or production export was run.

## 7. Next exact work

1. Close the current-main payout and Batch Quota mismatch through a separately reviewed implementation proposal after Gate 0 evidence is complete; do not alter production during this audit.
2. Obtain an independent human security review for PR #102 before merge/release.
3. Continue public baseline pixel-diff and route/asset completion; separately validate restore only in the existing workflow's explicit controlled process.
