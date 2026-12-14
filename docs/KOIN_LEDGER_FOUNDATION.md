# Koin Ledger Foundation — Technical Decision Record

**Branch:** `work/koin-ledger-foundation-2026-12-14`
**Status:** Open PR #56; migration, Member balance/history routes, Admin manual-credit endpoint, Member Home/Tas Koin balance and ledger views, and the Admin manual-credit form are implemented on this branch only. No production D1 migration or Worker deployment has occurred.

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
The exact migration SQL and four-statement Admin-credit SQL batch pass **6/6 Node 22.16.0 SQLite tests**. Coverage includes existing/future Member zero provisioning; Admin/Owner exclusion; atomic ledger/projection/audit/idempotency credit; duplicate-key rejection; win/loss accounting and reconciliation; overdraft rejection; immutable ledger rows; and rollback when audit insertion fails. Member Home/Tas Koin UI reads the authenticated account and history endpoints; Admin UI exposes manual credit with member selection, reason, idempotency key, and backend audit. GitHub Actions PR run **#788 passed 306/306 tests with zero failures** on head `a883e3415ff61813107a00967ee3ab20d3abd031`. Its local-D1 stage successfully applied migration `0023_coin_ledger_foundation.sql` and verified all seven expected Koin tables/views/triggers. The production deployment job was skipped because this is a pull request. Authenticated Worker-route integration remains the next verification layer; production D1 has not been migrated.

## Next sequence
1. Add Wrangler local-D1 and authenticated Worker-route integration tests for migration 0023, Member account/history ownership, and Admin manual credit.
2. Reconcile the Admin manual-credit form and Member balance/history views against those local-D1 route tests before any release.
3. Fixed backend-only IDR asset-reference conversion is now implemented by `convertIdrAssetReferencePriceToKoin()` using integer `ceil(IDR / 100)` and guarded input validation. It is unit-tested; connection to a market source remains pending because active providers return USD/USDT rather than IDR reference prices.
4. Implement reservation lifecycle, settlement, timeout/recovery, and idempotent round processing.
5. Implement persisted Global/Per User Winrate policies, batch quota, immutable round snapshots, outcome engine, disclosure, and full invariant tests.
