# Non-cash Member boundary candidate review — PR #41

**Task:** G0-NONCASH-BOUNDARY-052 (in progress)  
**Captured:** 2026-12-12T16:31:21.111+07:00 Asia/Jakarta  
**Active package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Candidate PR:** [#41 — enforce non-cash Koin Member boundary](https://github.com/aryaandrayugabali01-hue/bin/pull/41)  
**PR state:** OPEN, not draft, unmerged; base `main`; head `f82516c6fade3c0f99d3bb12514dc0b16cdfc537`.  
**Candidate source blobs:** `src/ui.js` `a2ad226fd514b42efe81b7a9e8e9281331c23b87`; `src/index.js` `580d2dc456610222ea60c92e15d5649f6c39896d`.

## What PR #41 changes

- Member-only API guard returns HTTP 410 `KOIN_NON_CASH_SCOPE` for:
  - GET `/api/wallet`, `/api/transactions`, `/api/trading/positions`, and Dipay invoice status.
  - POST `/api/dipay/invoices`, `/api/deposits`, `/api/withdrawals`, `/api/exchange`, `/api/trading/open`, legacy alias `/api/trade/open`, and position close.
- Koin Member refresh is reduced to `/api/notifications` and `/api/auth/me`; it no longer requests wallet, transaction, position or legacy market feeds.
- Candidate UI defines an explicit Member route allowlist and enforces it in navigation and render. For the Member context, `sim-wallet` resolves to `memberKoinBagView()`; the legacy `simWalletView()` containing Rp/IDR and `DATA CONTOH` remains in source but is shadowed by the Member-specific view in this candidate.
- Synthetic test `gate0-member-noncash-boundary.test.mjs` covers the blocked route variants, zero D1 writes for rejected routes, Member route allowlist and refresh-call isolation.

## Remaining boundary gap

The guard condition is specifically `user.role === 'user'`. It does **not** block or retire the legacy Admin/Owner money and asset routes. Current-main source still contains:
- Admin deposit listing and approval/rejection paths under `/api/admin/deposits` (around lines 1792–1871), including wallet credit and ledger writes on approval.
- Admin withdrawal listing, proof handling and approval/rejection paths under `/api/admin/withdrawals` (around lines 1803–1914), including wallet/ledger mutations.
- Legacy Admin wallet adjustment and USDT trade settlement routes, plus Owner wallet/proof/system control paths.
- These routes remain outside PR #41's Member-only guard. Whether any are required by a separate existing consumer is not established; external no-Origin/private consumers remain BELUM DIKETAHUI.

The active package forbids active deposit/withdrawal/payment/QRIS/invoice/checkout/top-up behavior in the BINER Koin scope. The legacy Admin/Owner route surface therefore needs an explicit dependency/ownership inventory before deciding the smallest safe retirement boundary. Do not silently break unrelated callers.

## CI and release status

- GitHub Actions Biner CI #566 (run `48953126348`) on candidate head `f82516c6fade3c0f99d3bb12514dc0b16cdfc537`: SUCCESS; `npm run check` PASS; `npm test` PASS 348/348; zero failures/skips.
- PR #41 remains unmerged and undeployed.
- Seven-day telemetry evidence previously recorded only same-site Origin for observed legacy endpoints; server-to-server/no-Origin and private/non-GitHub consumers remain unknown.

## Decision

PR #41 is a useful, CI-passing Member-only boundary candidate, not proof that the entire application has retired legacy money/asset behavior. Main remains unchanged and still exposes Member legacy endpoints until merge/deploy. Admin/Owner legacy financial routes and external callers are unresolved. Gate 0 remains NO-GO.
