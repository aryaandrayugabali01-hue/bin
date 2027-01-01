# BINER Winrate and automatic multiplier contract

> **ARCHIVE ONLY — 1 January 2027:** Historical technical/product notes. This document is not a current product contract. Any Winrate, round, stake, outcome-distribution, payout, multiplier, provisioning, balance, or closed-loop clauses below are not active product requirements. The only active product rules are QRIS Top Up active, exactly 12 symbols, and 1 Koin = Rp100. Preserve this file for audit/history; do not use it to reinstate earlier rules.

**Decision date:** 2026-12-15; payout range reaffirmed 2026-12-19  
**Product amendment authority:** BOS approved retirement of `BATCH_QUOTA` from BINER v1.1 on 2026-12-15. The active outcome mode is PROBABILITY only. See [BINER v1.1 Product Amendment](BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md).  
**Scope:** BINER Member v1.1 Koin game, Admin policy API, round snapshots, settlement, and Member/Admin UI.  
**Current BOS clarification:** profit component is 0.85–0.95 inclusive; total return is 1.85x–1.95x including stake. The ZIP's 0.89–0.95 wording is obsolete. The 85–95% value is not Winrate. See [the 19 December product clarification](BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md), which supersedes only the 15 December equal-likelihood and winning-settlement-only payout clauses.

## 1. Admin controls

Admin can configure only these policy values:

1. **Winrate Global** — default percentage used for every Member who has no active Per User override.
2. **Winrate Per User** — percentage override for one active, verified Member.

The value is a percentage from 0.00% through 100.00%, stored internally as integer basis points. A Per User policy takes precedence over Global for that Member. When no active Per User policy applies, the active Global policy is used. If Global is not active, new rounds are blocked.

Every policy version records its actor, reason, version, effective time, optional expiry, and immutable audit entry. Every round records the effective percentage and policy versions in its immutable policy snapshot.

Initial Global Winrate is **50.00%**. Migration 0031 records it as the first Global policy only when no Global policy version exists and an active Admin/Owner actor is available; it writes a POLICY_ENABLED audit event. Existing Global policies are preserved. Admin changes Global and Per User percentages using 0.00%–100.00% sliders with 0.01% steps; each slider saves automatically when released. Per User selection is limited to active, verified Members.

The maximum round stake is **50,000.00 Koin** (minimum 100.00 Koin), enforced by the Worker validator and migration 0032 at the database boundary. Historical rounds are preserved; the cap applies to new rounds.

## 2. System-generated winning multiplier

The profit component is separate from Admin Winrate. BOS locks the allowed profit-component set and formula; product authority does **not** specify its sampling distribution, RNG/entropy/seed, generator mechanism, or exact factor-lock timing. Those details remain **BELUM DIKETAHUI** at product level and must not be inferred from an implementation note.

- Profit component: **0.85 to 0.95 inclusive**, step **0.01**.
- Profit amount: **N = M × r**.
- Total return on MENANG: **H = M + N**, equal to **1.85x to 1.95x** including the original stake.
- The same allowed set applies to both UP and DOWN.
- KALAH returns 0 Koin from the reserved stake.

Example with 100 Koin stake:
- r = 0.85 → profit 85 Koin; total return 185 Koin (1.85x).
- r = 0.95 → profit 95 Koin; total return 195 Koin (1.95x).

In storage, `win_profit_percent` records the profit component (85–95), while `total_multiplier_bp` records the total multiplier (18500–19500 basis points). The previous `payout_factor_bp` field is legacy-only and is retained to preserve historical rounds; new settlements do not write to it. The public round response exposes `payoutMultiplier` as the total return, including the stake.

## 3. Outcome distribution and direction

BINER v1.1 uses **PROBABILITY only**. The backend determines each round independently using the effective Winrate snapshot and a server-side random value. The exact RNG implementation is a technical implementation fact that must be verified against the deployed Worker; it is not a payout sampling rule.

`BATCH_QUOTA` is officially retired and is not a supported product mode, configuration value, API input, or runtime allocator. The `koin_policy_batches` table remains solely for historical/migration compatibility; new rounds do not reference it and active policy/round rows must use `PROBABILITY`.

The direction selected by a Member is recorded as NAIK/TURUN (UP/DOWN aliases are accepted), but it does not change Winrate or multiplier rules. Market prices are reference visuals and are not the settlement source. Member-facing copy must not imply otherwise.

## 4. API and database guardrails

- Global policy writes accept a Winrate percentage, reason, effective time, and optional expiry.
- Per User policy writes accept a Member ID, Winrate percentage, reason, effective time, and optional expiry.
- Only `PROBABILITY` is supported. Global/Per User policy requests that attempt to enable or select `BATCH_QUOTA` are rejected; no batch allocation is performed.
- Global policy requests that include `distributionMode`, `mode`, or `batchSize` are rejected.
- Policy API responses expose Winrate policy fields only. They do not expose an Admin-configurable payout or multiplier.
- Database triggers restrict Global policies to PROBABILITY, Per User rows to Winrate-only fields, and rounds to per-round PROBABILITY.
- The `koin_policy_batches` table and old batch-policy schema are retained for migration/history compatibility, but the active engine no longer uses batch/quota distribution.
- Settlement stores both `win_profit_percent` and `total_multiplier_bp`. A database trigger checks the relationship, payout arithmetic, round ownership, due time, and one-way RUNNING → SETTLED transition.
- Concurrent settlement is guarded by the conditional status update. The settlement trigger updates the account and appends the ledger entry in the same database operation.

## 5. Legacy terminology separation

The legacy `tradeMultiplier` and `.nx-trade-multipliers` labels refer to Long/Short position leverage (5X–160X), not the Koin round multiplier. Legacy trading routes are retired; this UI terminology does not configure or influence UP/DOWN Koin rounds.

## 6. Release and test conditions

Required automated and isolated-D1 acceptance evidence covers duplicate order idempotency, concurrent settlement, retry/recovery after a transient failure, cross-member round ownership, provisioning and immutable ledger credit, and account-balance reconciliation against ledger events. CI passing against an isolated D1 proves source and local transactional behavior, not that the same operations have been performed against production data.

Production acceptance may remain read-only until a separately approved controlled test account exists. Migration 0031 provides the approved initial 50.00% Global Winrate seed when an active privileged actor exists and no Global policy has previously been created. Any additional policy changes, Koin credits, or production rounds require a separately approved controlled test account. Do not create demo Koin or artificial production rounds to make the dashboard look active.

**Sampling authority:** BOS's 19 December 2026 clarification locks only the allowed profit-component set (85–95 inclusive, step 0.01). It supersedes the 15 December wording that called the eleven total multipliers equally likely and the statement that the multiplier is generated only on winning settlement. The product does not specify a uniform distribution, entropy/seed, random-generator mechanism or factor-lock timing; these remain BELUM DIKETAHUI at product level. Current main source code uses `secureRandomInt()` with rejection sampling, but this is a source implementation fact only and does not establish deployed Worker v89 parity.
