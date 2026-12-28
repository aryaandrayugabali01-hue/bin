# Run 573 — Biquote provider freshness and failure-mode evidence

**Task:** `G0-573-MARKET-REFERENCE-PROVIDER-FRESHNESS-AND-FAILURE-MODE-AUDIT-001`
**Runtime check:** 2026-12-28T00:29:46.595Z (07:29:46.595 WIB)
**Repository:** `aryaandrayugabali01-hue/bin`
**Main:** `242fe22363af465aa926dbb27acfd1e89f68d711`
**Audit branch:** `audit/gate0-v11`
**Audit script commit:** `ff9c23aa85eb0a34e7510c1d3af1926e436067fd`

## Authority package
- File: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- SHA-256 was recomputed from the materialized Library file and matched exactly.
- Root README and required governing documents were read.

## External provider runtime result
Workflow: [BINER Gate0 Four-Symbol Market Reference QA #2](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52195246994)
Status: **SUCCESS**
Artifact ID: `18010705727`
Artifact SHA-256: `53d55f02e137c78435da9894d05be84b835ce9b7bfdc9045818d978b27c7fd44`

| Check | Result |
|---|---|
| Provider health | HTTP 200, healthy, Redis connected |
| Unknown symbol | HTTP 404, expected |
| Batch latest | HTTP 200 |
| Quote mapping | 4/4 PASS |
| Strict fresh quotes | 4/4 PASS |
| OHLC symbol/timeframe pairs | 20/20 PASS |
| Valid bars | 21/21 per pair |
| Runtime status | RUNTIME_PASS |

Quote samples:
- BTC/USDT → BTCUSDT, `aggr`, age 0 seconds.
- ETH/USDT → ETHUSDT, `aggr`, age 0 seconds.
- XAU/USD → XAUUSD, `ScoreCM.com`, age 0 seconds.
- EUR/USD → EURUSD, `ScoreCM.com`, age 1 second.

All four quotes had valid bid/ask/mid, `marketState=open`, `stale=false`, and strict `allowStale=false` HTTP 200.

Timeframes: 1m, 5m, 15m, 30m, 1h. All 20 OHLC requests returned HTTP 200 and 21 valid bars each. Returned bar order was descending. Latest bar ages were 42s, 282s, 882s, 1782s and 1782s respectively in this sample.

## Provider terms and failure modes
The provider terms page (last updated 30 September 2026) permits use/display/cache inside a product, prohibits reselling or redistributing raw quotes/OHLC, warns that upstream-source terms may also apply, calls the data indicative, and provides no SLA. Separate rights for the observed `aggr` and `ScoreCM.com` sources remain **BELUM DIKETAHUI**.

- Unknown symbol 404: directly tested and PASS.
- Stale quote cutoff: the probe enforces strict `allowStale=false`; the four sampled quotes were fresh. The documented strict stale threshold remains 300 seconds.
- 429: not intentionally induced. The probe captures `Retry-After` if returned. Provider terms currently state 15,000 requests/minute/IP and allow the limit to change.
- 503/upstream outage: not induced in this run.
- SignalR disconnect/reconnect/resubscription/backfill: BELUM DIKETAHUI.
- No artificial provider load was generated.

## Current BINER source integration
- `src/ui.js` blob `bb73f7d4692acde9a56854ede8ba950310c8e3b9`: Koin home/Arena/all-symbols still render placeholder quote/chart values (lines 5068–5075, 5085–5086, 5093–5094, 5102–5108).
- `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`: `GET /api/market` calls the legacy generic `getLiveMarketSnapshot` (lines 653–659).
- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`: legacy PAXG/BTC/ETH/BNB/SOL/XRP providers; no accepted XAUUSD/EURUSD/30m Koin mapping.
- `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: validates canonical Koin symbols but has no market-data import/call. This supports visual-only outcome isolation, not feed integration.

## Production baseline read-only refresh
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `https://biner.my.id`.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 24 application tables.
- Latest applied migration: `0028_winrate_multiplier_contract.sql`.
- SELECT-only aggregate: Owner 0, owner_guard 0, Koin accounts 0, Koin ledger 0, Koin rounds 0, policy versions 0.
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner secret names are absent. No secret values were read.
- Direct D1 Query API SELECT metadata: `changed_db=false`, `rows_written=0`.

## Decision
**External Biquote runtime: PASS. BINER Market Reference Gate 0: NO-GO. Overall Gate 0: NO-GO.**

The external feed is now demonstrated fresh for all approved symbols/timeframes, but the actual Koin UI/API integration, source-rights review, 429/503 recovery and SignalR reconnection remain unaccepted. No functional phase or production release is authorized.

No public page, production Worker, D1, balance, ledger, round, settlement, user, secret or binding was changed.
## Additional upstream-rights findings

- Biquote official Terms of Use: https://api.biquote.io/terms.html (last updated 30 September 2026). The terms permit in-product use, display and caching, prohibit raw-feed redistribution, state that original-source terms may apply, describe prices as indicative, and provide no SLA.
- ScoreCM official Terms & Conditions: https://www.scorecm.com/en/company/legal-documents/terms-and-conditions. Section 8.4 restricts republishing/distributing/reproducing content from ScoreCM Electronic Systems without prior written consent; section 8.7 says electronic content may not be real-time or fully updated.
- The Biquote response labels XAUUSD/EURUSD source as ScoreCM.com, but it is not established whether those exact quote observations are sourced from ScoreCM Electronic Systems or what downstream rights Biquote holds. The aggr source label for BTCUSDT/ETHUSDT is not publicly identified in the reviewed material. Both are BELUM DIKETAHUI. No infringement conclusion is made.
- Result: Biquote-level in-product display permission is not sufficient by itself to close underlying-source licensing. Written source-rights evidence remains required before production display.