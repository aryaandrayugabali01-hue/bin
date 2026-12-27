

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
