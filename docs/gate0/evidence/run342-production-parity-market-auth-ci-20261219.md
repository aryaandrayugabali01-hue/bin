# BINER Gate 0 — Run 342 Evidence

**Timestamp:** 2026-12-19T21:35:46+07:00 (Asia/Jakarta)  
**Mode:** production read-only inspection + non-production auth-candidate repair. No production write or deployment.

## 1. Authoritative package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- `unzip -t`: PASS.
- `MANIFEST.json`: 64 payload entries; all 64 SHA-256 and size checks PASS.
- Root README and `00_MASTER_PLAN`, `02_KEPUTUSAN_PRODUK_FINAL`, `03_CATATAN_REVISI_11_DESEMBER_2026`, `04_SPESIFIKASI_ADMIN_WINRATE_FINAL` reopened.
- The 19 December BOS correction remains the active override for payout range only: r=0.85–0.95 inclusive, step 0.01; N=M×r; H=M+N. Admin Winrate remains a separate 0.00–100.00% server-side outcome distribution. The 15 December PROBABILITY-only, BATCH_QUOTA retirement, 50.00% Global default, 100.00–50,000.00 Koin stake, non-cash, zero initial Member Koin, manual Admin provisioning and disabled Top Up remain active.

## 2. Repository and production identity

- Repository: https://github.com/aryaandrayugabali01-hue/bin
- Current main: `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`.
- Existing audit branch before this update: `audit/gate0-v11` at `82016b2e82125b72d315a7404f251adeefcda728`.
- PR #127 is CLOSED/MERGED (2026-12-19T06:30:17Z); current main contains the merged reconciliation.
- Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Worker architecture recheck: custom domain `biner.my.id`; D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; cron `* * * * *`.
- Deployment workflow provenance remains commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. GitHub compare confirms current main is 40 commits ahead and 0 behind that deployed commit.

## 3. Deployed-source parity

Direct GitHub blob checks for the deployed source commit versus current main:

| File | Deployed blob | Current main blob | Result |
|---|---|---|---|
| `src/index.js` | `10ba2752bc426e1678fba64361c849df13e9471e` | `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` | DIFFERENT |
| `src/ui.js` | `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65` | `bb73f7d4692acde9a56854ede8ba950310c8e3b9` | DIFFERENT |
| `src/koin-engine.js` | `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` | `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` | DIFFERENT |
| `src/market-data.js` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | SAME |
| `migrations/0028_winrate_multiplier_contract.sql` | `424607f5f8ba7c0cb1789a495315a70882dbb9f1` | `424607f5f8ba7c0cb1789a495315a70882dbb9f1` | SAME |

The deployed Worker cannot be treated as current-main Koin API/UI/engine parity.

## 4. Production D1 — read-only schema and data

- Applied migration history: 28 rows; latest `0028_winrate_multiplier_contract.sql`.
- Aggregate counts: 5 users (1 Admin, 4 Members), 0 Owner; `owner_guard`=0.
- Koin: accounts=0, Admin operations=0, ledger=0, rounds=0, policy versions=0, policy audit=0, retained batch rows=0; Global pause=0.
- `users` and `sessions` do not contain `auth_epoch` in production.
- `koin_accounts` uses integer `available_cents` and `reserved_cents`; `koin_ledger` stores immutable event deltas and post-event balances with unique `(user_id,idempotency_key)`.
- Round reserve/settlement triggers move available/reserved balances and append ledger rows. The settlement trigger permits only RUNNING→SETTLED and enforces the immutable round snapshot.
- Live stake trigger is 10,000–10,000,000 cents (100.00–100,000.00 Koin), not the approved 100.00–50,000.00 Koin. Migration 0032 is not live.
- Global 50.00% seed migration 0031 is not live; no Global policy row exists.
- Migration 0030 is not live; production round symbol CHECK still uses legacy `.vxc` symbols.
- `koin_policy_versions` and `koin_rounds` retain legacy BATCH_QUOTA-compatible CHECK clauses, while active INSERT triggers reject non-PROBABILITY policies/rounds. `koin_policy_batches` has a no-delete trigger only; INSERT/UPDATE retirement guards from migration 0033 are absent.
- Every D1 query was SELECT/catalog-only. `rows_written=0`; `changed_db=false`. No migration, DDL or DML was run.

## 5. Frontend, API and product-contract recheck

- Current main `render()` maps the authenticated Member destinations to the nine Koin views and their secondary detail routes. The active Top Up entry remains a disabled `Segera Hadir` placeholder; no Top Up API is called by that control.
- Current Member data refresh uses the Koin policy, account, rounds and ledger APIs. Koin handlers scope queries to `user.id` obtained from the server session; round, ledger and account reads use `WHERE user_id=?`.
- Current main `src/koin-engine.js` accepts the canonical symbols `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`; however production D1 still has the pre-0030 symbol constraint and the deployed Worker source differs from main.
- Current Koin Arena/All Symbols UI still renders dash placeholders for bid/ask/change and explicitly says market reference is awaiting validation. The current confirmation sheet shows effective winrate and source, but its disclosure sentence is not the exact required BOS wording.
- `src/market-data.js` supports 1m, 5m, 15m and 1H, but not 30m. Gold is routed through PAXG; EUR/USD is unsupported. Existing Binance/Kraken/CoinGecko ticker support does not establish the required four-symbol/five-timeframe Koin feed or commercial/provider permission.
- Current main unsafe-request guard rejects mismatched Origin and `Sec-Fetch-Site: cross-site`, but does not fail closed for missing cookie context or same-site sibling origin. `currentUser()` is not bound to an expected role for each session-cookie namespace. Owner route checks exist in source, but production has no Owner identity or guard row.

## 6. Non-production PR #133 remediation

- PR #133 remains OPEN/UNMERGED on `security/owner-csrf-main-sync-20261219`.
- Exact head before repair: `ccdb4546fd6702b94c4e5223200d383e355a8dc5`; Actions run `50495983127` failed 3 of 429 tests.
- Failure analysis identified:
  1. successful control login cleared the shared IP limiter as well as the username limiter, contrary to the regression contract;
  2. missing Admin configuration consumed a login attempt before returning the 503 configuration error;
  3. the source regression expected successful login to clear only the identity bucket.
- Fixed in non-production commit `696f9b4f0ef4b7e0b489d23f246167a55cacbfde`:
  - successful control login now clears only the username/identity bucket and preserves the shared IP quota;
  - when no Admin bootstrap credentials are configured, the managed-account preflight returns the configuration error before consuming a login attempt; when a managed account exists, the dual limiter still runs before PBKDF2 verification.
- New exact-head Actions run `50499708022` was IN_PROGRESS at capture. No pass is claimed until its validation step completes.
- PR #133 has no independent APPROVED security review. Candidate code is not deployed.

## 7. QA and public baseline

- Current main Actions run `50468845076`: source pack, `npm run check`, and `npm test` PASS; test suite 422/422; production deploy job SKIPPED.
- `package.json` exposes `check` and `test`; no build, lint or typecheck script is defined.
- Fresh public URL probes for `https://biner.my.id/`, `/privacy`, and `/terms` did not yield HTTP responses: the web renderer reported URL inaccessible and container curl failed DNS resolution. This is a tool/network limitation, not evidence that the origin is down. No new screenshot or HTTP status is claimed.
- Existing prior 390×844 Browser Rendering evidence remains the last verified screenshot baseline; 360×844, 430×932, desktop and complete route/asset smoke coverage remain incomplete.
- Cloudflare point-in-time restore, production D1 restore, Worker rollback rehearsal and live acceptance remain unverified.

## 8. Gate 0 decision and change boundary

**GATE 0: NO-GO.** Critical blockers: deployed Worker/main source drift; production D1 migrations 0030–0033 absent; no Owner/owner_guard/auth_epoch; stake cap and Global seed not live; BATCH_QUOTA table write-retirement incomplete; Koin production data empty; market feed/rights incomplete; exact disclosure incomplete; public baseline partial; restore/rollback/live acceptance incomplete; PR #133 CI/security review pending.

Changes this run:
- Non-production PR #133: backend `src/index.js` only, commit `696f9b4f0ef4b7e0b489d23f246167a55cacbfde`.
- Audit-only documentation: existing `audit/gate0-v11` branch.
- Public pages, auth UI, production Worker, production D1, balances, ledger, rounds, settlements, users, sessions, roles, secrets, domain and traffic: unchanged.
- No production deployment; no production database writes.

## 9. Next exact task

Poll Actions run `50499708022` for PR #133. If validation fails, repair the exact failing test/source and rerun. If it passes, obtain independent security review and validate the PR against current main before any merge. Continue public baseline capture, provider rights/market mapping, and non-destructive restore/rollback evidence in parallel.

## Supplemental Run 342 checkpoint — local restore and second PR #133 repair — 2026-12-19T21:42:36+07:00

- The safe restore workflow `.github/workflows/biner-gate0-production-restore.yml` was triggered by updating the existing audit-branch trigger file. Actions run `50500269060` exported production D1 read-only, restored the snapshot into isolated local D1, applied current-main migrations 0029–0033 locally, and completed the verifier step successfully. `BACKUP_RESTORE_VERIFIED: PASS` is supported by the successful verifier step. The final current-main source/test step was still IN_PROGRESS at capture.
- The first PR #133 candidate repair commit `696f9b4f0ef4b7e0b489d23f246167a55cacbfde` passed the first two rate-limit regressions but Actions run `50499708022` failed 2/429 because the Owner Admin test file had a missing test closure and still asserted both quota keys were cleared.
- Fixed `tests/owner-admin-management.test.mjs` to close the prior test and assert username-only reset while preserving the shared IP quota. New candidate head `6eb291df2c67f8d79d59b7b5d2059bd1f7144a85`; exact-head run `50500180376` was IN_PROGRESS at capture.
- Worker rollback rehearsal remains unverified; the current repository has only `biner-gate0-production-restore.yml` and `deploy.yml` workflows. The deploy workflow requires a separate `WORKER_ROLLBACK_VERIFIED: PASS` evidence file before release.

## Supplemental Run 342 checkpoint — PR #133 exact-head CI passed — 2026-12-19T21:44:21+07:00

- PR #133 candidate head `6eb291df2c67f8d79d59b7b5d2059bd1f7144a85` passed Actions run `50500180376`: `npm run check` and `npm test` completed successfully, 429/429 tests, 0 failures, 0 skipped. Production deploy job was skipped.
- Candidate branch comparison against current main `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`: 52 commits ahead, 0 behind. PR #133 remains open/unmerged; no independent APPROVED security review is present.
- Restore workflow run `50500269060` has completed the production read-only export, isolated local restore, migrations 0029–0033, and restore verifier successfully. The final current-main source/test step remained IN_PROGRESS at capture.

## Final Run 342 checkpoint — restore workflow PASS — 2026-12-19T21:45:26+07:00

- Actions run `50500269060` completed SUCCESS. Verifier output: `BACKUP_RESTORE_VERIFIED: PASS`, `RESTORED_LOCAL_MIGRATION_HISTORY: PASS`, `RESTORED_LOCAL_INTEGRITY_CHECK: PASS`, `RESTORED_LOCAL_FOREIGN_KEYS: PASS`, `CANONICAL_KOIN_SYMBOL_SCHEMA: PASS`, `KOIN_MAX_STAKE_50000: PASS`, `BATCH_POLICY_RETIREMENT: PASS`, `GLOBAL_WINRATE_SEED_50: PASS`.
- Restored local clone state: Global policy configured, 1 active Global policy row; 5 users, 1 active privileged actor; Koin accounts=0, ledger=0, rounds=0. Production D1 was exported read-only; all restore/migrations occurred only on isolated local D1. Ephemeral SQL files were deleted.
- Current-main source/regression suite in the same workflow: `npm run check` PASS; `npm test` PASS, 422/422, 0 failures, 0 skipped. Workflow conclusion SUCCESS.
- Worker rollback rehearsal remains unverified; local D1 restore does not prove Cloudflare PIT restore or Worker rollback.
