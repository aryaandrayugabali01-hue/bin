# Run 209 supplemental — Member UI contract audit

**Timestamp:** 2026-12-15T15:25:00+07:00  
**Source:** current main `src/ui.js`, blob `f11188470a6e39df566a3844792b4538eee3dbe4`. This is source inspection, not live browser acceptance.

## Nine main screens present in current main

- Beranda Gim: `memberKoinHomeView` line 5034
- Arena Tantangan: `memberKoinArenaView` line 5053
- Ronde Berjalan: `memberKoinRoundsView` line 5132
- Log Ronde: `memberKoinLogView` line 5139
- Statistik & Performa: `memberKoinStatsView` line 5191
- Tas Koin: `memberKoinBagView` line 5208
- Profil & Keamanan: `memberKoinProfileView` line 5225
- Notifikasi: `memberKoinNotificationsView` line 5271
- Pusat Bantuan: `memberKoinHelpView` line 5280

The exact 14 derived mockup states are not yet individually mapped to acceptance evidence; route presence alone does not prove every state.

## Arena flow: source-level partial acceptance

- `memberKoinModalHtml('preview')` delegates to `memberKoinConfirmHtml(state.koinPreviewDirection || '')` (lines 5085–5086). This is one confirmation bottom sheet; earlier separate-renderer suspicion is not supported by the current source.
- Preview without direction is supported; direction buttons re-render the same confirmation sheet with NAIK/TURUN selected (lines 5091–5100 and click handler line 5313).
- Preview renders state only. The only POST to `/api/koin/rounds` occurs in `submitMemberKoinRound` (line 4993), called by `data-koin-round-confirm` (click handler). Idempotency state is stored before submission. No preview reservation/API mutation was found.
- Batal/close removes the sheet (click handler `data-koin-modal-close`).
- This is source-level evidence only; browser interaction and one-request network trace remain BELUM DIKETAHUI.

## UI contract mismatches

- Arena input and readiness checks hardcode 100.00–100,000.00 Koin (lines 4883, 5069–5070); ZIP leaves min/max stake BELUM DIKETAHUI.
- Arena and confirmation show 1.85x–1.95x total multiplier (lines 5070 and 5100), equivalent to 85–95% profit, not the ZIP's 0.89–0.95 profit factor / 1.89x–1.95x total.
- Confirmation disclosure says “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” It does not render the exact required disclosure sentence with effective winrate and GLOBAL/PER USER source in the same text.
- Backend outcome values MENANG/KALAH are converted to WIN/LOSS for the UI at line 4891; render accepts only `['WIN','LOSS']` at line 5292. This violates the required terminal labels.
- Log's Top Up tab has a disabled “Segera Hadir” button at line 5150, but `koin-topup-detail` remains an allowed route (lines 4847, 4859, 4865, 5292), is navigated by the log detail click handler, and renders a separate detail page (lines 5184–5188). The placeholder is therefore not fully inert as required.
- Main source uses canonical four symbols in the Arena picker, but `src/market-data.js` still supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and lacks EUR/USD and 30m.

## Gate 0 conclusion

Main has all nine named screen view functions and a source-level single-sheet/confirm-only POST flow. UI acceptance is still NO-GO due stake, payout, disclosure, terminal-label, Top Up route, market-provider mapping, exact 14-state evidence and live browser checks. The active Worker v89 UI blob differs from current main UI blob; current main UI is not deployed.
