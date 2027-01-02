# Run 541 follow-up — QA D1 schema drift and Member contract audit

**Timestamp:** 2026-12-27T04:36:24+07:00 (Asia/Jakarta)  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Authority ZIP SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Existing remote QA D1 is not the exact current candidate schema

Read-only D1 Studio inspection of existing `biner-qa-db` (`9e9c1359-db5b-4837-a53e-bc63ef38a07a`) returned these applied migrations after 0030:

- 0031 Global 50 seed
- 0032 50,000 Koin cap
- 0033 retire batch policy writes
- 0035 auth session generation
- 0038 Koin market master v3 symbols
- 0039 Admin–Member assignments
- 0040 retire batch quota write paths
- 0041 Koin Top Up QRIS

The QA database contains `koin_topup_orders` and related indexes. Migration files `0038_koin_market_master_v3_symbols.sql` and `0041_koin_topup_qris.sql` are absent from current `main`, PR #170's QA branch, and `audit/gate0-v11`. This is historical QA-only schema drift, not production schema.

The G0-537 acceptance script is hardcoded to `biner-qa-db` with a remote D1 binding. It does not verify the applied migration list before accepting the Owner/Admin/Global 50 state. Therefore the previous remote QA acceptance remains useful for the specific Owner/Admin/Global workflow, but is **not exact-candidate schema proof**. The production-snapshot restore workflow restores production 0028 into isolated local D1 and applies candidate migrations, but it does not run the direct G0-537 Owner/Admin/Global acceptance script.

Required correction: run the direct Owner/Admin/Global acceptance against the exact isolated local clone created by the restore workflow, or otherwise verify an exact candidate migration chain before treating remote QA acceptance as release evidence. Do not use the legacy 0041 Top Up table as active scope.

QA read-only counts still show one active Owner, one active Admin, one owner_guard row and one enabled Global 50.00% policy. No QA writes were performed during this follow-up.

## 2. Current main source contract audit

Source identity:
- `src/index.js`: `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`.
- `src/ui.js`: `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.

Verified:
- `routeApi()` checks legacy financial routes before normal handlers and returns HTTP 410 `LEGACY_FEATURE_DISABLED` for old wallet, deposit, withdrawal, exchange, Dipay invoice/callback, trading and legacy Admin/Owner financial endpoints.
- `/api/config` advertises Koin minimum 100, maximum 50,000, initial provisioning 0, Admin manual provisioning, Top Up disabled, and total payout multiplier 1.85–1.95 including stake.
- Member `userArea` rendering whitelists v1.1 routes and maps Member views to the new Koin screens. Legacy `deposit`, `withdraw`, `exchange`, and `transactions` routes are not in the Member whitelist and are reset to `home`.
- Member `profile` uses `memberKoinProfileView()`, not the legacy `profileView()` that contains old wallet content.
- Member Log's Top Up tab renders `Top Up Segera Hadir` and a disabled button; it does not issue a payment/top-up request.
- The Member Arena lists the four approved symbols but currently renders unavailable feed placeholders. No Market Reference timeframe selector for 1m/5m/15m/30m/1H is present in the inspected Member Arena view.

## 3. Exact disclosure mismatch

Current `memberKoinConfirmHtml()` (source line 5126) displays:

`SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.`

This does not match the exact required disclosure because it omits the explicit Admin-configured simulated winrate wording and the exact statement that Market Reference does not determine the result. The effective winrate/source is shown separately in the modal, but the required disclosure sentence is not present verbatim.

This is a Member UI contract defect isolated to the Member confirmation component in shared `src/ui.js`. A QA-only copy correction and regression test are required; public/auth functions must remain byte-for-byte unchanged. No UI source was changed in this run.

## 4. Gate 0 impact

- Remote QA D1 acceptance is schema-drifted and must be qualified.
- Top Up is inert in the current Member view; the legacy QA Top Up table is not current candidate code and is not production.
- Legacy financial APIs return 410; Member routes do not expose legacy wallet pages.
- Market feed/timeframe acceptance and exact Member disclosure remain open.
- Gate 0 remains NO-GO.


## Run 541 market adapter source and license recheck (2026-12-27T04:36:24+07:00)

Current main source identities: `src/market-data.js` `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `src/ui.js` `bb73f7d4692acde9a56854ede8ba950310c8e3b9`; `src/index.js` `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`.

- The legacy market adapter in `src/market-data.js` uses Kraken → Binance → CoinGecko fallback. It is called by `GET /api/market` through `getLiveMarketSnapshot()`; the Member Koin Arena renderer does not call this adapter and displays unavailable feed placeholders.
- Legacy adapter ticker bases are `PAXG, BTC, ETH, BNB, SOL, XRP` plus USDT; it does not provide EUR/USD. Gold is a PAXG proxy, not the required XAU/USD pair. The approved Koin symbols are not fully mapped.
- `TRADE_INTERVALS` supports 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; 30m is missing. The Member Koin Arena has no 1m/5m/15m/30m/1H Market Reference timeframe control.
- Legacy adapter cache TTL is 5 seconds; maximum stale fallback is 60 seconds. Ticker requests time out after 5 seconds; candle/orderbook requests after 7 seconds. It sets `updatedAt` to the fetch time, not a verified provider exchange timestamp. If all providers fail, it returns cached data as stale only while within 60 seconds; otherwise it throws. HTTP errors fall through to the next provider; no explicit provider-specific 429 policy is documented.
- The Member UI has no feed, so the exact freshness, stale, missing, disconnect, rate-limit and fallback states required by the Koin Market Reference are not implemented/accepted.
- CoinGecko's current official license guidance says customer-facing public display requires a paid plan and prominent attribution; Demo/free keyless access does not provide commercial rights. Redistribution/resale requires custom rights. Current source uses the public keyless endpoint and no attribution is shown in the Koin UI (because the Koin UI is not connected yet).
- Kraken's official API documentation says prior permission is required for certain non-personal commercial use of public endpoints, including market data. Binance public market-data endpoints exist, but project-specific commercial display permission/terms have not been established.
- Market data licensing and provider entitlement remain BELUM DIKETAHUI. These legacy providers are not an approved Koin Market Reference integration.

Official source references: CoinGecko API pricing/license (https://www.coingecko.com/en/api/pricing), CoinGecko API Terms (https://www.coingecko.com/en/api_terms), Kraken API documentation (https://docs-legacy.kraken.com/api/docs/guides/global-intro/), Kraken public API rate limits (https://support.kraken.com/gb/articles/206548367-what-are-the-api-rate-limits-), Binance public market data endpoint guidance (https://www.binance.com/en/academy/articles/how-to-use-binance-spot-rest-api).


## Candidate-branch correction — disclosure already fixed in PR #170

The exact-disclosure mismatch above is present in current `main` (`src/ui.js` SHA `bb73f7d4692acde9a56854ede8ba950310c8e3b9`) and therefore is not proven fixed in production Worker v89. However, inspection of PR #170's existing QA branch shows the candidate already contains the exact required disclosure in `memberKoinConfirmHtml()` and the effective source format `[value]% (GLOBAL/PER USER)`. Existing regression coverage is in `tests/member-koin-ui.test.mjs` (test: “Member confirmation uses the exact approved non-cash winrate disclosure”). `tests/member-koin-noncash-ui.test.mjs` also asserts no Rp/IDR/sample-data content and an inert disabled Top Up placeholder.

No duplicate UI patch/test was made in Run 541. Candidate CI #52011778494 includes these tests plus the new release-token fail-closed regression and was still in progress at the last poll. Main and production remain unchanged; this candidate fix is not live until PR approval/merge and controlled deployment.
