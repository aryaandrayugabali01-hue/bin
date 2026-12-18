# Run 300 — Member 14 derived-state acceptance audit

Timestamp: 2026-12-18T17:58:31+07:00 (Asia/Jakarta).

## Authoritative state set
- Active package overview: 00_PANDUAN/09_MOCKUP_REFERENSI/02_State_Turunan/00_Overview_14_State_Turunan.png; individual artboards 10 through 23.
- Current main src/ui.js blob d2b5a7cd2c54ac2da15aa976127bb141fbfbf693; current tests/member-koin-ui.test.mjs blob 437d415ff9c94746df92de2ee6b0588cabf5471d.

## State-by-state matrix
| State | Required state | Current source evidence | Result |
|---|---|---|---|
| 10 | Drawer | globalMenu() line 3937, memberNavigate() line 4836, memberBack() line 4847; drawer route test at member-koin-ui.test.mjs:146 | PASS (source + test) |
| 11 | Pilih Grafik | memberKoinAllSymbolsView() line 5075; canonical symbol selection and dedicated All Symbols tests at lines 277 and 293 | PASS (source + test) |
| 12 | Preview | memberKoinModalHtml('preview') line 5087; local-only preview test at line 92 | PASS (preview does not submit a round) |
| 13 | Konfirmasi | memberKoinConfirmHtml() line 5093; direction selection and idempotent server request exist. Disclosure text is shorter than the exact active-ZIP disclosure and advertises 1.85x–1.95x total instead of the required 0.89–0.95 profit factor | PARTIAL |
| 14 | Processing | submitMemberKoinRound() line 4954 only disables the confirmation button and changes its label to Memproses ronde… at line 4993; no dedicated full-screen processing state or state-specific UI test | PARTIAL |
| 15 | Ronde Aktif | memberKoinRoundsView() line 5134 and memberKoinRoundCard() line 4946 list RUNNING rounds and policy snapshot; the mockup countdown is not rendered in the card and no UI countdown/reconnect state test exists | PARTIAL |
| 16 | Hasil Ronde | memberKoinOutcomeModalHtml() line 5105 renders a WIN/LOSS overlay and a small set of fields; the mockup is a dedicated result screen with balance/payout breakdown. Test at member-koin-ui.test.mjs:299 verifies result gating only | PARTIAL |
| 17 | Detail Log | memberKoinRoundDetailView() line 5157 reads the selected server round and related ledger entries, with policy snapshot and balances. Current test at member-koin-ui.test.mjs:170 checks game/Top Up detail presence but not full data reconciliation | PARTIAL |
| 18 | Detail Riwayat Koin | memberKoinBagView() line 5210 renders ledger rows, but rows are not clickable and there is no ledger-detail route/function; memberKoinTopUpDetailView() is a different Top Up placeholder | MISSING |
| 19 | Detail Notifikasi | memberKoinNotificationsView() line 5273 renders the inbox/filter list; clicking a notification marks it read, but there is no notification-detail route/function | MISSING |
| 20 | Profil | memberKoinProfileView() line 5227 plus account/password/verification/settings subpages lines 5245–5267; tests at member-koin-ui.test.mjs:105,118,132 | PASS (source + test) |
| 21 | Keluar | memberKoinLogoutConfirmHtml() line 5130; explicit confirmation test at member-koin-ui.test.mjs:238 | PASS (source + test) |
| 22 | Empty States | memberKoinEmptyState() line 5031 is reused by home/round/log/stats/bag; no per-artboard test for all four empty variants | PARTIAL |
| 23 | Top Up | Top Up tab and memberKoinTopUpDetailView() line 5186 are inert placeholders; test at member-koin-ui.test.mjs:157 and :170 confirms Segera Hadir and no transaction | PASS (disabled/non-mutating) |

## Cross-state invariants
- Member route allowlist is enforced in render() line 5294; secondary pages do not need to activate a bottom-nav tab.
- Preview and confirmation use one bottom-sheet/backdrop transition; preview itself has no API call; only the explicit confirm handler calls submitMemberKoinRound().
- Confirm copy currently says: SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual. It does not reproduce the exact active-ZIP disclosure text.
- The current UI still advertises 1.85x–1.95x total payout; this is incompatible with the active ZIP's 0.89–0.95 profit factor.
- No state18 ledger detail or state19 notification detail exists in the current route/function list.

## Acceptance result
- Source-level status: 6 PASS, 6 PARTIAL, 2 MISSING. The 9 main screens do not imply all 14 derived states are complete.
- Member 14-state acceptance: NO-GO. Missing states 18/19 and partial states 13/14/15/16/17/22 block acceptance.
- No code/test changes, production data changes, migration, provisioning, Worker deployment or D1 writes were made. Evidence is source/mockup/test inspection only.