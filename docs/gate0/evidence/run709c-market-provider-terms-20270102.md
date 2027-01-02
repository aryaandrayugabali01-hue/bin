# G0-R709C — current provider terms review

**Checked:** 2027-01-02 (Asia/Jakarta)  
**Purpose:** assess whether current-main Market Reference providers can be used for BINER's customer-facing non-cash Koin game.

## Current-main providers
Source inspected: `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`. Provider order is Kraken → Binance → CoinGecko.

## Official terms found
- **Kraken:** API documentation says prior permission is required for certain uses, including non-personal commercial use of data from publicly accessible endpoints such as market data; it directs enquiries to `marketdata@kraken.com`. Source: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- **Binance API Market Data Terms:** commercial utilization is excluded from the public API market-data agreement and requires a separate written enterprise data licence. Source: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- **Binance Vision archive terms:** public archive datasets are CC BY-NC-SA 4.0 except where designated otherwise; commercial use outside the stated personal-trading permission requires a separate written enterprise licence. This is a different data source from the current-main REST ticker endpoint. Source: https://github.com/binance/binance-public-data/blob/master/TERMS_AND_CONDITIONS.md
- **CoinGecko:** API Terms expressly prohibit using the API for or to promote gambling, including when integrated into a product. Source: https://www.coingecko.com/en/api_terms

## BINER disposition
- BINER is specified as a closed-loop, non-cash Koin game with Admin-configured MENANG/KALAH distribution. Whether this is treated as "gambling" under CoinGecko's terms is **BELUM DIKETAHUI**; non-cash status alone does not establish an exception.
- BINER's public/customer-facing deployment means a non-personal commercial-use assessment is required for Kraken and Binance. Current account entitlements, written permissions and enterprise licence evidence are **BELUM DIKETAHUI**.
- No provider call was made in this terms review. No provider configuration, source code, production resource or data was changed.

## Decision
Provider rights are not cleared. Do not select CoinGecko as a production provider without written clarification that BINER's use is outside the prohibited gambling scope. Do not rely on Kraken/Binance commercial display without the required permission/licence. Market Reference remains Gate 0 NO-GO.
