# Run 264 — PR #102 exact-head CI closeout and production D1 revalidation

- Timestamp: 2026-12-17T07:27:03+07:00 (Asia/Jakarta).
- Active package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original package name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- Package SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Package integrity: ZIP CRC PASS; manifest payload 64/64 files match declared byte lengths and SHA-256.
- Repository main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch before this run: `audit/gate0-v11` at `5d12868afb829009bb2bb09436f744cdc8249186`; comparison to main: 324 ahead / 0 behind. Existing audit branch remains documentation-only.
- Current Worker: `biner`, version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`), deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Version created `2026-12-15T04:30:15.055542Z`; deployment created `2026-12-15T04:30:16.168586Z`. Version script ETag: `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Worker D1 binding: `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Worker secret binding names observed only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner secret names remain absent from version metadata.

## 1. Exact-head CI closeout

PR #102 current exact head: `7390f5c539a491c852227a475b2b623372671511`.

- GitHub Actions #1484, run `49933039320`, validation job `153901449699`: SUCCESS.
- Source packing: PASS.
- Full migration history on isolated Wrangler local D1: PASS.
- `npm run check`: PASS.
- `npm test`: 384 total, 381 passed, 0 failed, 3 TODO.
- Deploy existing BINER Worker job: SKIPPED.
- The three explicit TODO tests are: (1) BATCH_QUOTA distribution, per-scope isolation, randomized order and remainder audit; (2) payout factor 0.89–0.95 / total multiplier 1.89x–1.95x; (3) reconciliation of the existing 100–100,000 Koin hard bounds with active ZIP stake presets/contract.
- PR #102 remains OPEN/unmerged. Current review submissions: 0; review threads: 0. Independent human security review is still outstanding.
- PR #103 remains draft/open/unmerged; its atomic GLOBAL pause candidate is not deployed.

## 2. Production D1 read-only recheck

Cloudflare D1 metadata: database `biner-db`, UUID above, version `production`, file size 438,272 bytes, metadata `num_tables=24`. SQLite catalog query counted 25 non-`sqlite_%` tables, including internal `_cf_KV`; schema inventory includes the Koin, auth, legacy-wallet, deposit/withdrawal, and session tables.

Applied migration head remains `0028_winrate_multiplier_contract.sql` (applied `2026-12-15 04:30:11`). Migrations 0029 and 0030 are not applied in production.

Aggregate-only counts:
- Active Owner users: 0; `owner_guard` rows: 0.
- Legacy `wallets` rows: 18.
- `koin_accounts`: 0; `koin_ledger`: 0; `koin_rounds`: 0.
- `koin_policy_versions`: 0; `koin_policy_batches`: 0; `koin_policy_audit`: 0.
- `koin_policy_control`: singleton row exists with `is_paused=0`.

The live `users` table uses `status` (`ACTIVE/FROZEN/CLOSED`), not `is_active`; the Owner count was corrected to use `status='ACTIVE'`. No user identifiers or personal records were selected.

All production queries were SELECT-only. Query metadata: `rows_written=0`, `changed_db=false`. No DDL, DML, migration, export, restore, provisioning, settlement or deployment occurred.

## 3. Active ZIP versus current main source/migrations

The verified active ZIP requires both `PROBABILITY` and `BATCH_QUOTA` modes, isolated Global and Per User batch scopes, randomized server-side order and remainder audit (README line 172; `02_KEPUTUSAN_PRODUK_FINAL.md` lines 67–68). It requires win-profit factor 0.89–0.95 and total return 1.89x–1.95x.

Current main source evidence:
- `src/koin-engine.js:187`: `MIN_WIN_PROFIT_PERCENT = 85`; maximum is 95. `src/koin-engine.js:248,270` hardcodes `PROBABILITY` in policy snapshot and round insert.
- `migrations/0028_winrate_multiplier_contract.sql` keeps the policy trigger `koin_policy_config_only_winrate` and the round trigger `koin_round_probability_only`, both rejecting batch configuration/rounds.
- `migrations/0030_koin_canonical_market_reference_symbols.sql:23` expands the table CHECK to include `BATCH_QUOTA`, but line 100 recreates `koin_round_probability_only`; line 104 still rejects any mode other than `PROBABILITY` or any non-null `batch_id`/`batch_position`. Thus migration 0030's table CHECK alone does not make BATCH_QUOTA executable. The existing policy trigger from 0028 also remains.
- Migration 0030 retains payout bounds 85–95 and 18,500–19,500 bp; it does not close the 85–88% contract gap.

Default policy discrepancy:
- Active ZIP contains no initial target of 50%; a full text search of active documents found no 50.00% default. It defines GLOBAL as the fallback scope but leaves the initial target unspecified.
- `migrations/0029_seed_global_winrate_50.sql` seeds 50.00% and records a 15 December 2026 reason. That value is not established by the 11 December active package. Initial Global target therefore remains **BELUM DIKETAHUI** under the active authority; migration 0029 must not be treated as an approved default solely from the later source comment.

Stake bounds:
- Current source/trigger bounds are 100.00–100,000.00 Koin.
- Active WBS explicitly lists UI presets 250.00, 500.00, 1,000.00 and 2,500.00 Koin, but the active package does not set a hard minimum/maximum. These presets are within the current bounds; this is not yet a proven contradiction. Exact backend min/max remains **BELUM DIKETAHUI** as a product limit.

## 4. Gate 0 decision

**NO-GO.** Exact-head PR #102 CI passed, but it does not authorize merge or production release. Independent security review and Owner credential custody remain unresolved. Current source/migration still violate active BATCH_QUOTA and payout contracts; production is two migrations behind; production Owner/guard and Koin operational records are empty; deployed Worker source-to-commit provenance, full public baseline, complete A/B account-isolation evidence and isolated restore acceptance remain incomplete.

Public/auth pages, main branch, production Worker, production D1, balances, ledger, rounds, settlements, users, sessions and secret values were not changed. This run changed audit documentation only; no production deployment was performed.

**Next exact task:** `G0-RUN265-PUBLIC-BASELINE-AND-WORKER-SOURCE-PROVENANCE-CLOSEOUT`.
