# Public baseline captures

Production Worker: `https://biner.my.id`  
Capture source: Cloudflare Browser Rendering API.  
Capture date: 11 December 2026 (Asia/Jakarta).

| File | Route | Viewport | Capture settings | Size | Git blob SHA |
|---|---|---:|---|---:|---|
| `home-390.jpeg` | `/` | 390 × 844 CSS px | Mobile, touch, full page, JPEG quality 60 | 88,612 bytes | `9fe28addc6b615b345f66fbd78b85b8334cfbb10` |

This is a real production capture, not an image generated from source markup. Keep it unchanged as the visual reference. Future visual changes should capture the same route and viewport so they can be compared against this baseline.

Capture coverage still pending: 360/430 CSS px, desktop, and the `/privacy` and `/terms` pages. Runtime smoke tests for those route responses are included in `tests/gate0-baseline-dependency.test.mjs`.
