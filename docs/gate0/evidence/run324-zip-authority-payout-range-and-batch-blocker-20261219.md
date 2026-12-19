# Run 324 — ZIP authority, payout range correction, and BATCH_QUOTA blocker

- Timestamp: 2026-12-19T09:02:15+07:00 (Asia/Jakarta).
- Task source: uploaded `tugas.md`.
- Active sole product authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Package: 64 files; all 64 manifest hashes match. `README.md` at ZIP root is the highest-level source.
- Repository: `aryaandrayugabali01-hue/bin`; `main` baseline `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Candidate PR #126 head: `200e0fcbd4f6d4ba3efa3e66fe9a20230641afc9`; PR remains OPEN/DRAFT/unmerged.
- This run supersedes incorrect Run319 statements that an out-of-ZIP 15 December repository amendment overrides the ZIP. That external file is not active authority. The ZIP is the only active source unless BOS explicitly changes this instruction.

## 1. Product contract — direct ZIP facts

- Admin Winrate target is 0–100% and determines the MENANG/KALAH distribution; actual winrate and payout factor are separate.
- Distribution modes in the active package are both `PROBABILITY` and `BATCH_QUOTA`.
- In `BATCH_QUOTA`, the batch plans the count of wins/losses against effective target and batch size; assignment order is randomized server-side. Global and every Per User scope have separate batch pools.
- Per User policy row only overrides that Member's Winrate; mode, batch size and schedule inherit Global.
- Remainder/rounding, partial batches, batch rotation, unfinished batches and the audit trail must be recorded.
- Winning factor `r` is one of `0.89, 0.90, 0.91, 0.92, 0.93, 0.94, 0.95`; profit value = stake × r; total reward = stake + profit value. Thus total multiplier is 1.89x–1.95x including stake.
- Koin amount rounding is ROUND_UP to 0.01.
- ZIP explicitly says payout-factor selection distribution, seed and random generator must be verified at Gate 0; do not assume a distribution.
- **BELUM DIKETAHUI from ZIP:** initial numeric Global Winrate, numeric stake minimum/maximum, numeric batch-size range, and exact integer quota rounding/carry algorithm. Do not treat 50%, 50,000, 100,000, or schema CHECK 2–10,000 as a product-authorized numeric rule.

## 2. Owner bootstrap and PR #102

Current main Actions run `50320485056` succeeded: 412 tests, 0 failed, full 33-migration chain on isolated local D1. Test #195 exercises four simultaneous Member bootstrap claims against a Wrangler Worker with isolated D1:
- exactly one HTTP 200 claim;
- three HTTP 409 `OWNER_ALREADY_INITIALIZED`;
- all three losing Member sessions preserved;
- exactly one Owner row, `owner_guard`, Owner session, and bootstrap audit event.
The current-main session resolver verifies the sole Owner is bound to `owner_guard`.

PR #102 remains OPEN/unmerged with `mergeable=false`. Its head is stale/divergent against current main; reviews are comments, not approvals. Do not merge PR #102 as-is.

## 3. A/B Koin ownership isolation

PR #126 contains a real Wrangler Worker + isolated local D1 test with separate synthetic Member A/B sessions and balances:
- each Member creates a 100-Koin test round;
- account available/reserved balances are checked independently;
- list, round detail, and ledger only expose the authenticated Member's own records;
- foreign round detail returns 404;
- request query/body attempts to spoof the other Member's `user_id` / `userId` do not cross the ownership boundary.

An earlier version passed in Actions `50427174068` with 413 passed / 0 failed / 0 skipped on its exact head. The enhanced test and payout changes are in candidate head `200e0fcbd4f6d4ba3efa3e66fe9a20230641afc9`; exact-head Actions `50428758330` was still IN_PROGRESS at the time of this record. Do not claim the enhanced exact-head test is passing until this run completes. PR #126 is still DRAFT/unmerged; deploy job is not approved.

## 4. Payout correction implemented in candidate only

Current main and production previously accepted 85–95% profit and snapshot minimum 18500 bp; that does not meet the ZIP minimum 0.89.

Candidate PR #126 now contains:
- `src/koin-engine.js`: minimum profit factor changed from 85 to 89; maximum remains 95; total multiplier basis points are 18900–19500.
- New migration `0034_zip_payout_profit_89_95.sql`: replaces the new-round snapshot and settlement validation triggers; requires 18900 minimum total multiplier and 89–95 profit percent on wins. It does not update historical rows or rewrite migration 0028.
- Unit and release tests now assert the 89–95 / 18900–19500 ranges.

This is candidate-only. Exact-head CI run `50428758330` remained in progress; migration 0034 and updated tests are not yet accepted. Production D1 remains at migration 0028, so its live settlement trigger still accepts the old 85–95 / 18500–19500 range until an approved production migration window.

Payout distribution remains **BELUM DIKETAHUI** as a product rule. Candidate code currently calls `secureRandomInt(7)`, which samples an integer across the seven listed factors; the ZIP requires the distribution to be verified and prohibits assuming a particular distribution. The current code behavior is not a substitute for that Gate 0 acceptance.

## 5. BATCH_QUOTA remains blocked

Direct current-source and D1 inspection:
- Current source `resolvePolicy` hardcodes `PROBABILITY`, has `batchSize=null`, and contains no batch quota allocator.
- Production migration 0028's `koin_policy_config_only_winrate` rejects Global `BATCH_QUOTA` policy inserts; the `koin_round_probability_only` trigger rejects `BATCH_QUOTA` round inserts.
- Production migration-0028 `koin_policy_batches` has separate Global/Per User scope keys, quota/remainder/count/status columns, and a partial unique OPEN-batch index. It is storage support only, not proof that allocation works.
- Current main migration 0033 retires all new/update writes to `koin_policy_batches`, in direct conflict with active ZIP BATCH_QUOTA.
- Per User policy rows correctly use NULL mode/batch fields and inherit Global. Separate Per User batch records must remain distinct from Global and other Member pools.
- ZIP does not state exact integer rounding or remainder carry semantics, and does not numerically define batch size. No allocation formula or numeric range may be guessed.

**Result:** BATCH_QUOTA is not implemented or accepted. The trigger/migration path and server allocator remain blockers. Migration 0033 must be superseded only by a correct implementation/migration; do not simply open batch writes without an atomic allocator and accepted remainder semantics.

## 6. Migration 0031 and 0032 reconciliation

- Migration 0031 seeds Global Winrate 50%. The ZIP does not give a numeric initial value. This seed is not approved by the active source and is not applied in production.
- Migration 0032 narrows new rounds to 50,000 Koin. The ZIP does not specify stake minimum/maximum. Production's current 100–100,000 Koin guard is an observed technical baseline, not product approval. Migration 0032 is not applied.
- Migration 0033 retires BATCH_QUOTA; this conflicts with the ZIP and must not be applied as part of a production release until replaced with a compliant implementation.
- Migration 0034 payout floor fix is a candidate change, pending exact-head CI. Production remains at 0028.
- Do not rewrite already-applied migration 0028. Use forward migration only.

## 7. Production and recovery boundary

Fresh read-only D1 queries:
- Migration history: 28 rows, latest 0028.
- Active Owner: 0; `owner_guard`: 0.
- Koin accounts, ledger, rounds, policies, batches, policy audit: all 0.
- Query metadata: `rows_written=0`, `changed_db=false`.

Run322 records active Admin 1, Member 4, sessions 4. Worker `biner` remains v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, at 100% traffic. Run317 source-map provenance proves v89 is from old source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, not current main. Owner secret binding names remain absent. Owner identity, approver and primary/backup custodian remain BELUM DIKETAHUI.

D1 restore/Worker rollback are not accepted: synthetic local export/restore tests are not a production restore rehearsal; manual production snapshot workflow has no run; Worker v88 rollback simulation is incompatible with migration 0028. No production deployment, secrets, database migration, provisioning, traffic change, or data write has been performed.

## Decision

**GATE 0: NO-GO.**

Owner singleton concurrency and earlier A/B local QA have evidence. Candidate payout range correction is in progress, exact-head CI pending. Batch allocator is missing; numeric defaults and batch rounding are not specified; production Owner/custody, source parity, restore/rollback and public baseline remain open.

Next exact task: `G0-RUN325-BATCH_QUOTA_ALLOCATION_SEMANTICS-AND-ATOMIC-ENGINE-QA`. Before implementation can pass, record a source-backed/explicit BOS decision for numeric batch-size and integer quota rounding/carry behavior. Continue synthetic D1 only and keep production unchanged.
