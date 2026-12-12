# BINER v1.1 — Execution State

Updated: 13 December 2026  
Active source: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
Source SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
Repository: `aryaandrayugabali01-hue/bin`  
Branch: `work/gate0-koin-engine-2026-12-11`  
PR: #38 (draft)

## Verified baseline

- The authoritative package hash matches the repository baseline manifest.
- Existing Worker: `biner`.
- Existing production D1: `biner-db`, database ID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- The last live production inspection was read-only and found no Koin Engine tables. Production remains on the pre-Koin schema.
- The current branch keeps `KOIN_ROUND_ENGINE_READY=false`; no remote migration, production data mutation, secret change, or Worker deployment was run.

## Current CI evidence

Latest successful run before the current schema/refund cleanup:
- Run: `49028611450`
- Tested HEAD: `30b434079faf8523b601e875e9809fe7e72767c7`
- D1 migrations: passed.
- Zero-balance provisioning and immutable Member/house ledger checks: passed.
- Round-state and technical-refund schema checks: passed.
- `npm run check && npm test`: **405 passed, 0 failed**.

Any code/schema/workflow changes after that HEAD must pass a fresh run before they are marked verified.

## Candidate implementation status

| Component | Current status |
|---|---|
| Zero-balance Member account provisioning | Implemented in candidate; local D1 CI passed |
| Append-only Member Koin ledger | Implemented in candidate; local D1 CI passed |
| Manual Admin credit and signed house counter-ledger | Implemented in candidate; local D1 CI passed |
| Global / Per User immutable Winrate policies and audit | Implemented in candidate; prior regression suite passed |
| Approved stakes and five durations | Rule validation implemented |
| Admin Winrate acceptance snapshot | Stored as immutable `accepted_outcome` and `policy_context_at_open` |
| Active Member round disclosure | Accepted scope, Winrate, mode and versions visible; outcome/payout hidden until terminal state |
| Win/loss settlement | Atomic Member ledger + signed house counter-entry candidate; end-to-end D1 transaction proof still required |
| Technical refund | Schema state exists; actual account/ledger refund transaction remains to be implemented |
| Per-round scheduler/recovery | Not implemented; one-minute Cron alone is insufficient for 15-second rounds |
| Concurrent exact-once / response-loss tests | Not yet proven on the actual round functions |
| Member A/B isolation and role matrix | Still open |
| Backup/restore and rollback | Still open |

## Current round and accounting invariants

- Every accepted round captures the effective Admin Winrate and outcome-engine inputs once. Subsequent policy updates cannot rewrite its accepted snapshot.
- All five durations use the same `ADMIN_WINRATE` decision mode.
- Market Reference symbols/charts never determine the game result.
- Public `outcome` stays NULL while active/pending. A technical refund stays outcome-free.
- Win: Member receives stake plus profit; house counter-entry debits profit only.
- Loss: reserved stake is consumed; house counter-entry credits the stake.
- Technical refund: release reserved stake back to Member available balance; no house movement.
- The Member ledger and house ledger must reconcile on each completed game event.

## Next execution order

1. Complete the technical-refund transaction and local D1 exact-once tests.
2. Implement durable per-round scheduling, bounded retry and recovery using the existing Worker and D1.
3. Prove create/reserve/settle/refund concurrency and response-loss cases, Member isolation, role matrix, backup/restore and rollback. Keep readiness false until all evidence passes.

## Release decision

**GATE 0: NO-GO.**  
`KOIN_ROUND_ENGINE_READY=false`. PR #38 remains draft and unmerged. Production deployment is intentionally pending Gate 0 evidence.
