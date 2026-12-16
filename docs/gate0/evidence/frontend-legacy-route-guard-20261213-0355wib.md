# Gate 0 Evidence — Legacy Cash Route Reachability from Koin Member

**Task:** `G0-FRONTEND-LEGACY-ROUTE-REACHABILITY-104`  
**Captured:** 2026-12-13 03:55 Asia/Jakarta  
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0`.

## 1. Reproduced source-level reachability

- Current-main `memberNavigate(page)` at line 4631 accepts arbitrary page names for a Member user; only `trade` is remapped to Arena. There is no Member route allowlist.
- Current-main `memberBack()` at line 4642 contains legacy fallbacks for `transactions`, `deposit`, `withdraw`, `exchange` and `legacy-trade`.
- Current-main `memberKoinProfileView()` at lines 4756–4770 contains a `data-page="account-settings"` control.
- Current-main `render()` at line 4792 includes legacy `depositView`, `withdrawView`, `exchangeView`, `tradeView`, `legacyTradeView`, and `accountSettingsView` in the shared view map. The Member override replaces only the nine Koin views; there is no state-page allowlist guard.
- Legacy `accountSettingsView()` at lines 4420–4454 renders legacy wallet/account sections, IDR/Rp balances, and Deposit/Withdraw/Trading navigation controls.
- The visible Koin drawer itself has only the nine final destinations and hides legacy money routes, but this is insufficient because the profile account-settings control and arbitrary page navigation can still reach the legacy view.

## 2. Candidate-only correction

PR #41, branch `fix/gate0-member-noncash-boundary`:

- Commit `d31f12e299d0a9cd5abcabd549c95451ba59bf29`: removed `account-settings` from `KOIN_MEMBER_ALLOWED_ROUTES`; maps legacy `account-settings` to safe `profile`; blocks all other non-allowlisted Member route requests; sanitizes back-stack targets; and adds a render-time route guard that sends invalid/legacy Member pages to Profile.
- Commit `64038bfcc98ba503192030fd488dae87c73352d6`: added a dynamic synthetic-state regression test. It executes extracted navigation functions and verifies `deposit`, `withdraw`, `exchange`, `transactions`, `legacy-trade`, `mou`, `admin`, and `owner` cannot navigate from Member; `trade` aliases to Arena; `account-settings` aliases to Profile; stale back-stack entries are sanitized; and render guard exists.
- Candidate PR #41 current head `64038bfcc98ba503192030fd488dae87c73352d6`, CI #599 is IN_PROGRESS at capture. No pass claimed yet.
- The legacy account-settings subpage is temporarily not exposed to Koin Member until a Koin-safe profile/security subpage is implemented in its approved phase.

## 3. Remaining backend scope risk

- This candidate changes only client-side Member navigation. It does not disable legacy server APIs for deposits, withdrawals, exchange or asset trading. Those endpoints remain in the current Worker inventory and require separate route/role/consumer review; no production API behavior is changed here.
- No public/auth pages were modified. No production Worker/D1 changes, data mutations or deployment.

## 4. Decision

- Current-main Koin UI route isolation: **FAIL / CONFIRMED GAP**.
- Candidate route guard: COMMITTED; CI PENDING.
- Legacy backend money API exposure: separate unresolved API scope/security risk.
- Gate 0 remains **NO-GO**.
