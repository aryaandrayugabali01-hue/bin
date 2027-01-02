# BINER v1.1 — Active BOS Authority (19 December 2026)

**Authority date:** 19 December 2026. **Reaffirmed for this execution:** 2 January 2027.

This document records the current product contract. The immutable 11-Dec-2026 ZIP remains authoritative for all non-conflicting technical specifications. Later direct BOS decisions override only the exact product decisions listed below. The prior Run701 2-Jan authority classification that reactivated Top Up, IDR conversion and 12 symbols is superseded by this direct 19-Dec authority.

## Locked product contract

- Mode: PROBABILITY only. BATCH_QUOTA is retired. Historical batch tables/columns may remain for archive compatibility only and cannot be used for policy or new rounds.
- Initial Global Winrate: 50.00%. Admin Winrate 0.00%–100.00% is a separate server-side MENANG/KALAH distribution setting, not a payout multiplier.
- New-round stake: 100.00–50,000.00 Koin.
- Koin is closed-loop, non-cash and has no Rupiah/IDR value or exchange rate. No purchase, sale, transfer, cash-out, withdrawal, deposit, payment, QRIS, invoice, checkout or active Top Up. Top Up is only a disabled “Segera Hadir” placeholder, with no modal, API or ledger mutation.
- Initial Member Koin is 0. Provisioning is manual Admin-only.
- Member UI must not display Rp/IDR, an exchange rate, or DATA CONTOH. Fixtures are isolated QA/design material and are not production balance seeds.
- Market Reference is visual only and never determines outcome, payout or Koin value. The only symbols are BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. Timeframes are 1m, 5m, 15m, 30m and 1H.
- Terminal outcomes are MENANG or KALAH only. Technical states (pending, processing, timeout, disconnected, restart, reconciliation) are not outcomes and must recover from server records without automatic refund/settlement.
- Winrate policy: GLOBAL default, PER_USER override for one user_id; no active override/disabled/expired override resolves to GLOBAL. GLOBAL pause blocks all new rounds, including PER_USER.
- Policy version/effective time/actor/reason/status/audit trail and immutable per-round snapshot are required. Client cannot set outcome or effective Winrate. Policy changes affect only new rounds.
- Required pre-confirmation disclosure: “SIMULASI KOIN NON-TUNAI. Hasil ronde mengikuti winrate simulasi yang dikonfigurasi Admin. Winrate efektif untuk akun ini: [nilai]% ([GLOBAL/PER USER]). Market Reference hanya referensi visual, bukan penentu hasil.”

## Winning payout rule

The 19-Dec correction supersedes the 11-Dec ZIP's obsolete 0.89–0.95 winning-profit range. For a winning round, the server selects profit component `r` from 0.85–0.95 inclusive in 0.01 steps. `N=M×r`; `H=M+N`. Total return is 1.85x–1.95x including stake. The value `r` is not Admin Winrate. On KALAH, the entire stake is lost with no refund. Koin uses two decimal places and integer cents/decimal arithmetic; round the absolute value UP to 0.01, then apply the debit minus sign. Avoid double debit/credit.

## Repository and PR authority

- Use only the existing repository `aryaandrayugabali01-hue/bin`, Worker `biner`, domain `biner.my.id` and D1 `biner-db`.
- Stale closed product-contract PRs #126, #104, #81, #38, #109, #74 and #58 are historical; do not merge or cherry-pick them.
- PR #103's atomic GLOBAL pause behavior is already present in current main (the round INSERT is guarded by `koin_policy_control.is_paused=0`); do not cherry-pick the historical PR.
- PR #102 is auth/security only. Product reconciliation was tracked in PR #127 (merged).

## Current runtime observation — 2 January 2027, 05:02 WIB

Cloudflare currently reports production Worker `biner` version 95 at 100% traffic, version ID `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`. Its source lineage `f7d53334da560831c409a8425130416a13dce748` is from open Draft PR #176 and contains Top Up/Dipay, IDR_PER_KOIN=100 and a 12-symbol FX-to-Koin market model. This is a live deployment mismatch, not a product-authority change. Production D1 remains migration 0028; 0031 Global seed and 0032 50,000 cap are not live. Gate 0 remains NO-GO.
