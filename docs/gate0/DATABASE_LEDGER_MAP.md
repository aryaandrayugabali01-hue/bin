
### Run 664 — production D1 parity and trigger recheck (2026-12-31T16:27:24.705+07:00)

- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration history count 28, latest `0028_winrate_multiplier_contract.sql`.
- Read-only aggregates: Owner 0, active Admin 0, non-active Admin 1, active Member 5, non-active Member 11; `owner_guard` 0; `koin_accounts` 0; `koin_ledger` 0; `koin_rounds` 0; enabled Global policies 0; enabled BATCH_QUOTA policies 0; global pause 0. D1 SELECT meta: `rows_written=0`, `changed_db=false`.
- Production schema lacks `admin_user_assignments`, `users.auth_epoch`, and `sessions.auth_epoch`. Candidate migrations 0035 and 0039 are not applied.
- Production Koin trigger inventory: 19 triggers. Existing `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policy inserts; `koin_round_probability_only` rejects non-PROBABILITY/batch-linked new rounds. The legacy `koin_policy_batches` table remains, with a no-delete trigger; the Run 664 inventory did not find the candidate migration 0040 insert/update retirement guards. Candidate `0040_retire_batch_quota_write_paths.sql` is not live. Current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` contains PROBABILITY-only writes.
- Production stake trigger still enforces 10,000,000 cents = 100,000.00 Koin, not the approved 50,000.00 cap. Migration 0032 cap is not live.
- Production settlement triggers enforce winning profit 85–95 and total multiplier 18,500–19,500 basis points, matching the 19 December correction. Admin Winrate remains separate from payout.
- Candidate migration 0031 seeds Global 50.00% only when an ACTIVE Admin actor exists. Production ACTIVE Admin count is 0, so that migration would not seed Global until the authorized Owner/Admin path is established.
