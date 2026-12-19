# Run 241 — BATCH_QUOTA and payout contract source/production trace

- Timestamp: 2026-12-16T16:22:51+07:00 (Asia/Jakarta).
- Active authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original package filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- Package SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Integrity: ZIP CRC PASS; MANIFEST declares 64 files excluding itself; 64/64 paths, byte lengths and SHA-256 values verified.
- Repository: main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch `audit/gate0-v11` head `33e1b28329b2c1140bcaf497d3dc7a03787347e9` (111 ahead / 0 behind main after the correction commits). PR #60 is confirmed as the audit branch PR: OPEN/DRAFT, base `main`, head `audit/gate0-v11` at the exact same SHA, 399 changed files.
- Worker: `biner`; latest deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, created `2026-12-15T04:30:16.168586Z`. Deployed Worker-to-source commit mapping remains BELUM DIKETAHUI.
- Domain: `https://biner.my.id`.
- Production D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version `production`, reported size 438,272 bytes.

## Active ZIP requirements (authority)

1. README.md: outcome must use server-side Admin Winrate and support both PROBABILITY and BATCH_QUOTA; Global and each Per User batch are isolated; batch order is server-randomized; remainder/partial/rounding must be recorded (README lines 117–120, 151, 172–176).
2. `00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`: BATCH_QUOTA plans MENANG/KALAH within a batch; Global and each Per User scope are isolated; server randomizes order; partial batches, remainder and rounding are recorded; Per User inherits Global mode, batch size and schedule (sections 2.2, 3, 5).
3. Active ZIP requires payout profit factor `0.89–0.95` in `0.01` steps. Winrate is independent from payout factor. README lines 129–153.
4. Active ZIP explicitly leaves batch-size numeric bounds, integer remainder/carry algorithm, hard stake min/max, initial numeric GLOBAL rate, and payout RNG distribution/seed as BELUM DIKETAHUI where no value is specified. README lines 151, 522; 04 Admin Winrate sections 3–5; 02 product decisions lines 68–69 and 101.
5. The 125,000 Koin sample is a fixture, not a production allocation rule (README lines 77–80).

## Current main source evidence

- `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`.
- `resolvePolicy()` hardcodes `distributionMode: 'PROBABILITY'` and `batchSize: null` (lines 114–145; specifically 136–139).
- `insertPolicy()` rejects request fields `distributionMode`, `mode`, and `batchSize` with `UNSUPPORTED_POLICY_FIELD`; it sets Global mode to PROBABILITY and batch size to null (lines 334–354).
- `startRound()` snapshots `distribution_mode: 'PROBABILITY'`, chooses each planned outcome using `secureRandomInt(10000) < effectiveWinrateBp`, and inserts `PROBABILITY` (lines 241–271). No batch allocator, shuffled batch order, batch position assignment, remainder/carry accounting or partial-batch close path exists in this engine.
- `settleDueRounds()` currently uses profit 85–95% and total multiplier 1.85x–1.95x (lines 163–194). `randomWinProfitPercent()` selects an integer from 85 through 95 via the existing secure rejection-sampling helper (lines 54–68, 187–194); this is not the active ZIP's allowed 89–95 range.
- Current source enforces per-round stake 100.00–100,000.00 Koin (lines 196–215). This is a code fact only; the active ZIP does not establish those hard bounds.

## Current migrations and test evidence

- `migrations/0023_koin_engine.sql` defines a batch-capable schema: policy constraint allows PROBABILITY/BATCH_QUOTA and batch_size 2–10,000; `koin_policy_batches` stores quota wins, remainder numerator, rounding adjustment and allocation counters (lines 67–70, 111–134). This schema does not prove the runtime implements batch allocation.
- `migrations/0026_koin_round_stake_limits.sql` enforces 100.00–100,000.00 Koin (lines 1–10); not an active-ZIP product limit.
- `migrations/0027_koin_payout_factor_range.sql` stores/enforces 85–95% profit and a 1.85x–1.95x total return (lines 1–2, 26, 107–120 and subsequent validation clauses).
- `migrations/0028_winrate_multiplier_contract.sql` creates `koin_policy_config_only_winrate`, rejecting non-PROBABILITY Global policy and any batch size; it creates `koin_round_probability_only`, rejecting non-PROBABILITY rounds, batch_id and batch_position, and requiring 1.85x–1.95x payout snapshot (lines 23–64). Its settlement trigger enforces 85–95% (remaining validation clauses).
- `migrations/0029_seed_global_winrate_50.sql` creates a 50.00% Global default (lines 1–21), but this value is not specified by the active ZIP and the migration is not applied in production.
- `tests/koin-engine.test.mjs` explicitly asserts there is no BATCH_QUOTA allocator and that policy fields are unsupported (lines 225–234).
- `tests/koin-engine-d1.integration.test.mjs` expects a BATCH_QUOTA policy request to return HTTP 400 `UNSUPPORTED_POLICY_FIELD` (lines 137–141) and expects 85–95% settlement (lines 207–213). These tests currently verify the later conflicting contract, not the active ZIP.

## Fresh production D1 SELECT-only evidence

Database UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

Queries executed:
- `SELECT id,name,applied_at FROM d1_migrations ORDER BY id`
- `SELECT COUNT(*) FROM koin_accounts`
- `SELECT COUNT(*) FROM koin_ledger`
- `SELECT COUNT(*) FROM koin_policy_versions`
- `SELECT COUNT(*) FROM koin_policy_batches`
- `SELECT COUNT(*) FROM koin_rounds`
- `SELECT COUNT(*) FROM koin_policy_audit`
- `SELECT singleton_id,is_paused,reason,updated_at FROM koin_policy_control WHERE singleton_id=1`
- `SELECT name,sql FROM sqlite_master WHERE type='trigger' AND name LIKE 'koin_%' ORDER BY name`

Results:
- Applied migrations: 1–28; latest is `0028_winrate_multiplier_contract.sql` applied `2026-12-15 04:30:11`. Migrations 0029 and 0030 are not applied.
- Koin accounts 0; ledger 0; policy versions 0; batches 0; rounds 0; policy audit 0.
- Global pause singleton exists and is unpaused (`is_paused=0`); no active Global policy row exists.
- Production triggers independently confirm the conflict: `koin_policy_config_only_winrate` rejects BATCH_QUOTA; `koin_round_probability_only` rejects batch round records; `koin_round_validate_settlement` enforces 85–95% profit and 1.85x–1.95x total return; `koin_round_validate_stake_bounds` enforces 100.00–100,000.00 Koin.
- Every successful query is SELECT-only: `rows_written=0`, `changes=0`, `changed_db=false`.

## QA / decision

- GitHub Biner CI run #1293 for exact main commit `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`: SUCCESS. The test suite's explicit BATCH_QUOTA retirement assertions mean green CI is not active-ZIP acceptance.
- No local `npm run check` or `npm test` was executed in this documentation/source-inspection run.
- Critical blockers: runtime has no BATCH_QUOTA; production triggers reject it; payout range conflicts; numeric batch-size/remainder contract, initial GLOBAL rate, hard stake bounds and RNG distribution/seed remain undefined by the active ZIP.
- Decision: **GATE 0 NO-GO**. This evidence does not authorize functional round/outcome changes, policy writes, provisioning, migration, ledger mutation or deployment.

## Change boundary

Only audit documentation on `audit/gate0-v11` is updated. Public/auth pages: unchanged. Production Worker: unchanged. Production D1 schema/data: unchanged. Balances, ledger, rounds, settlements, users and sessions: unchanged. Deployment and traffic: unchanged.
