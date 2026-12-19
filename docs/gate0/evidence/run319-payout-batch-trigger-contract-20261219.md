# Run 319 — payout, BATCH_QUOTA, and Owner bootstrap contract audit

- Timestamp: 2026-12-19T08:30:31.450+07:00 (Asia/Jakarta).
- Task: `G0-RUN319-OUTCOME-PAYOUT-BATCH-TRIGGER-CONTRACT-RECONCILIATION-QA`.
- Active product authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Pinned ZIP SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; use the existing 64/64 manifest verification in the baseline record.
- Repository: `aryaandrayugabali01-hue/bin`; current main `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; audit branch before this run `128d608d4a3646fe8da1430e2eb6c6f61effe001`.
- This is an audit/evidence-only update. No application source, migration, production resource, or production data was changed.

## 1. Owner bootstrap — isolated D1 result

Current main already contains the Owner singleton guard and a real Wrangler Worker + isolated local D1 concurrency test in `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`.

The current-main Actions run `50320485056` completed SUCCESS:
- Applied the full 33-migration history to isolated local D1.
- `npm run source:pack`, `npm run check`, and `npm test` completed successfully.
- TAP result: **412 passed, 0 failed, 0 todo**.
- Relevant tests: #194 Owner bootstrap/recovery with real Wrangler + isolated local D1 batch semantics; #195 concurrent Member bootstrap claims exactly one singleton; #196 Owner control login provisions/adopts exactly one guard-bound Owner.
- Test #195 starts four authenticated Member bootstrap requests concurrently. It asserts exactly one HTTP 200, three HTTP 409 `OWNER_ALREADY_INITIALIZED`, all losing Member sessions remain valid, one Owner row, one `owner_guard` bound to the winner, one Owner session, one `OWNER_BOOTSTRAPPED` audit event, and a valid guard-bound Owner route.
- The current-main source's `currentUser` also requires an Owner session to match `owner_guard` and requires exactly one Owner row. The bootstrap write path groups guard, role, session, and audit statements into a D1 batch.

PR #102 is OPEN, unmerged, and currently `mergeable=false`; its head is `7390f5c539a491c852227a475b2b623372671511`. Its historical isolated-D1 race test passed on its own head, but the branch is divergent/stale against current main, and its bootstrap-secret preflight model differs from current main. Listed review submissions are COMMENTED, not APPROVED. Do not merge PR #102 as-is.

PR #126 is the current non-production candidate, based on current main: OPEN, DRAFT, unmerged, mergeable. Exact head `c577c2bc6d83ba0f8801081df416bcee86d651f2`; Actions `50418365147` completed SUCCESS with **413 passed, 0 failed, 0 skipped, 0 todo**. The full 33-migration chain and tests ran on isolated local D1; its deployment job was SKIPPED. PR #126 has no independent human approval. Green CI validates the candidate's tests, not Gate 0 or production readiness.

## 2. Active ZIP contract versus current source/schema

The active package requires:
- Both `PROBABILITY` and `BATCH_QUOTA` distribution modes.
- Independent batches for Global policy and each Per User scope, with batch size, remainder/partial-batch/rounding behavior, randomized assignment order, and immutable round snapshots covered by acceptance.
- Winning profit factor `r = 0.89–0.95` in 0.01 steps, separate from outcome Winrate. For a winning stake `M`, profit is `M × r`; total payout is `M + (M × r)`, therefore total multiplier range is **1.89x–1.95x**.
- The package's data/API invariant document does not establish numeric stake minimum/maximum. Mark those values **BELUM DIKETAHUI** unless a separate dated BOS decision is formally linked.

The live production D1 database `biner-db` (UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`) was queried read-only:
- Migration history: 28 records, latest `0028`; migrations 0029–0033 are not applied in production.
- `owner_guard` rows: 0; active Owner rows: 0.
- Koin accounts, ledger, rounds, policy versions, policy batches, and policy audit rows: all 0.
- Query metadata reported `rowsWritten=0`; no DDL/DML or migration was sent.

Exact live schema/trigger findings:
1. The `koin_policy_versions` table CHECK permits `BATCH_QUOTA` only for GLOBAL, while PER_USER requires `distribution_mode IS NULL` and `batch_size IS NULL`. It therefore cannot represent an independent Per User batch.
2. Trigger `koin_policy_config_only_winrate` rejects GLOBAL `BATCH_QUOTA` and rejects any Per User distribution/batch fields.
3. Trigger `koin_round_probability_only` rejects any non-PROBABILITY round, non-null batch identifier/position, and a payout snapshot whose minimum total multiplier is not 18500 basis points.
4. Trigger `koin_round_validate_settlement` accepts `win_profit_percent` from 85 through 95 and total multiplier from 18500 through 19500. It checks the arithmetic and ceiling rounding, but admits 85–88% and 1.85x–1.88x, outside the active ZIP's allowed payout range.
5. Live trigger `koin_round_validate_stake_bounds` currently allows 100–100,000 Koin on new rounds. The active ZIP does not establish those numeric limits.

Current main migrations are not yet compliant with the ZIP:
- `0031_seed_global_winrate_50.sql` seeds 50%. The ZIP itself does not set that numeric starting value. The prior BOS instruction setting initial Global Winrate to 50% must be maintained as a separate dated amendment/addendum, not attributed to the ZIP.
- `0032_koin_max_stake_50000.sql` sets a 50,000 Koin ceiling that is not established by the active ZIP evidence. It needs a traceable BOS decision or must remain unresolved.
- `0033_retire_batch_policy_writes.sql` blocks new batch policies and batch records, directly conflicting with the active ZIP's BATCH_QUOTA requirement.

## 3. Isolated trigger predicate reproduction

Copied the exact relevant production table CHECK/trigger predicates into a disposable in-memory SQLite database. This was a trigger-only reproduction, not a full Wrangler/D1 migration run and not a production write.

Observed:
- GLOBAL BATCH_QUOTA policy: BLOCKED.
- PER_USER BATCH_QUOTA policy: BLOCKED by the Per User CHECK/trigger.
- BATCH_QUOTA round: BLOCKED.
- Legacy payout snapshot with minimum 1.85x: PASS.
- ZIP payout snapshot with minimum 1.89x: BLOCKED by the live 1.85x snapshot predicate.
- Settlement with 85%, 88%, 89%, or 95% profit: PASS; 96%: BLOCKED. The 85% and 88% passes demonstrate that the live validator admits outcomes outside the ZIP range.

The current CI suite is green because tests #105, #123, #132, and #135 on main explicitly assert the retired-batch, 1.85x–1.95x payout, 50% seed, and 50,000 cap behavior. Candidate PR #126 adds explicit mismatch tests (#124, #133, #136) that describe the differences, but does not yet implement ZIP-conformant BATCH_QUOTA and payout behavior. A passing mismatch-detection test is not acceptance of the product contract.

## 4. Live Worker and remaining Gate 0 blockers

Cloudflare control-plane read-only inspection:
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Secret binding names observed: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner binding names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent; secret values were not read.
- Cron schedule remains `* * * * *`.
- Run 317 source-provenance evidence records that v89 was built from an older source commit, not current main; its Owner guard/session parity and GET-read-only behavior are not yet production-verified.

Still open:
- Owner identity, approver, primary/backup custodian, and recovery authority: **BELUM DIKETAHUI**; no production Owner or Owner secret has been provisioned.
- Production Worker must be brought to an approved source only after the full Gate 0 release decision and recovery controls.
- D1 restore rehearsal and Worker rollback rehearsal are not complete; a Time Travel bookmark is not proof of a tested restore.
- Live A/B Koin ownership isolation cannot be exercised against production while all Koin rows are empty; isolated local tests are the current evidence.
- Market reference provider licensing/pair coverage remains unverified.
- Run 318 public baseline has 40-route smoke (39 HTTP 200 and one expected synthetic MOU 410) and 12 fixed-viewport captures; positive MOU bearer path and pixel/SSIM remain BELUM DIKETAHUI.

## Decision and change boundary

**GATE 0: NO-GO.** The Owner bootstrap race is now reproduced on current main with isolated local D1 and passing exact-main CI. The payout/BATCH_QUOTA mismatch is now tied to exact live D1 CHECK/trigger predicates and reproduced in disposable SQLite. This closes the diagnosis, not the implementation or acceptance.

No production Worker, traffic, D1 schema/data, balance, ledger, round, settlement, user, session, or secret changed. No migration, provisioning, or deployment was performed.

Next exact task: `G0-RUN320-D1-RESTORE-AND-WORKER-ROLLBACK-REHEARSAL-ON-ISOLATED-COPIES`; keep the production database and Worker unchanged, then update the Gate 0 matrix with backup verification, local restore results, and Worker version rollback compatibility evidence.
