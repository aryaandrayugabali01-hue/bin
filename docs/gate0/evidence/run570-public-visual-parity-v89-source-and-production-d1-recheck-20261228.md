# Gate 0 Run 570 — production v89 fingerprint, public visual parity and D1 recheck

**Timestamp:** 2026-12-28T05:48:40+07:00 (Asia/Jakarta)  
**Task ID:** `G0-570-PUBLIC-ROUTE-NUMERIC-VISUAL-COMPARISON-AND-UNCONFIRMED-ASSET-STATUS-001`

## Authority and identity

- Authoritative package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original package name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- `sha256sum`: PASS; `unzip -t`: PASS; embedded `MANIFEST.json`: 64/64 files verified.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`; pre-documentation head: `67c3b2ccbdba29e4d47ed695b4c2ca7e86717ff7`.
- Mode: production read-only inspection plus isolated local-QA workflows. No production write, migration, provisioning or deployment.

## Production Worker and deployed-source fingerprint

- Worker: `biner`, active version `v89`, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, traffic 100%.
- Active deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Deployed JavaScript module SHA-256: `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`.
- Cloudflare Worker settings expose binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap binding name is configured; secret values were not read or printed.
- The deployed v89 bundle still validates a 100,000.00 Koin maximum (`MAX_ROUND_STAKE_CENTS = 1e5 * 100`) and legacy symbols `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`.
- The deployed v89 payout component is aligned with the 19 December correction: minimum 85%, maximum 95%, step 1; total return 1.85x–1.95x including stake.
- The deployed Koin home still renders legacy `.vxc` quote symbols with “Belum tersedia”; no live Koin reference feed is connected.
- Deployed v89 retains a read-only `GET /api/admin/koin/batches` history endpoint. No `BATCH_QUOTA` literal or write endpoint was found in the deployed bundle. Current-main `src/index.js` only includes the legacy table in a schema-count health query.
- Current-main `src/koin-engine.js` (blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`) uses the 50,000.00 cap and canonical symbol set. This confirms current-main versus production-v89 source drift.
- Legacy `Dipay`/`QRIS` strings remain in the old bundled UI; this is not evidence of an active Koin Top Up flow. Member-scope Top Up remains a separate disabled-contract requirement.

## Production D1 — SELECT-only evidence

- Worker binding `DB` → database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`. Migrations 0031 and 0032 are not applied.
- D1 database size: 446,464 bytes.
- Aggregate rows: `users=16`, `owner_guard=0`, `koin_accounts=0`, `koin_admin_operations=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`, `koin_policy_control=1`.
- User role/status aggregate: 1 Admin/CLOSED, 4 User/ACTIVE, 11 User/CLOSED; no Owner row.
- `koin_round_validate_stake_bounds` still enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin).
- `koin_policy_versions` and `koin_rounds` table CHECK constraints still admit legacy `BATCH_QUOTA`; insert triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` block BATCH policy/round inserts and reject client-set payout fields. `koin_policy_batches` currently has only a no-delete trigger, so direct SQL INSERT/UPDATE is not yet blocked.
- Candidate migration `0040_retire_batch_quota_write_paths.sql` on the non-production Owner/auth QA branch adds policy/round INSERT+UPDATE guards and batch INSERT+UPDATE+DELETE guards. It is not applied to production.
- All successful D1 statements were SELECT-only: `rows_written=0`, `changed_db=false`.

## Owner/Admin and backup/restore QA

- G0-537 local acceptance workflow `52154097882`: PASS on disposable local D1. Direct Owner credential login PASS; Owner singleton guard PASS; Admin creation/login and role boundary PASS; initial Global Winrate 50.00%, PROBABILITY, enabled; Global policy audit PASS. Test summary: 494 total, 493 pass, 0 fail, 1 skipped.
- Production snapshot workflow `52154097991`: PASS. Read-only D1 export SHA-256 `3ec8abdb29e9202533e0e0ad690211c5e495120ea474a0e2b4484f75558f5457`, 60,767 bytes. Snapshot baseline 0028, integrity and foreign-key checks PASS; Owner guard count 0. Snapshot restored into isolated local D1; 36-migration candidate chain and regression suite PASS (494/494). Snapshot files were removed from the ephemeral runner.
- Restore result: `GLOBAL_WINRATE_SEED_50: NO_ACTIVE_ADMIN_ACTOR`. The production snapshot has no active Admin actor, so migration 0031 correctly leaves Global unseeded. This is a production prerequisite, not a local-QA failure.
- Production Owner remains uninitialized: no Owner credential bindings, `owner_guard=0`, no Owner user. Local QA PASS does not prove production Owner readiness.

## Public route and static asset matrix

- Public baseline workflow run #7: `52182982542`; artifact ID `18005311579`; artifact digest `sha256:55fe054883539cc118df0271abc7661bbd4245cd8ec57a2cab6eb2ebcb9b0199`.
- Direct HTTP matrix: 28/28 routes matched the expected status. Seven previously unconfirmed assets returned HTTP 200:
  - `/brand/biner-logo-dark.webp`
  - `/brand/biner-logo-light.webp`
  - `/brand/biner-logo-light-wide.webp`
  - `/coins/sol.svg`
  - `/hero/03-expert-support.webp`
  - `/hero/1795070629700.webp`
  - `/run-block/assets/list-hover.svg`
- The same workflow attempted 17 screenshots at fixed mobile/desktop viewports; all navigations returned HTTP 403 Cloudflare challenge (“Just a moment…”). Those challenge screenshots are not accepted as visual baseline. Existing Run557 remains the valid 48/48 screenshot baseline across 12 routes, two hosts, and two fixed viewports.
- Numeric cross-host visual comparison workflow run #10: `52183375452`; artifact ID `18006060635`; artifact digest `sha256:3f4863d86ac525a58a69517b4afc94f1de04308e4cf1657a64834dbf487d5a91`.
- Comparison method: JPEG decode with `jpeg-js`; same route/viewport pair (custom domain vs workers.dev); global luminance SSIM, mean local 8×8 SSIM, normalized RGB MAE and exact RGB pixel ratio; 5× difference maps and 50/50 overlays.
- Result: 24 route/viewport pairs, 21 PASS, 3 REVIEW, 0 failed. REVIEW pairs: `admin/mobile` (SSIM 0.946487), `admin-login/desktop` (0.889355), `admin-login/mobile` (0.927790). Overlay inspection shows aligned layout and controls; the scores remain REVIEW because the strict numeric thresholds are not met. This is cross-host parity, not a before/after change comparison.

## Market Reference audit

- Current-main `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` is a legacy public market module using Kraken, Binance and CoinGecko; ticker cache TTL 5 seconds, maximum stale age 60 seconds, request timeout 7 seconds.
- Its legacy assets are PAXG/BTC/ETH/BNB/SOL/XRP; GOLD maps to PAXG proxy. It does not provide direct XAU/USD or EUR/USD Koin reference mapping and is not wired into the Koin Arena.
- Current-main Koin UI still shows “Feed visual belum tersedia”; deployed v89 uses legacy `.vxc` placeholders. Required Koin reference symbols/timeframes, quote freshness, stale/disconnect/rate-limit/error/fallback behavior remain unimplemented or unverified.

## CI and change boundary

- Public baseline route contract was expanded from 21 to 28 checks in audit-only script `scripts/gate0-public-route-contract.mjs`; the first CI run #4519 failed only because its test still asserted 21. Test was corrected to assert 28 and explicitly cover the seven assets in commit `67c3b2ccbdba29e4d47ed695b4c2ca7e86717ff7`. Follow-up CI #4525 is pending at evidence capture.
- Screenshot comparison workflow #10 completed successfully and uploaded the 24-pair report.
- PR #127 is merged. PR #166 remains draft with no reviews and includes active Top Up scope; it is not a merge candidate. PR #170 remains draft with no reviews; its local Owner/auth acceptance is QA evidence only. Audit PR #60 remains open/draft.
- Audit-only commits in this run: `d997a2f98b48ef890acb27da9c0441acf51f1268` (baseline workflow trigger), `79d632ec0388d0b743de1767fa076e31793d319a` (seven asset route checks), `83799e47595a06ca68baa3120d8b51c316422c9e` (comparison workflow), `9ac266112cfafc4f12eba8fd3b5e08fe23a47c6a` (24-pair JPEG/SSIM comparison), `67c3b2ccbdba29e4d47ed695b4c2ca7e86717ff7` (route contract regression test).
- No public/auth application source, production Worker, production D1, balances, ledger, rounds, settlements, users, secrets, bindings or domain changed. No migration, DDL, DML, provisioning or deployment.

## Gate 0 decision

**NO-GO.** Public route and asset HTTP coverage is now 28/28, and cross-host numeric comparison is available, but three pairs remain REVIEW and the Playwright recapture is edge-blocked. Production Worker/D1 parity is still incomplete (v89/0028, 100,000.00 cap, legacy symbols, missing 0031/0032/0040). Production Owner is absent, local QA is not production acceptance, Koin Market Reference has no integrated live feed, and production rollback has only been rehearsed by read-only export plus isolated local restore. No production change is authorized during this Gate 0 run.

**Next exact task:** `G0-571-PRODUCTION-V89-PARITY-AND-OWNER-READINESS-RECONCILIATION-001` — continue source/deployment parity inspection and production Owner prerequisite evidence without writing to production; poll CI #4525 and preserve the three visual REVIEW results for explicit review.
