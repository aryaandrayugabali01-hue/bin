# Run 487 - Frontend artboard/state coverage and live D1 recheck

**Timestamp:** 2026-12-25T03:29:17+07:00 (Asia/Jakarta)  
**UTC:** 2026-12-24T20:29:17Z  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive:** 65 entries; `unzip -t` PASS. Active README: `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`.

## 1. Authority and repository identity

- Reopened the exact Library ZIP and read the README, Master Plan, final product decision, revision notes, Admin Winrate specification, Gate 0 checklist, artboard register, 23-artboard matrix, copy/layout matrix and data/API invariants.
- The ZIP's old 0.89-0.95 payout text and BATCH_QUOTA visual controls are superseded only by the explicit BOS amendments: PROBABILITY only; initial Global 50.00%; stake 100.00-50,000.00 Koin; profit component r=0.85-0.95 in 0.01 steps; total return 1.85x-1.95x; no Rupiah conversion; Top Up disabled.
- GitHub latest commit search for this repository after 2026-12-19 returned merge commit `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`, PR #127 product reconciliation. Commit message records exact-head CI 421/421 and explicitly says no Worker deployment or production D1 migration.
- Main `src/ui.js` blob: `bb73f7d4692acde9a56854ede8ba950310c8e3b9`. Source was inspected through GitHub line-range retrieval; no runtime file was changed.
- Existing audit branch used: `audit/gate0-v11`.

## 2. Deployed identity and production D1 (read-only)

Cloudflare Worker architecture recheck at 2026-12-25 03:29 WIB:

- Worker `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- workers.dev remains enabled; one-minute cron remains configured.

Production D1 SELECT-only query:

- Latest migration: `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- Counts: users 12; Owner guard 0; Koin accounts 0; Koin admin operations 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy audit 0; policy batches 0.
- Legacy wallets 18; legacy ledger, deposit requests, withdrawal requests and exchange trades all 0.
- Existing triggers include immutable Koin ledger/policy/audit, round reservation and settlement, PROBABILITY-only round validation and payout snapshot validation.
- Production stake-bound trigger still permits 10,000-10,000,000 cents (100.00-100,000.00 Koin), not the required 50,000.00 maximum.
- `koin_policy_batches_no_delete` exists; production batch INSERT/UPDATE retirement guards are absent.
- D1 query metadata: `rows_written=0`, `changes=0`, `changed_db=false`. No DDL/DML/migration was executed.

## 3. Nine primary Member artboards

Source file for all Member renderers and scoped CSS: `src/ui.js`. Internal routes are SPA `state.page` keys, not independently addressable URL paths. Direct deep-link/reload behavior remains BELUM DIKETAHUI.

| Artboard | SPA key / renderer | Data and API | Loading, error, empty behavior | Current acceptance |
|---|---|---|---|---|
| 01 Beranda Gim | `home` / `memberKoinHomeView()` | `loadMemberKoinData()`: GET `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds?status=all`; optional ledger GET | Promise.allSettled; `koinError` rendered on Home; empty recent-round text; unprovisioned account copy | Source renderer exists. Account totals are materialized from `koin_accounts` although copy says ledger-derived. |
| 02 Arena Tantangan | `arena` / `memberKoinArenaView()` | Static canonical symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD; policy/account state; no Member market API request | Market price/chart placeholders; policy/account readiness disables direction controls | No live reference feed; Arena search input `data-koin-symbol-search` has no matching handler in inspected input listeners. |
| 03 Ronde Berjalan | `contracts` / `memberKoinRoundsView()` | Loaded rounds from `/api/koin/rounds?status=all` | Lists only `status==='RUNNING'`; empty state when none | No countdown/remaining-time field; technical states are not represented as dedicated rows. |
| 04 Log Ronde | `results` / `memberKoinLogView()` | Loaded rounds and account summary; settled-round filtering | Date/result filters; empty completed-round state; shared Koin fetch error is not consistently shown on this view | Top Up tab is inert disabled placeholder; no Top Up API/modal call in Member block. |
| 05 Statistik & Performa | `profit` / `memberKoinStatsView()` | Local aggregation of loaded settled rounds; `state.koinStatsPeriod` | Period selector and empty-period state | No separate statistics API; per-artboard aggregation/browser coverage not evidenced. |
| 06 Tas Koin | `sim-wallet` / `memberKoinBagView()` | GET account and GET `/api/koin/ledger?limit=100` | Unprovisioned-account and empty-ledger states | Detail is limited to the loaded 100-entry list; backend account summary is materialized, not ledger aggregate. |
| 07 Profil & Keamanan | `profile` plus `account-settings`, `koin-password`, `koin-verification`, `koin-settings` | GET `/api/auth/me`; PATCH `/api/profile`; POST `/api/profile/password` | Form validation and shared auth errors | Account/password forms are wired. Verification/settings are limited to supported state; device/session management is not evidenced. |
| 08 Notifikasi | `messages` / `memberKoinNotificationsView()` | GET/POST `/api/notifications`; 30-second polling | Empty inbox/unread state; `notificationsError` is stored | API ownership tests exist; per-screen error rendering and viewport acceptance remain incomplete. |
| 09 Pusat Bantuan | `help` / `memberKoinHelpView()` | Static FAQ | Client-side search and no-result state | No backend dependency identified; support-channel destination is not evidenced. |

### Shared fetch, navigation and CSS ownership

- `loadMemberKoinData()` uses `Promise.allSettled` for policy, account, rounds and optional ledger. One failed request sets shared `state.koinError`; successful responses are retained. It refreshes account/ledger again when a RUNNING round transitions to SETTLED.
- Polling is 2 seconds while a RUNNING round exists and 30 seconds otherwise. Notifications poll every 30 seconds.
- Shared drawer is `globalMenu()`, state `globalMenuOpen`; `memberNavigate()` and `memberBack()` own the local back stack.
- All Member CSS is inline in `src/ui.js`, scoped through `body.user-portal-active`, `.biner-koin-*`, `.biner-arena-v11-*` and `.nx-user-navigation-*`. Responsive rules include 360px, 390px, 391-430px and desktop >=761px. Admin Koin styles include a <=650px rule. No separate Member stylesheet was identified.
- Bottom navigation source order is Home -> Arena -> Log -> Profil (around lines 3797-3801). Both `member-koin-ui.test.mjs` and `user-navigation.test.mjs` assert that same order. Required order is Beranda -> Log -> Arena -> Profil. This is a confirmed source/test acceptance mismatch.
- `memberNavTarget()` maps `all-symbols` to Arena, `koin-round-detail` to Log and profile subpages to Profil. Those secondary/detail screens therefore highlight parent tabs, contrary to the locked no-highlight rule. Other secondary pages return no active target.
- The Member routes are SPA state values. Browser refresh/deep-link preservation for all nine artboards remains BELUM DIKETAHUI.
- Shared `src/ui.js` still contains legacy public/auth and non-Member IDR/fixture renderers. The authenticated Member render allowlist replaces the nine Member views, but every direct/secondary route has not been browser-tested.

## 4. Fourteen derived states (artboards 10-23)

| Artboard | Current source/control | Data and behavior | Finding |
|---|---|---|---|
| 10 Drawer navigation | `globalMenu()`, `state.globalMenuOpen`, `data-global-menu-toggle`, `data-global-nav` | Close button, outside click and Escape; ten Member destinations | Source and navigation tests exist. Browser focus restoration and every destination at all viewports remain untested. |
| 11 Choose graph | `memberKoinModalHtml('stage')`, `memberKoinAllSymbolsView()` | Four canonical symbols; asset-picker and all-symbol search inputs | Search handlers exist for `data-koin-asset-search` and `data-koin-all-symbol-search`; values are placeholders and no provider is connected. Arena's separate `data-koin-symbol-search` is not wired in inspected listeners. |
| 12 Preview/confirm | `memberKoinModalHtml('preview')` delegates to `memberKoinConfirmHtml()` | Same bottom sheet; NAIK/TURUN fills direction; preview itself sends no request | One sheet is correct. Batal/close removes DOM but does not reset `koinPreviewDirection`; exact BOS disclosure sentence is absent. |
| 13 Confirm start | Same `memberKoinConfirmHtml()`; `data-koin-round-confirm` | Only confirm control calls `submitMemberKoinRound()` | No second modal and no duplicate confirmation. Batal and close remain enabled while `koinBusy`; direction can be changed during in-flight request. |
| 14 Round processing | `submitMemberKoinRound()`, `state.koinBusy`, sessionStorage idempotency record | Stores original payload/key, reuses key after uncertain response, POSTs `/api/koin/rounds` | Request dedup exists. No dedicated persistent pending/reconnect/reconciliation screen; technical recovery UI remains incomplete. |
| 15 Active round | `memberKoinRoundsView()`, `memberKoinRoundCard()` | RUNNING rounds, policy snapshot, 2-second poll | No countdown field; non-RUNNING unknown statuses are labelled SELESAI by the card and are not shown in active list. |
| 16 Round result | `memberKoinOutcomeRecord()`, `memberKoinOutcomeModalHtml()` | Transition from RUNNING to SETTLED; display only MENANG/KALAH (internal WIN/LOSS keys) | Outcome overlay is source-backed; browser recovery/duplicate-settlement acceptance is not established by UI tests. |
| 17 Round detail | `openMemberKoinRound()`, `memberKoinRoundDetailView()` | GET `/api/koin/rounds/{id}` | Detail route exists. A/B resource ownership remains a Gate 0 server-side test requirement. |
| 18 Koin ledger detail | `openMemberKoinLedgerItem()`, `memberKoinLedgerDetailView()` | Selects item from currently loaded ledger list | No by-ID fetch; detail fails if item is outside the loaded 100 rows or stale. |
| 19 Notification detail | `openMemberKoinNotification()`, `memberKoinNotificationDetailView()` | Local inbox record; POST `/api/notifications` to mark unread item read | Runtime tests prove foreign notification ID returns 404; deep-link/reload behavior remains unknown. |
| 20 Profile subpages | `memberKoinAccountView()`, `memberKoinPasswordView()`, `memberKoinVerificationView()`, `memberKoinSettingsView()` | Profile PATCH and password POST; verification/settings display supported state | Not all controls have a persistence API; device/session controls are not evidenced. |
| 21 Logout confirmation | `memberKoinLogoutConfirmHtml()`, `data-koin-logout-confirm` | Explicit confirmation then POST `/api/auth/logout` | Source test covers explicit confirmation; browser keyboard/focus acceptance remains unknown. |
| 22 Empty states | `memberKoinEmptyState()` plus per-view branches | No rounds, no ledger, no notification, no FAQ result, unprovisioned account | Shared helper exists. Loading/error/empty are not consistently separated on every artboard. |
| 23 Top Up placeholder | `memberKoinLogView()` | Disabled button labelled Segera Hadir | Inert placeholder; no modal, payment API, checkout, invoice or ledger mutation from this Member view. |

## 5. Three Admin Winrate screens

| Mockup | Current source | APIs/controls | Acceptance gaps |
|---|---|---|---|
| 24 Global Winrate | `adminView()` -> one `panel('winrate', winratePanel)` | GET `/api/admin/koin/overview`, GET `/api/admin/koin/policies`; slider 0-100 step 0.01; POST `/api/admin/koin/policies/global`; history table | No separate screen/route; no Koin Global pause control, effectiveAt/expiry editor or reason editor; hidden reason is fixed. Global 50.00% depends on migration 0031, not live in production. |
| 25 Per User Winrate | Same Winrate panel | Verified-member selector; slider; POST `/api/admin/koin/policies/per-user`; per-user history | Not a separate screen; no explicit disable/expiry/schedule control; main does not evidence Admin-Member assignment enforcement. |
| 26 Admin policy audit | Generic `panel('audit-log')` plus policy-history tables inside Winrate panel | GET `/api/admin/audit`; `koinOverview.policyAuditCount`; policy list API | Generic Admin audit is not the dedicated policy audit screen. Scope, before/after, actor, reason, version, target user and effective time are not presented together as the mockup requires. |

The old ZIP Global mockup displays BATCH_QUOTA controls. Those controls are superseded by BOS's 15 December PROBABILITY-only amendment and must not be implemented. The current UI does not expose BATCH_QUOTA, but the three Admin screens are not yet one-to-one with the accepted scope.

## 6. Test and viewport inventory

Current-main source inspection counted direct test declarations in these suites:

| Test file | Declarations | Relevant coverage |
|---|---:|---|
| `tests/member-koin-ui.test.mjs` | 28 | Nine Member renderers, preview non-mutation, Top Up disabled, profile, drawer, notifications, outcomes, idempotency and four symbols |
| `tests/user-navigation.test.mjs` | 6 | Bottom nav, secondary tabs, drawer, inbox and back stack |
| `tests/admin-winrate-slider.test.mjs` | 6 | Global/Per User slider bounds, save behavior and payout separation |
| `tests/koin-engine.test.mjs` | 19 | Backend round, payout, policy, isolation and ledger invariants |
| `tests/notifications-runtime.test.mjs` | 6 | User-scoped notification read/list behavior |
| `tests/product-contract-reconciliation.test.mjs` | 8 | BOS amendments, non-cash, probability-only, ZIP hash and frozen public/auth source |

Total inspected declarations: 73. This is an inventory, not a test execution or per-artboard coverage claim. `tests/member-koin-noncash-ui.test.mjs` is NOT FOUND on main. The current navigation tests positively assert the obsolete Home -> Arena -> Log order. Per-artboard browser tests, 360/390/430/desktop screenshots and pixel comparison are BELUM DIKETAHUI.

PR #171's Arena preview/disclosure correction is QA-only and unmerged. Main still contains the direction-reset, exact-disclosure and in-flight close-control gaps described above. PR #127's merge CI is recorded as 421/421 in its commit message; no test command was executed in this documentation-only run.

## 7. Gate 0 decision

**GATE 0 remains NO-GO.**

Frontend mapping is materially advanced, but the frontend acceptance row remains PARTIAL/NO-GO because:
1. Bottom navigation order is wrong and existing tests encode the wrong order.
2. Some secondary/detail states still highlight parent tabs.
3. Active-round countdown and technical-state recovery presentation are missing.
4. Preview direction reset, exact disclosure and in-flight lock gaps remain on main.
5. The three Admin mockups are not three accepted screens; pause/schedule/expiry/disable/audit controls are incomplete.
6. No browser/per-artboard responsive acceptance evidence exists.

Other critical blockers remain production D1 0028/100,000 cap, missing Owner/owner_guard/auth_epoch/assignment, production Worker v89 parity, incomplete public screenshot/visual comparison, Market Reference entitlement/freshness and independent security review/live acceptance.

No public page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, secret, binding, domain or traffic was changed. All production D1 queries were SELECT-only with `rows_written=0` and `changed_db=false`.

**Next exact task:** `G0-488-API-OWNER-ISOLATION-001` - finish the deployed-v89 API/role/owner matrix and synthetic A/B negative coverage, including every Koin balance/round/log/ledger/stats/notification/profile resource; record external consumers as BELUM DIKETAHUI unless a real caller is proven. Retry Browser Rendering public screenshots only after its provider Retry-After window expires.


## 8. Exact source ranges and persistence commits

Source line ranges inspected on main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`:

- Inline global shell, bottom navigation and Member CSS: approximately lines 3200-3835; bottom navigation markup at 3797-3801.
- Admin Winrate renderer and generic audit panel: lines 4590-4725.
- Member back stack and `memberNavTarget()`: lines 4840-4885.
- Koin readiness, `loadMemberKoinData()`, polling, round card and submit/idempotency: lines 4885-5024.
- Round/ledger/notification detail helpers: lines 5025-5055.
- Member Home, Arena, symbol picker and preview/confirm sheet: lines 5060-5135.
- Log and round detail renderers: lines 5160-5195 and subsequent Member detail/profile/notification/help renderers through approximately 5300.
- Main `render()`, authenticated Member allowlist and delegated click/input/submit handlers: lines 5300-5520.

Persistence commit chain on `audit/gate0-v11`:
- Frontend route map: `c437ff90c13911a51d405923565ee7c4b902a80e`.
- Baseline identity addendum: `c84caa680c74171e56f92f4435dd6517a3089c6a`.
- Gate 0 decision addendum: `237cdec77146653638d650d1a42c5edaf588b22a`.
- Progress ledger addendum: `7dbd868bc6bd1e2070b59c80d671aaffe4174a33`.
- Evidence file initial commit: `f4920402c00903a66248790dabd6621e76818a52`.

No GitHub Actions run was triggered by these Markdown-only commits. No test command is claimed as executed in this run.


## 9. Independent review and QA candidate recheck

- PR #170 remains Draft/open at exact candidate head `406af69609ba0d32a52e94439fcb9a07d5fc7442`.
- Current formal review query returned **0 review submissions** and **0 review threads**. The PR body confirms the connected author account cannot submit its own formal approval; a separate human reviewer is still required.
- PR #170 exact-head Biner CI run `51587208446` is SUCCESS. Its isolated production-snapshot restore run `51587199599` is SUCCESS per the PR's exact-head evidence. Deployment remains SKIPPED.
- PR #171 remains Draft/open. Exact head `bac86f68f18ff92a20111ab383a43f51368b5d12`; Biner CI run `51634650716` is SUCCESS. It is QA-only and unmerged, so the mainline preview-direction reset, exact disclosure and in-flight close protection gaps remain.
- These QA passes do not change the production Worker v89 / D1 0028 snapshot and do not close independent security review or live acceptance.
