# Run 220 — read-only identity, D1, Owner security and release recheck

**Timestamp:** 2026-12-15T22:28:56+07:00 (Asia/Jakarta)  
**Reference package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** archive SHA verified; manifest **64/64 files** matched both byte length and SHA-256.  
**Mode:** read-only production inspection; isolated CI evidence only.

## 1. Baseline identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main` HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch: `audit/gate0-v11`.
- Worker: `biner`, version **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Current deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`, **100%** traffic.
- Domain: `biner.my.id`.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare Worker architecture scan confirmed the custom domain, D1 binding and scheduled trigger. No resource configuration was changed.

## 2. Production D1 read-only evidence

- Applied migrations: **28**, latest `0028_winrate_multiplier_contract.sql`; migrations 0029/0030 are not applied.
- Direct catalog: 24 application tables, plus Cloudflare's internal `_cf_KV` and SQLite's `sqlite_sequence`.
- Aggregate counts: users 4; Owner 0; `owner_guard` 0; legacy `wallets` rows 18; Koin accounts 0; Koin admin operations 0; Koin ledger 0; policy versions 0; policy-control singleton rows 1; policy audit 0; policy batches 0; Koin rounds 0.
- The policy-control row is unpaused, but no effective Global policy version exists.
- All D1 statements in this run were SELECT-only. D1 metadata reports `rows_written=0`; `changed_db=false`.

### Trigger-level contract evidence

- `koin_policy_config_only_winrate` rejects Global policy inserts unless distribution is `PROBABILITY` and batch size is null; Per User policy rows must have null distribution and batch size.
- `koin_round_probability_only` rejects round inserts unless distribution is `PROBABILITY` and both batch fields are null. It also validates a total multiplier snapshot of 1.85x–1.95x.
- The table CHECK constraints still contain legacy `BATCH_QUOTA` branches, while active triggers reject them. This is a schema/trigger compatibility mismatch, not evidence that batch mode is operational.
- Settlement and reservation triggers exist, but production has no Koin accounts, rounds or ledger entries to prove live transaction acceptance.

## 3. Owner security PR #102

- PR: https://github.com/aryaandrayugabali01-hue/bin/pull/102
- Exact head: `e5d20905b4afb343ba25251f740536b5328be3a2`; base/main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- State: **OPEN, unmerged**, mergeable; no review submissions and no requested reviewers.
- Exact-head Actions #1320 / run `49572372514`: **SUCCESS**. Source packing, full 30-migration isolated local D1 application, `npm run check`, and `npm test` passed; test count **364/364**. Production deploy job was **SKIPPED**.
- Inspected source: `currentUser` binds Owner sessions to the exact singleton `owner_guard` row and exactly one Owner identity; control login returns `OWNER_BOOTSTRAP_REQUIRED` when the first Owner has not been initialized; Member-session bootstrap requires the configured 256-bit bootstrap key and batches guard claim, role promotion, session issuance and audit.
- Wrangler/D1 integration tests cover atomic rollback when audit fails, first-time Owner login rejection, duplicate Owner conflict, bootstrap/recovery, cross-origin and same-site sibling-origin CSRF rejection, missing-Origin rejection, same-origin metadata acceptance, and concurrent IP/identifier rate limiting.
- The candidate passed CI but has not been independently reviewed by a human and is not deployed. Static review in this run is not a substitute for that review.

## 4. Product-contract discrepancy

The supplied 11 December ZIP specifies both `PROBABILITY` and `BATCH_QUOTA`, with winning profit factor 0.89–0.95 (total return 1.89x–1.95x). The current repository also contains a dated 15 December BOS amendment that removes `BATCH_QUOTA` and sets total multiplier 1.85x–1.95x. The live D1 triggers enforce the latter. The latest run instruction names the ZIP as the sole authority, so the mismatch is recorded as a critical Gate 0 blocker; no runtime or schema changes were made.

## 5. Public baseline and recovery

- Last recorded Run 219 public smoke: 12 HTML routes HTTP 200; `robots.txt` 200; `manifest.webmanifest` 200; `/favicon.svg` 301 to `/brand/biner-favicon.webp` 200; `sitemap.xml` 404.
- Existing matched mobile screenshots cover Home, Privacy, Terms, Login, Register and Owner Login at 390×844. Historical same-viewport pixel-diff and positive MOU acceptance remain incomplete.
- This run's direct web retrieval attempts for the public domain and API endpoints returned tool-level “not accessible” errors, not HTTP responses. No current HTTP status or outage is inferred.
- D1 Time Travel current bookmark is available: `00000376-00000000-00005142-c016e60f32a86c144ff5565877e7061e`.
- Worker versions 89, 88 and 87 are listed in Cloudflare. Version availability is not a rollback drill. The production snapshot export/restore workflow remains manual and was not dispatched; no production export or restore was performed.

## 6. Change boundary and decision

- Public pages/source: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1/schema/data: unchanged.
- Balances, ledger, rounds, settlements, users, sessions and secrets: unchanged.
- No deployment, migration, provisioning, DDL or DML was executed.

**Gate 0: NO-GO.** Remaining critical items include independent human review of PR #102, public baseline completion and pixel-diff, authorized isolated restore verification, complete market-reference acceptance, and reconciliation of the ZIP against the dated 15 December product amendment.
