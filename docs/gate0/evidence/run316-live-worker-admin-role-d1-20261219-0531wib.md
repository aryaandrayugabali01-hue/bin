# Run 316 — Live Worker source parity, Admin role boundary, and production D1 recheck

- Task ID: `G0-RUN316-ADMIN-ROLE-ENFORCEMENT-AND-LIVE-WORKER-SOURCE-PARITY-QA`
- Timestamp: 2026-12-19T05:31:53+07:00 (Asia/Jakarta).
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. SHA-256 exact match, unzip integrity PASS, 64/64 manifest entries match. Root README is inside `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`.
- Repository: `aryaandrayugabali01-hue/bin`; main `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; audit branch pre-run `ef83e686a22c895a59c9589e03b7cb7b4589e275`.
- Worker `biner`: active v89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `biner.my.id`.
- D1 `biner-db`: binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 tables, 28 applied migrations through `0028_winrate_multiplier_contract.sql`.
- Mode: Cloudflare inventory and SELECT-only SQL; GitHub candidate CI read-only. No production write or deployment.

## Live Worker source and role boundary

- Retrieved Worker content through Cloudflare `content/v2`: 2,570,868 characters; multipart response SHA-256 `1fdbd243bb192c2f639d3784e75e0bbcaa1f2089929b2e5b8d372d0dd5ac3d83`. This is a response fingerprint, not a Git commit SHA.
- Active version binding names: `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner credential/bootstrap names are absent; secret values were not read.
- Deployed v89 `currentUser()` resolves session/user but its SQL predicate does not check `owner_guard` or enforce exactly one Owner. Current main and PR #126 candidate source include the Owner guard predicate and `requireKoinAdminUser()`. This proves deployed behavior differs from current source for the Owner guard.
- Deployed v89 contains bootstrap code referencing `BINER_BOOTSTRAP_KEY` and Owner control login referencing `OWNER_USERNAME`/`OWNER_PASSWORD`, but those names are absent from active version bindings. Owner login returns `503 CONTROL_LOGIN_NOT_CONFIGURED` when credentials are absent. D1 Owner/guard rows are 0/0.
- Deployed role gate uses Admin-only role enforcement for `/api/admin/*` and Owner-only enforcement for `/api/owner/*`. The Koin Admin family is under `/api/admin/koin/`; current main/candidate uses a dedicated `requireKoinAdminUser()` that resolves Admin or Owner session. Live role/session behavior therefore differs and requires isolated regression testing.
- Live Koin routes include Admin `/api/admin/koin/overview`, `/api/admin/koin/policies`, `/api/admin/koin/policies/global`, `/api/admin/koin/policies/per-user`, `/api/admin/koin/pause`, `/api/admin/koin/audit`, `/api/admin/koin/batches`, `/api/admin/koin/accounts/`; Member `/api/koin/policy`, `/api/koin/account`, `/api/koin/rounds`, `/api/koin/ledger`.
- Source inspection found `GET /api/admin/koin/overview` calls `settleDueRounds(env)`. This nominal GET can settle due rounds; it was not invoked during audit. Production Koin rounds are 0.
- Active version metadata has no `workers/commit_sha` annotation. Exact deployed-source-to-Git commit provenance remains BELUM DIKETAHUI.

## Production D1 facts (SELECT-only)

- Applied migrations: 28, latest 0028.
- Owner guard: 0 rows. Active role aggregate: Admin 1, User 4, Owner 0.
- `koin_policy_control`: singleton exists, `is_paused=0`.
- Koin accounts, ledger, rounds, policy versions, policy batches, policy audit and admin operations: 0 rows each.
- 19 Koin triggers. Production policy trigger rejects non-PROBABILITY Global writes; round trigger rejects non-PROBABILITY/batch rounds; payout validation requires 85–95% profit and 1.85x–1.95x total; stake trigger allows 100.00–100,000.00 Koin.
- Active ZIP requires PROBABILITY and BATCH_QUOTA; winning profit factor 0.89–0.95 (total payout 1.89x–1.95x); ZIP does not specify an initial numeric Global target or fixed stake bounds. Production trigger contract conflicts on batch and payout; stake bounds are not specified by ZIP.
- Every D1 query was SELECT-only with `rowsWritten=0`; no database state changed (`changed_db=false`).

## Candidate PR #126 and CI

- PR #126: open, draft, mergeable; head `57532ec17833209006161ac7396cfc0887742efc`; 51 ahead / 0 behind main.
- Exact-head CI #2009 / run `50393069095`: SUCCESS. Full migration history on isolated local D1 PASS; source check PASS; `npm run check` PASS; `npm test` 413/413 PASS, 0 failed, 0 skipped, 0 TODO; Worker deployment SKIPPED.
- Latest automated review found in the PR timeline is attached to older head `7e7751f7ac`, not current head. Independent current-head security review remains BELUM DIKETAHUI.
- Candidate `src/koin-engine.js` still computes 85–95% profit. Candidate migration 0031 seeds Global 50.00%; 0032 sets 50,000 Koin max; 0033 retires BATCH_QUOTA. ZIP does not specify numeric Global seed/stake bounds and explicitly requires BATCH_QUOTA. Candidate PR body claims restoration, but current code/migrations do not yet implement it. Candidate is not merged or production-applied.

## Public baseline and change boundary

- Fresh web open attempt for `https://biner.my.id/` failed before HTTP. No HTTP status, response body, screenshot or screenshot hash is claimed; this does not establish a site outage.
- Public/auth source, main, Worker, deployment traffic, D1 schema/data, balances, ledger, rounds, settlements, users, sessions and secrets were not changed. No migration, provisioning, policy update, round creation, settlement or deployment executed.

## Decision and next task

- Gate 0 remains **NO-GO**.
- Critical blockers: deployed Worker Owner/session guard drift; Owner bindings/identity absent; Koin Admin role/session parity unresolved; Admin overview GET has settlement side effects; production batch/payout/stake trigger contract mismatch; candidate migrations add unsupported assumptions and retire required batch mode; public HTTP/screenshot and recovery/rollback evidence incomplete.
- Next exact task: `G0-RUN317-OWNER-AND-ADMIN-KOIN-SESSION-BOUNDARY-QA` — reproduce Admin-vs-Owner Koin Admin session behavior on isolated Wrangler/D1 local QA, add regression tests, and inspect all Koin GET handlers for unintended writes. Non-production only.
