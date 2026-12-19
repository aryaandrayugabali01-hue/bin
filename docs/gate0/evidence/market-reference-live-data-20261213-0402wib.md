# Gate 0 Evidence — Market Reference source and outcome boundary

**Task:** `G0-MARKET-REFERENCE-LIVE-DATA-115`  
**Captured:** 2026-12-13T04:02:40+07:00 (Asia/Jakarta)  
**Main HEAD:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`

## Current-main provider implementation

- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- Ticker provider order: Kraken → Binance → CoinGecko. Required legacy bases: PAXG, BTC, ETH, BNB, SOL, XRP; quote is mapped as USDT, plus a USDT/USD fixed reference.
- Ticker request timeout 5s; cache TTL 5s; cached fallback marked stale up to 60s; otherwise HTTP 503 `MARKET_DATA_UNAVAILABLE`.
- Chart provider order: Binance → Kraken. Chart timeout 7s; cache TTL 5s; stale cached fallback up to 60s; otherwise HTTP 503.
- `updatedAt` is the Worker fetch timestamp, not the exchange event timestamp.
- GOLD maps to PAXGUSDT on Binance and PAXGUSD on Kraken. Direct XAU/USD is not supported. EUR/USD and 30m are not supported. Legacy chart intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M.
- External provider health was not probed; no market requests were sent in this audit.

## Current-main Koin Member UI

- `src/ui.js` blob `69928dc7dc539207d15e0422b90d11c15574256d0`.
- Member UI begins at line 3229; Home/Arena renderers at lines 4672–4720.
- Koin Home shows BTC/USDT, ETH/USDT and XAU/USD as “Grafik referensi / Belum tersedia”.
- Arena renders a static chart placeholder and static 1m/5m/15m/30m/1H labels; no fetch, quote timestamp, stale state, reconnect state or provider error state is wired into the Member renderer.
- Search of current UI finds `/api/market` only in legacy pages (lines 3405, 3627 and 4018), not in Koin Member renderers.
- Preview copy explicitly says the market is visual/educational and not the settlement source; confirm remains disabled while Gate 0 is incomplete.
- Therefore current Koin Member is visual-only by absence of data integration. Required final reference feed is not implemented.

## Legacy outcome dependency

- Legacy `POST /api/trading/open` calls `getLiveTradeMarketData(symbol,'1m')`, rejects stale data, and uses market price for entry price and margin calculation (current `src/index.js` lines 1432–1462). This is the separate legacy USDT asset-position engine.
- Legacy Admin settlement accepts Admin-supplied P/L and sets `exit_price=null`; it does not use the Koin market reference to decide Koin outcomes.
- No Koin round/outcome endpoint exists on current main.
- Candidate PR #38 latest head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0` still contains `resolveHybrid5mRound` in `src/koin-round-rules.js` blob `604f40fcb76aab500a3d0bfbc045f5bf04f8ce43`, lines 136–147. At movement >=2 pips it calculates MENANG/KALAH from market direction, marks `decisionMode='HYBRID_5M_MARKET'`, `policyUsed=false`, and `houseLedgerMutation=true`. Tests explicitly assert that behavior. PR #38 is draft and round creation remains fail-closed, so this is a candidate conformance blocker, not production behavior.

## Decision

- Current Koin Member market reference is display-only but static and incomplete.
- Legacy chart/ticker provider behavior is source-mapped; required Koin symbols and freshness contract are not implemented.
- Candidate PR #38 market-driven 5m outcome conflicts with the active README's visual-only requirement and must not be promoted.
- **Market Reference Gate 0: NO-GO.** No provider request, code change, production mutation or deployment was performed.
