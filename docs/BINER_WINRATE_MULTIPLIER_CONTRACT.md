# BINER Winrate and Total Payout Multiplier Contract

**Decision date:** 2026-12-15  
**Scope:** BINER Member v1.1, Koin round outcome, settlement, Admin policy API, Admin UI, D1 schema, and public config.

This dated decision resolves ambiguity in earlier references to "payout factor", "pengali", and "Payout Global". It supersedes conflicting older wording for the exact settings and calculation defined below. Historical migrations remain immutable history; migration 0028 supersedes their runtime schema meaning.

## 1. Admin-controlled settings

Admin has exactly two Winrate settings:

1. **Winrate Global:** the default percentage used for all Members without an active Per User override.
2. **Winrate Per User:** an optional percentage override for one eligible Member. When active, it takes precedence over Global for that Member only.

Both values are percentages from 0% through 100%, persisted as versioned policies with effective time, optional expiry, reason, actor, audit event, and immutable round snapshot. A Member must be active and verified before a Per User policy can be created.

The first Global value is an Admin decision. Do not copy a percentage from a mockup, demo, sample, or fixture. Until Admin saves the actual percentage, no new round may start.

Admin does **not** configure payout, multiplier, distribution mode, probability method, batch size, or any payout range.

## 2. Outcome selection

At round creation, the backend uses a cryptographically secure random value against the effective Winrate:

- Winrate 0% always produces KALAH.
- Winrate 100% always produces MENANG.
- For intermediate values, the system selects MENANG according to the configured percentage and otherwise selects KALAH.

The selection uses the same rule for UP and DOWN. Direction is retained as the Member's selected side; it does not change the configured probability or payout multiplier. Round outcome is server-side and is not derived from market movement.

## 3. Automatic total-return multiplier

For each round that settles as **MENANG**, the system independently chooses one of eleven integer percentages, uniformly using a cryptographically secure random source:

**185%, 186%, 187%, 188%, 189%, 190%, 191%, 192%, 193%, 194%, or 195%.**

This is the **total return multiplier including the original stake**:

- 185% = 1.85x total return; net profit = 85% of stake.
- 195% = 1.95x total return; net profit = 95% of stake.
- Every intermediate 1% step is allowed.
- The same range and selection rule apply to UP and DOWN.
- KALAH returns zero from the reserved stake.

Calculation for a winning round, using integer hundredths of Koin:

`profit = ceil(stake × (multiplier_percent − 100) / 100)`

`total_return = stake + profit`

Example with a stake of 100.00 Koin:
- At 1.85x: profit 85.00 Koin; total return 185.00 Koin.
- At 1.95x: profit 95.00 Koin; total return 195.00 Koin.

Multiplier selection is performed by the settlement engine, not entered by Admin, not chosen by the Member, and not derived from the Winrate. Winrate and multiplier are separate mechanisms.

## 4. Schema and compatibility contract

Older migrations stored the net-profit percentage 85–95 in `payout_factor_bp`. That name is ambiguous and is not the active runtime contract. Migration 0028:

- renames the active round field to `payout_multiplier_pct`;
- converts each historical non-null value by adding 100, preserving the equivalent money amount;
- constrains new values to 185–195;
- preserves round rows, indexes, reservation/settlement triggers, and stake-bound trigger;
- prevents Global policy writes from selecting a non-probability distribution mode;
- prevents new rounds from using batch-allocated outcomes.

Policy versions still carry the historical database field `distribution_mode` for schema compatibility. Global policy writes are fixed to `PROBABILITY`, Per User policy rows use null, and this internal field is not an Admin option. Batch tables remain historical/internal compatibility structures; the Admin API does not expose batch controls.

Do not edit migrations 0023 or 0027 to rewrite history. Runtime source and later migrations must use the new names and meanings.

## 5. Acceptance boundaries

Acceptance must independently verify:
- policy resolution: Global fallback and Per User override;
- no policy value is sourced from dummy UI data;
- duplicate order request is idempotent per Member;
- concurrent settlement commits at most once;
- account ownership is always scoped to the authenticated Member;
- scheduled recovery settles due rounds without duplicate ledger entries;
- reservation, settlement, and immutable ledger changes remain atomic;
- account balances reconcile against ledger snapshots and current outstanding reservations;
- multiplier values stay within the inclusive 1.85x–1.95x range for MENANG and are null for KALAH.

Production must not receive test Koin or fabricated Member transactions. Where production has no eligible verified Member, no Per User override is created. Production activation waits for Admin's real Global Winrate decision and verified acceptance evidence.
