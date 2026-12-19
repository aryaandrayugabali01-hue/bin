# Run 205 — authoritative package, live baseline, and auth candidate CI

Timestamp: 2026-12-15T12:26:51+07:00 (Asia/Jakarta, execution start)

## Authoritative package

- Library: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS; manifest: 64/64 file byte-length and SHA-256 entries verified.
- Manifest declares 26 artboards: 9 Member screens + 14 derived states + 3 Admin Winrate screens. The ZIP contains 35 PNG assets total, including supporting visual assets.
- Root README and the required active guidance, product decisions, revision notes, Admin Winrate specification, WBS, data contract, and QA acceptance were reopened. `99_ARSIP_NON_AKTIF` was excluded.

### Package authority correction

The ZIP remains the sole active product authority. Older Run 203/204 notes suggesting that 85–95% profit superseded the package, or that BATCH_QUOTA needed a new amendment, are not an approved owner amendment.

- Profit factor is 0.89–0.95 inclusive, step 0.01.
- Both PROBABILITY and BATCH_QUOTA are required; Global and each Per User batch are isolated.
- Minimum/maximum stake is BELUM DIKETAHUI. The active data contract explicitly marks those bounds unknown. Migration 0026's 100.00–100,000.00 range is implementation drift, not an approved product rule.

## Repository and release baseline

- Repository: `aryaandrayugabali01-hue/bin`
- Current main SHA: `c1695271465e55d51b840d63dba0f5a6875e79f1`
- Main branch protection: disabled; no required status checks are enforced.
- Main `package.json` exposes `npm run check` and `npm test`; no build/lint/typecheck scripts are declared.
- Main `.github/workflows/deploy.yml` runs validation on push/PR. Production deployment is manual workflow dispatch requiring explicit release, D1 migration, Worker deployment, Gate 0, backup/restore, rollback, and change-reference inputs. Disabled main branch protection remains a governance blocker.

## Cloudflare identity and production snapshot

- Worker `biner`, active version 89: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`; 100% traffic; created `2026-12-15T04:30:16.168586Z`.
- Existing D1 binding `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Version 89 secret-name inventory only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner secret names were present. Secret values were not retrieved.
- D1 has 28 applied migrations; latest is `0028_winrate_multiplier_contract.sql`. SQL catalog lists 24 application tables. Cloudflare metadata returned `num_tables=0`, inconsistent with the SQL catalog; SQL catalog is used as the schema evidence.
- User roles: 1 Admin, 3 Member, 0 Owner. `owner_guard`, `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_batches`, and `koin_policy_audit` each contain 0 rows.
- Time Travel bookmark GET succeeded. No restore was executed.
- All D1 queries were SELECT-only: `rows_written=0`, `changed_db=false`.

## Source and schema conformance

- Current main `src/index.js` session lookup lacks an `owner_guard` predicate and the request path lacks state-changing Origin/Fetch-Metadata rejection.
- `migrations/0028_winrate_multiplier_contract.sql` constrains win-profit to 85–95 and triggers require PROBABILITY while rejecting batch identifiers/positions. This conflicts with the authoritative 0.89–0.95 and BATCH_QUOTA requirements.
- `src/koin-engine.js` hardcodes PROBABILITY and documents 85–95.
- `migrations/0026_koin_round_stake_limits.sql` enforces 100.00–100,000.00 Koin, but the active data contract says stake min/max is BELUM DIKETAHUI.

## Owner/CSRF candidate

PR [#97 — Owner singleton guard and CSRF protection](https://github.com/aryaandrayugabali01-hue/bin/pull/97):

- Branch: `security/owner-guard-csrf-mainline-20261215`.
- Current head observed: `e693682a54905f2e31ab9374348c0e95ea4f4ce1`; OPEN, DRAFT, mergeable true; 8 commits, 5 files.
- No requested reviewers and no submitted reviews; independent security review remains outstanding.
- Exact-head CI [#1256](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49471655767) was IN_PROGRESS at observation. No pass is claimed.
- Previous exact-head run #1246 on earlier head `2e51e94a473ea6afa1689e03ec12ff265fb176a4` failed six tests. Three exposed non-atomic rate limits for Owner control login, Member login, and registration; three exposed stale audit/fake-D1 assertions. Later branch commits updated the candidate/test harness; exact-head CI #1256 is authoritative.
- This run added candidate-only commits:
  - `a90033f9812d545a046c3ebec5a4ff83bcf18b14`: atomic control-login throttling by IP and username; clear both counters only after successful authentication.
  - `19aaef0fe740b6488b36f040aa6ca9e1627815c8`: atomic Member login throttling by IP and identifier; atomic registration admission before validation; registration attempts remain counted after success.
- These changes are not merged or deployed.

## Public baseline attempt

Direct web opens were attempted for `/`, `/terms-of-service`, `/privacy-policy`, `/login`, and `/register` on `https://biner.my.id`. The retrieval layer reported “URL is not accessible via this tool” for all five. This is not an HTTP status and is not evidence the site is down. Fresh status, screenshot, viewport, screenshot SHA-256, and same-viewport visual comparison remain BELUM DIKETAHUI.

## Recovery and decision

Cloudflare D1 Time Travel bookmark retrieval succeeded; no restore/undo was executed because restore overwrites the database in place. Worker deployment history is available; no traffic rollback was executed.

Official references:
- D1 Time Travel and backups, last updated 2026-12-08: https://developers.cloudflare.com/d1/reference/time-travel/
- Workers versions and deployments, last updated 2026-11-28: https://developers.cloudflare.com/workers/versions-and-deployments/
- GitHub protected branches: https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches

**GATE0_DECISION: NO-GO.** Critical blockers: Owner secrets/account/guard absent; PR #97 not independently reviewed/merged; main branch protection disabled; production schema/code violate the package's BATCH_QUOTA and 0.89–0.95 contract; stake bounds are not package-authorized; no Koin data/policy/rounds exist; public HTTP/screenshot baseline and production restore/Worker rollback drills remain incomplete.

This run changed only the non-production PR #97 candidate branch and audit documentation. Main, public/auth production source, Worker, D1, balances, ledger, rounds, settlements, users, sessions, and secrets were not changed. No migration, provisioning, restore, rollback, or production deployment was executed.


## Final exact-head recheck — 2026-12-15T12:26:51+07:00

- PR #97 advanced during this execution to head `54a999ada70bad4668094cfeea0708b81fa2eaf9` (11 commits, 5 files), still OPEN/DRAFT/mergeable true, with no requested reviewers and no submitted reviews.
- Candidate source at that head retains all five rate-limit markers: control-login IP scope, control-login username scope, Member-login IP scope, Member-login identifier scope, and atomic registration admission.
- Exact-head CI [#1261](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49471927981), job `152294160283`: source pack and dependency install PASS; isolated full D1 migration step PASS; `npm run check && npm test` was IN_PROGRESS at final recheck. No exact-head pass is claimed.
- The previous run #1256 was cancelled when the branch advanced. The current exact-head run #1261 is the one to verify next.
- Independent security review remains absent. No production resource was changed.
