# Run 535 — official Market Reference licensing recheck

**Timestamp:** 2026-12-26T22:56:44+07:00 Asia/Jakarta  
**Task ID:** G0-535-MARKET-DATA-EXTERNAL-DISPLAY-LICENSING-002  
**Scope:** Read-only review of current public provider documentation. No provider account, subscription, API key, exchange add-on, or project secret was accessed or changed.

## Twelve Data — external display and redistribution

- The current individual pricing page states that Basic/Grow/Pro/Ultra are for personal or internal use; data is not shown to people outside the customer organization. Showing data to users of an app or website requires a business plan.
- The business pricing page states Venture and Enterprise plans permit commercial external display, subject to exchange licensing. Non-US market data needs additional commercial approval. Redistribution requires a separate agreement with Twelve Data.
- The Terms of Use (last updated 2026-11-28) define redistribution as publication/distribution/provision to third parties and restrict display/redistribution to the subscription tier, data add-ons, or separate written agreement.
- The Forex API v2 support page documents EUR/USD, precious metals including XAU, and candlestick intervals from 1 minute to 1 month. This is technical coverage, not proof of external display rights or entitlement for the current BINER account.
- The current BINER provider entitlement, business-plan tier, exchange approvals, and any separate redistribution agreement remain **BELUM DIKETAHUI**.

## Binance — public market-data endpoint

- Binance Developer Docs state that `data-api.binance.vision` exposes unauthenticated public Spot market-data endpoints including `GET /api/v3/klines`; public WebSocket market data is available through `data-stream.binance.vision`.
- The docs page was last modified 2026-12-25. This establishes a technical public-data endpoint, not the project’s exact symbol/timeframe coverage, service-level freshness, or commercial display/redistribution entitlement.
- BINER’s required BTC/USDT and ETH/USDT mapping, all required timeframes, freshness thresholds, and applicable terms must still be verified against the actual implementation and provider/exchange conditions.

## Gate 0 decision

Market Reference remains **NO-GO** for user-facing feed acceptance until the current project account’s external-display entitlement and relevant exchange approvals are evidenced, and actual symbol/timeframe/freshness/error handling is verified. The reference remains visual-only and must not feed round outcomes or Koin calculations.

## Official sources checked 2026-12-26

- Twelve Data Individual Pricing: https://twelvedata.com/pricing
- Twelve Data Business Pricing: https://twelvedata.com/pricing-business
- Twelve Data Terms of Use: https://twelvedata.com/terms (last updated 2026-11-28)
- Twelve Data Forex API v2: https://support.twelvedata.com/en/articles/12520817-forex-api-v2
- Binance Developer Docs — Market Data Only URLs: https://developers.binance.com/en/docs/products/spot/faqs/market_data_only (last modified 2026-12-25)
