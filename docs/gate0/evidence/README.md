# Gate 0 evidence bundle

Production baseline evidence preserved on the existing audit branch. No application source, public page, Worker deployment or production D1 record is changed by storing these files.

Source screenshot branch: `qa/gate0-local-d1-migration-check`; source commit `81f0b2817b06e65c951cbd7496e6364c9459ef5f`. Capture manifests: `baseline/public/README.md` and `baseline/auth/README.md`. They attribute the images to Cloudflare Browser Rendering captures of `https://biner.my.id` on 11 December 2026, full-page JPEG quality 60, mobile/touch emulation for mobile captures. Browser build and deviceScaleFactor/DPR were not recorded.

Nine screenshot files were copied byte-for-byte and verified by JPEG signature, byte count, decoded dimensions and SHA-256. Their hashes and viewports are recorded in `PUBLIC_BASELINE.md`.

HTTP smoke: GitHub Actions run #48713586013, job `Read-only production public HTTP baseline`, GET only. Artifact ID `16487147310`; archive SHA-256 `af3f3e01ee47365be41bb2c040942080d6c9a372000f98e6ea2023b9b83ae22e`; extracted text SHA-256 `1e6a2d3a9cfffa1e9c004f56b9da7b3c083ad2d0937a430d27695413bb3276d4`.

See `public/public-http-smoke-48713586013.txt` for the 16 route results. All final statuses were HTTP 200; `/favicon.svg` followed one redirect to `/brand/biner-favicon.webp`.

A visual regression comparison has not yet been run. Future captures must match URL, CSS viewport, browser build, DPR, mobile/touch mode, full-page behavior and encoding. Compare normalized images using pixel-difference plus SSIM after masking dynamic text/time/market content. Do not claim a pixel match until browser build and DPR are recorded and a paired capture exists.