# PUBLIC_BASELINE.md — Gate 0

**Tanggal audit:** 2026-12-24  
**Timestamp:** 2026-12-24T04:35:00+07:00 (Asia/Jakarta)  
**Auditor:** BINER Gate 0 execution  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Branch:** `audit/gate0-v11`  
**Production source baseline:** main `242fe22363af465aa926dbb27acfd1e89f68d711`  
**Worker:** `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic  
**Domain:** `https://biner.my.id`

## 1. Baseline halaman publik

Source ownership was inspected in `src/index.js`, `src/ui.js`, `src/legal-pages.js`, and the three static asset modules. Runtime HTTP status and screenshot capture were not available in this run; values are deliberately marked BELUM DIKETAHUI rather than inferred from source responses.

| Route/URL | Source-declared behavior | Runtime status | Screenshot file | Viewport/device | Catatan |
|---|---|---|---|---|---|
| `/` | `APP_HTML`, public landing when unauthenticated | 200 (Run 478 Browser Rendering) | `run465-public-root-loaded-1440x900.svg`; `run465-public-root-loaded-390x844.svg` | 1440×900 and 390×844, DPR 1 | `src/index.js`, `src/ui.js`; title Biner | BINER |
| `/index.html` | `APP_HTML` | 200 (Run 478 Browser Rendering) | BELUM ADA | BELUM DIKETAHUI | Shared app entry |
| `/admin` | `APP_HTML`, Admin portal selected by path | 200 (Run 478 Browser Rendering) | BELUM ADA | BELUM DIKETAHUI | Auth/shared entry |
| `/owner` | `APP_HTML`, Owner portal selected by path | 200 (Run 478 Browser Rendering) | BELUM ADA | BELUM DIKETAHUI | Auth/shared entry |
| `/admin/login` | `APP_HTML` | 200 | docs/gate0/screenshots/run465-admin-login-1440x900.svg | 1440x900, DPR 1 | Auth route; title Admin Login | Biner; password input rendered |
| `/owner/login` | `APP_HTML` | 200 | docs/gate0/screenshots/run465-owner-login-1440x900.svg | 1440x900, DPR 1 | Auth route; title Owner Login | Biner; password input rendered |
| `/privacy` | Legal privacy HTML | 200 | docs/gate0/screenshots/run465-public-privacy-1440x900.svg | 1440x900, DPR 1 | `src/legal-pages.js` |
| `/privacy-policy` | Legal privacy HTML alias | 200 (Run 478 Browser Rendering) | BELUM ADA | BELUM DIKETAHUI | `src/legal-pages.js` |
| `/terms` | Legal terms HTML | 200 | docs/gate0/screenshots/run465-public-terms-1440x900.svg | 1440x900, DPR 1 | `src/legal-pages.js` |
| `/terms-of-service` | Legal terms HTML alias | 200 (Run 478 Browser Rendering) | BELUM ADA | BELUM DIKETAHUI | `src/legal-pages.js` |
| `/favicon.svg` | 301 redirect to `/brand/biner-favicon.webp` | 200 final after redirect (Run 478) | BELUM ADA | BELUM DIKETAHUI | Source-declared redirect |
| `/manifest.webmanifest` | Web app manifest | 200 (Run 478 Browser Rendering) | BELUM ADA | BELUM DIKETAHUI | Source-declared 200 |
| `/mou/{uuid}` | 410 retired route | 410 (Run 478 Browser Rendering) | BELUM ADA | BELUM DIKETAHUI | Source-declared 410; not a public content page |
| `/not-found` | Unknown route | 404 (Run 478 Browser Rendering) | BELUM ADA | BELUM DIKETAHUI | Negative-route smoke test |
| Static asset paths | Resolved from `STATIC_ASSETS_BRAND`, `STATIC_ASSETS_CORE`, `STATIC_ASSETS_EXTRA` | BELUM DIKETAHUI | BELUM ADA | BELUM DIKETAHUI | Individual asset path inventory and smoke coverage remain open |

## Run 481 — Run478 route-status evidence

The last successful Browser Rendering route smoke run (2026-12-24T18:37:44.481+07:00) returned HTTP 200 for `/`, `/index.html`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/admin`, `/owner`, `/admin/login`, `/owner/login`, `/favicon.svg` (final 200 after redirect), and `/manifest.webmanifest`; `/mou/{uuid}` returned 410 and `/not-found` returned 404. Public GET APIs `/api/health`, `/api/config`, and `/api/market` returned 200. A later Run481 web retrieval attempt did not return an HTTP status; this does not supersede the successful Browser Rendering evidence or prove downtime.

## 2. Hash dan bukti

| File screenshot/evidence | SHA-256 | Waktu pengambilan | Catatan |
|---|---|---|---|
| Eight persisted Run465 SVG screenshot artifacts | Verified SHA-256 values added in Run 481 | 2026-12-24 | See screenshot inventory below |
| `src/index.js` source blob | `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` | 2026-12-24 | Source identity, not screenshot hash |
| `src/ui.js` source blob | `bb73f7d4692acde9a56854ede8ba950310c8e3b9` | 2026-12-24 | Shared UI source identity |

## 3. Hasil regresi

| Route | Sebelum | Setelah audit non-destruktif | Sama? | Bukti/perbedaan |
|---|---|---|---|---|
| All public routes | BELUM DIKETAHUI | BELUM DIKETAHUI | BELUM DIKETAHUI | Same-viewport screenshots and HTTP smoke test not captured |

## 4. Source ownership and protection

- Public/app shell: `src/index.js` serves `APP_HTML` from `src/ui.js`.
- Legal pages: `src/legal-pages.js`.
- Brand/core/extra assets: `src/static-assets-brand.js`, `src/static-assets-core.js`, `src/static-assets-extra.js`.
- `src/ui.js` is shared by public landing, auth, Member, Admin, and Owner portals. Changes to this file require explicit public/auth regression proof.
- Approved public pages remain frozen. No public/auth source file was changed in production during this run.

## 5. Keputusan proteksi

- [ ] Public route runtime baseline recorded.
- [ ] Same-viewport screenshots and SHA-256 evidence recorded.
- [x] Source ownership mapped.
- [x] No production public-page change made.
- [ ] Visual before/after comparison completed.

## 6. Persetujuan Gate 0

**Status:** NO-GO  
**Alasan:** HTTP smoke tests, screenshots, screenshot hashes, and same-device visual comparison remain BELUM DIKETAHUI.  
**Timestamp:** 2026-12-24T04:35:00+07:00


## Run 462 runtime retrieval attempt — 2026-12-24T05:24:46+07:00

A read-only HTTP smoke attempt was made against the existing domain for /, /robots.txt, /sitemap.xml, /login, /api/health, /api/config and /api/market. All returned curl status 000 because the execution environment could not resolve biner.my.id (curl exit 6, DNS resolution failure). The web retrieval service also returned an internal retrieval error for https://biner.my.id/.

This is an environment/network retrieval blocker, not evidence that the production site is down. Runtime HTTP status, screenshot capture, screenshot SHA-256 and same-viewport comparison remain BELUM DIKETAHUI. Source route ownership remains as recorded above. No production resource was modified.


## Run 462 production-source and public-copy correction

The deployed Worker v89 source identity is commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f. The route handler at that commit confirms the same public page paths listed above: /, /index.html, /admin, /owner, /admin/login, /owner/login, /privacy, /privacy-policy, /terms, /terms-of-service, /favicon.svg, /manifest.webmanifest, and /mou/{uuid}; static asset paths are served from the three asset maps.

The current main and deployed-v89 src/index.js, src/ui.js and src/koin-engine.js blobs differ. The public baseline source identity must therefore be recorded against v89 commit 2b416… until a new deployment is accepted. The source map for v89 was previously matched to that commit in Run 459.

Source-only content risk: deployed legal pages still describe wallet, deposit, withdrawal, exchange and sandbox trading concepts. The public pages remain frozen under the current authority; this is recorded as a review risk, not changed in this audit. Runtime HTTP and screenshot capture remain blocked by DNS resolution failure in this execution environment.


## Run 463 domain and HTTP retrieval recheck — 2026-12-24T06:22:16+07:00

Cloudflare control-plane checks:
- Zone `biner.my.id` exists and is `active`, not paused.
- Worker architecture confirms the custom domain `biner.my.id` is enabled for Worker `biner`.
- Read-only DNS record listing returned a Worker-generated proxied AAAA record `100::` and a TXT verification record. No DNS record was changed.

Runtime retrieval attempts:
- Local `getent ahosts biner.my.id` returned no address.
- `curl -I -L https://biner.my.id/` and `curl https://biner.my.id/robots.txt` failed with exit 6, HTTP 000, due to hostname resolution failure in this execution environment.
- Web retrieval for `/`, `/robots.txt`, `/sitemap.xml`, `/privacy`, and `/terms` returned internal retrieval errors.

These failures are limitations of the available retrieval environment and are **not evidence that the production site is down**. Cloudflare zone and Worker custom-domain configuration are verified, but runtime HTTP status, browser screenshots, screenshot SHA-256, and same-viewport visual comparison remain **BELUM DIKETAHUI**. Public baseline remains NO-GO.

## Run 464 public HTTP capture retry — 2026-12-24

Direct web open of `https://biner.my.id/` was retried in this run and returned a web access error. This is not an HTTP response and does not prove the site is down. Current HTTP status, response headers, screenshots, screenshot SHA-256, and same-viewport visual comparison remain BELUM DIKETAHUI from this capture environment. Earlier route-status evidence from Run 445 is retained as historical, not treated as a fresh Run 464 baseline.

No public route or component was changed.


## Run 465 browser baseline — 2026-12-24T08:40:43.350+07:00 (Asia/Jakarta)

Capture method: Cloudflare Browser Rendering, Chromium, production URL, JavaScript enabled, viewport 1440×900, deviceScaleFactor 1, waitUntil domcontentloaded. Content endpoint supplied HTTP response status and final URL. Screenshot is stored as an SVG wrapper with the original PNG embedded as a data URI so the audit branch keeps the binary pixels intact.

| Route | HTTP | Title | Response evidence |
|---|---:|---|---|
| / | 200 | Biner | BINER | CF-Ray a6ebe0479d05e9b7-DTW; content length 570802 bytes |
| /privacy | 200 | Kebijakan Privasi | BINER | CF-Ray a6ebe2610b28228b-SJC; content length 19368 bytes |
| /terms | 200 | Syarat dan Ketentuan | BINER | CF-Ray a6ebe2b2cf737a92-DTW; content length 19794 bytes |

Desktop root screenshot: docs/gate0/screenshots/run465-public-root-loaded-1440x900.svg. Underlying PNG SHA-256: 78a7cb561f6cf782abd28af45279363371dd566d74f5f695bbe2c212446b9b75. GitHub commit: ca6437aae5d7e0b85d1e9d6094a9ef72533682ab. Screenshot file was re-fetched successfully from the audit branch after creation.

The root HTML still advertises “BINER digital asset wallet and trading platform” in its public meta description. This is recorded as the existing frozen public baseline; no public/auth source was modified. /admin/login and /owner/login, mobile screenshot, and quantitative pixel/SSIM comparison remain pending.


## Run 465 screenshot and route-status completion — 2026-12-24T08:43:19.371+07:00

Three desktop baseline screenshots are now stored on this audit branch at the same 1440x900 viewport and DPR 1:

| Route | Screenshot artifact | SHA-256 of embedded PNG |
|---|---|---|
| / | docs/gate0/screenshots/run465-public-root-loaded-1440x900.svg | 78a7cb561f6cf782abd28af45279363371dd566d74f5f695bbe2c212446b9b75 |
| /privacy | docs/gate0/screenshots/run465-public-privacy-1440x900.svg | b83d344fff49edf3acf2555e3ed2de43ebdd14041218f05112108e9e43efc830 |
| /terms | docs/gate0/screenshots/run465-public-terms-1440x900.svg | f53886a0e36d555cc39ebb97cbdc75dde7d5250c147721b85b442845f3676cbe |

Additional Browser Rendering status checks:
- /admin/login returned HTTP 200, final URL unchanged, CF-Ray a6ebe74468ba5e03-LAX. Title remained Biner | BINER and HTML length matched the root shell, so actual Admin login rendering still needs a selector/screenshot check.
- /owner/login returned HTTP 200, title Owner Login | Biner, CF-Ray a6ebe77fb868dfa4-DTW; HTML includes Owner and a password input.
- The three screenshots are audit-only files. No public or auth page source was modified.

Remaining public-baseline gaps: /index.html, /admin, /owner, /privacy-policy, /terms-of-service, /favicon.svg, /manifest.webmanifest, /mou/{uuid}, static assets, route-specific Admin login rendering, mobile viewport, and pixel/SSIM comparison. Gate 0 remains NO-GO until the complete route matrix and visual comparison are evidenced.


### Run 465 Admin login screenshot — 2026-12-24T08:44:15.035+07:00

- Browser Rendering route: /admin/login, HTTP 200, title Admin Login | Biner, password input present after waiting for the password selector.
- Screenshot: docs/gate0/screenshots/run465-admin-login-1440x900.svg, viewport 1440x900, DPR 1.
- Underlying PNG SHA-256: f82ea715bbd5dfd8ebe2b3cb4961d2c2a9e0c99fddd6fd939b38b20303db783d.
- GitHub audit commit: 167e12c1413eb2404fabf9331eab74e9d7cfeda0.
### Run 465 Owner login screenshot — 2026-12-24T08:44:46.378+07:00

- Browser Rendering route: /owner/login, HTTP 200, title Owner Login | Biner, password input present.
- Screenshot: docs/gate0/screenshots/run465-owner-login-1440x900.svg, viewport 1440x900, DPR 1.
- Underlying PNG SHA-256: 8c392d3aa99a5bd5ed294d8c4d80287db8821bf6590cbd62f17f9cd17d9ed001.
- GitHub audit commit: ba35f2bd8e76b94e5f98eed8ba2e082d6b2af8b8.
## Run 465 complete canonical route matrix — 2026-12-24T08:47:52.911+07:00

Cloudflare Browser Run / Playwright navigated the routes directly and recorded final response status and title:

| Route | HTTP | Title / final URL |
|---|---:|---|
| / | 200 | Biner | BINER |
| /index.html | 200 | Biner | BINER |
| /admin | 200 | Biner | BINER (SPA shell) |
| /owner | 200 | Biner | BINER (SPA shell) |
| /admin/login | 200 | Admin Login | Biner (password selector present after wait) |
| /owner/login | 200 | Owner Login | Biner (password selector present after wait) |
| /privacy | 200 | Kebijakan Privasi | BINER |
| /privacy-policy | 200 | Kebijakan Privasi | BINER |
| /terms | 200 | Syarat dan Ketentuan | BINER |
| /terms-of-service | 200 | Syarat dan Ketentuan | BINER |
| /favicon.svg | 200 | Redirects to /brand/biner-favicon.webp |
| /manifest.webmanifest | 200 | Manifest response |
| /robots.txt | 200 | Robots response |
| /sitemap.xml | 404 | No sitemap response |
| /mou/00000000-0000-0000-0000-000000000000 | 410 | Retired route |
| /brand/biner-favicon.webp | 200 | Favicon asset |

Source-declared static asset inventory (HTTP status not yet individually verified): /brand/biner-logo-dark.webp, /brand/biner-logo-dark-wide.webp, /brand/biner-logo-light.webp, /brand/biner-logo-light-wide.webp; /coins/bnb.svg, /coins/btc.svg, /coins/eth.svg, /coins/paxg.svg, /coins/sol.svg, /coins/usdt.svg, /coins/xrp.svg; /hero/02-alternative-transactions.webp, /hero/03-expert-support.webp, /hero/1795070629700.webp, /hero/1795070738028.webp, /hero/biner-landing-cta.svg, /hero/biner-landing-hero.svg, /hero/biner-landing-promo.svg, /hero/biner-market-workspace.webp; /run-block/assets/list-hover.svg, /run-block/assets/list.svg.

Mobile root screenshot: docs/gate0/screenshots/run465-public-root-loaded-390x844.svg, viewport 390x844, isMobile=true, hasTouch=true, DPR 1; underlying PNG SHA-256 2f693f0db3a703c9d9c949c7d6cc4e8826745bfebb271e07c4a9a100422406d9; commit 4e42ded9b881f2215ccd57621715b1775440695f.

Desktop screenshot hashes and artifacts are listed above. Static asset HTTP verification and before/after pixel/SSIM comparison remain pending. Sitemap 404 is a recorded existing public baseline result, not modified in this run.


## Run 465 source-declared static asset HTTP verification — 2026-12-24T08:48:52.540+07:00

Browser Run / Playwright same-origin GET verified all 22 source-declared static assets returned HTTP 200:
- Brand (5/5): biner-favicon.webp, biner-logo-dark.webp, biner-logo-dark-wide.webp, biner-logo-light.webp, biner-logo-light-wide.webp.
- Coin icons (7/7): bnb.svg, btc.svg, eth.svg, paxg.svg, sol.svg, usdt.svg, xrp.svg.
- Hero/landing assets (8/8): 02-alternative-transactions.webp, 03-expert-support.webp, 1795070629700.webp, 1795070738028.webp, biner-landing-cta.svg, biner-landing-hero.svg, biner-landing-promo.svg, biner-market-workspace.webp.
- Run-block assets (2/2): list-hover.svg, list.svg.

Content types were consistent with image/webp or image/svg+xml. No source or production asset was modified. Combined with the 16 route probes above, the known public route/static asset matrix is now verified. Remaining work is route-specific screenshots for all routes only if required, mobile viewport coverage beyond the root, and before/after pixel/SSIM comparison.
## Run 465 fully rendered root screenshot correction — 2026-12-24T08:51:52.268+07:00

The first root captures were taken after domcontentloaded only and showed the loading spinner. They are retained as diagnostic loading-state artifacts but are superseded as the public baseline by the fully rendered captures below. The final captures wait for the public app shell and an additional 3 seconds.

| Viewport | Final screenshot artifact | SHA-256 of embedded PNG | Commit |
|---|---|---|---|
| Desktop 1440x900, DPR 1 | docs/gate0/screenshots/run465-public-root-loaded-1440x900.svg | 78a7cb561f6cf782abd28af45279363371dd566d74f5f695bbe2c212446b9b75 | ca6437aae5d7e0b85d1e9d6094a9ef72533682ab |
| Mobile 390x844, mobile/touch, DPR 1 | docs/gate0/screenshots/run465-public-root-loaded-390x844.svg | 2f693f0db3a703c9d9c949c7d6cc4e8826745bfebb271e07c4a9a100422406d9 | 4e42ded9b881f2215ccd57621715b1775440695f |

Rendered public root visibly promotes a digital-asset wallet, market prices, trading, leverage and Long/Short features. This conflicts in product description with the current BINER Member closed-loop non-cash game contract. The public pages are frozen by BOS authority; this is recorded as a critical scope/brand risk and no public page was changed. Whether the public trading marketing site is a separate product scope or must later be reconciled is BELUM DIKETAHUI.


## Run 466 — source-level public/auth parity verification — 2026-12-24T08:56:18+07:00

Compared the deployed-v89 source snapshot with current main and the PR #161 candidate. The deployed-v89 source commit is `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; current main is `242fe22363af465aa926dbb27acfd1e89f68d711`; PR #161 head is `c689cc453851ceef7daeade857dc12f03a1a0ae4`.

- `src/public-shell.js` is byte-identical across deployed v89, current main and PR #161 (Git blob `6434c250fd31318fcda08d19b8545d2073522eec`).
- `src/legal-pages.js` is byte-identical across all three (Git blob `83f212262ac46d6ccbe3fa48a3a26c7503663d6c`).
- `src/static-assets-brand.js` is byte-identical across all three (Git blob `1ae4a61cbf8c526575f171e942a1ca11b60cb463`).
- `src/ui.js` differs as a whole because Member code changed, but `isPublicLandingRoute`, `publicLandingView`, and `authView` are identical between deployed v89, current main and PR #161. Their FNV-1a 64-bit source fingerprints are respectively `0c8c6512db18c87e`, `c86f8382e1191fbb`, and `891c9f702ec73680`.
- The `render()` unauthenticated public/auth branch, extracted from `if(!state.user){` through the start of the authenticated branch, is identical across the three snapshots (466 characters; FNV-1a 64-bit `b8027b49554935d4`).
- Current main `src/ui.js` blob is `bb73f7d4692acde9a56854ede8ba950310c8e3b9`; deployed-v89 blob is `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65`; PR #161 blob is `42b3d2f8747b9b93508dbcd46ce85c9874f9f02c`.

Result: source-level public/auth rendering parity is verified for the compared source blocks and shared files. The whole Member UI file is not identical, by design. Pixel/SSIM comparison of screenshots and the remaining 360/430 viewport captures are still pending; this does not close the visual baseline item. No public source, screenshot, Worker or production resource was changed.


### Run 469 — live public probe result

A fresh public lookup for `site:biner.my.id BINER Member` returned no indexed results. Direct web open of `https://biner.my.id` was inaccessible. Container HTTP probes for `/`, `/robots.txt`, `/sitemap.xml`, `/favicon.ico`, `/login`, `/register`, `/member` and `/api/health` failed DNS resolution (curl exit 6, HTTP 000).

This is a network/tool limitation and does not prove the production domain is down. Current public HTTP status remains **BELUM DIKETAHUI** in this execution. Existing screenshot and source-block parity evidence remain unchanged. Remaining 360/430 viewport capture and pixel/SSIM comparison are still open. No public route or page was changed.

## Run 471 — fresh public-domain retrieval attempt — 2026-12-24T11:26:12+07:00

A fresh web retrieval was attempted for the existing public domain:
- `https://biner.my.id/`
- `https://biner.my.id/robots.txt`
- `https://biner.my.id/sitemap.xml`
- `https://biner.my.id/privacy`
- `https://biner.my.id/terms`

The retrieval tool returned an internal inaccessible-URL error for all five URLs. This is not an HTTP response and does not establish a 4xx/5xx status or site downtime. Current HTTP status from this run is **BELUM DIKETAHUI**. Existing Browser Run route probes, static-asset checks and run465 screenshots remain the available evidence. No public page or route was changed.

## Run 472 — public HTTP retrieval recheck — 2026-12-24T12:34:21.709+07:00 (Asia/Jakarta; UTC 2026-12-24T05:34:21.709Z)

A fresh read-only curl probe was run for /, /robots.txt, /sitemap.xml, /privacy, /terms, /api/health, and /api/config using curl -L --max-time 12. Every request returned curl HTTP 000, exit code 6, with Could not resolve host: biner.my.id. A fresh web open of https://biner.my.id/ returned an internal retrieval error.

Cloudflare Worker architecture still reports the custom domain biner.my.id enabled on Worker biner. The DNS/retrieval failure is therefore an execution-environment resolution limitation, not proof that production is down. Runtime HTTP status remains BELUM DIKETAHUI. No new screenshot, screenshot SHA-256, same-viewport visual diff or SSIM evidence was captured. Existing committed screenshot evidence and source ownership map are unchanged. No public/auth source or production resource was changed.



## Run 473 — public-domain retrieval retry — 2026-12-24T13:27:59+07:00

A fresh public web search for `site:biner.my.id BINER` returned no indexed results. A direct web open of `https://biner.my.id` returned an internal inaccessible-URL error and no HTTP response. Therefore HTTP status, response headers, and current visual rendering remain BELUM DIKETAHUI; this is not evidence that the production site is down. No public page was modified.

Required evidence still open: HTTP/smoke status for every approved public route, screenshots at matching 360/390/430/desktop viewports, screenshot SHA-256, and same-viewport visual comparison.

## Run 474 — Cloudflare DNS and public retrieval recheck

- Cloudflare zone `biner.my.id` is active and not paused; Worker custom domain is enabled.
- DNS inventory returned a proxied AAAA record (`100::`) and the Google site-verification TXT record. This is configuration evidence, not an HTTP smoke-test result.
- Public web search did not return the target application. Direct web open of `https://biner.my.id` returned an internal retrieval error. HTTP status, page rendering, route smoke tests and same-viewport screenshots remain BELUM DIKETAHUI.
- No public page or DNS configuration was changed.

## Run 475 runtime retrieval retry — 2026-12-24T15:27:52+07:00

A fresh DNS and HTTP retry was made from the available execution environment. DNS resolution failed; curl returned exit 6 / HTTP 000 for `/`, `/privacy`, `/terms`, `/login`, `/robots.txt`, `/sitemap.xml`, `/api/health`, `/api/config`, and `/api/market`.

This is a retrieval-environment limitation, not evidence of production downtime. Runtime HTTP status, browser screenshots, screenshot hashes for the route set, and same-viewport visual comparison remain BELUM DIKETAHUI. No public page was changed.

Full evidence: [Run 475 evidence](evidence/run475-production-d1-ci-recheck-20261224.md).


## Run 476 — public URL reachability recheck — 2026-12-24T16:31:09+07:00

- Attempted direct public URL retrieval for `https://biner.my.id/` through the web retrieval path; the tool returned an internal access error and no HTTP response/status. This is **not** evidence that the site is down; HTTP status remains **BELUM DIKETAHUI**.
- Cloudflare control-plane architecture reports the existing custom domain as enabled, but configuration is not a successful public HTTP smoke test.
- No browser viewport or screenshot was available. Screenshot SHA-256 and visual before/after comparison remain **BELUM DIKETAHUI**.
- Public routes are still mapped from source only; public baseline remains NO-GO until runtime HTTP status and screenshots are captured at consistent viewports.
- No public page or Worker configuration was changed.


## Run 477 — Cloudflare control-plane and HTTP retry

Cloudflare confirms the zone `biner.my.id` is active and its enabled production Worker custom domain maps to service `biner`. The DNS inventory returns a proxied AAAA record `100::` and the Google verification TXT record.

Source-defined route families and expected source statuses are recorded in [Run 477 evidence](evidence/run477-frontend-source-coverage-d1-public-recheck-20261224.md): root landing/auth, legal pages, Admin/Owner auth shells, public GET APIs, favicon redirect, manifest, retired MOU route and unknown-route 404.

Live HTTP could not be measured in this environment: `getent ahosts biner.my.id` exited 2; `curl -I https://biner.my.id/` exited 6; the web open attempt reported the URL inaccessible. This does not establish site downtime. No live status, browser screenshot, screenshot hash or visual comparison is claimed. Public baseline remains **NO-GO**.


## Run 478 — live public HTTP baseline — 2026-12-24T11:37:44.481Z (2026-12-24T18:37:44.481+07:00)

Cloudflare Browser Rendering / Playwright successfully navigated the deployed domain.

| Route | Result | Content type |
|---|---:|---|
| `/` | 200 | text/html |
| `/index.html` | 200 | text/html |
| `/privacy` | 200 | text/html |
| `/privacy-policy` | 200 | text/html |
| `/terms` | 200 | text/html |
| `/terms-of-service` | 200 | text/html |
| `/admin` | 200 | text/html |
| `/owner` | 200 | text/html |
| `/admin/login` | 200 | text/html |
| `/owner/login` | 200 | text/html |
| `/favicon.svg` | 200 final → /brand/biner-favicon.webp | image/webp |
| `/manifest.webmanifest` | 200 | application/manifest+json |
| `/mou/{uuid}` | 410 | text/plain |
| `/not-found` | 404 | application/json |

Public GET APIs: /api/health 200 (KOIN_PREVIEW; Admin Winrate NOT_CONFIGURED); /api/config 200 (deployed max stake 100,000 Koin; rounds disabled; Top Up disabled); /api/market 200 (Kraken, live, non-stale).

Homepage screenshot 390×844 captured; 448,401 bytes; SHA-256 `e42d0e0034f8c81c9c389fd2313a8eec89a545a085b19ad89fc04e7dda6f4446`. Six screenshots were generated in memory but binary assets were not persisted before the Browser Rendering rate limit (HTTP 429, 44,702-second retry window). Remaining screenshot hashes/assets are BELUM DIKETAHUI.

Full evidence: [Run 478](evidence/run478-production-api-d1-public-http-20261224.md).


## Run 480 — public retrieval retry — 2026-12-24T20:22:08+07:00

Direct web retrieval was attempted for `/`, `/robots.txt`, `/sitemap.xml`, `/api/health` and `/api/config`. Each returned an inaccessible-URL retrieval error and no HTTP response/status. This does not establish site downtime. The prior Browser Rendering HTTP 429 retry window remains active; no new fixed-viewport screenshot or visual comparison is claimed. Public baseline remains NO-GO. No public page or Worker configuration was changed.

Full evidence: [Run 480](evidence/run480-d1-market-public-ci-recheck-20261224.md).


## Run 481 — persisted screenshot inventory and SHA-256 verification

The Run 465 screenshot artifacts are persisted in `docs/gate0/screenshots/`; the earlier “No screenshot captured” summary is superseded by the inventory below. SHA-256 values were computed over the exact decoded repository file bytes. Full run context and route smoke evidence: [Run 481](evidence/run481-current-recheck-20261224.md).

| Screenshot artifact | Viewport | Bytes | SHA-256 |
|---|---|---:|---|
| `run465-admin-login-1440x900.svg` | 1440×900 | 311,406 | `4760c00619aadfe38935a71c2e60b9b51862a7a7675f1d27cf2cab8fab68402f` |
| `run465-owner-login-1440x900.svg` | 1440×900 | 333,158 | `88bf94161761def3cf324497f39db9787f3c84874449884c081f2b902ce882ef` |
| `run465-public-privacy-1440x900.svg` | 1440×900 | 682,618 | `96a11aa5f1be7ec463c96f97c999beb13183f0c39756b78afd3a0170c88e263f` |
| `run465-public-root-1440x900.svg` | 1440×900 | 34,846 | `9adaa334c3736fff80c45edb65d01fe9ef55882cb98c38cc0d3c61d5ea6e56b2` |
| `run465-public-root-390x844.svg` | 390×844 | 29,413 | `b5f37ab2ca6b0b5ea56a0096953b62e37741c199d8346f3385c4d908ea8ea47b` |
| `run465-public-root-loaded-1440x900.svg` | 1440×900 | 778,685 | `b6f2db69f465b618ac6c80ab9235fe4a07e835b7671b04077d191414185662e0` |
| `run465-public-root-loaded-390x844.svg` | 390×844 | 332,184 | `488ba74a6d68309ab0b446365df9e0065cec3887b38b7678f7e56c97e37d2224` |
| `run465-public-terms-1440x900.svg` | 1440×900 | 659,420 | `3706770cfaa65441cdc07ae54e09231582761a4286358bfb20a25607939b2ed4` |

Run 478 recorded HTTP 200 for the canonical public/auth/legal routes and public GET APIs, HTTP 410 for the retired MOU route, and HTTP 404 for an unknown route. A fresh web retrieval in Run 481 for `/`, `/privacy`, and `/terms` returned no HTTP status. This does not prove downtime.

**Still NO-GO:** screenshots are not persisted for every public route; 360px and 430px captures are missing; same-viewport before/after pixel or SSIM comparison has not been run. Existing screenshots and hashes improve evidence completeness but do not close the public baseline gate.


### Run 481 — direct Browser Rendering API retry

The Cloudflare Browser Rendering screenshot API was retried directly for the root route at 390×844, DPR 1. It returned HTTP 429, Ray ID `a6f05f90bb722c47-SJC`, with `Retry-After: 33446` seconds. No new screenshot was produced. Existing Run465 screenshot artifacts remain hashed and Run478 route smoke statuses remain recorded; same-viewport current comparison and complete 360/390/430/desktop captures remain NO-GO until the retry window expires.

## Run 482 — direct retrieval retry — 2026-12-24T22:26:49+07:00

A fresh direct web retrieval of `https://biner.my.id/` returned an internal retrieval error without an HTTP status. This is not evidence of site downtime and does not supersede Run 478 Browser Rendering HTTP smoke results. No current screenshot was captured in this attempt. Same-viewport comparison and the remaining 360/390/430/desktop screenshot coverage are still incomplete. No WAF, route, public page or Worker setting was changed.

Full evidence: [Run 482](evidence/run482-live-readonly-20261224.md). Public baseline remains NO-GO.


## Run 483 — public retrieval recheck — 2026-12-24T23:29:40+07:00

A fresh web open of `https://biner.my.id/` returned an internal retrieval error and no HTTP status. This is not evidence of site downtime. Run 478 remains the latest successful HTTP smoke evidence. No new screenshot or same-viewport visual comparison was captured in this run. Public baseline remains PARTIAL / NO-GO. No public page or routing configuration was changed.

Full execution record: [Run 483](evidence/run483-library-live-d1-pr-recheck-20261224.md).


## Run 484 — Live source, Worker, D1, and Arena regression recheck (2026-12-25)

Direct web retrieval of `https://biner.my.id/`, `/privacy`, and `/terms` failed in this run; HTTP status remains BELUM DIKETAHUI from this retrieval channel. Existing screenshot artifacts remain available in this branch, but same-viewport before/after visual comparison and full route smoke evidence remain incomplete. No public page was modified.


## Run 484 follow-up — Browser Rendering rate limit

Cloudflare Browser Rendering screenshot POST for `https://biner.my.id/` returned HTTP 429, Ray ID `a6f15b16a981f963-SJC`, API error code 2001. Cloudflare instructed a wait of 23,144 seconds before retry. No screenshot was captured in this attempt; no repeat request will be sent inside that window. Existing screenshot artifacts remain unchanged. Public baseline stays incomplete.

## Run 485 — current public retrieval and screenshot status

A fresh direct web open of `https://biner.my.id/` returned an internal retrieval error without an HTTP status. This does not establish downtime and does not supersede Run478's successful Browser Rendering HTTP smoke evidence. Cloudflare Browser Rendering remains within the previously reported 23,144-second retry window, so no new screenshot request was sent and no screenshot/visual comparison is claimed.

The public baseline remains PARTIAL / NO-GO: full 360/390/430/desktop route captures and same-viewport pixel/SSIM comparison are still incomplete. No public page, route, Worker setting or traffic was changed. Full current-run evidence: [Run 485](evidence/run485-deployed-v89-api-owner-d1-pr171-20261225.md).


## Run 486 — public telemetry and Browser Rendering retry

A Cloudflare Workers Observability aggregate for the 24-hour window ending 2026-12-24T19:32:09Z observed successful GET responses for /, /privacy, /terms, /privacy-policy, /terms-of-service, /admin, /admin/login, /owner and /owner/login. /favicon.svg returned 301; /favicon.ico and /robots.txt returned 404. These are telemetry observations, not a deterministic route smoke test or screenshot baseline.

A fresh Browser Rendering POST /content for https://biner.my.id/ returned HTTP 429 (error 2001), Ray ID a6f1ffed8e3bf70b-DFW, Retry-After 16,392 seconds. This is an API rate limit; origin status remains BELUM DIKETAHUI from this capture attempt. No screenshot or same-viewport visual comparison was produced. No public route was modified.

Full evidence: evidence/run486-api-external-consumers-live-d1-20261225.md.

## Run 490 — current screenshot retry

- Request: Cloudflare Browser Rendering POST `/screenshot` for `https://biner.my.id/`, viewport 390×844, DPR 1, full-page PNG.
- Result: HTTP 429, error 2001, Ray ID `a6f35a68f944e1eb-ORD`, `Retry-After: 2200` seconds.
- No screenshot was returned; no new SHA-256 exists for this attempt. Existing Run465 artifacts/hashes remain unchanged.
- This is an API capture rate limit, not an origin availability result. The root route HTTP status is BELUM DIKETAHUI from this attempt.
- Retry only after the 2,200-second window has elapsed. Same-viewport before/after pixel/SSIM comparison and remaining route/viewport coverage remain PARTIAL / NO-GO.
- Full evidence: [Run 490](evidence/run490-public-baseline-d1-owner-review-20261225.md).


## Run 491 — mobile root screenshot retry

- Capture succeeded for `https://biner.my.id/` using Cloudflare Browser Rendering at viewport 390×844, DPR 1, mobile emulation and touch enabled, full-page PNG.
- Artifact: `docs/gate0/screenshots/run491-public-root-390x844.png` (390×1675, 447878 bytes).
- Underlying PNG SHA-256: `b9dd073a30adb5021e914f08b20a0bb8974ae6870377d2701d9946b267aaf805`.
- This screenshot request did not independently return the route HTTP status. Existing Run 465/478 route-status evidence remains the basis for HTTP observations.
- The screenshot improves mobile baseline coverage, but the full route/viewport matrix and same-viewport visual comparison remain incomplete. Gate 0 stays NO-GO.
- Full evidence: `docs/gate0/evidence/run491-public-baseline-screenshot-20261225.md`.


## Run 492 — fresh public HTTP evidence (2026-12-25T08:25:52+07:00)

Cloudflare Browser Rendering content checks returned `/` 200 (title `Biner | BINER`, 570,802-byte HTML), `/privacy` 200 (title `Kebijakan Privasi | BINER`, 19,368 bytes), `/terms` 200 (title `Syarat dan Ketentuan | BINER`, 19,794 bytes), and `/owner/login` 200 (generic app-shell title, password input present). `/admin/login` capture attempt was rate-limited by the Browser Rendering API (429, error 2001); its origin status is BELUM DIKETAHUI from that attempt. This API rate limit is not an origin failure.

The root HTML still carries the existing meta description `BINER digital asset wallet and trading platform`; it remains recorded as frozen baseline content. Existing Run491 root mobile screenshot remains 390×844 with SHA-256 `b9dd073a30adb5021e914f08b20a0bb8974ae6870377d2701d9946b267aaf805`. No new screenshot or same-viewport visual comparison was produced. Remaining route/viewport matrix and pixel/SSIM comparison remain incomplete; public baseline stays PARTIAL / NO-GO.

Full evidence: [Run 492](evidence/run492-production-d1-market-public-20261225.md).

## Run 493 — public baseline matrix retry (2026-12-25T09:27:14+07:00, Asia/Jakarta)

- Current production root capture via Cloudflare Browser Rendering /content: HTTP 200, title Biner | BINER, final URL https://biner.my.id/, content-type text/html; charset=utf-8, response HTML length 570,802 bytes, CF-Ray a6f46bc0c84807bf-SLC.
- A subsequent /index.html Browser Rendering request returned HTTP 429, error 2001, Ray ID a6f46c90dcb9d921-DFW; the remaining requests in that batch were not sent because the connector enforced a 10-second wait. This is a Browser Rendering API rate limit, not an origin response for those routes.
- Captured a fresh full-page root screenshot at viewport 360×844, DPR 1, mobile emulation + touch. Artifact: docs/gate0/screenshots/run493-public-root-360x844.png; dimensions 360×1690; bytes 429949; SHA-256 3e1bf0c64cff2eb490469f4c08602a43bc13636d63e64565c77a18bdb5672ba0.
- Existing Run 478/492 HTTP results remain prior evidence only; they are not relabelled as fresh Run 493 checks.
- Same-viewport before/after comparison is BELUM DIKETAHUI; 430px and desktop current captures remain outstanding. Public baseline remains PARTIAL / NO-GO.
- No public/auth source, route, Worker setting, D1 data, or traffic was changed.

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
## Run 493 addendum — 430px mobile screenshot (2026-12-25T09:38:00+07:00, Asia/Jakarta)

- Fresh full-page production root screenshot captured at viewport 430×932, DPR 1, mobile emulation + touch.
- Artifact: docs/gate0/screenshots/run493-public-root-430x932.png; PNG dimensions 430×1727; 498318 bytes; SHA-256 16bc751d915d7ee40a8a34366a63dc16f86f4911fa911ccc12fababca5a0651b.
- The 360×844 capture remains persisted. Current desktop 1440×900 and same-viewport pixel/SSIM comparison remain open.
## Run 493 addendum — 1440px desktop screenshot (2026-12-25T09:40:00+07:00, Asia/Jakarta)

- Fresh full-page production root screenshot captured at viewport 1440×900, DPR 1, desktop emulation.
- Artifact: docs/gate0/screenshots/run493-public-root-1440x900.png; PNG dimensions 1440×2086; 1154688 bytes; SHA-256 e0cb9cb2217c994bdbfb4b07a553050ffbba9ef055c29bfb0dcb463fe59fb8ec.
- Current Run 493 captures now include 360×844, 430×932 and 1440×900. The earlier Run491 390×844 screenshot remains historical. Same-viewport pixel/SSIM comparison and source-before/after visual comparison remain open.
## Run 493 — same-viewport visual comparison (2026-12-25T09:42:00+07:00, Asia/Jakarta)

- Captured a new viewport-only production root screenshot at 1440×900, DPR 1, fullPage=false: docs/gate0/screenshots/run493-public-root-1440x900-viewport.png; 584116 bytes; SHA-256 895d8086790b2c0a68df3691da62192cf159a96ee0fdc9c90ef6b3fd93cc1d22. HTTP 200, title Biner | BINER.
- Compared against the existing Run465 viewport screenshot at the same 1440×900 crop using Chromium canvas, RGB mean absolute error, exact-pixel ratio, global SSIM and 8×8 local SSIM.
- Old image dimensions: 1440×900; current image dimensions: 1440×900.
- MAE (normalized): 0.004958; exact-pixel ratio: 98.152%; global SSIM: 0.985918; local SSIM 8×8: 0.964841.
- The large difference requires visual review before calling baseline parity. No source or production page was modified.
## Run 493 — 390px mobile same-viewport comparison (2026-12-25T09:44:00+07:00, Asia/Jakarta)

- Current viewport-only production root screenshot: docs/gate0/screenshots/run493-public-root-390x844-viewport.png; 390×844, DPR 1, mobile/touch; 249976 bytes; SHA-256 cf4d09852144fa4e7bc91d831fa9d44fb3f5d6d591e986a10fef501cc931961e; HTTP 200.
- Compared against Run465 root 390×844 SVG wrapper using Chromium canvas.
- MAE 0.007487; exact-pixel ratio 97.500%; global SSIM 0.981525; local SSIM 8×8 0.957035.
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

## Run 494 route-specific screenshot recheck

- Attempted current `/privacy` screenshot at 390×844, mobile/touch, through the existing Cloudflare Browser Rendering service.
- Result: HTTP 429, Ray ID `a6f4cb2d6a827ae5-SJC`; Cloudflare requested a 73,495-second wait. No screenshot artifact was produced and no route-specific visual comparison is claimed.
- Direct web-open attempts for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login` reported those URLs inaccessible to that web tool; this is not evidence of origin downtime or HTTP failure.
- Run 493 root captures and same-viewport comparisons remain valid. Current route-specific screenshot coverage for privacy, terms, Admin login and Owner login remains PARTIAL / NO-GO.


## Run 495 current retrieval recheck — 2026-12-25 11:28 WIB (Asia/Jakarta)

A fresh web retrieval attempt against `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login` returned “not accessible via this tool”. No HTTP status code was returned, so this is not an origin availability result. The prior Cloudflare Browser Rendering 429 wait remains in force for route-specific screenshots. No new screenshots, HTTP PASS results, or origin downtime claims are recorded. Public baseline remains PARTIAL / NO-GO.

## Run 498 — fresh public-route retrieval recheck (2026-12-25T13:25:05+07:00 (Asia/Jakarta))

- A fresh web retrieval was attempted for `/`, `/privacy`, `/terms`, `/admin/login` and `/owner/login`. All five returned a tool-level inaccessible-URL result without an HTTP status.
- This result is not an origin outage or HTTP failure finding. No new screenshot or route HTTP PASS is claimed.
- The prior Cloudflare Browser Rendering route-screenshot rate-limit evidence from Run 494 remains unresolved; no capture request was sent during its recorded retry window.
- Existing Run 493 root viewport captures and same-viewport comparison results remain valid. Current route-specific screenshot coverage for privacy, terms, Admin login and Owner login remains PARTIAL / NO-GO.
- No public/auth source, route, Worker setting or traffic was changed.


## Run 499 — public-route retrieval attempt

Direct web open attempts to `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login` returned a tool-level “URL is not accessible via this tool” error for each URL. No HTTP status was returned; this is not evidence that the origin is down. Existing Cloudflare telemetry and prior baseline screenshots remain separate evidence. Route-specific status and screenshot capture remain incomplete.


## Run 502 — public access-surface recheck (2026-12-25T16:25:57+07:00)

- Cloudflare architecture scan reconfirms enabled custom domain `biner.my.id` and enabled workers.dev hostname `biner.premiumdigital-id.workers.dev`. Both are public entry surfaces and must be included in the route inventory. Preview URLs are disabled.
- Fresh retrieval attempts covered the custom-domain root, `/robots.txt`, `/sitemap.xml`, `/privacy`, `/terms`, workers.dev root and workers.dev `/robots.txt`. The web retrieval tool returned inaccessible-URL errors without HTTP status. Direct curl attempts against the custom-domain routes failed DNS resolution in this execution environment.
- No origin HTTP failure or downtime is inferred. No fresh screenshot or HTTP PASS is claimed. Existing Run 493 root screenshots and same-viewport comparisons remain the only current screenshot parity evidence; route-specific public status/screenshot coverage remains PARTIAL / NO-GO.
- No public route, domain, Worker setting, traffic or public/auth source was changed. workers.dev remains enabled pending an authorized post-Gate-0 release action.


## Run 503 — public retrieval and screenshot retry state (2026-12-25T17:28:32+07:00)

- Web retrieval was attempted for custom-domain root, `/robots.txt`, `/sitemap.xml` and the public repository; tool returned inaccessible-URL errors without HTTP status.
- Direct curl attempts to custom-domain root, `/privacy`, `/terms` and workers.dev root failed DNS resolution (exit 6, HTTP 000). No origin downtime inference is made.
- Cloudflare Browser Rendering screenshot request returned HTTP 429, Ray ID `a6f724549fd1057b-DFW`, with a 48,872-second wait instruction. No retry was sent; no screenshot artifact or visual comparison was produced.
- Route-specific HTTP statuses and authenticated/public screenshots remain PARTIAL / NO-GO. No public/auth route or source was changed.
- Evidence: [Run 503](evidence/run503-admin-policy-ui-d1-public-recheck-20261225.md).

## Run 505 — public route telemetry and source inventory (2026-12-25T19:35:00+07:00)

- Reopened and verified the exact authority ZIP SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Rechecked current GitHub heads: main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch before this commit `213506ebdf203603a872cac0be408192e61bd0cb`.
- Rechecked production Worker `biner`: version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; D1 binding UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; read-only D1 migration query confirms `0028_winrate_multiplier_contract.sql` and `rows_written=0`.
- Source route map and asset ownership were verified in `src/index.js`, `src/legal-pages.js`, `src/static-assets-brand.js`, `src/static-assets-core.js`, and `src/static-assets-extra.js` at source reference commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- Fresh Cloudflare Observability telemetry: 152 route/asset events over 24h and 51 API/missing-asset events over 6h. Confirmed 200 responses for `/admin`, `/owner/login`, `/privacy`, `/terms`, manifest and observed static assets; `/api/health`, `/api/config`, `/api/market` each returned 200 in the 6h window.
- Confirmed 404 responses for `/robots.txt` (21/24h, 8/6h), `/sitemap.xml` (1/24h), and `/favicon.ico` (60/24h, 40/6h). `/favicon.svg` returned 301 and its `/brand/biner-favicon.webp` target returned 200.
- Fresh direct curl smoke could not reach DNS from this execution environment (exit 6 / HTTP 000); this is not an origin failure. Browser Rendering remains under the Run503 HTTP 429 cooldown, so no fresh route-specific screenshot was produced.
- Existing Run493 root screenshots and same-viewport SSIM comparisons remain valid; route-specific screenshots for privacy, terms, Admin login and Owner login remain incomplete.
- No public/auth source, Worker, D1, traffic, bindings, secrets, domain, users, balances, ledger, rounds or settlements changed. Public baseline remains PARTIAL / NO-GO.
- Full evidence: `docs/gate0/evidence/run505-public-route-smoke-20261225.md`.

## Run 510 — public retrieval retry (2026-12-26T00:31:51+07:00)

- Retried web retrieval for /, /privacy, /terms and /api/health. The retrieval service returned internal errors and did not provide origin HTTP status.
- Retried the existing Cloudflare Browser Rendering content endpoint for the public route set. The Browser Rendering API itself returned HTTP 429 (rate limit); one response requested a 22,922-second wait and the others requested 10 seconds. No origin response status or screenshot bytes were returned.
- This is a retrieval-service rate limit, not evidence that biner.my.id is down. No downtime conclusion is drawn.
- No new screenshot or screenshot hash was created in this run. Existing Run478 HTTP route evidence remains the latest successful browser-rendered status capture; route-specific screenshot coverage and same-viewport visual comparison remain incomplete.
- Public baseline remains NO-GO until the full route set, same-device screenshots, SHA-256 inventory and visual comparison are recorded.


## Run 511 — fresh 24-hour route telemetry (2026-12-26T01:32:20+07:00)

Cloudflare Workers Observability query `biner-gate0-public-route-matrix-20261226`, run `lji5ofd3lfklj2g5h0jwc4ww`, dataset `cloudflare-workers`, window 2026-12-25T01:32:19.723+07:00 to 2026-12-26T01:32:19.723+07:00. This is observed traffic, not synthetic smoke.

| Route | Status | Events |
|---|---:|---:|
| `/` | 200 | 87 |
| `/index.html` | 200 | 5 |
| `/privacy` | 200 | 13 |
| `/privacy-policy` | 200 | 8 |
| `/terms` | 200 | 13 |
| `/terms-of-service` | 200 | 8 |
| `/admin` | 200 | 9 |
| `/owner` | 200 | 8 |
| `/admin/login` | 200 | 8 |
| `/owner/login` | 200 | 9 |
| `/manifest.webmanifest` | 200 | 13 |
| `/favicon.svg` | 301 | 7 |
| `/favicon.ico` | 404 | 138 |
| `/robots.txt` | 404 | 31 |
| `/sitemap.xml` | 404 | 7 |
| `/api/health` | 200 | 7 |
| `/api/config` | 200 | 7 |
| `/api/market` | 200 | 39 |
| `/brand/biner-favicon.webp` | 200 | 38 |

All 18 requested routes matched the previous observed status baseline. The 404s for favicon.ico, robots.txt and sitemap.xml remain recorded findings. This does not substitute for synthetic HTTP smoke.

Added audit-only browser capture automation:
- `scripts/gate0-public-baseline.mjs` — Playwright status checks, 360/390/430/1440 root screenshots, 390 route screenshots, SHA-256 and SSIM/pixel comparison against Run493 390/1440 references.
- `.github/workflows/gate0-public-baseline.yml` — manual dispatch and audit-branch path trigger, artifact upload.

Local Node syntax check PASS. No Actions run exists yet for head `f8c6a80f79b4a2cfb38de1b69b019079ed318c93`; the connected GitHub interface exposes no workflow-dispatch action. No new screenshot artifact exists. Browser Rendering cooldown from Run510 remains; no 429 retry was sent.

**Status: PARTIAL / NO-GO.** Route telemetry advanced; synthetic smoke, route-specific screenshots and current same-viewport comparison remain open. Evidence: `evidence/run511-public-baseline-telemetry-independent-review-20261226.md`.


## Run 511 browser capture — Cloudflare verification boundary

Workflow `Gate 0 Public Baseline Capture #1` (run `51830073469`, commit `f8c6a80f79b4a2cfb38de1b69b019079ed318c93`) uploaded artifact `gate0-public-baseline-1` (artifact `17864979747`, SHA-256 `d9ad2d063698933fa885352bf23465b8f72be8071af90e6946adaf4b8f41eab7`).

- Direct HTTP checks: 18 routes; 17 matched the prior observed status. `/robots.txt` now returns 200 (previously 404), text/plain.
- Browser: 13 screenshots captured, but every page navigation returned HTTP 403 and showed the Cloudflare security-verification challenge. These are not valid site screenshots.
- Run493 SSIM values are invalid for site comparison because the new images are challenge pages; do not interpret the low scores as a UI regression.
- Updated the script at commit `7cf7a789634c113f0ff7761a10989b2f1e7ca780` to record 403 as `blockedByEdge`, skip SSIM on blocked pages, and update the `/robots.txt` expected status to 200.

**Status remains PARTIAL / NO-GO:** valid screenshots and same-viewport comparison require an approved browser-rendering path or authorized browser session. No Cloudflare security control was bypassed or changed. Full evidence: `evidence/run511-browser-capture-cloudflare-403-20261226.md`.


## Run 515 — public HTTP baseline refresh and screenshot blocker (2026-12-26T05:36:42+07:00)

GitHub Actions `Gate 0 Public Baseline Capture #4`, run ID `51858393002`, head `9bfd8359f79179273430f71f77cff45f24307a02`, artifact ID `17875973607`, artifact SHA-256 `9c91fab5e79e5cc95c6ee62c24de584fe4d20e6ac58f827ee0cdd87b3e2dbac2`.

- HTTP smoke: 18 routes checked, 18/18 matched. `/robots.txt` returned 200; `/favicon.svg` 301; `/favicon.ico` and `/sitemap.xml` 404; public HTML/auth-entry/API routes returned 200.
- `/robots.txt` body is Cloudflare Content Signals policy text; response header identifies `server: cloudflare`. The app source has no explicit `/robots.txt` route. Cloudflare documents this Content Signals response behavior for applicable zones; exact zone setting remains BELUM DIKETAHUI.
- Browser screenshots: 13/13 returned HTTP 403 with title `Just a moment...` (Cloudflare edge challenge). Valid visual comparisons: 0. Challenge-page screenshots are not accepted as site baseline screenshots.
- Run #3 exposed the stale `/robots.txt` expected status (404 vs observed 200). The audit route map is now corrected to 200 and covered by a regression test. Run #4 confirms 18/18 status matches.
- Cloudflare Browser Rendering API returned 429 with Retry-After 5305 seconds; no retry. Direct container HTTP lookup failed at DNS resolution.

Public HTTP baseline is PARTIAL/verified; screenshot and visual-comparison baseline remains BLOCKED. No public page source changed.



## Run 517 — public capture retry status (2026-12-26T07:30:42+07:00)

A direct web retrieval of `https://biner.my.id/` returned an internal retrieval error without an origin HTTP status. Cloudflare Browser Rendering screenshot/content requests were rate-limited with HTTP 429 during this run. One screenshot response returned a data URL but was not retained as a verified PNG artifact; subsequent screenshot/content calls were rate-limited. No new screenshot SHA-256 or valid same-viewport comparison was produced.

This does not establish site downtime. The latest accepted synthetic route smoke remains Run 515 (18/18 route-status matches); the 13 HTTP-403 challenge-page screenshots remain invalid as site baseline screenshots. Public baseline remains PARTIAL/NO-GO pending an approved browser path that reaches the actual site and yields reproducible screenshots.

## Run 522 — fresh public root screenshot (2026-12-26T12:28+07:00 Asia/Jakarta)

- Browser Rendering screenshot: `https://biner.my.id/`.
- Artifact: `docs/gate0/screenshots/run522-public-root-390x844.jpg`.
- Viewport: 390×844, mobile emulation, touch enabled, DPR 1, viewport capture (not full page); navigation waited for DOMContentLoaded plus 5 seconds.
- Artifact bytes: 39791; SHA-256: `b0970f5d24adc5ca19a5ef29d110a99ebcc58108149e298047f35a88e991d534`.
- The capture displays the actual BINER public landing page, not the Cloudflare challenge page. It is accepted as a fresh 390×844 root visual artifact. The visible content remains the existing public asset/trading landing page; this is recorded as baseline only and no public source was changed.
- The Browser Rendering screenshot response does not expose the HTTP status in this call. Route HTTP evidence remains Run 515 (18/18 expected-status matches); no new route status is claimed here.
- Same-viewport visual review against the stored Run465 390×844 root screenshot: header/logo, hero composition, feature strip, market card and promo carousel retain the same structural layout. Market values and carousel content are dynamic. No structural layout regression was observed by manual side-by-side review; a numeric SSIM/pixel-diff score has not been computed.
- Remaining public-baseline gaps: fresh 360/430/1440 captures, route-specific screenshots for every public/auth route, screenshot coverage for aliases/assets, and quantitative pixel/SSIM comparison. Public baseline remains PARTIAL / NO-GO.

## Run 522 — fresh mobile privacy route screenshot

- Route: `https://biner.my.id/privacy`.
- Artifact: `docs/gate0/screenshots/run522-public-privacy-390x844.jpg`.
- Viewport: 390×844, mobile emulation, touch enabled, DPR 1, viewport capture; DOMContentLoaded plus 2.5-second wait.
- Bytes: 40038; SHA-256: `70c4adc854474cd2e48d3533522da1111a170f9c9dc3498f1a8755b469de47b8`.
- This adds one route-specific mobile screenshot. The HTTP status is not exposed by the screenshot endpoint; existing route status evidence remains Run 515.
- The full public baseline remains PARTIAL / NO-GO pending remaining public/auth routes, aliases/assets, 360/430/1440 captures and quantitative comparison.


Run 522 root screenshot was recaptured with `hasTouch=true` to match the Run465 mobile/touch device settings exactly. The existing artifact path was replaced atomically on the audit branch; current bytes 39791, SHA-256 `b0970f5d24adc5ca19a5ef29d110a99ebcc58108149e298047f35a88e991d534`.

## Run 523 — fixed-viewport public/auth screenshot coverage (2026-12-26T13:39:47+07:00, Asia/Jakarta)

Capture source: Cloudflare Browser Rendering screenshot endpoint, production URL, Chromium, DPR 1, viewport-only PNG (fullPage=false), JavaScript enabled, waitUntil=domcontentloaded, 1-second render wait. Mobile viewports used mobile emulation and touch; desktop used non-mobile emulation. No authentication cookies or credentials were supplied.

| Artifact | Viewport | Bytes | SHA-256 |
|---|---:|---:|---|
| docs/gate0/screenshots/run523-public-terms-390x844.png | 390×844 | 212,124 | 95dd1d82429fe07423800335511f7a84b9a7e4e00c7269dd5af9ca11f7d9609d |
| docs/gate0/screenshots/run523-public-admin-login-390x844.png | 390×844 | 153,037 | 20ded64532e99135870bace9842aa6045f8c350bea54a32021b261c4188b7943 |
| docs/gate0/screenshots/run523-public-terms-360x844.png | 360×844 | 197,326 | 578ee5390382d2a4b2cff7424c8483887abd18f605c8df8f8da4367d973175b2 |
| docs/gate0/screenshots/run523-public-admin-login-360x844.png | 360×844 | 147,013 | 4474811e8fb960f85f18f211705cade41afaebb86183d62f9a1eafc5ec9e27e7 |
| docs/gate0/screenshots/run523-public-terms-430x932.png | 430×932 | 246,049 | 683e381f7d288aa4fe24da342b868027bf6bdc9c4b3688b1b03332f4dc8b2059 |
| docs/gate0/screenshots/run523-public-admin-login-430x932.png | 430×932 | 163,390 | ae7afa418c8a0a309a998381e82a5654d187dcbade0f4bb3598a69355ddb07e2 |
| docs/gate0/screenshots/run523-public-terms-1440x900.png | 1440×900 | 494,401 | f53886a0e36d555cc39ebb97cbdc75dde7d5250c147721b85b442845f3676cbe |
| docs/gate0/screenshots/run523-public-admin-login-1440x900.png | 1440×900 | 233,977 | 73df972784bf70074cb5cf4c4f661d8c3786571f388cf3cd9793f74e59097cce |

Fresh screenshot capture succeeded for both /terms and /admin/login at 360×844, 390×844, 430×932 and 1440×900 (8/8 artifacts). The PNG dimensions in each artifact match the requested viewport exactly.

Origin HTTP status is not returned by the screenshot endpoint. The latest prior successful Browser Rendering route-status matrix (Run 478, 2026-12-24) recorded /terms and /admin/login as HTTP 200. A separate fresh Browser Rendering /content status probe in Run 523 was rate-limited (HTTP 429, API error 2001), so current origin status is BELUM DIKETAHUI from that probe. Direct web retrieval also returned an internal access error, not an origin HTTP response.

Visual comparison evidence:
- Current /terms 1440×900 PNG SHA-256 exactly matches the underlying Run 465 desktop Terms PNG SHA-256 f53886a0e36d555cc39ebb97cbdc75dde7d5250c147721b85b442845f3676cbe; byte-identical screenshot evidence.
- Current /admin/login 1440×900 screenshot differs from the Run 465 reference PNG hash f82ea715bbd5dfd8ebe2b3cb4961d2c2a9e0c99fddd6fd939b38b20303db783d; quantitative SSIM/pixel comparison is pending.
- The 360, 390 and 430 screenshots have no prior same-route baseline at those exact viewports; comparison remains pending.

This closes capture coverage for the two target routes at all four requested viewports. It does not close the complete public baseline: other routes/aliases/static assets still lack full viewport captures, the Admin login desktop comparison remains pending, and the current fresh origin status probe was rate-limited. Public baseline remains PARTIAL / NO-GO.

### Run 523 follow-up — fresh origin HTTP status and visual review (2026-12-26T13:43:01+07:00, Asia/Jakarta)

A subsequent Cloudflare Browser Rendering /content probe succeeded after the earlier API rate limit cleared and supersedes the temporary BELUM DIKETAHUI note for these two routes:

| Route | Fresh origin HTTP | Title | Content type | HTML bytes | CF-Ray |
|---|---:|---|---|---:|---|
| /terms | 200 | Syarat dan Ketentuan | text/html; charset=utf-8 | 19,794 | a6fe1afb1a4069ba-DFW |
| /admin/login | 200 | Admin Login | text/html; charset=utf-8 | 571,932 | a6fe1b38bc276e3b-OMA |

Visual review of the persisted /admin/login 1440×900 current capture against the Run465 1440×900 baseline confirms the same Admin login card structure, logo, title, username/password fields, submit button, security note and return link. Color/antialiasing differences are visible; numeric SSIM/pixel-difference remains pending. The /terms 1440×900 PNG remains byte-identical to its Run465 reference. The 390×844 captures were visually inspected and show the actual Terms page and Admin Login page, not a Cloudflare challenge.

The earlier Run523 statement that current origin status was BELUM DIKETAHUI is superseded for /terms and /admin/login by these fresh HTTP 200 observations. The overall public baseline remains PARTIAL / NO-GO because other public routes, viewport pairs and quantitative comparison remain incomplete.

## Run 524 — quantitative screenshot comparison and fresh route telemetry (2026-12-26T14:31:20+07:00 Asia/Jakarta)

The exact authority ZIP was reopened and verified: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`, ZIP integrity PASS.

### Current route telemetry

Cloudflare Workers Observability query, Worker `biner`, dataset `cloudflare-workers`, window 2026-12-25T14:28:35.326+07:00 through 2026-12-26T14:28:35.326+07:00. Returned 511 event rows across 18 unique paths and 19 path/status groups.

| Route | Worker-observed status | Events |
|---|---:|---:|
| / | 200 | 84 |
| /index.html | 200 | 9 |
| /privacy | 200 | 14 |
| /privacy-policy | 200 | 12 |
| /terms | 200 | 23 |
| /terms-of-service | 200 | 12 |
| /admin | 200 | 12 |
| /admin/login | 200 | 17 |
| /owner | 200 | 12 |
| /owner/login | 200 | 12 |
| /manifest.webmanifest | 200 | 11 |
| /favicon.svg | 301 | 11 |
| /favicon.ico | 404 | 185 |
| /robots.txt | 404 | 25 |
| /sitemap.xml | 404 | 10 |
| /api/health | 200 | 11 |
| /api/config | 200 | 11 |
| /api/market | 200 | 39 |
| /api/market | response status absent | 1 |

These are observed Worker events, not synthetic HTTP smoke results. A fresh Browser Rendering content request returned origin HTTP 200 for `/`; subsequent route content calls were rate-limited with HTTP 429 and were not retried. Prior fresh HTTP 200 observations for `/terms` and `/admin/login` from Run523 remain in the evidence history.

### Quantitative same-viewport screenshot comparison

GitHub Actions workflow **Gate 0 Public Screenshot Comparison #3** (run `51915848652`) completed SUCCESS and uploaded artifact `gate0-public-screenshot-comparison-3` (artifact ID `17899840233`, SHA-256 `c922525e8584e1917a25170d1b919f9859aefe2bdaa27633e72a63aa86b9e984`).

| Route | Viewport | Global SSIM | Local SSIM 8×8 | Normalized RGB MAE | Exact pixel ratio | Result |
|---|---:|---:|---:|---:|---:|---|
| /admin/login | 1440×900 | 0.812664 | 0.946654 | 0.008194 | 0.769656 | REVIEW |
| /terms | 1440×900 | 1.000000 | 1.000000 | 0.000000 | 1.000000 | PASS |

Thresholds: global SSIM ≥ 0.98 and local SSIM 8×8 ≥ 0.95. The Terms screenshot is byte-identical to its Run465 baseline. Admin Login has a measurable visual difference requiring human review; root cause remains BELUM DIKETAHUI. The audit records the difference without changing public/auth source.

Evidence: `docs/gate0/evidence/run524-public-baseline-pixel-comparison-and-route-status-20261226.md`.

**Public baseline remains PARTIAL / NO-GO.** Remaining route/viewport screenshots, synthetic current HTTP checks after Browser Rendering rate-limit reset, and Admin Login visual-difference root cause remain open.

## Run 525 — fresh Admin Login capture and visual drift

- Captured at 2026-12-26T15:41:00+07:00 using Cloudflare Browser Rendering, 1440×900, DPR 1, full-page PNG embedded in SVG, 2,500 ms wait.
- Artifact: `docs/gate0/screenshots/run525-public-admin-login-1440x900.svg`; 234,684 PNG bytes; SHA-256 `6100f483f1b59d96d67da7693283e43080941d47afecb2feb3fd278700f60bc8`.
- Rendered HTML title: `Admin Login | Biner`; 583,591 bytes. The HTML contains 9 keyframe names and 206 CSS linear-gradient occurrences. `nx-auth-arrive` is declared for 0.62 seconds; exact active selector/timing and renderer version delta remain BELUM DIKETAHUI.
- The new capture visually tracks Run523's current screenshot. The older Run465 baseline has small tone/saturation differences. Run524 metrics remain global SSIM 0.812664, local SSIM 0.946654, MAE 0.008194 and exact-pixel ratio 0.769656. The root cause is not yet proven.
- This adds one fresh 1440×900 capture only. Full public-route/viewport matrix and visual acceptance remain PARTIAL / NO-GO. No public/auth source changed.

## Run 526 — public alias route and screenshot capture (2026-12-26T16:02:47+07:00 Asia/Jakarta)

Fresh Browser Rendering `/content` origin observations:
- `/index.html`: HTTP 200, title `Biner | BINER`, 580,921 HTML bytes; response date 2026-12-26T08:59:13Z.
- `/privacy-policy`: HTTP 200, title `Kebijakan Privasi | BINER`, 19,368 HTML bytes; response date 2026-12-26T09:01:22Z.
- `/terms-of-service`: fresh content-status request was rate-limited by the Browser Rendering API (429 before origin status). Prior Run 478 recorded HTTP 200. This 429 is not an origin response and does not prove the route is unavailable.

New screenshot artifacts (SVG wrappers containing the original PNG data URI):
| Artifact | Route | Viewport/device | SHA-256 of stored SVG |
|---|---|---|---|
| `docs/gate0/screenshots/run526-public-index-390x844.svg` | `/index.html` | 390×844, mobile/touch, DPR 1 | `21e842c5b25aa30a49e1530cf3b11a2627bf4d0001747b9a496e1671882c971e` |
| `docs/gate0/screenshots/run526-public-privacy-policy-1440x900.svg` | `/privacy-policy` | 1440×900, desktop, DPR 1 | `af28ba320e8bc26810c3dac7b71430b126c9e3b49e061c5597258f79c0d78f27` |
| `docs/gate0/screenshots/run526-public-terms-of-service-1440x900.svg` | `/terms-of-service` | 1440×900, desktop, DPR 1 | `6010cdb66872e03f9b8efe1e25a59d70154da4ece2ac5d5d9217aa5e6b3f1891` |

The screenshot endpoint does not return an origin HTTP status or exact capture timestamp; the content observations are recorded separately. Numeric SSIM/pixel comparison for these new artifacts is not yet run. Other public routes, aliases, static assets and required viewport pairs remain incomplete. **Public baseline remains PARTIAL / NO-GO.**

Full run evidence: `docs/gate0/evidence/run526-public-production-parity-20261226.md`. No public/auth source was changed.

### Run 526 follow-up — `/terms-of-service` origin status and mobile capture

A fresh Browser Rendering `/content` request succeeded at 2026-12-26T09:05:08Z (16:05:08 Asia/Jakarta):
- `/terms-of-service`: origin HTTP 200; title `Syarat dan Ketentuan | BINER`; content type `text/html; charset=utf-8`; 19,794 HTML bytes; final URL remained `https://biner.my.id/terms-of-service`.

The prior Run 526 429 was a Browser Rendering API rate-limit response before an origin status was obtained; it is superseded for this route by the fresh HTTP 200 above.

Additional screenshot:
- `docs/gate0/screenshots/run526-public-terms-of-service-390x844.svg`
- Viewport 390×844, mobile/touch, DPR 1.
- SHA-256 of stored SVG artifact: `077a780de05678f7dcc35358787d27f42ff871d988d7926e80eb36f5406e291e`.

The public baseline remains PARTIAL / NO-GO: the remaining route aliases/static assets, full 360/390/430/1440 viewport matrix and numeric visual comparisons are incomplete.

### Run 526 root-link discovery

Cloudflare Browser Rendering `/links` on `https://biner.my.id/` succeeded at 2026-12-26T09:06:20Z (16:06:20 Asia/Jakarta), origin HTTP 200. The rendered root page exposes these links:
- `/`
- `/?auth=register`
- `/?auth=login`
- `/privacy`
- `/terms`

The `/privacy-policy` and `/terms-of-service` aliases captured above are not linked from the root page. A subsequent fresh `/privacy` content probe was rate-limited by the Browser Rendering API before an origin status was returned; prior Run 478 route-status evidence remains the available status for that canonical route. Root link discovery does not replace the remaining route/viewport smoke matrix.

### Run 526 follow-up — canonical `/privacy` origin status

A later Browser Rendering `/content` request succeeded at 2026-12-26T09:06:46Z (16:06:46 Asia/Jakarta):
- `/privacy`: origin HTTP 200; title `Kebijakan Privasi | BINER`; content type `text/html; charset=utf-8`; 19,368 HTML bytes; final URL remained `https://biner.my.id/privacy`.

This supersedes the temporary Run 526 rate-limit note for `/privacy`. Existing Run 522 mobile screenshot `docs/gate0/screenshots/run522-public-privacy-390x844.jpg` remains the available 390×844 visual artifact; the new Run 526 desktop screenshot is for the `/privacy-policy` alias. Public baseline remains PARTIAL / NO-GO.

### Run 526 follow-up — canonical `/terms` origin status

A fresh Browser Rendering `/content` request succeeded at 2026-12-26T09:07:03Z (16:07:03 Asia/Jakarta):
- `/terms`: origin HTTP 200; title `Syarat dan Ketentuan | BINER`; content type `text/html; charset=utf-8`; 19,794 HTML bytes; final URL remained `https://biner.my.id/terms`.

This confirms the canonical Terms route linked from the public root. The `/terms-of-service` alias separately returned HTTP 200 at 16:05:08+07. Public baseline remains PARTIAL / NO-GO pending remaining route aliases/static assets and quantitative visual comparisons.

### Run 526 canonical/alias screenshot parity

Additional canonical screenshots were captured with the same device settings as their aliases:
| Canonical route | Alias route | Viewport | Canonical artifact | SHA-256 (same for both) |
|---|---|---:|---|---|
| `/privacy` | `/privacy-policy` | 1440×900 desktop, DPR 1 | `docs/gate0/screenshots/run526-public-privacy-1440x900.svg` | `af28ba320e8bc26810c3dac7b71430b126c9e3b49e061c5597258f79c0d78f27` |
| `/terms` | `/terms-of-service` | 390×844 mobile/touch, DPR 1 | `docs/gate0/screenshots/run526-public-terms-390x844.svg` | `077a780de05678f7dcc35358787d27f42ff871d988d7926e80eb36f5406e291e` |
| `/terms` | `/terms-of-service` | 1440×900 desktop, DPR 1 | `docs/gate0/screenshots/run526-public-terms-1440x900.svg` | `6010cdb66872e03f9b8efe1e25a59d70154da4ece2ac5d5d9217aa5e6b3f1891` |

The corresponding alias artifacts have the same SHA-256 at the same viewport, proving byte-identical stored screenshot wrappers (and embedded PNG payloads) for these pairs. This closes visual alias parity for the listed pairs only; it does not close the remaining public route/viewport matrix or comparisons against the historical baseline.

## Run 527 — fresh public route HTTP smoke (2026-12-26T16:31:19.359+07:00 Asia/Jakarta)

Cloudflare Browser Run custom Playwright navigation was repeated against production. The script recorded the actual response status and final URL for each route:

| Route | HTTP | Final URL / note |
|---|---:|---|
| `/` | 200 | `https://biner.my.id/` |
| `/index.html` | 200 | Same route |
| `/admin` | 200 | Same route |
| `/owner` | 200 | Same route |
| `/admin/login` | 200 | Hydrated selector check: title `Admin Login | Biner`, one password input |
| `/owner/login` | 200 | Route status confirmed; hydrated selector check not repeated |
| `/privacy` | 200 | `Kebijakan Privasi | BINER` |
| `/privacy-policy` | 200 | Alias, same legal title |
| `/terms` | 200 | `Syarat dan Ketentuan | BINER` |
| `/terms-of-service` | 200 | Alias, same legal title |
| `/favicon.svg` | 200 | Redirect final URL `/brand/biner-favicon.webp` |
| `/manifest.webmanifest` | 200 | Same route |
| `/robots.txt` | 200 | Same route |
| `/sitemap.xml` | 404 | No sitemap response |
| `/mou/00000000-0000-0000-0000-000000000000` | 410 | Retired route |
| `/api/health` | 200 | Public health endpoint |
| `/api/config` | 200 | Public config endpoint |
| `/api/market` | 200 | Public market endpoint |

The 404 sitemap and 410 retired MOU route are recorded baseline behavior. Query-auth states `/?auth=login` and `/?auth=register` were not exercised in this run. Run 527 did not persist a new screenshot artifact: Browser Run returned the PNG payload in a binary Buffer shape, and a later screenshot retry was rate-limited (HTTP 429). The 429 is a Browser Run control-plane limit, not an origin HTTP result. Existing screenshot and static-asset evidence remains in earlier Run 465/493/526 sections.

**Public baseline status:** HTTP status coverage for the 18 listed routes is refreshed; screenshot/viewport coverage and quantitative same-viewport comparisons remain PARTIAL / NO-GO.
Full evidence: `docs/gate0/evidence/run527-public-route-and-production-parity-20261226.md`.

### Run 527 auth-state render follow-up (2026-12-26T16:33:11.686+07:00 Asia/Jakarta)

Browser Run Playwright confirmed `/?auth=login` and `/?auth=register` both return HTTP 200 and render their respective forms. `/owner/login` and `/admin/login` return HTTP 200 and render username/password inputs; hydrated page titles are `Owner Login | Biner` and `Admin Login | Biner`. No form was submitted. This closes the query-auth route/render check only; screenshot viewport coverage and quantitative comparison remain open. Owner bootstrap and production role/assignment enforcement remain NO-GO.

## Run 527 follow-up — quantitative screenshot comparison (2026-12-26T16:45:20.349+07:00 Asia/Jakarta)

Gate 0 screenshot comparison workflow #8 succeeded operationally and uploaded `gate0-public-screenshot-comparison-8` (artifact ID `17904392747`, digest `sha256:dc6a86cddd89a3f23d8dccbb69dc8fd4c36dd628cf46c2d32c68e212fd2fa8b2`). Results:

| Route | Viewport | Global SSIM | Local SSIM 8×8 | MAE | Exact pixels | Result |
|---|---:|---:|---:|---:|---:|---|
| `/admin/login` | 1440×900 | 0.812664 | 0.946654 | 0.008194 | 76.9656% | REVIEW |
| `/terms` | 1440×900 | 1.000000 | 1.000000 | 0 | 100% | PASS |

Admin differences are concentrated in the login card, brand/title, controls and footer; the outer-left/right regions are 0.999869 SSIM. Source inspection found a 0.62s `.auth` arrival animation in `src/ui.js:927` with keyframes/reduced-motion handling in `src/public-shell.js`. The font stack references Inter but no local font-face/import was found. Renderer/font-rasterization or capture timing is a plausible explanation, not yet proven. No public/auth source change was made.

Incomplete Run527 PNG artifacts were removed after PNG chunk validation showed truncated IDAT data; they are not part of the accepted baseline. The Playwright capture workflow #5 completed with 17/17 screenshots blocked by Cloudflare edge HTTP 403; see the Run 527 workflow result below.

## Run 527 — public baseline capture workflow #5 (2026-12-26T16:51:34.674+07:00 Asia/Jakarta)

- Route contract check: 21/21 routes matched expected status, including /?auth=login 200, /?auth=register 200, /sitemap.xml 404 and retired MOU sentinel 410.
- Screenshot step: 17/17 blocked by Cloudflare edge HTTP 403 challenge from the GitHub Actions Playwright browser. No site screenshot from this artifact is accepted. Root comparison summary: 0 compared, 2 blocked.
- Artifact gate0-public-baseline-5, ID 17905655214, SHA-256 digest 2378c7478c7ad3da8fb6406f7b0dffb0f303dedb06f1857a96284c457c8669eb.
- The Browser Run capture endpoint is separately rate-limited for 51,672 seconds. The valid historical screenshots from Run 465/493/523/526 remain the available baseline; fresh complete screenshot coverage is still open.

Status: HTTP route matrix PASS; screenshot/viewport/SSIM baseline remains PARTIAL / NO-GO due edge challenge and capture quota.


## Run 532 fresh public capture attempt — 2026-12-26 20:31 WIB

- The existing 21-route status contract and prior HTTP evidence remain the available route baseline.
- Fresh Cloudflare Browser Rendering `/content` request to the public root returned HTTP 429 with Retry-After 37,550 seconds before an origin response was obtained.
- Direct web retrieval attempts for the root, `/robots.txt`, and `/sitemap.xml` returned tool-level inaccessible/internal errors; these are not origin HTTP statuses.
- No new screenshot was captured or accepted. This is a capture-service quota blocker, not evidence of site downtime.
- Same-viewport screenshot coverage and quantitative visual comparison remain PARTIAL / NO-GO.
- Evidence: `evidence/run532-independent-security-public-market-rollback-20261226.md`.


## Run 533 — Supplemental public security-probe telemetry

Seven-day Cloudflare Workers Observability results filtered to Worker script `biner` (2026-12-19T14:33:20Z through 2026-12-26T14:33:20Z; `dry=true`) show direct and encoded probes for secret/config/debug paths. Selected direct paths (`/.env`, `/.env.production`, `/.env.local`, `/.git/config`, `/.git/HEAD`, `/.aws/credentials`, `/backend/.env`, `/auth.json`, `/credentials.json`, `/docker-compose.yml`, `/config/secrets.yml`) returned 404. Encoded variants returned 404. `/api/.env`, `/api/env` and `/api/debug/env` returned 401/404 only. No 200 was observed for the selected secret-file/debug paths.

This is supplemental aggregate telemetry, not a complete HTTP route smoke test, visual screenshot baseline, or proof that every public route is correct. PUBLIC_BASELINE remains PARTIAL until the approved route/status/screenshot matrix is complete.

Evidence: [Run 533](evidence/run533-api-external-consumer-rollback-control-20261226.md).


## Run 536 — public retrieval and screenshot retry result

- Web retrieval attempts for `https://biner.my.id/`, `/robots.txt`, and `/sitemap.xml` returned a tool-level inaccessible result; no HTTP status can be asserted from those attempts.
- Cloudflare Browser Rendering screenshot at viewport 390×844 returned HTTP 429, Retry-After 26,447 seconds. Do not retry before the server-provided interval expires.
- No screenshot bytes or SHA-256 were produced. Public route/status/screenshot matrix remains PARTIAL; no public source was changed.
- Evidence: [Run 536](evidence/run536-deployed-v89-source-d1-auth-default-market-20261226.md).

## Run 538 retrieval attempt

- Direct DNS/HTTP retrieval of \`https://biner.my.id\` from the current execution environment did not return an origin HTTP status.
- No route is marked PASS/FAIL from this attempt; status remains **BELUM DIKETAHUI**. No screenshot or SHA-256 visual artifact was produced.
- Prior Run 536 evidence still records edge HTTP 403 on screenshot retrieval. The public baseline remains incomplete; approved public pages were not changed.
- Evidence: \`docs/gate0/evidence/G0-538_OWNER-SESSION-GLOBAL50-UI-READBACK.md\`.


## Run 539 public retrieval retry — 2026-12-27T02:25:38+07:00 Asia/Jakarta

- Web retrieval attempts for `/`, `/privacy`, `/terms`, `/admin/login` and `/owner/login` returned tool-level inaccessible/internal errors. No origin HTTP status is inferred from these results.
- Cloudflare Browser Rendering `/content` returned HTTP 429, Ray ID `a7027bc9ecf6ccf8-SJC`, with a server-provided wait of 16,346 seconds. No retry was sent after the rate-limit response.
- No screenshot bytes or SHA-256 were produced in this run. Route runtime status and same-viewport visual comparison remain BELUM DIKETAHUI/PARTIAL. Approved public/auth pages were not changed.
- Evidence: [Run 539](evidence/run539-exact-head-ci-production-d1-public-recheck-20261227.md).


## Run 539 — supplemental 24-hour Worker route telemetry

Cloudflare Workers Observability dry query `biner-g0-539-public-routes-only`, run `bys9v4jffwvi1mbe6xzxmbwi`, covers 2026-12-25T19:29:11Z–2026-12-26T19:29:11Z and filters the deployed Worker script `biner`.

| Route | Observed status/count | Evidence type |
|---|---:|---|
| `/` | 200 × 69 | Worker request telemetry |
| `/index.html` | 200 × 7 | Worker request telemetry |
| `/privacy` | 200 × 8 | Worker request telemetry |
| `/privacy-policy` | 200 × 6 | Worker request telemetry |
| `/terms` | 200 × 19 | Worker request telemetry |
| `/terms-of-service` | 200 × 7 | Worker request telemetry |
| `/admin` | 200 × 4 | Worker request telemetry |
| `/owner` | 200 × 4 | Worker request telemetry |
| `/admin/login` | 200 × 22 | Worker request telemetry |
| `/owner/login` | 200 × 7 | Worker request telemetry |
| `/manifest.webmanifest` | 200 × 26 | Worker request telemetry |
| `/favicon.svg` | 301 × 4 | Worker request telemetry |
| `/api/health` | 200 × 4 | Worker request telemetry |
| `/api/config` | 200 × 4 | Worker request telemetry |
| `/api/market` | 200 × 46 | Worker request telemetry |
| `/favicon.ico` | 404 × 46 | Worker request telemetry |
| `/robots.txt` | 404 × 13 | Worker request telemetry |
| `/sitemap.xml` | 404 × 5 | Worker request telemetry |

A sample of status-0 `/favicon.ico` events was inspected and showed Worker outcome `canceled` with a HeadlessChrome user agent; those events are not origin HTTP responses. Telemetry establishes observed status for the routes above but does not replace synthetic route smoke tests, complete route inventory, current screenshots or same-viewport visual comparison.

The current Browser Rendering request remains rate-limited (HTTP 429, Ray ID `a7027bc9ecf6ccf8-SJC`, wait 16,346 seconds); no screenshot/hash was produced. PUBLIC_BASELINE remains PARTIAL / NO-GO.
Evidence: [Run 539](evidence/run539-exact-head-ci-production-d1-public-recheck-20261227.md).


## Run 540 — Browser Rendering retry window not elapsed

The last Browser Rendering response was HTTP 429 with Retry-After 16,346 seconds at 2026-12-27 02:25 WIB. At 03:26 WIB this server-provided wait had not elapsed, so no retry was made. No new screenshot bytes or SHA-256 were produced. Existing route telemetry remains supplemental HTTP evidence only; same-viewport screenshot coverage and quantitative visual comparison remain PARTIAL / NO-GO. No public/auth source was changed.

Evidence: [Run 540](evidence/run540-final-qa-restore-and-production-recheck-20261227.md).


## Run 540 follow-up — direct public-route retrieval

Direct web retrieval was attempted for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login`. All five returned tool-level inaccessible/internal errors. These are not origin HTTP statuses and are not treated as evidence of site downtime or route failure. Browser Rendering's prior 16,346-second Retry-After window had not elapsed; no screenshot retry was made. Public route/status/screenshot matrix remains PARTIAL / NO-GO.


## Run 541 public capture recheck — 2026-12-27T04:33:17+07:00 (Asia/Jakarta)

- Existing baseline artifacts are not empty: Run 465 includes desktop captures for `/`, `/privacy`, `/terms` and Admin/Owner login captures; Run 491 includes the root mobile screenshot at 390×844. Run 478 retains earlier route-status evidence.
- Browser Rendering's last server Retry-After was 16,346 seconds from approximately 02:25:38 WIB; this window had not expired at 04:33:17 WIB (earliest retry approximately 06:58:04 WIB). No screenshot retry was made before expiry.
- Direct web open of `https://biner.my.id/` returned a tool-level internal error, not an origin HTTP status. No site downtime is inferred.
- Complete public-route runtime matrix, route-specific login screenshots, same-viewport before/after comparison and visual diff remain incomplete. Public baseline remains PARTIAL / Gate 0 NO-GO.

## Run 542 public retrieval recheck (2026-12-27T05:29:04+07:00 Asia/Jakarta)

Direct web retrieval attempts for /, /robots.txt, /sitemap.xml, and /login returned tool-level inaccessible/internal errors. These results do not establish origin HTTP status or site downtime. Browser screenshot retry window recorded in Run 541 had not elapsed at this timestamp; no screenshot file, SHA-256 evidence, or same-viewport comparison was produced. PUBLIC_BASELINE remains PARTIAL / NO-GO.

Evidence: [Run 542](evidence/run542-exact-head-restore-prod-qa-schema-recheck-20261227.md).


## Run 545 — public route retrieval and Browser Rendering capture (2026-12-27T08:35+07:00)

- Browser Rendering captured and stored six JPEG viewport artifacts on `audit/gate0-v11`:
  - `evidence/public-root-mobile-390x844.jpg` — 390×844 — SHA-256 `8887ebefc0f18317a4c227de258c158334b292ca539db875999d58747f739f4b`.
  - `evidence/public-root-desktop-1440x900.jpg` — 1440×900 — SHA-256 `8b4b406ac0fdafb0672a96c849990e3c9a9402ae072aa9a62f088385d32e4723`.
  - `evidence/public-privacy-desktop-1440x900.jpg` — 1440×900 — SHA-256 `19a696fa127ec9fd6d8479a1cb86588aa2bceecfe062d312c52fb819d57810fa`.
  - `evidence/public-terms-desktop-1440x900.jpg` — 1440×900 — SHA-256 `bea27e6ef35376f07a3dee4644afa4428335cc201013e0f335c800c6cfa6d6cb`.
  - `evidence/public-admin-login-desktop-1440x900.jpg` — 1440×900 — SHA-256 `6f15e6cd51ff9729bf229ce9af05b545bbafe302fe99ac5375aeeaf53607b1df`.
  - `evidence/public-owner-login-desktop-1440x900.jpg` — 1440×900 — SHA-256 `42c452745c71c25019e97f6dc0c144072072f075e37b200f9a7bea84a0905c7d`.
- All six files are stored in the existing audit branch; no public/auth source was changed. The mobile root capture visibly preserves the existing public marketing copy and asset-market content; this is baseline evidence, not a request to alter the frozen public page.
- Direct web open for `/`, `/privacy`, `/terms`, `/admin` and `/owner` still returned tool-level Internal Error / inaccessible results. No origin HTTP status or site downtime is inferred.
- Existing Run 539 telemetry remains supplemental route-status evidence. Current synthetic HTTP smoke results, route aliases/assets, and same-viewport visual comparison are still incomplete; PUBLIC_BASELINE remains PARTIAL / NO-GO.

Evidence: [Run 545](evidence/run545-g0-537-direct-owner-admin-global50-exact-restore-20261227.md).


### Run 545 current HTTP status recheck

- Fresh Browser Rendering content checks returned HTTP **200** for `/` (title `Biner | BINER`), `/privacy` (`Kebijakan Privasi | BINER`), `/terms` (`Syarat dan Ketentuan | BINER`), `/admin/login` (`Admin Login | Biner`) and `/owner/login` (`Owner Login | Biner`).
- The root links extractor returned `/`, `/?auth=register`, `/?auth=login`, `/privacy` and `/terms`. A crawl of the root completed with one page only; it did not establish status for the remaining route aliases/assets.
- Current status for `/index.html`, `/admin`, `/owner`, `/privacy-policy`, `/terms-of-service`, `/favicon.svg`, `/manifest.webmanifest`, `/robots.txt`, `/sitemap.xml`, `/mou/{uuid}` and individual static assets remains supported by earlier Run 465/481 evidence only; fresh Run 545 rechecks are still required for a complete matrix.
- Same-viewport before/after pixel/SSIM comparison is not yet run.


### Run 545 current canonical route and public API status matrix

### Run 545 current canonical route and public API status matrix — 2026-12-27T08:44+07:00

Capture method: Cloudflare Browser Rendering `content` endpoint, JavaScript-enabled Chromium, `waitUntil=domcontentloaded`; response `meta.status`, `meta.finalUrl`, title and content type recorded. No authenticated session or private credentials used.

| Route | HTTP | Final URL / title | Evidence |
|---|---:|---|---|
| `/` | 200 | `Biner | BINER` | Fresh content check |
| `/index.html` | 200 | `Biner | BINER` | Fresh content check |
| `/admin` | 200 | `Admin Login | Biner` | Fresh content check |
| `/owner` | 200 | `Owner Login | Biner` | Fresh content check |
| `/admin/login` | 200 | `Admin Login | Biner` | Fresh content check + screenshot |
| `/owner/login` | 200 | `Owner Login | Biner` | Fresh content check + screenshot |
| `/privacy` | 200 | `Kebijakan Privasi | BINER` | Fresh content check + screenshot |
| `/privacy-policy` | 200 | `Kebijakan Privasi | BINER` | Fresh content check |
| `/terms` | 200 | `Syarat dan Ketentuan | BINER` | Fresh content check + screenshot |
| `/terms-of-service` | 200 | `Syarat dan Ketentuan | BINER` | Fresh content check |
| `/favicon.svg` | 301 → 200 | Redirects to `/brand/biner-favicon.webp` | Fresh redirect chain |
| `/brand/biner-favicon.webp` | 200 | `image/webp` | Fresh content check |
| `/manifest.webmanifest` | 200 | `application/manifest+json` | Fresh content check |
| `/robots.txt` | 200 | `text/plain` | Fresh content check |
| `/sitemap.xml` | 404 | No sitemap response | Fresh content check |
| `/mou/00000000-0000-0000-0000-000000000000` | 410 | Retired route | Fresh content check |
| `/api/health` | 200 | `application/json` | Fresh content check |
| `/api/config` | 200 | `application/json` | Fresh content check |
| `/api/market` | 200 | `application/json` | Fresh content check |

Root link extraction discovered `/?auth=login` and `/?auth=register`; their separate query-state recheck was rate-limited (HTTP 429 from Browser Rendering), so those two states remain BELUM DIKETAHUI for this run. Individual non-favicon static asset paths beyond the tested favicon remain BELUM DIKETAHUI. The route matrix is substantially refreshed, but pixel/SSIM comparison and asset-by-asset smoke coverage remain open; PUBLIC_BASELINE is PARTIAL / NO-GO.


### Run 545 live public API body evidence

### Run 545 live public API body evidence (2026-12-27T08:46:52+07:00 Asia/Jakarta)

- `/api/config` returned HTTP 200 with JSON: `mode=KOIN_PREVIEW`, `koin.engine=READY`, `minimumPerRound=100`, `maximumPerRound=100000`, `initialProvisioning=0`, `provisioning=ADMIN_MANUAL`, `topUp=DISABLED`, `rounds.enabled=false`, `adminWinrate.global=NOT_CONFIGURED`, payout total multiplier 1.85–1.95 including stake.
- `/api/market` returned HTTP 200 with `source=Kraken`, `isLive=true`, `stale=false`, `marketAvailable=true`, `tradingMode=SANDBOX`, and symbols PAXGUSDT/BTCUSDT/ETHUSDT/BNBUSDT/SOLUSDT/XRPUSDT/USDT.
- The public market response is the legacy market snapshot and does not satisfy the four-symbol Member Market Reference contract. Current production API status is therefore available, but product parity is not.


### Run 545 Member auth query-state status recheck

- `/?auth=login`: HTTP 200; final URL preserved; document title `Biner | BINER`.
- `/?auth=register`: HTTP 200; final URL preserved; document title `Biner | BINER`.
- The Browser Rendering `content` response is the server HTML wrapper and did not expose a rendered form/DOM state. A screenshot attempt for the login query state was rate-limited (HTTP 429), so the modal's visible state and screenshot evidence remain BELUM DIKETAHUI.
- Both query-state URLs are therefore route-available (HTTP 200), but their client-rendered auth UI acceptance is not closed.


### Run 545 higher-quality root desktop and qualitative visual comparison

- Higher-quality root desktop capture: `evidence/public-root-desktop-1440x900-q60.jpg` — 1440×900, DPR 1, JPEG quality 60, 2-second post-navigation wait; SHA-256 `d37c31db22e68665f38cbff840c83b0b7b65b2ea19b822b76b30f49654cbde16`.
- Qualitative side-by-side comparison with the prior Run 465 root screenshot at the same 1440×900 viewport: header/logo, hero text/artwork, award strip, feature row and market ticker layout are unchanged. Quote values and percentage changes differ, consistent with the live market snapshot; no structural visual regression was observed.
- Pixel/SSIM numeric comparison has not been run. The prior and current captures are different image encodings/quality, so the qualitative result is not reported as a pixel-equivalence test.

## Run 546 live API and browser capture recheck (2026-12-27T09:32:29+07:00)

- Cloudflare Browser Rendering retrieved `https://biner.my.id/api/config` with origin HTTP 200 (CF-Ray `a704e9014ddb94ee-DFW`). The live response advertises maximumPerRound 100000, minimumPerRound 100, Global NOT_CONFIGURED, rounds.enabled false, topUp DISABLED and payout total multiplier 1.85–1.95. This is direct live API evidence, not a browser-origin outage.
- The first screenshot requests captured the pre-hydration spinner and were removed. Loaded screenshots captured after `.nx-public-landing` became visible (`networkidle2`, 1-second post-selector wait): desktop `docs/gate0/screenshots/run546-public-root-1440x900-loaded.svg` SHA-256 `d1065507a335bd7cbdb30162d74efe4086e32eca3fbb3a8507c34235276585c6`; mobile `docs/gate0/screenshots/run546-public-root-390x844-loaded.svg` SHA-256 `712802d1bd66156c9b067a8539125a9a678c51297ae392e60542111d36377b34`. Both are 1440×900 and 390×844 at DPR 1. Pre-hydration spinner captures were removed from the audit branch. The loaded mobile capture was manually compared with Run 522 at the same 390×844 viewport: no structural layout drift was observed; dynamic ticker offset and live market values differ. Pixel/SSIM scoring has not been computed.
- Direct web retrieval errors are tool-level errors and are not treated as origin HTTP status. Same-viewport pixel/SSIM comparison and full asset coverage remain open.


## Run 546 root route verification — 2026-12-27T09:36+07:00

Cloudflare Browser Rendering retrieved `https://biner.my.id/` with origin HTTP 200, title `Biner | BINER`, final URL unchanged. The current HTML meta description is `BINER digital asset wallet and trading platform`. This public copy may be inconsistent with the approved closed-loop non-cash BINER Member contract. The public page is frozen; this is recorded as a content-review risk only, with no public/auth source change.

The 1440×900 DPR 1 screenshot is persisted at `docs/gate0/screenshots/run546-public-root-1440x900.svg`; SHA-256 `c52c449c893f780436a418bf44ed8eedcc87bac15b7d68d7d923be1c42034930`. The live `/api/config` endpoint separately returned HTTP 200 and continues to advertise maximumPerRound=100000 and Global NOT_CONFIGURED.

## Run 546 live market endpoint status

`GET /api/market` returned HTTP 200 via Cloudflare Browser Rendering. Payload source Kraken, isLive=true, stale=false, updatedAt 2026-12-27T02:38:09.536Z. Symbols exposed: PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT, XRPUSDT, USDT/USD. The approved Member symbols require BTC/USDT, ETH/USDT, XAU/USD, EUR/USD; current payload has no EUR/USD and uses PAXGUSDT instead of canonical XAU/USD.


## Run 548 frozen-public content recheck — 2026-12-27T11:29:58+07:00

Cloudflare Browser Rendering successfully retrieved the root page HTML. Its current meta description remains `BINER digital asset wallet and trading platform`. This is a pre-existing frozen-public-content mismatch against the approved non-cash Member contract. The root page was not changed. Existing Run 481 route-status evidence and Run 465 screenshot artifacts remain the route/screenshot baseline; same-viewport before/after visual comparison and remaining public route captures are still incomplete.


Run 548 capture note: a fresh 1440×900 screenshot request was attempted through Cloudflare Browser Rendering but returned HTTP 429 (rate limit) before a screenshot artifact was produced. No screenshot hash is claimed for this attempt. Existing Run 465 screenshot artifacts remain the current persisted visual baseline; a same-viewport comparison is still outstanding.


## Run 549 — candidate source-diff scope check

PR #170 `src/ui.js` changed hunk locations are limited to `adminView`, `ownerView`, `memberBack`, Member Koin polling/notification/modal functions, the shared delegated click handler, and Admin Koin provisioning. No public landing or public login/register renderer hunk was found. `src/index.js` contains control-auth/session API changes. Because the shared delegated click handler changed, public/auth regression remains PARTIAL until the same-viewport route smoke and visual comparison are complete. This source-diff inspection is not a substitute for the missing runtime screenshots or complete public-route acceptance.

## Run 553 — latest canonical-domain visual baseline result (2026-12-27T16:31:14+07:00 Asia/Jakarta)

Latest capture workflow: BINER Public Visual Baseline Run #12, run ID 52074401259, exact candidate head e8df3ad31e65afe7ef17c8f7fe1d71ddf7e4542d. Artifact ID 17962330693; ZIP SHA-256 4e53e168c40987b6aa282df00ab364e520c59c29191da38ba4a0f8bccf10964d.

- 48 screenshot captures: 24/48 valid overall.
- workers.dev: 24/24 across 12 routes and both viewports.
- Canonical https://biner.my.id: 0/24; all 12 routes at desktop and mobile returned Cloudflare HTTP 403 challenge pages.
- HTTP route matrix: 82/86 gating requests passed; four canonical routes failed: /, /index.html, /?auth=login and /?auth=register.
- No WAF bypass, exception, rule change or production deployment was made. workers.dev evidence is supplemental and does not satisfy the canonical-domain baseline.
- Workflow conclusion SUCCESS is not the acceptance result because route probes use continue-on-error; the baseline manifest remains NO_GO.

**Public baseline: NO-GO** until canonical-domain public routes render the approved application pages and same-viewport captures/visual comparison pass without weakening the security policy.


## Run 554 recheck — exact current candidate head

Latest public visual baseline remains Run #12 on PR #166 exact head e8df3ad31e65afe7ef17c8f7fe1d71ddf7e4542d. Artifact manifest confirms desktop 1365×900 DPR 1 and mobile 390×844 DPR 2; captures 24/48. workers.dev is 24/24 PASS. Canonical https://biner.my.id is 0/24 in Playwright: all 12 public/admin/owner/auth/legal route captures at both viewports show HTTP 403 “Just a moment...” challenge pages. The same run's raw HTTP smoke is 82/86; four root/auth-entry routes return 403, while other canonical paths return 200 in the raw probe. The browser/raw discrepancy remains unresolved.

Run #12: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52074401259. The direct web-reader retry against the canonical domain was inaccessible and is not counted as new HTTP evidence. No new public screenshots or production changes were made in Run 554. **Public baseline remains NO-GO.**

## Run 555 Cloudflare 403 diagnosis — 2026-12-27T18:31:03+07:00

The latest canonical-domain capture remains Run #12 (24/48 captures; workers.dev 24/24; biner.my.id 0/24; HTTP smoke 82/86). A fresh read-only Cloudflare zone inspection confirms Browser Integrity Check setting browser_check=on and security_level=medium. Cloudflare's current documentation says Browser Integrity Check may challenge missing/non-standard User-Agent values; its supported-browser documentation excludes automated browser frameworks such as Playwright for solving production challenges. This makes an automation-specific challenge the leading explanation for the screenshot result, but does not prove the cause of each request or a human-visitor outage.

No WAF/security setting was changed. A same-viewport capture using a normal human browser plus request-level Security Event/Ray ID evidence is still required. Do not treat the green workflow status as a public-baseline PASS; the manifest remains NO-GO. Evidence: evidence/run555-canonical-domain-edge-config-and-production-schema-recheck-20261227.md.


## Run 556 — exact canonical-domain 403 attribution and new browser baseline collector (2026-12-27T19:34:36+07:00)

Cloudflare Security Event and HTTP request data now prove the prior canonical-domain 403s were Bot Fight Mode managed challenges against automated clients, not evidence of a general public-site outage. The zone has `fight_mode=true`; matching events show source `botFight`, rule ID `bot_fight_mode`, action `managed_challenge`. The public smoke User-Agent `BINER-Gate0-public-route-smoke/1.0` received 403 at 07:21:13Z. Playwright `HeadlessChrome/161.0.8219.4` received the same challenge across the public, admin, owner and legal route set from 07:21:37Z to 07:21:59Z. Representative Ray IDs and exact route evidence are in [Run 556](evidence/run556-bot-fight-mode-public-403-correlation-and-market-recheck-20261227.md).

Normal browser requests were separately observed with HTTP 200 for the canonical root and loaded assets/API: Chrome 141 at 11:58:27Z–11:58:28Z, Chrome 150 at 12:09:18Z, and Mozilla at 12:14:21Z. Cloudflare Browser Rendering also retrieved the root page with origin HTTP 200 and title `Biner | BINER`. The prior Run 555 BIC hypothesis is superseded for these exact events: BIC is enabled, but the request-level event source is Bot Fight Mode.

Added a read-only Cloudflare Browser Rendering collector, tests and audit workflow. It targets both existing hosts, all 12 route probes, and desktop 1365×900 DPR 1 / mobile 390×844 DPR 2; it writes a per-capture SHA-256 manifest and screenshot artifact. Audit Biner CI #4377 passed 440/440 tests with deployment skipped. Browser Rendering run #2 (`52108942889`) was still in progress and run #3 (`52108949323`) pending at report time. **Do not mark the public baseline PASS until the exact 48-capture artifact is uploaded and the same-viewport visual comparison is documented.**

No security setting or public/auth source was changed. Overall public baseline remains **NO-GO** pending the complete artifact and visual comparison.


## Run 557 — canonical root screenshot proof (2026-12-27T20:30:01+07:00 Asia/Jakarta)

Cloudflare Browser Run through the connected account session successfully captured the canonical root page at 1365×900 DPR 1 and 390×844 DPR 2. Files and SHA-256 values are recorded in [Run 557 evidence](evidence/run557-browser-run-credential-diagnosis-and-live-d1-recheck-20261227.md). This proves two root screenshots only, not the complete 48-capture route matrix. GitHub Actions Browser Run runs #2/#3 failed at the Cloudflare API authentication layer (HTTP 401, error code 10000); no origin status was returned. The workflow secret's precise cause is BELUM DIKETAHUI; official permission requirement is Browser Run - Edit / Browser Run Write. Public baseline remains PARTIAL / NO-GO.


## Run 557 — 48/48 browser screenshot capture (2026-12-27T20:30:01+07:00 Asia/Jakarta)

Captured all 12 baseline routes on both existing hosts at identical viewport contracts:

- `biner.my.id`: 24/24 HTTP 200 captures.
- `biner.premiumdigital-id.workers.dev`: 24/24 HTTP 200 captures.
- Total: 48/48 screenshots, each with SHA-256.
- Desktop: 1365×900, DPR 1. Mobile: 390×844, DPR 2.
- Routes: /, /index.html, /?auth=login, /?auth=register, /admin, /owner, /admin/login, /owner/login, /privacy, /privacy-policy, /terms, /terms-of-service.
- Consolidated per-image manifest: `screenshots/run557-browser/manifest-run557-48.json`.
- Capture acceptance PASS. Visual comparison and public API/asset route matrix remain pending; public baseline remains PARTIAL / NO-GO.


## Run 557 — same-viewport root visual comparison

Compared canonical-domain and workers.dev root screenshots at 1365×900 DPR 1 and 390×844 DPR 2. Header/logo, hero, awards, feature row, ticker placement, carousel, CTA and footer geometry match. Dynamic ticker values differ as expected between capture times. No structural layout drift was observed. This is a qualitative comparison only; numeric pixel/SSIM and the remaining 11 routes are pending. Public baseline remains PARTIAL / NO-GO.


## Run 558 — public content contract discrepancy

48/48 screenshot captures from Run 557 are stored with SHA-256; representative root desktop/mobile canonical-vs-workers.dev visual comparison found no structural layout drift, only dynamic ticker value changes. Source inspection now identifies a public content discrepancy: `src/ui.js` line 5 metadata describes a digital-asset wallet/trading platform, and `src/legal-pages.js` line 2 still references wallet, simulated trading and transaction/deposit/withdrawal processing. This conflicts with the approved closed-loop non-cash Koin game. Public pages remain frozen and were not modified; the discrepancy is recorded as a release/legal consistency blocker pending owner approval. API route/asset matrix and per-route visual diff remain pending.


## Run 559 — current live recheck attempt (2026-12-27T21:28:57+07:00 Asia/Jakarta)

- Cloudflare Browser Rendering content request returned HTTP 429 / rate-limit on the first route; subsequent requests were not sent within the same limit window.
- Direct container probes could not resolve either existing hostname. The web reader also could not open the canonical URL. These are execution-environment limitations, not evidence that the public site is down.
- Last valid baseline remains Run 557: 48/48 HTTP 200 screenshots across the 12-route matrix on canonical domain and workers.dev at desktop 1365×900 DPR 1 and mobile 390×844 DPR 2, each with SHA-256. Root same-viewport qualitative comparison found no structural drift.
- Numeric pixel/SSIM scoring, per-route comparison for the other 11 routes, and the public API/asset matrix remain incomplete. Public metadata/legal copy discrepancy recorded in Run 558 remains unresolved because public pages are frozen.
- Public baseline remains PARTIAL / NO-GO. No WAF, security, DNS, public route, auth page or source setting was changed.
- Evidence: `evidence/run559-production-owner-qa-public-recheck-20261227.md`.


### Run 559 follow-up — 2026-12-27 — Browser Rendering retry window

- The Cloudflare Browser Rendering API returned HTTP 429 with a requested wait of 33,897 seconds. Do not retry within that cooldown. This is a service rate limit, not an HTTP status from the public website.
- Direct container DNS resolution also failed in this environment. Run 557 remains the last successful public route/screenshot evidence; numeric SSIM, 11-route visual diff and API/asset matrix remain pending.


## Run 562 — source parity and route/asset inventory — 2026-12-27T23:26:00+07:00 Asia/Jakarta

Current main was compared with deployed-v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.

- `src/legal-pages.js`, `src/public-shell.js`, `src/static-assets-core.js`, `src/static-assets-extra.js` and `src/static-assets-brand.js` are byte-identical between deployed v89 and main.
- `src/ui.js` differs as a whole, but `isPublicLandingRoute`, `publicLandingMarketCard`, `publicLandingView` and `authView` are byte-identical. A comparison of matching CSS rules for the 63 unique classes used by public landing/auth found zero changed rules.
- `src/index.js` differs as a whole, but the non-API public route handler is byte-identical: favicon redirect, manifest, static asset maps, legal aliases, retired MOU route, app shell paths and 404 fallback.
- Source-declared static asset inventory is 22 paths: 5 brand, 6 core and 11 extra. Individual current HTTP status for every asset remains BELUM DIKETAHUI.
- Run557 remains the last successful persisted route screenshot baseline: 48/48 captures for 12 routes, 2 hosts and fixed desktop/mobile viewports. Only root qualitative comparison is complete; 11 route visual comparisons and numeric pixel/SSIM remain pending.
- Fresh web-reader opens for /, /privacy, /terms and /manifest.webmanifest were inaccessible at tool level; they are not origin HTTP status results. Browser Rendering is on the Run561 HTTP 429 cooldown and was not retried.
- `/robots.txt` returned 200 in Run557, but no source declaration was found in the Worker non-API route handler or the three static asset maps; source owner remains BELUM DIKETAHUI.
- Run546 live `GET /api/config` reported maximumPerRound=100000; current main source returns 50000. Production API parity remains unresolved because production D1 is still migration 0028 and Worker v89 is unchanged.
- Public metadata/legal copy still describes wallet/trading/deposit/withdrawal/exchange concepts. Public/auth pages remain frozen; no source change was made.

Source parity is PASS for the listed public/auth components, but public baseline remains **PARTIAL / NO-GO** until runtime recapture, all-asset HTTP checks, per-route visual comparison and API parity are evidenced. Full evidence: [Run 562](evidence/run562-public-baseline-source-parity-and-route-asset-inventory-20261227.md).


## Run 566 — canonical-domain retrieval retry (2026-12-28T01:32:31+07:00 Asia/Jakarta)

- Fresh web-reader attempts for `https://biner.my.id/`, `/api/health` and `/api/config` returned a tool-layer internal retrieval error stating the URLs were not accessible.
- These results do not contain an origin HTTP status, response headers, Worker trace or screenshot; they are not evidence of a 403 response or site downtime.
- Last persisted screenshot set remains Run 557. Canonical-domain route status, same-viewport visual comparison across all public routes and complete static-asset HTTP coverage remain **BELUM DIKETAHUI / PARTIAL**.
- No WAF, Browser Integrity Check, route, public component or deployment setting was changed.
