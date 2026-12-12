# Member API read/write contract refresh — Gate 0

**Capture time:** 2026-12-12T12:29:06+07:00 (Asia/Jakarta)  
**Source:** main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`; `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0`.  
**Method:** read-only source inspection; no authenticated production request or write was sent.

## Shared session and response behavior

- The API router selects `biner_admin_session` for `/api/admin/*`, `biner_owner_session` for `/api/owner/*`, and `biner_session` for the remaining authenticated API paths, then calls `requireUser` before Member handlers.
- `currentUser` resolves the token hash through `sessions` joined to `users`, requires unexpired session and ACTIVE user, and returns the server-derived `user.id` and role. The Member profile, wallet, transaction, MOU inbox and notification queries bind that `user.id`; no request-body user ID controls Member ownership.
- Profile, wallet, transactions and notifications rely on the Member cookie namespace and do not repeat an explicit `requireRole(user,['user'])` in each handler. The authenticated MOU handlers do repeat the User role check. Admin/Owner cookie namespaces are distinct and their route prefixes are centrally role-gated.
- JSON responses use `Cache-Control: no-store`; errors use `{ok:false,error:{code,message}}`. `readJson` converts malformed JSON to HTTP 400, default `BAD_REQUEST`; no common request-body byte cap is visible in that helper.

## Member route contract

| Route | Auth / ownership | Request and response | Validation / errors | Retry, rate and limits |
|---|---|---|---|---|
| `PATCH /api/profile` | Member session namespace; update target is `user.id` | JSON `{name}`; success `{ok:true,display_name}` | trimmed name 2–70 chars; invalid name HTTP 400 `BAD_REQUEST` | no Idempotency-Key or route-specific rate limiter found; repeat update is a set-to-value write |
| `POST /api/profile/password` | Member session namespace; password row and session deletion bind `user.id` | JSON `{currentPassword,newPassword}`; success `{ok:true}` plus replacement Member cookie | old password mismatch HTTP 401; new password 10–128 chars or HTTP 400; both currently use default `BAD_REQUEST` code | deletes all sessions for that user, then creates one new session; no route-specific rate limiter or idempotency key found |
| `GET /api/wallet` | Member session namespace; `walletRows(env,user.id)` | `{ok,wallets,totalIdr,valuationComplete,valuationSource,marketSource,marketAvailable,exchangeRateSource}` | live rate/market failures are swallowed to unavailable values; no Koin response fields | no pagination or route-specific rate limiter; legacy valuation may be incomplete |
| `GET /api/transactions` | Member session namespace; each source query filters `user.id` | `{ok,transactions}`; combines ledger, deposits, withdrawals, exchanges and positions | source caps 150 ledger / 100 each other category; merged list sorted and truncated to 50; no cursor/offset | read-only; no pagination or route-specific rate limiter |
| `GET /api/notifications` | Member session namespace; both items and unread count filter `user.id` | query `unread=true|false`, `limit` default 30; success `{ok,items,unreadCount}` | integer limit 1–100; invalid limit HTTP 400 `INVALID_NOTIFICATION_LIMIT` | no route-specific rate limiter; no pagination cursor |
| `POST /api/notifications` | Member session namespace; UPDATE and lookup both filter `user.id` | JSON `{markAllRead:true}` or `{notificationId}`; success `{ok,marked,count}` or `{ok,notificationId,marked:true}` | notification ID required, max 80; missing/foreign ID 404 `NOTIFICATION_NOT_FOUND` | mark-read is naturally repeatable; no Idempotency-Key or route-specific rate limiter found |
| `GET /api/market` | Public; no Member session required | `rates=exchange` returns rate data; `symbol/interval` returns ticker and SANDBOX mode; no query returns market snapshot or unavailable empty snapshot | symbol/rate provider failures return 503; snapshot failure is represented as HTTP 200 with `marketAvailable:false` | no route-specific rate limiter in router; provider/cache/freshness details belong to MARKET_REFERENCE_AUDIT |

**Source ranges:** session helpers `src/index.js:236-260`; route selection and Member handlers `1092-1287`; market `963-989`; shared response helpers `70-82`.

## API and product boundary

- No `/api/koin/*`, create-round, active-round, round-history, result/settlement, Koin balance/ledger, effective-Winrate or policy route exists in current main. The UI's `data-koin-*` handlers remain client-side presentation and do not call a Koin API.
- `GET /api/wallet` and `GET /api/transactions` are legacy economic wallet/history contracts. Their IDR valuation, deposit/withdrawal/exchange and trading content cannot serve as the final non-cash Koin balance or history.
- Legacy `POST /api/trading/open` consumes market prices for margin/position creation; that does not establish a Koin outcome dependency. Final Koin Market Reference remains unimplemented and must be visual-only.
- No route-specific retry-after response or standard retry contract is visible for these Member handlers. Error behavior beyond the explicit validation branches and underlying D1/provider exceptions remains **BELUM DIKETAHUI**.
- No explicit `OPTIONS` handler or `Access-Control-Allow-*` response header is present in the inspected source. The in-repo UI uses same-origin credentials; cross-origin API support is not established.

## Gate 0 result

This refresh confirms server-derived Member owner IDs for the inspected profile/wallet/history/notification handlers and captures their request/response contracts. It does not prove exhaustive A/B tampering rejection for every route, dynamic integration behavior, production Owner readiness, Koin API/schema/outcome or full external-client attribution. Those remain open. No production request, D1 query, DML, migration or source change was performed in this evidence pass.
