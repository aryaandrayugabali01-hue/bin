# Run 239 — Outcome contract reconciliation and production schema verification

- Timestamp: 2026-12-16T14:25:01+07:00 (Asia/Jakarta).
- Task: `G0-OUTCOME-CONTRACT-RECONCILIATION-239`.
- Repository: `aryaandrayugabali01-hue/bin`; main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch parent `9f6533f413ce7bb4a492614d0ba16bfb71dc4ff5`.
- Audit branch: `audit/gate0-v11`; all changes in this run are under `docs/gate0/`.
- Product authority: requested Library path `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; requested SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. The exact ZIP was not resolvable in the current Library listing: `/biner` exposed only the `backend` folder and recursive Library search returned no matching archive. Therefore the SHA was **not independently re-hashed in this run**; the request itself repeats the full locked contract, and Run 238 contains the previous verified archive/64-of-64 manifest evidence. No conflicting repository amendment was accepted as product authority.

## 1. Fresh identity and deployment evidence

- GitHub main ref: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit ref before this commit: `9f6533f413ce7bb4a492614d0ba16bfb71dc4ff5`.
- PR #60: OPEN, DRAFT, unmerged; 395 changed files; prior paginated audit records classify all paths as `docs/` only.
- Cloudflare Worker: `biner`, version 89; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100%; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; deployment created 2026-12-15T04:30:16Z.
- Active version metadata reports `source=wrangler` and `triggered_by=version_upload`; it contains no Git commit SHA. Worker-to-source commit mapping remains **BELUM DIKETAHUI**.
- Custom domain: `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; cron `* * * * *`.

## 2. Production D1 — SELECT-only evidence

- `d1_migrations` has 28 applied migrations; latest is `0028_winrate_multiplier_contract.sql`. Migrations 0029 and 0030 are present in main source but are **not applied** to production.
- 24 application tables are present. The `koin_policy_control` singleton row exists and `is_paused=0`.
- Read-only counts: `koin_accounts=0`, `koin_ledger=0`, `koin_policy_versions=0`, `koin_policy_audit=0`, `koin_policy_batches=0`, `koin_rounds=0`, `koin_admin_operations=0`.
- Read-only counts: active Owner=0; `owner_guard` rows=0.
- `sqlite_master` confirms the production round symbol CHECK still permits only historical `.vxc` symbols; the live `koin_round_probability_only` trigger rejects non-PROBABILITY mode and enforces payout snapshot bounds 18500–19500; settlement triggers enforce 85–95 profit percent; stake trigger enforces 10000–10000000 cents.
- All D1 statements were SELECT-only. D1 query metadata reported `rowsWritten=0`; `changed_db=false`.

## 3. Current main source contract audit

Source blobs inspected on main:

- `src/koin-engine.js`: `a7f05d48dc95c113fa9651cf179af580cceb95d2`.
- `src/index.js`: `10ba2752bc426e1678fba64361c849df13e9471e`.
- `migrations/0023_koin_engine.sql`: `8ace4e53db8fc6f2f80215a4523d75e0e5935fe6`.
- `migrations/0026_koin_round_stake_limits.sql`: `9e76a7eb5a0930d7c73fba34c1f81ab8fb265ddd`.
- `migrations/0027_koin_payout_factor_range.sql`: `c7e9ed8881c2e50643d6832d5d514cd25674a9a1`.
- `migrations/0028_winrate_multiplier_contract.sql`: `424607f5f8ba7c0cb1789a495315a70882dbb9f1`.
- `migrations/0029_seed_global_winrate_50.sql`: `824f4ec61874d6f3b60dfa7abe1f58f91b84098d`.
- `migrations/0030_koin_canonical_market_reference_symbols.sql`: `51fbf26192e2f14c321256c55307ba8fad6dff40`.
- `tests/koin-engine.test.mjs`: `c960690b375eb61b1928d817b29ac9bee36fa165`.
- `tests/koin-engine-d1.integration.test.mjs`: `9ce5cd6f1fc64a9a30511a8c1b52f94b1a0be81f`.

Verified source facts:

1. `src/koin-engine.js:114-140` resolves GLOBAL fallback, PER_USER override, effective time and expiry, but hardcodes `distributionMode: 'PROBABILITY'`.
2. `src/koin-engine.js:163-190` settles due rounds through a conditional RUNNING -> SETTLED update, but the winning profit component is 85–95% and total multiplier is 1.85x–1.95x.
3. `src/koin-engine.js:187-198` hardcodes the 85–95 payout range and 100.00–100,000.00 Koin stake bounds.
4. `src/koin-engine.js:200-215` validates only the four canonical visual symbols, but production D1 at migration 0028 still has a `.vxc`-only round-symbol CHECK. This is a main-source/production-schema compatibility gap; actual deployed Worker source mapping is unknown.
5. `src/koin-engine.js:217-285` chooses each outcome using per-round secure probability and writes `distribution_mode='PROBABILITY'`; no batch allocator is called.
6. `src/koin-engine.js:334-354` rejects `distributionMode`, `mode` and `batchSize` fields, and forces GLOBAL policy mode to PROBABILITY. This prevents the required BATCH_QUOTA configuration.
7. `src/koin-engine.js:400-548` contains Admin policy/pause/provisioning/account handlers. `handleKoinRequest` requires Admin/Owner role for `/api/admin/koin/*` and Member role for `/api/koin/*`; these are main-source findings, not proof that Worker v89 runs this exact commit.
8. `src/index.js:7,463-483,593-596` imports and dispatches the Koin engine after session authentication. `/api/config` also advertises 100–100000 Koin stake bounds and total payout 1.85–1.95, neither established by the active ZIP.
9. The main source checks GLOBAL pause in `resolvePolicy` before the later round INSERT. PR #103 documents and tests the race between policy resolution and INSERT; its atomic admission fix is still a separate unmerged candidate.

## 4. Migration drift against the active ZIP

- Migration 0026 adds a 100.00–100,000.00 Koin stake trigger. The active ZIP does not specify these bounds; they remain **BELUM DIKETAHUI** as product acceptance values.
- Migration 0027 changes the profit range to 85–95%.
- Migration 0028 adds `win_profit_percent` 85–95%, total multiplier 18500–19500, and a trigger that permits PROBABILITY only. This conflicts with the active ZIP's profit factor 0.89–0.95 and required BATCH_QUOTA mode.
- Migration 0029 seeds initial GLOBAL Winrate at 50.00% and attributes the decision to 2026-12-15. The active ZIP defines the GLOBAL policy as the default scope and its range 0–100%, but does not set a numeric initial default. Therefore 50.00% is an unsupported post-package assumption.
- Migration 0030 rebuilds `koin_rounds` to allow canonical visual symbols, but reinstalls `koin_round_probability_only` and retains 85–95% / 1.85x–1.95x payout checks. It does not implement BATCH_QUOTA. It remains unapplied in production.

## 5. Repository documentation/test drift — not authoritative

- `docs/BINER_V1_1_PRODUCT_AMENDMENT_2026-12-15.md` SHA `ce95ba995f6d893eaa6ee8746c3a8ffabd7281c4` explicitly claims BATCH_QUOTA is retired, initial GLOBAL is 50%, payout is 85–95%, and stake is 100–100,000.
- `docs/KOIN_WINRATE_MULTIPLIER_CONTRACT.md` SHA `01d334f0c3c564795a67134cedc11b0d3ac6884a` repeats PROBABILITY-only, 50% initial GLOBAL, 85–95% profit and the 1.85x–1.95x total.
- The active ZIP and current owner instruction explicitly require BATCH_QUOTA, specify 0.89–0.95 profit, and do not specify a 50% initial value or stake bounds. These 15 December docs are therefore recorded as implementation/specification drift and **must not supersede the 11 December ZIP**.
- `tests/koin-engine.test.mjs:31-42` asserts the undocumented stake bounds; lines 68–76 assert 85–95%; lines 275–281 explicitly assert BATCH_QUOTA retirement.
- `tests/koin-engine-d1.integration.test.mjs:138-142` expects a BATCH_QUOTA request to be rejected with `UNSUPPORTED_POLICY_FIELD`.
- Consequently, passing CI proves the current repository's test contract, not acceptance against the active ZIP. Do not mark BATCH_QUOTA or payout acceptance PASS on the basis of these tests.

## 6. CI evidence and limits

- Main push run #1293 / 49474712778: SUCCESS; isolated full migration history applied; source/regression validation passed; 347 tests passed, 0 failed; Worker deploy job SKIPPED.
- PR #102 exact head `850abb250ff2027d7bb5ce96ddd76778e28143a0`, run #1365 / 49719464329: SUCCESS; isolated full migration history passed; 367 tests passed, 0 failed; deploy job SKIPPED. PR remains OPEN/unmerged; reviews=0.
- PR #103 exact head `15400886ce14569811c31be8c398e7023e9f21c5`, run #1348 / 49710076567: SUCCESS; isolated full migration history passed; 348 tests passed, 0 failed; deploy job SKIPPED. PR remains OPEN/DRAFT/unmerged; reviews=0.
- No local `npm run check` or `npm test` was run in this execution; the cited results are GitHub Actions evidence only.

## 7. Gate 0 decision and change boundary

**GATE 0 remains NO-GO.** Critical blockers: required BATCH_QUOTA allocator and scope isolation are absent; payout range is wrong; 50% seed and stake bounds are undocumented; production is still at migration 0028; canonical symbol source/schema compatibility is unresolved; Worker v89 source-to-commit mapping is unknown; Owner/owner_guard are both zero; PR #102/#103 remain unreviewed and unmerged; exact ZIP could not be reopened from Library in this run.

Production change boundary: public/auth pages NO; Worker NO; D1 schema/data NO; balances NO; ledger NO; rounds NO; settlements NO; users/sessions/roles NO; secrets NO; deployment/traffic NO. `rowsWritten=0`; `changed_db=false`.

## 8. Next exact task

`G0-SPEC-DRIFT-TRACE-240`: trace the 15 December amendment, conflicting tests and migrations to their introducing commits/PRs; record the provenance and exact conflicting source paths; prepare the QA-only acceptance matrix from the 11 December ZIP. Continue to keep all round/outcome/ledger/schema implementation and production activation behind Gate 0 GO.
