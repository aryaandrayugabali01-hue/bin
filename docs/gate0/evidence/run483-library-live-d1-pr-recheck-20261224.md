# Gate 0 Run 483 — authority, live D1, Worker and candidate QA recheck

**Timestamp:** 2026-12-24T23:29:40+07:00 (UTC 2026-12-24T16:29:40Z)  
**Mode:** Production control-plane/SQL read-only; QA evidence/source review; audit-branch documentation only  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive:** 65 entries; `unzip -t` PASS; no compressed-data errors.  
**Authority files re-read:** package `README.md`, `00_PANDUAN/00_MASTER_PLAN.md`, `02_KEPUTUSAN_PRODUK_FINAL.md`, `03_CATATAN_REVISI_11_DESEMBER_2026.md`, `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`, Gate 0 checklist and QA acceptance.

## 1. Authority and product reconciliation

- Package README is the highest authority within the immutable 11 December ZIP.
- BOS amendments dated 15 and 19 December remain scoped overrides: PROBABILITY only; BATCH_QUOTA retired; Global Winrate default 50.00%; stake 100.00–50,000.00 Koin; non-cash closed-loop; initial Member Koin 0; manual Admin provisioning; Top Up disabled.
- The 19 December payout correction is applied over the ZIP's obsolete 0.89–0.95 range: profit component `r=0.85–0.95`, inclusive, step 0.01; `N=M×r`; `H=M+N`; total return 1.85x–1.95x including stake. Admin Winrate remains a separate server-side MENANG/KALAH distribution setting.
- Koin has no Rupiah/IDR value or exchange rate. Market Reference is visual only.
- PR #127 is confirmed merged at `2026-12-19T06:30:17Z`, merge commit `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`.

## 2. Repository and audit-branch identity

- Repository: `aryaandrayugabali01-hue/bin` (public; connected GitHub account has repository admin/push permission).
- Current main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`, commit time `2026-12-23T19:23:58Z`.
- Existing audit branch: `audit/gate0-v11`.
- Audit branch HEAD before this Run 483 commit: `fb294c991a47005ffca925b66a9ccb8e62008e1f`.
- PR #60: open, Draft, base main, head `fb294c991a47005ffca925b66a9ccb8e62008e1f`.
- No repository runtime source was modified in this run.

## 3. Current production Worker deployment — Cloudflare GET

- Worker: `biner`.
- Latest deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Traffic: 100% to version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (v89).
- Custom domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- The deployment list was read through Cloudflare GET. No Worker version, traffic, route, domain, binding, secret or deployment was changed.

## 4. Production D1 — SELECT-only evidence

Cloudflare D1 Studio returned 24 application tables. The applied migration ledger ends at:

- ID 28, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.

Fresh read-only schema/count/trigger evidence:

- `owner_guard` table exists, but row count is 0.
- `admin_user_assignments` table is absent.
- `users` has no `auth_epoch` column.
- `sessions` has no `auth_epoch` column.
- User role/status aggregate: 1 ACTIVE Admin; 11 ACTIVE `user` Members; no Owner row.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, and `koin_policy_audit`: all 0 rows.
- `koin_round_validate_stake_bounds` permits 10,000–10,000,000 cents, equivalent to 100.00–100,000.00 Koin. The approved maximum 50,000.00 Koin is not live.
- `koin_policy_batches` has only `koin_policy_batches_no_delete`; INSERT and UPDATE retirement guards are absent.
- `koin_round_probability_only` rejects non-PROBABILITY/batch round inserts and requires the immutable payout snapshot to declare 18,500–19,500 bp total multiplier. This is separate from Admin Winrate.
- `koin_policy_config_only_winrate` enforces the probability-only policy shape on insert.

All seven D1 steps were SELECT-only. Each reported `rowsWritten=0`; no DDL, DML, migration, provisioning, balance, ledger, round or settlement mutation occurred. `changed_db=false`.

## 5. PR #170 candidate source and security/rollback evidence

PR #170 remains Draft/open/unmerged:

- QA branch: `qa/gate0-owner-auth-clean-main-20261224-run468`.
- Exact candidate HEAD: `406af69609ba0d32a52e94439fcb9a07d5fc7442`.
- Base main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Formal review submissions: 0.
- Inline review threads: 0.

Candidate source reviewed in this run:

- `src/admin-member-assignment.js`: Admin role and current `sessionAuthEpoch` checked; Member claim is conditional and exclusive; assignment and audit insertion are batched; a claim by a different Admin returns not-found/not-assigned.
- `migrations/0039_admin_user_assignments.sql`: one active assignment per Member; Owner-guarded release; immutable assignment history; Koin provisioning, Per User policy and audit writes require the target Member to be assigned to the acting Admin.
- `migrations/0040_retire_batch_quota_write_paths.sql`: INSERT/UPDATE retirement guards for policy/round/batch write paths; historical batch rows remain archive-only.
- `scripts/check-owner-secrets.mjs`: checks secret binding names/types only, never secret values; direct Owner credentials are required after Owner exists; bootstrap key is accepted only while no Owner exists.
- `tests/historic-worker-v89-rollback-compatibility.test.mjs`: explicitly reproduces that v89 accepts stale Admin auth generations, lists Members assigned to other Admins/unassigned Members, and accepts a Member session copied into the Owner cookie namespace after auth/assignment schema migration. The same test verifies the candidate rejects stale Admin generation and copied Member Owner-cookie identity.

**Rollback conclusion:** Worker v89 is not a safe rollback target after auth-generation/assignment migrations 0035/0039. A schema-aware rollback bridge or equivalent accepted rollback strategy remains required. The candidate test is isolated QA evidence; no production migration or deployment occurred.

## 6. Exact-head CI and restore status

- Audit PR #60 head `fb294c991a47005ffca925b66a9ccb8e62008e1f`: Biner CI #3029 / run `51617184814` completed SUCCESS. Steps included source packing, dependency install, full D1 migration history on isolated local D1, and source/regression validation. Deploy job was SKIPPED. Restore workflow #349 / `51617184795` was SKIPPED because this was a documentation-only change.
- PR #170 exact candidate HEAD `406af69609ba0d32a52e94439fcb9a07d5fc7442`: Biner CI #2950 / `51587208446` completed SUCCESS; full local migration and source/regression validation passed; Worker deployment job SKIPPED.
- PR #170 isolated production-snapshot restore #310 / `51587199599` completed SUCCESS: production snapshot export was read-only, schema 0028 verified, restore occurred only in isolated local D1, candidate migrations applied, integrity/foreign-key/global-policy checks passed, and exact candidate regression validation passed. PR evidence reports 477 passed, 0 failed.
- PR #170 remains without formal independent human review; candidate CI/restore does not substitute for that review.
- A local `git clone` attempt failed because this runtime could not resolve `github.com`; GitHub connector and Actions evidence remain available. No local CLI test is claimed.

## 7. Public baseline and Market Reference

- A fresh web open of `https://biner.my.id/` returned an internal retrieval error and no HTTP status. This does not establish site downtime.
- Run 478 remains the latest successful public HTTP smoke evidence. No new screenshot or same-viewport visual comparison was produced in this run.
- Public baseline remains PARTIAL / NO-GO.
- Market Reference exact four-symbol entitlement, external-display rights, freshness thresholds and stale/error/fallback behavior were not re-proven in this run; they remain BELUM DIKETAHUI.

## 8. Gate 0 decision

**GATE 0 remains NO-GO.**

Critical blockers:

1. Production D1 remains at migration 0028; 50,000 Koin cap and complete BATCH_QUOTA write retirement are not live.
2. Production Owner, Owner bootstrap bindings, auth_epoch and Admin–Member assignment are absent.
3. v89 is unsafe as rollback after the candidate auth/assignment migrations; schema-aware rollback acceptance is open.
4. PR #170 has no independent formal security review.
5. Public visual baseline and Market Reference acceptance remain incomplete.
6. Full live Member/Admin acceptance is not evidenced.

No public page, production Worker, D1, binding, secret, user, balance, ledger, round, settlement, domain, traffic or account configuration was changed.


## 9. Supplemental live control and Market Reference evidence — 2026-12-24T23:29+07:00

Additional production D1 read-only counts:
- Legacy wallets: 18.
- Legacy ledger, deposit requests, withdrawal requests and exchange trades: 0 rows each.
- `system_control` singleton: unpaused.
- `koin_policy_control` singleton: unpaused, empty reason and no actor ID.

Exact trigger SQL:
- Stake bound: 10,000–10,000,000 cents.
- Probability-only round trigger rejects batch fields and client-set payout values; snapshot must specify RANDOM_PER_WIN, includes stake, and 18,500–19,500 bp total multiplier.
- Policy trigger separates Global PROBABILITY configuration from Per User winrate-only configuration.
- Production batch table has only no-delete trigger; INSERT/UPDATE retirement triggers are absent.

Current-main and deployed-v89 market source:
- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` is identical in current main and deployed-v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- Existing provider chain is Kraken → Binance → CoinGecko. Snapshot output uses PAXG/BTC/ETH/BNB/SOL/XRP plus USDT; PAXG is a gold proxy, not XAU/USD. EUR/USD is absent.
- Chart intervals omit 30m. Cache fresh TTL is 5 seconds; stale fallback is capped at 60 seconds.
- The Member Koin Arena does not call public `GET /api/market`; its Market Reference remains a placeholder. Existing feed is not the required Koin visual feed.
- Twelve Data is not proven to be the current BINER provider. Its public business pricing/terms require Venture or Enterprise for external display (subject to exchange licensing) and Enterprise+ for redistribution; exact BTC/USDT and ETH/USDT pair support remains unverified from the retrieved public catalog. Official time-series docs support 1min/5min/15min/30min/1h.
- Official source links are recorded in `MARKET_REFERENCE_AUDIT.md`.

## 10. Rollback QA clarification

The candidate's positive schema-aware rollback test retains the candidate Worker at migration 0028, applies migrations 0035/0039/0040 to the same isolated D1 clone, then restarts the unchanged retained Worker. Member session, Owner/Admin login, assignment and post-freeze auth_epoch revocation pass. This is **PASS for the retained schema-aware candidate build in isolated QA**. Worker v89 remains unsafe after these migrations. No production rollback occurred.

## 11. Final Run 483 disposition

- D1 SELECT-only: `rowsWritten=0`; `changed_db=false`.
- No public page, production Worker, D1, binding, secret, user, balance, ledger, round, settlement, domain, traffic or account configuration changed.
- Gate 0 remains **NO-GO** due production parity, Owner/auth_epoch/assignment, cap/batch retirement, public visual baseline, exact Market Reference, independent security review and live acceptance.
