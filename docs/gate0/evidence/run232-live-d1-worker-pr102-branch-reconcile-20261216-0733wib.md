# Run 232 — Live D1 / Worker / Owner candidate and audit-branch reconciliation

- Task ID: `BINER-AUTO-RUN-232`
- Timestamp: `2026-12-16T07:33:24+07:00` (Asia/Jakarta)
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` exact match; `unzip -t` PASS; embedded manifest 64/64 PASS.
- Repository: current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; pre-run audit head `f4afc35f0a1f65cd6756c535a5b407307287105b`.

## Fresh production identity

- Worker `biner`: version 89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Existing D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables; 438,272 bytes; APAC.
- Applied migration ledger: 28 rows, `0001_initial.sql` through `0028_winrate_multiplier_contract.sql`; 0029/0030 not applied.

## Read-only production D1 evidence

Every query was SELECT-only and reported `rows_written=0`, `changed_db=false`.

| Area | Rows |
|---|---:|
| users | 4 (1 admin, 3 user, 0 owner) |
| owner_guard | 0 |
| koin_accounts / koin_ledger | 0 / 0 |
| koin_admin_operations | 0 |
| koin_policy_versions / koin_policy_audit | 0 / 0 |
| koin_policy_batches / koin_rounds | 0 / 0 |
| koin_policy_control | 1 (`is_paused=0`) |
| legacy wallets | 18 |
| deposit_requests / withdrawal_requests | 0 / 0 |

No user identifiers, emails, credentials, or personal records were queried.

## Active D1 contract conflicts

- `koin_policy_config_only_winrate` accepts only `PROBABILITY` for GLOBAL and rejects `BATCH_QUOTA`.
- `koin_round_probability_only` rejects non-`PROBABILITY`, batch IDs/positions, and requires a payout snapshot total multiplier of 18,500–19,500 bp.
- `koin_round_validate_settlement` accepts 85–95% win-profit and 18,500–19,500 bp total multiplier. The active package requires 89–95% and 18,900–19,500 bp.
- The observed stake trigger is 10,000–10,000,000 cents; mapping those bounds to the active package is BELUM DIKETAHUI.

Trigger definitions were read from `sqlite_master`; no DDL/DML was run.

## Owner candidate and CI

- PR #102 head `14c772aa33959a35041bf8ea3dbd751465d10284`, open/unmerged.
- Actions #1328 / run `49659306249`: validation SUCCESS; 368 tests, 365 pass, 0 fail, 3 TODO; local D1 integration PASS; production deploy SKIPPED.
- PR #102 has zero submitted reviews. The candidate binds Owner sessions to the singleton `owner_guard`, batches bootstrap promotion/session/audit/rotation, and rejects cross-origin/cross-site unsafe requests. This is a scoped source review, not independent human approval.

## Audit branch ancestry correction

PR #60 previously contained 384 changed files: 381 under `docs/`, one stale `src/index.js` candidate, and two test files. Its head was 2,937 commits ahead / 33 behind current main and based on an older main snapshot. The old source blob lacks the current `handleKoinRequest` integration; retaining it could replace current runtime code.

The existing `audit/gate0-v11` branch is being reconciled as a single commit based on current main, preserving the 381 documentation/evidence paths only. The stale runtime/test changes are removed from PR #60; the Owner candidate remains separately reviewable in PR #102.

## CI and release controls

- Main Actions #1293 / run `49474712778`: validation SUCCESS; 347 tests PASS; deploy SKIPPED.
- Current `deploy.yml` runs production deployment only for `workflow_dispatch` on `main`, with explicit YES inputs for release authorization, D1 migration and Worker deploy, exact Gate 0 GO commit, backup/restore PASS evidence, Worker rollback PASS evidence, and a change reference.
- Branch-protection endpoint returned 403; rulesets query returned empty. Branch protection is BELUM DIKETAHUI, not asserted absent.

## Production boundary

Public/auth pages, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions and secrets unchanged. No deployment, migration, provisioning, export or restore. D1 read metadata: `rows_written=0`; `changed_db=false`.

**Gate 0 remains NO-GO.** D1 outcome mismatch, Owner independent review/production readiness, restore/rollback rehearsal, and remaining public/market acceptance remain open.

**Next exact task:** verify exact-head CI on the reconciled audit branch; continue independent Owner review and close the D1 BATCH_QUOTA / 89–95% payout contract gaps on a non-production branch.
