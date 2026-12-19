# Gate 0 — UI API callsite to Worker route reconciliation (Run 145)

**Task:** G0-API-UI-CALLSITE-ROUTE-RECONCILIATION-158 — CLOSED  
**Timestamp:** 2026-12-13T11:33:05+07:00 (Asia/Jakarta)  
**Current main:** 109877939349191b5951fd765bf57c581642762e  
**Sources:** src/ui.js blob bd414ee9187e4690a13b92da92634bc5d75a82a8; src/index.js blob 7223896e43dfb229afc0d0d1e7d84a41874dbd18.  
**Mode:** source-only reconciliation; no API requests or mutations.

## 1. UI callsite inventory

- The shared browser api() helper uses same-origin fetch with credentials=include.
- 31 distinct literal /api path references were found in src/ui.js, plus dynamic ID suffixes and query parameters.
- Current active first-party consumers:
  - Auth: Google start, login, logout, register, session snapshot.
  - Member account: profile PATCH, password POST, notifications GET/POST.
  - Public: health, config, and plain GET /api/market.
  - Admin: user list, invite list/create, audit list.
  - Owner: admins list/create/delete, system status/pause, audit list.
- Public /api/market without rates/symbol query returns getLiveMarketSnapshot().

## 2. Explicitly retired UI callsites

The Worker checks isLegacyFinancialApiRoute() before route handlers and returns HTTP 410 with LEGACY_FEATURE_DISABLED for:
- wallet/transaction/deposit/withdrawal/exchange;
- legacy trading positions/open/close and Admin trade settlement;
- Admin wallet adjustment, legacy Admin overview/deposit/withdrawal/position/trade/account lists;
- Dipay callback/invoice/status;
- Admin/Owner deposit and withdrawal proof/approval flows;
- MOU list/sign/admin/public sign/acknowledge routes;
- /api/market?rates=... and /api/market?symbol=... legacy exchange/chart query modes.

The UI still contains dormant legacy view strings and handlers for some of these routes. Their API handlers are retired; the Member route allowlist fix is only in PR #53 and is not merged. This is a source-level boundary, not proof that the production UI has removed every legacy string.

## 3. Koin-specific API gap

- No /api/koin, /api/round, /api/coin-ledger, or Admin Winrate policy route was found in current src/index.js.
- Health/config explicitly return KOIN_PREVIEW, koinEngine=NOT_CONFIGURED, adminWinrate=NOT_CONFIGURED, and rounds.enabled=false.
- Koin Member modal, direction and preview controls are local UI state; they do not submit a Koin create-round request.
- Current production D1 has no Koin/round/policy/reservation tables.
- Therefore no active Koin API contract, owner enforcement, idempotency, round lifecycle, or settlement endpoint can be validated.

## 4. Gate 0 implications

- Active legacy money APIs are guarded with 410, but current UI source still contains dormant legacy callsites/views.
- PR #53 adds the Member-only route allowlist and account-settings route; it remains open/unmerged.
- No production UI/API change was made.
- Koin integration remains NO-GO until a future post-Gate-0 phase implements the approved API/data contracts and acceptance tests.

## Evidence

- Source lines: src/index.js 410–446 (legacy route set/guard), 450–469 (Google, health/config/market), 577–625 (session-bound profile/password/notifications), 647–705 (Admin/Owner role routes).
- UI lines: src/ui.js 3371 (same-origin api helper), 3398 (legacy chart query), 3618 (public market), 4018 (legacy rates query), 4511 onward (navigation and notification handlers), 4532/4582/4584 (legacy trade/withdrawal/exchange callsites).
