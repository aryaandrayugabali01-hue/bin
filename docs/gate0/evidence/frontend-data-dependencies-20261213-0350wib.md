# Gate 0 Evidence — Nine Member Artboards and Data Dependencies

**Task:** `G0-FRONTEND-ARTBOARD-DATA-DEPENDENCIES-103`  
**Captured:** 2026-12-13 03:50 Asia/Jakarta  
**Authoritative package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Source:** `src/ui.js` blob `69928dc7dc539207d15e042b90d11c15574256d0`, 4,949 lines.

## 1. Nine artboards: current source and local state

| Artboard | `state.page` | View function / lines | State / source |
|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView`, 4672–4688 | `state.user`; Koin balance and metrics are placeholders; recent rounds use generic empty state |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView`, 4689–4707 | `koinSelectedAsset`, `koinSelectedAmount`; local picker, presets, direction and preview only |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView`, 4723–4726 | no Koin API/state; empty active-round state |
| 04 Log Ronde | `results` | `memberKoinLogView`, 4727–4732 | local `koinLogFilter`; no round history source |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView`, 4733–4744 | local `koinStatsPeriod`; metrics/chart unavailable |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView`, 4745–4749 | no Koin balance/ledger source; unavailable placeholders |
| 07 Profil & Keamanan | `profile` | `memberKoinProfileView`, 4756–4770 | `state.user` from authenticated session; legacy account settings route |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView`, 4771–4779 | local `koinNotificationFilter`; shared `notificationListHtml(true)` and legacy `/api/notifications` |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView`, 4780–4791 | static FAQ/search; no API |

The nine screens are SPA view functions, not nine independent HTTP routes. Dispatch occurs in `render()` around line 4792.

## 2. Shared fetch/cache/loading/error ownership

- Shared JSON helper: `api()` at line 3378; sends `credentials:'include'`, JSON body, and optional `Idempotency-Key`; parses application errors.
- Shared refresh: `refresh()` at line 3623. For every authenticated Member session it calls `/api/wallet`, `/api/transactions`, `/api/trading/positions`, `/api/notifications`, and `/api/auth/me`; separately calls `/api/market`.
- `refresh()` uses `Promise.allSettled` and stores legacy wallet/transaction/position/notification error fields. Koin view functions do not consume wallet/transaction/position errors or any Koin-specific data.
- No `/api/koin` path or Koin-specific fetch/cache/revalidation hook was found in `src/ui.js`.
- No Koin-specific loading, stale, disconnect, retry, reconciliation or server-error state exists. `memberKoinEmptyState()` at line 4668 is a generic static empty-state renderer.
- Market state is global legacy `state.market`; Koin Arena chart symbols/timeframes are static labels and are not connected to a Koin market-reference API.

## 3. Navigation, drawer and Arena controls

- Primary tab targets: `home`, `results`, `arena`, `profile`; `memberNavTarget()` at line 4650 returns no highlighted tab for secondary destinations.
- `memberNavigate()` at line 4631 and `memberBack()` at line 4642 own the secondary back stack. `globalMenu()` begins at line 3498; `render()` dispatches the view and active tab.
- `memberKoinHeader()` at line 4657 supplies title/back context; `memberKoinNotice()` at line 4662 supplies the general non-cash disclosure.
- Arena modal renderer: `memberKoinModalHtml()` at line 4708. `data-koin-preview` opens preview without direction; `data-koin-direction` sets NAIK/TURUN then opens the same preview component; `data-koin-stage-open` opens the reference picker. The current confirm button is disabled and there is no confirm-request handler.
- The preview copy is generic and does not include the exact required effective-Winrate disclosure. It explicitly says no round/reservation/server request is made.
- Top Up placeholder is absent from the current Koin Bag view; it is not yet the required disabled “Segera Hadir” control.

## 4. Derived state coverage (14)

| State | Current main |
|---|---|
| Drawer navigation | Present |
| Asset/reference picker | Present |
| Combined Arena preview/confirm sheet | Preview present; confirm disabled |
| Processing | Absent |
| Active round | Absent |
| Terminal result | Absent |
| Log detail | Absent |
| Koin bag/history detail | Absent |
| Notification detail | Absent |
| Profile subpage | Partial; legacy account settings route |
| Logout confirmation | Present |
| Consolidated empty states | Partial; generic helper and static placeholders |
| Top Up disabled placeholder | Absent |
| Round/error/recovery state family | Absent; no server Koin lifecycle |

Three Admin Winrate screens remain non-functional: Global local prototype, Per User absent, Audit Log sample/local. No policy API or persistence in current main.

## 5. Tests and visual coverage

- `tests/member-koin-ui.test.mjs`: 10 source-level tests.
- `tests/user-navigation.test.mjs`: 6 source-level tests.
- Candidate PR #40 CI #597 passed 420/420 overall, but these tests do not provide browser screenshot or per-artboard pixel-diff coverage.
- Per-artboard runtime coverage percentage, loading/error/reconnect behavior, and same-device screenshots: BELUM DIKETAHUI.
- Koin CSS and templates are embedded in `src/ui.js`; exact computed cascade for each artboard is not captured.

## 6. Decision

- Route/view ownership: PASS at source level for all nine artboards.
- Data/API contract: NO-GO; all nine views remain placeholders/local state and Member refresh still loads legacy money/trading endpoints.
- Four-tab/drawer/back ownership: PASS at source level; legacy route reachability still needs separate audit.
- 14-state and three Admin Winrate functional acceptance: NO-GO.
- Browser/visual and responsive runtime evidence: BELUM DIKETAHUI.
- No UI/public/auth code changed; no production Worker/D1 change.
