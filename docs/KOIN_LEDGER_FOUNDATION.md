# Koin Ledger Foundation — Technical Decision Record

**Branch:** `work/koin-ledger-foundation-2026-12-14`
**Status:** Local schema design + SQLite execution verified; no D1 migration applied.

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
The service must use one atomic D1 batch: claim idempotency using authenticated Admin + operation + canonical payload hash; guarded increment of the target Member account; insert one immutable `ADMIN_CREDIT` ledger event; insert one audit event; complete idempotency response. Reject non-Admin callers, invalid/inactive/non-Member targets, invalid amount/reason, changed-payload replay, and any account update not affecting exactly one row. A retry of the same completed request returns its stored response and cannot credit twice.

## Verification
The exact migration SQL was executed against isolated in-memory SQLite with synthetic Member/Admin/Owner rows. Checks passed for: existing and future Member accounts starting at zero; Admin/Owner exclusion; legacy wallet/ledger retention; ADMIN_CREDIT projection; reserve, win, loss and release accounting; rejection of negative/overflow balances; rollback of a rejected ledger insert; duplicate idempotency; immutable ledger UPDATE/DELETE; reconciliation equality; foreign-key check; and `integrity_check=ok`. CI adds static migration contract checks. Wrangler local-D1 and Worker route integration remain the next verification layer; production D1 has not been migrated.

## Next sequence
1. Admin manual-credit service and endpoint with atomicity/idempotency, backed only by ledger INSERT; balance projection is applied by the database trigger.
2. Member balance/history endpoints backed only by the new Koin tables.
3. Reservation, round lifecycle, recovery and settlement.
4. Global/Per User versioned policy, batch quota, immutable round snapshot and outcome engine.
5. Connect Member/Admin UI after API and invariant tests pass.
