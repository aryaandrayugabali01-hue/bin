# Run 157 — Shared Bootstrap-Key Rate-Limit Hardening

- Timestamp: 2026-12-13T16:00:07Z (2026-12-13 23:00:07 +07:00, Asia/Jakarta).
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Package integrity: `MANIFEST.json` declares 64 files; all 64 file byte counts and SHA-256 hashes verified.
- Repository main: `109877939349191b5951fd765bf57c581642762e`. Audit branch `audit/gate0-v11` remains diverged (1514 ahead / 13 behind; merge base `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`) and is audit-only.
- Production Worker: `biner`; deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, traffic 100%; custom domain `biner.my.id`.
- Production D1: `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Security finding and candidate fix

The latest Codex review on PR #51 head `403af36f0c7585ae3f658208a212b40f5d7d38a6` identified P2: a bootstrap-key guess budget keyed only by Member `user.id` could be reset by creating new Member accounts and distributing attempts across IPs.

Candidate PR #51 head `622b6f0b55dccc54ef713c4dafd0767da19ac0ed` addresses that finding:
- The atomic rate-limit helper now accepts a validated set of two or more distinct keys and admits/rejects every dimension in one D1 statement.
- First-time Member promotion consumes IP, authenticated user ID, and a deployment-wide shared key budget `owner-bootstrap:shared:v1`.
- The shared budget is 8 attempts per 15-minute window across fresh accounts and distributed IPs.
- Same-Owner lost-cookie recovery retains its IP/account limiter and does not consume the first-time-promotion shared budget.
- Successful key verification clears the applicable limiter keys.

No schema change or migration was added.

## Regression and CI evidence

- Runtime regression: nine distinct synthetic Member identities and nine distinct IPs; first eight wrong-key requests reach key comparison (403), ninth is rejected (429), and the ninth identity's IP/account counters are not incremented.
- Isolated local-D1 integration adds the same distributed-identity test; the disposable Wrangler state is removed as a unit.
- Existing atomic concurrency, Owner bootstrap recovery, dedicated Owner login, role isolation and local-D1 tests remain in the same CI suite.
- Exact-head GitHub Actions run `49131088694` / workflow run 719: SUCCESS.
- `npm run check`: PASS.
- `npm test`: 316/316 PASS, 0 failures, 0 skipped.
- Owner bootstrap lost-cookie recovery and dedicated Owner login isolated local-D1 integration tests: PASS.
- Existing Worker deployment job: SKIPPED.
- PR #51 remains OPEN, unmerged and undeployed.
- Explicit security-review request for exact head `622b6f0b55dccc54ef713c4dafd0767da19ac0ed` posted as PR comment `7675506381`; independent review result is still pending. The general review receipt is not security sign-off.

## Current production D1 read-only snapshot

One SELECT-only aggregate query returned:
- Applied migrations: 22.
- Active Owner rows: 0.
- `owner_guard` rows: 0.
- Wallet rows: 18.
- Ledger rows: 0.
- Position rows: 0.
- `auth_attempts` rows: 0.
- User rows: 4.
- SQL metadata: `rowsWritten=0`; `changed_db=false`.

Cloudflare D1 metadata reports 19 total tables including the internal `_cf_KV` table; the application catalog contains 18 tables. No production D1 writes, schema changes, migrations or test fixtures were applied.

## Gate 0 decision and impact

- Auth/Owner candidate control: P2 shared-key budget finding mitigated in the unmerged candidate; explicit security review pending.
- Production Owner readiness remains NO-GO: no active Owner, no singleton guard row, and Owner/bootstrap secret bindings are not configured.
- Member login/registration throttling still needs separate review.
- Other critical Gate 0 blockers remain: complete external API consumer attribution, Koin/round/policy schema and outcome engine, exact Market Reference integration, historical public approval/pixel comparison, D1-native restore and production traffic rollback, and full responsive/runtime acceptance.
- Overall Gate 0: **NO-GO**.

Production impact: none. No public/auth page, main branch, production Worker, D1, balance, ledger, round, settlement, user, session, secret or deployment was changed. Only PR #51 candidate code/tests and audit-branch documentation were updated.

Next exact task: obtain explicit security review on PR #51 head `622b6f0b55dccc54ef713c4dafd0767da19ac0ed`; address any new P1/P2 finding, then close Member login/registration throttle review and continue external-consumer attribution.


## Run 157 continuation — live external-consumer telemetry (read-only)

- Cloudflare Workers Observability Telemetry query used `dry=true`; no saved query or Worker configuration was changed.
- Worker service filter: `$metadata.service = biner`; window: 2026-12-12T16:05:01.240Z through 2026-12-13T16:05:01.240Z (24 hours).
- API event query: `$workers.event.path starts_with /api`; 191 events returned. Normal traffic was on `biner.my.id`; same-origin browser referers were `https://biner.my.id`. The highest-count paths were `/api/auth/me` (31 x 401, 2 x 200), `/api/market` (29 x 200), and `/api/notifications` (15 x 200). `/api/config` and `/api/health` each returned 4 x 200.
- No non-GET `/api` requests were observed in this 24-hour window.
- Alternate host `biner.premiumdigital-id.workers.dev`: 5 GET requests to `/`, and 0 `/api` requests in the same window. Additional `biner.my.id` host values with nonstandard ports only showed root/favicon GETs; no API consumer is evidenced by those events.
- Two unauthenticated GETs had Origin `https://evil-pulsar.invalid`, targeting `/api/completion` and `/api/chatbot`; both returned 401. These are unattributed cross-origin probes, not a verified external integration.
- Conclusion: no verified external API consumer was observed in this 24-hour sample. Server-to-server clients that omit Origin/Referer, inactive clients, and traffic outside the retention/window remain BELUM DIKETAHUI. Keep workers.dev exposure and its ownership as a release risk; no production setting was changed.
- Telemetry query run IDs: `20opf89wgoodi337ko7kt92b` (host/path/method), `1zrdcmz3tzhf4p0y2bpsbfqr` (non-primary hosts), `dscacqaoam5k1qp3rvt98moh` (workers.dev API), `sjm79qnf8xk17kfyshb1r2ck` (API origin/referer attribution), `bklztda0gn7325fjin23n0d4` (non-GET API events).
- All queries were dry-run/read-only. No request bodies, cookies, client IPs, or personal records were retrieved or recorded.


## Run 157 continuation — registration alias bypass closure

- Timestamp: 2026-12-13T16:07:27.862Z (2026-12-13 23:07:27 +07:00, Asia/Jakarta).
- Follow-up audit found registration limiter used only one identity key (`phone || email`), so same-email attempts could vary phone and IP to reset the account budget.
- Candidate source commit `6f3978985b9f8d92d390f2536ea8d48b3e208745` adds normalized email as a separate atomic key alongside IP and phone/account identity when both are supplied.
- Runtime regression commit `eb36ea38eebb53eb56425eb4bc604596bbcf516d`; isolated local-D1 integration commit `e893ee80d42c34d0f780ce9843211ed5065bccbe`; final harness fix/head `d7755be34cfba3663eab918ebe693290c394c433`.
- Initial CI run `49131556293` failed because the local-D1 cleanup helper was scoped to the other test. The dedicated Owner test now defines `runLocalSql` in its own scope. Final exact-head run `49131837556` / workflow 723 SUCCESS: `npm run check` PASS; `npm test` 317/317 PASS, 0 failed, 0 skipped; both local-D1 integration tests PASS; deployment SKIPPED.
- Explicit security review request on exact head posted as PR comment `7675628173`; pending. PR #51 remains open, unmerged and undeployed.
- Production impact: none. No public/auth pages, main, Worker, D1, balances, ledger, rounds, settlements, users, sessions, secrets or deployment changed.
