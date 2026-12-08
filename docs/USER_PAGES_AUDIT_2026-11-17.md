# Biner User Pages Audit and Deposit Recovery

Date: 17 November 2026 (WIB)
Repository: aryaandrayugabali01-hue/biner
Branch: main
Worker: biner
Reference: recovered ShariaEarn++ User pages and existing Biner source.

## Executive result

The Deposit page error and form-state loss were traced to two frontend lifecycle defects. The backend already validates IDR deposits, verifies actual JPG/PNG/WEBP signatures, binds the first bank account, records a pending request, and writes idempotency/audit records in a D1 batch. The fixes preserve that business flow and the existing infrastructure.

## Findings and fixes

| Area | Finding | Change |
|---|---|---|
| Deposit preset buttons | The click handler queried #txpanel, but txPanel() did not render that element. The helper then called querySelector() on null, matching the screenshot error. | Resolve the amount input from the clicked button's owning #deposit-form using closest() and querySelector(). |
| Deposit form and upload | A 30-second background refresh called render(), replacing #app and destroying the live form DOM, including unsaved inputs and selected File. | Background refresh defers rendering only while Deposit or Withdrawal contains unsaved input/file state. Other User screens continue refreshing normally. |
| Deposit upload errors | Image decoding failure did not produce a clear validation message. | Catch createImageBitmap() failure and keep the form intact. Validation/API failure does not reset it. |
| Deposit success | The User remained on the Deposit form after a successful request. | Refresh the User snapshot and navigate to transaction history filtered to Deposit after a successful server response. |
| Deposit idempotency | The browser's generic signature could store submitted account fields in session storage, and the server request fingerprint omitted those fields. | Store only a SHA-256 payload fingerprint and idempotency key in session storage. Include bank, account number, account name, and proof hash in the server-side request hash. |
| Deposit verification | First-deposit binding and Admin verification are separate states. | Deposit indicates pending Admin review; Profile shows a bound account as TERKAIT while its verification state remains separately visible. |
| Withdrawal amount | The form lacked client-side whole-Rupiah range limits. | Input uses integer Rupiah with minimum 1 and maximum current available IDR balance; server checks remain authoritative. |
| User snapshot | Periodic refresh updated wallet/history but did not refresh the signed-in User record. Admin approval could therefore remain stale in the browser. | Include /api/auth/me in User refresh and update state.user without replacing a form containing unsaved data. |

## User page coverage

| User page/function | Existing source path | Audit result |
|---|---|---|
| Home and market list | /api/market, /api/wallet | Existing market/wallet requests retained; no sample prices introduced. |
| Deposit IDR | /api/deposits | Preset selector, file preparation, IDR minimum, first account binding, proof validation, pending status, idempotency and audit path checked. |
| Withdrawal IDR | /api/withdrawals | Requires Admin-verified bound account; whole-Rupiah amount and available-balance limit shown; server hold/ledger path retained. |
| Exchange | /api/market?rates=exchange, /api/exchange | Existing live-rate preview and server-side pricing path retained. TEST remains unsupported for exchange without a reference rate. |
| Transactions | /api/transactions | Existing Deposit, Withdrawal, Exchange, Trade pending/settled and ledger history mapping retained. |
| Trade | /api/market?symbol=..., /api/trading/open, /api/trading/positions | Previous Trade recovery retained: market loader guard, default Long, Admin manual settlement. |
| Profile and wallet | /api/wallet, /api/auth/me | Account binding and verification are represented as separate states; copy/reveal and account navigation retained. |
| Notifications | /api/notifications | Existing unread count, read-one and read-all behavior retained. |
| Authentication/navigation | /api/auth/me, /api/auth/login, /api/auth/register, /api/auth/logout | Existing User session flow and four primary bottom-navigation destinations retained. |

## Deposit business rules retained

- Deposit is IDR only, minimum Rp2.000.000, whole Rupiah.
- Accepted proof inputs are browser-supported images (JPG, PNG, WEBP, GIF, BMP, AVIF, HEIC/HEIF, TIFF, SVG and other decodable image types); browser converts images to JPEG. Source files are limited to 20 MiB and normalized output to 1,350,000 bytes to respect D1 row constraints.
- The first Deposit binds bank, account number and account name. The account remains unverified until Admin approves the first Deposit.
- Successful Deposit creates a PENDING request; it does not immediately credit IDR.
- Withdrawal remains blocked until the bound account is verified by Admin.
- Deposit success/failure remains tied to the backend response.

## Database and integration

No schema migration was required. Existing migration 0006 controls first-deposit verification and immutable audit logs. No Worker, repository, database, exchange execution, or external payout integration was added. SANDBOX_TRADING and realExecution:false remain unchanged.

## Verification performed

- npm run check: passed; JavaScript syntax validated and compressed source snapshots regenerated.
- npm test: 128 tests passed, 0 failed.
- Added UI regression tests for Deposit preset targeting, background refresh preservation, secure idempotency fingerprint, submission lock, account verification display, and existing User destinations.
- Added runtime tests for first-deposit binding and batch writes, same-key replay without a second batch, changed bank details rejected under the same key, and below-minimum/invalid image rejection.
- Existing tests cover User auth, wallet resilience, transaction history, notifications, market providers, Trade, and role separation.

## Verification limits

Automated tests exercise the source and mocked D1 behavior. A signed-in Android browser test against the actual User account, real image upload, and Admin approval cycle was not performed in this audit. That production-session behavior remains to be confirmed with an authenticated User session after deployment.


## Addendum upload evidence normalization (17 Nov 2026)

User and Admin proof inputs accept browser-supported image types via image/* and common extensions including HEIC, HEIF, TIFF, AVIF, GIF, BMP and SVG. The browser converts decoded source images into JPEG and compresses them before submission. Source input is limited to 20 MiB; normalized binary is capped at 1,350,000 bytes and the data URL at 1,850,000 characters.

The normalized cap is intentionally below 2 MB because current evidence is stored in a Cloudflare D1 string column. Cloudflare D1 currently limits each string/BLOB and each table row to 2,000,000 bytes. Base64 adds approximately one third to binary size, and the row also contains IDs and metadata. A full 2 MiB image encoded as base64 would exceed the D1 storage contract. No R2 binding exists in the current wrangler configuration, so this change keeps the current D1 architecture and reserves space for row metadata.

A future approved R2 binding could store normalized images at a full 2 MB while D1 stores only object metadata. That storage migration is outside this change.
