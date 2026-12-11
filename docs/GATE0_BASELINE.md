# Gate 0 Baseline — Public, Authentication, and Legacy API Dependencies

**Status:** Baseline source/dependency mapping completed; Gate 0 remains **NO-GO** for Koin schema, ledger, provisioning, or outcome-engine changes.  
**Audit mode:** Read-only against production metadata and D1; CI smoke tests run against isolated local Worker fixtures.  
**Audit date:** 11 December 2026 (Asia/Jakarta).

## 1. Baseline identity

| Item | Verified value | Evidence |
|---|---|---|
| Repository | `aryaandrayugabali01-hue/bin` | GitHub repository |
| Baseline branch | `main` | Remote default branch |
| Baseline source commit | `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1` | Main HEAD at audit |
| Source commit time | `2026-12-10T18:38:23Z` | Git commit metadata |
| Worker | `biner` | Cloudflare Worker metadata |
| Domain | `https://biner.my.id` | Active custom domain |
| workers.dev | `https://biner.premiumdigital-id.workers.dev` | Active Worker metadata |
| Active deployment | `37de8b00-b381-4313-b99f-d1671c47bffd` | Cloudflare deployment API |
| Active version | `921bb7a3-0e26-43e5-8f6b-85911d1364c7`, version number 64, 100% traffic | Cloudflare deployment/version API |
| Deployment time | `2026-12-10T18:39:17.040334Z` | Cloudflare deployment API |
| D1 binding | `DB → biner-db` | Worker deployed binding |
| D1 database ID | `25ca82bc-ff0a-48ef-8a53-71cfa9832485` | Cloudflare D1 metadata |
| Worker compatibility | `2026-11-16`, `nodejs_compat` | Active Worker version metadata |

The latest main commit and current production deployment are from the same release window. The separate baseline PR branch does not replace or deploy production source.

## 2. Public route baseline

### 2.1 Route dispatch

| Route | Server response path | Source owner | Public dependency |
|---|---|---|---|
| `/` | `APP_HTML`, HTTP 200 | `src/index.js` → `src/ui.js` | Browser route resolver; `GET /api/market` for ticker |
| `/index.html` | `APP_HTML`, HTTP 200 | `src/index.js` → `src/ui.js` | Same SPA landing as `/` |
| `/privacy` | `renderLegalPage('privacy')`, HTTP 200 | `src/legal-pages.js` | Shared public shell |
| `/privacy-policy` | Alias to privacy page | `src/index.js` | Shared public shell |
| `/terms` | `renderLegalPage('terms')`, HTTP 200 | `src/legal-pages.js` | Shared public shell |
| `/terms-of-service` | Alias to terms page | `src/index.js` | Shared public shell |
| `/favicon.svg` | 301 to `/brand/biner-favicon.webp` | `src/index.js` | Static brand asset map |
| `/manifest.webmanifest` | Manifest JSON, HTTP 200 | `src/index.js` | Static manifest |
| `/brand/*`, configured asset paths | Static bytes, HTTP 200 when present | Static asset modules consumed by `src/index.js` | Embedded asset map |

Public landing and legal pages are separate rendering paths. Legal pages are returned with `Cache-Control: no-store` and a restrictive Content Security Policy. The landing route uses `APP_HTML`; the browser then resolves it to the public landing when there is no `auth=login` or `auth=register` query and the portal is User.

### 2.2 Shared component ownership

- `src/index.js`: route dispatch, static asset dispatch, legal-page dispatch, SPA HTML response and HTTP headers.
- `src/ui.js`: SPA shell (`APP_HTML`), public landing component, market ticker, navigation, client-side portal routing, and the application-wide CSS bundle.
- `src/public-shell.js`: `PUBLIC_HEADER_HTML`, `PUBLIC_FOOTER_HTML`, brand markup and public shell CSS. These are shared by landing and legal pages.
- `src/legal-pages.js`: `renderLegalPage('privacy' | 'terms')`.
- Public ticker uses `GET /api/market`. A market failure is converted to an unavailable/empty ticker state; it does not establish Koin data.

**Regression boundary:** changes to `src/public-shell.js`, `src/legal-pages.js`, public sections in `src/ui.js`, global SPA shell markup, or public route dispatch can affect approved public pages. Member-only CSS is scoped, but `src/ui.js` remains a shared file and therefore requires the public route smoke tests and screenshot comparison after every UI change.

### 2.3 Other SPA entry routes (not marketing pages)

| Route | Server output | Client portal selection |
|---|---|---|
| `/admin`, `/admin/login` | `APP_HTML` | Admin |
| `/owner`, `/owner/login` | `APP_HTML` | Owner |
| `/?admin` | `APP_HTML` | Admin |
| `/?owner` | `APP_HTML` | Owner |
| `/?auth=login`, `/?auth=register` | `APP_HTML` | User authentication form |

These routes share the SPA HTML shell but are not part of the approved public marketing surface.

### 2.4 Public MOU link surface

- `GET /mou/{uuid}` is a public bearer-link route that reads the MOU row by ID and renders signing or signed content.
- `POST /api/public/mous/{uuid}/sign` is unauthenticated and uses the UUID bearer link plus a conditional `PENDING_SIGNATURE → SIGNED` update. It validates the signature PNG and required investor fields.
- This route is a separate public-document workflow, not a public landing/legal page. It must be regression-tested independently when MOU code or shared headers change.

### 2.5 Visual capture

The source and runtime route smoke-test baseline is recorded in this PR. Real production Browser Rendering captures are stored under `baseline/public/`: `home-390.jpeg` (88,612 bytes; Git blob SHA `9fe28addc6b615b345f66fbd78b85b8334cfbb10`), `privacy-390.jpeg` (250,221 bytes; Git blob SHA `0f8ffa682499a255e2f5a9cc19bea382c1955dfa`), and `terms-390.jpeg` (268,819 bytes; Git blob SHA `f7f2982e83ec82e5f8cfc91e871419a986aa3c75`). All were captured on 11 December 2026 at 390 × 844 CSS px with mobile emulation, full-page JPEG quality 60. They are visual references at capture time, not golden pixel-test fixtures. The public home page is captured at 360 × 800, 390 × 844, and 430 × 932 CSS px (mobile) plus 1440 × 1000 CSS px (desktop); Privacy and Terms are captured at 390 × 844 CSS px. See `baseline/public/README.md` for file sizes and Git blob SHAs. Desktop legal-page captures and authenticated Member/Admin screenshots remain pending; no production test account session was created for this baseline.

Unauthenticated User Login (`/?auth=login`) and Admin Login (`/admin/login`) screens are captured at 390 × 844 CSS px under `baseline/auth/`; Owner Login screenshot remains pending. These are portal entry screens only. Authenticated Member/Admin pages are not captured because no production test session was created. See `baseline/auth/README.md`. Browser screenshot evidence supplements, not replaces, runtime route smoke tests.

## 3. Frontend route and page dependency map

### 3.1 Member Koin page map

The authenticated User portal overlays the legacy `views` dictionary with these nine Koin views:

| Product screen | Runtime page key | Function | Primary navigation |
|---|---|---|---|
| 01 Beranda | `home` | `memberKoinHomeView` | Beranda |
| 02 Arena | `arena` | `memberKoinArenaView` | Arena |
| 03 Ronde berjalan/daftar ronde | `contracts` | `memberKoinRoundsView` | Secondary; back navigation |
| 04 Log | `results` | `memberKoinLogView` | Log |
| 05 Statistik | `profit` | `memberKoinStatsView` | Secondary; back navigation |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView` | Secondary; back navigation |
| 07 Profil | `profile` | `memberKoinProfileView` | Profil |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView` | Secondary; back navigation |
| 09 Bantuan | `help` | `memberKoinHelpView` | Secondary; back navigation |

Primary navigation keys are `home`, `results`, `arena`, and `profile`. The legacy `trade` key is redirected to `arena` for a User in the Koin portal. The Koin screen functions currently render local presentation/preview states; they do not call a Koin API or create a round.

### 3.2 Shared startup dependency — legacy coupling

The most important unresolved dependency is `refresh()` in `src/ui.js`. On a User portal session it still requests, in parallel:

1. `GET /api/wallet`
2. `GET /api/transactions`
3. `GET /api/trading/positions`
4. `GET /api/notifications`
5. `GET /api/auth/me`

It also requests `GET /api/market` for market state. This call occurs at the shared account refresh boundary, not only when a legacy page is opened.

Therefore the Koin screens are visually substituted, but the account startup path is still coupled to legacy wallet, transaction and position endpoints. Those dependencies must be consciously replaced or isolated before the legacy API is removed; otherwise login/refresh can fail or continue loading irrelevant financial data.

### 3.3 Other frontend consumers

| Frontend surface | Data/API dependency |
|---|---|
| Public landing | `GET /api/market` |
| User authentication | `POST /api/auth/login`, `POST /api/auth/register`, `GET /api/auth/me`, Google OAuth start/callback |
| Legacy User wallet/history | `GET /api/wallet`, `GET /api/transactions` |
| Legacy deposit/payment | `POST /api/dipay/invoices`, `GET /api/dipay/invoices/{id}/status`, legacy `/api/deposits` |
| Legacy withdrawal | `POST /api/withdrawals` |
| Legacy exchange | `POST /api/exchange`, `GET /api/market?rates=exchange` |
| Legacy trading | `GET /api/market?symbol=...`, `GET /api/trading/positions`, `POST /api/trading/open`, close path |
| User profile/security | `PATCH /api/profile`, `POST /api/profile/password`, `GET /api/auth/me` |
| User notifications | `GET /api/notifications`, `POST /api/notifications` |
| User MOU | `GET /api/mous`, `POST /api/mous/{id}/sign` |
| Admin dashboard | overview, deposits, withdrawals, users, positions, trades, accounts, invites and MOU routes |
| Owner console | activity, system pause, Admin account management, audit and proof-view routes |

Admin and Owner dashboard data is also loaded by legacy financial/account routes. The Admin dashboard still queries deposit, withdrawal, wallet, position, settlement and MOU resources. Its displayed Koin Winrate dashboard remains local/fixture-only.

## 4. Authentication and authorization dependency map

### 4.1 Session model

- Three separate cookie names are used: `biner_session`, `biner_admin_session`, and `biner_owner_session`.
- Cookies are `HttpOnly`, `Secure`, `Path=/`, and have explicit SameSite values. User/Admin use Lax; Owner uses Strict.
- The raw session token is hashed before insertion into `sessions.token_hash`. `currentUser()` joins `sessions` to `users`, checks expiry and requires `users.status='ACTIVE'`.
- Protected handlers call `requireUser()`. Admin/Owner route groups select their own cookie name and then enforce `requireRole()`.
- User resource queries in the wallet, transactions, notifications, profile, MOU, and trading paths use the authenticated `user.id`; client-supplied user IDs are not the source of identity for those User reads.

### 4.2 Login paths

| Portal | Login route | Credential source | Session |
|---|---|---|---|
| User password | `POST /api/auth/login` | Email or normalized WhatsApp/phone + password | `biner_session` |
| User registration | `POST /api/auth/register` | WhatsApp/phone, optional email, display name, password | Creates User and session |
| User Google | `GET /api/auth/google/start` → callback | Google OIDC; client ID/secret configured as Worker secrets | `biner_session` |
| Admin | `POST /api/admin/login` | Worker secrets `ADMIN_USERNAME/PASSWORD`, optional second pair, or managed Admin user | `biner_admin_session` |
| Owner | `POST /api/owner/login` | Worker secrets `OWNER_USERNAME/PASSWORD` | `biner_owner_session` |

Registration currently accepts password length 6–128, validates WhatsApp number and optional email, creates role `user`, creates the six legacy zero-balance asset wallets, records audit and creates a session. Registration does not require an invite code.

Login and control-login rate limits are backed by `auth_attempts`; a blocked key is held for 15 minutes after the attempt threshold. The source uses hashed passwords and constant-time credential comparison for control login.

### 4.3 Deployed configuration findings

The active Worker version metadata lists `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 binding `DB`. It does **not** list `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`.

The production `owner_guard` table query returned no initialized row. The source’s `controlLogin('owner')` returns `503 CONTROL_LOGIN_NOT_CONFIGURED` when Owner secrets are absent. The fallback bootstrap handler also requires the separate Owner session cookie and `BINER_BOOTSTRAP_KEY`; neither required secret nor an initialized guard row was evidenced in the active Worker metadata/D1 read.

**Finding:** Owner access is not proven provisioned on the active deployment. Admin and User authentication have source-level tests; Google OAuth secret names are configured, but a live end-to-end Google login was not run in this baseline.

### 4.4 Existing authentication test coverage

- `tests/auth-runtime.test.mjs`: registration, User session/login, separate Admin and Owner sessions, invitation whitelist, and reusable auth flow against FakeD1.
- `tests/role-isolation.test.mjs`: rejects cross-portal User/Admin/Owner cookies on protected portal routes.
- `tests/auth-registration-regression.test.mjs`: registration path, legacy invite behavior, and wallet provisioning invariants.
- These are automated regression tests, not a live production sign-in with real user credentials.

## 5. Legacy API inventory and access boundaries

All API routes are dispatched by `routeApi()` in `src/index.js`. Unless stated as public below, protected routes first select the portal-specific cookie and call `requireUser()`. Routes under `/api/admin/*` and `/api/owner/*` then pass the Admin/Owner role guard.

| Group | Method + route | Auth/owner boundary | Existing behavior/status |
|---|---|---|---|
| Health/config | `GET /api/health`, `GET /api/config` | Public | Reports Worker/D1 status and legacy sandbox configuration |
| Market | `GET /api/market` (including `symbol` and `rates=exchange`) | Public | Legacy market data and USDT/IDR reference |
| User auth | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | Public entry, session-scoped response | Active User account/session system |
| Google OAuth | `GET /api/auth/google/start`, `GET /api/auth/google/callback` | Public OAuth flow with state/nonce/PKCE checks | Existing Google OIDC path |
| Admin auth | `GET/POST /api/admin/login`, `POST /api/admin/logout` | Separate Admin cookie | Role-specific Admin session |
| Owner auth | `GET/POST /api/owner/login`, `POST /api/owner/logout` | Separate Owner cookie | Depends on Owner secrets currently absent from deployed-version metadata |
| Wallet/history | `GET /api/wallet`, `GET /api/transactions` | User session; data filtered by `user.id` | Legacy asset wallet, ledger, requests and position history |
| Profile/security | `PATCH /api/profile`, `POST /api/profile/password` | User session; own user ID | Existing profile and password management |
| Notification | `GET/POST /api/notifications` | User session; reads/updates filtered by `user.id` | Existing notification inbox and read state |
| MOU | `GET /api/mous`, `POST /api/mous/{id}/sign` | User session; MOU ownership uses `user_id` | Existing User MOU workflow |
| MOU public link | `GET /mou/{uuid}`, `POST /api/public/mous/{uuid}/sign` | Public bearer UUID | Public MOU signature flow; not Koin |
| Dipay | `POST /api/dipay/invoices`, `GET /api/dipay/invoices/{id}/status`, `POST /api/dipay/callback` | User invoice lookup filters by user ID; callback is public provider callback | Legacy QRIS invoice/payment flow and IDR wallet credit |
| Deposit | `POST /api/deposits` | User session; own user ID | Legacy deposit request/proof flow |
| Withdrawal | `POST /api/withdrawals` | User session; own user ID | Legacy withdrawal request |
| Exchange | `POST /api/exchange` | User session; source wallet is the authenticated user | Legacy asset exchange with idempotency |
| Trading | `GET /api/trading/positions`, `POST /api/trading/open`, `POST /api/trading/positions/{id}/close` | User session; positions query filtered by user ID | Opens legacy LONG/SHORT positions by locking USDT; close endpoint is currently blocked pending Admin settlement |
| Admin trading | `GET /api/admin/trades`, `POST /api/admin/trades/{id}/settle` | Admin role | Admin-entered P/L settlement of legacy USDT position |
| Admin overview/account | `GET /api/admin/overview`, `GET /api/admin/accounts`, `GET /api/admin/users`, `POST /api/admin/users/{id}/status` | Admin role | Legacy User/account management |
| Admin deposit/withdrawal | `GET /api/admin/deposits`, `GET /api/admin/withdrawals`, proof and approve/reject routes | Admin role | Legacy cash request review/proof storage |
| Admin wallet | `GET /api/admin/positions`, `POST /api/admin/wallet/adjust` | Admin role | Legacy position view and wallet adjustment with idempotency/audit |
| Admin MOU/invite/audit | `/api/admin/mous*`, `/api/admin/invites`, `GET /api/admin/audit` | Admin role | Legacy Admin operations |
| Owner activity/system | `GET /api/owner/wallets`, `GET /api/owner/activity`, `GET/POST /api/owner/system`, `GET /api/owner/audit` | Owner role | Legacy balance audit, event history and global pause |
| Owner Admin management | `GET/POST /api/owner/admins`, `DELETE /api/owner/admins/{id}` | Owner role | Managed Admin account lifecycle |
| Owner proof access | `GET /api/owner/deposits/{id}/proof`, `GET /api/owner/withdrawals/{id}/proof` | Owner role | Legacy payment proof review |

### 5.1 Legacy API invariants and cautions

- The server rewrites `/api/trade/open` to `/api/trading/open`.
- Idempotency helpers exist and are used by several legacy balance-changing operations, including Dipay invoice, exchange, trading open, Admin settlement and Admin wallet adjustment. Not every legacy endpoint uses the same idempotency contract.
- Trading open checks fresh market data, locks USDT, creates a LONG/SHORT `positions` row, writes USDT ledger entries, notification, audit and idempotency completion.
- Admin settlement accepts an Admin-supplied `profitLoss` value and changes the legacy USDT wallet/ledger. This is not the Koin outcome engine.
- Deposit/withdrawal, QRIS/Dipay, USDT/IDR, BTC/ETH and exchange code is still live in the Worker source and must be treated as legacy routes, not as Koin services.
- The current Admin UI has Winrate Control/Analytics prototype panels, fixture metrics and disabled save/apply controls. No server-side Winrate API route is present.
- No Koin round, Koin balance, Koin ledger, policy, policy snapshot or Koin outcome endpoint is present in `src/index.js`.

## 6. Database dependency snapshot

Production D1 `biner-db` is bound to the existing Worker. Read-only inspection found 19 tables and applied migration history through `0022_dipay_qris_invoices.sql` (22 migration files). Relevant existing tables include:

- Identity/session: `users`, `auth_identities`, `sessions`, `auth_attempts`, `owner_guard`.
- Legacy balances: `wallets`, `ledger`, `idempotency_requests`.
- Legacy operations: `positions`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`.
- Supporting operations: `audit_logs`, `user_notifications`, `system_control`, `mou_documents`, `invite_codes`, `trade_open_rate_limits`.

The active `wallets` table is keyed by `(user_id, asset)`; the `ledger` table records `asset`, event type and available/locked deltas. `positions` is a LONG/SHORT contract table. No Koin-specific table or Admin Winrate policy table was found. The production schema was inspected read-only; no production migration or data mutation was made.

## 7. Baseline regression tests

| Test | Coverage | Limitation |
|---|---|---|
| `tests/public-landing-regression.test.mjs` | Public landing markup/assets, route entry links, shared shell, ticker and content structure | Source/markup assertions; not visual pixel comparison |
| `tests/role-isolation.test.mjs` | Separate User/Admin/Owner session-cookie boundary on protected routes | FakeD1 fixture, not real credentials |
| `tests/auth-runtime.test.mjs` | Registration, User login, Admin/Owner session creation | FakeD1 fixture |
| `tests/auth-registration-regression.test.mjs` | Registration and legacy invite-code contract | Source assertions |
| `tests/member-koin-ui.test.mjs` | Nine Koin Member screens, navigation, non-cash disclosure and local-only controls | Confirms UI-only state; does not prove backend |
| `tests/stage1-visual-first.test.mjs` | Admin Winrate visual structure and disabled apply/save controls | Fixture/prototype only |
| `tests/admin-settlement-runtime.test.mjs` | Legacy Admin settlement lifecycle and idempotency | Tests legacy USDT position behavior, not Koin |

This PR adds a public Worker-route runtime smoke test and dependency-map assertions. They use isolated in-memory/fake database behavior and do not sign in to production accounts or alter production data.

## 8. Gate 0 findings

| Finding | Severity | Evidence | Consequence |
|---|---|---|---|
| User startup still requests legacy wallet, transaction and position APIs | High | `refresh()` in `src/ui.js` | Koin backend replacement must address startup dependencies before legacy route retirement |
| Legacy deposit, withdrawal, QRIS/Dipay, exchange, USDT trading and Admin P/L settlement routes remain active | Critical | `routeApi()` and Admin settlement handlers in `src/index.js` | They must be isolated/retired under change control before any claim that old cash/trading paths are gone |
| Owner login secrets absent from active Worker version metadata; owner_guard has no initialized row | High | Active Worker version bindings + read-only D1 query | Owner provisioning/login is not proven ready |
| Koin UI screens are local-only; no Koin route/schema/outcome engine exists | Critical | `memberKoin*View`, route inventory, D1 schema | No round or Koin mutation can be proven |
| Admin Winrate controls are preview-only; no policy persistence/API | Critical | `adminStage1Panels()`, route inventory | Global/Per User policy is not enforceable by server today |
| Public shell is shared between landing/legal pages and application CSS is bundled in `src/ui.js` | Medium | `src/public-shell.js`, `src/ui.js`, `src/legal-pages.js` | Every shared-shell change needs public-route regression |

## 9. Baseline decision

**Gate 0: NO-GO** for Koin schema/provisioning, ledger mutation, round creation/settlement, and outcome-engine activation.

The source map, auth dependency map, route ownership map, legacy API inventory and public route smoke baseline are now recorded. GO remains blocked until Koin-specific backend contracts and outcome/ledger invariants are implemented and proven, old financial/trading paths are isolated under the approved migration plan, account A/B isolation is tested on the actual Koin endpoints, and live visual comparison is recorded for the public pages.
