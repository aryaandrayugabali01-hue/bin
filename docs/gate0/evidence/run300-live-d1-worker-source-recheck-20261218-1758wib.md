# Run 300 — Live Gate 0 revalidation

Timestamp: 2026-12-18T17:58:31+07:00 (Asia/Jakarta).

## Authority and repository
- Exact package: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; original source name BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip.
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad.
- ZIP integrity: ZipFile.testzip PASS; 65 entries; manifest declares 64 payload files and all 64 byte-length/SHA-256 entries verified.
- Root authority read from BINER_Rencana_Pengerjaan_Member_v1.1/README.md (548 lines), then Master Plan, final product decisions, 11 December revision, Admin Winrate spec, WBS, Gate 0 checklist, data/API contract, interaction flow and QA acceptance.
- GitHub main HEAD: 3999a6df6d46c9ea416d26fcd1eb48c75354ba73.
- Audit branch: audit/gate0-v11; pre-run HEAD: ecefbabda26513792681a8090839259415ab3ee5.

## CI and deployment
- Main push workflow run 50277591559 (run #1779) completed SUCCESS.
- Validate job 155075338736 completed; local D1 migration chain through 0030 completed; npm run check && npm test completed with 389 passed, 0 failed, 0 skipped.
- Existing Worker deploy job 155077127563 was SKIPPED. No production deployment occurred.

## Live Worker and D1 identity
- Worker biner: version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic. Deployment created 2026-12-15T04:30:16.168586Z.
- Version metadata reports source=wrangler and triggered_by=version_upload; no Git commit SHA/build-run annotation is present.
- A read-only GET of Worker content/v2 could not be returned by the connector because the serialized response was 44,053,627 bytes, above its 32 MiB limit. Deployed source-to-commit mapping remains BELUM DIKETAHUI.
- D1 binding DB points to biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, version production.
- Cloudflare database metadata returned num_tables=0, while SELECT sqlite_master returned 25 non-system tables including internal _cf_KV (24 application tables). Treat the API num_tables field as inconsistent with the live SQL inventory.
- Production d1_migrations contains 28 rows through 0028_winrate_multiplier_contract.sql. Main contains migrations 0029 and 0030; CI applied them only to isolated local D1.
- Read-only aggregate counts: owner_guard=0; koin_accounts=0; koin_ledger=0; koin_rounds=0; koin_policy_versions=0; koin_policy_audit=0; koin_policy_batches=0; legacy wallets=18; users grouped by role: admin=1, user=3. No personal records were selected.
- Worker secret binding names/types only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and D1 DB. BINER_BOOTSTRAP_KEY, OWNER_USERNAME and OWNER_PASSWORD are absent. No secret values were read.
- All D1 statements in this run were SELECT-only. Every returned D1 query meta reported rows_written=0 and changed_db=false.

## Product-contract conformance findings
- Active ZIP README requires both PROBABILITY and BATCH_QUOTA, with Global and each Per User batch isolated; payout profit factor r is 0.89–0.95 in 0.01 increments.
- Current main src/koin-engine.js blob a7f05d48dc95c113fa9651cf179af580cceb95d2 forces distributionMode PROBABILITY at lines 136–138, defines total multipliers 18500–19500 at lines 189–190, and writes Global mode PROBABILITY with no batch size at lines 353–354.
- Production sqlite_master confirms koin_policy_config_only_winrate and koin_round_probability_only. The deployed triggers reject non-PROBABILITY rounds and batch IDs/positions, and require payout snapshot total multiplier 18500–19500. Settlement constraints use 85–95% profit, not the ZIP's 89–95%.
- Main migration 0030 blob 51fbf26192e2f14c321256c55307ba8fad6dff40 allows BATCH_QUOTA in a table CHECK but recreates the PROBABILITY-only trigger and retains 18500–19500 payout bounds. It is not a conformance fix.
- The active ZIP contains no explicit minimum/maximum stake amount: a full search of all non-archive package documents found no 50,000, 100,000, 50000, 100000, minimum-stake or maximum-stake value. Prior notes stating a final 50,000 maximum are unsupported by this package. Current source bounds 100–100,000 are observed implementation behavior; approved product bounds remain BELUM DIKETAHUI.

## Market Reference revalidation
- Current main src/market-data.js blob d6913319fcdf4268022f8ef6cee02b157f24fc43 supports PAXG/BTC/ETH/BNB/SOL/XRP/GOLD, not the full required BTC/USDT, ETH/USDT, XAU/USD, EUR/USD set.
- The chart interval list includes 1m/5m/15m/1H/4H/1D/1W/1M; required 30m is absent. Ticker cache TTL is 5 seconds and stale fallback is 60 seconds.
- GET /api/market does not pass the requested symbol to the chart-symbol loader in current main. Exact v89 source mapping remains unknown, so this is current-main source evidence, not proof that v89 has the same code.

## Gate 0 decision and change boundary
- Gate 0 remains NO-GO. Critical blockers include uninitialized production Owner and missing bootstrap credential binding; BATCH_QUOTA/payout contract mismatch; incomplete Market Reference symbols/timeframes/freshness; incomplete public legal visual comparison; restore rehearsal not executed; Member screen/state acceptance incomplete; deployed Worker source provenance unknown.
- No public/auth source, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions or secrets were changed. No migration, provisioning, export, restore or deployment was executed.
- Detailed evidence: this file plus the updated Gate 0 baseline, database/ledger map, outcome/Admin audit, auth isolation audit, market audit, QA release baseline, decision matrix and progress ledger.

## Run 300 follow-up correction — Worker source provenance

The earlier statement in this file that the exact deployed Worker source commit remained unknown is superseded. Existing Run 265/270 source-map evidence proves 9/9 embedded v89 source modules match commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f. Current Cloudflare version/deployment IDs remain unchanged. GitHub compare confirms current main is 30 commits ahead and 0 behind. Provenance is PASS; current-main/production parity remains NO-GO. The direct content/v2 re-fetch failure in this run was only a connector size-limit issue.

See docs/gate0/evidence/run300-worker-provenance-and-schema-export-followup-20261218.md.
