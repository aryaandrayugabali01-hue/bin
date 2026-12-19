# G0-RUN270 — Production D1 snapshot export and deployed Worker source provenance

**Task ID:** G0-RUN270-PRODUCTION-SNAPSHOT-EXPORT-AND-WORKER-SOURCE-PROVENANCE  
**Timestamp:** 2026-12-17T13:27:05+07:00 (Asia/Jakarta)  
**Decision:** GATE 0 NO-GO  
**Mode:** production read-only inspection/export + isolated QA only

## 1. Authoritative package

- File: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Expected and actual SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- `unzip -t`: PASS.
- Active package manifest: 64/64 payload files verified by SHA-256 and byte length.
- Active ZIP explicitly retains `PROBABILITY` and `BATCH_QUOTA` (README.md, line 172; `00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`, lines 40–53). The exact nominal stake minimum/maximum remain BELUM DIKETAHUI in `04_DATA_DAN_API/04_KONTRAK_DATA_DAN_INVARIANT.md`, line 101.

## 2. Repository and production identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Existing audit branch before this run: `audit/gate0-v11` at `6670d6cd4cd5bb83273629d627f9c42ec6d60c48`.
- Worker: `biner`, version **89**, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Version metadata: created `2026-12-15T04:30:15.055542Z`, source `wrangler`, last deployed from `wrangler`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker version metadata bindings list D1 `DB` and secret names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present in version 89 metadata. No secret values were read.

## 3. Deployed Worker source provenance

The Cloudflare deployed script was read without modifying it. Its source map contains nine embedded source modules. Per-file SHA-256 was computed from the deployed source-map content and compared with the exact GitHub file content at commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` and current `main` `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.

| Deployed source module | Deployed SHA-256 | Match commit 2b416 | Match current main |
|---|---|---:|---:|
| `src/public-shell.js` | `6bce816f8e8e89dddfa1e364c4555e302ebbc57e84c77d328812807b4580b3dc` | YES | YES |
| `src/ui.js` | `a0caf5218af84c013db043abb1c751a23fc037789f2fd0542edabccf8d312e41` | YES | NO |
| `src/legal-pages.js` | `182fcdeaa4c6a406833c7934aa86c7b26de219aa50a9c967678afcc301e13fa9` | YES | YES |
| `src/market-data.js` | `dbc4c28261631fda1a93ac6fb58d2c1f27a64cd1ffbe45ccd3cfe423671e838c` | YES | YES |
| `src/static-assets-core.js` | `b27908a2a97d6a66e5c981a3b32b206a6d1a3bc22fa74e0113cb409e2aa7db92` | YES | YES |
| `src/static-assets-extra.js` | `6539d5b83e3be13bc8436f4aa229d72b568f3a5177c0f607d08236954d73b9cf` | YES | YES |
| `src/static-assets-brand.js` | `a941a1461c7cd310a296fbc4d0d5805eda4d3b453bdc92f20424913516ead9dd` | YES | YES |
| `src/koin-engine.js` | `9b95404287d9ee2d05014cb500f4bd05b1ac3044670bd1320c84ed85c7caeca6` | YES | NO |
| `src/index.js` | `364ef8680c91e1c89856bdfa8a794de00640525d49f227eac60dac0464fc278e` | YES | YES |

**Result:** deployed Worker v89 source is an exact 9/9 source-content match for commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. It matches current main on 7/9 modules; only `src/ui.js` and `src/koin-engine.js` differ. Production source provenance is now established; deployment drift from current main is confirmed, not inferred. The deployed bundle contains Owner binding-name references, but version 89 binding metadata does not include the corresponding Owner secret bindings.

The deployed `src/koin-engine.js` at commit 2b416 also resolves `distributionMode: 'PROBABILITY'` and rejects `distributionMode`, `mode`, and `batchSize` in policy writes. This is not compliant with the active ZIP's BATCH_QUOTA contract.

## 4. Fresh production D1 read-only snapshot

D1 Studio catalog returned 24 tables, including the Koin tables. This corrects older wording that could be read as saying the Koin tables themselves are absent: **the Koin schema tables exist; the operational rows are empty**.

- Applied migration count: 28.
- Latest applied migration: `0028_winrate_multiplier_contract.sql`, recorded at `2026-12-15 04:30:11`.
- Migrations 0029 and 0030 are not applied.
- Row counts: `koin_accounts=0`, `koin_ledger=0`, `koin_rounds=0`, `koin_policy_versions=0`, `koin_policy_batches=0`, `koin_admin_operations=0`, `koin_policy_audit=0`, `owner_guard=0`.
- User role counts: Owner users = 0; ACTIVE Admin users = 1. Legacy `wallets` rows = 18.
- `koin_policy_control` has its singleton row with `is_paused=0`.
- Read-only `sqlite_master` inspection shows `koin_rounds.symbol` still allows only legacy `.vxc` symbols. `koin_policy_config_only_winrate` and `koin_round_probability_only` triggers reject BATCH_QUOTA. Settlement constraints allow profit factor 85–95, below the active ZIP minimum of 89.
- Every D1 Studio query in this run was SELECT-only and reported `rowsWritten=0`; no DML/DDL/migration was sent. `changed_db=false` by operation scope.

## 5. Production snapshot export and restore attempt

Existing workflow: `.github/workflows/biner-gate0-production-restore.yml`. It is `workflow_dispatch` only; its intended flow exports production read-only, restores into isolated local D1, applies current-main migrations locally, checks SQLite integrity and foreign keys, then runs the current test suite.

- Prior workflow run #4, run ID `49457544219`, failed before export. Job log shows `CLOUDFLARE_API_TOKEN` was empty and `test -n "$CLOUDFLARE_API_TOKEN"` exited 1. The restore and local migration steps were skipped.
- The connected GitHub tool surface exposes workflow rerun, but no workflow-dispatch action. Rerunning the failed job would not supply the missing token.
- A direct Cloudflare D1 export API request was issued read-only. Polling completed successfully. Export filename: `25ca82bc-ff0a-48ef-8a53-71cfa9832485-00000383-00000000-00005144-4cf691cebb86780a48c744a8505d7381.sql`; bookmark: `00000383-00000000-00005144-4cf691cebb86780a48c744a8505d7381`.
- The signed R2 download URL was not persisted. Download was blocked because the container download utility requires a web-openable URL, the web reader cannot access this signed R2 URL, and the container has no external DNS. No local SQL snapshot was obtained.
- Therefore no snapshot SHA-256, isolated production-snapshot restore, SQLite integrity check, foreign-key check, or restored 0028→0030 migration drill is claimed.

## 6. Active contract and PR status

- Active ZIP requires BATCH_QUOTA; current main and deployed Worker source reject it.
- Active ZIP requires winning profit factor 0.89–0.95; production schema permits 0.85–0.95.
- Active ZIP marks exact nominal stake bounds BELUM DIKETAHUI; migration 0030 hard-codes 100.00–100,000.00 Koin.
- `tests/koin-engine.test.mjs` lines 275–281 explicitly asserts that BATCH_QUOTA is retired, conflicting with the active ZIP.
- Diagnostic PR #104 remains OPEN/DRAFT, head `9b8b83808e182ee507dd95ea371c1358f91f928a`, base main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. Actions #1510 / run `49984332832` passed 348/348; this is isolated migration diagnostic coverage, not a production snapshot restore.
- Owner security PR #102 remains OPEN/unmerged at head `7390f5c539a491c852227a475b2b623372671511`; review submissions = 0 and review threads = 0.

## 7. Change boundary and decision

- Public/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Balances, ledger, rounds, settlements, users, sessions: unchanged.
- Secrets: no values read or written.
- No production migration, DDL, DML, provisioning, or deployment occurred.
- Gate 0 remains **NO-GO**. Identity and Worker source provenance are evidenced; production snapshot restore, Owner readiness/review, public visual baseline, current-main/Worker parity, and active product-contract compliance remain open.

**Next exact task:** `G0-RUN271-PUBLIC-BASELINE-FRESH-ROUTE-AND-SAME-VIEWPORT-CAPTURE`. Continue the independent public-route/visual baseline work while the snapshot download/dispatch access blocker is recorded; do not infer a successful restore.
