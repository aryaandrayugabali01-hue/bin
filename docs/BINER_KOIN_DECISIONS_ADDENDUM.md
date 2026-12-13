# BINER v1.1 — Koin Decision Addendum

**Recorded:** 14 December 2026  
**Decision source:** BOS decisions recorded during 11 December 2026 implementation sessions.  
**Authority:** This addendum amends only the specific Koin provisioning, denomination, asset-reference conversion, round-duration, and per-round stake rules below. The root README and final Admin Winrate specification remain authoritative for all other v1.1 behavior.

## 1. Koin provisioning and funding source

- The initial Koin balance for every existing and future Member account is exactly **0.00 Koin**.
- No sample balance, UI fixture, or historical mockup value may be written into production accounts. In particular, the illustrative 125,000.00 Koin fixture is not an allocation instruction.
- The only authorized Koin credit source for this release is a manual credit initiated by an authenticated Admin through the Admin panel.
- A manual Admin credit is an internal ledger provisioning event. It is not Member Top Up, a purchase, a payment, or a cash deposit.
- Member self-service Top Up, checkout, payment provider, invoice, deposit, withdrawal, transfer, sale, cash redemption, and exchange remain disabled and out of scope.
- Every successful Admin credit must be one atomic, idempotent operation with an immutable ledger event and audit evidence containing the acting Admin, target Member, normalized amount, reason, timestamp, and stable reference. Reusing an idempotency key with a different payload must be rejected.
- Only an active account with role `user` may be the credit target. Admin and Owner accounts are not Member Koin accounts.

## 2. Balance denomination and precision

- Member balances, reserved balances, stakes, payouts, and ledger deltas use two decimal places (`0.00 Koin`).
- Store and calculate these values as integer hundredths of a Koin (one subunit = 0.01 Koin). Do not use binary floating-point arithmetic for authoritative balances or settlement.
- Positive fractional Koin values are rounded upward to the next 0.01 Koin. For debits, round the absolute value upward first, then apply the negative sign. Examples: `0.001 → 0.01`, `1.231 → 1.24`, `1.230 → 1.23`.
- This balance precision is independent of the whole-Koin denomination used for converted asset reference prices in Section 4.

## 3. Round duration and stake boundaries

The only enabled duration values for the v1.1 round selector are:

- 15 seconds
- 30 seconds
- 45 seconds
- 60 seconds
- 300 seconds (5 minutes)

The permitted stake for one round is inclusive from **100 Koin** through **50,000 Koin**. These limits apply to the stake of an individual round, not automatically to the amount of a separate Admin credit.

## 4. Backend-only conversion of asset reference prices

- The fixed internal conversion basis is **1 Koin = Rp100**, used only by the backend to convert an asset's IDR reference price into a whole-Koin asset-price denomination.
- Formula: `asset_price_koin = ceil(asset_price_idr / 100)`.
- Example: an XAU reference price of Rp67,587,669 per troy ounce converts to **675,877 Koin per troy ounce**.
- The backend helper `convertIdrAssetReferencePriceToKoin()` applies this exact integer ceiling rule and rejects invalid/non-integer IDR inputs. The currently active public market feeds return USD/USDT quotes, not IDR reference prices, so the helper is not wired to those live feeds until an authoritative IDR-priced reference source is established.
- This rule is not a cash redemption value, a buy/sell price for Koin, a Member balance valuation, a payout formula, or permission to exchange Koin for Rupiah.
- The conversion basis is a fixed backend rule, not an editable Admin or Member configuration. Do not display the conversion basis, an IDR equivalent of a Koin balance, or a Koin-to-IDR exchange control in the Member interface.
- Asset reference conversion is separate from the two-decimal Member balance/ledger precision. Market Reference remains informational and does not determine a round outcome.

## 5. Precedence and implementation boundary

This addendum supersedes only earlier statements that the real Koin provisioning source, initial account allocation, round limits/durations, or asset-reference conversion basis were undecided. It does not amend the closed-loop non-cash boundary, the Admin Winrate Global/Per User precedence, the outcome rules, the payout factor, the public-page baseline, or the prohibition on Member payment/Top Up.

The current Koin ledger foundation branch implements zero-balance provisioning and the manual Admin-credit endpoint. The asset-reference conversion rule, Admin UI integration, round lifecycle/recovery, and persisted Winrate/outcome engine remain separate implementation work and must be tested before any production activation.
