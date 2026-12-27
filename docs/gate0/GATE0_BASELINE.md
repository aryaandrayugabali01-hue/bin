# BINER v1.1 — Gate 0 Baseline

**Audit timestamp:** 2026-12-24T04:35:00+07:00 (Asia/Jakarta)  
**Mode:** production read-only + isolated QA  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original filename:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**ZIP integrity:** PASS; 64 file entries verified.

## 1. Resource identity

| Item | Verified value | Evidence |
|---|---|---|
| Repository | `aryaandrayugabali01-hue/bin` | GitHub repository metadata |
| Production branch | `main` | Git ref |
| Main HEAD | `242fe22363af465aa926dbb27acfd1e89f68d711` | GitHub refs/heads/main |
| Audit branch | `audit/gate0-v11` | Existing audit branch; reset to a main-based audit-only commit in this run |
| Worker | `biner` | Cloudflare Worker version/deployment API |
| Active Worker version | `89` | Version ID below |
| Version ID | `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` | Cloudflare version metadata |
| Active deployment | `f5623454-2c7c-451e-a0c2-fb59e28edff1` | Cloudflare deployment metadata |
| Traffic | `100%` to v89 | Deployment version allocation |
| Domain | `https://biner.my.id` | Existing project domain |
| D1 binding | `DB` | Worker version binding metadata |
| D1 database | `biner-db` | Cloudflare D1 metadata |
| D1 UUID | `25ca82bc-ff0a-48ef-8a53-71cfa9832485` | Cloudflare D1 metadata |
| D1 applied migration | `0028_winrate_multiplier_contract.sql` | Read-only D1 migration history |

Worker v89 binding names observed (values intentionally omitted): `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner/bootstrap binding was present in this active version metadata.

## 2. Production D1 snapshot

Read-only D1 inspection found 24 tables. Role counts: 1 Admin and 11 Member accounts. Owner count is 0; `owner_guard` row count is 0. `users.auth_epoch`, `sessions.auth_epoch`, and `admin_user_assignments` are absent.

| Data set | Production rows |
|---|---:|
| `koin_accounts` | 0 |
| `koin_ledger` | 0 |
| `koin_rounds` | 0 |
| `koin_policy_versions` | 0 |
| `koin_admin_operations` | 0 |
| `owner_guard` | 0 |
| Legacy `wallets` | 18 |
| Legacy `ledger` | 0 |
| `deposit_requests` | 0 |
| `withdrawal_requests` | 0 |
| `exchange_trades` | 0 |
| `user_notifications` | 0 |
| `idempotency_requests` | 0 |

The production stake-bound trigger still allows up to 10,000,000 cents (100,000.00 Koin). Migration 0032 (50,000.00 cap) is not applied. Migration 0031 (Global 50.00% seed) and 0033 (retire batch-table writes) are also not applied.

## 3. Source identity

Current main source blob SHAs:

| File | Blob SHA |
|---|---|
| `src/index.js` | `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` |
| `src/ui.js` | `bb73f7d4692acde9a56854ede8ba950310c8e3b9` |
| `src/koin-engine.js` | `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` |
| `src/market-data.js` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` |
| `wrangler.jsonc` | `84e55f60f5cb42f15f70cb381be81dd0cae59f3f` |
| `package.json` | `5ce224a3336194fd0bce29eb16096afa3c8deceb` |

Main HEAD commit `242fe223...` adds only `docs/BINER_Member_v1.1_ACUAN_FINAL_REVISI_8_2026-12-24.zip`; it does not change runtime source. The Library ZIP and BOS overrides above remain the active authority for this audit.

## 4. QA and PR state

- Main validation run `51418185764`: success; deployment job skipped.
- PR #161 QA branch HEAD: `9a2cae97e44734f157dcbc023ed8f8a1b84befb3`; validation run `51443516340` was in progress at the timestamp above.
- PR #161 remains Draft; it is not production.
- PR #166 remains Draft and contains migration 0038 (12-symbol catalog) and migration 0041 (QRIS Koin Top Up). Both conflict with the current four-symbol / Top Up disabled authority and are not mergeable under this contract.
- PR #169 is audit-only and is based on PR #166; it must not be treated as a clean main-based release branch.
- PR #127 is merged. PR #102 remains auth/security-only.
- Main source already contains the atomic GLOBAL pause predicate; PR #103 must not be cherry-picked.

## 5. Safety statement

Production D1 inspection used SELECT/PRAGMA/schema reads only. `rows_written=0`; `changed_db=false`. No production Worker upload/deployment, traffic change, secret change, user mutation, balance mutation, ledger mutation, round creation, settlement, or public-page edit occurred.

## 6. Gate 0 status

**NO-GO.** Critical blockers remain: Owner bootstrap/assignment/auth generation parity, D1 migration parity, public route/screenshot baseline, complete Market Reference feed mapping, and a verified rollback bridge against both D1 0028 and the approved post-migration schema.


## Run 461 follow-up — 2026-12-24T04:52:00+07:00

- PR #161 current QA head: `266417682ec2e67043c8709f75d25ee29ee66521`.
- Exact-head validation run: `51446023869`, currently IN PROGRESS at this timestamp; source packing and isolated full D1 migration step have passed, regression test step is running.
- Earlier run `51443516340` on head `9a2cae97...` failed with 24 test failures. The first bridge implementation incorrectly treated schema-probe failures as D1 0028 and gated all privileged routes before normal auth/legacy-route checks.
- Follow-up fixes distinguish a failed/unknown schema probe from a confirmed old schema, preserve strict behavior for test doubles, narrow the legacy-schema gate to Admin/Owner login and Owner bootstrap, run the Koin schema gate only after Member authentication, and allow Owner login/bootstrap on auth_epoch schema before the assignment table while keeping Admin login and Owner Admin-management gated on assignment schema.
- Test fixture phone was normalized to `6281234567890`; the assignment-table count assertion now uses numeric conversion.
- These fixes are QA-only. No production Worker, D1, secret, user, balance, ledger, round, settlement, or public page was changed.


## Run 462 revalidation — 2026-12-24T05:24:46+07:00

The authoritative Library ZIP was materialized again and verified:
- File: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
- Original name: BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
- ZIP integrity: PASS (65 archive entries including the root README; no CRC errors).
- Root README and the governing Master Plan, Product Decision, Revision Notes, Admin Winrate Specification and Public Baseline template were re-read. Later explicit BOS amendments remain controlling for r=0.85–0.95, PROBABILITY-only, 50.00% initial Global target, 100.00–50,000.00 Koin stake and disabled Top Up.

Current source/deployment identity rechecked:
- GitHub main HEAD: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Audit branch HEAD before this evidence update: 19748f474d44a098ea1379e14da9f3a5083b055e, based on main.
- Worker biner: version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, 100% traffic; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Domain biner.my.id; D1 binding DB -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

Current production D1 revalidation (SELECT only):
- 28 applied migrations; last row is 0028_winrate_multiplier_contract.sql.
- 24 application tables plus Cloudflare internal _cf_KV.
- Users: 1 ACTIVE Admin and 11 ACTIVE Members; Owner count 0.
- owner_guard rows 0; admin_user_assignments table absent.
- users.auth_epoch and sessions.auth_epoch absent.
- koin_accounts 0; koin_ledger 0; koin_rounds 0; legacy wallets 18.
- koin_policy_versions still includes legacy distribution_mode and batch_size; koin_rounds still includes legacy distribution_mode, batch_id, and batch_position.
- Every D1 query reported rows_written=0.

PR/CI recheck:
- PR #127 is merged into main.
- PR #161 remains Draft. Latest QA head 7e28ff556fd580d4095d76508b11d7010786cdea; exact-head CI 51453170632 is in progress after the two fixture failures in prior run 51446023869 were corrected.
- PR #166 and #169 remain Draft; #166 includes 12-symbol/QRIS Top Up changes that conflict with current BOS authority; #169 is audit-only and based on #166.

The current public baseline is still incomplete: the web retrieval tool could not fetch https://biner.my.id/ in this run, and no same-viewport screenshot/hash comparison was captured. This is a retrieval limitation, not evidence that the site is down.


## Run 462 deployed-v89 source parity correction

The active Worker v89 source is commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f, not the current main HEAD. Four critical files were re-fetched at the deployed source commit and compared with main:

| File | Deployed v89 blob | Main blob | Same? |
|---|---|---|---|
| src/index.js | 10ba2752bc426e1678fba64361c849df13e9471e | c2cd7b2ba170b2858e347dc96e1bc340ec1b2735 | NO |
| src/ui.js | 851cf271f31aa8fbd5b17cbb80eb60ef197c5c65 | bb73f7d4692acde9a56854ede8ba950310c8e3b9 | NO |
| src/koin-engine.js | 4affc928b4700af7db2c58a5f0486c3e5c7fb45f | 07a9fea0b6a4a8b0b222da3aff28221cf8c749b4 | NO |
| src/market-data.js | d6913319fcdf4268022f8ef6cee02b157f24fc43 | d6913319fcdf4268022f8ef6cee02b157f24fc43 | YES |

Consequences confirmed from deployed v89 source:
- v89 Koin stake maximum is 100,000.00 Koin; main is 50,000.00. Production /api/config also advertises 100,000.00.
- v89 round symbols are XAUUSD.vxc, BTCUSD.vxc, CADJPY.vxc, EURUSD.vxc, EURCAD.vxc, XAGUSD.vxc; main uses BTC/USDT, ETH/USDT, XAU/USD, EUR/USD.
- v89 startRound() checks policy pause in resolvePolicy(), then inserts with a plain VALUES statement. It does not include the atomic koin_policy_control.is_paused=0 predicate present in current main. The PR #103 atomic GLOBAL pause fix is therefore not deployed in v89.
- v89 GET /api/admin/koin/batches reads koin_policy_batches; current main returns 410 LEGACY_FEATURE_DISABLED. Production koin_policy_batches has 0 rows; no batch write statement was found in v89 koin-engine source.
- v89 Member Log exposes a clickable “Pratinjau Detail Top Up” route and a separate koin-topup-detail page. It has no payment/Top Up API or ledger mutation, but it is not the required inert “Segera Hadir” placeholder. Current main replaces it with a disabled button.
- v89 and main both implement profit component 85–95 inclusive in 1% steps and total multiplier 1.85x–1.95x including stake.

The source map for the active deployment was previously established in Run 459; this run rechecked the four runtime-critical files. Main source behavior must not be described as deployed behavior until a release is accepted.


## Run 462 CI and schema-matrix status — 2026-12-24T05:36:02+07:00

- PR #161 exact-head run 51453170632 completed SUCCESS on 7e28ff556fd580d4095d76508b11d7010786cdea. npm run source:pack, npm run check, full local D1 migration chain through 0040, and npm test all passed; 458 tests passed, 0 failed. Deployment was skipped.
- A further local-only candidate bridge test for migration cutoffs 0035, 0039 and 0040 was committed at 26c4398a22cb82dcd33fa1c1657ee2ac80bb0c04. Its CI run 51454703398 is queued. The candidate bridge is not yet accepted for those intermediate schema states.


## Run 462 Cloudflare Owner binding check — 2026-12-24T05:38:04+07:00

Read-only Cloudflare Worker settings for biner show secret bindings ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID and GOOGLE_CLIENT_SECRET, plus D1 binding DB. No plain variable names are configured. OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent. No secret values were retrieved or printed.

This matches the production D1 snapshot: Owner users 0 and owner_guard rows 0. Owner bootstrap cannot be completed from the current deployed Worker configuration. No Cloudflare setting or secret was changed.


## Run 463 revalidation — 2026-12-24T06:22:16+07:00 (Asia/Jakarta)

Authoritative package re-opened from Library path `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (original filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`).
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- Size: 7,873,015 bytes; ZIP has 65 entries; `unzip -t` reports no errors.
- Root README within the package is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`.
- The newer revision-8 ZIP added to main by commit `242fe22363af465aa926dbb27acfd1e89f68d711` is not substituted for the pinned Library package. The explicit 15/19 December BOS amendments remain authoritative only within their stated scope.

Current GitHub:
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; this commit adds the revision-8 ZIP artifact only.
- Audit branch before this update: `6d6ae1528bf223c295e2bece9d13ab42e9278d9f`.
- Main push CI run `51418185764`: validation success; production deployment job skipped.
- PR #127 is merged. PR #161 remains open/Draft/unmerged at head `26c4398a22cb82dcd33fa1c1657ee2ac80bb0c04`.

Current Cloudflare:
- Worker `biner`: deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (v89), 100% traffic.
- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`.
- Read-only D1 migration ledger ends at `0028_winrate_multiplier_contract.sql`.
- `users.auth_epoch` and `sessions.auth_epoch` are absent; `admin_user_assignments` table is absent.
- Role/status counts: 1 ACTIVE Admin, 11 ACTIVE Members; no Owner; `owner_guard` has 0 rows.
- Koin accounts, Koin ledger, Koin rounds, policy versions, policy audit, and archived batch rows are all 0. Legacy wallets: 18; legacy deposits, withdrawals and ledger rows: 0.
- D1 Studio reported `rowsWritten=0` for all successful read-only queries. No production data was changed.

QA:
- PR #161 exact-head run `51454703398` completed SUCCESS on `26c4398a22cb82dcd33fa1c1657ee2ac80bb0c04`.
- `npm run check` PASS; `npm test` PASS: 462 tests, 462 passed, 0 failed, 0 skipped.
- Isolated local D1 schema cutoffs 0035, 0039 and 0040 passed. Worker deployment job was SKIPPED.

## Run 464 live Cloudflare identity recheck — 2026-12-24T07:35:21+07:00

Cloudflare API read-only result:
- Worker `biner`, deployed version number 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Current deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Custom domain `biner.my.id` enabled; workers.dev hostname `biner.premiumdigital-id.workers.dev` enabled.
- D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cron trigger `* * * * *`.
- D1 metadata: production version, 442,368-byte file, read replication disabled.
- Direct public URL open from the current web capture environment returned an access error; HTTP status and screenshots remain BELUM DIKETAHUI.
- D1 schema/migration read was SELECT-only; `rows_written=0`, `changed_db=false`.

Source: Cloudflare Worker architecture diagram and read-only Workers/D1 API calls. No deployment or configuration mutation was called.

### Run 464 Worker settings confirmation
- Read-only Worker settings show secret binding names `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` only; no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding. Values were not read.
- Compatibility date `2026-11-16`, flag `nodejs_compat`, D1 binding `DB`, and observability enabled.


## Run 465 live identity recheck — 2026-12-24T08:39:22.419+07:00

- Authoritative Library ZIP: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; archive integrity PASS.
- Repository: aryaandrayugabali01-hue/bin; main 242fe22363af465aa926dbb27acfd1e89f68d711; audit branch audit/gate0-v11 at 262c163dbab5cc2f1995cd89090298f3ea57ea75 before Run 465 documentation commits.
- Worker biner: v89 / 100%; version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1; custom domain biner.my.id.
- D1 binding DB -> biner-db; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; applied migration head 0028.
- Mode: production metadata and SQL inspection read-only; no QA mutation and no production deployment.
- Run 465 D1 evidence: role counts 1 ACTIVE Admin / 11 ACTIVE Member / 0 Owner; owner_guard 0; auth_epoch absent on users and sessions; assignment table absent; 18 legacy wallets; Koin accounts/ledger/rounds/policy versions/policy audit/legacy batches 0; policy_control singleton exists with is_paused=0. All SELECT/PRAGMA queries returned rows_written=0 and changed_db=false.
- Timestamp UTC 2026-12-24T01:39:22.414Z; Asia/Jakarta 2026-12-24T08:39:22.419+07:00.


## Run 467 — live production identity and schema recheck — 2026-12-24T09:27:57+07:00 (Asia/Jakarta)

- Pinned Library package reopened: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` passed, 65 ZIP entries and 64 manifest-listed files.
- Repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`. Existing audit branch before this run: `audit/gate0-v11` at `f6b09f803f3e669d199ac77e422c7d4f6ede2d23`.
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%; custom domain `biner.my.id`; D1 binding `DB`.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production metadata reports 24 tables, 442,368 bytes; applied migration head 0028.
- Production has 1 ACTIVE Admin and 11 ACTIVE Members, no Owner, zero `owner_guard` rows, no auth_epoch columns and no Admin assignment table. Koin accounts/operations/ledger/rounds/policies/batches are present as schema but have zero rows. The Global pause singleton exists and is not paused; no Global policy version is seeded.
- Current main includes migrations 0029–0033. In particular, 0031 Global Winrate 50.00% seed, 0032 50,000 Koin cap and 0033 batch-table write retirement are not live.
- Main CI #2714 succeeded. PR #161 exact-head CI #2786 succeeded; PR #166 exact-head CI #2827 succeeded but includes unauthorized Top Up/QRIS and 12-symbol scope. PR #161 remains Draft, has no review submissions/threads, and is 76 commits ahead / 1 behind main.
- D1 SQL was read-only; all successful query metadata reported `rows_written=0`, `changed_db=false`. No production configuration or data was changed.

## Run 468 current production identity — 2026-12-24T10:23:06+07:00

- Repository main: `aryaandrayugabali01-hue/bin`, full SHA `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`, head at this run start `0dd1a5c66560f94008bc2b3f2c8b7ef890663204`.
- QA branch: `qa/gate0-owner-auth-clean-main-20261224-run468`, commit `410b46d0c1b30a0827a923f246f3e81ffa8b11cd`; PR #170 Draft against main.
- Worker: `biner`, v89, 100% traffic; custom domain `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 metadata: version `production`, 442,368 bytes, read replication disabled; applied migration 0028. Current Time Travel bookmark endpoint succeeded; value omitted from the public audit record.
- Run mode: production Worker/D1 metadata and aggregate SQL were read-only; source/CI work was on non-production branches. No production configuration or data mutation.

Current production auth/Koin parity remains NO-GO: one ACTIVE Admin, eleven ACTIVE Members, zero Owner/owner_guard, no auth_epoch columns, no Admin assignment table and no Koin account/ledger/round/policy rows.

### Run 468 — exact Cloudflare Worker deployment identity

Cloudflare Worker deployment API read-only result:
- Active deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Created: `2026-12-15T04:30:16.168586Z` (11:30:16.168 WIB).
- Source: `wrangler`.
- Traffic: 100% to Worker version 89.
- Active Worker version ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Previous listed versions: v88 `e24e7101-f494-4947-844a-e8c5a5b2721d`; v87 `ef5783cc-b298-446b-8ca7-211a37d29ec0`; v86 `b5486f7c-3ea0-4021-b19f-e35e0872cae9`; v85 `ccf849c3-666f-4c8f-b0d3-8d109dc9a55a`.
- Version/deployment annotations contain no `workers/commit_sha`, repository URL or PR number. The source commit that produced v89 is therefore BELUM DIKETAHUI.
- Worker settings: compatibility date `2026-11-16`, flag `nodejs_compat`, usage model `standard`.

Worker binding/secret-name inventory:
- D1 binding `DB`.
- Secret names present: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Owner secret names absent: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`.
- Secret values were not retrieved or recorded.

This confirms production v89 and 100% traffic. Owner bootstrap cannot pass the release preflight until an approved Owner authentication mode is configured. No settings or secrets were changed.



### Run 470 — deployed Worker metadata clarification (2026-12-24T11:12:39+07:00)

- Active Worker `biner`: version v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; traffic 100%.
- Cloudflare version metadata reports `source=wrangler`, `triggered_by=version_upload`, created `2026-12-15T04:30:15Z`; it does not expose a Git commit SHA or source revision. Deployed source-to-repository commit parity is therefore **BELUM DIKETAHUI**.
- Custom domain: `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`. Audit branch after Run 470 state mapping: `da19152bb2c98f6ec7c6c642415c98aaf6be350d`.
- Production D1 latest migration remains 0028. Latest direct aggregate SELECT returned `rows_written=0`, `changed_db=false`, `changes=0`.


### Run 470 supplement — authoritative Worker v89 source mapping

The active Cloudflare version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` is now mapped to its deployed source commit through GitHub Actions:
- PR #93 merged commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` at `2026-12-15T04:28:50Z`.
- Biner CI/deploy run #1232 (`49463356231`) checked out exactly that commit, applied `0028_winrate_multiplier_contract.sql` to production D1, then deployed Worker `biner`.
- Deploy job #152266075106 logged `Current Version ID: dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at `2026-12-15T04:30:17Z`, matching the active Cloudflare v89 version.
- Therefore Worker v89 source parity is **VERIFIED** against commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; the earlier metadata-only “BELUM DIKETAHUI” is superseded by this deployment-log evidence.
- The same deploy log confirms the live D1 was advanced to migration 0028 before Worker deployment. No current-run production mutation was performed.

## Run 471 — live identity and schema recheck — 2026-12-24T11:26:12+07:00

- Re-materialized the exact Library package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` passed (65 archive entries). Root `README.md` was re-read and remains the highest package authority; later BOS overrides remain limited to their explicit decisions.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`. Audit branch at run start: `258cc25faa2a81898231dd6549f60ac0344fa5a6`.
- PR #127 is closed/merged at `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`. PR #103 is closed without a GitHub merge, but the atomic GLOBAL pause predicate is present in current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`; the production v89 source commit predates that predicate.
- Worker `biner`: v89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Deploy run #1232 maps this version to source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 migration ledger ends at `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11` (UTC). Role aggregate remains 1 ACTIVE Admin and 11 ACTIVE Members; 0 active Owners; `owner_guard` has 0 rows; `auth_epoch` is absent from users/sessions; `admin_user_assignments` is absent. Koin accounts, ledger, rounds, policy versions, policy audit and batch rows are all 0.
- Live round stake trigger is still 10,000–10,000,000 cents (100.00–100,000.00 Koin), exceeding the approved 50,000.00 Koin maximum. All D1 queries in this run were SELECT-only; metadata reports `rows_written=0`.
- Clean-main QA PR #170 branch `qa/gate0-owner-auth-clean-main-20261224-run468` is at exact head `80a2951b8757357542f893a0b886c7435618e4ca`, based on current main. Biner CI #2887 and snapshot restore #265 are running on that exact head; source pack, dependency installation, full local migrations, production export, exact-0028 snapshot verification, local restore and migration verification have passed so far. Regression suites are still running.

## Run 472 — live identity and D1 revalidation — 2026-12-24T12:34:21.709+07:00 (Asia/Jakarta; UTC 2026-12-24T05:34:21.709Z)

- Reopened Library authority /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; original filename BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. sha256sum matched and unzip -t reported no compressed-data errors.
- Current main remains 242fe22363af465aa926dbb27acfd1e89f68d711.
- QA branch qa/gate0-owner-auth-clean-main-20261224-run468 is 42 commits ahead of main; latest audit-created candidate commit is ef2026699db84971639f9ae6df01bc5bbe5031c3.
- Cloudflare read-only architecture: Worker biner; active deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; 100% traffic to version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b (v89); custom domain biner.my.id; D1 binding DB -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; cron * * * * *. No traffic/deployment change.
- Production D1 SELECT/metadata snapshot: 24 application tables; latest applied migration 0028; 1 active Admin, 11 active Members, 0 active Owner; owner_guard 0; admin_user_assignments absent; users.auth_epoch and sessions.auth_epoch absent; Koin accounts/ledger/rounds/policy versions 0; legacy wallets 18. Migrations 0031/0032/0033/0035/0039/0040 are not applied.
- Trigger evidence: stake validation still permits stake_cents up to 10,000,000 (100,000.00 Koin); approved maximum is 5,000,000 (50,000.00 Koin). koin_policy_batches has only its no-delete trigger; insert/update retirement triggers are absent. koin_policy_control has one row with is_paused=0.
- Worker settings expose only Admin/Google secret binding names; Owner credential/bootstrap names remain absent. Secret values were not read.
- All production D1 inspection was read-only; query metadata reports rows_written=0; changed_db=false. No production Worker, D1, user, balance, ledger, round, settlement, secret, traffic, public or auth page was changed.

## Run 474 — baseline identity recheck

- Timestamp: `2026-12-24T07:34:32Z` / `2026-12-24 14:34:32 WIB`.
- Authority ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Main SHA: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch prior head `5c76c1b1ff6b3761173003bb51ef0d3ae0303fa0`.
- Worker `biner`: active v89, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Domain `biner.my.id`; D1 binding `DB`; D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration 0028.
- Mode: production read-only inspection and isolated QA local D1 restore. No production writes or deployment.


## Run 476 — Cloudflare production architecture refresh — 2026-12-24T16:31:09+07:00

The existing Worker architecture was re-read through the Cloudflare control plane. The deployed snapshot remains the same Worker version and traffic split recorded in the prior baseline; the custom domain, D1 binding and scheduled trigger were returned by the architecture source. The full architecture card is displayed with this execution. No Worker configuration, binding, domain, trigger, traffic or deployment was changed.


## Run 477 — fresh production D1 and public control-plane recheck — 2026-12-24T17:28:20+07:00

Main remains `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch prior head `1c13023de0cb3c684aae3c745b1e0c0bdbc23578`. Worker `biner` remains v89 at 100% traffic, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. D1 binding `DB` remains `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, migration head 0028.

Fresh read-only checks confirm 26 tables; no `admin_user_assignments`; no `auth_epoch` on users/sessions; 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner, 0 owner_guard; and zero Koin account/operation/ledger/round/policy/audit/batch rows. D1 reads report `rows_written=0` and `changed_db=false`.

Cloudflare control plane confirms the `biner.my.id` zone is active and the enabled custom Worker domain maps to service `biner`. Public HTTP remains unmeasured: local DNS resolution failed (resolver exit 2; curl exit 6) and web open was inaccessible. This is an execution-environment lookup failure, not evidence of site downtime. No production resource changed.


### Run 477 audit-branch post-update identity

The Run 477 documentation commits advanced `audit/gate0-v11` / PR #60 to `dee9e9e505cc85ff7c38a02613370a3fa218adc1`. This is an audit-only branch head; main remains `242fe22363af465aa926dbb27acfd1e89f68d711`. No production deployment or runtime change resulted.


## Run 478 — Cloudflare identity and production baseline — 2026-12-24T11:37:44.481Z (2026-12-24T18:37:44.481+07:00)

- main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch parent `622aeed6248d80d3c424ab284ec13c505ddcaf37`.
- Worker biner v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Zone biner.my.id active, not paused; proxied AAAA 100::.
- D1 biner-db UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration head 0028.
- Live public HTTP smoke succeeds through Cloudflare Browser Rendering; screenshot binary persistence partial due rate limit.
- D1 rows_written=0; changed_db=false.

Full evidence: [Run 478](evidence/run478-production-api-d1-public-http-20261224.md).


## Run 480 — identity and production snapshot — 2026-12-24T20:22:08+07:00

- Exact authority ZIP SHA verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- `main` remains `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run head `4c9df6af8a9d9bda72707f8000ec6fa6f87764dc`.
- Worker `biner` remains v89 / 100% traffic; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `biner.my.id`; D1 binding `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration head 0028.
- Read-only D1 snapshot reconfirmed 24 application tables, no Owner/owner_guard, no auth_epoch or assignment table, no Koin account/ledger/round/policy data, and 18 legacy wallet rows.
- Mode: production read-only inspection; QA candidate tests and restore run against isolated local D1 only.
- Full evidence: [Run 480](evidence/run480-d1-market-public-ci-recheck-20261224.md).


## Run 481 — refreshed baseline identity — 2026-12-24T21:30:30+07:00

- Authority ZIP SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS, 65 entries.
- Repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`, previous head `8b6b769786310653c8a0b8880817e97bc54d2e6b`.
- Worker `biner`: version 89, 100% traffic; domain `biner.my.id`; D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Mode: read-only Cloudflare architecture and D1 SELECT; repository changes limited to this existing audit branch.
- Production public pages, Worker, D1, users, balances, ledger, rounds, settlements, secrets, domain and bindings were not changed.

Full evidence: [Run 481](evidence/run481-current-recheck-20261224.md).


### Run 481 — direct Worker version metadata

Cloudflare Get Worker Script Version confirms active v89 metadata: created `2026-12-15T04:30:15.055542Z`, source `wrangler`, handlers `scheduled` and `fetch`, script etag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`. The active version exposes only the secret binding names `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; Owner bootstrap binding names are absent. Secret values were not accessed.


### Run 481 — exact deployed Worker source identity

Cloudflare Worker Script Content v2 returned the active v89 bundled `index.js`: 1,204,895 bytes, SHA-256 `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`. GitHub deployment run #1232 / `49463356231` succeeded on source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` and records the same Cloudflare version ID. Current main `242fe22363af465aa926dbb27acfd1e89f68d711` is a different commit; production source parity is not established. The exact deployed bundle digest is pinned in PR #170's artifact-verification source.

## Run 482 live identity recheck — 2026-12-24T22:26:49+07:00

- Pinned Library ZIP re-opened; SHA-256 exact match `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Main HEAD remains `242fe22363af465aa926dbb27acfd1e89f68d711`; existing audit branch `audit/gate0-v11`.
- Cloudflare GET confirms Worker `biner` v89 / 100%, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, domain `biner.my.id`, D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner bootstrap names. Values were not read.
- D1 migration high-water mark remains 0028; 24 application tables; production Owner/auth_epoch/assignment and Koin account/ledger/round/policy data remain absent.
- SELECT-only D1 metadata: rows_written=0; no DDL/DML/migration issued; changed_db=false.
- Gate 0 remains NO-GO. Full evidence: [Run 482](evidence/run482-live-readonly-20261224.md).

### Run 482 — D1 recovery metadata

Cloudflare D1 metadata GET confirms the existing `biner-db` is on the `production` storage subsystem. The current Time Travel bookmark GET succeeds. Retention plan and exact recovery window remain BELUM DIKETAHUI. No live restore was attempted; restore-in-place is destructive. Candidate PR #170's restore rehearsal remains isolated local D1 only.


## Run 483 — current identity and production recheck — 2026-12-24T23:29:40+07:00

- Authority package reopened from Library; SHA-256 exact match `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 65 entries; archive integrity PASS.
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run head: `fb294c991a47005ffca925b66a9ccb8e62008e1f`.
- Worker `biner` v89 remains at 100% traffic; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `biner.my.id`; D1 binding `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production migration head 0028.
- Mode: Cloudflare control-plane GET and D1 SELECT-only; QA source/workflow review; audit-branch documentation only.
- D1 query metadata: `rowsWritten=0`; no production DDL/DML/migration; `changed_db=false`.
- No production/public resource changed. Full evidence: [Run 483](evidence/run483-library-live-d1-pr-recheck-20261224.md).


## Run 484 — Live source, Worker, D1, and Arena regression recheck (2026-12-25)

- Reopened the exact Library ZIP and verified SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive CRC check passed.
- Current main HEAD at recheck: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Active Worker version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration 0028.
- Active Worker secret binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner bootstrap names are absent. Secret values were not accessed.
- Full evidence: `docs/gate0/evidence/run484-live-source-worker-d1-arena-recheck-20261225.md`.


## Run 486 — refreshed baseline identity

- Authority ZIP re-opened and SHA-256 reverified: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; 65 archive entries; ZIP CRC integrity PASS.
- Current main: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Audit branch pre-run head: 68c215528628e38a40f64f4deeb17066a9522050.
- Worker biner v89, active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1 at 100%.
- D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; migration head 0028.
- Worker settings binding names: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, DB. Owner bootstrap secret names are absent; secret values were not accessed.
- Read-only mode: Cloudflare GET, D1 SELECT/PRAGMA, GitHub source/workflow inspection, aggregate telemetry and audit-branch docs only.
- D1 meta: rows_written=0; changed_db=false.
- Full evidence: evidence/run486-api-external-consumers-live-d1-20261225.md.


## Run 487 identity refresh - 2026-12-25T03:29:17+07:00

- Authority ZIP SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 65 entries; `unzip -t` PASS.
- Latest repository commit search after 2026-12-19 returns PR #127 merge `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`. Exact main ref HEAD is not returned by the search API; treat this as the latest observed commit, not a separately fetched Git ref.
- Worker `biner`: version 89 / 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 latest applied migration 0028. SELECT-only counts and trigger details are in [Run 487 evidence](evidence/run487-frontend-artboard-state-coverage-20261225.md); `rows_written=0`, `changed_db=false`.
- Mode: read-only production inspection plus source/documentation audit on existing `audit/gate0-v11`. No deployment or production mutation.



## Run 488 — current Cloudflare identity and D1 read-only snapshot

Cloudflare architecture read at 2026-12-24T21:27:10.647Z: Worker biner, active version 89 at 100%, deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; custom domain biner.my.id; D1 binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; cron * * * * *. Main branch exact head 242fe22363af465aa926dbb27acfd1e89f68d711. PR #127 merge commit 5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd is an ancestor of current main; GitHub compare reports current main six commits ahead and zero commits behind.

Direct D1 SELECT-only check: latest migration 0028; 1 active Admin, 11 active Members, no Owner; owner_guard 0; users.auth_epoch and sessions.auth_epoch absent; admin_user_assignments absent; Koin accounts/ledger/rounds/policies/audit/batches all 0; legacy wallets 18; legacy ledger 0; system pause false. Batch retirement has only a no-delete trigger; Admin operation validation has no assignment predicate; stake bound remains 100,000 Koin. D1 rows_written=0 and changed_db=false.

Authority ZIP SHA-256 remains 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; archive integrity PASS (65 entries). BOS amendments of 15 and 19 December remain controlling for the exact product values they supersede. Full evidence: evidence/run488-api-owner-isolation-20261225.md.


## Run 489 identity refresh — 25 December 2026

- Authoritative ZIP materialized from Library and verified: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS (65 entries).
- Main baseline: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch test commit: `77b2e53ead2ce2e5f4534b3d262be6eca0bec26c`.
- Cloudflare Worker `biner`: v89 at 100%; custom domain `biner.my.id`; D1 binding `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; `workers.dev` remains enabled in the current architecture diagram.
- D1 latest applied migration: `0028`; inspection read-only, rows_written=0, changed_db=false.

## Run 490 — refreshed identity and D1 snapshot

- Timestamp: 2026-12-25T06:25:54.379+07:00 (2026-12-24T23:25:54.379Z).
- Authority ZIP SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS, 65 entries.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD: `40ec21fdb92d1581411c24cef7974081bfb44ebe`.
- Worker `biner` v89 / 100%; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `biner.my.id`; D1 binding `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 SELECT snapshot: migration 0028; no Owner/guard/assignment/auth_epoch; Koin account/ledger/round/policy-version rows 0. `rows_written=0`; `changed_db=false`.
- Mode: production read-only Cloudflare GET + D1 SELECT; QA candidate source/review inspection; audit-branch documentation only.


## Run 491 — identity and production parity refresh

- Timestamp: 2026-12-25T07:32:48.515+07:00 (Asia/Jakarta).
- Authority ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch before this report update: `d735a4d0a7317e07a71a48109ad0fd2f4bf90820`.
- Worker `biner`: v89 / 100%; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; domain `biner.my.id`.
- D1 `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest migration `0028_winrate_multiplier_contract.sql`.
- Read-only production SELECT confirms active Admin 1, Owner 0, owner_guard 0, assignment table absent, users/sessions auth_epoch absent, Koin accounts/ledger/rounds/policy_versions/audit rows 0; rows_written=0.
- Live stake guard remains 100.00–100,000.00 Koin. New-round trigger rejects BATCH_QUOTA; legacy batch schema remains present.
- Public root screenshot captured at 390×844/DPR1, SHA-256 `b9dd073a30adb5021e914f08b20a0bb8974ae6870377d2701d9946b267aaf805`.
- No production or public/auth resources changed.


## Run 492 — refreshed identity and live production snapshot (2026-12-25T08:25:52+07:00)

- Authority ZIP SHA-256 and archive integrity reverified; 65 entries.
- `main` HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD `0b3942f6b3628c187258822f5c3ed6ec1f95561c`; comparison: 432 ahead, 0 behind.
- Worker `biner` v89 / 100%; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; workers.dev remains enabled.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration high-water mark 0028 (`0028_winrate_multiplier_contract.sql`).
- D1 read-only aggregate snapshot: 1 active Admin, 11 active Members, 0 Owner, owner_guard 0, assignment table absent, auth_epoch columns absent; Koin accounts/ledger/rounds/policy versions/audit/batches all 0; legacy wallets 18.
- All D1 queries: `rows_written=0`, `changed_db=false`. Worker version metadata exposes no `workers/commit_sha`; exact deployed source commit remains BELUM DIKETAHUI from that API response.
- Full evidence: [Run 492](evidence/run492-production-d1-market-public-20261225.md).

## Run 493 identity and production snapshot (2026-12-25T09:27:14+07:00)

- Authority ZIP: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; archive integrity PASS, 65 entries.
- Repository main: 242fe22363af465aa926dbb27acfd1e89f68d711; audit PR #60 head before Run 493: c11175f7596fe4a45382f8c6f99126d556c05bc6.
- Worker biner: v89 at 100%; active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; domain biner.my.id.
- D1 binding DB → biner-db; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest migration 0028.
- Actual production schema contains 24 application tables. Read-only aggregate: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner, 0 owner_guard, 0 Koin accounts, 0 Koin ledger rows, 0 Koin rounds, 0 policy versions/audit/batches, 18 legacy wallet rows, 0 legacy ledger rows. All queries returned rows_written=0.
- Mode: production GET/SELECT only; screenshot capture; audit branch documentation/evidence. No production write or deployment.


## Run 495 identity recheck — 2026-12-25 11:28 WIB (Asia/Jakarta)

- Pinned Library archive reopened from `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 verified as `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Repository main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch `audit/gate0-v11` pre-update head `be4222170f816ce705b78fa5140bdcd215f795b6`.
- Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, traffic 100%, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production migration tail 0028.
- Mode: production inspection SELECT-only; CI and restore performed only in isolated QA/local D1.
- D1 metadata: `rows_written=0`; `changed_db=false`.


## Run 497 — live identity and deployment inventory refresh

- Timestamp: 2026-12-25T12:25:40+07:00 (Asia/Jakarta); authority ZIP SHA-256 verified and archive integrity PASS.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD: `3186a9007e093936714b6d16a27d55aee5fd119c`; PR #170 candidate HEAD: `0a54734a920290c25aa7ea9c26ace7180b8251b1`.
- Worker `biner`: v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, traffic 100%, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; latest Cloudflare version inventory is v89. Domain `biner.my.id`; workers.dev remains enabled.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration high-water mark 0028.
- Live SELECT-only D1 confirms no active Owner/owner_guard, no auth_epoch columns, no Admin–Member assignment table, and zero Koin accounts/ledger/rounds/policy-version rows. Production SQL reported `rows_written=0`.
- Cloudflare secret-name metadata confirms Owner secret bindings are absent; no values were retrieved.
- Evidence: [Run 497](evidence/run497-owner-preflight-rollback-20261225.md).

## Run 498 — live identity, Worker architecture and D1 read-only confirmation (2026-12-25T13:25:05+07:00 (Asia/Jakarta))

- Authority package reopened from Library: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS; 65 entries.
- Existing repository: `aryaandrayugabali01-hue/bin`; main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch `audit/gate0-v11`, pre-update HEAD `9503ce9168780d95240fba7a0ca492977e0db95a`; PR #60 remains Draft/open.
- Cloudflare architecture API recheck: Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; workers.dev `biner.premiumdigital-id.workers.dev` remains enabled; cron `* * * * *`; logs/traces enabled; previews disabled.
- Production D1 `sqlite_master` read-only inventory returned 60 objects: 24 application tables and 36 triggers. A separate SELECT confirmed latest migration `0028_winrate_multiplier_contract.sql`; active Owner 0; `owner_guard` 0; Koin accounts/ledger/rounds/policy versions/policy audit/batch rows all 0; legacy wallet rows 18.
- D1 query metadata: `rows_read=31`, `rows_written=0`, `changes=0`, `changed_db=false`. No DDL/DML/migration was issued.
- Gate 0 remains NO-GO; the current Worker/D1 snapshot is evidence only and does not establish production parity with the candidate branch.


## Run 499 — deployed Worker version metadata

Active Worker `biner` v89 is version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, created 2026-12-15T04:30:15Z from Wrangler. Script etag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`; handlers `fetch` and `scheduled`; compatibility date 2026-11-16. Binding names: DB, ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner bootstrap binding names are absent. Version metadata has no source commit SHA, so exact source parity remains BELUM DIKETAHUI.


## Run 502 — live identity and deployment recheck (2026-12-25T16:25:57+07:00)

- Exact Library authority ZIP reopened and verified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 65 entries; archive integrity PASS.
- Repository main remains `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch HEAD at start of this run `e48a4c68e17d22f909f4c2bfa3d51f0f68147b96`; PR #170 candidate HEAD `0734662318b75f47d58800b142b5f516a66e8fc9`.
- Cloudflare Worker `biner` v89 remains at 100% traffic; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`. Custom domain `biner.my.id` and workers.dev `biner.premiumdigital-id.workers.dev` are both enabled; previews disabled; cron `* * * * *`.
- D1 `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production migration high-water mark remains 0028. Current SELECT/PRAGMA inventory: 24 application tables, 34 triggers, 64 indexes. All query metadata reported `rows_written=0` and `changed_db=false`.
- Deployed v89 binding names only: DB, ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner bootstrap binding names remain absent; no secret values were read.
- Full evidence: [Run 502](evidence/run502-live-worker-d1-ci-public-recheck-20261225.md). Gate 0 remains NO-GO.


## Run 503 — baseline identity and production recheck (2026-12-25T17:28:32+07:00)

- Authority ZIP re-opened and hash verified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS, 65 entries.
- Current repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch HEAD before this run: `c8bdd54dd1a7082bed5e459a2e61293e04470dbc`; PR #170 candidate HEAD: `0734662318b75f47d58800b142b5f516a66e8fc9`.
- Worker `biner` v89 remains at 100%; active version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`. Custom domain and workers.dev remain enabled.
- D1 `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration remains 0028.
- Read-only schema and aggregate queries: 24 application tables, 34 application triggers, 31 named application indexes (64 including SQLite/internal indexes); 1 active Admin, 11 active Members, 0 Owner; no assignment table or auth_epoch columns; 0 Koin accounts/ledger/rounds/policy rows; 18 legacy wallet rows. Control rows: one Koin policy control and one system control.
- D1 metadata: `rows_written=0`. No production changes. Full evidence: [Run 503](evidence/run503-admin-policy-ui-d1-public-recheck-20261225.md).

## Run 503 — actual deployed Worker script-content identity

The active Worker v89 script content was fetched through the existing Cloudflare API in read-only mode. Content response length: 2,570,868 bytes; SHA-256: 4450c74f7112e71e289c63c3041d3002e6d5e272dda9edc8073f5a1ec1107328. Active version remains dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100% traffic. The response does not expose a Git commit SHA; exact source-commit parity remains BELUM DIKETAHUI.


## Run 506 — production identity refresh

- Timestamp: 2026-12-25T20:22:42+07:00 (Asia/Jakarta); mode production read-only plus isolated candidate QA.
- Authority package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; integrity PASS.
- Main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run `d929281281b2fab824af0406a5b7b350db0d6189`; compare main/audit ahead 574, behind 0.
- Worker `biner`: active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `biner.my.id`; workers.dev remains enabled; cron `* * * * *`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration 0028.
- Deployed source-map `src/index.js` module SHA-256 `364ef8680c91e1c89856bdfa8a794de00640525d49f227eac60dac0464fc278e`; source Git commit SHA remains BELUM DIKETAHUI.
- Owner secret names are absent; no values accessed. Full evidence: [Run506](evidence/run506-api-dynamic-route-ownership-20261225.md).



## Run 507 — baseline identity and deployed source provenance

- Timestamp: 2026-12-25T21:28:40+07:00 (Asia/Jakarta), equivalent 2026-12-25T14:28:40Z; mode production read-only plus isolated QA evidence review.
- Authority ZIP BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; 65 entries; archive integrity PASS.
- Main 242fe22363af465aa926dbb27acfd1e89f68d711; audit branch pre-run 9b819af6ab996b84e543ddddbcd59525d8bb18de.
- Worker biner active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, 100% traffic; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; deployed source commit verified as 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f by successful deployment run 49463356231 and matching version ID.
- D1 DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest migration 0028.
- Worker workers.dev and cron remain enabled. No Worker setting, binding, domain, route, secret, traffic, or deployment was changed.

## Run 510 — identity and production snapshot (2026-12-26T00:31:51+07:00)

- Authority package reopened: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; archive integrity PASS (65 entries).
- Repository main baseline: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Existing audit branch: audit/gate0-v11; test-fix HEAD af2b795e77bb8921d6e2046bf5cca7a8f5a98592.
- Worker biner v89 remains active at 100% traffic; version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1.
- D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest applied migration 0028.
- Fresh D1 read-only inventory: 24 application tables, 34 triggers, 64 indexes; users 12 (1 ACTIVE Admin, 11 ACTIVE Members), Owner 0, owner_guard rows 0, admin_user_assignments absent, users.auth_epoch absent.
- Koin accounts, admin operations, Koin ledger, rounds, policy versions, policy audit and policy batches each have 0 rows; legacy wallets have 18 rows.
- All D1 SQL/PRAGMA metadata: rows_written=0, changed_db=false, changes=0.
- Public retrieval retry: web retrieval returned internal errors; Cloudflare Browser Rendering returned HTTP 429 before an origin response. Runtime public route status from this attempt remains BELUM DIKETAHUI.
- No production Worker, D1, public/auth page, account, balance, ledger, round, settlement, user, secret, binding, domain or traffic change occurred.

## Run 510B — deployed Worker version metadata (2026-12-26T00:31:51+07:00)

A read-only Cloudflare version lookup for biner v89 confirmed:

- Version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; version number 89; created 2026-12-15T04:30:15.055542Z.
- Source: wrangler; script ETag 5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6.
- Deployed handlers: fetch and scheduled; compatibility date 2026-11-16; nodejs_compat enabled.
- D1 binding DB points to biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Secret binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No secret values were read or recorded.
- Worker diagram continues to show 100% traffic on v89. This confirms deployed metadata, not source-code parity with current main.


## Run 511 identity refresh — 2026-12-26T01:36:28+07:00

- Authority ZIP re-opened and verified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`, archive integrity PASS (65 entries).
- Main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch head after Run511: `f8c6a80f79b4a2cfb38de1b69b019079ed318c93`.
- Worker `biner`: v89 / 100% traffic; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration remains 0028.
- Read-only mode. D1 query metadata: rows_written=0, changed_db=false. No production mutation or deployment.
- Full current evidence: `docs/gate0/evidence/run511-public-baseline-telemetry-independent-review-20261226.md`.


## Run 515 — fresh identity, Worker binding and production D1 snapshot (2026-12-26T05:37:51+07:00)

Authoritative archive reopened and SHA-256 reverified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

- Repository `aryaandrayugabali01-hue/bin`: current `main` HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch head before this evidence commit `9bfd8359f79179273430f71f77cff45f24307a02`.
- Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, traffic 100%. Binding `DB` points to D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Compatibility date `2026-11-16`, flag `nodejs_compat`.
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner-specific secret binding. Values were not read.
- Production D1 `biner-db`: 24 application tables; latest applied migration `0028_winrate_multiplier_contract.sql`. Current Time Travel bookmark `000003b1-00000002-0000514c-6c597fcdc1c2b4d252759a474057a83d`.
- User aggregate: 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner; `owner_guard` 0 rows. `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent.
- Koin accounts, admin operations, ledger, rounds, policy versions, policy audit, policy batches, idempotency requests and notifications: 0 rows each. Legacy wallets: 18; legacy ledger: 0. Both control rows are unpaused.
- All D1 reads were SELECT-only; `rows_written=0`, `changed_db=false`. No migration, DDL, DML, restore overwrite or user/account mutation.



## Run 517 — live Worker/D1 identity refresh (2026-12-26T07:30:42+07:00 Asia/Jakarta)

The exact authority archive was reopened and verified (SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS). Main remains `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-update head was `67e82e9e9d5f1fbc2e4721431220508bddb6a1b7`.

Cloudflare confirms Worker `biner` version 89 at 100% traffic, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, domain `biner.my.id`, and binding `DB` to D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Cron remains `* * * * *`. Owner credential/bootstrap binding names remain absent.

Production D1 latest migration remains `0028_winrate_multiplier_contract.sql`. The read-only catalog shows 24 application tables; the D1 list endpoint's `num_tables=0` field is inconsistent with the catalog. User aggregate is 1 ACTIVE Admin, 11 ACTIVE Members and 0 Owner; owner_guard has 0 rows; assignment and auth_epoch columns remain absent. Koin account/ledger/round/policy data is empty. Every D1 query reports `rows_written=0`, `changed_db=false`.

Audit branch exact-head CI #3365 passed 429/429; deployment was skipped. Gate 0 remains NO-GO. Full details: `evidence/run517-production-d1-worker-recheck-20261226.md`.

## Run 522 — deployed Worker identity recheck (2026-12-26T12:39:47+07:00 Asia/Jakarta)

Cloudflare API source: deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, deployed Worker version 89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, traffic 100%. Deployment creation time: `2026-12-15T04:30:16.168586Z`. Version metadata reports runtime compatibility date `2026-11-16`, `nodejs_compat`, and handlers `fetch` + `scheduled`.

Deployed resource identity: custom domain `biner.my.id`; workers.dev `biner.premiumdigital-id.workers.dev`; D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; scheduled trigger `* * * * *`. Secret binding names observed only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Values were not read or printed.

Repository refs at this recheck: main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch before this baseline update `13091add7274b891ecc5eef6ae412dbd548dd19c`. Worker and D1 were read-only inspected; no deployment, binding, secret or data mutation occurred.

## Run 523 identity and production D1 recheck — 2026-12-26T13:39:47+07:00 (Asia/Jakarta)

- Reopened the pinned Library ZIP; expected SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; ZIP integrity PASS.
- Current main: 242fe22363af465aa926dbb27acfd1e89f68d711; audit branch pre-run HEAD: ba472d46e32ba265b0a865cb89bdef81dcd1f82b.
- Cloudflare Worker architecture was re-read from the control plane. Worker biner remains on version 89 at 100% traffic; domain, D1 binding and deployment identity are unchanged from the recorded production baseline.
- D1 biner-db was queried read-only. d1_migrations latest row is migration 0028 (0028_winrate_multiplier_contract.sql). Production has 24 application tables; Admin/Member aggregates are 1/11; Owner is 0; owner_guard has 0 rows; admin_user_assignments is absent; users.auth_epoch and sessions.auth_epoch are absent; Global policy versions 0; Koin accounts 0; Koin ledger 0.
- Actual live trigger SQL confirms stake maximum 10,000,000 cents = 100,000.00 Koin, not 50,000.00. The only batch trigger found is koin_policy_batches_no_delete; production INSERT/UPDATE retirement guards are absent.
- D1 Studio metadata for all queries reports rowsWritten=0. No DML, DDL or migration was run.

## Run 524 — baseline identity recheck (2026-12-26T14:31:20+07:00 Asia/Jakarta)

- Authority ZIP SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS.
- Main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`, HEAD `85bf630bcad80c03682d8ff4db1f10ed0f19bbdc` at Run524 evidence capture.
- Cloudflare Worker `biner`: version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `https://biner.my.id`.
- D1 binding `DB`: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Applied D1 migration: 0028.
- Execution mode: production read-only inspection and isolated GitHub QA; no production write or deploy.

## Run 525 identity refresh — 2026-12-26T15:41:00+07:00

- Authority package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch HEAD before report update: `c23e119308d1e4d2ef7fd13d8a5002293d28b733`.
- Worker `biner`: deployed version 89, 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration 0028.
- Mode: production read-only inspection and isolated audit branch work. No production write/deployment.

## Run 526 — fresh repository, Worker and D1 identity (2026-12-26T16:02:47+07:00 Asia/Jakarta)

- Authority ZIP was reopened and SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch at run start: `audit/gate0-v11` HEAD `9bf60b3197cfccd7f591c86c8710c9a22e18c9b8`; Run 526 screenshot/evidence commits were added to this branch only.
- Cloudflare architecture snapshot: 2026-12-26T08:56:45.522Z. Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Domain `biner.my.id`; binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; cron `* * * * *`; workers.dev enabled.
- D1 read-only snapshots: 2026-12-26T15:58:51.493+07:00 and 2026-12-26T16:01:09.702+07:00. Applied migration head remains 0028. 24 application tables; 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner; `owner_guard` rows 0; `admin_user_assignments` absent; Koin accounts/ledger/rounds and policy version/audit/batch rows all 0.
- Production stake trigger still permits up to 10,000,000 cents (100,000.00 Koin). Batch table has only a no-delete trigger; INSERT/UPDATE retirement guards are absent. Global control singleton is unpaused but has no policy versions.
- Direct D1 query metadata: `rows_written=0`, `changed_db=false`, `changes=0`. D1 Studio SELECTs reported `rowsWritten=0`.
- No production setting, secret, binding, domain, traffic allocation, Worker, D1 schema/data, account, balance, ledger, round or settlement was changed.
- Full evidence: `docs/gate0/evidence/run526-public-production-parity-20261226.md`.

## Run 527 — fresh baseline identity and D1 recheck (2026-12-26T16:31:19.359+07:00 Asia/Jakarta)

- Authority package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch at run start: `7d4a5f9ef80d05770e0e737bfbb0cbe2f76d8b60`.
- Worker `biner` version 89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `https://biner.my.id`; binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 migration head remains 0028. Fresh SELECT/PRAGMA: 24 application tables; 1 ACTIVE Admin, 11 ACTIVE Members, 0 Owner; owner_guard 0; assignment table absent; users/sessions auth_epoch absent; legacy wallets 18; Koin accounts/ledger/rounds 0; policy versions/audit/batches 0; Global pause flag 0.
- Production stake trigger still permits 100,000.00 Koin. Batch table has only a no-delete trigger; INSERT/UPDATE retirement guards remain absent.
- Worker settings expose only the existing DB binding and secret names `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; values were not read.
- Read-only mode. All D1 queries were SELECT/PRAGMA; rowsWritten=0. No production write/deploy.

Evidence: `docs/gate0/evidence/run527-public-route-and-production-parity-20261226.md`.

## Run 529 — control-plane identity recheck (2026-12-26T17:28:36+07:00 Asia/Jakarta)

- Authority package re-opened; SHA-256 exact: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS.
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD: `87ca4a84b17c2202d5c8b719fbaaea8ddc241767`.
- Cloudflare deployment: Worker `biner` version 89 / version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Existing domain `biner.my.id`; deployed D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; one-minute cron remains configured.
- Production D1 version is `production`, 24 application tables, latest applied migration 0028. Inspection remained read-only.
- Full evidence: `evidence/run529-owner-auth-assignment-candidate-review-20261226.md`.

## Run 530 baseline refresh (2026-12-26T18:30:23+07:00; Asia/Jakarta)

Authority ZIP SHA and archive integrity were reverified. Main remains `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD was `bc8d435f5bad193a3144acdf937e0d78c420b47e`; production Worker remains v89/100% on deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; D1 `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, migration 0028. Exact evidence: `evidence/run530-owner-recovery-credential-mode-and-bootstrap-regression-20261226.md`.


## Run 531 identity refresh — 2026-12-26 19:25 WIB (Asia/Jakarta)

- Authority ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Repository `aryaandrayugabali01-hue/bin`: main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch `audit/gate0-v11` before this evidence commit `899a0ddebb3cf3c39a0aeb9255f27192fb081de5`.
- QA candidate: PR #170 HEAD `4b7f0de006789090d0c7df4cf54442cda3c1254f`.
- Worker `biner`: version 89, 100% traffic, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 applied migrations, latest 0028.
- Mode: production read-only inspection plus isolated QA restore; no production write.


## Run 532 identity refresh — 2026-12-26 20:31 WIB (Asia/Jakarta)

- Reopened exact authority ZIP; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 65 entries and archive CRC integrity PASS.
- Repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch at run start: `7549ebf83a89be0f783c3a3f629ee7f5d4950a3d`.
- Worker `biner`: version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b)); active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1); 100% traffic.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration history ends at 0028.
- Owner secret names are absent from the live Worker secret metadata; no secret values were read.
- All production inspection was read-only. D1 SELECT/PRAGMA metadata consistently returned `rows_written=0` and `changed_db=false`.
- Full evidence: `evidence/run532-independent-security-public-market-rollback-20261226.md`.


## Run 533 — Active Worker source and binding verification

Cloudflare deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` maps 100% traffic to Worker version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`). Version metadata reports fetch/scheduled handlers and script ETag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.

Read-only deployed source retrieval returned 2,570,868 bytes (`index.js`, `index.js.map`). The deployed bundle contains no `auth_epoch` or `admin_user_assignments`, retains the 100,000.00 Koin stake constant and has no Owner credential/bootstrap binding names. The exact active source findings and deployment identifiers are in [Run 533 evidence](evidence/run533-api-external-consumer-rollback-control-20261226.md).

The deployed Worker is not the schema-aware PR #170 candidate. Production remains at v89 / D1 0028; no Worker, binding, secret, route or D1 change was made.


## Run 534 — source/deployment identity refresh

- Authority ZIP was reopened and SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC test passed.
- Current main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`. Audit branch pre-run HEAD: `dc6da665c8d538a2090f6a9be7cc549ee3017e5f`.
- Cloudflare confirms Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. D1 binding `DB` points to `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 remains at migration 0028. Current read-only role/status aggregate returned 1 Admin CLOSED and 11 User CLOSED; Owner=0, owner_guard=0, assignment table absent, and auth_epoch absent from users/sessions. Cause of the status change from the earlier Run 533 snapshot is BELUM DIKETAHUI.
- All D1 queries in this run were SELECT/PRAGMA only and reported `rows_written=0`. Full evidence: `evidence/run534-owner-route-regression-and-production-parity-20261226.md`.


### Run 534 follow-up — deployed Worker v89 source markers

Read-only active Worker v89 source retrieval confirmed profit constants 85–95, no legacy 0.89 literal, no runtime BATCH_QUOTA string, and no auth_epoch/admin_user_assignments. Deployed stake maximum is `1e5 * 100` (100,000.00 Koin), unlike current main's 50,000.00. Source calls `randomWinProfitPercent()` during winning settlement; the 19 December product clarification does not specify factor-lock timing, so this is recorded as implementation behavior, not an approved product decision. Full details: Run 534 evidence.


### Run 534 follow-up — Owner secret binding names

Active Worker settings list only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` secret binding names. No `OWNER_USERNAME`, `OWNER_PASSWORD` or `BOOTSTRAP_KEY` name is present. Secret values were not read. The production `users` table has no triggers and defaults status to ACTIVE, but all 12 existing records are CLOSED; audit logs contain no status-change event. Cause is BELUM DIKETAHUI.


## Run 535 identity and production parity refresh — 2026-12-26T22:56:44+07:00 Asia/Jakarta

- Pinned Library ZIP SHA-256 reverified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Repository `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch before this update: `25bdafb44b2058b9bbdc1eb0efdf0aa7f1a39b84`; exact QA candidate: `0dd1d0dcc091e6d6730af32042b828de8c24107e`.
- Worker `biner` v89 / version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` / deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` / 100% traffic; domain `biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration head remains 0028.
- Read-only D1 verification: 1 Admin CLOSED + 11 User CLOSED; Owner guard 0; assignment table absent; Koin account/ledger/round/policy/audit row counts all 0; policy pause false; stake trigger still 100,000.00 Koin; batch direct-write retirement triggers absent. All query metadata rows_written=0; changed_db=false.
- Mode: read-only production inspection + isolated QA restore. No production mutation or deployment.


## Run 536 — baseline refresh

- Captured: 2026-12-26T16:37:41.984Z / 2026-12-26 23:37:41.984+07:00 Asia/Jakarta.
- Authority ZIP SHA-256 verified exact: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch before update: `a13eb1b28108b403d5bed38472f1cb153bcf43d1`.
- Active Worker source version: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic. Deployed source bundle and source map were retrieved read-only for parity inspection.
- D1 UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`; 24 tables and 60 table/trigger objects.
- Owner count 0; owner_guard rows 0; Admin assignment table absent; users.auth_epoch absent; all 12 users CLOSED; active Admin/Member counts 0.
- Koin accounts/ledger/rounds/policy/audit rows 0; batch insert/update retirement triggers absent; stake maximum still 100,000.00 Koin.
- D1 read-only metadata: rows_written=0; changed_db=false. No production mutation.
- Evidence: [Run 536](evidence/run536-deployed-v89-source-d1-auth-default-market-20261226.md).



## Run 537 — baseline refresh (2026-12-27 00:36 WIB)

- Authority ZIP exact SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; QA PR #170 exact HEAD: `b2401827adfd9554a2a48712c5b7a504f2a63ffd`.
- Active production Worker: `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Production D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 28 migrations through 0028. Latest SELECT: 12 users, zero Owner/owner_guard, zero Koin accounts/ledger/rounds; assignment table, auth_epoch columns and BATCH_QUOTA retirement guards absent. `rows_written=0`, `changed_db=false`.
- Existing QA D1 `biner-qa-db`, UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`, 38 migrations through 0041. G0-537 QA retained two synthetic control users, one Owner guard, one Global 50.00% policy and one audit row; QA Koin accounts/ledger/rounds remain zero.
- Mode: production read-only inspection + existing QA D1 test writes through a local Wrangler Worker; no production mutation/deployment.
- Evidence: [Run 537](evidence/run537-owner-direct-credential-global-50-qa-acceptance-20261227.md).

## Run 538 identity refresh — 2026-12-27 01:46 Asia/Jakarta

- Authoritative package and SHA reverified: \`BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip\`, \`37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad\`.
- Production source: \`main\` at \`242fe22363af465aa926dbb27acfd1e89f68d711\`.
- Production Worker: \`biner\`, v89, 100% traffic; deployment version ID \`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b\`.
- Domain: \`https://biner.my.id\`.
- Production D1: \`biner-db\`, \`25ca82bc-ff0a-48ef-8a53-71cfa9832485\`, applied migration head 0028.
- Run mode: production read-only inspection; candidate QA branch only for tests. No production deployment or write.
- Detailed evidence: \`docs/gate0/evidence/G0-538_OWNER-SESSION-GLOBAL50-UI-READBACK.md\`.


## Run 540 — baseline identity refresh (2026-12-27T03:26:04+07:00 Asia/Jakarta)

- Authority Library package reopened; SHA-256 exact: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Repository main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD: `e93f3b7a93e8323f99719befba848f7f755b8446`.
- QA candidate branch `qa/gate0-owner-auth-clean-main-20261224-run468`, exact trigger commit `2aab281de9d853d784339e44111199808ba895e3`.
- Worker `biner`: v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `https://biner.my.id`. D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, migration head 0028.
- Production read-only schema snapshot: 24 application tables plus `_cf_KV`; Owner guard exists with 0 rows; Admin assignment table and auth_epoch columns absent; Koin account/provision/ledger/round/policy/audit rows 0; stake trigger remains 100,000.00 Koin.
- Existing QA D1 `biner-qa-db` is at migration 0041 and confirms the Run 537 Owner/Admin/Global 50 fixture. QA readback was SELECT-only.
- Mode: production read-only + existing QA read-only; no production or QA mutation in this run. D1 read-only metadata: `rows_written=0`, `changed_db=false`.
- Evidence: [Run 540](evidence/run540-final-qa-restore-and-production-recheck-20261227.md).


### Run 540 follow-up — Worker source/settings parity

Active Worker settings expose only Admin and Google secret names; no Owner credential/bootstrap secret is configured. The deployed v89 source does contain the Owner login path reading `OWNER_USERNAME` and `OWNER_PASSWORD`, but those bindings are absent from active settings. Deployed source still has `MAX_ROUND_STAKE_CENTS = 1e5 * 100` and the `koin-topup-detail` route mapping; `auth_epoch` and `admin_user_assignments` are absent. No secret values were read or changed.


## Run 541 identity recheck — 2026-12-27T04:33:17+07:00 (Asia/Jakarta)

- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD: `1c2ce4be7d09073824fb0b9b65644d3b9b1ff13d`.
- Worker `biner`: deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`, storage version `production`, migration head 0028.
- Current D1 Time Travel bookmark is available; actual plan retention remains BELUM DIKETAHUI. No restore was executed.
- Exact ZIP SHA-256 reverified; production mode remained read-only.


## Run 541 deployed Worker version metadata (2026-12-27T04:36:24+07:00)

Worker version 89 metadata confirms compatibility date `2026-11-16`, `nodejs_compat`, `fetch` and `scheduled` handlers, and D1 binding `DB` to production UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Version annotations contain only `workers/triggered_by=version_upload`; `workers/commit_sha` and repository/PR annotations are absent. The exact Git commit behind deployed v89 is BELUM DIKETAHUI; do not equate it with current main SHA.

## Run 542 identity refresh (2026-12-27T05:29:04+07:00 Asia/Jakarta)

Authority ZIP SHA-256 reverified: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; archive integrity PASS. Repository main/base SHA remains 242fe22363af465aa926dbb27acfd1e89f68d711. Existing audit branch pre-run HEAD was 4e085f5930f8abe3d35fad62e00515e119a7eff8. PR #170 candidate branch qa/gate0-owner-auth-clean-main-20261224-run468 was advanced to trigger commit 48b8d7f321c90164d266f1ed645f6fe6adfe22dc for exact-head CI and restore.

Cloudflare read-only architecture/version inspection confirms Worker biner v89 at 100% traffic, deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1, active version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, domain biner.my.id, and D1 binding DB to biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. D1 remains migration 0028. Worker metadata still lacks repository commit annotation; deployed source SHA remains BELUM DIKETAHUI.

All production D1 reads were SELECT-only and reported rows_written=0. No production Worker, D1, user, balance, ledger, round, settlement, secret, binding or public/auth resource changed. See [Run 542 evidence](evidence/run542-exact-head-restore-prod-qa-schema-recheck-20261227.md).


## Run 545 — live public API contract snapshot

## Run 545 — live public API contract snapshot (2026-12-27T08:46:52+07:00 Asia/Jakarta)

- Browser Rendering `GET /api/config`: HTTP 200; `mode=KOIN_PREVIEW`; `koin.engine=READY`; `initialProvisioning=0`; `provisioning=ADMIN_MANUAL`; `minimumPerRound=100`; `maximumPerRound=100000`; `closedLoop=true`; `topUp=DISABLED`; `rounds.enabled=false`; `adminWinrate.global=NOT_CONFIGURED`; payout multiplier 1.85–1.95 inclusive of stake.
- Browser Rendering `GET /api/market`: HTTP 200; source Kraken; live true; stale false; updatedAt `2026-12-27T01:46:52.083Z`; symbols PAXGUSDT/BTCUSDT/ETHUSDT/BNBUSDT/SOLUSDT/XRPUSDT/USDT. This is a legacy public market feed, not the new Member reference.
- This runtime API snapshot confirms the production Worker/D1 mismatch with current main's 50,000.00 Koin cap and active Global policy requirement. No production API, Worker or D1 change occurred.


## Run 547 identity refresh — 2026-12-27T10:28:10+07:00 (Asia/Jakarta)

- Authority package reopened and verified: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; unzip integrity PASS.
- Repository main: 242fe22363af465aa926dbb27acfd1e89f68d711.
- Existing audit branch: audit/gate0-v11; latest Run 547 documentation commit 45627fb0dd91fb152507d91589addc8aa6420006.
- Existing QA candidate branch: qa/gate0-owner-auth-clean-main-20261224-run468; current head 54964a0a6d3bd205c8bea6cf21d930885a6e63cb; PR #170 remains Draft.
- Production Worker: biner v89, 100% traffic; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Domain: https://biner.my.id.
- Production D1: biner-db, binding DB, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest applied migration 0028.
- QA D1: biner-qa-db, UUID 9e9c1359-db5b-4837-a53e-bc63ef38a07a; migration head 0041; exact Owner/Admin/Global-50 fixture verified read-only.
- Mode: production read-only plus isolated QA/local restore workflows. Production D1 queries were SELECT-only; rows_written=0 and changed_db=false. No production Worker, D1, bindings, secrets, domain, traffic, users, balances, ledger, rounds or settlements changed.


## Run 547 final identity correction (2026-12-27T10:36:30+07:00 Asia/Jakarta)

Current audit/gate0-v11 HEAD after all Run 547 evidence commits: 51be16238c06592f62b05abeb05187137d242da9. PR #60 remains Draft/open; PR #170 remains Draft/open at candidate HEAD 54964a0a6d3bd205c8bea6cf21d930885a6e63cb. Exact candidate CI, G0-537 QA and production-snapshot restore workflows #52050671529, #52050668310 and #52050668350 all completed SUCCESS. Production remains unchanged.


## Run 548 identity refresh — 2026-12-27T11:29:58+07:00 Asia/Jakarta

- Authority ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`; Run 548 evidence is committed there.
- Existing QA candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`, exact head `a4a469bad216e668c896330d9ca5352eec2efdcd`.
- Worker: `biner`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Domain: `https://biner.my.id`.
- D1: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, applied migration `0028`.
- Mode: production control-plane and D1 SELECT-only inspection; candidate validation isolated to existing QA branch/QA D1/local restore.
- Production writes/migrations: none.


## Run 549 — active Worker v89 deployment identity and source fingerprint

Cloudflare Workers API recheck confirms version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`) was created `2026-12-15T04:30:15.055542Z`, source `wrangler`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` was created `2026-12-15T04:30:16.168586Z` and serves 100% traffic. Script ETag: `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.

Deployed version bindings (names/types only): `DB` (D1), `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding exists. Cloudflare version metadata has no commit annotation; however, the passing exact-source regression test `tests/historic-worker-v89-rollback-compatibility.test.mjs` verifies the active v89 `src/index.js` and `src/koin-engine.js` against historical commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` using SHA-256 source constants. Deployed source-to-repository mapping is confirmed to that commit; Cloudflare metadata itself remains unannotated.

Read-only download of the active Worker script shows production v89 is not the current-main/candidate v1.1 source: it contains the six legacy `.vxc` symbols, `MAX_ROUND_STAKE_CENTS = 100000 * 100`, and no 0030/0032/0040 schema-gate identifiers. It does contain `MIN_WIN_PROFIT_PERCENT = 85` and `MAX_WIN_PROFIT_PERCENT = 95`, so the 19 December profit-component correction is present in this deployed source. It contains no `BATCH_QUOTA` string, but still has the read-only `/api/admin/koin/batches` handler. No production configuration was changed.

## Run 552 — 2026-12-27T15:27:14+07:00 Asia/Jakarta

The pinned Library ZIP was reopened and verified: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS. Current main remains `242fe22363af465aa926dbb27acfd1e89f68d711`; existing audit branch head before this run was `6497a303d20af1a731c0afe9b560aee1b64eec17`. Production Worker `biner` remains v89 / 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`. D1 binding `DB` remains `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, migration head 0028.

Worker settings were read by name/type only. Present secret bindings: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner credential/bootstrap binding names. Secret values were not accessed.

Fresh SELECT-only D1 aggregate is 1 Admin/CLOSED, 2 Members/ACTIVE, 11 Members/CLOSED. One active Member row was created at 2026-12-27T07:49:14.818Z, after the Run 551 snapshot; actor/source remains BELUM DIKETAHUI. Owner guard rows=0; assignment and auth_epoch schema absent. Koin accounts/ledger/rounds/policies remain empty. All successful SQL statements returned rows_written=0 and changed_db=false.

## Run 553 identity and production snapshot refresh — 2026-12-27T16:31:14+07:00 Asia/Jakarta

- Authority package reopened: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; archive integrity PASS.
- Repository main: 242fe22363af465aa926dbb27acfd1e89f68d711. Existing audit branch: audit/gate0-v11; pre-run HEAD 04e65e6a17533d287d6de2a6c5b35b3259ef4efe.
- PR #127 merge commit 5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd is an ancestor of current main.
- PR #166 candidate branch qa/biner-v11-12-symbols-qris-sync-20261224, head e8df3ad31e65afe7ef17c8f7fe1d71ddf7e4542d, remains OPEN/DRAFT. Its Top Up and 12-symbol changes are outside current BOS scope; no merge/deploy.
- Cloudflare Worker biner: active version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, traffic 100%.
- Domain https://biner.my.id. D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, backend version production, 24 application tables, latest migration 0028_winrate_multiplier_contract.sql.
- Worker binding names/types only: ADMIN_USERNAME, ADMIN_PASSWORD, DB, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner credential/bootstrap binding names. Secret values were not read.
- Production D1 aggregates: 1 Admin/CLOSED, 2 Member/ACTIVE, 11 Member/CLOSED; Owner 0; owner_guard 0; admin_user_assignments absent; users.auth_epoch absent; Koin accounts/ledger/rounds/policies/audit empty.
- Mode: production control-plane metadata read-only and D1 SELECT-only; CI/restore validation isolated to GitHub Actions/local D1. All D1 reads reported rows_written=0; changed_db=false.
- Production public pages, Worker, D1, bindings, secrets, domain, traffic, balances, ledger, rounds, settlements and users were not changed.

## Run 555 identity and Cloudflare edge refresh — 2026-12-27T18:31:03+07:00

Main remains 242fe22363af465aa926dbb27acfd1e89f68d711. Audit branch entered this run at 2cacb66e246198f9ed04c18cfe6053b3807db8d0. Worker biner remains deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100%. D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest applied migration 0028_winrate_multiplier_contract.sql.

Fresh Cloudflare zone inspection: biner.my.id active; browser_check=on; security_level=medium; waf=off; challenge_ttl=1800; always_use_https=on; min_tls_version=1.2. Custom and managed firewall entrypoint rulesets were not found; one leaked-credential rate-limit rule is present. This is evidence of current edge settings, not proof of which feature caused each 403.

Fresh production D1 SELECT-only inspection confirms 25 non-internal sqlite_master tables including _cf_KV (24 application tables), Owner=0, owner_guard=0, Admin=0, no auth_epoch, no admin_user_assignments, no koin_topup_orders, latest migration 0028. Koin accounts/ledger/rounds/policies/audit/batches are empty; policy_control has one row. All successful SQL metadata: rows_written=0; changed_db=false. See evidence/run555-canonical-domain-edge-config-and-production-schema-recheck-20261227.md.


## Run 557 identity recheck (2026-12-27T20:30:01+07:00 Asia/Jakarta)

Exact Library authority ZIP SHA-256 verified: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; archive integrity PASS. Current main: 242fe22363af465aa926dbb27acfd1e89f68d711. Audit branch parent: 11ce524c51dba3af2d567824daaeb06cdc5dfe5c. Cloudflare Worker biner version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100% traffic, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1. D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, latest applied migration 0028. Production reads only; rowsWritten=0; changed_db=false.


## Run 558 — source and production parity identity

Main source inspected at `242fe22363af465aa926dbb27acfd1e89f68d711`. Worker version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` is deployed at 100% in deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created 2026-12-15T04:30:16.168586Z. Exact source Git commit mapping for that deployed Worker version remains BELUM DIKETAHUI. D1 binding DB → biner-db, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, latest migration 0028. Current D1 source/trigger parity is documented in Run 558 evidence.


## Run 559 — production identity and Owner parity refresh (2026-12-27T21:28:57+07:00 Asia/Jakarta)

- Authority ZIP reopened and verified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS, 65 entries.
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD: `7614527b9de4c0372ad0aa56da6a4d724603d639`.
- GitHub reports main unprotected and required status-check enforcement off.
- Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; created `2026-12-15T04:30:16.168586Z`.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028_winrate_multiplier_contract.sql`.
- Worker settings contain only Admin and Google secret names plus D1 binding. Owner credential/bootstrap binding names are absent; no secret values were read.
- Production SELECT-only counts: Owner=0, owner_guard=0, active Admin=0, Koin accounts/ledger/rounds/policy versions/policy audit/batches=0; policy_control=1. Its semantic state remains BELUM DIKETAHUI. Time Travel bookmark exists; retention duration remains BELUM DIKETAHUI.
- D1 query metadata: rows_written=0; changed_db=false. No production or user data changed.
- Full evidence: `evidence/run559-production-owner-qa-public-recheck-20261227.md`.


### Run 559 follow-up — 2026-12-27 — backup permission and exact artifact follow-up

- Cloudflare D1 Time Travel bookmark endpoint succeeds, but `GET /accounts/{account_id}/subscriptions` returns HTTP 403 / error 10000 because this Cloudflare connection lacks `billing:read`. Subscription plan and retention duration remain BELUM DIKETAHUI.
- Browser Rendering rate-limit response specifies a 33,897-second cooldown. Do not retry that endpoint before the returned cooldown expires.
- Exact candidate artifact ZIPs were downloaded and rehashed. Both archives pass `unzip -tq`; both contain `commit.sha=e8df3ad31e65afe7ef17c8f7fe1d71ddf7e4542d` and `index.js` SHA-256 `352f69777efd60a1cdfb7a62c2a6f6f182c21985d9026e9c91b7ddfd8f257f6b`.
- Audit-branch CI #4406 and #4407 both completed SUCCESS, 440/440 tests, 0 failures, 0 skipped, 0 TODO.


## Run 563 — identity and production deployment parity refresh (2026-12-28T00:29:00+07:00 Asia/Jakarta)

- Authority ZIP `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`: exact SHA-256 verified; ZIP integrity PASS; manifest 64/64 PASS.
- Repository main: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD: `ce3a2400923303e117594ce8ce6c982014b45f39`.
- Worker `biner`: v89, 100% traffic, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Deployed source maps to successful GitHub Biner CI/deployment run #1232 commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production migration head 0028; 24 tables.
- Current-run D1 mode: SELECT-only. All successful statements report `rows_written=0`, `changed_db=false`.
- Production active Owner=0, active Admin=0, owner_guard rows=0; `admin_user_assignments`, `users.auth_epoch` and `sessions.auth_epoch` absent.
- Gate 0 remains NO-GO; no production resource was changed. Full evidence: `evidence/run563-api-config-production-parity-and-deployed-v89-route-inventory-20261228.md`.


## Run 566 — identity and production snapshot refresh (2026-12-28T01:32:31+07:00 Asia/Jakarta)

- Authority package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`: SHA-256 exact match `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS.
- Repository `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch pre-run HEAD: `1a306d96418106ee18c48fca330d4450b5dbf1c0`; Run 566 evidence commit: `490526828bbe267ab9a0e468571994e33975234e`.
- Owner/Admin QA branch: `qa/gate0-owner-auth-clean-main-20261224-run468`; repaired exact head: `846fce9dbfc100dc08f5a6bbf7f970a5aecc20cc`.
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1: 24 application tables, 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`. Migration head 0028 is independently re-read from `d1_migrations`.
- Current run mode: Cloudflare D1 SELECT-only and GitHub QA branch only. Successful D1 statements report `rows_written=0`; `changed_db=false`.
- Gate 0 remains NO-GO. No public route, production Worker, D1 schema/data, secret, binding, balance, ledger, round, settlement or user was changed.
- Evidence: [Run 566](evidence/run566-owner-qa-assertion-repair-and-production-d1-recheck-20261228.md).


### Run 566 follow-up — D1 Time Travel bookmark capability (2026-12-28T01:36:36+07:00 Asia/Jakarta)

- Cloudflare API confirms `biner-db` is on D1 `version=production` (database UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`).
- Read-only Time Travel bookmark retrieval succeeded for the current database state and for timestamp `2026-12-15T00:00:00Z`; this proves a usable bookmark at least 13 days back from the 28 December observation.
- The bookmark values are intentionally omitted from repository evidence. No restore request was sent and no production database state was changed.
- Cloudflare's current documentation specifies 7-day retention on Workers Free and 30-day retention on Workers Paid. The exact account plan and maximum retention remain BELUM DIKETAHUI because billing entitlement is not available to the connected account.
- Time Travel capability is now verified at the bookmark-read level; destructive restore verification, exact plan retention, and compatible Worker rollback remain open.

## Run 567 — identity and deployment recheck (2026-12-28T02:29:21+07:00 Asia/Jakarta)

- Authority ZIP exact SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Repository main baseline remains `242fe22363af465aa926dbb27acfd1e89f68d711`; current source blob checks: market module `d6913319fcdf4268022f8ef6cee02b157f24fc43`, Koin engine `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- Existing audit branch: `audit/gate0-v11`. QA branch latest head: `a73b425045ae9987c36cdb62842108285da48eb6`.
- Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration 0028.
- Worker secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner direct-credential/bootstrap secret names are absent. No secret values were retrieved.
- D1 current/historical bookmark reads succeeded; exact plan retention remains BELUM DIKETAHUI. All SQL remained SELECT-only, rows_written=0, changed_db=false.

No public route, production Worker, D1 schema/data, secret, binding, balance, ledger, round, settlement or user was changed. Evidence: [Run 567](evidence/run567-owner-admin-global50-market-recheck-20261228.md).
