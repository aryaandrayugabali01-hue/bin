# Run 212 — live Worker/D1/public DNS revalidation and CI follow-up

**Timestamp:** 2026-12-15T17:36:12+07:00  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive:** exact hash match; ZIP integrity PASS; 64 manifest files (65 archive entries including manifest).

## 1. Current production identity

- GitHub `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Existing audit branch before this evidence: `36dea15da78d798f856b9e0ccdbd46338f172443`.
- Existing PR #102 corrected head at this point: `987ee0a5fb4cb4d12fdbd6dacf939c03134b63b6`.
- Cloudflare Worker `biner`: version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, active deployment traffic 100%; latest deployment `2026-12-15T04:30:16.168586Z`.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables plus `_cf_KV` and `sqlite_sequence`; migration count 28, latest id 28 (`0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`).

## 2. Production D1 SELECT-only snapshot

All queries were SELECT statements. Every returned query meta reported `rows_written=0` and `changed_db=false`.

- User roles: 1 ACTIVE Admin, 3 ACTIVE Members.
- `owner_guard=0`; Owner role rows = 0.
- Koin accounts = 0; Koin ledger = 0; rounds = 0; policy versions = 0; policy batches = 0; policy audit = 0; Admin operations = 0.
- `koin_policy_control` contains one singleton row with `is_paused=0`, empty reason, `updated_by=NULL`; no active version row exists.
- Legacy `wallets` rows = 18.
- Latest applied migrations are 0024–0028; 0029/0030 remain unapplied.

## 3. Worker secret names only

The current Worker secret listing contains `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.

## 4. Public DNS / HTTP smoke

- Cloudflare zone `biner.my.id` is ACTIVE and not paused.
- DNS inventory returned one TXT record and one proxied AAAA record; no A record was present in the returned record set.
- Direct `curl -L` smoke from this execution container for `/`, `/privacy`, `/terms`, `/admin/login`, `/owner/login`, `/manifest.webmanifest`, `/robots.txt`, and `/sitemap.xml` failed at name resolution (curl exit 6; HTTP 000). This is a local resolver failure and is not evidence that the domain is globally unavailable. Browser Rendering route smoke from Run 210 remains the last successful HTTP evidence; fresh live HTTP/screenshot capture remains incomplete.

## 5. PR #102 CI failure and corrective follow-up

- Corrected head `5f9aaaaf22adec60075f07b66679c25ed610ae69`, Actions #1304, failed 2 tests (357/359 passed). The log shows `FakeD1.first` did not recognize the managed-Admin lookup query, causing 500 responses in the configured Admin login tests. Full local D1 migration history passed; deploy job skipped.
- Follow-up correction on the same existing PR branch: `src/index.js` commit `987ee0a5fb4cb4d12fdbd6dacf939c03134b63b6` computes the configured-secret match first and skips the managed-account lookup when those configured credentials match. The managed-account PBKDF2 remains after atomic dual-key rate-limit admission.
- New exact-head Actions #1305 for `987ee0a5...` was running when captured. Do not claim pass until its test step completes.
- PR #102 remains OPEN and unmerged. No independent human review or reviewer request is recorded.

## 6. Decision

Gate 0 remains **NO-GO**. The current production Worker is still v89/100%; production D1 is still at migration 0028 with no Koin account/ledger/round/policy-version data and no Owner/guard. Owner secret names are absent. Public live HTTP capture is blocked by this container's DNS resolution; previous browser evidence remains historical. PR #102's corrected head requires green CI and independent human review.

## 7. Change statement

This run performed read-only Cloudflare GET/SELECT calls only. No production D1 writes, migrations, account/session/balance/ledger/round/settlement changes, secret changes, Worker deployment, public/auth page changes, or main-branch source changes occurred. PR source changes are confined to the existing PR #102 branch; this evidence is audit-only.

**Next exact task:** inspect Actions #1305 and fix any remaining tests on the same PR branch; then recheck production read-only and continue the independent human review/public visual baseline blockers.
