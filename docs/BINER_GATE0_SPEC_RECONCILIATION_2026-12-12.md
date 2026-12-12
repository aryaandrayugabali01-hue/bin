# BINER v1.1 — Gate 0 Specification Reconciliation

Updated: 13 December 2026  
Repository: `aryaandrayugabali01-hue/bin`  
Branch: `work/gate0-koin-engine-2026-12-11`  
Pull request: #38 (draft)

## 1. Authoritative package

Active package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

This document is a reconciliation aid. The ZIP README and final product decision files remain the controlling authority:
- `00_PANDUAN/02_KEPUTUSAN_PRODUK_FINAL.md`
- `00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`

## 2. Locked product contract

1. Koin is an internal, closed-loop game balance. It is not cash, a deposit, payment method, withdrawal balance, or Member-to-Member transfer.
2. A Member Koin account starts at `0.00`. New allocation is manual Admin credit, with target, amount, reason, actor, timestamp, idempotency and audit.
3. Koin precision is `0.01`. Server-side amount conversion uses integer minor units and ROUND_UP as specified.
4. Approved round stake is `100.00–50,000.00 Koin`, inclusive.
5. Approved round durations are `15s, 30s, 45s, 60s, 5m`.
6. Admin Winrate Global / Per User determines every round outcome. The effective policy is selected and snapshotted at acceptance; later policy edits affect newly accepted rounds only.
7. Probability and Batch Quota are the allowed distribution modes. Per User changes only its target's Winrate; distribution mode and batch settings inherit Global.
8. Only `MENANG` and `KALAH` are game outcomes. Technical state values such as `PROCESSING`, `DLQ`, `RECONCILIATION_REQUIRED`, and `VOID_REFUNDED` are not game outcomes.
9. A win uses a randomized factor from `0.89–0.95` in 0.01 steps. Total return is stake plus winning value. A loss consumes the full stake.
10. Market Reference is visual only and is not an outcome input.

## 3. Current candidate implementation

The existing draft PR #38 branch currently contains:
- zero-balance account provisioning and an immutable Member ledger;
- audited, idempotent Admin credit and signed internal house counter-ledger;
- immutable Global / Per User policy versions and audit records;
- accepted-round policy/outcome snapshot fields and Member API disclosure of the accepted Winrate while withholding the result until settlement;
- a single `ADMIN_WINRATE` decision mode for all five durations;
- settlement candidate with Member and house counter-postings in one D1 batch;
- fail-closed creation and settlement guards while Gate 0 remains incomplete.

Earlier candidate notes that described policy selection at expiry, a `HYBRID_5M` mode, or market-direction settlement are obsolete. They are not part of the active product contract or current implementation target.

## 4. Verified evidence

- Authoritative package SHA-256 matches the repository baseline manifest.
- GitHub Actions run `49028611450`, tested head `30b434079faf8523b601e875e9809fe7e72767c7`, passed all checks:
  - source pack and dependency install;
  - all D1 migrations on an isolated local database;
  - zero-balance provisioning and immutable ledger;
  - Koin round state machine and technical-refund schema constraints;
  - `npm run check && npm test`: 405 passed, 0 failed.
- This CI result verifies the tested head only. Changes committed after that head require a new successful CI run.
- Live production inspection was read-only. The existing Worker `biner` and D1 `biner-db` are still on the pre-Koin production schema; no Koin tables were present at the inspection time.

## 5. Remaining Gate 0 blockers

1. Wire a real technical-refund transaction that restores the entire reserved stake, releases the reservation, records an immutable Member ledger event and audit, and writes no house-ledger movement.
2. Add durable per-round scheduling and restart recovery. Existing Worker Cron runs once per minute and cannot guarantee a 15-second round's settlement timing.
3. Prove exact-once settlement/refund under concurrent delivery, retry, worker restart and lost response.
4. Prove Member A/B data isolation and Owner/Admin/Member authorization.
5. Run D1 integration tests against the actual create/reserve/settle/refund functions, not just isolated schema guards and static checks.
6. Complete backup/restore, public-page baseline and tested rollback before production migration.
7. Apply the migration and deploy only after every release gate has verified evidence.

## 6. Release decision

**GATE 0: NO-GO.**  
`KOIN_ROUND_ENGINE_READY=false`. PR #38 stays draft, no merge, no production migration, and no deployment. No new Worker, database, domain, or repository is required by this plan.
