# Run 299 follow-up — deployed outcome-policy contract drift

- Timestamp: 2026-12-18T17:30:25+07:00 (Asia/Jakarta).
- Main source: `8fe10af01a2cf474e9282e6656b91998ffee7e64`.
- `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`:
  - Lines 136–137 resolve policy with hard-coded `distributionMode: 'PROBABILITY'`.
  - Lines 189–190 define `MIN_TOTAL_MULTIPLIER_BP = 18500` and `MAX_TOTAL_MULTIPLIER_BP = 19500`.
  - Lines 248–253 expose only `PROBABILITY` and a random-per-win total-multiplier range 1.85x–1.95x.
  - Lines 338–340 reject client policy fields `distributionMode`, `mode`, and `batchSize`.
  - Lines 353–357 persist Global policy as `PROBABILITY`.
- Current main migration `0028_winrate_multiplier_contract.sql` blob `424607f5f8ba7c0cb1789a495315a70882dbb9f1`:
  - Lines 6 and 9–10 constrain profit percent to 85–95 and total multiplier to 18500–19500 basis points.
  - Lines 39–47 add `koin_round_probability_only`, rejecting any round whose distribution mode is not PROBABILITY or whose batch fields are present.
  - Lines 58–61 validate policy snapshots with total multiplier bounds 18500–19500.
- Current main migration `0030_koin_canonical_market_reference_symbols.sql` blob `51fbf26192e2f14c321256c55307ba8fad6dff40` rebuilds the round table with a table CHECK that allows PROBABILITY or BATCH_QUOTA (lines 23 and 44–45), but recreates `koin_round_probability_only` at lines 100–107 and keeps the same 18500–19500 multiplier checks at lines 118–122 and 173–178. Applying 0030 alone therefore does not make BATCH_QUOTA operational or satisfy the final payout range.
- Production D1 confirms these are active constraints today: the live `sqlite_master` SELECT returned `koin_policy_config_only_winrate` and `koin_round_probability_only`. The deployed trigger definitions require Global PROBABILITY, reject batch IDs/positions, and require policy snapshot total multipliers 18500–19500. Production D1 query metadata: `rowsWritten=0`; no writes or schema changes.
- Conflict with active ZIP: Admin modes must support PROBABILITY and BATCH_QUOTA with isolated GLOBAL/PER_USER batches; winning profit factor must be 0.89–0.95 in 0.01 increments, with total prize = stake + profit. The active implementation's 85–95% profit and PROBABILITY-only enforcement are not compliant.
- Decision: **NO-GO** for outcome engine, round/ledger changes, or production migrations. This is source/deployed-schema evidence, not a proposed implementation. Do not apply migration 0030 as a conformance fix; it preserves the incompatible trigger/range.
- Production boundary: no public/auth source, Worker deployment, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets changed. All production SQL was SELECT-only.
