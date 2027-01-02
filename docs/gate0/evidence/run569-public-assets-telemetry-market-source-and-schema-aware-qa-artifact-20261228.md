# Run 569 — Public Asset Telemetry, Market Reference Source Audit, Production D1 Trigger Recheck, and QA Artifact Verification

- Timestamp: 2026-12-28T04:38:33+07:00 (Asia/Jakarta).
- Task: `G0-569-STATIC-ASSET-HTTP-MATRIX-AND-PER-ROUTE-VISUAL-COMPARISON-001`.
- Authority package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP test PASS; all 64 files in `MANIFEST.json` verified 64/64.
- Package note: the immutable 11-Dec manifest still records the former 0.89–0.95 and BATCH_QUOTA decisions. The explicit BOS amendments of 15 and 19 Dec supersede only those exact decisions: PROBABILITY only; payout component 0.85–0.95; no cash value; Top Up disabled. The ZIP was not modified.

## 1. Baseline identity

| Item | Verified value |
|---|---|
| Repository | `aryaandrayugabali01-hue/bin` |
| Current main | `242fe22363af465aa926dbb27acfd1e89f68d711` |
| Existing audit branch before this commit | `audit/gate0-v11` at `5fa03ff9942523f5bed17ace5b475e59313bfb35` |
| Existing audit PR | #60, open draft, base `main` |
| Product reconciliation PR | #127 merged 2026-12-19; merge commit `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd` |
| Worker | `biner`, active version 89, 100% traffic |
| Worker version UUID | `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` |
| Active deployment UUID | `f5623454-2c7c-451e-a0c2-fb59e28edff1` |
| Domain | `https://biner.my.id` |
| D1 binding / database | `DB` / `biner-db` |
| D1 UUID | `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| Latest applied migration | `0028_winrate_multiplier_contract.sql` (2026-12-15 04:30:11) |
| Mode | Read-only production inspection; QA artifact inspection; audit-branch documentation only |

Cloudflare version metadata did not expose a Git commit SHA for deployed Worker v89. Deployed source-to-main parity therefore remains **BELUM DIKETAHUI**.

## 2. Public route and static-asset telemetry

Two Cloudflare Workers Observability queries were run with `dry=true` for the 24-hour window `2026-12-26T21:31:16Z` to `2026-12-27T21:31:16Z`, filtered to `server.address=biner.my.id`. No query result was persisted.

- All-route query: `9ijmbekm8nb0icfxkwod7v8n`; 98 grouped path/status/method rows; `abr_level=1`.
- Asset query: `kg7rhtz5b3j96e0stojdx89v`; `abr_level=10`; source-declared asset filter.
- Source maps: `src/static-assets-brand.js` blob `1ae4a61cbf8c526575f171e942a1ca11b60cb463`; `src/static-assets-core.js` blob `31d00596ac6efe372c19497bba5f297c1137196f`; `src/static-assets-extra.js` blob `fd11281d511e001c9126ba3f2481175a97f1cb86`.

### Public route status observed in telemetry

| Path | Observed status | Event count | Meaning |
|---|---:|---:|---|
| `/` | 200 GET; 200 HEAD | 108; 4 | Observed successful |
| `/index.html` | 200 | 4 | Observed successful |
| `/admin` | 200 | 4 | Observed successful |
| `/admin/login` | 200 | 5 | Observed successful |
| `/owner` | 200 | 4 | Observed successful |
| `/owner/login` | 200 | 6 | Observed successful |
| `/privacy` | 200 | 8 | Observed successful |
| `/privacy-policy` | 200 | 4 | Observed successful |
| `/terms` | 200 | 9 | Observed successful |
| `/terms-of-service` | 200 | 4 | Observed successful |
| `/favicon.svg` | 301 | 2 | Redirect observed |
| `/robots.txt` | 404 | 17 | Not mapped |
| `/sitemap.xml` | 404 | 4 | Not mapped |
| `/favicon.ico` | 404 | 40 | Not mapped |
| `/.well-known/security.txt` | status absent | 4 | HTTP status **BELUM DIKETAHUI** |
| `/manifest.webmanifest` | status absent | 4 | HTTP status **BELUM DIKETAHUI** |

These are production telemetry observations, not synthetic per-route smoke tests.

### Source-declared static assets

The source maps contain 22 paths: 5 brand, 6 core coin, and 11 extra assets. Across the two dry request-telemetry queries, 15 paths had an explicit HTTP 200 observation. Seven paths had no confirmed HTTP 200; missing status is not treated as 404.

| Asset path | Telemetry result |
|---|---|
| `/brand/biner-favicon.webp` | 200 observed |
| `/brand/biner-logo-dark.webp` | No confirmed 200; status unknown |
| `/brand/biner-logo-dark-wide.webp` | 200 observed |
| `/brand/biner-logo-light.webp` | No confirmed 200; status unknown |
| `/brand/biner-logo-light-wide.webp` | No confirmed 200; status unknown |
| `/coins/bnb.svg` | 200 observed |
| `/coins/btc.svg` | 200 observed |
| `/coins/eth.svg` | 200 observed |
| `/coins/paxg.svg` | 200 observed |
| `/coins/sol.svg` | No confirmed 200; status unknown |
| `/coins/usdt.svg` | 200 observed |
| `/coins/xrp.svg` | 200 observed |
| `/hero/02-alternative-transactions.webp` | 200 observed |
| `/hero/03-expert-support.webp` | No confirmed 200; status unknown |
| `/hero/1795070629700.webp` | No confirmed 200; status unknown |
| `/hero/1795070738028.webp` | 200 observed |
| `/hero/biner-landing-cta.svg` | 200 observed |
| `/hero/biner-landing-hero.svg` | 200 observed |
| `/hero/biner-landing-promo.svg` | 200 observed |
| `/hero/biner-market-workspace.webp` | 200 observed |
| `/run-block/assets/list-hover.svg` | No confirmed 200; status unknown |
| `/run-block/assets/list.svg` | 200 observed |

The asset-specific query and all-route query use different ABR levels; event counts are not combined as exact origin request totals.

### Visual baseline

- Existing Run 557 manifest: SHA `595e91ace3fa78fd27361be35ba4f0c7d336805c`; 48/48 captures; 12 routes; 2 hosts; desktop 1365×900 DPR1 and mobile 390×844 DPR2; all captures HTTP 200 and all 48 SHA-256 fields present.
- Numeric visual comparison: `/terms` PASS; `/admin/login` REVIEW; 10 other route comparisons remain pending. Root comparison remains qualitative.
- Direct web-reader probes for root, privacy, terms, admin/login, owner/login and three static assets were not accessible at the reader layer; they produced no HTTP status and are not classified as origin failures.
- No new screenshots or visual diffs were created in this run. Public baseline remains PARTIAL / NO-GO.

## 3. Current main source audit

| File | Blob | Verified facts |
|---|---|---|
| `src/index.js` | `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` | `currentUser` reads server session; Koin request dispatch uses authenticated user object; legacy financial routes return 410; API config reports non-cash, initial provisioning 0, min 100, max 50,000, Top Up disabled, real execution false, payout total 1.85–1.95. |
| `src/koin-engine.js` | `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` | Global pause and Per User override resolver; round input validates canonical symbols and 100–50,000 stake; probability outcome and server-selected 85–95 profit component. |
| `src/ui.js` | `bb73f7d4692acde9a56854ede8ba950310c8e3b9` | Koin member routes override legacy prototype views for authenticated Member role; Arena symbol list is correct but quote/chart values are placeholders; no Koin market fetch; confirmation shows effective winrate/source separately but disclosure copy is not the exact full required sentence. |
| `src/market-data.js` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | Legacy market module supports PAXG/BTC/ETH/BNB/SOL/XRP, not the full approved Koin symbol/timeframe catalogue; provider fallback is Kraken/Binance/CoinGecko; ticker TTL 5s and maximum stale 60s. |

The legacy `Rp` and `DATA CONTOH` prototype functions remain in the bundled source, but the Member-role renderer replaces the legacy view map with Koin-specific views and the Member route allowlist excludes legacy trade. This is source residue, not evidence that the authenticated Member UI currently renders those prototype pages.

Market Reference is not integrated into the Koin Arena. The approved four symbols render “Market Reference belum tersedia” / chart placeholders; the legacy `GET /api/market` response is a separate public ticker and is not called by the Koin Arena. Market data remains outcome-isolated, but runtime quote/freshness acceptance is NO-GO.

## 4. Production D1 trigger and constraint recheck

Read-only D1 Studio results:

- Applied migration watermark: 28 / `0028_winrate_multiplier_contract.sql`.
- `owner_guard`: 0 rows.
- `koin_accounts`: 0 rows; `koin_ledger`: 0 rows; `koin_rounds`: 0 rows.
- `koin_policy_control`: singleton `is_paused=0`.
- All SQL statements were SELECT/metadata reads; D1 Studio reported `rowsWritten=0`; no DDL/DML/migration ran.

Verified trigger behavior:

- `koin_round_reserve_stake` moves stake from available to reserved and appends a unique `ROUND_RESERVED` ledger event.
- `koin_round_apply_settlement` consumes reserved stake; MENANG credits total payout once; KALAH credits nothing; both append a unique settlement ledger event.
- `koin_round_validate_settlement` enforces RUNNING→SETTLED, immutable round/policy snapshot, planned outcome, due time, reserved balance and 85–95 / 1.85–1.95 payout arithmetic.
- `koin_round_probability_only` blocks BATCH_QUOTA for new rounds; `koin_policy_config_only_winrate` blocks BATCH_QUOTA policy inserts.
- `koin_policy_batches` has only a no-delete trigger; no insert/update retirement guard is present.
- Production `koin_rounds.symbol` CHECK still allows only legacy `.vxc` symbols.
- Production `koin_round_validate_stake_bounds` still caps stake at 10,000,000 cents = 100,000.00 Koin.
- `koin_policy_versions` table CHECK still includes BATCH_QUOTA even though its insert trigger blocks new batch policies.

Migrations 0029–0033 are not applied. This includes canonical symbol mapping, Global seed, 50,000 cap and batch retirement guards. Production parity remains NO-GO. The Koin tables are empty, so these trigger paths have not been exercised with production records.

## 5. QA and schema-aware artifact

| Ref | Result |
|---|---|
| Main commit `242fe223...`, Biner CI #2714 / run `51418185764` | `npm run check && npm test`; 422/422 pass; 0 fail; deploy job skipped |
| Audit branch pre-run head `5fa03ff...`, Biner CI #4512 / run `52167800346` | 440/440 pass; 0 fail; deploy job skipped |
| PR #166 Run #14 / run `52072707357` | Rollback rehearsal against restored D1 through migration 0041; 553/553 pass; 0 fail; no artifact attached to this run |
| PR #166 exact current head `44bf7548d1d6492758b87893ba74bd7149129869`, CI #4408/#4409 | 553/553 pass; 0 fail; deploy job skipped |
| Exact-head artifact | Artifact ID `17981189380`; file `biner-schema-aware-worker-44bf7548d1d6492758b87893ba74bd7149129869.zip`; SHA-256 `d3b03e9499900438b24a45ed71aa1f38dbf033d440659a2f9fa5cfbc3d38b772`; embedded `commit.sha` exactly matches `44bf7548...`; internal `SHA256SUMS` PASS |

PR #166 remains open and unmerged. Its candidate scope includes migration 0041 for Dipay/QRIS Top Up, which conflicts with the locked Top Up-disabled non-cash contract. The downloaded artifact is verified as an exact-head QA artifact, **not a release artifact**. Run #14's own artifact list was empty; the artifact above was obtained from the separate exact-head PR CI run.

Run #14 also reported Owner credential preflight unresolved. Combined with production `owner_guard=0`, Owner bootstrap/authorization evidence remains a critical blocker.

## 6. Gate 0 decision delta

**Gate 0 remains NO-GO.** Newly confirmed evidence does not authorize functional round/ledger/schema/provisioning work or production deployment. Critical blockers remain:

1. Production schema is at 0028; canonical symbol, Global seed, 50,000 cap and BATCH retirement migrations are not live.
2. Owner bootstrap/credential acceptance is unproven; production `owner_guard` has zero rows.
3. Koin production account/ledger/round tables are empty; settlement triggers are schema evidence only.
4. Market Reference has no Koin runtime quote/chart integration or validated freshness/rights.
5. Public baseline has telemetry and 48 captures, but 10 route numeric visual comparisons and 7 asset statuses remain unresolved.
6. Restore/rollback and live acceptance evidence is not complete on the exact current production release candidate.
7. PR #166's exact-head artifact contains Top Up candidate scope and is not release eligible.

## 7. Change boundary

No public/auth page, production Worker, production D1, balance, ledger, round, settlement, user, secret, binding, domain or production deployment was changed. Only Gate 0 documentation on the existing audit branch was prepared.
