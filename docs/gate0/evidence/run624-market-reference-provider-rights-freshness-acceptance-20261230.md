# Run 624 — Market Reference provider rights, freshness, and acceptance

**Task ID:** `G0-624-MARKET-REFERENCE-PROVIDER-RIGHTS-FRESHNESS-ACCEPTANCE-001`  
**Timestamp:** `2026-12-30T07:26:49+07:00` (Asia/Jakarta)  
**Decision:** `GATE 0 NO-GO` — Market Reference acceptance remains incomplete.

## 1. Authority and baseline identity

- Reopened `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; exact filename verified.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (matches the owner-provided authority hash).
- `unzip -t`: PASS, no compressed-data errors.
- Repository `aryaandrayugabali01-hue/bin`: `main` = `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch `audit/gate0-v11` before this run = `75bc80ec1dd7b3a57810e159ecc2656502e0a85d`.
- Production Worker `biner`: version `89`, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%; deployment created `2026-12-15T04:30:16.168586Z`.
- Production D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; `d1_migrations` ends at `0028_winrate_multiplier_contract.sql`; 28 applied migration rows and 24 application tables were observed through read-only SQL.
- D1 access was SELECT-only. `rows_written=0`; no database state was changed.

## 2. Current production and main-source findings

Source blobs re-read on current `main`:
- `src/market-data.js`: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- `src/ui.js`: `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.
- `src/index.js`: `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`.
- `src/koin-engine.js`: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.

Observed implementation:
- `src/ui.js:4063-4073`: authenticated users (`state.user`) bypass `/api/market`; the public market request is only made when no user is present.
- `src/ui.js:5068`, `5079-5108`: the four required Koin symbols are rendered with em-dash prices and explicit feed-unavailable text. Arena chart and all-symbol rows are placeholders; no live quote, timestamp, stale, disconnected, or retry state is wired.
- `src/market-data.js:1-4`: legacy chart intervals include `1m`, `5m`, `15m`, `1H`, `4H`, `1D`, `1W`, `1M`; the required `30m` interval is absent.
- `src/market-data.js:55-80`, `179-214`, `217-296`: the public feed is Kraken → Binance → CoinGecko for PAXG/BTC/ETH/BNB/SOL/XRP plus a synthetic USDT row. Gold uses PAXG as a proxy, not XAU/USD. EUR/USD is not mapped.
- `src/market-data.js:175-190`, `299-332`, `334-365`: legacy caches use 5-second TTL and up to 60-second stale fallback; request timeouts are 5–7 seconds. `updatedAt` is generated from local fetch time, not a provider event timestamp. The chart helper accepts PAXG/BTC/ETH/BNB/SOL/XRP/GOLD only and is not called by the authenticated Koin UI.
- `src/index.js:129-131`, `653-659`: `GET /api/market` exposes the separate legacy public snapshot and a generic unavailable response; it is not the authenticated Koin Market Reference feed.
- `src/koin-engine.js:187-205`: server-side outcome and profit component are selected independently of market prices. Source-level outcome isolation remains PASS.
- The deployed v89 Worker bundle was inspected through the Cloudflare version-content API. It still contains legacy `.vxc` identifiers such as `XAUUSD.vxc`, `BTCUSD.vxc`, `EURUSD.vxc`, `XAGUSD.vxc`, and `ETHUSD.vxc`; the canonical `BTC/USDT`, `ETH/USDT`, and `XAU/USD` strings were not present in the deployed bundle. This is deployed-version evidence, not an assumption from current `main`.

## 3. Biquote public symbol and API documentation

Public symbol pages were rechecked on 30 December 2026:

| Required display symbol | Biquote instrument | Public-page evidence |
|---|---|---|
| BTC/USDT | `BTCUSDT` | [BTCUSDT instrument page](https://api.biquote.io/crypto/btcusdt) |
| ETH/USDT | `ETHUSDT` | [ETHUSDT page](https://api.biquote.io/crypto/ethusdt); page identifies ETH / USDT and `source=arwenprime.com` |
| XAU/USD | `XAUUSD` | [XAUUSD page](https://api.biquote.io/commodities/xauusd); page identifies Gold / US Dollar and `source=arwenprime.com` |
| EUR/USD | `EURUSD` | [EURUSD page](https://api.biquote.io/forex/eurusd); page identifies Euro / US Dollar and `source=arwenprime.com` |

These pages establish public instrument identifiers and labels. They do **not** establish that all four instruments were returned in the current `/api/active` response or that all 20 required OHLC combinations currently return usable bars.

Biquote API docs (`https://api.biquote.io/docs/`) state:
- Read endpoints are public, require no API key/signup, and have open CORS. `/api/latest` batches multiple symbols; the SignalR tick stream is currently unmetered.
- Anonymous REST limit is 15,000 requests/minute/IP. A 429 includes `Retry-After: 60`; 503 store errors include `Retry-After`; 400 is invalid parameters; 404 is unknown symbol or no quote for more than seven days.
- Tick response schema documents `timestamp` (UTC), `source`, `marketState`, `stale`, `quoteAgeSeconds`, and `lastQuoteAt`. `marketState=closed` may return HTTP 200 with the last known quote when stale data is allowed. `allowStale=false` returns 404 once a quote is more than five minutes old.
- OHLC docs list `1m`, `5m`, `15m`, `30m`, and `1h`, with `openTime` in UTC and `isOpen` for the unfinished bar. `backfilled=true` bars may be reconstructed from source history and may differ from a live mid-price bar.
- SignalR has no sequence numbers; older updates can be dropped under load. Reconnect requires resubscription and gap filling from `/api/{symbol}/history`.
- The symbol catalogue documentation says only about 280 of roughly 1,700 catalogue instruments quote at any moment; `isActive` is not equivalent to live availability.

## 4. Direct live endpoint acceptance attempts

- Attempted all four strict latest-tick endpoints: `/api/BTCUSDT?allowStale=false`, `/api/ETHUSDT?allowStale=false`, `/api/XAUUSD?allowStale=false`, `/api/EURUSD?allowStale=false`.
- Attempted all 20 OHLC combinations: four instruments × `1m`, `5m`, `15m`, `30m`, `1h`.
- The web retrieval layer returned `URL is not accessible` for each direct REST/OHLC endpoint. Container `curl` also failed DNS resolution before an HTTP response was received.
- This is an execution-network access limitation, **not** evidence that Biquote is down or that the instruments are unavailable. No live JSON payload, live source field, live timestamp, `marketState`, `quoteAgeSeconds`, or 20/20 OHLC acceptance is claimed.

## 5. Provider rights and upstream-source review

| Provider | Current evidence | BINER entitlement status |
|---|---|---|
| Biquote | Terms last updated 30 Sep 2026 permit display/cache inside a product only to the extent Biquote can grant rights. Raw-feed redistribution, public API exposure, bulk downloads and sublicensing are prohibited. Data is indicative and may be delayed, interrupted, incomplete or wrong. No SLA, uptime guarantee or advance change notice. | **BELUM DIKETAHUI** — upstream rights may apply; no BINER-specific written grant captured. |
| Arwen Prime (Biquote page source) | Public terms last updated 16 Oct 2026 say prices are derived from liquidity-provider quotes; CFDs are OTC and not traded on a regulated exchange. Public client terms do not provide a downstream market-data display licence to BINER. | **BELUM DIKETAHUI** — obtain written upstream display permission or a documented rights chain. |
| Kraken | Official API documentation says certain non-personal commercial use of public market data requires prior permission. | **BELUM DIKETAHUI** — no permission evidence captured. |
| Binance | API Market Data Terms last updated 4 Dec 2026 grant a non-commercial CC BY-NC-SA 4.0 licence; commercial utilization requires a separate written enterprise data licence. | **BELUM DIKETAHUI** — no enterprise licence or approved non-commercial classification captured. |
| CoinGecko | API Terms latest version 5 Sep 2025 prohibit use of the API for or to promote gambling. | **BELUM DIKETAHUI** — legal/product classification of BINER's closed-loop non-cash simulation against this clause has not been established; no written provider clearance captured. |
| Twelve Data | Not used by current `main`; its external-display guidance requires a qualifying business entitlement/add-on and applicable exchange approvals. | Not selected; no BINER entitlement evidenced. |

Primary legal/API sources:
- Biquote terms: https://api.biquote.io/terms.html
- Biquote API docs: https://api.biquote.io/docs/
- Arwen Prime legal documents: https://arwenprime.com/en/legal/
- Kraken API market-data documentation: https://docs.kraken.com/api/docs/rest-api/get-ohlc-data/
- Binance API Market Data Terms: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- CoinGecko API Terms: https://www.coingecko.com/en/api_terms
- Twelve Data external display guidance: https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data

## 6. Candidate-only PR check

- PR #166 remains **open / Draft / unmerged**.
- Its candidate catalog contains 12 instruments, six intervals, `is5mEnabled=false` for all catalog rows, and `fxReferencePair: USD/IDR`; it also declares `INTERNAL_NOMINAL_PER_COIN_IDR = 100`.
- That candidate does not satisfy the locked four-symbol/five-timeframe Market Reference contract and contains a Koin/Rupiah conversion that conflicts with the current BOS authority. It is not production evidence and was not merged, cherry-picked, or modified in this run.

## 7. Gate 0 decision

- **Technical symbol mapping:** PARTIAL PASS — public Biquote pages expose the four required instrument identifiers; direct API active-list and quote payloads remain unverified.
- **Timeframe contract:** PARTIAL — Biquote docs list all five required intervals, but all 20 symbol/interval endpoints remain unverified.
- **Provider rights:** NO-GO — Biquote's upstream source is Arwen Prime; no written upstream display grant for BINER is evidenced. Other current-main providers also have unresolved licensing conditions.
- **Freshness and recovery:** PARTIAL — provider docs expose the needed UTC timestamp/state/age fields and documented 429/503/reconnect behavior; current Koin UI does not consume these fields and has no accepted app-level stale threshold or failure-state implementation.
- **Production integration:** NO-GO — Koin Member still renders placeholders and does not fetch the generic public market endpoint. Deployed v89 remains on legacy UI/feed architecture.
- **Outcome isolation:** PASS at source level — Koin outcome engine does not consume Market Reference data.

**Overall Gate 0 Market Reference: NO-GO.** Required blockers are upstream rights, direct live JSON evidence, 20/20 OHLC acceptance, approved application freshness threshold, and verified loading/missing/stale/closed/disconnected/rate-limit/provider-error/fallback behavior.

## 8. Boundary and next exact work

- No source code, workflow, PR candidate, public/auth page, production Worker, Worker binding/secret, D1 schema/data, domain, traffic, user, balance, ledger, round, outcome, settlement, or payment state was changed.
- D1 work was SELECT-only (`rows_written=0`, `changed_db=false`). No migration, provisioning, restore, or deployment was run.
- Next task: `G0-625-MARKET-REFERENCE-DIRECT-API-AND-UPSTREAM-ENTITLEMENT-ACCEPTANCE-001` — obtain a permitted network/runner for four live quote payloads and 20 OHLC responses, capture provider timestamp/source/state/age, and close the upstream rights chain with written permission or a provider whose external-display rights are explicit.