# Run 292 — local D1 migration contract and rollback/restore refresh

**Timestamp:** 2026-12-18T11:31:24+07:00 (Asia/Jakarta)  
**Active authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Verified SHA-256:** MATCH. ZIP CRC: PASS. Manifest: 64/64 payload files SHA-256 and byte-length checks PASS. Revision 7, 2026-12-11.

## Repository and validation

- Current `main`: `5702e7ca2e8552db7540ec57668956df495e8967`.
- Test branch `test/gate0-d1-0028-0030-compat-20261217` was rebased onto that exact main SHA. New head: `9e45984b69948d2a1c1b106889eaf607f80bdd1d`.
- Draft PR #104 remains OPEN / DRAFT / UNMERGED: https://github.com/aryaandrayugabali01-hue/bin/pull/104.
- Exact-head Actions run #1733 (`50224824863`) completed SUCCESS: source pack PASS; dependency install PASS; `npm run db:local` applied the complete migration history to isolated local D1 PASS; `npm run check && npm test` PASS, 375/375 tests, 0 failed, 0 skipped. The production Worker deploy job was SKIPPED because this was a pull_request validation.
- Test file: `tests/gate0-migration-0028-0030-audit.test.mjs`. It uses in-memory SQLite plus synthetic QA identities/round records. The workflow separately exercises the complete local D1 migration history. No production data is used.

## Active ZIP contract versus current migrations

Authoritative ZIP references:
- Root README lines 117–125: Global default/Per User override, server-side outcome, one preview/confirm sheet, and no preview reservation.
- Root README lines 133–153: payout factor `0.89–0.95`, steps of 0.01, server-selected per winning round.
- Root README lines 168–181 and `00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` lines 46–53: GLOBAL/PER_USER precedence and both PROBABILITY and BATCH_QUOTA, with isolated batches.

Current main migration evidence:
- `migrations/0028_winrate_multiplier_contract.sql` line 29 rejects a GLOBAL policy whose mode is not PROBABILITY; line 44 rejects a round whose mode is not PROBABILITY or that has batch identifiers; lines 102 and 105 enforce 85–95% profit and 18500–19500 total multiplier.
- `migrations/0029_seed_global_winrate_50.sql` lines 1, 4 and 6 seed a 50.00% GLOBAL policy and cite a 2026-12-15 decision. The active package is dated 2026-12-11 and does not define an initial numeric GLOBAL value. This migration is not applied in production and is not accepted as authority for a 50% initial value.
- `migrations/0030_koin_canonical_market_reference_symbols.sql` lines 9–10 add canonical symbols but retain legacy `.vxc` values for existing records; line 104 reinstalls the PROBABILITY-only round trigger; line 171 retains the 85–95% payout constraint. Migration 0030 therefore does not close the BATCH_QUOTA or 89–95% mismatch.
- `migrations/0026_koin_round_stake_limits.sql` lines 1–7 enforce 100.00–100,000.00 Koin per round. The active ZIP does not establish those numeric minimum/maximum bounds; keep them marked BELUM DIKETAHUI pending a product-contract decision, not as a proven ZIP requirement.
- The in-memory regression test demonstrates that the current schema rejects a BATCH_QUOTA policy and BATCH_QUOTA round, while accepting a 0.88 winning factor. It also verifies preservation of a pre-existing `.vxc` round/reservation/ledger record across the 0030 table rebuild.

## Fresh production D1 read-only snapshot

D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`:
- Storage version: `production`; 24 tables; file size 438272 bytes; latest applied migration is id 28, `0028_winrate_multiplier_contract.sql`.
- `wallets`: 18 legacy rows, grouped as 3 each for BTC, ETH, HT, IDR, TEST and USDT. `wallets.asset='KOIN'`: 0. Legacy `ledger`: 0.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_batches`, `koin_policy_audit`, `koin_admin_operations`: all 0 rows.
- Owner users: 0. `owner_guard`: 0.
- Fresh `sqlite_master` trigger SQL confirms `koin_policy_config_only_winrate` and `koin_round_probability_only` reject BATCH_QUOTA; settlement accepts only the 85–95% profit interval.
- All production database requests in this run were SELECT-only. D1 metadata: `rows_written=0`, `changed_db=false`. No DDL/DML or migration ran.

## Worker v88 rollback and Owner binding refresh

- Active Worker `biner`: version 89, 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Version 88 still exists in the version list: `e24e7101-f494-4947-844a-e8c5a5b2721d`; created 2026-12-15T03:48:03Z. It is within the currently retained 89-version history.
- v88 and v89 have the same D1 binding UUID, compatibility date, and Admin/Google secret binding names. Their script ETags differ. Neither version metadata identifies the exact source Git commit; v88 source commit remains BELUM DIKETAHUI.
- Current Worker secret-name lookup returns only `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. No Owner secret names are present; no secret values were read. v88 and v89 metadata also contain no Owner-specific secret bindings.
- No rollback was attempted. Prior local compatibility evidence in Run 287 showed the v88-style `payout_factor_bp` settlement update is rejected by the current 0028 snapshot-immutability trigger. Therefore v88 is present, but rollback compatibility with the live D1 schema is NOT CERTIFIED.

## D1 Time Travel refresh

- Current bookmark lookup: PASS.
- Nearest bookmark at 2026-12-11T04:28Z (~7 days): PASS.
- Bookmark lookup at 2026-11-18T04:28Z (~30 days): HTTP 500, Cloudflare error 7500. Account plan/effective retention remains BELUM DIKETAHUI; the 500 response does not prove Free or Paid.
- No restore, export, or production snapshot rehearsal was run. Cloudflare's official docs state 7-day retention on Workers Free / 30-day on Workers Paid and that D1 restore overwrites the database in place: https://developers.cloudflare.com/d1/reference/time-travel/ (updated 2026-12-08).
- Cloudflare's Worker rollback documentation states rollback creates a new deployment and leaves connected D1 resources unchanged; older code can fail against a changed schema: https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/ (updated 2026-11-19).

## Safety and decision

No public/auth pages, production Worker, production D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets were changed. No deployment, migration, provisioning, export, restore, or rollback occurred.

**GATE0_DECISION: NO-GO.** Critical blockers remain: Owner issuance/secret custody; BATCH_QUOTA and payout contract mismatch; production restore/retention evidence; v88 source lineage and D1 compatibility; public visual baseline/SSIM; complete Gate 0 route/API/auth/market/QA evidence.

**Next task:** `G0-RUN293-VERIFY-OWNER-BOOTSTRAP-CUSTODY-AND-RECONCILE-RESTORE/ROLLBACK-REHEARSAL-PATH; KEEP ALL TESTS LOCAL`.
