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


## Dipay callback / no-Origin consumer telemetry

- [Dipay callback and no-Origin external-consumer telemetry](dipay-callback-and-no-origin-telemetry-20261212-2327wib.md) — seven-day aggregate-only check for callback events, explicit Origin, no-Origin and no-Referer traffic; private consumers remain unknown.


## Admin/Owner legacy route telemetry refresh

- [Admin/Owner legacy route telemetry refresh](admin-owner-legacy-telemetry-20261212-2327wib.md) — current seven-day aggregate usage for Admin and Owner namespaces, including no-Origin/no-Referer unauthorized probes.


## D1 Time Travel / Worker rollback metadata

- [D1 Time Travel and Worker rollback metadata](d1-time-travel-worker-rollback-metadata-20261212-2322wib.md) — current and post-creation bookmarks, pre-creation errors, previous Worker version, and untested restore/rollback boundary.


## Market Reference current-source refresh

- [Market Reference current-main source revalidation](market-reference-current-source-refresh-20261212-2322wib.md) — current symbol/timeframe/provider/UI audit and the Browser Rendering 429 limitation.


## Frontend 26-artboard coverage

- [Frontend 26-artboard current-main coverage](frontend-artboard-coverage-current-main-20261212-2322wib.md) — nine route functions, 14 derived states, 3 Admin Winrate screens, hooks, navigation, CSS and test coverage.


## Owner bootstrap binding/state check

- [Owner bootstrap production binding check](owner-bootstrap-secret-binding-readonly-20261212-2322wib.md) — deployed binding names only, production Owner guard counts and unmerged candidate route dependency.


## API route coverage / Owner bootstrap correction

- [API route coverage and Owner bootstrap correction](api-route-pattern-coverage-owner-bootstrap-correction-20261212-2322wib.md) — 58 route patterns, method-dispatch notes, session ownership and correction to the earlier bootstrap-route statement.


## Owner bootstrap partial-failure reproduction

- [Owner bootstrap partial-failure reproduction](owner-bootstrap-partial-failure-sqlite-repro-20261212-2322wib.md) — synthetic SQLite proof of the current-main sequential-write risk and comparison with D1 batch atomicity.


## Owner bootstrap local-D1 integration

- [Owner bootstrap local-D1 integration](owner-bootstrap-local-d1-integration-20261212-2353wib.md) — real Wrangler local-D1 verification of missing-key fail-closed, atomic rollback, successful bootstrap, and distinct Owner-session authorization in CI #580.

## API dispatcher method mapping

- [API dispatcher method mapping](api-dispatcher-method-map-20261212-2353wib.md) — source and test mapping for the legacy trade-open alias and public Dipay callback method contracts, including remaining positive-path test gaps.

## Admin/Owner legacy financial dependency refresh

- [Admin/Owner legacy financial dependency refresh](admin-owner-legacy-financial-dependency-refresh-20261212-2358wib.md) — current seven-day aggregate telemetry, source-to-UI route dependencies and read-only production wallet/ledger/deposit/withdrawal/position counts.

## Admin wallet target-role and API alias local-D1 integration

- [Admin wallet target-role and trade alias local-D1 integration](admin-wallet-adjustment-local-d1-20261213-0005wib.md) — real Wrangler local-D1 proof for Admin/Owner target rejection, role-change race protection, Owner bootstrap and trade alias method fallback; CI #584/#585.

## Member non-cash local-D1 integration

- [Member non-cash local-D1 integration](member-noncash-local-d1-20261213-0007wib.md) — real Worker/D1 proof that 11 legacy Member money/asset routes return 410 with no wallet/ledger/deposit/withdrawal/position/idempotency/audit mutation; CI #586.

## Member UI scope review

- [PR #41 Member UI scope review](member-ui-scope-review-20261213-0012wib.md) — maps nine Member views, four-tab navigation, data hooks, 14 derived states and three Admin Winrate screens against the final ZIP; records missing functional states and UI mismatches.


## Market Reference provider/freshness audit

- [Market Reference provider/freshness audit](market-reference-provider-freshness-20261213-0023wib.md) — current-main provider/symbol/timeframe/cache/error audit, Koin visual-only confirmation, quote-label risk, and runtime-reader limitation.

## Production Owner bootstrap readiness

- [Production Owner bootstrap readiness](owner-bootstrap-production-readiness-20261213-0023wib.md) — read-only D1 Owner/guard counts, active Worker binding-name check, main-versus-PR40 bootstrap path, and CI #585 evidence.


## Dipay callback sandbox positive-path audit

- [Dipay callback sandbox positive-path / external-consumer audit](dipay-callback-sandbox-positive-path-20261213-0029wib.md) — callback signature and settlement contract, production binding/invoice counts, candidate local-D1 test, and CI failure/fix history.


## API CORS/security/rate-limit audit

- [API CORS/security/rate-limit audit](api-cors-security-rate-limit-20261213-0032wib.md) — source-level review of headers, cookies, preflight/Origin/CSRF, auth/trade limits, retry headers and test coverage.


## Database/ledger atomicity audit

- [Database/ledger atomicity and recovery audit](database-ledger-atomicity-20261213-0033wib.md) — production SELECT schema/data snapshot, wallet/ledger invariants, idempotency crash-window and test coverage.


## D1 backup/restore readiness

- [D1 backup/restore readiness](d1-backup-restore-readiness-20261213-0034wib.md) — production D1 version metadata, official Time Travel retention/restore semantics, local export/restore CI evidence and unresolved bookmark/plan tier.


## Run 93 — Worker deployment provenance and rollback — 2026-12-13T00:37:34.508+07:00 (Asia/Jakarta)

- Active v65 maps to GitHub Actions #432 and commit `e11a6a5e5370b452828a695d638af722f05c9adf`; current main is one docs-only commit ahead. v64 is code-identical; v63 is the first distinct previous version and predates only the Admin Winrate UI refinement. All 22 migrations were applied before v63.
- Deploy workflow validates before deploy but has no canary/automatic rollback. Manual rollback creates a 100%-traffic deployment and does not revert D1. No rollback rehearsal executed.
- Evidence: `docs/gate0/evidence/worker-deployment-rollback-baseline-20261213-0037wib.md`. Release/rollback remains PARTIAL/NO-GO.

**Next exact task:** `G0-DEPLOYMENT-ROLLBACK-QA-094` — prepare/verify rollback acceptance in isolated QA only; no production rollback.


## Worker deployment/rollback baseline

- [Worker deployment and rollback baseline](worker-deployment-rollback-baseline-20261213-0037wib.md) — v65 GitHub Actions provenance, v64/v63 comparison, migration timing and rollback constraints.


## D1 Time Travel bookmark verification

- [D1 backup/restore readiness](../d1-backup-restore-readiness-20261213-0034wib.md) — current and historical Time Travel bookmark IDs retrieved via read-only API GET; no restore performed.


## API owner/resource isolation

- [API owner/resource isolation](api-owner-resource-isolation-20261213-0042wib.md) — server-session ownership, route scoping, production Owner readiness, PR #40 A/B tests and CI evidence.


## Owner bootstrap runbook

- [Owner bootstrap readiness/runbook](owner-bootstrap-runbook-20261213-0043wib.md) — candidate code contract, production preconditions, post-Gate0 steps and no-mutation boundary.


## Owner bootstrap regression and candidate verification

- [Owner bootstrap regression and candidate verification](owner-bootstrap-regression-20261213-0428wib.md) — current-main Member-cookie routing defect, candidate PR #40 atomic bootstrap/session fix, exact-head CI #597, production Owner secret-binding absence, and read-only D1 snapshot.


## Koin technical-state recovery and write readiness

- [Koin technical-state recovery, write readiness, and legacy boundary](koin-technical-state-no-auto-refund-20261213-0533wib.md) — PR #38 no-auto-refund fix and CI, latest Admin-write gate pending CI, PR #44 legacy API retirement candidate CI, production D1 read-only schema/count snapshot, and remaining Gate 0 blockers.

## Run 141 — live public and production D1 evidence

- [Run 141 consolidated evidence](gate0-run141-live-public-d1-market-20261213-0837wib.md) — authoritative ZIP verification, current Worker/D1 identity, live 38-route smoke, screenshot set, production D1 SELECT-only schema/count snapshot, market/API and CI evidence.
- [Run 141 public route smoke](public/public-route-smoke-run141-20261213-0837wib.json) — 37×200, expected retired-MOU 410, 0 errors, 22/22 static assets 200, response-hash comparison with Run 59.
- [Run 141 public screenshot set](public/public-screenshot-set-run141-20261213-0840wib.json) — seven 390×844 mobile/touch captures and one 1440×1000 desktop capture with SHA-256 manifests and image artifacts.

## Run 141 — D1 recovery readiness

- [D1 Time Travel readiness](gate0-d1-time-travel-readiness-run141.md) — production backend confirmed; current and historical bookmark GETs succeeded; no restore executed.
- [Local D1 restore tooling blocker](gate0-local-d1-restore-tooling-run141.md) — no Wrangler, sqlite3 CLI, repository worktree or local D1 environment in this runtime; production remains read-only.

## Run 240 — active ZIP drift and acceptance

- [Run 240 spec-drift trace](run240-spec-drift-trace-20261216-1529wib.md) — reopens and verifies the exact 11 December ZIP; traces later 15 December changes to PRs/commits; refreshes Worker/D1 identity and production SELECT-only schema/count evidence.
- [Active ZIP acceptance matrix](../ACCEPTANCE_MATRIX_ACTIVE_ZIP.md) — 26-artboard checklist, product/round/policy/ledger/security/QA invariants, and unresolved numeric contract values.


## Run 269 — Koin migration 0028 → 0030 compatibility

- [Run 269 migration and Market Reference evidence](run269-local-migration-0028-to-0030-compatibility-20261217-1227wib.md) — local 0028→0030 SQLite QA reproduction, full 30-migration isolated Wrangler D1 CI #1510, production D1 SELECT-only snapshot, BATCH_QUOTA/payout/stake-bound mismatches, and missing Koin market feed for the four required symbols.
