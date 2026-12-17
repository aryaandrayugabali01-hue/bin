# Run 276 — Live Koin API, Owner session scope, and contract revalidation

**Timestamp:** 2026-12-17T19:30:50+07:00 (2026-12-17T12:30:50Z)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (verified; ZIP CRC PASS)

## Baseline identity

- GitHub main: `52880de973c59bb2e2f6832b79fca4edd250e80f`.
- Audit branch before Run 276 docs: `eb169f1575df69bed32bba59c5da0cc6582ab480`; audit branch is 442 commits ahead and 1 behind main.
- Worker `biner`: version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; active deployment ID `f56235f0-3cc7-46e1-9d6d-9c2b4f0d2db4`; traffic 100%; version created `2026-12-15T04:30:15.055542Z`.
- Downloaded active Worker source SHA-256: `ddc7e33ca7e6a97617227a3aba39a0c6830dc8526aae7b91a87e7f28b5dc39d5`.
- Worker D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Active Worker binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `BINER_BOOTSTRAP_KEY` binding.

## Verified facts

### Member Koin API

- The previous Run 275 claim that Member Koin API call-sites were absent is superseded.
- Active Worker source includes `/api/koin/policy`, `/api/koin/rounds`, and `handleKoinRequest`.
- Main `src/ui.js`: `loadMemberKoinData()` line 4898 loads policy/account/rounds and optional ledger; `submitMemberKoinRound()` line 4952 sends `POST /api/koin/rounds` from the confirm action.
- Local Wrangler/D1 integration test assertion for Member `GET /api/koin/account` passed (test progressed to the Owner Koin assertion).

### Owner Koin session scope — reproduced

- Owner login issues `biner_owner_session`.
- Main `src/index.js` route session mapping sends all `/api/admin/*` paths to `biner_admin_session`, including `/api/admin/koin/*`.
- `handleKoinRequest` explicitly allows `admin` and `owner` roles, so the Owner session is intended to reach Koin Admin handlers but is rejected before role authorization.
- Regression test in PR #106 failed exactly at `tests/owner-bootstrap-wrangler-d1.integration.test.mjs:354`: “guard-bound Owner session must reach Admin Koin control API”.
- First QA run `50054276129`: 357 passed, 1 failed. The Member Koin account read assertion passed.
- Minimal fix in feature branch `fix/gate0-owner-koin-session-scope`: commit `96e02b91079126a9528b98ca2bf0146296a97dc2` adds Admin-first / guard-valid Owner fallback only for Koin Admin paths. Commit `f58488b1a4a72fd44190e2e11cef0e393114cf99` adds an explicit Member-session denial assertion. PR #106 is open, unmerged, and no production deploy is authorized. Post-fix run `50054849405` was in progress at report time.

### Production Owner bootstrap/guard

- Active Worker `currentUser()` checks session expiry and ACTIVE user status but does not check `owner_guard`.
- The production bootstrap source performs guard INSERT, user role UPDATE, audit write, and session creation as separate DB calls rather than one atomic batch.
- Production D1 read-only counts: `owner_guard=0`, active Owner users=0.
- Active Worker version bindings omit `BINER_BOOTSTRAP_KEY`, although bootstrap requires it.
- Main HEAD `52880de...` contains guard-bound Owner session logic and atomic bootstrap tests, but this source is not in active Worker v89.

### Koin policy, payout, and market contract

- Main `src/koin-engine.js` line 137 forces `PROBABILITY`; line 338 rejects client `distributionMode` and `batchSize`.
- `tests/koin-engine.test.mjs` line 275 explicitly retires BATCH_QUOTA, contrary to active ZIP.
- Main migration `0030_koin_canonical_market_reference_symbols.sql` allows BATCH_QUOTA at schema level but engine has no batch allocator. It still constrains payout to 85–95 at lines 30 and 38, while the active ZIP requires 89–95.
- Active Worker source contains no `BATCH_QUOTA`, `BTC/USDT`, `ETH/USDT`, or `XAU/USD` markers; it still contains legacy `.vxc` symbols.
- Main UI confirmation text still advertises 1.85x–1.95x and its disclosure does not exactly match the final ZIP wording.

### Production D1 snapshot

- 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- Koin tables exist but have zero rows: accounts, rounds, policy versions, policy batches, and Koin ledger.
- `0030` is on main but not applied to production.
- Production SELECT metadata: `rows_written=0`, `changed_db=false`.

## QA / release

- Main HEAD CI run `50046923240`: validate PASS; 358 tests pass, 0 fail; production deploy job skipped.
- PR #106 initial regression run `50054276129`: expected failure proving Owner Koin cookie mismatch.
- PR #106 post-fix run `50054849405`: pending at evidence creation.
- No production Worker/D1 writes, migrations, deployment, user provisioning, balance/ledger/round/settlement changes, or public-page changes.

## Decision

`GATE0_DECISION: NO-GO`. Critical blockers remain: production Owner bootstrap/guard mismatch, Koin Admin Owner session scope until regression pass, missing production bootstrap binding, empty Koin provisioning/policy state, unapplied migration 0030, BATCH_QUOTA engine absence, payout range mismatch, and legacy market symbols.

## Post-fix CI addendum — 2026-12-17T19:30:50+07:00

PR #106 exact-head run 50054849405 completed SUCCESS. The local D1 migration step and npm run check passed; npm test reports 358 passed, 0 failed, 0 skipped, 0 TODO. The test that failed before the patch now passes: Owner Koin Admin overview accepts the guard-bound Owner session; Member session is rejected from Admin Koin. PR remains open/unmerged. No production change.
