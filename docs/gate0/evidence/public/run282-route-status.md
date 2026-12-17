# Public route baseline — Run 282

Capture date: 2026-12-18, approximately 01:55–02:05 WIB. Viewport: 390×844 CSS px, mobile/touch emulation, deviceScaleFactor 1. Screenshots are viewport-only PNGs.

| Route | HTTP | Page title | Screenshot |
|---|---:|---|---|
| `/` | 200 | Biner | BINER | [run282-home-390x844.png](run282-home-390x844.png) |
| `/index.html` | 200 | Biner | BINER | Alias of `/`; canonical screenshot above |
| `/privacy` | 200 | Kebijakan Privasi | BINER | [run282-privacy-390x844.png](run282-privacy-390x844.png) |
| `/privacy-policy` | 200 | Kebijakan Privasi | BINER | Alias of `/privacy`; canonical screenshot above |
| `/terms` | 200 | Syarat dan Ketentuan | BINER | [run282-terms-390x844.png](run282-terms-390x844.png) |
| `/terms-of-service` | 200 | Syarat dan Ketentuan | BINER | Alias of `/terms`; canonical screenshot above |
| `/admin` | 200 | Biner | BINER | Protected entry route; no separate screenshot |
| `/owner` | 200 | Biner | BINER | Protected entry route; no separate screenshot |
| `/admin/login` | 200 | Biner | BINER | [run282-admin-login-390x844.png](run282-admin-login-390x844.png) |
| `/owner/login` | 200 | Biner | BINER | [run282-owner-login-390x844.png](run282-owner-login-390x844.png) |

## Screenshot SHA-256

- `/`: `db8b7737d5aa784da9957c9e9e99e0b709a67f89f1f3e9a06c34d97684486267`
- `/privacy`: `f0bc69649ca1cdfc5791b740525ff91075e2c7939843a8f1f94885477940243c`
- `/terms`: `d4c4eed28a9a5016afae8bed211da618f4f5d130a1c1779915333590e7803ea7`
- `/admin/login`: `de3edaa9e9f17e53c7fd375bdd1440ef29eed581280983c77d04885045431e7e`
- `/owner/login`: `6e5c54036626cfd6da006f95cd815319b491fce29a51966b7c75ae51389c3120`

## Source ownership and comparison

- `src/index.js` lines 1004–1018 maps all ten routes above.
- `src/public-shell.js` line 6 owns public legal footer links.
- Root meta description still says “BINER digital asset wallet and trading platform.” This is recorded as deployed baseline; the frozen public page was not modified.
- Previous Run 281 has same 390×844 and 1440×900 v89 captures. Current run has canonical 390×844 captures; pixel-diff and a fresh desktop comparison remain pending. Planned comparison: normalize images to identical PNG/RGB dimensions, then compute exact pixel-diff and report changed-pixel ratio. No diff result is claimed here.
