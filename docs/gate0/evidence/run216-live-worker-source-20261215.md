# Run 216 — authoritative package, active Worker, D1 and PR revalidation

**Captured:** 2026-12-15T13:08:20.277Z / 2026-12-15T20:08:20.277+07:00 (Asia/Jakarta)  
**Mode:** production read-only; audit branch only; no production mutation.

## 1. Authority and repository identity

- Package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- Archive SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- Root `README.md` is the controlling specification.
- `MANIFEST.json`: all 64/64 listed files match declared byte length and SHA-256; 0 failures.
- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch before this run: `audit/gate0-v11` at `51c61c7d7b6a0cbd0d5667c0c83b0a61ee92981d`.
- No `CODEOWNERS` file at repository root or `.github/CODEOWNERS`; GitHub branch API reports `main protected=false`.

## 2. Deployed Worker identity

Cloudflare Worker API and direct script download:

- Worker: `biner`; active version number **89**.
- Active version ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Deployment created: `2026-12-15T04:30:16.168586Z`; strategy percentage, version traffic **100%**.
- Version script ETag: `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Version runtime: compatibility date `2026-11-16`, `nodejs_compat`, scheduled + fetch handlers.
- Custom domain: `biner.my.id`; D1 binding name `DB`.
- D1 binding UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Version metadata has no Git commit annotation; exact deployed source commit mapping remains **BELUM DIKETAHUI**.
- Active Worker binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `DB`. Owner credential/bootstrap secret names are absent from the active version. Secret values were not retrieved.

## 3. Production D1 metadata and SELECT-only state

- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production, APAC.
- 24 tables; file size 438,272 bytes.
- Applied migrations: 28; latest ID/name `28 / 0028_winrate_multiplier_contract.sql`.
- Current Time Travel bookmark: `00000375-00000000-00005142-24dd86e852365b565f0c3cfb177be6e1`.
- Role counts: active Admin 1; active Member 3; Owner 0.
- `owner_guard`: 0 rows.
- `koin_accounts`: 0; `koin_ledger`: 0; `koin_policy_versions`: 0; `koin_policy_batches`: 0; `koin_rounds`: 0; `koin_policy_audit`: 0.
- `koin_policy_control`: singleton row exists, `is_paused=0`; no effective Global policy exists.
- Legacy `wallets`: 18 rows.
- All production D1 operations in this run were SELECT/metadata reads. Every returned query meta reported `rows_written=0` and `changed_db=false`.

### Actual trigger evidence

Production `sqlite_master` confirms:

- `koin_policy_config_only_winrate`: Global policy insert must use `PROBABILITY`; batch size must be NULL.
- `koin_round_probability_only`: round insert rejects any mode other than `PROBABILITY`, any batch ID/position, and snapshots whose payout bounds are not 18,500–19,500 bp.
- `koin_round_validate_settlement`: winning profit percent is constrained to 85–95 and total multiplier to 18,500–19,500 bp.
- `koin_round_reserve_stake`: after round insert, available Koin moves to reserved and a `ROUND_RESERVED` ledger event is inserted.
- `koin_round_apply_settlement`: RUNNING→SETTLED updates reserved/available balances and writes one win/loss ledger event.
- `koin_round_validate_settlement`: settlement is restricted to the stored planned outcome, due time, immutable snapshot, and sufficient reserved balance.

The materialized balance source is `koin_accounts.available_cents/reserved_cents`; `koin_ledger` is the append-only audit/event record. No Koin account or ledger data is provisioned in production.

## 4. Active Worker source audit

The deployed script was downloaded through Cloudflare's read-only Worker Script API and inspected directly. The deployed code currently contains these Koin endpoints:

- Member: `GET /api/koin/policy`, `GET /api/koin/account`, `GET|POST /api/koin/rounds`, `GET /api/koin/ledger`, and round detail `GET /api/koin/rounds/:id`.
- Admin: `GET /api/admin/koin/overview`, `GET /api/admin/koin/policies`, `POST /api/admin/koin/policies/global`, `POST /api/admin/koin/policies/per-user`, `POST /api/admin/koin/pause`, `GET /api/admin/koin/audit`, `GET /api/admin/koin/batches`, plus account/provision endpoints.

Verified mismatches against the active ZIP:

1. Deployed `currentUser()` checks session token hash, expiry and ACTIVE status, but does not enforce the singleton `owner_guard`. The active Worker therefore does not have the Owner guard fix.
2. `resolvePolicy()` hardcodes `distributionMode: PROBABILITY`; no `BATCH_QUOTA` allocator/order randomizer/partial-batch accounting exists.
3. `insertPolicy()` rejects `distributionMode`, `mode`, and `batchSize`; Global mode is fixed to PROBABILITY.
4. Deployed payout constants are 85–95% profit and 1.85–1.95 total return, not the ZIP's 89–95% profit and 1.89–1.95 total return.
5. Deployed round validator still accepts legacy `.vxc` symbols. Current main source accepts `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`; production Worker/source drift is present.
6. Current engine imposes 100.00–100,000.00 Koin stake bounds. No such bounds were found in active ZIP documentation; the value is an unsupported implementation assumption.
7. Settlement selects at most 100 due RUNNING rounds per sweep and uses a conditional RUNNING→SETTLED update. Failed rows remain RUNNING for a later scheduled retry; no automatic refund path was observed.

Main source references (main branch):

- `src/index.js:82-100` — currentUser session query; no owner_guard.
- `src/koin-engine.js:114-145` — Global/Per User precedence and hardcoded PROBABILITY.
- `src/koin-engine.js:163-194` — settlement and 85–95 payout constants.
- `src/koin-engine.js:196-215` — 100–100,000 stake bounds and current symbol set.
- `src/koin-engine.js:334-398` — Admin policy insert rejects mode/batch fields.
- `migrations/0028_winrate_multiplier_contract.sql:4-10,40-60,102-105` — production payout and probability-only constraints.
- `migrations/0027_koin_payout_factor_range.sql:26,107-160` — original payout/settlement trigger contract.

## 5. Market reference source audit

Main `src/market-data.js`:

- Chart intervals include 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M; **30m is missing**.
- Ticker required bases are PAXG, BTC, ETH, BNB, SOL, XRP, plus USDT; EUR/USD is absent.
- Providers/fallback order: Kraken → Binance → CoinGecko.
- Gold is represented by PAXG/PAXGUSDT proxy, not direct XAU/USD.
- Ticker cache TTL is 5 seconds; max stale fallback is 60 seconds.
- Chart cache TTL is 5 seconds; cached chart fallback is 60 seconds.
- `getLiveTradeMarketData()` accepts PAXG, BTC, ETH, BNB, SOL, XRP, GOLD; EUR/USD is unsupported.
- Public route `GET /api/market` exists; no dedicated `/api/koin/market` endpoint is present. Koin Arena remains disconnected from the required visual-only reference set.

References: `src/market-data.js:1-4,55-80,175-215,217-332,334-365`; `src/index.js:437,485`.

## 6. PR #102 candidate and CI

- PR #102: `security/owner-guard-final-mainline-20261215` → `main`.
- Exact head: `ed75d3fc2ba633744852531d2bf8f6d6bfe6b928`.
- Compare API: 29 commits ahead, 0 behind; 10 files changed. No public page/UI files changed.
- PR remains OPEN and unmerged; review submissions 0; requested reviewers null.
- No CODEOWNERS file; main branch protection is disabled.
- Exact-head Actions run #1314 / `49545200651`: SUCCESS; 361/361 tests pass; full 30-migration local D1 test pass; `npm run check` pass; production deployment job SKIPPED.
- Candidate adds Owner guard validation, atomic Owner bootstrap/session/audit, same-origin write guard, and dual IP+username login rate limiting before managed Admin PBKDF2.
- Candidate adds a 878-line Wrangler + isolated local D1 integration test file with five integration suites; tests assert all D1 commands are local and never remote.
- These are positive candidate-source/CI findings, **not** independent human security review and **not** production deployment.

Candidate source references: `src/index.js:92-99,364-408,427-482,503-520,824-914`; `tests/gate0-owner-guard-source.test.mjs:7-40`; `tests/owner-bootstrap-wrangler-d1.integration.test.mjs:11-23,214,494,630,711,798`.

## 7. Public route recheck

- Cloudflare Browser Rendering `content` returned root `/` HTTP 200, title `Biner | BINER`, HTML response length 580,921 characters.
- The next Browser Rendering request for `/privacy` was rate-limited (HTTP 429, Retry-After 10 seconds); subsequent route checks were not sent. Screenshot capture was also rate-limited (HTTP 429), so no new screenshot/hash was produced in this run.
- Web direct open of `https://biner.my.id/` was inaccessible and search returned no indexed results.
- Existing run215 evidence remains the last complete 40-route smoke and screenshot set. Do not infer current statuses for the remaining routes from the root result.

## 8. Decision and change declaration

**Gate 0: NO-GO.** Critical blockers remain: production Owner guard absent; PR #102 has no independent review; production D1 is at migration 0028; BATCH_QUOTA is rejected; payout range is wrong; stake limits are unsupported; production Koin account/ledger/round/policy data are empty; market symbols/timeframes/provider mapping do not meet the ZIP; restore and Worker rollback are unverified; current public route recheck was rate-limited.

Production/public change declaration:

- Public pages: NO.
- Production Worker: NO.
- Production D1: NO.
- Balances/ledger/rounds/settlements/users: NO.
- Production secrets: NO.
- Migrations/DDL/DML/provisioning: NO.
- D1 write meta: `rows_written=0`; `changed_db=false`.

**Next exact task:** obtain an independent human security review for PR #102 and run the existing manual production-snapshot restore workflow into isolated local/QA D1. In parallel, continue the independent market-reference and public-route checks. No functional round/ledger/schema/provisioning phase may start until the Gate 0 decision matrix is GO.


## Follow-up public screenshot capture

- A second Browser Rendering attempt after the 10-second rate-limit window succeeded during the 2026-12-15T13:10Z–13:11Z UTC capture window (exact second not recorded).
- Screenshot: docs/gate0/evidence/public/run216-20261215/home-390x844.jpeg.base64.
- SHA-256 of decoded JPEG bytes: ab4ab629e9fae24ab01b25f7c226f252095e1d8061f66c4fd39e3f6dc97f4946.
- Bytes: 42,298; viewport 390×844, DPR 1, mobile touch; Chrome 152 Android 13 Pixel 7 user agent.
- Worker v89 remained at 100% traffic. Screenshot is public root only; it does not close the remaining route smoke.
- GitHub evidence commits: ab566201071d7ebc94f8343ae35b09fbcd9365bd (image base64) and 28f349cc7be0417af54e1c6ff78509786bdb061a (metadata).
