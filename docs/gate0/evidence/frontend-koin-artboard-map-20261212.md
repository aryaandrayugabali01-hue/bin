# BINER Member v1.1 — Frontend Artboard/State Map

**Task:** G0-FRONTEND-ROUTE-MAP-044  
**Inspected:** 2026-12-12T15:12:13.357+07:00 (Asia/Jakarta)  
**Authoritative package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Source:** src/ui.js blob 69928dc7dc539207d15e042b90d11c15574256d0; src/index.js main; tests/member-koin-ui.test.mjs blob 425d8935483dbc479afb3eeaea0d95c0f59a4ebf.

## 1. Nine main artboards

| Artboard | Current route/state.page | Current view entry | Data source and state | Loading/error/empty behavior | Controls and route preservation |
|---|---|---|---|---|---|
| 01 Beranda Gim | home | memberKoinHomeView(), ui.js:4672 | Uses authenticated state.user for identity only; Koin totals are placeholders. No Koin API. | Global app loader; static notice; dash/empty placeholders. No Koin-specific retry/error state. | Arena, Log, Tas Koin, Profil, notifications entry points. |
| 02 Arena Tantangan | arena | memberKoinArenaView(), ui.js:4689 | Static symbols/timeframes; local asset/direction/amount/duration state. No market provider or Koin API. | Chart/reference area remains unavailable placeholder; no stale/disconnected market state. | Asset picker and preview use one local modal renderer, memberKoinModalHtml(kind), ui.js:4708. Preview is local; start action disabled. |
| 03 Ronde Berjalan | contracts | memberKoinRoundsView(), ui.js:4723 | No active-round API or Koin data. | Generic no-active-round empty state; no processing/reconnect recovery. | Secondary page; back/title context, no bottom-tab highlight. |
| 04 Log Ronde | results | memberKoinLogView(), ui.js:4727 | Local filter state only; no Koin history API. | Generic empty state; no server pagination/loading/error. | Local filters; secondary detail route is absent. |
| 05 Statistik & Performa | profit | memberKoinStatsView(), ui.js:4733 | Local period selection and placeholders; no statistics API. | Dash/empty chart state; no data error/retry. | Period controls local only; secondary page. |
| 06 Tas Koin | sim-wallet | memberKoinBagView(), ui.js:4745 | Balance/history are placeholders; no Koin balance or ledger API. | Empty history state; no loading/reconciliation state. | No Top Up control or placeholder button is present in this view. |
| 07 Profil & Keamanan | profile | memberKoinProfileView(), ui.js:4756 | Uses state.user populated by legacy /api/auth/me; profile subpage links to account-settings. | Masked email/phone; device/session and verification controls are disabled placeholders. | Account settings, notifications, help and logout; logout uses explicit local confirmation. |
| 08 Notifikasi | messages | memberKoinNotificationsView(), ui.js:4771 | Reuses legacy authenticated /api/notifications inbox; local Koin filter state excludes legacy financial notifications. | Existing inbox loading/error/empty behavior; no dedicated Koin notification detail route. | Ronde/Sistem filters; list only, detail state absent. |
| 09 Pusat Bantuan | help | memberKoinHelpView(), ui.js:4780 | Static FAQ/search state; no support-ticket API. | Local search no-results state; no external support delivery state. | FAQ search and secondary navigation. |

### Shared ownership and dependencies

- Route dispatch: render() at ui.js:4792 maps the nine route keys to the nine view functions above.
- Bottom navigation: ui.js:3360, exactly four destinations: home, results, arena and profile. These correspond to Beranda, Log, Arena and Profil.
- Navigation/drawer helpers: memberNavigate() ui.js:4631; memberBack() ui.js:4642; memberNavTarget() ui.js:4650. The global drawer lists the nine destinations; secondary routes use back/title context and do not claim a bottom tab.
- Shared view helpers: memberKoinHeader(), memberKoinNotice(), memberKoinMetric(), memberKoinEmptyState(), memberKoinModalHtml(), memberKoinLogoutConfirmHtml() around ui.js:4657–4720.
- CSS: inline Koin-scoped styles in ui.js:3229–3317; shared/global bottom navigation styles are in the same UI source. No separate Koin stylesheet is imported.
- Data refresh: refresh() at ui.js:3623 calls legacy /api/auth/me, /api/wallet, /api/transactions, /api/trading/positions, /api/notifications and /api/market. Koin view functions do not call a Koin balance, round, ledger, statistics, policy or Winrate endpoint.
- src/index.js has no active Koin/Winrate route or policy snapshot implementation. Production D1 has no Koin balance/round/ledger/policy tables.
- Existing UI test: tests/member-koin-ui.test.mjs has 10 tests for nine-screen dispatch, no legacy IDR/sample balance in Member Koin pages, local preview with disabled start, profile restrictions, breakpoints, notifications/help, local-only controls and logout confirmation. Candidate PR #40 CI run #555 passed 412/412 overall.

## 2. Fourteen derived states (mockup register items 10–23)

| State | Required mockup state | Current main implementation | Gate 0 result |
|---|---|---|---|
| 10 | Drawer Navigasi | Global drawer exposes the nine destinations. | PRESENT |
| 11 | Pilih Grafik | Local asset picker/modal; no provider or market freshness state. | PARTIAL |
| 12 | Pratinjau & Konfirmasi Ronde | Local preview sheet; no effective winrate value/scope disclosure and no server request. | PARTIAL |
| 13 | Konfirmasi Mulai Ronde | Confirmation action remains disabled; no accepted-round request. | ABSENT |
| 14 | Pemrosesan Ronde | No processing state/recovery screen. | ABSENT |
| 15 | Ronde Berjalan Aktif | Route exists but only empty placeholder; no server active-round record/countdown. | ABSENT |
| 16 | Ronde Selesai | No terminal result screen or MENANG/KALAH record. | ABSENT |
| 17 | Detail Log Ronde | No detail route/data fetch. | ABSENT |
| 18 | Detail Riwayat Koin | No ledger detail route/data fetch. | ABSENT |
| 19 | Detail Notifikasi | Inbox list exists; dedicated detail route is absent. | ABSENT |
| 20 | Sub-Halaman Profil | account-settings route exists and supports legacy account/password form; device/session and verification subpages remain disabled. | PARTIAL |
| 21 | Konfirmasi Keluar | Local confirmation before session logout. | PRESENT |
| 22 | Empty States | Generic no-data states exist; insufficient-Koin, stale, disconnected and technical-recovery variants are not all implemented. | PARTIAL |
| 23 | Top Up Placeholder | Tas Koin view has no Top Up button or Segera Hadir disabled placeholder. | ABSENT |

## 3. Three Admin Winrate screens

The current Admin UI is not the final three-screen contract.

- Global Winrate: legacy admin panel winrate contains target percentage, mode, market scope, duration, player group, schedule, batch size, status, pause and reason fields. These are UI-local preview controls; no final server policy API, versioned policy, immutable round snapshot or audit-backed persistence is wired.
- Per User Winrate: no dedicated per-user policy screen with user_id override, expiry/disable and GLOBAL fallback is present.
- Winrate Audit Log: generic audit-log panel contains sample/legacy records; it is not a server-backed immutable Winrate policy audit.
- Other legacy tabs winrate-analytics and payout-config do not substitute for the required Global, Per User and Audit Log screens.
- src/index.js has no active Winrate policy endpoint. No production policy/batch/audit tables exist.

## 4. Decision

The nine route/view shells are mapped and the existing UI-only tests pass. This is not a functional implementation: Koin APIs, balance/ledger, accepted-round lifecycle, effective Winrate disclosure, outcome, technical recovery, per-user policy and immutable audit are absent. No UI or production resource was changed during this audit. Gate 0 remains NO-GO for functional round/ledger/schema/data changes.
