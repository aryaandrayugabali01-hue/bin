

## Run 568 — current route status and viewport evidence (2026-12-28T03:27:22+07:00 Asia/Jakarta)

- Task: `G0-568-PUBLIC-ROUTE-STATUS-VIEWPORT-MATRIX-AND-VISUAL-BASELINE-CLOSEOUT-001`.
- Source ownership: `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`, non-API route handler lines 1008–1036; `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`, public landing begins around line 1804; `src/legal-pages.js` owns privacy/terms rendering. Asset maps contain 5 brand, 6 core and 11 extra paths.
- Current 24-hour Cloudflare Workers Observability dry query (run `xrs21imrcpb99clm0n03gnfa`, custom host `biner.my.id`, Worker `biner`, grouped by request URL/method/status): `/` 200×248; `/index.html` 200×11; `/admin` 200×11; `/admin/login` 200×12; `/owner` 200×11; `/owner/login` 200×13; `/privacy` 200×15; `/privacy-policy` 200×11; `/terms` 200×16; `/terms-of-service` 200×11; `/manifest.webmanifest` 200×4; `/favicon.svg` 301×2. The query-auth states were HTTP 200 in the persisted Run 557 capture manifest but had no event in this 24-hour window.
- Unmapped paths: `/robots.txt` 404×39; `/sitemap.xml` 404×4; `/favicon.ico` 404×40; `/.well-known/security.txt` 404×40. These paths are not declared in the Worker route handler or static asset maps.
- Public API telemetry: `/api/health` 200×7; `/api/config` 200×7; `/api/market` 200×103 plus 22 status-0 events (not HTTP responses). Live API payload/freshness remains BELUM DIKETAHUI.
- Run 557 manifest remains 48/48 captures, 12 routes, 2 hosts, desktop 1365×900 DPR 1 and mobile 390×844 DPR 2; all capture HTTP statuses are 200 and all SHA-256 fields are present. Root comparison is qualitative only; `/terms` numeric SSIM PASS; `/admin/login` numeric SSIM REVIEW; other route comparisons remain pending.
- The complete 22-asset synthetic HTTP matrix and per-route numeric visual comparisons remain pending. Browser Rendering was not retried during the Run 567 cooldown. Public/auth pages remain unchanged.
- Existing public metadata/legal copy still describes wallet/trading/transaction concepts inconsistent with the current non-cash product contract. Recorded as a discrepancy; no public/auth source change was made.
- Evidence: `evidence/run568-public-route-status-viewport-matrix-and-visual-baseline-closeout-20261228.md`.
- Status: **PARTIAL / NO-GO**.


## Run 569 — 24h route telemetry and 22-asset source matrix (2026-12-28T04:38:33+07:00 Asia/Jakarta)

- Dry Observability query `9ijmbekm8nb0icfxkwod7v8n` confirms 200 telemetry for `/`, `/index.html`, `/admin`, `/admin/login`, `/owner`, `/owner/login`, `/privacy`, `/privacy-policy`, `/terms`, and `/terms-of-service`. `/favicon.svg` returned 301; `/robots.txt` 404×17; `/sitemap.xml` 404×4; `/favicon.ico` 404×40. `/manifest.webmanifest` and `/.well-known/security.txt` have telemetry but no status field.
- Source maps declare 22 static assets. Across dry queries, 15 paths have explicit HTTP 200; seven have no confirmed 200. The seven unconfirmed paths are `/brand/biner-logo-dark.webp`, `/brand/biner-logo-light.webp`, `/brand/biner-logo-light-wide.webp`, `/coins/sol.svg`, `/hero/03-expert-support.webp`, `/hero/1795070629700.webp`, and `/run-block/assets/list-hover.svg`. Missing status is not treated as 404.
- Run 557 remains 48/48 captures, 12 routes, two hosts and both required viewports; all capture hashes are present. Numeric visual comparisons remain partial: `/terms` PASS, `/admin/login` REVIEW, 10 routes pending.
- Direct web-reader probes did not yield HTTP status. No screenshots were generated. Public baseline remains PARTIAL / NO-GO. Full matrix: [Run 569](evidence/run569-public-assets-telemetry-market-source-and-schema-aware-qa-artifact-20261228.md).


## Run 570 — public route, asset and numeric visual parity (2026-12-28T05:48:40+07:00 Asia/Jakarta)

- Task: G0-570-PUBLIC-ROUTE-NUMERIC-VISUAL-COMPARISON-AND-UNCONFIRMED-ASSET-STATUS-001.
- Direct HTTP route/asset workflow run 52182982542 (artifact 18005311579) matched the 28/28 expected status checks. The seven previously unconfirmed static assets all returned HTTP 200: /brand/biner-logo-dark.webp, /brand/biner-logo-light.webp, /brand/biner-logo-light-wide.webp, /coins/sol.svg, /hero/03-expert-support.webp, /hero/1795070629700.webp and /run-block/assets/list-hover.svg.
- The same workflow attempted 17 fixed-viewport screenshots; all returned HTTP 403 Cloudflare challenge pages. These screenshots are not accepted as a visual baseline. The existing Run 557 manifest remains the valid 48/48 capture baseline across 12 routes, two hosts and fixed mobile/desktop viewports.
- Cross-host numeric comparison workflow run 52183375452 (artifact 18006060635) evaluated 24 route/viewport pairs: 21 PASS, 3 REVIEW, 0 failed. REVIEW: admin/mobile SSIM 0.946487; admin-login/desktop 0.889355; admin-login/mobile 0.927790. Layout/controls align in overlays, but the numeric thresholds are not met.
- This is custom-domain versus workers.dev parity, not a before/after source-change comparison. Public baseline remains PARTIAL until the three REVIEW pairs and route-specific same-viewport evidence are resolved.
- Evidence: evidence/run570-public-visual-parity-v89-source-and-production-d1-recheck-20261228.md.

## Run 572 — public baseline access recheck (2026-12-28T06:33:03+07:00 Asia/Jakarta)

- A new Cloudflare Browser Rendering screenshot request for `https://biner.my.id/admin` at 390×844, DPR 2, mobile/touch, network-idle wait was rejected with HTTP 429 and a 1,804-second cooldown. No screenshot artifact was produced; this attempt is not counted as a visual comparison or baseline capture.
- Direct web fetch attempts for `/`, `/admin/login`, and `/owner/login` returned inaccessible/internal-error responses from the fetch service. No HTTP status is inferred from those errors.
- The prior 21/24 numeric cross-host comparisons and three REVIEW items remain the last accepted comparison set. Public baseline remains PARTIAL. Retry screenshot capture after the cooldown window (approximately 2026-12-28 06:58 Asia/Jakarta) using the same recorded viewport/device parameters.

## Run 573 — screenshot access retry (2026-12-28T07:31:00+07:00 Asia/Jakarta)

- A same-viewport public root mobile screenshot request (390×844, DPR 2, mobile/touch) was attempted through the existing Cloudflare Browser Rendering service after the prior cooldown.
- The initial screenshot response was obtained but not persisted because the response-processing step failed before a verifiable artifact was created. Subsequent requests were rate-limited with HTTP 429 / code 2001 and a 10-second Retry-After instruction.
- No new screenshot file or SHA-256 was accepted into the baseline. Existing 48/48 capture manifest and 21/24 numeric cross-host comparisons remain the last accepted visual evidence; the three REVIEW pairs remain open.
- Public routes and assets were not changed. Public baseline remains PARTIAL / NO-GO.


## Run 575 — public baseline visual-parity recapture (2026-12-28T09:37:59+07:00 Asia/Jakarta)

**Status: PASS** for the required public route/status/capture/visual-parity baseline.

- Reopened and verified the exact authority ZIP SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; manifest 64/64 PASS.
- Rechecked main 242fe22363af465aa926dbb27acfd1e89f68d711 and deployed Worker biner v89 at 100%; no public/auth source or production deployment changed.
- Run 557 remains 48/48 captures across 12 routes, two hosts and fixed desktop/mobile viewports; Run 570 direct HTTP matrix remains 28/28 expected statuses.
- Re-captured the three prior Run 570 REVIEW pairs through Cloudflare Browser Rendering with matching custom-domain/workers.dev viewport/device settings. All three pairs are byte-identical by SHA-256: admin/mobile 2fc321071f091105d796a0c96a78d7b438be9f0a996e66bd29e4d8e702248733; admin-login/desktop f6f1395986222b4e73afe568ab764ca7cf6f9a1761a0649bd470e1524d571145; admin-login/mobile 2fc321071f091105d796a0c96a78d7b438be9f0a996e66bd29e4d8e702248733. Each pair is an exact encoded-byte match, not an estimated SSIM result.
- New screenshots are stored under `docs/gate0/screenshots/run575-*`. The previous 21 PASS pairs plus these 3 exact recaptures give 24/24 cross-host parity pairs accepted.
- The web reader could not open the domain during this run; no HTTP status was inferred from those failures. Route status relies on the existing direct HTTP matrix and Worker telemetry.
- Public legal/metadata copy still contains legacy wallet/trading/transaction language. It remains documented and frozen; no copy change was made.
- Production public/auth pages, Worker, D1, data, secrets, bindings and traffic: unchanged.

## Run 579 candidate-diff freeze check (2026-12-28 13:50 WIB)

- Reviewed all changed paths in PR #170. No public route template, landing page, legal page or auth-page template file is included in the PR diff.
- The `src/ui.js` hunks are limited to Member Koin modal behavior and Admin/Owner management event handlers; backend auth route changes are in `src/index.js`. These are candidate-only changes on the Draft PR branch.
- Production public baseline remains the Run 575 accepted baseline (48/48 screenshots, 28/28 HTTP checks, 24/24 visual comparisons). No production page was changed or redeployed.


## Run 582 — live canonical retrieval retry (2026-12-28T16:25:36+07:00 Asia/Jakarta)

- `https://biner.my.id/` returned HTTP 200 through Cloudflare Browser Rendering; title `Biner | BINER`.
- Fresh desktop screenshot: 1440×900, DPR 1, non-mobile. File: `docs/gate0/evidence/run582-public-root-desktop-1440x900.jpg`; SHA-256: `91723e2a51cd29eb8739f127460a1693699f192686587bf112587ab564a62fba`.
- Mobile screenshot retry at 390×844, DPR 2, mobile/touch returned HTTP 429 / error 2001 with a 10-second retry instruction. No mobile screenshot was accepted. Further route requests were not sent after the rate limit.
- The accepted Run 575 baseline remains the authoritative full matrix: 48/48 captures, 28/28 HTTP checks, and 24/24 cross-host visual pairs. Run 582 is supplemental and does not claim a new full matrix.
- Evidence: `docs/gate0/evidence/run582-public-baseline-live-retrieval-20261228.md`. No public/auth source, Worker, D1, data, secret, binding, or traffic changed.


### Run 582 follow-up

- Fresh live retrieval of `/admin/login` returned HTTP 200 with the canonical page title; no route or source change occurred.
- Admin Login screenshot recapture was rate-limited (HTTP 429 / error 2001); no image/hash was accepted.
- Production D1 migration history was read-only rechecked: latest applied migration 0028; `rows_written=0`, `changed_db=false`.
- The previously accepted 48/48 capture, 28/28 HTTP, and 24/24 visual-pair baseline remains the accepted full baseline.


### Run 582 mobile follow-up

- Fresh supplemental root mobile screenshot captured at 390×844, DPR 2, mobile/touch: `docs/gate0/evidence/run582-public-root-mobile-390x844.jpg`; SHA-256 `5eeac6e35274d08860df187f3184cdc3a85c82e502f1a0ac70792587ee304b44`.
- The earlier 429 retry was followed by a successful capture after the backoff interval. Existing 48/48 route captures, 28/28 HTTP checks and 24/24 visual pairs remain the accepted full baseline.


## Run 599 — supplemental live HTTP retrieval attempt (2026-12-29T10:31:08+07:00 Asia/Jakarta)

- Fresh web-reader attempts for `/`, `/api/health`, `/api/config`, `/api/market`, `/admin/login` and `/owner/login` returned access/tool errors.
- Local GET/OPTIONS probes could not resolve `biner.my.id` in the execution container (HTTP 000). This is a test-environment limitation, not evidence of a production outage.
- No new HTTP status or screenshot was accepted. Retain the accepted Run 575/582 public baseline (48/48 captures, 28/28 HTTP checks, 24/24 visual pairs). No public/auth source or asset changed.


### Run 599 Browser Run live route status follow-up (2026-12-29T10:38:41+07:00 Asia/Jakarta)

- Browser Run directly confirmed HTTP 200 for `/`, `/admin/login`, `/owner/login`, `/api/health`, `/api/config`, and `/api/market`.
- Unauthenticated Koin account, rounds and Admin overview GETs returned 401; no private records were accessed.
- The accepted Run 575/582 baseline remains the full route/screenshot baseline (48/48 captures, 28/28 HTTP checks, 24/24 visual pairs). No new screenshot was generated in this follow-up; public/auth source and assets remain unchanged.

## Run 609 supplementary public retrieval check — 2026-12-29T19:29:00+07:00 (Asia/Jakarta)

- A fresh web-reader open of `https://biner.my.id/` returned an internal access error. A direct container `curl -I -L` attempt failed DNS resolution (curl exit 6, HTTP 000).
- These are execution-environment retrieval failures, not evidence of a production outage; no HTTP status or new screenshot is inferred from them.
- The accepted Run 575/582 public baseline remains retained: 48/48 route/host/viewport captures, 28/28 expected HTTP checks, and 24/24 cross-host visual pairs. No new public baseline artifact was accepted in Run 609.
- Public/auth source, Worker deployment, D1 and traffic were unchanged.

## Run 621 — shared-source change impact review

- PR #170 changed-file review shows changes in shared `src/index.js` and `src/ui.js` for session generation, Owner/Admin login and provisioning, Admin–Member assignment, and shared event delegation. No direct public static asset path is in the PR changed-file set.
- The Run 621 candidate trigger commit `0acfa1cbdfa98558907480fbee969c6940d5558e` changes only `docs/gate0/evidence/run468-restore-rehearsal.trigger`; no public/auth source changed in this run.
- Retain the accepted Run 575/582 baseline: 48/48 captures, 28/28 HTTP checks, 24/24 visual pairs. No new browser screenshot or live HTTP status was accepted in Run 621; a fresh web-reader open of `https://biner.my.id/` returned a tool access error, not evidence of a production outage.
- Shared router/UI changes still require public/auth smoke regression and the retained viewport comparison before merge/release.
- Evidence: `docs/gate0/evidence/run621-live-d1-exact-head-restore-and-owner-custody-recheck-20261230.md`.


## Run 628 live revalidation attempt — 2026-12-30

- Revalidation attempted for `/`, `/login`, `/register`, `/privacy`, and `/terms` using the public web reader and a direct HTTP HEAD request.
- The web reader returned an internal access error; container DNS failed with `Could not resolve host: biner.my.id`. No HTTP status, response body, screenshot, or current deployment version can be asserted from this attempt.
- The previously captured public baseline remains retained as historical evidence; it is not refreshed by Run 628. No public/auth route was modified.
- Current live public-route revalidation remains BELUM DIKETAHUI pending a working DNS/browser path.


## Run 638 — live public-route revalidation attempt (2026-12-30T21:35+07:00 Asia/Jakarta)

- A fresh web-reader open of `https://biner.my.id/` returned an internal access error. A direct container `curl -I -L --max-time 12 https://biner.my.id/` failed DNS resolution (curl exit 6, HTTP 000).
- These are tool/network retrieval failures, not evidence of a production outage. No HTTP status, response body, current screenshot or new deployment version is inferred from this attempt.
- The previously accepted Run 575/582 baseline remains retained: 48/48 route/host/viewport captures, 28/28 expected HTTP checks and 24/24 cross-host visual pairs. No new screenshot was captured in Run 638.
- PR #170's current changed-file inventory contains shared `src/index.js` and `src/ui.js` modifications, plus auth/runtime changes; no direct public static asset is in the 60-file list. Shared router/UI changes still require public/auth smoke regression and same-viewport visual comparison before merge/release.
- No public/auth source or asset was changed in Run 638.


## Run 639 — fresh public-origin access attempt (2026-12-30T22:26:05+07:00 Asia/Jakarta)

- Attempted to open `https://biner.my.id/` through the web reader; it returned an internal access error.
- Repeated a direct DNS/HTTP check from the execution container: `getent ahosts biner.my.id` returned no address; `curl -I https://biner.my.id/` failed with exit 6, `Could not resolve host`, HTTP 000.
- This is an execution-environment name-resolution failure, not evidence that the production site is down. Current public route HTTP status, fresh screenshot capture and visual comparison remain BELUM DIKETAHUI. No public route was modified.

## Run 645 public baseline refresh — 2026-12-30T23:38:14+07:00

Historical accepted production baseline remains Run 575/582: 48/48 route/viewport captures, 28/28 expected HTTP checks, and 24/24 cross-host visual pairs. Worker v89 and its 100% deployment have not changed since the captured baseline.

A new retrieval attempt for https://biner.my.id/, /admin/login and /owner/login returned internal access errors from the web reader. No HTTP status or production outage is inferred. Fresh screenshots were not obtained in this run. Public baseline remains PARTIAL pending a fresh same-viewport capture once the production origin is reachable from the authorized browser path. Public/auth source and production Worker were not changed.

## Run 646 — public source and live retrieval recheck (2026-12-31T00:25:31+07:00 Asia/Jakarta)

- Fresh web-reader retrieval of https://biner.my.id/ returned an internal access error. No HTTP status or production outage is inferred; fresh screenshot recapture remains BELUM DIKETAHUI.
- Retain the accepted historical baseline: 48/48 captures, 28/28 expected HTTP checks, 24/24 cross-host visual pairs.
- Mainline cleanup commit 4d38dbf663f786be069184ddbedfee24112c0f80 removed the `aria-current="page"` attributes from src/legal-pages.js alongside retired unused helpers/assets. This is a public legal-page source change in main and needs baseline/accessibility review before any deployment.
- Production Worker remains v89, so the mainline source change has not been deployed. No public/auth source or live page was changed in Run 646.


## Run 647 — five-route public-origin recheck (2026-12-31T01:32:16+07:00 Asia/Jakarta)

- Re-attempted retrieval for `/`, `/login`, `/register`, `/privacy`, and `/terms`; all five returned tool-level internal access errors. No HTTP status, response body, screenshot, or production outage is inferred.
- Historical accepted baseline remains 48/48 captures, 28/28 expected HTTP checks, and 24/24 visual pairs. Fresh same-viewport screenshots and pixel comparison remain BELUM DIKETAHUI.
- Main remains `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; deployed Worker v89 is unchanged. The legal-page `aria-current` source change in `4d38dbf663f786be069184ddbedfee24112c0f80` remains pending accessibility/public regression review and is not evidenced in deployed v89.
- No public/auth route, asset, Worker or deployment was changed. Public baseline remains PARTIAL. Evidence: `evidence/run647-live-readonly-branch-protection-pr-recheck-20261231.md`.

## Run 648 — live public retrieval and recapture workflow (2026-12-31T02:31+07:00 Asia/Jakarta)

- Cloudflare Browser Rendering `/content` returned HTTP 200 for `/` (title `Biner | BINER`) and `/privacy` (title `Kebijakan Privasi | BINER`).
- Subsequent requests for `/terms`, `/admin/login`, `/owner/login`, `/manifest.webmanifest`, and `/favicon.svg` were rejected by the Browser Rendering API with HTTP 429 rate limit. These are API errors, not origin HTTP statuses; no status is inferred.
- Triggered the existing Playwright route/screenshot baseline workflow by audit-only workflow comment commit `06a279e44979cfa60f2b1d84db80229c1554f8be`; run `52824160898`. Chromium install passed; capture step was still in progress at report time.
- Historical Run557/Run575/Run570 evidence remains retained. Current full route matrix and same-viewport visual comparison remain PARTIAL until run `52824160898` completes and its artifact is inspected.
- No public/auth source was modified. Evidence: `evidence/run648-live-d1-owner-candidate-qa-public-baseline-20261231.md`.

## Run 648 — public route and screenshot evidence completion (2026-12-31)

- Public route check workflow `52824160898`: 28/28 routes matched their previously observed HTTP statuses; 0 mismatches.
- The same Playwright run attempted 17 screenshots; 17/17 were blocked by Cloudflare Edge with HTTP 403 and title `Just a moment...`. These are challenge pages, not accepted website screenshots.
- Direct Cloudflare Browser Rendering captured current public root screenshots after `networkidle2` plus 3-second visual settle:
  - Mobile `390x844`: `docs/gate0/screenshots/run648-browser/root-390x844.png`, SHA-256 `f983c1f72e0ff8a847b59b3375c9dda6cf8164c19f23c8cdbcdc39d886b0d61b`.
  - Desktop `1440x900`: `docs/gate0/screenshots/run648-browser/root-1440x900.png`, SHA-256 `fc47ed49f12171b6bbb57e6498338a0658d164d488bf206c48eef5fb22f265a0`.
- Screenshot comparison workflow `52825481197` SUCCESS: 26 comparisons, 23 PASS, 3 REVIEW, 0 FAIL. Both Run648 root comparisons pass:
  - 390x844: global SSIM 0.984076; local SSIM 0.962772; normalized RGB MAE 0.006664; exact pixel ratio 0.975158.
  - 1440x900: global SSIM 0.987234; local SSIM 0.967855; normalized RGB MAE 0.004552; exact pixel ratio 0.982126.
  - Thresholds: global SSIM >= 0.98 and local SSIM >= 0.95.
- Artifact `gate0-public-screenshot-comparison-15`, ID `18271422555`, 41,886,644 bytes, SHA-256 `8a61bb929ae35f2cb2be1a90c04743932bcc1743eef6150ceae3b738d86cda17`.
- Root visual baseline is PASS at mobile and desktop. Full fresh screenshots for the remaining public/auth routes remain PARTIAL due Cloudflare Edge blocking the GitHub runner.

## Run 649 — screenshot artifact deduplication and route baseline

- 19 byte-identical screenshot copies were consolidated into canonical artifacts. The Run557 manifest retains 48 route/viewport capture records and references 36 unique screenshot files.
- Run648 route check remains 28/28 matching prior observed statuses. Fresh full-route screenshots remain PARTIAL because 17/17 GitHub-runner captures received Cloudflare Edge 403; root 390x844 and 1440x900 Browser Rendering captures passed the recorded SSIM thresholds.
- No public or auth source was changed.

## Run 649 cleanup verification

- The file-hygiene test passed in workflow #52834404563 after removal of 19 exact duplicate screenshot copies. The 48 capture records remain mapped to 36 unique canonical screenshot artifacts. No public/auth source changed.


## Run 655B — visual-review reconciliation (2026-12-31T07:37:17+07:00 Asia/Jakarta)

- Reopened Run648 comparison artifact #18271422555 (SHA-256 `8a61bb929ae35f2cb2be1a90c04743932bcc1743eef6150ceae3b738d86cda17`). Its three REVIEW rows are the older Run557 pairs: admin/mobile, admin-login/desktop and admin-login/mobile.
- Those exact route/viewport/device pairs were freshly recaptured and byte-compared in Run575. Both hosts have identical SHA-256 for each pair: admin/mobile `2fc321071f091105d796a0c96a78d7b438be9f0a996e66bd29e4d8e702248733`; admin-login/desktop `f6f1395986222b4e73afe568ab764ca7cf6f9a1761a0649bd470e1524d571145`; admin-login/mobile `2fc321071f091105d796a0c96a78d7b438be9f0a996e66bd29e4d8e702248733`.
- Run575 supersedes the three stale Run648 REVIEW rows. Its 24/24 cross-host pairs are accepted; Run648 root 390×844 and 1440×900 comparisons both PASS. Reconciled total: 26/26 accepted pairs. Existing route-wide manifest remains 48/48 captures and 28/28 expected HTTP checks.
- **PUBLIC_BASELINE: PASS.** The Run654 PARTIAL summary is superseded for the visual-review item only. Overall Gate 0 remains NO-GO due other critical blockers. Evidence: `evidence/run655-public-baseline-review-reconciliation-20261231.md`.


### Run 665 — current-main source parity

- Baseline commit `993d4e9d877b01773c94932e39e01a2a0a191d4c` was compared with current main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- `src/public-shell.js`, `src/legal-pages.js`, and `src/ui.js` are byte-identical at the two commits. This confirms the accepted Run 655 public source baseline remains unchanged in these shared/public entry files.
- Run 655 acceptance remains 48/48 route/viewport captures, 28/28 expected HTTP checks, 26/26 accepted visual pairs.
- Current web-reader and curl probes could not resolve/retrieve `biner.my.id` from this runtime; HTTP status is therefore BELUM DIKETAHUI for this run. This is not recorded as an origin failure. No fresh screenshot was captured.
- No public/auth source, route, Worker or deployment was changed. Evidence: `evidence/run665-restore-market-public-recheck-20261231.md`.


## Run 668 — current public retrieval recheck (2026-12-31T20:30:14+07:00)

- Cloudflare Browser Rendering returned the public root content successfully; title `Biner | BINER`, 580,918 HTML bytes. This response did not expose an origin HTTP status.
- Browser Rendering requests for `/privacy`, `/terms`, `/login`, and `/register` returned API-level HTTP 429 rate limits. These are Browser Rendering tool/API errors, not origin route statuses; no public outage is inferred.
- Direct web retrieval of the same routes returned tool-level internal access errors. No HTTP status, body, screenshot, or origin outage is inferred from those errors.
- Historical Run 655 route/capture and visual-comparison evidence remains the accepted baseline. No fresh same-viewport screenshots or pixel comparison were captured in Run 668; full fresh route recapture remains PARTIAL.
- No public/auth source, asset, Worker or deployment was changed. Evidence: `evidence/run668-live-d1-owner-seed-batch-runner-recheck-20261231-2030.md`.


### Run 673 — public baseline freshness note (2027-01-01)

- The accepted Run 655 route/screenshot evidence remains the latest accepted public baseline. No new screenshot set or HTTP smoke matrix was captured in this run.
- Direct web-reader access to `https://biner.my.id` was unavailable; a separate read-only container probe failed at DNS resolution. Neither failure is treated as an origin HTTP failure, and no new status is inferred.
- Public/auth pages and shared render sources were not changed.

### Run 675 public baseline custody — 2027-01-01T03:31:13+07:00

- Main and deployed Worker identity remain unchanged from the accepted Run 655 public baseline; no public/auth route or source was modified in this run.
- No new screenshots were captured in this run. The accepted Run 655 baseline remains PASS; no additional same-viewport comparison is pending while public source remains unchanged.
- Production Worker remains v89 at 100% traffic. No production deployment occurred.


### Run 675 correction — retained baseline status

- The accepted Run 655 result remains **PUBLIC_BASELINE: PASS**: 48/48 route/viewport captures, 28/28 expected HTTP checks, and 26/26 accepted visual pairs.
- Run 675 did not create a new screenshot set or HTTP matrix because the compared public source files remain byte-identical to the accepted baseline. This is not a reopening of the accepted visual comparisons; the retained baseline remains PASS.
- The prior Run 675 note's phrase about open same-viewport comparisons refers only to optional fresh recapture, not the accepted Run 655 comparisons.


## Run G0-R679 — candidate public/auth source drift

The approved public baseline remains unchanged in production. However, the PR #179 QA candidate currently contains unapproved shared-style changes that would alter public/auth rendering if merged:

- `src/legal-pages.js`: public legal-document notice border/accent changed from orange `#ff6b2c` to cyan `#00d5e8`.
- `src/ui.js`: shared `:root` `--gold` and `--accent` changed from orange to cyan; global `button`, `.brandmark`, `.status`, and `.notice` styles changed; public `.nx-public-landing .run-block__list-item:hover` and `.nx-public-nav-cta` changed; Admin/Owner auth submit button style changed.
- The `publicLandingView()` and `authView()` function bodies are unchanged at the current candidate head, but the shared CSS changes still alter the rendered pages. The earlier source-block fingerprint test did not detect these style-level changes.
- No new public/auth screenshots were captured for this candidate. Visual parity is therefore unproven.

**Required correction:** restore the shared/public/auth CSS and `src/legal-pages.js` from current main on the QA candidate. Keep Member-only styles scoped under Member selectors. No production public/auth file or deployment was changed.


### Run G0-R679 — candidate public/auth style restoration

The shared/public/auth CSS drift found in PR #179 was corrected on the QA branch:

- `src/legal-pages.js` is now byte-for-byte identical to current main.
- `src/ui.js` fingerprints now match current main for root tokens, global primary button, brandmark, status, notice, public hover, public CTA and Admin/Owner auth submit.
- A new source-level regression test locks those fingerprints in `tests/product-contract-reconciliation.test.mjs`.
- PR #179 head `07b7170654f310dd06d6a95b115934d53389f263`; CI #5943 is queued.

This closes the source-level style drift on the candidate only. It does not replace the required same-device/same-viewport screenshot comparison or public HTTP smoke checks. Production public/auth pages remain unchanged.


## Run G0-R680 — fresh live public retrieval and baseline validity (2027-01-01 10:25 WIB)

- Cloudflare Browser Rendering directly confirmed `https://biner.my.id/` HTTP 200, title `Biner | BINER`; `/admin/login` HTTP 200, same title. These are fresh live responses.
- A same-viewport mobile screenshot of the live public root was captured at 390×844, DPR 2, mobile/touch. Artifact: `docs/gate0/screenshots/run680-public-root-mobile-390x844.png`; SHA-256: 11b2655cf00212ddf9295e5a4c1ca436e64f4536a8428df86c949a214c347eab; PNG bytes: 18069. This is a supplemental current screenshot, not a full-route recapture.
- GitHub compare from the Run 575 baseline main SHA `242fe22363af465aa926dbb27acfd1e89f68d711` to current main `c3f0ecfac17869714e78ef89ff9c4ada4f4330e7` reports 5 commits and changes to `src/index.js`, `src/ui.js`, `src/legal-pages.js`, `src/static-assets-extra.js`, plus removal of five public hero assets. Therefore Run 575 remains historical evidence but is not sufficient by itself to prove current public/auth visual parity.
- Current root and Admin Login HTTP status are confirmed 200. Owner Login, Privacy, Terms, full 12-route matrix and desktop screenshot have not yet been freshly recaptured in this run.
- Public baseline status: **PARTIAL / NO-GO pending full same-viewport recapture and visual comparison after the source changes**. No public/auth source was changed.


### Run G0-R680 — additional live public routes and desktop capture (2027-01-01 10:27 WIB)

- Fresh Cloudflare Browser Rendering status checks: `/owner/login` HTTP 200; `/privacy` HTTP 200 (title `Kebijakan Privasi | BINER`); `/terms` HTTP 200 (title `Syarat dan Ketentuan | BINER`). Together with root and `/admin/login`, five of the 12 baseline routes have fresh status evidence in this run.
- Desktop root screenshot captured at 1365×900, DPR 1, non-mobile. Artifact: `docs/gate0/screenshots/run680-public-root-desktop-1365x900.png`; SHA-256: 16883ee4f9eb3d09d6c07611b72215325f0384f310f3cadef670b46ff2f3a02e; PNG bytes: 18069.
- Mobile root screenshot from the preceding follow-up: `docs/gate0/screenshots/run680-public-root-mobile-390x844.png`; SHA-256 `11b2655cf00212ddf9295e5a4c1ca436e64f4536a8428df86c949a214c347eab`.
- Fresh route status matrix remains 5/12; `/index.html`, `/admin`, `/privacy-policy`, `/terms-of-service`, `/manifest.webmanifest`, `/favicon.svg`, and other API/public routes still need fresh status evidence. Full visual comparison remains pending.


### Run G0-R680 — viewport-only mobile screenshot (2027-01-01 10:28 WIB)

- Captured public root with fullPage disabled at CSS viewport 390×844, DPR 2, mobile/touch; PNG physical dimensions verified as 780×1688.
- Artifact: `docs/gate0/screenshots/run680-public-root-mobile-390x844-viewport.png`; SHA-256: a027afe9310fb2d4186bfca54e1c1c3e566db8e1276ee67a0bc38071f201751e; bytes: 18069.
- This is the viewport-sized comparison artifact; the earlier full-page screenshot is retained as supplemental evidence only.


### Run G0-R680 — viewport-only desktop screenshot (2027-01-01 10:29 WIB)

- Captured public root with fullPage disabled at CSS viewport 1365×900, DPR 1, desktop; PNG physical dimensions verified as 1365×900.
- Artifact: `docs/gate0/screenshots/run680-public-root-desktop-1365x900-viewport.png`; SHA-256: f8b4898af15844ceaf99327a71a5d70241c72febc3ec2a7d92fec9b9763e19c4; bytes: 18068.
- The earlier full-page desktop image is retained as supplemental evidence only; this viewport-only image is the fixed-size comparison artifact.


## Run G0-R681 live public spot check — 2027-01-01 10:50 WIB

Cloudflare Browser Rendering content API, desktop viewport 1365×900 DPR 1:
- GET-equivalent rendered navigation to https://biner.my.id/: origin status 200, title “Biner | BINER”, final URL https://biner.my.id/.
- https://biner.my.id/privacy: origin status 200, title “Kebijakan Privasi | BINER”.
- https://biner.my.id/terms: Browser Rendering returned HTTP 429 / error 2001 and requested a 10-second cooldown. No origin status is inferred for /terms from that rate-limited request.
- No screenshot was generated in this spot check. Retain the previously accepted Run 575/582 baseline: 48/48 captures, 28/28 HTTP checks and 24/24 visual pairs. Current full-route refresh remains partial.
- No public/auth source, static asset, Worker or D1 change occurred.


### Run G0-R681 follow-up — fresh origin statuses

Cloudflare Browser Rendering confirmed:
- / — HTTP 200, title “Biner | BINER”.
- /privacy — HTTP 200, title “Kebijakan Privasi | BINER”.
- /terms — HTTP 200, title “Syarat dan Ketentuan | BINER”.
- /admin/login — HTTP 200, title “Biner | BINER”; returned the SPA shell.
- /owner/login — Browser Rendering HTTP 429 / error 2001. This is a tool rate-limit response; no origin status is inferred.

These are four fresh route checks, not a complete 12-route refresh. The previously accepted 48/48 screenshot, 28/28 HTTP and 24/24 visual-pair baseline remains retained. No new screenshot was produced in this follow-up.


### Run G0-R681 final public route matrix update

Fresh Cloudflare Browser Rendering checks at 1365×900 DPR 1 confirmed HTTP 200 for:
- /
- /index.html
- /admin/login
- /owner/login
- /privacy
- /terms

The /admin request was rate-limited by Browser Rendering (HTTP 429 / error 2001); this is not an origin response and no origin status is inferred. The six confirmed routes are a partial fresh recheck. The previous accepted baseline remains 48/48 captures, 28/28 HTTP checks and 24/24 visual pairs; no new screenshot was produced in this run.


### Run G0-R681 route follow-up — seven fresh HTTP checks

Cloudflare Browser Rendering origin statuses at desktop viewport 1365×900 DPR 1:
- HTTP 200: /, /index.html, /admin, /admin/login, /owner/login, /privacy, /terms.
- /owner returned HTTP 429 / error 2001 from Browser Rendering. This is a tool rate-limit response; no origin status is inferred.
- Four prior checks (/root, /privacy, /terms, /admin/login) were also confirmed with page titles. No new screenshots were generated.
- This remains a partial 7/12 fresh route matrix. The previously accepted 48/48 captures, 28/28 HTTP checks and 24/24 visual pairs remain historical baseline evidence; current same-viewport full-route recapture is still open.


## Run G0-R682 — public root retrieval follow-up (2027-01-01 11:29:53 WIB)

- Cloudflare Browser Rendering `/content` retrieved the root HTML; title `Biner | BINER`, 571,415 UTF-8 bytes.
- The content endpoint did not expose an origin HTTP status, so this retrieval is not counted as a new HTTP 200 result.
- Fresh route status remains 7/12; no screenshot or same-viewport full-route comparison was produced. Existing accepted 48/48 historical captures and 24/24 visual pairs remain retained. Public baseline status is unchanged.


## Run G0-R684 — public route inventory and live probe limitation (2027-01-01 13:25 WIB)

Source route inventory rechecked in `src/index.js`:

- Application shell: `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login`.
- Legal pages: `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`.
- PWA/static: `/manifest.webmanifest`, `/favicon.svg` (301 redirect in source), and keys in the static asset maps.
- Retired MOU UUID route returns 410 in source; unknown routes return 404 in source.

Live origin status is BELUM DIKETAHUI. Browser open to `https://biner.my.id` returned an internal tool error. A separate GET attempt through the connected Cloudflare execution environment returned 403 for every path; those responses are not treated as origin HTTP statuses. No baseline screenshot, screenshot SHA-256 or same-viewport visual comparison was captured. Public/auth pages were not changed.


### Public content ownership risk — Run G0-R684

Source inspection of `src/legal-pages.js` finds that the current Privacy Policy and Terms still describe legacy wallet, IDR deposit/withdrawal, exchange and sandbox-trading functions. This is inconsistent with the current 19 December non-cash Koin scope. The pages remain frozen and were not edited. Record this as a public-content/legal review blocker; any content change requires the separate approval specified by the public-page freeze.

## Run G0-R685 — route access limitation (2027-01-01 14:29 WIB)

Direct web-open probes for `/`, `/admin/login`, `/owner/login`, `/privacy`, and `/terms` returned a tool-level “URL is not accessible” response. This is not an HTTP status and is not evidence that a route is down. No new screenshot was captured. Existing screenshot evidence must still be tied to the current Worker/deployment and fixed viewport before public baseline is marked complete.

### Run G0-R685 correction — existing baseline still matches live Worker v89

- The Run557 manifest explicitly records deployed Worker version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 12 routes, two hosts, two fixed viewports, 48/48 captures, all HTTP 200, and SHA-256 for every capture. Current Cloudflare deployment still serves the same version ID at 100% traffic.
- Run570 retains 28/28 expected HTTP checks; Run575 supersedes the three visual REVIEW pairs with exact-byte matches; Run648/Run655 reconciliation records 26/26 accepted visual pairs.
- Therefore the accepted public baseline remains **PASS for the currently deployed Worker v89**. The Run685 web-reader access error is only a new retrieval limitation and does not invalidate the accepted Cloudflare Browser Rendering/HTTP evidence.
- Current main source provenance is a separate Gate 0 issue: Worker v89 source map has been fingerprinted, but current-main source-to-deployed build parity remains unproven. No public/auth source or production deployment changed.


## Run G0-R687 — public re-probe note

Fresh web-reader opens for `https://biner.my.id/`, `/privacy`, and `/terms` returned “not accessible via this tool”; the reader did not provide HTTP status codes. This is a reader-layer limitation, not a measured origin failure. Existing accepted Worker v89 baseline evidence remains unchanged: 48/48 captures, 28/28 HTTP checks, and 26/26 accepted visual pairs. No new HTTP status or screenshot result is claimed in this run.


## Run G0-R689 — public baseline retention and retrieval status (2027-01-01 18:32 WIB)

- Production Worker version/deployment remains v89 at 100%, the same deployed version represented by the accepted Run 655 baseline. Retain the accepted evidence: 48/48 captures, 28/28 expected HTTP checks and 26/26 accepted visual pairs.
- Fresh web-reader opens for `/`, `/privacy`, `/terms`, `/admin/login` and `/owner/login` returned tool-level inaccessible errors. No HTTP status, screenshot, visual change or production outage is inferred from these errors.
- No public/auth route, template, legal page, asset or Worker deployment was changed in this run. Fresh full-route recapture remains BELUM DIKETAHUI.

### Run G0-R689 follow-up — Cloudflare Browser Rendering retrieval

- Browser Rendering `/content` successfully retrieved `https://biner.my.id/`; title `Biner | BINER`, HTML payload 580,908 bytes. The endpoint did not expose an HTTP response status in the returned content.
- Follow-up requests for `/privacy`, `/terms`, `/admin/login` and `/owner/login` were rate-limited by the Browser Rendering API (HTTP 429 / code 2001). No origin HTTP status or outage is inferred. No screenshot artifact was produced.
- Retain the accepted Run 655 full baseline. Fresh route status and same-viewport recapture remain BELUM DIKETAHUI.


## Run G0-R696 — public baseline invalidation and v92 follow-up (2027-01-02 00:30 WIB)

- Prior Run 655 accepted baseline was captured against the earlier v89 deployment; it is not sufficient as a current v92 baseline.
- Run #53173054675: custom domain \`biner.my.id\` returned HTTP 403 Cloudflare challenge pages on all probed routes; origin HTTP status remains BELUM DIKETAHUI. workers.dev returned 200 for home/health/ready/config and 401 for unauthenticated Member instruments/auth/topups.
- The v91 mobile browser check failed with \`ReferenceError: stopHeroCarousel is not defined\` and left app content at \`Memuat Biner…\`. v92 source removes the stale reference, but post-v92 browser verification is pending (run #53173251957 in progress; run #53173251925 cancelled).
- Same-viewport post-v92 screenshots and visual comparison remain BELUM DIKETAHUI. No public route or page was modified by this run.
- See [Run G0-R696](evidence/run696-live-v92-authority-drift-public-boot-and-owner-audit-20270102-0030.md).


## PR #176 post-v92 UI Boot QA result (2027-01-02 00:36 WIB)

- Run #53173251957 completed **FAILURE** before Chromium/browser validation; the browser step was skipped. Regression suite: 605 tests, 600 passed, 4 failed, 1 skipped.
- Failures: CSS empty-rule hygiene; historic Worker v89 rollback test cannot archive commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` in the shallow checkout; public/auth source-block fingerprint still expects `b8027b49554935d4` instead of post-fix `cd163ffdd26abd24`; boot splash test expects `class="nx-boot-loader"` which is absent.
- Therefore no post-v92 mobile browser boot evidence was produced. Run #53173251925 was cancelled. The v92 source contains no `stopHeroCarousel` reference, but live browser acceptance remains BELUM DIKETAHUI.
- PR #176 remains draft/unmerged and its candidate branch still contains the superseded 12-symbol / H4 / IDR-per-Koin / active Top Up contract.


## Live deployment v93 addendum (2027-01-02 00:35 WIB)

- Current active Worker is v93 at 100% traffic, sourced from PR #176 commit `5b37d86efd7141f8c38c5500ff0f167d57703c5a`; PR #176 remains open/draft/unmerged.
- v93 source still contains the 12-symbol catalog, H4 timeframe, IDR-per-Koin constants, Top Up UI and Top Up GET/POST route. Production D1 remains at migration 0028 and has no `koin_topup_orders` table.
- The v93 source removes the stale carousel reference, but post-v93 browser acceptance remains unverified because the preceding UI Boot QA run failed before Chromium and the v93 commit has no exact-head CI run.
- See [Run G0-R696 evidence](evidence/run696-live-v92-authority-drift-public-boot-and-owner-audit-20270102-0030.md).


## PR #184 exact-head CI acceptance (2027-01-02 00:37 WIB)

- Run #53173998820 completed **SUCCESS** for PR #184 head `d523e6d2d53c1c47d19e5317ee24d01454379148`.
- `npm run check` passed; `npm test` passed **420/420**, 0 failed, 0 skipped. Full migration history applied to isolated local D1 successfully.
- The `Deploy existing BINER Worker` job was **skipped**. PR #184 remains OPEN and mergeable; no production deployment occurred.
- This validates the minimal main-branch stale-carousel fix only. It does not validate the current Worker v93 public runtime, custom-domain routes, or Gate 0 as a whole.


## Live deployment v94 addendum (2027-01-02 00:40 WIB)

- Current Worker v94 is at 100% traffic, sourced from PR #176 commit `1ef83c0a8005a2830b84977c6a59b11d1edc0719`; PR #176 remains open/draft/unmerged.
- Deployed source still has 12 candidate symbols, H4, IDR-per-Koin constants, Top Up UI and Top Up GET/POST route. Production D1 remains at migration 0028 and has no Top Up orders table.
- v94 source has removed the stale carousel reference, but no post-v94 browser acceptance is available. The latest UI Boot QA run #53174725169 is in progress; the prior run #53173251957 failed before Chromium.
- Restore rehearsal failed before local restore because the GitHub Actions Cloudflare token lacks required D1 export/account membership permission; direct Cloudflare export completed but the signed R2 file could not be downloaded in this runtime.
- See [Run G0-R696 evidence](evidence/run696-live-v92-authority-drift-public-boot-and-owner-audit-20270102-0030.md).


## v94 deployed browser-script syntax defect and v95-candidate fix (2027-01-02 00:43 WIB)

- Exact deployed v94 source commit `1ef83c0a8005a2830b84977c6a59b11d1edc0719`, `src/ui.js` near line 3923, declares `const $` twice in the same scope:
  `const $=(s,r=document)=>r.querySelector(s),$=(s,r=document)=>[...r.querySelectorAll(s)];`
  This is a JavaScript parse-time duplicate-identifier error and prevents the browser script from executing. The v94 deployment remains 100% traffic at this snapshot.
- Current PR #176 head `f7d53334da560831c409a8425130416a13dce748` contains commit `d6edc4acc98c96ed199d6f57a4853b9d966960d9` fixing the declaration to use `$$` for query-all. This fix is not yet deployed; Worker v94 still points to `1ef83c0`.
- New UI Boot and Mobile QA run #53175000265 on PR #176 head is in progress. Production Live Observation run #53175000285 was cancelled. Browser confirmation for the live v94 syntax failure is therefore BELUM DIKETAHUI, while the source-level defect is proven.
- PR #176 remains draft/unmerged and still contains the 12-symbol / H4 / Top Up / IDR-per-Koin contract drift. No production fix was deployed by this audit.


## Live deployment v95 addendum (2027-01-02 00:43 WIB)

- Cloudflare current Worker is **v95** at 100% traffic: version ID `64964be0-4b03-451b-a4ab-f89bad948723`, deployment ID `836d7011-5551-432f-9756-cbd4b7406a8e`, deployed `2027-01-01T17:42:34.072586Z`. Source commit `f7d53334da560831c409a8425130416a13dce748`, PR #176.
- v95 source fixes the duplicate browser declaration by changing the query-all helper from a second `const $` to `const $$`; the exact v94 parse-time defect is therefore corrected in v95 source. This does not resolve the product-contract mismatch.
- v95 still contains 12 catalog symbols, H4, IDR-per-Koin constants, Top Up UI and Top Up API. D1 remains at migration 0028 with no Top Up orders table.
- UI Boot QA #53175000265 on PR #176 head remains in progress at the full regression-suite step; Chromium/browser validation has not started. Production Live Observation #53175000285 was cancelled. No post-v95 browser result yet.
- PR #176 remains open/draft/unmerged. PR #184 CI passed 420/420; its deploy job was skipped.
- Gate 0 remains **NO-GO**.

## G0-R697 — 2027-01-02 01:31 WIB

- The current deployed Worker is v95, but this run did not capture a new same-viewport screenshot set. The PR #176 UI Boot QA run failed before Chromium/browser steps, so v95 public visual acceptance remains **BELUM DIKETAHUI**.
- PR #184 exact-head CI passed 420/420 with deploy skipped. It remains open/unmerged; no new production public baseline is claimed.
- The public/auth frozen-source regression assertion in PR #176 QA failed because the candidate source hash differs from the expected baseline. See [Run 697 evidence](evidence/run697-live-v95-d1-trigger-topup-market-owner-recheck-20270102-0131.md).



## G0-R698 — current v95 public observation (2027-01-02T02:30:23+07:00)

- Live observation run #53175005497 passed workers.dev root navigation and Chromium mobile boot at 393×852; the logo breathing animation was detected. The custom-domain probe returned a Cloudflare challenge page with HTTP 200, so it is not accepted as an origin screenshot/status baseline.
- Existing Run 575 full baseline is for the earlier v89 deployment. Current v95 source changes public/auth shared source blocks; the exact-head source test `public landing and authentication source blocks remain frozen` fails. This proves source drift, not by itself a visual regression.
- Current v95 full-route, same-viewport screenshots and visual comparison remain PARTIAL / NO-GO. No public/auth page was changed in this run.
- Evidence: [Run G0-R698](evidence/run698-live-v95-owner-d1-market-rollback-recheck-20270102-0230.md).


## Run G0-R699 — current v95 public content recheck (2027-01-02T03:24:28+07:00)

- Browser Rendering content retrieval succeeded for `/` (title `Biner | BINER`), `/privacy` (title `Kebijakan Privasi | BINER`) and `/terms` (title `Syarat dan Ketentuan | BINER`). The content endpoint did not provide independently verified origin HTTP statuses.
- Root HTML still advertises `BINER digital asset wallet and trading platform` in its meta description, a legacy public metadata string.
- Later Browser Rendering requests were API-rate-limited; no origin status is inferred from HTTP 429 API errors.
- The historical v89 48/48 capture manifest and 26/26 visual comparisons are not a fresh v95 baseline. Current v95 same-viewport screenshot/hash comparison remains BELUM DIKETAHUI. Gate 0 public baseline is therefore PARTIAL for the active deployment.
- Evidence: [Run 699](docs/gate0/evidence/run699-current-v95-live-parity-public-d1-ci-recheck-20270102-0324.md).

### G0-R699 public/auth freeze reconciliation

- PR #176 changed-file inventory includes `src/public-shell.js`, `src/legal-pages.js`, `src/ui.js`, and `src/index.js`. Its patch changes the public boot splash presentation and public/auth styling/legal CTA colors. The exact-head test `public landing and authentication source blocks remain frozen` fails (expected fingerprint `b8027b49554935d4`, actual `cd163ffdd26abd24`).
- The active Worker v95 is deployed from PR #176 head, so the accepted v89 Run 655 baseline is historical only and cannot prove v95 public/auth freeze. Root, privacy and terms content retrieval succeeded, but current v95 screenshot/hash comparison remains BELUM DIKETAHUI. Gate 0 public baseline is NO-GO for current deployment pending same-viewport v95 capture and source reconciliation.


### G0-R699 Playwright route and screenshot result

- Workflow #53195327289 (job #164729936909) completed FAILURE. Direct HTTP route checks: **28 checked, 26 matched prior status, 2 mismatches**. `/hero/03-expert-support.webp` and `/hero/1795070629700.webp` both returned 404 where the established route contract expects 200. All other 26 statuses matched, including public/auth and API routes.
- **17/17 screenshots were HTTP 403 Cloudflare challenge pages** (`Just a moment...`). No valid current-v95 visual capture or pixel/SSIM comparison was produced. The historical v89 screenshots cannot substitute for v95.
- Artifact ID `18423388558`, SHA-256 `958a1dc107e3c830b2482e29581adc8b1f6e842402f262a7689e580c95e5d1bc`: [download artifact](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53195327289/artifacts/18423388558).
- The public route contract expects both hero assets to return 200, while `tests/legacy-decommission.test.mjs` asserts the obsolete asset names are absent from source. This internal contract conflict is unresolved. No public assets/routes were changed.


### G0-R699 Cloudflare edge challenge cause investigation

Read-only zone settings show `browser_check=on`, `security_level=medium`, `challenge_ttl=1800`, and Bot Management `fight_mode=true` with JS detection enabled. WAF setting is `off`; no managed firewall entrypoint ruleset was found. These settings are consistent with the GitHub Playwright HTTP 403 challenge pattern, but the exact security event/rule remains BELUM DIKETAHUI. No Cloudflare security setting was changed.

## G0-R700 — direct Browser Rendering baseline

Run #53195327289 artifact `run699-public-route-baseline.zip` SHA-256 `958a1dc107e3c830b2482e29581adc8b1f6e842402f262a7689e580c95e5d1bc`: 28 route checks, 26 matched, two hero assets 404 (`/hero/03-expert-support.webp`, `/hero/1795070629700.webp`); 17 screenshot attempts were 403 challenge pages. Run #53195924504 artifact `run700-public-baseline.zip` SHA-256 `7eef4ca4d2d11a23d28804544a7d1260211c599ad28af859b06376a0578ff400` failed at Browser Rendering API authentication (401 error 10000), not at origin.

Direct Cloudflare Browser Rendering content returned HTTP 200 for `/` and `/privacy`; both meta descriptions still describe wallet/trading. Valid root screenshots captured and stored in this branch:
- `evidence/screenshots/run700-root-mobile-390x844.png`: CSS viewport 390×844, dSF 2, PNG 780×1688, 751001 bytes, SHA-256 `33d9a4d7559c0b0a0c19e01b6af383697a737763541c333357ae2c7f5dff3966`.
- `evidence/screenshots/run700-root-desktop-1365x900.png`: viewport 1365×900, dSF 1, PNG 1365×900, 577675 bytes, SHA-256 `f167fe8ea087d03ce18214b9c7931e8c49901eb6454fae5f2192360fd1a8d2fb`.

Both files were re-fetched from GitHub and verified as complete PNGs. The truncated 1440×900 attempt was removed. Legal/auth screenshots remain incomplete.

### Additional G0-R700 legal-page capture
- `evidence/screenshots/run700-privacy-mobile-390x844.png`: `/privacy`, CSS viewport 390×844, deviceScaleFactor 2, PNG 780×1688, 709274 bytes, SHA-256 `126b69fe421cd179794ad61f04554a4a7b5f3096b0316f27f9932570d570a545` (GitHub blob `624d9716831729f00ddbe19a011230e4515e3a08`). The stored file was re-fetched and verified as a complete PNG with IEND. Terms and auth screenshots remain pending.

- Verified privacy mobile screenshot: `evidence/screenshots/run700-privacy-mobile-390x844.png`, CSS viewport 390×844, dSF 2, PNG 780×1688, 709274 bytes, SHA-256 `126b69fe421cd179794ad61f04554a4a7b5f3096b0316f27f9932570d570a545`. Complete PNG/IEND verified from the stored GitHub blob.

- Verified terms mobile screenshot: `evidence/screenshots/run700-terms-mobile-390x844.png`, CSS viewport 390×844, deviceScaleFactor 2, PNG 780×1688, 699620 bytes, SHA-256 `15ca2127852bb67208acdbdcfcb01e3f9d2d9b36772e58010536e2bfa1ef3ba4`. Complete PNG/IEND verified from the stored GitHub blob.

## G0-R700 auth-route screenshot extension

Additional mobile screenshots (CSS viewport 390x844, deviceScaleFactor 2, PNG 780x1688; captured through connected Cloudflare Browser Rendering and stored as audit-branch blobs):
- evidence/screenshots/run700-privacy-mobile-390x844.png: SHA-256 126b69fe421cd179794ad61f04554a4a7b5f3096b0316f27f9932570d570a545, 709274 bytes.
- evidence/screenshots/run700-terms-mobile-390x844.png: SHA-256 15ca2127852bb67208acdbdcfcb01e3f9d2d9b36772e58010536e2bfa1ef3ba4, 699620 bytes.
- evidence/screenshots/run700-admin-login-mobile-390x844.png: SHA-256 b0c29c54b1a38ab191090daae7b358d21b7a0eac663c92e14c7359572a1ecc80, 67756 bytes.
- evidence/screenshots/run700-owner-login-mobile-390x844.png: SHA-256 d8ebeb7a37553d94e06e873cafe3847eec9e0936021e2dc2ed0fc64aa4f230be, 67814 bytes.
- evidence/screenshots/run700-member-login-mobile-390x844.png: SHA-256 89c2c6eaf950e40f83ecbe66809eaf80f548aac00411fb22916179bdc9505eb1, 365077 bytes.
- evidence/screenshots/run700-member-register-mobile-390x844.png: SHA-256 820cc9752326aa92cf5d18c7a3dc9231ef9d773883e37dbd1c207a5abd2d319d, 68040 bytes.

Root mobile and desktop screenshots are recorded above. Remaining aliases (/index.html, /privacy-policy, /terms-of-service, /admin, /owner) still need same-viewport captures or redirect/alias proof. Screenshots are audit evidence only; no public/auth source changed.


## G0-R702 public baseline recheck — 2027-01-02 05:02 WIB

- Cloudflare Browser Rendering content probe at 390×844 CSS viewport / DPR 2 returned origin HTTP 200 for `https://biner.my.id/`, title `Biner | BINER`.
- Desktop content probe at 1365×900 returned origin HTTP 200 for `/admin/login`, title `Biner | BINER`.
- Attempts for `/privacy`, `/terms` and `/owner/login` were rate-limited by Browser Rendering API (HTTP 429, error 2001); no origin status is inferred. The screenshot endpoint was also rate-limited, so no new screenshot artifact/hash was created in this run.
- Existing Run700 root/privacy/terms captures remain historical artifacts. They do not close current-v95 visual parity because the active Worker v95 is sourced from PR #176 and changes public/auth shared source. Same-viewport current-v95 screenshots and visual comparison remain BELUM DIKETAHUI.
- Public baseline remains NO-GO; no public route/source was changed.


### G0-R702 public-route follow-up — 2027-01-02

- Additional Browser Rendering content probes returned origin HTTP 200 for `/privacy` (title `Kebijakan Privasi | BINER`) and `/owner/login` (title `Biner | BINER`). The root `/` mobile probe and `/admin/login` desktop probe also remain HTTP 200.
- `/terms` remains unverified after a Browser Rendering 429/error 2001. Screenshot requests are also rate-limited; no screenshot/hash is claimed.
- Route-status coverage is therefore partial. The `/owner/login` 200 confirms the SPA shell route only, not successful Owner authentication or custody.


### G0-R702 route matrix completion update — 2027-01-02

- Additional origin HTTP 200 results: `/terms` (title `Syarat dan Ketentuan | BINER`), `/privacy` (title `Kebijakan Privasi | BINER`) and `/owner/login` (title `Biner | BINER`). Together with prior probes, `/`, `/privacy`, `/terms`, `/admin/login` and `/owner/login` all returned 200 at their respective recorded viewports.
- `/owner/login` 200 is only an SPA-shell route check; it does not prove successful Owner authentication or custody. Screenshot endpoint remains rate-limited (429/error 2001), so current-v95 screenshot artifacts and same-viewport comparison remain unverified.


### G0-R702 privacy screenshot — 2027-01-02

- Captured `/privacy` at 1365×900 CSS viewport / DPR1; origin HTTP 200, title `Kebijakan Privasi | BINER`.
- Artifact: `docs/gate0/evidence/public-baseline-run702-privacy-1365x900.png`; SHA-256 `f59d21ef7ea0d7fed760ecd9d868d416325c6d8ce318ac335f7cfd519767309d`; size 18,045 bytes.
- Root and privacy desktop captures now share the same viewport. Terms/admin/owner screenshots and cross-page visual comparison remain pending.


### G0-R702 same-viewport desktop screenshot set — 2027-01-02

All five core routes were captured at 1365×900 CSS viewport / DPR1. Each returned origin HTTP 200.

| Route | Artifact | SHA-256 | Bytes |
|---|---|---|---:|
| `/` | `public-baseline-run702-home-1365x900.png` | `4c6820f192948a80e499bd674afa25a84f6d611748aec44bdaa664fef222f977` | 16,640 |
| `/privacy` | `public-baseline-run702-privacy-1365x900.png` | `f59d21ef7ea0d7fed760ecd9d868d416325c6d8ce318ac335f7cfd519767309d` | 18,045 |
| `/terms` | `public-baseline-run702-terms-1365x900.png` | `a05c6b5c92eacd6aa2bd260bf58415a721144da8c521695a543c2cc00ce746f0` | 18,045 |
| `/admin/login` | `public-baseline-run702-admin-login-1365x900.png` | `35e9d0c15e92c201c34b3f9ace26c1b28a5b952ca4948740664d3bec7378f9d3` | 16,640 |
| `/owner/login` | `public-baseline-run702-owner-login-1365x900.png` | `7c1c5a023d7e79e957dce7865701560a154d5dc1993ddc8f87f5122ec9d04505` | 16,640 |

Artifacts are stored under `docs/gate0/evidence/` on `audit/gate0-v11`. The `/owner/login` capture proves only the login shell route, not successful Owner authentication. Cross-page visual comparison against Run700 and 360/390/430 responsive captures remain pending.


### G0-R702 360px mobile root capture — 2027-01-02

- Captured `/` at 360×800 CSS viewport, DPR2, mobile/touch emulation; origin HTTP 200.
- Artifact: `docs/gate0/evidence/public-baseline-run702-home-360x800.png`; SHA-256 `8d4a7174bcb8ff3d679d0c9755cb758953f15b5ebe070f68a46bfd035cf5eeee`; size 18,045 bytes.
- Root desktop 1365×900 and mobile 360×800 / 390×844 are now captured. 430×932 and cross-viewport visual comparison remain pending.


## G0-R702 accepted fully loaded screenshot baseline — 2027-01-02

The earlier PNG attempts are retained only as diagnostic captures: some were taken before hydration (loader visible) and others were truncated by the Browser Rendering response limit. They are not accepted baseline images. The following WebP captures use `networkidle2` plus a 5-second post-load wait and were visually inspected.

**Desktop route set:** CSS viewport 1365×900, DPR0.4, WebP quality 25. All five routes returned HTTP 200.

| Route | Accepted artifact | SHA-256 | Bytes |
|---|---|---|---:|
| `/` | `public-baseline-run702-home-1365x900-loaded.webp` | `e7255f6d2fd8226144633e9de3c65ab4edb1fee48a56ddb3dbf24eaafbc0e472` | 9,398 |
| `/privacy` | `public-baseline-run702-privacy-1365x900-loaded.webp` | `df35f736225c9c9e01f8a22bab32cee962c8a2518f50a2e904ab02c4a1095c1c` | 10,958 |
| `/terms` | `public-baseline-run702-terms-1365x900-loaded.webp` | `21f969ce9bc063e112e04a4e927c0003f304a6cad556887de16ecf4a89997794` | 10,306 |
| `/admin/login` | `public-baseline-run702-admin-login-1365x900-loaded.webp` | `d3cd98681e501930d4e32e92f0cecc73cb7c25091f9fe46eb8e93e435c9a3875` | 2,706 |
| `/owner/login` | `public-baseline-run702-owner-login-1365x900-loaded.webp` | `b7bfe81fd61c13ac4e811b522e445cf180d553378d2b1f9f00fa4e005590b27c` | 2,688 |

**Mobile root set:** mobile/touch emulation, CSS viewport 360×800, 390×844 and 430×932, DPR0.5, WebP quality25.

| Viewport | Accepted artifact | SHA-256 | Bytes |
|---|---|---|---:|
| 360×800 | `public-baseline-run702-home-360x800-loaded.webp` | `d0734f5362d24e439bdb36e797168f2fb15ad8f6f03eb81c5d1c518a73cb05c7` | 7,728 |
| 390×844 | `public-baseline-run702-home-390x844-loaded.webp` | `6c4349468c49dd7b424aa7348155a328848afacbc2c021c202349684559ef37e` | 8,100 |
| 430×932 | `public-baseline-run702-home-430x932-loaded.webp` | `478540615d138d61ddf74372b3ed03fd865ee375bf360940a739d5eebeb1d6f7` | 9,654 |

All accepted artifacts are stored under `docs/gate0/evidence/` on `audit/gate0-v11`. The Terms screenshot visibly retains Dipay/payment/transaction wording, which conflicts with the 19-Dec disabled-Top-Up/non-cash contract; public legal copy remains frozen and has not been changed. The Owner screenshot proves only the login shell, not Owner authentication. Formal cross-page visual comparison against Run700 remains pending.


### SHA-256 verification correction — 2027-01-02

The accepted WebP artifact hashes above were recomputed from the exact committed Git blob bytes after retrieval and verified against the standard SHA-256 `abc` test vector. Use the corrected values in the accepted screenshot tables; earlier Run702 hash strings in preceding notes are superseded.


### G0-R704 live observation update — 2027-01-02 06:37 WIB

Read-only production live-observation workflow #53217350730 completed successfully on the workers.dev host. The custom domain `biner.my.id` returned Cloudflare challenge HTTP 403 for `/`, `/api/health`, `/api/ready`, `/api/config`, `/api/member/instruments`, `/api/auth/me` and `/api/koin/topups`; these are edge-challenge responses, not origin route results. On workers.dev: `/`=200; `/api/health`=200; `/api/ready`=503 (`NOT_READY`); `/api/config`=200; `/api/member/instruments`=401; `/api/auth/me`=401; `/api/koin/topups`=401. Config response reports Admin Winrate `NOT_CONFIGURED`, `configured=false`, `schemaReady=false`, `minimumConfigured=false`, and market resolution `MARKET_RESOLUTION_NOT_READY`. The 401 results are unauthenticated probes and do not prove endpoint behavior after login. No screenshot was captured; visual parity remains open.


### G0-R705 live production observation — 2027-01-02 07:00 WIB

Production Live Observation run #53219755392 completed SUCCESS using the deployed Worker v95, not the unmerged PR #176 candidate. On workers.dev, the root route returned HTTP 200 at 393×852 mobile emulation; the page reached readyState=complete, the boot splash existed then became hidden, the logo existed, `nx-boot-breathe` was present, and the old spinner animation/orbit SVG were absent. No page errors were recorded; one unauthenticated 401 console error was observed.

The custom domain `biner.my.id` returned Cloudflare challenge HTTP 403 for all tested routes, so no origin status is inferred from those responses. workers.dev readiness remained 503/NOT_READY; config returned 200; unauthenticated instruments/auth/me/Top Up probes returned 401. Artifact ID `18433112884`, ZIP SHA-256 `7254746671461b7f2953e6741e87f70417efe624e2b0c1340eee5a0c107846a3`. The 393×852 capture is an additional observation, not a same-viewport replacement for the accepted 360/390/430 baseline. The splash caption was not assessed after the splash had hidden. Cross-page visual comparison remains pending.

## G0-R706 — deployed-version visual baseline status (2027-01-02T07:27:00+07:00)

The accepted Run655 public baseline remains evidence for its recorded source/deployment only. Current active Worker v95 is deployed from PR #176 source commit f7d53334da560831c409a8425130416a13dce748, not current main. Run706 did not capture a new full-route screenshot set or perform the same-viewport visual comparison against the v95 deployment. Current-v95 public visual parity therefore remains BELUM DIKETAHUI; no new public baseline PASS is claimed. The workers.dev live observation completed, but the custom domain remains subject to the previously recorded Cloudflare challenge and is not treated as an origin response.

### G0-R706 live route observation — 2027-01-02T07:27:00+07:00

Production Live Observation run 53223016053 completed SUCCESS as a non-mutating probe. On workers.dev: root HTTP 200, /api/health HTTP 200, /api/ready HTTP 503 with NOT_READY, /api/config HTTP 200 but schemaReady=false and market resolution NOT_READY; unauthenticated Member instruments/auth/me/Top Up probes returned 401. On biner.my.id, every tested route returned HTTP 403 Cloudflare challenge. This is edge-blocked evidence, not an origin response or public-baseline PASS. No same-viewport screenshot comparison was completed in this run.

## G0-R707 — production live observation supplement (2027-01-02T08:22:41+07:00)

- Production Live Observation #63 completed SUCCESS against the existing Worker hosts.
- workers.dev root and health returned HTTP 200; readiness returned 503/NOT_READY; config returned 200. The custom domain probes were all intercepted with HTTP 403 by the Cloudflare edge challenge, so no origin status is inferred.
- Browser navigation on workers.dev returned 200; pageErrors=0 and failedRequests=0. A console 401 came from an unauthenticated API probe.
- No new same-viewport custom-domain baseline screenshots or visual-comparison hashes were captured. Public baseline remains incomplete.
- Evidence: [G0-R707](evidence/run707-production-qa-parity-restore-guard-20270102-0822.md).


### G0-R709A supplemental live mobile capture

The deployed v95 Worker was captured through its workers.dev hostname at 393×852 mobile emulation in Production Live Observation run `53229272384`, artifact `18437771025`. Root HTTP 200; screenshot SHA-256 `4be3493166225c6637fc5f02f7d0da1078d9064ded8aa6d2521174d1ad404f93`. This is supplemental root/mobile evidence only; it does not replace the accepted Run702 route/viewport set or close the same-viewport all-public-route comparison. Custom-domain probes were blocked by Cloudflare challenge 403. Public source/copy remains frozen and unchanged.

Evidence: [G0-R709A](evidence/run709a-live-mobile-observation-20270102.md).


### G0-R710B — fresh production live observation

Live Observation #53242072485 / job #164879849105 completed successfully with overall status `APPLICATION_REACHED_ON_AT_LEAST_ONE_HOST`:
- Custom-domain probes for `biner.my.id`: all tested routes returned HTTP 403 Cloudflare challenge.
- workers.dev: home HTTP 200, health HTTP 200, readiness HTTP 503 / `NOT_READY`; market endpoint HTTP 200 but `MARKET_RESOLUTION_NOT_READY`; Top Up readiness false. Unauthenticated probes returned 401 as expected.
- The browser boot QA reported logo breathing animation, old spinner/orbit absent, no page errors and no failed requests. Public landing content still describes the legacy digital-asset wallet/trading product and remains frozen.
- This does not complete the public-route baseline: custom-domain challenge blocks direct route verification, and only the workers.dev host was reachable.
- Evidence: [Production Live Observation #53242072485](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072485).

## G0-R712 — fresh public-route observation (2027-01-02T13:24+07:00)

- Production Live Observation #53242072485 rechecked the existing custom domain and workers.dev host. All tested `biner.my.id` routes returned Cloudflare challenge HTTP 403; these are edge responses and do not establish origin route status.
- workers.dev home and health returned 200; readiness returned 503/NOT_READY; market resolution returned NOT_READY. The unauthenticated Top Up endpoint returned 401 and does not prove its authenticated UI state.
- UI Boot QA artifact 18442144028 captured the root at 393×852, with zero page errors and zero failed requests. It is not the required same-viewport full public-route screenshot set or visual before/after comparison.
- Public baseline remains incomplete. No public route, page content, auth page, or production resource was changed. Evidence: [G0-R712](evidence/run712-live-worker-d1-ci-market-20270102-1324.md).

## G0-R712B — current-main public route and source ownership map

Source baseline: main commit 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab.

- Route dispatcher: src/index.js blob d44b03c4647336718de6e3e606899743bdec4a81, lines 934–965.
- App shell/landing ownership: APP_HTML imported from src/ui.js blob 42ff35cb316b221f7deb80b0598f4f821d11be34; public landing CSS begins at line 1778.
- Legal pages: renderLegalPage from src/legal-pages.js blob 9d39a58421f2041edd02a5189b56f594ad4e2c13.
- Static assets: src/static-assets-brand.js blob 1ae4a61cbf8c526575f171e942a1ca11b60cb463; src/static-assets-core.js blob 31d00596ac6efe372c19497bba5f297c1137196f; src/static-assets-extra.js blob b148c8a2353e933f2db6a1ef6585788385ba3b52.
- Source-owned HTML routes: GET /, /index.html, /admin, /owner, /admin/login, /owner/login → APP_HTML; GET /privacy and /privacy-policy → privacy legal page; GET /terms and /terms-of-service → terms legal page; GET /mou/{uuid} → HTTP 410; GET /favicon.svg → 301 redirect to /brand/biner-favicon.webp; GET /manifest.webmanifest → manifest JSON; mapped static asset paths → static asset response; unknown path → 404.
- Public API routes in current main: GET /api/health, GET /api/config, GET /api/market, GET /api/auth/google/start, GET /api/auth/google/callback, POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me, GET/POST /api/admin/login, GET/POST /api/owner/login. Auth/session-required routes may return 401 without the corresponding session.
- Current-main source routes are not proof that production v95 has identical behavior. Production v95 source annotation is PR #176 commit f7d53334da560831c409a8425130416a13dce748.
- Production live status: workers.dev root 200, /api/health 200, /api/config 200, /api/ready 503/NOT_READY, /api/market 200 with MARKET_RESOLUTION_NOT_READY; custom-domain probes for biner.my.id returned edge challenge 403. Privacy/terms/admin/owner/auth route statuses on production remain BELUM DIKETAHUI because no origin response was obtained.
- No full same-viewport screenshot set or visual comparison was captured. Public baseline remains incomplete; no public source or content was changed.
- Evidence: [G0-R712](evidence/run712-live-worker-d1-ci-market-20270102-1324.md).

## G0-R714 — deployed-v95 source parity check (2027-01-02T15:28+07:00)

The active Worker v95 source annotation is `f7d53334da560831c409a8425130416a13dce748`, which is not current main `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`. Source blobs differ for `src/public-shell.js`, `src/legal-pages.js`, `src/ui.js`, and `src/index.js`. The deployed-source legal page changes public notice/CTA colors from orange to cyan; shared public-shell and UI changes include the boot-splash loader and public landing hover styling. The active source also contains Top Up/Dipay routes. The public HTML route list remains source-owned by main; deployed-v95 origin parity is not established.

A direct same-run container curl attempt failed because the runtime could not resolve the Worker hostname; direct web open of biner.my.id and workers.dev was inaccessible. These are tool/network access failures, not origin HTTP results. Prior live observation still records workers.dev home/health 200, readiness 503/NOT_READY, and custom-domain 403 Cloudflare challenge. Full route-by-route origin status, screenshot set at consistent 360/390/430/desktop viewports, SHA-256 screenshot manifest, and visual comparison remain BELUM DIKETAHUI. No public/auth page was changed. Evidence: [G0-R714](evidence/run714-live-d1-worker-source-public-parity-20270102-1528.md).

## G0-R714C — public route and visual baseline Run 12 (2027-01-02T15:35+07:00)

GitHub Actions run #53272829468 completed SUCCESS on exact QA trigger commit `5db471b53fe64125ec0d34d3b81a139cf26e0233`. Artifact `biner-public-visual-baseline-5db471b53fe64125ec0d34d3b81a139cf26e0233` (artifact ID 18454773761; 22,566,498 bytes) SHA-256 `07ba1b34b338444bfceb7236d3e35307259532a7467ac20f222fb10b787ffa5c`. ZIP CRC PASS. `manifest.json` SHA-256 `56c8df9039db0720ae73ab6f2b946a4821b88848f7296740f52d5bd4d1c7a8c7`; `http-route-smoke.json` SHA-256 `438e9c2d72f9d3240ffd31bb88df051fcc7c1c5a7d4011f1337c1a2c86ffcb4f`.

HTTP smoke: 88 requests (44 per host), 72 PASS, 14 NO_GO, 2 OBSERVED; overall NO_GO. On custom domain, `/`, `/index.html`, `/?auth=login`, `/?auth=register` returned Cloudflare challenge HTTP 403; remaining declared page/API/asset routes had their expected results. On workers.dev all 12 page routes returned HTTP 200; 2 robots.txt responses were observe-only. Visual manifest: 48 captures, 24 custom-domain 403 challenge and 24 workers.dev HTTP 200. All 48 screenshot PNG hashes verified against manifest. Fixed viewports: desktop 1365×900 DPR1 and mobile 390×844 DPR2.

workers.dev captures had zero page errors and zero failed requests, but 16 console errors: 401 responses on public/member login/register pages and 503 responses on Admin/Owner pages (each desktop/mobile). The capture script's PASS condition does not include console errors. Visual screenshots also captured the boot splash because the script waited only 650ms; sample screenshots show the loader over the page. Therefore Run 12 is a valid HTTP/challenge and screenshot-hash artifact, but not a settled-page visual baseline. The QA script was corrected in `scripts/public-visual-baseline.mjs` on the QA branch to wait for `#nx-boot-splash` to become hidden, record `bootSplashHidden`, and fail captures with a stuck loader. Run 13 is queued for the corrected exact-head capture.

No public page, WAF setting, Worker, D1, or user was changed. Full evidence: [G0-R714](evidence/run714-live-d1-worker-source-public-parity-20270102-1528.md). Workflow: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53272829468.

## G0-R714E — settled-page public baseline Run 14 (2027-01-02T15:39+07:00)

Workflow #53273268250 completed SUCCESS on exact QA harness commit `2f8c607f18ae5518e41f78cf4ccdb9217c414b2d`; artifact ID 18454749722, 28,505,947 bytes, SHA-256 `251f74e3d0c9bc1316be95e4fae7dab35cf728f512f40c1e135d32da37111061`. ZIP CRC PASS. Visual manifest SHA-256 `d22457425dd667090e59d62fbdfc528614fe37ddc3cb8712e3e90f7c305b4011`; HTTP smoke JSON SHA-256 `a8743f1d9a0478507eeb010793cc1db14f6ce2c470e1b05fcce8549920805a8f`.

The capture now waits for `#nx-boot-splash` to become hidden (15s max) before screenshot. 48 captures were produced at desktop 1365×900 DPR1 and mobile 390×844 DPR2; all 48 PNG SHA-256 values verify. workers.dev: 24/24 HTTP 200 and capture PASS; page errors=0, failed requests=0, 16 console/http errors: `GET /api/auth/me` 401 for unauthenticated public/member pages and `GET /api/admin/login` / `GET /api/owner/login` 503 for Admin/Owner pages. Custom domain: all 24 captures HTTP 403 Cloudflare challenge; no origin page content was captured.

HTTP smoke: 90 requests (45 per host), 72 PASS, 16 NO_GO, 2 OBSERVED; overall NO_GO. Both hosts return 503 from `/api/ready`. Five expected public hero assets return 404 on both hosts: `/hero/02-alternative-transactions.webp`, `/hero/03-expert-support.webp`, `/hero/1795070629700.webp`, `/hero/1795070738028.webp`, `/hero/biner-market-workspace.webp`. Exact paths were also checked in main's `public/hero/` tree and not found. The public landing screenshot continues to show the frozen legacy digital-asset wallet/trading proposition; it was not changed.

Run 14 is a settled-page screenshot baseline for workers.dev, but custom-domain access, readiness, missing hero assets and Admin/Owner API errors remain blockers. Workflow: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53273268250. Full artifact is downloadable from that workflow run.

## G0-R714G — public config/readiness capture (2027-01-02T15:42+07:00)

Run #53273539790 artifact 18454709397, SHA-256 `0238f353730764b104548d22ba831d818f288470a1d97247f70fe13af2061f8f`. Public API summaries are now included in the route artifact. Both hosts expose `/api/config` HTTP 200 with Top Up enabled=true (DIPAY_QRIS sandbox, not configured/not schema-ready/not ready), roundsEnabled=false, Global Winrate NOT_CONFIGURED, and max stake 50,000. Both hosts expose `/api/ready` HTTP 503 because topup_schema, admin_assignment_schema and auth_epoch_schema are false. Full details in Run 714 evidence and workflow artifact.


## G0-R718B — full screenshot/HTTP artifact review (2027-01-02T17:36+07:00)

Workflow #53273539790 artifact #18454709397, ZIP SHA-256 `0238f353730764b104548d22ba831d818f288470a1d97247f70fe13af2061f8f`, contains 48 screenshots for 12 routes × 2 hosts × 2 fixed viewports. The manifest's screenshot hashes verify 48/48. Desktop is 1365×900 at scale 1; mobile is 390×844 at scale 2. workers.dev captures PASS 24/24; custom-domain captures are NO_GO 24/24 because Cloudflare challenge pages replaced the application. The manifest's harness commit is `5500811c6f48afcb395e3297599a4ad3d5a70e10`; it is not independently proven to be the deployed Worker source commit.

The 90-request HTTP matrix reports 72 PASS, 16 NO_GO, 2 OBSERVED. The NO_GO items are four custom-domain root/index/member-auth pages at HTTP 403, `/api/ready` HTTP 503 on both hosts, and five expected hero assets returning HTTP 404 on both hosts. `/robots.txt` is observed at 200 on both hosts. The workers.dev home screenshot still shows the frozen legacy digital-asset wallet/trading copy.

**PUBLIC_BASELINE remains NO-GO:** screenshot integrity is complete, but custom-domain application routes are not observable, readiness is 503, and five expected hero assets are missing. No WAF, public page, asset, Worker or production setting was changed. Evidence: [G0-R718B](evidence/run718b-public-baseline-run15-20270102.md).


## G0-R718C — same-viewport visual comparison across Run 14/15

Compared the workers.dev screenshots from Run 14 artifact #18454749722 and Run 15 artifact #18454709397. Artifact SHA-256 values: Run 14 `251f74e3d0c9bc1316be95e4fae7dab35cf728f512f40c1e135d32da37111061`; Run 15 `0238f353730764b104548d22ba831d818f288470a1d97247f70fe13af2061f8f`. Each manifest's 48 screenshot hashes verifies.

Visual comparison method: same route, same host and same viewport; compare RGB pixels and count a pixel as changed only when any channel differs by more than 12. On workers.dev, 20/24 captures are exact pixel matches. The only differences are home/index desktop (0.0323% changed pixels) and home/index mobile (0.0736%), confined to the market-ticker strip and consistent with live quote refresh. No layout change was observed. The custom-domain 24/24 captures are Cloudflare challenge pages and cannot be compared to the app.

This supports visual stability of the reachable public baseline. It does not close PUBLIC_BASELINE: custom-domain page routes still return 403, /api/ready remains 503 on both hosts, and five expected hero assets remain 404 on both hosts. No public page, WAF setting or asset was changed. Evidence: [G0-R718C](evidence/run718c-member-ui-public-visual-review-20270102.md).


## G0-R720 — fresh production route observation (2027-01-02T18:24:53+07:00)

Production Live Observation #53242072485 rechecked both hosts without creating data. The custom domain returned 403 for all probed routes. The workers.dev host returned root and health 200 but readiness 503 NOT_READY; Top Up schema, Admin assignment schema and auth_epoch schema were false. Mobile boot had zero page errors and zero failed requests. The prior full screenshot capture remains 48/48 hash-valid, but its accepted route baseline remains NO-GO due the custom-domain challenge and HTTP/asset failures recorded in G0-R718B. No public page was modified. Evidence: [G0-R720](evidence/run720-live-authority-worker-d1-ci-20270102-1824.md).


## G0-R721 — live public host and source parity recheck (2027-01-02T19:23:20+07:00)

- Production Live Observation #53242072485 reports all probed custom-domain routes at HTTP 403 with Cloudflare challenge content. On workers.dev, root and /api/health are HTTP 200; /api/ready is HTTP 503 NOT_READY. The readiness payload reports topup_schema=false, admin_assignment_schema=false, owner_guard_schema=true, auth_epoch_schema=false.
- UI Boot QA #53242072442 passed the workers.dev root at 393×852: HTTP 200, breathing logo, no old spinner, zero page errors and zero failed requests; one unauthenticated /api/auth/me 401 probe.
- Current main src/ui.js blob 42ff35cb316b221f7deb80b0598f4f821d11be34 contains two stopHeroCarousel() calls and no definition. PR #184 removes these calls and its CI passed 420/420. Deployed v95 branch src/ui.js blob 74bb8effc4913963a73e581491fbe5f48b5a1dc3 has no such calls; deployed root browser observation reports no page errors. This is a current-main source regression, not reproduced on the deployed v95 root.
- No public/auth page, WAF rule, route, asset or Worker was changed. Public baseline remains NO-GO because custom-domain route observation and readiness are unresolved.
- Evidence: [G0-R721](evidence/run721-current-worker-d1-pr176-owner-public-market-recheck-20270102-1923.md).



## G0-R723 — source-derived public route inventory and live access limitation (2027-01-02T21:28:40+07:00)

Current-main source reference: `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81` at main `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`. These are source-derived expectations, not proof of deployed v95 responses.

- App shell: `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login` → `APP_HTML`, source handler returns 200.
- Legal pages: `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service` → `renderLegalPage`, source handler returns 200 with `Cache-Control: no-store`.
- `/favicon.svg` → 301 to `/brand/biner-favicon.webp`; `/manifest.webmanifest` → 200.
- Embedded static assets: `/coins/bnb.svg`, `/coins/btc.svg`, `/coins/eth.svg`, `/coins/paxg.svg`, `/coins/sol.svg`, `/coins/usdt.svg`, `/coins/xrp.svg`, `/hero/biner-landing-cta.svg`, `/hero/biner-landing-hero.svg`, `/hero/biner-landing-promo.svg`, `/run-block/assets/list-hover.svg`, `/run-block/assets/list.svg`, `/brand/biner-favicon.webp`, `/brand/biner-logo-dark.webp`, `/brand/biner-logo-dark-wide.webp`, `/brand/biner-logo-light.webp`, `/brand/biner-logo-light-wide.webp`.
- `/mou/{uuid}` returns 410 in current-main source; unknown routes return 404.
- Source ownership: `src/index.js` route dispatcher; `src/ui.js` APP_HTML; `src/legal-pages.js` legal rendering; `src/static-assets-core.js`, `src/static-assets-extra.js`, `src/static-assets-brand.js` asset maps.
- Live custom-domain status remains BELUM DIKETAHUI: current web probes for root/privacy/terms returned access errors, and previous external probes recorded Cloudflare 403 challenge. The deployed Worker is PR #176 lineage, not the current-main source SHA. No full same-viewport public screenshot/hash set was captured. Root-only workers.dev UI QA is not a full public baseline.



## G0-R723 — active Koin UI isolation source review

- Candidate `src/ui.js` blob `a0040fd9a34077d197460df90bcc4519b0a9b0cf`: the Koin Member screen block (`memberKoinHomeView` through `render`) contains no Rp, IDR or DATA CONTOH strings. It contains only the disabled Top Up placeholder; the Top Up log tab displays “Top Up Segera Hadir” and a disabled “Segera Hadir” button.
- The authenticated `userArea` page whitelist in `render()` excludes legacy `transactions`, `deposit`, `exchange`, `withdraw`, `trade` and `legacy-trade` routes and resets an unsupported page to Koin home. Legacy/public strings remain elsewhere in the shared source, but are not part of the Koin Member view block. Public landing remains frozen.
- Candidate `src/index.js` blob `90c345da83339e91614a0a7da97f8b865728c162` classifies legacy Dipay invoice/callback routes as legacy-financial routes returning HTTP 410; config reports `topUp: DISABLED`.
- This is source inspection, not live deployed proof. The current-main authority tests added in merge commit `442832835402bfa32fe8a242debbf59694ac803a` are running on exact head #53310960435.
