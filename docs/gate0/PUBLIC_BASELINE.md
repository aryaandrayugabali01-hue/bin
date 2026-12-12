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

**Baseline reference:** main `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; Worker active version `921bb7a3-0e26-43e5-8f6b-85911d1364c7`.  
**Inspection mode:** source inventory + live Cloudflare Browser Rendering HTTP/content checks + fixed-viewport production screenshots. No public page changes made.

## Route inventory from `src/index.js`

| Route | Source behavior | HTTP smoke status | Notes |
|---|---|---|---|
| `/` | Serves `APP_HTML`; unauthenticated render chooses `publicLandingView()` | **200** | Live Browser Rendering content: title `Biner | BINER`; 637,268 HTML characters at 1440×1000. Chrome 152 desktop/mobile screenshots stored below. |
| `/index.html` | Same application shell as root | **200** | Live Browser Rendering content: title `Biner | BINER`; 637,268 HTML characters at 1440×1000. |
| `/privacy` | `renderLegalPage('privacy')` | **200** | Live Browser Rendering content: title `Kebijakan Privasi | BINER`; 19,368 HTML characters at 1440×1000. |
| `/privacy-policy` | Alias to privacy page | **200** | Live Browser Rendering content: title `Kebijakan Privasi | BINER`; 19,368 HTML characters at 1440×1000. Chrome 152 full-page screenshot stored below. |
| `/terms` | `renderLegalPage('terms')` | **200** | Live Browser Rendering content: title `Syarat dan Ketentuan | BINER`; 19,794 HTML characters at 1440×1000. |
| `/terms-of-service` | Alias to terms page | **200** | Live Browser Rendering content: title `Syarat dan Ketentuan | BINER`; 19,794 HTML characters at 1440×1000. Chrome 152 desktop/mobile screenshots stored below. |
| `/mou/:uuid` | Reads MOU by UUID and renders public signature/status view | BELUM DIKETAHUI | Tokenized document route; response sets noindex/nofollow. |
| `/manifest.webmanifest` | Returns application manifest | **200** | Live Browser Rendering content returned the Biner web manifest (`name=Biner`, `short_name=BINER`, `start_url=/`, `display=standalone`). |
| `/favicon.svg` | Redirects to BINER favicon WebP | **Source 301 → final 200** | Browser navigation resolved to the favicon image; Browser Rendering exposed final 200, while source explicitly uses `Response.redirect(..., 301)`. Redirect response was not separately captured. |
| `/admin/login` | Serves shared application shell; Admin auth UI is client-rendered | BELUM DIKETAHUI | Authentication surface; preserve. |
| `/owner/login` | Serves shared application shell; Owner auth UI is client-rendered | BELUM DIKETAHUI | Authentication surface; preserve. |
| `/admin` | Serves shared application shell | BELUM DIKETAHUI | |
| `/owner` | Serves shared application shell | BELUM DIKETAHUI | |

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
| Baseline screenshot for landing at a recorded viewport/device | **PASS** — 1440×1000 desktop + 390×844 mobile, Chrome 152, DPR 1; hashes recorded below |
| Privacy screenshot | **PASS** — 1440×2570 full-page desktop, Chrome 152, DPR 1; hash recorded below |
| Terms screenshot | **PASS** — 1440×1000 desktop + 390×844 mobile, Chrome 152, DPR 1; hashes recorded below |
| Admin/Owner auth screenshot at same viewport | BELUM DIKETAHUI |
| Screenshot SHA-256 | **PASS** — decoded JPEG SHA-256 recorded for all five current captures |
| Pixel/visual diff method | **NOT RUN** — no matching historical approved-release screenshot for same-route comparison |
| Viewport metadata (CSS px, DPR, browser) | **PASS** — Chrome/152.0.7977.64, CDP 1.3, V8 15.2.124.18; DPR 1; 1440×1000 and 390×844 |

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
