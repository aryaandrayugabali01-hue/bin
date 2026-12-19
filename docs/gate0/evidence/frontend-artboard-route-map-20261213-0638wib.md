# Run 135 — Member 9-artboard, 14-state and Admin Winrate route map

**Timestamp:** 2026-12-13T06:38:05+07:00 (Asia/Jakarta)  
**Current main:** `431a01a8738d7545fa4ba40d4486e43927562db0`  
**UI source:** `src/ui.js`, blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`.

## Routing and shell

- Member UI is a single SPA served by `APP_HTML` at the root route; screen navigation is internal `state.page`, not nine independent URL routes.
- `src/ui.js:4490` `render()` overrides the Member page map when `state.user.role==='user'` and `state.portal==='user'`.
- Primary bottom navigation is exactly `home`, `results`, `arena`, `profile`; `memberNavTarget` returns no active tab for secondary pages.
- Drawer links own all nine destinations; `memberNavigate` and `memberBack` maintain a 12-entry in-memory back stack. `memberKoinHeader` supplies back context for contracts, profit, sim-wallet, messages and help.
- Shared components: `memberKoinHeader`, `memberKoinNotice`, `memberKoinMetric`, `memberKoinEmptyState`, `memberBackControl`, `globalMenu`, `notificationListHtml`, `notificationBell`, `notificationsPanel`, `memberKoinModalHtml`, toast and the common app shell.
- CSS is embedded in `APP_HTML` within `src/ui.js`; the entry imports `PUBLIC_SHELL_CSS` and BINER brand assets from `src/public-shell.js`. No separate `src/styles.css` exists. Koin palette variables match the required navy/cyan/orange/positive/negative values.

## Nine Member artboards

| Required artboard | Internal page | View function | Current implementation |
|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView` line 4370 | Placeholder balances/metrics; no Koin fetch; popular cards BTC/ETH/XAU only |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView` line 4387 | Local asset/amount/direction state; chart placeholder; no API or round creation |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView` line 4421 | Empty state only |
| 04 Log Ronde | `results` | `memberKoinLogView` line 4425 | Empty state; filters use Tercapai/Terlewat rather than terminal MENANG/KALAH |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView` line 4431 | Period filters and placeholder metrics; no data hook |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView` line 4443 | Placeholder balance/history; no Top Up/Segera Hadir placeholder |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView` line 4454 | Session identity and security links; account-settings uses profile/password API |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView` line 4469 | Uses `notificationListHtml(true)`; existing notifications API and A/B tests |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView` line 4478 | Static FAQ |

## Data/fetch/cache and states

- No React hooks; plain JavaScript state and `api()` fetch wrapper.
- `refresh()` Member branch at `src/ui.js:3616-3645` loads only `/api/notifications` and `/api/auth/me`. It does not call any Koin summary/balance/round/history/stats/ledger API.
- `pollUserNotifications` polls every 30 seconds. Notification loading/error/empty/pagination exist; Member Koin screens otherwise use `—`, `Belum tersedia`, and empty-state components rather than live loading/error states.
- Arena controls are local-only: asset picker (four required symbols), amount presets 250/500/1000/2500, static timeframe labels 1m/5m/15m/30m/1H, PRATINJAU, NAIK/TURUN. Timeframes are spans, not interactive controls.
- Preview opens the same single modal component; PRATINJAU has no direction; NAIK/TURUN populate direction; the modal says no round/reservation/request is created. `Konfirmasi & Mulai Ronde` is disabled and has no event handler/API.
- Preview disclosure is not the exact required text and contains no effective winrate value/scope.
- The rendered Member view map does not use legacy `tradeView`/`profileView`; those legacy views with IDR/Rp/DATA CONTOH remain in source but are not in the Member role render path. They are cleanup candidates after Gate 0.

## Fourteen derived states (mockup 10–23)

| State | Current source coverage |
|---|---|
| 10 Drawer navigation | Implemented via `globalMenu` and `data-global-nav` |
| 11 Choose chart | Implemented local asset picker |
| 12 Preview | Implemented single preview modal, no server mutation |
| 13 Confirmation | Not implemented; confirm control disabled |
| 14 Processing | Not implemented |
| 15 Active round | Empty state only |
| 16 Completed round | Not implemented |
| 17 Round detail | Not implemented |
| 18 Koin history detail | Not implemented |
| 19 Notification detail | Not implemented |
| 20 Profile detail | Account settings view exists; device/session and verification controls disabled |
| 21 Logout confirmation | Implemented via `memberKoinLogoutConfirmHtml` |
| 22 Empty states | Implemented via `memberKoinEmptyState` |
| 23 Top Up placeholder | Absent; no disabled “Segera Hadir” control |

## Three Admin Winrate artboards

- Admin drawer has a single `winrate` tab.
- `adminView()` at `src/ui.js:4162-4188` loads only `/api/admin/users` and `/api/admin/audit`.
- The Winrate panel is one disabled panel with Global and Per User input placeholders; no save/apply action, policy version, effective time, pause control or Winrate API.
- General Audit Log is a separate tab, not a dedicated Winrate audit screen. Three Admin Winrate screens are not implemented.

## Test coverage

- Existing `tests/notifications-runtime.test.mjs` covers notification ownership; PR #48 adds profile A/B tests and Owner bootstrap tests (293/293 exact-head CI).
- No tests cover the nine Koin screen render states, the 14 derived state transitions, the Admin Winrate UI, or Member Koin API integration.
- The current route map is source-verified; functional acceptance is NO-GO because data/API/backend and most derived states are absent.
