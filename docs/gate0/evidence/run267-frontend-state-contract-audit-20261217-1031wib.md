
# Run 267 — frontend route/state acceptance and live D1 contract evidence

Task ID: G0-RUN267-FRONTEND-ROUTE-STATE-ACCEPTANCE-AND-OWNER-PR-REVIEW-READINESS
Timestamp: 2026-12-17T10:31:26+07:00 (Asia/Jakarta)
Authoritative package: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad — MATCH
Integrity: ZIP CRC PASS; manifest payload verification 64/64 PASS.

## Package/artboards
Reopened the exact package and reread README, master plan, final product decisions, 11 December revision, Admin Winrate specification, WBS, data/API contract, interaction flow and QA acceptance. Actual image directories confirm 9 Member screens, 14 derived states, 3 Admin Winrate screens. All 26 PNGs exist; Member/state files are 780×1688 and Admin files 1648×1024. Active ZIP does not specify initial Global percentage or hard stake min/max.

## Identity/source
Main f7a23ff8dc5549f6980c213ff5fb69225a1ca797; audit/gate0-v11 at start 504e6cab4e51aa93d9f08789c427f7742ef7b9fd. Worker biner v89, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic, ETag 5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6. Run 265 source-map evidence matched 9/9 modules to commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f. Current-main ui.js and koin-engine.js differ from v89; index.js is byte-identical. Main branch is unprotected. D1 binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, 28 migrations through 0028. Main 0029/0030 are unapplied.

## D1 read-only
Aggregate counts: wallets 18, legacy ledger 0, deposits/withdrawals/exchange/idempotency/notifications 0; Koin accounts/admin operations/ledger/policy versions/batches/audit/rounds 0; Owner 0, Admin 1, Member 3, owner_guard 0, sessions 3. Global pause row is_paused=0. Koin accounts materialize available/reserved cents; Koin ledger stores integer-cent deltas/after-balances. Production koin_rounds still allows only legacy .vxc symbols and payout 85–95 / 1.85x–1.95x. BATCH_QUOTA is rejected by a production trigger. Latest migration is 0028; 0030 canonical symbol migration is not applied. Time Travel bookmark exists; no restore.

All successful SQL queries were SELECT-only; rows_written=0; changed_db=false.

## Frontend/API
Nine current-main internal SPA builders exist, but routes 03/05/06 are not exposed by Koin navigation. Bottom nav order is Home/Arena/Log/Profil instead of Beranda/Log/Arena/Profil; detail routes highlight Log. States 18 and 19 have no dedicated detail views; 14, 15, 20 and 22 are partial. Preview uses one sheet and one POST only on final confirmation, but direction is not reset when reopening PRATINJAU and Batal remains visible while busy. Top Up is a disabled placeholder with no payment API/mutation. Admin Global/Per User share one tab; Audit uses generic API, not Koin audit. Market feed/timeframes are absent.

Member Koin endpoints are session-owned. Admin Koin endpoints expose overview, policy, pause, provisioning, audit and batch read. No batch write endpoint exists. Legacy financial API routes return 410. Worker v89 still uses older Koin engine source; current-main API inventory is not production proof.

## Owner/QA
Current main Owner bootstrap still routes /api/owner/bootstrap through biner_owner_session; currentUser does not enforce owner_guard. Active v89 lacks Owner secret bindings. PR #102 CI #1484 passed but has zero reviews and is not deployed. PR #103 CI #1348 passed, remains draft/unreviewed/unmerged. Main CI #1293 passed with deploy skipped. Local npm run check/npm test were not run because no repository checkout exists in the runtime. Public baseline remains Run 265; current web-open/curl attempts did not produce an origin response. No new HTTP status is inferred.

## Change boundary
Only audit documentation is being written to audit/gate0-v11. No source, public/auth page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, session or secret changed. No migration, DML, DDL, restore or deployment occurred.

**Gate 0 remains NO-GO.**
Next exact task: G0-RUN268-OWNER-BOOTSTRAP-PR-REVIEW-AND-KOIN-SCHEMA-LOCAL-ACCEPTANCE.
