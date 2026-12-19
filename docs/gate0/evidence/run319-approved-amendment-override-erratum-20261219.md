# Run 319 — superseding approved product amendment correction

- Recorded: 2026-12-19T08:46:01.081+07:00 (Asia/Jakarta).
- Product amendment: `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md`.
- Main-branch file SHA: `99b021f169ea5daaa26a056fafb8cb9b8ddc3f6e`.
- Amendment header: **Authority: BOS product decision recorded in the active project conversation on 15 December 2026; Status: APPROVED.**
- The amendment is later than and expressly supersedes specified portions of the immutable 11 December reference ZIP for current BINER v1.1 execution. The ZIP remains the historical baseline; the approved dated amendment governs the changed decisions below.
- Repository: `aryaandrayugabali01-hue/bin`; main HEAD at audit: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- No production resource/data changed. This is a documentation-only correction on `audit/gate0-v11`.

## Active product contract after the 15 December amendment

1. **BATCH_QUOTA is removed.** Only `PROBABILITY` is supported. Every round outcome uses a server-side probability based on the effective Global/Per User Winrate snapshot. No Admin control, API field, policy row, or round row may activate `BATCH_QUOTA`. The legacy `koin_policy_batches` table may remain for history/schema compatibility only.
2. **Payout is not Winrate.** The 11 equally likely winning total multipliers are `1.85x, 1.86x, …, 1.95x`, including the original stake. The associated profit component is `85%–95%` of stake. It is selected only after `MENANG`, is not dependent on UP/DOWN direction, and is not an outcome Winrate.
3. **Global initial Winrate is 50.00%.** Global and Per User Winrate sliders run 0.00%–100.00% with 0.01% steps. Per User applies only to the selected active Member; Global remains the default.
4. **Stake per round is 100.00–50,000.00 Koin inclusive.** Historical rounds above the cap are preserved; the cap applies to new rounds.
5. Koin is non-cash, closed-loop and non-transferable. Top Up stays disabled. Admin has no payout/multiplier setting.

## Run 319 statements withdrawn

The following statements in `run319-payout-batch-trigger-contract-20261219.md` and the first erratum `run319-contract-audit-erratum-20261219.md` are superseded and must not be used as current acceptance criteria:

- That current BINER v1.1 requires `BATCH_QUOTA`.
- That retiring `BATCH_QUOTA` via migration 0033 conflicts with current product policy.
- That profit range 0.89–0.95 and total payout 1.89x–1.95x remain current.
- That migration 0028's 85–95% profit / 1.85x–1.95x total multiplier range is a payout mismatch.
- That migration 0031's initial 50% Global seed is unsupported by current product decisions.
- That migration 0032's 100–50,000 Koin stake bounds are unsupported by current product decisions.

The first erratum's correction about Per User inheritance remains valid: a Per User policy row stores only its Winrate override; mode/batch fields remain NULL and inherit the Global configuration. However, with `BATCH_QUOTA` removed, no active batch mode or allocation is part of v1.1.

## Migration and code reconciliation

| Item | Approved 15 Dec amendment | Current main / migration evidence | Result |
|---|---|---|---|
| Migration 0031 | Initial Global Winrate 50.00%; don't overwrite existing policy | Inserts one audited 5000 bp Global PROBABILITY row only if none exists; preserves an existing Global row; idempotent | ALIGNED |
| Migration 0032 | New stake 100.00–50,000.00 Koin | Replaces new-round stake trigger, preserves historical rounds, caps at 5,000,000 cents | ALIGNED |
| Migration 0033 | No active batch mode or writes | Blocks non-PROBABILITY policy inserts and new/update batch records; existing history remains readable | ALIGNED |
| Migration 0028 payout | 85–95% profit component; total 1.85x–1.95x incl. stake | Live settlement trigger accepts profit 85–95 and total multiplier 18500–19500 bp | ALIGNED |
| Main payout engine | 11 equally likely outcomes 1.85x–1.95x, applied only after MENANG | `secureRandomInt(11)` rejection-sampling, `85 + result`, `BigInt` ROUND_UP cents, total=stake+profit; settlement only processes due RUNNING rounds | ALIGNED |
| Outcome Winrate | Separate 0–100% Winrate | `secureRandomInt(10000) < effectiveWinrateBp` | Separate parameters |

### Production state differs from main readiness

Production D1 remains at migration `0028`; migrations `0029–0033` are not applied. The production D1 schema at 0028 already blocks Global BATCH_QUOTA policy insert and BATCH_QUOTA round insert, but its retained `koin_policy_batches` table still structurally accepts separate Per User batch records. Migration 0033 is required to close that remaining write path. The fact that 0033 is not yet applied is a pending production migration, not a product/ZIP mismatch.

Production D1 read-only inventory at Run 322:
- 1 active Admin, 4 active Members, 0 active Owners, 0 `owner_guard`, 4 sessions.
- Koin accounts, ledger, rounds, policy versions, batches and policy audit: all 0.
- Queries reported `rows_written=0` and `changed_db=false`.

The deployed Worker is v89 at 100% traffic, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Run 317 proves its deployed `src/koin-engine.js` matches the old source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. That source already uses Probability-only and the same 85–95% profit/1.85x–1.95x payout formula, but it lacks current-main Owner guard/session controls. The remaining deployment blocker is Owner/source parity and full Gate 0 acceptance, not payout range.

## Decision

Migration 0031, 0032 and 0033 align with the approved 15 December product amendment. Main's payout implementation and production migration-0028 payout validator align with that amendment. No payout-range code correction or BATCH_QUOTA reintroduction is authorized by the active product contract.

**Gate 0 remains NO-GO** because Owner identity/custody/bootstrap and current-main Worker source parity, D1 restore/rollback rehearsal, public baseline acceptance, live A/B ownership evidence, and other checklist items remain open. No production migration, provisioning, secret change, Worker deployment or traffic update occurred.
