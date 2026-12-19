# Run 287 — Worker v88 rollback compatibility reproduction

Timestamp: 2026-12-18T06:36:41+07:00 (Asia/Jakarta)

## Source and deployment timeline

- Cloudflare Worker v88: `e24e7101-f494-4947-844a-e8c5a5b2721d`, created 2026-12-15T03:48:03Z.
- D1 migration 0028: applied 2026-12-15T04:30:11Z.
- Cloudflare Worker v89: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, created 2026-12-15T04:30:15Z and currently active at 100% traffic.
- Both versions share the same D1 UUID, binding names/types and runtime compatibility settings. Cloudflare version metadata does not expose a Git commit SHA or the source module text, so the exact v88 source commit remains **BELUM DIKETAHUI**.

## Candidate source comparison

The latest current-main source candidate before v88 creation in the GitHub commit history is `ab8c9fb04bb72b0e9b34ad52682f1f2f52b4e0ec` (2026-12-15T02:42:47Z). Its `settleDueRounds` updates `payout_factor_bp`, `win_amount_cents`, and `total_payout_cents`, without setting the new `win_profit_percent` and `total_multiplier_bp` columns.

The v89-era candidate `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` (2026-12-15T04:28:49Z) updates `win_profit_percent` and `total_multiplier_bp` instead.

These commit timestamps are candidate source evidence only; they do not prove which commit produced v88.

## Local synthetic SQLite reproduction

A local in-memory SQLite fixture used the settlement immutability/payout trigger from migration 0028 and a synthetic RUNNING round with a reserved 100.00 Koin stake. No production data was used.

| Settlement update shape | Result |
|---|---|
| v88-style: set `payout_factor_bp=90`, leave `win_profit_percent` and `total_multiplier_bp` unset | **BLOCKED** — `KOIN_ROUND_SNAPSHOT_IMMUTABLE` |
| v89-style: leave `payout_factor_bp` unchanged; set `win_profit_percent=90`, `total_multiplier_bp=19000` and matching amounts | **PASS** |

The failure is caused by migration 0028's immutable snapshot guard on `payout_factor_bp`. This demonstrates that the pre-v89 settlement shape is incompatible with the post-0028 trigger contract. It is a synthetic SQLite reproduction of the trigger semantics, not proof that v88 is exactly the `ab8c9fb` candidate.

## Decision

Worker rollback to v88 after migration 0028 is **NOT CERTIFIED**. Keep rollback compatibility **BELUM DIKETAHUI** until the exact deployed v88 source is mapped and tested against the current D1 schema. No deployment, migration or production data change occurred.
