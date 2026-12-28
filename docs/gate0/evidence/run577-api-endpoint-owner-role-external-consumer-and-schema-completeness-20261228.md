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
