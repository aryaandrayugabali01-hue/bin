# BINER Winrate and automatic multiplier contract

**Decision date:** 2026-12-15; payout range reaffirmed 2026-12-19  
**Product amendment authority:** BOS retired `BATCH_QUOTA` from BINER v1.1 on 2026-12-15. Durations 15s/30s/45s/60s use PROBABILITY; exactly 5m has the later Revision 6 Hybrid exception. See [BINER v1.1 Product Amendment](BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md) and the Revision 6 audit.  
**Scope:** BINER Member v1.1 Koin game, Admin policy API, round snapshots, settlement, and Member/Admin UI.  
**Current BOS clarification:** profit component is 0.85–0.95 inclusive; total return is 1.85x–1.95x including stake. The ZIP's 0.89–0.95 wording is obsolete. The 85–95% value is not Winrate. See [the 19 December product clarification](BINER_V1_1_PRODUCT_AMENDMENT_2026-12-19.md), which supersedes only the 15 December equal-likelihood and winning-settlement-only payout clauses.

## 1. Admin controls

Admin can configure only these policy values:

1. **Winrate Global** — default percentage used for every Member who has no active Per User override.
2. **Winrate Per User** — percentage override for one active, verified Member.

The value is a percentage from 0.00% through 100.00%, stored internally as integer basis points. A Per User policy takes precedence over Global for that Member. When no active Per User policy applies, the active Global policy is used. If Global is not active, new rounds are blocked.

Every policy version records its actor, reason, version, effective time, optional expiry, and immutable audit entry. Every round records the effective percentage and policy versions in its immutable policy snapshot.

Initial Global Winrate is **50.00%**. The required authority is Admin-only: any runtime seed/actor path must resolve to an authorized Admin and must not rely on Owner permission inheritance. Admin changes Global and Per User percentages using 0.00%–100.00% sliders with 0.01% steps; each slider saves automatically when released. Per User selection is limited to active, verified Members assigned to the acting Admin. Revision 6 requires these scopes at the backend boundary.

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

## 3. Outcome distribution, direction and 5m Hybrid exception

For 15s/30s/45s/60s, BINER v1.1 uses **PROBABILITY only**. The backend determines each round independently using the effective Winrate snapshot and a server-side random value. The exact RNG implementation is a technical implementation fact that must be verified against the deployed Worker; it is not a payout sampling rule.

BATCH_QUOTA is retired for all durations and is not a supported product mode, configuration value, API input, or runtime allocator. The koin_policy_batches table remains solely for historical/migration compatibility.

Exactly 300 seconds uses the Revision 6 **Hybrid 5m** rule. A separate server-side Resolution Feed must capture P0 at round start and P1 no later than 10 seconds after expiry, using the same provider/source and the original quote-currency mid values. P0/P1, source identity, timestamps, feed freshness, pip_size and max_spread_pips must pass the per-symbol immutable gates. If PIP_COUNT >= 2.00, the market direction determines the outcome. If PIP_COUNT < 2.00, Probability applies only when P0/P1 and every source/freshness/spread gate are valid. Any unavailable/stale/invalid data, source change, or missed capture must enter RECONCILIATION_PENDING; no Probability fallback, guessed MENANG/KALAH, auto-refund, or client-side resolution is allowed. Product-level numeric values not pinned by the Market Master remain BELUM DIKETAHUI until approved and validated.

The direction selected by a Member is recorded as NAIK/TURUN (UP/DOWN aliases are accepted), but it does not change Winrate or multiplier rules. For 15s/30s/45s/60s, market references are visual only. For 5m, only the separate gated Resolution Feed described above may resolve direction; chart/widget/TradingView data is not a backend resolution source.

**Implementation status:** current main source accepts a 300-second duration but this audit found no Hybrid resolver, P0/P1 capture or reconciliation state. See docs/REV6_REFERENCE_AUDIT_2026-12-21.md. The contract is not proof of implementation.

## 4. API and database guardrails

- Global policy writes accept a Winrate percentage, reason, effective time, and optional expiry.
- Per User policy writes accept a Member ID, Winrate percentage, reason, effective time, and optional expiry.
- `BATCH_QUOTA` is rejected for all new policy/round records. 15s/30s/45s/60s use PROBABILITY. Exactly 5m uses the separately gated Revision 6 Hybrid resolver and must never silently fall back to Probability when feed gates fail.
- Global policy requests that include `distributionMode`, `mode`, or `batchSize` are rejected.
- Policy API responses expose Winrate policy fields only. They do not expose an Admin-configurable payout or multiplier.
- Database triggers must reject BATCH_QUOTA for all new policy/round records. For 15s/30s/45s/60s, round outcome is Probability-only. A 5m round requires a separately validated Hybrid resolution record; the existing Probability-only trigger/contract must not silently authorize a 5m Probability fallback when Hybrid feed gates fail.
- The `koin_policy_batches` table and old batch-policy schema are retained for migration/history compatibility, but the active engine no longer uses batch/quota distribution.
- Settlement stores both `win_profit_percent` and `total_multiplier_bp`. A database trigger checks the relationship, payout arithmetic, round ownership, due time, and one-way RUNNING → SETTLED transition.
- Concurrent settlement is guarded by the conditional status update. The settlement trigger updates the account and appends the ledger entry in the same database operation.

## 5. Legacy terminology separation

The legacy `tradeMultiplier` and `.nx-trade-multipliers` labels refer to Long/Short position leverage (5X–160X), not the Koin round multiplier. Legacy trading routes are retired; this UI terminology does not configure or influence UP/DOWN Koin rounds.

## 6. Release and test conditions

Required automated and isolated-D1 acceptance evidence covers duplicate order idempotency, concurrent settlement, retry/recovery after a transient failure, cross-member round ownership, provisioning and immutable ledger credit, and account-balance reconciliation against ledger events. CI passing against an isolated D1 proves source and local transactional behavior, not that the same operations have been performed against production data.

Production acceptance may remain read-only until a separately approved controlled test account exists. Under Revision 6, Migration 0031's initial 50.00% Global Winrate seed must be actor-authorized by an active Admin, and only when no Global policy exists. The current main migration still allows Owner fallback; see the Revision 6 source audit. Any additional policy changes, Koin credits, or production rounds require a separately approved controlled test account. Do not create demo Koin or artificial production rounds to make the dashboard look active.

**Revision 6 authority:** 20 December 2026 adds the 12-symbol Market Master and 5m Hybrid exception while preserving Probability-only behavior for 15s/30s/45s/60s. This is a product requirement; the current main implementation does not yet prove it.

**Sampling authority:** BOS's 19 December 2026 clarification locks only the allowed profit-component set (85–95 inclusive, step 0.01). It supersedes the 15 December wording that called the eleven total multipliers equally likely and the statement that the multiplier is generated only on winning settlement. The product does not specify a uniform distribution, entropy/seed, random-generator mechanism or factor-lock timing; these remain BELUM DIKETAHUI at product level. Current main source code uses `secureRandomInt()` with rejection sampling, but this is a source implementation fact only and does not establish deployed Worker v89 parity.
