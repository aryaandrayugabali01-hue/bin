# Run 495 — exact-head CI, production D1 and Owner/auth recheck

**Timestamp:** 2026-12-25 11:28 WIB (Asia/Jakarta)  
**Mode:** read-only production inspection; QA-only CI and isolated restore evidence  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** `unzip -t` PASS; no compressed-data errors.

## 1. Identity and deployed resources

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this evidence commit: `audit/gate0-v11` at `be4222170f816ce705b78fa5140bdcd215f795b6`.
- Worker: `biner`, active version **v89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, **100% traffic**; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `biner.my.id`.
- D1: `biner-db`, Worker binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 2. Production D1 — SELECT-only evidence

- Latest applied migration: **0028** (`0028_winrate_multiplier_contract.sql`).
- Aggregate roles: 1 Admin, 11 Member; no Owner role.
- `owner_guard`: 0 rows. `admin_user_assignments`: table absent.
- `users.auth_epoch` and `sessions.auth_epoch`: absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, and `koin_policy_versions`: 0 rows each.
- Legacy `wallets`: 18 rows.
- `koin_policy_batches` remains present and has only `koin_policy_batches_no_delete`; production has no INSERT/UPDATE retirement guard.
- The live `koin_rounds` definition still contains legacy `BATCH_QUOTA`/batch columns. Its current insert trigger rejects non-PROBABILITY rounds and batch fields, but this does not replace the missing batch-table INSERT/UPDATE guards.
- Live `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents, i.e. **100.00–100,000.00 Koin**. The required 50,000.00 upper cap is not live.
- Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner bootstrap secret names are absent. No secret values were requested or returned.
- All production SQL was read-only; D1 query metadata reports `rows_written=0` and `changed_db=false`.

## 3. Exact CI and isolated restore

- Audit branch exact-head Biner CI #3102 / run `51718938333`, commit `be4222170f816ce705b78fa5140bdcd215f795b6`: **SUCCESS**, 426/426 tests, local full-migration validation PASS, Worker deployment SKIPPED.
- PR #170 candidate head: `967d4e1a5f4d8257474b1b4bf82145a4e6953ddb`; PR remains **open, Draft, unmerged**.
- PR #170 Biner CI #3101 / run `51718590023`: **SUCCESS**, 478/478 tests, local full-migration validation PASS, Worker deployment SKIPPED.
- PR #170 production-snapshot restore #413 / run `51718585066`: **SUCCESS**. It exported production D1 read-only, verified the source snapshot was migration 0028, restored only into isolated local D1, applied candidate migrations, passed integrity/foreign-key/Global-policy checks, ran the exact candidate source/regression suite (478/478), and removed temporary snapshot files.
- Audit-branch restore #414 / run `51718938360` was SKIPPED because it was a pull_request event and the workflow's PR condition does not execute that job for this branch. This is not a restore failure; the exact PR #170 candidate restore #413 passed.
- PR #170 has zero formal review submissions and no requested reviewers. Independent security review remains outstanding; CI/restore success is not a substitute for that review.

## 4. Public baseline retrieval recheck

Web retrieval attempts for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login` returned “not accessible via this tool”. These responses do not provide origin HTTP status and do not prove site downtime. The prior Cloudflare Browser Rendering HTTP 429 wait remains the route-specific screenshot blocker. No new route screenshot or HTTP PASS is claimed.

## 5. Gate 0 decision

**NO-GO.** The new candidate CI/restore evidence closes the earlier “candidate tests still running” item, but does not close production parity, Owner bootstrap/assignment, independent review, public route screenshots, Market Reference feed/licensing/freshness, Worker rollback compatibility, or live acceptance.

No public/auth page, production Worker, production D1, secret, user, balance, ledger, round, settlement, or traffic was changed.
