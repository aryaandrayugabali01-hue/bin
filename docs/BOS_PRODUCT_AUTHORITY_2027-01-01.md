# BINER v1.1 — Active BOS Product Authority

**Authority date:** 1 January 2027 (WIB)  
**Authority:** Latest explicit BOS product instruction in the active project conversation.  
**Status:** ACTIVE. This document is the single current product-decision source.  
**Scope:** This cleanup retains the three product decisions below and expressly preserves the existing Winrate rule unchanged.

## 1. Authority boundary

The three rules within this cleanup are:

1. Member Top Up through QRIS is active.
2. The Market Reference catalogue contains exactly 12 approved symbols.
3. The nominal conversion is 1 Koin = Rp100.

The existing Winrate rule is an explicit exception and is not removed or amended by this cleanup. Preserve its current Global default of 50.00%, Global and Per User controls, 0.00%–100.00% range, 0.01% step, active/verified Member eligibility, Global fallback, Per User precedence, and existing PROBABILITY outcome mechanism exactly as previously specified. The Winrate source documents remain unchanged. Other earlier clauses for chart timeframes, game rounds, stake ranges, round durations, initial Koin allocation, manual Admin credit, payout/multiplier, closed-loop or non-cash restrictions, transfer/withdrawal/redemption, and Market Reference settlement or FX display are historical only and are not active product requirements.

Existing source code, database constraints, migrations, test fixtures, and production configuration are implementation evidence. Their presence does not reinstate an inactive product rule and does not prove that an active product rule is implemented.

## 2. AC-1 — QRIS Top Up is active

Member Koin Top Up through QRIS Dipay is an active product capability. The Member flow must be available as a functioning Top Up path, not represented as disabled or “Segera Hadir”.

Engineering safeguards required for a reliable QRIS payment flow:

1. An authenticated Member can create a Koin Top Up order and request a QRIS invoice through the existing Dipay integration.
2. The backend stores a unique local order reference and idempotency key, and validates the provider response against that order.
3. A Koin credit is created only after a verified paid event or status. Validate the provider signature, invoice identity, local reference, stored base amount, payment status, and sandbox/live mode.
4. The credit and its single ledger event are atomic and idempotent. A retry or duplicate callback must not create a second credit.
5. Sandbox payment events must never credit production Koin. Failed, expired, mismatched, unverified, or unconfigured payment attempts must not create a credit.
6. The credit is written to the existing Koin account and Koin ledger, not to the retired legacy IDR wallet.

These are payment-integrity and security safeguards for AC-1, not additional product rules. They do not authorize a production deployment, migration, secret change, or traffic change.

## 3. AC-2 — Exactly 12 Market Reference symbols

The approved catalogue contains exactly these 12 symbols:

1. XAGUSD
2. XAUUSD
3. AUDUSD
4. EURUSD
5. GBPUSD
6. NZDUSD
7. BCHUSD
8. BTCEUR
9. BTCUSD
10. DOGEUSD
11. ETHUSD
12. LTCUSD

No additional symbol is part of this rule. Provider-specific instrument mappings are implementation metadata and must not replace a catalogue identity with a proxy or similarly named instrument.

## 4. AC-3 — Koin conversion is 1 Koin = Rp100

The nominal conversion is:

**1 Koin = Rp100**  
**0.01 Koin = Rp1** (derived arithmetic equivalent)

For QRIS Top Up, calculate Koin credit from the stored invoice base amount in Rupiah using the Rp100 ratio. Provider fees, unique codes, and provider total are not substitutes for the stored base amount. Record the base amount and resulting Koin credit separately for reconciliation.

No additional redemption, transfer, withdrawal, cash-out, or closed-loop policy is created by this conversion rule.

## 5. Existing Winrate rule — preserved unchanged

This task does not alter the existing Winrate contract. Its Global/Per User policy, 50.00% initial Global default, 0.00%–100.00% range, 0.01% step, active/verified Member eligibility, Global fallback, Per User precedence, and existing PROBABILITY outcome mechanism remain exactly as already documented. The existing Winrate documents are intentionally left unchanged.

## 6. Operational facts that remain unresolved

These are configuration or release facts, not additional product rules:

- Dipay minimum Top Up and merchant maximum: **BELUM DIKETAHUI** until verified against the actual merchant account limits or an approved configuration.
- Provider live/sandbox credentials must be configured as protected Worker secrets, never stored in Git or chat.
- Production schema, backup/restore, rollback, Owner controls, and protected release approval remain separate release-control requirements.

## 7. Implementation and evidence boundary

A product rule is not proof of implementation. The exact candidate source, API behavior, database state, Worker version, traffic allocation, and QA evidence must be inspected separately.

At the main-branch snapshot reviewed for this authority change, the public configuration response still reports `topUp: 'DISABLED'`. Therefore AC-1 is an active product requirement, but runtime activation is **NOT VERIFIED** by this documentation-only change.

This cleanup changes only AC-1, AC-2, and AC-3. The pre-existing Winrate rule is explicitly preserved unchanged. Any other product-rule change requires a later explicit BOS decision recorded in this document and the execution checkpoint.
