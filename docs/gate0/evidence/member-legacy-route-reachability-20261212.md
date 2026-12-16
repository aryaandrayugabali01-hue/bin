# Member Legacy Route and Non-Cash API Boundary — Gate 0

**Task:** G0-UI-LEGACY-ROUTE-048  
**Inspected:** 2026-12-12T15:28:47+07:00 (Asia/Jakarta)  
**Authoritative ZIP SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Source blobs:** src/index.js 3404333204784e93bfa5aaba4bcc00dd12041dae; src/ui.js 69928dc7dc539207d15e0422b90d11c15574256d0.  
**Mode:** source inspection + existing synthetic test review; no production request or mutation executed.

## 1. Member UI route reachability

- The Member drawer at `src/ui.js:3501` exposes only the nine Koin destinations: home, results, arena, contracts, profit, sim-wallet, profile, messages and help.
- The Koin-specific view map at `src/ui.js:4792` overrides the nine corresponding Member pages. The base view map still contains legacy `transactions`, `deposit`, `exchange`, `withdraw`, `trade` and `legacy-trade` renderers.
- `memberNavigate()` at `src/ui.js:4631-4641` accepted arbitrary requested page names on main. `memberBack()` at `4642-4649` retained legacy fallbacks for transactions/deposit/withdraw/exchange/legacy-trade.
- The current Koin drawer and the nine Koin view functions do not expose those legacy pages as normal menu destinations. The code has no explicit Member route allowlist. Browser/deep-link reachability through every retained control was not exercised; this remains a route-isolation risk, not a proven ordinary-menu path.

## 2. Direct API exposure — confirmed

The generic API dispatcher selects `biner_session` and calls `requireUser()` at `src/index.js:1090-1093`. On main, the following handlers have no Koin non-cash feature gate after that Member-session check:

| Method | Endpoint | Current behavior / risk |
|---|---|---|
| GET | `/api/wallet` | Returns legacy IDR/asset wallet balances. |
| GET | `/api/transactions` | Returns legacy deposit, withdrawal, exchange, ledger and position history. |
| GET | `/api/trading/positions` | Returns legacy asset positions. |
| GET | `/api/dipay/invoices/{id}/status` | Reads a Member-owned QRIS invoice status. |
| POST | `/api/dipay/invoices` | Attempts to create a QRIS invoice, subject to provider configuration. |
| POST | `/api/deposits` | Accepts IDR deposit proof and creates a pending deposit request. |
| POST | `/api/withdrawals` | Creates an IDR withdrawal and locks IDR wallet units. |
| POST | `/api/exchange` | Converts IDR and legacy assets and writes exchange/ledger records. |
| POST | `/api/trading/open` / alias `/api/trade/open` | Opens a USDT-margin leveraged asset position. |
| POST | `/api/trading/positions/{id}/close` | Closes a legacy asset position. |

Source locations: `src/index.js:1090-1100`, `1132-1187`, `1288-1397`, and `1413 onward`. The endpoint data queries/writes use the authenticated `user.id`, so the observed issue is not cross-account IDOR; it is that a Member session can still invoke legacy economic-asset operations outside the locked Koin scope.

## 3. Existing synthetic test evidence

- `tests/deposit-runtime.test.mjs:55-68` constructs a synthetic `role:'user'` with `biner_session`, calls `POST /api/deposits`, and expects HTTP 201 with a pending IDR deposit.
- `tests/trade-rate-limit-runtime.test.mjs:59-76` constructs a Member session and sends `POST /api/trading/open`; requests pass session authorization and reach payload/rate-limit handling (HTTP 400 for invalid payload, then 429 at the configured limit).
- `tests/dashboard-exchange-notifications.test.mjs:37 onward` confirms the legacy exchange form submits to `/api/exchange`.
- These are source-controlled synthetic tests, not production calls. They establish the legacy Member routes are deliberately functional on current main.

## 4. Candidate Gate 0 fix

A non-production branch was created from current main:

- Branch: `fix/gate0-member-noncash-boundary`
- PR: [#41 — Gate 0: enforce non-cash Koin Member boundary](https://github.com/aryaandrayugabali01-hue/bin/pull/41)
- Head: `3bcad8380930909b4deb902368aea4a74994505c`
- Changed files: `src/index.js`, `src/ui.js`, `tests/gate0-member-noncash-boundary.test.mjs` only.

Candidate changes:
1. Member sessions receive HTTP 410 `KOIN_NON_CASH_SCOPE` for the listed legacy wallet/transaction/position, deposit/withdrawal, QRIS invoice, exchange and asset-trade endpoints.
2. Koin Member refresh loads identity and notifications only; it does not fetch wallet, IDR transaction, asset-position or market feeds.
3. Member navigation/back-stack/render use an explicit Koin route allowlist.
4. Four synthetic tests cover 11 endpoint variants, zero D1 writes, route allowlist and refresh dependencies.

PR #41 is draft and unmerged. GitHub Actions Biner CI run #556 was **in progress** at the time of this evidence capture. No passing result is claimed yet.

## 5. External consumer and release boundary

- Repository-internal Member calls are mapped. External consumers outside the repository remain **BELUM DIKETAHUI**.
- The candidate guard applies only to Member role after the Member session is resolved. Admin/Owner control routes and the external Dipay callback path are unchanged.
- Keep PR #41 draft/unmerged until CI passes and external-consumer impact is resolved. Do not deploy or mutate production during Gate 0.

**Decision:** direct Member API exposure is a confirmed critical mismatch with the non-cash Koin scope. The candidate fix is ready for CI validation, not production. Overall Gate 0 remains **NO-GO**.

**Production impact:** none. No public/auth page, main source, Worker, D1, balance, ledger, round, settlement, user, session, secret or deployment changed.


## Validation addendum — 2026-12-12T15:37:05+07:00

- The first candidate implementation run exposed a duplicate declaration and an overly broad source replacement; the auth/public renderers were restored and the UI diff narrowed to Member-only functions.
- The next run exposed one disclosure-string assertion mismatch; the notice now explicitly repeats each non-cash prohibition.
- Final candidate head `f82516c6fade3c0f99d3bb12514dc0b16cdfc537` passed Biner CI #566: `npm run check` PASS; `npm test` PASS 348/348, 0 failed, 0 skipped.
- PR #41 remains open/unmerged. External consumers remain BELUM DIKETAHUI. No production changes.
