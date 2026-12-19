# Run 303 — BINER v1.1 release readiness refresh — 2026-12-18

## Repository and CI

- Main after PR #119 merge: `7b77dfbf132c60d9cc985a4aca6b522e4ec6076f`.
- PR #118 security remediation merged; exact-head CI #1836 passed. Fixes reserve the internal email namespace, preserve shared IP throttles after successful authentication, and allow Google OAuth Owner recovery only for the active singleton `owner_guard`.
- PR #119 product-contract correction merged as the main commit above; exact-head CI #1860 passed. It adds migration 0031 (audited initial Global Winrate 50.00% when no Global policy exists and an active Admin/Owner actor exists) and migration 0032 (new-round maximum 50,000 Koin while preserving historical rounds). The server engine, Arena, public `/api/config`, tests and restore verifier are aligned.
- Main push CI #1868 passed against the post-PR-119 merge commit; production deployment job was SKIPPED.
- PR #122 is based on the post-PR-119 main head and contains Member ledger-detail State 18 and notification-detail State 19. Current PR head: `4629149235ce104df5317f82ec75af712698024b`. Exact-head CI #1876 is IN PROGRESS at this evidence capture; migration history through 0032 has already applied successfully to isolated local D1. It has no review threads and GitHub currently reports the PR mergeable.

## Product contract authority

The exact 11 December ZIP remains the base source package (SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`, CRC and 64/64 manifest checks PASS). Later explicit product amendments recorded by BOS supersede conflicting values in the older package: `BATCH_QUOTA` is retired; active mode is `PROBABILITY` only; winning total multiplier is 1.85x–1.95x inclusive including stake; initial Global Winrate is 50.00%; maximum new-round stake is 50,000 Koin. Migration 0031/0032 implement the updated decisions; they have NOT been applied to production.

## Production identity and read-only state

- Cloudflare Worker `biner` is still version v89 at 100% traffic; version id `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment id `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Run 301 source-map evidence maps all 9 embedded modules of deployed v89 to immutable source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. This closes the earlier provenance-unknown item, but the deployed source is behind current main.
- Production D1 `biner-db` remains at migration 0028. Owner count 0, `owner_guard` count 0, active Admin count 1, active Member count 4. Koin accounts, ledger rows, rounds, Global/Per User policy versions, policy audit and policy batches all remain zero. 18 legacy wallet rows remain from the earlier audit.
- Current Worker secret binding metadata contains Admin and Google OAuth names. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were accessed.
- Production checks were SELECT/GET only. No Worker, D1, user, Owner, session, Koin balance, ledger, round, settlement, secret, or public/auth resource was changed.

## Remaining release blockers

1. **Owner custody:** no production Owner or singleton guard exists and no supported Owner auth binding is configured. A named authorized Owner must be designated and Owner credentials/bootstrap mode configured securely before production preflight can pass.
2. **Market Reference:** current implementation lacks exact XAU/USD and EUR/USD data feeds and the required 30m timeframe. GOLD/PAXG is a proxy and must not be presented as exact XAU/USD. Member Arena/Home display unavailable feed placeholders.
3. **Production migration/deployment:** production D1 still has only 0028; 0031/0032 and current Worker code are not deployed.
4. **Backup/restore:** the manual snapshot workflow has not been dispatched; only its local/isolated design and tests are evidenced.
5. **Worker rollback:** no controlled rollback rehearsal/evidence file with `WORKER_ROLLBACK_VERIFIED: PASS`.
6. **Public/legal baseline:** desktop Terms/Privacy visual comparison remains incomplete due missing paired captures/truncated captures and Browser Rendering rate limiting.
7. **API compatibility:** external callers without instrumentation/identifying headers remain unknown; current-main API error semantics have known gaps (no explicit OPTIONS/CORS, 405/Allow or Retry-After contract). No confirmed external consumer was found in observed telemetry.
8. **Technical recovery acceptance:** backend supports idempotent order creation, transactional stake reservation/ledger, conditional RUNNING→SETTLED settlement, retry of due rounds after transient D1 failure, and one-minute scheduled reconciliation. However full Worker restart/network response-loss acceptance against a real isolated Worker/D1 deployment and explicit UI states for unresolved technical outcomes are not yet evidenced.

## Decision

`GATE0_DECISION: NO-GO`.

Passing CI proves source/build and isolated local D1 migration behavior; it does not prove production Owner readiness, snapshot restoration, rollback, exact Market Reference data, public/legal acceptance, or release authorization. Production remains unchanged and the deployment job remains skipped.
