# Gate 0 — external API consumer inventory (Run 145)

**Task:** G0-API-EXTERNAL-CONSUMER-INVENTORY-157 — CLOSED  
**Timestamp:** 2026-12-13T11:31:30+07:00 (Asia/Jakarta)  
**Source baseline:** main 109877939349191b5951fd765bf57c581642762e  
**Mode:** source-only inventory; no runtime mutation, no outbound test request.  
**Evidence blobs:** src/index.js 7223896e43dfb229afc0d0d1e7d84a41874dbd18; src/ui.js bd414ee9187e4690a13b92da92634bc5d75a82a8; src/market-data.js d6913319fcdf4268022f8ef6cee02b157f24fc43; wrangler.jsonc e413ba3f6f7005e860617ee98336f97a177cdfd5; .github/workflows/deploy.yml 396d8d33421a8c761d3e393ef58e08acd7ce5dc1.

## 1. First-party browser consumers

- UI helper api(path, options) uses fetch(path) with credentials: include and JSON; requests are same-origin relative paths.
- CSP connect-src is self. Worker response headers do not include Access-Control-Allow-Origin or Access-Control-Allow-Methods, and no OPTIONS/preflight handler was found. No supported cross-origin browser API consumer is identified.
- The UI contains 31 literal /api path references, including current auth/profile/notification routes and legacy deposit/withdrawal/exchange/trade/Dipay callsites. These must be reconciled against the route inventory; a literal callsite alone does not prove an active backend route.
- Public unauthenticated market snapshot is fetched from /api/market. The authenticated Koin Member UI does not call the final Koin-specific visual-reference adapter because none exists.

## 2. Google OAuth outbound consumers

- OIDC discovery: GET https://accounts.google.com/.well-known/openid-configuration.
- JWKS: GET the jwks_uri returned by discovery; source validates the expected Google issuer, authorization endpoint, token endpoint and Google JWKS host.
- Token exchange: POST to the discovered Google token endpoint (expected oauth2.googleapis.com/token).
- Browser redirect uses the discovered authorization endpoint; callback defaults to https://biner.my.id/api/auth/google/callback.
- Worker bindings include GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET; secret values were not read.
- These are active authentication integrations and are separate from Koin outcome logic.

## 3. Market provider consumers

- Binance: data-api.binance.vision with api.binance.com fallback; ticker and legacy chart/candles/depth.
- Kraken: api.kraken.com; ticker, OHLC and order book.
- CoinGecko: api.coingecko.com; ticker fallback.
- Ticker fetch timeout: 5 seconds; chart fetch timeout: 7 seconds.
- Ticker cache TTL: 5 seconds; stale fallback maximum: 60 seconds. Chart cache TTL: 5 seconds; stale fallback maximum: 60 seconds.
- updatedAt is assigned from the Worker fetch time, not a provider-supplied event timestamp.
- Public /api/market returns getLiveMarketSnapshot(). Query variants with rates or symbol are caught by the legacy-route guard and return 410.
- getLiveTradeMarketData() is exported from market-data.js but is not imported by current src/index.js. No active Koin chart endpoint/adapter was found.

## 4. Final-spec market parity gap

- Existing symbols are BTC/USDT, ETH/USDT, BNB/USDT, SOL/USDT, XRP/USDT and PAXG/USDT; GOLD maps to PAXG proxy.
- Direct XAU/USD and EUR/USD are absent.
- Existing intervals include 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M; required 30m is absent.
- No provider source timestamp, stale threshold contract, or Koin-specific loading/missing/stale/disconnect/error state contract is wired into a Koin screen.
- Market data is not used as an outcome source; the Koin outcome engine itself is absent.

## 5. Retired payment/trading integration

- DIPAY_BASE_URL and DIPAY_CALLBACK_URL remain as source constants, but the active legacy route guard returns 410 LEGACY_FEATURE_DISABLED for Dipay callback/invoice/status and legacy deposit/withdrawal/exchange/trade endpoints before their handlers.
- DIPAY_BASE_URL has no active outbound fetch call in current src/index.js. The old UI still contains dormant Dipay/deposit strings and handlers; PR #53 route allowlist is a non-production candidate and is not merged.
- No active Dipay webhook/third-party payment consumer is established by current main source.
- Public MOU signing is a capability-token browser route, not an active external service callback.

## 6. Deployment consumer

- Existing GitHub Actions workflow validates on pull_request and main push; only main push or workflow_dispatch on main can deploy the existing Worker.
- Deployment uses a GitHub Actions Cloudflare token secret (CLOUDFLARE_API_TOKEN, CF_API_TOKEN, or CLOUDFLARE_TOKEN). Values were not read.
- No additional Worker, domain, D1, or Cloudflare account is declared in wrangler.jsonc.

## Decision

External consumer source inventory is now mapped. It does not close Gate 0: final Koin Market Reference parity and Koin API/data/outcome integration remain absent; current-main legacy Member route boundary is still awaiting PR #53 integration under change control. No production source or configuration changed.
