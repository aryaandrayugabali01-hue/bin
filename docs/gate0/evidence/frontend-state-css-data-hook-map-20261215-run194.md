# Gate 0 Run 194 — Frontend state, CSS, and data-hook source map

- Timestamp: 2026-12-15T04:28:22+07:00 (Asia/Jakarta).
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS; 64/64 manifest entries verified in Run 193 and archive re-opened for this run.
- Repository: `aryaandrayugabali01-hue/bin`; current main `38c5998dcdb11eb49f3b150d4f19836ef637239c`; audit branch `audit/gate0-v11`, starting head `7818a7f520446b03f158e010ae70c2d3edd51d52`.
- Source blobs: `src/ui.js` `44be5c618e1bd45d0c40200d2b570fd1f4a5e20a` (5,155 lines); `src/index.js` `7223896e43dfb229afc0d0d1e7d84a41874dbd18`; `src/market-data.js` `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `tests/member-koin-ui.test.mjs` `0194e9b862c32e8af0ddf1705c0cc20e15d99b6f` (320 lines, 25 test cases); `package.json` scripts inspected.
- Production Worker: `biner`, version number 79, version ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`, deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`, 100% traffic; deployment created `2026-12-14T18:08:22.110488Z`.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; 22 applied migrations; 19 application tables plus internal `_cf_KV`; SELECT-only catalog/count checks returned `rows_written=0`; `changed_db=false`.

## 1. Nine primary artboards

The nine Member artboards are SPA state keys, not independent HTTP URL routes. They are selected by the `views` map in `render()` at `src/ui.js:5043`.

| Artboard | SPA state key | Renderer / source lines | Actual source/data behavior | Status |
|---|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()`, 4802–4815 | Greeting reads `state.user.display_name`; total/available/reserved Koin, activity, counts, and quotes are literal unavailable placeholders; five quote symbols are local constants. | Renderer present; no Koin data hook. |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()`, 4816–4855 | Six hard-coded symbols; five duration controls; wager/direction are local state; chart, quote, balance, multiplier, and potential result are placeholders. | Renderer present; required four reference symbols and feed wiring absent. |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()`, 4917–4920 | Static panel/empty content; no active-round fetch or recovery state. | Visual placeholder only. |
| 04 Log Ronde | `results` | `memberKoinLogView()`, 4921–4940 | Local Games/Top Up tab, date filters, and all/profit/loss filters; no round or ledger history fetch. | Visual/local state only; Top Up tab is interactive. |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()`, 4953–4964 | Period selector is local; metrics/charts remain placeholders. | Visual/local state only. |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()`, 4965–4969 | Static balance/summary/ledger placeholders; no Koin API. | Visual placeholder only. |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView()`, 4976–4993 | Uses authenticated user display data and links to existing account/security subpages. | Existing account source is reused; no effective Koin policy data. |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()`, 5022–5030 | Uses existing notification list and local all/round/system filters; list/read integration belongs to existing notifications service. | Existing API-backed area; no notification-detail renderer. |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()`, 5031–5042 | FAQ copy and search are static/local; no help API. | Renderer present; content includes current Arena preview-only limitation. |

## 2. Fourteen derived states

The package register is `09_MOCKUP_REFERENSI/00_REGISTER_REVISI_ARTBOARD.md`. Current source comparison:

| Artboard | State | Current implementation / source | Result |
|---:|---|---|---|
| 10 | Drawer Navigasi | `globalMenu()` 3919–3924; render/drawer ownership 5043; toggle/close handlers 5064–5065 | Partial. Menu has Home/Arena/Log/Profil and account/security/notification/settings/help; it omits direct Ronde Berjalan, Statistik, and Tas Koin destinations. |
| 11 | Pilih Grafik | `memberKoinAllSymbolsView()` 4856–4866; state key `all-symbols` | Partial. Six legacy symbols, not the required BTC/USDT, ETH/USDT, XAU/USD, EUR/USD set. |
| 12 | Pratinjau/Konfirmasi Ronde | `memberKoinModalHtml('preview')` 4867–4880 | Partial. Preview is a modal overlay and shows no effective winrate percentage/source disclosure. |
| 13 | Konfirmasi Mulai Ronde | `memberKoinConfirmHtml(direction)` 4881–4888; handler 5064 | Mismatch. Direction click removes preview and inserts a second dialog; labels are UP/DOWN; confirmation is disabled. Final ZIP requires NAIK/TURUN and one persistent bottom sheet. |
| 14 | Pemrosesan Ronde | No dedicated renderer/state found in the 9-screen renderer block or render route map. | Missing. |
| 15 | Ronde Berjalan Aktif | `memberKoinRoundsView()` 4917–4920 | Partial placeholder; no active server record or reconnect/recovery UI. |
| 16 | Ronde Selesai | `memberKoinOutcomeModalHtml()` 4889–4913; render trigger 5043 | Partial. Overlay is triggered from client `state.koinLastResult` WIN/LOSS; no Koin result endpoint establishes authority. |
| 17 | Detail Log Ronde | `memberKoinRoundDetailView()` 4941–4946; route `koin-round-detail` | Partial static detail placeholder. |
| 18 | Detail Riwayat Koin | No dedicated renderer or route found. | Missing. |
| 19 | Detail Notifikasi | Notification list exists; no dedicated detail renderer/route found. | Missing. |
| 20 | Sub-Halaman Profil | Account 4994–5002; password 5003–5007; verification 5008–5015; settings 5016–5021 | Partial; account/security subpages exist but no Koin policy snapshot or effective winrate context. |
| 21 | Konfirmasi Keluar | `memberKoinLogoutConfirmHtml()` 4914–4916; logout handler 5065 | Present as local confirmation before the existing logout API. |
| 22 | Empty States | `memberKoinEmptyState()` 4798–4801 | Partial generic empty component; no per-resource loading/error/retry state for Koin data. |
| 23 | Top Up Placeholder | `memberKoinTopUpDetailView()` 4947–4952; route `koin-topup-detail` | Mismatch. A clickable Log tab and dedicated detail route exist; final contract is only disabled “Segera Hadir”, with no detail page or action. |

Current parity: 11/14 state areas have some related renderer; processing, coin-history detail, and notification detail are missing. Several existing renderers violate the final flow contract. This is not functional acceptance.

## 3. Navigation and ownership

- Shared bottom-nav markup: `src/ui.js:3780–3783`; current order is Home → Arena → Log → Profil. Required order is Beranda → Log → Arena → Profil.
- Active-tab calculation: `memberNavTarget()` around `src/ui.js:4776–4786`; main state keys are mapped to tabs. Current code additionally highlights round/top-up detail as Log and account/password/verification/settings subpages as Profil. Required secondary/detail screens must not highlight a tab.
- Drawer: `globalMenu()` 3919–3924; menu panel is populated by `render()` 5043; state is `state.globalMenuOpen`; open/close, outside-click, Escape and `data-global-nav` handlers are around 5064–5065.
- Back navigation: `memberBack()` and fallback route map around 4760–4775; state is kept in `state.memberBackStack`.
- The shell, global header, drawer, bottom navigation, public landing, authentication, Member, Admin and Owner renderers share `src/ui.js`. Any future source change requires an explicit public/auth/Admin/Owner impact check. Koin-specific page styles are applied to Member state; later overrides use `body.user-portal-active`.

## 4. Data hooks, cache, and error states

- Member refresh: `refresh()` at `src/ui.js:4044–4065`. For an authenticated Member it clears legacy wallet/transaction/position arrays and runs only `api('/api/notifications')` and `api('/api/auth/me')` via `Promise.allSettled`.
- No Member Koin endpoint is called for balance, reservation, active rounds, round history, round detail, result/settlement, statistics, coin ledger, effective winrate, policy snapshot, or batch quota.
- Public market task in `refresh()` runs only when `state.user` is absent; authenticated Member Koin Arena does not consume that market task. Legacy trade pages call `loadTradeMarket()`, not the Koin Arena.
- Notification polling uses the existing notifications flow (30-second interval is recorded in the API inventory); notification failure can populate `state.notificationsError`. Profile/auth requests use existing shared API/toast errors.
- Koin Home/Arena/Rounds/Log/Stats/Bag/Help have static placeholders and no API-specific loading, error, retry, stale, or recovery states. No client cache for Koin data exists because there is no Koin fetch.
- Existing API-backed profile/password and notification functions are not evidence of Koin balance/round ownership.

## 5. CSS dependencies and responsive rules

- `src/ui.js` contains 129 unique class selectors across `biner-koin*`, `biner-home*`, `biner-arena-v11*`, `biner-log-v11*`, and `biner-profile-v11*` groups.
- Base Koin layout/modal styles: `src/ui.js:3226–3313`.
- Member-scoped theme and layout overrides begin around `src/ui.js:3401`; Arena-specific responsive layout is around `3552–3606`.
- Responsive breakpoints in the Koin block include max-width 760px, max-width 390px, 391–430px, and min-width 761px. Existing styles do not by themselves prove screenshot acceptance at 360/390/430/desktop.
- Bottom navigation has a four-column CSS grid, but markup order remains Home/Arena/Log/Profil.
- The stylesheet is embedded in the shared UI source, so future CSS changes must be checked against public/auth/Admin/Owner screenshots even where selectors are role-scoped.

## 6. Existing tests and limitations

- `tests/member-koin-ui.test.mjs`: 25 test cases / 320 lines; tests are source-string/markup assertions, not a browser end-to-end suite and not a measured coverage report.
- Current tests assert several legacy choices that conflict with final ZIP: six symbols, separate UP/DOWN confirmation dialogs, clickable Top Up detail, and Home/Arena/Log/Profil navigation order.
- Test names include “UP and DOWN open accessible confirmation dialogs”, “Member Log mirrors … Games and Top Up tabs”, and “Official … bottom navigation uses Home, Arena, Log, Profil order”. A green result for these tests is not proof of final ZIP acceptance.
- `package.json` scripts include `source:pack`, `source:restore`, `dev`, `deploy`, `db:local`, `db:remote`, `test`, and `check`. There is no dedicated `lint`, `build`, `typecheck`, or coverage script. `npm test` uses Node's built-in test runner; `npm run check` runs `node --check` on `src/index.js` and `src/ui.js`.

## 7. Current acceptance decision

- Nine renderer functions exist, but the Member data-dependent screens are not connected to Koin data.
- 14-state visual parity is partial with three states missing and several flow mismatches.
- Three Admin Winrate artboards are not implemented: only one disabled static Winrate panel exists; Per User and Audit Log screens are absent.
- Frontend mapping is now source-backed for the current main commit. Functional frontend acceptance remains NO-GO; no functional round/ledger/schema work is authorized by this mapping.
- No source code, public/auth page, Worker, D1, balance, ledger, round, settlement, user, session, or secret was changed in this run.
