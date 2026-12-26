# Run 519 — API Owner enforcement and external consumer inventory

**Timestamp:** 2026-12-26T09:34:26+07:00 Asia/Jakarta (2026-12-26T02:34:26Z)  
**Mode:** GitHub source inspection; Cloudflare control-plane GET; D1 SELECT only; Workers Observability aggregate/dry query; audit branch only.

## Authority and baseline

- Library: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- Repository main: 242fe22363af465aa926dbb27acfd1e89f68d711
- Audit branch before this run: audit/gate0-v11 at e4a28eabde022ec587caf9918d5d71e2c0977a88
- Worker: biner v89, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic.
- Domain: biner.my.id. D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Current-main source blobs: src/index.js c2cd7b2ba170b2858e347dc96e1bc340ec1b2735; src/koin-engine.js 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4.
- Deployed-v89 source commit: 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f; src/index.js 10ba2752bc426e1678fba64361c849df13e9471e; src/koin-engine.js 4affc928b4700af7db2c58a5f0486c3e5c7fb45f.

## Endpoint map

The current-main source defines the following route groups:

| Methods and paths | Auth source |
|---|---|
| GET /api/health, GET /api/config, GET /api/market | Public |
| GET /api/auth/google/start, GET /api/auth/google/callback | Public OAuth state/nonce |
| POST /api/auth/register, POST /api/auth/login | Public; IP/account rate limit |
| POST /api/auth/logout, GET /api/auth/me | Member session |
| GET/POST /api/admin/login, POST /api/admin/logout | Admin control session |
| GET/POST /api/owner/login, POST /api/owner/logout | Owner control session |
| PATCH /api/profile, POST /api/profile/password | Member session |
| GET/POST /api/notifications | Member session; SQL filters by session user.id |
| GET /api/koin/policy, GET /api/koin/account | Member session |
| POST/GET /api/koin/rounds, GET /api/koin/rounds/{uuid}, GET /api/koin/ledger | Member session; SQL filters by session user.id |
| GET /api/admin/koin/overview, GET /api/admin/koin/policies | Admin/Owner session |
| POST /api/admin/koin/policies/global, POST /api/admin/koin/policies/per-user, POST /api/admin/koin/pause | Admin/Owner session |
| POST /api/admin/koin/accounts/{uuid}/provision, GET /api/admin/koin/accounts/{uuid}, GET /api/admin/koin/audit | Admin/Owner session |
| GET /api/admin/koin/batches | Current main: 410 LEGACY_FEATURE_DISABLED |
| GET /api/admin/users, POST /api/admin/users/{uuid}/status, GET/POST /api/admin/invites, GET /api/admin/audit | Admin session |
| GET/POST /api/owner/admins, DELETE /api/owner/admins/{uuid}, GET/POST /api/owner/system, GET /api/owner/audit, POST /api/owner/bootstrap | Owner session; first-claim exception on current main |
| Legacy wallet, transaction, deposit, withdrawal, exchange, trading, Dipay and MOU paths | 410 LEGACY_FEATURE_DISABLED |

## Ownership and deployment discrepancy

- Current-main currentUser resolves an active user through the hashed server session cookie. Member profile, notification, Koin account, round, round-detail and ledger SQL uses the session-derived user.id; round detail also binds the requested UUID.
- Current-main Koin Admin access accepts Admin or Owner control sessions but does not apply an Admin–Member assignment predicate to overview, account detail, provisioning or PER_USER policy target. Any authenticated Admin/Owner can address a Member UUID.
- Deployed v89 has no owner_guard validation in currentUser and routes every /api/owner/* request through the Owner cookie before bootstrap. A first-claim Member cannot reach bootstrap; an authenticated Owner is rejected by the bootstrap handler. No production Owner is provisioned.
- Current-main first-claim bootstrap uses the Member session when no Owner cookie is present, validates a 256-bit bootstrap-key format, dual rate-limits IP/user and batches guard/role/session/audit writes. This fix is not deployed.
- PR #170 exact head ec95c22a4cf877d4264618f121f0afe8a5cfc30d is Draft/open/unmerged. Exact-head Biner CI 51851488482 and isolated D1 snapshot restore 51851486321 passed; formal reviews and inline review comments are empty. Candidate assignment/auth-generation changes remain QA-only.

## Request validation, errors, idempotency, security

- Round create body: symbol, direction, durationSeconds or duration, stake or amount or koin; Idempotency-Key is required and must be 16–128 characters.
- Policy writes: targetWinrate/winrate, enabled, effectiveAt, expiresAt, reason; payout, multiplier, distributionMode and batch fields are rejected.
- Pause write: paused, reason, Idempotency-Key.
- Provisioning: amountKoin/amount, reason, Idempotency-Key; target must be an active Member.
- Koin response errors use {ok:false,error:{code,message}}. Representative codes: INVALID_IDEMPOTENCY_KEY, INVALID_SYMBOL, INVALID_DIRECTION, INVALID_DURATION, KOIN_STAKE_OUT_OF_RANGE, INSUFFICIENT_KOIN, KOIN_POLICY_PAUSED, KOIN_POLICY_NOT_CONFIGURED, IDEMPOTENCY_KEY_REUSED, POLICY_REQUEST_REPLAY, PROVISION_REPLAY, TARGET_USER_NOT_FOUND, INVALID_ROUND_FILTER, ROUND_NOT_FOUND and LEGACY_FEATURE_DISABLED.
- Full JSON Schema/OpenAPI definitions and exhaustive per-route response contracts are BELUM DIKETAHUI. Current main manually validates fields; body size/content-type limits are not evidenced.
- Current-main auth/control/bootstrap throttling uses an 8-attempt/900-second window across relevant IP and account keys. No general Koin API rate limiter, Retry-After header or automatic retry/backoff was found.
- Current main checks Origin and Sec-Fetch-Site for mutations. Neither current main nor v89 has an explicit OPTIONS preflight handler or Access-Control-Allow-Origin. v89 does not have the mutation Origin/Fetch-Metadata check.
- GET account, rounds, detail, ledger and Admin overview invoke settleDueRounds; they can write settlement state. The minute cron also invokes settlement.

## External consumer observation

- OTel aggregate/dry timeframe: 2026-12-25T02:31:39Z through 2026-12-26T02:31:39Z.
- Query IDs: e09dly1dsxzrsnf5lxpgry7e (API paths), 6n0l2k1gu1rodvmhaiapi7n3 (Koin paths).
- Observed destination hosts: biner.my.id and biner.premiumdigital-id.workers.dev. GET /api/market: 34 requests total; GET /api/config: 11; GET /api/health: 11. Koin-only filter returned zero rows.
- Destination host does not identify the caller. No direct external caller identity or long-term client registry was established. Worker topology showed no named incoming service-binding consumer. External clients and legacy callback ownership remain BELUM DIKETAHUI.
- Aggregate-only query selected no IP, cookie, user-agent or user record.

## Production D1 read-only check

- Latest applied migration: 0028.
- users: 12 rows; owner_guard: 0 rows.
- koin_accounts, koin_admin_operations, koin_ledger, koin_rounds, koin_policy_versions and koin_policy_audit: 0 rows each.
- users.auth_epoch and sessions.auth_epoch are absent; admin_user_assignments is absent.
- All SQL was SELECT against the production D1 catalog/counts. Query metadata: rows_written=0; changed_db=false; changes=0.

## Audit-branch regression fix

The five direct request.json() calls in Koin POST handlers previously allowed malformed JSON SyntaxError to fall through the generic error handler as HTTP 500. The audit branch now uses readKoinJson() and returns HTTP 400 INVALID_JSON. A new regression test covers Member round create, Global and Per User policy writes, Global pause and manual provisioning. This source/test patch is confined to audit/gate0-v11; it is not on main and is not deployed.

## Decision

API inventory is PARTIAL. Gate 0 remains NO-GO because deployed Owner bootstrap and current-main Admin–Member assignment enforcement are incomplete, production schema/Worker parity is absent, and complete runtime request/response schemas and external caller identities remain unknown.

No public/auth page, production Worker, production D1, balance, ledger, round, settlement, user, secret, binding, domain or traffic was changed. No production migration or deployment occurred.



## Run 519 live binding and route-surface addendum

- Worker settings were read via Cloudflare GET. Binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, DB (D1). Owner-related names returned an empty list; no secret values were accessed.
- Production role aggregate: 1 ACTIVE Admin, 11 ACTIVE Member, 0 Owner. Read-only ownership check: admin_user_assignments table 0; users.auth_epoch 0; sessions.auth_epoch 0; owner_guard rows 0.
- Current-main legacy routes intercepted as 410 include Dipay callback/invoice/status, trading open/position close, Admin trade settlement, Admin/Owner deposit and withdrawal proof/approval, MOU list/sign/admin/acknowledge, and legacy /api/market rates/symbol query variants. These are not active external consumer contracts.
- Production config parity: current main advertises max stake 50,000.00 Koin; deployed v89 source advertises 100,000.00 Koin. Current main returns 410 for /api/admin/koin/batches; deployed v89 still reads legacy batch rows.
- Fresh query metadata remains rows_written=0; changed_db=false; changes=0.


## Exact-head CI completion

- Audit code/test commit 909f1d99a3d34b57dcc0fabeb19266c104e883ff passed Biner CI #3379 / 51885027172 and push CI #3378 / 51885021992.
- npm run check: PASS. Full isolated local D1 migration history: PASS. npm test: 434 passed, 0 failed; new malformed-JSON tests 110–114 all passed.
- Deployment and production restore jobs were SKIPPED. No production resource was changed.
