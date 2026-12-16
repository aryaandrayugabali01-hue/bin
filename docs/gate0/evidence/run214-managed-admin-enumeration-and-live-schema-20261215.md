# Run 214 — Owner login enumeration, current production schema, and release baseline

- Timestamp: 2026-12-15T19:03:54+07:00 (Asia/Jakarta).
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Package SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — verified from the exact Library file bytes before inspection.
- Repository: `aryaandrayugabali01-hue/bin`; current `main` HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch: `audit/gate0-v11`. Audit-only documentation remains isolated from `main`.
- Candidate security PR: #102, branch `security/owner-guard-final-mainline-20261215`, exact head `637773b9599be6dfc6c062b39d4c12cf37215a8f`; PR remains OPEN and unmerged.
- Exact-head Actions #1311 / run `49535389525` was IN_PROGRESS when recorded. Source packing and isolated full D1 migration completed; validation/test step was still running. Previous exact head #1310 passed 360/360 with deploy skipped.
- Independent GitHub review submissions: 0. Requested reviewers: none.

## 1. New security finding and candidate remediation

Static review of the current PR head found managed-Admin username enumeration when configured Admin secrets are absent:

- An unknown managed-Admin identifier returned `503 CONTROL_LOGIN_NOT_CONFIGURED` before rate-limit admission.
- A known managed-Admin identifier with a wrong password proceeded through rate limiting and returned `401 INVALID_CREDENTIALS`.
- The difference disclosed whether a managed Admin username existed; the early unknown-user branch also bypassed the login-attempt counters.

Candidate fix on PR #102:

- Removed the pre-admission configuration response for unknown managed Admin usernames.
- All control-login attempts now pass atomic IP + identifier rate-limit admission before PBKDF2 work.
- Unknown/inactive managed Admin identifiers perform dummy PBKDF2 work and return the same generic `401 INVALID_CREDENTIALS` response as a known managed account with an incorrect password.
- Successful login still clears only the identifier bucket; shared IP failure history is preserved.

Source evidence on exact PR head:
- `src/index.js:449-472` — generic handling, dual-scope limiter, dummy PBKDF2 and generic failure.
- `tests/control-login-configuration.test.mjs:58-90` — unknown/known identifier response parity and ordering assertions.
- PR changed-file set remains `src/index.js` plus test files; no public page, UI, asset, CSS or production deployment file is changed.

This is a candidate remediation, not a production fix. Exact-head CI #1311 must finish and an independent human security review is still required before merge.

## 2. Fresh Cloudflare production identity

Cloudflare Worker architecture read at 2026-12-15T19:03:54+07:00:
- Worker: `biner`.
- Active version: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker schedule: every minute. Architecture is configuration evidence, not request-volume evidence.

## 3. Fresh production D1 SELECT-only evidence

- Application tables: 24, plus Cloudflare internal `_cf_KV`.
- Applied migrations: 28; latest ID 28, `0028_winrate_multiplier_contract.sql`.
- `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `owner_guard=0`, `users.role='owner'=0`.
- The schema contains 19 Koin/Owner-related triggers.
- Query metadata: `rowsWritten=0`. No DDL/DML, migration, backup restore, provisioning or production mutation was executed.

Critical schema/source mismatches against the authoritative ZIP:
1. `koin_policy_config_only_winrate` permits only `PROBABILITY` for GLOBAL and rejects BATCH_QUOTA.
2. `koin_round_probability_only` rejects any round whose mode is not PROBABILITY or that carries a batch ID/position.
3. `koin_round_validate_settlement` permits win-profit values 85–95 and total multiplier 1.85–1.95; the ZIP requires profit factor 0.89–0.95 and total multiplier 1.89–1.95.
4. `koin_rounds` table checks retain legacy `.vxc` symbols; the canonical four-symbol contract is not live in this production schema.
5. `koin_round_validate_stake_bounds` enforces 100–100,000 Koin. The authoritative ZIP does not define a minimum/maximum stake; that value remains BELUM DIKETAHUI and must not be inferred from the current database.
6. The authoritative ZIP does not define an initial Global winrate value. Existing 50% seed assumptions are not authorized by the package.

The D1 schema is not ready for functional release. Do not apply migrations or mutate production data during Gate 0.

## 4. Repository control and decision

- GitHub `main` branch endpoint reports `protected=false` and `protection.enabled=false`. This is a confirmed repository-control risk; no branch-protection settings were changed.
- Worker v89 remains deployed while the candidate PR is unmerged; no deployment was attempted.
- Gate 0 remains **NO-GO** due to production Worker/source drift, BATCH_QUOTA rejection, payout contract mismatch, unspecified stake bounds/default policy, Owner readiness/review, public pixel baseline, market-reference acceptance, and restore/rollback proof.
- Public pages, auth pages, production Worker, D1, balances, ledger, rounds, settlements, users, sessions and secrets were not changed.


## 5. Package manifest and PR freshness addendum

- Internal package manifest verification completed after the initial hash check: 64/64 files match declared byte lengths and SHA-256; zero missing or mismatched entries.
- GitHub compare confirms PR #102 is 25 commits ahead and 2 behind current main; merge base `30561bab83567fab6dc6fa05d9a3e83df20f3a9a`. The two main-only commits modify the production D1 restore workflow, execution-state documentation, restore verifier script and workflow regression test. These paths do not overlap PR #102's seven changed files.
- Exact-head CI #1311 was still running at this addendum. The PR branch must be synchronized with current main after that run completes, followed by a new exact-head CI; PR #102 remains unmerged.
- GitHub main branch API reports `protected=false`. No protection setting was changed.


## 6. Exact-head CI and current-main sync

- Exact PR #102 head before sync `637773b9599be6dfc6c062b39d4c12cf37215a8f` passed Actions #1311 / run `49535389525`: source pack PASS, full 30-migration history on isolated local D1 PASS, `npm run check` PASS, `npm test` 361/361 PASS; deploy job SKIPPED.
- PR branch was 2 commits behind main. Main-only delta touched four D1 restore workflow/evidence files and did not overlap PR #102's seven changed files.
- Current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` was merged into the PR branch only using merge commit `c1c9e0347032c542b4fad370dd4da0cea8e8a5f6`, with first parent the PR head and second parent current main. Branch is now 26 ahead / 0 behind.
- Exact-head Actions #1312 was triggered after sync and was pending at capture. PR remains open/unmerged; no reviewer is assigned. No main merge, production deployment or production D1 mutation.


## 7. Current-main exact-head CI closeout

- PR #102 synced head `c1c9e0347032c542b4fad370dd4da0cea8e8a5f6` passed Actions #1312 / run `49536062328`: source pack PASS, full 30-migration history on isolated local D1 PASS, `npm run check` PASS, `npm test` 361/361 PASS, deploy job SKIPPED.
- PR branch compare: 26 ahead / 0 behind main. Merge base is current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- PR remains OPEN/unmerged, no independent review submissions or requested reviewers. No Worker/D1 production change.
