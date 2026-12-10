# Worker API Inventory

**Source:** `src/index.js` at main SHA `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`.  
**Scope:** route branches and authentication/role gates inspected. This is a source inventory, not a live request/response capture.

## Routing and identity enforcement

1. Request path/method are read in `routeApi()`.
2. Public auth endpoints are dispatched before the shared protected-route block.
3. Protected route cookie name is chosen by prefix: Admin uses `biner_admin_session`, Owner uses `biner_owner_session`, other protected paths use `biner_session`.
4. `requireUser()` resolves a session token hash to a user row and requires active session and active user.
5. All paths starting `/api/admin/` or `/api/owner/` pass through role checks; Admin and Owner role sets are separate.
6. Member wallet/transactions/profile/notifications queries inspected use `user.id` derived from session in SQL `WHERE user_id=?`. No client-supplied user_id is used for those inspected reads.
7. Full A/B resource-ID tampering tests for every endpoint have not been executed. Global statement “all endpoints safe against ID tampering” is NOT established.

## Public/auth endpoints

| Method + path | Gate / behavior |
|---|---|
| GET `/api/health` | Public health; checks DB connectivity, reports SANDBOX_TRADING and realExecution false. |
| GET `/api/config` | Public config. |
| GET `/api/market` | Public market snapshot; optional `symbol`/interval and `rates=exchange` branches. |
| GET `/api/auth/google/start` | Google OAuth start. |
| GET `/api/auth/google/callback` | Google OAuth callback. |
| POST `/api/auth/register` | Public registration with IP auth throttling. |
| POST `/api/auth/login` | Public login with auth throttling. |
| POST `/api/auth/logout` | Member session logout. |
| GET `/api/auth/me` | Current authenticated Member identity. |
| GET/POST `/api/admin/login` | Dedicated Admin login surface/session. |
| POST `/api/admin/logout` | Admin logout. |
| GET/POST `/api/owner/login` | Dedicated Owner login surface/session. |
| POST `/api/owner/logout` | Owner logout. |
| POST `/api/public/mous/:uuid/sign` | Public MOU signature workflow; validates fields/image and updates MOU. |
| POST `/api/dipay/callback` | Provider callback is dispatched before regular session routing. |

## Authenticated Member endpoints

| Method + path | Authorization/data ownership | Notes |
|---|---|---|
| POST `/api/dipay/invoices` | Member session | Creates provider invoice; not part of Koin-only product scope. |
| GET `/api/dipay/invoices/:id/status` | Member session and query binds invoice ID + session `user.id` | Ownership check in SQL. |
| PATCH `/api/profile` | Session user | Updates own display name. |
| POST `/api/profile/password` | Session user | Verifies current password, changes password, revokes old sessions and issues a new session. |
| GET `/api/wallet` | Session user in wallet query | Legacy assets and IDR valuation; not a Koin API. |
| GET `/api/transactions` | Session user in each source query | Aggregates old ledger, deposit, withdrawal, exchange and positions. |
| GET `/api/mous` | Session user; role user | Own MOU documents. |
| POST `/api/mous/:id/sign` | Session user; SQL binds ID and `user.id` | Own MOU signature. |
| GET `/api/notifications` | Session user | Own notification list/unread count. |
| POST `/api/notifications` | Session user | Mark own notification(s) as read. |
| POST `/api/deposits` | Session user | Legacy IDR deposit request and proof. |
| POST `/api/withdrawals` | Session user | Legacy IDR withdrawal request and wallet hold. |
| POST `/api/exchange` | Session user | Legacy asset/IDR exchange with wallet and ledger changes. |
| GET `/api/trading/positions` | Session user; SQL filters by `user.id` | Legacy LONG/SHORT positions. |
| POST `/api/trading/open` and alias `/api/trade/open` | Session user | Legacy LONG/SHORT order creation; rate limit and idempotency. |
| POST `/api/trading/positions/:id/close` | Session required | Current handler returns 403 `ADMIN_SETTLEMENT_REQUIRED`; no client settlement. |

## Admin-only endpoints

All `/api/admin/*` paths require `role='admin'` through `requireRole()`.

- GET `/api/admin/trades`: lists OPEN legacy positions.
- POST `/api/admin/trades/:id/settle`: manually settles legacy position using Admin-supplied profitLoss, with idempotency, D1 batch, wallet/ledger update, notification and audit.
- GET `/api/admin/mous`; POST `/api/admin/mous`; GET `/api/admin/mous/:id`; POST `/api/admin/mous/:id/acknowledge`.
- GET `/api/admin/overview`.
- GET `/api/admin/accounts`.
- GET `/api/admin/users`; POST `/api/admin/users/:id/status`.
- GET `/api/admin/deposits`; GET `/api/admin/deposits/:id/proof`; POST `/api/admin/deposits/:id/approve`; POST `/api/admin/deposits/:id/reject`.
- GET `/api/admin/withdrawals`; POST `/api/admin/withdrawals/:id/proof`; POST `/api/admin/withdrawals/:id/approve`; POST `/api/admin/withdrawals/:id/reject`.
- GET `/api/admin/positions`.
- POST `/api/admin/wallet/adjust`: legacy wallet adjustment and ledger record.
- GET/POST `/api/admin/invites`; POST is locked/returns forbidden.
- GET `/api/admin/audit`.

## Owner-only endpoints

All `/api/owner/*` paths require `role='owner'`.

- POST `/api/owner/bootstrap`: one-time bootstrap flow depends on `BINER_BOOTSTRAP_KEY` and `owner_guard`.
- GET `/api/owner/wallets`: legacy wallet rows reconciled against ledger aggregate.
- GET `/api/owner/activity`: approved legacy deposits/withdrawals and related audit context.
- GET `/api/owner/deposits/:id/proof`.
- GET `/api/owner/withdrawals/:id/proof`.
- GET/POST `/api/owner/admins`; DELETE `/api/owner/admins/:id`.
- GET/POST `/api/owner/system`: global pause/resume.
- GET `/api/owner/audit`.

## Koin API mapping

| Required Koin behavior | Current route/source finding |
|---|---|
| Create round | No Koin-specific create-round endpoint found in `src/index.js`. |
| List active rounds | No Koin-round endpoint found. |
| Round history | No Koin-round/log endpoint found. |
| Result retrieval | No Koin-result endpoint found. |
| Koin balance | No Koin balance endpoint/table found. |
| Koin ledger/reservation | No Koin ledger API or reservation table found. |
| Effective Admin winrate | No Global/Per User effective-policy read endpoint found. |
| Admin policy write/version | No active Koin policy route identified. |
| Round outcome/settlement | No Koin outcome engine identified. |
| Technical recovery/reconciliation | Legacy idempotency infrastructure exists; Koin technical-state recovery is BELUM DIKETAHUI. |

## Schema/validation/retry/security facts and gaps

- Legacy balance-changing calls generally require `Idempotency-Key` through `beginIdempotency()`, validates 16–128 characters and request payload hash.
- Completed idempotent requests replay stored responses; a conflicting payload returns 409; PROCESSING collision returns 409.
- Legacy trading-open rate limit is 30 requests per user per 60 seconds.
- Legacy market-data calls have request timeouts/fallback logic documented in MARKET_REFERENCE_AUDIT.
- Error examples include `UNAUTHENTICATED`, `FORBIDDEN`, `MISSING_IDEMPOTENCY_KEY`, `INVALID_IDEMPOTENCY_KEY`, `IDEMPOTENCY_KEY_REUSED`, `IDEMPOTENCY_IN_PROGRESS`, `TRADE_RATE_LIMITED`, `STALE_MARKET_DATA`, and `ADMIN_SETTLEMENT_REQUIRED`.
- Full request/response JSON schemas for every endpoint, CORS policy and external consumers (other apps/clients) are BELUM DIKETAHUI from this pass.
- Current Admin manual settlement is a legacy economic-asset path. It must not be reused as Koin outcome logic.


## Additional source-level contract inspection — Admin and Owner routes (main src/index.js lines 1492–2096)

### Owner bootstrap and shared role gate
- `POST /api/owner/bootstrap` (lines 1492–1503): returns `OWNER_LOGIN_SEPARATE` if `OWNER_USERNAME` and `OWNER_PASSWORD` are configured; otherwise requires a logged-in Member session, checks `BINER_BOOTSTRAP_KEY` against `body.bootstrapKey` (minimum supplied length 32), inserts the one-time `owner_guard`, then updates the current session user to role `owner` and writes audit. Errors include `OWNER_LOGIN_SEPARATE`, `INVALID_BOOTSTRAP_KEY`, and `OWNER_ALREADY_INITIALIZED`. No bootstrap was attempted. Live bindings inspected this run did not list Owner credentials or bootstrap key, and D1 has no Owner/guard row.
- The common `/api/admin/*` and `/api/owner/*` prefix block enforces Admin-only and Owner-only roles respectively before route dispatch (around lines 1505 onward). Several handlers repeat the corresponding role check.
- `GET /api/owner/wallets` joins wallets and ledger for all regular users. This is an Owner-wide legacy financial admin view, not a Member Koin balance endpoint.
- `GET /api/owner/activity` supports type all/deposit/withdraw, limit 1–100, offset 0–100000, optional date/search filters; exact full query schema and all response fields are in the handler but not transcribed here (lines 1510–1601).

### Admin legacy trade and account controls
- `GET /api/admin/trades` lists OPEN legacy positions (lines 1601–1610).
- `POST /api/admin/trades/:id/settle` accepts Admin-provided numeric `profitLoss` plus optional note, validates an OPEN position and locked margin, and runs D1 batch updates to position, wallet, ledger, notification, idempotency result and audit (lines 1611–1690). This is legacy USDT trading settlement, not Koin MENANG/KALAH logic.
- `GET /api/admin/overview`, `/accounts`, `/users`, `/deposits`, `/withdrawals`, `/positions`, and `/audit` are Admin-scoped legacy dashboard reads (lines 1751–1900, 2015–2096).
- Deposit approve/reject is `POST /api/admin/deposits/:id/(approve|reject)`; it only processes PENDING requests and blocks manual approval for DIPAY_QRIS records. Approval batches request status, wallet credit, ledger, user verification, and audit (source lines approx. 1850–1900).
- Withdrawal proof attachment is `POST /api/admin/withdrawals/:id/proof`; it accepts a valid JPG/PNG/WEBP data URL within the size limit and only attaches to APPROVED withdrawal records. Proof read is GET. Approve/reject paths operate legacy wallet locks and ledger (source lines approx. 1880–1980).
- `POST /api/admin/wallet/adjust` accepts `userId`, asset (defaults USDT), amount, direction ADD/SUBTRACT, and note (minimum 5 characters); uses Admin session actor for idempotency, updates target wallet, writes ledger and audit in an idempotent batch (lines 1935–1975). The client-supplied `userId` is an intentional Admin target selector under Admin role, not proof of Member self-ownership. It is a legacy economic-wallet control and must not be used for Koin.
- `POST /api/admin/users/:id/status` validates UUID and status ACTIVE/FROZEN; only modifies a target with role user and rejects self/other Admin or Owner targets (lines 1975–1985).
- `POST /api/admin/invites` is intentionally locked and returns 403 `INVITATION_WHITELIST_LOCKED` (lines 1985–1995).
- `POST /api/owner/admins` validates username 3–40 chars [A-Za-z0-9_.-] and password 10–128 chars, then creates an Admin account. `DELETE /api/owner/admins/:id` only closes Admin accounts and prevents closing the last active Admin; it removes their sessions (lines 1995–2055).
- `GET/POST /api/owner/system` reads/sets global system pause; a pause requires reason length at least 5 and writes audit. This is the legacy system-wide pause, not a Koin Admin Winrate GLOBAL policy (lines 2055–2075).
- Admin audit GET is scoped to own Admin activity plus Admin actors; Owner audit GET reads global audit logs (lines 2075–2096).

### Confirmed gaps
- Koin create/list-active/history/result/balance/policy/outcome/settlement routes remain absent from inspected `src/index.js`.
- Full JSON request/response schemas, external API clients, every field validation and live CORS behavior remain BELUM DIKETAHUI where not explicitly recorded above. Do not infer them from UI or route names.
- These are source inspection findings only; no authenticated Admin/Owner write endpoint was invoked.


## Additional public auth, session and pause behavior — source review

- `POST /api/auth/register`: public; reads phone, optional email, password and displayName. Phone normalized and must match Indonesian format 0 plus 9–15 digits; optional email is validated; display name 2–120 characters; password 6–128 characters. IP-based registration attempts are checked before processing, and the request creates a user, zero-balance legacy wallet rows for configured legacy ASSETS, audit row and Member session (src/index.js lines 990–1028).
- `POST /api/auth/login`: public; accepts identifier/email/phone plus password, validates active user and password, applies IP+identifier throttling, then creates Member session and writes audit (lines 1029–1065).
- `GET /api/auth/me` returns current Member session identity; `POST /api/auth/logout` deletes the token-hash session and clears cookie.
- `GET/POST /api/admin/login` and `GET/POST /api/owner/login` use separate control-login identities/cookies. Control login is rate-limited. Owner POST login returns 503 `CONTROL_LOGIN_NOT_CONFIGURED` when Owner secret credentials are absent; Admin uses configured Admin credentials or managed Admin accounts (src/index.js lines 520–590 and 1065–1120). The live Worker settings inspection this run did not show Owner credentials.
- Session cookies are `HttpOnly; Secure`; Member and Admin use SameSite=Lax, Owner uses SameSite=Strict. Source defaults Member session lifetime to 7 days; Admin control login uses 2 hours and Owner 4 hours (sessionCookie/sessionForUser and controlLogin).
- Authentication throttling uses `auth_attempts`; the implementation blocks a key for 15 minutes after 8 failed attempts in the active window. The exact registration/login/control-login keys are IP-based, with Member login also including identifier (src/index.js lines 520–570 and 990–1080).
- Global legacy application pause reads `system_control` before route dispatch and returns 503 `SYSTEM_PAUSED` for non-GET requests except login/logout and Owner resume; while paused it also blocks non-Owner GET requests (routeApi around lines 940–960). This is the existing application-wide Owner pause, not the ZIP-required Admin Winrate GLOBAL pause.
- The response helper attaches nosniff, Referrer-Policy, X-Frame-Options and Permissions-Policy headers. This helper snippet does not establish the complete CORS policy; Access-Control-Allow-Origin/credentials/preflight behavior remains BELUM DIKETAHUI.
- Public Dipay callback is dispatched before session enforcement. The callback is an external provider consumer. Other external consumers and complete CORS/preflight contract remain BELUM DIKETAHUI.
- Legacy Member registration currently creates zeroed wallets for the legacy asset list, while the ZIP forbids production Koin fixture balances. This is evidence of legacy wallet model only, not an approved Koin provisioning rule.


## Product-scope conflict: legacy economic transaction routes remain in source

Source review confirms these authenticated legacy routes remain implemented in `src/index.js`:
- `POST /api/deposits`: accepts IDR deposits with proof/bank details and creates a pending deposit request; this is an economic-money workflow.
- `POST /api/withdrawals`: accepts IDR withdrawal requests and holds legacy IDR wallet balance; this is a cash withdrawal workflow.
- `POST /api/exchange`: exchanges IDR and legacy assets using external market/reference rates; writes wallet, exchange and ledger records.
- `POST /api/trading/open` (plus alias `/api/trade/open`): opens LONG/SHORT asset positions using market price and USDT margin.
- `POST /api/dipay/invoices` and `GET /api/dipay/invoices/:id/status`: Dipay QRIS invoice integration. Live Worker settings did not show Dipay provider credentials; provider readiness remains NOT CONFIGURED in inspected settings. Public `POST /api/dipay/callback` remains routed to provider callback handler.
- Admin also retains legacy manual position settlement and wallet adjustment routes documented above.

These handlers are present in source and behind Member/Admin session gates; production invocation/reachability was not tested. Their presence is a critical scope mismatch with the final ZIP (non-cash Koin only, no deposit, withdrawal, exchange, QRIS/payment/invoice, or live trading). Keep this mismatch in the Gate 0 blocker register. No endpoint was called, no wallet/ledger data was mutated, and no route was disabled in Gate 0. The required remediation must be handled in the approved implementation sequence after Gate 0 and before product release, while preserving public/auth pages.
