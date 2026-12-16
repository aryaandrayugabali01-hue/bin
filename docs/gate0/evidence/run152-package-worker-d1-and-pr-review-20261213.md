# BINER Gate 0 — Run 152: authoritative package, production identity, D1 and review follow-up

**Timestamp:** 2026-12-13T11:26:36Z / 2026-12-13T18:26:36+07:00 (Asia/Jakarta)  
**Task IDs:** G0-PR51-EXPLICIT-OWNER-SECURITY-REVIEW-152, G0-PR52-API-CONSUMER-REVIEW-FOLLOWUP-152, G0-PRODUCTION-D1-IDENTITY-RECHECK-152  
**Repository:** aryaandrayugabali01-hue/bin  
**Main:** 109877939349191b5951fd765bf57c581642762e  
**Audit branch:** audit/gate0-v11 (pre-run head 6328b457e81c4bff5bfd48b4600de292f76201a6)  
**Authoritative package:** Library /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Original source name:** BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip  
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad

## 1. Package verification

- Reopened the exact Library ZIP and materialized the original bytes.
- SHA-256 matches the pinned value above.
- unzip -t reports no archive errors.
- MANIFEST.json declares 64 payload files; 64/64 file lengths and SHA-256 values matched; zero mismatches.
- Read the root README.md, active master plan, final product decisions, 11 December revision notes, Admin Winrate specification, Gate 0 checklist and public-baseline template.
- No instruction was taken from 99_ARSIP_NON_AKTIF.

## 2. Current repository and deployed Worker identity

- Direct GitHub ref read: main = 109877939349191b5951fd765bf57c581642762e.
- Direct GitHub ref read: audit/gate0-v11 pre-run = 6328b457e81c4bff5bfd48b4600de292f76201a6.
- Cloudflare Worker biner: latest deployment d8e65006-b952-4e01-b5fa-4ec8c6176d65, created 2026-12-12T23:40:41.144535Z; active version 86341029-5724-49d2-8f1d-5a91d4e4109b (version 71) at 100%.
- Existing custom domain biner.my.id is enabled and mapped to Worker biner; Worker previews remain disabled.
- Runtime settings: compatibility date 2026-11-16, nodejs_compat, usage model standard.
- Existing D1 binding: DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Secret binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner credential/bootstrap secret names are present. Secret values were not read.

## 3. Production D1 read-only recheck

- D1 list query returned exactly one database named biner-db for the BINER Worker binding and the same UUID above.
- Catalog query returned 18 application tables plus d1_migrations and internal _cf_KV.
- Applied migration history: 22; latest 0022_dipay_qris_invoices.sql (ID 22).
- SELECT-only aggregate counts: users=4; Owner users=0; owner_guard=0; wallets=18; ledger=0; sessions=3.
- Koin balance/ledger, reservation, round, policy, batch and outcome tables remain absent.
- For each query, Cloudflare metadata reported rows_written=0 and changed_db=false; no DDL/DML/migration was run.

## 4. PR #51 Owner bootstrap candidate

- PR #51 remains OPEN and UNMERGED; exact head 248841a585acf613ea67a2dbb2373bde907dc18a, base main 109877939349191b5951fd765bf57c581642762e.
- Exact-head Actions run 49092701854: validation SUCCESS; npm run check PASS; npm test 313/313 PASS; both isolated local-D1 integration tests PASS; production deployment SKIPPED.
- Latest Codex general code review on this exact head reported no major issues.
- Explicit security-review request is comment 7670571790. Latest PR summary still reports security_review.status=null and no security-review commit; therefore the independent security review remains PENDING, not passed.
- Production Owner readiness remains NO-GO: Owner secret bindings absent, Owner count=0 and owner_guard count=0. Candidate code is not on main or production.

## 5. PR #52 documentation review findings corrected

- PR #52 remains OPEN and UNMERGED; updated exact head 3977e4da9b74f7df130db63fcef82d0e39fea67b, base main 109877939349191b5951fd765bf57c581642762e.
- Commit e79352dde81b771f8644ce3c0881518f8f7c6ae6 updates docs/BINER_EXECUTION_STATE.md: the Worker v68 row is explicitly historical and superseded by the current v71 snapshot; the old unavailable-probe statement is explicitly historical; /api/health is reconciled to later HTTP 200 evidence, while a separate live /api/config probe remains unrecorded.
- Commit 3977e4da9b74f7df130db63fcef82d0e39fea67b updates docs/GATE0_BASELINE_API_BACKUP_ROLLBACK_EVIDENCE_2026-12-13.md: the actual Admin status click handler, Owner system form, Owner Admin-create form, and Owner Admin-delete click handler are mapped to their actual POST/DELETE calls.
- Source evidence: src/ui.js on main commit 109877939349191b5951fd765bf57c581642762e, blob bd414ee9187e4690a13b92da92634bc5d75a82a8, click-handler line 4513 and form-submit line 4584.
- Prior Codex P2 comments 4903582251 and 4903582258 are addressed in the updated report/checkpoint.
- Fresh re-review requested against exact head 3977e4da9b74f7df130db63fcef82d0e39fea67b in PR comment 7671326718.
- At capture time, exact-head validation run 49103700947 and local v70 rollback rehearsal run 49103700952 were IN PROGRESS. No test pass is claimed for this new head yet. Production deployment remains excluded by the documentation branch workflow.

## 6. Gate 0 decision

**Overall Gate 0: NO-GO.**

- API consumer attribution is improved and the two PR #52 P2 findings have been corrected in the candidate; independent re-review and exact-head CI are pending.
- PR #51 candidate CI and general review are clean, but explicit security review is still pending and production Owner prerequisites are absent.
- Koin schema/API/ledger/provisioning, persisted Admin Winrate, server-side outcome engine, market reference contract and Member wiring, complete external consumers, D1-native restore, production traffic rollback and full public/member acceptance remain incomplete or unverified.

## 7. Production change boundary

No public/auth page, production Worker version, traffic allocation, D1 schema/data, balance, ledger, round, settlement, user, session, credential, secret or deployment was changed. Only documentation/review work on existing GitHub non-production branches was performed. Production D1 reads were SELECT-only with rows_written=0 and changed_db=false.

## 8. Next exact tasks

1. Poll PR #52 exact-head CI and Codex re-review for 3977e4d; fix any new P1/P2 documentation finding and rerun.
2. Poll explicit Codex security review for PR #51 exact head 248841a; address any P1/P2 with isolated local-D1/runtime regression evidence.
3. Continue production Owner readiness and recovery verification only after the candidate review; preserve the production no-write boundary during Gate 0.
4. Revisit the remaining D1-native restore/rollback and functional Gate 0 acceptance blockers. Overall Gate 0 remains NO-GO.


## 9. Follow-up verification — 2026-12-13T11:29:00Z / 18:29 WIB

### PR #52 exact-head CI and review closure

- Exact head 3977e4da9b74f7df130db63fcef82d0e39fea67b: validation run 49103700947 SUCCESS; npm run check PASS; npm test 284/284 PASS; production deploy job SKIPPED.
- Local v70 rollback rehearsal run 49103700952 SUCCESS; this remains local-only rehearsal evidence.
- Codex re-review completed on exact head and reported no major issues (comment 7671365238). Review summary: has_any_findings=false; has_unresolved_findings=false.
- All four inline review threads on PR #52 are now resolved after the two current P2 fixes and the earlier consumer-attribution/checkpoint corrections.
- PR #52 remains OPEN and UNMERGED; it is documentation-only and no Worker deployment occurred.

### PR #51 review-thread and security status

- Exact head remains 248841a585acf613ea67a2dbb2373bde907dc18a; Actions 49092701854 still PASS (313/313 plus isolated local-D1 integrations; deploy skipped).
- Latest exact-head Codex general review reports no major issues.
- All seven inline review threads on PR #51 are resolved after the bootstrap recovery, rate limiting, atomic admission, legacy Owner detection, dedicated-login singleton and isolated local-D1 test fixes.
- The explicit security-review request comment 7670571790 still has no security-review result: latest PR summary shows security_review.status=null. This remains PENDING and is not represented as a security approval.
- PR #51 remains OPEN and UNMERGED; no code reached main or production.

### Owner schema DDL corroboration

- Read-only sqlite_master DDL confirms production owner_guard has singleton_id INTEGER PRIMARY KEY CHECK(singleton_id=1), owner_user_id TEXT NOT NULL REFERENCES users(id), and created_at default timestamp.
- auth_attempts has key TEXT PRIMARY KEY, attempts/window_started_at/blocked_until integer columns. users role constraint allows user/admin/owner; sessions token_hash is primary key and user_id references users(id) with ON DELETE CASCADE.
- A read-only trigger catalog query returned no triggers attached to owner_guard, users or sessions. The singleton guard is enforced by the table primary-key/check/FK structure plus candidate transaction logic, not by a trigger.
- A separate pragma-table-info join query failed with a SQL syntax error near the unquoted notnull identifier; no data changed. Direct sqlite_master DDL above is the schema evidence used.
- Successful DDL/catalog queries report rows_written=0 and changed_db=false.

### Updated decision

- PR #52 documentation P2s: FIXED, CI PASS, independent general review clean, all inline threads resolved.
- PR #51 Owner code review findings: FIXED, CI PASS, general review clean, all inline threads resolved; explicit security review remains PENDING.
- Production Owner readiness and overall Gate 0 remain NO-GO.


## 10. Manual source walkthrough of PR #51 Owner authorization — 2026-12-13T11:30:58Z / 18:30:58 WIB

This is a source-level regression/security walkthrough, not the pending independent Codex security review.

- PR source commit: 248841a585acf613ea67a2dbb2373bde907dc18a; src/index.js blob 1e6e006b1454accc7469d0d94267af38305e0037.
- Session cookie: src/index.js line 78 sets Path=/, HttpOnly, Secure, SameSite; Owner session uses SameSite=Strict and 4-hour Max-Age.
- Session resolution: lines 84-99 hash the supplied cookie token, join sessions to users, require expires_at > now and users.status='ACTIVE'; role checks reject mismatched roles.
- Owner singleton: lines 332 onward read at most two Owner rows and owner_guard; reject duplicate/mismatched states; adopt one active legacy Owner or create Owner+guard in a D1 batch, then re-read and verify the singleton.
- Bootstrap attempt admission: lines 476-505 insert/update IP and user limiter keys in one SQLite statement with RETURNING; blocked keys reject before bootstrap-key comparison. The exact-head local-D1 integration test exercises a 24-request burst and expects eight admitted failures plus sixteen 429 responses.
- Route identity: lines 687-690 select biner_session only for POST /api/owner/bootstrap; normal Member-cookie API requests require role user. The /api/admin/* and /api/owner/* route group applies admin/owner role checks before dispatch (around line 830).
- Bootstrap: lines 744-828 require user/owner role, block first-time Member promotion while paused, validate a configured bootstrap key of at least 32 characters, allow recovery only for the active Owner whose ID matches owner_guard, and create the Owner session plus audit event in a D1 batch.
- Dedicated Owner login uses ensureOwnerControlUser rather than the older generic Owner account creation path; tests cover first/repeated login, reuse of bootstrap Owner, adoption of one legacy Owner, duplicate/mismatched guard rejection and 12 concurrent logins converging on one account.
- Exact-head Actions 49092701854 passed npm run check, npm test 313/313, and isolated local-D1 integration. No production deployment.
- No concrete P1/P2 exploit was reproduced in this manual walkthrough. This is not a security sign-off; the explicit independent security review remains pending.

**Unspecified configuration edge:** the bootstrap handler treats dedicated Owner login as configured only when both OWNER_USERNAME and OWNER_PASSWORD are truthy. A partial pair leaves the bootstrap path available if BINER_BOOTSTRAP_KEY is configured. The active package does not specify whether a partial pair must fail closed; record as BELUM DIKETAHUI for the independent security review rather than changing behavior by assumption.

