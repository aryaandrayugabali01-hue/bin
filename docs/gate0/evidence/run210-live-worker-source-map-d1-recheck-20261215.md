# Run 210 — live Worker source-map and D1 revalidation

**Timestamp:** 2026-12-15T16:38:49+07:00 (Asia/Jakarta)  
**Mode:** production Cloudflare/GitHub inspection read-only; local/CI evidence review; audit-branch documentation only.  
**Authoritative package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## 1. Package verification

- Reopened the exact Library ZIP on this run.
- SHA-256 matches the authoritative digest.
- ZIP has 65 entries; embedded manifest lists 64 payload files. All 64 file sizes and SHA-256 values verified: **64/64 PASS**, zero mismatch.
- Re-read root `README.md`, `00_PANDUAN/00_MASTER_PLAN.md`, `02_KEPUTUSAN_PRODUK_FINAL.md`, `03_CATATAN_REVISI_11_DESEMBER_2026.md`, and `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`.
- The package confirms `PROBABILITY` and `BATCH_QUOTA` are both required, payout profit factor is 0.89–0.95 inclusive in 0.01 steps, and the exact Member disclosure includes effective winrate and GLOBAL/PER USER source. Minimum/maximum stake are explicitly not fixed by the package and remain **BELUM DIKETAHUI**.

## 2. Repository and CI identity

- Repository: `aryaandrayugabali01-hue/bin`.
- `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; GitHub branch API reports `protected=false`.
- Existing audit branch `audit/gate0-v11` before this evidence: `edb9299fc55c67e91292505c447d4c6c4e4d8a80`.
- Main exact-head Actions run #1293 completed successfully: source packing, dependency install, full local D1 migration history, `npm run check`, and `npm test`; **347/347 tests passed**. Production deploy job was skipped.
- PR #102 remains OPEN at `bd86316673fb420629022487aae18af4dcb0a8ae`. Exact-head Actions #1303 passed the same source/local-D1/check/test path: **358/358 tests passed**; production deploy job was skipped. GitHub PR review list is empty (0 reviews). The independent security review remains outstanding.

## 3. Active Worker source and deployment

- Cloudflare architecture re-read at `2026-12-15T09:37:06.302Z` (16:37:06 WIB): Worker `biner`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (#89), **100% traffic**. Custom domain `biner.my.id` remains enabled.
- Read-only `GET /workers/scripts/biner/content/v2` and its source map were inspected; no Worker deployment or settings mutation occurred.
- Deployed `src/ui.js` source-map content is 560,844 characters; current main blob `f11188470a6e39df566a3844792b4538eee3dbe4` is 580,405 characters. The deployed UI source contains zero `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds`, or `/api/koin/ledger` callsites, zero exact Koin non-cash disclosure, and zero canonical BTC/USDT, ETH/USDT, XAU/USD symbols. It still contains legacy `DATA CONTOH` (25 occurrences) and `Rp ` (49 occurrences). Current main has the Koin API callsites and canonical four-symbol picker. This confirms the Koin Member UI currently on main is not the UI source served by active Worker v89.
- Deployed `src/koin-engine.js` source-map content contains no `BATCH_QUOTA` or canonical BTC/USDT, ETH/USDT, XAU/USD, EUR/USD symbols; its visible constants are `MIN_WIN_PROFIT_PERCENT=85` and `MAX_WIN_PROFIT_PERCENT=95`. Current main also remains probability-only and 85–95. Deployed `src/index.js` source map matches current main length (57,313 characters) and retains the same Owner bootstrap/session-routing implementation.
- The source map is code evidence, not a live HTTP/browser rendering result. Active v89 page rendering remains unverified.

## 4. Production D1 SELECT-only snapshot

Database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

- `d1_migrations`: **28 applied**, latest `0028_winrate_multiplier_contract.sql` at `2026-12-15 04:30:11`. Main migrations 0029 and 0030 are not applied to production.
- `sqlite_master`: 26 named tables including internal `_cf_KV` and `sqlite_sequence`; Cloudflare metadata reports 24 application tables.
- Users by role/status: 1 active Admin and 3 active Member users. No Owner user; `owner_guard` row count 0.
- Koin operational counts: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_batches=0`, `koin_policy_audit=0`, `koin_admin_operations=0`. `koin_policy_control` has its singleton row.
- Legacy `wallets`: 18 rows (3 each for BTC, ETH, HT, IDR, TEST, USDT); every asset group has 0 non-zero available/locked rows. Legacy `ledger`, `exchange_trades`, `deposit_requests`, and `withdrawal_requests` each have 0 rows.
- Actual Koin balance model: `koin_accounts.available_cents/reserved_cents` are materialized balances; `koin_ledger` is immutable event history. Reservation/settlement triggers update the materialized account and write immutable ledger events. Koin accounts/ledger/rounds/policies are empty, so no production Koin balance reconciliation has occurred.
- Production schema has a `koin_policy_config_only_winrate` trigger that rejects Global mode other than `PROBABILITY`, and `koin_round_probability_only` rejects any non-Probability round. The tables contain Batch fields, but the active trigger/source does not permit batch execution.
- Production `koin_rounds.symbol` CHECK still allows only legacy `.vxc` symbols. Migration 0030 that adds canonical visual symbols is not applied.
- Production payout checks remain 85–95 profit / 1.85x–1.95x total. The stake trigger enforces 100.00–100,000.00 Koin, a limit not specified by the authoritative package.
- Read-only Time Travel bookmark: `00000374-00000000-00005142-5e95ebca74131bc6fa64748e5e8935c4`. The restore endpoint exists, but no restore was executed.
- All production D1 statements in this run were SELECT-only. Query metadata: `rows_written=0`, `changes=0`, `changed_db=false`.

## 5. Public HTTP baseline attempt

- Cloudflare architecture confirms the custom domain is attached and enabled.
- Direct `curl` attempts to `https://biner.my.id/`, `/privacy`, `/terms`, and the Worker `workers.dev` hostname failed DNS resolution (HTTP 000). Web search/open attempts also did not yield an HTTP response.
- Therefore current v89 HTTP statuses, screenshots, and same-viewport visual comparison remain **BELUM DIKETAHUI**. Existing v79 screenshots are historical and cannot be represented as a v89 baseline.

## 6. Owner/security candidate

- PR #102 includes Owner singleton guard, Member-session first bootstrap, atomic guard/role/session/audit batch, Origin/Fetch-Metadata CSRF enforcement, and atomic IP+identifier rate limiting.
- Exact-head local D1/CI integration path passed 358/358 on #1303. No independent security review is recorded; no production secret, Owner account, guard row, or Worker deployment was changed.
- Production settings were read by binding name only. Owner/bootstrap secret names are absent from the active binding set; no secret values were read.

## 7. Gate 0 decision and next task

**Gate 0 remains NO-GO.** Critical blockers include: active Worker v89 serves a legacy Member UI rather than current main Koin screens; current code/schema do not implement required BATCH_QUOTA; payout range differs from the package; production canonical symbol migration is unapplied; Owner bootstrap/secret readiness and independent security review remain unresolved; current v89 public HTTP/screenshot baseline is unavailable; main is unprotected; and production Worker rollback has not been drilled.

Next task: obtain an independent security review for PR #102 and complete the Owner readiness assessment, then obtain a fresh v89 public route/screenshot baseline through a working browser/DNS path. Keep the Gate 0 boundary intact until every critical decision-matrix item is evidenced.

## 8. Change statement

No production public/auth page, Worker version/traffic, D1 schema/data, user, session, balance, ledger, round, settlement, or secret was changed. This run added audit evidence only.

## 9. DNS record inventory supplemental — 2026-12-15T16:41:40+07:00

- Cloudflare zone lookup for `biner.my.id` returns zone status `active`.
- Apex DNS-record API response contains TXT verification and one proxied AAAA record `100::`; no A or CNAME record is present in the returned record set.
- The record inventory is configuration evidence only. Because `100::` is a proxied placeholder and public DNS resolution from the execution runtime fails, public A/AAAA resolution and HTTP reachability remain **BELUM DIKETAHUI**. No DNS record was changed.

## 10. Browser-rendered public route baseline — 2026-12-15T16:45:16+07:00

Cloudflare Browser Rendering was available, so the root route was captured rather than leaving the entire public baseline unknown.

| Route | HTTP | Title | Result |
|---|---:|---|---|
| `/` | 200 | Biner | BINER | PASS |
| `/privacy` | 200 | Kebijakan Privasi | BINER | PASS |
| `/terms` | 200 | Syarat dan Ketentuan | BINER | PASS |

- Root content response: 580,908 bytes; content type HTML; final URL remained `https://biner.my.id/`.
- Privacy content response: 19,368 bytes; HTML includes legacy wallet, deposit, and withdrawal disclosures.
- Terms content response: 19,794 bytes; HTML includes legacy wallet, deposit, withdrawal, IDR, and trading disclosures.
- Root screenshots captured with Chrome 152 / DPR 1 / JPEG quality 60: desktop 1440×1000 SHA-256 `a4d5c80c59e419d8ca33732a272d9591db194e7d91f2f6310dc2db38c866ae32` (88,544 bytes); mobile 390×844 SHA-256 `32ab38e380d6a949487bbd180aadb83a1c5c33285a01c386654f3fa1e493db95` (41,145 bytes).
- Evidence files: `docs/gate0/evidence/public/run210-v89-root-1440x1000-20261215.jpeg.base64`, `docs/gate0/evidence/public/run210-v89-root-1440x1000-20261215.json`, `docs/gate0/evidence/public/run210-v89-root-390x844-20261215.jpeg.base64`, and `docs/gate0/evidence/public/run210-v89-root-390x844-20261215.json`.
- Browser crawl job `3677f0f6-6c20-4601-9ef3-a9a2835880ff` completed with one discovered page (root); it did not discover legal/auth routes. The crawl reported robots state available and root status 200.
- Public route aliases, `/admin/login`, `/owner/login`, manifest, favicon, static assets, and 404/410 cases still require individual smoke evidence. Pixel comparison against the historical v79 screenshots has not been run.
- The public legal documents still describe wallet/trading/deposit/withdrawal functionality that conflicts with the current non-cash Member product contract. They are frozen by the owner instruction; this run recorded the discrepancy without editing public pages.
- Direct DNS resolution from the execution container still fails, but Browser Rendering successfully reached the custom domain. This is an environment resolver limitation, not evidence that the public site is down.

## 11. Admin login smoke — 2026-12-15T16:45:51+07:00

- `/admin/login`: Browser Rendering HTTP **200**, title `Admin Login | Biner`, final URL unchanged, HTML response 571,932 bytes, login markup present.
- No credentials were submitted; this was a GET/render smoke only.

## 12. Owner login page smoke — 2026-12-15T16:46:18+07:00

- `/owner/login`: Browser Rendering HTTP **200**, title `Owner Login | Biner`, final URL unchanged, HTML response 571,928 bytes, Owner login markup present.
- GET/render only; no credentials submitted. Page availability does not prove that Owner credentials, bootstrap secrets, or an Owner guard are configured.

## 13. Manifest route smoke — 2026-12-15T16:46:52+07:00

- `/manifest.webmanifest`: Browser Rendering HTTP **200**, content type `application/manifest+json`, final URL unchanged. Response manifest name `Biner`, short name `BINER`, start URL `/`.
- The manifest declares theme/background `#0a1020` and the existing brand favicon. This is public-page evidence only; no asset or manifest was changed.

## 14. Privacy alias route smoke

- `/privacy-policy`: Browser Rendering HTTP **200**, title `Kebijakan Privasi | BINER`, content type HTML, final URL unchanged. This confirms the alias route is active.

## 15. Terms alias route smoke

- `/terms-of-service`: Browser Rendering HTTP **200**, title `Syarat dan Ketentuan | BINER`, content type HTML, final URL unchanged. This confirms the terms alias route is active.

## 16. Favicon redirect smoke — 2026-12-15T16:47:40+07:00

- `/favicon.svg`: redirect **301** to `/brand/biner-favicon.webp`; final asset response **200**, content type `image/webp`. Browser Rendering returned the redirect chain and final URL.

## 17. Robots route smoke — 2026-12-15T16:48:02+07:00

- `/robots.txt`: Browser Rendering HTTP **200**, content type `text/plain; charset=utf-8`. Response begins with Cloudflare's crawler/content-signal notice; it is not an HTML route.

## 18. Sitemap route smoke — 2026-12-15T16:48:02+07:00

- `/sitemap.xml`: Browser Rendering HTTP **404**, JSON error code `NOT_FOUND`. The current source does not register a sitemap asset/route.
- Source route `/mou/{uuid}` returns HTTP 410 by explicit handler; a live smoke request was rate-limited (429), so the 410 remains source-verified, not live-verified.

## 19. Active production API health smoke — 2026-12-15T16:48:46+07:00

- `GET /api/health`: Browser Rendering HTTP **200**, JSON response `ok=true`, `database=true`, `mode=KOIN_PREVIEW`, `realExecution=false`, `legacyFeatures=DISABLED`, `koinEngine=READY`, `adminWinrate=NOT_CONFIGURED`.
- This confirms the production Worker can reach D1 and has the Koin engine tables, but has no active Global Winrate policy; rounds are therefore not enabled.
- `GET /api/config` was attempted but rate-limited (429); source inspection shows it advertises 100–100,000 Koin stake and 1.85x–1.95x total multiplier, both requiring contract review against the ZIP.

## 20. Active production API configuration smoke — 2026-12-15T16:49:12+07:00

- `GET /api/config`: Browser Rendering HTTP **200**.
- Response: `mode=KOIN_PREVIEW`, `legacyFeatures=DISABLED`, `realExecution=false`; Koin engine READY; initial provisioning 0; closedLoop true; Top Up DISABLED; precision 2; rounds.enabled false; durations 15/30/45/60/300; Global policy NOT_CONFIGURED; Per User AVAILABLE.
- Live response advertises `minimumPerRound=100`, `maximumPerRound=100000`, and payout `minimumTotalMultiplier=1.85`, `maximumTotalMultiplier=1.95`, `step=0.01`, includes stake, non-admin-configurable. These limits are not defined in the authoritative package; the payout total multiplier implies a profit component 0.85–0.95 and conflicts with required 0.89–0.95.
- No API mutation was sent.

## 21. Retired MOU route live smoke — 2026-12-15T16:50:10+07:00

- `/mou/00000000-0000-4000-8000-000000000000`: Browser Rendering HTTP **410**, text/plain response `Halaman MOU telah dihentikan.`. Synthetic UUID only; no user or production data accessed.
