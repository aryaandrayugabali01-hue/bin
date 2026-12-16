# Run 243 — Worker v89 source provenance and Owner credential readiness

**Timestamp:** 2026-12-16T18:22:10+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** ZIP CRC PASS; MANIFEST 64/64 entries verified by byte length and SHA-256.  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Main:** `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`  
**Audit branch before this run:** `audit/gate0-v11` at `98fe79169fdcb0491fffcd255d6c289253e22273`.

## 1. Worker v89 provenance — resolved

Cloudflare read-only API evidence:

- Worker: `biner`, version number 89.
- Active version: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`, 100% traffic.
- Version metadata: source `wrangler`; Worker source map is `index.js.map`.
- Existing domain: `biner.my.id`.
- D1 binding: `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

The deployed source map contains nine `sourcesContent` entries. Every one of the nine files exactly matches the repository file at commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`:

| Source | Repository blob at build commit | Exact match |
|---|---|---|
| `src/public-shell.js` | `6434c250fd31318fcda08d19b8545d2073522eec` | PASS |
| `src/ui.js` | `851cf271f31aa8fbd5b17cbb80eb60ef197c5c65` | PASS |
| `src/legal-pages.js` | `83f212262ac46d6ccbe3fa48a3a26c7503663d6c` | PASS |
| `src/market-data.js` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | PASS |
| `src/static-assets-core.js` | `31d00596ac6efe372c19497bba5f297c1137196f` | PASS |
| `src/static-assets-extra.js` | `fd11281d511e001c9126ba3f2481175a97f1cb86` | PASS |
| `src/static-assets-brand.js` | `1ae4a61cbf8c526575f171e942a1ca11b60cb463` | PASS |
| `src/koin-engine.js` | `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` | PASS |
| `src/index.js` | `10ba2752bc426e1678fba64361c849df13e9471e` | PASS |

Commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` is dated `2026-12-15T04:28:49Z`; the v89 deployment was created approximately 87 seconds later. GitHub compare reports current main is 20 commits ahead and 0 behind that build commit. **Source-level provenance is now verified to commit `2b416...`; it is not an untraceable Worker build.** The deployed version is not the current main tip.

## 2. Deployed Owner code and configuration

The deployed source map's `src/index.js` exactly matches main's blob `10ba2752bc426e1678fba64361c849df13e9471e`.

- `currentUser()` reads the session/user relationship but does not enforce `owner_guard` singleton ownership.
- `POST /api/owner/bootstrap` performs the guard insert, user role promotion, and audit write as separate statements rather than one atomic batch.
- These are facts from the source mapped to active Worker v89, not merely a current-main inference.

Cloudflare GET of Worker settings and the secrets-list endpoint returned these secret binding **names** only:

- Present: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- Absent: `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`.

No secret values were requested, returned, logged, or changed.

The active main deployment workflow uses `CLOUDFLARE_API_TOKEN`, `CF_API_TOKEN`, or `CLOUDFLARE_TOKEN` for deployment. Repository code search on main returned no results for `OWNER_USERNAME`, `BINER_BOOTSTRAP_KEY`, or `wrangler secret put`. No project-approved Owner credential issuance/reset procedure is evidenced; that procedure remains **BELUM DIKETAHUI**. PR #102's candidate code requires both Owner login credentials and a 64-character hexadecimal bootstrap key before bootstrap, but this does not establish that the production bindings have been provisioned.

## 3. Production D1 — SELECT-only

Cloudflare metadata and SELECT results:

- 24 tables; 438,272 bytes.
- 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- User role counts: admin 1, user 3, owner 0.
- `owner_guard`: 0 rows.
- `koin_accounts`, `koin_ledger`, `koin_policy_versions`, `koin_policy_batches`, `koin_rounds`, `koin_policy_audit`, `koin_admin_operations`: 0 rows.
- Every D1 query reported `rows_written=0`, `changed_db=false`, `changes=0`.

## 4. Candidate remediation is not production acceptance

PR #102:

- Head: `850abb250ff2027d7bb5ce96ddd76778e28143a0`.
- State: OPEN, unmerged; base main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Candidate source adds owner_guard checks, fail-closed Owner credential/bootstrap-key checks, and atomic bootstrap/session/audit handling.
- Exact-head Actions #1365 / run `49719464329`: validation SUCCESS; `npm run check` PASS; isolated local D1 migration history PASS; `npm test` 367 pass, 0 fail, 3 TODO; deployment job SKIPPED.
- Review submissions: 0. Requested reviewers: 0. Independent human security review is not evidenced.

The three TODOs remain acceptance gaps: BATCH_QUOTA, payout range reconciliation, and stake-bound reconciliation.

## 5. Public baseline attempt

A web search for `biner.my.id` returned no relevant indexed page. Direct open of `https://biner.my.id` was inaccessible in the web tool and returned no HTTP status or screenshot. This does **not** establish that the domain is down. Public route status and screenshot baseline remain incomplete.

## 6. Decision and change boundary

Worker v89 source provenance is resolved. Owner readiness remains **NO-GO** because the deployed code lacks singleton enforcement/atomic bootstrap, Owner secret binding names and Owner/guard rows are absent, the candidate remains unmerged and unreviewed, and the approved credential issuance/reset path is unknown. Overall Gate 0 remains **NO-GO** due to these and the separate active-ZIP outcome, market, public-baseline, and release-acceptance gaps.

No public/auth source, production Worker, D1 schema/data, balance, ledger, round, settlement, user, session, or secret value was changed. No production deployment or migration occurred.
