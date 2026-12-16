# Run 203 — live production, Winrate mainline, and release boundary refresh

**Captured:** 2026-12-15T12:14:18+07:00 (Asia/Jakarta)  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Current main HEAD:** `0f531fa2e4e44ded7f15af839a466540c62b5693`  
**Current Gate 0 decision:** `NO-GO`

## 1. Mainline and CI

- PR #95 (Global/Per User Winrate sliders and initial Global default) is merged to `main`.
- Merge commit: `3f30cd459e585ad9b5e0c99b1bbe8dd283814483`; PR head: `6f350c8b02629f04bb6b597ab95b694da38df636`.
- Exact PR validation run #1238 / `49465939682`: SUCCESS; source pack, local D1 migrations through 0029, `npm run check`, and `npm test` passed, **338 passed / 0 failed**.
- Current main commit `0f531fa2e4e44ded7f15af839a466540c62b5693` records the merged state and release boundary. Main push run #1240 / `49466202963`: validation SUCCESS; production deploy job SKIPPED.
- `.github/workflows/deploy.yml` now restricts production migration/deploy to manual `workflow_dispatch` and requires explicit release, migration, Worker, Gate 0 GO, backup/restore, rollback, and change-reference inputs. No deployment was triggered by run #1240.

## 2. Current production Worker and D1 — read-only verification

- Cloudflare Worker `biner`: active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; Worker version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at **100% traffic**.
- Existing domain `biner.my.id` and D1 binding `DB` to `biner-db` remain attached. Scheduled trigger is present.
- Production D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Latest applied migration is **0028** (`0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11` UTC). Migration **0029** (`0029_seed_global_winrate_50.sql`) is present in main but **not applied** in production.
- Production schema contains eight Koin tables: `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_policy_audit`, `koin_policy_batches`, `koin_policy_control`, `koin_policy_versions`, and `koin_rounds`.
- Live SELECT counts: users 4; active Admin 1; active Members 3; verified active Members 0; Koin accounts 0; rounds 0; Koin ledger rows 0; policy versions 0; policy audit rows 0.
- No Owner user is present in the live role/status grouping. No Member is verified; therefore Per User override selection remains unavailable.
- Policy query returned no rows. Thus **Global Winrate 50.00% is defined and seeded by migration 0029 in source, but is not yet persisted/active in production**.
- All D1 statements in this run were SELECT-only. Cloudflare query metadata reported `rows_written=0` and `changed_db=false`. No production SQL write or migration ran.

## 3. Current product and implementation decisions

- Admin controls only Global and Per User Winrate percentages.
- Initial Global Winrate: **50.00%**. Global is fallback for Members without an active/effective override.
- Both Admin sliders use 0.00%–100.00%, step 0.01%, with auto-save on release. Per User is restricted to an active, verified Member.
- These slider changes are merged in main but are **not yet part of the currently deployed Worker version**; run #1240 skipped deployment.
- Admin does not configure payout/multiplier or distribution parameters.
- System-generated win payout is a random profit component of **85%–95%** in 1% steps, using secure randomness only after MENANG. Total return is **1.85x–1.95x including the original stake**, identically for UP and DOWN. KALAH returns 0 from the reserved stake.
- Terminology reconciliation: `0.85–0.95` is the profit component; `1.85x–1.95x` is the total multiplier including stake. These are mathematically consistent and are not competing payout rules. Historical Gate 0 text claiming a required 0.89–0.95 factor is superseded by the 15 December decision and the current `KOIN_WINRATE_MULTIPLIER_CONTRACT.md`.
- Per-round stake boundary is **100.00–100,000.00 Koin**, enforced by migration 0026 at the database boundary.
- Mainline includes `src/koin-engine.js`, Koin migrations 0023–0029, Admin policy API/UI, round snapshot and settlement guards, and regression tests. Production migration history is at 0028 and current runtime has no Koin account/round/policy rows, so end-to-end operational acceptance is not established.

## 4. Release / Gate 0 blockers still open

1. Production default policy is not seeded: migration 0029 is unapplied; no Global policy version or policy audit event exists. New rounds must remain fail-closed until a valid active Global policy is created.
2. There are no production Koin accounts or authorized controlled test Member balances. Three active Members exist, but zero are verified; no Per User override can be safely accepted or production A/B settlement tested.
3. No production Owner account is present. The previous Gate 0 review still flags Owner session/CSRF security remediation and independent review as unresolved; passing candidate CI alone is not evidence of production deployment/acceptance.
4. D1 local export/restore and local Worker rollback rehearsal have passed historically, but production D1 restore/undo and production Worker traffic rollback have **not** been rehearsed. The latest release-gate report records the backup workflow blocked by unavailable `CLOUDFLARE_D1_BACKUP_TOKEN` and a stale candidate migration baseline.
5. Public/auth page acceptance, external API consumer inventory, and exact Market Reference acceptance remain incomplete or not freshly evidenced in the latest decision record.
6. GitHub main branch protection/required-review configuration was previously observed absent; this remains a release-governance risk unless reverified and corrected separately.

**Decision: GATE 0 remains NO-GO.** The backend source and CI are materially more complete than the prior report stated, but the production data/policy state and operational recovery evidence do not satisfy release acceptance. Do not describe the 50.00% default, slider UI, or full production round flow as active until the controlled release and live acceptance are complete.

## 5. Change accounting

- Read-only Cloudflare architecture inspection and D1 SELECTs only.
- GitHub changes are audit/documentation updates on `audit/gate0-v11` and this report's mainline checkpoint only.
- No production D1 migration, policy seed, Koin credit, balance change, round, settlement, secret change, Worker deployment, traffic shift, restore, or rollback was executed.
