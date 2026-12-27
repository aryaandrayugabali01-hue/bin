# Run 562 — Public baseline source parity and route/asset inventory

**Timestamp:** 2026-12-27T23:26:00+07:00 (Asia/Jakarta)  
**Task ID:** G0-562-PUBLIC-BASELINE-ROUTE-ASSET-AND-PER-ROUTE-VISUAL-ACCEPTANCE-001  
**Mode:** GitHub source read-only; public URL retrieval read-only; no production mutation.

## 1. Baseline identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Deployed Worker source commit recorded in Gate 0: `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- Worker: `biner`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Existing audit branch: `audit/gate0-v11`.
- Authority ZIP SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (verified in Run 561).

## 2. Public/auth source parity comparison

Current main was compared directly with the deployed-v89 source commit:

| Component | Deployed-v89 blob | Main blob | Result |
|---|---|---|---|
| `src/legal-pages.js` | `83f212262ac46d6ccbe3fa48a3a26c7503663d6c` | same | BYTE-IDENTICAL |
| `src/public-shell.js` | `6434c250fd31318fcda08d19b8545d2073522eec` | same | BYTE-IDENTICAL |
| `src/static-assets-core.js` | `31d00596ac6efe372c19497bba5f297c1137196f` | same | BYTE-IDENTICAL |
| `src/static-assets-extra.js` | `fd11281d511e001c9126ba3f2481175a97f1cb86` | same | BYTE-IDENTICAL |
| `src/static-assets-brand.js` | `1ae4a61cbf8c526575f171e942a1ca11b60cb463` | same | BYTE-IDENTICAL |
| `src/ui.js` | `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65` | `bb73f7d4692acde9a56854ede8ba950310c8e3b9` | Whole file differs; public/auth blocks below are identical |
| `src/index.js` | `10ba2752bc426e1678fba64361c849df13e9471e` | `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` | Whole file differs; non-API public route handler is identical |

Exact function comparisons in `src/ui.js`:

- `isPublicLandingRoute`: identical.
- `publicLandingMarketCard`: identical.
- `publicLandingView`: identical.
- `authView`: identical.

A source-level CSS rule comparison for the 63 unique classes used by the public landing and auth renderers found zero changed matching rules. The public HTML head/meta line is also identical.

The non-API route handler in `src/index.js` is byte-identical between deployed v89 and current main. It covers the favicon redirect, manifest, static asset lookup, legal aliases, retired MOU route, public/app shell paths and 404 fallback.

**Conclusion:** public landing/auth renderers, legal-page component, public shell, static assets and non-API route dispatch have source-level parity between deployed v89 and current main. This does not prove runtime pixel equivalence or current HTTP availability.

## 3. Public route and static asset inventory

Source-declared public/app routes:

- App/public shell: `/`, `/index.html`.
- Auth/control shell: `/admin`, `/owner`, `/admin/login`, `/owner/login`.
- Legal pages: `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`.
- Favicon redirect: `/favicon.svg` → `/brand/biner-favicon.webp`.
- Manifest: `/manifest.webmanifest`.
- Retired route: `/mou/{uuid}` → 410.
- Static assets: 22 source-declared paths across brand/core/extra asset maps.

The existing Run 557 capture remains the last complete route screenshot evidence: 12 routes × 2 hosts × 2 viewports = 48/48 HTTP 200 screenshots with SHA-256. Viewports were desktop 1365×900 DPR 1 and mobile 390×844 DPR 2. Existing root same-viewport qualitative comparison found no structural layout drift; the other 11 route comparisons and numeric pixel/SSIM remain incomplete.

Previously observed auxiliary route results:
- `/favicon.svg`: 301 to the WebP favicon, final 200.
- `/manifest.webmanifest`: 200.
- `/robots.txt`: 200 in Run 557, but no corresponding source declaration was found in the current Worker non-API route handler or the three static asset maps. Its source owner is **BELUM DIKETAHUI**.
- `/sitemap.xml`: 404.
- `/mou/{uuid}`: 410.
- `/brand/biner-favicon.webp`: 200 in the prior route smoke.

The three asset maps contain 22 paths:
- Brand: 5 paths.
- Core: 6 paths.
- Extra: 11 paths.

Individual live HTTP status for all 22 assets has not been rechecked in this run.

## 4. Public API and product-parity findings

Existing historical live evidence records HTTP 200 for `GET /api/health`, `GET /api/config` and `GET /api/market` in prior Browser Rendering runs.

Run 546 live `GET /api/config` reported `maximumPerRound=100000`, while current main source now returns `maximumPerRound=50000`. The deployed-v89 production API parity remains unresolved; production D1 still ends at migration 0028 and production has not applied migrations 0031/0032. No API endpoint was called successfully during this run.

Current public root metadata and legal content continue to describe a digital-asset wallet, sandbox trading, deposit, withdrawal and exchange. Those public/auth pages are frozen; this is retained as a content/legal consistency blocker, not changed.

## 5. Current retrieval limitation

Fresh web-reader opens for `/`, `/privacy`, `/terms` and `/manifest.webmanifest` returned tool-level inaccessible errors, not origin HTTP responses. Cloudflare Browser Rendering had already returned HTTP 429/error 2001 in Run 561 with a requested wait of 27,312 seconds. No Browser Rendering retry was made.

Therefore:
- Current runtime HTTP status is **BELUM DIKETAHUI**.
- Existing Run 557 48/48 captures remain the last successful persisted baseline.
- Per-route visual comparison, numeric pixel/SSIM, full asset HTTP status matrix and current API parity remain open.

## 6. Decision

**Public baseline: PARTIAL / NO-GO.**

Source ownership and source-level parity for the approved public/auth renderers, legal component, public shell, static asset modules and non-API route dispatch are now verified. Runtime route recapture and full visual comparison remain incomplete. The public API parity issue (`/api/config` stake cap) and frozen legal/meta copy discrepancy remain open.

## 7. Safety

No public/auth source, Worker, D1, binding, secret, domain, traffic, user, balance, ledger, round or settlement was changed. No deployment or migration occurred.
