# Run 229 — 40-route public smoke and viewport screenshot

**Timestamp:** 2026-12-16T05:33:28.169+07:00 (Asia/Jakarta)  
**Main:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`  
**Active Worker:** `biner` v89, `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.

## Browser and route smoke

- Browser Run actual engine: `Chrome/159.0.8154.59`; UA: `Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/159.0.0.0 Safari/537.36`; viewport 390×844 CSS px, DPR 1, mobile/touch.
- Fresh smoke ran all 40 URLs in one Puppeteer session. Status counts: **38 HTTP 200, 1 HTTP 404, 1 HTTP 410**. All 22 unique static asset files (brand, coins, hero and run-block) returned HTTP 200; the additional `/favicon.svg` alias returned HTTP 200 after a 301 redirect to `/brand/biner-favicon.webp`.
- 404 is `/sitemap.xml`; 410 is the retired invalid MOU URL. No other route failed.
- Route list is the same 40-route manifest used by Run 215; no route or public page was changed.

## Screenshot and comparison limitation

- Reference: `baseline/public/home-390.jpeg` on `qa/gate0-local-d1-migration-check`, Git blob `9fe28addc6b615b345f66fbd78b85b8334cfbb10`, designated production capture dated 11 December 2026.
- Current screenshot: `docs/gate0/evidence/public/run229-home-v89-chrome159-390x844-202612160533wib.jpg.base64`, 390×844, DPR 1, mobile/touch, viewport screenshot (not full-page), JPEG quality 60.
- Decoded JPEG bytes: 13,053; SHA-256: `cfb59316b58f9fa59bb117a1633f83a1cff423747431990b820763c9cb6fa416`.
- The reference image is 390×1675 full-page while the current capture is 390×844 viewport. **No numeric pixel diff was run**; MAE, changed-pixel percentage and PSNR are intentionally not reported. The earlier tool output's undefined metric placeholders are superseded by this correction.
- The browser engine for the current capture is Chrome 159.0.8154.59. The historical reference's exact browser build remains BELUM DIKETAHUI.

## Evidence correction

The Run 228 Quick Actions screenshot files/metadata were removed because the text-file retrieval response was truncated and their decoded-byte hashes could not be independently verified. Do not use the earlier Run 228 Quick Actions hashes. The Run 229 Browser Run screenshot above is the current verified capture.

## Decision impact

- Public baseline: all 40 route responses refreshed; 38×200, sitemap 404, invalid MOU 410; 22/22 static assets HTTP 200.
- Home viewport screenshot is recorded with exact SHA-256. A same-dimension full-page capture/diff is still required, as are Admin/Owner visual comparisons and remaining viewport/legal-page numeric diffs. Public baseline stays PARTIAL.
- No public/auth source, Worker, production D1, balances, ledger, rounds, settlements, users or secrets changed.
