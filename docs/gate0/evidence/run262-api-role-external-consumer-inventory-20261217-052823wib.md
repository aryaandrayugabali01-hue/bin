# Run 262 — API role, ownership, error contract and external-consumer inventory

**Timestamp:** 2026-12-17T05:28:23+07:00 (Asia/Jakarta)  
**Task ID:** G0-RUN262-API-ROLE-AND-EXTERNAL-CONSUMER-INVENTORY-COMPLETION  
**Authoritative Library file:** /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Original package name:** BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip  
**Package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Archive validation:** unzip -t PASS; MANIFEST.json 64/64 payload files matched SHA-256 and byte length. README.md, 00_MASTER_PLAN.md, 02_KEPUTUSAN_PRODUK_FINAL.md, 03_CATATAN_REVISI_11_DESEMBER_2026.md, 04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md, active WBS, Gate 0 checklist, data/API contract, QA acceptance and release-control documents were read. 99_ARSIP_NON_AKTIF was excluded.

## 1. Repository and deployed identity

- Current main: f7a23ff8dc5549f6980c213ff5fb69225a1ca797.
- Audit branch before this evidence commit: f344c3d71719e136739ae152dd558284a4649344.
- PR #60 remains OPEN, DRAFT, unmerged; it is documentation/evidence-only.
- Worker biner active deployment: f5623454-2c7c-451e-a0c2-fb59e28edff1, created 2026-12-15T04:30:16.168586Z. Active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b receives 100% traffic.
- D1 binding DB points to biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Worker source-to-deployed-version commit mapping remains BELUM DIKETAHUI.

## 2. Source evidence

| Source | Current main blob SHA | Relevant lines |
|---|---|---|
| src/index.js | 10ba2752bc426e1678fba64361c849df13e9471e | 82–101 session/role; 344–419 control login and auth limiter; 421–440 legacy route classification; 441–738 API dispatch; 593–596 session-cookie selection |
| src/koin-engine.js | a7f05d48dc95c113fa9651cf179af580cceb95d2 | 163–215 settlement; 217–282 round creation; 283–399 Member API; 400–516 Admin Koin API; 517–548 role dispatch and error mapping |
| src/ui.js | f11188470a6e39df566a3844792b4538eee3dbe4 | 3817 API client; 4898–4980 Member Koin data and submit handlers |

## 3. Active API route inventory

### Public and authentication

- GET /api/health — public health/readiness response.
- GET /api/config — public runtime configuration and feature readiness.
- GET /api/market — public legacy market snapshot.
- GET /api/auth/google/start and GET /api/auth/google/callback — Google OIDC redirect/callback.
- POST /api/auth/register, POST /api/auth/login, POST /api/auth/logout, GET /api/auth/me.
- GET/POST /api/admin/login, POST /api/admin/logout.
- GET/POST /api/owner/login, POST /api/owner/logout.
- POST /api/owner/bootstrap — first-owner bootstrap path; current routing/session defect described below.

### Member profile, notifications and Koin

- PATCH /api/profile — profile display-name update.
- POST /api/profile/password — current/new password validation, session revocation and reauthentication.
- GET /api/notifications — list the authenticated Member's notifications.
- POST /api/notifications — mark one or all of the authenticated Member's notifications read.
- GET /api/koin/policy — effective policy for the session user.
- GET /api/koin/account — account summary and round statistics.
- POST /api/koin/rounds — create one round.
- GET /api/koin/rounds?status=all|active|finished — session user's round history, max 100.
- GET /api/koin/rounds/{uuid} — session user's round detail.
- GET /api/koin/ledger?limit=1..100 — session user's ledger events.

### Admin and Owner

- GET /api/admin/users — Member directory.
- POST /api/admin/users/{uuid}/status — ACTIVE/FROZEN status change.
- GET /api/admin/invites — invite status/list.
- POST /api/admin/invites — currently locked; returns INVITATION_WHITELIST_LOCKED.
- GET /api/admin/audit — Admin audit view.
- GET /api/admin/koin/overview — aggregate Koin/account/round/policy-control summary.
- GET /api/admin/koin/policies — Global and Per User policy versions.
- POST /api/admin/koin/policies/global — Global policy version.
- POST /api/admin/koin/policies/per-user — one-user override.
- POST /api/admin/koin/pause — Global pause/resume control.
- POST /api/admin/koin/accounts/{uuid}/provision — manual Koin provisioning.
- GET /api/admin/koin/accounts/{uuid} — target Member account and recent ledger.
- GET /api/admin/koin/audit?limit=1..300 — policy audit events.
- GET /api/admin/koin/batches — batch records (currently not operational).
- GET /api/owner/admins, POST /api/owner/admins, DELETE /api/owner/admins/{uuid}.
- GET/POST /api/owner/system — global application pause control.
- GET /api/owner/audit — Owner audit view.

## 4. Request, response, validation and idempotency

- API responses use JSON success envelopes and structured error envelopes with code/message; JSON responses are no-store. The frontend API helper sends same-origin requests with credentials included.
- Member round creation reads only the server-resolved session user. Body fields are symbol, direction, stake and duration; Idempotency-Key is required. Supported source symbols are BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; directions are NAIK/TURUN; durations are 15, 30, 45, 60 and 300 seconds. A duplicate key with identical payload replays the original round; reuse with a different payload returns IDEMPOTENCY_KEY_REUSED.
- Round-create error codes include INVALID_SYMBOL, INVALID_DIRECTION, INVALID_DURATION, INVALID_KOIN_AMOUNT, KOIN_AMOUNT_OUT_OF_RANGE, KOIN_POLICY_PAUSED, KOIN_POLICY_NOT_CONFIGURED, KOIN_ACCOUNT_NOT_PROVISIONED, INSUFFICIENT_KOIN, INVALID_IDEMPOTENCY_KEY, IDEMPOTENCY_KEY_REUSED, ROUND_CREATE_FAILED and KOIN_REQUEST_FAILED.
- Global/Per User policy writes require Idempotency-Key, targetWinrate/winrate, a reason of at least five characters, and optional enabled/effectiveAt/expiresAt. Per User additionally requires userId or targetUserId referencing an active verified Member. The source rejects payout, payoutMultiplier, payoutFactor, distributionMode, mode and batchSize fields with UNSUPPORTED_POLICY_FIELD.
- Pause writes require Idempotency-Key, paused and a reason of at least five characters. Provisioning requires Idempotency-Key, amountKoin/amount and a reason of at least five characters; the target must be an active Member.
- Policy/provisioning errors include POLICY_REASON_REQUIRED, INVALID_WINRATE, INVALID_POLICY_SCHEDULE, TARGET_USER_NOT_VERIFIED, POLICY_REQUEST_REPLAY, PROVISION_REASON_REQUIRED, TARGET_USER_NOT_FOUND, PROVISION_REPLAY and IDEMPOTENCY_KEY_REUSED.
- GET round filter rejects values outside all/active/finished with INVALID_ROUND_FILTER. Ledger limit must be an integer from 1 to 100. Round detail is queried by both round ID and session user ID; missing or cross-account IDs return ROUND_NOT_FOUND (404).
- The API client preserves an idempotency key for pending round submission. No automatic exponential retry or Retry-After response header was found. Retry safety is based on reusing the same key and server-side replay lookup.

## 5. Authentication, role and ownership findings

- currentUser resolves a hashed session token against sessions and users, checks expiry and active status, then requireRole enforces role. Member Koin queries bind user.id from the server session; no client user_id override is used for Member account, round, ledger, profile or notification queries.
- Round resource-ID tampering is owner-scoped in SQL: SELECT ... WHERE id=? AND user_id=?; existing test coverage expects a cross-user round to return 404. Equivalent explicit A/B runtime coverage for every resource family is not established by this run.
- Session cookie selection is path-based: /api/admin/* selects biner_admin_session, /api/owner/* selects biner_owner_session, and Member routes use biner_session. handleKoinRequest allows role admin or owner for /api/admin/koin/*, but the outer path-based selector only resolves the Admin cookie. Whether Owner is intended to access Admin Koin remains BELUM DIKETAHUI; source behavior is internally inconsistent.
- Critical bootstrap defect: POST /api/owner/bootstrap is under /api/owner/*, so routeApi requires biner_owner_session before the bootstrap handler runs. Production has zero active Owner rows and zero owner_guard rows. A first Owner cannot reach this route using only a Member session. currentUser also does not enforce the owner_guard singleton. Candidate PR #102 contains Member-first atomic bootstrap, guard-bound session enforcement and CSRF protections, but it remains open/unmerged and is not deployed.
- PR #102 current head 46a0f23c4b704aea22421407b3e421eddfe23aa0; exact-head Actions #1460 SUCCESS. Independent human security review is still absent.
- PR #103 current head 15400886ce14569811c31be8c398e7023e9f21c5; exact-head Actions #1348 SUCCESS. It fixes the GLOBAL pause race at round INSERT in a candidate branch only; it remains draft/open/unmerged and is not deployed.

## 6. CORS, CSRF, rate limit and retry

- Current main contains no Access-Control-Allow-Origin/Methods/Headers/Credentials response headers and no explicit OPTIONS handler. The app's frontend uses same-origin requests; no supported cross-origin API contract is documented.
- Current main has no exact-Origin or Sec-Fetch-Site guard for cookie-authenticated unsafe requests. POST/PATCH routes rely on session cookies without the candidate PR #102 CSRF guard. This is a critical auth/API security gap until the candidate is reviewed, merged and deployed.
- rateLimitAuth uses a 15-minute failure window and blocks after eight failures per key. Control login checks an IP-keyed bucket. No general API rate limiter or Koin-specific request limiter was found. Candidate PR #102 adds atomic IP plus identity admission.
- No Retry-After header or automatic retry/backoff was found. Idempotency protects round creation, policy writes, pause and provisioning; read routes have no idempotency key.

## 7. Side effects and lifecycle semantics

- GET /api/koin/account, GET /api/koin/rounds, GET /api/koin/rounds/{uuid} and GET /api/koin/ledger call settleDueRounds for the session user before returning data.
- GET /api/admin/koin/overview calls settleDueRounds for all users. Thus these GET endpoints can perform settlement and ledger writes; this is a documented side effect, not a read-only HTTP operation.
- Scheduled Worker execution also invokes due-round settlement every minute. Settlement conditionally changes RUNNING to SETTLED; technical failures leave records available for a later attempt. No automatic refund is performed by the recovery path.
- Current resolver and round snapshot hardcode PROBABILITY. The API rejects distributionMode/mode/batchSize inputs. Production triggers also reject BATCH_QUOTA. Batch API is read-only and cannot make the batch mode operational.
- Current source payout range is 85–95% profit / 1.85x–1.95x total. Active ZIP requires 0.89–0.95 profit / 1.89x–1.95x total. Current production triggers enforce the older range.
- Production D1 CHECK accepts legacy .vxc symbols only; current API accepts the four canonical active-package symbols. The mismatch was reproduced in earlier isolated SQLite evidence; production D1 remains at migration 0028.

## 8. External consumers and live traffic

- Same-origin Member/Admin/Owner UI is the only active first-party HTTP client identified in source (src/ui.js API helper, credentials included).
- Google OIDC calls Google authorization, token and JWKS/certificate endpoints.
- Public /api/market uses legacy Kraken/Binance/CoinGecko market providers; the Koin engine does not consume those prices for outcome.
- Worker cron * * * * * invokes scheduled settlement.
- DIPAY_BASE_URL and callback constants remain in source, but Dipay invoice/callback routes are short-circuited as HTTP 410. Legacy wallet, deposit, withdrawal, exchange, trading, MOU and old market-rate/symbol API paths are also disabled with 410. No active payment consumer was established.
- Read-only Cloudflare telemetry dry-run for 2026-12-15T22:28:17Z through 2026-12-16T22:28:17Z, filtered to script biner and /api/*, found GET /api/auth/me 401 (47), GET /api/market 200 (36), GET /api/market with status 0 (19), GET /api/admin/login 401 (8), GET /api/owner/login 401 (8), GET /api/config 200 (4) and GET /api/health 200 (4). No /api/koin/* or /api/admin/koin/* request appeared in the aggregate result. This is a 24-hour observed-traffic window, not proof that no external consumer exists.
- The telemetry query was dry/read-only. It did not retrieve request bodies, cookies, user identifiers or IP addresses.

## 9. Gate 0 decision and production boundary

**API INVENTORY: PARTIAL / NO-GO.** Source route mapping and session-scoped Member ownership are evidenced, but first-Owner bootstrap is unreachable, owner_guard is not enforced on current main, cookie/role routing is inconsistent for Admin Koin, unsafe cookie-authenticated requests lack CSRF origin checks, Koin has no dedicated rate limit, GET routes can settle/write, BATCH_QUOTA is unavailable, production symbol/payout constraints conflict with the active ZIP, and no Koin API traffic was observed in the sampled 24 hours.

- Production D1 read-only snapshot: 25 tables including internal _cf_KV and d1_migrations; 28 applied migrations through 0028_winrate_multiplier_contract.sql. owner_guard=0; active Owner=0; active Admin=1; active Member=3; Koin accounts/ledger/rounds/policy versions/policy audit/policy batches/Admin operations=0; policy-control singleton=1.
- All D1 statements in this run were SELECT-only. rows_written=0; changed_db=false.
- Public/auth pages, Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions and secret values were not changed.
- Audit branch changes are documentation/evidence only. No production deploy, DDL, DML, migration, provisioning, backup/export or restore was performed.

**Next exact task:** G0-RUN263-OWNER-SESSION-CSRF-AND-API-ROUTE-REGRESSION-REVIEW. Reproduce the current-main bootstrap/CSRF and Admin-Koin session-routing findings against isolated QA, inspect the exact-head PR #102/103 diffs and tests, and update the role/route decision without merging or deploying.
