# Run 291 — authoritative ZIP, Owner preflight, Worker and live D1 conformance

- Timestamp: 2026-12-18T10:34:11+07:00 (2026-12-18T03:34:11Z)
- Authority: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original package filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- Expected SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Actual SHA-256: exact match. `unzip -t`: PASS. `MANIFEST.json`: 64/64 files, byte lengths and SHA-256 hashes PASS. Revision 7, dated 2026-12-11.
- Authority precedence used: root README, then the named 11-Dec documents. `99_ARSIP_NON_AKTIF` excluded.

## Repository and candidate change

- Repository: `aryaandrayugabali01-hue/bin`.
- `main`: `5702e7ca2e8552db7540ec57668956df495e8967`.
- Existing audit branch `audit/gate0-v11`: `94d38e4213fda67f474c69b655b975a51041b454` before this evidence commit.
- PR #114: [fix Owner secret preflight modes](https://github.com/aryaandrayugabali01-hue/bin/pull/114); base SHA `5702e7ca2e8552db7540ec57668956df495e8967`; head SHA `49c4b9654a61015cd03fff2752464bb2c3152358`; state OPEN, Draft, mergeable, not merged; no submitted reviews.
- PR #114 exact-head Actions run `50210292224`: SUCCESS. Validation completed source pack, local D1 migration history, `npm run check`, and `npm test`: 378 passed, 0 failed, 0 skipped. Targeted Owner preflight suite: 9/9 passed. Production Worker deployment job: SKIPPED.
- The patch accepts either Direct Owner credentials (both names) or bootstrap key (with both direct credentials absent), rejects a partial credential pair, and never reads secret values.
- `.github/workflows/deploy.yml` on main and PR head is identical at blob `96e61cf3c4f76c54c3382c10d85609659c7c7d67`. Production deploy only runs through `workflow_dispatch` with all three explicit YES approvals, exact audit-head Gate 0 GO, and backup/rollback evidence. Push/PR events run validation only. Branch-protection read returned 403, so required-review policy is BELUM DIKETAHUI; PR remains Draft and unmerged.

## Active Worker and secret-name inventory

- Worker `biner`: version 89, 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Current Worker version metadata exposes handlers `fetch` and `scheduled`, compatibility date `2026-11-16`, and cron `* * * * *`.
- Read-only secret-name inventory: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` name is present. Secret values were not requested, read, copied, or logged.
- Production Owner users: 0; `owner_guard` rows: 0 (see D1 snapshot).

## Live D1 read-only snapshot

- Database `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, file size 438272 bytes, read replication disabled.
- Actual catalog: 24 tables and 34 triggers. Applied migration watermark: `0028_winrate_multiplier_contract.sql`; 0029 and 0030 are not applied.
- Aggregate counts: Owner users 0; Owner guard rows 0; legacy wallet rows 18; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0; policy audit 0; Koin admin operations 0.
- All D1 queries were SELECT-only. Every query returned `rows_written=0` and `changed_db=false`.

## Active-contract mismatches proven by source and live D1

1. Active ZIP requires `PROBABILITY` or `BATCH_QUOTA`, with Global and each Per User batch isolated. Main `src/koin-engine.js` hardcodes `PROBABILITY` and null batch fields (lines 137–139, 249–254). Live D1 trigger `koin_policy_config_only_winrate` rejects non-PROBABILITY Global mode and any Per User distribution/batch fields; `koin_round_probability_only` rejects non-PROBABILITY and any batch ID/position. The table CHECK allowing `BATCH_QUOTA` is overridden by these BEFORE INSERT triggers.
2. Active ZIP profit factor is 0.89–0.95 in 0.01 steps. Main source sets `MIN_WIN_PROFIT_PERCENT=85`, `MAX_WIN_PROFIT_PERCENT=95` (lines 188–191); settlement source comments 85–95% (174–177). Live D1 settlement trigger enforces 85–95% profit and total multiplier 1.85x–1.95x. Migration 0030 recreates the same 85–95%/1.85x–1.95x validation (lines 168–178). Values 0.85–0.88 therefore remain incorrectly accepted.
3. Live `koin_rounds.symbol` CHECK only accepts legacy `.vxc` symbols. Main source validates canonical `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD` (lines 206–207). Migration 0030 adds canonical symbols while retaining legacy symbols (lines 9–12), but is not applied to production.
4. Migration 0029 seeds a Global 50.00% policy (lines 2–8). The active 11-Dec ZIP does not specify an initial 50% default; it requires the actual policy to be configured and disclosed. Do not treat the 15-Dec migration assumption as active product authority or apply it.
5. Main source and live schema enforce 100.00–100,000.00 Koin stake bounds. The active ZIP/WBS does not define min/max stake bounds; this is BELUM DIKETAHUI, not a confirmed product conflict.

Source references:
- [main src/koin-engine.js](https://github.com/aryaandrayugabali01-hue/bin/blob/5702e7ca2e8552db7540ec57668956df495e8967/src/koin-engine.js)
- [migration 0029](https://github.com/aryaandrayugabali01-hue/bin/blob/5702e7ca2e8552db7540ec57668956df495e8967/migrations/0029_seed_global_winrate_50.sql)
- [migration 0030](https://github.com/aryaandrayugabali01-hue/bin/blob/5702e7ca2e8552db7540ec57668956df495e8967/migrations/0030_koin_canonical_market_reference_symbols.sql)

## Gate 0 decision and production boundary

**GATE0_DECISION: NO-GO.** Owner authentication is still not configured in production; Koin operational tables are empty; active D1 triggers and source remain incompatible with the 11-Dec BATCH_QUOTA and 0.89–0.95 payout contract; canonical-symbol migration 0030 is unapplied; stake bounds remain unspecified by the active package; public visual pixel-diff, v88 rollback lineage and production-snapshot restore rehearsal remain open.

No public/auth page, Worker version/traffic, D1 schema/data, balance, ledger, round, settlement, user, session or secret was changed. No migration, provisioning, export, restore, merge or deployment was run.

**Next exact task:** `G0-RUN292-ISOLATED-LOCAL-D1-CONFORMANCE-TESTS-FOR-0028-AND-0030-AGAINST-11-DEC-ZIP; TRACE-ROLLBACK-AND-RESTORE-EVIDENCE`.


## Fresh Time Travel and rollback metadata recheck — 2026-12-18T10:36+07:00

- D1 current bookmark lookup at `2026-12-18T03:34:11Z`: SUCCESS.
- D1 nearest bookmark lookup at `2026-12-11T03:34:11Z` (~7 days): SUCCESS.
- D1 nearest bookmark lookup at `2026-11-18T03:34:11Z` (~30 days): HTTP 500, Cloudflare error 7500. The account plan/actual retention remains BELUM DIKETAHUI; this is an API lookup failure, not evidence that the bookmark is absent.
- No Time Travel restore was run. Cloudflare's current documentation (last updated 2026-12-08) states 7-day retention on Workers Free and 30-day on Workers Paid, and warns restore overwrites the database in place: [D1 Time Travel and backups](https://developers.cloudflare.com/d1/reference/time-travel/).
- Worker v88 metadata was rechecked: version `e24e7101-f494-4947-844a-e8c5a5b2721d`, same compatibility date and `nodejs_compat`, same D1 UUID and Admin/Google secret-name bindings as v89. Owner bindings remain absent. Exact v88 source commit mapping remains BELUM DIKETAHUI.
- Cloudflare Workers rollback documentation (last updated 2026-11-19) states rollback creates a new deployment but does not change connected resources such as D1; prior code may fail if schema changed: [Workers rollbacks](https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/).
- No restore, rollback, export, D1 write, migration, Worker deployment or secret change occurred.
