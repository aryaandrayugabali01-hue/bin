# Public baseline captures

Production Worker: `https://biner.my.id`  
Capture source: Cloudflare Browser Rendering API.  
Capture date: 11 December 2026 (Asia/Jakarta).

| File | Route | Viewport | Capture settings | Size | Git blob SHA |
|---|---|---:|---|---:|---|
| `home-360.jpeg` | `/` | 360 × 800 CSS px | Mobile, touch, full page, JPEG quality 60 | 85,356 bytes | `18d714a9b9f6a89b1eafdf679a6c01e615e3e30a` |
| `home-390.jpeg` | `/` | 390 × 844 CSS px | Mobile, touch, full page, JPEG quality 60 | 88,612 bytes | `9fe28addc6b615b345f66fbd78b85b8334cfbb10` |
| `home-430.jpeg` | `/` | 430 × 932 CSS px | Mobile, touch, full page, JPEG quality 60 | 94,860 bytes | `c7a431322a6fabc543308cc5a0c59dbebed5e006` |
| `home-desktop-1440.jpeg` | `/` | 1440 × 1000 CSS px | Desktop, full page, JPEG quality 60 | 172,536 bytes | `3b5d59af26b830a1c8eb4c78ce751cc8d44e14dc` |
| `privacy-390.jpeg` | `/privacy` | 390 × 844 CSS px | Mobile, touch, full page, JPEG quality 60 | 250,221 bytes | `0f8ffa682499a255e2f5a9cc19bea382c1955dfa` |
| `terms-390.jpeg` | `/terms` | 390 × 844 CSS px | Mobile, touch, full page, JPEG quality 60 | 268,819 bytes | `f7f2982e83ec82e5f8cfc91e871419a986aa3c75` |

This is a real production capture, not an image generated from source markup. Keep it unchanged as the visual reference. Future visual changes should capture the same route and viewport so they can be compared against this baseline.

Capture coverage still pending: legal pages at desktop width; authenticated Member/Admin pages require an authorized test session and are not represented here. Runtime smoke tests for public route responses are included in `tests/gate0-baseline-dependency.test.mjs`.
