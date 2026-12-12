# Gate 0 evidence bundle

Production baseline evidence preserved on the existing audit branch. No application source, public page, Worker deployment or production D1 record is changed by storing these files.

Source screenshot branch: `qa/gate0-local-d1-migration-check`; source commit `81f0b2817b06e65c951cbd7496e6364c9459ef5f`. Capture manifests: `baseline/public/README.md` and `baseline/auth/README.md`. They attribute the images to Cloudflare Browser Rendering captures of `https://biner.my.id` on 11 December 2026, full-page JPEG quality 60, mobile/touch emulation for mobile captures. Browser build and deviceScaleFactor/DPR were not recorded.

Nine screenshot files were copied byte-for-byte and verified by JPEG signature, byte count, decoded dimensions and SHA-256. Their hashes and viewports are recorded in `PUBLIC_BASELINE.md`.

HTTP smoke: GitHub Actions run #48713586013, job `Read-only production public HTTP baseline`, GET only. Artifact ID `16487147310`; archive SHA-256 `af3f3e01ee47365be41bb2c040942080d6c9a372000f98e6ea2023b9b83ae22e`; extracted text SHA-256 `1e6a2d3a9cfffa1e9c004f56b9da7b3c083ad2d0937a430d27695413bb3276d4`.

See `public/public-http-smoke-48713586013.txt` for the 16 route results. All final statuses were HTTP 200; `/favicon.svg` followed one redirect to `/brand/biner-favicon.webp`.

A visual regression comparison has not yet been run. Future captures must match URL, CSS viewport, browser build, DPR, mobile/touch mode, full-page behavior and encoding. Compare normalized images using pixel-difference plus SSIM after masking dynamic text/time/market content. Do not claim a pixel match until browser build and DPR are recorded and a paired capture exists.

## MOU route diagnostic

Cloudflare Browser Rendering `content` request for synthetic UUID `00000000-0000-4000-8000-000000000001` returned HTTP 404 with `MOU_NOT_FOUND`; response `cf-ray` was `a68257ae8f884e9b-PHL`, `server-timing` included `cfWorker;dur=295` and `cfOrigin;dur=0`. Production `mou_documents` row count is 0.

Diagnostic image: `public/mou-not-found-browser-980x2121.jpeg`, 20,890 bytes, SHA-256 `e5f82ec21dfa5e4f6be85514ac28109fcfa6d9fdd4f3780369ba76a96a25c741`. The requested mobile viewport was 390×844, but the JSON error wrapper rendered at 980×2121 because it lacks a viewport meta; do not treat this as a 390px visual baseline.

GitHub Actions Node fetch of the same URL received a Cloudflare `Just a moment...` 403 challenge. Zone `browser_check=on`; exact challenge rule/event remains unknown. The Node test was removed; browser-rendered 404 is the route evidence.

## Fixed desktop privacy capture

`public/privacy-desktop-1440.jpeg`: full-page capture of `https://biner.my.id/privacy`, requested viewport 1440×1000 CSS px, desktop mode, deviceScaleFactor 1, requested User-Agent Chrome 131.0.0.0. Actual image 1440×2570, 304,209 bytes, SHA-256 `33a5f8d67611a0afc41490a6c118edf269b6a8f0639f407b7f739be9ac48e50a`. Underlying Chromium build remains unknown.

## Remaining desktop screenshot gap

A fresh `/terms` desktop screenshot was not produced: Browser Rendering screenshot API returned 404 for the endpoint, then 422 `Page.captureScreenshot: Cannot take screenshot with 0 width`; a later content request returned 429 rate limit. Existing `public/terms-390.jpeg` remains the only terms screenshot. A matching home desktop capture and paired visual diff are still pending.

## Admin/Owner API contract matrix

- Source-level current-main Admin/Owner route matrix, request validation, response/error fields, session/role gates, idempotency, rate-limit gaps, CORS and PR #40 reconciliation: admin-owner-api-contracts-20261212.md.
- This is source/deployment evidence only; no authenticated production route mutation was performed.


## Admin/Owner isolation test coverage

- Synthetic A/B and wrong-role Admin/Owner route coverage, candidate bootstrap and wallet-target regression, and remaining privileged target-ID gaps: admin-owner-isolation-coverage-20261212.md.


## 2026-12-12 additional evidence

- [Admin/Owner target-resource matrix](admin-owner-target-resource-matrix-20261212.md) — source-backed ID-bearing route matrix, authorized-role semantics, test coverage, and two reproduced race defects with candidate fixes.


## Market Reference symbol/timeframe audit

- [Current-main Koin symbol/timeframe conformance](market-reference-symbol-timeframe-audit-20261212.md) — legacy provider mapping, direct XAU/EUR support, 30m availability, cache/freshness behavior, current Koin UI wiring, and existing test coverage.


## Member legacy route/API boundary

- [Member legacy route and non-cash API boundary](member-legacy-route-reachability-20261212.md) — source proof of Member-session access to legacy wallet, deposit, withdrawal, QRIS, exchange and asset-trading APIs, plus the non-production candidate fix in PR #41.


## External-consumer telemetry

- [Biner Worker external-consumer telemetry (7-day window)](biner-worker-external-consumer-telemetry-7d-20261212.md) — observed same-site legacy API calls, Dipay 503 attempts, origin filtering and remaining external-consumer unknowns.
