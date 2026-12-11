# BINER v1.1 — Gate 0 Baseline and Koin Backend Work

Date: 11 December 2026 (WIB)
Repository: aryaandrayugabali01-hue/bin
Baseline branch: main
Baseline commit: db34a2608b48de7ac52a9d8d8c442a1dfd12feb1
Worker: biner
Production domain: https://biner.my.id
D1: biner-db
D1 database ID: 25ca82bc-ff0a-48ef-8a53-71cfa9832485
D1 binding: DB

## Source/deployment facts

- The existing Worker is deployed and bound to the existing D1 database.
- The deployment architecture was inspected through Cloudflare. The active Worker has one deployed version at 100% traffic; its deployment was created 10 December 2026.
- The source branch main is a legacy wallet/trading application. Its current transaction model uses wallets, ledger, positions, deposits, withdrawals, and exchange/trade APIs.
- The latest D1 migration applied in production at baseline is 0022_dipay_qris_invoices.sql. Production has 22 recorded migrations.
- The production D1 schema contains 19 tables: audit_logs, auth_attempts, auth_identities, d1_migrations, deposit_requests, exchange_trades, idempotency_requests, invite_codes, ledger, mou_documents, owner_guard, positions, sessions, system_control, trade_open_rate_limits, user_notifications, users, wallets, withdrawal_requests.
- There is no production table for Koin account balances, Koin ledger, Koin rounds, Winrate policy versions, Winrate policy audit, or batch quota allocation at baseline.
- The Winrate Admin UI in the baseline source is a local-only prototype. Its save, pause, and active controls are disabled and its preview does not persist policy.
- No Koin Engine or Admin Winrate backend endpoint existed at baseline.

## Authentication and role dependency map

- Member login/register: /api/auth/login, /api/auth/register, /api/auth/logout, /api/auth/me.
- Google authentication: /api/auth/google/start and /api/auth/google/callback; identities are backed by auth_identities.
- Admin authentication: /api/admin/login and /api/admin/logout.
- Owner authentication: /api/owner/login and /api/owner/logout.
- Authenticated requests are resolved through sessions and the existing role-specific session cookie selection in routeApi.
- Roles in the current source include user, admin, and owner. Admin Winrate policy writes are restricted to admin; Koin Member routes are restricted to user.
- The authenticated owner of Member resources must always come from the server-validated session user, never from a user ID supplied by the browser.

## Public page/API baseline

Static/public page routes handled by the Worker:
- / and /index.html
- /privacy and /privacy-policy
- /terms and /terms-of-service
- /mou/:uuid (public document view/signing lifecycle)
- /favicon.svg and /manifest.webmanifest
- existing brand/static assets

Public/auth/API route inventory at baseline includes:
- /api/health, /api/config, /api/market
- /api/auth/register, /api/auth/login, /api/auth/logout, /api/auth/me
- /api/auth/google/start, /api/auth/google/callback
- /api/public/mous/:uuid/sign
- /api/dipay/callback
- authenticated legacy endpoints /api/wallet, /api/exchange, /api/trading/*, /api/deposits, /api/withdrawals, /api/transactions, /api/notifications, /api/profile and /api/profile/password
- legacy Admin endpoints /api/admin/overview, /api/admin/users, /api/admin/accounts, /api/admin/deposits, /api/admin/withdrawals, /api/admin/positions, /api/admin/trades, /api/admin/wallet/adjust, /api/admin/audit
- Owner endpoints /api/owner/*

Public route handling, legal page rendering, public MOU rendering, static assets, authentication entry points, and existing legacy endpoints are preserved by the feature branch changes. No public page source is intentionally changed.

## Legacy dependency classification

- Auth/session tables and identity providers remain shared dependencies and are preserved.
- users remains the canonical account identity table.
- wallets, legacy ledger, positions, deposits, withdrawals, exchange_trades, Dipay and related endpoints belong to the old financial/trading model. They are not reused as the Koin balance or Koin ledger source of truth.
- Existing idempotency_requests remains part of legacy transaction paths. Koin operations use a dedicated coin_idempotency namespace so keys cannot collide with legacy wallet operations.
- Existing audit_logs is reused as an additional operational trail; immutable Winrate policy history has its own append-only table.
- Existing public pages and public legal/MOU routes are protected regression surfaces.

## Koin model introduced on feature branch

- Koin values use integer 0.01 units. Member-facing amounts are formatted as 0.00 Koin.
- Koin account total is derived as available + reserved. Reservation moves amount from available to reserved and does not change total.
- MENANG settlement releases the reservation and credits stake + win amount. KALAH settlement consumes the reserved stake without refund.
- Positive fractional Koin values are rounded upward to the next 0.01 unit.
- Payout factor is selected server-side from 0.89 through 0.95 in 0.01 increments and is applied only after MENANG.
- Winrate target is stored as basis points (0–10000), independently of payout factor.
- Global policy is the default. An active Per User policy overrides only the selected user. Global pause blocks all new rounds.
- Policy version, scope, effective target, distribution mode, effective time, Global version, Per User version, and batch ID are snapshotted on each round. Policy writes require unique idempotency keys; policy versions and audit rows are append-only.
- Batch Quota allocates a randomized outcome against isolated Global or per-user quota counters.
- Round outcomes are decided server-side at acceptance and are withheld from Member responses until settlement.
- Settlement is idempotent and scheduled recovery retries due active/reconciliation rounds.
- New accounts receive a zero-balance Koin account row through a database trigger. No initial Koin amount is invented. Admin provisioning requires an explicit amount, reason, and idempotency key.

## Remaining Gate 0 unknowns / acceptance blockers

- The product package does not specify an initial Koin grant amount or a player self-service top-up. Therefore provisioning starts at zero and only explicit Admin provisioning credits Koin.
- The package does not specify the approved duration catalogue. The current API accepts a positive duration up to 24 hours as a technical bound; the Member UI must not expose durations until the product list is confirmed in the authoritative package/source.
- Market-reference provider, symbol freshness SLA and chart feed are not part of the Koin outcome engine. Market price is not used to select an outcome.
- A production migration has not been applied. The feature branch migration must first pass the local D1 migration and regression workflow.
- Existing legacy deposits, withdrawals, wallets and trading APIs remain in source for compatibility pending a separate dependency-safe retirement plan. They are not used by the new Koin API.
- Production deployment and production D1 mutation are intentionally not performed from this feature branch.

## Feature branch change set

Branch: feature/koin-engine-winrate-v1

- migrations/0023_koin_engine_winrate.sql
- src/koin-engine.js
- src/index.js (authenticated route integration and scheduled settlement handler)
- src/ui.js (Admin Winrate Global/Per User controls connected to backend APIs)
- wrangler.jsonc (minute recovery cron)
- package.json and .github/workflows/deploy.yml (syntax check and local D1 migration validation)
- tests/koin-engine.test.mjs (Koin rounding, payout and batch quota unit tests)

## Gate status

NO-GO for production release until GitHub Actions validates source syntax, all 23 migrations on isolated local D1, all existing regression tests, and the new Koin invariant tests. Also require a review of the test output and an approved legacy API retirement plan before production deployment.
