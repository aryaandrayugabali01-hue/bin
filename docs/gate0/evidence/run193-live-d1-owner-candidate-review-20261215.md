# Run 193 — live Worker/D1 identity, Owner candidate review, and CSRF regression expansion

**Timestamp:** 2026-12-15T03:53:44+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive:** `unzip -t` PASS; no corrupt entries. `MANIFEST.json`: 64/64 file sizes and SHA-256 hashes verified.  
**Mode:** production control-plane and D1 SELECT-only inspection; isolated candidate test changes only.

## 1. Current production identity

| Item | Verified value |
|---|---|
| Repository main | `38c5998dcdb11eb49f3b150d4f19836ef637239c` |
| Audit branch before this report | `audit/gate0-v11` at `c3c4d9dd01ed8a68899d86661f920e2ac8ab1854` |
| Worker | `biner`, active version **79** |
| Active Worker version ID | `ddf1b80c-c201-4ddb-96a9-48b17369c575` |
| Deployment | `d730e6c5-9e88-417b-8e7e-4ebe62c88412`, 100% traffic |
| Deployment created | `2026-12-14T18:08:22.110488Z` |
| Domain | `https://biner.my.id` |
| D1 binding | `DB` |
| D1 database | `biner-db` |
| D1 UUID | `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| D1 size | 319,488 bytes |
| Cloudflare D1 metadata table count | 19 |

Live Worker version bindings show only the existing Admin and Google secret names plus D1 `DB`; `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.

## 2. Fresh production D1 SELECT-only snapshot

Applied migration history: 22 rows, IDs 1–22, latest `0022_dipay_qris_invoices.sql` at `2026-12-09 03:28:10`.

Aggregate counts only; no user names, emails, phone numbers, tokens, or balance values were selected:

| Query | Result |
|---|---:|
| Users | 1 ACTIVE Admin, 3 ACTIVE Member |
| Owner users | 0 |
| `owner_guard` | 0 |
| `wallets` | 18 |
| `ledger` | 0 |
| `positions` | 0 |
| `deposit_requests` | 0 |
| `withdrawal_requests` | 0 |
| `exchange_trades` | 0 |
| `user_notifications` | 0 |
| `idempotency_requests` | 0 |
| `audit_logs` | 10 |

SQLite catalog inspection found the legacy application schema plus `d1_migrations` and Cloudflare internal `_cf_KV`. No Koin account/balance, round, reservation, settlement, Winrate policy, policy snapshot, or batch-quota table exists. The legacy `wallets` and `ledger` are not evidence of the Koin accounting model.

Every successful production D1 statement was SELECT-only. Each query reported `rows_written=0`, `changes=0`, and `changed_db=false`; size remained 319,488 bytes.

## 3. Owner candidate PR #62 — exact-head recheck

- PR: https://github.com/aryaandrayugabali01-hue/bin/pull/62
- State: OPEN, DRAFT, unmerged; mergeable=true.
- Current candidate branch: `fix/gate0-owner-guard-main-20261214`.
- Candidate head before this run's test addition: `975780141216958e7716185d0fee2cca2fc87d17`.
- Compare against current main: 32 commits ahead, 0 behind; merge base equals current main; four candidate-only files (`src/index.js`, `tests/audit-context.test.mjs`, `tests/auth-runtime.test.mjs`, `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`).
- Submitted review records: 0. No independent security review is evidenced.
- Exact-head Actions run `49389740742`: validation SUCCESS; `npm run source:pack` PASS; `npm run check && npm test` PASS; 319/319 tests, 0 failures, 0 skipped; Wrangler local D1 integration subtest 133 PASS; production Worker deployment job SKIPPED.

### Static source review

Current main still has two source-proven Owner defects:
1. Owner session resolution does not bind the session's user ID to `owner_guard(singleton_id=1)`.
2. The generic `/api/owner/*` cookie selection requires an Owner cookie for `POST /api/owner/bootstrap`, while first-time bootstrap is intended for an authenticated Member.

The candidate adds the Owner guard predicate, selects the Member cookie for first-time bootstrap and Owner cookie for guarded recovery, batches guard/promotion/session/audit/session revocation, adds atomic dual IP+Member rate limiting, rejects mismatched Origin and cross-site unsafe requests, and fails closed for malformed/partial Owner secret configuration.

This is a source/CI review by this execution, not an independent human security approval. PR #62 remains draft and must not be treated as approved for production.

## 4. Concrete test improvement committed to candidate branch

Updated only `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` on the existing candidate branch:

- Commit: `2c8a8e94b05ae09ff9dbed7bcbb685fc77d78a8d`.
- Added a real Wrangler Worker + isolated local D1 regression for the original same-site sibling-origin CSRF shape: `PATCH /api/profile`, `Origin: https://sibling.biner.my.id`, `Sec-Fetch-Site: same-site`, `Content-Type: text/plain`.
- Asserted HTTP 403 / `CROSS_ORIGIN_FORBIDDEN` and that Member B's profile remains unchanged.
- Added a separate no-Origin server-request compatibility check and verified that the local synthetic profile mutation succeeds.
- This change is test-only; no runtime source, migration, production Worker, or production D1 was changed.

The previous exact-head CI run is 319/319 PASS. The new commit's exact-head CI had not appeared in the workflow-run query at capture time; re-check before treating the new regression as passed. A local `git clone` attempt could not resolve `github.com` in this runtime, so local npm execution was unavailable; GitHub Actions remains the authoritative executable test environment.

## 5. Gate 0 decision

**NO-GO remains.** The fresh identity/D1 evidence is current, but production Owner readiness is absent, PR #62 has no independent review, Koin schema/API/ledger/outcome/Admin Winrate are absent from production, Market Reference does not meet the final contract, complete A/B isolation is not proven for all required resources, and production backup/restore/Worker rollback acceptance remains incomplete.

## 6. Change boundary

- Public pages/auth pages: unchanged.
- Production Worker: unchanged; still v79 at 100%.
- Production D1: unchanged; SELECT-only.
- Balances, ledger, rounds, settlements, users, sessions, secrets: unchanged.
- Candidate branch: one test-only commit `2c8a8e94b05ae09ff9dbed7bcbb685fc77d78a8d`.
- Audit branch: this report and linked Gate 0 evidence only; no deployment.

## Run 193 CI closeout — same-site sibling-origin regression PASS

- Candidate branch exact head: `2c8a8e94b05ae09ff9dbed7bcbb685fc77d78a8d`.
- Compare current main `38c5998dcdb11eb49f3b150d4f19836ef637239c` → candidate: 33 commits ahead, 0 behind; merge base is current main; four candidate-only files.
- GitHub Actions run `49391033123`: validation SUCCESS; `npm run source:pack` PASS; `npm run check && npm test` PASS; 319/319 tests, 0 failures, 0 skipped. Wrangler local D1 integration subtest 133 PASS, including the newly added same-site sibling-origin/text/plain rejection, unchanged Member B profile, and no-Origin server-request compatibility assertions.
- Existing Worker deployment job SKIPPED. PR #62 remains OPEN/DRAFT/unmerged with zero submitted review records.
- The new regression is now verified in CI. It remains candidate-only; no production source, Worker, D1, Owner user/session, or secret changed.
