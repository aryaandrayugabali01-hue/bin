# Run 283 — live Worker/D1, A/B isolation merge, and restore-verifier conformance

- Timestamp: 2026-12-18T02:20:25+07:00 (Asia/Jakarta).
- Task ID: `G0-RUN283-LIVE-D1-OWNER-BINDINGS-TRIGGERS-AND-RESTORE-VERIFIER-CONFORMANCE`.
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Package verification: ZIP integrity PASS; 65 archive entries; manifest declares 64 files excluding itself; 64/64 paths present; no missing entries; artboards 9 Member + 14 states + 3 Admin = 26/26.
- Repository: `aryaandrayugabali01-hue/bin`; main after PR #108 merge: `69e2904ed47f6e099a99347b8107933b841f1de2`. Audit branch at start: `fbf1a95090cc4feca05c0091a5e15ec8b8963eb8`.
- PR #108 merged as `69e2904ed47f6e099a99347b8107933b841f1de2`. Exact-head CI #1646 on `8280c8dca43fba497e9d4eb8b6879fcfd9f09690`: 366/366 tests PASS, full local migration history PASS, `npm run check` PASS, deployment job SKIPPED. Added A/B coverage for Koin account/statistics, round list, ledger, profile PATCH, Global pause/resume, and Per User disable fallback.
- PR #110 closed unmerged as superseded. PR #111 is open on current-main branch `qa/gate0-restore-verifier-current-main-20261218`, head `7cc5815a1027bd12dc5cb4a499742e886a795e4a`. Local Node v22.16.0: `node --check` PASS; isolated restore-verifier tests 6/6 PASS. Actions run #1658 was IN_PROGRESS at capture; no exact-head CI pass claimed. Main merge validation run #1656 was also IN_PROGRESS.
- Restore-verifier change: no longer requires an initial Global policy or assumes 50%; reports CONFIGURED / NO_EFFECTIVE_POLICY / NOT_CONFIGURED; rejects migration-0029 seed id `global-winrate-default-50-20261215` as unspecified by the active ZIP. Tests cover no policy, explicit 65% policy, and rejection of the 50% seed. The production restore workflow was not dispatched or run.
- Cloudflare Worker `biner`: active version v89, version id `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic, deployment created 2026-12-15T04:30:16.168586Z. Domain: `biner.my.id`. D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Deployed Worker binding names only (no secret values read): `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Missing: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`.
- Production D1 read-only snapshot: 24 application tables (+ Cloudflare internal `_cf_KV)); 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`; legacy wallets 18; active Owner users 0; `owner_guard` 0; `koin_accounts` 0; `koin_ledger` 0; `koin_policy_versions` 0; `koin_policy_batches` 0; `koin_rounds` 0; `koin_policy_control` 1.
- Production triggers: `koin_policy_config_only_winrate` rejects Global modes other than PROBABILITY and non-null batch size; `koin_round_probability_only` rejects non-PROBABILITY, batch_id, or batch_position and requires payout snapshot total multiplier 18500–19500. `koin_rounds` symbol CHECK remains legacy `.vxc`; payout bounds remain 85–95% and total multiplier 18500–19500. Table CHECK alone listing BATCH_QUOTA is not a working implementation because the live trigger rejects it.
- Migration `0029_seed_global_winrate_50.sql` in main creates an automatic 50.00% Global policy and audit event. It is not applied to production (production remains at 0028). The active ZIP defines Global as default scope but does not specify an initial target; the seed is therefore a contract mismatch.
- Production D1 operations in this run were SELECT-only. `rows_written=0`; `changed_db=false`.
- No public/auth page, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions, or secrets were changed. No deployment, migration, provisioning, or restore was run.
- Gate 0: **NO-GO**. Critical blockers include missing Owner bindings/identity, production outcome triggers incompatible with BATCH_QUOTA and 0.89–0.95 payout, legacy symbols, unspecified 50% migration seed, zero operational Koin rows, incomplete restore/rollback and public visual evidence.
- Next exact task: `G0-RUN284-VERIFY-CI-1656-1658-AND-REVIEW-PR111-RESTORE-CONFORMANCE`; then continue remaining public-baseline, rollback, and deployed-source evidence without production mutation.



### Run 283 CI follow-through (2026-12-18)
- Main commit `69e2904ed47f6e099a99347b8107933b841f1de2`, Actions #1656 completed SUCCESS. Full local migration history PASS; `npm run check` PASS; `npm test` PASS, 366/366, 0 failures; production Worker deploy job SKIPPED.
- PR #107 confirmed CLOSED/unmerged and superseded. PR #108 is MERGED. PR #111 exact head `7cc5815a1027bd12dc5cb4a499742e886a795e4a`, Actions #1658 remained IN_PROGRESS at this checkpoint; no pass claimed.
- Production Worker remains v89 and D1 remains at migration 0028. No production resource changed.



### Run 283 — PR #111 merge and exact-head acceptance (2026-12-18)
- PR #111 merged to main as `a85ff7b63442441da080469c388144f08c97e66a`. Exact-head Actions #1658 SUCCESS: full local migration history PASS, `npm run check` PASS, `npm test` PASS, 369/369, 0 failures; production Worker deploy job SKIPPED.
- The merged restore verifier no longer requires a fabricated initial Global policy, reports NOT_CONFIGURED when no active Global policy exists, accepts an explicit 65% configured policy, and rejects the known unspecified migration-0029 50% seed. The actual restore workflow was not dispatched; this verifies its conformance logic, not a production backup restore.
- PR #108 remains merged; main commit now includes both A/B isolation tests and restore-verifier tests. Main CI after PR #111 merge was not yet listed at this checkpoint; no mainline post-merge run is claimed.
- Worker remains v89 / 100% traffic; no production deployment, D1 migration, or data mutation occurred.



## Run 283 public-route revalidation attempt (2026-12-18)
- Attempted current web retrieval for `/`, `/privacy`, `/terms`, `/admin/login`, and `/owner/login`.
- The web retrieval tool returned “URL is not accessible” for all five URLs. This is a retrieval limitation, not an HTTP response; no current HTTP status, screenshot, or visual-parity claim is made from this attempt.
- The last verified HTTP 200/screenshot evidence remains the earlier Run 282 browser baseline. Fresh route status and pixel comparison remain PARTIAL/BELUM DIKETAHUI.



## Run 283 — Owner bootstrap/login source proof (2026-12-18)
- Current main `src/index.js:372–415` implements `ensureOwnerControlUser`: it creates or adopts exactly one active Owner and inserts the singleton `owner_guard` binding through a D1 batch; conflicting Owner/guard states return 409.
- `src/index.js:435–443` requires both `OWNER_USERNAME` and `OWNER_PASSWORD` for Owner login; otherwise it returns `CONTROL_LOGIN_NOT_CONFIGURED` (503).
- `src/index.js:817–840` permits first-Owner bootstrap only when Owner login credentials are not configured and a valid 256-bit `BINER_BOOTSTRAP_KEY` is present; missing/invalid key returns 503. Bootstrap then batches guard, role, Owner session, audit, and Member-session revocation.
- Existing `tests/owner-bootstrap-wrangler-d1.integration.test.mjs:214–476, 535–622` covers atomic rollback on audit failure, first bootstrap, recovery, second-attempt rejection, and Owner login/guard binding. `tests/gate0-owner-guard-source.test.mjs` checks session guard and atomic batch structure.
- Deployed Worker settings lack all three required Owner binding names; production has 0 Owner users and 0 owner_guard rows. This is an environment/provisioning blocker, not a proven source defect. No secrets or Owner user were created during Gate 0.



### Run 283 final checkpoint — 2026-12-18
- PR #111 merged to main as `a85ff7b63442441da080469c388144f08c97e66a`; exact-head CI #1658 SUCCESS: local migration history PASS, `npm run check` PASS, `npm test` PASS 369/369, deploy SKIPPED.
- Main post-merge CI #1662 was IN_PROGRESS at final capture; local D1 migration step completed, source/regression validation still running. No main post-merge pass claimed yet.
- Owner source path is implemented and covered by isolated integration tests; production configuration is the blocker: deployed Worker lacks OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY; D1 has no Owner user or owner_guard row. No secrets or users were provisioned.
- Public web revalidation for root/privacy/terms/admin login/owner login returned “URL is not accessible”; no fresh HTTP status or screenshot is claimed. Prior Run 282 browser evidence remains the last verified baseline.
- Exact next task: `G0-RUN284-VERIFY-MAIN-CI-1662-AND-COMPLETE-PUBLIC-BASELINE-ROUTE-AND-ROLLBACK-EVIDENCE`. Continue independent Gate 0 work; do not activate Owner or mutate production until the Gate 0 release conditions are satisfied.
