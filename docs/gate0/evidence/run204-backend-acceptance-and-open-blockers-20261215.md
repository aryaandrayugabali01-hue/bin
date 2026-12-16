# Run 204 — backend acceptance and open Gate 0 blockers

**Captured:** 2026-12-15T12:35:00+07:00 (Asia/Jakarta)  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Main HEAD at capture:** `9934ae589d8e1bae75135cf0c80463d4b1d9ca17`  
**Decision:** `GATE0_DECISION: NO-GO`

## 1. Current-main CI and pull-request validation

- Main run #1241 / `49469677779`: validation SUCCESS; source packing, full isolated local D1 migration history, `npm run check`, and `npm test` succeeded. Production deploy job SKIPPED.
- Owner/security PR #89 head `094fc0d25c6bef44ce94a61021bb98fec02f9bab`: validation run #1235 / `49463952053` SUCCESS; reported test total **356/356**. Production deploy job SKIPPED. No submitted independent security review exists. PR base SHA `ab8c9fb04bb72b0e9b34ad52682f1f2f52b4e0ec` differs from current main; final-main integration/revalidation and independent review are still required.
- Member API integration PR #96 head `db465ff16b970ac92c254f95708a50089dc4224a`: exact-head run #1245 / `49470740997` SUCCESS; source packing, isolated local D1 migrations, check and tests passed. Production deploy job SKIPPED. PR remains DRAFT and unmerged. Earlier run #1242 failed; the later exact-head run #1245 is the valid result.
- PR #96 intends to bind existing Member Home/Arena/Log/statistics/round detail/ledger screens to authenticated Koin APIs, preserve the single confirm flow and idempotent retry behavior, and keep Top Up unavailable. CI success does not yet prove browser-level integration or production transactions.

## 2. Backend source acceptance vs production acceptance

**Source-level evidence present:**
- Main contains Koin account, admin operation, immutable ledger, policy versions/audit/control, batch compatibility and round tables in migrations 0023–0028.
- Server-side Global/Per User Winrate resolver, effective policy snapshot, CSPRNG outcome, idempotent round creation/provisioning, conditional one-way settlement, trigger-based reservation/settlement and immutable ledger are implemented in `src/koin-engine.js` and migrations.
- Per-round amount range is 100.00–100,000.00 Koin; positive Koin amount rounding is ROUND_UP to 0.01. Duration set in the current public contract is 15, 30, 45, 60, 300 seconds.
- Winning total return is 1.85x–1.95x including stake; profit component is 85%–95%, selected only after MENANG. KALAH consumes the full reserved stake and returns 0. The range applies to UP and DOWN. Admin may only set Winrate percentages, not payout/multiplier.
- Admin sliders Global and Per User are in main via PR #95; both 0.00–100.00, step 0.01, save on release. Initial Global policy is seeded by migration 0029 only when no Global row exists.
- Scheduled due-round recovery is registered in Worker configuration for every minute; source regression tests cover concurrency, idempotency and recovery behavior.

**Limitations to acceptance:**
- Passing automated test suite is local/isolated CI evidence, not a live Worker/D1 transaction test.
- Production has no Koin accounts, credits, rounds, ledger events or policy records, therefore balance-ledger non-empty reconciliation, duplicate order, real concurrent settlement, and transient-error recovery against a production-shaped controlled account remain UNEXECUTED.
- No verified Member exists, so Per User override acceptance against an eligible account remains UNEXECUTED.
- No production Owner account/owner_guard row exists. Security fix is PR #89, not merged and not independently reviewed.
- Member runtime UI integration is PR #96, not merged, despite exact-head CI passing.
- Public browser screenshot / route and Market Reference acceptance must be refreshed against the exact release Worker before GO.

## 3. Current production D1 — read-only recheck

- Latest applied migration: **0028**. Migration **0029** is present in main but not applied.
- Koin schema objects: 8.
- Rows: users 4; active Members 3; verified active Members 0; Owner 0; owner_guard 0; Koin accounts 0; rounds 0; ledger rows 0; policy versions 0; policy audit rows 0.
- Global Winrate 50.00% is therefore a source default ready for migration 0029, not an active persisted production policy.
- Each production SQL statement was SELECT-only; D1 metadata reports `rows_written=0`, `changed_db=false`.

## 4. Release / recovery / governance

- Current deploy workflow is manual-only; release, D1 migration and Worker approvals plus Gate 0 GO, backup/restore evidence, Worker rollback evidence and change reference are required.
- Production D1 backup export/restore/undo has not completed. Earlier workflow run #4 was blocked before export by missing `CLOUDFLARE_D1_BACKUP_TOKEN`; previous D1 local export/restore tests are not production restore evidence.
- Worker rollback has only been rehearsed locally. Production traffic rollback is not proven.
- GitHub API shows `main.protected=false`, protection disabled, no required status checks, and no repository rulesets. No branch protection setting was changed by this run.
- The official Gate 0 source package describes both PROBABILITY and BATCH_QUOTA with isolated Global/Per User batches. Current main contract and migration 0028 restrict active round policy to PROBABILITY and retain batch tables only for compatibility. **Explicit BOS/product-authority confirmation that BATCH_QUOTA is retired is required before this difference can be accepted as closed.**
- The 15 December payout decision in current main chooses 0.85–0.95 profit (1.85x–1.95x total return). That differs from the earlier source package payout factor 0.89–0.95. Current main documents the newer decision; final product-authority provenance should be recorded as a formal amendment to the reference package before Gate 0 GO.

## 5. Acceptance checklist

| Acceptance | Result |
|---|---|
| Source packing / static checks / full CI | PASS on main #1241 |
| Koin unit/regression + isolated local D1 migrations | PASS through main #1241 |
| Owner auth/CSRF remediation automated tests | PASS on PR #89 #1235; independent security review and merge pending |
| Member API UI integration tests | PASS on PR #96 #1245; draft/unmerged and browser acceptance pending |
| Global seed 50% in production | NOT RUN; migration 0029 unapplied |
| Verified Per User override | NOT RUN; verified active Member count is zero |
| Duplicate / concurrent / recovery on controlled production-shaped D1 account | NOT RUN |
| Non-empty balance vs immutable ledger reconciliation | NOT RUN; production has zero accounts/ledger rows |
| D1 production backup/restore/undo | NOT PASS |
| Worker production traffic rollback | NOT PASS |
| Exact Worker public/auth/browser and market reference acceptance | PARTIAL / NOT REVALIDATED |
| Branch protection/review enforcement | FAIL / NOT ENABLED |
| Original PROBABILITY + BATCH_QUOTA product parity | OPEN — explicit superseding decision required |

**Decision remains NO-GO.** Code-level backend is materially implemented and CI-covered. Product parity, Owner independent review and integration, controlled transaction acceptance, production recovery and release governance remain open. This report does not authorize migration 0029, production provisioning or live round activation.

## 6. Change accounting

- Only GitHub report/checkpoint documents were changed on the audit branch.
- Cloudflare production statements were read-only SELECTs. No D1 migration, seed, policy, account, credit, round, settlement or reconciliation mutation was executed.
- No secret update, Worker deployment, traffic shift, restore or rollback was performed.
