# Legacy Feature Retirement

**Decision date:** 2026-12-13  
**Product target:** BINER Member v1.1  
**Status:** Runtime decommission implemented on review branch; production status is pending CI, merge, and Worker deployment verification.

## Purpose

BINER's active product direction is a closed-loop Koin game. The old wallet, IDR deposit/withdrawal, exchange, Dipay QRIS, Long/Short trading, settlement, and investment-MOU features are not part of the active Member v1.1 runtime.

The retirement guard is controlled by the existing Worker variable:

`BINER_LEGACY_FEATURES=disabled`

When the variable is set to `disabled`, retired endpoints return HTTP `410` with error code `LEGACY_FEATURE_DISABLED` before accessing D1.

## Retired API groups

- Legacy wallet and transaction reads: `GET /api/wallet`, `GET /api/transactions`.
- Deposits, withdrawals, exchange, and Dipay: `POST /api/deposits`, `POST /api/withdrawals`, `POST /api/exchange`, Dipay invoice create/status and callback.
- Legacy trading: position list/open/close and Admin settlement endpoints.
- Admin finance operations: legacy overview, deposit, withdrawal, position, trade, account, and wallet-adjust endpoints, including proof and approval actions.
- Owner finance monitoring: wallet reconciliation, deposit/withdrawal activity and proof endpoints.
- MOU operations: Member list/sign, Admin list/create/detail/acknowledge, and public sign endpoints.
- Legacy market query variants using `rates` or `symbol` query parameters.

The guard is centralized in `src/index.js`; it does not rely on hiding a button in the browser.

## Preserved capabilities

Authentication and account controls remain available: User registration/login/session, Admin and Owner login/session, profile, notifications, Admin Member-status management and audit, and Owner Admin-account management, pause/resume, and audit.

The public landing page, Privacy Policy, Terms, and their static content are outside this retirement scope. Google OAuth configuration remains unchanged.

## Koin target contract exposed by config

- Initial Koin provisioning: `0`.
- Koin credit source: manual Admin provisioning only. The authenticated, ledger-backed credit operation is **not yet implemented**.
- Koin precision: `0.00`.
- Round durations: 15, 30, 45, 60, and 300 seconds.
- Per-round range: 100 to 50,000 Koin.
- Round engine and Admin Winrate Global/Per User persistence are **not configured**. All rounds remain disabled. The Admin screen is informational and non-operational.

A config response is not evidence that a feature is implemented. Keep Gate 0 at NOT GO until backend invariants and regression evidence pass.

## Data retention and migration safety

No production D1 migration, deletion, wallet-ledger rewrite, or user-data mutation is part of this retirement. Existing historical rows and the 22 already-applied legacy migrations remain in place. New registrations no longer create the legacy six-asset wallet rows.

Legacy handlers, helpers, migration files, and old historical data are not all physically deleted in this change. Their API paths are blocked at the runtime boundary while dependent callers and retention requirements are reconciled. Do not restore these routes by changing the flag alone; reactivation requires a documented product decision and regression review.

## Release verification

1. Run `npm run source:pack`, `npm run check`, and `npm test`.
2. Merge only after the pull-request validation workflow passes.
3. Verify the deployment workflow and the active version/traffic allocation for the existing Worker `biner`.
4. Smoke-test health/config, retired routes returning 410, and preserved authentication/Owner/Admin endpoints.
5. Record the verified main commit, Worker version, deployment ID, traffic allocation, and test run in `docs/BINER_EXECUTION_STATE.md`.

Until those checks are recorded, status must remain **not verified live**.
