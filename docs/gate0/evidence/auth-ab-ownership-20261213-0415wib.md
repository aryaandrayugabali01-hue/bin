# Gate 0 Evidence — A/B Account Ownership and Production D1 Inventory

**Task:** `G0-API-LEGACY-MONEY-CONSUMER-106`  
**Captured:** 2026-12-13 04:15 Asia/Jakarta  
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`.

## 1. Production D1 table inventory (read-only)

- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- SQLite inventory returns 21 tables including Cloudflare internal `_cf_KV` and `sqlite_sequence`; 19 application/migration tables.
- No table name or schema for Koin rounds, Koin policies, Koin batch quotas, Koin snapshots, Koin reservations, Koin settlement events, or Koin statistics exists.
- Core legacy tables: `users`, `sessions`, `wallets`, `ledger`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `positions`, `user_notifications`, `auth_attempts`, `idempotency_requests`, `owner_guard`.
- `wallets` is a materialized per-user/per-asset row with integer `available_units` and `locked_units`; `ledger` stores integer available/locked deltas with unique `(user_id,idempotency_key)`. `positions` are legacy LONG/SHORT OPEN/CLOSED records, not Koin rounds.
- Read-only schema query metadata: rows_written=0; changed_db=false.

## 2. Server-session owner enforcement

- `requireUser` resolves the session cookie to `user.id`; user-facing routes do not trust a client `user_id` for the main resource queries.
- `GET /api/wallet` calls `walletRows(env,user.id)`.
- `GET /api/transactions` binds `user.id` to ledger, deposit, withdrawal, exchange and positions queries.
- `GET /api/trading/positions` filters `positions.user_id=user.id`.
- `GET /api/dipay/invoices/:id/status` filters by both invoice ID and `user.id`.
- `GET /api/notifications` filters rows and unread count by `user.id`; `POST /api/notifications` checks notification ID plus `user.id`.
- `GET /api/auth/me` returns the current session user. `PATCH /api/profile` and `POST /api/profile/password` update/select by `user.id`.
- Admin and Owner use independent `biner_admin_session` and `biner_owner_session` cookies.

## 3. Existing A/B test evidence and gaps

- `tests/notifications-runtime.test.mjs` has two synthetic accounts and six tests; verifies list isolation, unread counts, cross-account read attempts do not update the other account, idempotent read, and read/unread listing.
- `tests/deposit-runtime.test.mjs` has 12 synthetic Member tests; verifies idempotency and first-deposit account binding, but also proves current main allows Member to create an IDR deposit.
- `tests/role-isolation.test.mjs` verifies separate Admin/Owner sessions and role-specific routes.
- No A/B runtime test for wallet, transaction ledger, positions, profile PATCH, or Dipay invoice status was found. Source-level owner filters exist, but test evidence is incomplete.
- Koin round, log, Koin ledger, Koin statistics and Koin balance endpoints do not exist; ownership and resource-ID tampering for these future resources are **NOT TESTABLE / BELUM DIKETAHUI**.
- Candidate PR #41 adds Member-only 410 scope guards for 11 legacy money routes before legacy D1 access, so those endpoints no longer return another account's data to a Member in that candidate.
- Candidate PR #41 commit `ad652a595a40f22074b4b641244328944afa1184` adds tests for `/api/auth/me?user_id=another-user` and `/api/notifications?user_id=another-user`; exact-head CI is pending at capture.

## 4. External consumers

- First-party legacy UI uses the old deposit/withdrawal/exchange/trading/Dipay invoice APIs; the Koin candidate refresh removes legacy wallet/transaction/position fetches.
- Public MOU page is a first-party caller of `/api/public/mous/:id/sign`.
- Dipay callback and Google OAuth callback are external-provider paths; Dipay provider registration/retry and Google Console redirect registration remain BELUM DIKETAHUI.
- Worker architecture graph has no named incoming service binding or queue caller. Arbitrary HTTP clients outside this repository remain BELUM DIKETAHUI.

## 5. Gate 0 result

- Production D1 schema inventory: PASS at read-only snapshot; Koin schema absent.
- Session owner derivation: PASS at source level for legacy user endpoints.
- Notifications A/B: PASS in existing tests; profile/user_id tampering tests added to candidate and pending CI.
- Wallet/transactions/positions A/B: source filter present; dedicated tests absent.
- Koin balance/round/log/ledger/stats ownership: BELUM DIKETAHUI because APIs/schema are absent.
- Candidate Member-only 410 guard: CI #600 passed 350/350; PR #41 remains unmerged.
- Overall account isolation/DB Gate 0: PARTIAL / NO-GO.
- No production DML, DDL, migration, balance, ledger, round, settlement or user mutation.
