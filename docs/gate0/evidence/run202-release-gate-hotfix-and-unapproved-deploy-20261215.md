# Run 202 — release-gate hotfix and production deployment drift

**Snapshot:** 2026-12-15T04:35:53Z (11:35:53 WIB)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package verification:** ZIP integrity PASS; manifest 64/64 PASS.

## Timeline and production evidence

1. PR #93 merged as `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` while Gate 0 was still NO-GO.
2. GitHub Actions #1232 (`49463356231`) ran on that commit. Its production migration step applied `0028_winrate_multiplier_contract.sql` at 04:30:11Z; its Worker deployment completed at 04:30:16Z.
3. Cloudflare reports active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, source Wrangler, 100% allocation. The deployed source corresponds to PR #93 commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
4. The migration adds payout columns and changes settlement/policy triggers. Its historical-round backfill affected zero rows because `koin_rounds` contained zero rows.
5. Post-migration SELECT counts: users 4; Owner 0; owner_guard 0; Koin accounts 0; Koin admin operations 0; Koin ledger 0; policy versions 0; policy audit 0; batches 0; rounds 0; legacy wallets 18; legacy ledger 0.
6. Cloudflare account audit logs for the deployment window show script update/deploy/settings/schedule events but no separate D1 migration event. GitHub Actions #1232 logs identify the migration command and result.

## Product-contract drift in deployed main

- Payout profit percentage is 85–95, but the authoritative package requires 89–95.
- Migration 0028 rejects BATCH_QUOTA for both Global policy and round persistence; active specification requires PROBABILITY and BATCH_QUOTA.
- Stake bounds 100–100,000 Koin are hard-coded but not established by the active package.
- Market symbols accepted by the engine are XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, and XAGUSD.vxc, not the exact four visual references required by the package.
- Member preview and confirm use separate modal renderers; Top Up has a reachable detail screen; the result modal expects WIN/LOSS while the engine stores MENANG/KALAH.

## Safety mitigation

Commit `6106adc725e959fa5e522cae4afece0e0b791d27` on main makes production deployment manual-only and requires explicit release, migration, and Worker approvals plus current Gate 0, backup/restore, and rollback evidence. Action #1233 passed 334/334 and skipped deployment. Action #1234 also skipped deployment. Main remains unprotected at the GitHub branch API level.

## Auth review progress

PR #89 candidate head `094fc0d25c6bef44ce94a61021bb98fec02f9bab` now enforces Owner guard in session lookup, adds CSRF Origin/Sec-Fetch checks, and retains successful registration attempts in the per-IP limiter. The rate-limit bypass was fixed and covered by tests. Exact-head Action #1235 passed 356/356. No independent review is recorded; PR is 9 commits ahead/7 behind current main and remains open.

## Backup/restore blocker

Existing restore workflow run #4 failed before export because `CLOUDFLARE_D1_BACKUP_TOKEN` was unavailable. Its candidate ref is stale and expects migration 0023, while production has 0028. No restore was attempted. The current Time Travel bookmark is `00000372-00000008-00005142-a8759bae458ead35f5bc8b7a48341c28`.

## Change accounting

- This run's D1 inspection statements: SELECT-only, `rows_written=0`.
- Overall production D1 schema changed via external Action #1232; do not mark the whole run `changed_db=false`.
- Worker changed via Action #1232. This run did not issue the deployment.
- No Koin balance, ledger, policy, batch, round, settlement, or provisioning rows were created by the deployment/migration.
- Public/auth view function blocks remained byte-identical between pre-merge and current main. HTTP status and screenshots for the new Worker version remain BELUM DIKETAHUI.
