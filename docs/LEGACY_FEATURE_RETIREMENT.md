# Legacy Feature Retirement

**Decision date:** 2026-12-13  
**Product target:** BINER Member v1.1  
**Status:** LIVE on the existing Cloudflare Worker `biner`; Cloudflare control-plane confirms 100% traffic on version `d2e174cf-23b4-49d8-8257-05aa479f3b4e`.

## Purpose

BINER's active product direction is a Koin game with Member Top Up through Dipayuk.com QRIS as a separate Koin-only payment flow. The old wallet, generic IDR deposit/withdrawal, exchange, Long/Short trading, settlement, and investment-MOU features remain retired.

The retirement guard is unconditional in `src/index.js`. Retired endpoints always return HTTP `410` with error code `LEGACY_FEATURE_DISABLED` before accessing D1, even when a request environment contains `BINER_LEGACY_FEATURES=enabled`. The application-level variable has been removed from Wrangler configuration. No environment value can reactivate the legacy routes.

## Retired API groups

- Legacy wallet and transaction reads: `GET /api/wallet`, `GET /api/transactions`.
- Legacy deposits, withdrawals, exchange, and generic Dipay wallet invoices: `POST /api/deposits`, `POST /api/withdrawals`, `POST /api/exchange`, legacy Dipay invoice create/status. The shared callback path is retained only for the signed Koin Top Up flow and is not a legacy wallet callback.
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
- Koin credit sources: manual Admin provisioning and verified live Dipayuk.com Top Up. Koin Top Up uses a dedicated invoice table and the `TOPUP_CREDIT` append-only ledger event.
- Koin precision: `0.00`.
- Round durations: 15, 30, 45, 60, and 300 seconds.
- Per-round range: 100 to 50,000 Koin.
- Round engine and Admin Winrate Global/Per User persistence are **not configured**. All rounds remain disabled. The Admin screen is informational and non-operational.

A config response is not evidence that a feature is implemented. Keep Gate 0 at NOT GO until backend invariants and regression evidence pass.

## Data retention and migration safety

No production D1 migration, deletion, wallet-ledger rewrite, or user-data mutation is part of this retirement. Existing historical rows and the 22 already-applied legacy migrations remain in place. New registrations no longer create the legacy six-asset wallet rows.

Legacy handlers and some helpers still remain physically in `src/index.js` and `src/ui.js` behind the unconditional route gate; this is runtime retirement, not a claim that every historical line has been deleted. Their dependency-aware physical removal remains a separate cleanup unit. Historical migration files and production data are retained. Reintroducing a legacy route would require a code change and regression review; an environment variable cannot do it.

## Koin Top Up amendment (22 December 2026)\n\nThe Dipayuk.com Koin Top Up amendment is documented in `docs/BINER_KOIN_TOPUP_DIPAYUK_AMENDMENT_2026-12-22.md`. Rate: 1 Koin = Rp100. The callback URL `https://biner.my.id/api/dipay/callback` now validates HMAC-SHA256 and settles only invoices in `koin_topup_invoices`. It does not reactivate the legacy IDR wallet/deposit routes.\n\n## Release verification

- Pull request #44 merged to `main` at commit `2adf2fef8287caae0c723c0ec88fded018e8b30f`.
- GitHub Actions PR run #648 and latest main push/deploy run #651 completed successfully.
- `npm run source:pack`, `npm run check`, and `npm test` passed. Final test suite: 359 passed, 0 failed.
- Existing Worker `biner` deployed version `d2e174cf-23b4-49d8-8257-05aa479f3b4e`, deployment `96443d16-9e2f-4594-a7cd-ea3ccfa27849`, at 100% traffic.
- Deployment log confirms D1 `biner-db` remains bound as `DB`; the legacy gate is enforced in source and no application toggle is required.
- CI tests verify retired APIs and public MOU return 410 before D1 access. Direct external HTTP probe from this tool environment could not be completed, so do not claim a separate browser-level live smoke test.
- Historical D1 data and 22 applied legacy migrations were retained; no remote D1 migration or production data mutation occurred.

See `docs/BINER_EXECUTION_STATE.md` for the detailed release record and remaining Gate 0 work. The runtime retirement is live, while physical deletion of every historical handler/helper is not complete and the Koin engine/Winrate backend remain NOT GO.
