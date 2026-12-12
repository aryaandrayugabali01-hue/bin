# BINER v1.1 Gate 0 Progress Ledger

Authoritative package: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
Repository: aryaandrayugabali01-hue/bin  
Audit branch: audit/gate0-v11  
Production branch: main  
Rule: Gate 0 only; no production writes, migration, provisioning, balance/ledger/round/outcome mutation or deployment.

## Run 37 — G0-AUTH-ISOLATION-029

- Timestamp: 2026-12-12T14:53:06+07:00 (Asia/Jakarta).
- Candidate PR: #40, branch fix/gate0-owner-bootstrap-session-main-current.
- Candidate commit: 86bac9e33f17d399f910e14cca0d68c5d604b45f.
- Audit files committed:
  - docs/gate0/evidence/admin-owner-resource-id-tampering-20261212.md — commit c2ae6dcea1bbe0f32add2dc019d5ad63f22cf098.
  - docs/gate0/AUTH_ISOLATION_AUDIT.md — commit 6d6c7128c36d87dc07f8e643ceebdba464472799.
  - docs/gate0/GATE0_DECISION.md — commit d6a00774a4f4460bfed944d360423acab86b729b.
- Tests: GitHub Actions run #555 / 48949576673 SUCCESS; npm run check PASS; npm test 412/412 PASS; local D1 migration/export/isolated restore PASS (19 application tables, 22 migrations, 0 FK violations); production deploy SKIPPED.
- Work performed: source/test review of all current Admin/Owner ID-bearing route families; verified 6 target-race tests, 10 exact-target runtime tests, wallet role-boundary tests and Member A/B ownership suites. No duplicate test code retained.
- Production identity snapshot: Worker biner v65 at 100%, deployment 96b26110-9432-4d9d-915b-2e7193fd9c54; DB binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Production D1 snapshot: 19 application tables + internal _cf_KV; 22 applied migrations; owner_guard=0, active Owner=0, active Admin=1, active Members=3; all SQL SELECT-only, rows_written=0, changed_db=false.
- Result: synthetic legacy privileged resource-ID coverage PASS. Production Owner readiness NO-GO; Koin A/B isolation BELUM DAPAT DIUJI; Admin list data-minimization policy BELUM DIKETAHUI.
- Changes: audit documentation and candidate test cleanup only. Production Worker, D1, balances, ledger, rounds, settlements, users, sessions, secrets and public/auth pages unchanged.
- Blockers: no Owner credential/bootstrap binding names or active Owner; Koin schema/API absent; Admin list role-scope policy unspecified; public baseline, external consumers/CORS and production recovery drills remain incomplete.
- Next task: G0-PUBLIC-BASELINE-038 — close remaining public-route/asset status and fixed-viewport visual evidence, including screenshot SHA-256 and reproducible same-viewport comparison. Continue on the existing audit branch; no production deployment.

## Prior evidence references

- G0-API-ROUTE-CONTRACT-027: docs/gate0/evidence/admin-owner-api-contracts-20261212.md.
- G0-AUTH-ISOLATION-028: docs/gate0/evidence/admin-owner-isolation-coverage-20261212.md.
- G0-AUTH-ISOLATION-029: docs/gate0/evidence/admin-owner-resource-id-tampering-20261212.md.


## Run 38 — G0-PUBLIC-BASELINE-038

- Timestamp: 2026-12-12T14:59:10+07:00 (Asia/Jakarta).
- Deliverable: fresh active-v65 root screenshot and metadata stored under docs/gate0/evidence/public/.
- Files: home-v65-390x844-20261212-1454wib.jpeg.base64 and matching .json; PUBLIC_BASELINE.md and GATE0_DECISION.md updated.
- Screenshot: 390×844 CSS px, DPR 1, mobile/touch, JPEG 60, 42,307 decoded bytes, SHA-256 e765169529269c3201b686a75a5581cf1f351e7c8b9320a79c76337676f798ee.
- Test/probe: Browser Rendering screenshot request succeeded; no navigation status was returned. Prior 38-URL/22-asset smoke evidence remains unchanged.
- Result: new screenshot/hash verified in metadata; historical approved reference and pixel-diff/SSIM remain BELUM DIKETAHUI; Gate 0 remains NO-GO.
- Change boundary: audit docs/evidence only; no public/auth pages, Worker, D1, balance, ledger, round, settlement, user or session changed.
- Next task: G0-PUBLIC-BASELINE-039 — locate and verify an approved historical same-route reference or record that none exists, then establish a reproducible same-viewport comparison and dynamic-region mask. Continue other independent Gate 0 checks if the historical reference is absent.


### Run 38 evidence correction

- Canonical complete capture path: docs/gate0/evidence/public/home-v65-390x844-20261212-1500wib.jpeg.base64 and matching .json.
- Captured 2026-12-12T15:00:08.470+07:00; 56,412 base64 characters; 42,307 decoded bytes; SHA-256 e765169529269c3201b686a75a5581cf1f351e7c8b9320a79c76337676f798ee.
- Superseded misnamed/truncated 1454wib files removed from audit branch.


### Run 38 visual comparison result

- Manual same-viewport comparison: active-v65 07:24 vs 15:00, both 390×844/DPR1; static regions match, awards ticker offset changes and is designated dynamic mask.
- No numeric SSIM/pixel diff; no approved historical reference identified yet.
- Next task remains G0-PUBLIC-BASELINE-039: inspect GitHub tags/releases/history and stored screenshot provenance for an approved historical public baseline. If none exists, record the absence and continue the next independent Gate 0 item.


## Run 39 — G0-PUBLIC-BASELINE-039

- Timestamp: 2026-12-12T15:03:16.507+07:00.
- Work: inspected GitHub tags, releases and release branch refs; all empty. Confirmed no approved historical release screenshot provenance is available in the existing repo.
- Browser Run route probe attempt: HTTP 429 code 2001, Retry-After 20s. No route status inferred; failed empty artifact removed.
- Evidence: PUBLIC_BASELINE.md and GATE0_DECISION.md updated; no code/public/production changes.
- Result: historical approved baseline is BELUM DIKETAHUI and remains a critical NO-GO item.
- Next task: G0-PUBLIC-BASELINE-040 — retry the 38-route status probe after the returned rate-limit window, then compare fresh status/content hashes with the prior active-v65 evidence.


## Run 40 — G0-PUBLIC-BASELINE-040

- Timestamp: 2026-12-12T15:03:48.825+07:00.
- Work: fresh Playwright Browser Run probe across all 38 source-derived public routes.
- Result: 37 HTTP 200, one deliberate invalid-MOU UUID 404, zero navigation errors. New evidence: docs/gate0/evidence/public/public-route-smoke-20261212-1503wib.json.
- Test environment: active Worker v65 / deployment 96b26110-9432-4d9d-915b-2e7193fd9c54; read-only GET navigation only.
- Change boundary: audit evidence only; no public/auth code, Worker, D1, balances, ledger, rounds, settlements, users or sessions changed.
- Blocker: approved historical release reference and numeric pixel diff/SSIM remain BELUM DIKETAHUI.
- Next task: G0-PUBLIC-BASELINE-041 — run same-route response-body hash comparison for the 38 URLs against the stored v65 smoke manifest, and record exact changed/dynamic routes. If browser quota blocks, use the stored previous hashes and record the limitation.


## Run 41 — G0-PUBLIC-BASELINE-041

- Timestamp: 2026-12-12T15:04:24.353+07:00.
- Work: same 38-route Playwright response-body SHA-256 comparison against the stored v65 manifest.
- Result: 37 HTTP 200, 1 expected 404, 0 errors; 27/38 body hashes match; all 22 static assets unchanged. 11 differences are SPA/legal HTML and live market API.
- Evidence: docs/gate0/evidence/public/public-route-hash-compare-20261212-1504wib.json.
- Blocker: HTML body drift not yet classified; response headers/DOM-level comparison required. Historical approved release reference remains absent.
- Next task: G0-PUBLIC-BASELINE-042 — inspect headers and DOM-derived dynamic fields on the changed HTML routes, repeat a root/legal capture to distinguish dynamic nonce/timestamp from source drift, and preserve static-asset hash baseline.


## Run 42 — G0-PUBLIC-BASELINE-042

- Timestamp: 2026-12-12T15:05:28.871+07:00.
- Work: repeated root/privacy/terms navigations; collected body/DOM hashes, cache headers, script metadata and market updatedAt.
- Result: repeated responses are stable within one minute; no script nonce, no ETag/Last-Modified, Cache-Control no-store. Prior-day hash drift remains unexplained.
- Evidence: docs/gate0/evidence/public/public-dynamic-html-inspection-202612121504wib.json.
- Limitation: Browser Rendering content extraction endpoint returned HTTP 429 / Retry-After 10 seconds; no additional HTML extraction result.
- Next task: G0-PUBLIC-BASELINE-043 — map deployed HTML source ownership and determine whether dynamic market/time fields are injected by Worker or static page source. Preserve all public files.


## Run 43 — G0-PUBLIC-BASELINE-043

- Timestamp: 2026-12-12T15:08:10.879+07:00.
- Work: mapped source ownership for public shell/legal pages and verified latest source commits predate Worker v65 creation.
- Evidence: src/index.js routes at lines 2033–2086; main module src/index.js in wrangler.jsonc; ui.js, legal-pages.js and public-shell.js source hashes and commit dates; Cloudflare Insights beacon observed in current HTML but absent from app source.
- Result: source ownership PASS; hash-drift likely includes edge analytics instrumentation, exact 367-byte delta still BELUM DIKETAHUI. No public changes.
- Next task: G0-FRONTEND-ROUTE-MAP-044 — map all nine Member artboards and their actual current routes/components/data hooks/loading/error/empty states/CSS/tests on main and candidate branch, clearly separate implemented from mockup/absent.


## Run 44 — G0-FRONTEND-ROUTE-MAP-044

- Timestamp: 2026-12-12T15:12:13.357+07:00.
- Deliverable: docs/gate0/evidence/frontend-koin-artboard-map-20261212.md; FRONTEND_ROUTE_MAP.md and GATE0_DECISION.md updated.
- Source: main src/ui.js blob 69928dc7dc539207d15e042b90d11c15574256d0; route/view lines 4672–4805; Koin CSS 3229–3317; bottom navigation 3360; refresh 3623; navigation helpers 4631–4650; Admin Winrate prototype 4174–4326.
- Result: all 9 artboards mapped; all 14 derived states classified; 3 Admin Winrate screens compared with current prototype. Koin APIs/data hooks are absent; current screens remain UI-only. Existing Koin UI tests: 10; candidate PR #40 CI #555 412/412 PASS.
- Change boundary: audit documentation only; no public/auth source, Worker, D1, balances, ledger, rounds, settlements, users or sessions changed.
- Blockers: Koin backend/schema absent; Admin Per User and policy audit persistence absent; Top Up placeholder absent; legacy wallet/trading APIs still fetched by shared refresh().
- Next task: G0-OUTCOME-ADMIN-AUDIT-045 — reconcile legacy Admin Winrate UI controls against final GLOBAL/PER_USER, PROBABILITY/BATCH_QUOTA, schedule/pause, policy snapshot, audit and server-side outcome requirements; prove which controls are local fixtures versus API-backed.


## Run 45 — G0-OUTCOME-ADMIN-AUDIT-045

- Timestamp: 2026-12-12T15:13:09.306+07:00.
- Deliverable: docs/gate0/evidence/admin-winrate-ui-parity-20261212.md; OUTCOME_ADMIN_AUDIT.md, API_INVENTORY.md and GATE0_DECISION.md updated.
- Source: src/ui.js Admin prototype lines 4174–4240; Admin data loader line 4241; applyAdminTab line 4609; current main src/index.js full scan.
- D1: read-only policy-table SELECT returned only legacy ledger; 19 application tables, no Koin/Winrate/round/policy/batch/outcome tables; rows_written=0, changed_db=false.
- Result: legacy Winrate controls are local preview; no GLOBAL/PER_USER policy API, batch engine, immutable snapshot, server audit or Koin outcome exists. Gate 0 remains NO-GO.
- Change boundary: audit docs only; no production Worker, D1, balances, ledger, rounds, settlements, users, sessions, public/auth pages or secrets changed.
- Next task: G0-OUTCOME-ADMIN-AUDIT-046 — inspect legacy trade/open, position settlement and ledger lifecycle to prove they are economic/legacy flows and cannot be reused as the Koin non-cash round/outcome engine; map their retry/idempotency and recovery boundaries.


## Run 46 — G0-OUTCOME-ADMIN-AUDIT-046

- Timestamp: 2026-12-12T15:14:21.800+07:00.
- Deliverable: docs/gate0/evidence/legacy-trade-ledger-lifecycle-20261212.md; DATABASE_LEDGER_MAP.md, API_INVENTORY.md, OUTCOME_ADMIN_AUDIT.md and GATE0_DECISION.md updated.
- Source: main src/index.js blob 3404333204784e93bfa5aaba4bcc00dd12041dae; legacy open route 1398–1476, Admin settlement 1615–1694, idempotency helper 294–332.
- D1: wallets/ledger/positions/exchange_trades/idempotency_requests/trade_open_rate_limits schema inspected read-only; rows_written=0, changed_db=false.
- Result: legacy USDT trading uses session-owned wallet, live market, margin/leverage, Admin-entered PnL and atomic ledger settlement. It is not the Koin engine; no Koin recovery/policy/outcome resources exist.
- Tests: existing legacy trade/settlement/idempotency suites identified; candidate CI #555 412/412 PASS, not a Koin runtime acceptance suite.
- Change boundary: audit docs only; production Worker, D1, balances, ledger, positions, settlements, users, sessions and public/auth pages unchanged.
- Next task: G0-DATABASE-LEDGER-MAP-047 — verify current production wallet/ledger balance source (materialized vs aggregate), unit scaling and reservation/debit semantics using schema and read-only aggregates only; keep PII out of output.


## Run 60 — G0-ROLLBACK-BASELINE-060

- Timestamp: 2026-12-12T19:31:12+07:00 (Asia/Jakarta).
- Authoritative ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; unzip integrity PASS.
- Repository: `aryaandrayugabali01-hue/bin`; main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch `audit/gate0-v11`; branch head before run `730ddea7708e8bd145f609fd9f36d2b07aa8db96`.
- Production snapshot: Worker `biner` v65 `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` at 100%; previous v64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7) remains listed at 100% in its deployment. D1 `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, metadata 19 tables, current bookmark `00000225-00000000-0000513f-b6506cfc90d8c257e76829d450930747`.
- Commands/reads: SHA-256 + `unzip -t`; GitHub branch refs, workflow/source inventory and CI job logs; Cloudflare GET deployment/version/settings/database/bookmark endpoints; Cloudflare OpenAPI schema inspection; D1 timestamp bookmark GETs; offline Node dry-run test.
- Test results: archive hash PASS; ZIP integrity PASS; offline rollback-plan test 5/5 PASS; PR #40 CI run #568 PASS, local D1 export/restore 19 tables/22 migrations/0 FK violations, `npm run check` PASS, `npm test` 415/415 PASS, production deploy SKIPPED.
- Evidence files: `docs/gate0/evidence/worker-d1-rollback-readonly-20261212.md`; `docs/gate0/evidence/worker-d1-rollback-dry-run.test.mjs`.
- Report files updated: `docs/gate0/QA_RELEASE_BASELINE.md`; `docs/gate0/GATE0_DECISION.md`; `docs/gate0/GATE0_BASELINE.md`; this progress ledger.
- Commit SHAs: evidence report `8e942facafaf15d9963f68501376d9f6eafe8447`; dry-run test `05c6e39c850b7d26f17b0ffeda9ae5cea2b78a31`; QA release `87409e40a1e54e470acfce50871bee8666c5ebc9`; Gate 0 decision `b93b8efbddcf9d3cacd9686b2dec2d5ecf4038b1`; baseline `ac4028b9196f9fedf32fb2039e48015662e88894`; final progress ledger commit will be the current update result.
- Result: existing v64 Worker version is available as a rollback candidate and its API payload passes offline schema-shape checks. D1 Time Travel bookmarks are retrievable across the tested timestamps. Actual Worker rollback, v64 compatibility against current DB/runtime bindings, production D1 restore/undo, and retention horizon remain unverified. QA/release PARTIAL; Gate 0 NO-GO.
- Production impact: public/auth pages NO; Worker NO; D1 schema/data NO; balances/ledger/rounds/settlements/users/sessions NO; secrets values NO; deployment/restore/traffic shift NO. No Cloudflare mutation endpoint called; `rows_written=0`; `changed_db=false`.
- Blockers: no rollback workflow/runbook in source before this evidence; production D1 restore and Time Travel retention unverified; current-main push CI not present for the inspected main SHA; PR #40 remains open/draft/unmerged.
- Next task: `G0-API-EXTERNAL-CONSUMERS-061` — map API consumers, CORS and security from current source/configuration and observed traffic without changing production.


## Run 61 — G0-API-EXTERNAL-CONSUMERS-061 — 2026-12-12T20:34:40+07:00 (Asia/Jakarta)

- Authoritative ZIP: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; unzip integrity PASS; authority docs present and read.
- Repository: aryaandrayugabali01-hue/bin; main 1f05f2d08072441ac14f5890cfcab4c39efcd66b; audit branch parent 7b7634d047958777c0eab28bbd942260f4ee476a.
- Worker snapshot: biner v65, deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5. D1 binding/schema was not queried in this API-focused run; no D1 statement or mutation was issued.
- Source evidence: main src/index.js blob 3404333204784e93bfa5aaba4bcc00dd12041dae lines 63–72, 236–237, 905–911, 921 onward, 2074 and 2083; src/ui.js blob 69928dc7dc539207d15e042b90d11c15574256d0 lines 3378 and 4817; wrangler.jsonc blob e413ba3f6f7005e860617ee98336f97a177cdfd5.
- Telemetry: seven-day dry=true query returned 1,126 same-origin API events; 8 cross-site API events (4 GET /api/health 200, 4 GET /api/auth/google/callback 302); zero OPTIONS API events in Worker telemetry. Same-origin legacy GETs remain 32 each to /api/wallet, /api/transactions and /api/trading/positions; 2 Dipay invoice POSTs returned 503. Query run IDs: pforaremr71ibyop5q9320p1, sekl3zo343nvz7r9knhpthen, 0sm67o13ter0qszrdtzs6wwj.
- Edge config: no http_response_headers_transform ruleset; only one custom leaked-credential rate-limit rule (5/10s); always_use_https off; HSTS disabled; min TLS 1.0; TLS 1.3 on. No CORS/zone config was changed.
- Deliverables: evidence/api-consumer-cors-security-20261212.md; API_INVENTORY.md; GATE0_DECISION.md; QA_RELEASE_BASELINE.md.
- Evidence commit: 852572d708c31393610d6b43c1153943ed9a6172. Progress ledger update is committed immediately after that evidence commit; final branch head is reported in the execution result.
- Tests: no application tests run because this run changed audit documentation only; no application source changed. Cloudflare telemetry queries were dry=true. Production deploy skipped.
- Result: source CORS contract is verified as same-origin-only; external private/no-Origin/server-to-server callers remain BELUM DIKETAHUI. HTTPS redirect/HSTS/minimum-TLS posture is a HIGH security-hardening risk. API/CORS remains PARTIAL; Gate 0 remains NO-GO.
- Production impact: public/auth pages NO; Worker NO; D1 schema/data NO; balances, ledger, rounds, settlements, users and sessions NO; secrets NO; rows_written=0; changed_db=false.
- Next exact task: G0-API-CSRF-BODY-SECURITY-062 — map state-changing route CSRF/origin checks, request-body size limits, method handling and per-route rate limits; use synthetic tests on a non-production candidate only if a concrete vulnerability is reproduced.


## Run 62 — G0-API-CSRF-BODY-SECURITY-062 — 2026-12-12T21:33:30+07:00 (Asia/Jakarta)

- Authoritative ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS; root README, master plan, final product decisions, revision notes and Admin Winrate specification reopened.
- Repository: `aryaandrayugabali01-hue/bin`; main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch `audit/gate0-v11`; branch head before Run 62 `11eecdd49fcf8deb1f43982b468d3ef66d9bfb46`.
- Production snapshot: Worker `biner` v65, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, 100% traffic. D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 read-only inventory: `sqlite_master` SELECT returned 19 application tables plus internal `_cf_KV`; D1 Studio `rowsWritten=0`; no DML/DDL or other write endpoint used; `changed_db=false`.
- Main source evidence: `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae`; `wrangler.jsonc` blob `e413ba3f6f7005e860617ee98336f97a177cdfd5`; source lines 63–82, 236–237, 339–350, 553–605, 905–927, 991–995, 1028, 1041–1048, 1413–1415 and 2020 onward.
- Static checks: 14/14 assertions PASS — no Origin/Referer/CSRF middleware, no global body cap, no OPTIONS handler, no common method dispatcher, MOU field cap after JSON parse, auth 8 failures/900s, trade-open 30/User/60s, only one trade limiter call site, SameSite cookie defaults, and Dipay-only explicit 405.
- Pre-fix synthetic helper reproduction: 3/3 PASS — 2 MiB JSON accepted by the unbounded helper; valid JSON accepted with text/plain Content-Type; malformed JSON mapped to 400. This is a source-helper harness, not a production load test.
- Candidate remediation: branch `fix/gate0-public-mou-body-limit`; PR #42 `https://github.com/aryaandrayugabali01-hue/bin/pull/42`; head `9c82e78026a9c23e6963f3b88e0338010d7f0281`. Added 700 KiB streaming body ceiling only for public MOU signing, declared and streamed overflow handling (413 / `PAYLOAD_TOO_LARGE`), and four runtime regression tests. Candidate commits: source `013a69151f4f6fd015a0d94d67524003d1e8cf47`, tests `819baa688519e8a61e5ea77f487fef70f40fd34d`, regex correction `9c82e78026a9c23e6963f3b88e0338010d7f0281`.
- Candidate CI: Biner CI run #570 / `48986022340` SUCCESS; validation step `npm run check && npm test` PASS; production deployment job SKIPPED. PR #42 remains draft/open/unmerged. Earlier run #569 was cancelled after the first candidate commit was corrected.
- Audit evidence: `docs/gate0/evidence/api-csrf-body-method-rate-limit-20261212.md`.
- Audit files updated: `docs/gate0/API_INVENTORY.md`, `docs/gate0/GATE0_DECISION.md`, `docs/gate0/QA_RELEASE_BASELINE.md`, this ledger.
- Audit commits: evidence `5612805aa00ecdd7972066937693070a43b4837c`; API inventory `b6fa55be110308283156e7f6856841e52624fdae`; Gate 0 decision `113bb3988c83c2f91353cdbd1e120db8b418cea4`; QA baseline `686ccad803daf38968d5af1998d1d35051b1ed6f`; progress ledger is committed immediately after this update.
- Result: the unbounded public MOU request parser gap is reproduced at helper level and has a candidate-only remediation with CI PASS. CSRF is not proven exploitable but explicit defense-in-depth is absent. Method handling is inconsistent. Rate limiting is limited to auth and trade-open. Auth/control-login request bodies remain unbounded. API security remains PARTIAL; Gate 0 NO-GO.
- Production impact: public/auth pages NO; production Worker NO; D1 schema/data NO; balances/ledger/rounds/settlements/users/sessions NO; zone settings NO; secrets NO; deploy NO; `rows_written=0`; `changed_db=false`.
- Blockers: auth/control-login body limits, general per-route abuse controls, explicit CSRF/origin policy, consistent 405/OPTIONS behavior, and private/no-Origin consumer ownership remain open.
- Next exact task: `G0-API-AUTH-BODY-LIMIT-063` — inspect auth/control-login payload contracts, apply route-specific safe body ceilings on a candidate branch, add runtime regression tests, and validate through PR CI. Keep main and production unchanged.


## Run 62 follow-on — G0-API-AUTH-BODY-LIMIT-063 — 2026-12-12T21:37:20+07:00 (Asia/Jakarta)

- Continued from the first incomplete API security item; authoritative ZIP and SHA remained unchanged and verified.
- Current-main route review identified all state-changing route families and confirmed the only explicit route rate limits are auth failure 8/900s and trade-open 30/User/60s. Full matrix is in `evidence/api-csrf-body-method-rate-limit-20261212.md`.
- Candidate PR #42 expanded from the public MOU-only fix to a shared streaming body limit:
  - 2.5 MiB default for all `readJson(request)` routes.
  - 8 KiB for User registration/login.
  - 8 KiB for Admin/Owner control login.
  - 700 KiB for public MOU signing.
- Candidate tests: six new auth/default-route cases added in `tests/api-request-body-limits.test.mjs`; four MOU cases remain in `tests/public-mou-body-limit.test.mjs`.
- Candidate source commit: `821bab45917575a9d9f9a58a76dd72d4009deb66`; final test commit `1fef1d38917c3df911b82f595df7c0c1a9915962`; isolated test-harness compatibility correction `c41341bcbc690658600300ec164e3048c76d086d`.
- Candidate source blob `e178e3cef06ffd663be8c81b4b781b8cb96d82a9`; 8/8 source assertions PASS. Only one direct `request.json()` remains inside the bounded helper.
- CI run #572 failed 3 isolated control-login tests because the test VM extracted the helper without the new constant. The call site was changed to literal `8 * 1024`; tests were not removed or weakened.
- CI run #573 / `48986423144` SUCCESS: `npm run check` PASS; `npm test` 380/380 PASS; production deploy job SKIPPED.
- PR #42: `https://github.com/aryaandrayugabali01-hue/bin/pull/42`, draft/open/unmerged; candidate head `c41341bcbc690658600300ec164e3048c76d086d`.
- Audit evidence updated: `docs/gate0/evidence/api-csrf-body-method-rate-limit-20261212.md`, `API_INVENTORY.md`, `GATE0_DECISION.md`, `QA_RELEASE_BASELINE.md`, this ledger.
- Production snapshot unchanged: main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; Worker v65 at 100%; D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; no production writes, `rows_written=0`, `changed_db=false`.
- Production impact: public/auth pages NO; Worker NO; D1 schema/data NO; balances/ledger/rounds/settlements/users/sessions NO; zone settings NO; deploy NO.
- Remaining blockers: no explicit CSRF/origin middleware; no general per-route rate limits; inconsistent 405/OPTIONS behavior; private/no-Origin caller ownership BELUM DIKETAHUI. Gate 0 remains NO-GO.
- Next exact task: `G0-API-RATE-LIMIT-MATRIX-064` — trace every mutation route to abuse/idempotency controls, assess edge per-path limiter compatibility with unknown private/no-Origin consumers, and keep production read-only.


## Run 62 follow-on — G0-API-RATE-LIMIT-MATRIX-064 — 2026-12-12T21:38:10+07:00 (Asia/Jakarta)

- Reviewed current-main route method/write conditions for 32 state-changing route families; evidence matrix is in `evidence/api-csrf-body-method-rate-limit-20261212.md`.
- Confirmed Worker limits only: auth failures 8/900 seconds (IP/IP+identifier/role) and trade-open 30/User/60 seconds. Selected idempotency keys prevent duplicate operations but do not impose request rates.
- Fresh Cloudflare read-only GET: zone `biner.my.id` / `14bdf0d7d8a1d0a4cc70618c347eb0d6`; `http_ratelimit` entrypoint `58adace678ac44b5a4eec8137d0220f9` has exactly one enabled leaked-credential rule (5/10s, `ip.src` + `cf.colo.id`, 10s mitigation). No general API path/method edge rule.
- No zone ruleset or settings were changed. Private/no-Origin caller ownership remains BELUM DIKETAHUI, so a broad edge rule cannot be proven compatible.
- Audit evidence: `evidence/api-csrf-body-method-rate-limit-20261212.md`; updated `API_INVENTORY.md`, `GATE0_DECISION.md`, this ledger.
- Candidate PR #42 remains draft/unmerged; final candidate head `c41341bcbc690658600300ec164e3048c76d086d`; CI #573 PASS (`npm run check`, `npm test` 380/380); deploy skipped.
- Production impact: Worker NO; zone/rulesets NO; D1 NO; balances/ledger/rounds/settlements/users/sessions NO; public/auth pages NO; `rows_written=0`; `changed_db=false`.
- Result: rate-limit matrix is evidenced; coverage remains incomplete/high risk because most mutation routes have no explicit rate limit. Gate 0 remains NO-GO.
- Next exact task: `G0-API-EXTERNAL-CONSUMERS-065` — identify all private/no-Origin/server-to-server consumers from source, provider configuration and telemetry, especially Dipay callback and Google OAuth redirect; do not change production.


## Run 65 — G0-API-EXTERNAL-CONSUMERS-065 — 2026-12-12T21:40:20+07:00 (Asia/Jakarta)

- Reopened the exact authoritative ZIP and verified SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; integrity PASS.
- Current main remains `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch `audit/gate0-v11`.
- Cloudflare Worker diagram read-only snapshot: Worker `biner`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` at 100%; custom domain `biner.my.id`; D1 binding `DB`; workers.dev enabled; no named incoming service binding or queue caller discovered. Discovery configuration coverage complete; this does not prove absence of external HTTP callers.
- Worker settings GET, secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET present. OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY, DIPAY_API_KEY, DIPAY_SANDBOX_API_KEY, DIPAY_MODE, DIPAY_FEE_BY, DIPAY_QRIS_TYPE absent. No secret values were read.
- Source mapping: Google OAuth browser redirect uses `/api/auth/google/start` and `/api/auth/google/callback`, state/nonce/PKCE and ID-token checks; redirect URI has a code fallback. Dipay outbound invoice API and inbound HMAC callback are the only explicit server-to-server provider integration in current-main source.
- Dipay keys/mode absent: mode defaults sandbox; `DIPAY_SANDBOX_API_KEY` is required for invoice creation and callback HMAC. Prior seven-day telemetry recorded two invoice attempts returning 503. Callback event count remains BELUM DIKETAHUI.
- Owner readiness: current-main Owner login returns 503 when OWNER_USERNAME/PASSWORD are absent; bootstrap requires BINER_BOOTSTRAP_KEY. Aggregate-only D1 SELECT: 4 total users, 0 active Owner, 1 active Admin, 3 active User; `owner_guard` rows=0. No PII was selected.
- D1 metadata: both queries `rowsWritten=0`; no DML/DDL; `changed_db=false`.
- Audit files: `docs/gate0/evidence/external-consumer-owner-config-20261212.md`, `API_INVENTORY.md`, `AUTH_ISOLATION_AUDIT.md`, `GATE0_DECISION.md`, this ledger.
- Audit commits: evidence `7f1f0c29c0727d64bee7dccf4451be51ede55fb8`; API inventory `425dc568b432f46045298643753ddaa45e1b46ef`; auth audit `f58f6fe02d84e040f9cecf77e2f1b741e60b39ba`; decision `068a1fc5b36b1be9251c539e8eab9b895d164794`; progress ledger committed after this update.
- Gate 0 result: API consumer map is improved; private/no-Origin callers beyond Dipay remain BELUM DIKETAHUI. Owner readiness is a critical NO-GO because no production Owner or bootstrap credential exists. Dipay legacy payment routes are unconfigured and outside the locked non-cash scope.
- Production impact: no pages, Worker, route, binding, secret, zone setting, D1 schema/data, balances, ledger, rounds, settlements, user, role or session changed; no deployment.
- Next exact task: `G0-AUTH-OWNER-BOOTSTRAP-QA-066` — validate existing bootstrap logic with synthetic QA user/key and isolated D1/mock transaction; verify one-winner guard semantics and fail-closed behavior with missing key. No production provisioning.


## Run 66 — G0-AUTH-OWNER-BOOTSTRAP-QA-066 — 2026-12-12T21:45:20+07:00 (Asia/Jakarta)

- Reopened authoritative ZIP; SHA-256 verified `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Main remains `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; production Worker v65 remains 100%; D1 `biner-db` unchanged.
- Confirmed source defect at current-main `src/index.js:1092–1093`: all `/api/owner/*` routes select `biner_owner_session`, including bootstrap. A normal registered User's `biner_session` therefore receives 401 before the bootstrap handler/key check.
- Reproduced on current main via diagnostic PR #43: synthetic missing-key and valid-key bootstrap tests both returned 401 instead of reaching 403/200. CI #574 failed for the expected reason; PR #43 closed as superseded.
- Candidate PR #40 branch `fix/gate0-owner-bootstrap-session-main-current`, head `dc72300ad274eb5380e17bd519423a365cfdc423`, fixes exact route cookie selection; adds User-only guard, atomic singleton owner_guard + role promotion + audit + Owner session creation, and guard cleanup.
- Added three synthetic runtime tests in `tests/auth-runtime.test.mjs`: missing key fail-closed; first User bootstrap succeeds and receives strict Owner session while second claimant receives 409; missing Owner credentials return 503.
- CI run #576 / `48987155970` SUCCESS: `npm run check` PASS; `npm test` 418/418 PASS.
- CI local QA D1: `npm run db:local` applied existing migrations; export restored into isolated SQLite; 19 tables, 22 migrations, 0 foreign-key violations. Production deploy job SKIPPED.
- Initial candidate run #575 failed only because the FakeD1 mock did not record the literal `OWNER_BOOTSTRAPPED` SQL action; mock was corrected and run #576 passed. No test was removed or weakened.
- Production configuration recheck: OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY absent; D1 aggregate SELECT: 0 active Owner, 1 active Admin, 3 active Users; owner_guard rows=0. This remains a separate production readiness blocker.
- Audit evidence: `docs/gate0/evidence/owner-bootstrap-session-repro-20261212.md`.
- Audit files updated: `AUTH_ISOLATION_AUDIT.md`, `API_INVENTORY.md`, `QA_RELEASE_BASELINE.md`, `GATE0_DECISION.md`, this ledger.
- Audit commits: evidence `67dcc4f0b02a435eb9462e122a48c7652240f414`; auth audit `15dd8f99c5cba53c9dae9d51737f5cd571306b87`; QA baseline `2d13bf15ae7bca6281b4d277e6da5f2096f33e0a`; API inventory `0943349bc812cf77f3903733dce87cf500097d3b`; Gate 0 decision `6ed2d423ebf70451207e8c412c32f6b2c6c3346f`; progress ledger committed after this update.
- Production impact: public/auth pages NO; Worker NO; D1 schema/data NO; user/role/session NO; balances/ledger/rounds/settlements NO; secrets/zone settings NO; deploy NO; `rows_written=0`; `changed_db=false`.
- Gate 0 remains NO-GO because current main still contains the defect and production Owner secrets/bootstrap key are absent. PR #40 is draft/unmerged and not released.
- Next exact task: `G0-AUTH-ROLE-ISOLATION-067` — synthetic A/B tests across User/Admin/Owner sessions and resource IDs for balance, rounds, logs, ledger, stats, notifications and profile; verify server-side owner enforcement; mark absent Koin resources BELUM DIKETAHUI.
