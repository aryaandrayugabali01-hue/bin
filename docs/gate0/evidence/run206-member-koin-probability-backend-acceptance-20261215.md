# Run 206 — Member Koin integration, PROBABILITY-only contract, and backend acceptance

**Captured:** 2026-12-15T12:53:39.505+07:00 (Asia/Jakarta)  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Main HEAD:** `e624766bce76222d4d1767804b36ce71cd123d77`  
**Gate 0 decision:** **NO-GO**

## 1. Product amendment — closed

BOS explicitly approved removal of `BATCH_QUOTA` from BINER v1.1. The current product authority is recorded in `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md`. Main README, Winrate/multiplier contract, Winrate rules, and regression tests now state:
- PROBABILITY is the sole supported outcome distribution.
- BATCH_QUOTA is not an API input, active policy mode, allocator, or round mode.
- `koin_policy_batches` is retained for migration/history compatibility only.
- Global default is 50.00%; active Per User overrides take precedence only for their verified target Member; otherwise the Member inherits Global.
- The same system-generated win multiplier applies to UP and DOWN: total 1.85x–1.95x including stake, equivalent to 85%–95% profit. KALAH returns zero.
- The 15 December payout decision supersedes the earlier archived package wording.

This closes the former product-mode discrepancy. It does not change production state.

## 2. Mainline backend and Member integration

- PR #99 merged into main as `30561bab83567fab6dc6fa05d9a3e83df20f3a9a`.
- Exact-head CI #1286 / `49473719947`, SHA `e1c8e0d7f271d2735cc034316361d50d59ba9907`: **344 passed, 0 failed**; source packing, full local D1 migration history through 0030, source checks and tests passed; deploy job SKIPPED.
- Post-merge main CI #1287 / `49473917259`: SUCCESS; deploy skipped.
- PR #99 connects Member Home, Arena, rounds, Log, statistics, round detail and Koin ledger to authenticated APIs. It preserves Home → Arena → Log → Profil bottom navigation, confirmation-before-round creation, Idempotency-Key retries, and disabled Top Up.
- Four canonical market-reference selectors are BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. Migration 0030 expands symbol storage while preserving legacy .vxc round history and reinstalls reservation/settlement triggers. Legacy symbols are retained for history, not new-round selection.
- New SQLite D1 integration acceptance exercises current migrations, default 50% policy, BATCH_QUOTA rejection, verified-member override eligibility, idempotent provisioning, round reservation, duplicate/reused idempotency keys, cross-member ownership, failure/retry, concurrent settlement, MENANG/KALAH math, immutable ledger, account-ledger reconciliation and global pause.
- A pre-0030 legacy .vxc round/account reservation/ledger row is inserted in the isolated SQLite test, then migration 0030 is applied and the historical round, reserved balance and ledger row are verified preserved.

## 3. Current main CI after recovery workflow merge

- PR #101 merged as `e624766bce76222d4d1767804b36ce71cd123d77`.
- Main CI #1292 / `49474365660`: **347 passed, 0 failed**; full local migration history through 0030, source checks and regression tests passed; deploy job SKIPPED.
- The refreshed `.github/workflows/biner-gate0-production-restore.yml` now checks out current main, exports production D1 read-only, restores only to isolated local D1, applies current migrations, verifies SQLite integrity/foreign keys, migration 0030, Global policy and canonical symbol schema, then deletes ephemeral snapshot files.
- **Important:** the refreshed manual workflow has not yet been dispatched. Run #1288 proves the workflow source and tests pass in CI; it is not proof that a fresh production snapshot was exported and restored by this updated workflow. No GitHub Actions workflow-dispatch action is available through the active connection in this session.

## 4. Owner security remediation

- Previous PR #100 and its exact-head run #1283 failed on FakeD1 test-fixture behavior (Owner login 409); no security change was merged.
- A reconciled current-main PR #102 was created at head `9dfcb65715b19c23c273704e631945727db1ff57`, based on main `30561bab83567fab6dc6fa05d9a3e83df20f3a9a`.
- It includes Owner-session binding to singleton `owner_guard`, rejection of duplicate Owner identities/singleton drift, Member-session first bootstrap, guarded Owner recovery, atomic guard/role/session/audit batch, Origin/Fetch Metadata validation, dual-key rate limits, and Wrangler/local-D1 Owner bootstrap integration tests.
- Exact-head CI #1291 / `49474318198` was **IN_PROGRESS** at capture. No PASS is claimed.
- PR #102 has no independent review submissions. Independent security review of session selection, CSRF, bootstrap transaction, rate-limit SQL and singleton guarantees remains open.

## 5. Production D1 and release boundary — read-only recheck

- Production latest migration remains **0028**. Migrations **0029** (Global 50.00% seed) and **0030** (canonical symbol schema) have not been applied.
- Current counts: verified active Members 0; Owner 0; `owner_guard` rows 0; Koin accounts 0; Koin rounds 0; Koin ledger rows 0; policy versions 0; policy audit rows 0.
- Therefore Global 50.00% is not persisted/active in production; per-user policy cannot be tested against a verified production Member; production transactional acceptance cannot run against a controlled account.
- Every statement in this recheck was SELECT-only; metadata reports `rows_written=0`, `changed_db=false`.
- Worker `biner` remains on version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. No Worker deployment or traffic shift occurred.
- GitHub reports `main.protected=false`; required status checks are disabled and no rulesets exist.
- Production D1 restore/undo and Worker traffic rollback are still unverified. Local snapshot-restore CI is not production restore or Worker rollback evidence.
- Public/auth browser acceptance and live Market Reference display were not revalidated in this run.

## 6. Acceptance matrix

| Item | Status |
|---|---|
| BATCH_QUOTA retirement amendment | **CLOSED** |
| Main Koin backend unit/regression acceptance | **PASS** |
| Real SQLite D1 Koin transaction integration | **PASS** on isolated database |
| Canonical symbol migration/history preservation | **PASS** on isolated D1 |
| Member API/UI integration | **MERGED**, CI #1286 PASS; browser acceptance pending |
| Current-main full CI through migration 0030 | **PASS**, #1292 347/347 |
| Local snapshot restore workflow source/test | **PASS** (#1288); fresh snapshot workflow dispatch pending |
| Owner security CI | **IN PROGRESS**, PR #102 #1291 |
| Independent Owner security review | **NOT DONE** |
| Production Global 50% seed / migration 0029 | **NOT APPLIED** |
| Production migration 0030 | **NOT APPLIED** |
| Verified production Member / production Owner | **NONE** |
| Production transaction acceptance | **NOT RUN** |
| Production D1 restore/undo | **NOT VERIFIED** |
| Worker production rollback | **NOT VERIFIED** |
| Branch protection / required checks | **NOT ENABLED** |
| Public/auth browser and live Market Reference acceptance | **NOT REVALIDATED** |

**Decision: GATE 0 remains NO-GO.** Product-mode discrepancy and mainline Member backend integration are closed. Code and isolated D1 acceptance pass. Owner security review/CI, production eligibility/state, refreshed snapshot execution, production rollback, branch governance, and public/browser acceptance remain open. No production migration, seed, Koin credit, round, settlement, deployment, traffic shift, restore or rollback was executed in Run 206.
