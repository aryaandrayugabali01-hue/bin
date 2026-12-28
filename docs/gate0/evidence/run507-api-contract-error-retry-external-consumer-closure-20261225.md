# Run 507 — API contract, errors/retry, and external consumer audit

**Timestamp:** 2026-12-25T21:28:40+07:00 (Asia/Jakarta) / 2026-12-25T14:28:40Z  
**Authority:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Authority SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository:** aryaandrayugabali01-hue/bin  
**Branch:** audit/gate0-v11  
**Parent audit HEAD:** 9b819af6ab996b84e543ddddbcd59525d8bb18de  
**Main:** 242fe22363af465aa926dbb27acfd1e89f68d711

## 1. Authority and baseline

- ZIP SHA matches the required digest; 65 entries; unzip -t returned No errors detected.
- README and Master Plan were reopened. Explicit BOS amendments remain higher priority only for their stated scopes: PROBABILITY only; 50,000 Koin cap; non-cash closed loop; initial Koin zero; manual Admin provisioning; Top Up disabled; profit r=0.85–0.95 separate from Admin Winrate.
- Worker biner active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, 100% traffic; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Cloudflare deployment run 49463356231 confirms deployed source commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f and logs the same active version ID. Deployed source blobs: src/index.js 10ba2752bc426e1678fba64361c849df13e9471e; src/koin-engine.js 4affc928b4700af7db2c58a5f0486c3e5c7fb45f.
- Current main source blobs: src/index.js c2cd7b2ba170b2858e347dc96e1bc340ec1b2735; src/koin-engine.js 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4.
- D1 DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest applied migration 0028.

## 2. Koin API contract

Member routes:
- GET /api/koin/policy: session-derived Member; returns configured/paused and effective policy fields.
- GET /api/koin/account: returns account and aggregate round counts; calls settleDueRounds.
- POST /api/koin/rounds: requires Idempotency-Key 16–128 chars; body symbol, direction, durationSeconds or duration, stake or amount or koin; returns HTTP 201 {ok,round,account} or exact replay.
- GET /api/koin/rounds?status=all|active|finished: returns up to 100 session-owned rounds; calls settlement.
- GET /api/koin/rounds/{uuid}: query binds both round UUID and session-derived user.id; calls settlement.
- GET /api/koin/ledger?limit=1..100: returns session-owned ledger; calls settlement.

Current main validates symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD; directions NAIK/TURUN with UP/DOWN aliases; durations 15/30/45/60/300 seconds; stake 100.00–50,000.00 Koin. Deployed v89 accepts legacy .vxc symbols and up to 100,000.00 Koin.

Admin routes:
- GET /api/admin/koin/overview: control/global policy/account/round/audit aggregates; calls global settlement.
- GET /api/admin/koin/policies: global and per-user histories.
- POST /api/admin/koin/policies/global: Idempotency-Key; body targetWinrate or winrate, enabled, effectiveAt?, expiresAt?, reason.
- POST /api/admin/koin/policies/per-user: same plus userId or targetUserId; target must be active and verified.
- POST /api/admin/koin/pause: Idempotency-Key; body {paused,reason}; duplicate key returns 409 POLICY_REQUEST_REPLAY.
- POST /api/admin/koin/accounts/{userId}/provision: Idempotency-Key; body amountKoin or amount, reason; returns operation/account, exact replay returns replayed:true.
- GET /api/admin/koin/accounts/{userId}; GET /api/admin/koin/audit.
- GET /api/admin/koin/batches: deployed v89 returns historical rows; current main returns 410. No current batch policy or round creation is permitted.

No Top Up endpoint is active. Legacy wallet/deposit/withdrawal/exchange/Dipay/trading endpoints return 410 LEGACY_FEATURE_DISABLED.

## 3. Error, rate-limit, retry and CORS

- Success envelope {ok:true,...}; failure {ok:false,error:{code,message}}.
- Koin 400 codes: INVALID_IDEMPOTENCY_KEY, INVALID_KOIN_AMOUNT, KOIN_AMOUNT_OUT_OF_RANGE, INVALID_WINRATE, INVALID_EFFECTIVE_AT, INVALID_SYMBOL, INVALID_DIRECTION, INVALID_DURATION, KOIN_STAKE_OUT_OF_RANGE, INVALID_ROUND_FILTER, INVALID_LIMIT, POLICY_REASON_REQUIRED, UNSUPPORTED_POLICY_FIELD, INVALID_POLICY_SCHEDULE, PROVISION_REASON_REQUIRED.
- Other codes: 401 UNAUTHENTICATED; 403 FORBIDDEN; 404 ROUND_NOT_FOUND, TARGET_USER_NOT_VERIFIED, TARGET_USER_NOT_FOUND; 409 IDEMPOTENCY_KEY_REUSED, KOIN_ACCOUNT_NOT_PROVISIONED, INSUFFICIENT_KOIN, POLICY_REQUEST_REPLAY, PROVISION_REPLAY; 410 LEGACY_FEATURE_DISABLED; 503 KOIN_POLICY_PAUSED, KOIN_POLICY_NOT_CONFIGURED, KOIN_POLICY_CONTROL_UNAVAILABLE, ROUND_CREATE_FAILED; 500 KOIN_REQUEST_FAILED.
- Deployed v89 auth throttling: 8 failed attempts / 900 seconds per auth key; Owner bootstrap has no corresponding rate limiter. Current main adds dual IP/user throttling for login and bootstrap. No general API rate limiter.
- No Retry-After header, server retry schedule, or automatic client retry. UI api() calls fetch once and throws on non-2xx.
- No OPTIONS handler and no Access-Control-Allow-Origin. Current main rejects cross-origin mutation requests using Origin/Sec-Fetch-Site; v89 does not.
- Idempotency is required for round, policy, pause, and provisioning mutations. Pause duplicate key is rejected with 409 instead of replaying the original response. Other control mutations have no uniform idempotency contract.

## 4. External consumer telemetry

Cloudflare OTel query window: 2026-12-24T14:26:04.676Z through 2026-12-25T14:26:04.676Z, dataset otel, filter cloudflare.script_name=biner.

- Exact aggregate filter url.path starts_with /api/koin/ returned count 0.
- Observed request hosts for Biner were biner.my.id and biner.premiumdigital-id.workers.dev.
- Account-wide VaultCore and Pusat Laporan requests belong to distinct scripts (vault-core-gateway, pusat-laporan) and are not Biner API consumers.
- No named incoming service-binding consumer was found in the Cloudflare topology.
- Long-term external HTTP consumer registry remains BELUM DIKETAHUI; a 24-hour telemetry window cannot prove absence of all clients.

## 5. Auth and account isolation correction

- Current main src/index.js contains zero auth_epoch references and zero admin_user_assignments references. currentUser() checks session token hash/expiry, user ACTIVE status, and Owner singleton guard, but does not compare a session generation.
- Current main requireKoinAdminUser() accepts any Admin or Owner session; it does not enforce Admin–Member assignment.
- Current main Owner bootstrap uses one D1 batch and a Member-session fallback, but does not provide auth-generation fencing.
- PR #170 candidate source contains 55 auth_epoch references and 8 admin_user_assignments references. Exact candidate HEAD 0734662318b75f47d58800b142b5f516a66e8fc9; Biner CI 51755738504 and isolated restore 51755731361 both SUCCESS. PR #170 remains Draft/unmerged and has zero formal review submissions.
- Production D1 users has 14 columns without auth_epoch; admin_user_assignments is absent; owner_guard has zero rows.

This corrects the prior audit statement that current main itself fails closed on missing auth_epoch; that claim was not supported by current-main source and is withdrawn.

## 6. Production D1 read-only evidence

- Migration 0028.
- users 12; sessions 11; owner_guard 0.
- koin_accounts, koin_ledger, koin_rounds, koin_policy_versions, koin_policy_audit, koin_policy_batches, koin_admin_operations: 0 each.
- admin_user_assignments absent; users.auth_epoch absent.
- Previous 34-trigger inventory remains: batch archive has koin_policy_batches_no_delete only; INSERT/UPDATE retirement guards absent.
- Production stake cap remains 100,000.00 Koin.
- All SQL was SELECT/PRAGMA; rows_written=0, changed_db=false.

## 7. QA and release evidence

- Parent audit HEAD 9b819af6ab996b84e543ddddbcd59525d8bb18de: Biner CI 51792931939 / #3267 SUCCESS.
- Current main 242fe22363af465aa926dbb27acfd1e89f68d711: Biner CI 51418185764 / #2714 SUCCESS.
- PR #170 exact candidate 0734662318b75f47d58800b142b5f516a66e8fc9: CI 51755738504 / #3124 SUCCESS; isolated restore 51755731361 / #434 SUCCESS; PR remains Draft with zero independent formal reviews.
- PR #60 remains Draft/open/unmerged and audit-only.
- New Run507 docs commit triggers a new audit CI; no result is claimed until it completes.

## 8. Decision and production boundary

Gate 0 remains NO-GO. API source contract coverage improved, and deployed source commit identity is verified. Critical blockers remain production/main parity, Owner/auth generation, Admin assignment, migration 0028 parity, batch write retirement, public visual baseline, Market Reference entitlement/freshness, GET-triggered settlement recovery acceptance, independent security review, restore/rollback, and live acceptance.

No public/auth page, Worker, D1, binding, secret, domain, traffic, user, balance, ledger, round, settlement, or production configuration was changed.