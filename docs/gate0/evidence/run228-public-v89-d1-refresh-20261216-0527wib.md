# Run 228 — fresh public baseline, Worker/D1 provenance and outcome contract recheck

**Timestamp:** 2026-12-16T05:29:34.782+07:00 (Asia/Jakarta)  
**Authoritative ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected internal name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH  
**ZIP integrity:** `unzip -t` PASS; embedded manifest 64/64 files verified, 0 missing, 0 mismatched.

## Identity and live deployment

- GitHub main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch at run start: `58d3078a1a0939d38c61bd892601e63862e1054b`; this run added evidence only on `audit/gate0-v11`.
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Worker created `2026-12-15T04:30:15.055542Z`; deployment created `2026-12-15T04:30:16.168586Z`; script ETag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Active handlers: `fetch`, `scheduled`; compatibility date `2026-11-16`; `nodejs_compat`.
- D1 binding `DB` points to existing `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker version metadata contains no Git commit/build SHA. Exact source-to-deployment commit remains **BELUM DIKETAHUI**. No deploy was performed.

## Fresh public capture and route probes

Cloudflare Browser Rendering produced the following current-origin results:

| Route | HTTP | Title / outcome | Evidence |
|---|---:|---|---|
| `/` | 200 | Biner | BINER | crawl `fcc2446a-4550-49eb-a55f-6076d61e2d11` |
| `/privacy` | 200 | Kebijakan Privasi | BINER | crawl `87bb0645-1ef1-4856-a089-2c22269ce466` |
| `/terms` | 200 | Syarat dan Ketentuan | BINER | crawl `cbec1b51-453d-4ae5-bd9b-f4d928e3aade` |
| `/mou/00000000-0000-4000-8000-000000000000` | 410 | Retired route, expected `page_error` | crawl `e6f87aca-a4c6-4c84-a805-0c751956d49b` |

Crawler reported `https://biner.my.id` robots origin available with HTTP 200. Direct Browser Rendering content calls hit HTTP 429 after the first request; subsequent crawl jobs completed and supplied the HTTP results above. A 429 from the renderer is not treated as an origin failure.

Fresh screenshot evidence (base64 files in this directory; decode with `base64 -d file.jpeg.base64 > file.jpeg`):

| Capture | Timestamp WIB | Viewport / actual image | SHA-256 of decoded JPEG |
|---|---|---|---|
| Home viewport | 05:28:20.439 | viewport 390x844, DPR 1; image 390x844 | `c88163571697bd1832c5b405b878f54c7561af0f974a23eff305a3985f67bb83` |
| Home full-page | 05:27:01.916 | viewport 390x844, DPR 1; image 390x1675 | `e21b4a62ad3062c3ea65db5c1857e85e21de04b2800c63748ed459b5cfecefc3` |

Both captures use mobile/touch emulation and JPEG quality 60. The viewport capture matches the historical 390x844 dimensions; numeric pixel comparison has **not** been run. Browser engine build remains BELUM DIKETAHUI because the supplied user-agent is not an engine-build attestation. The full-page capture is supplemental and is not compared with the historical viewport-sized image.

Current source `src/index.js` on main (blob `10ba2752bc426e1678fba64361c849df13e9471e`) maps legal routes `/privacy`, `/privacy-policy`, `/terms`, and `/terms-of-service` to static legal pages; root/index/admin/owner shell routes return `APP_HTML`. Legacy MOU APIs return 410 before dispatch, and `/mou/:uuid` returns 410 (source lines 432–453 and 763–764). No public route or auth page was changed.

Historical Run 222 evidence remains the broader route baseline: 40 route checks (38 HTTP 200, `/sitemap.xml` 404, invalid MOU 410) and 22 static assets HTTP 200. This run freshly rechecked four public paths plus robots, not all 40 routes. Public baseline therefore remains PARTIAL pending route-wide same-run status and pixel-diff reconciliation, including Admin/Owner login visual comparisons.

## Current production D1 — SELECT only

- 24 application tables plus Cloudflare internal `_cf_KV`; 56 table/index objects in `sqlite_master`.
- Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`.
- Aggregated users: 1 ACTIVE Admin, 3 ACTIVE Members; no Owner.
- `owner_guard=0`; `koin_accounts=0`; `koin_ledger=0`; `koin_policy_versions=0`; `koin_policy_batches=0`; `koin_policy_audit=0`; `koin_rounds=0`; legacy wallets=18.
- `koin_policy_versions` and `koin_rounds` table checks contain BATCH_QUOTA fields/values, and `koin_policy_batches` contains per-scope quota/remainder columns. However, active triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA inserts. Schema presence alone does not mean the mode works.
- Trigger `koin_round_validate_settlement` enforces 85–95% win profit and 1.85x–1.95x total; trigger `koin_round_validate_stake_bounds` enforces 100.00–100,000.00 Koin. Active ZIP requires payout factor 0.89–0.95 (1.89x–1.95x total) and does not establish those hard stake bounds.
- Reservation trigger moves stake from available to reserved; settlement trigger releases reserved and credits total payout only for MENANG, with immutable ledger events. This trigger design is present in schema but unexercised because there are no production Koin accounts or rounds.
- Every D1 read reports `rowsWritten=0`; `changed_db=false`. No DDL/DML, migration, export, restore or provisioning.

## Source and candidate CI

- Current main `src/koin-engine.js` resolves Global/Per User precedence but hardcodes `distributionMode: 'PROBABILITY'` and `batchSize: null`; `startRound` chooses outcome using per-round probability and snapshots PROBABILITY.
- Current source constants and settlement use 85–95% profit, not active ZIP 89–95%; source still applies 100–100,000 Koin stake bounds.
- PR #102 head `14c772aa33959a35041bf8ea3dbd751465d10284` has validation check run `152953411335` SUCCESS; deploy check run `152955740184` SKIPPED. PR review endpoint returns an empty list; no independent review recorded.
- No production Worker or D1 change.

## Gate 0 decision

**NO-GO.** Critical blockers remain: Owner guard/session/CSRF contract on deployed Worker; BATCH_QUOTA and payout contract mismatch; public baseline still partial; exact Worker source commit provenance unknown; restore rehearsal and independent PR review not evidenced. The run made progress on public baseline and live schema evidence but does not authorize functional implementation, migration, provisioning, or production deployment.

## Change boundary

Public pages/auth pages: unchanged. Production Worker: unchanged. Production D1: unchanged. Balances, ledger, rounds, settlements, users, sessions, and secrets: unchanged. Audit branch only: evidence and documentation.
