# PR #41 Member UI scope review — Gate 0

**Task:** G0-MEMBER-NONCASH-UI-SCOPE-REVIEW-085
**Captured:** 2026-12-13T00:12:22+07:00 (Asia/Jakarta)
**Authoritative ZIP SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
**Candidate:** PR [#41](https://github.com/aryaandrayugabali01-hue/bin/pull/41), head `27c26cfb28f77284f742131150bbb04f6f368d77`, OPEN/UNMERGED.
**Current main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.

## 1. Route and component ownership

Candidate `src/ui.js` maps the nine Member destinations through `render()` and the Member allowlist:

| Final artboard | Route/page key | Entry/view function | Current state |
|---|---|---|---|
| 01 Beranda Gim | `home` | `memberKoinHomeView()` | Placeholder metrics (`—`); no Koin balance API |
| 02 Arena Tantangan | `arena` | `memberKoinArenaView()` | Symbol/timeframe selector, amount presets, direction controls and preview; no duration, effective Winrate or server API |
| 03 Ronde Berjalan | `contracts` | `memberKoinRoundsView()` | Empty state only; no active-round data hook |
| 04 Log Ronde | `results` | `memberKoinLogView()` | Empty state; filters use Tercapai/Terlewat rather than MENANG/KALAH; no history API |
| 05 Statistik & Performa | `profit` | `memberKoinStatsView()` | Placeholder metrics/Akurasi Tantangan; no actual-vs-target Winrate data |
| 06 Tas Koin | `sim-wallet` | `memberKoinBagView()` | Placeholder Total/Tersedia/Ronde Aktif; no ledger history or balance API; no Top Up action/placeholder |
| 07 Profil & Keamanan | `profile` + `account-settings` | `memberKoinProfileView()` + existing `accountSettingsView()` | Identity from existing auth state; security/device controls are partial/disabled |
| 08 Notifikasi | `messages` | `memberKoinNotificationsView()` | Existing `/api/notifications` feed; no separate notification-detail state |
| 09 Pusat Bantuan | `help` | `memberKoinHelpView()` | Static FAQ/search; support contact not configured |

Shared components: `memberKoinHeader`, `memberKoinNotice`, `memberKoinMetric`, `memberKoinEmptyState`, `memberKoinModalHtml`, `memberKoinLogoutConfirmHtml`, and `notificationListHtml`.

Navigation ownership: `globalMenu()` exposes the nine Koin destinations; `KOIN_MEMBER_ALLOWED_ROUTES` and `memberNavigate()` restrict Member route changes; `memberBack()` supplies secondary-page context; `memberNavTarget()` maps only `home`, `results`, `arena`, `profile` (and `account-settings` to profile). The HTML bottom navigation has four tabs: Beranda, Log, Arena, Profil. Secondary routes return no active tab.

## 2. Data hooks, loading/error/empty and CSS

- Member `refresh()` loads existing auth identity and `/api/notifications`; it skips `/api/market` and does not call Koin balance, round, log, statistics, coin-ledger or Winrate-policy APIs. Koin view functions are UI-local.
- Empty-state component is present. Loading skeletons, Koin API errors, stale/retry and reconciliation states are not implemented because the Koin data hooks are absent.
- CSS is embedded in `src/ui.js` under `.biner-koin-*`; mobile modal backdrop aligns to the bottom (sheet behavior), desktop centers the dialog. Responsive CSS includes 360px, 390px, 391–430px and desktop breakpoints.
- The PR #41 UI test checks source-level breakpoints and Member view blocks, not actual browser screenshots or pixel comparison. No 360/390/430/desktop browser capture was available in this run.

## 3. Member non-cash content and Arena flow

- `memberKoinNotice()` states Koin is internal/non-cash and cannot be converted to money or economic benefits.
- `tests/member-koin-ui.test.mjs` statically checks Koin Member view blocks for legacy Rp/IDR/DATA CONTOH/trading/deposit/withdrawal/payout content. Legacy functions with such strings remain elsewhere in the shared file, but `render()` maps the allowed Member routes to Koin views and the route allowlist resets disallowed Member pages to `home`.
- The exact required pre-confirm disclosure containing the effective percentage and `[GLOBAL/PER USER]` source is absent. The preview contains generic Winrate copy and `Target/Aturan Belum dikonfigurasi`; it does not show the effective policy snapshot.
- `PRATINJAU` opens the preview without a direction; NAIK/TURUN fills direction and reuses the same preview sheet. The confirm control is disabled, so no round request or reservation occurs. The separate asset-picker modal is the chart-selection state.
- The arena lists BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and the five timeframes. The graph is a placeholder; no market provider/freshness data is loaded for Member.
- Top Up is absent from the Member UI, so no active top-up action exists; the required disabled `Segera Hadir` placeholder/artboard is not implemented.

## 4. Fourteen derived states

| State | Required state | Candidate source status |
|---|---|---|
| 10 | Drawer navigation | Present via `globalMenu()` and `memberNavigate()` |
| 11 | Choose market reference | Present as asset-picker modal |
| 12 | Arena preview | Present as preview sheet |
| 13 | Confirm on same sheet | Not implemented; confirm button disabled and no submit state |
| 14 | Processing | Absent |
| 15 | Active round | Absent; rounds page is empty state |
| 16 | Round completed | Absent |
| 17 | Round-log detail | Absent |
| 18 | Coin-history detail | Absent |
| 19 | Notification detail | Absent; only notification list |
| 20 | Profile subpage | Partial via existing `account-settings` |
| 21 | Logout confirmation | Present |
| 22 | Empty states | Partial; several no-data states only, no complete error/insufficient/stale set |
| 23 | Top Up placeholder | Absent; no active Top Up action |

Only navigation, market selection, preview, logout and partial profile/empty states have scaffolding. The 14-state acceptance is not met.

## 5. Three Admin Winrate screens

- **24 GLOBAL:** `data-admin-panel="winrate"` is a local prototype with disabled save. It exposes symbol, duration and player-group scopes that the final Admin Winrate specification explicitly disallows; valid scope is GLOBAL/PER_USER only. It is not persisted or connected to a policy API.
- **25 PER_USER:** no dedicated user search, `user_id` override, enable/disable/expire or GLOBAL fallback screen. `winrate-analytics` is an analytics panel, not a Per User policy editor.
- **26 AUDIT LOG:** generic sample/fixture panel, not a persisted immutable policy audit.
- A legacy `payout-config` panel still exposes per-instrument/duration payout configuration, conflicting with the final rule that Winrate is not a payout factor. It is not a final Admin Winrate screen.
- The Admin dashboard still displays prototype/sample and legacy financial panels. This is outside the Member view, but remains a scope/production-fixture risk to resolve during the approved UI phase.

## 6. Test and change ownership

- `tests/member-koin-ui.test.mjs`: 10 source-level UI tests; no browser DOM/screenshot or full 14-state/Admin-screen coverage.
- `tests/gate0-member-noncash-boundary.test.mjs`: 4 route/refresh boundary tests.
- `tests/gate0-member-noncash-boundary-local-d1.integration.test.mjs`: 1 real Worker/local-D1 integration covering 11 blocked Member money/asset routes.
- PR #41 CI #586: `npm run check` PASS; `npm test` 349/349 PASS, 0 failed, 0 skipped; production deploy skipped.
- PR #41 diff touches `src/index.js` route guard and Member-specific `src/ui.js` refresh/navigation/render hunks. No direct `publicLandingView` or auth-page renderer hunk was changed. Because `src/ui.js` is shared, browser public/auth regression evidence is still required before release.

## 7. Decision

**Source route map is complete for the nine candidate Member destinations; functional UI acceptance is NOT complete.** The 14 derived states and 3 Admin Winrate screens are materially incomplete; Koin APIs/data hooks are absent; exact Winrate disclosure and the required Top Up placeholder are absent; the legacy payout-config panel is out of spec.

PR #41 remains open/unmerged. No production Worker/D1, public/auth page, user, role, session, balance, ledger, round, settlement, secret or deployment changed. Overall Gate 0 remains **NO-GO**.

**Next exact task:** `G0-MARKET-REFERENCE-PROVIDER-FRESHNESS-086` — verify the actual provider, symbol mapping, timestamps, stale threshold, refresh, missing/disconnected/rate-limit/error/fallback behavior for BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, and confirm the feed is visual-only.