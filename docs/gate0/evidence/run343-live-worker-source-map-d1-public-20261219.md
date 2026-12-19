# Run 343 — Active Worker source map, production D1 and public baseline refresh

**Timestamp:** 2026-12-19T22:33:35+07:00 (Asia/Jakarta) / 2026-12-19T15:33:35Z  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Verification:** SHA-256 exact match; `unzip -t` passed; `MANIFEST.json` 64/64 entries verified, 0 mismatches. Root `README.md` and `00_PANDUAN/00_MASTER_PLAN.md` were reopened. The ZIP is unchanged. BOS's 19 December correction remains controlling for the profit component: 0.85–0.95 inclusive, step 0.01; total return 1.85x–1.95x including stake. It does not define a sampling distribution or factor-lock timing.

## Repository and production identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current remote `main`: `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`.
- Existing audit branch at start of this run: `audit/gate0-v11` at `810a71bf8356455e3a9af9530b434341e4dc2b8e`.
- Existing Worker: `biner`, version **v89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, **100%** traffic. Version created `2026-12-15T04:30:15.055542Z`.
- Worker D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker version metadata confirms only secret *names* `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner credential/bootstrap secret name was present. Secret values were not read.
- Mode: read-only production inspection and isolated GitHub CI evidence. No deployment or database mutation.

## Deployed Worker source provenance and exact parity

Read-only `GET /workers/scripts/biner/content/v2` returned the deployed bundle and embedded source map. Git blob SHA-1 values computed from the source-map `sourcesContent` exactly match the GitHub files at deployed source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. This proves the active v89 source provenance for the four modules below.

| Module | Deployed v89 / source-map blob | Current main blob | Parity |
|---|---|---|---|
| `src/index.js` | `10ba2752bc426e1678fba64361c849df13e9471e` | `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` | Different |
| `src/ui.js` | `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65` | `bb73f7d4692acde9a56854ede8ba950310c8e3b9` | Different |
| `src/koin-engine.js` | `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` | `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` | Different |
| `src/market-data.js` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | Same |

### Verified v89 runtime facts

- Deployed `currentUser()` does not check `owner_guard`; the deployed request router contains no `Origin` / `Sec-Fetch-Site` CSRF guard. Current main has an `owner_guard` predicate for Owner sessions, but its unsafe-request guard still does not fail closed for missing Origin or same-site sibling requests.
- Deployed Koin engine has profit component constants 85–95 and PROBABILITY-only round logic, but its maximum stake is **100,000.00 Koin**, not the approved 50,000.00. No `BATCH_QUOTA` token was found in the deployed Koin engine.
- Deployed Member UI contains `koin-topup-detail` and `Pratinjau Detail Top Up`; the disabled-only placeholder boundary is therefore not present in v89. Its confirmation text is not the exact approved disclosure.
- Deployed market module is the same source blob as current main. It does not implement the required `XAU/USD` / `EUR/USD` mappings or `30m` interval; it uses PAXG as a gold proxy.
- Current main has the disabled Top Up placeholder, a 50,000.00 Koin maximum and an Owner-guard source check. These are not deployed in v89.

## Production D1 — read-only evidence

- `d1_migrations`: **28** applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- Aggregate user roles: 1 active Admin, 4 active Members; 0 Owner.
- `owner_guard`: 0 rows.
- `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`: 0 rows each.
- `koin_policy_control`: one singleton row, `is_paused=0`.
- Neither `users` nor `sessions` has an `auth_epoch` column. Candidate migration `0034_auth_session_generation.sql` is not live.
- Active production triggers include:
  - `koin_round_validate_stake_bounds`: 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin.
  - `koin_round_probability_only`: rejects non-PROBABILITY rounds and batch identifiers; also requires system-settlement payout fields to be empty at round creation.
  - `koin_policy_config_only_winrate`: restricts GLOBAL policy to PROBABILITY and PER_USER policy to Winrate-only.
  - `koin_round_validate_settlement`: enforces 85–95 profit component, 18,500–19,500 basis-point total return and ceiling arithmetic.
  - `koin_policy_batches_no_delete` only; no production insert/update retirement guards for the legacy batch table were found. Migration 0033 is not live.
- All database operations in this run were SELECT/catalog reads. Tool metadata: `rows_written=0`; `changed_db=false`.

## Public baseline refresh

- Cloudflare Browser Rendering `POST /browser-rendering/content` for `https://biner.my.id/` returned HTTP **200**, final URL unchanged, title `Biner | BINER`; response date `2026-12-19T15:29:49Z`.
- `/privacy` and `/terms` follow-up Browser Rendering calls were rejected by the Browser Rendering API with HTTP 429 rate limiting. This is an inspection-tool limit, not evidence of origin status.
- No new screenshot was captured in this run. Existing same-viewport 390×844 baseline evidence remains the prior screenshot reference; current visual-diff acceptance remains incomplete.

## CI and security-candidate state

- Current main CI run #2146 (`50468845076`), exact head `52c7bcd...`: success; 422/422 tests recorded; production deployment skipped.
- Existing production-D1 backup/restore workflow run #13 (`50500269060`) on `audit/gate0-v11`: success; restore verification was against isolated/local D1, not a production restore.
- PR #133 remains open/unmerged. Head `6eb291df2c67f8d79d59b7b5d2059bd1f7144a85`; compare against current main: 52 commits ahead, 0 behind. Exact-head CI run #2166 (`50500180376`) passed 429/429; deployment skipped. Reviews returned only COMMENTED states; no independent APPROVED security review is recorded.
- PR #133's auth epoch migration is candidate-only and not applied to production.

## Gate 0 decision

**NO-GO remains.** Critical blockers include v89/main/D1 parity, Owner identity/bootstrap and security review, public route/screenshot coverage, required market reference mapping/freshness, production backup/restore proof, Worker rollback rehearsal and live acceptance. This evidence closes the deployed Worker source-provenance question but does not close those release gates.

## Change declaration

Public pages: unchanged. Production Worker: unchanged. Production D1: unchanged. Balances, ledger, rounds, settlements, users and secrets: unchanged. No migration, DML, deployment, provisioning, PR merge or cherry-pick was performed.
