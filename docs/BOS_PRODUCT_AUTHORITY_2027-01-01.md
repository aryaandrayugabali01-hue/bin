# BINER v1.1 — Active BOS Product Authority

**Authority date:** 1 January 2027 (WIB)  
**Authority:** Latest explicit BOS decisions in the active project conversation, consolidating the owner's confirmations.  
**Status:** ACTIVE. This is the single current product-decision source for the scopes listed below.  
**Applies to:** BINER Member v1.1, Market Reference, Koin conversion, QRIS Top Up, APIs, database invariants, QA and release acceptance.

## 1. Precedence and supersession

This document is the current authority for AC-1, AC-2, AC-3 and AC-5, and is aligned with `docs/OWNER_DECISION_2027-01-01.md` (BOS-BINER-20270101-AC1-AC3) and `docs/authority-register.md` row A8. Where `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md` (main, unrelated history) disagreed on the chart timeframe list, the session ruling (six timeframes including H4) prevails and the five-timeframe wording is HISTORIS/SUPERSEDED. Where any earlier ZIP clause, amendment, README, PR description, code comment, test fixture, checkpoint or operational note conflicts with these decisions, this document wins for the exact scopes below.

Older records remain available as historical audit evidence; they are not active instructions. Do not revive a superseded decision from an old file, commit, PR body or comment.

Other BINER v1.1 decisions remain active only where they do not contradict this document or a later BOS instruction. Product authority, source implementation, production state and QA evidence must continue to be recorded separately.

## 2. AC-1 — Member Koin Top Up through QRIS Dipay is mandatory

Member Koin Top Up **must be enabled as a required product feature**. It is not disabled, optional, placeholder-only or a “Segera Hadir” feature.

Required behaviour:

1. An authenticated Member can create a Koin Top Up order and request a QRIS invoice through the Dipay backend adapter.
2. The backend validates and stores the local order before/with the provider request, including a unique internal reference and idempotency key.
3. The UI displays only validated invoice and QRIS details returned by the backend.
4. Koin is credited only after a verified paid event/status. Validate HMAC signature, provider invoice ID, reference, base amount, total, status and sandbox/live mode against the stored order.
5. The Koin account credit and one append-only `TOPUP_CREDIT` ledger event must be atomic and idempotent. A retry or duplicate callback must never credit twice.
6. Sandbox payments must never credit production Koin. Sandbox and live credentials/modes remain separate.
7. Failed, expired, mismatched, unverified or unconfigured payment attempts fail closed and do not create a Koin credit.
8. Top Up credits the existing Koin account. It must not credit or reactivate the retired legacy IDR wallet.
9. Admin manual Koin provisioning remains a separate, audited operation. It is not a substitute for Member QRIS Top Up.

The owner's decision does not authorise production deployment or a production D1 migration by itself. Those still require Gate 0 release controls and proven backup/restore/rollback.

## 3. AC-2 — The Market Reference catalogue contains exactly 12 approved symbols

The approved twelve-symbol catalogue is:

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

These are the product catalogue identities. Provider-specific mappings are separate implementation metadata and must be proven against the exact provider instrument. A provider alias, proxy instrument or similarly named pair is not an acceptable substitute.

All twelve catalogue entries must remain visible as supported Market Reference instruments. A missing, stale, closed-session or unverified provider feed must be reported honestly as unavailable/stale; it must not silently hide the instrument or substitute another market.

Market Reference is visual only. It must not determine round outcomes, Winrate, payout or settlement.

## 4. AC-5 — Exactly five Market Reference chart timeframes

The approved chart timeframes are exactly:

- `M1`
- `M5`
- `M15` (default)
- `M30`
- `H1`

Ruling verbatim (2027-01-01 WIB): "AC-5 timeframe"; the owner's follow-up instruction of the same day states **lima timeframe** (five). `4H` is **not** an approved chart timeframe. This matches the 19-Dec BOS authority list `1m, 5m, 15m, 30m, 1H`.

This AC controls Market Reference chart aggregation only. It is distinct from Koin round durations, which remain the separately defined product values of 15, 30, 45, 60 and 300 seconds; a 5-minute chart does not create or change a 5-minute round rule. A 300-second round fails closed with `MARKET_RESOLUTION_NOT_READY` until the 5m hybrid resolution is accepted.

## 5. AC-3 — Koin nominal conversion is 1 Koin = Rp100

The approved conversion is:

**1 Koin = Rp100**  
**0.01 Koin = Rp1**

Use one shared domain conversion rule for Koin Top Up and Rupiah-denominated Market Reference display values.

- Top Up credit is calculated from the invoice's stored base `amount`, not provider `total`, unique code, fee or net amount.
- Formula: `Koin = base_amount_IDR / 100`, represented in 0.01-Koin minor units. If fractional precision is ever required, round upward to the next 0.01 Koin.
- Market Reference values quoted in USD or EUR may be displayed in Koin only after obtaining a valid, timestamped FX reference into IDR and then applying the same Rp100-per-Koin rule.
- FX conversion failure, stale FX or unsupported currency must produce an explicit unavailable state, not a guessed value.
- Store the Rupiah base amount, provider total/fees and Koin credited as separate values for reconciliation.

The Rp100 conversion is a nominal internal accounting/display ratio. It does not grant cash withdrawal, redemption, transfer, resale or cash-out rights. The Koin account remains closed-loop and non-transferable/non-withdrawable unless BOS issues a later explicit amendment.

## 6. Other active rules retained

Unless a later BOS decision changes them, these product rules remain in force:

- Outcome distribution is `PROBABILITY` only; `BATCH_QUOTA` is retired.
- New round stake range is 100.00–50,000.00 Koin.
- Approved round durations are 15, 30, 45, 60 and 300 seconds.
- Initial Member Koin is 0. Admin manual provisioning is a separate audited operation.
- Admin controls Global Winrate and Per User Winrate, not the payout multiplier.
- Winning profit component is 0.85–0.95 inclusive, step 0.01; total winning return is 1.85x–1.95x including stake. Sampling distribution and factor-lock timing remain product-level unknowns unless separately decided.
- Market Reference remains visual only and is never the settlement source.

## 7. Explicitly unresolved operational configuration

These items are not alternative product decisions. They are deployment/configuration facts that must be resolved and evidenced before live acceptance:

- **Minimum Top Up amount:** BELUM DIKETAHUI. Read from an approved provider/account limit or owner-approved configuration. Do not revive the superseded Rp2,000,000 / 20,000-Koin proposal as an approved minimum.
- **Maximum Top Up amount and merchant limits:** BELUM DIKETAHUI until confirmed for the actual Dipay merchant account.
- **Dipay live/sandbox credentials:** must be installed as Cloudflare Worker secrets through the secure dashboard flow. Values must never be placed in Git or chat.
- **Provider acceptance for BINER's exact payment use case:** evidence still required.
- **Twelve live feed mappings, tick sizes, spread limits, quote freshness and OHLC acceptance:** must be independently verified per instrument.
- **Production schema, backup retention, restore, rollback, Owner controls and independent release review:** remain separate Gate 0 release conditions.

## 8. Implementation and release acceptance

A source change is not complete because this decision file exists. For the exact current candidate HEAD, QA must prove:

- one authoritative twelve-symbol catalogue and the exact five-timeframe chart list;
- provider mapping, stale/error handling and FX-to-IDR-to-Koin conversion;
- Top Up invoice creation, QR display, verified callback/status reconciliation, atomic ledger credit and duplicate-callback idempotency;
- sandbox no-credit behaviour and strict live/sandbox separation;
- local D1 migration order, snapshot restore and schema-aware Worker rollback;
- full source checks, tests, public/auth regressions and exact-head CI;
- production release authorization only after the required independent approval and protected environment controls.

**Production remains NO-GO until all required Gate 0 evidence and the protected release decision are complete.**
