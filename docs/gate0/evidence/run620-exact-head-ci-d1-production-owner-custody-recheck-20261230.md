# Run 620 — exact-head CI closeout, production D1 and Owner custody recheck

**Timestamp:** 2026-12-30T03:24:28+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**ZIP integrity:** PASS; embedded manifest 64/64 file hashes and byte counts PASS, 0 mismatches.

## 1. Current identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`; pre-run HEAD `1566f03643abc176d7cb8d954e0976d86f56d1e1`.
- Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Worker v89 script ETag: `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Domain: `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 detail API: `version=production`, 24 application tables, 446,464 bytes, APAC. `sqlite_master` reports 26 table objects including `_cf_KV` and `sqlite_sequence`.
- Mode: production metadata + SELECT-only D1 inspection; GitHub CI results are non-production QA evidence.

## 2. Exact-head CI closeout

### Current main

- Biner CI run `51418185764` on main SHA `242fe22363af465aa926dbb27acfd1e89f68d711`: SUCCESS.
- Source packing, dependency installation, full local D1 migration history and validation steps: PASS.
- Regression suite: **422 passed / 422 total; 0 failed; 0 skipped**.
- Worker deployment job: SKIPPED.

### PR #170

- PR state: OPEN / DRAFT / UNMERGED.
- Exact candidate HEAD: `ba0141482fb8b42e1a501bfb15b8d528480dd940`.
- Biner CI run `52597953484`: SUCCESS on that exact HEAD.
- Source packing, dependency installation, isolated full D1 migration history and validation: PASS.
- Regression suite: **518 passed / 519 total; 0 failed; 1 skipped**.
- Worker deployment job: SKIPPED.
- Formal review submissions: **0**; requested reviewers: **0**.
- This is CI validation only. An exact-head production-snapshot restore run for `ba0141482fb8b42e1a501bfb15b8d528480dd940` was not found in the current run evidence; restore acceptance remains open.

## 3. Production D1 schema and data — read-only

Applied migration ledger contains 28 rows and ends at `0028_winrate_multiplier_contract.sql`. Migrations 0029–0033 are not applied.

Fresh role/status aggregate:

| Role | Status | Count |
|---|---|---:|
| admin | CLOSED | 1 |
| user | ACTIVE | 4 |
| user | CLOSED | 11 |
| owner | any | 0 |

Fresh counts:

| Table | Rows |
|---|---:|
| owner_guard | 0 |
| koin_accounts | 0 |
| koin_admin_operations | 0 |
| koin_ledger | 0 |
| koin_rounds | 0 |
| koin_policy_versions | 0 |
| koin_policy_audit | 0 |
| koin_policy_batches | 0 |

- `admin_user_assignments` table: absent.
- `users.auth_epoch`: absent.
- `sessions.auth_epoch`: absent.
- Worker v89 binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Required Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- Current production trigger list includes `koin_round_probability_only` and `koin_policy_batches_no_delete`, but no policy-distribution INSERT guard and no batch INSERT/UPDATE retirement guards.
- Current `koin_round_validate_stake_bounds` trigger permits up to **10,000,000 cents = 100,000.00 Koin**, not the approved 50,000.00 cap.
- Migration 0033 creates the missing policy-distribution and batch INSERT/UPDATE guards. Migration 0032 changes the new-round cap to 5,000,000 cents. Neither is live.
- Migration 0031 selects an ACTIVE Admin/Owner as the actor for Global 50.00% policy/audit seed. Production has 0 eligible actors, so the seed INSERT-SELECT has no actor and would insert no default policy/audit row before authorized Admin/Owner custody is established.

All production D1 statements were SELECT-only. Every returned query metadata record showed `rows_written=0` and `changed_db=false`. No migration, DDL or DML was run.

## 4. Owner and protected-release custody

- Owner users: 0; `owner_guard`: 0.
- Required Owner secret binding names are absent; no secret values were read or written.
- PR #170 exact-head CI is green, but the PR remains Draft and has no formal review.
- The prior PR-only GitHub Environment preflight returned HTTP 404 for `production` in Run 617. The current CI run did not execute the deployment job, so required-reviewer and prevent-self-review protection are still **BELUM DIKETAHUI**.
- D1 Time Travel current bookmark is present. Actual retention window and account plan remain **BELUM DIKETAHUI** because the subscription lookup requires `billing:read`; no restore was attempted.

## 5. Market Reference recheck

Current main `src/market-data.js` still maps legacy Kraken/Binance/CoinGecko symbols including PAXG, BTC, ETH, BNB, SOL, XRP and USDT. It does not provide the approved four-symbol contract BTC/USDT, ETH/USDT, direct XAU/USD and EUR/USD with the complete 1m/5m/15m/30m/1H chart set. The Member Koin quote integration remains unaccepted; Koin outcome source is separate from market-data source.

Fresh public provider terms:
- Biquote terms (last updated 30 September 2026) permit display in products, including authenticated/paying users, but only to the extent Biquote can grant the rights; underlying third-party source terms may also apply. Raw-feed resale/redistribution is prohibited. No source-specific entitlement or SLA is established: https://api.biquote.io/terms.html
- Biquote API docs expose EURUSD, XAUUSD, BTCUSD and ETHUSD endpoints and 1m/5m/15m/30m/1h OHLC intervals, but the API describes quotes as indicative and not exchange-official: https://api.biquote.io/docs/
- Twelve Data's individual plans are internal-use only; user-facing external display requires a business plan. Venture/Enterprise external display and Enterprise+ redistribution have distinct rights, with additional approval for non-US data: https://twelvedata.com/pricing and https://twelvedata.com/pricing-business

No provider selection, key, source, Worker configuration or production data was changed. Provider/source-specific rights and live freshness acceptance remain open.

## 6. Gate 0 decision

**GATE 0 remains NO-GO.**

Newly closed evidence:
- Authority ZIP SHA and 64/64 manifest integrity.
- Current-main CI 422/422.
- PR #170 exact-head CI 518 passed, 0 failed, 1 skipped; deployment skipped.
- Fresh D1 production migration, table, trigger, Owner, Koin-row and cap evidence.

Critical blockers remain:
1. Production Owner custody and secret bindings absent; no active Admin/Owner actor for the Global seed.
2. Production D1 remains at migration 0028; 50,000 cap, Global seed and batch write-retirement guards are not live.
3. `auth_epoch` and Admin–Member assignment schema are absent in production.
4. Exact-head PR #170 restore acceptance and independent formal review/protected-release configuration are not evidenced.
5. Market provider rights, approved four-symbol/timeframe mapping and freshness acceptance remain open.
6. D1 Time Travel retention and live rollback/post-deploy acceptance remain unknown.

## 7. Change boundary and next task

- Public/auth pages: unchanged.
- Production Worker: unchanged.
- Production D1 schema/data: unchanged.
- Secrets/bindings/domain/traffic: unchanged.
- Production users, balances, ledger, rounds, outcomes, settlements and payment state: unchanged.
- Audit-only evidence is written to existing branch `audit/gate0-v11`; no audit document is deployed.

**Next exact task:** `G0-621-PR170-EXACT-HEAD-RESTORE-AND-OWNER-CUSTODY-PROTECTED-RELEASE-ACCEPTANCE-001`.

