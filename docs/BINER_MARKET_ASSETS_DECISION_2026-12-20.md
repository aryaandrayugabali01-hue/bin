# BINER Market Reference Asset Decision — 20 December 2026

**Authority:** BOS instruction in the project conversation on 20 December 2026.  
**Status:** APPROVED for the 12-asset Market Reference catalogue and free public price-feed source.  
**Scope:** Member Home market cards, Arena asset picker, all-symbols page, round symbol validation, and public market snapshot data.

## 1. Approved 12 Binance Spot reference pairs

The following curated assets are available as Koin Arena reference symbols:

| # | Asset | Pair |
|---:|---|---|
| 1 | Bitcoin | BTC/USDT |
| 2 | Ethereum | ETH/USDT |
| 3 | BNB | BNB/USDT |
| 4 | Solana | SOL/USDT |
| 5 | XRP | XRP/USDT |
| 6 | Dogecoin | DOGE/USDT |
| 7 | Cardano | ADA/USDT |
| 8 | TRON | TRX/USDT |
| 9 | Chainlink | LINK/USDT |
| 10 | Avalanche | AVAX/USDT |
| 11 | Litecoin | LTC/USDT |
| 12 | Bitcoin Cash | BCH/USDT |

This is a curated fixed product catalogue, not a claim that these are the exact top 12 pairs by current 24-hour turnover. The source feed returns fresh market metrics; the approved catalogue remains fixed until BOS changes it.

## 2. Price provider and live delivery

- **Primary snapshot:** Binance Spot public Market Data REST API at `https://data-api.binance.vision`.
- **Primary live stream:** Binance public combined WebSocket streams at `wss://data-stream.binance.vision:443`, one `@ticker` stream for each approved USDT pair.
- Binance public market-data endpoints do not require an API key. No Binance account, trading permission, order endpoint, or API secret is used.
- **Fallback snapshot:** OKX public Spot Market Tickers at `https://www.okx.com/api/v5/market/tickers?instType=SPOT`, mapped to the same 12 USDT assets. OKX Market Data endpoints do not require authentication and are used only when both Binance snapshot hosts fail or return an incomplete payload.
- The existing short server snapshot cache and stale-cache behavior remain in place. The Member UI reconnects the public stream and shows a snapshot/unavailable state if streaming cannot be maintained.

Official provider references:
- Binance Market Data Only URLs: https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md
- Binance WebSocket Market Streams: https://github.com/binance/binance-spot-api-docs/blob/master/web-socket-streams.md
- OKX Market Data API: https://www.okx.com/docs-v5/en/#rest-api-market-data-get-tickers

## 3. Product boundary

- Market prices, price changes, and chart references are informational only.
- Market prices do not determine MENANG/KALAH, the selected Koin multiplier, Koin value, or any cash conversion.
- Round outcomes remain server-side under the effective Admin Winrate policy and its immutable round snapshot.
- Koin remains closed-loop and non-cash. The 12 symbols are selectable game/reference instruments, not executable Binance orders or ownership of crypto assets.
- No Binance account credentials, deposits, withdrawals, transfers, exchange execution, or real-money trading are introduced.

## 4. Implementation acceptance

A release candidate must demonstrate:
1. The same exact 12-pair allowlist in UI, backend round validation, and market provider mapping.
2. Binance primary response contains a valid price and 24-hour change for all 12 assets.
3. OKX fallback can produce all 12 values and cannot return a partial catalogue as live.
4. WebSocket updates only known symbols, reconnects after disconnect, and presents snapshot/unavailable status honestly.
5. The source, UI, and API preserve the Market Reference/outcome separation.
6. Regression tests pass before merge; production remains unchanged until the separate release process is approved and verified.
