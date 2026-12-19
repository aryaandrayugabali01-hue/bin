# Run 240 — Active ZIP spec-drift trace and acceptance matrix

**Timestamp:** 2026-12-16T15:29:40+07:00 (Asia/Jakarta)  
**Task:** G0-SPEC-DRIFT-TRACE-240  
**Authority file:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Source filename:** BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip  
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Archive verification:** unzip -t PASS; MANIFEST 64/64 files verified by byte length and SHA-256.

## 1. Repository and deployed identity

- Repository: aryaandrayugabali01-hue/bin; default branch main.
- Current main commit: f7a23ff8dc5549f6980c213ff5fb69225a1ca797.
- Existing audit branch: audit/gate0-v11; compare main...audit/gate0-v11 reports 94 ahead / 0 behind before this run's append.
- GitHub search for a pull request with head branch audit/gate0-v11 returned no result. PR #60 is an unrelated test PR, not the audit branch PR. The existing audit branch is being updated directly; no PR association is confirmed.
- Worker biner: deployed version 89 (dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b), 100% traffic; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, created 2026-12-15T04:30:16.168586Z.
- Domain: biner.my.id; binding DB -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Worker version metadata does not expose the source Git commit SHA: BELUM DIKETAHUI.

## 2. Active ZIP verification

- Exact Library item found and materialized at the requested /biner/ location.
- Archive SHA-256 exactly matches the owner-provided value.
- ZIP CRC test passed.
- Manifest declares 64 files; all 64 paths exist and match declared byte length and SHA-256.
- Root README.md identifies itself as the highest authority and explicitly says the package is a documentation/mockup reference, not proof that source/API/database/deployment is complete.
- 99_ARSIP_NON_AKTIF/ was excluded from the active contract review.

## 3. Active contract facts and undefined values

**Explicit in the active ZIP:**
- Both PROBABILITY and BATCH_QUOTA remain supported.
- GLOBAL is the default for all accounts; PER_USER overrides only its target user_id; disabling/expiry returns to GLOBAL; GLOBAL pause blocks all new rounds.
- Batch scopes are isolated by GLOBAL and each PER_USER; server randomizes outcome order and records remainder/partial/rounding.
- Payout is profit factor r=0.89–0.95 in 0.01 steps: N=M×r, H=M+N; KALAH loses the full modal.
- Koin uses two decimals and ROUND_UP on the absolute value.
- Only terminal outcomes are MENANG/KALAH; technical failure must be recovered from server records without automatic loss/refund/double settlement.
- Policy snapshot includes scope/effective winrate/version/effective time/target and audit context; changes affect new rounds only.
- Market Reference is visual only.

**Explicitly not set by the active ZIP:**
- Numeric initial GLOBAL Winrate.
- Numeric batch-size bounds and the exact batch integer rounding/carry/partial-close formula.
- Hard stake minimum/maximum; UI presets are not hard limits.
- Distribution/seed/entropy of the random payout factor.
- Production initial allocation amount and provisioning procedure; 125,000.00 is a fixture/example only.

## 4. Proven 15 December repository drift timeline

The following are later repository changes. They are recorded as code/history evidence, not substituted for the 11 December active ZIP supplied for this execution.

| Date/time (UTC) | Merged PR/commit | Later repository change | Conflict with active ZIP |
|---|---|---|---|
| 2026-12-15 02:36:12Z | [PR #85](https://github.com/aryaandrayugabali01-hue/bin/pull/85) | Publishes/enforces 100,000 Koin maximum; backend already uses 100–100,000 | Active ZIP has no hard min/max |
| 2026-12-15 02:40:22Z | [PR #86](https://github.com/aryaandrayugabali01-hue/bin/pull/86) | Migration 0027 changes winning profit to 85–95% | Active ZIP requires 89–95% |
| 2026-12-15 04:28:50Z | [PR #93](https://github.com/aryaandrayugabali01-hue/bin/pull/93) | Migration 0028, PROBABILITY-only, removes active batch outcome, total multiplier 1.85x–1.95x | Active ZIP retains BATCH_QUOTA and uses 1.89x–1.95x total |
| 2026-12-15 04:49:48Z | [PR #95](https://github.com/aryaandrayugabali01-hue/bin/pull/95) | Migration 0029 seeds initial GLOBAL at 50.00% | Active ZIP does not set a numeric initial GLOBAL value |
| 2026-12-15 05:30:03Z | [Commit 33305aa3](https://github.com/aryaandrayugabali01-hue/bin/commit/33305aa3e404a3d8a4fee4593af3cff2f9db3815) | Root README says BATCH_QUOTA is retired by 15 Dec amendment | Contradicts the active ZIP's BATCH_QUOTA requirement |
| 2026-12-15 05:30:08Z | [Commit 4b5527a4](https://github.com/aryaandrayugabali01-hue/bin/commit/4b5527a4a5ef5147a041f03b718a24dceb5bfde9) | Rules document says PROBABILITY-only | Contradicts active ZIP |
| 2026-12-15 05:48:01Z | [PR #99](https://github.com/aryaandrayugabali01-hue/bin/pull/99) | Integrates Member APIs/UI and migration 0030 canonical symbols after the later amendment | Current production D1 has not applied 0030 |

PR #93 body explicitly states that batch/quota outcomes were removed. PR #95 body explicitly adds the 50.00% initial seed. PR #99 body states it rebased after the BATCH_QUOTA retirement amendment. These records establish when the repository contract diverged; they do not change the authority selected for this run.

## 5. Current source proof

- Main src/koin-engine.js blob a7f05d48dc95c113fa9651cf179af580cceb95d2:
  - resolvePolicy() returns distributionMode: PROBABILITY and batchSize: null.
  - insertPolicy() rejects distributionMode, mode, and batchSize with UNSUPPORTED_POLICY_FIELD.
  - startRound() chooses each result with secureRandomInt(10000) < effectiveWinrateBp.
  - Round input enforces 100.00–100,000.00 Koin.
- Main tests/koin-engine.test.mjs blob c960690b375eb61b1928d817b29ac9bee36fa165 explicitly asserts that BATCH_QUOTA is retired and the engine contains no batch allocator. This test expectation conflicts with the active ZIP.
- Main migrations/0027_koin_payout_factor_range.sql and 0028_winrate_multiplier_contract.sql encode 85–95% profit and 1.85x–1.95x total multiplier.
- Main migrations/0029_seed_global_winrate_50.sql seeds 5,000 basis points (50.00%) only if no GLOBAL policy exists.
- Main migrations/0030_koin_canonical_market_reference_symbols.sql changes round symbols but retains PROBABILITY-only and 85–95% payout constraints.

## 6. Fresh production D1 SELECT-only proof

d1_migrations contains 28 applied migrations; latest is 0028_winrate_multiplier_contract.sql. Queries for migration 0029 and 0030 return no rows.

Production sqlite_master confirms:
- koin_policy_config_only_winrate rejects non-PROBABILITY GLOBAL policy and any PER_USER distribution/batch fields.
- koin_round_probability_only rejects any round not PROBABILITY or with batch_id/batch_position.
- koin_round_validate_stake_bounds enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin).
- koin_round_validate_settlement enforces profit 85–95% and total multiplier 18,500–19,500 basis points.
- koin_rounds table's symbol CHECK still allows only legacy .vxc symbols. Migration 0030 is absent.
- koin_policy_control singleton exists with is_paused=0.

Fresh count query:
- active Owner users: 0; owner_guard: 0.
- Koin accounts: 0; Koin ledger: 0; policy versions: 0; policy batches: 0; rounds: 0; admin operations: 0.
- Legacy wallets: 18 rows.

Every successful D1 statement was SELECT-only; each returned rows_written=0, changes=0, changed_db=false. No DDL/DML/migration/export/restore was performed.

## 7. CI and open blockers

- Main commit f7a23ff8...: workflow run 49474712778 completed SUCCESS.
- PR #102 Owner/auth candidate exact head 1f0eef5e...: workflow run 49710822017 SUCCESS; PR remains OPEN/unmerged; review submissions 0. Its latest documented run reports 366 passed and 3 TODO.
- PR #103 GLOBAL pause race candidate exact head 15400886...: workflow run 49710076567 SUCCESS; PR remains OPEN/DRAFT/unmerged; review submissions 0. Its documented run reports 348 passed.
- These green workflows validate their current code contract, not the conflicting active-ZIP acceptance matrix. No exact-head code tests were run locally in this docs-only audit.

- Final branch comparison after this run: 103 ahead / 0 behind main. GitHub compare response returned 300 file entries (API cap); all 300 were under docs/, but complete diff enumeration is not proven by that response. Each commit made by this run is explicitly a docs/gate0 path.

## 8. Changes and safety boundary

This run adds the active-ZIP acceptance matrix and appends fresh evidence to the existing Gate 0 reports/ledger on audit/gate0-v11. No source, test, migration, workflow, public page or auth page was changed.

- Public pages: unchanged.
- Auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Balances, ledger, rounds, settlements, users, sessions and secrets: unchanged.
- No deployment or production write.
- All D1 evidence: SELECT-only, rows_written=0, changed_db=false.

## 9. Next exact task

G0-OUTCOME-BATCH-CONTRACT-DETAIL-241 — map the current engine, policy writes, round creation, schema triggers and migrations 0023–0030 against each BATCH_QUOTA and payout acceptance criterion, with exact source/SQL references. Keep all work on the audit branch and continue the Gate 0 NO-GO boundary.