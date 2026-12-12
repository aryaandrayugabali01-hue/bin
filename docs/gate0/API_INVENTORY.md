## Run 11 — privileged route and external-consumer mapping — 2026-12-12T00:35:34.387+07:00

Source baseline: current main src/index.js blob 3404333204784e93bfa5aaba4bcc00dd12041dae; src/ui.js blob 69928dc7dc539207d15e042b90d11c15574256d0; src/mou-template.js blob d2d9c9a76749d58d5f04aab6c5924144733cbbe1.

### UI and external consumer evidence

- The Member/Admin/Owner SPA uses the same-origin API helper at src/ui.js:3378: fetch(path, { credentials: 'include' }); mapped calls include /api/market, /api/wallet, /api/admin/overview, /api/admin/trades, /api/owner/activity, /api/owner/system, /api/owner/admins, MOU, Dipay, notifications, withdrawals, exchange and trading routes. This proves an in-repository same-origin consumer, not the complete set of callers.
- The public MOU signing page has a second same-origin client at src/mou-template.js:2, which POSTs /api/public/mous/:uuid/sign using same-origin credentials.
- Source-defined external integrations are Google OAuth, the Dipay callback/webhook, market-data providers Kraken/Binance/CoinGecko, and Google Fonts for the MOU document. These are provider/callback integrations, not proof of all clients calling the public API.
- GitHub code search across the connected owner account's indexed default branches returned zero hits for biner.my.id, api/koin, and the Worker hostname. Search coverage is not exhaustive and does not include arbitrary HTTP callers, unindexed/private repositories, mobile clients or third-party integrations. External consumer identity/contract therefore remains BELUM DIKETAHUI.
- Cloudflare Worker architecture confirms the custom-domain and workers.dev HTTP entry points and no named incoming service binding. This cannot identify arbitrary HTTP clients or prove that no external caller exists.

### Admin/Owner route-level scope (source inspection)

- src/index.js:1092 selects distinct session cookies for Admin and Owner namespaces; src/index.js:1506-1507 applies the Admin-vs-Owner role gate to the namespace.
- Owner global routes: GET /api/owner/wallets (1508+) reads all User wallet rows and compares materialized wallet values to ledger aggregates; GET /api/owner/activity (1537+) reads approved deposit/withdrawal history with bounded type/date/search/pagination filters; GET/POST /api/owner/system (2005-2006) controls the singleton global pause; GET/POST /api/owner/admins (1968-1973) lists/creates Admin accounts; DELETE /api/owner/admins/:id checks target role and protects the last active Admin; GET /api/owner/audit reads the global audit trail; proof routes are Owner-only and address approved records by path ID.
- Admin global routes include GET /api/admin/trades, POST /api/admin/trades/:id/settle, MOU list/create/detail/acknowledge, overview/accounts/users, deposit/withdrawal review and proof, positions, invites, audit and wallet adjustment. These are global Admin operations, not Member self-service.
- POST /api/admin/trades/:id/settle obtains the target position.user_id from the database row selected by the path ID; the request body supplies P/L and note, not a free target user ID. Idempotency and D1 batch conditions are implemented in this legacy economic-asset path.
- POST /api/admin/users/:id/status (line 1958) resolves the target from the path, rejects self-targeting and non-User roles, and only accepts ACTIVE/FROZEN.
- POST /api/admin/wallet/adjust (lines 1922-1935) is a privileged legacy economic-wallet operation: actor is the session Admin, but target userId is supplied in the body. The handler validates asset, amount/direction and reason, then writes wallet/ledger/idempotency/audit as a batch. No target-role filter is visible in this handler; a synthetic QA test must establish intended target eligibility. This endpoint must not be reused for Koin provisioning or outcome control.
- Member ownership remains session-derived: currentUser() and requireUser() at src/index.js:239-260 resolve the session record; Member route queries use user.id. Koin APIs and their owner enforcement are absent from production main.

### Gate 0 API decision

API inventory is more complete at source level, but external caller identity, complete live response/error contracts, and authenticated route-level QA remain BELUM DIKETAHUI. No Koin API exists on main. API row remains PARTIAL / Gate 0 NO-GO.

---

## Current execution refresh — 2026-12-11

- Current main `src/index.js` blob `340433...` remains the deployed source baseline (deployment run #432 used commit `e11a6a5...`, which changed docs only). Main exposes legacy health/config/market, auth, Member, Admin, Owner, MOU, Dipay, wallet, exchange, and trading endpoints. No `/api/koin/*`, round, Koin ledger, policy, batch, or Admin Winrate persistence endpoint exists on main.
- Public/auth entry points include `GET /api/health`, `GET /api/config`, `GET /api/market`, `POST /api/dipay/callback`, `GET /auth/google/start`, `GET /auth/google/callback`, `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/admin/login`, and `POST /api/owner/login`. Member endpoints include profile/password, wallet, transactions, MOU, notifications, deposits, Dipay invoices/status, withdrawals, exchange, and trading positions/open/close. Admin endpoints cover trades/settlement, MOU, overview/accounts/users, deposit/withdrawal review, positions, wallet adjustment, invites, and audit. Owner endpoints cover bootstrap, wallets/activity, proof reads, Admin management, system control, and audit.
- Member route queries bind `user.id` from the authenticated server session; user-supplied `user_id` is not used as the owner for wallet/history/profile. Admin/Owner namespaces select distinct cookies and enforce role checks. PR #32 adds synthetic A/B tests for wallets, ledger/transactions, notifications, MOU, positions, profile updates, foreign resource IDs, and role namespace rejection; CI #426 passed.
- Production Owner bootstrap defect is confirmed: main selects `biner_owner_session` for every `/api/owner/*` path before the bootstrap handler, so a normal Member session cannot reach first-time promotion. PR #32 corrects this, restricts to active Member, uses an atomic D1 batch, writes audit/session together, and issues a distinct HttpOnly/Secure/Strict Owner cookie. PR #32 is draft and undeployed. Production currently has no Owner user, zero `owner_guard` rows, and no Owner/bootstrap secret binding.
- Auth rate limit: 8 failed attempts per 900 seconds. Legacy trade-open limit: 30 attempts per user per 60 seconds. Idempotency keys are 16–128 characters; duplicate completed requests replay, conflicting payloads return 409, and processing requests return 409. No general API rate limiter or stale PROCESSING recovery was found.
- No explicit `OPTIONS` route or `Access-Control-Allow-Origin` header is implemented; PR #32 read-only production preflight test passed by confirming no ACAO header. Security headers include CSP, X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy, and API no-store behavior.
- Legacy deposit/withdrawal/Dipay/exchange/trading routes still exist in production source. Dipay secrets are not bound and the integration is not configured. These are legacy surfaces outside the current non-cash Koin scope and must be accounted for in later acceptance; no endpoint was changed in Gate 0.
- Full per-endpoint JSON schema/error matrix and external consumers beyond same-origin UI, Google OAuth, Dipay callback, market providers, and public MOU links remain partially documented; unknown consumers stay BELUM DIKETAHUI.


---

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
| GET `/auth/google/start` | Google OAuth start. |
| GET `/auth/google/callback` | Google OAuth callback. |
| POST `/api/auth/register` | Public registration with IP auth throttling. |
| POST `/api/auth/login` | Public login with auth throttling. |
| POST `/api/auth/logout` | Member session logout. |
| GET `/api/auth/me` | Current authenticated Member identity. |
| POST `/api/admin/login` | Dedicated Admin login surface/session. |
| POST `/api/admin/logout` | Admin logout. |
| POST `/api/owner/login` | Dedicated Owner login surface/session. |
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
- GET `/api/admin/withdrawals`; GET `/api/admin/withdrawals/:id/proof` reads approved payout proof; POST `/api/admin/withdrawals/:id/proof` uploads payout proof; POST `/api/admin/withdrawals/:id/approve`; POST `/api/admin/withdrawals/:id/reject`.
- GET `/api/admin/positions`.
- POST `/api/admin/wallet/adjust`: legacy wallet adjustment and ledger record.
- GET/POST `/api/admin/invites`; POST is locked/returns forbidden.
- GET `/api/admin/audit`.

## Owner-only endpoints

All `/api/owner/*` paths require `role='owner'`.

- POST `/api/owner/bootstrap`: on production main the shared prefix selects `biner_owner_session` before this handler, so a normal Member cookie cannot bootstrap the first Owner. The handler also requires `BINER_BOOTSTRAP_KEY` and `owner_guard`; PR #32 fixes the cookie selection and creates a separate Owner session.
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
- `POST /api/owner/bootstrap` (handler around lines 1492–1503): production main first selects `biner_owner_session` for `/api/owner/*`, so the Member-session bootstrap branch is unreachable through the normal Member cookie. The handler also checks `OWNER_USERNAME`/`OWNER_PASSWORD`, validates `BINER_BOOTSTRAP_KEY` against `body.bootstrapKey` (minimum 32 characters), and uses `owner_guard`. PR #32 corrects session selection, atomically promotes the first active Member, writes audit/session, and issues a separate Owner cookie. No bootstrap was attempted; live bindings do not list Owner credentials or bootstrap key, and D1 has no Owner/guard row.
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


## Contract refinement — 2026-12-11T05:23:22+07:00

Baseline source: main commit db34a2608b48de7ac52a9d8d8c442a1dfd12feb1. Worker source blob SHA 3404333204784e93bfa5aaba4bcc00dd12041dae (src/index.js); UI source blob SHA 69928dc7dc539207d15e042b90d11c15574256d0 (src/ui.js).

### Router, identity and common behavior

- routeApi normalizes the legacy alias POST /api/trade/open to POST /api/trading/open, then dispatches the Dipay callback, Google OAuth and public MOU signing before the common session gate (src/index.js:905–958).
- The common Member session is resolved by the server from the HttpOnly biner_session cookie. currentUser hashes the token and joins sessions.user_id to users.id, requiring an unexpired session and ACTIVE user (src/index.js:239–256). The client does not supply the acting user ID for Member wallet, transaction, notification, profile or position reads.
- /api/admin/* selects biner_admin_session; /api/owner/* selects biner_owner_session before requireUser (src/index.js:1088–1093). Role-specific routes then use requireRole; wrong-portal and unauthenticated cases have automated coverage.
- fail responses use the standard {ok:false,error:{code,message}} shape; route-level handlers return explicit 400/401/403/404/409/429/503 codes where defined. Unhandled exceptions are converted by the Worker fetch catch to a generic server response (src/index.js:67–76 and 2080–2092).
- Idempotency-Key is mandatory on legacy balance-changing operations, length 16–128, scoped by user ID and operation. The server hashes the normalized payload, replays a COMPLETED response with replayed=true, rejects a changed payload with 409 IDEMPOTENCY_KEY_REUSED, and rejects PROCESSING with 409 IDEMPOTENCY_IN_PROGRESS (src/index.js:300–330). Failed PROCESSING tickets are released; this behavior belongs to the legacy transaction engine and is not evidence of Koin-round recovery.
- Authentication failure throttling is 8 attempts in the active 15-minute window; trade-open rate limit is 30 requests per user in 60 seconds. Registration/login/control-login return 429 RATE_LIMITED; trading open returns 429 TRADE_RATE_LIMITED.
- Legacy balance mutations use D1 batch statements with conditional changes checks. This is not a Koin ledger contract.

### Member endpoint contracts observed in source

| Method and route | Request/query contract | Top-level response or behavior | Server ownership |
|---|---|---|---|
| GET /api/health | None | ok, service, database, mode, realExecution, integrations | Public health read |
| GET /api/config | None | brand, app, assets, leverage options, sandbox, realExecution, integrations | Public configuration |
| GET /api/market | Optional rates=exchange OR symbol and interval | Exchange-rate data; requested market data with tradingMode=SANDBOX; or public snapshot/unavailable state | Public reference data |
| POST /api/auth/register | phone, optional email, password, optional displayName; phone 0 plus 9–15 digits, password 6–128, displayName minimum 2, duplicate phone/email rejected | 201 with user identity and Member session cookie | Creates new user; not a Koin provisioning contract |
| POST /api/auth/login | identifier/email/phone and password | User identity and Member session cookie; 401 INVALID_CREDENTIALS or 429 RATE_LIMITED | Identity selected server-side |
| GET /api/auth/me; POST /api/auth/logout | Session cookie | Current user or 401; logout revokes token-hash session and clears cookie | Session-derived |
| PATCH /api/profile | name, 2–70 characters | ok and display_name | UPDATE users WHERE id=user.id |
| POST /api/profile/password | currentPassword and newPassword, 10–128 characters | ok and replacement Member cookie; existing user sessions revoked | UPDATE/DELETE scoped by user.id |
| GET /api/wallet | None | wallets, totalIdr, valuationComplete, valuationSource, marketSource, marketAvailable, exchangeRateSource | walletRows receives user.id; legacy assets and monetary valuation, not Koin |
| GET /api/transactions | None | transactions array, max 50, assembled from ledger, deposits, withdrawals, exchanges and positions | Every source query filters user_id=user.id |
| GET /api/notifications | unread=true optional; limit 1–100, default 30 | items array and unreadCount | Every query filters user_id=user.id |
| POST /api/notifications | markAllRead=true OR notificationId | marked/count or notificationId/marked; foreign ID returns 404 NOTIFICATION_NOT_FOUND | UPDATE/SELECT include user_id=user.id |
| GET /api/mous; POST /api/mous/:id/sign | Signature route accepts signatureDataUrl PNG data URL, max 450 KB; UUID validated | Documents list or SIGNED result; 404 MOU_NOT_FOUND; 409 MOU_NOT_PENDING/MOU_ALREADY_PROCESSED | Document SELECT and UPDATE include id plus user.id |
| POST /api/deposits | Legacy IDR amount, method, transfer proof and first-deposit bank identity | 201 PENDING deposit request | user.id; idempotency; forbidden by final Koin scope |
| POST /api/withdrawals | Legacy IDR amount and destination; verified bound bank account required | 201 PENDING request; 409 INSUFFICIENT_FUNDS | user.id; locks IDR and writes ledger; forbidden by final scope |
| POST /api/exchange | fromAsset, toAsset and amount | Exchange result | user.id; idempotent D1 batch; forbidden by final scope |
| GET /api/trading/positions; POST /api/trading/open | Open accepts symbol, side LONG/SHORT, hands/quantity and fixed multiplier; 30/minute limit | Positions list or 201 OPEN position; stale quote 503, changed quote 409, insufficient funds 409 | positions and wallet writes scoped to user.id; legacy trading only |
| POST /api/trading/positions/:id/close | Position ID | Always rejected with 403 ADMIN_SETTLEMENT_REQUIRED | Settlement reserved to Admin legacy route |

The wallet response explicitly exposes totalIdr and legacy monetary valuation fields (src/index.js:1132–1168). This is a direct product-scope conflict with the final ZIP, not a Koin balance implementation.

### Admin and Owner contract details

- Admin settlement: POST /api/admin/trades/:id/settle; request includes profitLoss and note, requires Admin role and Idempotency-Key. The server loads the OPEN position and its owner user_id, validates locked margin, then D1-batches position close, wallet release/return, ledger, notification, idempotency completion and audit (src/index.js:1631–1698). It is a legacy Admin-entered P/L workflow, not the approved Koin outcome engine.
- Admin wallet adjustment: POST /api/admin/wallet/adjust; request fields userId, asset, amount, direction and note; requires Admin role and Idempotency-Key. It intentionally targets another User's legacy wallet and writes an economic-asset ledger event (src/index.js:1922–1954). It must not be reused for Koin outcomes.
- Admin user status: POST /api/admin/users/:id/status; only ACTIVE/FROZEN, cannot change own status or non-User roles (src/index.js:1958 onward).
- Owner system: GET/POST /api/owner/system; POST accepts paused and reason (minimum 5 chars when pausing), requires Owner role, and writes system_control plus audit. This is the legacy whole-application pause, not Winrate GLOBAL pause.
- Owner admin management: GET/POST /api/owner/admins and delete-by-ID route require Owner role. Full field-level response schemas for every Admin/Owner listing/proof route are not reproduced here; see source handlers around src/index.js:1700–2009. Any untranscribed field remains BELUM DIKETAHUI.

### Koin API coverage

No Member UI request to a Koin balance, round-create, active-round, result, history, statistics, Koin-ledger or Winrate-policy endpoint was found. The UI api helper uses relative fetch(path) with credentials=include (src/ui.js:3378). Member Koin Arena preview and Admin Winrate save controls remain UI-only; the API call inventory contains no corresponding Koin routes. Consequently create-round, active-round, recovery, settlement, policy snapshot and Koin ownership contracts are **BELUM DIKETAHUI / NOT IMPLEMENTED IN CURRENT SOURCE**.

### CORS, transport and external consumers

- CORS_HEADERS contains X-Content-Type-Options, Referrer-Policy, X-Frame-Options and Permissions-Policy only (src/index.js:54–61). No Access-Control-Allow-Origin, credentials, headers or methods response headers exist in the inspected source.
- No explicit OPTIONS preflight handler or Origin validation was found. The first-party UI calls relative same-origin paths with credentials included. Cross-origin browser API support is not implemented/proven.
- Identified external integration entry points are Google OAuth start/callback and public Dipay callback. The public MOU bearer-link signing endpoint is also externally reachable by link. No other external consumer is identified in this repository; consumers outside the repository and provider-side callback configuration remain BELUM DIKETAHUI.
- Public MOU and Dipay callback routes are dispatched before the common Member/Admin/Owner session gate; their own validation and signatures are route-specific.

### Owner bootstrap route inconsistency

A source-path inconsistency was confirmed:
1. Any /api/owner/* path selects biner_owner_session and calls requireUser before reaching the bootstrap handler (src/index.js:1088–1093).
2. POST /api/owner/bootstrap then checks the bootstrap key and upgrades the current user to Owner, but does not call requireRole in that special handler (src/index.js:1492–1503).
3. A normal Member session is stored/read under biner_session, not biner_owner_session. The standard Member cookie therefore does not satisfy the bootstrap route's selected cookie namespace. The source's current routing does not demonstrate a usable first-Owner bootstrap path.
4. Live Worker binding inventory also lacks OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY. No bootstrap request was sent.

This is a critical source/configuration readiness defect to resolve in an approved post-Gate-0 implementation task. It was not changed or invoked in production.

### Static source assertions executed

Nine bounded assertions against the current main source passed: session-derived Member identity; Owner-cookie selection; bootstrap route ordering; missing explicit bootstrap role guard; bootstrap role update; absence of CORS allow headers; same-origin UI fetch; absence of Koin API paths in Member UI; and absence of separate build/lint/typecheck scripts. Result: 9 passed, 0 failed. These are source assertions, not live endpoint or account-isolation tests.


## Fresh route-dispatch and ownership sweep — 2026-12-11T06:24:41+07:00

Source: `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`, dispatch lines 920–2016; UI helper: `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0`, line 3378.

### Route families confirmed
- Public/no session: GET `/api/health`, `/api/config`, `/api/market`; GET Google OAuth start/callback; POST Dipay callback; POST public MOU bearer signing; Member register/login/me/logout.
- Session-gated Member: POST Dipay invoice; GET invoice status; PATCH profile; POST password; GET wallet/transactions/MOU/notifications; POST MOU sign/notifications/deposits/withdrawals/exchange/trading open; GET positions; POST position close (403 `ADMIN_SETTLEMENT_REQUIRED`). Legacy `/api/trade/open` aliases `/api/trading/open`.
- Admin namespace: GET/POST login, POST logout; GET trades; POST trade settlement; GET/POST MOU, GET MOU detail, POST acknowledge; GET overview/accounts/users/deposits/deposit proof/withdrawals/withdrawal proof/positions/invites/audit; POST withdrawal proof, deposit approve/reject, withdrawal approve/reject, wallet adjustment, user status, invites (403 locked).
- Owner namespace: GET/POST login, POST logout/bootstrap; GET wallets/activity/deposit proof/withdrawal proof/admins/system/audit; POST admins/system; DELETE admin account.
- Shared Admin/Owner dispatch enforces role. Member identity is derived from hashed session token joined to `sessions.user_id` and active users. Inspected Member wallet/profile/password/transactions/notifications/MOU queries use session-derived `user.id`.
- Critical Owner bootstrap mismatch persists: `/api/owner/*` selects `biner_owner_session` before bootstrap; ordinary Member login issues `biner_session`. Bootstrap precedes shared role gate, but the normal Member cookie is not selected. No production bootstrap request was sent.
- No active Worker route for Koin round create/active/history/balance/statistics/winrate policy/outcome settlement exists.
- UI calls relative same-origin fetch with credentials. No CORS allow headers or explicit OPTIONS handler was found; external cross-origin browser API use is unproven.
- Fourteen bounded source assertions passed 14/14. Static assertions are not authenticated endpoint/A-B runtime tests.


## Member ownership contract and QA evidence refresh — 2026-12-11T07:28:58+07:00

Current main Worker source blob SHA: `3404333204784e93bfa5aaba4bcc00dd12041dae`.

- Session identity is resolved from the selected session cookie by token hash, joined through `sessions.user_id → users.id`, and returned only for an active account (`currentUser`, lines 239–256).
- Member wallet reads call `walletRows(env,user.id)`; helper binds the session user ID to `wallets WHERE user_id=?` (lines 352–355, 1132–1134).
- Member transaction history issues separate ledger, deposit, withdrawal, exchange and position queries, each with `WHERE user_id=?` bound to the same session-derived `user.id` (lines 1171–1176).
- Member positions list filters by `user_id=user.id` (line 1399).
- Profile and password changes use `user.id` from the authenticated session; client-supplied target IDs are not used for those Member mutations (lines 1111–1130).
- MOU list/sign uses session user ownership, including conditional update on both document ID and owner ID (lines 1229–1255).
- Notifications list and mutation similarly scope by session user ID (lines 1257–1286).

A/B evidence is now being expanded in PR #31 through a synthetic two-account test fixture. The test covers wallet, transaction/ledger, positions, profile and MOU resource isolation. Check run `149636512875` was still in progress at this report timestamp. Existing notification A/B test remains the only confirmed A/B runtime test on main.

The current UI's startup still references legacy wallet/transaction/position/notification APIs. The PR #31 baseline dependency test also asserts that the current Worker has legacy financial/trading routes and no Koin/Winrate endpoints. No create-round, active-round, Koin-balance, Koin-history, policy or outcome/settlement API exists in the current active source inspected here.

Admin/Owner routes intentionally perform role-gated global monitoring or target-user operations (for example Admin wallet adjustment). Those are not Member self-service APIs; they require separate Admin/Owner authorization and audit review. Their production A/B negative-test matrix remains incomplete.


## A/B test validation result — 2026-12-11T07:35:11+07:00

PR #31 run #346 on commit `613ca5366a4eaa36de8d3dd0fd38f68816775f80` passed the complete suite (384/384). Its synthetic A/B tests verify session ownership for wallet, transaction/ledger history, positions, profile mutation and MOU, with notification A/B coverage retained from the existing suite. These tests confirm the current legacy Member handlers use session-scoped query parameters for the tested resources. They do not establish Koin/round/statistics APIs, which remain absent from current main.

## A/B contract validation and current QA head — 2026-12-11T08:31:36+07:00

PR #31 remains open and unmerged. Its current head is `f01c7bf2e6a7cfff0c2a8165ad7e0d99eb25f4e4`; the last completed regression run is #347 on the immediately preceding head `87b72218a2654d74e298b1b9e8b5fb5b3573c6c5` (384/384 pass, isolated local D1 migration pass, production deploy skipped).

The QA A/B fixture `tests/gate0-account-ownership.test.mjs` confirms the tested legacy Member routes derive owner scope from session-resolved `user.id` for wallet, transaction/ledger history, positions, profile and MOU. Notification ownership is covered by a separate synthetic A/B test. This evidence is limited to those handlers and mocked D1; it does not establish live production behavior or coverage of all Admin/Owner routes.

No active Koin round-create, active-round, Koin-balance, Koin-history, statistics, Admin winrate-policy, outcome, or settlement endpoint was found in the current main `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`. Existing routes remain legacy wallet/IDR/Dipay deposit-withdrawal/exchange/LONG-SHORT trading and Admin position settlement. They are not interchangeable with the final Koin game contract.

The Owner bootstrap route mismatch and missing Owner binding names remain open. CORS/OPTIONS/Origin behavior and external consumers outside the repository remain BELUM DIKETAHUI where not proven by source.

## External public API/page GET status evidence — 2026-12-11T08:34:53+07:00

PR #31 run #348 performed GET-only requests against the production domain. `/api/health`, `/api/config` and `/api/market` each returned HTTP 200 with `application/json`; root, legal aliases, manifest, favicon and login/admin/owner shell paths also returned final HTTP 200. Full status, content-type and redirect evidence is stored in artifact `biner-public-http-smoke-48691295616` (ID `16477380422`).

This validates transport reachability only. The smoke job discarded response bodies; it does not prove API payload contracts, authentication, ownership, or that market data is fresh. No Koin API was discovered by this probe or source inventory.


## Extended ownership regression candidate — 2026-12-11T11:29:29+07:00

A new isolated test file, tests/gate0-extended-ownership.test.mjs, was committed to the existing non-production Owner-fix branch at c81de4bcbf59665c87920cb4b18c1994b7263b39. It tests:
- A/B Member sessions receiving only their own deposit, withdrawal, exchange, ledger and position history through GET /api/transactions.
- Valid Member/Admin/Owner session identities rejected with HTTP 403 when placed in the wrong Admin/Owner namespace, across 12 read/mutation/proof route shapes.

The test uses synthetic in-memory D1 rows only. CI has not yet returned for this new commit; no PASS is claimed. It does not establish all target-ID mutation cases, Koin account/round/ledger ownership, live production auth, CORS/preflight or external consumer behavior. Existing Member A/B tests for wallet, transaction/position history, profile, MOU and notifications remain limited to their documented routes.

Important branch-boundary finding: PR #31 branch qa/gate0-local-d1-migration-check is not a Gate-0-only QA branch. Its current compare against main is 48 commits ahead / 0 behind and includes migrations/0023_koin_engine.sql, changes to src/index.js and src/ui.js, package/source-packing changes, plus QA assets/tests. These are unmerged branch changes, not production state. They are not Gate 0 evidence and must not be merged or deployed before Gate 0 GO. Keep its CI/test evidence clearly separated from the current main baseline.


## Extended ownership test execution — 2026-12-11T11:31:07+07:00

The new synthetic regression file on PR #32 passed in CI run #48713513169: 379 tests total, 379 passed, 0 failed. Its two new tests cover A/B history isolation for deposit, withdrawal, exchange, ledger and position sources, and valid wrong-role rejection across 12 Admin/Owner route shapes. The test is limited to in-memory D1 and does not exercise a production session or every Admin/Owner target mutation. Koin account, balance, round, policy and settlement API contracts remain absent from current main/production.


## Admin/Owner response and validation contract expansion — 2026-12-11T11:32:03+07:00

Source reviewed: main src/index.js lines 1506–2013. The common prefix gate checks Admin role for every /api/admin/* path and Owner role for every /api/owner/* path before route dispatch. Several handlers repeat the check. These are legacy financial/admin contracts, not Koin endpoints.

| Route | Request/query | Response/validation observed |
|---|---|---|
| GET /api/owner/wallets | No query; maximum 2,000 rows | wallets[] includes userId, displayName, phone, asset, available, locked, ledgerAvailable, ledgerLocked, availableDiff, lockedDiff, synchronized, ledgerEntries; summary has users, walletRows, discrepancies. Reconciles legacy wallet materialization against ledger aggregate. |
| GET /api/owner/activity | type=all/deposit/withdraw; limit 1–100 default 50; offset 0–100000; from/to valid YYYY-MM-DD; search <=100 chars | data.items[] includes id/type/amount/status/asset/bank/accountName/destination/proofAvailable/userName/accountNumber/reviewedBy/reviewedAt/reviewNote/createdAt/ledgerReference/ledgerNote/masked userPhone/user and reviewer IP/city/region/country. Also total, limit, offset and deposit/withdrawal summaries. Only APPROVED rows are included in the completed activity query. |
| GET /api/admin/trades | No query | trades[] of OPEN positions, max 300, with formatted margin/quantity. |
| POST /api/admin/trades/:id/settle | profitLoss decimal text (up to 12 integer and 8 fractional digits), note <=180 chars, Idempotency-Key | Returns ok/id/status=CLOSED/margin/profitLoss/returnedBalance. Errors include TRADE_NOT_PENDING 404, TRADE_MARGIN_MISMATCH 409, INSUFFICIENT_SETTLEMENT_BALANCE 400. D1 batch closes position, updates legacy USDT wallet, ledger, notification, idempotency and audit. |
| GET /api/admin/mous | No query; max 100 | documents[]. GET /:uuid returns document or MOU_NOT_FOUND 404. POST creates a pending signature document; documentNumber must match NEX-MOU-YYYYMMDD-XXXXXX and be unique, else INVALID_MOU_NUMBER 400 / MOU_NUMBER_EXISTS 409; response id/status/documentNumber/bodyHash/shareUrl 201. POST /:id/acknowledge returns id/status=SIGNED/adminAcknowledgedAt or INVALID_MOU_ID 400 / MOU_NOT_AWAITING_ADMIN 409. |
| GET /api/admin/overview | No query | stats object: user/frozen counts, open/settled positions, pending/approved deposits and withdrawals, approved IDR amounts and legacy wallet totals. |
| GET /api/admin/accounts | No query; max 300 | accounts[] for Users with non-empty bank account number. |
| GET /api/admin/users | No query; max 200 | users[] with id/phone/display_name/role/status/created_at/is_verified/bank/account fields and latest audit-derived IP/location/time. |
| GET /api/admin/deposits | No query; max 200 | deposits[] with request/reviewer/user/bank fields, formatted amount and proofAvailable. |
| GET /api/admin/withdrawals | No query; max 200 | withdrawals[] with request/reviewer/user/bank fields, formatted amount and proofAvailable. |
| GET /api/admin/positions | No query; max 200 | positions[] with joined User phone/name and position fields. |
| GET /api/admin/deposits/:id/proof | UUID-like ID in path | proofDataUrl or PROOF_NOT_FOUND 404; viewing is audited. |
| POST /api/admin/withdrawals/:id/proof | proofDataUrl image, validated JPG/PNG/WEBP, max 1.35 MB decoded | Only approved withdrawal can receive proof; response id/proofAvailable/uploadedAt or INVALID_WITHDRAWAL_PROOF 400 / WITHDRAWAL_NOT_APPROVED 409. GET same path returns status/proofDataUrl or PROOF_NOT_FOUND 404. |
| POST /api/admin/deposits/:id/(approve|reject) | Optional note; ID in path | Pending deposit only. Dipay-managed invoice is rejected from manual approval with DIPAY_MANAGED_DEPOSIT 409. Approval batch updates request/wallet/ledger/notification/audit; response status APPROVED or REJECTED. |
| POST /api/admin/withdrawals/:id/(approve|reject) | Optional note; ID in path | Pending withdrawal only; checks locked funds. Approval debits locked balance and writes ledger/audit; rejection releases locked balance and writes ledger/audit. Response status and manual-external-payment note. |
| POST /api/admin/wallet/adjust | userId, asset, amount, direction ADD/SUBTRACT, note >=5 chars, Idempotency-Key | Intentional cross-user Admin adjustment of legacy wallet; response is idempotent adjustment result. Updates wallet, ledger, idempotency and audit in one D1 batch. Not suitable for Koin outcomes. |
| POST /api/admin/users/:id/status | status ACTIVE/FROZEN | Rejects malformed ID/status, missing user, self-target and non-User target; errors INVALID_USER_STATUS 400, USER_NOT_FOUND 404, ROLE_CHANGE_FORBIDDEN 403. Response status/changed. |
| GET/POST /api/admin/invites | No body for GET; POST is locked | GET returns invite history, allowedCodes whitelist and invitationManagementLocked=true; POST returns 403 INVITATION_WHITELIST_LOCKED. |
| GET/POST /api/owner/admins; DELETE /api/owner/admins/:id | POST username 3–40 chars [A-Za-z0-9_.-], password 10–128 chars; DELETE target ID | GET returns admins[]. POST returns admin id/username/status/createdAt (201), or INVALID_ADMIN_ID/INVALID_ADMIN_PASSWORD 400 / ADMIN_ID_EXISTS 409. DELETE only targets role=admin; preserves at least one ACTIVE Admin, revokes target sessions and returns CLOSED; errors ADMIN_NOT_FOUND 404, ADMIN_ALREADY_DISABLED/LAST_ACTIVE_ADMIN 409. |
| GET/POST /api/owner/system | POST paused boolean and reason 5–180 chars when pausing | GET returns paused/reason/updatedBy/updatedAt. POST writes legacy whole-app pause and audit; PAUSE_REASON_REQUIRED 400 if missing/short reason. This is not Admin Winrate GLOBAL pause. |
| GET /api/admin/audit; GET /api/owner/audit | No query | Admin receives max 200 logs scoped to self plus Admin actors; Owner receives max 300 global logs. |

Owner proof endpoints are Owner-role global lookups by resource ID and approved status; Admin proof endpoints are Admin-role global lookups. They are not Member self-service resources. Exact external consumer usage and production endpoint behavior remain BELUM DIKETAHUI. Legacy deposit, withdrawal, QRIS/Dipay, IDR/USDT wallet adjustment, exchange and Admin-settled trading routes are an explicit conflict with the final non-cash Koin product boundary and must be excluded/disabled in the approved implementation/release sequence. No route was invoked during this source inspection.


## Public MOU share-link route check — 2026-12-11T05:38:25.768Z (2026-12-11 12:38:25 Asia/Jakarta)

`POST /api/admin/mous` returns a `shareUrl` built from `/mou/` plus the generated document ID (`src/index.js:1734`). The deployed GET route for a synthetic UUID returned 404. Current main's `portalFromPath()` (`src/ui.js:3369`) has no MOU path branch, and `mouView()` (`src/ui.js:4328`) fetches `/api/mous` for the logged-in Member rather than resolving a public bearer ID. The API therefore advertises a public URL that the deployed app does not serve. This is a proven legacy-route defect and a Gate 0 public/API inventory finding; no code was changed because the approved public/auth surface remains frozen.


## Koin and market endpoint absence/legacy boundary — 2026-12-11T05:39:47.487Z (2026-12-11 12:39:47 Asia/Jakarta)

Current main `src/index.js` has `GET /api/market` (with optional `symbol`/`interval` and `rates=exchange`) but no `/api/koin`, `/api/rounds`, `/api/rounds/active`, `/api/rounds/history`, `/api/rounds/settle`, `/api/admin/winrate`, or policy audit endpoints. Search of the current source blob found no `winrate`, `koin`, `rounds`, `policy_version`, `batch_quota` or `probability` handler tokens; legacy `positions` and `trade-settlement` handlers remain.
`GET /api/market` calls the legacy market snapshot. `GET /api/market?symbol=...&interval=...` calls detailed Binance/Kraken market data. Legacy trade-open handler at `src/index.js:1432-1468` uses live market price to calculate margin and persist entry price. This market endpoint is not a visual-only Koin service and must be isolated from Koin integration.
The Koin UI has no backend fetch calls for rounds, Koin balance, or Admin Winrate. The current Member `refresh()` still fetches legacy `/api/wallet`, `/api/transactions`, `/api/trading/positions`, `/api/notifications`, `/api/auth/me`, and `/api/market`; those are not the final Koin API contract. These facts keep API/ownership and legacy-route isolation open.


## Correction to public MOU share-link finding — 2026-12-11T05:41:04.060Z (2026-12-11 12:41:04 Asia/Jakarta)

Withdraw the earlier statement that `/mou/:uuid` is unhandled. The Worker has a server-side route at `src/index.js` around line 2038 using a UUID regex and `mou_documents` lookup. The route returns a public HTML signing page for PENDING_SIGNATURE, signed confirmation for SIGNED, 410 for inactive, and `MOU_NOT_FOUND` 404 when no row exists. The deployed synthetic UUID returned 404 because `mou_documents` count is 0; this does not prove a defect. `tests/mou-workflow.test.mjs:64` asserts the route source. Positive live bearer-link behavior remains BELUM DIKETAHUI until a QA/local fixture is tested. The previous route-defect claim is superseded.


## Route completeness pass — 2026-12-11T05:42:44.834Z (2026-12-11 12:42:44 Asia/Jakarta)

Parser pass against current main `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae` found 49 literal method/path pairs plus 10 UUID/path regex route families. The existing inventory table uses combined method labels for some rows; the following route pairs were not separately represented and are added here:

| Method + route | Auth / owner source | Behavior |
|---|---|---|
| GET `/api/auth/google/start` | Public auth entry; Google OAuth state/PKCE flow | Starts Google OAuth redirect; external consumer is the browser. |
| GET `/api/auth/google/callback` | OAuth state/session validation | Validates Google callback and creates user session; exact external callback configuration is deployment-dependent. |
| GET `/api/admin/login` | `biner_admin_session` | Session check for Admin; returns authenticated user or 401. |
| POST `/api/admin/logout` | Admin session cookie | Deletes only the supplied Admin session and clears cookie; audit event if session resolves. |
| GET `/api/owner/login` | `biner_owner_session` | Session check for Owner; returns authenticated user or 401. |
| POST `/api/owner/logout` | Owner session cookie | Deletes only the supplied Owner session and clears cookie; audit event if session resolves. |

Current main has no `/api/koin`, `/api/rounds`, `/api/admin/winrate`, policy, batch, or Koin settlement routes. The Worker applies a namespace-wide role guard to `/api/admin/*` and `/api/owner/*` after their login/logout/bootstrap exceptions; Member self-service endpoints derive `user.id` from the server session. Dynamic route families include Dipay status, trading position close, Admin trade settlement, MOU Admin detail, Admin deposit/withdrawal proof and review, Owner Admin deletion, public MOU signing, and public `/mou/:uuid` page handling. External consumers beyond the bundled browser UI/OAuth callback remain BELUM DIKETAHUI.


## Auth lifecycle route details — 2026-12-11T05:45:56.225Z (2026-12-11 12:45:56 Asia/Jakarta)

`POST /api/auth/register` creates an ACTIVE Member and legacy zero-wallet rows (asset list from `ASSETS`) in a D1 batch; no invite code validation is present. `POST /api/auth/login` authenticates by email/phone + password and issues a hashed 7-day session. `POST /api/profile/password` changes an authenticated user's password only; it requires the old password, invalidates that user's other sessions and reissues the current session. No forgot/reset route or recovery-token endpoint was found. Google OAuth start/callback is present; exact provisioning parity and external callback consumers remain BELUM DIKETAHUI. Final per-player Koin provisioning/allocation is not implemented and must follow the package's instruction to use the existing mechanism only after Gate 0.


## Legacy cash/asset mutation endpoints — 2026-12-11T05:48:34.944Z (2026-12-11 12:48:34 Asia/Jakarta)

Current main still exposes mutation-capable legacy routes that conflict with the locked non-cash Koin scope:
- `POST /api/deposits` creates an IDR deposit request.
- `POST /api/withdrawals` creates an IDR withdrawal request.
- `POST /api/exchange` converts between legacy assets and updates `wallets` + `ledger`.
- `POST /api/dipay/invoices`, `GET /api/dipay/invoices/:id/status`, and `POST /api/dipay/callback` implement QRIS invoice/status/webhook processing.
- Admin routes review/approve/reject deposit and withdrawal requests; Owner routes inspect proof and settlement state.
Active Worker v64 secret names do not include `DIPAY_API_KEY` or `DIPAY_SANDBOX_API_KEY`; `dipayIntegrationStatus()` therefore resolves `NOT_CONFIGURED`, and invoice creation returns `DIPAY_CREDENTIALS_MISSING` (503). This does not disable the manual deposit/withdrawal or exchange handlers. Production aggregate counts for deposits, withdrawals and exchanges are 0; all wallets are zero. These routes remain mutation-capable legacy code and must be removed/disabled in the later functional phase before final release. No POST was issued and no production row changed.


## Production GET smoke — 2026-12-11T04:29:26Z

Read-only GitHub Actions run #48713586013 recorded `GET /api/health`, `GET /api/config` and `GET /api/market` as final HTTP 200 with JSON content type. This verifies reachability only; it does not capture response JSON schemas, validation branches, error codes, CORS/preflight, external consumers, rate-limit thresholds or retry semantics. Those remain BELUM DIKETAHUI where not proven by source/tests. Koin-specific balance/round/log/result/policy endpoints remain absent from current main and production.

## Source-level request/response contract pass — public, auth and Member routes

**Source:** `src/index.js` SHA `3404333204784e93bfa5aaba4bcc00dd12041dae`, lines 63–81, 289–349, 542–607, 905–1491, 2019–2093. This is source inspection; no production requests were sent for write methods.

### Public and auth contracts

- `GET /api/health`: no body; returns `{ok,service,database,mode,realExecution,integrations}`. `database` is a `SELECT 1` result; mode is `SANDBOX_TRADING`, `realExecution=false`.
- `GET /api/config`: no body; returns brand/app, asset list, leverage settings, `sandbox=true`, `realExecution=false`, integration status.
- `GET /api/market`: optional `symbol` and `interval` query for a live ticker; `rates=exchange` returns USDT/IDR rate; no query returns market snapshot or an unavailable-but-200 empty snapshot. Provider failures in symbol/rate branches return 503 with provider error code.
- `POST /api/auth/register`: JSON `{phone,email?,password,displayName?}`; phone normalized to Indonesian `0...` format, password 6–128 chars, displayName at least 2 chars. Success 201 `{ok,user}` plus `biner_session` cookie; inserts user, legacy wallet rows and audit log.
- `POST /api/auth/login`: JSON `{identifier|email|phone,password}`; success 200 `{ok,user}` plus Member session cookie; invalid/inactive credentials 401 `INVALID_CREDENTIALS`.
- `POST /api/auth/logout`: no required body; deletes current Member session and expires cookie; returns `{ok:true}`.
- `GET /api/auth/me`: returns `{ok:true,user}` or 401 `UNAUTHENTICATED`.
- `GET /api/admin/login` and `GET /api/owner/login`: return authenticated control user or 401. `POST` variants call `controlLogin` with JSON `{username,password}`. Admin session max age 2h/SameSite=Lax; Owner 4h/SameSite=Strict. Missing Owner credentials returns 503 `CONTROL_LOGIN_NOT_CONFIGURED`.
- `POST /api/public/mous/:uuid/sign`: **unauthenticated public write**. JSON `{signatureDataUrl,investorName,investorPhone,investorAddress,investmentAmount,tenor}`; PNG data URL 100–600,000 chars; name 2–120; phone 8–24 normalized digits; address 5–500; investment amount positive integer IDR; tenor 1–36,500 days. Updates MOU from `PENDING_SIGNATURE` to `SIGNED`, stores personal data/signature/IP/User-Agent and audit log; missing record 404 `MOU_NOT_FOUND`, already processed 409. No `Idempotency-Key` or per-route rate limit found.
- `POST /api/dipay/callback`: public provider callback, raw JSON body max 65,536 chars, requires boolean `sandbox`, verifies `X-Dipay-Signature` against configured provider key using constant-time comparison; handles `invoice.paid`, ignores other events, returns provider-specific 4xx/5xx codes. This is an external callback consumer.

### Authenticated Member contracts

- `PATCH /api/profile`: JSON `{name}`; 2–70 chars; updates only `user.id` from session; returns `{ok,display_name}`.
- `POST /api/profile/password`: JSON `{currentPassword,newPassword}`; new password 10–128 chars; revokes all existing sessions for the session user and issues a new Member cookie.
- `GET /api/wallet`: no body; returns `wallets`, `totalIdr`, `valuationComplete`, valuation/market/exchange-rate sources. It exposes legacy asset balances and IDR valuation; not a Koin contract.
- `GET /api/transactions`: no body; aggregates up to 150 ledger rows, 100 deposit rows, 100 withdrawal rows, 100 exchange rows and 100 positions, then returns latest 50 as `transactions`. Includes legacy cash/asset activity.
- `GET /api/mous`: returns up to 50 documents filtered by session `user.id`.
- `POST /api/mous/:id/sign`: JSON `{signatureDataUrl}`; PNG data URL 100–600,000 chars; SQL binds both MOU ID and session `user.id`; only `PENDING_SIGNATURE` can transition to `SIGNED`.
- `GET /api/notifications`: query `unread=true|false`, `limit` 1–100 (default 30); returns `{ok,items,unreadCount}` filtered by session user.
- `POST /api/notifications`: either `{markAllRead:true}` or `{notificationId}`; updates only rows owned by session user; missing ID 400, foreign/missing row 404 `NOTIFICATION_NOT_FOUND`.
- `POST /api/deposits`: legacy IDR-only request, minimum Rp2,000,000, requires method and valid JPG/PNG/WEBP proof; first request can bind bank details. Requires `Idempotency-Key`; success 201 PENDING.
- `POST /api/withdrawals`: legacy IDR-only request; requires verified/bound bank account and `Idempotency-Key`; atomically moves available units to locked units and creates withdrawal/ledger/audit rows; insufficient balance 409.
- `POST /api/exchange`: legacy IDR↔asset conversion `{fromAsset,toAsset,amount}`; live rate required; `Idempotency-Key`; batch writes wallet, exchange, ledger, idempotency and audit; returns source/target amounts and rate metadata.
- `GET /api/trading/positions`: returns up to 100 positions owned by session user.
- `POST /api/trading/open` (alias `/api/trade/open`): JSON `{symbol,side|direction,quantity,multiplier,expectedPrice?,expectedMargin?}`; supported legacy symbols PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; multiplier 5/10/20/40/80/160; max 30 requests/user/60s; requires fresh market quote and `Idempotency-Key`; locks USDT margin and inserts position/ledger/notification/audit.
- `POST /api/trading/positions/:id/close`: currently always returns 403 `ADMIN_SETTLEMENT_REQUIRED`; Admin settlement is a separate legacy route.
- `POST /api/dipay/invoices` and `GET /api/dipay/invoices/:id/status`: Member session required; create/status external QRIS invoice; status SQL binds invoice ID and session `user.id`.

### Common validation, retry, CORS and security

- `json()` sets `Content-Type: application/json; charset=utf-8` and `Cache-Control: no-store`. Errors use `{ok:false,error:{code,message}}`.
- `readJson()` malformed JSON returns 400 with default code `BAD_REQUEST`.
- `Idempotency-Key` is required for legacy balance-changing operations, 16–128 chars matching `[A-Za-z0-9._:-]`; payload hash is stored. Completed requests replay the saved response, reused key with different payload returns 409 `IDEMPOTENCY_KEY_REUSED`, PROCESSING collision returns 409 `IDEMPOTENCY_IN_PROGRESS`. Failure cleanup deletes PROCESSING tickets; no time-based stale-PROCESSING recovery was found in this source pass.
- Auth lockout is keyed by IP+identifier (Member) or role+IP (Admin/Owner): 8 failed attempts within 15 minutes blocks for 15 minutes; successful auth clears the counter. Legacy trade-open limit is 30/user/60 seconds.
- `CORS_HEADERS` is a misleading identifier: it contains only `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and `Permissions-Policy`. No `Access-Control-Allow-*` headers or explicit `OPTIONS` handler were found. The in-repo UI uses same-origin `fetch` with `credentials:'include'`; cross-origin API support is not established.
- HTML routes set CSP, no-store, frame-ancestors none; session cookies are HttpOnly, Secure and role-specific SameSite.
- In-repository API consumer found: `src/ui.js` helper at line 3378 and UI callers. Google OAuth and Dipay callback are external integrations. Other external API consumers remain BELUM DIKETAHUI.

### Product-scope conflict requiring later approved implementation

Current main still exposes active legacy cash/economic routes: IDR deposit (minimum Rp2,000,000), IDR withdrawal, IDR/asset exchange, Dipay QRIS invoice/callback and Admin wallet adjustment/legacy asset settlement. `GET /api/wallet` returns IDR valuation; `GET /api/transactions` includes deposit/withdrawal/exchange/position history. These are not compliant with the final closed-loop non-cash Koin scope and must not be reused by Koin. No route was changed during Gate 0.

`src/ui.js` contains Koin modal/state handlers (`data-koin-*`) but no `/api/koin/*` request. The current Koin UI controls are local presentation only; no server-side Koin round, balance, ledger, policy or outcome integration exists in main.

## Source-level request/response contract pass — Admin and Owner routes

**Source:** `src/index.js` SHA `3404333204784e93bfa5aaba4bcc00dd12041dae`, lines 1492–2013. All `/api/admin/*` routes are gated by Admin role; all `/api/owner/*` routes are gated by Owner role before endpoint dispatch. This is source inspection only; no privileged production request was sent.

- `POST /api/owner/bootstrap`: Member session required before the Admin/Owner namespace gate. JSON `{bootstrapKey}`; requires `BINER_BOOTSTRAP_KEY` length at least 32 and exact match; `owner_guard` singleton is inserted with `ON CONFLICT DO NOTHING`, then role changes to `owner`. If `OWNER_USERNAME` and `OWNER_PASSWORD` exist, bootstrap returns 403 `OWNER_LOGIN_SEPARATE`; invalid key 403 `INVALID_BOOTSTRAP_KEY`; existing owner guard 409 `OWNER_ALREADY_INITIALIZED`. Current production Worker has no Owner credential/bootstrap binding and D1 has no Owner/guard row.
- `GET /api/owner/wallets`: Owner only; returns up to 2,000 wallet/ledger rows for Member accounts with user ID, display name, phone, asset, available/locked balances, ledger aggregates, differences and synchronization flag.
- `GET /api/owner/activity`: Owner only; query `type=all|deposit|withdraw`, `limit` 1–100, `offset` 0–100000, `from`/`to` valid ISO dates, `search` max 100. Returns approved deposit/withdrawal items, amount/status/bank/account, masked phone, proof flag, reviewer, ledger references and user/reviewer IP/city/region/country metadata; summary totals are global.
- `GET /api/admin/trades`: Admin only; up to 300 OPEN positions with phone/display name and formatted margin/quantity.
- `POST /api/admin/trades/:id/settle`: Admin only; JSON `{profitLoss,note?}`, P/L decimal up to 12 integer digits and 8 decimal places, note max 180; requires `Idempotency-Key`. Atomic batch closes OPEN position, unlocks USDT margin, updates wallet, inserts `TRADE_SETTLEMENT` ledger, notification and audit log. Returns `{ok,id,status:'CLOSED',margin,profitLoss,returnedBalance}`. Errors include `TRADE_NOT_PENDING`, `TRADE_MARGIN_MISMATCH`, `INSUFFICIENT_SETTLEMENT_BALANCE`. This is legacy Admin-entered economic settlement, not the final server-side Koin outcome engine.
- `GET /api/admin/mous`: Admin only; latest 100 MOU documents; `includeSignature=true` includes full signature data URL. `GET /api/admin/mous/:id` returns a single document. `POST /api/admin/mous` JSON `{documentNumber?}` creates a `PENDING_SIGNATURE` MOU and public bearer `shareUrl`; duplicate document number 409 `MOU_NUMBER_EXISTS`. `POST /api/admin/mous/:id/acknowledge` transitions a signed document once; otherwise 409 `MOU_NOT_AWAITING_ADMIN`.
- `GET /api/admin/overview`: Admin only; global user/verification/frozen/position/deposit/withdrawal/ledger counts and IDR/USDT totals.
- `GET /api/admin/accounts`: Admin only; up to 300 bank-linked accounts with phone, bank, account number/name, IDR/USDT balances and transaction count.
- `GET /api/admin/users`: Admin only; up to 200 users with phone, role/status, bank details, USDT total and latest IP/city/region/country metadata.
- `GET /api/admin/deposits`, `GET /api/admin/withdrawals`: Admin only; up to 200 each with user/bank/status/amount/proof metadata. Proof routes return full `proofDataUrl`; withdrawal proof can be attached only after APPROVED, max 1.35 MB after conversion, with audit log.
- `POST /api/admin/deposits/:id/approve|reject`: Admin only; JSON `{note?}` max 180. Conditional PENDING transition and D1 batch; approval credits wallet, inserts ledger/audit, and may verify account. Dipay QRIS deposits cannot be manually approved (`DIPAY_MANAGED_DEPOSIT`).
- `POST /api/admin/withdrawals/:id/approve|reject`: Admin only; JSON `{note?}`. Approval consumes locked units and writes `WITHDRAWAL_SETTLED`; rejection releases locked units to available and writes `WITHDRAWAL_RELEASE`. External payout is still manual.
- `GET /api/admin/positions`: Admin only; latest 200 positions across users.
- `POST /api/admin/wallet/adjust`: Admin only; JSON `{userId,asset,amount,direction,note}`; valid asset, note at least 5 chars, `Idempotency-Key` required. Idempotent D1 batch updates wallet, inserts ledger `ADMIN_ADJUSTMENT`, completes idempotency record and audit. This is a legacy balance mutation path.
- `POST /api/admin/users/:id/status`: Admin only; JSON `{status:'ACTIVE'|'FROZEN'}`; prevents changing self or non-Member role; writes audit.
- `GET /api/admin/invites`: Admin only; returns invite history and whitelist; `POST /api/admin/invites` is locked with 403 `INVITATION_WHITELIST_LOCKED`.
- `GET /api/admin/audit`: Admin only; up to 200 records scoped to current Admin and Admin actors. `GET /api/owner/audit`: Owner only; up to 300 global audit records.
- `GET /api/owner/admins`: Owner only; lists Admin accounts. `POST /api/owner/admins` JSON `{username,password}`; username 3–40 `[A-Za-z0-9_.-]`, password 10–128; creates managed Admin, 201. `DELETE /api/owner/admins/:id` disables Admin and deletes sessions; prevents disabling the last active Admin (`LAST_ACTIVE_ADMIN`).
- `GET /api/owner/system`: Owner only; returns global pause state/reason/actor/time. `POST /api/owner/system` JSON `{paused,reason?}`; pause requires reason at least 5 chars; updates singleton system control and audit.
- Owner proof routes return full deposit/withdrawal proof data URLs for approved records; all Admin/Owner data endpoints use role-gated namespace plus session-derived `user` object.

### Admin/Owner risks and boundaries

- Admin can manually set legacy trade P/L and adjust Member balances; these are economic asset paths and must never be reused for Koin or the Admin Winrate outcome policy.
- Admin/Owner APIs expose phone, bank account details, IP/geolocation, MOU signature and payment proof data. Access is role-gated, but report files must not contain actual user records.
- The source enforces Admin/Owner namespace role checks centrally and repeats some checks per handler. Production Owner account/credentials remain absent; PR #32 bootstrap repair is not merged or deployed.
- External Admin/Owner API consumers outside `src/ui.js` remain BELUM DIKETAHUI.

## Live CORS preflight probe — 2026-12-11T06:20:35Z (13:20:35 Asia/Jakarta)

Read-only GitHub Actions probe sent `OPTIONS https://biner.my.id/api/health` with `Origin: https://gate0.invalid`, `Access-Control-Request-Method: GET`, and `Access-Control-Request-Headers: content-type`. Result: HTTP **403**, no `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, or `Access-Control-Allow-Headers`; `cf-ray=a682625f8b6bf8be-IAD`. The probe test asserts absence of the allow-origin header and passed.

Combined with source inspection (no explicit OPTIONS branch; `CORS_HEADERS` contains security headers only) and zone setting `browser_check=on`, this indicates cross-origin preflight is not supported through the current edge path. The 403 body/edge rule is not the Worker route response; exact challenge rule remains BELUM DIKETAHUI. Same-origin `src/ui.js` calls are the only in-repo client usage found.

## Fresh active-source and external-consumer recheck — 2026-12-11T13:25:39.485+07:00

Source blobs re-fetched from current `main`:
- `src/index.js`: `3404333204784e93bfa5aaba4bcc00dd12041dae`, 2,096 lines.
- `src/ui.js`: `69928dc7dc539207d15e042b90d11c15574256d0`, 4,949 lines.

A bounded source scan reconfirmed that the active Worker contains no `/api/koin`, `/api/rounds`, `/api/admin/winrate`, `policy_version`, `batch_quota`, `probability` or `winrate` route/engine tokens. The Member UI contains Koin view/event handlers, but the API helper remains same-origin `fetch(path, { credentials: 'include' })`; startup refresh still calls legacy wallet, transactions, trading positions, notifications, auth-me and market endpoints. No Koin balance/round/history/statistics/outcome/policy API call exists in the active UI source.

A connected GitHub code-search sweep for `biner.my.id` and Koin API route terms returned no additional indexed consumer matches. The deployed Worker one-hop architecture scan showed no additional incoming service binding beyond the public entry points already documented. This is not proof about systems outside indexed repositories or provider dashboards: external consumers beyond the bundled browser UI and provider-side callback configuration remain **BELUM DIKETAHUI**. Known external entry points remain Google OAuth start/callback, the public Dipay callback and MOU bearer-link signing.

The GET/OPTIONS-only CORS probe on PR #32 returned HTTP 403 for `OPTIONS /api/health`, with no `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods` or `Access-Control-Allow-Headers`. Source has no explicit OPTIONS handler or CORS allow headers. Cloudflare Browser Check is enabled; the exact edge challenge event/rule remains **BELUM DIKETAHUI**. The in-repo client is same-origin, so this is a boundary/security finding, not evidence that same-origin API calls fail.

The API inventory remains PARTIAL: no Koin endpoints exist on current main/production, external consumers outside indexed sources are unknown, and complete route-by-route validation/error/retry contracts are not proven for every legacy Admin/Owner handler.


## Fresh mechanical source-route and consumer scan — 2026-12-11T13:56:17+07:00

A separate source scan was run against the exact current-main blobs:
- `src/index.js` SHA `3404333204784e93bfa5aaba4bcc00dd12041dae`, 2,096 lines / 171,355 bytes: 52 literal `path === '/api/...'` equality conditions (includes repeated/branch-dependent checks, so this is not a count of unique endpoints) and 10 regex-based dynamic route families.
- `src/ui.js` SHA `69928dc7dc539207d15e042b90d11c15574256d0`, 4,949 lines / 569,959 bytes: 39 unique literal `/api/...` path strings.
- UI caller scan confirms Member Koin views have local presentation/state handlers but no `/api/koin/*`, `/api/rounds/*` or Admin Winrate API consumer.
- Existing route matrix in this document remains source-level inventory; route strings alone do not prove response behavior or third-party usage.
- GitHub indexed repository scan and Worker one-hop architecture scan found no additional connected internal service consumer. Google OAuth callback, Dipay callback and public MOU bearer-link flow remain known external integrations. Consumers outside this repository/provider configuration remain **BELUM DIKETAHUI**.
- `OPTIONS /api/health` read-only probe returned HTTP 403 with no CORS allow headers. No source OPTIONS branch or Access-Control-Allow headers exist. Cloudflare Browser Check is enabled; specific challenge event/rule remains BELUM DIKETAHUI.
- No production write request was issued. This is source/API audit evidence only.


## Biner Worker-scoped live telemetry consumer evidence — 2026-12-11T14:05:34+07:00

Cloudflare Observability query used dataset `otel` and explicit filter `cloudflare.script_name = biner` over 2026-12-10T14:03:19.470+07:00 to 2026-12-11T14:03:19.470+07:00. Queries were aggregate-only with `dry=true`; no request bodies, cookies, IP addresses or personal records were retrieved.

### Hosts and request paths
- Distinct `server.address` values for the Biner-scoped sample: `biner.my.id`, `biner.premiumdigital-id.workers.dev`, `api.kraken.com`.
- `biner.premiumdigital-id.workers.dev` received 17 × `GET /` HTTP 200; no API route was observed on the workers.dev hostname in this sample.
- Origin and Referer value discovery returned no values. The initiating client behind same-host calls cannot be attributed from those headers.
- Account-wide telemetry includes Worker `nexus` on `nexustrade.web.id` with a different D1; it is not a Biner consumer and is explicitly excluded.
- No external consumer hostname other than Biner's custom hostname/own workers.dev hostname was observed in this 24h sample. This does not prove no external client can call those hosts; callers behind those hosts, without Origin/Referer, or outside retention remain BELUM DIKETAHUI.

### Biner API paths observed (24h)
| Request | HTTP | Count |
|---|---:|---:|
| `GET /api/market` | 200 | 53 |
| `GET /api/auth/me` | 401 / 200 | 32 / 6 |
| `GET /api/admin/login` | 401 | 20 |
| `GET /api/health` | 200 | 12 |
| `GET /api/notifications` | 200 | 9 |
| `GET /api/config` | 200 | 7 |
| `GET /api/admin/overview`, `/api/admin/mous`, `/api/admin/withdrawals`, `/api/admin/trades`, `/api/admin/deposits` | 200 | 5 each |
| `GET /api/wallet`, `/api/transactions`, `/api/trading/positions` | 200 | 3 each |
| `POST /api/admin/login` | 200 | 1 |

Telemetry proves these routes were called, not the initiating user/client or owner isolation. Source/UI ownership and auth contract remain as documented above. Several 401/404 paths are probe/noise candidates, not successful product usage.

### Worker version isolation
The query is filtered to Worker `biner`. Earlier account-wide rows for `nexustrade.web.id` were generated by Worker `nexus` and are not included. No Worker settings, routes, traffic or code changed.


## CORS / OPTIONS preflight investigation — 2026-12-11T14:08:40+07:00

### Worker source evidence
- src/index.js lines 62–68: constant named CORS_HEADERS actually includes only X-Content-Type-Options, Referrer-Policy, X-Frame-Options, and Permissions-Policy.
- Lines 70–72 spread those headers into every response.
- Full source scan of 2,096 lines found zero Access-Control-Allow-Origin, Access-Control-Allow-Methods, Access-Control-Allow-Headers, or Access-Control-Allow-Credentials strings.
- Full source scan found no OPTIONS route branch; the sole literal OPTIONS substring is LEVERAGE_OPTIONS, an unrelated leverage list.
- Existing app UI uses same-origin API calls and session cookies. No verified third-party origin integration was discovered in Biner-filtered telemetry. Whether a future supported cross-origin consumer exists remains BELUM DIKETAHUI.

### Zone configuration evidence
- Read-only zone settings: Browser Check on; security level medium; challenge TTL 1800 seconds.
- Zone rate-limit entrypoint has one enabled rule: block leaked-credential checks. No custom HTTP request firewall entrypoint and no HTTP response-header transform entrypoint were found.
- The prior OPTIONS /api/health observation was HTTP 403, without CORS allow headers. Cloudflare Firewall Events analytics was inaccessible for this zone, so the exact rule/action is BELUM DIKETAHUI. Browser Check is only a candidate contributor, not a proven cause.
- No CORS code or security configuration was modified. Do not infer that OPTIONS is safe merely because GET APIs work; cross-origin integration remains unsupported/unverified until exact consumer and allowed-origin contract are evidenced.


## Complete Admin/Owner route groups and role-test coverage refresh — 2026-12-11T14:10:00+07:00

The active PR branch source (`src/index.js` SHA `7733657af525cc13546c2d219fc57b36b2b93356`) exposes the following administrative route groups under the shared authenticated role gate:

**Admin:** login/logout; trades read/settle; MOU list/create/detail/acknowledge; overview; accounts; users list/status; deposits list/proof/approve/reject; withdrawals list/proof/approve/reject; positions; wallet adjustment; invites list/create; audit.

**Owner:** login/logout/bootstrap; wallets; activity; Admin list/create/delete; system GET/POST; deposit proof; withdrawal proof; audit.

The namespace-level check at source line 1537 uses only role from the server-side session: `/api/admin/*` requires `admin`; `/api/owner/*` requires `owner`. Dynamic handlers also contain route-specific role checks. Authentication resolves session token hash to active user and active session; no free client-supplied role is trusted.

PR #32 now includes 29 wrong-role request cases in `tests/gate0-extended-ownership.test.mjs`, expanded by 17 cases in commit `75a876b441066315fc9888851befc3e987bce461`. CI run `48735024635` succeeded; `npm run check`, `npm test`, local D1 migrations and isolated export/restore all succeeded; deploy skipped. This verifies covered role denial through synthetic sessions/in-memory D1 only. Per-resource authorization with rightful roles and all cross-account writes are not implied by the wrong-role matrix.

**Main branch bootstrap defect:** `POST /api/owner/bootstrap` is currently assigned the Owner session cookie by generic prefix logic in main, although bootstrap must authenticate the initial Member session. PR #32 fixes this by selecting Member cookie only for bootstrap and issuing a distinct Owner session atomically. Main is not changed; PR remains draft/unmerged.


## Current-main API source recheck — 2026-12-11T14:25:56+07:00

Source: `main` commit `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`.

- Router dispatches all `/api/*` paths through `routeApi()`. It derives the Member/Admin/Owner principal from the session cookie hash and the active session/user row. Generic Admin and Owner namespaces require their respective server-derived roles.
- Current source still exposes legacy financial endpoints: `/api/wallet`, `/api/transactions`, `/api/deposits`, `/api/withdrawals`, `/api/exchange`, `/api/dipay/invoices`, Dipay callback/status, `/api/trading/positions`, `/api/trading/open`, Admin trade settlement and Admin wallet adjustment. The old `/api/trade/open` alias maps to `/api/trading/open`.
- The legacy Member balance response reads materialized `wallets`, computes IDR valuation from live market/FX sources, and returns `totalIdr`; transaction history combines deposit, withdrawal, exchange, position and ledger records. This is incompatible with the final Koin-only Member contract and must be isolated in the later approved implementation sequence.
- No Koin-specific route family was found for provisioning, balance, reservation, round creation/active/history/result, Koin ledger, statistics, policy read/write, Global/Per User override, probability/batch quota, pause, immutable policy snapshot or recovery.
- Owner route namespace includes bootstrap, wallet reconciliation, activity, Admin management, system pause/resume and audit. The production bootstrap cookie-path defect on main is covered by the non-production PR #32 fix, but that fix is not merged.
- External consumers beyond the same-origin bundled UI, documented Google OAuth, public MOU signing and Dipay callback remain BELUM DIKETAHUI. Current Biner telemetry does not attribute clients by Origin/Referer; negative repository search is not proof that no external client exists.

No API call that mutates production state was sent. Source inventory only; production Worker remains unchanged.


## Non-production Koin API contract divergence — 2026-12-11T15:37:07+07:00

The following paths were found only in unmerged candidate PRs and are **not active production endpoints**:

| Candidate | Candidate route family | Role / ownership observations |
|---|---|---|
| PR #33 | `/api/koin/state`, `/api/koin/rounds`, `/api/koin/ledger`, `/api/admin/koin/winrate`, `/api/admin/koin/provision`, `/api/admin/koin/reconcile`, `/api/admin/koin/recover` | Member handler checks role=user and queries by session user ID; Admin handler checks role=admin. Provisioning is Admin-controlled. |
| PR #34 | `/api/koin/account`, `/api/koin/policy`, `/api/koin/rounds`, `/api/koin/ledger`, `/api/koin/stats`, `/api/admin/winrate/*`, `/api/owner/koin/accounts`, `/api/owner/koin/allocate` | Member routes bind resource lookup to session user ID; Admin policy target is verified User; initial allocation is Owner-only and verified-account scoped. |
| PR #35 | `/api/koin/balance`, `/api/koin/ledger`, `/api/koin/policy/effective`, `/api/koin/rounds*`, `/api/admin/koin/rounds`, `/api/admin/koin/batches`, `/api/admin/winrate*`, `/api/admin/koin/provision`, `/api/admin/koin/accounts` | Member/Admin handlers are separate; provisioning is Admin-controlled. No Owner Koin endpoint was found in this module. |

The three route contracts do not match one another. They also differ in migration table names and provisioning role. They must not be exposed as active API inventory or merged as separate feature slices. Canonical endpoint naming, Owner/Admin permission mapping, and session-derived ownership must be settled against the final ZIP and verified active auth architecture after Gate 0 GO.

Production `main`/Worker v64 still expose the legacy API inventory already documented above; no candidate Koin route is deployed.

## Source and release contract refresh — 2026-12-11T17:29:07+07:00

- Current `main` head is `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; it is a documentation-only checkpoint. Active source blobs remain `src/index.js` `3404333204784e93bfa5aaba4bcc00dd12041dae`, `src/ui.js` `69928dc7dc539207d15e042b90d11c15574256d0`, `src/market-data.js` `d6913319fcdf4268022f8ef6cee02b157f24fc43`, and `wrangler.jsonc` `e413ba3f6f7005e860617ee98336f97a177cdfd5`.
- `wrangler.jsonc` binds only the existing D1 resource as `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; main has no Koin API or persisted round/policy handler. The existing API inventory remains a source-level legacy route map, not a live authenticated request/response capture.
- `package.json`: `check = node --check src/index.js && node --check src/ui.js`; `test = node --test tests/*.test.mjs`; `db:local` uses `wrangler d1 migrations apply biner-db --local`; `db:remote` targets remote D1 and is not used in Gate 0.
- `.github/workflows/deploy.yml` runs source pack, install, check and tests on PR/main validation. Production deploy job condition is push or workflow_dispatch AND `refs/heads/main`; audit branch commits do not trigger production deployment.
- External consumers beyond the indexed same-origin UI, Google OAuth, legacy Dipay callback, MOU links, market providers and FX-rate providers remain BELUM DIKETAHUI. No new authenticated route was invoked in this run.


## Run 5 candidate API audit — PR #38 only (not active production)

Candidate branch `work/gate0-koin-engine-2026-12-11`, head `b9575c768666fb94d149fe067396bb511c6ba9da`, adds `handleKoinApi` in `src/koin-engine.js` and invokes it from `src/index.js` after `requireUser`. These routes do not exist in current production main and production D1 has no corresponding tables.

### Candidate Member endpoints
| Method | Path | Request/response evidence |
|---|---|---|
| GET | `/api/koin/summary` | Reads the session user's `coin_accounts`; returns available/reserved/total Koin. |
| GET | `/api/koin/history` | Pagination by limit/offset; reads only the session user's ledger rows. |
| GET | `/api/koin/winrate/effective` | Returns effective target, source, effective time and policy versions. |
| GET | `/api/koin/rounds` | Lists only rounds where `user_id=user.id`; triggers due settlement for that user. |
| POST | `/api/koin/rounds` | Body: symbol, direction, stakeKoin, durationSeconds; requires `Idempotency-Key`. |
| GET | `/api/koin/rounds/:id` | Resource lookup includes both round ID and session `user.id`. |

### Candidate Admin endpoints
| Method | Path | Request/response evidence |
|---|---|---|
| GET | `/api/admin/koin/winrate?scope=GLOBAL` | Returns policy versions; PER_USER requires targetUserId and validates Member target. |
| POST/PUT | `/api/admin/koin/winrate` | Scope, targetUserId for PER_USER, targetWinrate, enabled, Global distributionMode/batchSize, effectiveFrom/effectiveUntil and reason; requires idempotency key. |
| POST | `/api/admin/koin/winrate/pause` | Boolean paused and reason; writes a new Global policy version through the policy-save path. |
| GET | `/api/admin/koin/winrate/audit` | Reads policy audit events, optionally filtered by scope. |
| POST | `/api/admin/koin/credit` | Candidate-only manual credit endpoint. The active ZIP does not define manual credit amount/source/authority; treat as an undocumented scope addition, not an approved production contract. |

### Authentication and request controls
- `src/index.js` chooses `biner_session` for Member routes and `biner_admin_session` for `/api/admin/*`, then calls `requireUser` before `handleKoinApi`.
- `handleKoinApi` calls `assertMember` or `assertAdmin`. Member balance/history/round reads bind the owner from `user.id`, not a client-supplied user_id.
- PER_USER target IDs are client-supplied for Admin operations but are checked against the users table and role/status/verification before writing.
- No Koin Owner/reconciliation/recovery endpoint is present in the candidate dispatcher. Koin-specific rate limiting, CORS preflight behavior, external consumers, and complete error/retry matrix remain **BELUM DIKETAHUI**.
- Production main still has legacy money-related APIs; the candidate branch does not remove them. Their consumers and safe deprecation plan remain incomplete.


### Main middleware security/rate-limit recheck — current main
- Shared response headers include `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `X-Frame-Options: DENY`, and a restrictive Permissions-Policy. The app HTML sets a same-origin CSP `connect-src 'self'`.
- No `Access-Control-Allow-Origin`, allowed-method/header declaration, or explicit `OPTIONS` preflight handler was found in `src/index.js`. Same-origin behavior is evident; external cross-origin contract remains **BELUM DIKETAHUI**.
- Auth/control login rate limiting is implemented in the existing middleware: failed attempts are counted and blocked at 8 within a 15-minute window; successful auth clears the key. Registration also uses this limiter.
- Legacy `POST /api/trading/open` has a separate limit of 30 requests per 60 seconds.
- No corresponding rate-limit call exists in the candidate Koin endpoint dispatcher; Koin round creation and Admin policy writes have idempotency keys but no explicit Koin request-rate limiter in the inspected handler.
- No `Retry-After` response header or generic retry contract was found in the inspected handlers. Provider timeout/fallback behavior is documented separately in MARKET_REFERENCE_AUDIT.md.

 
## Run 6 middleware, caller and integration recheck — 2026-12-11T19:29:18+07:00

Current main source blobs: `src/index.js` `3404333204784e93bfa5aaba4bcc00dd12041dae`; `src/ui.js` `69928dc7dc539207d15e042b90d11c15574256d0`.

- `src/ui.js` shared `api(path, options)` uses relative same-origin paths, `credentials: 'include'`, JSON requests and optional `Idempotency-Key`. The Member browser UI is therefore a known same-origin API consumer.
- `src/index.js` `CORS_HEADERS` contains security response headers only (nosniff, referrer policy, frame denial and permissions policy). No `Access-Control-Allow-Origin`, allow-method/header contract, or explicit `OPTIONS` preflight handler was found in the inspected current-main request path. Cross-origin API use is not evidenced; external consumers beyond the same-origin UI and documented provider callbacks remain **BELUM DIKETAHUI**.
- Known outbound/provider integrations in current source: Google OpenID discovery/JWKS; ExchangeRate-API `open.er-api.com` with CoinGecko fallback for USD/IDR; Dipay API with callback URL `https://biner.my.id/api/dipay/callback`; market-data providers in `market-data.js`. These are outbound calls/callback relationships, not proof of third-party clients consuming Member APIs.
- Auth/control and registration attempts share the existing 8-attempt/15-minute limiter. Legacy `POST /api/trading/open` has a separate 30-per-60-second limiter. No `Retry-After` response contract or Koin-specific rate limiter is present in the inspected active main path.
- Legacy `GET /api/wallet` and `GET /api/transactions` derive ownership from the authenticated session's `user.id`; SQL filters use that ID. This confirms those two legacy read paths, not every Admin/Owner route.
- Main contains no Koin API dispatcher. Candidate PR #38 remains unmerged; its Koin route and external-consumer contracts are not active production behavior.
- Source-level inspection does not establish edge/WAF preflight behavior or actual external client traffic. Those remain **BELUM DIKETAHUI** until deployment-level request evidence is available.


## Run 6 full current-main route and caller extraction — 2026-12-11T19:36:00+07:00

Source re-extraction on current `main` confirms `src/index.js` is 2,096 lines (blob `3404333204784e93bfa5aaba4bcc00dd12041dae`) and `src/ui.js` is 4,949 lines (blob `69928dc7dc539207d15e042b90d11c15574256d0`). The source contains 67 lines with path/method dispatch conditions (including the shared Admin/Owner prefix guard and the legacy alias); 65 distinct path-pattern expressions were extracted. The UI contains 39 distinct literal API caller paths. These are source facts, not live HTTP verification.

### Current main route/method inventory

| Scope | Route | Method | Authentication / ownership evidence |
|---|---|---|---|
| Public/system | `/api/health`, `/api/config`, `/api/market` | GET | Public |
| Public OAuth | `/api/auth/google/start`, `/api/auth/google/callback` | GET | OAuth state/nonce/verifier cookie flow |
| Authentication | `/api/auth/register`, `/api/auth/login`, `/api/auth/logout` | POST | Register/login public; logout uses Member session |
| Authentication | `/api/auth/me` | GET | Member session |
| Admin control | `/api/admin/login` | GET, POST; `/api/admin/logout` | GET/logout require Admin session; POST verifies control credentials |
| Owner control | `/api/owner/login` | GET, POST; `/api/owner/logout` | GET/logout require Owner session; POST verifies control credentials |
| Public capability | `/api/public/mous/:uuid/sign` | POST | No session requirement in dispatcher; MOU UUID lookup plus pending-state check |
| Provider callback | `/api/dipay/callback` | POST | HMAC-SHA256 `X-Dipay-Signature`, constant-time comparison, invoice/ref/amount/sandbox validation |
| Member | `/api/dipay/invoices` | POST | Member session; creates legacy QRIS invoice |
| Member | `/api/dipay/invoices/:uuid/status` | GET | Member session; query filters invoice ID and authenticated `user.id` |
| Member | `/api/profile` | PATCH | Member session; updates only authenticated user |
| Member | `/api/profile/password` | POST | Member session; updates only authenticated user |
| Member | `/api/wallet`, `/api/transactions` | GET | Member session; queries use authenticated `user.id` |
| Member | `/api/mous` | GET; `/api/mous/:id/sign` | GET/POST respectively; user role and owner-scoped document query |
| Member | `/api/notifications` | GET, POST | Member session; owner ID derived from session |
| Member legacy financial | `/api/deposits`, `/api/withdrawals`, `/api/exchange` | POST | Member session; legacy money/asset routes, outside Koin scope |
| Member legacy trading | `/api/trading/positions` | GET; `/api/trading/open` | GET/POST; `/api/trading/positions/:id/close` POST; Member session |
| Alias | `/api/trade/open` | Alias | Rewritten to `/api/trading/open` before dispatch |
| Owner | `/api/owner/bootstrap` | POST | Current main selects Owner cookie for all `/api/owner/*` before this handler; Member bootstrap cannot reach the intended promotion flow. PR #32 contains a tested non-production correction, still unmerged. |
| Owner | `/api/owner/wallets`, `/api/owner/activity` | GET | Owner session and Owner role |
| Owner | `/api/owner/deposits/:id/proof`, `/api/owner/withdrawals/:id/proof` | GET | Owner session and Owner role |
| Owner | `/api/owner/admins` | GET, POST; `/api/owner/admins/:id` DELETE | Owner role |
| Owner | `/api/owner/system` | GET, POST | Owner role; global pause/resume |
| Owner | `/api/owner/audit` | GET | Owner role |
| Admin | `/api/admin/trades` | GET; `/api/admin/trades/:id/settle` POST | Admin session and role |
| Admin | `/api/admin/mous` | GET, POST; `/api/admin/mous/:id` GET; `/api/admin/mous/:id/acknowledge` POST | Admin role |
| Admin | `/api/admin/overview`, `/api/admin/accounts`, `/api/admin/users` | GET | Admin role |
| Admin | `/api/admin/users/:id/status` | POST | Admin role; target ID is explicit Admin action |
| Admin | `/api/admin/deposits`, `/api/admin/withdrawals` | GET | Admin role |
| Admin | `/api/admin/deposits/:id/proof`, `/api/admin/withdrawals/:id/proof` | GET | Admin role |
| Admin | `/api/admin/deposits/:id/(approve\|reject)`, `/api/admin/withdrawals/:id/(approve\|reject)` | POST | Admin role |
| Admin | `/api/admin/positions` | GET; `/api/admin/wallet/adjust` POST | Admin role |
| Admin | `/api/admin/invites` | GET, POST; `/api/admin/audit` GET | Admin role |

### UI caller map and external integrations

The 39 literal caller paths in `src/ui.js` cover Market, Member wallet/history/notifications/auth/profile, Admin overview/accounts/users/deposits/withdrawals/positions/trades/MOU/invites, Owner activity/system/admins, Dipay invoice status/create, and legacy adjustment/settlement actions. They all use the shared relative-path `api()` helper with `credentials: 'include'`; this is the confirmed same-origin browser consumer. Dynamic URL suffixes account for detail/proof/status/settlement calls.

Known non-browser integrations in current source:
- Google OpenID discovery and JWKS retrieval.
- ExchangeRate-API `open.er-api.com` with CoinGecko fallback.
- Dipay QRIS API and inbound HMAC callback.
- Market-data providers imported by `market-data.js`.
- Public MOU recipient signing through `POST /api/public/mous/:uuid/sign`.

The public MOU signing handler runs before the session guard, accepts an ID-addressed pending document, and writes signature/body fields plus an audit entry. No separate bearer-token field or signature token check is present in the inspected handler; whether the UUID is intended as the capability secret and its abuse/rate-limit controls remain **BELUM DIKETAHUI**. This is a legacy MOU flow, not a Koin API.

Active Worker v65 binding metadata contains no `DIPAY_API_KEY` or `DIPAY_SANDBOX_API_KEY` binding name. The callback source returns `DIPAY_CREDENTIALS_MISSING` when the required key is absent. No secret values were read.

Third-party API clients outside this repository, real inbound traffic for these endpoints, edge/WAF CORS behavior, and the complete live request/response/error contract remain **BELUM DIKETAHUI**. No Koin endpoint exists on current main.


## Run 7 current-main API source revalidation — 2026-12-11T20:29:46+07:00

- Current src/index.js is 2,096 lines (blob 3404333204784e93bfa5aaba4bcc00dd12041dae). A source scan found no /api/koin, /api/round, Koin policy or Winrate dispatcher in current main. The nine Koin Member views are therefore not connected to an active Koin backend.
- Existing auth/role source evidence: requireUser at line 253; requireRole at line 258; session-cookie selection at lines 1092-1093; Owner bootstrap handler at lines 1492-1507. /api/admin/* selects the Admin cookie, /api/owner/* selects the Owner cookie, and other API paths select the Member cookie before the handler.
- Security response headers at lines 63-68 are not CORS allow headers. No Access-Control-Allow-Origin, allowed-method/header declaration, or explicit OPTIONS preflight branch was found in the inspected dispatcher. Edge/WAF behavior remains BELUM DIKETAHUI.
- Current auth limiter and legacy trade limiter remain as previously mapped; there is no Koin-specific rate limiter on main. No generic Retry-After response contract was found.
- The 65 distinct source path-pattern expressions and 39 literal same-origin UI caller paths remain source-level inventory, not proof of third-party clients. External consumer attribution and full response/error/retry contracts remain BELUM DIKETAHUI.
- PR #37 and PR #38 add candidate Koin endpoints only on unmerged branches; neither is active production API.



## Run 8 — external integration and consumer-source reconciliation (2026-12-11)

### Browser API ownership
- Main `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0` defines one shared `api(path, options)` helper. It calls relative same-origin paths using `fetch(path, { credentials: 'include' })`; mutation calls add an `Idempotency-Key` only when the caller explicitly enables idempotency.
- The inspected Worker CSP sets `connect-src 'self'`; browser API callers are therefore same-origin in the current application shell. No direct cross-origin Member API base URL was found in `src/ui.js`.
- Cloudflare Worker architecture for `biner` shows the existing custom domain, workers.dev hostname and D1 resource binding. No Worker service binding appears in the returned relationship graph. This does not enumerate third-party clients calling public endpoints; external consumer attribution outside this repository remains **BELUM DIKETAHUI**.

### Source-defined outbound providers and callbacks
Main `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae` contains these server-side integrations:

| Provider / host | Purpose | Source evidence |
|---|---|---|
| `open.er-api.com/v6/latest/USD` | USD/IDR exchange-rate lookup | `src/index.js:27` |
| `api.coingecko.com/api/v3/simple/price` | Tether/IDR fallback rate | `src/index.js:38` |
| `accounts.google.com` | Google OIDC discovery and authorization | `src/index.js:386-394,447` |
| `oauth2.googleapis.com` | Google OAuth token exchange | `src/index.js:478` |
| `www.googleapis.com/oauth2/v3/certs` | Google JWT signing-key set | `src/index.js:394,402` |
| `www.dipayuk.com/api` | Legacy Dipay invoice/status API | `src/index.js:606-638,793-890` |
| `fonts.googleapis.com`, `fonts.gstatic.com` | Public font/style resources allowed by CSP | `src/index.js:2074,2083` |

Incoming callback/bearer surfaces found in source: Google OAuth redirect `/api/auth/google/callback`; Dipay webhook `POST /api/dipay/callback` (HMAC validation); public MOU bearer-link `/mou/:uuid` and `POST /api/public/mous/:uuid/sign`. These are known source integrations, not a complete inventory of third-party callers.

### Fresh live API probes on active Worker v65
- `GET /api/health`: HTTP 200, JSON; `database=true`, `mode=SANDBOX_TRADING`, `realExecution=false`; integrations report market data as live ticker/stale-cache capable, while broker execution, deposit provider, payout provider and custody are NOT_CONFIGURED.
- `GET /api/market`: HTTP 200, JSON; live Kraken ticker snapshot, `isLive=true`, `stale=false`; exact returned symbols are recorded in MARKET_REFERENCE_AUDIT.md.
- `GET /api/config`: fresh Browser Rendering request was rate-limited before origin request; status remains BELUM DIKETAHUI for this live pass.
- No Koin-specific endpoint, round lifecycle, Koin balance/ledger, policy read/write, batch, outcome or settlement route exists on production main.

### Security/consumer boundary
- Main source has no explicit OPTIONS route and no `Access-Control-Allow-Origin` response header. The browser shell's `connect-src 'self'` and relative API helper support a same-origin design, but do not prove the set of external consumers.
- Legacy auth throttling and trade-open throttling remain the only mapped route-specific limits; no general API rate limiter or standard Retry-After/retry contract was found. Full per-endpoint response schemas and external consumer ownership remain BELUM DIKETAHUI.
- Legacy Dipay/deposit/withdrawal/exchange/trading routes remain in production source and are outside the final Koin-only Member scope. They were not modified in Gate 0.



### Additional market-provider URL sweep — main source
Current `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` (367 lines) confirms these server-side outbound hosts:
- Binance candle/ticker: `data-api.binance.vision` and `api.binance.com`.
- Kraken OHLC, Depth and Ticker: `api.kraken.com`.
- CoinGecko ticker fallback: `api.coingecko.com`.
- These are Worker-to-provider calls; the browser Member helper remains relative same-origin `fetch(path)` with session cookies. No third-party Member client is identified by these outbound provider URLs.



### Run 8 consolidated live endpoint evidence
A single Browser Rendering Playwright session returned HTTP 200 for `GET /api/health`, `GET /api/config`, and `GET /api/market` on active Worker v65. Health/config confirm database connectivity, SANDBOX_TRADING, `realExecution=false`, and legacy broker/deposit/payout/custody integrations NOT_CONFIGURED. `/api/market` returns a live, non-stale Kraken snapshot. Full selected response metadata and hashes are stored in `evidence/public/public-v65-smoke.json`. This does not add any Koin API; all Koin balance/round/policy/outcome routes remain absent on main.



### Run 8 — production CORS/preflight result from PR #32 CI
The read-only production preflight probe in `tests/gate0-api-cors-preflight.test.mjs` ran on GitHub Actions in PR #32 CI #426 at `2026-12-11T07:17:27.511Z`:

- `OPTIONS https://biner.my.id/api/health`
- `Origin: https://gate0.invalid`
- `Access-Control-Request-Method: GET`
- `Access-Control-Request-Headers: content-type`
- Observed HTTP **403**; `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, and `Access-Control-Allow-Headers` were all absent; Cloudflare Ray `a682b5ac6d76ff1a-PDX`.

This confirms the current public API does not advertise cross-origin access. Source inspection also finds no explicit OPTIONS route or ACAO response header, while the browser shell uses same-origin relative requests and CSP `connect-src 'self'`. The exact source of the 403 (Cloudflare edge policy vs Worker route) remains BELUM DIKETAHUI; the test asserts only that ACAO is absent. No API mutation was made.



### Run 8 — legacy economic routes remain in production source (scope boundary)
Main `src/index.js` still dispatches these legacy financial/trading operations:
- `POST /api/deposits`: creates an IDR deposit request with amount/proof/reference fields and idempotency handling.
- `POST /api/withdrawals`: creates an IDR withdrawal request with bank/account fields and idempotency handling.
- `POST /api/exchange`: legacy asset conversion path.
- `POST /api/trading/open`: opens a USDT-margin position, reserves available units into locked units, inserts a position and ledger event.
- `POST /api/admin/trades/:id/settle`: Admin settlement of legacy economic positions using the Admin-supplied `pnlUnits` value.

These handlers are still present on main/production source. The health/config endpoint reports deposit/payout/custody providers NOT_CONFIGURED and `realExecution=false`, but that does not prove the request handlers are disabled. No production POST was issued. The final Member scope forbids active deposit/withdrawal/exchange/payment/checkout/top-up flows and forbids applying Admin Winrate outcomes to economic assets. These legacy endpoints must remain isolated from the new Koin game; their retirement/disable plan is a release blocker to be addressed only after Gate 0 GO and in the approved phase plan.

## Run 9 — active API/source boundary refresh (2026-12-11T22:30:32+07:00)

- Main source `src/index.js` at current main SHA `1f05f2d08072441ac14f5890cfcab4c39efcd66b` has blob SHA `3404333204784e93bfa5aaba4bcc00dd12041dae`. A source scan found no Koin engine import, no `handleKoinApi` call, and no literal `/api/koin/*` route.
- Main source still contains legacy economic-asset Admin wallet adjustment at the inspected `src/index.js` region 1900–2060: request-supplied `userId` selects a target wallet and the handler writes legacy `wallets`/ `ledger` with idempotency and audit. This is not a Koin allocation API and remains outside the final closed-loop product contract.
- Main Worker configuration has no Cron trigger. Candidate PR #37 adds a scheduled handler and `* * * * *` trigger, but production Worker schedules are empty and candidate code is not deployed.
- Complete external-consumer mapping remains BELUM DIKETAHUI where no source/config evidence exists. The live source/deployment facts above do not prove absence of consumers outside the repository.

## Run 10 — deployed Worker architecture and API boundary refresh

- Cloudflare Worker architecture was fetched from the live account at 2026-12-11T16:24:00.983Z. It confirms the existing custom domain, workers.dev endpoint and D1 resource binding DB → biner-db; the diagram scan found no configured incoming service binding, queue, dead-letter queue, tail consumer or Cron schedule. Configuration discovery is not proof of all real-world clients or observed traffic.
- Direct Worker schedules API returns an empty list. Main wrangler.jsonc has no triggers.crons. Production therefore has no scheduled Koin settlement worker.
- Live main src/index.js blob 3404333204784e93bfa5aaba4bcc00dd12041dae is byte-identical at Git blob level to the deployed source commit e11a6a5e5370b452828a695d638af722f05c9adf. It contains no Koin dispatcher/import or /api/koin/* route.
- Same-origin Member UI API calls and outbound market/Dipay/Google providers remain mapped in earlier sections. The Cloudflare diagram cannot identify external clients that call the public HTTPS API directly; external consumer ownership remains BELUM DIKETAHUI without request logs, integration inventory or client-owner evidence.
- Worker binding/secret names only: DB, ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No secret values were read. Owner bootstrap/credential bindings are absent.
- API inventory remains NO-GO for Koin integration because no Koin endpoint exists on production main and external consumer ownership, complete per-endpoint response/error/retry contracts and edge CORS/preflight behavior remain unresolved.

## Run 10B — session-derived identity and privileged target audit

Current main source confirms:
- currentUser() (src/index.js:239–251) hashes the named session cookie, joins sessions to users, enforces expiry and ACTIVE status, and returns the server-side user ID/role.
- requireUser() (src/index.js:253–256) derives the actor from that session; requireRole() (src/index.js:258–260) enforces the role.
- Admin/Owner dispatch selects distinct cookies and applies a group role guard (src/index.js:1092, 1506–1507). The Koin endpoints do not exist on production main.
- The Owner bootstrap exception is defective on main: its route is assigned the Owner cookie before the handler's Member-role promotion check; see AUTH_ISOLATION_AUDIT.md and PR #32 candidate fix.
- A legacy privileged POST /api/admin/wallet/adjust uses body.userId as a target wallet ID (src/index.js:1922–1935), while actor identity remains the session-derived Admin. This is a legacy economic-asset adjustment route, not a Koin provisioning API; it must not be reused for closed-loop Koin or outcome control.
- External consumers of these privileged legacy endpoints remain BELUM DIKETAHUI. Same-origin UI paths are source-mapped, but no complete outside-client inventory or observed-traffic owner mapping is available.


## Run 12 — Koin route and public MOU test boundary

- Current production main src/index.js blob 3404333204784e93bfa5aaba4bcc00dd12041dae has no Koin engine import, handleKoinApi dispatch or /api/koin/* route. Candidate PR #38 contains Koin endpoints, but it is unmerged and not deployed; external consumers of the existing HTTPS API remain BELUM DIKETAHUI.
- The legacy public MOU signature route is POST /api/public/mous/{uuid}/sign (src/index.js:921-957). It uses the UUID path as a public capability link, validates form/signature input, conditionally transitions only PENDING_SIGNATURE to SIGNED, stores body/signature hashes, and records a public audit row. It is outside the non-cash Koin API surface.
- Added isolated positive-flow regression tests/gate0-mou-public-signing.test.mjs on PR #40: success, single-use after signing, and invalid signature with no mutation. It uses a synthetic UUID and in-memory D1 double; CI #495 is pending. No production MOU row or public page was accessed/changed.


### Run 12 continuation — public MOU positive-flow evidence

- PR #40 CI #495 passed the synthetic public MOU capability-link test: no session cookie is required for the UUID capability route, one valid submission records SIGNED and an audit event, repeated submission is rejected, and invalid signature input performs no write.
- This confirms only the isolated legacy MOU route contract. It does not establish Koin API availability; production main still has no /api/koin/* endpoint and external consumers remain BELUM DIKETAHUI.

## Run 13 — external consumer boundary refresh (2026-12-12T02:26:50+07:00)

- Re-read the current audit inventory: 39 literal same-origin browser caller paths in `src/ui.js` use the shared relative-path `api()` helper with `credentials: include`; the broader source inventory records 65 route-pattern expressions. These identify repository-owned browser calls, not third-party clients.
- Live Worker architecture discovery confirms the existing custom domain, workers.dev hostname and D1 binding. It does not identify arbitrary clients calling the public HTTPS endpoints.
- Third-party API clients outside this repository, observed request owners, and a complete endpoint-to-external-consumer map remain **BELUM DIKETAHUI**. No Koin endpoint exists on current production main. No API endpoint was invoked or changed in this run.

## Run 14 — legacy Admin wallet target-role boundary (2026-12-12T04:29:12+07:00)

- Current production `main` source still has legacy `POST /api/admin/wallet/adjust` at `src/index.js` around lines 1922–1950. The Admin actor is derived from the Admin session and the route namespace requires role `admin`, but the target wallet is selected from request `body.userId`; production main does not verify the target user's role before writing `wallets`, `ledger`, idempotency and audit records.
- Non-production PR #40 now adds a read-only target lookup before idempotency creation: missing target returns `WALLET_TARGET_NOT_FOUND`; target roles other than `user` return `WALLET_TARGET_ROLE_FORBIDDEN` (403). The atomic wallet UPDATE repeats `EXISTS(SELECT 1 FROM users WHERE id=? AND role='user')` so a role change between lookup and batch cannot authorize a privileged target.
- New `tests/gate0-admin-wallet-target-role.test.mjs` uses an isolated Node SQLite D1-compatible harness and verifies Admin-target and Owner-target rejection with no wallet/ledger/idempotency/audit mutation, successful Member adjustment with one ledger and one audit row, and a target-role race rejected inside the atomic batch. The existing idempotency batch-failure fixture was updated to model the new target lookup.
- PR #40 head `daddc68a97825d872f3eed6a74a0cb451fd888f6`, CI run #534, passed 396/396. This is candidate code/test evidence only; PR #40 is draft/unmerged and the deployed Worker still runs the production main source.
- This legacy economic-wallet route is not a Koin provisioning/outcome API and must not be reused for closed-loop Koin. Koin endpoints remain absent on production main. External consumers outside this repository remain BELUM DIKETAHUI.

### Run 14 continuation — cross-repository consumer search

- GitHub code search scoped to owner `aryaandrayugabali01-hue` found no indexed references to `biner.my.id` or `biner.premiumdigital-id.workers.dev` outside the BINER repository.
- Search for the exact legacy path `/api/admin/wallet/adjust` found a similarly shaped handler and related tests in repository `aryaandrayugabali01-hue/nexus`. Inspection of that repository's `wrangler.jsonc` identifies a separate Worker `nexus`, custom domain `nexustrade.web.id`, and D1 `nexustrade-db` (UUID `d67caf1c-4768-4dcb-bd3e-f80a0a5b050b`). No Biner hostname appears in that repository's indexed code. This is a parallel source copy, not evidence that Nexus calls the BINER Worker.
- The search covers indexed/default-branch GitHub code accessible to the connected account only. Direct clients, private/unindexed repositories, mobile apps, third-party scripts and observed request owners remain BELUM DIKETAHUI. No external API consumer is declared proven.

## Run 15 — Admin target-role handler recheck (2026-12-12T04:39:32+07:00)

- Current production-main source: `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`. In `POST /api/admin/wallet/adjust`, the Admin actor comes from the Admin session, but target `userId` is read from the request body and the current-main handler proceeds to idempotency/batch writes without first restricting the target role. This is a legacy economic-wallet endpoint, not a Koin provisioning API.
- Current-main QA candidate PR #40 source: `src/index.js` blob `798f3a9b35427b2787143eda3c11b5230813fd7d`. Candidate looks up target `id,role`, rejects any role other than `user` with `403 WALLET_TARGET_ROLE_FORBIDDEN`, and repeats `EXISTS(SELECT 1 FROM users WHERE id=? AND role='user')` inside the wallet UPDATE in the atomic D1 batch. This closes the lookup-to-write role-change race in the candidate branch only.
- Candidate regression file: `tests/gate0-admin-wallet-target-role.test.mjs`, blob `c3053ca29db0a56a28a653ca3f6236257961d12b`. It verifies Admin-target and Owner-target rejection without wallet/ledger/idempotency/audit writes; successful Member-target adjustment with exactly one wallet, ledger and audit event; and a synthetic Member→Owner role change after lookup rejected by the batch predicate with no residual writes.
- GitHub Actions run #534 (`48879634418`) for PR #40 head `daddc68a97825d872f3eed6a74a0cb451fd888f6` passed 396/396. Production deployment job was skipped. PR #40 remains draft/open/unmerged; production main still has the old handler.
- Koin create-round, active-round, history, result, Koin balance/ledger/reservation, effective Winrate, policy write/version and outcome routes remain absent from current production main. Full external consumer ownership and exhaustive per-endpoint live JSON/error/retry contracts remain BELUM DIKETAHUI.
- Decision: candidate legacy Admin target-role regression is QA-PASS; production API authorization row remains NO-GO until the candidate is accepted through the existing release process. This legacy route must not be reused for Koin.


## Run 16 — fresh 24-hour Worker telemetry and external-consumer boundary — 2026-12-12T05:27:01+07:00

### Read-only telemetry method
- Queried Cloudflare Workers Observability dataset `otel`, filtered to `cloudflare.script_name = biner`, over `2026-12-11T05:26:46.253+07:00` through `2026-12-12T05:26:46.253+07:00`.
- Queries were `dry=true`, aggregate-only, grouped by destination host, URL path, method and response status. No request bodies, cookies, client IPs, user identities or raw event rows were retrieved.
- API aggregate query run ID: `nz4qqrhkb7ov6wlzuz17wwjr`. Aggregate execution read 10,387,200 telemetry rows and returned grouped counts; this is telemetry aggregation, not a database/application write.

### Destination hosts and consumer attribution
- Filtered `server.address` values: `biner.my.id`, `biner.premiumdigital-id.workers.dev`, and `api.kraken.com`.
- `api.kraken.com` is the Worker's outbound market provider; observed request `GET /0/public/Ticker` returned HTTP 200 (67 calls in the 24-hour aggregate). It is not an inbound BINER API consumer.
- The workers.dev hostname had 17 observed `GET /` requests and no API route in the sampled values.
- Observed inbound API paths in the grouped sample target `biner.my.id`. Highest source-defined paths include `GET /api/market` (200: 70), `GET /api/auth/me` (401: 57; 200: 6), `GET /api/health` (200: 9), `GET /api/notifications` (200: 9), `GET /api/config` (200: 9), `GET /api/wallet` (200: 3), `GET /api/transactions` (200: 3), and `GET /api/trading/positions` (200: 3). Admin/Owner login probes also returned 401 in the sample.
- Several unmatched paths such as `/api/proxy`, `/api/fetch`, `/api/import`, and `/api/pdf` returned 401 and do not match current-main route dispatch. They are not evidence of registered application handlers or an identified product integration.
- The filtered telemetry key inventory did not expose Origin/Referer header keys or values. `server.address` identifies the destination host, not the calling client. The bundled UI still uses same-origin relative API paths with credentials; the telemetry cannot attribute an external caller behind `biner.my.id`.
- Owner-scoped GitHub code search for `biner.my.id` and `biner.premiumdigital-id.workers.dev` returned no indexed matches outside the BINER repository in the connected account's searchable default branches. This is a bounded repository search, not proof that no external client exists.

### API inventory decision
- No `/api/koin/*` endpoint appears in current production-main source or the observed API path sample. Koin balance, provisioning, round lifecycle, policy, batch, outcome, ledger and settlement endpoints remain absent on production main.
- External client identity, owner, calling application, full request contract and observed request ownership remain **BELUM DIKETAHUI**. The telemetry narrows known destinations and observed paths but does not close the external-consumer requirement.
- No API POST was issued to the application. Observability queries were dry/aggregate-only; no Worker setting, route, D1 row, or application state was changed.

## Run 17 — live-main Owner bootstrap and Admin target authorization source recheck (2026-12-12T06:25:15+07:00)

### Current main source facts

Source: current main src/index.js, blob 3404333204784e93bfa5aaba4bcc00dd12041dae.

- Around line 1092, the shared authenticated-route selector chooses biner_admin_session for /api/admin/* and biner_owner_session for every /api/owner/* path. The /api/owner/bootstrap route is included in that prefix.
- Around line 1492, /api/owner/bootstrap is handled only after requireUser has already been called with the selected cookie. A Member only has the biner_session cookie, so the bootstrap request cannot authenticate with the current selector. If an Owner cookie is supplied, the handler returns the already-owner conflict. This is a reproducible source-level reachability defect on current main, not a missing secret alone.
- The same bootstrap handler reserves owner_guard, promotes the account and writes audit as separate sequential calls rather than one D1 batch. Current main therefore lacks the candidate's atomic rollback/session issuance path.
- Around line 1927, POST /api/admin/wallet/adjust reads target userId from the Admin request and performs the wallet update without checking the target account role. This is a legacy Admin authorization gap; it is not a Koin endpoint and must not be reused for Koin provisioning or settlement.

### Existing non-production remediation candidate

PR #40 remains draft/open/unmerged, base main 1f05f2d08072441ac14f5890cfcab4c39efcd66b, head daddc68a97825d872f3eed6a74a0cb451fd888f6.

- Candidate src/index.js selects biner_session only for the exact /api/owner/bootstrap path, then returns a distinct biner_owner_session after atomic guard/role/audit/session creation.
- tests/owner-bootstrap-runtime.test.mjs covers Member-session success, distinct Owner session, wrong cookie, existing guard recovery, invalid key, Admin-role rejection and rollback when audit/session batch statements fail.
- Candidate Admin wallet adjustment adds a target role lookup and repeats the Member-role predicate inside the atomic UPDATE. tests/gate0-admin-wallet-target-role.test.mjs covers Admin/Owner target rejection, Member success with one ledger/audit record, and a role-change race.
- tests/gate0-api-cors-preflight.test.mjs checks that the legacy same-origin API does not advertise cross-origin Access-Control-Allow-Origin. This does not establish the full per-route CORS/error/retry contract.
- GitHub Actions run #534 (ID 48879634418) for the candidate head passed 396/396 tests. The candidate is not merged or deployed; production main retains both source gaps.

### Current API boundary

- No Koin create-round, active-round, history, result/settlement, balance/ledger/reservation, effective-Winrate, policy write/version, batch or recovery route exists on current production main.
- External HTTP caller identity and full request ownership remain BELUM DIKETAHUI. The latest aggregate telemetry and repository search do not identify every private/unindexed consumer.
- No application POST was issued. This run used source reads and the existing CI result only.

## Run 18 — Admin target-role and bootstrap route source recheck — 2026-12-12T07:25:01+07:00

- Current-main source blob `src/index.js` remains `3404333204784e93bfa5aaba4bcc00dd12041dae`.
- `/api/owner/bootstrap`: current-main session selector chooses `biner_owner_session` for every `/api/owner/*` route. The bootstrap handler then runs after `requireUser`, although the bootstrap caller must be an authenticated Member using `biner_session`. The current-main route therefore rejects the intended Member before bootstrap logic executes. PR #40 narrows the Member-cookie exception to the exact bootstrap route and issues a separate Owner cookie after promotion.
- `POST /api/admin/wallet/adjust`: current main derives the Admin actor from the Admin session but accepts body `userId` as the target and does not verify the target role before applying wallet/ledger changes. PR #40 adds a target lookup and repeats the `role='user'` predicate inside the atomic wallet UPDATE to prevent Admin/Owner targets and lookup-to-write role races.
- Candidate tests on PR #40 cover bootstrap session/role/key/guard/rollback paths and Admin/Owner target rejection, Member success and role-race rejection. CI #534 passed 396/396; PR remains draft/unmerged and production main/Worker retain the defects.
- Complete response-schema, rate-limit/retry and external-consumer attribution remains incomplete; do not infer external callers from same-origin UI or aggregate telemetry alone.


## Run 19 — external-consumer telemetry refresh (2026-12-12T08:36:00+07:00)

- Queried Cloudflare Workers Observability for Worker `biner` over the 24-hour window `2026-12-11T01:32:00Z` to `2026-12-12T01:32:00Z`. All queries used `dry=true`, aggregate-only calculations, and no raw event rows, request bodies, cookies, IP values, or user identity fields.
- Aggregate path/method/status grouping confirms current traffic on routes including `/api/market`, `/api/auth/me`, `/api/notifications`, `/api/health`, `/api/config`, `/api/wallet`, `/api/transactions`, and `/api/trading/positions`; this is observed traffic, not proof of caller ownership.
- Presence aggregate: `$workers.event.request.headers.origin` existed on 0 requests; `$workers.event.request.headers.referer` existed on 803 requests in the window. Raw Referer values were not retrieved because they can contain identifying URL data. No client identity can be safely inferred from this aggregate.
- External API consumers remain **BELUM DIKETAHUI**. Zero Origin headers does not prove absence of server-to-server or same-origin external clients; 803 Referer-bearing requests are not attributable without a safe, authorized client registry or redacted host-only evidence. Do not use path/status telemetry as a substitute for a consumer inventory.
- The 24-hour query is a bounded observation only. It does not establish complete response schemas, error/retry contracts, authentication ownership, or all-time external consumers.


## Run 20 — current-main route, guard, CORS, retry and idempotency pass — 2026-12-12T09:30:22+07:00

**Source evidence:** `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`; route dispatcher begins at line 907. `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0`; same-origin UI helper uses `fetch(path, { credentials: 'include' })` at line 3378. Public MOU client is `src/mou-template.js` (previously mapped). Static route scan found 76 route-condition clauses including parameterized/regex route families; this is a source scan, not a published OpenAPI contract.

### Current-main route and method families

| Boundary | Routes / methods found in source | Authentication / owner |
|---|---|---|
| Public / provider callbacks | `GET /api/health`, `GET /api/config`, `GET /api/market` (including `rates=exchange` and `symbol/interval` query modes); `GET /api/auth/google/start`, `GET /api/auth/google/callback`; `POST /api/public/mous/:uuid/sign`; `/api/dipay/callback` dispatches before session auth (callback helper performs provider handling) | Public/capability/provider callback; external callback ownership beyond Google/Dipay remains BELUM DIKETAHUI |
| Authentication | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`; Admin `GET/POST /api/admin/login`, `POST /api/admin/logout`; Owner `GET/POST /api/owner/login`, `POST /api/owner/logout` | Cookie sessions; control namespaces use separate Admin/Owner cookies |
| Member | `POST /api/dipay/invoices`, `GET /api/dipay/invoices/:uuid/status`; `PATCH /api/profile`, `POST /api/profile/password`; `GET /api/wallet`, `GET /api/transactions`; `GET /api/mous`, `POST /api/mous/:id/sign`; `GET/POST /api/notifications`; `POST /api/deposits`, `POST /api/withdrawals`, `POST /api/exchange`; `GET /api/trading/positions`, `POST /api/trading/open` | `biner_session`; SQL uses the server-derived `user.id` for wallet, ledger/history, deposit, withdrawal, exchange, position, MOU, notification and profile ownership |
| Admin | `GET /api/admin/trades`, `POST /api/admin/trades/:id/settle`; MOU list/detail/create/acknowledge; `GET /api/admin/overview`, `accounts`, `users`, `deposits`, `withdrawals`, `positions`, `invites`, `audit`; deposit/withdrawal proof and approve/reject actions; `POST /api/admin/wallet/adjust`; `POST /api/admin/users/:id/status` | `biner_admin_session` then namespace `requireRole(user,['admin'])`; additional route checks exist on sensitive operations |
| Owner | `GET /api/owner/wallets`, `GET /api/owner/activity`; deposit/withdrawal proof; `GET/POST /api/owner/admins`, `DELETE /api/owner/admins/:id`; `GET/POST /api/owner/system`; `GET /api/owner/audit`; `POST /api/owner/bootstrap` | `biner_owner_session` then namespace `requireRole(user,['owner'])`; bootstrap is currently unreachable from a Member cookie on main due to session selection order |

Legacy alias: `/api/trade/open` is normalized to `/api/trading/open`. `POST /api/trading/positions/:id/close` is explicitly rejected with `403 ADMIN_SETTLEMENT_REQUIRED`. No `/api/koin/*`, `/api/rounds/*`, or Admin Winrate policy endpoint exists on current main.

### Authentication, ownership and error/retry contract

- `currentUser` hashes the presented cookie token and joins `sessions.user_id` to `users.id`, requiring unexpired session and ACTIVE user; `requireUser` returns 401 `UNAUTHENTICATED` when absent. `requireRole` returns 403 `FORBIDDEN` for a wrong role (source lines 239–258).
- Standard failure envelope is `{ ok:false, error:{ code, message } }`; successful payloads are route-specific. No machine-readable OpenAPI/request-response schema was found; complete per-route response and validation catalog remains PARTIAL.
- Authentication rate limit: after 8 failed attempts for the IP/identifier key within the 15-minute window, subsequent register/login is blocked for 900 seconds with 429 `RATE_LIMITED` (source lines 587–605).
- Legacy trade-open limit: 30 requests per user per 60 seconds, 429 `TRADE_RATE_LIMITED` (source lines 339–349).
- Idempotency requires `Idempotency-Key` length 16–128. Key scope is `(user_id, operation, key)`; same payload after COMPLETED replays the stored response with `replayed:true`; changed payload returns 409 `IDEMPOTENCY_KEY_REUSED`; existing PROCESSING returns 409 `IDEMPOTENCY_IN_PROGRESS`. Used by Dipay invoice, deposit, withdrawal, exchange, trade-open, trade-settlement and Admin wallet-adjust paths (source lines 289–327 and route call sites).
- `runIdempotentBatch` attempts to delete a PROCESSING ticket after a caught D1 batch failure. No lease/expiry column or stale-PROCESSING recovery/sweeper was found in current source/schema. A Worker interruption after ticket creation but before operation completion can leave a PROCESSING key that replays as 409; operation-specific external-provider recovery must be designed before changing this behavior. Production currently has 0 idempotency rows.
- `CORS_HEADERS` (source lines 63–75) contains security headers only; it does not set `Access-Control-Allow-Origin/Methods/Headers`. No explicit OPTIONS route exists. PR #40's read-only production preflight probe recorded `OPTIONS /api/health` status 403 and all three allow headers null (CI log, run 48879634418); the exact Cloudflare edge rule causing the 403 remains BELUM DIKETAHUI. Same-origin SPA behavior is evidenced; cross-origin API clients are not.
- Unsupported method/path combinations fall through to the route-specific 404 envelope; no explicit 405 contract was found.

### Confirmed main defects and isolated candidate fixes

1. `POST /api/owner/bootstrap`: main chooses `biner_owner_session` for every `/api/owner/*` path before reaching the bootstrap handler (lines 1092 and 1492–1504). A Member session therefore cannot reach the one-time bootstrap route. PR #40 special-cases this route to `biner_session`, then creates a separate Owner session; candidate remains draft/unmerged.
2. `POST /api/admin/wallet/adjust`: main validates a target ID and asset but does not verify that the target role is `user` before the wallet/ledger batch (lines 1922–1954). PR #40 adds a target role lookup and repeats `role='user'` inside the atomic wallet UPDATE; synthetic Admin/Owner target and role-race tests pass in the candidate. Main remains unchanged.
3. Complete external API consumer ownership remains BELUM DIKETAHUI. Same-origin UI, MOU signing client, Google OAuth and Dipay callback/provider are known; aggregate telemetry cannot identify private/unindexed callers.

**Decision impact:** API mapping materially improved, but complete request/response/error/retry schemas, external consumer ownership, edge CORS rule and Koin endpoint/owner contract remain incomplete. Gate 0 stays NO-GO.


## Run 20 supplemental — isolated idempotency interruption reproduction — 2026-12-12T09:34:10+07:00

- Reproduced the exact production `idempotency_requests` schema in an isolated in-memory SQLite database using only synthetic QA identities/data. The schema has `PROCESSING|COMPLETED`, `created_at` and `completed_at`, but no lease, expiry, attempt or recovery marker.
- Simulated Worker interruption immediately after inserting the PROCESSING ticket and before the operation batch. Repeating the same user/operation/key and same request hash returned the code path's `409 IDEMPOTENCY_IN_PROGRESS`; the record remains PROCESSING because no stale-ticket sweeper or lease recovery exists.
- Simulated a caught D1 batch failure: the existing `releaseIdempotency` behavior deletes the PROCESSING ticket, allowing retry. Simulated a successful atomic batch: wallet mutation, ledger event and COMPLETED response commit together; replay returns `200 REPLAYED`.
- Result: normal caught failure and successful atomic replay are covered by the current pattern, but abrupt interruption between ticket creation and batch execution can strand a key. Do not generically delete stale tickets: Dipay/external-provider operations require provider reconciliation, while purely local operations need an operation-specific proof that no side effect committed. Production currently has 0 idempotency rows, so no stuck production record was found.
- QA artifact used only in this run workspace: `/mnt/data/biner_run11/reproduce_idempotency.py`; all data was synthetic and in-memory. No production write or migration.


## Run 22 — operation-specific idempotency side-effect map — 2026-12-12T03:31:14.191Z (2026-12-12T10:31:14.191+07:00 Asia/Jakarta)

### Source evidence on current main
- Source: `src/index.js` at main HEAD `1f05f2d08072441ac14f5890cfcab4c39efcd66b`, blob `3404333204784e93bfa5aaba4bcc00dd12041dae`.
- Shared helper `beginIdempotency` lines 289–314 inserts a PROCESSING row before operation work, replays only COMPLETED rows, and returns `409 IDEMPOTENCY_IN_PROGRESS` for an existing PROCESSING row. `runIdempotentBatch` lines 326–336 removes PROCESSING only when a batch throws and cleanup itself succeeds. The schema has no lease, owner token, expiry, attempt or recovery status.

### All seven helper call sites and side-effect boundary
| Operation | Source lines | Work after ticket | Completion boundary | Recovery classification |
|---|---:|---|---|---|
| `dipay-invoice` | 809–870 | External Dipay `GET /create` occurs before the local D1 batch | Invoice row + idempotency COMPLETED + audit are written after provider call | **External side effect; unsafe to auto-release/retry**. A crash or D1 batch error after provider creation can orphan a provider invoice and the current catch releases the ticket. |
| `deposit` | 1305–1320 | Local validation and D1 writes only | Bank binding + deposit request + COMPLETED + audit in one D1 batch | Local atomic path; no remote side effect. Current crash window can leave only PROCESSING before batch; lease/fencing is still needed before reclamation. |
| `withdrawal` | 1329–1343 | Local D1 writes only | Wallet hold + withdrawal row + ledger + COMPLETED + audit in one batch via `runIdempotentBatch` | Local atomic path; no remote side effect. |
| `exchange` | 1370–1394 | FX/market-rate GET before ticket, then local writes | Wallet debit/credit + trade + ledger + COMPLETED + audit in one batch | Local atomic path after read-only rate lookup. |
| `trade-open` | 1429–1487 | Read-only market-data GET after ticket | Wallet lock + position + notification + ledger + COMPLETED + audit in one batch | Local atomic path after read-only market fetch; lease/fencing required for safe stale recovery. |
| `trade-settlement` | 1648–1698 | Local SELECT/validation after ticket | Position close + wallet release + ledger + notification + COMPLETED + audit in one batch | Local atomic path; lease/fencing required for safe stale recovery. |
| `admin-wallet-adjust` | 1930–1954 | Local D1 writes only | Wallet adjustment + ledger + COMPLETED + audit in one batch via `runIdempotentBatch` | Local atomic path; lease/fencing required for safe stale recovery. |

### Provider callback/status path
- `dipayCallback` lines 766–792 verifies HMAC, then looks up `deposit_requests` by provider invoice ID and ref; if the row does not exist it returns `404 DIPAY_INVOICE_NOT_FOUND`. The settlement batch at lines 706–764 is conditionally guarded by pending state and writes the wallet, ledger, verification and audit together.
- `dipayInvoiceStatus` lines 873–897 polls provider `GET /status` by invoice ID only. Source does not show a provider query-by-ref or a provider idempotency key for `/create`. Whether Dipay supports either is **BELUM DIKETAHUI**.
- `dipayCreateInvoice` generates the local ID/ref after opening the ticket, calls the provider, and only persists invoice ID/ref in the subsequent D1 batch. A worker interruption after provider creation but before the D1 batch leaves no local invoice row; callback then cannot resolve it. The catch also releases the PROCESSING ticket on a caught post-provider persistence failure, so a retry can call provider create again. This is a concrete external-side-effect recovery gap, not merely a generic stale ticket.

### Existing regression coverage
- `tests/idempotency-batch-failure.test.mjs` covers caught batch failure release for withdrawal, exchange and Admin wallet adjustment. It does not simulate abrupt interruption before the batch or Dipay create followed by local persistence failure.
- `tests/deposit-runtime.test.mjs` covers successful first-deposit batch, completed replay, payload mismatch and validation, but not crash-window recovery.
- `tests/dipay-callback.test.mjs` covers callback method/HMAC/missing-key fail-closed paths and the test event, not provider invoice creation/persistence interruption.
- No current test was run in this read-only source pass; the findings are source/test coverage inspection only.

### Recovery conclusion
- Cloudflare documents that `D1Database.batch()` runs all statements in one SQLite transaction and commits them together; if a statement fails, none of the batch changes take effect: https://developers.cloudflare.com/d1/worker-api/d1-database/.
- For the six local-only operations, a PROCESSING row after a process interruption means the atomic operation batch did not commit, because the COMPLETED transition is in that same batch. A stale-recovery implementation still needs a lease/fencing token checked by the first state-changing statement and the completion update, so a delayed original request cannot commit after another request reclaims the key.
- Dipay create is different: provider side effect occurs outside D1. Do not auto-release or replay a PROCESSING Dipay create ticket until provider idempotency or lookup-by-ref is verified and a reconciliation contract is available. The final BINER Member scope excludes payment rails; this legacy route must remain outside the Koin design.
- Koin round idempotency must be designed independently around server-derived owner, immutable policy snapshot, and one atomic D1 batch for reservation/debit + round + ledger event + COMPLETED response. No Koin implementation is started before Gate 0 GO.


## Run 22 supplemental — existing Dipay provider contract and runtime configuration — 2026-12-12T03:31:46.097Z (2026-12-12T10:31:46.097+07:00 Asia/Jakarta)

- Existing repository document `docs/DIPAY_INTEGRATION_STATUS.md` lists the legacy merchant API base `https://www.dipayuk.com/api` and GET endpoints `/profile`, `/create`, `/status`, and `/invoices`. The `/invoices` listing documents only `apikey`, `limit`, and `status`; it does not define a ref lookup parameter or response fields sufficient to prove lookup-by-ref. The current source's status path uses only `/status?id=...`.
- The same repository document records the historical dashboard contract: `/create` returns invoice `id` and `ref`, but there is no documented provider idempotency key or duplicate-create behavior. This document is used only as historical integration evidence, not as active BINER product instruction; payment rails remain excluded by the final package.
- Current Worker v65 metadata exposes secret binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Neither `DIPAY_API_KEY` nor `DIPAY_SANDBOX_API_KEY` appears in the current version binding list. Source `dipayApiKey` returns `DIPAY_CREDENTIALS_MISSING` when the mode-specific key is absent. No secret values were read.
- Result: legacy Dipay route remains present in source but current version metadata indicates the provider credentials are not bound; live provider-create behavior is not operationally demonstrated. Provider lookup-by-ref/idempotency remains BELUM DIKETAHUI. No provider request or payment was made.


## Run 23 — Cloudflare edge telemetry and external-consumer attribution — 2026-12-12T04:26:00Z / 2026-12-12T11:26:00+07:00 Asia/Jakarta

**Task ID:** G0-API-RECOVERY-024.  
**Source baseline:** main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`; `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0`; `src/mou-template.js` blob `d2d9c9a76749d58d5f04aab6c5924144733cbbe1`.

### Source-defined consumers and entry points

- Confirmed first-party SPA consumer: `src/ui.js:3378` uses same-origin `fetch(path, { credentials: 'include' })`; route calls include Member wallet/history/profile/notifications, Admin/Owner, market, MOU, legacy deposit/withdrawal, Dipay, exchange and trading.
- Confirmed public MOU signing client: `src/mou-template.js` posts to `/api/public/mous/:uuid/sign` with same-origin credentials. This is a bearer-link workflow for a document recipient, not proof of an external software client.
- Source-defined inbound integrations: Google OAuth redirect/callback and Dipay callback. Dipay callback is dispatched before session routing and validates an HMAC signature. The current Worker secret-name inventory contains only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; no Dipay key binding is present. No secret values were read.
- Market providers are outbound Worker fetches, not inbound API consumers. Google Fonts is an outbound document resource.
- No source evidence identifies any other supported third-party API client. Arbitrary HTTP clients can still reach public routes; lack of CORS does not prevent server-to-server requests.

### Cloudflare telemetry evidence

- Read-only Cloudflare GraphQL zone analytics for host `biner.my.id`, API path filter `/api/%`, window `2026-12-05T04:26:00Z` through `2026-12-12T04:26:00Z`: **1,296 aggregate API requests across 150 grouped dimensions**. This is edge analytics, not a per-principal request log.
- Observed route examples in the same seven-day host window: `GET /api/market` 416 (200); `GET /api/notifications` 95 (200); `GET /api/transactions` 31 (200); `GET /api/trading/positions` 28 (200); `GET /api/wallet` 27 (200). API-filter groups include ChromeMobile/Android, Chrome desktop/Windows, Chrome/MacOSX/Linux, MobileSafari/iOS, ChromeHeadless/Linux, GoogleBot, AppleBot, and Unknown user-agent categories. Returned groups were classified as `eyeball`; that classification does not identify an account or application.
- `OPTIONS /api/health` was observed 7 times with 403, consistent with the source inventory showing no explicit OPTIONS handler or Access-Control-Allow-Origin response header. Cross-origin browser API clients are therefore not demonstrated.
- `POST /api/dipay/callback` appeared once with 503 and `GET /api/dipay/callback` twice with 405. These counts do not establish that the caller was Dipay; the source callback requires a valid HMAC and the current Worker has no Dipay key binding.
- Worker v65 settings: observability enabled; logs and invocation logs enabled/persisted; traces enabled/persisted; head sampling 1.0; Logpush disabled; no tail consumer. Worker invocation analytics exposes grouped time/script/event/status/count dimensions but not caller identity, path, referrer or authenticated session.
- The zone Log Explorer dataset listing returned HTTP 403 `missing entitlement`. A query requesting the `clientRequestReferer` dimension was rejected for this zone. No IP addresses, request payloads, cookies, or secret values were retrieved or written to the report.

### Conclusion

- Confirmed consumers: same-origin SPA and public MOU signing client. Confirmed inbound integration mechanisms: Google OAuth redirect and intended Dipay HMAC callback.
- Exact external API client identities and ownership remain **BELUM DIKETAHUI**. The available telemetry proves aggregate domain/API traffic and broad client families only; it cannot attribute a request to a named third-party application, authenticated user, or provider principal.
- External-consumer mapping remains **PARTIAL / Gate 0 NO-GO**. Do not infer that no external callers exist from the absence of named service bindings, CORS headers, or repository search hits.
- No code, deployment, public/auth page, Worker, D1, balance, ledger, round, settlement, user, or secret was changed.


## Run 24 — public callback contract matrix — 2026-12-12T12:27:15+07:00 (Asia/Jakarta)

**Evidence file:** `docs/gate0/evidence/public-callback-contracts-20261212.md`.  
**Source baseline:** main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; Worker source blob `3404333204784e93bfa5aaba4bcc00dd12041dae`.

- **Google OAuth:** GET start and callback routes are mapped. State, nonce, PKCE S256, HttpOnly/Secure/SameSite=Lax cookies, RS256 signature and OIDC claim validation are source-verified. First-time callback provisions a normal legacy User + auth identity + zero-value legacy wallet rows and hashed session in D1. Existing tests are mainly static assertions; a complete successful callback is not exercised. Exact live redirect/client configuration remains BELUM DIKETAHUI.
- **Public MOU:** GET `/mou/{uuid}` and POST `/api/public/mous/{uuid}/sign` are no-session bearer-link routes; UUID is the only visible signing capability. Field/PNG validation, conditional pending-state UPDATE and audit event are source-verified. No separate token, Origin/CSRF validation or endpoint rate limiter was found. Existing MOU tests are static; dynamic success/concurrency coverage remains BELUM DIKETAHUI.
- **Dipay:** POST callback authenticates the raw body using mode-specific HMAC-SHA256; paid-event identity and amount/mode fields are matched to the stored invoice, and settlement uses conditional state plus idempotent ledger batch. `event=test` acknowledges before signature verification but does not access D1. Active v65 key-name inventory last checked in Run 23 had no Dipay key bindings; no values were read. Positive signed settlement, replay and crash-recovery tests are absent. Provider identity for observed requests remains BELUM DIKETAHUI.
- **Cross-cutting:** no explicit OPTIONS handler or CORS allow headers were found in the route source; aggregate edge telemetry showed 7 OPTIONS 403. No callback-specific rate limit was found for these three paths. External HTTP client ownership remains BELUM DIKETAHUI.
- **Scope:** Dipay and MOU are legacy contracts, not Koin APIs. No legacy payment callback may be repurposed for closed-loop Koin.

See the evidence file for route/method, auth proof, validation, response/error contract, source line ranges, existing test coverage and unresolved items. API inventory remains PARTIAL / Gate 0 NO-GO.


## Run 24 supplemental — Member read/write route contract refresh — 2026-12-12T12:29:06+07:00 (Asia/Jakarta)

- Current main source confirms authenticated routing selects the Member/Admin/Owner cookie namespace before calling `requireUser`; `currentUser` resolves the hashed session and active user, and Member profile/wallet/transactions/notifications/MOU queries bind the server-derived `user.id`.
- Exact response fields, input constraints, status/error behavior and limits for profile, password, wallet, transactions, notifications and public market are recorded in `docs/gate0/evidence/member-api-contracts-20261212.md`.
- Profile/password/notifications handlers have no route-specific rate limiter or Idempotency-Key in the inspected source. Wallet/transactions are bounded but have no cursor pagination. Market is public and its snapshot fallback may return HTTP 200 with `marketAvailable:false`.
- No Koin round/history/result/balance/policy API exists. Legacy wallet/history and trading routes are not Koin contracts. No explicit OPTIONS/CORS allow handler or common readJson body-size cap is visible.
- API inventory remains PARTIAL: this closes a source-level Member contract refresh, not exhaustive dynamic A/B testing or external consumer ownership.

## Run 24 supplemental — PR #40 Admin/Owner API candidate reconciliation — 2026-12-12T12:30:00+07:00

- Fresh GitHub PR read confirms #40 remains OPEN/DRAFT/mergeable, base main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`, head `daddc68a97825d872f3eed6a74a0cb451fd888f6`; no merge or deployment.
- Current main bootstrap route is unreachable to a Member because the shared selector chooses `biner_owner_session` for `/api/owner/bootstrap` before dispatch. Current main Admin wallet adjustment accepts a body target ID without checking target role.
- PR #40 candidate changes only the bootstrap cookie selector for the exact path, enforces Member role, atomically reserves/promotes/audits/inserts a separate Owner session, and adds Admin wallet target role lookup plus role predicate in the atomic update.
- Candidate CI #534 passes 396/396; validation succeeded and production deploy job was skipped. Added synthetic tests include bootstrap, Admin/Owner target rejection, A/B legacy ownership, public MOU success/single-use and local D1 export/restore. Details: `docs/gate0/evidence/pr40-authorization-candidate-review-20261212.md`.
- **Current-main API status remains NO-GO:** candidate fixes are not merged/deployed; production Owner credentials/bootstrap binding and authorized issuer remain BELUM DIKETAHUI. Koin endpoints remain absent.


## Run 25 — current-main Admin/Owner route contract completion (2026-12-12T13:32:00+07:00)

**Task ID:** G0-API-ROUTE-CONTRACT-027.  
**Full route matrix:** docs/gate0/evidence/admin-owner-api-contracts-20261212.md.  
**Current source:** main 1f05f2d08072441ac14f5890cfcab4c39efcd66b; src/index.js blob 3404333204784e93bfa5aaba4bcc00dd12041dae; src/ui.js blob 69928dc7dc539207d15e042b90d11c15574256d0.

- Enumerated every current-main Admin/Owner literal and regex route handler: login/logout/bootstrap; Owner wallets/activity/proofs/admin management/system/audit; Admin overview/accounts/users/status/deposit/withdrawal/proof/review/positions/trades/settlement/wallet adjustment/MOU/invites/audit.
- Recorded request fields and inline validation, success payloads, status/error behavior, fixed limits/pagination, role gates, PII-bearing response fields, idempotency coverage, route-level rate-limit gaps and method/CORS behavior.
- Current-main defects reconfirmed: Member cannot reach /api/owner/bootstrap because the selector chooses biner_owner_session first; /api/admin/wallet/adjust accepts body.userId without a target role check. /api/admin/users and /api/admin/accounts are not role-filtered; intended Admin visibility of Owner profile/bank fields remains BELUM DIKETAHUI.
- The candidate PR #40 fixes the exact bootstrap selector/role boundary and Admin wallet target role in a draft branch. Its CI run #534 passed 396/396 and deploy was skipped. Candidate only; main and Worker are unchanged.
- External caller identity, edge CORS policy, route-specific retry-after behavior, common body-size limit and live authenticated response tests remain BELUM DIKETAHUI.
- No Koin/Winrate/round/balance/ledger API exists in current main. Legacy deposit, withdrawal, asset trade and MOU APIs are not Koin interfaces.
- API contract status remains PARTIAL; Gate 0 remains NO-GO.


## Run 26 — Admin/Owner target-resource source cross-reference

The source-level ID-bearing route matrix is maintained in [admin-owner-target-resource-matrix-20261212.md](evidence/admin-owner-target-resource-matrix-20261212.md). It enumerates Owner deposit/withdrawal proof and Admin lifecycle targets, Admin user status, trade settlement, wallet adjustment, deposit/withdrawal proof and review, MOU detail/acknowledgement, and the public MOU bearer route. The matrix records target ID source, role/state predicate, response behavior and existing test coverage. It does not establish live authenticated production behavior. Runtime coverage gaps remain explicitly BELUM DIKETAHUI.


## Run 27 — privileged target runtime test closure

The Admin/Owner target-resource matrix in `evidence/admin-owner-target-resource-matrix-20261212.md` now has candidate runtime tests for all identified ID-bearing legacy route families. Ten additional synthetic tests cover deposit/withdrawal proof reads and mutations, exact deposit/withdrawal review targets, Owner approved-only proof reads, and MOU detail/acknowledgement. CI #553 passed 412/412. Live production Owner and external consumer behavior remain BELUM DIKETAHUI.


## Run 30 — external consumer and CORS inventory

Evidence: [External API Consumers and CORS Audit](evidence/external-consumer-cors-audit-20261212.md).

- Bundled client uses relative same-origin `fetch(path)` with cookies; MOU iframe messaging requires `event.origin === location.origin`; CSP `connect-src 'self'`.
- Worker CORS headers contain security headers only. No `Access-Control-Allow-*` headers and no OPTIONS preflight handler are present.
- Documented inbound server-side callbacks: Google OAuth redirect and Dipay HMAC callback. Public MOU uses a UUID bearer capability. Documented alternate host: Workers.dev alias. No external browser API consumer origin is declared in the repository.
- CI #553 read-only preflight probe: HTTP 403 at Cloudflare edge (CF Ray present), no ACAO/Allow-Methods/Allow-Headers. The status is not attributed to the Worker route.
- Outbound Worker providers (Google, Dipay, Binance, Kraken, CoinGecko, ER-API) are upstream dependencies, not API consumers.
- External consumers outside the repository remain BELUM DIKETAHUI. No CORS change was made.


## Run 36 — rate-limit, retry, idempotency and error contract

Evidence: [API Rate Limit, Retry, Idempotency and Error Contract Audit](evidence/api-rate-limit-retry-error-audit-20261212.md).

- Auth register/login/control login: 8 failed attempts per IP/identifier key in 900 seconds; lock 900 seconds; 429 `RATE_LIMITED`.
- Legacy trade-open: 30 requests per user per 60 seconds; 429 `TRADE_RATE_LIMITED`; code computes `retryAfter` but caller does not return a `Retry-After` header.
- No generic rate limit for other route families found. No generic HTTP/client retry or backoff found.
- Idempotency helper scope and replay/error behavior is mapped in Run 20/22 and the new evidence. Abrupt interruption can strand PROCESSING; Dipay create has an external-side-effect crash window.
- Error envelope is `{ok:false,error:{code,message}}`; many validation errors use default BAD_REQUEST; unsupported methods have no consistent 405 contract.
- Tests: trade 31st-request limit, auth flow, caught D1 batch failure, Dipay HMAC, and CORS preflight exist; threshold expiry, Retry-After, abrupt interruption and provider reconciliation remain untested.


## Run 45 — Winrate/Koin API inventory confirmation — 2026-12-12T15:13:09.306+07:00

- Full current main src/index.js scan: no active Koin, Winrate, BATCH_QUOTA, policy_snapshot or round_outcome route/symbol.
- Current Admin UI calls only legacy /api/admin/overview, deposits, withdrawals, users, positions, trades, accounts, invites and MOU endpoints. No Admin Winrate policy API.
- Production D1 policy table filter returned only legacy ledger; no Koin, Winrate, round, policy, batch or outcome table.
- Detailed evidence: docs/gate0/evidence/admin-winrate-ui-parity-20261212.md.


## Run 46 — legacy trade API boundary — 2026-12-12T15:14:21.800+07:00

- /api/trade/open aliases /api/trading/open. Open and Member position reads use session user.id; Admin settlement requires role admin.
- Open flow uses live 1m market data, USDT wallet margin/lock, leverage, idempotency and rate limit. Admin settlement accepts Admin-entered PnL and writes USDT wallet/ledger/position/audit.
- These endpoints are legacy economic-asset trading APIs, not Koin round/outcome APIs. No Koin round lifecycle, policy snapshot or recovery route exists.
- Evidence: docs/gate0/evidence/legacy-trade-ledger-lifecycle-20261212.md.


## Run 48 — Member non-cash API boundary

- Current main's generic API path resolves a Member `biner_session` and calls `requireUser()`, then permits legacy Member wallet/transaction/position reads and IDR deposit/withdrawal, Dipay invoice, exchange and asset-trade routes without a Koin scope guard.
- Existing synthetic `deposit-runtime.test.mjs` proves a Member session can submit a deposit and receive HTTP 201; `trade-rate-limit-runtime.test.mjs` proves a Member session reaches the trade-open handler; exchange UI tests confirm the legacy form posts to `/api/exchange`.
- User ownership is scoped to the authenticated `user.id`; this is a feature-boundary gap, not evidence of cross-user IDOR.
- Candidate PR #41 adds a Member-only 410 guard and removes legacy financial feed loading from Koin Member refresh. It remains draft pending CI and external-consumer impact review.
- Evidence: `evidence/member-legacy-route-reachability-20261212.md`. External consumers outside repo remain BELUM DIKETAHUI. Gate 0 remains NO-GO.


### Run 48 validation addendum — 2026-12-12T15:37:05+07:00

- Candidate PR #41 head: `f82516c6fade3c0f99d3bb12514dc0b16cdfc537`.
- GitHub Actions Biner CI run **#566** (`48953126348`) completed **SUCCESS** on this head: `npm run check` passed and `npm test` passed **348/348**, zero failures, zero skipped.
- Earlier candidate CI failures were corrected: shared auth/public renderers were restored after the initial UI block replacement, and the non-cash disclosure assertion was aligned with the explicit wording. Final CI #566 is the passing evidence; cancelled/intermediate runs are not counted.
- PR #41 is open and unmerged. The change is candidate-only. The external-consumer inventory remains BELUM DIKETAHUI, so no merge or production deployment is authorized by this evidence.
- No public/auth renderer, main branch, Worker, D1, balances, ledger, rounds, settlements, users, sessions or secrets changed in production.


## Run 49 — external consumer telemetry (7 days)

- Cloudflare Workers Observability, dataset `cloudflare-workers`, Worker filter `$workers.scriptName=biner`, exact legacy endpoint set: **101 events** from 2026-12-05T15:42:38+07:00 to 2026-12-12T15:42:38+07:00.
- 31 GET each to `/api/wallet`, `/api/transactions`, and `/api/trading/positions`; all had Referer host `biner.my.id` and no Origin header. This matches the current-main Member `refresh()` source calls.
- Two POST `/api/dipay/invoices` had Origin/Referer host `biner.my.id`; response status values were HTTP 503. No invoice success is inferred.
- Exact endpoint filter plus Worker filter produced only Origin `https://biner.my.id`; no external Origin was observed for these endpoints in the seven-day window. No POST `/api/withdrawals` or POST `/api/exchange` event was returned.
- Server-to-server callers without Origin, private/non-GitHub apps, and dashboard-level CORS remain BELUM DIKETAHUI. `wrangler.jsonc` shows no Worker service binding/queue; `src/index.js` has no explicit ACAO/OPTIONS handler.
- Evidence: `evidence/biner-worker-external-consumer-telemetry-7d-20261212.md`. Candidate PR #41 passes CI #566 (348/348) but remains unmerged/un-deployed.


## Run 51 supplemental — PR #41 non-cash boundary scope review — 2026-12-12T16:31:21.111+07:00

- PR #41 head `f82516c6fade3c0f99d3bb12514dc0b16cdfc537` is OPEN, not draft, unmerged. CI #566 succeeded: `npm run check` PASS and `npm test` 348/348 PASS; deployment was not performed.
- Candidate blocks Member-role access to wallet, transaction, asset-position, QRIS invoice, deposit, withdrawal, exchange and asset-trade routes with HTTP 410 `KOIN_NON_CASH_SCOPE`; Member refresh now reads identity/notifications only and the Member route allowlist blocks legacy pages.
- Candidate Member render maps `sim-wallet` to `memberKoinBagView()`; the legacy IDR/fixture view remains in source but is shadowed for Member in this candidate.
- **Open gap:** the guard is limited to `user.role === 'user'`. Admin/Owner deposit/withdrawal, wallet adjustment and legacy trade settlement routes remain in the candidate. Current-main Admin deposit approval writes wallet credit and ledger; withdrawal approval/rejection also mutates wallet/ledger. These paths and their external consumers need mapping before safe retirement.
- Evidence: `evidence/member-noncash-pr41-scope-review-20261212.md`.
- Main/Worker/D1/public/auth/user data unchanged. External no-Origin/private callers remain BELUM DIKETAHUI; Gate 0 remains NO-GO.


## Run 52 — G0-NONCASH-BOUNDARY-052 Admin/Owner consumer mapping (2026-12-12T17:29:36+07:00)

- Completed current-main route-to-UI mapping for Admin deposit/withdrawal review and proof, legacy wallet adjustment, trade settlement, Owner global wallet/activity/proof/system/admin controls, and audit routes. Source: `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`; UI: `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0`.
- Admin UI calls overview, deposits, withdrawals, users, positions, trades, accounts, invites and MOU; delegated actions call proof, review, wallet-adjust and trade-settlement endpoints. Owner UI calls activity/system/admins and invokes proof, pause/resume and Admin create/delete. No literal UI caller was found for `/api/owner/wallets`, `/api/admin/audit`, or `/api/owner/audit`.
- Seven-day aggregate telemetry: 112 Admin/Owner path-method events; 88 had Referer host `biner.my.id`; 24 had no Referer and all 24 returned 401. Successful Admin dashboard reads were same-site Referer traffic. The explicit Origin value query returned only `https://biner.my.id`; no external Origin was observed. This does not prove the absence of private or server-to-server callers.
- PR #41 changed no Admin/Owner route declarations; it remains open/unmerged/undeployed, CI #566 PASS 348/348. PR #40 remains open/draft/unmerged/undeployed.
- Evidence: `evidence/admin-owner-legacy-financial-consumer-map-20261212.md`. External private/no-Origin caller ownership remains BELUM DIKETAHUI; API Gate 0 row remains PARTIAL/NO-GO.


## Run 52 supplemental — Dipay legacy callback (2026-12-12T17:29:36+07:00)

- Current-main `POST /api/dipay/callback` remains a separate provider webhook, not part of PR #41's Member-only legacy-route guard. It requires raw-body HMAC-SHA256 and a mode-specific Dipay API key for non-test events; only signed `invoice.paid` proceeds to conditional wallet/ledger/audit batch settlement. Test-event acknowledgement bypasses HMAC but performs no D1 write.
- Seven-day aggregate telemetry query `cm0wae6tog8dfq84xdso7gvy`: one POST callback returned 503; two GET callback requests returned 405; host was `biner.my.id`; no successful callback observed. Caller identity remains BELUM DIKETAHUI.
- D1 `deposit_requests` contains Dipay provider fields but currently has 0 rows, 0 provider invoice/reference rows, and 0 paid/credited rows. Last verified v65 secret-name inventory had no Dipay API-key binding names; current exact secret metadata not re-read and no values were read.
- Evidence: `evidence/public-callback-contracts-20261212.md`. Positive signed callback/duplicate/recovery integration remains BELUM DIKETAHUI. This endpoint must not be reused by Koin.


## Run 54 — Winrate and Koin round API absence (2026-12-12T17:29:36+07:00)

- Full current-main `src/index.js` scan has no Winrate, BATCH_QUOTA, policy snapshot, effective winrate, MENANG/KALAH, round outcome or Koin implementation tokens and no related route. Current Admin Winrate UI does not call an API; its local preview has 0 API calls and its save control is disabled.
- Existing `/api/admin/trades/:id/settle` remains a legacy USDT P/L settlement endpoint, not a Koin round result. No Koin create/active/history/result/settlement/balance/policy endpoint exists in current main.
- Evidence: `evidence/outcome-admin-winrate-current-main-audit-20261212.md`. API outcome row remains ABSENT/NO-GO.


## Run 55 — market API scope (2026-12-12T17:29:36+07:00)

- `GET /api/market` and `GET /api/market?symbol&interval` are legacy ticker/chart endpoints. They expose Kraken/Binance/CoinGecko data for PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; GOLD maps to PAXG proxy. They do not provide the complete Koin BTC/USDT, ETH/USDT, XAU/USD, EUR/USD + 1m/5m/15m/30m/1H contract.
- Koin Home/Arena make no market API call; only static symbol/timeframe placeholders exist. Legacy `POST /api/trades/open` uses market price for economic-asset position entry/margin and must remain separate from Koin outcome.
- Evidence: `evidence/market-reference-current-main-audit-20261212.md`. Market reference integration row remains PARTIAL/NO-GO.


## Run 56 — generic Member API role gate (2026-12-12T17:29:36+07:00)

- Current main generic API dispatch selects `biner_session` and calls `requireUser()` without a User-role assertion. Synthetic Admin-token-in-Member-cookie reproduction returned 200 from `GET /api/wallet`; CI #567 reproduced expected-403/actual-200.
- PR #40 candidate commit `da17d319dc19b5aac3b2475535e663769ab9f2f1` adds a shared `requireRole(user,['user'])` for `biner_session` routes, excluding only exact POST `/api/owner/bootstrap` (which checks User role in its handler). CI for the correction is pending.
- Evidence: `evidence/member-api-session-role-bypass-20261212.md`. Production main remains unchanged.


### Candidate validation — Member session role gate (2026-12-12T17:29:36+07:00)

- PR #40 commit `da17d319dc19b5aac3b2475535e663769ab9f2f1` implements the shared User-role guard. CI #568 SUCCESS: `npm run check` PASS; `npm test` 415/415 PASS; local D1 migration/export/restore 22 migrations, 19 tables, 0 FK violations. Production deployment skipped.
- This closes the candidate-code regression only. Current main/production still lacks the guard until PR #40 is reviewed/merged/deployed under change control.


## Run 61 — API consumers, CORS and edge security refresh — 2026-12-12T20:34:40+07:00

Evidence: evidence/api-consumer-cors-security-20261212.md.

- Current-main CORS_HEADERS (src/index.js:63–72) contains security headers only. routeApi (905–911) has no OPTIONS handler; the browser helper (src/ui.js:3378) uses relative same-origin fetch with credentials include, and CSP connect-src is self (src/index.js:2074, 2083).
- Seven-day Cloudflare Workers Observability dry query returned 1,126 same-origin API events. It still observes 32 GET calls each to /api/wallet, /api/transactions and /api/trading/positions, matching current-main Member refresh. Two POST /api/dipay/invoices attempts returned 503.
- Eight cross-site API events were returned: four GET /api/health (200, no Origin/Referer) and four GET /api/auth/google/callback (302, Referer accounts.google.com). No other cross-site API route was returned. Worker telemetry had zero OPTIONS API events; prior CI preflight returned 403 at Cloudflare edge, not a proven Worker response.
- Zone ruleset inventory contains no http_response_headers_transform phase and only one custom edge rate-limit rule for leaked credentials. No generic API edge rate limit was found.
- Zone settings show always_use_https=off, HSTS disabled/max_age=0, minimum TLS 1.0, SSL full and TLS 1.3 on. Worker response headers add nosniff but no HSTS. This is a HIGH security-hardening risk; no setting was changed.
- Session cookies use Secure/HttpOnly/SameSite=Lax, but source has no explicit Origin/Referer or CSRF-token middleware. Public MOU UUID signing has no caller-origin check; it uses a conditional one-time state transition.
- External private/no-Origin/server-to-server caller ownership remains BELUM DIKETAHUI. API/CORS inventory remains PARTIAL; Gate 0 remains NO-GO. No source, deployment, zone, D1 or user data changed.


## Run 62 — CSRF, request-body, method and rate-limit coverage (2026-12-12T21:33:30+07:00)

Evidence: `evidence/api-csrf-body-method-rate-limit-20261212.md`.

- Current-main `readJson(request)` at `src/index.js:79–82` directly calls `request.json()`; no global Content-Length or streamed-byte cap. Public MOU signing parses the complete body before applying its 600,000-character signature field limit. Deposit proof validation is also post-parse; Dipay callback reads the body before its 65,536-character check.
- Source scan: 14/14 assertions PASS. No explicit Origin/Referer/CSRF token/Sec-Fetch-Site checks, no Worker OPTIONS handler, no common method allowlist/405 response. Dipay callback is the only explicit 405 route.
- Cookies are Secure/HttpOnly; default User/Admin SameSite=Lax, Owner SameSite=Strict. A direct exploitable browser CSRF path was not demonstrated; explicit defense-in-depth remains absent and same-site subdomain/private caller behavior is BELUM DIKETAHUI.
- Current rate limits: auth failures 8/900 seconds (IP or IP+identifier/role keys); trade-open 30/User/60 seconds. No general per-route limiter found for public MOU, Dipay invoice, profile/password, notifications, deposits, withdrawals, exchange, or Admin/Owner mutation routes. Idempotency is not rate limiting.
- Synthetic pre-fix helper reproduction: 2 MiB JSON parsed; text/plain carrying valid JSON accepted; malformed JSON returned 400. This is helper-level evidence, not a production Worker load test.
- Candidate remediation PR #42 adds a streaming 700 KiB cap only to public MOU signing and four runtime regression tests. CI run #570 passed `npm run check && npm test`; deploy job SKIPPED. PR is draft/unmerged. Other `readJson(request)` routes remain unbounded.
- Main source blob: `3404333204784e93bfa5aaba4bcc00dd12041dae`; main SHA remains `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- Production Worker v65 remains 100%; D1 read-only inventory returned 19 application tables + internal `_cf_KV`, `rowsWritten=0`; `changed_db=false`.
- API status remains PARTIAL / NO-GO. Private/no-Origin consumers and route-level abuse controls remain open.


### Candidate update — global/auth body ceilings (2026-12-12T21:37:20+07:00)

- PR #42 now proposes a 2.5 MiB streaming default for every `readJson(request)` call; User registration/login are limited to 8 KiB, Admin/Owner control login to 8 KiB, and public MOU signing to 700 KiB.
- Eight candidate-source assertions PASS. Only one direct `request.json()` call remains, inside the bounded helper.
- Candidate PR head `c41341bcbc690658600300ec164e3048c76d086d`; GitHub Actions run #573 PASS: `npm run check` PASS and `npm test` 380/380 PASS; production deployment SKIPPED.
- Run #572 initially failed three isolated control-login tests because the extracted VM helper lacked a new constant; candidate changed that call site to the literal 8 KiB and rerun #573 passed. Existing tests were preserved.
- Candidate PR remains draft/unmerged; current main and production are unchanged.
- Current-main state-changing route/rate-limit matrix is recorded in `evidence/api-csrf-body-method-rate-limit-20261212.md`. Rate limits remain limited to auth failures and trade-open; other mutation routes have no explicit route-level limiter.
- API security remains PARTIAL / NO-GO: CSRF/origin policy, generic rate-limit coverage, method handling and private/no-Origin caller ownership remain unresolved.


### Fresh edge rate-limit verification — 2026-12-12T21:38:10+07:00

- Zone `biner.my.id` active; current `http_ratelimit` entrypoint contains exactly one enabled leaked-credential block rule (5 requests/10s; `ip.src` + `cf.colo.id`; 10s mitigation).
- No generic API path/method rate-limit rule is present.
- This was a GET-only verification. No zone rule/settings or Worker changed.
- A broad edge rule is not safe to add while private/no-Origin server-to-server caller ownership remains BELUM DIKETAHUI. The current source/telemetry matrix is recorded in `evidence/api-csrf-body-method-rate-limit-20261212.md`.


## Run 65 — external consumer and provider configuration verification (2026-12-12T21:40:20+07:00)

Evidence: `evidence/external-consumer-owner-config-20261212.md`.

- Deployed Worker diagram confirms the existing custom domain, workers.dev hostname and D1 binding; no named incoming service binding or queue caller was discovered. Configuration scan does not prove absence of external HTTP callers.
- Worker secret names present: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No values were read.
- Google OAuth is the browser redirect consumer: `/api/auth/google/start` → Google authorization/token/JWKS endpoints → `/api/auth/google/callback`; redirect URI defaults to the existing domain and flow validates state, nonce, PKCE and ID-token claims.
- Dipay is the only explicit server-to-server callback integration in current-main source: `POST /api/dipay/callback`, HMAC-SHA256 using `DIPAY_API_KEY` or `DIPAY_SANDBOX_API_KEY`. Neither key nor `DIPAY_MODE` is configured. Invoice creation defaults to sandbox and returns `503 DIPAY_CREDENTIALS_MISSING` before outbound request. Prior seven-day telemetry saw two invoice POSTs return 503; callback event count remains BELUM DIKETAHUI.
- No additional private/no-Origin caller was established. Unknown external callers remain BELUM DIKETAHUI.
- Owner control login requires OWNER_USERNAME/OWNER_PASSWORD; bootstrap requires BINER_BOOTSTRAP_KEY. All three secret names are absent. Production aggregate-only SELECT shows 0 active Owners and owner_guard row count 0 (Admin 1, User 3). This is a critical auth/Owner-readiness blocker.
- All Cloudflare calls were GET-only; D1 was SELECT-only; `rows_written=0`; `changed_db=false`. No secret values, user PII or production data were changed.
- Gate 0 remains NO-GO. Next: synthetic QA verification of the existing Owner bootstrap guard and fail-closed behavior.


### Owner bootstrap route — confirmed session-selection defect (2026-12-12T21:45:20+07:00)

- Current main selects `biner_owner_session` for every `/api/owner/*` path before dispatching `POST /api/owner/bootstrap`; this prevents a normal User `biner_session` from reaching the handler. Synthetic current-main test reproduced HTTP 401 before bootstrap-key validation.
- Candidate PR #40 selects `biner_session` only for the exact bootstrap POST, enforces active User role, atomically claims the owner guard/promotes the first User/writes audit/creates a separate strict Owner session, and rejects a second claimant.
- Candidate CI #576 PASS: `npm run check`, `npm test` 418/418; local D1 migration/export/restore PASS (19 tables, 22 migrations, 0 FK violations); deploy skipped.
- PR #40 remains draft/unmerged. Production Owner secrets/bootstrap key are absent and active Owner count is zero; no production provisioning was performed.
- Evidence: `evidence/owner-bootstrap-session-repro-20261212.md`. Gate 0 remains NO-GO.
