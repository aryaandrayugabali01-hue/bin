# Run 287 — live production, rollback, policy and Admin slider evidence

Timestamp: 2026-12-18T06:31:48+07:00 (Asia/Jakarta)  
Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (Library alias); internal package `BINER_Member_v1.1_ACUAN_FINAL_Gate0`, revision 7, dated 2026-12-11.  
Package SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## 1. Package authority and integrity

- Reopened the exact Library ZIP for this run.
- `sha256sum` matched the required package hash.
- `unzip -t` passed.
- `MANIFEST.json` reports 64 payload files; all 64 paths, SHA-256 values and byte lengths verified.
- Root `README.md` is the highest active authority; `99_ARSIP_NON_AKTIF` remains historical only.
- Manifest confirms 9 Member main screens + 14 states + 3 Admin Winrate artboards (26 total). The ZIP is a documentation/mockup authority, not a source-code or deployment package.

## 2. Repository and deployed identity

- Current remote `main`: `5702e7ca2e8552db7540ec57668956df495e8967`.
- Existing audit branch `audit/gate0-v11` remains the documentation branch. Current head is `69e7e25fd1cd217d128dfc272301d4977754fb8d`, 780 commits ahead / 5 behind current main; PR #60 remains draft/open and targets older base `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. No rebase or merge was performed. This run did not rebase or merge that branch.
- Active Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; created 2026-12-15T04:30:15Z.
- Previous Worker version 88: `e24e7101-f494-4947-844a-e8c5a5b2721d`, created 2026-12-15T03:48:03Z.
- v88 and v89 have the same compatibility date (`2026-11-16`), `nodejs_compat`, and binding names/types. Both bind `DB` to the existing `biner-db` UUID. Both expose only the existing Admin/Google secret binding names; `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from both version binding lists. Secret values were not read.
- v88's immutable source commit mapping is not present in the version metadata. Its D1 compatibility after migration 0028 is therefore **BELUM DIKETAHUI**; matching bindings/runtime is not rollback proof.

## 3. Production D1 read-only snapshot

- Existing D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, file size 438,272 bytes.
- Current Time Travel bookmark retrieval succeeded through the read-only Cloudflare API. The bookmark value is intentionally not copied into this public audit report.
- Applied application migrations: 28, through `0028`; migration 0028 was recorded at 2026-12-15T04:30:11Z. Migrations 0029 and 0030 remain unapplied in production.
- Read-only counts: active Owner users 0; active Admin users 1; `owner_guard` rows 0; legacy `wallets` rows 18; `koin_accounts` 0; `koin_ledger` 0; `koin_rounds` 0; `koin_policy_versions` 0; `koin_policy_batches` 0. The singleton `koin_policy_control` row has `is_paused=0`.
- Production `sqlite_master` confirms the live policy/round triggers still enforce PROBABILITY-only and legacy 85–95% profit / 1.85x–1.95x total payout. The round symbol CHECK remains on legacy `.vxc` symbols.
- D1 Studio reports `rowsWritten=0`; all SQL used was SELECT-only; `changed_db=false`.

## 4. Outcome and payout conformance

Current main source `src/koin-engine.js` still:
- Resolves policy with `distributionMode: 'PROBABILITY'` and `batchSize: null`.
- Persists `PROBABILITY` in round snapshots and sets Global policy mode to PROBABILITY.
- Chooses winning profit from 85–95%, with total return 1.85x–1.95x.
- Sets stake bounds 100–100,000 Koin. The active 11-Dec ZIP does not define a numeric min/max stake; this implementation bound remains unapproved/unknown, not a product acceptance value.

Production trigger `koin_policy_config_only_winrate` rejects non-PROBABILITY Global policy. Trigger `koin_round_probability_only` rejects BATCH_QUOTA and enforces the old payout snapshot. Migration 0030 expands the canonical symbol CHECK but retains the same PROBABILITY-only and 85–95% trigger rules; it is not applied to production.

The active ZIP requires PROBABILITY and BATCH_QUOTA, isolated per GLOBAL and PER_USER scope, plus a 0.89–0.95 profit factor (1.89x–1.95x total return). This remains a critical NO-GO.

## 5. Candidate PR #113 — new reproducible Admin slider defect and fix

PR #113 remains draft/open/unmerged, based on current main. The earlier exact-head candidate `9c830e5bbfa95217648861bb2e6816b43ba6a2d3` passed CI #1686 with 376/376 tests; deployment was skipped.

This run found a further first-Global-policy defect in the candidate Admin UI:
- The slider `input` handler set `data-unconfigured=false` before the `pointerup` handler checked for `true`.
- Therefore the first Global slider interaction cleared the condition required by the pointerup submit path, so the initial policy was not submitted.
- Fix committed on the PR branch: `f82a051f12de0e65e3695af7357b9c2dcb951b28` (`src/ui.js`). It removes the premature reset and pointer-only first-save handler; the delegated range `change` handler submits the form for pointer and keyboard commits.
- Regression test added and corrected in `tests/admin-winrate-slider.test.mjs`: `e912daa7254f0f50dd7b5cda43e23b0de50af4ad`, then `59e3d77eff5c3512474f37d5a57f4fb6635e1ec4`.
- Current PR head is `59e3d77eff5c3512474f37d5a57f4fb6635e1ec4`. Exact-head GitHub Actions run [#50183500595](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/50183500595) / job 154762281355 completed **SUCCESS**: source pack PASS; dependencies PASS; full D1 migration history on isolated local D1 PASS; `npm run check` PASS; `npm test` PASS **377/377, 0 failures**. New initial-Global slider regression test #16 passed. Worker deployment job SKIPPED.
- Public/auth routes are not changed by this candidate patch.

## 6. Restore, rollback and public baseline

- Cloudflare D1 database metadata confirms storage version `production`; current Time Travel bookmark retrieval is available and read-only.
- Official Cloudflare D1 Time Travel docs last updated 2026-12-08 state that Time Travel is always on; retention is 7 days on Workers Free or 30 days on Workers Paid; restore overwrites the database in place and cancels in-flight queries. The account plan/retention window is **BELUM DIKETAHUI**.
- No production export, restore, migration, rollback or D1 Write operation was executed. Cloudflare's D1 export API requires D1 Write and can make the database unavailable while an export is in progress; it was not invoked.
- GitHub's historical manual restore workflow fails at `test -n "$CLOUDFLARE_API_TOKEN"` because the effective Actions environment variable is empty. Whether the needed secret is repository-scoped or environment-scoped is **BELUM DIKETAHUI**; the GitHub connector does not expose the environment/secret inventory endpoints.
- Fresh web opens for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login` again returned “URL is not accessible”. This is a retrieval failure, not an HTTP response. Last verified baseline remains Run 285: 5 primary routes HTTP 200 at 390×844; 5 aliases/protected entries retain the Run 282 HTTP 200 evidence. Full desktop capture and same-viewport pixel-diff remain incomplete.

## 7. Production change boundary and decision

No public/auth page, production Worker, D1 schema/data, balance, legacy wallet, Koin account, ledger, round, settlement, user, session, or secret was changed. No migration, provisioning, deployment, production export or restore was executed.

**GATE 0 remains NO-GO.** Critical blockers: Owner bootstrap configuration/guard absent; production Koin operational tables empty; BATCH_QUOTA rejected; payout range mismatch; production symbols remain legacy; v88 rollback source/schema compatibility unknown; production-snapshot export/restore workflow lacks an effective Actions token; public visual baseline incomplete.

Next exact task: verify exact-head CI #50183500595; then continue v88 source-to-deployment mapping and public same-viewport pixel comparison. Do not merge/deploy or mutate production from this candidate.


## 8. Worker rollback compatibility reproduction and browser recheck — 2026-12-18T06:36:41+07:00

- The current-main pre-v89 candidate `ab8c9fb04bb72b0e9b34ad52682f1f2f52b4e0ec` settles by changing `payout_factor_bp`; the v89-era candidate `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` settles by setting `win_profit_percent` and `total_multiplier_bp`.
- A local in-memory SQLite reproduction using the migration 0028 settlement trigger blocked the v88-style update with `KOIN_ROUND_SNAPSHOT_IMMUTABLE`; the v89-style update passed. This is a synthetic trigger test. Cloudflare's version metadata still does not identify the exact v88 source commit, so v88 rollback remains **NOT CERTIFIED / BELUM DIKETAHUI**.
- Cloudflare Browser Rendering successfully fetched `https://biner.my.id/` at 390×844: HTTP 200, title `Biner | BINER`, HTML SHA-256 `14ee9665b46472cb470835f570d5863f74412841907fbe93518fccfc7f47c478`. The subsequent `/privacy` request returned API 429 rate limit; it is not an origin HTTP status. Other routes were not re-requested after the rate limit.
- Detailed synthetic reproduction: [Run 287 v88 rollback test](run287-worker-v88-rollback-compatibility-repro-20261218-0636wib.md).


## 9. Final primary public route capture — 2026-12-18T06:39:40+07:00

Cloudflare Browser Rendering (mobile/touch, 390×844, deviceScaleFactor 1) returned HTTP 200 for all five primary routes:

- `/`: title `Biner | BINER`, HTML 581,543 bytes, SHA-256 `14ee9665b46472cb470835f570d5863f74412841907fbe93518fccfc7f47c478`.
- `/privacy`: title `Kebijakan Privasi | BINER`, HTML 19,370 bytes, SHA-256 `3698d926030fc39c5709abd00e64615f28490b1be76b1e42ff93966bf06272d4`.
- `/terms`: title `Syarat dan Ketentuan | BINER`, HTML 19,796 bytes, SHA-256 `65f3ec78cbf3e960b1b5b732c09645f902d5f50b104615753ba2d894ed00655b`.
- `/admin/login`: title `Admin Login | Biner`, HTML 572,543 bytes, SHA-256 `d09cdbf51bf5f098fe681f42823f8f4883c1b9add49a37263e2610c54fe51e67`.
- `/owner/login`: title `Owner Login | Biner`, HTML 572,539 bytes, SHA-256 `52e113e08bb5a067bffa9b5f9527e983a2738fd38dc736d03b5dd5277cad072a`.

The first privacy request was rate-limited by Browser Rendering; the retry after cooldown succeeded with HTTP 200. Existing Run 282/285 screenshots remain the latest saved same-viewport captures for unchanged Worker v89. No new screenshot files were created in this run; HTML hashes are not screenshot hashes. Alias routes remain at last verified Run 282 HTTP 200; full desktop capture/pixel-diff remains incomplete.


## 10. Final ten-route public status — 2026-12-18T06:41:33+07:00

Cloudflare Browser Rendering returned HTTP 200 for all ten routes at 390×844 mobile/touch:
`/`, `/index.html`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/admin/login`, `/admin`, `/owner/login`, `/owner`.

Canonical HTML SHA-256 values:
- Home and `/index.html`: `14ee9665b46472cb470835f570d5863f74412841907fbe93518fccfc7f47c478`.
- Privacy and `/privacy-policy`: `3698d926030fc39c5709abd00e64615f28490b1be76b1e42ff93966bf06272d4`.
- Terms and `/terms-of-service`: `65f3ec78cbf3e960b1b5b732c09645f902d5f50b104615753ba2d894ed00655b`.
- Admin login and `/admin`: `d09cdbf51bf5f098fe681f42823f8f4883c1b9add49a37263e2610c54fe51e67`.
- Owner login and `/owner`: `52e113e08bb5a067bffa9b5f9527e983a2738fd38dc736d03b5dd5277cad072a`.

Existing Run 282/285 screenshots remain saved; no new screenshot files were generated. The public HTTP route baseline is now 10/10 PASS, but same-viewport numeric pixel-diff and full desktop route coverage remain incomplete.
