# Gate 0 Run 646 — live Worker/D1, QA, branch protection and public-source recheck

**Timestamp:** 2026-12-31T00:25:31+07:00 Asia/Jakarta  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Mode:** read-only production inspection; isolated QA workflow log review; audit-branch documentation only.

## 1. Repository and candidate identity

- Current `main`: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Existing audit branch: `audit/gate0-v11`; latest recorded commit before this update: `ac94f95af810f061d3b41604a495ae80a2e169cd`. It is current with main (compare reports 0 commits behind).
- PR #170: OPEN / DRAFT / UNMERGED; branch `qa/gate0-owner-auth-clean-main-20261224-run468`; head `98128360dd1ee4eb9acb31876a3b71f74031f6f8`; base SHA `242fe22363af465aa926dbb27acfd1e89f68d711`.
- PR #170 is 189 commits ahead and 4 behind current main, has 61 changed files, and GitHub reports `mergeable=false`. Formal review submissions: 0. The latest tested runtime source head is `7e924972a947b264eba9e95d83c922e8406a3fe8`; the PR head after that adds only an eight-line execution-state documentation update.
- Direct GitHub branch API reports `main.protected=false`. The connected secondary GitHub identity has no repository permission; the primary identity is the PR author and cannot provide independent approval.

## 2. Deployed Worker and production D1

- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `https://biner.my.id`.
- Binding: `DB` → `biner-db`, D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 latest applied migration: `0028_winrate_multiplier_contract.sql`.
- Fresh read-only aggregate: Owner=0; active Admin=0; owner_guard rows=0; admin_user_assignments table absent; users.auth_epoch absent; sessions.auth_epoch absent; Global policy rows=0; Koin accounts=0; Koin ledger=0.
- Live stake trigger still accepts 100.00–100,000.00 Koin, not the approved 100.00–50,000.00 Koin.
- Cloudflare Worker secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- D1 migration, aggregate, trigger and table queries were SELECT-only. Every query returned `rows_written=0` and `changed_db=false`.

## 3. Exact QA workflow results

- Restore workflow [#52789285372](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52789285372), exact tested source head `7e924972a947b264eba9e95d83c922e8406a3fe8`: SUCCESS, 520/520 tests, 0 failed, 0 skipped. Production snapshot export was read-only; restore and candidate migrations through 0040 ran on isolated local D1. Integrity, foreign-key, canonical-symbol, 50,000 cap and BATCH_QUOTA-retirement checks passed. Global seed remained unconfigured in the restored production snapshot because it has no active Admin actor.
- Owner/Admin/Global-50 workflow [#52789285067](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52789285067): SUCCESS, 519 passed, 0 failed, 1 skipped. Direct Owner login, singleton guard, Owner-created Admin, Admin role boundary, Global 50.00% PROBABILITY and policy audit passed on disposable local D1 only.
- Current-main CI [#52756784966](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/52756784966): `npm run check` PASS; `npm test` 419/419 PASS; deployment skipped.
- The log line `WORKER_ROLLBACK_VERIFIED: PASS` in the restore job is emitted by the unit test suite using sentinel IDs `a1b2c3d4-...` and `c1b2c3d4-...` from `tests/worker-version-control.test.mjs`. It is mocked test output, not a live Worker rollback. No production rollback occurred.
- Actual rollback acceptance remains FAIL: v89 is not a safe rollback target after auth-generation/assignment migrations 0035/0039; the retained schema-aware candidate has only isolated-clone rehearsal evidence.

## 4. Public baseline and source freeze

- Fresh web-reader retrieval of `https://biner.my.id/` returned an internal access error; no HTTP status or outage is inferred.
- Historical accepted public baseline remains 48/48 route/viewport captures, 28/28 expected HTTP checks, and 24/24 cross-host visual pairs. Fresh same-viewport recapture is still outstanding.
- Mainline cleanup commit `4d38dbf663f786be069184ddbedfee24112c0f80` removed four retired hero assets and unreferenced helpers, and also removed the `aria-current="page"` attributes from `src/legal-pages.js`. This is a public legal-page source change in main. The deployed Worker remains v89, so this mainline source change has not been deployed to production. Preserve this as a public-baseline review item; no further public/auth change was made in Run 646.

## 5. Market and release decision

- Current-main Member Arena still exposes the four required symbols as labels with placeholder quotes/chart; the required five timeframe feed, freshness/reconnect/error acceptance and provider commercial display rights are not proven.
- PR #170 protected deployment workflow and schema-aware rollback tooling are not in main. Main branch is unprotected; production Environment configuration was reported missing (Run 617 HTTP 404); required independent reviewer and prevent-self-review remain unverified.
- Gate 0: **NO-GO**. Protected production release is not eligible.
- Production Worker, D1, secrets, bindings, domain, traffic, users, balances, ledger, rounds, settlements and live public/auth pages were unchanged.
