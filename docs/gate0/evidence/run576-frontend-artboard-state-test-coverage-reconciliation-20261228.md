# Run 576 — Frontend artboard, state, test-coverage and navigation reconciliation

**Timestamp:** 2026-12-28T10:29:46+07:00 (Asia/Jakarta)  
**Task ID:** G0-576-FRONTEND-ARTBOARD-STATE-TEST-COVERAGE-AND-NAV-CONTRACT-RECONCILIATION-001  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** archive test PASS; embedded `MANIFEST.json` lists 64 files and all 64 file byte lengths/SHA-256 digests verified. The root README, master plan, product decision, revision note, Admin Winrate specification, artboard register, interaction flow and QA acceptance were reopened. The ZIP's 0.89–0.95 profit-factor text is superseded only for that value by BOS's 19 December correction: (r=0.85)–(0.95), step 0.01; the UI's 1.85x–1.95x total-return label is consistent with the override.

## Baseline identity recheck

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch pre-run HEAD: `8639992380cda8a10ac25ac4d007885c2b4e1560`.
- `src/ui.js` blob SHA on both `main` and `audit/gate0-v11`: `bb73f7d4692acde9a56854ede8ba950310c8e3b9` (same source; this run changed documentation only).
- Cloudflare read-only architecture response: Worker `biner`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 read-only table inventory: 24 application tables. Latest applied migration remains `0028_winrate_multiplier_contract.sql` (migration ID 28). Read-only counts: Owner 0, `owner_guard` rows 0, Koin accounts 0, Koin ledger rows 0, Koin rounds 0, Koin policy versions 0. D1 Studio reports zero rows written for the queries. No DDL/DML was issued.

## Nine primary artboards — current-main source map

The nine artboards are registered in the ZIP. Their active authenticated Member SPA state keys and renderers are:

| Artboard | SPA state | Active renderer | Current source/data evidence and gap |
|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()`, `src/ui.js:5060–5077` | Uses session Member, `koinAccount`, `koinRoundStats`, and `koinRounds`. Market rows are placeholders (“Feed visual belum tersedia”). The shared Koin loader error is visibly rendered on Home; equivalent per-artboard error/retry presentation is not established. |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()`, `src/ui.js:5079–5097` | Uses selected symbol/amount/duration, account and effective policy. Four required symbols and five durations exist. No authenticated Member Market Reference fetch or approved timeframe selector is wired. The primary Arena search input has no input handler; the separate All Symbols search does. |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()`, `src/ui.js:5158–5163` | Filters only `RUNNING` rounds and shows the shared empty-state helper otherwise. Polling is 2 seconds while a RUNNING round exists. Technical pending/recovery states are not a separate rendered state. |
| 04 Log Ronde | `results` | `memberKoinLogView()`, `src/ui.js:5165–5179` | Uses settled rounds, date range and Semua/MENANG/KALAH filters. Top Up tab opens a placeholder with disabled CTA; the tab itself remains selectable. |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()`, `src/ui.js:5210–5225` | Derives metrics from settled rounds for Hari Ini/7 Hari/30 Hari. No independently fetched analytics/chart source is evidenced in this renderer. |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()`, `src/ui.js:5227–5237` | Uses account totals and loaded ledger entries. Ledger detail is selected from the loaded account state rather than fetched as a separate resource. |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView()`, `src/ui.js:5284–5301` | Uses the authenticated `state.user`; links to account, password, verification and settings subroutes. Separate device/session and notification-preference subpages are not present in this map. |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()`, `src/ui.js:5330–5338` | Reuses the authenticated inbox and `notificationListHtml(true)`; filters Semua/Ronde/Sistem. Notification reads use the existing `/api/notifications` endpoint. |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()`, `src/ui.js:5339–5350` | Six FAQ entries and local text search are rendered in source. A remote support channel or support-ticket route is not evidenced. |

The authenticated render ownership is enforced in `render()` at `src/ui.js:5351`: the nine legacy route keys are replaced with the v1.1 Member renderers, with secondary detail/profile routes registered alongside them. These are SPA state keys, not nine separate URL paths.

## Fourteen derived states — source and acceptance trace

| Artboard/state | Current implementation | Verified gap |
|---|---|---|
| 10 Drawer Navigasi | `globalMenu()`, `src/ui.js:3938–3943`; open/close/Escape handling at `5362` and `5372`. | Drawer has ten links, but direct shortcuts to Ronde Berjalan, Statistik and Tas Koin are absent from the ZIP's secondary destinations. |
| 11 Pilih Grafik | `memberKoinAllSymbolsView()` `5099–5109`; symbol modal `memberKoinModalHtml()` `5111–5116`. | All Symbols search is handled; the primary Arena search is not. Quote fields are placeholders and timeframe selection is absent. |
| 12 Pratinjau | `memberKoinModalHtml('preview')` calls `memberKoinConfirmHtml()` at `5111–5112`. | Preview reuses `state.koinPreviewDirection`; close/Batal removes the DOM overlay but does not clear the prior direction. A later PRATINJAU can therefore retain a stale direction. |
| 13 Konfirmasi Mulai Ronde | Same `memberKoinConfirmHtml()` at `5117–5127`; direction selection replaces the same overlay. | One bottom sheet is used, not a second modal. The visible disclosure is shorter than the exact BOS-required sentence and does not include the explicit “[value]% ([GLOBAL/PER USER])” wording. |
| 14 Pemrosesan Ronde | `submitMemberKoinRound()`, `4957–5022`; confirm button becomes disabled and says “Memproses ronde…”. | Idempotency key/payload is retained in sessionStorage for uncertain failures. Batal and direction controls remain active while the request is in flight; no separate processing route exists. |
| 15 Ronde Berjalan Aktif | `memberKoinRoundsView()`, `5158–5163`; `updateMemberKoinPolling()`, `4930–4948`. | Only RUNNING is displayed. Technical pending/processing/disconnected/reconciliation states are not independently represented. |
| 16 Ronde Selesai | `memberKoinOutcomeRecord()`, `4893–4902`; `memberKoinOutcomeModalHtml()`, `5130–5153`. | Result overlay accepts only WIN/LOSS and labels MENANG/KALAH. However `memberKoinRoundCard()` maps every unknown outcome to “SELESAI” at `4950–4955`, contrary to the explicit technical-state distinction. |
| 17 Detail Log Ronde | `openMemberKoinRound()`, `5024–5028`; `memberKoinRoundDetailView()`, `5181–5209`. | A server detail GET is used; browser resource-ID tampering acceptance is not part of the frontend test evidence. |
| 18 Detail Riwayat Koin | `openMemberKoinLedgerItem()`, `5029–5035`; `memberKoinLedgerDetailView()`, `5239–5260`. | Detail is selected from the currently loaded ledger array; no separate detail endpoint is called by this UI action. |
| 19 Detail Notifikasi | `openMemberKoinNotification()`, `5037–5049`; `memberKoinNotificationDetailView()`, `5261–5277`. | Uses the current inbox item and marks it read via POST before rendering detail. |
| 20 Sub-Halaman Profil | `account-settings`, `koin-password`, `koin-verification`, `koin-settings`, `5302–5324`. | Four subroutes exist. The complete ZIP subpage/controls acceptance and browser screenshots are not evidenced. |
| 21 Konfirmasi Keluar | `memberKoinLogoutConfirmHtml()`, `5154–5156`; confirmation handler at `5374`. | Explicit Batal/Keluar confirmation exists before the role-specific logout endpoint. |
| 22 Empty States | `memberKoinEmptyState()`, `5055–5057`, plus per-view empty branches. | Several empty branches exist, but all five ZIP conditions have not been independently screenshot/interaction tested. |
| 23 Top Up Placeholder | `memberKoinLogView()`, `5173–5178`. | Placeholder CTA is disabled and no Top Up API is called by this view. The Top Up tab remains selectable; full no-overlay/no-network/no-ledger browser proof is not present. |

## Three Admin Winrate artboards

- Artboard 24 Global and artboard 25 Per User are both rendered inside one `winrate` panel, not separate artboard-level screens. Evidence: `adminView()` at `src/ui.js:4609–4695`; Global and Per User forms at `4682–4688`; one `panel('winrate', winratePanel)` at `4693`.
- Artboard 26 uses the generic `audit-log` panel at `4694`. Its visible table contains only time, actor and action/entity. Scope, target user, before/after, reason, effective time and policy version are not all displayed there.
- The current Winrate panel has 0–100 step-0.01 Global and Per User sliders and policy history. Visible schedule, expiry/disable and Global pause/resume controls were not found in the active Admin panel.
- Tests cover the current combined panel and sliders; they do not prove three separate Admin artboards.

## Navigation, drawer, data and CSS

- Current bottom navigation in `src/ui.js:3797–3802` is Home → Arena → Log → Profil. Required order is Home → Log → Arena → Profil. The current source test explicitly asserts the old order; the current test suite therefore codifies a product mismatch.
- `memberNavTarget()` at `4856–4867` maps `koin-round-detail` to Log, `account-settings`/`koin-password`/`koin-verification`/`koin-settings` to Profil and `all-symbols` to Arena. Those secondary/detail destinations currently highlight a parent tab, while the locked rule requires no active tab on secondary/detail screens.
- Member drawer source is `globalMenu()` at `3938–3943`: Home, Arena, Log, Profil, Data Akun, Ubah Kata Sandi, Verifikasi, Notifikasi, Pengaturan and Pusat Bantuan.
- `loadMemberKoinData()` at `4903–4929` loads policy, account, all rounds and optionally ledger using `Promise.allSettled`. Data is held in in-memory `state`; there is no separate durable client data cache demonstrated. `updateMemberKoinPolling()` uses 2-second polling when a RUNNING round exists and 30 seconds otherwise. Notification polling is separate and uses `/api/notifications`.
- Koin UI and CSS are co-located in `src/ui.js`; styles are scoped to authenticated Member selectors. `member-koin-ui.test.mjs` checks source media rules for 360, 390, 391–430 and desktop widths. This is source-string coverage, not a real viewport screenshot or interaction run.

## Test inventory and coverage

Current `main` contains 65 `*.test.mjs` files. Relevant suite declarations re-counted from the current files:

| Test file | Declarations | Coverage / limitation |
|---|---:|---|
| `member-koin-ui.test.mjs` | 29 (28 unique titles; one duplicated title) | Nine route renderers, identity/non-cash assertions, Arena/preview, drawer, log, profile, notifications, submit/idempotency and CSS source assertions. Static source checks; not browser mounting. |
| `koin-member-detail-ui.test.mjs` | 5 | Ledger and notification detail registration/render contracts. |
| `koin-admin-ui.test.mjs` | 3 | Combined Global/Per User panel, provisioning request and fixed multiplier contract. |
| `admin-winrate-slider.test.mjs` | 6 | Global/Per User sliders, unconfigured state and no Admin payout input. |
| `user-navigation.test.mjs` | 6 | Primary nav, secondary pages, drawer, inbox and back-stack. |
| `user-pages-regression.test.mjs` | 15 | Existing user-page/auth/finance retirement regressions and active Koin route preservation. |
| `user-runtime.test.mjs` | 2 | Session-owned profile/update runtime checks. |
| `notifications-runtime.test.mjs` | 6 | Session-owned notification list/read isolation and idempotent mark-read. |
| `stage1-visual-first.test.mjs` | 38 | Includes prototype/legacy fixture assertions; not evidence that those fixtures render on the authenticated Member route. |

The first eight suites above contain 72 declarations; adding the 38 Stage 1 prototype/visual declarations gives 110 declarations across the selected suites. The current-main test tree does not contain `tests/member-koin-noncash-ui.test.mjs` (404 on the current branch), so earlier candidate-branch references to that file do not count as current-main coverage. No dedicated authenticated Member browser test, per-artboard screenshot set, or coverage report was found. The CSS breakpoint assertions do not replace 360/390/430 browser acceptance.

## CI and release boundary recheck

- Main CI run `51418185764` on exact main `242fe22363af465aa926dbb27acfd1e89f68d711`: SUCCESS.
- PR #170 CI run `52188591635` on candidate head `da3e5ce300bef63406e313ed6802edcb50d9e52a`: SUCCESS; PR #170 remains Draft/open and has zero formal reviews.
- Audit branch runs `52211994133` (push) and `52211999210` (PR validation), both on `91ecc6fe49a478de0af57e5975364108fd77ac72`: CANCELLED. The earlier Run 575 runs `52210866723` and `52210873852` were also CANCELLED. No current audit-branch application CI PASS is claimed from those runs.
- This run changed documentation only; application tests were not rerun. No production deployment was attempted.

## Run 576 conclusion

**Frontend source inventory: PASS. Frontend acceptance: PARTIAL / NO-GO. Overall Gate 0: NO-GO.**

All nine primary artboards, fourteen derived states and three Admin Winrate artboards now have source-level route/renderer/interaction/test-coverage traces. Known product mismatches remain: bottom-nav order, secondary active-tab mapping, stale preview direction, exact disclosure copy, in-flight Batal/direction controls, unknown status fallback, missing Koin market feed/timeframes, and the combined Admin panel/incomplete audit controls. Browser/viewport acceptance remains BELUM DIKETAHUI.

Production public pages, auth pages, Worker, D1, balances, ledger, rounds, settlements, users, secrets, bindings, domain and traffic were not changed. No production DDL/DML/migration/deployment occurred.

**Next exact task:** `G0-577-API-ENDPOINT-OWNER-ROLE-EXTERNAL-CONSUMER-AND-SCHEMA-COMPLETENESS-001` — finish checklist item 4 by reconciling every Worker endpoint/method, role/session owner enforcement, request/response schema, errors, rate/retry/CORS, idempotency and external consumers against current source and deployed v89. The Owner bootstrap/legacy Admin secret-path review remains open under the later auth checklist item; it is not the next task while API inventory is still PARTIAL.
