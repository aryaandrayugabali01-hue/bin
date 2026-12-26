# Run 493 — Public baseline matrix and production parity recheck

**Timestamp:** 2026-12-25T09:27:14+07:00 (Asia/Jakarta)
**Authority:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
**Authority SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
**Mode:** production read-only GET/SELECT + audit-branch evidence only

## 1. Identity

- Repository: aryaandrayugabali01-hue/bin.
- Main: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Audit PR #60 head before this run: c11175f7596fe4a45382f8c6f99126d556c05bc6.
- Worker: biner v89 / 100% traffic; version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Domain: https://biner.my.id.
- D1: binding DB, database biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

## 2. Public baseline

- Cloudflare Browser Rendering /content returned root HTTP 200, title Biner | BINER, HTML 570,802 bytes, CF-Ray a6f46bc0c84807bf-SLC.
- Next route attempt /index.html returned Browser Rendering API HTTP 429, error 2001, Ray ID a6f46c90dcb9d921-DFW; remaining requests in that batch were blocked by the connector 10-second wait requirement. This is not an origin status for those routes.
- Screenshot: docs/gate0/screenshots/run493-public-root-360x844.png; viewport 360×844, DPR 1, full page; actual PNG dimensions 360×1690; 429949 bytes; SHA-256 3e1bf0c64cff2eb490469f4c08602a43bc13636d63e64565c77a18bdb5672ba0.
- Prior Run 478/492 route HTTP evidence remains historical only; it is not represented as newly captured in Run 493.
- Same-viewport before/after pixel/SSIM comparison is BELUM DIKETAHUI. 430px and desktop current screenshots remain open.

## 3. Production D1

- Applied migration high-water mark: 0028 (0028_winrate_multiplier_contract.sql).
- Schema inventory: 24 application tables.
- Aggregate state: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner, 0 owner_guard; Koin accounts/ledger/rounds/policy versions/policy audit/batches all 0; legacy wallets 18; legacy ledger 0.
- D1 schema still allows BATCH_QUOTA in koin_policy_versions and koin_rounds, and still constrains koin_rounds.symbol to six legacy .vxc symbols. Production stake cap remains 100,000 Koin.
- D1 Studio queries were SELECT-only. Every query returned rows_written=0; no D1 mutation occurred.

## 4. QA / security review

- Audit branch exact-head Biner CI run 51701971284 (#3082): SUCCESS. Validate job passed module packing, dependency installation, full local D1 migration, source and regression tests. Deploy job SKIPPED. Snapshot restore job 51701971281 SKIPPED.
- PR #170 exact candidate CI run 51670111299 (#3066): SUCCESS. Deploy job SKIPPED.
- PR #170 formal review submissions: 0; inline review threads: 0. Independent human security review remains missing.

## 5. Decision

GATE 0: NO-GO. Public baseline is still partial; production D1/Worker parity and Owner/assignment/auth_epoch are absent; independent security review and production rollback acceptance are not evidenced. No functional or production release stage is authorized.

## 6. Change boundary

No public/auth source, production Worker, D1 schema/data, balance, ledger, round, settlement, user, secret, binding, domain or traffic was changed. Production D1 reads only; rows_written=0; changed_db=false.

## 7. Next task

G0-494-PUBLIC-BASELINE-REMAINING-VIEWPORTS-AND-RESTORE-001: capture remaining 430px/desktop public screenshots after Browser Rendering rate-limit window, then run exact-head isolated production snapshot restore and verify rollback compatibility. Continue independent source/CI checks while capture is rate-limited.

## 8. Production trigger inventory addendum

Read-only D1 Studio query inspected 34 triggers; rows_written=0.

- Active policy/round insert guards enforce PROBABILITY-only. The legacy batch table remains in schema and lacks INSERT/UPDATE retirement guards, though the active policy/round triggers reject BATCH_QUOTA use.
- Settlement trigger validates the BOS 85–95 profit component and total multiplier 18,500–19,500 with ceiling arithmetic.
- Production stake guard still allows 100,000 Koin, not the approved 50,000 maximum.
- Admin operation validation only checks an ACTIVE role=user target; it has no assignment predicate. admin_user_assignments is absent; owner_guard has zero rows.
- Legacy deposit/withdrawal/exchange tables and notification triggers remain. Worker endpoint reachability is BELUM DIKETAHUI from this schema query.

This trigger inventory does not authorize production schema or data changes.
## 9. Legacy finance API source proof

Deployed v89 source commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f; src/index.js blob 10ba2752bc426e1678fba64361c849df13e9471e, lines 413–447. The legacy route predicate includes wallet, transaction, deposit, withdrawal, exchange, Dipay, trading, Admin finance and Owner wallet paths. routeApi returns 410 / LEGACY_FEATURE_DISABLED before auth/Koin dispatch. Current main contains the same guard.

Production D1 still retains historical finance tables and notification triggers, but source proves the deployed v89 API paths are disabled. Runtime HTTP 410 per endpoint is BELUM DIKETAHUI in Run 493 because Browser Rendering rate-limited the next request. The bare GET /api/market is not blocked by this predicate; query variants with rates or symbol are blocked.
## 10. Cloudflare Workers route telemetry (24h)

Observability query filtered scriptName=biner and grouped path/status for 2026-12-24T02:27:14Z–2026-12-25T02:27:14Z.


## Run 493 — Cloudflare Worker route telemetry (24h)

Cloudflare Workers Observability query for script biner, timeframe 2026-12-24T02:27:14Z through 2026-12-25T02:27:14Z (24 hours). Grouped by $workers.event.path and $workers.event.response.status. These are observed Worker requests, not Browser Rendering synthetic checks.

| Path | Observed status | Count |
|---|---:|---:|
| / | 200 | 52 |
| /index.html | 200 | 1 |
| /privacy | 200 | 3 |
| /privacy-policy | 200 | 1 |
| /terms | 200 | 3 |
| /terms-of-service | 200 | 1 |
| /admin | 200 | 2 |
| /owner | 200 | 1 |
| /admin/login | 200 | 2 |
| /owner/login | 200 | 3 |
| /manifest.webmanifest | 200 | 28 |
| /favicon.svg | 301 | 1 |
| /api/health | 200 | 1 |
| /api/config | 200 | 1 |
| /api/market | 200 | 16 |
| /api/market | status 0 / canceled | 4 |
| /robots.txt | 404 | 13 |

Additional top-path telemetry observed /favicon.ico 404 (24 requests), /api/notifications 200 (23), and /api/auth/me 200 (20) / 401 (15). The 4 /api/market status-0 events were inspected in Workers events: outcome=canceled, originating from Browser Rendering HeadlessChrome/AI Assistant requests; they are not evidence of 4 origin 5xx responses. The /favicon.svg redirect destination /brand/biner-favicon.webp was observed 200 in the same 24h window.

This telemetry materially closes HTTP route coverage for the named public routes, but it does not replace the missing 430px and desktop screenshots or same-viewport visual comparison. /mou/{uuid} 410 and /not-found 404 remain supported by earlier direct Browser Rendering evidence.

Four /api/market status-0 events were inspected via the events view and had $workers.outcome=canceled, with Browser Rendering HeadlessChrome/AI Assistant user agent. These are synthetic browser cancellations, not origin 5xx responses. The destination of /favicon.svg, /brand/biner-favicon.webp, was observed 200 in the same window.

Telemetry improves HTTP evidence, but screenshot viewport matrix and quantitative visual comparison remain open.
## 11. 430px mobile screenshot

- Timestamp: 2026-12-25T09:38:00+07:00 (Asia/Jakarta).
- URL: https://biner.my.id/.
- Viewport: 430×932, DPR 1, mobile emulation and touch enabled, full-page capture.
- Artifact: docs/gate0/screenshots/run493-public-root-430x932.png.
- Actual PNG dimensions: 430×1727; bytes: 498318; SHA-256: 16bc751d915d7ee40a8a34366a63dc16f86f4911fa911ccc12fababca5a0651b.
- Desktop 1440×900 and same-viewport visual comparison remain outstanding.
## 12. 1440px desktop screenshot

- Timestamp: 2026-12-25T09:40:00+07:00 (Asia/Jakarta).
- URL: https://biner.my.id/.
- Viewport: 1440×900, DPR 1, desktop emulation, full-page capture.
- Artifact: docs/gate0/screenshots/run493-public-root-1440x900.png.
- Actual PNG dimensions: 1440×2086; bytes: 1154688; SHA-256: e0cb9cb2217c994bdbfb4b07a553050ffbba9ef055c29bfb0dcb463fe59fb8ec.
- Run493 current root screenshots now cover 360×844, 430×932 and 1440×900. Run491 390×844 is historical; same-viewport before/after comparison remains open.
## 13. Same-viewport visual comparison

- Current screenshot: docs/gate0/screenshots/run493-public-root-1440x900-viewport.png; viewport 1440×900, DPR 1, fullPage=false; 584116 bytes; SHA-256 895d8086790b2c0a68df3691da62192cf159a96ee0fdc9c90ef6b3fd93cc1d22.
- Previous screenshot: Run465 root 1440×900 SVG wrapper with embedded PNG; old image dimensions 1440×900.
- Current image dimensions: 1440×900.
- Comparison method: Chromium canvas; top-left 1440×900 crop; normalized RGB MAE, exact-pixel ratio, global grayscale SSIM and mean 8×8-window grayscale SSIM.
- Results: MAE 0.004958; exact-pixel ratio 98.152%; global SSIM 0.985918; local SSIM 8×8 0.964841.
- Interpretation: quantitative parity is NOT PASS; the large difference requires visual/source review. The earlier full-page screenshot comparison was not used because the image heights differed (2086 versus 900).
## 14. 390px mobile same-viewport visual comparison

- Current screenshot: docs/gate0/screenshots/run493-public-root-390x844-viewport.png; 390×844, DPR 1, mobile/touch, fullPage=false; 249976 bytes; SHA-256 cf4d09852144fa4e7bc91d831fa9d44fb3f5d6d591e986a10fef501cc931961e.
- Previous screenshot: Run465 root 390×844 SVG wrapper; old image dimensions 390×844.
- Current image dimensions: 390×844.
- Comparison method: Chromium canvas; 390×844 crop; normalized RGB MAE, exact-pixel ratio, global grayscale SSIM and mean 8×8-window grayscale SSIM.
- Results: MAE 0.007487; exact-pixel ratio 97.500%; global SSIM 0.981525; local SSIM 8×8 0.957035.
- Visual root parity is PASS at these thresholds; this does not close route-specific screenshot coverage for privacy, terms, admin login and owner login.
## 16. Final Run 493 root screenshot matrix


## Run 493 final root capture inventory and correction (2026-12-25T09:46:00+07:00, Asia/Jakarta)

Current root screenshots persisted in this run:

| Viewport | Artifact | PNG dimensions | Bytes | SHA-256 |
|---|---|---:|---:|---|
| 360×844 mobile, full page | run493-public-root-360x844.png | 360×1690 | 429,949 | 3e1bf0c64cff2eb490469f4c08602a43bc13636d63e64565c77a18bdb5672ba0 |
| 390×844 mobile, viewport only | run493-public-root-390x844-viewport.png | 390×844 | 249,976 | cf4d09852144fa4e7bc91d831fa9d44fb3f5d6d591e986a10fef501cc931961e |
| 430×932 mobile, full page | run493-public-root-430x932.png | 430×1727 | 498,318 | 16bc751d915d7ee40a8a34366a63dc16f86f4911fa911ccc12fababca5a0651b |
| 1440×900 desktop, full page | run493-public-root-1440x900.png | 1440×2086 | 1,154,688 | e0cb9cb2217c994bdbfb4b07a553050ffbba9ef055c29bfb0dcb463fe59fb8ec |
| 1440×900 desktop, viewport only | run493-public-root-1440x900-viewport.png | 1440×900 | 584,116 | 895d8086790b2c0a68df3691da62192cf159a96ee0fdc9c90ef6b3fd93cc1d22 |

Same-viewport root comparisons against Run465:

| Viewport | MAE | Exact pixels | Global SSIM | Local SSIM 8×8 | Result |
|---|---:|---:|---:|---:|---|
| 390×844 | 0.007487 | 97.500% | 0.981525 | 0.957035 | PASS |
| 1440×900 | 0.004958 | 98.152% | 0.985918 | 0.964841 | PASS |

Threshold used: global SSIM ≥0.98 and local SSIM 8×8 ≥0.95. The earlier full-page 1440 comparison (1440×2086 versus 1440×900) was dimension-mismatched and is excluded from parity conclusions.

Route-specific current screenshots for /privacy, /terms, /admin/login and /owner/login were attempted in one Browser Rendering script batch, but the connector returned an internal tool failure before artifacts were committed. No fresh route-specific screenshot or comparison is claimed for that batch. Existing Run465 route screenshots and Run493 24h HTTP telemetry remain the evidence for those paths.

Root screenshot coverage now spans 360/390/430/1440; public route-specific screenshot coverage remains PARTIAL.

## 17. Exact-head CI status after final documentation commits

- Latest audit branch head before this correction: b0e15e9fcff85623cbb13e1007b0d36a5116c046.
- Biner CI run 51711422247 (#3094) was IN_PROGRESS at the time of this evidence update.
- Gate 0 Production Snapshot Restore run 51711422259 (#405) was SKIPPED. The available GitHub connector exposes fetch and rerun-failed actions but no workflow_dispatch action; skipped restore cannot be re-run through the available action in this turn.
- No exact-head CI PASS or restore PASS is claimed for the final audit head.
## 18. Final CI result correction

- Biner CI #3094, run 51711422247, completed SUCCESS on commit b0e15e9fcff85623cbb13e1007b0d36a5116c046.
- All validation steps passed, including full migration history on isolated local D1, npm run check and npm test. Test log summary: 426 tests, 426 pass, 0 fail.
- Production deployment job was SKIPPED.
- Final audit commit 96de9ad840bf454a944ce2ab346a28ba0508f4e1 contains only documentation/evidence/screenshots; runtime source is unchanged from the tested commit. No exact-head CI run exists for this docs-only commit.
- Snapshot restore workflow run 51711422259 (#405) was SKIPPED. No restore PASS is claimed.