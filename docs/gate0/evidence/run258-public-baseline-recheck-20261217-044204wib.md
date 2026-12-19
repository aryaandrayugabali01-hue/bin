# Run 258 — Public route baseline recheck

**Timestamp:** 2026-12-17T04:42:04+07:00 (Asia/Jakarta)  
**Task ID:** `G0-RUN258-PUBLIC-ROUTE-BASELINE-AND-SMOKE-TEST`  
**Current main:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`  
**Audit branch before this update:** `2b699b7d281cc685cdf993d5c4f7357af0217c89`  
**Worker:** `biner` v89, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.  
**Domain:** `https://biner.my.id`.

## 1. Current source route ownership

Current-main `src/index.js` was re-read at blob `10ba2752bc426e1678fba64361c849df13e9471e`.

Source-defined page routes:

- `/` and `/index.html`: application/public shell.
- `/privacy` and `/privacy-policy`: privacy legal page.
- `/terms` and `/terms-of-service`: terms legal page.
- `/mou/:uuid`: retired route; current source returns HTTP 410.
- `/favicon.svg`: 301 redirect to `/brand/biner-favicon.webp`.
- `/manifest.webmanifest`: web app manifest.
- `/admin`, `/owner`, `/admin/login`, `/owner/login`: frozen application/auth/control shells.

Source-defined public GET APIs:

- `/api/health`
- `/api/config`
- `/api/market`

Auth/control APIs are separately inventoried in `API_INVENTORY.md`; they are not counted as public landing pages. Static assets remain 22 source-defined paths from `src/static-assets-brand.js`, `src/static-assets-core.js`, and `src/static-assets-extra.js`.

Source ownership remains:

- `src/index.js`: request router, page responses, static dispatch and public API entry points.
- `src/ui.js`: client rendering, public landing, auth states, role portals and Member UI.
- `src/public-shell.js`: public shell/header/footer/CSS.
- `src/legal-pages.js`: privacy and terms rendering.
- `src/static-assets-brand.js`, `src/static-assets-core.js`, `src/static-assets-extra.js`: static asset maps.

## 2. Existing verified live baseline evidence

The existing `PUBLIC_BASELINE.md` contains the following prior production captures and smoke runs, all on the same existing domain/Worker resource:

- Run 252: 42 URLs in one GET-only Browser Rendering session; 40×HTTP 200, 1×HTTP 404 (`/sitemap.xml`), 1×HTTP 410 (deliberately invalid retired MOU UUID); 22/22 static assets HTTP 200. Evidence: `evidence/public/run252-public-route-asset-smoke-20261217.json`.
- Run 249: 20-route subset; 18×200, sitemap 404, invalid MOU 410. Root screenshot at 390×844 CSS px, DPR 1, JPEG quality 60; SHA-256 `652a45570a5b4c2c1adb026d2bced5777ea55a09cdbe41a7d98a4027882a1c74`.
- Run 238: same-dimension full-page 390×1675 Home reference/current comparison; after masking only the moving awards ticker band, 0 changed pixels and normalized RGB MAE 0.000029. This is the latest persisted quantitative Home visual comparison.
- Run 252 screenshot recapture was rate-limited with Retry-After 16,292 seconds; that retry window had not elapsed at this run's timestamp. No additional screenshot request was sent.

## 3. Fresh probe in Run 258

- Web open was attempted for root, privacy, terms, manifest, favicon, Admin login, Owner login, and a deliberately invalid MOU UUID. Each returned `URL is not accessible via this tool`; no HTTP status, headers, body, redirect chain or screenshot was received.
- Web search for `site:biner.my.id BINER` returned no indexed results.
- Container `curl -sSIL --max-time 15 https://biner.my.id/` failed before HTTP with DNS error `Could not resolve host: biner.my.id` (curl exit 6).
- These are inspection-environment/tool limitations, not evidence that the production site is down or healthy.
- No new screenshot or screenshot SHA-256 is claimed. Prior Run 238/249/252 artifacts remain the latest accepted evidence.

## 4. Gate 0 public baseline result

**Status: PARTIAL / NO-GO for Gate 0.**

- Source route inventory and ownership are documented.
- Prior full route/asset smoke and screenshot evidence exist and remain valid historical production evidence.
- This run did not produce a fresh HTTP response or screenshot because the available external probes could not reach the domain and the Browser Rendering screenshot retry window remained active.
- Same-viewport visual comparison for all required public/auth surfaces is not complete. Existing Home comparison is PASS only for the documented 390×844 static region; Admin/Owner visual comparison and the complete current-release screenshot set remain outstanding.
- No public page, auth page, route, shared component, Worker, or D1 was changed.

**Next exact task:** `G0-RUN259-MARKET-REFERENCE-PROVIDER-FRESHNESS-AND-FALLBACK-TRACE`. Inspect current market provider/API, symbol mapping, timestamps/freshness/stale threshold, refresh and loading/error/disconnect/rate-limit/fallback states; verify the market remains visual-only and never feeds round outcome.
