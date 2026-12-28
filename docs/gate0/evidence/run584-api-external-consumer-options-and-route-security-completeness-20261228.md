# Run 584 — API, external-consumer, OPTIONS and deployed-v89 security recheck

**Task ID:** G0-584-API-EXTERNAL-CONSUMER-OPTIONS-AND-ROUTE-SECURITY-COMPLETENESS-001  
**Timestamp:** 2026-12-28T18:26:22+07:00 Asia/Jakarta  
**Mode:** Read-only production inspection; source and CI inspection through the existing repository.

## 1. Authority and source identity

- Library package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP CRC/integrity: PASS.
- Embedded `MANIFEST.json`: 64/64 file SHA-256 entries verified.
- README root, Master Plan, product decision, 11 December revision, Admin Winrate spec, Gate 0 checklist and public-baseline template reopened. BOS 15/19 December amendments override only the retired BATCH_QUOTA and corrected payout-factor decisions.
- Repository: `aryaandrayugabali01-hue/bin`.
- Main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`; pre-run HEAD `ebc5a5e008a0360cb705a6268eb851df771270a3`.
- Current-main source blobs: `src/index.js` `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.

## 2. Deployed Worker source and configuration

Cloudflare read-only Get Worker Version and Script Content v2 were queried for the active production Worker.

- Active version: 89; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; traffic 100%.
- Script Content v2 response: 2,571,499 bytes; SHA-256 of the raw content response `f0fb0c319998e65040874e7c47c3a8f2892542c308627129b2585c0f6a651ee4`. This is the content/v2 response hash, not a per-module hash.
- Version metadata lists secret binding names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; it does not list `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. No secret values were read or recorded.
- Deployed v89 `currentUser()` resolves the session cookie and active user, but its SQL does not check `owner_guard` or singleton Owner count. The bundle contains Owner bootstrap code and `owner_guard` references, but that is not equivalent to enforcing the Owner guard on every session read.
- Deployed v89 has no `auth_epoch`, no `admin_user_assignments`, and no `CROSS_ORIGIN_FORBIDDEN` or `Sec-Fetch-Site` write guard.
- Deployed v89 has no explicit OPTIONS handler and no `Access-Control-Allow-*` header.
- Current-main has the Owner guard in `currentUser()`, an Admin/Owner Koin session helper, and an Origin / Fetch Metadata guard for unsafe methods. Current main also has no explicit OPTIONS handler or Access-Control-Allow headers. The object named `CORS_HEADERS` contains security headers only: nosniff, Referrer-Policy, X-Frame-Options and Permissions-Policy.

## 3. Current-main API route and owner contract

### Public/system
- `GET /api/health`
- `GET /api/config`
- `GET /api/market` (legacy market snapshot; not the approved Koin Market Reference contract)

### Authentication
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- `GET /api/auth/google/start`, `GET /api/auth/google/callback`
- `GET/POST /api/admin/login`, `POST /api/admin/logout`
- `GET/POST /api/owner/login`, `POST /api/owner/logout`, `POST /api/owner/bootstrap`

### Member Koin
- `GET /api/koin/policy`
- `GET /api/koin/account`
- `POST /api/koin/rounds`
- `GET /api/koin/rounds`
- `GET /api/koin/rounds/{uuid}`
- `GET /api/koin/ledger`

### Admin Koin
- `GET /api/admin/koin/overview`
- `GET /api/admin/koin/policies`
- `POST /api/admin/koin/policies/global`
- `POST /api/admin/koin/policies/per-user`
- `POST /api/admin/koin/pause`
- `POST /api/admin/koin/accounts/{uuid}/provision`
- `GET /api/admin/koin/accounts/{uuid}`
- `GET /api/admin/koin/audit`
- `GET /api/admin/koin/batches` → HTTP 410 `LEGACY_FEATURE_DISABLED`

### Profile, notifications and control
- `PATCH /api/profile`, `POST /api/profile/password`
- `GET/POST /api/notifications`
- Admin: `GET /api/admin/users`, `POST /api/admin/users/{uuid}/status`, `GET/POST /api/admin/invites`, `GET /api/admin/audit`
- Owner: `GET/POST /api/owner/admins`, `DELETE /api/owner/admins/{uuid}`, `GET/POST /api/owner/system`, `GET /api/owner/audit`

Member Koin ownership is server-session-derived. Member account, round, detail and ledger SQL binds `user.id`; round creation does not accept a client `user_id`. Per User policy and provisioning accept an explicit target Member ID and validate the target. Current main permits both Admin and Owner through `requireKoinAdminUser()`; the final product authority does not explicitly settle Owner permission for Koin Admin APIs, so that boundary remains **BELUM DIKETAHUI**.

## 4. Side effects, idempotency and rate limits

- `POST /api/koin/rounds` requires `Idempotency-Key`; the server binds the round owner to the session user.
- Policy writes, Global pause and manual provisioning also use idempotency keys. Policy and audit writes use a D1 batch.
- `GET /api/koin/account`, `GET /api/koin/rounds`, `GET /api/koin/rounds/{uuid}`, `GET /api/koin/ledger`, and `GET /api/admin/koin/overview` call `settleDueRounds()`. They are GET routes with possible settlement/account/ledger writes when due rounds exist. External consumers must not treat these routes as strictly read-only.
- Registration and login use the existing auth-attempt limiter. No dedicated Koin route limiter was found in current-main `koin-engine.js`.
- Prior Run 581 Cloudflare edge inventory found only the leaked-credential rate-limit rule (5 requests / 10 seconds); it is not a Koin endpoint quota.
- UI requests use same-origin credentials and Idempotency-Key for relevant writes; automatic retry/timeout behavior is not implemented in the Koin UI client.
- Cross-origin behavior has no allowlist/preflight contract. Current-main unsafe methods reject mismatched Origin or cross-site Fetch Metadata with 403 `CROSS_ORIGIN_FORBIDDEN`; deployed v89 does not contain that guard.

## 5. External consumers and live HTTP evidence

- Connected GitHub code searches for `/api/koin/rounds` and `https://biner.my.id/api` returned no indexed matches outside the inspected repository. This is not proof that no external client exists.
- Cloudflare Worker architecture discovery did not surface a named Worker service-to-service caller for the selected Worker. Run 581 account inventory found 15 Workers; only `biner` and `biner-qa` contained BINER domain/Koin path references. External browser/mobile/partner consumers outside the account/repository remain **BELUM DIKETAHUI**.
- Direct web retrieval of `https://biner.my.id/api/health`, `/api/config`, and `/` returned an access error from the web retrieval service. Live HTTP status and headers are therefore not inferred. Run 581 OPTIONS probes previously failed before HTTP due DNS resolution; live OPTIONS status remains **BELUM DIKETAHUI**.

## 6. Production D1 read-only schema check

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Latest applied migration returned by `d1_migrations`: `0028_winrate_multiplier_contract.sql`.
- `koin_policy_batches` and batch compatibility columns remain in schema. New policy inserts are blocked by `koin_policy_config_only_winrate` unless GLOBAL is PROBABILITY; new rounds are blocked by `koin_round_probability_only` unless PROBABILITY with no batch references. The batch table itself has a no-delete trigger but no dedicated insert/update retirement guard.
- Production `koin_rounds.symbol` CHECK still contains legacy `.vxc` symbols; current main accepts the four approved visual symbols. Production stake trigger remains 100.00–100,000.00 Koin, not the approved 100.00–50,000.00 Koin.
- Read-only schema/migration queries: `rowsWritten=0`; no DDL/DML executed; `changed_db=false`.

## 7. CI and acceptance

- Audit branch Biner CI #4656 / run `52277756541`, exact audit HEAD `ebc5a5e008a0360cb705a6268eb851df771270a3`: SUCCESS.
- Job steps passed: source packing, dependency install, full local D1 migration history, source and regression tests.
- Node test summary: 441 passed, 0 failed, 0 skipped.
- Production Worker deployment job: SKIPPED.
- PR #170 remains OPEN/DRAFT/UNMERGED; independent formal review remains outstanding.

## 8. Gate 0 decision and impact

API inventory is now source-mapped for current main and directly compared with the deployed v89 source, but it remains **PARTIAL / NO-GO**. Critical blockers: deployed-v89 Owner/session and same-origin security parity, production D1 0028 schema/symbol/stake parity, missing Koin-specific rate limit, unspecified Owner Koin permission, external consumers outside known resources, and live OPTIONS/HTTP response evidence.

Production impact: public pages NO; auth pages NO; Worker NO; D1 NO; balances NO; ledger NO; rounds NO; settlements NO; users NO; secrets/bindings/domain/traffic NO. Production D1 inspection was read-only; no side-effecting Koin GET was invoked.
