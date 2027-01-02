# Run 561 — Market Reference source, provider, freshness and licensing audit

**Timestamp:** 2026-12-27T23:25:36+07:00 (Asia/Jakarta)  
**Task ID:** G0-561-MARKET-REFERENCE-FOUR-SYMBOL-PROVIDER-FRESHNESS-AND-LICENSING-AUDIT-001  
**Mode:** source read-only; provider documentation read-only; production D1 SELECT-only; Cloudflare control-plane read-only.

## 1. Authority and baseline identity

- Reopened Library archive: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- Repository: `aryaandrayugabali01-hue/bin`.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`; pre-run HEAD `1f7fa1f089b2e0ecd609734b728d4cd2f315494a`.
- Worker: `biner`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; traffic 100%.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 2. Current main source verification

Source blobs read from main:

- `src/market-data.js`: `d6913319fcdf4268022f8ef6cee02b157f24fc43`.
- `src/ui.js`: `bb73f7d4692acde9a56854ede8ba950310c8e3b9`.
- `src/koin-engine.js`: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- `src/index.js`: `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`.

Verified findings:

1. The legacy market module uses Kraken, Binance and CoinGecko. Its required ticker bases are PAXG, BTC, ETH, BNB, SOL and XRP, plus USDT. It does not map EUR/USD. GOLD/PAXG is a PAXG proxy, not direct XAU/USD.
2. Chart interval map supports 1m, 5m, 15m and 1H, but not the required 30m interval. Supported chart symbols are PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; EUR/USD is not accepted.
3. Ticker cache TTL is 5 seconds, with stale cache fallback up to 60 seconds. Ticker request timeout is 5 seconds and chart timeout is 7 seconds. `updatedAt` is assigned from local fetch time; the legacy module does not preserve provider quote timestamp as the displayed freshness field.
4. Koin Home and Arena list the four approved labels but show `Feed visual belum tersedia` / `Market Reference belum tersedia`. Koin Member does not load the legacy `/api/market` endpoint; its loader fetches Koin policy, account, rounds and optional ledger only.
5. `src/koin-engine.js` contains no import or call to `src/market-data.js`. Source-level outcome isolation remains confirmed.

The generic public `GET /api/market` endpoint is still backed by the legacy market module; it is not the Koin Market Reference implementation.

## 3. Official Biquote provider contract

Official documentation rechecked on 2026-12-27:

- API reference: https://api.biquote.io/docs/
- Terms: https://api.biquote.io/terms.html

Documented capabilities and limits:

- Read endpoints are public and do not require an API key; the API advertises open CORS.
- `GET /api/{symbol}` exposes `timestamp`, `marketState`, `stale`, `quoteAgeSeconds` and `lastQuoteAt`.
- Closed markets can return HTTP 200 with the last known quote and `marketState=closed`; this is not a fresh quote. `allowStale=false` returns 404 when a quote is older than five minutes.
- `GET /api/latest` batches multiple symbols.
- OHLC intervals include 1m, 5m, 15m, 30m and 1h.
- Anonymous rate limit is documented as 15,000 requests/minute/IP. HTTP 429 includes `Retry-After`; HTTP 503 indicates the market-data store is unavailable.
- Terms last updated 30 September 2026 permit use, display and caching in a product, including commercial products. They prohibit raw-feed redistribution through a public API or bulk data product.
- The provider describes the feed as indicative and aggregated from third parties. Upstream-source terms may also apply. The free service has no SLA and no uptime, timeliness or completeness warranty.

This is a plausible visual-data source contract, not production acceptance. The source integration, upstream rights, exact quote freshness and fallback behaviour must still be proven.

## 4. Existing live-provider evidence and this run's probe

Prior exact-symbol QA remains:

- Run 554 at 2026-12-27T18:02:15+07:00: exact symbol mapping 4/4; OHLC 20/20 endpoints returned HTTP 200 and valid bars across 1m/5m/15m/30m/1h.
- At that probe, BTCUSDT and ETHUSDT were fresh; XAUUSD and EURUSD were closed/stale. Their strict `allowStale=false` requests returned 404.
- Run 556 at 2026-12-27T19:34:36+07:00 rechecked quotes: BTCUSDT and ETHUSDT fresh (0 seconds); XAUUSD and EURUSD closed/stale (236,674 and 225,039 seconds). Current quote acceptance was 2/4 fresh.

A new Browser Rendering API probe was attempted during this run for all four quotes and 20 OHLC symbol/timeframe combinations. Cloudflare Browser Rendering returned HTTP 429 / error 2001 and requested a 27,312-second wait. This is a Cloudflare Browser Rendering control-plane rate limit, not a Biquote provider response. No retry was made. Therefore a current 23:25 WIB provider response is **BELUM DIKETAHUI**; the last accepted live quote snapshot is Run 556.

No symbol substitution was made or inferred. The current provider evidence does not satisfy the required 4/4 fresh quote condition.

## 5. Current production D1 read-only snapshot

Direct D1 Studio queries were SELECT-only:

- Latest applied migration: ID 28, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- Role/status aggregate: 1 Admin/CLOSED, 4 Member/ACTIVE, 11 Member/CLOSED.
- Verified ACTIVE Members: 0.
- Owner rows: 0; `owner_guard` rows: 0; `admin_user_assignments` table absent.
- Koin accounts, Admin operations, Koin ledger, rounds, policy versions, policy audit and batch rows: all 0.
- `USER_REGISTERED` audit events: 15; latest event timestamp `2026-12-27T15:44:20.903Z`. No user IDs or PII were selected. Exact linkage of the latest event to the active-member count delta was not inspected and remains **BELUM DIKETAHUI**.
- Every successful query reported `rowsWritten=0`; `changed_db=false`.

The increase from 3 to 4 ACTIVE Members compared with Run 560 is observed. It does not resolve the Owner or verified-Member blocker: production still has no Owner, no owner_guard row, no active Admin and no verified ACTIVE Member.

## 6. Decision

**Market Reference: NO-GO.**

Reasons:

- Current main Koin UI is still placeholder-only and is not wired to a live Koin feed.
- Current main market module lacks the approved direct XAU/USD and EUR/USD mapping and the 30m interval.
- Prior Biquote QA proved 4/4 symbol mapping and 20/20 OHLC responses, but only 2/4 current quotes were fresh in the latest accepted probe.
- This run's fresh provider probe was blocked by Cloudflare Browser Rendering HTTP 429; current quote state is BELUM DIKETAHUI.
- Biquote's terms allow product display/caching but provide no SLA and retain possible upstream-source terms. Upstream rights and a production freshness acceptance threshold remain open.
- Outcome isolation is source-confirmed; no market data is consumed by the Koin outcome engine.

## 7. Safety

No source code, public/auth page, Worker, D1 schema/data, binding, secret, domain, traffic, user, balance, ledger, round or settlement was changed. No production migration, provisioning, payment, DML or deployment occurred.
