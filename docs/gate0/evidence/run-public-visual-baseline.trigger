BINER public visual baseline trigger — Gate 0 acceptance retry, 25 December 2026.
Candidate branch: qa/biner-v11-12-symbols-qris-sync-20261224
Capture the five public routes at 1365x900 desktop and 390x844 mobile through Playwright.
Save screenshots, status, title, route metadata, console/page errors and SHA-256 manifest.
Read-only. No login, production writes, D1 migration, secret change or deployment.
Run 2: capture the current exact candidate; do not bypass or weaken Cloudflare WAF.
Run 3: capture current push-event SHA; a blocked route is invalid evidence, never PASS.
Run 4: repeat on strict exact branch HEAD after the CI checkout correction. Keep public access read-only.

Run 5: capture valid public desktop/mobile baseline on strict latest branch HEAD. If WAF returns a challenge, retain NO-GO; no WAF policy bypass.
Run 6: capture desktop/mobile public pages on exact candidate head. Preserve WAF challenge failures as NO-GO; no WAF bypass or exception.

Run 8 — G0-505-PUBLIC-BASELINE-HTTP-ROUTE-SMOKE-001, 25 December 2026.
Trigger a fresh capture against the exact pushed branch HEAD after Run 7. Preserve HTTP status, page title, DOM root/header/main markers, console/page errors, failed requests, PNG screenshots and SHA-256 manifest for all 10 route/viewport combinations. The capture job is read-only and may not relax Cloudflare WAF/challenge settings. Any non-200/challenge result remains NO_GO and must not be described as origin downtime.
