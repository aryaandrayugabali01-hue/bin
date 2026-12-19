# Run 282 — live D1, Worker, restore-verifier and isolation evidence

**Captured:** 2026-12-18T01:51:44+07:00 (Asia/Jakarta). Run started 2026-12-18T01:51:06+07:00.

## Active package reference

- Owner-specified filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- Owner-specified SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- **Package re-open/hash verification: NOT PERFORMED in this run.** The exact ZIP was not returned by the current Library search/list results and no mounted copy exists under `/mnt/data`. The SHA above is retained as the owner-provided reference, not represented as a fresh hash result. Contract comparisons below use the explicit owner instructions in this conversation and the existing repository audit evidence.

## Repository and review branches

- Repository: `aryaandrayugabali01-hue/bin`, default branch `main`.
- Current `main`: `f607eaa68c7bcf7e2b266293aecc54da3ea5e10f`.
- Audit branch before this evidence commit: `audit/gate0-v11` at `6320708d3984fc44fc3e061c918ffada0d4a8d23`.
- Restore-verifier PR #109: head `5de0c6442ee60db8ba1aab6dec25d0639c82ae6f`, base main `f607eaa68c7bcf7e2b266293aecc54da3ea5e10f`.
- A/B isolation PR #108: head `69e224c6744f8ea28a8cd270885236aa562bad9f`, base main `f607eaa68c7bcf7e2b266293aecc54da3ea5e10f`.

## Worker and binding identity

Fresh Cloudflare reads at 2026-12-18 01:51 WIB confirm:

- Worker: `biner`, active version number **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active traffic: **100%** to version 89.
- Deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Scheduled trigger: every minute (`* * * * *`).
- Version 89 secret binding names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Values were not read. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present in this deployed version.
- Deployed version metadata does not expose a source commit SHA; deployed-source commit identity remains **BELUM DIKETAHUI**.

## Production D1 — SELECT-only evidence

Database `biner-db` was inspected through D1 Studio. No write, DDL, migration, or mutation was sent.

- Applied migrations: **28**, latest `0028_winrate_multiplier_contract.sql`.
- Owner users: **0**; `owner_guard` rows: **0**.
- Koin accounts: **0**; Koin ledger: **0**; policy versions: **0**; policy batches: **0**; rounds: **0**.
- Legacy `wallets` rows: **18**.
- Migration IDs 1–28 and their actual names were read from `d1_migrations`.
- Query metadata: `rows_written=0`; `changed_db=false`.

### Direct production schema/trigger mismatch

The live `sqlite_master` output contains 60 table/trigger rows. Relevant facts:

1. `koin_policy_versions` table CHECK permits `PROBABILITY` and `BATCH_QUOTA`, but trigger `koin_policy_config_only_winrate` rejects a Global policy unless its mode is `PROBABILITY` and `batch_size` is NULL.
2. `koin_rounds` table CHECK mentions both distribution modes, but trigger `koin_round_probability_only` rejects non-`PROBABILITY` rounds and non-NULL `batch_id` / `batch_position`.
3. `koin_rounds.symbol` currently permits only legacy `.vxc` symbols: `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`. The canonical visual-reference set from the owner instructions is not accepted by this production table.
4. `win_profit_percent` is constrained to **85–95** and `total_multiplier_bp` to **18500–19500**. Trigger `koin_round_validate_settlement` enforces the same old lower bounds. The owner instructions require **89–95%** profit and **18900–19500** total multiplier.
5. The live `koin_round_probability_only` trigger also validates a payout snapshot with minimum total multiplier 18500, which is inconsistent with the 1.89x minimum.

These are production schema/trigger blockers, not merely missing tests.

## Restore verifier and A/B isolation CI

### PR #109 — restore verifier conformance

- PR #109 changes the isolated restore verifier to allow an unconfigured Global policy, reject the unauthorized automatic 50% seed, and check BATCH_QUOTA/canonical symbols/89–95% payout schema.
- Previous exact-head CI run #1631 on head `579435d2b48f488901fc8bea454aa5b12bce8b03`: **363/363 tests passed**, local migration application and source checks passed, production deploy job **SKIPPED**.
- This run added an exact current-main migration-history check to `scripts/verify-restored-production-d1.mjs` and a synthetic negative test in `tests/gate0-restore-verifier-contract.test.mjs`. Test fixtures now derive migration names from the real `migrations/` directory rather than fake `0001_baseline.sql` names.
- Latest PR head: `5de0c6442ee60db8ba1aab6dec25d0639c82ae6f`. Exact-head CI run #1635 was **IN_PROGRESS** at the time of this evidence capture. No passing result is claimed for this latest head.
- The manual production-snapshot restore workflow was not dispatched. No production export or restore rehearsal has been performed.

### PR #108 — Koin A/B ownership

- Exact-head CI run #1612 on `69e224c6744f8ea28a8cd270885236aa562bad9f`: **364/364 tests passed**, local migration application and source checks passed, production deploy job **SKIPPED**.
- Added A/B coverage for account/balance/statistics, round lists and ledger reads while supplying the opposite Member's `user_id`; added Global pause/resume and Per User disable fallback assertions.
- PR #108 remains draft/open and unmerged. These tests improve service/SQLite evidence; they do not establish production Worker or production D1 acceptance.

## Public baseline probe

Cloudflare Browser Rendering fetched `https://biner.my.id/` successfully:

- HTTP status: **200**.
- Title: `Biner | BINER`.
- HTML response length: 570,802 bytes.
- Meta description still says `BINER digital asset wallet and trading platform`.
- The page remains unchanged. This is a recorded public baseline observation, not an instruction to modify the frozen page.
- Attempts to fetch additional routes in the same Browser Rendering session were rate-limited (HTTP 429; Retry-After 10 seconds). Privacy, Terms, login and admin/owner route status remain **BELUM DIKETAHUI** in this run. The generic web opener also could not access the domain.
- No baseline screenshot or screenshot SHA-256 was produced in this run.

## Production safety record

- Public/auth pages changed: **NO**.
- Production Worker/deployment changed: **NO**.
- Production D1 schema/data changed: **NO**.
- Balances, ledger, rounds, settlements, users, sessions changed: **NO**.
- Production secrets read or changed: **NO**.
- All production database access was SELECT-only.

## Gate 0 decision

**NO-GO.** Critical blockers remain: deployed Worker v89 is not the current main build; Owner identity/guard is absent; BATCH_QUOTA is blocked by live triggers; payout constraints are below the active contract; canonical symbols are rejected by live schema; production D1 has no Koin accounts/policy/round data; production snapshot restore and Worker rollback rehearsal are unverified; public route/screenshot baseline is partial; exact ZIP archive could not be reopened in this run.

## Next exact tasks

1. `G0-RUN283-VERIFY-PR109-EXACT-HEAD-CI`: wait for and inspect CI #1635 on `5de0c644...`; fix any test failure on the PR branch only.
2. `G0-RUN283-CAPTURE-PUBLIC-ROUTE-BASELINE`: after Browser Rendering rate-limit window, enumerate root links and capture same-viewport public/auth route screenshots with SHA-256.
3. `G0-RUN283-REVIEW-PR108-AB-ISOLATION`: review exact-head A/B tests and retain the draft PR until acceptance and review requirements are met.
4. Reopen the exact owner ZIP and verify its SHA-256 once it is available to the current Library/runtime.
