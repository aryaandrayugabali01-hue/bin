# BINER Member v1.1 — Product Clarification 2026-12-19

> **ARCHIVE ONLY — 1 January 2027:** This document preserves the decision as recorded on its original date. It is not an active product specification. All product clauses in this document are superseded for current operation by [BOS Product Authority — 1 January 2027](BOS_PRODUCT_AUTHORITY_2027-01-01.md). The only active product rules are QRIS Top Up active, exactly 12 Market Reference symbols, and 1 Koin = Rp100. Keep the body below as historical audit evidence; do not use its former round, stake, Winrate, distribution, payout, closed-loop, provisioning, or timeframe clauses as current instructions.

**Authority:** BOS direct correction recorded in the active project conversation on 19 December 2026.  
**Historical approval status:** Approved on 19 December 2026; superseded for current product operation on 1 January 2027.  
**Archive note (1 January 2027):** This document records the 19 December 2026 payout clarification only as history. Its payout, Winrate, stake, round, distribution, provisioning, and closed-loop clauses are not active product requirements. Current authority is limited to QRIS Top Up active, exactly 12 symbols, and 1 Koin = Rp100.



## 1. Winning profit and total return

The correct system-generated profit component is **0.85–0.95 inclusive**, in steps of **0.01**. The old **0.89–0.95** wording in the 11 December ZIP is obsolete.

For stake (M):

- Profit component: (r \in \{0.85,0.86,\ldots,0.95\}).
- Winning profit: (N=M\times r).
- Total return on MENANG: (H=M+N=M\times(1+r)).
- Therefore the total multiplier, including the original stake, is **1.85x–1.95x inclusive**, in steps of **0.01x**.
- The server selects r from the allowed set for MENANG; the same allowed set applies to NAIK/UP and TURUN/DOWN.
- The product decision does not specify the sampling distribution, entropy/seed, random-generator mechanism, or factor-lock timing. These remain **BELUM DIKETAHUI** until Gate 0 verifies the deployed implementation; do not infer a uniform distribution from the value range.
- The older 15 December statement that the factor is generated only on winning settlement is superseded; the product does not specify when r is selected or locked.
- On KALAH, the entire stake is lost and no refund is issued.

**Winrate is a separate rule.** Admin Winrate Global/Per User, from 0.00% to 100.00%, determines the MENANG/KALAH outcome distribution. The 0.85–0.95 profit component is not Winrate and is not an Admin setting. Admin cannot configure the payout multiplier.

Current main source mapping (not a production guarantee until Worker parity is verified):

- `win_profit_percent`: profit component, integer 85–95.
- `total_multiplier_bp`: total return including stake, 18500–19500 basis points.
- `payoutMultiplier` in the round response: total multiplier including stake.
- Historical `payout_factor_bp`: legacy field only; it must not be interpreted as the total multiplier.

## 2. Other current product rules retained from the 15 December amendment

- Outcome distribution is **PROBABILITY only**. `BATCH_QUOTA` is retired; any retained batch table/columns are historical compatibility only.
- The documented new-round stake limit remains 100.00–50,000.00 Koin, subject to the release/migration gate.
- Global Winrate default is 50.00% under the 15 December amendment; Admin can change Global and active, verified Member overrides from 0.00% to 100.00% in 0.01% steps.
- Initial Member Koin provisioning is 0; Koin credit is manual Admin provisioning only.
- Koin remains closed-loop, non-cash and non-transferable. It has no IDR/Rupiah valuation or exchange rate. Market Reference symbols are visual references only and never determine outcomes or Koin value.
- **SUPERSEDED on 1 January 2027:** Member Top Up is mandatory through QRIS Dipay and must credit the existing Koin account through the verified, idempotent `TOPUP_CREDIT` ledger flow.

## 3. Implementation evidence and release boundary

The current main-branch Koin engine already implements the 85–95 profit component and 1.85x–1.95x total return, and its unit tests assert both values. The active Member Koin views are separately tested to exclude legacy IDR, Rupiah and “DATA CONTOH” content.

**Source-level implementation note, not a new product rule:** current main code calls randomWinProfitPercent() through secureRandomInt(), backed by crypto.getRandomValues() with rejection sampling, to select an integer from 85 through 95. This describes the current main source only. Whether deployed Worker v89 contains identical code remains **BELUM DIKETAHUI** until production parity is verified. The approved product decision locks the allowed value set, not a sampling distribution.

This clarification does **not** authorize production deployment, D1 migration, Koin provisioning, live rounds, or settlement. Those remain subject to Gate 0 and the existing release-control requirements.
