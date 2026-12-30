# Gate 0 Run 628 — migration, Owner bootstrap, and release parity

**Timestamp:** 2026-12-30T11:31:02+07:00 (Asia/Jakarta)  
**Mode:** production read-only inspection; candidate QA evidence only  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original package name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Authority package integrity

- Actual ZIP SHA-256 matches the expected value exactly.
- `MANIFEST.json` declares 64 payload files; all 64 file sizes and SHA-256 values match.
- ZIP integrity test passed; root `README.md` is present.
- The 19 December BOS override remains controlling for payout component `r=0.85–0.95`, step 0.01; the immutable ZIP's older 0.89 lower bound is superseded only for that exact decision.

## 2. Current resource identity

- GitHub `main`: `242fe22363af465aa926dbb27acfd1e89f68d711` (2026-12-23T19:23:58Z).
- Existing audit branch: `audit/gate0-v11`, HEAD `92da71610dfcda544bf08e4aad18d171df51e239`.
- Existing candidate branch for PR #170: `qa/gate0-owner-auth-clean-main-20261224-run468`, HEAD `0acfa1cbdfa98558907480fbee969c6940d5558e`.
- Cloudflare Worker: `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production, 24 application tables, 446,464 bytes.
- Applied migration head: `0028_winrate_multiplier_contract.sql`.

## 3. Direct production D1 read-only evidence

The following statements were SELECT-only. Returned metadata for each successful query showed `rows_written=0` and `changed_db=false`.

- Latest migration query confirms migration 0028 is the highest applied migration; 0029–0033 and candidate 0035/0039/0040 are not applied.
- Aggregate role/status: Admin/CLOSED=1; User/ACTIVE=4; User/CLOSED=11; Owner=0.
- Owner/auth schema: `owner_guard` rows=0; active Owner=0; active Admin=0; `admin_user_assignments` table absent; `users.auth_epoch` absent; `sessions.auth_epoch` absent.
- Koin rows: accounts=0; Admin operations=0; ledger=0; rounds=0; policy versions=0; policy audit=0; policy batches=0.
- Production stake trigger still accepts 10,000–10,000,000 cents (100.00–100,000.00 Koin). Migration 0032's 5,000,000-cent cap is not live.
- Existing production triggers `koin_policy_config_only_winrate` and `koin_round_probability_only` restrict new policy/round inserts to PROBABILITY with no batch fields. The batch table itself has only `koin_policy_batches_no_delete`; 0033/0040 INSERT/UPDATE retirement and legacy immutability guards are not live.
- Production settlement trigger accepts `win_profit_percent` 85–95 and total multiplier 18,500–19,500 bp, consistent with BOS's 19 December correction.

## 4. Owner credentials and candidate bootstrap path

Cloudflare secret metadata was read by name/type only; no secret values were accessed. Current names are `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.

Candidate PR #170 source evidence:

- `src/index.js:504` — Owner singleton creation checks `owner_guard`, rejects conflicting/multiple Owner rows, and creates the singleton only when absent.
- `src/index.js:561` — direct Owner login requires the paired Owner credentials and calls the guarded Owner creation path; Admin accounts are not auto-created by legacy Admin secrets.
- `migrations/0035_auth_session_generation.sql` adds session/user `auth_epoch`; `migrations/0039_admin_user_assignments.sql` adds exclusive Admin–Member assignment; `migrations/0040_retire_batch_quota_write_paths.sql` completes BATCH_QUOTA write/immutability guards. These exist on the candidate branch only.
- `src/index.js:1176–1205` — Owner-only Admin creation inserts the first active Admin and, in the same D1 batch, idempotently seeds the initial Global policy at 50.00% with PROBABILITY and a matching audit event attributed to that Admin.
- `tests/admin-assignment-restored-d1-http.integration.test.mjs:316–325` verifies exactly one Global 50.00% policy and audit event, with Admin A as actor, not Owner.
- `migrations/0031_seed_global_winrate_50.sql` on the candidate branch seeds only when an active Admin exists; the Owner-only test intentionally expects no seed. The Admin-creation path covers the case where migration 0031 ran before the first Admin existed.

## 5. Candidate QA and release protection

PR #170 remains OPEN / DRAFT / UNMERGED at exact HEAD `0acfa1cbdfa98558907480fbee969c6940d5558e`, with zero formal review submissions and zero requested reviewers.

- Biner CI `52618328309`: SUCCESS, 518/519 passed, 0 failed, 1 intentional restore-only skip.
- Snapshot restore `52618320744`: SUCCESS, 519/519 passed, isolated local D1 only.
- G0-537 Owner/Admin/Global-50 QA `52618320765`: SUCCESS, 518/519 passed, 0 failed, 1 intentional restore-only skip; acceptance marker PASS.
- Current audit branch CI `52671730390`: SUCCESS on exact audit HEAD `92da71610dfcda544bf08e4aad18d171df51e239`; validation job passed and production deploy job was SKIPPED.
- Candidate `.github/workflows/deploy.yml:139–174` performs Owner secret/singleton preflight, deploys the schema-aware Worker before applying pending D1 migrations, and retains the schema-aware Worker rollback target. Production dispatch requires explicit release, D1 migration, and Worker deploy approvals plus exact Gate 0 GO, backup/restore, rollback, and production-environment protection checks.
- Main branch metadata reports `protected=false`; direct branch-protection API access returned 403. Production Environment required-reviewer/self-review configuration remains BELUM DIKETAHUI. PR #170 has no independent reviewer yet.

## 6. Decision and boundaries

**Gate 0 remains NO-GO.** Production Owner custody, Owner credential bindings, auth_epoch, Admin–Member assignment, 50,000 Koin cap, full batch retirement guards, public/live acceptance, market rights/UI failure states, and independent release approval are not proven in production.

The web reader could not retrieve `https://biner.my.id/` on this run; no new public HTTP status is claimed. The existing public baseline remains retained from prior evidence.

No public/auth page, production Worker, D1 schema/data, secret, binding, domain, traffic, user, balance, ledger, round, outcome, settlement, or payment state was changed. No migration, DDL, DML, provisioning, deployment, or restore was performed.


## 7. Koin Market Reference source map

- Candidate `src/ui.js:4908–4915` loads only Koin policy/account/rounds/ledger; it does not call `/api/market`.
- `src/ui.js:5074–5081` shows the four Home symbols as dashes with “Feed visual belum tersedia”; `src/ui.js:5091–5114` shows Arena/all-symbol chart and quote placeholders. No Koin market timeframe control is present.
- The `/api/market?symbol=…&interval=…` call at `src/ui.js:3844` belongs to legacy trade pages only.
- `src/market-data.js:1–4` supports 1m/5m/15m/1H but not 30m. `src/market-data.js:175–183,299–332` shows 5-second cache, 60-second stale fallback, Kraken → Binance → CoinGecko provider order, and bases PAXG/BTC/ETH/BNB/SOL/XRP. `src/market-data.js:334–340` permits PAXG/BTC/ETH/BNB/SOL/XRP/GOLD; GOLD is a PAXG proxy, not a verified XAU/USD quote, and EUR/USD is unsupported.
- `tests/member-koin-ui.test.mjs:58–102` verifies canonical labels but asserts the placeholder state and no API call from the modal. Generic provider tests do not prove Koin-specific feed or failure-state behavior.
- Upstream rights, Koin loading/missing/stale/disconnect/429/503/reconnect behavior and four-symbol/timeframe mapping remain BELUM DIKETAHUI / not accepted.


## 8. Public provider and licensing check

- Biquote API docs (checked 2026-12-30): no-key read API, `/api/latest` batch quotes, OHLC intervals 1m/5m/15m/30m/1h, timestamp/marketState/stale/quoteAgeSeconds, 404 for stale quotes with `allowStale=false`, 429/503 Retry-After. Docs examples show BTCUSD/XAUUSD/EURUSD; BTCUSDT and ETHUSDT availability was not verified. https://api.biquote.io/docs/
- Biquote Terms last updated 30 September 2026 allow in-product display only to the extent of rights Biquote can grant, prohibit raw-feed redistribution, and make use subject to upstream-source terms; no SLA. https://api.biquote.io/terms.html
- Arwen Prime's reviewed legal terms (last updated 16 October 2026) say its prices derive from liquidity-provider quotes; an explicit downstream display licence was not found. https://arwenprime.com/en/legal/
- Binance Market Data Terms (4 December 2026) restrict the grant to non-commercial CC BY-NC-SA 4.0; commercial use requires a separate written enterprise data licence. https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- Kraken requires prior permission for non-personal commercial use of public endpoint data. https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- CoinGecko requires a paid plan and prominent attribution for customer-facing commercial display; free Demo/keyless use has no commercial rights. https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses
- BINER's commercial/non-commercial classification and written provider permission records are BELUM DIKETAHUI. The closed-loop non-cash decision alone does not prove an upstream licence.


## 9. Public route revalidation attempt

- Attempted GET/HEAD revalidation for `/`, `/login`, `/register`, `/privacy`, and `/terms`. Web reader failed with an internal access error; direct HTTP attempt failed at DNS resolution (`Could not resolve host: biner.my.id`).
- No fresh HTTP status or screenshot is claimed. The prior public baseline remains historical evidence; live revalidation is BELUM DIKETAHUI.


## 10. Market API route behavior

- Candidate `src/index.js:710–717` classifies `GET /api/market?symbol=…` and `?rates=…` as legacy financial routes, returning 410 `LEGACY_FEATURE_DISABLED`.
- Plain `GET /api/market` at `src/index.js:785–793` returns the generic market snapshot only; it does not map the required Koin symbols/timeframes.
- The legacy trade UI still calls the query variant at `src/ui.js:3844`; Koin `loadMemberKoinData()` does not call it.
