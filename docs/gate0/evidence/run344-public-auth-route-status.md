# Run 344 supplemental — public/auth route smoke evidence

- Timestamp: 2026-12-19T23:37:03.014+07:00 (Asia/Jakarta).
- Cloudflare Browser Rendering `/content` observed these origin responses at 390×844, deviceScaleFactor 1:
  - `/admin/login`: HTTP 200, final URL unchanged, title `Biner | BINER`, HTML 22,618 chars.
  - `/owner/login`: HTTP 200, final URL unchanged, title `Biner | BINER`, HTML 22,618 chars.
  - `/admin`: HTTP 200, final URL unchanged, title `Biner | BINER`, HTML 22,622 chars.
- These checks establish route reachability and shell response only; they do not prove authenticated Admin/Owner access or session/role behavior.
- `/index.html` and `/owner` follow-up probes were rate-limited by the Browser Rendering API (HTTP 429, retry-after 10 seconds). Those API errors are not origin statuses; route status remains BELUM DIKETAHUI for this run.
- Existing verified statuses retained: `/` HTTP 200 (Run 343); `/privacy` and `/terms` HTTP 200 (Run 335); manifest HTTP 200 and favicon source redirect 301→200 (earlier evidence).
- Screenshot viewport evidence: 360×844, 390×844, 430×932, and desktop 1440×900. Route/asset sweep and approved same-version pixel/SSIM comparison remain incomplete.
- No public/auth source or production deployment changed.


## Run 344 follow-up — Owner portal shell

- Browser Rendering /content for `/owner` returned origin HTTP 200, final URL unchanged, title `Biner | BINER`, HTML length 22,618 chars at 390×844.
- This is unauthenticated shell reachability only; Owner session and privilege acceptance remain unverified. A subsequent `/index.html` probe was API-rate-limited (429), not an origin status.
