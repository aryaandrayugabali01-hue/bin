# Koin Ledger Foundation — Technical Decision Record

**Branch:** `work/koin-ledger-foundation-2026-12-14`
**Status:** Open PR #56; migration, Member balance/history routes, and Admin manual-credit endpoint are present on this branch only. No production D1 migration or Worker deployment has occurred.

## Accounting boundary
Live D1 has generic legacy `wallets`/`ledger` tables with integer-unit semantics, but no KOIN asset rows and no Koin idempotency records. Their historical unit scale is not a safe basis for v1.1. Migration `0023_coin_ledger_foundation.sql` creates dedicated `coin_accounts` and `coin_ledger` without changing legacy tables.

## Authoritative units
- One stored subunit = 0.01 Koin.
- Available/reserved balances and deltas are integers.
- API conversion must use decimal-string/integer arithmetic; never binary floating point for balances, stake, payout, or ledger.
- ROUND_UP is applied to the absolute amount before conversion to subunits; debit sign is applied afterwards.

## Migration behavior
- Existing Member accounts are inserted with both balances zero.
- Future users with role `user` receive a zero account from a DB trigger.
- Admin and Owner do not receive Member coin accounts.
- Ledger events are append-only, idempotent per Member, retain actor/reason/reference, and restrict deletion of referenced accounts.
- Event-type CHECK constraints enforce the permitted direction of each balance delta.
- An AFTER INSERT trigger applies every signed ledger delta to the account projection in the same transaction; it aborts if the account is missing, any balance becomes negative, or the JavaScript-safe integer range is exceeded.
- `coin_account_reconciliation` compares the stored account projection to the sum of authoritative ledger deltas.
- No legacy rows are copied, converted, updated, or deleted.

## Admin credit transaction contract
The route in `src/index.js` uses one D1 batch: claim idempotency for the authenticated active Admin and active Member target; insert one immutable `ADMIN_CREDIT` ledger event; let the ledger trigger update the account projection; insert one audit event; and complete the stored idempotency response. The route rejects non-Admin callers, invalid/inactive/non-Member targets, invalid amount/reason, changed-payload replay, missing Member account, and any batch whose four statements do not each affect exactly one row. A retry of the same completed request returns its stored response and cannot credit twice. Member account and ledger read endpoints are also present in this branch.

## Verification
The exact migration SQL and the same four-statement Admin-credit SQL batch are now covered by `tests/coin-ledger-sqlite.test.mjs`, executed locally on Node 22.16.0: **6/6 tests passed**. Coverage includes zero provisioning for existing/future Members; Admin/Owner exclusion; atomic ledger/projection/audit/idempotency credit; duplicate key rejection; win/loss ledger transitions and reconciliation; overdraft rejection; immutable ledger history; and rollback when the audit insert fails. Existing parser/schema tests remain in the suite. The earlier PR-head GitHub `validate` check passed before this additional test was committed; CI for the updated PR head must be checked separately. Wrangler local-D1 and Worker route integration remain the next verification layer; production D1 has not been migrated.

## Next sequence
1. Finish CI and Wrangler local-D1/Worker route integration tests for the migration, Member read endpoints, and Admin credit endpoint.
2. Connect the Admin manual-credit panel and Member balance/history UI to these APIs, with auth/owner-scope regression coverage.
3. Implement the fixed backend-only asset-reference conversion from `docs/BINER_KOIN_DECISIONS_ADDENDUM.md`; keep it separate from balance units.
4. Implement reservation lifecycle, settlement, timeout/recovery, and idempotent round processing.
5. Implement persisted Global/Per User Winrate policies, batch quota, immutable round snapshots, outcome engine, disclosure, and full invariant tests.
