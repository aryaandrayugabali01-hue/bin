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

Run 8 — G0-505 initial retry, 25 December 2026.
The exact-head retry trigger was queued before the full canonical route inventory was reconciled. Use its result only as a five-route retry sample; do not call it complete public-route coverage.

Run 9 — G0-505 complete public route smoke, 25 December 2026.
Run the source-derived route/alias/API/negative/static-asset matrix over both the custom domain and workers.dev host. Capture all twelve unauthenticated page routes on desktop 1365x900 DPR 1 and mobile 390x844 DPR 2. Save HTTP status, redirect target/final status, content type, page title, challenge/error metadata, screenshot PNGs, and SHA-256 manifests. Read-only; no WAF weakening, login, data write or production deployment. Any Cloudflare challenge status is NO_GO; tool-level unavailability is not an origin outage finding.

Run 10 — G0-505 host reconciliation, 25 December 2026.
Repeat the full HTTP route inventory with /robots.txt classified as an observed Cloudflare edge surface (not a stale hard-coded 404), preserving its body sample and hash. Capture the twelve application page routes on both biner.my.id and biner.premiumdigital-id.workers.dev at desktop 1365x900 DPR 1 and mobile 390x844 DPR 2. The workers.dev captures are supplemental runtime evidence only; they do not substitute for custom-domain screenshots or waive the custom-domain challenge. Read-only; no WAF change.


Run 11 — exact current-head public route and visual refresh, 27 December 2026.
Repeat the complete 12-page route inventory for biner.my.id and workers.dev, including redirect/content-type/challenge metadata. Capture all 48 host × route × viewport combinations at desktop 1365x900 DPR 1 and mobile 390x844 DPR 2, plus the HTTP route/alias/API/negative/static-asset matrix. Preserve screenshots and SHA-256 manifests. Cloudflare challenges are NO_GO; workers.dev evidence is supplemental and never substitutes for the canonical custom domain. No WAF bypass, challenge exception, authentication, production write, or deployment.

Run 12 — G0-R714 exact push-head public baseline refresh, 2 January 2027 15:30 WIB.
Capture the complete source-defined public route/alias/API/negative/static-asset matrix against both biner.my.id and biner.premiumdigital-id.workers.dev. Capture all 12 public page routes at desktop 1365x900 DPR 1 and mobile 390x844 DPR 2, with screenshot PNGs, HTTP status, redirect target/final status, content type, page title, challenge/error metadata, and SHA-256 manifest. The workflow must checkout the exact triggering push SHA. This is read-only production observation only: no login, no D1 writes, no migration, no secret changes, no WAF bypass, and no deployment. Any Cloudflare challenge or route failure remains NO_GO; workers.dev evidence is supplemental and cannot replace custom-domain evidence.

Run 13 — G0-R714 exact-head settled-page recapture, 2 January 2027 15:36 WIB.
The Run 12 artifact captured the boot splash because the script waited only 650ms after DOMContentLoaded. The visual baseline harness now waits for #nx-boot-splash to become hidden (15s maximum), waits 300ms for final paint, records boot_splash_hidden in each capture, and treats a visible/stuck splash as NO_GO. Re-run the same 12 routes × 2 hosts × 2 fixed viewports on the exact triggering push SHA. Preserve Cloudflare challenge results as NO_GO. Read-only; no WAF bypass, authentication, D1 writes, secrets or deployment.

Run 14 — G0-R714 readiness and response diagnostics, 2 January 2027 15:38 WIB.
The public HTTP smoke matrix now includes /api/ready (expected 200; a 503 remains NO_GO). The visual capture records every HTTP response >=400 with URL/status/method in each route manifest, in addition to console/page errors and failed requests. Re-run all route and screenshot captures on the exact push SHA, preserving all Cloudflare challenges and readiness failures as NO_GO. The settled-page boot-splash wait from Run 13 remains active. Read-only; no WAF bypass, authentication, D1 writes, secrets or deployment.

Run 15 — G0-R714 API readiness/config diagnostics, 2 January 2027 15:42 WIB.
The HTTP smoke artifact now records a redacted allowlist summary for GET /api/config, /api/ready and /api/health: Top Up enabled/provider/configured/schemaReady/ready flags, Koin round bounds/provisioning mode, readiness check booleans, and Koin engine/admin winrate status. No secret values, user data or IDR amounts are captured. Re-run the complete route/asset matrix and settled-page screenshots against both hosts on exact push SHA. This is read-only; no authentication, WAF bypass, D1 write, secret change or deployment.
