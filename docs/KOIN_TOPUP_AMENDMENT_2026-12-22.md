# BINER Member Top Up Amendment — 2026-12-22

**Decision:** BOS explicitly instructed: activate Member Top Up. This dated instruction supersedes the previous disabled/“Segera Hadir” placeholder only for the Top Up scope.

## Product and payment contract

- Top Up is a paid QRIS Dipay flow that credits the existing closed-loop Koin account, not the legacy IDR wallet.
- Conversion follows the approved rule: **1 Koin = Rp100**. Fractional Koin precision is 0.01 Koin; API parses and validates through the existing Koin integer-cents parser.
- **Minimum Top Up is BELUM DIKETAHUI under the later authoritative Revisi 8 decision dated 24 December 2026.** The earlier 20,000 Koin / Rp2,000,000 proposal in this 22 December amendment is historical and superseded; it must not be treated as an approved minimum. `DIPAY_MIN_TOPUP_IDR` remains unset until the minimum is explicitly decided.
- DIPAY classic merchant contract recorded in the existing `docs/DIPAY_INTEGRATION_STATUS.md`: base URL `https://www.dipayuk.com/api`; GET `/create` and `/status`; API key sent as `apikey`; callback `https://biner.my.id/api/dipay/callback`; HMAC-SHA256 over the raw callback body in `X-Dipay-Signature`.
- Invoice identity, reference, amount, total, sandbox flag and `paid` status must all match before credit. Sandbox payment never credits production Koin. Live credit is idempotent per invoice and appends `TOPUP_CREDIT` to `koin_ledger` atomically with the account increment.
- Koin remains non-transferable and non-withdrawable. No legacy wallet IDR credit, manual admin approval of QRIS invoices, or cash-out route is included.

## Implementation in review

- `src/koin-topup.js`: invoice creation, member-owned invoice list/detail/status check, HMAC callback validation, sandbox no-credit behavior, and live ledger-backed credit.
- `src/index.js`: routes signed callback before the legacy finance 410 guard; routes authenticated Member Top Up API; exposes Top Up readiness in `/api/config`.
- `src/ui.js`: Member Log → Top Up form, Rp estimate, invoice history, QR/payment detail and status check.
- `migrations/0041_koin_topup_qris.sql`: append-only `TOPUP_CREDIT` ledger event and `koin_topup_orders`; preserves the Admin provisioning, round reservation, round settlement and ledger immutability triggers.
- `tests/koin-topup.test.mjs` and `tests/member-koin-ui.test.mjs`: callback guard, no-wallet-credit contract, migration invariants, Member invoice UI and Help content.

## Production readiness — verified 2026-12-22

- Worker `biner` is still version 89 at 100% traffic; no production deployment performed.
- D1 `biner-db` is still at migration 0028. Migration 0041 is not applied in production. The Member release candidate also includes migration 0038 for the final 12-symbol market master.
- Worker secret inventory contains no `DIPAY_API_KEY` or `DIPAY_SANDBOX_API_KEY`. Top Up code reports provider credentials as not configured until the mode-specific secret exists.
- D1 currently has 11 users, 0 Koin accounts, 0 rounds, 0 Global/Per User policy versions and 0 Owner guard rows. All inspected production queries were SELECT-only, `rows_written=0`, `changed_db=false`.
- The latest migration CI previously failed because the ledger-copy SELECT named `balance_reserved_cents`; migration 0041 has been corrected to `balance_reserved_after_cents`. New exact-head CI is required after the correction.
- No remote migration, payment, balance credit, ledger write, policy seed, Worker deployment or secret change has been performed.

## Exact next acceptance

1. Pass exact-head CI including source packing, full local D1 migrations, `npm run check`, and `npm test`.
2. Complete production backup/restore and Worker rollback evidence under Gate 0. Then deploy the migration and Worker using the protected release workflow.
3. After Dipay mode secret is present, verify invoice creation and a signed sandbox callback (no Koin credit); then verify a controlled live paid invoice creates exactly one Koin credit and one `TOPUP_CREDIT` ledger row.
