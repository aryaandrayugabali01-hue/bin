# Run 511 browser capture result — Cloudflare challenge

**Captured:** 2026-12-26T01:35:28+07:00  
**Workflow:** Gate 0 Public Baseline Capture #1  
**Run ID:** `51830073469`  
**Commit:** `f8c6a80f79b4a2cfb38de1b69b019079ed318c93`  
**Artifact ID:** `17864979747`  
**Artifact SHA-256:** `d9ad2d063698933fa885352bf23465b8f72be8071af90e6946adaf4b8f41eab7`  
**Run URL:** https://github.com/aryaandrayugabali01-hue/bin/actions/runs/51830073469

## Result

- Direct HTTP checks: 18 routes checked; 17 matched previous observed status. `/robots.txt` now returns HTTP 200 (previously observed 404), content type `text/plain; charset=utf-8`.
- Browser screenshots: 13 files captured at the requested 360×844, 390×844, 430×932, 1440×900 and 390×844 route viewports.
- Every browser navigation returned HTTP 403 and displayed the Cloudflare “Performing security verification” challenge page. The screenshots are therefore edge-challenge evidence, not site screenshots.
- The computed Run493 comparisons are invalid as site visual comparisons because the current images are challenge pages. 390×844 global SSIM 0.022176 / local SSIM 0.201837; 1440×900 global SSIM 0.001774 / local SSIM 0.242801. These numbers must not be treated as evidence of a public UI regression.
- Workflow result: FAIL as expected for blocked browser capture; artifact upload succeeded.

## Corrective script update

Committed `scripts/gate0-public-baseline.mjs` at `7cf7a789634c113f0ff7761a10989b2f1e7ca780`:
- updates the expected direct GET status for `/robots.txt` to 200;
- records a short public body sample for `/robots.txt`;
- marks screenshot HTTP 403 as `blockedByEdge`;
- skips pixel/SSIM comparison when browser navigation is not HTTP 200;
- fails the capture job while the browser remains blocked.

The updated script commit is expected to trigger a fresh audit-only capture workflow. It does not change any production page or Cloudflare security rule.

## Interpretation

The origin/API-style direct GET path can return 200 while an automated Chromium navigation is challenged with 403. This is a browser-access control boundary. No attempt was made to bypass or weaken Cloudflare verification. A permitted browser-rendering path or an approved browser session is still required to capture valid site screenshots and complete same-viewport visual comparison.

**Public baseline remains PARTIAL / Gate 0 NO-GO.**
