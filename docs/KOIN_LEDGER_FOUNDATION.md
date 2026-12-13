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
- No legacy rows are copied, converted, updated, or deleted.

## Admin credit transaction contract
The service must use one atomic D1 batch: claim idempotency using authenticated Admin + operation + canonical payload hash; guarded increment of the target Member account; insert one immutable `ADMIN_CREDIT` ledger event; insert one audit event; complete idempotency response. Reject non-Admin callers, invalid/inactive/non-Member targets, invalid amount/reason, changed-payload replay, and any account update not affecting exactly one row. A retry of the same completed request returns its stored response and cannot credit twice.

## Verification
The exact migration SQL passed local in-memory SQLite execution for: existing Member zero accounts, Admin exclusion, future Member zero account, negative-balance rejection, duplicate idempotency rejection, and ledger UPDATE/DELETE rejection. CI adds static migration contract checks. D1 local CLI execution and Worker route integration remain pending; connected control-plane currently exposes production D1, not a separate local runtime.

## Next sequence
1. Admin manual-credit service and endpoint with atomicity/idempotency.
2. Member balance/history endpoints backed only by the new Koin tables.
3. Reservation, round lifecycle, recovery and settlement.
4. Global/Per User versioned policy, batch quota, immutable round snapshot and outcome engine.
5. Connect Member/Admin UI after API and invariant tests pass.
