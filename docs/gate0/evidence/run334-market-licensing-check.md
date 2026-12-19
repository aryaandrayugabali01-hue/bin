# Run 334 — Market Reference licensing evidence

Timestamp: 2026-12-19T15:33:40+07:00  
Current main: `0585fea76ab3b957595946a0a293020cf2a555dc`

## Source evidence

- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` calls Binance, Kraken and CoinGecko public market endpoints. No Twelve Data call exists in this current-main module.
- `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`, line 4004, renders a source label and local timestamp (`LIVE/STALE · provider · time`). It does not show a visible provider attribution hyperlink in that line. Exact app-wide attribution compliance is not established by this single source line.
- No `TWELVE_DATA_API_KEY` binding exists in the current Worker secret-name inventory. The source does not use Twelve Data.

## Official provider evidence checked 2026-12-19

- CoinGecko API product page states standard paid commercial plans permit public display with prominent attribution and hyperlink to the API page; redistribution/syndication is not included without custom rights: https://www.coingecko.com/en/api
- CoinGecko API Terms, latest version shown as 5 September 2025, restrict redistribution/syndication without an executed agreement: https://www.coingecko.com/en/api_terms
- Kraken API introduction states API use is subject to Kraken terms and prior permission is required for certain non-personal commercial uses of public endpoints, including market data; it gives marketdata@kraken.com as the contact: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- Kraken's public market-data feeds are unauthenticated, but public access does not itself establish commercial external-display permission: https://support.kraken.com/articles/360022326871-kraken-websocket-api-frequently-asked-questions
- Binance documents its public market-data-only endpoints as unauthenticated: https://developers.binance.me/en/docs/products/spot/faqs/market_data_only . This proves endpoint access mode only, not that BINER's intended external display, attribution and jurisdictional use is licensed.

## Decision

Market Reference remains NO-GO for Member release until BINER's provider plan/permission, attribution placement and venue/region rights are evidenced. Current main's visible source label is not sufficient proof of CoinGecko's required attribution hyperlink. Worker v89 source parity is still BELUM DIKETAHUI. No production resources or code were changed.
