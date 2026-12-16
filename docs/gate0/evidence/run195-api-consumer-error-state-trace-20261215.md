# Gate 0 Run 195 — API consumer, route, and error-state trace

- Timestamp: 2026-12-15T05:27:18+07:00 (Asia/Jakarta).
- Task: `G0-R195-API-CONSUMER-AND-ERROR-STATE-TRACE`.
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Archive `unzip -t` PASS; manifest 64/64 payload byte lengths and SHA-256 hashes PASS. README root, Master Plan, final product decisions, 11 December revision, Admin Winrate specification, Gate 0 checklist, data/API contract and flow were reopened.
- Repository: `aryaandrayugabali01-hue/bin`; main `38c5998dcdb11eb49f3b150d4f19836ef637239c`; audit branch `audit/gate0-v11`; starting audit head `6dff3fdad24b2c7fd09cc1a40e8daf292baa24aa`.
- Source blobs on main: `src/index.js` `7223896e43dfb229afc0d0d1e7d84a41874dbd18`; `src/ui.js` `44be5c618e1bd45d0c40200d2b570fd1f4a5e20a`; `src/market-data.js` `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `package.json` `1ea736de9b20ea4923714895b04354ccdd27557a`.
- Worker control plane: `biner` version 79, version ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`, deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`, traffic 100%; custom domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Worker architecture scan found no named incoming service binding; it does not prove the absence of arbitrary HTTP clients.
- Production D1: latest migration row is 22 / `0022_dipay_qris_invoices.sql`; 19 application tables plus Cloudflare internal `_cf_KV`; roles aggregate 1 ACTIVE Admin, 3 ACTIVE User, 0 Owner; `owner_guard=0`; `wallets=18`; `ledger=0`; `user_notifications=0`; `idempotency_requests=0`. All D1 statements were read-only SELECTs; `rows_written=0`; `changed_db=false`.

## 1. Current Worker route map

Source: `src/index.js`, current main SHA above. This is a source route map, not a complete live request/response capture.

| Route | Method | Gate / owner | Current behavior |
|---|---|---|---|
| `/api/health` | GET | Public | Returns DB health and explicit `KOIN_PREVIEW`, `realExecution=false`, legacy disabled, Koin engine and Admin Winrate NOT_CONFIGURED. Lines 462–465. |
| `/api/config` | GET | Public | Returns rounds disabled, initial provisioning 0 / ADMIN_MANUAL, limits/durations, Koin engine and Global/Per User NOT_CONFIGURED. Lines 466–468. |
| `/api/market` | GET | Public | Unparameterized public market ticker. `symbol` or `rates` query variants are retired with 410. Lines 469–475 and 419–436. |
| `/api/auth/google/start`, `/api/auth/google/callback` | GET | Public OAuth | Google OIDC start/callback. Lines 450–457. |
| `/api/auth/register` | POST | Public | Registration, input validation and IP/identifier auth throttling. Lines 477–517. |
| `/api/auth/login` | POST | Public | Member login, session cookie and audit. Lines 518–540. |
| `/api/auth/logout` | POST | Member cookie | Deletes current Member session. Lines 541–547. |
| `/api/auth/me` | GET | Member cookie optional | Returns current Member identity or 401. Lines 548–551. |
| `/api/admin/login` | GET / POST | Dedicated Admin cookie / credentials | Session check and Admin login. Lines 552–556. |
| `/api/admin/logout` | POST | Admin cookie | Revokes Admin session. Line 557 onward. |
| `/api/owner/login` | GET / POST | Dedicated Owner cookie / credentials | Owner login returns 503 `CONTROL_LOGIN_NOT_CONFIGURED` when Owner credentials are not bound. Lines 564–568 and 351–352. |
| `/api/owner/logout` | POST | Owner cookie | Revokes Owner session. Line 569 onward. |
| `/api/profile` | PATCH | Member session; target is `user.id` | Updates only the session user's display name. Lines 577–588. |
| `/api/profile/password` | POST | Member session; target is `user.id` | Verifies current password, changes own password, revokes own sessions and issues a replacement session. Lines 589–601. |
| `/api/notifications` | GET / POST | Member session; queries bind `user.id` | Lists own notifications and marks own notifications/all as read. Lines 602–632. |
| `/api/owner/bootstrap` | POST | Intended first-time Member bootstrap | Current shared session selector treats every `/api/owner/*` path as Owner-cookie-only before this handler. A first-time Member with only `biner_session` cannot reach the intended bootstrap path. Lines 577–578 and 633–645. |
| `/api/admin/users` | GET | Admin role | Lists user account metadata, bounded to 200. Lines 647–654. |
| `/api/admin/users/:id/status` | POST | Admin role; target ID from path | Validates UUID/status, rejects self-target and non-User roles, updates target User status. Line 655. |
| `/api/admin/invites` | GET / POST | Admin role | GET returns locked invite metadata; POST returns 403 `INVITATION_WHITELIST_LOCKED`. Lines 656–664. |
| `/api/owner/admins` | GET / POST | Owner role | Lists or creates Admin accounts. Lines 665–685. |
| `/api/owner/admins/:id` | DELETE | Owner role | Disables an Admin, protects last active Admin, revokes that Admin's sessions. Lines 686–701. |
| `/api/owner/system` | GET / POST | Owner role | Reads or changes global system pause. Lines 702–703. |
| `/api/admin/audit` | GET | Admin role | Reads bounded Admin audit scope. Line 704. |
| `/api/owner/audit` | GET | Owner role | Reads bounded global audit scope. Lines 705–708. |

All `/api/admin/*` and `/api/owner/*` protected branches pass through namespace role checks at lines 647–648. Protected requests resolve the cookie-selected session at lines 577–578.

## 2. Retired routes and absent Koin routes

- `isLegacyFinancialApiRoute()` runs before session resolution at lines 419–447. Retired paths return HTTP 410 / `LEGACY_FEATURE_DISABLED`.
- Retired families include legacy wallet/transactions, deposits, withdrawals, exchange, trading positions/open/close, Dipay invoices/callback, legacy Admin deposits/withdrawals/trades/positions/overview/accounts/wallet adjustment, Owner wallets/activity/proof, MOU list/sign/admin/public routes, and `/api/market?symbol=...` / `?rates=...`.
- `/api/trade/open` is normalized to `/api/trading/open` before the legacy retirement check.
- No active Koin endpoint exists for balance, reservation, create round, active/recover round, round history/detail, result/settlement, Koin ledger, statistics, effective winrate, policy, batch quota, or Admin Winrate persistence. A protected unknown Koin path reaches 404 after session resolution (or 401 without a valid Member session); a global pause can pre-empt non-exempt requests with 503.
- The UI's old market-symbol fetch path is part of legacy trading market UI, not the Koin Arena data path. Authenticated Member refresh deliberately skips the public ticker task.

## 3. Current in-repository Member API consumers

Source: `src/ui.js`.

| Caller / path | Method | Purpose / state behavior |
|---|---|---|
| Shared `api(path, options)` helper, line 3799 | fetch wrapper | Sends `credentials:'include'`, JSON content type, JSON body, optional `Idempotency-Key`; parses JSON and throws with server error code/message. No automatic retry/backoff. |
| `refresh()`, lines 4044–4065 | GET notifications + GET auth/me | For authenticated Member, uses `Promise.allSettled`; records notification error separately; clears legacy wallet/transaction/position arrays. It does not fetch any Koin resource. |
| `pollUserNotifications()`, line 5108; timer line 5154 | GET notifications every 30 seconds | Updates notification list/unread count; catches errors into `state.notificationsError`. |
| Notification read actions, line 5064 | POST notifications | Marks one notification or all as read; refreshes afterward. |
| Profile form, line 5151 | PATCH profile then GET auth/me | Updates current Member profile and refreshes identity. |
| Password form, line 5151 | POST profile/password | Changes the current Member password, then refreshes. |
| Login/register/logout handlers, lines 5135–5145 and 5064 | POST auth routes | Existing authentication flows. |

- No active Koin API call exists in the nine Koin screens. Home/Arena/Rounds/Log/Stats/Bag/Help remain static/local state for Koin-specific data.
- The authenticated Member refresh only calls notifications and auth/me; no balance, round, log, ledger, statistics, winrate or policy snapshot API is consumed.
- The source tree does not establish every caller outside this repository. The Cloudflare architecture scan found no named incoming service binding, but custom-domain and workers.dev HTTP endpoints remain reachable. External HTTP consumers, mobile apps, unindexed/private repositories and third-party callers remain **BELUM DIKETAHUI**.

## 4. Error, retry, rate-limit, CORS and idempotency behavior

- Standard JSON error envelope: `{ ok:false, error:{ code, message } }`; global Worker catch returns the supplied 4xx status/message or a generic 5xx message with `REQUEST_FAILED`. Source lines 23–30 and 752–755.
- Source-observed status/code classes include 400 validation / malformed JSON, 401 `UNAUTHENTICATED` or `INVALID_CREDENTIALS`, 403 `FORBIDDEN` / locked action / bootstrap failure, 404 `NOT_FOUND` / missing record, 409 conflict, 410 `LEGACY_FEATURE_DISABLED`, 429 `RATE_LIMITED`, 503 `SYSTEM_PAUSED` / control login not configured, and generic 500 `REQUEST_FAILED`.
- Auth attempt throttle: 8 failed attempts within a 900-second window, then a 900-second block; keyed by IP plus Member identifier or control-login role/IP. Lines 388–408 and 477–480 / 518–534. No general per-route API limiter was found in current main.
- No automatic retry, exponential backoff, or `Retry-After` behavior exists in the shared UI API helper. Notification polling retries only by the next 30-second interval.
- Response security headers include `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options`, and `Permissions-Policy`. No `Access-Control-Allow-Origin`, `Access-Control-Allow-Credentials`, or explicit `OPTIONS` handler was found. Cross-origin/preflight behavior was not live-tested in this run.
- Current main has no central `Origin` / `Sec-Fetch-Site` unsafe-method guard. A guard candidate exists on an unmerged audit/fix branch and is not part of production main.
- `readJson()` calls `request.json()`; it does not independently validate request Content-Type.
- Generic idempotency helper validates 16–128 character keys, scopes by user and operation, hashes payloads, replays completed responses, rejects payload reuse with 409, and reports in-progress with 409. The legacy financial routes that used it are now short-circuited to 410. No Koin operation uses this helper; no Koin dedup/recovery contract exists. No general stale PROCESSING recovery was found.

## 5. Ownership and critical auth findings

- Member identity is derived from the HttpOnly session cookie and the `sessions` row; Member profile and notification queries use server-derived `user.id`. Notification detail lookup includes both notification ID and session owner ID.
- Admin and Owner route namespaces use separate cookies and role checks.
- Current main `currentUser()` does not require a matching `owner_guard(singleton_id=1, owner_user_id=session_user)` for an Owner session. The live database currently has no Owner row and no guard row.
- First-time Owner bootstrap is also unreachable for the intended Member because the generic `/api/owner/*` cookie selector requires `biner_owner_session` before the bootstrap handler can inspect the Member's `biner_session`.
- Current Worker settings expose only Admin and Google secret binding names plus D1; Owner login/bootstrap secret bindings are absent. No secret values were read.
- These are source/control-plane findings. The existing non-production PR #62 contains a candidate remediation and Wrangler-local tests, but it remains separate from main/production and still needs independent security review and exact-head CI closeout before any release decision.

## 6. Current decision

- API route inventory: **PARTIAL** — current main route branches and Member call sites are source-mapped.
- Koin API integration: **ABSENT** — no Koin endpoints or Member Koin data consumers.
- External consumers: **BELUM DIKETAHUI** — one-hop architecture and accessible repository search do not identify arbitrary HTTP clients.
- Auth/ownership: **NO-GO** — Owner session guard and first-time bootstrap defects remain on main; Koin A/B ownership cannot be tested without Koin endpoints.
- CORS/CSRF: **NO-GO / unverified** — no explicit CORS/preflight contract or central unsafe-Origin check on main.
- Overall Gate 0 remains **NO-GO**. No functional Koin, balance, ledger, round, provisioning, schema or migration work is authorized by this evidence.

## 7. Change boundary

- Audit-only documentation is the only intended write in this run.
- Public pages: unchanged.
- Auth source/pages: unchanged.
- Production Worker/deployment/traffic: unchanged.
- Production D1 schema/data: unchanged; all D1 statements were SELECT-only, `rows_written=0`, `changed_db=false`.
- Balances, ledger, rounds, settlements, users, sessions and secrets: unchanged.
