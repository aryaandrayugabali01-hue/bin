# BINER Gate 0 — Run 218 public baseline evidence
**Task:** G0-R218-PUBLIC-BASELINE-MOBILE-HOME  
**Timestamp:** 2026-12-15T21:39:00+07:00  
**Main HEAD:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`  
**Active Worker:** `biner` v89, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.

## Source route ownership
- `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`: API paths dispatch through `routeApi`; `/favicon.svg` redirects to `/brand/biner-favicon.webp`; `/manifest.webmanifest` returns the web manifest; `/privacy` and `/privacy-policy` resolve to the privacy legal page; `/terms` and `/terms-of-service` resolve to the terms legal page; remaining page paths fall through to the SPA.
- `src/ui.js` blob `f11188470a6e39df566a3844792b4538eee3dbe4`: `portalFromPath` maps `/admin` and `/admin/login` to Admin, `/owner` and `/owner/login` to Owner, otherwise User; `/?auth=login` and `/?auth=register` select the public authentication state.
- Root HTML currently advertises meta description `BINER digital asset wallet and trading platform`. This is a public-content mismatch with the active non-cash closed-loop product direction; public pages remain frozen, so this is recorded only as a risk.

## Browser evidence
- `https://biner.my.id/`: HTTP 200; title `Biner | BINER`; HTML returned by Cloudflare Browser Rendering content endpoint.
- `https://biner.my.id/privacy`: HTTP 200; title `Kebijakan Privasi | BINER`.
- `https://biner.my.id/terms`: a subsequent Browser Rendering request received HTTP 429 rate limit; status remains BELUM DIKETAHUI for this execution.
- Root screenshot: `docs/gate0/evidence/screenshots/public-home-390x844-20261215-2139wib.jpg`; JPEG 6,201 bytes; SHA-256 `61c7e7a0f87134d7031bc7d4f4363dbc069461555c9ae09cf0d5c8c45e021379`; viewport 390x844, deviceScaleFactor 1, mobile/touch enabled, full page, JPEG quality 55.
- Screenshot commit: `7b9f2a428765fae55bbbd8baf3a38b1b303100ea` on `audit/gate0-v11`.

## Comparison method
Future visual comparison must use the same URL, viewport, deviceScaleFactor, mobile/touch flags, browser-rendering settings and capture mode. Compare image dimensions first, then compute pixel-difference percentage and a side-by-side overlay against this JPEG. No visual diff has been run in this execution.

## Scope and limitations
- This is a partial route baseline, not full public-route acceptance. `/index.html`, auth query states, Admin/Owner routes, legal aliases, manifest and favicon redirect still need direct HTTP smoke evidence; the terms request was rate-limited.
- No public source, public content, auth source, Worker, D1, users, sessions or secrets were changed.
- No D1 queries were part of the screenshot capture. Production changes: none.


### Run 218 follow-up 4 — legal page smoke and matched mobile screenshots (2026-12-15T21:42:00+07:00)

- Browser Rendering confirms `/` HTTP 200 (title `Biner | BINER`), `/privacy` HTTP 200 (title `Kebijakan Privasi | BINER`), and `/terms` HTTP 200 (title `Syarat dan Ketentuan | BINER`).
- Three full-page mobile screenshots now share viewport 390x844, deviceScaleFactor 1, mobile/touch enabled, JPEG quality 55:
  - Home: `docs/gate0/evidence/screenshots/public-home-390x844-20261215-2139wib.jpg`, 6,201 bytes, SHA-256 `61c7e7a0f87134d7031bc7d4f4363dbc069461555c9ae09cf0d5c8c45e021379`, commit `7b9f2a428765fae55bbbd8baf3a38b1b303100ea`.
  - Terms: `docs/gate0/evidence/screenshots/public-terms-390x844-20261215-2141wib.jpg`, 17,999 bytes, SHA-256 `bc06e69ab92ab3201e0f4544a095247135a58346a4b4975411d2e210589bde21`, commit `0c748eed0e214bafb052c03ad633b47fd28ea938`.
  - Privacy: `docs/gate0/evidence/screenshots/public-privacy-390x844-20261215-2142wib.jpg`, 17,999 bytes, SHA-256 `3666ae01f8ead03defb2272b180ada0db84416df155987187c9a2a9ebb443b4b`, commit `d459fcdad691b5d7614d7ef52aa88981169c7a91`.
- Remaining smoke unknowns: `/index.html`, `/?auth=login`, `/?auth=register`, `/admin`, `/admin/login`, `/owner`, `/owner/login`, `/privacy-policy`, `/terms-of-service`, `/manifest.webmanifest`, and `/favicon.svg` redirect. No visual diff has been run yet.
- Public source and content were not changed. Root meta description still advertises a digital-asset wallet/trading platform and remains a documented public-content contract risk.


### Run 218 follow-up 5 — authentication route smoke (2026-12-15T21:43:00+07:00)

- Browser Rendering confirms `/?auth=login` HTTP 200 and `/admin/login` HTTP 200. `/owner/login` request received HTTP 429, so its status remains BELUM DIKETAHUI.
- Captured public login state at 390x844, deviceScaleFactor 1, mobile/touch, full-page JPEG quality 55: `docs/gate0/evidence/screenshots/public-login-390x844-20261215-2143wib.jpg`, 6,203 bytes, SHA-256 `6a8f28eda41f9718f5e8a804f648b3aa9488f21096f57d3066d748036999023b`, commit `911cf3d5498a976d1545a916de3a59be9cbc53e2`.
- Matched 390x844 screenshots now exist for Home, Privacy, Terms and Login; their individual hashes and commits are recorded above and in the screenshots folder.
- Remaining smoke unknowns: `/?auth=register`, `/owner/login`, `/owner`, `/admin`, `/index.html`, legal aliases, manifest and favicon redirect. No visual diff has been run.
- Public/auth source and content remain unchanged.


### Run 218 follow-up 6 — registration route baseline (2026-12-15T21:45:00+07:00)

- Browser Rendering confirms `/?auth=register` HTTP 200, title `Biner | BINER`.
- Registration screenshot: `docs/gate0/evidence/screenshots/public-register-390x844-20261215-2145wib.jpg`, 6,173 bytes, SHA-256 `66f0c33612c633ae5dce776ca2096ac7c708f6e55d333cd2b29b498f169f41ad`, viewport 390x844, deviceScaleFactor 1, mobile/touch, full-page JPEG quality 55; commit `3b0750675b50da9ec8562ae9f982128728a9fdf3`.
- Public/auth route smoke now HTTP 200 for `/`, `/privacy`, `/terms`, `/?auth=login`, `/?auth=register`, and `/admin/login`. `/owner/login` remains unverified after HTTP 429.


### Run 218 follow-up 8 — Owner login route and screenshot (2026-12-15T21:47:00+07:00)

- Browser Rendering confirms `/owner/login` HTTP 200, title `Biner | BINER`.
- Owner login screenshot: `docs/gate0/evidence/screenshots/public-owner-login-390x844-20261215-2147wib.jpg`, 6,201 bytes, SHA-256 `2c5a964e31ee199e874306c780c048552b4f852f5154e16d4f8e2ca88d644d85`, viewport 390x844, deviceScaleFactor 1, mobile/touch, full-page JPEG quality 55; commit `4baf36665229c69a50c79ae0e2a8861e7b3d9214`.
- Confirmed HTTP 200 routes now include `/`, `/privacy`, `/terms`, `/?auth=login`, `/?auth=register`, `/admin/login`, `/owner/login`. Matched mobile screenshots exist for Home, Privacy, Terms, Login, Register and Owner Login.
- Remaining: `/admin`, `/owner`, `/index.html`, legal aliases, manifest, favicon redirect, full public asset route inventory and pixel-diff. No source/public/auth changes.
