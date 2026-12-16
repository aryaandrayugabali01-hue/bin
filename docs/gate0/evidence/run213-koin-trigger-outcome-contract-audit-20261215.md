# Run 213 — production Koin trigger, ledger, and outcome contract audit

**Timestamp:** 2026-12-15T18:42:57+07:00  
**Authority:** final ZIP SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.  
**Main commit:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.  
**Production D1:** `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Verified ledger/reservation/settlement behavior

The production D1 `sqlite_master` SELECT returned 13 active Koin triggers. It confirms:
- `koin_round_reserve_stake` runs AFTER INSERT on `koin_rounds`, moves stake from available to reserved, and appends immutable `ROUND_RESERVED` ledger event.
- `koin_round_apply_settlement` runs AFTER the RUNNING→SETTLED transition, consumes reserved stake, credits total payout only for MENANG, and appends `ROUND_SETTLED_WIN` or `ROUND_SETTLED_LOSS` ledger event.
- `koin_round_validate_settlement` verifies the round is due, the terminal outcome matches the server-planned outcome, reserved funds exist, and the immutable policy/round snapshot is unchanged.
- `koin_ledger_no_update` and `koin_ledger_no_delete` enforce ledger immutability. Policy version/audit immutability triggers are also present.
- Source `src/koin-engine.js` lines 136–185 selects due RUNNING rounds and performs a conditional RUNNING→SETTLED update; the D1 AFTER UPDATE trigger applies account/ledger changes atomically in the same statement transaction.

This corrects any inference that the application update alone lacks ledger settlement: the D1 triggers implement the ledger side. No production mutation was made.

## Critical product-contract mismatches

1. **BATCH_QUOTA is structurally declared but functionally rejected.**
   - Main `src/koin-engine.js` line 114 resolves every policy with `distributionMode: 'PROBABILITY'`; no BATCH_QUOTA implementation is present in code search.
   - `insertPolicy` line 370 sets GLOBAL mode to PROBABILITY and batchSize null; Admin request fields for distributionMode/mode/batchSize are explicitly rejected.
   - Production trigger `koin_policy_config_only_winrate` rejects GLOBAL policies unless PROBABILITY with no batch size.
   - Production trigger `koin_round_probability_only` rejects any new round unless PROBABILITY with no batch_id/batch_position.
   - `koin_policy_batches` exists, but API exposes only GET list; no batch create/assign endpoint exists.
   - Main migrations 0023/0027/0030 allow the schema enum BATCH_QUOTA but triggers still reject it. Thus the required isolated GLOBAL/PER_USER batch engine is not implemented.

2. **Payout factor range is wrong.**
   - ZIP requires profit factor 0.89–0.95 (89–95%) and total multiplier 1.89–1.95.
   - Main `src/koin-engine.js` lines 187–194 uses `MIN_WIN_PROFIT_PERCENT=85`, `MAX_WIN_PROFIT_PERCENT=95`, total multiplier 18500–19500.
   - Production D1 trigger `koin_round_validate_settlement` enforces 85–95 and 18500–19500; `koin_round_probability_only` requires the snapshot min/max to be 18500/19500.
   - Migrations 0028 and 0030 retain the same 85–95 / 1.85–1.95 contract. Migration 0030 does not correct this.

3. **Stake bounds are not specified by the final ZIP.**
   - Current main source and production trigger enforce 100.00–100,000.00 Koin.
   - A search of all active final ZIP documents found no approved minimum/maximum stake range. Record as **BELUM DIKETAHUI**; current code/migration values are existing behavior, not a confirmed product decision.

4. **Global default 50% is not specified by the final ZIP.**
   - Current main includes migration 0029 to seed Global 50%, but production D1 is only through 0028. The 50% seed is not applied in production and remains an unapproved default under the active ZIP.

## Positive evidence

- Global pause is checked before policy resolution, so it blocks new rounds even if a per-user policy exists.
- Per-user policy is selected only when enabled and unexpired; otherwise the active Global policy is used.
- Effective policy versions/timestamps are copied into the round snapshot; the settlement trigger prevents changes to policy snapshot/round identity during RUNNING→SETTLED.
- Outcome is sampled server-side at round creation using secure random integer against effective winrate; the client does not supply outcome.
- Market data is not used by the outcome engine.

## Gate 0 decision

**NO-GO.** Ledger triggers and settlement atomicity are source- and production-schema-verified, but BATCH_QUOTA, payout 0.89–0.95, market feed, Owner readiness, public baseline, and rollback remain incomplete. No code/migration/production change was made for these mismatches during Gate 0.


## Production D1 table-schema confirmation — 2026-12-15T18:47:54+07:00

A second read-only `sqlite_master` SELECT confirmed the actual production table definitions:
- `koin_rounds.symbol` CHECK permits only legacy `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`. The four canonical Koin symbols are not accepted by the production D1 table until migration 0030 is applied.
- `koin_rounds` schema permits a BATCH_QUOTA enum/batch_id/batch_position, but the active `koin_round_probability_only` trigger rejects every non-PROBABILITY round.
- `koin_policy_versions` schema permits GLOBAL BATCH_QUOTA/batch_size, but `koin_policy_config_only_winrate` rejects it.
- `koin_accounts` uses integer cents with available/reserved balances. `koin_ledger` allows only PROVISION, ROUND_RESERVED, ROUND_SETTLED_WIN and ROUND_SETTLED_LOSS and has a unique per-user idempotency key.
- `koin_policy_batches` contains quota/wins/remainder/partial state fields, but no corresponding API/engine behavior was found.
- Actual production D1 query returned 5 table definitions, rowsRead=129, rowsWritten=0; `changed_db=false`.

**Operational implication:** current main's canonical symbol requests cannot be safely deployed against production D1 before migration 0030; the production Worker v89 still presents the legacy symbols. This is a schema/source/deployment drift blocker, not permission to apply migration during Gate 0.
