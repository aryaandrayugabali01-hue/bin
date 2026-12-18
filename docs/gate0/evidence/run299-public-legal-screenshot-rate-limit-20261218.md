# Run 299 follow-up — public legal screenshot capture rate limit

- Timestamp: 2026-12-18T17:30:25+07:00 (Asia/Jakarta).
- Existing historical artifacts:
  - Privacy full-page baseline `privacy-fullpage-1440-chrome152.jpeg.base64`, added 2026-12-16 in commit `db4e3e58950c4a88aa8fb64465e4263e452920af`.
  - Terms viewport baseline `terms-desktop-1440x1000-chrome152.jpeg.base64` and `terms-desktop-1440.jpeg`, also added in the same 2026-12-16 commit.
- Existing current v89 artifacts:
  - Run 289 manifest `evidence/public/run289-live/desktop-screenshot-manifest.json` declares full-page 1440×900 CSS viewport, DPR1, Chrome 152, JPEG quality 80; expected Privacy 1440×2570 / 415,135 bytes and Terms 1440×2788 / 450,841 bytes.
  - Stored run289 image objects are only 17,905 bytes each, not the manifest-declared sizes; they are incomplete and are not valid pixel-diff inputs.
  - `2026-12-18-terms-v89-1440x900.jpg` is a full-page 1440×2788 screenshot; historical Terms baseline is viewport-only 1440×1000, so capture mode/height do not match.
- A new read-only Cloudflare Browser Rendering request was attempted to capture Privacy full-page 1440×900 and Terms viewport 1440×1000 with Chrome 152, DPR1, JPEG quality 80, cacheTTL 0 and 1500ms wait. The API returned HTTP 429, Ray ID `a6bd8b493c18cef1-SJC`, message `Rate limit exceeded`, and requested a wait of 48,029 seconds. No retry was made.
- Official endpoint reference: https://developers.cloudflare.com/browser-run/quick-actions/screenshot-endpoint/.
- Result: **G0-PUBLIC-LEGAL-VISUAL-COMPARE-050 remains PARTIAL / BLOCKED**. Existing screenshots do not provide a valid matching current/historical pair for both legal pages, and Browser Rendering currently rate-limits new captures. Public pages/source were not changed.
- Production boundary: no Worker deployment, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets changed.
