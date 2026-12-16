# Run 260 — Frontend map refresh: 9 screens, 14 states and Admin Winrate

**Timestamp:** 2026-12-17T04:47:41+07:00 (Asia/Jakarta)  
**Task ID:** `G0-RUN260-FRONTEND-ROUTE-MAP-9-ARTBOARDS-STATE-AND-DATA-HOOK-TRACE`  
**Current main:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`  
**UI source:** `src/ui.js`, blob `f11188470a6e39df566a3844792b4538eee3dbe4` (5,456 lines).  
**UI tests:** `tests/member-koin-ui.test.mjs`, blob `437d415ff9c94746df92de2ee6b0588cabf5471d` (28 tests).  
**Active package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## 1. Nine primary artboards and current route/view ownership

| Artboard | UI route key | Current view function | Current data / state source | Status |
|---|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()`, line 5034 | `koinAccount`, `koinRounds`, `koinRoundStats`, policy | Implemented; needs source-of-balance copy review |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()`, line 5053 | local selected symbol/direction/stake/duration; policy/account from Koin API | Partial; chart feed unavailable |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()`, line 5132 | `GET /api/koin/rounds?status=all`, RUNNING rows | Implemented at list level; active-detail state separate |
| 04 Log Ronde | `results` | `memberKoinLogView()`, line 5139 | completed rounds and `koinLedger` | Implemented; detail/empty coverage partial |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()`, line 5191 | local aggregation from `koinRounds` and selected period | Implemented at UI level; formula acceptance needs QA |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()`, line 5208 | `koinAccount`, `koinLedger` | Implemented; Top Up boundary needs route cleanup |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView()`, line 5225 | authenticated profile/session state | Partial; subpages below |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()`, line 5271 | shared `notificationListHtml(true)` and authenticated inbox API | List/filter/read state implemented; detail state absent |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()`, line 5280 | static approved FAQ content | Implemented; support channel configuration remains to verify |

### Data hooks and shared ownership

- `loadMemberKoinData()`, lines 4898–4923, reads policy, account, rounds and optionally ledger via `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds?status=all`, and `/api/koin/ledger?limit=100`.
- `updateMemberKoinPolling()`, lines 4925–4940, polls every 2 seconds while a RUNNING round exists and every 30 seconds otherwise. It stops outside the authenticated Member portal.
- `submitMemberKoinRound()`, lines 4952–5017, stores the original payload/idempotency key in sessionStorage and sends one POST to `/api/koin/rounds` only from the confirm button. Uncertain failures preserve the original pending payload/key; deterministic client errors clear it.
- `openMemberKoinRound()`, from line 5020, fetches the selected round detail by resource ID.
- Shared components: global menu/drawer, global header, notification bell/inbox list, toast, Koin modal/confirm/result overlays, round cards and the shared bottom navigation.
- CSS is inline/scoped in `src/ui.js` under `body.user-portal-active`, `.biner-koin-*` and related classes; public shell is in `src/public-shell.js`. Responsive tests cover 360/390/430 and desktop layouts.
- Event ownership is one delegated click handler in `src/ui.js` for `data-koin-*`, `data-global-menu-*`, `data-member-back`, and `data-nav`.

## 2. Fourteen derived states (active ZIP states 10–23)

| State | Current source evidence | Status |
|---|---|---|
| 10 Drawer Navigation | `globalMenu()`, `state.globalMenuOpen`, `data-global-menu-toggle/close` | Implemented |
| 11 Asset Picker | `memberKoinModalHtml()`, `memberKoinAllSymbolsView()`, search and four-symbol selection | Partial; values/freshness unavailable |
| 12 Preview/Confirm Sheet | `memberKoinModalHtml('preview')` delegates to `memberKoinConfirmHtml()` | Implemented as one sheet |
| 13 Confirm Start Round | Same sheet; only `data-koin-round-confirm` invokes submit | Implemented; one POST |
| 14 Processing | `state.koinBusy`, disabled confirm button and uncertain-idempotency preservation | Implemented |
| 15 Active Round | RUNNING list/detail plus 2-second polling | Partial; no production Koin rows to validate |
| 16 Result | `memberKoinOutcomeRecord()` and `memberKoinOutcomeModalHtml()` map authoritative result to displayed MENANG/KALAH | Implemented at UI level |
| 17 Round Detail | `memberKoinRoundDetailView()`, route `koin-round-detail` | Implemented; detail currently highlights Log tab |
| 18 Koin History Detail | No dedicated ledger/history detail view or route found | NOT IMPLEMENTED |
| 19 Notification Detail | Shared inbox supports filters/read actions, but no dedicated notification-detail route/view found | NOT IMPLEMENTED |
| 20 Profile Subpage | Account, password, verification and notification settings routes/views | Partial; Devices & Sessions view not found |
| 21 Logout Confirmation | `memberKoinLogoutConfirmHtml()` and explicit confirm action | Implemented |
| 22 Empty States | Empty lists, insufficient balance and FAQ search empty states | Partial; state-specific QA not exhaustive |
| 23 Top Up Placeholder | Disabled Top Up tab/button displays Segera Hadir; separate `koin-topup-detail` route/view still exists | Partial / route must be made inert |

## 3. Navigation and disclosure mismatches against active ZIP

- Active root README lines 208–217 and 465 specify bottom bar order **Beranda, Log, Arena, Profil** and only the corresponding parent page may highlight a tab.
- Current `src/ui.js` bottom markup order is `home, arena, results, profile` (Home, Arena, Log, Profil). Current test `tests/member-koin-ui.test.mjs:259–268` explicitly asserts the old Home, Arena, Log, Profil order. Source and test therefore conflict with the active ZIP.
- `memberNavTarget()`, line 4853, explicitly maps `koin-round-detail` and `koin-topup-detail` to `results`, so detail routes highlight Log. Active ZIP README lines 219–225 says secondary/detail pages must not highlight any bottom tab.
- `memberKoinConfirmHtml()`, line 5091, displays total win multiplier **1.85x–1.95x**, while active ZIP requires profit factor 0.89–0.95 and total return 1.89x–1.95x.
- The confirmation disclosure currently says only “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” It shows effective winrate/scope in a separate row, but does not reproduce the exact required disclosure sentence from the active ZIP.
- The preview and confirmation are one overlay, no second confirmation modal; only the final button submits. This portion matches the active flow.
- Top Up has no active API call from the disabled placeholder, but the separate `koin-topup-detail` route/view is still present and should be verified unreachable/removed under the active placeholder-only rule.

## 4. Three Admin Winrate artboards

- `adminView()`, line 4608, exposes tabs `dashboard`, `users`, `winrate`, and `audit-log`.
- The `winrate` tab contains both Global and Per User forms on one admin page; they are not separate routes/screens.
- The `audit-log` tab is a general Admin audit panel; its coverage as the dedicated Winrate policy/audit artboard is partial.
- UI fallback uses 50% when no Global policy exists; the active ZIP does not establish 50% as an initial value.
- The Admin UI displays 1.85x–1.95x payout wording, matching current source/production but conflicting with the active ZIP.
- Admin screens 24 Global, 25 Per User and 26 Winrate Audit Log are therefore **PARTIAL**, not accepted as three completed artboards.

## 5. Current frontend Gate 0 decision

**FRONTEND MAP: PARTIAL / NO-GO.** All nine primary view functions and most data hooks are identifiable. States 18 and 19 are absent; Profile subpage coverage is incomplete; Top Up has an extra detail route; bottom-nav order and detail highlighting conflict with active ZIP; confirmation disclosure and payout copy are stale; Admin Winrate artboards are combined/partial; Koin market feed remains unavailable.

No source file was modified. No public/auth route, production Worker, D1, user, balance, ledger, round, settlement or secret changed.

**Next exact task:** `G0-RUN261-FRONTEND-TEST-COVERAGE-AND-ADMIN-WINRATE-ARTBOARD-TRACE`. Inspect current Admin Winrate API/UI mapping and all frontend tests/coverage for the 9 screens, 14 states, responsive breakpoints, and missing state regressions. Keep changes on audit branch until Gate 0 GO.
