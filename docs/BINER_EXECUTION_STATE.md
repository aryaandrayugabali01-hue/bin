# BINER Execution State

**Status:** Gate 0 NO-GO  
**Active product authority:** exact final ZIP, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Latest verified timestamp:** 2026-12-19T03:27:32+07:00 (Run 314).

## Live Gate 0 records

The current ledger and decision matrix are tracked on the existing non-production branch `audit/gate0-v11`:

- [Progress ledger](https://github.com/aryaandrayugabali01-hue/bin/blob/audit/gate0-v11/docs/gate0/PROGRESS_LEDGER.md)
- [Gate 0 decision matrix](https://github.com/aryaandrayugabali01-hue/bin/blob/audit/gate0-v11/docs/gate0/GATE0_DECISION.md)
- [Run 314 evidence](https://github.com/aryaandrayugabali01-hue/bin/blob/audit/gate0-v11/docs/gate0/evidence/run314-owner-bootstrap-koin-write-gate-20261219-0327wib.md)

The audit branch is the live record; do not treat an untracked local path or a stale candidate-branch copy as the current ledger.

## Current repository and production baseline

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Production Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Domain: `https://biner.my.id`.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1: 28 applied migrations through `0028_winrate_multiplier_contract.sql`; Owner 0, `owner_guard` 0; Koin accounts, ledger, rounds, policy versions, batches, and Admin provisioning operations 0.
- Global Koin policy-control singleton currently has `is_paused=0`. Production SQL this run was SELECT-only; `rows_written=0`, `changed_db=false`.
- Worker v89 secret metadata has Admin and Google OAuth names only. Owner credential/bootstrap-key names are absent; secret values were not read.

## Active non-production work

- PR #102 remains open/non-mergeable and is not the current Owner candidate.
- PR #126 is the current-main Owner security candidate, branch `candidate/gate0-zip-contract-owner-20261219`, latest recorded head `6babdd4e45aa2958535168232a1a590c2060f581`, draft/open. Candidate `AGENTS.md` and this state file link to the tracked Gate 0 records on `audit/gate0-v11`.
- Exact-head CI for the preceding candidate commit `7e7751f7ac9e41be4660331aab0a42514903ec99` passed 412/412 with 0 skipped, including real Wrangler/isolated-local-D1 Owner bootstrap, recovery, and concurrent first-claim tests. A new validation run for head `6babdd4e45aa2958535168232a1a590c2060f581` was in progress at the last check; the later state-file-only update still needs exact-head validation.
- Automated review on the prior head found a P2 mismatch between advertised payout/stake configuration and runtime. The P1 checkout-path issue is addressed by the direct links above; a fresh automated review was requested. No independent human security approval is recorded.

## Critical Gate 0 blockers

1. Production Worker v89 does not enforce `owner_guard` in `currentUser`; `/api/owner/bootstrap` is routed through `biner_owner_session` before the first Owner exists, and its writes are separate rather than atomic.
2. Owner identity/custodian/approval/recovery authority and production Owner secret bindings remain BELUM DIKETAHUI/absent.
3. Koin Admin policy and provisioning POST routes are live; Global Pause is off. Koin data is empty, but the write surface can create policy/provisioning state.
4. Current source and applied migrations conflict with the active ZIP: BATCH_QUOTA is disabled; payout is 85–95% / 1.85x–1.95x instead of factor 0.89–0.95 / total 1.89x–1.95x.
5. Initial Global Winrate and fixed stake bounds are BELUM DIKETAHUI in the active ZIP.
6. Public route HTTP/screenshot baseline, complete A/B resource-ID isolation, D1 restore rehearsal, and Worker rollback rehearsal remain incomplete.

## Production safety statement

During Gate 0, no production Worker, D1, traffic, public/auth page, balance, ledger, round, settlement, user, session, or secret was changed. No production DDL/DML, migration, provisioning, or deployment occurred.

**Next exact task:** `G0-RUN315-OWNER-SESSION-DRIFT-AND-KOIN-ADMIN-ROUTE-ISOLATION-QA` — synthetic local D1 tests for stale Owner session rejection, Admin/Owner cookie separation, Member/Admin route denial, and A/B resource-ID ownership checks.
