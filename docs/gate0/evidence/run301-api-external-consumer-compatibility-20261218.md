# Run 301 — API external-consumer and deployed route-compatibility review

**Captured:** 2026-12-18T18:42:47.187+07:00  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Main HEAD:** `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`  
**Audit branch:** `audit/gate0-v11`, pre-run HEAD `c7e1b3f6f85c185f33423c47023a48292886fa11`  
**Execution mode:** read-only Cloudflare metadata/source/telemetry and GitHub source review; audit documentation only.

## 1. Authoritative package verification

- SHA-256 matched the required value exactly.
- `unzip -t` passed with no archive errors.
- Root `README.md` was read. It explicitly states that the package is the active product authority, that source/API/database/deployment completion must be proven independently, and that Top Up/payment flows are outside this scope.

## 2. Deployed Worker provenance

- Worker: `biner`, version **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, **100% traffic**.
- Cloudflare's read-only script download contained a 1,204,895-character `index.js` code part and a 1,365,540-character source map.
- SHA-256 of the downloaded code part: `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`.
- SHA-256 of the source-map JSON: `148e7bd4b18a18c8d1ec089705861855f78f77b9c4a24b68bef3520c641d2742`.
- The 9 embedded `sourcesContent` modules were hashed and compared with GitHub at `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`: **9/9 exact SHA-256 matches**.
- GitHub compare reports current main `3999a6df6d46c9ea416d26fcd1eb48c75354ba73` is **30 commits ahead, 0 behind** the v89 source commit. Therefore v89 provenance is proven, but v89 is not the current-main build.

| Deployed source module | SHA-256 |
|---|---|
| `src/public-shell.js` | `6bce816f8e8e89dddfa1e364c4555e302ebbc57e84c77d328812807b4580b3dc` |
| `src/ui.js` | `a0caf5218af84c013db043abb1c751a23fc037789f2fd0542edabccf8d312e41` |
| `src/legal-pages.js` | `182fcdeaa4c6a406833c7934aa86c7b26de219aa50a9c967678afcc301e13fa9` |
| `src/market-data.js` | `dbc4c28261631fda1a93ac6fb58d2c1f27a64cd1ffbe45ccd3cfe423671e838c` |
| `src/static-assets-core.js` | `b27908a2a97d6a66e5c981a3b32b206a6d1a3bc22fa74e0113cb409e2aa7db92` |
| `src/static-assets-extra.js` | `6539d5b83e3be13bc8436f4aa229d72b568f3a5177c0f607d08236954d73b9cf` |
| `src/static-assets-brand.js` | `a941a1461c7cd310a296fbc4d0d5805eda4d3b453bdc92f20424913516ead9dd` |
| `src/koin-engine.js` | `9b95404287d9ee2d05014cb500f4bd05b1ac3044670bd1320c84ed85c7caeca6` |
| `src/index.js` | `364ef8680c91e1c89856bdfa8a794de00640525d49f227eac60dac0464fc278e` |

## 3. API and frontend compatibility delta: production v89 versus current main

Source comparison is against the proven v89 source commit, not an assumption that current main is deployed.

| Surface | Deployed v89 source | Current main | Result |
|---|---|---|---|
| Member Koin UI | The v89 `src/ui.js` has no Member calls to `/api/koin/policy`, `account`, `rounds`, or `ledger`. | Current `src/ui.js` adds those calls and POSTs `/api/koin/rounds`. | Member Koin integration is not present in the live v89 UI. |
| Admin Koin session | `/api/admin/*` selects `biner_admin_session`; `/api/admin/koin/*` is passed through `requireUser` using that cookie. | `requireKoinAdminUser` checks Admin session, then Owner session. | Owner-session access to Admin Winrate APIs is not compatible on v89. |
| Owner first-claim bootstrap | `/api/owner/*` selects `biner_owner_session`; no first-claim exception is present in the v89 dispatcher. | Current main special-cases POST `/api/owner/bootstrap` so first claim can use the Member session plus bootstrap preflight. | Production v89 does not contain the current first-claim route behavior. Production Owner readiness remains NO-GO. |
| Koin symbol allowlist | `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`. | `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`. | Deployed v89 symbol contract conflicts with the active ZIP. |
| Admin batch | GET `/api/admin/koin/batches` exists; no POST batch policy endpoint. | Same limitation; policy input rejects `distributionMode`, `mode`, and `batchSize`. | `BATCH_QUOTA` remains unimplemented; Gate 0 NO-GO. |
| Market route | Generic `GET /api/market`; legacy chart requests carry symbol/interval query parameters. | Same route limitation; current helper still is not wired to a dedicated Member chart endpoint. | No accepted Member Market Reference contract is proven. |

Relevant current-main source blobs:
- `src/index.js`: `703d651298f3c33f82819ee94c4afff0263de876`
- `src/ui.js`: `d2b5a7cd2c54ac2da15aa976127bb141fbfbf693`
- `src/koin-engine.js`: `a7f05d48dc95c113fa9651cf179af580cceb95d2`
- `src/market-data.js`: `d6913319fcdf4268022f8ef6cee02b157f24fc43`

Current-main source references:
- `src/ui.js:3817`: same-origin `api(path)` wrapper uses `credentials: 'include'`, JSON, and optional `Idempotency-Key`.
- `src/ui.js:4077`: Member refresh calls notifications, `/api/auth/me`, and the Koin loader.
- `src/ui.js:4905-4906`: Member loader calls Koin policy/account/rounds/ledger.
- `src/ui.js:4995`: POST `/api/koin/rounds` with an idempotency key.
- `src/index.js:753-761`: current-main Admin Koin and Owner session selection.
- `src/index.js:129-160, 551-552`: Google OIDC and legacy Dipay configuration.
- `src/market-data.js:175-360`: ticker TTL 5s, max stale 60s, provider fallback Kraken → Binance → CoinGecko; chart fallback Binance → Kraken.

## 4. Observed API traffic and external consumers

Cloudflare Observability queries were run in dry/read-only mode.

**Production inbound API traffic, 24-hour window** `2026-12-17T11:35:37Z` to `2026-12-18T11:35:37Z`:

| Method / path | HTTP status | Requests |
|---|---:|---:|
| GET `/api/market` | 200 | 60 |
| GET `/api/auth/me` | 401 | 50 |
| GET `/api/owner/login` | 401 | 17 |
| GET `/api/admin/login` | 401 | 16 |
| GET `/api/health` | 200 | 5 |
| GET `/api/config` | 200 | 4 |
| GET `/api/system/info` | 401 | 1 |
| GET `/api/auth/google/start` | 302 | 1 |
| GET `/api/dipay/callback` | 410 | 1 |

- No `/api/koin/*` requests were observed in this 24-hour slice.
- The 401 rows are unauthenticated probes/requests; they do not prove a valid login failure.
- The legacy Dipay callback returned 410. No outbound Dipay request was observed.

**Outbound provider traffic, same 24-hour window:**

| Destination | Observed requests | Result |
|---|---:|---|
| `api.kraken.com/0/public/Ticker` | 55 GET | 200 |
| `accounts.google.com/.well-known/openid-configuration` | 1 GET | 200 |
| Binance / CoinGecko | 0 observed | Fallback not observed in this window |
| Dipay | 0 observed | Legacy URL constant remains; no active outbound call observed |

**External-consumer evidence:**
- Cloudflare's Worker architecture view shows no incoming Service Binding to `biner`.
- In the last 24 hours, the Worker event dataset returned no values for request `Origin` or `cf-worker` headers on `biner`.
- In the last 7 days, OTel spans for `server.address=biner.my.id` surfaced no other Worker script name besides `biner`.
- A literal `biner.my.id` search returned no hits in selected integration entrypoints across the other seven repositories visible under the linked owner. This was a targeted sample, not a complete scan of every file or environment binding.
- These observations do **not** prove that no uninstrumented or headerless external HTTP client exists. No external consumer identity or published API contract was found; mark it **BELUM DIKETAHUI**.

## 5. Gate 0 conclusion

- First-party UI consumer is source-identified; external consumer inventory is **PARTIAL / BELUM DIKETAHUI**.
- Production v89 and current main have material API/UI/auth/symbol deltas. Live production does not run the current-main Member Koin integration.
- Owner-session compatibility for Admin Koin and first-claim bootstrap is not present in v89.
- No production release or data change is authorized by this review. Gate 0 remains **NO-GO**.

## 6. Safety / change record

- Production Worker: unchanged.
- Production D1: not queried or changed in this run; the last verified baseline remains 28 applied migrations through `0028` (see Run 300 evidence).
- Balances, ledger, rounds, settlements, users, secrets: unchanged.
- Public/auth source: unchanged.
- GitHub changes: audit documentation only on `audit/gate0-v11`; no push to main and no deployment.
- Current main CI run `50277591559` / run `1779`: validate **SUCCESS**; existing Worker deployment job **SKIPPED**.
