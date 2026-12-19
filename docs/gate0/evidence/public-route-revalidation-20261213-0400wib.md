# Gate 0 Evidence — public route revalidation attempt

**Task:** `G0-PUBLIC-ROUTE-REVALIDATION-111`  
**Captured:** 2026-12-13T04:00:00+07:00 (Asia/Jakarta)  
**Current Worker:** `biner`, v65, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% traffic.

## Revalidation attempts

- Cloudflare Browser Rendering `POST /browser-rendering/content` and `POST /browser-rendering/screenshot` were rate-limited with HTTP 429. The latest response requested a wait of **10,675 seconds** before another attempt; no further Browser Rendering calls were made.
- `web.open` could not access `https://biner.my.id/`, `/privacy`, `/terms`, or the invalid MOU route.
- Direct read-only `curl -I` requests from the execution container could not resolve `biner.my.id` (DNS resolution failure).
- Therefore this run did not obtain new origin HTTP status, response hashes, or screenshots. The 429 is a Browser Rendering service limit, not evidence that the public site is down.

## Last verified public baseline

- Run 59 / 2026-12-12T18:26:12.921+07:00: 38 source-derived URLs, 37 HTTP 200, one expected 404 for `/mou/00000000-0000-0000-0000-000000000000`, zero navigation errors, and 22/22 embedded static assets HTTP 200.
- Route response hashes and metadata remain in `evidence/public/public-route-smoke-20261212-1827wib.json`.
- Screenshot metadata and hash remain in `evidence/public/home-v65-390x844-20261212-1827wib.json` and associated base64 image.
- No route drift is proven or disproven in this attempt. Public baseline remains PARTIAL until a fresh smoke and approved-reference comparison can be completed.

No public/auth page, Worker, D1 schema/data, user, session, or deployment was changed.
