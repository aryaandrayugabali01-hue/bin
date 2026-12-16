# Gate 0 Evidence — Nine Member Artboard Source Trace

**Timestamp:** 2026-12-14T17:49:10+07:00 (Asia/Jakarta)  
**Task:** `G0-FRONTEND-9-ARTBOARD-SOURCE-TRACE-180`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Current main:** `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`  
**Source blob:** `src/ui.js` `bd414ee9187e4690a13b92da92634bc5d75a82a8`

## Screen trace

| # | Screen | SPA key | Function | Data status |
|---|---|---|---|---|
| 01 | Beranda Gim | home | memberKoinHomeView, line 4370 | Session display name only; Koin data placeholders |
| 02 | Arena Tantangan | arena | memberKoinArenaView, line 4387 | Local state/static SVG; picker/preview local; confirm disabled |
| 03 | Ronde Berjalan | contracts | memberKoinRoundsView, line 4421 | Static empty state; no active-round API |
| 04 | Log Ronde | results | memberKoinLogView, line 4425 | Local filter; no history API |
| 05 | Statistik & Performa | profit | memberKoinStatsView, line 4431 | Local period; no statistics API |
| 06 | Tas Koin | sim-wallet | memberKoinBagView, line 4443 | Balance/ledger placeholders; no Top Up or Segera Hadir control |
| 07 | Profil & Keamanan | profile | memberKoinProfileView, line 4454 | Session identity; account/password subpage; sessions/verification disabled |
| 08 | Notifikasi | messages | memberKoinNotificationsView, line 4469 | Generic notification inbox, not Koin-specific events |
| 09 | Pusat Bantuan | help | memberKoinHelpView, line 4478 | Static FAQ/search |

## Navigation and data ownership

- `render()` line 4490 maps the nine page keys. These are SPA state pages, not nine independent URL routes.
- `memberNavigate` line 4329, `memberBack` 4340, `memberNavTarget` 4348; `globalMenu` 3491 owns the nine drawer links.
- Four primary bottom tabs are `home/results/arena/profile`; secondary pages return no active tab.
- Shared Koin components: header, non-cash notice, metric, empty state, picker/preview modal and logout confirmation.
- Member `refresh()` line 3616 clears legacy wallet/transaction/position state, skips market fetch when authenticated, and requests only `/api/notifications` and `/api/auth/me`.
- No Koin API, balance/ledger/round/statistics/policy hook, or Koin-specific loading/error/reconnect state exists.

## Acceptance gaps

- Required exact pre-confirm disclosure with effective winrate and GLOBAL/PER_USER source is absent.
- Preview confirm remains disabled; no processing/active/terminal round states or server recovery exist.
- Top Up is inert/absent, but the disabled `Segera Hadir` placeholder is absent.
- Derived states 14 and Admin Winrate artboards 3 remain incomplete as recorded in `FRONTEND_ROUTE_MAP.md`.
- CSS responsive breakpoints 360, 390, 391–430 and 761+ are verified in source tests; per-artboard screenshot comparison and coverage percentage remain BELUM DIKETAHUI.

## Test evidence

- `tests/member-koin-ui.test.mjs`: 10 tests.
- `tests/user-navigation.test.mjs`: 6 tests.
- `tests/user-pages-regression.test.mjs`: 15 tests.
- Audit PR #60 Actions #49268631674: source pack PASS, `npm run check` PASS, 300/300 PASS, 0 failures, 0 skipped; production deploy SKIPPED.

No production code, Worker, D1, user, session, balance, ledger, round, settlement or secret changed. Gate 0 remains NO-GO.
