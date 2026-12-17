# Run 281 — live package, Worker, D1, Owner-session and public baseline refresh

- Timestamp: 2026-12-18T00:34:15+07:00 (Asia/Jakarta).
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Package verification: `unzip -t` PASS; manifest 64/64 file hashes PASS. Authoritative README: `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`; controlling docs under `00_PANDUAN/`. Active ZIP confirms `PROBABILITY` and `BATCH_QUOTA`, payout factor 0.89–0.95, and no initial Global Winrate value of 50%.
- Repository main HEAD: `52880de973c59bb2e2f6832b79fca4edd250e80f` (2026-12-17T11:55:11Z). Audit branch was advanced with this report and current public screenshots.
- Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; deployed 2026-12-15T04:30:16.168586Z. Custom domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; cron every minute.
- Active Worker setting names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `DB`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.
- Live `/api/health` content: `ok=true`, `database=true`, `mode=KOIN_PREVIEW`, `realExecution=false`, `legacyFeatures=DISABLED`, `koinEngine=READY`, `adminWinrate=NOT_CONFIGURED`. Browser Rendering returned root HTML title `Biner | BINER` (580,921 characters). HTTP status was not separately exposed and remains BELUM DIKETAHUI.
- Current public home screenshots captured and committed on the audit branch:
  - Mobile 390×844: `evidence/public/home-v89-390x844-20261218.jpg`, SHA-256 `30c9c497a2f45f4a8afdaf207033c96571f9b4cc776d1ee8348c9d40f0df85fb`, 18,043 bytes.
  - Desktop 1440×900: `evidence/public/home-v89-1440x900-20261218.jpg`, SHA-256 `5b441057f5eace1e9688a0b5f1f8bdc0d33dcdc93bac0cebdba1beaa1a1faa63`, 18,044 bytes.
  - Other public/auth routes retain earlier v79 captures; fresh route-by-route v89 status and pixel comparison remain PARTIAL.
- Production D1 read-only evidence:
  - Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`.
  - Users: 4 total, 0 Owner, 1 Admin, 3 active Members; `owner_guard` rows 0; legacy wallet rows 18; `koin_accounts` rows 0; active Global policy rows 0; `koin_policy_control` row 1 with pause off.
  - `koin_policy_batches` exists but has no active batch rows. `koin_rounds` CHECK still restricts symbols to legacy `.vxc` values; payout bounds remain 85–95%.
  - Actual trigger `koin_round_probability_only` rejects any `BATCH_QUOTA` round or batch identifiers and requires legacy payout snapshot total multiplier 18500–19500. Table enum presence therefore does not mean Batch Quota is operational.
  - Migration 0030 expands canonical symbols but retains the probability-only trigger and 85–95% payout contract. Migration 0029 seeds 50.00% Global policy; that default is absent from the active ZIP and is not authorized by the final package.
  - SELECT-only query metadata: `rows_written=0`; `changed_db=false`. Time Travel bookmark exists: `00000385-00000000-00005144-7830ddbafe5126aa3c44e3cb683ef4cf`.
- Owner/auth source and QA:
  - Current main Owner login requires `OWNER_USERNAME` and `OWNER_PASSWORD`; first bootstrap requires `BINER_BOOTSTRAP_KEY`. Active Worker v89 lacks all three bindings and D1 has no Owner or guard row. Production Owner bootstrap/login therefore remains unavailable on the active deployment.
  - Main commit contains Owner guard/bootstrap and Origin/Fetch-Metadata protection, but active Worker v89 predates that commit; exact active Worker source-to-main commit mapping remains BELUM DIKETAHUI.
  - PR #106 adds Owner-session fallback for `/api/admin/koin/*`. Current head `a3dc270084ce52fecb2f84b3c5e5637b558c3d2d); added integration assertion that a Member token copied into `biner_admin_session` receives 403. CI run #1592 completed SUCCESS: full local migrations, source pack, npm run check, npm test 358/358, 0 failures; Worker deploy SKIPPED. Codex code review completed with no major findings. Formal GitHub review submissions remain 0 and security-review metadata remains null. PR remains open/unmerged.
  - Main CI #1542 on `52880de`: `npm run check` PASS, `npm test` 358/358 PASS, full local migration application PASS, production deploy SKIPPED.
  - PR #107 latest exact-head CI #1587: 364/364 PASS; PR remains draft/open/unmerged.
- Restore/release:
  - Existing manual restore workflow exports production D1 read-only and restores/migrates only local D1. Its verifier requires migration 0030 and an active Global policy, and asserts the 50.00% seed when present; this is not aligned with the active ZIP's unspecified initial Global value.
  - Connected GitHub actions do not expose a workflow-dispatch operation, so the restore rehearsal was not started. Production backup/restore and Worker rollback rehearsal remain BELUM DIKETAHUI.
  - Production deploy workflow is manual-only and requires explicit release, D1 migration and Worker deploy approvals plus exact Gate 0 GO, backup/restore evidence and rollback evidence. No deployment or migration was triggered.
- Decision: **GATE 0 NO-GO**. Critical blockers remain active Worker v89/source drift, absent Owner secrets and Owner identity, no Koin accounts/Global policy, Batch Quota trigger rejection, 85–95 vs 89–95 payout mismatch, legacy symbol CHECK, unauthorized 50% seed, incomplete v89 public route status/visual comparison, and unexecuted local restore/rollback rehearsal.
- Production impact: no public/auth page code, Worker deployment, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets changed. Only audit-branch documentation/screenshots and PR #106 regression test changed.
- Next task: finish PR #106 exact-head CI/security review; then run the isolated D1 restore rehearsal only after reconciling verifier/migration expectations to the active ZIP; continue route-level public baseline capture and keep Gate 0 NO-GO until every critical item is evidenced.


## Run 281 exact-head CI follow-through (2026-12-18T00:34:15+07:00)

PR #106 head `a3dc270084ce52fecb2f84b3c5e5637b558c3d2d` passed Actions #1592. The job applied the full migration history to isolated local D1, packed source, ran `npm run check && npm test`, and reported 358 passed / 0 failed. The existing Worker deployment job was skipped. Codex code review completed with no major findings; formal GitHub review submissions remain 0 and the separate security-review metadata remains null. PR #106 remains open/unmerged.


## Run 281 public route capture addendum (2026-12-18T00:34:15+07:00)

Additional 390×844 captures stored on the audit branch: `/privacy` SHA-256 `4c4a3e735b52cf50b842329b04e4d1d7914c293fd9f4c7ff536cdbe9fff29523`; `/terms` SHA-256 `b1d616b87b154d156b66ae72134146eea13191cbb91f0cad9e811c48873f4193`; `/admin/login` SHA-256 `80043c3fedebb32fc01f35cac898647e84a5b8ca4dc55c923dae0dd384374ddc`; `/owner/login` SHA-256 `e93b66ae5d4f16d78507cb497358d0ad19484763668d31b27440d9f5bec61b8c`. Root mobile and desktop hashes are recorded above. All captures are viewport-stamped; HTTP status and pixel-diff remain BELUM DIKETAHUI/PARTIAL. No public/auth page code was changed.


## Run 281 mainline merge follow-through (2026-12-18T00:34:15+07:00)

PR #106 was merged to main as `f607eaa68c7bcf7e2b266293aecc54da3ea5e10f`. Main CI #1601 passed full local migrations, source packing, `npm run check`, and `npm test` (358/358, 0 failures); production deploy job SKIPPED. Active Cloudflare Worker remains version 89 at 100% traffic, so the fix is not deployed. No production Worker or D1 mutation occurred.

Additional v89 public screenshots at 390×844 are stored in `evidence/public/`: privacy SHA-256 `4c4a3e735b52cf50b842329b04e4d1d7914c293fd9f4c7ff536cdbe9fff29523`; terms `b1d616b87b154d156b66ae72134146eea13191cbb91f0cad9e811c48873f4193`; Admin login `80043c3fedebb32fc01f35cac898647e84a5b8ca4dc55c923dae0dd384374ddc`; Owner login `e93b66ae5d4f16d78507cb497358d0ad19484763668d31b27440d9f5bec61b8c`. Root mobile/desktop captures are recorded in the Run 281 public baseline section. HTTP status and pixel-diff remain partial.


### Run 281 — conflicting 15 December amendment closed (2026-12-18T00:34:15+07:00)

PR #105 (`fix: remove retired batch quota schema from BINER v1.1`) was confirmed open/unmerged and explicitly contradicted the active 11 December ZIP: it removed BATCH_QUOTA, changed payout to 0.85–0.95, and seeded 50.00% Global Winrate. A comment records the authoritative package SHA and conflicts; PR #105 is now CLOSED, unmerged. Its migration 0031 and product amendment were not applied. PR #107 remains draft/open, test-only A/B policy coverage, exact-head CI #1587 364/364 PASS, and is not merged. Main CI #1601 on `f607eaa` completed SUCCESS with 358/358 and production deploy SKIPPED. Gate 0 remains NO-GO. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


## Next task supersedes earlier Run 281 next-task entry (2026-12-18T00:34:15+07:00)

`G0-RUN282-RESTORE-VERIFIER-CONFORMANCE-AND-PR107-REBASE-REVIEW`:
1. Reconcile the manual restore verifier and migration assumptions with the active 11 December ZIP (no unapproved 50% Global seed; retain required BATCH_QUOTA and 0.89–0.95 payout contract in the future QA plan).
2. Rebase/review PR #107 against current main `f607eaa`, retain its A/B isolation tests, and verify exact-head CI before merging.
3. Recheck Worker v89 traffic, production D1 SELECT-only baseline, public route status and rollback evidence. Gate 0 remains NO-GO until every critical matrix item is evidenced.
