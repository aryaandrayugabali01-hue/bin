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
Member `refresh()` still fetches legacy `/api/wallet`, `/api/transactions`, `/api/trading/positions`, `/api/notifications`, `/api/auth/me` and `/api/market` for every user session, then applies market prices to legacy wallet rows. This is not a Koin-specific data hook and is a legacy integration dependency to isolate before functional release.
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
- `refresh()` still fetches legacy `/api/wallet`, `/api/transactions`, `/api/trading/positions`, `/api/notifications`, `/api/auth/me` and `/api/market`. The Koin view functions themselves contain no API calls. There is no Koin-specific loading/error/reconnect/cache state; current Koin views render placeholders/empty states.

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

Source `src/ui.js` SHA `69928dc7dc539207d15e042b90d11c15574256d0`, 4,949 lines. The shared `api()` helper at line 3378 sends same-origin JSON requests with `credentials:'include'`, optional `Idempotency-Key`, parses `{ok,error}` responses and throws on HTTP or application errors. Member refresh calls `/api/wallet`, `/api/transactions`, `/api/trading/positions`, `/api/notifications`, `/api/auth/me`; market polling calls `/api/market`.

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
- Current Koin screens are visual scaffolding. refresh() still calls legacy wallet/transaction/trading/notification/auth/market APIs, while the Koin view functions have no Koin API hooks. src/index.js contains no Koin or Winrate endpoint.
- 14 derived states: drawer/logout present; asset picker, preview, profile subpage and empty states partial; round confirmation, processing, active/completed round, log detail, Koin-history detail and notification detail absent; Top Up placeholder absent.
- Admin Winrate prototype is not equivalent to the final three screens: Global is UI-local; Per User is absent; Audit Log is generic/sample; no policy API or persistence.
- Existing member-koin-ui.test.mjs: 10 tests. Candidate PR #40 CI #555: 412/412 overall PASS. No code changes made.


## Run 48 — legacy route reachability and Member bootstrap boundary

- Main Member drawer lists only the nine Koin destinations, but `memberNavigate()` accepts arbitrary page names and the shared base view map retains legacy transactions/deposit/withdraw/exchange/trade pages. Koin view functions do not expose those pages through their normal menu; browser/deep-link reachability is not yet proven.
- `refresh()` on main still fetches legacy wallet, transaction, position and market APIs for a Member session even though the Koin screens do not render those datasets.
- Candidate PR #41 adds a Member route allowlist, safe back-stack/render fallback, and identity+notification-only Koin refresh. The candidate is draft/unmerged; CI #556 was in progress at evidence time.
- See `evidence/member-legacy-route-reachability-20261212.md`. External consumers remain BELUM DIKETAHUI.


### Run 48 validation addendum — 2026-12-12T15:37:05+07:00

- Candidate PR #41 head: `f82516c6fade3c0f99d3bb12514dc0b16cdfc537`.
- GitHub Actions Biner CI run **#566** (`48953126348`) completed **SUCCESS** on this head: `npm run check` passed and `npm test` passed **348/348**, zero failures, zero skipped.
- Earlier candidate CI failures were corrected: shared auth/public renderers were restored after the initial UI block replacement, and the non-cash disclosure assertion was aligned with the explicit wording. Final CI #566 is the passing evidence; cancelled/intermediate runs are not counted.
- PR #41 is open and unmerged. The change is candidate-only. The external-consumer inventory remains BELUM DIKETAHUI, so no merge or production deployment is authorized by this evidence.
- No public/auth renderer, main branch, Worker, D1, balances, ledger, rounds, settlements, users, sessions or secrets changed in production.


## Run 49 — telemetry-confirmed data dependencies

- In the seven-day Cloudflare Worker telemetry window, current-main Member refresh dependencies were observed 31 times each: `GET /api/wallet`, `GET /api/transactions`, and `GET /api/trading/positions`. Referer host was `biner.my.id`; this matches the three calls in main `refresh()`.
- Two `POST /api/dipay/invoices` calls came from the same Biner origin/referer and returned HTTP 503. This is a legacy UI attempt, not a successful invoice/payment.
- Candidate PR #41 removes these feeds from Koin Member bootstrap and adds the Member route allowlist/API guard. It passed CI #566, 348/348; remains unmerged.
