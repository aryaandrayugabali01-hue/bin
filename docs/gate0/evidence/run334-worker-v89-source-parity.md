# Run 334 — active Worker v89 source-map parity audit

Timestamp: 2026-12-19T15:42:30+07:00  
Active Worker: `biner`, version 89, 100% traffic  
Active bundle SHA-256: `2f9151444cca7e70033a2a1956697a503a8985c7e4593256856d5cb6e0065d12`  
Bundle bytes: 2,571,433; source-map entries: 9. The active Worker script was read through the Cloudflare API; no secrets or binding values were retrieved.

## Source parity against current main 0585fea76ab3b957595946a0a293020cf2a555dc

| Source module | Deployed v89 bytes | Current main bytes | Exact match |
|---|---:|---:|---|
| `src/index.js` | 57,313 | 70,593 | NO |
| `src/koin-engine.js` | 35,447 | 35,916 | NO |
| `src/market-data.js` | 16,839 | 16,839 | YES |
| `src/ui.js` | 560,844 | 585,539 | NO |

The deployed Worker is not byte/source-parity aligned with current main for index, Koin engine or UI. Only market-data.js matches exactly. This is a production parity blocker; do not infer deployment from main CI.

## Deployed Koin engine facts

- `MIN_ROUND_STAKE_CENTS = 100 * 100` (100.00 Koin).
- `MAX_ROUND_STAKE_CENTS = 100000 * 100` (100,000.00 Koin), matching the live D1 trigger and contradicting the approved 50,000.00 Koin cap.
- `MIN_WIN_PROFIT_PERCENT = 85`, `MAX_WIN_PROFIT_PERCENT = 95`; total multiplier bounds 18500–19500 bp. This matches the 19 December BOS correction.
- `randomWinProfitPercent()` uses `secureRandomInt(11)`. This is deployed implementation behavior only; BOS has not specified a product sampling distribution, so it must not be represented as an equally-likely product decision.
- No `BATCH_QUOTA` string or batch INSERT/UPDATE statement exists in the deployed source. `GET /api/admin/koin/batches` remains a read-only historical listing route. New policy rows use PROBABILITY.

## Deployed Member UI and Top Up

- The role=user / portal=user render path overrides the legacy prototype views with `memberKoinHomeView`, `memberKoinArenaView`, `memberKoinRoundsView`, `memberKoinLogView`, `memberKoinStatsView`, `memberKoinBagView`, `memberKoinProfileView`, `memberKoinNotificationsView`, and `memberKoinHelpView`. Those Koin-specific view functions contain zero `Rp`, `IDR` or `DATA CONTOH` strings.
- Legacy prototype functions containing IDR/Rp/DATA CONTOH remain in the bundle, but `render()` overrides those view functions for authenticated Member role. This is source evidence only; authenticated browser smoke test remains BELUM DIKETAHUI.
- Deployed v89 Koin Log still has a selectable Top Up tab and a `Pratinjau Detail Top Up` button that opens `koin-topup-detail`; the detail page says BELUM TERSEDIA. This is not the approved inert disabled placeholder.
- Current main has a `Top Up Segera Hadir` empty state and a disabled button, and no `memberKoinTopUpDetailView` function. The Top Up tab remains selectable but performs no payment/API/ledger action. Deployed v89 is behind current main here.
- Deployed v89 Admin Winrate UI uses numeric input fields for Global and Per User; current main uses slider controls. Exact mapping to the three approved Admin Winrate artboards still requires route/screenshot evidence.

## Deployed Auth/Owner facts

- Deployed `src/index.js` includes `/api/owner/bootstrap` and the Owner secret names, but contains no Origin / Sec-Fetch-Site CSRF guard and no current PR #133 role-bound session-cookie logic.
- PR #133 is still open; its candidate security fixes are not in Worker v89 and are not merged into main.
- Owner secrets are absent from the current Worker secret-name inventory; production Owner and owner_guard counts remain zero.

## Decision

Production parity remains NO-GO. The active Worker v89 has an obsolete 100,000 Koin stake cap, older Member Top Up detail route, older Admin Winrate input UI, and older auth/Owner source. Payout range 85–95 and PROBABILITY-only engine are present. No production resource was changed during this audit.
