# Run 323 — A/B ownership and technical recovery acceptance

**Timestamp:** 2026-12-19T08:58:26+07:00 (Asia/Jakarta)

## Authority and identity
- Package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Manifest: 64/64 file hashes and byte lengths verified; 0 mismatches; ZIP integrity PASS.
- Repository main `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; audit branch parent `d44e56852dd489326e304ad8a7de2c55882a51b5`.
- Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; traffic 100%.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest migration 0028.

## Deployed source provenance
- Worker source-map SHA-256 `148e7bd4b18a18c8d1ec089705861855f78f77b9c4a24b68bef3520c641d2742`.
- v89 `src/index.js` Git blob `10ba2752bc426e1678fba64361c849df13e9471e`; `src/koin-engine.js` Git blob `4affc928b4700af7db2c58a5f0486c3e5c7fb45f`; both match commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- Current main blobs are `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` and `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`, so deployed v89 is not current main.
- v89 `currentUser` resolves session token but has no `owner_guard` predicate; `biner_owner_session` cookie exists, but dedicated `requireKoinAdminUser` is absent.

## Production D1 read-only evidence
- Counts: users 5; sessions 4; Koin accounts/ledger/rounds/policy versions/batches/policy audit 0; latest migration ID 28 / `0028_winrate_multiplier_contract.sql`.
- Query metadata: 11 rows read, 0 rows written. No DDL/DML/migration sent.
- `koin_accounts` stores materialized available/reserved cents; `koin_ledger` is append-only with unique `(user_id,idempotency_key)`. Round insert reserves stake; RUNNING→SETTLED trigger consumes reservation and credits payout only for MENANG.
- `koin_rounds.status` only allows RUNNING/SETTLED. Technical recovery states are not represented.
- Live triggers block Global BATCH_QUOTA policy insert and BATCH_QUOTA round insert. Payout constraints are 85–95% / 1.85x–1.95x. Symbol CHECK remains legacy `.vxc`.

## A/B and recovery test
- Temporary SQLite harness derived from inspected D1 DDL/triggers: **14/14 PASS**.
- A/B account, round list, detail and ledger queries isolate by user ID; cross-owner resource ID returns no row.
- Reserving/settling A does not change B; settling B does not change A. Second settlement changes zero rows; settlement ledger event remains one per round; reconnect preserves state.
- Global BATCH_QUOTA policy and BATCH_QUOTA round rejected; Per User target-only policy and separate Per User batch row accepted under migration 0028.
- Legacy 88% profit accepted outside the ZIP's 89% minimum; canonical `BTC/USDT` rejected by legacy symbol CHECK.
- Harness SHA `4e006cc3a2899ced43249cf3daef381d21596de0edd7b98287ad9245d9818eda`; output SHA `6a5012e641d1d408efd43ba4273ca0b12d414e76e4fa32c221050b844d58e5df`.

## Recovery/API findings
- `settleDueRounds` uses server `planned_outcome` and conditional RUNNING→SETTLED update, preventing duplicate settlement on retry.
- Member GET account/rounds/detail/ledger and Admin overview GET call `settleDueRounds`; GET can mutate round/account/ledger when a round is due.
- No separate technical status for timeout/disconnect/pending/processing/reconciliation is persisted.

## Limits and decision
- Production Koin tables are empty; live A/B HTTP acceptance is **BELUM DIKETAHUI**. This is a temporary SQLite subset, not Wrangler D1 or deployed Worker HTTP integration.
- Container clone failed DNS to `github.com`; no fresh npm check/test in this run.
- Owner custody, deployed session parity, restore/rollback, public pixel comparison and technical recovery remain open.
- No production Worker, D1, traffic, balance, ledger, round, settlement, user, session, secret, public page or auth page changed.

**GATE 0: NO-GO.**
