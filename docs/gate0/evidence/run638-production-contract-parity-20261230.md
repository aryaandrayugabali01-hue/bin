# Run 638E — deployed Worker/D1 product-contract parity

Timestamp: 2026-12-30T21:43:57+07:00 Asia/Jakarta

## Production Worker v89

- Active version: v89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Read-only source scan: `MIN_WIN_PROFIT_PERCENT=85`, `MAX_WIN_PROFIT_PERCENT=95`, `MIN_TOTAL_MULTIPLIER_BP=18500`, `MAX_TOTAL_MULTIPLIER_BP=19500`; `secureRandomInt(10000) < effectiveWinrateBp`; GLOBAL/PER_USER, policy snapshot, GLOBAL_PAUSED, idempotency and PROBABILITY present; BATCH_QUOTA absent.
- No round-price identifiers `priceAtStart`, `referencePrice`, `marketPrice`, `price_delta` or `close_price` found in the active source scan. Separate legacy `getLiveMarketSnapshot` exists; this is not evidence that market price determines outcome.
- Active v89 uses `BTCUSD.vxc`, `ETHUSD.vxc`, `XAUUSD.vxc`, `EURUSD.vxc`; canonical symbols are absent. Its max stake is `100000 * 100` cents (100,000.00 Koin).

## Production D1 0028

- `koin_rounds.symbol` CHECK allows historical `.vxc` symbols, not canonical `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`.
- `koin_round_validate_stake_bounds` permits up to 10,000,000 cents (100,000.00 Koin).
- D1 0028 triggers already enforce PROBABILITY-only for new rounds, payout fields NULL at insert, immutable policy snapshot, terminal MENANG/KALAH and profit 85–95 / total multiplier 18500–19500. Batch table/columns remain for compatibility; new-round trigger rejects batch mode.
- Migration 0030 expands canonical symbols while preserving historical .vxc values. Migration 0032 changes max stake to 5,000,000 cents (50,000.00 Koin). Neither is applied in production.
- Migration 0031 seeds Global 50.00% only if an active Admin/Owner actor exists. Production role counts show one CLOSED Admin and no active Admin/Owner; policy tables are empty. Running this seed before custody would insert no row.

## Current main source and CI

- `src/koin-engine.js:197-205` accepts canonical symbols and max stake 50,000.00 Koin.
- `migrations/0030_koin_canonical_market_reference_symbols.sql`, `0031_seed_global_winrate_50.sql`, `0032_koin_max_stake_50000.sql` are current main migrations.
- Current main CI run `52756784966` on `ebcc6e2c430c268e30fb44556391907f58cd8e6b` succeeded: `npm run check` and `npm test` passed 419/419; full migration history applied to isolated local D1; production deployment skipped.

## Decision

Production Worker and D1 are internally aligned to the legacy symbol/100,000 cap contract but are not aligned to current main/product contract. Gate 0 remains NO-GO. No production migration or deployment was executed.
