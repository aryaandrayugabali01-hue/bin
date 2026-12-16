# Historical public screenshot provenance and same-viewport review — Gate 0

**Task ID:** G0-PUBLIC-BASELINE-068  
**Inspection:** 2026-12-12T22:26:39.426+07:00 (Asia/Jakarta)  
**Authoritative package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Audit branch before this update:** audit/gate0-v11 at 9856d3f59d5459c187c96b56f6b7480652ecc739  
**Production Worker:** biner v65, active version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5, 100% traffic.

## 1. Historical screenshot artifact located

A pre-v65 candidate Home screenshot exists:

- Path: `docs/gate0/evidence/public/home-mobile-390x844-chrome152.jpeg.base64`
- Git commit: `f337a56086f2c2676d40f39e24157ad78041802c`, committed 2026-12-11T08:31:53Z.
- JPEG dimensions: 390×844 pixels.
- Decoded size: 25,749 bytes.
- SHA-256 of decoded JPEG: `88f93018da25be4b9a1e8a32cd646d0c3ed1f9eb1b61011b455c5ef6729ee28a`.
- Filename identifies Chrome 152; no adjacent JSON metadata records capture timestamp, DPR, mobile/touch flags, or device profile. Commit time is before the v65 deployment timestamp, but the exact image capture time is not embedded.

The same evidence folder contains pre-v65 Terms mobile 390×844 (25,888 decoded bytes), Home desktop 1440×1000 (57,144 bytes), Terms desktop 1440×1000 (69,941 bytes), and Privacy full-page 1440×2570 (164,259 bytes). These are candidate artifacts, not an approval record.

## 2. Current-v65 same-viewport Home capture

- Path: `docs/gate0/evidence/public/home-v65-390x844-20261212-1827wib.jpeg.base64`.
- Capture: 2026-12-12T11:26:12.921Z / 18:26:12.921+07:00.
- Browser: Cloudflare Browser Run / Playwright, Chrome 152.
- Viewport: 390×844 CSS px; DPR 1; mobile and touch enabled.
- Decoded size: 42,289 bytes.
- SHA-256: `635e9c2f5a24c61259b4fe71441ce8e2584fa81343d5fc88b6c8492f57686a3c`.
- The stored metadata matches the decoded image hash. The hash routine was sanity-checked against the standard SHA-256 test vector for `abc`.

## 3. Visual comparison and limitations

Both Home images were decoded and visually inspected at 390×844. Header/brand, hero composition, popular-assets card, feature strip and visible trading card layout appear consistent. The awards ticker is at a different horizontal offset, consistent with a moving/dynamic region. This is a manual visual review only; no numeric pixel-diff or SSIM was computed.

The older artifact lacks capture/device metadata and explicit approval provenance. Therefore it is a **candidate pre-v65 reference**, not a verified approved historical baseline. Do not report the public visual comparison as PASS.

Desktop comparison is also not usable: the old desktop screenshot is 1440×1000, but the current stored `home-v65-1440.jpeg` artifact decodes to only 17,859 bytes, while the earlier capture manifest expected 132,098 bytes. The current desktop artifact is incomplete and was excluded from comparison. The older `home-390.jpeg` is 390×1675 full-page and is not comparable to the current 390×844 viewport capture.

## 4. Public baseline decision

- Current v65 public route smoke and current screenshot evidence remain valid.
- A same-dimension pre-v65 Home screenshot candidate is now located and hashed.
- Historical approval provenance, old DPR/device flags, exact capture timestamp, numeric pixel diff/SSIM, and complete current desktop screenshot remain **BELUM DIKETAHUI**.
- Public baseline remains **PARTIAL**; Gate 0 remains **NO-GO**.

## 5. Change boundary

Only audit evidence and Gate 0 documentation are updated on `audit/gate0-v11`. No public/auth source, production Worker, D1 schema/data, route, asset, user, session, balance, ledger, round, settlement, secret, or deployment was changed. Screenshot review used stored evidence only.


## Run 69 follow-up — repository approval and capture-mode provenance — 2026-12-12T23:22:11+07:00

- The original `baseline/public/README.md` manifest records Cloudflare Browser Rendering, 11 December 2026, mobile/touch, full-page JPEG quality 60. It does not record Chromium build, DPR/deviceScaleFactor, physical device, or exact capture time.
- The pre-v65 screenshot was committed as `f337a56086f2c2676d40f39e24157ad78041802c` with message “persist public mobile home screenshot evidence (Chrome 152)”. GitHub reports no associated pull request. Searches for the exact filename and for an approved public screenshot issue returned zero results.
- PR #31 is an open/unmerged local-D1 CI change; its recorded review is COMMENTED, not APPROVED, and its scope/body does not approve the screenshot. No separate owner approval artifact was found.
- The current v65 Home image is a viewport screenshot (390×844, Chrome 152, DPR 1), while the pre-v65 manifest specifies a full-page capture and omits DPR/browser build. Same dimensions do not establish identical device/capture settings.
- No approved historical screenshot pair can be reconstructed. Approval provenance and old capture settings remain BELUM DIKETAHUI; no pixel diff/SSIM is claimed. Public baseline remains PARTIAL.

