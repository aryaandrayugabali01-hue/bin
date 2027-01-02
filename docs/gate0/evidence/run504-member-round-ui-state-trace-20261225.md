# Run 504 — Member Round UI/API/State Trace
Timestamp: 2026-12-25T18:31:12+07:00 (Asia/Jakarta)
Task ID: G0-504-MEMBER-ROUND-UI-API-STATE-TRACE-001
Mode: production read-only inspection + isolated GitHub CI evidence; no production mutation.

## Authority and repository identity
- Reopened Library source `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive `unzip -t` passed.
- Root `README.md`, Master Plan, product decisions, Admin Winrate specification, WBS, interaction flow, and QA acceptance were inspected. The 15 December PROBABILITY-only amendment and 19 December payout correction remain controlling for their exact scopes.
- Repository: `aryaandrayugabali01-hue/bin`; current `main` HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch HEAD before this run: `e17de803da28a93665d8501691da366aa9ec39f9`.
- Production Worker version metadata was re-read; active version remains v89. The previous Run503 deployed bundle SHA-256 remains `4450c74f7112e71e289c63c3041d3002e6d5e272dda9edc8073f5a1ec1107328`. This run's version-detail response returned metadata/resources but no module bytes, so no new deployed-source hash is claimed.
- Production D1 UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration is 0028.

## Current-main source identity and exact files
- `src/ui.js`: blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`, 5,520 lines.
- `src/index.js`: blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`, 1,050 lines.
- `src/koin-engine.js`: blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`, 556 lines.
- `tests/member-koin-ui.test.mjs`: blob `504ba906ad31609dc993dbb60da262a347087d00`, 28 test declarations.
- Important scope correction to earlier Run503 wording: the **deployed v89 bundle** is the older static/unwired Member artifact; **current main source** already contains a Koin data loader and API calls. These are different artifacts and must not be described as the same UI.

## Nine primary Member artboards
| Artboard | Authenticated route key | Current-main renderer | Data source / control evidence |
|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()` line 5060 | `koinAccount`, `koinRoundStats`, `koinRounds`, `koinError`; account totals, today summary, four visual-only symbols, latest settled rounds. |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()` line 5079 | `koinAccount`, `koinPolicy`, local symbol/duration/stake/direction state; four canonical symbols, five durations, preview and confirmation controls. Market quote values are placeholders. |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()` line 5158 | `koinRounds` filtered to `RUNNING`; reserved balance from `koinAccount`; no countdown rendering. |
| 04 Log Ronde | `results` | `memberKoinLogView()` line 5165 | `koinRounds` settled records, `koinAccount`, date range and outcome filters; Top Up is a disabled `Segera Hadir` placeholder. |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()` line 5210 | Aggregates settled rounds in client state for Hari Ini/7 Hari/30 Hari; no separate statistics endpoint in the Member loader. |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()` line 5227 | `koinAccount` and `koinLedger`; ledger list limited to the latest 100 entries. |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView()` line 5284 | Authenticated `state.user`; secondary forms use existing profile/password endpoints. |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()` line 5330 | Existing authenticated inbox state and `/api/notifications`; filter tabs Semua/Ronde/Sistem. |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()` line 5339 | Static FAQ copy and local search; no server data dependency. |

## Fourteen derived states
| Artboard | Source / state | Current-main finding |
|---|---|---|
| 10 Drawer | `globalMenu()` line 3938; `state.globalMenuOpen`; `data-global-nav` | Shared global drawer; open/close/navigation handlers exist. Browser focus-trap acceptance is not evidenced. |
| 11 Symbol picker | `memberKoinModalHtml('stage')` line 5111; `memberKoinAllSymbolsView()` line 5099 | Modal asset search and All Symbols search have listeners. The Arena list input `data-koin-symbol-search` at line 5086 has no matching input listener. |
| 12 Preview | `memberKoinModalHtml('preview')` / `memberKoinConfirmHtml()` line 5117 | Opens the shared confirmation sheet without an API call. |
| 13 Confirmation | `data-koin-round-confirm`; handler in click delegate line 5372 | Same sheet; only confirm calls `submitMemberKoinRound()`. Disclosure is shorter than the exact required sentence. |
| 14 Processing | `submitMemberKoinRound()` line 4957; `koinBusy`; sessionStorage idempotency record | Confirm disables the button and sends one idempotent POST. Current main does not block modal Batal/close while a request may already have been accepted. |
| 15 Active round | `memberKoinRoundsView()` / `memberKoinRoundCard()` line 4949 | Only RUNNING rounds are rendered; no countdown field. |
| 16 Result | `memberKoinOutcomeModalHtml()` line 5129; render line 5351 | WIN/LOSS result modal is derived from a RUNNING→SETTLED transition. |
| 17 Round detail | `openMemberKoinRound()` line 5025; `memberKoinRoundDetailView()` line 5181 | GET by round ID; server-side owner enforcement is covered by backend audit, but production A/B acceptance remains open. |
| 18 Ledger detail | `openMemberKoinLedgerItem()` line 5030; `memberKoinLedgerDetailView()` line 5239 | Selects from the loaded local 100-row ledger; no separate by-ID GET. |
| 19 Notification detail | `openMemberKoinNotification()` line 5038; `memberKoinNotificationDetailView()` line 5260 | Uses the loaded account inbox and POST read state. |
| 20 Profile subpages | Account/password/verification/settings renderers lines 5302–5324 | Existing forms and supported/disabled verification controls. |
| 21 Logout | `memberKoinLogoutConfirmHtml()` line 5154; click handler line 5374 | Confirmation exists; logout calls the session endpoint after explicit confirm. |
| 22 Empty states | `memberKoinEmptyState()` line 5055 and per-view branches | Shared helper exists; loading/error presentation is not consistent across screens. |
| 23 Top Up placeholder | `memberKoinLogView()` line 5165 | Disabled `Segera Hadir` button; no payment, invoice, checkout, or Top Up API action in this Member view. |

## Data hooks, loading, error, polling, and API trace
- `loadMemberKoinData()` line 4903 calls GET `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds?status=all`, and conditionally GET `/api/koin/ledger?limit=100`.
- Ledger is refreshed when requested by the Tas Koin or Log routes. A detected RUNNING→SETTLED transition triggers a fresh account/ledger read.
- `Promise.allSettled` is used; `koinRefreshing` guards overlap and `koinError` stores a failure. Only Beranda visibly renders `koinError`; no common per-screen loading indicator was found.
- `updateMemberKoinPolling()` line 4930 polls every 2 seconds when a RUNNING round exists and every 30 seconds otherwise.
- Confirm sends POST `/api/koin/rounds` with symbol, direction, stake and duration plus Idempotency-Key; the client does not send a free-form user_id.
- Round detail calls GET `/api/koin/rounds/:id`. Notification list/read uses `/api/notifications`.
- Worker source `src/koin-engine.js` routes Member GET policy/account/rounds/round-detail/ledger at lines 293–332. Admin routes include GET overview/policies, POST Global/Per User policy, POST pause, POST provisioning, GET account detail and GET policy audit; `/api/admin/koin/batches` returns 410 LEGACY_FEATURE_DISABLED. Worker dispatch is in `src/index.js` line 778.
- Market Reference has no Koin feed in these renderers. The four approved symbols display placeholders; outcome remains separate from market.

## Confirmed UI acceptance gaps on current main
1. Bottom nav source is Home → Arena → Log → Profil at `src/ui.js` lines 3798–3801; current test line 260 asserts that order. ZIP requires Beranda → Log → Arena → Profil.
2. `memberNavTarget()` lines 4856–4868 highlights parent tabs for secondary routes such as round detail, all-symbols and profile subpages; secondary/detail pages must not highlight a tab.
3. Arena search input `data-koin-symbol-search` has one source occurrence and no input handler. The All Symbols and modal picker search inputs do have handlers.
4. `memberKoinRoundCard()` maps every unknown non-RUNNING/non-MENANG/non-KALAH status to `SELESAI`; `memberKoinRoundsView()` hides all non-RUNNING states. Pending/processing/reconciliation must remain technical states.
5. The exact Member disclosure sentence is absent from `memberKoinConfirmHtml()` line 5126. Effective value/source appear separately, but the required full sentence is not rendered verbatim.
6. Batal/close only removes the modal node; it does not clear `state.koinPreviewDirection`. Close remains enabled while an uncertain request may have been accepted.
7. Help search works; no browser screenshots or 360/390/430/desktop visual acceptance were captured in this run.
8. Admin UI has one Winrate panel combining Global and Per User, plus a generic Audit panel. It does not expose policy pause/resume, effective scheduling, expiry/disable or editable reason controls. Three distinct Admin Winrate artboards are not implemented as separate screens.

## Candidate comparison and CI evidence
- PR #170 remains Draft/open, head `0734662318b75f47d58800b142b5f516a66e8fc9`, candidate `src/ui.js` blob `9ce373bd431aed24fc84f3548fbb3043ec6fd296`, candidate Member UI test blob `8a83570f01c53fcdd310341c325485b4dfd626fd` with 31 declarations. CI run #51755738504 passed; deploy job skipped.
- PR #171 remains Draft/open, head `bac86f68f18ff92a20111ab383a43f51368b5d12`. CI run #51634650716 passed; deploy job skipped.
- Current main CI run #51418185764 passed. Audit branch HEAD before this run CI #51772508518 passed. The workflow step explicitly runs `npm run check && npm test` after applying migrations to an isolated local D1.
- No PR was merged and no production deploy was run.

## Production D1 read-only evidence
- `d1_migrations` latest row: id 28, `0028_winrate_multiplier_contract.sql`.
- SELECT/PRAGMA checks found no `auth_epoch` column on `users` or `sessions`, and no `admin_user_assignments` table.
- Counts: Koin accounts 0; Koin ledger 0; Koin rounds 0; Koin policy versions 0; Koin policy audit 0; archived batch rows 0; legacy wallet rows 18.
- Existing `koin_round_validate_stake_bounds` trigger still permits up to 10,000,000 cents (100,000.00 Koin). The production cap remains inconsistent with the approved 50,000.00 Koin limit.
- `koin_policy_batches` has a no-delete trigger, but no insert/update immutability trigger was present in the production trigger inventory.
- Every production query returned `rows_written=0` and `changed_db=false`.

## Public baseline and final decision
- `https://biner.my.id/` open attempt from the web lookup returned “not accessible via this tool”; this is not evidence that the site is down. No screenshot was captured. Public route HTTP/smoke and visual baseline remain incomplete.
- Gate 0 remains **NO-GO**. This run completed a source-level route/state/API trace, not production acceptance.
- Production public/auth pages, Worker, D1, bindings, secrets, domain, traffic, balances, ledger, rounds, settlements and users were not changed.
