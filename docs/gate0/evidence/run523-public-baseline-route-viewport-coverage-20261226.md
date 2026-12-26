
# Run 523 — Public baseline route and viewport coverage

Timestamp: 2026-12-26T13:39:47+07:00 (Asia/Jakarta)
Task: G0-523-PUBLIC-BASELINE-ROUTE-VIEWPORT-COVERAGE-001
Repository: aryaandrayugabali01-hue/bin
Branch: audit/gate0-v11
Pre-run audit HEAD: ba472d46e32ba265b0a865cb89bdef81dcd1f82b
Main: 242fe22363af465aa926dbb27acfd1e89f68d711
Authority ZIP: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
ZIP integrity: PASS

## Work completed

1. Reopened the exact authority ZIP and reverified SHA-256 and archive integrity.
2. Rechecked current GitHub main and audit branch identity.
3. Rechecked the deployed Worker architecture through Cloudflare control plane.
4. Captured and persisted /terms and /admin/login screenshots at 360×844, 390×844, 430×932 and 1440×900, DPR 1. All eight PNGs have exact requested dimensions.
5. Rechecked production D1 with read-only queries. Latest applied migration is 0028. Owner 0; owner_guard 0; Admin 1; Member 11; assignment table absent; auth_epoch absent on users/sessions; Global policy rows 0; Koin accounts 0; Koin ledger 0. Live stake trigger maximum is 100,000.00 Koin; batch write-retirement triggers are absent. Every query reports rowsWritten=0.
6. Rechecked PR #170: exact candidate head fc1fbe9a7cf9e47363e4160ae809b07e2fced973; Draft/open/unmerged; zero formal reviews and zero requested reviewers. CI #3471 passed 484 tests (0 failed, 1 intentionally skipped); restored-D1 #518 passed 485 tests (0 failed, 0 skipped). Deployment job skipped.

## Screenshot artifacts

| Artifact | Viewport | Bytes | SHA-256 |
|---|---:|---:|---|
| docs/gate0/screenshots/run523-public-terms-390x844.png | 390×844 | 212,124 | 95dd1d82429fe07423800335511f7a84b9a7e4e00c7269dd5af9ca11f7d9609d |
| docs/gate0/screenshots/run523-public-admin-login-390x844.png | 390×844 | 153,037 | 20ded64532e99135870bace9842aa6045f8c350bea54a32021b261c4188b7943 |
| docs/gate0/screenshots/run523-public-terms-360x844.png | 360×844 | 197,326 | 578ee5390382d2a4b2cff7424c8483887abd18f605c8df8f8da4367d973175b2 |
| docs/gate0/screenshots/run523-public-admin-login-360x844.png | 360×844 | 147,013 | 4474811e8fb960f85f18f211705cade41afaebb86183d62f9a1eafc5ec9e27e7 |
| docs/gate0/screenshots/run523-public-terms-430x932.png | 430×932 | 246,049 | 683e381f7d288aa4fe24da342b868027bf6bdc9c4b3688b1b03332f4dc8b2059 |
| docs/gate0/screenshots/run523-public-admin-login-430x932.png | 430×932 | 163,390 | ae7afa418c8a0a309a998381e82a5654d187dcbade0f4bb3598a69355ddb07e2 |
| docs/gate0/screenshots/run523-public-terms-1440x900.png | 1440×900 | 494,401 | f53886a0e36d555cc39ebb97cbdc75dde7d5250c147721b85b442845f3676cbe |
| docs/gate0/screenshots/run523-public-admin-login-1440x900.png | 1440×900 | 233,977 | 73df972784bf70074cb5cf4c4f661d8c3786571f388cf3cd9793f74e59097cce |

## HTTP status and visual comparison

The screenshot endpoint returned image payloads for all eight captures but does not expose the origin HTTP status. The latest prior successful Browser Rendering route matrix (Run 478, 2026-12-24) recorded both /terms and /admin/login as HTTP 200. A fresh Browser Rendering /content probe was rate-limited with HTTP 429/API error 2001; current origin status is therefore BELUM DIKETAHUI from the fresh probe. Direct web retrieval returned an internal access error, not an origin HTTP status.

The current /terms 1440×900 PNG hash exactly matches the underlying Run465 reference PNG hash, establishing byte-identical pixels. The current /admin/login 1440×900 image hash differs from the Run465 reference; SSIM and pixel-difference calculation remain pending. The new 360/390/430 route captures have no same-route baseline at those exact viewports, so comparison is pending.

## Production safety

- Public/auth source files: unchanged.
- Worker production: unchanged; no deployment.
- D1 production: SELECT-only; rowsWritten=0; no migration or write.
- Users, balances, Koin accounts, ledger, rounds and settlements: unchanged.
- Secrets, bindings, domain and traffic: unchanged.

## Gate 0 decision

NO-GO. Screenshot capture for the two target routes is complete across the requested viewports. Full public route coverage, current route-status verification, remaining visual comparisons, Owner/account isolation production parity, Market Reference acceptance, independent security review, rollback and live acceptance remain incomplete.

Next exact task: G0-524-PUBLIC-BASELINE-PIXEL-COMPARISON-AND-ROUTE-STATUS-001 — compute same-viewport pixel/SSIM for /admin/login 1440×900 and other available reference pairs, verify current HTTP status via Browser Rendering content after rate-limit reset, and continue remaining public route coverage.

## Run 523 follow-up — fresh HTTP and visual review

Timestamp: 2026-12-26T13:43:01+07:00 (Asia/Jakarta)

The fresh Browser Rendering content probes succeeded after the earlier rate limit cleared:

| Route | HTTP | Title | Content type | HTML bytes | CF-Ray |
|---|---:|---|---|---:|---|
| /terms | 200 | Syarat dan Ketentuan | text/html; charset=utf-8 | 19,794 | a6fe1afb1a4069ba-DFW |
| /admin/login | 200 | Admin Login | text/html; charset=utf-8 | 571,932 | a6fe1b38bc276e3b-OMA |

The 390×844 screenshot captures were visually inspected: /terms shows the Terms page and /admin/login shows the Admin login form. The Admin login 1440×900 current capture was visually compared with the Run465 reference: the page structure and controls match; visible color/antialiasing differences remain unquantified. The Terms 1440×900 PNG is byte-identical to its Run465 reference. Numeric SSIM remains pending.
