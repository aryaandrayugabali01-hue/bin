# Run 299 follow-up — current Member UI, API, and test route map

- Timestamp: 2026-12-18T17:30:25+07:00 (Asia/Jakarta).
- Main HEAD: `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`.
- Source blobs:
  - `src/ui.js`: `d2b5a7cd2c54ac2da15aa976127bb141fbfbf693` (5,463 lines).
  - `src/index.js`: `703d651298f3c33f82819ee94c4afff0263de876`.
  - `src/koin-engine.js`: `a7f05d48dc95c113fa9651cf179af580cceb95d2` (548 lines).
  - `tests/member-koin-ui.test.mjs`: `437d415ff9c94746df92de2ee6b0588cabf5471d` (28 tests).
  - `tests/gate0-koin-account-isolation.test.mjs`: `baf72e8a3aac6cf36976e1e58be8383b56797173` (3 tests).
  - `tests/koin-engine-d1.integration.test.mjs`: `e67ae969375f6cdd6b11a00abe9ea024793ab043` (2 integration tests).
  - `tests/koin-engine.test.mjs`: `c960690b375eb61b1928d817b29ac9bee36fa165` (19 tests).
- Routing: Member UI is a single authenticated SPA in `APP_HTML` served from `/`, not nine separate URL routes. `src/ui.js` `render()` line 5294 selects pages from `state.page`; `memberNavigate` line 4836, `memberBack` line 4847, and `memberNavTarget` line 4855 own navigation/back/tab state. Member pages are scoped to authenticated role `user` and `portal==='user'`.
- Main screen map:
  1. Beranda Gim: page `home`, `memberKoinHomeView` line 5036.
  2. Arena Tantangan: page `arena`, `memberKoinArenaView` line 5055.
  3. Ronde Berjalan: page `contracts`, `memberKoinRoundsView` line 5134.
  4. Log Ronde: page `results`, `memberKoinLogView` line 5141.
  5. Statistik & Performa: page `profit`, `memberKoinStatsView` line 5193; derived in client from settled rounds, no dedicated statistics API.
  6. Tas Koin: page `sim-wallet`, `memberKoinBagView` line 5210; account + ledger.
  7. Profil & Keamanan: page `profile`, `memberKoinProfileView` line 5227; subpages account settings line 5245, password 5254, verification 5259, settings 5267.
  8. Notifikasi: page `messages`, `memberKoinNotificationsView` line 5273; uses existing notification inbox.
  9. Pusat Bantuan: page `help`, `memberKoinHelpView` line 5282; static FAQ/search.
- Shared UI/data components: `memberKoinHeader`, `memberKoinNotice`, `memberKoinEmptyState`, `memberKoinRoundCard`, `memberKoinMetric`, `memberKoinModalHtml`, `memberKoinConfirmHtml`, `memberKoinOutcomeModalHtml`; all CSS is in `src/ui.js` under the BINER Koin visual styles. `loadMemberKoinData` line 4900 fetches policy/account/rounds/ledger via `Promise.allSettled`; `updateMemberKoinPolling` line 4927 refreshes every 2s with an active round and 30s otherwise. Notifications poll every 30s. Error is surfaced through `state.koinError`; empty messages are page-specific.
- Secondary routes: `koin-round-detail` line 5157; `koin-topup-detail` line 5186; `all-symbols` line 5075; profile subpages above. Current `memberNavTarget` maps `account-settings` to Profile, round/TopUp details to Log, and `all-symbols` to Arena; final ZIP requires no tab highlight for all secondary/detail pages. Current bottom-nav order is Home → Arena → Log → Profil, and the existing UI test lines 259–267 explicitly asserts that order; active ZIP requires Beranda → Log → Arena → Profil.
- 14-state coverage:
  - Present/partially present: Drawer (global menu), picker (asset modal/all-symbols page), preview/confirm in one sheet, processing (busy button), active round, MENANG/KALAH result, round-log detail, profile subpages, logout confirmation, generic empty/error states, disabled Top Up placeholder.
  - Missing as distinct UI states: State 18 Koin history detail (ledger rows in `memberKoinBagView` are non-clickable `div` elements; no ledger-detail view function); State 19 notification detail (notification click only marks read; no notification-detail view function).
  - Extra route: `koin-topup-detail` is a detail page although active ZIP defines only an inert placeholder and no Top Up detail flow. Exact 14-state mapping remains PARTIAL.
- Arena contract mismatches: Home market rows and Arena chart are placeholders ("Feed visual belum tersedia"/"Grafik referensi belum tersedia"); Arena lists required symbols but has no market timeframe selector/feed. Its duration selector is round duration 15s/30s/45s/60s/5m, not market timeframe 1m/5m/15m/30m/1H.
- Round preview/submit: `memberKoinModalHtml('preview')` opens `memberKoinConfirmHtml`; NAIK/TURUN replaces content in the same sheet; preview has no API call; `submitMemberKoinRound` line 4954 sends one POST with sessionStorage idempotency key. This flow is structurally aligned. However the disclosure omits the exact effective-winrate/source sentence and says only that the server uses a policy snapshot; the sheet shows a separate value row.
- Product value mismatch: `memberKoinCanStart` line 4879 allows 100–100,000 Koin; active ZIP maximum is 50,000. `memberKoinConfirmHtml` line 5093 and Admin winrate panel lines 4678–4687 show total multiplier 1.85x–1.95x including stake; active ZIP requires profit factor 0.89–0.95 (total 1.89x–1.95x). The UI does not expose PROBABILITY/BATCH_QUOTA mode, batch size, effective time, or expiry inputs; server API accepts effectiveAt/expiresAt but UI submits only targetWinrate/reason.
- Admin Winrate: `adminView` line 4608 has one Winrate tab with Global slider, Per User slider, and history tables; it is not three distinct Admin screens. The three active mockups are Global, Per User, Audit Log.
- API/session mapping: `src/index.js` lines 751–762 selects `biner_session` for Member and calls `requireUser`; Admin Koin calls `requireKoinAdminUser` (lines 107–115). `handleKoinRequest` lines 519–540 gates Member routes to role `user` and Admin routes to admin/owner. `src/koin-engine.js` lines 284–330: GET policy/account/rounds/ledger, POST create round, GET round detail; lines 401–510: Admin overview, policies, global/per-user writes, pause, provisioning, account, audit, batches GET. Round creation uses server-session `user.id` at lines 260–281; round detail query includes `id=? AND user_id=?`; account/round/ledger queries are session-scoped.
- Existing tests: Member UI 28; A/B isolation 3 (account/stats, round list, ledger query tampering); D1 integration 2 (policy/provision/round reserve/settlement/retry/ownership/reconciliation); Koin engine 19. The tests prove some session ownership and idempotency, but also codify the superseded contract: Member nav order Home/Arena/Log/Profile, max stake 100,000, payout total multiplier 1.85x–1.95x, and explicit retirement of BATCH_QUOTA/PROBABILITY-only. These tests must be reconciled to the active ZIP after Gate 0; current green CI does not establish product conformance.
- Decision: **Frontend/API Gate 0 PARTIAL / NO-GO**. Public/auth/member source is shared in `src/ui.js`; no UI changes were made while public/auth baseline is incomplete.
