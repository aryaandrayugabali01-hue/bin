# Run 282 — live market API probe

Capture: 2026-12-18, approximately 02:15 WIB.
- GET https://biner.my.id/api/health returned HTTP 200 with KOIN_PREVIEW, koinEngine NOT_CONFIGURED and adminWinrate NOT_CONFIGURED.
- GET https://biner.my.id/api/market returned JSON: ok=false, error=MARKET_DATA_UNAVAILABLE. Browser Rendering did not expose the upstream HTTP status in this response. Source says no fresh/stale provider data results in HTTP 503.
- GET https://biner.my.id/api/system/info without session returned HTTP 401; detailed live system information remains unverified in this run.
- No authentication credentials were used, and no state-changing request was sent.
