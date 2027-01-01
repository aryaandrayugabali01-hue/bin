# BINER v1.1 — Active BOS Product Authority

**Effective authority:** 19 December 2026, reaffirmed in the direct BOS execution instruction dated 1 January 2027.  
**Status:** ACTIVE for the exact scopes below.  
**Precedence:** This authority supersedes the earlier 1 January 2027 authority note for AC-1, AC-2, AC-3 and AC-5. The immutable 11 December 2026 ZIP remains the primary work package; this later BOS amendment overrides only the exact decisions stated here. All other non-conflicting ZIP decisions remain active.

## 1. Closed-loop Koin and Top Up

- BINER Member is an internal closed-loop **non-cash** Koin game, not a cash wallet, asset-trading or money-transaction application.
- Koin has no IDR/Rupiah value, exchange rate, purchase price or redemption value. There is no 1 Koin = Rp100 conversion.
- Koin cannot be bought, sold, transferred, withdrawn, cashed out or exchanged for money or another item with economic value.
- No deposit, withdrawal, payment, QRIS, invoice, checkout or active Top Up is in scope.
- Top Up is only a disabled placeholder labelled **Segera Hadir**. It must not open a modal or bottom sheet, call an API, or mutate the ledger.
- Member UI must not display Rp, IDR, an exchange rate or a DATA CONTOH badge. QA fixtures are isolated and are never production balances or seeds.
- Initial Member Koin is 0. Initial provisioning is performed manually by an authorised Admin and is audited.

## 2. Round and Winrate contract

- Outcome distribution is **PROBABILITY only**. **BATCH_QUOTA is retired**. Remaining batch tables or columns are archival compatibility only and must not be used by new policies or rounds.
- Global Winrate defaults to 50.00% for all players. An active PER_USER override applies to exactly one target user; otherwise the account follows GLOBAL. A GLOBAL pause blocks new rounds for every account, including PER_USER overrides.
- New-round stake is 100.00–50,000.00 Koin.
- Admin Winrate 0.00%–100.00% is a server-side MENANG/KALAH distribution setting. It is not a payout factor.
- The winning profit component is r = 0.85–0.95 inclusive, in 0.01 steps. N = M × r; H = M + N. Total return is 1.85x–1.95x including the original stake. The payout factor is selected by the server and is distinct from Admin Winrate.
- Koin uses integer cents/decimal arithmetic and ROUND_UP on the absolute amount to 0.01. Debit is rounded first and then made negative. Duplicate debit or credit is prohibited.
- Terminal outcomes are only MENANG and KALAH. Error, timeout, disconnect, pending, processing, restart and reconciliation are technical states, not outcomes. Recovery follows the server record; no automatic settlement or refund is allowed.

## 3. Market Reference

- The catalogue contains exactly four approved symbols: **BTC/USDT, ETH/USDT, XAU/USD and EUR/USD**.
- The five approved chart timeframes are exactly **1m, 5m, 15m, 30m and 1H**.
- Market Reference is visual only. It never determines round outcome, payout or Koin value.
- Missing, stale, disconnected or unverified feeds must be shown as unavailable/stale; no proxy symbol or fabricated quote may be substituted.

## 4. Member and Admin experience

- The approved design contains 9 main Member screens, 14 derived states and 3 Admin Winrate screens, as defined in the immutable ZIP.
- Bottom navigation has exactly four primary tabs: Beranda, Log, Arena and Profil. Secondary screens do not highlight a tab.
- Arena preview and confirmation are one bottom sheet. PRATINJAU opens without a direction; NAIK/TURUN preselect the direction. Preview creates no round and reserves no Koin. Only one Konfirmasi & Mulai Ronde request creates a round.
- The exact pre-confirmation disclosure is: “SIMULASI KOIN NON-TUNAI. Hasil ronde mengikuti winrate simulasi yang dikonfigurasi Admin. Winrate efektif untuk akun ini: [nilai]% ([GLOBAL/PER USER]). Market Reference hanya referensi visual, bukan penentu hasil.”
- Policy versions include effective time, actor, reason, status and audit trail. A round stores an immutable policy snapshot. Policy edits affect new rounds only. Client input is never authoritative for outcome or effective Winrate.

## 5. Gate 0 and release controls

- Gate 0 remains mandatory before round, outcome, balance, ledger, provisioning, schema or migration implementation.
- During Gate 0, production D1 is SELECT-only. No production Worker deployment, D1 migration, account provisioning, Koin mutation, round creation or settlement is allowed.
- Approved public pages remain frozen. Any shared/public/auth change requires a proven regression and explicit approval.
- Any critical fact without current source/deployment evidence remains BELUM DIKETAHUI and keeps Gate 0 NO-GO.

## 6. Superseded 1 January 2027 claims

The earlier authority note that required QRIS Dipay Top Up, a 12-symbol catalogue, or 1 Koin = Rp100 is superseded for those exact scopes by this direct BOS instruction. Those claims are not active requirements and must not be restored from that note, a PR, branch or historical run log.
