# Gate 0 Run 476 — frontend artboard source audit

**Timestamp:** 2026-12-24T16:31:09+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original source filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — re-materialized from Library and verified with `sha256sum`; `unzip -t` passed. The nested package-root `README.md` and `00_PANDUAN/00_MASTER_PLAN.md` were reopened. BOS's 15/19 December amendments control their exact scopes over obsolete ZIP values.

## 1. Repository and deployed identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711` (latest commit search result; source baseline).
- Audit branch: `audit/gate0-v11`; PR #60 is Draft/open/unmerged; head `ceaa8966d238d0075fb661c9c948588cf61b9c61`.
- Main UI source: `src/ui.js`, blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`, 5,520 lines.
- Worker entry: `src/index.js`, blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; line 1 imports `APP_HTML` from `./ui.js`. A root `index.html` fetch returned 404; browser route behavior remains unverified.
- CSS is embedded in the `APP_HTML` source in `src/ui.js`; responsive and authenticated-member selectors are in that same file. Exact per-artboard visual ownership beyond this shared file is not separately established.
- Cloudflare read-only architecture snapshot at `2026-12-24T16:31:09+07:00`: Worker `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; cron `* * * * *`.
- Fresh production D1 table inventory: 24 tables. `d1_migrations` SELECT returned 28 applied migrations, ending at `0028_winrate_multiplier_contract.sql`. Both D1 calls were read-only; rows written = 0.

## 2. Nine primary Member artboards — current-main source map

| Artboard | SPA state key | Renderer / source line | Data and runtime owner | Verified UI states / remaining uncertainty |
|---|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()`, line 5060 | `loadMemberKoinData()`, line 4903; Koin policy/account/rounds APIs | Unprovisioned-account and no-round empty copy; shared Koin error. Market values are placeholders. |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()`, line 5079 | Local canonical four-symbol list; policy/account state; no Member Koin market feed | Symbol list and unavailable-chart state; durations 15s/30s/45s/60s/5m. Live quote, freshness and chart loading/error states are not implemented. |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()`, line 5158 | `state.koinRounds` from `GET /api/koin/rounds?status=all` | Empty active-round state; renderer filters only `RUNNING`. No countdown field/UI is evidenced; technical nonterminal records can be omitted or mislabeled. |
| 04 Log Ronde | `results` | `memberKoinLogView()`, line 5165 | Same rounds payload plus account summary | Date, result and Games/Top Up tabs; empty history state; Top Up is disabled “Segera Hadir”. |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()`, line 5210 | Local aggregation of loaded settled rounds | Today/7-day/30-day periods and no-data state; no separate statistics endpoint. |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()`, line 5227 | `GET /api/koin/account`, `GET /api/koin/ledger?limit=100` | Unprovisioned/empty ledger states; UI copy says ledger-derived balance while backend summary is materialized account state (see DATABASE_LEDGER_MAP). |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView()`, line 5284 | Session user; profile/password endpoints in shared form handler | Profile identity and status; account/password/verification/settings subpages exist. Device/session management is not evidenced. |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()`, line 5330 | `GET/POST /api/notifications`; `pollUserNotifications()`, line 5452 | Empty inbox, unread count and read actions; notification polling is every 30 seconds. |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()`, line 5339 | Static FAQ in UI | Search and no-match state; no help backend identified. |

The nine artboards are SPA page states, not independently addressable URL paths. `memberNavigate()` changes `state.page` and the local back stack but does not update the pathname. Deep-link/reload acceptance for each artboard is **BELUM DIKETAHUI**.

## 3. Fourteen derived Member states — source mapping

| ZIP artboard | Current source | Result of source inspection |
|---|---|---|
| 10 Drawer menu | `globalMenu()`, line 3938; `memberNavigate()`, line 4837 | Ten Member destinations exist in the shared drawer. |
| 11 Symbol picker | `memberKoinModalHtml()`, line 5111; `memberKoinAllSymbolsView()`, line 5099 | Local four-symbol picker exists; no live quote feed. |
| 12 Preview/Confirm | `memberKoinConfirmHtml()`, line 5117 | One shared preview/confirm sheet; direction can persist after Batal, so a later PRATINJAU may reopen preselected. |
| 13 Submit loading | `submitMemberKoinRound()`, line 4957; `state.koinBusy` | Button loading/disabled state exists; a distinct screen is not used. |
| 14 Round processing / technical state | `submitMemberKoinRound()`, line 4957; `loadMemberKoinData()`, line 4903 | Idempotency and shared error state exist; dedicated persistent reconnect/reconciliation presentation is not evidenced. |
| 15 Active round | `memberKoinRoundsView()`, line 5158; `memberKoinRoundCard()`, line 4949 | Only RUNNING rounds render; countdown/remaining time is not present in the source card. |
| 16 Outcome | `memberKoinOutcomeModalHtml()`, line 5129 | Result overlay exists; presentation accepts internal WIN/LOSS keys and displays the mapped terminal result. |
| 17 Round detail | `memberKoinRoundDetailView()`, line 5181 | Detail renderer exists; browser and server field parity not proven. |
| 18 Ledger detail | `memberKoinLedgerDetailView()`, line 5239 | Detail renderer exists; ownership relies on API enforcement, not browser proof. |
| 19 Notification detail | `memberKoinNotificationDetailView()`, line 5260 | Detail renderer exists; browser ownership/tamper tests not shown here. |
| 20 Profile subpages | `memberKoinAccountView()` line 5302; password 5311; verification 5316; settings 5324 | Four subpage renderers exist; device/session management and persisted preferences are not evidenced. |
| 21 Logout confirmation | `memberKoinLogoutConfirmHtml()`, line 5154 | Confirmation modal exists before the logout API call. |
| 22 Empty states | `memberKoinEmptyState()`, line 5055 plus per-view branches | Shared empty-state helper and view-specific empty branches exist. |
| 23 Top Up placeholder | `memberKoinLogView()`, line 5165 | Disabled “Segera Hadir” button; no active Top Up API/modal in the Member Koin view. |

## 4. Navigation contract mismatch

- Shared bottom navigation markup is `src/ui.js` lines 3797–3801. Actual order is **Home → Arena → Log → Profil**. The locked order is **Beranda → Log → Arena → Profil**. The current source tests explicitly assert the old Home/Arena/Log/Profil order in `tests/member-koin-ui.test.mjs` and `tests/user-navigation.test.mjs`.
- `memberNavTarget()` is at line 4856. It maps `all-symbols` to Arena, `koin-round-detail` to Log, and `account-settings`, `koin-password`, `koin-verification`, `koin-settings` to Profil. Those secondary/detail states therefore keep a parent tab highlighted. Other secondary states return no target. This is not a complete match for the no-highlight rule on secondary/detail screens.
- `render()`, line 5351, owns the authenticated Member route allowlist and replaces the legacy renderers with the Koin view functions. The legacy IDR/fixture strings remain elsewhere in this shared source file; browser-level direct-route isolation has not been proven.

## 5. Admin Winrate artboards 24–26

| Artboard | Current UI implementation | Finding |
|---|---|---|
| 24 Admin Winrate Global | `adminView()`, lines 4609–4696; Global slider lines 4682–4684 | Implemented as one form inside the combined Winrate tab. Range 0–100, step 0.01. Reason is a fixed hidden value. No pause control, effectiveAt input or editable reason. |
| 25 Admin Winrate Per User | Same `adminView()`; Per User selector/slider lines 4685–4686 | Implemented in the same panel as Global, not a separate screen. No explicit disable-override or expiresAt control. |
| 26 Admin Winrate Audit Log | Policy history tables lines 4687–4688; generic Admin audit panel line 4694 | Policy histories are shown inside the Winrate panel. The separate Audit tab renders generic `/api/admin/audit`, not the dedicated Koin policy audit endpoint. |

The Admin UI fetches `/api/admin/users`, `/api/admin/audit`, `/api/admin/koin/overview`, and `/api/admin/koin/policies` at lines 4610–4615. It does not render `koinOverview.control.paused`; the Global pause state is not exposed by this screen. Three distinct Admin Winrate mockups are therefore **not** implemented as three distinct accepted screens.

## 6. Tests and coverage boundary

Inspected current-main suites:

- `tests/member-koin-ui.test.mjs`: 352 lines, 28 test declarations. It includes the old bottom-nav order assertion.
- `tests/user-navigation.test.mjs`: 84 lines, 6 test declarations. It also asserts Home → Arena → Log → Profil.
- `tests/user-runtime.test.mjs`: 86 lines, 2 test declarations.
- `tests/notifications-runtime.test.mjs`: 171 lines, 6 test declarations.
- `tests/product-contract-reconciliation.test.mjs`: 118 lines, 8 test declarations.

These five inspected suites contain 50 test declarations in total. They are source/runtime contract tests, not evidence of screenshot or browser acceptance at 360/390/430/desktop. `tests/member-koin-noncash-ui.test.mjs` was not found on current main (GitHub contents API 404); QA-branch-only tests are not counted as current-main coverage.

## 7. Gate 0 findings and decision

1. Nine primary renderers are source-identified; exact browser behavior, direct deep links and viewport screenshots remain unverified.
2. Fourteen derived states are source-mapped, but preview reset, technical recovery states, active-round countdown and several profile settings remain incomplete or unproven.
3. Bottom navigation order conflicts with the locked order; two current-main tests preserve the obsolete order.
4. Secondary/detail active-tab mapping is not fully compliant.
5. Admin Winrate Global, Per User and Audit Log are not separate accepted screens; Global pause/schedule/disable/reason controls are absent from the current Admin UI.
6. Public/auth source remains shared with Member UI, so no frontend source change was made during Gate 0.

**Gate 0 decision: NO-GO.** This run is a source/documentation audit only. No production deployment or D1 write was performed.

## 8. Execution ledger

| Task | Resource / file | Evidence | Result | Next |
|---|---|---|---|---|
| G0-476-01 | Library authority ZIP | `sha256sum`; `unzip -t` | Exact SHA; archive PASS | Reverify next run |
| G0-476-02 | GitHub main + audit branch | main commit `242fe223...`; PR #60 head `ceaa8966...` | Current source refs established | Continue source/CI checks |
| G0-476-03 | `src/ui.js`, `src/index.js`, five test files | Blob SHAs and line-level source inspection above | Nine screens, fourteen states and three Admin screens mapped with gaps | Resolve remaining Gate 0 item 3 evidence |
| G0-476-04 | Cloudflare Worker `biner` | Worker architecture snapshot | v89/100%, DB binding and cron confirmed | Continue release/rollback evidence |
| G0-476-05 | Production D1 `biner-db` | Table inventory + migration SELECT | 24 tables; migration 0028; rows_written=0 | Continue production parity evidence |

**Safety:** public pages, auth pages, production Worker, production D1 schema/data, balances, ledger, rounds, settlements, users, secrets and traffic were not changed. No source-code changes were made.


## 9. Run 476 API/session ownership cross-check addendum

The same current-main source baseline was cross-checked against `src/index.js` and `src/koin-engine.js`. The Member Koin API inventory and Admin Koin endpoints are now recorded in [API_INVENTORY.md](../API_INVENTORY.md). Session ownership is source-proven for Member policy/account/round/detail/ledger reads: handlers bind the owner from server-resolved `user.id`; no Member Koin route accepts a client-supplied account owner. Admin target IDs are separately validated as Member accounts.

Source-level findings:
- `GET /api/admin/koin/audit` exists, but `adminView()` does not call it; the Admin Audit tab calls generic `GET /api/admin/audit`.
- `POST /api/admin/koin/pause` exists and `GET /api/admin/koin/overview` returns `control.paused`, but current Admin Winrate UI does not render this pause state/control.
- Current-main route code returns HTTP 410 for `GET /api/admin/koin/batches`.
- External consumers, Koin-specific rate limits, live HTTP/error capture and production-v89 parity remain BELUM DIKETAHUI / NO-GO.


## 10. Run 476 fresh production D1 read-only count addendum

Cloudflare D1 Studio re-read the production table inventory and migration ledger, then ran seven read-only aggregate/count statements. Results:
- 24 application tables; the table inventory does not contain `admin_user_assignments`.
- 28 applied migrations, ending at `0028_winrate_multiplier_contract.sql`.
- User aggregate: 1 ACTIVE Admin and 11 ACTIVE Member accounts; no Owner role row.
- `owner_guard`: 0 rows.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches`: 0 rows each.
- All statements were SELECT-only; `rows_written=0` and `changed_db=false`.

This confirms the existing production snapshot remains below Owner, assignment, Global seed, and Koin provisioning parity. No user records or personal data were returned.


## 11. Run 476 workflow recheck

PR #170 remains Draft at exact head `ac0578cf36d11941dfa71f3c0e3b91313ff0016f`; CI #2903 (476/476) and isolated restore #278 remain PASS from the existing evidence. PR #60 latest audit docs commit `2fe9ee9ec923960125a12586ce846eef13956ed8` has no workflow status; prior docs-branch CI #2919 was cancelled before tests completed. Local GitHub retrieval was blocked by DNS resolution, so this run did not execute local tests. No test result is claimed for the latest audit docs commit.


## 12. Run 476 mockup comparison and public URL check

The 9-screen, 14-state and 3-Admin overview PNGs from the authoritative ZIP were visually inspected and hashed. The mockups confirm the required bottom order Beranda → Log → Arena → Profil and three separate Admin Winrate screens. Current-main source differs in the nav order, active-round countdown and Admin screen separation. The exact reference image hashes and comparison are recorded in [FRONTEND_ROUTE_MAP.md](../FRONTEND_ROUTE_MAP.md).

A direct retrieval attempt for `https://biner.my.id/` returned an internal tool access error without an HTTP status. Domain configuration exists in Cloudflare, but public HTTP status, browser screenshots and visual comparison remain BELUM DIKETAHUI. No public page was changed.


## 13. Run 476 actual production Koin trigger audit

A fresh read-only `sqlite_master` query returned 13 Koin-related triggers. Production enforces PROBABILITY-only round creation and rejects batch fields, reserves stake on round INSERT, applies settlement on a conditional RUNNING → SETTLED transition, validates the immutable policy snapshot and 85–95 profit percent / 1.85x–1.95x total payout, and protects ledger/admin-operation immutability.

The same trigger inventory proves the live stake cap is still 100,000.00 Koin (10,000,000 cents), above the locked 50,000.00 Koin maximum. The account model is materialized in `koin_accounts`, with immutable `koin_ledger` event history. Current production account/ledger/round/policy counts remain zero. Detailed trigger findings are recorded in [DATABASE_LEDGER_MAP.md](../DATABASE_LEDGER_MAP.md). Read-only only; rows_written=0, changed_db=false.


## 14. Run 476 policy/batch/outcome trigger cross-check

A second read-only production trigger query confirms Global policy inserts are PROBABILITY-only, Per User policy inserts cannot carry a distribution mode or batch size, and new rounds cannot carry batch IDs/positions. The settlement guard enforces planned MENANG/KALAH, immutable snapshot, due time, reserved balance and the corrected 85–95 profit component / 1.85x–1.95x total return. The batch table has a no-delete trigger only; insert/update retirement guards are not present in production. Current production policy/account/round rows remain empty, so runtime behavior is not yet accepted. Full details: [DATABASE_LEDGER_MAP.md](../DATABASE_LEDGER_MAP.md) and [OUTCOME_ADMIN_AUDIT.md](../OUTCOME_ADMIN_AUDIT.md).
