# Gate 0 Run 147 — Market Reference Revalidation

**Timestamp:** 2026-12-13T06:29:07Z / 2026-12-13 13:29:07 WIB  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Current main baseline:** `109877939349191b5951fd765bf57c581642762e`

## Source files inspected

- `src/market-data.js`, blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- `src/index.js`, blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.
- `src/ui.js`, blob `bd414ee9187e4690a13b92da92634bc5d75a82a8`.

## 1. Required Member Market Reference versus current implementation

Final required instruments: BTC/USDT, ETH/USDT, XAU/USD, EUR/USD.  
Final required timeframes: 1m, 5m, 15m, 30m, 1H.

### Member UI

- `memberKoinHomeView()`, `src/ui.js:4370`, lists BTC/USDT, ETH/USDT and XAU/USD only; each card says the chart is not available. EUR/USD is absent.
- `memberKoinArenaView()`, `src/ui.js:4387-4405`, renders a static dashed SVG placeholder. No provider/API call, symbol selection, market price, provider timestamp, loading state, stale state, disconnected state, retry action or per-symbol error exists in this view.
- Arena displays the text labels 1m, 5m, 15m, 30m and 1H as non-interactive `span` elements; they are not controls and do not select a data series.
- The selected asset is local UI state only. No current Member Market Reference request is made.
- `refresh()`, `src/ui.js:3618`, uses `state.user ? Promise.resolve() : api('/api/market')`. Authenticated users therefore skip the public market snapshot fetch; the Member Arena remains a placeholder.
- Normal Member render-time allowlist overrides legacy `tradeView`/financial views with Koin views. This does not make the legacy market chart an active Member data source.

### Worker/API route

- `marketData()`, `src/index.js:105`, calls `getLiveMarketSnapshot()`.
- `GET /api/market`, `src/index.js:469`, returns the public ticker snapshot without requiring a Member session.
- `isLegacyFinancialApiRoute()`, `src/index.js:436`, returns HTTP 410 for `GET /api/market?symbol=...` or `?rates=...`.
- The legacy UI `loadTradeMarket()`, `src/ui.js:3380-3415`, calls `/api/market?symbol=...&interval=...`; this request is intentionally caught by the 410 legacy guard and cannot provide the required Member chart.
- `getLiveTradeMarketData()`, `src/market-data.js:334`, is exported from the module but is not imported by `src/index.js`; no active Worker API route invokes it.

## 2. Provider and symbol mapping

`getLiveMarketSnapshot()`, `src/market-data.js:299`, attempts:
1. Kraken ticker API.
2. Binance ticker API (primary data host then API host).
3. CoinGecko simple-price API.

`REQUIRED_MARKET_BASES`, `src/market-data.js:183`, is PAXG, BTC, ETH, BNB, SOL and XRP. The response also appends a fixed USDT/USD reference at 1.

- BTC/USDT and ETH/USDT are available in the provider mapping.
- XAU/USD is not a direct instrument. PAXG is a tokenized gold proxy; the separate legacy chart code labels GOLD/PAXG as a proxy and quotes PAXG against USD/USDT.
- EUR/USD is absent from the provider mappings.
- The current Member UI does not consume this ticker snapshot.
- The current endpoint returns ticker values only; it does not return the candle series required for the Arena timeframe selector.

## 3. Timeframe and timestamp semantics

- `TRADE_INTERVALS`, `src/market-data.js:1`, supports 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M. 30m is absent.
- This chart helper is not wired to a Worker endpoint, and its query route is blocked by the legacy 410 guard.
- Ticker `updatedAt` is assigned from Worker `Date.now()` after the provider fetch (`src/market-data.js:206`), not from the exchange/provider timestamp. It is fetch time, not exchange event time.
- The chart helper also assigns `updatedAt: new Date().toISOString()` after fetch; provider candle timestamps are preserved only for chart rows.
- No provider-specific timestamp or maximum source-age validation exists for the public ticker snapshot.

## 4. Freshness, cache and failure behavior

- Public ticker cache TTL: 5,000 ms (`src/market-data.js:175`).
- Maximum stale fallback: 60,000 ms (`src/market-data.js:176`).
- Provider requests use no-store and AbortSignal timeout 5,000 ms for ticker requests; chart requests use 7,000 ms.
- Non-2xx responses (including rate-limit responses) throw and trigger the next provider. There is no explicit Retry-After handling, exponential backoff or provider circuit-breaker state.
- If all providers fail and cached data is no older than 60 seconds, the snapshot is returned with `stale=true`; older cache causes `MARKET_DATA_UNAVAILABLE` with status 503.
- The fast-cache branch checks age <5 seconds and sets stale when age >10 seconds, which cannot be true in that branch.
- The Worker `GET /api/market` handler catches helper errors and returns HTTP 200 with `source='UNAVAILABLE'`, `isLive=false`, `stale=false`, `updatedAt=null`, `markets=[]` and `marketAvailable=false`. Transport status alone therefore does not distinguish provider outage; consumers must inspect the body.
- The active Member Arena has no loading/missing/stale/disconnect/rate-limit/error/fallback UI because it has no market data request.

## 5. Outcome separation

- The Member Arena describes the chart as visual reference only.
- Current Member Arena does not send market data to an outcome endpoint; no Koin round/outcome endpoint is implemented.
- The current market snapshot is not an outcome source.
- Final requirement remains that Market Reference must be visual-only; any future integration must preserve that boundary.

## Decision

- Provider inventory: partially verified for the existing legacy/public ticker.
- Required symbols: FAIL (EUR/USD absent; XAU/USD only approximated by PAXG).
- Required timeframe data: FAIL (30m absent; chart API route is disabled).
- Member integration: FAIL (static placeholder; no API call or loading/error/freshness state).
- Provider timestamp/freshness: FAIL (fetch timestamp only; cache stale branch defect noted).
- Rate-limit/error fallback: PARTIAL (provider fallback exists, but no explicit Retry-After/backoff; HTTP 200 wrapper hides 503 helper error).
- Market outcome isolation: source-level PASS (no active link to a Koin outcome engine).

**Market Reference acceptance: NO-GO. Overall Gate 0 remains NO-GO.**

No market code was changed in this audit. No public/auth page, Worker, D1, data, balance, ledger, round, outcome, user, secret, deployment or traffic changed.

Next exact task: `G0-API-OWNER-ROLE-AND-SESSION-ENFORCEMENT-MAP-168` — reconcile the complete current-main API route inventory with session-cookie selection, role guards, owner enforcement and resource ownership. Keep all D1 queries read-only and do not introduce Koin API/migrations before Gate 0 GO.
