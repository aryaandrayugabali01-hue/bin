# Run 547 — Koin schema gate regression and production D1 recheck

**Timestamp:** 2026-12-27T10:28:10+07:00 Asia/Jakarta  
**Authority package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Archive integrity:** PASS (unzip -t; 65 entries).  
**Product amendments applied:** 15 December 2026 PROBABILITY-only / 50.00% Global default / 50,000.00 Koin cap / Top Up disabled; 19 December 2026 payout component r=0.85–0.95, step 0.01. These later BOS amendments supersede only the corresponding obsolete ZIP values.

## Identity and production snapshot

- Repository: aryaandrayugabali01-hue/bin.
- Current main at recheck: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Existing audit branch before this evidence update: audit/gate0-v11, 67efcfdb8f03edb4623ad9cb2395aee041a27a0a.
- Existing QA candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468.
- Worker: biner, production version 89 at 100% traffic; version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Domain: https://biner.my.id.
- D1: biner-db, binding DB, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Production D1 latest applied migration: 0028, 0028_winrate_multiplier_contract.sql, applied 2026-12-15 04:30:11 (D1 migration table).
- Worker settings exposed only binding names ADMIN_PASSWORD, ADMIN_USERNAME, DB, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; Owner bootstrap secret bindings are absent. Secret values were not read.

## Read-only production D1 evidence

Direct Cloudflare D1 SELECT queries inspected sqlite_master, d1_migrations, pragma_table_info, aggregate counts and relevant triggers.

| Check | Current production result |
|---|---|
| Users | 12 total: 1 Admin CLOSED, 11 Member CLOSED |
| owner_guard | Table exists; 0 rows |
| users.auth_epoch / sessions.auth_epoch | Absent |
| admin_user_assignments | Absent |
| Legacy wallets / ledger rows | 0 / 0 |
| koin_accounts / koin_admin_operations / koin_ledger / koin_rounds | 0 / 0 / 0 / 0 |
| Policy versions / policy audit / batch rows | 0 / 0 / 0 |
| koin_policy_control and system_control | Both unpaused; no Global policy version exists |

The production stake trigger koin_round_validate_stake_bounds still enforces 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin, not the approved 50,000.00 maximum. Production still lacks migration 0032.

The current trigger inventory includes only the old INSERT-only policy/round Probability guards and koin_policy_batches_no_delete; it does not include migration 0040's batch INSERT/UPDATE retirement guards. The production policy/round schemas still retain legacy BATCH_QUOTA columns/checks. Migration 0040 is not applied. Production is therefore not at the approved PROBABILITY-only schema parity.

Every production query was SELECT-only. D1 query metadata: rows_written=0, changed_db=false, changes=0. No production data was modified.

## Candidate regression and correction

- Candidate source commit 221b91b947af33048e92f203ce20a1500ae6995f requires all four Koin contract migrations (0031, 0032, 0033, 0040) and fails closed for authenticated Koin API requests if the schema probe is unknown or incomplete (src/index.js, authSchemaCapabilities() and /api/koin/* gate).
- Exact-head CI 52045808205, restore 52045801684, and G0-537 QA 52045801688 failed because the historical schema-bridge test expected /api/koin/account HTTP 200 on migration states 0035 and 0039 even though migration 0040 was missing. The logs show HTTP 503 versus stale expected 200; the 0040 state passed.
- Corrected tests/historic-worker-v89-rollback-compatibility.test.mjs: states 0035 and 0039 now expect HTTP 503 with KOIN_SCHEMA_UPGRADE_REQUIRED; state 0040 expects HTTP 200. This preserves the intended fail-closed runtime contract and aligns the regression test with migration 0040.
- Test correction commit: afaeeb88e090e6026387c46369b905fadffa9062.
- Restore/Owner-QA trigger updated for the exact corrected candidate. Trigger commit and current candidate HEAD: 54964a0a6d3bd205c8bea6cf21d930885a6e63cb.
- The subsequent Biner CI run was queued for the preceding test-only commit afaeeb88...; a completed PASS for the latest 54964a0... head is not yet evidenced. Restore and G0-537 QA outcomes for the corrected head are also pending.

## Market provider terms recheck

- Twelve Data Terms of Use last updated 28 November 2026. Its data licence limits default use to Internal Use; external display/redistribution requires the applicable subscription tier, add-on or separate written agreement. Its business pricing page states that Venture/Enterprise/Enterprise+ plans support commercial customer display subject to exchange licensing; non-US price data needs additional approval and redistribution needs a separate agreement. Basic is not licensed for commercial use.
- Kraken API documentation states that prior permission is required for certain non-personal commercial use of publicly accessible API data, including market data; the listed contact is marketdata@kraken.com.
- Binance API Market Data Terms version 1.0, last updated 4 December 2026, grants a non-commercial CC BY-NC-SA licence; commercial use requires a separate written enterprise data licence.
- No BINER-specific provider entitlement, exchange permission or redistribution agreement is evidenced. Provider licensing remains BELUM DIKETAHUI / NO-GO.

## Decision

**GATE0_DECISION: NO-GO.**

Critical blockers reconfirmed: production D1 remains at 0028 with 100,000.00 Koin cap and incomplete BATCH_QUOTA retirement; no Owner bootstrap binding/guard row, no auth_epoch or Admin assignment schema; all 12 production users are CLOSED (cause BELUM DIKETAHUI); exact-head corrected CI/restore/QA not yet passed; PR #170 remains Draft with zero formal reviews; public visual comparison and full route captures remain incomplete; Market Reference symbols/timeframes/freshness and provider entitlement remain unaccepted.

## Change boundary

- Updated only QA test and restore trigger on existing PR #170 candidate branch.
- Audit evidence/docs are committed only to existing audit/gate0-v11; no audit docs are deployed.
- No public/auth source, production Worker, production D1, balance, ledger, round, settlement, user, secret, binding, domain or traffic was changed.
