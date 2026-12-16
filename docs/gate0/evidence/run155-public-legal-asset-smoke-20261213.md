# Run 155 — live public legal and static-asset smoke

- **Task ID:** `G0-PUBLIC-LEGAL-ASSET-SMOKE-155`
- **Timestamp:** 2026-12-13T21:31:04+07:00 (Asia/Jakarta).
- **Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP integrity PASS; 64/64 MANIFEST payload hashes PASS.
- **Repository:** `main` `109877939349191b5951fd765bf57c581642762e`; audit branch before this commit `4885cf1cf75e2ae8e05af72873b8436da3a0d90b`.
- **Production Worker:** `biner`, v71; deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic. Custom domain `biner.my.id` enabled.
- **D1:** binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Live HTTP/content checks

| URL | Result | Evidence |
|---|---:|---|
| `/` | **200** | Browser Rendering; title `Biner | BINER`; current mobile + desktop screenshots saved below. |
| `/privacy` | **200** | Browser Rendering; title `Kebijakan Privasi | BINER`; HTML 19,368 chars; `text/html; charset=utf-8`; `Cache-Control: no-store`. |
| `/terms` | **200** | Direct Browser Rendering in Run 154; title `Syarat dan Ketentuan | BINER`; same Worker deployment. |
| `/terms-of-service` | **200** | Browser Rendering; title `Syarat dan Ketentuan | BINER`; HTML 19,794 chars; `text/html; charset=utf-8`; `Cache-Control: no-store`. |
| `/manifest.webmanifest` | **200** | `application/manifest+json`; body identifies Biner/BINER, `start_url=/`, `display=standalone`, favicon WebP icon. |
| `/brand/biner-favicon.webp` | **200** | Browser Rendering; `image/webp`. |
| `/favicon.svg` | **301 -> 200** | Source redirect to `/brand/biner-favicon.webp`; final WebP response directly rechecked. |
| `/privacy-policy` | Source alias to privacy | Prior same-deployment 38-route smoke returned 200; no separate direct request in this run. |
| `/mou/{uuid}` | **410** for invalid UUID | Expected retired-route response from Run 141; source lines 740–741. |

The same active v71 deployment was checked in Run 141 across 38 source-derived URLs: 37 HTTP 200 and one expected HTTP 410 (invalid MOU UUID); all 22/22 static assets returned HTTP 200. Run 155 directly rechecked the favicon asset and the legal/manifest routes above. Browser Rendering rate-limited one additional logo-asset request with 429; that 429 is the Browser Rendering API response, not an origin status.

## Static asset source inventory

- `src/static-assets-brand.js` blob `1ae4a61cbf8c526575f171e942a1ca11b60cb463`: 5 routes — `/brand/biner-favicon.webp`, `/brand/biner-logo-dark.webp`, `/brand/biner-logo-dark-wide.webp`, `/brand/biner-logo-light.webp`, `/brand/biner-logo-light-wide.webp`.
- `src/static-assets-core.js` blob `31d00596ac6efe372c19497bba5f297c1137196f`: 6 routes — `/coins/bnb.svg`, `/coins/btc.svg`, `/coins/eth.svg`, `/coins/paxg.svg`, `/coins/sol.svg`, `/coins/usdt.svg`.
- `src/static-assets-extra.js` blob `fd11281d511e001c9126ba3f2481175a97f1cb86`: 11 routes — `/coins/xrp.svg`, `/hero/02-alternative-transactions.webp`, `/hero/03-expert-support.webp`, `/hero/1795070629700.webp`, `/hero/1795070738028.webp`, `/hero/biner-landing-cta.svg`, `/hero/biner-landing-hero.svg`, `/hero/biner-landing-promo.svg`, `/hero/biner-market-workspace.webp`, `/run-block/assets/list-hover.svg`, `/run-block/assets/list.svg`.
- Total source-defined static assets: **22**.

## Current screenshot evidence

| File | Viewport | Captured | Bytes | SHA-256 |
|---|---:|---|---:|---|
| `evidence/public/home-run155-390x844-20261213.jpeg` | 390×844, DPR 1, mobile/touch | 2026-12-13T21:28:50+07:00 | 48,854 | `196c29025a476d39aa0f58d2dacc6dc026db1a60d22ec0a0e6982a96e01a9029` |
| `evidence/public/home-run155-1440x1000-20261213.jpeg` | 1440×1000, DPR 1, desktop | 2026-12-13T21:31:04+07:00 | 105,006 | `9e0880b3218ac04cd90a83aa893a9ff610aa39f1cf01f5c746eaa6864f796d2e` |

Both captures use Cloudflare Browser Rendering, Chrome 152 default browser, JPEG quality 70, viewport screenshots (not full-page), `networkidle2`, and a 2-second post-navigation wait. Existing Run 141 evidence remains available for mobile privacy/terms and auth routes at 390×844 and desktop home at 1440×1000.

## Source ownership and frozen-page observations

- `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`, lines 721–748: favicon redirect, manifest, static asset dispatch, legal aliases, retired MOU 410, and APP_HTML routes.
- `src/legal-pages.js` blob `83f212262ac46d6ccbe3fa48a3a26c7503663d6c`: privacy/terms rendering.
- `src/public-shell.js` blob `6434c250fd31318fcda08d19b8545d2073522eec`: public header/footer and shared shell CSS.
- The privacy and terms copy still describes legacy wallet, deposit/withdrawal, asset exchange and trading features; the footer still describes a digital-asset/trading ecosystem. This is a documented public-copy mismatch with the final Koin-only Member scope. Public/auth pages were not edited.
- Source hashes for legal pages, public shell and all three asset maps match the existing Run 140/141 baseline fingerprints.

## Visual comparison and remaining gap

- Current fixed-viewport captures are now present for 390×844 and 1440×1000 on the active v71 deployment.
- Reproducible comparison method: compare same route, viewport, DPR, browser build and JPEG settings; use pixel-diff/SSIM after masking known dynamic regions (ticker/rotating content). Numeric pixel-diff/SSIM was **not run** in this execution.
- No approved historical release screenshot/approval record has been identified. The Library `biner_mockup_public.png` is a design mockup, not proof of an approved production capture. Historical approval provenance and same-viewport historical comparison remain **BELUM DIKETAHUI**.

## Change boundary

- Audit branch documentation/evidence only.
- Public/auth source: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1/schema/data: unchanged; all SQL was SELECT-only.
- Balances, ledger, rounds, settlements, users, sessions and secrets: unchanged.
- No deployment.
- PR #51 explicit security review remains pending: GitHub review summary still reports `security_review.status=null` for head `248841a585acf613ea67a2dbb2373bde907dc18a`; general code review receipt is not security sign-off.
