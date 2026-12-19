# BINER Gate 0 Run 332 — Public HTTP baseline

Capture date: 19 December 2026 (Asia/Jakarta), through Cloudflare Browser Rendering Quick Actions against production `https://biner.my.id`.
Requested viewport: 390 × 844, mobile, touch-enabled. The browser content action returned the HTTP status from the origin, final URL, response headers and returned HTML length.

| Public view | Requested URL | HTTP | Document title | Final URL | HTML length |
|---|---|---:|---|---|---:|
| Landing | `/` | 200 | Biner (BINER) | `https://biner.my.id/` | 580921 |
| Member login | `/?auth=login` | 200 | Biner (BINER) | `https://biner.my.id/?auth=login` | 574775 |
| Member registration | `/?auth=register` | 200 | Biner (BINER) | `https://biner.my.id/?auth=register` | 570802 |
| Privacy | `/privacy` | 200 | Kebijakan Privasi (BINER) | `https://biner.my.id/privacy` | 19368 |
| Terms | `/terms` | 200 | Syarat dan Ketentuan (BINER) | `https://biner.my.id/terms` | 19794 |

## Routing observation

- Direct `/login` returned HTTP 404 (Cloudflare Ray ID `a6c455394d85cf0c-KUL`).
- The canonical Member authentication view uses the root URL with query parameter `auth=login` or `auth=register`. Main source inspection confirms `src/ui.js` initializes the tab from `location.search`, and `src/index.js` serves the app shell for `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, and `/owner/login`. The direct `/login` response is consistent with the implemented route contract; do not advertise it as a path.
- Legal routes are explicitly mapped to `renderLegalPage('privacy'|'terms')` and both returned HTTP 200.

## Security headers observed

Landing and authentication pages:
- `Content-Security-Policy`: `default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; script-src 'self' 'unsafe-inline'; connect-src 'self'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`.
- `X-Content-Type-Options: nosniff`
- `X-Frame-Options: DENY`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=()`
- `Cache-Control: no-store`

Legal pages:
- `Cache-Control: no-store`
- CSP includes `script-src 'none'` and `frame-ancestors 'none'`.
- The same X-Content-Type-Options, X-Frame-Options, Referrer-Policy and Permissions-Policy headers were present.

## Evidence limits

- The live HTTP/DOM response is confirmed for all five canonical views; these statuses were returned by Cloudflare Browser Rendering and are not inferred from source.
- The mobile landing screenshot request returned an image payload, but this execution environment did not decode it into a reviewable image attachment. Visual screenshot acceptance remains PARTIAL, not PASS.
- Cloudflare Browser Rendering applied HTTP 429 rate limits during a multi-route capture. Successful captures were repeated individually after the retry interval.
- Main source at HEAD `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` was inspected only to verify canonical route mapping. It does not establish production Worker source parity.

PUBLIC_HTTP_BASELINE: PASS
PUBLIC_SCREENSHOT_VISUAL_REVIEW: PARTIAL

## Mobile screenshot review — Run 332

Cloudflare Browser Rendering screenshot actions completed at viewport 390 × 844 with full-page capture. The following rendered views were visually inspected after waiting for their primary DOM elements:

- Landing `/`: hero, navigation, market cards, feature sections, signup/login call-to-action and footer rendered. The market strip displayed `DATA MENUNGGU`; PAXG/BTC/ETH/USDT price fields showed placeholders, not live prices. Market-data health therefore remains a separate OPEN item.
- Member login `/?auth=login`: login form, email/WhatsApp field, password field, submit action, Google login action, register link, privacy/terms links and footer rendered.
- Member registration `/?auth=register`: registration form (email, password, full name, phone/WhatsApp), submit action, Google registration action, login link and footer rendered.
- Privacy `/privacy`: heading, policy sections, contact block and footer rendered as a long mobile page.
- Terms `/terms`: heading, terms sections, contact block and footer rendered as a long mobile page.

No broken-image placeholder or browser error page was visible in these captures. Screenshots were inspected in the Browser Rendering session; image binaries were not persisted as repository attachments by this run. Contrast ratios, keyboard navigation and screen-reader behavior were not measured.

PUBLIC_SCREENSHOT_VISUAL_REVIEW: PASS (5 canonical views captured and inspected)
PUBLIC_ACCESSIBILITY_AUDIT: NOT RUN
MARKET_TICKER_VISUAL_STATE: PARTIAL (waiting state, values not present)
