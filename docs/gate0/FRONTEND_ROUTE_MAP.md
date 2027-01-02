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

- Shared bottom navigation markup is in `src/ui.js` lines 3797–3801; actual order is Home → Arena → Log → Profil. Required order is Beranda → Log → Arena → Profil, so the middle tabs are reversed.
- `memberNavTarget()` maps `all-symbols` to Arena, `koin-round-detail` to Log, and account/password/verification/settings subpages to Profil. These secondary/detail states keep a parent tab highlighted; other secondary states return an empty target. This is not fully compliant with the no-highlight rule for secondary/detail screens.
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


### Run 470 — Member page-state and navigation evidence

The authenticated Member area is rendered by `render()` in `src/ui.js` when `state.user.role==='user'` and `state.portal==='user'`. The nine artboards map to internal `state.page` values and view functions:

| Artboard | Internal page state | Rendered view |
|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView` |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView` |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView` |
| 04 Log Ronde | `results` | `memberKoinLogView` |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView` |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView` |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView`; secondary account/security pages use `account-settings`, `koin-password`, `koin-verification`, `koin-settings` |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView` |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView` |

These are SPA state routes, not independently addressable URL paths: `memberNavigate()` changes `state.page` and back-stack state without updating pathname. Direct deep-link/reload behavior for each artboard is therefore BELUM DIKETAHUI. Shared shell and bottom navigation are owned by `src/ui.js`; the exact data refresh implementation is `loadMemberKoinData()`.

The bottom navigation markup order is Home → Arena → Log → Profil. `memberNavTarget()` maps only home/arena/results/profile to active tabs; secondary page states return an empty active target. This matches the required active-tab behavior. The authenticated Member render allowlist excludes legacy `transactions`, `deposit`, `exchange`, `withdraw`, `trade` and `legacy-trade` views. Legacy templates containing Rp/IDR and DATA CONTOH remain in the shared UI source for other/public legacy routes, but normal authenticated Member rendering resets those page states to `home`; browser proof remains pending.

Top Up appears only as the Log tab's inert “Top Up Segera Hadir” placeholder with a disabled button; no Top Up API or modal is invoked from that tab.

**UI acceptance gaps identified (not changed before Gate 0 GO):**
1. `data-koin-preview` passes the persisted `state.koinPreviewDirection` into `memberKoinConfirmHtml()`; the close/Batal handler removes the modal but does not clear the direction. After a previous NAIK/TURUN selection, a later PRATINJAU can reopen with the old direction selected instead of blank.
2. The confirmation disclosure currently says “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” The required BOS wording about Admin-configured simulation and effective `[value]% ([GLOBAL/PER USER])` is not present verbatim, although effective winrate and source are shown in a separate field.
3. Member Market Reference values and chart remain placeholders; see MARKET_REFERENCE_AUDIT.md.

All nine artboards are represented in the view map; exact per-artboard CSS ownership, loading/error/empty test coverage and 14 derived-state/mockup parity remain to be fully evidenced.


### Run 470 supplement — Admin Winrate screens and inert Top Up

The Admin console in `src/ui.js` uses `adminView()` with tabs `dashboard`, `users`, `winrate`, and `audit-log`. The Winrate tab contains both Global and Per User sliders plus two policy-history tables; the Audit tab is a generic Admin audit table. This is not yet a one-to-one three-screen implementation of artboards 24/25/26.

Verified Admin UI behavior:
- Target sliders accept 0–100 with step 0.01.
- The UI submits `targetWinrate` and a fixed hidden reason; it does not expose a reason editor, `effectiveAt`, `expiresAt`, or an explicit disable-override action.
- The backend `insertPolicy()` supports `enabled=false`, `effectiveAt`, `expiresAt`, and reason; those controls are not exposed by this UI.
- `adminView()` fetches `koinOverview.control` but does not render `control.paused`; no Admin Winrate pause control is present in the UI.
- The separate Owner `/api/owner/system` pause is application-wide and is not a substitute for the Admin Global Koin policy pause.
- Top Up appears in the Member Log tab as an inert “Top Up Segera Hadir” panel; its action button is disabled and the Member Koin view block contains no payment/QRIS/Dipay/invoice/checkout calls.
- A source scan of the Member Koin view block found no `Rp`, `IDR`, or `DATA CONTOH` labels. Legacy finance strings remain in shared UI source outside the authenticated Member render allowlist.



### Run 470 supplement — 14 derived-state mapping from ZIP matrix

| ZIP artboard | Source implementation | Evidence / gap |
|---|---|---|
| 10 Drawer menu | `globalMenu()`, `state.globalMenuOpen`, `data-global-nav` | Member links include Home, Arena, Log, Profil, Data Akun, Password, Verifikasi, Notifikasi, Pengaturan, Bantuan |
| 11 Symbol picker | `memberKoinModalHtml('stage')`, `memberKoinAllSymbolsView` | Four approved symbols shown; market values remain placeholders |
| 12 Preview/Confirm | `memberKoinConfirmHtml()` | One shared preview/confirm sheet; direction may persist after Batal (gap above) |
| 13 Submit loading | `state.koinBusy`, confirm button disabled state | Button shows Memproses; no separate screen |
| 14 Round processing / technical state | `submitMemberKoinRound()`, `state.koinBusy`, `state.koinError`, idempotency state in sessionStorage | No dedicated persistent pending/reconnect/reconciliation screen; recovery state parity remains BELUM DIKETAHUI |
| 15 Active round | `memberKoinRoundsView()`, `memberKoinRoundCard()` | Filters only `status==='RUNNING'`; card has duration but no countdown/remaining-time field |
| 16 Outcome | `memberKoinOutcomeModalHtml()` | Visible MENANG/KALAH; internal WIN/LOSS presentation keys |
| 17 Round detail | `memberKoinRoundDetailView()` | Detail view exists; server/API field parity still requires tests |
| 18 Ledger detail | `memberKoinLedgerDetailView()` | Detail view exists; account-owner isolation remains Gate 0 critical |
| 19 Notification detail | `memberKoinNotificationDetailView()` | Detail view exists; server ownership remains Gate 0 critical |
| 20 Profile subpages | `memberKoinAccountView()`, `memberKoinPasswordView()`, `memberKoinVerificationView()`, `memberKoinSettingsView()` | Account/password/verification/settings present; device/session management and persisted preference controls are not evidenced |
| 21 Logout confirmation | `memberKoinLogoutConfirmHtml()` | Confirmation modal exists |
| 22 Empty states | `memberKoinEmptyState()` and per-view empty branches | Shared empty-state helper exists |
| 23 Top Up placeholder | `memberKoinLogView()` | Top Up tab opens inert placeholder; action button is disabled; no payment API call in Member Koin view |

Additional technical-state defect: `memberKoinRoundCard()` maps any non-RUNNING result without MENANG/KALAH to “SELESAI”; `memberKoinRoundsView()` only lists RUNNING rounds. PENDING/PROCESSING/RECONCILIATION records could therefore be hidden or mislabeled rather than shown as technical states. This requires regression and recovery-state implementation after Gate 0 GO.

## Run 474 — deployed-v89 Top Up UI parity

- Deployed Worker v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` renders a Member Log Top Up tab with an active `Pratinjau Detail Top Up` button. The click handler navigates to `koin-topup-detail`, which renders a detail page. This violates the locked requirement that Top Up be only an inert disabled `Segera Hadir` placeholder with no modal/detail navigation.
- The same deployed v89 source contains legacy deposit/withdraw/exchange views in the bundle, but the authenticated Member page allow-list excludes those routes; the early API guard separately rejects the legacy financial APIs with 410.
- Current main / PR #170 candidate has regression coverage in `tests/member-koin-noncash-ui.test.mjs` and `tests/member-koin-ui.test.mjs`: Top Up must render a disabled `Segera Hadir` button, and `koin-topup-detail`, `memberKoinTopUpDetailView`, and `data-koin-log-detail` must be absent. Exact-head CI passed these tests.
- Production remains on v89, so the current-main inert placeholder is not yet live. No production deployment was made.


## Run 476 — current-main frontend artboard audit — 2026-12-24T16:31:09+07:00

- Reopened the exact Library ZIP and verified SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity passed.
- Current main `242fe22363af465aa926dbb27acfd1e89f68d711`; `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`; `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`.
- Nine primary Member renderers and all fourteen derived-state source functions are mapped in [Run 476 evidence](evidence/run476-frontend-artboard-audit-20261224.md).
- Three Admin Winrate mockups are not three separate screens in current main: Global and Per User share one Winrate panel; the Audit tab is generic Admin audit, not the dedicated policy audit view. Pause, effective scheduling, expiry/disable and editable reason controls are absent from this UI.
- Bottom navigation source order is Home → Arena → Log → Profil, and current tests assert that order. Locked order is Beranda → Log → Arena → Profil. `memberNavTarget()` also maps round detail and all-symbols/profile subpages to parent tabs.
- Existing source-level UI test inventory: five inspected suites, 50 test declarations. Browser/screenshot acceptance at 360/390/430/desktop remains BELUM DIKETAHUI.
- No frontend code changed. Gate 0 remains NO-GO.


## Run 476 — visual mockup comparison and public-baseline reachability

The exact package mockup overview images were opened and visually inspected:

| Reference | SHA-256 |
|---|---|
| `09_MOCKUP_REFERENSI/00_Overview_9_Layar_Utama.png` | `6359bd777fe47a180516fa80064d14a161bd888bcfc611b8dc687f164e945868` |
| `09_MOCKUP_REFERENSI/00_Overview_14_State_Turunan.png` | `99b1fbeb5264852ef095b6050caacabd5a9628df8d6c728dd996144fb3c40893` |
| `09_MOCKUP_REFERENSI/00_Overview_3_Admin_Winrate.png` | `8b23abc4c2c1178f5dfe35c846b88ee02be9d934b27c0ebc6b6b3bfc6905ca9d` |

Visual comparison confirms the mockup bottom navigation is **Beranda → Log → Arena → Profil**. The current-main source is **Home → Arena → Log → Profil**. The 03 Ronde Berjalan mockup displays active-round countdown cards; current `memberKoinRoundCard()` has no countdown field. The three Admin mockups are distinct Global, Per User and Audit Log screens; current source consolidates Global/Per User and does not wire the dedicated Koin policy audit view.

These hashes identify ZIP reference mockups only. They are not production/browser screenshots and do not close the public visual baseline.


## Run 477 — source-line, CSS and test-coverage supplement

Current-main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9` is 5,520 lines. Exact source ownership for the nine artboards and fourteen derived states, SPA route keys, loader/polling, CSS ranges, test declarations and remaining UI gaps is recorded in [Run 477 evidence](evidence/run477-frontend-source-coverage-d1-public-recheck-20261224.md).

The 64 direct test declarations counted across eight Member/Admin/product-contract suites are inventory only, not browser acceptance. Current-main test gaps include old Home → Arena → Log order, a stale unconfigured-Global expectation, no mainline `member-koin-noncash-ui.test.mjs`, and no 360/390/430/desktop screenshot acceptance. The Admin mockups remain one combined Winrate panel plus generic Audit; policy pause/schedule/expiry/disable/reason controls are not exposed. Gate 0 UI acceptance remains **PARTIAL / NO-GO**.


## Run 481 — current-main versus deployed v89 Member UI parity

Current main source:
- `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9` contains the v1.1 Member-specific Home/Arena/Log functions. The Member Arena list uses exactly BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; its chart explicitly says the visual feed is not connected and prices do not determine outcomes.
- The Member Log Top Up state is an inert disabled “Segera Hadir” button. The Member-specific section has no Rupiah amount or DATA CONTOH rows; older legacy/prototype functions still exist elsewhere in the same shared file and remain subject to render-allowlist regression proof.
- Current main Koin engine source is separately mapped in OUTCOME_ADMIN_AUDIT.

Deployed v89 bundle (direct Cloudflare content read; SHA-256 recorded in GATE0_BASELINE):
- The deployed Member Arena still lists XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc and XAGUSD.vxc rather than the four approved symbols.
- The deployed Member Log exposes a “Pratinjau Detail Top Up” button, routes to `koin-topup-detail`, and renders a dedicated Top Up detail view. This violates the approved inert-disabled placeholder contract.
- Legacy finance strings and old trade routes are present in the deployed bundle; authenticated Member route isolation must be verified against the deployed artifact, not inferred from current main.

Production v89 therefore does not match the current-main Member UI contract. No production deployment or public/auth page change occurred. Gate 0 remains NO-GO.

## Run 482 — Arena preview/confirm source acceptance recheck — 2026-12-24

Current-main source identity: `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.

- `memberKoinModalHtml('preview')` at lines 5111–5115 passes `state.koinPreviewDirection || ''` into the confirmation renderer. The preview therefore inherits a previous direction if that state was not cleared.
- `memberKoinConfirmHtml()` at lines 5117–5127 renders the policy value separately, but its disclosure at line 5126 does not contain the required exact text with effective percentage and GLOBAL/PER USER source.
- The delegated click handler at line 5372 sets `state.koinPreviewDirection` and immediately opens the confirmation overlay when NAIK/TURUN is clicked. The same handler closes the overlay by removing its DOM node only; it does not clear `state.koinPreviewDirection`. The next PRATINJAU can therefore reopen with the previous direction.
- Only `data-koin-round-confirm` calls `submitMemberKoinRound()`; opening preview and selecting direction do not submit a round.
- `tests/member-koin-ui.test.mjs` lines 80–103 and 216–229 cover the confirmation dialog and non-mutating preview, but do not assert direction reset on Batal or the verbatim disclosure sentence.
- The Member-renderer test at lines 29–48 checks that the nine Koin pages do not render legacy IDR/Rp/DATA CONTOH content; Top Up disabled placeholder is checked at lines 157–182. Legacy prototype strings remain elsewhere in the shared `src/ui.js`, so the authenticated render allow-list remains part of the acceptance proof.

This is a confirmed UI acceptance gap, not a production runtime change. It is recorded for the post-Gate-0 UI phase; no code was changed. Gate 0 remains NO-GO.


## Run 484 — Live source, Worker, D1, and Arena regression recheck (2026-12-25)

Current main `src/ui.js` evidence: Arena asset selection and confirmation sheet exist, but preview previously reused `state.koinPreviewDirection` and Batal only removed the DOM sheet. Confirmation disclosure was shorter than the exact approved sentence. QA-only correction is on PR #171: preview resets direction, Batal clears it, close is blocked after a potentially accepted idempotent request, exact disclosure includes effective Winrate and GLOBAL/PER USER, and logout resets the in-memory lock. PR #171 remains Draft and CI is pending; this fix is not in main or production.


## Run 484 follow-up — PR #171 CI result

PR #171 head `bac86f68f18ff92a20111ab383a43f51368b5d12` passed CI run `51634650716`: validate PASS, production deploy SKIPPED. The tested changes remain on the QA branch and are not part of main or production.


## Run 487 - complete artboard and derived-state coverage (2026-12-25)

Source identity checked against main commit `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`; `src/ui.js` blob remains `bb73f7d4692acde9a56854ede8ba950310c8e3b9`. Full 9-artboard, 14-state and 3-Admin mapping, including data APIs, loading/error/empty states, CSS ownership, navigation, test inventory and remaining gaps, is persisted in [Run 487 evidence](evidence/run487-frontend-artboard-state-coverage-20261225.md).

Confirmed source/test gaps:
- Bottom navigation and tests assert Home -> Arena -> Log -> Profil; accepted order is Beranda -> Log -> Arena -> Profil.
- Some secondary/detail route keys still map to parent bottom tabs.
- Arena search input `data-koin-symbol-search` is not handled by the inspected input listeners; the picker and all-symbol search are handled.
- Active rounds have no countdown and technical states are hidden/mapped to SELESAI.
- Preview direction is not reset by Batal; exact disclosure is missing; close/Batal remain active during submit. PR #171 is QA-only/unmerged.
- Admin Global/Per User are combined in one panel; generic Audit is not the dedicated policy audit screen. Pause, schedule, expiry/disable and editable reason controls are absent.
- No per-artboard browser/viewport acceptance is evidenced. All Member CSS remains inline in `src/ui.js`.

The old mockup's BATCH_QUOTA control is superseded by the BOS PROBABILITY-only amendment. Do not restore it.

### Run 487 14-state implementation map

| Artboard | Source | Gate 0 result |
|---|---|---|
| 10 Drawer | `globalMenu()`, `globalMenuOpen`, `data-global-nav` | Source/tests exist; browser focus and all viewport behavior unknown |
| 11 Choose graph | `memberKoinModalHtml('stage')`, `memberKoinAllSymbolsView()` | Four symbols and picker searches; no market values/provider |
| 12 Preview | `memberKoinConfirmHtml()` | One sheet; Batal does not clear direction; disclosure text mismatch |
| 13 Confirm | Same sheet, `data-koin-round-confirm` | One submit action; in-flight close/cancel lock missing |
| 14 Processing | `submitMemberKoinRound()` | Idempotency key/payload reuse; no persistent technical recovery view |
| 15 Active | `memberKoinRoundsView()`, `memberKoinRoundCard()` | RUNNING only; no countdown; unknown state maps to SELESAI |
| 16 Result | `memberKoinOutcomeRecord()`, result overlay | MENANG/KALAH only; UI recovery acceptance incomplete |
| 17 Round detail | `openMemberKoinRound()` | GET by round ID; ownership still requires full A/B coverage |
| 18 Ledger detail | `openMemberKoinLedgerItem()` | Local 100-row list only; no by-ID fetch |
| 19 Notification detail | `openMemberKoinNotification()` | Local inbox plus POST read; foreign-ID 404 test exists |
| 20 Profile subpages | Account/password/verification/settings renderers | Profile/password APIs; remaining persistence/device controls unknown |
| 21 Logout | Logout confirmation renderer and POST endpoint | Explicit confirmation test exists |
| 22 Empty states | `memberKoinEmptyState()` and view branches | Shared helper; loading/error treatment not consistent per artboard |
| 23 Top Up | Log Top Up tab | Disabled Segera Hadir only; no active action |

### Run 487 Admin artboard map

- Artboard 24 Global: one Winrate panel with Global slider and policy history; no Global pause/schedule/expiry/reason editor.
- Artboard 25 Per User: same panel with verified Member selector and slider; no explicit override disable/expiry.
- Artboard 26 Audit: generic Admin audit table; policy history is embedded in the Winrate panel, not a separate policy audit screen.
- The current UI is PROBABILITY-only. The legacy mockup's BATCH_QUOTA controls are withdrawn by the BOS amendment and must be excluded from acceptance.



## Run 499 — candidate Member/Admin UI source map addendum

- Arena preview and direction controls share one modal; only the final confirm handler calls `POST /api/koin/rounds`.
- The preview-close handler removes the overlay but does not clear `state.koinPreviewDirection`. A subsequent PRATINJAU uses the previous direction, contrary to the required no-direction initial state.
- The preview copy is not the exact approved disclosure string. Effective winrate/source are displayed in a separate summary field.
- Round cards currently render unknown non-running, non-MENANG/KALAH states as `SELESAI`; technical states must remain technical and recover from server records.
- Admin Winrate UI has Global/Per User sliders and history. UI does not expose schedule, expiry/disable, or Admin pause/resume even though backend supports those fields/actions.
- Top Up appears only as disabled “Segera Hadir” placeholder in Member Log.
- Source/test refs: candidate `src/ui.js` lines 4955–4960, 5003, 5117, 5131, 5181, 5522; `tests/member-koin-ui.test.mjs` does not cover the stale-direction, exact-disclosure, or unknown-status cases.


## Run 503 — authenticated Member route and fixture residue recheck

Current-main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`:
- `memberNavigate()` at line 4837 maps `trade` to `arena` for authenticated Member accounts.
- `render()` at line 5351 applies the Member route allowlist and replaces the generic `homeView` with `memberKoinHomeView` for `role=user` in the Member portal.
- Legacy generic `homeView` / `tradeView` code around lines 3993–4001 and 4249–4252 still contains IDR/Rp and DATA CONTOH fixture strings. Those functions are not selected by the authenticated Member route map. They remain dormant source residue; deployed-v89 visual/runtime exposure is BELUM DIKETAHUI until authenticated screenshots can be captured.
- Admin Winrate remains one UI `winrate` panel containing both Global and Per User sections; the separate three-artboard acceptance is not met. See Run 503 outcome audit.

## Run 503 — deployed v89 Member route map

Read-only Worker v89 script content confirms authenticated Member route composition:
- userArea replaces generic home with memberKoinHomeView and sim-wallet with memberKoinBagView.
- memberNavigate maps requested trade to arena.
- The userArea allowlist excludes trade and legacy-trade.
- Legacy homeView, simWalletView, tradeView and IDR/DATA CONTOH strings remain in the bundle, but these generic functions are not selected by the authenticated Member route map.

This source-level mapping is evidence that normal authenticated Member navigation does not render the legacy IDR/fixture pages. Public route status and screenshot/runtime rendering remain unverified.

## Run 503 — Arena, disclosure and Top Up UI state trace

Deployed v89 script content shows:
- Arena exposes a Pratinjau modal via data-koin-preview and a separate direction-driven confirmation modal via data-koin-direction. Selecting UP/DOWN removes the first modal and inserts memberKoinConfirmHtml; this is a second modal, not the required single combined bottom sheet.
- Both the preview footer's "Konfirmasi & Mulai Ronde" button and the direction confirmation modal's "Konfirmasi" button are disabled. No Member UI request to POST /api/koin/rounds is wired; the Worker API exists but the Member UI cannot start a round.
- Direction labels are UP/DOWN, not the locked NAIK/TURUN labels.
- Preview text says the outcome follows Admin winrate and market is only educational reference, but it does not disclose the effective percentage or GLOBAL/PER_USER source. The exact required disclosure string is absent. Generic closed-loop notice is present.
- Koin Bag has no Top Up action. Top Up detail is a static placeholder saying the transaction is not activated and no invoice/payment/credit is performed. No /api/koin/topup route or data-koin-topup action exists. The exact "Segera Hadir" label is absent.
- These are source-level UI acceptance findings; no Member UI was changed in Gate 0.

## Run 503 — deployed Koin Member data-hook inventory

The deployed v89 bundle exposes synchronous render functions for the nine Member screens and derived pages: memberKoinHomeView, memberKoinArenaView, memberKoinRoundsView, memberKoinLogView, memberKoinStatsView, memberKoinBagView, memberKoinProfileView, memberKoinNotificationsView, memberKoinHelpView, memberKoinRoundDetailView, memberKoinTopUpDetailView, memberKoinPasswordView, memberKoinVerificationView, memberKoinSettingsView and memberKoinAllSymbolsView.

A source scan found no frontend literal api()/fetch() call to /api/koin/*. Koin Home/Arena/Rounds/Log/Stats/Bag/Notifications render static placeholders (— / Belum tersedia / empty states); they are not connected to the Worker Koin account, policy, rounds or ledger endpoints. No Koin-specific loading/error/retry/cache hook was found in these render functions. Profile uses authenticated state.user; Help is static content.

This is a major integration/acceptance gap, not a Gate 0 implementation authorization. Phase 2–4 backend integration remains blocked until Gate 0 GO.

## Run 503 — PR #170 QA candidate frontend comparison

PR #170 candidate branch source src/ui.js blob 9ce373bd431aed24fc84f3548fbb3043ec6fd296 differs materially from deployed v89/current-main:
- Candidate Member UI calls GET /api/koin/policy, /api/koin/account, /api/koin/rounds, /api/koin/ledger and GET round detail; POST /api/koin/rounds is wired through submitMemberKoinRound with idempotency.
- Candidate Arena uses one shared preview/confirm bottom sheet, direction buttons NAIK/TURUN, effective winrate plus source, exact non-cash disclosure and the 1.85x–1.95x total-return explanation.
- Candidate Top Up log tab says "Top Up Segera Hadir" and its button is disabled; no payment/invoice API is called.
- Candidate UI has data/empty/error handling in the Koin loaders. It is not deployed and remains in the Draft PR #170 candidate branch.
- Candidate Admin Winrate remains incomplete: Global and Per User sliders/history are in one panel; schedule, expiry, disable and Global pause/resume controls are absent.


## Run 504 — current-main Member screen and derived-state/API trace (2026-12-25)

Evidence: [Run 504 Member UI/API/state trace](evidence/run504-member-round-ui-state-trace-20261225.md).

Important artifact distinction: deployed Worker v89 is the older static/unwired Member bundle described in Run503. Current GitHub main commit `242fe22363af465aa926dbb27acfd1e89f68d711` has a Koin loader in `src/ui.js` (blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`) and calls GET `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds?status=all`, conditional GET `/api/koin/ledger?limit=100`, and idempotent POST `/api/koin/rounds`. Do not conflate current main with deployed v89.

Current-main route/render mapping:
- `home` → `memberKoinHomeView()` line 5060.
- `arena` → `memberKoinArenaView()` line 5079.
- `contracts` → `memberKoinRoundsView()` line 5158.
- `results` → `memberKoinLogView()` line 5165.
- `profit` → `memberKoinStatsView()` line 5210.
- `sim-wallet` → `memberKoinBagView()` line 5227.
- `profile` → `memberKoinProfileView()` line 5284.
- `messages` → `memberKoinNotificationsView()` line 5330.
- `help` → `memberKoinHelpView()` line 5339.

The full 14-state mapping and three Admin artboard findings are in Run504 evidence. New confirmed current-main gaps:
- Arena's `data-koin-symbol-search` has no listener; All Symbols and modal picker search do.
- Error state is stored globally but visibly rendered only on Home; no common loading indicator is present.
- Unknown round states are mapped to `SELESAI`, and the active list filters only RUNNING.
- Bottom navigation remains Home → Arena → Log → Profil, contrary to Beranda → Log → Arena → Profil.
- Secondary/detail route keys map to parent tabs in `memberNavTarget()`.
- Exact disclosure and in-flight close protection remain absent on current main.
- Three Admin Winrate artboards remain represented by one Winrate panel plus generic Audit.

The current-main Member UI test file contains 28 declarations. PR #170 candidate contains 31 and its exact-head CI #51755738504 passed with deployment skipped; PR #171 CI #51634650716 passed with deployment skipped. Neither PR is merged. Browser/viewport acceptance remains BELUM DIKETAHUI.

## Run 516 — current-main source trace for 9 Member artboards, 14 derived states and 3 Admin Winrate artboards
**Audit timestamp:** 2026-12-26T06:28:38+07:00 (Asia/Jakarta)

### Source/deployment identity
- Current GitHub `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Current-main `src/ui.js` blob: `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.
- Audit branch HEAD before this documentation update: `9f813e90d8bd13c424156a7da8fea897383e9161`.
- The authoritative Library ZIP was re-opened and re-hashed: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -tq` PASS.
- Cloudflare read-only Worker architecture confirms Worker `biner`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100% traffic, custom domain `biner.my.id`, D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, and cron `* * * * *`.
- Cloudflare D1 read-only query shows the last three applied migration names end at `0028_winrate_multiplier_contract.sql`; the query reported `rowsWritten=0`.
- **Important scope:** the source map below describes current GitHub `main`, not the deployed v89 bundle. Existing deployed-v89 source parity findings in earlier runs remain controlling for production acceptance; the Koin Member current-main source map is not evidence that those screens are live in production.

### Shared frontend ownership and routing
- `APP_HTML` and all Member/Admin view renderers are in `src/ui.js`; the file imports `PUBLIC_SHELL_CSS`, brand HTML and public header/footer from `src/public-shell.js` (source line 1). The app's CSS is emitted in the inline `<style>` block in `src/ui.js`; no separate Member CSS file was found.
- Shared design tokens are declared at `src/ui.js` lines 8–25: Deep Navy `#071629`, Surface `#0D223A`, Metallic Blue `#173A5C`, Cyan `#00D5E8`, Orange `#FF6B2C`, Positive `#20B981`, Negative `#EF5B63`.
- Member-specific CSS blocks begin around lines 3225, 3340 and 3555. The modal backdrop at line 3296 uses `align-items:flex-end`, confirming bottom-aligned sheet geometry in CSS. Responsive rules include 360px and 390px breakpoints plus desktop rules from 761px; exact 360/390/430/desktop screenshot acceptance is not evidenced.
- Shared header and bottom navigation are emitted by `APP_HTML` around lines 3797–3801. `globalMenu()` owns the Member drawer at line 3938; `memberBackControl()` owns secondary-page back controls at line 4353; `memberNavigate()`, `memberBack()` and `memberNavTarget()` own the client-side route/back-stack and active-tab mapping at lines 4837–4868.
- Member route keys are in-memory `state.page` values selected by `memberNavigate()`; they are not independent URL paths and the Member route change does not call `history.pushState`. `render()` at line 5351 applies the Member allowlist and renderer map.
- `api()` at line 3817 uses `fetch(..., credentials:'include')`. No GET-response cache layer was found; Koin data is held in in-memory `state`. Idempotency request keys are persisted separately in `sessionStorage`.

### Nine primary Member artboards
| Artboard | Client route key / renderer | Data and controls traced in current main | Loading / error / empty state | Source-level status |
|---|---|---|---|---|
| 01 Beranda Gim | `home` → `memberKoinHomeView()` line 5060 | Uses `state.user`, account, round stats and rounds loaded by `loadMemberKoinData()`; shows Koin totals, available/reserved, daily round metrics, four Market Reference placeholders and recent settled rounds. | Initial shell says `Memuat Biner…`; `koinError` is visibly rendered here; unprovisioned account and no-finished-round copy exist. | Renderer exists; market quotes remain unavailable placeholders. |
| 02 Arena Tantangan | `arena` → `memberKoinArenaView()` line 5079 | Static four-symbol selector; selected symbol, five durations (15s/30s/45s/60s/5m), 100.00–50,000.00 input, NAIK/TURUN, preview and confirmation. `all-symbols` is a secondary route. | Symbol-not-found state exists; chart and quotes say Market Reference unavailable; controls are disabled when policy/account/stake checks fail. | Renderer exists; no Koin Market Reference feed is loaded. The primary `data-koin-symbol-search` input has no matching input listener in the current event handler. |
| 03 Ronde Berjalan | `contracts` → `memberKoinRoundsView()` line 5158 | Filters `state.koinRounds` to `status==='RUNNING'`; round card opens detail. | Empty state routes to Arena. | Renderer exists; technical states such as pending/processing are not included in the active list. |
| 04 Log Ronde | `results` → `memberKoinLogView()` line 5165 | Settled rounds, date-from/date-to, all/MENANG/KALAH filters, Permainan and Top Up tabs. | Empty settled-round state; Top Up tab shows disabled `Segera Hadir`. | Renderer exists; disabled Top Up is in Log, while artboard 23 places its placeholder in Tas Koin. No Top Up API is called by this placeholder. |
| 05 Statistik & Performa | `profit` → `memberKoinStatsView()` line 5210 | Locally aggregates loaded settled rounds for Hari Ini/7 Hari/30 Hari; calculates net, wins, losses, accuracy and average. | Shows `Belum ada data pada periode ini` when the selected window has no settled rounds. | Renderer exists; no separate statistics API or independent chart data source was identified. |
| 06 Tas Koin | `sim-wallet` → `memberKoinBagView()` line 5227 | Reads `state.koinAccount` and `state.koinLedger`; shows total/available/reserved and ledger rows; row opens ledger detail. | Unprovisioned-account and empty-ledger states exist. | Renderer exists; backend account summary is materialized account data per API inventory, despite UI copy saying calculated from ledger. |
| 07 Profil & Keamanan | `profile` → `memberKoinProfileView()` line 5284 | Profile links to `account-settings`, `koin-password`, `koin-verification`, `messages`, `koin-settings`, `help`; account form uses PATCH `/api/profile`, password uses POST `/api/profile/password`, then profile refresh uses GET `/api/auth/me`. | Masked email/phone and account-status states; verification page shows supported status and a disabled application button. | Main profile exists; no Perangkat & Sesi screen or session-management control was found. Settings are static theme/language display. |
| 08 Notifikasi | `messages` → `memberKoinNotificationsView()` line 5330 | All/Ronde/Sistem filters; notification list/detail; `pollUserNotifications()` line 5452 reads GET `/api/notifications` every 30 seconds; read actions POST `/api/notifications`. | Empty inbox is provided by `notificationListHtml(true)`; polling failure is stored in `notificationsError`. A distinct per-screen retry/loading state was not evidenced in this renderer. | Renderer and user-scoped API tests exist. |
| 09 Pusat Bantuan | `help` → `memberKoinHelpView()` line 5339 | Static FAQ list and local text search. | Search-empty state exists. | Renderer exists; no backend dependency identified. |

### Shared Koin data lifecycle
- `loadMemberKoinData()` line 4903 calls GET `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds?status=all`, and optional GET `/api/koin/ledger?limit=100` through `Promise.allSettled`.
- `updateMemberKoinPolling()` line 4930 polls every 2 seconds while a round is RUNNING and every 30 seconds otherwise. `koinRefreshing` prevents overlapping loader calls. No persistent response cache was found.
- `submitMemberKoinRound()` line 4957 is the only traced Member UI path that POSTs `/api/koin/rounds`; it stores a pending payload/idempotency key, disables the confirm button and changes its text to `Memproses ronde…`. Preview itself does not call the create-round API.
- `openMemberKoinRound()`, `openMemberKoinLedgerItem()` and `openMemberKoinNotification()` are the detail-navigation owners at lines 5024, 5029 and 5037.
- `memberKoinEmptyState()` is the shared empty-state helper at line 5055. `memberKoinRoundCard()` at line 4949 currently maps any non-RUNNING outcome other than MENANG/KALAH to `SELESAI`; this conflates technical/unknown states with terminal display and is an acceptance gap.
- The global Koin loader error is stored in `state.koinError`, but the source-visible banner is rendered by Home. Per-artboard loading and retry coverage remains incomplete.

### Fourteen derived Member states (artboards 10–23)
| Artboard | Current source implementation | Trace result / gap |
|---|---|---|
| 10 Drawer Navigasi | `globalMenu()` line 3938; `memberNavigate()` / `memberBack()` lines 4837–4855. | Drawer exists with ten links (Home, Arena, Log, Profil, Data Akun, Ubah Kata Sandi, Verifikasi, Notifikasi, Pengaturan, Bantuan). The mockup's direct Ronde Berjalan, Statistik and Tas Koin shortcuts are absent. |
| 11 Pilih Grafik | `memberKoinAllSymbolsView()` line 5099 and `memberKoinModalHtml()` line 5111. | Four canonical symbols and modal selector exist. All Symbols and modal searches have handlers; Arena's primary symbol-search input has no handler. |
| 12 Pratinjau / Konfirmasi | `memberKoinModalHtml('preview')` → `memberKoinConfirmHtml()`, lines 5111–5128. | Uses the bottom-aligned modal sheet. Preview passes the existing `state.koinPreviewDirection`; closing the sheet does not clear that value, so a later PRATINJAU can reopen with a stale prior direction instead of blank. |
| 13 Konfirmasi Mulai Ronde | Same `memberKoinConfirmHtml()`; direction controls are handled around line 5372. | Reuses one overlay/component and replaces the existing overlay before rendering the selected direction; no simultaneous second overlay is created. Exact required disclosure copy is not present verbatim. |
| 14 Pemrosesan Ronde | `submitMemberKoinRound()` line 4957. | In-flight button state is `Memproses ronde…` and disabled. There is no separate full-screen processing route. |
| 15 Ronde Berjalan Aktif | `memberKoinRoundsView()` line 5158 plus 2-second polling while RUNNING. | Active round list exists; only RUNNING is included. Technical pending/recovery states are not represented as a separate state. |
| 16 Ronde Selesai | `memberKoinOutcomeRecord()` line 4893 and `memberKoinOutcomeModalHtml()` line 5129. | Result overlay renders only mapped WIN/LOSS (MENANG/KALAH). Unknown round-card states still fall through to `SELESAI`. |
| 17 Detail Log Ronde | `koin-round-detail` → `memberKoinRoundDetailView()` line 5181. | Detail renderer and server detail fetch owner are present in source; browser/resource-tampering acceptance is not covered by this frontend map. |
| 18 Detail Riwayat Koin | `koin-ledger-detail` → `memberKoinLedgerDetailView()` line 5239. | Detail is populated from the selected ledger row in loaded account state. |
| 19 Detail Notifikasi | `koin-notification-detail` → `memberKoinNotificationDetailView()` line 5260. | Detail is populated from the selected notification after the notification-open action. |
| 20 Sub-Halaman Profil | `account-settings`, `koin-password`, `koin-verification`, `koin-settings`, lines 5302–5324. | Four subroutes exist; Perangkat & Sesi and Preferensi Notifikasi as separate subpages are not present. |
| 21 Konfirmasi Keluar | `memberKoinLogoutConfirmHtml()` line 5154. | Explicit Batal/Keluar confirmation exists before the session logout endpoint. |
| 22 Empty States | `memberKoinEmptyState()` line 5055 plus per-view empty branches. | Empty states exist for active rounds, settled log, stats, ledger and help search; no complete screenshot-backed state inventory is available. |
| 23 Top Up Placeholder | Top Up tab in `memberKoinLogView()` line 5165. | Button is disabled and reads `Segera Hadir`; no Top Up API is called. Placement differs from the ZIP artboard, which shows the placeholder in Tas Koin. |

### Three Admin Winrate artboards (24–26)
- Current Admin entry is `adminView()` at `src/ui.js:4609`, with Admin tab state `dashboard/users/winrate/audit-log`.
- Artboard 24 Global and artboard 25 Per User are not separate screens/routes: both forms and both policy-history tables are composed inside the single `winrate` panel. Global uses `admin-koin-global-form`; Per User uses a verified-Member selector and `admin-koin-user-form`.
- Artboard 26 is represented by the generic `audit-log` tab. Its current table shows time, actor, action and entity; it does not display the full mockup fields (scope, target user, before/after, reason, effective time and policy version) in that table.
- No visible Winrate UI controls for schedule, expiry/disable or Global pause/resume were found. The existing API surface is documented separately in `API_INVENTORY.md`.

### Test inventory and actual coverage limits
- Current-main selected tests: `member-koin-ui.test.mjs` 28 declarations; `user-navigation.test.mjs` 6; `user-pages-regression.test.mjs` 15; `user-runtime.test.mjs` 2; `notifications-runtime.test.mjs` 6; `portal-routing-ui.test.mjs` 5; `stage1-visual-first.test.mjs` 38. These seven files contain 100 test declarations.
- Most Member UI/navigation/page tests inspect source strings and renderer registration rather than mounting the UI in a browser. Runtime tests use synthetic D1/session doubles. No per-artboard browser test, screenshot comparison, or coverage report was found; per-artboard coverage remains **BELUM DIKETAHUI**.
- `user-navigation.test.mjs` and `member-koin-ui.test.mjs` currently assert Home → Arena → Log → Profil. This conflicts with the approved Home → Log → Arena → Profil order. The tests encode the current source order and must not override the BOS product requirement.
- `stage1-visual-first.test.mjs` includes legacy/prototype fixture assertions. Those tests are not evidence that the fixture is rendered by the authenticated Koin Member route.

### Source-level gaps to carry into Gate 0 decision
1. Current main's bottom-nav order is Home → Arena → Log → Profil, not Home → Log → Arena → Profil.
2. Secondary detail/subpage routes `koin-round-detail`, `account-settings`, `koin-password`, `koin-verification` and `koin-settings` are mapped to parent active tabs by `memberNavTarget()`; the locked rule says secondary/detail pages must not highlight a primary tab.
3. Arena's primary symbol search has no event handler; stale direction can persist into a later PRATINJAU; the exact required disclosure copy is not present.
4. Unknown round statuses are rendered as `SELESAI`, and the active-round page includes only RUNNING.
5. Three Admin Winrate artboards are represented by one Winrate panel plus generic Audit, not three distinct artboard-level screens.
6. Browser/viewport validation and production v89-to-main route parity remain BELUM DIKETAHUI / not accepted.

**Run 516 conclusion:** current-main source mapping for all nine primary artboards, fourteen derived states and three Admin Winrate artboards is now traced. Frontend acceptance is **PARTIAL**, not GO: the source-level map is documented, but the above implementation mismatches, production-v89 parity and browser/viewport evidence remain open.

## Run 525 — active Member view ownership and legacy fixture reachability

Source checked on main `242fe22363af465aa926dbb27acfd1e89f68d711`:
- `src/ui.js:5351` computes `userArea` only for authenticated `role==='user'` in the `user` portal. The same render function overrides the legacy `views` map for this area with the v1.1 Member views.
- Active Member view functions: Beranda `memberKoinHomeView` line 5060; Arena line 5079; Ronde/Log lines 5158–5165; Statistik line 5210; Tas Koin line 5227; Profil line 5284; Notifikasi line 5330; Bantuan line 5339. This confirms the active Member view ownership at source level.
- Legacy `homeView` (line 4246), `profitView` (line 4331) and legacy `profileView` (line 4765) still contain IDR/Rp and `DATA CONTOH` strings. They are not the Member view implementations because `render()` replaces those entries for `userArea`. The legacy code remains in the bundle and should be removed only in a later approved cleanup after Gate 0; it was not changed in this run.
- The active Member Log Top Up tab is a disabled placeholder at lines 5173–5177: `Top Up Segera Hadir`, no payment or Koin addition, and a disabled `Segera Hadir` button. The click handler at line 5372 only changes the local log tab; no top-up request is issued.
- The active Member home Market Reference labels are at line 5068 and the four symbol descriptions at line 5080. Prices remain `—` with `Feed visual belum tersedia`.

This is source-level route ownership evidence; browser authentication/role isolation still requires the separate QA matrix.

## Run 527 — frontend route and fixture isolation recheck (2026-12-26T16:51:07.945+07:00 Asia/Jakarta)

- src/ui.js:5060–5075 Member Home and 5079–5090 Arena render the four approved Market Reference labels as placeholders; there is no Member fetch hook for /api/market.
- src/ui.js:5351 authenticated userArea maps home/results/profit/sim-wallet to memberKoinHomeView/memberKoinLogView/memberKoinStatsView/memberKoinBagView. The Member Log control data-page=results resolves to memberKoinLogView for authenticated Member. Legacy homeView/resultsView/profitView/simWalletView remain in the bundle but are not the authenticated Member view mapping.
- The authenticated Member page allowlist excludes legacy trade and legacy-trade routes; the old loadTradeMarket call is not used by the v1.1 Member Arena. No production route or UI was changed.


## Run 536 — deployed Member UI parity finding

- Active v89 source map confirms Member Log exposes an enabled `Pratinjau Detail Top Up` action and `koin-topup-detail` route backed by `memberKoinTopUpDetailView`. This is not the approved inert `Segera Hadir` placeholder.
- Current main `src/ui.js:5173-5176` has the Top Up tab and a disabled `Segera Hadir` button, with no detail route/function. Production UI is behind current main and the approved Top Up-disabled contract.
- Deployed v89 Home/Arena still use legacy `.vxc` instruments; current main Koin Arena uses the canonical four symbols but no live quote integration is proven.
- Evidence: [Run 536](evidence/run536-deployed-v89-source-d1-auth-default-market-20261226.md).

## Run 538 route/UI verification delta

- The active Member render map routes \`home/results/arena/contracts/profit/sim-wallet/help/profile/messages\` and secondary Member destinations to the Koin views. Legacy IDR/DATA CONTOH prototype functions remain in source but are not selected by the active Member route map.
- Member Home displays the four required reference symbols but currently renders “Feed visual belum tersedia”; no active Koin timeframe selector for 1m/5m/15m/30m/1H was found.
- The Log view exposes a clickable Top Up tab whose content is a disabled “Segera Hadir” placeholder. The tab itself is not disabled; this is a UI contract gap, with no Top Up API/mutation observed in this view.
- Admin UI currently has one combined Winrate panel containing Global and Per User controls/history, not three distinct Admin Winrate screens.
- Candidate test \`tests/admin-koin-ui.test.mjs\` was added on PR #170 to assert Global 50.00% render output from the Admin API response. It characterizes the current single-panel layout; it does not establish the three-screen acceptance.


## Run 541 Member route and Top Up contract recheck (2026-12-27T04:36:24+07:00)

- `render()` restricts authenticated Member `userArea` to v1.1 routes and maps Member pages to `memberKoinHomeView`, `memberKoinArenaView`, `memberKoinRoundsView`, `memberKoinLogView`, `memberKoinStatsView`, `memberKoinBagView`, `memberKoinProfileView`, `memberKoinNotificationsView`, and `memberKoinHelpView` plus detail states.
- Legacy deposit/withdraw/exchange/transactions routes are excluded from the Member route whitelist; Member profile uses `memberKoinProfileView`, not legacy wallet profile.
- Member Log's Top Up tab displays a disabled `Segera Hadir` button and no top-up API action. This is the current inert placeholder.
- Member Arena lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD but uses feed placeholders and has no verified 1m/5m/15m/30m/1H Market Reference timeframe selector. This remains a UI acceptance gap.
- Member confirmation disclosure copy does not yet match the exact BOS-required sentence; see Run 541 follow-up evidence.


## Run 541 candidate disclosure and non-cash regression coverage (2026-12-27T04:36:24+07:00)

PR #170's QA candidate already contains the exact BOS-required Member confirmation disclosure and formats effective source as `[value]% (GLOBAL/PER USER)`. Existing regression coverage is in `tests/member-koin-ui.test.mjs`; `tests/member-koin-noncash-ui.test.mjs` checks no Rp/IDR/DATA CONTOH and disabled inert Top Up. Current main/production v89 still has the older disclosure copy, so the fix is not live. Candidate CI #52011778494 remains pending.


## Run 545 — active Member UI ownership and candidate disclosure parity

## Run 545 — active Member UI ownership and candidate disclosure parity (2026-12-27T08:46+07:00)

- Current main `src/ui.js:5351-5368` maps authenticated `role=user` / `portal=user` routes to the nine v1.1 Member views. `homeView`, `profitView` and `simWalletView` legacy functions still contain Rp/`DATA CONTOH` strings, but the active Member render map overrides them with `memberKoinHomeView`, `memberKoinStatsView` and `memberKoinBagView`. This is source-level route ownership evidence; browser-authenticated DOM proof remains pending.
- Active Member Home/Arena use the four approved labels BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, but quotes are placeholders. No live Koin market fetch or approved 1m/5m/15m/30m/1H timeframe selector is present.
- Mainline Member confirmation still lacks the exact required disclosure sentence. PR #170 candidate HEAD `55754515f74b20e40f7a10711cead51986a0aeb4` contains the exact disclosure and `member-koin-ui.test.mjs` regression; `member-koin-noncash-ui.test.mjs` asserts no Rp/IDR/`DATA CONTOH` in active Member output and an inert disabled Top Up placeholder. PR #170 remains Draft/open/unmerged.
- The active Member Top Up view is a disabled `Segera Hadir` placeholder; no Top Up API or ledger mutation is called. The tab navigates to the placeholder view, while the placeholder action itself is disabled.
- Existing mainline gaps remain: bottom-nav order is Home → Arena → Log → Profil (approved order is Home → Log → Arena → Profil); a prior direction can persist into a later PRATINJAU; unknown round statuses render as `SELESAI`; and the three Admin Winrate artboards remain one combined Winrate panel plus generic Audit.
- Candidate exact-head CI and restored-clone integration pass are documented in Run 545; this does not promote the candidate to production.
- Frontend acceptance remains PARTIAL / NO-GO pending browser-authenticated route tests, approved UI corrections and production v89 parity. No source was changed in this run.


## Run 549 — production Member Top Up route parity

The active Worker v89 bundle contains a Member Log Top Up tab, a clickable `Pratinjau Detail Top Up` control, and a `koin-topup-detail` view route. The deployed view says transactions are not activated, but the preview/detail control remains interactive and the route remains mapped. Current main and the exact QA candidate have changed the log content to a disabled `Segera Hadir` button and no longer expose the Top Up detail renderer in the candidate source. The current-main/candidate tab itself remains selectable, so the final inert-placeholder acceptance still needs browser-level confirmation.

The legacy DPay invoice/callback API paths are separately blocked with HTTP 410 by the Worker route guard. The active Member route map overrides legacy `homeView`/wallet prototype functions containing Rp or `DATA CONTOH`; those functions are not the `role=user`/`portal=user` render targets. The deployed-v89 Top Up detail UI remains a production parity blocker.



## Run 575 current-main source and test-coverage supplement (2026-12-28T09:37:59+07:00 Asia/Jakarta)

- Current main maps all nine artboards to SPA states `home`, `arena`, `contracts`, `results`, `profit`, `sim-wallet`, `profile`, `messages`, and `help`; all 14 state keys are represented by the existing renderers and state helpers. The ZIP matrix/README remains the visual authority for the exact 14 states and 3 Admin screens.
- Test inventory now verified: `member-koin-ui.test.mjs` (9 screens, Member identity, drawer, log, profile, notification, market placeholder and submit flow); `koin-member-detail-ui.test.mjs` (round/ledger/notification detail); `admin-winrate-slider.test.mjs` and `koin-admin-ui.test.mjs` (Global/Per User sliders and manual provisioning); `koin-engine-d1.integration.test.mjs` (local D1 policy/provision/reserve/settlement/retry/A-B isolation/ledger reconciliation); `gate0-koin-account-isolation.test.mjs` (mock-DB session-owned account/round/ledger reads); `koin-batch-policy-retirement.test.mjs`; `koin-scheduled-recovery.test.mjs`; and `product-contract-reconciliation.test.mjs`.
- Current main bottom nav remains Home → Arena → Log → Profil and the current test explicitly asserts that order. BOS's latest locked order is Home → Log → Arena → Profil. The current `memberNavTarget()` also highlights parent tabs on `koin-round-detail`, `all-symbols`, and profile/security subpages; secondary/detail pages must have no active tab.
- Current Koin Member `refresh()` does not fetch `/api/market` for authenticated users; Home/Arena display placeholder prices and no approved timeframe selector. This is a real integration gap, not a feed freshness failure.
- Existing source defects remain: stale preview direction can survive Batal; Batal/direction controls remain enabled while a request is in flight; exact required disclosure wording is absent; Admin Winrate UI combines the three approved Admin artboards and lacks full reason/effective/expiry/disable/pause controls.
- Per-artboard CSS ownership is the inline Member stylesheet in `src/ui.js`; viewport-specific 360/390/430 screenshot/interaction coverage and complete 14-state acceptance remain BELUM DIKETAHUI.


## Run 576 — exact 9 + 14 + 3 source, state and test-coverage reconciliation (2026-12-28T10:29:46+07:00 Asia/Jakarta)

- Reopened the final authority ZIP; archive integrity PASS and MANIFEST 64/64 file hashes/sizes PASS. The 19 December BOS payout correction supersedes the ZIP's old 0.89–0.95 factor only for that factor: current effective component is 0.85–0.95 step 0.01; total-return UI text remains 1.85x–1.95x.
- Current `main` is `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD is `8639992380cda8a10ac25ac4d007885c2b4e1560`. `src/ui.js` has the same blob SHA on main and audit branch: `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.
- Nine primary artboards are mapped to active SPA states and renderer functions: `home` → `memberKoinHomeView` (5060), `arena` → `memberKoinArenaView` (5079), `contracts` → `memberKoinRoundsView` (5158), `results` → `memberKoinLogView` (5165), `profit` → `memberKoinStatsView` (5210), `sim-wallet` → `memberKoinBagView` (5227), `profile` → `memberKoinProfileView` (5284), `messages` → `memberKoinNotificationsView` (5330), and `help` → `memberKoinHelpView` (5339). Authenticated ownership is registered by `render()` at 5351.
- All 14 derived artboards are traced to `globalMenu`, `memberKoinAllSymbolsView`, `memberKoinModalHtml`, `memberKoinConfirmHtml`, `submitMemberKoinRound`, `memberKoinRoundsView`, `memberKoinOutcomeModalHtml`, round/ledger/notification detail renderers, profile subroutes, logout confirmation, per-view empty states and the Top Up placeholder. Exact source lines and acceptance gaps are recorded in the Run 576 evidence file.
- All three Admin artboards are traced. Global and Per User remain forms in one `winrate` panel; the third artboard is the generic audit tab, whose table lacks several mockup audit fields. No visible schedule/expiry/disable/pause/resume controls were found.
- Source-confirmed gaps: actual bottom nav Home → Arena → Log → Profil, while BOS requires Home → Log → Arena → Profil; secondary/detail pages map to parent tab highlights; preview Batal does not clear prior direction; Batal/direction controls are not disabled during request; exact disclosure is not present; unknown round outcomes display `SELESAI`; Koin market fetch/timeframes are absent; Arena's primary search is unhandled; drawer lacks direct Ronde/Statistik/Tas Koin links.
- Test counts were rechecked: `member-koin-ui.test.mjs` 29 declarations / 28 unique titles; detail 5; Admin UI 3; Admin slider 6; user navigation 6; user-page regression 15; user runtime 2; notification runtime 6; Stage 1 visual/prototype 38. The first eight contain 72 declarations; with Stage 1, 110. Main has 65 test files. `member-koin-noncash-ui.test.mjs` is absent from current main/audit tree. Tests are predominantly source-string/runtime-double tests; no authenticated Member browser screenshot/viewport suite or coverage report was found.
- CSS is co-located in `src/ui.js`; source tests assert 360/390/391–430/desktop breakpoints but do not prove rendered screenshots at those viewports.
- Result: source inventory for 9+14+3 is complete; frontend acceptance remains PARTIAL / NO-GO. No source code changed in Run 576.

## Run 579 active Member Koin UI contract check (2026-12-28 13:50 WIB)

- Authenticated Member rendering sets the `userArea` view map to Koin-specific renderers: `home` → `memberKoinHomeView`, `contracts` → `memberKoinRoundsView`, `results` → `memberKoinLogView`, `profit` → `memberKoinStatsView`, `sim-wallet` → `memberKoinBagView`, and `help` → `memberKoinHelpView`. Legacy `homeView`/simulator strings remain in source but are not selected for authenticated Member routes.
- The active Koin-specific view section has no Rp/IDR, DATA CONTOH, QRIS, invoice, deposit, withdrawal or cash-out labels. The exact BOS non-cash disclosure phrases are present in the Koin view source.
- `memberKoinBagView()` currently renders balance split and ledger history but no disabled `Top Up — Segera Hadir` placeholder. This is a known UI acceptance gap to close only after Gate 0 GO.
- No public/auth template change was made by Run 579.


## Run 583 — exact ZIP and current-main frontend contract recheck (2026-12-28T17:30:20+07:00 Asia/Jakarta)

- Re-opened the exact Library package `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 matches `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP CRC and all 64 manifest file hashes pass. The root README, Master Plan, product decision, revision note, Admin Winrate spec, WBS, Gate 0 checklist, data/API invariants, flow, QA acceptance, change control, artboard matrix and mockup register were reviewed. BOS 15/19 December amendments override only the stale batch and payout values in the immutable ZIP.
- Rechecked current main `242fe22363af465aa926dbb27acfd1e89f68d711` and audit branch pre-run HEAD `14ca61bb402b2e95981e4ec1578455b858b5203c`. `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9` is identical on main and audit branch.
- Source line map: 9 primary screen renderers are `memberKoinHomeView` 5060, `memberKoinArenaView` 5079, `memberKoinRoundsView` 5158, `memberKoinLogView` 5165, `memberKoinStatsView` 5210, `memberKoinBagView` 5227, `memberKoinProfileView` 5284, `memberKoinNotificationsView` 5330 and `memberKoinHelpView` 5339. Fourteen state renderers/handlers and three Admin artboards are mapped in the evidence file.
- New source-confirmed gaps: required bottom-nav order is Beranda → Log → Arena → Profil but source and current tests assert Home → Arena → Log → Profil; some detail/profile subroutes highlight parent tabs; preview Batal leaves stale direction; the exact required disclosure is not rendered; Arena has no timeframe selector or approved quote feed; Top Up placeholder appears in Log, not Tas Koin; Global default 50.00% is contradicted by a current test expecting unconfigured until explicit Admin save; Admin audit panel lacks required policy audit fields.
- Current-main/audit test inventory: 120/121 relevant test declarations respectively. Full main Biner CI #2714 is SUCCESS on current main; no local npm suite or browser viewport acceptance was run in this documentation-only audit.
- Source mapping is complete; frontend acceptance remains PARTIAL. No application source changed.
- Evidence: `docs/gate0/evidence/run583-frontend-artboard-state-test-coverage-and-nav-contract-acceptance-20261228.md`.

## Run 590 — authenticated Member route isolation supplement (2026-12-29 00:35 WIB)

- src/ui.js memberNavigate() maps a Member request for trade to arena. The authenticated userArea render allowlist excludes trade, legacy-trade, transactions, deposit, exchange and withdraw; the active Member view map selects the Koin-specific home/arena/log/statistics/bag/profile/notification/help renderers.
- Legacy IDR/Rp and DATA CONTOH prototype strings remain in the shared source bundle but are not selected by the authenticated Member route map. This is source-level route evidence, not a browser screenshot or public-route smoke test.
- Koin Home/Arena currently display “Feed visual belum tersedia” placeholders; no Member feed refresh or timeframe control is integrated.

## Run 593 — Koin Arena market and confirmation source audit (2026-12-29)

- `src/ui.js` renders the four canonical Market Reference symbols on Home, Arena and All Symbols, but all quote values remain placeholders and the chart says the reference feed is unavailable.
- Koin Arena currently exposes round durations 15s/30s/45s/60s/5m, not the required Market Reference chart timeframes 1m/5m/15m/30m/1H. The timeframe controls in `src/market-data.js` belong to the separate legacy trade workspace.
- `memberKoinConfirmHtml` builds the exact approved disclosure and places it inside the same preview/confirm sheet before “Konfirmasi & Mulai Ronde”. `tests/member-koin-ui.test.mjs` asserts the exact disclosure string and canonical symbols, and asserts no price-based outcome.
- The same test asserts “Market Reference belum tersedia”; therefore UI source acceptance for canonical symbols/disclosure is PASS, while live quote/chart integration and timeframe selection remain NO-GO.


## Run 605 authenticated Member rendering and currency-label check

- src/ui.js line 5351 selects the Member-specific view functions when userArea is true: home → memberKoinHomeView, results → memberKoinLogView, arena → memberKoinArenaView, contracts → memberKoinRoundsView, profit → memberKoinStatsView, sim-wallet → memberKoinBagView, help → memberKoinHelpView, profile → memberKoinProfileView, messages → memberKoinNotificationsView, plus the Koin detail/security views.
- The authenticated Member route therefore does not render the legacy homeView/profitView/simWalletView pages that contain IDR/demo fixtures.
- Source scan of src/ui.js found no Rp, IDR or DATA CONTOH strings inside the active memberKoin* view functions. The active Koin Member home/arena display Koin-only values and a closed-loop non-cash disclosure.
- The unauthenticated public landing still contains static legacy IDR/DATA CONTOH sample content in publicLandingView/homeView. That content is outside the authenticated Member view and remains part of the frozen public baseline; no public/auth page was changed.
- This is a source-level rendering check, not a browser screenshot or authenticated live smoke. Route/state coverage and viewport acceptance remain incomplete.

Source links:
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/ui.js#L5060-L5075
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/ui.js#L5079-L5108
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/ui.js#L5351-L5351
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/ui.js#L4249-L4253



## Run 605 Top Up inert-state verification

- src/ui.js lines 5173–5177 render a Top Up category tab and a placeholder titled “Top Up Segera Hadir”; the only CTA is a button with disabled and aria-disabled=true.
- The Member click-delegation source contains no handler for data-koin-log-tab; the tab itself is not disabled and does not switch state. This is a small UI interaction mismatch to resolve after Gate 0 GO.
- The disabled CTA has no action, modal, bottom-sheet, payment request or ledger mutation. The active Member view has no Top Up API call.
- src/index.js contains no active Top Up route. Existing regression test “Dipay, money movement and MOU routes are rejected by the central retirement guard” passes in the prior candidate suite; exact-head rerun is pending.
- Top Up remains disabled by product policy. No change was made in this run.

Source links:
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/ui.js#L5173-L5177
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/ui.js#L5372-L5410
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/index.js#L1-L200



## Run 608 — source-proven 9 + 14 + 3 artboard reconciliation (2026-12-29T18:25:59+07:00 Asia/Jakarta)

**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Source baseline:** main `242fe22363af465aa926dbb27acfd1e89f68d711`; `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.

### Nine primary Member screens — source mapping verified

| Artboard | Route key | Renderer / evidence |
|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()`, `src/ui.js:5060` |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()`, `src/ui.js:5079`; all-symbol selector route `all-symbols` |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()`, `src/ui.js:5158` |
| 04 Log Ronde | `results` | `memberKoinLogView()`, `src/ui.js:5165` |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()`, `src/ui.js:5210` |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()`, `src/ui.js:5227` |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView()`, `src/ui.js:5284` |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()`, `src/ui.js:5330` |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()`, `src/ui.js:5339` |

All nine renderer functions are present in current main. This is source mapping, not proof of production v89 parity or browser acceptance.

### Fourteen derived Member states — source mapping verified

| State | Required artboard | Current source mapping | Acceptance note |
|---|---|---|---|
| 10 | Drawer Navigasi | `globalMenu()`, `src/ui.js:3938`; `data-global-menu-toggle/close` handlers | Source present; touch/keyboard visual behavior not browser-captured in this run. |
| 11 | Pilih Grafik | `memberKoinModalHtml('stage')`, `src/ui.js:5111`; `memberKoinAllSymbolsView()`, `src/ui.js:5099` | Four canonical symbols and local search exist; live quote feed remains unavailable. |
| 12 | Pratinjau | `memberKoinModalHtml('preview')` delegates to `memberKoinConfirmHtml('')` | Opens the shared sheet without a selected direction. |
| 13 | Konfirmasi Mulai Ronde | `memberKoinConfirmHtml(direction)`, `src/ui.js:5117` | NAIK/TURUN fill direction in the same sheet; no second modal is created. |
| 14 | Pemrosesan Ronde | `submitMemberKoinRound()`, `src/ui.js:4957` | Sets `state.koinBusy`, disables the confirm button and changes its label to “Memproses ronde…”. Dedicated visual/browser acceptance is absent. |
| 15 | Ronde Berjalan Aktif | `memberKoinRoundsView()`, `src/ui.js:5158` | Renders RUNNING records and an empty state. |
| 16 | Ronde Selesai | `memberKoinOutcomeModalHtml()`, `src/ui.js:5129` | Source accepts only normalized WIN/LOSS and renders MENANG/KALAH. |
| 17 | Detail Log Ronde | `memberKoinRoundDetailView()`, `src/ui.js:5181` | Reads the selected server round and policy snapshot. |
| 18 | Detail Riwayat Koin | `memberKoinLedgerDetailView()`, `src/ui.js:5239` | Reads selected ledger event and balance deltas. |
| 19 | Detail Notifikasi | `memberKoinNotificationDetailView()`, `src/ui.js:5260` | Reads selected authenticated inbox item. |
| 20 | Sub-Halaman Profil | `memberKoinAccountView()`, `memberKoinPasswordView()`, `memberKoinVerificationView()`, `memberKoinSettingsView()`, `src/ui.js:5302–5324` | Four route keys exist; verification submission is disabled because its backend is not available. |
| 21 | Konfirmasi Keluar | `memberKoinLogoutConfirmHtml()`, `src/ui.js:5154` | Explicit confirmation precedes logout request. |
| 22 | Empty States | `memberKoinEmptyState()`, `src/ui.js:5055`, plus per-view empty branches | Source has empty branches; no complete 14-state visual matrix was captured. |
| 23 | Top Up Placeholder | `memberKoinLogView()`, `src/ui.js:5165–5177` | CTA is disabled and has no payment/API action; the Top Up category tab itself remains selectable and changes only local view state. |

### Three Admin Winrate artboards — source mapping verified

- **24 Global:** `adminView()` at `src/ui.js:4609`; Global policy form `admin-koin-global-form` at line 4684.
- **25 Per User:** Per User form `admin-koin-user-form` at line 4686.
- **26 Audit Log:** `adminTab='audit-log'` navigation at lines 4651–4653 and Audit Log panel at line 4694; tab visibility is controlled by `applyAdminTab()` at line 4815.

Global and Per User controls currently share the Winrate panel; Audit Log is a separate Admin tab. The source map is complete, but screenshot-by-artboard acceptance and a dedicated audit-artboard test were not found in the inspected Koin Admin test file.

### Responsive rules and test coverage

- Koin-scoped CSS in `src/ui.js:3309–3313` contains max-width 760px, 390px and 360px rules, a 391–430px rule, and a 761px+ desktop rule.
- `tests/member-koin-ui.test.mjs:185–204` asserts those CSS rule strings exist. It does not render or measure the page at 360, 390, 430 or desktop.
- Inspected test coverage: 28 Member Koin UI tests, 5 Member detail tests, and 3 Koin Admin UI tests. `package.json` uses `node --test tests/*.test.mjs`; only Wrangler is listed as a dev dependency. No Playwright/Puppeteer browser harness is declared.
- No Member viewport screenshots or quantitative Member visual comparisons were created in Run 608. Public baseline PASS/retained is separate and does not satisfy Member viewport acceptance.

### Confirmed product-contract mismatches

1. **Bottom navigation order:** current markup at `src/ui.js:3797` is `home → arena → results → profile` (Home, Arena, Log, Profil). The active ZIP requires `home → results → arena → profile` (Beranda, Log, Arena, Profil). `tests/member-koin-ui.test.mjs:260–269` currently asserts the obsolete Home/Arena/Log order, so this test is a false-green against the active contract.
2. **Secondary tab highlight:** `memberNavTarget()` at `src/ui.js:4856–4868` maps `all-symbols` to Arena, `koin-round-detail` to Log, and account/password/verification/settings routes to Profil. `render()` applies this result to the active bottom-nav button at line 5351. This conflicts with the active requirement that secondary/detail pages do not highlight a primary tab.
3. **Top Up category tab:** the CTA is disabled and has no API action, but the category tab remains selectable. Keep the product behavior inert; record this as a UI acceptance mismatch for the approved post-Gate-0 UI phase.
4. **Responsive acceptance:** CSS breakpoints are source-proven, actual rendered viewport behavior is **BELUM DIKETAHUI** because no browser-level capture/test ran.

**Run 608 conclusion:** source mapping now identifies all 9 primary screens, all 14 derived states, and all 3 Admin Winrate artboards. Frontend Gate 0 acceptance remains PARTIAL / NO-GO because the active navigation contract is not met, secondary highlighting is inconsistent, the Top Up tab is selectable, and Member browser viewport/visual evidence is absent.

## Run 609 — exact navigation contract and viewport evidence — 2026-12-29T19:29:00+07:00 (Asia/Jakarta)

### Active ZIP contract

The authoritative root `README.md`, section 4.3, lines 208–225, requires bottom navigation order **Beranda → Log → Arena → Profil**. Only the matching primary screen may highlight its tab; screens 03/05/06/08/09 and all detail/subpages must have no active bottom tab. Each secondary screen uses back/title context. The mockup README specifies Member artboards at 780×1688 px, a 2× export of a 390×844 viewport.

Reference-artboard assets re-opened from the authority ZIP:
- `09_MOCKUP_REFERENSI/01_Layar_Utama/01_Beranda_Gim.png`: 780×1688; SHA-256 `a740fa52361737fa612b5792c1b2ec04d5e874ca999f4a0ded1ee45abfee3c06`.
- `09_MOCKUP_REFERENSI/01_Layar_Utama/04_Log_Ronde.png`: 780×1688; SHA-256 `12306d9b0644444f7a32463855de008f86bcf117efc1e2379fffe4487201d5ae`.
These are reference mockup files from the ZIP, not screenshots of the running application.

### Current-main source and tests

- Main source: `src/ui.js`, blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.
- Bottom navigation markup at lines 3797–3801 is `home → arena → results → profile` (Home, Arena, Log, Profil). Required order is `home → results → arena → profile`. This is a confirmed source mismatch.
- `tests/member-koin-ui.test.mjs`, blob `504ba906ad31609dc993dbb60da262a347087d00`, lines 260–269 explicitly expects `['home','arena','results','profile']`. The existing test therefore passes the obsolete order and is false-green against the active ZIP.
- `memberNavTarget()` at `src/ui.js` lines 4856–4868 maps `all-symbols → arena`, `koin-round-detail → results`, and `account-settings/koin-password/koin-verification/koin-settings → profile`. These secondary/detail routes consequently highlight a primary tab, contrary to README 4.3. `koin-ledger-detail` maps to `sim-wallet` and `koin-notification-detail` maps to `messages`, neither of which is a primary tab key.
- Log markup at line 5173 renders an enabled Top Up category tab. The delegated click handler at line 5370+ accepts both `games` and `topup`, updates local state and re-renders. The content CTA is disabled, but the category tab itself remains interactive. No Top Up API is called by this tab.
- CSS breakpoint strings for 360, 390, 391–430 and 761+ are present at `src/ui.js` lines 3309–3313. Existing `member-koin-ui.test.mjs` lines 185–204 asserts CSS strings only; it does not render or measure layout.
- Main `package.json` blob `5ce224a3336194fd0bce29eb16096afa3c8deceb` lists Wrangler as the only devDependency. The main repository tree has no Playwright/Puppeteer configuration or browser screenshot harness. No authenticated Member browser screenshot or viewport measurement at 360/390/430/desktop was produced in this run.

### Exact acceptance result

| Check | Result | Evidence |
|---|---|---|
| 9 primary renderers | PASS — source mapped | Run 608 route map |
| 14 derived states | PASS — source mapping present; runtime visual acceptance open | Run 608 state map |
| 3 Admin Winrate artboards | PASS — source mapping present; one-to-one visual acceptance open | Run 608 Admin mapping |
| Bottom-tab order | FAIL | `src/ui.js:3797–3801`; test line 260 |
| Secondary/detail tab neutrality | FAIL | `memberNavTarget():4856–4868` |
| Top Up inert placeholder | PARTIAL — CTA disabled, category tab interactive | `src/ui.js:5173–5177`, click handler line 5370+ |
| Responsive CSS rules | PASS — source-only | `src/ui.js:3309–3313` |
| Actual viewport/rendered visual acceptance | BELUM DIKETAHUI | No browser harness or Member screenshots |

The public baseline is separate and remains PASS/retained from Run 575/582. No UI source/test implementation was changed during Gate 0. These Member UI corrections remain queued for the approved post-Gate-0 UI phase.


## Run 625 — Member Market Reference route/source check

- Current-main src/ui.js blob bb73f7d4692acde9a56854ede8ba950310c8e3b9, lines 5060–5114: Koin Home, Arena and All Symbols render only the four required symbols; quote and chart areas remain placeholders and no Koin-page fetch is wired.
- src/ui.js line 5351 applies a Member-user route allowlist that excludes trade and legacy-trade. The older trade prototype contains IDR/Rp and DATA CONTOH text at lines 3996–4014, but those routes are rejected/reset to Home for the Member user area. This is a route-guard observation, not permission to retain or reintroduce those strings in the Koin Member UI.
- src/index.js line 653 exposes a generic GET /api/market route, but current Koin Home/Arena renderers do not call it. The legacy trade view calls the generic endpoint separately.
- The exact four-symbol/five-timeframe provider probe passed technically in Run 625, but no Koin Member loading, fresh, stale, closed, disconnected, retry, error or fallback state is wired. Visual/browser acceptance remains open.
- No UI source, public/auth page, CSS or route was changed during Gate 0.

Evidence: docs/gate0/evidence/run625-live-production-d1-and-market-api-acceptance-20261230.md.


## Run 633 — all 14 Member derived states and Admin Winrate UI reconciliation (2026-12-30T16:29:18+07:00 Asia/Jakarta)

Current source: main HEAD 41f0116a1629fdaedbdd035d454d587c6a737f7c; src/ui.js blob bb73f7d4692acde9a56854ede8ba950310c8e3b9. The existing audit branch contains the same src/ui.js blob.

| ZIP state | Current source ownership | Existing source-test evidence | Finding |
|---|---|---|---|
| 10 Drawer Navigasi | globalMenu() lines 3938–3950 | member-koin-ui.test.mjs 146–154; user-navigation.test.mjs 37–54 | Drawer destinations exist. |
| 11 Pilih Grafik | memberKoinArenaView() 5079–5097; memberKoinAllSymbolsView() 5099–5109; memberKoinModalHtml('stage') 5111–5116 | member-koin-ui.test.mjs 51–103, 278–298 | Four canonical symbols are selectable; all quote fields remain placeholders. |
| 12 Pratinjau Ronde | memberKoinModalHtml('preview') returns memberKoinConfirmHtml() | member-koin-ui.test.mjs 80–103 | Same bottom sheet is used. |
| 13 Konfirmasi Mulai | memberKoinConfirmHtml() 5117–5127 and direction handler in click listener 5372 | member-koin-ui.test.mjs 80–103, 216–230 | Same sheet; no second modal. |
| 14 Pemrosesan | submitMemberKoinRound() 4957–5021 | member-koin-ui.test.mjs 216–230, 327–336 | Confirm button becomes disabled and changes to “Memproses ronde…”. Batal and direction controls remain enabled while request is in flight. |
| 15 Ronde Berjalan Aktif | memberKoinRoundsView() 5158–5162; updateMemberKoinPolling() 4934–4948 | Round-flow and polling source assertions | Active-round view/polling exists; no dedicated browser acceptance for active-state recovery was found. |
| 16 Ronde Selesai | memberKoinOutcomeRecord() 4893–4900; memberKoinOutcomeModalHtml() 5129–5153 | member-koin-ui.test.mjs 300–315 | UI maps authoritative MENANG/KALAH records to WIN/LOSS presentation and displays Indonesian terminal labels. |
| 17 Detail Log Ronde | openMemberKoinRound() 5024–5028; memberKoinRoundDetailView() 5181–5208 | member-koin-ui.test.mjs 171–183 | Detail fields include policy snapshot and ledger-derived before/after balance. |
| 18 Detail Riwayat Koin | openMemberKoinLedgerItem() 5029–5035; memberKoinLedgerDetailView() 5239–5259 | koin-member-detail-ui.test.mjs 7–23 | Ledger detail is source-tested. |
| 19 Detail Notifikasi | openMemberKoinNotification() 5037 onward; memberKoinNotificationDetailView() 5260–5277 | koin-member-detail-ui.test.mjs 25–49 | Notification detail is source-tested and uses the authenticated inbox result. |
| 20 Sub-Halaman Profil | memberKoinAccountView() 5302–5310; memberKoinPasswordView() 5311–5315; memberKoinVerificationView() 5316–5323; memberKoinSettingsView() 5324–5329 | member-koin-ui.test.mjs 105–144 | Views exist; verification submission is explicitly unavailable. |
| 21 Konfirmasi Keluar | memberKoinLogoutConfirmHtml() 5154–5156; click handler 5374 | member-koin-ui.test.mjs 239–248 | Logout requires explicit confirmation. |
| 22 Empty States | Shared memberKoinEmptyState() and page-specific empty renderers | Log empty state asserted at member-koin-ui.test.mjs 157–169 | No complete 14-state empty/error/insufficient-Koin browser matrix was found. |
| 23 Top Up Placeholder | memberKoinLogView() 5165–5177 | member-koin-ui.test.mjs 157–183 | “Segera Hadir” button is disabled; no Top Up detail route in current main UI. |

### Three Admin Winrate mockups

- Global control: adminView() builds the Global form at lines 4682–4684; submit handler posts to /api/admin/koin/policies/global at 5495–5500.
- Per User control: the Per User form is at 4685–4686; submit handler posts to /api/admin/koin/policies/per-user at 5502–5508.
- Audit Log: the Admin audit-log panel is at 4694, but the view data source is generic GET /api/admin/audit (4610–4618) and it renders actor/action/entity only (4647–4650). The UI does not directly load the koin_policy_audit detail feed. The three mockups are therefore represented as two policy controls plus a generic audit panel, not three fully verified dedicated policy screens.

### Source-proven acceptance gaps

1. Bottom navigation DOM order at src/ui.js 3798–3801 is Home → Arena → Log → Profil. The approved ZIP requires Beranda → Log → Arena → Profil. member-koin-ui.test.mjs 260–268 and user-navigation.test.mjs 12–24 currently assert the older Home → Arena → Log → Profil order, so CI success does not establish compliance with the final ZIP.
2. memberNavTarget() at 4856–4868 maps koin-round-detail to results and profile subpages (account-settings, koin-password, koin-verification, koin-settings) to profile, so those detail/secondary routes can retain a primary-tab highlight contrary to the approved no-highlight rule.
3. The confirmation copy at line 5126 is shorter than the required disclosure. It currently says: “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” It does not render the full required disclosure sentence with the effective percentage and GLOBAL/PER USER source in the same disclosure.
4. During processing, only the confirm button is disabled; the Batal and direction buttons remain enabled. This does not enforce the locked post-submit state required for State 14.
5. CSS source tests assert breakpoints at 360, 390, 391–430 and 761+ px (member-koin-ui.test.mjs 185–202), but no new browser screenshot or interactive viewport acceptance at 360/390/430/desktop was captured in this run.
6. Direct source tests exist for ledger and notification detail (koin-member-detail-ui.test.mjs 7–49), but there is no complete state-by-state browser test matrix for all 14 states, loading/error/reconnect and empty/insufficient-Koin states.

No frontend source was changed during this Gate 0 run. These findings remain release acceptance blockers.

## Run 638G — Arena preview/confirm, disclosure and Top Up UI contract

Current main source inspection:

- `src/ui.js:3270`: `.biner-koin-modal-backdrop` is a fixed overlay with `align-items:flex-end` on mobile; desktop media query centers the same panel. This confirms bottom-sheet-like presentation on mobile.
- `src/ui.js:4883`: `submitMemberKoinRound()` creates/reuses one idempotency key and sends one `POST /api/koin/rounds`. It is called only by the `data-koin-round-confirm` handler at line 5298.
- `src/ui.js:5037` `memberKoinModalHtml()` opens the preview state. The `data-koin-preview` handler at line 5298 only inserts the preview overlay; it does not call the round API or reserve Koin. Selecting NAIK/TURUN replaces the existing overlay with `memberKoinConfirmHtml()`; it is not stacked with a second visible overlay. Batal/close removes the current overlay. Only Confirm sends the request.
- `src/ui.js:5043-5052`: confirmation shows effective winrate and source separately, plus “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” The exact BOS-required disclosure sentence is not present; wording/structure needs adjustment in a later UI phase.
- `src/ui.js:5102`: Top Up is an inert disabled placeholder “Top Up Segera Hadir” with disabled button “Segera Hadir”; no `data-koin-topup` handler or top-up API path was found.
- This is current-main source evidence only; active production v89 lacks the Market Reference surface and exact disclosure and is not at current-main parity.

## Run 645 current-main source reconciliation — 2026-12-30T23:38:14+07:00

Current main src/ui.js maps the nine Member destinations to existing view functions:
- Beranda Gim: memberKoinHomeView, line 4986.
- Arena Tantangan: memberKoinArenaView, line 5005.
- Ronde Berjalan: memberKoinRoundsView, line 5084.
- Log Ronde: memberKoinLogView, line 5091.
- Statistik & Performa: memberKoinStatsView, line 5136.
- Tas Koin: memberKoinBagView, line 5153.
- Profil & Keamanan: memberKoinProfileView, line 5210.
- Notifikasi: memberKoinNotificationsView, line 5256.
- Pusat Bantuan: memberKoinHelpView, line 5265.

Primary navigation route keys are home, results, arena and profile; secondary routes use the Member back-stack/fallback mapping. This source inventory does not prove all 14 derived states and three Admin Winrate screens have passed live responsive acceptance.

Market Reference remains a visible placeholder: quote values are “—”, the UI says the feed is unavailable, and the chart is a placeholder. No Koin-specific timeframe controls were found. Current confirmation text is shorter than the exact approved disclosure. These remain UI acceptance gaps.

## Run 650 — authoritative 26-artboard source map

Authority checked against `09_MOCKUP_REFERENSI/README_MOCKUP.md`, `00_REGISTER_REVISI_ARTBOARD.md`, and `02_MATRIKS/03_MATRIKS_23_ARTBOARD.md`: 9 primary Member artboards + 14 derived states + 3 Admin Winrate artboards. The ZIP is unchanged. Source evidence below is the QA candidate after mainline reconciliation, commit `63895459598805640eb760824762b565e6a52e30`; production remains Worker v89.

### Nine primary Member artboards

| # | Artboard | SPA route key | Renderer/source |
|---|---|---|---|
| 01 | Beranda Gim | `home` | `memberKoinHomeView()`, `src/ui.js:4992` |
| 02 | Arena Tantangan | `arena` | `memberKoinArenaView()`, `src/ui.js:5011` |
| 03 | Ronde Berjalan | `contracts` | `memberKoinRoundsView()`, `src/ui.js:5098` |
| 04 | Log Ronde | `results` | `memberKoinLogView()`, `src/ui.js:5105` |
| 05 | Statistik & Performa | `profit` | `memberKoinStatsView()`, `src/ui.js:5150` |
| 06 | Tas Koin | `sim-wallet` | `memberKoinBagView()`, `src/ui.js:5167` |
| 07 | Profil & Keamanan | `profile` | `memberKoinProfileView()`, `src/ui.js:5224` |
| 08 | Notifikasi | `messages` | `memberKoinNotificationsView()`, `src/ui.js:5270` |
| 09 | Pusat Bantuan | `help` | `memberKoinHelpView()`, `src/ui.js:5279` |

### Fourteen derived states

| # | State | Route/component/state owner | Verified behavior |
|---|---|---|---|
| 10 | Drawer Navigasi | `globalMenu()` at `src/ui.js:3912`; drawer state and `memberNavTarget()` at 4786 | Drawer destinations are separate from the four bottom-nav destinations. |
| 11 | Pilih Grafik | `all-symbols`; `memberKoinAllSymbolsView()` at 5031 | Selects BTC/USDT, ETH/USDT, XAU/USD, EUR/USD. This is a route state, not a market outcome source. |
| 12 | Pratinjau | `memberKoinModalHtml('preview')` at 5043 | Opens the single preview/confirm bottom sheet. |
| 13 | Konfirmasi | `memberKoinConfirmHtml()` at 5054 | Direction, stake, duration, effective winrate and non-cash disclosure are shown in the same sheet; no second modal. |
| 14 | Pemrosesan | `submitMemberKoinRound()` at 4889; `state.koinBusy` | Submit button is busy/disabled; one POST with an Idempotency-Key. |
| 15 | Ronde Aktif | `contracts`; `memberKoinRoundsView()` at 5098 | Shows server records with RUNNING status. |
| 16 | Ronde Selesai | `memberKoinOutcomeModalHtml()` at 5069 | Terminal database outcomes are MENANG/KALAH; the UI renders Indonesian labels. |
| 17 | Detail Log Ronde | `koin-round-detail`; `memberKoinRoundDetailView()` at 5121 | Detail is keyed by the selected server round record. |
| 18 | Detail Riwayat Koin | `koin-ledger-detail`; `memberKoinLedgerDetailView()` at 5188 | Detail is keyed by the selected ledger record. |
| 19 | Detail Notifikasi | `koin-notification-detail`; `memberKoinNotificationDetailView()` at 5200 | Detail is keyed by the selected notification. |
| 20 | Sub-Halaman Profil | `account-settings`, `koin-password`, `koin-verification`, `koin-settings`; renderers at 5242–5264 | Secondary profile pages use back context; profile subpages map to the Profile tab. |
| 21 | Konfirmasi Keluar | `memberKoinLogoutConfirmHtml()` at 5094 | Separate confirmation state before logout. |
| 22 | Empty States | `memberKoinEmptyState()` at 4987 | Shared empty-state renderer reused by home, rounds, log, bag and notifications. |
| 23 | Top Up Placeholder | `results` route, `memberKoinLogView()` at 5105; `topup` subtab at 5113–5117 | Displays “Segera Hadir”; action button is disabled. No Koin top-up API is called by this view. |

### Three Admin Winrate artboards

- Global Winrate: Admin route, `adminTab='winrate'`, `adminView()` at `src/ui.js:4536`, form `admin-koin-global-form` at 4598.
- Per User Winrate: same Admin Winrate tab, form `admin-koin-user-form` at 4604.
- Policy history/audit: `globalHistory` and `userPolicyRows` at 4618 and the Admin Koin audit data.

**Gap:** source currently composes the three Admin Winrate artboards as sections within one Winrate tab; separate route-level screen transitions for all three artboards are not present. This is recorded as a Phase 1 UI acceptance gap, not falsely marked complete.

### Shared ownership, fetch/cache, states and navigation

- Drawer/bottom navigation: `globalMenu()`, `memberNavTarget()`, and `render()` in `src/ui.js`. The bottom nav has four destinations: home, arena, results, profile. Secondary routes contracts/profit/sim-wallet/messages/help/details do not highlight a tab; profile subpages map to Profile.
- Data fetch/cache: `loadMemberKoinData()` at 4834 loads policy/account/rounds and optional ledger; `loadMemberKoinNotifications()` at 4860 loads notifications; `submitMemberKoinRound()` at 4889 sends the round request. Client data is held in UI state; server remains authoritative.
- Loading/error/empty: `state.koinRefreshing`, `state.koinBusy`, `state.koinError`, and `memberKoinEmptyState()`.
- CSS: Member Koin screen styles and markup are embedded in the large `src/ui.js` module; no separate Koin CSS module was found. Shared/legacy CSS is still co-located.
- Member route allowlist excludes legacy `deposit`, `withdraw`, `exchange`, `trade` and `transactions` page keys. Legacy application endpoints/pages still exist outside the Koin Member route and are separately inventoried.
- Existing relevant tests include `tests/member-koin-ui.test.mjs`, `tests/koin-engine.test.mjs`, `tests/koin-engine-d1.integration.test.mjs`, `tests/koin-scheduled-recovery.test.mjs`, and `tests/trade-ui-regression.test.mjs`. Candidate CI after merge is still running; no candidate test pass is claimed yet.

\n\n## Run 658 production UI parity and result-state finding\n\n- Current main `src/ui.js` Member functions contain no `Rp`, `IDR` or `DATA CONTOH`, and use the four approved symbol labels as placeholders. Deployed Worker v89 instead uses five `.vxc` symbols on Home and six on Arena, including CADJPY/EURCAD/XAG; it presents UP/DOWN rather than NAIK/TURUN. Production UI parity is NO-GO.\n- Current main and v89 confirmation do not contain the exact required disclosure sentence. Main shows effective Winrate/source in a separate field.\n- Known result UI defect: Koin engine returns `MENANG`/`KALAH`, but the result modal/render guard accepts only `WIN`/`LOSS`; current UI test asserts the latter only. Fix and cross-module regression test are required after Gate 0 GO.\n- Top Up log tab renders a disabled `Segera Hadir` placeholder; its handler only changes the selected log tab.\n- Detailed source hashes and evidence: [Run 658](evidence/run658-live-d1-worker-market-ci-20261231.md).

## Run 667 — Member Market Reference wiring (2026-12-31)

- Current main `src/ui.js` blob `42ff35cb316b221f7deb80b0598f4f821d11be34`: Member home renders four required symbols as static placeholders around line 4994; no live quote is displayed.
- The shared `refresh()` function around line 4034 fetches `/api/market` only when `state.user` is absent; authenticated users skip the market request.
- The Member route allowlist around line 5277 excludes legacy `trade` and `legacy-trade` pages, so the old chart/interval controls are not the approved Member Market Reference implementation.
- Required 1m/5m/15m/30m/1H timeframe selector, per-symbol live/stale state and Member feed hooks remain BELUM DIKETAHUI / not implemented in the authenticated Member area.


## Run 679 — authenticated Member route, Top Up and disclosure recheck (2027-01-01T07:34+07:00)

Current main `src/ui.js` blob: `42ff35cb316b221f7deb80b0598f4f821d11be34`.

- `render()` around line 5277 restricts authenticated `userArea` page state to the Member allowlist and overrides `home`, `arena`, `contracts`, `results`, `profit`, `sim-wallet`, `help`, `profile`, `messages` and Koin detail routes with Member Koin views. Legacy `trade`, `legacy-trade`, wallet, exchange and old contract pages are not in this normal authenticated Member allowlist.
- Legacy shared UI still contains Rp/IDR and `DATA CONTOH` strings in old simulator/trading pages (for example around lines 3967–3969 and 4176–4179). The normal authenticated Member render path overrides or rejects those legacy routes. Direct stale-route browser reachability and route-tampering behavior still need browser acceptance; the shared bundle alone is not proof of runtime isolation.
- Member Log's Top Up panel around line 5102 is a disabled `Segera Hadir` button with explanatory text. The Member UI has no active Top Up action in the visible handler; Top Up remains inert in the inspected path.
- `memberKoinConfirmHtml()` around line 5043 shows effective Winrate/source as separate fields and states that the graph is visual-only, but its disclosure text is shorter: “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” It does **not** contain the exact required sentence with configured Admin Winrate and the effective `[nilai]% ([GLOBAL/PER USER])` value. This is a confirmed acceptance gap.
- Arena has one shared modal component for preview/confirmation; PRATINJAU passes an empty direction and NAIK/TURUN supplies direction. A separate `data-koin-stage-open` symbol-selection modal path also exists; whether the complete interaction matches the one-bottom-sheet/no-second-modal acceptance remains BELUM DIKETAHUI pending browser flow capture.
- `memberKoinNotice()` around line 4800 discloses closed-loop non-cash Koin and prohibits purchase/sale/transfer/cash-out, but it does not replace the exact pre-confirmation disclosure requirement.

**Acceptance:** partial. Normal Member route override and disabled Top Up are source-confirmed; exact disclosure and complete browser flow remain FAIL/BELUM DIKETAHUI. No UI, public page, auth page or production change was made.


## Member Arena and confirmation source recheck — 2027-01-01 10:50 WIB

- memberKoinArenaView() lists the four approved symbols and renders unavailable quote/chart placeholders. No timeframe selector or live OHLC data hook is evidenced in this function.
- memberKoinAllSymbolsView() lists the same four symbols with unavailable Bid/Ask/change placeholders.
- memberKoinConfirmHtml() is the single preview/confirmation sheet, but its disclosure copy is shorter than the exact BOS sentence and does not include the effective Winrate value and source in the required format.
- memberKoinLogView() retains a Top Up tab with a disabled Segera Hadir button; the placeholder has no interactive modal in this view.
- The Member Koin screen blocks inspected do not display Rp/IDR conversion. Legacy IDR/trading code remains elsewhere in the shared UI file and is not proven reachable from the authenticated Member Koin routes by this source check.

These source facts do not close the remaining live-feed, disclosure, route smoke or visual acceptance items.


### Run G0-R682 — active Member route and disclosure recheck (2027-01-01 11:39 WIB)

- `render()` restricts Member pages to Koin routes/states (home, arena, rounds, log, stats, Koin bag, help, profile/settings, notifications and detail states). Legacy `transactions`, `deposit`, `exchange`, `withdraw`, `trade` and `legacy-trade` pages are not accepted for a Member session and are reset to `home`.
- Active Member `memberKoin*` view functions contain no `Rp`, `IDR`, `kurs` or `DATA CONTOH`. The old strings remain in legacy view source but are not part of the active Member render path.
- Top Up is a disabled `Segera Hadir` placeholder in the Log tab; the Member UI contains no Top Up API/action reference.
- The preview shows effective Winrate and source scope, but its copy does not equal the exact required BOS disclosure sentence. Exact text is still a Gate 0 acceptance gap.

## Run G0-R685 — Member renderer and disclosure source check

- Current main active Member portal overrides legacy `profile` and `sim-wallet` routes with Koin-specific `memberKoinProfileView` and `memberKoinBagView`; `trade` is remapped to `arena`. Legacy IDR/USDT wallet prototype functions remain in the source bundle but are not selected by the active Member renderer. Koin bag contains ledger history and no Top Up control.
- Member Home/Arena displays the four approved symbols; Arena exposes 15s/30s/45s/60s/5m round durations. Market quote/chart content is placeholder only.
- Preview/confirm is a single Koin confirmation sheet with one `Konfirmasi & Mulai Ronde` action. The current disclosure copy is not an exact match for the BOS-required sentence; effective winrate and scope are displayed separately. Treat exact-copy correction as a post-Gate-0 UI acceptance item.

## Run G0-R695 — Member UI production parity (2027-01-01 23:24 WIB)

- Active Worker v89 source-map: Home has five legacy quote symbols; Arena and All Symbols have six legacy `.vxc` symbols; the Top Up detail says `BELUM TERSEDIA`, not the required `Segera Hadir` disabled placeholder.
- The v89 Member role allowlist excludes legacy deposit/withdraw/exchange routes, so those old pages are not part of the authenticated Member route set; API routes are also disabled.
- Current main `src/ui.js`: Home/Arena/All Symbols use the four canonical symbols; Log Top Up has a disabled `Segera Hadir` button; preview/confirm is rendered as one bottom sheet with direction controls.
- Current main pre-confirmation disclosure is abbreviated and not text-identical to BOS's required sentence. Market price feed remains unavailable in Member UI.
- Existing source maps identify Member view functions, but full 9-screen/14-state responsive and live-data acceptance remains unverified.
- Evidence: [Run G0-R695](docs/gate0/evidence/run695-production-worker-d1-member-source-audit-20270101-2324.md).


## Run G0-R696 — deployed Member route ownership recheck (v93 source)

- Exact source: `src/ui.js` at deployed commit `5b37d86efd7141f8c38c5500ff0f167d57703c5a`, `render()` around line 5852.
- Member mode is selected only for `state.user.role === 'user'` and `state.portal === 'user'`. The Member route allowlist includes `home`, `arena`, `contracts`, `results`, `profit`, `sim-wallet`, `help`, `profile`, `messages`, `koin-round-detail`, `koin-topup-detail`, `koin-ledger-detail`, `koin-notification-detail`, `koin-password`, `koin-sessions`, `koin-verification`, `koin-settings`, `koin-about`, and `all-symbols`. Disallowed pages are reset to `home`.
- In Member mode, `sim-wallet` is overridden to `memberKoinBagView`; old `deposit`, `withdraw`, `exchange`, and legacy trading views are not in the Member allowlist. Their source remains in the bundle, but Member route reachability is not established.
- `koin-topup-detail` is explicitly allowed and maps to `memberKoinTopupDetailView`. `memberKoinLogView` includes a Top Up tab/card, and `loadMemberKoinData` unconditionally calls `GET /api/koin/topups?limit=50` even when the Top Up tab is not selected.
- This proves Top Up is not an inert no-API placeholder in the deployed source. It does not establish that all 9 artboards/state variants meet the ZIP acceptance; loading/error/cache and control-by-control tests remain incomplete.


## G0-R704 — exact Member source map and bottom-navigation discrepancy (2027-01-02)

Current main source blobs: `src/ui.js` `42ff35cb316b221f7deb80b0598f4f821d11be34`; `src/index.js` `d44b03c4647336718de6e3e606899743bdec4a81`.

| Locked artboard | SPA state | Renderer in `src/ui.js` |
|---|---|---|
| Beranda Gim | `home` | `memberKoinHomeView()` |
| Arena Tantangan | `arena` | `memberKoinArenaView()` |
| Ronde Berjalan | `contracts` | `memberKoinRoundsView()` |
| Log Ronde | `results` | `memberKoinLogView()` |
| Statistik & Performa | `profit` | `memberKoinStatsView()` |
| Tas Koin | `sim-wallet` | `memberKoinBagView()` |
| Profil & Keamanan | `profile` | `memberKoinProfileView()` |
| Notifikasi | `messages` | `memberKoinNotificationsView()` |
| Pusat Bantuan | `help` | `memberKoinHelpView()` |

Secondary states: `all-symbols`, `koin-round-detail`, `koin-ledger-detail`, `koin-notification-detail`, `account-settings`, `koin-password`, `koin-verification`, `koin-settings`. Shared controls are `memberKoinHeader()`, `memberBackControl()`, `memberNavigate()`, `memberBack()`, `memberKoinModalHtml()`, `memberKoinConfirmHtml()`, `memberKoinOutcomeModalHtml()`, and `memberKoinEmptyState()`.

**Confirmed navigation gap:** `memberNavTarget('all-symbols')` returns `arena`, and `memberNavTarget('koin-round-detail')` returns `results`. The renderer uses this value for active bottom navigation, so those two secondary/detail states highlight Arena and Log. BOS's locked rule requires secondary/detail pages to highlight no tab. Other secondary states return a non-primary target or blank; `account-settings` and password/verification/settings map to Profile. The two mismatches are recorded as open acceptance defects; no source correction was made before Gate 0 GO.

Data loading: `loadMemberKoinData()` requests `GET /api/koin/policy`, `/api/koin/account`, `/api/koin/rounds?status=all`, and optional `/api/koin/ledger?limit=100`; `updateMemberKoinPolling()` uses 2-second refresh while a round is running and 30 seconds otherwise; `submitMemberKoinRound()` posts `/api/koin/rounds` with a client idempotency key and no client-supplied owner ID. Loading/error state uses `koinRefreshing`, `koinBusy`, `koinError`; empty state uses `memberKoinEmptyState()`. Member CSS is co-located in `src/ui.js`.

Three Admin Winrate artboards are not separate route transitions: `adminView()` loads Admin Koin overview/policies and renders Global slider, Per User slider, and policy history within `adminTab='winrate'`. The current Admin screen uses `GET /api/admin/koin/overview`, `GET /api/admin/koin/policies`, `POST /api/admin/koin/policies/global` and `POST /api/admin/koin/policies/per-user`. The three-section source structure exists, but separate artboard navigation remains unproven.

Existing UI test inventory: 27 named tests in `tests/member-koin-ui.test.mjs`, plus Admin slider/navigation tests. Source tests do not yet prove all responsive interaction states at 360/390/430/desktop. Market quote/timeframe UI remains placeholder-only in current main; exact pre-confirmation disclosure text remains shorter than the required BOS sentence.

## G0-R707D — active Member route and Top Up placeholder verification (2027-01-02T08:22+07:00)

Current main `src/ui.js` maps authenticated `role=user` pages to Koin-specific views: `home` → Member Home, `arena` → Arena, `contracts` → Ronde Berjalan, `results` → Log, `profit` → Statistik, `sim-wallet` → Tas Koin, `messages` → Notifikasi, `profile` → Profil, and `help` → Pusat Bantuan. Legacy IDR prototype functions remain in the file but are not selected by this active Member-role view map.

The active Log Top Up tab renders “Top Up Segera Hadir” with a disabled “Segera Hadir” button and no payment action. This is the current-main UI path; PR #176 candidate has separate active Top Up API/config code and is not production.
Evidence: [G0-R707](evidence/run707-production-qa-parity-restore-guard-20270102-0822.md).


## G0-R718C — Member route dispatch and cash-boundary source verification (2027-01-02T17:45+07:00)

Current `src/ui.js` blob `42ff35cb316b221f7deb80b0598f4f821d11be34` is identical on main and the audit branch. For authenticated Member sessions (`role=user`, `portal=user`), `render()` enforces a Koin-only route allowlist and overrides generic legacy view functions with the v1.1 Member view functions. The Member drawer likewise exposes only approved Koin destinations.

- Profile -> `memberKoinProfileView()`; Tas Koin -> `memberKoinBagView()`; Log -> `memberKoinLogView()`; Help -> `memberKoinHelpView()`; notifications -> `memberKoinNotificationsView()`.
- Legacy generic `profileView()`, `depositView()`, `withdrawView()`, `exchangeView()`, old trading and wallet functions remain in shared source but are not selected by the authenticated Member route registry. Disallowed legacy routes are reset to Home.
- Static scan of all 17 Member Koin screen/detail functions: zero actual Rp-number, IDR, DATA CONTOH, Dipay, QRIS, Deposit or Withdraw content. The only Top Up UI is an unavailable notice/FAQ and a Log placeholder whose action button is disabled and labeled “Segera Hadir”.
- Existing `tests/member-koin-ui.test.mjs` covers Koin-only route dispatch, legacy financial/sample content exclusion, Top Up disabled placeholder, Member drawer and four-tab navigation. It passed in exact-head CI #53285893216 (440/440).

This closes the source-level Member cash-display check for current main, but does not prove every live runtime route. The legacy functions remain in shared source for non-Member paths; public/auth pages remain frozen. Evidence: [G0-R718C](evidence/run718c-member-ui-public-visual-review-20270102.md).


## G0-R720C — authenticated Member renderer and non-cash UI proof

Current main src/ui.js render() maps authenticated Member role to the Koin-specific view functions: memberKoinHomeView, memberKoinArenaView, memberKoinRoundsView, memberKoinLogView, memberKoinStatsView, memberKoinBagView, memberKoinProfileView, memberKoinNotificationsView and memberKoinHelpView. Detail views are separately mapped. The generic legacy renderer still contains old IDR/sample prototypes, but these are overridden for the authenticated Member path. tests/member-koin-ui.test.mjs verifies active Member screens do not render DATA CONTOH/IDR/legacy trading/deposit/withdrawal content and verifies Top Up is a disabled Segera Hadir placeholder with no Top Up API call. Main has 27 such tests; PR #170 candidate has 30 and passed its exact-head 520/520 suite. Full 9-screen/14-state/3-Admin visual and viewport acceptance remains incomplete.
