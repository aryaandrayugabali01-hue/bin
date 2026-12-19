# Gate 0 Run 149 Addendum — Active Member Views & Market Reference Wiring

**Timestamp:** 2026-12-13T08:40:30Z / 2026-12-13 15:40:30 WIB  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Manifest:** 64/64 payload files verified.  
**Repository main:** `109877939349191b5951fd765bf57c581642762e`.  
**Mode:** source-only inspection; no production writes or deployment.

## 1. Active Member view ownership

Current `src/ui.js` blob: `bd414ee9187e4690a13b92da92634bc5d75a82a8`.

At `render()` (around line 4490), `userArea` is true only for a signed-in `role='user'` in the user portal. The renderer overrides the legacy page-view map with these Koin views:

- `home` → `memberKoinHomeView`
- `arena` → `memberKoinArenaView`
- `contracts` → `memberKoinRoundsView`
- `results` → `memberKoinLogView`
- `profit` → `memberKoinStatsView`
- `sim-wallet` → `memberKoinBagView`
- `help` → `memberKoinHelpView`
- `profile` → `memberKoinProfileView`
- `messages` → `memberKoinNotificationsView`

The Member route allowlist resets unsupported pages to `home`. The active Koin view block (lines approximately 4370–4490) contains zero occurrences of `Rp`, `IDR`, `DATA CONTOH`, `wallet`, `dipay`, `/api/market`, or `api(`. Thus the old legacy prototype strings in the same bundled `src/ui.js` are not selected by the current authenticated Member view map. They remain in source and require a separate legacy cleanup/visibility regression audit; they were not modified because public pages are frozen.

## 2. Market data source audit

Current `src/market-data.js` blob: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.

- Ticker provider order: Kraken → Binance → CoinGecko.
- Chart provider order: Binance → Kraken.
- Current ticker base symbols: PAXG, BTC, ETH, BNB, SOL, XRP, plus USDT quote. Binance requests PAXGUSDT/BTCUSDT/ETHUSDT/BNBUSDT/SOLUSDT/XRPUSDT; Kraken maps PAXGUSD/XBTUSD/ETHUSD/BNBUSD/SOLUSD/XRPUSD; CoinGecko maps pax-gold/bitcoin/ethereum/binancecoin/solana/ripple.
- `GOLD` is explicitly a PAXG proxy. There is no XAU/USD feed. EUR/USD is absent.
- Chart symbols are limited to PAXG, BTC, ETH, BNB, SOL, XRP, and GOLD/PAXG proxy. XAU/USD and EUR/USD are unsupported.
- Supported chart intervals: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. The final Member mockup includes 30m, which the provider does not support.
- Ticker cache TTL 5 seconds; stale fallback maximum 60 seconds. Chart cache TTL 5 seconds; stale fallback maximum 60 seconds.
- Request timeouts: 5 seconds for ticker requests; 7 seconds for chart/order-book requests.
- `updatedAt` is generated from Worker fetch time (`Date.now()`), not the exchange/provider event timestamp. No provider timestamp/freshness field is carried through the ticker snapshot.
- Provider fallback exists; if all providers fail and cached data is within 60 seconds, the API can return it as stale. Otherwise `MARKET_DATA_UNAVAILABLE`.

## 3. Worker/API and Member wiring

Current `src/index.js` blob: `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.

- `GET /api/market` calls only `getLiveMarketSnapshot()`, the public ticker snapshot.
- `GET /api/market?symbol=...` and `GET /api/market?rates=...` are explicitly classified as legacy disabled routes and return HTTP 410 `LEGACY_FEATURE_DISABLED`.
- `getLiveTradeMarketData()` is not imported/wired into the current Worker route.
- In `src/ui.js` `refresh()` (around line 3617), authenticated Member requests skip `/api/market` because `state.user` is truthy. Member refresh fetches only notifications and `/api/auth/me`; it clears legacy wallet/transaction/position state.
- The active Member Arena renders a static chart placeholder and timeframe chips; it does not call a market API. The Home view source lists BTC/USDT, ETH/USDT and XAU/USD as unavailable references.
- `/api/health` and `/api/config` state `koinEngine=NOT_CONFIGURED`, `adminWinrate=NOT_CONFIGURED`, and `rounds.enabled=false`.

## 4. Gate 0 result

**Market Reference integration: NO-GO.** The current provider does not supply the required exact XAU/USD and EUR/USD instruments, lacks 30m, exposes fetch-time rather than provider-time freshness, and is not wired to authenticated Member views. The Member chart remains a visual placeholder. It is not used for outcomes, which is consistent with the product boundary, but it does not yet satisfy the required visual reference source.

## 5. Impact

No files on main were changed. No public/auth pages, Worker, production D1, balances, ledger, rounds, settlements, users, sessions, secrets, or traffic were changed. No production SQL writes were executed.
