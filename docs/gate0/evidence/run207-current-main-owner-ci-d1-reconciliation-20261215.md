# BINER v1.1 — Run 207 evidence

Timestamp: 2026-12-15T13:30:08+07:00 (Asia/Jakarta)

## Authority verification
- Library package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (match).
- ZIP integrity: PASS.
- Embedded manifest: 64 entries; all 64 file byte lengths and SHA-256 hashes verified.
- Active package root README and 00_PANDUAN documents remain the sole product authority. Current repository README/docs contain a later probability-only / payout-range amendment; this conflicts with the active ZIP and is recorded as repository drift, not adopted as product authority.

## Repository and CI identity
- Repository: `aryaandrayugabali01-hue/bin`; default branch: `main`.
- Main HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` (Run 206 checkpoint commit).
- Main CI #1293 / run `49474712778`: PASS, 347/347 tests; Worker deployment job SKIPPED.
- Owner security PR #102 remains OPEN, non-draft, mergeable; base `30561bab83567fab6dc6fa05d9a3e83df20f3a9a`; current head `54c7340ca7b4af311b188274a6145f8ff84c3833`.
- PR #102 CI #1298 / run `49479511651`: IN PROGRESS at capture; source packing, install, and local migration application passed; test step was still running.
- Previous PR #102 CI #1291 failed two control-login unit tests because the VM test harness did not expose the new `admitDualRateLimitAttempt` helper. Updated `tests/control-login-configuration.test.mjs` to assert dual-scope admission and successful key cleanup. Fix commit: `54c7340ca7b4af311b188274a6145f8ff84c3833`.
- No PR review is present. The repository's Codex review comment says review failed because review usage limit was reached; this is not an independent security review.
- Main branch API reports `protected=false`; required status checks are disabled. GitHub connector cannot administer branch protection in this run.

## Production Worker and D1
- Worker: `biner`; latest active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (#89), 100% traffic; created `2026-12-15T04:30:16.168586Z`.
- D1 binding/database: `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production applied migrations: 28, through `0028_winrate_multiplier_contract.sql`. Main contains migrations 0029 and 0030, but they are not applied to production.
- User rows by role/status: admin ACTIVE 1; user ACTIVE 3; Owner 0. `owner_guard` rows 0.
- Koin rows: accounts 0; ledger 0; rounds 0; policy versions 0; policy batches 0; policy audit 0. Legacy `wallets` rows: 18.
- Read-only SQL used: SELECT, PRAGMA table_info, and sqlite_master metadata reads only. Every D1 result reported `rows_written=0` and `changed_db=false`.

## Database structure facts
- `koin_accounts`: integer `available_cents`, `reserved_cents`.
- `koin_ledger`: append-only deltas, post-event balances, reference, actor, idempotency key; UPDATE/DELETE triggers reject mutation.
- `koin_rounds`: integer `stake_cents`, server outcome fields, GLOBAL/PER_USER versions, distribution mode, optional batch fields, immutable snapshot JSON, idempotency key, start/end/settlement timestamps.
- Admin operation trigger applies provisioning to account and appends ledger event. Round insert trigger reserves stake and appends ledger event. Settlement trigger releases reserve and credits the win payout once on RUNNING -> SETTLED.
- `koin_policy_batches` table exists, but current production triggers require GLOBAL policy distribution mode PROBABILITY and reject batch fields; round insert trigger rejects non-PROBABILITY and any batch id/position.

## Product contract mismatch found in current main
- Current `src/koin-engine.js` hardcodes `distributionMode: 'PROBABILITY'` and the production trigger enforces PROBABILITY only. The active ZIP requires PROBABILITY and BATCH_QUOTA.
- Current engine and migration 0028 enforce winning profit 85–95%; the active ZIP requires 89–95% in 0.01 steps.
- Current engine/migration 0026 enforce stake 100.00–100,000.00 Koin; the active ZIP does not authorize this range in the authoritative contract. Treat the bound as unresolved contract drift.
- Current engine resolves GLOBAL default and PER_USER override, respects global pause, and stores policy versions/effective time/snapshot. This source-level presence does not resolve the mode/range mismatch.

## Authentication and public baseline
- Current main `currentUser()` session query has no Owner singleton guard condition. Current main `routeApi()` has no Origin / Fetch Metadata rejection for unsafe methods.
- PR #102 adds exact Owner guard + single-Owner count in session lookup, atomic Owner bootstrap/adoption, dual-scope rate limiting, and Origin / Fetch Metadata checks. Exact-head CI is pending; independent review is absent.
- Homepage open via web retrieval returned an internal tool error, not an HTTP status. Site availability and HTTP status are therefore BELUM DIKETAHUI; this is not evidence that the site is down. No browser screenshot capability was available in this execution; visual baseline remains incomplete.
- Existing snapshot workflow `.github/workflows/biner-gate0-production-restore.yml` exports production D1 read-only, restores only to isolated local D1, applies current-main migrations, verifies, and removes ephemeral files. It is workflow_dispatch-only and was not dispatched because the available GitHub connector exposes no workflow-dispatch action.

## Decision
**GATE 0 NO-GO.** Critical blockers remain: Owner/guard absent in production, independent security review absent, PR #102 exact-head CI pending, main branch protection disabled, active ZIP contract mismatches current engine and production triggers, production is two migrations behind main, public route/HTTP/screenshot baseline incomplete, and the snapshot restore workflow has not been run.

## Change boundary
This run changed only the PR #102 candidate test file and audit-branch documentation. It did not change main, public/auth production pages, Worker, production D1, balances, ledger, rounds, settlements, users, sessions, or secrets.

## Next exact task
`G0-R208-VERIFY-PR102-EXACT-HEAD-CI-AND-REVIEW-THEN-OBTAIN-SNAPSHOT-RESTORE-WORKFLOW-DISPATCH`.


## CI follow-up — 2026-12-15T13:35:16+07:00

- PR #102 first candidate CI #1291 failed 2 tests because its isolated VM harness lacked the new dual-rate-limit helper.
- Test harness updated in commit `54c7340ca7b4af311b188274a6145f8ff84c3833`; CI #1298 then failed 2 tests because nested key arrays came from a VM realm and strict deep equality rejected their prototypes.
- Test harness normalized the VM arrays with `Array.from` in commit `00c4566201f14bfa13e5b70175fe252969aada11`.
- Exact-head CI #1300 / run `49480500085` was IN PROGRESS at capture; do not claim pass until completed.
- PR #102 remains OPEN, non-merged. Independent security review remains absent; Codex review usage limit is exhausted.
- Candidate CSRF check still accepts unsafe requests when both Origin and Sec-Fetch-Site are absent; external consumers and browser behavior remain unknown.
- Active Worker v89 bindings do not include OWNER_USERNAME, OWNER_PASSWORD, or BINER_BOOTSTRAP_KEY. No secret values were read.


## Final PR #102 CI result — 2026-12-15T13:38:27+07:00

- Exact PR #102 head: `00c4566201f14bfa13e5b70175fe252969aada11`.
- CI #1300 / run `49480500085`: PASS. Steps passed: source pack, dependency install, full D1 migration history on isolated local DB, `npm run check`, `npm test`; tests 358/358, failures 0.
- Worker deployment job: SKIPPED. No production deployment occurred.
- PR #102 remains OPEN and unmerged. Review list is empty; independent security review is still outstanding.
- Main branch remains `protected=false`, required status checks off.
- Active Worker v89 secret names still omit Owner/bootstrap keys; no production secret was changed.
- Gate 0 remains NO-GO due Owner bootstrap/secret readiness, CSRF missing-header policy and review, main branch protection, active ZIP vs main/production outcome and market mismatches, public route screenshot/HTTP baseline, and unexecuted local restore workflow.
