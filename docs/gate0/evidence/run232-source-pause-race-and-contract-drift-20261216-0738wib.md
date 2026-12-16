# Run 232 — Koin pause race, active-package drift and exact-head CI

- Task ID: `BINER-AUTO-RUN-232`
- Timestamp: `2026-12-16T07:38:42+07:00` (Asia/Jakarta)
- Authoritative package SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64 PASS.
- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Current audit branch head before this evidence update: `db4e3e58950c4a88aa8fb64465e4263e452920af`; PR #60 mergeable, one commit ahead / zero behind, 382 documentation paths only.

## Source-level contract drift (current main)

Source `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`:

- `resolvePolicy()` at line 114 reads GLOBAL pause, then returns a policy with `distributionMode: 'PROBABILITY'` and `batchSize: null`.
- `startRound()` at line 217 checks the resolved pause at line 230, then later inserts the round at line 262 using an unconditional `INSERT ... VALUES`; no pause recheck is part of the insert.
- `handleKoinRequest()` at lines 522–528 does enforce role boundaries: Admin Koin accepts admin/owner; Member Koin accepts only role user. Member resource queries bind the authenticated `user.id`.
- `insertPolicy()` rejects client fields `distributionMode`, `mode` and `batchSize`.

Test file `tests/koin-engine.test.mjs` blob `c960690b375eb61b1928d817b29ac9bee36fa165`:

- Line 68 asserts 85–95% win-profit and 1.85x–1.95x total multiplier.
- Line 275 explicitly asserts BATCH_QUOTA is retired and PROBABILITY-only, reading the 15 Dec amendment and older contract docs.
- The active 11 Dec ZIP requires PROBABILITY **or** BATCH_QUOTA and profit factor 89–95% (total multiplier 1.89x–1.95x). The current main code/tests and production triggers conflict with the active authority.

## GLOBAL pause race and candidate remediation

A race exists between the pause read in `resolvePolicy()` and the later round INSERT: if Admin commits GLOBAL pause after the read but before insertion, the current source can still create a round, including for a user with a PER_USER override. The active D1 round triggers do not check `koin_policy_control`.

A synthetic regression test and minimal candidate fix were committed on `fix/koin-global-pause-atomicity`:

- PR #103, head `22b8166059063440c090be56177e830ad1337a64`, draft/open, 2 files.
- The candidate uses one conditional `INSERT ... SELECT` requiring the singleton control row to exist and `is_paused=0` in the same statement as round admission. A rejected insert re-reads the control row and returns `KOIN_POLICY_PAUSED`; missing control fails closed.
- The regression activates a PER_USER policy, flips GLOBAL pause after policy resolution and immediately before INSERT, and asserts no round is created.
- Actions #1330 / run `49685296380` was IN_PROGRESS at capture. No CI pass is claimed yet.

## Exact-head validation

- Audit PR #60: Actions #1329 / run `49684846151`, exact head `db4e3e58950c4a88aa8fb64465e4263e452920af`: SUCCESS, 347/347 tests pass, 0 fail, 0 TODO; production deploy SKIPPED. PR #60 is draft/open, mergeable, docs-only.
- Owner candidate PR #102: Actions #1328, 365 pass, 0 fail, 3 TODO; local D1 integration PASS; deploy skipped; zero submitted reviews.

## Public baseline and production boundary

Browser Rendering's follow-up full-response screenshot request was rate-limited (HTTP 429); no new screenshot artifact/hash is claimed. Existing public baseline remains PARTIAL.

Production Worker, D1, public/auth pages, balances, ledger, rounds, settlements, users, sessions and secrets were not changed. No migration, provisioning, export, restore or deployment occurred. All production D1 reads in this run were SELECT-only with `rows_written=0` and `changed_db=false`.

**Gate 0 remains NO-GO.** Exact next task: close PR #103 CI and test the pause-race candidate; continue reconciling active ZIP BATCH_QUOTA and 89–95% payout semantics with source and D1 on non-production QA only.


## CI closeout (2026-12-16T07:39:59+07:00)

PR #103 exact head `22b8166059063440c090be56177e830ad1337a64`, Actions #1330 / run `49685296380`: SUCCESS; `npm run check` PASS; `npm test` 348/348 PASS, 0 fail, 0 TODO; production deploy SKIPPED. The candidate remains draft/open/unmerged. PR #60 latest docs-only head `6b35c90691473966f612fad0593007e0fdec761a` remains mergeable; previous exact-head Actions #1329 passed 347/347, while the latest append-only docs commit has no check run reported. Gate 0 remains NO-GO.
