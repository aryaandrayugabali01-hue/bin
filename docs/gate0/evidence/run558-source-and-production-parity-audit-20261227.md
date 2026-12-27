# Run 558 — source and production parity audit

**Timestamp:** 2026-12-27T20:30:01+07:00 (Asia/Jakarta)  
**Task ID:** G0-558-SOURCE-API-DB-MARKET-AND-PUBLIC-CONTRACT-RECONCILIATION-001  
**Authority ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Authority SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — verified.

## Baseline identity

- Repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch parent: `cac0a6702a58630081b263d8dd43c0bc17a60e8f`.
- Worker `biner`: deployed version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created 2026-12-15T04:30:16.168586Z. Exact deployed Git commit mapping is BELUM DIKETAHUI.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028_winrate_multiplier_contract.sql`.
- `wrangler.jsonc` is the actual deployment config; `src/index.js` is Worker entrypoint.

## API and auth source audit

Source: `src/index.js` lines 631–1000 and `src/koin-engine.js` lines 292–540.

- Public GET: `/api/health`, `/api/config`, `/api/market`.
- Member auth: POST `/api/auth/register`, POST `/api/auth/login`, POST `/api/auth/logout`, GET `/api/auth/me`.
- Admin auth: GET/POST `/api/admin/login`, POST `/api/admin/logout`.
- Owner auth: GET/POST `/api/owner/login`, POST `/api/owner/logout`, POST `/api/owner/bootstrap`.
- Profile: PATCH `/api/profile`, POST `/api/profile/password`.
- Notifications: GET/POST `/api/notifications`.
- Admin operations: GET `/api/admin/users`; POST `/api/admin/users/:id/status`; GET/POST `/api/admin/invites`; GET `/api/admin/audit`.
- Owner operations: GET/POST `/api/owner/admins`; DELETE `/api/owner/admins/:id`; GET/POST `/api/owner/system`; GET `/api/owner/audit`.
- Member Koin: GET `/api/koin/policy`, GET `/api/koin/account`, POST/GET `/api/koin/rounds`, GET `/api/koin/rounds/:id`, GET `/api/koin/ledger`.
- Admin Koin: GET `/api/admin/koin/overview`, GET `/api/admin/koin/policies`, POST `/api/admin/koin/policies/global`, POST `/api/admin/koin/policies/per-user`, POST `/api/admin/koin/pause`, POST `/api/admin/koin/accounts/:id/provision`, GET `/api/admin/koin/accounts/:id`, GET `/api/admin/koin/audit`. GET `/api/admin/koin/batches` returns 410 `LEGACY_FEATURE_DISABLED`.
- Central financial-retirement guard returns 410 for legacy Dipay/money-movement/MOU/trading API routes; test evidence includes the legacy route retirement regression.
- `currentUser()` resolves the server session cookie. `routeApi()` selects `biner_session`, `biner_admin_session`, or `biner_owner_session` and calls role checks. `handleKoinRequest()` enforces Admin/Owner on `/api/admin/koin/*` and Member on `/api/koin/*`. Round owner is the session-derived `user.id`; no client-supplied user_id is used by `startRound()`.
- Round creation and Admin provisioning require `Idempotency-Key`; DB unique constraints and triggers provide replay protection.
- External API consumers, complete CORS matrix and every rate-limit policy remain BELUM DIKETAHUI.

## Owner authentication blocker

Source: `src/index.js` lines 834–929 and `scripts/check-owner-secrets.mjs` lines 5–85.

- Direct Owner login requires both `OWNER_USERNAME` and `OWNER_PASSWORD`.
- First-claim bootstrap requires a 256-bit `BINER_BOOTSTRAP_KEY` and an active Member session when direct Owner credentials are not configured.
- After an Owner exists, direct credentials are required for future login/recovery; bootstrap key alone cannot recover the Owner.
- Actual Worker settings binding names are only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner binding name exists.
- D1 `owner_guard` has 0 rows and user role aggregate has no Owner. Owner authentication is therefore not configured in production.
- `admin_user_assignments` is not referenced by active main source; current Admin role/provisioning uses `users.role` and Owner-managed `/api/owner/admins` routes. Its absence is not independently treated as a blocker.

## Koin ledger and migration parity

Source: `src/koin-engine.js` lines 146–290, 292–540; migrations 0023, 0026–0033; live D1 `sqlite_master` read-only queries.

- Balance is materialized in `koin_accounts.available_cents` and `reserved_cents`; `koin_ledger` is the immutable event journal. Integer cents are Koin hundredths, not IDR or a cash conversion.
- A missing `koin_accounts` row is returned by `accountSummary()` as 0.00 Koin with `provisioned=false`. Current production has zero Koin accounts, ledger rows and rounds.
- `koin_admin_operation_apply` creates/credits the account and writes a `PROVISION` ledger event. `koin_round_reserve_stake` moves available to reserved and writes `ROUND_RESERVED`; `koin_round_apply_settlement` consumes reserved stake and writes one MENANG/KALAH settlement event. These triggers are present in production migration 0028.
- `koin_rounds` has UNIQUE(user_id,idempotency_key); settlement is restricted to RUNNING→SETTLED; ledger idempotency keys are `round:<id>:reserve` and `round:<id>:settlement`.
- The live `koin_rounds.symbol` CHECK still permits only legacy `.vxc` symbols. Current `validateRoundInput()` accepts `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`. New canonical-symbol inserts therefore fail against live D1 until migration 0030 is applied in a controlled release.
- Live `koin_round_validate_stake_bounds` still allows up to 10,000,000 cents = 100,000.00 Koin. API validation is 5,000,000 cents = 50,000.00 Koin; migration 0032 is not live.
- Live policy and round triggers reject new BATCH_QUOTA policy/round inserts, but the `koin_policy_batches` table remains and has no retired INSERT/UPDATE triggers in migration 0028. Migration 0033 adds those direct-write guards and is not live.
- Migration 0031 seeds Global 50.00% only by selecting an ACTIVE Admin/Owner actor. Production currently has 1 Admin/CLOSED and no Owner, so applying 0031 before Owner/Admin readiness would insert no seed row.
- Migration head is 0028; 0029–0033 are not live. This includes canonical-symbol migration 0030, Global seed 0031, 50,000 cap 0032 and batch-table retirement 0033.

## Outcome/Admin source audit

- `resolvePolicy()` resolves active PER_USER override or GLOBAL fallback and blocks new rounds when GLOBAL pause is active.
- `startRound()` uses server session user, policy version/effective time and immutable JSON snapshot; `planned_outcome` is selected server-side from effective winrate. Client does not provide outcome or effective winrate.
- Profit component is independently selected from 85–95 inclusive in 0.01 steps; DB settlement checks enforce `win_profit_percent` 85–95 and total multiplier 18500–19500 basis points. Admin Winrate is not the payout factor.
- DB settlement trigger checks the planned outcome, terminal outcome MENANG/KALAH, due time, immutable policy snapshot and reserved balance. Technical recovery scans persisted RUNNING rounds due for settlement.
- New batch policy/round writes are blocked by migration-0028 triggers; direct writes to batch table remain unguarded until 0033.

## Market Reference source mismatch

Source: `src/market-data.js` lines 1–330.

- Current Worker provider chain is Binance, Kraken and CoinGecko; symbols include PAXG, BTC, ETH, BNB, SOL, XRP and USDT.
- Current Worker does not supply required `XAU/USD` or `EUR/USD`; PAXG is not equivalent to XAU/USD.
- Current timeframe map includes 1m, 5m, 15m and 1H, but no 30m. It also exposes 4H, 1D, 1W and 1M.
- Current quote cache is 5 seconds; stale threshold is 60 seconds. The Biquote four-symbol probe from Run 554 is external evidence only; Biquote is not integrated into current Worker source.
- Market Reference remains visual-only and must not affect outcome or Koin value.

## Public source content discrepancy

- `src/ui.js` line 5 metadata still describes BINER as a “digital asset wallet and trading platform”.
- `src/legal-pages.js` line 2 public legal data still references wallet, simulated trading and transaction/deposit/withdrawal processing.
- These statements conflict with the locked closed-loop non-cash Koin game scope. Approved public pages are frozen; this run records the discrepancy without modifying public/auth source.

## QA and release

- Main CI run `51418185764` on main commit `242fe223` passed `npm run check && npm test`; test log: 422/422 pass, 0 fail. Isolated local D1 full migration history applied successfully; production deploy job skipped.
- PR #170 remains OPEN/DRAFT with zero formal reviews; its candidate CI and local rollback evidence are separate from production acceptance.
- Production restore/rollback and live acceptance remain incomplete.

## Safety

Only audit documents and screenshot evidence were changed on `audit/gate0-v11`. No main source, public/auth source, Worker production version, D1 schema/data, secrets, domain, DNS, account, balance, ledger, round, settlement or user was changed. All production D1 queries were SELECT/reporting PRAGMA only; rows_written=0; changed_db=false.