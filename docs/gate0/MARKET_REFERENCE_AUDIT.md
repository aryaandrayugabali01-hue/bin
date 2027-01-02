# Market Reference Audit — Gate 0

## 1. Approved product contract

Member Market Reference is visual only and never determines outcome, payout, or Koin value. Required symbols: BTC/USDT, ETH/USDT, XAU/USD, EUR/USD. Required visual timeframes: 1m, 5m, 15m, 30m, 1H.

## 2. Current source providers

`src/market-data.js` currently uses:
- Kraken
- Binance (including the public data API host)
- CoinGecko for ticker fallback

Current market ticker bases are PAXG, BTC, ETH, BNB, SOL, and XRP, plus USDT. Gold is represented through PAXG proxy in the old market module. EUR/USD is not present in the current market base mapping.

## 3. Freshness and cache behavior

- Market ticker cache TTL is 5 seconds.
- Market ticker maximum stale fallback is 60 seconds.
- Chart snapshot cache is 5 seconds; a cached chart may be returned stale for up to 60 seconds after provider failure.
- Requests use a 5-second timeout for ticker calls and 7-second timeout for chart calls.
- Snapshot `updatedAt` is set to server fetch time; exchange-provided event timestamp freshness is not established.
- Current chart interval map includes 1m, 5m, 15m, 1H, 4H, 1D, 1W, and 1M. Required 30m is missing.

## 4. Koin UI integration

- The Koin Home and Arena UI list the four approved symbols.
- The current Koin Arena chart displays “Market Reference belum tersedia”; the UI does not load a live Koin chart.
- The generic `/api/market` endpoint serves the legacy market module, but the Koin UI does not call it through `loadMemberKoinData()`.
- XAU/USD and EUR/USD mapping, provider support, chart timestamp, freshness threshold, stale/disconnect/error states, and rate-limit handling for the approved symbols are **BELUM DIKETAHUI**.

## 5. Outcome isolation

The Koin outcome engine does not import or consume `src/market-data.js`. Outcome is selected from server-side Winrate policy. Market Reference therefore remains separate from the outcome path in current source.

## 6. Required next evidence

- Map BTC/USDT, ETH/USDT, XAU/USD, EUR/USD to supported providers without PAXG substitution for XAU/USD.
- Add the required 30m interval.
- Capture provider timestamps, freshness/stale threshold, refresh, rate-limit, missing-symbol, disconnect, and fallback behavior.
- Prove the feed remains visual-only and cannot influence round outcome or Koin accounting.
- Complete provider/license and external-display permission review before any live feed release.

**Gate 0:** NO-GO; approved market feed is not yet implemented or evidenced.


## Run 462 source-level verification — 2026-12-24T05:24:46+07:00

Main source was re-read at the production baseline commit. Blob identities:
- src/market-data.js: d6913319fcdf4268022f8ef6cee02b157f24fc43
- src/ui.js: bb73f7d4692acde9a56854ede8ba950310c8e3b9
- src/koin-engine.js: 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4
- src/index.js: c2cd7b2ba170b2858e347dc96e1bc340ec1b2735

Verified details:
- src/market-data.js lines 1–3: chart intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M; 30m is absent.
- Lines 55–82: Binance maps GOLD/PAXG to PAXGUSDT and all other symbols to SYMBOLUSDT; chart calls fetch klines, depth and ticker.
- Lines 132–173: Kraken maps GOLD/PAXG to PAXGUSD, BTC to XBTUSD and other listed crypto assets; XAU/USD is not a direct instrument.
- Lines 175–183: ticker cache TTL 5 seconds, max stale 60 seconds; required bases are PAXG, BTC, ETH, BNB, SOL and XRP, plus USDT. EUR/USD is absent.
- Lines 185–190: ticker request timeout is 5 seconds. Chart requests use 7 seconds at lines 46–51.
- Lines 217–297: Kraken, Binance and CoinGecko ticker providers are attempted in order.
- Lines 299–332: cached ticker is reused for 5 seconds; provider fallback is attempted; stale data is returned up to 60 seconds, after which the endpoint reports unavailable.
- Lines 334–365: chart snapshots accept PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and the legacy intervals; 5-second cache and 60-second stale fallback.
- src/ui.js lines 5080–5094: Koin Arena lists the four required symbols, but quote values are placeholders and the chart explicitly says reference feed is unavailable.
- src/ui.js lines 4903–4926: loadMemberKoinData fetches Koin policy, account, rounds and optional ledger only; it does not call /api/market.
- src/index.js lines 653–659: GET /api/market serves the legacy market snapshot and returns a safe unavailable payload when providers fail.
- src/koin-engine.js lines 54–65 and 260: outcome is sampled server-side using secureRandomInt and effective Winrate; the engine does not import or consume market-data.js. Lines 173–193 calculate the independent random winning-profit component.

Conclusion: source-level outcome isolation is confirmed. The Koin UI is currently honest about the unavailable visual feed, but the four required instruments and 30m timeframe are not connected to a live provider. Market Reference acceptance remains NO-GO.


## Run 462 deployed-v89 source correction

Production v89 UI source uses six legacy symbols (XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, XAGUSD.vxc), while current main uses the four approved canonical symbols. The deployed v89 chart remains a placeholder and the Koin UI does not load the generic /api/market feed. The shared market-data module blob is identical between v89 and main, but it does not support direct XAU/USD or EUR/USD mapping and does not include 30m. XAU is only represented as PAXG proxy in the legacy market module.

The outcome engine is independent of this feed. Production v89 koin-engine uses secure random and server-side Winrate; no market-data import or price input is present. Market Reference acceptance remains NO-GO because the deployed UI/catalog and live provider mapping do not meet the approved four-symbol/timeframe contract.


## Run 463 provider coverage and licensing recheck — 2026-12-24T06:22:16+07:00

Official provider documentation was checked on 2026-12-24:
- Twelve Data Forex API v2 describes coverage of 1,300+ fiat pairs, explicitly including EUR/USD, and precious metals including XAU; its candlestick intervals range from 1 minute to 1 month. Exact account-level availability and a live response for the canonical `XAU/USD`, `EUR/USD` and 30m requests have not been tested, so these remain **BELUM DIKETAHUI**. Source: https://support.twelvedata.com/en/articles/12520817-forex-api-v2
- Twelve Data's current support guidance says external display to users of an app/site requires a Venture or Enterprise business plan; redistribution requires Enterprise+ or a separate agreement. Its business pricing page states non-US market data needs additional commercial approval. The app's required Member-facing display is external display; no applicable subscription, exchange approval or redistribution agreement is evidenced in the project. Sources: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data and https://twelvedata.com/pricing-business
- Twelve Data's terms grant data use for internal use by default; external display and redistribution are allowed only where the tier/add-on or separate written agreement expressly permits them. Source: https://twelvedata.com/terms
- Binance official Spot REST documentation supports 30m klines and public market-data endpoints. This proves the interval is available in Binance's API, not that Binance supplies the required XAU/USD and EUR/USD instruments. Existing source maps GOLD/PAXG to PAXG, which is not an exact XAU/USD mapping. Sources: https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md and https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md

Assessment:
- Twelve Data is a candidate source for the required FX/metal symbols, but symbol-specific live responses, account entitlements, commercial display rights, exchange approvals, freshness SLA, rate limits and cache behavior are not verified.
- Binance can provide 30m bars for supported spot symbols, but it does not resolve the direct XAU/USD and EUR/USD mapping gap.
- No provider selection, credentials, source code, secrets or runtime configuration were changed.
- The existing Koin outcome source remains separate from market data; this provider research does not alter that source-level isolation.

**Gate 0 remains NO-GO.** Market acceptance requires exact symbol and timeframe responses, freshness/error behavior, and documented external-display licensing before the visual feed can be accepted.

## Run 464 official provider recheck — 2026-12-24

New official Twelve Data documentation was checked on this run:
- Forex API v2 says its feed covers 1,300+ fiat pairs and precious metals including XAU, with aggregated candlesticks from 1 minute to 1 month. It explicitly names EUR/USD coverage. This supports candidate symbol coverage, but does not prove the project's account entitlement or a successful live response for every exact requested interval. Source: https://support.twelvedata.com/en/articles/12520817-forex-api-v2
- Twelve Data's Commodity exchange page lists `XAU/USD` as a trial symbol and says intraday data spans 1 minute to 8 hours, which includes the requested 30-minute interval. A trial symbol is not evidence that the production account is entitled to call it. Source: https://twelvedata.com/exchanges/commodity?group=core
- Twelve Data's current Crypto exchange page lists BTC/USD as its trial symbol; the official source retrieved here does not establish BTC/USDT or ETH/USDT. Keep Binance as the existing candidate for those exact USDT pairs. Source: https://twelvedata.com/exchanges/DIGITAL_CURRENCY?group=core
- Twelve Data's current support article, updated this week, states Basic/Grow/Pro/Ultra are internal-use plans; Venture/Enterprise permit external use; Enterprise+ permits redistribution. Its current Terms define redistribution broadly as publication, distribution, or provision of data to third parties and require explicit authorization for external display/redistribution. Because BINER would show data to Member users through its UI/API, exact classification and required rights need written provider confirmation. Sources: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data and https://twelvedata.com/terms
- The individual pricing page also states that data shown to customers, clients, app/site users or the public requires a business plan. Source: https://twelvedata.com/pricing

Assessment:
- Candidate source coverage is now evidenced for XAU/USD (Twelve Data Commodity) and EUR/USD (Twelve Data Forex API v2); exact live response, per-symbol entitlement, 1m/5m/15m/30m/1H response behavior, event timestamps and stale threshold remain BELUM DIKETAHUI.
- Existing source remains Kraken/Binance/CoinGecko and still does not implement the required direct XAU/USD + EUR/USD Koin feed. Koin UI still does not consume the legacy `/api/market` module.
- No provider was selected or integrated. No API key, secret, source code, Worker, D1 or production configuration was changed.
- Market feed remains strictly visual and isolated from outcome logic.

**Gate 0 remains NO-GO.** Provider coverage is partly clarified, but external display/redistribution rights and live API evidence remain open.

### Production-v89 symbol mismatch — direct source evidence
- Deployed Worker v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, `src/ui.js` blob `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65`, shows `memberKoinHomeView()` using `XAUUSD.vxc`, `BTCUSD.vxc`, `EURUSD.vxc`, `XAGUSD.vxc`, and `ETHUSD.vxc`.
- Current main `src/ui.js` uses exactly `BTC/USDT`, `ETH/USDT`, `XAU/USD`, and `EUR/USD` in the active Member Koin home view. This confirms a deployed UI parity gap, not merely an API-provider question.
- No market price is used as outcome input in the current main Koin engine; market data remains a visual reference. Runtime provider freshness and licensing acceptance remain open.


## Run 465 official provider and licensing recheck — 2026-12-24T08:41:14.544+07:00

Current official Twelve Data documentation was rechecked on 2026-12-24:

- Forex API v2 support page lists EUR/USD and precious metals including XAU, states intraday intervals from 1-minute to 1-month, and says API/WebSocket redistribution requires a separate licensing agreement: https://support.twelvedata.com/en/articles/12520817-forex-api-v2
- Individual pricing page states Basic/Grow/Pro/Ultra are for personal/internal use; data shown to customers, app users or the public requires a business plan: https://twelvedata.com/pricing
- Business pricing page states Venture/Enterprise support external display subject to exchange licensing; Enterprise+ is the redistribution tier; non-US market data requires additional commercial approval: https://twelvedata.com/pricing-business
- Support usage guide explicitly classifies app users outside the company as external use and identifies Venture/Enterprise for external use and Enterprise+ for redistribution: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- The commodity marketing page separately says “No licensing” for commodity data: https://twelvedata.com/commodities. This conflicts in wording with the support and business-pricing restrictions above; it is not sufficient evidence for external Member display rights. Written confirmation for the exact XAU/USD feed, usage and exchange permissions is still required.

The documented interval set includes 1min, 5min, 15min, 30min and 1h, so the five required timeframes have a plausible provider API representation. This does not prove account-level entitlement or exact live responses for both canonical symbols.

Source recheck:
- Current main src/market-data.js blob: d6913319fcdf4268022f8ef6cee02b157f24fc43; it still uses Kraken, Binance and CoinGecko legacy mappings and has no direct XAU/USD or EUR/USD mapping.
- Current main src/ui.js blob: bb73f7d4692acde9a56854ede8ba950310c8e3b9; Koin Home lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as Market Reference placeholders, with no live quote value.
- Worker settings expose no market-provider secret binding name. Secret values were not read.

Decision: provider coverage is plausible, but external display licensing, exact symbol responses, timestamps/freshness, stale handling and all five timeframe acceptance remain BELUM DIKETAHUI. No provider selection, API integration, secret change or production modification is made. Market Reference remains NO-GO and strictly visual-only; outcome engine stays independent.


## Run 466 — Koin market-feed wiring check — 2026-12-24T08:56:18+07:00

Current-main source confirms the legacy market endpoint is not wired into the Koin Member feed:

- `src/index.js` lines 797–803 expose `GET /api/market` through the existing `marketData()` provider wrapper.
- `src/ui.js` lines 4063–4073 call `/api/market` only when `state.user` is false. For an authenticated Member, the refresh path skips that request.
- `memberKoinHomeView()` at line 5060 and `memberKoinArenaView()` at line 5079 render placeholders (“Feed visual belum tersedia” / “Market Reference belum tersedia”) for BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. No Koin quote, timestamp, stale threshold, refresh or error state is wired to those views.
- The legacy trading chart calls `/api/market?symbol=...` at line 3844, but Member navigation maps the legacy trade entry to Arena; that request is not the Koin reference feed.
- The Koin engine remains independent of market data. No outcome or payout dependency was introduced.

Provider selection, exact live responses, account entitlement, external-display licensing, timestamps/freshness, stale handling, rate limits and all five required timeframe acceptance remain BELUM DIKETAHUI. No provider, secret or runtime configuration was changed.

## Run 468 — exact current-main Market Reference wiring audit — 2026-12-24T10:23:06+07:00

Current main source was re-read at exact blob SHAs:
- `src/market-data.js`: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- `src/index.js`: `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`.
- `src/ui.js`: `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.
- `tests/member-koin-ui.test.mjs`: `504ba906ad31609dc993dbb60da262a347087d00`.

Verified source facts:
- `src/market-data.js` lines 1–3 maps chart intervals to 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; there is no 30m interval.
- Legacy market ticker lines 179–183 maps PAXG, BTC, ETH, BNB, SOL and XRP, plus a USDT/USD reference. Binance, Kraken and CoinGecko are tried in order at lines 217–297. Ticker cache TTL is 5 seconds and maximum stale age 60 seconds at lines 175–177 and 299–332.
- Legacy chart requests lines 55–87 use Binance; lines 132–173 use Kraken. `GOLD` and `PAXG` map to PAXGUSDT/PAXGUSD, not direct XAU/USD.
- `src/index.js` lines 598–600 only marks `/api/market` as retired when `rates` or `symbol` query parameters are supplied. Plain GET `/api/market` remains a legacy public snapshot endpoint at lines 653–659.
- Koin Arena lines 5079–5096 and All Symbols lines 5099–5109 show the four required symbols, but quote, Bid, Ask and chart data remain placeholders. No freshness timestamp or refresh/error state is wired.
- The Koin Member loader fetches policy/account/rounds/optional ledger, not `/api/market`; current Koin UI does not consume the legacy market snapshot.
- Koin engine remains separate from `src/market-data.js`; no price or market provider is used for outcome.
- Current Member UI tests lines 345–350 assert canonical four symbols and visual-only outcome isolation, but do not test a live provider or freshness behavior.

Decision: the legacy public/trading market module is not the approved Koin Market Reference provider. The required direct BTC/USDT, ETH/USDT, XAU/USD, EUR/USD feed with 1m/5m/15m/30m/1H intervals remains unimplemented in Koin Member. Provider selection, exact live responses, timestamp semantics, stale threshold, refresh, missing/disconnected/rate-limit handling and external display rights remain BELUM DIKETAHUI. Market Reference remains NO-GO; outcome isolation remains source-confirmed.



### Run 470 — source-level market provider and Koin UI audit

**Current source evidence (main `242fe22363af465aa926dbb27acfd1e89f68d711`):**
- `src/market-data.js` legacy ticker providers are Kraken → Binance → CoinGecko. Required bases are PAXG, BTC, ETH, BNB, SOL and XRP, plus a fixed USDT quote. There is no EUR/USD provider mapping.
- Legacy chart providers are Binance then Kraken. Supported chart symbols are PAXG, BTC, ETH, BNB, SOL, XRP and GOLD (GOLD is explicitly a PAXG proxy). Supported intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M. 30m and EUR/USD are absent; XAU/USD is not a direct XAU/USD feed.
- Provider request timeouts are 5 seconds for ticker requests and 7 seconds for chart requests. Cache TTL is 5 seconds; stale cached data may be served for up to 60 seconds. Fallback providers are attempted sequentially; when all fail and cache is too old, the API returns unavailable/503.
- `src/index.js` exposes `/api/market` through `getLiveMarketSnapshot()`, which is used by public/legacy UI. The Member refresh path in `src/ui.js` skips the market request when an authenticated Member is active.
- Member Koin screens `memberKoinHomeView`, `memberKoinArenaView` and `memberKoinAllSymbolsView` display BTC/USDT, ETH/USDT, XAU/USD and EUR/USD but render `—` / “Feed visual belum tersedia” / “Market Reference belum tersedia”. No chart, timeframe selector, bid/ask or live price is currently wired into these Koin views.
- `src/koin-engine.js` accepts exactly BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as round reference symbols. Outcome is selected server-side with `secureRandomInt(10000) < policy.effectiveWinrateBp`; settlement reads the stored `planned_outcome` and never reads market price or candle data. This supports the visual-only boundary.
- Provider terms/licensing/entitlement and explicit provider-specific rate-limit policy are **BELUM DIKETAHUI** from repository evidence.

**Gate 0 result:** visual-only outcome separation is supported by source; exact Member Market Reference feed, four-symbol mapping, 30m timeframe, stale/error/disconnect UI and provider licensing remain unverified/incomplete. No market implementation was changed before Gate 0 GO.


### Run 470 supplement — Member feed wiring and visual-only proof

- The Member refresh path skips `/api/market` when an authenticated Member is active; `/api/market` is wired to the legacy `getLiveMarketSnapshot()` module.
- The Member Koin home, Arena and All Symbols views show the four approved symbol labels but display placeholders (`—`, “Feed visual belum tersedia”, “Market Reference belum tersedia”). No Koin chart or 1m/5m/15m/30m/1H timeframe selector is rendered.
- The shared Member Koin source block has no Rp/IDR or DATA CONTOH text; the old PAXG/IDR/legacy trade UI remains outside the authenticated Member page allowlist.
- The server round engine does not call the market module. Outcome resolution uses the stored policy snapshot and server randomness; Market Reference is not an outcome input.
- Market data remains a Gate 0 gap even though the outcome/data separation is source-verified.

## Run 471 — exact symbol/timeframe and external-display licensing recheck — 2026-12-24T11:27:10+07:00

### Current source evidence

- Current-main `src/market-data.js` blob: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- Implemented chart intervals are `1m`, `5m`, `15m`, `1H`, `4H`, `1D`, `1W`, `1M`; the required `30m` interval is absent.
- Supported symbols are `PAXG`, `BTC`, `ETH`, `BNB`, `SOL`, `XRP`, and `GOLD`. `GOLD` is mapped to PAXG, a proxy, not the exact required `XAU/USD`; `EUR/USD` is unsupported.
- Provider paths are Binance Spot and Kraken for candle snapshots, with CoinGecko as a ticker fallback. The candle cache is 5 seconds; a cached candle can be returned as stale for up to 60 seconds after provider errors.
- Current-main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9` does not call `getLiveTradeMarketData` from the Member Koin view. Arena rows display “Market Reference belum tersedia”; no live reference feed is wired into the Member Arena.

### Current public provider documentation

- Twelve Data documents time-series intervals `1min`, `5min`, `15min`, `30min`, and `1h`; its support page says intraday history varies by instrument and should be checked through `/earliest_timestamp`. Sources: https://twelvedata.com/docs/statistic-functions/linearregintercept and https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices (checked 2026-12-24).
- Twelve Data's business pricing states Venture/Enterprise plans are required for external display to customers/users, subject to exchange licensing; non-US regional data may require additional approval, and redistribution requires a separate agreement. Its Terms of Use also restrict external display/redistribution to qualifying subscriptions/add-ons. Sources: https://twelvedata.com/pricing-business and https://twelvedata.com/terms (checked 2026-12-24).
- Binance Spot `GET /api/v3/klines` supports `1m`, `5m`, `15m`, `30m`, and `1h`, among other intervals. Source: https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md (checked 2026-12-24).

### Remaining unknowns / decision

- Exact XAU/USD and EUR/USD symbol availability, exchange/source mapping, timestamps, freshness policy and error behavior have not been proven for a licensed production provider.
- Twelve Data plan, exchange entitlements and external-display rights for this application are BELUM DIKETAHUI. Binance external-display rights for this use are also BELUM DIKETAHUI.
- No provider credentials or account plan were inspected. No market data API was called with production secrets.
- Market Reference remains visual only and is not used by round outcome, payout or Koin valuation. Market Gate 0 item remains **NO-GO** until exact symbols/timeframes, licensed access, timestamp/freshness, stale/disconnect/rate-limit handling and UI wiring are evidenced.

## Run 472 — current provider licensing recheck — 2026-12-24T12:34:21.709+07:00 (Asia/Jakarta; UTC 2026-12-24T05:34:21.709Z)

Official provider terms were rechecked on 24 December 2026:

- Twelve Data's current support guidance says displaying prices or charts to users on a public website, app or client portal requires a Venture or Enterprise plan; datasets may additionally require exchange-specific licensing. See [How you can use the data](https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data) and [Commercial and personal usage](https://support.twelvedata.com/en/articles/5332349-commercial-and-personal-usage). Its [Terms of Use](https://twelvedata.com/terms) (last updated 28 November 2026) permits external display/redistribution only where the subscription tier, add-on or separate written agreement expressly authorizes it.
- Binance's [API Market Data Terms](https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf) version 1.0, last updated 4 December 2026, grants a CC BY-NC-SA 4.0 non-commercial license; commercial utilization requires a separate written enterprise data license. The terms prohibit commercial exploitation/hosting of derivative real-time or historical feeds and integration into commercial financial products or consumer-facing trading software (sections 3–4).

The current BINER Member feed is user-facing. The actual Twelve Data subscription tier, exchange add-ons, Binance enterprise license and any written external-display permission for this application are BELUM DIKETAHUI. Neither provider may be assumed licensed for production display. This is a critical Market Reference blocker independent of the technical symbol/timeframe gaps. No provider credentials were inspected and no market API call or production source change was made.


### Run 472 technical catalogue addendum — 2026-12-24T05:35:50.666Z

- Twelve Data's current official reference catalogue documents EUR/USD through the forex_pairs endpoint and XAU/USD through the commodities endpoint; its public search page also lists EUR/USD and XAU/USD. The crypto catalogue is broad, but the current official example/trial symbol is BTC/USD and the public docs do not establish the exact required BTC/USDT and ETH/USDT access for this account. Those two exact pairs remain BELUM DIKETAHUI until checked through the account's authenticated symbol/plan response.
- Required UI timeframes map to supported Twelve Data intervals: 1m -> 1min, 5m -> 5min, 15m -> 15min, 30m -> 30min, 1H -> 1h. Provider support for an interval does not prove account entitlement, symbol availability or external-display licensing.
- Official references: [Twelve Data supported symbols](https://support.twelvedata.com/en/articles/5620513-how-to-find-all-available-symbols-at-twelve-data), [Twelve Data supported intervals](https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices), [Twelve Data crypto coverage](https://twelvedata.com/cryptocurrency).



## Run 473 — current official provider terms and display-rights recheck — 2026-12-24T13:27:59+07:00

Current official Twelve Data pages were rechecked on 24 December 2026:

- [Business pricing](https://twelvedata.com/pricing-business) identifies Venture as including external display data access and Enterprise as including external distribution. The page states that external display is subject to exchange licensing and that data for regions outside the United States may require additional commercial approval.
- [Individual pricing](https://twelvedata.com/pricing) describes Basic/Grow/Pro/Ultra as personal/internal-use plans; data shown to app users requires a business plan. Basic is not licensed for commercial use.
- [Twelve Data API documentation](https://twelvedata.com/docs/momentum-indicators) confirms the interval vocabulary includes 1min, 5min, 15min, 30min and 1h. This establishes interval support only, not entitlement or exact symbol coverage for the existing BINER account.
- [Twelve Data XAU/USD market page](https://twelvedata.com/markets/300755/commodity/xau-usd) confirms a listed Gold Spot / US Dollar instrument. Exact live account access, EUR/USD, BTC/USDT and ETH/USDT symbol mapping, exchange entitlements and rate limits remain BELUM DIKETAHUI.
- [Binance API Market Data Terms](https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf), version 1.0 last updated 4 December 2026, state that covered datasets are non-commercial under CC BY-NC-SA 4.0 and commercial use requires a separate written enterprise data licence. [Binance Vision FAQ dated 21 December 2026](https://data.binance.vision/faq.pdf) distinguishes covered REST/WebSocket API data from historical archives and points to the applicable API Market Data Terms.

The exact BINER display-rights entitlement, written exchange permissions, freshness/stale thresholds, reconnect behaviour and provider fallback remain unverified. Market Reference remains visual-only and must not feed outcome, payout or Koin calculations.

## Run 474 — current official provider terms, symbol evidence and freshness

Official Twelve Data documentation was rechecked on 2026-12-24:

- The official crypto exchange page identifies BTC/USD as its trial symbol and exposes a daily-updated `/cryptocurrencies` reference-data endpoint plus `/symbol_search`. This does not prove exact `BTC/USDT` or `ETH/USDT` availability for the existing account: https://twelvedata.com/exchanges/digital_currency
- The official commodity exchange page identifies `XAU/USD` as a trial symbol and shows intraday data from 1 minute to 8 hours: https://twelvedata.com/exchanges/commodity?group=reference
- The official forex exchange page identifies `EUR/USD` as a trial symbol: https://twelvedata.com/exchanges/physical_currency?group=reference
- Twelve Data's historical-price support page lists `1min`, `5min`, `15min`, `30min`, and `1h`: https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices
- Twelve Data's current use guide says charts shown to people outside the company require Venture or Enterprise; data export or even one price delivered to another company's system requires Enterprise+ or a separate agreement. Attribution is required for external display: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data and https://support.twelvedata.com/en/articles/12647398-attribution-rules
- Current Terms of Use grant internal use by default and permit external display/redistribution only when expressly authorized by subscription tier, add-on or separate written agreement: https://twelvedata.com/terms
- Provider timing guidance states REST candle data typically arrives 0.3–2 minutes after candle close; WebSocket averages about 170 ms but can vary up to 2 minutes. This is provider timing guidance, not a BINER-approved stale threshold: https://support.twelvedata.com/en/articles/5203307-data-delays

Assessment:
- Candidate coverage is documented for XAU/USD and EUR/USD, but only as trial-symbol/catalog evidence; production entitlement and live response remain BELUM DIKETAHUI.
- BTC/USD is the documented crypto trial symbol. Exact BTC/USDT and ETH/USDT responses remain BELUM DIKETAHUI.
- The five required timeframe representations are documented by the provider, but account entitlement and live response for every required symbol/interval remain BELUM DIKETAHUI.
- BINER's own freshness threshold, server/provider timestamp semantics, stale transition, refresh cadence, disconnect/rate-limit behavior and fallback policy remain BELUM DIKETAHUI.
- The current repository still uses Kraken/Binance/CoinGecko legacy mappings and the authenticated Koin UI does not consume that feed. No provider, API key, source, Worker, secret or production configuration was changed.

**Decision:** Market Reference remains NO-GO. The feed is visual-only and must not influence outcome, payout or Koin value. Exact symbol entitlement, external-display license, timestamp/freshness policy and Member UI error states remain open.


## Run 478 — live market API and approved-symbol mismatch — 2026-12-24T11:37:44.481Z (2026-12-24T18:37:44.481+07:00)

Live GET /api/market returned HTTP 200, source Kraken, isLive=true, stale=false, updatedAt=2026-12-24T11:31:47.639Z. Response preview includes PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT and XRPUSDT; full symbol list not captured.

This is a legacy market feed, not the approved four-reference contract BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. Current market-data.js uses Kraken/Binance/CoinGecko and PAXG/GOLD/crypto legacy mappings; XAU/USD and EUR/USD mapping is not implemented in this feed. Koin outcome engine does not import this module; Market Reference is not an outcome input.

Exchange entitlement, external display/redistribution license, exact symbol equivalence and approved freshness policy remain BELUM DIKETAHUI. No provider or secret changed.

Full evidence: [Run 478](evidence/run478-production-api-d1-public-http-20261224.md).


## Run 480 — current official source and licensing recheck — 2026-12-24T20:22:08+07:00

- Twelve Data's official Forex API v2 documentation lists EUR/USD and precious-metal coverage including XAU, with intraday candle intervals from 1 minute to 1 month. The official exchange reference pages identify XAU/USD and EUR/USD as trial symbols.
- Exact BTC/USDT and ETH/USDT access for the existing account is not proven by public catalog pages; provider documentation explicitly distinguishes public symbol catalogs from plan entitlement.
- Current Terms and Pricing require external display to be covered by an eligible business tier, redistribution add-on or separate written agreement. A commodity marketing page says no additional license is needed for commodity data, so the public documentation has a scope conflict. No account-specific entitlement or written clarification is available.
- BINER's own freshness/stale thresholds, timestamps, refresh cadence, reconnect and fallback remain BELUM DIKETAHUI.
- Market Reference remains visual-only and NO-GO; it must not influence outcome, payout or Koin value.
- Sources: https://support.twelvedata.com/en/articles/12520817-forex-api-v2 ; https://support.twelvedata.com/en/articles/5620513-how-to-find-all-available-symbols-at-twelve-data ; https://twelvedata.com/terms ; https://twelvedata.com/pricing ; https://twelvedata.com/exchanges/commodity?group=reference ; https://twelvedata.com/exchanges/physical_currency?group=reference .


## Run 481 — official Twelve Data use-rights recheck — 2026-12-24

Current official provider documentation was rechecked:

- [Terms of Use](https://twelvedata.com/terms): external display/redistribution must be expressly authorized by the subscription tier, data add-on or separate written agreement.
- [How you can use the data](https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data): Venture/Enterprise are the tiers for external display; Enterprise+ is required when data is passed into another party's system.
- [Individual pricing](https://twelvedata.com/pricing): individual plans are for personal/internal use; showing data to app users or the public requires a business plan.
- [Business pricing](https://twelvedata.com/pricing-business): external display remains subject to exchange licensing.
- [Forex API v2](https://support.twelvedata.com/en/articles/12520817-forex-api-v2): coverage includes EUR/USD and precious metals such as XAU, with intraday intervals from 1 minute to 1 month.

This confirms a possible catalogue/plan path, not BINER's actual account entitlement. Exact BTC/USDT and ETH/USDT account access, exchange-specific permission, applicable external-display rights, provider timestamps, freshness/stale threshold, refresh cadence, disconnect/rate-limit handling and fallback remain **BELUM DIKETAHUI**. No account credentials or API keys were inspected. No market provider, source, secret or production setting was changed.

**Decision remains NO-GO.** Market Reference stays visual-only and must not determine round outcome, payout or Koin value. Full evidence: [Run 481](evidence/run481-current-recheck-20261224.md).


### Run 481 — current-main and deployed v89 market source comparison

- Current main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9` displays the required four Member symbols (BTC/USDT, ETH/USDT, XAU/USD, EUR/USD), but its Member chart states that the visual feed is not connected and prices do not determine outcomes.
- Current main `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` is the legacy trade feed: Binance/Kraken, required bases PAXG/BTC/ETH/BNB/SOL/XRP, intervals 1m/5m/15m/1h/4h/1d/1w/1M. It maps GOLD to PAXG proxy and does not provide the exact XAU/USD + EUR/USD Member contract or 30m timeframe.
- Direct deployed v89 source inspection shows Member Arena symbols XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc and XAGUSD.vxc. It is not the current-main four-symbol Member UI.
- The legacy market provider data path and current Member visual placeholder are not a validated provider integration. Provider account entitlement and external-display rights remain BELUM DIKETAHUI; freshness/stale/disconnect/rate-limit handling for the four required Member symbols is not implemented/proven.

Market Reference remains a separate visual-only stream. No market price may determine outcome, payout or Koin value. No provider secret or production code was changed.

## Run 482 — current provider capability and use-rights recheck — 2026-12-24T22:26:49+07:00

Official Twelve Data documentation was rechecked:
- Forex API v2 states coverage includes EUR/USD and precious metals including XAU; its intraday candle range starts at one minute and extends to one month.
- Historical-data documentation explicitly lists 30-minute intervals.
- Individual Basic/Grow/Pro/Ultra plans are for personal/internal use; displaying data to app users or the public requires a business plan.
- Twelve Data support identifies Venture/Enterprise for external display and Enterprise+ for redistribution.

These pages establish a possible provider capability and the licensing distinction, not BINER's account entitlement. Exact live responses for BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, exchange permissions, attribution, freshness/stale policy, disconnect/rate-limit handling and fallback remain BELUM DIKETAHUI. No provider, API key, secret or market source was changed. Market Reference remains visual-only and NO-GO.

Sources:
- https://support.twelvedata.com/en/articles/12520817-forex-api-v2
- https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices
- https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- https://twelvedata.com/pricing
- https://twelvedata.com/terms

Full evidence: [Run 482](evidence/run482-live-readonly-20261224.md).


## Run 483 — current-main and deployed-v89 market feed source audit — 2026-12-24T23:29:40+07:00

Source recheck:

- Current main `src/market-data.js` blob: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- Deployed Worker v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` has the same `src/market-data.js` blob SHA. This establishes source parity for the market module, not Koin Member UI integration.
- `src/index.js` imports `getLiveMarketSnapshot()`; public `GET /api/market` returns that general market snapshot. The Member Koin Arena has no request to this endpoint and still shows “Market Reference belum tersedia”.

Existing market module behavior:

- Snapshot provider order: Kraken → Binance → CoinGecko.
- Snapshot base list: PAXG, BTC, ETH, BNB, SOL, XRP; mapped output symbols are base + USDT, plus USDT/USD.
- Gold is represented as PAXG proxy in the existing module, not exact XAU/USD. EUR/USD is not in the snapshot base list.
- Chart feed supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; GOLD maps to PAXG proxy. EUR/USD is unsupported.
- Chart intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. Required 30m is absent.
- Snapshot cache TTL is 5 seconds; stale cached fallback is allowed up to 60 seconds, after which the API returns unavailable. Chart cache also uses a 5-second fresh window and up to 60 seconds stale fallback.
- These existing routes are legacy/general market data, not the required Koin Member visual reference. No outcome/payout/Koin code reads this market feed.

Exact required Koin symbols are BTC/USDT, ETH/USDT, XAU/USD, EUR/USD. Current feed can provide BTC/USDT and ETH/USDT in concatenated Binance-style output, but no exact XAU/USD or EUR/USD feed. PAXG proxy is not an acceptable substitute for XAU/USD. The 30m timeframe is also absent. The Koin Member UI is not connected to the general `/api/market` response.

Twelve Data is not the current BINER integration. Its current public documentation is recorded only as provider research:
- Individual Basic/Grow/Pro/Ultra plans are personal/internal-use; external display to app users requires a business plan.
- Business Venture/Enterprise permit external display subject to exchange licensing; redistribution requires Enterprise+ / separate rights.
- Official time-series documentation supports 1min, 5min, 15min, 30min and 1h intervals.
- Public symbol search results show BTC/USD, ETH/USD, XAU/USD and EUR/USD; exact BTC/USDT and ETH/USDT coverage remains unconfirmed from the retrieved catalog results. The official `/cryptocurrencies` reference endpoint is the authoritative pair-list lookup.
- BINER account entitlement and any separate exchange licensing remain BELUM DIKETAHUI.

Official public sources checked 2026-12-24:
- [Twelve Data Terms of Use](https://twelvedata.com/terms)
- [Twelve Data business pricing](https://twelvedata.com/pricing-business)
- [Twelve Data symbol catalog guidance](https://support.twelvedata.com/en/articles/5620513-how-to-find-all-available-symbols-at-twelve-data)
- [Twelve Data intraday intervals](https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices)

**Decision:** Market Reference remains NO-GO. Required exact symbols, 30m interval, Koin Member integration, source entitlement, timestamp/freshness contract and stale/error/disconnect UI acceptance are incomplete. Full evidence: [Run 483](evidence/run483-library-live-d1-pr-recheck-20261224.md).


## Run 483 supplement — provider terms and source entitlement review

The source module's provider chain is Kraken → Binance → CoinGecko. Public provider documentation was checked on 2026-12-24:

- Kraken confirms its public REST market-data endpoints are unauthenticated and rate-limited by IP/pair for OHLC/trades; this establishes access mechanics, not a complete external-display license conclusion. Sources: [Kraken public endpoints](https://support.kraken.com/articles/360000919986-public-endpoint-examples-you-can-try-them-directly-in-a-web-browser-), [Kraken API rate limits](https://support.kraken.com/gb/articles/206548367-what-are-the-api-rate-limits-).
- Binance's current API Market Data Terms state commercial dataset use requires a commercial licence discussion and restrict commercial exploitation/redistribution of datasets and derivative feeds. Source: [Binance API Market Data Terms](https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf).
- CoinGecko's current licensing guidance permits public display under paid commercial plans with prominent attribution; redistribution, resale and white-label use require separately agreed custom rights. Source: [CoinGecko licensing guidance](https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses).

BINER's provider-account entitlements, any Binance commercial licence, and any CoinGecko paid-plan/attribution rights remain BELUM DIKETAHUI. No evidence of an attribution element for the Koin Member Market Reference exists because the Koin Arena is not connected to the general market endpoint.

The current code's 5-second cache and 60-second stale fallback are source facts for the general market module only. They do not establish a Koin Member freshness SLA or user-facing stale/error/disconnect behavior.


## Run 484 — Live source, Worker, D1, and Arena regression recheck (2026-12-25)

Current Member source `src/ui.js` renders BTC/USDT, ETH/USDT, XAU/USD, and EUR/USD as visual-only placeholders with quote value `—` and text `Feed visual belum tersedia`. Arena and All Symbols state explicitly that the chart is not an outcome source. A verified live Member feed, per-symbol provider mapping, 1m/5m/15m/30m/1H coverage, stale threshold, external-display entitlement, and error/fallback behavior remain BELUM DIKETAHUI. General trading market data is not evidence of a compliant Member Market Reference feed.


## Run 486 — current-main market provider versus Koin Market Reference

Current-main src/ui.js renders the four approved symbols as placeholders at lines 5068 and 5079–5094; no Koin-specific market-data request was found in the Member Arena. The general src/market-data.js module (blob d6913319fcdf4268022f8ef6cee02b157f24fc43) uses Kraken → Binance → CoinGecko for its legacy ticker snapshot and Binance → Kraken for chart candles. It is not the Koin Market Reference service.

The chart module accepts PAXG, BTC, ETH, BNB, SOL, XRP and GOLD. GOLD is a PAXG proxy; it is not XAU/USD. EUR/USD is unsupported. Timeframes are 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; required 30m is absent. General ticker cache is 5 seconds with stale fallback up to 60 seconds; chart cache is 5 seconds with stale fallback up to 60 seconds. These timings do not establish a Member-facing stale threshold or error/disconnect state.

The four canonical symbols and five required timeframes are therefore not implemented as a verified Koin feed. Provider account entitlements, attribution and external-display rights remain BELUM DIKETAHUI. Market Reference remains visual-only by product authority and is not an outcome or Koin-value source.

Full source evidence: evidence/run486-api-external-consumers-live-d1-20261225.md.


## Run 489 — 25 December 2026

- Current main source audit confirms the legacy market module does not meet the canonical Member contract: no 30m interval, GOLD maps to PAXG, and the trade-market allowlist does not provide direct XAU/USD or EUR/USD.
- Member Koin UI remains placeholder and does not consume the generic public `GET /api/market` route. The server-side Koin outcome engine has no market-data dependency.
- Provider review: Twelve Data external display requires a Business tier (Venture/Enterprise), exchange licensing and additional approval for non-US price data; redistribution requires separate agreement. Binance API Market Data Terms (last updated 4 December 2026) exclude commercial use without a separate written enterprise data licence. CoinGecko paid commercial display requires attribution; redistribution needs custom rights. BINER account entitlements and executed agreements remain BELUM DIKETAHUI.
- Exact BTC/USDT and ETH/USDT catalog membership remains BELUM DIKETAHUI; direct Twelve Data catalog and Binance exchangeInfo probes were not accessible in this run.
- Added `tests/gate0-market-reference-isolation.test.mjs` at commit `77b2e53ead2ce2e5f4534b3d262be6eca0bec26c`. CI #3072 / run `51679321526` PASS: `npm run check && npm test`, 426/426 tests; local D1 migration validation PASS; production deploy SKIPPED.
- Overall decision remains NO-GO because provider entitlement, exact pair proof, live Member feed, 30m mapping and upstream timestamp/freshness behavior are not evidenced.
- Detailed evidence: `docs/gate0/evidence/run489-market-reference-provider-entitlement-20261225.md`.


## Run 492 — current-main provider, symbols, freshness and licence recheck

Current-main `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` uses Kraken → Binance → CoinGecko fallback, a 5-second ticker cache and 60-second maximum stale fallback. `updatedAt` is generated from local fetch time, not an upstream event timestamp. Its base set is PAXG, BTC, ETH, BNB, SOL and XRP plus USDT/USD; XAU/GOLD maps to a PAXG proxy; EUR/USD is absent. Chart intervals include 1m/5m/15m/1h/4h/1d/1w/1M; 30m is absent. This does not satisfy the approved four-symbol/five-timeframe Market Reference contract.

Official licensing pages checked 2026-12-25: Twelve Data individual plans are internal-use only; customer-facing display requires Venture/Enterprise business licensing and exchange approvals, with redistribution separately licensed. Binance API Market Data Terms v1.0 (updated 2026-12-04) require a separate written enterprise licence for commercial use. CoinGecko paid plans allow public display with attribution; redistribution/resale requires a separately scoped custom licence. BINER's actual provider tier, exchange permission and executed licence remain BELUM DIKETAHUI.

Market Reference remains visual-only and is not used by the current-main Koin outcome engine. Full evidence and official source links: [Run 492](evidence/run492-production-d1-market-public-20261225.md).


## Run 495 provider licensing recheck — 2026-12-25 11:39 WIB (Asia/Jakarta)

Current official provider terms were re-opened:

- **Binance API Market Data Terms v1.0, last updated 4 December 2026:** the datasets are under CC BY-NC-SA 4.0 for non-commercial use; commercial utilization requires a separate written enterprise data licence. The terms also prohibit commercial exploitation of derivative real-time or historical feeds and impose source-specific limits. A public endpoint being technically accessible does not establish commercial display rights. Source: [Binance API Market Data Terms](https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf).
- **Twelve Data individual plans:** Basic/Grow/Pro/Ultra are personal or internal-use plans; customer-facing display requires a business plan. Source: [Twelve Data individual pricing](https://twelvedata.com/pricing).
- **Twelve Data business plans:** Venture/Enterprise/Enterprise+ cover commercial customer-facing display, subject to exchange licensing; price data for regions outside the US needs additional approval, and redistribution needs a separate agreement. Source: [Twelve Data business pricing](https://twelvedata.com/pricing-business).
- **CoinGecko:** paid standard commercial plans permit customer-facing display with attribution; redistribution, resale and white-label display require separate custom rights. Source: [CoinGecko data licensing](https://www.coingecko.com/en/api/enterprise/data-license).

BINER's exact provider account, subscription tier, exchange add-ons, commercial classification, attribution configuration and contractual rights remain **belum diketahui**. Closed-loop non-cash product status alone does not prove that a provider's non-commercial license applies. No provider is selected or enabled by this audit. Exact mappings for BTC/USDT, ETH/USDT, XAU/USD, EUR/USD; timeframes 1m/5m/15m/30m/1H; timestamps, stale threshold, refresh, rate limits and fallback remain unverified. Market Reference remains visual-only and is not an outcome source.

## Run 498 — official market-data licensing recheck (2026-12-25T13:25:05+07:00 (Asia/Jakarta))

- Twelve Data's current business pricing page states that Venture, Enterprise and Enterprise+ are licensed for commercial customer-facing display, subject to exchange licensing; price data for regions outside the United States needs additional approval, and redistribution requires a separate agreement. Source: https://twelvedata.com/pricing-business
- Twelve Data's individual pricing page limits Basic/Grow/Pro/Ultra to personal or internal use and directs customer-facing display to a business plan. Source: https://twelvedata.com/pricing
- Binance API Market Data Terms v1.0, last updated 4 December 2026, grants a CC BY-NC-SA 4.0 non-commercial licence and states commercial utilization requires a separate written enterprise data licence. Source: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- BINER's actual provider, account tier, exchange add-ons, contractual permissions, attribution settings and commercial classification remain BELUM DIKETAHUI. No provider is selected or enabled by this audit.
- Exact four-symbol/five-timeframe mapping, upstream timestamps, stale threshold, refresh, error/fallback behavior and licensing acceptance remain NO-GO. Market Reference remains visual-only and is not an outcome source.


## Run 499 — Koin Market Reference is not connected

- Candidate Arena lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD.
- UI quote rows/chart explicitly say Market Reference/feed is not available or not connected.
- No Koin-specific `/api/koin/market` route was found in candidate `src/index.js`; Koin engine accepts symbol/direction/duration/stake but does not fetch market prices.
- No 1m/5m/15m/30m/1H timeframe control exists in the Member Arena.
- Provider, mapping, timestamps, freshness/stale threshold, refresh, disconnect/rate-limit/error/fallback remain BELUM DIKETAHUI. Existing legacy ticker tests do not prove Koin Market Reference integration.


## Run 500 — current official provider terms recheck (2026-12-25)

Provider entitlement remains **BELUM DIKETAHUI** because the project has not selected a provider or supplied an executed plan/contract. Current official public terms establish these constraints:

- **Binance API Market Data Terms v1.0, last updated 4 December 2026:** dataset access is under CC BY-NC-SA 4.0 non-commercial terms; any commercial utilization requires a separate written enterprise data licence. The public market-data-only endpoint is technically accessible without API authentication, but technical access is not a commercial display licence. Sources: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf and https://developers.binance.me/en/docs/products/spot/faqs/market_data_only
- **Twelve Data:** individual Basic/Grow/Pro/Ultra plans are internal-use only. Customer-facing or public display requires a business plan; the current support guide lists Venture/Enterprise for external display and Enterprise+ for redistribution. Sources: https://twelvedata.com/pricing and https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- **CoinGecko:** paid self-serve plans include commercial public display with prominent attribution; Demo/free access does not include commercial rights. Current pricing lists freshness from 60 seconds on Demo, from 10 seconds on Basic, and real-time on higher paid tiers. Sources: https://www.coingecko.com/en/api/pricing and https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses

Candidate UI still renders placeholders for all four symbols and has no Koin Market Reference provider/API, timeframe selector, timestamp/freshness metadata, stale threshold, refresh/error/disconnect handling, or fallback feed. Required symbols remain BTC/USDT, ETH/USDT, XAU/USD, EUR/USD; required timeframes remain 1m, 5m, 15m, 30m, 1H. Market Reference remains visual-only and must not influence outcome, payout or Koin value.

**Decision:** NO-GO for Market Reference activation until provider, plan/licence, external-display rights, attribution, freshness and failure-state acceptance are documented.

## Run 503 — deployed v89 Market Reference source audit

Active Worker v89 content response SHA-256: 4450c74f7112e71e289c63c3041d3002e6d5e272dda9edc8073f5a1ec1107328.

- Authenticated Member Home and Arena render quote placeholders and "Harga belum tersedia"; no Koin Market Reference API call was found in memberKoinHomeView/memberKoinArenaView.
- Deployed Arena symbol list is XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc and XAGUSD.vxc. Home quote list is XAUUSD.vxc, BTCUSD.vxc, EURUSD.vxc, XAGUSD.vxc and ETHUSD.vxc. This does not match the locked four-symbol Market Reference contract BTC/USDT, ETH/USDT, XAU/USD and EUR/USD.
- No Koin Market Reference endpoint, provider, symbol mapping, quote timestamp, freshness/stale threshold, refresh cadence or Koin-specific loading/error/disconnect fallback was found. These are BELUM DIKETAHUI / not implemented in the deployed Member surface.
- The only symbol-query market call found is in legacy trade code: GET /api/market?symbol=...&interval=... . The central legacy financial route guard returns HTTP 410 LEGACY_FEATURE_DISABLED for /api/market requests containing symbol or rates query parameters. The authenticated Member route map excludes trade/legacy-trade and does not use this call.
- Koin Arena round-duration choices (15s, 30s, 45s, 60s, 5m) are not Market Reference chart timeframes. The required 1m, 5m, 15m, 30m and 1H reference timeframes are not exposed in the deployed Koin Arena UI.
- Market Reference remains visual-only by product contract; no evidence was found that Koin outcome uses market data. Live Market Reference acceptance is NO-GO.

## Run 503 — legacy market provider capability versus Koin contract

Current-main src/market-data.js blob d6913319fcdf4268022f8ef6cee02b157f24fc43:
- Legacy providers: Binance Spot, Kraken public market API, and CoinGecko ticker fallback.
- Required market bases in this module: PAXG, BTC, ETH, BNB, SOL, XRP. GOLD is mapped to a PAXG proxy, not direct XAU/USD.
- No EUR/USD feed is implemented. Binance/Kraken pairs are PAXG/BTC/ETH/BNB/SOL/XRP against USDT/USD.
- Legacy intervals: 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M; required 30m is missing and extras are present.
- Legacy ticker cache TTL is 5 seconds; max stale age is 60 seconds; request timeouts are 5–7 seconds. This does not prove Koin Market Reference freshness because Koin Home/Arena do not call this module.
- Current-main /api/market without query returns the legacy snapshot. The legacy guard blocks symbol/rates query variants with 410. Koin Member UI remains placeholder/unwired.
- No BINER account entitlement, exchange display right, redistribution right or provider contract evidence was found in this source audit. Market Reference readiness remains NO-GO.


## Run 512 — live source and licensing recheck (2026-12-26T02:26:55+07:00 Asia/Jakarta)

- Current-main `src/market-data.js` blob: `d6913319fcdf4268022f8ef6cee02b157f24fc43`. The same blob is present at the verified v89 deployment source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; the legacy market module itself is unchanged between those source snapshots.
- Current-main `src/ui.js` blob: `bb73f7d4692acde9a56854ede8ba950310c8e3b9`. Its Member Home and Arena render placeholders for BTC/USDT, ETH/USDT, XAU/USD and EUR/USD and explicitly state that the visual feed is unavailable. Those Koin views do not call `/api/market`. The generic public `GET /api/market` handler calls `getLiveMarketSnapshot()`, but that legacy response is not wired into the Member Koin UI.
- Verified v89 source commit UI blob: `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65`. The deployed v89 Member UI uses legacy `.vxc` symbols (XAUUSD, BTCUSD, CADJPY, EURUSD, EURCAD, XAGUSD) and still includes the legacy Top Up detail route. It does not implement the locked four-symbol/five-timeframe Market Reference contract.
- Legacy module provider order is Kraken → Binance → CoinGecko; ticker cache TTL is 5 seconds and maximum stale fallback is 60 seconds; HTTP timeouts are 5–7 seconds. It maps GOLD/PAXG to PAXGUSDT/PAXGUSD, uses PAXG/BTC/ETH/BNB/SOL/XRP plus USDT, has no EUR/USD mapping, and lacks 30m. Its `updatedAt` is generated from local fetch time, not the provider's upstream event timestamp. These behaviors are not an acceptable Koin Market Reference implementation.
- Current public provider terms rechecked on 2026-12-26:
  - Binance API Market Data Terms v1.0, last updated 4 December 2026: non-commercial CC BY-NC-SA 4.0; commercial utilization requires a separate written enterprise data licence. Public endpoint access does not establish commercial display rights: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
  - Twelve Data customer-facing display requires a Business plan (Venture/Enterprise/Enterprise+) and applicable exchange licensing; price data outside the US requires additional approval; redistribution requires a separate agreement. Individual plans are personal/internal use: https://twelvedata.com/pricing-business and https://twelvedata.com/pricing
  - CoinGecko paid self-serve plans include customer-facing commercial display with attribution; the free Demo plan does not include commercial rights; redistribution/resale requires custom rights: https://www.coingecko.com/en/api/pricing and https://www.coingecko.com/en/api/enterprise/data-license
- BINER's selected provider, account tier, exchange add-ons, executed licence, attribution configuration, exact pair entitlements and freshness SLA remain **BELUM DIKETAHUI**. No feed was enabled or source changed. Market Reference remains visual-only and is not used by the Koin outcome engine.
- Decision: **NO-GO** for Market Reference activation until the exact four symbols, five timeframes, upstream timestamps, freshness/stale threshold, refresh/error/fallback behavior and licence entitlement are evidenced.


## Run 521 — official Twelve Data license-scope recheck (2026-12-26)

Current official Twelve Data pages were rechecked:
- Individual Basic/Grow/Pro/Ultra plans are for personal/internal use; data is not to be shown outside the customer's own company/system. The pricing FAQ explicitly says apps displaying data to customers, clients, app users or the public require a business plan.
- Business Venture/Enterprise plans permit external display, subject to exchange licensing. The official business pricing page states non-US market data requires additional approval for commercial use.
- Enterprise+ is the tier listed for redistribution; the Terms of Use also require a Redistribution Rights Add-On or separate written agreement for redistribution/external display as applicable.

Sources:
- https://twelvedata.com/pricing
- https://twelvedata.com/pricing-business
- https://twelvedata.com/terms
- https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data

This strengthens the licensing boundary but does not establish BINER's actual account plan, exchange approvals for the required XAU/USD and EUR/USD data, or a written right to expose the feed to Member users. Those account-specific entitlements remain **BELUM DIKETAHUI**. No provider credentials, secrets, market-data code or production resource was changed. Market Reference remains a Gate 0 NO-GO item.

## Run 522 — current-main Market Reference source verification (2026-12-26T12:28+07:00 Asia/Jakarta)

Source refs are from current main `242fe22363af465aa926dbb27acfd1e89f68d711`; they are not proof that deployed Worker v89 contains the same bundle.

- `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`, lines 5068–5074: Member Home renders BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as rows with em-dash values and “Feed visual belum tersedia”; the page explicitly says the feed is not connected.
- `src/ui.js`, lines 5085–5094: Arena symbol rows and chart render “Market Reference belum tersedia” / “Grafik referensi belum tersedia”. The required four symbols are present as UI labels only; no live quote binding is shown in these render functions.
- `src/ui.js`, lines 4004–4014: legacy trading workspace uses PAXG, BTC, ETH, BNB, SOL and XRP, with chart periods 1m, 5m, 15m, 1H, 4H and 1D. It does not implement the approved four-symbol/five-timeframe Koin reference contract.
- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`, lines 2–4 and 332–364: legacy chart provider maps PAXG/GOLD to PAXGUSDT/PAXGUSD proxy, supports BTC/ETH/BNB/SOL/XRP/PAXG/GOLD and intervals 1m/5m/15m/1H/4H/1D/1W/1M. EUR/USD is not supported; XAU/USD is represented only by a PAXG proxy, not a direct XAU/USD feed.
- `src/market-data.js`, lines 176–190 and 299–330: legacy ticker providers are Kraken, Binance and CoinGecko; required ticker bases are PAXG/BTC/ETH/BNB/SOL/XRP; cache TTL is 5 seconds and stale fallback ceiling is 60 seconds. Chart data uses Binance then Kraken, 5-second per-symbol/interval cache and 60-second stale fallback. Fetch timeouts are 5 seconds for ticker and 7 seconds for chart requests.
- `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`, lines 598 and 665: public `GET /api/market` returns the legacy live-market snapshot. It is not connected to the Member Koin placeholder rows above.

Verified gaps: approved BTC/USDT, ETH/USDT, XAU/USD and EUR/USD feed is not wired to Member Koin UI; required 30m timeframe is absent; XAU/USD is only proxied by PAXG in the legacy chart feed; EUR/USD is absent; provider/exchange display entitlement, exact freshness policy for the approved feed, rate-limit/backoff contract and deployed-v89 source parity remain BELUM DIKETAHUI. Existing Koin outcome code does not use market prices; Market Reference remains visual-only by contract.

No source, public page, Worker, D1, binding, secret, user, balance, ledger or round was changed. Gate 0 remains NO-GO.

## Run 525 — current-main Member Market Reference source recheck (2026-12-26T15:41:00+07:00)

Current-main source inspection (`242fe22363af465aa926dbb27acfd1e89f68d711`) confirms:
- `src/ui.js` Member Home renders the required four labels (BTC/USDT, ETH/USDT, XAU/USD, EUR/USD) with price `—` and text `Feed visual belum tersedia`.
- `src/member-market.js` is absent on current main (GitHub contents lookup returned 404).
- `src/market-data.js` remains the legacy market feed: PAXG, BTC, ETH, BNB, SOL, XRP; GOLD maps to PAXG proxy; intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M. Providers/fallback are Kraken → Binance → CoinGecko for tickers and Binance → Kraken for trade candles.
- The legacy `GET /api/market` route is separate from the Member Koin placeholders. It does not prove the approved four-symbol/five-timeframe Member contract.
- Freshness/cache evidence in the legacy feed (5-second ticker TTL and 60-second stale ceiling) does not establish a Member feed policy. Member loading/missing/stale/disconnect/rate-limit/error/fallback behavior remains BELUM DIKETAHUI.

**Market Reference status: NO-GO.** No market source or Member UI was changed.

### Run 525 source line references

- Member Home placeholder: `src/ui.js:5068`; symbol descriptions: `src/ui.js:5080`.
- Legacy provider intervals: `src/market-data.js:1-4`.
- Legacy GOLD/PAXG proxy: `src/market-data.js:56,78,135,168`.
- Legacy symbol set: `src/market-data.js:183`; provider symbol mappings: `src/market-data.js:219,249,281-284`; allowed trade symbols: `src/market-data.js:338`.
- Legacy public endpoint: `src/index.js:653-658`.
- Member UI uses the separate `memberKoinHomeView` at `src/ui.js:5060`; its active route mapping is applied by `render()` at `src/ui.js:5351`.

The four required Member symbols are present as labels only. The provider and timeframe implementation is not the approved Member contract.

## Run 527 — fresh Market Reference source audit (2026-12-26T16:51:07.945+07:00 Asia/Jakarta)

- src/market-data.js:180–188: legacy snapshot bases PAXG, BTC, ETH, BNB, SOL and XRP; no EUR. src/market-data.js:196–215 maps them to USDT pairs; PAXG represents PAX Gold, not XAU/USD.
- src/market-data.js:180–188,299–330: ticker TTL 5s, stale fallback ceiling 60s, provider timeout 5s, fallback Kraken → Binance → CoinGecko. Chart path uses Binance → Kraken, 7s timeout and 5s cache; supported intervals omit 30m.
- src/index.js:129,581–598,653–658: public GET /api/market returns the legacy snapshot; query variants with symbol or rates are retired. If all providers fail, the endpoint returns HTTP 200 with marketAvailable=false and no markets.
- Approved BTC/USDT, ETH/USDT, XAU/USD and EUR/USD labels are placeholders in Member UI, not connected to the legacy provider.
- Gate 0 Market Reference remains NO-GO. No source or production changes were made.


## Run 532 source and provider-entitlement recheck — 2026-12-26 20:31 WIB

- Current main `src/market-data.js:1-3` omits 30m. Lines 55-56 map GOLD/PAXG to Binance `PAXGUSDT`; lines 132-135 map GOLD/PAXG to Kraken `PAXGUSD`. Neither is a direct XAU/USD feed; EUR/USD is absent.
- Lines 175-183 retain PAXG/BTC/ETH/BNB/SOL/XRP as required bases, 5-second ticker TTL and 60-second stale ceiling. Lines 336-355 expose only the legacy asset mappings.
- Member `src/ui.js:4903-4926` does not fetch `/api/market`; lines 5080-5094 show approved symbols with unavailable placeholders.
- Binance official Spot REST supports 30m klines and public market-data endpoints, but only for Binance-listed spot symbols; it does not supply the required XAU/USD and EUR/USD contract mapping. See https://github.com/binance/binance-spot-api-docs/blob/master/rest-api.md and https://github.com/binance/binance-spot-api-docs/blob/master/faqs/market_data_only.md.
- Twelve Data official terms/support rechecked 2026-12-26: external display requires Venture or Enterprise; redistribution requires Enterprise+; attribution applies. No project evidence proves the required subscription tier, exchange entitlements or written permission. See https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data, https://support.twelvedata.com/en/articles/12647398-attribution-rules and https://twelvedata.com/terms.
- Outcome resolver remains separate from market data (`src/koin-engine.js:114-140`). Market Reference remains visual-only; four-symbol live-feed acceptance remains NO-GO.
- Evidence: `evidence/run532-independent-security-public-market-rollback-20261226.md`.


## Run 535 official provider licensing recheck — 2026-12-26T22:56:44+07:00 Asia/Jakarta

- Twelve Data individual plans are internal-use only; external display to app/website users requires a business plan. Venture/Enterprise provide external-display access subject to exchange licensing; non-US market data needs additional approval; redistribution requires a separate agreement. Terms of Use last updated 2026-11-28.
- Twelve Data Forex API v2 documents EUR/USD, XAU and intervals from 1m to 1mo, but technical coverage does not establish the BINER account's external-display entitlement.
- Binance Developer Docs (last modified 2026-12-25) document unauthenticated public Spot market-data endpoints on `data-api.binance.vision`, including klines, and public WebSocket market streams on `data-stream.binance.vision`. Exact project symbol/timeframe/freshness and display-rights acceptance remain BELUM DIKETAHUI.
- Current BINER Twelve Data plan, exchange approvals, add-ons and redistribution agreement remain BELUM DIKETAHUI. Market Reference stays NO-GO pending actual entitlement and feed acceptance.
- Evidence: [Run 535 provider licensing recheck](evidence/run535-market-data-licensing-recheck-20261226.md). Official sources: https://twelvedata.com/pricing, https://twelvedata.com/pricing-business, https://twelvedata.com/terms, https://support.twelvedata.com/en/articles/12520817-forex-api-v2, https://developers.binance.com/en/docs/products/spot/faqs/market_data_only.


## Run 536 — deployed symbol parity and feed gap

- Deployed Worker v89 Member Home/Arena source map still contains legacy symbols: Home `XAUUSD.vxc`, `BTCUSD.vxc`, `EURUSD.vxc`, `XAGUSD.vxc`, `ETHUSD.vxc`; Arena `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`.
- Current main Koin Arena uses the approved four canonical references (BTC/USDT, ETH/USDT, XAU/USD, EUR/USD) but still renders Market Reference as unavailable; no live Koin feed/freshness/error-state integration is proven.
- Current main legacy `src/market-data.js` supports PAXG as a GOLD proxy plus crypto bases PAXG/BTC/ETH/BNB/SOL/XRP; it does not provide the required direct XAU/USD and EUR/USD Koin references. This module is not evidence of an accepted Koin feed.
- Market Reference remains visual-only and NO-GO until all four canonical symbols, five timeframes, freshness/stale/disconnect/error behavior, and provider display rights are verified.
- Evidence: [Run 536](evidence/run536-deployed-v89-source-d1-auth-default-market-20261226.md); current main `src/ui.js:5079`, `src/market-data.js:56-78,183-196`.

## Run 538 provider and Member integration check

- Main \`src/market-data.js\` currently maps PAXG/BTC/ETH/BNB/SOL/XRP and uses Kraken, Binance and CoinGecko; cache TTL is 5 seconds and the stale threshold is 60 seconds.
- No XAU/USD or EUR/USD mapping was found in that adapter. PAXG is not equivalent to the required XAU/USD reference.
- Member Koin Home displays BTC/USDT, ETH/USDT, XAU/USD and EUR/USD labels but currently reports “Feed visual belum tersedia”; no active Koin timeframe selector for 1m/5m/15m/30m/1H was found.
- Koin outcome code does not import/use this market adapter. This supports the visual-only outcome boundary, but the required reference feed, symbol mapping and freshness/error states are not implemented in the active Member view.


## Run 540 — current provider coverage and external-display licensing recheck (2026-12-27)

### Twelve Data

- Official Forex API v2 documentation confirms 1,300+ fiat pairs including EUR/USD, precious metals including XAU, and aggregated candlestick intervals from 1 minute upward. The approved BINER timeframe set (1m, 5m, 15m, 30m, 1H) is technically within the documented interval family.
- The provider states that individual plans are for personal/internal use. Display to customers, clients, app/site users or the public requires a business plan. Venture/Enterprise external display is still subject to exchange licensing; non-US market data requires additional approval; redistribution requires a separate agreement.
- Forex API v2 licensing is subscription-dependent and redistribution through an API or similar mechanism requires a separate licensing agreement. Current BINER account plan, exchange add-ons, non-US approval and redistribution rights remain **BELUM DIKETAHUI**.
- Therefore Twelve Data is a technically plausible source for EUR/USD and XAU references, but its use in the public/member-facing BINER UI is not approved until the actual account entitlement and applicable exchange licenses are verified.

### Binance

- Official Binance developer documentation describes public Spot market-data endpoints on `data-api.binance.vision`, including `klines`, `ticker/price`, `ticker/bookTicker` and `time`. This is technically relevant to BTC/USDT and ETH/USDT.
- The documentation establishes endpoint availability and rate-limit behavior, not BINER's right to display or redistribute that data to its Members. External-display/redistribution entitlement remains **BELUM DIKETAHUI**; do not infer it from the public endpoint.
- Binance Spot does not close the required direct XAU/USD and EUR/USD coverage gap in the current audited adapter.

### Current implementation status

- Current main `src/market-data.js` still uses the existing Kraken/Binance/CoinGecko adapter and PAXG gold proxy; it does not supply direct XAU/USD and EUR/USD for the Member Koin reference.
- The active Member Koin view still lacks the accepted live feed/timeframe/freshness/error-state integration. Market Reference remains visual-only and is not used for round outcomes.
- No provider plan, add-on, credential, endpoint, source mapping or runtime configuration was changed during this audit.

Official references checked 2026-12-27:
- Twelve Data Individual Pricing: https://twelvedata.com/pricing
- Twelve Data Business Pricing: https://twelvedata.com/pricing-business
- Twelve Data Terms of Use: https://twelvedata.com/terms
- Twelve Data Forex API v2: https://support.twelvedata.com/en/articles/12520817-forex-api-v2
- Twelve Data supported intervals: https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices
- Binance public market-data endpoints: https://developers.binance.com/en/docs/products/derivatives-trading-portfolio-margin-pro/general-info


## Run 541 Member Market Reference UI check (2026-12-27T04:36:24+07:00)

The Member Home/Arena views list the four approved symbols, but all quote/chart values remain placeholders and no 1m/5m/15m/30m/1H Market Reference timeframe control was found in the inspected Arena renderer. The legacy `GET /api/market` path is separate from the Koin UI. Provider, exact symbol mapping, freshness/error handling and external-display entitlement remain BELUM DIKETAHUI; Market Reference acceptance is NO-GO.


## Run 541 exact source/provider audit (2026-12-27T04:36:24+07:00)

Current main's legacy adapter `src/market-data.js` uses Kraken, Binance and CoinGecko, with fallback in that order. It is used by the legacy `GET /api/market` path, not by the new Member Koin Arena. The Koin Home/Arena views still display placeholders.

- Ticker bases are PAXG, BTC, ETH, BNB, SOL and XRP plus USDT; no EUR/USD. Gold uses PAXG proxy, not XAU/USD.
- Supported legacy intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; required 30m is absent.
- Cache TTL 5s; stale fallback maximum 60s; ticker timeout 5s; candle/orderbook timeout 7s. `updatedAt` is fetch time, not a verified provider timestamp. HTTP failures fall through providers; no explicit 429-specific retry policy is present.
- Member Koin UI has no market feed/timeframe control and no accepted stale/disconnect/error states. This is a critical acceptance gap.
- CoinGecko's current paid plans include commercial public display only with prominent attribution; free Demo/keyless access is not commercial, and redistribution requires custom rights. Kraken's API docs require prior permission for certain non-personal commercial use of public market-data endpoints. Binance project-specific public-display rights remain unverified. No provider entitlement is evidenced in project configuration.
- The legacy adapter is not an approved Koin reference source; provider licensing and canonical XAU/USD/EUR/USD coverage remain BELUM DIKETAHUI.

Official references: https://www.coingecko.com/en/api/pricing ; https://www.coingecko.com/en/api_terms ; https://docs-legacy.kraken.com/api/docs/guides/global-intro/ ; https://support.kraken.com/gb/articles/206548367-what-are-the-api-rate-limits/ ; https://www.binance.com/en/academy/articles/how-to-use-binance-spot-rest-api.


**Source reconciliation:** Run 541 searched the full current `src/market-data.js` and found zero Twelve Data references. This current-source finding supersedes earlier Twelve Data assumptions in historical audit notes. Current code is Kraken/Binance/CoinGecko for the legacy market endpoint only; Koin Member does not consume it. The Member UI contains 1m/5m/15m/1H text in legacy contexts but no 30m option (0 occurrences of `30m` in current `src/ui.js`).


## Run 545 — live public market response and Member reference source parity

## Run 545 — live public market response and Member reference source parity (2026-12-27T08:46:52+07:00 Asia/Jakarta)

### Current production HTTP evidence

- `GET /api/market`: HTTP 200. Runtime JSON fields: `source=Kraken`, `isLive=true`, `stale=false`, `marketAvailable=true`, `tradingMode=SANDBOX`, `updatedAt=2026-12-27T01:46:52.083Z`.
- Runtime symbols: `PAXGUSDT`, `BTCUSDT`, `ETHUSDT`, `BNBUSDT`, `SOLUSDT`, `XRPUSDT`, `USDT`. This is the legacy public market snapshot, not the approved Member Market Reference feed.
- The current public `/api/config` response is separately recorded in PUBLIC_BASELINE: KOIN_PREVIEW, max 100,000.00 Koin, Global not configured and rounds disabled.

### Current main and exact QA candidate source

- Current main `src/ui.js:5060-5114` renders the approved Member symbols BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, but every quote remains an em-dash placeholder. The chart text explicitly says the reference is unavailable and price does not determine the round result.
- `src/ui.js:5351` maps Member role routes to `memberKoinHomeView`, `memberKoinArenaView`, `memberKoinStatsView` and `memberKoinBagView`. Legacy simulator functions containing `DATA CONTOH`/Rp remain in the shared file but are overridden for the active Member role; this is source mapping evidence, not a full browser route test.
- No 1m/5m/15m/30m/1H Market Reference timeframe selector or live feed hook is present in the active Member Arena renderer. Round durations (15s/30s/45s/60s/5m) are separate controls and do not satisfy the market timeframe requirement.
- Current main `src/market-data.js:175-183,219-330` is a legacy adapter: provider order Kraken → Binance → CoinGecko; ticker TTL 5s; max stale cache 60s; per-provider request timeout 5s; required bases PAXG/BTC/ETH/BNB/SOL/XRP plus USDT. It has no direct XAU/USD or EUR/USD mapping; PAXG is not an XAU/USD substitute.
- `src/index.js:420-437,485-490` serves the legacy base `GET /api/market`, while `/api/market?symbol=...` and `?rates=...` are classified as disabled legacy routes and return 410. The new Member UI does not call the base legacy market endpoint.
- Provider account entitlement, external display/redistribution rights, and exact exchange coverage remain BELUM DIKETAHUI.

### Outcome independence

- Current main `src/koin-engine.js:240-267` derives `planned_outcome` server-side from `secureRandomInt(10000) < effectiveWinrateBp` and stores an immutable policy snapshot. Settlement uses the stored planned outcome and random 85–95 profit component; it does not read a market price or provider response.
- The source therefore supports the visual-only boundary, but the Member reference feed/timeframes/freshness/error states are not implemented. Market Reference acceptance remains NO-GO.
- Production Worker v89 still runs the older source mapped in Run 536; production D1 is migration 0028. Current main/candidate source parity is not production deployment evidence.

No provider credentials, entitlement settings, market feed configuration, production Worker or D1 were changed.

## Run 546 current provider licensing recheck (2026-12-27T09:32:29+07:00)

Official provider terms checked again:

- Twelve Data says its individual Basic/Grow/Pro/Ultra plans are personal/internal use; customer-facing external display requires a Venture or Enterprise business plan, while redistribution requires Enterprise+ or a separate written agreement. No applicable BINER plan, exchange approval or written agreement is evidenced.
- Kraken public market-data endpoints are unauthenticated, but Kraken API documentation says prior permission is required for certain non-personal commercial uses of public API data. No BINER permission is evidenced.
- Binance API Market Data Terms are versioned 4 December 2026. The official Binance public-data FAQ states commercial customer display requires an enterprise licence; free public access is not blanket permission for commercial display or redistribution. No BINER licence is evidenced.

References: https://twelvedata.com/pricing ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://twelvedata.com/terms ; https://docs-legacy.kraken.com/api/docs/guides/global-intro/ ; https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf ; https://github.com/binance/binance-public-data/blob/master/FAQ.md.

The approved Member feed, canonical XAU/USD and EUR/USD mapping, 30m interval, freshness/error states and provider entitlement remain unverified. Market Reference remains NO-GO.


## Run 546 live /api/market response (2026-12-27T09:38:09+07:00)

Cloudflare Browser Rendering retrieved `https://biner.my.id/api/market` with HTTP 200. The live response reports source `Kraken`, `isLive=true`, `stale=false`, and `updatedAt=2026-12-27T02:38:09.536Z`. Current symbols are `PAXGUSDT`, `BTCUSDT`, `ETHUSDT`, `BNBUSDT`, `SOLUSDT`, `XRPUSDT`, and `USDT/USD`. This does not match the approved Member set `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`; PAXGUSDT is not canonical XAU/USD, EUR/USD is absent, and extra symbols are exposed. Timeframe mapping for 1m/5m/15m/30m/1H is not evidenced in this response. The Koin outcome engine source does not fetch market prices; Market Reference remains visual only in the reviewed Koin engine path. Feed/contract/licensing mismatch keeps Market Reference NO-GO.


## Run 547 — current provider licensing terms recheck (2026-12-27T10:28:10+07:00 Asia/Jakarta)

Official provider terms were rechecked. Twelve Data's Terms of Use (last updated 28 November 2026) limits default access/use to Internal Use; external display and redistribution require the applicable subscription/add-on or separate written permission. Its business pricing page identifies Venture/Enterprise/Enterprise+ for commercial customer display, subject to exchange licensing; non-US price data requires additional approval, and redistribution requires a separate agreement. Kraken's API documentation requires prior permission for certain non-personal commercial use of public API data, including market data. Binance's API Market Data Terms (last updated 4 December 2026) provide a non-commercial licence and require a separate written enterprise data licence for commercial use.

Sources:
- Twelve Data Terms of Use: https://twelvedata.com/terms
- Twelve Data Business Pricing: https://twelvedata.com/pricing-business
- Kraken API notices: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- Binance API Market Data Terms: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf

No BINER-specific subscription entitlement, exchange licence or redistribution agreement is evidenced. Combined with the Run 546 live /api/market symbol mismatch, Market Reference remains NO-GO. See [Run 547 evidence](evidence/run547-koin-schema-gate-regression-and-production-d1-20261227.md).


## Run 548 live endpoint and provider-permission recheck — 2026-12-27T11:29:58+07:00

Cloudflare Browser Rendering retrieved `GET https://biner.my.id/api/market` with HTTP 200. The response reports Kraken, `isLive=true`, `stale=false`, and `updatedAt=2026-12-27T04:28:02.939Z`. Returned instruments are PAXGUSDT, BTCUSDT, ETHUSDT, BNBUSDT, SOLUSDT, XRPUSDT and USDT.

The approved Member list remains BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. PAXGUSDT is a PAX Gold proxy and does not prove a direct XAU/USD feed; EUR/USD is absent. BNB/SOL/XRP/USDT are additional instruments. The live response does not evidence the required 1m/5m/15m/30m/1H timeframe mapping or provider-origin timestamps.

Current source review of `src/market-data.js` confirms `GOLD` is mapped through PAXG, `REQUIRED_MARKET_BASES` is PAXG/BTC/ETH/BNB/SOL/XRP, and the chart interval list lacks 30m. The source's `updatedAt` is generated at server fetch time, not taken from an exchange event timestamp.

Official Kraken API guidance says prior permission is required for certain non-personal commercial uses of publicly accessible data, including market data: https://docs-legacy.kraken.com/api/docs/guides/global-intro/ . The public unauthenticated WebSocket feed described in Kraken's FAQ does not itself establish permission to display/retransmit data to BINER Members: https://support.kraken.com/articles/360022326871-kraken-websocket-api-frequently-asked-questions . No BINER-specific permission or applicable display entitlement is evidenced.

Outcome isolation remains source-confirmed: Koin outcome code does not import or consume market-data prices. Feed mapping, interval/freshness behavior and licensing acceptance remain NO-GO.


### Run 548 current official Kraken terms — checked 2026-12-27

Kraken's public REST market-data endpoints are available without an account (support article last updated 2026-12-14): https://support.kraken.com/in/articles/360000919986-public-endpoint-examples-you-can-try-them-directly-in-a-web-browser- . This is technical access, not permission to redistribute or display the data in a third-party Member product.

Kraken API guidance explicitly requires prior permission for certain non-personal commercial uses of public endpoint data, including market data: https://docs-legacy.kraken.com/api/docs/guides/global-intro/ . Kraken's Global Terms of Service were last updated 2026-12-02 and state that use of Kraken content beyond the permitted personal benefit requires prior permission; the terms also restrict making content available to third parties: https://www.kraken.com/legal/global-terms . No BINER-specific permission or applicable external-display entitlement is evidenced. Provider licensing remains NO-GO.


## Run 549 — current Kraken public-feed, symbol, rate-limit, and licensing evidence

Official Kraken documentation was checked on 2026-12-27:

- Kraken's public WebSocket market-data feed is unauthenticated at `wss://ws.kraken.com/`; subscribed clients receive heartbeat messages at approximately one per second when no market updates arrive. Public access is not itself proof of permission to redisplay the data. Source: https://support.kraken.com/articles/360022326871-kraken-websocket-api-frequently-asked-questions (last updated 2026-10-29).
- Kraken's public REST market-data rate limits are IP-based; Trades and OHLC also include currency-pair limits. Kraken states that one request per second or less is generally within the limits; exceeding them can cause temporary restrictions. Source: https://support.kraken.com/gb/articles/206548367-what-are-the-api-rate-limits- (last updated 2026-12-14).
- Kraken API guidance states prior permission is required for certain uses, including non-personal commercial use of publicly accessible endpoint data such as market data; the listed contact is `marketdata@kraken.com`. No applicable permission or commercial display agreement is evidenced in BINER's repository or release records. Source: https://docs-legacy.kraken.com/api/docs/guides/global-intro/.
- Kraken's supported-market list (last updated 2026-11-23) lists BTC and ETH with USDT markets, and Tether Gold as XAUT/USD. XAUT is not the same instrument as spot XAU/USD. The page lists PAX Gold separately and does not establish it as an XAU/USD feed. Source: https://support.kraken.com/in/articles/kraken-markets.
- Kraken's API symbol guidance points to the REST `AssetPairs` endpoint for exact market/symbol resolution. The exact `XAU/USD` and `EUR/USD` pair responses were not retrieved in this run; they remain **BELUM DIKETAHUI**. Source: https://support.kraken.com/in/articles/360000920306-api-symbols-and-tickers (last updated 2026-10-29).

Assessment:
- BTC/USDT and ETH/USDT are represented in Kraken's published supported-market matrix; the exact API pair aliases still require `AssetPairs` verification.
- XAUT/USD must not be substituted for XAU/USD. The existing PAXG/GOLD proxy is not an approved exact-symbol mapping.
- EUR/USD exact support/mapping remains BELUM DIKETAHUI.
- Rate-limit behavior, 429/backoff, event timestamp freshness, stale/disconnect/error UI, and 30m bars still require implementation-level tests for the exact approved symbols.
- Commercial external-display permission is a release blocker until documented. No provider, code, secret, or runtime configuration was changed.

## Run 552 — current-main Member and provider source recheck (2026-12-27T15:27:14+07:00)

Current-main `src/ui.js` Member Home/Arena shows the four approved labels (BTC/USDT, ETH/USDT, XAU/USD, EUR/USD) with em-dash values and “Feed visual belum tersedia” / “Market Reference belum tersedia” messaging. The active Arena chart is a placeholder and the visible duration controls are round durations (15s/30s/45s/60s/5m), not the required market timeframe controls (1m/5m/15m/30m/1H).

Current-main `src/market-data.js` still maps PAXG/BTC/ETH/BNB/SOL/XRP plus USDT, with 5-second ticker cache TTL and 60-second maximum stale fallback. PAXG is not canonical XAU/USD; direct EUR/USD is absent. No Member-specific accepted live feed, provider-origin timestamp/freshness contract or explicit commercial display/redistribution entitlement is evidenced. The existing legacy feed is not a compliant substitute. Market Reference remains NO-GO and visual-only.

## Run 553 — provider contract and BOS four-symbol scope (2026-12-27T16:31:14+07:00 Asia/Jakarta)

The active BOS scope remains visual-only Market Reference for BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, with timeframes 1m, 5m, 15m, 30m and 1H. Market data must never determine outcome, payout or Koin value.

Current official Biquote API documentation (https://api.biquote.io/docs/) describes GET tick endpoints /api/{symbol} and /api/latest, OHLC intervals including 1m/5m/15m/30m/1h, and SignalR streaming. It states that a closed market returns HTTP 200 with the last known quote and marketState=closed; allowStale=false returns 404 once a quote is over five minutes old; 404 means unknown symbol or no quote for more than seven days. Anonymous REST rate limit is 15,000 requests/minute/IP; SignalR streaming is not metered. These rules clarify provider error/freshness interpretation but do not establish that BINER has accepted mappings or freshness thresholds.

Biquote's current terms (https://api.biquote.io/terms.html, last updated 30 September 2026) permit using, displaying and storing quotes inside a product, including for authenticated users. They prohibit raw-feed resale/redistribution and misrepresenting the feed as exchange-licensed, official benchmark or guaranteed tradable prices. The provider gives no SLA and notes that third-party source terms may also apply. In-product display rights are partially documented; source-specific licensing and production reliability acceptance remain open.

The documentation examples use BTCUSD and ETHUSD, not exact BTCUSDT and ETHUSDT. Exact provider mappings for BOS-required BTC/USDT and ETH/USDT remain BELUM DIKETAHUI; no USD/USDT equivalence or alternate-pair substitution was assumed. XAU/USD and EUR/USD also remain pending exact mapping/freshness acceptance.

The latest candidate Market Reference Run #10 (#52074391781) remains NO-GO: 12/12 candidate symbols observed, 3/12 quote-ready, 5/12 M15 OHLC-ready, 11/12 mapping matches and 3/12 raw runtime passes. This is a 12-symbol candidate test, not acceptance evidence for the BOS four-symbol scope. PR #166 adds a 12-symbol catalog and is not accepted as the active product scope.

No provider acceptance flag, pip/tick-size metadata, spread threshold, outcome policy or production configuration was changed.


## Run 554 — Four-symbol Biquote runtime acceptance (2026-12-27T18:02:15+07:00)

Task: G0-554-PR166-SCOPE-RECONCILIATION-AND-FOUR-SYMBOL-MARKET-REFERENCE-ACCEPTANCE-001. Exact authoritative ZIP SHA-256 reverified: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad.

A dedicated audit-branch collector and workflow were added: scripts/gate0-four-symbol-market-qa.mjs and .github/workflows/gate0-four-symbol-market-qa.yml. Exact audit commit 3be8f585592894ef10238f98b0657ada21f34f25. Workflow Run #1 succeeded and uploaded artifact 17971249018: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52098683246.

| BOS instrument | Exact Biquote API symbol | HTTP | Source | Quote age | State | Strict allowStale=false |
|---|---|---:|---|---:|---|---:|
| BTC/USDT | BTCUSDT | 200 | aggr | 0 s | FRESH | 200 |
| ETH/USDT | ETHUSDT | 200 | aggr | 0 s | FRESH | 200 |
| XAU/USD | XAUUSD | 200 | ScoreCM.com | 231451 s | CLOSED / stale | 404 |
| EUR/USD | EURUSD | 200 | ScoreCM.com | 219816 s | CLOSED / stale | 404 |

Exact mapping passed 4/4. All 20 OHLC requests passed for 1m, 5m, 15m, 30m and 1h; each returned 21 valid candles. BTCUSDT/ETHUSDT latest bars were 10 s (1m) and 130 s (5m–1h) old. XAUUSD/EURUSD OHLC history was approximately 60–65 hours old. The batch quote endpoint returned HTTP 200. Overall runtime acceptance remains NO-GO because only 2/4 current quotes were fresh; closed/stale data is not accepted as live.

Provider documentation confirms tick timestamp, marketState, stale, quoteAgeSeconds and lastQuoteAt fields; allowStale=false returns 404 when quote age exceeds five minutes; closed markets can return HTTP 200 with the last known price; 429 includes Retry-After; 503 signals a provider outage. OHLC supports all five required timeframes. SignalR has no sequence numbers, can drop older updates under load, and requires re-subscription plus history backfill after reconnect. References: https://api.biquote.io/docs/.

Biquote terms allow display and caching inside a commercial product but prohibit raw-feed redistribution through a public API or bulk data product. The feed is indicative and can be delayed/interrupted/incomplete/wrong; underlying source terms may also apply. Upstream rights for aggr and ScoreCM.com remain unverified. Reference: https://api.biquote.io/terms.html. Product-level stale/display threshold beyond the provider's documented five-minute strict cutoff remains BELUM DIKETAHUI. Market Reference remains visual only, never outcome, payout or Koin value.

PR #166 candidate remains a 12-symbol catalog and uses BTCUSD/ETHUSD rather than the accepted BTCUSDT/ETHUSDT pairs. It must not be used as four-symbol acceptance evidence. Its current PR #166 scope conflict is documented in Run 554 evidence.

## Run 555 freshness and provider-documentation check — 2026-12-27T18:31:03+07:00

No new live quote acceptance is claimed in this run: direct Biquote JSON endpoints were inaccessible to the web reader. The latest validated runtime remains Run #554: exact four-symbol mapping 4/4, OHLC 20/20, BTCUSDT/ETHUSDT fresh, XAUUSD/EURUSD closed/stale. Official Biquote documentation states that closed markets may return the last quote with marketState=closed and allowStale=false returns 404 once a quote exceeds five minutes; terms permit in-product display/caching but prohibit raw-feed redistribution. Underlying-source rights and a production freshness threshold remain open. Market Reference stays visual-only and cannot determine outcomes, payout or Koin value.

References: https://api.biquote.io/docs/ and https://api.biquote.io/terms.html.


## Run 556 — current Biquote four-symbol quote freshness recheck (2026-12-27T19:34:36+07:00)

A fresh read of Biquote `/api/latest` through Cloudflare Browser Rendering at 2026-12-27T12:29:13Z returned exact mappings for the four BOS symbols. BTCUSDT and ETHUSDT were `open` and fresh (quote age 0 seconds). XAUUSD and EURUSD were `closed` and stale (quote ages 236,674 and 225,039 seconds respectively). Exact mapping remains 4/4; Run 554 OHLC checks remain 20/20 across 1m/5m/15m/30m/1h. Current live quote acceptance remains **NO-GO at 2/4 fresh**. Closed/stale quotes are not accepted as live values. No fallback or alternate symbol was substituted. Market Reference remains visual-only and never determines outcome, payout or Koin value.


## Run 558 — current Worker market provider audit

Current main `src/market-data.js` uses Binance, Kraken and CoinGecko, with PAXG/BTC/ETH/BNB/SOL/XRP/USDT; it does not supply required XAU/USD or EUR/USD. PAXG is not a substitute for XAU/USD. Timeframe map includes 1m, 5m, 15m and 1H but omits 30m. Cache TTL is 5 seconds and stale threshold 60 seconds. The Biquote probe in Run 554 is not integrated into current Worker source. Market Reference source acceptance remains NO-GO until provider/symbol/timeframe mapping and stale/fallback states match the locked contract. See [Run 558 evidence](evidence/run558-source-and-production-parity-audit-20261227.md).


## Run 561 — source/provider/freshness/licensing recheck (2026-12-27T23:25:36+07:00 Asia/Jakarta)

Current main source was re-read at exact blobs: `src/market-data.js` `d6913319fcdf4268022f8ef6cee02b157f24fc43`, `src/ui.js` `bb73f7d4692acde9a56854ede8ba950310c8e3b9`, and `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.

- Main's legacy providers remain Kraken, Binance and CoinGecko. Required bases remain PAXG/BTC/ETH/BNB/SOL/XRP plus USDT; GOLD/PAXG is a PAXG proxy. Direct EUR/USD is absent and direct XAU/USD is not implemented.
- The legacy chart map supports 1m/5m/15m/1H but not 30m. Cache TTL is 5 seconds and stale fallback is 60 seconds; provider quote timestamp is not preserved as the displayed freshness timestamp.
- Koin Home/Arena still render the four approved symbols as placeholders. The Koin loader does not call the generic `/api/market` endpoint. `src/koin-engine.js` has no market-data import/call, so outcome isolation remains source-confirmed.
- Official Biquote docs confirm public read endpoints, quote timestamp/state/stale/age fields, 5-minute strict stale cutoff, OHLC 1m/5m/15m/30m/1h, batch `/api/latest`, 429 Retry-After and 503 handling. Terms permit product display/caching but prohibit raw-feed redistribution; data is indicative, has no SLA and may be subject to upstream-source terms. References: https://api.biquote.io/docs/ and https://api.biquote.io/terms.html.
- Run 554 exact-symbol QA remains 4/4 mappings and 20/20 OHLC endpoints, but XAU/USD and EUR/USD were closed/stale. Run 556 quote recheck was 2/4 fresh. A new Browser Rendering probe in this run was blocked by Cloudflare API HTTP 429/error 2001 with a 27,312-second wait request; no retry was made. Current quote state is BELUM DIKETAHUI.
- Fresh D1 SELECT-only recheck: migration 0028; 1 Admin/CLOSED, 4 Member/ACTIVE, 11 Member/CLOSED; verified ACTIVE Members 0; Owner/owner_guard 0; all Koin account/operation/ledger/round/policy/audit/batch counts 0. Latest USER_REGISTERED audit event was 2026-12-27T15:44:20.903Z; no PII selected. Every successful statement had rowsWritten=0 and changed_db=false.

**Market Reference remains NO-GO.** Current source is not integrated, only 2/4 quotes were fresh in the latest accepted probe, and this run could not obtain a newer quote due the Browser Rendering control-plane rate limit. Full evidence: [Run 561](evidence/run561-market-reference-source-provider-freshness-licensing-20261227.md).


## Run 565 — approved-symbol and Koin UI source parity (2026-12-28T00:39:00+07:00 Asia/Jakarta)

- `src/market-data.js` is identical between current main and deployed-v89 source (blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`).
- Legacy module supports PAXG/BTC/ETH/BNB/SOL/XRP and intervals 1m/5m/15m/1H/4H/1D/1W/1M. GOLD maps to PAXG proxy; EUR/USD and 30m are absent.
- Koin home/Arena UI lists the four approved symbols but renders price/chart placeholders. Koin Arena does not call `/api/market`; that fetch is only used by legacy trade workspace. No Koin market timeframe control exists.
- Legacy provider fallback is Kraken → Binance → CoinGecko for ticker snapshots and Binance → Kraken for chart data; ticker TTL 5s, max stale 60s; chart cache 5s, stale fallback up to 60s. Koin-specific loading/stale/disconnect/rate-limit/error states remain unimplemented.
- Market Reference is disclosed as visual-only and is not connected to Koin outcome logic. Provider terms/licensing remain **BELUM DIKETAHUI**.
- **Decision: NO-GO** for Market Reference acceptance. Full source evidence: `evidence/run565-market-reference-source-and-ui-parity-20261228.md`.

## Run 567 — Biquote exact-symbol, terms and stale-state recheck (2026-12-28T02:29:21+07:00 Asia/Jakarta)

- Current main `src/market-data.js` remains blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`: Binance/Kraken/CoinGecko legacy module, GOLD→PAXG proxy, no direct XAU/USD or EUR/USD and no 30m interval. `src/koin-engine.js` remains blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` with no market-data reference.
- Biquote documentation and instrument pages now confirm exact catalogue mappings: BTC/USDT→BTCUSDT (source `aggr`); ETH/USDT→ETHUSDT (source `aggr`); XAU/USD→XAUUSD (source `ScoreCM.com`, OTC commodity); EUR/USD→EURUSD (source `ScoreCM.com`, Forex). This supersedes the earlier assumption that the provider only offered BTCUSD/ETHUSD for the crypto pair mapping.
- Biquote OHLC supports 1m/5m/15m/30m/1h. REST latest tick, batch `/api/latest`, OHLC and SignalR are documented. Tick data exposes UTC timestamp, source, mid and market state. Strict `allowStale=false` returns 404 when quote age exceeds five minutes; closed-market default responses can return a last quote with `marketState=closed`. 429 uses `Retry-After`; 503 indicates upstream/store unavailability.
- Current provider pages show BTCUSDT/ETHUSDT quotes; XAUUSD was marked closed with last price 3d ago and EURUSD closed with last price 2d ago. Exact raw JSON tick timestamps could not be retrieved through the web reader, so current API freshness remains BELUM DIKETAHUI. No stale quote is accepted as live.
- Biquote terms allow product display and caching but prohibit raw-feed redistribution/competing API, provide no SLA, and warn that upstream source terms may apply. Rights for `aggr` and `ScoreCM.com` remain unverified.
- No integration or UI change was made. Koin loading/stale/closed/missing/rate-limit/disconnect/fallback states remain unimplemented. Market Reference remains visual-only and outcome-isolated.

References: https://api.biquote.io/docs/ ; https://api.biquote.io/terms.html ; https://api.biquote.io/crypto/btcusdt ; https://api.biquote.io/crypto/ethusdt ; https://api.biquote.io/commodities/xauusd ; https://api.biquote.io/forex/eurusd .

**Decision: NO-GO** for Market Reference runtime acceptance. Exact pair catalogue mapping and documented timeframes are now verified, but live tick timestamps/freshness, source rights, app error states and integration are not accepted. Full evidence: [Run 567](evidence/run567-owner-admin-global50-market-recheck-20261228.md).


## Run 569 — current-main Koin market-reference integration recheck (2026-12-28T04:38:33+07:00 Asia/Jakarta)

- `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`: `memberKoinArenaView` lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, but renders quote/chart placeholders; `memberKoinAllSymbolsView` also uses placeholder values. Koin Arena does not call `/api/market`.
- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` remains a legacy PAXG/BTC/ETH/BNB/SOL/XRP module with Kraken/Binance/CoinGecko fallback, 5s ticker TTL and 60s maximum stale age. It does not implement the full Koin catalogue or 30m timeframe.
- `GET /api/market` returned 200 in production telemetry, but this is the legacy public ticker; it does not prove Koin quote integration. The legacy `/api/market?symbol=...` route is disabled by source guard.
- Koin Market Reference remains visual-only and outcome-isolated, but runtime quote, freshness, loading/stale/disconnect/rate-limit states and provider rights are not accepted. Decision remains NO-GO. Full evidence: [Run 569](evidence/run569-public-assets-telemetry-market-source-and-schema-aware-qa-artifact-20261228.md).

## Run 573 — Biquote four-symbol runtime freshness and failure-mode audit (2026-12-28T00:29:46.595Z / 07:29:46.595+07:00 Asia/Jakarta)

- Task: `G0-573-MARKET-REFERENCE-PROVIDER-FRESHNESS-AND-FAILURE-MODE-AUDIT-001`.
- Authority package reopened from Library path `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` verified against the required value. README, Master Plan, product decision, 11 December revision, Admin Winrate spec and public-baseline template were read. The 11 December package remains immutable; 15/19 December BOS amendments remain higher priority only for their exact scopes.
- Runtime QA script was updated on the existing audit branch in commit `ff9c23aa85eb0a34e7510c1d3af1926e436067fd` at `scripts/gate0-four-symbol-market-qa.mjs`. It now checks provider health, a controlled invalid-symbol 404, batch quote mapping, strict `allowStale=false` quote freshness, all 20 symbol/timeframe OHLC combinations, and records provider terms as a separate release gate.
- Workflow `BINER Gate0 Four-Symbol Market Reference QA` run #2 / ID `52195246994` completed SUCCESS. Artifact ID `18010705727`, ZIP SHA-256 `53d55f02e137c78435da9894d05be84b835ce9b7bfdc9045818d978b27c7fd44`. `report.json` SHA-256 `699503f1789f7c123f5d238b9ff4b49bf262b7be5da62ab5a113eec6903c2610`; `report.md` SHA-256 `3af16400d9a5c2496e29724697a3ac5164f230735bed1ce46726008344bde858`.
- Provider health: HTTP 200, status healthy, Redis connected, SignalR connection count 1018, provider timestamp `2026-12-28T00:29:43.1353646Z`.
- Quote mapping and freshness: BTC/USDT→BTCUSDT (source aggr), ETH/USDT→ETHUSDT (aggr), XAU/USD→XAUUSD (ScoreCM.com), EUR/USD→EURUSD (ScoreCM.com). All four returned HTTP 200, valid bid/ask/mid, marketState=open, stale=false, strict `allowStale=false` HTTP 200; quote ages 0/0/0/1 seconds. Runtime quote result 4/4 FRESH.
- OHLC: all 20 symbol/timeframe requests returned HTTP 200 and 21/21 valid bars each for 1m, 5m, 15m, 30m and 1h. Provider returns bars in descending order; latest bar age was within its corresponding interval in this sample.
- Failure probe: a controlled unknown symbol returned HTTP 404 as expected. Actual Biquote 429/503 was not forced; no load test was performed. The probe records Retry-After when present. SignalR disconnect/reconnect and resubscription/backfill behavior remain BELUM DIKETAHUI.
- Provider terms last updated 30 September 2026 allow in-product display and caching, prohibit raw-feed redistribution, state that upstream source terms may also apply, describe prices as indicative, and provide no SLA. Rights for the underlying `aggr` and `ScoreCM.com` sources are not separately evidenced; this remains a release blocker.
- Source integration audit: current-main `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9` lines 5068–5075, 5085–5086, 5093–5094 and 5102–5108 still render Koin Market Reference quote/chart placeholders. `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` lines 653–659 serves only the legacy public market snapshot. `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` supports legacy PAXG/BTC/ETH/BNB/SOL/XRP mappings and no approved XAUUSD/EURUSD/30m Koin feed. `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` validates the four canonical symbols but does not import or call market-data. Outcome isolation is source-confirmed; Koin market integration is not implemented.
- Result: external provider runtime PASS; BINER Koin Market Reference acceptance remains NO-GO because the Member UI/API is not integrated, upstream source rights are unverified, and 429/503/SignalR recovery is not fully tested. Market data remains visual-only and must never influence outcome, payout or Koin value.
- Production changes: public pages NO; Worker NO; D1 NO; balances NO; ledger NO; rounds NO; settlements NO; users NO; secrets/bindings NO. No production write or deployment occurred.
### Run 573 provider-rights supplement (2026-12-28)

- Biquote's official Terms of Use (last updated 30 September 2026) expressly allow use, display and caching of Biquote data inside a product, but prohibit resale or redistribution of the raw feed. They also state that Biquote aggregates third-party sources, that users may be subject to original-source terms, and that the free service has no SLA.
- The official ScoreCM Terms & Conditions page includes section 8.4: content from ScoreCM Electronic Systems may only be downloaded for designated purposes; republishing, distributing, reproducing or disclosing it without prior written consent is prohibited. Section 8.7 also warns electronic content may be delayed or not fully updated.
- The runtime probe attributes XAUUSD and EURUSD to ScoreCM.com, but the public material does not establish whether those specific Biquote feed observations are sourced from ScoreCM's Electronic Systems, what licence Biquote holds for that source, or whether the source grants downstream product display rights. This is BELUM DIKETAHUI, not a finding of infringement. Written source-rights evidence is still required before production display.
- BTCUSDT and ETHUSDT are attributed by the runtime response to aggr; the identity and downstream rights of that upstream source are also BELUM DIKETAHUI.
- Therefore the Biquote-level product-display permission is positive, but underlying-source licensing remains a separate release blocker. No redistribution endpoint or bulk export is planned; Market Reference remains visual-only.

## Run 574 — API failure contract and upstream-rights review (2026-12-28T08:28:23+07:00 Asia/Jakarta)

- Task G0-574 completed as an evidence review. Biquote's instrument pages confirm BTC/USDT→BTCUSDT (aggr), ETH/USDT→ETHUSDT (aggr), XAU/USD→XAUUSD (ScoreCM.com) and EUR/USD→EURUSD (ScoreCM.com). Official OHLC intervals include 1m, 5m, 15m, 30m and 1h.
- Failure semantics are now recorded: strict allowStale=false returns 404 after five minutes; HTTP 200 may carry a closed-market last quote; 429 requires Retry-After; 500 and 503 are provider errors; timestamps and quote-age metadata must drive freshness; SignalR has no sequence numbers, drops older events under load, and subscriptions must be restored/backfilled after reconnect.
- Biquote terms permit in-product display/cache, prohibit raw-feed redistribution, describe data as indicative, provide no SLA, and state that upstream-source terms may apply. ScoreCM §8.4 restricts disclosure of its Electronic Systems content without prior written consent. Rights for the specific ScoreCM-labelled feed and the aggr source remain BELUM DIKETAHUI. This is a rights-evidence blocker, not a finding of infringement.
- Current main still has Koin quote/chart placeholders; legacy /api/market is not the approved Koin feed; src/koin-engine.js does not call market data. Outcome isolation is source-confirmed, but Koin feed integration and UI/API failure states are not implemented.
- Run 573 external runtime QA remains the last successful raw API sample: 4/4 fresh quotes and 20/20 OHLC combinations. No fresh raw JSON timestamp or forced 429/503/SignalR reconnect test is claimed in Run 574.
- **Market Reference remains NO-GO** for integration/release until upstream display rights, Koin integration, deterministic failure/reconnect tests and final integrated runtime acceptance are evidenced.
- Full evidence: docs/gate0/evidence/run574-market-reference-api-failure-contract-and-upstream-rights-review-20261228.md.



## Run 575 current-main provider/integration and rights audit (2026-12-28T09:37:59+07:00 Asia/Jakarta)

**Status: NO-GO for Member Market Reference integration.**

- Current-main `src/market-data.js` uses Kraken → Binance → CoinGecko for ticker fallback. The Koin Member UI labels the four required symbols but displays placeholders; authenticated Member refresh does not call `/api/market`.
- Existing ticker snapshot symbols are PAXG/BTC/ETH/BNB/SOL/XRP/USDT. The chart provider supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and intervals 1m/5m/15m/1H/4H/1D/1W/1M. It does not supply exact XAU/USD or EUR/USD, and 30m is missing.
- Existing 5-second ticker cache / 60-second stale window and Kraken/Binance/CoinGecko fallback tests cover legacy market API resilience only; they do not prove Koin Member feed integration or the approved symbol/timeframe matrix.
- Current-main Koin outcome code has no market-data import. Market Reference is visual-only at source level.
- Licensing findings: Kraken requires prior permission for certain non-personal commercial uses of public data; Binance's 4 Dec 2026 Market Data Terms are CC BY-NC-SA 4.0 and require a written enterprise data licence for commercial utilization; CoinGecko paid self-serve plans include customer-facing commercial display with attribution, while free Demo does not. BINER's commercial classification and any executed provider permissions are BELUM DIKETAHUI. No attribution/permission evidence was found.
- Official sources: Kraken API guide https://docs-legacy.kraken.com/api/docs/guides/global-intro/ ; Binance Market Data Terms https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf ; CoinGecko licensing https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses ; CoinGecko API terms https://www.coingecko.com/uk/api_terms .

## Run 589 — candidate-branch Market Reference integration recheck (2026-12-28T23:29:06+07:00 Asia/Jakarta)

- Candidate PR #170 branch `qa/gate0-owner-auth-clean-main-20261224-run468` exact head `e05c3a84540cf71b312714e7f07905d3fc62cfb7` was compared with main.
- Candidate `src/market-data.js` is unchanged from main (blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`); legacy provider support remains incomplete for exact XAU/USD, EUR/USD and 30m.
- Candidate `src/koin-engine.js` blob `aeff9c20291c84456547e4188b7905d551a5d2b4` has no market-data import, `/api/market`, `fetchMarket` or `marketQuote` call. Market data remains outcome-isolated.
- Candidate `src/ui.js` blob `9ce373bd431aed24fc84f3548fbb3043ec6fd296` still renders Koin Arena quote placeholders (em dash / “Market Reference belum tersedia”). Its `/api/market` references are confined to legacy trade/exchange-rate refresh paths; authenticated Member refresh skips the public market request. Koin-specific quote/loading/stale/closed/disconnect/rate-limit states are not integrated.
- This run did not make a new external quote freshness or provider-rights claim. Last successful external runtime probe remains Run 573 (4/4 fresh quotes, 20/20 OHLC combinations); underlying source rights and SignalR reconnect acceptance remain BELUM DIKETAHUI.
- **Decision: NO-GO** for Market Reference runtime acceptance. Candidate Owner/Admin QA work did not integrate market data and did not alter the visual-only/outcome-isolated contract.

## Run 590 — current-main market-source and provider-rights supplement (2026-12-29 00:35 WIB)

- Current-main src/market-data.js remains legacy-only: Kraken → Binance → CoinGecko ticker fallback with 5s TTL/60s stale; chart path uses Binance then Kraken with 5s cache/60s stale fallback. It supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and 1m/5m/15m/1H/4H/1D/1W/1M, not the exact Koin symbol/timeframe contract.
- Koin Member still renders four placeholders; src/koin-engine.js validates BTC/USDT, ETH/USDT, XAU/USD and EUR/USD but does not import/call market-data. Koin outcome remains independent of market data.
- Authenticated Member view routing maps trade to arena and excludes trade/legacy-trade/transactions/exchange from the Member allowlist. Legacy IDR/Rp/DATA CONTOH strings are not selected by active authenticated Member renderers.
- Binance API Market Data Terms v1 (4 Dec 2026) require a separate written enterprise licence for commercial use; non-commercial grant is CC BY-NC-SA 4.0. https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- Kraken API guide requires prior permission for certain non-personal commercial use of public endpoints, including market data. https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- CoinGecko API Terms (5 Sep 2025) prohibit using the API to promote gambling, require prominent Powered by CoinGecko attribution and restrict redistribution; commercial display requires a paid plan and attribution, while custom rights are separate. https://www.coingecko.com/en/api_terms
- BINER's classification under provider commercial/gambling clauses and any executed permissions are BELUM DIKETAHUI. This is a rights/compliance blocker, not a legal conclusion. Existing Biquote Run 573 fresh quote results do not establish rights for its aggr/ScoreCM upstream sources or Koin integration.


## Run 591 — current Biquote source documentation, rights and Koin integration recheck (2026-12-29T01:30:31+07:00 Asia/Jakarta)

- Reopened current official Biquote API docs. Public REST read endpoints are unauthenticated and CORS-open; rate limit is 15,000 requests/minute/IP. 429 and 503 include Retry-After. Tick responses expose UTC timestamp, source, marketState, stale, quoteAgeSeconds and lastQuoteAt; default allowStale=true returns last-known quotes, while allowStale=false returns 404 after five minutes.
- Biquote OHLC docs cover 1m/5m/15m/30m/1h, so the requested timeframe set is representable. OHLC bars use UTC openTime and mid-price aggregation; historical windows are rolling (300 M1, 288 M5, 192 M15/M30, 168 H1). SignalR has no sequence numbers, can drop older updates under load, requires re-subscription after reconnect, and uses /api/{symbol}/history to fill short gaps. Candle subscriptions also do not survive reconnect.
- Current docs examples use BTCUSD, XAUUSD and EURUSD; ETHUSD is not present in the current docs text. The requested BINER labels BTC/USDT and ETH/USDT are not proven equivalent to USD-quoted symbols. No quote-currency equivalence or conversion is assumed.
- Current Biquote documentation sample source is arwenprime.com. Historical Run 573 runtime evidence reported aggr for crypto and ScoreCM.com for XAUUSD/EURUSD. Current per-symbol source/availability could not be refreshed this run; the prior runtime result is historical only.
- Biquote terms permit in-product display subject to rights held, but prohibit raw feed resale/redistribution, bulk download and sublicensing; upstream terms may apply. ScoreCM T&C §8.4 restricts republication/distribution/reproduction/disclosure of its Electronic Systems content without prior written consent. Arwen Prime legal terms describe prices derived from liquidity providers but do not provide a downstream API/display licence. No written BINER-specific permission was found.
- Twelve Data is a potential licensed alternative only: business plans permit customer-facing display subject to exchange rights, non-US price data needs additional approval, and redistribution requires separate agreement. Basic free is not commercial; attribution is required. No account, plan or licence is established.
- Current-main Koin UI still renders placeholders at src/ui.js lines 5068–5108; src/koin-engine.js has canonical symbol validation but no provider fetch; src/index.js only wires legacy GET /api/market. Legacy src/market-data.js does not satisfy the exact four-symbol/five-timeframe contract. Existing market tests do not exercise Koin feed recovery.
- Direct live Biquote endpoint refresh could not be completed in this execution. Run 573's 4/4 quote and 20/20 OHLC result remains historical and does not establish current source or rights.
- **Decision: NO-GO** for Koin Market Reference acceptance. Evidence: docs/gate0/evidence/run591-biquote-upstream-rights-live-d1-and-ci-20261229.md. Official sources: https://api.biquote.io/docs/ ; https://api.biquote.io/terms.html ; https://www.scorecm.com/en/company/legal-documents/terms-and-conditions ; https://arwenprime.com/en/legal/ ; https://twelvedata.com/terms ; https://twelvedata.com/pricing-business ; https://support.twelvedata.com/en/articles/12647398-attribution-rules .


### Run 591 public-docs clarification — Biquote catalogue and SLA (2026-12-29)

- Biquote homepage currently lists BTCUSD, ETHUSD, XAUUSD and EURUSD. This confirms USD-quoted showcase symbols, not the approved BTC/USDT and ETH/USDT pairs. The current API docs' sample quote source is arwenprime.com, while the Tick data model uses ScoreCM.com as an example source. Per-symbol live source still needs a current runtime response.
- Biquote Terms last updated 30 September 2026 permit in-product display only to the extent Biquote can grant rights; upstream terms may still apply. The free service has no SLA and Biquote may change/remove instruments or sources without notice. A separate written agreement is the documented route for contractual guarantees/support.
- Twelve Data's current Terms require customers to independently monitor third-party provider/exchange licensing. Business-plan display rights remain subject to those exchange rules; a business tier alone does not prove all requested instrument rights.
- Official homepage: https://api.biquote.io/ . Biquote terms: https://api.biquote.io/terms.html . Twelve Data terms: https://twelvedata.com/terms .

### Run 592 current catalogue, API contract and upstream-rights revalidation (2026-12-29T02:30:38+07:00 Asia/Jakarta)

- Biquote's current crypto catalogue lists `BTCUSDT` and `ETHUSDT` with BTC/USDT and ETH/USDT labels. This confirms catalogue entries, not live API availability or current per-symbol source. Docs examples still use BTCUSD/ETHUSD. XAUUSD/EURUSD appear in the API examples and active-symbol sample.
- Biquote docs specify base URL https://biquote.io, anonymous read endpoints, open CORS, 15,000 requests/minute/IP, 429 Retry-After=60, 503 Retry-After, 404 for unknown/no quote over seven days, and strict `allowStale=false` 404 when quote age exceeds five minutes. Tick fields include UTC timestamp, marketState, stale, quoteAgeSeconds and lastQuoteAt.
- OHLC intervals include 1m/5m/15m/30m/1h. SignalR /hubs/tick has no sequence numbers; older updates may be dropped under load; reconnect requires re-subscription and history gap-fill.
- Biquote Terms (last updated 30 September 2026) permit in-product display/cache only to the extent Biquote can grant rights; prohibit raw-feed resale/redistribution/sublicensing; state upstream terms may apply; and provide no SLA or notice guarantee for source/instrument changes.
- Current Biquote docs' /api/active sample shows ScoreCM.com as source for EURUSD and XAUUSD. Another docs sample uses arwenprime.com. These are examples, not current per-symbol runtime responses. The Symbol metadata source field is separately described as MT5/MATRIKS.
- ScoreCM Terms §8.4 requires prior written consent to republish/distribute/reproduce/disclose its Electronic Systems content. The current live source and any BINER-specific upstream permission are not established; ScoreCM applicability and rights remain BELUM DIKETAHUI for each symbol.
- Current Koin UI has no market feed integration; src/koin-engine.js does not consume market data. Market Reference remains visual-only in the product contract, but provider/rights/integration acceptance is still NO-GO.
- Official references: https://api.biquote.io/docs/ ; https://api.biquote.io/terms.html ; https://api.biquote.io/crypto ; https://www.scorecm.com/en/company/legal-documents/terms-and-conditions .

## Run 593 market-source and licensing revalidation — 2026-12-29

### Biquote public terms and capability

- Official Terms of Use last updated **30 September 2026**: https://api.biquote.io/terms.html
- Terms expressly allow using, displaying and caching quotes/OHLC within a product, including for authenticated users, at no cost, but only to the extent Biquote is able to grant those rights.
- The terms prohibit reselling/redistributing the raw feed, exposing it through a public API, sublicensing it, or presenting prices as exchange-licensed, official benchmarks or guaranteed/tradable prices.
- Biquote states that its quotes aggregate third-party broker feeds, crypto/derivatives venues and dealer rates; upstream terms may still apply; sources/instruments may change without notice. Free service has no SLA or uptime guarantee.
- Therefore Biquote is a **candidate visual-display provider**, not yet approved for production. Written upstream display rights for each current source and a continuity/availability agreement remain BELUM DIKETAHUI.

### Exact symbol mapping observed

| BINER display symbol | Biquote symbol | Current public source evidence | Result |
|---|---|---|---|
| BTC/USDT | BTCUSDT | Biquote instrument page identifies source as `aggr`; upstream identity not disclosed | Symbol available; upstream rights unknown |
| ETH/USDT | ETHUSDT | Biquote instrument page identifies source as `aggr`; upstream identity not disclosed | Symbol available; upstream rights unknown |
| XAU/USD | XAUUSD | Current instrument page identifies `arwenprime.com` | Symbol available; upstream permission unknown |
| EUR/USD | EURUSD | API examples show `arwenprime.com` in one response and `ScoreCM.com` in the active-symbol example | Runtime source must be read per quote; stable source not established |

The `source` field is dynamic and must not be hardcoded. BTCUSDT/ETHUSDT are USDT-quoted instruments and must not be substituted with BTCUSD/ETHUSD. XAUUSD is the gold/USD reference; PAXGUSDT is not an equivalent substitute.

### API, intervals, freshness and failure behavior documented by Biquote

- REST base: `https://biquote.io/api`; read endpoints are public, no API key/signup; CORS is open.
- Latest tick: `GET /api/{symbol}`; fields include bid, ask, mid, timestamp (UTC), source, marketState, stale, quoteAgeSeconds and lastQuoteAt.
- Strict freshness: `allowStale=false` returns 404 once a quote is older than five minutes. Closed markets return 200 with the last quote and `marketState=closed`; unknown/unquoted symbols can return 404.
- OHLC: `GET /api/{symbol}/ohlc`; documented intervals are 1m, 5m, 15m, 30m and 1h (BINER 1H maps to provider `1h`). `openTime` is UTC; bars expose `isOpen` and may expose `backfilled`.
- Rate limit: 15,000 REST requests/minute/IP; 429 provides Retry-After (60 seconds); 503 also provides Retry-After. SignalR `/hubs/tick` is currently unmetered.
- SignalR events: `ReceiveTick` and `ReceiveCandle`; subscriptions do not survive reconnect, there are no sequence numbers, and older updates may be dropped under load. Reconnect requires resubscription and history backfill.
- Provider freshness is documented; BINER's own display stale threshold, cache policy, closed-market presentation and fallback policy remain unimplemented.

Official API documentation: https://api.biquote.io/docs/ (OHLC, tick freshness, rate limits, error codes and SignalR contract).

### Existing BINER source is not the Koin feed

- Candidate source `src/market-data.js` implements a separate legacy market workspace: Kraken → Binance → CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP/USDT; 5-second cache and up to 60-second stale fallback.
- Legacy `getLiveTradeMarketData` supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and Binance/Kraken chart data. It does not support the exact Koin pair EURUSD and does not provide XAUUSD as the approved spot/OTC symbol; GOLD is a PAXG proxy.
- `GET /api/market` is the legacy market snapshot endpoint. It is not a Koin Arena quote endpoint and must not be treated as the Koin feed.
- Koin Arena UI in `src/ui.js` lists the four canonical symbols but deliberately renders “Market Reference belum tersedia” and a chart placeholder. It has no Koin timeframe selector; the existing 1m/5m/15m/1H intervals belong to the legacy trade workspace.
- `tests/member-koin-ui.test.mjs` verifies the canonical four symbols, placeholder/no feed, no price-based outcome, and the exact approved confirmation disclosure. The disclosure is present in the single preview/confirm sheet and is tested; live market data is not integrated.
- No market source is used by the round outcome engine. Market Reference remains visual-only.

**Decision:** public symbol and API capability is now documented, but market audit remains **NO-GO** because upstream display rights are not proven for all four sources, Biquote has no SLA, the Koin feed is not integrated, the Koin timeframe selector is missing, and BINER's own freshness/fallback behavior is not implemented.


## Run 597 — source rights, freshness and Koin integration revalidation (2026-12-29T07:30:05+07:00 Asia/Jakarta)

- Reopened the exact authority ZIP and verified SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; embedded manifest 64/64.
- Current public Biquote instrument pages report BTCUSDT source `arwenprime.com`, ETHUSDT source `aggr`, XAUUSD source `arwenprime.com`, and EURUSD source `arwenprime.com`. This differs from Run 593's BTCUSDT `aggr` observation. Public page metadata is not a runtime API response; live source remains BELUM DIKETAHUI until captured from `GET /api/{symbol}`.
- Biquote Terms (30 September 2026) allow product display/cache only to the extent Biquote can grant; upstream terms may apply; raw-feed redistribution is prohibited; free service has no SLA. Arwen Prime published terms do not establish a downstream display licence; ScoreCM §8.4 requires prior written consent for republication/distribution; `aggr` is unresolved.
- Twelve Data terms (28 November 2026) require Venture/Enterprise for customer-facing display, Enterprise+ for redistribution, and exchange/non-US approvals; no BINER plan or written rights are evidenced. Binance Spot docs support the five required crypto candle intervals but do not cover XAU/USD or EUR/USD.
- Biquote docs currently specify UTC tick timestamps, quoteAgeSeconds/stale/marketState, strict >5-minute stale 404, 429 Retry-After=60, 503 Retry-After, 1m/5m/15m/30m/1h OHLC, UTC openTime, backfilled bars, and SignalR reconnect/resubscribe/history gap-fill. BINER Koin-specific stale/fallback/retry/reconnect handling remains absent.
- Current main code confirms the legacy `src/market-data.js` path is not the Koin feed; Koin UI remains placeholder-only and has no timeframe selector; Koin engine validates canonical labels and keeps outcome probability separate from market data. Existing UI test protects visual-only behavior.
- Direct REST quote fetch could not be independently verified via the web inspection path; no claim is made about current live API source.
- Production recheck: Worker v89/100%; D1 migration 0028; active Owner/Admin 0; active Member 4; Koin accounts/ledger/rounds/policies/audit/batch rows 0. D1 SELECT-only; rowsWritten=0.
- Audit branch CI #4813 on pre-run head `c9486ebacf411520c5df9762d50f2b22ac289081` succeeded; deployment job skipped.
- Decision: Market Reference NO-GO; overall Gate 0 NO-GO. No production or runtime source change.
- Evidence: `docs/gate0/evidence/run597-market-feed-source-rights-and-freshness-acceptance-20261229.md`.


## Run 605 source-level Market Reference recheck (2026-12-29)

### Observed implementation

- Public ticker endpoint: src/index.js lines 129 and 653–662 calls getLiveMarketSnapshot() and returns source, isLive, stale, updatedAt and markets; failures return marketAvailable=false and an empty markets array.
- Public ticker provider order: Kraken → Binance → CoinGecko. Source: src/market-data.js lines 217–298.
- Required public ticker bases are PAXG, BTC, ETH, BNB, SOL and XRP, plus a synthetic USDT row. Source: src/market-data.js lines 175–184 and 202–298.
- Public ticker cache TTL is 5,000 ms; maximum stale cache age is 60,000 ms. Provider request timeout is 5,000 ms for ticker calls and 7,000 ms for trade snapshots. Source: src/market-data.js line 50 and lines 175–190 and 299–366.
- Provider quote timestamps are not consumed. updatedAt is generated from local fetch time, not the provider's exchange timestamp.
- The separate getLiveTradeMarketData export has a 5-second per-symbol/interval cache, Binance → Kraken fallback and a 60-second stale-cache window. It supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD, not EUR/USD. It is not imported or called by src/index.js.
- Koin Member requires BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. src/ui.js lines 5068 and 5080–5108 currently render em-dash placeholders and messages that the visual feed is unavailable.
- Authenticated UI refresh skips the public market API entirely: src/ui.js line 4065 sets marketTask to a resolved promise when state.user exists. No Koin Member market fetch/cache path was found in the active UI source.
- XAU/USD is not a direct feed symbol in the active public ticker. PAXG is a gold proxy and is not equivalent to XAU/USD. EUR/USD is absent from the provider mappings.
- Outcome engine is independent of market data: src/koin-engine.js lines 187–200 select the server-side profit component and settle from policy outcome; no market price is used as the result source.

### Decision

- Market Reference is visual-only in the Koin Member screens, consistent with BOS's locked product decision.
- Live feed integration for the four required Koin symbols is not implemented in the authenticated Member UI.
- Provider licensing/terms, provider timestamp semantics, symbol mapping for XAU/USD and EUR/USD, stale threshold for the Koin UI, retry/backoff for 429, and loading/missing/stale/disconnected UI states remain BELUM DIKETAHUI or not implemented.
- Gate 0 item 7 remains NO-GO. This is a concrete integration gap, not a reason to change the public pages during Gate 0.

Source links:
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/index.js#L129-L133
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/index.js#L653-L662
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/market-data.js#L175-L318
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/market-data.js#L334-L366
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/ui.js#L4060-L4074
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/ui.js#L5068-L5108
- https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/koin-engine.js#L187-L200



## Run 605 Member/public rendering boundary

The active authenticated Member view is selected in src/ui.js line 5351 and overrides legacy IDR/demo screens with memberKoin* views. The Koin Member home and Arena show Koin-only values and the closed-loop disclosure, but the four Market Reference symbols remain hardcoded unavailable placeholders. Static IDR/DATA CONTOH content is in the unauthenticated public landing/legacy view, not the authenticated Member render path; public pages remain frozen. This is source-level evidence only and does not replace browser smoke/screenshots.



## Run 610 — provider rights and freshness verification (2026-12-29T20:22:46+07:00 Asia/Jakarta)

- Current production Worker `biner` remains v89 / 100% on deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; the downloaded deployed bundle contains Kraken, Binance and CoinGecko endpoints and no Biquote endpoint. D1 remains migration 0028; Koin accounts, ledger, rounds, policies, policy audit, batches and owner_guard all have zero rows. Read-only D1 metadata: `rows_written=0`, `changed_db=false`.
- Main source blobs rechecked: `src/market-data.js` `d6913319fcdf4268022f8ef6cee02b157f24fc43`; `src/index.js` `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`; `src/ui.js` `bb73f7d4692acde9a56854ede8ba950310c8e3b9`; `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`. Legacy feed remains Kraken → Binance → CoinGecko, with 5-second cache/60-second stale fallback; provider quote timestamp is not consumed and `updatedAt` is local fetch time. Koin Member refresh skips `/api/market`; Home/Arena still render the four quote placeholders and no Koin chart timeframe selector. Koin outcome code remains market-independent.
- Current Biquote public instrument pages now label all four canonical symbols as sourced from `arwenprime.com`: BTCUSDT, ETHUSDT, XAUUSD and EURUSD. This differs from Run 597's ETHUSDT `aggr` page observation. These are public page labels, not direct API responses; live `source` fields remain **BELUM DIKETAHUI**. Direct REST probes for 4 quote endpoints and 4 30m OHLC endpoints were attempted through web retrieval but returned “URL is not accessible”; this is not evidence of provider outage.
- Biquote docs specify UTC tick timestamps, `source`, `marketState`, `stale`, `quoteAgeSeconds`, strict >5-minute stale 404, 429 Retry-After 60, 503 Retry-After, 1m/5m/15m/30m/1h OHLC, UTC `openTime`, `isOpen`, possible `backfilled` bars, and SignalR resubscribe/history-gap recovery. Its 30 September 2026 terms permit display/cache only to the extent Biquote can grant; raw-feed redistribution/public API exposure/bulk download/sublicensing are prohibited; upstream terms may apply; no SLA is provided.
- Arwen Prime public legal terms describe CFD quotes derived from liquidity providers but do not establish downstream BINER display permission. No written upstream licence is evidenced. Kraken requires prior permission for certain non-personal commercial public market-data use; Binance's 4 December 2026 Market Data Terms require a written enterprise licence for commercial use; CoinGecko paid plans support customer-facing display with attribution but its API Terms prohibit use to promote gambling (applicability to this non-cash simulation is BELUM DIKETAHUI); Twelve Data external display requires an appropriate paid tier/add-on or written agreement plus exchange approvals. No BINER-specific plan/permission is evidenced.
- **Decision: NO-GO**. Provider rights, current direct runtime source/freshness, Koin feed integration, app stale threshold/fallback, closed/missing/disconnect/retry states and exact 20 OHLC acceptance remain incomplete. Evidence: `evidence/run610-market-reference-provider-rights-and-freshness-verification-20261229.md`.

## Run 611 — direct runtime and rights recheck (2026-12-29T21:25:19+07:00 Asia/Jakarta)

- Reopened exact authority ZIP; SHA-256 matched `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64 PASS.
- Current Biquote API docs confirm UTC tick timestamp/source/stale/quoteAgeSeconds, strict >5-minute stale 404 with `allowStale=false`, closed-market state, 1m/5m/15m/30m/1h OHLC, 429 Retry-After=60 and 503 Retry-After. Terms dated 30 September 2026 allow in-product display/cache only to the extent Biquote can grant, state upstream terms may apply, prohibit raw-feed redistribution, and provide no SLA or source-change notice guarantee. Official references: https://api.biquote.io/docs/ and https://api.biquote.io/terms.html.
- Direct current quote probes for all four symbols were blocked before HTTP: web retrieval reported URL inaccessible and container DNS could not resolve `biquote.io` / `api.biquote.io`. The first 10/20 OHLC probes failed with the same resolver error; remaining 10 were not claimed as tested. This is an inspection-path limitation, not a provider outage.
- Current main source rechecked at HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`: `src/ui.js` still renders the four Koin placeholders and authenticated refresh skips `/api/market`; `src/market-data.js` is the separate legacy Kraken/Binance/CoinGecko path; `src/koin-engine.js` remains market-independent.
- Biquote docs examples name Arwen Prime, but no current per-symbol live response or written upstream display permission for BINER was captured. Runtime source/quote age and upstream rights remain **BELUM DIKETAHUI**.
- **Decision remains NO-GO**: direct runtime quote/OHLC evidence, upstream rights, and Koin-specific feed/freshness/failure-state acceptance are unresolved. Evidence: `evidence/run611-market-runtime-quote-and-upstream-entitlement-recheck-20261229.md`.

## Run 615 — Biquote terms and candidate catalog recheck (2026-12-29T22:41:00+07:00 Asia/Jakarta)

- Current-main production feed acceptance remains BELUM DIKETAHUI; `src/config/catalog.js` and `src/member-market.js` are candidate-only files on PR #166, not production-main evidence.
- PR #166 candidate catalog contains 12 symbols: XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, LTCUSD. It defines six intervals (1m, 5m, 15m, 30m, 1h, 4h); 5m is disabled for all 12 symbols. It also configures USD/IDR display FX. This does not match the locked four symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and five timeframes 1m/5m/15m/30m/1H.
- Candidate market code sets 5s cache, 5s fresh threshold, 60s visual-stale threshold and 7s request timeout. These settings are not deployed.
- Official Biquote API docs describe public REST/SignalR, timestamp/source fields, batching and a 15,000 requests/minute/IP limit. Its Terms permit product display only to the extent upstream rights can be granted; raw-feed redistribution is prohibited, data is indicative and service has no SLA. Upstream rights for each required symbol remain unproven.
- Direct live quote JSON was not retrievable through the web reader in this run; per-symbol source/timestamp/freshness remains BELUM DIKETAHUI.
- PR #166 also contains active Dipay Top Up, `IDR_PER_KOIN=100`, `TOPUP_CREDIT` and migration 0041; this is outside the active product authority and must not be merged.

References: https://api.biquote.io/docs/ ; https://api.biquote.io/terms.html . Full evidence: `docs/gate0/evidence/run615-exact-head-ci-and-release-blocker-recheck-20261229.md`.

## Run 616 — exact candidate source-contract recheck (2026-12-29T23:22:09+07:00 Asia/Jakarta)

- PR #166 exact head `751a151698a41249cdaf70857fc587ecd49a476d` source confirms `src/config/catalog.js:7-70` still defines a 12-symbol catalog and USD/IDR reference FX fields. This is candidate-only, not production evidence, and does not match the locked four symbols BTC/USDT, ETH/USDT, XAU/USD and EUR/USD with 1m/5m/15m/30m/1H visual references.
- The same candidate includes active Dipay Top Up and `IDR_PER_KOIN=100`; this conflicts with the current non-cash/no-conversion/no-Top-Up authority and is not approved for merge.
- Production Market Reference live feed/source/freshness and upstream usage rights remain NO-GO / BELUM DIKETAHUI. No candidate feed or catalog was deployed.
- Full exact source paths/line evidence: `docs/gate0/evidence/run616-exact-head-ci-owner-custody-and-protected-release-gate-20261229.md`.


## Run 618 current-main and deployed-feed recheck — 2026-12-30T01:30:09+07:00

- Re-read current main at `242fe22363af465aa926dbb27acfd1e89f68d711` and confirmed active production Worker remains v89 at 100%.
- Koin Home/Arena still list the four approved symbols, but quote values are placeholders and the Koin UI does not call the generic `/api/market` endpoint.
- The generic market module remains a separate legacy feed: Kraken/Binance/CoinGecko; PAXG/BTC/ETH/BNB/SOL/XRP plus USDT; PAXG proxy for gold; no direct EUR/USD or XAU/USD mapping; no 30m chart interval.
- Cache behavior: ticker TTL 5s / max stale 60s; chart TTL 5s / max stale 60s; ticker timeout 5s; chart timeout 7s. `updatedAt` is server fetch time, not verified provider event time.
- `src/koin-engine.js` accepts the four canonical symbols and selects outcome using server-side probability; it does not import market-data code. Source-level outcome isolation remains PASS.
- Production D1 migration 0028 still constrains `koin_rounds.symbol` to legacy `.vxc` values. Migration 0030 canonical symbol support is not live, so main-source API and production D1 are not in parity.
- No Koin market feed was integrated. Exact provider entitlement, external display/redistribution rights, direct XAU/USD and EUR/USD live response, timestamp freshness and rate-limit behavior remain BELUM DIKETAHUI.

**Gate 0:** NO-GO. Evidence: `docs/gate0/evidence/run618-market-reference-live-schema-release-guard-20261230.md`.


## Run 618 official provider licensing recheck — 2026-12-30

Official Twelve Data pages were rechecked on this run:
- Individual plans (Basic/Grow/Pro/Ultra) are licensed for personal/internal use. Display to customers, app/site users or the public requires a business plan: https://twelvedata.com/pricing
- Venture and Enterprise permit external display; Enterprise+ permits redistribution. Twelve Data defines external use as serving people outside the company and requires attribution near externally displayed data: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- Terms restrict display to third parties unless expressly permitted by the subscription tier, add-on or separate written agreement; redistribution requires explicit authorization: https://twelvedata.com/terms
- Business pricing states non-US market data requires additional commercial approval and redistribution needs a separate agreement: https://twelvedata.com/pricing-business

Assessment: Member-facing BINER quotes are external display. No qualifying Twelve Data business entitlement, exchange approval, add-on, attribution configuration or redistribution agreement is evidenced. Provider rights remain BELUM DIKETAHUI; no API key, provider, source code or Worker configuration was changed. Market acceptance remains NO-GO.


## Run 620 — current source and provider-rights recheck

- Current main `src/market-data.js` still maps Kraken/Binance/CoinGecko data for PAXG, BTC, ETH, BNB, SOL, XRP and USDT. The current implementation does not satisfy the approved four-symbol set (BTC/USDT, ETH/USDT, direct XAU/USD, EUR/USD) and complete 1m/5m/15m/30m/1H interval contract.
- Biquote's published terms, last updated 30 September 2026, permit product display but only to the extent Biquote can grant the rights; underlying third-party source terms may also apply. Raw-feed resale/redistribution is prohibited and no SLA is provided. Terms: https://api.biquote.io/terms.html
- Biquote API documentation lists direct EURUSD/XAUUSD/BTCUSD/ETHUSD symbols and OHLC intervals 1m, 5m, 15m, 30m and 1h, but describes the prices as indicative and not exchange-official: https://api.biquote.io/docs/
- Twelve Data individual plans are internal-use only; external user-facing display requires a business plan, with separate redistribution rights and additional approval for non-US data: https://twelvedata.com/pricing and https://twelvedata.com/pricing-business
- No provider, source entitlement, upstream rights, freshness threshold or live fallback has been accepted. No provider key or production configuration was changed.
- Gate 0 Market Reference remains NO-GO. Full evidence: `docs/gate0/evidence/run620-exact-head-ci-d1-production-owner-custody-recheck-20261230.md`.

## Run 624 — provider rights, exact symbol pages, freshness and 20-endpoint acceptance (2026-12-30T07:26:49+07:00 Asia/Jakarta)

- Authority ZIP reopened at the exact Library path; filename and SHA-256 match `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS.
- Current main remains `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch before this run was `75bc80ec1dd7b3a57810e159ecc2656502e0a85d`. Production Worker is v89/100% (version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`); D1 `biner-db` remains at migration 0028, 24 application tables. D1 reads were SELECT-only, `rows_written=0`, `changed_db=false`.
- Re-read current-main source blobs: `src/market-data.js` `d6913319fcdf4268022f8ef6cee02b157f24fc43`, `src/ui.js` `bb73f7d4692acde9a56854ede8ba950310c8e3b9`, `src/index.js` `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`, `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- Current Koin Member still does not consume market data: authenticated `refresh()` skips `/api/market`; Home/Arena render the four required symbols with placeholders. The separate legacy public feed remains Kraken → Binance → CoinGecko, maps PAXG/BTC/ETH/BNB/SOL/XRP, has no direct XAU/USD or EUR/USD mapping and no `30m` interval. Legacy cache is 5s with up to 60s stale fallback; `updatedAt` is local fetch time rather than provider event time.
- The deployed v89 Worker bundle was inspected from Cloudflare version content and still contains legacy `.vxc` identifiers. It does not contain the canonical Koin strings `BTC/USDT`, `ETH/USDT`, or `XAU/USD`; the production UI/feed remains on the legacy deployed version.
- Biquote public instrument pages expose the four requested identifiers: BTCUSDT, ETHUSDT, XAUUSD and EURUSD. ETHUSDT, XAUUSD and EURUSD pages identify `arwenprime.com` as source. Public pages establish symbol labels, not the current `/api/active` response or 20 per-symbol OHLC responses.
- Biquote docs specify UTC `timestamp`, `source`, `marketState`, `stale`, `quoteAgeSeconds`, `lastQuoteAt`; `allowStale=false` returns 404 after a quote is older than five minutes; closed markets can return the last known quote with `marketState=closed`; 429 includes `Retry-After: 60`; 503 includes `Retry-After`; OHLC supports `1m`, `5m`, `15m`, `30m`, `1h`, UTC `openTime`, `isOpen`, and optional `backfilled`. SignalR has no sequence numbers; reconnect requires resubscription and history gap filling.
- Biquote Terms (last updated 30 September 2026) permit display/cache within a product only to the extent Biquote can grant rights; prohibit raw-feed redistribution/public API/bulk downloads/sublicensing; state that upstream third-party terms may apply; prices are indicative; no SLA or advance change notice is provided. Biquote public pages identify Arwen Prime as source; Arwen Prime's 16 October 2026 public legal terms describe liquidity-provider CFD quotes and OTC instruments but do not establish a downstream BINER display licence.
- Provider-rights checks: Kraken requires prior permission for certain non-personal commercial market-data use; Binance's 4 December 2026 terms are non-commercial CC BY-NC-SA 4.0 and require a separate written enterprise licence for commercial utilization; CoinGecko's 5 September 2025 API Terms prohibit use for or to promote gambling, with application of that clause to BINER's non-cash simulation still BELUM DIKETAHUI; Twelve Data is not in current main and requires qualifying business entitlement for external display.
- Direct strict tick probes for all four symbols and all 20 symbol/timeframe OHLC combinations were attempted. Web retrieval returned `URL is not accessible`; container curl failed DNS before HTTP. This is an execution-network limitation, not a provider outage. No live JSON, source field, quote timestamp, quote age, or 20/20 result is claimed.
- PR #166 remains open/Draft/unmerged. Its candidate catalog has 12 symbols, `is5mEnabled=false` across rows, USD/IDR FX reference and `INTERNAL_NOMINAL_PER_COIN_IDR=100`; it is not approved and conflicts with the locked four-symbol/five-timeframe/no-Koin-FX contract.
- **Run 624 decision: NO-GO.** Public symbol identifiers and documented API schema/intervals are a partial technical fit, but direct live responses, all 20 OHLC combinations, upstream rights, app-level freshness threshold and Member failure/fallback states remain unverified or unimplemented. Outcome source-level isolation remains PASS.
- Full evidence: `docs/gate0/evidence/run624-market-reference-provider-rights-freshness-acceptance-20261230.md`.

## Run 625 — direct Market Reference endpoint acceptance and source reconciliation (2026-12-30T08:28:13+07:00)

### Provider API probe

- Official Biquote documentation is hosted at https://api.biquote.io/docs/ but declares the REST base URL as https://biquote.io. Run 624's direct attempts used the documentation host as API host; this run corrected the base URL and executed the probe from the existing repository's isolated GitHub Actions runner.
- Added scripts/gate0-market-reference-probe.mjs and .github/workflows/gate0-market-reference-probe.yml on audit/gate0-v11. The workflow performs GET-only requests, uses no secrets and has no Cloudflare permissions.
- Workflow run 52654721346 (Gate0 market-reference read-only probe #1), job 162948282426: SUCCESS. Artifact ID 18199808403; artifact ZIP SHA-256 ae19cd7eb75c090d83e726a5d1b4b057641d122bd78d0895ee854484e6013d9e. Probe timestamp 2026-12-30T01:28:13.120Z.
- 32 GET requests completed with 32 HTTP 200 responses and zero network errors: 6 catalogue/metadata, 6 strict tick (4 required + BTCUSD/ETHUSD diagnostics), and 20 OHLC (4 required symbols × 5 intervals).
- Exact required symbol metadata is present for BTCUSDT, ETHUSDT, XAUUSD and EURUSD. The live catalogue reports BTC/USDT and ETH/USDT, not a USD substitution.
- Strict latest-tick acceptance: 4/4. Each response matched the requested symbol, included UTC timestamp/source, marketState=open, stale=false and quoteAgeSeconds 0–1.
- OHLC acceptance: 20/20. Each required symbol returned non-empty bars for 1m, 5m, 15m, 30m and 1h. Each response matched symbol/interval and included UTC openTime; the first bar was the current open bar. Price values were not retained.
- The provider reports source arwenprime.com for all four required symbols. This is a technical data-source observation, not evidence of downstream licensing.

### Current-main integration and outcome separation

- src/ui.js lines 5060–5114: Member Koin Home/Arena/All Symbols render the exact four-symbol catalogue but still show feed/chart placeholders. No Koin-page market fetch is present in these renderers.
- src/ui.js line 5351: the Member user-area route allowlist excludes trade and legacy-trade. The older trade prototype at src/ui.js lines 3996–4014 contains IDR/Rp and DATA CONTOH strings, but those routes are not in the Member allowlist and are reset to Home for a Member user.
- src/index.js lines 3, 130 and 653: generic GET /api/market calls getLiveMarketSnapshot. src/market-data.js lines 183 and 299–338 implement a separate legacy feed based on PAXG, BTC, ETH, BNB, SOL and XRP through Binance, Kraken and CoinGecko. This is not the required four-symbol Koin reference feed and does not supply the Koin UI placeholders.
- src/koin-engine.js lines 163–190 and 200–260: settlement uses server-side planned_outcome and random win-profit; allowed symbols are validated separately. No market price is read by the Koin outcome path. Market Reference remains visual-only at source level.

### Freshness, failure states and rights

- Biquote docs specify allowStale=false returns 404 once a quote is more than five minutes old; tick responses expose timestamp, source, marketState, stale and quoteAgeSeconds. HTTP 429 includes Retry-After (documented 60 seconds); HTTP 503 includes Retry-After. SignalR has no sequence numbers; reconnect requires resubscription and history gap-fill.
- The provider's five-minute strict stale cutoff is documented, but BINER's application-level stale threshold, retry/backoff, reconnect state, loading/missing/stale/closed/disconnected/error/fallback UI and accepted behavior are still BELUM DIKETAHUI / not implemented in Koin Member.
- Biquote Terms of Use (last updated 30 September 2026) allow use and display inside products, including authenticated and paying users, only to the extent Biquote can grant those rights. They prohibit raw-feed redistribution and state third-party source terms may also apply; data is indicative and there is no SLA.
- All four live symbol responses identify arwenprime.com as source. Arwen Prime legal terms (last updated 16 October 2026) say prices are derived from liquidity-provider quotes and its CFD offering is OTC. No written downstream display grant covering BINER is evidenced. Upstream rights remain BELUM DIKETAHUI.
- Market Reference technical endpoint acceptance is PASS, but provider-rights and Koin UI integration/failure-state acceptance remain NO-GO. No provider was integrated into production and no source runtime behavior was changed.

Sources:
- https://api.biquote.io/docs/
- https://biquote.io/terms.html
- https://arwenprime.com/en/legal/
- Main source commit 242fe22363af465aa926dbb27acfd1e89f68d711.

## Run 626 — Biquote upstream rights and Koin Member feed acceptance (2026-12-30T09:27:34+07:00 Asia/Jakarta)

- Rechecked the exact authority ZIP: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64 PASS.
- Refined the Biquote rights finding. Its 30 September 2026 Terms expressly permit commercial/non-commercial in-product use, display to authenticated/paying users and caching within a product. This permission is limited to the rights Biquote can grant; upstream source terms may also apply. Raw-feed redistribution through the consumer's own public API or bulk download is prohibited. The free service has no SLA, no uptime guarantee and no advance source-change notice. Attribution is appreciated but not required. Source: https://api.biquote.io/terms.html.
- Biquote API docs currently identify Arwen Prime as source in the tick response example and list tick metadata, strict five-minute stale handling, closed-market status, 429 Retry-After, 503 retry guidance, 1m/5m/15m/30m/1h OHLC, UTC openTime, open bars, backfill caveats and SignalR reconnect gap-fill. Source: https://api.biquote.io/docs/.
- Arwen Prime public legal documents (Terms last updated 16 October 2026) say prices are derived from liquidity-provider quotes and may differ from other venues. No public explicit third-party display/redistribution grant for Biquote or BINER was found. This does not prove a private upstream licence is absent; upstream rights remain **BELUM DIKETAHUI**. Source: https://arwenprime.com/en/legal/.
- Run 625's successful 32-request probe remains valid: 4/4 strict ticks and 20/20 OHLC; all four required symbols' source metadata was arwenprime.com. Probe run: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52654721346.
- Current-main Koin UI still renders four quote placeholders and a chart placeholder. `loadMemberKoinData()` fetches Koin policy/account/rounds/optional ledger only and does not call `/api/market`. The generic route is legacy and not consumed by Koin Member. `member-koin-ui.test.mjs` explicitly expects Koin pages not to call production APIs and the placeholder to remain. Legacy market fallback tests do not prove Koin feed acceptance.
- Current `src/koin-engine.js` remains independent of `src/market-data.js`; outcome does not consume market prices.
- **Decision:** Biquote's own product-display permission = PARTIAL (limited by upstream rights); Arwen Prime upstream rights = NO-GO; Koin UI integration and failure-state acceptance = NO-GO. No provider integration or source change was made.
- Current Cloudflare D1 recheck: production migration 0028; Owner/owner_guard=0; active Admin=0; 4 ACTIVE and 11 CLOSED Members; Koin account/ledger/round/policy/audit/batch rows all 0; auth_epoch and admin_user_assignments absent; only batch no-delete trigger exists, no INSERT/UPDATE retirement guard. All SQL SELECT-only, rows_written=0, changed_db=false.
- Latest audit-branch Biner CI 52655342905 SUCCESS on HEAD 098c5ac; restore workflow 52655342895 SKIPPED. PR #60 remains OPEN/DRAFT. Worker v89 remains at 100% traffic.
- Evidence: `docs/gate0/evidence/run626-biquote-upstream-rights-and-koin-market-ui-acceptance-20261230.md`.

**Gate 0 remains NO-GO.** No production or public/auth resources were changed.

### Run 626 provider-terms snapshot automation addendum

- Audit-only probe now hashes the public Biquote Terms and Arwen Prime Legal Documents pages and records clause flags without retaining the full legal-page body or quote prices.
- Final terms-probe run `52663483818` SUCCESS on HEAD `7fdd2e8b43e1762d6e0b222b2f16078f134c4ee6`: 34 GET requests, 4/4 strict ticks, 20/20 OHLC, both legal pages HTTP 200, zero network errors.
- Biquote terms snapshot SHA-256 `f52ca14432d36bd7d201840310203258bcadbac7f56137c2279ebb48fd0784ea`; product use, authenticated display, upstream-rights limitation, original-source terms, raw-feed redistribution prohibition, no-SLA and source-change-without-notice checks all matched.
- Arwen Prime legal-page snapshot SHA-256 `25dc4eb1bb71e561ca34675ca79d5aa541adee365d86fe2b98ec8c1aee51ee3e`; liquidity-provider quote source matched; no explicit external market-data display grant clause was found in the public legal page. This does not prove a private licence is absent.
- Artifact `18205260246`, SHA-256 `9a6b6969dd2024da255e4e438ffed8989678eb67fe4f601c3dd1a3dc527355d4`.
- **Decision unchanged:** provider API technical coverage PASS; Biquote in-product permission PARTIAL; upstream rights NO-GO; Koin UI feed and failure states NO-GO.

## Run 627 — official terms and Koin UI recheck

- Biquote Terms (2026-09-30) permit in-product display to authenticated users and caching only within rights Biquote can grant; upstream terms may apply. Raw-feed redistribution/public API exposure is prohibited; free service has no SLA.
- Arwen Prime Terms (2026-10-16) say prices derive from liquidity-provider quotes. No explicit downstream display/redistribution grant for BINER/Biquote was found in public legal documents; private licence remains BELUM DIKETAHUI.
- Latest probe 52663483818: 34/34 HTTP 200, 4/4 strict ticks, 20/20 OHLC, 2/2 legal pages, 0 network errors; all four sources identify arwenprime.com.
- Current-main Koin screens remain placeholders and do not call the legacy market endpoint. Koin-specific stale/closed/disconnect/retry/fallback UI acceptance remains NO-GO; outcome isolation remains PASS at source level.
- Evidence: docs/gate0/evidence/run627-current-main-production-migration-parity-owner-review-market-rights-20261230.md.


## Run 628 Koin Market Reference source map — 2026-12-30

- Candidate `src/ui.js:4908–4915` shows `loadMemberKoinData()` requests only `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds?status=all`, and optionally `/api/koin/ledger?limit=100`. It does not call the market API.
- `src/ui.js:5074–5081` renders the four required symbols as dashes with “Feed visual belum tersedia”. `src/ui.js:5091–5102` renders Arena quote/chart placeholders; `src/ui.js:5106–5114` renders all-symbol rows with placeholder dashes. No Koin market timeframe control is present.
- The existing `/api/market?symbol=…&interval=…` call at `src/ui.js:3844` is used by the legacy trade page, not the Koin Member path.
- Candidate `src/market-data.js:1–4` supports intervals 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; 30m is absent. `src/market-data.js:175–183,299–332` shows a 5-second ticker cache, 60-second maximum stale fallback, provider order Kraken → Binance → CoinGecko, and required bases PAXG/BTC/ETH/BNB/SOL/XRP. `src/market-data.js:334–340` limits the trade endpoint to PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; GOLD is a PAXG proxy, not a verified XAU/USD quote. EUR/USD is not supported.
- `tests/member-koin-ui.test.mjs:58–102` confirms the four canonical labels but also asserts “Market Reference belum tersedia” and that the modal does not call an API. Generic provider fallback tests do not prove Koin-specific integration or failure-state acceptance.
- Therefore the required Koin symbols/timeframes are currently UI placeholders, not live Koin Market Reference. Upstream display rights and Koin loading/missing/stale/disconnected/rate-limit/reconnect behavior remain NO-GO.
- Evidence: `docs/gate0/evidence/run628-migration-owner-release-parity-20261230.md`.


## Run 628 public provider/license check — 2026-12-30

### Biquote candidate

- Current API docs: https://api.biquote.io/docs/ (checked 2026-12-30). Read endpoints are unauthenticated with open CORS; batch latest quotes use `/api/latest`; OHLC supports 1m/5m/15m/30m/1h. Tick payload exposes `timestamp`, `marketState`, `stale`, `quoteAgeSeconds`; `allowStale=false` returns 404 when a quote is older than five minutes; 429 and 503 include Retry-After handling. Docs examples name BTCUSD, XAUUSD and EURUSD; exact BTCUSDT/ETHUSDT symbol availability was not verified.
- Biquote Terms of Use, last updated 30 September 2026: in-product display and caching are permitted subject to rights Biquote can grant; raw-feed resale/redistribution is prohibited; upstream source terms may also apply; no SLA and sources/instruments may change without notice. Visible attribution is appreciated, not mandatory. https://api.biquote.io/terms.html
- Biquote's example quote payload identifies `arwenprime.com` as the source for EURUSD; the symbol catalogue also identifies XAUUSD as Arwen Prime sourced. Arwen Prime's legal terms (last updated 16 October 2026) describe liquidity-provider quotes but do not provide an explicit downstream market-data display licence in the reviewed text. https://arwenprime.com/en/legal/

### Existing code provider restrictions

- Binance's API Market Data Terms, version 1.0 last updated 4 December 2026, grant CC BY-NC-SA 4.0 non-commercial use only; any commercial use requires a separate written enterprise data licence. https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- Kraken's API guide says prior permission is required for certain uses, including non-personal commercial use of data from public endpoints; contact marketdata@kraken.com. https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- CoinGecko's current licensing guidance says customer-facing commercial display requires a paid plan and prominent attribution; free Demo/keyless API does not include commercial rights. https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses

**Gate 0 finding:** the product's closed-loop/non-cash decision does not by itself establish whether the service is commercial for upstream licensing purposes. That classification is BELUM DIKETAHUI. Existing code uses Kraken/Binance/CoinGecko without a documented BINER-specific licence/permission record. Biquote is a plausible technical source for XAUUSD/EURUSD/timeframes, but its upstream rights are conditional and BTCUSDT/ETHUSDT mapping remains unverified. Market Reference provider rights are therefore NO-GO pending documented applicable permissions and attribution plan.


### Run 628 API route behavior

- `src/index.js:710–717`: query variants `GET /api/market?symbol=…` and `?rates=…` are classified as legacy financial routes and return 410 `LEGACY_FEATURE_DISABLED`.
- `src/index.js:785–793`: plain `GET /api/market` returns the generic `getLiveMarketSnapshot()` payload, with no Koin-specific mapping.
- `src/ui.js:3844` uses the disabled query variant only on legacy trade pages; Koin's `loadMemberKoinData()` does not call the market endpoint.
- This confirms there is no active Koin Market Reference endpoint integration in the candidate source.


## Run 629 — exact symbols, OHLC and provider-rights recheck (2026-12-30, 12:27:49 WIB)

- Audit-only probe script now validates exact symbol metadata and BTCUSDT/ETHUSDT entries in the crypto catalogue, in addition to strict ticks and all 20 OHLC combinations. Commit: `143191262afdc5da2dd39f1ea7347a928e834c35`.
- [Market probe workflow #5](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52686864519) SUCCESS: 34/34 HTTP 200, 0 network errors; metadata 4/4; BTCUSDT/ETHUSDT crypto catalogue 2/2; strict ticks 4/4; OHLC 20/20 for 1m, 5m, 15m, 30m and 1h.
- All four exact symbol metadata/tick sources identify `arwenprime.com`. Tick age at probe time was 0–2 seconds and every strict tick was `stale=false`.
- New public catalogue evidence: Biquote lists BTCUSDT and ETHUSDT. Arwen Prime's public Markets page lists BTCUSD/ETHUSD, not those USDT aliases, while it lists XAUUSD/EURUSD. The upstream instrument alias relationship remains BELUM DIKETAHUI.
- Biquote Terms allow in-product display only within rights Biquote can grant; original-source terms may apply; raw-feed redistribution is prohibited; no SLA. Arwen Prime's public legal page says quotes derive from liquidity providers and contains no explicit external market-data display grant in the reviewed text. Private permission remains BELUM DIKETAHUI.
- Main source re-read at `242fe22363af465aa926dbb27acfd1e89f68d711`: Koin Member still does not call a market API; UI placeholders and no timeframe/failure-state wiring remain. Legacy `src/market-data.js` is not a valid direct implementation of the four-symbol/five-timeframe contract. `src/koin-engine.js` remains market-independent.
- Market technical provider coverage is now PASS for the sampled probe, but provider-rights and Koin UI/failure-state acceptance remain NO-GO. Gate 0 remains NO-GO.
- Production D1 recheck: migration 0028; stake cap 100,000 Koin; no Owner/owner_guard rows; Koin tables empty; batch INSERT/UPDATE guards absent. All SQL SELECT-only, `rows_written=0`, `changed_db=false`.
- No production or public/auth resource was changed. Full evidence: [Run 629](https://github.com/aryaandrayugabali01-hue/bin/blob/audit/gate0-v11/docs/gate0/evidence/run629-market-reference-symbols-rights-20261230.md).

## Run 630 — current official market-data rights recheck (2026-12-30T13:30:57+07:00 Asia/Jakarta)

- Biquote Terms of Use (last updated 30 September 2026) allow use/display inside a product only to the extent Biquote can grant the rights; original-source terms may apply. Raw-feed redistribution is prohibited and the free service has no SLA. Source: https://api.biquote.io/terms.html
- Arwen Prime's Terms & Conditions (last updated 16 October 2026) say prices derive from liquidity-provider quotes. The reviewed public legal text does not grant downstream market-data display rights to BINER; any private permission remains BELUM DIKETAHUI. Source: https://arwenprime.com/en/legal/
- Twelve Data's current guidance explicitly classifies user-facing app/client-portal charts as external display and requires a Venture or Enterprise business plan. Its free Basic plan is for evaluation/internal non-display use and is not licensed for commercial use; non-US market data requires additional approval. No BINER plan, exchange approval or written entitlement is evidenced. Sources: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data and https://twelvedata.com/pricing-business
- Run 629 technical probe remains valid as a sampled endpoint result: 34/34 HTTP 200, metadata 4/4, strict ticks 4/4 and OHLC 20/20. It does not prove upstream rights or long-term availability.
- Current-main Koin UI still renders quote/chart placeholders and `loadMemberKoinData()` does not call a market endpoint. The generic legacy market module is not a substitute for the exact four-symbol/five-timeframe Koin feed.
- Provider rights, source alias permission and Koin-specific failure-state recovery remain BELUM DIKETAHUI / NO-GO. Market Reference remains visual-only and isolated from outcome selection.

## Run 635B - current-main Market Reference provider and Member connection audit

**Current-main source evidence**
- src/market-data.js:46-53 uses fetch with no-store and a 7-second timeout for candle/order-book/ticker calls; src/market-data.js:175-176 sets ticker cache TTL to 5 seconds and maximum stale age to 60 seconds.
- src/market-data.js:217-297 implements Kraken -> Binance -> CoinGecko fallback for ticker snapshots. src/market-data.js:299-332 returns a cached snapshot as stale up to 60 seconds, then throws MARKET_DATA_UNAVAILABLE (503). src/market-data.js:334 onward implements the legacy chart/order-book feed with Binance -> Kraken fallback and a 60-second stale cache.
- Timestamps are generated locally at fetch time (updatedAt); provider event timestamps are not preserved or checked for age. The cache is per Worker isolate/globalThis, not a distributed cross-isolate rate limiter.
- src/index.js:581-615 disables /api/market?symbol=... and /api/market?rates=... as LEGACY_FEATURE_DISABLED (410). GET /api/market without those query parameters calls getLiveMarketSnapshot; on provider failure it returns HTTP 200 with marketAvailable=false, isLive=false, empty markets and updatedAt=null.
- src/ui.js:4063-4077 skips /api/market fetching whenever a user is logged in. The Member Koin UI at src/ui.js:5060-5115 renders BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as placeholders ("Feed visual belum tersedia" / "Market Reference belum tersedia"); the chart is a placeholder. The duration controls 15s/30s/45s/60s/5m are round durations, not market chart timeframes. No Koin market-data hook or Koin-specific market endpoint is connected.
- Legacy provider mapping is not the required Koin set: it supplies PAXG, BTC, ETH, BNB, SOL, XRP and USDT; GOLD maps to PAXG proxy, not XAU/USD; EUR/USD is absent. Legacy chart intervals include 1m, 5m, 15m and 1H but not 30m.
- The Koin engine is separate from src/market-data.js; Koin round outcome selection is policy-driven and does not read market prices. The Member disclosure explicitly says Market Reference is visual only.

**Provider failure and rate-limit findings**
- Provider HTTP failures are treated as generic errors and cause fallback to the next provider. No explicit Retry-After handling, exponential backoff, or distributed request limiter is present. A missing/invalid provider response is rejected by payload validation; no cache yields MARKET_DATA_UNAVAILABLE. No WebSocket connection/reconnect state exists in the Member Koin UI because that UI has no feed connection.
- Kraken's current public REST market-data guidance says public calls at 1 request/second or less generally remain within rate limits; calls above that can be throttled. Binance documents HTTP 429, HTTP 418 and Retry-After, and requires clients to back off. The current source does not explicitly honour Retry-After.
- CoinGecko's current licensing guidance says the free Demo/keyless plan is for testing/exploration and does not grant commercial rights; paid self-serve plans grant commercial use with prominent attribution and a hyperlink. The legacy fallback calls the keyless API and the current legacy UI has no CoinGecko attribution. This fallback must not be reused for commercial Member display without an eligible paid license and required attribution.
- Kraken/Binance public endpoint access is documented, but the exact commercial display/redistribution rights applicable to BINER are not established in the repository evidence. Mark rights BELUM DIKETAHUI.

**Decision:** PARTIAL / NO-GO for Member Market Reference integration. The current Member screen is correctly visual-only but the requested live reference is not connected; required symbols/timeframes are incomplete in the legacy provider; provider timestamp freshness and rate-limit backoff are not adequate for a new Member feed; provider display rights need confirmation. No market price is used to determine Koin outcomes.

## Run 635C - fresh official provider-rights recheck

- Binance API Market Data Terms v1.0 (last updated 4 December 2026) place datasets under CC BY-NC-SA 4.0, expressly exclude commercial licensing, prohibit commercial exploitation of derived real-time/historical feeds and require a separate written enterprise data licence for commercial use. No BINER licence is evidenced. Source: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- Kraken API Center Notices require prior permission for certain uses, including non-personal commercial use of data from public endpoints such as market data. No permission record is present. Source: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- CoinGecko's current licensing article confirms that the free Demo/keyless API does not include commercial rights; paid plans include standard commercial rights but public display requires prominent attribution and a link. Source: https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses
- Prior Run 629 Biquote probe remains a technical candidate only: 34/34 HTTP 200 and all 20 OHLC combinations passed, but Biquote terms grant in-product display only to the extent it can grant the underlying rights, prohibit raw-feed redistribution and provide no SLA. BTCUSDT/ETHUSDT upstream alias permission remains BELUM DIKETAHUI. Source: https://api.biquote.io/terms.html
- Prior Run 630 Twelve Data rights check remains valid: user-facing app/client-portal charts require Venture or Enterprise; no BINER entitlement is evidenced. Source: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- New source check: src/ui.js:4146 renders legacy public ticker prices but no provider attribution string was found in the public ticker component. This is a public-page compliance risk if the fallback provider is used; the public page remains frozen and was not changed.
- Commercial status of a closed-loop, non-cash product is not established by the Koin product rule alone. Treat upstream licensing as required until the intended service use is legally classified. No provider is cleared for the Member feed.

**Updated decision:** provider rights are not cleared. Binance commercial use requires a written enterprise data licence; Kraken requires prior permission for non-personal commercial public-data use; CoinGecko Demo/keyless is not commercial; Biquote and Twelve Data require upstream/plan rights checks. The Member feed remains disconnected and visual-only. Gate 0 remains NO-GO.


## Run 638 — current official market-data rights recheck (2026-12-30)

- Binance API Market Data Terms v1.0, last updated 2026-12-04, state that commercial utilization requires a separate written enterprise data licence: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- Binance's official FAQ, dated 2026-12-21, clarifies that free public access does not grant unrestricted display or redistribution and commercial customer display requires an enterprise licence: https://github.com/binance/binance-public-data/blob/master/FAQ.md
- No BINER licence/permission record is evidenced. Because the commercial classification of this exact closed-loop customer-facing use is not established, Binance is not cleared for the Member feed. Market Reference remains visual-only and cannot affect outcome, payout or Koin value.


## Run 638C — current main source mapping (2026-12-30)

- `src/market-data.js:1-145` implements a separate legacy/public ticker snapshot: 5-second cache TTL, 60-second maximum stale fallback, 5-second per-provider request timeout, sequential providers Kraken → Binance → CoinGecko, and 24-hour ticker fields only.
- Current base-symbol mapping is PAXG, BTC, ETH, BNB, SOL, XRP (plus USDT/USD placeholder). It does not supply the required XAU/USD or EUR/USD symbols and has no requested 1m/5m/15m/30m/1H candle feed.
- `src/index.js:578` exposes the legacy `GET /api/market` path through `getLiveMarketSnapshot()`. `src/ui.js:3800` `loadTradeMarket()` belongs to the legacy trade page and expects price/candles/order-book fields; it is not called by the Member Market Reference surface.
- Member Home is explicitly static: `src/ui.js:4986-5010` hardcodes BTC/USDT, ETH/USDT, XAU/USD, EUR/USD, displays `—` and `Feed visual belum tersedia`, and states that market data does not determine round results. Member Arena declares the same symbols at `src/ui.js:5005+`; no Member market fetch/cache hook is wired there.
- Finding: Member Market Reference is currently visual-only placeholder, consistent with the product contract, but the requested visual feed is not implemented. Provider, symbol mapping, timestamp/freshness, loading/missing/stale/disconnect/rate-limit/error/fallback acceptance for the Member feed remains BELUM DIKETAHUI. The legacy ticker is not evidence that the Member feed is complete.


## Run 638D — deployed v89 Member UI parity

- Active v89 source has no `Market Reference` string, while current main `src/ui.js:4986-5010` contains the static Member Market Reference placeholder. Therefore the deployed Member surface is not at current-main Market Reference UI parity.
- v89's separate legacy ticker source does not prove Member feed support; it has only 24-hour ticker providers and no requested XAU/USD or EUR/USD Member feed. Provider rights remain unresolved.

## Run 638E — deployed symbol contract

- Active v89 source uses `BTCUSD.vxc`, `ETHUSD.vxc`, `XAUUSD.vxc`, `EURUSD.vxc`; no canonical `BTC/USDT`, `ETH/USDT`, `XAU/USD` tokens were found. Production D1 0028 has the same old symbol CHECK.
- Current main Member UI and API use the four canonical visual-reference labels. Migration 0030 expands the round symbol CHECK while preserving old history, but is not live. Current production Worker/D1 therefore cannot be assumed to support the current Member symbol contract.

## Run 638H — Binance source-scope clarification

- Binance's 2026-12-21 FAQ is specifically for Binance Vision archive datasets. It explicitly says public REST/WebSocket API market data is governed by the separate Binance API Market Data Terms (FAQ lines 176–180).
- The API Market Data Terms v1.0 (last updated 2026-12-04) directly cover public API datasets and state that commercial utilization is excluded from the non-commercial grant and requires a separate written enterprise data licence (PDF lines 41–42 and 64–70).
- The FAQ's paper-trading/commercial-simulator examples (lines 209–229) concern Vision dataset use, not a direct legal determination for BINER's API feed. They reinforce that no-real-money simulation is not automatically non-commercial, but BINER's exact classification remains BELUM DIKETAHUI.
- Correct decision: Binance API data is not cleared for BINER customer-facing use until the applicable licence/permission is evidenced or a non-commercial use determination is documented.


## Run 639 — current-main feed and provider-rights recheck (2026-12-30T22:26:05+07:00 Asia/Jakarta)

- Current main `src/market-data.js` at blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` implements a 24-hour ticker snapshot for PAXG, BTC, ETH, BNB, SOL and XRP. Provider order is Kraken, Binance, then CoinGecko; request timeout is 5 seconds, cache TTL 5 seconds, maximum stale cache age 60 seconds. It does not implement the required Member candle/timeframe feed.
- The existing Member Arena in current main `src/ui.js` exposes the required four symbol labels but renders a placeholder chart (“Grafik referensi belum tersedia”). The separate legacy ticker/workspace is not the required Member feed: it uses PAXG/BTC/ETH/BNB/SOL/XRP, 24-hour change data and a different timeframe set; it must not be treated as proof of BTC/USDT, ETH/USDT, XAU/USD, EUR/USD candles at 1m/5m/15m/30m/1H.
- Provider licensing recheck:
  - Binance API Market Data Terms state a non-commercial licence and require a separate written enterprise data licence for commercial use: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf (sections 3.1–3.4).
  - CoinGecko says paid plans include standard commercial rights for customer-facing display with prominent attribution; Demo/free access does not include commercial rights. Current source calls the keyless API; no paid-plan entitlement or attribution evidence is present: https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses and https://www.coingecko.com/en/api_terms.
  - Kraken documents public market-data endpoints and lists a market-data licensing contact; its Global Terms restrict use of Kraken content to the user's own benefit unless prior permission is obtained for other purposes. Customer-facing commercial display permission for BINER is not evidenced: https://docs.kraken.com/exchange/guides/overview and https://www.kraken.com/legal/global-terms.
- No written commercial licence, paid CoinGecko plan, or provider-specific customer-display approval is evidenced in the repository/connected account. Provider rights remain BELUM DIKETAHUI / NO-GO. Do not promote the existing legacy ticker as the new Member Market Reference.
- Market data remains visual only; no market value may influence outcome, payout or Koin value.


### Provider terms dates verified 2026-12-30

- Binance API Market Data Terms v1.0 is last updated 4 December 2026. Sections 3.1–3.4 grant a non-commercial licence and explicitly exclude commercial use absent a separate written enterprise agreement.
- CoinGecko's licensing guidance is last updated 23 November 2026. Paid plans include standard commercial display rights with prominent attribution; Demo/free access does not grant commercial rights for a commercial product.
- Kraken Global Terms are last updated 2 December 2026. Section 8 restricts use of Kraken content to the user's own benefit and directs users to obtain prior permission for other purposes. Kraken's developer support directory separately lists market-data licensing at marketdata@kraken.com.

## Run 645 Koin market runtime recheck — 2026-12-30T23:38:14+07:00

Current main Member home and Arena expose BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as labels only. Quotes remain “—”; the UI says “Feed visual belum tersedia” / “Market Reference belum tersedia”, and the chart is a placeholder. No Koin-specific timeframe selector for 1m, 5m, 15m, 30m or 1H was found. GET /api/market serves the legacy market snapshot path and is not wired into the Koin Arena view. Market prices are not used by the server outcome engine.

Provider entitlement/commercial display rights remain unverified. Market Reference runtime, freshness, stale threshold, reconnect and error-state acceptance remain open. Market Reference is visual-only by authority; it must never determine outcome, payout or Koin value.

## Run 648 Market Reference — live production endpoint, source code and provider rights

### Live production API

- Direct public GET via Cloudflare Browser Rendering: `https://biner.my.id/api/market` returned HTTP 200.
- Response: `source=Kraken`, `isLive=true`, `stale=false`, `updatedAt=2026-12-30T19:38:05.472Z`.
- Current pairs: `PAXGUSDT`, `BTCUSDT`, `ETHUSDT`, `BNBUSDT`, `SOLUSDT`, `XRPUSDT`, `USDT`.
- Response is 24-hour ticker/quote data; no `XAU/USD`, `EUR/USD`, or 1m/5m/15m/30m/1H candle series.
- Main source `src/market-data.js`: 5-second cache TTL, 60-second max stale fallback; primary Kraken, fallback Binance, third fallback CoinGecko; current implementation fetches 24-hour tickers.
- Main source `src/index.js` exposes `GET /api/market` as a market snapshot; `src/koin-engine.js` has no market-price import/reference. Its accepted round symbols are BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and round durations 15/30/45/60/300 seconds; outcome is server-side probability and does not consume Market Reference prices.
- This is source proof on main plus a live API response. The full source module for active Worker v89 has not been exported for byte-for-byte comparison.

### Commercial-use terms reviewed

- Kraken API Center states prior permission is required for certain non-personal commercial use of publicly accessible API data, including market data: https://docs-legacy.kraken.com/api/docs/guides/global-intro/ (section Notices).
- Binance API Market Data Terms, version 1.0 updated 4 Dec 2026, grant CC BY-NC-SA 4.0 non-commercial use; commercial use requires a separate written enterprise data licence: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf.
- CoinGecko standard commercial rights are in paid plans and require attribution; Demo/free keyless use is not commercial, and redistribution/syndication requires custom rights: https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses.
- Twelve Data documents Venture/Enterprise for public external display; Enterprise+ for redistribution. Its pricing page lists Venture from $149/month (610 API credits/min) or $124/month annual billing. It documents 1min/5min/15min/30min/1h intervals and supports EUR/USD and XAU/USD. Sources: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://twelvedata.com/pricing-business ; https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices ; https://twelvedata.com/exchanges/commodity ; https://twelvedata.com/forex.
- No proof of a commercial permission/paid plan for the current Kraken/Binance/CoinGecko fallback chain was found in the project. Current provider entitlement is **BELUM DIKETAHUI**.

### Gate 0 assessment

- Market Reference is visual-only in the main source: no market-price dependency exists in `src/koin-engine.js`.
- Current live feed does not meet the required pair/timeframe contract.
- Provider rights for a monetized/public application are not evidenced. Keep Market Reference acceptance **NO-GO** until a licensed provider and entitlement are documented. No provider change or production configuration was made.

## Run 649 — current source and live feed parity

- Active Worker v89 is bound to the existing D1 and serves the legacy market snapshot. Current source `src/market-data.js` exposes 24-hour ticker fallback paths only; required XAU/USD and EUR/USD pairs and 1m/5m/15m/30m/1H series are absent.
- Koin outcome source has no market-price dependency. Commercial entitlement for the current Kraken/Binance/CoinGecko chain remains BELUM DIKETAHUI. Market acceptance remains NO-GO.

## Run 650 — UI/source reconciliation

- Candidate UI `src/ui.js:5011` and `5031` displays the four allowed symbols (BTC/USDT, ETH/USDT, XAU/USD, EUR/USD).
- No Koin timeframe selector for 1m/5m/15m/30m/1H was found in the candidate Member UI. The chart remains a reference placeholder.
- Koin API validates the four symbols, but `src/koin-engine.js` does not import or query market data for outcome, payout or Koin balance. Market data is visual-only by source dependency.
- Current `src/market-data.js` is the legacy 24-hour ticker feed for a different symbol set; it does not satisfy the requested four symbols/timeframes and is not wired to the Koin Arena UI.
- Provider/commercial redistribution entitlement for the required XAU/USD and EUR/USD timeframes remains **BELUM DIKETAHUI**. No compliant provider contract is evidenced.
- The market source is not an outcome dependency; live visual market acceptance remains NO-GO.



## Run 652 — exact main/candidate market source parity

- `src/market-data.js` has identical blob SHA on main and PR #170 candidate: `bc918d5466e2a308682e8bd54561ed3f8d0c2357`.
- Source lines 1–2 define 5-second cache TTL and 60-second maximum stale fallback. Lines 5–9 define PAXG/BTC/ETH/BNB/SOL/XRP/USDT, not the required four reference symbols.
- Lines 43–72 query Kraken 24-hour tickers; lines 74–103 query Binance `ticker/24hr`; lines 105–122 query CoinGecko simple price with 24-hour change. Lines 125–158 implement the three-provider fallback and cached stale response.
- No 1m/5m/15m/30m/1H candle endpoint or XAU/USD/EUR/USD market pair exists in this module. Current candidate has not changed this source.
- The live v89 Worker source has not been exported for byte-for-byte comparison in this run. Prior Run 648 live `/api/market` evidence remains the production response baseline.
- Market Reference remains visual-only by Koin source dependency; provider rights for the current fallback chain and the required data contract remain **BELUM DIKETAHUI / NO-GO**. No provider or production setting changed.

## Run 654 — current main market-source recheck (2026-12-31T06:30:48+07:00 Asia/Jakarta)

- Current main `src/market-data.js` uses 24-hour ticker APIs from Kraken, Binance and CoinGecko. Its mapped bases are PAXG, BTC, ETH, BNB, SOL and XRP, plus USDT.
- The feed does not provide the required XAU/USD and EUR/USD instruments or 1m, 5m, 15m, 30m and 1H time-series candles. Freshness behavior is a 5-second cache TTL and 60-second maximum stale fallback; provider request timeout is 5 seconds.
- `src/koin-engine.js` validates the four canonical visual references but does not import market data or use market prices for outcome selection.
- Commercial entitlement/permission for production display remains BELUM DIKETAHUI. Market Reference acceptance remains NO-GO.
- Evidence: `evidence/run654-live-d1-schema-owner-market-ci-runner-recheck-20261231.md`.


## Run 656 — main market-source inspection (2026-12-31T08:31:39+07:00 Asia/Jakarta)
- Main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` uses Kraken/Binance/CoinGecko 24h tickers for PAXG/BTC/ETH/BNB/SOL/XRP plus synthetic USDT; cache TTL 5s, maximum stale 60s.
- XAU/USD, EUR/USD and 1m/5m/15m/30m/1H candle series are absent. Current fields are 24h change/high/low/volume.
- Main Koin engine accepts canonical visual symbols but does not consume market prices for outcome; settlement uses server-side Winrate and secure randomness. Market remains visual-only in source.
- Production D1 still has .vxc symbol CHECK values because migration 0030 is not live. Commercial display/redistribution entitlement remains BELUM DIKETAHUI.
\n\n## Run 658 provider and licensing delta\n\n- Current main legacy ticker code uses Kraken/Binance/CoinGecko 24-hour data and is not connected to the Koin Member API. Koin Member UI remains a visual placeholder; deployed v89 still displays legacy `.vxc` symbols rather than the approved four labels.\n- PR #124 is unmerged and 15 commits behind current main. Its Twelve Data implementation cannot be accepted as production-ready without Venture/Enterprise external-display entitlement, applicable exchange licensing and non-US approval where required; current Worker has no Twelve Data key binding.\n- Biquote permits in-product display but prohibits raw feed redistribution, makes upstream source terms applicable and offers no SLA. Its documented symbols and intervals do not prove the exact BTC/USDT and ETH/USDT pair mapping or upstream source rights.\n- Current official sources and evidence: [Run 658](evidence/run658-live-d1-worker-market-ci-20261231.md), [Twelve Data business pricing](https://twelvedata.com/pricing-business), [Twelve Data data-use guide](https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data), [Biquote Terms](https://api.biquote.io/terms.html), [Biquote API docs](https://api.biquote.io/docs/).

## Run 661 — current source and provider licensing recheck (2026-12-31T13:34:31+07:00 Asia/Jakarta)

### Source facts

- Current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` implements only 24-hour tickers through Kraken, Binance and CoinGecko; cache TTL is 5 seconds and maximum stale fallback is 60 seconds. Its seven displayed values are PAXG, BTC, ETH, BNB, SOL, XRP and USDT. It does not provide the required four instrument series with 1m/5m/15m/30m/1H timeframes.
- Current main `src/koin-engine.js` accepts the canonical UI symbols BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. Outcome selection remains server-side probability; Market Reference is not read by the outcome engine.

### Current official provider documentation

- **Twelve Data:** its Forex API v2 documentation lists more than 1,300 fiat pairs and precious metals including XAU; its WebSocket docs show XAU/USD, and its symbol reference documents EUR/USD. Supported OHLC intervals include 1min, 5min, 15min, 30min and 1h. Exact BTC/USDT and ETH/USDT pair availability still must be checked against the live cryptocurrency symbol list and the BINER account entitlement. External customer-facing display requires Venture or Enterprise; redistribution requires Enterprise+ or a separate agreement. Non-US price data and exchange add-ons may require additional approval. Current BINER plan, exchange approvals and written terms are **BELUM DIKETAHUI**.
- **Binance:** current API Market Data Terms grant non-commercial use under CC BY-NC-SA 4.0 and state commercial use requires a separate written enterprise data licence. BINER's executed licence and permitted commercial classification are **BELUM DIKETAHUI**.
- **CoinGecko:** current support documentation states paid plans include standard commercial customer-facing display with prominent attribution; free/demo access is not licensed for commercial use. Redistribution, resale and white-label display require separately agreed custom rights. BINER's current plan and visible attribution implementation are **BELUM DIKETAHUI**.
- **Kraken:** public market data endpoints do not require authentication, but Kraken's API terms require prior permission for certain uses, including non-personal commercial use of public market data. BINER's written permission is **BELUM DIKETAHUI**.

### Gate 0 result

No current provider has fully evidenced BINER's exact pair coverage, customer-facing display rights, exchange permissions, freshness guarantees, and failure/recovery contract. Do not treat a public unauthenticated endpoint as proof of commercial display permission. Market Reference remains visual-only and must never influence round outcome, payout or Koin value.

Official references checked 2026-12-31:
- Twelve Data business pricing and external display: https://twelvedata.com/pricing-business
- Twelve Data usage rights: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- Twelve Data Forex/precious metals coverage: https://support.twelvedata.com/en/articles/12520817-forex-api-v2
- Twelve Data intervals: https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices
- Binance API Market Data Terms: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- CoinGecko licensing: https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses
- Kraken API terms guidance: https://docs-legacy.kraken.com/api/docs/guides/global-intro/


## Run 663 — current-main source and external display rights recheck (2026-12-31T15:33:00+07:00 Asia/Jakarta)

- Re-fetched current main `src/market-data.js`, blob SHA `bc918d5466e2a308682e8bd54561ed3f8d0c2357`.
- The active module remains Kraken/Binance/CoinGecko 24-hour ticker-only, with PAXG/BTC/ETH/BNB/SOL/XRP plus USDT, 5-second cache and 60-second stale fallback. It has no 1m/5m/15m/30m/1H OHLC feed and does not provide exact XAU/USD or EUR/USD; PAXG is not a substitute for XAU/USD.
- Twelve Data's current pricing and usage-rights pages specify Venture/Enterprise for customer-facing display, additional approval for non-US price data, Enterprise+ or a separate agreement for redistribution, and attribution for external display. BINER's actual plan, exchange approvals and written rights remain BELUM DIKETAHUI.
- Exact current official references: https://twelvedata.com/pricing-business ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://support.twelvedata.com/en/articles/12647398-attribution-rules ; https://support.twelvedata.com/en/articles/12520817-forex-api-v2 .
- Market Reference remains visual-only. No provider, licence, API or UI integration was changed.
- Evidence: `evidence/run663-release-guard-market-d1-recheck-20261231.md`.


## Run 665 — provider contract and source parity recheck

- Re-fetched current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`. Providers remain Kraken → Binance → CoinGecko, using 24-hour tickers for PAXG/BTC/ETH/BNB/SOL/XRP plus USDT. Cache TTL 5s, maximum stale age 60s, request timeout 5s; no required 1m/5m/15m/30m/1H OHLC series.
- The source does not implement exact XAU/USD or EUR/USD. PAXG is not XAU/USD. Current `src/koin-engine.js` does not consume market prices for outcome; Market Reference remains visual-only.
- Twelve Data business pricing: external customer-facing display requires an eligible business plan and exchange licensing; non-US price data needs additional approval; redistribution requires a separate agreement: https://twelvedata.com/pricing-business
- Binance API Market Data Terms: non-commercial CC BY-NC-SA 4.0 licence; commercial use requires a separate written enterprise data licence: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- CoinGecko licensing page (updated 23 November 2026): paid plans include standard customer-facing commercial display with attribution; Demo/free does not; redistribution/white-label require custom rights: https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses
- Kraken API guide requires prior permission for certain non-personal commercial use of public market data: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- BINER plan, exchange permissions, attribution and executed data agreements remain BELUM DIKETAHUI. No provider, licence, API, symbol or UI integration was changed. Evidence: `evidence/run665-restore-market-public-recheck-20261231.md`.

## Run 666 — current provider terms and external-display rights (2026-12-31T18:33:44+07:00)

Official provider terms were rechecked on 31 December 2026:

- **Twelve Data:** customer-facing display is subject to the subscription tier and applicable data add-ons; external display/redistribution requires express authorization through a tier, add-on or separate written agreement. Free Tier data is not permitted for commercial purposes. Terms: https://twelvedata.com/terms
- **Binance:** the Market Data Terms of Use state that commercial use of datasets requires a commercial license. Terms: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- **CoinGecko:** standard paid commercial plans permit public/customer-facing display with prominent attribution; redistribution/resale requires separate custom rights. Its API Terms prohibit use of the API for or to promote gambling. Whether BINER's closed-loop non-cash Koin game is within that contractual prohibition is **BELUM DIKETAHUI**; obtain written provider classification before using CoinGecko data. Commercial license: https://www.coingecko.com/en/api ; API Terms: https://www.coingecko.com/en/api_terms
- **Kraken:** public market-data endpoints are accessible without authentication, but Kraken documentation says certain non-personal commercial uses of publicly accessible market data require prior permission. Documentation: https://docs-legacy.kraken.com/api/docs/guides/global-intro/

BINER's account-specific provider entitlements, written permissions, required attribution layout and contractual classification remain BELUM DIKETAHUI. Existing source coverage remains incomplete for exact BTC/USDT, ETH/USDT, XAU/USD and EUR/USD instruments and 1m/5m/15m/30m/1H timeframes. Outcome isolation remains separate from Market Reference. No provider integration or runtime source was changed in this run.

Evidence: `evidence/run666-live-cloudflare-d1-runner-market-recheck-20261231.md`.


## Run 667 — current-main Market Reference source and provider-rights recheck (2026-12-31)

### Source wiring
- Current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`: cache TTL 5,000 ms; maximum stale cache 60,000 ms; required bases are PAXG, BTC, ETH, BNB, SOL, XRP. Providers are Kraken, Binance and CoinGecko. Provider calls return 24-hour ticker fields, not the four required instruments with five required chart intervals.
- Current main `src/ui.js` blob `42ff35cb316b221f7deb80b0598f4f821d11be34`: Member home around line 4994 renders BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as static `—` placeholders with “Feed visual belum tersedia”. In `refresh()` around line 4034, market fetch is skipped whenever `state.user` exists. The authenticated Member page allowlist around line 5277 excludes legacy `trade`/ `legacy-trade` pages. The legacy trade view still has older symbols and intervals (including 4H/1D), not the required Member contract.
- Current main `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81` exposes a GET `/api/market` handler around line 578 that returns the legacy ticker snapshot. It does not provide proof that the authenticated Member home is wired to the feed.
- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` has no market/price/ticker/quote references in the 556-line source file. This supports the required separation: market data is not an outcome input in the current Koin engine source.

### Current official provider terms
- Twelve Data Terms of Use (checked 2026-12-31): default platform/data rights are Internal Use; external display or redistribution requires explicit tier/add-on or separate written agreement. Its business pricing page states Venture/Enterprise allow external display subject to exchange licensing; Enterprise+ is required for redistribution. Actual BINER entitlement and exchange add-ons remain BELUM DIKETAHUI. https://twelvedata.com/terms ; https://twelvedata.com/pricing-business
- Binance Public Data terms state datasets are CC BY-NC-SA 4.0 and commercial utilization requires a separate written enterprise data licence. This source is specific to Binance Public Data datasets; whether the exact live endpoint used by BINER has a separate grant remains BELUM DIKETAHUI. https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- CoinGecko API Terms prohibit using the API for or to promote gambling; public display/redistribution also depends on plan and attribution/rights. Whether BINER's closed-loop non-cash simulator falls within the contractual gambling restriction is BELUM DIKETAHUI and requires provider clarification before use. https://www.coingecko.com/en/api_terms
- Kraken API Center states prior permission is required for certain non-personal commercial uses of publicly accessible endpoints, including market data. BINER's permission/entitlement remains BELUM DIKETAHUI. https://docs-legacy.kraken.com/api/docs/guides/global-intro/

**Acceptance:** FAIL / BELUM DIKETAHUI. Current Member feed is not connected; required symbol/timeframe coverage is absent; freshness/error handling for the required set is not implemented; provider-specific rights are not proven. Market Reference remains visual-only and must not determine outcome, payout or Koin value.

## Run 671 — current UI/API market contract (2026-12-31T23:39:19+07:00)
Current main Member Koin Arena lists exactly BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, but displays “Market Reference belum tersedia”; the chart is a placeholder and no 1m/5m/15m/30m/1H timeframe controls exist in that Member Arena view. src/market-data.js still fetches 24h tickers for PAXG/BTC/ETH/BNB/SOL/XRP via Kraken→Binance→CoinGecko fallback, with 5-second cache TTL, 60-second maximum stale window and 5-second request timeout; no candle/timeframe mapping is implemented there. koin-engine.js does not use market data to determine outcomes; planned outcome comes from server-side secure random and effective Winrate. Legacy shared UI still contains old DATA CONTOH and Rp/IDR strings; the Member render map overrides its home/profile/arena with Member Koin views, but direct stale-route reachability is BELUM DIKETAHUI. Provider commercial display rights remain BELUM DIKETAHUI.

## Run 671 source-map correction
The authenticated Member render path is explicitly allowlisted at src/ui.js:5277; unsupported Member page states (including trade and legacy-trade) are reset to home before rendering. Member-specific home/arena/profile views are selected at the same render map (src/ui.js:4986, 5005, 5210). Therefore the old shared legacy trade/profit strings remain in the bundle but are not reachable through the normal authenticated Member route map; stale-route reachability outside that allowlist remains a separate browser acceptance check. The Member Arena still lacks the required timeframe controls and displays a chart placeholder.

## Run 671 — current provider-rights verification (31 Dec 2026)
- Twelve Data's current business pricing page says external/customer-facing display requires a Venture, Enterprise or Enterprise+ business plan and is subject to exchange licensing; price data outside the US needs additional approval. Its current terms restrict external display/redistribution unless expressly authorized by plan/add-on or separate agreement. Basic/free is evaluation only, not commercial display. Sources: https://twelvedata.com/pricing-business and https://twelvedata.com/terms.
- Kraken's official API guide states prior permission is required for certain non-personal commercial uses of publicly accessible market-data endpoints. Source: https://docs-legacy.kraken.com/api/docs/guides/global-intro/ (permission request: marketdata@kraken.com).
- CoinGecko's current licensing support page says paid plans include standard commercial public display with prominent attribution; Demo/free does not grant commercial rights. It also says 1-minute and 5-minute historical granularity are Enterprise-only. Sources: https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses and https://www.coingecko.com/en/api/pricing.
- Binance's official API product page documents public market-data endpoints but the reviewed page does not establish external-display commercial rights for BINER's use case. Source: https://www.binance.com/en/binance-api. Rights remain BELUM DIKETAHUI; merchant/service terms were not treated as API market-data licensing evidence.
- No provider agreement, paid plan, exchange permission, attribution approval or custom license was found in the available project/connected-account evidence. Provider rights remain a critical NO-GO.


### Run 673 — provider/source recheck (2027-01-01)

- Main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` falls back across Kraken, Binance and CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP 24-hour ticker data. Cache TTL is 5 seconds; maximum stale cache is 60 seconds. It does not implement the required four symbols and five timeframes.
- Main `src/ui.js` blob `42ff35cb316b221f7deb80b0598f4f821d11be34` renders BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as static placeholders. Authenticated Member refresh skips `/api/market`; the required Member live/stale/loading/disconnect feed is not implemented.
- Current provider terms: Twelve Data requires an eligible Business tier/add-on or separate agreement for external display and exchange licensing; Kraken requires prior permission for certain non-personal commercial public-market-data uses; Binance Public Data commercial use requires a separate written enterprise licence; CoinGecko API terms prohibit use for or to promote gambling. BINER's classification under the CoinGecko clause and all actual provider entitlements remain BELUM DIKETAHUI.
- Official sources: https://twelvedata.com/terms ; https://twelvedata.com/pricing-business ; https://docs-legacy.kraken.com/api/docs/guides/global-intro/ ; https://github.com/binance/binance-public-data/blob/master/TERMS_AND_CONDITIONS.md ; https://www.coingecko.com/en/api_terms .
- Market Reference remains FAIL / BELUM DIKETAHUI and a critical Gate 0 NO-GO item.

## Run 674 — active market provider, Member integration and rights recheck (2027-01-01T02:32:06.452+07:00 Asia/Jakarta)

Current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` is identical to PR #170. Its actual provider order is Kraken → Binance → CoinGecko, using PAXG/BTC/ETH/BNB/SOL/XRP 24-hour tickers, 5-second cache TTL, 60-second maximum stale cache and 5-second request timeout. It does not provide OHLC/timeframes or provider-origin timestamps. The required set BTC/USDT, ETH/USDT, XAU/USD and EUR/USD is not implemented; PAXG is not XAU/USD and EUR/USD is absent.

Current Member Koin Arena in `src/ui.js` blob `42ff35cb316b221f7deb80b0598f4f821d11be34` renders four placeholder symbols and a placeholder chart; the timeframe CSS has no Member Arena markup. Authenticated refresh skips `/api/market` when `state.user` exists. `src/koin-engine.js` does not call the provider or consume market prices for outcome, so Market Reference is not currently an outcome input.

Provider terms checked this run:
- Twelve Data is not in the active source chain; external/customer display requires the appropriate business tier/add-on or separate agreement and exchange licensing; non-US market data may need additional approval. https://twelvedata.com/terms and https://twelvedata.com/pricing-business
- CoinGecko API Terms section 4.1.7 prohibits use for or to promote gambling; BINER's classification under that clause is BELUM DIKETAHUI. https://www.coingecko.com/en/api_terms
- Binance API Market Data Terms last updated 4 December 2026; commercial utilization requires a separate written enterprise data licence. https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- Kraken requires prior permission for certain non-personal commercial uses of public endpoints, including market data. https://docs-legacy.kraken.com/api/docs/guides/global-intro/

No provider entitlement or written permission was found in connected evidence. Symbol/timeframe coverage and provider rights remain critical FAIL/BELUM DIKETAHUI; the feed remains visual-only and must never determine outcome, payout or Koin value.


### Run 675 source and provider-rights recheck — 2027-01-01T03:31:13+07:00

- Current provider fallback is Kraken/Binance/CoinGecko 24-hour ticker data for PAXG/BTC/ETH/BNB/SOL/XRP, not the required four symbols and five timeframes.
- Authenticated Member refresh skips the legacy `/api/market` fetch. Member Koin Home/Arena show feed/chart placeholders; no required timeframe, freshness or stale/disconnect state is wired into Member.
- Twelve Data external display requires qualifying business rights and exchange licensing; Binance public datasets require a written enterprise licence for commercial use; CoinGecko terms prohibit API use for or to promote gambling (product classification remains unresolved); Kraken requires prior permission for certain non-personal commercial market-data uses.
- No project evidence of provider entitlement, exchange permission or executed licence. Market acceptance remains FAIL / BELUM DIKETAHUI.
- Evidence and official source URLs: `evidence/run675-live-d1-policy-market-recheck-20270101-0331.md`.


### Run 675 official provider terms addendum

- Twelve Data Terms of Use clauses 2.2–2.4 require an explicit qualifying subscription/add-on or written agreement for external display/redistribution; business pricing is subject to exchange licensing and non-US market-data approval. https://twelvedata.com/terms ; https://twelvedata.com/pricing-business
- Binance API Market Data Terms (2026-12-04) grant CC BY-NC-SA 4.0 non-commercial use; commercial licensing is excluded and requires a separate written enterprise data licence. https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- CoinGecko API Terms (2025-09-05) prohibit API use for or to promote gambling. Whether this closed-loop non-cash game is covered remains BELUM DIKETAHUI. https://www.coingecko.com/en/api_terms
- Kraken API documentation requires prior permission for certain non-personal commercial use of public market data. https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- No project proof of the required provider entitlement, exchange permission or written determination exists. The Member feed remains unwired, so market-data acceptance remains FAIL / BELUM DIKETAHUI.


### Run 676 — deployed-v89 versus main market source parity (2027-01-01T04:27:00+07:00)

- Deployed v89 `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` includes candle/order-book/ticker paths and intervals 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M. Symbols include BTC, ETH, BNB, SOL, XRP and PAXG/GOLD; GOLD is explicitly a PAXG proxy.
- Current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` only provides 24-hour ticker snapshots for PAXG, BTC, ETH, BNB, SOL and XRP plus USDT. Candle/timeframe chart functions are absent. This is a source-parity regression relative to deployed v89.
- Neither implementation satisfies the locked set BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and 1m, 5m, 15m, 30m, 1H. v89 lacks EUR/USD and 30m and uses PAXG as a GOLD proxy; current main lacks candle intervals entirely.
- Koin engine has no market-data import; market data is exposed through a separate route. This supports visual-only separation at source level, but member UI and end-to-end acceptance remain unverified.
- Provider usage/display rights remain BELUM DIKETAHUI. Evidence: `evidence/run676-live-primary-d1-v89-source-runner-recheck-20270101-0427.md`.


## Run 679 — exact current-main market wiring recheck (2027-01-01T07:29+07:00 Asia/Jakarta)

Current main was re-fetched at the following blob SHAs:
- `src/market-data.js`: `bc918d5466e2a308682e8bd54561ed3f8d0c2357`.
- `src/ui.js`: `42ff35cb316b221f7deb80b0598f4f821d11be34`.
- `src/koin-engine.js`: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- `src/index.js`: `d44b03c4647336718de6e3e606899743bdec4a81`.

Fresh source facts:
- `src/market-data.js` lines 9–10 defines legacy ticker bases PAXG, BTC, ETH, BNB, SOL and XRP. Provider functions at lines 43, 74 and 105 are Kraken, Binance and CoinGecko. `getLiveMarketSnapshot()` at line 125 returns 24-hour ticker data only; cache TTL is 5 seconds and max stale fallback is 60 seconds.
- The current ticker module has no direct `BTC/USDT`, `ETH/USDT`, `XAU/USD`, or `EUR/USD` instrument mapping and no 1m/5m/15m/30m/1H candle series. PAXG remains a proxy and is not an exact XAU/USD feed.
- `src/ui.js` `memberKoinHomeView()` at line 4986 and `memberKoinArenaView()` at line 5005 show the four canonical symbols as placeholders. Arena quotes read “Market Reference belum tersedia”; the chart is a placeholder. The controls in the Arena are round durations (15s/30s/45s/60s/5m), not the required market chart timeframes. The All Symbols view also leaves quote/Bid/Ask values as placeholders.
- The legacy UI function `loadTradeMarket()` at line 3800 still calls `/api/market?symbol=...`, but this belongs to the old trade page. It is not the authenticated Member Koin Arena data path.
- `src/koin-engine.js` blob has no market, price, quote, candle or interval dependency. Outcome isolation from market data remains source-confirmed.
- `src/index.js` still imports the legacy ticker snapshot and exposes a generic `/api/market` route; that route does not establish a Member Arena integration.

**Acceptance:** FAIL / BELUM DIKETAHUI. Current Member feed is not wired, exact symbol/timeframe coverage is absent, and provider entitlements/external-display rights remain unverified. Market Reference remains visual-only and cannot determine outcome, payout or Koin value. No provider, UI, API, secret, Worker or D1 change was made.


## Run G0-R679 — 2027-01-01 authority and candidate source recheck

The current main product authority is `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md`, which supersedes the earlier symbol and conversion clauses for AC-2 and AC-3. The active catalogue is exactly:

`XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, LTCUSD`.

The active chart timeframes remain exactly `1m, 5m, 15m, 30m, 1H`. This is distinct from Koin round durations 15s/30s/45s/60s/300s. Market Reference remains visual only and cannot influence outcome, payout, settlement or Koin balance.

### Candidate source evidence

On QA branch `qa/revisi9-integration-20270101` at head `21694a53f3b85cf94aabde40ad3b36b5f419386b`:

- `src/config/catalog.js` defines the 12 canonical symbols. All rows still have `feedStatus: UNVERIFIED`; provider mappings are `CANDIDATE`, except BTCEUR which is `PENDING_ASSET_PAIRS_LOOKUP`. All `is5mEnabled` flags are false.
- `src/member-market.js` defines the five approved chart timeframes. Candidate sources are Biquote public REST, Kraken Spot and Frankfurter FX. Quote freshness is limited to 5 seconds, visual stale fallback to 60 seconds; Frankfurter FX freshness threshold is 72 hours.
- `scripts/market-reference-live-qa.mjs` emits a NO_GO report until 12 symbols have exact mapping, fresh quote and 15m OHLC evidence, and requires manual review. It does not prove all five chart intervals. The workflow currently has a push filter for the older branch `qa/biner-v11-12-symbols-qris-sync-20261224`; PR #179's branch is not included.
- `src/koin-engine.js` imports only the canonical symbol validator from `src/config/catalog.js`; it does not import the market feed adapter. Source-level outcome isolation remains intact on this candidate.

### Acceptance gaps

- No live exact-head runtime report was obtained in this run. Provider mappings, tick sizes, spread limits, quote timestamps, 30m OHLC, all-five-timeframe behavior, commercial display rights and exact account entitlements remain BELUM DIKETAHUI.
- BTCEUR's exact Kraken AssetPairs resolution is pending. Biquote symbol mappings are candidate-only.
- The live QA workflow is not dispatchable through the connected GitHub actions available in this session; the current branch is also outside its push branch filter.
- No provider credentials or production configuration were read or changed.

**Market Reference acceptance remains NO-GO.**


### Public provider documentation and rights check — 2027-01-01

- Biquote's current API reference documents public GET `/api/latest` with repeated `symbols` parameters, per-symbol GET `/api/{symbol}`, and OHLC GET `/api/{symbol}/ohlc` with `1m`, `5m`, `15m`, `30m` and `1h` intervals. The candidate adapter's endpoint pattern and five-timeframe list are consistent with those published API shapes. Source: https://api.biquote.io/docs/ (checked 2027-01-01).
- Biquote's terms, last updated 2026-09-30, permit commercial use and in-product display/caching, but prohibit reselling or redistributing the raw feed. The terms also describe prices as indicative, sourced from third parties, potentially delayed/incomplete, and supplied without SLA; source-provider rights may still apply. Candidate Member market routes are placed after session authentication in `src/index.js`, rather than exposed as a public market-data endpoint. Sources: https://api.biquote.io/terms.html and https://api.biquote.io/docs/ (checked 2027-01-01).
- Kraken's official Spot documentation supports AssetPairs lookup and OHLC intervals 1/5/15/30/60 minutes. This is compatible with the candidate's intended BTCEUR pair lookup and five chart timeframes, but does not prove that the candidate's exact XBT/EUR metadata predicate resolves successfully at runtime. Sources: https://docs.kraken.com/api-reference/market-data/get-tradable-asset-pairs and https://docs.kraken.com/exchange/api-reference/spot-websocket-v1/ohlc (checked 2027-01-01).
- Frankfurter documents daily reference rates, no API key, commercial use, and no SLA. Its licence page notes that underlying provider terms still apply. The candidate's 72-hour FX freshness limit is a local application threshold, not a provider SLA. Sources: https://frankfurter.dev/ and https://frankfurter.dev/license/ (checked 2027-01-01).

These public documents establish endpoint availability and general usage terms only. They do not prove live per-symbol quote quality, exact Kraken BTCEUR mapping, all-five-timeframe OHLC acceptance, actual provider-source entitlement, or the candidate's freshness/fallback behaviour. Runtime acceptance remains pending.


### Rate-limit and provider error handling — source-level gap

The candidate's shared `fetchJson()` in `src/member-market.js` performs one fetch with a 7-second timeout and throws a generic `Provider HTTP {status}` error for non-2xx responses. It does not parse `Retry-After`, preserve provider error codes, or implement backoff for 429/503. Biquote's API reference explicitly documents 429 responses with `Retry-After: 60` and instructs callers to wait before retrying. This is a Gate 0 market-resilience acceptance gap. Current callers fail closed to unavailable/stale states, but the retry schedule and user-visible retry metadata are not implemented.

The live QA script currently checks 15-minute OHLC only, not all five required chart timeframes. It therefore cannot establish complete timeframe acceptance even if its current run succeeds.

### Run G0-R10 — current BOS contract and candidate reconciliation (2027-01-01T09:29:33+07:00)

**Active contract for this run:** BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; chart timeframes 1m, 5m, 15m, 30m and 1H. Market Reference is visual only and must not affect round outcome, payout or Koin value. No Koin/IDR conversion is part of this contract.

Current main contains a conflicting 1-Jan authority document that expands the catalogue to 12 symbols and introduces Rp100/Koin plus QRIS Top Up. The active BOS instruction in this run reaffirms the earlier four-symbol, non-cash and Top Up-disabled scope; the conflicting main document is recorded as authority drift and is not adopted for this audit.

PR #179's new `src/config/catalog.js` contains 12 symbols. All catalogue entries are marked `feedStatus: 'UNVERIFIED'`; provider mappings are `CANDIDATE` or `PENDING_ASSET_PAIRS_LOOKUP`; 5-minute resolution metadata remains disabled. This does not establish acceptance even under the candidate's own expanded scope, and the expanded scope conflicts with the current BOS instruction.

Current production D1 remains migration 0028 and has no `admin_user_assignments` or `koin_topup_orders` tables. Current deployed Worker remains v89/100%. Member market feed, live quote freshness, provider rights and all required timeframe behaviour remain unverified. The current-main Member Arena was previously audited as placeholder-only with no authenticated Member market-feed request. No Market Reference result is used by the Koin outcome engine in the current-main source audit.

**Decision:** Market Reference acceptance remains NOT PASS / BELUM DIKETAHUI; Gate 0 remains NO-GO.



## Current source recheck — 2027-01-01 10:50 WIB

The active Member Arena source in src/ui.js lists exactly BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. It displays “Market Reference belum tersedia” and the chart placeholder says the reference is unavailable. No active Member OHLC feed or five-timeframe selector is evidenced in this source.

The separate src/market-data.js module is a legacy 24-hour ticker for PAXG/BTC/ETH/BNB/SOL/XRP; it does not provide the approved four-symbol/five-timeframe Member reference. src/koin-engine.js does not import or consume the market-data module, preserving outcome separation at source level.

The pre-confirmation sheet in src/ui.js currently states “SIMULASI KOIN NON-TUNAI. Hasil ditentukan server melalui snapshot policy. Grafik hanya referensi visual.” It does not yet display the exact required disclosure with effective Winrate value and GLOBAL/PER USER source in the prescribed sentence.

Market Reference acceptance remains NOT PASSED: live provider coverage, timestamp/freshness, stale/disconnect/rate-limit handling, exact five timeframe availability and commercial display rights remain BELUM DIKETAHUI.


## Run G0-R682 — current source and provider recheck (2027-01-01 11:29:53 WIB)

- Current `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` supports PAXG/BTC/ETH/BNB/SOL/XRP 24-hour ticker data via Kraken, Binance and CoinGecko. No EUR/USD or XAU/USD mapping, candle API or timeframe handling is present.
- Current Member `src/ui.js` blob `42ff35cb316b221f7deb80b0598f4f821d11be34` shows BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as placeholder rows with “Feed visual belum tersedia”. No complete 1m/5m/15m/30m/1H Member timeframe control is evidenced.
- Provider freshness in current ticker code: TTL 5 seconds, maximum stale cache 60 seconds; this applies to the legacy six-base ticker feed, not the required four-symbol/five-timeframe Member contract.
- Market Reference remains incomplete and unverified as visual-only data. No market source, Worker or production data was changed.


### Active Member UI separation — Run G0-R682 (2027-01-01 11:39 WIB)

- The Member `render()` allowlist excludes legacy `transactions`, `deposit`, `exchange`, `withdraw`, `trade` and `legacy-trade` views. Active Member Koin views contain no Rp/IDR/kurs/DATA CONTOH strings; legacy strings remain in non-Member source only.
- The approved four symbols appear as visual placeholders, and the exact five timeframe controls/feed are still absent. Market Reference remains incomplete.
- The exact preview disclosure copy is also incomplete; the current copy says the chart is visual reference but omits the required “bukan penentu hasil” sentence and the exact Admin-configured Winrate disclosure.


## Run G0-R684 — 2027-01-01 13:25 WIB

Current run authority is the explicit four-symbol visual-only contract: BTC/USDT, ETH/USDT, XAU/USD, EUR/USD; chart timeframes 1m, 5m, 15m, 30m, 1H.

- Current Member `src/ui.js` lists exactly the four symbols but shows unavailable quote/chart placeholders. No complete chart-timeframe selector or Member OHLC feed is evidenced.
- Current `src/market-data.js` remains a separate 24-hour ticker for PAXG/BTC/ETH/BNB/SOL/XRP via Kraken, Binance and CoinGecko. Its 5-second cache TTL and 60-second maximum stale window do not establish freshness for the required Member four-symbol feed.
- Production D1 `koin_rounds.symbol` still permits only legacy `.vxc` symbols. Migration 0030, which introduces the four canonical references while retaining historical symbols, is not applied.
- Main README/current authority file still claim the conflicting 12-symbol/QRIS/Rp100 contract; current execution instruction reasserts the 19 December four-symbol/no-conversion/Top Up-disabled scope. No product source was changed.
- Market Reference remains visual-only and is not imported by `src/koin-engine.js`; no outcome dependency was found.
- Exact five-timeframe chart feed, provider mapping/rights, timestamp, stale threshold, disconnect/rate-limit/fallback behaviour remain BELUM DIKETAHUI. Gate 0 remains NO-GO.

## Run G0-R685 — product authority and deployed market source (2027-01-01 14:29 WIB)

- Main authority was corrected by PR #180 to the direct BOS 19 December scope: four visual-only symbols BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; timeframes 1m, 5m, 15m, 30m and 1H; no Koin/Rupiah conversion; Top Up disabled.
- The deployed Worker v89 source map contains `src/market-data.js` (16,841 bytes; SHA-256 `dbc4c28261631fda1a93ac6fb58d2c1f27a64cd1ffbe45ccd3cfe423671e838c`). Current main `src/market-data.js` is 7,151 bytes and has a different SHA-256. The deployed source is not proven to implement the current four-symbol contract.
- Feed provider, exact four-symbol mapping, quote timestamp/freshness/stale threshold, rate-limit and error/fallback behaviour remain BELUM DIKETAHUI from live acceptance evidence. Market Reference remains visual only by product authority.

## Run G0-R685 — deployed and candidate market-reference facts

- Current main `src/market-data.js` requires PAXG/BTC/ETH/BNB/SOL/XRP and tries Kraken, Binance and CoinGecko; it caches for 5 seconds and accepts cached data up to 60 seconds stale. This does not match the direct BOS four-symbol/five-timeframe reference contract.
- Current main `/api/market` returns the legacy ticker snapshot. Requests carrying `symbol` or `rates` are blocked by the legacy route guard. No five-timeframe candle API was found in this source path.
- Current main `src/ui.js` Koin Home/Arena displays the four correct symbol names and five round durations, but quote/chart values are placeholders (“Feed visual belum tersedia” / “Grafik referensi belum tersedia”). It explicitly says market prices do not determine outcome.
- Current main `src/koin-engine.js` stores/validates the four symbols but does not read price/ticker values for outcome. Market/outcome separation is source-level PASS; live four-symbol/five-timeframe feed remains NO-GO.
- Deployed Worker v89 source map still has the legacy six `.vxc` round symbols and six-base market ticker. The current main candidate source is not deployed/proven to match v89.

### Run G0-R686 — current main Market Reference implementation check

- Current main `src/koin-engine.js` validates exactly BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; maximum new-round stake is 50,000.00 Koin; persisted new-round distribution is PROBABILITY.
- Current main Koin Home/Arena UI lists the four approved symbols, but all quotes and chart content are placeholders. No live four-symbol feed or five approved chart-timeframe selector is evidenced. Round-duration controls (15s, 30s, 45s, 60s, 5m) are separate and do not satisfy chart-timeframe requirements.
- Current confirmation copy is not the exact required BOS disclosure. It currently states a shorter server-policy/visual-reference notice.
- Separate `src/market-data.js` still defines a six-base ticker (PAXG/BTC/ETH/BNB/SOL/XRP); its relationship to Koin Arena is not established. It is not accepted as proof of the four-symbol Koin feed.
- Source/outcome separation is source-level PASS; live market-reference and disclosure acceptance remain NO-GO.
- Deployed v89 source is exactly attributable to commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; current main market/Koin UI source is not deployed.


## Run G0-R687 — exact current-main Market Reference source check

- Current main `src/koin-engine.js` contains the four approved symbols, 50,000.00 Koin cap and PROBABILITY path; no BATCH_QUOTA runtime token was found in this module.
- Current main `src/ui.js` contains all four approved symbol labels, but quotes/charts remain placeholders. Full-file check finds 1m, 5m, 15m and 1H, but not 30m. The exact BOS pre-confirmation disclosure string is absent.
- Separate current main `src/market-data.js` still defines a legacy six-base ticker (PAXG/BTC/ETH/BNB/SOL/XRP) using legacy Kraken/Binance/CoinGecko paths; it is not evidence of the required four-symbol/five-timeframe Koin feed.
- Deployed Worker v89 remains attributable to the older source commit identified in Run 686. Live feed mapping, freshness and chart acceptance remain NO-GO.

## Run G0-R688 — production and main Market Reference source comparison

### Deployed Worker v89 source provenance

- Worker v89 source commit: `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- Production `src/market-data.js` blob: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- Production `src/ui.js` blob: `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65`.
- Production `src/index.js` blob: `10ba2752bc426e1678fba64361c849df13e9471e`.
- Legacy trade market module supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and intervals 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M. It has no 30m interval.
- Candle/order-book path attempts Binance first, then Kraken; each request has a 7-second timeout. Cache TTL is 5 seconds; stale cached data may be returned for up to 60 seconds. No explicit backoff/rate-limit policy is implemented.
- Production Worker `src/index.js` imports only `getLiveMarketSnapshot`, not `getLiveTradeMarketData`; the exported candle function is not wired to the Worker route. `/api/market` returns the ticker snapshot.
- Production Member Arena uses six legacy symbols: XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, XAGUSD.vxc. The chart is a placeholder. The four BOS symbols are not wired to this data path.

### Current main candidate

- Main `src/market-data.js` blob: `bc918d5466e2a308682e8bd54561ed3f8d0c2357`; `src/ui.js` blob: `42ff35cb316b221f7deb80b0598f4f821d11be34`.
- Main ticker providers are Kraken → Binance (two hosts) → CoinGecko. Required bases are PAXG, BTC, ETH, BNB, SOL, XRP plus USDT; the response contains 24-hour ticker fields, not OHLC candles.
- Main ticker cache TTL is 5 seconds; stale fallback maximum is 60 seconds; each provider request timeout is 5 seconds. `updatedAt` is server fetch time, not an exchange event timestamp. HTTP/provider failures are tried against the next provider; there is no explicit backoff/rate-limit policy.
- `GET /api/market` returns `getLiveMarketSnapshot()`; on total failure it returns `marketAvailable:false` and an unavailable message. The Member Arena does not call this route.
- Main Member Arena lists BTC/USDT, ETH/USDT, XAU/USD, EUR/USD but displays placeholder quotes, a placeholder chart, and no chart timeframe controls. Existing 15s/30s/45s/60s/5m controls are round durations, not chart timeframes.
- The exact BOS disclosure is not present in the Arena confirmation sheet. The sheet currently uses a shortened generic disclosure.

### Gate 0 assessment

- Required mapping (BTC/USDT, ETH/USDT, XAU/USD, EUR/USD) is not connected to a verified feed.
- Required chart timeframes 1m, 5m, 15m, 30m, 1H are not implemented in Member Arena.
- Provider freshness, stale, loading, missing, disconnect, rate-limit and error states are not implemented in Member Arena. Backend ticker fallback exists, but it is not consumed by the Member screen.
- Market remains visual-only in the inspected Member copy; no verified data path makes it an outcome or payout input.
- **Status: NO-GO / incomplete.** Do not treat old trade chart support as acceptance for the Member Market Reference contract.


## Run G0-R689 — current-main Market Reference source and public API check (2027-01-01 18:32 WIB)

- Current main blobs: `src/market-data.js` `bc918d5466e2a308682e8bd54561ed3f8d0c2357`; `src/ui.js` `42ff35cb316b221f7deb80b0598f4f821d11be34`; `src/index.js` `d44b03c4647336718de6e3e606899743bdec4a81`; `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- `src/market-data.js` calls Kraken, Binance and CoinGecko for legacy bases PAXG/BTC/ETH/BNB/SOL/XRP. It returns 24-hour ticker fields, uses a 5-second cache TTL, 60-second maximum stale fallback and 5-second provider timeout. It does not implement the four-symbol/five-timeframe Member feed or OHLC chart data.
- `GET /api/market` returns the legacy ticker snapshot. The Member Arena does not call this route. Member Home/Arena lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD but renders em-dash/unavailable quote and chart placeholders; no 1m/5m/15m/30m/1H chart-timeframe selector is present. The exact BOS pre-confirmation disclosure is absent.
- `src/koin-engine.js` chooses outcome server-side from the effective Winrate policy and has no market-price dependency. Market Reference remains separated from outcome at source level.
- Official API docs confirm public market-data endpoint surfaces, not project-specific commercial display rights: Kraken documents public Ticker and OHLC endpoints (https://docs.kraken.com/exchange/api-reference/spot-websocket-v2/ticker ; https://docs.kraken.com/exchange/guides/general/historical-data); Binance lists public `/api/v3/klines` and ticker endpoints (https://developers.binance.me/en/docs/products/spot/faqs/market_data_only). The active source currently uses only 24-hour ticker requests; provider plan, exchange permissions and external-display rights remain BELUM DIKETAHUI.
- Status: Market Reference feed/timeframe/member-state acceptance NO-GO; outcome separation source-level PASS.


## Run G0-R690 — live production, Owner, D1 and Member market recheck (2027-01-01 19:30:21 WIB)

- Current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`: TTL 5 seconds (line 1), max stale fallback 60 seconds (line 2), request timeout 5 seconds (line 15), required bases PAXG/BTC/ETH/BNB/SOL/XRP (line 9), Kraken/Binance/CoinGecko 24-hour ticker providers (lines 43–110). It does not supply the four approved symbols as a validated OHLC/timeframe feed.
- Current main `src/index.js` line 578 exposes `GET /api/market` as the legacy ticker snapshot. Current main `src/ui.js` lines 4034–4044 skip `/api/market` for an authenticated Member (`state.user`); Member refresh instead loads notifications/auth/Koin data.
- `memberKoinArenaView()` at `src/ui.js:5005–5012` lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD but renders em-dash / “Market Reference belum tersedia” placeholders. No 1m/5m/15m/30m/1H chart timeframe selector is present; round-duration controls are separate.
- `memberKoinConfirmHtml()` at `src/ui.js:5043–5053` does not contain the exact BOS disclosure sentence. It displays Winrate/source separately and uses shortened copy.
- Market data remains visual-only at outcome source level: current `src/koin-engine.js` validates the selected symbol but does not consume market price for outcome/payout. Required feed, timestamp/freshness, stale/disconnect/rate-limit/error UI states and provider display rights remain incomplete.


### Run G0-R690A — official Kraken market coverage and data-use rights (2027-01-01)

- Kraken Spot WebSocket OHLC documentation supports 1, 5, 15, 30 and 60-minute intervals; the REST historical OHLC documentation lists the same minute intervals. This demonstrates interval capability only, not BINER's complete symbol coverage.
- Kraken's current market list shows BTC/USDT and ETH/USDT, but the gold products shown are XAUT/USD (Tether Gold) and PAXG pairs. It does not show the exact BOS symbol XAU/USD. The current market list also has no exact EUR/USD pair entry. XAUT/PAXG must not be silently substituted for XAU/USD.
- Kraken's API notice says prior permission is required for certain uses, including non-personal commercial use of data from public endpoints. Permission for BINER's display use is not evidenced. Public OHLC endpoints are also rate-limited by IP and pair; retry/backoff behaviour must be implemented and tested.
- Official evidence: [Kraken OHLC WebSocket](https://docs.kraken.com/exchange/api-reference/spot-websocket-v1/ohlc), [Kraken historical OHLC](https://docs.kraken.com/exchange/guides/general/historical-data), [Kraken market list](https://support.kraken.com/articles/kraken-markets), [Kraken API use notice](https://docs-legacy.kraken.com/api/docs/guides/global-intro/), [Kraken API rate limits](https://support.kraken.com/articles/206548367-what-are-the-api-rate-limits-).
- Conclusion: Kraken can cover the requested timeframe set and two crypto symbols, but it is not proven to cover the full exact four-symbol contract and its commercial display permission is unconfirmed. Market Reference remains NO-GO.


### Run G0-R691 — official provider symbol, interval and commercial-rights verification (2027-01-01 20:24 WIB)

- Rechecked current source blobs and confirmed Member Arena still does not consume the legacy `GET /api/market` ticker route; it renders placeholders for the four approved symbols and has no 1m/5m/15m/30m/1H selector. Exact BOS disclosure is still absent. Server Koin outcome code remains independent of market prices.
- Kraken official OHLC WebSocket documentation supports intervals 1, 5, 15, 30 and 60 minutes. Its current market matrix shows BTC/USDT and ETH/USDT. The gold product shown is XAUT (Tether Gold), not the required XAU/USD. Kraken CLI docs list EUR/USD among its 12 forex pairs, but exact public OHLC response for EUR/USD was not retrieved; exact OHLC availability remains BELUM DIKETAHUI.
- Kraken API documentation requires prior permission for certain non-personal commercial uses of public endpoint data. BINER's permission is not evidenced.
- Twelve Data Forex API v2 (28 November 2026) documents 1,500+ fiat pairs, OHLC intervals from 1 minute to 1 month, EUR/USD and precious metals including XAU. Exact `XAU/USD` catalog response for the intended account remains BELUM DIKETAHUI.
- Twelve Data crypto docs describe 180+ exchanges / 10,000+ pairs, but exact `BTC/USDT` and `ETH/USDT` entries were not retrieved from its account-level catalog.
- Twelve Data business pricing states external display to app users requires a business plan; Basic is evaluation-only and not licensed for commercial use. Data display outside the US needs additional approval; redistribution needs a separate agreement. BINER's plan and approvals are not evidenced.
- No provider has been accepted as the complete, licensed four-symbol feed. Required next evidence is the exact account catalog for all four symbols, written commercial/exchange permissions for the intended user geography, and a tested plan-specific rate-limit/freshness contract.
- References: [Kraken OHLC](https://docs.kraken.com/exchange/api-reference/spot-websocket-v1/ohlc), [Kraken markets](https://support.kraken.com/articles/kraken-markets), [Kraken CLI forex coverage](https://docs.kraken.com/home/cli), [Kraken API use notice](https://docs-legacy.kraken.com/api/docs/guides/global-intro/), [Twelve Data Forex API v2](https://support.twelvedata.com/en/articles/12520817-forex-api-v2), [Twelve Data symbol catalog](https://support.twelvedata.com/en/articles/5620513-how-to-find-all-available-symbols-at-twelve-data), [Twelve Data business pricing](https://twelvedata.com/pricing-business).
- Status remains **NO-GO**.


## Run G0-R692 — current feed wiring and provider rights

- Current src/market-data.js blob bc918d5466e2a308682e8bd54561ed3f8d0c2357 is a legacy 24-hour ticker for PAXG/BTC/ETH/BNB/SOL/XRP with Kraken/Binance/CoinGecko paths; it does not implement the exact four-symbol/five-timeframe Member feed.
- Current src/ui.js blob 42ff35cb316b221f7deb80b0598f4f821d11be34 renders a placeholder chart in Member Arena and does not provide functional 1m/5m/15m/30m/1H chart controls. The pre-confirmation text is abbreviated and does not match the exact BOS disclosure.
- Kraken's official API notice requires prior permission for certain non-personal commercial use of public endpoint data, including market data: https://docs-legacy.kraken.com/api/docs/guides/global-intro/.
- Twelve Data Terms of Use (last updated 2026-11-28) allow external display/redistribution only when the subscription tier, add-on or separate written agreement grants it: https://twelvedata.com/terms. Business pricing says external display is subject to exchange licensing, non-US price data requires additional approval, redistribution requires a separate agreement, and Basic is evaluation-only/non-commercial: https://twelvedata.com/pricing-business.
- Exact account catalog coverage for BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, and the required timeframes under the intended account/license, remain BELUM DIKETAHUI. No provider is accepted.

### Additional official Twelve Data catalog verification — Run G0-R692

- The official reference-data article documents /cryptocurrencies and /forex_pairs catalog endpoints; its examples include EUR/USD and ETH/BTC. The official WebSocket guide shows XAU/USD and BTC/USD examples. The official time-series documentation lists 1min, 5min, 15min, 30min and 1h intervals.
- These public examples establish that the API family supports the required interval set and some required market classes, but do not prove BTC/USDT and ETH/USDT are present in the connected account's catalog or licensed for the intended display.
- The public Twelve Data market index shows XAU/USD, EUR/USD, BTC/USD and ETH/USD examples; no exact BTC/USDT or ETH/USDT catalog response was retrieved. Exact pair availability remains BELUM DIKETAHUI.
- References: https://support.twelvedata.com/en/articles/5620513-how-to-find-all-available-symbols-at-twelve-data ; https://support.twelvedata.com/en/articles/5620516-how-to-stream-the-data ; https://twelvedata.com/docs/momentum-indicators ; https://twelvedata.com/markets/search.


## Run G0-R693 — Biquote exact-symbol and interval coverage recheck (2027-01-01T21:35:28.515+07:00)

- Biquote now has public instrument evidence for all four exact UI symbols: BTC/USDT → `BTCUSDT`; ETH/USDT → `ETHUSDT`; XAU/USD → `XAUUSD`; EUR/USD → `EURUSD`. Official BTCUSDT/ETHUSDT crypto pages and XAUUSD/EURUSD instrument pages expose REST/WebSocket quote examples. The XAUUSD page is identified as OTC; EURUSD as Forex.
- Biquote API reference documents OHLC intervals `1m`, `5m`, `15m`, `30m`, `1h`; UI `1H` maps to API `1h`. Provider docs say the OHLC endpoint accepts any symbol, but exact runtime success for each of the four symbols at all five intervals was not tested; mark this as documentation-level coverage only.
- Quote response includes UTC timestamp, `marketState`, `stale`, `quoteAgeSeconds` and `lastQuoteAt`. `allowStale=false` yields 404 after a quote is more than five minutes old. Documented errors include 400/404/429/500/503; 429/503 expose `Retry-After`. Anonymous REST quota is 15,000 requests/minute/IP. SignalR subscriptions must be restored after reconnect; gaps can be filled from tick history.
- Biquote Terms of Use permit commercial use and display to authenticated users, subject to the extent of upstream rights Biquote can grant. Terms prohibit raw-feed resale/redistribution through a public API/data product, state third-party source terms may apply, and provide no SLA/warranty. Quote pages identify `arwenprime.com` as source. BINER-specific upstream display permission remains **BELUM DIKETAHUI**.
- Current main remains unintegrated: `src/market-data.js` is still Kraken/Binance/CoinGecko legacy mapping; Member Home/Arena still shows placeholder quotes/chart and no timeframe controls; authenticated Member refresh does not call `/api/market`. Koin outcome source remains independent of market data.
- Assessment: Biquote is a stronger documented candidate for exact four-symbol/five-interval coverage, but not production-accepted. Required remaining evidence: runtime per-symbol/interval probes, written upstream/display-rights confirmation, and Member stale/error/reconnect acceptance after Gate 0 GO.
- Official references: https://api.biquote.io/docs/ ; https://api.biquote.io/terms.html ; https://api.biquote.io/crypto/btcusdt ; https://api.biquote.io/crypto/ethusdt ; https://api.biquote.io/commodities/xauusd ; https://api.biquote.io/forex/eurusd ; https://arwenprime.com/en/legal/ .
- Gate 0 remains **NO-GO**. Full evidence: `docs/gate0/evidence/run693-biquote-provider-live-d1-owner-recheck-20270101-2135.md`.

## Run 694 — Biquote documentation and rights recheck (2027-01-01T22:30:38+07:00)

- Biquote mappings: BTC/USDT→BTCUSDT; ETH/USDT→ETHUSDT; XAU/USD→XAUUSD; EUR/USD→EURUSD. Docs support OHLC intervals 1m, 5m, 15m, 30m, 1h (UI 1H maps to 1h).
- Provider docs expose UTC timestamps, marketState, stale, quoteAgeSeconds, lastQuoteAt; allowStale=false rejects quotes older than five minutes. 404, 429 and 503 behaviours and Retry-After are documented; anonymous REST limit is 15,000 requests/minute/IP; SignalR subscriptions must be restored after reconnect.
- Biquote Terms (2026-09-30) permit commercial display to authenticated users only to the extent Biquote can grant rights; raw-feed redistribution is prohibited, upstream source terms may apply, and no SLA is offered. Arwen Prime public legal terms (2026-10-16) do not establish a BINER display licence. Upstream rights remain BELUM DIKETAHUI.
- Raw JSON API probes were inaccessible through this web retrieval layer. Exact 4-symbol × 5-timeframe runtime acceptance remains untested.
- Main src/market-data.js blob bc918d5466e2a308682e8bd54561ed3f8d0c2357 remains legacy Kraken/Binance/CoinGecko, with PAXG proxy and no EUR/USD or 30m. No Biquote integration exists.
- References: https://api.biquote.io/docs/ ; https://api.biquote.io/terms.html ; https://api.biquote.io/crypto/btcusdt ; https://api.biquote.io/crypto/ethusdt ; https://api.biquote.io/commodities/xauusd ; https://api.biquote.io/forex/eurusd ; https://arwenprime.com/en/legal/ .

## Run G0-R695 — current provider and deployed-feed reconciliation (2027-01-01 23:24 WIB)

- Current main Koin contract accepts exactly BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and 1m/5m/15m/30m/1h is documented by candidate Biquote API.
- Biquote REST base `https://biquote.io`; latest tick `/api/{symbol}`; OHLC `/api/{symbol}/ohlc`; 15,000 requests/min/IP; 429/503 retry guidance; stale tick can return 404 with `allowStale=false`; SignalR reconnect requires resubscription.
- Symbol mapping: BTC/USDT→BTCUSDT, ETH/USDT→ETHUSDT, XAU/USD→XAUUSD, EUR/USD→EURUSD. Public pages show the four instruments; XAUUSD and EURUSD may be market-closed with last quote.
- Terms allow in-product commercial/authenticated display only to the extent Biquote can grant rights; upstream source terms may apply; raw-feed redistribution is prohibited. Upstream rights and SLA remain BELUM DIKETAHUI.
- Runtime REST/OHLC matrix (4×5) was not completed: container DNS failed for `biquote.io`; web retrieval of raw JSON endpoints was inaccessible. Documentation and instrument pages are not a runtime acceptance test.
- Production v89 still uses the legacy PAXG/BTC/ETH/BNB/SOL/XRP ticker and six `.vxc` Member symbols. Current main still has legacy generic `src/market-data.js` and does not integrate the four-symbol Member feed.
- Evidence: [Run G0-R695](docs/gate0/evidence/run695-production-worker-d1-member-source-audit-20270101-2324.md); [Biquote API docs](https://api.biquote.io/docs/); [Biquote terms](https://api.biquote.io/terms.html).


## Run G0-R696 — deployed catalog mismatch (2027-01-02 00:30 WIB)

- Active Worker v92 source catalog has 12 symbols, not the four BOS-authorized visual references. The catalog also exports an IDR-per-Koin constant of 100.
- Member UI source includes H4 in addition to the five allowed timeframes. Provider entries are marked candidate/unverified; runtime 4×5 quote/OHLC freshness coverage is not established.
- Current Worker source is PR #176 commit \`1a70f4ef6da5004443571ce33a534929696e5e85\`, while current main remains \`7a6f04e0846617e91a0cd6b0dd75bf91856b85ab\`.
- See [Run G0-R696](evidence/run696-live-v92-authority-drift-public-boot-and-owner-audit-20270102-0030.md).


## Provider documentation recheck — Biquote (2027-01-02 00:30 WIB)

- Official API docs identify `https://biquote.io` as the REST base URL, public read endpoints without API keys, and batch tick retrieval through `/api/latest` with repeated `symbols` parameters. The docs specify 15,000 requests/minute/IP, `Retry-After` handling for 429, and 503 retry guidance.
- Tick responses expose `marketState`, `stale`, `quoteAgeSeconds`, and `lastQuoteAt`; `allowStale=false` returns 404 once a quote is older than five minutes. OHLC docs list 1m, 5m, 15m, 30m, 1h, 4h and 1d.
- Terms prohibit reselling/redistributing raw feed data and say in-product use is permitted, subject to applicable source terms. Upstream source rights/SLA remain BELUM DIKETAHUI.
- Public `/health` retrieval returned `status=healthy` with timestamp `2027-01-01T15:42:44.6812241Z`; this snapshot was about 1h48 old at the audit timestamp. Direct raw JSON symbol/latest endpoints were inaccessible to the web retrieval layer. The required 4-symbol × 5-timeframe runtime matrix therefore remains BELUM DIKETAHUI.
- Official sources: https://api.biquote.io/docs/ and https://api.biquote.io/terms.html.


## Live deployment v93 addendum (2027-01-02 00:35 WIB)

- Cloudflare now reports Worker **v93** at 100% traffic: version ID `fc0819b2-8433-4271-af61-f3aa86eb3c32`, deployment ID `4f08410e-d33e-41d6-a9e9-c58b27eae368`, deployed `2027-01-01T17:34:38.516918Z`. Source commit is `5b37d86efd7141f8c38c5500ff0f167d57703c5a`, PR #176, branch `arena/02e8dc21-bin`. PR #176 remains OPEN/DRAFT/UNMERGED, now 256 commits and 134 changed files.
- Exact v93 source still defines 12 catalog symbols and `INTERNAL_NOMINAL_PER_COIN_IDR=100`; `src/koin-topup.js` still defines `IDR_PER_KOIN=100` and GET/POST Top Up handlers.
- The Member UI still calls `GET /api/koin/topups?limit=50`, retains the Top Up tab and Top Up QRIS Dipay status/card, and renders Rp payment estimates/details when the gateway is ready. When the D1 schema is not ready it displays a schema/gateway status note, not the required inert `Segera Hadir` placeholder. The API is still called.
- v93 source contains no `stopHeroCarousel` reference. The prior UI Boot QA run #53173251957 failed before Chromium/browser validation on the preceding commit: 605 tests, 600 passed, 4 failed, 1 skipped. The new v93 commit has no exact-head CI run yet; post-v93 browser acceptance is BELUM DIKETAHUI.
- D1 recheck: 28 migrations, latest `0028_winrate_multiplier_contract.sql`; `koin_topup_orders` table count 0. Successful SELECT metadata: `rows_written=0`, `changed_db=false`.
- PR #184 exact-head CI #53173998820 remains in progress.
- Gate 0 remains **NO-GO**.


## Live deployment v94 addendum (2027-01-02 00:40 WIB)

- Current Worker v94 is at 100% traffic, sourced from PR #176 commit `1ef83c0a8005a2830b84977c6a59b11d1edc0719`; PR #176 remains open/draft/unmerged.
- Deployed source still has 12 candidate symbols, H4, IDR-per-Koin constants, Top Up UI and Top Up GET/POST route. Production D1 remains at migration 0028 and has no Top Up orders table.
- v94 source has removed the stale carousel reference, but no post-v94 browser acceptance is available. The latest UI Boot QA run #53174725169 is in progress; the prior run #53173251957 failed before Chromium.
- Restore rehearsal failed before local restore because the GitHub Actions Cloudflare token lacks required D1 export/account membership permission; direct Cloudflare export completed but the signed R2 file could not be downloaded in this runtime.
- See [Run G0-R696 evidence](evidence/run696-live-v92-authority-drift-public-boot-and-owner-audit-20270102-0030.md).


## v95 catalog and provider mapping detail (2027-01-02 00:43 WIB)

- Deployed v95 `src/config/catalog.js` has 12 rows: XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, LTCUSD. Every row is `providerSymbolStatus: CANDIDATE` and `feedStatus: UNVERIFIED`; all rows have `is5mEnabled: false`.
- Required visual BTC/USDT and ETH/USDT are not present as such; the candidate catalog uses BTCUSD and ETHUSD. XAUUSD and EURUSD are present. The Biquote public docs illustrate BTCUSD/ETHUSD, not BTCUSDT/ETHUSDT, and the docs state that instrument availability may change. Exact mapping/runtime acceptance is therefore BELUM DIKETAHUI. <Cite ref="turn979772search1" />
- Provider docs expose batched `/api/latest`, REST tick endpoints, OHLC intervals 1m/5m/15m/30m/1h/4h/1d, 429 Retry-After and 5-minute stale handling. Terms allow in-product display but provide no SLA and describe data as indicative and potentially delayed/incomplete. <Cite ref="turn979772search0" /><Cite ref="turn979772search1" />
- Runtime 4-symbol × 5-timeframe acceptance remains unverified; no raw live quote matrix was obtained in this run.

## G0-R697 — 2027-01-02 01:31 WIB

- Deployed Market Master still contains 12 symbols, all feedStatus UNVERIFIED; provider mappings are candidate/pending and 5m is disabled for every instrument.
- The five UI timeframes M1/M5/M15/M30/H1 exist, but the exact four approved symbols and accepted provider mappings are not proven.
- Active source exports `INTERNAL_NOMINAL_PER_COIN_IDR=100` and the Member market path performs FX-to-IDR/Koin display calculations, contrary to the visual-only/no-Koin-value authority.
- Full symbol list and source locations: [Run 697](evidence/run697-live-v95-d1-trigger-topup-market-owner-recheck-20270102-0131.md).



## G0-R698 — deployed v95 catalog and feed recheck (2027-01-02T02:30:23+07:00)

- Exact deployed v95 `src/config/catalog.js` contains 12 symbols: XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD and LTCUSD.
- All catalog rows are feedStatus UNVERIFIED; all rows have `is5mEnabled=false`. The required BTC/USDT and ETH/USDT identities are not present as exact catalog symbols. Legacy UI arrays also include 4H and 1D.
- v95 does not satisfy the direct BOS four-symbol/five-timeframe runtime acceptance. Provider entitlement, exact instrument mapping, freshness and chart coverage remain BELUM DIKETAHUI.
- Evidence: [Run G0-R698](evidence/run698-live-v95-owner-d1-market-rollback-recheck-20270102-0230.md).


## Run G0-R699 — active v95 catalog and feed status (2027-01-02T03:24:28+07:00)

- Deployed v95 contains a 12-symbol legacy market catalog, including PAXG/XAG/AUD/GBP instruments beyond the approved four symbols.
- Biquote catalog entries are marked CANDIDATE and feedStatus UNVERIFIED; inspected entries set is5mEnabled=false. Exact four-symbol × five-timeframe runtime acceptance remains unproven.
- Deployed Worker also has independent ticker fallback code for other crypto symbols; this is not evidence of the approved BTC/USDT, ETH/USDT, XAU/USD, EUR/USD five-timeframe feed.
- Market Reference remains visual-only by contract. See [Run 699 evidence](docs/gate0/evidence/run699-current-v95-live-parity-public-d1-ci-recheck-20270102-0324.md).

### G0-R699 exact v95 catalog extraction

The active Worker bundle's 12 catalog symbols are `XAGUSD`, `XAUUSD`, `AUDUSD`, `EURUSD`, `GBPUSD`, `NZDUSD`, `BCHUSD`, `BTCEUR`, `BTCUSD`, `DOGEUSD`, `ETHUSD`, and `LTCUSD`. The approved exact pairs BTC/USDT and ETH/USDT are absent; XAU/USD and EUR/USD are represented as XAUUSD/EURUSD. All inspected Biquote catalog entries remain CANDIDATE/UNVERIFIED and have `is5mEnabled=false`. The timeframe constant list (1m, 5m, 15m, 30m, 1h) does not establish per-instrument enablement. The same module declares `INTERNAL_NOMINAL_PER_COIN_IDR=100` and FX references USD/IDR or EUR/IDR, violating the no-Koin-IDR-value contract. Full source evidence: [Run 699](docs/gate0/evidence/run699-current-v95-live-parity-public-d1-ci-recheck-20270102-0324.md).

## G0-R700 — provider symbol and terms recheck

Biquote official documentation retrieved 2027-01-02 documents `BTCUSD`, `ETHUSD`, `XAUUSD`, and `EURUSD`, with OHLC intervals `1m`, `5m`, `15m`, `30m`, and `1h`. It does not document `BTCUSDT` or `ETHUSDT`; exact BTC/USDT and ETH/USDT mapping is therefore unverified. PR #176 catalogue uses BTCUSD/ETHUSD and marks `is5mEnabled=false` for all entries. The 20 required symbol/timeframe combinations have not passed runtime acceptance.

Biquote terms describe quotes as indicative, third-party sourced, potentially delayed/interrupted/incomplete/wrong, and state the free service has no SLA. It may only be a visual reference; never an outcome, payout or Koin-value source. Sources: https://api.biquote.io/docs/ and https://api.biquote.io/terms.html.

## G0-R700 — code-level Market Reference contract violation

PR #176 source commit f7d5333 contains a direct Koin/IDR conversion in the Member Market implementation:
- src/config/catalog.js lines 9–77 defines 12 candidate instruments, every entry uses USD/IDR or EUR/IDR as fxReferencePair, and all is5mEnabled values are false. Lines 56–70 use BTCUSD and ETHUSD, not BTC/USDT and ETH/USDT. Line 89 declares INTERNAL_NOMINAL_PER_COIN_IDR = 100.
- src/member-market.js lines 62–69 defines ceilKoinAmount(price, fxRate); lines 228–239 fetches Frankfurter USD/IDR and EUR/IDR; lines 284–287 and 313–316 emit bid_koin, ask_koin and price_koin from those FX rates; lines 356–362 require conversion_status=AVAILABLE before exposing quotes; line 469 converts OHLC candle prices into Koin. This makes Koin a derived IDR-priced unit, directly contrary to BOS's no-IDR/no-exchange-rate rule and Market Reference visual-only rule.
- Freshness logic is present: 5-second fresh quote threshold, 60-second visual cache ceiling, and 72-hour Frankfurter FX freshness. This does not cure the forbidden Koin conversion.
- scripts/market-reference-live-qa.mjs lines 114–117 requires price_koin>0 for visual_quote_data_ready; lines 188 and 252 test M15 only and 12 symbols, not the required four instruments × five timeframes. The workflow biner-market-reference-live-qa.yml is restricted to the old qa/biner-v11-12-symbols-qris-sync-20261224 branch and sets continue-on-error: true, so it is not a blocking release acceptance gate.

Biquote docs (retrieved 2027-01-02) document BTCUSD/ETHUSD/XAUUSD/EURUSD and OHLC intervals 1m/5m/15m/30m/1h; they do not document BTCUSDT/ETHUSDT. Raw API endpoint checks through web.open were inaccessible, so live 20-combination runtime status remains BELUM DIKETAHUI. This candidate market implementation is NO-GO until the IDR/Koin conversion is removed and the exact four visual instruments/timeframes are verified.


## G0-R702 authoritative catalogue and value-semantics correction — 2027-01-02 05:02 WIB

The active contract is exactly four visual-reference symbols: BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; chart intervals are 1m, 5m, 15m, 30m and 1H. Market Reference never determines outcome, payout or Koin value. Koin has no IDR/Rupiah value or exchange rate.

Current main UI source SHA `42ff35cb316b221f7deb80b0598f4f821d11be34` lists those four symbols and states that the feed is not yet available. The deployed Worker v95 source at `f7d53334da560831c409a8425130416a13dce748` is out of contract: `src/config/catalog.js` declares 12 USD instruments and `INTERNAL_NOMINAL_PER_COIN_IDR=100`; `src/member-market.js` calculates bid/ask/mid Koin values from FX rates; `src/koin-topup.js` contains `IDR_PER_KOIN=100`, Dipay invoice creation, QRIS and payment settlement. This is a critical live deployment mismatch, not an approved product amendment.

The exact BTC/USDT and ETH/USDT provider mapping, account entitlement, licensing, freshness threshold and runtime fallback remain BELUM DIKETAHUI. No market provider or external payment call was made.


### Authority supersession correction — 2027-01-02

The 1-Jan-2027 authority document referenced in the historical Run G0-R10 section is superseded by the direct BOS 19-Dec-2026 authority reaffirmed on 2-Jan-2027. It must not be used to activate QRIS/Top Up, 12 symbols or Rp100/Koin. The four-symbol visual-only Market Reference and disabled Top Up contract remain active.



## G0-R703 — deployed catalogue and D1 symbol parity (2027-01-02 05:25 WIB)

The active Worker v95 source annotation points to PR #176 commit `f7d53334da560831c409a8425130416a13dce748`. Its `src/config/catalog.js` defines 12 symbols and `INTERNAL_NOMINAL_PER_COIN_IDR=100`; `src/member-market.js` contains display-FX conversion helpers and a display-FX cache. This conflicts with the 19-Dec authority: exactly four visual-only symbols, no Koin value or IDR exchange rate.

Production D1 `koin_rounds.symbol` CHECK separately allows six legacy `*.vxc` symbols, not the four approved display symbols. Current main `src/koin-engine.js` accepts BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, but this is not the deployed Worker. Provider commercial rights, per-symbol/timeframe evidence and freshness acceptance remain BELUM DIKETAHUI. Gate 0 remains NO-GO. Evidence: [Run 703](`docs/gate0/evidence/run703-live-v95-d1-readonly-20270102-0525.md`).


## G0-R705 — current-main provider/source recheck (2027-01-02T07:00:00+07:00)

Current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` uses Kraken, Binance and CoinGecko ticker providers. Its required base set is PAXG, BTC, ETH, BNB, SOL and XRP, with USDT appended; the returned data is 24-hour ticker data and has no OHLC/timeframe request path. This is not the required four visual symbols × five intervals.

Separately, `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` validates new-round symbols as BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, with 100.00–50,000.00 Koin stake bounds. The approved round symbol allowlist is not evidence that a visual OHLC provider is implemented. Exact runtime mapping, provider entitlement, freshness/stale handling and all 20 symbol/timeframe combinations remain BELUM DIKETAHUI. No provider call or code change was made. Gate 0 remains NO-GO. Evidence: [G0-R705](evidence/run705-ci-boot-splash-d1-market-recheck-20270102-0700.md).

## G0-R706 — current production and source catalogue recheck (2027-01-02T07:27:00+07:00)

The active Worker v95 source annotation is f7d53334da560831c409a8425130416a13dce748. Its src/config/catalog.js has 12 symbols and INTERNAL_NOMINAL_PER_COIN_IDR=100; src/member-market.js contains FX display-conversion helpers. This conflicts with the direct 19-Dec BOS authority: four visual-only symbols, no IDR/Koin conversion.

Current main src/ui.js lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as placeholders with feed unavailable. Current main src/market-data.js is a separate six-asset 24-hour ticker path and has no OHLC/timeframe request path. Exact four-symbol × five-timeframe Member runtime, provider entitlements, exchange display rights, freshness/stale thresholds and fallback acceptance remain BELUM DIKETAHUI.

No market provider call or external payment call was made.

## G0-R707 — active Member Market Reference runtime recheck (2027-01-02T08:22:41+07:00)

- Current main `src/market-data.js` still defines a six-symbol PAXG/crypto quote set, not the required four visual pairs and five timeframe feed contract.
- Active Member Home currently renders BTC/USDT, ETH/USDT, XAU/USD and EUR/USD as placeholder rows with no prices. The provider-to-pair mapping, five timeframes, timestamps/freshness, stale threshold, provider rights, disconnect and fallback acceptance remain BELUM TERBUKTI.
- Production Live Observation #63 returned readiness 503/NOT_READY and config indicated Market Resolution NOT_READY. No market outcome coupling was observed in this source/runtime check.
- Market Reference remains a critical Gate 0 blocker. Evidence: [G0-R707](evidence/run707-production-qa-parity-restore-guard-20270102-0822.md).

## G0-R707C — provider and freshness implementation detail (2027-01-02T08:22+07:00)

Current main `src/market-data.js` implementation:
- Provider order: Kraken → Binance → CoinGecko.
- Symbols: PAXG/USDT, BTC/USDT, ETH/USDT, BNB/USDT, SOL/USDT, XRP/USDT, plus USDT/USD reference. It does not implement XAU/USD or EUR/USD.
- Cache TTL: 5 seconds; maximum stale fallback: 60 seconds; each provider request timeout: 5 seconds.
- Timestamp: server-side `updatedAt` ISO value is set when provider response is fetched. No per-symbol exchange timestamp or required timeframe history is exposed.
- The active Member Home/arena UI does not consume this feed for the four required Market Reference pairs; it renders placeholder values. Public `GET /api/market` is a legacy ticker route and is not proof of Member Market Reference integration.
- Live observation #63 still reports `MARKET_RESOLUTION_NOT_READY`.

Required BTC/USDT, ETH/USDT, XAU/USD and EUR/USD plus 1m/5m/15m/30m/1H mapping, freshness semantics and UI states remain unimplemented/unverified. Gate 0 market item remains NO-GO. Evidence: [G0-R707](evidence/run707-production-qa-parity-restore-guard-20270102-0822.md).


## G0-R709B — exact main Market Reference source mapping (2027-01-02T10:30+07:00)

Re-read current main source at `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`:
- `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`: required bases are PAXG/BTC/ETH/BNB/SOL/XRP plus USDT; provider order Kraken → Binance → CoinGecko; only 24-hour ticker snapshots; TTL 5s, stale fallback 60s, request timeout 5s. No OHLC/timeframe route exists in this module.
- `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81`: imports `getLiveMarketSnapshot` and serves it through legacy `GET /api/market` (lines 578–583); fallback message references Wallet/account.
- `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: round allowlist is BTC/USDT, ETH/USDT, XAU/USD, EUR/USD, but engine has no market-price/ticker/candle/provider dependency. This is source evidence that Market Reference does not determine Koin outcomes.

The four required visual pairs × five timeframes, exact mapping, provider rights, exchange timestamps/freshness, stale/missing/disconnect states and runtime acceptance remain BELUM DIKETAHUI / not implemented in current main. Gate 0 market item remains NO-GO. Evidence: [G0-R709B](evidence/run709b-main-market-source-audit-20270102.md).


## G0-R709C — official provider rights review (2027-01-02)

Current-main provider order is Kraken → Binance → CoinGecko. Official terms were rechecked:
- Kraken API documentation requires prior permission for certain non-personal commercial uses of public endpoint data, including market data; contact is `marketdata@kraken.com`.
- Binance API Market Data Terms exclude commercial utilization without a separate written enterprise data licence. Binance Vision archive terms are a separate licence regime and do not govern the current REST ticker endpoint.
- CoinGecko API Terms expressly prohibit use of its API for or to promote gambling. Whether BINER's closed-loop non-cash Koin game falls within that clause is BELUM DIKETAHUI.

BINER's provider account entitlements and written permissions are not evidenced. No provider call or configuration change occurred. Market Reference remains NO-GO. Evidence: [G0-R709C](evidence/run709c-market-provider-terms-20270102.md).

## G0-R712 — fresh source coverage and provider terms (2027-01-02T13:24+07:00)

- Re-read current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`: Kraken → Binance → CoinGecko; 24-hour ticker data for PAXG/BTC/ETH/BNB/SOL/XRP plus USDT; cache TTL 5s, stale fallback 60s, provider timeout 5s. No OHLC/timeframe data path for the four required visual pairs × 1m/5m/15m/30m/1H.
- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` validates BTC/USDT, ETH/USDT, XAU/USD and EUR/USD but has no market-data dependency in outcome selection. Source-level separation is confirmed; live Market Reference display is not.
- Official terms rechecked 2027-01-02: Kraken requires prior permission for certain non-personal commercial use of public endpoint data, including market data (https://docs-legacy.kraken.com/api/docs/guides/global-intro/). Binance API Market Data Terms v1.0 (last updated 4 Dec 2026) exclude commercial utilization without a separate written enterprise data licence (https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf). CoinGecko API Terms (latest version 5 Sep 2025) prohibit API use for or to promote gambling, section 4.1.7 (https://www.coingecko.com/id/api_terms).
- Whether BINER's closed-loop non-cash game falls within CoinGecko's gambling restriction, and whether existing provider accounts have required rights/permissions, remain BELUM DIKETAHUI. No provider API call or configuration change was made.
- Gate 0 market item remains NO-GO. Evidence: [G0-R712](evidence/run712-live-worker-d1-ci-market-20270102-1324.md).

## G0-R714A — deployed-v95 Market Reference source audit (2027-01-02T15:31+07:00)

The active Worker source annotation `f7d53334da560831c409a8425130416a13dce748` was inspected directly. `src/member-market.js` defines M1/M5/M15/M30/H1 interval IDs, but the deployed catalog contains 12 symbols: XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD and LTCUSD. The required BTC/USDT and ETH/USDT symbols are absent; XAU/USD and EUR/USD are represented as XAUUSD/EURUSD labels. All provider mappings remain CANDIDATE/PENDING and feedStatus UNVERIFIED; all 12 catalog rows have `is5mEnabled=false`.

More importantly, `member-market.js` fetches Frankfurter USD/IDR and EUR/IDR reference FX and returns `fx_rate`, `bid_koin`, `ask_koin`, `price_koin` and `conversion_status`. `src/config/catalog.js` also exports `INTERNAL_NOMINAL_PER_COIN_IDR=100`. These source-level behaviors conflict directly with the active BOS no-IDR/no-exchange-rate/no-Koin-valuation decision and Market Reference visual-only scope. The code has five timeframe IDs, but runtime acceptance across all five is not evidenced. The current QA script checks 12 symbols and M15 only, not four required pairs × five timeframes. Provider rights and live freshness/ohlc acceptance remain BELUM TERBUKTI. Market source remains separated from the Koin outcome engine.

Source evidence: active `member-market.js` blob `90f5ab2f73ee85ac7ee033e5d2aed1f506443daa`; `config/catalog.js` blob `ecb356002f320037518a1553b8af464048163b0d`. Full evidence: [G0-R714A](evidence/run714-live-d1-worker-source-public-parity-20270102-1528.md).

## G0-R714B — Biquote official terms review (2027-01-02T15:34+07:00)

Official Biquote Terms of Use, last updated 2026-09-30, explicitly permit commercial and non-commercial product use, display of current/historical prices to authenticated or paying users, and caching/storing quotes and OHLC bars, subject to the terms. The terms prohibit reselling/redistributing raw feed, require no misrepresentation as exchange-licensed/guaranteed/tradable prices, and state that data are indicative and may be delayed, incomplete or wrong. Biquote also says third-party source terms may independently apply and offers no SLA. This supports Biquote's own permission for an internal visual reference but does not prove rights for every underlying feed/instrument or guarantee freshness/availability. Official source: https://api.biquote.io/terms.html (reviewed 2027-01-02).

The production-source mismatch remains: Biquote/Frankfurter code currently creates IDR and Koin conversions, 12-symbol catalog, and all mappings unaccepted. The Biquote terms do not authorize the prohibited Koin valuation/exchange-rate behavior; product contract remains controlling.


## G0-R716 — fresh official provider-terms check (2027-01-02T16:33:45.625+07:00)

The current main `src/market-data.js` uses Kraken, Binance and CoinGecko as fallback sources. Fresh official-source review confirms the following contractual constraints:

1. **Kraken:** the API Center states prior permission is required for certain uses, including non-personal commercial use of data from publicly accessible endpoints such as market data. It identifies `marketdata@kraken.com` for permission requests. Source: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
2. **Binance:** API Market Data Terms v1.0, last updated 4 December 2026, govern datasets accessed through public API endpoints. Sections 3.1–3.4 apply CC BY-NC-SA 4.0 and expressly exclude commercial utilization without a separate written enterprise data licence. Sources: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf and https://github.com/binance/binance-public-data/blob/master/FAQ.md
3. **CoinGecko:** API Terms section 4.1.7 prohibits use of the API for or to promote gambling. Its licensing guidance says paid plans can grant standard commercial display rights with attribution, but those rights do not remove the separate API Terms restriction. Whether BINER's closed-loop non-cash Koin game is within the gambling restriction remains BELUM DIKETAHUI. Sources: https://www.coingecko.com/en/api_terms and https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses

No evidence of BINER's Kraken prior permission, Binance enterprise data licence, or CoinGecko plan/contractual clearance was found in this check. Do not treat public endpoint access or a free API key as proof of commercial display rights. Provider rights remain **BELUM DIKETAHUI** and Market Reference remains **NO-GO** until the intended product classification and account-specific entitlements are evidenced. No provider API calls, Worker settings, secrets, or production data were changed.


## G0-R718 — Twelve Data external-display and exact-pair review (2027-01-02T17:32+07:00)

Fresh official documentation review identifies Twelve Data as a possible provider to investigate, not an approved source:

- Time-series intervals include 1min, 5min, 15min, 30min and 1h, matching the requested five timeframes.
- Public Twelve Data pages confirm XAU/USD and EUR/USD examples. The public crypto catalog page uses BTC/USD as its trial symbol; exact BTC/USDT and ETH/USDT coverage for the intended account/plan is not proven.
- Customer-facing chart/data display requires a business subscription tier. Twelve Data states that price data for regions outside the United States may require additional approval for commercial use, and redistribution requires a separate agreement. No BINER plan, add-on, regional approval or written display right was evidenced.
- Therefore Twelve Data's interval capability alone does not close provider coverage or licensing acceptance. The required four exact pairs × five timeframes remain BELUM DIKETAHUI until exact symbols and account-specific rights are confirmed.
- Existing current-main provider restrictions remain: Kraken prior permission for certain non-personal commercial public market-data use; Binance commercial utilization requires a separate written enterprise data licence; CoinGecko prohibits API use for or to promote gambling. BINER's classification under CoinGecko's clause remains BELUM DIKETAHUI.
- No provider API calls, key/secret reads, Worker settings or production configuration changes were made.

Official sources reviewed:
- https://twelvedata.com/terms
- https://twelvedata.com/pricing-business
- https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices
- https://twelvedata.com/markets/300755/commodity/xau-usd
- https://twelvedata.com/exchanges/physical_currency
- https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- https://github.com/binance/binance-public-data/blob/master/TERMS_AND_CONDITIONS.md
- https://www.coingecko.com/en/api_terms

Evidence: [G0-R718](evidence/run718-exact-head-d1-provider-recheck-20270102.md). Market Reference remains NO-GO.


### G0-R718A addendum — Twelve Data crypto catalogue scope

Twelve Data's current cryptocurrency product page advertises real-time access to all crypto pairs across 180+ exchanges and 10,000+ exchange rates, and its reference API exposes a daily-updated `/cryptocurrencies` catalog. This is broad product coverage, not an exact returned catalog row for the two required symbols. The public trial symbol remains BTC/USD; exact BTC/USDT and ETH/USDT, available exchanges, plan entitlement and regional commercial display approval remain BELUM DIKETAHUI until an authenticated account-level catalog response and written rights are available. Source: https://twelvedata.com/cryptocurrency (reviewed 2027-01-02).


## G0-R718D — exact current provider-rights clauses

- **Kraken:** current Global Terms, Section 8, grant use of “Our Content” only for the user's own benefit and require prior permission for any other purpose; Section 9 restricts commercial exploitation or making content available to third parties. Customer-facing BINER market display therefore needs written permission or a separately applicable data licence. Public API endpoint accessibility is not a display licence. Source: https://www.kraken.com/legal/global-terms
- **Binance:** API Market Data Terms v1.0, updated 2026-12-04, provide a non-commercial licence; commercial use is excluded and requires a separate written enterprise data licence. Source: https://github.com/binance/binance-public-data/blob/master/TERMS_AND_CONDITIONS.md
- **CoinGecko:** API Terms v5, updated 2025-09-05, prohibit using the API to or for promoting gambling. Whether BINER's closed-loop non-cash game is within that definition remains BELUM DIKETAHUI; do not treat CoinGecko as approved without written clarification. Source: https://www.coingecko.com/en/api_terms
- **Twelve Data:** external display requires Venture or Enterprise; redistribution requires Enterprise+; attribution is required. Its business pricing page states non-US regional price data may need additional commercial approval. The product page advertises all crypto pairs across 180+ exchanges, but exact BTC/USDT and ETH/USDT rows and BINER account entitlement remain unverified. Sources: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://twelvedata.com/pricing-business ; https://twelvedata.com/cryptocurrency.

No provider is approved yet. Market Reference is visual-only, but external display rights still apply. No API key or secret was read, no provider API call was made, and no Worker configuration changed.


## G0-R718E — Binance commercial-status clarification (2027-01-02)

Binance's current API Market Data FAQ (dated 21 December 2026) clarifies that a feature may still be commercial even when it is free or pre-launch if it supports paid memberships, attracts customers, promotes services or otherwise benefits a business. It separately identifies paid simulators/evaluation platforms with cash payouts as commercial examples. BINER's approved closed-loop, non-cash Koin rules mean the cash-payout example does not directly describe this product, but the non-cash design alone does not prove non-commercial status. BINER's actual membership/commercial model is BELUM DIKETAHUI.

Accordingly, Binance public market data is not cleared for BINER display unless the business-use classification is established and, if commercial, a written enterprise data licence is executed. The same unresolved product classification is relevant to CoinGecko's prohibition on API use for or to promote gambling. Do not infer that "non-cash" automatically removes either restriction.

Source: https://github.com/binance/binance-public-data/blob/master/FAQ.md (FAQ dated 21 December 2026); https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf (API Market Data Terms, updated 4 December 2026); https://www.coingecko.com/en/api_terms.


## G0-R719 — refreshed official provider display-rights review (2027-01-02T17:56:38+07:00)

- Twelve Data's current Terms and support matrix require a subscription tier/add-on or written agreement that permits external display. Venture/Enterprise allow external display; Enterprise+ is required for redistribution; attribution is required. Business pricing notes that non-US regional price data may require additional approval. Exact BINER plan, Indonesian regional approval, and exact BTC/USDT + ETH/USDT catalog rows remain BELUM DIKETAHUI.
- Binance Vision Dataset Terms v1.1 last updated 2026-12-21 grant a non-commercial CC BY-NC-SA licence except for express personal own-funds trading; commercial utilization requires a separate written enterprise data licence. FAQ dated 2026-12-21 says a free or pre-launch feature may still be commercial if it supports paid memberships, attracts customers or promotes services. BINER's actual membership/commercial classification remains BELUM DIKETAHUI.
- Kraken's API guide requires prior permission for certain non-personal commercial uses of public endpoints including market data; its current Global Terms restrict content to own-benefit use absent permission. CoinGecko API Terms prohibit API use for or to promote gambling; BINER's classification under that clause remains BELUM DIKETAHUI.
- No provider is approved; no API keys/secrets or provider APIs were accessed. Market Reference remains NO-GO pending exact four-pair/five-timeframe coverage and written account-specific rights.
- Sources: https://twelvedata.com/terms ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://twelvedata.com/pricing-business ; https://support.twelvedata.com/en/articles/12647398-attribution-rules ; https://github.com/binance/binance-public-data/blob/master/TERMS_AND_CONDITIONS.md ; https://github.com/binance/binance-public-data/blob/master/FAQ.md ; https://docs-legacy.kraken.com/api/docs/guides/global-intro/ ; https://www.kraken.com/legal/global-terms ; https://www.coingecko.com/en/api_terms .


### G0-R719B — current-main Market Reference source verification

Current main source blob src/market-data.js = bc918d5466e2a308682e8bd54561ed3f8d0c2357. It defines six 24-hour ticker bases PAXG/BTC/ETH/BNB/SOL/XRP plus a synthetic USDT display row; provider fallback is Kraken → Binance → CoinGecko. It has no 1m/5m/15m/30m/1H OHLC or candle implementation. The current main src/koin-engine.js blob 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4 contains no market/price/ticker/quote/OHLC references. The separate src/member-market.js path is absent on current main. This confirms the deployed/current market feed does not yet implement the four approved visual pairs × five timeframes, while the Koin outcome engine has no market-data dependency. Market Reference remains NO-GO.


## G0-R721 — official provider rights and current coverage recheck (2027-01-02T19:23:20+07:00)

- Twelve Data's current Terms of Use permit external display only when the subscription tier, data add-on or separate written agreement authorizes it. Its current support matrix identifies Venture/Enterprise for external display and Enterprise+ for redistribution. BINER's actual account tier and rights remain BELUM DIKETAHUI.
- Binance API Market Data Terms grant non-commercial CC BY-NC-SA use; commercial utilization requires a separate written enterprise data licence. BINER's account licence and commercial classification remain BELUM DIKETAHUI.
- Kraken's API guide requires prior permission for certain non-personal commercial use of public endpoints, including market data. Account-specific permission remains BELUM DIKETAHUI.
- CoinGecko API Terms prohibit using the API for or to promote gambling. BINER's non-cash Koin game classification under that clause remains BELUM DIKETAHUI; no provider approval is evidenced.
- Current main src/market-data.js remains a six-base 24-hour ticker feed, not the four approved visual pairs × five timeframes. The Koin outcome engine remains source-separated from market data. Market Reference remains NO-GO pending exact coverage and written provider rights.
- Official sources rechecked: https://twelvedata.com/terms ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf ; https://docs-legacy.kraken.com/api/docs/guides/global-intro/ ; https://www.coingecko.com/en/api_terms .
- Evidence: [G0-R721](evidence/run721-current-worker-d1-pr176-owner-public-market-recheck-20270102-1923.md).

## G0-R722 — current source and provider terms recheck (2027-01-02T20:31:45+07:00)

- Current main src/market-data.js SHA bc918d5466e2a308682e8bd54561ed3f8d0c2357 still uses Kraken → Binance → CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP plus USDT, 24-hour ticker values, 5-second cache and 60-second stale fallback. It does not implement BTC/USDT, ETH/USDT, XAU/USD and EUR/USD chart series at 1m, 5m, 15m, 30m and 1H.
- Current main src/koin-engine.js SHA 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4 validates the approved pair labels but has no market-price/provider dependency; outcome remains source-separated from Market Reference.
- Kraken official API guide: prior permission is required for certain non-personal commercial use of public endpoint data, including market data. https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- Binance API Market Data Terms: non-commercial CC BY-NC-SA grant; commercial use requires a separate written enterprise data licence. https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- CoinGecko API Terms prohibit API use for or to promote gambling. BINER's classification under this clause and any provider approval remain BELUM DIKETAHUI. https://www.coingecko.com/en/api_terms
- Twelve Data Terms limit ordinary data use to internal use unless a plan/add-on or written agreement authorizes third-party display; its pricing page distinguishes internal/personal plans from customer-facing business plans. https://twelvedata.com/terms ; https://twelvedata.com/pricing
- Actual account entitlements, written permissions and exact provider mappings remain BELUM DIKETAHUI. Market Reference remains NO-GO pending coverage and rights evidence.
- Evidence: [G0-R722](evidence/run722-live-ci-worker-d1-market-recheck-20270102-2031.md).



## G0-R723 — current source coverage and refreshed Twelve Data rights (2027-01-02T21:28:40+07:00)

- Current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` remains Kraken → Binance → CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP plus USDT, 24-hour ticker values only. No OHLC/candle/timeframe implementation exists for BTC/USDT, ETH/USDT, XAU/USD and EUR/USD across 1m, 5m, 15m, 30m and 1H.
- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` has no market/price/ticker/quote/OHLC dependency. Outcome remains source-separated from Market Reference.
- Twelve Data current Terms/support/pricing state that external display requires Venture/Enterprise or an explicit agreement/add-on; Enterprise+ is required for redistribution; attribution applies; non-US regional data may require additional approval.
- Actual Twelve Data plan, exchange/data add-ons, Indonesia-specific approval and account-specific rights are BELUM DIKETAHUI. Exact coverage/mapping for all four approved pairs and five timeframes is also BELUM DIKETAHUI.
- No provider is approved. Market Reference remains NO-GO pending exact coverage, timestamp/freshness handling and written external-display rights.
- Official sources checked 2027-01-02: https://twelvedata.com/terms ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://twelvedata.com/pricing-business .



## G0-R723 — Twelve Data exact instrument/timeframe evidence (2027-01-02)

- Twelve Data's official Forex page lists EUR/USD as a trial symbol; its Commodity page lists XAU/USD as a trial symbol. Both pages describe intraday history beginning in 2019/2020 and intervals from 1 minute to 8 hours. The API interval names for the required set are `1min`, `5min`, `15min`, `30min`, `1h`.
- The official Crypto page's trial symbol is BTC/USD, not BTC/USDT. Public pages did not establish BTC/USDT or ETH/USDT. The `/cryptocurrencies` reference endpoint is the documented way to enumerate pairs, but exact pair availability and eligible exchange mapping require an authenticated account/API lookup.
- Thus public documentation supports a plausible Twelve Data path for EUR/USD and XAU/USD and the five required interval families, but not the full four-pair catalog. Exact BTC/USDT and ETH/USDT coverage remains BELUM DIKETAHUI.
- Twelve Data Terms of Use last updated 28 November 2026. Section 2 defaults to Internal Use; external display requires an expressly permitted subscription tier/add-on or separate written agreement. Business pricing says Venture/Enterprise plans cover external display subject to exchange licensing; non-US regional price data requires additional approval. Redistribution requires a separate agreement; the support matrix places redistribution under Enterprise+. Attribution is required for external display.
- BINER Member display to its users is external display. Account tier, relevant data add-ons, exchange approvals and any Indonesia-specific commercial permission are BELUM DIKETAHUI. Do not treat a public trial symbol as proof of production rights.
- Official sources: https://twelvedata.com/terms ; https://twelvedata.com/pricing-business ; https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data ; https://support.twelvedata.com/en/articles/5656039-how-to-get-historical-prices ; https://twelvedata.com/exchanges/digital_currency ; https://twelvedata.com/exchanges/commodity?group=core ; https://twelvedata.com/exchanges/physical_currency .



## G0-R724D — official Twelve Data display-rights and coverage conditions (checked 2027-01-02)

- Twelve Data states that individual plans are for personal/internal use and data must not be shown outside the user's own company/institution; Basic is not licensed for commercial use. If data is shown to app/site users or the public, a business plan is required.
- Twelve Data business plans permit commercial external display subject to exchange licensing. Its business pricing page states that price data for regions outside the United States needs additional approval for commercial use, and redistribution requires a separate agreement.
- Twelve Data support documents intraday intervals from 1 minute to 8 hours, but says specific data availability depends on subscription tier and instrument and may be limited by historical licensing agreements. This establishes broad interval capability, not acceptance of the exact BTC/USDT, ETH/USDT, XAU/USD, EUR/USD × 1m/5m/15m/30m/1H matrix for the user's account.
- Fresh Cloudflare Worker settings inventory contains no Twelve Data/API-provider key binding. The actual BINER account plan, commercial classification, regional approvals, exchange licences, redistribution rights and per-symbol access are BELUM DIKETAHUI.
- Therefore Twelve Data is not cleared as the production provider. Market Reference remains visual-only, but provider rights and exact pair/timeframe coverage must be evidenced before Gate 0 GO.
- Official sources checked: [Twelve Data business pricing](https://twelvedata.com/pricing-business), [individual pricing](https://twelvedata.com/pricing), and [API introduction / data coverage](https://support.twelvedata.com/en/articles/5609168-introduction-to-twelve-data).


## G0-R725 — current Twelve Data external-display terms recheck (2027-01-02)

- Official Twelve Data Terms of Use is marked last updated 2026-11-28. Sections 2.2/2.4 state that external display or redistribution is permitted only when expressly authorized by the subscription tier, add-on or separate written agreement; Section 3.1 notes third-party data may require additional direct provider agreements, exchange rules and fees. Source: https://twelvedata.com/terms
- Twelve Data's current support guide explicitly classifies charts/prices shown in a customer app or client portal as external use and lists Venture or Enterprise for external display; Enterprise+ is required for redistribution into another company's system. Source: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- Its attribution guide requires “Data provided by Twelve Data” (with a link) next to externally displayed data, including under the chart/table/widget. Source: https://support.twelvedata.com/en/articles/12647398-attribution-rules
- BINER Member displays market reference to members, so a visual-only feed still constitutes external display. The actual BINER Twelve Data subscription tier, account-specific dataset access, third-party/exchange entitlements and exact four-pair/five-timeframe responses remain BELUM DIKETAHUI. No commercial/display permission is claimed.
- Market Reference remains NO-GO until the account entitlement and exact pair/timeframe coverage are evidenced. The data must remain separate from outcome, payout and Koin value.
