# Run 248 — Owner release-token fail-closed and live production recheck

**Task ID:** `BINER-AUTO-RUN-248`  
**Timestamp:** 2026-12-16T22:36:10+07:00 (Asia/Jakarta)  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS; manifest 64/64 files and byte counts/SHA-256 PASS.

## Repository and candidate work

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Existing audit branch before this evidence commit: `audit/gate0-v11` at `166b498fe2fd8274a82cf39559ccaed1ee372284`.
- PR #102: OPEN, unmerged, base `main`, candidate branch `security/owner-guard-final-mainline-20261215`, exact head `ee168075587340bc12177e4d2d1bf82cc1a986b1`; review submissions 0; requested reviewers 0.
- Candidate commits in this run:
  - `b3aeac4420acf44f2f2277bea2a062a2af13105a`: `.github/workflows/deploy.yml` now fails the approved production job when the Cloudflare API token is absent. Required-secret inventory must pass before remote D1 migration, and migration must pass before Worker deploy. The prior optional conditions could silently skip preflight/migration/deploy and still leave the approved release job green.
  - `ee168075587340bc12177e4d2d1bf82cc1a986b1`: `tests/worker-required-secret-preflight.test.mjs` asserts the token guard, secret-preflight/migration/deploy order, and missing-token rejection.
- Exact-head GitHub Actions #1413 / run `49834605631`: queued then validation in progress at capture. Source pack PASS; dependency install PASS; full migration history on isolated local D1 PASS; `npm run check && npm test` still running. No PASS claim for the full suite yet.
- Independent human security review remains absent. This run did not submit an approval review.

## Production identity and deployment snapshot

- Domain: `https://biner.my.id`.
- Worker: `biner`, version number 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production secret-name inventory only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not requested or read.

## Production D1 read-only evidence

Latest applied migration is `0028_winrate_multiplier_contract.sql`; production has 28 migrations from 0001 through 0028. The live schema contains 26 tables including the Koin tables, legacy `wallets`, `ledger`, `deposit_requests`, `exchange_trades`, and `withdrawal_requests`.

SELECT-only counts:
- Users: 4 (1 active Admin, 3 active Members); Owner 0; `owner_guard` 0.
- Koin accounts 0; Koin ledger rows 0; Koin rounds 0; policy versions 0; policy audit rows 0; policy batches 0.
- Legacy wallet rows 18; legacy ledger rows 0; deposit requests 0; exchange trades 0; withdrawal requests 0.
- All production D1 reads in this run report `rows_written=0` and `changed_db=false`.

## Active-ZIP versus deployed schema/trigger gaps

The authoritative ZIP explicitly retains both `PROBABILITY` and `BATCH_QUOTA`, with separate Global and Per User batch scopes. Production trigger `koin_round_probability_only` rejects every non-PROBABILITY round and rejects any batch ID/position. A batch table and batch-related columns existing in schema do not prove the mode is executable.

The ZIP requires a per-win factor 0.89–0.95 and total multiplier 1.89x–1.95x. Production `koin_round_validate_settlement` currently accepts `win_profit_percent` 85–95 and total multiplier 1.85x–1.95x; `koin_round_probability_only` also validates a payout snapshot minimum of 1.85x. Values 85–88% / 1.85x–1.88x therefore conflict with the active ZIP.

Production trigger `koin_round_validate_stake_bounds` hard-codes 100.00–100,000.00 Koin. The active ZIP's Arena presets are 250.00, 500.00, 1,000.00 and 2,500.00 Koin, but it does not establish explicit minimum/maximum stake limits. The authoritative limit is therefore **BELUM DIKETAHUI**; the current production hard bounds cannot be treated as a product decision.

## Owner/auth findings

Current `main` `currentUser()` does not verify the `owner_guard` singleton. Current `main` Owner bootstrap performs guard insert, role promotion and audit as separate writes. PR #102 contains candidate guard/atomicity/session-removal changes, but the candidate is not merged or deployed. Production Owner and guard counts remain 0/0, and required Owner secret names remain absent.

## Public verification boundary

Direct web opens for the homepage, public API health/config/market, legal routes, robots and sitemap were inaccessible from this run's web environment. No HTTP status, screenshot, or new visual hash is claimed. Prior public-baseline evidence remains the last recorded evidence; current same-viewport browser comparison is still open.

## Production impact and decision

- Approved public/auth pages changed: NO.
- Production Worker/version/traffic changed: NO.
- Production D1 schema/data, users, sessions, balances, Koin ledger, rounds, settlements changed: NO.
- Production secrets changed: NO.
- Production migration/deployment: NO.

**GATE 0: NO-GO.** The candidate release-token guard is a non-production CI improvement only. Critical blockers remain: absent Owner identity/secrets and approved credential runbook; no independent human security review; production BATCH_QUOTA and payout contract mismatch; stake min/max unspecified; incomplete public browser baseline; and production D1 restore/Worker rollback acceptance not proven.

**Next exact task:** verify Actions #1413 exact-head completion and the new missing-token regression; then continue the Owner review/runbook and close the active-ZIP production trigger/payout/stake gaps without touching production.

## Additional migration-history review (2026-12-16T22:39:33+07:00)

- Current main contains 30 migration files. Production has only applied 28 through 0028; 0029 and 0030 are not applied.
- 0029_seed_global_winrate_50.sql creates a Global policy at 50.00% and an audit event, attributing the value to a BOS decision dated 2026-12-15. The active authoritative ZIP (README, 02_KEPUTUSAN_PRODUK_FINAL, 03_CATATAN_REVISI_11_DESEMBER_2026, 04_SPESIFIKASI_ADMIN_WINRATE_FINAL) specifies the 0–100% range and Global default/Per User override, but does not specify an initial Global target of 50%. Therefore the initial Global value is BELUM DIKETAHUI under the active ZIP; migration 0029 must remain unapplied pending an explicit active-package decision.
- 0030_koin_canonical_market_reference_symbols.sql adds BTC/USDT, ETH/USDT, XAU/USD and EUR/USD while retaining historical .vxc symbols. It does not remove the BATCH_QUOTA-rejecting trigger or correct the 85–95% payout constraint to the active ZIP's 89–95%. It is not applied in production.
- This additional review used only GitHub source reads and production D1 migration-history SELECT evidence; no migration was run or applied.

## Exact-head CI closeout (2026-12-16T22:40:17+07:00)

- Actions #1413 / run 49834605631 completed SUCCESS for exact PR #102 head ee168075587340bc12177e4d2d1bf82cc1a986b1.
- Source pack PASS; full migration history on isolated local D1 PASS; npm run check PASS; npm test: 380 total, 377 pass, 0 fail, 0 skipped, 3 TODO.
- New missing-token regression passed as test 380; deployment workflow ordering regression passed as test 379.
- The 3 TODOs are active-ZIP acceptance gaps: BATCH_QUOTA distribution/isolation/randomized order/remainder audit; payout 0.89–0.95 and total 1.89x–1.95x; stake bound reconciliation.
- Production deployment job SKIPPED. No production migration, secret operation, Worker deployment, or data mutation.
