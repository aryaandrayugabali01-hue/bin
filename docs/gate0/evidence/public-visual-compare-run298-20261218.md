# Run 298 — public visual comparison and Owner preflight CI

- Timestamp: 2026-12-18T16:31:30+07:00 (Asia/Jakarta); UTC: 2026-12-18T09:31:30Z.
- Authority package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity: PASS.
- Repository: `aryaandrayugabali01-hue/bin`; main HEAD `f340abe74cdae8fe4284860327f52dbe3d03f382`; audit branch before this evidence commit `9d20fc1e0060ce09d7f904f97eaaa65b19434864`.
- Production observation: Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; domain `https://biner.my.id`. D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version `production`, 24 application tables, 28 applied migrations through `0028_winrate_multiplier_contract.sql`.

## G0-PUBLIC-VISUAL-COMPARE-049

**Root mobile visual comparison is PASS.** The comparison uses the approved 11 December production capture and a same-size, same-device v89 capture:

- Reference: `qa/gate0-local-d1-migration-check:baseline/public/home-390.jpeg`; captured 11 Dec 2026; viewport 390×844 CSS px, DPR 1, mobile + touch, full page; decoded JPEG SHA-256 `5517c6757bcfd3b967cf3ac02ef580ff6d0aadb5198252dba5d8420506c704b7`; Git blob `9fe28addc6b615b345f66fbd78b85b8334cfbb10`.
- Current: `docs/gate0/evidence/public/run238-home-v89-390x844-fullpage-20261216-1342wib.jpeg.base64`; captured 16 Dec 2026 13:41:12 WIB; Worker v89 / deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; viewport 390×844 CSS px, DPR 1, mobile + touch, full page; actual image 390×1675; decoded JPEG SHA-256 `18e6620bae0f16fb913447c7cc08baf5d0d0b1821ffe9b3936dfee7577ace650`.
- Pixel method: per-RGB-channel threshold 24. Raw changed pixels 6,001 (0.9186%); normalized RGB MAE 0.002936; PSNR 30.029 dB. Dynamic mask is the moving awards ticker at x=0..390, y=366..410. After masking that region: changed pixels 0, normalized RGB MAE 0.000029, PSNR 61.664 dB. All thresholded differences fall inside the dynamic ticker region.
- Static root visual parity: **PASS**. The comparison is reproducible from the two stored image artifacts and the run238 metadata JSON.
- Source ownership corroboration: `publicLandingView()` is byte-for-byte identical between baseline commit `5639bd278ec093d806cb0e0142267f6e1bcf39da` and current main (55 lines / 7,788 characters). `src/public-shell.js`, `src/legal-pages.js`, `src/static-assets-brand.js`, `src/static-assets-core.js`, and `src/static-assets-extra.js` retain identical Git blob SHAs across those revisions. The `src/index.js` root dispatch still returns `APP_HTML`; privacy/terms dispatch still calls `renderLegalPage` with no-store headers. The MOU route's 410 is an intentional retired route.
- Run297's 18 Dec viewport-only screenshot is not used for the same-device diff because its browser context was not mobile/touch emulated. The run238 full-page comparison is the valid matching capture; current production still serves the same v89 version/deployment.

Overall public visual matrix remains **PARTIAL**: root mobile 390×844 parity is closed; legal-page desktop same-device comparison and the remaining route/viewport visual matrix are not yet evidenced. Public HTTP route/asset smoke remains 41 paths: 38×200, 2 expected 404, 1 expected 410; 22/22 static assets 200; 19/19 prior route statuses unchanged.

## Live D1 / Owner recheck

All statements below come from SELECT-only production queries and Worker settings metadata. Secret values were never requested.

- D1 tables: 24 application tables (the sqlite_master listing also includes the internal `_cf_KV` and `sqlite_sequence` entries).
- Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`. Current main contains `0029_global_winrate_requires_explicit_admin_configuration.sql`, which is not applied to production.
- Koin accounts, ledger, rounds, policy versions, policy batches, policy audit, and Admin operations: zero rows.
- Legacy `wallets`: 18 rows. User role/status aggregation: `admin/ACTIVE=1`, `user/ACTIVE=3`; no PII selected. Owner rows = 0; `owner_guard` rows = 0.
- Worker binding names/types: `ADMIN_PASSWORD` (secret_text), `ADMIN_USERNAME` (secret_text), `DB` (D1), `GOOGLE_CLIENT_ID` (secret_text), `GOOGLE_CLIENT_SECRET` (secret_text). `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.
- D1 query metadata across the three checks: `rows_written=0`, `changed_db=false`; no DDL/DML/migration.

## Owner preflight CI handoff

- Opened draft PR #116: https://github.com/aryaandrayugabali01-hue/bin/pull/116
- Head branch `fix/gate0-owner-preflight-state-20261218`, exact head `c1c605528f48b5ba829db882d0c9abc00dd67fa5`; base `main` at `f340abe74cdae8fe4284860327f52dbe3d03f382`.
- Diff contains only `.github/workflows/deploy.yml` (one step-label change), `scripts/check-owner-secrets.mjs`, and `tests/owner-secret-preflight.test.mjs`. It reads Worker secret name/type metadata only and one read-only Owner singleton SELECT. It fails closed when an existing Owner lacks direct credentials; bootstrap-only is accepted only before first claim.
- Exact-head GitHub Actions validation run `50267728964` is **in progress**; check run `validate` is pending/running. No CI pass is claimed yet. The PR is draft and unmerged. The production deploy job is not part of this pull_request event.

## Change boundary

No public/auth source, Worker deployment, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets were changed. This run added audit evidence and opened a draft CI PR only.


## Run 298 final checkpoint — Owner preflight CI and merge

- PR #116 was marked ready for review and squash-merged at 2026-12-18T09:39:29Z as main commit `8fe10af01a2cf474e9282e6656b91998ffee7e64`.
- Exact-head PR validation run `50267728964` completed SUCCESS: `npm run source:pack`, `npm install`, `npm run db:local` (full local migration chain through 0030), `npm run check`, and `npm test`; 387/387 tests passed, 0 failed, 0 skipped. The isolated local D1 is not production.
- Current main migration inventory contains both `0029_global_winrate_requires_explicit_admin_configuration.sql` and `0030_koin_canonical_market_reference_symbols.sql`. Production D1 remains at 28 applied migrations through 0028; both 0029 and 0030 are pending in production.
- Main push validation run `50268281992` was queued at the latest poll. Production deploy is not authorized or initiated.
- Owner preflight code is now merged, but production Owner credentials/bindings and Owner/owner_guard rows remain absent. Gate 0 stays NO-GO.
