## Run 329 public baseline recheck — 2026-12-19T10:31:28+07:00

- No new live public-route smoke test or same-version screenshot was captured in this run.
- Existing public evidence remains partial: same-version HTTP status and approved same-viewport historical visual comparison/pixel-diff/SSIM remain BELUM DIKETAHUI.
- PR #127's Member-only route cleanup is not merged and does not modify public/auth render paths.
- No public page, route, asset or content was changed. Public baseline remains **PARTIAL / NO-GO**.

Evidence: `evidence/run329-live-authority-ci-d1-reconciliation-20261219-1031wib.md`.

---

## Current public baseline boundary — Run 344 (2026-12-19)

- Domain: `https://biner.my.id`; Worker `biner` v89 at 100% traffic; main `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`.
- Fresh Browser Rendering origin HTTP 200: `/`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/admin/login`, `/owner/login`, `/admin`, and `/owner`. `/index.html` retains earlier HTTP 200 evidence; its Run 344 retry was API-rate-limited, not an origin response. `/manifest.webmanifest` remains 200; `/favicon.svg` source redirect remains 301→200.
- Current-v89 landing screenshots captured at 360×844, 430×932 and desktop 1440×900; prior 390×844 screenshot remains. SHA-256 values are recorded in the Run 344 sections below.
- Admin/Owner routes were verified only for unauthenticated shell reachability. Authenticated role/session behavior remains part of AUTH_ISOLATION_AUDIT.
- The 22 source-defined static asset routes have not all been individually rechecked against v89. MOU positive flow, approved same-version historical comparison and quantitative pixel/SSIM remain BELUM DIKETAHUI.
- Public/auth source and production deployment remain unchanged. Public baseline is PARTIAL / NO-GO until full route/asset and visual-comparison evidence is complete.

Evidence: Run 343 and Run 344 live Browser Rendering, screenshot and route evidence below.

---

## Run 304 — public baseline revalidation (2026-12-18T14:37:49Z)

Source-level public UI routes verified in current main:
- `/` and `/index.html` — public landing.
- `/privacy` and `/privacy-policy` — privacy legal page.
- `/terms` and `/terms-of-service` — terms legal page.
- Static references: `/manifest.webmanifest`, `/favicon.svg`, `/brand/biner-favicon.webp`.

The Worker source returns HTTP 200 for legal pages, but live HTTP status is **BELUM DIKETAHUI**. Direct `curl` could not resolve `biner.my.id`; web retrieval also failed. Cloudflare Browser Rendering screenshot API returned HTTP 429 / error 2001 and instructed waiting 33,967 seconds before retry. No current v89 screenshot was captured; retained v65 screenshots are not a same-version baseline.

Current legal copy still mentions wallet, deposit, withdrawal, asset exchange, and simulated trading. Public pages remain frozen by instruction; no copy or route was changed. Record this as a content-risk requiring separate approval.

Full evidence: [Run 304 reconciliation](evidence/run304-current-main-production-reconciliation-20261218.md).

---

## Run 282 — public route revalidation (partial)

Direct retrieval was attempted for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login`; the web retrieval service returned internal “not accessible” errors for all five. No HTTP status is claimed. Existing screenshot artifacts remain available, but current route-by-route HTTP status and same-viewport pixel comparison remain PARTIAL. No public page was changed. Full attempt details: `evidence/run282-live-package-worker-d1-pr-restore-20261218-0123wib.md`.

---

## Run 11 — fresh active-v65 mobile capture — 2026-12-12T00:35:34.387+07:00

- Captured the live public landing page https://biner.my.id/ through Cloudflare Browser Rendering while Worker v65 remained at 100% traffic.
- Screenshot: evidence/public/home-v65-390x844-20261212.jpeg.base64; metadata: evidence/public/home-v65-390x844-20261212.json.
- Capture: 390×844 CSS px, DPR 1, Chrome 152, JPEG quality 60, viewport screenshot (not full-page), 42,197 decoded bytes. Capture timestamp 2026-12-11T17:31:33.691Z / 2026-12-12T00:31:33.691+07:00. SHA-256 of decoded JPEG bytes: f96ec4e8095e538396aab08328697f574bb288daceb33e67ac2767e72c618d5b.
- Visual inspection confirms the frozen public landing still presents the legacy digital-asset/trading message and imagery. This is recorded as a product-copy mismatch against the new Member-only Koin scope; the approved public page was not edited.
- Existing active-v65 38-URL smoke evidence remains: 37 HTTP 200 and the deliberately invalid MOU UUID returns expected HTTP 404; all 22 static assets returned HTTP 200. The new screenshot is an additional fresh viewport capture, not a new 38-route HTTP run.
- Pixel diff/SSIM remains NOT RUN because there is no approved historical same-route screenshot at the same viewport/browser build. Positive MOU bearer-signing flow remains BELUM DIKETAHUI. Public/auth source and production routes remain unchanged.

---

## Current execution refresh — 2026-12-11

- Deployed Worker is now version 65 (deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`). GitHub Actions #432 deployed commit `e11a6a5e5370b452828a695d638af722f05c9adf`; the commit changed only `AGENTS.md`, repository README, and documentation. The current `main` head `1f05f2d08072441ac14f5890cfcab4c39efcd66b` is also documentation-only. Public route source ownership and blobs are unchanged from the screenshot baseline.
- Live Browser Rendering recheck on version 65: `GET /` returned HTTP 200 at 2026-12-11T09:34:59Z (16:34:59 WIB), title `Biner | BINER`, HTML content type. The response still carries the legacy description “BINER digital asset wallet and trading platform”; this is a recorded product-copy mismatch, not a change request to the frozen public page.
- Prior public smoke evidence `evidence/public/public-http-smoke-48713586013.txt` records 16 page/API route checks, all HTTP 200 (favicon path follows its redirect to 200). PR #32 CI #426 independently checks all 22 production static assets for HTTP 200 and expected media type, and its CORS probe confirms no `Access-Control-Allow-Origin` header. Those probes are read-only.
- Nine existing screenshot files and their SHA-256 records remain in `evidence/public/`; capture method is Chrome 152, fixed viewport, DPR 1, JPEG quality 60. Since the deployment commit changed documentation only, the public source pixels are expected unchanged. A fresh full screenshot set was not persisted in this run: Browser Rendering rate-limited subsequent requests with HTTP 429 after the first capture; direct fetch from the execution sandbox returned 403. Current route-by-route recheck on v65 is therefore partial, not a fresh all-routes pass.
- Public pages and auth pages remain unchanged. Current public root capture is evidence only; no public-source diff or production deployment was made by this audit branch.


---

# Public Baseline

**Baseline reference:** main `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; Worker active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (v89, 100%); domain `https://biner.my.id`.  
**Inspection mode:** source inventory + Cloudflare Browser Rendering HTTP/content checks + fixed-viewport production screenshots. No public page changes made.

## Route inventory from `src/index.js`

| Route | Source behavior | HTTP smoke status | Notes |
|---|---|---|---|
| `/` | Serves `APP_HTML`; unauthenticated render chooses `publicLandingView()` | **200** | Live Browser Rendering content: title `Biner | BINER`; 637,268 HTML characters at 1440×1000. Chrome 152 desktop/mobile screenshots stored below. |
| `/index.html` | Same application shell as root | **200** | Live Browser Rendering content: title `Biner | BINER`; 637,268 HTML characters at 1440×1000. |
| `/privacy` | `renderLegalPage('privacy')` | **200** | Live Browser Rendering content: title `Kebijakan Privasi | BINER`; 19,368 HTML characters at 1440×1000. |
| `/privacy-policy` | Alias to privacy page | **200** | Live Browser Rendering content: title `Kebijakan Privasi | BINER`; 19,368 HTML characters at 1440×1000. Chrome 152 full-page screenshot stored below. |
| `/terms` | `renderLegalPage('terms')` | **200** | Live Browser Rendering content: title `Syarat dan Ketentuan | BINER`; 19,794 HTML characters at 1440×1000. |
| `/terms-of-service` | Alias to terms page | **200** | Live Browser Rendering content: title `Syarat dan Ketentuan | BINER`; 19,794 HTML characters at 1440×1000. Chrome 152 desktop/mobile screenshots stored below. |
| `/mou/:uuid` | Returns HTTP 410 text `Halaman MOU telah dihentikan.` | BELUM DIKETAHUI | MOU template/UI removed in latest known upload; live HTTP status still unverified. |
| `/manifest.webmanifest` | Returns application manifest | **200** | Live Browser Rendering content returned the Biner web manifest (`name=Biner`, `short_name=BINER`, `start_url=/`, `display=standalone`). |
| `/favicon.svg` | Redirects to BINER favicon WebP | **Source 301 → final 200** | Browser navigation resolved to the favicon image; Browser Rendering exposed final 200, while source explicitly uses `Response.redirect(..., 301)`. Redirect response was not separately captured. |
| `/admin/login` | Serves shared application shell; Admin auth UI is client-rendered | **200** | Run 344 live content check at 390×844; unauthenticated shell only. |
| `/owner/login` | Serves shared application shell; Owner auth UI is client-rendered | **200** | Run 344 live content check at 390×844; unauthenticated shell only. |
| `/admin` | Serves shared application shell | **200** | Run 344 live content check at 390×844; authenticated access not proven. |
| `/owner` | Serves shared application shell | **200** | Run 344 live content check at 390×844; authenticated access not proven. |

Static logo/brand/core assets are served from Worker asset maps. Their complete route list and public HTTP status were not independently smoke-tested; BELUM DIKETAHUI.



## Complete static asset route inventory from current main

Source blobs were read directly from main. These are source-defined asset paths; HTTP status for each asset remains BELUM DIKETAHUI until individual live requests are made.

| Source file | Count | Asset routes |
|---|---:|---|
| `src/static-assets-brand.js` (`1ae4a61cbf8c526575f171e942a1ca11b60cb463`) | 5 | `/brand/biner-favicon.webp`, `/brand/biner-logo-dark.webp`, `/brand/biner-logo-dark-wide.webp`, `/brand/biner-logo-light.webp`, `/brand/biner-logo-light-wide.webp` |
| `src/static-assets-core.js` (`31d00596ac6efe372c19497bba5f297c1137196f`) | 6 | `/coins/bnb.svg`, `/coins/btc.svg`, `/coins/eth.svg`, `/coins/paxg.svg`, `/coins/sol.svg`, `/coins/usdt.svg` |
| `src/static-assets-extra.js` (`fd11281d511e001c9126ba3f2481175a97f1cb86`) | 11 | `/coins/xrp.svg`, `/hero/02-alternative-transactions.webp`, `/hero/03-expert-support.webp`, `/hero/1795070629700.webp`, `/hero/1795070738028.webp`, `/hero/biner-landing-cta.svg`, `/hero/biner-landing-hero.svg`, `/hero/biner-landing-promo.svg`, `/hero/biner-market-workspace.webp`, `/run-block/assets/list-hover.svg`, `/run-block/assets/list.svg` |
| **Total** | **22** | **22 source-defined static asset routes** |

## Source ownership

- `src/index.js`: request router, application shell response, static asset dispatch, public/legal/MOU route branching.
- `src/ui.js`: client-side `render()`, `publicLandingView()`, `authView()`, role portals and Member pages.
- `src/public-shell.js`: public header/footer markup and public/auth shell CSS.
- `src/legal-pages.js`: public legal document rendering.
- `src/mou-template.js`: public MOU signing template/client logic.
- `src/static-assets-brand.js`, `src/static-assets-core.js`, and `src/static-assets-extra.js`: exact Worker static asset path maps; `src/index.js` imports and dispatches these maps.

## Frozen public/auth baseline

The approved public pages and auth pages remain frozen. This audit branch contains documentation only. No source file or public route was changed. The latest main change before this audit was to Admin Winrate UI; the latest production deployment is Worker version ID above.

The repository's `src/public-shell.js` footer still contains earlier digital-asset/trading ecosystem wording. This differs from the new Koin-only Member product definition in the authoritative ZIP. It is recorded as documentation/product messaging drift, not changed here because public pages are owner-approved and frozen.

The root-level repository README also has an older asset-wallet trading description. The ZIP's root README supersedes that historical description for current work instructions; this audit did not edit the repository README.

## Screenshot and visual comparison requirements

| Required evidence | Result |
|---|---|
| Current-v89 landing screenshot coverage | **PASS** — 360×844, prior 390×844, 430×932 and desktop 1440×900; decoded JPEG SHA-256 recorded below |
| Current-v89 privacy/terms screenshots | BELUM DIKETAHUI — current live content/status is verified, but no matching current-v89 raster capture was persisted for both legal pages |
| Admin/Owner auth screenshot at same viewport | BELUM DIKETAHUI — route content status is 200; no auth screenshot or authenticated acceptance |
| Screenshot SHA-256 | **PASS** — current-v89 landing JPEG SHA-256 recorded for 360×844, 430×932 and 1440×900; prior 390×844 hash retained |
| Pixel/visual diff method | **NOT RUN** — no matching historical approved-release screenshot for same-route comparison; SSIM/pixel diff remains open |
| Viewport metadata (CSS px, DPR, browser) | **PASS** — current captures use fixed CSS viewport, DPR 1; 360×844, 430×932 and 1440×900; prior 390×844 metadata retained |

The uploaded visual reference/mockups are design references, not production screenshots, and must not be used as the baseline image for this table.

## HTTP smoke attempt

External inspection initially returned an internal open error. That historical failure is superseded for `/`, `/privacy-policy`, and `/terms-of-service` by the fresh Browser Rendering content checks below; all other route statuses remain unverified.

## Acceptance gap

The public baseline is PARTIAL. Twelve page/static route checks now have live reachability evidence: `/`, `/index.html`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/manifest.webmanifest`, `/favicon.svg` (source 301 then final 200), `/admin/login`, `/owner/login`, `/admin`, and `/owner`. Three public API GET routes (`/api/health`, `/api/config`, `/api/market`) returned HTTP 200 in the existing read-only CI probe. Remaining unknowns: positive `/mou/:uuid` bearer-link flow (production has no MOU rows), public MOU signing POST, Dipay callback, individual HTTP status for the 22 static asset paths, and authenticated Admin/Owner access. No approved historical same-route screenshots were found, so quantitative pixel comparison remains unavailable. Public/auth source remains frozen.

## HTTP smoke re-attempt — 2026-12-11T03:32:41.735+07:00

A fresh command-line attempt was made for /, /login, /register, /terms, /privacy, /help, /api/health, /api/config, /robots.txt, and /sitemap.xml on https://biner.my.id. The execution environment returned DNS resolution error Could not resolve host: biner.my.id for every request; curl reported transport result 000 and received no HTTP response. This is an inspection-environment/network limitation, not evidence of a site-side HTTP failure or success.

At the time of that historical attempt, no HTTP response or screenshot was available. Later Browser Rendering checks supersede the status for `/`, `/privacy-policy`, and `/terms-of-service`; the remaining routes are still BELUM DIKETAHUI. Public/auth pages remain unchanged.

## HTTP re-attempt — 2026-12-11T04:23:36+07:00

A fresh command-line request to `https://biner.my.id/` returned curl exit code `6` with `Could not resolve host: biner.my.id`. No response headers, body, or HTTP status were received. A separate browser open attempt returned an internal inspection error. These results describe the current audit network/browser limitation and do not establish that the production site is down or healthy.

Route HTTP status, redirect behavior, screenshot, viewport, device-pixel-ratio, browser version, screenshot SHA-256, and visual-diff results remain **BELUM DIKETAHUI**. No production screenshot was fabricated from the ZIP mockups. Public/auth routes and source remain untouched.


## Source route inventory refinement — 2026-12-11T05:23:22+07:00

Baseline source: main SHA db34a2608b48de7ac52a9d8d8c442a1dfd12feb1; Worker source blob SHA 3404333204784e93bfa5aaba4bcc00dd12041dae.

The following is the route map inferred from the current Worker source, not a claim that HTTP status was received. Current D1 read-only query returned system_control.is_paused=0; query metadata: rows_written=0, changes=0, changed_db=false.

| Route | Source behavior | Actual HTTP result |
|---|---|---|
| GET /, /index.html, /admin, /owner, /admin/login, /owner/login | Returns APP_HTML shell when application is not paused; /owner remains available during pause | BELUM DIKETAHUI |
| GET /privacy, /privacy-policy | Renders privacy legal page | BELUM DIKETAHUI |
| GET /terms, /terms-of-service | Renders terms legal page | BELUM DIKETAHUI |
| GET /mou/:uuid | Looks up public bearer-link MOU; returns 404 when missing, 410 when inactive, or 200 HTML for a valid pending/signed document | BELUM DIKETAHUI |
| GET /favicon.svg | Redirects to /brand/biner-favicon.webp with 301 in source | BELUM DIKETAHUI |
| GET /manifest.webmanifest | Returns web app manifest | BELUM DIKETAHUI |
| GET static paths present in STATIC_ASSETS_BRAND/CORE/EXTRA | Returns mapped binary asset with one-day public cache | BELUM DIKETAHUI |
| Unknown page path | Returns NOT_FOUND | BELUM DIKETAHUI |

Public/API entry points visible in source:
- GET /api/health, GET /api/config and GET /api/market.
- POST /api/auth/register and POST /api/auth/login; GET /api/auth/me and POST /api/auth/logout.
- GET /api/auth/google/start and GET /api/auth/google/callback.
- POST /api/public/mous/:uuid/sign, which is a public bearer-link action with PNG validation.
- POST /api/dipay/callback, dispatched to the provider callback handler before session enforcement.

The Admin/Owner paths above are application shells, not proof that the associated account can authenticate. The /login, /register and /help path names were not established as standalone Worker page routes by the inspected page router; client-side auth states are rendered within APP_HTML.

### Fresh transport checks

Web inspection attempts to open the production root, privacy, terms and the Worker workers.dev health/wallet endpoints returned inspection-tool internal errors. The execution container also could not resolve the production host. No HTTP response headers, status code, response body or screenshot were obtained. These failures are not evidence of site failure or success.

Screenshot files, SHA-256 hashes, viewport/device-pixel-ratio/browser metadata and visual diff remain BELUM DIKETAHUI. No ZIP mockup was misrepresented as a production screenshot. Public/auth source and routes were not changed.


## Fresh public transport attempt — 2026-12-11T06:24:41+07:00

A fresh web inspection of `https://biner.my.id/` returned `URL is not accessible via this tool`. This is a tooling/network result only and does not establish a production outage or successful HTTP response. Cloudflare confirms the custom domain is configured, but route HTTP status, redirects, response headers/body, screenshot, viewport/device-pixel-ratio, browser version, screenshot SHA-256 and visual comparison remain **BELUM DIKETAHUI**. No ZIP mockup was represented as a production screenshot; no public/auth route was changed.


## Additional production capture evidence — 2026-12-11T07:28:58+07:00

An existing, still-open Gate 0 QA PR was found and inspected: [PR #31](https://github.com/aryaandrayugabali01-hue/bin/pull/31), head branch `qa/gate0-local-d1-migration-check`, capture/test baseline commit `5639bd278ec093d806cb0e0142267f6e1bcf39da`, base `main` SHA `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`. The PR is unmerged and has not changed production.

The PR contains real production captures attributed in `baseline/public/README.md` to Cloudflare Browser Rendering API:

| Capture | Route | Viewport | File size | Git blob SHA |
|---|---|---:|---:|---|
| `home-360.jpeg` | `/` | 360 × 800 CSS px | 85,356 B | `18d714a9b9f6a89b1eafdf679a6c01e615e3e30a` |
| `home-390.jpeg` | `/` | 390 × 844 CSS px | 88,612 B | `9fe28addc6b615b345f66fbd78b85b8334cfbb10` |
| `home-430.jpeg` | `/` | 430 × 932 CSS px | 94,860 B | `c7a431322a6fabc543308cc5a0c59dbebed5e006` |
| `home-desktop-1440.jpeg` | `/` | 1440 × 1000 CSS px | 172,536 B | `3b5d59af26b830a1c8eb4c78ce751cc8d44e14dc` |
| `privacy-390.jpeg` | `/privacy` | 390 × 844 CSS px | 250,221 B | `0f8ffa682499a255e2f5a9cc19bea382c1955dfa` |
| `terms-390.jpeg` | `/terms` | 390 × 844 CSS px | 268,819 B | `f7f2982e83ec82e5f8cfc91e871419a986aa3c75` |

The same PR contains unauthenticated entry screenshots at 390 × 844 CSS px for `/?auth=login`, `/admin/login`, and `/owner/login`. The Owner capture is only the entry page, not a successful Owner session.

Important evidence distinction:
- The values above are Git blob SHA identifiers, not the required SHA-256 hashes of the image bytes. Cryptographic SHA-256 remains **BELUM DIKETAHUI**.
- `tests/gate0-baseline-dependency.test.mjs` passed in PR CI run #343 and exercises Worker route responses using an in-process `app.fetch` fixture. It verifies the source-level route response contract, not an external live HTTP request to production.
- The screenshots are attributed to the production Browser Rendering capture path, but actual live HTTP status/header records for every public route remain **BELUM DIKETAHUI**.
- Legal desktop captures, other public routes/assets, authenticated Member/Admin screens, screenshot SHA-256, and an actual same-viewport pixel-diff run remain open.

These captures improve the visual baseline substantially. They do not close the public HTTP and cryptographic evidence requirements. No public/auth source was changed.


## Verified screenshot SHA-256 — 2026-12-11T07:36:50+07:00

Correction to the earlier note: screenshot SHA-256 values have now been calculated from the exact base64-decoded repository file bytes. Decoded byte sizes match the capture README, and Git blob IDs match the recorded files.

| File | Bytes | SHA-256 |
|---|---:|---|
| `baseline/public/home-360.jpeg` | 85,356 | `a1d142fa16abb20699ca7de366ade669a5beafe734b93ec42ee7a3b0bee6fa01` |
| `baseline/public/home-390.jpeg` | 88,612 | `5517c6757bcfd3b967cf3ac02ef580ff6d0aadb5198252dba5d8420506c704b7` |
| `baseline/public/home-430.jpeg` | 94,860 | `d290f73b255daede2b4eec88bfa58d8519b19e9f65b9b62fe6ad0029b1ff4a40` |
| `baseline/public/home-desktop-1440.jpeg` | 172,536 | `3359f09c6499dcc4ef0eb50e0e7ae28eb384d557ab551afe5b6845292011d3cc` |
| `baseline/public/privacy-390.jpeg` | 250,221 | `58378dec7ab603aafcae8493cb3caaae8fe6cc0874f23118b69cf7f2e098cc70` |
| `baseline/public/terms-390.jpeg` | 268,819 | `6c66db46d896c3d2d2cce75c4a2a9e5e5f4859a262dff47f9594ffb8161de295` |
| `baseline/auth/user-login-390.jpeg` | 42,143 | `564ee6766800d7254a5b9e2f12dfc3c0b4662c822785ad5256b348a128b92fee` |
| `baseline/auth/admin-login-390.jpeg` | 9,277 | `055af34549cf5a0ef7949cafce652f0d643f4c5b21126767053a82f823156e41` |
| `baseline/auth/owner-login-390.jpeg` | 19,342 | `ca9384cdba1bcef16063b278201db18f272db59f5712c2e557719eaed07a4958` |

SHA-256 is now verified for all nine stored captures. Remaining public-baseline gaps are live external HTTP status/header evidence, legal-page desktop captures, coverage of the remaining public routes/assets, and same-viewport before/after comparison after any future visual change.

## Fresh transport attempt and CI probe — 2026-12-11T08:31:36+07:00

A fresh command-line GET attempt to both `https://biner.my.id` and `https://biner.premiumdigital-id.workers.dev` returned curl exit 6 (`Could not resolve host`), HTTP status `000`, and no response headers/body. This is an audit-runtime DNS limitation and does not establish a production outage or successful response.

The nine stored production/public and unauthenticated login-entry captures already have verified image-byte SHA-256 values in the section above. Remaining gaps are live external HTTP status/header/redirect evidence, legal-page desktop captures, complete route/asset coverage, and same-viewport pixel comparison.

To obtain a network-capable measurement, PR #31 head `f01c7bf2e6a7cfff0c2a8165ad7e0d99eb25f4e4` adds a separate `public-http-smoke` GitHub Actions job. It sends GET-only requests to `/`, `/index.html`, privacy/terms routes and aliases, manifest, favicon, login entry routes, Admin/Owner shells, and `/api/health`, `/api/config`, `/api/market`; it records curl exit, HTTP status, effective URL, content type, remote IP and redirect count as a downloadable artifact. The job is observational and does not write application data. No run for this head was visible at the time of this report; therefore no live HTTP result is claimed. The existing production deploy job remains gated to push/workflow_dispatch on `main`.

## External HTTP smoke — PASS for 15 GET endpoints, 2026-12-11T08:34:53+07:00

Evidence source: PR #31 GitHub Actions run #348, job `149667075680`, artifact `biner-public-http-smoke-48691295616` (artifact ID `16477380422`). Capture timestamp from artifact: `2026-12-11T01:34:53Z`. Every request was GET-only; curl exit code was 0 for all routes.

| Route | Final HTTP | Content type | Redirects | Result |
|---|---:|---|---:|---|
| `/` | 200 | text/html | 0 | PASS |
| `/index.html` | 200 | text/html | 0 | PASS |
| `/privacy` | 200 | text/html | 0 | PASS |
| `/privacy-policy` | 200 | text/html | 0 | PASS |
| `/terms` | 200 | text/html | 0 | PASS |
| `/terms-of-service` | 200 | text/html | 0 | PASS |
| `/manifest.webmanifest` | 200 | application/manifest+json | 0 | PASS |
| `/favicon.svg` | 200 | image/webp | 1 (to `/brand/biner-favicon.webp`) | PASS |
| `/?auth=login` | 200 | text/html | 0 | PASS |
| `/admin/login` | 200 | text/html | 0 | PASS |
| `/owner/login` | 200 | text/html | 0 | PASS |
| `/admin` | 200 | text/html | 0 | PASS |
| `/owner` | 200 | text/html | 0 | PASS |
| `/api/health` | 200 | application/json | 0 | PASS |
| `/api/config` | 200 | application/json | 0 | PASS |
| `/api/market` | 200 | application/json | 0 | PASS |

The job recorded the effective URL, content type, remote IP and redirect count for each route. This closes the live HTTP status/redirect smoke requirement for the listed endpoints. It is not an assertion of successful Member/Admin/Owner authentication; login paths returned the public application shell. API response bodies were not validated by this transport-only probe. `/mou/:uuid` and the complete static asset map were not exercised.

Run #348 also passed the validation job (384/384 tests, isolated local D1 migrations) and skipped the production deployment job. No public/auth source was modified.


## Live Browser Rendering route/header recheck — 2026-12-11T05:37:33.137Z (2026-12-11 12:37:33 Asia/Jakarta)

GET-only Browser Rendering inspection returned:
- `/`: HTTP 200; final URL `https://biner.my.id/`; content type `text/html; charset=utf-8`.
- Discovered public links on `/`: `/`, `/?auth=register`, `/?auth=login`, `/privacy`, `/terms`.
- `/privacy`: HTTP 200; final URL unchanged; content type `text/html; charset=utf-8`; response policy headers observed: CSP `default-src 'self'; img-src 'self' data:; style-src 'self' 'unsafe-inline'; font-src 'self'; script-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, and `Referrer-Policy: strict-origin-when-cross-origin`.
- The homepage response also included CSP, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, and restrictive Permissions-Policy.
- This is fresh route delivery/header evidence, not authentication success. Existing 15-route GET smoke remains the broader route status source. `/terms` was rate-limited by the Browser Rendering inspection API in this attempt; the prior CI GET smoke still records HTTP 200 for `/terms`.
- A legal desktop screenshot was generated by Browser Rendering, but the large binary was truncated in the connector response and could not be committed as a reproducible artifact. No new screenshot SHA is accepted. Existing nine screenshot artifacts/hashes remain the persisted baseline; legal desktop screenshot persistence and visual comparison stay OPEN.


## Public bearer MOU route regression — 2026-12-11T05:38:25.768Z (2026-12-11 12:38:25 Asia/Jakarta)

Fresh GET-only Cloudflare Browser Rendering check for `https://biner.my.id/mou/aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa` returned HTTP **404**, final URL unchanged, `application/json; charset=utf-8`, and `X-Frame-Options: DENY`. The UUID is synthetic and no account/record was accessed.
Source correlation on main: `src/index.js:1734` creates and returns a public `shareUrl` at `/mou/<id>` from the Admin MOU creation endpoint; `src/ui.js:3369` `portalFromPath()` recognizes only `/admin`, `/admin/login`, `/owner`, `/owner/login` and otherwise defaults to User; no `/mou/:uuid` route resolver or server page handler was found in `src/index.js` or `src/ui.js`. `mouView()` at `src/ui.js:4328` is the authenticated Member MOU list, not a bearer-link resolver. This proves the currently generated legacy public MOU share link is broken. It is recorded as a regression; no public/auth code was changed.


## Correction: `/mou/:uuid` is a valid Worker route — 2026-12-11T05:41:04.060Z (2026-12-11 12:41:04 Asia/Jakarta)

An earlier audit note incorrectly concluded that `/mou/:uuid` had no route resolver because the search inspected `src/ui.js`/literal path strings but missed the server-side regular-expression handler. That conclusion is withdrawn. Current `src/index.js` around line 2038 contains `const mouPage = pagePath.match(/^\\/mou\\/([0-9a-f-]{36})$/i)` and loads `mou_documents` by the bearer UUID; PENDING_SIGNATURE and SIGNED documents return HTML, inactive documents return 410, and missing IDs return `MOU_NOT_FOUND` 404. `tests/mou-workflow.test.mjs:64` also asserts the server route exists. The synthetic UUID returned 404 because the production `mou_documents` table currently has 0 rows (SELECT count only; rows_written=0, changed_db=false). This is expected no-record behavior, not a proven route regression. The public MOU route remains in the route inventory; positive live rendering is BELUM DIKETAHUI because no production MOU row exists. No code or data was changed.


## Current public route and asset ownership map — 2026-12-11T05:44:04.000Z (2026-12-11 12:44:04 Asia/Jakarta)

Current main commit: `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`.

| Public route/resource | Source owner | Current evidence |
|---|---|---|
| `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login` | `APP_HTML` from `src/ui.js`; shared public header/footer from `src/public-shell.js` | Browser Rendering GET: `/` 200, `/admin` 200, `/owner` 200. Other listed aliases are source-routed; live status not yet separately captured. |
| `/?auth=login`, `/?auth=register` | `src/ui.js` `isPublicLandingRoute()` + `authView()` | Public landing links and 13-test source regression suite verify these entry links. |
| `/privacy`, `/privacy-policy` | `renderLegalPage('privacy')` in `src/legal-pages.js` | `/privacy` Browser Rendering GET 200; script-src none CSP, no-store. Alias source-routed. |
| `/terms`, `/terms-of-service` | `renderLegalPage('terms')` in `src/legal-pages.js` | `/terms` Browser Rendering GET 200 from prior live check; alias source-routed. |
| `/mou/:uuid` | `src/index.js` bearer route + `src/mou-template.js` | Source handler exists; synthetic UUID returned expected 404 because production `mou_documents` count is 0. Positive live page not available without a record. |
| `/manifest.webmanifest` | `MANIFEST` constant in `src/index.js` | Source returns application/manifest+json; live status not separately captured. |
| `/favicon.svg` | `src/index.js` redirect to `/brand/biner-favicon.webp` | Source 301 redirect; live status not separately captured. |
| `/brand/*`, `/coins/*`, `/hero/*`, `/run-block/assets/*` | `src/static-assets-brand.js`, `src/static-assets-core.js`, `src/static-assets-extra.js` | 22 embedded assets: 5 brand, 6 coin, 9 hero/run-block. Source map hashes below; live asset smoke not separately captured this run. |

Source ownership hashes: `src/ui.js` `69928dc7dc539207d15e042b90d11c15574256d0`; `src/public-shell.js` `6434c250fd31318fcda08d19b8545d2073522eec`; `src/legal-pages.js` `83f212262ac46d6ccbe3fa48a3a26c7503663d6c`; `src/mou-template.js` `d2d9c9a76749d58d5f04aab6c5924144733cbbe1`; `src/static-assets-brand.js` `1ae4a61cbf8c526575f171e942a1ca11b60cb463`; `src/static-assets-core.js` `31d00596ac6efe372c19497bba5f297c1137196f`; `src/static-assets-extra.js` `fd11281d511e001c9126ba3f2481175a97f1cb86`.
`tests/public-landing-regression.test.mjs` (`3ed98db4ac4b7df3a7d84fccfbbf0fcd6b15301e`) contains 13 source-level regression tests for landing structure/copy, artwork, live ticker binding (no hardcoded quotes), auth CTA routes, responsive styles, legal header/footer, no-store behavior, Run Block and footer copy. It is not an HTTP smoke test. PR #32 CI #48721532940 passed the test step. The public page currently describes digital-asset trading, multi-asset wallet and Long/Short; these approved pages remain frozen per owner direction, and that content is recorded as a product-scope risk, not changed.
Production `system_control.is_paused` SELECT returned 0 (`rows_written=0`, `changed_db=false`), so the blank maintenance-shell branch is not active during this baseline.


## Live route status matrix extension — 2026-12-11T05:49:21.491Z (2026-12-11 12:49:21 Asia/Jakarta)

Additional GET-only Cloudflare Browser Rendering results:
- `/admin/login`: HTTP 200, final URL unchanged, `text/html; charset=utf-8`, CSP includes `script-src 'self' 'unsafe-inline'`, `frame-ancestors 'none'`, `X-Frame-Options: DENY`.
- `/owner/login`: HTTP 200, final URL unchanged, `text/html; charset=utf-8`, same auth-shell CSP and `X-Frame-Options: DENY`.
- `/manifest.webmanifest`: HTTP 200, final URL unchanged, `application/manifest+json; charset=utf-8`.
Combined with earlier live checks: `/`, `/privacy`, `/terms`, `/admin`, `/owner` all HTTP 200. `/mou/<synthetic UUID>` 404 is expected because production `mou_documents` count is 0. `/favicon.svg`, `/index.html`, aliases `/privacy-policy` and `/terms-of-service`, and individual static asset URLs remain to be checked. Browser Rendering rate-limits rapid calls (HTTP 429 from inspection API); the website itself did not return 429.


## Consolidated current public baseline — 2026-12-11T05:50:06.644Z (2026-12-11 12:50:06 Asia/Jakarta)

This section supersedes the earlier `BELUM DIKETAHUI` HTTP table and any unsupported screenshot-count statements in this file.

| Route | Current live evidence | Status |
|---|---|---|
| `/` | Browser Rendering GET, final URL unchanged, `text/html` | 200 |
| `/index.html` | Source maps to `APP_HTML`; not live-tested | BELUM DIKETAHUI |
| `/admin` | Browser Rendering GET, final URL unchanged, `text/html` | 200 |
| `/owner` | Browser Rendering GET, final URL unchanged, `text/html` | 200 |
| `/admin/login` | Browser Rendering GET, final URL unchanged, `text/html`, auth CSP | 200 |
| `/owner/login` | Browser Rendering GET, final URL unchanged, `text/html`, auth CSP | 200 |
| `/privacy` | Browser Rendering GET, final URL unchanged, `text/html`, strict no-script CSP | 200 |
| `/privacy-policy` | Source alias to privacy; not live-tested | BELUM DIKETAHUI |
| `/terms` | Browser Rendering GET, final URL unchanged, `text/html` | 200 |
| `/terms-of-service` | Source alias to terms; not live-tested | BELUM DIKETAHUI |
| `/manifest.webmanifest` | Browser Rendering GET, `application/manifest+json` | 200 |
| `/favicon.svg` | Source redirects to `/brand/biner-favicon.webp`; live redirect not yet tested | BELUM DIKETAHUI |
| `/mou/:uuid` | Synthetic UUID returned 404; production MOU count=0, so expected not-found. Valid bearer record page not live-tested | BELUM DIKETAHUI (positive path) |
| 22 embedded `/brand/*`, `/coins/*`, `/hero/*`, `/run-block/assets/*` assets | Source map verified; individual live status not tested | BELUM DIKETAHUI |

### Screenshot correction
Current audit branch tree contains no `baseline/` screenshot directory and no production screenshot artifacts. Earlier statements in the progress ledger referring to nine persisted screenshots are unsupported and are withdrawn. ZIP mockups and repository product artwork are not production baseline screenshots. Browser Rendering successfully generated an ephemeral legal screenshot, but its binary was truncated in the connector response and could not be committed; no screenshot hash is accepted. Landing/privacy/terms/admin/owner screenshots, viewport+DPR/browser metadata, SHA-256 image evidence and visual diff are still **NOT COMPLETE**.

### Consolidated source ownership and live headers
- Main SHA `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; Worker version 64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7`.
- `src/index.js` owns route dispatch, manifest, favicon redirect, MOU bearer route and static asset maps; `src/ui.js` owns APP_HTML/public/auth/member UI; `src/public-shell.js` owns shared header/footer; `src/legal-pages.js` owns privacy/terms; `src/mou-template.js` owns bearer MOU page; static asset maps are `src/static-assets-brand.js`, `src/static-assets-core.js`, `src/static-assets-extra.js`.
- `/privacy` CSP has `script-src 'none'`, `frame-ancestors 'none'`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`. Admin/Owner shell uses `script-src 'self' 'unsafe-inline'` and `X-Frame-Options: DENY`.
- `system_control.is_paused=0` by read-only SELECT. `tests/public-landing-regression.test.mjs` has 13 source-level checks; CI run #48723360803 passed the regression test step, but these are not live route/screenshot tests.
- The approved public landing still describes digital-asset trading, multi-asset wallet and Long/Short. It is frozen per owner instruction and was not changed; this remains a product messaging risk.


## Additional alias live checks — 2026-12-11T05:51:48.538Z (2026-12-11 12:51:48 Asia/Jakarta)

- `/index.html`: Browser Rendering GET HTTP 200, final URL unchanged, `text/html; charset=utf-8`, same landing links as `/`.
- `/privacy-policy`: Browser Rendering GET HTTP 200, final URL unchanged, `text/html; charset=utf-8`, same legal navigation as `/privacy`.
These results supersede BELUM DIKETAHUI for the two routes in the consolidated matrix. `/terms-of-service`, `/favicon.svg` redirect and individual static assets remain open.


## Terms alias live confirmation — 2026-12-11T05:52:43.386Z (2026-12-11 12:52:43 Asia/Jakarta)

`/terms-of-service` returned HTTP 200 via GET-only Browser Rendering, final URL unchanged, `text/html; charset=utf-8`, with `X-Frame-Options: DENY`. The consolidated live page/auth/manifest route count is now 11: `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/manifest.webmanifest`. `/favicon.svg` and individual static assets remain unverified.


## Favicon live redirect check — 2026-12-11T05:53:08.670Z (2026-12-11 12:53:08 Asia/Jakarta)

Browser Rendering GET `/favicon.svg` followed the source redirect and returned final HTTP 200 at `https://biner.my.id/brand/biner-favicon.webp`, content type `image/webp`, cache `public, max-age=86400`. Source in `src/index.js` declares the 301 redirect; Browser Rendering reports the final response after following it. This closes the favicon route check.


## Brand asset live smoke — 2026-12-11T05:53:30.140Z (2026-12-11 12:53:30 Asia/Jakarta)

`/brand/biner-logo-dark-wide.webp` returned HTTP 200, final URL unchanged, `image/webp`, `Cache-Control: public, max-age=86400`. This verifies the official wide dark logo asset path. The 22 embedded asset paths are mapped from source (6 coin core, 11 extra hero/run-block, 5 brand); individual live checks for the remaining 21 paths remain open.


## Coin icon asset live smoke — 2026-12-11T05:53:41.743Z (2026-12-11 12:53:41 Asia/Jakarta)

`/coins/btc.svg` returned HTTP 200, `image/svg+xml`, `Cache-Control: public, max-age=86400`. Coin asset route is live; remaining coin icons have source-map evidence but no individual live status.


## Hero asset live smoke — 2026-12-11T05:53:54.183Z (2026-12-11 12:53:54 Asia/Jakarta)

`/hero/biner-landing-hero.svg` returned HTTP 200, `image/svg+xml`, `Cache-Control: public, max-age=86400`. This verifies the public hero asset route; remaining hero/run-block assets are still source-mapped but not individually live-tested.


## Run Block asset live smoke — 2026-12-11T05:54:05.554Z (2026-12-11 12:54:05 Asia/Jakarta)

`/run-block/assets/list.svg` returned HTTP 200, `image/svg+xml`, `Cache-Control: public, max-age=86400`. Representative live asset checks now cover brand WebP, coin SVG, hero SVG and Run Block SVG; remaining mapped assets have not been individually requested.


## Representative static asset status matrix — 2026-12-11T05:54:33.221Z (2026-12-11 12:54:33 Asia/Jakarta)

| Asset | HTTP | Content type | Cache |
|---|---:|---|---|
| `/brand/biner-logo-dark-wide.webp` | 200 | image/webp | public, max-age=86400 |
| `/brand/biner-favicon.webp` (via `/favicon.svg`) | 200 final | image/webp | public, max-age=86400 |
| `/coins/btc.svg` | 200 | image/svg+xml | public, max-age=86400 |
| `/hero/biner-landing-hero.svg` | 200 | image/svg+xml | public, max-age=86400 |
| `/run-block/assets/list.svg` | 200 | image/svg+xml | public, max-age=86400 |
These representative checks cover all four static asset classes. The remaining mapped asset paths are source-verified but not individually live-tested.


## Verified production GET smoke and preserved screenshot evidence — 2026-12-11T12:56:50+07:00 (Asia/Jakarta; run start)

### Production HTTP smoke

Source: [GitHub Actions run #48713586013](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48713586013), job **Read-only production public HTTP baseline**. GET-only curl probes against the deployed domain; no application state mutation. Capture: `2026-12-11T04:29:26Z` (11:29:26 Asia/Jakarta). Branch/head: `qa/gate0-local-d1-migration-check` / `81f0b2817b06e65c951cbd7496e6364c9459ef5f`.

- Artifact: `biner-public-http-smoke-48713586013.zip`, ID `16487147310`.
- Artifact SHA-256: `af3f3e01ee47365be41bb2c040942080d6c9a372000f98e6ea2023b9b83ae22e`.
- Extracted text SHA-256: `1e6a2d3a9cfffa1e9c004f56b9da7b3c083ad2d0937a430d27695413bb3276d4`.
- All 16 requests returned curl exit 0 and final HTTP 200.

| Route | Final HTTP | Redirects | Content type |
|---|---:|---:|---|
| `/` | 200 | 0 | `text/html; charset=utf-8` |
| `/index.html` | 200 | 0 | `text/html; charset=utf-8` |
| `/privacy` | 200 | 0 | `text/html; charset=utf-8` |
| `/privacy-policy` | 200 | 0 | `text/html; charset=utf-8` |
| `/terms` | 200 | 0 | `text/html; charset=utf-8` |
| `/terms-of-service` | 200 | 0 | `text/html; charset=utf-8` |
| `/manifest.webmanifest` | 200 | 0 | `application/manifest+json` |
| `/favicon.svg` → `/brand/biner-favicon.webp` | 200 final | 1 | `image/webp` |
| `/?auth=login` | 200 | 0 | `text/html; charset=utf-8` |
| `/admin/login` | 200 | 0 | `text/html; charset=utf-8` |
| `/owner/login` | 200 | 0 | `text/html; charset=utf-8` |
| `/admin` | 200 | 0 | `text/html; charset=utf-8` |
| `/owner` | 200 | 0 | `text/html; charset=utf-8` |
| `/api/health` | 200 | 0 | `application/json; charset=utf-8` |
| `/api/config` | 200 | 0 | `application/json; charset=utf-8` |
| `/api/market` | 200 | 0 | `application/json; charset=utf-8` |

For `/favicon.svg`, the final URL is `/brand/biner-favicon.webp` after one redirect; the artifact records final 200 and redirect count, not the intermediate status code. At the time of this initial HTTP smoke capture, `/mou/:uuid` was not exercised because a valid document identifier is required; the negative path was later verified through Browser Rendering below. At the time of this initial smoke capture the static-asset matrix had not yet been exercised; it was closed by CI run #48725845900 and is documented below. The public HTTP job is separate from PR #31's failing validation job; PR #31 was not merged and its production deployment job was skipped. The local audit container cannot resolve `biner.my.id`; this is a local DNS limitation, not evidence of a production outage.

### Screenshot baseline files

The source PR #31 branch manifests attribute these files to production captures made through Cloudflare Browser Rendering on 11 December 2026. Nine image files were copied byte-for-byte into `docs/gate0/evidence/` and checked for JPEG signature, byte count, decoded dimensions and SHA-256. Git blob SHA is distinct from the calculated file SHA-256.

| Audit evidence file | Route | CSS viewport | Actual dimensions | Bytes | SHA-256 |
|---|---|---:|---:|---:|---|
| `evidence/public/home-360.jpeg` | `/` | 360×800 | 360×1690 | 85,356 | `a1d142fa16abb20699ca7de366ade669a5beafe734b93ec42ee7a3b0bee6fa01` |
| `evidence/public/home-390.jpeg` | `/` | 390×844 | 390×1675 | 88,612 | `5517c6757bcfd3b967cf3ac02ef580ff6d0aadb5198252dba5d8420506c704b7` |
| `evidence/public/home-430.jpeg` | `/` | 430×932 | 430×1727 | 94,860 | `d290f73b255daede2b4eec88bfa58d8519b19e9f65b9b62fe6ad0029b1ff4a40` |
| `evidence/public/home-desktop-1440.jpeg` | `/` | 1440×1000 | 1440×2086 | 172,536 | `3359f09c6499dcc4ef0eb50e0e7ae28eb384d557ab551afe5b6845292011d3cc` |
| `evidence/public/privacy-390.jpeg` | `/privacy` | 390×844 | 390×4113 | 250,221 | `58378dec7ab603aafcae8493cb3caaae8fe6cc0874f23118b69cf7f2e098cc70` |
| `evidence/public/terms-390.jpeg` | `/terms` | 390×844 | 390×4564 | 268,819 | `6c66db46d896c3d2d2cce75c4a2a9e5e5f4859a262dff47f9594ffb8161de295` |
| `evidence/auth/user-login-390.jpeg` | `/?auth=login` | 390×844 | 390×1050 | 42,143 | `564ee6766800d7254a5b9e2f12dfc3c0b4662c822785ad5256b348a128b92fee` |
| `evidence/auth/admin-login-390.jpeg` | `/admin/login` | 390×844 | 390×844 | 9,277 | `055af34549cf5a0ef7949cafce652f0d643f4c5b21126767053a82f823156e41` |
| `evidence/auth/owner-login-390.jpeg` | `/owner/login` | 390×844 | 390×844 | 19,342 | `ca9384cdba1bcef16063b278201db18f272db59f5712c2e557719eaed07a4958` |

Capture settings recorded by the source manifests: mobile/touch emulation for mobile captures, full-page JPEG quality 60; desktop home at 1440×1000 CSS px. Browser build/version and deviceScaleFactor/DPR were not recorded and remain **BELUM DIKETAHUI**. No paired before/after visual diff has been run. Future comparison must use the same URL, CSS viewport, browser build, DPR, mobile/touch mode, full-page setting and encoding; then compute pixel-difference and SSIM after masking dynamic content.

The source PR branch contains unrelated code/migration changes; only its read-only HTTP artifact and screenshot bytes/metadata are used here. No application source, public route, Worker or production D1 was changed by this audit.

## Complete static asset HTTP smoke — 2026-12-11T12:56:50+07:00 (Asia/Jakarta; run start)

Source ownership on current main: `src/index.js:6-8` imports `STATIC_ASSETS_BRAND`, `STATIC_ASSETS_CORE` and `STATIC_ASSETS_EXTRA`; `src/index.js:2024-2031` maps `/favicon.svg` to the favicon WebP and serves matched assets with their declared Content-Type and `Cache-Control: public, max-age=86400`. Source maps contain 5 brand + 6 core + 11 extra = **22 unique embedded assets**.

Read-only CI test added to the existing non-production PR #32 branch: `tests/gate0-public-assets-http.test.mjs`, commit `c2bf618aa51622722ba7128e2c3fd91876774e78`. It runs only on GitHub Actions, sends GET requests to `https://biner.my.id`, follows redirects, and asserts final HTTP 200, expected media type and non-empty body. It does not sign in or mutate state.

CI run [#48725845900](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/48725845900) completed SUCCESS on head `c2bf618aa51622722ba7128e2c3fd91876774e78`: **389/389 tests passed, 0 failed**. The new subtest `all 22 embedded production static assets return their expected media type` passed. The job also completed local D1 migration and isolated export/restore; production deployment was skipped.

| Embedded asset path | Expected media type | Result |
|---|---|---|
| `/brand/biner-favicon.webp` | `image/webp` | HTTP 200, non-empty body |
| `/brand/biner-logo-dark.webp` | `image/webp` | HTTP 200, non-empty body |
| `/brand/biner-logo-dark-wide.webp` | `image/webp` | HTTP 200, non-empty body |
| `/brand/biner-logo-light.webp` | `image/webp` | HTTP 200, non-empty body |
| `/brand/biner-logo-light-wide.webp` | `image/webp` | HTTP 200, non-empty body |
| `/coins/bnb.svg` | `image/svg+xml` | HTTP 200, non-empty body |
| `/coins/btc.svg` | `image/svg+xml` | HTTP 200, non-empty body |
| `/coins/eth.svg` | `image/svg+xml` | HTTP 200, non-empty body |
| `/coins/paxg.svg` | `image/svg+xml` | HTTP 200, non-empty body |
| `/coins/sol.svg` | `image/svg+xml` | HTTP 200, non-empty body |
| `/coins/usdt.svg` | `image/svg+xml` | HTTP 200, non-empty body |
| `/coins/xrp.svg` | `image/svg+xml` | HTTP 200, non-empty body |
| `/hero/02-alternative-transactions.webp` | `image/webp` | HTTP 200, non-empty body |
| `/hero/03-expert-support.webp` | `image/webp` | HTTP 200, non-empty body |
| `/hero/1795070629700.webp` | `image/webp` | HTTP 200, non-empty body |
| `/hero/1795070738028.webp` | `image/webp` | HTTP 200, non-empty body |
| `/hero/biner-landing-cta.svg` | `image/svg+xml` | HTTP 200, non-empty body |
| `/hero/biner-landing-hero.svg` | `image/svg+xml` | HTTP 200, non-empty body |
| `/hero/biner-landing-promo.svg` | `image/svg+xml` | HTTP 200, non-empty body |
| `/hero/biner-market-workspace.webp` | `image/webp` | HTTP 200, non-empty body |
| `/run-block/assets/list-hover.svg` | `image/svg+xml` | HTTP 200, non-empty body |
| `/run-block/assets/list.svg` | `image/svg+xml` | HTTP 200, non-empty body |

This closes the complete 22-path static-asset GET status matrix for the current main source map. `/mou/:uuid`, browser build/DPR metadata, legal desktop capture and paired visual diff remain open. The test exists only on PR #32 and is not deployed.

## MOU public route browser verification — 2026-12-11T06:13:17Z (13:13:17 Asia/Jakarta)

Source: `src/index.js:2043-2075`. The public `/mou/:uuid` handler validates a UUID, reads `mou_documents`, returns `404 MOU_NOT_FOUND` when no document exists, renders a page only for `PENDING_SIGNATURE` or `SIGNED`, and returns 410 for other terminal document states.

Fresh production D1 SELECT: `SELECT COUNT(*) AS count FROM mou_documents` returned **0**. No valid production MOU record exists for a positive-path capture.

Cloudflare Browser Rendering `content` request against synthetic UUID `00000000-0000-4000-8000-000000000001` returned **HTTP 404** with JSON code `MOU_NOT_FOUND`. Response metadata: `content-type: application/json; charset=utf-8`; `cf-ray: a68257ae8f884e9b-PHL`; `server: cloudflare`; `server-timing: cfEdge;dur=34,cfOrigin;dur=0,cfWorker;dur=295`; `cache-control: no-store`. The non-zero Worker timing and zero origin timing confirm this response reached the deployed Worker handler.

A Node `fetch` probe from GitHub Actions returned HTTP 403 with Cloudflare `Just a moment...` challenge HTML (`cf-ray: a682577dec102e2d-DFW`). Zone settings read-only: `browser_check=on`, `security_level=medium`; no Access apps or User-Agent rules were present; the only zone rate-limit rule targets leaked-password checks. This is consistent with a non-browser edge challenge, not the application MOU response. Exact challenge rule/event remains BELUM DIKETAHUI; no security setting was changed.

Diagnostic screenshot: `evidence/public/mou-not-found-browser-980x2121.jpeg`, 20,890 bytes, SHA-256 `e5f82ec21dfa5e4f6be85514ac28109fcfa6d9fdd4f3780369ba76a96a25c741`. The request asked for 390×844 mobile emulation, but the JSON error wrapper rendered at 980×2121 because it has no viewport meta; this is retained as a diagnostic capture, **not** a 390px visual baseline.

PR #32's Node-based MOU test was removed after it reproduced the Cloudflare challenge rather than the application response. The subsequent CI run #48726702692 passed 389/389; the Browser Rendering result above is the valid browser-based negative-path evidence. Positive MOU rendering remains unverified because production contains zero MOU rows.

## Fixed desktop Browser Rendering capture — 2026-12-11T06:14Z (13:14 Asia/Jakarta; Cloudflare Browser Rendering capture)

A fresh desktop full-page capture of `https://biner.my.id/privacy` was generated through Cloudflare Browser Rendering with requested viewport 1440×1000 CSS px, `deviceScaleFactor=1`, desktop mode, and User-Agent `Chrome/131.0.0.0`. Actual JPEG dimensions are 1440×2570; bytes 304,209; SHA-256 `33a5f8d67611a0afc41490a6c118edf269b6a8f0639f407b7f739be9ac48e50a`. Evidence file: `evidence/public/privacy-desktop-1440.jpeg`.

The requested User-Agent and DPR are recorded for reproducibility. The underlying Chromium build/version remains BELUM DIKETAHUI. This capture is the first desktop legal-page baseline with explicit DPR; terms desktop, a matching home desktop recapture and paired visual diff remain open.

## Terms desktop capture attempt and remaining visual baseline

Existing production GET smoke confirms `/terms` and `/terms-of-service` return HTTP 200; a 390×844 full-page terms screenshot is preserved from the earlier Browser Rendering capture. A fresh 1440×1000 desktop screenshot attempt did not produce an image: the `/terms` screenshot endpoint first returned API 404 (`Could not route to .../browser-rendering/screenshot`), then `/terms-of-service` returned HTTP 422 `Page.captureScreenshot: Cannot take screenshot with 0 width` (`cf-ray a68262b4881fad0e-MSP`). A subsequent content request returned HTTP 429 rate limit (`cf-ray a68262d5dc9cf370-MSP`) and requested a 10-second cooldown.

No terms desktop image or matching home desktop recapture is claimed. This is a Browser Rendering service limitation in this run, not an observed production route failure. The fixed desktop privacy screenshot is preserved; underlying Chromium build remains unknown; paired visual diff is not yet run.

## Desktop screenshot recovery attempts — 2026-12-11T13:29:07.295+07:00

The Cloudflare Browser Rendering screenshot endpoint was rechecked using the documented `POST /accounts/{account_id}/browser-rendering/screenshot` API and fixed desktop request settings (1440×1000 CSS viewport, DPR 1, Chrome 131 User-Agent):
- Default backend with the full-page request returned HTTP 422 `Page.captureScreenshot: Cannot take screenshot with 0 width` (Ray `a6826af25909e86d-IAD`).
- A successful screenshot response was returned once with the Kitesurf backend, but its 256,527-byte base64 image payload was truncated by the connector output limit before it could be persisted; Kitesurf also rejects `viewport.deviceScaleFactor`, `hasTouch` and `isMobile` as unsupported (HTTP 422, Ray `a6826e582dddd6c3-IAD`).
- Default backend viewport capture at JPEG quality 1 was also truncated at the 6,000-token response limit; a subsequent attempt received HTTP 429 rate limit (Ray `a6826ea00d9cb098-IAD`).

No complete image bytes were available to calculate SHA-256 or persist a new screenshot. No screenshot artifact or visual-diff result is claimed. Existing nine public/auth captures, privacy desktop capture and MOU diagnostic remain the only persisted screenshot evidence. Terms desktop and a matching recaptured home desktop remain open; this is a Browser Rendering response/transfer limitation, not a production route failure.


## Fixed desktop capture — terms of service — 2026-12-11T13:50:21+07:00

- **Task ID:** `G0-02-TERMS-DESKTOP-CAPTURE`.
- **Live HTTP:** Cloudflare Browser Rendering verified `https://biner.my.id/terms-of-service` returned HTTP 200; title `Syarat dan Ketentuan | BINER`; final URL unchanged.
- **Evidence file:** `docs/gate0/evidence/public/terms-desktop-1440.jpeg`.
- **Capture settings:** requested viewport 1440×1000 CSS px; DPR 1; desktop; User-Agent override Chrome 131.0.0.0; viewport capture (not full-page); JPEG quality 45.
- **Actual capture:** 1440×1000 px; 96,765 bytes; SHA-256 `b6c459d049cf35a8711e465cfa6655e55f0d57a438b3233eb4b25adbd0b09910`.
- **Browser metadata caveat:** User-Agent is the explicit request override, not verification of the underlying Chromium build. Actual browser binary version remains BELUM DIKETAHUI.
- **Production change statement:** read-only browser requests; no public/auth source, main, Worker, D1, balances, ledger, rounds, settlements, users, sessions or secrets changed.
- **Next exact item:** capture `/` using the same 1440×1000 / DPR 1 / User-Agent settings and compare the same-viewport captures. Gate 0 remains NO-GO.


## Fixed desktop capture — home route — 2026-12-11 (Asia/Jakarta)

- **Task ID:** `G0-02-HOME-DESKTOP-CAPTURE`.
- **Route:** `https://biner.my.id/`; screenshot endpoint returned a JPEG data URL successfully. The separate rendered-HTML status check was rate-limited (HTTP 429) and is not claimed as a fresh HTTP smoke result in this entry.
- **Evidence file:** `docs/gate0/evidence/public/home-desktop-1440.jpeg`.
- **Capture settings:** requested viewport 1440×1000 CSS px, DPR 1, desktop; explicit Chrome 131 User-Agent override; screenshotOptions viewport capture, JPEG quality 45. Actual pixel dimensions were not parsed independently in this run and remain BELUM DIKETAHUI.
- **File evidence:** 76,974 bytes; SHA-256 `523269cd7ee9a564d0908898c1274814d5d463a3e571d5d7f912068e1db81de1`.
- **Pairing:** terms desktop screenshot is stored at `evidence/public/terms-desktop-1440.jpeg` with requested same viewport/DPR/UA; privacy desktop evidence is stored at `evidence/public/privacy-desktop-1440.jpeg`. A same-viewport pixel/structural comparison has not yet been run; do not treat screenshot capture as visual-baseline acceptance.
- **Browser metadata:** actual Chromium build remains BELUM DIKETAHUI; UA override is not proof of browser binary version.
- **Production change statement:** read-only screenshot attempt only; no public/auth source, main, Worker, D1, balances, ledger, rounds, settlements, users, sessions or secrets changed.


## Current public baseline refresh — 2026-12-11T13:56:17+07:00

### Live route checks
- `GET /` through Cloudflare Browser Rendering rendered HTML successfully: HTTP 200, title `Biner | BINER`, final URL `https://biner.my.id/`.
- `GET /terms-of-service` rendered HTML successfully: HTTP 200, title `Syarat dan Ketentuan | BINER`, final URL unchanged.
- The 22 static asset paths already recorded in this file have successful GET evidence from the read-only CI probe. This refresh did not repeat each asset request.
- The previous synthetic `/mou/:uuid` negative path is an expected application 404 `MOU_NOT_FOUND` because production `mou_documents=0`; it is not a public landing-route outage.

### Persisted desktop screenshots
| Evidence | Actual pixels | Bytes | SHA-256 |
|---|---:|---:|---|
| `evidence/public/home-desktop-1440.jpeg` | 1440×1000 | 76,974 | `523269cd7ee9a564d0908898c1274814d5d463a3e571d5d7f912068e1db81de1` |
| `evidence/public/terms-desktop-1440.jpeg` | 1440×1000 | 96,765 | `b6c459d049cf35a8711e465cfa6655e55f0d57a438b3233eb4b25adbd0b09910` |
| `evidence/public/privacy-desktop-1440.jpeg` | 1440×2570 full-page | 304,209 | `33a5f8d67611a0afc41490a6c118edf269b6a8f0639f407b7f739be9ac48e50a` |

The home and terms captures were requested at 1440×1000 CSS pixels, DPR 1, desktop, with the same Chrome 131 User-Agent override and JPEG quality 45. Privacy is the previously saved full-page capture with requested 1440×1000 CSS viewport and DPR 1. These are current production references. The underlying Chromium binary version is not exposed by the browser endpoint and remains BELUM DIKETAHUI; User-Agent override is not equivalent to binary metadata.

### Visual review method and result
The stored home, terms and privacy captures were opened from the audit branch and manually reviewed side by side. The shared public header has consistent BINER logo styling, navy surfaces, and orange Gabung CTA. This review covers current-state visual consistency only. No same-route historical release image was available for a quantitative pixel diff, so visual regression comparison remains PARTIAL.

### Public product-scope finding
The visible terms page describes BINER as a digital-asset wallet/sandbox trading service and mentions IDR deposit/withdrawal. This conflicts with the locked future Koin non-cash product definition. Public/auth pages are frozen by the package; no public wording or component was changed during Gate 0. Record this as a release-scope risk for the later approved change-control stage.

### Change boundary
All routes were inspected read-only. Only evidence/report files were changed on the audit branch. Public/auth source, main, Worker, D1 and user data remain unchanged.


## Additional mobile and alias evidence — 2026-12-11T14:05:34+07:00

### Mobile captures
| Page | Requested viewport / DPR | Browser emulation | Actual pixels | Bytes | SHA-256 |
|---|---|---|---:|---:|---|
| Home `/` | 390×844 / DPR 1 | isMobile=true; Android 13 Pixel 7 UA override, Chrome 131 | 390×844 | 37,691 | `c90c6f6a8db010c59dd9d1e441df4aa9a59ee689af9d2638bdadbdb6921ac918` |
| Terms `/terms-of-service` | 390×844 / DPR 1 | isMobile=true; Android 13 Pixel 7 UA override, Chrome 131 | 390×844 | 38,679 | `5a0b8453bbc7a805b94e7a5229a5fea81aca8eaec976d176701e1e30020577ad` |

Stored files: `evidence/public/home-mobile-390.jpeg` and `evidence/public/terms-mobile-390.jpeg`. The UA string is a requested override; actual Chromium executable/build remains BELUM DIKETAHUI. These are current-state captures, not old-vs-new release screenshots.

### Additional route observations
- `GET /privacy-policy`: HTTP 200, title `Kebijakan Privasi | BINER`, final URL unchanged.
- `GET /favicon.svg`: HTTP 301 to `/brand/biner-favicon.webp`; destination HTTP 200, content type `image/webp`, 96×96.
- `GET /manifest.webmanifest`: HTTP 200, content type `application/manifest+json`.
- Biner-scoped telemetry observed `/terms`, `/terms-of-service`, `/privacy`, and `/privacy-policy` as GET 200.
- The sampled Biner telemetry recorded `/robots.txt`, `/sitemap.xml`, and `/favicon.ico` as 404. Whether these are required product routes is BELUM DIKETAHUI.
- `/admin`, `/admin/login`, `/owner`, `/owner/login` were observed as GET 200. This is route smoke only, not proof of protected operation readiness.

No public/auth source, page content or production configuration was changed.


## Mobile screenshot checksum correction — 2026-12-11T14:07:00+07:00

The previous SHA-256 value recorded for `terms-mobile-390.jpeg` was generated by an incomplete checksum routine and is superseded. The image bytes were re-read from the successful same screenshot response and SHA-256 recomputed using the full standard SHA-256 round constants.

- `home-mobile-390.jpeg`: 390×844 px, 37,691 bytes, SHA-256 `c90c6f6a8db010c59dd9d1e441df4aa9a59ee689af9d2638bdadbdb6921ac918`.
- `terms-mobile-390.jpeg`: 390×844 px, 38,679 bytes, corrected SHA-256 `5a0b8453bbc7a805b94e7a5229a5fea81aca8eaec976d176701e1e30020577ad`.

Both screenshots were requested with viewport 390×844 CSS px, DPR 1, `isMobile=true`, Android 13 Pixel 7 / Chrome 131 User-Agent override, JPEG quality 50. Underlying browser binary version remains BELUM DIKETAHUI.


## Browser inspection retry — 2026-12-11T14:25:56+07:00

Direct open attempts for `/`, `/terms-of-service`, `/privacy-policy`, `/favicon.svg` and `/manifest.webmanifest` returned internal inspection errors from the available web inspection path. No HTTP status, response header, screenshot or site availability conclusion is inferred from these failures.

Previously stored browser/HTTP evidence remains intact: current-state desktop and mobile screenshots, checksums, root/terms/privacy route observations, privacy alias, favicon redirect and manifest response. The current public baseline remains PARTIAL because the browser executable/build is unknown and no historical same-route release capture exists for quantitative visual comparison. No public/auth page was changed.


## Fixed-viewport browser baseline refresh — 2026-12-11T15:32:13+07:00

### Browser build verified
A temporary Cloudflare Browser Rendering DevTools session was created, queried through the browser-version endpoint, then closed. Actual browser metadata:
- Browser: `Chrome/152.0.7977.64`
- User-Agent: `HeadlessChrome/152.0.7977.64`
- CDP Protocol: `1.3`
- V8: `15.2.124.18`
- WebKit build: `537.36 (@506c834ecceaa943c5f41e6cfe7f68acb5c45346)`

This closes the prior “underlying browser build BELUM DIKETAHUI” gap for the new captures. The temporary browser session was closed after metadata retrieval.

### New production captures
All captures were requested from the live domain through Cloudflare Browser Rendering using DPR 1 and the actual Chrome 152 runtime, without a Chrome 131 User-Agent override. The GitHub Contents API accepts UTF-8 text, so the JPEG bytes are persisted as base64 text files; the listed SHA-256 values are calculated from the decoded JPEG bytes.

| Page | CSS viewport / capture | Decoded JPEG | Bytes | SHA-256 | Persisted evidence |
|---|---|---:|---:|---|---|
| Home `/` | 1440×1000, DPR 1, desktop, viewport capture, JPEG q25 | 1440×1000 | 57,144 | `ac49dcaeddf81c61129da03acb9ed92dc4f06c77e8c904660c041dfcc3a4e950` | `evidence/public/home-desktop-1440x1000-chrome152.jpeg.base64` |
| Terms `/terms-of-service` | 1440×1000, DPR 1, desktop, viewport capture, JPEG q25 | 1440×1000 | 69,941 | `ec51950b9fdad9723c173868800348634f6b275d0ae17a7a3bb51ee64f15f234` | `evidence/public/terms-desktop-1440x1000-chrome152.jpeg.base64` |
| Privacy `/privacy-policy` | 1440×1000, DPR 1, desktop, full-page capture, JPEG q20 | 1440×2570 | 164,259 | `82c616df2ce96225cd3f46bf310239414b7c59958025325fd921c2682fde8c31` | `evidence/public/privacy-fullpage-1440-chrome152.jpeg.base64` |
| Home `/` | 390×844, DPR 1, mobile + touch, viewport capture, JPEG q25 | 390×844 | 25,749 | `88f93018da25be4b9a1e8a32cd646d0c3ed1f9eb1b61011b455c5ef6729ee28a` | `evidence/public/home-mobile-390x844-chrome152.jpeg.base64` |
| Terms `/terms-of-service` | 390×844, DPR 1, mobile + touch, viewport capture, JPEG q25 | 390×844 | 25,888 | `c2c0dcd0193dcdb186d13f59110405a32cfea88bc08fcafb2a491b59e0bb28ab` | `evidence/public/terms-mobile-390x844-chrome152.jpeg.base64` |

To reconstruct a raw JPEG from a persisted evidence file, decode its base64 content (for example, `base64 -d file.jpeg.base64 > file.jpeg`). The JPEG dimensions and decoded byte lengths were checked from the stored files after commit.

The earlier mobile Terms capture remains in the prior evidence set (390×844, 38,679 bytes, SHA-256 `5a0b8453bbc7a805b94e7a5229a5fea81aca8eaec976d176701e1e30020577ad`); it used the prior Chrome 131 User-Agent override. A retry captured Terms at 390×844 using the actual Chrome 152 runtime and persisted the decoded-byte hash above. A fresh content/status inspection was still rate-limited by Cloudflare (HTTP 429); no new HTTP status is inferred from the screenshot endpoint.

### Comparison method and remaining gap
- Desktop Home and Terms are captured at the same 1440×1000 CSS viewport and DPR 1; mobile Home is 390×844 at DPR 1.
- Existing current-state captures remain available for side-by-side review. The current captures are not a historical before/after pair.
- A quantitative same-route historical pixel comparison against the prior approved release is still BELUM DIKETAHUI because no matching historical release screenshot was found in the audit evidence.
- No public page, public source component, auth page, Worker, or production configuration was changed.


### Terms route HTTP/content verification — 2026-12-11T15:37:07+07:00
A fresh Browser Rendering content request for `https://biner.my.id/terms-of-service` returned HTTP 200, title `Syarat dan Ketentuan | BINER`, and 19,794 HTML characters at a 1440×1000 CSS viewport. This independently verifies the live Terms route status; the matching Chrome 152 desktop and mobile screenshots are persisted above.


Fresh Browser Rendering content verification for `https://biner.my.id/privacy-policy` returned HTTP 200, title `Kebijakan Privasi | BINER`, and 19,368 HTML characters at 1440×1000 CSS viewport. The matching Chrome 152 full-page desktop screenshot is stored above.

Fresh Browser Rendering content verification for `https://biner.my.id/index.html` returned HTTP 200 with the same `Biner | BINER` title and 637,268 HTML characters as `/` at 1440×1000 CSS viewport.

Fresh Browser Rendering content verification for `https://biner.my.id/privacy` returned HTTP 200 with title `Kebijakan Privasi | BINER` and 19,368 HTML characters. This confirms the short privacy route and its `/privacy-policy` alias return the same live legal page.

Fresh Browser Rendering content verification for `https://biner.my.id/terms` returned HTTP 200 with title `Syarat dan Ketentuan | BINER` and 19,794 HTML characters. This confirms the short Terms route and its `/terms-of-service` alias return the same live legal page.

Fresh Browser Rendering content verification for `https://biner.my.id/manifest.webmanifest` returned HTTP 200 and the expected Biner manifest payload. The endpoint wrapper returned 390 characters of rendered JSON content; response content-type metadata was not exposed by this Browser Rendering call.

Fresh Browser Rendering navigation to `https://biner.my.id/favicon.svg` resolved to the favicon image with final HTTP 200. Current main source explicitly returns `Response.redirect(new URL('/brand/biner-favicon.webp', url), 301)`; the Browser Rendering content response exposed only the final status, not the intermediate redirect status.

Fresh unauthenticated Browser Rendering GET for `https://biner.my.id/admin/login` returned HTTP 200 with the shared `Biner | BINER` application shell (637,268 HTML characters). This verifies route reachability only; no credentials were submitted and no authenticated Admin session was created.

Fresh unauthenticated Browser Rendering GET for `https://biner.my.id/owner/login` returned HTTP 200 with the shared `Biner | BINER` application shell (637,268 HTML characters). This verifies route reachability only; no credentials were submitted and no authenticated Owner session was created.

Fresh unauthenticated Browser Rendering GET for `https://biner.my.id/admin` returned HTTP 200 with the shared `Biner | BINER` application shell (637,268 HTML characters). This verifies shell route reachability only, not successful Admin authentication or access to protected data.

Fresh unauthenticated Browser Rendering GET for `https://biner.my.id/owner` returned HTTP 200 with the shared `Biner | BINER` application shell (637,268 HTML characters). This verifies shell route reachability only, not successful Owner authentication or access to protected data.


## Public API smoke status evidence

Read-only GitHub Actions probe `#48713586013` recorded HTTP 200 and JSON content type for `GET /api/health`, `GET /api/config`, and `GET /api/market`. This is reachability evidence only; it does not establish complete response schemas, CORS/preflight, external consumer attribution, or authenticated behavior. The public MOU signing POST and provider Dipay callback were not invoked.

## Revalidated archived live HTTP smoke artifact — 2026-12-11T17:29:07+07:00

- Downloaded the existing GitHub Actions artifact `biner-public-http-smoke-48713586013`, artifact ID `16487147310`, from run ID `48713586013` on branch `qa/gate0-local-d1-migration-check`, head `81f0b2817b06e65c951cbd7496e6364c9459ef5f`.
- Capture timestamp: `2026-12-11T04:29:26Z` (11:29:26 WIB). The artifact contains 16 GET route checks; all have `curl_exit=0` and final HTTP status 200.
- Routes: `/`, `/index.html`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/manifest.webmanifest`, `/favicon.svg`, `/?auth=login`, `/admin/login`, `/owner/login`, `/admin`, `/owner`, `/api/health`, `/api/config`, `/api/market`.
- `/favicon.svg` resolves through one redirect to `/brand/biner-favicon.webp` (final HTTP 200, `image/webp`). HTML routes return `text/html`; API routes return `application/json`; manifest returns `application/manifest+json`.
- Downloaded ZIP SHA-256: `af3f3e01ee47365be41bb2c040942080d6c9a372000f98e6ea202b9b83ae22e`. Extracted `public-http-smoke.txt` SHA-256: `1e6a2d3a9cfffa1e9c004f56b9da7b3c083ad2d0937a430d27695413bb3276d4`.
- This smoke capture predates Worker v65 deployment at `2026-12-11T08:55:44Z`; it is valid historical live-route evidence, not a fresh all-route pass against v65. A fresh complete v65 screenshot/HTTP refresh remains incomplete. Current direct web inspection could not retrieve the domain in this execution.
- Existing nine screenshot files and hashes remain the recorded baseline. No screenshot was regenerated or public/auth source modified in this run.


## Run 5 revalidation — 2026-12-11T18:23:30+07:00

- Current `main` SHA: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- Active Worker deployment confirmed by Cloudflare: version ID `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, deployment ID `96b26110-9432-4d9d-915b-2e7193fd9c54`, traffic 100%.
- Existing nine screenshot artifacts and SHA-256 values remain the recorded baseline. Earlier smoke evidence covered 16 routes, but predates the currently active Worker deployment; it is historical evidence, not a fresh all-route pass.
- Fresh direct inspection was attempted through the web reader and container HTTP client. The web reader could not retrieve the domain; the container could not resolve `biner.my.id` (DNS resolution failure). Therefore no new HTTP status or screenshot is claimed for this run.
- No public/auth source or assets were modified. Current active-deployment all-route visual comparison remains **BELUM DIKETAHUI** pending a browser-capable capture.

 
## Run 6 active-deployment HTTP refresh attempt — 2026-12-11T19:29:18+07:00

- Attempted direct GET requests to `https://biner.my.id/`, `/api/health`, `/api/config`, and `/api/market` using the container HTTP client. All four failed before HTTP with DNS resolution error `curl: (6) Could not resolve host: biner.my.id`; HTTP status is **not available**.
- Web reader attempts against `https://biner.my.id` and the Worker preview hostname also returned an internal fetch error. No HTTP status or screenshot is claimed from those attempts.
- Existing 16-route smoke evidence and nine fixed-viewport screenshots remain historical artifacts; their capture predates active Worker v65 deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`.
- Current active-deployment all-route HTTP and same-viewport screenshot baseline remains **BELUM DIKETAHUI**. No public/auth source or asset was modified.


## Run 6 source-level public API ownership inventory — 2026-12-11T19:36:00+07:00

In addition to the 16 historical public GET route checks, current-main source exposes two non-page public/integration POST handlers:
- `POST /api/public/mous/:uuid/sign`: public MOU recipient signing, ID-addressed pending document, no session guard in dispatcher.
- `POST /api/dipay/callback`: external Dipay webhook, HMAC signature verification inside handler.

These are source-level route findings only. Current Worker v65 HTTP status, redirect/content-type, screenshot and external-provider reachability remain **BELUM DIKETAHUI** because the live hostname could not be resolved during Run 6. No public page or auth page was modified.


## Run 7 active-deployment public smoke refresh — 2026-12-11T20:29:46+07:00

- Re-attempted 8 direct GETs: /, /privacy, /terms, /api/health, /api/config, /api/market on biner.my.id, plus / and /api/health on the Worker preview hostname.
- All 8 requests failed before HTTP with curl exit 6 (Could not resolve host); reported HTTP status was 000. getent ahosts biner.my.id returned no address rows.
- This is a fresh environment DNS blocker, not evidence of an HTTP 4xx/5xx response or a production outage. No new HTTP success, screenshot, or visual comparison is claimed.
- Existing screenshots and the 16-route smoke artifact remain historical evidence predating active v65. A same-viewport refresh against v65 remains BELUM DIKETAHUI until DNS/browser retrieval is available.
- Public/auth files and routes were not modified.



## Run 8 — active Worker v65 live baseline refresh (2026-12-11; Asia/Jakarta)

### Cloudflare DNS and origin identity
- Cloudflare zone `biner.my.id` is **active** and not paused. Assigned nameservers: `marty.ns.cloudflare.com` and `sharon.ns.cloudflare.com`.
- Apex Worker custom-domain DNS record is an automatically managed, proxied `AAAA 100::` record with `origin_worker_id=85cc90f0dbe7ecd9e6dbc8a6c86e87d91f981c8b`; Cloudflare marks the record read-only. A Google verification TXT record also exists. No manual DNS mutation was performed.
- The execution container's resolver still returns no address for `biner.my.id`, but Cloudflare Browser Rendering reached the same custom domain and received live origin responses. The local resolver failure is not evidence of a production outage.

### Fresh live route responses
Cloudflare Browser Rendering `content` metadata returned these origin responses on active Worker v65:

| Route | HTTP | Final URL / title | Content type |
|---|---:|---|---|
| `/` | **200** | `https://biner.my.id/` · Biner \| BINER | `text/html; charset=utf-8` |
| `/privacy` | **200** | `https://biner.my.id/privacy` · Kebijakan Privasi \| BINER | `text/html; charset=utf-8` |
| `/terms` | **200** | `https://biner.my.id/terms` · Syarat dan Ketentuan \| BINER | `text/html; charset=utf-8` |
| `/api/health` | **200** | JSON health response; database reachable, SANDBOX_TRADING, realExecution=false | `application/json; charset=utf-8` |
| `/api/market` | **200** | JSON market snapshot; source Kraken, isLive=true, stale=false | `application/json; charset=utf-8` |

The `/api/config` Browser Rendering retry was rate-limited (HTTP 429 from the Browser Rendering service, Retry-After 10 seconds); no site HTTP result is inferred for that attempt. Prior CI evidence remains separately identified in QA_RELEASE_BASELINE.md.

### New active-v65 screenshot evidence
All three screenshots were captured from the production custom domain at **1440 × 1000 CSS px**, DPR 1, JPEG quality 82, using Cloudflare Browser Rendering's default Chrome 152 user agent. SHA-256 values below are computed from the decoded JPEG bytes, not Git object IDs.

| File | Route | Bytes | SHA-256 |
|---|---|---:|---|
| `evidence/public/home-v65-1440.jpeg` | `/` | 132,098 | `f8761649a0695bc65f96ba7b46676b6f89c2705c7e36ea688f8071e9d788c975` |
| `evidence/public/privacy-v65-1440.jpeg` | `/privacy` | 162,409 | `b771694d01984e58ad79c2657fa748e7ae0d31e28274a7bd71865cb522322da3` |
| `evidence/public/terms-v65-1440.jpeg` | `/terms` | 162,818 | `741104540c7a03e39d56ab49a2aa07f784a5c7cbc0b10f00c4425a81daad8696` |

The terms capture ran from `2026-12-11T14:32:11.288Z` through `14:32:13.288Z` (21:32:11.288–21:32:13.288 WIB). Exact capture timestamps were not returned by the first home and privacy screenshot calls; their file bytes and SHA-256 are verified. The files are committed under `docs/gate0/evidence/public/` on the audit branch.

### Remaining public-baseline gaps
- Fresh v65 checks are still required for `/index.html`, `/privacy-policy`, `/terms-of-service`, `/manifest.webmanifest`, `/favicon.svg`, `/admin/login`, `/owner/login`, `/admin`, `/owner`, the positive `/mou/:uuid` bearer-link flow, and all 22 static assets.
- `/api/health` and `/api/market` are live 200; `/api/config` remains BELUM DIKETAHUI for this fresh live pass.
- No approved historical same-route image set was found for quantitative pixel-diff comparison. The new captures establish a current active-v65 baseline, not a historical before/after diff.
- Public/auth source and production routes were not changed.



## Run 8 continuation — additional live routes and auth-shell evidence (2026-12-11T14:36Z–14:37Z)

Additional Cloudflare Browser Rendering origin results on active Worker v65:

| Route | HTTP | Final URL / title | Content type |
|---|---:|---|---|
| `/index.html` | **200** | `/index.html` · Biner \| BINER | `text/html; charset=utf-8` |
| `/privacy-policy` | **200** | `/privacy-policy` · Kebijakan Privasi \| BINER | `text/html; charset=utf-8` |
| `/terms-of-service` | **200** | `/terms-of-service` · Syarat dan Ketentuan \| BINER | `text/html; charset=utf-8` |
| `/manifest.webmanifest` | **200** | `/manifest.webmanifest` | `application/manifest+json` |
| `/admin/login` | **200** | `/admin/login` · Biner \| BINER | `text/html; charset=utf-8` |
| `/owner/login` | **200** | `/owner/login` · Biner \| BINER | `text/html; charset=utf-8` |

The admin login shell was captured at 390×844 CSS px, DPR1, JPEG quality82. Evidence: `evidence/auth/admin-login-v65-390.jpeg`, 29,735 bytes, SHA-256 `fdc2ff8cb1568fbe0cad0137ce544a30fc02a8a4d95374664b18a1f3ae2706d6`, capture window `2026-12-11T14:36:49.208Z`–`14:36:51.200Z` (21:36:49.208–21:36:51.200 WIB).

A new Owner-login screenshot attempt and a favicon content probe were rate-limited by the Browser Rendering service (HTTP 429 / rate-limit code 2001). This is not an origin HTTP result. The Owner-login route itself had already returned HTTP 200 through a separate content probe. No authenticated Owner session or dashboard access was exercised.

Current live route coverage is now 11 HTTP-200 routes: `/`, `/index.html`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/manifest.webmanifest`, `/admin/login`, `/owner/login`, `/api/health`, `/api/market`. Still BELUM DIKETAHUI: `/admin`, `/owner`, `/favicon.svg` final response, valid positive MOU bearer flow, and each of the 22 static assets. `/api/config` also remains unverified in this live pass due Browser Rendering rate limiting.



## Run 8 — consolidated active-v65 route and static-asset smoke (38 URLs)

A single Cloudflare Browser Rendering Playwright session navigated to the production root and fetched all source-defined public routes and static assets from the same origin. Full machine-readable response metadata, response-byte counts and SHA-256 hashes are stored in `evidence/public/public-v65-smoke.json`.

- **38 URLs checked:** 12 page/auth/legal/manifest/favicon routes, 1 deliberately invalid MOU UUID route, 3 public API routes, and all **22/22 static assets** found in `src/static-assets-core.js`, `src/static-assets-extra.js`, and `src/static-assets-brand.js`.
- **37 URLs returned HTTP 200**; the deliberately invalid MOU UUID returned expected HTTP 404 `MOU_NOT_FOUND`. No static asset failed.
- `/favicon.svg` correctly redirects to `/brand/biner-favicon.webp` and returns image/webp 200.
- `/admin`, `/owner`, `/admin/login`, and `/owner/login` all return the application HTML shell with HTTP 200. This is route reachability only, not authenticated access or role-authorization proof.
- `/api/health`, `/api/config`, and `/api/market` all return HTTP 200. Health/config report SANDBOX_TRADING and `realExecution=false`; deposit, payout, broker and custody integrations are NOT_CONFIGURED. Market snapshot is Kraken, live and not stale, but contains only legacy ticker symbols.
- The invalid MOU test does not prove the positive bearer-signing flow; production `mou_documents` has no test record and no synthetic production row was created.
- Static asset SHA-256 values, response content types and byte lengths are in the JSON evidence file. All 22 assets returned 200.

This closes the active-v65 public page/alias/manifest/favicon/static-asset HTTP inventory. Remaining public-baseline work is positive MOU flow evidence (requires an isolated QA record) and a quantitative visual comparison against an approved historical same-viewport image. No public/auth source was changed.



### Run 8 final screenshot/auth capture supplement
- Active-v65 Owner login screenshot is now persisted at `evidence/auth/owner-login-v65-390.jpeg`: 390×844 CSS px, DPR1, JPEG, 20,079 bytes, SHA-256 `6c55925e6708ddab11970807b0597017993e3b94eaaab98ca042eaa9d52378df`; capture `2026-12-11T14:41:11.530Z`–`14:41:12.084Z`. Navigation returned HTTP 200 and title `Owner Login | Biner`.
- The active-v65 Admin login screenshot is persisted at `evidence/auth/admin-login-v65-390.jpeg`: 390×844, DPR1, 29,735 bytes, SHA-256 `fdc2ff8cb1568fbe0cad0137ce544a30fc02a8a4d95374664b18a1f3ae2706d6`.
- The complete 38-URL route/asset response record, including all 22 static-asset SHA-256 values, is stored in `evidence/public/public-v65-smoke.json`. It supersedes earlier statements that individual static-asset status was unknown.
- A pixel-diff attempt using Browser Rendering to fetch old/new JPEGs from raw GitHub failed at cross-origin `fetch` with a Browser Rendering 422. No pixel-diff metric is claimed. The comparison method remains: same URL/viewport/DPR/browser build, decode to RGBA, pixel-difference heatmap plus SSIM, mask only documented dynamic regions, then manual review. A matching approved historical reference still needs to be established.


## Run 12 — public-flow QA update

- Existing active-v65 route/asset smoke evidence remains the recorded baseline: 38 source-derived URLs, 37 HTTP 200 and one deliberate invalid MOU UUID 404; all 22 static assets HTTP 200. No new production screenshot or historical pixel comparison was performed in this run.
- The positive public MOU capability-link signing flow was previously unverified. A synthetic-only regression test was added to current-main QA PR #40 for success, one-time use and invalid signature no-write behavior; CI #495 is pending. This is not a production record test and does not close the positive-flow acceptance until CI evidence is complete.
- Historical same-viewport pixel comparison/SSIM remains BELUM DIKETAHUI. Public pages and auth pages were not modified.


### Run 12 continuation — synthetic positive MOU flow passed

- PR #40 CI #495 passed the new synthetic public capability-link tests: valid signature transitions PENDING_SIGNATURE to SIGNED and writes audit; a repeated submission is rejected as MOU_NOT_PENDING; invalid signature input does not mutate the document.
- The public API uses the UUID path as the bearer capability; the synthetic test sends no session cookie. No production MOU record was read or changed.
- Public baseline remains PARTIAL because the historical same-viewport pixel comparison is still missing; the new test closes only the isolated positive-flow regression evidence.

## Run 13 — public reachability refresh (2026-12-12T02:26:50+07:00)

- Fresh attempts to open `https://biner.my.id/`, `/robots.txt`, and `/sitemap.xml` through the available web reader returned “URL is not accessible” before an HTTP response.
- Container `curl -I` attempts to both `https://biner.my.id` and the configured `biner.premiumdigital-id.workers.dev/api/health` failed at DNS resolution (`Could not resolve host`). No HTTP status is inferred from these failures.
- This run produced no browser screenshot, viewport/DPR capture, screenshot SHA-256, or historical pixel-diff evidence. Existing route/source inventory and earlier smoke evidence remain historical evidence only; the current visual-comparison acceptance remains PARTIAL/NO-GO.
- No public/auth page, asset, route, or shared component was changed.

### Run 13 supplement — persisted active-v65 public evidence review

- Re-read the existing `public-v65-smoke.json` and evidence README. The recorded active-v65 probe covers 38 source-derived URLs: 37 HTTP 200 and one expected 404 for a deliberately nonexistent MOU UUID; all 22 static assets returned HTTP 200. The favicon redirect resolves to the WebP asset.
- Persisted active-v65 screenshots include home, privacy, terms and Admin/Owner login captures. Chrome 152 / DPR 1 metadata and decoded JPEG SHA-256 values are recorded for the current captures; the 390×844 home capture also has a JSON manifest tying it to Worker v65 and deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`.
- Manual side-by-side inspection of the two stored 390×844 Chrome 152 home captures shows the same header, hero, market-card and lower-card structure. The award ticker position differs, consistent with dynamic/animated content. This is current-state review only: the older image lacks an explicit Worker-version association, and neither image is an approved historical-release reference. No pixel-diff/SSIM result is claimed.
- Therefore the existing active-v65 route/asset and screenshot baseline evidence remains valid; this run's web/curl DNS failure only prevented a new repeat. Public baseline is **PARTIAL** solely for the missing approved historical same-route comparison and incomplete authenticated/positive-MOU proof; public/auth source remains unchanged.


## Run 16 — current screenshot re-capture attempt — 2026-12-12T05:27+07:00

- Attempted a read-only Cloudflare Browser Rendering screenshot of `https://biner.my.id/` at 390×844 CSS px, DPR 1, mobile emulation, JPEG quality 60, viewport-only.
- Browser Rendering API returned HTTP **429** with Cloudflare rate-limit error code `2001` and requested a wait of **5,551 seconds**. No screenshot bytes were returned and no new screenshot SHA-256 is claimed.
- This is a Browser Rendering service rate limit, not an HTTP status or health result for `biner.my.id`. No application route, public page, authentication state or production resource was changed.
- Existing active-v65 screenshots and the prior 38-URL / 22-static-asset smoke evidence remain the available baseline. Historical approved-release same-route pixel comparison remains **NOT RUN**; no matching approved historical capture has been evidenced.
- Next screenshot attempt must remain outside the returned rate-limit window. Until then, retain the existing evidence and do not infer site failure from this API 429.

## Run 17 — production asset probe and screenshot retry boundary (2026-12-12T06:25:15+07:00)

- PR #40 candidate includes tests/gate0-public-assets-http.test.mjs. The test performs read-only GET requests against all 22 embedded production asset paths on https://biner.my.id, follows redirects, requires HTTP 200, expected media type and a non-empty body. The same candidate workflow run #534 completed successfully as part of 396/396 passing tests, with no skipped tests. This is a current asset smoke-test result from the QA workflow; it is not a new screenshot or historical visual comparison.
- PR #40 also includes tests/gate0-mou-public-signing.test.mjs. This test uses an isolated synthetic D1 double to verify a valid public MOU capability signature, single-use behavior and invalid-input rejection. It is not a live production MOU mutation or proof of a real production MOU record.
- A fresh web-reader attempt for /, /terms-of-service and /favicon.svg returned URL-not-accessible before an HTTP response. No status code is inferred from those failures.
- The previous Cloudflare Browser Rendering request returned HTTP 429 with a 5,551-second wait at 2026-12-12T05:27:01+07:00. That wait window had not elapsed at this run; no screenshot retry was issued. No new screenshot bytes, viewport capture or SHA-256 are claimed.
- Existing active-v65 route evidence remains 38 URLs (37 HTTP 200 plus the expected synthetic invalid-MOU 404) and 22/22 assets HTTP 200. The 22-asset CI probe independently rechecks the static asset subset. Positive MOU behavior is covered only by the synthetic candidate test.
- Approved historical same-route, same-viewport pixel comparison/SSIM is still BELUM DIKETAHUI. Current screenshot side-by-side review is not a historical approved-release diff. Public baseline remains PARTIAL; no public/auth page, route, asset or shared component was changed.

## Run 18 — fresh active-v65 public mobile capture — 2026-12-12T07:25:01+07:00

- Fresh read-only Browser Rendering capture of `GET https://biner.my.id/` on the active Worker v65 deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`.
- Screenshot evidence: `docs/gate0/evidence/public/home-v65-390x844-20261212-0724wib.jpeg.base64`; metadata: `docs/gate0/evidence/public/home-v65-390x844-20261212-0724wib.json`.
- Capture metadata: Chrome 152; viewport 390×844 CSS px; DPR 1; mobile/touch emulation; JPEG quality 60; viewport capture (not full page); decoded image 42,595 bytes; SHA-256 of decoded bytes `2c9982b7ad0d7d9e6a385f6b4baa920b3195c63387726511c550ee7ab788b004`; captured at `2026-12-12T00:25:01.374Z` / `2026-12-12T07:25:01.374+07:00`.
- Visual inspection confirms the approved public landing page still displays the legacy digital-asset wallet/trading proposition and imagery. This is recorded as an existing scope/copy mismatch only; no public page or shared/auth source was edited.
- Existing 38-URL public smoke evidence remains: 37 HTTP 200 and one expected synthetic invalid-MOU 404; the 22 embedded static assets returned HTTP 200. This run added a fresh root screenshot, not a new exhaustive 38-route smoke pass.
- Historical same-route pixel diff/SSIM remains NOT RUN because the approved release reference set and a reproducible historical browser/device capture pair have not been established. Authenticated Admin/Owner screenshots and positive production MOU flow remain BELUM DIKETAHUI.
- Public route status: current root screenshot confirms rendered page; remaining route status assertions rely on the prior recorded smoke evidence. Public pages remain frozen and unchanged.
NaNNaN

## Run 38 — fresh active-v65 public mobile capture — 2026-12-12T14:59:10+07:00

- A new read-only Cloudflare Browser Rendering screenshot of GET https://biner.my.id/ succeeded after the earlier rate-limit window.
- Evidence files:
  - docs/gate0/evidence/public/home-v65-390x844-20261212-1454wib.jpeg.base64
  - docs/gate0/evidence/public/home-v65-390x844-20261212-1454wib.json
- Capture metadata: 390×844 CSS px; DPR 1; mobile and touch emulation; Chrome 152 User-Agent override (actual executable build BELUM DIKETAHUI); JPEG quality 60; viewport-only; networkidle2 plus 800 ms; 42,307 decoded bytes; SHA-256 of decoded JPEG bytes e765169529269c3201b686a75a5581cf1f351e7c8b9320a79c76337676f798ee.
- Active deployment association: Worker biner, deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5, 100% traffic.
- The screenshot API did not expose the browser navigation HTTP response status; this capture does not claim HTTP 200. Existing route evidence remains the earlier source-derived 38-URL probe (37 HTTP 200 and one expected invalid-MOU UUID 404) and 22/22 static assets HTTP 200.
- This is a fresh same-viewport current-state capture, not an approved historical-release reference. No pixel-diff/SSIM result is claimed. The prior 390×844 active-v65 capture can be inspected side-by-side, but the approved historical source and dynamic-region mask are still BELUM DIKETAHUI.
- Public and auth pages, routes, assets, shared components, Worker and D1 were not changed. Capture was read-only.
- Result: fresh capture and SHA-256 evidence added; public baseline remains PARTIAL/NO-GO pending approved historical comparison and complete current route/status evidence.


### Run 38 integrity and filename correction — 2026-12-12T15:00:08+07:00

- The complete 56,412-character base64 payload was persisted and verified in GitHub; the earlier short/truncated payload was deleted.
- Canonical screenshot files:
  - docs/gate0/evidence/public/home-v65-390x844-20261212-1500wib.jpeg.base64
  - docs/gate0/evidence/public/home-v65-390x844-20261212-1500wib.json
- Capture time: 2026-12-12T15:00:08.470+07:00; 42,307 decoded bytes; SHA-256 e765169529269c3201b686a75a5581cf1f351e7c8b9320a79c76337676f798ee.
- Superseded 1454wib filenames were deleted. Metadata and the stored base64 length were re-read from the audit branch; stored base64 size is 56,412 characters.
- No production page, route, asset, Worker or D1 resource was changed.


### Run 38 same-viewport visual comparison — 2026-12-12

- Compared the active-v65 390×844 CSS px / DPR 1 mobile captures from 07:24 WIB and 15:00 WIB side-by-side. Both are associated with the same Worker deployment/version and use the same viewport/device emulation.
- Static regions visually match: BINER header/logo, hero text and artwork, feature strip, popular-asset cards, and the lower carousel card/navigation structure.
- The awards ticker band is at a different horizontal offset, consistent with its moving marquee. Mask this dynamic ticker band for any future pixel comparison. Live quote values and animated carousel/ticker content should be treated as dynamic regions.
- No numeric pixel-diff or SSIM result is claimed; this is a documented manual side-by-side comparison of two current-v65 captures.
- Both captures show the existing public digital-asset wallet/trading proposition. This is a recorded public-scope mismatch with the final internal non-cash Koin Member product, not an authorization to edit the frozen public page.
- The captures are not an approved historical release reference. The historical approved-release comparison remains BELUM DIKETAHUI.


## Run 39 — historical public baseline provenance search — 2026-12-12T15:03:16.507+07:00

- GitHub repository release inventory: 0 releases; Git tag matching refs: 0; release-branch refs: 0.
- No approved historical same-route screenshot set or tagged release reference was found in the existing repository. Existing 360/390/430/desktop images and the 07:24/15:00 captures are current/unversioned or active-v65 evidence, not an approved historical release baseline.
- A fresh 38-route Browser Run/Playwright status probe was attempted after the screenshot capture. Browser Run returned HTTP 429, code 2001, Retry-After 20 seconds. No route status is inferred from this failed probe; the failed empty-result artifact was removed.
- Last valid route evidence remains the stored active-v65 source-derived probe: 38 URLs, 37 HTTP 200 and one deliberate invalid-MOU UUID 404; 22/22 static assets HTTP 200.
- Historical visual comparison acceptance remains BELUM DIKETAHUI because no approved historical reference exists in tags/releases or stored provenance. Current-v65 same-viewport manual comparison is recorded separately.
- No public/auth source, route, asset, Worker or D1 resource was changed.


## Run 40 — fresh active-v65 public route smoke — 2026-12-12T15:03:48.825+07:00

- Browser Run / Playwright navigated the 38 source-derived public routes using four isolated pages and recorded each final navigation response.
- Result: **37 HTTP 200, 1 HTTP 404, 0 navigation errors**. The only 404 is the deliberate nonexistent MOU UUID route, returning the expected not-found behavior. All other public, legal, auth-shell, API, manifest, favicon and embedded asset paths returned 200.
- Evidence JSON: docs/gate0/evidence/public/public-route-smoke-20261212-1503wib.json.
- Worker association: biner, deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5 at 100%.
- This pass records status/final URL/content type; it does not include response-body hashes. Prior active-v65 probe retains per-route byte length/SHA-256 and 22/22 asset hashes.
- No public/auth route, asset, shared component, Worker or D1 was changed.
- Result: current public route status is freshly reverified; historical approved pixel reference remains BELUM DIKETAHUI, so the public baseline is still PARTIAL/NO-GO.


## Run 41 — current public response hash comparison — 2026-12-12T15:04:24.353+07:00

- Browser Run / Playwright fetched all 38 source-derived URLs and calculated SHA-256 for each response body.
- Statuses: 37 HTTP 200, one expected invalid-MOU UUID 404, zero navigation errors; status distribution matches the prior v65 manifest.
- Evidence: docs/gate0/evidence/public/public-route-hash-compare-20261212-1504wib.json.
- 27/38 response hashes match the previous v65 manifest. The 11 changed hashes are confined to the SPA HTML shell routes (/, /index.html, /admin/login, /owner/login, /admin, /owner), privacy/legal HTML routes, and /api/market. All 22 static asset hashes match the prior manifest; the manifest/favicon responses also match.
- The /api/market body changed as expected for live quote data. The repeated SPA shell routes share one current hash, and the two legal pages each share one current hash. The reason for HTML body hash drift is not yet proven; likely dynamic response content, but headers/DOM-level diff are still required before classifying it.
- No public/auth source, route, asset, Worker or D1 resource was changed.


## Run 42 — HTML response drift classification — 2026-12-12T15:05:28.871+07:00

- Repeated Playwright navigation of /, /privacy and /terms returned identical body SHA-256 values for two requests within the same minute; the corresponding DOM SHA-256 values also matched. The HTML drift against the previous-day manifest is therefore not a per-request nonce/randomization effect in these samples.
- Current response headers for these routes: Cache-Control no-store; no ETag or Last-Modified header. Script counts: root 2, privacy 1, terms 1; no script element carried a nonce attribute.
- Current body/DOM hashes:
  - /: body fec8e40602652f4861b4f64b0569ddd006e6838b20cedfa7fe459f055b307a00; DOM fbd3d3dd2883c7a44ca1536659773cf66e8b2f84e5e0be2b745a24b742b6b45b.
  - /privacy: body 5490e1a94b1c08771db9143bb66591e49b5ef5d1dcfe24644d8d07b63ca715ca; DOM 3698d926030fc39c5709abd00e64615f28490b1be76b1e42ff93966bf06272d4.
  - /terms: body 7f9f65e743bec185919b81bab76006d58f6a9cc1cc019a4260d97af5d2de760a; DOM 65f3ec78cbf3e960b1b5b732c09645f902d5f50b104615753ba2d894ed00655b.
  - /api/market: updatedAt 2026-12-12T08:04:54.369Z; repeated body hash 696bed1cc00fa842dc1fd68362f5cc9834db8d94625aa1cd94033dffd16bb519.
- Evidence: docs/gate0/evidence/public/public-dynamic-html-inspection-202612121504wib.json.
- A separate Browser Rendering content extraction attempt was rate-limited (HTTP 429, Retry-After 10 seconds); no content result is inferred. This does not invalidate the Playwright navigation evidence.
- Interpretation: responses are stable within the short repeat window, but 11 route hashes differ from the prior-day manifest. The precise cause (server-generated timestamp/data or source-content change) remains BELUM DIKETAHUI until deployed HTML/source ownership is mapped.
- Browser Run API method references: https://developers.cloudflare.com/browser-run/script/ and https://developers.cloudflare.com/api/browser-run/script/.


## Run 43 — deployed public HTML source ownership — 2026-12-12T15:08:10.879+07:00

- Wrangler source configuration confirms Worker main module src/index.js and no Workers Assets binding; the only declared binding is D1 DB -> biner-db.
- src/index.js main source lines 2033–2086 route /, /index.html, /admin, /owner, /admin/login and /owner/login to the static APP_HTML export; /privacy and /terms aliases call renderLegalPage(). Both return Cache-Control: no-store.
- Source ownership/history:
  - src/index.js latest path commit: 952bf969f5a64d3dd46454c3e3e5fa50da732419 (2026-12-10T11:36:36Z).
  - src/ui.js latest path commit: db34a2608b48de7ac52a9d8d8c442a1dfd12feb1 (2026-12-10T18:38:23Z).
  - src/legal-pages.js latest path commit: e8527280db5b8949a972068f1b217177df28776e (2026-12-09T18:08:19Z).
  - src/public-shell.js latest path commit: ce53fd337484211b758b06add94097d6bb07eefd (2026-12-09T11:01:13Z).
  - All listed source changes predate Worker version 65 creation at 2026-12-11T08:55:43.793302Z.
- Current rendered HTML includes a Cloudflare Insights beacon script hosted at static.cloudflareinsights.com; that URL is absent from src/ui.js, src/public-shell.js and src/legal-pages.js. It appears to be edge/analytics instrumentation rather than application source. The exact 367-byte previous-day body delta is not reconciled against the current 426-byte beacon tag, so no exact diff attribution is claimed.
- The current v65 source ownership is therefore mapped; response hash drift is likely influenced by edge instrumentation, but the historical response bytes are not stored for an exact binary diff.
- Evidence references: GitHub main files src/index.js, src/ui.js, src/legal-pages.js, src/public-shell.js and wrangler.jsonc; current dynamic HTML inspection evidence in docs/gate0/evidence/public/.
- No public/auth source, route, asset, Worker or D1 resource was changed.


## Run 59 — fresh production public baseline — 2026-12-12T18:26:12.921+07:00

- Reopened the authoritative ZIP from /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; archive SHA-256 remains 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. ZIP integrity check PASS; all 64 manifest payload files matched their declared byte lengths and SHA-256 values.
- Fresh Cloudflare Browser Run / Playwright navigation smoke covered the complete 38-URL source-derived public route list against Worker biner, deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, active version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5 at 100% traffic.
- Result: **37 HTTP 200, 1 expected HTTP 404, 0 navigation errors**. The sole 404 is the deliberately invalid MOU UUID /mou/00000000-0000-0000-0000-000000000000. All 22 source-defined static assets were included and returned HTTP 200. Response content types, final URLs, byte lengths and SHA-256 body hashes for all 38 routes are stored in evidence/public/public-route-smoke-20261212-1827wib.json.
- Fresh root screenshot: evidence/public/home-v65-390x844-20261212-1827wib.jpeg.base64 and metadata evidence/public/home-v65-390x844-20261212-1827wib.json. Captured 2026-12-12T11:26:12.921Z / 18:26:12.921+07:00, 390×844 CSS px, DPR 1, mobile/touch, viewport screenshot, JPEG quality 60, 42,289 decoded bytes, SHA-256 635e9c2f5a24c61259b4fe71441ce8e2584fa81343d5fc88b6c8492f57686a3c. Navigation status 200; title Biner | BINER.
- Release provenance check: GitHub release inventory returned 0 releases. Existing PR #31 remains open/unmerged and its only review is COMMENTED, not an approval. No approved historical release screenshot set was identified. The earlier same-v65 manual side-by-side comparison (07:24 vs 15:00 WIB) remains documented in Run 38; a new numeric pixel-diff/SSIM for this 18:26 capture was not completed. Therefore historical approved-reference comparison remains BELUM DIKETAHUI and public baseline remains PARTIAL, despite the fresh route smoke and screenshot capture passing.
- No public/auth page, source file, route, asset, Worker version, D1 schema/data, balance, ledger, round, settlement, user or session was changed. All requests were GET-only.


## Run 68 — historical screenshot provenance and same-viewport review — 2026-12-12T22:26:39.426+07:00

- Located pre-v65 Home mobile artifact `evidence/public/home-mobile-390x844-chrome152.jpeg.base64`, 390×844, 25,749 decoded bytes, SHA-256 `88f93018da25be4b9a1e8a32cd646d0c3ed1f9eb1b61011b455c5ef6729ee28a`; Git commit `f337a56086f2c2676d40f39e24157ad78041802c` at 2026-12-11T08:31:53Z. Capture timestamp/DPR/device/touch metadata and approval provenance are absent.
- Compared visually with current v65 Home capture `home-v65-390x844-20261212-1827wib.jpeg.base64`: both decode to 390×844. Current capture is 42,289 bytes, SHA-256 `635e9c2f5a24c61259b4fe71441ce8e2584fa81343d5fc88b6c8492f57686a3c`, captured 2026-12-12T18:26:12.921+07:00 with Chrome 152, DPR1, mobile/touch. Header/hero/cards appear consistent; awards ticker offset differs. Review is manual; no numeric pixel diff/SSIM is claimed.
- Pre-v65 desktop Home artifact is 1440×1000, but current stored v65 desktop file is truncated (17,859 decoded bytes versus 132,098 expected in the prior manifest); desktop diff excluded. The older `home-390.jpeg` is 390×1675 full-page and not a same-viewport pair.
- A candidate pre-v65 screenshot is now located, but approval provenance and old device metadata remain BELUM DIKETAHUI. Public baseline remains PARTIAL; Gate 0 remains NO-GO. Full evidence: `evidence/public-historical-screenshot-provenance-20261212.md`.


## Run 69 — historical capture approval and reproducibility check — 2026-12-12T23:22:11+07:00 (Asia/Jakarta)

- Inspected the original capture manifest at `qa/gate0-local-d1-migration-check:baseline/public/README.md`: Cloudflare Browser Rendering, 11 December 2026, mobile/touch emulation, full-page JPEG quality 60. The manifest does not record the Chromium build, DPR/deviceScaleFactor, physical device profile, or exact capture timestamp.
- The pre-v65 Home candidate was persisted by commit `f337a56086f2c2676d40f39e24157ad78041802c` at 2026-12-11T08:31:53Z. Its message says only that screenshot evidence was persisted. GitHub's commit-to-PR association returned no PR; issue searches for the exact filename and for an approved public screenshot returned no results.
- PR #31 is an open, unmerged local-D1 CI change. Its only recorded review is COMMENTED, not APPROVED, and its body does not approve the screenshot baseline. The screenshot commit is not associated with PR #31.
- The current-v65 390×844 capture is a viewport screenshot with Chrome 152 and DPR 1; the pre-v65 manifest says full-page capture and omits browser/DPR metadata. Equal pixel dimensions therefore do not establish a same-device/same-capture-mode pair.
- No complete approved historical pair can be reconstructed from available repository evidence. Pixel diff/SSIM remains NOT RUN. Approval provenance, old browser build and DPR remain **BELUM DIKETAHUI**.
- Public baseline remains **PARTIAL**. This closes the search task as an evidence limitation, not as a PASS. Public/auth pages and production source remain unchanged.



## Run 110 — public MOU signing route and response evidence — 2026-12-13T03:56:00+07:00 (Asia/Jakarta)

- Current main `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`: public signing route `POST /api/public/mous/{uuid}/sign` begins at line 921. Invalid PNG signature returns 400 `INVALID_MOU_SIGNATURE`; missing MOU returns 404 `MOU_NOT_FOUND`; non-pending returns 409 `MOU_NOT_PENDING`; conditional-update race returns 409 `MOU_ALREADY_PROCESSED`; success returns 200 with status `SIGNED` and writes `MOU_SIGNED_PUBLIC` audit (lines 921–957).
- Public page `GET /mou/{uuid}` is source-owned at line 2043. Pending documents render the form; signed documents render saved signature evidence; missing/inactive documents return 404/410.
- First-party signing client is `src/mou-template.js` blob `d2d9c9a76749d58d5f04aab6c5924144733cbbe1`, line 2; it posts same-origin to the public signing API.
- Synthetic CI evidence: PR #40 exact head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`, Actions #597, tests 115–117 passed for valid signature (200), replay (409), and malformed signature (400/no mutation). Full suite 420/420; deploy skipped.
- Production `mou_documents` currently has zero rows, so a positive live MOU signing smoke cannot be run without a real document. Existing Run 59 public smoke remains 37×200 + expected invalid-MOU 404; all 22 assets passed.
- Positive live flow and approved historical screenshot/pixel-diff provenance remain BELUM DIKETAHUI. Public baseline remains PARTIAL.
- Evidence: `evidence/public-mou-signature-flow-20261213-0356wib.md`. No public page or production resource changed.


## Run 111 — current public route revalidation attempt — 2026-12-13T04:00:00+07:00

- Browser Rendering API returned HTTP 429 for content/screenshot requests and specified a 10,675-second wait. No retry was sent.
- Direct `web.open` could not access the site; execution-container `curl -I` failed DNS resolution for `biner.my.id`.
- No fresh route statuses, body hashes or screenshot were obtained. This is a tool/network access blocker, not a site failure.
- Last verified route smoke remains Run 59: 38 URLs, 37×200, one expected invalid-MOU 404, 22/22 assets 200. No new route drift is proven.
- Evidence: `evidence/public-route-revalidation-20261213-0400wib.md`.
- Public baseline remains PARTIAL; no public/auth page or production resource changed.

## Post-merge public-source boundary — 2026-12-13T06:29:30+07:00

- PR #47 merge `431a01a8738d7545fa4ba40d4486e43927562db0` changed `src/index.js` and test files; `src/ui.js` and `src/legal-pages.js` blobs are unchanged from the pre-merge main commit.
- The `/mou/{uuid}` page already had an explicit HTTP 410 response before the removed MOU renderer; that 410 remains. Root/app-shell, privacy and terms route branches remain in current source. No public/auth UI markup, CSS, logo or legal-page source was modified.
- Actions #661 deployed the merge commit to Worker `biner`; active version `e351eadc-1f96-475b-b238-1576beef7673`, deployment `28c72031-a199-4df6-a508-f96a502fe7d3`, 100% traffic.
- No fresh HTTP smoke/screenshot was captured in this pass. Last full route smoke remains the previously documented 37×200 + expected invalid-MOU 404, 22/22 static assets 200. Approved historical screenshot provenance and pixel-diff remain BELUM DIKETAHUI.
- Public baseline remains PARTIAL/NO-GO pending fresh deployed HTTP status, fixed-viewport screenshot/hash and historical approval comparison.

## Run 130 live probe availability

- Attempts to open `https://biner.my.id/`, `/privacy`, `/terms`, and a synthetic valid-format `/mou/{uuid}` through the available web reader returned `URL is not accessible via this tool`. This is a tooling access limitation, not an HTTP status result.
- No live status code, screenshot, or visual hash is claimed from this attempt. Source-level route checks remain available; live HTTP smoke and fixed-viewport screenshots remain BELUM DIKETAHUI.

## Run 136 post-PR #49 public-source comparison — 2026-12-13T06:40:41+07:00

- PR #49 changed `src/ui.js` to remove retired MOU and finance polling code and deleted `src/mou-template.js`. It did not change `src/public-shell.js` or `src/legal-pages.js`.
- The MOU route was already explicitly 410 before the cleanup. Root, privacy and terms route source remains.
- Actions #667 validation and Worker deploy succeeded. No fresh live HTTP smoke or screenshot was available; the web reader cannot access the domain. Do not infer HTTP status from this limitation.
- Public source baseline remains PARTIAL pending fixed-viewport screenshots, hashes and live route status evidence.


## Run 140 — public baseline source revalidation

- `src/public-shell.js` and `src/legal-pages.js` match the recorded baseline fingerprints.
- Current main compared with `23fd0943d00131526c7202321820a5c58d7c6fe5`: public landing market-card block (8,841 chars), public landing block (7,789 chars), and auth block (8,170 chars) are identical.
- PR #49 removed retired MOU/payment polling/template code; public shell/legal files were not changed.
- Browser Rendering screenshot request returned HTTP 429. No new screenshot/live HTTP status was captured; live route status and approved before/after screenshot comparison remain BELUM DIKETAHUI.
- Repository README still contains the superseded `1 Koin = Rp100` statement; final ZIP remains authoritative.
- Evidence: `evidence/gate0-run140-current-main-domain-d1-ui-qa-20261213-0732wib.md`.

## Run 141 — live route smoke and current screenshot set (2026-12-13T08:37:57.499+07:00)

- Cloudflare Browser Run / Playwright checked 38 source-derived URLs on current Worker v71: 37 HTTP 200, one expected HTTP 410, zero request/navigation errors. The only 410 is the retired invalid MOU UUID route; current `src/index.js` lines 741–742 explicitly return 410. All 22 static assets returned 200.
- Compared with Run 59 / Worker v50: 24/38 response hashes match; 14 changed bodies are app-shell aliases, legal aliases, retired MOU route, and health/config/market APIs. All 22 static asset hashes match. Exact cause of changed dynamic HTML/API hashes is not inferred.
- Captured seven mobile/touch screenshots at 390×844 CSS px, DPR1 (home, member login/register, admin login, owner login, privacy, terms) and one desktop home at 1440×1000, DPR1. All screenshot navigations returned 200. SHA-256 and byte counts are in `evidence/public/public-screenshot-set-run141-20261213-0840wib.json`; screenshots are stored beside it.
- Route evidence: `evidence/public/public-route-smoke-run141-20261213-0837wib.json`. Full Run 141 evidence: `evidence/gate0-run141-live-public-d1-market-20261213-0837wib.md`.
- Library `/biner` contains 98 images including `biner_mockup_public.png`, a design mockup rather than a historical production capture. No approved historical release screenshot/approval provenance was identified. Historical approval and numeric pixel-diff/SSIM remain **BELUM DIKETAHUI**. Current captures establish current state only, not historical approval.
- Public source/auth blocks and public shell/legal files remain unchanged per Run 140 comparison. Public baseline is now **LIVE ROUTE + CURRENT SCREENSHOT PASS / HISTORICAL REFERENCE PARTIAL**; overall Gate 0 remains NO-GO.


## Run 151 — same-day public evidence cross-reference

- PR #52 Browser Rendering evidence records `/`, `/privacy`, `/terms`, and `/api/health` as HTTP 200 on 2026-12-13.
- Additional mobile homepage capture: `docs/evidence/public-home-mobile-320x693-2026-12-13.svg`, viewport 320×693; SHA-256 `b3edeed5ec6128b01e57862bcfc2c95d4954d628ee187de30abd77b5dacad240`.
- This is an additional current capture, not a historical approved-release reference. Same-viewport historical pixel diff/SSIM remains NOT RUN; approval provenance and positive MOU bearer-signing flow remain BELUM DIKETAHUI.
- The evidence is cross-referenced from PR #52 branch; no public source/page/auth change occurred.

## Run 154 — current Worker v71 public/runtime probe

- Timestamp: 2026-12-13T13:36:11Z / 2026-12-13T20:36:11+07:00; current production Worker v71, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, 100% traffic.
- `GET /` through Cloudflare Browser Rendering returned HTTP 200, title `Biner | BINER`, viewport 390x844 CSS px. Current HTML still contains the legacy description “BINER digital asset wallet and trading platform”; the approved public page remains frozen and was not edited.
- `GET /favicon.svg` returned 301 to `/brand/biner-favicon.webp`; final response HTTP 200, `image/webp`.
- `GET /api/config` returned HTTP 200. Runtime config reports KOIN_PREVIEW, legacyFeatures DISABLED, realExecution false, Koin engine NOT_CONFIGURED, initialProvisioning 0, rounds disabled and Global/Per User Winrate NOT_CONFIGURED.
- `/terms-of-service` Browser Rendering request was rate-limited at the Browser Rendering API (429); this is not the origin route status. Direct container curl could not resolve the domain (DNS error 6); no HTTP status is inferred.
- Existing Run 141 38-URL smoke and fixed 390x844 / 1440x1000 screenshots remain the current capture baseline; no new screenshot was captured in this run. Historical approved-release screenshot provenance and numeric same-viewport pixel-diff/SSIM remain BELUM DIKETAHUI.
- Evidence: `evidence/run154-live-public-config-d1-telemetry-20261213.md`. Public/auth source and production routes unchanged.

### Run 154 follow-up — legal route probe and observed traffic

- Browser Rendering `GET /terms` returned HTTP 200, title `Syarat dan Ketentuan | BINER`, viewport 390x844 CSS px, 19,794 HTML characters at 2026-12-13T13:40:58Z.
- The later direct `/privacy` Browser Rendering request was rate-limited by the Browser Rendering API (429); this is not the origin status. In the 24-hour Worker telemetry window, observed statuses were `/privacy` 7x HTTP 200, `/terms-of-service` 4x HTTP 200, and `/privacy-policy` 4x HTTP 200. Treat these as observed traffic, not a controlled smoke run.
- The current direct probes now cover root, `/terms`, `/favicon.svg`, and `/api/config`. Full per-route live smoke, historical approval provenance and numeric visual diff remain incomplete.


## Run 155 — live legal/manifest/asset recheck and fresh fixed-viewport screenshots (2026-12-13T21:31:04+07:00)

- Package SHA verified and MANIFEST 64/64 PASS. Current source main `109877939349191b5951fd765bf57c581642762e`; audit branch pre-run `4885cf1cf75e2ae8e05af72873b8436da3a0d90b`.
- Worker `biner` v71 / deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic. D1 binding `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Fresh Browser Rendering: `/` 200; `/privacy` 200 (title Kebijakan Privasi | BINER, 19,368 HTML chars); `/terms-of-service` 200 (title Syarat dan Ketentuan | BINER, 19,794 HTML chars); `/manifest.webmanifest` 200 (application/manifest+json); `/brand/biner-favicon.webp` 200 (image/webp). Run 154 directly checked `/terms` 200 and `/favicon.svg` 301 -> WebP 200 on the same deployment. Run 141 checked 38 URLs on the same deployment: 37×200 + expected invalid-MOU 410, including all 22/22 static assets 200.
- Current source asset map: 5 brand + 6 coin + 11 extra = 22 assets; blob SHAs are recorded in the Run 155 evidence report. A second logo asset request was rate-limited by Browser Rendering API (429), not an origin failure.
- New screenshots: `evidence/public/home-run155-390x844-20261213.jpeg` SHA-256 `196c29025a476d39aa0f58d2dacc6dc026db1a60d22ec0a0e6982a96e01a9029`, 48,854 bytes; `evidence/public/home-run155-1440x1000-20261213.jpeg` SHA-256 `9e0880b3218ac04cd90a83aa893a9ff610aa39f1cf01f5c746eaa6864f796d2e`, 105,006 bytes. Both DPR1, Chrome 152 Browser Rendering, JPEG quality 70.
- Legal page/footer copy still describes legacy financial/trading features; recorded as public-copy drift only. No public/auth source changed.
- Current screenshots establish current state, not historical approval. Historical approved reference and numeric pixel-diff/SSIM remain BELUM DIKETAHUI; public baseline remains PARTIAL.
- Evidence: `evidence/run155-public-legal-asset-smoke-20261213.md` and screenshot metadata files beside the JPEGs.


## Run 158 — deployed public-source identity check (2026-12-13T16:43:13.936Z (2026-12-13T23:43:13.936+07:00, Asia/Jakarta))

- Production Worker version 86341029-5724-49d2-8f1d-5a91d4e4109b source map was downloaded using the read-only Worker Script endpoint. Embedded source contents match current main Git blobs for src/public-shell.js, src/ui.js, src/legal-pages.js, src/market-data.js, src/static-assets-core.js, src/static-assets-extra.js, src/static-assets-brand.js, and src/index.js (8/8 exact blob-SHA matches).
- Existing Run 155 screenshots remain the last captured production visuals: 390×844 and 1440×1000, with their SHA-256 values recorded above. No new screenshot was captured in this run; the current deployed source identity is confirmed against main, but a fresh same-viewport rendering is still pending.
- Historical approved-reference image and numeric pixel-diff/SSIM remain BELUM DIKETAHUI. Public/auth source was not changed.
- Public HTTP smoke from this runtime was unavailable because its external DNS/network resolver could not resolve the hostname; this is an execution-environment limitation, not an origin status result. Retain prior Browser Rendering/API evidence rather than recording an HTTP failure as an origin failure.


## Run 163 — source-verified public dispatch inventory (2026-12-13T21:47:03.990Z (2026-12-14, 04:47:03 Asia/Jakarta))

Source commit: production `main` `109877939349191b5951fd765bf57c581642762e`. Router owner: `src/index.js` lines 713–760; application shell owner: `src/ui.js` (`APP_HTML`); legal-page renderer: `src/legal-pages.js`; static assets: `src/static-assets-brand.js`, `src/static-assets-core.js`, `src/static-assets-extra.js`.

| GET route | Source behavior | Source-defined response |
|---|---|---|
| `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login` | Serve the same `APP_HTML` shell | 200 |
| `/privacy`, `/privacy-policy` | `renderLegalPage('privacy')` | 200 |
| `/terms`, `/terms-of-service` | `renderLegalPage('terms')` | 200 |
| `/mou/{UUID}` | Retired legacy MOU route | 410 |
| `/favicon.svg` | Redirect to `/brand/biner-favicon.webp` | 301 |
| `/manifest.webmanifest` | Serve PWA manifest | 200 |

Known static asset paths from the three source maps:
- Brand: `/brand/biner-logo.svg`, `/brand/biner-logo-mark.svg`, `/brand/biner-wordmark.svg`, `/brand/biner-favicon.svg`, `/brand/biner-favicon.webp`.
- Core: `/core/icons/bell.svg`, `/core/icons/chevron-down.svg`, `/core/icons/chevron-left.svg`, `/core/icons/chevron-right.svg`, `/core/icons/close.svg`, `/core/icons/menu.svg`, `/core/icons/settings.svg`, `/core/icons/user.svg`.
- Extra: `/extra/hero/arena-banner.webp`, `/extra/hero/coin-bag.webp`, `/extra/hero/help-center.webp`, `/extra/hero/market-reference.webp`, `/extra/illustrations/empty-state.webp`, `/extra/illustrations/error-state.webp`, `/extra/illustrations/maintenance.webp`, `/extra/illustrations/no-notifications.webp`, `/extra/illustrations/no-rounds.webp`.

Pause behavior: source returns the empty no-index paused shell with HTTP 200 for non-owner page routes while the system is paused; `/owner` remains exempt. API routes are inventoried separately. These are source-defined outcomes, not live HTTP smoke-test results.

**Still incomplete:** direct HTTP status checks were not independently available in this run; baseline screenshots, screenshot SHA-256 values, fixed viewport comparison, and visual-diff evidence are not captured. Record all as `BELUM DIKETAHUI`; no public page was changed.

## Run 164 — fresh web-reader reachability attempt (2026-12-14T05:01:16+07:00 Asia/Jakarta)

Direct opens for `/`, `/privacy`, `/terms`, `/api/health`, `/api/config`, and `/manifest.webmanifest` returned “URL is not accessible via this tool”. This is a web-reader/network limitation, not an origin HTTP status or outage signal. No status code, headers, body hash or screenshot is claimed from this attempt. Retain Run 141 as the latest full 38-URL controlled smoke (37×200 plus the expected retired-MOU 410; all 22 static assets 200) and Run 155 as the latest fixed-viewport screenshot set. Historical approval provenance and numeric same-viewport pixel diff/SSIM remain BELUM DIKETAHUI. No public/auth page or production resource was changed.


## Run 165 — fresh v71 public screenshots (2026-12-14)

- Production Worker remained `biner`, active version `86341029-5724-49d2-8f1d-5a91d4e4109b` at 100% traffic.
- Fresh root-page viewport screenshots captured through Cloudflare Browser Rendering; no public source or route was modified.
- Mobile: 390×844 CSS px, DPR 1, mobile/touch emulation, JPEG quality 60, viewport capture. Captured `2026-12-14T05:29:19.210+07:00`; decoded bytes 42,274; SHA-256 `64deabbbce6a6b0d4deb308c46cb64d671a22b05cd31420760001670273b2cfb`. Artifacts: `evidence/public/run165-home-v71-390x844-20261214.jpeg.base64` and matching `.json`.
- Desktop: 1440×1000 CSS px, DPR 1, desktop emulation, JPEG quality 60, viewport capture. Captured `2026-12-14T05:29:58.968+07:00`; decoded bytes 91,064; SHA-256 `63d6f328a179f4488a3b1ce3930678b4048ab5d0b1976a440141d59b117bf144`. Artifacts: `evidence/public/run165-home-v71-1440x1000-20261214.jpeg.base64` and matching `.json`.
- Browser Rendering API schema defaults its user agent to Chrome 152; exact browser build identifier for these captures is BELUM DIKETAHUI. Viewport/DPR/format/quality and decoded-byte hashes are recorded in metadata.
- These captures refresh the current-state baseline at the same 390×844 and 1440×1000 viewport sizes used by the prior capture set. Pixel diff/SSIM against an approved historical reference remains NOT RUN because the approved reference provenance and matching original bytes are BELUM DIKETAHUI. A repeatability comparison to a previous audit capture would not substitute for owner-approved baseline provenance.
- Latest complete controlled HTTP smoke remains Run 141 (37×200, expected retired-MOU 404, 22 static assets 200). This screenshot run did not perform a fresh route-by-route HTTP status sweep.
- Public pages/auth pages and production Worker/D1 remain unchanged.


## Run 165 — live route probe and static-asset inventory correction

A read-only Cloudflare Browser Rendering script navigated the active production root and fetched the page/API route set:

| Route group | Fresh result |
|---|---|
| Root, index, privacy aliases, terms aliases | 200 |
| Admin/Owner shell and login routes | 200 |
| `/manifest.webmanifest` | 200, `application/manifest+json` |
| Invalid retired MOU UUID | 410, expected |
| `/api/health`, `/api/config`, `/api/market` | 200 |
| `/favicon.svg` | fetch with manual redirect returned browser status 0 (opaque redirect); source defines 301 to the WebP favicon. Final-follow status needs a separate check. |

**Important correction:** the 22 static asset paths listed in the Run 163 section above were not the current source map. Current `main` asset-map blobs were re-read in this run:

- `src/static-assets-brand.js` blob `1ae4a61cbf8c526575f171e942a1ca11b60cb463`: `/brand/biner-favicon.webp`, `/brand/biner-logo-dark.webp`, `/brand/biner-logo-dark-wide.webp`, `/brand/biner-logo-light.webp`, `/brand/biner-logo-light-wide.webp`.
- `src/static-assets-core.js` blob `31d00596ac6efe372c19497bba5f297c1137196f`: `/coins/bnb.svg`, `/coins/btc.svg`, `/coins/eth.svg`, `/coins/paxg.svg`, `/coins/sol.svg`, `/coins/usdt.svg`.
- `src/static-assets-extra.js` blob `fd11281d511e001c9126ba3f2481175a97f1cb86`: `/coins/xrp.svg`, `/hero/02-alternative-transactions.webp`, `/hero/03-expert-support.webp`, `/hero/1795070629700.webp`, `/hero/1795070738028.webp`, `/hero/biner-landing-cta.svg`, `/hero/biner-landing-hero.svg`, `/hero/biner-landing-promo.svg`, `/hero/biner-market-workspace.webp`, `/run-block/assets/list-hover.svg`, `/run-block/assets/list.svg`.

The preceding probe's 21 HTTP 404 results were for stale path names from the old inventory, not the current source-defined paths. They are not counted as current asset failures. A corrected live HTTP sweep of the 22 current source-defined asset paths is pending because Browser Rendering returned HTTP 429 rate limiting; no retry was sent inside the required cooldown.

**Current status:** 13 page routes and 3 public API routes are live-verified as above; 22 current static asset paths are source-verified but fresh HTTP status remains BELUM DIKETAHUI pending the corrected sweep. Public/auth source and production deployment were not changed.


### Run 165 corrected live asset sweep — current source paths (2026-12-14)

A second read-only Browser Rendering script tested the **current source-defined** static asset routes (not the stale Run 163 path list):

- Brand assets: 5/5 HTTP 200.
- Coin SVG assets: 7/7 HTTP 200.
- Hero/illustration assets: 10/10 HTTP 200.
- Total: **22/22 current static assets HTTP 200**, with the expected image media types.
- The 21 earlier 404s were generated by probing stale asset path names that are not present in the current `src/static-assets-*.js` maps. They are not current asset regressions.
- Combined with the page/API probe: root, index, legal aliases, Admin/Owner shell/login, manifest and public health/config/market APIs returned HTTP 200; invalid retired MOU UUID returned expected HTTP 410. `/favicon.svg` is source-defined as a 301 redirect to `/brand/biner-favicon.webp`, whose final asset returns HTTP 200. The manual-redirect fetch mode reports an opaque status 0 for the redirect itself; no origin error is inferred.
- Fresh route/asset result: 37 final HTTP 200 responses and one expected HTTP 410, counting the favicon's final target as 200. The source-defined redirect remains 301→200.
- The corrected source inventory and fresh statuses supersede the stale Run 163 static asset list. No public/auth source or production resource was changed.


## Run 167 — archived screenshot provenance and live recheck boundary (2026-12-14T07:26:11.082+07:00 Asia/Jakarta)

- Rechecked PR #52 (`docs/gate0-public-api-recovery-evidence-20261213`, head `3977e4da9b74f7df130db63fcef82d0e39fea67b`); workflow runs #49103700952 and #49103700947 both SUCCESS.
- PR #52 records supplementary homepage screenshot `public-home-mobile-320x693-2026-12-13.svg`, viewport 320×693, SHA-256 `b3edeed5ec6128b01e57862bcfc2c95d4954d628ee187de30abd77b5dacad240`. Source artifact remains on the PR #52 branch: [screenshot evidence](https://github.com/aryaandrayugabali01-hue/bin/blob/docs/gate0-public-api-recovery-evidence-20261213/docs/evidence/public-home-mobile-320x693-2026-12-13.svg).
- This is supplementary evidence only; it is not the required same-viewport historical approved baseline and does not establish a numeric pixel-diff/SSIM result. Browser build metadata remains BELUM DIKETAHUI.
- Direct live `curl` in this execution container could not resolve `biner.my.id`; no fresh HTTP status is claimed from this attempt. The last verified live sweep remains Run 165: 37 final HTTP 200, one expected retired-MOU HTTP 410, and 22/22 current static assets HTTP 200.
- Public/auth source and production deployment remain unchanged. Historical approved screenshot provenance and numerical visual comparison remain BELUM DIKETAHUI.

---

## Run 168 — current Worker v71 screenshots (2026-12-14T08:34:09.805+07:00)

- Fresh Browser Rendering screenshots from current deployed Worker v71 at DPR 1, Chrome 152.0.7977.64, JPEG quality 60:
  - `home-390x844` — `/`, 390×844, decoded-byte SHA-256 `d0d2d82a863603e7b1a461244c43ccaf55168ee1ab594cbef36a46f393de1b0d`, 42252 bytes.
- Individual HTTP status is not exposed by the screenshot endpoint and remains **BELUM DIKETAHUI** for these new captures. Existing route smoke evidence remains separately recorded.
- Capture set includes frozen landing, legal pages, registration state, and Admin/Owner login entry screens. No public/auth source was modified.
- Historical approved-release screenshots with matching viewport/browser provenance remain unavailable for numerical pixel diff; visual regression comparison remains **NOT RUN**.

---

## Run 168 addendum — desktop landing capture (2026-12-14T08:36:16.784+07:00)

- Current Worker v71 landing screenshot at 1440×1000 CSS px, DPR 1, Chrome 152.0.7977.64, JPEG quality 60; decoded-byte SHA-256 `ba6556ad51a51773b53a1874266d635d2b2e3c7385c0485a8b88d71a9e2b3961`, 90021 bytes.
- Artifact: `evidence/public/run168-home-1440x1000-20261214.jpeg`.
- This adds the desktop counterpart to the 390×844 mobile capture. The six other routes attempted earlier were rate-limited; their screenshots remain unverified. Screenshot endpoint does not expose HTTP status; do not infer 200 from capture success.
- Historical approved screenshot/pixel-diff remains unavailable. No public/auth source changed.

---

## Run 168 — desktop landing capture and rate-limit boundary (2026-12-14T08:37:56.474+07:00)

- Current Worker v71 landing capture at 1440×1000 CSS px, DPR 1, Chrome 152.0.7977.64, JPEG quality 60; decoded SHA-256 `ba6556ad51a51773b53a1874266d635d2b2e3c7385c0485a8b88d71a9e2b3961`, 90,021 bytes. Artifact: `evidence/public/run168-home-1440x1000-20261214.jpeg`.
- Together with the 390×844 mobile capture SHA-256 `d0d2d82a863603e7b1a461244c43ccaf55168ee1ab594cbef36a46f393de1b0d`, the current landing has both mobile and desktop viewport evidence.
- Terms, privacy, registration, Admin login and Owner login screenshot requests were rate-limited; their current captures remain **BELUM DIKETAHUI**. Screenshot endpoint does not expose HTTP status. Direct fetch from the Cloudflare API execution sandbox was explicitly rejected because it is limited to the Cloudflare API host, so its synthetic 403 is not a site status.
- No matching historical approved-release screenshot exists for quantitative pixel diff; visual regression remains NOT RUN.

---

## Run 168 — Browser Run route smoke and screenshots (2026-12-14 08:43:15–08:43:27 Asia/Jakarta)

- Browser: Chrome 152.0.7977.64; DPR 1; mobile 390×844, desktop 1440×1000; JPEG quality 60.
- HTTP status was captured from Puppeteer `HTTPResponse.status()` (not inferred from screenshot success). All seven navigations returned 200 and had zero page errors.

| Route | HTTP | Title | Viewport | Screenshot SHA-256 | Page errors |
|---|---:|---|---:|---|---:|
| `/` | 200 | Biner \| BINER | 390×844 mobile | `d0d2d82a863603e7b1a461244c43ccaf55168ee1ab594cbef36a46f393de1b0d` | 0 |
| `/` | 200 | Biner \| BINER | 1440×1000 desktop | `ba6556ad51a51773b53a1874266d635d2b2e3c7385c0485a8b88d71a9e2b3961` | 0 |
| `/terms-of-service` | 200 | Syarat dan Ketentuan \| BINER | 390×844 mobile | `7285668886c9fec19a216e23abe2296e06e72763db646d2e5b496a15a63d051f` | 0 |
| `/privacy-policy` | 200 | Kebijakan Privasi \| BINER | 390×844 mobile | `2fa7f4b0083ca46fec625b45b01991a5494930b30e00a315fdae8bcb3eef42fe` | 0 |
| `/?auth=register` | 200 | Biner \| BINER | 390×844 mobile | `d44eb1b8b374188a2e298453b9e651b8d320c3e9407943a1bcf4888344babc34` | 0 |
| `/admin/login` | 200 | Admin Login \| Biner | 390×844 mobile | `8df8fd3c3314ba3549d792234670f11c6137d61ef8b836b7014448e32a6c5735` | 0 |
| `/owner/login` | 200 | Owner Login \| Biner | 390×844 mobile | `d1bd91e8b8e6ea01560e0627269c3a1d5f6a1ab39b64e94b3eb00d9e9f3eec6d` | 0 |

Artifacts: `evidence/public/run168-home-390x844-20261214.jpeg`, `run168-home-1440x1000-20261214.jpeg`, and `run168-script-{terms-mobile,privacy-mobile,register-mobile,admin-login-mobile,owner-login-mobile}-20261214.jpeg`. Full capture metadata is in `evidence/run168-browser-run-route-status-20261214.md`.

**Visual comparison:** current screenshots are captured and hashed. No approved historical release screenshots with identical browser/viewport/DPR are available; quantitative pixel/SSIM diff remains NOT RUN. The comparison procedure is fixed as same viewport/DPR/browser, decode to PNG, compare exact pixels and SSIM, and inspect diffs for public header/footer/layout changes.

---

## Run 168 addendum — actual Browser Rendering runtime (2026-12-14T08:48:03.462+07:00)

- Browser Run `browser.version()` reported actual executable `Chrome/159.0.8154.59`.
- The screenshot sessions explicitly overrode the page User-Agent to `Chrome/152.0.7977.64` (Android 14 / Pixel 7 mobile and Windows desktop strings). Therefore the prior `Chrome 152.0.7977.64` field is the **User-Agent override**, not the browser executable build.
- The original screenshot session did not separately persist `browser.version()`; the current same-account Browser Rendering runtime reports Chrome/159.0.8154.59. Record both values and do not claim the screenshot binary build was directly sampled in that original session.



---

## Run 173 — owner approval scope and public-source freeze revalidation (2026-12-14 13:26:46 Asia/Jakarta)

- Retrieved prior conversation evidence records the user's 2026-12-09T09:25:08Z constraint to preserve existing public pages/configuration and avoid unnecessary changes; the current execution instruction repeats the public-page freeze. The exact historical approval message/time and approved production commit remain BELUM DIKETAHUI.
- PR #31 and PR #52 review APIs show only bot `COMMENTED` reviews; no human `APPROVED` review or explicit screenshot approval was found. The PR #52 320×693 capture is a non-approved audit capture. Library search surfaced a NexusTrade landing mockup, not a production capture.
- `src/public-shell.js` last changed 2026-12-09T11:01:13Z; `src/legal-pages.js` last changed 2026-12-09T18:08:19Z, both before the freeze.
- Main commit `109877939349191b5951fd765bf57c581642762e` (PR #49) changed `src/ui.js` for retired MOU/finance removal. Its unauthenticated render branch still calls `publicLandingView()` and `authView()` unchanged; `src/public-shell.js` and `src/legal-pages.js` were not modified.
- Current v71 Run 168 captures and route statuses remain the active baseline; 37/38 broader routes were 200 and the retired MOU route returned the expected 410. Screenshot hashes and capture metadata remain in the Run 168 evidence above.
- Numeric pixel/SSIM comparison against an approved historical production capture remains NOT RUN because no approved, metadata-complete same-viewport reference exists.
- Decision: public baseline remains **PARTIAL**; public/auth pages remain frozen and unchanged.

---

## Run 174 — post-CI Worker version identity check (2026-12-14T14:37:14+07:00)

- Main commit ee9762091a246d93b74f05bea7edd71e845ecb9d changed only the local D1 restore test. The main blobs for src/index.js, src/ui.js, wrangler.jsonc and package.json are identical to the previous main commit.
- Main CI automatically uploaded Worker biner version 72 at 100% traffic. Cloudflare script ETag for v72 is exactly the same as v71; custom domain and D1 binding are unchanged. This is a byte-identical runtime redeployment, not a public-shell source change.
- Run 168 screenshots and hashes remain the latest capture baseline; no new screenshots were taken in Run 174. The exact approved historical production screenshot and same-viewport reference remain BELUM DIKETAHUI; pixel/SSIM comparison remains NOT RUN.
- Public shell/legal source was not changed by the Run 174 candidate commits or main test-only commit. Public baseline remains PARTIAL.
---

## Run 174 late refresh — Worker v74 identity (2026-12-14T14:47:20+07:00)

- Main commit 4d7076d60e5ae93725893cc4b0bbd4ae0a5bdd6f changed only the manual-only D1 restore workflow. Worker v74 script ETag remains identical to v71/v72 and the main runtime source blobs remain unchanged.
- The automatic deployment created a new Worker version but did not change the Worker script payload, custom domain, routes or D1 binding. Latest screenshots remain Run 168; no new screenshots or quantitative pixel/SSIM diff were captured.
- Approved historical screenshot provenance remains BELUM DIKETAHUI; public visual baseline remains PARTIAL.


## Run 183 public reachability and audit CI follow-up (2026-12-14T19:23:11+07:00)

- Public root probe: web open reported the URL inaccessible to the browser tool; runtime DNS lookup returned no address; `curl -I --max-time 12 https://biner.my.id/` failed with `Could not resolve host`. No HTTP status, route response, screenshot, or screenshot SHA-256 was obtained. This is a resolver/runtime reachability failure, not proof that production is down. Public route HTTP status remains BELUM DIKETAHUI.
- Audit branch exact head `5ea6db135db77927f2fce87049c88da312ed143f`: Actions #916 / `49287906427` SUCCESS; source pack PASS; `npm run check` PASS; `npm test` **300/300 PASS**, 0 failures, 0 skipped; runtime path classifier false; production deployment SKIPPED.
- PR #62 candidate exact head `b96d7c42419a3975569198c456294c876671ea30`: Actions #914 / `49287353078` SUCCESS; source pack PASS; check PASS; `npm test` **297/297 PASS**; production deployment SKIPPED. PR remains draft/open/unmerged.
- Cloudflare D1 Studio still requires interactive authorization; no live SQL was sent. Worker active version/traffic and D1 schema remain BELUM DIKETAHUI.
- Gate 0 remains NO-GO: public route status/screenshots, live Worker/D1, Owner secret provenance/review, and other critical matrix items are not all evidenced.



## Run 184 — fresh public-route reachability retry (2026-12-14T20:36:44.270+07:00)

Probe targets: `https://biner.my.id/`, `/privacy`, `/terms`, and `/api/health`.

- Runtime DNS: Python `socket.getaddrinfo('biner.my.id', 443)` returned `gaierror: [Errno -3] Temporary failure in name resolution`.
- HTTP probe: `curl -sSIL --max-time 8` returned status `000` for all four targets with `curl: (6) Could not resolve host: biner.my.id`.
- Browser/web open independently reported each URL inaccessible; DNS-over-HTTPS URLs were also inaccessible through that browser tool.
- No HTTP response headers/body, redirect chain, screenshot, viewport capture, or screenshot SHA-256 was obtained. Status for each route remains **BELUM DIKETAHUI**; status 000 is a local resolver failure, not an origin HTTP status and not proof the production site is down.
- Public routes and source were not changed. Public baseline remains NO-GO until a working external resolver/browser can capture HTTP status and matching screenshots.

## Run 187 — public baseline freshness correction (2026-12-14T23:23:46+07:00)

- The stored root screenshot and 38-URL smoke run were captured on Worker v65 at 2026-12-12T00:31:33.691+07:00.
- Latest known successful Worker upload is Actions #667 / commit `109877939349191b5951fd765bf57c581642762e`, uploaded 2026-12-13T06:40:42+07:00, Wrangler version ID `86341029-5724-49d2-8f1d-5a91d4e4109b`. That commit changed `src/ui.js` and removed `src/mou-template.js`; current main `src/ui.js` blob matches the deployed commit's blob.
- The v65 screenshot/HTTP smoke evidence predates this upload and is therefore historical, not a current active-version baseline. Current active Worker version/traffic remains BELUM DIKETAHUI.
- Current main `src/index.js` now explicitly returns HTTP 410 for `/mou/:uuid` (text: `Halaman MOU telah dihentikan.`). The previous description of a live MOU signature page is stale.
- `isLegacyFinancialApiRoute()` disables `GET /api/mous`, MOU sign routes, Admin MOU routes, and public MOU sign routes with HTTP 410 before their historical handlers.
- Source-level expected routes and live-status gaps are recorded in `docs/gate0/evidence/run187-public-baseline-freshness-20261214.md`.
- Web open and runner DNS probes did not yield a fresh HTTP response or screenshot. No production outage is inferred.
- Public baseline status: **PARTIAL / STALE**. Same-version route smoke, screenshot capture and visual hash remain outstanding. No public/auth page or Worker was changed.


## Run 188 — fresh Worker v75 public capture (2026-12-15T00:36:46.563+07:00)

- Active Worker v75 was confirmed at 100% traffic before capture. Browser Rendering capture of `https://biner.my.id/` completed at `2026-12-15T00:33:57.531+07:00`, 390×844 CSS px, DPR 1, Chrome 152, JPEG quality 60, viewport-only.
- Screenshot evidence: `docs/gate0/evidence/public/home-v75-390x844-20261215.jpeg.base64`; metadata: `docs/gate0/evidence/public/home-v75-390x844-20261215.json`.
- SHA-256 of decoded JPEG bytes: `9af49f36f226adb8709935e7486aafe4cdecac44c9cd53f5e8abe6125606702c`; decoded size 18,044 bytes. The base64 artifact was fetched back from GitHub and rehashed; the result matched. SHA implementation also passed the standard `abc` vector.
- Fresh Browser Rendering navigation to `/` returned HTTP 200, title `Biner | BINER`, final URL unchanged, and `text/html; charset=utf-8`. `/api/health` returned HTTP 200 with JSON content type and the current preview/not-configured service state.
- Source comparison between deployed v74 commit `4d7076d...` and main v75 commit `5f842acb...`: `src/index.js`, `src/public-shell.js`, `src/legal-pages.js`, and all three static asset maps are byte-identical. In `src/ui.js`, `publicLandingView()` and `authView()` function bodies are identical. The v75 commit adds styles scoped to `body.user-portal-active`; no public route function or public-shell/legal asset file changed.
- The current main commit does change shared `src/ui.js` bottom-nav markup for the authenticated Member portal. It changes the order/label to `Home → Arena → Log → Profil`; the authoritative ZIP Home mockup shows `Beranda → Log → Arena → Profil`. This is a Member acceptance mismatch, not a public-page change.
- Remaining public routes, auth screens, 22 static assets, and the full 38-route smoke set were not freshly rechecked on v75. Prior v65 smoke evidence is historical and stale. Browser Rendering rate-limited subsequent route calls during this run. Pixel/SSIM comparison remains NOT RUN.
- Public baseline remains **PARTIAL**. No public/auth source file was edited by the audit branch.


## Run 188 API/public route addendum (2026-12-15T00:40+07:00)

- Live Browser Rendering checks on active Worker v75: `/api/health` HTTP 200, `/api/config` HTTP 200, and `/api/market` HTTP 200. The health/config payloads confirm preview mode and unconfigured Koin/Winrate services; market response is legacy Kraken feed with PAXG/BTC/ETH/BNB/SOL/XRP/USDT symbols.
- A fresh v75 Browser Rendering request to `/privacy` returned Browser Rendering API HTTP 429 before origin navigation; this is not an origin status. The route remains BELUM DIKETAHUI on v75. Other public/legal/auth routes and static assets still need fresh route-by-route checks.
- Historical v65 route statuses are retained only as historical evidence, not as v75 verification. Full v75 public baseline remains PARTIAL.


## Run 188 — additional v75 public legal route (2026-12-15T00:42+07:00)

- Browser Rendering navigation to `/terms` returned HTTP 200, title `Syarat dan Ketentuan | BINER`, final URL unchanged, content type `text/html; charset=utf-8`, HTML length 19,794 characters.
- Fresh v75 route evidence now includes `/` (200), `/terms` (200), `/api/health` (200), `/api/config` (200), and `/api/market` (200). This is not a complete public route smoke set; `/privacy`, aliases, manifest, favicon, auth shell routes and static assets remain unverified on v75.


## Run 188 — privacy route v75 (2026-12-15T00:44+07:00)

- Browser Rendering navigation to `/privacy` returned HTTP 200, title `Kebijakan Privasi | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML length 19,368 characters.
- Fresh v75 route checks now include `/`, `/privacy`, `/terms`, `/api/health`, `/api/config`, and `/api/market`, all HTTP 200. Aliases, manifest, favicon, auth shells and static asset routes remain to be refreshed.


## Run 188 — privacy-policy alias v75 (2026-12-15T00:45+07:00)

- Browser Rendering navigation to `/privacy-policy` returned HTTP 200, title `Kebijakan Privasi | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML length 19,368 characters.
- Fresh v75 route checks now include `/`, `/privacy`, `/privacy-policy`, `/terms`, `/api/health`, `/api/config`, and `/api/market`, all HTTP 200. Remaining public/auth aliases and assets are still pending.


## Run 188 — terms-of-service alias v75 (2026-12-15T00:46+07:00)

- Browser Rendering navigation to `/terms-of-service` returned HTTP 200, title `Syarat dan Ketentuan | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML length 19,794 characters.
- Fresh v75 route checks now include `/`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/api/health`, `/api/config`, and `/api/market`, all HTTP 200. `/index.html`, manifest, favicon, admin/owner shells and static assets remain pending.


## Run 188 — index.html alias v75 (2026-12-15T00:47+07:00)

- Browser Rendering navigation to `/index.html` returned HTTP 200, title `Biner | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML length 22,621 characters.
- Fresh v75 routes now include `/`, `/index.html`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/api/health`, `/api/config`, and `/api/market`, all HTTP 200. Manifest, favicon, auth shells and static assets remain pending.


## Run 188 — PWA manifest v75 (2026-12-15T00:48+07:00)

- `/manifest.webmanifest` returned HTTP 200, content type `application/manifest+json`. Parsed manifest: name Biner, short name BINER, start URL /, display standalone, background/theme `#0a1020`, icon `/brand/biner-favicon.webp` (96×96 WebP).
- Fresh v75 route set now includes root, index, privacy, privacy-policy, terms, terms-of-service, manifest, health, config and market, all HTTP 200. The manifest icon itself, favicon aliases, auth shells and remaining static assets remain pending.


## Run 188 — manifest icon v75 (2026-12-15T00:49+07:00)

- `/brand/biner-favicon.webp` returned HTTP 200 with content type `image/webp`, matching the PWA manifest icon reference.


## Run 188 — admin login shell v75 (2026-12-15T00:50+07:00)

- `/admin/login` returned HTTP 200, title `Biner | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML length 22,612 characters. No login attempt or credential use was performed.


## Run 188 — Owner login shell v75 (2026-12-15T00:51+07:00)

- `/owner/login` returned HTTP 200, title `Biner | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML length 22,626 characters. No login attempt or credential use was performed.


## Run 188 — Admin portal shell v75 (2026-12-15T00:52+07:00)

- `/admin` returned HTTP 200, title `Biner | BINER`, final URL unchanged, `text/html; charset=utf-8`, HTML length 22,632 characters. No authentication was attempted. `/owner` was not verified because Browser Rendering rate-limited the request before origin navigation.


## Run 188 — Owner portal route v75 (2026-12-15T00:53+07:00)

- `/owner` returned HTTP 200, title `Owner Login | Biner`, final URL unchanged, `text/html; charset=utf-8`, HTML length 22,618 characters. No authentication attempt or credentials were used.
- Fresh v75 auth-shell routes `/admin/login`, `/owner/login`, `/admin`, and `/owner` all returned HTTP 200.


## Run 188 — favicon alias v75 (2026-12-15T00:54+07:00)

- `/favicon.svg` resolved with HTTP 200 to `/brand/biner-favicon.webp`, content type `image/webp`; manifest icon route also returns 200.


## Run 188 — official brand asset v75 (2026-12-15T00:55+07:00)

- `/brand/biner-logo-dark.webp` returned HTTP 200 / `image/webp`. The source asset map contains dark/light and wide BINER logo variants. Full 22-asset smoke remains pending.


## Run 189 correction — valid Worker v79 viewport capture (2026-12-15T01:15:48.344+07:00)

- Current active Worker at the latest capture: v79, 100% traffic. `GET /` returned HTTP 200 and title `Biner | BINER`.
- Accepted screenshot: `docs/gate0/evidence/public-root-v79-1440x900-viewport-20261215.jpg`; 1440×900 viewport, deviceScaleFactor 1, JPEG 14,933 bytes, SHA-256 `cbb16be1be9bb6105c13214e6ea332cec617ec2aff973c7d86645c645c23b6e9`. The stored base64 was re-read; decoded size and SHA-256 match exactly.
- Previous v78 full-page and v79 full-page/quality18 artifacts were truncated by GitHub binary payload handling and have been removed; their earlier hash/size claims are superseded and must not be used.
- The valid v79 viewport screenshot is low-quality JPEG (quality 2) but intact and legible enough to establish the public hero, header, navigation cards, ticker and visible public-copy baseline. A higher-quality artifact could not fit the GitHub blob payload limit in this environment.
- Fresh v79 live statuses: `/` HTTP 200; `/api/market` HTTP 200 (Kraken, live, non-stale). `/privacy-policy` HTTP 200 and `/api/health`, `/api/config` HTTP 200 were checked on the preceding v78 deployment; v79 source commit did not change `src/index.js`, but these three are not re-claimed as fresh v79 checks.
- Canonical `/privacy`, `/terms`, manifest, favicon, auth shells and full bundled asset list remain BELUM DIKETAHUI on v79 due Browser Rendering 429 during the multi-route sweep. Source contract remains documented above.
- No matching prior valid 1440×900 screenshot exists; pixel-diff/visual comparison is not yet possible. Future captures must use this same viewport/device and an intact image artifact.
- Public root copy still promotes a digital-asset wallet/trading/transaction ecosystem. This is a frozen public-copy risk only; no public/auth source was modified.


## Run 190 — active Worker v79 route smoke (2026-12-15T01:28:51+07:00)

Cloudflare Browser Run used a 1440×900 CSS viewport, DPR 1, and GET-only navigation. All 16 checks returned HTTP 200:

| Route | Status | Content type / note |
|---|---:|---|
| `/` | 200 | text/html |
| `/privacy` | 200 | text/html |
| `/privacy-policy` | 200 | text/html |
| `/terms` | 200 | text/html |
| `/terms-of-service` | 200 | text/html |
| `/manifest.webmanifest` | 200 | application/manifest+json |
| `/favicon.svg` | 200 | image/webp; resolves to `/brand/biner-favicon.webp` |
| `/brand/biner-favicon.webp` | 200 | image/webp |
| `/brand/biner-logo-dark.webp` | 200 | image/webp |
| `/admin/login` | 200 | text/html; no credentials submitted |
| `/owner/login` | 200 | text/html; no credentials submitted |
| `/admin` | 200 | text/html; no authentication attempted |
| `/owner` | 200 | text/html; no authentication attempted |
| `/api/health` | 200 | application/json |
| `/api/config` | 200 | application/json |
| `/api/market` | 200 | application/json |

- Existing accepted v79 root screenshot remains `evidence/public-root-v79-1440x900-viewport-20261215.jpg`, 1440×900, DPR 1, 14,933 bytes, SHA-256 `cbb16be1be9bb6105c13214e6ea332cec617ec2aff973c7d86645c645c23b6e9`. No new screenshot was captured in Run 190; a matching v79 mobile capture and an approved historical reference image remain BELUM DIKETAHUI.
- Numeric pixel/SSIM comparison remains NOT RUN because no approved same-viewport reference is available. This route script did not collect browser console/page-error events; page-error status remains BELUM DIKETAHUI.
- No public/auth source, route, asset, Worker or deployment was modified. The frozen public landing still requires content-risk review under the approved change-control process.


## Run 192 — current public-root access attempt (2026-12-15T03:32:44+07:00)

- Attempted to open `https://biner.my.id/` through the available web renderer. The renderer returned an internal inaccessible-page error; this is not an HTTP status result from the origin and is not counted as a route smoke-test failure or pass.
- No new screenshot or same-viewport visual comparison was produced. The prior 16/16 GET smoke result at 1440×900 remains historical evidence from Run 190, not a fresh Run 192 check.
- Accepted current public screenshot coverage remains incomplete: mobile viewport capture, complete route screenshot matrix, and historical approved baseline comparison are still BELUM DIKETAHUI.
- No public route or asset was changed.


## Run 192 — captured production public-root mobile baseline

- Screenshot stored in this audit branch: `evidence/public-root-v79-390x844-20261215.jpg`.
- SHA-256: `cacef7b04d71e69a41c1b4585b88f48dcd011e3f495c9558d840c1c99d794b4d`; file size 32,885 bytes.
- Capture: Cloudflare Browser Rendering, `https://biner.my.id/`, viewport 390×844 CSS px, DPR 1, mobile/touch emulation, JPEG quality 38, full viewport, `networkidle2` plus 500 ms wait.
- Captured page is the currently deployed public landing page. This is a read-only screenshot of Worker v79; no UI, route, or asset was changed.
- The screenshot establishes one accepted mobile reference point. The complete public-route matrix and corresponding route screenshots at identical viewport settings remain incomplete; no visual-diff pass is claimed.


## Run 192 — desktop public-root baseline

- Screenshot stored: `evidence/public-root-v79-1440x900-20261215.jpg`.
- SHA-256: `b2fb3e4ee0db22f53ea21059557ffe10a1108ff085aadf54fc4d70b6a1e1503c`; size 62,759 bytes.
- Capture: Cloudflare Browser Rendering, same public root, viewport 1440×900 CSS px, DPR 1, desktop emulation, JPEG quality 38, full viewport, `networkidle2` plus 500 ms wait.
- Root now has paired 390×844 mobile and 1440×900 desktop screenshots, each with recorded SHA-256. These are the current v79 baseline pair; no historical approved screenshot pair is available in this run for pixel-diff comparison.
- Other public/legal/auth routes still require same-viewport captures and fresh HTTP status verification. Overall public baseline remains PARTIAL.


## Run 192 — legal-route content inspection and Browser Rendering rate limit

- `/privacy`: Browser Rendering content returned HTTP 200, title `Kebijakan Privasi | BINER`, final URL preserved, response `Cache-Control: no-store`. The page text describes wallet, deposit, withdrawal, asset exchange, and simulated trading data, while the final BINER Member scope is closed-loop non-cash Koin. This is a documented public-content consistency risk; the page remains frozen and was not edited.
- `/brand/biner-favicon.webp`: HTTP 200, image title `biner-favicon.webp (96×96)`.
- A 16-route parallel Browser Rendering status attempt was rate-limited (HTTP 429) for most routes. Those 429s are renderer/API limits, not origin HTTP statuses. Existing Run 190 16/16 origin smoke evidence remains historical; current per-route status for the remaining routes is BELUM DIKETAHUI in this run.
- No page source, legal content, auth route, asset, or Worker was changed.


## Run 192 — privacy legal page mobile screenshot

- Screenshot: `evidence/public-privacy-v79-390x844-20261215.jpg`.
- SHA-256: `fb18c6994015a6d465b1cb6a0a022d22f5b1affcd3d5f7d2b23779c222ae1341`; size 34,574 bytes.
- Capture settings match the public-root mobile screenshot: 390×844 CSS px, DPR1, mobile/touch emulation, JPEG quality38, `networkidle2` + 400 ms.
- Origin status independently confirmed HTTP 200 through Browser Rendering content; title `Kebijakan Privasi | BINER`.
- This screenshot is an immutable reference only. Its legal copy still mentions wallet and simulated trading data; no edit was made.


## Run 192 — fresh production public-route smoke matrix (390×844 browser session)

Captured through one Cloudflare Browser Run Playwright session on Worker v79. Each route was navigated with `domcontentloaded`; status, title, final URL, and content type were recorded.

| Route | Final HTTP | Title / result | Source ownership |
|---|---:|---|---|
| `/` | 200 | Biner \| BINER | `src/index.js` → `APP_HTML` from `src/ui.js` |
| `/index.html` | 200 | Biner \| BINER | `src/index.js` → `APP_HTML` |
| `/admin` | 200 | Biner \| BINER | `src/index.js` → `APP_HTML` |
| `/owner` | 200 | Biner \| BINER | `src/index.js` → `APP_HTML` |
| `/admin/login` | 200 | Biner \| BINER | `src/index.js` → `APP_HTML` |
| `/owner/login` | 200 | Biner \| BINER | `src/index.js` → `APP_HTML` |
| `/privacy` | 200 | Kebijakan Privasi \| BINER | `src/index.js` → `renderLegalPage('privacy')`, `src/legal-pages.js` |
| `/privacy-policy` | 200 | Kebijakan Privasi \| BINER | Alias → `src/legal-pages.js` |
| `/terms` | 200 | Syarat dan Ketentuan \| BINER | `src/index.js` → `renderLegalPage('terms')`, `src/legal-pages.js` |
| `/terms-of-service` | 200 | Syarat dan Ketentuan \| BINER | Alias → `src/legal-pages.js` |
| `/favicon.svg` | 200 final | Redirect to `/brand/biner-favicon.webp` (Worker source emits 301) | `src/index.js` + `src/static-assets-brand.js` |
| `/manifest.webmanifest` | 200 | application/manifest+json | `MANIFEST` in `src/index.js` |
| `/brand/biner-favicon.webp` | 200 | 96×96 WebP | `STATIC_ASSETS_BRAND` in `src/static-assets-brand.js` |
| `/brand/biner-logo-dark-wide.webp?v=20261209-06` | 200 | 280×77 WebP | `STATIC_ASSETS_BRAND` in `src/static-assets-brand.js` |
| `/mou/00000000-0000-0000-0000-000000000000` | 410 | Decommissioned MOU page | `src/index.js` MOU tombstone route |
| `/gate0-nonexistent-route` | 404 | NOT_FOUND | `src/index.js` fallback |

Result: 16/16 route navigations returned the expected final status class (200/410/404); no public source was changed. The `/favicon.svg` first-hop 301 is established by the Worker source; Playwright reports the final asset response as 200.

Screenshot coverage remains a subset: root mobile 390×844, root desktop 1440×900, privacy mobile 390×844. No same-viewport historical approved image pair exists in this run for pixel-diff comparison.

### Public legal-content consistency risk

The current `src/legal-pages.js` terms and privacy text describes a digital-asset wallet, deposits, withdrawals, exchange and sandbox trading. This conflicts with the final BINER Member closed-loop non-cash Koin product scope. Public pages are frozen; this run records the risk without changing the legal pages.


## Run 192 — canonical public/auth/terms screenshot set and comparison protocol (2026-12-15T03:40:49+07:00)

All following screenshots were captured from production Worker v79 at 390×844 CSS px, DPR 1, mobile/touch emulation, JPEG quality 38, `domcontentloaded` plus a fixed 250 ms wait. Each file is stored in this audit branch with the SHA-256 of the actual JPEG bytes.

| Canonical page | HTTP | Screenshot | SHA-256 | Bytes |
|---|---:|---|---|---:|
| Public root `/` | 200 | `evidence/public-root-v79-390x844-20261215.jpg` | `cacef7b04d71e69a41c1b4585b88f48dcd011e3f495c9558d840c1c99d794b4d` | 32,885 |
| Privacy `/privacy` | 200 | `evidence/public-privacy-v79-390x844-20261215.jpg` | `fb18c6994015a6d465b1cb6a0a022d22f5b1affcd3d5f7d2b23779c222ae1341` | 34,574 |
| Terms `/terms` | 200 | `evidence/public-terms-v79-390x844-20261215.jpg` | `38fff466c367f25eb3902f9f782cc4c8a46ddfcf270fe6b0162a253dc7e4141e` | 33,314 |
| Admin portal `/admin` | 200 | `evidence/public-admin-v79-390x844-20261215.jpg` | `6e436697309aa706422f0c42cc2191c0cc53e01b263980daa992a3d8ba753787` | 12,502 |
| Owner portal `/owner` | 200 | `evidence/public-owner-v79-390x844-20261215.jpg` | `ea5d27bd96c0c90e6dc12f4483f08c0364f3841442e7c1be2f489871db049be4` | 11,916 |
| Admin login `/admin/login` | 200 | `evidence/public-admin-login-v79-390x844-20261215.jpg` | `54401cd74efd3acf96bf240dc4c9f062c05f8a41fd4574023ba2112b02d0cb17` | 13,318 |
| Owner login `/owner/login` | 200 | `evidence/public-owner-login-v79-390x844-20261215.jpg` | `6a85e4a4f4b201352c25c6f3b3fb1deb16d8da7bf35daaff8e657a659225bcd7` | 13,403 |

Desktop root reference: `evidence/public-root-v79-1440x900-20261215.jpg`, 1440×900 DPR1, SHA-256 `b2fb3e4ee0db22f53ea21059557ffe10a1108ff085aadf54fc4d70b6a1e1503c`, 62,759 bytes.

The route matrix above plus the 16-route Playwright status matrix covers canonical public/auth/legal pages, aliases, static assets, the 410 MOU tombstone, and 404 fallback. Alias pages reuse the canonical privacy/terms renderers; screenshots are kept for canonical pages rather than duplicate aliases.

### Visual comparison protocol

1. Capture the same URL at the same viewport (390×844 or 1440×900), DPR, mobile/touch setting, browser engine/version, font readiness, color scheme, and wait condition.
2. Compare screenshots pixel-to-pixel after exact dimension alignment. Report changed-pixel ratio and bounding boxes; retain both source and comparison SHA-256 values.
3. Mask only documented nondeterministic regions (live ticker values, timestamps, rotating carousel frames, and third-party telemetry artifacts). Do not mask layout, typography, navigation, buttons, disclosures, or page content.
4. Any intentional visual change must include before/after images and a route-specific explanation. Public/auth routes remain frozen unless a separately proven regression is authorized.

This run establishes the initial approved-reference candidate. A prior historical screenshot set was not available in the current repository evidence, so no historical pixel-diff result is claimed. The current screenshots become the reference set for future comparisons.

Public/legal consistency risk remains: privacy and terms text describes wallet/deposit/withdrawal/exchange/sandbox-trading features, inconsistent with the final closed-loop Koin scope. No public page was edited.


## Run 199 — frozen public/auth source comparison (2026-12-15T08:31:42+07:00)

Compared current main against the source commit used for the stored Worker v65 screenshot baseline (`e11a6a5e5370b452828a695d638af722f05c9adf`):

- `src/public-shell.js`: identical blob SHA `6434c250fd31318fcda08d19b8545d2073522eec`.
- `src/legal-pages.js`: identical blob SHA `83f212262ac46d6ccbe3fa48a3a26c7503663d6c`.
- Extracted `publicLandingView()`: exact content match, 7,788 characters.
- Extracted `authView()`: exact content match, 6,184 characters.
- `src/ui.js` changed overall for Member/Admin work; public landing and auth rendering functions remain byte-identical. No public/auth page source was edited by this run.
- Existing 390×844 Chrome 152/DPR 1 screenshot from 2026-12-12 remains the latest stored mobile capture; decoded-image SHA-256 `f96ec4e8095e538396aab08328697f574bb288daceb33e67ac2767e72c618d5b`. No new screenshot was captured. Historical approved same-route screenshot and quantitative pixel/SSIM diff remain BELUM DIKETAHUI / NOT RUN.
- Route smoke evidence remains the previously recorded 38-URL set (37 expected 200 + invalid MOU UUID 404) and 22 asset checks; this run did not claim a new live HTTP smoke pass.

## Run 200 — post-deployment public baseline status

The latest main/Worker change was deployed by CI #1164 (main head edab35c724d8cf83d094dbb761d2a845aad56bb5). The corresponding source commits changed Koin backend recovery/stake enforcement and Wrangler cron configuration, not the public page templates or approved public/auth rendering functions. No public/auth source edit was made by this run.

No new browser screenshot, same-viewport visual comparison, or live public-route smoke set was captured in this run. The stored 390×844 capture and prior 38-URL smoke evidence remain historical baseline only; post-deployment visual equivalence is BELUM DIKETAHUI. Gate 0 public baseline remains incomplete. See evidence/run200-live-production-rebaseline-20261215.md.


## Run 201 — post-deployment public baseline status

Latest observed Worker deployment is `8cf80453-e0a3-45bc-88d1-016821f3069d`, active version `b5486f7c-3ea0-4021-b19f-e35e0872cae9` at 100%. PR #89 changes only `src/index.js` and test files; no public/auth page template or `src/ui.js` was changed. No new browser screenshot, same-viewport pixel comparison, or live public-route smoke set was captured. Post-deployment public visual equivalence remains BELUM DIKETAHUI; public baseline remains incomplete. Evidence: `evidence/run201-owner-guard-csrf-current-main-20261215.md`.


## Run 201 — live public-route smoke attempt

Attempted HTTP HEAD/GET-equivalent status checks for `/`, `/login`, `/register`, `/terms`, and `/privacy` from the available runtime. `curl` returned DNS resolver error `Could not resolve host: biner.my.id` (HTTP 000) for all paths; the web browser retrieval tool also reported the domain inaccessible. This is an execution-environment resolution failure and is not evidence that the production domain is down. No browser screenshot or visual comparison could be captured. Public HTTP status and post-deployment visual equivalence remain BELUM DIKETAHUI.

## Run 202 delta — post-deployment public baseline

PR #93 changed Member/Admin Koin UI and Worker API code. The extracted function blocks `authView`, `isPublicLandingRoute`, `publicLandingMarketCard`, and `publicLandingView` in `src/ui.js` were byte-identical between pre-merge commit `511db821cf453b88346f553f4efd38e978799477` and current main source (blob SHA `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65`). This is source-level evidence only; it does not replace HTTP smoke tests or same-viewport screenshots.

Attempted web open of `https://biner.my.id` from this execution environment did not return a page. This is not proof of production outage. HTTP status, screenshot, viewport parity, and visual comparison for Worker deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` remain BELUM DIKETAHUI.


## Run 207 recheck — 2026-12-15T13:30:08+07:00

- Main HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; active Worker version #89, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` at 100% traffic.
- Retrieval attempt for `https://biner.my.id/` returned an internal web-tool error, not an HTTP status. HTTP result is **BELUM DIKETAHUI**; do not interpret this as an outage.
- No browser screenshot capture was available in this execution. Screenshot hash and same-viewport comparison remain **BELUM DIKETAHUI**. Public baseline remains NO-GO.


### Run 207 source-route inventory — 2026-12-15 13:30 WIB

Source: `src/index.js` lines 744–784; current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.

- Shell routes return `APP_HTML`: `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login`.
- Legal routes: `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`.
- `/favicon.svg` redirects to `/brand/biner-favicon.webp`; `/manifest.webmanifest` returns the web manifest.
- `/mou/{36-char UUID}` returns HTTP 410 by source logic; unrecognized page paths return 404.
- Static brand/core/extra assets are served from embedded asset maps. A system pause returns a blank 200 page for every page path except `/owner`.
- These are source-level outcomes only. Live HTTP status for each route, redirects, and visual screenshots remain **BELUM DIKETAHUI** because the public origin could not be opened by the available web/browser path. No live route was declared healthy or down.

## Run 209 — current v89 public baseline probe — 2026-12-15T15:25:00+07:00

- Cloudflare confirms the existing custom domain `biner.my.id` is attached to Worker `biner`, enabled in production.
- Web search for the domain returned no indexed results. Opening `https://biner.my.id` returned a web-fetch internal error; this is not an HTTP status result and does not establish downtime.
- Current HTTP status/smoke results for the v89 deployment, current screenshots, screenshot SHA-256 and same-viewport visual comparison remain **BELUM DIKETAHUI**.
- Previous v65 route/screenshot evidence is not accepted as the current v89 baseline. Public routes remain frozen; no public source was changed.
- Evidence limitation: no browser/Playwright route runner was available in this execution; current route status cannot be inferred from Cloudflare domain enabled state.

### Supplemental Run 209 network probe

A direct read-only `curl -I --max-time 10` from the execution container for `/`, `/robots.txt`, and `/sitemap.xml` failed at DNS resolution (`curl: (6) Could not resolve host: biner.my.id`). This is an environment DNS failure, not an HTTP status and not evidence that the public site is down. Live HTTP status, route smoke and screenshots remain BELUM DIKETAHUI.

## Run 210 — active-v89 public baseline recheck — 2026-12-15T16:38:49+07:00

- Cloudflare confirms `biner.my.id` remains attached to Worker `biner`; active version is v89.
- Direct GET-equivalent `curl` attempts to `/`, `/privacy`, `/terms` on `biner.my.id` and the configured `workers.dev` hostname failed DNS resolution (HTTP 000). Web search/open attempts returned no HTTP response. These failures do not prove the site is down.
- Current v89 route statuses, screenshots, and same-viewport visual comparison remain **BELUM DIKETAHUI**. Prior v79 screenshots are historical, not a v89 baseline. Source-map inspection shows the deployed UI bundle still contains legacy `DATA CONTOH` and `Rp ` strings and lacks Koin Member API callsites; live rendered output could not be verified.
- Evidence: `docs/gate0/evidence/run210-live-worker-source-map-d1-recheck-20261215.md`. Public/auth pages and Worker were not changed.

## Run 210 DNS configuration supplement — 2026-12-15T16:41:40+07:00

- Cloudflare zone `biner.my.id` is active. The apex record inventory returns a TXT verification record and one proxied AAAA `100::` record; no A/CNAME is present in the returned set. This is not proof of public downtime because the proxied AAAA is a Cloudflare placeholder.
- Public DNS/HTTP resolution remains **BELUM DIKETAHUI**; the execution runtime's resolver failed for both custom domain and Worker `workers.dev` hostname. No DNS record was changed.
- Evidence: `docs/gate0/evidence/run210-live-worker-source-map-d1-recheck-20261215.md`.

## Run 210 — Browser Rendering root/legal baseline — 2026-12-15T16:45:16+07:00

- `/`: **200**, title `Biner | BINER`; Cloudflare Browser Rendering confirmed the custom domain is reachable from its browser runtime.
- `/privacy`: **200**, title `Kebijakan Privasi | BINER`.
- `/terms`: **200**, title `Syarat dan Ketentuan | BINER`.
- Root screenshots captured at identical baseline viewport/device settings: desktop 1440×1000 DPR1 SHA-256 `a4d5c80c59e419d8ca33732a272d9591db194e7d91f2f6310dc2db38c866ae32`; mobile 390×844 DPR1 SHA-256 `32ab38e380d6a949487bbd180aadb83a1c5c33285a01c386654f3fa1e493db95`. Base64 evidence and JSON metadata are under `docs/gate0/evidence/public/`.
- The legal pages still describe wallet, asset trading, deposits, withdrawals, and (Terms) IDR. This conflicts with the new non-cash Member scope, but public pages are frozen; no copy or route was changed.
- `/privacy-policy`, `/terms-of-service`, `/admin/login`, `/owner/login`, `/manifest.webmanifest`, `/favicon.svg`, static assets, and 404/410 paths are not yet smoke-tested on v89. Crawl job `3677f0f6-6c20-4601-9ef3-a9a2835880ff` discovered only root. Visual pixel comparison against v79 baseline remains not run.
- Evidence: `docs/gate0/evidence/run210-live-worker-source-map-d1-recheck-20261215.md` and the four root screenshot evidence files.

## Run 210 — Admin login route smoke — 2026-12-15T16:45:51+07:00

- `/admin/login`: **200**, title `Admin Login | Biner`, login markup present. GET/render only; no credentials submitted.
- `/owner/login` remains pending smoke; no auth state was changed.
- Evidence: `docs/gate0/evidence/run210-live-worker-source-map-d1-recheck-20261215.md`.

## Run 210 — Owner login route smoke — 2026-12-15T16:46:18+07:00

- `/owner/login`: **200**, title `Owner Login | Biner`, Owner login markup present. GET/render only; no credentials submitted.
- Public baseline now has HTTP 200 evidence for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login`. Remaining aliases, manifest/favicon/static assets and error routes are still pending.

## Run 210 — manifest route smoke — 2026-12-15T16:46:52+07:00

- `/manifest.webmanifest`: **200**, content type `application/manifest+json`; manifest name `Biner`, short name `BINER`, start URL `/`.
- Confirmed v89 Browser Rendering HTTP 200 routes: `/`, `/privacy`, `/terms`, `/admin/login`, `/owner/login`, `/manifest.webmanifest`. Route aliases and favicon/static/error paths remain pending.

## Run 210 — privacy alias route smoke

- `/privacy-policy`: **200**, title `Kebijakan Privasi | BINER`; alias resolves to the same privacy page without redirect.

## Run 210 — terms alias route smoke

- `/terms-of-service`: **200**, title `Syarat dan Ketentuan | BINER`; alias resolves to the same terms page without redirect.

## Run 210 — favicon route smoke — 2026-12-15T16:47:40+07:00

- `/favicon.svg`: **301** to `/brand/biner-favicon.webp`; final response **200** with `image/webp`.

## Run 210 — robots route smoke — 2026-12-15T16:48:02+07:00

- `/robots.txt`: **200**, content type `text/plain; charset=utf-8`; response contains Cloudflare crawler/content-signal policy text.

## Run 210 — sitemap and retired MOU route

- `/sitemap.xml`: **404**, `NOT_FOUND`.
- Source code explicitly returns **410** for `/mou/{uuid}`; live smoke was rate-limited and remains pending.
- These results are route behavior evidence, not changes to public pages.

## Run 210 — source-defined public route inventory — 2026-12-15T16:49:45+07:00

**Browser-rendered status evidence:** `/` 200; `/privacy` 200; `/privacy-policy` 200; `/terms` 200; `/terms-of-service` 200; `/admin/login` 200; `/owner/login` 200; `/manifest.webmanifest` 200; `/favicon.svg` 301 then `/brand/biner-favicon.webp` 200; `/robots.txt` 200; `/sitemap.xml` 404; `/api/health` 200; `/api/config` 200.

**Source-defined HTML routes:** `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login`; legal aliases `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`; retired `/mou/{uuid}` returns 410 by source. The live `/mou/{uuid}` request was rate-limited and is not yet HTTP-verified.

**Static asset route map:** the Worker serves known keys from static asset maps with HTTP 200. Main currently defines 22 public assets:
- Brand (5): `/brand/biner-favicon.webp`, `/brand/biner-logo-dark.webp`, `/brand/biner-logo-dark-wide.webp`, `/brand/biner-logo-light.webp`, `/brand/biner-logo-light-wide.webp`.
- Core coins (6): `/coins/bnb.svg`, `/coins/btc.svg`, `/coins/eth.svg`, `/coins/paxg.svg`, `/coins/sol.svg`, `/coins/usdt.svg`.
- Extra (11): `/coins/xrp.svg`, `/hero/02-alternative-transactions.webp`, `/hero/03-expert-support.webp`, `/hero/1795070629700.webp`, `/hero/1795070738028.webp`, `/hero/biner-landing-cta.svg`, `/hero/biner-landing-hero.svg`, `/hero/biner-landing-promo.svg`, `/hero/biner-market-workspace.webp`, `/run-block/assets/list-hover.svg`, `/run-block/assets/list.svg`.
- Static asset paths are source-verified; not every asset has been individually browser-smoked.
- Source route handler: `src/index.js` lines 744–753; asset keys: `src/static-assets-core.js`, `src/static-assets-extra.js`, `src/static-assets-brand.js`.
- Pixel comparison to the prior v79 baseline remains not run. Public pages/auth pages remain unchanged.

## Run 210 — retired MOU route live smoke

- `/mou/00000000-0000-4000-8000-000000000000`: **410**, text/plain `Halaman MOU telah dihentikan.`. Synthetic UUID only.
- The MOU route is now both source-verified and live-verified.

## Run 210 — complete public/auth screenshot set — 2026-12-15T16:54:21+07:00

All five primary public/auth HTML routes now have paired screenshots captured at identical viewport/device settings (Chrome 152, DPR1, JPEG quality 60):

| Route | Desktop 1440×1000 SHA-256 | Mobile 390×844 SHA-256 |
|---|---|---|
| `/` | `a4d5c80c59e419d8ca33732a272d9591db194e7d91f2f6310dc2db38c866ae32` | `32ab38e380d6a949487bbd180aadb83a1c5c33285a01c386654f3fa1e493db95` |
| `/privacy` | `e6aaea7adc357d2346ea8b8b2d1606cd4d785b7b5abe16c09fdc0886cf707eee` | `2fa7f4b0083ca46fec625b45b01991a5494930b30e00a315fdae8bcb3eef42fe` |
| `/terms` | `9ffca27521d19d05c4979ebd57e1c6047e9ff2b9e687fb1ccd520b86b4ab7a72` | `7285668886c9fec19a216e23abe2296e06e72763db646d2e5b496a15a63d051f` |
| `/admin/login` | `0ec45c133604e0b4b5f4d44eaed15f8dd48ef9720337282efbd809ddec2e4519` | `c8e3dc7d874136c354aed8f8d24c23986d6e956ad8e0ae23768f915f5512ea66` |
| `/owner/login` | `cb992ea0b2e1b34fce8b59f14f06d7feae3335aa56f62a76fc027e8a57584927` | `83dc64732823989b15582592062e284aa1b0a97f750ebcf6cc63a955e21c012a` |

Each screenshot has a matching `.jpeg.base64` evidence file and `.json` metadata file under `docs/gate0/evidence/public/`. The viewport settings match the historical v79 baseline dimensions. Pixel-level comparison against the v79 images has not yet been executed; the planned method is same-dimension decode, pixel-difference/SSIM calculation, and manual review of route/header/layout changes.


## Run 211 — public DNS limitation recheck — 2026-12-15T16:57:52+07:00

- Direct `curl -I https://biner.my.id` from the execution container failed at DNS resolution; no new HTTP status or screenshot is claimed from this path.
- The latest successful public evidence remains Run 210: paired desktop/mobile screenshots for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login`, with SHA-256 metadata, plus recorded Browser Rendering route smoke results.
- Historical v79 versus current v89 pixel diff/SSIM and manual review remain open. Public baseline remains PARTIAL, not PASS.


## Run 212 public DNS refresh — 2026-12-15T17:36:12+07:00

Cloudflare zone `biner.my.id` is ACTIVE and not paused. DNS inventory returned TXT and proxied AAAA records; no A record was returned. Direct curl smoke for root, privacy, terms, Admin/Owner login, manifest, robots and sitemap failed with resolver error 6 (HTTP 000) in the current container. This is an execution-container DNS failure, not proof of global site unavailability. Prior Browser Rendering smoke/screenshots from Run 210 remain the last successful HTTP evidence; current live HTTP and pixel comparison remain PARTIAL. No public page changed. Evidence: `docs/gate0/evidence/run212-live-worker-d1-public-dns-20261215-1736wib.md`.


## Run 213 — public source-diff protection check — 2026-12-15T18:49:14+07:00

- PR #102 changed-file inventory is limited to `src/index.js` and six test files. It does not modify `src/ui.js`, public page templates, static assets or approved public-page CSS.
- `src/index.js` diff is limited to Owner/session guard, auth rate limiting, CSRF checks and Owner bootstrap routes; no public page rendering changes are present in the reviewed patch.
- PR remains unmerged and no production deployment occurred. This is source-diff evidence only; it does not replace live HTTP smoke, same-viewport screenshots, SHA-256 screenshot evidence or pixel comparison.
- Public baseline HTTP/screenshots remain BELUM DIKETAHUI; browser/HTTP retrieval was unavailable in this run. Evidence is in PR #102 changed-file inventory and diff.


## Run 214 — current Cloudflare domain binding and HTTP fetch limitation — 2026-12-15T19:10:42+07:00

- Cloudflare zone `biner.my.id` is active and not paused.
- Worker Custom Domain GET confirms hostname `biner.my.id` is enabled and routed to service `biner` in production; previews disabled. DNS includes a proxied AAAA record `100::` and a non-proxied TXT verification record.
- Cloudflare zone Workers Routes list is empty; this does not contradict the separate enabled Worker Custom Domain binding.
- Web fetch attempts for `/`, `/privacy`, `/terms`, `/api/health`, and `/api/config` were inaccessible through the web fetch tool. No HTTP status was returned; do not infer that the site is down. The earlier Browser Rendering 38-route smoke result (37 HTTP 200, one expected invalid-ID 404) remains the last status evidence.
- No public/auth page or asset was changed. Fresh screenshot/pixel comparison remains incomplete.

## Run 215 — production Browser Run baseline (2026-12-15T19:44:28+07:00)

- Live smoke: 40 routes/assets; 38 final HTTP 200, `/sitemap.xml` HTTP 404, invalid MOU UUID HTTP 410. `/favicon.svg` redirects 301 to the favicon asset, which returns 200. All 22 enumerated static assets return 200. Public pages, Admin/Owner login entry pages, manifest, robots, and public API health/config/market return 200.
- Eight full-page screenshots captured and persisted under `docs/gate0/evidence/public/run215-20261215/`: home 360×800, 390×844, 430×932, desktop 1440×1000; privacy 390×844; terms 390×844; Admin login 390×844; Owner login 390×844. SHA-256 and pixel metrics are in `metadata.json`.
- Historical baseline images from `baseline/public` were compared at the same viewport, DPR 1, JPEG quality 60. Dimensions match for all six comparable images. Privacy and Terms are pixel-identical. Home changed-pixel rates: 0.950% (360), 0.949% (390), 0.913% (430), 0.602% (desktop); normalized RGB MAE 0.002086–0.003038. Current browser is HeadlessChrome 159 versus historical Chrome 152, so comparison is indicative, not a same-engine visual acceptance.
- `src/public-shell.js`, `src/legal-pages.js`, and static asset modules are byte-identical to baseline. Public landing helper blocks `publicLandingView`, `publicLandingMarketCard`, and hero carousel functions are identical. `src/index.js` and the full `src/ui.js` changed, but the public landing blocks did not.
- Current root meta description retains legacy wallet/trading language. It remains unchanged under the public-page freeze. Positive MOU signing and authenticated Admin/Owner pages remain unverified.
- Detailed evidence and screenshot hashes: `docs/gate0/evidence/run215-live-audit-20261215.md`.


## Run 216 — public root and browser-rendering recheck (2026-12-15T13:08:20.277Z / 2026-12-15T20:08:20.277+07:00)

- Cloudflare Browser Rendering content for https://biner.my.id/ returned HTTP 200, title Biner | BINER, content-type text/html; charset=utf-8.
- The next request for /privacy was rate-limited with HTTP 429 and a 10-second retry instruction. Remaining route checks were not sent. Screenshot capture also returned HTTP 429; no new screenshot/hash was produced in this run.
- Web direct open of the root was inaccessible and web search returned no indexed results. No status is inferred from those failures.
- The prior run215 40-route smoke and screenshot set remains the last complete route baseline. Current root success does not close all-route revalidation.
- Evidence: docs/gate0/evidence/run216-live-worker-source-20261215.md.


## Run 216 — follow-up screenshot capture

- Public root screenshot successfully captured after waiting through the initial Browser Rendering 429 rate limit.
- File: docs/gate0/evidence/public/run216-20261215/home-390x844.jpeg.base64.
- Decoded JPEG SHA-256: ab4ab629e9fae24ab01b25f7c226f252095e1d8061f66c4fd39e3f6dc97f4946; 42,298 bytes; viewport 390×844, DPR 1, mobile touch; Chrome 152 Android 13 Pixel 7 user agent.
- Metadata: docs/gate0/evidence/public/run216-20261215/screenshot-metadata.json.
- Current root content status remains HTTP 200. The remaining route recheck is still partial because Browser Rendering rate-limited subsequent calls; previous run215 has the last complete 40-route smoke.


## Run 218 — source route map and mobile screenshot (2026-12-15T21:39:00+07:00)

- Source route ownership: `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e` owns SPA fallback, legal routes, manifest, favicon redirect and API dispatch. `src/ui.js` blob `f11188470a6e39df566a3844792b4538eee3dbe4` maps Admin/Owner login paths and public auth query states.
- Browser Rendering smoke: `/` HTTP 200 (title `Biner | BINER`); `/privacy` HTTP 200 (title `Kebijakan Privasi | BINER`); `/terms` request HTTP 429, so its status is BELUM DIKETAHUI.
- Captured `docs/gate0/evidence/screenshots/public-home-390x844-20261215-2139wib.jpg`, 6,201 bytes, SHA-256 `61c7e7a0f87134d7031bc7d4f4363dbc069461555c9ae09cf0d5c8c45e021379`, viewport 390x844, deviceScaleFactor 1, mobile/touch, full page, JPEG quality 55. Screenshot commit `7b9f2a428765fae55bbbd8baf3a38b1b303100ea`.
- The current root meta description still says `BINER digital asset wallet and trading platform`. Record as a public-content contract risk; public pages remain frozen.
- Visual comparison method is fixed-viewport pixel-diff + side-by-side overlay; no diff executed yet. This remains a partial public baseline: auth, Admin/Owner, legal aliases, manifest and favicon require smoke evidence.
- Full evidence: `docs/gate0/evidence/run218-public-baseline-20261215-2139wib.md`.


### Run 218 follow-up 4 — legal page smoke and matched mobile screenshots (2026-12-15T21:42:00+07:00)

- Browser Rendering confirms `/` HTTP 200 (title `Biner | BINER`), `/privacy` HTTP 200 (title `Kebijakan Privasi | BINER`), and `/terms` HTTP 200 (title `Syarat dan Ketentuan | BINER`).
- Three full-page mobile screenshots now share viewport 390x844, deviceScaleFactor 1, mobile/touch enabled, JPEG quality 55:
  - Home: `docs/gate0/evidence/screenshots/public-home-390x844-20261215-2139wib.jpg`, 6,201 bytes, SHA-256 `61c7e7a0f87134d7031bc7d4f4363dbc069461555c9ae09cf0d5c8c45e021379`, commit `7b9f2a428765fae55bbbd8baf3a38b1b303100ea`.
  - Terms: `docs/gate0/evidence/screenshots/public-terms-390x844-20261215-2141wib.jpg`, 17,999 bytes, SHA-256 `bc06e69ab92ab3201e0f4544a095247135a58346a4b4975411d2e210589bde21`, commit `0c748eed0e214bafb052c03ad633b47fd28ea938`.
  - Privacy: `docs/gate0/evidence/screenshots/public-privacy-390x844-20261215-2142wib.jpg`, 17,999 bytes, SHA-256 `3666ae01f8ead03defb2272b180ada0db84416df155987187c9a2a9ebb443b4b`, commit `d459fcdad691b5d7614d7ef52aa88981169c7a91`.
- Remaining smoke unknowns: `/index.html`, `/?auth=login`, `/?auth=register`, `/admin`, `/admin/login`, `/owner`, `/owner/login`, `/privacy-policy`, `/terms-of-service`, `/manifest.webmanifest`, and `/favicon.svg` redirect. No visual diff has been run yet.
- Public source and content were not changed. Root meta description still advertises a digital-asset wallet/trading platform and remains a documented public-content contract risk.


### Run 218 follow-up 5 — authentication route smoke (2026-12-15T21:43:00+07:00)

- Browser Rendering confirms `/?auth=login` HTTP 200 and `/admin/login` HTTP 200. `/owner/login` request received HTTP 429, so its status remains BELUM DIKETAHUI.
- Captured public login state at 390x844, deviceScaleFactor 1, mobile/touch, full-page JPEG quality 55: `docs/gate0/evidence/screenshots/public-login-390x844-20261215-2143wib.jpg`, 6,203 bytes, SHA-256 `6a8f28eda41f9718f5e8a804f648b3aa9488f21096f57d3066d748036999023b`, commit `911cf3d5498a976d1545a916de3a59be9cbc53e2`.
- Matched 390x844 screenshots now exist for Home, Privacy, Terms and Login; their individual hashes and commits are recorded above and in the screenshots folder.
- Remaining smoke unknowns: `/?auth=register`, `/owner/login`, `/owner`, `/admin`, `/index.html`, legal aliases, manifest and favicon redirect. No visual diff has been run.
- Public/auth source and content remain unchanged.


### Run 218 follow-up 6 — registration route baseline (2026-12-15T21:45:00+07:00)

- Browser Rendering confirms `/?auth=register` HTTP 200, title `Biner | BINER`.
- Registration screenshot: `docs/gate0/evidence/screenshots/public-register-390x844-20261215-2145wib.jpg`, 6,173 bytes, SHA-256 `66f0c33612c633ae5dce776ca2096ac7c708f6e55d333cd2b29b498f169f41ad`, viewport 390x844, deviceScaleFactor 1, mobile/touch, full-page JPEG quality 55; commit `3b0750675b50da9ec8562ae9f982128728a9fdf3`.
- Public/auth route smoke now HTTP 200 for `/`, `/privacy`, `/terms`, `/?auth=login`, `/?auth=register`, and `/admin/login`. `/owner/login` remains unverified after HTTP 429.


### Run 218 follow-up 8 — Owner login route and screenshot (2026-12-15T21:47:00+07:00)

- Browser Rendering confirms `/owner/login` HTTP 200, title `Biner | BINER`.
- Owner login screenshot: `docs/gate0/evidence/screenshots/public-owner-login-390x844-20261215-2147wib.jpg`, 6,201 bytes, SHA-256 `2c5a964e31ee199e874306c780c048552b4f852f5154e16d4f8e2ca88d644d85`, viewport 390x844, deviceScaleFactor 1, mobile/touch, full-page JPEG quality 55; commit `4baf36665229c69a50c79ae0e2a8861e7b3d9214`.
- Confirmed HTTP 200 routes now include `/`, `/privacy`, `/terms`, `/?auth=login`, `/?auth=register`, `/admin/login`, `/owner/login`. Matched mobile screenshots exist for Home, Privacy, Terms, Login, Register and Owner Login.
- Remaining: `/admin`, `/owner`, `/index.html`, legal aliases, manifest, favicon redirect, full public asset route inventory and pixel-diff. No source/public/auth changes.


## Run 219 — public route smoke continuation (2026-12-15T21:55:31+07:00)

- Fresh origin HTTP 200: `/admin` (Admin Login | Biner), `/owner` (Owner Login | Biner), `/index.html` (Biner | BINER), `/privacy-policy` (Kebijakan Privasi | BINER).
- Existing Run 218 matched 390×844 screenshots remain the latest set for Home, Privacy, Terms, Login, Register and Owner Login; their hashes are recorded above.
- `/terms-of-service` received Browser Rendering 429, so origin status remains BELUM DIKETAHUI. `/manifest.webmanifest` and `/favicon.svg` not revalidated in this run. The Browser Rendering 429 is tool rate limiting, not an origin result.
- No new screenshot or pixel diff was produced. Current route baseline remains PARTIAL.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


### Run 219 public manifest/favicon follow-up (2026-12-15T21:55:31+07:00)

- Fresh Browser Rendering origin status: `/manifest.webmanifest` HTTP 200, content type `application/manifest+json`.
- `/favicon.svg` request received Browser Rendering HTTP 429; origin status remains BELUM DIKETAHUI. Run 215's previous 301 → favicon asset 200 remains the last valid status evidence.
- This closes the manifest route but not the favicon/asset refresh or same-viewport historical pixel-diff. No source or public content changed.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


### Run 219 favicon redirect closeout (2026-12-15T21:55:31+07:00)

- Fresh Browser Rendering confirms `/favicon.svg` returns HTTP 301 to `/brand/biner-favicon.webp`; final asset returns HTTP 200 with content type `image/webp`, title `biner-favicon.webp (96×96)`.
- Together with the manifest HTTP 200 result, both manifest and favicon route checks are now closed for this run. Full 22-asset revalidation and same-viewport historical pixel-diff remain incomplete.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


### Run 219 legal alias follow-up (2026-12-15T21:55:31+07:00)

- Fresh Browser Rendering confirms `/terms-of-service` HTTP 200, title `Syarat dan Ketentuan | BINER`.
- `/sitemap.xml` recheck was rate-limited by Browser Rendering (HTTP 429); origin status remains BELUM DIKETAHUI. Run 215's prior 404 remains historical, not revalidated.
- Public baseline remains PARTIAL pending sitemap/remaining route checks, full asset refresh, and historical same-viewport pixel-diff.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


### Run 219 public baseline consolidated status (2026-12-15T21:55:31+07:00)

- Current verified HTTP 200 HTML routes: `/`, `/privacy`, `/terms`, `/?auth=login`, `/?auth=register`, `/admin/login`, `/owner/login`, `/admin`, `/owner`, `/index.html`, `/privacy-policy`, `/terms-of-service` (12 routes).
- Current verified asset routes: `/manifest.webmanifest` HTTP 200 (`application/manifest+json`); `/favicon.svg` HTTP 301 to `/brand/biner-favicon.webp`, final HTTP 200 (`image/webp`).
- `/sitemap.xml` request was rate-limited (429), so current origin status is BELUM DIKETAHUI; the older Run 215 404 is historical only.
- Public route status improved, but overall baseline remains PARTIAL because the full 40-route/asset inventory has not been freshly repeated, current screenshot set has not undergone historical pixel-diff, and positive MOU flow remains unverified.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


### Run 219 robots/sitemap route recheck (2026-12-15T21:55:31+07:00)

- `/robots.txt` freshly returns HTTP 200, `text/plain; charset=utf-8`; body begins with the site's content-signal policy.
- `/sitemap.xml` freshly returns HTTP 404, `application/json; charset=utf-8`. This confirms the previous Run 215 404; no sitemap endpoint is currently served at that path.
- Manifest HTTP 200 and favicon redirect 301 → final asset 200 were verified earlier in Run 219. Browser Rendering rate limits remain intermittent.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


# Run 219 final reconciliation (2026-12-15T22:07:31+07:00)

This section supersedes earlier in-run pending/429 statuses above.

- PR #102 current head `e5d20905b4afb343ba25251f740536b5328be3a2`; Actions #1320 `49572372514` SUCCESS: 30 local migrations PASS, source pack PASS, `npm run check` PASS, `npm test` 364/364, 0 failed/skipped; production deploy SKIPPED. PR OPEN/unmerged; review submissions 0.
- Public route status now verified: 12 HTML routes HTTP 200; `/robots.txt` 200; `/manifest.webmanifest` 200; `/favicon.svg` 301 → `/brand/biner-favicon.webp` 200; `/sitemap.xml` 404. Public baseline remains PARTIAL for complete 40-route/asset revalidation and historical same-viewport pixel-diff/MOU acceptance.
- Live API: `/api/health` 200, KOIN_PREVIEW, realExecution=false, adminWinrate NOT_CONFIGURED; `/api/config` 200, rounds disabled, topUp disabled, stake 100–100,000 and total multiplier 1.85–1.95 (both differ from ZIP); `/api/market` 200, Kraken PAXG/BTC/ETH/BNB/SOL/XRP/USDT, exact XAU/USD/EUR/USD and 30m absent.
- Production D1 remains 28 migrations through 0028; Owner/guard 0/0; Koin accounts/ledger/policy versions/audit/batches/rounds 0; legacy wallets 18; SELECT-only `rows_written=0`, `changed_db=false`. Time Travel bookmark exists; local restore workflow undispatched.
- Production Worker remains v89 at 100% traffic; no production deployment, public source change, D1 mutation, provisioning or secrets change.
- Owner bootstrap bypass fix is candidate-only on PR #102 and CI-passed; independent human security review and merge/release are outstanding.

**Final Gate 0 decision: NO-GO.** Critical database/outcome/market/Owner/review/restore and public-baseline items remain unresolved. Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md` and the Run 219 Owner/market/recovery evidence files.

## Run 220 — public baseline recheck (2026-12-15T22:28:56+07:00)

- The last recorded successful Run 219 matrix remains: 12 HTML routes HTTP 200; `/robots.txt` 200; `/manifest.webmanifest` 200; `/favicon.svg` 301 → `/brand/biner-favicon.webp` 200; `/sitemap.xml` 404.
- Existing matched 390×844 screenshots cover Home, Privacy, Terms, Login, Register and Owner Login. Historical approved-reference pixel-diff and positive MOU flow remain incomplete.
- This run attempted direct web retrieval of `biner.my.id`, `/api/health`, `/api/config`, and `/api/market`; the retrieval tool returned “not accessible” errors. These are tool-level failures, not HTTP statuses or evidence of a production outage. No new screenshot or live route result is claimed.
- Public source/pages remain unchanged. Baseline remains PARTIAL / NO-GO.
- Evidence: `docs/gate0/evidence/run220-live-identity-d1-owner-review-20261215-2228wib.md`.


## Run 222 — baseline provenance and pixel-diff reconciliation (2026-12-16T00:34:32.110+07:00)

This section supersedes earlier Run 220/221 notes stating that historical pixel diff was not run.

- Designated production reference: `qa/gate0-local-d1-migration-check`, commit `81f0b2817b06e65c951cbd7496e6364c9459ef5f`, `baseline/public/README.md`. It identifies real production captures from 11 December 2026.
- Current comparison metadata: `evidence/public/run215-20261215/metadata.json`, blob SHA `8ff9854666f2f70d54ade97b6f809c4fdbdf70e4`; captured `2026-12-15T12:39:24.166Z`, Worker v89/100%, DPR 1, HeadlessChrome 159.0.8154.59, full-page JPEG quality 60.
- Six numeric comparisons exist: Home 360 (MAE 0.003038, changed 0.950%, PSNR 30.02 dB); Home 390 (0.003028, 0.949%, 29.97 dB); Home 430 (0.003038, 0.913%, 29.79 dB); Home desktop 1440 (0.002086, 0.602%, 31.33 dB); Privacy 390 (0, 0%, exact); Terms 390 (0, 0%, exact). Dimensions match.
- The same evidence contains 40 route checks: 38 HTTP 200, `/sitemap.xml` HTTP 404, invalid MOU UUID HTTP 410; all 22 source-defined static assets returned HTTP 200.
- Route smoke and six screenshot-diff subchecks are evidenced. Overall public baseline remains PARTIAL because the historical README does not record browser build/DPR, Admin/Owner login numeric diffs are absent, and positive MOU bearer-signing remains BELUM DIKETAHUI.
- New Browser Rendering capture was rate-limited (HTTP 429); no new screenshot or origin failure is claimed.
- Evidence: `docs/gate0/evidence/run222-public-baseline-and-contract-reconciliation-20261216-0034wib.md`.


## Run 224 — public retrieval attempt (2026-12-16T02:24:53.222+07:00)

- Direct web retrieval attempted for `/`, `/api/health`, `/api/config`, and `/api/market`; the retrieval service returned tool-level “not accessible” errors. These are not HTTP status codes and do not prove an origin outage.
- No new route status, screenshot, hash or visual comparison is claimed. The Run 222 40-route/22-asset and six screenshot-diff evidence remains the latest verified capture.
- Public baseline remains PARTIAL because complete browser/DPR provenance and positive MOU flow are not proven. Public pages were not modified.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.


## Run 226 — current public route smoke (2026-12-16T04:30:00+07:00)

- Cloudflare Browser Rendering returned origin HTTP 200 for `/` and `/owner/login`.
- Follow-on rendering requests for `/privacy`, `/terms`, login/register, `/admin/login`, assets and sitemap were rate-limited by Browser Rendering with HTTP 429 / Retry-After 10 seconds. These are renderer limits, not origin status; no origin failure is inferred.
- Screenshot retry was also rate-limited; no new screenshot/hash is claimed for this run. The latest full baseline remains Run 222: 40 route checks (38×200, sitemap 404, invalid MOU UUID 410), 22 assets HTTP 200, and six same-dimension comparisons (Home 360/390/430/1440; Privacy/Terms 390).
- Baseline remains PARTIAL: positive MOU bearer-signing and Admin/Owner visual diffs remain BELUM DIKETAHUI.
- Public source/pages unchanged. Evidence: [Run 226](../gate0/evidence/run226-owner-api-d1-public-20261216-0430wib.md).


### Run 226 follow-up — same-viewport screenshot hashes

- Fresh Home `/` screenshot: `evidence/public/run226-home-390x844.jpg.base64`; 390×844, DPR 1, mobile/touch, full-page JPEG quality 60; decoded 6,356 bytes; SHA-256 `a428573aee67d115fd683da6910158fa32c9a1909cc4e318f09a9cb595823456`.
- Fresh Privacy `/privacy` screenshot: `evidence/public/run226-privacy-390x844.jpg.base64`; same settings; decoded 250,221 bytes; SHA-256 `58378dec7ab603aafcae8493cb3caaae8fe6cc0874f23118b69cf7f2e098cc70`.
- Terms screenshot attempt returned Browser Rendering 422 (`Page.captureScreenshot: Cannot take screenshot with 0 width`); subsequent content request was renderer HTTP 429. No origin status is inferred; prior Run 222 Terms screenshot remains the latest successful capture.
- New screenshots are stored as base64 text; no pixel diff has been run against Run 222. Baseline remains PARTIAL.
- Evidence: [Run 226](evidence/run226-owner-api-d1-public-20261216-0430wib.md).


### Run 226 — MOU route retirement confirmed from active source

- Current main `src/index.js` lines 432–436 classifies `GET /api/mous`, `POST /api/mous/:id/sign`, Admin MOU list/acknowledge routes, and `POST /api/public/mous/:id/sign` as legacy-disabled.
- `routeApi` lines 450–453 returns HTTP 410 `LEGACY_FEATURE_DISABLED` before auth/handler dispatch; public `/mou/:uuid` page is also HTTP 410 at lines 763–764.
- Therefore a positive MOU bearer-signing flow is retired in current source, not an unverified active flow. The prior Run 222 invalid MOU UUID 410 is expected behavior. No MOU endpoint or public page was changed in this run.
- Evidence: current main blob `src/index.js` SHA `10ba2752bc426e1678fba64361c849df13e9471e`; [Run 226](evidence/run226-owner-api-d1-public-20261216-0430wib.md).


### Run 226 final — rendered screenshot evidence

New captures are stored as base64 text in `evidence/public/`; decode with `base64 -d file.jpg.base64 > file.jpg`. All use 390×844, DPR 1, mobile/touch, full-page JPEG quality 60.

| Route | Evidence file | SHA-256 | Capture wait |
|---|---|---|---|
| `/` | `run226-home-rendered-390x844.jpg.base64` | `18e6620bae0f16fb913447c7cc08baf5d0d0b1821ffe9b3936dfee7577ace650` | `.nx-public-landing` visible + networkidle2 |
| `/privacy` | `run226-privacy-390x844.jpg.base64` | `58378dec7ab603aafcae8493cb3caaae8fe6cc0874f23118b69cf7f2e098cc70` | server-rendered page |
| `/terms` | `run226-terms-rendered-390x844.jpg.base64` | `6c66db46d896c3d2d2cce75c4a2a9e5e5f4859a262dff47f9594ffb8161de295` | visible h1 + networkidle2 |
| `/admin/login` | `run226-admin-login-rendered-390x844.jpg.base64` | `f9c37f5f8e111eeaf2a61873df6c46b6025f80a5f65c405058f863fbe982cc4f` | `.auth-control` visible + networkidle2 |
| `/owner/login` | `run226-owner-login-rendered-390x844.jpg.base64` | `f914f016da12fad8f69e702cdd6983ca9a43dc404bf5705e1f5a9f7e910e82aa` | `.auth-control` visible + networkidle2 |

Fast captures of Home/Admin/Owner before client rendering completed are superseded and not used as baseline. New images have not yet undergone pixel-diff comparison; Run 222 remains the numeric comparison reference. Public baseline is still PARTIAL pending route-wide same-run status and visual-diff reconciliation.


### Run 226 — Admin login route status

- Cloudflare Browser Rendering content returned HTTP 200 for `/admin/login`, title `Admin Login | Biner`, final URL unchanged; the rendered screenshot waited for visible `.auth-control`.
- `/owner/login` and `/` also returned HTTP 200 in the earlier same-run content probe; the Owner login rendered screenshot is stored separately.
- Privacy/Terms screenshot captures completed; one follow-on Privacy content request was renderer-rate-limited (429), not an origin failure.

## Run 228 — fresh public baseline refresh on active Worker v89 (2026-12-16)

- Current Browser Rendering crawl results: `/` HTTP 200 (title `Biner | BINER`); `/privacy` HTTP 200 (title `Kebijakan Privasi | BINER`); `/terms` HTTP 200 (title `Syarat dan Ketentuan | BINER`); deliberately invalid `/mou/00000000-0000-4000-8000-000000000000` HTTP 410 (expected retired route). Robots origin reported available, HTTP 200.
- Screenshot captures are stored under `docs/gate0/evidence/public/` as base64 text with adjacent JSON metadata. Home viewport capture: 390×844, DPR 1, mobile/touch, JPEG quality 60, captured `2026-12-16T05:28:20.439+07:00`, decoded JPEG 18,044 bytes, SHA-256 `c88163571697bd1832c5b405b878f54c7561af0f974a23eff305a3985f67bb83`. Full-page supplement: image 390×1675, captured `2026-12-16T05:27:01.916+07:00`, SHA-256 `e21b4a62ad3062c3ea65db5c1857e85e21de04b2800c63748ed459b5cfecefc3`.
- Capture used the active Worker v89 / deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic, viewport 390×844, DPR 1, mobile/touch emulation, `networkidle2`, and visible `.nx-public-landing`. The user-agent string was supplied to Browser Rendering; actual browser engine build remains BELUM DIKETAHUI.
- The viewport capture matches the historical 390×844 image dimensions, but no numeric pixel diff has been run. The full-page supplement is not directly comparable because its document height is 1675px. Browser Rendering content calls briefly returned HTTP 429; later crawl jobs completed with the origin statuses above. A renderer 429 is not an origin status.
- Current source `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e` maps legal pages to static rendering and returns HTTP 410 for legacy MOU APIs/page. The public routes and auth pages were not changed.
- Historical Run 222 still supplies the broader 40-route / 22-asset baseline (38×200, sitemap 404, invalid MOU 410; 22 assets 200). This run freshly rechecked only the four routes above plus robots. **Public baseline remains PARTIAL** pending a same-run full route/asset smoke and numeric pixel-diff reconciliation, including Admin/Owner login captures.
- Evidence: `docs/gate0/evidence/run228-public-v89-d1-refresh-20261216-0527wib.md`; screenshot metadata JSON files adjacent to each capture.

### Run 229 — full 40-route live smoke and screenshot correction (2026-12-16)

- Browser Run / Puppeteer actual engine `Chrome/159.0.8154.59`; viewport 390×844 CSS px, DPR 1, mobile/touch. The same 40-route manifest as Run 215 was rechecked in one browser session.
- Status counts: **38×HTTP 200, 1×HTTP 404 (`/sitemap.xml`), 1×HTTP 410 (retired invalid MOU)**. All 22 WebP/SVG static asset routes, including the favicon redirect, returned HTTP 200.
- Current Home viewport screenshot: `evidence/public/run229-home-v89-chrome159-390x844-202612160533wib.jpg.base64`; decoded bytes 13,053; SHA-256 `cfb59316b58f9fa59bb117a1633f83a1cff423747431990b820763c9cb6fa416`; image 390×844, JPEG quality 60.
- The designated baseline `baseline/public/home-390.jpeg` is a full-page 390×1675 image. The current screenshot is viewport 390×844, so no pixel-diff metrics are claimed. Historical baseline browser build remains BELUM DIKETAHUI.
- Correction: Run 228 Quick Actions screenshot files and metadata were removed because their decoded-byte hashes could not be independently verified from the truncated text retrieval. Use the Run 229 screenshot metadata/evidence instead.
- Public route/asset smoke is now refreshed for all 40 paths, but public baseline remains PARTIAL pending same-dimension full-page visual diff, Home 360/430/desktop, legal-page, and Admin/Owner comparisons.
- Evidence: `evidence/run229-public-40-route-visual-diff-202612160533wib.md`.


## Run 235 — fresh public Home viewport capture (2026-12-16)

- Cloudflare Browser Rendering successfully captured `/` at 390×844 CSS px, DPR 1, mobile/touch, Chrome 159 user agent, `networkidle2`, waiting for visible `.nx-public-landing`.
- JPEG quality 60, viewport-only capture: `evidence/public/run235-home-390x844-20261216-1042wib.jpg.base64`; decoded bytes 41058; SHA-256 `0336e82fecd60ea7d3bb1c52ee91ee6cf62ec5b03e408c13251b260e78078214`.
- Adjacent JSON metadata records the viewport and hash. Baseline reference is Run 229 SHA-256 `cfb59316b58f9fa59bb117a1633f83a1cff423747431990b820763c9cb6fa416`.
- Pixel-diff comparison has not yet been run; public baseline remains PARTIAL. No public route or page was modified.


## Run 238 — verified full-page public Home comparison (2026-12-16T13:41:12+07:00)

- Historical reference located on `qa/gate0-local-d1-migration-check`: `baseline/public/home-390.jpeg`. Its README identifies it as a real production capture from 11 December 2026 and instructs that it remain the visual reference.
- Reference: 390×844 CSS viewport, full-page 390×1675, JPEG quality 60, 88,612 bytes; Git blob `9fe28addc6b615b345f66fbd78b85b8334cfbb10`; SHA-256 `5517c6757bcfd3b967cf3ac02ef580ff6d0aadb5198252dba5d8420506c704b7`.
- Current capture: `evidence/public/run238-home-v89-390x844-fullpage-20261216-1342wib.jpeg.base64` with adjacent JSON metadata; same 390×844 viewport and 390×1675 full-page dimensions, JPEG quality 60, 88,763 bytes; Git blob `aa34c07d32a051dbd64467cbaa7881c514489029`; SHA-256 `18e6620bae0f16fb913447c7cc08baf5d0d0b1821ffe9b3936dfee7577ace650`. The complete base64 file was re-read at 118,352 characters and contains no truncation marker.
- Actual browser build is **BELUM DIKETAHUI**. The screenshot action used a Chrome 159 user-agent override; that string is not proof of the underlying Browser Rendering engine version. The historical baseline engine build is also **BELUM DIKETAHUI**.
- Pixel method: decode both JPEGs at identical dimensions; mark a pixel changed when any RGB channel differs by more than 24; calculate changed-pixel ratio, normalized RGB MAE and PSNR; inspect the changed-pixel bounding box; then mask only the moving awards ticker text band.
- Raw result: 6,001 changed pixels / 653,250 (0.9186%), normalized RGB MAE 0.002936, PSNR 30.029 dB. All thresholded differences are within x=8..384, y=368..407.
- Dynamic mask: x=0..389, y=366..409 (exclusive bounds x=390, y=410), awards ticker text only. After masking: 0 changed pixels, 0.0000% changed-pixel ratio, normalized RGB MAE 0.000029, PSNR 61.664 dB. No other page region was masked.
- **Root Home 390×844 static visual parity: PASS** after the documented ticker mask. Overall public baseline remains PARTIAL for other viewport sizes, legal pages, same-run full route/asset smoke and authenticated Admin/Owner captures.
- The screenshot endpoint does not expose origin HTTP status. Latest full route smoke remains Run 229 (38×200, 1×404 `/sitemap.xml`, 1×410 retired invalid MOU; 22 static assets 200).
- Correction: Run 229 and Run 235 screenshot base64 artifacts contain `---TRUNCATED---` markers in their raw GitHub content and cannot be independently decoded/rehashed. Their old metadata hashes are not accepted as screenshot proof; use the complete Run 238 artifact.
- Evidence: [Run 238 public pixel diff and Koin trigger report](evidence/run238-public-pixel-diff-production-koin-trigger-20261216-1341wib.md).



## Run 242 - Public probe result and limitation (2026-12-16T17:27:20+07:00)

- Web search for site:biner.my.id returned no results.
- Web open of https://biner.my.id returned an internal tool error and did not expose an HTTP response status, redirect chain or screenshot.
- This result is a limitation of the current probe path; it is not evidence that biner.my.id is unavailable to users.
- Public route inventory, direct HTTP status/smoke results, source ownership, same-viewport screenshots and screenshot SHA-256 evidence remain BELUM DIKETAHUI. Gate 0 public baseline is still incomplete.
- No public page or route was changed. Evidence: [Run 242](evidence/run242-owner-bootstrap-pr102-readiness-20261216-1727wib.md).


## Run 243 — external public lookup limitation (2026-12-16T18:22:10+07:00)

- Web search for `biner.my.id` did not return a result for the project domain.
- Direct open of `https://biner.my.id` was inaccessible through the web tool and returned no HTTP status, response body, or screenshot.
- This result is **not** evidence that the site is offline. The public HTTP status and same-viewport screenshot baseline remain **BELUM DIKETAHUI / PARTIAL** and require an HTTP/browser probe with captured status and screenshot hash.
- No public route was changed or tested through a browser in this run.

## Run 248 — public baseline recheck (2026-12-16T22:36:10+07:00)

- Direct web opens were attempted for the root page, /api/health, /api/config, /api/market, /privacy, /terms, /robots.txt and /sitemap.xml. The web environment returned URL-inaccessible errors for all; site search also returned no indexed result.
- No new HTTP status, browser screenshot, viewport, SHA-256 screenshot evidence, or pixel-diff result is claimed.
- Existing prior route/screenshot evidence remains the last verified public baseline. Fresh same-viewport browser capture and complete route revalidation remain PARTIAL / BELUM DIKETAHUI.
- No public page, route, shared component, or production Worker was changed.

## Run 249 — public screenshot probe (2026-12-16T23:25:40+07:00)

- A Cloudflare Browser Rendering screenshot request was attempted for `https://biner.my.id/` at 390×844 CSS px, DPR 1, mobile, JPEG quality 60.
- The first request returned screenshot data, but the response wrapper was not extracted correctly and no artifact was saved. The immediate follow-up was rate-limited with HTTP 429 and Retry-After 10 seconds.
- No new screenshot path or SHA-256 is claimed. The complete Run 238 v89 screenshot remains the latest persisted public screenshot artifact.
- At screenshot-capture time the screenshot endpoint did not expose the navigation response status. A subsequent Browser Run Playwright smoke in this same Run 249 verified the root route HTTP 200 and 19 additional routes/resources; see the route-smoke section below.
- No public page, route, auth page, shared component, or production Worker was changed.

### Run 249 screenshot correction — verified artifact saved

- A subsequent uncapped Browser Rendering capture succeeded and replaced the truncated first artifact.
- URL: `https://biner.my.id/`; viewport 390×844 CSS px, DPR 1, mobile/touch, JPEG quality 60, viewport-only capture.
- Raw JPEG length: 42,283 bytes; JPEG SOI/EOI signatures verified.
- Raw JPEG SHA-256: `652a45570a5b4c2c1adb026d2bced5777ea55a09cdbe41a7d98a4027882a1c74`.
- Base64 evidence artifact SHA-256: `fd61b53b1fd76c87ba1e0d5c3fca9ea543a700f2fac4cfbecd7164ff81db2418`.
- Artifact: `docs/gate0/evidence/public/run249-home-v89-390x844-20261216.jpeg.base64`; metadata: matching `.json`.
- Screenshot is persisted on `audit/gate0-v11`; origin HTTP status remains BELUM DIKETAHUI because the screenshot endpoint does not expose the navigation response status. Route-by-route smoke remains PARTIAL.
- The prior invalid/truncated artifact was replaced; the metadata now records only the verified capture.

### Run 249 visual observation — frozen public homepage

- The verified 390×844 screenshot shows the existing public homepage hero text about a digital-asset ecosystem, multi-asset wallet, market information, and Long/Short trading. The lower section advertises flexible digital-asset trading and shows PAXG/BTC/ETH/USDT market cards.
- This is the current frozen public homepage baseline, not the BINER Member experience. No public copy, component, route, or auth page was changed.
- This legacy public messaging must remain isolated from the non-cash BINER Member UI; the frontend ownership map must verify no public/auth/shared component is reused for the new Member game.
- Screenshot artifact and hashes are recorded in the Run 249 metadata file above. A separate Browser Run Playwright smoke below confirms root HTTP 200 and the current 20-route subset.

### Run 249 current public route smoke — Browser Run Playwright (2026-12-16T23:25:40+07:00)

- A single Browser Run Playwright session performed GET-only navigation across 20 public routes/resources.
- Result: **18×HTTP 200, 1×HTTP 404, 1×HTTP 410**.
- HTTP 200: `/`, `/index.html`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/?auth=login`, `/?auth=register`, `/admin/login`, `/owner/login`, `/admin`, `/owner`, `/manifest.webmanifest`, `/favicon.svg` (final destination), `/robots.txt`, `/api/health`, `/api/config`, `/api/market`.
- HTTP 404: `/sitemap.xml` (`application/json`).
- HTTP 410: deliberately invalid `/mou/00000000-0000-4000-8000-000000000000` (retired MOU route).
- `/favicon.svg` resolved to `/brand/biner-favicon.webp` with final 200; prior Run 219/229 evidence records the source redirect as 301.
- Evidence JSON: `docs/gate0/evidence/public/run249-public-route-smoke-20261216.json`.
- This is a 20-route subset. The last full 40-route/22-asset run remains Run 229 (38×200, sitemap 404, invalid MOU 410; all 22 assets 200). Run 238 provides numeric Home/Privacy/Terms pixel-diff evidence. Run 249 adds a verified 390×844 Home screenshot but no new numeric diff against the historical full-page reference.
- Public baseline remains PARTIAL pending a current full 40-route/22-asset refresh and Admin/Owner visual comparison. Root, legal, auth, and API status are no longer BELUM DIKETAHUI; the remaining gaps are specific above.
- Public/auth routes and source remain unchanged.


## Run 251 — fresh Cloudflare Browser Rendering probe (2026-12-17T01:38:14+07:00)

- Root `https://biner.my.id/` returned origin HTTP 200 from Browser Rendering `/links`; same-origin anchors were `/`, `/?auth=register`, `/?auth=login`, `/privacy`, `/terms`.
- Browser Rendering crawl completed with root HTTP 200; `robots.txt` state available, HTTP 200.
- Follow-up `/content` and `/screenshot` requests returned HTTP 429 rate limit. No new screenshot, screenshot hash, legal-route status, or full route/asset refresh is claimed.
- Last persisted complete route evidence remains Run 229 (40 routes: 38×200, sitemap 404, retired invalid MOU 410; 22/22 static assets 200). Run 249 is the latest 20-route subset (18×200, sitemap 404, retired invalid MOU 410). These are prior-run baselines, not Run 251 refreshes.
- Root link probe is fresh; overall public baseline remains PARTIAL. No public/auth source or route changed.
- Evidence: [run251-current-worker-d1-public-probe-20261217-0138wib.md](evidence/run251-current-worker-d1-public-probe-20261217-0138wib.md).


## Run 252 — fresh 42-URL route and asset smoke (2026-12-17T02:27:38+07:00)

- Active Worker `biner` v89 / 100% traffic; domain `https://biner.my.id`.
- Cloudflare Browser Rendering Playwright, one page, GET-only navigation, no cookies/auth, `waitUntil=commit`.
- **42 URLs:** 20 public page/API routes and 22 static assets. Results: **40×HTTP 200, 1×HTTP 404, 1×HTTP 410**.
- Public page/API result: 18×200; `/sitemap.xml` 404; deliberately invalid retired MOU UUID 410. No unexpected 4xx/5xx.
- Static assets: 22/22 HTTP 200 (brand 5, coins 7, hero 8, run-block 2). Favicon alias final response 200 at `/brand/biner-favicon.webp`; intermediate redirect status was not separately captured in this Playwright navigation result.
- Full path/status/final URL/content-type evidence: `evidence/public/run252-public-route-asset-smoke-20261217.json`.
- A new 390×844 screenshot attempt was rate-limited (HTTP 429, error 2001, Retry-After 16,292s); no new screenshot hash or pixel diff is claimed. Latest persisted root capture remains Run 249 SHA-256 `652a45570a5b4c2c1adb026d2bced5777ea55a09cdbe41a7d98a4027882a1c74`; Run 238 remains the latest numeric full-page comparison.
- Browser engine build for this route smoke remains BELUM DIKETAHUI. Admin/Owner visual comparison remains outstanding.
- **Status:** current route/asset smoke PASS; overall public baseline PARTIAL until screenshot and authenticated Admin/Owner visual comparisons are evidenced.
- No public/auth page, route or source changed.

Evidence: `evidence/run252-public-route-asset-restore-acceptance-20261217-0227wib.md`.


## Run 258 — public baseline recheck (2026-12-17T04:42:04+07:00)

- Current source baseline: main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`, Worker `biner` v89 / deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic, domain `https://biner.my.id`.
- Re-read current-main `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`; page route/source ownership and public GET APIs are recorded in [Run 258](evidence/run258-public-baseline-recheck-20261217-044204wib.md).
- Existing Run 252 42-URL smoke remains the latest full route/asset run: 40×200, sitemap 404, retired invalid MOU 410; 22/22 static assets 200. Run 249 remains the latest persisted 390×844 root screenshot SHA-256 `652a45570a5b4c2c1adb026d2bced5777ea55a09cdbe41a7d98a4027882a1c74`; Run 238 remains the latest numeric same-dimension Home comparison.
- Fresh web opens for root/privacy/terms/manifest/favicon/Admin login/Owner login/invalid MOU were all inaccessible through the web tool. Site search returned no results. Container curl failed DNS resolution before HTTP. These are inspection-environment limitations, not origin health evidence.
- Browser Rendering screenshot retry window from Run 252 (Retry-After 16,292s) had not elapsed; no new screenshot request or fabricated hash was made.
- Public baseline remains PARTIAL. No public/auth route or source changed. Evidence: [Run 258](evidence/run258-public-baseline-recheck-20261217-044204wib.md).


## Run 265 - fresh v89 public route, asset and screenshot baseline (2026-12-17T08:36:57+07:00)

- Active Worker: `biner` v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Fresh Browser Rendering Playwright GET-only smoke: 42 URLs, **40 HTTP 200, one expected 404 (`/sitemap.xml`), one expected 410 (deliberately invalid retired MOU UUID)**. All 22 static assets returned HTTP 200. No unexpected 4xx/5xx.
- Browser engine user agent: HeadlessChrome 159.0.0.0. Exact path/status/content-type rows: `evidence/public/run265-public-route-asset-smoke-20261217-0835wib.json`.
- Fresh root screenshot: 390x844 CSS px, DPR 1, JPEG quality 60, 42,304 bytes; raw SHA-256 `dd630d8a9399f4cd00af3c679586e8e41f54674dc6b470d049297ce13aecc2cc`; HTTP 200; captured 2026-12-17T08:36:57.223+07:00. Artifact: `evidence/public/run265-home-v89-390x844-20261217.jpeg.base64`; metadata: matching `.json`.
- Source/deployment provenance: Worker v89 source map matches all 9 source modules at main-history commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; current main is later and has changed `src/ui.js` and `src/koin-engine.js`. Full hash evidence: `evidence/run265-public-baseline-and-worker-source-provenance-20261217-0837wib.md`.
- Visual comparison: fresh same-viewport screenshot is persisted; numeric pixel-diff/SSIM against the prior 390x844 screenshot was not run. Admin/Owner visual comparison remains open. Overall public baseline remains PARTIAL, not GO.
- No public/auth source, route, shared component, Worker or production data changed.

## Run 266 — production source parity recheck (2026-12-17T09:27:59+07:00)

- Active Worker remains version **89** (dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b), 100% traffic. Its current content/source-map endpoint returns nine source entries; this run re-read the deployed bundle.
- The deployed source-map snapshot remains the Run 265 baseline snapshot at commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f. Current main is f7a23ff8dc5549f6980c213ff5fb69225a1ca797; main's src/ui.js and src/koin-engine.js are not yet deployed.
- Public-facing publicLandingView and authView bodies were unchanged in the source comparison. src/public-shell.js, src/legal-pages.js, and static-asset modules remain in the deployed source snapshot. The shared render() function changed on main for Member routing; production has not received that change.
- Legacy IDR/sample markup remains in legacy non-Member view functions, but the userArea renderer maps Member home, profit, and profile to the Koin-specific views. The legacy financial API route gate returns HTTP 410 for deposit/withdrawal/exchange/payment/checkout paths. No production Member page was changed in this run.
- The last successful HTTP baseline remains Run 265: 40/42 checked URLs returned HTTP 200; sitemap returned 404 and an intentionally invalid MOU UUID returned 410. The current web page-open attempt could not retrieve biner.my.id; that is a tooling access failure, not a new site HTTP status. Run 265's 390×844 screenshot and SHA-256 remain the last verified visual baseline.
- No production deployment, public-page edit, or screenshot replacement occurred.

Evidence: [public shell](https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/public-shell.js), [UI render and Member routing](https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/ui.js#L5292-L5302), [legacy API 410 gate](https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/index.js#L408-L455), [Run 265 baseline evidence](https://github.com/aryaandrayugabali01-hue/bin/tree/audit/gate0-v11/docs/gate0/evidence/public).

## Run 267 — public baseline revalidation (2026-12-17T10:31:26+07:00)

- Latest complete public evidence remains Run 265: 42 URLs, 40 HTTP 200, expected sitemap 404 and invalid retired-MOU 410, 22/22 static assets 200. Latest root screenshot 390×844 DPR 1 has SHA-256 dd630d8a9399f4cd00af3c679586e8e41f54674dc6b470d049297ce13aecc2cc.
- This run's web open did not return an origin response; runtime curl failed DNS before HTTP. No new origin status or screenshot is claimed. These are inspection-environment limits, not proof of site failure.
- Pixel-diff/SSIM and Admin/Owner authenticated visual comparison remain open. Public baseline remains PARTIAL. No public/auth source or route changed.


## Run 271 — fresh 42-URL public route/asset baseline (2026-12-17T14:31:36+07:00)

- Root Browser Rendering navigation: HTTP 200, title `Biner | BINER`, final URL `https://biner.my.id/`.
- Fresh GET-only same-origin smoke: 42 URLs, 40x200, expected `/sitemap.xml` 404, deliberately invalid retired MOU UUID 410; 22/22 static assets 200. Public page/API subset 18x200 plus the two expected statuses.
- Evidence: `evidence/public/run271-public-route-asset-smoke-20261217.json`; same-viewport screenshot evidence below.
- 390x844 CSS px, DPR1, mobile/touch JPEG quality60; wait for visible h1 + 2.5s. Raw 42,341 bytes; SHA-256 `53bcc39cc527fcedd1d5011190c5846362a79916247ca7f85947d7901986b3c3`. Artifact: `evidence/public/run271-home-v89-390x844-ready-20261217.jpeg.base64` and matching JSON.
- Numeric pixel-diff/SSIM vs Run265 same viewport not run; Admin/Owner authenticated visual comparison and browser build remain BELUM DIKETAHUI. Public baseline remains PARTIAL.
- No public/auth source or production resource changed.


### Run 271 numeric same-viewport comparison — public Home parity PASS

- Compared Run265 and Run271 raw JPEGs at identical 390x844 CSS px, DPR 1, mobile/touch viewport; both JPEG quality 60. Raw SHA-256: Run265 `dd630d8a9399f4cd00af3c679586e8e41f54674dc6b470d049297ce13aecc2cc`; Run271 `53bcc39cc527fcedd1d5011190c5846362a79916247ca7f85947d7901986b3c3`.
- Method: decode to RGB; a pixel is changed when any channel differs by more than 24; calculate changed-pixel ratio, normalized RGB MAE and PSNR; inspect bounding box; mask only the moving awards-ticker text band x=0..389, y=366..409 (exclusive upper bounds x=390, y=410), matching the previously documented dynamic-region mask.
- Raw: 6,324 changed pixels / 329,160 (1.9213%); normalized RGB MAE 0.00675768; PSNR 25.837 dB; bounding box x=4..384, y=368..406.
- After ticker mask: 0 changed pixels outside the mask; 0.0000% changed-pixel ratio; normalized RGB MAE 0.00006089; PSNR 58.906 dB. All thresholded differences are inside the ticker mask. Static Home content parity PASS. SSIM was not calculated.
- This closes the public Home same-viewport visual comparison. The 42-URL route/asset smoke and representative public Home/Privacy/Terms screenshot evidence complete the public-page baseline scope. Authenticated Admin/Owner visual checks remain separate QA/auth evidence, not public-page baseline evidence.

## Run 279 — public retrieval retry (2026-12-17T22:25:51+07:00)

- Fresh web retrieval attempted for `/`, `/privacy`, and `/terms`.
- All three returned internal retrieval errors. No HTTP status, screenshot, or hash is asserted from this attempt.
- Previous fixed-viewport screenshot and 38-route smoke evidence remain the latest usable baseline; approved historical reference/pixel comparison remains unresolved.
- No public source or deployment was changed.
- Evidence: [Run 279](evidence/run279-owner-koin-auth-policy-contract-20261217-2225wib.md).

## Run 279 — Browser Run capture attempt (2026-12-17T22:33:00+07:00)

- One preliminary Browser Run snapshot of `/` succeeded with HTTP 200 and title `Biner | BINER`; that probe did not persist its screenshot or compute a SHA-256.
- A subsequent three-route capture attempt did not persist any screenshots: the local decoding step failed because `atob` is unavailable in the code-mode runtime, and the concurrent `/privacy` and `/terms` requests were rate-limited with HTTP 429 / Retry-After 10 seconds.
- Attempt metadata is retained in `evidence/public/public-routes-v89-390x844-20261217-2233wib.json`; no screenshot hash or new complete route baseline is claimed.
- Next action: retry one route at a time after the returned rate-limit window, using a local base64 decoder and store the screenshot plus SHA-256.
- No public code or production resource changed.

## Run 279 — verified public Home and legal-page captures (2026-12-17T22:37:36+07:00)

Cloudflare Browser Run produced successful navigation probes and complete raw screenshot artifacts for three public routes, all at **390×844 CSS px, DPR 1, JPEG quality 60**:

| Route | HTTP | Page title | Raw JPEG bytes | SHA-256 |
|---|---:|---|---:|---|
| `/` | 200 | Biner | BINER | 42,282 | `317c87455504faf802797be4eae4ff46e1c90fadc602975928670ed516f4d9ba` |
| `/privacy` | 200 | Kebijakan Privasi | BINER | 45,080 | `2fa7f4b0083ca46fec625b45b01991a5494930b30e00a315fdae8bcb3eef42fe` |
| `/terms` | 200 | Syarat dan Ketentuan | BINER | 43,394 | `7285668886c9fec19a216e23abe2296e06e72763db646d2e5b496a15a63d051f` |

- Complete screenshot bytes are persisted as base64 artifacts in `evidence/public/` with adjacent JSON metadata; the metadata records raw-byte SHA-256, byte/base64 lengths, viewport, navigation status/title, and rendered-HTML hash.
- Combined manifest: [public-routes-v89-390x844-20261217-2233wib.json](evidence/public/public-routes-v89-390x844-20261217-2233wib.json).
- Screenshot artifacts: [Home](evidence/public/home-v89-390x844-20261217-2233wib.jpeg.base64), [Privacy](evidence/public/privacy-v89-390x844-20261217-2233wib.jpeg.base64), [Terms](evidence/public/terms-v89-390x844-20261217-2233wib.jpeg.base64).
- The failed initial decoding/rate-limit attempt above is superseded by these complete artifacts.
- Numeric pixel-diff/SSIM against the earlier Run 271 screenshot was attempted but Browser Run returned HTTP 429; no new visual-parity claim is made. Run 271's prior Home parity result remains the last completed comparison.
- Latest full route/asset smoke remains Run 271: 42 URLs, 40×200, expected sitemap 404 and retired invalid-MOU 410; 22/22 static assets 200. Admin/Owner authenticated visual comparison remains open. Overall public baseline remains PARTIAL.
- No public source or production resource changed.


## Run 280 — live public retrieval status

A fresh web retrieval attempt for https://biner.my.id/, /privacy, and /terms returned internal access errors from the web retrieval service. This is a tool-access failure, not evidence that the routes are down. No new HTTP status or screenshot is claimed. Prior route/screenshot evidence remains retained; public baseline status stays PARTIAL pending an actual browser/HTTP capture.

Evidence: evidence/run280-live-worker-source-d1-policy-isolation-20261217-2325wib.md.


## Run 280D — Cloudflare domain routing

Cloudflare read-only inspection confirms zone biner.my.id is active and the existing Workers custom-domain record maps hostname biner.my.id to service biner in production (enabled=true, previews disabled). The DNS AAAA record is proxied and its origin_worker_id matches the custom-domain record. The zone Workers Routes list is empty because this hostname uses the custom-domain mechanism. Direct web retrieval of /, /privacy, and /terms still failed internally, so no new HTTP status or screenshot is claimed. Public baseline remains PARTIAL pending browser/HTTP capture. Evidence: evidence/run280-cloudflare-public-domain-routing-20261217-2340wib.md.

## Run 281 — current v89 home captures (2026-12-18T00:34:15+07:00)

Captured current root at 390×844 and 1440×900. Mobile: [screenshot](evidence/public/home-v89-390x844-20261218.jpg), SHA-256 `30c9c497a2f45f4a8afdaf207033c96571f9b4cc776d1ee8348c9d40f0df85fb`. Desktop: [screenshot](evidence/public/home-v89-1440x900-20261218.jpg), SHA-256 `5b441057f5eace1e9688a0b5f1f8bdc0d33dcdc93bac0cebdba1beaa1a1faa63`. Browser Rendering confirmed root HTML title `Biner | BINER`; HTTP status was not separately exposed. Fresh v89 legal/admin/owner route screenshots and status checks remain PARTIAL. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


## Run 281 — current v89 route captures (2026-12-18T00:34:15+07:00)

Additional mobile captures at 390×844, all rendered from the current `biner.my.id` deployment:

| Route | Evidence file | SHA-256 |
|---|---|---|
| `/` | [home-v89-390x844-20261218.jpg](evidence/public/home-v89-390x844-20261218.jpg) | `30c9c497a2f45f4a8afdaf207033c96571f9b4cc776d1ee8348c9d40f0df85fb` |
| `/privacy` | [privacy-v89-390x844-20261218.jpg](evidence/public/privacy-v89-390x844-20261218.jpg) | `4c4a3e735b52cf50b842329b04e4d1d7914c293fd9f4c7ff536cdbe9fff29523` |
| `/terms` | [terms-v89-390x844-20261218.jpg](evidence/public/terms-v89-390x844-20261218.jpg) | `b1d616b87b154d156b66ae72134146eea13191cbb91f0cad9e811c48873f4193` |
| `/admin/login` | [admin-login-v89-390x844-20261218.jpg](evidence/public/admin-login-v89-390x844-20261218.jpg) | `80043c3fedebb32fc01f35cac898647e84a5b8ca4dc55c923dae0dd384374ddc` |
| `/owner/login` | [owner-login-v89-390x844-20261218.jpg](evidence/public/owner-login-v89-390x844-20261218.jpg) | `e93b66ae5d4f16d78507cb497358d0ad19484763668d31b27440d9f5bec61b8c` |
| `/` desktop | [home-v89-1440x900-20261218.jpg](evidence/public/home-v89-1440x900-20261218.jpg) | `5b441057f5eace1e9688a0b5f1f8bdc0d33dcdc93bac0cebdba1beaa1a1faa63` |

The Browser Rendering capture proves these pages rendered at the specified viewport. It does not expose the document HTTP status in the returned content/screenshot payload; route HTTP status remains BELUM DIKETAHUI. Pixel-diff against the retained v79 captures is still pending; same 390×844 viewport is available for comparison. No page code was changed.


## Run 282 — public routes and screenshots (2026-12-18T02:05+07:00)

Source `src/index.js` lines 1004–1018 maps ten routes: `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`. All ten returned HTTP 200 through Browser Rendering. `src/public-shell.js` line 6 owns legal footer links. Five canonical 390×844 mobile/touch screenshots were stored: root SHA-256 `db8b7737d5aa784da9957c9e9e99e0b709a67f89f1f3e9a06c34d97684486267`; privacy `f0bc69649ca1cdfc5791b740525ff91075e2c7939843a8f1f94885477940243c`; terms `d4c4eed28a9a5016afae8bed211da618f4f5d130a1c1779915333590e7803ea7`; Admin Login `de3edaa9e9f17e53c7fd375bdd1440ef29eed581280983c77d04885045431e7e`; Owner Login `6e5c54036626cfd6da006f95cd815319b491fce29a51966b7c75ae51389c3120`. The root meta description still says “BINER digital asset wallet and trading platform”; it is recorded only, no public page was changed. Pixel-diff and fresh desktop comparison remain pending. Evidence: [route status](evidence/public/run282-route-status.md).



## Run 283 public-route revalidation attempt (2026-12-18)
- Attempted current web retrieval for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login`.
- The web retrieval tool returned “URL is not accessible” for all five URLs. This is a retrieval limitation, not an HTTP response; no current HTTP status, screenshot, or visual-parity claim is made from this attempt.
- The last verified HTTP 200/screenshot evidence remains the earlier Run 282 browser baseline. Fresh route status and pixel comparison remain PARTIAL/BELUM DIKETAHUI.


## Run 284 public revalidation — 2026-12-18 03:33 WIB
- Fresh web probes for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login` returned “URL is not accessible”. No new HTTP status, screenshot, or visual-diff result is claimed.
- Run 282 remains the last verified baseline: 10 public routes returned HTTP 200 and five canonical mobile screenshots were captured. Desktop and pixel-diff acceptance remain incomplete.
- No public/auth source or page changed. See [Run 284 evidence](evidence/run284-live-worker-v89-d1-outcome-ui-ci-and-owner-preflight-20261218-0333wib.md).


## Run 285 — current public retrieval retry (2026-12-18T04:23:47+07:00)

- Fresh web opens were attempted for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login`. The retrieval service returned internal “URL is not accessible” errors for all five. No HTTP status, response body, screenshot or new hash is claimed.
- The latest confirmed route baseline remains Run 282: ten public/auth shell routes returned HTTP 200 and five canonical 390×844 mobile screenshots were captured. Desktop route captures and same-viewport numeric visual comparison remain incomplete.
- This retrieval failure is a tool-access result, not evidence of production outage or success. No public/auth source, route or page was changed.


## Run 285 — Browser Rendering revalidation (2026-12-18T04:24:00+07:00)

Fresh Cloudflare Browser Rendering content probes at the same 390×844 CSS-pixel mobile viewport returned origin HTTP 200 for all five primary routes:

| Route | HTTP | Title | Rendered HTML bytes |
|---|---:|---|---:|
| `/` | 200 | Biner | BINER | 580,921 |
| `/privacy` | 200 | Kebijakan Privasi | BINER | 19,368 |
| `/terms` | 200 | Syarat dan Ketentuan | BINER | 19,794 |
| `/admin/login` | 200 | Admin Login | Biner | 571,932 |
| `/owner/login` | 200 | Owner Login | Biner | 571,928 |

The five alias/protected-entry routes `/index.html`, `/privacy-policy`, `/terms-of-service`, `/admin`, and `/owner` remain at the last verified Run 282 HTTP 200 baseline. Combined latest evidence therefore covers all ten mapped public/auth shell routes as HTTP 200; five primary routes were re-probed in Run 285.

Canonical screenshot evidence already persisted from Run 282 at 390×844: home SHA-256 `db8b7737d5aa784da9957c9e9e99e0b709a67f89f1f3e9a06c34d97684486267`, privacy `f0bc69649ca1cdfc5791b740525ff91075e2c7939843a8f1f94885477940243c`, terms `d4c4eed28a9a5016afae8bed211da618f4f5d130a1c1779915333590e7803ea7`, admin login `de3edaa9e9f17e53c7fd375bdd1440ef29eed581280983c77d04885045431e7e`, owner login `6e5c54036626cfd6da006f95cd815319b491fce29a51966b7c75ae51389c3120`. Home desktop 1440×900 SHA-256 remains `f50ba19c2e1abffd2bd7d5e861a2c453d98245d8f1b87d27667f1f16dfc2a6ae`.

Detailed fresh status record: `evidence/public/run285-browser-rendering-route-status-20261218-0424wib.json`. Full same-viewport pixel comparison and desktop captures for every route remain incomplete. No public/auth page changed.


## Run 286 public-route retrieval recheck — 2026-12-18T05:30:17.079+07:00
- Fresh web retrieval was attempted for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login` on `https://biner.my.id`.
- The retrieval service returned “URL is not accessible” for all five. This is a retrieval limitation, not an HTTP response; no current HTTP status or screenshot is claimed from this attempt.
- Last verified browser-rendering evidence remains Run 285: 5 primary routes HTTP 200 at 390×844, with five aliases/protected entries HTTP 200 carried forward from Run 282 (10/10 last-known route status). Full desktop route capture and numeric pixel-diff remain incomplete.
- Public visual acceptance remains PARTIAL; approved public pages were not changed.


## Run 287 public route revalidation — 2026-12-18T06:31:48+07:00

- Fresh web opens were attempted for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login`.
- All five returned “URL is not accessible”. This is a retrieval limitation, not an HTTP response; no new status code, body, screenshot or pixel-diff is claimed.
- Last verified baseline remains Run 285: five primary routes returned HTTP 200 at 390×844; five alias/protected routes retain the Run 282 HTTP 200 evidence (10/10 last-known route status).
- Full desktop route capture and numeric same-viewport pixel comparison remain incomplete. No public/auth source or page was changed.
- Detailed evidence: [Run 287](evidence/run287-live-d1-worker-rollback-pr113-slider-public-recheck-20261218-0631wib.md).


## Run 287 Browser Rendering root recheck — 2026-12-18T06:36:41+07:00

- `https://biner.my.id/` rendered at viewport 390×844 (mobile/touch, deviceScaleFactor 1): origin HTTP 200; title `Biner | BINER`; HTML SHA-256 `14ee9665b46472cb470835f570d5863f74412841907fbe93518fccfc7f47c478`.
- The next `/privacy` Browser Rendering request received Cloudflare API 429 rate limit. This is not an origin HTTP status. Remaining routes were not retried within this run.
- Existing Run 285 screenshots remain the last saved screenshot set for the unchanged v89 deployment; this run captured HTML metadata only, not a new screenshot. Same-viewport pixel-diff remains incomplete.


## Run 287 final primary route status capture — 2026-12-18T06:39:40+07:00

Cloudflare Browser Rendering returned **HTTP 200 for all five primary routes** at the same mobile viewport (390×844, mobile/touch, deviceScaleFactor 1):

| Route | HTTP | Page title | HTML bytes | HTML SHA-256 |
|---|---:|---|---:|---|
| `/` | 200 | Biner \| BINER | 581,543 | `14ee9665b46472cb470835f570d5863f74412841907fbe93518fccfc7f47c478` |
| `/privacy` | 200 | Kebijakan Privasi \| BINER | 19,370 | `3698d926030fc39c5709abd00e64615f28490b1be76b1e42ff93966bf06272d4` |
| `/terms` | 200 | Syarat dan Ketentuan \| BINER | 19,796 | `65f3ec78cbf3e960b1b5b732c09645f902d5f50b104615753ba2d894ed00655b` |
| `/admin/login` | 200 | Admin Login \| Biner | 572,543 | `d09cdbf51bf5f098fe681f42823f8f4883c1b9add49a37263e2610c54fe51e67` |
| `/owner/login` | 200 | Owner Login \| Biner | 572,539 | `52e113e08bb5a067bffa9b5f9527e983a2738fd38dc736d03b5dd5277cad072a` |

The initial `/privacy` request was rate-limited at the Browser Rendering API layer, then a retry after the cooldown succeeded with HTTP 200. The earlier web-open failures were retrieval-layer failures, not origin responses.

Saved same-viewport screenshot evidence remains the Run 282/285 set in `docs/gate0/evidence/screenshots/` and `docs/gate0/evidence/public/`; the current Worker v89 deployment has not changed since that capture. This run captured HTML status/hash metadata, not new screenshot files. Alias routes remain at their last verified Run 282 HTTP 200 status. Full desktop captures and numeric pixel-diff remain incomplete.


## Run 287 final 10-route public baseline — 2026-12-18T06:41:33+07:00

All ten primary/alias routes now return HTTP 200 from Cloudflare Browser Rendering at viewport 390×844, mobile/touch, deviceScaleFactor 1. The five alias routes were revalidated individually after the API cooldown and returned the same HTML as their canonical counterparts:

| Route | HTTP | Title / HTML identity |
|---|---:|---|
| `/` | 200 | Biner \| BINER — `14ee9665b46472cb470835f570d5863f74412841907fbe93518fccfc7f47c478` |
| `/index.html` | 200 | same as `/` |
| `/privacy` | 200 | Kebijakan Privasi \| BINER — `3698d926030fc39c5709abd00e64615f28490b1be76b1e42ff93966bf06272d4` |
| `/privacy-policy` | 200 | same as `/privacy` |
| `/terms` | 200 | Syarat dan Ketentuan \| BINER — `65f3ec78cbf3e960b1b5b732c09645f902d5f50b104615753ba2d894ed00655b` |
| `/terms-of-service` | 200 | same as `/terms` |
| `/admin/login` | 200 | Admin Login \| Biner — `d09cdbf51bf5f098fe681f42823f8f4883c1b9add49a37263e2610c54fe51e67` |
| `/admin` | 200 | same as `/admin/login` |
| `/owner/login` | 200 | Owner Login \| Biner — `52e113e08bb5a067bffa9b5f9527e983a2738fd38dc736d03b5dd5277cad072a` |
| `/owner` | 200 | same as `/owner/login` |

The HTML SHA-256 values above are response-content hashes, not screenshot hashes. Existing same-viewport screenshots are preserved in `evidence/public/` (Run 285 v89 captures) and `evidence/screenshots/` (Run 282 captures); Run 282 screenshot SHA-256 values remain listed above. Root desktop screenshot 1440×900 remains available. No new screenshots were taken in this run. Full same-viewport numeric pixel-diff and complete desktop captures for every route remain incomplete, so the public baseline remains PARTIAL for visual acceptance.


## Run 288 valid desktop screenshot set and artifact correction — 2026-12-18T07:38:00+07:00

Cloudflare Browser Rendering used viewport 1440×900 CSS px, DPR 1, desktop, fullPage, JPEG quality 60 for the fresh captures. The five canonical screens are represented by the following valid artifacts:

| Route | Artifact | SHA-256 | Bytes | Evidence |
|---|---|---|---:|---|
| / | evidence/public/home-v89-1440x900-20261218.jpg | 5b441057f5eace1e9688a0b5f1f8bdc0d33dcdc93bac0cebdba1beaa1a1faa63 | 18,044 | Existing Run 281 capture, Worker v89 |
| /privacy | evidence/public/privacy-desktop-1440.jpeg | 33a5f8d67611a0afc41490a6c118edf269b6a8f0639f407b7f739be9ac48e50a | 304,209 | Fresh 1440×900 capture produced the same Git blob SHA as this existing image; byte-for-byte identical |
| /terms | evidence/public/2026-12-18-terms-v89-1440x900.jpg | efeae2b59c36e67c7685775ab5a5ca527f3e6564cb98001093f50addf60752eb | 328,972 | Fresh valid JPEG persisted in this run |
| /admin/login | evidence/public/2026-12-18-admin-login-v89-1440x900.jpg | 589b0692c69597edf45ee0e6bcd44944b05036dea2ff1fedc6b86a613528b847 | 26,264 | Fresh valid JPEG persisted in this run |
| /owner/login | evidence/public/2026-12-18-owner-login-v89-1440x900.jpg | 183bcaf3929d98f493b9e67f2d34c767077f8719ad83485a052b0967da8dfb48 | 30,134 | Fresh valid JPEG persisted in this run |

The first Run 288 PNG attempt artifacts were invalid because the large base64 response was truncated at the tool boundary. Those four PNG paths have been deleted; their previous SHA/byte claims are withdrawn. Only the JPEG artifacts listed above are accepted. The last verified 10-route smoke remains 10/10 HTTP 200 at 390×844 (Run 287); screenshot capture itself does not establish HTTP status. Numeric pixel-diff/SSIM against the approved historical reference remains incomplete, so public visual acceptance remains PARTIAL.


Owner desktop capture correction: the first 1440×900 attempt was blank because it did not wait for the JavaScript-rendered password field. The accepted artifact above was recaptured with Browser Rendering waitForSelector input[type=password] (visible) and 1500ms post-selector wait; the form is visibly rendered. The initial blank artifact is superseded.


## Run 289 — current public retrieval recheck — 2026-12-18T08:34:14+07:00
- Direct web retrieval attempts for `https://biner.my.id/`, `/privacy`, and `/terms` returned an internal access error from the retrieval layer. No HTTP status code was returned; this does not establish site downtime.
- Existing Run 288 desktop screenshots remain the accepted visual artifacts. Numeric pixel-diff and a fresh complete route/HTTP status set remain PARTIAL. No public/auth source or production deployment was changed.
- Detailed evidence and limitations: [Run 289](evidence/run289-live-worker-v89-source-owner-secrets-d1-timetravel-20261218-0834wib.md).


## Run 289 — fresh Browser Rendering desktop baseline — 2026-12-18
- Rechecked 19 routes with Cloudflare Browser Rendering Playwright GET navigation: 16 returned HTTP 200, 2 returned HTTP 404 (`/sitemap.xml` and synthetic not-found probe), and the synthetic retired MOU route returned HTTP 410. No authentication was attempted.
- Five fresh full-page desktop JPEG captures were created at viewport 1440×900, deviceScaleFactor 1, desktop/no-touch, JPEG quality 80: root, privacy, terms, Admin Login and Owner Login. Admin/Owner screenshots waited for visible `input[type=password]`.
- Landing/auth shell CSP includes `frame-ancestors 'none'` and `X-Frame-Options: DENY`; legal pages use `script-src 'none'`. `/api/health` and `/api/config` return KOIN_PREVIEW with `realExecution=false`; `/api/market` returns stale=false. `/sitemap.xml` is HTTP 404.
- The combined route smoke's 500ms wait did not observe the login password fields; Run 288's selector-wait screenshot remains valid and isolated selector-wait recheck remains open. The 200 on `/admin` and `/owner` is reachability only, not role-access proof.
- Numeric pixel-diff/SSIM remains pending. New evidence: [desktop screenshot manifest](evidence/public/run289-live/desktop-screenshot-manifest.json), [route smoke](evidence/public/run289-live/route-smoke.json).


## Run 289 — fresh full-page desktop baseline and live route status — 2026-12-18
- Browser Rendering Playwright GET smoke rechecked 19 paths: 16 HTTP 200, 2 HTTP 404 (`/sitemap.xml` and synthetic not-found), 1 HTTP 410 (synthetic retired MOU). Root, privacy, terms, Admin Login and Owner Login all returned HTTP 200.
- Five fresh full-page desktop JPEGs captured at viewport 1440×900, DPR 1, desktop/no-touch. Actual output dimensions: Home 1440×2086; Privacy 1440×2570; Terms 1440×2788; Admin Login 1440×900; Owner Login 1440×900. SHA-256 and byte sizes are recorded in the manifest.
- Isolated selector-wait recheck confirms Admin Login and Owner Login both render one username field and one password field with HTTP 200. The earlier 500ms combined smoke result was an insufficient hydration wait, not a route failure.
- `/api/health` and `/api/config` return `KOIN_PREVIEW`, `realExecution=false`; `/api/market` is live from Kraken and not stale. `/sitemap.xml` remains 404.
- Numeric pixel-diff/SSIM against approved historical screenshots remains pending. Fresh artifacts: [manifest](evidence/public/run289-live/desktop-screenshot-manifest.json), [route smoke](evidence/public/run289-live/route-smoke.json).


## Run 293 — fresh Browser Rendering rate-limit checkpoint — 2026-12-18T12:34+07:00

- One fresh Cloudflare Browser Rendering GET/navigation for `/` returned HTTP 200, title `Biner | BINER`, viewport 390×844, DPR 1, mobile/touch.
- The next request for `/index.html` returned HTTP 429/code 2001 from the Browser Rendering API. This is an API rate-limit response and is not recorded as the origin route's status. Remaining paths were not retried in this run.
- Last complete successful route set remains Run 289: 19 paths checked, 16×200, 2×404, 1×410; all canonical and alias public/auth paths were 200. Numeric pixel-diff/SSIM remains incomplete.
- No public/auth source, production Worker, or D1 change.



## Run 294 — fresh route subset and same-viewport visual diagnostic — 2026-12-18T13:37:46+07:00

- Cloudflare Browser Rendering GET smoke at 390×844/DPR1: `/`, `/index.html`, `/privacy`, `/terms`, `/admin/login`, `/owner/login`, `/api/health`, and `/api/config` all returned HTTP 200. This is a fresh 8-route subset; the last full route inventory remains Run 289 (19 paths).
- Captured root at 390×844, DPR1, viewport-only JPEG quality 60. New screenshot SHA-256 `074d825cc1e1ab054c007be82e356fb91b55f80be346fea82e6f737cf467375f`, 40722 bytes; artifact `evidence/public/run294-home-v89-390x844-20261218-1338wib.jpeg.base64`.
- Compared with existing v89 capture `home-v89-390x844-20261217-2233wib.jpeg.base64`, same 390×844 dimensions: global luminance SSIM 0.9734903253; mean absolute luminance difference 2.7941351051; exact RGB pixel fraction 0.8927117511.
- This is a same-version repeatability diagnostic, not a comparison to an approved historical release screenshot. The active ZIP does not define an SSIM acceptance threshold; visual acceptance remains open. No route status outside this 8-path subset is inferred.
- No public/auth source change or production deployment. See [Run 294](evidence/run294-live-owner-d1-rollback-public-20261218-1337wib.md).


## Run 297 — fresh public route and static-asset smoke (2026-12-18T15:40:21.473+07:00)

- Live Worker identity re-read from Cloudflare: `biner`, version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`) at 100% on deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`.
- Route set derived from current `main` `src/index.js` and the three static asset maps: 19 routes from the prior route manifest plus all 22 source-defined assets, 41 paths total.
- Cloudflare Browser Rendering Playwright GET-only smoke: **38 HTTP 200, 2 HTTP 404, 1 HTTP 410**. The 404s are `/sitemap.xml` and the synthetic not-found probe; the 410 is the synthetic retired-MOU UUID. All **22/22 static assets** returned HTTP 200.
- The 19 previously smoke-tested routes were compared by path/status against Run 289; **19/19 statuses are unchanged**. No credentials were submitted and no POST/API mutation was issued.
- Evidence manifest: `evidence/public/run297-public-route-smoke-20261218-1540wib.json`. Fresh viewport screenshot: `evidence/public/run297-home-v89-390x844-20261218-1540wib.jpeg.base64`; 390×844 CSS px, DPR 1, viewport-only JPEG, 31,532 bytes, SHA-256 `bcec3209a6b2c113fa3cc7a167eb638944b453ef90210081413031f9d826cd03`. This script capture used the default non-mobile/non-touch browser context; it is not labelled as a mobile-emulation capture.
- A fresh screenshot API request with `isMobile=true` and `hasTouch=true` was rate-limited (HTTP 429, code 2001, Retry-After 55,149 seconds). No mobile-emulation screenshot is claimed for this run; previously accepted mobile/touch captures remain the current mobile reference.
- Numeric pixel-diff/SSIM against an approved historical release screenshot remains **BELUM DIKETAHUI**. Run 294's same-v89 repeatability SSIM is not an approved-release comparison. Public HTTP route/asset coverage is now PASS; visual acceptance remains PARTIAL.
- Source ownership rechecked: `src/index.js` blob `703d651298f3c33f82819ee94c4afff0263de876` routes public/legal/MOU/asset dispatch at lines 995–1018; static maps are `src/static-assets-brand.js`, `src/static-assets-core.js`, and `src/static-assets-extra.js`.
- Change boundary: public/auth source and pages unchanged; Worker, D1, balances, ledger, rounds, settlements, users, sessions and secrets unchanged.




## Run 298 — same-device root visual parity (2026-12-18T16:31:30+07:00)

- **G0-PUBLIC-VISUAL-COMPARE-049: PASS for root mobile 390×844.** The approved reference is `qa/gate0-local-d1-migration-check:baseline/public/home-390.jpeg`, captured 11 Dec 2026 at 390×844 CSS px, DPR1, mobile/touch, full-page; decoded JPEG SHA-256 `5517c6757bcfd3b967cf3ac02ef580ff6d0aadb5198252dba5d8420506c704b7`. Current comparison is `evidence/public/run238-home-v89-390x844-fullpage-20261216-1342wib.jpeg.base64`, captured 16 Dec 2026 13:41:12 WIB on Worker v89/deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, same viewport/DPR/mobile/touch/full-page settings and actual image dimensions 390×1675; decoded JPEG SHA-256 `18e6620bae0f16fb913447c7cc08baf5d0d0b1821ffe9b3936dfee7577ace650`.
- Reproducible pixel comparison: per-channel threshold 24; raw changed pixels 6,001 (0.9186%), normalized RGB MAE 0.002936, PSNR 30.029 dB. All changed pixels are inside the dynamic awards ticker mask (x=0..390, y=366..410). Masked changed pixels 0; masked normalized RGB MAE 0.000029; masked PSNR 61.664 dB. Static root visual parity **PASS**.
- Source corroboration: `publicLandingView()` exact match (55 lines, 7,788 chars) between baseline commit `5639bd278ec093d806cb0e0142267f6e1bcf39da` and current main. Public shell, legal-page component and three static asset maps have identical Git blob SHAs across those revisions. Current root route still serves `APP_HTML`; privacy/terms still use `renderLegalPage` with no-store headers. The retired MOU route's HTTP 410 is intentional.
- The 18 Dec Run297 viewport-only screenshot is not used for this same-device diff because its browser context was not mobile/touch emulated. The matching full-page Run238 evidence is the accepted comparison.
- **Overall public visual matrix remains PARTIAL:** root mobile 390×844 is closed; legal-page desktop same-device comparison and remaining route/viewport visual evidence remain open. HTTP route/asset baseline remains PASS (41 paths: 38×200, 2 expected 404, 1 expected 410; 22/22 assets 200; 19/19 prior route statuses unchanged).
- Detailed hashes, source blobs, pixel metrics and production identity: `evidence/public-visual-compare-run298-20261218.md`.


## Run 299 — legal desktop visual evidence check (2026-12-18T17:30:25+07:00)

- Current v89 Privacy and Terms desktop screenshot artifacts are present at 1440 CSS px wide.
- The retained v65 historical Privacy/Terms image payloads render with large blank/grey regions and are not valid same-device historical comparison references. No pixel-diff/SSIM is claimed from these invalid artifacts.
- `G0-PUBLIC-LEGAL-VISUAL-COMPARE-050` remains open until a valid approved historical desktop screenshot pair with matching route, viewport, DPR, browser and capture mode is available. Public pages/source were not changed.
- Evidence: `evidence/run299-live-owner-d1-main-ci-and-preflight-regression-20261218-1730wib.md`.


## Run 299 final — legal desktop capture blocker (2026-12-18T17:30:25+07:00)

- Historical Privacy baseline is full-page 1440px/Chrome152; historical Terms baseline is viewport-only 1440×1000/Chrome152. Current Run289 manifest declares 1440×900/DPR1/fullPage, but stored current image objects are 17,905 bytes against manifest-declared 415,135/450,841 bytes and are incomplete. The newer Terms screenshot is full-page 1440×2788, so it does not match the historical viewport-only capture mode.
- Attempted a fresh Browser Rendering capture with matching settings; Cloudflare returned HTTP 429 (Ray ID `a6bd8b493c18cef1-SJC`) and requested a 48,029-second wait. No retry was made.
- `G0-PUBLIC-LEGAL-VISUAL-COMPARE-050` remains PARTIAL/BLOCKED. Public pages/source were not modified. Evidence: `evidence/run299-public-legal-screenshot-rate-limit-20261218.md`.


## Run 299 overlap review — Terms desktop (2026-12-18T17:30:25+07:00)

- Manual side-by-side review of the current v89 full-page Terms capture (1440px wide) against the 2026-12-16 Chrome152 viewport baseline (1440×1000) found no visible layout/content difference in the shared top 1000px: header/logo/Gabung control, hero title, intro text, update date, and sections 1–2 align. This is an overlap-only visual review; no pixel-diff/SSIM score is claimed.
- The lower Terms page content is not comparable because the historical capture ends at 1000px. Privacy full-page comparison remains open because the current Run289 image object is truncated and a fresh capture was rate-limited (HTTP 429; see rate-limit evidence).
- Terms overlap status: PARTIAL PASS. Overall legal desktop visual baseline remains PARTIAL; public source unchanged.


## Run 300 — source-level public/auth freeze impact check (2026-12-18T17:58:31+07:00)

- Current-main versus deployed v89 source comparison: the first 3,767 lines of src/ui.js are identical and authView() is byte-for-byte identical. The added Koin loader in refresh() is guarded by state.user.role=user and portal=user; Admin, Owner, unauthenticated and public sessions do not execute it. Shared api() only adds HTTP status to failed Error objects.
- Run 270 source-map comparison records src/public-shell.js, src/legal-pages.js and src/index.js as exact matches between deployed v89 and current main. No public/auth markup or route source delta was found in the inspected files.
- Source-level freeze impact: PASS. Public visual baseline remains PARTIAL; this does not replace matched same-viewport legal desktop screenshots or route screenshot comparison. Evidence: evidence/run300-main-v89-delta-review-20261218.md.


## Run 302 — public/auth smoke attempt (2026-12-18T19:25:30+07:00)

- Direct web open for `/`, `/privacy`, `/terms`, `/api/health`, `/api/config`, `/api/market`, `/api/auth/me`, `/api/admin/login`, and `/api/owner/login` returned an inaccessible-URL tool error; no HTTP status is asserted.
- Cloudflare Browser Rendering content request was attempted read-only. First request returned HTTP 429 `Rate limit exceeded`; remaining requests were not sent and the connector reported a 41,491-second cooldown. No retry was attempted.
- Public/auth route smoke is not closed by this run. Existing screenshot and matched-viewport visual comparison requirements remain PARTIAL. No public/auth route or source was modified.
- Evidence: `evidence/run302-api-route-compatibility-20261218.md`.

## Run 303 — public route smoke recheck (2026-12-18T20:31:39+07:00)

- Direct web open of https://biner.my.id/ and https://biner.my.id/api/health returned inaccessible-URL errors. No HTTP status is asserted.
- No Browser Rendering request was sent in this run; the prior 429 cooldown evidence remains the last Browser Rendering result.
- No production Koin GET route was invoked. No public/auth page, route, asset, or source was changed.
- Public route status and same-viewport screenshot comparison remain PARTIAL / BELUM DIKETAHUI for this run.
- Evidence: evidence/run303-api-transport-regression-20261218.md.


## Run 308 — public baseline recheck (2026-12-18T22:24:00+07:00)

- Cloudflare zone `biner.my.id` is active; custom Worker domain is enabled for production service `biner` with previews disabled.
- Runtime HTTP probes to `/`, `/privacy`, `/terms`, `/manifest.webmanifest`, and `/favicon.svg` failed before HTTP with DNS resolution error `Could not resolve host: biner.my.id`. Record HTTP status as BELUM DIKETAHUI, not 200/404.
- Web open also reported the domain inaccessible. Cloudflare Browser Rendering screenshot request returned HTTP 429 / error 2001 and requested a 30,731-second wait. No screenshot or SHA-256 screenshot evidence was produced.
- Existing source route inventory remains: `/`, `/index.html`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, manifest, favicon and referenced assets. Same-version viewport comparison remains open.
- Public and auth source/pages were not changed.


## Run 310 — public-route recheck (2026-12-19T00:23:00+07:00)

- Fresh web open attempts for `/`, `/privacy`, `/terms`, and `/api/health` returned an inaccessible-URL error before HTTP response. Status codes remain BELUM DIKETAHUI; do not record them as 200/404.
- No screenshot was captured and no new screenshot SHA-256 exists. The prior Browser Rendering 429 cooldown remains outstanding; no retry was made.
- Public/auth pages, routes and assets were not changed.
- Evidence: `evidence/run310-live-d1-public-provider-branch-recheck-20261219-0023wib.md`.



## Run 311 — fresh public route smoke recheck (2026-12-19T01:38:10+07:00)

- Web open attempts for `/`, `/privacy`, `/terms`, and `/api/health` returned inaccessible-URL errors before an HTTP response.
- Direct runtime curl failed DNS resolution for `biner.my.id` (exit 6) before HTTP. This is an environment/DNS resolution failure, not an HTTP status from the site.
- HTTP status for all four routes remains BELUM DIKETAHUI. No screenshot or screenshot SHA-256 was produced. Existing matched-viewport screenshot comparison remains PARTIAL.
- No public/auth page, route, asset, or shared component was changed. Evidence: `docs/gate0/evidence/run311-owner-zip-authority-20261219.md`.



## Run 311 follow-up — Cloudflare DNS and workers.dev route check (2026-12-19)

- Cloudflare zone `biner.my.id` is active and not paused; zone ID `14bdf0d7d8a1d0a4cc70618c347eb0d6`.
- DNS record query for `biner.my.id` returns proxied AAAA `100::` and a non-proxied TXT Google Search Console verification record. This proves Cloudflare DNS configuration exists; it does not prove an HTTP response.
- Account workers.dev subdomain is `premiumdigital-id`; attempted `https://biner.premiumdigital-id.workers.dev/`, `/api/health`, `/privacy`, and `/terms` using web open and runtime curl. Web open was inaccessible and runtime curl failed DNS resolution (exit 6) before HTTP.
- HTTP status remains BELUM DIKETAHUI for both custom domain and workers.dev. No screenshot/hash produced. No DNS record or Worker route changed.

## Run 315 — public route smoke recheck (2026-12-19T04:30:54+07:00)

- Attempted web opens for `https://biner.my.id/`, `/privacy`, `/terms`, and `/api/health`. All returned tool-level inaccessible-URL errors before an HTTP response.
- HTTP status for all four routes remains **BELUM DIKETAHUI**. No 200/404 status is inferred. No screenshot or screenshot SHA-256 was produced.
- Public route/component ownership and prior baseline records remain unchanged; no public/auth route, asset, or shared component was modified.
- Public baseline remains PARTIAL/NO-GO until HTTP smoke and matched-viewport screenshots can be captured. Evidence: `evidence/run315-owner-session-koin-account-isolation-20261219-0430wib.md`.



## Run 317 — public route probe result (2026-12-19T06:22:09+07:00)

Attempted to open `https://biner.my.id/` through the available web reader; the tool reported the URL was not accessible. The Cloudflare API execution environment explicitly refused a direct external-domain fetch before sending it, because that connector is restricted to the Cloudflare API host. Therefore no HTTP status was obtained for `/`, `/privacy`, `/terms`, `/?auth=login`, `/?auth=register`, or `/api/health`; all remain **BELUM DIKETAHUI**. The connector refusal is not a site HTTP 403. No browser screenshot or visual hash could be captured in this run. No public/auth page was changed. Evidence: `evidence/run317-worker-source-provenance-get-readonly-20261219-0622wib.md`.


## Run 318 — fresh v89 public route smoke (2026-12-19)

- Browser Run / Playwright successfully navigated the live custom domain. The initial page navigation returned HTTP 200; title `Biner | BINER`.
- Fresh read-only GET sweep: 40 routes total; 39 returned HTTP 200 and one synthetic MOU route returned the expected HTTP 410. The favicon alias followed one redirect to the WebP asset and finished 200.
- The 40 paths include the 16 existing page/API routes plus 22 static assets, `/?auth=register`, and a synthetic `/mou/{uuid}` route.
- Viewport for the accompanying screenshot attempt was 390×844 CSS px, DPR 1. Browser Run reported HeadlessChrome 159.0.0.0. The first screenshot set was captured immediately after `domcontentloaded`; root and auth captures were only 5.6 KB and are not accepted as a rendered visual baseline pending a post-JavaScript/network-idle recapture. Privacy and terms captures were larger but will also be recaptured together for consistency.
- No route, page, asset, auth flow, Worker, or D1 state was changed. This is an observation only.
- Evidence: `evidence/public/public-http-smoke-v89-20261219.tsv`.
- Public HTTP route smoke is now PASS for this 40-route set. Matched-viewport screenshot baseline and pixel/SSIM comparison remain PARTIAL/BELUM DIKETAHUI until a complete rendered capture is stored.


## Run 318 — v89 fixed-viewport screenshot set (2026-12-19)

The initial post-`domcontentloaded` capture set was superseded by a complete rendered capture after `networkidle` plus 1,000–1,200 ms settle. Browser Run / Playwright reported HeadlessChrome 159.0.0.0. All captures use CSS viewport 390×844, deviceScaleFactor 1, JPEG quality 60, viewport-only (not full-page). The current Worker was v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.

| Route | HTTP | Title | Bytes | SHA-256 | Screenshot |
|---|---:|---|---:|---|---|
| `/` | 200 | Biner \| BINER | 42,175 | `efb1fc0a1bc399d41c4fa60a41e798044095f4d7d30f2795372e2d8a1692c8a3` | [home](evidence/public/run318-v89/home-v89-390x844-20261219.jpeg.base64) |
| `/index.html` | 200 | Biner \| BINER | 42,317 | `733c098de02c6b9ce1154341adbfb6cfb3e8f6575f26e81b2b13cfd5165e766f` | [index](evidence/public/run318-v89/index-html-v89-390x844-20261219.jpeg.base64) |
| `/?auth=login` | 200 | Biner \| BINER | 29,941 | `23cbc0196c199195231a1d4a1476d64faf1315e476c807fbe9cd4dfb9604fb53` | [login entry](evidence/public/run318-v89/auth-login-v89-390x844-20261219.jpeg.base64) |
| `/?auth=register` | 200 | Biner \| BINER | 28,147 | `d44eb1b8b374188a2e298453b9e651b8d320c3e9407943a1bcf4888344babc34` | [register entry](evidence/public/run318-v89/auth-register-v89-390x844-20261219.jpeg.base64) |
| `/admin/login` | 200 | Admin Login \| Biner | 22,257 | `8df8fd3c3314ba3549d792234670f11c6137d61ef8b836b7014448e32a6c5735` | [Admin login](evidence/public/run318-v89/admin-login-v89-390x844-20261219.jpeg.base64) |
| `/owner/login` | 200 | Owner Login \| Biner | 22,105 | `d1bd91e8b8e6ea01560e0627269c3a1d5f6a1ab39b64e94b3eb00d9e9f3eec6d` | [Owner login](evidence/public/run318-v89/owner-login-v89-390x844-20261219.jpeg.base64) |
| `/admin` | 200 | Admin Login \| Biner | 22,257 | `8df8fd3c3314ba3549d792234670f11c6137d61ef8b836b7014448e32a6c5735` | [Admin route](evidence/public/run318-v89/admin-v89-390x844-20261219.jpeg.base64) |
| `/owner` | 200 | Owner Login \| Biner | 22,105 | `d1bd91e8b8e6ea01560e0627269c3a1d5f6a1ab39b64e94b3eb00d9e9f3eec6d` | [Owner route](evidence/public/run318-v89/owner-v89-390x844-20261219.jpeg.base64) |
| `/privacy` | 200 | Kebijakan Privasi \| BINER | 45,080 | `2fa7f4b0083ca46fec625b45b01991a5494930b30e00a315fdae8bcb3eef42fe` | [Privacy](evidence/public/run318-v89/privacy-v89-390x844-20261219.jpeg.base64) |
| `/privacy-policy` | 200 | Kebijakan Privasi \| BINER | 45,080 | `2fa7f4b0083ca46fec625b45b01991a5494930b30e00a315fdae8bcb3eef42fe` | [Privacy alias](evidence/public/run318-v89/privacy-policy-v89-390x844-20261219.jpeg.base64) |
| `/terms` | 200 | Syarat dan Ketentuan \| BINER | 43,394 | `7285668886c9fec19a216e23abe2296e06e72763db646d2e5b496a15a63d051f` | [Terms](evidence/public/run318-v89/terms-v89-390x844-20261219.jpeg.base64) |
| `/terms-of-service` | 200 | Syarat dan Ketentuan \| BINER | 43,394 | `7285668886c9fec19a216e23abe2296e06e72763db646d2e5b496a15a63d051f` | [Terms alias](evidence/public/run318-v89/terms-of-service-v89-390x844-20261219.jpeg.base64) |

The 40-route GET smoke evidence is `evidence/public/public-http-smoke-v89-20261219.tsv`: 39 HTTP 200, 1 expected synthetic MOU HTTP 410. It covers the 12 page/query routes above, 3 read-only API routes, manifest/favicon redirect, 22 static assets, and one synthetic MOU identifier.

A side-by-side visual inspection of the root screenshot against the prior v65 capture at the same 390×844 viewport found no material layout/content change. The previous capture used Chrome 152; current Browser Run uses HeadlessChrome 159. Exact pixel-diff/SSIM is therefore not treated as conclusive and remains NOT RUN. The visible public landing still describes digital-asset wallet/trading services, which is a messaging mismatch with the current Member-only Koin scope; public page is frozen and was not changed.

**Public baseline status:** source ownership + 40-route live HTTP smoke + fixed-viewport screenshots for all 12 HTML/query route variants = PASS for this capture set. Exact pixel/SSIM comparison and positive MOU bearer route remain BELUM DIKETAHUI. No public/auth route or asset was changed.

---

## Run 331 — live public retrieval attempt — 2026-12-19T12:39:52+07:00

- Direct retrieval attempts for `https://biner.my.id/`, `/api/health` and `/api/config` did not return usable HTTP responses in this runtime. HTTP status for each route remains BELUM DIKETAHUI.
- No current-v89 screenshots were captured. Same-device/viewport comparison, screenshot SHA-256 and pixel/SSIM metrics remain BELUM DIKETAHUI.
- No public route, component, asset, copy or auth route was changed. Existing route inventory remains source-level only; live public baseline is PARTIAL / NO-GO.
- The existing Browser Rendering/screenshot path is not available in this execution context. Continue with the supported browser workflow when available; do not substitute stale v65 screenshots for v89 evidence.

---

## Run 331 addendum — source-level public/auth freeze proof — 2026-12-19T12:48:28+07:00

- PR #127 changes shared `src/ui.js` only in Member Koin navigation/back/header routing, removal of the Member-only Top Up detail view, and the Member portal view map. The public/auth branch of `render()` is byte-identical to current main; the functions `isPublicLandingRoute`, `publicLandingView` and `authView` are also byte-identical. UTF-16 FNV-64 source fingerprints: public/auth branch `b8027b49554935d4`; `isPublicLandingRoute` `0c8c6512db18c87e`; `publicLandingView` `c86f8382e1191fbb`; `authView` `891c9f702ec73680`.
- Added regression test in PR #127 to pin those exact source blocks. PR #127 latest head `a21a0b7a5f56240f87030fc36655a00017e2c28a`; CI run `50450719685` IN_PROGRESS at capture.
- This proves source-level public/auth code preservation for the candidate diff only. It does not replace live HTTP status, same-viewport screenshots, screenshot SHA-256 or visual comparison; those remain BELUM DIKETAHUI / NO-GO.

---

## Run 331 final source-level acceptance — 2026-12-19T12:50:57+07:00

- PR #127 source-level freeze regression passed in CI run `50450719685`: 421/421 tests. The Member-only `src/ui.js` candidate leaves the public/auth render branch and public/auth view functions identical to main, enforced by the four stored fingerprints.
- This is source-level proof only. Current-v89 HTTP route statuses, screenshots, screenshot SHA-256 and visual comparison remain BELUM DIKETAHUI; public baseline remains NO-GO.


## Run 332 consolidated public baseline status (2026-12-19T13:37:59+07:00)

- Run318 remains the production-v89 baseline: 40-route HTTP sweep = 39 HTTP 200 and one expected retired MOU synthetic 410; 12 HTML/query views captured at 390×844, DPR 1, Chrome 159; screenshot SHA-256 values and side-by-side visual review are recorded above; 22 static asset paths included.
- Run332 Cloudflare Browser Rendering recheck returned HTTP 200 for five canonical public/auth views and fixed-viewport screenshots were visually reviewed. This corroborates the canonical page baseline.
- Public baseline capture and route smoke: PASS for the recorded 40-route set. Residuals: quantitative pixel/SSIM diff NOT RUN; positive MOU bearer path has no production fixture and remains BELUM DIKETAHUI. No public/auth source was changed.


## Run 333 retrieval check — 2026-12-19T14:31:57+07:00

- No public/auth source or route was changed in this run.
- Direct web-reader retrieval for `/`, `/?auth=login`, `/?auth=register`, `/privacy`, and `/terms` was unavailable; this run adds no fresh HTTP status or screenshot claim.
- Preserve Run 332's canonical 390×844 visual baseline and prior 40-route / 12-view evidence as the latest available baseline. Pixel/SSIM comparison and complete current-route HTTP sweep remain open.
- Evidence: [Run 333](`docs/gate0/evidence/run333-pr133-test-repair-live-d1-market-20261219.md`).


## Run 334 — fresh production screenshot capture — 2026-12-19T15:31:21+07:00

- Cloudflare Browser Rendering captured `https://biner.my.id/` at 390×844 mobile. PNG size 22,796 bytes; SHA-256 `57545693a6a419a0899d53931c0ff3ed0f5cb626c9dc950bd783e408a1f8245f`. Exact PNG bytes are embedded in [public-home-390-20261219.svg](evidence/public-home-390-20261219.svg).
- Screenshot capture does not expose the origin HTTP status; status remains **BELUM DIKETAHUI**. The Browser Rendering content endpoint was rate-limited (HTTP 429 from the Cloudflare API), which is not an origin response. The web reader also could not access the domain.
- Privacy/terms route status, valid MOU route, all public static asset statuses, 360/430/desktop screenshots, same-version historical screenshot and pixel/SSIM comparison remain **BELUM DIKETAHUI**.
- No public/auth source was changed. This is a partial visual baseline, not Gate 0 completion.
- Full evidence: [Run 334](evidence/run334-execution-evidence-20261219.md).


## Run 334 — three same-viewport public screenshots — 2026-12-19T15:35:40+07:00

Captured three public routes with Cloudflare Browser Rendering at the same 390×844 mobile viewport, deviceScaleFactor 1:
- Home `/`: PNG 22,796 bytes; SHA-256 `57545693a6a419a0899d53931c0ff3ed0f5cb626c9dc950bd783e408a1f8245f`.
- Privacy `/privacy`: PNG 850,986 bytes; SHA-256 `1ce3cd424e4d59126f9ca6761b03ce21c9a493afbba2e571f0afdb934d30f9f5`.
- Terms `/terms`: JPEG quality 65, 288,401 bytes; SHA-256 `e4e257b131df0059be07a9d85ca68d6d505fd5dfe989166b5b6be2c67d6f8726`.

The exact raster bytes are embedded in self-contained SVG evidence files:
- [Home](evidence/public-home-390-20261219.svg)
- [Privacy](evidence/public-privacy-390-20261219.svg)
- [Terms](evidence/public-terms-390-20261219.svg)

The screenshot endpoint did not expose origin HTTP status. Status/redirect/header checks, remaining public routes/assets, same-version historical baseline, and pixel/SSIM comparison remain BELUM DIKETAHUI. The Browser Rendering content endpoint was rate-limited by Cloudflare API (429); this is not an origin status. Public baseline is improved but incomplete. Full evidence: [Run 334 screenshot evidence](evidence/run334-public-screenshot-evidence.md).

 
## Run 334 continuation — privacy HTML capture — 2026-12-19T15:40:00+07:00

A single Cloudflare Browser Rendering `/content` request for `https://biner.my.id/privacy` succeeded and returned rendered HTML (title: `Kebijakan Privasi | BINER`; page language `id`; robots `index,follow`). The API response did not expose the origin HTTP status. A subsequent metadata-only request was rate-limited by Cloudflare API HTTP 429 (Ray ID `a6c51aed7cdf42ae-SJC`). This is not an origin status. The three screenshot captures remain the visual evidence; HTTP status/redirect/headers remain BELUM DIKETAHUI.

 
## Run 334 continuation — deployed Member UI source scoping and Top Up parity — 2026-12-19T15:42:30+07:00

The active v89 source map shows the authenticated Member render path overrides legacy prototype views with the Koin-specific 9-screen functions; those Koin-specific functions contain no `Rp`, `IDR` or `DATA CONTOH` strings. Legacy prototype functions remain in the bundle but are not selected by the Member role render map. Authenticated browser smoke testing is still BELUM DIKETAHUI.

Deployed v89 still exposes a selectable Top Up tab and a `Pratinjau Detail Top Up` button that opens a detail page; this differs from current main's disabled `Top Up Segera Hadir` placeholder and absent detail route. This is a production parity issue, not a public-page change. Full evidence: [Worker v89 source parity](evidence/run334-worker-v89-source-parity.md).



## Run 335 — fresh origin response metadata — 2026-12-19T15:54:47+07:00

- Cloudflare Browser Rendering snapshot of https://biner.my.id/ at viewport 390×844 returned page status 200, final URL https://biner.my.id/, title “Biner | BINER”.
- Response headers observed: content-type text/html; charset=utf-8; CSP present (default-src 'self'; frame-ancestors 'none'); X-Frame-Options DENY; X-Content-Type-Options nosniff; Referrer-Policy strict-origin-when-cross-origin; Permissions-Policy disables camera, microphone and geolocation.
- The snapshot returned 580,921 characters of rendered HTML and 3,119 characters of Markdown. No screenshot was captured in this request; Run 334's 390×844 screenshot/hash remains the latest raster evidence.
- Subsequent privacy/terms snapshot requests were rate-limited by Cloudflare Browser Rendering API (HTTP 429 from the API). This is not an origin response; their current origin status remains BELUM DIKETAHUI.
- Overall public baseline remains PARTIAL / NO-GO: homepage status verified, but privacy/terms status, complete route/asset status, remaining viewports, approved same-version comparison and pixel/SSIM remain open.


## Run 335 continuation — privacy origin response — 2026-12-19T16:08:37+07:00

- Cloudflare Browser Rendering /content for https://biner.my.id/privacy returned page status 200, final URL unchanged, title “Kebijakan Privasi | BINER”, HTML length 19,368 characters.
- Response headers: CSP present with script-src 'none' and frame-ancestors 'none'; X-Frame-Options DENY; X-Content-Type-Options nosniff; Referrer-Policy strict-origin-when-cross-origin; Permissions-Policy disables camera, microphone and geolocation.
- The subsequent /terms request was rate-limited by the Cloudflare Browser Rendering API (429); this is not an origin response. Terms status remains BELUM DIKETAHUI.
- Public baseline remains PARTIAL / NO-GO: home and privacy status verified 200; terms and full route/asset status, all viewports and approved same-version visual comparison remain incomplete.


## Run 335 continuation — terms origin response — 2026-12-19T16:09:17+07:00

- Cloudflare Browser Rendering /content for https://biner.my.id/terms returned page status 200, final URL unchanged, title “Syarat dan Ketentuan | BINER”, HTML length 19,794 characters.
- Response headers include restrictive CSP (script-src 'none', frame-ancestors 'none'), X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy strict-origin-when-cross-origin and Permissions-Policy.
- Canonical public routes now verified: /, /privacy and /terms all returned HTTP 200. Their existing Run 334 screenshots remain at the same 390×844 viewport; this run did not create new raster captures.
- Remaining public route/asset sweep, redirects/header matrix, 360/430/desktop captures, approved same-version historical comparison and quantitative pixel/SSIM remain incomplete. Public baseline remains PARTIAL / NO-GO.


## Run 337 — Browser Rendering route sweep attempt — 2026-12-19T17:30+07:00

- Cloudflare Browser Rendering content request for https://biner.my.id/ returned HTTP 200, final URL unchanged, title “Biner | BINER”, Content-Type text/html, Cache-Control no-store, and CSP with frame-ancestors 'none'.
- Parallel requests for /index.html, /privacy, /privacy-policy, /terms, /terms-of-service, /manifest.webmanifest, /favicon.svg, /admin, /admin/login, /owner, /owner/login, a synthetic /mou/{uuid}, and an unknown route were rate-limited by Browser Rendering API with HTTP 429. These are API rate-limit responses, not origin route status; no status is inferred for those routes.
- Retry the remaining routes sequentially when the Browser Rendering rate limit clears. Existing 390×844 screenshot baseline and prior HTTP 200 evidence for /, /privacy and /terms remain the current baseline; full viewport comparison is still incomplete.


## Run 340 — external route probe result (2026-12-19)

A fresh web-renderer probe could not access these URLs: `/`, `/privacy`, `/terms`, `/login`, and `/register`. The tool returned “URL is not accessible via this tool”; this is a renderer access failure, not evidence that the origin is down. No HTTP status, page content, screenshot or visual result is inferred from these attempts.

The earlier Cloudflare Browser Rendering sweep still has HTTP 200 evidence for the canonical public routes at 390×844, but the complete route/asset sweep and remaining viewport captures remain outstanding. Public baseline status: **PARTIAL / NO-GO**.


## Run 340 — 360×844 Browser Rendering retry

- A fresh Cloudflare Browser Rendering request for `https://biner.my.id/` at mobile viewport 360×844 was attempted.
- Browser Rendering returned HTTP 429 / `Rate limit exceeded`; no screenshot or rendered HTML was produced.
- This is a tooling quota/access limitation, not an origin HTTP failure. No route status or visual result is inferred.
- Existing 390×844 screenshots remain the only current viewport evidence. 360×844, 430×932 and desktop captures remain incomplete; public baseline stays PARTIAL / NO-GO.

## Run 342 — public route probe remains unverified

- Fresh probes for `https://biner.my.id/`, `/privacy`, and `/terms` returned no HTTP response: the web renderer reported URL inaccessible and container `curl` failed DNS resolution. This is a tooling/network failure, not evidence of an origin outage.
- No new status code, response body, screenshot, SHA-256 screenshot evidence or visual comparison is claimed.
- Prior 390×844 Browser Rendering evidence remains the last verified screenshot baseline. 360×844, 430×932, desktop and complete route/asset smoke coverage remain incomplete.
- Public baseline remains PARTIAL / NO-GO. Approved public pages were not changed.



## Run 343 — public baseline refresh (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- Browser Rendering observed `https://biner.my.id/` returning HTTP 200; final URL unchanged; title `Biner | BINER`; response date 2026-12-19T15:29:49Z.
- Attempts to inspect `/privacy` and `/terms` were rate-limited by the Browser Rendering API (HTTP 429). These are not origin HTTP results and remain **BELUM DIKETAHUI** for this run.
- No screenshot was captured in this run. Prior 390×844 baseline screenshot remains the reference; current same-viewport screenshot/visual-diff completion remains pending.
- No public route or asset was changed. Evidence: `evidence/run343-live-worker-source-map-d1-public-20261219.md`.


## Run 344 — 360×844 screenshot

- Browser Rendering captured `/` at 360×844, deviceScaleFactor 1, full-page JPEG.
- Evidence: `evidence/public/run344-home-360x844-20261219.jpg`; 6179 bytes; SHA-256 `48d93f95b1891784cb1978aa0080ae354b521c1d58a99c65616638a037be98ef`.
- Screenshot endpoint did not expose origin status. Previous Run343 root HTTP 200 remains last successful status; fresh web/curl probes failed before origin HTTP.
- 430×932 and desktop captures, complete route/asset sweep and quantitative same-version pixel/SSIM comparison remain open. Public baseline remains PARTIAL / NO-GO.


## Run 344 supplemental — 430×932 screenshot

- Browser Rendering captured `/` at 430×932, deviceScaleFactor 1, full-page JPEG. Evidence: `evidence/public/run344-home-430x932-20261219.jpg`; 6619 bytes; SHA-256 `59adea573a42b8e105f895e53190f2536074059bbb76a56fa346b72b5f681d09`.
- Desktop 1440×900 attempt returned Browser Rendering API 429 with retry-after 10 seconds; no origin status is inferred. Desktop capture and quantitative same-version visual comparison remain open.


## Run 344 supplemental — desktop 1440×900 screenshot

- Browser Rendering captured `/` at 1440×900, deviceScaleFactor 1, full-page JPEG. Evidence: `evidence/public/run344-home-1440x900-20261219.jpg`; 15499 bytes; SHA-256 `ce0ba044a41a5363390277338b595cdec4c0356e52c12bf87bd9f32e8e24a0f8`.
- Viewport evidence now covers 360×844, prior 390×844, 430×932 and desktop 1440×900. Full public route/asset sweep and quantitative same-version pixel/SSIM comparison remain open.


## Run 344 supplemental — Admin/Owner route reachability

Cloudflare Browser Rendering /content at 390×844 returned origin HTTP 200 for `/admin/login`, `/owner/login`, and `/admin`; final URLs were unchanged and title was `Biner | BINER`. This proves unauthenticated route reachability only, not authenticated access. `/index.html` and `/owner` probes were rate-limited at the Browser Rendering API (429; retry-after 10 seconds), so their origin status remains BELUM DIKETAHUI. See `evidence/run344-public-auth-route-status.md`.


## Run 344 follow-up — Owner portal route status

- `/owner` now has fresh origin HTTP 200 evidence from Browser Rendering /content at 390×844; final URL unchanged, title `Biner | BINER`. This proves shell reachability only, not authenticated Owner access.
- `/index.html` retry was Browser Rendering API 429; prior route inventory evidence remains the last successful status for that alias.


## Run 344 supplemental — legal route aliases

- Browser Rendering /content at 390×844 returned HTTP 200 for `/privacy-policy` (title `Kebijakan Privasi | BINER`) and `/terms-of-service` (title `Syarat dan Ketentuan | BINER`), final URLs unchanged.
- A fresh `/index.html` retry was API-rate-limited (429); no origin status inferred. See `evidence/run344-public-legal-route-status.md`.
