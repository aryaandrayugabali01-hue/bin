# G0-RUN269 — Koin migration 0028 → 0030 compatibility audit

**TASK_ID:** G0-RUN269-LOCAL-D1-0028-TO-0030-UPGRADE-AND-PRODUCTION-SCHEMA-COMPATIBILITY  
**Timestamp:** 2026-12-17T12:27:01+07:00 (Asia/Jakarta)  
**Decision:** GATE 0 NO-GO  
**Mode:** read-only production inspection + isolated QA test only

## Authoritative package

- File: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Expected SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Actual SHA-256: MATCH
- ZIP integrity: `unzip -t` PASS; manifest 64/64 verified.
- Active references checked: root README.md; `00_PANDUAN/00_MASTER_PLAN.md`; `02_KEPUTUSAN_PRODUK_FINAL.md`; `03_CATATAN_REVISI_11_DESEMBER_2026.md`; `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`; `04_DATA_DAN_API/04_KONTRAK_DATA_DAN_INVARIANT.md`; `06_QA_DAN_RILIS/06_QA_ACCEPTANCE.md`. Archive folder excluded.

## Baseline identity

- Repository: `aryaandrayugabali01-hue/bin`
- Production main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`
- Audit branch before this evidence commit: `7d0e031e3f33c21ed577fbfe472f152a9211a1ec`
- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Production D1 read-only evidence

- `d1_migrations` latest recorded row is `0028_winrate_multiplier_contract.sql`; recorded migration count is 28. 0029 and 0030 are not recorded as applied.
- User role aggregate: 1 ACTIVE Admin, 3 ACTIVE users; no Owner row.
- `owner_guard`, Koin accounts, Koin ledger, Koin rounds, policy versions, policy batches, and policy audit each returned zero rows.
- Read-only D1 Studio queries only. Each query reported `rowsWritten=0`; execution boundary: `rows_written=0`, `changed_db=false`.
- Targeted `sqlite_master` rechecks returned a legacy-only `koin_rounds.symbol` allowlist (.vxc symbols), consistent with pre-0030 schema. One earlier broad schema scan returned a contradictory canonical-symbol definition; two later targeted reads returned the legacy-only definition. Treat exact production schema provenance as **BELUM DIKETAHUI** until a production snapshot is restored into isolated local D1 and compared.

## Verified source/migration incompatibilities with the active ZIP

1. **BATCH_QUOTA is required by the active package but blocked by the current API and SQL.**
   - Active README.md lines 172–176 and `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` lines 46–53 require PROBABILITY and BATCH_QUOTA, with isolated Global/Per User batches and server-randomized order.
   - `src/koin-engine.js` lines 137–138 hard-code `distributionMode: 'PROBABILITY'`; lines 338–339 reject `distributionMode`, `mode`, and `batchSize`; lines 353–354 force Global mode to PROBABILITY and batchSize null.
   - `migrations/0028_winrate_multiplier_contract.sql` lines 24–31 rejects Global BATCH_QUOTA policy; lines 41–48 rejects BATCH_QUOTA rounds. The round table CHECK allows BATCH_QUOTA, but the trigger blocks it.
   - Existing `tests/koin-engine-d1.integration.test.mjs` lines 138–141 explicitly expects BATCH_QUOTA to be retired. That test expectation conflicts with the active package.

2. **Payout minimum is wider than the active package.**
   - Active README.md lines 119, 133, and 151 requires a random factor 0.89–0.95 in 0.01 steps.
   - `migrations/0028_winrate_multiplier_contract.sql` lines 5–6 and 102 accepts `win_profit_percent` 85–95; migration 0030 line 38 repeats 85–95. Thus 0.85–0.88 are schema-valid even though the active package minimum is 0.89.

3. **Unapproved hard stake bounds are embedded in the database.**
   - `migrations/0030_koin_canonical_market_reference_symbols.sql` line 130 enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin).
   - Active `04_DATA_DAN_API/04_KONTRAK_DATA_DAN_INVARIANT.md` line 101 explicitly marks exact minimum/maximum as BELUM DIKETAHUI. The migration's fixed bounds therefore have no verified active-package approval.

4. **Global 50% seed is pending in production.**
   - `migrations/0029_seed_global_winrate_50.sql` lines 4–10 inserts the default Global 50.00% policy only when an active Admin/Owner actor exists and no Global policy exists.
   - Production currently has one ACTIVE Admin and zero Global policy rows; migration 0029 remains unapplied. No seed was executed in production.

## Isolated migration/test execution

- Test-only branch: `test/gate0-d1-0028-0030-compat-20261217`
- Test file: `tests/gate0-migration-0028-0030-audit.test.mjs`
- Test commit: `9b8b83808e182ee507dd95ea371c1358f91f928a`
- Validation PR: #104, kept OPEN as DRAFT; not merged.
- GitHub Actions: Biner CI run #1510, run ID `49984332832`, conclusion SUCCESS.
- CI step `wrangler d1 migrations apply biner-db --local`: applied all 30 migrations to isolated local D1; no remote flag; 26 migration commands succeeded.
- `npm run check`: PASS.
- `npm test`: 348 tests, 348 pass, 0 fail. New test #71 PASS.
- Focused test reconstructs the schema through 0028, inserts synthetic QA-only Admin/Member and a pre-0030 legacy .vxc round, then applies 0029/0030 in isolated in-memory SQLite. It verifies legacy round/reservation/ledger preservation and reproduces the BATCH_QUOTA rejection and 0.88 payout acceptance.
- This CI run starts from a fresh isolated local D1; it is not a restore of the actual production snapshot.

## Remaining blocker and next task

- Existing workflow `.github/workflows/biner-gate0-production-restore.yml` is available for production snapshot export → isolated local restore → migration apply, but no previous run exists to rerun and the connected GitHub actions surface for this execution exposes fetch/rerun actions, not workflow_dispatch. Production snapshot restore therefore remains **BELUM DILAKSANAKAN**.
- Next exact task: `G0-RUN270-PRODUCTION-SNAPSHOT-RESTORE-AND-0028-TO-0030-DRILL` — run the existing manual snapshot-restore workflow when workflow-dispatch access is available; compare the restored production 0028 schema with 0029/0030 and retain only local QA results.

## Change boundary

- Runtime source: unchanged.
- Public/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Balances, ledger, rounds, settlements, users, sessions: unchanged.
- Secrets: no values read or written.
- No production migration, DDL, DML, provisioning, settlement, or deployment.

## Progress ledger entry

- Files changed on test branch: `tests/gate0-migration-0028-0030-audit.test.mjs`.
- Files changed on audit branch: this evidence record only.
- Command/test: GitHub Actions #1510; local D1 migrations 0001–0030 PASS; `npm run check` PASS; `npm test` 348/348 PASS.
- Findings: BATCH_QUOTA mismatch; payout lower-bound mismatch; hard-coded stake bounds; production snapshot restore outstanding; schema provenance needs restored-snapshot comparison.
- Gate 0: NO-GO.
- Next: `G0-RUN270-PRODUCTION-SNAPSHOT-RESTORE-AND-0028-TO-0030-DRILL`.


## Additional repository spec-drift evidence

- `tests/koin-engine.test.mjs` lines 275–281 contains the test title `BINER v1.1 formally retires BATCH_QUOTA and supports PROBABILITY only` and asserts the 15 December product amendment that retires BATCH_QUOTA.
- This assertion conflicts directly with the authoritative 11 December ZIP README.md line 172 and `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` lines 46–53, which require BATCH_QUOTA. Per the owner's active-source rule, the repository amendment/test cannot supersede the supplied ZIP; mark this test and its associated implementation restriction as a critical source-drift blocker until reconciled against the active package.


## Domain/public boundary

- Public domain: `https://biner.my.id` (existing domain; no route or page changes in this run).
- Public/auth pages, production Worker, production D1, balances, ledger, rounds, settlements, users, sessions, and secrets were not changed.


## Gate 0 item 7 — Market Reference audit (source evidence)

- Active ZIP README.md and product decision require BTC/USDT, ETH/USDT, XAU/USD, EUR/USD with 1m, 5m, 15m, 30m, and 1H; this data is visual only and must not determine round outcome.
- Koin Member UI is not connected to a feed: `src/ui.js` lines 5042 and 5048 render all four home quotes as dashes with “Feed visual belum tersedia”; lines 5059–5060 render every Arena quote as “Market Reference belum tersedia”; lines 5067–5069 render a static empty chart. The all-symbols view at lines 5074–5082 also renders dashes.
- Authenticated Member refresh does not fetch the market endpoint: `src/ui.js` lines 4062–4077 sets `marketTask=Promise.resolve()` when `state.user` exists, while the public snapshot is fetched only when unauthenticated. No Koin-specific market fetch/cache/loading/stale/error state is present in the inspected Member flow.
- The Koin round engine validates the four exact symbols in `src/koin-engine.js` lines 200–215 but has no market provider call or price dependency. This supports “visual only” outcome separation, but it does not supply the required visual feed.
- Existing non-Koin public market snapshot is unrelated: `src/market-data.js` lines 179–214 and 217–296 exposes PAXG, BTC, ETH, BNB, SOL, XRP and USDT via Kraken → Binance → CoinGecko. Gold is PAXG, not XAU/USD; EUR/USD is absent.
- Legacy chart data in `src/market-data.js` lines 1–4 supports 1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M; 30m is absent. The chart function at lines 334–365 supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD, not EUR/USD; GOLD maps to a PAXG proxy. It uses Binance then Kraken, a 5-second cache, 60-second stale fallback, and 7-second request timeout.
- Public ticker snapshot uses a 5-second TTL and 60-second stale limit at `src/market-data.js` lines 175–183 and 299–332. Ticker `updatedAt` is generated at fetch time, not taken from provider event timestamps. HTTP 429 is treated as a generic provider error; explicit Retry-After/backoff handling is BELUM DIKETAHUI.
- `src/index.js` lines 420–447 disables legacy `GET /api/market?symbol=...` requests with HTTP 410, while lines 485–491 expose only the unfiltered public snapshot. The legacy UI chart request at `src/ui.js` lines 3844–3845 still calls that symbol-query endpoint; it is not a viable Koin feed path.
- Existing market tests (`tests/market-fallback.test.mjs`, `tests/trade-market-data-regression.test.mjs`) passed in CI #1510, but they cover the legacy public/trade providers, not Koin's four required instruments or 30m interval.
- Gate 0 item 7: **NO-GO** — Koin feed, exact symbol mapping, 30m interval, provider timestamps/freshness, and Member loading/stale/disconnect states remain unimplemented or unverified. No runtime change was made.
