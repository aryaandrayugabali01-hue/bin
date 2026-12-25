# Run 494 — Production snapshot restore and Gate 0 recheck

**Timestamp:** 2026-12-25 10:36 WIB (Asia/Jakarta)  
**Mode:** read-only production inspection; isolated QA restore  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive:** 7,873,015 bytes; `unzip -t` PASS; no compressed-data errors. The governing README is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`. BOS amendments dated 15 and 19 December supersede only the covered legacy decisions: PROBABILITY only, BATCH_QUOTA retired, 50.00% initial Global target, 100.00–50,000.00 Koin stake, and profit component r=0.85–0.95 in 0.01 steps with H=M+N. Koin remains closed-loop non-cash.

## Identity and deployed resources

- Repository: `aryaandrayugabali01-hue/bin`.
- Main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`.
- Run 494 trigger commit: `f063912014ec0d99a368e81714ee0bf85d6a0058` (parent `a363051549d764f0e504b4dfa54c41c0b5021fdd`).
- Worker: `biner`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; traffic 100%.
- D1: `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; binding name recorded in prior deployed-source evidence as `DB`.

## Restore workflow execution

The existing `.github/workflows/biner-gate0-production-restore.yml` has a safe push trigger on the exact path `docs/gate0/evidence/run331-restore-rehearsal.trigger`. Its restore job exports production D1 read-only, restores only to isolated local D1, applies current-main migrations, verifies integrity/foreign keys/Global policy, runs source checks/tests, and removes temporary snapshot files.

- Prior run #407 / `51712159193` was `SKIPPED`: event was `pull_request`, and the job condition requires either a non-PR event or head ref `audit/restore-trigger-run331`. This explains the skip; it was not a restore failure.
- Updated the existing trigger file on `audit/gate0-v11`; commit `f063912014ec0d99a368e81714ee0bf85d6a0058`.
- New push-trigger run #408 / `51717951041` started on that exact commit. Confirmed PASS steps: checkout main, setup Node, install dependencies, read-only production snapshot export, restore into isolated local D1 and apply current-main migrations, restored-clone integrity/migration/Global-policy verification. The source/regression suite was still running at the last check; overall run conclusion is not yet available.
- PR-trigger run #409 / `51717957067` is a separate pull_request event and is subject to the skip condition above; it is not the restore execution.

## Current-main CI

- Biner CI #3096 / `51712159257` on audit parent `a363051549d764f0e504b4dfa54c41c0b5021fdd`: SUCCESS. Validate job passed module packing, dependency installation, full local D1 migrations, source/regression tests. Worker deploy job SKIPPED.
- Biner CI #3097 / `51717956998` on trigger commit `f063912014ec0d99a368e81714ee0bf85d6a0058`: IN PROGRESS at last check; packing, install, and full local migrations passed; source/regression tests were running.
- PR #170 remains Draft/open at head `871f5634118a59d36845db4f1bd9db47b892d93f`; formal review submissions: 0. Independent security review remains outstanding.

## Production D1 read-only findings

D1 Studio enumerated 24 tables and verified:
- Latest applied migration: `0028_winrate_multiplier_contract.sql` (migration id 28).
- `auth_epoch`, `admin_user_assignments`, and `admin_member_assignments` tables are absent.
- `owner_guard` contains 0 rows.
- `koin_accounts`, `koin_ledger`, and `koin_rounds` each contain 0 rows.
- `wallets` contains 18 legacy rows.
- Live `koin_round_validate_stake_bounds` trigger allows 10,000–10,000,000 cents (100.00–100,000.00 Koin). Current-main migration `0032_koin_max_stake_50000.sql` changes the upper bound to 5,000,000 cents (50,000.00 Koin).
- The live `koin_policy_batches` table has only a no-delete trigger. The current-main migration `0033_retire_batch_policy_writes.sql` adds INSERT and UPDATE rejection triggers; those are not yet live. The live `koin_round_probability_only` trigger does reject new non-PROBABILITY rounds, but it does not replace the missing batch-table write retirement guards.
- Current-main migrations `0030`–`0033` exist in GitHub but are not applied to production D1.

All SQL was read-only. `rows_written=0`; `changed_db=false`.

## Public baseline blocker

A new Cloudflare Browser Rendering screenshot request for `/privacy` at 390×844 returned HTTP 429, Ray ID `a6f4cb2d6a827ae5-SJC`, with a requested wait of 73,495 seconds. Do not retry before that window expires. Web open attempts for root/privacy/terms/Admin login/Owner login reported the URLs inaccessible to that tool; this does not establish origin downtime. Existing Run 493 root screenshots and comparisons remain valid, but current route-specific screenshots for privacy, terms, Admin login and Owner login are still missing.

## Decision

**GATE0_DECISION: NO-GO**

Restore clone setup and integrity verification passed, but the overall restore workflow and source/regression suite were still in progress at the last check. Production parity remains blocked by migration 0028, 100,000 Koin cap, missing batch INSERT/UPDATE retirement triggers, missing Owner/assignment/auth_epoch, empty Koin data, incomplete route-specific screenshots, and absent independent security review.

No public/auth page, production Worker, production D1, secret, user, balance, ledger, round, settlement, or traffic was changed. The only repository change was an audit-branch trigger-file update.

**Next task:** Poll restore run #408 and Biner CI #3097 to final conclusions; then continue non-blocked Gate 0 evidence while Browser Rendering route captures remain rate-limited.
