# Gate 0 Run 552 — production parity, Owner preflight, policy and market source recheck

**Timestamp:** 2026-12-27T15:27:14+07:00 (Asia/Jakarta)  
**Task ID:** `G0-552-PRODUCTION-PARITY-OWNER-PREFLIGHT-PUBLIC-MARKET-AND-INDEPENDENT-REVIEW-001`  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive:** 7,873,015 bytes; `unzip -t` PASS; package root `BINER_Rencana_Pengerjaan_Member_v1.1/`; authoritative README is nested at that package root.  
**Repository:** `aryaandrayugabali01-hue/bin`; main `242fe22363af465aa926dbb27acfd1e89f68d711`.  
**Audit branch before this evidence commit:** `audit/gate0-v11` @ `6497a303d20af1a731c0afe9b560aee1b64eec17`.  
**QA candidate:** PR #170 head `df60c3abf188a8b2c44da5e7860452c911e9b695`; Draft/open.  
**Production:** Worker `biner` v89 at 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`. Domain `https://biner.my.id`. D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 1. Exact candidate and independent review status

- PR #170 remains OPEN/DRAFT and unmerged.
- Exact-head Biner CI #4254 succeeded on `df60c3abf188a8b2c44da5e7860452c911e9b695`: `npm run source:pack`, full local migration application, `npm run check`, and `npm test` passed; 493 passed, 0 failed, 1 skipped. Worker deploy job was skipped.
- Exact production-snapshot restore #762 succeeded on an isolated local D1 clone. Snapshot verified at migration 0028; candidate migrations, integrity, foreign-key check and restored-clone regression passed 494/494. Schema-aware rollback after migrations 0035/0039/0040 passed on the isolated clone. This is QA evidence, not production release acceptance.
- Existing remote QA run #18 failed closed before mutation: remote QA has 38 migration names while the exact candidate repository has 36; extra migrations are 0038 and 0041, and the QA schema contains an out-of-scope Top Up table. No QA D1 write occurred.
- PR #170 review submissions: 0. Inline review comments: 0. Independent formal security review remains outstanding.

## 2. Current Worker Owner-secret preflight

Read-only Worker settings returned binding names and types only:
- `ADMIN_PASSWORD` / `secret_text`
- `ADMIN_USERNAME` / `secret_text`
- `DB` / `d1`
- `GOOGLE_CLIENT_ID` / `secret_text`
- `GOOGLE_CLIENT_SECRET` / `secret_text`

No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present. Secret values were not requested or read. Production Owner credential readiness remains NO-GO.

## 3. Fresh production D1 read-only snapshot

Direct Cloudflare D1 API SELECTs against the existing production database confirmed:
- 24 application tables; `d1_migrations` has 28 rows and ends at `0028_winrate_multiplier_contract.sql`.
- User aggregate: 1 Admin/CLOSED, 2 Member/ACTIVE, 11 Member/CLOSED (14 total).
- Run 551 had 1 Member/ACTIVE and 11 Member/CLOSED (13 total). The additional active Member was created at `2026-12-27T07:49:14.818Z` (14:49:14 Asia/Jakarta), after Run 551's 14:26 snapshot. The other active Member was created at `2026-12-27T06:43:28.316Z`. No user identity fields or PII were selected; source/actor of the new registration is BELUM DIKETAHUI.
- `owner_guard` exists with 0 rows; no Owner role appears in the role/status aggregate.
- `admin_user_assignments` is absent. `users.auth_epoch` and `sessions.auth_epoch` are absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches` each contain 0 rows.
- `koin_policy_control` and `system_control` each have one row; both `is_paused=0`. There is no active Global policy row, so the 50.00% Global default is not live.
- All successful production queries were SELECT-only and reported `rows_written=0`, `changed_db=false`.

### Actual production DDL/trigger findings

- `koin_rounds` still has the legacy symbol CHECK for `.vxc` symbols. Migration 0030 is not live.
- `koin_rounds` stake trigger is `NEW.stake_cents < 10000 OR NEW.stake_cents > 10000000`, equivalent to 100.00–100,000.00 Koin. Migration 0032 (50,000.00 maximum) is not live.
- The 19 December payout correction is represented in migration 0028: `win_profit_percent` 85–95 and `total_multiplier_bp` 18,500–19,500; settlement trigger validates the corresponding amount and total-return formula. The legacy `payout_factor_bp` field is rejected by the active round trigger.
- `koin_policy_versions` table CHECK still admits historical `BATCH_QUOTA`, but the active `koin_policy_config_only_winrate` BEFORE INSERT trigger rejects non-PROBABILITY Global policy and requires no batch size for Per User.
- `koin_rounds` table CHECK still admits historical `BATCH_QUOTA`, but `koin_round_probability_only` BEFORE INSERT rejects non-PROBABILITY rounds and batch references.
- `koin_policy_batches` still exists and has only the immutability/no-delete trigger. Production has neither `koin_policy_batches_retired_insert` nor `koin_policy_batches_retired_update`; the write guards from migrations 0033/0040 are not live. Direct writes to this retired compatibility table are therefore not blocked at the D1 layer, even though current main's `src/koin-engine.js` has no `BATCH_QUOTA` or `koin_policy_batches` reference and always persists `PROBABILITY`. This remains a production parity gap.

## 4. Current-main source reconciliation

- `src/koin-engine.js`: policy resolution sets `distributionMode: 'PROBABILITY'`; the outcome distribution is per-round probability. Server profit component is selected randomly from 85–95 inclusive; total return is 1.85x–1.95x including stake. Current-main stake constants are 100.00–50,000.00 Koin. The settlement update is conditional on `status='RUNNING'` and due time, providing a single-transition guard.
- `migrations/0032_koin_max_stake_50000.sql` changes the upper stake trigger to 5,000,000 cents; not applied in production.
- `migrations/0033_retire_batch_policy_writes.sql` adds INSERT/UPDATE rejection triggers to `koin_policy_batches`; not applied in production.
- `src/ui.js` Member Home/Arena currently renders the approved four symbols but displays em-dash placeholder quotes and states the feed is unavailable. The active Koin Arena has round-duration controls, not the required market timeframe selector.
- `src/market-data.js` remains a legacy adapter for PAXG/BTC/ETH/BNB/SOL/XRP plus USDT; ticker cache TTL 5 seconds and maximum stale fallback 60 seconds. It does not provide direct canonical XAU/USD or EUR/USD. No BINER-specific external-display/redistribution entitlement was found in the reviewed source/configuration.

## 5. Backup, public and release boundary

- Official Cloudflare D1 Time Travel documentation (last updated 8 December 2026) says retention is 7 days on Workers Free and 30 days on Workers Paid; the exact account plan and maximum retention for this database remain BELUM DIKETAHUI. Restore is destructive/in-place. Cloudflare's documented D1-to-R2 export workflow is an optional long-retention pattern, not evidence that BINER has an existing configured backup workflow.
- No new same-viewport public route screenshot or visual comparison was captured in this run. Existing public baseline remains PARTIAL.
- Current main deployment workflow permits production deployment only through explicit `workflow_dispatch` on main with release approvals, exact audit-branch commit containing `GATE0_DECISION: GO`, verified backup/restore and Worker rollback evidence, and change reference. This run did not dispatch it.

## 6. Gate 0 decision

**GATE0_DECISION: NO-GO.**

Critical blockers still open:
1. Production D1 remains at migration 0028 and Worker v89 remains deployed; production cap, symbol and batch-table write-guard parity are incomplete.
2. No production Owner credentials, Owner identity, owner_guard row, Admin assignment table or auth_epoch columns.
3. No production Koin accounts, ledger, rounds or policy rows; Global 50.00% is not configured live.
4. Market feed/timeframe/freshness/error handling and external-display rights remain unverified.
5. Public route/same-viewport visual baseline and regression comparison remain incomplete.
6. PR #170 has no independent formal review; exact candidate QA/restore PASS is not production acceptance.
7. Remote QA D1 schema is drifted (0038/0041) and is rejected by fail-closed acceptance.

No production Worker, D1, secret, binding, domain, traffic, public page, balance, ledger, round, settlement or user was changed by this run. No production migration, deployment, provisioning or destructive restore was performed.
