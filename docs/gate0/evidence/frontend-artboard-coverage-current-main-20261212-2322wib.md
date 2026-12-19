# Frontend 26-artboard current-main coverage — 2026-12-12T23:22:11+07:00

- **Task:** G0-FRONTEND-ARTBOARD-COVERAGE-075
- **Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- **Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
- **Current source:** `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0` (4,949 lines); `tests/member-koin-ui.test.mjs` blob `425d8935483dbc479afb3eeaea0d95c0f59a4ebf`; `package.json` blob `1ea736de9b20ea4923714895b04354ccdd27557a`.
- **Scope count:** 9 Member main screens + 14 derived Member states + 3 Admin Winrate screens = 26 artboards. The 23 Member artboards are the 9 main + 14 derived; Admin is separate.

## 1. Nine Member routes / render ownership

| Artboard | Current `state.page` | Current view function | Source status |
|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()` | Static placeholders; no account Koin data |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()` | Static chart/timeframe; no market fetch or round API |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()` | Empty state only; no active round/countdown |
| 04 Log Ronde | `results` | `memberKoinLogView()` | Empty state; filter is Semua/Tercapai/Terlewat, not MENANG/KALAH |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()` | Static empty metrics; period controls only |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()` | Empty materialized balance/history placeholder; no Top Up button |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView()` | Identity from authenticated user; some submenus disabled |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()` | Reuses legacy `notificationListHtml(true)`; no round detail |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()` | Six static FAQs and local search; says Koin engine is unavailable |

The nine functions are registered in the `views` map in `src/ui.js`. Shared components include `memberKoinHeader`, `memberKoinNotice`, `memberKoinMetric`, `memberKoinEmptyState`, `memberBackControl`, global menu/drawer, notification list and the four-tab bottom navigation.

## 2. Navigation and route ownership

- Primary tabs are exactly `home`, `results`, `arena`, `profile`; `memberNavTarget()` returns no active tab for secondary pages. This matches the required 4-tab selection behavior.
- Secondary routes are `contracts`, `profit`, `sim-wallet`, `messages`, `help`, with back control and stack/fallback behavior in `memberBack()`.
- `memberNavigate()` accepts arbitrary route strings and only maps legacy `trade` to `arena`; no explicit allowlist is enforced in this function. Back fallback still contains legacy `transactions`, `deposit`, `withdraw`, `exchange`, `legacy-trade` route names. Their runtime reachability/role enforcement is documented separately in API/Auth audit.
- Drawer content is owned by the global shell's `globalMenu()`; notification and drawer overlays are also owned by the global shell.

## 3. Data hooks, fetch/cache and state behavior

- None of the nine `memberKoin*View()` functions calls `api()`; this is asserted by the current Koin UI tests.
- Shared `refresh()` still uses legacy wallet, transactions, positions, market and notification APIs. These responses are not mapped into the Koin view models; Koin balance/round metrics remain em dashes.
- No Koin-specific query hook, cache, retry, loading, stale, reconnect, empty/error distinction or server-side round lifecycle exists in current main.
- Home and Bag show static unavailable balance; Rounds/Log/Stats show empty states; Arena uses a placeholder SVG; Profile has Data Akun & Kata Sandi route while Perangkat & Sesi and Verifikasi are disabled; Notifications reuses the old inbox; Help is static.

## 4. Fourteen derived states — current implementation coverage

| State | Final name | Current-main coverage |
|---:|---|---|
| 10 | Drawer Navigasi | PRESENT — global menu panel |
| 11 | Pilih Grafik | PARTIAL — asset-picker dialog/search; four symbols listed but prices unavailable |
| 12 | Pratinjau/Konfirmasi | PARTIAL — preview dialog exists; no exact required disclosure/effective scope, duration or live balance |
| 13 | Konfirmasi Mulai Ronde | ABSENT — confirm control is disabled; no same-sheet confirm/submit transition |
| 14 | Pemrosesan Ronde | ABSENT — no request lifecycle state |
| 15 | Ronde Berjalan Aktif | ABSENT — only empty state |
| 16 | Ronde Selesai | ABSENT — no terminal MENANG/KALAH result view |
| 17 | Detail Log | ABSENT — no detail route/component |
| 18 | Detail Riwayat Koin | ABSENT — no ledger detail route/component |
| 19 | Detail Notifikasi | ABSENT — no notification detail route/component |
| 20 | Sub-Halaman Profil | PARTIAL — Data Akun & Kata Sandi route; other settings disabled |
| 21 | Konfirmasi Keluar | PRESENT — explicit logout confirmation |
| 22 | Empty States | PARTIAL — generic empty helper; insufficient coin and technical error states are not distinct |
| 23 | Top Up Placeholder | ABSENT — no disabled `Segera Hadir` placeholder |

The preview is local-only and explicitly does not create a round or lock Koin. The confirm button is disabled. The exact final disclosure string with effective Winrate value and GLOBAL/PER USER source is absent.

## 5. Three Admin Winrate artboards

| Final artboard | Current-main source | Coverage |
|---|---|---|
| 24 Admin Winrate Global | `data-admin-panel="winrate"` / Winrate Control | PARTIAL prototype only; local fields/preview, no persisted GLOBAL policy or server API |
| 25 Admin Winrate Per User | No dedicated panel or route found | ABSENT; no user search, one-user override, disable/expire-to-global behavior |
| 26 Admin Winrate Audit Log | `data-admin-panel="audit-log"` | PARTIAL fixture table only; not append-only policy audit |

Current `winrate-analytics` is a separate legacy prototype, not the required Per User screen. `updateWinratePreview()` only calculates local preview values; it does not save a policy or create a version/snapshot.

## 6. CSS and test coverage

- Koin styles are embedded in the large `src/ui.js` bundle under scoped `.biner-koin-*` selectors, sharing the global shell/drawer/bottom-nav CSS. Breakpoint tests assert 360px, 390px, 391–430px and 761px+.
- `tests/member-koin-ui.test.mjs` contains 10 tests. It covers route registration, no legacy IDR/trading/sample balance in Member views, local preview dialog disabled, profile legacy-action removal, CSS scope/breakpoints, notifications/help, local-only controls, email masking, logout confirmation and notification filtering.
- The tests explicitly reject any `Winrate` and `Top Up` text in Member screens. This conflicts with the final package, which requires a specific effective-Winrate disclosure and a disabled `Segera Hadir` Top Up placeholder. This test debt must be reconciled against the final package before implementation acceptance.
- No route-by-route functional tests exist for all 14 states or the 3 Admin screens. No Koin API integration/owner-isolation test exists.
- Current `package.json` scripts: `test` = `node --test tests/*.test.mjs`; `check` = `node --check src/index.js && node --check src/ui.js`; there is no separate build/lint/typecheck script.

**Decision:** route skeleton exists, but all 26 artboards are not implemented functionally. Frontend Gate 0 item remains **NO-GO** for Arena/round/ledger integration.
