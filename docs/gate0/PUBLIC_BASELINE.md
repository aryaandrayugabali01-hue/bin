# Public Baseline

**Baseline reference:** main `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; Worker active version `921bb7a3-0e26-43e5-8f6b-85911d1364c7`.  
**Inspection mode:** source inventory and attempted public URL inspection only. No public page changes made.

## Route inventory from `src/index.js`

| Route | Source behavior | HTTP smoke status | Notes |
|---|---|---|---|
| `/` | Serves `APP_HTML`; unauthenticated render chooses `publicLandingView()` | BELUM DIKETAHUI | Live browser fetch was not completed. |
| `/index.html` | Same application shell as root | BELUM DIKETAHUI | |
| `/privacy` | `renderLegalPage('privacy')` | BELUM DIKETAHUI | Source response is 200. |
| `/privacy-policy` | Alias to privacy page | BELUM DIKETAHUI | Source response is 200. |
| `/terms` | `renderLegalPage('terms')` | BELUM DIKETAHUI | Source response is 200. |
| `/terms-of-service` | Alias to terms page | BELUM DIKETAHUI | Source response is 200. |
| `/mou/:uuid` | Reads MOU by UUID and renders public signature/status view | BELUM DIKETAHUI | Tokenized document route; response sets noindex/nofollow. |
| `/manifest.webmanifest` | Returns application manifest | BELUM DIKETAHUI | |
| `/favicon.svg` | Redirects to BINER favicon WebP | BELUM DIKETAHUI | |
| `/admin/login` | Serves shared application shell; Admin auth UI is client-rendered | BELUM DIKETAHUI | Authentication surface; preserve. |
| `/owner/login` | Serves shared application shell; Owner auth UI is client-rendered | BELUM DIKETAHUI | Authentication surface; preserve. |
| `/admin` | Serves shared application shell | BELUM DIKETAHUI | |
| `/owner` | Serves shared application shell | BELUM DIKETAHUI | |

Static logo/brand/core assets are served from Worker asset maps. Their complete route list and public HTTP status were not independently smoke-tested; BELUM DIKETAHUI.

## Source ownership

- `src/index.js`: request router, application shell response, static asset dispatch, public/legal/MOU route branching.
- `src/ui.js`: client-side `render()`, `publicLandingView()`, `authView()`, role portals and Member pages.
- `src/public-shell.js`: public header/footer markup and public/auth shell CSS.
- `src/legal-pages.js`: public legal document rendering.
- `src/mou-template.js`: public MOU signing template/client logic.
- `src/brand-assets.js` and Worker asset maps: logos and static image ownership (exact complete asset map not reproduced here).

## Frozen public/auth baseline

The approved public pages and auth pages remain frozen. This audit branch contains documentation only. No source file or public route was changed. The latest main change before this audit was to Admin Winrate UI; the latest production deployment is Worker version ID above.

The repository's `src/public-shell.js` footer still contains earlier digital-asset/trading ecosystem wording. This differs from the new Koin-only Member product definition in the authoritative ZIP. It is recorded as documentation/product messaging drift, not changed here because public pages are owner-approved and frozen.

The root-level repository README also has an older asset-wallet trading description. The ZIP's root README supersedes that historical description for current work instructions; this audit did not edit the repository README.

## Screenshot and visual comparison requirements

| Required evidence | Result |
|---|---|
| Baseline screenshot for landing at a recorded viewport/device | BELUM DIKETAHUI |
| Privacy screenshot | BELUM DIKETAHUI |
| Terms screenshot | BELUM DIKETAHUI |
| Admin/Owner auth screenshot at same viewport | BELUM DIKETAHUI |
| Screenshot SHA-256 | Not available; no screenshot captured |
| Pixel/visual diff method | Not run; no baseline image captured |
| Viewport metadata (CSS px, DPR, browser) | BELUM DIKETAHUI |

The uploaded visual reference/mockups are design references, not production screenshots, and must not be used as the baseline image for this table.

## HTTP smoke attempt

External inspection of `https://biner.my.id/`, `/privacy` and `/terms` did not return usable HTTP evidence in the current browser inspection environment (internal open error). Do not interpret that tool error as a site failure or success. All route status cells therefore remain BELUM DIKETAHUI until an actual HTTP/browser smoke test is completed.

## Acceptance gap

The public baseline is NOT complete because route HTTP statuses, browser screenshots, viewport/device metadata, screenshot hashes and visual comparisons are missing. Do not modify public/auth source to compensate for missing evidence.

## HTTP smoke re-attempt — 2026-12-11T03:32:41.735+07:00

A fresh command-line attempt was made for /, /login, /register, /terms, /privacy, /help, /api/health, /api/config, /robots.txt, and /sitemap.xml on https://biner.my.id. The execution environment returned DNS resolution error Could not resolve host: biner.my.id for every request; curl reported transport result 000 and received no HTTP response. This is an inspection-environment/network limitation, not evidence of a site-side HTTP failure or success.

Consequently all HTTP status cells remain BELUM DIKETAHUI. No screenshot was captured; viewport, DPR, browser version, screenshot SHA-256 and visual-diff evidence remain BELUM DIKETAHUI. Public/auth pages remain unchanged.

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
