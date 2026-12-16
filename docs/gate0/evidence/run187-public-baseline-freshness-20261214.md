# BINER Gate 0 — Public baseline freshness audit (Run 187)

**Timestamp:** 2026-12-14T23:23:46+07:00 (Asia/Jakarta)  
**Current main:** `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`

## Existing screenshot baseline freshness

- The stored public root screenshot and 38-URL smoke evidence were captured against Worker v65 at `2026-12-12T00:31:33.691+07:00`.
- The latest successful Worker upload recorded in the repository evidence is Actions #667 / `49041397913`, commit `109877939349191b5951fd765bf57c581642762e`, upload timestamp `2026-12-13T06:40:42+07:00`, Wrangler version ID `86341029-5724-49d2-8f1d-5a91d4e4109b`.
- The deployment commit changed `src/ui.js` (4 additions / 225 deletions) and removed `src/mou-template.js`; it also changed tests. Current main `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8` matches the deployed commit's file blob.
- Therefore the v65 screenshot and 38-URL smoke run predate the latest known successful upload and are historical evidence, not a current active-version baseline. No same-version recapture is available in this run.
- The commit's source diff removes MOU UI/template code. This affects the public MOU route family and must be reflected in the current source inventory; no rollback or public edit is performed here.

## Current source-level route behavior

Current main `src/index.js` blob: `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.

| Route | Current source behavior | Live HTTP status |
|---|---|---|
| `/`, `/index.html` | Serve shared `APP_HTML` shell; client chooses public landing/auth/role portal | BELUM DIKETAHUI |
| `/admin`, `/owner`, `/admin/login`, `/owner/login` | Serve shared `APP_HTML` shell | BELUM DIKETAHUI |
| `/privacy`, `/privacy-policy` | Render legal privacy page | BELUM DIKETAHUI |
| `/terms`, `/terms-of-service` | Render legal terms page | BELUM DIKETAHUI |
| `/mou/:uuid` | Return text `Halaman MOU telah dihentikan.`, HTTP 410 | BELUM DIKETAHUI |
| `/favicon.svg` | Redirect to `/brand/biner-favicon.webp`, source status 301 | BELUM DIKETAHUI |
| `/manifest.webmanifest` | Return manifest, source status 200 | BELUM DIKETAHUI |
| Worker static asset map | Return mapped image/SVG bytes, source status 200 | BELUM DIKETAHUI |
| Other paths | Return NOT_FOUND, source status 404 | BELUM DIKETAHUI |

When the Owner pause flag is active, the source returns a blank no-store 200 shell for non-`/owner` page paths. The live pause state is BELUM DIKETAHUI.

## MOU API retirement

- `isLegacyFinancialApiRoute()` returns true for `GET /api/mous`, `POST /api/mous/:uuid/sign`, `GET/POST /api/admin/mous`, Admin MOU detail/acknowledge, and `POST /api/public/mous/:uuid/sign`.
- `routeApi()` intercepts those paths before auth/handlers and returns 410 `LEGACY_FEATURE_DISABLED`.
- The retained historical handlers are not active API behavior through the current request entry point.
- This supersedes the older baseline note that described `/mou/:uuid` as a live signature/status page.

## Probe outcome

- Web open of `https://biner.my.id/` is inaccessible in the web runtime.
- Runner DNS could not resolve `biner.my.id` or the historical workers.dev hostname. This is a runner network limitation, not proof of production outage.
- No fresh HTTP response, browser screenshot, pixel hash, or same-version visual diff was produced.
- Public baseline is **PARTIAL / STALE** until the current active Worker/version can be read and the same viewport/device screenshot + route smoke set can be captured.
- Public/auth pages and production Worker were not changed.
