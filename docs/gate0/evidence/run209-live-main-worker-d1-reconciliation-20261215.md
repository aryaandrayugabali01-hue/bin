# Run 209 — authoritative package and live production reconciliation

**Timestamp:** 2026-12-15T15:25:00+07:00 (Asia/Jakarta)  
**Mode:** production read-only inspection + local/CI QA + non-production branch edits.  
**Authoritative package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## 1. Package verification

- Reopened the exact Library ZIP.
- `sha256sum`: exact expected SHA-256 match.
- `unzip -t`: PASS.
- `MANIFEST.json`: 64 payload files; every file size and SHA-256 verified, 64/64 PASS, zero mismatch.
- Read root `README.md`, `00_MASTER_PLAN.md`, final product decisions, revision notes, Admin Winrate spec, data/API contract, WBS, flow and QA/change-control documents.
- The ZIP remains the sole active authority. A conflicting amendment in current main README and PR #99 text that retires `BATCH_QUOTA` is not adopted because it contradicts this package.

## 2. Repository and PR state

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch before this report: `084cb4922fb7502b558de20afadf319cd36f9bb5`.
- GitHub branch API reports `main.protected=false`; no repository ruleset was evidenced through the connected GitHub integration.
- PR #99 merged at `30561bab83567fab6dc6fa05d9a3e83df20f3a9a`; its exact-head CI #1286 passed 347/347. It integrates Member Koin APIs/screens and canonical reference symbols, but the PR body references a BATCH_QUOTA retirement amendment that conflicts with the ZIP.
- PR #101 merged at `e624766bce76222d4d1767804b36ce71cd123d77`; exact-head CI #1288 passed 347/347 and performed a production snapshot export followed by isolated local D1 restore, migration through 0030, SQLite integrity/foreign-key checks, Global 50% seed and canonical-symbol checks. This proves the local restore rehearsal only; it does not prove a production Time Travel restore or Worker rollback.
- PR #102 remains OPEN, non-draft, mergeable. Current head: `bd86316673fb420629022487aae18af4dcb0a8ae`. Exact-head Actions #1303 passed source packing, full migration history on isolated local D1, `npm run check`, and `npm test`: 358/358 PASS. Production deploy job SKIPPED.
- PR #102's independent security review is still absent. Codex review comments record that the code-review quota was exhausted; no human review is recorded.
- PR #102 body was updated to record exact-head CI #1303 and the remaining independent-review blocker.

## 3. Production Worker and domain

- Worker: `biner`.
- Active version: **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic, created `2026-12-15T04:30:16.168586Z`.
- GitHub Actions #1232 (run ID `49463356231`) deployed from commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; validation and production deploy jobs succeeded.
- Cloudflare domain inventory confirms `biner.my.id` is enabled for Worker `biner`, production environment; previews disabled.
- Deployed source blobs at the deployment commit: `src/koin-engine.js` `4affc928b4700af7db2c58a5f0486c3e5c7fb45f`; `src/ui.js` `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65`.
- Current main source blobs: `src/koin-engine.js` `a7f05d48dc95c113fa9651cf179af580cceb95d2`; `src/ui.js` `f11188470a6e39df566a3844792b4538eee3dbe4`. These differ from the active Worker version. The deployed Koin engine still validates legacy `.vxc` symbols; current main has the canonical four symbols. Therefore the latest Member integration on main is not the code currently served by Worker v89.
- Fresh Worker settings read exposed binding names/types only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 binding `DB`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.

## 4. Production D1 read-only snapshot

- Database: `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; version `production`; Cloudflare metadata reports 24 tables and 438,272 bytes.
- Time Travel current bookmark was read: `00000374-00000000-00005142-5e95ebca74131bc6fa64748e5e8935c4`.
- `d1_migrations`: **28 applied migrations**, latest `0028_winrate_multiplier_contract.sql`. Production has not applied main's 0029 or 0030.
- `sqlite_master` SELECT returned 25 named tables including internal `_cf_KV`; Cloudflare's 24-table metadata excludes that internal object.
- Read-only counts: Owner users 0; `owner_guard` 0; sessions 3; legacy wallets 18; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy batches 0; policy audit 0; Koin admin operations 0.
- Koin schema exists in production, but no Koin account, ledger, round, policy or batch data exists.
- All production D1 queries were SELECT-only. Query metadata: `rows_written=0`, `changes=0`, `changed_db=false`.

## 5. Actual schema and source conflicts with the authoritative ZIP

Production D1 migration 0028 and triggers currently enforce:
- `koin_policy_config_only_winrate`: GLOBAL policy accepts only `PROBABILITY`; `BATCH_QUOTA` is rejected.
- `koin_round_probability_only`: round insert rejects every mode other than `PROBABILITY`.
- Payout profit percentage is 85–95, total multiplier 1.85x–1.95x.
- Stake trigger enforces 100.00–100,000.00 Koin. The authoritative ZIP's data/API contract says minimum/maximum stake are BELUM DIKETAHUI; this range is not authorized by the package.
- Production `koin_rounds.symbol` check still allows legacy `.vxc` symbols only. Main migration 0030 expands the schema to the four canonical visual references while retaining historical symbols; 0030 is present in main and passed the local restore rehearsal, but is not applied to production.

Current main `src/koin-engine.js` source evidence:
- Lines 114–145: Global fallback, Per User override, effective time/expiry and global pause are implemented; resolver hardcodes `distributionMode: 'PROBABILITY'`.
- Lines 163–194: server-side due-round settlement exists, but payout profit range is hardcoded to 85–95.
- Lines 196–214: stake range is hardcoded to 100.00–100,000.00; four canonical symbols are accepted in current main.
- Lines 230–271: server-side policy snapshot, outcome sampling and idempotent round creation are present; snapshot mode is always PROBABILITY.
- Lines 334–354: policy writer rejects `distributionMode`, `mode`, and `batchSize`, and forces PROBABILITY.
- Lines 283–332: Member account, round, detail, history and ledger queries scope by session-derived `user.id`.
- Lines 400–514: Admin Koin overview, Global/Per User policies, pause, provisioning, audit and batch-list routes exist in current main; actual batch creation/assignment engine is not implemented.
- Current main source therefore does not meet the ZIP's required PROBABILITY + BATCH_QUOTA contract, and its payout range and stake bounds conflict with the ZIP.

## 6. Auth, isolation and external consumers

- PR #102 exact-head CI #1303 passes 358/358. Changes in this run corrected only test fixtures/source assertions: same-origin Origin is supplied to cookie-authenticated mutation fixtures, notification fixtures model same-origin context, and the source assertion checks the actual fail-closed CSRF policy. No additional production auth code was changed in this run.
- Owner and owner_guard remain absent in production; Owner secret bindings remain absent.
- `main` is unprotected according to GitHub branch metadata. The connected GitHub integration did not provide a branch-protection write capability.
- Global GitHub code searches for `biner.my.id`, `biner.premiumdigital-id.workers.dev`, and `/api/koin/rounds` found no indexed external callers. This does not prove the absence of private/unindexed or third-party consumers; complete external-consumer ownership remains BELUM DIKETAHUI.

## 7. Public baseline

- Cloudflare confirms `biner.my.id` is attached and enabled for Worker `biner`.
- Current web search returned no indexed result; opening `https://biner.my.id` returned an internal fetch error. This is not an HTTP status test and does not establish site downtime.
- Current HTTP status, live route smoke, screenshot and same-viewport visual comparison remain BELUM DIKETAHUI for Worker v89. Previous v65 evidence cannot be treated as the current v89 baseline.

## 8. Changes made in Run 209

- PR #102 branch: updated `tests/auth-runtime.test.mjs`, `tests/notifications-runtime.test.mjs`, and `tests/gate0-owner-guard-source.test.mjs`; exact-head CI #1303 now passes 358/358.
- PR #102 description updated with the current head, CI result and independent-review blocker.
- Audit branch `audit/gate0-v11): this evidence report and Gate 0 document refreshes only.
- No production public/auth page, Worker version/traffic, D1 schema/data, balance, ledger, round, settlement, user, session or secret was changed.
- No production deployment, migration, provisioning, DML or restore was executed.

## 9. Gate 0 decision

**NO-GO.** Critical blockers remain: independent Owner/CSRF security review; Owner bootstrap secret readiness and production Owner guard; unprotected main branch; production Worker/main source drift; production D1 schema conflict with BATCH_QUOTA, payout range and stake contract; public v89 HTTP/screenshot baseline; complete external API consumer inventory; and production Worker rollback evidence.

## 10. Next exact task

`G0-R210-OBTAIN-INDEPENDENT-SECURITY-REVIEW-AND-CLOSE-OWNER-READINESS`

Then complete current-v89 public baseline and external consumer evidence. Keep the authoritative ZIP as the only product contract. Do not change production schema/data or deploy until Gate 0 GO is evidenced.
