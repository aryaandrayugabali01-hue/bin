# Run 168 — Browser Run route status and screenshot evidence

- Captured: 2026-12-14T01:43:15.387Z UTC / 2026-12-14T08:43:15.387+07:00 Asia/Jakarta.
- Browser runtime: Chrome/159.0.8154.59 (verified in a separate same-account Browser Run session); screenshot-session User-Agent override: Chrome/152.0.7977.64; DPR 1; JPEG quality 60.
- Worker: `biner`, active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic.

| Route | HTTP status | Final URL | Title | Viewport | Page errors | Screenshot SHA-256 |
|---|---:|---|---|---|---|---|
| `/` | 200 | `https://biner.my.id/` | Biner | BINER | 390×844 | 0 | not captured |
| `/` | 200 | `https://biner.my.id/` | Biner | BINER | 1440×1000 | 0 | not captured |
| `/terms-of-service` | 200 | `https://biner.my.id/terms-of-service` | Syarat dan Ketentuan | BINER | 390×844 | 0 | `7285668886c9fec19a216e23abe2296e06e72763db646d2e5b496a15a63d051f` |
| `/privacy-policy` | 200 | `https://biner.my.id/privacy-policy` | Kebijakan Privasi | BINER | 390×844 | 0 | `2fa7f4b0083ca46fec625b45b01991a5494930b30e00a315fdae8bcb3eef42fe` |
| `/?auth=register` | 200 | `https://biner.my.id/?auth=register` | Biner | BINER | 390×844 | 0 | `d44eb1b8b374188a2e298453b9e651b8d320c3e9407943a1bcf4888344babc34` |
| `/admin/login` | 200 | `https://biner.my.id/admin/login` | Admin Login | Biner | 390×844 | 0 | `8df8fd3c3314ba3549d792234670f11c6137d61ef8b836b7014448e32a6c5735` |
| `/owner/login` | 200 | `https://biner.my.id/owner/login` | Owner Login | Biner | 390×844 | 0 | `d1bd91e8b8e6ea01560e0627269c3a1d5f6a1ab39b64e94b3eb00d9e9f3eec6d` |

## Screenshot artifacts

- `docs/gate0/evidence/public/run168-script-terms-mobile-20261214.jpeg` — 43394 bytes, SHA-256 `7285668886c9fec19a216e23abe2296e06e72763db646d2e5b496a15a63d051f`.
- `docs/gate0/evidence/public/run168-script-privacy-mobile-20261214.jpeg` — 45080 bytes, SHA-256 `2fa7f4b0083ca46fec625b45b01991a5494930b30e00a315fdae8bcb3eef42fe`.
- `docs/gate0/evidence/public/run168-script-register-mobile-20261214.jpeg` — 28147 bytes, SHA-256 `d44eb1b8b374188a2e298453b9e651b8d320c3e9407943a1bcf4888344babc34`.
- `docs/gate0/evidence/public/run168-script-admin-login-mobile-20261214.jpeg` — 22257 bytes, SHA-256 `8df8fd3c3314ba3549d792234670f11c6137d61ef8b836b7014448e32a6c5735`.
- `docs/gate0/evidence/public/run168-script-owner-login-mobile-20261214.jpeg` — 22105 bytes, SHA-256 `d1bd91e8b8e6ea01560e0627269c3a1d5f6a1ab39b64e94b3eb00d9e9f3eec6d`.

## Notes

- HTTP status is the Puppeteer `HTTPResponse.status()` from each navigation, not inferred from screenshot success.
- Only the five legal/auth pages have new screenshots in this script; root mobile/desktop statuses are captured and reuse the earlier Run 168 landing screenshots.
- Page errors are reported per route; zero page errors does not establish all application interactions work.
- No public/auth source, Worker, D1, account, session, secret, balance, ledger, round, settlement or user data was changed.
