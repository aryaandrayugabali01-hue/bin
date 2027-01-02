# Run 506 — Deployed API, dynamic route, auth, and ownership trace

Timestamp: 2026-12-25T20:22:42+07:00 (Asia/Jakarta). Mode: production read-only inspection plus isolated QA evidence. No production writes.

## 1. Authority and repository identity

- Authoritative Library package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS; 65 entries. The archive contains one wrapper directory, `BINER_Rencana_Pengerjaan_Member_v1.1/`; README.md at that project root and the named authority documents were read.
- Repository: `aryaandrayugabali01-hue/bin`; main `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`; HEAD before this run `d929281281b2fab824af0406a5b7b350db0d6189`. GitHub compare confirms audit branch is ahead of main by 574 commits and behind by 0; merge base is current main. No second GitHub identity was used.

## 2. Deployed Worker and D1 identity

- Worker `biner`, deployed version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Custom domain `biner.my.id`; workers.dev `biner.premiumdigital-id.workers.dev` remains enabled; cron `* * * * *`; binding `DB` → `biner-db`.
- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028_winrate_multiplier_contract.sql`, applied at `2026-12-15 04:30:11`.
- Deployed script-content API response: 2,570,868 bytes. Extracted source-map module `src/index.js` SHA-256: `364ef8680c91e1c89856bdfa8a794de00640525d49f227eac60dac0464fc278e`. Cloudflare does not expose a source Git commit SHA for this deployed artifact; source-to-commit parity remains BELUM DIKETAHUI.
- Deployed secret-name metadata only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were never read.

## 3. Deployed v89 route/method inventory

The following is the actual deployed v89 source map, not a claim about current main or an unmerged candidate.

### Public and authentication

- `GET /api/health`, `GET /api/config`, `GET /api/market`: public.
- `GET /api/auth/google/start`, `GET /api/auth/google/callback`: public OAuth redirect/callback.
- `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`: Member session namespace.
- `GET /api/admin/login`, `POST /api/admin/login`, `POST /api/admin/logout`: Admin control session.
- `GET /api/owner/login`, `POST /api/owner/login`, `POST /api/owner/logout`: Owner control session.
- `GET /api/market?symbol=...` and `GET /api/market?rates=...` are intercepted as legacy and return HTTP 410; plain `GET /api/market` remains a legacy public market snapshot, not the BINER Koin Market Reference contract.

### Member account and notification APIs

- `PATCH /api/profile`: body `{name}`; writes the authenticated session user's display name.
- `POST /api/profile/password`: body `{currentPassword,newPassword}`; updates the authenticated session user's password and revokes/reissues sessions.
- `GET /api/notifications?unread=true|false&limit=1..100`: returns `items` and `unreadCount`.
- `POST /api/notifications`: either `{markAllRead:true}` or `{notificationId}`; target query includes session-derived `user.id`.

### Member Koin APIs

- `GET /api/koin/policy`: resolves effective policy for session-derived Member ID; returns configured/paused and policy scope/effective winrate/version fields.
- `GET /api/koin/account`: returns account and round aggregates; calls `settleDueRounds(env,user.id)` before responding.
- `POST /api/koin/rounds`: body accepts symbol, direction, durationSeconds/duration, stake/amount/koin; requires `Idempotency-Key` length 16–128. Response contains `round`, `account`, and replay flag.
- `GET /api/koin/rounds?status=all|active|finished`: returns up to 100 session-owned rounds; calls settlement first.
- `GET /api/koin/rounds/{round_uuid}`: detail query constrains both round ID and session-derived `user.id`; calls settlement first.
- `GET /api/koin/ledger?limit=...`: returns only the session user's ledger; calls settlement first.
- Koin handler accepts `role=user` for Member endpoints. A free client `user_id` is not used for Member account/round/ledger ownership.

### Admin/Owner Koin APIs

- `GET /api/admin/koin/overview`: Admin/Owner; returns pause/global policy/account/round/audit aggregates. It calls `settleDueRounds(env)` and can mutate due rounds despite being GET.
- `GET /api/admin/koin/policies`: returns GLOBAL and PER_USER policy lists.
- `POST /api/admin/koin/policies/global`, `POST /api/admin/koin/policies/per-user`: require idempotency key; body includes targetWinrate/winrate, enabled, effectiveAt, expiresAt, reason. Payout/multiplier/distributionMode/batchSize fields are rejected.
- `POST /api/admin/koin/pause`: requires idempotency key; body includes paused and reason; D1 update and audit are batched.
- `POST /api/admin/koin/accounts/{user_uuid}/provision`: requires idempotency key; body amountKoin/amount and reason.
- `GET /api/admin/koin/accounts/{user_uuid}`: returns account and recent ledger.
- `GET /api/admin/koin/audit`: audit listing.
- `GET /api/admin/koin/batches`: read-only legacy archive listing only; no POST batch route found.
- Admin Koin handler allows roles admin/owner. Deployed v89 has no Admin-to-Member assignment check.

### Admin/Owner control APIs

- `GET /api/admin/users`; `POST /api/admin/users/{user_uuid}/status` with status ACTIVE/FROZEN.
- `GET /api/admin/invites`; `POST /api/admin/invites` returns 403 `INVITATION_WHITELIST_LOCKED`.
- `GET /api/owner/admins`; `POST /api/owner/admins`; `DELETE /api/owner/admins/{admin_uuid}`.
- `GET /api/owner/system`; `POST /api/owner/system` with paused/reason.
- `GET /api/admin/audit`; `GET /api/owner/audit`.
- `POST /api/owner/bootstrap` is present in source but is unreachable for first-claim Member and unusable for an already-authenticated Owner on deployed v89; see Section 5.

### Retired routes

The deployed router returns HTTP 410 `LEGACY_FEATURE_DISABLED` for old wallet, transaction, deposit, withdrawal, exchange, trading, Dipay invoice/callback/status, old Admin trade/deposit/withdrawal operations, old Owner wallet/activity/proof, and MOU read/sign/acknowledge routes. Dynamic UUID patterns are also intercepted before normal auth/handler routing. These routes are not active payment or top-up capabilities.

## 4. Validation, errors, idempotency, rate limits, and security

- Koin amount parser uses integer cents and rounds non-zero fractional cents upward. Deployed v89 stake bounds are 100.00–100,000.00 Koin; accepted symbols remain legacy broker symbols `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`, not the four locked visual-reference symbols.
- Koin round POST, policy changes, pause, and provisioning use `Idempotency-Key`; duplicate identical round requests return the stored round, while key reuse with a different payload returns 409. Other profile/notification writes do not have the same idempotency contract.
- Representative errors: 400 `INVALID_IDEMPOTENCY_KEY`, `INVALID_SYMBOL`, `INVALID_DIRECTION`, `INVALID_DURATION`, `KOIN_STAKE_OUT_OF_RANGE`; 401 `UNAUTHENTICATED`; 403 `FORBIDDEN`; 404 `NOT_FOUND`; 409 `IDEMPOTENCY_KEY_REUSED`, `INSUFFICIENT_KOIN`, `KOIN_ACCOUNT_NOT_PROVISIONED`; 503 `KOIN_POLICY_PAUSED`, `KOIN_POLICY_NOT_CONFIGURED`; retired routes return 410.
- Auth rate limiter uses `auth_attempts`: threshold 8 attempts and 900-second block window. No general API rate limiter was found in deployed v89; the deployed Owner bootstrap path has no dual IP/user limiter.
- Cookies are Secure and HttpOnly; Member/Admin default SameSite=Lax and Owner SameSite=Strict. Deployed v89 source has no Origin/Sec-Fetch-Site mutation check, no Access-Control-Allow-* header and no explicit OPTIONS/CORS handler. Current main source does add Origin/Sec-Fetch-Site validation for mutations (main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`, lines 602–611); this is not live in v89.
- `readJson` only calls `request.json()` and maps parse failure to 400; explicit content-type/payload-size limits and a complete per-route JSON schema are BELUM DIKETAHUI.
- No internal Worker service binding appeared in the one-hop architecture scan. Direct external HTTP consumers of the custom domain/workers.dev are BELUM DIKETAHUI.

## 5. Critical Owner bootstrap discrepancy

Deployed v89 source-map evidence:

- `src/index.js` lines 593–596 select `biner_owner_session` for every `/api/owner/*` path, including `/api/owner/bootstrap`, and call `requireUser` before the bootstrap handler.
- `src/index.js` lines 651–662 then reject `user.role==='owner'` with 409 `Akun ini sudah menjadi owner`. A Member cannot reach the handler because the Owner cookie is required; an Owner reaches it only to be rejected. The first-claim route is therefore unusable on deployed v89.
- If Owner username/password bindings existed, the route would return 403 `OWNER_LOGIN_SEPARATE`; the live secret-name list has neither Owner credential nor bootstrap-key bindings. v89 compares bootstrap key with direct string equality and performs guard insert, role promotion, and audit as separate writes.
- This corrects the older Run503 statement that deployed v89 bootstrap uses the Member session path. That statement was not supported by the deployed route order and is superseded by this direct source trace.

Current main and candidate comparison:

- Current main `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` explicitly detects first-claim bootstrap, falls back to the Member session when no Owner session exists, checks Origin/Sec-Fetch-Site, and batches guard/role/session/audit changes. It requires auth_epoch schema capability and fails closed when the production D1 0028 schema is missing it.
- PR #170 candidate head `0734662318b75f47d58800b142b5f516a66e8fc9` adds auth-generation fencing, Owner guard-bound session validation, Admin–Member assignment enforcement, constant-time bootstrap-key comparison and atomic bootstrap/recovery.
- Candidate exact-head CI #51755738504 and isolated D1 restore #51755731361 both pass 483/483. PR #170 remains Draft/open/unmerged and has zero formal reviews/comments. Candidate QA is not production acceptance.

## 6. Production D1 read-only evidence

- 25 tables including Cloudflare internal `_cf_KV` (24 application tables); 34 triggers.
- Latest migration 0028.
- Owner users: 0; owner_guard rows: 0; owner_guard table exists.
- `admin_user_assignments`: absent. `users.auth_epoch`: absent. `sessions.auth_epoch`: absent.
- Koin accounts: 0; Admin Koin operations: 0; Koin ledger: 0; Koin rounds: 0; policy versions: 0; policy audit: 0; policy batches: 0.
- Legacy `wallets`: 18 rows.
- The only trigger name matching batch is `koin_policy_batches_no_delete`; no batch INSERT/UPDATE guard is present. Schema still contains BATCH_QUOTA compatibility columns/checks. The round/policy guards restrict new policy/round use, but the batch archive table itself is not write-immutable in production.
- All executed statements were SELECT/PRAGMA. Every returned query meta had `rows_written=0`, `changed_db=false`, `changes=0`.

## 7. Decision

Gate 0 remains **NO-GO**. Critical blockers: deployed Owner bootstrap is unreachable and no Owner auth secrets exist; production D1 lacks auth_epoch and Admin assignment schema; production Worker is not current-main source; Admin Koin lacks assignment isolation; stake cap is 100,000 instead of 50,000; BATCH_QUOTA archive writes are not fully guarded; CORS/CSRF protections differ from current main; public baseline remains partial; external consumers and complete per-route response schemas remain BELUM DIKETAHUI.

Production boundary: public/auth pages, Worker, D1, bindings, secrets, domain, traffic, Member balances, ledger, rounds, settlements, and users were not changed.
