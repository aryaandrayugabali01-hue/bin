# Run 232 — pending migration 0029/0030 conformance review

- Timestamp: `2026-12-16T07:41:41+07:00` (Asia/Jakarta)
- Authoritative ZIP SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64 PASS.
- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Production D1 applied ledger: 0001–0028 only; 0029 and 0030 are not applied.

## Migration 0029 — unconfirmed Global default

File `migrations/0029_seed_global_winrate_50.sql`, blob `824f4ec61874d6f3b60dfa7abe1f58f91b84098d` inserts an immutable GLOBAL policy at **50.00%**, with reason claiming an owner decision dated 2026-12-15. The active 11 Dec ZIP does not specify a 50% initial default in README, product decision, or Admin Winrate specification; no active-package match was found. Therefore the default target is **BELUM DIKETAHUI** and migration 0029 must not be applied as written until it is reconciled to the active authority.

## Migration 0030 — partial canonical symbol migration, incomplete distribution/payout contract

File `migrations/0030_koin_canonical_market_reference_symbols.sql`, blob `51fbf26192e2f14c321256c55307ba8fad6dff40`:
- Rebuilds `koin_rounds` and adds canonical symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD while retaining historical .vxc symbols.
- Its table CHECK allows `PROBABILITY` and `BATCH_QUOTA`, but trigger `koin_round_probability_only` still rejects every non-PROBABILITY round and any batch_id/batch_position.
- It still requires 18,500–19,500 bp total multiplier and 85–95% win-profit, conflicting with active ZIP 18,900–19,500 bp / 89–95%.
- It does not implement randomized per-scope batch allocation, partial/remainder accounting, or batch audit semantics.

Current main `validateRoundInput()` accepts only the four canonical symbols. Production D1 remains at migration 0028 and its existing round-symbol CHECK accepts only legacy .vxc symbols. Thus source/API and production D1 symbol contracts are inconsistent until a validated migration path exists.

## Decision

No production migration was run. 0029 and 0030 remain unapplied. Applying 0030 alone would not deliver active BATCH_QUOTA or payout semantics; applying 0029 would seed an initial 50% policy not established by the active package. Gate 0 remains NO-GO.
