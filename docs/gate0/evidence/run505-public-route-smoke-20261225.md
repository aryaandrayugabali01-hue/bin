# G0-505 — Public baseline HTTP route smoke and evidence

**Timestamp:** 2026-12-25T19:35:00+07:00 (Asia/Jakarta)
**Task:** `G0-505-PUBLIC-BASELINE-HTTP-ROUTE-SMOKE-001`
**Mode:** read-only production observation; no source, route, Worker, D1, or traffic mutation.

## 1. Authority and identity

- Authority archive: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (original filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`).
- SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS.
- Repository: `aryaandrayugabali01-hue/bin`; main HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`; starting HEAD `213506ebdf203603a872cac0be408192e61bd0cb`.
- Cloudflare Worker: `biner`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Custom domain: `biner.my.id`; `workers.dev` host is also enabled.
- D1 binding `DB`: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Read-only D1 Studio query `SELECT id, name FROM d1_migrations ORDER BY id DESC LIMIT 5` confirmed latest applied migration `0028_winrate_multiplier_contract.sql`; metadata `rows_written=0`; `changed_db=false` because this was SELECT-only.
- Deployed-v89 source response SHA-256 previously captured in Run 503: `4450c74f7112e71e289c63c3041d3002e6d5e272dda9edc8073f5a1ec1107328`. Exact Git commit mapping for the deployed script remains BELUM DIKETAHUI.

## 2. Source ownership and public route inventory

Route ownership inspected in source reference commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`:

- `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`: API dispatch, favicon redirect, manifest, static asset dispatch, legal routes, MOU retirement, app-shell routes, and 404 fallback.
- `src/legal-pages.js` blob `83f212262ac46d6ccbe3fa48a3a26c7503663d6c`: privacy and terms page renderer/content.
- `src/static-assets-brand.js` blob `1ae4a61cbf8c526575f171e942a1ca11b60cb463`: five brand assets.
- `src/static-assets-core.js` blob `31d00596ac6efe372c19497bba5f297c1137196f`: six coin SVG assets.
- `src/static-assets-extra.js` blob `fd11281d511e001c9126ba3f2481175a97f1cb86`: eleven hero/coin/run-block assets.

Source-declared routes:

| Route | Source behavior | Fresh runtime evidence in this run |
|---|---|---|
| `/` | App shell, HTTP 200 when not paused | Worker-wide telemetry recorded 200; host not separately constrained in that aggregate query |
| `/index.html` | App shell, HTTP 200 | No event in the 24-hour sample; current direct status BELUM DIKETAHUI |
| `/admin` | App shell, HTTP 200 | 200, 1 event in 24 hours |
| `/owner` | App shell, HTTP 200 | No event in the 24-hour sample; current direct status BELUM DIKETAHUI |
| `/admin/login` | App shell, HTTP 200 | No event in the 24-hour sample; current direct status BELUM DIKETAHUI |
| `/owner/login` | App shell, HTTP 200 | 200, 1 event in 24 hours |
| `/privacy`, `/privacy-policy` | Privacy legal page, HTTP 200 | `/privacy` 200, 5 events; alias not observed in 24 hours |
| `/terms`, `/terms-of-service` | Terms legal page, HTTP 200 | `/terms` 200, 5 events; alias not observed in 24 hours |
| `/mou/{uuid}` | Retired route, HTTP 410 | No event in the 24-hour sample; prior direct baseline evidence retained |
| `/favicon.svg` | HTTP 301 to `/brand/biner-favicon.webp` | 301, 1 event; destination 200, 24 events |
| `/manifest.webmanifest` | Manifest JSON, HTTP 200 | 200, 10 events |
| `/robots.txt` | No source handler or static asset; 404 fallback | 404, 21 events in 24 hours and 8 in the last 6 hours |
| `/sitemap.xml` | No source handler or static asset; 404 fallback | 404, 1 event in 24 hours |
| `/favicon.ico` | No source handler or static asset; 404 fallback | 404, 60 events in 24 hours and 40 in the last 6 hours |
| `/api/health`, `/api/config`, `/api/market` | Public GET endpoints | Each returned 200 once in the last 6 hours |

Static asset route inventory from the three source maps:

- Brand: `/brand/biner-favicon.webp`, `/brand/biner-logo-dark.webp`, `/brand/biner-logo-dark-wide.webp`, `/brand/biner-logo-light.webp`, `/brand/biner-logo-light-wide.webp`.
- Core: `/coins/bnb.svg`, `/coins/btc.svg`, `/coins/eth.svg`, `/coins/paxg.svg`, `/coins/sol.svg`, `/coins/usdt.svg`.
- Extra: `/coins/xrp.svg`, `/hero/02-alternative-transactions.webp`, `/hero/03-expert-support.webp`, `/hero/1795070629700.webp`, `/hero/1795070738028.webp`, `/hero/biner-landing-cta.svg`, `/hero/biner-landing-hero.svg`, `/hero/biner-landing-promo.svg`, `/hero/biner-market-workspace.webp`, `/run-block/assets/list-hover.svg`, `/run-block/assets/list.svg`.

## 3. Current Worker telemetry evidence

Cloudflare Workers Observability telemetry was queried read-only with `dry=true`, filtered to Worker `biner` and the custom host for route-specific events.

- 24-hour window: `2026-12-24T12:34:06.538Z` through `2026-12-25T12:34:06.538Z`; 152 matching events returned.
- 6-hour window: `2026-12-25T06:34:50.812Z` through `2026-12-25T12:34:50.812Z`; 51 matching API/missing-asset events returned.
- Observed 24-hour route/asset pairs: `/admin` 200×1; `/owner/login` 200×1; `/privacy` 200×5; `/terms` 200×5; `/favicon.svg` 301×1; `/manifest.webmanifest` 200×10; `/brand/biner-favicon.webp` 200×24; `/brand/biner-logo-dark-wide.webp` 200×25; `/brand/biner-logo-light-wide.webp` 200×2; `/coins/btc.svg` 200×2; `/coins/usdt.svg` 200×1; `/hero/biner-landing-cta.svg` 200×17; `/hero/biner-landing-hero.svg` 200×18; `/hero/biner-landing-promo.svg` 200×18; `/robots.txt` 404×21; `/sitemap.xml` 404×1.
- Last 6 hours: `/api/config` 200×1; `/api/health` 200×1; `/api/market` 200×1; `/favicon.ico` 404×40; `/robots.txt` 404×8.
- These are real observed Worker request outcomes, not synthetic probes. Unobserved paths are not classified as failures.

## 4. Direct HTTP and screenshot smoke limitations

- Fresh `curl` attempts to `https://biner.my.id/`, `/privacy`, `/terms`, `/robots.txt`, `/manifest.webmanifest`, and `https://biner.premiumdigital-id.workers.dev/` failed local DNS resolution (curl exit 6, HTTP 000). This is an execution-environment resolver failure, not evidence of origin downtime.
- `web.open` returned a tool-level inaccessible-URL result without an HTTP status; it is not counted as a route failure.
- The last Cloudflare Browser Rendering request in Run 503 returned HTTP 429, Ray ID `a6f724549fd1057b-DFW`, with a 48,872-second retry interval. The cooldown has not expired; no new screenshot request was sent.
- Existing Run 493 root screenshots remain valid: 360×844 full-page SHA-256 `3e1bf0c64cff2eb490469f4c08602a43bc13636d63e64565c77a18bdb5672ba0`; 390×844 viewport SHA-256 `cf4d09852144fa4e7bc91d831fa9d44fb3f5d6d591e986a10fef501cc931961e`; 430×932 full-page SHA-256 `16bc751d915d7ee40a8a34366a63dc16f86f4911fa911ccc12fababca5a0651b`; 1440×900 full-page SHA-256 `e0cb9cb2217c994bdbfb4b07a553050ffbba9ef055c29bfb0dcb463fe59fb8ec`; 1440×900 viewport SHA-256 `895d8086790b2c0a68df3691da62192cf159a96ee0fdc9c90ef6b3fd93cc1d22`.
- Existing same-viewport root comparisons remain PASS: 390×844 global SSIM 0.981525/local SSIM 0.957035; 1440×900 global SSIM 0.985918/local SSIM 0.964841. Route-specific current screenshots for privacy, terms, Admin login and Owner login remain incomplete.

## 5. Result and next action

- Source inventory and fresh runtime telemetry are recorded. Current confirmed baseline defects/gaps: `/robots.txt`, `/sitemap.xml`, and `/favicon.ico` return 404; no new public fix was applied because public pages remain frozen.
- Synthetic HTTP smoke for every source-declared route and fresh route-specific screenshots are not complete. Public baseline remains PARTIAL / NO-GO.
- No public/auth source, Worker deployment/version/traffic, D1, binding, secrets, domain, users, balances, ledger, rounds or settlements were changed.
- D1 metadata: `rows_written=0`, `changed_db=false`.
- Next exact task: `G0-506-API-INVENTORY-DYNAMIC-ROUTE-OWNERSHIP-001`. Continue dynamic route/auth/role/owner enforcement and response-schema tracing while Browser Rendering cooldown remains active; retry the pending public route screenshot matrix only after the documented cooldown expires.