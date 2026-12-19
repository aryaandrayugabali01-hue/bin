# Gate 0 — Member fixture and non-cash render-boundary audit (Run 145)

**Task:** G0-KOIN-UI-FIXTURE-AND-DATA-BOUNDARY-AUDIT-159 — CLOSED  
**Timestamp:** 2026-12-13T11:35:10+07:00 (Asia/Jakarta)  
**Source:** current main 109877939349191b5951fd765bf57c581642762e  
**UI blob:** bd414ee9187e4690a13b92da92634bc5d75a82a8  
**Mode:** source-only static audit; no browser interaction, API request, data mutation or deployment.

## 1. Nine Member view functions

Inspected:
1. memberKoinHomeView
2. memberKoinArenaView
3. memberKoinRoundsView
4. memberKoinLogView
5. memberKoinStatsView
6. memberKoinBagView
7. memberKoinProfileView
8. memberKoinNotificationsView
9. memberKoinHelpView

Across the complete Member Koin view-function region, static scan counts are zero for:
- Rp
- IDR
- DATA CONTOH
- fixture
- DEMO-
- /api/koin
- /api/round
- /api/coin-ledger
- /api/winrate

The nine views display account/round/Koin placeholders, not sample balances or seeded fixture records. Home, active rounds, log, statistics and Koin bag explicitly show data unavailable/empty states. Profile uses session user data. Notifications use the existing account-scoped notification API and filter MOU items. Help explains that Koin is non-cash and the game engine is not active.

## 2. Arena and preview behavior

- Asset list: BTC/USDT, ETH/USDT, XAU/USD, EUR/USD.
- Timeframe labels: 1m, 5m, 15m, 30m, 1H.
- Chart is a visual placeholder; no live price request is wired to the Member Koin arena.
- Koin presets are local UI selection state only (250, 500, 1000, 2500).
- PRATINJAU opens the local preview sheet; NAIK/TURUN updates local direction and reopens the same preview kind.
- Preview copy states it creates no round, locks/changes no Koin, and sends no server request.
- Konfirmasi & Mulai Ronde is disabled. No round, reservation, ledger, or outcome API call exists.
- The generic preview disclosure is not yet the final required effective-winrate disclosure because the backend policy does not exist. This is a functional acceptance gap, not an active money flow.

## 3. Member data-loading boundary

- refresh() detects an authenticated Member.
- For Member, it clears wallet, walletTotalIdr, transactions and positions; loads only /api/notifications and /api/auth/me.
- It does not call the public market snapshot for an authenticated Member.
- The shared state object still contains legacy walletTotalIdr and exchangeFrom='IDR' fields for old non-Member code; these fields are cleared/not rendered in the nine Koin Member views.
- No Koin balance, round, log, stats or policy data loader exists.

## 4. Legacy prototype source and route guard — correction to earlier Run 145 wording

- Old non-Koin prototype functions still exist in src/ui.js and contain Rp/IDR/DATA CONTOH fixtures.
- Current main already has an inline render-time Member allowlist containing home, results, arena, contracts, profit, sim-wallet, help, profile, account-settings and messages. Any other Member page is reset to home before the view is selected. The Member drawer exposes only Koin routes. Thus the old financial prototype views are not selected by normal Member render.
- Current main memberNavigate() does not reject invalid routes before setting state; render-time allowlist resets them. memberBack() can select a legacy fallback, but render-time allowlist also resets it.
- PR #53 refactors the inline allowlist into KOIN_MEMBER_ALLOWED_ROUTES, rejects disallowed navigation before state mutation, validates back targets, and leaves account-settings without a highlighted primary tab. PR #53 is a navigation-hardening candidate, not the first introduction of the Member render allowlist.
- account-settings is already included in the current-main allowlist and mapped to accountSettingsView. The earlier statement that current main had no render-time allowlist was inaccurate and is corrected by this evidence.

## 5. Decision

**Member non-cash/fixture boundary: SOURCE-LEVEL PASS for the nine Koin view functions and normal Member render path.** Browser smoke evidence is still not available, and legacy prototype source remains as cleanup debt outside the selected Member views.

**Member functional acceptance: NO-GO.** All nine views are placeholders/local state; no Koin API, ledger, rounds, stats or Admin Winrate integration exists. No fixture is used as a production balance or seed.

No source code or production resource was changed.

## Evidence references

- src/ui.js: Member state at line 3364; refresh() around line 3618; Koin views around lines 4200–4300; modal around line 4300; render-time Member allowlist and view routing around line 4497.
- Existing API: /api/auth/me and /api/notifications only for Member refresh; no Koin endpoints.
