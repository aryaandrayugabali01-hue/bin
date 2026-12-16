# Gate 0 Evidence — API External Consumer and Market Source Scan

**Timestamp:** 2026-12-14T17:45:39+07:00 (Asia/Jakarta)  
**Task:** `G0-API-EXTERNAL-CONSUMER-ATTRIBUTION-179`  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`, main `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`

## Source evidence inspected

| File | Main blob | Findings |
|---|---|---|
| `src/index.js` | `7223896e43dfb229afc0d0d1e7d84a41874dbd18` | 3 actual outbound fetch call sites for Google OIDC discovery, JWKS and authorization-code exchange; legacy Dipay constants appear once each but are not used by a fetch call |
| `src/ui.js` | `bd414ee9187e4690a13b92da92634bc5d75a82a8` | 38 calls to the same-origin API helper; 31 distinct literal `/api/` base paths; one fetch call is the shared helper |
| `src/market-data.js` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | Server-to-server provider calls to Kraken, Binance and CoinGecko |
| `wrangler.jsonc` | `e413ba3f6f7005e860617ee98336f97a177cdfd5` | Existing Worker `biner`, entry `src/index.js`, D1 binding `DB` to `biner-db`; no service binding, queue or cron declaration |

## API callers and inbound consumer evidence

- The only in-repository browser caller found is the same-origin UI helper. It uses relative `/api/` paths; the source scan found 38 helper call sites and 31 distinct literal path prefixes. Dynamic path suffixes are not counted as separate base paths.
- Worker outbound identity integration is Google OIDC: discovery at `accounts.google.com`, JWKS via the discovered Google URI, and token exchange via the discovered token endpoint.
- The old `DIPAY_BASE_URL` and `DIPAY_CALLBACK_URL` constants remain in source but each occurs only once. `/api/dipay/callback`, invoice creation and invoice status are short-circuited by `isLegacyFinancialApiRoute` to HTTP 410 before normal route dispatch. No active outbound Dipay fetch call was found.
- The Worker variable named `CORS_HEADERS` contains security headers only. No `Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, or explicit OPTIONS handler exists in current main. Cross-origin browser use is not an evidenced supported contract.
- Source code cannot enumerate clients outside the repository. Earlier 24-hour telemetry evidence recorded same-host traffic only, but clients without Origin/Referer and consumers outside that window remain **BELUM DIKETAHUI**. A fresh Cloudflare log/trace query was not available in this execution.
- The live custom domain `https://biner.my.id` was recorded in the last verified Cloudflare snapshot; current deployment/traffic was not refreshed here.

## Market-provider source scan

- Generic ticker fallback order: Kraken → Binance → CoinGecko.
- Required generic ticker bases: PAXG, BTC, ETH, BNB, SOL and XRP; USDT is a fixed reference row.
- Ticker cache TTL: 5 seconds; maximum stale cache age: 60 seconds; provider timeout: 5 seconds.
- Candle/chart helper: Binance then Kraken; cache 5 seconds; maximum stale cache age 60 seconds; request timeout 7 seconds.
- Candle intervals: 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M. 30m is absent.
- Gold maps to PAXGUSD/PAXGUSDT proxy; no direct XAU/USD feed. EUR/USD is absent.
- The active Worker imports `getLiveMarketSnapshot`; the separate `getLiveTradeMarketData` helper is not wired to the Koin Arena. Koin's four-symbol/five-timeframe reference remains a visual placeholder, not a live provider integration or outcome source.

## Validation and impact

- Audit PR #60 head `833240734dfb2d3af43687c2d08996228ae280db` passed Actions #49268046257: source pack PASS, `npm run check` PASS, `npm test` 300/300 PASS, 0 failures, 0 skips; production deploy SKIPPED.
- This is a source-level inventory, not proof of all live external consumers or current traffic.
- No production Worker, D1, public/auth page, user, session, secret, balance, ledger, round or settlement changed.
- No DDL/DML, migration, provisioning, deployment, backup or restore occurred.

## Decision

External caller identity remains **BELUM DIKETAHUI** pending live telemetry. Current source supports only the same-origin browser client; no CORS contract or active Dipay callback is evidenced. Koin market provider mapping does not meet the locked symbols/timeframes. Gate 0 remains **NO-GO**.
