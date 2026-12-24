# Frontend Route Map — BINER v1.1 Gate 0

**Source baseline:** main `242fe22363af465aa926dbb27acfd1e89f68d711`  
**Primary source:** `src/ui.js` (blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`)  
**Worker entry:** `src/index.js`  
**CSS ownership:** inline styles in `src/ui.js`; no separate Member stylesheet was identified.

## 1. Nine required Member artboards

| Artboard | Current state/route key | Current renderer | Data source / API | Loading, error, empty state | Gate 0 finding |
|---|---|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()` | `loadMemberKoinData()`: `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds`; ledger optional | Empty round card; shared `koinError`; Promise.allSettled | Renderer exists; production Koin account/policy data absent |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()` | Local four-symbol list; policy/account state; no Koin market-feed request identified | Symbol-empty state; disabled start when policy/account unavailable | Four canonical symbols shown; live reference chart is placeholder |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()` | `state.koinRounds`, `state.koinAccount` from Koin APIs | Empty active-round state | Route key is legacy-named `contracts`; no production rounds exist |
| 04 Log Ronde | `results` | `memberKoinLogView()` | `state.koinRounds`, `state.koinAccount` | Empty completed-round state; date/result filters | Includes a Top Up tab whose content is disabled “Segera Hadir”; no active top-up action in this view |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()` | Local aggregation of settled rounds | Empty period state | Statistics are derived from the currently loaded round set |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()` | `/api/koin/account`, `/api/koin/ledger` | Empty ledger state; unprovisioned account state | UI copy says balance is calculated from ledger, but backend `accountSummary()` reads materialized `koin_accounts` |
| 07 Profil & Keamanan | `profile` plus `account-settings`, `koin-password`, `koin-verification`, `koin-settings` | `memberKoinProfileView()` and secondary renderers | `/api/auth/me`, `PATCH /api/profile`, `POST /api/profile/password` | Auth/session failure and form validation | Route ownership is in shared UI |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()` | `GET/POST /api/notifications`; polling in UI | Empty notification state and unread count | User-scoped query uses session-derived user ID |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()` | Static FAQ content | Search-empty state | No backend dependency identified |

## 2. Secondary states

Source includes these secondary route keys: `all-symbols`, `koin-round-detail`, `koin-ledger-detail`, `koin-notification-detail`, `account-settings`, `koin-password`, `koin-verification`, and `koin-settings`. Modal states include preview/confirmation, terminal result, and logout confirmation. The exact mapping of all 14 approved derived states to the ZIP mockups is **BELUM DIKETAHUI** and must be checked against all 26 mockups before acceptance.

## 3. Navigation ownership and current gaps

- Shared bottom navigation is in `src/ui.js`, with current order Home → Arena → Log → Profil.
- Required order is Beranda → Log → Arena → Profil. Current middle tabs are reversed.
- `memberNavTarget()` maps secondary routes to parent tabs; the current implementation can keep a parent tab highlighted on a secondary screen. Required behavior is no highlighted tab on secondary screens.
- Member drawer is `globalMenu()`; its Member links include Home, Arena, Log, Profil, Data Akun, Ubah Kata Sandi, Verifikasi, Notifikasi, Pengaturan, and Bantuan.
- `memberNavigate()` owns back-stack behavior; `memberBack()` owns secondary navigation fallback.
- Preview and confirmation use `memberKoinModalHtml()` / `memberKoinConfirmHtml()`; direction selection replaces the same backdrop. Exact mobile bottom-sheet geometry still requires screenshot/viewport verification.

## 4. Data fetching and polling

- `loadMemberKoinData()` uses `Promise.allSettled` for policy, account, rounds, and optional ledger.
- `updateMemberKoinPolling()` polls every 2 seconds while a round is active and every 30 seconds otherwise.
- Notification polling is in `pollUserNotifications()`.
- No client-side market cache for the Koin symbol list was identified; the current Koin arena displays “Market Reference belum tersedia”.
- Shared API helper and state are embedded in `src/ui.js`.

## 5. Existing tests

Relevant source-level test files present in the repository/QA branches include `member-koin-ui.test.mjs`, `member-koin-noncash-ui.test.mjs`, `user-navigation.test.mjs`, `user-runtime.test.mjs`, and `notifications-runtime.test.mjs`. Per-artboard test coverage and viewport acceptance are **BELUM DIKETAHUI**.

## 6. Shared/legacy UI risk

`src/ui.js` also contains legacy wallet, deposit, withdrawal, exchange, and trading renderers with Rp/IDR and “DATA CONTOH” strings. The current Member drawer lists only the Koin navigation, but full direct-route reachability and absence of legacy UI in all Member states have not been browser-tested. The shared file also owns public/auth rendering; no changes are approved before public baseline capture.


## Run 462 deployed-v89 correction

The production Worker v89 UI source is commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f (src/ui.js blob 851cf271f31aa8fbd5b17cbb80eb60ef197c5c65), not the current main UI blob bb73f7d4692acde9a56854ede8ba950310c8e3b9.

- Production v89 Arena lists six legacy symbols: XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc and XAGUSD.vxc. Current main has the four canonical symbols.
- Production v89 chart values are placeholders; no live Koin Market Reference feed is loaded.
- Production v89 Log has a clickable “Pratinjau Detail Top Up” action, and the Member route allowlist/render map includes koin-topup-detail. That page is a visual detail preview, not an inert disabled “Segera Hadir” control. No Top Up/payment API call is made by this UI.
- Current main Log renders a disabled “Segera Hadir” button and does not expose the clickable detail action.
- Shared src/ui.js still contains legacy wallet/IDR/DATA CONTOH templates for non-Koin routes. The Member route guard and renderer override are source-visible; browser verification of every direct/secondary route remains BELUM DIKETAHUI.

The table above describes current main renderers; the deployed-v89 differences listed here must be used for production baseline and release parity.

## Run 464 deployed-v89 Member route parity finding — 2026-12-24

Production v89 source is mapped to GitHub commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, `src/ui.js` blob `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65`.

Two Member-specific deviations are source-proven:
1. `render()` allows `koin-topup-detail` for a logged-in Member and maps it to `memberKoinTopUpDetailView`. `memberKoinLogView()` renders a clickable `data-koin-log-detail="topup"` control, and the click handler calls `memberNavigate('koin-topup-detail')`. This exposes a Top Up detail page rather than only the approved inert disabled placeholder.
2. `memberKoinHomeView()` uses five legacy symbols (`XAUUSD.vxc`, `BTCUSD.vxc`, `EURUSD.vxc`, `XAGUSD.vxc`, `ETHUSD.vxc`) instead of the four canonical visual references (`BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`).

Current main `src/ui.js` has removed `koin-topup-detail`, `memberKoinTopUpDetailView`, and `data-koin-log-detail`; its active Member view uses the four canonical symbols and a disabled `Segera Hadir` button. `tests/product-contract-reconciliation.test.mjs` asserts these route-removal and active-view invariants. This is a code parity fix in main, not yet present in deployed Worker v89.

Release impact: production Member UI parity is NO-GO until a reviewed and approved deployment candidate proves the inert Top Up route and canonical symbol list while preserving the frozen public/auth blocks.

## Run 464 candidate/production route reconciliation

Production v89 `src/ui.js` still exposes the clickable Top Up detail route and five legacy `.vxc` symbols (see deployed-v89 source proof above). Current main removes the detail route and displays the four canonical symbols. PR #166 reintroduces a QRIS Top Up form, invoice/detail controls and 12-symbol market catalog, which conflicts with the current BOS authority; PR #166 remains Draft and must not be merged or deployed until reconciled.


## Run 466 — Member route reachability and Arena interaction audit — 2026-12-24T08:56:18+07:00

Current-main source evidence (`src/ui.js`, blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`):

- `memberNavTarget()` at line 4867 returns a selected bottom-nav target only for `home`, `arena`, `results`, and `profile`; secondary screens such as `contracts`, `profit`, `sim-wallet`, `messages`, `help` and detail screens return an empty target. Profile settings subroutes map back to Profile.
- `render()` at line 5356 applies the Member page allowlist and replaces the legacy `contracts/results/profit/sim-wallet/help/profile/messages` view functions with the Koin Member views for an authenticated Member. The active Koin view functions contain no Rp, IDR or DATA CONTOH output. Legacy IDR/fixture renderers remain elsewhere in the shared file, but the source-level Member renderer does not select them. Browser-level direct/secondary-route smoke remains pending.
- The Member Log view at lines 5165–5182 exposes a Top Up tab that only shows the disabled “Segera Hadir” placeholder; this view has no active Top Up API call. Production v89 still has the older clickable Top Up detail route, as recorded in the existing production comparison.
- Arena preview and confirm are rendered by the same `memberKoinConfirmHtml()` sheet: `memberKoinModalHtml('preview')` returns that same sheet. However, the click handler at line 5372 does not clear `state.koinPreviewDirection` when opening PRATINJAU or closing Batal. After a previous NAIK/TURUN selection, PRATINJAU can reopen with the stale direction selected. This violates the requirement that PRATINJAU always opens without a direction.
- The same sheet leaves Batal and the direction selectors enabled while `state.koinBusy` is true. Batal can therefore close the sheet after the request has been sent, and direction can be changed while the request is in flight. These controls need a post-submit locked state in a later approved implementation phase.
- `memberKoinConfirmHtml()` at lines 5117–5126 displays the effective percentage and GLOBAL/PER USER source, but its disclosure copy is shorter than the exact BOS-required sentence. See OUTCOME_ADMIN_AUDIT.md.

No frontend source was changed during Gate 0. The above are source-level findings; browser interaction tests and screenshots at 360/390/430 remain pending.
