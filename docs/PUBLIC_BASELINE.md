# BINER Public, Auth, Frontend and API Baseline

Tanggal audit: 11 Desember 2026  
Repository: `aryaandrayugabali01-hue/bin`  
Branch kerja: `feature/koin-engine-admin-winrate-v1.1`  
Worker/D1 production: `biner` / `biner-db`  
Mode pemeriksaan: source inspection + production D1 read-only + local D1 CI

## 1. Public routes and entry points

| Route | Entry / handler | Auth | Status |
|---|---|---|---|
| `/` | `APP_HTML` → `portalFromPath` → `publicLandingView()` | Public | Source-mapped; HTTP smoke test in CI |
| `/index.html` | Same public landing entry | Public | Source-mapped |
| `/admin`, `/admin/login` | `APP_HTML` → `authView()` Admin mode | Admin login | Source-mapped; HTTP smoke test in CI |
| `/owner`, `/owner/login` | `APP_HTML` → `authView()` Owner mode | Owner login | Source-mapped; HTTP smoke test in CI |
| `POST /api/public/mous/{uuid}/sign` | Public MOU signature handler | Token/document validation | Existing public API; retained |

Public landing uses `PUBLIC_HEADER_HTML`, `publicLandingView()`, existing market snapshot cards, and public static assets. The Koin changes are in authenticated Member/Owner/Admin states; no public route rewrite was made.

## 2. Authentication and ownership dependency

- Member session cookie: `biner_session`.
- Admin session cookie: `biner_admin_session`.
- Owner session cookie: `biner_owner_session`.
- Session token is hashed before lookup in `sessions.token_hash`; session must be unexpired and `users.status='ACTIVE'`.
- `currentUser()` joins `sessions` to `users`; Member API derives `user.id` from that session.
- Admin and Owner API paths select their role-specific cookie and then apply `requireRole()`.
- Registration paths found: password/phone registration and Google OAuth callback. Both Member creation paths now provision a zero-balance Koin account.
- Existing active Member rows are provisioned by migration 0023 with zero Koin; no legacy wallet balance is copied.
- Per User policy and Owner allocation directory only include active verified Member accounts.

## 3. Member frontend route/state map

The Member experience is a single `APP_HTML` SPA. `render()` maps `state.page` to the following views:

| Screen | SPA state | View function | Main data dependency |
|---|---|---|---|
| 01 Home | `home` | `memberKoinHomeView()` | `koinAccount`, `koinPolicy`, `koinRounds`, `koinStats` |
| 02 Arena | `arena` | `memberKoinArenaView()` | effective policy, available Koin, market snapshot |
| 03 Ronde | `contracts` | `memberKoinRoundsView()` | active/settled round list |
| 04 Log | `results` | `memberKoinLogView()` | settled round history |
| 05 Statistik | `profit` | `memberKoinStatsView()` | server-computed win/loss statistics |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()` | account, append-only ledger, reconciliation |
| 07 Profil | `profile` | `memberKoinProfileView()` | authenticated user/session |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()` | notification list and read state |
| 09 Bantuan | `help` | `memberKoinHelpView()` | static help content |

Shared dependencies: `globalMenu()`, `memberNavigate()`, `memberBack()`, `notificationBell()`, `notificationsPanel()`, `refresh()`, and the existing `APP_HTML` layout.

## 4. Koin and Admin API map

| Function | Endpoint | Auth / owner enforcement | Idempotency |
|---|---|---|---|
| Account + ledger reconciliation | `GET /api/koin/account` | Member session; session user ID | N/A |
| Effective policy | `GET /api/koin/policy` | Member session; session user ID | N/A |
| Round list/create | `GET/POST /api/koin/rounds` | Member session; session user ID | Create requires `Idempotency-Key` |
| Round detail/settlement | `GET /api/koin/rounds/:id`, `POST /api/koin/rounds/:id/settle` | Member session + round owner ID | Settlement idempotent |
| Ledger/statistics | `GET /api/koin/ledger`, `GET /api/koin/stats` | Member session; session user ID | N/A |
| Global policy | `GET /api/admin/winrate`, `PUT /api/admin/winrate/global` | Admin session + role | Policy mutation requires key |
| Per User directory/policy | `GET /api/admin/winrate/users`, `PUT /api/admin/winrate/users/:id` | Admin session; active verified target | Policy mutation requires key |
| Policy audit/analytics | `GET /api/admin/winrate/audit`, `GET /api/admin/winrate/analytics` | Admin session + role | N/A |
| Owner Koin directory/allocation | `GET /api/owner/koin/accounts`, `POST /api/owner/koin/allocate` | Owner session + role; active verified target | Allocation requires key |

Market reference remains on the existing `GET /api/market` path. Koin outcome generation does not use market price as its outcome source.

## 5. Legacy financial API boundary

Legacy mutation routes now return HTTP 410 with `LEGACY_FINANCIAL_API_DISABLED`, including:

- `/api/dipay/*`, `/api/wallet/*`, `/api/transactions/*`
- `/api/deposits/*`, `/api/withdrawals/*`, `/api/exchange/*`
- `/api/trading/*`, `/api/trade/*`
- Legacy Admin/Owner trade, deposit, withdrawal and wallet mutation paths.

`GET /api/market`, auth/session endpoints, public MOU signing, and public landing routes remain separate.

## 6. Baseline verification status

| Check | Status | Evidence |
|---|---|---|
| Source/auth/session dependency map | Complete | `src/index.js` source inspection |
| Member screen-to-view map | Complete | `src/ui.js` `render()` dispatch |
| Koin/Admin/Owner API map | Complete | `src/koin-engine.js` and Worker dispatch |
| Production D1 schema/migration snapshot | Complete | Read-only D1 query; migration id 22; no `koin_*` tables |
| Public route HTTP smoke test | CI validation | `tests/koin-engine.integration.test.mjs` |
| Public screenshots at 360/390/430 px | **Pending** | No screenshot capture artifact in this audit |
| Post-change visual comparison | **Pending** | Requires baseline screenshots first |

**Visual Gate 0 remains NO-GO until the public screenshots and visual comparison are recorded.** Backend Koin/Admin invariants are validated separately by the D1-local regression workflow; production D1 and Worker remain untouched.
