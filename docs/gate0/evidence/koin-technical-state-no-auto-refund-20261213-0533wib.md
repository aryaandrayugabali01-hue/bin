# Run 127 — Koin technical-state recovery, write readiness, and legacy boundary

**Timestamp:** 2026-12-13T05:33:02+07:00  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Package integrity:** 64/64 manifest entries verified after extraction.

## Baseline identity and production read-only snapshot

- Repository `aryaandrayugabali01-hue/bin`, branch `main`, full SHA `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- Worker `biner`: deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; deployed version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` at 100%.
- Domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Read-only D1 inventory: 19 tables, 22 applied migrations; row counts: users 4, wallets 18, legacy ledger 0, positions 0, owner_guard 0, auth_identities 3, sessions 3.
- Read-only sqlite_master check found no `coin_accounts`, `coin_ledger`, `coin_rounds`, `coin_house_ledger`, `winrate_policy_versions`, `winrate_policy_audit`, or `winrate_batches` tables. Only the generic `idempotency_requests` table matched the search.
- D1 query metadata: `rows_written=0`; `changed_db=false`. No production SQL writes, migration, export, restore, or DML was run.

## PR #38 — Koin candidate current head and technical-state behavior

- PR remains draft/unmerged. Current head after the safety-gate change: `aa10e42eb432f8d420c175601a0eba90646d6c7a`.
- Earlier no-auto-refund patch commit: `42fcff60dd429e48fe5d515a8de20086643b330f`. Exact Actions run #638 (`49034835373`) passed: 412 tests, 412 passed, 0 failed; local D1 migration and Koin provisioning/ledger/state-machine checks passed; production deploy job was skipped.
- Source audit found the prior candidate automatically called `refundKoinRound` after settlement retry exhaustion and on invalid accepted outcome, house counter-posting, or balance-limit invariants.
- Candidate fix replaces scheduler/settlement automatic refunds with server-record reconciliation: `markKoinRoundReconciliation` writes `RECONCILIATION_REQUIRED` and audit evidence; the alarm no longer imports/calls `refundKoinRound`; settlement invariant failures no longer invoke the refund helper.
- Regression tests added for scheduler reconciliation without automatic refund and settlement invariant quarantine. These changes are included in CI #638 and passed.
- A second safety patch adds `KOIN_ADMIN_WRITE_READY`, default-disabled in the existing Worker config. Admin credit, policy-save, and global-pause writes now fail closed unless explicitly enabled. The latest head `aa10e42...` has not yet produced a new Actions run; this second patch is **not CI-verified**.
- `KOIN_ROUND_ENGINE_READY=false` remains in force. No production deployment occurred.

### Remaining critical Koin gaps

- `RECONCILIATION_REQUIRED` is treated as a stop state by the Durable Object alarm and the alarm clears after recording it. No Admin/manual resolver or complete server-record reconciliation endpoint exists. The status is technical, not a game outcome, but the required recovery path is incomplete.
- The exported `refundKoinRound` helper remains available for a future explicit resolution path; no scheduler or settlement path calls it after the patch.
- No integration test changes policy after acceptance and proves the accepted round remains invariant.
- Round snapshot contains accepted scope/target/rate/version/mode/batch/effective time/acceptance time/ticket/outcome. Actor/reason/status remain in immutable policy-version/audit rows referenced by version; completeness of the round snapshot contract still needs an explicit acceptance test.
- A/B resource ownership is applied in member summary/history/round/detail SQL through the server session's `user.id`, but no comprehensive two-account tampering suite covers history, round detail, stats, notifications and profile. Stats, notification and profile API coverage is not present.
- The readiness flag previously guarded only round creation/sweep. The latest unverified patch now separately blocks Admin credit/policy/pause writes unless `KOIN_ADMIN_WRITE_READY=enabled`.

## Outcome and Market Reference boundary

- Current PR #38 candidate resolver uses the server-side accepted policy and secure random ticket; `createRound` does not call Market Reference/provider code to decide MENANG/KALAH.
- The accepted result domain is MENANG/KALAH; `outcome` remains null until settlement and the Member API hides the accepted outcome until settlement.
- Market symbol/direction are accepted as round metadata, not as outcome inputs. The Koin Member renderer still has static reference placeholders; provider timestamp, freshness/stale, reconnect and error states are not wired.
- Current main still has no Koin API/schema and remains on the legacy implementation.

## PR #44 — legacy decommission candidate

- Latest branch head `4fd7d30d682a82e0c5e4e4f55635f35627b8d7e3`; exact Actions run #648 (`49035043264`) passed `npm run check && npm test`: 359/359, 0 failed; production deploy job skipped.
- Candidate disables legacy financial/trading routes unless `BINER_LEGACY_FEATURES=enabled`; `wrangler.jsonc` sets the variable to `disabled`, and `/api/config` now reports the same fail-closed default as the route guard.
- Candidate removes legacy wallet-row creation from Google OAuth registration (with regression test) and removes retired legacy destinations from the Admin global drawer.
- Prior run #637 had 36/359 failures because old runtime tests still expected retired endpoints to return 200/401. Latest branch explicitly opts legacy runtime tests into `BINER_LEGACY_FEATURES=enabled` while keeping the production/default path disabled; latest CI #648 is green.
- External consumers of the retired Dipay, deposit/withdrawal, exchange, trading and MOU endpoints remain **BELUM DIKETAHUI**. PR #44 remains unmerged and undeployed pending consumer-impact evidence.

## Gate 0 decision

**NO-GO.** Current production main has no Koin schema/API; Owner bootstrap readiness remains unresolved; candidate Koin recovery is incomplete; latest Koin Admin-write gate is not yet CI-verified; public baseline screenshot provenance, external consumer inventory, rate-limit/CORS, backup/restore and release/rollback evidence remain incomplete. No production resource or user data was changed.
