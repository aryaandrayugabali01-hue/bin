# Run 275 — live API inventory and Owner route enforcement recheck

**Timestamp:** 2026-12-17T18:31:23+07:00 (2026-12-17T11:31:23Z, Asia/Jakarta)  
**Task ID:** `G0-RUN275-API-INVENTORY-AND-OWNER-ROUTE-ENFORCEMENT-RECHECK`  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package validation:** `sha256sum` PASS; `unzip -t` PASS; manifest 64/64 file SHA-256 PASS; revision 7 dated 2026-12-11.  
**Repository:** `aryaandrayugabali01-hue/bin`; main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch parent before this run `4bf5782f15139a28e03b1c4fca097f4354d15bad`.  
**Execution mode:** production source/config/schema inspection read-only; audit documentation only.

## 1. Live production identity

- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`, traffic 100% to version 89.
- Worker runtime: compatibility date `2026-11-16`; handlers `fetch` and `scheduled`.
- Domain: `https://biner.my.id`.
- Worker D1 binding: `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Live secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent; no secret values were read.

## 2. Deployed source provenance

Read-only Cloudflare Worker source content and embedded source map were retrieved from the active script. The source map contains nine source modules. Git blob SHA-1 comparison against current GitHub main shows:

| Module | Deployed source blob SHA | Current main blob SHA | Exact match |
|---|---|---|---|
| `src/index.js` | `10ba2752bc426e1678fba64361c849df13e9471e` | `10ba2752bc426e1678fba64361c849df13e9471e` | YES |
| `src/koin-engine.js` | `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` | `a7f05d48dc95c113fa9651cf179af580cceb95d2` | NO |
| `src/ui.js` | `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65` | `f11188470a6e39df566a3844792b4538eee3dbe4` | NO |

The production Worker is not an exact build of current main for the Koin engine and UI. Current main's Owner/session entry module matches the deployed module, so the Owner guard fix in PR #102 is not in production.

## 3. Production API inventory

### Public/authentication
- `GET /api/health`, `GET /api/config`, `GET /api/market` (without legacy `symbol`/`rates` query parameters).
- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `POST /api/auth/logout`.
- `GET /api/auth/google/start`, `GET /api/auth/google/callback`.
- Admin control: `GET/POST /api/admin/login`, `POST /api/admin/logout`.
- Owner control: `GET/POST /api/owner/login`, `POST /api/owner/logout`, `POST /api/owner/bootstrap`.

### Member/account
- `PATCH /api/profile`, `POST /api/profile/password`.
- `GET /api/notifications`, `POST /api/notifications`.
- Member Koin: `GET /api/koin/policy`, `GET /api/koin/account`, `POST /api/koin/rounds`, `GET /api/koin/rounds`, `GET /api/koin/rounds/:roundId`, `GET /api/koin/ledger`.

### Admin Koin
- `GET /api/admin/koin/overview`, `GET /api/admin/koin/policies`, `GET /api/admin/koin/audit`, `GET /api/admin/koin/batches`.
- `POST /api/admin/koin/policies/global`, `POST /api/admin/koin/policies/per-user`, `POST /api/admin/koin/pause`.
- `POST /api/admin/koin/accounts/:userId/provision`, `GET /api/admin/koin/accounts/:userId`.
- No `POST /api/admin/koin/batches` or other batch-allocation endpoint exists in the live source.

### Admin/Owner control
- Admin: `GET /api/admin/users`, `POST /api/admin/users/:userId/status`, `GET/POST /api/admin/invites`, `GET /api/admin/audit`.
- Owner: `GET/POST /api/owner/admins`, `DELETE /api/owner/admins/:adminId`, `GET/POST /api/owner/system`, `GET /api/owner/audit`.
- Proof/MOU routes are present in the legacy-route matcher but are returned as disabled (410), not active consumers.

### Legacy disabled routes
The live `isLegacyFinancialApiRoute()` path returns HTTP 410 / `LEGACY_FEATURE_DISABLED` for old wallet, transaction, deposit, withdrawal, exchange, trading, Dipay invoice/callback and related Admin/Owner paths. It also disables `GET /api/market?symbol=...` and `GET /api/market?rates=...`; the in-repo chart caller uses the `symbol` query form.

## 4. Session, role and Owner enforcement

- `src/index.js:82-95`: `currentUser()` hashes the selected cookie token, joins `sessions` to `users`, checks session expiry and `users.status='ACTIVE'`. It does **not** require an exact `owner_guard` row or enforce exactly one Owner in the session lookup.
- `src/index.js:96-103`: `requireUser()` returns 401 `UNAUTHENTICATED`; `requireRole()` returns 403 `FORBIDDEN`.
- `src/index.js:651-662`: current bootstrap performs guard insert, guard read, role update and audit as separate D1 writes, not one atomic batch.
- Owner login issues `biner_owner_session`; Admin login issues `biner_admin_session`. `src/index.js:593-596` selects the Admin cookie for every `/api/admin/*` route before dispatching to Koin.
- `src/koin-engine.js:522-528` permits roles `admin` and `owner` for `/api/admin/koin/*`, but the route selector requires `biner_admin_session`. The Owner portal's normal `biner_owner_session` is not selected for that path. End-to-end Owner access to Admin Koin APIs is inconsistent/unverified.
- Production D1: active Owner 0; `owner_guard` rows 0; active Admin 1; active Member 3; sessions 3.
- PR #102 candidate at `7390f5c539a491c852227a475b2b623372671511` adds guard-bound Owner session checks, Member-first bootstrap with atomic D1 batch, and Origin/Fetch-Metadata mutation checks. It remains OPEN/unmerged; exact-head CI #1484 is SUCCESS (381 pass, 0 fail, 3 TODO), review submissions 0, review threads 0, requested reviewers none. Candidate code is not deployed.

## 5. Member ownership and idempotency

- `src/koin-engine.js:283-329`: Member policy resolution, account summary, round list, round detail and ledger queries bind to server-resolved `user.id`; round detail explicitly uses `WHERE id=? AND user_id=?`.
- `startRound()` uses `user.id` for idempotency lookup and round insert; no Member-supplied `user_id` is used as the round owner.
- `src/index.js:599-649`: profile and notification reads/writes bind to `user.id`; notification IDs are checked with both ID and owner predicate.
- `Idempotency-Key` is required (16–128 characters) for round creation and Admin policy/pause/provision mutations. Unique constraints and conditional round settlement provide replay/concurrency guards.
- No dedicated Koin route rate-limit budget was found in the live Koin handlers; auth/control login has separate rate-limit logic. External API consumers beyond the in-repo UI and scheduled Worker remain BELUM DIKETAHUI.
- `CORS_HEADERS` contains security headers but no `Access-Control-Allow-Origin`; no explicit `OPTIONS` handler, `Origin` validation or `Sec-Fetch-Site` mutation guard was found in deployed `src/index.js`.

## 6. Live Koin engine and UI integration gaps

- Live `src/koin-engine.js:137` forces `PROBABILITY`; no `BATCH_QUOTA` token or batch creation endpoint exists. The batch endpoint is read-only GET.
- Live payout constants are 85–95%, not the locked 89–95%.
- Live round validation accepts `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`; it does not accept the final display symbols `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`.
- Live `src/ui.js` contains zero `api('/api/koin...')` Member calls, zero `loadMemberKoinData` references and zero `POST /api/koin/rounds` callers. The UI contains Member Koin preview/selection markup, but it is not integrated with the Member Koin API.
- The UI has five Admin Koin calls (overview, policies, global policy, per-user policy and provisioning); it does not call the Koin pause, Koin audit or batches endpoints.
- The same UI source still contains `Rp`, `IDR`, `DATA CONTOH` and demo fixture values in prototype Member panels (source lines around 3987, 4243–4246, 4319, 4359, 4394). This conflicts with the active product lock if those panels are reachable.
- Market chart code requests `/api/market?symbol=...`; the legacy route guard returns 410 for that query form.

## 7. D1 read-only snapshot

- D1 metadata: `num_tables=24`; SQL catalog: 25 table entries, consisting of 24 application tables plus internal `_cf_KV`.
- Applied migration count 28; latest migration ID 28, `0028_winrate_multiplier_contract.sql`.
- Active Owner 0; `owner_guard` 0; Admin 1; Member 3; sessions 3.
- Koin accounts 0; Koin admin operations 0; Koin ledger 0; Koin policy versions 0; Koin policy batches 0; Koin policy audit 0; Koin rounds 0.
- D1 SELECT metadata: `changed_db=false`, `rows_written=0`, `changes=0`. No DDL/DML/migration/provisioning was run.

## 8. Run outcome and next task

**Gate 0 remains NO-GO.** API source mapping and Member ownership predicates are evidenced, but the Owner session guard is not deployed, the Owner route/session namespace is inconsistent for Admin Koin, the Member UI does not call the Koin Member APIs, external consumer inventory remains incomplete, and production Koin policy/outcome data is empty.

No public pages, production Worker/version/traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions or secrets changed. No deployment occurred.

**Next exact task:** `G0-RUN276-REPRODUCE-MEMBER-KOIN-API-GAP-AND-OWNER-KOIN-SESSION-SCOPE-IN-ISOLATED-QA`.
