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
