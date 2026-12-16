# Run 261 — Admin Winrate UI, API binding and regression coverage audit

**Timestamp:** 2026-12-17T04:49:12+07:00 (Asia/Jakarta)  
**Task ID:** `G0-RUN261-FRONTEND-TEST-COVERAGE-AND-ADMIN-WINRATE-ARTBOARD-TRACE`  
**Current main:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`  
**UI source:** `src/ui.js`, blob `f11188470a6e39df566a3844792b4538eee3dbe4`.  
**Tests:** `tests/admin-winrate-slider.test.mjs`, blob `cdf17b98868e90aad432b8f2c1f396d3e33058d1`; `tests/koin-admin-ui.test.mjs`, blob `38fc0365e739dce4b263eb5a3bc1b78229adb928`.  
**Active package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## 1. Current Admin Winrate UI

- `adminView()`, `src/ui.js:4608`, loads `/api/admin/users`, `/api/admin/audit`, `/api/admin/koin/overview`, and `/api/admin/koin/policies`.
- Admin navigation has `dashboard`, `users`, `winrate`, and `audit-log`.
- The Winrate tab contains Global and Per User forms in one page, not two separate screen routes. Global and Per User histories are also embedded in that same tab.
- Global slider range is 0–100 with 0.01 step; Per User selector is limited to active verified Members. The UI auto-saves on slider release.
- The form submits a hardcoded hidden reason string; Admin cannot enter a meaningful per-change reason.
- The UI has no Global Pause/Resume control, despite a backend pause endpoint.
- The UI has no PROBABILITY/BATCH_QUOTA mode selector, no schedule/effective-time control, no expiry control, and no Per User disable/expire control.
- Global history shows created time, winrate, version, enabled status and reason, but not actor/effective_at. Per User history shows member, winrate, version, enabled status and created time, but not actor/reason/effective_at/expiry.
- The separate Audit tab uses generic `/api/admin/audit` logs. It is not a dedicated Koin policy audit view with scope, version, actor, reason, effective time, previous/new policy and status.
- Dashboard displays `policyAuditCount`, but not the detailed Koin policy audit trail.

## 2. Unapproved default and payout text

- When no active Global policy exists, `adminView()` sets `globalValue='50.00'` and labels it `default awal 50.00%`.
- Dashboard copy states `Default Winrate Global adalah 50.00%`.
- Current main migration `0029_seed_global_winrate_50.sql` seeds 50% but is not applied in production (only 28 migrations through 0028). The active ZIP does not specify an initial 50% value; this remains **BELUM DIKETAHUI** and must not be treated as approved default.
- Admin Winrate panel displays total multiplier 1.85x–1.95x. Active ZIP requires profit factor 0.89–0.95 and total return 1.89x–1.95x.

## 3. Test coverage and active-package conflicts

### `tests/admin-winrate-slider.test.mjs`

- Test at line 13 verifies Global 0–100 slider and auto-save on release.
- Test at line 25 verifies a separate Per User slider and active/verified Member selector.
- Test at line 37 explicitly requires migration `0029_seed_global_winrate_50.sql` to seed 50.00% and audit.
- Test at line 47 verifies payout multiplier is not Admin-configurable.
- The 50% seed assertion is not supported by the active ZIP and conflicts with the active package's unresolved initial value.

### `tests/koin-admin-ui.test.mjs`

- Test at line 16 verifies Admin writes only Global and Per User winrate percentages.
- Test at line 41 asserts `minimumTotalMultiplier: 1.85` and `maximumTotalMultiplier: 1.95`, which conflicts with active ZIP minimum 1.89.
- No Admin UI test was found for Global Pause/Resume, BATCH_QUOTA, batch isolation/order/remainder, effective_at scheduling, Per User expiry/disable, actor/reason/effective-time audit display, or a dedicated Koin policy audit screen.

## 4. Mapping to the three Admin artboards

| Active artboard | Current implementation | Status |
|---|---|---|
| 24 Admin Winrate Global | Global slider and history embedded in Winrate tab | PARTIAL: 50% fallback unapproved; no pause control, schedule or editable reason |
| 25 Admin Winrate Per User | Verified Member selector, slider and history embedded in same tab | PARTIAL: no disable/expiry controls; audit fields incomplete |
| 26 Admin Winrate Audit Log | Generic Admin audit table; Koin policy audit count only | NOT ACCEPTED: no dedicated policy audit detail view |

## 5. Gate 0 decision

**ADMIN WINRATE UI: PARTIAL / NO-GO.** Basic Global/Per User sliders and backend endpoints exist, but three required artboards are not separately complete; pause/mode/schedule/expiry/audit controls are missing; 50% default and 1.85x payout tests conflict with the active ZIP; BATCH_QUOTA is unsupported by source and production triggers.

No source file was modified. No Admin policy, pause, Koin, user, Worker, D1, balance, ledger, round, settlement or secret was changed.

**Next exact task:** `G0-RUN262-API-ROLE-AND-EXTERNAL-CONSUMER-INVENTORY-COMPLETION`. Complete route/method/auth/role/request-response/error/rate-limit/CORS/external-consumer mapping for all Worker APIs, including Admin/Owner, auth, legacy endpoints and Koin routes. Keep Gate 0 NO-GO.
