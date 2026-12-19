## Run 329 current-main versus deployed API parity

- Current main `src/koin-engine.js` returns HTTP 410 `LEGACY_FEATURE_DISABLED` for `GET /api/admin/koin/batches`.
- Prior deployed v89 bundle evidence shows its batch endpoint still provides a historical read-only listing. No batch allocator is present in the active engine; exact deployed Worker parity with current main remains unproven.
- Production D1 migration 0028 rejects new BATCH_QUOTA policy rows and BATCH_QUOTA rounds, but migration 0033's INSERT/UPDATE guards on `koin_policy_batches` are not live. The table boundary therefore remains mutable.
- PR #128 exact head `5bc6846bd1452f6e6814d72f693c748a5f10aeae`, Actions #50436204059: **412/412 PASS**; deploy SKIPPED. PR #128 is OPEN/DRAFT and candidate-only; production role/cookie/CSRF parity remains unproven.
- Member ownership remains server-session-derived in current main. Live A/B Koin ownership acceptance remains BELUM DIKETAHUI because production Koin accounts/rounds/ledger are empty.

Evidence: `evidence/run329-live-authority-ci-d1-reconciliation-20261219-1031wib.md`.

---

## Current main API contract reconciliation — Run 327 (2026-12-19)

This section is current source-level evidence; older “no Koin API on main” statements below are historical and superseded.

- `src/index.js` dispatches `/api/koin/*` and `/api/admin/koin/*` to `handleKoinRequest` in `src/koin-engine.js`; the scheduled Worker invokes `settleDueRounds`.
- Member routes: GET `/api/koin/policy`, GET `/api/koin/account`, GET/POST `/api/koin/rounds`, GET round detail, GET `/api/koin/ledger`.
- Admin routes: GET `/api/admin/koin/overview`, GET/POST `/api/admin/koin/policies` (Global and Per User), POST `/api/admin/koin/pause`, POST `/api/admin/koin/accounts/:userId/provision`, GET `/api/admin/koin/audit`, GET `/api/admin/koin/batches` (historical read-only listing).
- Member ownership is session-derived: account, round and ledger handlers use the server-resolved `user.id`; round creation does not trust a free client-supplied owner ID. Per User target IDs are Admin-only policy inputs.
- Active policy writes/rounds are PROBABILITY only. BATCH_QUOTA is retired; the historical batch GET does not enable batch allocation.
- Payout is 0.85–0.95 profit / 1.85x–1.95x total including stake. Admin Winrate 0–100% controls outcome separately. The ZIP's 0.89–0.95 wording is obsolete.
- There is no Top Up/payment/invoice/checkout API in the Koin engine. Legacy deposit/withdrawal/exchange routes are separate legacy financial routes and are centrally retired; they are not Koin operations.
- Production Worker v89 and D1 migration 0028 remain older than current main; Koin operational rows are zero. Source/API existence does not prove deployed runtime acceptance.

Evidence: Run 327 evidence and `src/koin-engine.js` route dispatch. Gate 0 remains NO-GO.

---

## Run 304 — current main Koin API revalidation (2026-12-18)

Verified source handlers in `src/koin-engine.js`:

**Member**
- `GET /api/koin/policy`
- `GET /api/koin/account`
- `GET|POST /api/koin/rounds`
- `GET /api/koin/rounds/:id`
- `GET /api/koin/ledger`

**Admin**
- `GET /api/admin/koin/overview`
- `GET /api/admin/koin/policies`
- `GET /api/admin/koin/audit`
- `GET /api/admin/koin/batches` (legacy batch route is retired by current main)
- `POST /api/admin/koin/policies/global`
- `POST /api/admin/koin/policies/per-user`
- `POST /api/admin/koin/pause`
- `POST /api/admin/koin/accounts/:id/provision`

Member account, round, and ledger queries bind the authenticated session's `user.id`; round creation receives the session-resolved user object and does not trust a client-supplied owner ID. Per User target IDs in Admin policy requests are validated against an active, verified Member. Policy writes reject client `distributionMode`/`batchSize`, force `batchSize=null`, and therefore cannot satisfy the ZIP's `BATCH_QUOTA`.

Legacy wallet/deposit/withdrawal/exchange/Dipay/trading mutation paths return `410 LEGACY_FEATURE_DISABLED`; legacy tables remain in D1.

Owner bootstrap remains blocked: production Worker v89 lacks `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` binding names; production Owner and owner_guard counts are both zero. PR #102 remains open/unmerged and is based on an older main SHA.

Full evidence: [Run 304 reconciliation](evidence/run304-current-main-production-reconciliation-20261218.md).

---

## Run 282 — active Worker v89 Koin API route inventory

**Member routes** (session-resolved Member):
- `GET /api/koin/account` — account/balance summary; invokes due-round settlement first.
- `GET /api/koin/rounds` — current/history rounds; invokes due-round settlement first.
- `GET /api/koin/rounds/:id` — one owned round.
- `POST /api/koin/rounds` — create round; requires `Idempotency-Key`; symbol, direction, stake, duration; server resolves policy/outcome and inserts round.
- `GET /api/koin/policy` — effective policy disclosure.
- `GET /api/koin/ledger` — owned ledger; invokes due-round settlement first.

**Admin routes** (Admin session in deployed v89):
- `GET /api/admin/koin/overview`, `GET /api/admin/koin/policies`, `GET /api/admin/koin/audit`, `GET /api/admin/koin/batches`.
- `POST /api/admin/koin/policies/global`, `POST /api/admin/koin/policies/per-user`, `POST /api/admin/koin/pause`, `POST /api/admin/koin/accounts/:id/provision`; `GET /api/admin/koin/accounts/:id`.
- Policy writes require target winrate, reason and idempotency key. The deployed handler rejects `distributionMode`, `mode`, and `batchSize`; Global policy is forced to PROBABILITY.
- Provision requires amount and reason; account/ledger effects are trigger-backed.

**Observed error codes:** `KOIN_ACCOUNT_NOT_PROVISIONED`, `KOIN_AMOUNT_OUT_OF_RANGE`, `KOIN_POLICY_NOT_CONFIGURED`, `KOIN_POLICY_PAUSED`, `KOIN_REQUEST_FAILED`, `KOIN_STAKE_OUT_OF_RANGE`, `KOIN_TARGET_USER_INVALID`. Other generic HTTP/auth/validation errors are still to be exhaustively enumerated.

**Session/owner enforcement:** deployed dispatcher chooses `biner_admin_session` for `/api/admin/*`, `biner_owner_session` only for `/api/owner/*`. Koin Admin paths are under `/api/admin/koin/*`; the deployed bundle lacks `requireKoinAdminUser`, so Owner cookie fallback is not applied to those routes. Current main contains a newer helper but is not the active Worker source.

**Frontend consumers:** active Member `src/ui.js` contains no calls to `/api/koin/account`, `/api/koin/rounds`, `/api/koin/ledger`, or `/api/koin/policy`. Member Koin pages therefore remain static/preview-only and do not trigger round lifecycle or recovery. Admin UI calls overview/policies and submits Global/Per User/provision forms; it does not call pause or batches endpoints. Rate limit/retry policy and external API consumers remain BELUM DIKETAHUI.

---

## Run 282 — deployed Worker session selection for Koin Admin

Direct inspection of active Worker v89 script content confirms:

- `currentUser(request, env, cookieName)` reads only the supplied session cookie and resolves the user from the hashed `sessions.token_hash` row.
- The deployed request dispatcher selects `biner_admin_session` for every `/api/admin/*` path, `biner_owner_session` only for `/api/owner/*`, and `biner_session` otherwise.
- Koin Admin endpoints are under `/api/admin/koin/*`. The deployed `handleKoinRequest` accepts roles `admin` or `owner`, but the route supplies a user resolved from the Admin cookie only. An Owner cookie is not selected for this path. The deployed bundle does not contain `requireKoinAdminUser`.
- Current main has a newer Owner fallback helper, but it is not present in the active Worker bundle. Active Worker bindings also lack Owner credential/bootstrap secret names.

Result: Member identity is session-derived, but Owner access to Koin Admin is not established and is blocked by the deployed cookie-path selection. Exact request/response schemas and external consumers still require full inventory.

---

## Run 282 — current main session boundary

- Main `src/index.js`: `currentUser` resolves the actor from a hashed server-side session cookie and checks the Owner guard; `requireKoinAdminUser` accepts Admin session then guard-bound Owner session. The Koin dispatcher passes the server-resolved user into `handleKoinRequest` (source around lines 84–114 and 753–760).
- Active Worker v89 does not expose Owner credential/bootstrap secret bindings; Owner login/bootstrap remains unavailable in production. Owner user and guard row counts are both zero.
- Koin route-level A/B tests are being rebased in PR #108; they exercise handler ownership, not a full deployed-session flow. Production Owner/session readiness remains NO-GO.

---

## Run 277C — legacy financial API retirement gate

- Deployed Worker source contains LEGACY_DISABLED_API_ROUTES for wallet, transactions, deposits, withdrawals, exchange, trading, Admin deposit/withdrawal/position/trade/account, Admin wallet adjustment, and Owner wallet/activity endpoints.
- isLegacyFinancialApiRoute() also matches Dipay callback/invoice/status, legacy trade close/settlement, deposit/withdrawal proof and approval/rejection, and legacy MOU routes. routeApi() returns HTTP 410 with code LEGACY_FEATURE_DISABLED before normal API dispatch.
- This is source-proven retirement behavior; direct HTTP verification was unavailable in this run, so live 410 status remains BELUM DIKETAHUI.
- Residual UI code remains: Deposit IDR / Transfer and Admin QRIS form. The Member Log still has an enabled Top Up tab and detail route. These controls can call retired endpoints or navigate to a Top Up detail page; they do not meet the active ZIP disabled Segera Hadir requirement.
- No legacy financial API was called, and no deposit/withdrawal/exchange/QRIS/Top Up operation was attempted.
- Evidence: evidence/run277-live-revalidation-20261217-2025wib.md.

---

## Run 277 — deployed session dispatch for Koin Admin APIs

- The active Worker dispatches all `/api/admin/*` routes through `biner_admin_session` before `handleKoinRequest`. The Koin Admin handler itself accepts roles `admin` or `owner`, but the deployed session selection prevents a guard-valid Owner session from reaching that role check.
- Owner login issues `biner_owner_session`. Main source has a first-bootstrap special case, but it is absent from the active Worker source. The deployed `/api/owner/bootstrap` route requires an Owner session and `BINER_BOOTSTRAP_KEY`; the corresponding binding name is absent from active version metadata.
- PR #106 adds the Admin-first / guard-valid-Owner fallback helper and Member-denial regression tests. Exact-head validation passed; PR remains unmerged and deploy job skipped.
- No endpoint request was sent to mutate production. Evidence and current dispatch snippet: `evidence/run277-live-revalidation-20261217-2025wib.md`.

---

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


## Run 77 — current-main route-pattern coverage and Owner bootstrap correction — 2026-12-12T23:22:11+07:00

- Mechanical scan of current-main `src/index.js` found 58 distinct API route-match patterns (exact/prefix/includes/regex). All 58 path literals/patterns occur in this inventory; no literal route pattern was missing.
- Two route dispatchers do not declare method in the same condition: `/api/trade/open` is rewritten to `/api/trading/open`; `/api/dipay/callback` delegates method/signature checks to its handler.
- **Correction to Run 76:** direct source at `src/index.js` around line 1492 confirms current main DOES contain `POST /api/owner/bootstrap`. GitHub code search was a false negative. The route requires missing `BINER_BOOTSTRAP_KEY`, uses the server-session `user.id`, performs sequential guard/role/audit statements, and does not create a distinct Owner session. PR #40 candidate improves batch/session handling but remains draft/unmerged.
- Evidence: `evidence/api-route-pattern-coverage-owner-bootstrap-correction-20261212-2322wib.md`.


## Run 80 — API dispatcher method mapping — 2026-12-12T23:53:11+07:00 (Asia/Jakarta)

- Current-main source blob `src/index.js` `3404333204784e93bfa5aaba4bcc00dd12041dae` was inspected around both dispatchers previously marked as method-mapping gaps.
- `/api/trade/open` is rewritten to `/api/trading/open` at line 908 before method dispatch. The canonical handler accepts POST only at line 1413; unmatched methods fall through to HTTP 404 / `NOT_FOUND` at the API dispatcher fallback. No direct alias runtime test exists; existing trade rate-limit test calls only the canonical path.
- `/api/dipay/callback` is dispatched before session auth at line 911. Its handler enforces POST-only HTTP 405, raw-body/JSON limits, sandbox flag, mode-specific HMAC key and signature, event filtering, invoice lookup and conditional settlement batch (lines 766–792).
- `tests/dipay-callback.test.mjs` blob `e94405d2a254bd2daf26402033515c4023cccdc3` covers missing key, missing sandbox, invalid HMAC before D1 access, non-POST 405 and test-event acknowledgement. A valid signed `invoice.paid` success/settlement test was not found. Dipay production key bindings are absent and successful callback behavior remains BELUM DIKETAHUI.
- Evidence: `evidence/api-dispatcher-method-map-20261212-2353wib.md`.
- Result: both dispatcher method contracts mapped; API overall remains PARTIAL/NO-GO because positive provider flow, external consumers, CORS/CSRF, rate limits and Koin APIs remain unresolved.

## Run 81 — Admin/Owner legacy financial dependency refresh — 2026-12-12T23:58:33+07:00

- Revalidated the existing source-backed route-to-UI matrix against current main. Admin UI still calls legacy deposits/withdrawals/proofs, trades/settlement and wallet adjustment; Owner UI still calls activity, system pause/resume, Admin management and proof reads. Owner wallets and Admin/Owner audit routes have no literal UI caller found; external ownership remains BELUM DIKETAHUI.
- Fresh seven-day Cloudflare Workers Observability aggregate (2026-12-05T23:53:11+07:00 to 2026-12-12T23:53:11+07:00), filtered to Worker `biner`, shows only one Admin/Owner group: same-origin `POST /api/admin/login`, HTTP 200, count 1. No Admin/Owner financial API call was observed in this refreshed window. Previous 23:27 snapshot's 24 no-Origin/no-Referer GET probes (all 401) are now outside this rolling window.
- Fresh production D1 SELECT: 18 wallet rows across six assets, all available/locked totals zero; ledger=0, deposits=0, withdrawals=0, positions=0, notifications=0, audit_logs=10, Owner role rows=0. `rows_written=0`; `changed_db=false`.
- PR #41 remains unmerged and restricts Member role only; it does not retire Admin/Owner legacy routes. PR #40 remains draft/unmerged and adds an Admin wallet target-role guard only in candidate source.
- Evidence: `evidence/admin-owner-legacy-financial-dependency-refresh-20261212-2358wib.md`.
- Decision: observed current usage is low/zero for legacy financial routes, but private/server-to-server callers and ownership of orphaned Owner wallets/Admin/Owner audit routes remain BELUM DIKETAHUI. Do not retire those routes on telemetry absence alone. API/overall Gate 0 remains PARTIAL/NO-GO.

## Run 83 — direct trade-open alias method integration — 2026-12-13T00:05:27+07:00

- The Wrangler local-D1 integration uses a valid Member session and requests `GET /api/trade/open`.
- The alias is normalized to `/api/trading/open`; because the canonical handler is POST-only, the Worker returns HTTP 404 / `NOT_FOUND`.
- The test confirms no position, wallet, ledger or idempotency state changes. This closes the direct non-POST alias runtime-test gap.
- The POST legacy trading path remains separately guarded only by PR #41's unmerged Member non-cash boundary candidate; no production route was changed.
- Evidence: `evidence/admin-wallet-adjustment-local-d1-20261213-0005wib.md`.

## Run 84 — Member non-cash API boundary local-D1 proof — 2026-12-13T00:07:57+07:00

- PR #41 candidate adds `tests/gate0-member-noncash-boundary-local-d1.integration.test.mjs`.
- A real Wrangler Worker + local D1 session verifies 11 legacy Member endpoints/aliases return HTTP 410 / `KOIN_NON_CASH_SCOPE` before the legacy handlers execute: wallet, transactions, positions, Dipay invoice/status, deposit, withdrawal, exchange, trading open, legacy trade-open alias and position close.
- Wallet, ledger, deposit, withdrawal, position, idempotency, audit and Member-role snapshots remain unchanged. CI #586 validation PASS, 349/349 tests, 0 skipped; production deployment SKIPPED.
- Evidence: `evidence/member-noncash-local-d1-20261213-0007wib.md`.
- This is candidate-only. Main production Member money/asset routes remain present until PR #41 is merged/deployed; overall Gate 0 remains NO-GO.


## Run 88 — Dipay callback positive-path / external-consumer audit — 2026-12-13T00:29:41.645+07:00 (Asia/Jakarta)

- `POST /api/dipay/callback` is a public external webhook, signed with HMAC-SHA256 over the raw body and `X-Dipay-Signature`; invoice identity, ref, amount, total, paid status and sandbox flag are checked (`src/index.js:652-663,691-705,906-934`).
- Sandbox paid callback only updates provider state and inserts `DIPAY_SANDBOX_PAID` audit; it explicitly does not credit wallet or ledger. Live path still has legacy IDR wallet/ledger credit code with invoice-derived idempotency key (`706-764`); it was not executed.
- Active Worker v65 has no `DIPAY_API_KEY` / `DIPAY_SANDBOX_API_KEY` bindings. Production D1 SELECT reports zero Dipay invoice rows and zero pending Dipay invoices. Actual provider dashboard registration/external callback consumer remains BELUM DIKETAHUI.
- Added a positive signed sandbox callback regression into PR #41's existing local-D1 Worker test (head `9a4df5006075e826b5d28f2b8dae5fe47fb42dce`); it asserts wallet and ledger remain unchanged and duplicate callback is idempotent. CI #587/#588 exposed D1 migration race, duplicate response-body read and extra Worker socket collision; test was consolidated into the existing Worker and corrected. CI #589 was IN PROGRESS at evidence capture; no pass claimed.
- Evidence: `docs/gate0/evidence/dipay-callback-sandbox-positive-path-20261213-0029wib.md`. API/external-consumer inventory remains PARTIAL/NO-GO until CI #589 and provider registration are resolved.


### CI #589 close-out — 2026-12-13T00:30:36.567+07:00 (Asia/Jakarta)

- PR #41 head `9a4df5006075e826b5d28f2b8dae5fe47fb42dce`; CI #589 / `49004006047` SUCCESS. `npm run check` PASS; `npm test` 349/349 PASS; target local-D1 sandbox callback test PASS.
- First signed sandbox callback marks provider paid with `walletCredited=false`; wallet and ledger remain unchanged. Duplicate callback is idempotent and adds no second audit row.
- Deploy job SKIPPED. Actual provider dashboard registration remains BELUM DIKETAHUI; live credit path remains unexecuted and outside Koin scope. Evidence: `docs/gate0/evidence/dipay-callback-sandbox-positive-path-20261213-0029wib.md`.


## Run 90 — G0-API-CORS-SECURITY-090 — 2026-12-13T00:32:03.400+07:00 (Asia/Jakarta)

- Current main `src/index.js` `CORS_HEADERS` contains security headers only; no Access-Control-Allow headers, no explicit OPTIONS handler, no Origin/Referer/Sec-Fetch-Site/CSRF-token validation found.
- Session cookies are HttpOnly/Secure/SameSite=Lax; Owner uses Strict. This is not an explicit CSRF/Origin policy. HSTS is absent in Worker source; Cloudflare zone-level HSTS/WAF settings remain BELUM DIKETAHUI.
- Auth/registration limit: 8 failed attempts in 15 minutes; Trade open: 30 per user per 60 seconds. No Retry-After header and no general API limit found for public market/health/config/MOU/Dipay endpoints.
- Existing tests cover the 31st trade-open request; auth fake-D1 test models increment/reset but not exact threshold; no dedicated CORS/OPTIONS/CSRF/Retry-After tests.
- Evidence: `docs/gate0/evidence/api-cors-security-rate-limit-20261213-0032wib.md`. Source-level inventory complete; API security acceptance remains PARTIAL/NO-GO.


## Run 94 — session ownership and resource-ID enforcement — 2026-12-13T00:42:24.569+07:00

- Member wallet/transaction-ledger/position/profile/notification/MOU/invoice reads and mutations are scoped with the session-derived `user.id`; notification and MOU mutation also bind resource ID and owner ID. Evidence: `docs/gate0/evidence/api-owner-resource-isolation-20261213-0042wib.md`.
- Main still lacks explicit `role='user'` guard for `biner_session` routes; Owner bootstrap selects Owner cookie and is unreachable from Member session. PR #40 candidate fixes and adds A/B tests, CI #585 419/419 PASS; draft/unmerged.
- API/auth inventory remains PARTIAL/NO-GO until candidate is accepted and production Owner bootstrap is configured.


## Run 96 — G0-API-ROUTE-INVENTORY-096 — 2026-12-13T01:26:55+07:00

- Reconciled the current-main Worker dispatcher from src/index.js lines 908–2016 and corrected the route-count convention: 58 normalized route templates, 66 handler branches, 68 concrete method/action variants after expanding approve/reject, plus one /api/trade/open → /api/trading/open alias rewrite.
- Added the complete 58-template method/auth/request/response/ownership matrix and known external-consumer map in evidence/api-route-contract-matrix-20261213-0126wib.md.
- Confirmed the shared JSON success/error envelope, route-specific response shapes, unsupported-method fallthrough, callback HMAC contract, same-origin UI/MOU clients, OAuth and Dipay integrations.
- Reconfirmed source gaps: no common Member role='user' guard on all biner_session routes; Owner bootstrap is routed through Owner cookie before its handler; Admin wallet adjustment target role is not constrained in main; no Koin routes; full live schemas and arbitrary external callers remain BELUM DIKETAHUI.
- Refreshed D1 schema with SELECT-only sqlite_master query: 18 application tables plus d1_migrations; no Koin/round/policy/batch tables. Query metadata rows_read=118, rows_written=0, changes=0, changed_db=false.
- Current API inventory is source-level COMPLETE but runtime/auth/external-consumer acceptance remains PARTIAL / NO-GO. No production resource or data was changed.

Evidence: docs/gate0/evidence/api-route-contract-matrix-20261213-0126wib.md.

## Run 97 — local-D1 method and OPTIONS regression — 2026-12-13T02:22:09+07:00

- Candidate PR #40 already proves GET `/api/trade/open` falls through to 404 without changing positions, wallet, ledger or idempotency state; CI #585 passed.
- Added candidate-only local-D1 assertions in commit `2d6ce1bf1d3eccbbca9db1f66fb5ae56800dbdab`: unauthenticated OPTIONS preflight, authenticated OPTIONS on Member wallet, POST on GET-only health, DELETE wallet and PUT profile. The test snapshots wallet, ledger, positions, idempotency, audit and profile before/after.
- The existing live OPTIONS probe only proves that no `Access-Control-Allow-Origin` is emitted. The new local-D1 assertions extend this to status/method fallback and no-mutation behavior.
- The new commit has no associated Actions run at evidence capture; its test result is **PENDING CI**. Do not mark this sub-item closed.
- Member/Admin cookie separation, A/B foreign-ID rejection and Admin target-role/race tests are present in PR #40; CI #585 passed 419/419. Positive signed sandbox callback, failure modes and duplicate idempotency are present in PR #41; CI #589 passed 349/349.
- Evidence: `evidence/api-local-d1-contract-regression-20261213-0222wib.md`.
- Overall API security/auth acceptance remains PARTIAL/NO-GO; no production mutation.

## Run 97 CI #590 close-out — API method matrix — 2026-12-12T19:24:13Z

- The exact new PR #40 commit `2d6ce1bf1d3eccbbca9db1f66fb5ae56800dbdab` passed CI #590 / run `49015887373`: `npm run check` PASS; `npm test` 419/419, 0 skipped; local D1 migration/export/restore PASS (19 tables, 22 migrations, 0 FK violations); deploy SKIPPED.
- Local-D1 method matrix passed: unauthenticated OPTIONS preflight 401; authenticated OPTIONS and unsupported API methods 404/NOT_FOUND; no CORS allow headers; no wallet/ledger/position/idempotency/audit/profile mutation.
- This closes the candidate regression-test gap only. PR #40 remains draft/unmerged; current main still has no explicit CORS/CSRF/OPTIONS policy and no candidate auth/role fixes.
- **API regression item 097: PASS in candidate CI. API/auth acceptance: PARTIAL / NO-GO. Overall Gate 0 remains NO-GO.**
- Evidence: `evidence/api-local-d1-contract-regression-20261213-0222wib.md`.

## Run 98 — Dipay raw webhook body streaming limit — 2026-12-13T02:29:24+07:00

- Current-main Dipay callback used `request.text()` and checked 64 KiB only after full buffering. Candidate PR #42 replaces it with a streaming 65,536-byte reader that checks declared length and cancels streamed overflow before JSON parsing/D1.
- Candidate tests verify declared overflow cancellation, streamed 65,537-byte cancellation, and preservation of the in-limit dashboard test event. Callback error contract remains HTTP 400 / `DIPAY_INVALID_CALLBACK`.
- PR #42 CI #592 / run `49016353100` SUCCESS: `npm run check` PASS; `npm test` 383/383, 0 skipped; deploy SKIPPED. The new tests are tests 82–84.
- Source scan at candidate head finds no remaining direct `request.text()`, `request.arrayBuffer()` or `request.formData()` reads. All active `readJson` call sites use positive limits/default.
- Evidence: `evidence/dipay-callback-raw-body-stream-limit-20261213-0229wib.md`.
- PR #42 remains OPEN/DRAFT/UNMERGED; production main/Worker/D1 unchanged. External Dipay provider registration remains BELUM DIKETAHUI.

## Run 99 — API rate-limit and Retry-After audit — 2026-12-13T03:31:00+07:00

- Current-main source inventory confirms User login, registration and Admin/Owner control login each use an eight-failure / 900-second auth window with a 900-second lockout. Registration consumes attempts before field validation; successful login/registration clears the corresponding key.
- Trade opening allows 30 requests per user per 60 seconds. The limiter already computes retry seconds, but current-main 429 omits the Retry-After header.
- Current-main auth lockout rollover uses `elapsed > 900`; the exact boundary uses the old window. Candidate PR #40 changes this to `>= 900`, clears the expired block, returns remaining seconds from `authBlocked`, and emits Retry-After on all four auth/trade 429 paths.
- Candidate tests add local-D1 auth threshold/reset/Retry-After coverage and trade 30/60-second header/window-reset coverage. Exact PR #40 head `e04c58c2fc9c8532ebb313a3500551f707d2c460` has no Actions run yet; validation is PENDING, not PASS.
- Fresh Cloudflare zone ruleset inspection found one enabled rate-limit rule for leaked credentials only (5 requests / 10 seconds / source IP + colo, 10-second mitigation). No general API rate-limit rule was found.
- No application-level broad limiter found on public market/health/config, public MOU signing, Dipay callback or OAuth callback paths. External caller/retry semantics remain BELUM DIKETAHUI.
- Production D1 read-only counts: auth_attempts=0, trade_open_rate_limits=0; rows_written=0; changed_db=false.
- Evidence: `docs/gate0/evidence/api-rate-limit-retry-20261213-0331wib.md`.
- API rate-limit inventory is source-level COMPLETE; API security/runtime acceptance remains PARTIAL / NO-GO.

### Run 99 addendum — unprotected route and external consumer map

- `POST /api/public/mous/:id/sign` is a public D1-mutating route that stores legacy MOU signature/signer fields and audit metadata; no app-level rate-limit call is present. It is outside BINER v1.1 Koin scope.
- `POST /api/dipay/callback` is dispatched before the common pause/auth path. The Worker generates this callback URL for Dipay invoice requests; provider-side registration and retry policy are BELUM DIKETAHUI.
- Google OAuth start/callback are external redirect/callback paths; provider-side limits and client registration remain BELUM DIKETAHUI.
- Public health/config/market GET paths have no app-level limiter. No broad Cloudflare API rate-limit rule exists.
- Worker architecture discovery found no named incoming service binding or queue caller; arbitrary external HTTP consumers remain unverified.
- CI #595 failed only the over-escaped Retry-After regex assertion (418/419 passed). Corrected test commit `9c8734c23fcd564cbcadb93e448011a144718b6e`; CI #596 is in progress. No pass claimed.
- Evidence: `evidence/api-rate-limit-retry-20261213-0331wib.md`.

## Run 100 — external-consumer and unprotected-route map — 2026-12-13T03:36+07:00

- Dipay source integration uses `https://www.dipayuk.com/api`, callback `https://biner.my.id/api/dipay/callback`, header `X-Dipay-Signature`, and HMAC-SHA256 using the mode-specific API key. Current public Dipay docs at `docs.dipay.id` describe a different QRIS notify header/protocol (`X-PARTNER-ID`, `X-TIMESTAMP`, `X-SIGNATURE`, `CHANNEL-ID`, `X-EXTERNAL-ID`). Product/protocol equivalence is not established; provider registration and retry/backoff remain BELUM DIKETAHUI.
- Dipay callback is dispatched before common pause/auth checks. No live callback/provider probe was run. PR #42 streaming-body candidate remains unmerged; CI #592 passed previously.
- Google OAuth code uses state, nonce and PKCE S256; callback validates state before provider exchange and ID-token signature/claims/nonce. Google Cloud Console client/redirect registration remains BELUM DIKETAHUI. Candidate PR #40 adds a mismatch-state/no-D1 test, commit `7b549b1e10045999cd7cf42fd98735a8fec07fc2`; its CI is PENDING.
- Public MOU signing is an unauthenticated D1-mutating POST with signer fields and no app limiter. Public health/config/market GETs also lack app limiters. Their external callers are BELUM DIKETAHUI.
- Worker architecture graph has no named incoming service binding or queue caller; arbitrary HTTP consumers remain unobservable.
- Task 099 closed at candidate CI level: PR #40 head `9c8734c23fcd564cbcadb93e448011a144718b6e`, CI #596 / `49022898441` SUCCESS; `npm run check` PASS; `npm test` 419/419; local D1 19 tables / 22 migrations / 0 FK violations; deploy SKIPPED.
- Evidence: `evidence/api-external-consumer-20261213-0336wib.md`.

### Run 100 addendum — first-party MOU caller and deployed secret names

- First-party public MOU caller is identified: `/mou/:id` embeds the MOU template client script and POSTs to `/api/public/mous/:id/sign`; `tests/mou-workflow.test.mjs` verifies the route contract. Third-party callers remain BELUM DIKETAHUI.
- Cloudflare secret binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Dipay API key secret names or Owner bootstrap secret names were returned. Plain-text Worker variables were not inspected, so Dipay runtime readiness remains BELUM DIKETAHUI.
- PR #40 current head `7b549b1e10045999cd7cf42fd98735a8fec07fc2`, CI #597 SUCCESS: check PASS; 420/420 tests; local D1 steps PASS; deploy SKIPPED.
- Evidence: `evidence/api-external-consumer-20261213-0336wib.md`.

### Run 104 — Member UI route guard does not cover legacy backend APIs

- Confirmed client-side route leak: `account-settings` from Koin Profile opens legacy wallet/IDR/deposit/withdraw/trading UI on current main. Candidate PR #41 blocks this route and all non-allowlisted Member destinations; CI #599 pending.
- This is only a UI guard. Current Worker still contains legacy deposit/withdraw/exchange/trading endpoints. Whether Member sessions can invoke each endpoint directly, and whether any external consumers rely on them, remains the next API-level check.
- Evidence: `evidence/frontend-legacy-route-guard-20261213-0355wib.md`.

## Run 105 — Member access to legacy money APIs — 2026-12-13T04:05+07:00

- Current main uses the session-derived Member `user.id`, but the legacy wallet, transactions, deposits, withdrawals, exchange, trading positions/open/close, and Dipay invoice create/status routes have no role gate after `requireUser`.
- Existing `tests/deposit-runtime.test.mjs` proves a synthetic `role:'user'` session can POST `/api/deposits` and receive 201 with D1 deposit/idempotency/audit writes. This is a direct closed-loop product-scope violation for BINER Member.
- Candidate PR #41 adds Member-only HTTP 410 `KOIN_NON_CASH_SCOPE` for 11 legacy read/write endpoints before legacy D1 access. Regression tests use synthetic Member session and a D1 stub that rejects any non-session read/write; assert 410 and zero writes.
- Candidate also limits Member refresh to identity/notifications and closes legacy UI route reachability. Admin/Owner paths and external Dipay callback remain separate.
- CI #599 failed 2 stale assertions; corrected in commit `1cb02692dbd1b5ded25c343b725fac75b53e1f26`; CI #600 / run `49024349292` is IN_PROGRESS.
- Evidence: `evidence/api-legacy-member-access-20261213-0405wib.md`.

### Run 105 CI close-out — Member non-cash API guard

- PR #41 exact head `1cb02692dbd1b5ded25c343b725fac75b53e1f26`, CI #600 / run `49024349292`: SUCCESS; `npm run check` PASS; `npm test` 350/350, 0 failures/skips; deploy SKIPPED.
- Candidate Member-only 410 `KOIN_NON_CASH_SCOPE` guard blocks 11 legacy wallet/transaction/deposit/withdrawal/exchange/trading/Dipay invoice endpoints before legacy D1 reads/writes. Synthetic Member session tests assert zero writes.
- Candidate UI allowlist blocks legacy routes and aliases account-settings to Profile; dynamic route test 337 passed.
- PR #41 remains OPEN/UNMERGED; current main and production still expose the legacy routes. External third-party consumers remain BELUM DIKETAHUI.
- Evidence: `evidence/api-legacy-member-access-20261213-0405wib.md`.

### Run 106 — A/B owner enforcement and external consumer mapping

- Source confirms session-derived `user.id` on wallet, transactions/ledger, positions, notifications, profile and Dipay invoice status. No client-supplied `user_id` is used for those main queries.
- Existing notifications suite proves A/B read and mark-read isolation. Candidate adds auth/me and notification query-parameter tampering tests; CI pending.
- Deposit runtime test proves current-main Member can still create a deposit request. Candidate PR #41 blocks Member legacy financial/trading routes with 410 before D1 access (CI #600 PASS).
- No Koin round/log/ledger/stats endpoints or schema exist. External HTTP callers outside repository remain BELUM DIKETAHUI; Worker graph has no named service/queue consumer.
- Evidence: `evidence/auth-ab-ownership-20261213-0415wib.md`.



## Run 107 — Profile PATCH owner binding and A/B candidate

- Current-main `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`: `currentUser()/requireUser()` derive identity from the hashed session cookie (lines 239–260); `PATCH /api/profile` updates and audits `user.id` only (1111–1117). Client `user_id` is not used as the mutation target.
- Candidate PR #41 adds a synthetic A/B profile PATCH regression in `tests/notifications-runtime.test.mjs`, commit `8556284e2aee6dab343f7d1ea2d26c6b32490ec2`; it asserts Member B remains unchanged and audit actor/entity stay bound to Member A despite foreign query/body IDs.
- Prior candidate head `ad652a595a40f22074b4b641244328944afa1184` CI #601 passed 352/352; this run predates the new PATCH test. Exact new head has no Actions run/status yet; do not count it as CI pass.
- No Koin round/log/ledger/statistics endpoints exist on current main. External HTTP callers remain BELUM DIKETAHUI.
- Evidence: `evidence/auth-profile-patch-ab-20261213-0353wib.md`.
- API ownership evidence remains PARTIAL until exact-head CI and external consumer inventory are closed.


## Run 108 — privileged Admin wallet target-role boundary

- Current main `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`, lines 1922–1935: `POST /api/admin/wallet/adjust` accepts target `body.userId` and has no Admin/Owner target-role predicate before idempotency/batch writes. This is a source-proven privileged target-scope defect; no live mutation was attempted.
- Existing PR #40 candidate head `7b549b1e10045999cd7cf42fd98735a8fec07fc2` adds pre-idempotency Member-role lookup and an in-batch Member-role recheck. Synthetic tests cover Admin/Owner rejection, Member success and role-change race.
- Exact candidate CI #597 / `49023168432`: validation SUCCESS, local D1 migrate/export/restore PASS, 420/420 tests PASS, deploy SKIPPED. PR #40 remains unmerged.
- Do not reuse this legacy economic-wallet route for Koin provisioning/outcomes. Current main remains vulnerable until the candidate is accepted through the release process.
- Evidence: `evidence/auth-admin-wallet-target-role-20261213-0354wib.md`.


## Run 109 — Owner bootstrap production readiness

- Current main session selector routes every `/api/owner/*`, including `POST /api/owner/bootstrap`, through `biner_owner_session`; the handler expects a Member session to promote. This makes bootstrap unreachable to a normal Member cookie.
- The handler requires `BINER_BOOTSTRAP_KEY`; dedicated Owner login requires `OWNER_USERNAME` and `OWNER_PASSWORD`. Fresh Worker settings show none of those binding names. Secret values were not read.
- Fresh production D1 role counts: 1 active Admin, 3 active Members, 0 Owner; `owner_guard` rows=0.
- PR #40 candidate fixes the bootstrap session selector and uses an atomic role/guard/audit/Owner-session batch. CI #597 passed 420/420; candidate remains unmerged and no production secrets/roles were changed.
- Evidence: `evidence/owner-bootstrap-production-readiness-20261213-0355wib.md`.
- Owner route readiness remains NO-GO until credential/bootstrap provisioning and release approval are satisfied.


## Run 110 — public MOU signing API contract

- Current-main `src/index.js` lines 921–957 expose public capability-link `POST /api/public/mous/{uuid}/sign`, validate PNG and recipient fields, require the document to remain PENDING_SIGNATURE, conditionally set SIGNED, and audit `MOU_SIGNED_PUBLIC`.
- Responses source-proven: 400 `INVALID_MOU_SIGNATURE` / field-specific validation; 404 `MOU_NOT_FOUND`; 409 `MOU_NOT_PENDING` or `MOU_ALREADY_PROCESSED`; 200 `SIGNED`.
- The first-party public client in `src/mou-template.js` line 2 submits same-origin with credentials. Arbitrary third-party callers remain BELUM DIKETAHUI.
- Candidate PR #40 CI #597 tests 115–117 pass valid signature, single-use replay and invalid-input no-mutation behavior. Production MOU table is empty, so live positive consumer verification is unavailable.
- Evidence: `evidence/public-mou-signature-flow-20261213-0356wib.md`.


### Run 107 CI close-out — profile PATCH A/B owner binding

- Exact PR #41 head `8556284e2aee6dab343f7d1ea2d26c6b32490ec2`, Actions #602 / `49025176121`: validation SUCCESS; `npm run check` PASS; `npm test` 353/353 PASS, zero failures/skips; deploy SKIPPED.
- New synthetic A/B profile PATCH test passed as test 116; foreign query/body `user_id` values did not redirect the update or audit actor from the session owner.
- Task 107 is now CLOSED at candidate CI level. PR #41 remains unmerged; current main and production remain unchanged.
- Evidence: `evidence/auth-profile-patch-ab-20261213-0353wib.md`.


## Run 116 — candidate Koin API readiness and write surface

- PR #38 candidate routes `POST /api/koin/rounds`, Member summary/history/detail, Admin credit, Admin Winrate GET/PUT/POST and pause/audit are present only in draft branch `work/gate0-koin-engine-2026-12-11`.
- Member round creation is fail-closed by `KOIN_ROUND_ENGINE_READY=false`; scheduler sweep is also fail-closed. Admin credit and policy-write handlers are not guarded by that flag and would be write-capable if the candidate plus migration were deployed.
- Candidate create/settle code is incompatible with migration 0023 constraints; expiry resolver helpers are not called by the engine. Current main has no Koin API or tables.
- Evidence: `evidence/outcome-candidate-admin-winrate-only-20261213-0405wib.md`.


## Run 120 — Admin Koin mutation endpoints

- Candidate `POST /api/admin/koin/credit`: Admin-only; target must be ACTIVE role=user with existing Koin account; positive two-decimal amount and reason required. Atomic balance CAS + Member ledger + house issuance ledger + audit + idempotency.
- Candidate `PUT/POST /api/admin/koin/winrate` and `POST /api/admin/koin/winrate/pause`: Admin-only, versioned immutable policy/audit writes with actor/reason/effective window; Per User target must be active verified Member and inherits Global mode/batch.
- No Member cash-in/top-up route is present in this candidate API surface.
- Admin credit and policy writes are not gated by `KOIN_ROUND_ENGINE_READY`; they remain write-capable if the candidate migration/Worker is deployed before Gate 0 GO.
- Evidence: `evidence/admin-koin-write-surface-20261213-0407wib.md`.


## Run 121 — Member Koin resource ownership

- Candidate `GET /api/koin/summary` → `coin_accounts WHERE user_id=user.id`; `GET /api/koin/history` → `coin_ledger WHERE user_id=user.id`; `GET /api/koin/rounds` → `coin_rounds WHERE user_id=user.id`; `GET /api/koin/rounds/{id}` → `WHERE id=? AND user_id=?`.
- `POST /api/koin/rounds` uses the session user for account and ledger writes; client cannot select the owner. Current main has no Koin endpoints.
- Koin summary/list tests bind Member A, but no A/B history or foreign round-detail test exists. Stats endpoint is absent.
- Evidence: `evidence/koin-member-resource-ownership-20261213-0407wib.md`.


## Run 122 — Koin session namespace

- Candidate `/api/koin/*` uses the default Member cookie and active role=user; `/api/admin/koin/*` uses the Admin cookie and active role=admin. Both are reached after server-side `requireUser`.
- No `/api/owner/koin/*` endpoint; Owner role is not accepted by the Koin Admin guard. Owner access to Admin Winrate is not specified.
- Current main has no Koin API handler; this routing exists only in draft PR #38.
- Cookie-level Koin integration tests are missing; current tests exercise the handler directly.
- Evidence: `evidence/koin-session-route-consistency-20261213-0408wib.md`.


## Run 123 — retry/idempotency and duplicate-mutation behavior

- Current-main generic `beginIdempotency` (lines 294–329) uses request hash and PROCESSING/COMPLETED; completed replay is returned, mismatched payload returns 409, and concurrent PROCESSING returns 409. No created_at TTL or scheduled cleanup exists in source. Table-level cleanup remains BELUM DIKETAHUI.
- Dipay callback validates signature, body size, invoice ID/ref/amount and pending state; D1 batch gates wallet credit by conditional deposit transition and unique `dipay-credit-{invoiceId}` ledger key. Duplicate callbacks do not double-credit.
- Dipay invoice creation calls the provider before local D1 commit. A crash can leave an orphan provider invoice plus PROCESSING key; a caught D1 failure releases the key and a retry may create another invoice. No orphan cancellation/reconciliation path found.
- Candidate Koin helper uses 5-minute PROCESSING TTL; Admin credit/policy/create-round use atomic idempotent batches. Round creation is fail-closed; settlement relies on unique ledger key + state/account CAS, but technical recovery is incomplete.
- Notifications read is idempotent via `read_at IS NULL`; profile PATCH is session-owned but repeated identical requests may duplicate audit events.
- Evidence: `evidence/api-retry-idempotency-20261213-0409wib.md`.


## Run 124 — rate limit, Retry-After and CORS

- Auth/registration: 8 failed attempts per 15 minutes per role/IP, then 15-minute lockout; 429 `RATE_LIMITED`, no Retry-After.
- Trade-open: 30 per 60 seconds per user; 429 `TRADE_RATE_LIMITED`. Helper computes retryAfter but route does not expose it.
- No Worker rate limit on Dipay callback, public MOU sign, Koin Member reads/round create, Admin Koin credit/policy writes or notifications/profile.
- Cloudflare zone rate-limit entrypoint has only leaked-credential block (5 requests/10 seconds, IP+colo); no general API/webhook rule.
- CORS allow headers are absent; OPTIONS falls through to 404 NOT_FOUND. Same-origin is the only proven browser client contract. External callers remain BELUM DIKETAHUI.
- Evidence: `evidence/api-rate-limit-cors-20261213-0410wib.md`.


## Run 125 — source-derived current-main route/method manifest

- Static extraction of current-main `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae` mapped public/identity/provider, Member, Admin and Owner route groups with method and source line.
- Admin and Owner groups have group-level role guards. Member routes use the default Member session. Provider callback/public MOU capability routes are unauthenticated but signature/capability protected.
- Current main has no Koin API routes. Draft PR #38 adds Koin endpoints only on candidate branch.
- Special blocker: `POST /api/owner/bootstrap` is selected into the Owner session namespace before the handler's first-owner bootstrap flow; PR #40 candidate corrects this, unmerged.
- Full route/method manifest: `evidence/api-route-method-manifest-20261213-0410wib.md`.
- Live HTTP status remains last verified Run 59 because Browser Rendering revalidation is rate-limited.


## Run 126 — Owner bootstrap route/session contract

- Current main source `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`: `/api/owner/bootstrap` is selected into `biner_owner_session` by the generic `/api/owner/*` cookie selector at lines 1097–1098. `requireUser` resolves only the selected cookie and returns 401 when absent (lines 239–256); a Member's `biner_session` cannot reach the handler.
- The current-main bootstrap handler (lines 1492–1503) writes owner_guard, role promotion, and audit as separate operations and returns no distinct Owner session cookie. It is not crash-atomic and does not establish the Owner cookie namespace.
- Candidate PR #40 head `7b549b1e10045999cd7cf42fd98735a8fec07fc2` routes only exact `POST /api/owner/bootstrap` through `biner_session`, restricts it to Member role, and uses one D1 batch for guard/promotion/audit/Owner-session creation. Other Owner endpoints retain the Owner cookie and role guard.
- Candidate source and exact CI evidence are in `evidence/owner-bootstrap-regression-20261213-0428wib.md`. PR #40 remains draft/open/unmerged; production Worker still runs current main. Production bootstrap/Owner credential bindings are absent.
- **Decision:** current-main Owner bootstrap contract NO-GO; candidate route/session behavior PASS in isolated CI only. No production route was called.

**Next exact task:** `G0-KOIN-CANDIDATE-CURRENT-HEAD-127`.


## Run 127 — Koin candidate route ownership and legacy API retirement candidate

- PR #38 route dispatch calls `requireUser` using a server-selected session cookie namespace (Member `biner_session`, Admin `biner_admin_session`, Owner `biner_owner_session`) before `handleKoinApi(request, env, user)`. Koin member history/summary/round/detail SQL scopes by `user.id` from that session; round detail uses both `round.id` and `user.id`.
- Candidate has no comprehensive A/B resource-tampering test across history, round detail, ledger, stats, notifications and profile. Stats/notification/profile API coverage is not present in PR #38.
- PR #38 latest head `aa10e42eb432f8d420c175601a0eba90646d6c7a` adds a default-disabled `KOIN_ADMIN_WRITE_READY` gate for Admin credit, policy save and global pause. The exact latest head is not yet CI-verified.
- PR #44 latest candidate head `4fd7d30d682a82e0c5e4e4f55635f35627b8d7e3` retires legacy financial/trading API routes by default and keeps an explicit test-only opt-in. CI #648 passed 359/359. Current production main remains unchanged and still contains legacy endpoints.
- External consumers of Dipay callbacks, deposit/withdrawal, exchange, trading and MOU routes remain BELUM DIKETAHUI. Do not treat PR #44 as release-approved until consumer impact is documented.
- Evidence: `evidence/koin-technical-state-no-auto-refund-20261213-0533wib.md`.

## Run 129 — first-party and external consumer inventory

### First-party consumers in current `src/ui.js`

- Member legacy calls: wallet/transactions, deposits, withdrawals, exchange, Dipay invoice create/status, trading positions/open.
- Admin legacy calls: overview, deposits/withdrawals, trades, wallet adjustment and MOU.
- Owner legacy calls: activity and deposit/withdrawal proof.
- MOU public client: `src/mou-template.js` posts to `/api/public/mous/{uuid}/sign`.
- These UI references remain in the source. Current `src/index.js` applies `isLegacyFinancialApiRoute` before active handler dispatch and returns HTTP 410 for the retired endpoints. `GET /mou/{uuid}` returns 410. They are stale first-party callers, not proof of external use.

### Known external providers and unknown consumers

- Dipay: source constants identify `https://www.dipayuk.com/api` and callback `https://biner.my.id/api/dipay/callback`. Callback/invoice routes are disabled with HTTP 410. Provider dashboard registration and external retry status are BELUM DIKETAHUI.
- Google OAuth: active identity-provider callback `/api/auth/google/callback`; Google console redirect URI registration is BELUM DIKETAHUI.
- Market quote sources are outbound provider dependencies, not inbound API consumers.
- Cloudflare Worker architecture shows the existing domain, D1 and workers.dev; no named service binding, Queue or Durable Object relationship was returned. Direct external HTTP callers are not observable from this architecture scan and remain BELUM DIKETAHUI.

### Post-merge route boundary

PR #47 merge `431a01a8738d7545fa4ba40d4486e43927562db0` physically removed 1,360 lines of retired backend handlers/helpers. The current central 410 guard remains before active API dispatch. UI/legal source files were unchanged. PR #47 was deployed by Actions #661; current Worker deployment/version are recorded in `GATE0_BASELINE.md`.

**Decision:** first-party source map PASS; external provider/account configuration and direct external HTTP consumer inventory PARTIAL/NO-GO. See `evidence/external-consumer-inventory-20261213-0629wib.md`.

## Run 133 — CORS, rate-limit and security headers

- `src/index.js:14-19` `CORS_HEADERS` actually contains security headers only; no `Access-Control-Allow-Origin`. No `OPTIONS` preflight handler; APIs are same-origin browser APIs.
- Auth throttling: 8 failures / 900 seconds, then 900-second block. Applies to Member login, registration, and Admin/Owner control login. 429 `RATE_LIMITED` has no `Retry-After` header.
- No general API rate limit was found for profile, notifications, Admin/Owner management or public market snapshot. Market provider calls have 5–7 second timeouts and provider fallback, but no explicit 429 backoff.
- All responses include nosniff, strict-origin-when-cross-origin, DENY framing and restrictive Permissions-Policy. JSON is no-store. Public legal/app shell have CSP; Worker code does not emit HSTS.
- Cloudflare zone: HSTS disabled; `always_use_https=off`; SSL `full`; automatic HTTPS rewrites on. This is a transport-security NO-GO until corrected through change control.
- Evidence: `evidence/api-security-cors-rate-limit-20261213-0638wib.md`.

## Run 136 first-party consumer refresh after PR #49

- PR #49 physically removed the MOU template, MOU client payload, Dipay invoice polling and Admin/Owner financial polling from `src/ui.js`; `src/mou-template.js` deleted.
- Legacy wallet/exchange/trading/market-query and some Admin/Owner endpoint strings remain in old non-Member view/helper code. Member render path uses `memberKoin*View`; Member `refresh()` only calls `/api/auth/me` and `/api/notifications`. The backend legacy guard still returns 410.
- PR #49 CI #667 and Worker deploy succeeded. Current external provider-side Dipay/Google configuration and direct HTTP callers remain BELUM DIKETAHUI.


## Koin candidate API/recovery revalidation — Run 138 (2026-12-13T06:51:47.326+07:00)

PR #38 candidate head `daf7863721870d19c1e8f2a383d506002a3b1f90` exposes Member summary/history/round list/detail and Admin credit, Winrate GET/PUT, Global pause, and policy audit routes. No Admin/Owner round-reconciliation endpoint exists. The alarm marks `RECONCILIATION_REQUIRED` after five attempts and clears its durable task. `settleRound` accepts only ACTIVE rows, so reconciliation cannot resume. Current production main has no Koin handler import or Koin API routes; its config remains `KOIN_PREVIEW` / `NOT_CONFIGURED`. External consumers of retired legacy endpoints remain BELUM DIKETAHUI.


## Run 140 — current API inventory revalidation

- Current `/api/health` and `/api/config` report `KOIN_PREVIEW`, `realExecution=false`, Koin engine and Admin Winrate not configured, and rounds disabled.
- No `/api/koin/*` route exists in current main. Legacy wallet/money movement/Dipay/trading routes return 410.
- Profile and notification ownership is resolved from the server session `user.id`; no client `user_id` is used as the owner selector.
- Current first-Owner bootstrap is unreachable: `/api/owner/bootstrap` is dispatched through the Owner session cookie before its handler. PR #51 corrects this on a candidate branch; production Owner remains uninitialized.
- Evidence: `evidence/gate0-run140-current-main-domain-d1-ui-qa-20261213-0732wib.md`.

## Run 141 — current deployed API surface confirmation

- Current main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18` (761 lines). API surface includes health/config/market, auth, profile, notifications, Admin and Owner routes. No `/api/koin/*`, create-round, active-round, Koin history, policy, Koin balance, or Koin settlement endpoint exists.
- `GET /api/config` returns `mode=KOIN_PREVIEW`, `legacyFeatures=DISABLED`, `realExecution=false`, `koin.engine=NOT_CONFIGURED`, `rounds.enabled=false`, Global/Per User Winrate NOT_CONFIGURED.
- Public route smoke is GET-only: 38 URLs, 37×200 and one expected retired-MOU 410, no request errors. No API writes were issued.
- Evidence: `evidence/gate0-run141-live-public-d1-market-20261213-0837wib.md`.

## Run 143 — exact current-main UI consumer callsite map

Source: `src/ui.js`, blob `bd414ee9187e4690a13b92da92634bc5d75a82a8` (4,587 lines).

| Consumer / source | Exact request behavior | Trigger |
|---|---|---|
| `refresh()`, line 3616 | Member: `GET /api/notifications` and `GET /api/auth/me`; unauthenticated/public path: `GET /api/market` | Initial Member refresh and post-auth refresh |
| `pollUserNotifications()`, line 4541 | Only `GET /api/notifications`; updates local notification state/UI and toasts | Navigating to Messages and a 30-second interval (line 4586) |
| Auth form submit, line 4566 | Login: `POST /api/auth/login`; registration: `POST /api/auth/register` | `auth-form` submit handler |
| Notification click handler, line 4511 | Mark all read: `POST /api/notifications` with `markAllRead=true`; mark one: same endpoint with `notificationId` | Notification panel/message actions |
| Logout confirmation, line 4513 | `POST` to role-selected endpoint: `/api/auth/logout`, `/api/admin/logout`, or `/api/owner/logout` | `data-koin-logout-confirm` click |

**Correction boundary:** `pollUserNotifications()` issues only the notification GET. It does not submit login/registration, notification mutations, or logout. Login/registration belong to the form submit handler; notification mutations and logout belong to the click handler. This separates polling from mutations and prevents incorrect attribution of API reachability or coverage.

The current Member refresh no longer fetches wallet/transactions/positions from this function; those local state collections are cleared for the Member renderer. Old legacy forms/calls remain elsewhere in `src/ui.js`, but the current Worker retirement guard returns 410 for those endpoints. This mapping does not assert that the retired routes are active.

## Run 143 — Member non-cash API guard candidate revalidation

- Current production main still has legacy Member wallet/transaction/position and money/asset mutation handlers; no Member-role `KOIN_NON_CASH_SCOPE` guard exists before them.
- PR #41 candidate head `8556284e2aee6dab343f7d1ea2d26c6b32490ec2` adds HTTP 410 `KOIN_NON_CASH_SCOPE` for Member legacy reads (wallet, transactions, trading positions) and writes (Dipay invoice/status, deposits, withdrawals, exchange, trading open/close). Guard applies only to `role='user'`; Admin/Owner control routes and external Dipay callback remain outside the guard.
- Exact-head Actions #602: `npm run check` PASS; `npm test` 353/353 PASS; local-D1 integration test for all legacy Member money/asset routes PASS; deploy skipped.
- Candidate is stale: PR #41 base `1f05f2d...` is behind current main `1098779...`, mergeable=false, and candidate source contains legacy wallet seeding not present in current main. Current-main API boundary remains NO-GO until the fix is ported onto current main and CI is rerun.
- Evidence: `evidence/gate0-member-noncash-boundary-candidate-revalidation-run143-20261213.md`.

## Run 143 — current-main legacy API boundary revalidation

- Current `src/index.js` already has `isLegacyFinancialApiRoute()` at lines 414-438 and returns HTTP 410 `LEGACY_FEATURE_DISABLED` before route handlers for legacy wallet, transactions, trading positions, deposits, withdrawals, Dipay invoices/status, exchange, and trading open/close routes.
- The external Dipay callback and Admin/Owner legacy endpoints are also covered by the existing global retirement guard; the current-main code does not require a redundant Member-only guard after authentication.
- PR #53 retains `src/index.js` byte-identical to current main and tests the existing 410 behavior plus unchanged D1 state. Its first CI run exposed that a newly-added Member-only guard was unreachable behind the global guard; that redundant code was removed and assertions now expect the existing `LEGACY_FEATURE_DISABLED` code.
- Exact-head PR #53 CI #679 pending at capture. Evidence: `evidence/gate0-member-route-allowlist-current-main-port-run143-20261213.md`.

### Run 143 — legacy route boundary test result

- Current main's global `LEGACY_FEATURE_DISABLED` guard remains unchanged and is exercised by PR #53 synthetic and local-D1 tests.
- Exact PR #53 head `05a78c5...`: Actions #681 passes 289/289, including local-D1 assertions for all listed legacy wallet/payment/asset routes and Dipay callback. No D1 changes were observed in the local test.
- No API source code was changed in PR #53; `src/index.js` is identical to current main. Fresh code review pending.

## Run 145 — external API consumer inventory

- First-party browser API helper uses same-origin relative fetch with credentials=include. CSP connect-src is self. No Access-Control-Allow-Origin/Methods or OPTIONS preflight handler found; no cross-origin browser consumer is evidenced.
- Active Google OAuth outbound requests: accounts.google.com OIDC discovery, discovered Google JWKS, and discovered token endpoint; callback defaults to biner.my.id/api/auth/google/callback.
- Active public market providers: Kraken, Binance (two host fallback), CoinGecko. Public /api/market returns getLiveMarketSnapshot().
- DIPAY_BASE_URL and callback constants remain, but the legacy route guard returns 410 LEGACY_FEATURE_DISABLED before Dipay invoice/callback/status handlers; no active outbound Dipay fetch call exists in current main.
- Existing GitHub Actions deployment consumes one of the configured Cloudflare token secret names; no secret values read.
- UI contains legacy financial callsites; current backend retirement and PR #53 Member allowlist candidate must be considered together. PR #53 remains unmerged.
- Evidence: evidence/gate0-api-external-consumer-inventory-run145-20261213.md.

## Run 145 — UI callsite/Worker route reconciliation

- Current src/ui.js contains 31 distinct literal /api path references plus dynamic resource IDs/query strings; browser api() uses same-origin fetch with credentials=include.
- Active first-party groups: auth/Google OAuth; session-bound profile/password/notifications; public health/config/plain market snapshot; Admin users/invites/audit; Owner admins/system/audit.
- Legacy routes return 410 LEGACY_FEATURE_DISABLED before handlers: wallet/transactions/deposit/withdrawal/exchange; legacy trade/open/close/settlement; Admin wallet adjustment and legacy finance lists; Dipay callback/invoice/status; Admin/Owner proof/approval flows; MOU endpoints; market rates/symbol query modes.
- UI still contains dormant legacy view strings and handlers; route retirement is not equivalent to source removal. PR #53 Member route allowlist is not merged.
- No Koin/round/coin-ledger/Admin Winrate API route exists in current main. Health/config report KOIN_PREVIEW, NOT_CONFIGURED engine/winrate and rounds.enabled=false.
- Evidence: evidence/gate0-api-ui-callsite-reconciliation-run145-20261213.md.

## Run 145 — Admin Winrate API absence

- Current Admin UI calls only /api/admin/users and /api/admin/audit for the Admin dashboard. The Winrate tab makes no API call.
- No /api/admin/winrate, policy, effective-time, batch, or outcome route exists in current src/index.js.
- Health/config report Admin Winrate NOT_CONFIGURED; no policy version, batch, or snapshot fields are implemented.
- Evidence: evidence/gate0-admin-winrate-source-audit-run145-20261213.md.

## Run 145 — round/outcome API absence

- No Koin create-round, active-round, history, result, settlement, reservation, or recovery API route exists in current main.
- Legacy trade/open/close/Admin settlement routes are caught by the 410 legacy-route guard before handlers.
- Generic idempotency helpers are not wired to an active round route; no round idempotency/recovery contract exists.
- Evidence: evidence/gate0-round-outcome-recovery-source-audit-run145-20261213.md.


## Run 147 — market API callsite reconciliation

- `GET /api/market` without query parameters is a public ticker snapshot route; `marketData()` delegates to `getLiveMarketSnapshot()`. No Member session or user owner is required because it is public reference data.
- `GET /api/market?symbol=...` and `GET /api/market?rates=...` are intercepted by `isLegacyFinancialApiRoute()` and return HTTP 410 `LEGACY_FEATURE_DISABLED`.
- The legacy chart UI still calls `/api/market?symbol=...&interval=...`; this call cannot reach the chart helper.
- `getLiveTradeMarketData()` is exported from `src/market-data.js` but is not imported by `src/index.js`; no active Worker route invokes it.
- Public ticker response contains provider, markets and fetch-time timestamp. Provider outage is wrapped as HTTP 200 with `marketAvailable=false`; consumers must inspect payload, not HTTP status alone.
- The authenticated Member does not call this endpoint during `refresh()`. No Koin round/outcome endpoint consumes market data.
- Evidence: `evidence/gate0-run147-market-reference-source-revalidation-20261213.md`.


## Run 147 — current-main API/session route reconciliation

- Public/auth routes: health, config, public market snapshot, register/login/logout/me, Google start/callback, Admin login/logout, Owner login/logout.
- Member routes: profile PATCH, profile/password POST, notifications GET/POST, Owner bootstrap POST (currently deadlocked by session selection on main).
- Admin routes: users GET, user status POST, invites GET/POST (POST locked 403), audit GET.
- Owner routes: admins GET/POST/DELETE, system GET/POST, audit GET.
- Legacy wallet/transaction/deposit/withdrawal/exchange/trading/Dipay/MOU/old market query routes return HTTP 410 before handlers. Unknown API route returns 404.
- Current main session selection at `src/index.js:577`: Admin prefix → `biner_admin_session`; Owner prefix → `biner_owner_session`; otherwise `biner_session`. Admin/Owner route group applies role guards at lines 647-648.
- Current main has no global `requireRole(user,['user'])` on Member routes. PR #51 candidate adds it except for the narrowly scoped Owner bootstrap recovery endpoint.
- Owner bootstrap current-main session deadlock confirmed: Owner prefix selects Owner cookie before the handler, but initial bootstrap caller has only Member cookie. Candidate PR #51 addresses this and adds atomic throttling/recovery.
- Profile and notification handlers scope reads/writes to server-derived `user.id`. No active balance, Koin, round, log, stats, ledger, reservation, result or Winrate API exists.
- Browser UI is the only repository-observed first-party consumer; external consumers beyond inspected UI/providers remain BELUM DIKETAHUI.
- Evidence: `evidence/gate0-run147-api-session-role-isolation-map-20261213.md`.


### Exact-head account-isolation regression result

- PR #51 candidate adds A/B notification list/read/mark-all tests and a retained Member-session role-isolation test after Owner promotion.
- Actions #689 / `49077069082`, exact head `6368102e352ae2b95e9a205746b0de64e0cc1574`: check PASS; tests 305/305 PASS, 0 failures, 0 skips; local-D1 integration PASS; deploy skipped.
- Fresh Codex security review requested against exact head in PR comment `7667506004`; pending.


## Run 149 — market API route and consumer recheck

- Current main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18` imports `getLiveMarketSnapshot` only. `GET /api/market` serves the public ticker snapshot; `GET /api/market?symbol=...` and `GET /api/market?rates=...` are intercepted as `LEGACY_FEATURE_DISABLED` (HTTP 410).
- The chart helper `getLiveTradeMarketData` exists in `src/market-data.js` but is not imported or routed by current Worker source. No active Member request invokes it.
- Authenticated Member `refresh()` skips `/api/market`; current Member Arena chart is static. External consumers of the disabled query variants remain **BELUM DIKETAHUI**; no request logs or consumer inventory proving zero consumers were obtained.
- Evidence: `evidence/gate0-run149-active-member-market-wiring-20261213.md`.

## Run 150 — bounded retired-endpoint telemetry recheck

- Read-only Cloudflare Workers Observability query targeted `/api/wallet`, `/api/transactions`, `/api/trading/positions`, `/api/dipay/invoices`, `/api/trade/open`, and `/api/deposits` for the window beginning `2026-12-13T06:40:00Z` (after the PR #49 deployment) through the capture time.
- The exact path-filtered query returned zero matching events in that bounded window.
- This does not establish that no external HTTP, server-to-server, private, or uninstrumented consumer exists. External consumer inventory remains **BELUM DIKETAHUI**.
- Existing source inventory remains authoritative for route/method/auth/owner behavior. No Koin balance, round, result/settlement, log, statistics, or Admin Winrate API exists on current main.
- No request header values, IPs, cookies, user-agent strings, bodies, emails, or account identifiers were retained. Telemetry was read-only.


## Run 151 — UI consumer callsite verification

Source: `src/ui.js`, main blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`, main SHA `109877939349191b5951fd765bf57c581642762e`.

- `refresh()`, line 3616: authenticated Member uses `GET /api/notifications` and `GET /api/auth/me`; unauthenticated shell uses `GET /api/market`, skipped when `state.user` exists.
- `authView()`, line 3647: Google OAuth start navigation.
- `pollUserNotifications()`, line 4541: `GET /api/notifications` only.
- `auth-form` submit handler, line 4541: `POST /api/auth/login` or `POST /api/auth/register`.
- Notification click handler, around line 4419: `POST /api/notifications` with `markAllRead` or `notificationId`.
- Logout confirmation click handler, around line 4419: Member `POST /api/auth/logout`; Admin/Owner use their role-specific logout routes.
- `control-form` submit handler: Admin/Owner login POST routes. Admin and Owner dashboard fetches remain as mapped above.
- The earlier combined consumer row that attributed login/register/mutations/logout to `pollUserNotifications()` was incorrect and has been superseded in PR #52's evidence branch.
- External HTTP/server-to-server consumers outside the repository remain **BELUM DIKETAHUI**; repository source mapping is not proof of zero external consumers.
- No source file was changed; this is a source-line/API consumer audit only.


## Run 152 — Admin and Owner mutation consumer callsite reconciliation

Source: main commit 109877939349191b5951fd765bf57c581642762e; src/ui.js blob bd414ee9187e4690a13b92da92634bc5d75a82a8.

| UI consumer / callsite | API call | Method and purpose |
|---|---|---|
| Admin user-status click handler (b.dataset.userStatus) | /api/admin/users/:id/status | POST; changes a selected Member account status. |
| Owner system form submit handler (owner-system-form) | /api/owner/system | POST; applies pause/resume and reason. |
| Owner Admin-create form submit handler (owner-admin-create-form) | /api/owner/admins | POST; creates an Admin account. |
| Owner Admin-delete click handler (b.dataset.ownerAdminDelete) | /api/owner/admins/:id | DELETE; deactivates the selected Admin after explicit browser confirmation. |

The click-handler consumers are in src/ui.js line 4511; the form-submit consumers are in line 4584. The Owner read view remains GET /api/owner/system, GET /api/owner/admins and GET /api/owner/audit; the Admin read view remains GET /api/admin/users and GET /api/admin/audit.

The notification polling correction remains: pollUserNotifications() at line 4541 calls only GET /api/notifications. Login/register belong to auth-form submit (line 4566); notification mutations and role-specific logout belong to click handlers (line 4511). Do not attribute these operations to the poller.

PR #52 evidence branch exact head 3977e4da9b74f7df130db63fcef82d0e39fea67b contains the same mapping and passed exact-head validation 284/284 plus local v70 rehearsal; Codex re-review found no major issues and all four inline threads were resolved. PR remains open/unmerged; external consumers outside this repository remain BELUM DIKETAHUI.

## Run 154 — live API telemetry and route-dispatch reconciliation

- Cloudflare Workers Observability query ran in `dry=true` for 24 hours, 2026-12-12T13:35:00Z through 2026-12-13T13:35:00Z, filtered to Worker `biner` and `url.path` prefix `/api/`. It grouped only path/method/status; raw IP, cookie, user-agent, referrer and body values were not retrieved.
- Observed known application routes: `GET /api/auth/me` 27x 401 + 2x 200; `GET /api/market` 25x 200; `GET /api/notifications` 15x 200; `GET /api/config` 7x 200; `GET /api/health` 7x 200; `GET /api/auth/google/start` 1x 302.
- Unmatched probes: `GET /api/completion` 3x 401, `GET /api/chatbot` 2x 401, plus single generic probes for paths such as `/api/embeddings`, `/api/debug/env`, `/api/rerank`, `/api/openai/v1/models`, `/api/v1/health`, and `/api/settings`. Source search found no route/callsite for `/api/completion` or `/api/chatbot` in current `src/index.js`, `src/ui.js`, or `src/market-data.js`. These 401s are not proof those endpoints exist.
- Current main source `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`: `routeApi` starts line 440; health/config are lines 462–466; the session `requireUser` gate is line 577 before route handlers; unmatched authenticated API paths return 404 at line 713. The retired `/api/owner/activity` was observed once as 410; `/api/owner/audit` was observed once as 401. `src/ui.js` callsite map remains as documented in Run 151/152.
- Telemetry supports observed-route evidence only. External HTTP/server-to-server consumers outside the indexed repository remain **BELUM DIKETAHUI**; no conclusion of zero external consumers is made.
- Evidence: `evidence/run154-live-public-config-d1-telemetry-20261213.md`.

## Run 154 follow-up — market endpoint boundary

- 24-hour telemetry observed `GET /api/market` 25x HTTP 200.
- Current main `src/index.js` `GET /api/market` handler (around line 469) calls the legacy `marketData()` provider and returns `tradingMode: SANDBOX`; failure returns `marketAvailable=false` with an unavailable message. It is a public endpoint and is not the Koin round/outcome API.
- Current Koin Member preview UI does not call `/api/market`; its four-symbol selector and 1m/5m/15m/30m/1H timeframes are static placeholders.
- External consumers of this public market endpoint remain BELUM DIKETAHUI; observed telemetry count is not a consumer inventory.
- Evidence: `evidence/run154-live-public-config-d1-telemetry-20261213.md`.


## Run 156 — external-consumer recheck and attribution limits

- GitHub code search across connected default branches for `biner.my.id`, `api.biner.my.id` and `biner.my.id/api/` returned zero indexed matches. This covers connected/default-branch code only; it does not cover private/unconnected repositories, runtime configuration, direct IP/Worker URLs, or server-to-server clients outside GitHub.
- Cloudflare Workers Observability was queried in dry mode for a seven-day window, filtered to Worker `biner`. The origin-only aggregation returned values that did not reconcile with the exact-origin and cross-site follow-up filters. A high-dimensional legacy endpoint grouping returned two same-origin `POST /api/dipay/invoices` rows with HTTP 503, but the grouping is not exhaustive because events missing any grouped dimension may be omitted.
- No external HTTP/server-to-server consumer is confirmed. External consumer ownership remains **BELUM DIKETAHUI**; do not infer zero consumers from the telemetry sample. Existing source/UI consumer mapping remains limited to repository-owned callsites.
- Worker settings show D1 `DB` and secret bindings only; no service binding or tail consumer was configured in the returned settings. This does not identify arbitrary HTTP clients.
- Evidence: `evidence/run156-control-login-security-hardening-telemetry-20261213.md`.


## Run 156 continuation — Worker custom domain and workers.dev consumer surface

- Cloudflare confirms Worker Custom Domain `biner.my.id` -> service `biner`, production environment; zone routes list is empty. This resolves the domain-to-Worker mapping.
- `workers.dev` is enabled for `biner`, previews disabled. Account subdomain is `premiumdigital-id`; alternate public hostname is `biner.premiumdigital-id.workers.dev`.
- Connected GitHub code search for the exact alternate hostname returned zero matches. Searching the account-level suffix returned 15 matches for other Worker scripts, not the `biner.` hostname. These results do not cover runtime-only consumers, unconnected repositories, secrets/configuration, or direct clients.
- No external consumer is verified. Keep external consumer inventory **BELUM DIKETAHUI**; the enabled workers.dev hostname is a public API entrypoint that still needs access/consumer attribution.
- Evidence: `evidence/run156-control-login-security-hardening-telemetry-20261213.md`.


## Run 157 continuation — live external-consumer telemetry (read-only)

- Cloudflare Workers Observability Telemetry query used `dry=true`; no saved query or Worker configuration was changed.
- Worker service filter: `$metadata.service = biner`; window: 2026-12-12T16:05:01.240Z through 2026-12-13T16:05:01.240Z (24 hours).
- API event query: `$workers.event.path starts_with /api`; 191 events returned. Normal traffic was on `biner.my.id`; same-origin browser referers were `https://biner.my.id`. The highest-count paths were `/api/auth/me` (31 x 401, 2 x 200), `/api/market` (29 x 200), and `/api/notifications` (15 x 200). `/api/config` and `/api/health` each returned 4 x 200.
- No non-GET `/api` requests were observed in this 24-hour window.
- Alternate host `biner.premiumdigital-id.workers.dev`: 5 GET requests to `/`, and 0 `/api` requests in the same window. Additional `biner.my.id` host values with nonstandard ports only showed root/favicon GETs; no API consumer is evidenced by those events.
- Two unauthenticated GETs had Origin `https://evil-pulsar.invalid`, targeting `/api/completion` and `/api/chatbot`; both returned 401. These are unattributed cross-origin probes, not a verified external integration.
- Conclusion: no verified external API consumer was observed in this 24-hour sample. Server-to-server clients that omit Origin/Referer, inactive clients, and traffic outside the retention/window remain BELUM DIKETAHUI. Keep workers.dev exposure and its ownership as a release risk; no production setting was changed.
- Telemetry query run IDs: `20opf89wgoodi337ko7kt92b` (host/path/method), `1zrdcmz3tzhf4p0y2bpsbfqr` (non-primary hosts), `dscacqaoam5k1qp3rvt98moh` (workers.dev API), `sjm79qnf8xk17kfyshb1r2ck` (API origin/referer attribution), `bklztda0gn7325fjin23n0d4` (non-GET API events).
- All queries were dry-run/read-only. No request bodies, cookies, client IPs, or personal records were retrieved or recorded.


## Run 158 — current-main API inventory and Koin route gap (2026-12-13T16:43:13.936Z (2026-12-13T23:43:13.936+07:00, Asia/Jakarta))

- Production source provenance: Worker version 71 source map matches main 109877939349191b5951fd765bf57c581642762e for all 8 embedded modules.
- Active route families in src/index.js: public GET /api/health, GET /api/config, GET /api/market; auth POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me, GET /api/auth/google/start, GET /api/auth/google/callback; profile PATCH /api/profile, POST /api/profile/password; notifications GET/POST /api/notifications; Admin GET/POST /api/admin/login, POST /api/admin/logout, GET /api/admin/users, POST /api/admin/users/:id/status, GET/POST /api/admin/invites, GET /api/admin/audit; Owner GET/POST /api/owner/login, POST /api/owner/logout, POST /api/owner/bootstrap, GET/POST /api/owner/admins, DELETE /api/owner/admins/:id, GET/POST /api/owner/system, GET /api/owner/audit.
- There is no active Koin balance, provisioning, reservation, round-create, active-round, history, result, settlement, ledger, statistics, policy, or Winrate endpoint. /api/config and /api/health explicitly return KOIN_PREVIEW, realExecution=false, koinEngine=NOT_CONFIGURED, rounds.enabled=false, and adminWinrate GLOBAL/PER_USER=NOT_CONFIGURED.
- Legacy money/trading/MOU/Dipay paths are intercepted by isLegacyFinancialApiRoute and return HTTP 410 LEGACY_FEATURE_DISABLED. Dynamic close/settle/proof/approve/reject routes are also blocked. Do not infer these as usable consumers merely because old UI strings remain in the bundle.
- Session and role dispatch is server-side. Main currently selects biner_owner_session for /api/owner/bootstrap, making Member bootstrap unreachable; PR #51 candidate fixes this with a narrowly scoped Member-session exception and retains role checks for all other Owner routes. Candidate is not deployed.
- Cloudflare architecture scan finds no configured Worker service binding or queue consumer. Existing 24-hour telemetry recorded no verified external API consumer; clients without Origin/Referer or outside the sampled window remain BELUM DIKETAHUI.

## Run 159 — public market endpoint ownership cross-check (2026-12-14T00:59:23+07:00)

- Current main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`: `marketData()` at lines 105–107 calls `getLiveMarketSnapshot()`; `GET /api/market` is implemented at lines 469–475 and returns the legacy ticker snapshot with `tradingMode: SANDBOX`. On provider failure it returns `marketAvailable:false`, `isLive:false`, empty markets and a message; no error is promoted to a Koin outcome.
- The Koin Arena renderer in `src/ui.js` lines 4392–4397 does not call `/api/market`; it displays a static chart placeholder and static timeframe labels. The required Koin Market Reference integration is therefore absent, not merely a provider configuration issue.
- Legacy chart data is exported by `src/market-data.js` as `getLiveTradeMarketData`, but the current Worker entry imports only `getLiveMarketSnapshot` (line 3); no Koin route binding to the chart export was found in this source snapshot.
- External consumers of `GET /api/market` outside the repository remain BELUM DIKETAHUI. Worker architecture shows the existing D1 binding and domain; it does not establish external HTTP callers.


## Run 162 — current-main route inventory and ownership refresh (2026-12-14T03:26:00+07:00 Asia/Jakarta)

- Reopened and verified the authoritative ZIP: exact SHA-256 PASS; ZIP integrity PASS; MANIFEST 64/64 byte-length/SHA-256 checks PASS. Active README, Master Plan, final decisions, revision, Admin Winrate spec, Gate 0 checklist, data invariants, flow, QA acceptance and change-control were read. Archive folder excluded.
- Current production `main` is `109877939349191b5951fd765bf57c581642762e`; current `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`. This refresh supersedes the earlier pre-retirement endpoint list above.
- Surviving public/auth routes: GET `/api/health`, `/api/config`, `/api/market`; GET Google OAuth start/callback; POST auth register/login/logout; GET auth/me; GET/POST Admin login; POST Admin logout; GET/POST Owner login; POST Owner logout.
- Surviving Member routes: PATCH `/api/profile`; POST `/api/profile/password`; GET/POST `/api/notifications`.
- Surviving Admin routes: GET `/api/admin/users`; POST `/api/admin/users/:id/status`; GET/POST `/api/admin/invites` (POST is locked); GET `/api/admin/audit`.
- Surviving Owner routes: POST `/api/owner/bootstrap`; GET/POST `/api/owner/admins`; DELETE `/api/owner/admins/:id`; GET/POST `/api/owner/system`; GET `/api/owner/audit`.
- Central legacy guard returns 410 `LEGACY_FEATURE_DISABLED` for retired wallet, transaction, deposit, withdrawal, exchange, trading, Dipay, MOU and legacy market query routes. No Koin balance, ledger, round, history, statistics, policy, Winrate or settlement API exists on current main.
- Member ownership is resolved from the hashed server session; current profile/password/notification SQL binds the authenticated `user.id`. Admin and Owner route namespaces use separate cookies and role gates. Full schemas for every surviving API and all external consumers remain BELUM DIKETAHUI.
- Evidence: `evidence/run162-current-api-and-ownership-20261214-0326wib.md`.
- API Gate 0 remains PARTIAL / NO-GO because Koin APIs do not exist and complete external-consumer/request-response evidence is not available.


## Run 163 — login challenge behavior on PR branch only

PR #51 head `63f4e826590f0ec6d7263621af018484d79034e2` adds a non-production response path to `/api/auth/login`, `/api/admin/login`, and `/api/owner/login`. Once the account failure budget reaches eight attempts in the active 15-minute window, the route returns HTTP 429 with `error.code=LOGIN_CHALLENGE_REQUIRED` and a 20-bit, account-bound challenge expiring after 180 seconds. A valid proof is consumed with a D1 batch before PBKDF2 and grants one password-verification attempt. The UI retries automatically with the proof. This is not deployed and is not an identity factor; independent security review remains pending. Production API behavior is unchanged.


## Run 163 — Member UI consumer and disabled legacy route evidence

Production main SHA: `109877939349191b5951fd765bf57c581642762e`.

- Member Koin views currently consume account/session context, `/api/notifications`, and existing profile/password endpoints. No view calls a Koin balance, round, ledger, statistics, or Winrate API.
- Active generic reads: `GET /api/health`, `GET /api/config`, `GET /api/market`, `GET /api/notifications`, and existing profile/account reads. Admin UI reads `GET /api/admin/users` and `GET /api/admin/audit`; Owner UI reads `GET /api/owner/system`, `GET /api/owner/admins`, and `GET /api/owner/audit`.
- `GET /api/market` without query parameters returns a Kraken/Binance/CoinGecko ticker snapshot. `GET /api/market?symbol=...` and `?rates=...` are explicitly rejected with HTTP 410 by `isLegacyFinancialApiRoute()`.
- Legacy wallet/deposit/withdrawal/exchange/trading routes are explicitly blocked with HTTP 410 `LEGACY_FEATURE_DISABLED`: `GET /api/wallet`, `GET /api/transactions`, `POST /api/deposits`, `POST /api/withdrawals`, `POST /api/exchange`, `GET /api/trading/positions`, `POST /api/trading/open`, related Admin deposit/withdrawal/trade/wallet-adjust routes, Dipay invoice/callback routes, and Owner wallet/activity routes.
- No active route was found for `POST /api/rounds`, active-round recovery, round history/detail, `GET /api/ledger`, Koin balance/reservation, `GET/POST /api/admin/winrate`, or policy audit.
- External consumers of the current Worker API remain `BELUM DIKETAHUI`; no complete traffic/consumer inventory is evidenced.


## Run 166 — production API versus auth candidate boundary (2026-12-14T06:23:41+07:00 Asia/Jakarta)

- Current production main commit `109877939349191b5951fd765bf57c581642762e` still reports `KOIN_PREVIEW`, `realExecution=false`, `koinEngine=NOT_CONFIGURED`, `rounds.enabled=false`, and Global/Per User Winrate `NOT_CONFIGURED` in `GET /api/config` and `GET /api/health`.
- The surviving production API has no Koin balance/provisioning, reservation, create-round, active-round recovery, round-history, result, settlement, Koin-ledger, statistics, or Admin Winrate endpoints. Legacy wallet/deposit/withdrawal/exchange/trading/Dipay/MOU mutation routes remain blocked by the central legacy guard with HTTP 410.
- PR #51 auth changes are candidate-only. On exact head `0a2ae2a486b00d9e668b43028162801556ffbe66`, Member/Admin/Owner login can return `LOGIN_CHALLENGE_REQUIRED`; the 20-bit account-bound proof is consumed with a D1 account-slot reservation before password hashing. This is not a production API contract and must not be documented as deployed.
- External consumers beyond the repository and observed telemetry remain BELUM DIKETAHUI.
- Evidence: `evidence/run166-gate0-live-refresh-20261214-0623wib.md`.

---

## Run 168 — Koin/legacy endpoint verification on production main (2026-12-14T08:41:47.941+07:00)

Source: `src/index.js` production main SHA `109877939349191b5951fd765bf57c581642762e`.

- `GET /api/health` (lines 462–465) reports `mode=KOIN_PREVIEW`, `realExecution=false`, `legacyFeatures=DISABLED`, `koinEngine=NOT_CONFIGURED`, `adminWinrate=NOT_CONFIGURED`.
- `GET /api/config` (lines 466–468) reports Koin engine `NOT_CONFIGURED`, initial provisioning 0, `ADMIN_MANUAL`, min 100/max 50,000/precision 2, rounds `enabled=false` with durations 15/30/45/60/300 seconds, and Global/Per User winrate `NOT_CONFIGURED`.
- No active Koin/round/ledger/winrate/policy endpoint was found in production `src/index.js`; the two routes above are metadata only.
- `routeApi` lines 412–447 blocks legacy wallet/transactions/deposit/withdrawal/exchange/trading/Dipay and corresponding Admin/Owner financial routes with HTTP 410 `LEGACY_FEATURE_DISABLED` before normal route handling.
- `GET /api/notifications` lines 602–616 and `POST /api/notifications` lines 617–631 use server-resolved `user.id` in SELECT/UPDATE predicates; notification ownership is session-bound in this handler. This does not prove ownership for every other route.
- `GET /api/market` lines 469 onward calls legacy `marketData()` and labels its response `tradingMode: SANDBOX`; production Koin Member UI does not call this route.
- External API consumers outside this repository remain **BELUM DIKETAHUI**. Full CORS/rate-limit/retry matrix remains open.

---

## Run 168 — external consumer search (2026-12-14T08:44:35.427+07:00)

- Worker architecture graph shows the deployed `biner` Worker, custom domain `biner.my.id`, and D1 binding `DB`; no Worker service binding/queue consumer was present in the graph.
- GitHub default-branch search across the connected owner account returned no exact `biner.my.id` or `api.biner.my.id` references. A broad `BINER Member` search returned one unrelated Vault Core document only.
- This is a repository/account search, not proof that external HTTP consumers do not exist. Consumers outside the accessible GitHub repositories remain **BELUM DIKETAHUI**; API traffic-origin inventory is still open.


---

## Run 169 — production versus draft API boundary (2026-12-14T09:24:17+07:00)

- Production Worker v71 remains unchanged. No production Koin v1.1 round, Winrate policy, Koin ledger, or reservation API was evidenced in the active D1 catalog/source baseline.
- PR #58 contains new functional API/service changes on a draft branch only. They are not production endpoints and must not be included in the live API inventory or consumer contract until Gate 0 GO, source review, and release acceptance.
- PR #58 is unmerged/un-deployed; its migration 0023 is not applied. Actions #49198708333 failed 322/323; deployment skipped.
- Production owner enforcement for existing endpoints remains as previously mapped; cross-account A/B isolation for Koin balance, rounds, logs, ledger, statistics, and notifications is still BELUM DIKETAHUI / NOT IMPLEMENTED IN PRODUCTION.

---

## Run 170 — external consumer code-search refresh (2026-12-14T10:38+07:00 Asia/Jakarta)

- Exact code searches for `biner.premiumdigital-id.workers.dev`, `biner.my.id/api`, and `https://biner.my.id` were run against default-branch code visible through both connected GitHub accounts. All six account/query combinations returned no matches.
- Cloudflare active Worker v71 version metadata exposes only the existing D1 binding and secret-text bindings; no service binding, queue binding, or other Worker-to-Worker consumer binding is listed.
- This closes only the accessible GitHub default-branch and Worker-binding search scope. It does not prove absence of external HTTP clients or consumers outside the connected GitHub accounts. External consumers and traffic-origin inventory remain **BELUM DIKETAHUI**.
- Production Koin/round/ledger/winrate endpoints remain absent. No production route, CORS, rate limit, or consumer behavior changed.
- Evidence: `evidence/run170-gate0-auth-oauth-worker-d1-20261214-1030wib.md`.


## Run 171 follow-up — registration identity contract

- Candidate PR #51 `src/index.js` blob `fab22542884472dcff78583537f4e279e3fe98d7`, lines 710–752: `POST /api/auth/register` validates phone/email syntax and uniqueness, but source explicitly says registration identifiers are not verified. It inserts the account and returns HTTP 201 with a new session immediately; no OTP/phone/email verification request or callback is present.
- Candidate login challenge is a server-issued, one-time SHA-256 proof-of-work challenge; `src/ui.js` automatically solves it in the browser. It does not establish account-holder identity.
- Google OIDC `email_verified` validation applies to Google provider identity only; it does not alter the local password registration contract.
- Production main remains unchanged and does not contain the candidate proof-of-work challenge.
- Auth/identity ownership is NO-GO pending an accepted identity/registration assurance decision and production Owner provisioning evidence. See `evidence/run171-identity-factor-source-scan-20261214-1126wib.md`.


---

## Run 175 continuation — current-main API and inbound-consumer telemetry (2026-12-14T15:01:57.744+07:00)

**Source:** main `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`; `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`; `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`; `wrangler.jsonc` blob `e413ba3f6f7005e860617ee98336f97a177cdfd5`.

- Current UI helper at `src/ui.js:3371` uses same-origin relative `fetch(path)`, `credentials:'include'`, JSON content type, and optional Idempotency-Key. The Member refresh path at lines 3616–3644 uses GET `/api/notifications` and GET `/api/auth/me`; public unauthenticated shell requests GET `/api/market`. Owner reads are GET `/api/owner/system`, `/api/owner/admins`, `/api/owner/audit`; Admin reads are GET `/api/admin/users`, `/api/admin/audit`.
- Main Worker route scan retains public health/config/market, local auth/Google OAuth, profile, notifications, Admin and Owner control routes. No Koin balance, ledger, reservation, create-round, active-round recovery, history, settlement, statistics, or Winrate endpoint exists. Legacy wallet/deposit/withdrawal/exchange/trading/Dipay/MOU routes are centrally retired with HTTP 410.
- Outbound integrations in current source: Google OIDC discovery/token/JWKS; public market snapshot providers Kraken, Binance and CoinGecko; Google Fonts assets. DIPAY base URL remains as a constant, but invoice/callback/status paths are retired before handlers and no active outbound Dipay request was found.
- `wrangler.jsonc` has `workers_dev:true`, `preview_urls:false`, D1 binding `DB`, and no other binding. Cloudflare Worker settings and domain inventory show only `biner.my.id` attached to service `biner`; no Worker service binding or queue binding. Zone route inventory across all six account zones returned zero routes mapped to script `biner`.
- Read-only Observability aggregate window: 2026-12-13 08:01:57Z through 2026-12-14 08:01:57Z (24h), dataset `cloudflare-workers`, filtered by `$workers.scriptName=biner`. Host aggregation: 1,178 fetch events, all with host `biner.my.id`; no workers.dev or alternate-host request was observed in this window.
- API-path aggregate: 97 events on host `biner.my.id`. Grouped path rows: `/api/market` 34; `/api/auth/me` 34; `/api/admin/login` 4; `/api/owner/login` 4; `/api/health` 3; `/api/config` 3; `/api/owner/audit` 2; `/api/auth/google/start` 2; `/api/owner/withdrawals/` 1; `/api/admin/audit` 1; `/api/exchange` 1. The grouped path rows total 88, not 97; nine events are not represented in the path grouping. Treat the discrepancy as telemetry aggregation uncertainty, not as an inferred route.
- Status aggregates: `/api/market` 29×200 and 5×status-0; `/api/auth/me` 29×401 and 5×status-0; `/api/owner/login` 4×401; `/api/admin/login` 4×401; `/api/health` 3×200; `/api/config` 3×200; `/api/owner/audit` 2×401; `/api/auth/google/start` 2×302. Status-0 and ungrouped rows remain unclassified.
- API referer aggregates contain only `https://biner.my.id` paths (75 events); no Origin values were returned. Remaining requests without Referer/Origin cannot be attributed. No verified cross-origin integration was observed.
- The Observability values endpoint returned account-wide values despite the supplied filters, so hostname attribution above uses the filtered aggregate query endpoint only. No raw IP, cookie, user-agent, or personal-record fields were queried or emitted.
- **Conclusion:** no external HTTP/server-to-server consumer is verified in this 24h sample; the observed API traffic is same-host. This is not proof of zero external consumers: requests without Referer/Origin, inactive clients, workers.dev exposure outside the sample, and clients outside the 7-day telemetry retention remain **BELUM DIKETAHUI**. Keep external-consumer inventory PARTIAL / NO-GO.

 
## Run 176 — exact API request/response/error contract pass (2026-12-14T15:31:33+07:00, Asia/Jakarta)

**Production source baseline:** main commit 5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660. Source blobs: src/index.js 7223896e43dfb229afc0d0d1e7d84a41874dbd18; src/ui.js bd414ee9187e4690a13b92da92634bc5d75a82a8; src/market-data.js d6913319fcdf4268022f8ef6cee02b157f24fc43; wrangler.jsonc e413ba3f6f7005e860617ee98336f97a177cdfd5. Cloudflare v74 is the active 100% version. The deployed source commit 4d7076d60e5ae93725893cc4b0bbd4ae0a5bdd6f has identical src/index.js, src/ui.js and src/market-data.js blob hashes to current main; the later 5dfa1a2 change is the deploy-path workflow gate, not runtime source.

### Active route contract observed in source

| Method + path | Auth / request | Success contract | Important errors / notes |
|---|---|---|---|
| GET /api/health | Public | ok, service, database, mode=KOIN_PREVIEW, realExecution=false, legacyFeatures=DISABLED, koinEngine=NOT_CONFIGURED, adminWinrate=NOT_CONFIGURED | Database check only; not Koin readiness |
| GET /api/config | Public | brand/app/mode; Koin engine NOT_CONFIGURED; initialProvisioning=0; provisioning=ADMIN_MANUAL; min/max/precision; rounds disabled with 15/30/45/60/300 seconds; Global/Per User NOT_CONFIGURED | Static capability/config response, not implementation evidence |
| GET /api/market | Public, no symbol/rates query | ok plus legacy market snapshot and marketAvailable; fallback returns ok with source=UNAVAILABLE, empty markets and marketAvailable=false | Query parameters symbol or rates are intercepted as retired legacy routes and return 410 |
| GET /api/auth/google/start; GET /api/auth/google/callback | Public OAuth redirect | 302 redirect and short-lived state/nonce/verifier cookies; callback validates Google ID token and issues Member session | OAuth config/provider errors redirect to login error state; current main Google OAuth only accepts role=user |
| POST /api/auth/register | Public; JSON phone, optional email, displayName, password | 201 with user projection and biner_session cookie | 429 RATE_LIMITED; 400 validation; 409 PHONE_EXISTS, EMAIL_EXISTS or ACCOUNT_EXISTS. Phone/email ownership is not verified by this handler |
| POST /api/auth/login | Public; identifier/email/phone plus password | 200 user projection and biner_session cookie | 401 INVALID_CREDENTIALS; 429 RATE_LIMITED |
| POST /api/auth/logout; GET /api/auth/me | Logout uses Member cookie if present; me resolves session | Logout 200 and clears cookie; me returns user | me returns 401 UNAUTHENTICATED when no valid session |
| GET/POST /api/admin/login; POST /api/admin/logout | Admin cookie for GET; POST uses configured or managed Admin credentials | GET returns authenticated/user; POST returns authenticated/user and biner_admin_session; logout clears cookie | 503 CONTROL_LOGIN_NOT_CONFIGURED; 401 INVALID_CREDENTIALS; 429 RATE_LIMITED |
| GET/POST /api/owner/login; POST /api/owner/logout | Owner cookie for GET; POST requires Owner credentials | GET returns authenticated/user; POST returns authenticated/user and biner_owner_session; logout clears cookie | Production has no OWNER_USERNAME or OWNER_PASSWORD binding; POST therefore returns 503 CONTROL_LOGIN_NOT_CONFIGURED |
| PATCH /api/profile | Member session; JSON name | 200 display_name | 400 if name shorter than 2 characters |
| POST /api/profile/password | Member session; currentPassword, newPassword | 200 and rotated Member session cookie | 401 current password mismatch; 400 new password outside 10–128 characters |
| GET /api/notifications | Member session; optional unread=true, limit 1–100 | 200 items and unreadCount | 400 INVALID_NOTIFICATION_LIMIT; query binds user.id from session |
| POST /api/notifications | Member session; markAllRead=true or notificationId | 200 marked/count or notificationId/marked | 400 INVALID_NOTIFICATION_ID; 404 NOTIFICATION_NOT_FOUND; foreign IDs are queried with session user.id |
| POST /api/owner/bootstrap | Main currently selects biner_owner_session before requireUser because path starts /api/owner; handler expects the Member being promoted | Intended response is role=owner | Current main cannot reach first-time bootstrap with a Member cookie. PR #51 candidate corrects the cookie selection but is OPEN/unmerged and undeployed |
| GET /api/admin/users; POST /api/admin/users/:id/status; GET/POST /api/admin/invites | Admin role; status route resolves target from path and accepts ACTIVE/FROZEN | Users list; status/changed; invite history | 400 INVALID_USER_STATUS; 404 USER_NOT_FOUND; 403 ROLE_CHANGE_FORBIDDEN; POST invites returns 403 INVITATION_WHITELIST_LOCKED |
| GET/POST /api/owner/admins; DELETE /api/owner/admins/:id; GET/POST /api/owner/system; GET /api/owner/audit | Owner role | Admin list/create/disable; system pause state; audit log | 400 INVALID_ADMIN_ID, INVALID_ADMIN_PASSWORD, PAUSE_REASON_REQUIRED; 404 ADMIN_NOT_FOUND; 409 ADMIN_ID_EXISTS, ADMIN_ALREADY_DISABLED, LAST_ACTIVE_ADMIN; 503 pause behavior |
| GET /api/admin/audit | Admin role | 200 logs | Admin-scoped audit query |

### Retired routes and Koin gap

The route guard returns HTTP 410 with LEGACY_FEATURE_DISABLED before the protected handler for legacy wallet, transactions, deposits, withdrawals, exchange, trading open/close/positions, Admin overview/deposit/withdrawal/position/trade/account/wallet-adjustment, Owner wallet/activity/proof, Dipay invoice/callback/status, MOU APIs, and /api/market requests with symbol or rates parameters. Unknown routes return 404 NOT_FOUND. No /api/koin, Koin balance, ledger, reservation, create-round, active-round recovery, round-history, result/settlement, statistics, or Admin Winrate API route exists on main. The current UI source contains Koin preview controls but no /api/koin call; this is UI scaffolding, not a working backend integration.

### Error, auth, rate-limit, idempotency and CORS contract

- JSON error envelope is {ok:false,error:{code,message}}. fail() defaults to HTTP 400/BAD_REQUEST. Uncaught errors map to their explicit status/code or HTTP 500/REQUEST_FAILED; server errors return a generic message.
- Invalid JSON throws HTTP 400 without an explicit code, so the wrapper emits REQUEST_FAILED. Protected routes return 401 UNAUTHENTICATED and role failures return 403 FORBIDDEN. A global pause returns 503 SYSTEM_PAUSED.
- Auth throttling uses auth_attempts with an eight-failure threshold and 900-second window. Registration key is source IP; Member login key is source IP plus identifier; control login key is source IP. No general API rate limiter was found. No automatic retry loop was found in the UI API helper.
- Generic idempotency helper validates Idempotency-Key length 16–128, hashes the request payload, records PROCESSING/COMPLETED and replays completed responses. The source's active idempotency usage is in legacy financial paths that are now 410; it does not prove Koin round idempotency or recovery.
- The UI API helper sends same-origin requests with credentials=include and JSON content type; it adds Idempotency-Key only when the caller opts in. The Worker emits security headers but no Access-Control-Allow-Origin or explicit OPTIONS handler. Cross-origin API use is therefore not an evidenced supported contract.
- Source-defined integrations are Google OIDC, public market providers and legacy Dipay constants. 24-hour telemetry found same-host traffic only, but external clients without Referer/Origin and clients outside the telemetry window remain BELUM DIKETAHUI.

**Decision:** source route inventory is materially improved, but complete live request/response contracts, every route's authenticated A/B tamper tests, and external consumer attribution remain PARTIAL. No Koin API contract exists. Gate 0 API row remains NO-GO for functional round integration.


## Run 177 — synthetic API contract regression — 2026-12-14T16:27:46+07:00 (Asia/Jakarta)

**Current source:** main `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`; `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`; `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`. The audit branch was realigned to current main in merge commit `b55c4d406827514ca87e9c8ed03b22ff648ca5be`, retaining the existing `docs/gate0/**` evidence and removing runtime drift from the branch tree. Runtime source blobs now match main.

### New synthetic contract suite

File: `tests/gate0-api-contract.test.mjs`.

| Contract | Expected and observed |
|---|---|
| `GET /api/wallet`, `GET /api/market?symbol=BTC` | 410 `LEGACY_FEATURE_DISABLED`; route guard short-circuits before D1/session lookup |
| `GET /api/koin/rounds` with valid Member session | 404 `NOT_FOUND`; no Koin API is implemented on main |
| Same Koin route without session | 401 `UNAUTHENTICATED` |
| Admin/Owner portal cookie with wrong server-side role | 403 `FORBIDDEN`; wrong portal cookie | 401 `UNAUTHENTICATED` |
| Blocked registration source IP | 429 `RATE_LIMITED` before JSON validation or mutation |
| Mutating Member request while global pause is active | 503 `SYSTEM_PAUSED` before session lookup |
| Member A posts Member B notification ID | 404 `NOTIFICATION_NOT_FOUND`; SQL owner argument equals session-derived Member A ID; zero writes |
| Malformed JSON on protected profile route | 400 `REQUEST_FAILED` using the standard error envelope |
| OPTIONS notification preflight | 404 `NOT_FOUND`; no `Access-Control-Allow-Origin` or `Access-Control-Allow-Methods` header |

### Exact-head CI

- Validation-only PR: [#60](https://github.com/aryaandrayugabali01-hue/bin/pull/60), head `209f44ffbf51b1933ff2b23b23d4bec66286b454`.
- GitHub Actions run: [#49254281019](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49254281019).
- Runtime path classifier: `runtime_changed=false`.
- Source pack: PASS.
- Dependency installation: PASS.
- `npm run check`: PASS.
- `npm test`: **300/300 PASS**, 0 failed, 0 skipped. The eight new test cases are numbered 62–69 in the Actions log.
- Existing Worker deploy job: **SKIPPED**.

These are synthetic D1-mock tests against current main source. They do not prove all live response schemas, external consumer identity, or Koin service behavior. External consumers remain BELUM DIKETAHUI; Koin API remains absent; CORS is not an enabled cross-origin contract. API Gate 0 remains PARTIAL / NO-GO.


## Run 179 — source-level external consumer inventory (2026-12-14T17:45:39+07:00, Asia/Jakarta)

- Current main `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`; source blobs: `src/index.js` 7223896e43dfb229afc0d0d1e7d84a41874dbd18, `src/ui.js` bd414ee9187e4690a13b92da92634bc5d75a82a8, `src/market-data.js` d6913319fcdf4268022f8ef6cee02b157f24fc43, `wrangler.jsonc` e413ba3f6f7005e860617ee98336f97a177cdfd5.
- In-repo UI has 38 calls to the same-origin API helper and 31 distinct literal `/api/` base paths. Worker source has 3 outbound Google OIDC fetch calls. Market data makes outbound calls to Kraken, Binance and CoinGecko.
- Legacy Dipay constants remain but have no outbound fetch call; callback/invoice/status routes short-circuit to 410 before handler dispatch.
- `CORS_HEADERS` contains security headers only; no Access-Control-Allow-Origin/Methods or explicit OPTIONS handler exists. Cross-origin API consumption is not an evidenced supported contract.
- External callers outside the repository remain BELUM DIKETAHUI; last known 24h telemetry showed same-host only, but current Cloudflare telemetry could not be refreshed.
- Koin Market Reference source mismatch confirmed: PAXG/BTC/ETH/BNB/SOL/XRP, no direct XAU/USD or EUR/USD, no 30m, and the active Koin Arena does not fetch market data.
- Audit PR #60 exact head `833240734dfb2d3af43687c2d08996228ae280db` passed Actions #49268046257: source pack PASS, check PASS, 300/300 tests, deploy SKIPPED.
- No production changes.
- **Next exact task:** `G0-FRONTEND-9-ARTBOARD-SOURCE-TRACE-180`.


## Run 182 — Owner session/guard contract revalidation (2026-12-14T18:28:18+07:00)

- Current-main source: `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.
- `GET /api/owner/login` reads `biner_owner_session` and accepts a row returned by `currentUser()` when its role is `owner` (lines 564–568). The shared `currentUser()` query (lines 81–90) did not require the returned Owner ID to match `owner_guard(singleton_id=1)`.
- The guard table is a singleton by schema: `migrations/0001_initial.sql` lines 122–126.
- This creates a source-proven inconsistency path for an active Owner row/session that does not own the singleton guard. It is not evidence of a live production exploit or active Owner.
- Minimal non-production remediation: PR #62, head `b4591f6c428c8861e9963f846150d49cb36e5674`, adds the guard predicate and synthetic missing/mismatched/matching-guard runtime tests. Actions `49276683502` was in progress at capture; no pass is claimed.
- Current-main external consumer, live route status, and fresh Worker/D1 state remain BELUM DIKETAHUI this run. Cloudflare control-plane authorization and direct public DNS were unavailable in the non-interactive runtime.


## Run 182 follow-up — Owner guard candidate CI closeout (2026-12-14T18:37:20+07:00, Asia/Jakarta)

- First PR #62 head `b4591f6c428c8861e9963f846150d49cb36e5674` failed 2 of 293 tests. The new guard regression passed; the two existing Owner login tests exposed that the synthetic FakeD1 did not model Owner guard creation performed by the production login path.
- Remediation was made on the same non-production branch: `ensureOwnerControlUser()` now verifies exactly one active Owner and the singleton guard, adopts a single legacy Owner when safe, or creates the Owner and guard in a D1 batch; inconsistent/duplicate Owner state returns a controlled 409. The FakeD1 harness now models owner enumeration, guard reads, and guarded creation.
- Latest PR #62 head: `d59882066a7bd319eee2a0f5ceb5d1a28ba98bf0`. GitHub Actions run `49277242070`: source pack PASS; `npm run check` PASS; `npm test` PASS **293/293**, 0 failed, 0 skipped; runtime classifier false; production Worker deployment SKIPPED.
- The candidate is still draft/open/unmerged. No independent security review or production secret-provenance evidence is claimed.
- No production Worker, D1, user, session, secret, balance, ledger, round, settlement, or public/auth page changed.
- Gate 0 remains NO-GO. Next: preserve the candidate unmerged; obtain independent review and controlled production Owner/secret evidence only through the release process, while continuing the other critical Gate 0 items.


## Run 182 follow-up — Owner bootstrap route/session mismatch (2026-12-14T18:42:20+07:00)

- Current-main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`, line 577: generic `path.startsWith('/api/owner/')` selects `biner_owner_session` for `POST /api/owner/bootstrap`.
- The same handler at line 633 expects a non-Owner authenticated user and the bootstrap key, then promotes that user. A first-time Member has only `biner_session`, so the bootstrap handler is unreachable through its intended Member-session flow. This is a source-level routing defect; no live bootstrap attempt was made.
- PR #51's broader candidate contains a session-name exception and Owner-cookie issuance/recovery, but it remains unmerged, based on an older main SHA, and has unresolved independent security/secret-provenance review. PR #62 currently fixes singleton Owner session/guard only; it does not yet close this bootstrap route mismatch.
- Last verified live settings from Run 176 did not show Owner-specific secret binding names; current live settings remain BELUM DIKETAHUI because Cloudflare control-plane access was unavailable in this run.
- **Next exact task:** `G0-OWNER-BOOTSTRAP-ROUTE-REACHABILITY-183` — implement the minimal Member-session route exception, server-side Member-role boundary, atomic singleton guard/promotion, and Owner-session issuance/recovery on a non-production branch; add runtime regressions and CI. Do not provision a production Owner or secret during Gate 0.


## Run 183 — G0-OWNER-BOOTSTRAP-ROUTE-REACHABILITY-183 (2026-12-14T19:23:11+07:00, Asia/Jakarta)

- Authoritative source reopened and SHA-256 verified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, original source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Current production base rechecked: `main` commit `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`. Current-main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18` still routes every `/api/owner/*` request through `biner_owner_session`; `POST /api/owner/bootstrap` expects an authenticated non-Owner and therefore cannot be reached by a first-time Member using only `biner_session`.
- Non-production remediation continued on existing PR #62, branch `fix/gate0-owner-guard-main-20261214`, based on the current main SHA. Latest candidate commit at this audit capture: `b96d7c42419a3975569198c456294c876671ea30` (PR remains draft/open/unmerged).
- Candidate source changes: the bootstrap POST alone uses the Member session; other Owner routes still require `biner_owner_session`. The handler requires the bootstrap secret using constant-time comparison, allows only Member/guarded Owner recovery, blocks when separate Owner credentials are configured, checks singleton Owner state, performs guard creation and role promotion in a D1 batch, issues a 4-hour HttpOnly/Secure/SameSite=Strict Owner cookie, and supports recovery after re-authentication.
- Concurrency hardening: first-time Owner-session insertion is gated by SQLite `changes()=1` immediately after the conditional role promotion; only the invoking Member session is consumed after successful insertion. A stale concurrent bootstrap request cannot delete or invalidate the first successful Owner session. Existing Owner-session recovery adds a new Owner session and consumes the current Member session.
- Runtime tests added: first-time Member promotion/session issuance and recovery; invalid bootstrap key; existing singleton Owner conflict; Admin-cookie rejection; separate Owner-credential configuration. A source regression asserts the Member-session route exception and the `changes()=1` gates.
- GitHub Actions run #913 / `49287065468` on candidate commit `f7b85f75e81a00a5d917214f79571985dc4b7ae4`: source pack PASS, `npm run check` PASS, `npm test` PASS **296/296**, production Worker deployment SKIPPED. Run #914 / `49287353078` on latest test-only commit `b96d7c42419a3975569198c456294c876671ea30` was IN_PROGRESS at capture; no result is claimed.
- Local SQLite syntax/behavior smoke: PASS for first promotion, stale duplicate request (no second session and no invalidation), and Member-to-Owner session recovery. This is an isolated SQLite test, not a production D1 query or restore test.
- Cloudflare D1 Studio read-only request was attempted but returned `User input required` in the non-interactive run; no SQL was dispatched. Live Worker version/traffic and production D1 schema remain BELUM DIKETAHUI for this run.
- Production effects: public pages NO; production auth/Worker NO; D1 NO; balances/ledger/rounds/settlements/users/secrets NO. Production database metadata for this run: `rows_written=0`, `changed_db=false`.
- Gate 0 remains NO-GO because the candidate is unmerged, latest CI is pending, Cloudflare live state is unavailable, and other critical Gate 0 evidence remains open.
- Next exact task: close Actions #914 for the exact candidate head, update PR #62 evidence, then resume live Worker/D1 and remaining Gate 0 source/deployment checks.


### Run 183 exact-head CI closeout (2026-12-14T19:23:11+07:00)

- PR #62 latest exact head `b96d7c42419a3975569198c456294c876671ea30`; title/body updated to include the bootstrap route/session remediation.
- GitHub Actions run #914 / `49287353078`: SUCCESS. Source pack PASS; `npm run check` PASS; `npm test` **297/297 PASS**, 0 failures, 0 skipped; runtime path classifier reported `runtime_changed=false` for the pull_request event; production Worker deployment SKIPPED.
- New regression test verifies that only `POST /api/owner/bootstrap` selects the Member session and that session insertion/consumption remains gated by `changes()=1` after successful singleton promotion.
- Candidate remains draft/open/unmerged. Current `main` remains `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`; this closes the source-level candidate implementation/test task, not the production blocker.
- Cloudflare live Worker/D1 state, Owner secret provenance, independent security review, and other Gate 0 critical evidence remain open. Overall Gate 0 remains NO-GO.


### Run 183 Owner bootstrap rate-limit hardening and exact-head closeout

- PR #62 latest candidate commit: `3fd8d5275361e299313c15735b8e8a6bfef069f1`; current main remains `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- Added per-Member/IP bootstrap attempt limiting using the existing `auth_attempts` contract: 8 failed attempts within a 15-minute window cause HTTP 429 / `RATE_LIMITED`. Successful key validation clears the limiter. The bootstrap regression confirms eight invalid keys leave the Member role/Owner guard unchanged and the next attempt is rate-limited.
- Actions #918 / `49288500537` on exact head `3fd8d5275361e299313c15735b8e8a6bfef069f1`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` **298/298 PASS**, 0 failures, 0 skipped; production deployment SKIPPED.
- PR #62 remains draft/open/unmerged. No production Worker, D1, secret, user, session, balance, ledger, round, settlement, public page or auth page changed. Live Cloudflare Owner/secret state and independent security review remain unresolved. Gate 0 remains NO-GO.


## Run 185 — same-site CSRF/origin finding and candidate remediation

- Current-main and previous candidate `routeApi()` had no `Origin` or `Sec-Fetch-Site` check on unsafe methods. Shared `readJson()` accepts JSON text regardless of Content-Type.
- Synthetic QA reproduction on candidate commit `819dd3ee0c73d8e44097326aaa1322f4c01335ee`: authenticated Member `PATCH /api/profile`, Origin `https://evil.my.id`, Sec-Fetch-Site `same-site`, Content-Type `text/plain`, JSON body. Actions #936 / `49310917030` passed 301/301 and test confirmed HTTP 200 plus profile mutation.
- Candidate head `915a40375536edc4f01b49903d8b3c497cceebfa` adds a central unsafe-method guard: mismatched Origin or `Sec-Fetch-Site: cross-site` returns 403 `CROSS_ORIGIN_FORBIDDEN`. Same-origin browser requests and no-Origin server-to-server requests remain allowed.
- New exact-head Actions #938 / `49311252550` was in progress at capture; no pass is claimed. Candidate remains unmerged/unreviewed. Production API behavior remains unchanged.
- Evidence: `docs/gate0/evidence/api-csrf-same-site-repro-20261214.md`.
- External consumer inventory is still incomplete; no-Origin consumers remain unaffected by the candidate guard, while browser callers with a mismatched Origin are rejected.


### Exact-head candidate validation

- PR #62 head `915a40375536edc4f01b49903d8b3c497cceebfa`, Actions #938 / `49311252550`: SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 301/301 PASS; deployment SKIPPED (`runtime_changed=false`).
- The candidate guard is validated by the source/test harness only. It is not in `main` or production.

## Run 187 — current legacy wallet-adjust route reachability correction

- Current main source blob: `src/index.js` `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.
- `LEGACY_DISABLED_API_ROUTES` includes `POST /api/admin/wallet/adjust`.
- `routeApi()` checks `isLegacyFinancialApiRoute(path, method, url)` before authentication and before the remaining Admin handler, returning HTTP 410 `LEGACY_FEATURE_DISABLED`.
- The older handler remains in the source file but is unreachable through the current Worker request entry point. Do not treat it as an active endpoint and do not reuse it for Koin provisioning, balances, or Admin Winrate.
- This corrects the earlier inventory note that described the retained handler's body target without recording the active early-disable guard.
- No production request or mutation was sent.

## Run 187 — MOU route retirement reachability

- Current main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18` uses `isLegacyFinancialApiRoute()` as an early request gate.
- MOU routes (`GET /api/mous`, `POST /api/mous/:id/sign`, Admin MOU list/detail/acknowledge, and public MOU sign) are classified as retired and return HTTP 410 `LEGACY_FEATURE_DISABLED` before the retained historical handlers.
- Current page route `/mou/:uuid` returns HTTP 410 in source. The prior public baseline description of a live MOU signature/status page is stale.
- This source behavior is not a fresh live HTTP test; current Worker version/traffic and actual HTTP status remain BELUM DIKETAHUI.
- Evidence: `docs/gate0/evidence/run187-public-baseline-freshness-20261214.md`.


## Run 188 — active Worker/API confirmation (2026-12-15T00:36:46.563+07:00)

- Active Worker v75 is served at 100% traffic. `src/index.js` blob `7223896e43dfb229afc0d1e7d84a41874dbd18` is identical between the v74 deployed source commit `4d7076d...` and current main `5f842acb...`.
- Live `GET /api/health` returned HTTP 200 with: `service=BINER`, `database=true`, `mode=KOIN_PREVIEW`, `realExecution=false`, `legacyFeatures=DISABLED`, `koinEngine=NOT_CONFIGURED`, `adminWinrate=NOT_CONFIGURED`.
- Source `GET /api/config` reports rounds disabled, provisioning mode ADMIN_MANUAL with initial allocation 0, allowed durations 15/30/45/60/300 seconds, minimum 100 and maximum 50,000, but Koin Engine and GLOBAL/PER_USER Admin Winrate remain not configured.
- No active Koin-specific route for create round, active rounds, history, settlement/result, Koin balance/ledger, or Admin Winrate policy was found in the Worker router. `LEGACY_DISABLED_API_ROUTES` explicitly blocks legacy financial routes with HTTP 410, including deposit/withdrawal/exchange/trading operations.
- Current Member `refresh()` calls only `/api/notifications` and `/api/auth/me`; Koin screens do not call a Koin API. Existing profile, notification, auth, admin and owner endpoints remain legacy application routes; route-by-route owner checks and external consumers remain to be completed.
- Detailed source/API evidence is recorded in `docs/gate0/evidence/run188-live-cloudflare-20261215.md`.


## Run 188 live config and market responses (2026-12-15T00:40+07:00)

- Live `GET /api/config` returned HTTP 200 and confirms `mode=KOIN_PREVIEW`, `realExecution=false`, `legacyFeatures=DISABLED`, Koin Engine `NOT_CONFIGURED`, rounds disabled, initial provisioning 0 / ADMIN_MANUAL, allowed durations 15/30/45/60/300, min/max 100/50,000, precision 2, and GLOBAL/PER_USER Admin Winrate both `NOT_CONFIGURED`.
- Live `GET /api/market` returned HTTP 200 with legacy Kraken market feed, `isLive=true`, `stale=false`, updated `2026-12-14T17:40:14.821Z`; symbols PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT, XRPUSDT and USDT. This is not the required Koin visual set and not an outcome source.
- Browser Rendering rate-limited a subsequent `/privacy` check (HTTP 429 at the Browser Rendering API layer); no origin status was received.


## Run 189 — live market endpoint response (2026-12-15T01:09:32.492+07:00)

- `GET /api/market` on active Worker v78 returned HTTP 200 with `source=Kraken`, `isLive=true`, `stale=false`, `marketAvailable=true`, `tradingMode=SANDBOX`, timestamp `2026-12-14T18:09:16.663Z`.
- Response bases are PAXG/BTC/ETH/BNB/SOL/XRP/USDT. No direct XAU/USD or EUR/USD. Query variants containing `symbol` or `rates` are retired by the route guard (HTTP 410). This is not a Koin round/outcome API.
- `/api/health` and `/api/config` also returned HTTP 200; Koin engine and Admin Winrate remain NOT_CONFIGURED, rounds disabled.


## Run 189 correction — market snapshot belongs to Worker v79 (2026-12-15T01:16:13.355+07:00)

- The live `GET /api/market` response with snapshot timestamp `2026-12-14T18:09:16.663Z` was fetched after Worker v79 deployment at `18:08:22Z`; it is a **v79** response, not v78. Earlier v78 label in this audit is superseded.
- v79 response: HTTP 200; source Kraken; isLive=true; stale=false; marketAvailable=true; tradingMode=SANDBOX; bases PAXG/BTC/ETH/BNB/SOL/XRP/USDT. No direct XAU/USD or EUR/USD. Koin Arena still does not call this endpoint.
- Current v79 commit changed `src/ui.js` and tests only; `src/index.js` and API router blob are unchanged, so the v78 health/config HTTP 200 observations remain useful source-consistent evidence but were not re-requested after v79 deployment.


## Run 190 — active Worker router and API contract tests (2026-12-15T01:28:51+07:00)

- Current main `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18` (761 lines). Active public GET endpoints include `/api/health`, `/api/config`, and `/api/market`; authentication endpoints include Google start/callback, register/login/logout/me, Admin login/logout, and Owner login/logout. Authenticated Member endpoints include `PATCH /api/profile`, `POST /api/profile/password`, and `GET|POST /api/notifications`; the notification queries bind `user.id` for reads and updates (lines 602–631). Admin/Owner route namespaces apply role checks after session resolution.
- Live v79 health/config GET checks returned 200. Source responses explicitly report `koinEngine=NOT_CONFIGURED`, `adminWinrate=NOT_CONFIGURED`, `rounds.enabled=false`, `initialProvisioning=0`, and no active Koin execution.
- No active endpoint exists for Koin balance/ledger, reservations, create/recover round, round history/detail, result/settlement, statistics or Admin Winrate policy/batch/snapshot. Legacy financial routes are short-circuited to HTTP 410 `LEGACY_FEATURE_DISABLED` before authentication (lines 412–447).
- `currentUser()` lines 81–93 resolves the cookie token hash through `sessions`, expiry and active-user status; `requireRole()` lines 100–102 checks role. The active implementation does not bind an Owner session to the singleton `owner_guard`; the bootstrap handler at lines 633–644 checks the guard only during bootstrap. This remains a critical Owner-session control gap.
- Audit branch PR #60 adds synthetic `tests/gate0-api-contract.test.mjs`: retired routes short-circuit with 410; `/api/koin/rounds` returns 404 for a valid Member session and 401 without a session; wrong portal-cookie/role combinations are rejected; foreign notification IDs are checked against the session-derived user ID; malformed JSON and unsupported OPTIONS use stable error responses. These are FakeD1 contract tests, not live A/B account-isolation tests.
- External HTTP consumers outside the accessible GitHub repositories remain BELUM DIKETAHUI. No production API mutation was issued.


## Run 190 addendum — Owner-session guard regression found and isolated

- Production main still has no `owner_guard` predicate in `currentUser()`; any active session whose user row has role `owner` is accepted without checking the singleton guard. The current production D1 has no Owner row and `owner_guard=0`, so no live Owner session was exercised.
- Non-production audit commit `95825aac43c0382ca20b34e18101db2365fa393e` adds the minimal SQL predicate `u.role<>'owner' OR EXISTS(owner_guard singleton_id=1 AND owner_user_id=u.id)` to session resolution. `tests/gate0-api-contract.test.mjs` adds synthetic cases for missing guard, mismatched guard and matching guard.
- The initial Member-to-Owner bootstrap route remains a separate unresolved defect: current `sessionName` selection still requires `biner_owner_session` for `POST /api/owner/bootstrap`, although an initial Member has only `biner_session`. The route also does not issue a dedicated Owner cookie. This is not changed by the minimal session-guard patch.
- PR #62 (`fix/gate0-owner-guard-main-20261214`) contains a broader bootstrap/session recovery candidate, but it is draft/unreviewed and relies on synthetic FakeD1 tests. Its D1 batch/changes() behavior and bootstrap secret provisioning have not been verified against real D1. Keep it separate pending review and local/QA D1 tests.


## Run 191 — Owner bootstrap route/session contract revalidation

- Current `main` `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18` confirms:
  - `POST /api/owner/bootstrap` is under the generic `/api/owner/*` session selector, so the request is resolved with `biner_owner_session`.
  - The handler rejects `user.role === 'owner'` and is intended to promote a Member. A first-time Member only has `biner_session`; therefore the initial bootstrap path is unreachable.
  - `currentUser()` does not bind role=Owner sessions to the singleton `owner_guard` row.
- Candidate PR #62 changes the session selector so only `POST /api/owner/bootstrap` uses `biner_session`; all other `/api/owner/*` routes continue to use `biner_owner_session`. The candidate `currentUser()` requires a matching `owner_guard` row for Owner sessions.
- The candidate bootstrap batch sequences guard claim → Member role promotion → Owner session insert → audit insert → current Member session revoke. Each statement is guarded by the previous statement's `changes()` result or singleton ownership predicate. The isolated SQLite QA report covers the SQL behavior; it does not establish a live Worker/D1 integration.
- Owner login remains a separate POST `/api/owner/login` path using the Owner credential secrets. Current production secret-name inventory does not contain `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`.
- API/auth ownership status remains **NO-GO** until the candidate is independently reviewed, tested through an isolated Wrangler D1/Worker runtime, and released under the existing change-control gate.


## Run 192 — Koin endpoint/data-consumer delta

- Current Member `refresh()` in `src/ui.js:4044-4070` clears legacy wallet/transaction/position arrays and requests only `/api/notifications` plus `/api/auth/me`. Notification polling uses `/api/notifications` every 30 seconds. Profile/password forms use the existing profile/auth endpoints.
- Current active Koin Home/Arena/Rounds/Log/Stats/Bag/Help views have no Koin API calls; the Koin UI test explicitly checks that those screen blocks contain no `api()` call.
- `GET /api/market` is a public landing-page ticker endpoint, not a Member Koin round/outcome endpoint. The Member Koin Arena does not consume it.
- No route for Koin round creation, active rounds, round history, Koin settlement/result, Koin balance/ledger, effective winrate, policy, batch quota, or Admin Winrate persistence was found in current `src/index.js`.
- Existing wallet/trade/positions/transactions endpoints are legacy financial-domain APIs; they are not evidence of a Koin closed-loop ledger and must not be repurposed without a post-GO design.

## Run 193 — Owner bootstrap and unsafe-request source recheck (2026-12-15T03:53:44+07:00)

- Current main source still resolves Owner sessions without requiring `owner_guard(singleton_id=1, owner_user_id=session_user)`; first-time `POST /api/owner/bootstrap` is routed through the Owner cookie although the handler's first-time flow requires a Member session. This is a source-proven authentication/bootstrap defect, not a D1 row-count inference.
- Candidate PR #62 adds guard-bound Owner session resolution, Member-cookie first-time bootstrap, guarded Owner-cookie recovery, atomic bootstrap D1 batch, atomic dual IP/Member rate limiting, and Origin/Fetch Metadata checks for unsafe methods.
- Candidate exact-head CI before this run's test-only addition passed 319/319 and real Wrangler local D1 integration subtest 133. The new same-site sibling-origin/text/plain regression and no-Origin compatibility test were committed at `2c8a8e94b05ae09ff9dbed7bcbb685fc77d78a8d`; exact-head CI is PENDING at capture.
- The current production Worker v79 does not include the candidate. Koin round/balance/ledger/statistics/notification APIs remain NOT CONFIGURED / absent from the active source; no functional Koin endpoint can yet be mapped as implemented.
- PR #62 remains draft with no independent security review. No production API, session, or role was changed.


---

## Run 195 — current-main API/consumer correction (2026-12-15T05:27:18+07:00)

This section supersedes earlier route descriptions in this file wherever they conflict with the current production-main source blob `src/index.js` `7223896e43dfb229afc0d0d1e7d84a41874dbd18` and `src/ui.js` `44be5c618e1bd45d0c40200d2b570fd1f4a5e20a`.

- Full source-backed active route, Member call-site, error/retry/CORS/idempotency, external-consumer limitation and Owner bootstrap/guard findings: [Run 195 evidence](evidence/run195-api-consumer-error-state-trace-20261215.md).
- Active Member API surface is limited to `GET /api/auth/me`, `PATCH /api/profile`, `POST /api/profile/password`, and `GET|POST /api/notifications`; authentication endpoints remain public/session routes. The Member refresh makes only notifications + auth/me requests. There are no Koin balance, round, ledger, statistics, policy or Admin Winrate endpoints.
- Public `GET /api/market` is a landing ticker. The `symbol` and `rates` query variants are retired; authenticated Koin Arena does not consume the ticker.
- Legacy financial, Dipay and MOU routes are short-circuited to HTTP 410 before authentication. Unknown Koin paths do not map to an active handler.
- Auth throttling is 8 failed attempts / 900 seconds, with 900-second block. No general API limiter, automatic client retry/backoff, explicit OPTIONS/CORS contract, or central Origin/Sec-Fetch-Site guard exists on current main.
- The shared idempotency helper is not a Koin transaction contract; routes historically using it are now retired. No Koin idempotency or stale-processing recovery exists.
- Owner bootstrap is unreachable for a first-time Member under the current Owner-cookie selector, and current Owner session resolution lacks an owner_guard predicate. Both are critical current-main findings; candidate PR #62 remains non-production and requires independent review.
- External HTTP callers outside the accessible repository remain BELUM DIKETAHUI. Cloudflare's one-hop diagram shows no named incoming service binding but cannot prove that no arbitrary HTTP consumer exists.

**Current API decision: PARTIAL / NO-GO.** Route tracing is source-complete for the current Worker router; external consumer inventory, Owner auth remediation/review, Koin APIs, and live per-route A/B ownership evidence remain open. No production route or resource was changed.


### Run 195 addendum — current main vs audit-branch API guard

- The current-main route inventory above remains authoritative for production. The audit branch is not identical to main: it carries a minimal, tested candidate diff in `src/index.js` for Owner singleton-guard enforcement and the first-time bootstrap Member-cookie selector.
- Audit-branch `src/index.js` blob `35af4f261ea46f25428cc72537422e946a025c5f` differs from production-main blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18` only in those eight source lines. `src/ui.js` and `src/market-data.js` are byte-identical to main.
- `tests/gate0-api-contract.test.mjs` contains the source-contract regressions. The same code/test blobs were validated by Actions #1094 / `49397994507`: 318/318 PASS, production deploy SKIPPED.
- This audit-branch candidate is not deployed and does not resolve production Owner secrets/account/guard. Its bootstrap success/atomicity and security hardening remain separately gated; PR #62 remains the broader candidate.


## Run 196 Owner bootstrap route/client reconciliation

- Candidate PR #62 adds the atomic Owner bootstrap/recovery API path and its exact-head Wrangler D1 test. The API path is candidate-only and has no frontend caller: `src/ui.js` contains 0 `/api/owner/bootstrap` references and 0 `bootstrapKey` references.
- Existing Owner control form calls `POST /api/owner/login`; production Owner credential secret names are absent. Candidate API test success therefore does not establish a usable Owner UI flow.
- Keep the route/API contract marked candidate-only until the Owner control-login or bootstrap client contract and secret provisioning path are proven. Evidence: `evidence/run196-owner-bootstrap-candidate-review-20261215.md`.


## Run 199 — registration limiter concurrency correction (candidate only)

- Current main `POST /api/auth/register` used `authBlocked()` SELECT followed by `rateLimitAuth(..., false)` increment. This read-then-increment sequence is raceable under concurrent requests from one IP.
- PR #62 candidate branch now uses `admitDualRateLimitAttempt(env, [registrationKey])` before request validation. The existing success path still clears the registration key, preserving the pre-existing behavior.
- Added source regression and isolated Wrangler/D1 integration test: 24 parallel invalid requests from one synthetic IP must produce 8 validation responses (400), 16 rate-limit responses (429), one limiter row with attempts=8 and a 15-minute block, and no user/session writes. A separate successful synthetic registration checks the existing limiter-clear path.
- Candidate commit `dad5dfbce0207c041501ddeb6fd93601a0f25ed2`; PR #62 remains draft/unmerged. Exact-head CI #1136 was IN_PROGRESS at capture; do not treat the candidate fix as released.
- Current production main remains unchanged and still contains the old registration limiter path. External HTTP consumer ownership remains BELUM DIKETAHUI.


### Run 199 addendum — registration limiter CI result

- Exact candidate head `dad5dfbce0207c041501ddeb6fd93601a0f25ed2`, Actions #1136 / `49439563105`: `source:pack`, `npm run check`, and `npm test` all PASS; 324/324 tests, 0 failed, 0 skipped.
- The new local-D1 concurrent registration test passed (subtest 138), proving the candidate uses atomic IP admission for failed/invalid registration attempts.
- Production main still contains the old read-then-increment registration path because the candidate remains unmerged. No API behavior changed in production.

## Run 200 — Koin API routes in current main/production

Current main contains handleKoinRequest and Worker version 83 is deployed. Member route family: GET /api/koin/policy, GET /api/koin/account, POST/GET /api/koin/rounds, GET /api/koin/rounds/{uuid}, GET /api/koin/ledger. Admin route family: GET /api/admin/koin/overview, GET /api/admin/koin/policies, POST /api/admin/koin/policies/global, POST /api/admin/koin/policies/per-user, POST /api/admin/koin/pause, POST /api/admin/koin/accounts/{uuid}/provision, GET /api/admin/koin/accounts/{uuid}, GET /api/admin/koin/audit, GET /api/admin/koin/batches.

handleKoinRequest gates Member routes to role=user and Admin routes to role=admin/owner. Member queries bind user.id from the server session for account, rounds, and ledger ownership. External consumers of these new routes remain BELUM DIKETAHUI. src/ui.js contains no direct Koin API calls, so the Member UI is not integrated.

Owner auth remains a blocker: currentUser does not compare Owner session identity with owner_guard, and the shared session selector chooses biner_owner_session for /api/owner/bootstrap even though first-time bootstrap requires a Member session. PR #62 is still draft/unreviewed and 44 commits behind current main. See evidence/run200-live-production-rebaseline-20261215.md.

## Run 200 — state-changing request origin protection

Current main src/index.js has no Sec-Fetch-Site validation and no CROSS_ORIGIN_FORBIDDEN response path. PR #62 documents a prior synthetic same-site sibling-origin PATCH /api/profile that succeeded with a text/plain JSON body and Member cookie before the candidate fix. The candidate adds Origin/Fetch-Metadata rejection for unsafe methods, but it remains unmerged, unreviewed and stale relative to current main. Current-main origin protection is therefore a critical API security blocker. No production exploit replay was performed in this run.


## Run 201 — current-main request security correction

Current main `src/index.js` lacks Origin / Sec-Fetch-Site rejection on unsafe methods and does not require Owner sessions to match `owner_guard`. PR #89 ports both controls to a branch based on current main and preserves the Koin engine. It also corrects first-time Owner bootstrap session selection and batches guard, role, session, and audit writes. PR #89 is unmerged; CI run `49455104492` was in progress. External HTTP consumers and compatibility with Origin enforcement remain BELUM DIKETAHUI. Evidence: `evidence/run201-owner-guard-csrf-current-main-20261215.md`.

## Run 202 delta — newly deployed Koin API surface

Source inventory in `src/koin-engine.js` after PR #93 identifies:

- Member: `GET /api/koin/policy`, `GET /api/koin/account`, `POST /api/koin/rounds`, `GET /api/koin/rounds`, `GET /api/koin/rounds/:id`, `GET /api/koin/ledger`.
- Admin: `GET /api/admin/koin/overview`, `GET /api/admin/koin/policies`, `POST /api/admin/koin/policies/global`, `POST /api/admin/koin/policies/per-user`, `POST /api/admin/koin/pause`, `POST /api/admin/koin/accounts/:user_id/provision`, `GET /api/admin/koin/accounts/:user_id`, `GET /api/admin/koin/audit`, `GET /api/admin/koin/batches`.

The Worker dispatches Koin requests through `handleKoinRequest(request, env, user)`; user context is supplied by the session lookup. Admin endpoints enforce the Admin role. Owner singleton enforcement remains incomplete in the current main `currentUser()` path, and CSRF Origin/Sec-Fetch checks are absent. External API consumers, rate limits for all new Koin endpoints, and CORS policy remain BELUM DIKETAHUI.


## Run 207 source API inventory addendum — 2026-12-15 13:30 WIB

Sources: `src/index.js` lines 421–723; `src/koin-engine.js` lines 150–540, current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.

### Public/auth endpoints
- GET `/api/health`, `/api/config`, `/api/market`.
- GET `/api/auth/google/start`, GET `/api/auth/google/callback`; POST `/api/auth/register`, POST `/api/auth/login`, POST `/api/auth/logout`, GET `/api/auth/me`.
- GET/POST `/api/admin/login`; POST `/api/admin/logout`; GET/POST `/api/owner/login`; POST `/api/owner/logout`; POST `/api/owner/bootstrap`.

### Member Koin endpoints
- GET `/api/koin/policy`, GET `/api/koin/account`, POST/GET `/api/koin/rounds`, GET `/api/koin/rounds/{uuid}`, GET `/api/koin/ledger`.
- Member handler rejects non-`user` roles. Account, rounds, round detail, and ledger queries bind the server-resolved `user.id`; round detail also filters by both round ID and owner ID. No Member request-supplied `user_id` is used for ownership.
- Round create body accepts symbol, direction, durationSeconds/duration, stake/amount/koin; idempotency is read from request metadata. Validation currently allows symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and durations 15/30/45/60/300 seconds. Current stake range is 100–100,000 Koin, but the active ZIP contract marks min/max as BELUM DIKETAHUI, so this source bound is not accepted as product authority.

### Admin Koin endpoints
- GET `/api/admin/koin/overview`, GET `/api/admin/koin/policies`, POST `/api/admin/koin/policies/global`, POST `/api/admin/koin/policies/per-user`, POST `/api/admin/koin/pause`.
- POST `/api/admin/koin/accounts/{uuid}/provision`, GET `/api/admin/koin/accounts/{uuid}`, GET `/api/admin/koin/audit`, GET `/api/admin/koin/batches`.
- Admin Koin handler allows roles `admin` and `owner`; target provisioning validates an active `user` row. Provisioning has idempotency replay checks. Main role/session gate is applied before Koin handler.

### Profile and notifications
- PATCH `/api/profile`, POST `/api/profile/password`, GET/POST `/api/notifications`; queries bind the server-resolved user ID.
- Admin routes under `/api/admin/*` and Owner routes under `/api/owner/*` pass a role gate in `src/index.js`, but current main Owner session lookup/bootstrap is defective as detailed in AUTH_ISOLATION_AUDIT.

### Legacy/other routes and security
- `isLegacyFinancialApiRoute()` marks old Dipay/deposit/withdrawal/trading endpoints as disabled (410), including Dipay invoice/callback, trading close/settle, deposit proof/approve/reject, withdrawal approve/reject, and Owner deposit/withdrawal proof routes. MOU API routes are also listed in the legacy block. Actual external consumers are **BELUM DIKETAHUI**.
- Main control login uses a single IP limiter; Member login uses a combined IP+identifier key; registration uses an IP key. PR #102 proposes atomic dual-scope admission.
- Main route router does not enforce Origin / Sec-Fetch-Site checks for unsafe methods. PR #102 adds those checks; exact-head CI and independent security review remain pending.
- CORS/preflight behavior, all response schemas/error codes, external API consumers, and rate-limit retry semantics across every endpoint remain **BELUM DIKETAHUI**.


### Run 207 market/config endpoint detail — 2026-12-15 13:35 WIB

- GET `/api/config` currently reports minimumPerRound 100, maximumPerRound 100000, payout min total multiplier 1.85 and max 1.95. These source values conflict with the active ZIP where stake bounds are explicitly BELUM DIKETAHUI and winning profit factor is 0.89–0.95 (total multiplier 1.89–1.95). Do not treat config response as product authority.
- GET `/api/market` returns the ticker snapshot from `getLiveMarketSnapshot()`. `/api/market?symbol=...` and `?rates=...` are intercepted by the legacy route guard and return 410. This blocks the chart-symbol API path currently present in the market-data module.


### Run 208 — unsafe cookie-authenticated API origin policy (2026-12-15T14:27:12+07:00)

- Candidate PR #102 now treats cookie-authenticated POST/PUT/PATCH/DELETE as same-origin-only: an exact `Origin` or `Sec-Fetch-Site: same-origin` is required; mismatched Origin and any present non-`same-origin` Fetch Metadata value are rejected with HTTP 403 `CROSS_ORIGIN_FORBIDDEN`.
- Requests carrying a session cookie with both headers absent are rejected. Same-site sibling requests without exact Origin are rejected. The local integration suite includes a same-origin Fetch Metadata-only success case.
- This is candidate-branch behavior, not production behavior. Exact-head CI #1301 was still running; no deploy occurred.
- External consumers using cookie-authenticated unsafe API requests without browser-origin metadata are BELUM DIKETAHUI. Do not assume none exist from repository source search alone.

## Run 209 — current main Koin API source inventory — 2026-12-15T15:25:00+07:00

Current main `src/koin-engine.js` exposes these source routes:
- Member: GET `/api/koin/policy`, GET `/api/koin/account`, POST/GET `/api/koin/rounds`, GET `/api/koin/rounds/:id`, GET `/api/koin/ledger`.
- Admin: GET `/api/admin/koin/overview`, GET `/api/admin/koin/policies`, POST `/api/admin/koin/policies/global`, POST `/api/admin/koin/policies/per-user`, POST `/api/admin/koin/pause`, POST `/api/admin/koin/accounts/:id/provision`, GET `/api/admin/koin/accounts/:id`, GET `/api/admin/koin/audit`, GET `/api/admin/koin/batches`.
- `handleKoinRequest` gates Admin endpoints to roles admin/owner and Member endpoints to role user. `src/index.js` resolves the session user before invoking Koin handlers; Member queries bind the session-derived `user.id` for account, round, detail and ledger reads. Source ownership is verified; deployed v89 source differs from current main Koin engine/UI blobs.
- Current main has no BATCH_QUOTA create/assignment path: policy writer rejects distributionMode/mode/batchSize and always writes PROBABILITY. GET batches is read-only inventory only.
- Global GitHub code search for `biner.my.id`, `biner.premiumdigital-id.workers.dev`, and `/api/koin/rounds` found no indexed external callers. Complete external consumers remain BELUM DIKETAHUI.

### Supplemental Owner/Admin Koin session mapping — Run 209

- `src/index.js` selects `biner_admin_session` for every `/api/admin/*` path; Owner login creates `biner_owner_session`. `currentUser`/ `requireUser` read only the selected cookie.
- `/api/admin/koin/*` routes are therefore reachable with Admin session. The Koin handler also allows role `owner`, but an Owner session cannot satisfy the upstream Admin-cookie lookup. Owner access to Winrate/Koin Admin routes is inconsistent; intended Owner access is BELUM DIKETAHUI from the ZIP.
- Evidence: `docs/gate0/evidence/run209-owner-koin-session-routing-audit-20261215.md`.

## Run 210 — Worker/API source parity and auth routing — 2026-12-15T16:38:49+07:00

- Current main Koin API inventory remains: Member GET policy/account/round list/round detail/ledger; POST round creation; Admin GET overview/policies/account/audit/batches; Admin POST Global policy, Per User policy, pause, and account provisioning. The batch endpoint is list-only; no batch creation/assignment endpoint is implemented.
- Member account/round/ledger queries bind ownership to server-derived `user.id`; member round detail is constrained by both round ID and session user ID.
- Main and active Worker `src/index.js` source-map content match. Generic route dispatch selects `biner_admin_session` for `/api/admin/*`; Koin handler accepts roles admin/owner, but Owner cookie is not selected for `/api/admin/koin/*`. Owner access to Admin Winrate remains a role/route ownership ambiguity.
- Exact endpoint and source-map evidence is linked in `docs/gate0/evidence/run209-owner-koin-session-routing-audit-20261215.md` and `docs/gate0/evidence/run210-live-worker-source-map-d1-recheck-20261215.md`. No external consumer inventory is inferred from this source check.

## Run 210 — active production API health smoke — 2026-12-15T16:48:46+07:00

- `GET /api/health` returned 200: `database=true`, `mode=KOIN_PREVIEW`, `koinEngine=READY`, `adminWinrate=NOT_CONFIGURED`, `realExecution=false`, `legacyFeatures=DISABLED`.
- Production API health therefore confirms D1 connectivity and Koin table presence, but no active Global policy; round creation remains disabled.
- `GET /api/config` was rate-limited (429) and was not retried. Source code reports stake 100–100,000 Koin and total multiplier 1.85x–1.95x.

## Run 210 — production configuration endpoint

- `GET /api/config` returned 200 and confirms `KOIN_PREVIEW`, Koin engine READY, `rounds.enabled=false`, Global Winrate NOT_CONFIGURED, Per User AVAILABLE, `closedLoop=true`, `topUp=DISABLED`, and `realExecution=false`.
- Response exposes stake 100–100,000 Koin and total multiplier 1.85x–1.95x. These values are live production configuration but conflict with or are not specified by the authoritative ZIP.

## Run 210 role-boundary clarification

- `src/index.js` selects `biner_admin_session` for `/api/admin/*` and `biner_owner_session` for `/api/owner/*`, then passes the resolved server session user to `handleKoinRequest`. The Admin Winrate API is under `/api/admin/koin/*`; this is consistent with the ZIP's Admin-only Winrate control. The inner Koin helper also lists owner as an accepted role, but the Admin path's session selection does not provide the Owner cookie. Owner access to Admin Winrate is not required by the ZIP and is not treated as a Gate 0 blocker.


## Run 213 — Koin Market Reference API trace — 2026-12-15T18:35:43+07:00

- `src/index.js` imports only `getLiveMarketSnapshot` from `src/market-data.js` (line 3). Public `GET /api/market` at line 485 returns the legacy ticker snapshot; `isLegacyFinancialApiRoute` classifies requests with `symbol` or `rates` query parameters as disabled legacy routes at line 437.
- The exported legacy `getLiveTradeMarketData` is not imported by the current Worker entrypoint. Koin UI does not call `/api/market` and no `/api/koin/market` endpoint is present in Koin route inventory.
- Koin engine validates the four canonical labels but does not fetch market data. Outcome remains server policy-based, not market-derived.
- Provider/symbol/timeframe mismatch and absence of Koin feed are confirmed; external consumer inventory remains separate and BELUM DIKETAHUI.
- Evidence: `docs/gate0/evidence/run213-market-reference-source-audit-20261215.md`.


## Run 213 — external consumer search — 2026-12-15T18:40:02+07:00

- GitHub default-branch code searches scoped to owner `aryaandrayugabali01-hue` for `biner.my.id/api/koin`, `/api/koin/rounds`, and `biner_session` returned no matches.
- Read-only source inspection of the nine other Workers in the connected Cloudflare account found no direct Biner domain, Koin API, session-cookie, Worker URL, or production D1 UUID references: `global-distribution-2027`, `nexus`, `premiumdigital-store`, `pusat-laporan`, `telegram-farm-simulator-v21`, `telegram-farm-simulator-v21-staging`, `vault-core-api`, `vault-core-gateway`, `vault-core-web`.
- This partially closes the connected-source inventory only. Consumers outside indexed connected GitHub default branches and this Cloudflare account remain **BELUM DIKETAHUI**.
- All checks were read-only; no script source was printed and no secret values were read.


## Run 213 — session-derived Member API ownership map — 2026-12-15T18:55:45+07:00

- Route layer derives `user` from server session before calling `handleKoinRequest`: Member `biner_session`, Admin `biner_admin_session`, Owner `biner_owner_session`.
- Member API paths: GET `/api/koin/policy`, GET `/api/koin/account`, POST/GET `/api/koin/rounds`, GET `/api/koin/rounds/:id`, GET `/api/koin/ledger`. All use authenticated `user.id`; round detail filters both round ID and user ID.
- Admin Koin paths include GET overview/policies/batches/audit, POST global/per-user policies, pause/resume and account provisioning/details. Admin handler checks role admin/owner; target user IDs are explicitly validated as active/verified Members.
- Notifications: GET/POST `/api/notifications`; queries are scoped by `user.id` and notification ID + `user.id`. Profile: PATCH `/api/profile`, POST `/api/profile/password`; updates use `user.id`.
- No separate Koin stats endpoint; account aggregate + rounds are used. Dynamic A/B tests for notifications/profile are not present in inspected test suite; source ownership is visible, runtime tampering tests remain BELUM DIKETAHUI.
- Owner/Admin scope unresolved: `/api/admin/*` selects Admin cookie while Owner login sets Owner cookie, despite Koin handler allowing owner role. Final ZIP does not specify whether Owner must access Winrate screens.
- Evidence: `docs/gate0/evidence/run213-member-api-ownership-source-audit-20261215.md`.

## Run 215 — active Koin route and runtime inventory (2026-12-15T19:44:28+07:00)

- Member session/role (`biner_session`, role `user`): GET `/api/koin/policy`, GET `/api/koin/account`, POST/GET `/api/koin/rounds`, GET `/api/koin/rounds/:id`, GET `/api/koin/ledger`.
- Admin/Owner session/role: GET `/api/admin/koin/overview`, GET `/api/admin/koin/policies`, POST `/api/admin/koin/policies/global`, POST `/api/admin/koin/policies/per-user`, POST `/api/admin/koin/pause`, POST `/api/admin/koin/accounts/:id/provision`, GET `/api/admin/koin/accounts/:id`, GET `/api/admin/koin/audit`, GET `/api/admin/koin/batches`. Owner routes include GET/POST `/api/owner/system`.
- Member owner identity is taken from the authenticated session object; round creation uses `user.id`, account/ledger queries bind that ID, and round detail uses `WHERE id=? AND user_id=?`. Client-supplied user_id is not the owner source.
- Runtime unauthenticated GETs to `/api/koin/policy`, `/api/koin/rounds`, `/api/koin/ledger`, `/api/admin/koin/overview`, and `/api/owner/system` returned 401. `/api/health`, `/api/config`, and legacy `/api/market` returned 200.
- Idempotency is enforced for round creation and policy/admin operations; D1 triggers handle atomic reservation/settlement. Owner guard enforcement is only in the unmerged PR #102 candidate, not main/Worker v89. Detailed evidence: `docs/gate0/evidence/run215-live-audit-20261215.md`.


## Run 216 — active Worker endpoint and ownership cross-check (2026-12-15T13:08:20.277Z / 2026-12-15T20:08:20.277+07:00)

- Direct download of the active Worker script confirms Member Koin endpoints: GET /api/koin/policy, GET /api/koin/account, GET|POST /api/koin/rounds, GET /api/koin/ledger, and GET /api/koin/rounds/:id.
- Active Admin Koin endpoints: GET /api/admin/koin/overview, GET /api/admin/koin/policies, POST /api/admin/koin/policies/global, POST /api/admin/koin/policies/per-user, POST /api/admin/koin/pause, GET /api/admin/koin/audit, GET /api/admin/koin/batches, plus account/provision endpoints.
- Member handlers use the authenticated session user.id for account, rounds, ledger and round detail ownership filters; the client user_id is not the ownership source. Cross-account A/B tampering tests remain BELUM DIKETAHUI because no QA Member/Koin accounts exist.
- Active Worker currentUser still lacks owner_guard enforcement. PR #102 candidate adds it, but remains open/unmerged/unreviewed and is not deployed.
- resolvePolicy and insertPolicy hardcode PROBABILITY and reject mode/batchSize fields; there is no BATCH_QUOTA API path.
- No dedicated /api/koin/market endpoint exists; public /api/market is separate and is not an outcome source.
- Evidence: docs/gate0/evidence/run216-live-worker-source-20261215.md.


## Run 219 — Owner login/bootstrap route boundary regression (2026-12-15T21:55:31+07:00)

- `POST /api/owner/login` must authenticate the configured Owner control credentials but cannot create the first Owner when no guard-bound Owner exists; the PR branch now returns 409 `OWNER_BOOTSTRAP_REQUIRED`.
- First-time Owner initialization remains `POST /api/owner/bootstrap`, authenticated by the Member session and requiring a valid `BINER_BOOTSTRAP_KEY`; the Owner-cookie path is reserved for guarded recovery.
- A single existing active legacy Owner without guard may be adopted; duplicates and inactive legacy Owner remain rejected.
- This is candidate code on PR #102, not live Worker behavior. Exact-head Actions #1318 pending; production Owner/guard rows 0/0.
- Evidence: `docs/gate0/evidence/run219-owner-bootstrap-control-login-fix-20261215.md`.


### Run 219 follow-up — Owner bootstrap/login contract with configured secrets (2026-12-15T21:55:31+07:00)

- `POST /api/owner/bootstrap` now remains available to a valid Member session when both `OWNER_USERNAME` and `OWNER_PASSWORD` are configured; the endpoint still requires the bootstrap key and all existing guards.
- After Member bootstrap creates the singleton guard, `POST /api/owner/login` may authenticate with the configured control credentials and reuses the same Owner identity. It cannot create an Owner when none exists.
- Regression test configures all three synthetic secrets and exercises Member bootstrap followed by control login on isolated local D1. Exact-head Actions #1319 pending.
- Evidence: `docs/gate0/evidence/run219-owner-bootstrap-control-login-fix-20261215.md`.


### Run 219 public API health smoke (2026-12-15T21:55:31+07:00)

- Fresh `GET /api/health` returns HTTP 200, `application/json; charset=utf-8`.
- Response: `ok=true`, `service=BINER`, `database=true`, `mode=KOIN_PREVIEW`, `realExecution=false`, `legacyFeatures=DISABLED`, `koinEngine=READY`, `adminWinrate=NOT_CONFIGURED`.
- Interpretation: Koin schema is present and legacy financial features are disabled, but no active Global policy is configured and functional rounds remain unavailable. This aligns with production D1 zero policy/round rows.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


### Run 219 public API configuration contract smoke (2026-12-15T21:55:31+07:00)

- Fresh `GET /api/config` returns HTTP 200, `application/json; charset=utf-8`.
- Response reports `mode=KOIN_PREVIEW`, `rounds.enabled=false`, `adminWinrate.global=NOT_CONFIGURED`, `adminWinrate.perUser=AVAILABLE`, `koin.initialProvisioning=0`, `provisioning=ADMIN_MANUAL`, `topUp=DISABLED`, `minimumPerRound=100`, `maximumPerRound=100000`, `payout.minimumTotalMultiplier=1.85`, `payout.maximumTotalMultiplier=1.95`, `payout.adminConfigurable=false`.
- The 100–100,000 stake limits are not specified by the authoritative ZIP; total multiplier 1.85–1.95 implies 85–95% profit and conflicts with ZIP 1.89–1.95 total (89–95% profit). No rounds are enabled because Global policy is not configured.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.


## Run 219 — live market API contract (2026-12-15T22:07:31+07:00)

- `GET /api/market` returns HTTP 200 with `source=Kraken`, `isLive=true`, `stale=false`, and `tradingMode=SANDBOX`.
- Current symbols: PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT, XRPUSDT, USDT. Exact XAU/USD and EUR/USD are not present; PAXG is a proxy. No timeframe metadata is returned by this snapshot endpoint.
- Source provider order and freshness: Kraken → Binance → CoinGecko; 5-second ticker cache, 60-second stale maximum. Chart intervals do not include 30m.
- Evidence: `docs/gate0/evidence/run219-live-market-reference-20261215.md`.


### Run 224 follow-up — Market Reference API wiring

- Main `src/index.js` imports only `getLiveMarketSnapshot` from `src/market-data.js`. `GET /api/market` at line 485 returns the 24-hour ticker snapshot; it does not call the candle helper.
- `src/market-data.js` exports `getLiveTradeMarketData`, but no caller was found in the main source search. The legacy API classifier at line 437 treats `/api/market?symbol=...` as legacy, so the existing UI chart helper is not a verified Koin Member API contract.
- The Member Home/Arena screens currently render market quote/chart placeholders. Exact timeframe endpoint, candle response contract and stale/missing state wiring remain BELUM DIKETAHUI / not implemented for Member.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.


## Run 226 — Owner/CSRF and route ownership review

- PR #102 candidate source enforces Owner singleton guard in `currentUser`, Owner role on `/api/owner/*`, Member role on `/api/koin/*`, and Admin/Owner role in `handleKoinRequest` for `/api/admin/koin/*`.
- Unsafe POST/PUT/PATCH/DELETE requests compare Origin to request origin and reject non-`same-origin` Sec-Fetch-Site. Owner bootstrap routes a first-time Member session separately from Owner recovery.
- Member round/account/ledger reads bind authenticated `user.id`; notification/profile updates are also session-bound. Explicit A/B tests currently cover profile, notifications and round detail; full A/B assertions for Koin account/ledger/statistics remain missing.
- API contract ambiguity: `handleKoinRequest` permits Owner on `/api/admin/koin/*`, but the outer router selects `biner_admin_session` for all `/api/admin/*`. Owner-only cookie cannot reach those endpoints. No privilege escalation observed; expected Owner access remains BELUM DIKETAHUI.
- Evidence: [Run 226](../gate0/evidence/run226-owner-api-d1-public-20261216-0430wib.md).


### Run 226 — legacy MOU API classification

- Current main `src/index.js` lines 432–436 explicitly classifies all old MOU list/sign/admin-ack routes as disabled; `routeApi` lines 450–453 returns 410 `LEGACY_FEATURE_DISABLED` before any handler.
- Public `/mou/:uuid` also returns 410. Positive MOU bearer signing is therefore not an active API contract and is not part of the current public flow.
- Evidence: main source blob `10ba2752bc426e1678fba64361c849df13e9471e`.


### Run 226 — Koin endpoint ownership and statistics shape

- Current main `src/koin-engine.js` `memberHandler` lines 283–327 exposes policy, account, create/list rounds, round detail and ledger. Account response embeds round statistics; there is no separate `/api/koin/stats` endpoint.
- All account, rounds, round detail and ledger SQL binds authenticated `user.id`; round detail also binds both round ID and user ID. No client-supplied `user_id` is used for Member ownership.
- Current source `resolvePolicy` and `startRound` hardcode PROBABILITY; BATCH_QUOTA is absent. See Outcome/Admin audit.


### Run 226 — A/B test coverage extension

- Added synthetic A/B query-recorder regression for Member account (including embedded statistics), round list and ledger endpoints. Client-supplied foreign `user_id` is ignored; SQL owner is the authenticated session ID.
- Existing round-detail test also binds round ID + authenticated user ID. Full local-D1 seeded Koin account/ledger/round integration remains to be added after Gate 0 schema acceptance.


### Run 227 — authenticated owner scoping and route-role cross-check

- Candidate Member Koin handlers bind account summary, embedded round statistics, round list/detail and ledger reads to the authenticated `user.id`; no request-supplied `user_id` is used as the owner selector.
- Added local-D1 integration coverage in `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` for A/B account, stats, round list/detail and ledger isolation. This is test-only and exact-head CI is pending.
- Route dispatch selects `biner_admin_session` for `/api/admin/*` and `biner_owner_session` for `/api/owner/*`; the Koin handler's Owner allowance for Admin Koin routes is not reachable through the outer Admin-role check. No privilege escalation was found; whether Owner should access Admin Winrate is BELUM DIKETAHUI from the active ZIP.
- The current API source still exposes a PROBABILITY-only engine; BATCH_QUOTA is rejected by source and production triggers. Gate 0 remains NO-GO.
- Evidence: [Run 227](evidence/run227-koin-ab-d1-worker-contract-20261216-0500wib.md).


### Run 227 follow-up — deployed Owner bootstrap API behavior

- Active Worker bundle confirms `POST /api/owner/bootstrap` has the `OWNER_LOGIN_SEPARATE` guard when both Owner credential bindings exist.
- Otherwise the production handler inserts `owner_guard`, reads it, updates `users.role='owner'`, then audits in separate D1 calls; no single atomic batch is used and the response does not set `biner_owner_session`.
- Production `currentUser` does not check `owner_guard`; the guard row therefore does not currently protect later Owner session resolution.
- Candidate PR #102 replaces this with guard-bound session resolution and atomic bootstrap/session/audit handling. Exact-head CI #1328 passed the real local-D1 integration test; production deployment was skipped.
- No Owner secrets, user provisioning, session changes or production data changes were made.
- Evidence: [Run 227](evidence/run227-koin-ab-d1-worker-contract-20261216-0500wib.md).

 
## Run 231 — live API/session dispatch cross-check (2026-12-16T06:27:18+07:00)

- Current source refs: `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`; `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`.
- Member Koin endpoints: policy, account (includes round statistics), rounds create/list, round detail, ledger. Admin Koin endpoints: overview, policies, Global policy write, Per User policy write, pause, manual provisioning, account detail, audit, batches.
- Member account, round list/detail and ledger SQL bind `user.id` from the session; round detail binds `id=? AND user_id=?`. Client-supplied `user_id` is not used as Member ownership. Candidate PR #102 adds a real local-D1 A/B integration test; it is not production evidence.
- Route dispatch uses `biner_admin_session` for `/api/admin/*` and `biner_owner_session` for `/api/owner/*`. Owner access to Admin Winrate endpoints is not proven under this separate-cookie contract; active ZIP does not define whether Owner must also use the Admin panel.
- Production `currentUser` verifies session hash, expiry and active user status but does not enforce Owner guard membership. Unsafe-method Origin and Fetch Metadata checks are absent from the deployed bundle.
- `POST /api/owner/bootstrap` is routed through the Owner cookie and does not establish the first Owner from a Member session; production Owner bootstrap secret names are absent.
- No separate `GET /api/koin/stats` route; totals, wins, losses and actual winrate are embedded in `GET /api/koin/account`.
- Last-known HTTP observation from Run 219: `/api/health` and `/api/config` returned 200 with `KOIN_PREVIEW`, rounds disabled and Top Up disabled. Current revalidation in Run 231 was blocked by web/API access restrictions, so the current response remains BELUM DIKETAHUI. Evidence: [Run 231](evidence/run231-live-worker-d1-api-owner-contract-20261216-0627wib.md).


## Run 232 — Koin dispatcher and round-admission review (2026-12-16T07:38:42+07:00)

- `src/koin-engine.js` line 522: `/api/admin/koin/*` requires role admin or owner; line 526: `/api/koin/*` requires role user.
- Member round detail query is scoped by both round ID and authenticated user ID; account, round-list and ledger queries bind the authenticated `user.id`, not a client user_id.
- Round creation uses per-user idempotency, but the pause check is read before a later unconditional insert. PR #103 adds an atomic GLOBAL pause predicate to round admission; CI was pending at capture.


### Run 232 CI closeout (2026-12-16T07:39:59+07:00)

PR #103 adds a same-statement GLOBAL pause predicate to round creation and passes 348/348 exact-head tests. The change remains draft/unmerged. Current production/API behavior is unchanged; pause race remains open until the candidate is independently reviewed and safely released after Gate 0 acceptance.


## Run 232 — API symbol contract versus production schema (2026-12-16T07:41:41+07:00)

`validateRoundInput()` in current main accepts only BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. Production D1 at 0028 still enforces the legacy .vxc-only round-symbol constraint; pending migration 0030 is required for the canonical symbol contract but is not approved/applied and still has BATCH_QUOTA/payout trigger conflicts. Round-create API is therefore not production-accepted.


## Run 239 — current main Koin API source versus deployed evidence — 2026-12-16T14:25:01+07:00

- Main `src/index.js` imports `handleKoinRequest` and dispatches it after `requireUser` session resolution. Main `src/koin-engine.js` enforces Admin/Owner roles for `/api/admin/koin/*` and Member role for `/api/koin/*`.
- Main-source route families include Member policy/account/rounds/round detail/ledger reads and Admin overview/policy list/Global policy write/Per User policy write/pause/provision/account detail. These are source findings, not proof that Worker v89 runs this exact commit.
- Admin policy writes reject `distributionMode`, `mode` and `batchSize`, force GLOBAL to PROBABILITY and set PER_USER mode fields to NULL. BATCH_QUOTA cannot be configured through this API.
- Main `/api/config` advertises 100–100,000 Koin stake limits and total payout 1.85–1.95; neither stake bounds nor the 85–95 profit contract match the active ZIP.
- Cloudflare Worker v89 version metadata only identifies `source=wrangler`; no Git SHA is present. Production source-to-deployment mapping remains **BELUM DIKETAHUI**. The production D1 schema remains at migration 0028 and is not compatible with main's canonical symbol validator until migration 0030.
- See [Run 239 evidence](evidence/run239-outcome-contract-reconciliation-20261216-1425wib.md).

## Run 249 — verified Koin route ownership and Admin policy contract (2026-12-16T23:25:40+07:00)

- `src/index.js` selects the session cookie by route family, calls `requireUser`, then passes the session-derived user to `handleKoinRequest`.
- Member routes in `src/koin-engine.js`: `GET /api/koin/policy`, `GET /api/koin/account`, `POST /api/koin/rounds`, `GET /api/koin/rounds`, `GET /api/koin/rounds/{id}`, `GET /api/koin/ledger`.
- Member queries use `user.id` from the session and scope account, round, and ledger reads by user ID; round detail rejects an ID not owned by that user.
- Admin Koin route family is `/api/admin/koin/*`; handler permits Admin/Owner roles. Current policy write path rejects mode/batch fields and only creates Probability policies.
- Owner singleton validation is absent from current main `currentUser`; PR #102 contains a candidate fix but is unmerged/unreviewed.
- No Koin API request was executed against production; no production rows or PII were read.
- Evidence: [Run 249 production schema/source/market audit](docs/gate0/evidence/run249-production-schema-deployed-source-and-market-audit-20261216-2325wib.md).



## Run 255 — Current-main Member API owner scoping (2026-12-17T04:36:36+07:00)

- Current-main `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`: session cookie is hashed and resolved through `sessions.user_id → users.id` at lines 82–95; `requireUser` rejects missing/expired sessions at 96–100; Koin router passes this resolved server-side user at 593–596.
- Current-main `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`: Member account/statistics, round creation/list/detail, policy and ledger paths use `user.id`; round detail requires both resource ID and `user_id`; ledger filters `user_id`. Admin Koin paths require `admin` or `owner`; Member Koin paths require role `user`.
- `src/index.js` profile/password/notification handlers at lines 599–646 use the session-derived `user.id` for reads and mutations. No Member Koin body/query override of user_id was found. Admin target IDs remain intentionally privileged inputs and require a separate target-scope audit.
- Existing `tests/koin-engine.test.mjs:213–223` proves a foreign round ID requested as Member B returns 404 and binds the query to Member B. Equivalent explicit cross-account runtime tests for every resource family were not all found; overall A/B acceptance remains PARTIAL.
- Current-main Owner authorization remains NO-GO: `currentUser` does not bind Owner sessions to `owner_guard`; bootstrap lines 651–662 perform guard insert, role promotion and audit as separate writes. Candidate PR #102 contains remediation but is unmerged and unreviewed.
- Evidence: [Run 255](evidence/run255-current-main-api-owner-scoping-resource-id-audit-20261217-0436wib.md).


## Run 256 — Admin Winrate API and policy scope (2026-12-17T04:39:25+07:00)

- `GET /api/koin/policy` resolves current session user's effective policy. Global is required; enabled/unexpired Per User overrides it; disabled/expired Per User falls back to Global. A singleton Global pause is checked before either scope.
- `POST /api/admin/koin/policies/global` and `/per-user` call the same versioned policy writer. It requires a reason, validates effective/expiry, rejects client payout/distribution/batch fields, verifies Per User target is an active verified Member, and batches policy insert plus audit insert.
- `POST /api/admin/koin/pause` updates Global pause and audit atomically. Current source Admin Koin handler accepts Admin or Owner session roles.
- `GET /api/admin/koin/batches` is read-only; no active BATCH_QUOTA create/allocate/settle API path exists. Current resolver and policy writer hardcode PROBABILITY.
- Evidence: [Run 256](evidence/run256-admin-winrate-scope-pause-snapshot-audit-20261217-0439wib.md).


## Run 259 — Market API and Koin feed status (2026-12-17T04:45:24+07:00)

- Public `GET /api/market` calls `getLiveMarketSnapshot()` and returns legacy ticker assets only. Provider order Kraken → Binance → CoinGecko; 5s cache, 60s max stale, 5s provider timeout. On total failure it returns HTTP 200 with `marketAvailable=false`, `isLive=false`, empty markets and null updatedAt.
- `GET /api/market?symbol=...` and `?rates=...` are intercepted by `isLegacyFinancialApiRoute` and return 410. Legacy chart UI still calls the symbol query path; `getLiveTradeMarketData()` is not connected to the current route.
- Koin Member Home/Arena have no market fetch; they render placeholders for BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. No authenticated Koin Market Reference endpoint exists.
- Evidence: [Run 259](evidence/run259-market-reference-provider-freshness-audit-20261217-044524wib.md).


## Run 261 — Admin Winrate UI/API mapping (2026-12-17T04:49:12+07:00)

- Admin UI reads `/api/admin/users`, `/api/admin/audit`, `/api/admin/koin/overview`, `/api/admin/koin/policies`.
- Global and Per User slider forms call the respective Koin policy write endpoints; Per User selector is built from active verified Members. The UI sends hardcoded hidden reason strings, not an Admin-entered reason.
- Backend pause endpoint exists but the Admin UI has no pause control. No UI path selects BATCH_QUOTA, schedules effective_at, expires/disables a Per User override, or displays full Koin policy audit actor/effective-time details.
- Evidence: [Run 261](evidence/run261-admin-winrate-ui-and-test-acceptance-audit-20261217-044912wib.md).


## Run 262 — complete Worker API, role and consumer inventory (2026-12-17T05:28:23+07:00 (Asia/Jakarta))

- Full source dispatch was mapped from current main: public/auth, Member profile/notifications/Koin, Admin, Owner, and all legacy-disabled routes. Source blobs and line ranges are recorded in [Run 262 evidence](evidence/run262-api-role-external-consumer-inventory-20261217-052823wib.md).
- Member Koin identity is server-session-derived; round detail is constrained by both round ID and session user ID. Cross-account round-ID tampering returns 404. Full A/B coverage for every resource family remains PARTIAL.
- Critical current-main gaps: first Owner bootstrap is behind an Owner-only cookie route; owner_guard is not checked in currentUser; unsafe cookie-authenticated mutations lack exact-Origin/Fetch-Metadata CSRF checks; Koin Admin role acceptance and outer cookie selection are inconsistent.
- CORS: no Access-Control-Allow headers or OPTIONS handler. Frontend is same-origin. Rate limiting is auth-only (15-minute window, eight failures per key); no general/Koin limiter, Retry-After or automatic retry was found.
- Idempotency exists for round create, policy writes, pause and provisioning. GET account/round/detail/ledger and Admin overview call settlement before responding; those GETs can write settlement/ledger state.
- External consumers identified in source: same-origin UI, Google OIDC, legacy public market providers and one-minute cron settlement. Dipay/payment and old trading/MOU routes are disabled with 410.
- 24-hour Cloudflare telemetry dry-run (2026-12-15T22:28:17Z to 2026-12-16T22:28:17Z) found no Koin API route traffic. This does not prove absence of an unobserved external client.
- PR #102 Owner/CSRF candidate and PR #103 atomic pause candidate remain unmerged and undeployed. Exact-head CI #1460 and #1348 respectively report SUCCESS; independent Owner security review remains absent.
- API inventory remains PARTIAL / NO-GO. See [Run 262](evidence/run262-api-role-external-consumer-inventory-20261217-052823wib.md).


## Run 263 — round creation contract versus production D1 (2026-12-17T06:38:31+07:00)

- Main `src/koin-engine.js:200-215` validates the four canonical symbols and returns `symbol` unchanged; `startRound` binds `input.symbol` unchanged at line 268. Production D1 migration 0028 rejects those canonical symbols because its CHECK permits only legacy .vxc symbols. Migration 0030 on main fixes the schema but is not applied in production. Worker v89 source-to-commit mapping is BELUM DIKETAHUI, so deployed handler behavior is not assumed.
- Main engine hardcodes `distribution_mode='PROBABILITY'`; production 0028 triggers reject BATCH_QUOTA policy/round records. This endpoint cannot deliver the active spec's BATCH_QUOTA contract.
- Main payout constants allow 85–95%; active spec requires 89–95%. Production settlement trigger also accepts 85–88%. These are critical API/data contract mismatches.
- Production currently has no Koin accounts, policies, rounds or ledger events; no successful live round behavior can be inferred from empty tables.

## Run 266 — Koin API, ownership and legacy route recheck (2026-12-17T09:27:59+07:00)

Verified current main API routes in src/koin-engine.js:

- Member GET: /api/koin/policy, /api/koin/account, /api/koin/rounds, /api/koin/rounds/:id, /api/koin/ledger.
- Member POST: /api/koin/rounds only.
- Admin GET: /api/admin/koin/overview, /api/admin/koin/policies, /api/admin/koin/accounts/:id, /api/admin/koin/audit, /api/admin/koin/batches.
- Admin POST: /api/admin/koin/policies/global, /api/admin/koin/policies/per-user, /api/admin/koin/pause, /api/admin/koin/accounts/:id/provision.

Ownership evidence:
- Member handlers receive the server-resolved user from the session path; account, rounds, round detail, and ledger queries bind user.id. Round detail uses both round ID and owner user ID. Client-supplied free user_id is not used as the Member owner.
- Admin per-user policy target is validated against an active, verified Member account. Admin routes are role-gated by the Koin dispatcher.
- Round POST requires Idempotency-Key; the unique user/key lookup returns the existing round only when the request payload matches. Provisioning and policy changes also use idempotency keys. Round settlement uses a conditional RUNNING→SETTLED transition.
- Legacy deposit, withdrawal, exchange, invoice, checkout, payment and trading API prefixes are routed to HTTP 410 by the legacy financial route gate. This is source-level evidence; external consumers of legacy paths remain **BELUM DIKETAHUI**.
- The Owner bootstrap exception is not resolved on main: routeApi selects the Owner session cookie for all /api/owner/*, including /api/owner/bootstrap, while the first Owner bootstrap handler expects a Member session. The write sequence is not atomic on main. See [Owner route/session selection](https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/index.js#L593-L664).

Batch API limitation:
- GET /api/admin/koin/batches exists, but no batch create/allocate endpoint exists.
- Policy POST explicitly rejects distributionMode, mode, and batchSize; it always writes PROBABILITY. This conflicts with active ZIP BATCH_QUOTA requirements.

External API consumers, exhaustive error-code/retry behavior across every legacy endpoint, and A/B resource-tampering tests against production remain **BELUM DIKETAHUI**.

## Run 267 — current-main API contract refresh (2026-12-17T10:31:26+07:00)

- Member Koin API: GET /api/koin/policy; GET /api/koin/account; GET /api/koin/rounds; POST /api/koin/rounds with symbol/direction/durationSeconds/stake and Idempotency-Key; GET /api/koin/rounds/:roundId; GET /api/koin/ledger?limit.
- Member role and owner are derived from the session user; account, round, and ledger queries bind to user.id. Round detail includes the session owner predicate. Notifications/profile use the existing session-bound APIs.
- Admin Koin API: GET overview/policies/audit/batches; POST global/per-user policies, pause, and account provisioning. No batch-create/allocate endpoint exists. Admin UI does not call the Koin audit, pause, or batch endpoints.
- The scheduled handler calls settleDueRounds() every minute. Round idempotency and conditional settlement exist.
- Legacy financial API paths are disabled through isLegacyFinancialApiRoute() and return 410. Main source has no explicit CORS preflight/Access-Control-Allow-Origin handler or same-origin mutation guard; PR #102 proposes Origin/Sec-Fetch-Site checks but is not deployed.
- Koin-specific rate-limit budget and external consumers beyond same-origin UI/scheduled Worker remain BELUM DIKETAHUI. Current-main Koin engine differs from Worker v89 source.


## Run 268 — Owner bootstrap candidate review (2026-12-17T11:30:57+07:00 (Asia/Jakarta))

- Current production Worker v89 still lacks the candidate Owner bootstrap/guard implementation and required Owner secret bindings.
- PR #102 candidate at `7390f5c539a491c852227a475b2b623372671511` routes first bootstrap through the Member session and uses a guarded Owner session only for recovery; Owner identity is server-resolved, not supplied as a client `user_id`.
- Candidate adds atomic D1 batch handling for guard claim, role promotion, session issuance and audit, plus CSRF Origin/Fetch-Metadata checks and dual-scope auth rate-limit admission.
- Exact-head CI #1484 passes 381 tests with 3 TODO; deployment skipped. Review submissions and threads remain 0. This static review is not an independent human review.
- Production Owner identity/custody, Owner secrets, and external consumer inventory remain BELUM DIKETAHUI. Evidence: [Run 268](evidence/run268-owner-bootstrap-pr102-review-and-live-d1-20261217-1130wib.md).


## Run 275 — live Worker API inventory and Owner route enforcement recheck (2026-12-17T18:31:23+07:00)

- Live Worker source map confirms Member Koin routes: GET policy/account/rounds/round detail/ledger; POST rounds. Admin Koin routes: GET overview/policies/audit/batches/account detail; POST global/per-user policy, pause and provisioning. No batch-create/allocation endpoint exists.
- Member Koin handlers bind account, round list/detail and ledger reads to session-derived `user.id`; round detail uses `WHERE id=? AND user_id=?`. Round creation uses `user.id` for idempotency lookup and insert.
- Live `src/ui.js` contains zero Member `api('/api/koin...')` calls and zero `POST /api/koin/rounds` callers. It calls five Admin Koin endpoints only (overview, policies, global, per-user, provisioning).
- `/api/admin/koin/*` route dispatch selects `biner_admin_session`; Koin handler also allows Owner role, but Owner login issues `biner_owner_session`. Owner access to Admin Koin APIs is inconsistent/unverified.
- Legacy route guard returns 410 for old wallet/payment/trading paths and for `GET /api/market?symbol=...`/`?rates=...`; the in-repo chart caller uses the symbol query form.
- External API consumers beyond same-origin UI and scheduled Worker remain BELUM DIKETAHUI. Full evidence: [Run 275](evidence/run275-api-inventory-owner-route-enforcement-20261217-1831wib.md).

## Run 276 — Member Koin API and Owner session scope revalidation

**Correction to Run 275:** the Member Koin API gap is not present in the current main source or active Worker v89. The deployed Worker source contains `/api/koin/policy`, `/api/koin/rounds`, and `handleKoinRequest`. Current `src/ui.js` calls `loadMemberKoinData()` (lines 4898+) for `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds?status=all`, and `/api/koin/ledger?limit=100`; `submitMemberKoinRound()` (line 4952+) sends one `POST /api/koin/rounds` on the confirm action. The isolated Wrangler/D1 regression probe confirms the Member read endpoint returns HTTP 200.

**Confirmed Owner Koin route defect:** Owner login issues `biner_owner_session`; `routeApi` maps all `/api/admin/*` routes, including `/api/admin/koin/*`, to `biner_admin_session`. Yet `handleKoinRequest` explicitly permits `user.role === 'owner'`. The Owner cookie is therefore not resolved for the Koin Admin route and receives HTTP 401 before the role check. Source evidence: current main `src/index.js` route session mapping around lines 745–751; `src/koin-engine.js` Admin Koin dispatch; integration test `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` added at line 354.

- Regression PR: https://github.com/aryaandrayugabali01-hue/bin/pull/106
- First isolated CI probe `50054276129`: failed as expected, 357 passed / 1 failed; failure was exactly `guard-bound Owner session must reach Admin Koin control API` at integration test line 354. Member Koin read assertion passed.
- Candidate fix: feature branch `fix/gate0-owner-koin-session-scope`; `requireKoinAdminUser` tries Admin session first, then only a guard-valid Owner session for Koin Admin routes. Member session remains rejected. Latest commit at report time: `f58488b1a4a72fd44190e2e11cef0e393114cf99`; rerun `50054849405` pending.
- Production Worker v89 has the same Admin-cookie-only mapping. No production change made.

### Run 276 post-fix status

PR #106 candidate now passes exact-head CI run 50054849405 (358/358, no skipped/TODO; local D1 migrations and npm run check PASS). Member Koin API presence verified; Owner Koin session fallback is fixed in the feature branch only. Production Worker v89 has not received the fix.

## Run 278 — Owner session routing revalidation

- Current main `src/index.js` still selects `biner_admin_session` for every `/api/admin/*` path. Owner control login issues `biner_owner_session`; therefore Owner cannot reach Admin Koin routes through main's dispatcher.
- PR #106 adds `requireKoinAdminUser`: Admin session first, then guard-valid Owner session only for `/api/admin/koin/*`. Regression asserts Owner Koin overview 200, Member Koin account 200, and Member Admin Koin access 401.
- PR #106 remains OPEN/unmerged and has zero formal review submissions / zero inline review threads. Exact-head CI passes, but this is not production evidence.
- Active Worker v89 still has the pre-fix dispatcher. [Run 278 evidence](evidence/run278-owner-bootstrap-policy-conformance-20261217-2123wib.md)

## Run 279 — Admin Koin Owner session candidate (2026-12-17T22:25:51+07:00)

- Main route dispatcher still resolves `/api/admin/*` through `biner_admin_session`; this causes a guard-valid Owner cookie to miss the Koin Admin handler.
- PR #106 current head `f58488b1a4a72fd44190e2e11cef0e393114cf99` adds an Owner-session fallback only for `/api/admin/koin/*`. The downstream Koin handler enforces `admin|owner`; Member Koin routes require `user`.
- Exact-head integration assertions: Member Koin account 200; Owner Koin Admin overview 200; Member Koin Admin overview 401.
- PR remains OPEN/unmerged; production v89 remains unchanged. Fresh security review requested against current head (comment 7810838106), pending.
- Evidence: [Run 279](evidence/run279-owner-koin-auth-policy-contract-20261217-2225wib.md).

## Run 279 addendum — deployed Owner/Koin dispatcher (2026-12-17T22:28:56+07:00)

- Direct Worker v89 bundle inspection confirms `/api/admin/*` uses `biner_admin_session`; `/api/owner/*` uses `biner_owner_session`; no Koin-specific Owner fallback exists.
- Koin handler accepts roles `admin|owner`, but the dispatcher prevents a valid Owner cookie from reaching it. PR #106 adds the missing fallback on its unmerged head only.
- First Owner bootstrap is also dispatched through `biner_owner_session` before its handler, so a Member cannot use the first-bootstrap route on deployed v89.
- Active Worker bundle lacks Origin/Fetch-Metadata mutation guard; current main contains it, but it is not deployed.
- Evidence: [Run 279](evidence/run279-owner-koin-auth-policy-contract-20261217-2225wib.md).

## Run 279 — Koin and Member account scoping (2026-12-17T22:39:23+07:00)

- `handleKoinRequest()` role-gates Admin Koin (`admin|owner`) and Member Koin (`user`). Member account summary, round list/detail, statistics and ledger use the session-derived `user.id`; round detail filters by both round ID and owner ID.
- Profile and notification routes in `src/index.js` use session `user.id`; notification mark-one requires `id=? AND user_id=?`.
- Admin PER_USER policy/provisioning target IDs are accepted only in Admin handlers.
- Tests: round detail A/B tamper rejection and notification cross-user 404 pass; role-specific cookie isolation tests pass. A/B tests for account/balance, round list, ledger, stats and profile remain unverified.
- Production v89 has these ownership predicates but still lacks the Owner-session fallback and current-main Owner/Origin guard fixes.


## Run 280 — live deployed Owner and Koin Admin API auth

Cloudflare source-map inspection of active Worker v89 confirms /api/owner/* selects biner_owner_session, including /api/owner/bootstrap; the bootstrap handler then requires BINER_BOOTSTRAP_KEY. This makes first-time bootstrap unreachable without an existing Owner session. The deployed /api/admin/koin/* path has no Owner-session fallback and requires the Admin session. Worker binding metadata lacks OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY. Current main contains the Member-session bootstrap exception and Origin/Fetch-Metadata guard, but those changes are not deployed. PR #106 adds requireKoinAdminUser for /api/admin/koin/* (Admin first, then Owner role only) and tests Owner allowed / Member denied; exact-head CI #1547 passed, but the PR remains open and has no formal security review. Evidence: evidence/run280-live-worker-source-d1-policy-isolation-20261217-2325wib.md.

## Run 282 — current-main Koin API and security recheck (2026-12-18)

Source: src/koin-engine.js lines 200–281, 283–333, 334–515, 517–541; src/index.js lines 82–114, 589–598, 613–633, 751–771.

Member API surface:
- GET /api/koin/policy — resolves effective Global/Per User policy and pause status.
- GET /api/koin/account — settles due rounds then returns account summary and round statistics.
- POST /api/koin/rounds — validates symbol/direction/duration/stake and Idempotency-Key, resolves policy, checks pause/provisioning/available Koin, stores policy snapshot and server-planned MENANG/KALAH, creates RUNNING round.
- GET /api/koin/rounds?status=all|active|finished — owner-scoped list.
- GET /api/koin/rounds/:uuid — owner-scoped detail; query filters by both round ID and user.id.
- GET /api/koin/ledger?limit=1..100 — owner-scoped ledger.

Admin API surface: GET /api/admin/koin/overview, GET /api/admin/koin/policies, POST /api/admin/koin/policies/global, POST /api/admin/koin/policies/per-user, POST /api/admin/koin/pause, POST /api/admin/koin/accounts/:uuid/provision, GET /api/admin/koin/accounts/:uuid, GET /api/admin/koin/audit and GET /api/admin/koin/batches. The batch endpoint is read-only; no BATCH_QUOTA allocation/settlement endpoint exists in the inspected handler.

Ownership: handleKoinRequest(request,env,user) receives the server-derived user from requireUser/currentUser; Member endpoints require role user, Admin Koin requires admin|owner. Member SQL consistently binds user.id; round detail includes id=? AND user_id=?. Client-supplied user_id is not used for round ownership. PR #108 A/B profile tests verify PATCH /api/profile uses session user ID even if a foreign user_id is supplied.

Validation/idempotency: allowed symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD; directions NAIK/TURUN; durations 15/30/45/60/300 seconds; current source stake bounds 100–100,000 Koin. Errors include INVALID_SYMBOL, INVALID_DIRECTION, INVALID_DURATION, KOIN_STAKE_OUT_OF_RANGE, KOIN_POLICY_PAUSED, KOIN_POLICY_NOT_CONFIGURED, KOIN_ACCOUNT_NOT_PROVISIONED, INSUFFICIENT_KOIN, ROUND_CREATE_FAILED, INVALID_ROUND_FILTER, ROUND_NOT_FOUND, INVALID_LIMIT and IDEMPOTENCY_REPLAY/REUSED. Duplicate same-payload request returns existing round; changed payload with same key returns 409.

Policy mismatch: Admin insertPolicy explicitly rejects distributionMode, mode and batchSize as unsupported fields; startRound snapshots distribution_mode='PROBABILITY' only. The active package requires PROBABILITY and BATCH_QUOTA, isolated Global/Per User batches and randomized server-side batch ordering. This is a critical implementation gap.

Security: currentUser resolves cookie session via sessions JOIN users; Admin/Owner role checks exist. Mutating methods reject mismatched Origin or Sec-Fetch-Site: cross-site with 403. Response headers include nosniff, referrer policy, frame deny and permissions policy; no permissive CORS allow-origin header is set. Auth attempts are rate-limited, but no Koin-specific per-user rate limiter was found in the inspected handler; mark BELUM DIKETAHUI / not implemented in Koin route until full route-wide proof. Legacy financial APIs return 410.

Live GET /api/health returned HTTP 200 and reports mode KOIN_PREVIEW, koinEngine NOT_CONFIGURED and adminWinrate NOT_CONFIGURED. GET /api/system/info reports initial provisioning 0, Top Up DISABLED, current bounds 100–100,000, durations [15,30,45,60,300], payout 1.85–1.95. These are current-main/runtime observations; the package does not authorize all those values. No production write was performed.

## Run 282 — live public API probe (2026-12-18)

- GET /api/health: HTTP 200; body reports mode KOIN_PREVIEW, koinEngine NOT_CONFIGURED, adminWinrate NOT_CONFIGURED.
- GET /api/market: response body ok=false, error MARKET_DATA_UNAVAILABLE. Browser Rendering did not expose the upstream status code; source returns 503 after no fresh/stale provider data.
- GET /api/system/info without an authenticated session: HTTP 401. Detailed live runtime values from this endpoint are therefore BELUM DIKETAHUI in this capture; current-main source values are not treated as production proof.


## Run 283 — Member A/B ownership regression coverage (2026-12-18)
- PR #108 merged as main commit `69e2904ed47f6e099a99347b8107933b841f1de2`.
- New tests prove that a foreign `user_id` query cannot redirect Member Koin account/statistics, round-list, or ledger reads, and that foreign `user_id` in profile PATCH cannot redirect the user update or audit actor away from the session account.
- Exact-head CI #1646: 366/366 PASS; deploy skipped. These are isolated test/source checks, not proof that the active production Worker v89 includes all current-main code.


## Run 287 — market endpoint ownership trace — 2026-12-18T06:41:33+07:00

- Current main `src/index.js:129-130,635-642` exposes public `GET /api/market` through `getLiveMarketSnapshot()`, returning `tradingMode: SANDBOX` and a fallback `marketAvailable:false` response on provider failure.
- Current Member Home/Arena code (`src/ui.js:5034-5090`) does not call this endpoint; it renders static market placeholders. The endpoint therefore does not satisfy the Member Market Reference feed contract.
- The market endpoint remains separate from Koin outcome calculation; Koin outcomes are resolved from server-side policy snapshots.


## Run 289 — current main Koin/API ownership recheck — 2026-12-18
- Member Koin endpoints in `src/koin-engine.js`: GET `/api/koin/policy`; GET `/api/koin/account`; POST/GET `/api/koin/rounds`; GET `/api/koin/rounds/:id`; GET `/api/koin/ledger`. Admin endpoints include GET `/api/admin/koin/overview`, GET `/api/admin/koin/policies`, POST `/api/admin/koin/policies/global`, POST `/api/admin/koin/policies/per-user`, and POST `/api/admin/koin/pause`.
- Route dispatcher chooses `biner_session`, `biner_admin_session`, or `biner_owner_session` and calls `requireUser`; Admin/Owner API prefixes are then role-checked. Member handlers receive the authenticated server-side `user` object and use `user.id` in balance, round, ledger and notification queries. Round detail is queried by both `id=?` and `user_id=?`, so cross-account resource-ID tampering returns 404. Client-supplied user_id is not the owner source for member reads.
- POST round uses Idempotency-Key; same key/same payload returns the persisted round, while key reuse with different payload returns 409. Per-user Admin policy target is validated against an ACTIVE, verified Member account.
- Owner login uses `OWNER_USERNAME` + `OWNER_PASSWORD`; if absent, `/api/owner/bootstrap` requires an authenticated Member session plus a valid 256-bit hexadecimal `BINER_BOOTSTRAP_KEY`. If Owner username/password are configured, bootstrap endpoint returns `OWNER_LOGIN_SEPARATE`. The main secret-preflight script currently requires all three names, while runtime has mutually exclusive direct-login and bootstrap branches; this contract ambiguity remains open.
- Core routes/source ownership is evidenced; external consumers and complete rate-limit/retry coverage across every endpoint remain partially unverified.


## Run 294 — authenticated API and account-isolation source map — 2026-12-18T13:47:02+07:00

### Session and role enforcement
- `src/index.js` `currentUser()` (lines 94–111) reads the selected HttpOnly session cookie, SHA-256 hashes the token, joins `sessions.user_id` to `users.id`, requires unexpired session and ACTIVE user, and for Owner requires an exact `owner_guard` binding plus exactly one Owner row.
- `requireUser()` enforces an authenticated session. `requireKoinAdminUser()` checks Admin session then Owner session; `handleKoinRequest()` enforces `admin|owner` for `/api/admin/koin/*` and `user` for `/api/koin/*`.
- Member Koin handlers use `user.id` from the server-resolved session for every account, round, ledger and policy query. Client `user_id` query/body values do not select Member ownership. Per-user Admin policy target IDs are a separate Admin-only operation and are validated against an ACTIVE, verified Member.
- POST/PUT/PATCH/DELETE requests reject mismatched Origin and `Sec-Fetch-Site: cross-site`; responses set nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy and no-store.

### Koin API routes and data ownership
- Member session: `GET /api/koin/policy`; `GET /api/koin/account` (available/reserved + aggregate round statistics); `POST /api/koin/rounds`; `GET /api/koin/rounds?status=all|active|finished`; `GET /api/koin/rounds/:id`; `GET /api/koin/ledger?limit=1..100`.
- There is no dedicated `/api/koin/stats` or separate `/api/koin/history` endpoint in the inspected handler; statistics are returned by `/api/koin/account`, and history is the rounds list.
- Admin/Owner session: `GET /api/admin/koin/overview`; `GET /api/admin/koin/policies`; `POST /api/admin/koin/policies/global`; `POST /api/admin/koin/policies/per-user`; `POST /api/admin/koin/pause`; `POST /api/admin/koin/accounts/:id/provision`; `GET /api/admin/koin/accounts/:id`; `GET /api/admin/koin/audit`; `GET /api/admin/koin/batches`.
- Profile: `GET /api/auth/me`; `PATCH /api/profile`; `POST /api/profile/password`. Password change invalidates the user's sessions then issues a new member session.
- Notifications: `GET /api/notifications?unread=&limit=1..100`; `POST /api/notifications` with `notificationId` or `markAllRead`. SQL filters by session `user.id`; MOU notifications are excluded.
- Auth/control: member register/login/logout; Google start/callback; Admin login/logout; Owner login/logout; Owner bootstrap. Legacy wallet/deposit/withdrawal/exchange/trading APIs return 410 `LEGACY_FEATURE_DISABLED`.

### Idempotency, retries, side effects and test coverage
- Round create uses `Idempotency-Key` and unique `(user_id,idempotency_key)`; retries return the existing round only for the same authenticated user. Admin policy/provision/pause operations also use request idempotency and audit rows.
- Koin-specific rate-limit middleware was not found in the inspected handlers; registration and login have dual IP/identifier rate limits. Koin retry behavior is idempotency/replay based.
- GET `/api/koin/account`, rounds list/detail, ledger and Admin overview call `settleDueRounds` before reading. These GET routes can therefore cause due-round settlement writes; this is source-observed behavior and requires explicit acceptance/recovery testing.
- Existing tests: `gate0-koin-account-isolation.test.mjs` covers A/B session ownership for account/statistics, round list and ledger and ignores foreign `user_id` query tampering; `koin-engine.test.mjs` covers round-detail owner filter, duplicate round idempotency, concurrent settlement and recovery; `notifications-runtime.test.mjs` verifies foreign notification IDs return 404 and other-user rows remain unchanged; `role-isolation.test.mjs` rejects cross-portal role cookies; `owner-bootstrap-wrangler-d1.integration.test.mjs` uses isolated local Wrangler D1 only.
- No dedicated profile A/B ownership test was found. No external API consumers were established from the inspected source; deployment/client inventory remains BELUM DIKETAHUI.
- Production has zero Koin accounts/rounds/ledger and zero Owner rows, so runtime A/B testing against provisioned production QA accounts was not performed. Synthetic source-level tests are not production account evidence.

**Gate 0 API/auth status: PARTIAL.** Session-derived ownership is source-verified and synthetic tests cover the main Koin paths, but profile A/B coverage, external consumers, Koin-specific rate limits, GET-triggered settlement acceptance and real QA account evidence remain open.


## Run 299 follow-up — Market Reference route behavior (2026-12-18T17:30:25+07:00)

- Current main `src/index.js` blob `703d651298f3c33f82819ee94c4afff0263de876`, lines 635–640: GET `/api/market` calls `marketData()` with no symbol argument; the symbol query accepted by the public-path guard is not passed to a symbol-specific loader. The route returns a generic snapshot or a no-data fallback.
- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD chart symbols and omits 30m; the required XAU/USD and EUR/USD references are not implemented in this module.
- Deployed Worker v89 source-to-main mapping and exact live endpoint contract remain BELUM DIKETAHUI. Market Reference Gate 0 item remains NO-GO.
- Evidence: `evidence/run299-market-reference-source-recheck-20261218.md`.


## Run 299 follow-up — verified Koin API/session route map (2026-12-18T17:30:25+07:00)

- `src/index.js` lines 751–762: Member API session uses `biner_session` via `requireUser`; Admin Koin API uses `requireKoinAdminUser`. Admin helper accepts Admin or Owner session and checks roles; `handleKoinRequest` gates `/api/koin/*` to role user and `/api/admin/koin/*` to admin/owner.
- Member endpoints in `src/koin-engine.js`: GET `/api/koin/policy` (284), GET `/api/koin/account` (293), POST/GET `/api/koin/rounds` (306–314), GET `/api/koin/rounds/:uuid` (316–321), GET `/api/koin/ledger` (323–330).
- Admin endpoints: GET overview (401), GET policies (421), POST global policy (431), POST per-user policy (432), POST global pause (433), POST account provisioning (453–492), GET account (493), GET audit (504), GET batches (510). No Admin batch create/update endpoint exists; BATCH_QUOTA is not operational.
- Owner scoping: create round uses server session `user.id` (260–281); round detail query uses `id=? AND user_id=?`; account, round list and ledger use `user.id` in SQL. A/B synthetic tests cover account/statistics, round list and ledger query tampering. Profile/notification isolation remains covered only by broader auth tests, not this Koin A/B test.
- Profile APIs are existing `/api/profile` PATCH and `/api/profile/password` POST; notification inbox uses `/api/notifications` GET/POST. Help and stats are client-rendered from static FAQ and loaded rounds respectively.
- Evidence: `evidence/run299-member-ui-api-route-map-20261218.md`.


## Run 300 — idempotency and settlement side effects (2026-12-18T17:58:31+07:00)

- POST /api/koin/rounds requires Idempotency-Key (16–128 chars); same user/key/payload returns the existing round, changed payload returns 409 IDEMPOTENCY_KEY_REUSED. User ownership is session-derived; lookups include user.id.
- GET /api/koin/account, /api/koin/rounds, /api/koin/rounds/:id and /api/koin/ledger call settleDueRounds before returning data. The Worker scheduled handler also calls settleDueRounds every minute. This is a server-side due-round settlement side effect on GET/cron and must be reconciled with the active ZIP's technical pending/reconciliation rule.
- Settlement is conditional on RUNNING and ends_at<=now; D1 triggers apply reserve/settlement and immutable ledger entries. There is no persisted technical-state endpoint/status for PENDING/PROCESSING/ERROR/TIMEOUT/RECONCILIATION.
- Evidence: evidence/run300-round-recovery-settlement-audit-20261218.md.


## Run 300 — authenticated actor and resource-owner enforcement (2026-12-18T17:58:31+07:00)

- currentUser() resolves user from biner_session/biner_admin_session/biner_owner_session via sessions JOIN users; no Koin caller identity is accepted from request body/query user_id. /api/koin routes require role=user; /api/admin/koin routes require admin or owner. Actor fields use session user.id/user.role.
- Member account, stats, rounds, round detail, ledger, notifications and profile handlers bind user.id; round detail and notification ID reads include user_id in the predicate. A/B tests cover Koin account/round-list/ledger, round detail and notifications; profile/password A/B test coverage is not found and remains PARTIAL.
- Evidence: evidence/run300-owner-session-isolation-20261218.md.


## Run 300 — Market Reference API contract gap (2026-12-18T17:58:31+07:00)

- GET /api/market returns a generic cached ticker snapshot via marketData() and does not consume symbol or interval query parameters. Authenticated Member refresh skips this endpoint. getLiveTradeMarketData() is not wired to a route; legacy UI chart calls /api/market?symbol=...&interval=... but expects candle/order-book data that the route does not return.
- No tested API contract for BTC/USDT, ETH/USDT, XAU/USD, EUR/USD plus 1m/5m/15m/30m/1H exists for Member Arena. Evidence: evidence/run300-market-reference-freshness-integration-20261218.md.


## Run 301 — external consumers and production route compatibility (2026-12-18T18:42:47.187+07:00)

- Active Worker v89 source is proven to match commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` (9/9 source-map module hashes). Current main `3999a6df6d46c9ea416d26fcd1eb48c75354ba73` is 30 commits ahead, 0 behind.
- The first-party browser client is the current `src/ui.js` `api(path)` wrapper: same-origin relative paths, `credentials: include`, JSON, optional `Idempotency-Key`. Current main's Member refresh calls `/api/notifications`, `/api/auth/me`, and Koin policy/account/rounds/ledger endpoints; POST round creation uses an idempotency key.
- The deployed v89 UI source has no Member Koin API calls. Current main adds six Koin API path literals. Production telemetry observed no `/api/koin/*` requests in the 24-hour window.
- Current main routes `/api/admin/koin/*` through `requireKoinAdminUser` (Admin session then Owner session); v89 uses the generic `biner_admin_session` selection for `/api/admin/*`. Owner-session access to Admin Koin APIs is therefore not compatible on v89.
- v89 and main both contain Member Koin endpoints in `src/koin-engine.js`; the engine supports GET policy/account/rounds/detail/ledger and POST rounds. Admin supports GET overview/policies/account/audit/batches and POST global/per-user policy, pause, and provisioning. There is no POST batch-policy endpoint; BATCH_QUOTA remains unsupported.
- The v89 symbol allowlist is legacy `XAUUSD.vxc/BTCUSD.vxc/CADJPY.vxc/EURUSD.vxc/EURCAD.vxc/XAGUSD.vxc`; current main changes it to `BTC/USDT/ETH/USDT/XAU/USD/EUR/USD`. Market-data helper integration remains incomplete and GET `/api/market` still returns a generic snapshot.
- Cloudflare diagram shows no incoming Service Binding. Last-24h Worker logs contain no `Origin` or `cf-worker` header values. Seven-day OTel spans to `biner.my.id` show no other Worker script name. Targeted literal-domain scans in seven other owner repositories found no `biner.my.id` reference in sampled integration entrypoints.
- External consumers remain **BELUM DIKETAHUI** for uninstrumented/headerless clients; no external consumer contract was found. See `docs/gate0/evidence/run301-api-external-consumer-compatibility-20261218.md` for telemetry counts, provider calls, source hashes, and route evidence.
- API route compatibility is **NO-GO** until the production Worker is aligned with the accepted current-main contract and external consumer ownership/compatibility is evidenced. No production API, Worker, D1, or user data was changed.


## Run 302 — deployed v89 versus current-main route compatibility (2026-12-18T19:25:30+07:00)

- Re-read the active Worker v89 source map and current-main `src/index.js`, `src/koin-engine.js`, and `src/ui.js`. The Koin engine route contract is largely unchanged; its one line-level source difference from the deployed commit is the symbol allowlist (legacy `.vxc` symbols in v89 versus canonical BTC/USDT, ETH/USDT, XAU/USD, EUR/USD in main).
- Current-main Member routes: GET policy/account, POST and GET rounds, GET round detail, GET ledger. Admin routes: GET overview/policies/account/audit/batches; POST global/per-user policy, global pause, and account provisioning. No POST batch endpoint exists.
- Response shapes: policy `{ok,configured,paused,policy}`; account `{ok,account,rounds}`; round create `201 {ok,round,account}`; rounds list `{ok,rounds}`; round detail `{ok,round}`; ledger `{ok,ledger}`. POST round requires `Idempotency-Key`; same key/payload replays, changed payload is 409.
- Current-main Admin Koin dispatch accepts Admin or Owner session through `requireKoinAdminUser`; deployed v89 selects only the Admin cookie for `/api/admin/*`. Current-main first-claim Owner bootstrap uses Member session when no Owner cookie exists; deployed v89 treats `/api/owner/bootstrap` as Owner-cookie-only.
- Member owner identity is session-derived `user.id`; account/round/ledger queries are user-scoped. However account, rounds list/detail, ledger and Admin overview GET handlers invoke `settleDueRounds`, so they are not read-only. Do not use them for smoke probes before the active ZIP recovery semantics are reconciled.
- Critical contract drift: current main accepts canonical symbols but production D1 has only legacy symbol CHECK values (migration 0030 is not applied); no POST BATCH_QUOTA route exists; policy handler rejects mode/batchSize; settlement triggers still require PROBABILITY and 1.85x–1.95x total multiplier. Active ZIP requires working BATCH_QUOTA and 0.89–0.95 profit factor.
- Production D1 has 28 migrations and zero Owner/guard/Koin accounts/rounds/ledger/policies/batches. Read-only SQL metadata: rows_written=0, changed_db=false.
- Live route smoke is not current-run verified: direct web open was inaccessible; Browser Rendering returned 429 and blocked further requests for 41,491 seconds. See `evidence/run302-api-route-compatibility-20261218.md`.
- Evidence: `evidence/run302-api-route-compatibility-20261218.md`.


## Run 302 — API error/retry/rate-limit/CORS contract (2026-12-18T19:32:00+07:00)

- Error envelope is `{ok:false,error:{code,message}}`; Koin and top-level handlers use separate wrappers. Malformed JSON lacks an explicit code and is mapped to `REQUEST_FAILED` or `KOIN_REQUEST_FAILED` depending on handler.
- Unknown Koin paths and unsupported methods return 404 `NOT_FOUND`; no 405 or `Allow` header. No explicit OPTIONS handler or CORS allow headers found.
- Deployed v89 uses one-key `authBlocked/rateLimitAuth`; current main uses dual IP+account keys, 8 attempts per 900 seconds, block for 900 seconds. 429 uses `RATE_LIMITED`; no `Retry-After` header.
- Client `api()` has no automatic retry/backoff/Retry-After handling; it sends credentials and optional Idempotency-Key. Koin writes require a 16–128 character key; duplicate same payload replays and changed payload returns 409.
- Current main adds same-origin checks for mutation methods (403 `CROSS_ORIGIN_FORBIDDEN`); this is absent from deployed v89. No cross-origin allow headers exist in either version.
- Evidence: `evidence/run302-api-error-retry-20261218.md`.

## Run 303 — transport regression candidate (2026-12-18T20:31:39+07:00)

- Current main remains bdc1d9246c6ec7ca72d369b8480264f0d7440636 and still has no Retry-After metadata on 429 responses.
- Non-production PR #120 adds Retry-After: 900 in the shared fail() helper for HTTP 429 only. Error JSON envelope/status remain unchanged.
- New test file covers unsupported methods (404 rather than 405), OPTIONS rejection/no CORS allow headers, cross-origin mutation rejection, dual-key 8/900-second rate-limit admission and atomic rejection, 429 metadata, and one-fetch/no-auto-retry Member client behavior.
- Exact-head PR CI #1843 on 83b1ebf7fe4ca57c9d47a3f545cb7a3b3e9c1715 is PENDING; no acceptance PASS is claimed until it completes. Candidate is draft and undeployed.
- Evidence: evidence/run303-api-transport-regression-20261218.md.

### Run 303 exact-head transport validation

- PR #120 head 0e0126b64629ea6d2b91872dd5c5fac9748b8bc4 passed Actions #1853: npm run check PASS and npm test 400/400 PASS.
- 429 candidate response includes Retry-After: 900; unsupported methods/OPTIONS remain closed without CORS allow headers; cross-origin mutations are rejected; Member client has no automatic retry.
- This is candidate-only evidence. Production v89 still lacks the current-main same-origin guard and retry metadata. No deployment.


## Run 308 — Market Reference candidate endpoint boundary (2026-12-18T22:24:00+07:00)

- PR #124 candidate adds `GET /api/koin/market?symbol=...&interval=...`, restricted to Member session role. It is not merged into main and is not present in production Worker v89.
- Candidate market endpoint uses shared D1 cache and provider-budget records. The round creation path and settlement path do not call the Market Reference provider and do not accept a market price as an outcome input.
- Candidate exact-head CI #1941 passed 438/438; deployment skipped. Production provider key/entitlement remains absent/unverified.


## Run 311 — market and config API source evidence (2026-12-19)

- GET `/api/market` at `src/index.js:653-659` is public read-only market reference. It calls `getLiveMarketSnapshot()`; failures return an empty unavailable snapshot. It does not feed Koin outcome calculation.
- The ticker path uses Kraken/Binance/CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP; no direct XAU/USD or EUR/USD. The chart helper is exported but not routed from `src/index.js`; 30m is not in its interval allowlist. See `MARKET_REFERENCE_AUDIT.md` Run 311.
- GET `/api/config` in current main at `src/index.js:642-651` still exposes minimum 100, maximum 50,000, and total multiplier 1.85–1.95. The non-production candidate branch has a config correction, but no production change was made. These values are source/API mismatches against the active ZIP.


## Run 312 — active production Koin write surface

- Deployed Worker v89 exposes Member GET policy/account/rounds/ledger, POST rounds, and Admin GET overview/policies/audit/batches plus POST Global policy, Per User policy, pause, and `/api/admin/koin/accounts/{userId}/provision`.
- The Admin Global Winrate form is enabled in the deployed bundle; the provisioning form handler is present. No POST was sent.
- Member account/round/ledger GET handlers and Admin overview call `settleDueRounds`; these GET handlers can mutate due-round settlement state.
- D1 currently has no Koin account, ledger, round, policy version, or provisioning operation rows, but Global policy is not paused and the Admin write surface can create the state needed to enable rounds.
- Evidence and exact route inventory: `evidence/run312-live-worker-v89-koin-admin-write-surface-20261219-0156wib.md`. Gate 0 remains NO-GO.



## Run 314 — deployed Koin Admin write-route recheck

- Deployed v89 exposes Admin GET `/api/admin/koin/overview`, `/policies`, `/audit`, `/batches`, and `/accounts/{userId}`; POST `/policies/global`, `/policies/per-user`, `/pause`, and `/accounts/{userId}/provision`.
- The deployed Admin Global and Per User forms submit to the policy POST routes; the provisioning form submits to the per-user provisioning POST route. No POST was sent.
- Member routes include GET policy/account/rounds/ledger and POST rounds. Deployed v89 checks role `admin|owner` for Admin Koin routes and `user` for Member Koin routes; its Owner role resolution still lacks `owner_guard` enforcement.
- GET Admin overview and Member account/rounds/ledger handlers call `settleDueRounds`; these GET paths may perform settlement writes when due rounds exist. This was source-inspected only; no route request was sent.
- Production `koin_policy_control.is_paused=0`, no Global policy exists, and Koin accounts/rounds/ledger are empty. The live write surface can nevertheless create policy and provisioning state; Gate 0 remains NO-GO.
- Evidence: `evidence/run314-owner-bootstrap-koin-write-gate-20261219-0327wib.md`.

## Run 315 — Member owner binding and role-dispatch verification (2026-12-19T04:30:54+07:00)

- Current main resolves Member/Control identity from session token and database row, not from client `user_id`. `routeApi` supplies the authenticated actor to `handleKoinRequest`.
- `handleKoinRequest` enforces role separation: `/api/admin/koin/*` accepts only `admin|owner`; `/api/koin/*` accepts only `user`.
- Member `GET /api/koin/account`, `GET /api/koin/rounds`, `GET /api/koin/rounds/:id`, and `GET /api/koin/ledger` use `user.id` in SQL ownership predicates. Account statistics are aggregated with `WHERE user_id=?`; round detail uses `WHERE id=? AND user_id=?`; ledger uses `WHERE user_id=?`.
- Candidate regression test commit `57532ec17833209006161ac7396cfc0887742efc` verifies account/list/ledger requests carrying a foreign `user_id` query parameter still bind the authenticated Member ID. Exact-head CI run `50393069095` was still in progress at the snapshot.
- Admin Koin GET overview invokes global `settleDueRounds`; Member account/rounds/ledger GET paths invoke per-user `settleDueRounds`. These GET paths can write if due rounds exist; current production has zero Koin rounds, so no settlement was triggered during this audit.
- Deployed v89 route parity remains unresolved because the current bundle fetch was truncated before the dispatcher; prior Run 314 evidence remains the last full deployed route trace.

## Run 315 follow-up — exact-head CI closeout (2026-12-19T04:30:54+07:00)

- Candidate PR #126 commit `57532ec17833209006161ac7396cfc0887742efc` exact-head CI run `50393069095` completed **SUCCESS**.
- Validation job `155475850268`: source packaging PASS; dependencies installed; full D1 migration history applied to an isolated local database PASS; `npm run check` PASS; `npm test` PASS.
- Test totals: **413 passed, 0 failed, 0 skipped, 0 todo**. The new authenticated-owner regression test is included in this 413-test run.
- Deployment job `155477839075` was **SKIPPED**. No Worker or production deployment occurred.
- This closes the candidate source-level test for Member account, rounds-list, and ledger requests ignoring a client-supplied foreign `user_id`. It does not substitute for a live two-account production/QA D1 exercise.
- PR #126 remains draft/open. The automated P2 payout/config runtime mismatch remains unresolved; the P1 evidence-link thread is outdated but still unresolved. No independent human security review is recorded.
- Gate 0 remains **NO-GO** for Owner production custody/session parity, live A/B Koin runtime isolation, payout/BATCH_QUOTA/stake reconciliation, public HTTP/screenshot baseline, and restore/rollback rehearsal.



## Run 317 — deployed Koin GET side-effect audit (2026-12-19T06:22:09+07:00)

Deployed Worker v89 source-map provenance is confirmed as commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. In that deployed `src/koin-engine.js`, the following GET handlers call `settleDueRounds` before returning data: `GET /api/koin/account` (line 294), `GET /api/koin/rounds` (line 308), `GET /api/koin/rounds/:id` (line 318), `GET /api/koin/ledger` (line 324), and `GET /api/admin/koin/overview` (line 402). This is a source-level finding; no production GET route was invoked.

The live Worker has an active `* * * * *` Cron Trigger and a `scheduled()` handler that calls `settleDueRounds(env)`. Candidate PR #126 removes the five GET calls while retaining the scheduled settlement entry point. The regression test supplies a synthetic due round and requires zero settlement reads and zero writes across the five GET paths. Candidate commits: `8dde41653a5e81fc9b88da4e5fd3f3d64eea3fe5` (source) and `9c230c5da618577345e3b65f8ec7417e8fa606a2` (test). CI #50410138471 was IN_PROGRESS at report time; no final pass is claimed. See `evidence/run317-worker-source-provenance-get-readonly-20261219-0622wib.md`.


## CI closeout — exact candidate head 9c230c5 (2026-12-18T23:30:42.421Z)

- GitHub Actions run `50410138471` completed **SUCCESS** for PR #126 head `9c230c5da618577345e3b65f8ec7417e8fa606a2`.
- Validation job `155534195939`: source packaging PASS; dependencies installed; full D1 migration history applied to isolated local D1 PASS; `npm run check` PASS; `npm test` PASS.
- Test output: **413 passed, 0 failed, 0 skipped, 0 todo**. New test #121, “Member ownership reads ignore client user_id and all Koin GET endpoints are read-only”, passed.
- Deploy job `155536069860` was **SKIPPED**. No Worker deployment occurred.
- PR #126 remains draft/open/mergeable. This closes the candidate CI validation only; it does not close live Owner/session parity, payout/BATCH_QUOTA, public baseline, or restore/rollback blockers.


## Run 322 — Owner bootstrap/authentication route ownership (2026-12-19T08:37:45+07:00)

- `src/index.js` source includes an Owner bootstrap path, Member-session first-claim handling, owner_guard-bound Owner sessions, and Owner session cookie logic. Source markers: `owner_guard` line 95; bootstrap path logic around line 769; `BINER_BOOTSTRAP_KEY` line 844; Owner session logic around line 912.
- `scripts/check-owner-secrets.mjs` lines 5–9 declares required Owner binding names: OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY. It reads only secret name/type metadata and a fixed SELECT for Owner state; secret values are not accessed.
- Production v89 binding metadata contains none of those names; production Owner and owner_guard counts are both zero. Therefore the Owner bootstrap endpoint cannot be considered production-ready.
- Deploy workflow Owner preflight at `.github/workflows/deploy.yml:126` is conditional on CLOUDFLARE_API_TOKEN; migrations and deployment are similarly gated. No production preflight run is evidenced.



## Run 323 — Member ownership and GET side-effect verification (2026-12-19T08:58:26+07:00)

- Deployed v89 source uses the session-resolved `user.id` for `/api/koin/account`, `/api/koin/rounds`, round detail (`id AND user_id`) and `/api/koin/ledger`; client-supplied `user_id` is not used as the owner for those reads.
- The same GET handlers invoke `settleDueRounds` before returning data; `/api/admin/koin/overview` also invokes it. Thus GET is not strictly read-only when due rounds exist: it can transition rounds, update materialized account balances and append settlement ledger events.
- `settleDueRounds` uses a server-stored `planned_outcome` and conditional update `WHERE id=? AND status='RUNNING' AND ends_at<=?`; the trigger guards settlement state. Synthetic retry test confirms the second due-settlement attempt changes zero rows.
- The live Worker v89 source lacks an `owner_guard` predicate in `currentUser`; the current-main fix is not deployed. Owner/Koin Admin source parity remains a critical blocker.
- No production API mutation or user data read beyond aggregate counts was performed.

---

## Run 331 — role-bound session and CSRF candidate — 2026-12-19T12:39:52+07:00

- Main HEAD `a50563416a4ae7a969aeba8c26a7555a7058b4a5` remains the current source baseline. PR #128 candidate branch `security/csrf-cookie-context-main-20261219`, head `d3e8e6b3851ab07870d5c301d2adb86dcb5be7fc`, adds expected-role binding for `biner_session`, `biner_admin_session` and `biner_owner_session`, and strict Origin/Fetch-Metadata enforcement for cookie-authenticated unsafe methods.
- Run 331 added Admin and Owner CSRF regression cases alongside Member cases: sibling-origin and missing-context unsafe requests return `CROSS_ORIGIN_FORBIDDEN`; same-origin requests pass the context guard and reach their existing locked/validation handlers without changing Admin/Owner counts.
- Exact-head CI run `50449615835`: 412/412 PASS, 0 skipped; production deploy SKIPPED. PR #128 is still OPEN/DRAFT and has no review threads/review submissions; this is candidate-only, not current-main or production behavior.
- Current production Worker v89 has no proven role-bound cookie parity. Live Owner count and owner_guard remain 0. Server-session ownership and A/B account isolation for live Koin resources remain BELUM DIKETAHUI because production Koin accounts/rounds/ledger are empty.

## Run 342 — current-main session ownership and Koin API recheck

- `routeApi()` selects the Member/Admin/Owner cookie namespace by route and resolves the session from the server-side `sessions.token_hash`; Koin handlers receive the authenticated `user` object, not a client-supplied owner identity.
- Member Koin endpoints: `GET /api/koin/policy`, `GET /api/koin/account`, `POST|GET /api/koin/rounds`, `GET /api/koin/rounds/:id`, `GET /api/koin/ledger`. Round, account, ledger and detail queries bind `user.id` from the server session.
- Admin Koin endpoints include overview, policy history/create Global/create Per User, pause/resume, account lookup/provision, audit, and the retired batch read returning 410 `LEGACY_FEATURE_DISABLED`. `handleKoinRequest()` requires Admin/Owner for Admin paths and role `user` for Member paths.
- Current main `routeApi()` unsafe-request guard rejects Origin mismatch and explicit `Sec-Fetch-Site: cross-site`, but does not fail closed for absent Origin plus `same-site` or missing cookie request context. PR #133 candidate contains the stricter guard; it is not deployed or merged.
- Production Worker v89 source differs from current main, so current-main endpoint behavior is not proof of deployed API parity.



## Run 343 — current source and production API parity (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- Current main source blobs: `src/index.js` `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`. Deployed v89 source-map blobs differ; see Run 343 evidence.
- Current main `/api/koin/*` handlers derive the Member owner from the authenticated `user.id` and bind that ID in account, rounds, detail and ledger queries. Create-round uses an idempotency key, server-resolved policy and immutable policy snapshot.
- Current main `GET /api/koin/account`, `/rounds`, round detail and `/ledger` call `settleDueRounds()`; these GET requests can perform due-round settlement writes. Production has zero Koin rounds, so no such live record was changed in this audit.
- Current main route guard rejects an explicit mismatched Origin or `Sec-Fetch-Site: cross-site`, but does not fail closed when Origin is absent or a same-site sibling origin is used. PR #133 candidate has stricter checks but remains unmerged and lacks an independent approved security review.
- Deployed v89 has no Origin/Sec-Fetch-Site guard in `routeApi()` and no `owner_guard` check in `currentUser()`. API inventory remains NO-GO for production parity.



## Run 343 — current source and production API parity (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- Current main source blobs: `src/index.js` `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`. Deployed v89 source-map blobs differ; see Run 343 evidence.
- Current main `/api/koin/*` handlers derive the Member owner from the authenticated `user.id` and bind that ID in account, rounds, detail and ledger queries. Create-round uses an idempotency key, server-resolved policy and immutable policy snapshot.
- Current main `GET /api/koin/account`, `/rounds`, round detail and `/ledger` call `settleDueRounds()`; these GET requests can perform due-round settlement writes. Production has zero Koin rounds, so no such live record was changed in this audit.
- Current main route guard rejects an explicit mismatched Origin or `Sec-Fetch-Site: cross-site`, but does not fail closed when Origin is absent or a same-site sibling origin is used. PR #133 candidate has stricter checks but remains unmerged and lacks an independent approved security review.
- Deployed v89 has no Origin/Sec-Fetch-Site guard in `routeApi()` and no `owner_guard` check in `currentUser()`. API inventory remains NO-GO for production parity.

## Run 347 — deployed Worker/API parity (2026-12-20T01:23:12+07:00; Asia/Jakarta)

- Deployed v89 `currentUser()` checks session token hash, expiry and ACTIVE user status only; it lacks `auth_epoch`, captured session generation and Owner guard enforcement. `currentOwnerActorPredicate` and `requireKoinAdminUser` are absent from the deployed bundle.
- Deployed v89 Koin API still accepts legacy `.vxc` symbols and a 100,000 Koin maximum. Current main `src/koin-engine.js` accepts canonical `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD` and validates 100.00–50,000.00 Koin.
- Current main Member API derives ownership from authenticated server-side `user.id`, binds it to account/round/detail/ledger queries, uses an idempotency key, resolves policy server-side and stores a round policy snapshot. Member GET account/round/log paths call `settleDueRounds()`; no production Koin rounds exist.
- Current main Admin Koin routes expose policy, pause/resume, audit and manual provisioning. Batch history is read-only; no active BATCH_QUOTA policy creation path was found. Production D1 lacks migration 0033's batch-table INSERT/UPDATE guards.
- PR #133 is open/unmerged; its stale-generation review thread is resolved, but independent human security approval is absent.
