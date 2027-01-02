# Worker/API Inventory — BINER v1.1 Gate 0

**Worker source baseline:** main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; Koin engine `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.

## 1. Public/system endpoints

| Method + path | Auth | Purpose | Verified behavior |
|---|---|---|---|
| GET `/api/health` | Public | Worker/D1/Koin readiness | Returns readiness mode; runtime smoke test not captured |
| GET `/api/config` | Public | Client configuration | Source declares non-cash Koin, 100–50,000 stake, Top Up disabled |
| GET `/api/market` | Public | Visual market data | Uses legacy market-data provider module; not used by outcome engine |

## 2. Authentication and account endpoints

| Method + path | Auth/role | Source behavior |
|---|---|---|
| POST `/api/auth/register` | Public | Member registration; rate-limited |
| POST `/api/auth/login` | Public | Member password login; rate-limited |
| POST `/api/auth/logout` | Member session | Deletes current session token |
| GET `/api/auth/me` | Member session | Resolves user from server-side session |
| GET `/api/auth/google/start` | Public | Starts Google OIDC |
| GET `/api/auth/google/callback` | OAuth state/nonce | Completes Google login |
| GET/POST `/api/admin/login` | Admin control session | Control login/session check |
| POST `/api/admin/logout` | Admin session | Deletes Admin session |
| GET/POST `/api/owner/login` | Owner control session | Owner login/session check |
| POST `/api/owner/logout` | Owner session | Deletes Owner session |
| POST `/api/owner/bootstrap` | Eligible Member/Owner session + bootstrap key | Owner singleton bootstrap/recovery |

## 3. Member Koin endpoints

| Method + path | Auth | Owner enforcement / idempotency |
|---|---|---|
| GET `/api/koin/policy` | Member | Target user comes from authenticated server session |
| GET `/api/koin/account` | Member | Query scoped by session-derived `user.id` |
| POST `/api/koin/rounds` | Member | Requires `Idempotency-Key`; inserts user ID from session, not request body |
| GET `/api/koin/rounds` | Member | Filters by session-derived user ID |
| GET `/api/koin/rounds/{uuid}` | Member | Query includes both round ID and session-derived user ID |
| GET `/api/koin/ledger` | Member | Query scoped by session-derived user ID |

## 4. Admin Koin endpoints

| Method + path | Auth/role | Purpose |
|---|---|---|
| GET `/api/admin/koin/overview` | Admin | Assigned-account/policy/round overview in candidate assignment-aware code |
| GET `/api/admin/koin/policies` | Admin | Policy history |
| POST `/api/admin/koin/policies/global` | Admin | Global policy version |
| POST `/api/admin/koin/policies/per-user` | Admin | Per-user override |
| POST `/api/admin/koin/pause` | Admin | Global pause |
| POST `/api/admin/koin/accounts/{uuid}/provision` | Admin | Manual Koin provisioning; idempotency key required |
| GET `/api/admin/koin/accounts/{uuid}` | Admin | Assigned Member account detail |
| GET `/api/admin/koin/audit` | Admin | Policy audit |
| GET `/api/admin/koin/batches` | Admin | Returns 410 retired feature |

**Production caveat:** the deployed v89 and current main baseline do not yet have `admin_user_assignments`; the assignment-aware enforcement is in the PR #161 QA candidate, not production.

## 5. General Admin/Owner endpoints

- Admin: `GET /api/admin/users`, `POST /api/admin/users/{uuid}/status`, `GET/POST /api/admin/invites`, `GET /api/admin/audit`.
- Owner: `GET/POST /api/owner/admins`, `DELETE /api/owner/admins/{uuid}`, `GET/POST /api/owner/system`, `GET /api/owner/audit`.
- Legacy financial routes (wallet, transactions, deposit, withdrawal, exchange, old trading, and retired Dipay invoice/callback paths) are guarded as disabled/410 in source.

## 6. Security and reliability observations

- Mutating API requests check same-origin and Fetch Metadata; cross-origin mutations are rejected.
- Registration and login use `auth_attempts` rate-limit state.
- Member Koin queries derive the target user from the authenticated session.
- Round creation, policy mutation, and provisioning use idempotency keys in source.
- Koin round settlement is a conditional RUNNING → SETTLED transition, with D1 triggers applying account/ledger effects.
- CORS/security headers are centralized in `src/index.js`.
- API rate limits for every Koin endpoint and retry policy for external consumers are **BELUM DIKETAHUI**.
- External consumers outside this repository are **BELUM DIKETAHUI**.
- Production v89 has no `auth_epoch` and no Admin–Member assignment enforcement; current production owner/resource isolation is therefore not at v1.1 acceptance.

## 7. API mapping gaps

- Runtime request/response schemas and error codes for every endpoint still need an endpoint-by-endpoint test capture.
- Owner enforcement on every production route remains unproven.
- A/B account isolation must be tested against the QA candidate with synthetic accounts and direct resource-ID tampering.


## Run 462 market API and outcome isolation source proof — 2026-12-24T05:24:46+07:00

- GET /api/market is public and calls getLiveMarketSnapshot() from src/market-data.js (src/index.js lines 653–659). On provider failure the route returns an unavailable payload with marketAvailable=false and no market rows.
- The Koin Member data loader calls only /api/koin/policy, /api/koin/account, /api/koin/rounds and optionally /api/koin/ledger (src/ui.js lines 4903–4926); it does not call GET /api/market.
- Koin Arena currently displays the four approved symbols with placeholder quotes and an unavailable chart state (src/ui.js lines 5080–5094).
- src/koin-engine.js selects MENANG/KALAH from secureRandomInt(10000) and the server-resolved effective Winrate; it does not import the market-data module. The market price is therefore not in the outcome calculation path in current main source.
- The legacy market endpoint still exposes PAXG/BTC/ETH/BNB/SOL/XRP/USDT ticker data and chart support for PAXG/BTC/ETH/BNB/SOL/XRP/GOLD with 1m/5m/15m/1H/4H/1D/1W/1M. It does not implement the approved XAU/USD, EUR/USD and 30m contract.
- Rate-limit behavior for each provider, provider timestamp semantics, and external-consumer usage remain BELUM DIKETAHUI.


## Run 462 deployed-v89 API correction

Production v89 source differs from current main:
- GET /api/admin/koin/batches in v89 returns rows from koin_policy_batches; current main returns 410 LEGACY_FEATURE_DISABLED. Production archive table currently has 0 rows. No batch write statement was found in v89 koin-engine.
- GET /api/config in v89 advertises maximumPerRound=100000; current main advertises 50000.
- v89 POST /api/koin/rounds uses the six legacy .vxc symbols and does not have the current-main atomic policy-pause INSERT predicate. Current main has the predicate, but it is not deployed.
- Legacy financial endpoints, including Dipay callback/invoice and wallet/deposit/withdrawal/exchange/trading routes, are guarded to return 410 in v89 source. The Top Up preview page in the UI is not backed by a Top Up API.

## Run 464 PR #166 and production API parity correction

Current main already contains the product reconciliation merged in PR #127. PR #166's current branch adds a new `src/koin-topup.js`, POST/GET `/api/koin/topups` routes, Dipay invoice/callback/status flow, and migration 0041. This is a QA candidate only and conflicts with the current locked contract that Top Up/payment/QRIS are disabled. No production v89 Top Up API was found; its old Member Top Up detail UI is a route-only page with no Top Up backend.

PR #166 also adds migration 0038 and a 12-symbol catalog; this conflicts with the four approved visual reference symbols. The current main API inventory remains the authoritative product baseline; the candidate endpoints/migration must not be treated as approved production API.

## Run 468 — Market API consumer boundary — 2026-12-24T10:23:06+07:00

Current main source confirms two separate market surfaces:
- Plain `GET /api/market` remains a legacy public snapshot endpoint in `src/index.js` lines 653–659 and calls `getLiveMarketSnapshot()`. It returns the legacy Binance/Kraken/CoinGecko symbol set. Requests with `rates` or `symbol` query parameters are caught by the legacy 410 guard at lines 598–600 and 614–616.
- Koin Member does not call the legacy market endpoint. Its loader reads Koin policy/account/rounds/optional ledger; Koin Arena/All Symbols render unavailable visual placeholders. No Koin market quote endpoint or provider contract is currently evidenced.

The exact Koin Market Reference endpoint, response schema, provider, cache, freshness/stale policy, rate limit and external consumers are **BELUM DIKETAHUI**. The legacy endpoint must not be treated as the Koin Market Reference API. The Koin outcome engine remains independent of market data.

## Run 474 — deployed-v89 legacy financial API retirement

- Deployed v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, `src/index.js`, defines `LEGACY_DISABLED_API_ROUTES` and calls `isLegacyFinancialApiRoute()` at the start of `routeApi()`, before route-specific handlers.
- The early guard returns HTTP 410 with `LEGACY_FEATURE_DISABLED` for legacy wallet, transaction, deposit, withdrawal, exchange, trading and old Admin/Owner financial routes. It also blocks Dipay callback, invoice creation and invoice status paths.
- The deployed source still contains old Dipay constants and dead/legacy UI code; the API guard prevents the covered paths from reaching their old handlers. Exact public HTTP responses remain unverified because direct public HTTP retrieval is unavailable in this audit run.
- This proves the listed legacy APIs are source-blocked in v89, not that every external consumer or unlisted route has been inventoried. Complete endpoint inventory, live HTTP smoke tests, CORS/security and external-consumer evidence remain open.


## Run 476 — current-main Koin API/session ownership cross-check — 2026-12-24T16:31:09+07:00

**Source:** main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.

### Koin Member routes

| Method + path | Source | Verified contract |
|---|---|---|
| GET `/api/koin/policy` | `memberHandler()`, lines 293–300 | Resolves effective policy using session-derived `user.id`; returns configured/paused and effective winrate/source/version. |
| GET `/api/koin/account` | lines 302–314 | Settles due rounds for that session user, then returns materialized account summary and round counts. |
| POST `/api/koin/rounds` | `validateRoundInput()` lines 200–215; `startRound()` lines 217–290 | Validates four canonical symbols, NAIK/TURUN, five durations and 100.00–50,000.00 stake; requires Idempotency-Key; target account is `user.id`, not a body-supplied user ID. |
| GET `/api/koin/rounds` | lines 316–324 | Supports all/active/finished; every query is scoped to session `user.id`. |
| GET `/api/koin/rounds/{uuid}` | lines 325–330 | Query includes both round ID and session `user.id`; foreign round IDs return 404. |
| GET `/api/koin/ledger` | lines 332–339 | Limit 1–100; query scoped to session `user.id`. |

### Koin Admin routes

| Method + path | Source | Verified contract |
|---|---|---|
| GET `/api/admin/koin/overview` | `adminHandler()`, lines 410–428 | Returns Global control pause, effective Global policy, account and round aggregates, policy-audit count. |
| GET `/api/admin/koin/policies` | lines 430–438 | Returns up to 100 Global and 100 Per User policy versions. |
| POST `/api/admin/koin/policies/global` | lines 440–441; `insertPolicy()` | Requires reason (5+ chars), idempotency; rejects payout/multiplier/batch fields; creates versioned policy. |
| POST `/api/admin/koin/policies/per-user` | lines 440–441; `insertPolicy()` | Same policy validation; target must be an active, verified Member. |
| POST `/api/admin/koin/pause` | lines 442–460 | Requires idempotency and reason; updates Global pause and writes policy audit atomically with D1 batch. |
| POST `/api/admin/koin/accounts/{uuid}/provision` | lines 462–500 | Manual provisioning only; validates active Member, amount/reason and idempotency. |
| GET `/api/admin/koin/accounts/{uuid}` | lines 502–511 | Admin account/ledger lookup by target UUID; Admin role is checked by the route wrapper. |
| GET `/api/admin/koin/audit` | lines 513–517 | Dedicated Koin policy audit endpoint exists; UI does not call it. |
| GET `/api/admin/koin/batches` | lines 519–520 | Returns HTTP 410 `LEGACY_FEATURE_DISABLED`; no active batch execution endpoint. |

### Session and isolation proof

- `routeApi()` resolves the Member session through `requireUser()`; Admin Koin requests use `requireKoinAdminUser()`. Both read the signed session cookie and resolve the account server-side.
- `handleKoinRequest()` rejects non-Member roles for `/api/koin/*` and rejects roles other than Admin/Owner for `/api/admin/koin/*`.
- Member round/account/ledger/policy queries bind `user.id` from the authenticated session. No Member Koin endpoint accepts a client `user_id` as the account owner.
- Per User policy and Admin provisioning intentionally accept a target Member ID; source validates the target role/status (and verification for Per User policy).
- Round creation uses a single INSERT with a `koin_policy_control.is_paused=0` predicate, and its policy snapshot records PROBABILITY/effective policy. Duplicate idempotency requests replay the existing user-scoped round.
- `insertPolicy()` accepts `enabled`, `effectiveAt`, `expiresAt`, and reason, while rejecting payout/multiplier/distribution/batch input. The current Admin UI does not expose all of these supported controls.

### Remaining API evidence gaps

- This is current-main source evidence, not deployed-v89 runtime proof. Production Worker/D1 parity is still NO-GO.
- No dedicated Koin route rate limiter was found in the inspected `koin-engine.js` handlers; exact rate-limit policy across all API paths remains **BELUM DIKETAHUI**.
- External consumers, live HTTP response/error capture, complete CORS behavior, and endpoint-by-endpoint retry behavior remain **BELUM DIKETAHUI**.
- The Admin UI uses generic `GET /api/admin/audit` and does not call the existing `GET /api/admin/koin/audit`; the dedicated Admin Winrate Audit screen is not wired.


## Run 478 — live production API/session recheck — 2026-12-24T11:37:44.481Z (2026-12-24T18:37:44.481+07:00)

- GET /api/health → 200; KOIN_PREVIEW, Koin engine READY, Admin Winrate NOT_CONFIGURED.
- GET /api/config → 200; deployed maximumPerRound=100000, rounds.enabled=false, Top Up DISABLED, initialProvisioning=0. This differs from current-main source (50,000).
- GET /api/market → 200; source Kraken, live=true, stale=false; response preview includes PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT and XRPUSDT; full list not captured.
- currentUser() resolves user from hashed session cookie joined to sessions.user_id; Owner requires owner_guard and exactly one Owner.
- requireKoinAdminUser() resolves Admin/Owner session; handleKoinRequest() enforces role boundaries.
- Mutating requests reject mismatched Origin or Sec-Fetch-Site=cross-site. Shared headers do not define Access-Control-Allow-Origin; non-browser cross-origin behavior remains BELUM DIKETAHUI.
- Auth rate limiting exists; no dedicated Koin endpoint limiter found. External consumers and per-route retry contracts remain BELUM DIKETAHUI.

Full evidence: [Run 478](evidence/run478-production-api-d1-public-http-20261224.md).

## Run 482 — current-main session ownership and Admin assignment delta — 2026-12-24

Current main source was re-read at HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`.

- `src/index.js` `currentUser()` hashes the session cookie and joins `sessions.user_id` to `users.id`; Member identity is server-derived. Current-main session query does not check `auth_epoch`.
- `src/koin-engine.js` `validateRoundInput()` accepts symbol/direction/duration/stake only. `startRound()` scopes idempotency lookup, policy resolution, account lookup, insert and returned round to `user.id`; no client `user_id` is accepted as Member owner.
- GET policy/account/round list/round detail/ledger paths bind `user.id`. Round detail SQL binds both round ID and session user ID, returning 404 for a foreign round ID.
- `src/index.js` profile update and password update bind `user.id`; notification list/read/mark-all queries bind `user.id`.
- Current main Koin Admin APIs accept a target UUID for Per User policy, provisioning and account detail, but do not enforce Admin–Member assignment. Global overview and policy listing also include unassigned users' aggregate/Per User data.
- PR #170 candidate adds assignment scoping to Admin Koin overview, Per User policy listing/creation, manual provisioning, account detail and policy audit. This candidate is QA-only and not deployed.
- Current-main `tests/koin-engine.test.mjs` includes one foreign-round detail ownership regression (lines 213–223), plus idempotency and settlement tests. Full A/B regression coverage for balance, ledger, stats, profile and notifications is not evidenced by this test file; repository-wide coverage remains BELUM DIKETAHUI.

Full source and D1 evidence: [Run 482](evidence/run482-live-readonly-20261224.md). Production API/assignment parity remains NO-GO.


## Run 483 — Admin assignment and Owner preflight candidate review — 2026-12-24T23:29:40+07:00

PR #170 candidate source was reviewed at exact HEAD `406af69609ba0d32a52e94439fcb9a07d5fc7442`.

- `src/admin-member-assignment.js` requires an Admin actor with a valid session auth epoch, conditionally claims an eligible Member, records assignment/audit in a D1 batch, and checks the active assignment before returning success.
- Migration 0039 enforces one active assignment per Member and adds assignment checks to Koin Admin operations, Per User policy and audit writes. Owner-guarded release preserves assignment history.
- Candidate Admin Member detail uses an assignment-scoped query; the candidate regression test verifies Admin A cannot read Admin B's assigned Member or a released assignment.
- `scripts/check-owner-secrets.mjs` reads only Worker secret names/types and Owner state; secret values are not accessed. It requires direct Owner credentials after a singleton Owner exists, with bootstrap key only for initial claim.
- Current production still has no assignment table/auth_epoch/Owner bootstrap bindings. Candidate behavior is QA-only and not deployed.
- Candidate rollback test establishes that v89 does not enforce session generation or assignment after migrations 0035/0039. A safe rollback bridge remains required.

Full evidence: [Run 483](evidence/run483-library-live-d1-pr-recheck-20261224.md). API/Owner production parity remains NO-GO.


## Run 484 — Live source, Worker, D1, and Arena regression recheck (2026-12-25)

Current main source evidence: `src/index.js` selects the session cookie and resolves the authenticated user before dispatching to `handleKoinRequest`. Admin Koin uses `requireKoinAdminUser`; Member Koin uses `requireUser`. `src/koin-engine.js` applies role checks and scopes Member account, round, round detail, and ledger reads by session-derived `user.id`; no client-supplied user_id is used for Member ownership. Admin batch GET returns 410 / LEGACY_FEATURE_DISABLED. This is source-level evidence only; production Worker v89 is a separate deployed version and still needs endpoint-by-endpoint runtime verification.

## Run 485 — direct deployed-v89 API inventory

Cloudflare Script Content v2 was read directly from active Worker v89. The exact deployed `index.js` is 1,204,895 bytes with SHA-256 `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`.

Actual deployed Koin paths found:

| Scope | Method | Path |
|---|---|---|
| Member | GET | `/api/koin/policy` |
| Member | GET | `/api/koin/account` |
| Member | POST | `/api/koin/rounds` |
| Member | GET | `/api/koin/rounds` |
| Member | GET | `/api/koin/rounds/:id` |
| Member | GET | `/api/koin/ledger` |
| Admin | GET | `/api/admin/koin/overview` |
| Admin | GET | `/api/admin/koin/policies` |
| Admin | POST | `/api/admin/koin/policies/global` |
| Admin | POST | `/api/admin/koin/policies/per-user` |
| Admin | POST | `/api/admin/koin/pause` |
| Admin | GET | `/api/admin/koin/audit` |
| Admin | GET | `/api/admin/koin/batches` (legacy read-only listing) |

Deployed-v89 source confirms Member session ownership: the cookie is hashed and joined through `sessions.user_id` to `users.id`; `startRound()`, policy resolution, account reads, idempotency and round creation use the resolved `user.id`. The deployed session query has no `auth_epoch` check. Admin Koin dispatch checks only the Admin/Owner role; Admin–Member assignment enforcement is absent from v89.

The active version binding metadata does not include `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. The deployed source contains `POST /api/owner/bootstrap` and Owner login code, but the required bindings are absent. Production Owner readiness remains NO-GO.

The deployed route inventory also contains legacy `POST /api/dipay/invoices`; exact external consumers and its current use are BELUM DIKETAHUI. It is not treated as an active Koin Top Up endpoint. The legacy batch-list endpoint remains in v89; this does not establish an active BATCH_QUOTA policy. Current-main source and deployed v89 are not runtime-equivalent.

No endpoint was invoked with a mutating method. Full artifact, route and D1 evidence: [Run 485](evidence/run485-deployed-v89-api-owner-d1-pr171-20261225.md).

### Run 485 supplement — dynamic routes and legacy finance guard

A second pass over the deployed-v89 bundle found these dynamic Koin paths:
- `GET /api/koin/rounds/{uuid}`
- `POST /api/admin/koin/accounts/{uuid}/provision`
- `GET /api/admin/koin/accounts/{uuid}`

The provisioning handler requires an idempotency key, validates a positive amount and a reason, and resolves the target Member from the path UUID. No Admin–Member assignment check or `admin_user_assignments` reference exists in the deployed bundle.

The legacy finance path correction is important: `POST /api/dipay/invoices`, `POST /api/dipay/callback`, and `GET /api/dipay/invoices/{uuid}/status` are present in the route guard but return HTTP 410 `LEGACY_FEATURE_DISABLED` before the old handlers. The same early guard blocks legacy wallet/deposit/withdrawal/exchange/trading paths. These are not active Koin Top Up endpoints. Plain `GET /api/market` is separate legacy market data; requests with `symbol` or `rates` query parameters are also blocked. It is not the Koin Market Reference contract.

External consumers of any legacy or Koin endpoint remain BELUM DIKETAHUI. Full direct artifact evidence: [Run 485](evidence/run485-deployed-v89-api-owner-d1-pr171-20261225.md).


## Run 486 — deployed-v89 API source and external-consumer trace

The deployed-v89 source was revalidated against commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f. The exact route source is src/index.js blob 10ba2752bc426e1678fba64361c849df13e9471e (legacy guard at lines 420–446; health/config/market at 463–492; auth/profile/notifications/bootstrap at 493–665; Admin/Owner routes at 665–743). Koin routes are in src/koin-engine.js blob 4affc928b4700af7db2c58a5f0486c3e5c7fb45f (Member handlers at 284–323; Admin handlers at 401–518; role dispatch at 519–548).

Member Koin: GET /api/koin/policy, GET /api/koin/account, POST /api/koin/rounds, GET /api/koin/rounds, GET /api/koin/rounds/{uuid}, GET /api/koin/ledger.

Admin Koin: GET /api/admin/koin/overview, GET /api/admin/koin/policies, POST /api/admin/koin/policies/global, POST /api/admin/koin/policies/per-user, POST /api/admin/koin/pause, POST /api/admin/koin/accounts/{uuid}/provision, GET /api/admin/koin/accounts/{uuid}, GET /api/admin/koin/audit. GET /api/admin/koin/batches returns 410 LEGACY_FEATURE_DISABLED.

Dipay invoice create/callback/status and old wallet/deposit/withdrawal/exchange/trading/MOU routes are intercepted before their former handlers and return 410 LEGACY_FEATURE_DISABLED. Plain GET /api/market remains a general legacy snapshot; symbol/rates query variants are blocked. It is not the Koin Market Reference API.

Cloudflare Observability 24-hour aggregates showed GET /api/market 200 (34), GET /api/notifications 200 (27), GET /api/auth/me 200 (24) and 401 (23), GET /api/owner/login 401 (11), and GET /api/admin/login 401 (11). No Koin/Dipay path appeared in the top-200 grouped API routes; this does not prove zero traffic. One GET /api/ returned 500, but its error template was not exposed. Caller identity, external integration ownership and current use of the legacy Dipay callback remain BELUM DIKETAHUI. No IP, cookie or user-agent values were accessed.

Current-main koin-engine.js contains the atomic GLOBAL pause INSERT ... SELECT predicate at lines 193–200; deployed v89 does not. PR #103 is closed/unmerged because the fix is already in main. Production Worker remains on the older version.

Full evidence: evidence/run486-api-external-consumers-live-d1-20261225.md.


## Run 488 — deployed-v89 API ownership and candidate A/B evidence

Deployed v89 Member identity is derived from the hashed session cookie and server-side session join. Member Koin account/policy/round/detail/ledger, profile and notification operations inspected in the deployed source bind to the authenticated user.id. The deployed Admin Koin paths authorize by role but do not enforce Admin–Member assignment. v89 has no auth_epoch validation or Owner guard predicate.

PR #170 candidate adds auth_epoch and Owner guard checks plus assignment-scoped Admin Koin operations. Candidate A/B regression evidence now covers account and aggregate statistics, round list/detail, ledger, profile and notifications; Admin A/B assignment/provisioning/policy isolation is also covered. The new notifications A/B regression is in tests/notifications-runtime.test.mjs lines 178–221, commit 871f5634118a59d36845db4f1bd9db47b892d93f. CI run 51670111299 remains IN_PROGRESS at the source/regression step; no PASS is claimed yet.

Production D1 still lacks users.auth_epoch, sessions.auth_epoch and admin_user_assignments; owner_guard has zero rows. External HTTP consumers remain BELUM DIKETAHUI. Full source, SQL and candidate evidence: evidence/run488-api-owner-isolation-20261225.md.

## Run 493 — deployed-v89 legacy finance API reachability (source proof)

The deployed v89 source commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f was inspected directly. src/index.js blob 10ba2752bc426e1678fba64361c849df13e9471e, lines 413–447, defines LEGACY_DISABLED_API_ROUTES and isLegacyFinancialApiRoute. routeApi returns HTTP 410 with error code LEGACY_FEATURE_DISABLED before the normal auth/Koin route dispatch for those paths.

Disabled routes include GET /api/wallet, GET /api/transactions, POST /api/deposits, POST /api/withdrawals, POST /api/exchange, legacy trading positions/open/close, legacy Admin overview/deposit/withdrawal/position/trade/account/wallet-adjust routes, Owner wallets/activity, Dipay callback/invoice/status routes, and dynamic Admin deposit/withdrawal proof/approve/reject and trade-settlement routes.

The same legacy-disable guard exists in current main src/index.js. Therefore the remaining production deposit_requests, withdrawal_requests, exchange_trades tables and their historical notification triggers are schema residue; deployed-v89 source routes those old finance operations to 410. Runtime HTTP 410 for each API path was not re-captured in Run 493 because Browser Rendering hit 429; record this as source-proven, runtime status BELUM DIKETAHUI.

The bare GET /api/market route is not disabled by this predicate; only /api/market requests carrying rates or symbol query parameters are included in the legacy-disabled set. Market feed behavior and visual-only isolation remain separately audited.
## Run 493 — production HTTP telemetry

Cloudflare Workers Observability, script biner, 24h window 2026-12-24T02:27:14Z–2026-12-25T02:27:14Z: GET /api/health 200 (1 observed), GET /api/config 200 (1 observed), GET /api/market 200 (16 observed). Four /api/market status-0 events were inspected and had Worker outcome=canceled from Browser Rendering HeadlessChrome/AI Assistant requests; they are not origin 5xx results. Legacy finance APIs are source-proven 410 / LEGACY_FEATURE_DISABLED in deployed v89; per-path live 410 confirmation remains pending.

## Run 498 — deployed Worker topology and production D1 schema metadata (2026-12-25T13:25:05+07:00 (Asia/Jakarta))

- Cloudflare's deployed architecture scan confirms Worker `biner` v89 at 100%, custom domain `biner.my.id`, D1 binding `DB` → `biner-db`, workers.dev enabled, and one-minute cron schedule. No production setting was changed.
- Read-only D1 schema inventory: 24 application tables and 36 triggers. Latest applied migration is `0028_winrate_multiplier_contract.sql`.
- Live SELECT counts: 0 active Owners, 0 `owner_guard` rows, 0 Koin accounts, 0 Koin ledger rows, 0 Koin rounds, 0 policy versions, 0 policy audit rows, 0 policy batch rows, and 18 legacy wallet rows.
- Cloudflare D1 metadata for the aggregate SELECT: `rows_written=0`, `changed_db=false`, `changes=0`. The schema inventory was also read-only.
- The topology scan returned no named incoming/outgoing service-binding relationship in its one-hop relationship list. External HTTP consumers and current use of the legacy callback remain BELUM DIKETAHUI; the scan does not establish exclusive reachability.


## Run 503 — current-main Admin policy API source trace

Current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`:
- `GET /api/admin/koin/overview` and `GET /api/admin/koin/policies` expose policy/control/history data.
- `POST /api/admin/koin/policies/global` and `POST /api/admin/koin/policies/per-user` create versioned policies. `insertPolicy` accepts `effectiveAt`, `expiresAt`, and `enabled`; validates reason and target; rejects payout/mode/batch inputs; requires idempotency; and writes policy version plus audit in one D1 batch (lines 343–396).
- `POST /api/admin/koin/pause` implements Global pause/resume with reason and an audit event in the same D1 batch (lines 442–450).
- `resolvePolicy` resolves active Per User for the target, otherwise Global; enforces effective time/expiry and PROBABILITY-only policy (lines 104–145).
- This is current-main source evidence only. Production v89 schedule/expiry/pause parity remains BELUM DIKETAHUI; production D1 is still 0028 with zero policy rows, so no live policy acceptance is demonstrated.

## Run 503 — Owner bootstrap and session-generation API source trace

- POST /api/owner/bootstrap uses the Member session for first claim unless an Owner session cookie is explicitly present. It requires either direct Owner credential configuration or a valid 256-bit BINER_BOOTSTRAP_KEY; it applies dual IP/user rate limiting and constant-time key comparison.
- First claim verifies there is no existing Owner, binds the singleton owner_guard, promotes the Member, creates a generation-bound Owner session and writes the audit event atomically. Recovery requires the exact active singleton Owner and current auth generation.
- Current-main src/index.js blob c2cd7b2ba170b2858e347dc96e1bc340ec1b2735; candidate PR #170 src/index.js blob ae55a2932a2af4e99e5cb391451b5c9e8b09064f. Candidate preflight script blob 60a4f9e37a17ab48a0c64ba835717b39640646e4.
- Candidate migration 0035_auth_session_generation.sql adds auth_epoch columns; 0039_admin_user_assignments.sql adds exclusive assignment and policy/provisioning guards. Production D1 0028 lacks these columns/table. Deployed v89 secret bindings omit OWNER_USERNAME, OWNER_PASSWORD, and BINER_BOOTSTRAP_KEY.
- Candidate CI tests prove fail-closed behavior on D1 0028 and missing Owner auth configuration. No live production bootstrap or API acceptance was performed.

## Run 503 — deployed v89 source/API parity

Read-only deployed v89 script-content response SHA-256: 4450c74f7112e71e289c63c3041d3002e6d5e272dda9edc8073f5a1ec1107328.
- Deployed source contains /api/owner/bootstrap, OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY, but no auth_epoch or admin_user_assignments references.
- Deployed Owner bootstrap compares the supplied key directly, then performs owner_guard insert, role promotion and audit as separate writes. This is not the PR #170 candidate's constant-time key validation, atomic role/session/audit batch or auth-generation fencing.
- Production binding metadata has no Owner credential/bootstrap-key names. The direct Owner login path is not configured; first-claim bootstrap cannot validate a missing key.
- Deployed source contains Koin Global pause and policy effective-time/expiry logic. The BATCH_QUOTA_RETIRED marker is absent, and production D1 0028 lacks migration 0040 retirement triggers. Batch retirement enforcement remains BELUM DIKETAHUI.
- Legacy finance routes/UI code remains in the bundle, but the Member route map overrides the relevant pages to Koin views and excludes trade/legacy-trade. Route-level source mapping is verified; public/runtime screenshot acceptance remains open.

## Run 503 — exact deployed v89 route/method inventory

The deployed v89 script-content response was parsed read-only. 43 explicit route/method pairs were found:

| Method | Path |
|---|---|
| GET | /api/admin/audit |
| GET | /api/admin/invites |
| GET | /api/admin/koin/audit |
| GET | /api/admin/koin/batches |
| GET | /api/admin/koin/overview |
| GET | /api/admin/koin/policies |
| GET | /api/admin/login |
| GET | /api/admin/users |
| GET | /api/auth/google/callback |
| GET | /api/auth/google/start |
| GET | /api/auth/me |
| GET | /api/config |
| GET | /api/health |
| GET | /api/koin/account |
| GET | /api/koin/ledger |
| GET | /api/koin/policy |
| GET | /api/koin/rounds |
| GET | /api/market |
| GET | /api/mous |
| GET | /api/notifications |
| GET | /api/owner/admins |
| GET | /api/owner/audit |
| GET | /api/owner/login |
| GET | /api/owner/system |
| PATCH | /api/profile |
| POST | /api/admin/invites |
| POST | /api/admin/koin/pause |
| POST | /api/admin/koin/policies/global |
| POST | /api/admin/koin/policies/per-user |
| POST | /api/admin/login |
| POST | /api/admin/logout |
| POST | /api/auth/login |
| POST | /api/auth/logout |
| POST | /api/auth/register |
| POST | /api/dipay/invoices |
| POST | /api/koin/rounds |
| POST | /api/notifications |
| POST | /api/owner/admins |
| POST | /api/owner/bootstrap |
| POST | /api/owner/login |
| POST | /api/owner/logout |
| POST | /api/owner/system |
| POST | /api/profile/password |

Auth/ownership observations from the same deployed source:
- /api/admin/* uses the Admin session namespace; Koin Admin handlers enforce Admin/Owner roles. Per-user ownership/assignment enforcement is not proven by the current 0028 production schema.
- /api/owner/* uses the Owner session namespace except first-claim /api/owner/bootstrap, which uses the Member session path. The deployed bootstrap implementation is the legacy non-generation-fenced flow described in Run 503.
- /api/koin/* requires role=user and passes the authenticated session user to the Koin member handler; no free client user_id is used for the handler's account scope.
- /api/dipay/invoices POST is present in source but is intercepted by isLegacyFinancialApiRoute and returns 410 LEGACY_FEATURE_DISABLED before normal routing. GET status and Dipay callback are also retired. This is not an active invoice/top-up path.
- GET /api/admin/koin/batches is a read-only archive listing. No POST batch route was found among the 43 explicit pairs; database-level retirement triggers from migration 0040 are not live.
- Dynamic prefix routes and exact response schemas/rate-limit behavior remain to be completed in the full inventory. This list is not a claim that all dynamic endpoints are exhausted.

## Run 503 — dynamic Koin routes and settlement side effects

Additional deployed-v89 dynamic route patterns:
- POST /api/admin/koin/accounts/{user_uuid}/provision — Admin/Owner Koin provisioning handler; target must be an active Member; idempotency key is required and replay is checked against koin_admin_operations.
- GET /api/admin/koin/accounts/{user_uuid} — Admin/Owner account and recent ledger lookup; target role must be user.
- GET /api/koin/rounds/{round_uuid} — Member detail lookup; SQL includes both round id and authenticated session user.id.
- DELETE /api/owner/admins/{admin_id} — Owner-only Admin deactivation; closes the account and deletes its sessions in one D1 batch.
- Legacy dynamic routes for Dipay invoice status, old trading close, Admin trade settlement, deposits/withdrawals proof and approval, and MOU signing are intercepted by isLegacyFinancialApiRoute and return 410 LEGACY_FEATURE_DISABLED.

Koin ownership: handleKoinRequest accepts role=user for /api/koin/* and passes the authenticated session user to memberHandler; the Member account/round/ledger queries bind user.id from session. Admin Koin handlers allow admin/owner, but deployed v89 has no admin_user_assignments reference; cross-admin ownership/assignment isolation is not implemented in the deployed source.

Settlement side effect: GET /api/koin/rounds, GET /api/koin/rounds/{id}, and GET /api/koin/ledger call settleDueRounds before returning. The worker settles only due RUNNING rows using stored planned_outcome; this is server-record recovery, but technical restart/reconciliation acceptance is still BELUM DIKETAHUI.

## Run 503 — current-main legacy market endpoint detail

Current-main src/index.js imports getLiveMarketSnapshot from src/market-data.js and serves GET /api/market without symbol/rates query as a public legacy snapshot endpoint. The source module uses Binance, Kraken and CoinGecko fallback for PAXG/BTC/ETH/BNB/SOL/XRP, with GOLD mapped to PAXG proxy; no EUR/USD or direct XAU/USD exists. Required 30m interval is absent. Koin Member Home/Arena do not call this endpoint, so this legacy feed is not the Koin Market Reference integration. GET /api/market?symbol=... or ?rates is intercepted with 410 LEGACY_FEATURE_DISABLED.

## Run 503 — Member API wiring evidence

Deployed v89 Worker exposes GET /api/koin/account, GET /api/koin/policy, GET /api/koin/rounds, GET /api/koin/rounds/{id}, GET /api/koin/ledger and POST /api/koin/rounds. However, a source scan of the deployed Member UI found no literal frontend api()/fetch() calls to /api/koin/*. The nine Koin Member screens are synchronous render functions with placeholders and no Koin data hooks. Backend API existence is not frontend integration evidence.


## Run 506 — exact deployed-v89 route and ownership inventory

Evidence: [Run 506 deployed API audit](evidence/run506-api-dynamic-route-ownership-20261225.md). The active Worker source-map module `src/index.js` SHA-256 is `364ef8680c91e1c89856bdfa8a794de00640525d49f227eac60dac0464fc278e`; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.

**Public/auth:** GET `/api/health`, `/api/config`, `/api/market`; GET `/api/auth/google/start`, `/api/auth/google/callback`; POST `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`; GET `/api/auth/me`; Admin login GET/POST and logout POST; Owner login GET/POST and logout POST.

**Member:** PATCH `/api/profile` (`{name}`); POST `/api/profile/password` (`{currentPassword,newPassword}`); GET/POST `/api/notifications` (GET supports unread/limit; POST markAllRead or notificationId). Notification queries bind the authenticated session user's ID.

**Member Koin:** GET `/api/koin/policy`, GET `/api/koin/account`, POST/GET `/api/koin/rounds`, GET `/api/koin/rounds/{uuid}`, GET `/api/koin/ledger`. Round detail binds both round ID and session-derived user ID. Round create requires `Idempotency-Key` (16–128 chars); body carries symbol, direction, duration, and stake. Production v89 cap remains 100,000 Koin and symbols remain legacy broker symbols, not the approved visual-reference set.

**Admin/Owner Koin:** GET `/api/admin/koin/overview`, GET `/api/admin/koin/policies`, POST `/api/admin/koin/policies/global`, POST `/api/admin/koin/policies/per-user`, POST `/api/admin/koin/pause`, POST `/api/admin/koin/accounts/{uuid}/provision`, GET `/api/admin/koin/accounts/{uuid}`, GET `/api/admin/koin/audit`, GET `/api/admin/koin/batches` (archive read only). Policy/pause/provision mutations require idempotency keys. Admin Koin handlers allow Admin/Owner but deployed v89 has no Admin–Member assignment predicate.

**Control:** GET `/api/admin/users`; POST `/api/admin/users/{uuid}/status`; GET/POST `/api/admin/invites` (POST is locked with 403); GET/POST `/api/owner/admins`; DELETE `/api/owner/admins/{uuid}`; GET/POST `/api/owner/system`; GET `/api/admin/audit`; GET `/api/owner/audit`.

Dynamic legacy UUID routes for Dipay status, trading close, Admin trade settlement, deposit/withdrawal proof/approval, Owner proof and MOU sign/acknowledge are intercepted with HTTP 410 `LEGACY_FEATURE_DISABLED`. Old wallet/deposit/withdrawal/exchange/trading routes are likewise retired.

**Security/side effects:** deployed v89 auth limiter is 8 attempts / 900 seconds; no general API limiter or explicit CORS/OPTIONS handler found. v89 lacks mutation Origin/Sec-Fetch-Site validation; current main has it. GET Member Koin account/history/detail/ledger and Admin overview call `settleDueRounds`; scheduled cron also invokes settlement every minute. These GET handlers are not strictly read-only. Direct external HTTP consumers and complete per-route response schemas remain BELUM DIKETAHUI.

**Owner bootstrap correction:** Run503's Member-session statement is superseded. v89 routes all `/api/owner/*` through the Owner cookie before `requireUser`, then rejects role=owner in the bootstrap handler. First-claim Member cannot reach it and Owner is rejected. Full source evidence is in Run506.



## Run 507 — source-backed API contract, errors, retry, and consumer trace

Authority ZIP was reopened and verified: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip, SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; 65 entries; unzip integrity PASS.

Active v89 deployment provenance is now verified: GitHub deployment run #49463356231 deployed source commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f, matching active Cloudflare version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b. Deployed blobs: src/index.js 10ba2752bc426e1678fba64361c849df13e9471e; src/koin-engine.js 4affc928b4700af7db2c58a5f0486c3e5c7fb45f. Current main 242fe22363af465aa926dbb27acfd1e89f68d711 blobs: src/index.js c2cd7b2ba170b2858e347dc96e1bc340ec1b2735; src/koin-engine.js 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4. Production and main are not the same code.

### Koin Member contract (current main source; production-v89 differences called out)

| Method / path | Auth / owner source | Request or query | Success response | Side effect |
|---|---|---|---|---|
| GET /api/koin/policy | Member session cookie; user.id from session | None | {ok,configured,paused,reason,pauseReason,policy:{scope,source,effectiveWinrate,effectiveWinrateBp,policyVersion,globalPolicyVersion,userPolicyVersion,effectiveAt}} | Policy read only |
| GET /api/koin/account | Member session | None | {ok,account,rounds:{total,active,finished,wins,losses,winrate}} | Calls settleDueRounds(env,user.id) before reading |
| POST /api/koin/rounds | Member session | Idempotency-Key 16–128 chars; JSON {symbol,direction,durationSeconds or duration,stake or amount or koin} | HTTP 201 {ok,round,account}; same-key/same-payload replay returns replayed:true | Reserves stake through round insert trigger |
| GET /api/koin/rounds | Member session | ?status=all or active or finished; default all | {ok,rounds:[...]} (maximum 100) | Calls settlement first |
| GET /api/koin/rounds/{uuid} | Member session | UUID path | {ok,round} or 404 | Calls settlement first; SQL binds both round UUID and session user.id |
| GET /api/koin/ledger | Member session | ?limit=1..100; default 50 | {ok,ledger:[...]} with available/reserved deltas and post-event balances | Calls settlement first |

Current main round validation (src/koin-engine.js lines 200–280): symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD; direction NAIK/TURUN with UP/DOWN aliases; durations 15, 30, 45, 60, 300 seconds; stake 100.00–50,000.00 Koin. Production v89 still accepts legacy .vxc symbols and up to 100,000.00 Koin. The client does not send user_id; session identity supplies it.

### Admin Koin contract

| Method / path | Request | Success response | Authorization / notes |
|---|---|---|---|
| GET /api/admin/koin/overview | None | {ok,control,globalPolicy,accounts,rounds,policyAuditCount} | Admin/Owner session; calls global settleDueRounds(env) |
| GET /api/admin/koin/policies | None | {ok,global:[...],perUser:[...]} | Admin/Owner session; each list limited to 100 |
| POST /api/admin/koin/policies/global | Idempotency-Key; {targetWinrate or winrate,enabled,effectiveAt?,expiresAt?,reason} | HTTP 201 {ok,policy,previous}; exact replay returns replayed:true | Reason minimum 5 chars; payout/multiplier/distribution/batch fields rejected |
| POST /api/admin/koin/policies/per-user | Same plus {userId or targetUserId} | Same policy response | Target must be an active, verified Member |
| POST /api/admin/koin/pause | Idempotency-Key; {paused:boolean,reason} | {ok,control:{paused,reason,updatedBy,updatedAt}} | Reason minimum 5 chars; duplicate key currently returns 409 POLICY_REQUEST_REPLAY, not the original success response |
| POST /api/admin/koin/accounts/{userId}/provision | Idempotency-Key; {amountKoin or amount,reason} | HTTP 201 {ok,operationId,targetUserId,targetUserName,amountKoin,account}; exact replay returns replayed:true | Admin manual provisioning only; trigger applies account/ledger mutation |
| GET /api/admin/koin/accounts/{userId} | UUID path | {ok,user,account,ledger} | Admin/Owner; current main has no Admin–Member assignment predicate |
| GET /api/admin/koin/audit | ?limit=1..300, default 100 | {ok,events:[...]} | Admin/Owner |
| GET /api/admin/koin/batches | None | v89 returns historical batch rows; current main returns HTTP 410 LEGACY_FEATURE_DISABLED | Batch records are not a current policy or round mode |

No active Top Up endpoint is present. Legacy wallet, deposit, withdrawal, exchange, Dipay, and trading routes are intercepted with HTTP 410 LEGACY_FEATURE_DISABLED.

### Other active route/method inventory

- Public: GET /api/health, GET /api/config, GET /api/market.
- Google auth: GET /api/auth/google/start, GET /api/auth/google/callback.
- Member auth: POST /api/auth/register, POST /api/auth/login, GET /api/auth/me, POST /api/auth/logout.
- Admin control auth: GET/POST /api/admin/login, POST /api/admin/logout.
- Owner control auth: GET/POST /api/owner/login, POST /api/owner/logout, POST /api/owner/bootstrap.
- Member profile: PATCH /api/profile body {name}; POST /api/profile/password body {currentPassword,newPassword}.
- Member notifications: GET /api/notifications supports unread and limit; POST /api/notifications accepts {markAllRead:true} or {notificationId}.
- Admin user control: GET /api/admin/users; POST /api/admin/users/{uuid}/status body {status:ACTIVE|FROZEN}; GET/POST /api/admin/invites (POST is locked and returns 403).
- Owner control: GET/POST /api/owner/admins; DELETE /api/owner/admins/{uuid}; GET/POST /api/owner/system; GET /api/owner/audit. Admin audit: GET /api/admin/audit.
- Dynamic legacy UUID routes for financial proof/approval, trade close/settlement, and MOU operations return 410 LEGACY_FEATURE_DISABLED.

### Error, idempotency, rate-limit, retry, and CORS contract

Common envelope: success {ok:true,...}; failure {ok:false,error:{code,message}}.

Koin validation errors (HTTP 400): INVALID_IDEMPOTENCY_KEY, INVALID_KOIN_AMOUNT, KOIN_AMOUNT_OUT_OF_RANGE, INVALID_WINRATE, INVALID_EFFECTIVE_AT, INVALID_SYMBOL, INVALID_DIRECTION, INVALID_DURATION, KOIN_STAKE_OUT_OF_RANGE, INVALID_ROUND_FILTER, INVALID_LIMIT, POLICY_REASON_REQUIRED, UNSUPPORTED_POLICY_FIELD, INVALID_POLICY_SCHEDULE, PROVISION_REASON_REQUIRED.

Other Koin errors: 401 UNAUTHENTICATED; 403 FORBIDDEN; 404 ROUND_NOT_FOUND, TARGET_USER_NOT_VERIFIED, TARGET_USER_NOT_FOUND; 409 IDEMPOTENCY_KEY_REUSED, KOIN_ACCOUNT_NOT_PROVISIONED, INSUFFICIENT_KOIN, POLICY_REQUEST_REPLAY, PROVISION_REPLAY; 410 LEGACY_FEATURE_DISABLED; 503 KOIN_POLICY_PAUSED, KOIN_POLICY_NOT_CONFIGURED, KOIN_POLICY_CONTROL_UNAVAILABLE, ROUND_CREATE_FAILED; 500 KOIN_REQUEST_FAILED.

Idempotency keys are required for round creation, policy creation, Global pause, and manual provisioning mutations; accepted format is 16–128 characters [A-Za-z0-9._:-]. Round uniqueness is scoped to (user_id,idempotency_key); policy uniqueness to actor/request ID; provisioning uniqueness to actor/idempotency key. Policy and provisioning exact replays return prior results. Pause duplicate keys return 409 rather than replaying the prior response. Other control mutations do not have a uniform idempotency contract.

Auth throttling in deployed v89 is 8 failed attempts per 900 seconds for auth keys; Owner bootstrap has no corresponding limiter in v89. Current main adds dual-scope IP/user throttling for login/bootstrap. No general API rate limiter was found.

No Retry-After header or server retry schedule exists. The current UI api() wrapper performs one fetch, parses JSON, and throws on non-2xx; it has no retry/backoff. Client retry policy is therefore absent. Same-key retries are only contractually safe for the endpoints listed above.

Neither deployed v89 nor current main defines an OPTIONS handler or Access-Control-Allow-Origin. Current main rejects cross-origin mutation requests using Origin and Sec-Fetch-Site; deployed v89 does not. Cross-origin browser preflight is not supported by the current source.

### External consumer and runtime telemetry

Cloudflare Observability otel dataset was queried read-only for 2026-12-24T14:26:04.676Z through 2026-12-25T14:26:04.676Z, filtered by cloudflare.script_name=biner. The exact aggregate query for url.path starts_with /api/koin/ returned 0 requests. Observed Biner request hosts are its own biner.my.id and biner.premiumdigital-id.workers.dev; no external HTTP API consumer was identified in this window. Account-wide VaultCore and Pusat Laporan events belong to different script names (vault-core-gateway, pusat-laporan) and are not Biner consumers. Cloudflare topology found no named incoming service-binding consumer. A complete long-term external client registry remains BELUM DIKETAHUI.

### Critical API findings

1. Koin GET account/round list/detail/ledger and Admin overview invoke settlement; reads are not strictly read-only. The Worker cron also invokes settlement every minute.
2. Current main requireKoinAdminUser accepts any Admin or Owner session and does not enforce admin_user_assignments; the production D1 table is absent. PR #170 candidate adds assignment checks but remains Draft.
3. Deployed v89 Owner bootstrap is unreachable for first-claim Member and rejects Owner recovery; exact source path is recorded in Run506. Current main fixes the route/atomic batch but still has no auth_epoch or assignment enforcement.
4. Full response schemas for every non-Koin control endpoint and the long-term external consumer registry remain BELUM DIKETAHUI.

Evidence: evidence/run507-api-contract-error-retry-external-consumer-closure-20261225.md.

## Run 510 — GET settlement side effects and recovery QA (2026-12-26T00:31:51+07:00)

Fresh audit-branch source recheck of src/koin-engine.js (blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4) confirms these GET handlers invoke settleDueRounds before returning data:

- GET /api/koin/account — session-scoped with user.id.
- GET /api/koin/rounds — session-scoped with user.id.
- GET /api/koin/rounds/{uuid} — session-scoped with user.id; SQL also binds the round UUID.
- GET /api/koin/ledger — session-scoped with user.id.
- GET /api/admin/koin/overview — Admin/Owner session; invokes global due-round settlement.

GET /api/koin/policy, GET /api/admin/koin/policies, GET /api/admin/koin/accounts/{uuid} and GET /api/admin/koin/audit do not call settleDueRounds in the inspected handler. The five routes above are therefore not strictly read-only even though their HTTP method is GET. Member settlement is scoped to the authenticated session user; Admin overview scans due rounds globally.

The Run509 file-backed SQLite integration test covers a new adapter after restart, pre-commit transient failure and retry, timeout after commit without duplicate settlement, and GET account settlement/idempotency. Exact-head Biner CI #3291 passed 428/428 after the static scheduled-handler assertion was corrected. This remains isolated QA evidence; production Koin tables contain zero rows, so no live settlement sample exists.



## Run 519 — API ownership, request validation, and external-consumer recheck (2026-12-26T09:34:26+07:00 Asia/Jakarta)

**Source identities:** current main `242fe22363af465aa926dbb27acfd1e89f68d711`; current-main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`. Deployed v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; deployed `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`; deployed Koin engine blob `4affc928b4700af7db2c58a5f0486c3e5c7fb45f`.

### Route and authorization proof

- Public/system: GET /api/health, GET /api/config, GET /api/market.
- Member auth: POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me; Google OIDC GET /api/auth/google/start and GET /api/auth/google/callback.
- Control auth: GET/POST /api/admin/login, POST /api/admin/logout; GET/POST /api/owner/login, POST /api/owner/logout.
- Member data: PATCH /api/profile, POST /api/profile/password, GET/POST /api/notifications.
- Member Koin: GET /api/koin/policy, GET /api/koin/account, POST/GET /api/koin/rounds, GET /api/koin/rounds/{uuid}, GET /api/koin/ledger.
- Admin Koin: GET /api/admin/koin/overview, GET /api/admin/koin/policies, POST /api/admin/koin/policies/global, POST /api/admin/koin/policies/per-user, POST /api/admin/koin/pause, POST /api/admin/koin/accounts/{uuid}/provision, GET /api/admin/koin/accounts/{uuid}, GET /api/admin/koin/audit, GET /api/admin/koin/batches.
- General Admin: GET /api/admin/users, POST /api/admin/users/{uuid}/status, GET/POST /api/admin/invites, GET /api/admin/audit.
- General Owner: GET/POST /api/owner/admins, DELETE /api/owner/admins/{uuid}, GET/POST /api/owner/system, GET /api/owner/audit, POST /api/owner/bootstrap.
- Retired wallet/deposit/withdrawal/exchange/trading/Dipay/MOU paths are intercepted before their old handlers and return 410 LEGACY_FEATURE_DISABLED.

Current-main route ownership:
- currentUser validates the server session cookie against a token hash and active session/user row; Member profile and notification writes bind user.id from that session.
- Member Koin handlers bind all account, round, detail and ledger queries to user.id from the session; the round detail query binds both the route UUID and session-derived user.id. Client user_id is not used as the Member owner.
- current main selects biner_admin_session for Admin routes and biner_owner_session for Owner routes. Koin Admin dispatch accepts role admin or owner. requireKoinAdminUser accepts either a valid Admin or Owner control session.
- Critical gap: current main has no admin_user_assignments predicate on Koin Admin overview, account detail, provisioning or PER_USER policy targets. Any authenticated Admin/Owner can address any Member UUID. The assignment-aware code is only in PR #170 candidate; it is not in main or production.
- current-main Owner bootstrap detects first-claim requests and uses the Member session when no Owner cookie is supplied; it validates a 256-bit bootstrap-key format, applies dual IP/user rate limiting and batches guard, role, session and audit writes. Deployed v89 instead routes every /api/owner/* request through the Owner cookie before the bootstrap handler; first-claim Members cannot reach it and an authenticated Owner is rejected by the handler. Production Owner is not provisioned.

### Request/response and error contracts

- POST /api/koin/rounds accepts symbol, direction, durationSeconds/duration and stake/amount/koin; requires Idempotency-Key (16–128 characters, [A-Za-z0-9._:-]). Response: round, account, replayed.
- POST /api/admin/koin/policies/global and /per-user accept targetWinrate/winrate, enabled, effectiveAt, expiresAt and reason; payout/multiplier/distributionMode/batch fields are rejected with UNSUPPORTED_POLICY_FIELD. Response: policy and previous policy.
- POST /api/admin/koin/pause accepts paused and reason plus Idempotency-Key; returns control. Reusing a key returns 409 POLICY_REQUEST_REPLAY rather than a replay response.
- POST /api/admin/koin/accounts/{uuid}/provision accepts amountKoin/amount and reason plus Idempotency-Key; target must be an active Member; exact replay returns the existing operation/account and changed payload returns 409 IDEMPOTENCY_KEY_REUSED.
- GET /api/koin/policy returns configured/paused and effective scope/winrate/version/effectiveAt; GET /api/koin/account returns account and round aggregates; GET /api/koin/rounds returns filtered rows; detail returns one owned round; ledger returns session-owned ledger rows.
- GET /api/admin/koin/overview returns pause, Global policy, account/round aggregates and audit count; GET policies returns Global and Per User lists; GET audit returns events. GET batches is 410 in current main but still returns legacy batch rows on deployed v89.
- Koin error envelope is {ok:false,error:{code,message}}. Observed source codes include UNAUTHENTICATED, FORBIDDEN, INVALID_IDEMPOTENCY_KEY, INVALID_SYMBOL, INVALID_DIRECTION, INVALID_DURATION, KOIN_STAKE_OUT_OF_RANGE, INSUFFICIENT_KOIN, KOIN_ACCOUNT_NOT_PROVISIONED, KOIN_POLICY_PAUSED, KOIN_POLICY_NOT_CONFIGURED, IDEMPOTENCY_KEY_REUSED, IDEMPOTENCY_REPLAY, POLICY_REQUEST_REPLAY, PROVISION_REPLAY, TARGET_USER_NOT_FOUND, INVALID_LIMIT, INVALID_ROUND_FILTER, ROUND_NOT_FOUND and LEGACY_FEATURE_DISABLED.
- A central JSON Schema/OpenAPI contract is absent. Body fields are manually validated in handlers; request body size/content-type limits and exhaustive response schemas are BELUM DIKETAHUI.
- Current main registration/login/control login/bootstrap apply 8-attempt/900-second throttles across IP and/or account keys. No general per-Koin API rate limiter, Retry-After contract or client retry/backoff was found. The current UI api() wrapper performs one fetch.
- Current main rejects mutation requests with mismatched Origin or Sec-Fetch-Site=cross-site. Neither current main nor v89 defines an OPTIONS/preflight handler or Access-Control-Allow-Origin. Deployed v89 lacks the mutation Origin/Fetch-Metadata guard entirely.
- GET /api/koin/account, GET /api/koin/rounds, GET round detail, GET /api/koin/ledger and GET /api/admin/koin/overview invoke settleDueRounds. These GETs can write settlement state; the minute cron also invokes settlement. This is source behavior, not a live settlement sample.

### External consumer evidence

Cloudflare Workers Observability OTel dry queries:
- Timeframe: 2026-12-25T02:31:39Z to 2026-12-26T02:31:39Z; script filter cloudflare.script_name=biner.
- Query IDs: API aggregates e09dly1dsxzrsnf5lxpgry7e; Koin-only aggregates 6n0l2k1gu1rodvmhaiapi7n3.
- Inbound host values observed: biner.my.id and biner.premiumdigital-id.workers.dev. GET /api/market had 34 requests (15 custom-domain, 19 workers.dev); GET /api/config had 11; GET /api/health had 11. No /api/koin/* request appeared in the 24-hour Koin-only aggregate.
- The host field identifies the destination host, not the caller. No direct external HTTP caller identity is established. Current Worker topology scan found no named incoming service-binding consumer. External client registry and legacy callback ownership remain BELUM DIKETAHUI.
- Queries were aggregate-only/dry; no IP, cookie, user-agent or user record was selected.

### Live D1 and candidate boundary

- Production Worker biner v89 remains 100% traffic; version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1. DB binding points to biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Production D1 latest applied migration remains 0028. Read-only counts: users 12; owner_guard 0; Koin accounts, Admin operations, ledger, rounds, policy versions and policy audit all 0. users.auth_epoch, sessions.auth_epoch and admin_user_assignments are absent. Query metadata: rows_written=0; changed_db=false; changes=0.
- PR #170 current exact head ec95c22a4cf877d4264618f121f0afe8a5cfc30d is Draft/open/unmerged. Exact-head Biner CI #3340 (51851488482) and isolated production-snapshot restore #492 (51851486321) succeeded; formal reviews and inline comments are both empty. Candidate QA is not production approval.
- Source-to-deployment parity is not achieved: v89 remains the active artifact and does not contain current-main Owner/CSRF and retired-batch route changes.

### Run 519 API validation regression

Source trace found five direct request.json() calls in Koin POST handlers. A malformed JSON SyntaxError was caught by handleKoinRequest without an HTTP status and therefore mapped to 500. The audit branch adds readKoinJson(), mapping malformed bodies to 400 INVALID_JSON, and a regression test covering Member round creation, Global/Per User policy writes, Global pause and manual provisioning. This is an audit-branch-only source/test change; no main or production code is changed. Exact-head Biner CI #3379 (51885027172) and push CI #3378 (51885021992) both completed SUCCESS on 909f1d99a3d34b57dcc0fabeb19266c104e883ff; npm run check passed, isolated full D1 migration history passed, and npm test reported 434/434 passed, 0 failed. Deployment was skipped.

**API inventory status: PARTIAL.** Route/method and source-level owner derivation are mapped, but full runtime response schemas, external caller identities, Admin–Member assignment enforcement and deployed-v89 parity remain open.



### Run 519 addendum — exact disabled route surface and deployed settings (2026-12-26T09:40+07:00)

The legacy-route gate in current main returns 410 LEGACY_FEATURE_DISABLED for these exact route families:
- /api/dipay/callback (all methods), POST /api/dipay/invoices, GET /api/dipay/invoices/{uuid}/status.
- POST /api/trading/open (also reached through /api/trade/open alias), POST /api/trading/positions/{uuid}/close.
- POST /api/admin/trades/{uuid}/settle; GET /api/admin/deposits/{uuid}/proof; POST /api/admin/deposits/{uuid}/approve|reject; POST /api/admin/withdrawals/{uuid}/approve|reject.
- GET /api/owner/deposits/{uuid}/proof and /api/owner/withdrawals/{uuid}/proof.
- GET /api/mous; POST /api/mous/{uuid}/sign; GET/POST /api/admin/mous; GET /api/admin/mous/{uuid}; POST /api/admin/mous/{uuid}/acknowledge; POST /api/public/mous/{uuid}/sign.
- GET /api/market with legacy rates or symbol query parameters.
The current main alias /api/trade/open is normalized to /api/trading/open before the legacy gate. This is a retired API surface, not an active external callback contract.

Cloudflare GET Worker settings returned binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and D1 binding DB. No OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY or other Owner/bootstrap binding name exists on production biner. No secret values were read. Production user-role aggregate is 1 ACTIVE Admin, 11 ACTIVE Member, 0 Owner; owner_guard remains 0.

Additional deployment parity: current main GET /api/config advertises maximumPerRound 50,000.00 Koin; deployed v89 source advertises 100,000.00 Koin. Current main GET /api/admin/koin/batches returns 410, while v89 still returns archived batch rows. Both differences remain production NO-GO evidence.

## Run 520 — Admin–Member assignment A/B and route-contract recheck (2026-12-26T10:22+07:00 Asia/Jakarta)

### Current main versus QA candidate

- Current main remains `242fe22363af465aa926dbb27acfd1e89f68d711`. Current-main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` has the Admin user list/status handlers at lines 934–939 but no `admin_user_assignments` reference or `/claim` route. Current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` also has no assignment predicate. Migration `0039_admin_user_assignments.sql` is absent from main.
- PR #170 candidate remains Draft/open/unmerged at `ec95c22a4cf877d4264618f121f0afe8a5cfc30d`. Candidate `src/index.js` blob `ae55a2932a2af4e99e5cb391451b5c9e8b09064f` adds `GET /api/admin/users`, `POST /api/admin/users/{uuid}/claim`, and assignment-scoped status changes at lines 1130–1164. Candidate `src/koin-engine.js` blob `aeff9c20291c84456547e4188b7905d551a5d2b4` scopes Admin overview, account detail, provisioning and PER_USER policy to active assignments; the detail read combines assignment authorization and account/ledger retrieval in one SQL statement at lines 189–213.

### A/B regression evidence

- Candidate `tests/koin-engine-d1.integration.test.mjs` blob `9289860bce0f66a09a1a8b17088bec611dd7dc6f` applies the full migration chain in an isolated `node:sqlite` database through the custom D1 adapter and invokes the actual `handleKoinRequest` Koin router. Lines 144–159 assert Admin A can claim Member A while Admin B cannot claim, provision, set a PER_USER policy for, or read that Member; the cross-Admin responses are 404 `MEMBER_NOT_FOUND_OR_NOT_ASSIGNED`, and Owner Koin access is 403. Lines 250–257 assert Admin A sees only its assigned rounds and Admin B sees zero. Lines 284–293 verify the PER_USER policy is visible only to the assigned Member.
- Candidate `tests/admin-user-assignment.test.mjs` blob `60dccf796b50e7f05c84d30377821ee57454fae1` has five isolated database tests at lines 23, 36, 46, 56 and 65: exclusive claims, stale Admin session generation, cross-Admin provisioning/policy trigger rejection, Owner-only release/history immutability, and assignment-scoped account/ledger detail.
- Candidate `tests/admin-user-assignment-source.test.mjs` blob `d97fd2b0552fddd16a08b030bc4cb5f7432174ec` checks the Admin list/claim/status source contract and assignment predicates at lines 8–22.
- Important boundary: these A/B behavior tests use an isolated in-memory SQLite D1 adapter, not a request against the production D1 and not the restored local D1 clone. The separate restore workflow verifies the production snapshot and migration chain through 0040, but it does not run the A/B route test against that restored clone. Full Worker-level HTTP tests for the Admin list/claim route and complete JSON request/response schemas remain BELUM DIKETAHUI.

### Exact-head QA and production state

- PR #170 exact-head Biner CI run `51851488482` completed SUCCESS; validation job `160305266580` reports `npm test` 484/484 passed, 0 failed, including the A/B assignment regression cases. Deployment job `160307978889` was SKIPPED.
- Exact-head snapshot restore run `51851486321` completed SUCCESS; job `160305152839` exported production D1 read-only, verified migration 0028, restored only to an isolated local D1, applied candidate migrations through 0040 and passed integrity/foreign-key/Global-policy/assignment schema verification. No production restore or overwrite occurred.
- PR #170 still has zero formal review submissions and zero inline review threads. Its 46-file candidate diff is QA evidence only, not a reviewed or merged production change.
- Current production D1 remains at migration 0028. The live catalog has `owner_guard` but no `admin_user_assignments`; `users.auth_epoch` and `sessions.auth_epoch` are absent. Aggregate roles remain 1 ACTIVE Admin and 11 ACTIVE Members. Koin accounts, Admin operations, ledger, rounds, policies, policy audit and batch rows are all zero. The six row-count queries returned zero; the production migration history ends at 0028. D1 metadata remained `rows_written=0`; `changed_db=false`.

**API inventory status: PARTIAL.** Candidate A/B assignment behavior is covered in isolated SQLite-D1 QA and exact-head CI, but current main and production do not contain the assignment schema or enforcement. Full Admin claim/list HTTP contract coverage and exhaustive response schemas remain open. Gate 0 remains NO-GO.


## Run 521 — Admin–Member HTTP ownership regression added (QA only)

The PR #170 candidate now has a gated end-to-end Worker HTTP test using the restored local production D1 clone. It covers Admin A/B list, exclusive claim, repeat-claim idempotency, status transitions, cross-Admin denial, Member-to-Admin denial, foreign `user_id` query/body tampering, exact response shape, `auth_epoch` advancement, session revocation and one audit record. Synthetic QA identities are inserted only into the ephemeral local clone, and the restore workflow deletes the local Wrangler state and SQL snapshot files in its always-run cleanup.

The first restore attempt exposed an unsupported Wrangler CLI flag on `d1 export`; the workflow was corrected to use Wrangler's default local state consistently. Corrected restore #51897644405 and Biner CI #51897648121 were pending at the last check. This is not accepted until the exact-head HTTP test and both workflows pass. Production Owner/assignment enforcement remains absent; no production change occurred.

## Run 522 — Market API and Member feed separation

Current-main source evidence:
- `GET /api/market` in `src/index.js` lines 665–671 returns `getLiveMarketSnapshot()` from the legacy trade market module and labels it `tradingMode: SANDBOX`; when all providers fail it returns `marketAvailable:false` with an empty market list.
- The legacy route is not a Koin Member feed contract. The Member Home and Arena Koin renderers in `src/ui.js` lines 5068–5094 still render the approved four symbols as placeholders and do not bind to the public legacy response.
- Current-main route/API source is not deployment evidence for Worker v89; deployed source parity remains BELUM DIKETAHUI.

The approved Koin Market Reference API response schema, cache ownership, client refresh cadence and provider-specific rate-limit behavior are BELUM DIKETAHUI. No external consumer or API contract was inferred from the public legacy endpoint.

## Run 522 — candidate Admin Member assignment HTTP response contract

The candidate Worker HTTP test on PR #170 exact head `fc1fbe9a7cf9e47363e4160ae809b07e2fced973` now passes against the restored local production snapshot clone.

| Candidate endpoint | Success response | Error contract exercised |
|---|---|---|
| `GET /api/admin/users` | `{ok, users, unassigned}` | 401 anonymous; 401 Member cookie because Admin namespace requires `biner_admin_session` |
| `POST /api/admin/users/{uuid}/claim` | `{ok, claimed, assignment:{id,userId,adminId,status,assignedAt}}` | 404 cross-Admin/unassigned; idempotent repeat claim; foreign `user_id` body cannot redirect |
| `POST /api/admin/users/{uuid}/status` | `{ok, status, changed}` | 400 invalid status; 404 foreign/unassigned; freeze/reactivate advances auth_epoch and revokes Member sessions |

The above is candidate-only QA. Current main `242fe22363af465aa926dbb27acfd1e89f68d711` and production Worker v89/D1 0028 still lack assignment enforcement and the migration-0039 table. Do not treat these response schemas as live production API contracts.


## Run 528 — API/auth/ownership source-to-production recheck

- Main and deployed-v89 source identifiers, active/retired route families, security controls and fresh production D1 evidence are recorded in [Run 528 evidence](evidence/run528-api-auth-owner-enforcement-20261226.md).
- Current-main Member Koin reads and round creation derive ownership from the authenticated server session. Current-main Admin Koin overview/detail/provisioning/PER_USER policy are not assignment-scoped; Admin user listing is global. Current main also allows Owner role through the Admin Koin router. These remain critical isolation gaps until assignment-aware code is reviewed and released.
- Deployed v89 differs further: its session resolver lacks the current-main Owner singleton predicate and has no auth-generation check. Production D1 confirms no auth_epoch, no assignment table and no Owner record/guard row.
- Mutating requests reject cross-origin/Fetch-Metadata requests; no explicit CORS allowlist or OPTIONS handler was found. Auth/control/Owner bootstrap rate limits exist; no dedicated Koin endpoint rate limiter was found. Idempotency protects round/policy/pause/provision mutations. Member GET account/round/detail/ledger and Admin GET overview invoke due-round settlement and can have write side effects.
- Exact schemas/error contracts for every endpoint, external consumers and retry semantics remain **BELUM DIKETAHUI**. API inventory remains PARTIAL; Gate 0 remains NO-GO.

## Run 529 — Owner/Admin assignment candidate route evidence

Current main `242fe22363af465aa926dbb27acfd1e89f68d711` was re-fetched: `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` and `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` contain no `admin_user_assignments` references; `migrations/0039_admin_user_assignments.sql` is absent from main. Therefore current main and production v89 do not provide the candidate assignment enforcement.

PR #170 candidate HEAD `fc1fbe9a7cf9e47363e4160ae809b07e2fced973` adds:
- `GET /api/admin/users`: assigned Member list plus unassigned claim queue.
- `POST /api/admin/users/{uuid}/claim`: session-derived Admin claim; exclusive assignment and idempotent repeat.
- `POST /api/admin/users/{uuid}/status`: assigned-Member-only ACTIVE/FROZEN transition with auth-generation increment and session revocation.
- Owner-only Admin lifecycle routes guarded by the current singleton Owner and session generation.

Candidate source/test behavior is QA-only. Full request/response/error contracts for all external consumers and production-v89 parity remain BELUM DIKETAHUI. Evidence: `evidence/run529-owner-auth-assignment-candidate-review-20261226.md`.

## Run 530 — Owner login/bootstrap contract

Candidate `src/index.js` and Owner tests confirm: direct login requires paired `OWNER_USERNAME`/`OWNER_PASSWORD`; first-claim bootstrap uses a Member session plus a 256-bit `BINER_BOOTSTRAP_KEY`; successful claim promotes the Member, increments auth generation, issues a four-hour Strict Owner session and consumes the Member session. Existing Owner session can be reissued while still valid. Bootstrap key alone cannot recover after singleton creation; Google recovery requires an existing guarded Owner Google identity. Exact source/test evidence is in `evidence/run530-owner-recovery-credential-mode-and-bootstrap-regression-20261226.md`.


## Run 531 — Owner preflight and recovery contract

The PR #170 QA candidate includes `scripts/check-owner-secrets.mjs` and corresponding tests:
- Owner secret binding lookup reads only `name` and `type`; secret values are not copied, accessed, or logged.
- D1 Owner-state preflight probes whether `owner_guard` exists, then runs guarded SELECT statements and requires metadata proving `rows_written=0`.
- Bootstrap-key authentication is accepted only when no Owner exists. Once the Owner singleton exists, both `OWNER_USERNAME` and `OWNER_PASSWORD` are required by release preflight.
- Inconsistent singleton/guard state, multiple Owners, inactive Owner, incomplete credential pair, invalid secret type, or missing auth mode fails closed.
- Google OAuth Owner recovery is restricted to the active singleton Owner whose linked identity matches `owner_guard`; the QA test verifies Strict Owner-only cookie separation, four-hour expiry, audit event, and rejection of mismatched guard or multiple Owner rows.

Production Cloudflare metadata currently returns no Owner credential/bootstrap binding names. The candidate preflight is QA evidence only and has not been run as a production release gate. Production Owner recovery remains unavailable until approved credentials/bootstrap are configured through release change control.


## Run 533 — External consumers, API side effects and Owner/assignment comparison

- Current-main API route families and UI call sites were re-enumerated from `src/index.js`, `src/koin-engine.js` and `src/ui.js`. Public/system, Member auth, Admin/Owner auth, Member Koin, profile/notifications, Admin Koin, general Admin and Owner route families are documented in [Run 533 evidence](evidence/run533-api-external-consumer-rollback-control-20261226.md).
- The browser UI in `src/ui.js` is the only in-repository browser consumer found. The Worker cron invokes `settleDueRounds()` every minute. Google OIDC/JWKS and legacy Binance/Kraken/CoinGecko endpoints are upstream dependencies.
- Cloudflare's one-hop architecture scan did not return a named service-binding or queue consumer. Global GitHub search for `biner.my.id` found only unrelated domain inventory files. Third-party HTTP callers, mobile clients outside this repository, webhook consumers and production request-origin inventory remain **BELUM DIKETAHUI**.
- Legacy Dipay callback/invoice routes are classified by `isLegacyFinancialApiRoute()` and return 410; the remaining `DIPAY_CALLBACK_URL` constant does not establish an active callback consumer.
- GET `/api/koin/account`, `/api/koin/rounds`, `/api/koin/rounds/{uuid}`, `/api/koin/ledger` and Admin Koin overview call `settleDueRounds()`; these reads can trigger settlement writes. Exact request/response/error schemas and retry contracts for every endpoint remain BELUM DIKETAHUI.
- Current main Koin Admin session resolution accepts the Owner session namespace and Admin Koin routes are not assignment-scoped. PR #170 candidate denies Owner Koin Admin operations and adds assignment-aware Admin/Member routes, but it remains Draft/unmerged and candidate-only.
- Production D1 recheck: migration 0028; 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner; owner_guard rows 0; auth_epoch and admin_user_assignments absent; stake trigger still permits up to 100,000.00 Koin. D1 reads returned rows_written=0.
- PR #170 exact-head CI #3676 PASS (485 passed, 1 skipped); isolated restore #589 PASS (486/486); formal review submissions and review threads remain zero.

**API inventory status: PARTIAL / NO-GO.** Evidence: [Run 533](evidence/run533-api-external-consumer-rollback-control-20261226.md).


### Run 533 follow-up — Worker-specific external consumer telemetry

Seven-day Cloudflare Workers Observability queries were filtered to `$workers.scriptName='biner'` (2026-12-19T14:33:20Z to 2026-12-26T14:33:20Z, all `dry=true`). Observed Origin values were only `https://biner.my.id` and `https://evil-pulsar.invalid`. The latter had one `GET /` 200 and no API route. Three CF-Worker origins made only public root/static-asset requests; no `/api/*` route was observed from them. The account-wide values that included other Workers were excluded from this conclusion.

The only observed BINER API calls with the site Origin were `POST /api/admin/login` (429 ×86, 401 ×34) and `POST /api/auth/register` (409 ×2, 201 ×1). These counts confirm the Admin login rate limiter is returning 429, but do not identify individual callers. No third-party API route consumer was observed in this seven-day telemetry window. Server-to-server callers without Origin/CF-Worker headers and clients outside retention remain BELUM DIKETAHUI.

Direct and encoded secret-file/debug path probes were aggregated: selected paths returned 404; `/api/.env`, `/api/env` and `/api/debug/env` returned only 401/404. No 200 was observed for the selected probe paths.

Evidence: [Run 533](evidence/run533-api-external-consumer-rollback-control-20261226.md).


### Run 533 follow-up — Deployed Worker v89 source, not current-main inference

The active Cloudflare deployment was resolved to version 89 at 100% traffic and its deployed bundle was retrieved read-only. The bundle contains `DIPAY_CALLBACK_URL` but disables `/api/dipay/callback`; contains `owner_guard`; contains no `auth_epoch` or `admin_user_assignments`; and retains `MAX_ROUND_STAKE_CENTS = 1e5 * 100`. The deployed binding-name inventory has D1 `DB`, Admin username/password and Google client ID/secret only; no Owner credential/bootstrap binding names. No secret values were read.

This closes the prior deployment-source uncertainty for these fields and confirms that v89 is not the schema-aware PR #170 candidate. Evidence: [Run 533](evidence/run533-api-external-consumer-rollback-control-20261226.md).


## Run 534 — route-level auth regression test harness

The PR #170 route-isolation candidate's prior CI failure was traced to the test helper, not a demonstrated runtime authorization bypass. The helper sent cookie-authenticated POST requests without same-origin metadata; `src/index.js` correctly returned `CROSS_ORIGIN_FORBIDDEN` before reaching Owner/Admin role checks. The helper now sets `Origin` to the request URL origin and `Sec-Fetch-Site: same-origin` in commit `b86409a6ef404c3c6703d40c1329f8121997e0ef`. Exact-head CI #3749 remains pending at capture time. Production Owner and assignment enforcement remains unverified because production has no Owner, no owner_guard row, no assignment table and no auth_epoch columns.


## Run 536 — deployed Worker v89 vs current-main API parity

- Active v89 source bundle confirms legacy wallet/deposit/withdrawal/exchange/trading and Dipay invoice/callback routes are explicitly rejected with HTTP 410 `LEGACY_FEATURE_DISABLED`; current main `src/index.js:574-615` retains the disabled-route guard.
- Deployed v89 still serves `GET /api/admin/koin/batches` from the legacy batch table. Current main `src/koin-engine.js:519-520` returns HTTP 410 `LEGACY_FEATURE_DISABLED`. This is a production parity gap; no batch policy/round creation was found in this check.
- Candidate PR #170 adds the stronger batch retirement migration 0040; it is not production-applied. Production D1 still lacks batch insert/update retirement triggers.
- Candidate Owner direct-credential path uses paired `OWNER_USERNAME` + `OWNER_PASSWORD` and creates the Owner singleton through control login. Current production Worker v89 is not schema-aware and Owner secret names are absent.
- Evidence: [Run 536](evidence/run536-deployed-v89-source-d1-auth-default-market-20261226.md).



## Run 537 — Owner/Admin control route QA evidence

- `POST /api/owner/login`: direct credential mode succeeded in isolated QA without bootstrap key; Owner session cookie was issued.
- `GET /api/owner/admins`: Owner session returned the empty initial Admin list.
- `POST /api/owner/admins`: Owner created one active managed Admin; the route also created the initial Global 50.00% policy and its audit event in the same D1 batch.
- `POST /api/admin/login`: the new managed Admin authenticated successfully.
- `GET /api/admin/koin/overview`: Admin session returned HTTP 200. Owner session was rejected with 403.
- `GET /api/owner/admins`: Admin session was rejected with 401/403.
- The test was run against the existing QA D1 only. Production Worker v89 and production D1 0028 were not changed. Browser-level API-to-DOM readback remains pending.
- Evidence: [Run 537](evidence/run537-owner-direct-credential-global-50-qa-acceptance-20261227.md).

## Run 538 API evidence delta

- Run 537 QA acceptance previously verified direct Owner login, managed Admin creation/login, Global 50 seed/audit and Admin Koin API readback on the existing QA D1.
- Candidate source includes explicit Owner recovery/bootstrap and Admin role checks; PR #170 tests cover Google Owner recovery and auth-generation races. The new Run 538 Admin UI render test is pending exact-head CI.
- Production API readiness remains **NO-GO**: production D1 is still at migration 0028, has no \`users.auth_epoch\`, no \`sessions.auth_epoch\`, no \`admin_user_assignments\`, no active Owner/Admin and no Owner guard row. Live owner/session and Admin assignment enforcement cannot be accepted from QA-only evidence.


## Run 541 legacy-route and Koin config recheck (2026-12-27T04:36:24+07:00)

`routeApi()` applies `isLegacyFinancialApiRoute()` before normal API handlers and returns HTTP 410 `LEGACY_FEATURE_DISABLED` for legacy wallet, deposit, withdrawal, exchange, Dipay invoice/callback, trading, and old Admin/Owner financial endpoints. `GET /api/config` advertises minimum 100, maximum 50,000 Koin, initial provisioning 0, Admin manual provisioning, Top Up disabled, and 1.85–1.95 total multiplier including stake. The Member Arena's Market Reference UI is not connected to the legacy `GET /api/market` endpoint; the Koin feed remains unavailable and timeframe acceptance is unverified.


## Run 547 — legacy financial API and table recheck

Current-main src/index.js lines 575–615 place legacy wallet, transaction, deposit, withdrawal, exchange, trading, Dipay invoice/callback and old Admin/Owner financial routes behind isLegacyFinancialApiRoute(); routeApi() returns HTTP 410 LEGACY_FEATURE_DISABLED before normal handlers. The production D1 still retains deposit_requests, withdrawal_requests and exchange_trades tables, but each currently has 0 rows. No dipay_invoices, trades or positions table exists in the current D1 schema. Koin accounts, Koin ledger and Koin rounds also have 0 rows.

This is current-main source plus a production read-only count; the deployed v89 endpoint behavior is separately supported by the Run 546 live config and deployed-source evidence. No production write occurred (rows_written=0, changed_db=false).


## Run 549 — active Worker v89 API route and Owner configuration evidence

The active Worker v89 script was read directly from Cloudflare (version 89, ETag recorded in `GATE0_BASELINE.md`). Its `routeApi()` calls `isLegacyFinancialApiRoute()` before normal handlers. `/api/dipay/callback`, `POST /api/dipay/invoices`, and invoice status GET are explicitly blocked with HTTP 410 `LEGACY_FEATURE_DISABLED`; the DPay base/callback constants remain in source, but no active invoice/payment handler is reachable through those paths.

The deployed script still contains `GET /api/admin/koin/batches`, which reads `koin_policy_batches` (read-only). Owner login code reads `OWNER_USERNAME` and `OWNER_PASSWORD` and returns HTTP 503 `CONTROL_LOGIN_NOT_CONFIGURED` when they are absent. The active version binding inventory has no Owner secret names. The deployed source has no fail-closed Koin schema gate for migrations 0030/0031/0032/0033/0040. This is production-source evidence; no endpoint was mutated or invoked with credentials.


## Run 558 — source and production parity audit

Source-level API inventory from main `242fe223` is recorded in [Run 558 evidence](evidence/run558-source-and-production-parity-audit-20261227.md). The active Worker routes are grouped into public health/config/market; Member auth/profile/notifications/Koin; Admin users/invites/audit/Koin; and Owner login/bootstrap/admin-management/system/audit. Server session cookies determine user identity; Koin role checks are enforced in `handleKoinRequest()`. Legacy payment, Dipay, money-movement and MOU API routes are centrally retired with HTTP 410. External-consumer/CORS/rate-limit details remain BELUM DIKETAHUI. Owner direct credentials/bootstrap key are not bound in production.


## Run 563 — deployed-v89 API/config parity

- Current main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`, `GET /api/config` lines 642–651, advertises `maximumPerRound: 50000`, `minimumPerRound: 100`, initial provisioning 0, Admin manual provisioning, closed-loop true, Top Up disabled, and total multiplier 1.85–1.95 including stake.
- Deployed-v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`, lines 474–483, advertises `maximumPerRound: 100000`.
- Current-main `src/koin-engine.js` uses a 50,000 Koin maximum and returns 410 `LEGACY_FEATURE_DISABLED` for `GET /api/admin/koin/batches`. Deployed v89 `src/koin-engine.js` uses a 100,000 Koin maximum and still reads the batch table on that GET route. No claim is made that a fresh live HTTP request succeeded in this run.
- Cloudflare confirms v89 at 100% traffic. GitHub Biner CI/deployment run #1232 is SUCCESS on the deployed source commit. Direct web-reader retrieval of current `/api/config` and `/api/health` was inaccessible at the tool layer; live current response status/body remains **BELUM DIKETAHUI**. Prior Run 546 live config evidence reported 100,000.
- Current API contract and deployed route source therefore have a confirmed source/deployment parity gap. External consumers of the legacy Admin batch GET remain **BELUM DIKETAHUI**.
- Evidence: `evidence/run563-api-config-production-parity-and-deployed-v89-route-inventory-20261228.md`.


## Run 565 — market endpoint ownership

- Current-main `GET /api/market` returns `marketData()`; `GET /api/market?symbol=...&interval=...` is consumed by the legacy trade workspace only (current `src/ui.js` around line 3844).
- Koin Member home and Arena render four Market Reference placeholders and do not call this endpoint. The Koin page's chart/timeframe/loading/stale/error states are not wired.
- The legacy module is identical in deployed-v89 and current main, but its supported assets/intervals do not match the approved Koin contract (PAXG proxy instead of direct XAU/USD, no EUR/USD, no 30m).
- No external consumer inventory for `/api/market` is complete; external consumers remain **BELUM DIKETAHUI**.


## Run 566 — current-main round pause and retired batch API source proof (2026-12-28T01:32:31+07:00 Asia/Jakarta)

- Current-main `src/koin-engine.js` blob: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- `startRound` inserts a round with an SQL `WHERE EXISTS` predicate against `koin_policy_control.singleton_id=1 AND is_paused=0` (lines 262–270). A zero-row insert re-reads the control and returns a fail-closed pause/control error. This is the atomic GLOBAL pause protection already present in current main; no PR #103 cherry-pick or merge was attempted.
- Current main `GET /api/admin/koin/batches` returns HTTP 410 with `LEGACY_FEATURE_DISABLED` (lines 519–520).
- Current main sets maximum stake to 50,000.00 Koin (line 198) and profit component to 85–95 inclusive (lines 187–188).
- These are current-main source facts, not production acceptance. The deployed Worker remains v89; Run 563 evidence maps v89 to historical source that retains the 100,000.00 ceiling, lacks the atomic pause predicate and still serves a read-only batch listing. Production API/source parity remains NO-GO.
- Evidence: [Run 566](evidence/run566-owner-qa-assertion-repair-and-production-d1-recheck-20261228.md).


## Run 566 — current-main session-owned Koin identity and role routing

- Current-main `src/index.js` `currentUser()` hashes the selected session cookie and resolves `users.id` through `sessions.user_id`; it requires an unexpired session and ACTIVE user. Owner sessions additionally require the singleton `owner_guard` row and exactly one Owner identity (lines 82–99).
- `requireKoinAdminUser()` resolves the Admin session first, then the Owner session (lines 107–112). The route dispatcher selects the Admin/Owner/Member cookie and passes the server-derived user to `handleKoinRequest` (lines 770–778).
- Current-main `handleKoinRequest()` enforces Admin/Owner roles for `/api/admin/koin/*` and Member role for `/api/koin/*` (lines 531–542).
- Current-main `validateRoundInput()` accepts symbol, direction, duration and stake only; `startRound()` binds `user.id` from the server session into the round lookup and INSERT. It does not use a client-supplied `user_id`.
- This closes the current-main source question about session-derived Member identity. It does not prove deployed-v89 parity or Admin–Member assignment isolation. Production still lacks `auth_epoch` and `admin_user_assignments`; the Owner/Admin QA candidate remains unaccepted.
- Evidence source blobs: `src/index.js` `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.



## Run 575 current-main Koin route ownership supplement (2026-12-28T09:37:59+07:00 Asia/Jakarta)

- `handleKoinRequest()` obtains the actor through the existing server-side `requireUser()` session resolver. Member Koin routes require role `user`; `memberHandler()` receives the session user and uses its `id` for account, rounds, ledger and create-round operations. The Member create-round request has no user_id field; `tests/member-koin-ui.test.mjs` asserts session-derived identity and no client user ID.
- `GET /api/koin/account`, `GET/POST /api/koin/rounds`, `GET /api/koin/rounds/:id`, `GET /api/koin/ledger`, and policy/config reads are session-scoped. Local D1 integration tests include A/B member tampering attempts for account, round list and ledger list; the separate Gate0 isolation test uses a mocked DB.
- Admin Koin endpoints route through `adminHandler()` and current main allows session roles `admin` and `owner`. Manual provision uses `POST /api/admin/koin/accounts/:userId/provision` with amount, reason and idempotency key; policy and pause writes use immutable versions/audit. Candidate PR #170 changes the Koin Admin guard to Admin-only. The final ZIP does not explicitly define whether Owner may use Admin Koin APIs: **BELUM DIKETAHUI**; do not infer or change this boundary without a contract.
- `GET /api/market` is a separate visual-data endpoint; authenticated Member refresh does not call it. No Top Up endpoint is exposed in current main; Top Up is disabled in Member UI/config. Current-main `GET /api/admin/koin/batches` is decommissioned, but production v89 still has a legacy batch-list read endpoint per the deployed-source audit.
- External consumers of the Koin endpoints and exact rate-limit/retry behavior for every endpoint remain BELUM DIKETAHUI.


# Run 577 — API endpoint, owner/role, external-consumer and schema completeness

- Timestamp: 2026-12-28T11:22:04+07:00 Asia/Jakarta
- Task ID: `G0-577-API-ENDPOINT-OWNER-ROLE-EXTERNAL-CONSUMER-AND-SCHEMA-COMPLETENESS-001`
- Authority reopened and verified: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; `unzip -t` PASS.
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this run: `cbf308651d92bfed590af5e152427b36f5f18766`.
- Active Worker: `biner`, version 89, 100% traffic; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration history ends at `0028`.
- Mode: source inspection and production SELECT-only metadata; no API request that can trigger Koin settlement was sent.

## Source and deployed API comparison

The deployed Worker source was read from Cloudflare's script content endpoint and its embedded source map. The map contains `src/index.js`, `src/koin-engine.js`, `src/ui.js` and `src/market-data.js`.

Current-main source blobs:
- `src/index.js`: `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`
- `src/koin-engine.js`: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`
- `src/ui.js`: `bb73f7d4692acde9a56854ede8ba950310c8e3b9`
- `src/market-data.js`: `d6913319fcdf4268022f8ef6cee02b157f24fc43`

The active v89 source is not the current-main source:
- Deployed `koin-engine.js` still has a 100,000.00 Koin maximum, legacy `*.vxc` symbol allowlist, no atomic `WHERE EXISTS (... koin_policy_control ... is_paused=0)` round-create predicate, and a live `GET /api/admin/koin/batches` read handler.
- Current main has a 50,000.00 Koin maximum, the four approved symbols, atomic GLOBAL pause predicate and HTTP 410 `LEGACY_FEATURE_DISABLED` for the batch-list route.
- Deployed `index.js` currentUser session lookup lacks the current-main Owner singleton/owner_guard check; current main checks owner_guard and exactly one Owner. Current main also has `requireKoinAdminUser()` to resolve Admin or Owner sessions for Koin Admin routes; v89 uses the older Admin-cookie dispatch.
- Deployed `ui.js` differs from current main; deployed `market-data.js` matches the current-main module exactly. This is source/deployment evidence, not a live endpoint response.
- The public web reader could not retrieve `/`, `/api/config` or `/api/health`; no HTTP status is inferred from that failure.

## Current-main endpoint inventory

### Public and authentication
- `GET /api/health`, `GET /api/config`, `GET /api/market`.
- `GET /api/auth/google/start`, `GET /api/auth/google/callback`.
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`; `GET /api/auth/me`.
- `GET/POST /api/admin/login`, `POST /api/admin/logout`.
- `GET/POST /api/owner/login`, `POST /api/owner/logout`, `POST /api/owner/bootstrap`.
- `PATCH /api/profile`, `POST /api/profile/password`; `GET/POST /api/notifications`.

### Admin and Owner
- Admin: `GET /api/admin/users`, `POST /api/admin/users/:id/status`, `GET/POST /api/admin/invites`, `GET /api/admin/audit`.
- Owner: `GET/POST /api/owner/admins`, `DELETE /api/owner/admins/:id`, `GET/POST /api/owner/system`, `GET /api/owner/audit`.

### Koin Member
- `GET /api/koin/policy`, `GET /api/koin/account`.
- `POST /api/koin/rounds`, `GET /api/koin/rounds?status=all|active|finished`, `GET /api/koin/rounds/:id`.
- `GET /api/koin/ledger?limit=1..100`.

### Koin Admin
- `GET /api/admin/koin/overview`, `GET /api/admin/koin/policies`.
- `POST /api/admin/koin/policies/global`, `POST /api/admin/koin/policies/per-user`, `POST /api/admin/koin/pause`.
- `POST /api/admin/koin/accounts/:userId/provision`, `GET /api/admin/koin/accounts/:userId`, `GET /api/admin/koin/audit?limit=1..300`.
- `GET /api/admin/koin/batches` returns HTTP 410 in current main; deployed v89 still returns the legacy batch listing.

### Retired legacy API surface
The current-main legacy gate returns HTTP 410 `LEGACY_FEATURE_DISABLED` for wallet, transaction, deposit, withdrawal, exchange, trading, old Admin/Owner financial routes, Dipay callback/invoice/status routes and MOU routes. `GET /api/market` with `symbol` or `rates` query parameters is also gated; the bare public snapshot is not the approved Koin four-symbol feed. No Top Up API is exposed.

## Auth, owner enforcement and request ownership

- Current-main `currentUser()` hashes the selected HttpOnly session cookie, resolves `sessions.user_id`, requires an unexpired session and ACTIVE user, and for Owner requires the singleton `owner_guard` row plus exactly one Owner identity.
- `requireKoinAdminUser()` tries the Admin cookie then the Owner cookie. `handleKoinRequest()` permits `admin|owner` for `/api/admin/koin/*` and only `user` for `/api/koin/*`. Whether Owner should have Koin Admin permission is not expressly settled by the final ZIP; current main and the unmerged Admin-only candidate differ. Record **BELUM DIKETAHUI**.
- Member account, round, detail and ledger queries bind `user.id` from the server session. Round create accepts no client `user_id`; it binds the session user ID. Current-main A/B mocked isolation tests reject foreign `user_id` query influence. Production has no Koin rows, so live A/B acceptance remains unavailable.
- `POST /api/owner/bootstrap` is present in current main and uses a Member/Owner session plus bootstrap-key checks. Production v89 does not have current-main Owner guard enforcement; production Owner credentials/bootstrap bindings remain absent in prior active-binding evidence.

## Request and response contract observed in current main

- `POST /api/koin/rounds`: body fields `symbol`, `direction` (NAIK/TURUN; UP/DOWN aliases), `durationSeconds|duration`, `stake|amount|koin`; requires `Idempotency-Key` (16–128 valid characters). Response: `round`, `account`, and `replayed` on replay.
- `GET /api/koin/policy`: returns `configured`, `paused`, and effective policy scope/winrate/version when configured.
- `GET /api/koin/account`: returns account summary and round statistics.
- `GET /api/koin/rounds`: accepts `status=all|active|finished`, returns up to 100 session-owned rounds. Detail returns 404 `ROUND_NOT_FOUND` for a foreign/missing round.
- `GET /api/koin/ledger`: returns session-owned ledger rows; limit 1–100.
- Global/Per User policy writes accept `targetWinrate|winrate`, optional `enabled`, `effectiveAt`, `expiresAt`, and `reason`; Per User additionally accepts `userId|targetUserId`. Idempotency is header-based. Payout/multiplier/distribution/batch fields are rejected with `UNSUPPORTED_POLICY_FIELD`.
- Pause accepts `paused` and `reason`; provisioning accepts `amountKoin|amount` and `reason`, with the Member UUID in the path and an idempotency header.
- Observed Koin error codes include `INVALID_SYMBOL`, `INVALID_DIRECTION`, `INVALID_DURATION`, `KOIN_STAKE_OUT_OF_RANGE`, `MISSING_IDEMPOTENCY_KEY`, `INVALID_IDEMPOTENCY_KEY`, `IDEMPOTENCY_KEY_REUSED`, `KOIN_POLICY_PAUSED`, `KOIN_POLICY_NOT_CONFIGURED`, `KOIN_ACCOUNT_NOT_PROVISIONED`, `INSUFFICIENT_KOIN`, `TARGET_USER_NOT_VERIFIED`, `TARGET_USER_NOT_FOUND`, `PROVISION_REASON_REQUIRED`, `POLICY_REASON_REQUIRED`, `UNSUPPORTED_POLICY_FIELD`, `POLICY_REQUEST_REPLAY`, `ROUND_NOT_FOUND`, `INVALID_ROUND_FILTER`, `INVALID_LIMIT`, `FORBIDDEN`, `UNAUTHENTICATED` and generic `KOIN_REQUEST_FAILED`.

## Rate limit, retry, CORS and side effects

- Register/login/control-login/Owner-bootstrap use the auth attempt limiter (8 attempts in a 15-minute window; IP and/or identifier/user keys). Koin Member/Admin handlers have no explicit per-route rate limiter in current-main source. Cloudflare edge rate-limit/WAF policy for these paths is **BELUM DIKETAHUI**.
- UI `api()` sends same-origin credentials and optional Idempotency-Key, but has no automatic retry/timeout logic. Koin write idempotency is the retry/dedup mechanism.
- Non-safe methods reject a mismatched Origin or `Sec-Fetch-Site: cross-site` with HTTP 403 `CROSS_ORIGIN_FORBIDDEN`. No explicit API CORS allowlist or OPTIONS contract was found; preflight behavior is **BELUM DIKETAHUI**.
- Important: `GET /api/koin/account`, `GET /api/koin/rounds`, `GET /api/koin/rounds/:id`, `GET /api/koin/ledger` and `GET /api/admin/koin/overview` call `settleDueRounds()`. They can write settlement/account/ledger rows when due rounds exist. They were not invoked against production during Gate 0.

## External consumers

Repository UI references were found for the Koin Member and Admin endpoints. A complete external-consumer registry (mobile clients, integrations, partner services, scripts outside this repository) is **BELUM DIKETAHUI**. GitHub code search did not return a usable consumer inventory; absence of search results is not proof that no consumers exist.

## Production D1 SELECT-only snapshot

- Applied migrations: 28 rows, latest `0028`.
- Users: 16 total; role/status counts: 1 Admin/CLOSED, 4 Member/ACTIVE, 11 Member/CLOSED; no Owner.
- `owner_guard`: 0 rows; `admin_user_assignments` table absent; `users.auth_epoch` absent.
- `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: all 0 rows.
- `koin_policy_control` and `system_control`: 1 row each; active Global policy: 0 rows.
- `koin_rounds.symbol` CHECK retains legacy `*.vxc` symbols. Stake trigger remains 100.00–100,000.00 Koin. Batch table has only a no-delete trigger; no INSERT/UPDATE retirement guards are present. Existing policy/round triggers reject new non-PROBABILITY use, but compatibility batch schema remains.
- Every successful metadata SELECT reported `rows_written=0` and `changed_db=false`.

## Gate 0 decision

API inventory: **PARTIAL**. Source-level current-main routes and request/response behavior are mapped; the deployed v89 parity gap, Owner/Admin policy boundary, external-consumer inventory, edge rate limits and OPTIONS/preflight behavior remain unresolved. Production API acceptance is **NO-GO**.


## Run 580 — candidate Owner/Admin Koin API role verification (2026-12-28T14:27:16+07:00 Asia/Jakarta)

- Current-main API authorization remains Admin-or-Owner for `/api/admin/koin/*`; Member routes derive identity from the authenticated server session.
- Candidate PR #170 narrows Koin Admin APIs to Admin-only and returns HTTP 403 `OWNER_ADMIN_OPERATIONS_FORBIDDEN` for Owner. The restored-production-D1 HTTP integration test passed on exact candidate HEAD `26a5e2d794c236d263461ad9bebb7f28ee4c2905`: Owner overview 403, managed Admin overview 200, Admin A/B assignment and resource isolation pass.
- This is candidate QA evidence only. The product authority does not explicitly settle Owner access to Koin policy/provisioning endpoints; status remains **BELUM DIKETAHUI**. No current-main or production API behavior was changed.
- Exact-head CI #52242249337 passed the dedicated Owner/Admin/Global 50.00% local-D1 acceptance; restore #52242249464 passed the full 498/498 suite. Production remains v89 / D1 0028 and does not contain the candidate behavior.
- Evidence: `evidence/run580-owner-koin-role-boundary-and-exact-head-restore-acceptance-20261228.md`.


## Run 581 — external consumers, edge rate-limit/WAF and OPTIONS/preflight recheck (2026-12-28T15:29:24+07:00 Asia/Jakarta)

- Reopened and SHA-verified the authoritative ZIP; main HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD `8d57ad23525a579a28e1c87f2e9208739121df53`; Worker biner v89 / 100%; D1 biner-db migration 0028.
- Cloudflare account inventory: 15 Worker scripts. Only `biner` and `biner-qa` contained the production domain / Koin API strings; the other 13 had zero matches. `biner-qa` has callback URI constants but zero direct outbound fetch calls to `https://biner.my.id`. No service binding to another Worker is surfaced by the biner architecture diagram.
- Cloudflare API Gateway discovery: 0 discovered operations; zone Access rules: 0. GitHub global search found only domain-list dataset references, not application clients. External browser/mobile/partner consumers outside this account/repository remain **BELUM DIKETAHUI**.
- Edge Rulesets: managed Free WAF v95, managed response firewall v2, DDoS L7 v3600, normalization v6, and zone `http_ratelimit` v1. The sole rate-limit rule is a leaked-credential check (5/10s, 10s mitigation, IP + colo); it is not a Koin endpoint quota. No custom request-firewall entrypoint or account-level rate-limit entrypoint was found. Legacy `/rate_limits` API is deprecated (410).
- Current-main `src/koin-engine.js` has idempotency/deduplication but no Koin per-route limiter. Current-main `src/index.js` has an Origin / `Sec-Fetch-Site` write guard for POST/PUT/PATCH/DELETE but no OPTIONS handler or Access-Control-Allow headers; fallback is 404 when not globally paused. Deployed v89 content scan found no explicit OPTIONS handler, no CORS allow headers and no same-origin write guard.
- Live OPTIONS probes for four API paths failed before HTTP because this execution environment could not resolve `biner.my.id` (curl exit 6); web retrieval also failed. Live status and response headers remain **BELUM DIKETAHUI**.
- Production impact: public/auth pages NO; Worker NO; D1 NO; balances NO; ledger NO; rounds NO; settlements NO; users NO; secrets/bindings/domain/traffic NO. No side-effecting Koin GET was called. Docs-only run; no application tests rerun.
- Evidence: `docs/gate0/evidence/run581-external-consumer-edge-rate-limit-and-options-preflight-20261228.md`.
- API inventory remains PARTIAL / NO-GO; overall Gate 0 remains NO-GO.

## Run 584 — current-main and deployed-v89 API/security parity (2026-12-28T18:26:22+07:00 Asia/Jakarta)

- Reopened exact authority ZIP; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; embedded manifest 64/64 hashes PASS.
- Main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD `ebc5a5e008a0360cb705a6268eb851df771270a3`. Current source blobs: `src/index.js` `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- Direct Cloudflare Script Content v2 capture of active Worker v89: 2,571,499 bytes; response SHA-256 `f0fb0c319998e65040874e7c47c3a8f2892542c308627129b2585c0f6a651ee4`. This is the raw content/v2 response hash, not a per-module hash.
- Deployed v89 `currentUser()` does not check `owner_guard` or singleton Owner count. Deployed bundle has no `auth_epoch`, no `admin_user_assignments`, no `CROSS_ORIGIN_FORBIDDEN`, no `Sec-Fetch-Site` guard, no explicit OPTIONS handler and no `Access-Control-Allow-*` header. It contains Owner bootstrap code/owner_guard references, but the session lookup does not enforce the guard.
- Active version metadata exposes binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner direct credential/bootstrap binding names are absent. No secret values were read.
- Current main has the Origin / Fetch Metadata check for unsafe methods, but also has no OPTIONS handler or CORS allowlist. Its `CORS_HEADERS` constant contains security headers only.
- Full current-main route list is in the Run 584 evidence file. Member identity remains session-derived; no Member Koin request supplies the account owner as a client `user_id`. Current-main Koin Admin accepts Admin/Owner; product authority does not expressly settle Owner Koin permission, so this remains **BELUM DIKETAHUI**.
- GET routes `/api/koin/account`, `/api/koin/rounds`, `/api/koin/rounds/{uuid}`, `/api/koin/ledger`, and `/api/admin/koin/overview` invoke `settleDueRounds()` and may write settlement/account/ledger state. This side effect is documented for any external consumer.
- No dedicated Koin route limiter was found in current main. Auth registration/login limiting exists; Cloudflare's existing leaked-credential edge rule is not a Koin route quota. Automatic Koin client retry/timeout is not present.
- GitHub exact route/domain consumer searches returned no indexed matches. Worker architecture/account inventory did not identify a named external Worker consumer. External browser/mobile/partner clients outside known resources remain **BELUM DIKETAHUI**.
- Live web retrieval of public health/config/root endpoints failed at the retrieval layer; live HTTP/OPTIONS response status and headers remain **BELUM DIKETAHUI**.
- Production D1 read-only schema check reconfirmed migration 0028. Legacy `.vxc` symbol CHECK and 100,000.00 stake trigger remain; batch compatibility schema remains, while policy/round triggers reject new non-PROBABILITY use. Query metadata: `rowsWritten=0`, `changed_db=false`.
- Audit branch CI #4656 / run `52277756541` passed exact audit HEAD: 441 tests passed, 0 failed, 0 skipped; deployment job SKIPPED.
- Evidence: `docs/gate0/evidence/run584-api-external-consumer-options-and-route-security-completeness-20261228.md`.
- API inventory remains **PARTIAL / NO-GO** because deployed-v89 parity, rate limit, Owner boundary, external consumers and live OPTIONS/HTTP evidence remain open.


## Run 585 — deployed-v89 Owner session and unsafe-method parity (2026-12-28T19:31:55+07:00 Asia/Jakarta)

- Pinned active v89 source to deployment run #1232 / commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. Deployed `currentUser()` at `src/index.js:82-92` checks session hash, expiry and ACTIVE user only; it does not enforce `owner_guard` or singleton Owner count. Current main `src/index.js:82-100` enforces both.
- Deployed v89 has no Origin/Fetch Metadata unsafe-method guard or `CROSS_ORIGIN_FORBIDDEN`. Current main `src/index.js:604-612` rejects mismatched Origin or `Sec-Fetch-Site: cross-site` on POST/PUT/PATCH/DELETE.
- v89 and current main Koin settlement source both write `win_profit_percent` and `total_multiplier_bp` at `src/koin-engine.js:163-181`; payout schema is not the source of this run's Owner/API parity difference.
- Added audit-only local-D1 integration test `tests/gate0-v89-owner-session-guard-api-parity.test.mjs` (commit `708c9cc3a48535fbd7381e57c422e5a9ca5fe2ab`). It pins v89 and main commits, applies only D1 0028 locally, seeds a synthetic unguarded Owner, and checks the expected v89 200/404 versus main 401/403 results. Test execution is PENDING CI; do not count it as passed.
- External consumers and live HTTP/OPTIONS evidence remain BELUM DIKETAHUI. API inventory remains PARTIAL / NO-GO.


## Run 587 — Owner/Admin route authorization parity (2026-12-28T21:36:06.945+07:00 WIB)

- Current-main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`: `requireKoinAdminUser()` accepts Admin and Owner sessions for Koin Admin endpoints. This conflicts with the active Admin Winrate specification's Admin authorization requirement for policy updates.
- PR #170 candidate `src/index.js` blob `e584da7f6ae3bac650e90fda47b5b60d29b9c6b4`: Admin-only Koin operations; Owner session is explicitly rejected with 403 `OWNER_ADMIN_OPERATIONS_FORBIDDEN`. Owner Admin-account lifecycle endpoints remain separate.
- Deployed Worker v89 is pinned to source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` and lacks the current-main Owner singleton guard and unsafe-method Origin/Fetch Metadata guard. Run 586 isolated D1 0028 regression CI now passes 442/442, confirming v89 versus current-main behavior.
- Production Owner/active Admin = 0; Owner credential/bootstrap secret names absent. PR #170 remains Draft/unmerged with zero formal reviews. API authorization/release parity remains NO-GO.

## Run 592 — current Koin market API boundary (2026-12-28T19:42:20.145Z)

- Current-main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`: `loadMemberKoinData()` requests only `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds?status=all`, and optional `/api/koin/ledger?limit=100`. It does not request market quotes.
- The existing `GET /api/market` route in `src/index.js` is legacy market functionality and is not wired into Koin Member. `src/koin-engine.js` has no market-data dependency; outcome remains independent of Market Reference.
- Koin Home and Arena still render unavailable-feed placeholders. No Koin market refresh, stale handling, disconnect/reconnect, rate-limit handling or fallback endpoint is implemented.

## Run 593 — Market endpoint separation and disclosure API boundary (2026-12-29)

- Existing `GET /api/market` calls `getLiveMarketSnapshot()` from `src/market-data.js`; this is a legacy market snapshot (Kraken/Binance/CoinGecko) for PAXG/BTC/ETH/BNB/SOL/XRP/USDT, not the Koin Arena's four-symbol feed.
- Legacy `getLiveTradeMarketData` supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD only. It does not implement the required Koin XAU/USD + EUR/USD mapping. GOLD uses a PAXG proxy, which is not XAU/USD.
- No BINER Worker endpoint currently proxies Biquote quotes/OHLC for the Koin Arena. Koin UI explicitly shows the feed as unavailable; no live feed integration is claimed.
- Biquote public read endpoints are documented as `GET /api/{symbol}`, `GET /api/{symbol}/ohlc`, `GET /api/active`, and SignalR `/hubs/tick`. This is an external provider contract, not an existing BINER API. Upstream display rights and a no-SLA availability policy remain unresolved.
- The exact Member disclosure is source-rendered inside the single preview/confirm sheet before the confirm action and is asserted by `tests/member-koin-ui.test.mjs`; this is not an API endpoint or server-side authorization control.

## Run 598 — API external consumers, idempotency and recovery recheck (2026-12-29T08:27:36+07:00 Asia/Jakarta)

- Current-main source blobs rechecked: `src/index.js` `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`; `src/ui.js` `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.
- Koin Member routes: GET policy/account/rounds/round-detail/ledger; POST rounds. Admin routes: GET overview/policies/account/audit/batches; POST global/per-user policy, pause and manual provisioning. `/api/admin/koin/batches` is HTTP 410. Member ownership is derived from the server session; query `user_id` tampering is covered by the current-main D1 integration test. Current main still accepts Owner sessions for Koin Admin endpoints; PR #170 candidate Admin-only behavior remains unmerged/unreviewed.
- `Idempotency-Key` is required, 16–128 characters. Same user/key/same payload replays the original round; same key/different payload returns 409. Policy, pause and provisioning writes also use request IDs/idempotency constraints. Member UI keeps pending key/payload in sessionStorage and polls every 2 seconds while active / 30 seconds idle, but has no automatic retry, timeout or backoff; there is no dedicated lookup-by-idempotency-key endpoint.
- GET account, rounds, round detail, ledger and Admin overview call `settleDueRounds()`; these GET endpoints can write due-round settlement/account/ledger state. Settlement selects at most 100 due RUNNING rounds and conditionally transitions only RUNNING rows to SETTLED. The D1 integration test verifies transient write failure, concurrent exactly-once settlement, retry no-op and ledger reconciliation.
- Production v89's pinned source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` and current main both catch/log the scheduled settlement rejection inside `ctx.waitUntil(...catch(...))`, which makes the tracked promise resolve. The audit branch already contains the candidate await/log/rethrow fix (source commit `33423c54b4bf0ca0f0f4f8d308cefba0a92d3e8c`) and static regression assertion (test commit `af2b795e77bb8921d6e2046bf5cca7a8f5a98592`). This run added runtime success/failure tests in commit `88ba55a7acd193cdd907030af6e97e88414ae54c`; exact-head CI #52425326775 was IN_PROGRESS at evidence capture.
- Cloudflare architecture discovery found no named incoming Worker service binding or Queue consumer; GitHub repository search did not return an indexed application-client inventory. External browser/mobile/partner consumers outside connected resources remain BELUM DIKETAHUI.
- Current main has an Origin / `Sec-Fetch-Site` guard for unsafe methods but no explicit OPTIONS handler or Access-Control-Allow headers. No Koin per-route rate limiter is present. Live public HTTP status/header behavior remains BELUM DIKETAHUI.
- D1 migration ledger rechecked read-only: latest applied migration 0028; no DML/DDL/migration; rowsWritten=0.
- Evidence: `evidence/run598-api-external-consumer-and-recovery-inventory-20261229.md`. API inventory remains PARTIAL / NO-GO.


## Run 599 — deployed v89 scheduled recovery and external HTTP/OPTIONS acceptance

- Direct read-only Cloudflare Worker Script download verified active v89 `index.js` is 1,204,895 bytes with SHA-256 `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`, matching the pinned v89 artifact digest.
- Deployed v89, current main and PR #170 pre-run candidate use `ctx.waitUntil(settleDueRounds(env).catch(logError))`; the catch logs but does not rethrow. A D1 scan rejection is therefore swallowed.
- Audit branch already has the await/log/rethrow correction and runtime tests. Exact audit-head CI #4834 / run `52433741003` passed 444/444 with deployment skipped.
- PR #170 QA branch now contains the same correction and runtime regression tests in commit `53d836b6ba83bbe3d2448acc247f0fab680fc382`. Exact-head CI #4835, restore #957 and G0-537 #34 are queued; no PASS is claimed yet.
- Cloudflare architecture scan found no named incoming service binding/Queue consumer. External browser/mobile/partner consumers remain BELUM DIKETAHUI.
- Web-reader and local curl attempts could not retrieve live HTTP/OPTIONS responses; the web reader returned an access error and the container DNS resolver could not resolve `biner.my.id` (HTTP 000). No outage is inferred; live HTTP/OPTIONS remains BELUM DIKETAHUI.
- API inventory remains PARTIAL / NO-GO.


### Run 599 Browser Run live HTTP/OPTIONS follow-up (2026-12-29T10:38:41+07:00 Asia/Jakarta)

- Direct Browser Run GET smoke results: `/`, `/admin/login`, `/owner/login`, `/api/health`, `/api/config`, and `/api/market` returned HTTP 200.
- Unauthenticated GETs to `/api/koin/account`, `/api/koin/rounds`, `/api/admin/koin/overview`, and `/api/admin/koin/batches` returned HTTP 401. This confirms the unauthenticated boundary only; no member/admin data was read.
- Explicit OPTIONS with `Origin: https://example.test` returned HTTP 404 for `/api/koin/rounds` (requested POST) and `/api/admin/koin/overview` (requested GET). No `Access-Control-Allow-Origin/Methods/Headers` response headers were present.
- A second Browser Run batch was rate-limited (HTTP 429, Cloudflare code 2001; wait 20 seconds). No retry was sent. `/api/koin/policy`, `/api/koin/ledger`, and additional OPTIONS cases remain BELUM DIKETAHUI.
- The live route probe closes the sampled GET status gap but confirms no OPTIONS/CORS preflight support for the two tested API routes. API inventory remains PARTIAL / NO-GO.


### Run 599 Browser Run expanded OPTIONS matrix (2026-12-29T10:39:23+07:00 Asia/Jakarta)

- A follow-up Browser Run tested explicit `OPTIONS` on 11 live endpoints: `/api/health`, `/api/config`, `/api/market`, `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds`, `/api/koin/ledger`, `/api/admin/koin/overview`, `/api/admin/koin/policies`, `/api/admin/koin/policies/global`, and `/api/admin/koin/pause`.
- All 11 returned HTTP 404. No `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, or `Access-Control-Allow-Headers` headers were returned.
- The earlier live GET sample returned 200 for public/auth and public API routes, and 401 for unauthenticated Koin/Admin data routes. The 404 results are specific to OPTIONS, not GET availability.
- External cross-origin browser clients cannot complete these sampled preflights. Same-origin app operation is not disproven; external client inventory remains BELUM DIKETAHUI. API inventory remains PARTIAL / NO-GO.

## Run 600 — same-origin client and OPTIONS boundary (2026-12-29T11:27:18+07:00 Asia/Jakarta)

- PR #170 exact candidate HEAD `53d836b6ba83bbe3d2448acc247f0fab680fc382` passed Biner CI #4835, snapshot restore #957 and G0-537 QA #34; no deployment job ran.
- Candidate UI helper `src/ui.js:3817` calls `fetch(path, ... credentials:'include')`; sampled Koin calls use relative `/api/koin/...` paths (e.g. lines 4913–5004). This is a same-origin browser-client pattern.
- Candidate Worker `src/index.js:16–24` names a security-header object `CORS_HEADERS`, but it contains no `Access-Control-Allow-*` headers. The unsafe-method Origin / `Sec-Fetch-Site` guard is at lines 732–740. There is no explicit OPTIONS handler; unmatched API routes return 404 at line 1330.
- Run 599's live Browser Run tested OPTIONS on 11 endpoints; all returned 404 without Access-Control-Allow-Origin/Methods/Headers. Same-origin UI operation is not disproven because its requests are relative same-origin fetches. Cross-origin preflight is unsupported on the sampled API surface. Whether any external browser/mobile/partner client requires CORS remains **BELUM DIKETAHUI**; no approved external-origin allowlist is documented. Do not infer that CORS should be widened.
- Cloudflare architecture discovery found no named incoming Worker service binding or Queue consumer. This does not prove the absence of external browser/mobile clients. API inventory remains **PARTIAL / NO-GO** until external consumers and their method/auth contracts are evidenced.


## Run 605 Top Up endpoint boundary

- No active Top Up route is present in the current Worker entry source src/index.js.
- The active Member Log UI only renders a disabled “Segera Hadir” CTA; it does not submit a request or mutate the ledger.
- Existing regression coverage verifies that Dipay and money-movement routes are rejected by the central retirement guard. Exact-head candidate rerun is pending.
- A complete route-by-route external consumer inventory remains open; this note is limited to the Top Up boundary.



## Run 606 — legacy financial API retirement guard

- Current main source `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`, lines 574–615, defines `LEGACY_DISABLED_API_ROUTES` and `isLegacyFinancialApiRoute()`.
- The central guard covers legacy wallet/transactions, deposit/withdrawal, exchange, trading positions/open/close, legacy Admin/Owner money routes, Dipay callback/invoice/status, and related proof/approval endpoints. `routeApi()` returns HTTP 410 with `LEGACY_FEATURE_DISABLED` before route handling.
- Unsafe cross-origin POST/PUT/PATCH/DELETE requests are rejected with HTTP 403 `CROSS_ORIGIN_FORBIDDEN` at lines 607–612. There is no explicit OPTIONS handler; prior live OPTIONS matrix returned 404 on 11 sampled endpoints.
- This confirms source-level retirement of the legacy money route family on current main. It does not prove full deployed-v89 parity or identify every external consumer. External browser/mobile/partner consumers remain **BELUM DIKETAHUI**; API inventory remains **PARTIAL / NO-GO**.


## Run 625 — Market Reference endpoint separation

- Current-main src/index.js imports getLiveMarketSnapshot from src/market-data.js at line 3 and exposes GET /api/market at line 653. The route returns the generic legacy market snapshot; it is not a Koin-specific market endpoint.
- src/market-data.js current-main blob d6913319fcdf4268022f8ef6cee02b157f24fc43 uses Binance, Kraken and CoinGecko for PAXG, BTC, ETH, BNB, SOL and XRP. Its chart interval map includes 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M. This does not match the Koin contract of BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and 1m, 5m, 15m, 30m, 1H.
- Current Koin Member UI renderers at src/ui.js lines 5060–5114 do not call GET /api/market and show a feed-unavailable placeholder. The generic route is used by the legacy trade view, which is excluded from the Member-user route allowlist at src/ui.js line 5351.
- Run 625 verified Biquote's separate public GET API from the correct documented base URL. No Koin market endpoint was added and no current Worker/API behavior changed. External consumer inventory remains BELUM DIKETAHUI.

Evidence: docs/gate0/evidence/run625-live-production-d1-and-market-api-acceptance-20261230.md.


## Run 628 Market endpoint clarification — candidate source

- Candidate `src/index.js:710–717` marks `GET /api/market?symbol=…` and `GET /api/market?rates=…` as legacy financial API routes; `routeApi` returns HTTP 410 `LEGACY_FEATURE_DISABLED` for those query variants.
- Plain `GET /api/market` is handled at `src/index.js:785–793` and returns the generic `getLiveMarketSnapshot()` result without Koin-specific symbol/timeframe mapping.
- Candidate `src/ui.js:3844` still contains a legacy trade-page query call, while `loadMemberKoinData()` at `src/ui.js:4908–4915` never calls the market endpoint.
- Therefore the current public market snapshot endpoint is not an implemented Koin Market Reference API. Koin quote/chart states remain placeholders. No endpoint or code was changed.

## Run 634 — current-main route and session ownership reconciliation (2026-12-30T17:28:17+07:00 Asia/Jakarta)

- Reopened current main at 41f0116a1629fdaedbdd035d454d587c6a737f7c; source blobs: src/index.js c2cd7b2ba170b2858e347dc96e1bc340ec1b2735 and src/koin-engine.js 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4.
- Full active method/path map is recorded in evidence/run634-api-inventory-owner-session-reconciliation-20261230.md, including public, auth, Member, Admin, Owner, Koin and legacy-410 route families.
- Session ownership is source-proven: currentUser() hashes the cookie token and derives the user from sessions.user_id (src/index.js:82–99); Member Koin endpoints scope account, rounds, round detail and ledger by that session-derived user.id (src/koin-engine.js:293–339). Notifications also bind every query/update to user.id (src/index.js:803–832).
- Current-main Koin Admin boundary is broader than the PR #170 candidate: requireKoinAdminUser() accepts both Admin and Owner sessions (src/index.js:107–112), and handleKoinRequest() allows both roles (src/koin-engine.js:525–536). No Admin–Member assignment check is present in current main.
- Current-main Admin Koin routes include Global/Per User policy, pause, provisioning, account detail and audit; GET /api/admin/koin/batches returns 410. Production D1 still contains the legacy batch table and does not yet have INSERT/UPDATE retirement guards.
- GET /api/koin/account and GET /api/admin/koin/overview invoke due-round settlement from a GET request. This is a state-changing read path that requires exact recovery/idempotency acceptance evidence.
- Current main has no explicit OPTIONS handler; prior Run 599 live preflight evidence recorded 11/11 sampled OPTIONS requests as 404 without Access-Control-Allow-* headers. External client/CORS requirements remain BELUM DIKETAHUI.
- Owner bootstrap requires the Owner credential pair or the first-claim bootstrap key; all three Owner secret binding names are absent in the active Worker. Production Owner cannot currently be initialized from the deployed configuration.
- Full request/response schemas, per-route Koin rate limits, external consumers, deployed-v89 live HTTP behavior and all error-code contracts remain PARTIAL / BELUM DIKETAHUI.
- Evidence: evidence/run634-api-inventory-owner-session-reconciliation-20261230.md. API inventory remains PARTIAL / NO-GO.

### Run 634 branch-source distinction

- The API inventory above is explicitly based on current main HEAD 41f0116a1629fdaedbdd035d454d587c6a737f7c.
- The existing audit branch is not source-identical to main: src/index.js blob bfa683e7c1df6d84d3a23326d5abe7db7075e443 and src/koin-engine.js blob baadb442ca58541fe839d7954b871e136a6c65ec differ from main blobs c2cd7b2ba170b2858e347dc96e1bc340ec1b2735 and 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4.
- GitHub compare reports the audit branch diverged from main, 1,730 commits ahead and 2 behind, with 300 changed paths. This pre-existing branch state is not a clean documentation-only delta and must not be treated as a merge candidate.
- Run 634 changed documentation only; no runtime source file was changed during this run. All route/security conclusions in this addendum refer to current main or the live production metadata as explicitly labelled.

## Run 634 source-control correction — current PR heads and exact candidate QA

- PR #170 current head is 0acfa1cbdfa98558907480fbee969c6940d5558e (not the earlier historical candidate commit 6650170a20dcec942aa71a7fb107f7e556dafb33). The current head source blob src/index.js is 0fa2a6145c617aaeea2e1c4622b07f5766cd2a6e and contains auth_epoch session checks, Admin–Member assignment enforcement, and explicit 403 OWNER_ADMIN_OPERATIONS_FORBIDDEN for Owner sessions on Koin Admin endpoints.
- Current PR #170 exact-head CI run 52618328309 completed SUCCESS: 519 tests, 518 passed, 0 failed, 1 skipped; deployment job SKIPPED. PR #170 remains OPEN/DRAFT/UNMERGED with 0 formal review submissions and 0 requested reviewers. Candidate QA does not establish production custody or release approval.
- The earlier 6650170a20dcec942aa71a7fb107f7e556dafb33 / run 51897648121 result (484 passed, 1 skipped) is historical candidate evidence, not the current PR #170 HEAD; it is superseded for current-candidate reporting.
- PR #127 is CLOSED and MERGED to main at merge commit 5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd. Its merged contract pins r=0.85–0.95, PROBABILITY-only, BATCH_QUOTA retired, Global default 50%, stake 100–50,000 Koin and closed-loop non-cash.
- PR #103 is CLOSED but not merged; its atomic GLOBAL pause fix is confirmed present in current main. PR #102 remains OPEN and is auth/security scope only. PR #153 remains OPEN/DRAFT and its body explicitly identifies Top Up/payment/Rupiah changes conflicting with the active 15/19 December authority; it is not an approved implementation source.

## Run 635 - current-main API error and role contract

Current-main source evidence: src/index.js:82-110 resolves session by cookie hash/expiry and ACTIVE status, but does not enforce auth_epoch; src/index.js:107-114 permits both Admin and Owner sessions into /api/admin/koin/*; src/index.js:770-781 dispatches that path through requireKoinAdminUser. src/koin-engine.js:6 uses {ok:false,error:{code,message}}; src/koin-engine.js:525-556 gates Member Koin routes to role user but permits both admin and owner on Admin Koin routes. Representative source-level errors: INVALID_IDEMPOTENCY_KEY / INVALID_KOIN_AMOUNT / KOIN_STAKE_OUT_OF_RANGE (400), UNAUTHENTICATED (401), FORBIDDEN (403), ROUND_NOT_FOUND / NOT_FOUND (404), IDEMPOTENCY_KEY_REUSED / INSUFFICIENT_KOIN (409), KOIN_POLICY_PAUSED / KOIN_POLICY_NOT_CONFIGURED (503). Live production API response behavior remains BELUM DIKETAHUI until a safe authenticated production smoke test is authorized; source inspection is not runtime proof.

Candidate PR #170 adds Owner exclusion, session generation and assignment-scoped Admin Koin reads/writes. New restored-D1 HTTP assertions were added in tests/admin-assignment-restored-d1-http.integration.test.mjs:419-525 for Member A/B provisioning, round, account, ledger and error isolation. They are pending a restore-workflow run on the new candidate head.

## Run 635B - Market endpoint ownership and Koin separation

Current main src/index.js:581-615 disables /api/market requests containing symbol or rates query parameters with 410 LEGACY_FEATURE_DISABLED. GET /api/market without those parameters calls getLiveMarketSnapshot (src/index.js:653-661). This is the legacy public snapshot endpoint, not a Koin Member endpoint. The Member UI's refresh function (src/ui.js:4063-4077) does not fetch it for authenticated users; Koin Home/Arena show placeholders at src/ui.js:5060-5115. No Koin-specific market endpoint or data hook is present. The Koin engine is separate and does not consume market prices for outcomes. Live response behavior for the deployed Worker remains BELUM DIKETAHUI until a safe endpoint smoke test is captured.

## Run 645 current-main API reconciliation — 2026-12-30T23:38:14+07:00

Current main source inventory includes:
- Health/config/market: GET /api/health, /api/config, /api/market.
- Authentication: GET /api/auth/google/start, /api/auth/google/callback, /api/auth/me; POST /api/auth/register, /api/auth/login, /api/auth/logout.
- Control sessions: GET/POST /api/admin/login; POST /api/admin/logout; GET/POST /api/owner/login; POST /api/owner/logout; POST /api/owner/bootstrap.
- Member account: PATCH /api/profile; POST /api/profile/password; GET/POST /api/notifications.
- Admin/Owner: GET /api/admin/users; POST /api/admin/users/:id/status; GET/POST /api/admin/invites; DELETE /api/owner/admins/:id; GET /api/owner/audit.
- Member Koin: GET /api/koin/policy, /api/koin/account, /api/koin/rounds, /api/koin/rounds/:id, /api/koin/ledger; POST /api/koin/rounds.
- Admin Koin: GET /api/admin/koin/overview, /api/admin/koin/policies, /api/admin/koin/accounts/:id, /api/admin/koin/audit, /api/admin/koin/batches; POST /api/admin/koin/policies/global, /api/admin/koin/policies/per-user, /api/admin/koin/pause, /api/admin/koin/accounts/:id/provision. Batches GET returns retired/410 behavior.

Member Koin account and round routes use the authenticated session user as owner. Current main Admin Member listing is not scoped by admin_user_assignments; the assignment table and session auth_epoch columns are absent from production D1 0028. The QA candidate adds assignment-scoped checks and passes restored-D1 isolation QA, but remains unmerged/unreviewed. External consumers remain as previously inventoried; no new external consumer evidence was found.

## Run 650 — Koin, Owner and session-bound API evidence

Source candidate: `63895459598805640eb760824762b565e6a52e30`. Production Worker v89 has not been proven to contain this source.

### Session boundary and identity

- `src/index.js:831–868` resolves the authenticated user from the server session and dispatches the Koin handler with that resolved user.
- `src/koin-engine.js:394–442` uses `user.id` from the session for Member account, round and ledger queries. The Member API does not take an authoritative Member ID from the request body.
- Admin routes are dispatched through `requireKoinAdminUser`; Owner routes use Owner session predicates. Candidate session-generation checks use `auth_epoch`; production D1 0028 does not yet contain it.

### Member Koin endpoints

| Method | Endpoint | Role | Request/response and ownership |
|---|---|---|---|
| GET | `/api/koin/policy` | Active Member | Effective policy is resolved for session `user.id`; Global fallback and Per User override are server-side. |
| GET | `/api/koin/account` | Active Member | Account summary for session user; invokes due-round recovery before returning account data. |
| POST | `/api/koin/rounds` | Active Member | JSON: `symbol,direction,stake,durationSeconds`; requires `Idempotency-Key`. User ID comes from session. |
| GET | `/api/koin/rounds` | Active Member | Returns only rounds for session user; due-round recovery runs first. |
| GET | `/api/koin/rounds/:id` | Active Member | Round lookup is scoped by both round ID and session user ID. |
| GET | `/api/koin/ledger` | Active Member | Ledger query is scoped by session user ID; due-round recovery runs first. |

Round validation in `src/koin-engine.js:281–299`: symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD; directions NAIK/TURUN (UP/DOWN normalized); durations 15/30/45/60/300 seconds; stake 100.00–50,000.00 Koin.

### Admin Koin endpoints

| Method | Endpoint | Role | Request/response and ownership |
|---|---|---|---|
| GET | `/api/admin/koin/overview` | Active Admin | Counts/amounts are filtered through active `admin_user_assignments`. |
| GET | `/api/admin/koin/policies` | Active Admin | Global history plus only assigned Members’ Per User policies. |
| POST | `/api/admin/koin/policies/global` | Active Admin | Target Winrate/effective time/expiry/reason; Idempotency-Key; actor session checked in SQL. |
| POST | `/api/admin/koin/policies/per-user` | Active Admin | Same policy contract plus one assigned `userId`; assignment enforced in query/trigger. |
| POST | `/api/admin/koin/pause` | Active Admin | `paused,reason`; Idempotency-Key; audit record is written atomically with pause update. |
| GET | `/api/admin/koin/accounts/:userId` | Active Admin | Detail is returned only for an actively assigned Member. |
| POST | `/api/admin/koin/accounts/:userId/provision` | Active Admin | `amountKoin,reason`; Idempotency-Key; append-only operation triggers account/ledger provisioning. |
| GET | `/api/admin/koin/audit` | Active Admin | Global audit plus only assigned Members’ Per User audit. |
| GET | `/api/admin/koin/batches` | Active Admin | Returns 410 `BATCH_QUOTA_RETIRED`; no active batch policy path. |

### Owner custody endpoints

- `GET /api/owner/login`, `POST /api/owner/login`, `POST /api/owner/logout`.
- `POST /api/owner/bootstrap`: one-time bootstrap path guarded by Owner bootstrap secrets and Owner guard.
- `GET /api/owner/admins`, `POST /api/owner/admins`: Owner-only Admin account list/create. Admin creation path also idempotently ensures Global 50.00% policy after the first active Admin exists.
- `GET /api/owner/system`, `POST /api/owner/system`: Owner-only global application pause/resume.
- `GET /api/owner/audit`: Owner-only audit access.

### Security, retry and unknowns

- Koin writes use `Idempotency-Key` (16–128 allowed characters); same key/same payload replays, same key/different payload returns conflict.
- Sensitive-write origin/CSRF and global CORS middleware are in `src/index.js`; a dedicated per-Koin endpoint rate-limit policy is **BELUM DIKETAHUI**.
- External consumers of Koin endpoints are **BELUM DIKETAHUI**; source references found are the same Worker SPA and internal scheduled recovery.
- `GET /api/koin/account`, `GET /api/koin/rounds` and `GET /api/koin/ledger` can trigger due-round settlement/reconciliation. This is a deliberate recovery side effect in the candidate source and must remain covered by QA.
- No Koin Top Up endpoint exists in the Koin handler. Legacy payment/deposit/withdraw/trade endpoints elsewhere in the app are out-of-scope and not called by the Koin Member route.

\n\n## Run 658 server-session ownership confirmation\n\n- Current main `src/index.js` resolves the session cookie through `sessions` and `users`; Owner sessions additionally require `owner_guard` and exactly one Owner. It passes the resolved server-side user into `handleKoinRequest`.\n- Current main `src/koin-engine.js` Member endpoints use `user.id` from that session for account, round, history, statistics and ledger queries. Round creation does not accept a client-selected `user_id`. Admin Koin routes require `admin` or `owner`; Member Koin routes require `user`; PER_USER policy targets are checked for an active verified Member. Legacy batch endpoint returns 410 `LEGACY_FEATURE_DISABLED`.\n- Production Owner path remains blocked because v89 has no Owner secret bindings and production has no Owner or owner_guard row. Production Worker parity also differs from current main. [Run 658 evidence](evidence/run658-live-d1-worker-market-ci-20261231.md).

## Run 659 — route-to-session ownership and Admin assignment audit

Reviewed PR #170 QA candidate head `236ea6a7f18f19ed316f0f9bf9fb518754398a20`; this is source evidence only until exact-head tests pass and the PR is reviewed/merged.

- `src/index.js:83-160` maps cookie namespace to expected role, hashes the session token, checks expiry and ACTIVE status, and requires session/user auth epochs to match. Owner sessions additionally require the singleton owner_guard and exactly one Owner. On legacy D1 0028, Member session lookup remains available while Admin/Owner sessions fail closed.
- `src/koin-engine.js:394-520` Member endpoints: GET `/api/koin/policy`, GET `/api/koin/account`, POST/GET `/api/koin/rounds`, GET `/api/koin/rounds/:id`, GET `/api/koin/ledger`. Account/round/detail/ledger SQL binds `user.id` from the resolved server session; round detail binds both resource ID and owner ID. Client-supplied `user_id` is not used as the Member owner selector.
- `src/koin-engine.js:522-688` Admin endpoints: GET overview/policies/account detail/audit; POST Global policy, Per User policy, Global pause and assigned-member provisioning; GET legacy batches returns 410. Admin routes require role=admin; Member routes require role=user. Per User policy, account detail, provisioning and per-user audit are filtered to active Admin–Member assignments.
- Owner/Admin management is separately gated by role-bound cookies and `requireRole`; Admin cannot call Owner routes, and Owner is explicitly rejected by Admin Koin handler.
- `src/admin-member-assignment.js:3-29` validates Admin role/session epoch, claims only a Member with no active assignment, and writes assignment plus audit in one D1 batch. Migration 0039 adds unique active assignment, Owner-only release and Koin actor/target assignment triggers.
- Member GET account/rounds/ledger call `settleDueRounds(env,user.id)`; this is a recovery side effect and must be covered by restored-D1 QA.
- Production D1 is still migration 0028 with no auth_epoch columns or assignment table; production Owner=0 and active Admin=0. Production trigger `koin_admin_operation_validate_user` checks target role/status only and does not enforce Admin assignment. Therefore the candidate route-level isolation is not live.
- Owner/bootstrap, session-generation and Admin A/B test gates and exact-head execution status are recorded in [Run 659](evidence/run659-owner-bootstrap-session-isolation-release-guard-20261231.md).


## Run 667 — Market endpoint source mapping (2026-12-31)

- Current main `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81` imports `getLiveMarketSnapshot` and handles GET `/api/market` around line 578, returning the legacy ticker snapshot with `tradingMode: SANDBOX`.
- The current handler is sourced from `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`, which only supports the legacy base list PAXG/BTC/ETH/BNB/SOL/XRP and 24-hour ticker payloads.
- The authenticated Member home does not consume this feed: `src/ui.js` around line 4034 skips the guest market fetch whenever `state.user` exists, and the Member home around line 4994 renders the four required symbols as placeholders. Full request/auth semantics for each query variant remain part of the wider API inventory; no endpoint contract is inferred beyond the inspected handler.
- Market API output is not used by current `src/koin-engine.js`; no market/price/ticker/quote reference exists in that source file.
- Evidence: `evidence/run667-live-d1-owner-runner-recheck-20261231-1926.md` plus current-main source blob IDs recorded in `MARKET_REFERENCE_AUDIT.md`.

## Run 671 — Koin API ownership and current routes (2026-12-31T23:39:19+07:00)
Verified main-source Member endpoints: GET /api/koin/policy; GET /api/koin/account; POST /api/koin/rounds; GET /api/koin/rounds with all/active/finished filter; GET /api/koin/rounds/:uuid; GET /api/koin/ledger. Admin endpoints include GET /api/admin/koin/overview, GET /api/admin/koin/policies, POST /api/admin/koin/policies/global, POST /api/admin/koin/policies/per-user, POST /api/admin/koin/pause, GET /api/admin/koin/audit and GET /api/admin/koin/batches (410 LEGACY_FEATURE_DISABLED); dynamic Admin account detail route is present. Member queries bind user.id resolved by server session; round detail/history/ledger queries include user_id=user.id, and client body does not supply owner identity. Current main Admin detail/provision/policy queries do not enforce assignment ownership; PR #170 candidate adds assignment checks. Production v89 does not contain admin_user_assignments, so A/B isolation is not accepted.

## Run 671 route correction
Exact dynamic Admin routes from src/koin-engine.js:462 and 489: POST /api/admin/koin/accounts/:uuid/provision and GET /api/admin/koin/accounts/:uuid. Dynamic Member detail route is GET /api/koin/rounds/:uuid. The Admin account/provision endpoints are not assignment-scoped in current main; PR #170 candidate adds assigned-member predicates.


### Run 675 addendum — current-main Koin route inventory

Member routes (session owner is the server-resolved `user.id`):
- `GET /api/koin/policy` — effective GLOBAL/PER_USER policy disclosure.
- `GET /api/koin/account` — materialized account summary and round statistics; calls due-round settlement first.
- `POST /api/koin/rounds` — creates one round; requires `Idempotency-Key` (16–128 characters), canonical symbol, NAIK/TURUN, supported duration and stake 100.00–50,000.00 Koin.
- `GET /api/koin/rounds?status=all|active|finished` — history/active list, scoped to session user.
- `GET /api/koin/rounds/:id` — scoped by both round id and session user id.
- `GET /api/koin/ledger?limit=1..100` — scoped to session user.

Admin/Owner Koin routes (Admin or Owner session):
- `GET /api/admin/koin/overview`, `GET /api/admin/koin/policies`.
- `POST /api/admin/koin/policies/global`, `POST /api/admin/koin/policies/per-user`, `POST /api/admin/koin/pause`.
- `POST /api/admin/koin/accounts/:id/provision`, `GET /api/admin/koin/accounts/:id`, `GET /api/admin/koin/audit`.
- `GET /api/admin/koin/batches` returns 410 `LEGACY_FEATURE_DISABLED`; no batch creation/update route is exposed.
- Policy, pause and provisioning mutations require idempotency keys and a reason. Per User targets must be ACTIVE, verified Member accounts.

Identity and limits:
- `src/index.js` resolves session token hash through `sessions` and `users`; Koin API receives that server-resolved identity. Owner session additionally requires the singleton owner_guard check.
- `handleKoinRequest` enforces Admin/Owner for `/api/admin/koin/*` and Member-only for `/api/koin/*`. Explicit per-Koin endpoint rate limits and external consumers remain BELUM DIKETAHUI.
- Legacy public `GET /api/market` exists but authenticated Member refresh skips it; it is not a working Koin Market Reference feed.


### Run 676 — deployed v89 API/auth parity note (2027-01-01T04:27:00+07:00)

- Deployed v89 `currentUser()` lacks the current-main Owner singleton guard. v89 control login still accepts ADMIN_USERNAME/ADMIN_PASSWORD and its legacy ensureControlUser path can provision an Admin on successful direct-credential login. This conflicts with the locked manual Admin provisioning model.
- Current main adds the Owner singleton guard but retains credential-driven Admin creation; PR #170 candidate changes direct control login to Owner-only and requires Owner-authenticated Admin creation. PR #170 remains Draft and exact-head CI has not executed.
- Existing legacy wallet/deposit/withdrawal/exchange/Dipay/trading routes are intercepted by `isLegacyFinancialApiRoute()` and return HTTP 410 `LEGACY_FEATURE_DISABLED` in the inspected source. Corresponding legacy D1 tables remain present but contain zero rows.
- The market endpoint is separate from the Koin engine; source inspection finds no market-data import in `src/koin-engine.js`. Market data is visual-only at source level, pending UI acceptance.
- Evidence: `evidence/run676-live-primary-d1-v89-source-runner-recheck-20270101-0427.md`.


## Run G0-R679 — current candidate API additions and ordering audit

**Candidate source:** PR #179, branch `qa/revisi9-integration-20270101`, head `3e9db27d762d69d32be6d292204c8b486e8ed6cf`. These routes are candidate-only and are not present in production v89 / D1 0028.

| Method + path | Auth / ownership | Candidate behavior |
|---|---|---|
| GET `/api/member/instruments` | Authenticated application session; user resolved by `requireUser` | Returns 12-symbol catalog and sanitized quote status. |
| GET `/api/member/instruments/{symbol}/candles?interval={timeframe}` | Authenticated application session | Returns chart candles or 400 unsupported interval / 404 unknown symbol. |
| GET `/api/member/instruments/{symbol}/quote` | Authenticated application session | Returns one sanitized instrument quote. |
| GET `/api/koin/topups` | Member role; rows filtered by session-derived `user.id` | Lists that Member's Top Up orders. |
| POST `/api/koin/topups` | Member role; session-derived `user.id`; requires 16–128 character `Idempotency-Key` | Creates a Dipay QRIS order from `amountKoin` or `koin`; does not accept a client `user_id`. |
| GET `/api/koin/topups/{uuid}/status` | Member role; query includes both order ID and session-derived `user.id` | Refreshes provider status and returns only the caller's order. |
| POST `/api/dipay/callback` | No browser session; verifies `X-Dipay-Signature` against the sandbox/live key and validates invoice/reference | Accepts signed provider callback and invokes idempotent settlement. |

### Candidate security and recovery findings

- The Member instrument and Top Up handlers execute after the server resolves the role-specific session. Top Up SQL predicates use the session's `user.id`, not a client-supplied user identifier.
- Top Up routes return `TOPUP_SCHEMA_UPGRADE_REQUIRED` until both `koin_topup_orders` and `auth_epoch` are present. Production D1 0028 has neither required Top Up table nor the current auth-generation schema, so candidate Top Up cannot operate against production.
- The callback handler validates the HMAC signature, sandbox flag, provider invoice ID and reference, and uses a credit token/idempotency key for settlement.
- **Intentional pause gate, with an unresolved provider dependency:** the global `system_control.is_paused` guard returns `SYSTEM_PAUSED` for non-Owner routes before the `/api/dipay/callback` handler. `tests/koin-topup.test.mjs` explicitly asserts that a valid-looking callback is rejected while paused, before invoice/ledger mutation. This is fail-closed and tested, but Dipay callback retry/backoff and status-reconciliation guarantees are BELUM DIKETAHUI; verify them against the actual Dipayuk contract before Top Up acceptance. This candidate is not deployed.
- Exact response schema for every provider status, retry/backoff semantics, rate limits and external consumers remain BELUM DIKETAHUI.

Production Worker v89 remains unchanged. Candidate API inventory does not establish production acceptance.


## Run G0-R684 — current-main API path recheck (2027-01-01 13:25 WIB)

- `GET /api/config` reports Koin Top Up `DISABLED` and rounds enabled only when a Global policy is active.
- The central legacy-financial route guard classifies `POST /api/dipay/invoices`, `GET /api/dipay/invoices/:uuid/status` and `POST /api/dipay/callback` as retired. These paths are rejected before the legacy invoice/callback handlers can mutate the database.
- `GET /api/market` uses the separate legacy 24-hour ticker. Member Koin Arena does not consume it as an accepted four-symbol/five-timeframe feed; quote/chart UI remains unavailable.
- Owner Admin creation route is Owner-role guarded, but the direct Admin control-login path in current main still has a legacy secret-driven account-creation branch. PR #183 contains the tested non-production fix.
- No active Member Koin Top Up API exists under the current 19 December authority. API response schemas, exact external consumers and production v89 parity remain subject to the full inventory and deployment evidence.


### Deployed source parity limitation — Run G0-R684

Cloudflare Worker v89 version metadata returned deployment metadata and resource identifiers but no JavaScript module body. The connected API wrapper did not return script content for the Worker download endpoint. Therefore route-by-route API parity between deployed v89 and current GitHub main is **BELUM DIKETAHUI**; source-level API findings in this document are not represented as deployed behaviour.

## Run G0-R685 — Koin/Owner endpoint source refresh

Current main candidate source routes (not production acceptance):

- Member session: `GET /api/koin/policy`, `GET /api/koin/account`, `GET /api/koin/rounds`, `POST /api/koin/rounds` (Idempotency-Key required), `GET /api/koin/ledger`, `GET /api/koin/stats`.
- Admin/Owner control session: `GET /api/admin/koin/overview`, `GET /api/admin/koin/policies`, `POST /api/admin/koin/policies/global`, `POST /api/admin/koin/policies/per-user`, `POST /api/admin/koin/pause`, `POST /api/admin/koin/accounts/{userId}/provision`, `GET /api/admin/koin/accounts/{userId}`, `GET /api/admin/koin/audit`. `GET /api/admin/koin/batches` returns 410 LEGACY_FEATURE_DISABLED.
- Owner-only manual Admin management: `GET /api/owner/admins`, `POST /api/owner/admins`; role is checked from the server session. Owner bootstrap: `POST /api/owner/bootstrap`, requires a Member session and 256-bit bootstrap key when no Owner exists.
- Koin round handler receives the authenticated server-side `user` object; round ownership is not taken from a free client `user_id`. Production Worker v89 still accepts direct Admin secret login; PR #183 candidate removes this path.
- Market endpoint `GET /api/market` currently serves legacy six-base ticker data. Requests with `symbol` or `rates` are blocked by the legacy route guard; no accepted five-timeframe reference endpoint is verified.

## Run G0-R688 — Owner bootstrap and Admin provisioning endpoints

| Endpoint | Method | Auth/session | Verified contract | Live status |
|---|---|---|---|---|
| `/api/owner/bootstrap` | POST | Active Member or Owner session; bootstrap key | Initial Member→Owner claim requires `BINER_BOOTSTRAP_KEY` in 64-hex format, dual IP/user rate limit, constant-time comparison, singleton Owner guard, and atomic D1 batch for role/guard/session/audit. Existing Owner may recover a session only when guard and Owner identity agree. Paired Owner login secrets disable this route in favor of the separate Owner login. | Source/QA verified on PR #183 branch; production secret names absent, so live bootstrap unavailable. |
| `/api/owner/admins` | GET | Owner session | Lists managed Admin accounts; password hashes are not returned. | Source/QA verified on PR #183 branch; not deployed. |
| `/api/owner/admins` | POST | Owner session | Manually creates one managed Admin; validates identifier/password, hashes password, rejects duplicate identifier, writes audit event. | Source/QA verified on PR #183 branch; not deployed. |
| `/api/admin/login` | POST | Public login endpoint, managed-account credential check | Candidate PR branch rejects legacy Admin secret bootstrap and accepts only an existing ACTIVE managed Admin with a valid stored password hash. | Candidate CI PASS; production v89 still contains the legacy Admin secret fallback. |

- Exact PR #183 head: `9a6b38ae3a76139cd851538b3b78bce35a551606`; CI #53119331234 PASS (422/422); deployment SKIPPED.
- Production Worker secret-name list lacks `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, and `OWNER_PASSWORD`. No secret values were read.
- External API consumers and any undocumented route consumers remain **BELUM DIKETAHUI**.

## Run G0-R688 — Market Reference API wiring

- `GET /api/market` in `src/index.js` returns `getLiveMarketSnapshot()`, a 24-hour ticker snapshot. Main source uses Kraken → Binance → CoinGecko fallback, with 5-second request timeout, 5-second cache TTL and 60-second maximum stale cache.
- Production v89 `src/market-data.js` also exports `getLiveTradeMarketData(symbol, interval)` for legacy candle/order-book data, but production `src/index.js` imports only `getLiveMarketSnapshot`; the candle function is not wired to the Worker route.
- The Member Arena currently does not consume `GET /api/market`; its four BOS symbol rows and chart remain placeholders. No endpoint currently proves the required four-symbol + five-timeframe Member contract.
- Rate-limit/backoff handling for market providers and Member-facing stale/disconnect states remain **BELUM DIKETAHUI / not implemented in the Member path**.


## Run G0-R692 — session-bound Koin ownership

- Current main src/koin-engine.js receives the authenticated user object from the Worker dispatcher. Member account, rounds, round detail and ledger queries bind to user.id; startRound inserts the round with user.id. Client-supplied user_id is not used as the Member owner.
- Admin Koin routes require a session user whose role is admin or owner. Koin provisioning uses the target Member ID from the route, but actor_user_id is derived from the authenticated session user. Idempotency is scoped to actor_user_id plus the request key.
- PER_USER policy target is explicitly validated as an active, verified Member; the acting Admin/Owner remains session-bound.
- This is current-main source evidence only. Production Worker v89 is older and production Koin tables are empty, so live API/ownership acceptance remains unproven.

## Run G0-R695 — deployed financial route gate (2027-01-01 23:24 WIB)

- Deployed v89 source-map `src/index.js` lines 413–420 defines `LEGACY_DISABLED_API_ROUTES` and `isLegacyFinancialApiRoute`.
- Legacy wallet, deposits, withdrawals, exchange, trading and Dipay invoice/callback routes are intercepted before handler execution and return the disabled legacy response (410).
- Authenticated Member UI route allowlist excludes legacy `deposit`, `withdraw`, and `exchange` pages. Legacy UI source remains bundled for non-Member/legacy paths; production legacy financial tables are empty.
- Koin round/API owner binding and full endpoint error/retry inventory remain subject to the existing API checklist; no new production API calls or writes were made.
- Evidence: [Run G0-R695](docs/gate0/evidence/run695-production-worker-d1-member-source-audit-20270101-2324.md).


## Run G0-R696 — deployed v92 API delta (2027-01-02 00:30 WIB)

- Active v92 source is PR #176 commit \`1a70f4ef6da5004443571ce33a534929696e5e85\`, not current main.
- The deployed Member UI calls \`GET /api/koin/topups?limit=50\`; \`src/index.js\` routes Top Up requests and returns \`TOPUP_SCHEMA_UPGRADE_REQUIRED\` when the production schema lacks migration 0041. The \`src/koin-topup.js\` handler contains GET/POST Top Up paths. This is not an inert disabled placeholder with no API call.
- The custom-domain unauthenticated smoke saw 403 edge challenges; workers.dev returned 401 for unauthenticated Member instruments/auth/topups. Authenticated owner/Member endpoint behavior remains unverified.
- See [Run G0-R696](evidence/run696-live-v92-authority-drift-public-boot-and-owner-audit-20270102-0030.md).


## Live deployment v93 addendum (2027-01-02 00:35 WIB)

- Cloudflare now reports Worker **v93** at 100% traffic: version ID `fc0819b2-8433-4271-af61-f3aa86eb3c32`, deployment ID `4f08410e-d33e-41d6-a9e9-c58b27eae368`, deployed `2027-01-01T17:34:38.516918Z`. Source commit is `5b37d86efd7141f8c38c5500ff0f167d57703c5a`, PR #176, branch `arena/02e8dc21-bin`. PR #176 remains OPEN/DRAFT/UNMERGED, now 256 commits and 134 changed files.
- Exact v93 source still defines 12 catalog symbols and `INTERNAL_NOMINAL_PER_COIN_IDR=100`; `src/koin-topup.js` still defines `IDR_PER_KOIN=100` and GET/POST Top Up handlers.
- The Member UI still calls `GET /api/koin/topups?limit=50`, retains the Top Up tab and Top Up QRIS Dipay status/card, and renders Rp payment estimates/details when the gateway is ready. When the D1 schema is not ready it displays a schema/gateway status note, not the required inert `Segera Hadir` placeholder. The API is still called.
- v93 source contains no `stopHeroCarousel` reference. The prior UI Boot QA run #53173251957 failed before Chromium/browser validation on the preceding commit: 605 tests, 600 passed, 4 failed, 1 skipped. The new v93 commit has no exact-head CI run yet; post-v93 browser acceptance is BELUM DIKETAHUI.
- D1 recheck: 28 migrations, latest `0028_winrate_multiplier_contract.sql`; `koin_topup_orders` table count 0. Successful SELECT metadata: `rows_written=0`, `changed_db=false`.
- PR #184 exact-head CI #53173998820 remains in progress.
- Gate 0 remains **NO-GO**.


## Live deployment v94 addendum (2027-01-02 00:40 WIB)

- Current Worker v94 is at 100% traffic, sourced from PR #176 commit `1ef83c0a8005a2830b84977c6a59b11d1edc0719`; PR #176 remains open/draft/unmerged.
- Deployed source still has 12 candidate symbols, H4, IDR-per-Koin constants, Top Up UI and Top Up GET/POST route. Production D1 remains at migration 0028 and has no Top Up orders table.
- v94 source has removed the stale carousel reference, but no post-v94 browser acceptance is available. The latest UI Boot QA run #53174725169 is in progress; the prior run #53173251957 failed before Chromium.
- Restore rehearsal failed before local restore because the GitHub Actions Cloudflare token lacks required D1 export/account membership permission; direct Cloudflare export completed but the signed R2 file could not be downloaded in this runtime.
- See [Run G0-R696 evidence](evidence/run696-live-v92-authority-drift-public-boot-and-owner-audit-20270102-0030.md).

## G0-R697 — 2027-01-02 01:31 WIB

- Active Worker v95 imports `handleKoinTopupRequest` and `handleDipayTopupCallback`; routes include `POST /api/koin/topups` and `POST /api/dipay/callback`.
- `GET /api/config` advertises `koin.topUp.enabled=true` and `DIPAY_QRIS`. D1 lacks `koin_topup_orders`, so the Top Up route is schema-gated rather than absent/disabled. Member UI still includes Top Up form/history/detail.
- Active version binding names contain no Owner/bootstrap secret. Source references Owner/bootstrap variables; actual Owner provisioning remains unproven and production Owner count is zero.
- Full source evidence: [Run 697](evidence/run697-live-v95-d1-trigger-topup-market-owner-recheck-20270102-0131.md).



## G0-R698 — deployed Top Up API/UI route confirmation (2027-01-02T02:30:23+07:00)

- Exact v95 `src/index.js` imports `handleKoinTopupRequest` and `handleDipayTopupCallback`; Top Up route handling remains present. `src/koin-topup.js` declares `IDR_PER_KOIN=100` and implements Dipay/QRIS invoice and credit paths.
- Exact v95 `src/ui.js` performs `GET /api/koin/topups?limit=50` and `POST /api/koin/topups`; Top Up tab and invoice detail remain in the Member UI.
- Production D1 has no `koin_topup_orders` table, so this is not the required inert “Segera Hadir” placeholder. Top Up API/UI contract remains a critical production mismatch.
- Evidence: [Run G0-R698](evidence/run698-live-v95-owner-d1-market-rollback-recheck-20270102-0230.md).


## Run G0-R699 — deployed Worker API/source parity (2027-01-02T03:24:28+07:00)

- Active v95 bundle contains `src/koin-topup.js`, Dipay API/callback configuration, `IDR_PER_KOIN=100`, Top Up UI reads, and legacy payment handlers. This conflicts with the direct BOS contract requiring no IDR conversion and a disabled Top Up placeholder only.
- Current main has legacy Dipay endpoints routed through the retired-feature response and a disabled `Top Up Segera Hadir` Member placeholder. Deployed v95 does not match current main for these paths.
- Production secret-name inventory: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner bootstrap or market provider secret names. Secret values were not read.
- See [Run 699 evidence](docs/gate0/evidence/run699-current-v95-live-parity-public-d1-ci-recheck-20270102-0324.md).

## G0-R700 — production API source parity

Current main `src/index.js` has no active Top Up handler; the legacy Dipay callback is retired. The deployed Worker v95 source annotation points to PR #176, whose source adds `src/koin-topup.js`, Top Up request/status endpoints and Dipay callback handling, with `topUp.enabled=true` and `IDR_PER_KOIN=100`. Production D1 has no Top Up orders table and production Worker secret-name inventory has no Dipay API credentials, so live Top Up completion is unverified; the live code/UI still violates the disabled-placeholder contract.

PR #176 source also includes the 12-symbol market catalogue and legacy IDR references. This deployed Worker/main mismatch is a release blocker. No Top Up request or payment mutation was executed during this audit.

## G0-R700 — Member Market API/data-path audit

PR #176 adds a Member Market data path: Biquote GET /api/latest and GET /api/{symbol} fallback; Biquote OHLC GET /api/{symbol}/ohlc; Kraken AssetPairs and Spread endpoints for candidate pairs; Frankfurter GET /v2/rates with quotes=IDR for USD and EUR. src/member-market.js converts bid/ask/mid and OHLC values into bid_koin/ask_koin/price_koin using Frankfurter IDR rates, and the response sanitizer requires conversion_status=AVAILABLE. This violates the active no-Koin-exchange-rate and visual-only contract. src/config/catalog.js also declares INTERNAL_NOMINAL_PER_COIN_IDR=100 and a 12-symbol catalog. All candidate five-minute flags are disabled. The live QA script tests 12 symbols and M15 only; it does not prove the required 4×5 matrix.



## G0-R703 — live Top Up API/source inventory update (2027-01-02 05:25 WIB)

Cloudflare active Worker v95 source annotation points to PR #176 commit `f7d53334da560831c409a8425130416a13dce748`. The deployed source imports `handleKoinTopupRequest` and `handleDipayTopupCallback` (`src/index.js:8`), has a Dipay callback path (`src/index.js:670–689`), and invokes the Top Up handler (`src/index.js:950`). `src/koin-topup.js` defines `IDR_PER_KOIN=100` and the QRIS invoice/credit implementation. Production D1 has no `koin_topup_orders` table and no auth_epoch columns; source presence does not prove successful payment/credit, but the active API/source contract is not the approved disabled-placeholder contract.

Current main `src/index.js:506–540` centrally returns HTTP 410 for legacy financial/Dipay routes, and main Member UI renders Top Up only as a disabled “Segera Hadir” placeholder. Production is not on current main. Evidence: [Run 703](`docs/gate0/evidence/run703-live-v95-d1-readonly-20270102-0525.md`).


## G0-R704 — Member/Admin Koin route ownership and live probe (2027-01-02)

Current main `src/index.js` resolves a session with `requireUser()` or `requireKoinAdminUser()` before calling `handleKoinRequest(request, env, user)`. `src/koin-engine.js` then rejects non-admin roles on `/api/admin/koin/*` and non-user roles on `/api/koin/*`. Member round ownership is passed from the server-resolved `user` object; the UI request body contains symbol, direction, stake and duration, not an arbitrary user ID. This is source evidence only; A/B account tampering still requires runtime acceptance.

Current main Member data calls: GET `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds?status=all`, optional GET `/api/koin/ledger?limit=100`; POST `/api/koin/rounds`. Admin Winrate calls: GET `/api/admin/koin/overview`, GET `/api/admin/koin/policies`, POST `/api/admin/koin/policies/global`, POST `/api/admin/koin/policies/per-user`; engine also defines POST `/api/admin/koin/pause` and GET `/api/admin/koin/audit` / `/api/admin/koin/batches`.

Read-only live observation #53217350730 on workers.dev: GET `/` 200, `/api/health` 200, `/api/ready` 503/NOT_READY, `/api/config` 200 but Admin Winrate NOT_CONFIGURED and market resolution NOT_READY; `/api/member/instruments`, `/api/auth/me`, and `/api/koin/topups` returned 401 without a session. The last route is part of the deployed v95 lineage; current main has the disabled-placeholder contract instead. Custom-domain probes were intercepted by Cloudflare challenge 403, so origin behavior on `biner.my.id` remains BELUM DIKETAHUI.

## G0-R706 — deployed Top Up route inventory correction (2027-01-02T07:27:00+07:00)

The active Worker v95 source commit f7d53334da560831c409a8425130416a13dce748 imports and invokes handleKoinTopupRequest for /api/koin/topups and handleDipayTopupCallback for POST /api/dipay/callback. src/koin-topup.js contains Dipay invoice/callback logic and IDR_PER_KOIN=100.

Production D1 does not have koin_topup_orders and lacks auth_epoch; the current Top Up path is therefore schema-blocked, not an approved or functional feature. The deployed handlers still violate the 19-Dec contract that Top Up is a disabled placeholder with no API. Current main has no Top Up handler import. No API mutation or payment call was made.

## G0-R707D — active-main versus PR #176 API contract (2027-01-02T08:22+07:00)

- Current main `src/index.js` routes legacy wallet/deposit/withdrawal/exchange/trading APIs through `LEGACY_DISABLED_API_ROUTES`; Dipay callback and invoice endpoints are retired/guarded by `isLegacyFinancialApiRoute()`. `GET /api/config` reports Top Up DISABLED.
- Current main exposes the existing Koin endpoints through `handleKoinRequest`; there is no active Top Up API handler in main. The active Member UI's Top Up path is a disabled placeholder.
- PR #176 candidate imports `handleKoinTopupRequest` and `handleDipayTopupCallback`, calls the Top Up handler and advertises `topUp.enabled=true` with IDR/QRIS fields. This is candidate-only and conflicts with the 19-Dec authority; PR #176 must remain Draft until reconciled.
- Public `GET /api/market` uses the legacy six-symbol quote service; it is not evidence of the required Member Market Reference API.
- Owner identity for Koin endpoints is session-derived in the existing handler path; no new endpoint was deployed or mutated in this run.
Evidence: [G0-R707](evidence/run707-production-qa-parity-restore-guard-20270102-0822.md).


## G0-R709B — legacy market endpoint source mapping (2027-01-02T10:30+07:00)

Current main `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81` imports `getLiveMarketSnapshot` and serves it at `GET /api/market` (lines 578–583). The imported provider module is current-main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`, which returns a six-asset 24-hour ticker set and USDT/USD reference, not the four required visual pairs × five timeframes. The Koin engine does not consume this legacy endpoint for outcome selection. Full provider/timeframe acceptance remains BELUM DIKETAHUI. Evidence: [G0-R709B](evidence/run709b-main-market-source-audit-20270102.md).

## G0-R712B — public API route ownership refresh

Current main source commit 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab; dispatcher blob d44b03c4647336718de6e3e606899743bdec4a81.

- Unauthenticated/public read endpoints: GET /api/health, GET /api/config, GET /api/market.
- OAuth entry/callback: GET /api/auth/google/start and GET /api/auth/google/callback.
- Account auth: POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me.
- Control-account login surfaces: GET/POST /api/admin/login and GET/POST /api/owner/login; session state is required for authenticated GET results.
- Legacy financial/Dipay paths are centrally classified by isLegacyFinancialApiRoute() and return HTTP 410 in current main. Current main GET /api/config reports Top Up DISABLED; deployed Worker v95 from PR #176 instead reports topUp.enabled=true with topUp.ready=false.
- Current main Koin handlers are delegated to handleKoinRequest after session resolution. Member and Admin ownership is derived from server-resolved session/role; runtime A/B resource-ID tampering acceptance remains unproven in production.
- Production live route probes are limited by the custom-domain Cloudflare challenge 403. workers.dev observed health/config/market 200, readiness 503/NOT_READY, and unauthenticated auth/member/topup probes 401. These are not authenticated route acceptance.
- Evidence: [G0-R712](evidence/run712-live-worker-d1-ci-market-20270102-1324.md).

## G0-R714E — public API smoke evidence (2027-01-02T15:39+07:00)

Run #53273268250 added `GET /api/ready` to the public smoke matrix. Both `biner.my.id` and workers.dev return HTTP 503. Source checks in deployed-v95 `src/index.js` require the Koin tables, Top Up table, Admin assignment table, Owner guard table and users.auth_epoch; current D1 lacks Top Up, Admin assignment and auth_epoch, so readiness is NOT_READY. Browser response capture confirms workers.dev `GET /api/admin/login` and `GET /api/owner/login` return 503; unauthenticated `GET /api/auth/me` returns 401. `GET /api/config`, `GET /api/health` and `GET /api/market` return HTTP 200; safe JSON summary capture is pending Run 15. Evidence: [Run 14](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53273268250).

## G0-R714G — live config/readiness response (2027-01-02T15:42+07:00)

Public baseline Run 15 fetched GET `/api/config`, `/api/health` and `/api/ready` from both custom domain and workers.dev. `/api/config` returns 200 and advertises mode=KOIN_PREVIEW, koinEngine=READY, initialProvisioning=0, provisioning=ADMIN_MANUAL, min stake=100, max stake=50,000, closedLoop=true, Top Up enabled=true/provider=DIPAY_QRIS/mode=sandbox/configured=false/schemaReady=false/ready=false, roundsEnabled=false, adminWinrateGlobal=NOT_CONFIGURED. `/api/ready` returns 503 with topup_schema=false, admin_assignment_schema=false and auth_epoch_schema=false; database/control_table/koin_tables/owner_guard_schema=true. `/api/health` returns 200 with Koin engine READY but Admin Winrate NOT_CONFIGURED. Browser response evidence: `/api/auth/me` 401 without a session (expected); `/api/admin/login` and `/api/owner/login` 503. Full artifact: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53273539790.


## G0-R724C — PR #176 Top Up route/source evidence

Fresh source inspection of PR #176 head `ab64edd4a1dd74fbb324be38129eb543f55e02be` confirms the candidate imports `handleKoinTopupRequest` and `handleDipayTopupCallback` in `src/index.js:8`; exposes Dipay invoice/callback routes at `src/index.js:620–689`; reports `topUp.enabled=true` at `src/index.js:752`; and routes `/api/koin/topups` through `src/index.js:912–950`. `src/koin-topup.js` implements Dipay invoice creation and Koin ledger credit; migration 0041 creates `koin_topup_orders` and permits `TOPUP_CREDIT`. Production D1 lacks the Top Up table and readiness is false, but the deployed v95 source lineage is PR #176. This is not the required inert placeholder and remains a release/product-contract blocker. No Top Up API or payment mutation was called.
