# Run 306 — latest user decisions, Owner regression and Gate 0 recheck

Audit timestamp: 2026-12-18T15:02:00Z (2026-12-18 22:02 Asia/Jakarta)  
Mode: GitHub/source review + isolated Wrangler D1 QA + read-only production inspection  
Decision: **GATE 0 NO-GO**

## 1. Decision precedence clarified by the project owner

The project owner explicitly instructed on 18 December 2026:

> If there is a mismatch, use the latest decision. If uncertain, ask me.

This latest direct instruction resolves the prior ambiguity in Run 304/305 about whether the 11 December ZIP overrides later explicit project decisions. The active ZIP remains baseline documentation for requirements that have not been changed. Later direct project-owner decisions take precedence for the exact fields they explicitly amend.

The latest explicit project decisions recorded in this project conversation (15 December 2026) are:

| Item | Latest decision used |
|---|---|
| Initial Global Winrate | 50.00% |
| Admin controls | Global Winrate and Per User Winrate only |
| Policy outcome distribution | PROBABILITY only |
| BATCH_QUOTA | Removed from BINER v1.1 |
| New round stake | 100.00–50,000.00 Koin |
| Winning total multiplier | Random 1.85x–1.95x including stake |
| Winning profit component | 85%–95% of stake; separate from Winrate |
| Loss | Entire round stake is consumed |
| Payout control | System-generated, not an Admin-configurable policy |

Thus the older ZIP clauses for BATCH_QUOTA, 0.89–0.95 profit, or unspecified nominal stake limits are superseded by the owner's later explicit decisions for this release. Do not reopen BATCH_QUOTA as a blocker or restore it based on the earlier ZIP. If a future source file contradicts these values, use this table unless the owner issues a newer amendment.

## 2. Migration 0031–0033 reconciliation

Current main migrations and tests now agree with the latest owner decisions:

- `0031_seed_global_winrate_50.sql`: initializes Global Winrate at 50.00% with an audit event, idempotently and only when no Global policy exists and an active privileged actor is available.
- `0032_koin_max_stake_50000.sql`: enforces 100.00–50,000.00 Koin for new rounds while preserving historical rounds.
- `0033_retire_batch_policy_writes.sql`: rejects new BATCH_QUOTA policy and batch-record writes while preserving historical records.
- `0028_winrate_multiplier_contract.sql`: separates Winrate from system-generated winning profit and enforces 85%–95% profit / 1.85x–1.95x total return including stake.

These changes are now treated as aligned with the latest project decisions. They are not applied to production yet.

## 3. Owner bootstrap QA and PR review

PR #125 added the missing simultaneous first-claim regression directly on top of current main and is merged:

- PR: https://github.com/aryaandrayugabali01-hue/bin/pull/125
- Test head: `9c9485d5054e835275470abfca148654e434af13`
- Merge commit: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`
- Exact-head CI #1924: **SUCCESS**, 412 passed, 0 failed, 0 skipped, 0 TODO.
- Four-way concurrent first-claim test: **PASS**.
- Entire migration history applied to Wrangler local D1; production deploy job skipped.

The test proves one HTTP 200 winner and three HTTP 409 conflicts; one active Owner; singleton guard pointing to the winner; one Owner session and one bootstrap audit; three losing Member sessions preserved and their roles unchanged; and winner session authorization on a protected Owner route.

PR #102 remains open and unmerged. Its branch is stale/diverged from current main (82 commits; GitHub reports not mergeable). Its older isolated-D1 tests passed on the PR head (381 pass, 0 fail, 0 skipped, 3 TODO), but the branch cannot be merged as-is. A technical review and correction about current-main auth mode and the latest product contract were posted. PR #125 now carries the missing concurrency regression on current main; do not merge the stale PR #102 wholesale.

Main push CI for merge commit `a50563416a4ae7a969aeba8c26a7555a7058b4a5` was run #1925 and was still running at this evidence timestamp. This must be rechecked before a GO decision.

## 4. Production Owner state — read-only

Cloudflare current production observations:

| Item | Result |
|---|---|
| Worker | `biner`, version 89 |
| Active traffic | 100% to version 89 |
| Active deployment | `f5623454-2c7c-451e-a0c2-fb59e28edff1` |
| D1 | `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| Applied D1 migrations | 28, latest `0028_winrate_multiplier_contract.sql` |
| Pending main migrations | 0029–0033 |

Read-only aggregate state:

- Owner users: 0; active Owner users: 0.
- `owner_guard`: 0; valid Owner-to-guard matches: 0; unexpired Owner sessions: 0.
- Koin accounts/ledger/rounds/policies/policy audits/batch records: all 0.
- Worker secret metadata currently lists only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` secret binding names are absent.

Secret values were not read. Production inspection used SELECT-only D1 queries; Cloudflare reported zero rows written and `changed_db=false`. A D1 time-travel bookmark exists, but no export/restore rehearsal has been completed.

## 5. Remaining release blockers

The product-contract mismatch in Run 304/305 is closed by the latest owner decision. The following blockers remain:

1. **Production Owner custody and identity:** no designated production Owner identity, bootstrap approver, secret custodians, recovery authority or emergency revocation authority is recorded. The permitted relation between the authenticated Member to be promoted and configured Owner login identity remains unresolved.
2. **Production secret bindings:** Owner binding names are absent. A controlled Owner setup requires the approved identity/custody details and secure provisioning procedure.
3. **D1 restore proof:** a bookmark is available, but a completed export and isolated restore/integrity rehearsal are not evidenced.
4. **Worker rollback proof:** an actual rollback rehearsal and immutable evidence are absent.
5. **Market Reference:** PR #124 provider access, exact pair support, plan/quota, freshness and 429/backoff acceptance remain open under Run 304.
6. **Public baseline:** live HTTP status and same-version public/legal screenshots remain incomplete.
7. **Final CI:** exact main push run #1925 must be SUCCESS after the PR #125 merge.

## 6. Decision

**GATE0_DECISION: NO-GO**

The Owner concurrency regression and latest product contract are now reconciled. Production is still not ready because Owner custody/bindings, backup/restore, rollback, market-feed and public baseline evidence remain incomplete. No production Owner, secret, migration, Koin data, Worker version or traffic was changed.

### Next exact tasks

1. Recheck exact-main CI #1925 and finish non-production Market Reference/public-baseline acceptance.
2. Complete D1 export and isolated restore, plus Worker rollback rehearsal, with evidence.
3. Obtain the one missing production Owner identity/custody decision before configuring any Owner secrets or provisioning the Owner account.

No production provisioning or deployment is approved by this run.
