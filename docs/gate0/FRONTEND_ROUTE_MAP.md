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