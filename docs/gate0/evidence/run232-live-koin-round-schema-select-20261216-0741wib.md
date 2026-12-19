# Run 232 — live production koin_rounds schema SELECT

- Timestamp: `2026-12-16T07:41:41+07:00` (Asia/Jakarta)
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Query source: `sqlite_master` and `d1_migrations`; SELECT-only.
- Results: 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- `koin_rounds.symbol` table CHECK accepts only `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`. It does not yet accept BTC/USDT, ETH/USDT, XAU/USD or EUR/USD.
- The table CHECK allows distribution_mode PROBABILITY/BATCH_QUOTA and batch fields, but live trigger `koin_round_probability_only` rejects any non-PROBABILITY mode and any batch_id/batch_position.
- The same trigger requires payout snapshot 18,500–19,500 bp. Live settlement trigger accepts win-profit 85–95% and total multiplier 18,500–19,500 bp.
- D1 metadata for each statement: `rows_written=0`, `changed_db=false`. No DDL/DML, migration or data mutation occurred.
