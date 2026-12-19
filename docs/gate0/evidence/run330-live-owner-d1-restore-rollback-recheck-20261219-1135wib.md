# Run 330 — Live Owner, D1, restore and rollback recheck

**Timestamp:** 2026-12-19T11:35:28+07:00  
**Authority:** immutable package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`, plus the 15 December amendment and BOS's direct 19 December correction.  
**Mode:** production inspection read-only; local/QA test evidence only. No production mutation.

## 1. Authoritative package and repository identity

- ZIP integrity test: PASS.
- Manifest verification: 64/64 entries match; no missing or mismatched manifest entry.
- The archive's root documentation is under `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`; the ordered authority documents were read from that package. The ZIP itself was not changed.
- Current `main`: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Existing audit branch: `audit/gate0-v11`; comparison against current main is DIVERGED, 1,436 commits ahead / 15 behind, merge base `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. Keep audit evidence on this branch; do not merge the divergent branch wholesale.

## 2. Product-authority parity

- Active profit component: `r = 0.85–0.95`, inclusive, step 0.01; `N=M×r`; `H=M+N`; total return 1.85x–1.95x including stake.
- Admin Winrate remains a separate 0.00%–100.00% server-side MENANG/KALAH distribution.
- Active amendment: PROBABILITY only; BATCH_QUOTA retired; Global initial default 50.00%; stake 100.00–50,000.00 Koin; initial Member Koin 0; manual Admin provisioning; closed-loop non-cash; Top Up disabled.
- Current main README still contains superseded text for a 100,000 Koin maximum and 1 Koin = Rp100. PR #127's candidate branch removes/reclassifies those old statements and carries the 19 December amendment. Until that PR is accepted, main documentation remains stale.
- PR #127 head `e2c68c6eeb82bbce48ae269cc93946b5b6c1ee7b`: exact-head CI passed 419/419. It remains open/draft and unmerged. It includes a Member UI route cleanup in `src/ui.js`; no production deployment was run.
- PR #123 (Global pause atomicity / batch write retirement) and PR #125 (concurrent Owner bootstrap test) are merged. PR #115 (v88 rollback compatibility regression) is also merged.

## 3. Production Worker snapshot

- Worker `biner`: version 89, 100% traffic; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- SHA-256 of the read-only `content/v2` response payload: `a62e46fda7c947733496838660dab931f89ab980d9229abe17c969caadfed9e4`.
- Deployed v89 `currentUser` SQL does not enforce `owner_guard`; its Owner bootstrap path performs guard insert, role promotion and audit as separate D1 statements. This differs from current main source.
- Deployed v89 does not contain the current main `requireKoinAdminUser` helper or the canonical market endpoint.
- Production Worker secret binding names observed (names only): `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY` binding is present.
- No Worker version, traffic weight, secret or deployment was changed.

## 4. Current main Owner/auth source versus production

- Current main `src/index.js` has an Owner singleton check in `currentUser` (source lines 82–99) and the Member-first Owner claim batches guard insert, role promotion, session issuance, audit and Member-session consumption (lines 883–900).
- Current main `src/koin-engine.js` rejects non-admin/non-owner actors for Admin Koin routes and non-user actors for Member Koin routes (lines 530–536).
- Main therefore contains the core singleton/atomic bootstrap source fix; it is not yet deployed to Worker v89.
- BOS-designated auth/security PR #102 remains open and unmergeable. Its head `7390f5c539a491c852227a475b2b623372671511` is 61 commits ahead / 15 behind main. The only review submissions are authored by the repository owner; no independent reviewer is assigned or recorded. Do not merge this diverged branch.
- PR #128 is a separate draft auth candidate, not the BOS-designated PR #102; its exact-head CI passed 412/412, but it has no review submissions. It is not treated as an authority source or merged.
- Production has 0 Owner users and 0 `owner_guard` rows. Owner identity, approver, primary/backup custodian and recovery authority remain BELUM DIKETAHUI.

## 5. Production D1 read-only snapshot

- Database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables.
- Applied migrations: 28; latest `0028_winrate_multiplier_contract.sql`.
- User role/status aggregate: 1 active Admin, 4 active Members, 0 Owner.
- `owner_guard`: 0 rows.
- Koin operational rows: accounts 0; Admin operations 0; ledger 0; rounds 0; policy versions 0; policy audit 0; batch rows 0.
- `koin_policy_control`: one row, not paused.
- Existing production triggers show: stake minimum 10,000 cents (100 Koin), maximum 10,000,000 cents (100,000 Koin); winning profit 85–95 percent and total multiplier 18,500–19,500 basis points; round insertion is PROBABILITY-only. The batch table has only its historical no-delete trigger; insert/update retirement guards from migration 0033 are not live.
- Migrations 0031 (Global 50.00% seed), 0032 (50,000 Koin cap) and 0033 (retire batch writes) exist in main but are not applied to production D1.
- All D1 operations in this run were SELECT/catalog reads: `rows_written=0`; `changed_db=false`.

## 6. Restore and Worker rollback evidence

- Existing `.github/workflows/biner-gate0-production-restore.yml` is manual `workflow_dispatch`. It exports production D1 to the runner, restores into isolated local D1, applies current migration history, runs integrity/foreign-key and domain assertions, then cleans up the snapshot.
- No `workflow_dispatch` run exists for current main. The connected GitHub actions tools expose run inspection but not workflow dispatch, so the production-snapshot-to-local restore rehearsal was not executed in this run.
- Cloudflare D1 Time Travel bookmark is available: `0000038f-00000000-00005145-311ce6929fa5e4b64bd0628fe2c6523d`. Bookmark availability is not restore verification.
- Merged PR #115 adds `tests/gate0-worker-v88-rollback-compat.test.mjs`. Main CI run #1925 passed 412/412, including the test: v88-era settlement writing `payout_factor_bp` is rejected by post-0028 D1; v89-era `win_profit_percent` + `total_multiplier_bp` settlement succeeds in an isolated in-memory SQLite fixture.
- This proves the known v88 rollback incompatibility and the v89 settlement SQL shape under the tested schema. It is not a real Worker rollback or full production restore. No live rollback was attempted.
- Official references: https://developers.cloudflare.com/d1/reference/time-travel/ ; https://developers.cloudflare.com/workers/versions-and-deployments/rollbacks/

## 7. Gate 0 decision

**NO-GO.** Critical blockers remain:
1. Production Worker v89 is behind current main Owner/security and market source.
2. Owner identity/custody and Owner secret bindings are absent.
3. Production D1 remains at 0028; Global 50% seed, 50,000 cap and batch write retirement are not live.
4. Production snapshot restore rehearsal has not run.
5. v88 rollback is proven incompatible; a safe rollback target after 0031–0033 has not been exercised.
6. Public baseline same-version HTTP/screenshot/pixel comparison remains partial.
7. Live market provider freshness, error/fallback and provider-secret acceptance remain unverified.
8. Live Member/Admin acceptance has not been run on the approved production version.

**Production changes:** none. Public/auth pages, Worker, D1, balances, ledger, rounds, settlements, users, sessions and secrets unchanged.  
**Next task:** `G0-RUN331-MAINLINE-OWNER-PRODUCTION-PARITY-AND-RESTORE-DISPATCH` — reconcile the current-main Owner/auth implementation with the deployed v89 release candidate, establish the authorized Owner custody path, and execute the existing manual restore workflow in isolated local D1 when a workflow-dispatch-capable path is available. Continue independent public/market checks while blocked.


## Live metadata correction — 2026-12-19T11:38:57+07:00

A second read-only Cloudflare API read corrected the Worker identifiers/fingerprint in the initial Run 330 capture:
- Active deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1` (created 2026-12-15T04:30:16.168586Z).
- Active version 89 ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (100% traffic).
- Previous version 88 ID: `e24e7101-f494-4947-844a-e8c5a5b2721d`.
- SHA-256 of the 2,570,868-character read-only `content/v2` response payload: `a62e46fda7c947733496838660dab931f89ab980d9229abe17c969caadfed9e4`.
- Production Global pause state is `is_paused=0`; the read returned `rows_written=0`.
- Confirmed current production counts: Owner 0; owner_guard 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; batch records 0.

This correction supersedes the Worker deployment/version IDs and content fingerprint written in the first Run 330 capture. No production configuration changed.


## Additional security finding — CSRF context parity — 2026-12-19T11:40:00+07:00

- Current main and deployed Worker v89 `src/index.js:607-610` reject a mismatched Origin and `Sec-Fetch-Site: cross-site`, but do not reject `Sec-Fetch-Site: same-site` when Origin is absent, and do not fail closed for cookie-authenticated unsafe mutations when both context headers are absent.
- PR #128 candidate changes the guard at `src/index.js:612-622`: exact Origin or `Sec-Fetch-Site: same-origin` is required; mismatched Origin, any non-same-origin Fetch Metadata and missing cookie request context are rejected. Its local-D1 regression covers same-site sibling-origin and missing-context cases (integration test around lines 474-489).
- PR #128 exact-head CI passed 412/412, but it remains a separate draft with no review submission. BOS-designated auth/security PR #102 contains broader security work but is 61 ahead / 15 behind current main and has no independent review. Neither candidate is merged or deployed.
- This is an auth/security release blocker. No auth/public source or production Worker was changed in this run.
