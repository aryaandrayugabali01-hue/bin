# Gate 0 — Market Reference source revalidation (Run 143)

**Task:** `G0-MARKET-REFERENCE-SOURCE-REVALIDATION-149`  
**Timestamp:** 2026-12-13T10:37:00+07:00 (Asia/Jakarta)  
**Source:** current production `main`, read-only GitHub source inspection.  
**Main:** `109877939349191b5951fd765bf57c581642762e`.  
**Authoritative ZIP SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## Source ownership and endpoints

- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`, 367 lines.
- `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`, 761 lines.
- `src/index.js:3` imports `getLiveMarketSnapshot`; `src/index.js:106` uses it.
- `GET /api/market` is handled at `src/index.js:436-469`.
- No `getLiveTradeMarketData` import/call exists in current `src/index.js`. Legacy `/api/market?symbol=...` requests are rejected by the retirement guard at `src/index.js:446`.
- Current Member `refresh()` calls `GET /api/market` only for the unauthenticated/public path; the Member path calls `GET /api/notifications` and `GET /api/auth/me`. No Koin-specific market adapter is wired.

## Providers, mapping, cache and error behavior

| Source area | Current implementation |
|---|---|
| Chart primary | Binance Spot, `data-api.binance.vision` then `api.binance.com`; `src/market-data.js:46-129) |
| Chart fallback | Kraken public OHLC/Depth/Ticker; `src/market-data.js:132-174` |
| Ticker primary/fallback order | Kraken → Binance → CoinGecko; `src/market-data.js:217-298` |
| Chart request timeout | 7 seconds via `AbortSignal.timeout(7000)`; line 46 |
| Ticker request timeout | 5 seconds via `AbortSignal.timeout(5000)`; line 185 |
| Ticker cache | 5-second TTL; maximum stale fallback 60 seconds; lines 175-183, 299-332 |
| Chart cache | 5-second TTL; maximum stale fallback 60 seconds; lines 334-367 |
| Timestamp | `updatedAt` is created locally with `new Date(fetchedAt).toISOString()`; provider event/source timestamps are not preserved |
| Failure | Provider errors are caught and next provider attempted; beyond stale window, HTTP 503 `MARKET_DATA_UNAVAILABLE`; no explicit Retry-After/429 backoff or disconnected-state contract found |

## Product-required coverage gap

| Required Market Reference | Current main |
|---|---|
| BTC/USDT | Ticker and chart supported |
| ETH/USDT | Ticker and chart supported |
| XAU/USD | Not supported; `GOLD`/PAXG is a proxy, not XAU/USD |
| EUR/USD | Not supported |
| 1m, 5m, 15m, 1H | Supported |
| 30m | Not supported |
| Visual-only Koin adapter | Not wired |
| Provider timestamp/freshness metadata | Local timestamp only; no provider source timestamp |
| Stale/missing/loading/error/disconnect states for Koin | Not wired as a Koin-specific contract |

Chart symbols are limited to PAXG, BTC, ETH, BNB, SOL, XRP, and GOLD; Kraken maps GOLD to PAXGUSD. Ticker symbols cover PAXG/BTC/ETH/BNB/SOL/XRP plus USDT. No EUR/USD or XAU/USD pair exists. `TRADE_INTERVALS` at line 1 includes 1m/5m/15m/1H/4H/1D/1W/1M, not 30m.

## Decision

- Existing public market ticker provider/cache behavior: mapped.
- Product-required Koin Market Reference coverage: **NO-GO** due missing XAU/USD, EUR/USD, 30m, provider source timestamps and Koin-specific loading/stale/error/disconnect handling.
- Outcome separation: current main has no Koin outcome engine/API; Market Reference is not wired to Koin outcomes. Future implementation must remain visual-only per final ZIP.

No source, UI, Worker, D1, public/auth page, account, or market-provider configuration was changed.
