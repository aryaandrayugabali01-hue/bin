> **SUPERSEDED FOR CURRENT PRODUCT ACCEPTANCE (2026-12-19T08:46:01.081+07:00):** The approved 15 December 2026 Product Amendment at `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md` (main file SHA `99b021f169ea5daaa26a056fafb8cb9b8ddc3f6e`) overrides the 11 December ZIP on BATCH_QUOTA retirement, payout multiplier, initial Global Winrate and per-round stake bounds. Current policy is PROBABILITY-only, total win multiplier 1.85x–1.95x including stake (profit component 85%–95%), initial Global Winrate 50%, and stake 100–50,000 Koin. See `docs/gate0/evidence/run319-approved-amendment-override-erratum-20261219.md`. The historical corrections below remain only where they do not conflict with this newer amendment.

---

# Erratum — Run 319 contract audit correction

- Timestamp: 2026-12-19T08:39:07.139+07:00 (Asia/Jakarta).
- Active authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Repository baseline: `main` `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; audit branch before this erratum `542700bcff1e21fbf27065ff897fde5ec2d21f1c`.

This erratum corrects overbroad statements in `run319-payout-batch-trigger-contract-20261219.md`. The prior statement that the production schema/trigger blocks a **Per User policy row** from representing its own batch was incorrect. The package's Per User policy model inherits the Global distribution mode and batch size; it does not store mode/batch fields on the Per User policy row.

## Correct policy and batch model

1. A Global policy row may store `PROBABILITY` or `BATCH_QUOTA`; for `BATCH_QUOTA`, `batch_size` must be 2–10000 in the schema.
2. A Per User policy row intentionally stores only the target user's Winrate override; `distribution_mode` and `batch_size` remain NULL and inherit the Global settings. This is the documented product design, not a defect.
3. A separate Per User batch is represented in `koin_policy_batches`, keyed by a per-scope key and carrying `policy_scope='PER_USER'`, `target_user_id`, `global_policy_version`, and `user_policy_version`. The live migration-0028 table supports that row shape.
4. Production's `koin_policy_config_only_winrate` trigger blocks inserting a Global policy with `BATCH_QUOTA` (`KOIN_GLOBAL_POLICY_WINRATE_ONLY`), while allowing a Per User target-only policy with NULL mode/size.
5. Production's `koin_round_probability_only` trigger blocks every new `BATCH_QUOTA` round (`KOIN_ROUND_DISTRIBUTION_MODE_INVALID`). This is the operative runtime/storage blocker alongside the forced PROBABILITY path in current source.
6. Production is at migration `0028`; migration `0033_retire_batch_policy_writes.sql` has **not** been applied there. The production DB therefore does not have the 0033 batch-retirement triggers. Current `main` migration 0033 would add triggers that reject new policy batches and updates, which is an additional source migration mismatch and must not be described as already live.

## Corrected isolated SQLite predicate reproduction

A disposable in-memory SQLite database was populated with the exact relevant migration-0028 table CHECKs and trigger predicates. It was not a production write.

| Operation | Migration 0028 predicates | Result |
|---|---|---|
| Global PROBABILITY policy row | Allowed | PASS |
| Global BATCH_QUOTA policy row | Rejected by `koin_policy_config_only_winrate` | BLOCKED |
| Per User target-only override (`distribution_mode=NULL`, `batch_size=NULL`) | Allowed and inherits Global mode/size | PASS |
| Separate Per User `koin_policy_batches` row | Allowed by live table CHECK and indexes | PASS |
| BATCH_QUOTA round with batch ID/position | Rejected by `koin_round_probability_only` | BLOCKED |
| Separate Per User batch after main migration 0033 retirement trigger is added | Rejected by `koin_policy_batches_retired_insert` | BLOCKED |

## Payout finding remains unchanged

The live migration-0028 snapshot predicate still expects minimum total multiplier 18500 bp (1.85x) and the settlement validator accepts 85–95% profit. The ZIP requires profit factor 0.89–0.95 and therefore total payout 1.89x–1.95x. The live trigger must later be aligned to a minimum 18900 bp and a profit factor range 89–95; the source/runtime must not mix this with Winrate.

## Superseded Run 319 phrases

The following prior Run 319 statements are withdrawn and superseded by this erratum:
- “BATCH_QUOTA is blocked for GLOBAL and PER_USER policy rows.”
- “Per User batch is excluded by the table CHECK constraint.”
- “Exact live D1 predicates reject BATCH_QUOTA for both policy scopes.”

Correct wording: a Per User **policy row** correctly inherits the Global mode with NULL mode/size; the separate Per User **batch record** is supported by the production migration-0028 table; Global BATCH_QUOTA policy insertion and BATCH_QUOTA round insertion are blocked by the live trigger predicates. Migration 0033 is not live in production.

No application source, migration, production D1 data/schema, Worker, traffic, user, session, balance, ledger, round, or secret was changed. All production D1 queries were SELECT-only.

**Gate 0 remains NO-GO.**
