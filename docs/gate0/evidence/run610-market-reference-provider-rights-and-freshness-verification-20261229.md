# Run 610 — Market Reference provider rights and freshness verification

- Timestamp: 2026-12-29T20:22:46+07:00 (Asia/Jakarta).
- Task ID: `G0-610-MARKET-REFERENCE-PROVIDER-RIGHTS-AND-FRESHNESS-VERIFICATION-001`.
- Authority package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Archive integrity: PASS; embedded manifest: 64/64 file hashes PASS.
- Repository: `aryaandrayugabali01-hue/bin`; main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch `audit/gate0-v11` pre-run HEAD `1c942b91372644001e9ca07e5a51e84fdfd3fd67`.
- Mode: read-only audit. No production or source-code writes.

## 1. Current deployed and database identity

- Worker `biner`: active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, traffic 100%, deployment timestamp `2026-12-15T04:30:16.168586Z`.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- Read-only aggregate query: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`, `owner_guard=0`.
- D1 query metadata: `rows_written=0`, `changed_db=false`.
- Downloaded deployed Worker script bundle read-only (2,570,802 bytes). Bundle contains Kraken, Binance and CoinGecko endpoints; no Biquote endpoint strings were found. This confirms the active Worker still carries the legacy market module, not the candidate Biquote feed.

## 2. Current-main source inspection

| Source | Blob SHA | Verified behavior |
|---|---|---|
| `src/market-data.js` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | Legacy ticker order Kraken → Binance → CoinGecko; PAXG/BTC/ETH/BNB/SOL/XRP plus synthetic USDT; 5-second cache, up to 60-second stale fallback; provider timestamp is not consumed and `updatedAt` is local fetch time. Legacy chart path uses Binance → Kraken, supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD and lacks 30m; GOLD maps to PAXG proxy. |
| `src/index.js` | `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` | `GET /api/market` returns the legacy public snapshot; failures return unavailable/empty data. It is not a Koin-specific feed. |
| `src/ui.js` | `bb73f7d4692acde9a56854ede8ba950310c8e3b9` | Authenticated Member refresh skips `/api/market`; Home and Arena render the four canonical symbols as placeholders. Koin Arena has round-duration controls but no 1m/5m/15m/30m/1H chart-timeframe selector. |
| `src/koin-engine.js` | `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` | Round validation accepts the four canonical labels; settlement selects the server-side profit component and does not consume market prices. Market remains outcome-isolated. |
| `tests/market-fallback.test.mjs` | `c9424f34a5c99b0dc3d30ec06028136ea2ef547a` | Tests legacy Kraken/Binance/CoinGecko fallback and 60-second stale cache only. |
| `tests/trade-market-data-regression.test.mjs` | `18146f221fdb72e779f7c5f72efd828f8d6c56db` | Tests legacy chart/order-book path and PAXG proxy mapping, not the Koin four-symbol/five-timeframe feed. |

Relevant line ranges: `src/index.js:653-662`; `src/market-data.js:175-318,334-366`; `src/ui.js:4060-4074,5068-5108`; `src/koin-engine.js:187-200`.

## 3. Current public Biquote instrument-page observation

Public instrument pages retrieved on 29 December 2026 now show `arwenprime.com` as the source for all four current instruments:

| BINER label | Biquote symbol/page | Current public page source label | Evidence |
|---|---|---|---|
| BTC/USDT | BTCUSDT — `https://api.biquote.io/crypto/btcusdt` | `arwenprime.com` | Search-indexed page, current crawl |
| ETH/USDT | ETHUSDT — `https://api.biquote.io/crypto/ethusdt` | `arwenprime.com` | Opened page, lines 10-16 and 61 |
| XAU/USD | XAUUSD — `https://api.biquote.io/commodities/xauusd` | `arwenprime.com` | Opened page, lines 10-16 and 61 |
| EUR/USD | EURUSD — `https://api.biquote.io/forex/eurusd` | `arwenprime.com` | Opened page, lines 10-16 and 61 |

This differs from Run 597's public-page snapshot where ETHUSDT was labelled `aggr`. It is evidence that public page source labels can change. These pages are not raw API responses; the live tick `source` field for this execution remains **BELUM DIKETAHUI**.

Direct API retrieval was attempted for all four `GET /api/{symbol}?allowStale=false` endpoints and all four 30m OHLC endpoints on both `api.biquote.io` and `biquote.io`. The web retrieval channel returned “URL is not accessible” for those API URLs. This is an inspection-path limitation, not proof that the provider service is down. No current 4/4 runtime quote or 20/20 OHLC result is claimed.

## 4. Biquote API contract and terms

Official documentation (`https://api.biquote.io/docs/`) currently states:

- Public REST read endpoints require no API key and have open CORS; use `/api/latest` for batched symbols or SignalR `/hubs/tick` for live streaming.
- Anonymous REST limit: 15,000 requests/minute/IP; 429 returns `Retry-After: 60`; 503 includes `Retry-After`; 404 means unknown symbol or no quote for over seven days.
- Tick fields include UTC `timestamp`, `source`, `marketState`, `stale`, `quoteAgeSeconds` and `lastQuoteAt`. With `allowStale=false`, a quote older than five minutes returns 404. A closed market can return 200 with the last quote and `marketState=closed`.
- OHLC supports 1m, 5m, 15m, 30m and 1h; `openTime` is UTC and the current bar is `isOpen=true`. `backfilled=true` bars may use bid or last-trade history instead of mid and can differ by about half a spread.
- SignalR tick events have no sequence numbers; older updates may be dropped under load. Reconnect requires re-subscription and history gap-fill; candle subscriptions also do not survive reconnect.

Biquote Terms of Use, last updated 30 September 2026 (`https://api.biquote.io/terms.html`), permit display/cache inside a product only to the extent Biquote can grant the rights. They prohibit raw-feed resale, redistribution through a public API, bulk downloads and sublicensing. They state upstream terms may apply, sources/instruments may change without notice, and the free service has no SLA or uptime guarantee. The current terms therefore do not establish upstream permission for the observed Arwen Prime source.

Arwen Prime's published legal page (`https://arwenprime.com/en/legal/`) describes CFD execution and prices derived from liquidity providers. No downstream BINER display/API licence was found in that published page. Written permission from Arwen Prime and/or the underlying liquidity providers remains **BELUM DIKETAHUI**.

## 5. Other legacy-provider rights

- Kraken's official API guide says prior permission is required for certain non-personal commercial use of public endpoints, including market data. No BINER permission is evidenced.
- Binance API Market Data Terms (4 December 2026) grant CC BY-NC-SA 4.0 non-commercial use and expressly require a separate written enterprise data licence for commercial utilization. No executed BINER licence is evidenced.
- CoinGecko's current licensing guidance allows customer-facing commercial display on paid plans with attribution; free Demo/keyless use is not a commercial licence, and redistribution/resale require custom rights. Its API Terms also prohibit using the API to promote gambling. Whether that clause applies to BINER's closed-loop, non-cash Koin simulation is **BELUM DIKETAHUI**; no legal conclusion is made and no paid plan is evidenced.
- Twelve Data's Terms (last updated 28 November 2026) limit external display to subscription tiers/add-ons or separate written agreement; third-party/exchange permissions remain the customer's responsibility. Its business plans permit customer-facing display subject to exchange licensing, require additional approval for non-US price data, and require a separate agreement for redistribution. No BINER account, plan or licence is evidenced.

The 19 December BOS product correction makes Koin non-cash with no IDR value/exchange rate and keeps Market Reference visual-only. That product rule does not itself prove a provider's commercial-use, gambling, exchange or upstream-data permissions.

## 6. Gate 0 result

**Market Reference: NO-GO. Overall Gate 0 remains NO-GO.**

Verified:
- Active Worker v89/100% still contains the legacy Kraken/Binance/CoinGecko market module; no Biquote integration is deployed.
- Current-main Koin Member has four visual placeholders and no Koin chart timeframe selector or live quote/cache/recovery path.
- Market price is not consumed by the Koin outcome engine.
- Biquote's published technical freshness, error, OHLC and reconnect contract is documented.
- Current Biquote public pages label all four required instruments as sourced from Arwen Prime.

Critical items still open:
- Direct current REST quote and 20 OHLC runtime response evidence, including actual `source`, UTC timestamp, quote age, stale/closed state and per-timeframe `isOpen/backfilled`.
- Written upstream display permission and evidence that Biquote can grant the rights for all four instruments; source changes need a documented rights/notification process.
- BINER-specific stale threshold, closed/missing/disconnected states, retry/backoff and reconnect recovery acceptance.
- Koin visual feed integration and 1m/5m/15m/30m/1H selector, to be considered only after Gate 0 GO.

No code/test change was made in this run. No test suite was run because this was a documentation-only audit. Existing tests were inspected, not executed.

## 7. Production change boundary

- Public pages/auth pages: unchanged.
- Production Worker: unchanged.
- Production D1: SELECT-only; `rows_written=0`, `changed_db=false`.
- Balances, ledger, rounds, settlements and users: unchanged.
- Secrets, bindings, domain, traffic and deployment: unchanged.

## 8. Exact next task

`G0-611-MARKET-RUNTIME-QUOTE-AND-UPSTREAM-ENTITLEMENT-RECHECK-001`

Continue the first incomplete Gate 0 market item: obtain current direct quote/OHLC response evidence for the four canonical instruments; verify upstream permission/terms against the current Arwen Prime source; keep the feed visual-only and isolated from outcome; record BELUM DIKETAHUI where direct runtime or written permission is unavailable.
