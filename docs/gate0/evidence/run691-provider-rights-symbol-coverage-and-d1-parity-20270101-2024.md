# Run G0-R691 — provider rights, symbol coverage and live D1 parity

**Timestamp:** 2027-01-01T20:24:31.419+07:00 (Asia/Jakarta; D1 read timestamp 2027-01-01T13:24:31.419Z)  
**Task ID:** `G0-691-PROVIDER-COVERAGE-RIGHTS-AND-LIVE-D1-RECHECK-001`  
**Mode:** authority ZIP hash verification + GitHub source/PR/CI reads + Cloudflare Worker diagram metadata + production D1 SELECT-only + official provider documentation review.

## Authority and repository identity

- Library archive: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256 verified in the active runtime: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (MATCH). ZIP listing succeeded.
- Repository: `aryaandrayugabali01-hue/bin`.
- Main HEAD: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Existing audit branch HEAD before this run's documentation commits: `3db4811df1a1c03d5c80e4b4e228f74cc7b07362`.
- PR #183 head: `9a6b38ae3a76139cd851538b3b78bce35a551606`; open, unmerged, mergeable, Ready for review.
- Main CI #53107088704: SUCCESS. PR #183 exact-head CI #53119331234: SUCCESS, 422/422; production deploy SKIPPED.
- PR #183 review submissions: none. Requested reviewers: none. GitHub Codex review comment says the review failed and its usage limit was reached; independent review remains unresolved.

## Cloudflare production identity and D1 read-only evidence

- Worker: `biner`, active version 89, traffic 100%.
- Active version ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Binding: `DB` → `biner-db`.
- D1 UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 contains 24 tables. Applied migration count: 28. Latest: `0028_winrate_multiplier_contract.sql`.
- Read-only aggregate query results: active Owner=0; owner_guard=0; active Admin=0; Koin accounts=0; Koin ledger=0; rounds=0; active Global policy=0; legacy batch rows=0; batch INSERT guard=0; batch UPDATE guard=0.
- The schema still allows `koin_policy_versions.distribution_mode='BATCH_QUOTA'`; `koin_policy_batches` only has the no-delete trigger. The current D1 does not have the INSERT/UPDATE retirement guards.
- Live round stake validation trigger still has a 10,000,000-cent ceiling (100,000.00 Koin), not the approved 5,000,000-cent ceiling (50,000.00 Koin).
- D1 Studio accepted only SELECT statements; metadata reported `rowsWritten=0`. No DDL/DML/migration was executed. `changed_db=false`.

## Current-main source recheck

Source blobs:
- `src/ui.js`: `42ff35cb316b221f7deb80b0598f4f821d11be34`.
- `src/index.js`: `d44b03c4647336718de6e3e606899743bdec4a81`.
- `src/market-data.js`: `bc918d5466e2a308682e8bd54561ed3f8d0c2357`.
- `src/koin-engine.js`: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.

Verified facts:
- Authenticated Member refresh skips `GET /api/market`; the route serves the legacy ticker snapshot to other clients.
- The market module uses 24-hour ticker data for PAXG/BTC/ETH/BNB/SOL/XRP, with a five-second cache TTL, 60-second stale fallback and five-second provider timeout. It does not provide the four-symbol/five-timeframe Member OHLC feed.
- Member Arena lists BTC/USDT, ETH/USDT, XAU/USD and EUR/USD but still renders quote/chart placeholders. No 1m/5m/15m/30m/1H timeframe selector exists.
- Member confirmation does not display the exact required BOS disclosure. Member outcome UI accepts WIN/LOSS while the server terminal values are MENANG/KALAH.
- `src/koin-engine.js` validates the selected symbol but does not use market prices for outcome or payout. Source-level Market Reference separation remains PASS.

## Official provider capability and licensing recheck

### Kraken
- Official Spot WebSocket OHLC docs support 1, 5, 15, 30 and 60-minute intervals, matching the requested chart intervals.
- The current Kraken market matrix lists BTC and ETH against USDT. The same market list identifies Tether Gold as XAUT, not physical-gold XAU/USD; XAUT/USD and PAXG are not acceptable substitutions for the locked XAU/USD symbol.
- Kraken's current CLI documentation lists EUR/USD among its 12 forex pairs, but a direct public OHLC pair response for the exact EUR/USD instrument was not obtained in this run. Exact public OHLC coverage for EUR/USD therefore remains BELUM DIKETAHUI.
- Kraken's API notice requires prior permission for certain non-personal commercial uses of public endpoint data, including market data. BINER's permission is not evidenced. Public market endpoints are unauthenticated, but this does not prove commercial display rights.

### Twelve Data
- Its Forex API v2 documentation (published 28 November 2026) describes 1,500+ fiat pairs, continuous mid-price WebSocket updates, OHLC intervals from one minute to one month, and coverage including EUR/USD and precious metals such as XAU.
- The public documentation does not establish the exact `XAU/USD` catalog entry for BINER's account. The authenticated `/forex_pairs` catalog response is still required.
- Twelve Data's crypto documentation describes 180+ exchanges and 10,000+ crypto pairs. The exact `BTC/USDT` and `ETH/USDT` entries for the intended account were not retrieved from its current symbol catalog; remain BELUM DIKETAHUI for that provider.
- Twelve Data's business pricing says external display to customers/users requires a business plan; the free Basic plan is evaluation-only and not licensed for commercial use. Price data displayed outside the United States needs additional approval; redistribution requires a separate agreement. BINER's plan, exchange permissions and approvals are not evidenced.

### Provider conclusion
- Kraken is documented for the requested OHLC intervals and BTC/USDT + ETH/USDT; exact XAU/USD coverage is not established and the commercial permission is not evidenced.
- Twelve Data is a documented candidate for forex/metals coverage and the requested intraday interval range, but exact account-level symbol entries and commercial/exchange licensing remain unverified.
- No provider has yet been accepted as the complete, licensed four-symbol feed. No provider credentials were read or printed.
- Required next evidence: authorized account catalog responses for all four exact symbols, written commercial/exchange display permission for the intended user geography, and a tested plan-specific rate-limit/retry/freshness contract.

## Gate 0 decision and change statement

**Gate 0: NO-GO.** Market Reference is still NO-GO; Owner custody/provisioning and production schema parity are still NO-GO; PR #183 still lacks independent review. No production Worker, D1, binding, secret, traffic, public/auth page, user, balance, ledger, round or settlement changed. No production deployment, migration, restore or rollback occurred.

## Official references checked 1 January 2027

- Kraken OHLC: https://docs.kraken.com/exchange/api-reference/spot-websocket-v1/ohlc
- Kraken current markets: https://support.kraken.com/articles/kraken-markets
- Kraken CLI supported forex pairs: https://docs.kraken.com/home/cli
- Kraken public API use notice: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- Twelve Data Forex API v2: https://support.twelvedata.com/en/articles/12520817-forex-api-v2
- Twelve Data symbol catalog guidance: https://support.twelvedata.com/en/articles/5620513-how-to-find-all-available-symbols-at-twelve-data
- Twelve Data business pricing and external display: https://twelvedata.com/pricing-business
- Twelve Data commercial/personal use guidance: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
