# Run 676 — live Primary/D1 schema, v89 auth parity, policy retirement and Actions runner recheck

Timestamp: 2027-01-01T04:27:00+07:00 (Asia/Jakarta)
Mode: production metadata/read-only SQL + source inspection + GitHub Actions retry. No production write/deploy.

## Authority package

- File: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- ZIP CRC: PASS.
- Embedded manifest: 64/64 file byte-length and SHA-256 checks PASS.
- Root `README.md` and priority documents re-read. BOS 15 December PROBABILITY-only amendment and 19 December r=0.85–0.95 correction remain applied; package text is not edited.

## GitHub identity and candidate heads

- Repository: `aryaandrayugabali01-hue/bin` (private).
- Main HEAD: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Existing audit branch pre-run HEAD: `1f7866b333076484587116d63da5933e9b0ee4f2`.
- PR #170: open/Draft, exact HEAD `f27ce70fe7a79b5126e4912f65871a9e920fff62`, base main.
- PR #175: open/Draft, exact HEAD `b09962dce1d34280b48cc515e50d8fed7310fb2a`, base main.
- PR #127 is closed/merged (2026-12-19); PR #103 is closed/unmerged but its atomic GLOBAL pause behavior is present in current main. No historical stale product PR was merged or cherry-picked.

## Cloudflare account, Worker and D1

- Read-only Cloudflare lookup resolves Worker `biner` and D1 `biner-db` through the existing **Primary** account connection. The separate **Zaindodi** connection does not expose Worker `biner`. Account mapping is therefore resolved to Primary for these existing resources; no resource was created or moved.
- Worker: v89, 100% traffic; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028_winrate_multiplier_contract.sql`; 24 application tables.
- Worker settings metadata names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 binding `DB`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present. Secret values were not read.
- D1 Time Travel read-only bookmark lookup succeeded for current state, 2026-12-24T00:00:00Z and 2026-12-08T17:00:00Z. Bookmark availability is not a restore test. No restore was invoked.

## Production D1 SELECT-only results

- Users aggregate: 5 ACTIVE Member, 11 CLOSED Member, 1 CLOSED Admin; Owner=0. No personal rows or identifiers were retrieved.
- `owner_guard` rows=0; `admin_user_assignments` table absent; `auth_epoch` columns absent from `users` and `sessions`.
- Koin accounts=0; Koin ledger=0; Koin rounds=0; Koin policy versions=0; Koin policy audit=0; Koin admin operations=0; Koin policy control singleton=1; Koin batch rows=0.
- Legacy `deposit_requests`, `withdrawal_requests`, `exchange_trades`, `wallets`, and `ledger` tables remain in the schema, each with 0 rows. Existing source routes for legacy wallet/deposit/withdrawal/exchange/Dipay/trading return HTTP 410; this does not remove the historical tables.
- Applied migration history ends at 0028. Migrations 0030–0033, 0035, 0039 and 0040 are not live.

### Batch-retirement trigger precision

Production 0028 already has:
- `koin_policy_config_only_winrate` BEFORE INSERT on `koin_policy_versions`, rejecting non-PROBABILITY GLOBAL policy and non-null batch fields.
- `koin_policy_versions_no_update`, making policy rows immutable.
- `koin_round_probability_only` BEFORE INSERT on `koin_rounds`, rejecting BATCH_QUOTA/batch identifiers and client payout fields.
- `koin_policy_batches_no_delete`.

Production 0028 does **not** have the later explicit `koin_policy_batches_retired_insert` / `_update` / `_delete` guards or the policy/round UPDATE retirement guards from migration 0040. The batch table therefore remains writable as a legacy table even though new batch policy inserts and new batch rounds are already blocked. Koin batch table is currently empty. Full retired-table write protection remains a production parity blocker.

All D1 calls were SELECT/metadata only. Cloudflare query metadata: `changed_db=false`, `rows_written=0`.

## Deployed v89 vs current main source

- Deployed v89 `src/index.js` blob: `10ba2752bc426e1678fba64361c849df13e9471e` at the recorded v89 source commit. Its `currentUser()` validates session hash, expiry and active user status but does not enforce the Owner singleton `owner_guard` predicate.
- Current main `src/index.js` blob: `d44b03c4647336718de6e3e606899743bdec4a81`. Its `currentUser()` adds the Owner singleton guard and separate Koin Admin/Owner session resolution.
- Current main and deployed v89 still contain legacy `ADMIN_USERNAME`/`ADMIN_PASSWORD` control-login behavior that can create an Admin account after matching those credentials. PR #170 changes this to Owner-only direct login and Owner-authenticated manual Admin creation. Production therefore does not yet meet the manual-Admin-provisioning contract.
- PR #170 candidate adds `auth_epoch` session generation, fail-closed privileged sessions on old D1 0028, exclusive Admin–Member assignment, Owner-only Admin creation, and a protected one-time Owner bootstrap requiring `BINER_BOOTSTRAP_KEY`. Those schema and secret prerequisites are absent from production.
- Main and v89 Koin engine blob at current main: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`; main `resolvePolicy()` reads the GLOBAL row but returns synthetic `distributionMode: PROBABILITY` without checking stored `distribution_mode` or `batch_size`. This can reinterpret a legacy BATCH_QUOTA row. PR #175 adds a fail-closed check and a direct regression test in `tests/koin-engine.test.mjs`; PR #175 has not passed exact-head CI.
- The uploaded standalone 5-test harness passed locally, but it reimplements `resolvePolicy` and does not import the actual repository module. It is not candidate-source acceptance evidence.

## GitHub Actions runner diagnosis

- GitHub Status currently reports **All Systems Operational** and Actions Operational. The Dec 31 run-start-delay incident was marked resolved at 00:19 UTC; its final update said backlog remained on one partition before resolution. Official status: https://www.githubstatus.com/
- After that incident resolution, three exact reruns still failed before a runner or workflow step existed:
  - Audit branch run `53035066113`, attempt 2, job `164240536594`: started 2026-12-31T21:27:52Z, completed 21:27:54Z, `runner_id=0`, empty runner name, `steps=[]`.
  - PR #170 run `53025600238`, attempt 3, candidate HEAD `f27ce70...`, job `164241277339`: started 21:29:44Z, completed 21:29:45Z, `runner_id=0`, empty runner name, `steps=[]`.
  - PR #175 run `53009304401`, attempt 6, candidate HEAD `b09962d...`, job `164241405985`: started 21:30:03Z, completed 21:30:09Z, `runner_id=0`, empty runner name, `steps=[]`.
- Log retrieval for all three returned 404 `BlobNotFound`. No checkout, npm install, test, Owner QA, snapshot export, restore or rollback step ran.
- The public GitHub community has a similar Dec 29 runner-allocation report (#216748), but it is anecdotal and does not establish BINER's cause: https://github.com/orgs/community/discussions/216748
- Repository Actions settings, run annotations, account billing/spending limit and payment eligibility are not exposed by the connected GitHub action used here. GitHub's official billing documentation says private-repository hosted-runner usage draws from included compute and can be blocked after it is exhausted if no valid payment method is available: https://docs.github.com/en/billing/concepts/product-billing/github-actions
- Root cause remains **BELUM DIKETAHUI**. The next diagnostic must inspect job annotations and repository Actions permissions, then the repository owner's Billing & plans → Usage / payment state. No workflow YAML change is justified by the current evidence.

## Gate 0 decision

NO-GO. Critical blockers: production v89 Owner guard/auth parity; absent Owner/bootstrap secret bindings; no active Owner/Admin; missing auth_epoch and Admin assignment migrations; 50,000 cap and Global 50 seed not live; batch table INSERT/UPDATE retirement guards not live; current-main fail-open legacy policy resolver awaiting PR #175 CI; exact-head PR #170/#175 CI and D1 restore/rollback unexecuted; market provider/timeframe/license acceptance incomplete.

Production boundary: public pages/auth pages unchanged; Worker not deployed; D1 not written/migrated; balances, ledger, rounds, settlements and users unchanged.

## Market source parity recheck

- Deployed v89 `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43` contains candle/order-book/ticker paths, with intervals `1m, 5m, 15m, 1H, 4H, 1D, 1W, 1M`. It maps BTC, ETH, BNB, SOL, XRP and PAXG/GOLD; GOLD is explicitly a PAXG proxy.
- Current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` has only 24-hour ticker snapshots for PAXG, BTC, ETH, BNB, SOL and XRP plus USDT; it no longer contains candle/timeframe chart functions. This is a source-parity regression relative to deployed v89.
- Neither deployed v89 nor current main satisfies the approved reference set BTC/USDT, ETH/USDT, XAU/USD, EUR/USD and exact intervals 1m, 5m, 15m, 30m, 1H. v89 lacks EUR/USD and 30m and uses PAXG as a GOLD proxy; main lacks all candle intervals.
- `src/koin-engine.js` has no market-data import; market data is served through the separate market route. Source inspection supports visual-reference separation, but full UI acceptance is still pending.

## Restore rehearsal boundary

- Cloudflare D1 export API documentation explicitly warns that a full export may make the database unavailable to serve queries while the export is in progress; it requires continuous polling or the export cancels. The production export endpoint was therefore not invoked in this run.
- Current and historical Time Travel bookmark lookups were read-only and successful, but they do not prove that an isolated restore, migration replay, or rollback succeeds.
- Existing GitHub restore workflow remains the approved path; its latest candidate job did not obtain a runner and executed no export/restore step.
