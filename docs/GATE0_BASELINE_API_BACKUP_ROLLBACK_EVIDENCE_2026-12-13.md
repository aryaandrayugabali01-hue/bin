# BINER Gate 0 Evidence — Public Baseline, API Consumers, Backup & Rollback

**Date:** 2026-12-13 (Asia/Jakarta)  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Branch base:** `main`  
**Base commit:** `109877939349191b5951fd765bf57c581642762e`  
**Reference package:** Library `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (original source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`)  
**Reference SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Executive result

| Evidence group | Result | Boundary |
|---|---|---|
| Live public route baseline | **PASS** | `/`, `/privacy`, `/terms` returned HTTP 200. Mobile screenshot is archived in `docs/evidence/public-home-mobile-320x693-2026-12-13.svg`. |
| API consumer inventory | **PASS WITH FOLLOW-UP** | Active UI consumers and server routes are mapped below. Source still contains stale callsites for retired endpoints; the Worker rejects those endpoints before D1 access. |
| D1 backup export | **PASS** | Cloudflare D1 SQL export completed at the recorded bookmark and returned a SQL artifact filename. |
| Restore test | **PASS — ISOLATED SQLITE IMPORT** | Exported D1 SQL was imported into a fresh SQLite WASM memory database. 19 tables, 22 migrations, expected row counts, 15 triggers, integrity check `ok`, and zero foreign-key violations. D1-native restore into another Cloudflare D1 was not run. |
| Worker rollback readiness | **PASS — LOCAL V70 REHEARSAL** | Exact deployed v70 source ran against an isolated local D1 rebuilt from its migrations. Health/config, public routes and fail-closed legacy API checks passed. No production traffic shift or rollback was executed. |

**Overall Gate 0 remains NOT GO.** Public route evidence and API inventory are recorded; the D1 SQL dump passed an isolated SQLite import/integrity drill; exact Worker v70 passed a local rollback rehearsal. A Cloudflare D1-native restore and production traffic rollback were not executed. Koin Engine and persisted Admin Winrate remain not configured.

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

The Member UI uses the shared `api(path, options)` wrapper in `src/ui.js`. It sends JSON requests with credentials included and supports the idempotency key option for transaction-shaped requests. The following rows separate the actual callsites; a function is not credited with requests made by unrelated form or click handlers.

| UI consumer / callsite | API calls observed in source | Role / purpose |
|---|---|---|
| `refresh()` — authenticated Member | `GET /api/notifications`, `GET /api/auth/me` | Refresh the signed-in Member identity and notification state. |
| `refresh()` — unauthenticated shell | `GET /api/market` | Public market snapshot only; this request is skipped when `state.user` is present. |
| `authView()` | `GET /api/auth/google/start` (navigation) | Starts Google OAuth. |
| `auth-form` submit handler | `POST /api/auth/login` or `POST /api/auth/register` | Member login and registration, selected by the current auth tab. |
| `pollUserNotifications()` | `GET /api/notifications` only | Polls the authenticated Member notification list and unread count. |
| Notification click handler | `POST /api/notifications` | Marks all notifications read or marks one notification by ID. |
| Logout confirmation click handler | `POST /api/auth/logout` for Member; `POST /api/admin/logout` or `POST /api/owner/logout` for the corresponding control portal | Ends the selected portal session after explicit confirmation. |
| `control-form` submit handler | `POST /api/admin/login` or `POST /api/owner/login` | Admin and Owner credential login. |
| `adminView()` | `GET /api/admin/users`, `GET /api/admin/audit` | Admin Member list and audit view. |
| `ownerView()` | `GET /api/owner/system`, `GET /api/owner/admins`, `GET /api/owner/audit` | Owner system control, Admin access and audit. |
| Admin user-status click handler (`b.dataset.userStatus`) | `POST /api/admin/users/:id/status` | Updates the selected Member status from the button payload. |
| Owner system form submit handler (`owner-system-form`) | `POST /api/owner/system` | Applies system pause/resume and the supplied reason. |
| Owner Admin create form submit handler (`owner-admin-create-form`) | `POST /api/owner/admins` | Creates an Admin account. |
| Owner Admin delete click handler (`b.dataset.ownerAdminDelete`) | `DELETE /api/owner/admins/:id` | Deactivates the selected Admin after explicit browser confirmation. |
| Member profile handlers | `PATCH /api/profile`, `POST /api/profile/password` | Profile and password management. |

Source checked against `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8` on main `109877939349191b5951fd765bf57c581642762e`. The notification poller calls only `GET /api/notifications`; login/register are submitted by `auth-form`, notification mutations by the notification click handler, logout by the logout-confirm handler, Admin status changes by the user-status click handler, and Owner mutations by the system/create forms and Admin-delete click handler (source lines 4513 and 4584).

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

### Export used for the recovery drill

The first export was recorded at bookmark `00000271-00000000-00005140-2421dbec8ea295c2d84f6b8117669691`. A newer export was then generated and polled to completion for the recovery drill:

**Current tested bookmark:**

```
00000292-00000000-00005140-e3a5683227e686963fe934b0647c2b10
```

**Export format:** Cloudflare D1 SQL, compatibility `d1`  
**Export status:** `complete`  
**Artifact filename:**

```
25ca82bc-ff0a-48ef-8a53-71cfa9832485-00000292-00000000-00005140-e3a5683227e686963fe934b0647c2b10.sql
```

The export contained **33,435 characters** of SQL text and was retrieved through the time-limited signed URL using Cloudflare Browser Run. The SQL file was not committed to the public repository because it contains production account and audit records.

### Isolated import and integrity result

<badge color="success">SQLITE IMPORT PASS</badge>

The exported SQL was executed in a fresh, isolated SQLite WASM in-memory database. This exercised the actual export contents rather than only replaying migration files.

| Check | Result |
|---|---:|
| SQL HTTP response | 200 |
| Tables imported | 19 |
| Applied migrations | 22 |
| Latest migration | `0022_dipay_qris_invoices.sql` |
| Triggers restored | 15 |
| `PRAGMA integrity_check` | `ok` |
| `PRAGMA foreign_key_check` | 0 violations |

Restored row counts matched the live D1 read-only snapshot:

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

**Interpretation:** the exported SQL is complete enough to rebuild the schema and rows in a clean SQLite engine, and the restored database passes integrity and foreign-key checks.

**Remaining limitation:** a D1-native import using Wrangler into a separate Cloudflare D1 was not run. The existing GitHub Actions Cloudflare token returned HTTP 401 for the D1 export API, and no separate staging D1 is present. No new Cloudflare database was created. Cloudflare Time Travel restore against production was not run because it changes the live database and can discard writes after the selected bookmark.

No production row was inserted, updated or deleted during this task. The isolated SQLite import is a verified recovery test, but it does not claim a full Cloudflare D1-native restore drill.

## 4. Worker rollback evidence

**Current production Worker:** `biner`  
**Current version:** number 71, ID `86341029-5724-49d2-8f1d-5a91d4e4109b`  
**Current deployment:** `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, 100% allocation  
**Previous Worker version:** number 70, ID `e351eadc-1f96-475b-b238-1576beef7673`  
**Previous deployment:** `28c72031-a199-4df6-a508-f96a502fe7d3`

The v70 deployment log confirms it was built from main commit `431a01a8738d7545fa4ba40d4486e43927562db0`. Version 70 and version 71 both declare the same D1 binding name `DB` and database ID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, plus the same existing Admin and Google OAuth secret-binding names.

### Source and schema compatibility check

A GitHub commit comparison between the v70 source commit and the current production source commit `109877939349191b5951fd765bf57c581642762e` found one intervening commit. It changes `src/ui.js`, removes `src/mou-template.js`, and updates UI regression tests. **No migration file, Wrangler binding, database ID, or Worker runtime configuration changed between v70 and v71.**

### Local rollback rehearsal

<badge color="success">LOCAL REHEARSAL PASS</badge>

GitHub Actions workflow run #2 (`49078838660`) and the latest run #3 (`49079013479`) both completed successfully on the local v70 rehearsal workflow. It:
- Checked out the exact source commit deployed as Worker v70: `431a01a8738d7545fa4ba40d4486e43927562db0`.
- Ran `npm run source:pack`, `npm run check`, and `npm test`.
- Rebuilt a local D1 database from the v70 migration set using `npm run db:local`.
- Started the v70 Worker using `wrangler dev --local`, with no production route or D1 binding.
- Verified `/api/health` reports a connected local D1 and preview-only runtime.
- Verified `/api/config` remains preview-only with zero initial Koin provisioning and unconfigured Admin Winrate.
- Verified `/`, `/privacy`, and `/terms` return HTTP 200.
- Verified legacy wallet, transaction, trading-position and Admin finance API routes return HTTP 410 with `LEGACY_FEATURE_DISABLED`.

This is a real local runtime rehearsal of the exact previously deployed v70 code against a D1 schema rebuilt locally from its migrations. It does not import the exported production rows into that local D1 instance; row/data restoration was separately verified in the SQLite WASM import test above.

### Production rollback boundary

**Production traffic rollback: NOT RUN.** Version URLs / previews are disabled for Worker `biner` (`previews_enabled=false`). Enabling them would expose a version endpoint using production Worker resources; no public preview was opened. No deployment percentage was changed and version 71 continues to receive 100% production traffic.

**Rollback readiness: PASS WITH PRODUCTION EXECUTION RESTRICTED.** Version 70 exists, its D1 binding matches version 71, no schema migrations occurred after it, and its exact code passed the local runtime rehearsal. Actual production traffic reversal remains untested and is not claimed.

## 5. Current production verification

| Check | Result |
|---|---|
| Main commit | `109877939349191b5951fd765bf57c581642762e` |
| GitHub Actions | Main run #667 / `49041397913` passed validation and deploy; latest evidence PR #52 CI run #692 / `49079013439` passed with deploy skipped; latest local v70 rehearsal run #3 / `49079013479` passed |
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

1. Use an isolated, already-authorized Cloudflare D1 test target for a D1-native import if one becomes available; the export itself has passed isolated SQLite import, integrity and row-count checks.
2. Perform production traffic rollback only through an approved controlled deployment window after the production owner accepts a brief version reversal. Current v71 allocation remains 100%.
3. Continue Gate 0 backend work: Koin ledger, Admin manual provisioning, reservation/recovery, outcome engine and persisted Admin Winrate Global / Per User remain unimplemented or unverified.

The public baseline, API inventory, SQL export/import validation and local v70 rollback rehearsal are recorded. A Cloudflare D1-native import and production traffic rollback are explicitly not claimed. **Overall Gate 0 remains NOT GO** because the approved Koin backend and Admin Winrate invariants are not yet implemented and verified.
