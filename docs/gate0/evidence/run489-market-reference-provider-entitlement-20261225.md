# Run 489 — Market Reference Provider, Entitlement, and Source Isolation

- Timestamp: 2026-12-25T05:31:46+07:00 (2026-12-24T22:31:46Z).
- Mode: production read-only inspection and GitHub source audit; QA-only regression test on the existing audit branch.
- Authority package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Materialized package size: 7,873,015 bytes; `unzip -t` PASS; 65 archive entries.
- Main baseline: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this run's QA test: `32cd9c1034b83e9b3bfdccaf6dd10a67b5a3fb6d`.
- QA test commit: `77b2e53ead2ce2e5f4534b3d262be6eca0bec26c`.
- PR #60 remains Draft; head `77b2e53ead2ce2e5f4534b3d262be6eca0bec26c`.
- Worker: `biner`, v89 at 100% traffic; Cloudflare diagram shows the existing custom domain and D1 binding, and `workers.dev` still enabled.
- Domain: `https://biner.my.id`.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028`.
- D1 inspection was read-only; rows_written=0; changed_db=false.

## Source audit against current main

1. `src/market-data.js` (blob SHA `d691...`):
   - The legacy interval map includes 1m, 5m, 15m, 1H and longer intervals but no 30m.
   - The legacy GOLD/PAXG path substitutes PAXGUSDT and PAXGUSD for gold; it is not a direct XAU/USD feed.
   - The trade-market allowlist contains PAXG, BTC, ETH, BNB, SOL, XRP and GOLD, not the required EUR/USD and direct XAU/USD symbols.
   - The Binance path constructs BTCUSDT and ETHUSDT requests, but a current exchangeInfo response for those exact symbols was not obtained in this run; live trading status remains unverified.
   - The legacy cache uses a 5-second fresh TTL and up to 60 seconds of stale fallback. Its updatedAt is generated from the server fetch time, not a verified upstream exchange event timestamp.
2. `src/ui.js` (blob SHA `bb...`):
   - `loadMemberKoinData` does not call `/api/market`.
   - Member Home and Arena still render explicit Market Reference placeholder states.
   - The four required symbols appear as UI labels, not as a live data integration.
3. `src/index.js` (blob SHA `c2...`):
   - A generic public `GET /api/market` route exists.
   - The Koin Member loader does not consume that route. If licensed data is later added to this public endpoint, the external-display versus redistribution classification must be confirmed before exposing raw values.
4. `src/koin-engine.js` (blob SHA `07...`):
   - No market-data module import or live-market fetch dependency was found.
   - Server-side outcome logic is source-separated from the Market Reference feed.

## QA evidence

- Existing `tests/member-koin-ui.test.mjs` checks the four canonical labels and the visual-only disclosure, but does not prove live feed integration.
- Existing `tests/market-fallback.test.mjs` covers the legacy Kraken/Binance/CoinGecko fallback path; it does not establish the Koin Member feed.
- Added `tests/gate0-market-reference-isolation.test.mjs` on the audit branch. It verifies:
  1. Koin Member data loader does not call the legacy market endpoint.
  2. Koin outcome engine has no market-data dependency.
  3. The four Member symbols remain visual-only placeholders.
  4. The legacy provider still lacks 30m and uses a PAXG proxy for GOLD.
- Biner CI run #3072, run ID `51679321526`: PASS.
- `npm run check && npm test`: PASS; 426 tests, 426 passed, 0 failed.
- Full D1 migration history applied only to isolated local D1: PASS.
- Deploy existing BINER Worker job: SKIPPED.
- Production snapshot restore job #387, run ID `51679321532`: SKIPPED.
- PR #170 exact-head CI #3066, run ID `51670111299`: PASS; deployment SKIPPED.

## Current public provider and licensing findings checked 25 December 2026

### Twelve Data

- Forex API v2 documents 1,300+ currency pairs including EUR/USD, precious metals including XAU, and intraday intervals from 1 minute to 1 month. It states that redistribution via API or similar mechanisms requires a separate licensing agreement.
- The Commodity exchange page lists XAU/USD as its trial symbol and intraday intervals from 1 minute to 8 hours.
- The Forex exchange page lists EUR/USD as its trial symbol and intraday intervals from 1 minute to 8 hours.
- The Crypto product page advertises 1,900+ pairs and 180+ exchanges. The documented `/cryptocurrencies` catalog endpoint exists, but direct catalog queries were inaccessible through this lookup. Exact BTC/USDT and ETH/USDT catalog membership is therefore BELUM DIKETAHUI.
- Business pricing states Basic is evaluation-only and not licensed for commercial use; Venture/Enterprise cover external display subject to exchange licensing; non-US price data needs additional approval; redistribution needs a separate agreement. The support guide says app/client-portal charts are external display (Venture or Enterprise), while data sent into another company's system is redistribution (Enterprise+). The precise endpoint/data-delivery classification must be covered by a written provider agreement.
- The current Twelve Data Terms of Use are dated 28 November 2026 and restrict external display/redistribution unless expressly authorized by the subscription tier, add-on or separate written agreement.
- No BINER Twelve Data account plan, exchange approval, non-US approval or executed agreement was accessible. Entitlement is BELUM DIKETAHUI.

### Binance

- Binance API Market Data Terms v1.0, last updated 4 December 2026, apply to public API datasets and data derived from them.
- Clauses 3.1–3.4 grant a non-commercial CC BY-NC-SA 4.0 licence and state that commercial utilization requires a separate written enterprise data licence.
- Public endpoints not requiring an API key do not establish commercial display rights.
- BINER's classification under the Binance terms and any executed enterprise licence are BELUM DIKETAHUI. No Binance written commercial licence evidence was found.

### CoinGecko and Kraken

- CoinGecko's current licensing guide says paid plans include standard commercial public display with attribution; the free Demo plan does not grant commercial rights; redistribution/resale requires separately agreed custom rights.
- CoinGecko's published supported-vs-currencies sample does not list USDT. The live supported-currency response was not retrieved, so exact BTC/USDT and ETH/USDT suitability is BELUM DIKETAHUI.
- Kraken documents public unauthenticated market-data endpoints and rate limits. The reviewed public API material did not establish BINER's commercial display or redistribution rights; entitlement is BELUM DIKETAHUI.

## Gate 0 assessment

- Market Reference remains visual-only and is not an outcome input: source separation verified and regression tests PASS.
- The Koin Member feed is not integrated; UI is still placeholder.
- The current legacy provider does not satisfy the canonical symbols/timeframe contract.
- Provider entitlement, exchange licensing, non-US approval and exact BTC/USDT / ETH/USDT catalog proof are unresolved.
- Freshness, upstream event timestamps, stale thresholds and Member loading/missing/stale/disconnected states are not implemented.
- Decision: MARKET REFERENCE = NO-GO; overall Gate 0 remains NO-GO.
- No public pages, production Worker, production D1, balances, ledger, rounds, settlements, users, bindings, secrets, domain or traffic were changed.
- Next task: `G0-490-PUBLIC-BASELINE-SCREENSHOT-HASH-001`.
