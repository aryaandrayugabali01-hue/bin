## Run 329 Member route candidate and exact-head validation

- Main HEAD: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- PR #127 exact head `e2c68c6eeb82bbce48ae269cc93946b5b6c1ee7b`, Actions #50433956503: **419/419 PASS**; deploy SKIPPED.
- PR #127 removes the dormant `koin-topup-detail` route/detail view and log-detail click handler from the authenticated Member route map. The disabled “Top Up Segera Hadir” placeholder remains. This is candidate-only and not deployed/merged.
- No public/auth render path changed. Full 14 derived-state and 3 Admin Winrate screen acceptance, responsive screenshots and production v89 parity remain incomplete.
- Overall frontend acceptance remains **PARTIAL / NO-GO**.

Evidence: `evidence/run329-live-authority-ci-d1-reconciliation-20261219-1031wib.md`.

---

## Current Member UI reconciliation — Run 327/328 (2026-12-19)

This current summary supersedes older route-map conclusions below where they conflict. Older run entries are retained as historical evidence.

- Main source HEAD: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- The current Member Koin render map overrides the legacy `home/profit/sim-wallet/contracts/results/profile` views with the nine Koin screen functions. The active Koin view block contains no Rp, IDR or DATA CONTOH labels. Legacy simulator/wallet functions remain in the shared bundle but are not the authenticated Member view.
- Arena payout copy is **1.85x–1.95x total including stake**. The profit component is 0.85–0.95; Admin Winrate 0–100% is separate. The ZIP's 0.89–0.95 wording is obsolete by BOS correction dated 19 December.
- Arena preview and confirmation replace content inside the same modal/bottom-sheet root; direction selection does not create a round. Only the final confirmation calls POST /api/koin/rounds.
- The Log Top Up tab shows a disabled “Segera Hadir” placeholder and has no payment or ledger API. Main still contains a dormant `koin-topup-detail` route/function without a current visible click attribute; candidate PR #127 removes that route and updates the route tests. Until merged, treat the candidate as not deployed.
- Main has Koin API hooks for account, policy, rounds and ledger. Production Worker v89 parity and all 14 derived-state/3 Admin Winrate acceptance tests remain incomplete; do not infer full functional completion from the nine screen functions alone.
- Public/auth pages were not changed.

Evidence: `evidence/run327-bos-payout-correction-and-stale-pr-retirement-20261219.md`; PR #127 contains the Top Up route cleanup candidate.

---

## Run 304 — current main Member route map (2026-12-18)

Current main source functions map the nine primary Member artboards:
1. Beranda Gim — `memberKoinHomeView` (`src/ui.js:5060`).
2. Arena Tantangan — `memberKoinArenaView` (`src/ui.js:5079`).
3. Ronde Berjalan/detail — `memberKoinRoundDetailView` (`src/ui.js:5181`).
4. Log Ronde — `memberKoinLogView` (`src/ui.js:5165`).
5. Statistik & Performa — `memberKoinStatsView` (`src/ui.js:5217`).
6. Tas Koin — `memberKoinBagView` (`src/ui.js:5234`).
7. Profil & Keamanan — `memberKoinProfileView` (`src/ui.js:5291`).
8. Notifikasi — `memberKoinNotificationsView` and detail (`src/ui.js:5337`).
9. Pusat Bantuan — `memberKoinHelpView` (`src/ui.js:5346`).

Shared `render()`, `memberNavigate()`, and the Member portal own route state/navigation. Member data loaders call account/policy/round/ledger endpoints. Admin Winrate UI is not yet proven to map one-to-one to all three final Admin artboards; 14 derived states still require exact mockup and responsive acceptance.

Arena preview and confirm use one `memberKoinModalHtml('preview') → memberKoinConfirmHtml(...)` path; a second confirm modal is not present in that path. Visual acceptance remains pending because current v89 screenshots are unavailable.

Current UI conflicts: Arena hard-codes stake bounds 100–50,000 and total multiplier 1.85x–1.95x; the active contract says nominal min/max are unknown and requires profit factor 0.89–0.95 (total 1.89x–1.95x). Top Up tab itself is disabled with `Segera Hadir`, but a dormant `koin-topup-detail` view remains in the Member route whitelist and should be removed/redirected before final acceptance.

Full evidence: [Run 304 reconciliation](evidence/run304-current-main-production-reconciliation-20261218.md).

---

## Run 282 — backend wiring and Admin Winrate view inspection

- Active Member Koin views have no Koin API calls: `src/ui.js` does not call `/api/koin/account`, `/api/koin/rounds`, `/api/koin/ledger`, or `/api/koin/policy`. Home, Arena, rounds, log, stats and bag remain static/placeholder views. This prevents Member refresh/reconnect from reconciling account, rounds or ledger through the Koin API.
- Admin `adminView()` fetches `/api/admin/koin/overview` and `/api/admin/koin/policies`; form handlers submit Global, Per User and manual provisioning endpoints. No Admin UI call/control for `/api/admin/koin/pause` or `/api/admin/koin/batches` was found.
- Admin Winrate currently combines Global and Per User forms in one Winrate panel, while the dashboard is a separate overview. It displays automatic total multiplier 1.85x–1.95x and has no BATCH_QUOTA selector or Global pause control. The three Admin Winrate mockups are not mapped one-to-one to separate screens in the deployed UI; BELUM DIKETAHUI pending exact mockup comparison.
- Admin UI displays “Nilai awal menunggu keputusan Admin” when no Global policy exists, consistent with no assumed default. Main migration 0029 nevertheless seeds 50% on a restored/local database when an active Admin exists.

---

## Run 282 — active Worker v89 Member view map (deployed bundle inspection)

The active `biner` Worker script content was read through Cloudflare's read-only content endpoint. The authenticated Member view map replaces the legacy views with these nine Koin screens:

| ZIP artboard | Member route key | Active function | Current evidence / gap |
|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView` | Koin values are placeholders; quote list still uses legacy `.vxc` symbols. |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView` | Legacy `.vxc` symbols; preview UI only; multiplier text 1.85x–1.95x; chart/quotes unavailable. Preview and confirm use separate dialogs; confirm button disabled. |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView` | Empty state; no active-round data available. |
| 04 Log Ronde | `results` | `memberKoinLogView` | Empty state; Top Up tab has a clickable “Pratinjau Detail Top Up” route. |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView` | Account metrics remain placeholders. |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView` | Available/reserved balances are placeholders; no Top Up CTA in this view. |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView` | Uses session user data; deeper security states require separate verification. |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView` | Filter/list view exists; live ownership and read-state persistence remain unverified. |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView` | FAQ view exists; support channel/configuration remains unverified. |

Secondary keys include `koin-round-detail`, `koin-topup-detail`, `account-settings`, `koin-password`, `koin-verification`, `koin-settings`, and `all-symbols`. `memberKoinHeader` marks these as secondary and uses a back control. Exact bottom-navigation component ownership remains BELUM DIKETAHUI from this pass; do not infer it from the route map.

Additional contract findings: the Member Log Top Up tab routes to a clickable detail page instead of only the disabled State 23 placeholder; the page contains no payment/invoice call, but its click behavior is outside the approved inert placeholder. The Arena's `data-koin-preview` opens `memberKoinModalHtml('preview')`; choosing NAIK/TURUN closes that dialog and opens a separate `memberKoinConfirmHtml` dialog. The confirmation control is disabled. This is not the single bottom-sheet flow required by the ZIP.

The Worker bundle also contains legacy `profitView`/`simWalletView` functions with IDR, Rp and DATA CONTOH strings. The authenticated Member route map overrides `profit` and `sim-wallet` with the Koin functions above, so exposure of those legacy functions to an authenticated Member was not demonstrated. Runtime route/screenshot verification remains required.

CSS dependencies observed include `biner-koin-*`, `biner-arena-v11-*`, `biner-log-v11-*`, and `user-portal-active`. Full test coverage for all nine routes remains BELUM DIKETAHUI.

---

## Run 277C — deployed Member Top Up route/state conformance

- Active Worker UI bundle exposes the Log Ronde Top Up tab as an enabled control (data-koin-log-tab="topup"), with a click handler that changes the tab state.
- The Top Up empty state exposes an enabled Pratinjau Detail Top Up action (data-koin-log-detail="topup"), which navigates to secondary page koin-topup-detail rendered by memberKoinTopUpDetailView().
- The detail page displays transaction fields and "Transaksi Top Up belum diaktifkan." It does not invoke a payment API in this view, but it is not the required inert disabled Segera Hadir placeholder. The deployed bundle contains no Segera Hadir string.
- Legacy Deposit IDR / Transfer UI and an Admin QRIS form also remain in the bundle, although their corresponding legacy financial API routes are source-gated to HTTP 410.
- This is a proven frontend acceptance mismatch, not an unverified route assumption. No UI/source change was made during Gate 0.
- Evidence: evidence/run277-live-revalidation-20261217-2025wib.md.

---

## Current execution refresh — 2026-12-11

- Current source `src/ui.js` blob `69928e8c3a5f3bd2d...` (main); Koin Member view functions are at lines 4672–4793. They are client-side page states, not separate server routes.
- Nine artboard mapping confirmed in `render()`: 01 Beranda Gim → `home/memberKoinHomeView`; 02 Arena Tantangan → `arena/memberKoinArenaView`; 03 Ronde Berjalan → `contracts/memberKoinRoundsView`; 04 Log Ronde → `results/memberKoinLogView`; 05 Statistik & Performa → `profit/memberKoinStatsView`; 06 Tas Koin → `sim-wallet/memberKoinBagView`; 07 Profil & Keamanan → `profile/memberKoinProfileView`; 08 Notifikasi → `messages/memberKoinNotificationsView`; 09 Pusat Bantuan → `help/memberKoinHelpView`.
- Bottom navigation is exactly four destinations: `home`, `results`, `arena`, `profile`. `memberNavTarget`, `memberNavigate`, `memberBack`, and the global drawer own secondary navigation; secondary pages do not map to a highlighted tab.
- Koin CSS, view templates, and interaction handlers are in the monolithic `src/ui.js`. Existing app refresh hooks still call legacy `/api/wallet`, `/api/transactions`, `/api/trading/positions`, and `/api/notifications`; the nine Koin views do not call a Koin API or read a Koin data hook/cache.
- State coverage from the authoritative matrix: Drawer, Picker, combined Preview/Confirm sheet, Processing, Active Round, Result, Log Detail, Koin Bag Detail, Notification Detail, Profile Subpage, Logout Confirmation, consolidated Empty States, and disabled Top Up placeholder. Main currently has Drawer, Picker, one Preview/Confirm sheet, direction selection, Logout confirmation, and partial/static empty states. Confirm button is disabled; Processing, Active Round, terminal Result, Log Detail, Koin Bag Detail, and Notification Detail are not connected/implemented. Profile subpage is only a legacy account-settings destination. Top Up is absent/inert; no active modal/API.
- Admin Winrate prototype is in `src/ui.js` lines 4181–4240: Winrate Control, Analytics, and Audit Log panels. It is local UI state, not the final Global/Per User policy workflow. Save/pause actions are disabled and legacy chart/duration/group controls remain.
- `tests/member-koin-ui.test.mjs` provides source-level assertions; it does not prove live API integration or all 14 derived-state acceptance cases. Responsive acceptance across 360/390/430/desktop remains incomplete.


---

# Frontend Route Map — Nine Member Artboards

**Source:** `src/ui.js` at main `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`.  
**Shared style scope:** Koin UI CSS begins around lines 3229–3317.  
**View/render ownership:** Member Koin functions around lines 4662–4793; main `render()` around line 4792.

## Route/page map

| Artboard | Internal page key | View function | Current data source / state | Current state coverage |
|---|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()` | `state.user` for display name; Koin values are placeholders | Account Koin unavailable; metrics show em dash; recent rounds empty; market cards say reference only/unavailable. |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()` | Local `state.koinSelectedAsset`, `koinSelectedAmount`, `koinPreviewDirection` | Local selection, preset buttons, preview, chart placeholder and disabled confirm. No round request. |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()` | No Koin-round API observed | Empty active-round state. |
| 04 Log Ronde | `results` | `memberKoinLogView()` | Local filter `state.koinLogFilter` | Filters exist; records are empty placeholder. |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()` | Local `state.koinStatsPeriod` | Period selector exists; totals and chart are unavailable placeholders. |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()` | No Koin balance source observed | Koin totals and history shown as unavailable; no legacy wallet rendered by this Koin view. |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView()` | `state.user` from authenticated session; account settings route | Name/contact/status shown; contact masked; password/account settings reachable; session/device detail disabled. |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()` | Shared `notificationListHtml(true)`; current notification API is `/api/notifications` | Existing notifications subsystem exists; mapping of notification types to Koin round/system categories requires verification. |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()` | Static FAQ array in `src/ui.js` | FAQ/search UI; content states Koin round/account and result storage not active. |

## Navigation and shared ownership

- `memberNavigate()`, `memberBack()`, `memberNavTarget()` implement Member route stack and active tab mapping.
- Primary tabs in current source: `home`, `results`, `arena`, `profile` (four tabs).
- Secondary destinations include `contracts`, `profit`, `sim-wallet`, `messages`, `help`; route stack/back control handles these pages.
- Shared menu/drawer and notification bell are rendered in `render()`.
- `memberKoinHeader()`, `memberKoinNotice()`, `memberKoinMetric()`, `memberKoinEmptyState()` provide shared Member UI.
- `memberKoinModalHtml()` handles local arena picker and local preview sheet.
- `memberKoinLogoutConfirmHtml()` handles logout confirmation.

## Data/fetch/cache map

| Concern | Existing code | Gate 0 finding |
|---|---|---|
| Session/user identity | `/api/auth/me`, `currentUser()`, `state.user` | Session-backed User identity exists. |
| Koin balance | No Koin balance API/table identified | BELUM DIKETAHUI for any external service; not present in inspected Worker/D1. |
| Active Koin rounds | No Koin-round endpoint/table identified | No persisted round source found. |
| Koin history/log | No Koin-round result endpoint/table identified | No persisted round result source found. |
| Koin statistics | No aggregate Koin round query identified | No server data hook found. |
| Koin policy/effective winrate | No Member policy read API identified | Modal currently states policy is configured by Admin but displays no server-sourced effective rate. |
| Market Reference | New Koin UI uses placeholders/static symbol list; legacy `/api/market` and `src/market-data.js` exist | Old market data is not evidence of Koin outcome integration. |
| Notifications | `/api/notifications`; `notificationListHtml(true)` | Existing generic account notification subsystem; Koin-specific event contracts unknown. |
| Profile | `/api/auth/me`, `PATCH /api/profile`, `POST /api/profile/password` | Uses session identity; verify resource tampering through tests before Gate 0 GO. |

No Koin-specific query cache/revalidation policy was observed. Loading, API error, reconnect and empty states for actual Koin data are therefore BELUM DIKETAHUI / not implemented in this UI scaffold.

## CSS dependencies

- Koin page classes: `.biner-koin-page`, `.biner-koin-heading`, `.biner-koin-panel`, `.biner-koin-empty`, `.biner-koin-arena-grid`, `.biner-koin-modal*`, etc.
- Responsive media blocks are present for max 760px, max 390px, max 360px, 391–430px and min 761px.
- Shared theme tokens are consumed from the existing application CSS; exact cascade and runtime computed-style coverage has not been collected per each artboard.
- Existing automated tests include `member-koin-ui.test.mjs`, `user-navigation.test.mjs`, `user-pages-regression.test.mjs`, `user-runtime.test.mjs`, `stage1-visual-first.test.mjs`, and `public-landing-regression.test.mjs`.
- Per-artboard test coverage percentage: BELUM DIKETAHUI. Test names do not establish full visual/functional coverage.

## Preserved controls / scope boundary

Current Koin arena offers local asset pick, Koin presets, direction preview and a preview button. The preview does not create rounds, reserve Koin or send a request; the confirm button is disabled. This matches the current no-backend scaffold, not a finished game round feature.

The legacy `trade`, `legacy-trade`, `deposit`, `withdraw`, `exchange`, `transactions` routes and handlers remain in source for older app roles/views. Their production isolation from all Member entry points and direct API access is a separate critical Gate 0 issue. Do not infer that removing links from the Member drawer disables the APIs.


## Test-to-artboard evidence review — 2026-12-11T04:24:20+07:00

- `tests/member-koin-ui.test.mjs` statically verifies all nine Member view functions are wired, Koin screens exclude legacy IDR/trading/sample-balance content, Arena preview is local with round-start disabled, and several profile/notification/help constraints.
- `tests/user-navigation.test.mjs` verifies the exact four primary tabs (`home`, `results`, `arena`, `profile`), secondary pages are not primary tabs, legacy money routes are hidden from the Member drawer, and secondary back-stack behavior exists.
- These tests establish source-level navigation/UI invariants. They do not provide per-artboard screenshot comparison, device/DPR coverage, API-backed loading/error/reconnect verification, or percentage coverage. Those remain BELUM DIKETAHUI.


## Current render/fetch wiring recheck — 2026-12-11T05:39:47.487Z (2026-12-11 12:39:47 Asia/Jakarta)

Current `src/ui.js` maps the nine Koin Member views in `render()` as follows: `home` → `memberKoinHomeView`; `arena` → `memberKoinArenaView`; `contracts` → `memberKoinRoundsView`; `results` → `memberKoinLogView`; `profit` → `memberKoinStatsView`; `sim-wallet` → `memberKoinBagView`; `profile` → `memberKoinProfileView`; `messages` → `memberKoinNotificationsView`; `help` → `memberKoinHelpView`. This is source wiring, not proof of backend functionality.
`memberKoinHomeView()` displays no Koin balance (dash placeholders), static activity metrics and reference-card placeholders. `memberKoinArenaView()` displays a static dashed SVG, static timeframe spans, local presets and local preview; `memberKoinModalHtml()` explicitly states no round is created/reserved and disables confirm. The four picker symbols are labels only and prices are unavailable. Rounds, log, statistics, Koin bag, profile, notifications and help use empty/placeholder state functions; no Koin fetch/cache/revalidation was found.
Member `refresh()` at line 3616 skips the market request when `state.user` exists, clears legacy wallet/transaction/position state, and fetches only `/api/notifications` plus `/api/auth/me`. It does not call `/api/wallet`, `/api/transactions`, or `/api/trading/positions` for a Member session. The nine Koin views still have no Koin-specific API/cache/loading/reconnect hook.
Admin Winrate panels are in `src/ui.js` around lines 4181–4190 and remain prototype-only, with disabled save and local preview. No backend API exists in current main. Existing tests verify the static scaffold, not data-driven acceptance.


## Artboard/state implementation coverage recheck — 2026-12-11T05:46:54.133Z (2026-12-11 12:46:54 Asia/Jakarta)

### Nine main screens
| Artboard | Current main source function | Current behavior |
|---|---|---|
| 01 Beranda Gim | `memberKoinHomeView()` | Static Koin balance/metric placeholders and recent activity; no Koin fetch. |
| 02 Arena Tantangan | `memberKoinArenaView()` | Static SVG chart, local symbol/amount/direction state, local preview; no live quote or round API. |
| 03 Ronde Berjalan | `memberKoinRoundsView()` | Empty state only; no active-round endpoint. |
| 04 Log Ronde | `memberKoinLogView()` | Local All/Reached/Missed filters; empty state; no round-history endpoint. |
| 05 Statistik & Performa | `memberKoinStatsView()` | Local Today/7d/30d filters and dash metrics; no statistics endpoint. |
| 06 Tas Koin | `memberKoinBagView()` | Available/in-use placeholders and empty ledger history; no Koin balance/ledger endpoint; no Top Up control is rendered. |
| 07 Profil & Keamanan | `memberKoinProfileView()` | Reads `state.user`; account/password link; Devices/Sessions and Verification disabled; logout confirmation. |
| 08 Notifikasi | `memberKoinNotificationsView()` | Uses legacy authenticated `notificationListHtml(true)` and local All/Round/System filters; no Koin-specific event source. |
| 09 Pusat Bantuan | `memberKoinHelpView()` | Static non-cash FAQ and local search; no API. |

### Navigation and shared ownership
- `memberNavTarget()` maps only `home`, `results`, `arena`, `profile` to the four primary tabs; `trade` aliases Arena, `account-settings` aliases Profil, and all other secondary routes return empty active target. `memberKoinHeader()` adds a back control for `contracts`, `profit`, `sim-wallet`, `messages`, `help`.
- `globalMenu()` is the shared drawer/menu owner; `memberBackControl()`/`memberBack()` own secondary-page back navigation. The current user SPA uses `state.page`, not separate URL routes for the nine post-login screens.
- CSS is inline/scoped in `src/ui.js` (`BINER Member · Koin internal visual-first` block); tested breakpoints: 360px, 390px, 391–430px and 761px+. Public landing/legal CSS is in separate shared modules.
- `refresh()` for an authenticated Member clears legacy wallet/transaction/position state and fetches only `/api/notifications` and `/api/auth/me`; `marketTask` resolves without a request when `state.user` exists. Koin view functions themselves contain no Koin API calls, and no Koin-specific loading/error/reconnect/cache state exists.

### Fourteen derived states from authoritative mockups
| State | Current source coverage |
|---|---|
| 10 Drawer Navigasi | `globalMenu()` exists; exact final drawer destinations/visual match still needs screenshot comparison. |
| 11 Pilih Grafik | `memberKoinModalHtml('picker')` local picker/search exists; no quote/timestamp/stale state. |
| 12 Pratinjau | `memberKoinModalHtml('preview')` same dialog, direction unset by PRATINJAU. |
| 13 Konfirmasi Mulai Ronde | Same dialog/button slot; confirm is disabled, no backend request. |
| 14 Pemrosesan Ronde | NOT IMPLEMENTED. |
| 15 Ronde Berjalan Aktif | Only empty state in `memberKoinRoundsView()`; active state NOT IMPLEMENTED. |
| 16 Ronde Selesai | NOT IMPLEMENTED as a result state. |
| 17 Detail Log Ronde | NOT IMPLEMENTED. |
| 18 Detail Riwayat Koin | NOT IMPLEMENTED. |
| 19 Detail Notifikasi | NOT IMPLEMENTED. |
| 20 Sub-Halaman Profil | Legacy `account-settings` view is linked; final profile subpage/data-session controls are incomplete. |
| 21 Konfirmasi Keluar | `memberKoinLogoutConfirmHtml()` exists and requires explicit confirmation. |
| 22 Empty States | `memberKoinEmptyState()` exists; current screens cover several empty states but not all 14 artboard variants. |
| 23 Top Up Placeholder | No Top Up control rendered in Koin Bag; this is inert and does not open modal/API/ledger. |

### Three Admin Winrate artboards
Mockups 24 Global, 25 Per User and 26 Audit Log are not implemented as three functional screens. Current `src/ui.js` has a local Winrate prototype and analytics panel; save is disabled, preview changes are local, no Per User user_id override, no audit-log persistence. No matching API exists in `src/index.js`.

`tests/member-koin-ui.test.mjs` contains 10 source-level tests for the nine view functions, primary navigation, non-cash copy, no legacy money labels/API calls inside Koin views, local preview disabled, profile omissions, scoped CSS breakpoints, notification filters and logout confirmation. It does not verify the 14 state interactions, real API data, or Admin Winrate backend. PR #32 CI #48721532940 passed this test file as part of the regression step.


## API caller and Koin wiring verification — main src/ui.js

Source `src/ui.js` SHA `bd414ee9187e4690a13b92da92634bc5d75a82a8`, 4,587 lines on current main. The shared `api()` helper sends same-origin JSON requests with `credentials:'include'`; Member refresh calls only `/api/notifications` and `/api/auth/me`.

Admin UI calls legacy overview/deposit/withdrawal/user/position/trade/account/invite/MOU endpoints; Owner UI calls activity/system/admin endpoints. Form handlers still call `/api/dipay/invoices`, `/api/withdrawals`, `/api/exchange`, `/api/admin/wallet/adjust`, and legacy Admin settlement.

Koin-specific click handlers only change local state, render preview/modal, direction, amount, log filter and statistics period. No Koin API call is present in `src/ui.js`; therefore the Koin screen scaffolding is not connected to a server-side Koin contract. External clients beyond this UI and the documented Google/Dipay integrations remain BELUM DIKETAHUI.

## Source recheck — 2026-12-11T14:25:56+07:00

Current `main` source blobs remain `src/index.js` `3404333204784e93bfa5aaba4bcc00dd12041dae` and `src/ui.js` `69928dc7dc539207d15e042b90d11c15574256d0`. The nine Member screens are client-side state views in `src/ui.js`: `memberKoinHomeView`, `memberKoinArenaView`, `memberKoinRoundsView`, `memberKoinLogView`, `memberKoinStatsView`, `memberKoinBagView`, `memberKoinProfileView`, `memberKoinNotificationsView`, and `memberKoinHelpView`. They are not nine independent HTTP routes.

The Koin screen views and preview handlers are local UI only; the view functions do not call the shared `api()` helper. The Arena preview states explicitly that no server request, round creation or Koin reservation occurs; the confirm button is disabled. The Member page state is `state.page`; the four primary targets are home/results/arena/profile, while contracts/profit/sim-wallet/messages/help are secondary and use back/drawer navigation. No server Koin loading, retry, cache, disconnect or recovery state exists in this main source.


## Run 5 source comparison — main versus unmerged Koin candidate

### Active main
- Main remains the visual-first source mapped in this document. Its nine `memberKoin*View` functions are local preview scaffolding; no Koin API loader, retry, cache or server-backed round state is present on main.
- Public/auth ownership remains unchanged.

### Candidate PR #38 (audit only; not production)
- Branch: `work/gate0-koin-engine-2026-12-11`, head `b9575c768666fb94d149fe067396bb511c6ba9da`.
- Nine Member view functions are mapped in the candidate: Home, Arena, Rounds, Log, Stats, Bag, Profile, Notifications and Help. Four primary destinations remain home/results/arena/profile; secondary pages use context/back/drawer.
- Candidate Arena opens one modal for reference selection or preview; NAIK/TURUN fills direction; explicit confirm sends one `POST /api/koin/rounds` with an idempotency key. The preview itself does not submit.
- Candidate UI gaps against the authoritative README: required exact disclosure copy is absent; primary preview action is labelled `PERIKSA RONDE` rather than `PRATINJAU`; duration is hard-coded to 60 seconds although the active package does not specify a duration catalogue; preset buttons render whole-number labels rather than canonical two-decimal Koin text.
- The candidate's test suite contains obsolete assertions that forbid Winrate text on Arena and expect the confirm button to remain disabled/UI-only. Those assertions conflict with the final README's disclosure and explicit confirm request. One separate assertion exposes the missing exact disclosure copy.
- The candidate is not merged, not deployed and is not evidence that production Member routes are integrated. Full mapping of all 14 derived states and 3 Admin Winrate artboards to live API states remains **BELUM DIKETAHUI**.


## Run 7 current-main Member/Admin UI source map — 2026-12-11T20:29:46+07:00

Current src/ui.js (4,949 lines; blob 69928dc7dc539207d15e042b90d11c15574256d0) defines nine Koin Member view functions and maps them in render():

| Artboard | Current state.page | Source function |
|---|---|---|
| 01 Beranda Gim | home | memberKoinHomeView() |
| 02 Arena Tantangan | arena | memberKoinArenaView() |
| 03 Ronde Berjalan | contracts | memberKoinRoundsView() |
| 04 Log Ronde | results | memberKoinLogView() |
| 05 Statistik & Performa | profit | memberKoinStatsView() |
| 06 Tas Koin | sim-wallet | memberKoinBagView() |
| 07 Profil & Keamanan | profile | memberKoinProfileView() |
| 08 Notifikasi | messages | memberKoinNotificationsView() |
| 09 Pusat Bantuan | help | memberKoinHelpView() |

Source evidence: src/ui.js:4657-4790; view dispatch and active navigation mapping: src/ui.js:4792; secondary back-stack and nav-target helpers immediately before line 4657. The four primary nav targets are home, results, arena and profile; secondary destinations map to no active tab and use the back-stack helper.

- Koin Member views still render placeholder balances, empty states and a local Arena preview. memberKoinModalHtml() renders the confirm button disabled pending Gate 0; no Koin create-round, summary, history, balance or policy API caller exists in current-main src/ui.js.
- Arena symbol/timeframe lists are static UI labels; they are not connected to the current market-data module.
- Three Admin Winrate-related prototype panels exist in current src/ui.js: Winrate Control, Winrate Analytics and Audit Log (src/ui.js:4205-4215); updateWinratePreview() is local preview logic (src/ui.js:4194-4237), not persisted policy state.
- The 14 derived states and exact 26-mockup acceptance mapping remain BELUM DIKETAHUI at runtime; source function count alone does not prove all state transitions.
- Legacy Member/Admin prototype strings containing IDR, Rp and DATA CONTOH remain elsewhere in shared UI source. Current Koin pages are not yet proven to be the only reachable post-login surfaces.


## Run 12 — PR #38 candidate Arena contract audit (not production)

Candidate source: branch work/gate0-koin-engine-2026-12-11, src/ui.js blob 7ede3ee4c094e66590a706eef629718f6e4d3ff4; test file tests/member-koin-ui.test.mjs blob 425d8935483dbc479afb3eeaea0d95c0f59a4ebf.

- Candidate memberKoinArenaView() exposes chart label, Koin amount, duration and effective Winrate; data-koin-preview opens preview without direction, while data-koin-direction fills NAIK/TURUN and opens preview. Preview itself has no API call.
- data-koin-round-confirm sends one POST /api/koin/rounds with an idempotency key and koinRoundBusy guard. This is candidate code only, not deployed main.
- Contract gaps: memberKoinModalHtml('preview') does not render the exact required disclosure sentence; data-koin-stage-open opens a separate stage picker modal in addition to the preview modal; Help FAQ still states that Koin accounts, arena, target rounds and saved results are unavailable. The exact final bottom-sheet/no-second-modal behavior is therefore not proven.
- PR #38 CI #470 fails three assertions in tests/member-koin-ui.test.mjs: the screen-content test incorrectly bans Winrate and Top Up (both required/allowed by the final specification in their proper contexts); the preview test expects the confirm button to stay disabled and legacy wording; the UI-only test expects no API action despite the final confirm flow requiring one request. Tests need to be rewritten against the final product contract, then the actual disclosure/sheet/FAQ gaps corrected on a non-production candidate branch.
- This candidate remains unmerged/un-deployed. Production main has no Koin API loader or backend route. No Member UI or public/auth source was changed in this run.


## Run 19 — PR #38 Member route and disclosure review (2026-12-12T08:36:00+07:00)

- PR #38 candidate UI maps the nine Member screen functions into the user-area view map and uses exactly four primary navigation targets (`home`, `results`, `arena`, `profile`); its drawer contains the nine final destinations. `tests/member-koin-ui.test.mjs` asserts these mappings and checks that the actual `memberKoin*View` blocks do not show `DATA CONTOH`, IDR, legacy cash or wallet actions. The latest candidate CI passed 405/405.
- The older simulator/profit/contract prototype functions containing IDR/`DATA CONTOH` strings remain in the same source file, but the user-area view map overrides those page keys with the Koin-specific functions. Do not describe those dead prototype functions as currently visible without a route-reachability proof; cleanup belongs after the complete route/dependency map is accepted.
- Source-level route risk remains: `memberNavigate` accepts arbitrary page names and `memberBack` still contains legacy fallbacks for `transactions`, `deposit`, `withdraw`, `exchange` and `legacy-trade` (`src/ui.js:4656–4673`). The current Koin drawer does not link to these pages, but route reachability through every retained control/deep-link path is **BELUM DIKETAHUI** and needs a route allowlist/regression test before the old views can be considered unreachable.
- The preview confirmation is currently disabled via `canStart=false` and no round POST is sent, which is consistent with the current Gate 0 fail-closed state. The modal contains generic policy/market copy, not the exact mandatory disclosure from README line 179; the candidate UI test suite does not assert the exact string. Add exact disclosure and route-isolation assertions before UI acceptance.
- The separate `stage` modal is an asset picker; the `preview` modal contains the confirm action. This source shape alone does not prove the final one-sheet interaction visually, so the required same-sheet behavior remains subject to interaction/browser QA.


## Run 44 — current main source and 23-artboard parity — 2026-12-12T15:12:13.357+07:00

The full current-source route/state matrix is recorded in docs/gate0/evidence/frontend-koin-artboard-map-20261212.md.

- Nine main artboards have route/view entries: home, arena, contracts, results, profit, sim-wallet, profile, messages, help.
- Shared bottom navigation is four tabs (home/results/arena/profile); drawer exposes all nine; secondary pages use back/title context.
- Current Koin screens are visual scaffolding. Member `refresh()` calls only notification and session APIs; Koin view functions have no Koin API hooks. `src/index.js` contains no Koin or Winrate endpoint.
- 14 derived states: drawer/logout present; asset picker, preview, profile subpage and empty states partial; round confirmation, processing, active/completed round, log detail, Koin-history detail and notification detail absent; Top Up placeholder absent.
- Admin Winrate prototype is not equivalent to the final three screens: Global is UI-local; Per User is absent; Audit Log is generic/sample; no policy API or persistence.
- Existing member-koin-ui.test.mjs: 10 tests. Candidate PR #40 CI #555: 412/412 overall PASS. No code changes made.


## Run 48 — legacy route reachability and Member bootstrap boundary

- Main Member drawer lists only the nine Koin destinations, but `memberNavigate()` accepts arbitrary page names and the shared base view map retains legacy transactions/deposit/withdraw/exchange/trade pages. Koin view functions do not expose those pages through their normal menu; browser/deep-link reachability is not yet proven.
- Current Member `refresh()` does not fetch wallet, transaction, position or market APIs; it clears legacy wallet/transaction/position state and fetches notifications plus session identity.
- Candidate PR #41 adds a Member route allowlist, safe back-stack/render fallback, and identity+notification-only Koin refresh. The candidate is draft/unmerged; CI #556 was in progress at evidence time.
- See `evidence/member-legacy-route-reachability-20261212.md`. External consumers remain BELUM DIKETAHUI.


### Run 48 validation addendum — 2026-12-12T15:37:05+07:00

- Candidate PR #41 head: `f82516c6fade3c0f99d3bb12514dc0b16cdfc537`.
- GitHub Actions Biner CI run **#566** (`48953126348`) completed **SUCCESS** on this head: `npm run check` passed and `npm test` passed **348/348**, zero failures, zero skipped.
- Earlier candidate CI failures were corrected: shared auth/public renderers were restored after the initial UI block replacement, and the non-cash disclosure assertion was aligned with the explicit wording. Final CI #566 is the passing evidence; cancelled/intermediate runs are not counted.
- PR #41 is open and unmerged. The change is candidate-only. The external-consumer inventory remains BELUM DIKETAHUI, so no merge or production deployment is authorized by this evidence.
- No public/auth renderer, main branch, Worker, D1, balances, ledger, rounds, settlements, users, sessions or secrets changed in production.


## Run 49 — telemetry-confirmed data dependencies

- Earlier seven-day telemetry recorded 31 requests each for `/api/wallet`, `/api/transactions`, and `/api/trading/positions` with Referer host `biner.my.id`. This telemetry predates the current `refresh()` implementation and cannot be attributed to current Member code; it may include an earlier deployment or other portal consumers. Fresh current-window attribution is BELUM DIKETAHUI.
- Two `POST /api/dipay/invoices` calls came from the same Biner origin/referer and returned HTTP 503. This is a legacy UI attempt, not a successful invoice/payment.
- Candidate PR #41 removes these feeds from Koin Member bootstrap and adds the Member route allowlist/API guard. It passed CI #566, 348/348; remains unmerged.


## Run 75 — 26-artboard current-main reconciliation — 2026-12-12T23:22:11+07:00

- Reopened final ZIP mockup register: 9 Member main screens + 14 derived states + 3 Admin screens = 26 artboards (23 Member + 3 Admin).
- Reconciled current main `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0` against the 9 route functions and exact 14-state/3-admin register. Nine route functions exist, but round/log/detail/processing states remain absent or partial. The confirm button is disabled; exact effective-Winrate disclosure is absent; Top Up placeholder is absent.
- Admin has a local Winrate Control prototype and generic fixture Audit Log; dedicated Per User screen/override is absent. Winrate Analytics is not equivalent to the required Per User artboard.
- Koin views have no API calls; current Member refresh loads notifications and session identity only, skips the market request for authenticated users, and clears legacy wallet/transaction/position state. No Koin balance/round/history API exists.
- Evidence: `evidence/frontend-artboard-coverage-current-main-20261212-2322wib.md`. No code or production changes.

## Run 85 — PR #41 candidate Member UI route/state parity — 2026-12-13T00:12:22+07:00

Candidate PR #41 head `27c26cfb28f77284f742131150bbb04f6f368d77` maps the nine Member destinations in `src/ui.js`: `home`→Beranda Gim, `arena`→Arena Tantangan, `contracts`→Ronde Berjalan, `results`→Log Ronde, `profit`→Statistik & Performa, `sim-wallet`→Tas Koin, `profile`/`account-settings`→Profil & Keamanan, `messages`→Notifikasi, `help`→Pusat Bantuan. View functions are `memberKoinHomeView`, `memberKoinArenaView`, `memberKoinRoundsView`, `memberKoinLogView`, `memberKoinStatsView`, `memberKoinBagView`, `memberKoinProfileView`, `memberKoinNotificationsView`, `memberKoinHelpView`.

Shared components: `memberKoinHeader`, `memberKoinNotice`, `memberKoinMetric`, `memberKoinEmptyState`, `memberKoinModalHtml`, `memberKoinLogoutConfirmHtml`, `notificationListHtml`. Navigation ownership: `globalMenu`, `KOIN_MEMBER_ALLOWED_ROUTES`, `memberNavigate`, `memberBack`, `memberNavTarget`; the markup has four tabs (home/results/arena/profile) and secondary routes return no active tab.

Member data hooks: `refresh()` loads auth identity and `/api/notifications` only; it skips `/api/market` and has no Koin balance/round/log/statistics/ledger/policy API. Arena, rounds, log, stats and bag are static placeholders. Profile uses existing auth identity; notifications use the existing notification API; help is static. Loading/error/stale/reconciliation states are not proven; empty-state component exists.

CSS is embedded in `src/ui.js` (`.biner-koin-*`); mobile modal aligns bottom, desktop centers. CSS and static tests cover 360, 390, 391–430 and desktop breakpoints, but no browser screenshots or pixel comparison exist.

**State parity:** states 10, 11, 12, 21 are present; 20 and 22 partial; 13 confirmation state disabled/not submitted; 14 processing, 15 active round, 16 completed round, 17 log detail, 18 coin-history detail and 19 notification detail absent; 23 Top Up placeholder absent. The exact effective Winrate disclosure is absent.

**Admin parity:** Global is a disabled local prototype with out-of-spec symbol/duration/group scopes; Per User screen/override absent; Audit Log is sample-only. Legacy payout-config remains out of spec.

**Coverage:** `member-koin-ui.test.mjs` 10 source-level tests; `gate0-member-noncash-boundary.test.mjs` 4 route/refresh tests; local-D1 boundary integration test 1. PR #41 CI #586 passes 349/349. No browser/visual acceptance test. Public/auth renderers have no direct diff hunk; shared `render()` changes still require regression screenshots.

Evidence: `evidence/member-ui-scope-review-20261213-0012wib.md`. Route map is source-complete; functional UI/state/Admin acceptance remains NO-GO.

## Run 103 — current-main nine-artboard data dependency recheck — 2026-12-13T03:50+07:00

- Reopened `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0` (4,949 lines).
- Exact nine view functions and line ranges: Home 4672–4688; Arena 4689–4707; Rounds 4723–4726; Log 4727–4732; Stats 4733–4744; Bag 4745–4749; Profile 4756–4770; Notifications 4771–4779; Help 4780–4791.
- `api()` is the shared same-origin request helper. Member `refresh()` at line 3616 requests only notifications and session identity; it skips market and clears legacy wallet/transaction/position state. None of the nine Koin views calls a Koin endpoint. No Koin cache/revalidation/loading/error/recovery hook exists.
- Navigation ownership: `globalMenu()` 3498; `memberNavigate()` 4631; `memberBack()` 4642; `memberNavTarget()` 4650; `memberKoinHeader()` 4657; `memberKoinNotice()` 4662; `memberKoinEmptyState()` 4668; `memberKoinModalHtml()` 4708; render dispatch 4792.
- Four primary tabs are home/results/arena/profile; secondary routes have no active tab. Arena PRATINJAU opens preview without direction; NAIK/TURUN set direction and open the same preview component. Confirm remains disabled; no server request.
- 14-state review: Drawer, picker, preview, logout present/partial; processing, active round, terminal result, log detail, Koin detail, notification detail, server recovery absent; profile subpage and empty states partial; Top Up disabled placeholder absent. Three Admin Winrate screens remain non-functional.
- Tests: 10 source-level Koin UI tests + 6 navigation tests. No per-artboard screenshot/pixel-diff or runtime coverage percentage.
- Evidence: `evidence/frontend-data-dependencies-20261213-0350wib.md`.
- Frontend route/source mapping is COMPLETE at source level; functional/runtime acceptance remains PARTIAL / NO-GO.

## Run 104 — confirmed Member legacy route leak and candidate guard — 2026-12-13T03:55+07:00

- Main source confirms `memberNavigate()` accepts arbitrary routes; the Koin Profile screen links to `account-settings`; shared `render()` still maps legacy `depositView`, `withdrawView`, `exchangeView`, `tradeView`, `legacyTradeView` and `accountSettingsView`.
- Legacy `accountSettingsView()` renders IDR/Rp wallet balances and Deposit/Withdraw/Trading actions. The nine-item drawer hides these routes, but does not block the Profile control or arbitrary navigation state.
- Candidate PR #41 removes `account-settings` from Member allowlist, aliases it to Profile, blocks other legacy routes, sanitizes back-stack entries and adds render-time state guard.
- Added synthetic-state dynamic navigation regression covering eight forbidden routes, safe aliases and stale back-stack. Candidate head `64038bfcc98ba503192030fd488dae87c73352d6`; CI #599 IN_PROGRESS at capture.
- Evidence: `evidence/frontend-legacy-route-guard-20261213-0355wib.md`.
- Backend legacy cash APIs remain a separate unresolved API scope risk; no server endpoint was changed.



## Run 121 — Member data integration and ownership

- The candidate Member screens call Koin summary/history/round endpoints only through the authenticated Member API contract; current main remains a static preview with no Koin data integration.
- Backend source filters account, ledger, round list and detail by session-derived user ID. No Koin stats API or Koin A/B integration test for history/detail exists yet.
- Profile and notification A/B coverage is present in PR #41 candidate and CI #602 (353/353); candidate remains unmerged.
- Evidence: `evidence/koin-member-resource-ownership-20261213-0407wib.md`.

## Run 135 — current main Member artboard map

- Member pages are rendered by `src/ui.js:4490` using `memberKoin*View` functions and internal `state.page` routing, not separate URL routes.
- 9 base artboards map to `home`, `arena`, `contracts`, `results`, `profit`, `sim-wallet`, `profile`, `messages`, and `help`. All nine functions exist, but data screens are placeholders; Member `refresh()` loads only `/api/auth/me` and `/api/notifications`, no Koin APIs.
- Bottom navigation is exactly four tabs: home, results, arena, profile. Secondary pages have no active tab; drawer/back stack handles secondary destinations.
- Fourteen derived states are partially implemented: drawer, chart picker, preview, profile settings, logout and empty state exist; confirmation/processing/active/completed/detail states are absent; Top Up placeholder is absent.
- Admin has one disabled Winrate panel with Global/Per User placeholders and a separate general audit tab; three dedicated Admin Winrate screens and all Winrate API controls are absent.
- CSS is inline in `src/ui.js` plus `PUBLIC_SHELL_CSS`; no separate styles.css. Koin color variables match the palette.
- Evidence: `evidence/frontend-artboard-route-map-20261213-0638wib.md`.

## Run 136 post-PR #49 Member UI source refresh

- Current `src/ui.js` blob: `bd414ee9187e4690a13b92da92634bc5d75a82a8`, 4,587 lines. Member Koin view functions remain at lines 4370–4478; `render()` line 4490; `refresh()` line 3616; notification poller line 4541.
- PR #49 removed 225 lines of retired MOU/payment polling/template payload; it did not change the nine Member Koin view functions or public/legal shell source.
- The notification poller still injects legacy `messagesView()` on new notifications. PR #50 fixes it by calling `render()`; CI #668 287/287 pass, deploy skipped.
- Evidence: `evidence/post-pr49-deployment-and-pr50-poller-fix-20261213-0640wib.md`.


## Run 140 — Member/Admin source map refresh

- Nine Member functions map to `home`, `arena`, `contracts`, `results`, `profit`, `sim-wallet`, `profile`, `messages`, and `help`.
- Member refresh calls only session/profile and notifications; no Koin API integration exists.
- Arena remains local preview with disabled confirmation; required effective-winrate disclosure is absent. Koin Bag Top Up placeholder is absent. Log labels do not yet use MENANG/KALAH.
- Admin Winrate remains one disabled panel; three functional Admin Winrate screens and policy APIs are absent.
- PR #50 fixes notification polling on a candidate branch; Actions #668 passes 287/287, deploy skipped, PR open/unmerged.
- Evidence: `evidence/gate0-run140-current-main-domain-d1-ui-qa-20261213-0732wib.md`.

## Run 143 — current-main non-cash route boundary revalidation

- Current main `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`: Member `render()` at line 4490 still allows `account-settings`; `memberNavigate()` at line 4329 has no Koin-only allowlist. Profile links to legacy `account-settings`, whose view contains IDR/Rp wallet and Deposit/Withdraw/Trading controls.
- Existing PR #41 candidate `fix/gate0-member-noncash-boundary`, head `8556284e2aee6dab343f7d1ea2d26c6b32490ec2`, adds the 9-route allowlist, account-settings → Profile alias, safe back-stack and render guard.
- PR #41 exact-head CI #602 passes 353/353, including the local-D1 Member non-cash API guard integration test; deploy skipped.
- Candidate publicLandingView and authView bodies are byte-identical to current main. Candidate branch is stale/mergeable=false and its index source still contains legacy wallet seeding absent from current main. It is not merge-ready.
- **Current production route boundary remains NO-GO.** Port/rebase the minimal guard onto current main and retest before any merge.
- Evidence: `evidence/gate0-member-noncash-boundary-candidate-revalidation-run143-20261213.md`.

## Run 143 — current-main Member route allowlist port

- Non-production branch `fix/gate0-member-noncash-boundary-current-main`, PR #53, head `6bf3c0200b902d0fcd93aace511694538e47069c`.
- `src/ui.js` now contains `KOIN_MEMBER_ALLOWED_ROUTES` at line 4329 with the exact nine permitted Member routes; `memberNavigate` maps legacy `trade` → Arena and `account-settings` → Profile, rejects other routes; `memberBack` sanitizes the stack; `render` falls back to Profile for disallowed Member routes.
- Current Member drawer already has the nine destinations and bottom navigation four tabs. Member refresh remains identity + notifications only.
- Public landing and auth renderer function bodies are byte-identical to current main; auth API block unchanged. `src/index.js` is unchanged from main.
- Exact-head CI #679 was pending at evidence capture. No merge/deployment.
- Evidence: `evidence/gate0-member-route-allowlist-current-main-port-run143-20261213.md`.

### Run 143 — Member route allowlist exact-head CI

- PR #53 current-main candidate head `05a78c5be38ffd3102f4c1628130567c51991abd`; branch is based on current main and PR is mergeable=true, open, not merged.
- Actions #681: `npm run check` PASS; `npm test` 289/289 PASS; local-D1 integration test PASS; no deploy job.
- Public/auth renderers and auth API block remain byte-identical to current main.
- Fresh code review requested; pending. Evidence: `evidence/gate0-member-route-allowlist-current-main-port-run143-20261213.md`.

## Run 143 — current-main 9-screen / Admin route source map

Source: `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8` (4,587 lines).

| Artboard | Current source entry |
|---|---|
| 01 Beranda Gim | `memberKoinHomeView()`, line 4371 |
| 02 Arena Tantangan | `memberKoinArenaView()`, line 4388 |
| 03 Ronde Berjalan | `memberKoinRoundsView()`, line 4422 |
| 04 Log Ronde | `memberKoinLogView()`, line 4426 |
| 05 Statistik & Performa | `memberKoinStatsView()`, line 4432 |
| 06 Tas Koin | `memberKoinBagView()`, line 4444 |
| 07 Profil & Keamanan | `memberKoinProfileView()`, line 4455 |
| 08 Notifikasi | `memberKoinNotificationsView()`, line 4470 |
| 09 Pusat Bantuan | `memberKoinHelpView()`, line 4479 |

Shared helpers: `memberKoinHeader` line 4355; `memberKoinNotice` line 4360; `memberKoinMetric` line 4365; `memberKoinEmptyState` line 4368; `memberKoinModalHtml` line 4406; `memberKoinLogoutConfirmHtml` line 4418. Member drawer `globalMenu()` line 3491 has nine destinations; Member refresh `refresh()` line 3616 fetches identity and notifications only. `render()` line 4490 selects the Member view.

**State coverage:** current source contains six explicit `state.koin*` keys: `koinAmountDraft`, `koinAsset`, `koinDirection`, `koinPreviewOpen`, `koinPreviewDirection`, `koinPreviewConfirmed`. Exact 14 derived-state mapping from the final mockups is **BELUM TERBUKTI** in active source/tests.

**Admin Winrate:** `adminSimView()` line 4176 exposes four generic Admin tabs (dashboard/users/winrate/audit-log), but only one Winrate panel exists. Global/Per User inputs are disabled placeholders; no 3 separate Admin Winrate screens, policy API, persistence, scheduling, or audit controls are active.

**Functional coverage:** nine render functions exist, but several are static/fixture-based. Market charts and preview are visual placeholders; no Koin round/balance/ledger hooks exist. Loading/error/empty states are mostly generic placeholders rather than verified API states. Existing tests cover source structure and navigation; they do not establish working round lifecycle or Admin Winrate.

This source map does not change public/auth pages. The current-main route guard candidate is PR #53 and remains unmerged.

## Candidate correction — Koin Member account settings (PR #53)

- Review finding: the candidate route allowlist remapped `account-settings` to Profile, making the existing name/password settings screen unreachable.
- Fixed on current-main candidate head `822605cb30b1c234dcf906d1e845f4bb05ccdf84`: `account-settings` is now allowlisted and rendered by the existing `accountSettingsView()`; back navigation returns to Profile; the secondary settings page does not highlight any of the four primary tabs.
- The existing `/api/profile` and `/api/profile/password` handlers remain unchanged and use the authenticated session user ID.
- Exact-head CI #684 passed 290/290; deploy skipped. Fresh Codex re-review pending. Candidate remains unmerged/un-deployed and is not yet production route evidence.

## Run 145 — current-main Member settings route candidate

- PR #53 exact-head source adds an explicit Member allowlist including the existing secondary account-settings route.
- Profile actions route to the settings page; the existing name/password forms render; the secondary page has no highlighted primary bottom tab and back returns to Profile.
- Invalid Member routes fall back to Profile; disallowed legacy routes are rejected by Member navigation.
- Current main remains unchanged because PR #53 is open/unmerged. This is candidate source evidence, not production functionality.
- CI #684: npm run check PASS; npm test 290/290 PASS; local-D1 non-cash API integration PASS; deploy skipped.
- Public landing/auth renderers remain byte-identical to current main.
- Evidence: evidence/gate0-run145-pr53-review-d1-schema-20261213.md.

## Run 145 — UI-to-Worker route boundary

- The shared UI API helper sends same-origin requests with credentials included. 31 literal API path references plus dynamic IDs/query variants were reconciled against current Worker route guards.
- Current Member profile/password/notification calls map to session-bound endpoints; the Koin preview controls have no Koin create-round/ledger/statistics API call.
- Legacy finance/trade/Dipay/MOU callsites remain as dormant UI source but their corresponding Worker routes return 410 before handlers. The legacy market rates/symbol query modes also return 410.
- PR #53 adds a Member route allowlist but remains unmerged; current main route protection is therefore not yet updated by that candidate.
- Evidence: evidence/gate0-api-ui-callsite-reconciliation-run145-20261213.md.

## Run 145 — Member non-cash and fixture render-boundary audit

- Current main contains all nine Koin Member view functions. Static scan across their full source region found zero Rp, IDR, DATA CONTOH, fixture, DEMO-, Koin API, round API, coin-ledger API or Winrate API references.
- The views use empty/unavailable states; profile uses session user data; notifications use the account-scoped notification endpoint. Member refresh clears wallet/IDR/transaction/position state and loads only notifications plus auth/me.
- Arena asset/timeframe selections and direction are local state; preview sends no request and confirm is disabled. No Koin create-round/reservation/ledger/outcome integration exists.
- Correction: current main already has an inline render-time Member allowlist. Old financial prototype functions remain in source but are not selected by the normal Member render path. PR #53 hardens memberNavigate/memberBack and changes the account-settings tab highlight; it does not introduce the first render-time allowlist.
- Source-level non-cash boundary PASS for the nine Koin views; browser smoke remains unverified; functional Member acceptance remains NO-GO.
- Evidence: evidence/gate0-koin-member-fixture-boundary-audit-run145-20261213.md.


## Run 147 — Member Market Reference ownership and data path

- `src/ui.js:4370-4378` Member home lists only BTC/USDT, ETH/USDT and XAU/USD as unavailable chart placeholders; EUR/USD is absent.
- `src/ui.js:4387-4405` Arena is a static dashed SVG placeholder; timeframe labels are non-interactive spans and the selected asset remains local state. No API/data hook, cache, provider timestamp, loading, stale, disconnected or error state is wired.
- `src/ui.js:3618` Member refresh skips the public `/api/market` fetch when `state.user` exists; the ticker fetch is only started for unauthenticated/guest state.
- The normal Member render-time allowlist overrides legacy trade/financial views with Koin views. The legacy `loadTradeMarket` request uses `/api/market?symbol=...`, which is 410-guarded in the Worker; it is not the active Member Arena feed.
- Market Reference is not integrated into the Member artboard acceptance. See `MARKET_REFERENCE_AUDIT.md` and Run 147 evidence.


## Run 149 — active Member route-to-view ownership verification

- Current main `src/ui.js` blob: `bd414ee9187e4690a13b92da92634bc5d75a82a8`; active `render()` around line 4490 sets `userArea` only for a signed-in user-role session and overrides the legacy view map with the nine Koin views: `home`, `arena`, `contracts`, `results`, `profit`, `sim-wallet`, `profile`, `messages`, `help`.
- The Member route allowlist resets unrecognized pages to `home`; `account-settings` remains an additional account subpage.
- The active Koin view block (approximately lines 4370–4490) contains no `Rp`, `IDR`, `DATA CONTOH`, legacy wallet, Dipay, `/api/market`, or `api(` reference. Legacy prototype strings still exist elsewhere in the bundled file but are overridden for authenticated Member rendering; this is a source-level reachability finding, not a claim that all legacy code has been removed.
- `refresh()` around line 3617 skips the market request for authenticated users and only loads notifications plus `/api/auth/me`; it clears legacy wallet/transaction/position state. Thus current Member pages are Koin placeholders and not integrated with live market or Koin/round APIs.
- Evidence: `evidence/gate0-run149-active-member-market-wiring-20261213.md`.

## Run 154 — Member navigation and legacy-view reachability proof

- Current main `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`.
- `globalMenu()` lines 3491–3495 defines the nine Member drawer destinations: home, results, arena, contracts, profit, sim-wallet, profile, messages and help.
- `memberNavigate()` lines 4329–4339 maps the legacy `trade` destination to `arena`, keeps a bounded back stack for secondary pages and clears the stack on primary destinations.
- `memberNavTarget()` lines 4348–4353 defines exactly four primary active targets: home, results, arena and profile. `trade` maps to arena; `account-settings` maps to profile; all other secondary destinations return an empty active target.
- `render()` line 4490 sets `userArea` only for an authenticated user-role session and overrides the legacy view map with the Koin views for home, arena, contracts, results, profit, sim-wallet, profile, messages and help. Unknown Member pages are reset to home. The old fixture-based `homeView`, `profitView`, `simWalletView`, `contractsView` and `resultsView` functions still exist in the bundled file but are not selected by the authenticated Member render map. This is a source-level reachability result, not a browser smoke claim or proof that legacy code has been removed.
- Frontend route ownership for the nine Member views and four active navigation targets is now source-evidenced. The full 14 derived-state browser acceptance, all 3 Admin Winrate screen behavior, responsive 360/390/430/desktop checks and automated coverage remain incomplete.
- Evidence: `evidence/run154-live-public-config-d1-telemetry-20261213.md`.


## Run 158 — nine Member artboards and data-hook verification (2026-12-13T16:43:13.936Z (2026-12-13T23:43:13.936+07:00, Asia/Jakarta))

Current deployed src/ui.js blob bd414ee9187e4690a13b92da92634bc5d75a82a8 matches production source map and main.

| Artboard | Client route key / renderer | Current data state |
|---|---|---|
| 01 Beranda Gim | home / memberKoinHomeView | Static placeholders; no balance, round or statistics fetch |
| 02 Arena Tantangan | arena / memberKoinArenaView | Local presets and SVG placeholder; no market or round API |
| 03 Ronde Berjalan | contracts / memberKoinRoundsView | Empty state; no active-round API |
| 04 Log Ronde | results / memberKoinLogView | Empty state and local filter only; no history API |
| 05 Statistik & Performa | profit / memberKoinStatsView | Placeholder metrics; no stats API |
| 06 Tas Koin | sim-wallet / memberKoinBagView | Placeholder balance/history; no Koin ledger API |
| 07 Profil & Keamanan | profile / memberKoinProfileView | Uses session user; profile/password routes exist |
| 08 Notifikasi | messages / memberKoinNotificationsView | Uses /api/notifications; owner-scoped server query |
| 09 Pusat Bantuan | help / memberKoinHelpView | Static FAQ; no support-ticket backend/contact |

- Drawer defines all nine destinations. Bottom navigation has exactly four destinations (home, results, arena, profile); memberNavTarget returns empty for secondary pages, so they do not highlight a bottom tab. memberBack maintains a secondary-page stack and fallback targets.
- refresh() for Member only requests /api/notifications and /api/auth/me; it explicitly resets wallet/transaction/position collections to empty and does not load Koin/round/history/stats. It does not request market data while a Member is signed in.
- Arena preview/NAIK/TURUN all render the same client-side modal; the confirm button is disabled and no data-koin-confirm handler/API exists. Preview does not mutate server state. The preview handler does not explicitly clear a previously selected direction, so the PRATINJAU-without-direction invariant needs a later UI regression test.
- Current UI contains one disabled Winrate tab/panel, not three functional Admin Winrate screens. The 14 derived mockup states are not evidenced as fully implemented. Legacy inactive views still contain old IDR/trading copy; active reachability from all direct page keys needs a separate cleanup/regression pass after Gate 0.

## Run 159 — Arena artboard 02 source ownership confirmation (2026-12-14T00:59:23+07:00)

- Current main `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`, lines 4388–4400: Arena renderer is the `biner-koin-page` section; chart is a static SVG placeholder with `role=img`, no price data, and text stating that reference price has not loaded. Timeframe labels 1m/5m/15m/30m/1H are static `span` elements, not wired controls. Stage selection is a separate button, but no market fetch is shown in this renderer.
- The API source cross-check confirms no Koin market hook: `GET /api/market` is legacy ticker data and the Arena renderer does not invoke it. This closes the question of whether the current Koin chart is a live provider-backed chart: it is not.
- Existing route/file ownership for other eight artboards and their remaining loading/error/empty-state coverage is unchanged; no claim of full 9-screen acceptance is made.


## Run 163 — source-verified Member and Admin view map

Production source: `main` SHA `109877939349191b5951fd765bf57c581642762e`. The nine Member destinations are in-app `state.page` views inside the single `APP_HTML` shell, not nine separate URL paths. `userArea()` maps the page tokens to the view functions in `src/ui.js` lines 4480–4505.

| Artboard | Page token / source view | Current data and state evidence | Gate 0 assessment |
|---|---|---|---|
| 01 Beranda Gim | `home` / `memberKoinHomeView()` (line 4370) | Uses account display context; Koin totals are `—` placeholders; no Koin API. | View exists; live balance/summary not wired. |
| 02 Arena Tantangan | `arena` / `memberKoinArenaView()` (line 4387) | Four symbols and timeframe controls; graph-selection sheet via `memberKoinModalHtml('stage')`; preview via `memberKoinModalHtml('preview')`; no market/round API. | Presentational preview only; confirm disabled. |
| 03 Ronde Berjalan | `contracts` / `memberKoinRoundsView()` (line 4422) | Static empty state; no active-round fetch. | Not functionally implemented. |
| 04 Log Ronde | `results` / `memberKoinLogView()` (line 4425) | Static empty state and local filters; no round-history fetch. | Not functionally implemented. |
| 05 Statistik & Performa | `profit` / `memberKoinStatsView()` (line 4431) | Placeholder metrics and empty chart; no statistics API. | Not functionally implemented. |
| 06 Tas Koin | `sim-wallet` / `memberKoinBagView()` (line 4443) | Koin available/used/history placeholders; no balance or ledger API; no Top Up action or `Segera Hadir` placeholder. | View exists; balance/history and required disabled placeholder absent. |
| 07 Profil & Keamanan | `profile` / `memberKoinProfileView()` (line 4454) | Uses `state.user`; account settings subpage exists; existing profile/password endpoints are used outside the Koin view. | Basic profile exists; session/MFA/security controls not evidenced. |
| 08 Notifikasi | `messages` / `memberKoinNotificationsView()` (line 4469) | Uses `notificationListHtml(true)` and `pollUserNotifications()` with `/api/notifications`. | Existing notification list is wired; detail-state mapping remains unverified. |
| 09 Pusat Bantuan | `help` / `memberKoinHelpView()` (line 4478) | Static FAQ/search content; no support-channel API. | Static help only. |

### Shared navigation, CSS, and tests

- Four bottom tabs are present in `src/ui.js` lines 3356–3365: `home`, `results`, `arena`, `profile`. `memberNavTarget()` (line 4348) only marks those primary destinations; secondary destinations return no active tab. This matches the final four-tab behavior.
- Drawer ownership: `globalMenu()` (line 3491); navigation/back ownership: `memberNavigate()` (line 4329), `memberBack()`, and `memberNavTarget()`.
- Shared Member components: `memberKoinHeader`, `memberKoinNotice`, `memberKoinMetric`, `memberKoinModalHtml`, `memberKoinLogoutConfirmHtml`, `notificationListHtml`.
- CSS is embedded in `APP_HTML` in `src/ui.js` (classes `.biner-koin-*`, `.nx-admin-*`); no separate Member stylesheet was found.
- Data hooks: account/session data, notifications, and profile/password only. No Member Koin/round/ledger/statistics API calls are present in the nine view functions.
- Loading/error/empty states: real notification fetch/error state exists; most Koin pages render static placeholders/empty states without request lifecycle.
- Search for `memberKoinHomeView` under `tests/` returned no dedicated UI test. Existing suite has source/runtime tests but no screen-level interaction coverage for all nine views.

### Fourteen derived states from the authoritative mockup README

| State | Current source status |
|---|---|
| 10 Drawer Navigasi | Present: `globalMenu()`. |
| 11 Pilih Grafik | Present: `memberKoinModalHtml('stage')`; local selection only. |
| 12 Pratinjau/Konfirmasi | Present: `memberKoinModalHtml('preview')`; target/effective policy is not connected. |
| 13 Konfirmasi pada sheet yang sama | Same preview sheet; `Konfirmasi & Mulai Ronde` is disabled. |
| 14 Pemrosesan | Not found; no round request lifecycle. |
| 15 Ronde Berjalan Aktif | Not found; Ronde view is empty. |
| 16 Ronde Selesai | Not found; no server terminal result. |
| 17 Detail Log | Not found; no round detail route/API. |
| 18 Detail Riwayat Koin | Not found; no ledger detail route/API. |
| 19 Detail Notifikasi | Not evidenced; list/read behavior only. |
| 20 Sub-Halaman Profil | Partially present: account-settings subpage and password endpoint. |
| 21 Konfirmasi Keluar | Present: `memberKoinLogoutConfirmHtml()`. |
| 22 Empty States | Present as static empty/placeholder states. |
| 23 Top Up Placeholder | Not found; Tas Koin has no disabled `Segera Hadir` action. |

### Three Admin Winrate artboards

The active `adminView()` (around line 4160) has one `winrate` tab with disabled Global and Per User inputs and an explicit `BELUM AKTIF` notice. There are no separate Global/Per User screens, no target-user selector, no policy save action, and no Winrate API. The `audit-log` tab reads generic `/api/admin/audit`, not policy-specific Winrate events. Thus the three Admin mockups are not functionally implemented.

---

## Run 168 — production-main Koin UI source map (2026-12-14T08:41:47.941+07:00)

Source: production `main` SHA `109877939349191b5951fd765bf57c581642762e`; `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`.

| Screen | Source function / lines | Current implementation evidence |
|---|---|---|
| 01 Beranda Gim | `memberKoinHomeView`, 4370–4386 | Koin placeholders/dashes; no account Koin fetch; popular visual cards BTC/USDT, ETH/USDT, XAU/USD. |
| 02 Arena Tantangan | `memberKoinArenaView`, 4387–4405; `memberKoinModalHtml`, 4406–4417 | Local chart placeholder; timeframe labels; local Koin presets; PRATINJAU/NAIK/TURUN; confirm disabled; no round request. Separate stage-picker and preview modal paths exist. |
| 03 Ronde Berjalan | `memberKoinRoundsView`, 4421–4424 | Static empty state; no active-round fetch. |
| 04 Log Ronde | `memberKoinLogView`, 4425–4430 | Local filter state and static empty state; no history API. |
| 05 Statistik & Performa | `memberKoinStatsView`, 4431–4442 | Local period filter, static metrics/dashes; no statistics API. |
| 06 Tas Koin | `memberKoinBagView`, 4443–4447 | Static Koin placeholders and empty history; no balance/ledger fetch; no active Top Up control. |
| 07 Profil & Pengaturan | `memberKoinProfileView`, 4454–4468; `accountSettingsView` | Uses session user data; profile/password actions use existing account endpoints; device/session and verification controls are disabled placeholders. |
| 08 Notifikasi | `memberKoinNotificationsView`, 4469–4477 | Reuses generic `notificationListHtml` and `/api/notifications`; not Koin-round event data. |
| 09 Pusat Bantuan | `memberKoinHelpView`, 4478–4488 | Static FAQ; explicitly says Koin account, arena targets and result storage are not available in this build. |

**Navigation:** `memberNavTarget` at lines 4348–4354 maps only `home/results/arena/profile` to active tabs; `account-settings` maps to profile; other secondary pages return empty active target. Four `data-nav` attributes are present exactly once each: `home`, `results`, `arena`, `profile`. The user drawer at lines 3494–3495 lists the nine Member destinations.

**Data/state:** only local Koin UI state keys found are `koinSelectedAsset`, `koinSelectedAmount`, `koinPreviewDirection`, `koinLogFilter`, `koinStatsPeriod`, and `koinNotificationFilter`. No Koin-specific fetch/cache hooks, loading states, or server-backed error states were found. Empty states are hard-coded placeholders. The 14 required derived states are not evidenced in this production source.

**Display compliance:** the `memberKoin*` views inspected do not render Rp, IDR, exchange rates, or DATA CONTOH. Legacy wallet/contract prototype code elsewhere in `src/ui.js` still contains Rp/IDR/DATA CONTOH, but the Member-role `userArea` whitelist and view overrides do not expose those legacy pages to a normal Member session. Admin/Owner legacy UI exposure remains a separate scope risk.

---

## Run 168 — 14 derived states and 3 Admin Winrate artboards (2026-12-14T08:47:00.845+07:00)

Production source: `src/ui.js` at main SHA `109877939349191b5951fd765bf57c581642762e`, blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`.

| Artboard | Source evidence | Status |
|---|---|---|
| 10 Drawer Navigasi | `globalMenu()`, lines 3491–3500; nine Member links | Present |
| 11 Pilih Grafik | `memberKoinModalHtml('stage')`, lines 4406–4417; local symbol selector | Present as visual selector; no market data |
| 12 Pratinjau/Konfirmasi Ronde | `memberKoinModalHtml('preview')`, lines 4406–4416 | Present as local preview; no request/reservation |
| 13 Konfirmasi Mulai Ronde | Same preview sheet; disabled `Konfirmasi & Mulai Ronde` button at line 4415 | Disabled; no second confirmation modal and no server submit |
| 14 Pemrosesan Ronde | No processing state/API found | Absent |
| 15 Ronde Berjalan Aktif | `memberKoinRoundsView()`, lines 4421–4424 | Static empty state only |
| 16 Ronde Selesai | No terminal result state found | Absent |
| 17 Detail Log Ronde | No Koin round detail view/API found | Absent |
| 18 Detail Riwayat Koin | `memberKoinBagView()` has empty history; no event detail view/API | Absent |
| 19 Detail Notifikasi | `notificationListHtml(true)`, lines 3471–3483, only renders list/read actions; no detail state | Absent |
| 20 Sub-Halaman Profil | `accountSettingsView()` and profile routes | Present for generic account settings; Koin security state not fully integrated |
| 21 Konfirmasi Keluar | `memberKoinLogoutConfirmHtml()`, lines 4418–4419 | Present |
| 22 Empty States | `memberKoinEmptyState()` used by home/round/log/stats/bag | Present as static placeholders |
| 23 Top Up Placeholder | No disabled `Segera Hadir` control in Member Koin bag; no Top Up API | Absent; no active Top Up flow |

### Three Admin Winrate artboards

| Artboard | Production source | Status |
|---|---|---|
| 24 Admin Winrate Global | `adminView()` winrate panel, line 4185 | One disabled placeholder; no save/pause/effective schedule/policy version |
| 25 Admin Winrate Per User | Same panel; disabled fields only | No user search, single-user override, precedence or isolation |
| 26 Admin Winrate Audit Log | Generic Admin audit tab exists, but no policy-specific audit rows/versions | Not implemented as Winrate Audit Log |

**Conclusion:** source contains some visual scaffolding, not all 26 functional artboards. The 14-state coverage is partial; 3 Admin Winrate flows are not implemented. This is a Gate 0 finding, not permission to start Phase 1/functional work.



---

## Run 180 — current-main nine-artboard route and data-flow revalidation (2026-12-14T17:49:10+07:00, Asia/Jakarta)

**Source:** main `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`; `src/ui.js` blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`.

| Artboard | SPA page key | Source function / line | Data and current state |
|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()`, 4370 | Uses session display name; Koin totals, activity and popular assets are placeholders; no Koin fetch. |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()`, 4387; `memberKoinModalHtml()`, 4406 | Local asset/amount/direction state; static SVG and timeframe labels; picker and preview are UI-only; confirm disabled. |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()`, 4421 | Static empty state; no active-round request. |
| 04 Log Ronde | `results` | `memberKoinLogView()`, 4425 | Local All/Reached/Missed filter; static empty state; no history API. |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()`, 4431 | Local period filter; dash metrics and empty graph; no statistics API. |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()`, 4443 | Koin balance/active-round/history placeholders; no ledger/balance API; no active Top Up control or `Segera Hadir` placeholder. |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView()`, 4454 | Session-backed identity; account/password subpage; device/session and verification controls disabled. |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()`, 4469 | Generic authenticated `notificationListHtml(true)`; All/Ronde/Sistem filters; not Koin-specific events. |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()`, 4478 | Static FAQ/search; no API. |

The nine post-login screens are SPA state pages, not nine independent URL routes. `render()` at line 4490 maps the nine page keys to the view functions. `memberNavigate()` (4329), `memberBack()` (4340), and `memberNavTarget()` (4348) own navigation/back-stack state.

### Shared components, drawer and bottom navigation

- Shared components: `memberKoinHeader` (4355), `memberKoinNotice` (4360), `memberKoinMetric` (4365), `memberKoinEmptyState` (4368), `memberKoinModalHtml` (4406), and `memberKoinLogoutConfirmHtml` (4418).
- `globalMenu()` at line 3491 owns the nine Member drawer destinations.
- Bottom navigation has exactly four primary keys: `home`, `results`, `arena`, `profile`. Secondary pages return no active tab. `tests/user-navigation.test.mjs` verifies four entries, secondary-page exclusion, drawer order and back stack.
- Koin CSS is embedded in `APP_HTML` in `src/ui.js`, scoped to `.biner-koin-*`. `tests/member-koin-ui.test.mjs` verifies 360px, 390px, 391–430px and desktop (761px+) media rules and rejects public landing selectors in the Koin block.

### Data hooks and loading/error/empty states

- `refresh()` at line 3616 skips market fetching when `state.user` exists. For a Member it clears legacy wallet/transaction/position state and requests only `/api/notifications` and `/api/auth/me`.
- No Koin balance, ledger, round, result, statistics, effective-winrate or policy API call exists in the nine view functions or active Worker route map.
- Notifications have a generic loading/error/empty path. The other Koin screens render static placeholder/empty states; Koin loading, retry, reconnect, stale and server-error states are **NOT IMPLEMENTED / BELUM DIKETAHUI**.
- The exact required pre-confirm disclosure (effective rate plus GLOBAL/PER_USER source and Market Reference disclaimer) is not present. Current preview copy describes Admin-configured winrate but does not display a server-sourced effective value/source.
- Tas Koin has no active Top Up, but the disabled `Segera Hadir` placeholder is also absent.

### Derived states and Admin Winrate

The previously recorded 14 derived-state matrix remains current: drawer, picker, local preview and logout confirmation exist; confirm is disabled; processing, active/terminal round, round detail, Koin ledger detail and notification detail are absent; profile subpage is partial; empty states are static; Top Up placeholder is absent. The three Admin Winrate mockups remain one disabled prototype panel in `adminView()` around line 4162, with no Global/Per User policy APIs, user selector, save/pause/effective-time/version or policy-specific audit.

### Existing test evidence

| Test file | Tests | Scope |
|---|---:|---|
| `tests/member-koin-ui.test.mjs` | 10 | Nine-view wiring, non-cash display, local preview disabled, profile, responsive CSS, notifications/help and logout. |
| `tests/user-navigation.test.mjs` | 6 | Four primary tabs, secondary pages, nine drawer destinations, inbox and back-stack. |
| `tests/user-pages-regression.test.mjs` | 15 | Member refresh/session isolation, retired finance UI/API paths, profile, notifications and legacy regression. |

Total: 31 source/regression tests across these files. Per-artboard functional/screenshot coverage percentage remains **BELUM DIKETAHUI**. Tests are not proof that the Koin screens are backend-functional.

**Decision:** the nine screens and navigation scaffold are source-wired, but Koin data lifecycle, exact disclosure, 14 derived states, three Admin Winrate screens and per-artboard visual acceptance remain incomplete. Gate 0 remains NO-GO.



## Run 184 — active Member render-path and source-line reconciliation (2026-12-14T20:35:37.302+07:00)

Current-main source blob: `src/ui.js` `bd414ee9187e4690a13b92da92634bc5d75a82a8` (4,587 lines). Direct re-read reconciles the active line map:

| Artboard | Internal page key | Active view function | Source line |
|---|---|---|---:|
| 01 Beranda Gim | `home` | `memberKoinHomeView()` | 4370 |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()` | 4387 |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()` | 4421 |
| 04 Log Ronde | `results` | `memberKoinLogView()` | 4425 |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()` | 4431 |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()` | 4443 |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView()` | 4454 |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()` | 4469 |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()` | 4478 |

- `render()` is at line 4490. Its `userArea` predicate requires an authenticated `role==='user'` session on the Member portal and resets page keys outside the nine-page allowlist (account-settings is the separate profile subpage). The same render function overrides the legacy view map with the nine Koin functions for that Member area.
- Navigation ownership remains `memberNavigate()` line 4329, `memberBack()` 4340, `memberNavTarget()` 4348; shared header/notice/metric/empty-state helpers 4355–4368; drawer `globalMenu()` line 3491.
- The active Koin view block contains no `Rp`, `IDR`, `DATA CONTOH`, legacy trading labels, or direct API call. Existing `tests/member-koin-ui.test.mjs` has 10 source regressions, including the nine-view route map and no legacy IDR/sample-balance content.
- Dormant legacy `homeView()` / `tradeView()` source elsewhere in the same bundle still contains IDR, Rp and DATA CONTOH simulator copy. It is not the active Member render path because of the `userArea` view override and page allowlist; runtime/browser proof of non-reachability remains BELUM DIKETAHUI. Keep this as a cleanup/regression risk rather than treating source-string presence as proof of visible Member content.
- The active Koin home balance remains a placeholder (`— Koin`); Arena uses a static SVG placeholder and static timeframe labels; preview confirmation remains disabled. The exact effective-winrate disclosure and Koin API hooks are absent. No Koin data loading/retry/reconnect/error state is implemented.
- No UI or public/auth source was changed. This is a source ownership correction only; Gate 0 remains NO-GO.


## Run 188 — current main Member shell evidence (2026-12-15T00:36:46.563+07:00)

Current `src/ui.js` main blob `3519a11e06a8aecbbeaca24afdc236d915145e41` (4,804 lines) contains these Member view functions:

| Artboard | Function | Current line |
|---|---|---:|
| 01 Beranda Gim | `memberKoinHomeView()` | 4590 |
| 02 Arena Tantangan | `memberKoinArenaView()` | 4604 |
| 03 Ronde Berjalan | `memberKoinRoundsView()` | 4638 |
| 04 Log Ronde | `memberKoinLogView()` | 4642 |
| 05 Statistik & Performa | `memberKoinStatsView()` | 4648 |
| 06 Tas Koin | `memberKoinBagView()` | 4660 |
| 07 Profil & Keamanan | `memberKoinProfileView()` | 4671 |
| 08 Notifikasi | `memberKoinNotificationsView()` | 4686 |
| 09 Pusat Bantuan | `memberKoinHelpView()` | 4695 |

- `memberKoinModalHtml()` is at line 4623; the main render dispatcher is at line 4707. The current Member `refresh()` at line 3836 loads only `/api/notifications` and `/api/auth/me`; no Koin balance, round, result, statistics, or Winrate API hook was found. Arena preview remains client-side and its confirmation control is disabled; no server round request is sent.
- Current main bottom navigation is `home, arena, results, profile` with labels `Home, Arena, Log, Profil`. The authoritative ZIP Home mockup `09_MOCKUP_REFERENSI/01_Layar_Utama/01_Beranda_Gim.png` shows `Beranda, Log, Arena, Profil`. Existing tests were changed to assert the current Home/Arena/Log order, so those tests do not enforce the ZIP order. This is an explicit acceptance gap.
- The v75 visual commit is scoped by new CSS selectors under `body.user-portal-active`; public and auth function bodies were compared byte-for-byte with v74 and were identical. Full data hooks, loading/error/empty states, control preservation, and per-artboard route integration remain incomplete.


## Run 189 follow-up — Worker v79 Member UI source (2026-12-15T01:15:21.365+07:00)

- Current main commit `38c5998dcdb11eb49f3b150d4f19836ef637239c` changed `src/ui.js` only plus tests; deployed by main workflow #1028 as Worker v79. `src/index.js` and `src/market-data.js` remain unchanged. Public/auth renderer functions were not edited; new CSS is scoped to Member classes/body state.
- New derived page state `all-symbols` maps to `memberKoinAllSymbolsView()`; it is not a tenth primary artboard. The page still hardcodes XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, XAGUSD.vxc and displays placeholder Bid/Ask/change values.
- New `memberKoinOutcomeModalHtml()` is shown only when client state `state.koinLastResult.outcome` equals WIN/LOSS and includes a display object. No server API populates `state.koinLastResult`; the overlay is therefore not an authoritative result integration. Display labels are MENANG/KALAH, but the internal client gate is WIN/LOSS.
- Arena still states chart, balance, multiplier and result are unavailable; confirmation remains disabled. Preview and confirm still use separate modal templates. Log still exposes Top Up tab and Top Up detail preview. The exact required disclosure string and single-bottom-sheet interaction are not implemented.
- Main v79 UI rollout is presentation-only: no Koin API, DB migration, ledger, round engine, settlement, or Admin Winrate policy was added. Exact 14 derived states and 3 Admin Winrate screens remain unverified against all 26 mockups.
- Bottom nav order remains Home → Arena → Log → Profil; secondary pages remain outside primary tab highlight.


## Run 190 — production-main v79 Member source reconciliation (2026-12-15T01:28:51+07:00)

- Current main `src/ui.js` blob `44be5c618e1bd45d0c40200d2b570fd1f4a5e20a` (5,155 lines). Nine Member view renderers remain present. The v79 addition is static `memberKoinAllSymbolsView()` at lines 4856–4865; it adds no data hook.
- Member `refresh()` at lines 4044–4072 clears legacy wallet/position state and requests only `/api/notifications` and `/api/auth/me`. It does not fetch Koin balance, reservations, active rounds, history, statistics, ledger or Admin Winrate policy.
- Arena lines 4816–4854 still uses `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`; this does not match the required BTC/USDT, ETH/USDT, XAU/USD and EUR/USD visual set. The only Arena duration buttons are 15s/30s/45s/60s/5m; required market timeframe controls 1m/5m/15m/30m/1H are absent.
- Preview and confirmation are separate modal templates: `memberKoinModalHtml()` lines 4867–4880 and `memberKoinConfirmHtml()` lines 4881–4888. The direction click handler at line 5064 removes the first overlay and inserts a second overlay. This conflicts with the single preview/confirm bottom-sheet flow.
- Top Up is still exposed as a selectable Log tab at line 4929; the empty state contains “Pratinjau Detail Top Up” at line 4934 and routes to `koin-topup-detail`; the detail view is present at lines 4947–4951. This is not the required inert disabled “Segera Hadir” placeholder.
- The result overlay at lines 4889–4912 reads `state.koinLastResult`; state initializes that property to null at line 3792. A full source search found no server fetch or assignment that populates it. The overlay is therefore not evidence of an authoritative server result contract.
- Navigation ownership remains `memberNavigate()` lines 4757–4767, `memberBack()` 4768–4775, `memberNavTarget()` 4776–4785, and render dispatch 5043. The secondary `all-symbols` page maps back to Arena and does not add a fifth bottom-navigation tab.
- One disabled Admin Winrate prototype panel remains; no three functional Admin screens or policy-backed controls were added by v79.
- **Decision:** visual shell exists, but Koin hooks, required symbol/timeframe mapping, single-sheet behavior, inert Top Up, authoritative result state, 14 derived states and Admin Winrate remain incomplete. Gate 0 NO-GO.


## Run 192 — active Member Koin route/data-hook audit (current main 38c5998)

Source evidence: `src/ui.js` blob `44be5c618e1bd45d0c40200d2b570fd1f4a5e20a`; test evidence: `tests/member-koin-ui.test.mjs` blob `0194e9b862c32e8af0ddf1705c0cc20e15d99b6f`.

### Nine primary screen mapping

| Final artboard | Current `state.page` | Current renderer | Data state / hooks |
|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()` | Static Koin summary and placeholders; no Koin API hook |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()` | Local symbol/duration/amount/direction state only; no market/Koin API hook |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()` | Static empty state; no active-round API |
| 04 Log Ronde | `results` | `memberKoinLogView()` | Static game/Top Up tabs and empty state; no Koin history API |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()` | Static statistics placeholders; no stats API |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()` | Static Koin-bag placeholders; no balance/ledger API |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView()` | Uses authenticated `state.user`; profile/password forms use existing profile endpoints |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()` | Existing `/api/notifications` list/read API; 30-second poll |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()` | Static FAQ/search; no support API |

The active Member renderer is selected in `render()` for `userArea`. `refresh()` explicitly clears `wallet`, `transactions`, and `positions`, then loads only `/api/notifications` and `/api/auth/me`; it does not load Koin balance, rounds, history, stats, ledger, or Member market data. The current Koin screen unit tests assert no `api()` calls inside the primary Koin view blocks. Therefore these nine renderers exist as visual scaffolding, not functional backend-integrated screens.

### Navigation / secondary states

- Current bottom nav markup at `src/ui.js:3780-3783`: `Home`, `Arena`, `Log`, `Profil` in that order. The current test at `tests/member-koin-ui.test.mjs:259` asserts `['home','arena','results','profile']`. Final ZIP order/labels are Beranda, Log, Arena, Profil; test and markup need alignment after Gate 0.
- `memberNavTarget()` at `src/ui.js:4776` leaves `contracts/profit/sim-wallet/messages/help` unselected, as required for most secondary screens, but maps `koin-round-detail` and `koin-topup-detail` to `results`, and account/password/verification/settings pages to `profile`. Detail-page tab highlighting conflicts with the final rule.
- `globalMenu()` at `src/ui.js:3919` contains Home/Arena/Log/Profil, Data Akun, Ubah Kata Sandi, Verifikasi Akun, Notifikasi, Pengaturan, Pusat Bantuan. It does not directly expose Ronde Berjalan, Statistik, Tas Koin, or All Symbols. Those pages are reached through Home/Log/Arena controls instead of a complete secondary-destination drawer.
- Existing secondary route states: `account-settings`, `koin-round-detail`, `koin-topup-detail`, `koin-password`, `koin-verification`, `koin-settings`, `all-symbols`. Existing overlays include preview/stage modal, separate direction-confirm modal, result modal, and logout-confirm modal. Exact 14-derived-state parity with the 26 final mockups is BELUM DIKETAHUI.

### Flow and product-contract mismatches

- Arena currently opens `memberKoinModalHtml('preview')`; choosing UP/DOWN removes that modal and inserts `memberKoinConfirmHtml()` as a second dialog (`src/ui.js:4867-4912), event handler around line 5064). Final ZIP requires one persistent bottom sheet and no second modal.
- Current labels are UP/DOWN and the second dialog is `Konfirmasi UP/DOWN`; final labels are NAIK/TURUN and the exact disclosure with effective `[nilai]% ([GLOBAL/PER USER])` is absent. Only generic copy about Admin winrate and market not determining settlement is present.
- Current Top Up log tab is interactive and opens `koin-topup-detail` (`src/ui.js:4921-4952)); this is more than the required disabled `Segera Hadir` placeholder. No payment API call is present in this Koin flow, but the clickable tab/detail state violates the locked UI contract.
- Terminal modal accepts only WIN/LOSS and displays the localized result; no server result endpoint or settlement request is connected.

### Loading/error/empty states, CSS, and tests

- Koin data-dependent pages currently render hardcoded empty/placeholder states (dash values, empty lists, “belum tersedia”); no backend loading/retry/error state exists for Koin rounds/balance/stats.
- Existing notification error state is populated from `/api/notifications`; profile/auth errors use the shared API error/toast path.
- Shared CSS selectors include `.biner-koin-page`, `.biner-koin-balance-card`, `.biner-koin-arena-grid`, `.biner-koin-empty`, `.biner-koin-modal`, `.biner-koin-asset-search`, `.biner-koin-filter-row`, and `.biner-koin-help-search`; current test verifies selector presence and one modal-footer definition.
- `tests/member-koin-ui.test.mjs` covers no legacy IDR/demo labels in active Koin screen blocks, current symbol list, modal accessibility, Top Up detail placeholder, navigation order, and result modal. Several assertions encode current choices that conflict with final ZIP (symbol list, second dialog, Top Up detail, bottom-nav order); CI green is not final product acceptance.

No UI source was changed in Gate 0. All discrepancies remain documented for Phase 1/2 after GO.


## Run 192 — explicit 14-state and 3 Admin artboard parity check

Final source register: `09_MOCKUP_REFERENSI/00_REGISTER_REVISI_ARTBOARD.md` in the authoritative ZIP. Current `src/ui.js` function inventory at main `38c5998` was compared with the 14 required states:

| Artboard | Required state | Current source evidence | Parity |
|---:|---|---|---|
| 10 | Drawer Navigasi | `globalMenu()` | PARTIAL; secondary Ronde/Statistik/Tas Koin not directly listed |
| 11 | Pilih Grafik | `memberKoinAllSymbolsView()` | PARTIAL; symbol list differs from final four references |
| 12 | Pratinjau/Konfirmasi Ronde | `memberKoinModalHtml('preview')` | PARTIAL; no effective percentage/source disclosure |
| 13 | Konfirmasi Mulai Ronde | `memberKoinConfirmHtml(direction)` | MISMATCH; separate second modal, not the same sheet |
| 14 | Pemrosesan Ronde | No dedicated renderer/route/state found | MISSING |
| 15 | Ronde Berjalan Aktif | `memberKoinRoundsView()` | PARTIAL; static empty state, no active-round API |
| 16 | Ronde Selesai | `memberKoinOutcomeModalHtml()` | PARTIAL; local WIN/LOSS renderer only, no server outcome |
| 17 | Detail Log Ronde | `memberKoinRoundDetailView()` | PARTIAL; static placeholder, no round-detail API |
| 18 | Detail Riwayat Koin | No dedicated renderer/state found | MISSING |
| 19 | Detail Notifikasi | No dedicated detail renderer/state found | MISSING; only notification list/read API |
| 20 | Sub-Halaman Profil | `memberKoinAccountView()`, password/verification/settings views | PARTIAL; profile/security endpoints exist, Koin policy context absent |
| 21 | Konfirmasi Keluar | `memberKoinLogoutConfirmHtml()` | PRESENT as local confirmation |
| 22 | Empty States | `memberKoinEmptyState()` | PARTIAL; generic visual empty state, no API-specific loading/error/retry states |
| 23 | Top Up Placeholder | `memberKoinTopUpDetailView()` and interactive Log tab | MISMATCH; dedicated route/detail instead of inert disabled placeholder |

11/14 state areas have some renderer, and several are visual-only or violate the single-sheet/Top Up contract. No 14/14 acceptance is claimed.

### Admin Winrate artboard parity

| Artboard | Required | Current source | Parity |
|---:|---|---|---|
| 24 | Admin Winrate Global | One disabled static `winrate` panel in `adminView()` | PARTIAL / not functional |
| 25 | Admin Winrate Per User | No dedicated screen/route/API | MISSING |
| 26 | Admin Winrate Audit Log | No dedicated screen/route/API | MISSING |

Current Admin panel has disabled controls and no persistence or policy audit. No three-screen Admin acceptance is proven.


## Run 194 — fresh frontend state/CSS/data-hook map (2026-12-15T04:28:22+07:00)

Source baseline: main `38c5998dcdb11eb49f3b150d4f19836ef637239c`; `src/ui.js` blob `44be5c618e1bd45d0c40200d2b570fd1f4a5e20a`; 5,155 lines. Full 9-artboard and 14-state mapping, exact SPA state keys, renderer lines, drawer/nav ownership, data hooks, loading/error/empty behavior, CSS groups/breakpoints, and current test coverage are recorded in [Run 194 evidence](evidence/frontend-state-css-data-hook-map-20261215-run194.md).

Key confirmed findings:
- Nine SPA renderers exist; none of the Koin balance/round/history/statistics/ledger screens calls a Koin backend API.
- Member `refresh()` only fetches notifications and `/api/auth/me`; public market fetch is skipped for authenticated users.
- Bottom navigation is Home → Arena → Log → Profil, not the required Beranda → Log → Arena → Profil.
- Drawer omits direct Ronde Berjalan, Statistik, and Tas Koin destinations.
- Preview and confirmation are separate dialogs; Top Up remains a clickable tab/detail route.
- 11/14 derived states have related renderers; processing, coin-history detail, and notification detail are missing.
- `member-koin-ui.test.mjs` has 25 source-level tests; several assert the current mismatches. No coverage/E2E script exists.

Result: frontend source mapping is evidence-complete for this main snapshot; product parity and functional integration remain NO-GO. No UI/source files were changed.

## Run 200 — Member Koin integration and conformance re-check

Current src/ui.js blob 44be5c618e1bd45d0c40200d2b570fd1f4a5e20a contains no /api/koin or /api/admin/koin calls. The Koin Member views still render placeholder balances/quotes rather than reading the production API.

Confirmed source mismatches:
- Arena uses six .vxc symbols instead of the four visual-only pairs in the active specification.
- Preview and confirmation are separate modal renderers (memberKoinModalHtml and memberKoinConfirmHtml), not one combined bottom sheet.
- Outcome overlay accepts WIN/LOSS, not MENANG/KALAH.
- Top Up history exposes an enabled Pratinjau Detail action and detail route, rather than only a disabled Segera Hadir placeholder.
- Legacy Member route source still contains Rp/IDR and DATA CONTOH strings. Exact reachability of every legacy route from current navigation remains BELUM DIKETAHUI.

The new Koin screens themselves display placeholders, but functional API integration and full product conformance remain NO-GO. See evidence/run200-live-production-rebaseline-20261215.md.

## Run 202 delta — current Member/Admin Koin UI

Current main `src/ui.js` now contains Member Koin screens and Admin Winrate views from PR #93. Source checks found these unresolved acceptance mismatches:

- Preview and confirm are separate renderers: `memberKoinModalHtml()` and `memberKoinConfirmHtml()`; the active specification requires one bottom sheet.
- Result renderer `memberKoinOutcomeModalHtml()` accepts only `WIN/LOSS`, while the Koin engine persists terminal outcomes `MENANG/KALAH`.
- Log Top Up tab exposes `data-koin-log-detail="topup"` and routes to `memberKoinTopUpDetailView()`; this is more than the required disabled `Segera Hadir` placeholder.
- Member confirm control remains disabled; functional round integration is not proven.
- Legacy simulator markup containing Rupiah and `DATA CONTOH` remains in `src/ui.js`. Member render overrides the old `profit` and `sim-wallet` views with Koin views, but complete route reachability has not been demonstrated.
- Admin Winrate UI is present, but its policy contract is probability-only and does not implement the required BATCH_QUOTA mode.

All nine artboard route/data-hook/loading/error coverage remains incomplete until route-by-route smoke evidence is captured.


## Run 207 shared-shell evidence — 2026-12-15 13:30 WIB

- Main page routing in `src/index.js` lines 744–784 serves the same `APP_HTML` for `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, and `/owner/login`.
- `APP_HTML` is assembled from `src/ui.js`; that shared file contains legacy IDR exchange, withdrawal, QRIS/deposit form strings and wallet screens (e.g. lines 4569–4597). The legacy financial API paths are separately blocked with 410 in `src/index.js`. Whether these legacy UI fragments are reachable in current Member state is **BELUM DIKETAHUI**; no visual/state smoke test was available.
- Therefore the shared UI cannot yet be certified against the non-cash Member contract, and public/auth/shared-component ownership must be protected until the baseline is captured.
- The 9-artboard route-to-component mapping, 14 derived-state ownership, 3 Admin Winrate screen routes, loading/error/empty states and test coverage remain **BELUM DIKETAHUI** where not explicitly evidenced by current source.


### Run 207 Member screen and interaction map — 2026-12-15 13:35 WIB

Source: `src/ui.js` lines 4830–4875, 4898–4945, 5030–5160, 5184–5192, 5292+; current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.

| Artboard | Current route key | Renderer | Source-level data/state |
|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView` | account, round stats, recent rounds, placeholder market quotes |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView` | selected symbol, duration, stake, policy; market chart placeholder |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView` | active RUNNING rounds |
| 04 Log Ronde | `results` | `memberKoinLogView` | settled rounds, date/result filters, games/Top Up tabs |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView` | settled-round period aggregates |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView` | account + ledger |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView` | current profile/password APIs |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView` | notification API |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView` | local help content; API dependency not shown |

- Shared shell: `APP_HTML` from `src/ui.js`; drawer/back ownership in `memberNavigate()`, `memberBack()`, `memberKoinHeader()`; bottom navigation active state uses `memberNavTarget()`.
- Data load: `loadMemberKoinData()` fetches policy, account, rounds and optional ledger; error is stored in `state.koinError`. Polling is 2s while a RUNNING round exists, otherwise 30s. Ledger is requested on Tas Koin/Log pages. Home exposes an error state; list pages have empty states.
- Bottom-nav behavior: the five secondary artboards 03/05/06/08/09 return no active tab as required. However `koin-round-detail`/`koin-topup-detail` map to Log and `account-settings`/password/verification/settings map to Profil; detail pages therefore still highlight a tab, contrary to the ZIP.
- Arena uses the four required symbol labels but renders chart/quote placeholders (“Market Reference belum tersedia”); no live feed is wired to these views. Preview uses one `memberKoinConfirmHtml()` sheet; PRATINJAU opens without direction, NAIK/TURUN updates direction, confirm submits once, Batal closes before submit.
- Confirmation disclosure is not the exact ZIP sentence and currently shows total multiplier 1.85x–1.95x, not 1.89x–1.95x. Client validation hardcodes 100–100,000 Koin although the active data contract says stake bounds are BELUM DIKETAHUI.
- Top Up log tab renders a disabled “Segera Hadir” button without API call. A separate `koin-topup-detail` renderer/route remains registered and is in the Member route whitelist; it displays a detail placeholder. It is not linked from the disabled button in the current source, but direct state/deep-link reachability is not tested. Treat this as a route-level compliance risk.
- Admin Winrate currently renders Global and Per User controls together inside one `winrate` panel, with a separate `audit-log` panel. Separate 3-screen routing and mockup parity are not proven.
- CSS is embedded in `src/ui.js`; responsive 360/390/430/desktop screenshot comparison and tests for each artboard/state remain **BELUM DIKETAHUI**.

## Run 209 — mainline vs deployed Member UI source — 2026-12-15T15:25:00+07:00

- PR #99 merged `30561bab83567fab6dc6fa05d9a3e83df20f3a9a`; exact-head CI #1286 passed 347/347. Main now contains the Member Koin API/UI integration and canonical four-symbol reference selection.
- Current main `src/ui.js` blob: `f11188470a6e39df566a3844792b4538eee3dbe4`. Active Worker v89 deployed `src/ui.js` blob: `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65`. They differ; the current main Member UI integration is not deployed.
- ZIP register remains 9 main Member screens + 14 derived states + 3 Admin Winrate screens (26 total). Existing route map is retained; current production viewport/screenshot mapping remains BELUM DIKETAHUI until live v89 capture.
- Current main Member screens are API-backed in source, but browser acceptance across 360/390/430/desktop and the current deployed Worker remains unverified. No UI/public/auth source changed in this run.

### Supplemental UI findings — current main `src/ui.js` blob `f11188470a6e39df566a3844792b4538eee3dbe4`

Nine main screen view functions are present: Beranda `memberKoinHomeView` (5034), Arena `memberKoinArenaView` (5053), Ronde `memberKoinRoundsView` (5132), Log `memberKoinLogView` (5139), Statistik `memberKoinStatsView` (5191), Tas Koin `memberKoinBagView` (5208), Profil `memberKoinProfileView` (5225), Notifikasi `memberKoinNotificationsView` (5271), Bantuan `memberKoinHelpView` (5280).

Arena source-level flow is partially compliant: PRATINJAU calls the same confirmation-sheet renderer without a direction; NAIK/TURUN re-renders that same sheet; only the confirm handler calls POST `/api/koin/rounds` (line 4993) with idempotency; preview itself makes no round API call or reservation. Batal removes the sheet. Browser/network acceptance remains BELUM DIKETAHUI.

UI blockers: stake input/readiness still hardcode 100.00–100,000.00; display shows 1.85x–1.95x; confirmation text is not the exact required disclosure; outcome records map MENANG/KALAH to WIN/LOSS; Top Up detail route remains reachable even though the Log tab button is disabled; 14 derived states are not yet individually mapped to acceptance; live browser checks unavailable. Supplemental evidence: `docs/gate0/evidence/run209-main-ui-contract-audit-20261215.md`.

## Run 210 — deployed/current-main frontend parity — 2026-12-15T16:38:49+07:00

- Current main `src/ui.js` contains the nine Koin Member view functions documented in Run 209 and the Koin API callsites. Active Worker v89 source-map `src/ui.js` contains zero `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds`, or `/api/koin/ledger` callsites; the deployed UI is not the current main Koin Member UI.
- Main-source acceptance gaps already recorded in Run 209 remain: exact disclosure incomplete, payout label 1.85x–1.95x conflicts with 0.89–0.95 profit factor, Top Up detail route remains registered, and secondary detail/settings routes can highlight primary navigation tabs. The 14 derived states still lack individual acceptance evidence.
- Active v89 source map still includes legacy `DATA CONTOH` and `Rp ` strings. HTTP/browser rendering on v89 remains BELUM DIKETAHUI due DNS failure.
- Evidence: `docs/gate0/evidence/run210-live-worker-source-map-d1-recheck-20261215.md`.


## Run 213 — Market Reference frontend state — 2026-12-15T18:35:43+07:00

- Current main `src/ui.js` line 5034 (`memberKoinHomeView`) shows all four canonical symbols with `—` and “Feed visual belum tersedia”. Line 5053 (`memberKoinArenaView`) shows canonical symbol labels, a static chart placeholder, and no live price/source/timestamp or chart timeframe controls.
- Koin UI network calls are limited to `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds`, and `/api/koin/ledger`; no market feed call exists. The visible Arena timeframe control is absent; round-duration controls are not market timeframes.
- Deployed Worker v89 has a different legacy symbol list and placeholder quotes, so deployed frontend parity is also NO-GO.
- Evidence: `docs/gate0/evidence/run213-market-reference-source-audit-20261215.md`.

## Run 215 — current Member UI source acceptance review

- Current `src/ui.js` main blob: `f11188470a6e39df566a3844792b4538eee3dbe4`.
- Nine Member view functions are present and wired through the `userArea` view map: Home, Arena, Running Rounds, Log, Statistics, Coin Bag, Profile, Notifications and Help. The `userArea` route whitelist disallows legacy deposit/exchange/withdraw/trading/transactions routes; legacy IDR/DATA CONTOH fixture functions remain in the same source file but `profit` and `sim-wallet` are overridden by Koin views. Add route-level regression tests so these fixtures cannot become reachable from Member navigation.
- Bottom navigation markup is currently Home → Arena → Log → Profile. Required order is Home → Log → Arena → Profile. `memberNavTarget()` also maps `koin-round-detail` and `koin-topup-detail` to the Log tab, while the final rule requires detail pages to have no highlighted tab.
- The Log Top Up tab shows a disabled “Segera Hadir” placeholder with no payment/API action. A separate `koin-topup-detail` static view/route remains registered; it has placeholder fields only and no invoice/payment/ledger call, but is outside the strict “placeholder only” acceptance and should be removed or made unreachable in the approved UI phase.
- The Arena preview/confirm uses one modal backdrop; direction changes replace the same sheet, and only the confirm handler POSTs the round. UI sends UP/DOWN and the server maps them to NAIK/TURUN; duration accepts `duration`/ `durationSeconds`; outcome MENANG/KALAH is mapped to display WIN/LOSS. These contracts are aligned.
- The confirmation sheet does not contain the exact required disclosure sentence. It currently says “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” and shows effective winrate/source separately. It also displays the wrong 1.85x–1.95x payout range. Required disclosure and 1.89x–1.95x must be applied after Gate 0 GO.
- `memberKoinCanStart()` and the UI enforce 100–100,000 Koin stake bounds; these limits are not specified in the active ZIP. `memberKoinBagView()` says balance is “dihitung dari ledger”, while the actual source is materialized `koin_accounts` balances with ledger audit events.
- Home Market Reference cards show “Feed visual belum tersedia”; no live Koin reference feed is wired. The UI therefore does not yet meet the required visual reference state contract.
- No code was changed in this run. These are source-level acceptance blockers for the approved UI phase.


## Run 216 — active market-reference source cross-check (2026-12-15T13:08:20.277Z / 2026-12-15T20:08:20.277+07:00)

- No Member UI source was changed during Gate 0.
- Current main src/market-data.js has no 30m chart interval; required bases are PAXG, BTC, ETH, BNB, SOL and XRP plus USDT, with no EUR/USD. Gold is represented through a PAXG proxy, not direct XAU/USD.
- Main Koin engine accepts the final four market-reference symbols, but the deployed Worker v89 still accepts legacy .vxc symbols. This is a deployed-source drift and remains an acceptance blocker.
- Koin Arena has no dedicated Koin market endpoint and the existing UI audit still reports its visual feed as unavailable. Market data must remain visual-only.
- Evidence: docs/gate0/evidence/run216-live-worker-source-20261215.md; source refs src/market-data.js lines 1-4, 55-80, 175-215, 217-332, 334-365; src/koin-engine.js lines 200-215.

## Run 230 — current-main route, data-hook and test map for all nine Member artboards

Source of truth inspected: `src/ui.js` blob `f11188470a6e39df566a3844792b4538eee3dbe4`; test file `tests/member-koin-ui.test.mjs` blob `437d415ff9c94746df92de2ee6b0588cabf5471d`.

| Artboard | Current page key / view function | Entry / shared ownership | Data source and visible states |
|---|---|---|---|
| 01 Beranda Gim | `home` → `memberKoinHomeView()` line 5034 | `render()` view map; `memberKoinHeader`, `memberKoinNotice`, `memberKoinRoundCard` | `koinAccount`, `koinRoundStats`, `koinRounds`; empty recent rounds; `koinError`; Market Reference rows are placeholders. |
| 02 Arena Tantangan | `arena` → `memberKoinArenaView()` line 5053 | `render()`; symbol selection, duration, amount and direction handlers; one `memberKoinModalHtml/ConfirmHtml` sheet | `koinPolicy`, `koinAccount`; loading/readiness/disabled/error states; market quotes/chart unavailable. |
| 03 Ronde Berjalan | `contracts` → `memberKoinRoundsView()` line 5132 | shared header/back control and round cards | `koinRounds` filtered to RUNNING; empty active-round state. |
| 04 Log Ronde | `results` → `memberKoinLogView()` line 5139 | shared header, filters and round-detail navigation | `koinRounds` SETTLED, `koinAccount`, optional `koinLedger`; empty history; date/status filters. |
| 05 Statistik & Performa | `profit` → `memberKoinStatsView()` line 5191 | shared header/metrics/empty state | settled `koinRounds` filtered by period; stats are derived client-side from loaded rounds. |
| 06 Tas Koin | `sim-wallet` → `memberKoinBagView()` line 5208 | shared header/ledger list | `koinAccount`, `koinLedger`; ledger is loaded when this route is active; empty ledger state. |
| 07 Profil & Keamanan | `profile` → `memberKoinProfileView()` line 5225 | shared header; secondary account/password/verification/settings routes | `state.user` and authenticated profile endpoints; masked email; account/security/preferences forms. |
| 08 Notifikasi | `messages` → `memberKoinNotificationsView()` line 5271 | shared global notification bell/panel and Member drawer | authenticated notification state/polling; unread/read filters and empty inbox. |
| 09 Pusat Bantuan | `help` → `memberKoinHelpView()` line 5280 | shared header/back control and FAQ search | static FAQ content; local search and empty search result. |

### Shared route, nav and drawer ownership

- `render()` line 5292 maps the nine page keys to the nine view functions and restricts the Member route whitelist. Secondary routes also exist: `all-symbols`, `koin-round-detail`, `koin-topup-detail`, `account-settings`, `koin-password`, `koin-verification`, `koin-settings`.
- Actual bottom navigation markup is `src/ui.js` lines 3798–3801 in order Home → Arena → Log → Profil. Active ZIP requires Home → Log → Arena → Profil. This is a source-level mismatch.
- `memberNavigate()` lines 4834–4849, `memberBack()` lines 4850–4852 and `memberNavTarget()` lines 4853–4867 own route/back/active-tab mapping. `memberNavTarget()` maps round detail and Top Up detail to Log, all-symbols to Arena, and account/password/verification/settings to Profil. The active ZIP requires secondary/detail pages not to highlight a primary tab.
- Global drawer state is `state.globalMenuOpen`; `render()` controls `#global-menu-panel` and body class `nx-user-drawer-open`. Drawer destinations are rendered by `globalMenu()` and routed through `memberNavigate()`.
- Shared helpers: `memberKoinHeader`, `memberKoinNotice`, `memberKoinFormat`, `memberKoinEmptyState`, `memberKoinRoundCard`, `memberKoinModalHtml`, `memberKoinConfirmHtml`, and `memberKoinOutcomeModalHtml`.

### Data hooks, polling, loading/error and request boundaries

- `loadMemberKoinData()` lines 4898–4923 loads `GET /api/koin/policy`, `/api/koin/account`, `/api/koin/rounds?status=all`, and optionally `/api/koin/ledger?limit=100` via `Promise.allSettled`. It writes to in-memory `state.koin*`, sets `koinError`, and refreshes account/ledger when a RUNNING round becomes SETTLED. No query-cache library is used.
- `updateMemberKoinPolling()` lines 4925–4940 polls every 2s while a round is RUNNING and every 30s otherwise; it stops outside the authenticated Member area. Ledger is included on `sim-wallet` and `results`.
- `submitMemberKoinRound()` lines 4952–5017 is the only create-round callsite; it persists pending idempotency key/payload in sessionStorage and sends one POST to `/api/koin/rounds` only after confirm. Uncertain failures retain the original key/payload. `openMemberKoinRound()` loads detail by authenticated API.
- Loading/busy state: `koinRefreshing`, `koinBusy`; error state: `koinError`; result state: `koinLastResult`; empty states are view-specific. Exact 14-state coverage is not individually evidenced.

### CSS and existing tests

- Member styles are embedded in the `src/ui.js` style block, scoped by `.biner-koin-*` / `.biner-arena-v11-*` classes; `tests/member-koin-ui.test.mjs` extracts the “BINER v1.1 Arena mockup — phase 2” CSS block and checks responsive selectors/breakpoints. `src/public-shell.js` is only an 8-line shell module; it does not own Member styles.
- `tests/member-koin-ui.test.mjs` contains 28 test cases. Other relevant suites exist: `koin-engine.test.mjs`, `koin-engine-d1.integration.test.mjs`, `koin-scheduled-recovery.test.mjs`, `koin-admin-ui.test.mjs`, `admin-winrate-slider.test.mjs`.
- The current UI test explicitly asserts Home → Arena → Log → Profil, and Arena payout copy 1.85x–1.95x. Both conflict with the active ZIP. It also keeps a separate `koin-topup-detail` route/view, although Top Up scope is only the disabled “Segera Hadir” placeholder. No test enumerates all 14 derived states individually.
- Gate 0 consequence: the route/view map is now evidenced, but nav order, secondary-tab highlighting, payout copy, Top Up detail route and state-level coverage remain UI acceptance blockers for the post-GO visual phase. No UI code was changed in this run.

## Run 249 — current main frontend source recheck (2026-12-16T23:25:40+07:00)

Source: current main `src/ui.js`, blob `f11188470a6e39df566a3844792b4538eee3dbe4`, 5,456 lines.

- Nine Member view functions exist: Home line 5034, Arena 5053, Running Rounds 5132, Log 5139, Statistics 5191, Koin Bag 5208, Profile 5225, Notifications 5271, Help 5280.
- `loadMemberKoinData()` lines 4898–4924 fetches policy, account, rounds, and optional ledger; it uses `Promise.allSettled`, retains Koin error state, and refreshes account/ledger after a detected settlement. Polling is 2 seconds while a round is RUNNING and 30 seconds otherwise (lines 4925–4942).
- Arena lists BTC/USDT, ETH/USDT, XAU/USD, EUR/USD; durations 15s/30s/45s/60s/5m. Quotes and chart remain placeholders (“Feed visual belum tersedia” / “Grafik referensi belum tersedia”); no live market feed is bound to the Member views.
- Source-level API integration exists in current main, but deployed v89 `src/koin-engine.js` differs from current main. Production integration is not proven by source presence alone.
- Frontend validation still enforces 100–100,000 Koin; active ZIP does not define round min/max, so this value is BELUM DIKETAHUI as approved product policy.
- Arena and confirmation copy still uses 1.85x–1.95x; active ZIP requires 1.89x–1.95x. Confirmation text does not reproduce the exact required disclosure sentence; it shows a shorter server-snapshot explanation and displays effective winrate separately.
- Admin dashboard still states “Default Winrate Global adalah 50.00%”; active ZIP does not set an initial value. This is not authorized as a default.
- Bottom navigation remains Home → Arena → Log → Profil; required order is Beranda → Log → Arena → Profil. Existing test asserts the wrong order.
- Koin detail routing still maps round detail to Log and account settings to Profil; detail pages must not highlight a primary tab. Top Up detail route/legacy state remains a cleanup risk; only the disabled “Segera Hadir” placeholder is in scope.
- The 14 derived states and 3 Admin Winrate screens are not yet demonstrated as complete interactive acceptance. Responsive 360/390/430/desktop and per-state screenshot tests remain BELUM DIKETAHUI.
- Public root screenshot shows legacy asset-wallet/trading marketing. It is frozen; Member routes must not reuse public/auth components. Exact shared-component boundary still needs runtime proof.



## Run 260 — Current-main nine-screen / fourteen-state refresh (2026-12-17T04:47:41+07:00)

- Current `src/ui.js` blob `f11188470a6e39df566a3844792b4538eee3dbe4`, 5,456 lines, confirms the nine view functions and route keys documented in [Run 260](evidence/run260-frontend-nine-screens-fourteen-states-admin-map-20261217-044741wib.md).
- Data hooks: `loadMemberKoinData` reads policy/account/rounds and optionally ledger; polling is 2s with a RUNNING round and 30s otherwise; `submitMemberKoinRound` uses sessionStorage idempotency and one POST only from final confirm; uncertain failures retain original payload/key.
- States 10–17 and 21 are present at UI level; state 18 Koin history detail and state 19 notification detail have no dedicated view/route; state 20 lacks Devices & Sessions; state 22 QA is partial; state 23 has a disabled placeholder but an extra Top Up detail route.
- Active ZIP README lines 208–225 requires bottom order Beranda, Log, Arena, Profil and no active tab on secondary/detail pages. Current bottom markup/test assert Home, Arena, Log, Profil; `memberNavTarget` highlights Log for round/top-up detail. Current confirmation shows 1.85x–1.95x and abbreviated disclosure, conflicting with active ZIP 1.89x–1.95x and exact disclosure.
- Admin Winrate Global/Per User forms share one tab; audit-log tab is general and the three admin artboards are only partial. UI fallback 50% is not specified by active ZIP.
- Evidence: [Run 260](evidence/run260-frontend-nine-screens-fourteen-states-admin-map-20261217-044741wib.md).


## Run 261 — Admin Winrate artboard and test refresh (2026-12-17T04:49:12+07:00)

- `adminView()` at `src/ui.js:4608` contains one Winrate tab with both Global and Per User sliders and a separate generic Audit tab. It does not implement three dedicated Admin Winrate screens.
- No UI controls for Global Pause/Resume, BATCH_QUOTA, policy effective-time scheduling, Per User expiry/disable or editable reason. Audit rows do not expose the complete policy actor/effective-time scope/version history.
- `tests/admin-winrate-slider.test.mjs:37` enforces a 50% default seed; `tests/koin-admin-ui.test.mjs:41–43` enforces minimum 1.85x. Both conflict with active ZIP requirements/unspecified default.
- Evidence: [Run 261](evidence/run261-admin-winrate-ui-and-test-acceptance-audit-20261217-044912wib.md).

## Run 266 — route reachability and acceptance recheck (2026-12-17T09:27:59+07:00)

The current main renderer contains all nine Koin screen builders:

| Artboard | Member route | Current builder |
|---|---|---|
| 01 Beranda Gim | home | memberKoinHomeView() |
| 02 Arena Tantangan | arena | memberKoinArenaView() |
| 03 Ronde Berjalan | contracts | memberKoinRoundsView() |
| 04 Log Ronde | results | memberKoinLogView() |
| 05 Statistik & Performa | profit | memberKoinStatsView() |
| 06 Tas Koin | sim-wallet | memberKoinBagView() |
| 07 Profil & Keamanan | profile | memberKoinProfileView() |
| 08 Notifikasi | messages | memberKoinNotificationsView() |
| 09 Pusat Bantuan | help | memberKoinHelpView() |

Source: [Member renderer and view selection](https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/ui.js#L5292-L5302).

Current navigation findings:
- The four bottom tabs are ordered **Home → Arena → Log → Profil** in src/ui.js lines 3798–3801; active ZIP order is **Beranda → Log → Arena → Profil**.
- globalMenu() does not expose contracts, profit, or sim-wallet. The Koin Home builder has no quick links to those routes. References to those routes are confined to legacy non-Koin views. The three screen builders exist but their Member entrypoints are not proven/reachable through the active Koin navigation.
- memberNavTarget() maps koin-round-detail and koin-topup-detail to results, so detail pages highlight Log instead of leaving all tabs inactive as required.
- The preview/confirm flow uses one .biner-koin-modal-backdrop: PRATINJAU renders the same sheet with no initial direction, NAIK/TURUN updates that sheet, and only data-koin-round-confirm calls the POST. No reservation request is made by preview.
- Two flow details remain nonconforming: reopening PRATINJAU does not explicitly clear a previously selected koinPreviewDirection; and the Batal/close controls remain present while koinBusy is true, after the request has started.
- The confirmation copy is abbreviated ("Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.") rather than the exact disclosure in the active ZIP. The effective winrate/source is displayed separately, but the exact required sentence is not rendered.
- Arena copy still states 1.85x–1.95x; active ZIP requires profit factor 0.89–0.95 and total return 1.89x–1.95x.
- Top Up remains a disabled "Segera Hadir" placeholder with no payment/API mutation. A legacy inert Top Up detail builder exists but has no live payment path.
- Koin Home/Arena market areas show "Feed visual belum tersedia" placeholders. No Koin market timeframe selector (1m/5m/15m/30m/1H) is rendered.
- Member-specific render overrides the legacy IDR/demo Home/Profit/Profile builders; no Rp/IDR or DATA CONTOH badge is rendered by the Koin Member view. Those legacy strings remain in non-Member code and must remain excluded from Member rendering.

The three Admin Winrate mockups in the active ZIP are Global, Per User, and Audit Log. Current Admin UI has one Winrate tab combining Global/Per User and a generic Audit tab; it calls /api/admin/audit, not /api/admin/koin/audit. The dedicated Koin policy audit screen is therefore not wired.



## Run 267 — 26-artboard source and interaction acceptance refresh (2026-12-17T10:31:26+07:00)

The active ZIP register and PNG directory contain exactly 26 artboards (9 Member, 14 derived states, 3 Admin). Current-main source is the candidate map, not the deployed UI: main src/ui.js blob f11188470a6e39df566a3844792b4538eee3dbe4 and src/koin-engine.js blob a7f05d48dc95c113fa9651cf179af580cceb95d2 differ from Worker v89 source-map blobs recorded in Run 265.

| Artboard | Internal SPA route | Builder | Acceptance |
|---|---|---|---|
| 01 Beranda Gim | home | memberKoinHomeView(), ui.js:5034 | Builder exists |
| 02 Arena Tantangan | arena | memberKoinArenaView(), ui.js:5053 | Four canonical symbols; no live quote feed |
| 03 Ronde Berjalan | contracts | memberKoinRoundsView(), ui.js:5132 | Builder exists; no visible countdown |
| 04 Log Ronde | results | memberKoinLogView(), ui.js:5139 | Builder exists; Top Up tab is inert placeholder |
| 05 Statistik & Performa | profit | memberKoinStatsView(), ui.js:5191 | Derived from rounds; no stats API |
| 06 Tas Koin | sim-wallet | memberKoinBagView(), ui.js:5208 | Materialized account + ledger history |
| 07 Profil & Keamanan | profile | memberKoinProfileView(), ui.js:5225 | Profile/security subroutes |
| 08 Notifikasi | messages | memberKoinNotificationsView(), ui.js:5271 | Session-owned list/read; no detail route |
| 09 Pusat Bantuan | help | memberKoinHelpView(), ui.js:5280 | Static FAQ |

These are internal SPA states selected by render() at ui.js:5292–5302, not nine independent URLs. The Koin drawer/navigation does not expose contracts, profit, and sim-wallet as first-class destinations; reachability for screens 03/05/06 remains NO-GO.

Shared data path: loadMemberKoinData() reads policy/account/rounds and optionally ledger; polling is 2 seconds while a RUNNING round exists and 30 seconds otherwise. Notifications poll separately. State is in memory; round idempotency uses sessionStorage. Generic loading/error/empty flags exist, but per-screen browser recovery acceptance is not evidenced. CSS is scoped under biner-koin-, biner-arena-v11-, biner-log-v11-, biner-profile-v11- selectors.

Bottom navigation remains Home → Arena → Log → Profil, while the active ZIP requires Beranda → Log → Arena → Profil. memberNavTarget() maps round and Top Up detail to Log, so detail pages highlight a tab although the ZIP requires no active tab on secondary/detail pages.

Preview/confirm uses one sheet: PRATINJAU opens the sheet without POST/reservation; NAIK/TURUN updates the same sheet; only final confirmation posts once with an idempotency key; Batal closes without API. Two defects remain: PRATINJAU does not explicitly clear a previously selected direction, and Batal/close remains available while the request is busy. Exact disclosure text is abbreviated.

| Derived state | Current-main status |
|---|---|
| 10 Drawer | Implemented |
| 11 Pilih Grafik | Partial; canonical four only, no feed/timeframes |
| 12 Preview | Implemented in same sheet; stale direction can persist |
| 13 Confirm | Same sheet; disclosure/payout copy mismatch |
| 14 Processing | Partial; button-busy state only |
| 15 Active round | Partial; no countdown |
| 16 Finished round | Implemented for MENANG/KALAH |
| 17 Round detail | Implemented |
| 18 Koin history detail | NOT IMPLEMENTED as a dedicated view/route |
| 19 Notification detail | NOT IMPLEMENTED as a dedicated view/route |
| 20 Profile subpages | Partial |
| 21 Logout confirm | Implemented |
| 22 Empty/error states | Partial; generic flags/helpers only |
| 23 Top Up placeholder | Disabled Segera Hadir and no payment API/mutation; extra inert detail route exists |

Admin artboards: Global and Per User share one Winrate tab, not separate screens; no BATCH_QUOTA, pause/resume or effective-time controls; Audit Log reads generic /api/admin/audit rather than /api/admin/koin/audit. Three Admin screens remain PARTIAL/NO-GO.

Tests are primarily static source/markup assertions; browser E2E for all 26 artboards is not evidenced.


## Run 275 — production Member Koin API wiring check (2026-12-17T18:31:23+07:00)

- Live Member Koin preview/selection markup exists, but `src/ui.js` has zero Member `/api/koin/*` calls, zero `loadMemberKoinData` references and zero round-creation POST callers. Member preview is visual-only at this source revision.
- Admin UI calls overview, policies, global policy, per-user policy and provisioning only; pause, Koin audit and batches are not called.
- The UI source still contains `Rp`, `IDR`, `DATA CONTOH` and demo fixture values in prototype Member panels. Browser reachability per approved route remains BELUM DIKETAHUI.
- The market chart caller uses `/api/market?symbol=...`, which the live legacy-route guard returns as 410. Evidence: [Run 275](evidence/run275-api-inventory-owner-route-enforcement-20261217-1831wib.md).

## Run 276 — Member Koin call-site correction

The prior claim that Member Koin API calls were absent is superseded. Current `src/ui.js` contains `loadMemberKoinData()` at line 4898, which loads policy/account/rounds and optional ledger; `submitMemberKoinRound()` at line 4952 issues one `POST /api/koin/rounds` from the single confirm action. The production Worker v89 source also contains the Member Koin route markers. The local Wrangler/D1 regression test returned HTTP 200 for Member `GET /api/koin/account`. The remaining blocker is policy/provisioning data and contract mismatch, not absence of the Member API call-site.

## Run 278 — deployed Member Top Up and market-reference controls

- Active Worker v89 bundle still renders an enabled Member Log Top Up tab, enabled Top Up detail navigation, and a `memberKoinTopUpDetailView()` page. The detail page is not the required disabled `Segera Hadir` placeholder.
- Legacy Deposit IDR / Transfer and Admin QRIS UI remain in the deployed bundle. The legacy financial API source gate returns 410 for enumerated routes; no live financial request was invoked.
- Member home still lists legacy `.vxc` quote symbols and unavailable placeholder values, not the four canonical symbols required by the active ZIP.
- This is deployed-bundle evidence; no claim is made that every UI string resides in `src/index.js`. [Run 278 evidence](evidence/run278-owner-bootstrap-policy-conformance-20261217-2123wib.md)


## Run 280G — Member Arena market integration

The Member Arena UI lists the four canonical symbols but renders static placeholders for quote/chart data and does not connect to the legacy market-data module. It has round-duration controls, but no required market-reference timeframe selector for 1m/5m/15m/30m/1H. The legacy trading module's market feed is a separate UI path with PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and 1m/5m/15m/1H/4H/1D periods. Detailed provider/freshness evidence: evidence/run280-market-reference-provider-audit-20261217-2343wib.md.

## Run 282 — current Member UI source conformance (2026-12-18)

Current src/ui.js maps the nine primary Member screens: home → Beranda Gim (memberKoinHomeView, around line 5042); arena → Arena Tantangan (memberKoinArenaView, 5053); contracts → Ronde Berjalan (memberKoinRoundsView, 5132); results → Log Ronde (memberKoinLogView, 5139); profit → Statistik & Performa (memberKoinStatsView, 5191); sim-wallet → Tas Koin (memberKoinBagView, 5208); profile → Profil & Keamanan (memberKoinProfileView, 5225); messages → Notifikasi (memberKoinNotificationsView, 5271); help → Pusat Bantuan (memberKoinHelpView, 5280). Render map: src/ui.js lines 5292–5307.

Shared components include memberKoinHeader, memberKoinNotice, memberKoinEmptyState, memberKoinRoundCard, memberKoinOutcomeRecord, memberKoinModalHtml, memberKoinConfirmHtml and memberKoinOutcomeModalHtml. Navigation ownership is memberNavigate, memberBack, memberNavTarget and globalMenu at src/ui.js lines 4834–4880.

Confirmed navigation defect: memberNavTarget returns a primary tab for all-symbols, koin-round-detail, koin-topup-detail, account-settings, koin-password, koin-verification and koin-settings. The active package requires secondary/detail screens not to highlight a bottom tab. No code was changed during Gate 0.

Data hooks: loadMemberKoinData (4898–4924) loads GET /api/koin/policy, /api/koin/account, /api/koin/rounds?status=all and optionally /api/koin/ledger?limit=100 via Promise.allSettled. updateMemberKoinPolling (4925–4943) polls every 2 seconds with an active round and every 30 seconds otherwise. The api() helper at line 3817 uses credentials:'include', JSON and optional Idempotency-Key; no client user_id is sent for round creation. State flags include koinRefreshing, koinError and koinBusy. No durable client cache beyond state/sessionStorage idempotency was observed.

Arena/confirmation: memberKoinArenaView renders four canonical symbol labels but quote/chart values are static placeholders and “Feed visual belum tersedia” / “Grafik referensi belum tersedia”; there is no 1m/5m/15m/30m/1H selector. PRATINJAU and NAIK/TURUN produce the same confirmation-sheet component; only submitMemberKoinRound (4952+) sends one POST. It sends symbol/direction/stake/duration/idempotency key, not user ID.

The confirmation copy at memberKoinConfirmHtml (around 5091) differs from the exact required disclosure sentence. It displays effective Winrate and source separately, but the sentence is shortened. It also displays a 1.85x–1.95x total multiplier; the active contract requires 1.89x–1.95x.

Current UI hardcodes 15/30/45/60/300-second durations and 100–100,000 Koin bounds. The active package marks approved nominal min/max and duration contract as BELUM DIKETAHUI until verified; these are observations, not accepted product decisions. The view has no WBS preset amount controls. Top Up in the Log tab is disabled with “Segera Hadir”; a static koin-topup-detail view remains in the render map but no Top Up API/mutation is called by the disabled placeholder.

Loading/error/empty: partial request failures are collected and reflected in koinError; empty states use memberKoinEmptyState; polling is state-dependent. Exact UI test coverage per artboard/state and precise CSS selector ownership remain BELUM DIKETAHUI. Member classes use biner-koin-*, biner-home-*, biner-arena-v11-*, biner-log-v11-*, biner-profile-v11-*; styles are bundled in static asset modules, but per-artboard selector mapping remains incomplete.


## Run 284 source recheck — 2026-12-18 03:33 WIB
- Current main `src/ui.js`: secondary/detail routes including account settings, password, verification, round detail and Top Up detail map to primary bottom-nav tabs; this conflicts with the active ZIP's no-tab-highlight rule for secondary screens.
- Arena preview opens the same confirm sheet without direction; NAIK/TURUN preselect direction in that sheet. The exact required disclosure is abbreviated, and the UI still shows 1.85x–1.95x.
- Home/Arena show market placeholders; authenticated Member refresh does not request `/api/market`. Tas Koin says the balance is calculated from ledger, while the backend summary reads materialized account fields.
- Top Up remains a disabled `Segera Hadir` placeholder. Source references and full notes: [Run 284 evidence](evidence/run284-live-worker-v89-d1-outcome-ui-ci-and-owner-preflight-20261218-0333wib.md).


## Run 287 — Member Market Reference component trace — 2026-12-18T06:41:33+07:00

- `src/ui.js:5034-5050` (`memberKoinHomeView`) renders the four required symbols with `—` quotes and “Feed visual belum tersedia”.
- `src/ui.js:5053-5090` (`memberKoinArenaView`, `memberKoinAllSymbolsView`) renders static quote/chart placeholders; no Member fetch/cache/refresh hook or loading/stale/disconnected/error state exists.
- Public `/api/market` is not consumed by these Member functions. This is a confirmed Arena/Home feed integration gap; no source was changed in this audit.


## Run 299 follow-up — current Member route/component map (2026-12-18T17:30:25+07:00)

- Member screens are one authenticated SPA at `/` in `src/ui.js`, not separate public URLs. Main page keys: home 5036, arena 5055, contracts/Ronde 5134, results/Log 5141, profit/Statistik 5193, sim-wallet/Tas Koin 5210, profile 5227, messages/Notifikasi 5273, help 5282. Profile subpages: account-settings 5245, koin-password 5254, koin-verification 5259, koin-settings 5267. Secondary: koin-round-detail 5157, koin-topup-detail 5186, all-symbols 5075.
- Shared UI components and data ownership: memberKoinHeader/Notice/EmptyState/RoundCard/Metric; loadMemberKoinData (4900), 2s active/30s idle Koin polling (4927), 30s notification polling; CSS is co-located in src/ui.js. Error/empty states are present but there is no separate API statistics endpoint; statistics are computed from the loaded round list.
- Bottom nav currently Home→Arena→Log→Profil; existing test explicitly asserts this. Active ZIP requires Beranda→Log→Arena→Profil. memberNavTarget highlights secondary account-settings/Profile, round/topup details/Log and all-symbols/Arena; final ZIP requires no selected tab on secondary/detail screens.
- State 18 Koin detail is missing (ledger rows are not clickable); State 19 notification detail is missing (click marks read only). An extra Top Up detail route exists despite final spec allowing only an inert disabled placeholder. Exact 14-state acceptance remains PARTIAL.
- Arena chart/feed and market timeframe selector are absent; Home/arena display placeholders. Current arena durations are round durations, not Market Reference timeframes.
- Preview/confirm is one sheet and one idempotent POST; this part is structurally aligned. Effective winrate/source disclosure is incomplete. UI stake maximum is 100,000 instead of 50,000; total multiplier text is 1.85x–1.95x instead of final profit factor 0.89–0.95. Admin Winrate is one tab containing Global/Per User/history panels, not three distinct screens.
- Tests: Member UI 28; A/B isolation 3; D1 integration 2; Koin engine 19. Existing tests assert superseded nav, max stake, payout range and PROBABILITY-only behavior. Evidence: `evidence/run299-member-ui-api-route-map-20261218.md`.


## Run 299 follow-up — Admin Winrate screen/control map (2026-12-18T17:30:25+07:00)

- `adminView` has one `winrate` tab with Global slider, Per User slider and policy history tables (src/ui.js lines 4650–4687), not three distinct Admin Winrate screens.
- The panel uses hidden fixed reason strings, no editable reason, no effectiveAt/expiresAt fields, no batch mode/size selector and no Global Koin pause control. Backend supports pause/scheduling but the UI does not expose these controls.
- Evidence: `evidence/run299-admin-winrate-controls-audit-20261218.md`.


## Run 300 — correction to stake-limit interpretation (2026-12-18T17:58:31+07:00)

- Full-text search across all active ZIP documents outside 99_ARSIP_NON_AKTIF found no 50,000/100,000/minimum-stake/maximum-stake specification. The earlier sentence stating the final ZIP maximum is 50,000 is unsupported and is superseded by this correction.
- Current UI/source still exposes 100–100,000 as an implementation constraint. Since the active package does not define a numeric stake range, record the approved min/max as BELUM DIKETAHUI rather than treating 100,000 as a proven ZIP conflict. Other route, navigation, disclosure, state and payout mismatches remain open.
- Evidence: evidence/run300-live-d1-worker-source-recheck-20261218-1758wib.md.


## Run 300 — deployed v89 to current-main Member/Admin delta map (2026-12-18T17:58:31+07:00)

- src/ui.js deployed blob 851cf271f31aa8fbd5b17cbb80eb60ef197c5c65; current-main blob d2b5a7cd2c54ac2da15aa976127bb141fbfbf693; compare reports 355 additions/121 deletions. Lines 1–3767 and authView() are identical. Changes after that point add Koin Member state/data/views and Admin Winrate controls; refresh() invokes the Koin loader only when role=user and portal=user.
- src/koin-engine.js differs by one symbol-allowlist line between deployed v89 and current main. Current main uses the four canonical reference symbols; v89 still uses the legacy .vxc list. The engine's PROBABILITY-only and 85–95% payout contract remains unchanged.
- Source-level public/auth impact is PASS; visual public baseline remains PARTIAL. Evidence: evidence/run300-main-v89-delta-review-20261218.md.


## Run 300 — Admin Winrate artboard route and control map (2026-12-18T17:58:31+07:00)

- Current Admin route renders one adminView() at src/ui.js:4608. Its bottom nav has dashboard/users/winrate/audit-log at line 4652; the combined Global+Per User form is winratePanel at line 4678; generic audit table is rendered at lines 4692–4693.
- Mockup 24 Global and mockup 25 Per User are not separate subroutes/views; both forms are in the same Winrate panel. Mockup 26 policy Audit Log is not implemented as a dedicated policy screen; current generic audit table shows only time/actor/action/entity.
- Missing controls: Global mode/batch selector, batch size, effective start/end, active toggle, pause, projection preview; Per User search, override toggle, explicit save, editable reason; Audit Log scope/target/before-after/effective time/policy version.
- Current UI text and tests assert 1.85x–1.95x total payout and BATCH_QUOTA retirement, contrary to the active ZIP. Evidence: evidence/run300-admin-winrate-3-screen-acceptance-20261218.md.


## Run 300 — Member 14 derived-state route map (2026-12-18T17:58:31+07:00)

- States 10 Drawer, 11 Pilih Grafik, 12 Preview, 13 Konfirmasi, 14 Processing, 15 Ronde Aktif, 16 Hasil Ronde, 17 Detail Log, 18 Detail Riwayat Koin, 19 Detail Notifikasi, 20 Profil, 21 Keluar, 22 Empty States, 23 Top Up were checked against current src/ui.js and tests/member-koin-ui.test.mjs.
- PASS: 10, 11, 12, 20, 21, 23. PARTIAL: 13, 14, 15, 16, 17, 22. MISSING: 18 and 19. Evidence records the exact function/route/test lines in evidence/run300-member-14-state-acceptance-20261218.md.
- Key missing routes: no ledger-detail function/route (Tas Koin rows are not clickable); no notification-detail function/route (inbox only marks read). Processing is only a disabled button label; active round card has no countdown; result is an overlay with reduced fields; disclosure and payout text do not match the active ZIP.


## Run 300 — Arena Market Reference route/data map (2026-12-18T17:58:31+07:00)

- Member Arena at src/ui.js:5055–5084 displays a placeholder chart and 'Market Reference belum tersedia'; quote rows and All Symbols show dashes. Authenticated Member refresh at line 4064 skips the generic /api/market request.
- GET /api/market at src/index.js:635 returns marketData() with no symbol/timeframe argument. The UI chart loader expects candles/order-book fields, but this route returns generic ticker snapshot data. No Member chart endpoint is wired.
- Market Reference artboard acceptance is therefore MISSING/PARTIAL despite the symbol picker being present. Evidence: evidence/run300-market-reference-freshness-integration-20261218.md.


## Run 301 — deployed Member Koin client versus current-main API consumer (2026-12-18T18:42:47.187+07:00)

- The deployed v89 `src/ui.js` is byte-for-byte source-map matched to commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. Its API literal inventory has no `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds`, or `/api/koin/ledger` Member client calls.
- Current main `src/ui.js` adds Member calls for policy, account, round list/detail, ledger and POST round creation. The same-origin API wrapper sends cookies and optional idempotency key.
- Cloudflare production OTel (24-hour window) observed no `/api/koin/*` requests. This is consistent with the deployed v89 UI source, not proof that current-main Member integration is live.
- Current-main route and UI additions have not been deployed. Main CI run 1779 validates successfully; Worker deployment job was skipped.
- Member Koin production integration status: **NO-GO / NOT DEPLOYED**. Evidence: `docs/gate0/evidence/run301-api-external-consumer-compatibility-20261218.md`.


## Run 302 — deployed Member API wiring comparison (2026-12-18T19:25:30+07:00)

- Current-main `src/ui.js` Member data loader calls GET `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds?status=all`, optionally GET `/api/koin/ledger?limit=100`; round submission calls POST `/api/koin/rounds` with an idempotency key; detail calls GET `/api/koin/rounds/:id`.
- Deployed v89 `src/ui.js` source-map call-site scan contains Admin Koin overview/policies calls but no Member `/api/koin/*` calls. Production Member Koin integration is therefore NOT DEPLOYED, despite Koin API handlers existing in the Worker.
- Current-main confirmation/detail copy still advertises 1.85x–1.95x including stake; active ZIP requires profit factor 0.89–0.95, so UI/API acceptance remains NO-GO.
- No UI code changed. Evidence: `evidence/run302-api-route-compatibility-20261218.md`.


## Run 311 — Member route ownership and secondary navigation audit (2026-12-19)

- `src/ui.js:5358` shows the `userArea` route guard and the nine Member Koin view overrides. Legacy deposit/exchange/withdraw/trade views remain in the bundle, but the Member allowlist excludes them and redirects to `home`. Source inspection only; live browser proof remains BELUM DIKETAHUI.
- `src/ui.js:4856` currently maps `koin-round-detail`/`koin-topup-detail` to Log, `account-settings`/password/verification/settings to Profil, and `all-symbols` to Arena. Active ZIP requires secondary/detail pages not to highlight any bottom-nav tab. This is a proven UI mismatch; do not change until the public baseline gate is complete.
- Arena `src/ui.js:5079-5158` has the four requested symbols and a single preview/confirm sheet. Preview opens without direction; NAIK/TURUN sets direction; only the confirm handler calls `submitMemberKoinRound` and POSTs `/api/koin/rounds` with an idempotency key. Preview has no request/reservation. Browser acceptance remains unverified.
- The same Arena source still shows nominal 100–50,000 and total payout 1.85x–1.95x, and the confirm sheet does not contain the exact required disclosure sentence. These are active-ZIP mismatches.
- Legacy UI functions still contain Rp and DATA CONTOH strings, but they are not selected by the current Member `userArea` view override. Confirm route-level non-exposure with a live browser test before GO.


## Run 321 — Member Arena market and confirmation wiring (2026-12-19T08:35:22+07:00)

- `src/ui.js:4063–4065`: authenticated Member refresh explicitly skips `/api/market`.
- `src/ui.js:4903`: Koin loader requests policy, account, rounds, and ledger only.
- `src/ui.js:5079–5085`: Arena renders the four required symbol labels but always shows `Market Reference belum tersedia`; no current price, feed timestamp, stale status or provider state.
- `src/ui.js:5117–5126`: confirmation displays effective Winrate/scope separately but not the exact required disclosure sentence.
- `src/index.js:653`: public market route exists; `getLiveTradeMarketData` is not routed.
- `src/market-data.js:1`: 30m absent; supported chart symbols omit XAU/USD and EUR/USD.

The Member market feed and exact disclosure remain BELUM TERPENUHI. Evidence: `evidence/run321-market-reference-and-member-disclosure-20261219.md`.



## Run 333 active Member rendering and Top Up boundary check — 2026-12-19T14:31:57+07:00

- `render()` maps the authenticated Member route set to the Koin-specific view implementations for Home, Arena, Rounds, Log, Statistics, Koin Bag, Profile, Notifications and Help.
- Static inspection of all nine active view function bodies found no `DATA CONTOH`, `IDR`, `Rp` or Rupiah labels. Legacy prototype helper functions with IDR/sample markup remain in source but are overridden by the authenticated Member view map; they are not the active Member route renderers. Browser/screenshot proof remains pending.
- Top Up in the active Koin Log view is a disabled `Segera Hadir` placeholder. The tab handler only changes the view state and does not call an API or mutate ledger data. The obsolete `koin-topup-detail` route is absent.
- This check did not change frontend code. Evidence: [Run 333](`docs/gate0/evidence/run333-pr133-test-repair-live-d1-market-20261219.md`).

## Run 342 — current-main Koin route and interaction recheck

- Current `render()` maps authenticated Member destinations to the nine Koin view functions plus secondary round, ledger, notification, password, verification and settings routes (`src/ui.js`, `render()` section).
- Active Koin data refresh uses policy, account, rounds and ledger endpoints. The active Top Up entry remains a disabled `Segera Hadir` placeholder; no Top Up request or ledger mutation is wired to that control.
- `memberKoinAllSymbolsView()` currently renders dashes for change/Bid/Ask. The Arena confirmation sheet shows effective Winrate and source, but its disclosure copy is not the exact required BOS sentence.
- The same preview/confirmation sheet is used for direction selection and submit. No new frontend change was made in Run 342. Browser/screenshot proof remains partial.



## Run 343 — deployed v89 vs current main UI parity (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- Deployed v89 `src/ui.js` blob `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65`; current main blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`. Active Worker source map matched the deployed-commit blob exactly.
- Deployed UI still contains `koin-topup-detail` and the `Pratinjau Detail Top Up` control. Current main contains the disabled Top Up placeholder instead. The production Top Up boundary is therefore not compliant.
- Deployed confirmation is not the exact required disclosure. Current main also lacks the exact full disclosure sentence; it shows a shorter paraphrase. The exact copy remains an acceptance gap.
- Current main `memberNavTarget()` maps round detail to Log, notification detail to Messages, ledger detail to Tas Koin, and password/verification/settings to Profile. This violates the locked rule that secondary screens do not highlight any bottom tab.
- Current main Koin Arena shows the four required symbols as unavailable placeholders and does not load market data in `loadMemberKoinData()`. No public/auth page changed.



## Run 343 — deployed v89 vs current main UI parity (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- Deployed v89 `src/ui.js` blob `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65`; current main blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`. Active Worker source map matched the deployed-commit blob exactly.
- Deployed UI still contains `koin-topup-detail` and the `Pratinjau Detail Top Up` control. Current main contains the disabled Top Up placeholder instead. The production Top Up boundary is therefore not compliant.
- Deployed confirmation is not the exact required disclosure. Current main also lacks the exact full disclosure sentence; it shows a shorter paraphrase. The exact copy remains an acceptance gap.
- Current main `memberNavTarget()` maps round detail to Log, notification detail to Messages, ledger detail to Tas Koin, and password/verification/settings to Profile. This violates the locked rule that secondary screens do not highlight any bottom tab.
- Current main Koin Arena shows the four required symbols as unavailable placeholders and does not load market data in `loadMemberKoinData()`. No public/auth page changed.
