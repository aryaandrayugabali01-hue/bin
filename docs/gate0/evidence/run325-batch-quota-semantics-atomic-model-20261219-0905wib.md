# Run 325 — BATCH_QUOTA semantics and atomic model QA

**Timestamp:** 2026-12-19T09:05:20+07:00 (Asia/Jakarta)

## Authority
- Active package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Repository main `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Candidate PR #126: `candidate/gate0-zip-contract-owner-20261219`, head `282280eebd7b3b5edb6f4bac66cadc2d9d02745d`, OPEN/DRAFT/unmerged.

## ZIP semantics: known vs unknown
- Known: PROBABILITY and BATCH_QUOTA both remain supported; GLOBAL and every PER_USER pool are isolated; outcome order is randomized server-side; remainder, partial, rollover and unfinished batches must be recorded.
- Unknown: numeric batch size, fractional quota integer rounding/carry, exact partial-batch closure, rollover/rotation transition, and whether a partially allocated batch can be resumed or must be closed. No default or rounding rule was invented.

## Candidate/production source evidence
- Candidate engine still resolves `distributionMode='PROBABILITY'`, `batchSize=null`; no batch allocator is present.
- Candidate migration `0033_retire_batch_policy_writes.sql` blocks Global non-PROBABILITY policy writes and retires all `koin_policy_batches` insert/update. Candidate migration `0034_zip_payout_profit_89_95.sql` still rejects non-PROBABILITY round inserts.
- Production D1 remains migration 0028; active triggers block Global BATCH_QUOTA policy insertion and BATCH_QUOTA round creation. A separate Per User target-only policy row and Per User batch row are structurally supported under 0028, but a batch round is blocked.

## Model-only atomic QA
- Temporary SQLite reference model: 6/6 PASS.
- Exact integer quotas only: 0%, 25%, 37.5%, 50%, 75%, 100% fixtures. GLOBAL and two PER_USER pools remain separate; cryptographic shuffle preserves exact counts.
- Concurrent `BEGIN IMMEDIATE` claims across four threads allocated 100 unique positions; no duplicate position; allocated win count reconciled.
- Fractional case 33.33% × batch size 3 deliberately remains BELUM DIKETAHUI and is not rounded/carry-forward. Partial/rollover lifecycle not modeled.
- Script SHA `026d4b7787f236816849d1937c150e395032a6c4746e0506ee2fb61dbb11edd7`; output SHA `6d5839e1e022c596885f18a82f97ddde2c3a330871dddd64cea7d79a2854f323`.

## CI repair
- Candidate CI #50428758330: 406/412 pass, 6 fail. Root causes: rollback fixture retained 18500 snapshot floor after migration 0034 changed it to 18900; five document assertions required explicit `MISMATCH`, payout range and unknown stake-bound markers.
- Fixed candidate QA fixture `min_total_multiplier_bp` 18500→18900 and appended explicit contract reconciliation markers. No engine/migration/product behavior changed.
- New exact-head candidate CI #50429276645 is IN_PROGRESS; dependency install is running, D1 migration/test steps pending. No PASS claim.

## Safety and decision
- PR #126 remains DRAFT. Pull-request validation is not a production deployment; deploy job requires manual workflow_dispatch and explicit approval input.
- No production Worker, D1, data, secrets, traffic, public/auth pages changed. No migration, DDL or DML.

**GATE 0: NO-GO.**