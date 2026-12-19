# Gate 0 Evidence — Legacy Money API Access from Member Sessions

**Task:** `G0-API-LEGACY-MONEY-ENDPOINT-ROLE-105`  
**Captured:** 2026-12-13 04:05 Asia/Jakarta  
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`.

## 1. Current-main direct Member access (confirmed)

- `routeApi()` derives the user from `requireUser(request, env, sessionName)` at line 1093. The default `biner_session` authenticates the Member; `user.id` is used in the financial queries/mutations.
- The following legacy endpoints are after the session guard but have no `requireRole(user,...)` restriction:
  - `GET /api/wallet`, `GET /api/transactions`
  - `POST /api/deposits`, `POST /api/withdrawals`, `POST /api/exchange`
  - `GET /api/trading/positions`, `POST /api/trading/open` (alias `/api/trade/open`)
  - `POST /api/dipay/invoices`, `GET /api/dipay/invoices/:id/status`
  - `POST /api/trading/positions/:id/close`
- The existing `tests/deposit-runtime.test.mjs` creates a synthetic `role:'user'` session and calls `POST /api/deposits`; it expects HTTP 201 and verifies bank binding, `deposit_requests`, idempotency and audit writes. This is direct evidence that a Member session can create a legacy IDR deposit request on current main.
- Withdrawal has additional verification/bank-account checks, but no role check; exchange and trading use the authenticated `user.id`, but no role check. Trade opening has a 30-per-60-second limiter, not a Koin-scope guard.
- `tests/role-isolation.test.mjs` tests Admin/Owner cookie separation; it does not block Member access to legacy money APIs.
- Owner enforcement is session-derived in these handlers (`user.id` in wallet, deposit, withdrawal, exchange, position and invoice status queries); no client-supplied `user_id` is used for these operations. The issue is role/scope exposure, not the session owner source.

## 2. Candidate non-cash API guard

PR #41, branch `fix/gate0-member-noncash-boundary`:

- Candidate `src/index.js` blob `580d2dc456610222ea60c92e15d5649f6c39896d` adds a Member-only guard after session resolution and before legacy route handlers.
- For role `user`, legacy wallet/transaction/position reads, deposits, withdrawals, QRIS invoice create/status, exchange, asset trade open/close return HTTP 410 `KOIN_NON_CASH_SCOPE`.
- The guard executes before legacy D1 queries/writes; Admin/Owner routes and the external Dipay callback dispatch remain separate.
- `tests/gate0-member-noncash-boundary.test.mjs` uses a synthetic Member session and a D1 stub that throws on any non-session read or write. It asserts 410, `KOIN_NON_CASH_SCOPE`, and `writes=0` for 11 legacy routes.
- Candidate also changes Member `refresh()` to identity/notifications only, so the Koin UI no longer loads legacy wallet/transactions/trading positions.
- Candidate route allowlist now excludes `account-settings`; the legacy Profile link safely aliases to Profile, and render/back-stack guard prevents legacy pages.

## 3. Candidate CI status

- PR #41 exact head after test expectation corrections: `1cb02692dbd1b5ded25c343b725fac75b53e1f26`.
- Earlier CI #599 / run `49024020909` failed 2 stale test assertions (old home fallback and account-settings allowlist expectation); 348/350 tests passed.
- Updated those assertions to the new safe Profile fallback and excluded account-settings route. New exact-head CI is **PENDING** at evidence capture.
- PR #41 remains unmerged; no production Worker/D1 change or deployment.

## 4. Decision

- Current-main Member legacy money API access: **FAIL / CONFIRMED**.
- Candidate Member-only 410 guard and zero-write regression: COMMITTED; CI PENDING.
- External consumers of the legacy APIs and Dipay callback provider registration remain BELUM DIKETAHUI.
- API non-cash scope acceptance remains PARTIAL / NO-GO until candidate CI passes and external consumers are mapped.

## 5. Candidate CI close-out

- PR #41 exact head `1cb02692dbd1b5ded25c343b725fac75b53e1f26`, CI #600 / run `49024349292`: SUCCESS.
- `npm run check`: PASS; `npm test`: 350/350 PASS, 0 failures, 0 skipped.
- Dynamic Member route test 337 passed; non-cash API guard tests passed.
- Deployment job: SKIPPED. PR #41 remains unmerged.
- Candidate Member API/UI boundary is validated in CI only; current main and production remain unchanged.
