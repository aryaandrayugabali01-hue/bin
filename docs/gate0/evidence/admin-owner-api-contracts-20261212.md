# Admin/Owner API Contract Inventory — Gate 0

**Task ID:** G0-API-ROUTE-CONTRACT-027  
**Inspection time:** 2026-12-12T13:32:00+07:00 (Asia/Jakarta)  
**Authoritative package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository:** aryaandrayugabali01-hue/bin  
**Current main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Source:** src/index.js blob 3404333204784e93bfa5aaba4bcc00dd12041dae (2,096 lines); src/ui.js blob 69928dc7dc539207d15e042b90d11c15574256d0  
**Environment:** source review + Cloudflare read-only metadata + D1 SELECT-only; no authenticated production route invocation.

## 1. Shared request, response, session and authorization contract

### JSON and error envelope

- Successful JSON responses use the route-specific object beginning with { ok: true, ... }.
- fail() returns HTTP status plus { ok: false, error: { code, message } }. Default fail code is BAD_REQUEST. Source: src/index.js:70-81.
- Malformed JSON from readJson() throws HTTP 400 without an explicit code; the outer fetch catch normalizes it to REQUEST_FAILED. No common request-body size/content-length limit is visible in the inspected Worker source. Source: 79-81, 2087-2090.
- Unmatched paths and method combinations fall through to HTTP 404 / NOT_FOUND. Source: 2013-2016.
- requireUser() returns 401 / UNAUTHENTICATED for absent, expired, inactive or invalid sessions. requireRole() returns 403 / FORBIDDEN. Source: 239-260.

### Session separation

- Member: biner_session.
- Admin: biner_admin_session, maximum age 2 hours, HttpOnly + Secure + SameSite=Lax.
- Owner: biner_owner_session, maximum age 4 hours, HttpOnly + Secure + SameSite=Strict.
- Session tokens are stored as hashes; currentUser resolves sessions.user_id to users.id and checks expiry plus ACTIVE status. Source: 236-260, 542-585.
- POST login creates/reuses the configured control account, records an audit event and sets the role-specific cookie. POST logout deletes the session hash, records logout audit when an actor exists, and clears the cookie. Source: 1067-1089.
- Admin login has configured ADMIN_USERNAME/ADMIN_PASSWORD and optional second configured pair, plus managed Admin accounts. Owner login requires OWNER_USERNAME and OWNER_PASSWORD. Login uses IP-keyed auth throttling; blocked attempts return 429 / RATE_LIMITED, invalid credentials return 401 / INVALID_CREDENTIALS, missing configuration returns 503 / CONTROL_LOGIN_NOT_CONFIGURED. Role mismatch and disabled control accounts return 403 / CONTROL_ROLE_MISMATCH or CONTROL_ACCOUNT_DISABLED. Source: 525-585, 587 onward.
- Current deployed Worker settings expose secret names ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET only. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are not present in the settings response. Secret values were not read.

### Namespace and pause gate

- After session resolution, every /api/admin/* route is centrally restricted to role admin and every /api/owner/* route to role owner. Source: 1092-1093, 1506-1507.
- The bootstrap route is dispatched before the central Admin/Owner role block, but the shared session selector is executed before the bootstrap handler. Because the selector assigns biner_owner_session to every /api/owner/* path, a normal Member cookie cannot reach the bootstrap handler. With an Owner cookie the handler rejects an already-Owner actor. This is a current-main reachability defect, not a successful bootstrap flow. Source: 1092-1093, 1492-1504.
- When system_control.is_paused=1, non-GET mutations are rejected with 503 / SYSTEM_PAUSED except listed login/logout paths and Owner system resume. A second pause check rejects all paths outside /api/owner/*, including Admin paths. Source: 960-961. The exact intended Admin access while paused is not defined by the active package and remains BELUM DIKETAHUI.

### Rate limit, retry, idempotency and CORS

- Source-backed route-specific login throttling exists for Admin/Owner login. No route-specific rate limiter was found on the inspected Admin/Owner read, create, review, pause, audit or proof routes.
- Idempotency-Key is required by the legacy Admin trade-settlement and Admin wallet-adjust routes; beginIdempotency validates 16–128 characters and request hash. Same key + different payload returns 409 / IDEMPOTENCY_KEY_REUSED; an in-progress ticket returns 409 / IDEMPOTENCY_IN_PROGRESS; completed work can replay its saved response. Source: 289-324, 1648-1698, 1930-1954.
- Other Admin/Owner writes do not use Idempotency-Key. Some review routes use conditional PENDING/SIGNED state transitions and atomic D1 batches; several other mutations write the business row and audit row in separate operations. Route-specific retry-after semantics are BELUM DIKETAHUI.
- CORS_HEADERS contains security headers only; no Access-Control-Allow-Origin/Methods/Headers or explicit OPTIONS route exists in the inspected source. Seven OPTIONS /api/health responses with 403 were recorded in the existing seven-day edge-analytics evidence. Exact Cloudflare edge rule and caller origin remain BELUM DIKETAHUI.
- First-party consumer is the same-origin SPA in src/ui.js. It calls Admin overview/deposit/withdrawal/user/position/trade/account/invite/MOU routes and Owner activity/system/admin/proof routes with the shared API helper. Source references: src/ui.js:4242, 4340-4342, 4559, 4581, 4867-4868. External API caller identities remain BELUM DIKETAHUI.

## 2. Current-main Admin and Owner route matrix

All routes below are source-verified in current main. This matrix describes legacy Admin/Owner capabilities, not the new Koin contract. None of the legacy asset, deposit, withdrawal, MOU or trade endpoints is an approved Koin funding or outcome interface.

### Owner routes

| Method and path | Guard | Request / validation | Success response | Errors and integrity notes |
|---|---|---|---|---|
| GET /api/owner/wallets | Owner | No body/query; reads up to 2,000 wallet/ledger combinations and filters users to role=user | { ok, wallets, summary } with available/locked, ledger totals/differences and synchronization flags | No cursor pagination or route limiter. Legacy multi-asset wallet data only. src/index.js:1508-1535. |
| GET /api/owner/activity | Owner | type all/deposit/withdraw; invalid type silently normalizes to all. limit 1–100 (default 50); offset 0–100000; from/to strict YYYY-MM-DD and ordered; search max 100 chars | { ok, data: { items, total, limit, offset, summary } }; item phone is masked, but bank/account/destination and audit location fields are returned | Invalid limit/offset/date/search returns 400. Items are approved legacy deposit/withdrawal records. Summary queries are global, not constrained to the item filters. No route limiter or Idempotency-Key. src/index.js:1537-1628. |
| GET /api/owner/deposits/:id/proof | Owner | UUID must match 36-character hex/hyphen pattern; deposit must be APPROVED and have proof | { ok, status, proofDataUrl } | Invalid ID 400; missing/unapproved proof 404 / PROOF_NOT_FOUND. Read access is audited. src/index.js:1956. |
| GET /api/owner/withdrawals/:id/proof | Owner | UUID pattern; withdrawal must be APPROVED and have payout proof | { ok, status, uploadedAt, proofDataUrl } | Invalid ID 400; missing proof 404 / PROOF_NOT_FOUND. Read access is audited. src/index.js:1957. |
| GET /api/owner/admins | Owner | No body/query | { ok, admins } | Returns Admin account IDs, display names, status and creation time. src/index.js:1968-1972. |
| POST /api/owner/admins | Owner | username 3–40 chars [A-Za-z0-9_.-]; password 10–128 chars | HTTP 201 { ok, admin: { id, username, status, createdAt } } | Invalid username/password 400; duplicate deterministic managed ID 409 / ADMIN_ID_EXISTS. Insert and audit are separate operations; no Idempotency-Key or route limiter. src/index.js:1973-1987. |
| DELETE /api/owner/admins/:id | Owner | Path ID uses hex/hyphen regex; no body | { ok, admin: { id, status: CLOSED } } | Missing/non-Admin 404 / ADMIN_NOT_FOUND; already CLOSED 409 / ADMIN_ALREADY_DISABLED; last active Admin 409 / LAST_ACTIVE_ADMIN. Status close + session deletion are batched; audit is subsequent. src/index.js:1989-2004. |
| GET /api/owner/system | Owner | No body/query | { ok, system: { paused, reason, updatedBy, updatedAt } } | No pagination or route limiter. src/index.js:2005. |
| POST /api/owner/system | Owner | paused boolean or string "true"; reason trimmed/max 180; when pausing reason must be at least 5 chars | { ok, system: { paused, reason, updatedBy, updatedAt } } | Missing/short pause reason 400 / PAUSE_REASON_REQUIRED. Update and audit are separate operations; no Idempotency-Key. Owner resume is the pause exception. src/index.js:2006. |
| GET /api/owner/audit | Owner | No body/query | { ok, logs } capped at 300 | No cursor pagination or route limiter. Returns all actors' audit rows in the selected window. src/index.js:2008-2011. |

### Admin routes

| Method and path | Guard | Request / validation | Success response | Errors and integrity notes |
|---|---|---|---|---|
| GET /api/admin/overview | Admin | No body/query | { ok, stats } with user, verification, frozen, position, deposit, withdrawal, ledger and legacy wallet aggregates | No pagination. Includes legacy IDR/USDT aggregates, outside the Koin-only scope. src/index.js:1746-1771. |
| GET /api/admin/accounts | Admin | No body/query; maximum 300 | { ok, accounts } with bank/account fields, wallet totals and transaction count | Query has no role=user filter; Admin response can include control-account rows when account fields exist. No pagination cursor or route limiter. src/index.js:1772-1779. |
| GET /api/admin/users | Admin | No body/query; maximum 200 | { ok, users } with role/status/profile/bank/account and last IP/location fields | Query has no role=user filter and returns all user roles. Data-minimization/visibility intent for Owner rows is BELUM DIKETAHUI. src/index.js:1780-1791. |
| POST /api/admin/users/:id/status | Admin | UUID path; body status ACTIVE or FROZEN; target cannot be actor and must have role=user | { ok, status, changed } | Invalid input 400 / INVALID_USER_STATUS; missing target 404 / USER_NOT_FOUND; self or non-user target 403 / ROLE_CHANGE_FORBIDDEN. UPDATE has role predicate but affected-row count is not checked before success response; audit is separate. No Idempotency-Key. src/index.js:1958. |
| GET /api/admin/deposits | Admin | No body/query; maximum 200, pending first | { ok, deposits } with amount and proofAvailable | Legacy deposit records only; no cursor or route limiter. src/index.js:1792-1795. |
| GET /api/admin/deposits/:id/proof | Admin | Path hex/hyphen ID; no body | { ok, proofDataUrl } | Missing proof 404 / PROOF_NOT_FOUND; handler does not constrain status in its SELECT. Read access is audited. src/index.js:1796-1802. |
| POST /api/admin/deposits/:id/(approve\|reject) | Admin | Body note trimmed/max 180; target must be PENDING | { ok, status } | Missing/already processed 404; Dipay-managed deposit 409 / DIPAY_MANAGED_DEPOSIT. Approve batches status, wallet credit, ledger, verification and audit; reject batches status and audit. No Idempotency-Key; conditional status is the dedupe guard. src/index.js:1839-1874. |
| GET /api/admin/withdrawals | Admin | No body/query; maximum 200, pending first | { ok, withdrawals } with amount/proof metadata | Legacy withdrawal records only; no cursor or route limiter. src/index.js:1803-1812. |
| POST /api/admin/withdrawals/:id/proof | Admin | Body proofDataUrl; max 1,850,000 characters and valid JPG/PNG/WEBP data URL; withdrawal must be APPROVED | { ok, id, proofAvailable, uploadedAt } | Invalid image 400 / INVALID_WITHDRAWAL_PROOF; unapproved/missing target 409 / WITHDRAWAL_NOT_APPROVED. Update + audit are batched. No Idempotency-Key. src/index.js:1813-1830. |
| GET /api/admin/withdrawals/:id/proof | Admin | Path hex/hyphen ID; withdrawal must be APPROVED and proof present | { ok, status, proofDataUrl } | Missing proof 404 / PROOF_NOT_FOUND. Read access is audited. src/index.js:1832-1837. |
| POST /api/admin/withdrawals/:id/(approve\|reject) | Admin | Body note trimmed/max 180; target must be PENDING; approve requires sufficient locked units | { ok, status, note } | Missing/already processed 404; inconsistent lock/transition 409. Approve consumes locked balance and records ledger; reject releases locked balance and records ledger. D1 batches include audit. External payout remains manual. No Idempotency-Key. src/index.js:1875-1916. |
| GET /api/admin/positions | Admin | No body/query; maximum 200 | { ok, positions } | Legacy trading positions; no cursor or route limiter. src/index.js:1918-1920. |
| GET /api/admin/trades | Admin | No body/query; maximum 300 open positions | { ok, trades } with margin and quantity | Legacy asset trading only; no cursor or route limiter. src/index.js:1631-1635. |
| POST /api/admin/trades/:id/settle | Admin | profitLoss signed decimal with up to 12 integer and 8 fractional digits; note max 180; Idempotency-Key required | { ok, id, status:CLOSED, margin, profitLoss, returnedBalance } | Missing/closed 404 / TRADE_NOT_PENDING; margin mismatch 409 / TRADE_MARGIN_MISMATCH; insufficient settlement balance 400 / INSUFFICIENT_SETTLEMENT_BALANCE; idempotency errors 400/409. Atomic position/wallet/ledger/notification/idempotency/audit batch. Legacy asset settlement, not Koin outcome. src/index.js:1636-1698. |
| POST /api/admin/wallet/adjust | Admin | Body userId, asset (default USDT), amount, direction (only exact SUBTRACT subtracts; other values act as ADD), note 5–180; Idempotency-Key required | { ok: true } | Current main does not validate target UUID or target role before applying the wallet UPDATE. Missing wallet/asset, insufficient balance or incomplete journal returns 409. Atomic wallet/ledger/idempotency/audit batch. This is a current-main target-role defect; see PR #40 candidate review. src/index.js:1922-1954. |
| GET /api/admin/mous | Admin | Optional includeSignature=true; maximum 100 | { ok, documents } | Can include signature data URL and investor details; no cursor/rate limit. src/index.js:1700-1708. |
| GET /api/admin/mous/:id | Admin | Strict UUID path | { ok, document } | Missing document 404 / MOU_NOT_FOUND. src/index.js:1709-1714. |
| POST /api/admin/mous | Admin | Optional documentNumber; if supplied must match NEX-MOU-YYYYMMDD-6HEX; unique number | HTTP 201 { ok, id, status:PENDING_SIGNATURE, documentNumber, bodyHash, shareUrl } | Invalid number 400 / INVALID_MOU_NUMBER; duplicate 409 / MOU_NUMBER_EXISTS. No Idempotency-Key; create + audit use a D1 batch. Legacy MOU, not Koin. src/index.js:1716-1735. |
| POST /api/admin/mous/:id/acknowledge | Admin | Strict UUID path; no body | { ok, id, status:SIGNED, adminAcknowledgedAt } | Not signed/already acknowledged 409 / MOU_NOT_AWAITING_ADMIN. Conditional update, then audit separately. src/index.js:1736-1744. |
| GET /api/admin/invites | Admin | No body/query; maximum 100 | { ok, invites, allowedCodes, invitationManagementLocked:true, registrationUsesInvites:false } | Legacy whitelist metadata. src/index.js:1959-1963. |
| POST /api/admin/invites | Admin | No body accepted for a mutation | HTTP 403 / INVITATION_WHITELIST_LOCKED | Deliberately disabled; only historical audit is exposed. src/index.js:1964-1967. |
| GET /api/admin/audit | Admin | No body/query; maximum 200 | { ok, logs } | Includes actor's own logs and all Admin actor logs; not all Owner logs. No cursor pagination. src/index.js:2007. |

## 3. Current-main security and contract defects

1. **Owner bootstrap is unreachable for its intended Member caller.** The selector at 1092 assigns biner_owner_session to /api/owner/bootstrap before requireUser at 1093. The bootstrap handler at 1492–1504 expects a non-Owner session and therefore cannot be reached with the ordinary Member cookie. Current deployed bindings also omit Owner credentials/bootstrap-key names, and the read-only D1 snapshot has zero owner_guard rows and zero active Owner users.
2. **Admin wallet adjustment lacks target-role enforcement.** POST /api/admin/wallet/adjust takes body.userId and updates wallets by that ID without first requiring target.role=user or repeating a role predicate in the UPDATE. A privileged Admin can therefore target a control-account wallet if one exists. This is a role-boundary defect in the legacy wallet route, not a Koin route.
3. **Admin list endpoints are not role-filtered.** /api/admin/users and /api/admin/accounts query all users/account rows rather than restricting role=user. Whether Admin should see Owner control-account profile/bank details is BELUM DIKETAHUI; response minimization needs explicit security acceptance.
4. **Audit atomicity is mixed.** Some D1 batches include audit records (trade settlement, wallet adjustment, deposit/withdrawal review, withdrawal proof); Owner system update, managed Admin create/delete, user status change and MOU acknowledge perform business mutation and audit in separate operations. A post-mutation audit failure can leave an unaudited state change. No route-level retry/fencing contract is declared for these paths.
5. **Request validation is inline and inconsistent.** Some paths enforce strict UUIDs; others accept any hex/hyphen string or body-supplied userId. Direction values outside SUBTRACT are treated as ADD. Type=invalid on Owner activity is silently coerced to all. No common schema/body-size limit is visible.
6. **No Koin endpoints exist in current main.** There is no Admin Winrate Global/Per User read/write API, policy version/effective-time API, batch quota API, Koin balance/ledger, round create/active/history/result/reconciliation or Member disclosure API in the inspected Worker route set.

## 4. PR #40 candidate reconciliation (not production)

PR #40 is OPEN, DRAFT, mergeable, base main 1f05f2d08072441ac14f5890cfcab4c39efcd66b, head daddc68a97825d872f3eed6a74a0cb451fd888f6. Its current candidate source blob is 798f3a9b35427b2787143eda3c11b5230813fd7d.

- Candidate selector uses biner_session only for exact /api/owner/bootstrap; all other /api/owner/* routes retain biner_owner_session.
- Candidate bootstrap rejects any actor whose role is not user, validates the existing bootstrap key, uses a one-time guard and creates a separate Owner session after promotion.
- Candidate Admin wallet adjustment looks up the target first, rejects non-user targets, and repeats role='user' in the atomic wallet UPDATE.
- Changed-file list includes dedicated synthetic tests for bootstrap runtime, wallet target-role, A/B ownership, extended ownership, MOU public signing, CORS preflight and public assets.
- GitHub Actions run #534 / 48879634418 is completed SUCCESS; 396/396 tests passed in the candidate workflow; production deployment job was skipped. This is candidate QA evidence only.
- No merge, approval, production deployment, secret mutation, user provisioning or D1 write was performed in this run.

## 5. Fresh deployed identity and read-only database evidence

- Cloudflare architecture read at 2026-12-12T06:31:07Z: Worker biner, deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, active version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5 at 100%; custom domain biner.my.id; binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Worker settings binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, DB, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner binding names. Compatibility date 2026-11-16; nodejs_compat. No secret values were read.
- D1 catalog SELECT: 19 application tables plus Cloudflare/internal _cf_KV, 22 applied migrations through 0022_dipay_qris_invoices.sql. No Koin/round/policy/batch/Winrate table exists.
- Privileged-account aggregate SELECT: owner_guard_rows=0, active_owner_users=0, active_admin_users=1, active_member_users=3.
- All D1 Studio reads report rowsWritten=0. No production data/schema change occurred.

## 6. Decision

This completes the current-main source-level Admin/Owner route, request-validation, response, role-guard, idempotency and route-rate-limit inventory for the handlers found in src/index.js. It does **not** establish live authenticated route behavior, production Owner readiness, caller attribution, exhaustive A/B runtime isolation, or Koin API behavior.

**API contract status: PARTIAL. Overall Gate 0: NO-GO.**