# Run 518 — Schema-aware rollback and production parity recheck

**Timestamp:** 2026-12-26T01:27:53.414Z (2026-12-26, 08:27:53 Asia/Jakarta)  
**Task ID:** G0-518-SCHEMA-AWARE-WORKER-ROLLBACK-AND-PRODUCTION-D1-PARITY-RECHECK-001  
**Mode:** production read-only inspection + isolated QA evidence review

## Authority package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- Verified SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS
- Root `README.md` and governing master plan, product decision, 11 December revision, Admin Winrate specification, Gate 0 checklist, data/API contract, QA acceptance and change-control documents were reopened.
- Later BOS amendments remain authoritative only for their stated scope: PROBABILITY only; BATCH_QUOTA retired; 50.00% initial Global Winrate; stake 100.00–50,000.00 Koin; non-cash closed-loop; Top Up disabled; profit component r=0.85–0.95 inclusive step 0.01. The ZIP's earlier 0.89–0.95 and batch-quota text are not restored.

## Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`, default branch `main`.
- Current main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`.
- Audit branch HEAD before Run 518 evidence writes: `c0a0a98a6d2edddfe02e849794b45d0c2abb3d5e`.
- Cloudflare Worker: `biner`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Worker custom domain: `biner.my.id`.
- D1 binding: `DB`; database `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 metadata: version `production`, 24 application tables, APAC, read replication disabled.

## Production D1 read-only evidence

Cloudflare D1 Studio executed SELECT-only inspection. Every query reported `rowsWritten=0`.

- `d1_migrations` ends at id 28, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- `users.auth_epoch`: absent.
- `sessions.auth_epoch`: absent.
- `admin_user_assignments`: absent.
- Role counts: 1 Admin, 11 Member, 0 Owner.
- `owner_guard`: 0 rows.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: all 0 rows.
- Legacy `wallets`: 18 rows. Legacy `ledger`, `deposit_requests`, `withdrawal_requests`, `exchange_trades`: 0 rows.
- Production `koin_round_validate_stake_bounds` trigger enforces 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin. This remains above the current 50,000.00 Koin authority.
- Production `koin_policy_batches` has only the historical no-delete trigger. The INSERT/UPDATE retirement guards in candidate migration 0040 are not live.
- No migration, DDL, DML, provisioning, balance/ledger/round/settlement mutation was executed. `changed_db=false`.

## Candidate rollback and restore evidence

- PR #170 is open, Draft, unmerged; actual GitHub head is `ec95c22a4cf877d4264618f121f0afe8a5cfc30d`. The PR description contains older historical SHAs in its opening section; GitHub PR metadata head SHA is authoritative for this recheck.
- Exact-head Biner CI #3340 / run `51851488482`: SUCCESS; `npm run check` and `npm test`; 484 passed, 0 failed, 0 skipped; full migrations applied only to isolated local D1; Worker deployment job SKIPPED.
- Exact-head snapshot restore #492 / run `51851486321`: SUCCESS. Production snapshot export was read-only, export verified as exact migration 0028, restore and candidate migrations ran only on isolated local D1, integrity/foreign-key/Global-policy checks and full regression passed, temporary snapshot files were removed.
- Candidate rollback test `tests/historic-worker-v89-rollback-compatibility.test.mjs` explicitly covers schema cutoffs 0035, 0039 and 0040. It proves Worker v89 is not a safe rollback target after auth-generation and assignment migrations. The retained schema-aware candidate Worker passes the isolated rollback rehearsal across the migrated clone.
- Migration 0035 adds `users.auth_epoch` and `sessions.auth_epoch`.
- Migration 0039 creates exclusive Admin–Member assignment, validation/release/no-delete guards, and assignment checks for Koin admin operations and per-user policy changes.
- Migration 0040 creates PROBABILITY-only guards and blocks batch INSERT/UPDATE/DELETE while preserving historical rows for read-only compatibility.
- PR #170 formal review submissions: 0. Independent security reviewer approval is still missing. Candidate QA success is not production acceptance.

## Current audit-branch CI

- Audit branch exact HEAD before evidence writes: `c0a0a98a6d2edddfe02e849794b45d0c2abb3d5e`.
- Biner CI #3366 / run `51871738431`: SUCCESS; `npm run check` and `npm test`; 429 passed, 0 failed, 0 skipped; full local migration validation passed; deployment job SKIPPED.
- PR-event Biner CI #3367 / run `51871742318`: SUCCESS; 429 passed, 0 failed, 0 skipped; deployment job SKIPPED. Snapshot restore #502 was SKIPPED because the trigger path was not present in that PR event.

## Gate 0 decision

**NO-GO.** Critical blockers remain:
1. Production D1 0028 has no 50.00% Global seed and still enforces 100,000.00 Koin cap.
2. Production Owner/owner_guard singleton is absent; Owner bootstrap configuration is not accepted in production.
3. auth_epoch and Admin–Member assignment schema are not live.
4. Worker v89 is proven unsafe as rollback after 0035/0039; the schema-aware candidate is QA-only and not deployed.
5. Public screenshot baseline remains blocked by Cloudflare challenge responses; HTTP checks alone do not establish visual baseline.
6. Market Reference approved symbol/timeframe/provider/freshness acceptance remains incomplete.
7. Independent security review and live acceptance evidence remain outstanding.

## Production change statement

Public pages: unchanged. Auth pages: unchanged. Worker production: unchanged. D1 production: read-only. Balances, ledger, rounds, settlements, users, secrets, bindings, domain and traffic: unchanged.


## Time Travel capability note — current Cloudflare documentation

- D1 metadata reports `version=production`, so this database uses the storage subsystem supported by D1 Time Travel.
- Cloudflare D1 documentation last updated 2026-12-08 states retention is 7 days on Workers Free and 30 days on Workers Paid; Cloudflare Limits documentation last updated 2026-12-23 repeats those plan-dependent limits. The exact plan attached to this account and effective retention window are **BELUM DIKETAHUI** from the available account evidence.
- Cloudflare describes Time Travel restore as destructive and in-place: it overwrites the database and cancels in-flight queries/transactions. No Time Travel restore was invoked in this run.
- Sources: https://developers.cloudflare.com/d1/reference/time-travel/ and https://developers.cloudflare.com/d1/platform/limits/.
