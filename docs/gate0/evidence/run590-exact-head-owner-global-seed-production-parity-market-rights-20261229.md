# Gate 0 Run 590 — exact-head QA, live production parity, and Market Reference source-rights review

Timestamp: 2026-12-29T00:35:13.340+07:00 (Asia/Jakarta)  
Task ID: G0-590-EXACT-HEAD-OWNER-GLOBAL-SEED-RESTORE-AND-PRODUCTION-PARITY-001  
Mode: read-only production inspection + isolated QA; documentation/test-only changes on existing branches.

## Authority package verification

- Library path: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original source name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad — MATCH.
- ZIP integrity test: PASS.
- MANIFEST.json: 64/64 files matched both byte length and SHA-256.
- Root README, Master Plan, product decision, 11 December revision, Admin Winrate spec, Gate 0 checklist, WBS, flow, QA acceptance and templates were reopened. The 15/19 December BOS amendments remain higher priority only for their exact scopes; no retired BATCH_QUOTA policy or obsolete payout factor was restored.

## Repository and production identity

- Repository: aryaandrayugabali01-hue/bin.
- Main HEAD: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Existing audit branch: audit/gate0-v11; HEAD before this run: 867a960cf3b99fe3ff72a2f7bfab2d9ae0078d67.
- PR #170 candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468.
- Candidate test-only commit created this run: 8ccf8b4d41fba21bc86197e6fb78c3286d29a887.
- PR #170 remains open, Draft and unmerged; base main 242fe22363af465aa926dbb27acfd1e89f68d711. Formal reviews: 0. Review comments: 0. Independent human approval remains outstanding.
- Worker: biner, active version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, active deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, traffic 100%.
- D1: biner-db, database UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; 24 tables; applied migration history ends at 0028.
- Worker secret names inspected without reading values: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner credential binding is present.

## Production D1 read-only evidence

All statements executed against production D1 were SELECT-only. Each successful D1 Studio result reported rowsWritten=0. No DML, DDL, migration, backup restore, or production data mutation occurred. Meta: rows_written=0; changed_db=false.

- users with role owner: 0.
- owner_guard rows: 0.
- active Admin users: 0.
- enabled Global policies: 0.
- koin_accounts: 0.
- koin_admin_operations: 0.
- koin_ledger: 0.
- koin_rounds: 0.
- koin_policy_versions: 0.
- koin_policy_audit: 0.
- koin_policy_batches: 0.
- admin_user_assignments table: absent.
- auth_epoch columns in users/sessions: absent.
- koin_policy_control singleton: present, is_paused=0.
- system_control singleton: present, is_paused=0.

Live trigger inspection:

1. koin_round_validate_stake_bounds still accepts 10,000–10,000,000 cents (100.00–100,000.00 Koin). The approved 50,000.00 cap migration is not live.
2. koin_policy_config_only_winrate enforces Global PROBABILITY and disallows Per User distribution/batch fields.
3. koin_round_probability_only rejects non-PROBABILITY mode and batch IDs, requires RANDOM_PER_WIN payout snapshot including stake, total multiplier 18,500–19,500 bp, and zero payout fields at round insertion.
4. koin_policy_batches_no_delete is the only trigger on the legacy batch table. No INSERT/UPDATE retirement guard is live.

Migration 0031 Global 50.00% seed, 0032 50,000.00 cap, and 0033 batch write-retirement guards are not applied in production. The live database remains at 0028. Current source-level 50,000 cap therefore does not establish production database parity.

## Exact-head QA and rollback evidence

- G0-537 Owner Direct Credential and Global 50 QA run #32, ID 52338225057: SUCCESS on candidate HEAD e05c3a84540cf71b312714e7f07905d3fc62cfb7. npm run check PASS; npm test 498 passed, 0 failed, 1 skipped. The isolated QA script verified direct Owner credential login without a bootstrap key, owner_guard singleton, Owner-created Admin, Admin login, Global 50.00% PROBABILITY seed, and audit creation.
- Production snapshot restore run #907, ID 52338225137: SUCCESS on the same candidate HEAD. Exact production 0028 snapshot verification, isolated local restore, candidate migrations, clone integrity and regression suite passed; npm test 499 passed, 0 failed, 0 skipped. The historical v89 rollback-compatibility test confirms v89 is not a safe rollback target after the Owner/assignment/auth_epoch migrations; the schema-aware candidate is the tested rollback target in the isolated clone.
- Biner CI run #4702, ID 52338233041: SUCCESS on candidate HEAD e05c3a84540cf71b312714e7f07905d3fc62cfb7; npm run check PASS; npm test 498 passed, 0 failed, 1 skipped. Production deployment job was skipped.
- The previous P1 job-level Cloudflare token finding is remediated in the candidate workflow: token is scoped to the export step, and tests/production-backup-restore-workflow.test.mjs assert no token at job scope or in dependency-install steps. The actual permission scope of the GitHub-held Cloudflare token is not independently visible from repository metadata. Formal review remains required.
- PR #170 issue history records a prior automated review failure on older HEAD 55754515f74b20e40f7a10711cead51986a0aeb4 and a Codex review quota limit. No formal review exists on the current head.
- This run corrected the stale Global Winrate test contract on the candidate branch. Commit 8ccf8b4d41fba21bc86197e6fb78c3286d29a887 updates tests/admin-winrate-slider.test.mjs so the test now asserts migration 0031 seeds 50.00% PROBABILITY after the first active Admin and that the UI remains fail-closed only when no active policy exists. Biner CI run #4734, ID 52348800960, was IN_PROGRESS at the time of this report; no pass is claimed for that new commit until the run completes.

## Market Reference source and licensing findings

Current-main source:

- src/market-data.js uses Kraken → Binance → CoinGecko for the legacy ticker snapshot; cache TTL 5 seconds, stale fallback up to 60 seconds.
- Legacy chart retrieval uses Binance first and Kraken fallback; 5-second cache and 60-second stale fallback. Supported chart symbols are PAXG, BTC, ETH, BNB, SOL, XRP and GOLD; GOLD is a PAXG proxy. Intervals are 1m, 5m, 15m, 1H, 4H, 1D, 1W and 1M.
- This is not the approved Koin matrix. The Koin contract requires BTC/USDT, ETH/USDT, XAU/USD and EUR/USD, with 1m, 5m, 15m, 30m and 1H. The legacy source has no exact EUR/USD feed, no true XAU/USD feed and no 30m interval.
- src/koin-engine.js validates the four canonical symbols but does not import or call market-data. src/ui.js continues to render Koin quote/chart placeholders. No Koin-specific quote freshness, loading, closed-market, stale, disconnect, 429/503 or reconnect/backfill integration is present.
- Authenticated Member route ownership maps trade to arena and excludes trade, legacy-trade, transactions and exchange from the Member view allowlist. The legacy prototype strings containing Rp/IDR and DATA CONTOH are not selected by the active authenticated Member view map.

Official public provider terms checked on 29 December 2026:

- Binance API Market Data Terms v1, last updated 4 December 2026: data is under CC BY-NC-SA 4.0; commercial utilization requires a separate written enterprise data licence. The terms restrict third-party live trading, compensated signal distribution and commercial exploitation of derivative feeds. Official PDF: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- Kraken API guide states prior permission is required for certain non-personal commercial use of public endpoint data, including market data. Contact: marketdata@kraken.com. Official guide: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- CoinGecko API Terms, latest version 5 September 2025, prohibit use of the API to promote gambling, require prominent Powered by CoinGecko attribution, and restrict redistribution. Standard commercial display rights require a paid plan and attribution; custom redistribution/white-label rights are separate. Official terms: https://www.coingecko.com/en/api_terms ; licensing guide: https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses
- Whether BINER's closed-loop non-cash game is classified as gambling or commercial use under each provider's terms is not determined by source code. No executed provider licence, written permission or required attribution evidence was found. This is a rights/compliance blocker, not a legal conclusion.
- Prior Biquote runtime QA (Run 573) showed 4/4 fresh quotes and 20/20 OHLC requests, but the underlying aggr and ScoreCM source rights remain BELUM DIKETAHUI. That legacy runtime probe is not Koin integration evidence.

## Gate 0 decision

Overall: NO-GO.

Critical blockers still evidenced:

1. Production D1 remains at migration 0028, with 100,000 Koin cap and no 0031/0032/0033 parity.
2. Production has no Owner, owner_guard row, active Admin, assignment table, auth_epoch, or Global 50.00% policy.
3. Legacy batch table still accepts direct INSERT/UPDATE; only DELETE is blocked.
4. Production Worker remains v89 at 100%; candidate schema-aware Worker is not deployed.
5. PR #170 remains Draft/unmerged and has zero formal independent reviews.
6. Koin Market Reference feed is not integrated; exact symbol/timeframe and failure/reconnect acceptance is missing.
7. Provider terms/permissions for Binance, Kraken, CoinGecko and Biquote upstream sources are not evidenced for this product.
8. Browser-authenticated public/member live acceptance, production parity and release/rollback approval remain incomplete.

## Change declaration

- Audit branch: documentation evidence only.
- Candidate branch: one test file updated (tests/admin-winrate-slider.test.mjs).
- Public pages: unchanged.
- Production Worker: unchanged.
- Production D1: unchanged; SELECT-only, rows_written=0, changed_db=false.
- Member balances, ledger, rounds, settlements and user accounts: unchanged.
- No migration, deployment, provisioning, secret mutation or production configuration change.

## Next exact task

G0-591-MARKET-REFERENCE-LICENSING-AND-KOIN-INTEGRATION-RECONCILIATION-001

Continue the approved Market Reference Gate 0 audit: verify Biquote and upstream display rights for this product, map the exact Koin symbol/timeframe and provider contract, inspect 429/503 and SignalR reconnect/backfill evidence, and retain NO-GO until the Koin feed is integrated and rights are documented. In parallel, verify Biner CI #4734 on candidate HEAD 8ccf8b4 and keep PR #170 Draft pending independent review.