# Run 501 — Round stake cap authority reconciliation

Date: 25 December 2026  
Repository: `aryaandrayugabali01-hue/bin`  
Audit branch: `audit/gate0-v11`  
Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
Package SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Approved decision

The 15 December 2026 BOS product amendment sets the new-round stake range to **100.00–50,000.00 Koin inclusive**. The 19 December 2026 clarification changes only the payout-range clauses; it explicitly retains the 15 December stake limit. Therefore 100,000.00 Koin is not the current product maximum.

## Source and migration verification

Inspected current `main` at `242fe22363af465aa926dbb27acfd1e89f68d711`; `audit/gate0-v11` is not behind main.

- `src/koin-engine.js`: `MAX_ROUND_STAKE_CENTS = 50000 * 100`; server input rejects values above 50,000.00 Koin.
- `src/ui.js`: Arena validation rejects `amount > 50000`; round input is bounded to 50,000.
- `src/index.js`: public config exposes `maximumPerRound: 50000`.
- `migrations/0032_koin_max_stake_50000.sql`: drops and recreates `koin_round_validate_stake_bounds`, changing the upper boundary from 10,000,000 cents to 5,000,000 cents.
- `tests/koin-release-contract-migrations.test.mjs`: asserts that migration 0032 accepts exactly 50,000.00, rejects 50,000.01, and preserves a historical over-cap round; also asserts the 50,000 cap in Worker config, Member UI and server validation.

Migration 0026 contains the previous 100,000.00 database trigger because applied migration files are immutable history. Migration 0032 is the forward replacement. The old migration must remain in the migration chain; it is not an active product rule after 0032 is applied.

## Live production check

A read-only query against D1 `biner-db` (`25ca82bc-ff0a-48ef-8a53-71cfa9832485`) returned the current `koin_round_validate_stake_bounds` trigger with upper boundary **10,000,000 cents (100,000.00 Koin)**. The latest recorded production migration head is 0028, so migration 0032 has not reached production. The production database therefore still accepts the old ceiling until the approved migration is released.

This is a verified production schema mismatch, not an unresolved product decision. It remains a Gate 0 database-parity blocker.

## Isolated migration replay

Replayed the exact 0032 trigger replacement against an in-memory SQLite fixture:

- PASS — replaced the old 100,000.00 trigger with the 50,000.00 trigger.
- PASS — preserved a pre-existing historical 80,000.00 round.
- PASS — accepted a new 50,000.00 round.
- PASS — rejected a new 50,000.01 round with `KOIN_STAKE_OUT_OF_RANGE`.
- PASS — rejected an amount below 100.00 Koin.
- PASS — resulting active trigger contains the 5,000,000-cent upper bound, not 10,000,000.

The repository's full npm test suite was not run in this isolated check.

## Change and release boundary

The 15 December and 19 December product decisions, active server/UI/config implementation and migration 0032 are already aligned on 50,000. This run corrects the stale 15 December execution-state sentence that repeated the obsolete 100,000 product limit, and records the source/database distinction in the Gate 0 decision evidence.

No production D1 migration, Worker deployment, user/Koin data, round, ledger, settlement, binding, secret or domain was changed. The D1 query was read-only (`rows_written=0`). Gate 0 remains **NO-GO** until the authorized release path applies migration 0032 and exact production parity is verified, in addition to the remaining Gate 0 acceptance items.
