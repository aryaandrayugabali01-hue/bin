# Run 250 — Production Worker, D1 schema, and active-ZIP contract reproduction

**Task:** G0-RUN250-OWNER-REVIEW-AND-OUTCOME-QA  
**Timestamp:** 2026-12-17T00:36:29+07:00 (Asia/Jakarta)  
**Authority:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP CRC and manifest 64/64 PASS.  
**Repository:** aryaandrayugabali01-hue/bin; main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; evidence branch `audit/gate0-v11`.  
**Mode:** production inspection read-only; contract reproductions used isolated in-memory SQLite only.

## 1. Current identity and deployed source

- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Version created `2026-12-15T04:30:15.055542Z`; deployment created `2026-12-15T04:30:16.168586Z`.
- Domain: `https://biner.my.id`. D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare Worker source-map inspection: deployed `src/index.js` content SHA-256 `364ef8680c91e1c89856bdfa8a794de00640525d49f227eac60dac0464fc278e`, exact match to current main `src/index.js`.
- Deployed `src/koin-engine.js` content SHA-256 `9b95404287d9ee2d05014cb500f4bd05b1ac3044670bd1320c84ed85c7caeca6`; current main content SHA-256 `7e7561044b09965dbeefc8fa4351e0af91b975bcf91f2c0ff70dfdf1a4a6f508`. Line-by-line comparison found one source difference: deployed line 205 still accepts six legacy `.vxc` symbols, while current main accepts only `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`.
- Deployed Koin engine has no `BATCH_QUOTA` token, hardcodes `PROBABILITY`, and uses a minimum win-profit factor of 85%.
- Cloudflare version metadata did not supply a commit SHA; the source-map comparison is the direct source evidence.

## 2. Production D1 schema and read-only counts

Applied migration history is 28 rows, latest `0028_winrate_multiplier_contract.sql`; migrations 0029 and 0030 are not applied.

Read-only counts:
- `owner_guard`: 0; user roles: 1 active Admin, 3 active Member, 0 Owner.
- `koin_accounts`: 0; `koin_ledger`: 0; `koin_rounds`: 0.
- `koin_policy_versions`: 0; `koin_policy_batches`: 0; `koin_policy_audit`: 0; `koin_admin_operations`: 0.
- `koin_policy_control`: 1 singleton row; no policy version exists.
- Legacy `wallets`: 18 rows.
- D1 inventory: 24 application/system tables including the Koin schema.

Schema facts:
- Koin accounts use materialized integer-cent fields `available_cents` and `reserved_cents`.
- Koin ledger has unique `(user_id,idempotency_key)`, after-balance snapshots, and immutable UPDATE/DELETE triggers.
- Round INSERT triggers validate available funds, move stake from available to reserved, and create a reservation ledger event. RUNNING -> SETTLED triggers release reserved stake and credit total payout only for MENANG; immutable round fields and one-way state transition are enforced by triggers.
- The policy and round tables contain `BATCH_QUOTA` columns/check values, but active BEFORE INSERT triggers explicitly reject non-PROBABILITY policy/round inserts.
- Production round symbol CHECK still permits only legacy `.vxc` symbols. Payout constraints and settlement trigger permit 85–95%, not the ZIP's 89–95%.

All production D1 queries were SELECT-only. Aggregate query metadata: `rows_written=0`; no DDL, DML, migration, provisioning, or restore was run.

## 3. Isolated synthetic reproductions

The exact relevant production trigger/constraint logic was replayed in an in-memory SQLite database, with no production connection:

| Test | Result |
|---|---|
| GLOBAL policy INSERT using BATCH_QUOTA | Rejected: `KOIN_GLOBAL_POLICY_WINRATE_ONLY` |
| Round INSERT using BATCH_QUOTA | Rejected: `KOIN_ROUND_DISTRIBUTION_MODE_INVALID` |
| PROBABILITY control round INSERT | Accepted |
| Payout CHECK values 85, 88, 89, 95 | Accepted |
| Payout CHECK value 96 | Rejected |
| Canonical symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD against production symbol CHECK | All rejected |
| Legacy symbol XAUUSD.vxc against production symbol CHECK | Accepted |

This reproduces the active implementation/schema incompatibility with the ZIP. It does not claim a full D1 clone or end-to-end round acceptance.

## 4. Product authority reconciliation

The ZIP root README and Admin Winrate specification require:
- both PROBABILITY and BATCH_QUOTA;
- isolated GLOBAL and per-user batches, server-side shuffled order, and recorded partial/remainder accounting;
- winning factor 0.89–0.95 in 0.01 steps;
- canonical visual references BTC/USDT, ETH/USDT, XAU/USD, EUR/USD;
- no outcome derived from market prices.

The ZIP does not set an initial Global percentage or round minimum/maximum. Its root README marks provisioning and implementation details as not yet known. Main's later 15 December amendment and migration 0029 seed a 50% Global policy and retire BATCH_QUOTA; those later repository changes are implementation drift, not authority over the supplied ZIP. Migration 0029 is not applied to production.

Main's migration 0030 adds the canonical symbols while retaining legacy symbols for historical records. It is not applied to production; the active Worker source and D1 schema remain on the legacy symbol contract.

## 5. Owner and release review

- Cloudflare secret binding names present: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Required Owner names absent: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`. Secret values were not read.
- PR #102 remains OPEN/unmerged; review submissions 0; review threads 0.
- Exact-head Actions #1413 (run ID `49834605631`) succeeded: validation job SUCCESS; production deploy job SKIPPED; 377 passed, 0 failed, 3 TODO.
- The production snapshot restore workflow has no `workflow_dispatch` run for the current-main restore commit. Restore/rollback rehearsal therefore remains unverified. PR #102's explicit export-confirmation guard is candidate-only and unmerged.

## 6. Gate 0 decision and change boundary

**GATE 0: NO-GO.** Critical blockers remain: Owner credentials/guard and independent review; BATCH_QUOTA; 89–95% payout; canonical symbol migration/source parity; unapproved 50% seed and unspecified stake bounds; live market provider/freshness contract; full public baseline; production snapshot restore and Worker rollback acceptance.

No public/auth source, production Worker/version/traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secret values were changed. Production D1 remains SELECT-only with `rows_written=0` and `changed_db=false`.


## 7. Market Reference source-map extension

- Deployed `src/market-data.js` exactly matches current main; deployed source-map module SHA-256 is `dbc4c28261631fda1a93ac6fb58d2c1f27a64cd1ffbe45ccd3cfe423671e838c`.
- Provider fallback order is Kraken -> Binance -> CoinGecko. The ticker contract requires only PAXG, BTC, ETH, BNB, SOL, XRP. GOLD/XAU is explicitly mapped to PAXG proxy. EUR/USD is absent.
- The chart symbol allow-list is PAXG, BTC, ETH, BNB, SOL, XRP, GOLD. Timeframes are 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M; 30m is absent.
- Ticker cache TTL is 5 seconds; maximum stale cache is 60 seconds. Ticker requests time out at 5 seconds; chart requests at 7 seconds. Returned updatedAt is generated at fetch time; source quote timestamps are not retained or checked against a provider freshness threshold.
- `/api/market` is a separate route. Koin engine is imported separately and does not import market-data; the market feed is not the source of round outcome. The public health contract still advertises 100–100,000 Koin bounds and 1.85x–1.95x payout, both inconsistent with the active ZIP's specified payout range and unspecified stake bounds.
