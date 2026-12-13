# BINER Gate 0 Evidence — Public Baseline, API Consumers, Backup & Rollback

**Date:** 2026-12-13 (Asia/Jakarta)  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Branch base:** `main`  
**Base commit:** `109877939349191b5951fd765bf57c581642762e`  
**Reference package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(1).zip`  
**Reference SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Executive result

| Evidence group | Result | Boundary |
|---|---|---|
| Live public route baseline | **PASS** | `/`, `/privacy`, `/terms` returned HTTP 200. Mobile screenshot is archived in `docs/evidence/public-home-mobile-320x693-2026-12-13.svg`. |
| API consumer inventory | **PASS WITH FOLLOW-UP** | Active UI consumers and server routes are mapped below. Source still contains stale callsites for retired endpoints; the Worker rejects those endpoints before D1 access. |
| D1 backup export | **PASS** | Cloudflare D1 SQL export completed at the recorded bookmark and returned a SQL artifact filename. |
| Restore test | **NOT RUN / BLOCKED** | The exported SQL could not be retrieved into the isolated local test environment. The account's R2 object read returned 403 because R2 is not enabled. A live D1 Time Travel restore would overwrite production state. |
| Worker rollback readiness | **PASS (PRECHECK ONLY)** | Previous Worker version 70 exists and has the same D1 binding ID as current version 71. No traffic shift or production rollback was executed. |

**Overall Gate 0 remains NOT GO.** This evidence closes the public route observation, maps API consumers, and proves an export was completed. It does not prove a database restore or an operational production rollback. Koin Engine and persisted Admin Winrate are still reported by production as not configured.

## 1. Live public-page baseline

Cloudflare Worker Domain confirms `biner.my.id` is enabled in production and bound to Worker service `biner`.

| URL | HTTP | Title / result | Observation |
|---|---:|---|---|
| `https://biner.my.id/` | 200 | Biner \\| BINER | Landing content, hero, market section, feature sections, CTA and footer rendered. Login and register links are present. |
| `https://biner.my.id/privacy` | 200 | Kebijakan Privasi | BINER | Legal page rendered with the shared public shell. |
| `https://biner.my.id/terms` | 200 | Syarat dan Ketentuan | BINER | Legal page rendered with the shared public shell. |
| `https://biner.my.id/api/health` | 200 | JSON health response | D1 connectivity reports true; service mode is KOIN_PREVIEW. |

The three HTML responses use `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, and a Content-Security-Policy. The legal pages use a restrictive CSP with `script-src 'none'`. The homepage CSP permits the current same-origin scripts and approved Google Fonts resources.

A mobile screenshot of the homepage was captured through Cloudflare Browser Rendering at **320 × 693**. The archived evidence file is [`docs/evidence/public-home-mobile-320x693-2026-12-13.svg`](evidence/public-home-mobile-320x693-2026-12-13.svg). **SHA-256:** `b3edeed5ec6128b01e57862bcfc2c95d4954d628ee187de30abd77b5dacad240`. The SVG contains the JPEG screenshot bytes and renders as the captured viewport.

Source regression coverage is in `tests/public-landing-regression.test.mjs`. It checks landing section structure, supplied artwork references, live market data binding instead of fixed sample quotes, Login/Register routes, mobile CSS, common header/footer, legal-page shell and cache behavior.

### Route handling from current Worker source

- `/` and `/index.html`: application public entry.
- `/admin`, `/owner`, `/admin/login`, `/owner/login`: shared application shell; access is determined by the portal and server session.
- `/privacy`, `/privacy-policy`: Privacy Policy.
- `/terms`, `/terms-of-service`: Terms.
- `/favicon.svg`: 301 redirect to `/brand/biner-favicon.webp`.
- `/manifest.webmanifest`: web manifest.
- Registered static assets: served from the current static asset maps.
- `/mou/:uuid`: retired with HTTP 410.
- Unknown routes: not-found response.

The public homepage still contains marketing copy referring to multi-asset wallet and Long/Short features, while the current health response says legacy features are disabled and execution is preview-only. This is a product-copy consistency item for a later public-copy review; no public-page content was modified in this evidence task.

## 2. API consumer and route inventory

### Shared request client

The Member UI uses the shared `api(path, options)` wrapper in `src/ui.js`. It sends JSON requests with credentials included and supports the idempotency key option for transaction-shaped requests. The active source consumers are grouped below.

| UI consumer | API calls observed in source | Role / purpose |
|---|---|---|
| `refresh` | `GET /api/market`, `GET /api/notifications`, `GET /api/auth/me` | Member session refresh, public market and notification refresh |
| `authView` | `GET /api/auth/google/start` (navigation) | Google OAuth start |
| `pollUserNotifications` | `POST /api/auth/login`, `POST /api/auth/register`, `POST /api/notifications`, `POST /api/auth/logout` | Member auth, notification actions and logout |
| `adminView` | `GET /api/admin/users`, `GET /api/admin/audit` | Admin Member list and audit view |
| `boot` | `POST /api/admin/login`, `POST /api/owner/login`, `GET /api/auth/me`, role-specific actions | Portal session selection, login and delegated actions |
| `ownerView` | `GET /api/owner/system`, `GET /api/owner/admins`, `GET /api/owner/audit` | Owner system control, Admin access and audit |
| Member profile handlers | `PATCH /api/profile`, `POST /api/profile/password` | Profile and password management |
| Member notification handlers | `GET /api/notifications`, `POST /api/notifications` | Notification list/read actions |

### Current backend route surface

| Group | Active routes |
|---|---|
| Public / runtime | `GET /api/health`, `GET /api/config`, `GET /api/market` |
| Google OAuth | `GET /api/auth/google/start`, `GET /api/auth/google/callback` |
| Member authentication | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` |
| Member account | `PATCH /api/profile`, `POST /api/profile/password`, `GET /api/notifications`, `POST /api/notifications` |
| Admin | `POST /api/admin/login`, `POST /api/admin/logout`, `GET /api/admin/users`, `POST /api/admin/users/:id/status`, `GET/POST /api/admin/invites`, `GET /api/admin/audit` |
| Owner | `POST /api/owner/login`, `POST /api/owner/logout`, `POST /api/owner/bootstrap`, `GET/POST /api/owner/system`, `GET/POST /api/owner/admins`, `DELETE /api/owner/admins/:id`, `GET /api/owner/audit` |
| Market | `GET /api/market` without retired legacy query parameters |

### Retired API surface

The central `isLegacyFinancialApiRoute(path, method, url)` guard runs before D1 access. The route tests require these legacy calls to return HTTP 410 with `LEGACY_FEATURE_DISABLED`; runtime flags cannot re-enable them.

- Wallet and transaction history: `GET /api/wallet`, `GET /api/transactions`.
- Legacy money movement: `POST /api/deposits`, `POST /api/withdrawals`, `POST /api/exchange`.
- Legacy trading: `GET /api/trading/positions`, `POST /api/trading/open`, `POST /api/trading/positions/:id/close`, and alias `POST /api/trade/open`.
- Dipay: `POST /api/dipay/callback`, `POST /api/dipay/invoices`, invoice status lookups.
- Admin finance / settlement / proof: legacy overview, deposits, withdrawals, positions, trades, accounts, wallet adjustment, proof and approve/reject endpoints.
- Owner finance / proof / activity endpoints.
- MOU listing, signing, public signing, Admin create/acknowledge endpoints.
- Legacy market queries using `rates` or `symbol` parameters.

**Follow-up discovered:** old UI helper/handler callsites remain in `src/ui.js` for legacy market/exchange/finance paths even though the Worker guard rejects them. They should be physically removed only after their caller reachability is confirmed. Their presence is not evidence that the old APIs remain operational.

Relevant automated coverage: `tests/legacy-decommission.test.mjs` checks HTTP 410 before D1 access for a representative retired route set, the absence of runtime reactivation, and the health/config Koin-preview flags.

## 3. Production D1 backup and recovery evidence

**Database:** `biner-db`  
**Database ID:** `25ca82bc-ff0a-48ef-8a53-71cfa9832485`  
**Worker binding:** `DB`  
**Current Time Travel bookmark:**

```
00000271-00000000-00005140-2421dbec8ea295c2d84f6b8117669691
```

**Export format:** Cloudflare D1 SQL export, compatibility `d1`  
**Export status:** `complete`  
**Export artifact filename:**

```
25ca82bc-ff0a-48ef-8a53-71cfa9832485-00000271-00000000-00005140-2421dbec8ea295c2d84f6b8117669691.sql
```

Cloudflare confirmed the export task completed and logged one uploaded part. The export process was polled to completion. D1 was then queried read-only again, confirming the database was available after the export.

### D1 structure and retained-data snapshot

- **19 tables** were returned by the live D1 table inventory.
- **22 applied migrations** were present in `d1_migrations`, ending at `0022_dipay_qris_invoices.sql`.
- Read-only row-count checkpoint after export:

| Table | Rows |
|---|---:|
| `users` | 4 |
| `sessions` | 3 |
| `auth_identities` | 3 |
| `wallets` | 18 |
| `ledger` | 0 |
| `idempotency_requests` | 0 |
| `audit_logs` | 10 |
| `user_notifications` | 0 |
| `deposit_requests` | 0 |
| `withdrawal_requests` | 0 |
| `positions` | 0 |
| `exchange_trades` | 0 |

These counts are an evidence snapshot only, not a data-cleanup instruction. No production D1 row was inserted, updated or deleted during this task.

### Restore test result

**Restore test: NOT RUN.**

The export artifact was generated, but it was not retrieved into a local isolated environment for import-and-compare testing. The account's R2 object-read endpoint returned HTTP 403 because R2 is not enabled for this account. The temporary export URL is time-limited and is not a durable repository artifact.

Cloudflare Time Travel restore is an in-place database restore. It can discard writes made after the selected bookmark; Cloudflare also returns a previous bookmark to support an undo restore. This operation was not run against production. The currently available tooling did not provide a separate pre-existing staging D1 target, and no new database was created.

Therefore the report proves **backup export completion**, not a verified restore / recovery drill.

## 4. Worker rollback evidence

**Current production Worker:** `biner`  
**Current version:** number 71, ID `86341029-5724-49d2-8f1d-5a91d4e4109b`  
**Current deployment:** `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, 100% allocation  
**Previous version candidate:** number 70, ID `e351eadc-1f96-475b-b238-1576beef7673`  
**Previous deployment:** `28c72031-a199-4df6-a508-f96a502fe7d3`, 100% allocation at the time of that deployment.

Version 70 and version 71 both declare the same D1 binding name `DB` and database ID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, plus the existing Admin and Google OAuth secret-binding names. Secret values are not included in this report.

**Rollback readiness precheck: PASS.** A previous Worker version and matching D1 binding are available.

**Operational rollback test: NOT RUN.** No traffic percentage was changed and no prior version was re-deployed. The application behavior and migration compatibility of version 70 against today's live D1 schema have not been proven by this precheck. A production rollback without that check could restore old code against new data.

## 5. Current production verification

| Check | Result |
|---|---|
| Main commit | `109877939349191b5951fd765bf57c581642762e` |
| GitHub Actions | Run #667 / `49041397913`, validation and production deploy succeeded |
| Test output | 284 tests, 284 passed, 0 failed |
| Worker version | 71 / `86341029-5724-49d2-8f1d-5a91d4e4109b` |
| Traffic | 100% to version 71 |
| Live `/api/health` | HTTP 200, D1 connected |
| Runtime mode | `KOIN_PREVIEW` |
| Real execution | `false` |
| Legacy features | `DISABLED` |
| Koin Engine | `NOT_CONFIGURED` |
| Admin Winrate | `NOT_CONFIGURED` |

PR #51, which changes Owner bootstrap and authentication isolation, remained open and unmerged at the time of this audit. It is not part of the deployed main baseline.

## 6. Final status and next exact actions

1. Archive the mobile screenshot as a repository artifact and record its SHA-256; the screenshot shown during this session is not yet stored in the branch.
2. Retrieve the completed SQL export into an isolated, already-authorized test environment; import it and compare table names, migration ledger, and row-count invariants before marking restore verified.
3. Exercise rollback on a pre-production route or controlled test allocation, verify version 70 against the current schema and smoke-test health/auth/public pages, then restore allocation to version 71.

Until these evidence checks are completed, record **restore verification = BLOCKED**, **operational rollback drill = NOT RUN**, and **overall Gate 0 = NOT GO**.
