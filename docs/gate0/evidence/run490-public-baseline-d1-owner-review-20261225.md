# Run 490 — Public Baseline Retry, Production D1, and Owner Review Recheck

- Timestamp: 2026-12-25T06:25:54.379+07:00 (2026-12-24T23:25:54.379Z).
- Mode: production read-only Cloudflare architecture and D1 SELECT; GitHub source/review inspection; documentation-only update on existing audit branch.
- Authority package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; size 7,873,015 bytes; 65 entries; `unzip -t` PASS.
- Repository main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch pre-run HEAD: `40ec21fdb92d1581411c24cef7974081bfb44ebe`.
- Cloudflare Worker architecture GET: fetched `2026-12-24T23:23:05.516Z`; Worker `biner`, active version 89 at 100% traffic; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. The architecture diagram also reports `workers.dev` enabled.

## Public baseline capture

A fresh Cloudflare Browser Rendering screenshot POST for `https://biner.my.id/`, viewport 390×844, DPR 1, full-page PNG, returned HTTP 429 / error 2001, Ray ID `a6f35a68f944e1eb-ORD`, with `Retry-After: 2200` seconds. No screenshot was produced. This is a Browser Rendering API rate limit, not evidence of origin downtime. The route's HTTP status remains BELUM DIKETAHUI from this capture attempt. Existing screenshot artifacts and hashes remain unchanged. Do not retry before the 2,200-second window expires; the next scheduled run is after that window.

## Production D1 read-only snapshot

Cloudflare D1 Studio enumerated 24 application tables and ran one SELECT-only parity query against `biner-db`:

- Latest applied migration: `0028_winrate_multiplier_contract.sql`.
- Owner rows: 0; `owner_guard` rows: 0.
- `admin_user_assignments` table: absent.
- `users.auth_epoch` and `sessions.auth_epoch`: absent.
- Koin account, ledger, round and policy-version rows: all 0.
- Query metadata: `rows_written=0`; no DDL/DML/migration; `changed_db=false`.

## Owner/Admin candidate and review state

PR #170 is still OPEN and Draft, base main `242fe22363af465aa926dbb27acfd1e89f68d711`, head `871f5634118a59d36845db4f1bd9db47b892d93f`. Exact-head Biner CI run `51670111299` / workflow #3066 is SUCCESS (426/426 as recorded in Run 489 evidence); deployment was not requested. GitHub review submissions: 0; inline review threads: 0. Independent human security review remains outstanding; CI is not a substitute.

Candidate source inspected:
- `src/index.js` blob `ae55a2932a2af4e99e5cb391451b5c9e8b09064f`: schema capability probe and session/role gates at lines 83–153; Owner bootstrap dispatch/schema gate at lines 920–943; Admin claim/status routes around lines 1142–1175.
- `src/admin-member-assignment.js` blob `e4f017634ef3ab02636830cec68c31334ea61197`: assignment claim uses the server-authenticated Admin ID, session auth epoch, and atomic assignment/audit batch.
- Migration 0035 blob `061cfff83ca13d0d7cd4a6cffd419debf5dc4afc`; migration 0039 blob `ceb71b2ae8fe001f963004f9e98388ff211d12a2`; migration 0040 blob `6ddb4b47518aed8ad33b1ec4c642e941a7b1b29a`.
- These are QA candidate artifacts only. Production v89/D1 0028 do not contain the required Owner/auth_epoch/assignment parity.

## Gate 0 decision

- Baseline identity snapshot: PASS for this run.
- Public baseline: PARTIAL / NO-GO because the current screenshot request was rate-limited and visual comparison remains incomplete.
- Auth/Owner and production DB parity: NO-GO.
- Candidate CI: PASS; independent security review and production acceptance: outstanding.
- Overall Gate 0: **NO-GO**.

## Change boundary

No public page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, Owner record, binding, secret, domain or traffic was changed. D1 was SELECT-only; `rows_written=0`; `changed_db=false`. Only Gate 0 documentation on `audit/gate0-v11` is being updated. No production deployment or migration was run.

**Next exact task:** `G0-491-PUBLIC-BASELINE-SCREENSHOT-HASH-001` — retry the same-viewport public screenshot capture after the 2,200-second Browser Rendering limit has expired; if still rate-limited, continue with independent QA/rollback evidence without repeating the blocked request.
