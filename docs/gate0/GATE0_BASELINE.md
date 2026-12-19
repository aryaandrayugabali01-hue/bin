## Run 329 — identity and live production refresh (2026-12-19T10:31:28+07:00)

- Exact Library ZIP reopened; SHA-256 matches `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS; manifest 64/64 PASS.
- Current main/base SHA `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; existing audit branch `audit/gate0-v11`.
- Production Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Domain `biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; applied migration head 0028.
- Product PR #127 exact-head CI #50433956503: 419/419 PASS; PR #128 exact-head CI #50436204059: 412/412 PASS; both deploy jobs SKIPPED.
- Mode: production read-only SELECT/control-plane inspection + audit-branch documentation. No production data/resource mutation.

Evidence: `evidence/run329-live-authority-ci-d1-reconciliation-20261219-1031wib.md`.

---

## Run 327 — current baseline refresh (2026-12-19T09:29:14+07:00)

- Authoritative Library ZIP reopened: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 exact match `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64 hashes and sizes PASS.
- Repository `aryaandrayugabali01-hue/bin`; main HEAD `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; audit branch prior head `059a355732abe7809481a0ea97cfc550339310a4`.
- Production Worker `biner`, version 89 / ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain `https://biner.my.id`; D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration head 0028.
- Production counts: users=5; owner_guard=0; Koin accounts/Admin operations/ledger/rounds/policy versions/policy audit=0.
- All production D1 reads were SELECT/catalog only; rows_written=0; changed_db=false.
- No production/public/auth resource changed.

---

## Run 304 — current identity refresh (2026-12-18T14:37:49Z)

- Authoritative ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — archive PASS, manifest 64/64 PASS.
- Current main: `ab4c068338c2aa26f6c3dc43237b832b1d53afc3`.
- Worker `biner`: v89, 100% traffic; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, deployed `2026-12-15T04:30:16.168586Z`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 applied migrations: 28, last `0028_winrate_multiplier_contract.sql`.
- Production SQL was SELECT-only. Every query reported `rows_written=0`, `changed_db=false`.
- Owner=0, owner_guard=0; Koin accounts/ledger/rounds/policies/batches/admin operations all 0. Legacy wallets=18.
- Worker version and production resources were not changed. Worker source-to-main commit provenance remains BELUM DIKETAHUI.

Full evidence: [Run 304 reconciliation](evidence/run304-current-main-production-reconciliation-20261218.md).

---

## Run 282 — active Worker content verification

Read-only Cloudflare script content inspection of active Worker v89 confirms it is not contract-conformant with current main/ZIP: no `requireKoinAdminUser`, no `BATCH_QUOTA`, no canonical `XAU/USD`, payout floor 85%, total multiplier floor 1.85x. Active Koin Member screens still use legacy `.vxc` symbols and preview-only confirmation. Worker source-to-main commit mapping remains BELUM DIKETAHUI. No script update or deployment was performed.

---

## Run 282 — current identity refresh

- Main HEAD: `f607eaa68c7bcf7e2b266293aecc54da3ea5e10f`; audit branch prior HEAD: `dd539f47f6bc602ede2a0b850c015f6040aa7b53`.
- Worker `biner`: version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`), deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; deployed 2026-12-15T04:30:16.168586Z.
- Domain `biner.my.id`; D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Owner secret names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` absent from active Worker bindings; no values read. Worker source-to-main commit mapping remains BELUM DIKETAHUI.
- Exact ZIP SHA and 64/64 manifest hashes PASS; details: `evidence/run282-live-package-worker-d1-pr-restore-20261218-0123wib.md`.

---

## Run 277 — live baseline identity refresh

- Timestamp: 2026-12-17T20:25:54+07:00 (Asia/Jakarta). Exact active ZIP reopened; SHA-256 MATCH; ZIP CRC PASS; MANIFEST 64/64 hashes and sizes PASS.
- Main HEAD: `52880de973c59bb2e2f6832b79fca4edd250e80f`. Audit branch HEAD at run start: `d72de8449bd956dbcc89260f41c166894b9e6aa3`.
- Worker `biner`: active version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`), deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Existing domain `biner.my.id`; D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Active version binding names omit `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`. No values were read.
- Production D1 has 28 applied migrations through 0028; Koin operational tables are empty. All D1 inspection was SELECT-only (`rows_written=0`).
- Detailed production/source drift and PR #106 evidence: `evidence/run277-live-revalidation-20261217-2025wib.md`.

---

## Run 11 live baseline refresh — 2026-12-12T00:35:34.387+07:00

- Authoritative package reopened: Library /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; internal package name BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. unzip -t passed. MANIFEST.json declares 64 payload files; all 64 file sizes and SHA-256 hashes verified against the manifest (64/64, zero mismatches).
- Current GitHub main: 1f05f2d08072441ac14f5890cfcab4c39efcd66b (documentation-only checkpoint). Current audit branch immediately before this report refresh: 8dc7ee2b8caae80ac50ac66e5d99534c4fba6b7f; compare reports 421 commits ahead / 2 behind, merge base db34a2608b48de7ac52a9d8d8c442a1dfd12feb1. Compared paths remain confined to docs/gate0/** and audit evidence.
- Deployed Worker biner: version 65, version ID 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5, deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, traffic 100%. Cloudflare architecture read at 2026-12-11T17:32:41.052Z (2026-12-12T00:32:41.052+07:00). Existing domain and D1 binding unchanged.
- D1 binding DB to biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Fresh D1 Studio inventory: 19 tables (18 application tables plus d1_migrations); read-only migration query confirms 22 applied migrations, latest 0022_dipay_qris_invoices.sql at 2026-12-09 03:28:10. The 19-table inventory contains no Koin wallet, Koin ledger, round, policy or batch tables. SELECT result metadata: rowsRead=5, rowsWritten=0; no schema/data mutation.
- Fresh public evidence: Worker v65 root screenshot at 390×844 CSS px, DPR 1, Chrome 152, JPEG quality 60, 42,197 bytes; SHA-256 f96ec4e8095e538396aab08328697f574bb288daceb33e67ac2767e72c618d5b. Stored under docs/gate0/evidence/public/home-v65-390x844-20261212.*.
- Main source blobs rechecked: src/index.js 3404333204784e93bfa5aaba4bcc00dd12041dae; src/ui.js 69928dc7dc539207d15e042b90d11c15574256d0; src/market-data.js d6913319fcdf4268022f8ef6cee02b157f24fc43.
- Run mode: production inspection read-only plus audit-branch documentation/evidence writes. No production source, public/auth page, Worker version/traffic, D1 schema/data, secret, account, user, session, balance, ledger, round or settlement was changed.

---

## Current execution refresh — 2026-12-11T16:23:17+07:00

- Authoritative package reopened from Library path `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; archive SHA-256 matches `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Root README and required policy/master-plan documents were read. Package manifest verifies 64/64 payload files; archive contains 65 entries including manifest.
- Current remote `main`: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`. Current audit branch before this refresh: `d3d472290a63c90e8dc32038d99800213b7eda5b`. Source blobs `src/index.js` and `src/ui.js` match the deployed code baseline; the later main checkpoint is documentation-only.
- Worker `biner`: active version 65, version ID `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, deployment ID `96b26110-9432-4d9d-915b-2e7193fd9c54`, traffic 100%. GitHub Actions run #432 deployed from `e11a6a5e5370b452828a695d638af722f05c9adf`; that commit changed documentation only. The Worker version metadata itself has no source SHA field.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Read-only snapshot: 22 applied migrations, 19 tables including migration metadata, 4 users (1 Admin, 3 Member), 18 legacy wallet rows, 3 sessions, zero ledger/position/deposit/withdrawal/exchange/idempotency rows, and zero `owner_guard` rows. Wallet available/locked aggregate units are zero. All D1 calls in this run were SELECT-only; metadata: `rows_written=0`, `changed_db=false`.
- Worker secret binding names observed only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were retrieved.
- Existing PR #32 already contains the complete Owner bootstrap correction and stronger tests. It is draft, mergeable, and CI run #426 passed 372/372 tests; production deploy job was skipped. Main CI run #432 passed 370/370 tests and deployed Worker v65. No duplicate fix was retained on this audit branch. Duplicate PR #39 was closed and its two commits discarded.
- Ten Gate 0 outputs were refreshed on this branch. Latest per-file commits: baseline `a30e9a22601b3b244fd432348e56b9ba213e628e`; public `a029031b4bd747e2ead6e0ef48e083dda606d3f1`; frontend `a9f1a44b52731879f1a88da33f2e2b4fb33606ff`; API `c79392f304aa048acbb631c831423ffa50913b89`; database `591910999235bbace54d5b5acee8854ada29bbf5`; outcome `96104727a2a368e5c3012be3072764953eece7d6`; market `396f3b94f63b51c246da86a78bfa727bdb39beca`; auth `0d8863d8ed7bc7c072c2ed35525eed9038e9a813`; QA `d859f169a2a6239db9e22934416cc3d7e4b63782`; decision `ff1e63a37f8373c9f31b5ceebb93b209243c8abf`. Run progress ledger `docs/gate0/RUN_PROGRESS.md` appended in commit `abdb301828ade4764c8b75cbad33b51b02f50967`. Branch head before this closeout: `abdb301828ade4764c8b75cbad33b51b02f50967`. No application source file was changed on the audit branch.
- No production Worker, D1, public page, auth UI, user, balance, ledger, round, settlement, or secret was changed.

### Progress ledger — run 3
- Task: `G0-RUN03-IDENTITY-API-OWNER-RECONCILIATION`.
- Evidence inspected: authoritative ZIP + manifest; current main and deployment provenance; Worker settings/deployment; D1 schema, migrations, aggregate counts, and Time Travel bookmark; current source route/session logic; Koin UI mapping; open PRs and CI.
- Existing fix reused: PR #32 (`fix/gate0-owner-bootstrap-session`), head `75a876b441066315fc9888851befc3e987bce461`; CI #426 success (372/372). Main CI #432 passed 370/370. PR #38 latest run #457 failed 5 tests (382/387). No new source commit made on audit branch in this run.
- Remaining blocker: Owner bootstrap key is not configured in production; Owner account/guard absent. PR #32 remains draft and undeployed. Koin implementation proposals have incompatible migration 0023 variants.
- Next task: finish endpoint request/response and external-consumer inventory, verify all public routes on the current Worker, and complete backup/restore and decision-matrix evidence.


---

# Gate 0 Baseline Identity

**Status:** IN PROGRESS · Gate 0 decision is NO-GO until every critical unknown is resolved.  
**Baseline captured:** 2026-12-11T02:32:23+07:00 (Asia/Jakarta; automation update timestamp used as capture reference).  
**Mode:** production inspection, read-only; no deployment or D1 mutation in this audit.

## Authoritative work package

- File: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original uploaded filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Revision: 11 December 2026.
- Authority order: ZIP root `README.md`; then `00_PANDUAN/00_MASTER_PLAN.md`, `02_KEPUTUSAN_PRODUK_FINAL.md`, `03_CATATAN_REVISI_11_DESEMBER_2026.md`, `04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md`, and the detailed working documents.
- `99_ARSIP_NON_AKTIF` is historical only. Previous project prompts, docs and assumptions are superseded where they conflict with this package.

## Repository identity

| Item | Verified value |
|---|---|
| Repository | `aryaandrayugabali01-hue/bin` |
| Production branch | `main` |
| Main commit | `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1` |
| Latest main commit message | Align Admin Winrate Control with Koin rounds |
| Commit time | 2026-12-10T18:38:23Z |
| Audit branch | `audit/gate0-v11` |
| Audit branch base | `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1` |

Audit reports are written only to `audit/gate0-v11`. No audit-only document is being committed to `main`.

## Cloudflare identity

| Item | Verified value |
|---|---|
| Worker | `biner` |
| Active version ID | `921bb7a3-0e26-43e5-8f6b-85911d1364c7` |
| Active traffic | 100% |
| Deployment ID | `37de8b00-b381-4313-b99f-d1671c47bffd` |
| Custom domain | `biner.my.id`, enabled |
| Workers.dev host | `biner.premiumdigital-id.workers.dev` |
| D1 binding | `DB` |
| D1 database | `biner-db` |
| D1 UUID | `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |

The Worker diagram confirms the current Worker-to-D1 binding and traffic distribution. The active Worker version is not changed by this audit.

## Production D1 snapshot

- Database version: `production`.
- Reported database size: 319,488 bytes.
- Applied migrations: 22, from `0001_initial.sql` through `0022_dipay_qris_invoices.sql`.
- Current schema includes legacy users/auth, wallets, ledger, positions, deposits, withdrawals, exchange, notifications, admin/owner controls and MOU tables.
- No Koin account/balance, round, round-event or winrate-policy tables were present in the inspected `sqlite_master` table inventory.
- User count by role/status: 1 active Admin, 3 active Users; no Owner row.
- Wallet rows: 18 legacy rows, three each for BTC, ETH, HT, IDR, TEST and USDT. Aggregated available and locked amounts were zero for every listed asset.
- Ledger: 0 rows; positions: 0; deposits: 0; withdrawals: 0; exchange trades: 0; user notifications: 0; owner_guard: 0.

All executed D1 statements were SELECT-only. Each returned `rows_written: 0`, `changes: 0`, `changed_db: false`. No DDL, DML, migration, provisioning or backup/restore action was run.

## CI / release identity

Workflow: `.github/workflows/deploy.yml`.

- PR workflow validates source and runs `npm run check && npm test`.
- Production deploy job is conditioned on push/manual dispatch to `main`, and supported Cloudflare deployment token presence.
- Latest main workflow run: #319, run ID `48618574693`, conclusion `success`, SHA `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`.
- `package.json` scripts include `source:pack`, `check`, `test`, `dev`, `deploy`, and D1 local/remote migration scripts. Separate lint/typecheck scripts were not declared.

## Baseline boundaries

- Public/auth pages are frozen and must not be changed without a proven regression and owner approval.
- Gate 0 is an audit phase. No new Koin round, outcome, balance, ledger, user or Owner records may be created.
- No functional round/ledger integration, production deployment, schema change or migration until Gate 0 GO is documented.
- Any unverified fact remains explicitly marked BELUM DIKETAHUI.

## Next checklist item

Complete the public route baseline and the frontend map for all nine Member artboards, preserving unknown screenshot/HTTP evidence as unknown rather than inferred.

## Refresh verification — 2026-12-11T03:32:41.735+07:00

- Authoritative ZIP was reopened from /mnt/data/BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip; SHA-256 again equals 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. Library canonical path remains /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip.
- Main remains db34a2608b48de7ac52a9d8d8c442a1dfd12feb1. Existing audit branch audit/gate0-v11 was verified at prior HEAD 478668d7c0868e460830bc3cf29be6063932d6d8; all ten required Gate 0 reports already exist there.
- Cloudflare architecture refresh at 2026-12-10T20:32:22.374Z again reports Worker biner, custom domain biner.my.id enabled, workers.dev enabled, and D1 binding DB to biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Latest deployment remains 37de8b00-b381-4313-b99f-d1671c47bffd, version 921bb7a3-0e26-43e5-8f6b-85911d1364c7, 100% traffic.
- Live D1 metadata refresh: production database, 319,488 bytes, Cloudflare-reported 19 tables; sqlite_master SELECT returns 21 table objects (including internal _cf_KV and sqlite_sequence), 46 indexes and 15 triggers. The 22 applied migrations remain unchanged.
- A fresh table-name scan returned no table matching Koin, round, winrate or policy. Aggregate account/wallet/ledger counts and SELECT metadata are recorded in DATABASE_LEDGER_MAP.md.
- No Worker deployment, D1 schema/data change, migration, account provisioning, balance/ledger/position/round/settlement mutation, or public/auth page change was made.

**Current Gate 0 status remains NO-GO.** Public HTTP status/screenshots, complete endpoint contract/consumer mapping, exhaustive account A/B tampering tests, and rollback/restore evidence remain open.

## Execution refresh — 2026-12-11T04:23:36+07:00

| Item | Freshly verified value |
|---|---|
| Authoritative ZIP SHA-256 | `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (exact match; archive integrity check passed) |
| Main | `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1` |
| Audit branch before this report update | `72c01ac1d44ed60c9073e2a113e01ead75e36285` |
| Worker deployment | `37de8b00-b381-4313-b99f-d1671c47bffd` |
| Active Worker version / traffic | `921bb7a3-0e26-43e5-8f6b-85911d1364c7` / 100% |
| D1 binding / UUID | `DB` / `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| D1 production size / migrations | 319,488 bytes / 22 applied |

Cloudflare Worker architecture and deployment were read again at approximately 04:22 WIB. The current Worker remains connected to the existing `biner-db`; no binding, deployment, or production setting was changed. Fresh D1 SELECT-only results are recorded in `DATABASE_LEDGER_MAP.md`.

The live Worker binding inventory contains `DB`, Admin credentials, and Google OAuth credentials only. Owner login/bootstrap variables are absent. Public HTTP access remains unverified because the audit runtime cannot resolve `biner.my.id`; no HTTP status or screenshot is inferred.

No public/auth page, production Worker, D1 schema/data, balance, ledger, position, round, settlement, user, session, or secret was changed. No migration, provisioning, backup/restore, or production deployment was performed by this audit update.


## Execution refresh — 2026-12-11T06:24:41+07:00

- Exact Library ZIP reopened and verified: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip, SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; archive integrity passed (65 entries). Root README and active priority docs were reread; historical archive folder was excluded.
- Current main remains db34a2608b48de7ac52a9d8d8c442a1dfd12feb1; audit branch before this update was 3758b67166fe195c991f57de188a8acfd407f930.
- Cloudflare architecture snapshot fetched 2026-12-11T06:24:41.865+07:00: existing Worker biner, deployment 37de8b00-b381-4313-b99f-d1671c47bffd, active version 921bb7a3-0e26-43e5-8f6b-85911d1364c7 at 100%. Existing custom domain and D1 binding are confirmed by Cloudflare.
- Fresh D1 read-only: biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, 22 migrations, no Koin/round/winrate/policy/batch tables, no Owner/owner_guard records, system pause off. Every SELECT reports zero writes and changed_db=false.
- Worker binding/secret-name inventory contains Admin and Google names plus DB only; Owner username/password/bootstrap key names are absent.
- Source route sweep plus 14/14 static assertions passed. Public domain inspection remains inaccessible; HTTP/screenshot evidence is unknown.
- No public/auth pages, main source, Worker deployment, D1, balances, ledger, sessions, users, rounds or settlements were changed.


## Cloudflare identity refresh — 2026-12-11T07:28:58+07:00

Cloudflare API confirms the production custom domain record for `biner.my.id` is enabled and attached to Worker `biner`. Worker `routes` API returns an empty array; the custom domain is represented by the dedicated domains record. Active deployment remains `37de8b00-b381-4313-b99f-d1671c47bffd`, active version `921bb7a3-0e26-43e5-8f6b-85911d1364c7` (version 64) at 100% traffic.

Current deployed binding inventory (names/types only): `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB` (D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner username/password/bootstrap-key binding name is present in the active Worker settings response. Secret values were not accessed.


## D1 recovery and Worker version history refresh — 2026-12-11T07:39:18+07:00

D1 metadata now records `version=production`, `created_at=2026-12-08T16:39:40.339Z`. Current Time Travel bookmark lookup and a historical lookup for `2026-12-10T23:00:00Z` both succeeded read-only. No restore was executed. Worker `biner` has 64 versions; version 64 is active at 100%, and the previous deployment points to version 63. This is version-history evidence only; rollback was not performed.

## Baseline refresh — 2026-12-11T08:31:36+07:00 (Asia/Jakarta)

- Authoritative package reopened: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity passed.
- Repository `aryaandrayugabali01-hue/bin`: main `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; Gate 0 documentation branch `audit/gate0-v11`.
- Worker `biner`: deployment `37de8b00-b381-4313-b99f-d1671c47bffd`; active version `921bb7a3-0e26-43e5-8f6b-85911d1364c7`, version 64, 100% traffic; custom domain `biner.my.id` configured.
- Existing D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. D1 version `production`, size 319,488 bytes, 22 applied migrations.
- Live Worker binding names observed: `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner credential/bootstrap binding name present in the inspected settings. Values were not read.
- Audit mode: read-only Cloudflare/GitHub inspection plus isolated QA fixtures and CI. Production HTTP is not reachable from the local audit runtime because DNS resolution fails; a separate GET-only GitHub Actions probe has been added to the existing QA PR and awaits a run.
- No production DDL/DML, migration, provisioning, Worker deployment, user/balance/ledger/round/settlement mutation was performed.


## Fresh live-resource revalidation — 2026-12-11T11:29:29+07:00

- Repository aryaandrayugabali01-hue/bin, main SHA db34a2608b48de7ac52a9d8d8c442a1dfd12feb1; audit branch head before this report 908a7743e48ef4ce9b556142cf7f9620f46f1ccf.
- Worker biner: active deployment 37de8b00-b381-4313-b99f-d1671c47bffd; version 64 921bb7a3-0e26-43e5-8f6b-85911d1364c7; 100% traffic. The deployed version was created 2026-12-10T18:39:16.310051Z; deployment 2026-12-10T18:39:17.040334Z.
- Existing custom domain biner.my.id remains attached. The Worker graph shows the existing D1 binding; no new infrastructure was created.
- Read-only Worker settings/version inspection reports bindings: DB (D1), ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET (secret_text). Plain-text variable map is empty. Dedicated secret-name listing returned exactly those four names; no Owner credential/bootstrap name exists. Secret values were not requested or read.
- D1 biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, version production, size 319488 bytes. Applied migration rows are 22, through 0022_dipay_qris_invoices.sql.
- Fresh direct SELECT from sqlite_master found 21 table objects (20 non-sqlite_% objects, including Cloudflare _cf_KV and d1_migrations; 18 application tables), 46 indexes and 15 triggers. No Koin account, Koin ledger, round, reservation, policy, batch, snapshot or settlement table exists.
- Cloudflare D1 list metadata returned num_tables=0, while direct sqlite_master returned the objects above. The meaning of this metadata discrepancy is BELUM DIKETAHUI; schema evidence is taken from the read-only SQL query.
- Every fresh D1 query was SELECT-only and returned rows_written=0, changes=0, changed_db=false; database size remained 319488 bytes.


## Owner provisioning identity cross-check — 2026-12-11T05:42:03.599Z (2026-12-11 12:42:03 Asia/Jakarta)

Current production Worker version 64 has no bindings for `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY`; only Admin and Google auth secret names are present. Source `controlLogin()` requires OWNER_USERNAME+OWNER_PASSWORD for Owner login and returns 503 when absent. The fallback `POST /api/owner/bootstrap` requires an authenticated user plus BINER_BOOTSTRAP_KEY (minimum 32 characters) and a one-time `owner_guard` insert. Production D1 SELECT shows no Owner user and `owner_guard=0`. Owner bootstrap is therefore a critical configuration blocker. No secret values were read/set and no account was provisioned.


## Fresh live baseline refresh — 2026-12-11T12:56:50+07:00 (Asia/Jakarta; run start)

- Exact authoritative Library package reopened: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` passed. Active README, master plan, product decisions, 11 December revision notes, Admin Winrate specification, WBS, Gate 0 checklist, data/API invariants, interaction flow, QA acceptance, change control and templates were reread; `99_ARSIP_NON_AKTIF` was excluded.
- Production `main`: `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; audit branch before evidence commit: `a15a2fb43e4993b894ff63a0a379067fe083af06`.
- Worker `biner`: deployment `37de8b00-b381-4313-b99f-d1671c47bffd`; active version `921bb7a3-0e26-43e5-8f6b-85911d1364c7` (version 64), 100% traffic; custom domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Fresh production D1 SELECT snapshot: 21 sqlite_master table objects (18 application tables plus `_cf_KV`, `d1_migrations`, `sqlite_sequence`); 22 applied migrations through `0022_dipay_qris_invoices.sql`; size 319,488 bytes.
- Aggregate counts: users 4 (1 active Admin, 3 active Member, 0 Owner); wallets 18; ledger 0; positions 0; deposits 0; withdrawals 0; exchanges 0; idempotency requests 0; notifications 0; owner_guard 0. No Koin account, Koin ledger, reservation, round, policy, batch, snapshot or settlement table exists.
- Every D1 statement was SELECT-only; metadata: `rows_written=0`, `changes=0`, `changed_db=false`; size remained 319,488 bytes. D1 list metadata still reports `num_tables=0`, while `sqlite_master` returns 21 table objects; meaning of that metadata discrepancy remains BELUM DIKETAHUI.
- Public GET smoke confirms 16 final HTTP 200 responses; screenshots and hashes are preserved under `docs/gate0/evidence/` and detailed in `PUBLIC_BASELINE.md`.
- PR #32 Owner-bootstrap regression candidate head `c371bce8a1eaa576608c4967524c94bc30dba14f`: CI #48723360803 passed 388/388 tests, local D1 migration, export and isolated SQLite restore; production deploy skipped. PR remains draft/open/unmerged.
- No public/auth source, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions or secrets were changed. No production migration, provisioning, restore or deployment was run.

## Worker version source-to-commit mapping — 2026-12-11T12:56:50+07:00 (Asia/Jakarta; run start)

Fresh version metadata for active Worker version 64 (`921bb7a3-0e26-43e5-8f6b-85911d1364c7`) reports `source=wrangler`, `last_deployed_from=wrangler`, compatibility date `2026-11-16`, and the existing D1 binding. The deployment is 100% on that version. The version metadata contains no Git commit SHA or source revision annotation; exact deployed bundle-to-main commit mapping therefore remains **BELUM DIKETAHUI**. Do not infer that the current main SHA is the deployed source solely from matching timestamps.

## PR #32 follow-up CI after static asset probe — 2026-12-11T12:56:50+07:00 (Asia/Jakarta; run start)

PR #32 head advanced to `c2bf618aa51622722ba7128e2c3fd91876774e78` after adding the read-only 22-asset test. CI run #48725845900 completed SUCCESS with 389/389 tests, local D1 migration and isolated export/restore passed, and production deployment skipped. The Owner-bootstrap regression tests remain part of this suite; no Owner credentials or account were provisioned.

## MOU route and edge challenge snapshot — 2026-12-11T06:13:17Z (13:13:17 Asia/Jakarta)

Production `mou_documents` count is 0. Browser Rendering of a synthetic valid-format UUID reached Worker and returned 404 `MOU_NOT_FOUND` (`cfWorker;dur=295`, `cfOrigin;dur=0`). GitHub Node fetch received Cloudflare 403 challenge HTML; zone `browser_check=on`, `security_level=medium`; no Access app or User-Agent rule was found. Exact challenge event remains BELUM DIKETAHUI. No security settings or production data were changed.

## Fresh identity and deployed-resource recheck — 2026-12-11T13:25:39.485+07:00

- Authoritative Library package reopened from `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; exact source name and SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Materialized archive size: 7,873,015 bytes; archive listing contains 65 entries; root `README.md` is the governing source.
- Repository: `aryaandrayugabali01-hue/bin`; current `main` full SHA `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`. Existing audit branch `audit/gate0-v11) was at `be52390e16717459101d76ccab4750e8663f3e85` before this documentation update.
- Cloudflare read-only architecture and version inspection: Worker `biner`; deployment `37de8b00-b381-4313-b99f-d1671c47bffd`; version 64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7` receives 100% traffic. Custom domain `biner.my.id`; workers.dev hostname `biner.premiumdigital-id.workers.dev`.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Read-only settings show compatibility date `2026-11-16`, `nodejs_compat`, persisted logs/traces.
- Active Worker secret-name inventory: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner bootstrap/login names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` and Dipay API keys were not present in this active binding inventory. Secret values were not read.
- Worker version metadata reports source `wrangler` but no source commit annotation. Exact deployed bundle-to-Git commit relationship remains **BELUM DIKETAHUI**.
- Execution mode: read-only production inspection plus non-production GitHub Actions QA. No production D1 writes, source changes, account provisioning, secret mutation, traffic changes, or deployment were performed.


## Runtime identity, observability and recovery metadata — 2026-12-11T14:05:34+07:00

- Reopened authoritative archive this execution; SHA-256 remains `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- GitHub main unchanged at `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; audit branch continues on the existing Gate 0 branch.
- Worker `biner` version 64 (`921bb7a3-0e26-43e5-8f6b-85911d1364c7`) remains at 100% traffic; D1 binding `DB` remains `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker Observability read-only settings: enabled; logs persisted and invocation logs enabled, head sampling 1.0; traces persisted, head sampling 1.0; logpush false; no tail consumers. No settings changed.
- Account-wide Cloudflare telemetry contains multiple Workers. A separate Worker `nexus` serves `nexustrade.web.id` and uses a different D1 UUID `d67caf1c-4768-4dcb-bd3e-f80a0a5b050b`; its traffic is excluded from Biner findings.
- Biner-scoped telemetry (dataset `otel`, filter `cloudflare.script_name=biner`, 24h window ending 2026-12-11T14:03:19.470+07:00) exposed only `biner.my.id`, `biner.premiumdigital-id.workers.dev`, and `api.kraken.com` as server addresses.
- D1 Time Travel bookmark GET succeeded and returned `000001a4-00000000-0000513e-55a68af5939d463ab988dde8d21846a1`. No restore call was executed; operational restore/rollback remains unverified.
- Production D1 access was read-only; SQL SELECT only; `rows_written=0`, `changed_db=false`.


## CORS / Zone security read-only diagnostic — 2026-12-11T14:08:40+07:00

- Zone setting browser_check=on, security_level=medium, challenge_ttl=1800. Read-only GET; no setting was changed.
- Zone ruleset inventory contains managed normalization, managed response firewall default, DDoS L7, managed free ruleset, and an http_ratelimit zone ruleset. The rate-limit entrypoint has one enabled block rule: Leaked credential check on cf.waf.credential_check.password_leaked.
- No entrypoint ruleset was found for http_request_firewall_custom, http_request_firewall_managed, or http_response_headers_transform (Cloudflare returned entrypoint-not-found for the first, second, and response-header phase). This is limited to these inspected zone phases; it does not prove there are no global/managed edge protections.
- Worker src/index.js SHA 3404333204784e93bfa5aaba4bcc00dd12041dae: lines 62–68 define CORS_HEADERS containing only security headers; lines 70–72 attach them to responses. No Access-Control-Allow-* header strings and no explicit OPTIONS route branch appear in the 2,096-line source. The only OPTIONS identifier found is the unrelated LEVERAGE_OPTIONS constant.
- A prior preflight probe to OPTIONS /api/health returned 403 with no CORS allow headers. The precise edge rule/action producing 403 remains BELUM DIKETAHUI; GraphQL Firewall Events query was rejected for zone analytics access. Browser Check being on is a possible contributor, not a proven cause.
- No production security/zone settings, Worker source or traffic were modified.


## Execution refresh — 2026-12-11T14:25:56+07:00 (Asia/Jakarta)

- Exact authoritative Library archive was reopened from `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 verified again as `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Archive extraction and file inventory succeeded.
- Current GitHub `main` remains `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`. Existing `audit/gate0-v11` branch was reused; its HEAD before this update was `4a6ef1a98dddffbd4fc857027cb6226251894ff3`.
- Fresh Cloudflare Worker architecture snapshot at `2026-12-11T07:25:56.436Z`: Worker `biner`; deployment `37de8b00-b381-4313-b99f-d1671c47bffd`; active version `921bb7a3-0e26-43e5-8f6b-85911d1364c7` at 100%; custom domain `biner.my.id`; D1 binding `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Fresh Worker settings returned only binding names/types: `DB` D1, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner bootstrap/login secret names were present. Secret values were not requested.
- D1 metadata reports production database size 319,488 bytes and 19 user tables. Read-only `sqlite_master` inspection enumerated 18 application tables plus `d1_migrations` and internal `_cf_KV`; 22 migrations are applied through `0022_dipay_qris_invoices.sql`.
- Fresh aggregate SELECTs: 1 active Admin, 3 active Users, no Owner; 18 legacy wallet rows (3 each for BTC, ETH, HT, IDR, TEST, USDT), all available/locked units zero; ledger, positions, deposits, withdrawals, exchanges, idempotency requests, notifications and owner_guard each contain zero rows; legacy `system_control.is_paused=0`.
- Every successful D1 query returned `rows_written=0`, `changes=0`, `changed_db=false`. One oversized compound SELECT was rejected by SQLite's compound-term limit and was rerun as independent SELECT statements; no write was issued.
- Current public URL opens through the available browser/web inspection path failed with an internal inspection error. This does not establish an HTTP outage; previously persisted HTTP/screenshot evidence remains the current baseline, with the browser-build and historical pixel-diff gaps still open.
- Mode: production inspection read-only plus previously successful isolated QA CI; no production deployment, migration, DML, provisioning, restore, rollback, or account operation occurred.

**Decision remains NO-GO.** Production identity is verified, but Koin persistence/outcome/Admin policy is absent; Owner bootstrap prerequisites are absent; remaining external-caller, edge CORS, visual-regression and operational recovery evidence is incomplete.


## Deployment provenance and recovery identifiers — 2026-12-11T14:25:56+07:00

- Cloudflare version metadata confirms active Worker version **64**, ID `921bb7a3-0e26-43e5-8f6b-85911d1364c7`, created `2026-12-10T18:39:16.310051Z`.
- GitHub Actions main run #319 deployment job log fetched read-only: it checked out exact main SHA `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`, deployed existing Worker `biner`, and printed the same active Version ID `921bb7a3-0e26-43e5-8f6b-85911d1364c7`. This ties the deployed version to the current main commit.
- Previous Worker version 63 is identified as `b8707b65-e8ee-405e-8ebd-bbd156706029`, created `2026-12-10T18:30:08.132392Z`. No rollback or traffic shift was performed.
- Current D1 Time Travel bookmark retrieval succeeded on the existing `biner-db`; bookmark identifier is recorded in the QA recovery notes. No restore request was sent.


## Fresh execution identity and read-only database snapshot — 2026-12-11T15:32:13+07:00

- Authoritative Library ZIP reopened; archive CRC test succeeded; filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- GitHub main remains `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`. Existing audit branch `audit/gate0-v11` was reused. Screenshot evidence commits were added only to this audit branch.
- Cloudflare production Worker `biner`: active version 64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7`; deployment `37de8b00-b381-4313-b99f-d1671c47bffd`; active traffic 100%. Existing custom domain `biner.my.id`.
- Worker D1 binding `DB` resolves to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. D1 metadata: production, APAC primary, read replication disabled, 319,488 bytes, 19 application/migration tables reported by the database metadata endpoint.
- Worker secret/binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner bootstrap/login names. No secret values were read.
- Fresh D1 catalog SELECT: 18 application tables plus `d1_migrations`; internal `_cf_KV` and `sqlite_sequence` also appear in `sqlite_master`. Applied migration count 22, latest `0022_dipay_qris_invoices.sql`.
- Aggregate SELECTs: roles `admin=1`, `user=3`; `owner_guard=0`; wallets 18 rows, 3 users, 6 assets, available_units sum 0, locked_units sum 0; legacy ledger/positions/deposits/withdrawals/exchange/idempotency/notifications each 0 rows.
- Every successful query in this refresh reported `rows_written=0` and `changed_db=false`. This was production read-only inspection; no DDL, DML, migration, provisioning, restore, or data change occurred.
- Current browser build and fixed-viewport screenshot evidence are recorded in `PUBLIC_BASELINE.md`; Chrome 152.0.7977.64 is now verified for the new captures.

**Execution mode:** production read-only inspection + existing isolated CI evidence. Public/auth source, main, production Worker/version/traffic, D1 schema/data, balances, ledger, positions, rounds, settlements, users, sessions and secrets were unchanged.


## Execution identity refresh — 2026-12-11T15:37:07+07:00

- Reopened authoritative ZIP from Library and verified archive CRC and SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Current production `main`: `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`; existing audit branch `audit/gate0-v11` HEAD at the start of this refresh: `41f6d3c507f1ff70072adb3858611e0b04c5bd50`. No new repository, branch family, Worker, D1, domain or account was created.
- Worker `biner`: active version 64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7`, deployment `37de8b00-b381-4313-b99f-d1671c47bffd`, 100% traffic. Domain `biner.my.id`. D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Fresh production D1 SELECT snapshot: 22 applied migrations, latest 0022; 18 application tables plus `d1_migrations`; roles Admin 1 / User 3 / Owner 0; `owner_guard=0`; 18 legacy wallet rows with zero aggregate available/locked units; legacy ledger, positions, deposits, withdrawals, exchange, idempotency and notifications all zero. All successful query metadata `rows_written=0`, `changed_db=false`.
- Public Browser Rendering now verifies twelve page/static route checks, including six legal/home pages, manifest, favicon redirect and four Admin/Owner shells; three public API GETs also returned 200 in read-only CI. Five Chrome 152 screenshots are stored with decoded-byte SHA-256 and dimensions in `PUBLIC_BASELINE.md`. Other public/auth routes and historical pixel comparison remain open.
- Open Koin PRs #33, #34 and #35 contain three incompatible migration-0023 variants; none passes full CI. They remain non-production candidates. See `OUTCOME_ADMIN_AUDIT.md`, `DATABASE_LEDGER_MAP.md`, `API_INVENTORY.md` and `QA_RELEASE_BASELINE.md`.
- **Gate 0 remains NO-GO.** No public/auth source, main, production Worker, production D1 schema/data, balances, ledger, positions, rounds, settlements, users, sessions or secrets were changed. No migration, deployment, provisioning, restore or rollback was performed.

**Next checklist item:** complete live HTTP smoke for remaining public/auth routes and static assets, then close API consumer/owner enforcement/CORS evidence and non-production recovery/rollback verification. Keep all unknowns explicit.

## Execution refresh — 2026-12-11T17:29:07+07:00 (Asia/Jakarta)

- Reopened the exact Library ZIP `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 verified as `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP integrity passed. Manifest lists 64 payload files; all 64 byte lengths and SHA-256 digests verified, plus the manifest entry (65 ZIP entries total).
- Current remote `main`: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`. Existing audit branch before this run: `bea2fd777e3d650c90d7452766b2640d3557cb76`. Current source blobs remain `src/index.js` `3404333204784e93bfa5aaba4bcc00dd12041dae` and `src/ui.js` `69928dc7dc539207d15e042b90d11c15574256d0`; the current main checkpoint is documentation-only relative to the deployed source.
- Cloudflare Worker `biner`: active version 65, version ID `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, deployment ID `96b26110-9432-4d9d-915b-2e7193fd9c54`, created `2026-12-11T08:55:44.383269Z`, 100% traffic. Existing custom domain `biner.my.id` is enabled.
- D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Cloudflare metadata reports production version, 19 tables and 319,488 bytes. Applied migrations remain 22 through `0022_dipay_qris_invoices.sql`.
- Read-only D1 catalog contains 18 application tables plus `d1_migrations`; `_cf_KV` is an internal system table. Aggregate user roles: 1 ACTIVE Admin and 3 ACTIVE Members, no Owner. Wallets: 18 legacy rows, three each for BTC, ETH, HT, IDR, TEST and USDT; every asset aggregate has available=0 and locked=0. Ledger, positions, deposit_requests, withdrawal_requests, exchange_trades, idempotency_requests, user_notifications and owner_guard each have 0 rows.
- Every D1 statement in this refresh was SELECT-only. Successful query metadata: `rows_written=0`, `changes=0`, `changed_db=false`, database size unchanged at 319,488 bytes.
- Current `package.json` exposes `npm run check`, `npm test`, `npm run db:local`, `npm run db:remote`, source packing and deploy. `.github/workflows/deploy.yml` validates PRs and main pushes; production deployment is limited to push/workflow_dispatch on `main` after validation and a supported Cloudflare token.
- GitHub compare `main...audit/gate0-v11`: audit branch is 351 commits ahead and 2 behind, with the changed-file set limited to `docs/gate0/**` and stored audit evidence. No application source, tests, public/auth assets or workflow files are changed by the audit branch.
- No production source, Worker version/traffic, D1 schema/data, public/auth page, balance, ledger, round, settlement, user, session or secret value was changed.


## Revalidation Run 5 — 2026-12-11T18:23:30+07:00

### Authoritative package
- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Source filename in package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- Expected SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Recomputed SHA-256: MATCH. ZIP integrity test: PASS. `MANIFEST.json`: 64/64 entries verified, 0 mismatch, 0 missing.

### Current source and deployment identity
- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `1f05f2d08072441ac14f5890cfcab4c39efcd66b` (GitHub commits/main API, 2026-12-11T08:56:37Z).
- Existing audit branch: `audit/gate0-v11`.
- Candidate Koin PR #38 head: `b9575c768666fb94d149fe067396bb511c6ba9da`, branch `work/gate0-koin-engine-2026-12-11`; not merged and not deployed.
- Cloudflare Worker `biner`: active version ID `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`; active deployment ID `96b26110-9432-4d9d-915b-2e7193fd9c54`; traffic 100%. No deployment was made in this run.
- Domain: `https://biner.my.id`.
- Existing D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; binding `DB` in the existing Worker configuration.
- Applied production migrations: 22, latest `0022_dipay_qris_invoices.sql`, timestamp `2026-12-09 03:28:10`.

### Production D1 read-only recheck
Six SELECT-only query steps were executed:
- Active accounts: 1 Admin, 3 Member.
- `owner_guard`: 0 rows.
- Legacy wallets: 18 rows; legacy ledger: 0 rows.
- Positions, deposit requests, withdrawal requests, exchange trades and user notifications: 0 rows each.
- No production tables matching coin/Koin, round, winrate, policy or batch.
- Every query returned `rows_written=0`; no DDL/DML was executed; `changed_db=false`.

### Execution mode and impact
Mode: production read-only inspection plus isolated CI evidence. Candidate PR #38 local migration tests are not production schema evidence. Public pages, auth pages, Worker production, D1 production, balances, ledger, rounds, settlements, users, sessions and secrets were not changed.

 
## Run 6 identity refresh — 2026-12-11T19:29:18+07:00 (Asia/Jakarta)

- Authoritative Library ZIP reopened: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Archive integrity and all 64 manifest payload hashes verified in the active run.
- Repository `aryaandrayugabali01-hue/bin`: current `main` SHA `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch pre-run SHA `ad60e919519aefc60b473123682caf9d4552b7bd`. The audit branch is 365 commits ahead and 2 behind main; the compared changes are audit/evidence work, not a source merge.
- Worker `biner`: active version 65, version ID `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`; active deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; 100% traffic; deployment created `2026-12-11T08:55:44.383269Z`.
- Domain: `https://biner.my.id`.
- D1 binding `DB`: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; Cloudflare metadata reports 19 tables and 319,488 bytes.
- Production D1 migration history: 22 rows, latest `0022_dipay_qris_invoices.sql`, applied at `2026-12-09 03:28:10`.
- Execution mode: production read-only metadata/SELECT inspection plus non-production GitHub audit documentation. No application source, migration, or production write was executed.


## Run 6 backup/deployment rollback metadata check — 2026-12-11T19:39:00+07:00

- Cloudflare D1 Time Travel current-bookmark GET succeeded for `biner-db`. Current bookmark: `000001c5-00000000-0000513e-ee05e814e56ba23b0be89d80cfe398fb`. This proves bookmark retrieval only; no restore was requested or executed.
- Worker version 64 exists in version history (`921bb7a3-0e26-43e5-8f6b-85911d1364c7`, created `2026-12-10T18:39:16.310051Z`) immediately before active version 65. Both version records report the same script ETag `a7414c3cfc8f686765dab1b13c3720d3058d49d7ebd73688f9e5ef102274dca7` and identical binding names. Version 64 is an available rollback candidate; no rollback/deployment action was executed.


## Run 7 identity and deployment refresh — 2026-12-11T20:29:46+07:00 (Asia/Jakarta)

- Authoritative package re-opened and verified: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; source name BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad.
- Archive integrity: unzip -t passed; MANIFEST.json declares 64 files excluding the manifest; all 64 entries passed exact byte-length and SHA-256 checks.
- Current main: 1f05f2d08072441ac14f5890cfcab4c39efcd66b.
- Audit branch before this run: audit/gate0-v11 at 8108e763bfa1d9b51173b91262c9e7cebd64bb1e. GitHub compare reports 373 commits ahead and 2 behind main; compared file set is limited to docs/gate0 and audit evidence assets. No application source is included in the audit-branch diff.
- Cloudflare Worker biner: active deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, version ID 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5, 100% traffic. Prior deployment record identifies this as Worker v65.
- Domain https://biner.my.id. D1 binding DB; database biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Execution mode: production metadata and SELECT-only D1 inspection; GitHub documentation writes only to the existing non-production audit branch. No deployment or production data operation.



## Run 8 — fresh identity, Worker, DNS and D1 snapshot (2026-12-11T14:32:29Z / 21:32:29 WIB)

- Authoritative Library package reopened and reverified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity and 64/64 payload manifest entries pass.
- Production main: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`. Existing audit branch before this report update: `audit/gate0-v11`, head `5f2dc3e600fa5c7805314e8746077fb56e87c296`. Audit writes remain isolated to this branch.
- Worker `biner`: active deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, version ID `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` (version 65), 100% traffic. Previous version 64 remains in history; no rollback was performed.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Wrangler source config confirms the same binding and existing migrations directory.
- Cloudflare zone `biner.my.id`: active, unpaused; nameservers `marty.ns.cloudflare.com`, `sharon.ns.cloudflare.com`; apex Worker record is proxied AAAA `100::` with origin Worker ID `85cc90f0dbe7ecd9e6dbc8a6c86e87d91f981c8b`. No DNS changes were made.
- Worker settings were read with names/types only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner credential/bootstrap binding names are absent. Secret values were not requested or read.

### Fresh D1 production snapshot — SELECT only
- `d1_migrations`: 22 applied migrations.
- `sqlite_master`: 20 table objects including Cloudflare internal `_cf_KV`; D1 Studio lists 19 application/migration tables (18 application tables plus `d1_migrations`).
- `users` role aggregates: 1 Admin, 3 User; no Owner role row.
- `wallets`: 18 legacy rows. Schema uses composite key `(user_id, asset)` and materialized integer `available_units` / `locked_units`.
- `ledger`: 0 rows. Its legacy schema stores `available_delta`, `locked_delta`, `event_type`, reference fields and unique `(user_id,idempotency_key)`.
- `positions`: 0 rows. Deposits 0, withdrawals 0, exchange trades 0, idempotency requests 0, notifications 0. `system_control` has one row with pause off. `owner_guard`: 0 rows.
- No Koin balance, Koin ledger, reservation, round, policy, batch or outcome table exists on production main.
- Two D1 Studio calls executed 16 read-only SELECT statements in total; each successful statement reports `rowsWritten=0`. No DDL/DML, migration, provisioning, restore or other database write was issued; `changed_db=false` for this run.

Run timestamp uses the D1 read snapshot at `2026-12-11T14:32:29.338Z` (21:32:29.338 WIB). No production Worker, D1, user, session, balance, ledger, position, round or settlement was changed.



### Run 8 continuation — backup and route snapshot
- D1 Time Travel bookmark GET succeeded at `2026-12-11T14:35Z`; current bookmark returned: `000001ce-00000000-0000513e-3f7d49425aec7a67bdff42b06f9a8b7c`. This proves a bookmark is available; no restore was executed.
- Live route probes now include `/index.html`, `/privacy-policy`, `/terms-of-service`, `/manifest.webmanifest`, `/admin/login`, and `/owner/login`, all HTTP 200. These are response-shell checks only; Owner authentication is not proven by the login shell response.
- Fresh admin login screenshot saved at `docs/gate0/evidence/auth/admin-login-v65-390.jpeg`, 390×844 CSS px/DPR1, SHA-256 `fdc2ff8cb1568fbe0cad0137ce544a30fc02a8a4d95374664b18a1f3ae2706d6`.



### Run 8 final public evidence
- Active-v65 route/asset smoke evidence is stored in `docs/gate0/evidence/public/public-v65-smoke.json` (38 URLs; 37 HTTP 200, deliberate invalid MOU 404; all 22 assets HTTP 200).
- Active-v65 Owner login screenshot: 390×844/DPR1, 20,079 bytes, SHA-256 `6c55925e6708ddab11970807b0597017993e3b94eaaab98ca042eaa9d52378df`, capture `2026-12-11T14:41:11.530Z`–`14:41:12.084Z`.
- Public source, auth source, Worker, D1 and production settings remain unchanged.



### Run 8 — Owner bootstrap secret-name reconciliation
- PR #32 candidate requires `BINER_BOOTSTRAP_KEY` for `POST /api/owner/bootstrap` (minimum 32 characters); tests inject a synthetic value. Current production Worker settings do not list this binding, nor `OWNER_USERNAME` or `OWNER_PASSWORD`.
- Existing production secret names remain `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; values were not read.
- Production Owner guard remains 0 rows and aggregate users contain no Owner. No bootstrap key was created, no user promoted, and no secret/configuration changed.

## Run 9 — live deployment identity refresh (2026-12-11T22:30:32+07:00)

- Authoritative package reopened: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 exact match `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` passed; manifest 64/64 entries verified.
- GitHub main: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`. Existing audit branch before this update: `24d63b682e32d096df022fb6193651b925c3ae35`.
- Cloudflare Worker `biner`: active version number 65, version ID `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, deployment ID `96b26110-9432-4d9d-915b-2e7193fd9c54`, 100% traffic; deployment created `2026-12-11T08:55:44.383269Z`.
- Deployed Worker version 65 was produced by main CI run #432 for source commit `e11a6a5e5370b452828a695d638af722f05c9adf`; that run's validation and production deployment jobs both succeeded. Current main `1f05f2d` is a later documentation checkpoint; its `src/index.js` blob matches the deployed source commit's blob.
- Existing domain: `biner.my.id`. Worker D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare D1 metadata: production database, 19 tables, size 319,488 bytes, APAC. Worker schedules API returns an empty schedule list; main `wrangler.jsonc` has no cron triggers.
- Live Worker binding/secret-name inventory only: `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential or `BINER_BOOTSTRAP_KEY` binding appears in this live inventory. Secret values were not requested.
- Execution mode: production inspection is read-only; all D1 queries were SELECT. No Worker/D1 mutation or deployment occurred.

## Run 10 — live identity and deployment refresh (2026-12-11)

Capture window: Cloudflare Worker API at 2026-12-11T16:24:00.983Z (23:24:00.983+07:00); D1 read-only queries through 2026-12-11T16:25:35.666Z (23:25:35.666+07:00).

- Authoritative ZIP reopened from /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 again matches 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. unzip -t passes. Manifest has 64 payload entries and all 64 byte-length/SHA-256 entries match; ZIP has 65 entries including the manifest.
- Current GitHub main: 1f05f2d08072441ac14f5890cfcab4c39efcd66b (documentation-only checkpoint). Production source commit recorded by successful main deployment workflow: e11a6a5e5370b452828a695d638af722f05c9adf.
- Main source blobs are identical to the deployed source commit: src/index.js blob 3404333204784e93bfa5aaba4bcc00dd12041dae; src/ui.js blob 69928dc7dc539207d15e042b90d11c15574256d0.
- Existing audit branch audit/gate0-v11 compares as 403 commits ahead / 2 behind main, merge base db34a2608b48de7ac52a9d8d8c442a1dfd12feb1. Compared paths remain limited to docs/gate0/** and audit evidence; no application source, tests, migrations, workflow or Wrangler config is changed by the audit branch.
- Cloudflare Worker biner: active version 65, version ID 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5, deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, 100% traffic. Previous version 64 remains listed; no rollback was performed.
- Existing custom domain remains biner.my.id; deployed D1 binding DB points to biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Live Worker settings expose secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No OWNER_USERNAME, OWNER_PASSWORD, or BINER_BOOTSTRAP_KEY binding is present. Live Cron schedule list is empty.
- D1 metadata: production database, 19 tables, 319,488 bytes; applied migration ledger remains 22 entries, latest 0022_dipay_qris_invoices.sql. No Koin/round/policy/batch table is present.
- All inspection was read-only. No Worker setting/version/traffic, D1 schema/data, public/auth page, user, session, balance, ledger, round, settlement, or secret was changed.

### Post-write branch integrity check
After all Run 10 report commits, GitHub compare reports audit/gate0-v11 at 411 commits ahead and 2 behind current main, with merge base db34a2608b48de7ac52a9d8d8c442a1dfd12feb1. The final Run 10 report commit is e63aa3c25db00b46a196999a9cdccb58b0a05efb. The compared changed-file set remains restricted to docs/gate0/** and docs/gate0/evidence/**.


## Run 12 — fresh package, Worker and D1 identity — 2026-12-12T01:32:03+07:00

- Reopened /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; source filename BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad matches. unzip -t passed; manifest 64/64 payload files match exact byte lengths and SHA-256 values.
- Current repository main: 1f05f2d08072441ac14f5890cfcab4c39efcd66b. Existing audit branch pre-update comparison: 435 commits ahead / 2 behind; changed paths remain limited to docs/gate0/** and evidence assets.
- Existing audit/QA work branch: fix/gate0-owner-bootstrap-session-main-current; PR #40 is draft and based directly on current main. Current PR head after adding the synthetic MOU test: c8ef8826cbdbabc9e05bddbb6815596c157b6bf9.
- Cloudflare Worker biner: active version 65, version ID 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5, deployment ID 96b26110-9432-4d9d-915b-2e7193fd9c54, 100% traffic; custom domain biner.my.id enabled. Worker diagram read at 2026-12-11T18:32:03.559Z confirms D1 binding DB to biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Current Worker settings/secret-name inventory: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; bindings also include DB. No OWNER_USERNAME, OWNER_PASSWORD, or BINER_BOOTSTRAP_KEY exists. Secret values were not requested.
- D1 SELECT snapshot at 2026-12-12T01:29:35.247+07:00: 19 application/migration tables plus Cloudflare internal _cf_KV and SQLite sqlite_sequence; 22 applied migrations, latest 0022_dipay_qris_invoices.sql at 2026-12-09 03:28:10; roles 1 ACTIVE Admin and 3 ACTIVE Members; owner_guard=0; wallets 18; legacy ledger, positions, deposits, withdrawals, exchanges and notifications all 0. No Koin/round/policy/batch tables.
- Every production D1 statement in this run was SELECT-only; successful metadata reports rows_written=0; no DDL/DML, migration, provisioning, restore or production mutation was issued. No public/auth source, Worker version/traffic, D1 schema/data, balance, ledger, round, settlement, user, session or secret was changed.

## Run 13 — identity refresh (2026-12-12T02:26:50+07:00)

- Authoritative package reopened from Library path `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; filename and SHA-256 match `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP integrity check passed; manifest contains 64 payload files and all 64 SHA-256 hashes verified with zero mismatches.
- Repository: `aryaandrayugabali01-hue/bin`; default branch `main` SHA `1f05f2d08072441ac14f5890cfcab4c39efcd66b`. Existing audit branch `audit/gate0-v11` head before this run: `3f89434c95bd4cdd4d2e9d117a76d2e707496ea2`.
- Live Cloudflare architecture refresh: Worker `biner`; active version 65, ID `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% traffic; active deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`. Existing custom domain `biner.my.id`; binding `DB` points to existing D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Execution mode: read-only production inspection plus isolated CI evidence. No production mutation or deployment was performed.

## Run 14 — identity and read-only production snapshot (2026-12-12T04:29:12+07:00)

- Authoritative Library package reopened from `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. `unzip -t` passed and all 64 manifest payload hashes/byte lengths matched.
- Repository `aryaandrayugabali01-hue/bin`: current `main` remains `1f05f2d08072441ac14f5890cfcab4c39efcd66b`. Existing audit branch before this report update: `audit/gate0-v11` at `dc30c56abb817fc2f1e1535c0262475d22c7d411`. QA candidate branch `fix/gate0-owner-bootstrap-session-main-current`, PR #40 head `daddc68a97825d872f3eed6a74a0cb451fd888f6`.
- Cloudflare architecture re-read at `2026-12-11T21:29:12.093Z`: Worker `biner`, active version ID `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% traffic, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; custom domain `biner.my.id`; binding `DB` → D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 was queried with SELECT only. `d1_migrations` contains 22 applied migrations, latest `0022_dipay_qris_invoices.sql`; application/migration tables remain 19 plus Cloudflare internal `_cf_KV`; role aggregates are 1 Admin and 3 Member, no Owner; 18 legacy wallet rows all belong to Member-role accounts. No Koin/round/policy/batch tables are present.
- D1 query metadata reported `rows_written=0` and `changed_db=false`. No production DDL/DML, migration, provisioning, balance, ledger, round, settlement, user, session, secret or Worker change occurred.
- QA CI #534 for PR #40 head `daddc68a97825d872f3eed6a74a0cb451fd888f6` passed 396/396 tests; local D1 migration/export/isolated SQLite restore passed with 19 tables, 22 migrations and 0 foreign-key violations. Production deploy job was skipped.
- Execution mode: production read-only inspection plus isolated QA branch/CI. Overall Gate 0 remains NO-GO.

## Run 15 — package, Worker, D1 and candidate QA refresh (2026-12-12T04:39:32+07:00)

- Authoritative Library ZIP reopened: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source filename `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; expected/recomputed SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP integrity passed; `MANIFEST.json` contains 64 payload files and all 64 byte-length/SHA-256 checks passed (65 ZIP entries including manifest).
- Repository `aryaandrayugabali01-hue/bin`: current `main` SHA `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; existing audit branch pre-update HEAD `caf150ad835dad9b1bdf33b1110711286df5c716`. Compare `main...audit/gate0-v11`: 480 commits ahead, 2 behind; changed paths remain confined to `docs/gate0/**` and evidence assets.
- QA candidate: PR #40, base current main, head `daddc68a97825d872f3eed6a74a0cb451fd888f6`, draft/open/unmerged. GitHub Actions run #534 (`48879634418`) passed: 396/396 tests, zero failures; local D1 migration/export/restore checks passed; production deploy job skipped.
- Cloudflare Worker `biner`: version 65, version ID `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, active deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, 100% traffic; deployment created `2026-12-11T08:55:44.383269Z`. Domain `https://biner.my.id`; Worker binding `DB` → existing D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Fresh production D1 SELECT-only snapshot: 19 application/migration tables plus Cloudflare internal `_cf_KV`; 22 applied migrations, latest `0022_dipay_qris_invoices.sql` at `2026-12-09 03:28:10`; roles 1 ACTIVE Admin and 3 ACTIVE Members; `owner_guard=0`; wallets 18; legacy ledger, positions, deposits, withdrawals, exchanges and notifications each 0. No Koin/round/policy/batch/outcome table exists.
- Every successful D1 query returned `rows_written=0`, `changes=0`, `changed_db=false`; database size remained 319,488 bytes. No secret values were requested.
- Current main still contains the pre-fix Admin wallet-adjust handler and the Owner bootstrap cookie-selection defect. PR #40 contains isolated candidate fixes only; no production merge/deploy.
- Execution mode: production read-only metadata/SELECT inspection plus isolated GitHub CI and documentation writes to this existing audit branch. Public/auth pages, production Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions and secrets were not changed. Gate 0 remains NO-GO.


## Run 16 — identity and deployment refresh — 2026-12-12T05:27:01+07:00

- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Archive test passed; MANIFEST.json has 64 payload entries and all 64 size/SHA-256 checks passed.
- Repository: `aryaandrayugabali01-hue/bin`; production `main` full SHA `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; existing audit branch `audit/gate0-v11`, pre-run head `a961f5e89937292ca6d6ae08628f23b851d4bc1b`.
- Cloudflare read-only architecture refresh: Worker `biner`, active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% traffic; deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; custom domain `biner.my.id`.
- D1: binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Production queries in this run were SELECT-only. Aggregate D1 metadata: `rows_written=0`, `changes=0`, `changed_db=false`.
- Mode: production observation/read-only plus aggregate-only Worker telemetry; isolated QA evidence remains PR #40 CI #534. No production deployment, schema/data write, migration, restore, rollback, account or session mutation was performed.


### Run 16 post-write deployment verification — 2026-12-12T05:30:14+07:00

- Cloudflare architecture was refreshed after the documentation writes. Worker `biner` remains on deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` at 100% traffic. The custom domain and existing DB binding remain configured. No deployment or binding mutation was performed.

## Run 17 — fresh source, deployment and D1 verification (2026-12-12T06:25:15+07:00)

- Reopened the exact Library package. Archive test passed; the supplied SHA-256 matches exactly: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. The root README SHA-256 is 31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e. MANIFEST.json declares 64 payload files; all 64 path/byte-length/SHA-256 checks passed.
- Current repository main is 1f05f2d08072441ac14f5890cfcab4c39efcd66b. Existing audit branch head before this run is c49b04ddf010bab46732b567eeb054f4ad15d21a. GitHub compare main...audit/gate0-v11 reports 500 commits ahead and 2 behind; all reported changed paths are confined to docs/gate0/**. No application source or public/auth source is in the audit branch diff.
- Cloudflare read-only architecture/version inspection confirms Worker biner version 65, version ID 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5, active deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, and 100% traffic. The deployment timestamp is 2026-12-11T08:55:44.383269Z. The deployed Worker architecture still shows the existing custom domain and D1 DB binding. No Worker setting, deployment, version, route or binding was changed.
- Existing D1 binding DB resolves to biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Fresh read-only catalog lists 19 application/migration tables; d1_migrations has 22 rows, latest 0022_dipay_qris_invoices.sql. No table name matches Koin/coin/round/policy/batch. Aggregate-only counts remain 1 ACTIVE Admin, 3 ACTIVE Members, owner_guard 0, wallets 18, and legacy ledger/positions/deposits/withdrawals/exchanges/notifications 0.
- D1 Studio query metadata: rowsWritten=0 for every query. No DDL/DML, migration, provisioning, balance/ledger/round/settlement write or restore was executed. changed_db=false.
- GitHub main src/index.js blob remains 3404333204784e93bfa5aaba4bcc00dd12041dae; package.json blob 1ea736de9b20ea4923714895b04354ccdd27557a. Current source findings and QA candidate status are detailed in API_INVENTORY.md and AUTH_ISOLATION_AUDIT.md.
- Execution mode: production metadata and SELECT-only inspection plus existing isolated PR CI. Public/auth pages, production Worker, D1, balances, ledger, rounds, settlements, users, sessions and secrets were not changed.

## Run 18 — fresh package, deployment and D1 baseline — 2026-12-12T07:25:01+07:00

- Reopened Library file `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`. Recomputed archive SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (exact match). `unzip -t` passed. Manifest declares 64 payload files; all 64 relative paths, byte lengths and SHA-256 values verified with zero mismatches. Root README and active master plan, product decisions, 11 December revision, Admin Winrate specification, Gate 0 checklist, data contract, QA acceptance and change-control were reopened; `99_ARSIP_NON_AKTIF` was excluded.
- Current repository `aryaandrayugabali01-hue/bin`: `main` = `1f05f2d08072441ac14f5890cfcab4c39efcd66b`. Existing audit branch `audit/gate0-v11` was `655c4a7e8fce9e78dc5ea0a5d656c5984e197dfa` before this run's evidence writes. Fresh public evidence files were committed on the same branch: screenshot base64 `7c19a00c5111733fba316d7be529330651d9a611`, metadata `90471628502b36985635abc23d1ef24685161945`.
- Cloudflare architecture refresh: existing Worker `biner`, active version ID `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, 100% traffic; existing custom domain `biner.my.id`; D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Live Worker settings were read by name/type only. Secret-text bindings observed: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; D1 binding `DB`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding appeared. No secret values were requested.
- Fresh production D1 read-only snapshot: 18 application tables plus `d1_migrations` (Cloudflare metadata reports 19 tables; platform internal `_cf_KV` is separate); 22 applied migrations through `0022_dipay_qris_invoices.sql). Aggregate SELECTs: 1 ACTIVE Admin, 3 ACTIVE Members, `owner_guard=0`, `wallets=18`, `ledger=0`, `positions=0`, `user_notifications=0`. No Koin/round/policy/batch schema exists in the table inventory.
- Every D1 query was SELECT-only; observed metadata for all calls: `rows_written=0`, `changes=0`, `changed_db=false`; database size remained 319,488 bytes.
- Mode: production metadata/read-only inspection, SELECT-only D1, public Browser Rendering capture, and audit-branch evidence/report commits. No production Worker, D1, balance, ledger, round, settlement, user, session or secret was changed.


## Run 19 — refreshed identity and read-only production snapshot (2026-12-12T08:36:00+07:00)

- Reopened the exact authoritative Library archive `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` matched. `unzip -t` passed; all 64 manifest payload paths, byte lengths and SHA-256 values passed.
- Repository: `main`=`1f05f2d08072441ac14f5890cfcab4c39efcd66b`; existing audit branch pre-write commit `ceea27c9222731850e3a7467e94bb5b4c61367dc`. GitHub compare reports 522 commits ahead / 2 behind; the existing audit diff is confined to `docs/gate0/**`.
- Cloudflare read-only architecture refresh at `2026-12-12T01:35:59.500Z`: Worker `biner`, active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` at 100%, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; custom domain `biner.my.id`; binding `DB` points to existing D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 read-only snapshot: 18 application tables plus `d1_migrations` (19 listed table objects), 22 applied migrations through `0022_dipay_qris_invoices.sql`; aggregate role/status counts: 1 ACTIVE Admin and 3 ACTIVE Members; `owner_guard=0`, `wallets=18`, `ledger=0`. No Koin/round/policy/batch/reservation/settlement table names were returned.
- D1 query mode was SELECT/PRAGMA-read-only only. All executed query metadata reported `rows_written=0`; no DDL/DML, migration, provisioning, balance, ledger, round, settlement, user, session, secret or Worker change occurred. Mode remains production metadata/read-only plus isolated QA evidence.


## Run 20 — identity, secrets-name and source baseline refresh — 2026-12-12T09:30:22+07:00

- Authoritative archive reopened from Library path `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP CRC/integrity test passed; manifest declares 64 payload files and all 64 sizes/SHA-256 hashes passed; root README SHA-256 `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.
- Repository current main: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`. Existing documentation-only audit branch: `audit/gate0-v11`. Current-main source blobs: `src/index.js` `3404333204784e93bfa5aaba4bcc00dd12041dae`, `src/ui.js` `69928dc7dc539207d15e042b90d11c15574256d0`, `package.json` `1ea736de9b20ea4923714895b04354ccdd27557a`, `wrangler.jsonc` `e413ba3f6f7005e860617ee98336f97a177cdfd5`, deploy workflow `396d8d33421a8c761d3e393ef58e08acd7ce5dc1`.
- Cloudflare architecture read at `2026-12-12T02:30:22.094Z`: Worker `biner`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` at 100%; deployment created `2026-12-11T08:55:44.383269Z`. Existing domain `biner.my.id`; D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Fresh Worker secret-name-only read: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner-specific `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY` binding. Secret values were not read.
- D1 fresh read-only snapshot: 18 application tables + `d1_migrations`, 22 applied migrations through `0022_dipay_qris_invoices.sql`; 1 ACTIVE Admin, 3 ACTIVE Members, owner_guard 0, wallets 18, ledger 0, sessions 3, idempotency rows 0. Every D1 statement was read-only; `rows_written=0`, `changed_db=false`.
- Mode: production identity/metadata and aggregate-only read; QA evidence limited to existing draft PR CI/local isolated D1. No production code, public/auth page, Worker, D1 schema/data, account, balance, ledger, round, settlement or secret value changed.


## Identity refresh — 2026-12-12T13:32:00+07:00 (Asia/Jakarta)

- Authoritative ZIP reopened from Library and materialized for inspection; SHA-256 exactly 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; ZIP integrity test PASS.
- Current GitHub main HEAD: 1f05f2d08072441ac14f5890cfcab4c39efcd66b. Existing audit branch: audit/gate0-v11; prior branch checkpoint commit ca527d6ee9982acd6b958c5c3ee722497f74dc15. Audit branch remains documentation/evidence only.
- Worker biner: deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, version 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5, 100% traffic; domain biner.my.id; D1 binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Mode: source review and read-only Cloudflare/D1. No production writes, migrations, deployments, or authenticated state-changing requests.


## Run 26 identity refresh — 2026-12-12T14:34:00+07:00

- GitHub main: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- Worker `biner`: deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`; deployment strategy percentage with 100% assigned to that version.
- Worker settings bindings (names/types only; secret values not read): `ADMIN_PASSWORD` secret_text, `ADMIN_USERNAME` secret_text, `DB` D1 database UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, `GOOGLE_CLIENT_ID` secret_text, `GOOGLE_CLIENT_SECRET` secret_text. No `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD` binding was present in this settings response.
- D1 SELECT-only snapshot: 58 sqlite_master objects; 18 application tables plus d1_migrations; catalog also contains internal _cf_KV plus internal `_cf_KV`; 22 migrations through `0022_dipay_qris_invoices.sql`; `owner_guard=0`, active Owner=0, active Admin=1, active Member=3. Every query reported `rowsWritten=0`; `changed_db=false`.
- Domain: `https://biner.my.id`. Mode: production identity read-only; no authenticated mutation or deployment performed.


## Run 50 — production identity refresh — 2026-12-12T15:44:29+07:00

- Worker `biner`: active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, active deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, 100% traffic. Deployment created `2026-12-11T08:55:44Z`.
- Domain routes: `biner.my.id/*`, `www.biner.my.id/*`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Logs/traces enabled; previews disabled. No service binding/queue shown in Worker diagram.
- See `evidence/d1-schema-owner-guard-20261212.md` for the fresh deployment and D1 snapshot. Production unchanged.


## Run 59 — identity and read-only deployment snapshot — 2026-12-12T18:31:11.200+07:00 (Asia/Jakarta)

- Authoritative Library archive BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; unzip -t PASS; manifest payload 64/64 byte-length and SHA-256 checks PASS.
- GitHub main: 1f05f2d08072441ac14f5890cfcab4c39efcd66b. Existing audit/gate0-v11 before this report update: 92786a96613c9965ac686a0a8b1402d01ec1462d.
- Cloudflare Worker biner: deployment 96b26110-9432-4d9d-915b-2e7193fd9c54, active v65 50c0d0f0-2d1e-4e5f-8802-cfa307043fd5 at 100%; domain biner.my.id; D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Fresh Worker settings returned binding names/types only: ADMIN_PASSWORD, ADMIN_USERNAME, DB (D1), GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner-specific credential/bootstrap binding was present; no secret value was read.
- Fresh D1 schema SELECT returned 19 application/migration tables plus internal _cf_KV; d1_migrations has 22 rows and latest 0022_dipay_qris_invoices.sql. Aggregate-only SELECT returned owner_guard=0, active Owner=0, active Admin=1, active Member=3, sessions=3.
- D1 metadata: rowsRead=102 for schema inventory and rowsWritten=0; aggregate query rowsRead=38 and rowsWritten=0. Both were SELECT-only. changed_db=false.
- Production mode remained read-only. No DDL/DML, migration, provisioning, secret read, deployment, restore, balance/ledger/round/settlement/user/session change occurred.


## Progress ledger — G0-PUBLIC-BASELINE-059 — 2026-12-12T18:31:41.992+07:00

| Field | Result |
|---|---|
| Task ID | G0-PUBLIC-BASELINE-059 |
| Work branch | audit/gate0-v11 |
| Main baseline | 1f05f2d08072441ac14f5890cfcab4c39efcd66b |
| Audit branch before report updates | 92786a96613c9965ac686a0a8b1402d01ec1462d |
| Evidence commits | 99e6c5bf9af7abf3e3e8ac10097f7fcdcb5d6e4f; ede681b3f0edfe8ad9443b16ea51352782898eb5; 92786a96613c9965ac686a0a8b1402d01ec1462d |
| Report commits | PUBLIC_BASELINE 2c36e4898b469b4c97ef4bf795a8bdb9d3330cf9; GATE0_DECISION ee7d909a8fad889f79abcf4c6bb07d621127d1c4; GATE0_BASELINE 1be58a13a8d4a552c09bf3a7506a2399cf8e1f2f; AUTH_ISOLATION_AUDIT 5ee76f227215809e3a32914dcc6cad8694f59cef; QA_RELEASE_BASELINE c1ae4a2c6a038a5073767e44b7faa55698cf10f1 |
| Commands/tests | sha256sum exact ZIP; unzip -t; manifest SHA-256/size verifier 64/64; Cloudflare Browser Run Playwright 38-route GET smoke; D1 SELECT-only schema and aggregate queries; Cloudflare GET Worker settings/deployments/versions/Time Travel bookmark; GitHub release and PR review inventory |
| Test results | ZIP integrity PASS; manifest 64/64 PASS; public smoke 38 routes: 37 HTTP 200, 1 expected MOU 404, 0 navigation errors; screenshot 390×844 SHA-256 635e9c2f5a24c61259b4fe71441ce8e2584fa81343d5fc88b6c8492f57686a3c; D1 rows_written=0 |
| Files updated | Three evidence files under docs/gate0/evidence/public/; docs/gate0/PUBLIC_BASELINE.md; GATE0_DECISION.md; GATE0_BASELINE.md; AUTH_ISOLATION_AUDIT.md; QA_RELEASE_BASELINE.md |
| Outcome | Current public route status and fresh screenshot recorded; historical approved screenshot comparison remains BELUM DIKETAHUI; Owner production readiness and rollback remain NO-GO/PARTIAL |
| Production impact | Public/auth pages NO; Worker NO; D1 schema/data NO; balances/ledger/rounds/settlements/users/sessions NO; secrets values NO; deployment/restore NO |
| Blockers | No approved historical screenshot reference or numeric diff; Owner bindings absent and owner_guard=0; rollback runbook and restore/retention evidence incomplete |
| Next task | G0-ROLLBACK-BASELINE-060 |



## Run 60 — read-only rollback identity refresh — 2026-12-12T19:31:12+07:00 (Asia/Jakarta)

- Repository main: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch before this run: `730ddea7708e8bd145f609fd9f36d2b07aa8db96`.
- Worker `biner`: active deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, v65 `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5` at 100%; previous deployment `37de8b00-b381-4313-b99f-d1671c47bffd`, v64 `921bb7a3-0e26-43e5-8f6b-85911d1364c7` at 100%.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; metadata reports 19 tables. Current Time Travel bookmark: `00000225-00000000-0000513f-b6506cfc90d8c257e76829d450930747`.
- Time Travel GET verified timestamp bookmarks at 2026-12-08T17:00Z, 2026-12-09T00:00Z, 2026-12-10T00:00Z, 2026-12-11T00:00Z and 2026-12-12T00:00Z. Retention horizon remains BELUM DIKETAHUI.
- Mode: production read-only; no D1 query mutation, DDL/DML, deployment, restore, or traffic shift.


## Run 70 identity refresh — 2026-12-12T23:22:11+07:00

- Repository main: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch pre-write: `audit/gate0-v11` at `dd32208f81781f413a1a344e5abb928cf8e8e978`.
- Worker `biner`: deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% traffic; custom domain `biner.my.id` and D1 binding `DB`.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production/APAC, 19 user tables, 22 applied migrations.
- Inspection mode: read-only Cloudflare API + SELECT-only production D1 queries. `rows_written=0`; `changed_db=false`.



## Run 93 — Worker deployment provenance and rollback — 2026-12-13T00:37:34.508+07:00 (Asia/Jakarta)

- Active v65 maps to GitHub Actions #432 and commit `e11a6a5e5370b452828a695d638af722f05c9adf`; current main is one docs-only commit ahead. v64 is code-identical; v63 is the first distinct previous version and predates only the Admin Winrate UI refinement. All 22 migrations were applied before v63.
- Deploy workflow validates before deploy but has no canary/automatic rollback. Manual rollback creates a 100%-traffic deployment and does not revert D1. No rollback rehearsal executed.
- Evidence: `docs/gate0/evidence/worker-deployment-rollback-baseline-20261213-0037wib.md`. Release/rollback remains PARTIAL/NO-GO.

**Next exact task:** `G0-DEPLOYMENT-ROLLBACK-QA-094` — prepare/verify rollback acceptance in isolated QA only; no production rollback.


## Source-to-deployment identity update — 2026-12-13T00:37:34.508+07:00

- Worker v65 deployment maps to GitHub Actions #432 and source commit `e11a6a5`; main head differs only by a docs-only commit. Evidence: `docs/gate0/evidence/worker-deployment-rollback-baseline-20261213-0037wib.md`.


## Historical Worker version mapping — 2026-12-13T00:38:24.954+07:00

- v63 ↔ commit `23fd0943` / Actions #315 (validate + deploy SUCCESS); v64 ↔ `db34a260` / #319 (SUCCESS); v65 ↔ `e11a6a5` / #432 (SUCCESS). v63 is a prior production-deployed, CI-validated version; it predates only the Admin Winrate UI refinement commit. Evidence: `docs/gate0/evidence/worker-deployment-rollback-baseline-20261213-0037wib.md`.

## Run 101 — provider configuration evidence — 2026-12-13T03:45+07:00

- Reopened `.dev.vars.example` and `wrangler.jsonc` on main. The template documents Admin, Owner bootstrap and Google OAuth credentials/redirect URI; it contains no `DIPAY_MODE`, `DIPAY_API_KEY` or `DIPAY_SANDBOX_API_KEY`. `wrangler.jsonc` contains the existing D1 binding and no `vars` block.
- Cloudflare Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Dipay or Owner bootstrap secret names returned. No secret values retrieved. Worker plain-text vars were not inspected; actual runtime Dipay readiness remains BELUM DIKETAHUI.
- Google redirect URI in the example is `https://biner.my.id/api/auth/google/callback`; actual production plain-text override and Google Console authorized URI registration remain BELUM DIKETAHUI.
- Provider configuration review is complete for repository templates and secret-name inventory; external provider account registration remains unverified.



## Run 126 — Owner bootstrap / identity refresh — 2026-12-13T04:28:32+07:00 (Asia/Jakarta)

- Reopened the exact authoritative Library ZIP; SHA-256 matches `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. `unzip -t` PASS; MANIFEST payload verification 64/64 sizes and SHA-256 PASS; root README SHA `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`.
- Current main `1f05f2d08072441ac14f5890cfcab4c39efcd66b`; audit branch pre-write `e100e1b67a39f0e464b1c5cbaa6d3c9ebe36dc0e`; evidence commit `2ba590443bba6200830449fd92d85c02f34264bc`.
- Worker `biner`: active v65 `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, 100% traffic; domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker settings read-only refresh exposed secret names only: ADMIN and Google OAuth credentials; no `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, or `OWNER_PASSWORD`; no plain-text vars. No secret values read.
- Fresh D1 SELECT-only snapshot: 19 tables, 22 migrations through `0022_dipay_qris_invoices.sql`; active roles 1 Admin / 3 Member / 0 Owner; `owner_guard=0`; 3 sessions; 18 zero-unit legacy wallet rows; zero ledger/positions/deposit/withdrawal/exchange/idempotency rows; no Koin tables. Query metadata `rowsWritten=0`; `changed_db=false`.
- Evidence: `docs/gate0/evidence/owner-bootstrap-regression-20261213-0428wib.md`.
- Inspection mode: read-only production Cloudflare/D1 and GitHub GET; audit branch documentation write only. No production resource or account data was changed.
- Overall Gate 0 remains NO-GO; Owner bootstrap production readiness remains NO-GO.

**Next exact task:** `G0-KOIN-CANDIDATE-CURRENT-HEAD-127`.


## Run 127 — identity and read-only production refresh

- Package verified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`, manifest 64/64.
- Current main: `1f05f2d08072441ac14f5890cfcab4c39efcd66b`.
- Worker `biner`: deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`; version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100%.
- Domain `biner.my.id`; D1 `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 read-only snapshot: 19 tables / 22 migrations; Koin tables absent; `rows_written=0`, `changed_db=false`.
- Evidence: `evidence/koin-technical-state-no-auto-refund-20261213-0533wib.md`.

## Run 128 identity refresh — 2026-12-13T06:23:24+07:00

- Authoritative ZIP: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS; manifest 64/64.
- Current main SHA: `a494b9dc2a75fa9232e41f9dcc017df5ea004ace`.
- Worker `biner`: deployment `0b0ab833-66c6-4ba5-b2ee-7240c053081a`; active version `33d23243-0ed8-4ec7-85f7-25a2f22fcfc2`; 100% traffic; custom domain `biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 19 tables including migration metadata; 22 migrations, latest `0022_dipay_qris_invoices.sql`.
- Current read-only snapshot: 1 Admin, 3 Members, 18 legacy wallet rows, 0 legacy ledger, 0 positions, 0 owner_guard, 0 notifications; no Koin/winrate tables. Every SELECT reported `rows_written=0`; `changed_db=false`.
- Candidate PR #38 remains draft/unmerged. Exact head `daf7863721870d19c1e8f2a383d506002a3b1f90`; strict Admin write readiness test added; exact-head CI unavailable. Koin technical recovery remains NO-GO.
- No public/auth page, production Worker, D1 schema/data, balance, ledger, round, settlement, user, session, secret, migration or deployment was changed.

## Run 129 production deployment refresh — 2026-12-13T06:29:30+07:00

- Current main: `431a01a8738d7545fa4ba40d4486e43927562db0`, merged PR #47.
- GitHub Actions #661: validate SUCCESS; deploy existing Worker SUCCESS.
- Active Worker `biner`: deployment `28c72031-a199-4df6-a508-f96a502fe7d3`; version `e351eadc-1f96-475b-b238-1576beef7673`; 100% traffic; domain `biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration 0022; no Koin tables. Post-deploy SELECT-only verification reported `rows_written=0`.
- PR #47 removed 1,360 lines from `src/index.js`; UI and legal-page source blobs remained unchanged. Existing 410 guard and public root/privacy/terms routes remain.
- PR #38 candidate remains draft/unmerged, head `daf7863721870d19c1e8f2a383d506002a3b1f90`, base is stale and mergeable=false; production Koin API/schema/DO binding remain absent.
- The Worker deployment was detected from merge/Actions #661; it was not initiated by this audit run.

## Run 130 Owner readiness refresh — 2026-12-13T06:34:01+07:00

- Current production main `431a01a8738d7545fa4ba40d4486e43927562db0`; Worker active version `e351eadc-1f96-475b-b238-1576beef7673`, deployment `28c72031-a199-4df6-a508-f96a502fe7d3`, 100% traffic.
- Live Worker settings names/types: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap key binding.
- Live D1 has 1 Admin, 3 Members, `owner_guard=0`; no Owner initialized.
- Owner bootstrap is unreachable from a Member session in current main (`src/index.js:577`); candidate fix/test is PR #48, head `039bbe00d32d53b0d9d3f55edf6220044b4eaaaa`, CI #662 in progress.
- `BINER_BOOTSTRAP_KEY` provisioning remains a controlled release prerequisite and was not changed.

## Run 131 verification refresh — 2026-12-13T06:35:48+07:00

- PR #48 exact head `61db253f8c0a0daca4710d13e8a6a7d451403ac8` passes Actions #663: 290/290; deploy skipped.
- Current production Worker remains at PR #47 deployment `28c72031-a199-4df6-a508-f96a502fe7d3`, version `e351eadc-1f96-475b-b238-1576beef7673`, 100% traffic.
- Owner bootstrap fix is non-production; `BINER_BOOTSTRAP_KEY` absent; no Owner account/guard initialized.
- Koin Market Reference remains unimplemented in production; legacy chart query is 410 and required symbol/timeframe set does not match.

## Run 133 zone security refresh — 2026-12-13T06:38:05+07:00

- Cloudflare zone `biner.my.id` id `14bdf0d7d8a1d0a4cc70618c347eb0d6`.
- `security_header.strict_transport_security.enabled=false`; `always_use_https=off`; `ssl=full`; `automatic_https_rewrites=on`.
- Worker emits nosniff, Referrer-Policy, X-Frame-Options and Permissions-Policy; no HSTS header in code.
- No zone setting changed.

## Run 136 current production refresh — 2026-12-13T06:40:41+07:00

- Main: `109877939349191b5951fd765bf57c581642762e` (PR #49 merge).
- Worker `biner`: deployment `d8e65006-47a5-4c3d-92a0-5f6d3df20f62`; active version `86341029-6c4e-4b1a-9c61-1e2f09ccecb0`; 100% traffic; domain `biner.my.id`.
- D1 `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 22 migrations; latest 0022; 19 application tables + 2 SQLite internal.
- Post-PR #49 source removed retired MOU/financial polling; public shell/legal source unchanged. No D1 changes.
- PR #50 Member notification render fix CI #668 passed 287/287; deploy skipped.
- PR #51 Owner bootstrap fix is based on current main; Actions #669 pending.


## Revalidation Run 138 — 2026-12-13T06:51:47.326+07:00

- Exact authoritative ZIP SHA verified; archive integrity PASS.
- Current main: `109877939349191b5951fd765bf57c581642762e`.
- Worker `biner`: deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic.
- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; 19 application tables, 22 migrations, latest 0022. No Koin/Winrate tables.
- Mode read-only. D1 query metadata: rowsWritten=0; changed_db=false.
- Evidence: `docs/gate0/evidence/koin-reconciliation-admin-write-gate-20261213-0651wib.md`.


## Run 140 — production identity refresh (2026-12-13T07:32:29+07:00)

- Main HEAD `109877939349191b5951fd765bf57c581642762e`; Worker `biner` version 71 `86341029-5724-49d2-8f1d-5a91d4e4109b`, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, traffic 100%.
- Worker Domains API confirms `biner.my.id` → `biner` production. D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Zone HSTS disabled; Always Use HTTPS `off`; SSL `full`. No setting changed.
- D1 SELECT-only snapshot: 19 application tables, 22 migrations, latest `0022_dipay_qris_invoices.sql`; Owner 0, owner_guard 0; no Koin/Winrate tables; rows_written=0, changed_db=false.
- Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner/bootstrap names absent. Values were not read.
- Evidence: `evidence/gate0-run140-current-main-domain-d1-ui-qa-20261213-0732wib.md`.

## Run 141 — refreshed identity and runtime snapshot (2026-12-13T08:37:57.499+07:00)

- Reopened authoritative ZIP; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS; MANIFEST 64/64 files verified by byte length and SHA-256.
- Current main `109877939349191b5951fd765bf57c581642762e`; audit branch `audit/gate0-v11` remains isolated. Current Worker `biner` version `86341029-5724-49d2-8f1d-5a91d4e4109b`, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, 100% traffic. Domain `biner.my.id` maps to this Worker.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Mode remains read-only production inspection; no mutation.
- Zone settings rechecked: SSL `full`, Always Use HTTPS `off`, HSTS disabled. No settings changed.
- Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner bootstrap secret names remain absent. No secret values read.
- Evidence: `evidence/gate0-run141-live-public-d1-market-20261213-0837wib.md`.

## Run 141 — D1 Time Travel availability

- D1 `biner-db` reports `version=production`. Read-only current bookmark GET and historical bookmark GET for `2026-12-12T23:00:00Z` both succeeded. Raw bookmark values are not stored in the audit repository.
- Cloudflare Time Travel retention is 7 days on Workers Free or 30 days on Workers Paid; account plan tier remains BELUM DIKETAHUI. Restore is an in-place destructive operation and was not called.
- Evidence: `evidence/gate0-d1-time-travel-readiness-run141.md`.

## Run 142 — current identity and local D1 restore CI evidence (2026-12-13T09:29:29+07:00)

- Authoritative ZIP reopened from Library; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 65 ZIP entries, archive integrity PASS, 64 manifest file hashes/lengths PASS. Active README: `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`.
- Current main: `109877939349191b5951fd765bf57c581642762e`; audit branch before this run: `cb57e7003566736ba9b6add504c9de0d0287cf39`.
- Worker `biner`: deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic. Domain `biner.my.id` mapping remains the Run 141 verified binding; no domain mutation.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; database version `production`; current bookmark GET succeeded.
- Fresh SELECT-only schema inventory: 18 application tables, `d1_migrations`, and internal `_cf_KV`; 22 applied migrations, latest `0022_dipay_qris_invoices.sql`; no Koin/round/Winrate tables. D1 metadata `rowsWritten=0`; `changed_db=false`.
- Local D1 migration/export/restore was verified from PR #40 candidate CI #597; evidence: `evidence/gate0-local-d1-restore-ci-run142.md`. This does not constitute production Time Travel restore proof.
- Inspection mode: production identity and schema read-only; CI rehearsal used an isolated GitHub Actions runner and local D1 state.

## Run 143 — Worker rollback compatibility precheck

- Timestamp: 2026-12-13T10:26:56+07:00 (Asia/Jakarta); production identity/version metadata read-only.
- Current main: `109877939349191b5951fd765bf57c581642762e`; parent: `431a01a8738d7545fa4ba40d4486e43927562db0`.
- Worker `biner`: v71 `86341029-5724-49d2-8f1d-5a91d4e4109b`, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, 100% current traffic.
- Previous candidate: v70 `e351eadc-1f96-475b-b238-1576beef7673`, deployment `28c72031-a199-4df6-a508-f96a502fe7d3`; historical deployment record shows 100%.
- Both version records have identical runtime (`2026-11-16`, `nodejs_compat`, `standard`) and D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; secret binding names are identical. No values read.
- D1 remains at 22 applied migrations ending `0022_dipay_qris_invoices.sql`; current main commit changed only source/UI and tests, no migration files.
- Exact source Git SHA for Worker v70 is not exposed by Cloudflare version metadata; timing is consistent with parent commit but is not proof.
- Evidence: `evidence/gate0-worker-rollback-compatibility-run143-20261213.md`.
- Result: binding/runtime precheck PASS; schema compatibility precheck PASS WITH LIMITATION; operational rollback NOT RUN. Gate 0 remains NO-GO.
- D1 statements were SELECT-only; `rows_written=0`, `changed_db=false`. No traffic, Worker, D1, user, session, or public/auth changes.

## Run 143 — production D1 export retrieval check

- A fresh D1 `d1`-compatibility export completed and uploaded one part. A one-hour signed URL was returned but is not retained in the audit repository.
- Direct signed-URL retrieval returned HTTP 403; Cloudflare R2 bucket-list API returned 403 code `10042` because R2 is not enabled for the account. Container DNS also could not resolve the R2 host.
- Follow-up SELECT after export succeeded; `d1_migrations=22`, `rows_written=0`, `changed_db=false`.
- Production export completion PASS; artifact retrieval/import/restore remains blocked. No D1 restore, R2 creation, or production mutation.
- Evidence: `evidence/gate0-production-d1-export-restore-blocker-run143-20261213.md`.

## Run 145 — fresh deployment identity recheck

- Timestamp: 2026-12-13T11:28:40.467+07:00 (Asia/Jakarta).
- Authoritative package SHA and 64/64 manifest payload hashes verified; ZIP integrity PASS.
- Current main: 109877939349191b5951fd765bf57c581642762e.
- Worker biner: version 86341029-5724-49d2-8f1d-5a91d4e4109b, 100% traffic; deployment d8e65006-b952-4e01-b5fa-4ec8c6176d65.
- Domain biner.my.id; D1 biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, binding DB.
- Mode: source/CI review plus read-only production metadata and SELECT-only D1 inspection.
- Evidence: evidence/gate0-run145-pr53-review-d1-schema-20261213.md.


## Run 146 — current production identity and Owner prerequisites

- Timestamp UTC: 2026-12-13T05:33:50.846Z; Asia/Jakarta: 2026-12-13, 12:33:50 WIB.
- Authoritative ZIP reopened and SHA-256 verified; 64/64 manifest payload hashes PASS.
- Main SHA: `109877939349191b5951fd765bf57c581642762e`.
- Worker `biner`: deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, traffic 100%; domain `biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 22 applied migrations; 19 tables including `d1_migrations`.
- Production secret binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner/bootstrap secret names present; no secret values read.
- Active Owner=0; owner_guard=0; system_control.is_paused=0.
- All D1 statements were SELECT-only; rows_written=0; changed_db=false.
- Evidence: `evidence/gate0-owner-bootstrap-security-hardening-run146-20261213.md`.


## Run 147 — refreshed production identity

- Timestamp UTC: 2026-12-13T06:26:52Z; Asia/Jakarta: 2026-12-13 13:26:52 WIB.
- Authoritative ZIP reopened; SHA-256 exact; archive integrity and 64/64 manifest payload verification PASS.
- Main baseline from current PR base metadata: `109877939349191b5951fd765bf57c581642762e`.
- Candidate Owner bootstrap PR #51 head: `162967922317030fb924d32fb0e8af4734d75626`; branch `fix/gate0-owner-bootstrap-main-20261213-current`; unmerged and undeployed.
- Worker `biner`: deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, traffic 100%; domain `biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 22 applied migrations; 19 tables; production version; APAC; read replication disabled.
- D1 read-only schema/count queries: rows_written=0; no production mutation.
- Time Travel current/historical bookmark reads succeeded at sampled dates from 2026-12-08 through 2026-12-12; no restore was attempted.
- Evidence: `evidence/gate0-run147-owner-atomic-admission-d1-time-travel-20261213.md`.


## Run 148 — identity and production snapshot

- Timestamp UTC: 2026-12-13T07:27:47.366Z; Asia/Jakarta: 2026-12-13T14:27:47+07:00.
- Authoritative ZIP SHA-256 reverified; manifest 64/64 file hashes and byte lengths PASS.
- Main SHA: `109877939349191b5951fd765bf57c581642762e`.
- Worker `biner`: deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, traffic 100%; custom domain `biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 22 applied migrations, latest `0022_dipay_qris_invoices.sql`; 19 application tables.
- Worker binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, DB, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap binding names absent.
- Production D1 read-only counts: Owner=0; owner_guard=0; no Koin-specific/round/policy/reservation/outcome schema. `rows_written=0`; no production mutation.
- Evidence: `evidence/gate0-run148-legacy-owner-singleton-guard-fix-20261213.md`.


## Run 148 — D1 recovery resource recheck

- Cloudflare D1 database listing confirms `biner-db` is the only BINER-specific D1; no separate BINER QA D1 target exists. Other listed databases belong to separate projects and were not used.
- Existing D1 Time Travel bookmark read: current bookmark available; historical bookmark at/before `2026-12-12T23:00:00Z` available. No restore operation was called.
- Existing R2 bucket list returned HTTP 403, Cloudflare error 10042: “Please enable R2 through the Cloudflare Dashboard.” No bucket inventory is accessible and no R2 resource was enabled/created.
- Production export/restore remains unverified; local D1 restore rehearsal evidence from prior CI remains separate from production recovery evidence.
- Timestamp: 2026-12-13T07:29:23.555Z.
- Evidence: `evidence/gate0-run148-legacy-owner-singleton-guard-fix-20261213.md` plus live API read results in this run.


## Run 149 — deployment and D1 identity recheck

- Worker deployment: `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`; traffic 100%.
- Existing Worker D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap binding names absent.
- D1 catalog: 18 application tables, 22 applied migrations; internal `_cf_KV` and `d1_migrations` are separate catalog entries. Read-only counts: users 4, owners 0, owner_guard 0, wallets 18, ledger 0, positions 0.
- Evidence: `evidence/gate0-run149-dedicated-owner-login-singleton-d1-catalog-20261213.md`.

## Run 150 — current-main, Worker and D1 revalidation

- Timestamp: 2026-12-13T09:30:41.845Z / 2026-12-13T16:30:41.845+07:00 (Asia/Jakarta).
- Authoritative ZIP SHA-256 reverified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64 payload files passed size and hash verification.
- Current `main`: `109877939349191b5951fd765bf57c581642762e`; existing audit branch `audit/gate0-v11` before this run: `142e7f96e1efc83029efb646c8d0588e44cfefff`.
- Worker `biner`: deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`; traffic 100%; domain `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 18 application tables plus migration metadata; 22 migrations through `0022_dipay_qris_invoices.sql`.
- SELECT-only counts: users 4; Owners 0; owner_guard 0; wallets 18; ledger rows 0; positions 0; sessions 3. No Koin balance/ledger/round/reservation/policy/batch/outcome schema exists.
- All D1 query metadata: `rows_written=0`; `changed_db=false`.
- Direct container HTTP smoke was blocked by DNS resolution error 6 for `biner.my.id`; no fresh HTTP status is claimed from this run. Prior fixed-viewport Browser Rendering evidence remains the public baseline.
- PR #51 candidate head `248841a585acf613ea67a2dbb2373bde907dc18a` fixes a local-D1 test-isolation P2; exact-head CI run #49092701854 passed 313/313 with both local-D1 integration tests; deploy skipped; Codex review pending.
- No production public/auth source, Worker, traffic, D1, balances, ledger, rounds, settlements, users, sessions, or secrets changed.


## Run 151 — current production identity refresh

- Timestamp: 2026-12-13T10:24:31Z / 2026-12-13T17:24:31+07:00 (Asia/Jakarta).
- Main SHA: `109877939349191b5951fd765bf57c581642762e`; audit branch pre-run head `2edcd05f3e0d41edffc2dff300da608e40ef03c5`.
- Worker `biner`: active v71 `86341029-5724-49d2-8f1d-5a91d4e4109b`, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, 100% traffic. Worker Domain API: `biner.my.id` → `biner`, production, enabled=true, previews_enabled=false.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 18 application tables + migration metadata + internal `_cf_KV`; 22 migrations through `0022_dipay_qris_invoices.sql`.
- SELECT-only counts: users=4, Owner=0, owner_guard=0, wallets=18, ledger=0, sessions=3. No Koin balance/ledger/reservation/round/policy/batch/outcome schema. `rows_written=0`; `changed_db=false`.
- Worker binding names only: DB, ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap binding names absent; no secret values read.
- PR #51 exact head `248841a585acf613ea67a2dbb2373bde907dc18a` passes Actions `49092701854`: check PASS; tests 313/313; both local-D1 integrations PASS; deployment SKIPPED. General Codex review found no major issues; explicit security review pending.
- No production mutation or deployment. Overall Gate 0 remains NO-GO.
- Evidence: `evidence/run151-live-worker-d1-and-pr-review-20261213.md`.


## Run 152 — current identity and production D1 revalidation

- Timestamp: 2026-12-13T11:26:36Z / 2026-12-13T18:26:36+07:00 (Asia/Jakarta).
- Main SHA: 109877939349191b5951fd765bf57c581642762e; audit branch pre-run SHA: 6328b457e81c4bff5bfd48b4600de292f76201a6.
- Worker biner deployment d8e65006-b952-4e01-b5fa-4ec8c6176d65; active version 86341029-5724-49d2-8f1d-5a91d4e4109b (71), 100% traffic; custom domain biner.my.id enabled; previews disabled.
- D1 binding DB → biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Worker settings: compatibility date 2026-11-16; nodejs_compat; standard usage model. Secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner credential/bootstrap secret names; values not read.
- D1 catalog: 18 application tables plus d1_migrations and _cf_KV; 22 applied migrations through 0022_dipay_qris_invoices.sql. Read-only counts: users=4; Owners=0; owner_guard=0; wallets=18; ledger=0; sessions=3. No Koin/round/reservation/policy/batch/outcome schema.
- Cloudflare query metadata for all SELECT statements: rows_written=0; changed_db=false.
- Evidence: evidence/run152-package-worker-d1-and-pr-review-20261213.md.
- No production resource/data mutation or deployment.

## Run 153 — live identity revalidation

- Timestamp: 2026-12-13T12:27:06Z / 2026-12-13T19:27:06+07:00 (Asia/Jakarta).
- Package SHA and manifest: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; MANIFEST 64/64 payload entries and hashes PASS.
- Current main SHA: `109877939349191b5951fd765bf57c581642762e`; audit branch pre-run head: `57bef85c8219afda0be6f686457f44cfd2512e7c`.
- Worker `biner`: v71 / `86341029-5724-49d2-8f1d-5a91d4e4109b`, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, 100% traffic. `biner.my.id` enabled; previews disabled.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Current Worker settings show only the existing Admin/Google secret binding names; no Owner credential/bootstrap binding names. Secret values were not read.
- Production D1: 18 application tables, 22 migrations, 15 triggers; no Koin/round/policy/reservation schema objects. SELECT-only counts: users=4, active Owner=0, owner_guard=0, wallets=18, ledger=0, sessions=3, positions=0.
- SQL metadata for all statements: `rows_written=0`; `changed_db=false`.
- Evidence: `evidence/run153-live-cloudflare-d1-and-pr-review-20261213.md`.
- No production resources or data changed.


## Run 154 — live public/config, telemetry and D1 identity refresh

- Timestamp: 2026-12-13T13:36:11Z / 2026-12-13T20:36:11+07:00 (Asia/Jakarta); package SHA `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity and MANIFEST 64/64 PASS.
- Repository main: `109877939349191b5951fd765bf57c581642762e`; audit branch pre-run head: `876bc7646bcdb6f165ca36df0b4504622851103b`. Main CI/deploy run `49041397913` completed successfully.
- Worker `biner`: version 71 / `86341029-5724-49d2-8f1d-5a91d4e4109b`, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, 100% traffic. `biner.my.id` enabled; previews disabled; logs/traces enabled.
- Worker settings: compatibility date `2026-11-16`, `nodejs_compat`; binding names only `DB`, `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap binding names; secret values were not read.
- D1 `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 18 application tables, 22 applied migrations, 15 triggers; no Koin/round/reservation/policy/batch/outcome schema.
- Fresh SELECT counts: users=4, active Owner=0, owner_guard=0, wallets=18, ledger=0, sessions=3, positions=0, deposits=0, withdrawals=0, exchanges=0. Exact D1 Query API metadata: `rows_written=0`, `changed_db=false`, `changes=0`.
- Live Browser Rendering: `/` HTTP 200 at 390x844; `/favicon.svg` 301 -> favicon WebP 200; `/api/config` HTTP 200 with KOIN_PREVIEW, legacy disabled, realExecution false, Koin engine NOT_CONFIGURED, initialProvisioning 0, rounds disabled, Global/Per User Winrate NOT_CONFIGURED. `/terms-of-service` probe was Browser Rendering rate-limited (429); no origin status inferred.
- 24h dry telemetry API-path aggregation mapped current app API traffic and identified unmatched 401 probes; no raw headers or PII accessed. External consumers remain BELUM DIKETAHUI.
- Evidence: `evidence/run154-live-public-config-d1-telemetry-20261213.md`. No production or public/auth source changes.

### Run 154 follow-up — legal route evidence

- Browser Rendering `GET /terms` returned HTTP 200 at 390x844, title `Syarat dan Ketentuan | BINER`, 19,794 HTML characters (2026-12-13T13:40:58Z).
- A later `/privacy` Browser Rendering request was rate-limited (429 from the Browser Rendering API, not an origin status). 24-hour Worker telemetry observed `/privacy` 7x 200, `/terms-of-service` 4x 200, and `/privacy-policy` 4x 200.
- Public historical approval reference and pixel-diff/SSIM remain BELUM DIKETAHUI.


## Run 155 — current identity and read-only production snapshot (2026-12-13T21:31:04+07:00)

- Authoritative archive: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP/manifest integrity 64/64 PASS.
- Repository main: `109877939349191b5951fd765bf57c581642762e`; audit branch parent: `4885cf1cf75e2ae8e05af72873b8436da3a0d90b`; inspection mode read-only; audit artifacts only on `audit/gate0-v11`.
- Worker `biner` v71, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic; domain `biner.my.id` enabled.
- D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Read-only SELECT snapshot at `2026-12-13T21:28:14.557+07:00`: 22 applied migrations; active Owner 0; owner_guard 0; wallets 18; ledger 0; sessions 3. `rows_written=0`; `changed_db=false`.
- No production resource or data was changed.


## Run 156 identity refresh (2026-12-13 22:41:35 +07:00)

- Current main: `109877939349191b5951fd765bf57c581642762e`; Worker `biner` deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic.
- D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Worker settings expose secret names only; no Owner credential/bootstrap secret names, no tail consumers, and no service bindings.
- Audit branch `audit/gate0-v11` is DIVERGED from main (1499 ahead / 13 behind; merge base `db34a2608b48de7ac52a9d8d8c442a1dfd12feb1`). Keep it isolated; no merge/deploy.
- Exact package SHA and 64/64 manifest verification PASS. Evidence: `evidence/run156-control-login-security-hardening-telemetry-20261213.md`.


## Run 156 continuation — custom domain and alternate hostname (2026-12-13 22:47:10 +07:00)

- Cloudflare zone `biner.my.id` is ACTIVE; Worker Custom Domain ID `85cc90f0dbe7ecd9e6dbc8a6c86e87d91f981c8b` maps `biner.my.id` to service `biner`, environment `production`. Zone Worker Routes list is empty because this is a Worker Custom Domain, not a route entry.
- Worker `workers.dev` is enabled, previews disabled; account subdomain `premiumdigital-id`, giving alternate hostname `biner.premiumdigital-id.workers.dev`. Exact-host GitHub search returned zero connected-repository matches; reachability and runtime consumer ownership remain BELUM DIKETAHUI.
- Final PR #51 candidate head `403af36f0c7585ae3f658208a212b40f5d7d38a6`; exact-head CI run #49129635359 PASS, deployment SKIPPED. Evidence: `evidence/run156-control-login-security-hardening-telemetry-20261213.md`.


## Run 158 — live source/deployment identity and D1 snapshot (2026-12-13T16:43:13.936Z (2026-12-13T23:43:13.936+07:00, Asia/Jakarta))

- Authoritative package reopened: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip, SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. Internal MANIFEST.json lists 64 files; SHA-256 verification PASS 64/64. Root README and priority documents remain controlling.
- Current main commit: 109877939349191b5951fd765bf57c581642762e. PR #51 candidate branch head: 5ba86c0c3fdb0ba5e43ce1085b2d91990833d93b; candidate remains open/unmerged.
- Cloudflare production Worker version 86341029-5724-49d2-8f1d-5a91d4e4109b is at 100% traffic under deployment d8e65006-b952-4e01-b5fa-4ec8c6176d65 (created 2026-12-12T23:40:41.144535Z). Worker version source map was downloaded read-only; all 8 embedded source modules' Git blob SHA-1 values match the corresponding current main files 8/8. The deployed version is source-equivalent to main; version metadata does not carry a Git commit annotation.
- D1 biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, binding DB. Applied migration markers: 22, latest 0022_dipay_qris_invoices.sql. Time Travel bookmark endpoint returns an active bookmark; restore was not tested.
- Production settings expose secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. OWNER_USERNAME, OWNER_PASSWORD, and BINER_BOOTSTRAP_KEY are absent. D1 shows active Owner=0 and owner_guard=0.
- Run mode: read-only production inventory + isolated PR/CI QA. No production mutation, deploy, or secret update.

## Run 159 — exact package, production identity and D1 refresh (2026-12-14T00:59:23+07:00)

- Reopened `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; package SHA-256 exactly `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP integrity test PASS. Root README, master plan, final product decisions, 11 December revision, Admin Winrate specification and Gate 0 checklist were read. Manifest integrity: 64/64 entries verified, 0 missing, 0 mismatches.
- GitHub main remains `109877939349191b5951fd765bf57c581642762e`. Non-production PR #51 candidate branch `fix/gate0-owner-bootstrap-main-20261213-current` advanced to `9d389f05aa6c6371d5a6eed8c5841995f1d00dbe`; PR remains unmerged and undeployed. Audit branch before this append: `67520ebbe6467764592cfba1bd052c773790eaf8`.
- Cloudflare Worker `biner`: active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; fetched architecture confirms existing custom domain `biner.my.id` and D1 binding `DB` to `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Worker previews remain disabled. No deployment action was invoked.
- Fresh D1 Studio SELECT-only snapshot: 22 applied migrations; latest `0022_dipay_qris_invoices.sql`; users: admin=1, user=3, owner=0; owner_guard=0; wallets=18; ledger=0; positions=0; user_notifications=0; no table name matching Koin/coin/round/winrate/policy. Query metadata: rowsRead=82, rowsWritten=0. No DDL/DML, migration, provisioning, backup restore or secret mutation.
- Current production Owner readiness remains NO-GO: Owner credentials/bootstrap secret are not configured in the previously inspected production secret-name inventory; Owner row and owner_guard remain absent. The current SELECT confirms the row counts, not secret values.
- Candidate CI run `49144659110` / #742 was in progress at this capture; no PASS claim is made here.
- Production public pages, auth pages, Worker, D1, balances, ledger, rounds, settlements, users and secrets: unchanged.

### Run 159 follow-up — exact-head CI completion (2026-12-14T01:09:54+07:00)

- PR #51 candidate head: `62f1b6a941f764679d6855ad527d9e126e7e9c24`.
- GitHub Actions run #743 / ID `49144908746`: validation SUCCESS. Command chain `npm run check && npm test` completed; test summary 323 passed, 0 failed, 0 skipped. Existing Worker deployment job SKIPPED.
- PR review COMMENT posted as review ID `6321361610` against the exact head. It asks for re-review of addressed lockout/bootstrap findings and explicitly leaves distributed PBKDF2 verification and production Owner readiness open.
- No production Worker deployment, D1 write, secret provisioning, Owner creation or user mutation occurred.

### Run 159 follow-up — production secret-name inventory (2026-12-14T01:10+07:00)

Cloudflare Worker Secrets API was read-only queried for existing Worker `biner`. It returned four secret bindings, names and types only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (all `secret_text`). No secret values were requested, emitted or stored. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. This confirms the production Owner readiness blocker; no secret was created or changed.

### Run 159 follow-up — audit branch isolation check (2026-12-14T01:10+07:00)

- GitHub compare `main` → `audit/gate0-v11`: 1,560 commits ahead / 13 behind; 203 changed paths returned by compare, all 203 under `docs/gate0/**`, zero paths outside the Gate 0 documentation/evidence tree.
- This is a documentation-only audit branch diff. No source, public, auth, workflow, migration or production code path is changed on the audit branch.

## Run 161 — fresh identity and persistence snapshot (2026-12-14T02:33:52+07:00 Asia/Jakarta)

- Authoritative Library ZIP reopened from `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; archive SHA-256 matches `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP integrity passed; MANIFEST has 64 entries and all 64 file byte lengths/SHA-256 values match.
- Current `main`: `109877939349191b5951fd765bf57c581642762e`. Audit branch before this report append: `audit/gate0-v11` at `42dc947816494230e9aa4bc838a71e3b0baf1164`.
- Current production Worker: `biner`, deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, version `86341029-5724-49d2-8f1d-5a91d4e4109b` (v71), 100% traffic. Previous v70 version `e351eadc-1f96-475b-b238-1576beef7673`, deployment `28c72031-a199-4df6-a508-f96a502fe7d3`. Version metadata for v70 and v71 confirms the same existing D1 binding ID; no traffic change was made.
- Existing D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, Worker binding `DB`. Fresh read-only snapshot: 22 applied migrations through `0022_dipay_qris_invoices.sql`; 18 application tables plus migration ledger; Owner rows 0; `owner_guard` rows 0; wallets 18; ledger 0; positions 0; users 4. D1 query metadata: rowsRead 131, rowsWritten 0. No schema/data change.
- Current D1 Time Travel bookmark is available: `000002d1-00000000-00005140-fb9370a26a2b3c268433344adee1b388`. This is bookmark availability only; no restore request was executed.
- PR #51 exact head `62f1b6a941f764679d6855ad527d9e126e7e9c24` remains open/unmerged/undeployed. Exact-head CI #743 passed; a Codex review receipt on comment `7678022343` says “Didn't find any major issues.” GitHub review submissions show no formal APPROVE state; the distributed-IP PBKDF2 workload question remains documented and production Owner readiness is still absent.
- Change boundary: main/public/auth source unchanged; production Worker, D1, balances, ledger, rounds, settlements, users, sessions, and secrets unchanged.


## Run 163 — refreshed identity snapshot (2026-12-13T21:39:02.319Z (2026-12-14, 04:39:02 Asia/Jakarta))

- Authoritative ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` (verified).
- Production main SHA: `109877939349191b5951fd765bf57c581642762e`.
- Audit branch before this update: `9fdb7d85eb2f38f98ac7b3342ee8a8d45e088a21`.
- PR #51 working head: `63f4e826590f0ec6d7263621af018484d79034e2`; OPEN, not merged.
- Worker `biner`: active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic, created `2026-12-12T23:40:41Z`.
- Domain `https://biner.my.id`; D1 binding `DB`, database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 reports 22 applied migrations (latest id 22). Read-only schema query confirms `auth_attempts(key TEXT PRIMARY KEY, attempts INTEGER NOT NULL DEFAULT 0, window_started_at INTEGER NOT NULL, blocked_until INTEGER NOT NULL DEFAULT 0)`.
- Both D1 SELECT operations reported `rows_written=0` and `changed_db=false`. Production Worker/D1 unchanged.

## Run 164 — identity recheck (2026-12-14T05:01:16+07:00 Asia/Jakarta)

- Package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; MANIFEST 64/64 PASS.
- Repository main `109877939349191b5951fd765bf57c581642762e`; non-production PR #51 candidate head `624b8c35dc19f3d73dcc16d884e289a371b11364`; audit branch `audit/gate0-v11`.
- Domain `https://biner.my.id`; Worker `biner` active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic; last confirmed deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`.
- D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Inspection mode: production SELECT-only + PR branch QA. No production write or deployment.


## Run 165 — identity and D1 schema refresh (2026-12-14T05:25:36.255+07:00 Asia/Jakarta)

- Current production main remains `109877939349191b5951fd765bf57c581642762e`; PR #51 candidate head is `c8ca69c36dd193d18fcc7348dd8c54ce07cfc676` (OPEN/unmerged).
- Worker `biner`: active deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic.
- Domain `https://biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Fresh D1 read-only schema/count snapshot: 22 migrations; users admin=1/user=3/owner=0; owner_guard=0; wallets=18; ledger=0; positions=0; notifications=0; auth_attempts=0. No Koin/coin/round/winrate/policy/reservation table exists by name.
- D1 schema query reported `rows_written=0`, `changed_db=false`; all count queries reported `rows_written=0`. Time Travel bookmark availability is confirmed; restore was not run.
- Current Worker settings expose the existing DB binding and secret names only. Owner credential/bootstrap secret names are not present in the current binding list; no secret values were read.
- Evidence: `evidence/run165-auth-registration-ip-scope-20261214-0525wib.md`.
 

## Run 166 — current identity refresh (2026-12-14T06:23:41+07:00 Asia/Jakarta)

- Reopened the exact authoritative ZIP; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; MANIFEST 64/64 byte-length and SHA-256 checks PASS.
- Production main: `109877939349191b5951fd765bf57c581642762e`. PR #51 candidate: `0a2ae2a486b00d9e668b43028162801556ffbe66` (OPEN, unmerged, undeployed).
- Worker `biner`: deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic; custom domain `biner.my.id`.
- D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker settings expose secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner credentials/bootstrap names absent. Previews disabled; logs/traces enabled.
- Fresh D1 SELECT-only snapshot: 22 applied migrations; Admin=1, Member=3, Owner=0; owner_guard=0; wallets=18 (3 each BTC/ETH/HT/IDR/TEST/USDT, all units zero); ledger=0; positions=0; notifications=0; deposits/withdrawals/exchanges=0; system pause=0. No Koin/coin/round/winrate/policy/reservation table-name match.
- All D1 queries returned `rows_written=0`, `changed_db=false`. Mode: production read-only inventory + isolated PR CI; no production mutation.
- Evidence: `evidence/run166-gate0-live-refresh-20261214-0623wib.md`.


### Run 166 final audit-branch identity and scope verification

- Final audit branch HEAD before this note: `3bfeffacc5f87dc105ef958aead55c2df734af2a`.
- GitHub compare `main...audit/gate0-v11` after the Run 166 evidence and progress updates: 1,668 commits ahead / 13 behind; 215 changed paths returned, all 215 under `docs/gate0/**`, zero paths outside that directory.
- This confirms the audit branch contains only Gate 0 documentation/evidence relative to main; no application source, public/auth pages, migration, workflow, or deployment file is included.


## Run 167 — fresh production identity and D1 refresh (2026-12-14T07:26:11.082+07:00 Asia/Jakarta)

- Reopened exact Library package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 matched; `unzip -t` PASS; manifest 64/64 files matched byte lengths and SHA-256.
- Production `main`: `109877939349191b5951fd765bf57c581642762e`; audit branch pre-update: `89e0b37363671ff7f72498d8c09609bff60ad91f`; PR #51 candidate: `0a2ae2a486b00d9e668b43028162801556ffbe66` (OPEN, unmerged, undeployed).
- Worker `biner`: deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`; active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100%; domain `biner.my.id`; binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Current secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap names absent; no secret values read.
- Fresh production D1 SELECT-only refresh: 22 applied migrations; Admin=1, Member=3, Owner=0; owner_guard=0; 18 legacy wallet rows, all available/locked units zero; ledger/positions/notifications/deposit/withdrawal/exchange rows all zero; no Koin/coin/round/winrate/policy/reservation tables.
- Current D1 Time Travel bookmark GET succeeded; no restore was invoked. All D1 SELECT responses: `rows_written=0`, `changed_db=false`.
- PR #51 exact-head CI #773 PASS 334/334; deployment skipped. Two current P2 findings remain: compute-only proof-of-work is not an identity factor; CSPRNG source test cannot prove production secret provenance. PR #51 remains unmerged/undeployed.
- Evidence: `evidence/run167-gate0-live-auth-d1-refresh-20261214-0726wib.md`.

---

## Run 168 — fresh identity and read-only baseline (2026-12-14T08:34:09.805+07:00)

- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; MANIFEST 64/64 byte-length and SHA-256 checks PASS.
- Production main: `109877939349191b5951fd765bf57c581642762e`; PR #51 candidate head: `4c9ec91faf900a961a5f844483d04fa0cc6d6104` (non-production).
- Audit branch `audit/gate0-v11` before this evidence commit: `aeccc34f5633197b4dbcbb59c1b34ecccc162d1e`.
- Worker `biner`: deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, active version `86341029-5724-49d2-8f1d-5a91d4e4109b`, 100% traffic; domain `biner.my.id`; binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 read-only catalog: 19 tables (18 application + migration ledger); 22 migrations through `0022_dipay_qris_invoices.sql`; Admin=1, Member=3, Owner=0; `owner_guard=0`; wallets=18; legacy ledger=0; positions=0; notifications=0; no Koin/coin/round/winrate/policy/reservation table-name match. Wallet assets BTC/ETH/HT/IDR/TEST/USDT each have three rows and zero available/locked units.
- All D1 statements in this run were SELECT-only; `rows_written=0`, `changed_db=false`. No DDL/DML, migration, seed, provisioning, export, restore, balance, ledger, round, settlement, user, session, or secret mutation occurred.
- Browser Rendering screenshot captures and decoded-byte SHA-256 are in `evidence/run168-public-baseline-refresh-20261214.md`. Screenshot API does not expose per-navigation HTTP status; no 200 status is inferred from screenshot success.
- Gate 0 remains NO-GO: Koin schema/API/ledger/outcome, Koin A/B isolation, production Owner readiness, privileged identity factor, native D1 restore, production traffic rollback, and historical visual-diff provenance remain open.

---

## Run 168 addendum — deployed source provenance (2026-12-14T08:39:37.954+07:00)

- Cloudflare Worker v71 metadata endpoint returned version id `86341029-5724-49d2-8f1d-5a91d4e4109b` and version number 71, but no build id, source annotation, main module metadata or Git commit SHA. The deployment is known to be active at 100%, but the exact Git commit that produced v71 is **BELUM DIKETAHUI**.
- Repository `main` full SHA remains `109877939349191b5951fd765bf57c581642762e`; this is not asserted to be the exact source commit of deployed Worker v71.



---

## Run 169 — baseline identity and live resource refresh (2026-12-14T09:24:17+07:00)

- Authoritative ZIP: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; ZIP integrity PASS; manifest 64/64 PASS.
- Production repository main: 109877939349191b5951fd765bf57c581642762e.
- Gate 0 audit branch: audit/gate0-v11; evidence file evidence/run169-gate0-live-snapshot-20261214-0924wib.md.
- Worker biner: active version 71 (86341029-5724-49d2-8f1d-5a91d4e4109b), deployment d8e65006-b952-4e01-b5fa-4ec8c6176d65, 100% traffic; domain https://biner.my.id.
- D1 binding DB → biner-db, ID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Worker version metadata lacks a Git commit/build annotation. Exact source SHA for deployed v71 remains BELUM DIKETAHUI.
- Secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; no BINER_BOOTSTRAP_KEY binding. No secret values read.
- D1 direct read-only catalog: 18 application tables; 22 migrations; users 4 (Admin 1, Member 3, Owner 0); owner_guard=0; wallets 18; ledger 0; positions 0; sessions 3; notifications 0; no Koin/round/policy/reservation objects.
- All SQL was SELECT-only, rows_written=0, changed_db=false. No public pages, production Worker, D1, balances, ledger, rounds, settlements, users, sessions, or secrets were changed.
- PR #51 contains a non-production Owner OAuth recovery fix and tests; PR #58 is draft/unmerged and its migration is not applied. Neither is deployed.

---

## Run 170 — exact Worker provenance and live D1 refresh (2026-12-14T10:30:12+07:00 Asia/Jakarta)

- Reopened the exact authoritative ZIP; archive SHA matches. `unzip -t` PASS; manifest revision 7 verifies 64/64 payload files by byte length and SHA-256.
- Production main remains `109877939349191b5951fd765bf57c581642762e`.
- **Worker source provenance is now evidenced:** successful main push Actions run #49041397913 checked out that exact SHA; successful deploy job #150848513439 ran `npm run deploy` and logged current Worker Version ID `86341029-5724-49d2-8f1d-5a91d4e4109b`. Cloudflare deployment history maps that version to active deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, traffic 100%. The prior BELUM DIKETAHUI source mapping is closed by the deployment log, although the Worker version metadata itself still has no Git annotation.
- Domain `https://biner.my.id`; Worker `biner`, v71, 100%; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Fresh D1 metadata: production, 19 tables including internal `_cf_KV`; 22 applied migrations through `0022_dipay_qris_invoices.sql`; Admin=1 ACTIVE, Member=3 ACTIVE, Owner=0; `owner_guard=0`; wallets=18; ledger=0; no Koin/round/winrate/policy/reservation objects.
- D1 Time Travel current-bookmark GET succeeded. Bookmark is recorded in `evidence/run170-gate0-auth-oauth-worker-d1-20261214-1030wib.md`; no restore was invoked. All D1 SQL was SELECT-only with `rowsWritten=0`, `changed_db=false`.
- PR #51 exact-head candidate adds a correction for Owner Google OAuth routing/cookie namespace; CI #49206046214 and independent security re-review were pending at capture.
- Evidence file: `docs/gate0/evidence/run170-gate0-auth-oauth-worker-d1-20261214-1030wib.md`.
- Production public/auth pages, Worker, D1 schema/data, balances, ledger, rounds, settlements, users, sessions and secrets unchanged. No deployment, migration, provisioning, restore or traffic change.

## Run 172 identity refresh

- Captured 2026-12-14T12:32:29+07:00 (Asia/Jakarta). Production main remains `109877939349191b5951fd765bf57c581642762e`; audit branch parent was `8ad7571b92e1ab51f3da00ea9af2968fdde73b06`. Cloudflare confirms Worker `biner` deployment `d8e65006-b952-4e01-b5fa-4ec8c6176d65`, active version `86341029-5724-49d2-8f1d-5a91d4e4109b` at 100%, domain `biner.my.id`, and D1 binding `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. No production mutation.

---

## Run 174 — current repository, Worker and D1 identity (2026-12-14T14:37:14+07:00)

- Authoritative ZIP reopened: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; ZIP integrity PASS; MANIFEST 64/64 PASS.
- Repository main current full SHA: ee9762091a246d93b74f05bea7edd71e845ecb9d. Existing Gate 0 audit branch before this run: caf55f026fe44502ddf8449806d7cca0c69cca3b.
- PR #51 candidate branch: fix/gate0-owner-bootstrap-main-20261213-current; current head 26f7988d703a1c1d80f547a6013278b84db911d4; OPEN/unmerged.
- Production Worker: biner; custom domain https://biner.my.id; active version 72 (46d4ffe7-72bf-4570-98b2-73ac940b06aa), deployment a9431602-5bd5-4ddf-bc73-463b76cf1be6, 100% traffic. Version 72 script ETag is identical to version 71; compatibility date/flags and bindings unchanged.
- D1 binding DB -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Production settings expose secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner/bootstrap secret names are configured; values were not read.
- D1 SELECT snapshot: 19 application tables plus internal _cf_KV; 22 migrations, latest 0022_dipay_qris_invoices.sql; active Owner 0, Admin 1, Members 3; owner_guard 0; sessions 3; auth_attempts 0; user_notifications 0; wallets 18; ledger 0; positions 0.
- All production D1 statements were SELECT-only; rows_written=0 and changed_db=false. No production DDL/DML, migration, provisioning, balance/ledger/round/settlement mutation or restore occurred.
- Main commit ee9762 adds only a local D1 restore test; runtime source/config blobs match prior main. Its CI nevertheless redeployed Worker version 72, with identical script ETag.
---

## Run 174 late refresh — main and Worker v74 (2026-12-14T14:47:20+07:00)

- Main current full SHA: 4d7076d60e5ae93725893cc4b0bbd4ae0a5bdd6f. The latest main commit only changed the D1 backup/restore workflow to manual dispatch and a dedicated D1 backup token.
- Worker biner active version 74, ID f6cf84d8-7be2-415f-8a84-3b16fd232206, deployment de6a0a11-a099-4822-ad9d-3cd319a75841, 100% traffic. Script ETag remains identical to v71/v72; DB binding and runtime source unchanged.
- Existing Worker deploy workflow still auto-deploys on any main push; version 74 was created after a workflow-only main commit. PR #59 proposes a path gate and is OPEN/DRAFT; it has not changed production.
- D1 remains biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; no production D1 write or restore occurred.


---

## Run 175 — current identity refresh (2026-12-14T14:56:54.100+07:00)

- Authoritative ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; MANIFEST 64/64 PASS.
- Main full SHA: `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- Existing audit branch pre-run SHA: `f27b0e18dd076d7961c7f6c891dc0b31b33b41e4`.
- Worker `biner`, active v74 `f6cf84d8-7be2-415f-8a84-3b16fd232206`, deployment `de6a0a11-a099-4822-ad9d-3cd319a75841`, 100% traffic; domain `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 19 catalog tables including `d1_migrations`; latest applied migration `0022_dipay_qris_invoices.sql`.
- Worker secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner/bootstrap names absent; no secret values read.
- Production aggregate: Owner 0, owner_guard 0, auth_attempts 0, sessions 3. All SQL read-only; `rows_written=0`, `changed_db=false`.
- Worker v74 deployment job #877 checked out main commit `4d7076d60e5ae93725893cc4b0bbd4ae0a5bdd6f`; current main path-gate commit 5dfa1a2 did not deploy.

 
## Run 176 — current production identity and source provenance (2026-12-14T15:31:33+07:00, Asia/Jakarta)

- Authoritative package reopened: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. ZIP integrity PASS; MANIFEST 64/64 files passed byte-length and SHA-256 checks.
- Repository main: 5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660. Existing audit branch: audit/gate0-v11.
- Cloudflare Worker biner: version 74, ID f6cf84d8-7be2-415f-8a84-3b16fd232206; deployment de6a0a11-a099-4822-ad9d-3cd319a75841; 100% traffic; custom domain https://biner.my.id.
- Worker v74 was deployed from source commit 4d7076d60e5ae93725893cc4b0bbd4ae0a5bdd6f. The deployed src/index.js, src/ui.js and src/market-data.js blobs match current main exactly; main 5dfa1a2 changes only release workflow/path-gate files.
- D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Current schema has 21 sqlite_master table rows (18 application tables, d1_migrations and two internal tables); 22 migrations through 0022_dipay_qris_invoices.sql.
- Production mode: read-only inspection. Seven D1 SELECT steps, all rowsWritten=0; changed_db=false. No public page, Worker, D1, balance, ledger, round, settlement, user, session or secret was changed.


## Run 177 — source and audit-branch identity refresh — 2026-12-14T16:27:46+07:00 (Asia/Jakarta)

- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; MANIFEST 64/64 PASS.
- Repository: `aryaandrayugabali01-hue/bin`; current main `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`; audit branch before this evidence commit `209f44ffbf51b1933ff2b23b23d4bec66286b454`.
- Audit branch alignment commit: `b55c4d406827514ca87e9c8ed03b22ff648ca5be` (main tree plus the existing `docs/gate0/**` evidence). The current audit branch now tests the same runtime tree as main.
- Source parity: `src/index.js` `7223896e43dfb229afc0d0d1e7d84a41874dbd18`; `src/ui.js` `bd414ee9187e4690a13b92da92634bc5d75a82a8`; `package.json` `1ea736de9b20ea4923714895b04354ccdd27557a` — audit branch blobs match main.
- Worker/D1 live identity: latest verified snapshot remains Run 176 (Worker biner v74 at 100%; D1 binding DB -> biner-db UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`). A fresh Cloudflare API/D1 read was not available in this non-interactive run; current active version and schema remain BELUM DIKETAHUI for this timestamp.
- No public/auth/runtime source was changed by this run.


## Run 182 — identity refresh (2026-12-14T18:28:18+07:00)

- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity and 64/64 manifest verification PASS.
- Repository main: `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`.
- Existing audit branch before this update: `audit/gate0-v11` at `85d47e2dc5e7c076d9557e3be93f25bbccbf5ecc`.
- Source configuration: Worker `biner`, entry `src/index.js`, D1 binding `DB` -> `biner-db` / `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. This is source config only.
- Fresh live Worker version/traffic and D1 applied schema: **BELUM DIKETAHUI** this run. Last verified live snapshot remains Run 176 (Worker v74 at 100%; D1 22 migrations through 0022).
- Public domain smoke: unavailable from current runtime; no HTTP status is inferred.
- Mode: source/audit branch plus synthetic QA candidate; no production operation.


## Run 182 follow-up — Owner guard candidate CI closeout (2026-12-14T18:37:20+07:00, Asia/Jakarta)

- First PR #62 head `b4591f6c428c8861e9963f846150d49cb36e5674` failed 2 of 293 tests. The new guard regression passed; the two existing Owner login tests exposed that the synthetic FakeD1 did not model Owner guard creation performed by the production login path.
- Remediation was made on the same non-production branch: `ensureOwnerControlUser()` now verifies exactly one active Owner and the singleton guard, adopts a single legacy Owner when safe, or creates the Owner and guard in a D1 batch; inconsistent/duplicate Owner state returns a controlled 409. The FakeD1 harness now models owner enumeration, guard reads, and guarded creation.
- Latest PR #62 head: `d59882066a7bd319eee2a0f5ceb5d1a28ba98bf0`. GitHub Actions run `49277242070`: source pack PASS; `npm run check` PASS; `npm test` PASS **293/293**, 0 failed, 0 skipped; runtime classifier false; production Worker deployment SKIPPED.
- The candidate is still draft/open/unmerged. No independent security review or production secret-provenance evidence is claimed.
- No production Worker, D1, user, session, secret, balance, ledger, round, settlement, or public/auth page changed.
- Gate 0 remains NO-GO. Next: preserve the candidate unmerged; obtain independent review and controlled production Owner/secret evidence only through the release process, while continuing the other critical Gate 0 items.


## Run 182 exact-head CI closeout (2026-12-14T18:40:10+07:00, Asia/Jakarta)

- Audit branch `audit/gate0-v11` exact head `eea3c6f93a902a4be36dbbda38e5252f14df017a`, PR #60: Actions run `49277546214` SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 300/300 PASS, 0 failures, 0 skipped; production Worker deploy SKIPPED.
- Owner guard remediation PR #62 exact head `d59882066a7bd319eee2a0f5ceb5d1a28ba98bf0`: Actions run `49277242070` SUCCESS; source pack PASS; `npm run check` PASS; `npm test` 293/293 PASS, 0 failures, 0 skipped; production Worker deploy SKIPPED. PR #62 remains draft/open/unmerged and mergeable; independent security review and production secret provenance are still pending.
- The initial PR #62 head failed two Owner-login tests because the FakeD1 harness lacked Owner guard creation. The candidate was corrected to atomically create/adopt and verify the singleton Owner guard; the latest exact-head suite passes.
- No production deployment, D1 query/write, migration, restore, provisioning, balance/ledger/round/settlement mutation, public/auth page change, secret change, or traffic shift occurred.
- Gate 0 remains NO-GO. Next exact work: obtain live Cloudflare read-only D1/Worker revalidation through authorized control-plane access; continue unresolved public-baseline and independent Owner review evidence.



## Run 184 identity refresh (2026-12-14T20:39:36.059+07:00, Asia/Jakarta)

- Authoritative package reopened from Library: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS.
- Repository: `aryaandrayugabali01-hue/bin`; current production base/main SHA `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660` (PR #60 and #62 both report this exact base SHA; no main change during this run).
- Audit branch `audit/gate0-v11`; current evidence commit before this identity note `9441fa9880163e9431a977b2b2290e04763c03f1`. PR #60 remains draft/open/audit-only.
- Owner candidate branch `fix/gate0-owner-guard-main-20261214`; exact head `40bc7149fd54b194cb7d73aced6553d337744bf5`; PR #62 draft/open/unmerged.
- Worker target name `biner` and D1 binding are source-config verified in main `wrangler.jsonc`: binding `DB` → database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. This is repository configuration evidence, not a fresh live control-plane confirmation.
- Domain target: `https://biner.my.id`. Fresh HTTP/DNS probes in Run 184 failed at resolver stage; origin status remains BELUM DIKETAHUI.
- Live Worker active version, deployment ID, traffic percentage, live D1 schema/migration count and secret-name inventory: **BELUM DIKETAHUI** for this run. Cloudflare control-plane calls returned `User input required but current turn is running in a non-interactive mode`; no control-plane request completed.
- Execution mode: read-only source/config inspection plus writes only to non-production GitHub candidate/audit branches. No production SQL dispatched; `rows_written=0`; `changed_db=false`.
- No production Worker, D1, public/auth page, secret, user/session, balance, ledger, round or settlement changed.

## Run 186 — repository deployment identity refresh (2026-12-14T22:37:18+07:00)

- Current main commit `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`; main Actions #886 / `49238363888` SUCCESS. `runtime_changed=false`; production Worker deployment job SKIPPED. This commit did not update Worker runtime through the repository workflow.
- The newest successful Worker upload visible in the latest main workflow history is Actions #667 / `49041397913`, commit `109877939349191b5951fd765bf57c581642762e`; Wrangler logged `Uploaded biner`, URL `https://biner.premiumdigital-id.workers.dev`, version ID `86341029-5724-49d2-8f1d-5a91d4e4109b` at `2026-12-12T23:40:42Z`.
- Main `wrangler.jsonc` binds `DB` to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; `workers_dev=true`; no `routes` entry is declared. Custom-domain mapping remains a Cloudflare control-plane fact.
- Previous audit snapshot Run 174 recorded Worker v74 at 100% traffic, but it was not refreshed in this run. Current active version/traffic remains BELUM DIKETAHUI. Cloudflare MCP calls still require interactive input; no live query completed.
- Evidence: `docs/gate0/evidence/deployment-pipeline-current-main-20261214.md`. No production Worker/D1/route/data/secret/user/session/financial or Koin state changed. `rows_written=0`; `changed_db=false`.

## Run 187 — package and source identity refresh (2026-12-14T23:23:46+07:00)

- Authoritative ZIP was reopened from `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 exact match; archive test PASS; MANIFEST 64/64 file hashes and byte lengths verified.
- Current main SHA: `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`. Existing audit branch pre-run SHA: `fe7b0657cb744668a4ceafb5ee91137ec16e4b89`.
- Source configuration confirms Worker `biner`, D1 binding `DB`, database `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, `workers_dev=true`; no custom `routes` entry is present.
- Main branch API reports `protected=false`, protection disabled, no required status checks; repository rulesets endpoint returns an empty list. Audit branch is also unprotected.
- Cloudflare live active version/traffic, custom-domain route, live D1 schema, and secrets inventory remain BELUM DIKETAHUI because Cloudflare calls require interactive input. No production control-plane mutation was attempted.
- Public HTTP/screenshot baseline remains BELUM DIKETAHUI: web open inaccessible; runner DNS resolution unavailable. No production outage is inferred.
- Execution mode: source/config and GitHub metadata reads plus non-production GitHub audit/candidate branch commits only. No production DB SQL, migration, restore, provisioning, deployment, or traffic shift. `rows_written=0`; `changed_db=false`.


## Run 188 — current identity refresh (2026-12-15T00:36:46.563+07:00)

- Authoritative package reopened from Library and verified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity check passed, 64 entries.
- Current repository `main`: `5f842acb635bfcfadb3ad4579ecd6707cc470eda`. Audit branch `audit/gate0-v11` contains the Run 188 screenshot/evidence additions; current head is updated by this documentation commit sequence.
- Active Worker `biner`: version 75 `6861f2a1-6607-40e0-b315-1f06d3030faa`, deployment `8de6d76d-06dc-463e-8b1c-faf5c343a43b`, 100% traffic. The deployment was produced by main Actions #980 for commit `5f842acb...`, not by the audit branch.
- Domain `biner.my.id` and workers.dev hostname remain enabled. D1 binding `DB` points to existing `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Execution mode: read-only production inspection. All D1 queries were SELECT-only; aggregate metadata confirms `rows_written=0` and `changed_db=false`.
- Deployed Worker secret names observed (values not read): `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner bootstrap secret name is present in version 75 binding metadata.
- Detailed evidence: `docs/gate0/evidence/run188-live-cloudflare-20261215.md`.
- Gate 0 remains **NO-GO**; public baseline and operational restore evidence remain incomplete.


## Run 189 follow-up — current identity after main v79 deployment (2026-12-15T01:15:48.344+07:00)

- Current repository main full SHA: `38c5998dcdb11eb49f3b150d4f19836ef637239c`.
- Worker `biner` active version 79, 100% traffic; deployment `d730e6c5-7b64-4a3e-a3d2-2fbe8b4b3bd0`; version ID `ddf1b80c-46f8-4e7f-9baf-c91c0c11f5df`; deployment timestamp `2026-12-14T18:08:22Z`. Deployed by existing main workflow #1028 from the current main UI-only commit.
- Custom domain `biner.my.id` remains enabled for service `biner` in production. D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Audit execution mode remains read-only for Cloudflare/D1; GitHub changes confined to `audit/gate0-v11`. No production mutation or deployment was performed by this run.
- Main branch protection=false; repository rulesets empty. Gate 0 remains NO-GO.


## Run 189 correction — authoritative v79 deployment identifiers (2026-12-15T01:17:51.656+07:00)

- Fresh Cloudflare deployment listing supersedes earlier mistyped IDs: deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`; version ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`; version number 79; traffic 100%; created `2026-12-14T18:08:22.110488Z`.
- Main commit `38c5998dcdb11eb49f3b150d4f19836ef637239c`, workflow #1028, remains the deployment source correlation. Earlier v79 deployment/version IDs written in this run are superseded by the exact IDs above.


## Run 190 — live identity and read-only production revalidation (2026-12-15T01:28:51+07:00, Asia/Jakarta)

- Authoritative Library package reopened: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. `unzip -t` PASS; manifest 64/64 file sizes and SHA-256 hashes PASS.
- Repository `aryaandrayugabali01-hue/bin`: current `main` `38c5998dcdb11eb49f3b150d4f19836ef637239c`; audit branch `audit/gate0-v11` pre-run head `9cb101c19a7532f40863c994078e340c2d013f83`. PR #60 remains open/draft; base `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`. Compare `main...audit/gate0-v11`: 2,023 commits ahead / 9 behind; 261 changed files, with 260 under `docs/gate0/**` and one non-document file `tests/gate0-api-contract.test.mjs`. No runtime source/config file is changed by the audit branch.
- Worker `biner`: active version 79, version ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`, deployment ID `d730e6c5-9e88-417b-8e7e-4ebe62c88412`, traffic 100%, created `2026-12-14T18:08:22.110488Z`. Version metadata has no Git SHA. Main Actions workflow #1028 / run `49356210543` completed successfully on main SHA `38c5998dcdb11eb49f3b150d4f19836ef637239c`; validation and existing Worker deployment jobs both succeeded, correlating v79 to that main commit.
- Custom domain `biner.my.id` remains attached to Worker `biner`. D1 binding `DB` points to existing `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 live metadata: production, 19 Cloudflare-counted tables, 319,488 bytes. SQLite catalog shows 20 table objects including Cloudflare internal `_cf_KV`; 23 indexes and 15 triggers. `d1_migrations` has 22 applied migrations through `0022_dipay_qris_invoices.sql`.
- D1 aggregate-only snapshot: 1 active Admin, 3 active Member, no Owner; `owner_guard=0`; 18 legacy wallet rows, zero aggregate available/locked units across BTC/ETH/HT/IDR/TEST/USDT; ledger 0, positions 0, user_notifications 0, idempotency_requests 0. No Koin/coin/round/winrate/policy/reservation/batch tables.
- All successful D1 statements were SELECT-only; each reported `rows_written=0`, `changed_db=false`, `changes=0`, and unchanged database size. Two exploratory SELECTs returned read-only errors (wrong legacy table name `notifications`; unsupported SQLite `REGEXP`) and were replaced by correct SELECTs against `user_notifications` and LIKE predicates.
- Run mode: production control-plane and SQL reads only; public route GET smoke; audit-branch documentation/test-evidence writes only. No production source, Worker deployment, D1 schema/data, balance, ledger, round, settlement, user, session or secret was changed.
- Gate 0 remains NO-GO. Full evidence: `docs/gate0/evidence/run190-live-readonly-snapshot-20261215-0128wib.md`.


## Run 190 closeout — audit branch synchronized to current main

- Current main remains `38c5998dcdb11eb49f3b150d4f19836ef637239c`.
- Internal sync PR #73 (head `main`, base `audit/gate0-v11`) was merged into the audit branch only. Merge commit: `7011cd03e8255bbf59d58ba68466623f02f8f357`. Main was not modified.
- Current audit branch head is `7011cd03e8255bbf59d58ba68466623f02f8f357`; comparison to main is 2,031 commits ahead / 0 behind. PR #60 remains open/draft with base main SHA `38c5998dcdb11eb49f3b150d4f19836ef637239c`.
- The branch delta contains Gate 0 reports/evidence, the synthetic API contract test, and the minimal Owner session-guard source patch only; no public UI source, deployment workflow, or production D1 config was changed by the sync.


## Run 191 — fresh identity and read-only D1 refresh (2026-12-15T02:22:30.374+07:00)

- Authoritative package reopened and verified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 64/64 manifest entries verified.
- Repository `aryaandrayugabali01-hue/bin`: main `38c5998dcdb11eb49f3b150d4f19836ef637239c`; audit branch start head `b8df7ba7982e6552075a9bb1a65173030679ec70`.
- Worker `biner`: active v79, version `ddf1b80c-c201-4ddb-96a9-48b17369c575`, deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`, traffic 100%, deployed `2026-12-14T18:08:22.110488Z`.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 production schema read-only: 22 applied migrations through `0022_dipay_qris_invoices.sql`; role aggregate 1 ACTIVE Admin / 3 ACTIVE Member / 0 Owner; owner_guard=0; sessions=3; wallets=18; ledger=0; positions=0; user_notifications=0; idempotency_requests=0; no Koin/round/winrate/policy/reservation/batch tables. D1 size remains 319,488 bytes.
- Secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner credential/bootstrap bindings are absent. No values were read.
- Successful production D1 queries: `rows_written=0`, `changed_db=false`. Run mode: production read-only plus local synthetic SQLite QA; no production deployment or mutation.
- Owner bootstrap SQL/guard candidate and 7-case local SQLite QA are recorded in `evidence/run191-owner-bootstrap-sqlite-qa-20261215.md`. The audit branch contains only audit evidence and tests; production Worker remains v79.

## Run 192 — current production identity and read-only D1 refresh (2026-12-15T03:32:44+07:00)

- Authoritative ZIP re-opened; SHA-256 exact; `unzip -t` PASS; manifest 64/64 hashes and byte lengths PASS.
- Current main: `38c5998dcdb11eb49f3b150d4f19836ef637239c`.
- Worker `biner`: v79, version `ddf1b80c-c201-4ddb-96a9-48b17369c575`, deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`, 100% traffic.
- Domain `https://biner.my.id`; D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Live read-only D1: 22 applied migrations; 1 ACTIVE Admin, 3 ACTIVE Member, 0 Owner; `owner_guard=0`, `wallets=18`, `ledger=0`, `positions=0`, `user_notifications=0`, `idempotency_requests=0`. No Koin round/policy/batch/reservation schema.
- Secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner credential/bootstrap bindings absent. No secret values read.
- All successful D1 reads: `rows_written=0`, `changed_db=false`. Evidence: `evidence/run192-owner-bootstrap-wrangler-d1-qa-20261215.md`.

## Run 193 — live Worker and D1 identity refresh (2026-12-15T03:53:44+07:00)

- Authoritative ZIP reopened and verified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Repository main: `38c5998dcdb11eb49f3b150d4f19836ef637239c`; audit branch before this update: `c3c4d9dd01ed8a68899d86661f920e2ac8ab1854`.
- Cloudflare control-plane read succeeded: Worker `biner` active v79, version `ddf1b80c-c201-4ddb-96a9-48b17369c575`, deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`, 100% traffic; domain `https://biner.my.id`.
- D1 binding `DB` points to production `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, size 319,488 bytes, Cloudflare metadata reports 19 tables.
- Fresh D1 SELECT-only snapshot: 22 applied migrations through `0022_dipay_qris_invoices.sql`; 1 ACTIVE Admin / 3 ACTIVE Member / 0 Owner; `owner_guard=0`; `wallets=18`; `ledger=0`; `positions=0`; deposits/withdrawals/exchanges/notifications/idempotency rows all 0; `audit_logs=10`.
- Active Worker version binding names include Admin and Google secrets plus D1 only. Owner secret names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent; no secret values were read.
- Every successful D1 query returned `rows_written=0`, `changes=0`, `changed_db=false`. Production remains read-only and unchanged.
- Evidence: `docs/gate0/evidence/run193-live-d1-owner-candidate-review-20261215.md`.


## Run 196 fresh identity and read-only snapshot

- Observation time: `2026-12-15T06:34:52+07:00` (Asia/Jakarta).
- Main commit: `38c5998dcdb11eb49f3b150d4f19836ef637239c`.
- Audit branch before this report: `aa6073ffe704cdd4dce15ee62bd3c4cb30512eff`.
- Worker `biner`: version 79, version ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`; deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`; 100% traffic.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner/bootstrap secret names are absent.
- D1 SELECT-only counts: 1 active Admin, 3 active Members, 0 Owner, 3 sessions, 0 owner_guard, 18 legacy wallets, 0 ledger, 0 positions, 0 user_notifications, 0 idempotency_requests, 10 audit_logs, 22 applied migrations. `rows_written=0`, `changed_db=false`.
- Production Worker, D1, balances, ledger, rounds, settlements, users, sessions, secrets and public/auth pages were not changed.


### Run 196 addendum — D1 backup and restore capability evidence

- Cloudflare D1 metadata GET: `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 19 tables, 319,488-byte database file, region APAC, read replication disabled.
- Read-only Time Travel bookmark GET succeeded at 2026-12-15T06:37:48+07:00; current bookmark `0000035a-00000000-00005141-19ecfa414351acb84b2991d15d1ac62c`. Cloudflare exposes the Time Travel restore endpoint, but **no production restore was executed**.
- Exact candidate Actions #1086 local D1 test #60, “D1 local SQL export restores schema, migration ledger, synthetic rows and immutable triggers”, PASS (21.9 seconds). This verifies a local export/restore round trip, not production restore.
- Backup/restore capability is therefore **PARTIAL/PASS for local mechanism**; production restore drill remains intentionally unexecuted and must use an isolated QA target.
- D1 counts remain SELECT-only: `rows_written=0`, `changed_db=false`.


## Run 197 — identity and deployment recheck (2026-12-15T00:58:50.092Z; Asia/Jakarta 2026-12-15, 07:58:50)

- Package SHA-256 reverified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; MANIFEST 64/64.
- Remote main remains `38c5998dcdb11eb49f3b150d4f19836ef637239c`. Candidate auth fixes are isolated on `fix/gate0-owner-guard-main-20261214`, exact head `eb374f2042ab41d21701d7875ce860654b5d8fe1`; PR #62 is draft and unreviewed.
- Production Worker remains `biner`, version 79, version ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`, deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`, 100% traffic. No deployment was initiated by the PR validation workflow.
- Production domain remains `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 19 tables and 22 applied migrations.
- Execution mode: production identity inspected read-only; all new regression tests ran against isolated local Wrangler/D1. Production D1 reads only; `rows_written=0`, `changed_db=false`.
- Production Owner secrets remain absent; Owner and owner_guard row counts remain 0. No public/auth UI, Worker, D1, balances, ledger, rounds, settlements, users or secrets changed.


## Run 199 — current identity refresh (2026-12-15T08:31:42+07:00)

- Authoritative ZIP re-opened and SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Current production main: `38c5998dcdb11eb49f3b150d4f19836ef637239c`; audit branch pre-update head: `989518cae079e2273f8e66d83b47b3102c03df93`; Owner/auth candidate branch head: `dad5dfbce0207c041501ddeb6fd93601a0f25ed2`.
- Worker `biner` version 79 / 100% traffic; deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`; D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; custom domain `biner.my.id`.
- Worker version metadata confirms only four secret binding names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner/bootstrap secret names are absent.
- D1: 22 migrations through `0022_dipay_qris_invoices.sql`; 19 user-visible tables; 1 Admin / 3 Members / 0 Owner; owner_guard 0; wallets 18; ledger 0; sessions 3. SELECT metadata: rows_written=0, changed_db=false.
- Exact Worker-version-to-Git-commit annotation remains BELUM DIKETAHUI. No production mutation or deployment occurred.

## Run 200 — live production re-baseline (supersedes earlier identity snapshot)

Snapshot 2026-12-15T09:28:13+07:00. Authoritative ZIP hash and 64/64 manifest verification are recorded in evidence/run200-live-production-rebaseline-20261215.md.

Current main is edab35c724d8cf83d094dbb761d2a845aad56bb5; audit branch was 98e10e7b55791879d8f75ea818b7dc5d96172e74 before this update. Main is unprotected. Worker biner is now version 83 (3ea867bd-dc80-4229-a3d9-c07e3f0a4db9), 100% allocated, with scheduled and fetch handlers and a * * * * * cron. Deployment 0661a35b-3612-4ab8-9ade-9eef1bb45c92 was created 2026-12-15T02:26:08.553409Z by the successful main CI #1164 deployment job. D1 binding DB points to biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.

Production D1 now records migrations 0023–0026; Koin tables exist but contain no accounts, ledger events, policies, batches or rounds. Owner users and owner_guard rows remain zero; Owner secret names remain absent. This supersedes earlier snapshots that recorded only 22 migrations and no Koin schema.

Important: migrations 0023–0026 and Worker deployment v83 are observed production changes made while the recorded Gate 0 decision was NO-GO. Their migration actor/command is BELUM DIKETAHUI. This run performed SELECT-only checks and did not deploy or mutate production.


## Run 201 — baseline identity refresh

Main `ab8c9fb04bb72b0e9b34ad52682f1f2f52b4e0ec`; Worker `biner` deployment `8cf80453-e0a3-45bc-88d1-016821f3069d`, active version `b5486f7c-3ea0-4021-b19f-e35e0872cae9` at 100%; exact version-to-commit mapping BELUM DIKETAHUI. D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 25 user tables, 27 migrations. Package SHA verified and ZIP integrity PASS (64 manifest files). Production inspection SELECT-only, `rows_written=0`, `changed_db=false`. Evidence: `evidence/run201-owner-guard-csrf-current-main-20261215.md`.


## Run 201 — Worker deployment provenance

Cloudflare account audit log confirms active Worker version `b5486f7c-3ea0-4021-b19f-e35e0872cae9` and deployment `8cf80453-e0a3-45bc-88d1-016821f3069d` at 02:41:41Z. GitHub Actions run #1183 on main commit `a6f8ca50ab4b8316dd1a165992d7986c77efa69c` completed its Worker deployment job successfully at 02:41:45Z, providing a time-correlated source/deployment mapping. D1 migration actor remains BELUM DIKETAHUI; account audit logs for the day contained no D1 migration event.

## Run 202 — live baseline after PR #93 deployment

- Snapshot: 2026-12-15T04:35:53Z / 2026-12-15 11:35:53 WIB.
- Authoritative package reopened: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64 file hashes PASS.
- Repository main: `88c2438c05c3e7f2015cac527fe2b92ab137b9ce`. Main branch API reports `protected=false`.
- Audit branch before this update: `1731c231f4996a22866f9d38d807d018bb347707`.
- Worker production deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, source Wrangler, 100% allocation, created `2026-12-15T04:30:16.168586Z`. GitHub Actions #1232 deployed code from commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 applied migrations, latest `0028_winrate_multiplier_contract.sql` at `2026-12-15T04:30:11Z`.
- Change-control deviation: migration 0028 and Worker deployment occurred while Gate 0 was still NO-GO. The deployment was observed in progress; this run did not initiate Action #1232.
- Safety hotfix commit `6106adc725e959fa5e522cae4afece0e0b791d27` added a manual-only production release gate. Action #1233 passed 334/334 tests and skipped deployment; docs-only Action #1234 also skipped deployment.
- Current D1 bookmark after migration 0028: `00000372-00000008-00005142-a8759bae458ead35f5bc8b7a48341c28`.
- This run's D1 inspection statements were SELECT-only (`rows_written=0`). Overall production schema did change through Action #1232; therefore `changed_db=false` does not apply to the whole run.


## Run 207 identity recheck — 2026-12-15T13:30:08+07:00

- Authoritative package SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64 hashes PASS.
- Repository main HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Worker `biner`: version #89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1 `biner-db`: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production migrations applied through 0028 (28 rows).
- Mode: production read-only inspection + isolated candidate CI. Full evidence: `docs/gate0/evidence/run207-current-main-owner-ci-d1-reconciliation-20261215.md`.


### Run 207 Worker binding verification — 2026-12-15 13:33 WIB

Cloudflare API read-only GET for active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (#89) shows handlers `fetch` and `scheduled`, D1 binding `DB` to `biner-db`, and secret binding names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present in the active version. Secret values were not requested or read. D1 metadata reports storage version `production`, 24 application tables, 438,272 bytes. Worker version was created 2026-12-15T04:30:15Z; exact Git commit corresponding to that uploaded Worker version is **BELUM DIKETAHUI**.


### Run 208 live identity recheck — 2026-12-15T14:27:12+07:00

- Package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 matched; `unzip -t` PASS; embedded manifest 64/64 verified.
- Repository main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch: `audit/gate0-v11`; candidate PR #102 head: `16eeb47a91508d5c603ccaa7d5e5db44262addf2`.
- Worker: `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables, 28 migrations through 0028. SELECT-only row counts: Owner=0, owner_guard=0, Koin operational tables=0, legacy wallets=18, users=4.
- Worker secret binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner/bootstrap names absent; no values read.
- Branch protection: main `protected=false`; required checks disabled.
- Mode: production read-only inspection plus candidate-branch source/test changes. No production D1 writes or Worker deployment.

## Run 209 — fresh live identity — 2026-12-15T15:25:00+07:00

- Authoritative ZIP reopened: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS; MANIFEST 64/64 payload files and hashes PASS.
- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. Audit branch before evidence write: `084cb4922fb7502b558de20afadf319cd36f9bb5`.
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Deployment source workflow #1232 head `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- Domain `biner.my.id`: Cloudflare Worker Domain inventory says enabled=true, environment=production, previews_enabled=false.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production version, 24 tables by Cloudflare metadata, 28 applied migrations through 0028, size 438,272 bytes.
- Worker settings binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, DB. Owner/bootstrap secret names remain absent.
- Run mode: Cloudflare/GitHub inspection read-only, local CI only, audit branch docs and PR #102 test-only changes. No production D1 write or deployment.

## Run 210 identity refresh — 2026-12-15T16:38:49+07:00

- Authoritative ZIP reopened and verified: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64 payload hashes and sizes PASS.
- Repository main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch before this run: `edb9299fc55c67e91292505c447d4c6c4e4d8a80`.
- Worker `biner`: v89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Domain remains attached/enabled.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 applied migrations through 0028. Read-only snapshot confirms no Koin accounts/ledger/rounds/policies and no Owner guard row.
- Mode: Cloudflare/GitHub read-only inspection + audit-branch evidence writes. Full evidence: `docs/gate0/evidence/run210-live-worker-source-map-d1-recheck-20261215.md`.


## Run 211 — fresh identity and deployment revalidation — 2026-12-15T16:57:52+07:00

- Authority package hash verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64.
- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. Existing audit branch before this update: `a24f166fad351aa5578dceb5528b64bedd4bad5f`; branch diverges from main (2,394 ahead, 33 behind).
- Production Worker `biner`: deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, traffic 100%.
- Existing binding `DB` resolves to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production D1 metadata: 24 tables, 438,272 bytes, APAC primary.
- Execution mode: Cloudflare metadata/read-only SELECT plus audit-branch documentation. Successful D1 queries: `rows_written=0`, `changes=0`, `changed_db=false`.
- Direct container DNS resolution for `biner.my.id` failed this run; no new public HTTP result claimed. Existing Browser Rendering evidence remains the public baseline source.
- Evidence: `docs/gate0/evidence/run211-live-d1-worker-ci-recheck-20261215-1657wib.md`.


## Run 212 live identity refresh — 2026-12-15T17:36:12+07:00

Current production Worker `biner` is version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`) with 100% deployment traffic; latest deployment timestamp `2026-12-15T04:30:16.168586Z`. Main is `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; existing audit branch was `36dea15da78d798f856b9e0ccdbd46338f172443`. D1 binding UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 migrations through 0028. Read-only SELECT snapshot: 1 active Admin, 3 active Members; Owner and owner_guard 0; Koin accounts/ledger/rounds/policy versions/batches/audit/admin operations 0; legacy wallets 18. Every SELECT meta reported `rows_written=0`, `changed_db=false`. Worker secret names omit OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY. Evidence: `docs/gate0/evidence/run212-live-worker-d1-public-dns-20261215-1736wib.md`.


## Run 213 identity refresh — 2026-12-15T18:35:43+07:00

- Repository: `aryaandrayugabali01-hue/bin`; main remains `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; Owner candidate PR #102 head `21e8a649d37ff44c8a130a6d104739f89ad30783`.
- Production Worker: `biner`, v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Domain `biner.my.id` is enabled for production.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Latest Worker secret names: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner/bootstrap names remain absent; values were not read.
- Exact authoritative ZIP hash reverified; archive integrity and manifest 64/64 PASS.
- Production resources were observed read-only; no deployment, binding, secret or data changes.


## Run 213 — production Owner security status — 2026-12-15T18:53:40+07:00

- Active Worker v89 is 100% traffic. Read-only source inspection confirms currentUser does not enforce owner_guard; Owner bootstrap is not one atomic batch; control login uses IP-only throttling after credential verification.
- PR #102 contains remediation but is OPEN/unmerged and lacks independent review. Current-head Actions #1310 PASS 360/360; deployment skipped.
- Owner secret names absent; production Owner/guard rows 0. No production change. Evidence: `docs/gate0/evidence/run213-active-worker-owner-security-drift-20261215.md`.


## Run 214 — baseline identity and package manifest recheck — 2026-12-15T19:05:35+07:00

- Exact Library package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Internal `MANIFEST.json` verification: 64/64 listed files matched declared byte lengths and SHA-256; no missing file or digest mismatch.
- Repository `main` HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; GitHub branch endpoint reports `protected=false` / `protection.enabled=false`.
- Production Worker: `biner`, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic. Domain `biner.my.id`. D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Execution mode: source inspection, GitHub branch/PR reads and D1 SELECT-only; no production writes or deployment.
- PR #102 is 25 commits ahead and 2 behind current `main`; merge base `30561bab83567fab6dc6fa05d9a3e83df20f3a9a`. The two main-only commits touch four restore workflow/documentation/test files, with no overlap in PR #102's seven changed files. PR sync is pending exact-head CI #1311 completion.
- Evidence: `docs/gate0/evidence/run214-managed-admin-enumeration-and-live-schema-20261215.md`.


## Run 214 — exact-head candidate sync

- PR #102 pre-sync head `637773b9599be6dfc6c062b39d4c12cf37215a8f` passed Actions #1311 / run `49535389525`: source pack PASS, `npm run check` PASS, full 30-migration history applied to isolated local D1 PASS, `npm test` 361/361 PASS, deploy SKIPPED.
- Current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` was merged into the PR branch only via merge commit `c1c9e0347032c542b4fad370dd4da0cea8e8a5f6`; first parent is the PR head, second parent is main. PR branch is now 26 ahead / 0 behind; merge base equals current main.
- New exact-head Actions #1312 was triggered after sync; status pending at this addendum. No main merge or production deployment.


## Run 214 — D1 recovery metadata and restore workflow status

- Cloudflare D1 database metadata rechecked: production `biner-db`, 24 tables, APAC, 438,272 bytes; a current Time Travel bookmark is available. No restore/rollback operation was executed.
- Main's snapshot restore workflow is manual-only and has no `workflow_dispatch` execution in the current repository history. The connected GitHub tools do not expose a dispatch action; no production export was started.
- The restore verifier's 50.00% default assumption is not present in the authoritative ZIP. Current main migration 0030 remains inconsistent with BATCH_QUOTA and the required payout range.
- Evidence: `docs/gate0/evidence/run214-d1-restore-workflow-review-20261215.md`.


## Run 214 — Worker custom-domain binding recheck

- Cloudflare zone `biner.my.id` is active. Worker Custom Domain binding confirms `biner.my.id` → service `biner`, environment production, enabled=true, previews_enabled=false.
- DNS contains a proxied AAAA record `100::` and a TXT verification record. Zone Workers Routes list is empty because the hostname is attached as a Worker Custom Domain, not a zone route.
- Web fetch tool could not retrieve root/privacy/terms/health/config endpoints; no HTTP status inferred. Prior Browser Rendering route smoke evidence remains the last route-status baseline.

## Run 215 — live identity revalidation (2026-12-15T19:44:28+07:00)

- Authoritative ZIP `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; root manifest: 64/64 listed file hashes verified.
- Main commit `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch prior head `eff7ad42ac64d5a261e5dea397af27403dc3a06d`.
- Worker `biner` v89, 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 has 24 tables and 28 applied migrations through 0028; current Time Travel bookmark `00000375-00000000-00005142-24dd86e852365b565f0c3cfb177be6e1`.
- Runtime is `KOIN_PREVIEW`, `realExecution=false`, Global Winrate NOT_CONFIGURED, rounds disabled. Gate 0 remains NO-GO.
- Detailed evidence: `docs/gate0/evidence/run215-live-audit-20261215.md`.


## Run 216 — exact active Worker and production D1 revalidation (2026-12-15T13:08:20.277Z / 2026-12-15T20:08:20.277+07:00)

- Authoritative ZIP archive SHA-256 verified exactly; MANIFEST.json checks all 64/64 file entries with 0 failures.
- Main commit: f7a23ff8dc5549f6980c213ff5fb69225a1ca797. Audit branch prior head: 51c61c7d7b6a0cbd0d5667c0c83b0a61ee92981d.
- Cloudflare active Worker biner v89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic. Version metadata has no source commit annotation; deployed commit mapping remains BELUM DIKETAHUI.
- D1 binding DB → biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; production APAC; 24 tables; 438,272 bytes; 28 migrations through 0028; Time Travel bookmark 00000375-00000000-00005142-24dd86e852365b565f0c3cfb177be6e1.
- Worker source downloaded read-only and compared to active ZIP contract. Deployed Owner guard, batch quota, payout and symbol mismatches are recorded in the evidence file.
- D1 read-only checks: rows_written=0, changed_db=false. No production changes.
- Evidence: docs/gate0/evidence/run216-live-worker-source-20261215.md.


## Run 218 — live identity revalidation (2026-12-15T21:27:39+07:00)

- Authoritative package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64 verified.
- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. Audit branch prior observed head: `261549d61ec3c925c418519e7d58d20a63f03076`.
- Active Worker `biner`: version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; domain `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 read-only metadata: 24 application tables plus `_cf_KV`, 28 applied migrations through `0028_winrate_multiplier_contract.sql`, database size 438,272 bytes.
- This run's SQL calls were SELECT-only; every result reports `rows_written=0` and `changed_db=false`. No Worker/D1/public/user mutation.
- Evidence: `docs/gate0/evidence/run218-d1-contract-and-restore-int64-20261215-2127wib.md`.


## Run 219 — current identity and production snapshot (2026-12-15T21:55:31+07:00)

- Reopened authoritative ZIP; exact SHA-256 matched; archive integrity PASS; manifest 64/64 entries passed.
- Main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch pre-run `ba6c83caeecabc03805807d00b9aa73b9e27328e`.
- Active Worker `biner` v89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 read-only snapshot: 28 applied migrations through 0028; 24 application tables plus internal `_cf_KV`; 31 indexes; 34 triggers. D1 list metadata's `num_tables=0` disagrees with direct `sqlite_master` count 25 and is not used as schema truth.
- D1 SELECT metadata: `rows_written=0`, `changed_db=false`. No production resources were changed.
- Evidence: `docs/gate0/evidence/run219-live-d1-ci-public-smoke-20261215-2155wib.md`.

## Run 220 — fresh baseline identity (2026-12-15T22:28:56+07:00)

- Reference ZIP SHA-256 verified again; manifest 64/64 byte-size and SHA-256 checks PASS.
- Current main HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Worker `biner`: version 89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Read-only mode. No Worker, D1, public-page or user mutation.
- Evidence: `docs/gate0/evidence/run220-live-identity-d1-owner-review-20261215-2228wib.md`.


## Run 222 — live identity and source-version trace (2026-12-16T00:34:32.110+07:00)

- ZIP SHA exact; manifest 64/64; archive integrity PASS.
- Main HEAD `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch pre-run `f0aed22d8399cc1260e1407f2a0a60ff90dbdf9d`.
- Worker `biner` v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; domain `biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare version metadata has no source commit annotation; Builds API lookup returned an empty build list. Exact deployed source commit remains **BELUM DIKETAHUI**.
- D1 queries were SELECT-only; `rows_written=0`, `changed_db=false`. No production mutation/deployment.
- Evidence: `docs/gate0/evidence/run222-public-baseline-and-contract-reconciliation-20261216-0034wib.md`.


## Run 223 — current identity and deployment recheck (2026-12-16T01:31:53+07:00)

- Exact authoritative ZIP SHA-256 verified; archive integrity PASS; MANIFEST verifies 64/64 files.
- Repository `main` HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch pre-run HEAD: `838d5d7ff580160c45230080af89ece32e9cef87`. Branch comparison: diverged, 2,761 ahead / 33 behind; audit-only branch retained without rebase.
- Worker `biner`: active version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b)), deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1), 100% traffic; created 2026-12-15T04:30:16.168586Z.
- Binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Source commit mapping remains BELUM DIKETAHUI.
- Owner secret names absent from Worker settings; only Admin and Google secret names observed (values not read).
- D1: 28 applied migrations through 0028; actual catalog shows 25 tables; Koin accounts/operations/ledger/policy versions/audit/batches/rounds all zero; owner_guard zero; 18 legacy wallet rows.
- All D1 statements were SELECT-only; rows_written=0; changed_db=false. No production write or deployment.
- Evidence: `docs/gate0/evidence/run223-authority-source-d1-ci-reconciliation-20261216-0131wib.md`.


## Run 224 — live deployment identity recheck (2026-12-16T02:24:53.222+07:00)

- Authoritative ZIP SHA exact; ZIP integrity PASS; MANIFEST 64/64 hashes PASS.
- Current main HEAD `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch pre-run HEAD `eb86006079619e8527b749058c990e152dab6cad`.
- Worker `biner` active v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Worker source commit mapping remains BELUM DIKETAHUI; version metadata exposes script ETag, not Git commit.
- Active Worker secret names include Admin and Google credentials only; Owner/bootstrap secret names are absent. Values were not read.
- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version production, 24 application tables; 28 applied migrations through 0028.
- Read-only D1 counts/schema queries: rowsWritten=0; no DDL/DML; changed_db=false. No public/auth/Worker/production data mutation.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.


### Run 224 follow-up — deployed Worker content fingerprint

- Cloudflare GET Worker Script Content v2 returned the active v89 bundle (2,570,866 characters); active version ETag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Critical functions in deployed bundle match current main `src/index.js` signatures at lines 82 (`currentUser`), 344 (`controlLogin`), 593 (Owner cookie selection), and 651 (Owner bootstrap). This establishes partial source-to-deployment corroboration; exact full build commit remains BELUM DIKETAHUI.
- Deployed content lacks PR #102 candidate markers for Owner guard enforcement, bootstrap format validation and BATCH_QUOTA. Worker v89 remains the pre-PR runtime at 100% traffic.
- Evidence: `docs/gate0/evidence/run224-live-worker-d1-contract-pr102-restore-20261216-0224wib.md`.



## Run 225 — fresh deployed identity and D1 snapshot (2026-12-16T03:23:54+07:00)

- Authoritative package hash verified exactly: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64.
- Current main HEAD: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. Audit branch pre-run HEAD: `c6225d51f6aea128c013450f9949eacbda4b2092`.
- Cloudflare confirms Worker `biner` version 89 / active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. D1 `biner-db` binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker settings show `nodejs_compat`, compatibility date `2026-11-16`; active secret names do not include `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. Secret values were not read.
- D1 storage version production; 28 applied migrations through `0028_winrate_multiplier_contract.sql`; 24 application tables (26 including internal tables). Koin accounts/operations/ledger/policy versions/audit/batches/rounds = 0; Owner guard = 0; legacy wallets = 18; Owner users = 0; Admin users = 1.
- SELECT-only metadata: `rows_written=0`, `changed_db=false`. Source-to-deployment commit mapping remains BELUM DIKETAHUI.
- Evidence: [Run 225](docs/gate0/evidence/run225-live-worker-owner-d1-pr102-20261216-0323wib.md).


## Run 226 — fresh source, Worker and D1 identity (2026-12-16T04:30:00+07:00)

- Authoritative ZIP exact SHA verified; CRC/integrity PASS; manifest 64/64.
- Current main HEAD `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch pre-run HEAD `93efd8f3b04314e02ddb65594fb08df11d99fe46`.
- Worker `biner` v89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. D1 binding DB → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner username/password/bootstrap bindings absent.
- Production D1: 28 migrations through 0028; 24 application tables; Owner/guard/Koin accounts/ledger/policy/batches/rounds = 0; legacy wallets = 18. SELECT-only, rows_written=0, changed_db=false.
- Deployed Worker bundle remains pre-PR #102: no Owner guard, no Fetch Metadata CSRF check, no BATCH_QUOTA. Exact source commit mapping BELUM DIKETAHUI.
- Evidence: [Run 226](../gate0/evidence/run226-owner-api-d1-public-20261216-0430wib.md).


### Run 226 final — candidate QA and baseline media

- PR #102 current head `4bdff9aa1bbb4013528ec04f95b54a4f88d4ea2f`; exact-head CI #1324 PASS (30 local migrations, `npm run check`, 365/365 tests); deployment SKIPPED.
- Audit branch includes fresh fully rendered 390×844 Home, Privacy, Terms, Admin login and Owner login screenshots with SHA-256 records in `PUBLIC_BASELINE.md`.
- Public baseline remains PARTIAL until same-run route status and pixel-diff reconciliation is completed. Production Worker/D1 remain unchanged.


### Run 226 — active contract source cross-check

- Verified in the exact ZIP: README.md line 172 requires PROBABILITY and BATCH_QUOTA; `00_PANDUAN/02_KEPUTUSAN_PRODUK_FINAL.md` lines 67–69 defines isolated batches and randomized order; `00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` lines 46–48 defines BATCH_QUOTA.
- Current repository test imports old product documents outside the ZIP and incorrectly asserts BATCH_QUOTA retirement. CI pass is not product acceptance; outcome engine remains NO-GO.


### Run 226 — source/test authority alignment

- The Koin engine test no longer imports stale product docs outside the active ZIP or asserts BATCH_QUOTA retirement. It records three explicit TODO acceptance items matching the active ZIP.
- PR #102 current head `e3157712a4aa3d0b00de11cbfb2e3529e0d2a921`; exact-head CI pending. Production Worker/D1 unchanged.


### Run 226 — deployed Worker provenance recheck

- Cloudflare version metadata for active `biner` v89 confirms source `wrangler`, created `2026-12-15T04:30:15.055542Z`, handlers `fetch` and `scheduled`, compatibility date `2026-11-16`, `nodejs_compat`, D1 binding `DB` to the existing `biner-db`.
- Version metadata contains no Git commit SHA or build revision. GitHub Actions run search found no run in the deployment window `2026-12-15T03:30Z–05:30Z`. The deployed script ETag is `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Exact source-to-deployment commit remains BELUM DIKETAHUI; no deployment is performed to resolve it.


### Run 226 — current D1 Time Travel bookmark

- Read-only Cloudflare GET returned current `biner-db` Time Travel bookmark `00000379-00000000-00005142-83c13cd794ab1e3b64e5e72b82c2d782`.
- Bookmark availability does not prove export/restore success. No production export, Time Travel restore, migration, or write was performed; plan retention tier remains BELUM DIKETAHUI.


### Run 227 — live identity and deployment provenance recheck

- Captured at `2026-12-16T05:00:44+07:00`; authoritative ZIP SHA-256 matches `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; embedded manifest 64/64 PASS.
- Current main SHA: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. PR #102 current candidate head: `14c772aa33959a35041bf8ea3dbd751465d10284`. Audit branch is kept separate.
- Active Worker `biner` version 89, 100% traffic to `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, created `2026-12-15T04:30:15.055542Z`. Deployment metadata has no Git commit/build SHA; source-to-deployment mapping remains BELUM DIKETAHUI.
- Existing D1 binding `DB` resolves to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables and 28 applied migrations through `0028_winrate_multiplier_contract.sql`.
- Owner bootstrap secret names `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from deployed Worker secret metadata. Values were not read.
- No production change. Evidence: [Run 227](evidence/run227-koin-ab-d1-worker-contract-20261216-0500wib.md).


### Run 227 follow-up — active Worker bundle proof

- Read-only Worker content endpoint returned raw bundle size 2,570,868 bytes; SHA-256 `78c561301bd1f4f66797f963b6b78ac2a4554cf6a9679d13c1e5e705df88bc0e`.
- Bundle contains `owner_guard` insert/select and `OWNER_LOGIN_SEPARATE`, but its `currentUser` SQL does not bind Owner sessions to the guard; it also lacks `Sec-Fetch-Site` checks.
- Bundle Owner bootstrap performs guard insert, role update and audit as separate statements and does not issue a dedicated Owner session cookie. The deployed bootstrap is therefore not the atomic, guard-bound implementation in PR #102.
- Bundle lacks `BATCH_QUOTA` and the active payout lower bound `0.89`. The same code markers appear in current main `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`; exact deployed commit remains unknown because version metadata has no commit SHA.
- Exact-head PR #102 CI #1328 passed, but deployment was SKIPPED. Production remains on Worker v89.
- Evidence: [Run 227](evidence/run227-koin-ab-d1-worker-contract-20261216-0500wib.md).

## Run 228 — refreshed live identity (2026-12-16T05:29+07:00)

- Active authority reopened and verified: package SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64 verified.
- GitHub main remains `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. Audit branch `audit/gate0-v11` was at `58d3078a1a0939d38c61bd892601e63862e1054b` at run start; all new artifacts/docs were committed only to that branch.
- Cloudflare Worker `biner` version 89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Created `2026-12-15T04:30:15.055542Z`; deployment `2026-12-15T04:30:16.168586Z`; ETag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`. Metadata has no Git commit SHA; exact source-to-deployment commit remains BELUM DIKETAHUI.
- Worker handlers `fetch` and `scheduled`; compatibility date `2026-11-16`; `nodejs_compat`. Existing binding `DB` resolves to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1: 24 application tables plus internal `_cf_KV`; 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`; role aggregates: 1 ACTIVE Admin, 3 ACTIVE Members, 0 Owner; `owner_guard=0`; Koin accounts/ledger/policy versions/batches/audit/rounds all 0; legacy wallets 18.
- All D1 statements in this run were SELECT-only; every query reports `rowsWritten=0`; `changed_db=false`. No production DDL/DML, migration, export, restore, provisioning or deployment.
- Public baseline received fresh crawl and screenshot evidence, but remains PARTIAL. Decision remains NO-GO.
- Evidence: `docs/gate0/evidence/run228-public-v89-d1-refresh-20261216-0527wib.md`.

 
## Run 231 — refreshed active identity and deployed bundle (2026-12-16T06:27:18+07:00)

- Exact ZIP SHA-256 matched; ZIP integrity passed; MANIFEST 64/64 byte-count and SHA-256 checks passed.
- Current main HEAD `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch pre-run HEAD `98c35a7bebb4b97bc5dd699b37e83fde8f24985f`.
- Worker `biner` v89 / active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Created `2026-12-15T04:30:15.055542Z`; source `wrangler`; handlers fetch/scheduled; compatibility `2026-11-16`, `nodejs_compat`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. D1 storage version production, 24 tables, 28 applied migrations through 0028.
- Deployed Worker index.js part SHA-256 `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`. It lacks Owner guard enforcement in currentUser, Origin/Fetch Metadata checks, and BATCH_QUOTA. Owner secret names are absent from version bindings; values were not read.
- Source-to-deployment commit mapping remains BELUM DIKETAHUI; Cloudflare build lookup returned no build record for the active version.
- Current D1 bookmark read successfully; no restore. All SQL SELECT-only, rows_written=0, changed_db=false. No production or public changes.
- Evidence: [Run 231](evidence/run231-live-worker-d1-api-owner-contract-20261216-0627wib.md).

 
### Run 231 follow-up — audit branch ancestry and PR state

- Fresh compare `main...audit/gate0-v11`: status `diverged`, audit branch ahead by 2,926 commits and behind by 33; 300 changed paths are all under `docs/`, with no non-documentation file changes.
- PR #60 is OPEN/DRAFT, head `a27b4d260577faeaec7db3df49a4767a2a00d14a`, base `main` at `38c5998dcdb11eb49f3b150d4f19836ef637239c`, `mergeable=false`, `mergeable_state=dirty`. The base SHA is 33 commits behind current main.
- Exact-head workflow runs and combined status are empty for the current audit HEAD. Audit docs remain on the existing branch; no rebase, merge, main update or deployment was attempted.


## Run 232 — current production identity refresh (2026-12-16T07:33:24+07:00)

- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch is being reconciled onto this main head with documentation-only changes.
- Active Worker: `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Existing D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 24 application tables, 28 applied migrations through 0028.
- Authoritative ZIP SHA and manifest 64/64 checks PASS. Production remains read-only; no runtime or data changes.


## Run 233 — refreshed identity and package verification (2026-12-16T08:28:58+07:00)

- Exact authoritative ZIP SHA-256, CRC/integrity and manifest 64/64 checks PASS.
- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch pre-update: `470b45e6afe91b33a7df6ae44d744778d5f44d42`, 6 ahead / 0 behind main.
- Worker `biner` v89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Source-to-deployment Git SHA remains BELUM DIKETAHUI.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 applied migrations through 0028.
- Production secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner/bootstrap secret names remain absent.
- All production operations in this run were read-only; rows_written=0 and changed_db=false. No production/public/auth change.
- Evidence: [Run 233](evidence/run233-current-source-worker-d1-ci-20261216-0828wib.md).


## Run 235 addendum — direct Cloudflare Worker settings verification (2026-12-16T10:33:00+07:00)

Cloudflare API GET of the existing `biner` Worker settings confirms:
- Active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`, routes 100% to version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` (v89).
- Existing bindings: `DB` → D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; secret binding names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the deployed settings metadata. Secret values were not read.
- Active Worker version metadata has no `workers/commit_sha` annotation; source-to-deployment commit mapping remains BELUM DIKETAHUI.
- Read-only control-plane inspection only; no Worker settings, secret, deployment or traffic changes.


## Run 235 addendum — D1 time-travel bookmark availability

Cloudflare API read-only GET of the existing D1 resource reports `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version `production`, 24 tables, size 438,272 bytes, created `2026-12-08T16:39:40.339Z`. GET `/time_travel/bookmark` returned a non-empty current bookmark. The Cloudflare API exposes `POST /time_travel/restore`; no restore request was sent. No bookmark token or user data was recorded in this report.

## Run 237 — current production identity confirmation

- Repository main HEAD: f7a23ff8dc5549f6980c213ff5fb69225a1ca797. Audit branch head at run start: 0d8128fff05ddc92c406a1d320b026f5f9af8e62.
- Cloudflare Worker biner: v89; active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; traffic 100%.
- Existing custom domain biner.my.id; existing D1 binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Source-to-deployment Git commit remains BELUM DIKETAHUI.
- Production D1 read-only snapshot: 24 application tables; applied migration count 28, latest 0028_winrate_multiplier_contract.sql. Owner/owner_guard 0; Koin accounts/ledger/policies/batches/rounds 0; legacy wallets 18; global policy control singleton 1/unpaused.
- All database operations in this run were read-only SELECTs; rowsWritten=0; changed_db=false. Evidence: [Run 237](evidence/run237-production-koin-trigger-owner-ci-20261216-1223wib.md).


## Run 239 — current identity and archive-resolution status — 2026-12-16T14:25:01+07:00

- Repository main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch pre-run: `9f6533f413ce7bb4a492614d0ba16bfb71dc4ff5`.
- Worker `biner` v89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100%; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version metadata source is `wrangler` and exposes no Git commit SHA.
- Domain `biner.my.id`; D1 binding `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production D1 remains at 28 applied migrations.
- Requested authoritative ZIP path could not be resolved from the current Library listing. Requested SHA remains `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` but was not re-hashed this run. Run 238 records the previous successful integrity/manifest verification.
- No production or public/auth changes occurred. See [Run 239 evidence](evidence/run239-outcome-contract-reconciliation-20261216-1425wib.md).

## Run 240 — fresh identity and authority verification — 2026-12-16T15:29:40+07:00

- Exact authoritative archive reopened: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; ZIP integrity PASS; MANIFEST 64/64 byte-length and SHA-256 checks PASS.
- Main commit: f7a23ff8dc5549f6980c213ff5fb69225a1ca797. Existing audit branch audit/gate0-v11 is 94 ahead / 0 behind main before this run.
- Worker biner: version 89, active version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, 100% traffic; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Domain biner.my.id; binding DB -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Worker-to-Git-commit provenance remains BELUM DIKETAHUI.
- D1 SELECT-only snapshot: 28 migrations through 0028; 0029/0030 absent; active Owner 0; owner_guard 0; Koin account/ledger/policy/batch/round/admin-operation rows 0; legacy wallets 18.
- No production mutation or deployment occurred. Every successful SELECT reports rows_written=0, changes=0, changed_db=false.
- Evidence: [Run 240 spec-drift trace](evidence/run240-spec-drift-trace-20261216-1529wib.md).

## Run 240 correction — audit branch pull-request association

A fresh GitHub search using the exact head qualifier audit/gate0-v11 returned no pull request. Issue/PR number 60 has a different title (test(gate0): verify API error and account-ownership contracts) and is not confirmed as the audit branch's PR. Earlier progress notes that associated PR #60 with audit/gate0-v11 are superseded by this check. The audit branch exists and is updated directly; no PR association is claimed. The compare API returned 300 file entries (its response cap); all 300 returned paths were under docs/, but this call does not prove the complete changed-file list. Every commit made in Run 240 is documented as a docs/gate0 file update.


## Run 243 — Worker v89 source provenance verified (2026-12-16T18:22:10+07:00)

- Exact active ZIP reopened: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; MANIFEST 64/64.
- Main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch pre-run `98fe79169fdcb0491fffcd255d6c289253e22273`.
- Worker `biner` v89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Domain `biner.my.id`; D1 binding `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- **Source provenance closed:** deployed `index.js.map` contains nine source files, and all nine `sourcesContent` strings exactly match repository files at commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. The build commit timestamp is `2026-12-15T04:28:49Z`; v89 deployment was created `2026-12-15T04:30:16.168586Z`. Current main is 20 commits ahead / 0 behind this commit. Worker v89 is therefore traced to the historical build commit, not the current main tip.
- Settings/secrets list exposes secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner names OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY are absent. No values were read.
- D1 SELECT snapshot: 24 tables, 28 migrations through `0028_winrate_multiplier_contract.sql`; roles admin=1/user=3/owner=0; owner_guard=0; Koin accounts/ledger/policy/batches/rounds/audit/admin operations=0. All queries: rows_written=0, changed_db=false.
- No production or public/auth changes. See [Run 243 evidence](evidence/run243-worker-provenance-owner-secret-readiness-20261216-1822wib.md).


## Run 247 — Identity and authority refresh (2026-12-16 21:36 WIB)

- Authoritative package reopened: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP integrity: `unzip -t` PASS; package manifest: 64/64 files match declared byte size and SHA-256.
- Main baseline: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Existing audit branch: `audit/gate0-v11`; pre-run recorded commit `34eb53269306a58be45fd314310dc57097e2c2fc`.
- Worker `biner`: active v89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Read-only D1 snapshot: 28 migrations through `0028_winrate_multiplier_contract.sql`; Owner=0, owner_guard=0, Owner sessions=0; rows_read=37, rows_written=0, changes=0, changed_db=false.
- Production Worker, secrets, D1, users, balances, ledger, rounds and public/auth pages unchanged.
- Detailed evidence: [Run 247 Owner rotation and release preflight review](evidence/run247-owner-secret-rotation-review-20261216-2136wib.md).

## Run 248 — fresh baseline identity (2026-12-16T22:36:10+07:00)

- Authoritative ZIP SHA-256 verified: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; archive CRC PASS; manifest 64/64 PASS.
- Current repository main: f7a23ff8dc5549f6980c213ff5fb69225a1ca797. Existing audit branch before Run 248: 166b498fe2fd8274a82cf39559ccaed1ee372284.
- Worker biner v89, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic.
- Domain biner.my.id. D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Mode: production read-only observation and isolated local-D1 CI only. No production writes, migrations, secret operations, or deployment.

## Run 249 — identity, deployment and source drift (2026-12-16T23:25:40+07:00)

- Authoritative archive SHA-256 exact; ZIP CRC PASS; manifest 64/64.
- Main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch `audit/gate0-v11`.
- Worker `biner` v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Deployment timestamp `2026-12-15T04:30:16.168586Z`.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Fresh SELECT-only D1 snapshot: 28 migrations through 0028; Owner=0, owner_guard=0; Koin accounts/ledger/rounds/policies/batches=0; legacy wallets=18; legacy ledger=0; notifications=0. Query metadata `rows_written=0`, `changed_db=false`.
- Source map comparison: deployed build commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; `src/koin-engine.js` blob differs from current main (deployed `4affc928b4700af7db2c58a5f0486c3e5c7fb45f`, main `a7f05d48dc95c113fa9651cf179af580cceb95d2`). `src/index.js` and `src/market-data.js` blobs match.
- Run mode: production read-only observation and audit-branch documentation. No public/auth page, Worker, D1, balance, ledger, round, settlement, user, session or secret changed.
- Evidence: [Run 249 production schema/source/market audit](docs/gate0/evidence/run249-production-schema-deployed-source-and-market-audit-20261216-2325wib.md).

### Run 249 public image evidence

- Current v89 home screenshot captured and verified at 390×844, DPR 1, mobile/touch.
- Raw JPEG SHA-256: `652a45570a5b4c2c1adb026d2bced5777ea55a09cdbe41a7d98a4027882a1c74`.
- Base64 artifact SHA-256: `fd61b53b1fd76c87ba1e0d5c3fca9ea543a700f2fac4cfbecd7164ff81db2418`.
- Files: `docs/gate0/evidence/public/run249-home-v89-390x844-20261216.jpeg.base64` and matching `.json`.
- HTTP status and full public route smoke remain BELUM DIKETAHUI / PARTIAL.

### Run 249 current public route smoke

- Browser Run Playwright GET-only probe: 20 routes/resources; 18×200, 1×404 (`/sitemap.xml`), 1×410 (retired invalid MOU).
- Root, legal, auth-shell, manifest, favicon final destination, robots, health/config/market API routes returned 200.
- Evidence: `docs/gate0/evidence/public/run249-public-route-smoke-20261216.json`. Full 40-route/22-asset status matrix remains Run 229; Home/Privacy/Terms visual-diff reference remains Run 238.



## Run 250 — active Worker source-map and Owner binding refresh (2026-12-17T00:36:29+07:00)

- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Active Worker `biner`: v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%; `https://biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Deployed source map confirms `src/index.js` exactly matches main, while deployed `src/koin-engine.js` differs from main only in the accepted symbol list: deployed still has six legacy .vxc symbols; main has the four ZIP canonical visual symbols. Deployed engine remains Probability-only and minimum payout factor 85%.
- Secret names only: Admin and Google names present; `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` absent. No secret values were read.
- See [Run 250 evidence](evidence/run250-production-worker-schema-and-outcome-repro-20261217-0036wib.md). Production resources unchanged.


## Run 251 — fresh live identity and D1 snapshot (2026-12-17T01:38:14+07:00)

- Exact active ZIP hash verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Fresh main SHA: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch before run: `5594cc50dd8c937add2092b3d0e0e56f90197a9e`.
- Worker `biner`: v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `biner.my.id`; D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; binding `DB`.
- Production D1: 24 tables, 28 applied migrations through 0028. Koin accounts/ledger/rounds/policy versions/batches/admin operations/policy audit = 0; Owner role/owner_guard = 0.
- Mode: read-only production inspection. All SQL SELECT-only; `rows_written=0`, `changed_db=false`.
- Full Run 251 evidence: [run251-current-worker-d1-public-probe-20261217-0138wib.md](evidence/run251-current-worker-d1-public-probe-20261217-0138wib.md).


### Run 251 supplemental D1 control-state recheck (2026-12-16T18:39:32.096Z)

- Legacy `wallets=18`, legacy `ledger=0`; `koin_policy_control=1`, `system_control=1`.
- GLOBAL pause singleton currently reports `is_paused=0`; no active GLOBAL policy version is present, so no round-admission readiness is inferred.
- D1 metadata API reports `num_tables=0`, while SELECT from `sqlite_master` lists 24 tables. Schema baseline uses the direct SQL result; the metadata discrepancy remains noted.
- SELECT-only, `rows_written=0`, `changed_db=false`.


## Run 252 — refreshed identity and production D1 snapshot (2026-12-17T02:27:38+07:00)

- Main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch pre-run `1315872b8c7b9bd8aad026b5c86c8a9f246aeb62`.
- Worker `biner` v89; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; 100% traffic.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker secret binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner/bootstrap names absent; values not read.
- Production D1: 24 tables; 28 migrations through `0028_winrate_multiplier_contract.sql`; Owner=0; owner_guard=0; legacy wallets=18; legacy ledger=0; Koin accounts/rounds/policy versions/batches/admin operations/policy audit/notifications=0. `koin_policy_control.is_paused=0`, but no active policy version.
- 19 Koin triggers inspected; active policy/round triggers force PROBABILITY, reject BATCH_QUOTA, enforce 85–95% profit / 1.85x–1.95x total payout, and 100–100,000 Koin stake bounds.
- All production queries SELECT-only; `rows_written=0`; `changed_db=false`.

Evidence: `evidence/run252-public-route-asset-restore-acceptance-20261217-0227wib.md` and `evidence/public/run252-public-route-asset-smoke-20261217.json`.


### Run 252 supplemental — recovery reference snapshot (2026-12-17T02:31:00.084+07:00)

- D1 Time Travel bookmark: `0000037f-00000000-00005143-64a5a8ee6173256d56c4905bce00c8c5` (read-only GET).
- Worker deployment history reports 90 deployments. Active v89 deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; previous v88 deployment `5e62d3db-d3eb-477b-9684-8654e03190ad`.
- Bookmark and previous version exist, but restore/rollback drills have not been run.


## Run 262 — refreshed identity baseline (2026-12-17T05:28:23+07:00 (Asia/Jakarta))

- Repository main SHA: f7a23ff8dc5549f6980c213ff5fb69225a1ca797.
- Audit branch prior to Run 262: f344c3d71719e136739ae152dd558284a4649344.
- Worker biner active deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100% traffic; deployment created 2026-12-15T04:30:16.168586Z.
- Domain biner.my.id; D1 binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Production D1: 25 tables total including _cf_KV and d1_migrations; 28 applied migrations through 0028; zero Koin operational rows; zero active Owner/owner_guard rows.
- Worker deployed-version-to-Git-commit mapping remains BELUM DIKETAHUI. D1 access was read-only; rows_written=0; changed_db=false.
- Authoritative ZIP SHA and 64/64 manifest integrity PASS. Full details: [Run 262 evidence](evidence/run262-api-role-external-consumer-inventory-20261217-052823wib.md).


### Run 262 commit/validation closeout (2026-12-17T05:32:45+07:00 (Asia/Jakarta))

- Audit branch commit: 68abf0f467c08e3eb9fed1622fb8f3fcfe31673c.
- Exact-head Actions #1471: validation PASS; npm run check PASS; npm test 347/347 PASS; full migration history applied to isolated local D1; Worker deployment SKIPPED.
- PR #60 full changed-file listing: 424/424 paths under docs/, zero non-documentation paths. Current main unchanged.


### Run 263 — refreshed identity and production D1 snapshot (2026-12-17T06:30:25+07:00)

- Active ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; manifest 64/64 PASS.
- Current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch before this run `6aa183ac995f1dcfde5939eaffb2ca5bb7439c2c`.
- Worker `biner`: active v89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- D1 binding `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; storage version production, region APAC, size 438,272 bytes. Read-only schema query returned 25 tables including `_cf_KV` and `d1_migrations`; latest applied migration 0028 (28 total).
- Aggregate only: Owner/owner_guard 0/0; Admin 1; Members 3; legacy wallets 18; Koin accounts/ledger/rounds/policy versions/batches/audit 0; global policy control one row, `is_paused=0`.
- Worker secret binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Required Owner names are absent. Values were not read.
- All D1 queries SELECT-only; `rows_written=0`; `changed_db=false`. No production mutation or deployment.
- Candidate PR #102 current head `93e8ed04ccf2cfcbd720ef374a43a4676cf70e01`; exact-head CI #1474 pending. This candidate does not alter the deployed Worker.


### Run 263 — repository/deployed schema drift (2026-12-17T06:38:31+07:00)

- Current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` contains 30 migration files; production D1 has 28 applied through 0028. Unapplied main migrations: 0029 (default Global 50% policy/audit) and 0030 (canonical Market Reference symbol constraint).
- Worker v89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` was created 2026-12-15T04:30:15.055542Z; current main commit f7a23 was committed 2026-12-15T05:53:51Z. Cloudflare version metadata source is `wrangler` and has no Git SHA; exact deployed source mapping remains BELUM DIKETAHUI.
- Production D1 28-migration schema remains incompatible with current main's canonical symbol inputs and does not contain the default Global policy seeded by 0029. No migration was applied.


## Run 265 - production source provenance and current-main parity (2026-12-17T08:37:20+07:00)

- Worker `biner` v89 active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic. Version metadata created `2026-12-15T04:30:15.055542Z`, ETag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`; metadata has no Git SHA annotation.
- Downloaded Worker source map `index.js.map`; computed Git blob SHA-1 for all nine `sourcesContent` entries. All 9/9 exactly match Git tree at commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` (2026-12-15T04:28:49Z). Source provenance is now evidenced.
- Current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` is 20 commits ahead of that deployed snapshot. `src/ui.js` and `src/koin-engine.js` have different current-main blobs; migrations 0029/0030 are also present on main but unapplied in production. Worker v89 is therefore mapped to the historical 2b416 source snapshot, not current main.
- Production D1 binding `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables plus internal `_cf_KV`; latest applied migration 0028. Active Owner=0, Admin=1, Member=3, owner_guard=0; legacy wallets=18; Koin accounts/ledger/rounds/policy versions/batches/policy audit/admin operations=0.
- SQL was SELECT-only: `rows_written=0`, `changed_db=false`. Full evidence: `evidence/run265-public-baseline-and-worker-source-provenance-20261217-0837wib.md`.

## Run 266 — execution ledger and identity recheck (2026-12-17T09:27:59+07:00)

Task ID: **G0-RUN266-MAIN-TO-WORKER-DELTA-AND-OWNER-BOOTSTRAP-READINESS**

Authoritative package:
- Library file reopened: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip.
- SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad — MATCH.
- ZIP CRC: PASS; manifest: 64/64 payload files hash/size verified. Internal root folder is BINER_Rencana_Pengerjaan_Member_v1.1/; root README and the required 00_PANDUAN documents were read.
- Active ZIP has no initial Global 50% value and no 100–100,000 stake bounds. Those values in main source/docs are not approved by this package.

Identity:
- Repository: aryaandrayugabali01-hue/bin.
- Main head: f7a23ff8dc5549f6980c213ff5fb69225a1ca797.
- Audit branch at run start: audit/gate0-v11, head 019b42248cb7abb3577707a730e6344954cb7cc9.
- Worker: biner, active version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, 100% traffic.
- Deployed Worker source-map has nine source entries and retains the pre-main Koin symbol contract. Run 265 source provenance mapped those nine modules to commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f. Main has newer src/ui.js and src/koin-engine.js; those changes are not deployed.
- Domain: https://biner.my.id.
- D1: biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, 28 applied migrations (latest 0028).
- Mode: production inspection READ-ONLY; audit changes only on existing audit/gate0-v11 branch.

Evidence completed:
- Reopened and hash-verified the active ZIP and all 64 manifest payloads.
- Re-read active Worker source-map and deployment version/traffic; compared current main code and inspected Owner bootstrap route.
- Inspected all 34 production D1 triggers (16 Koin-related) and executed SELECT-only table/count/control queries.
- Verified Koin trigger reservation/settlement and policy immutability behavior; found BATCH_QUOTA and payout-range conflicts.
- Rechecked UI route builders, bottom navigation, drawer, preview/confirm sheet, Top Up placeholder, Admin Winrate wiring and market feed placeholders.
- Rechecked PR #102 exact-head CI/review state and production secret names only.
- D1 metadata: rows_written=0, changed_db=false.

Files updated on this audit branch in Run 266: GATE0_BASELINE.md, PUBLIC_BASELINE.md, FRONTEND_ROUTE_MAP.md, API_INVENTORY.md, DATABASE_LEDGER_MAP.md, OUTCOME_ADMIN_AUDIT.md, MARKET_REFERENCE_AUDIT.md, AUTH_ISOLATION_AUDIT.md, QA_RELEASE_BASELINE.md, GATE0_DECISION.md. Only documentation changed; no source files or production resources changed. Final branch commit SHA is reported in the run result.

Tests and results:
- Main CI #1293: SUCCESS.
- PR #102 exact-head CI Validate: SUCCESS; production deploy: SKIPPED; independent review: none.
- Local npm run check/npm test: not run because a local repository checkout is not present.
- Production SQL: SELECT only; no DML/DDL/migration.

Blockers:
- Owner bootstrap path/session mismatch; no Owner row, no owner_guard row, and required Owner secrets absent.
- BATCH_QUOTA unsupported in code/schema; payout factor 85–95 rather than 89–95.
- Production D1 migration 28 uses old .vxc symbols; main canonical-symbol migration 0030 is not applied.
- Koin Market Reference feed/timeframes absent; three Member secondary screens are not reachable from active navigation; Admin Winrate Audit screen not wired.
- No Koin accounts, policy versions, ledger or rounds exist for empirical reconciliation; A/B isolation remains unverified.
- Main README/15 December amendment conflicts with the active ZIP and is superseded.

Next exact task: **G0-RUN267-FRONTEND-ROUTE-STATE-ACCEPTANCE-AND-OWNER-PR-REVIEW-READINESS**. Continue with the route/state matrix and synthetic A/B ownership tests on an isolated QA database while preserving the public baseline. Do not deploy or write production data.

## Run 267 — baseline identity and release boundary (2026-12-17T10:31:26+07:00)

- Active package SHA 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad MATCH; CRC PASS; manifest 64/64 PASS.
- Main f7a23ff8dc5549f6980c213ff5fb69225a1ca797; audit branch advanced from 504e6cab4e51aa93d9f08789c427f7742ef7b9fd to 40aeaf957c12157de6e4f160e7e24d3272168b93. Worker biner v89 / 100% traffic; version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; ETag unchanged.
- Worker v89 source provenance remains commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f from Run 265; current main ui.js and koin-engine.js differ, so Member UI/engine candidate is not deployed.
- Domain https://biner.my.id. D1 DB binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; 28 applied migrations through 0028. Main 0029/0030 are unapplied.
- Active Worker binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner secret names absent; values not read.
- Main branch protection is false. PR #60 remains draft/open. Production inspection read-only; audit branch documentation only.


## Run 268 — current baseline identity refresh (2026-12-17T11:30:57+07:00 (Asia/Jakarta))

- Package reopened: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 exact match `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC PASS; manifest payloads 64/64 size+SHA PASS.
- Main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. Audit branch before this update: `4e2ab1c5c85c22cf3c11ee626a0965047bfb3dbb`.
- Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; 100% traffic. Version metadata timestamp `2026-12-15T04:30:15.055542Z`; metadata has no Git SHA.
- Domain: https://biner.my.id. D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`.
- Production mode: SELECT-only inspection; no DML/DDL/migration, no Worker deployment, no secret values read. D1 query metadata `rows_written=0`, `changed_db=false`.
- Evidence: [Run 268](evidence/run268-owner-bootstrap-pr102-review-and-live-d1-20261217-1130wib.md).


## Run 269 identity refresh — 2026-12-17T12:27:01+07:00 (Asia/Jakarta)

- Authoritative package: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; expected and actual SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad MATCH; CRC PASS; manifest 64/64.
- Repository main: f7a23ff8dc5549f6980c213ff5fb69225a1ca797. Audit branch final commit after Run 269 evidence updates: 6aff383727989ec61453fc115e3875133a97a154. Test branch head: 9b8b83808e182ee507dd95ea371c1358f91f928a.
- Worker biner v89, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; traffic 100%. Domain https://biner.my.id.
- D1 binding DB -> biner-db; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; 28 applied migrations through 0028. Production SELECT-only Koin/Owner counts: Owner 0, owner_guard 0, Koin accounts/ledger/rounds/policies/batches/audit 0. rows_written=0; changed_db=false.
- Mode: read-only production inspection + isolated QA. No public/auth pages, Worker, D1, balances, ledger, rounds, settlements, users, sessions or secrets changed. No deployment.


## Run 270 — deployed Worker source provenance and live identity (2026-12-17)

- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch before this evidence update: `6670d6cd4cd5bb83273629d627f9c42ec6d60c48`.
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; D1 binding DB → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Deployed source map was hashed per source module: 9/9 modules match commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; only 7/9 match current main. The differing modules are `src/ui.js` and `src/koin-engine.js`. Exact per-file hashes are in `evidence/run270-production-snapshot-and-worker-source-provenance-20261217-1327wib.md`.
- Worker version metadata identifies source as Wrangler; exact commit provenance is now established by source-content hashes. The deployed version has no Owner secret bindings in its binding metadata.
- D1 live read-only identity: 28 migrations through 0028; 24 tables; Koin tables exist but operational Koin/Owner rows are zero. Full row-count and trigger evidence is in the Run 270 evidence file.
- Production resources were not modified. D1 inspection/export was read-only; no migration or deployment occurred.


## Run 271 identity refresh (2026-12-17T14:31:36+07:00 Asia/Jakarta)

- Active ZIP SHA-256 exact match `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; manifest 64/64 PASS.
- Repository main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; existing audit branch `audit/gate0-v11`, current head `25f4a708182ad58ecb0f7b667e5977ad567e1d28`.
- Worker `biner` v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Domain `https://biner.my.id`; D1 binding DB -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production inspection read-only. D1 catalog/migration evidence is recorded in `DATABASE_LEDGER_MAP.md` and Run271 evidence.


## Run 271 identity and validation refresh

- Main SHA `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch before final docs update `832fac2177173232b77675454ed8a92d7dcc69f5`.
- Worker biner v89 / version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` / deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. D1 DB binding -> biner-db UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Fresh public route/asset smoke and 390x844 screenshot are recorded in Run271 evidence; root HTTP 200. Public Home static visual parity passes after ticker-only mask.
- Audit branch CI #50001825958 SUCCESS; Worker deployment SKIPPED. No production mutation.


## Run 272 — baseline identity refresh (2026-12-17T15:36:46+07:00)

- Authoritative ZIP SHA-256 exact: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; manifest 64/64 PASS.
- Repository main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch: `audit/gate0-v11`.
- Worker: `biner` v89 / version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` / deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%; domain `https://biner.my.id`.
- D1: binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, backend version `production`; D1 Time Travel current bookmark `00000383-00000000-00005144-4cf691cebb86780a48c744a8505d7381`.
- Execution mode: production inspection/export read-only; restore and migration verification only in isolated local D1. No production migration, DDL/DML, provisioning or deployment.
- D1 metadata `num_tables=0` conflicts with the 24 application tables returned by SQL catalog; this discrepancy remains documented.


## Run 275 — production source/binding identity refresh (2026-12-17T18:31:23+07:00)

- Exact package SHA `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; manifest 64/64 PASS.
- GitHub main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`; audit branch parent before this run `4bf5782f15139a28e03b1c4fca097f4354d15bad`.
- Worker `biner` v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; domain `https://biner.my.id`.
- Live binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Secret names only: Admin and Google; Owner names absent.
- Source map has nine modules. Deployed `src/index.js` matches main; deployed `src/koin-engine.js` and `src/ui.js` do not. D1 has 24 application tables plus internal `_cf_KV`, 28 migrations through 0028.
- Production inspection remained read-only; no runtime or production resource changed. Evidence: [Run 275](evidence/run275-api-inventory-owner-route-enforcement-20261217-1831wib.md).

## Run 276 — identity revalidation (2026-12-17 19:30:50 Asia/Jakarta)

- Authoritative ZIP reopened: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 verified `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC test PASS.
- GitHub main HEAD: `52880de973c59bb2e2f6832b79fca4edd250e80f`. Existing audit branch HEAD before this append: `eb169f1575df69bed32bba59c5da0cc6582ab480`; compare main vs audit: audit ahead 442, behind 1. Feature QA branch: `fix/gate0-owner-koin-session-scope`, latest tested commit `f58488b1a4a72fd44190e2e11cef0e393114cf99`.
- Existing Worker `biner`: active version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f56235f0-3cc7-46e1-9d6d-9c2b4f0d2db4`; traffic 100%. Version created `2026-12-15T04:30:15.055542Z`. Downloaded source SHA-256 `ddc7e33ca7e6a97617227a3aba39a0c6830dc8526aae7b91a87e7f28b5dc39d5`.
- Worker version bindings (names/types only): `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB` (D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`), `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `BINER_BOOTSTRAP_KEY` is absent from the version binding inventory.
- Domain: `https://biner.my.id`. D1 database: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Mode: production reads only + isolated GitHub Actions local D1 QA. Production SELECT audit metadata: `rows_written=0`, `changed_db=false`.
- Cloudflare versioning model: a Worker version records code/config/bindings; deployment determines active traffic. This run inspected both active version metadata and downloaded script rather than assuming main equals production. See Cloudflare version/deployment docs: https://developers.cloudflare.com/workers/versions-and-deployments/ .

## Run 278 identity refresh — 2026-12-17T21:23:04+07:00

- Exact authoritative ZIP SHA-256 verified; CRC PASS; manifest 64/64 entries verified.
- Main HEAD: `52880de973c59bb2e2f6832b79fca4edd250e80f`.
- Audit branch at run start: `4a8779faa993fc351c8e9e6a90ce36494e587992`.
- Worker `biner`: v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker binding names still omit `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME`, and `OWNER_PASSWORD`; values were not read.
- Current main has Owner guard/bootstrap source changes, but active Worker v89 still runs pre-change source. [Run 278 evidence](evidence/run278-owner-bootstrap-policy-conformance-20261217-2123wib.md)

## Run 279 — refreshed identity snapshot (2026-12-17T22:25:51+07:00)

- Main HEAD: `52880de973c59bb2e2f6832b79fca4edd250e80f`; audit branch head before this run: `9f12367efb91f975d3834b0b055afb70ccc6c212`.
- Active Worker `biner`: version 89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- D1 `DB` binding → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- ZIP SHA exact; ZIP CRC PASS; manifest 64/64 verified (65 archive files including MANIFEST.json).
- Mode: read-only production metadata and SELECT-only D1. No production write/deploy.
- Evidence: [Run 279](evidence/run279-owner-koin-auth-policy-contract-20261217-2225wib.md).

## Run 279 addendum — active bundle source hash (2026-12-17T22:28:56+07:00)

- Retrieved deployed Worker v89 source via Cloudflare read-only GET `/workers/scripts/biner/content/v2`.
- Active script etag: `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`; bundled `index.js` module 1,204,895 characters.
- Bundle source confirms deployed v89 is older in behavior than current main: no Owner guard in `currentUser()`, no Member-first atomic Owner bootstrap, no Koin Owner-session fallback, and no Origin/Fetch-Metadata mutation guard.
- No upload, version change, or deployment was performed. Evidence: [Run 279](evidence/run279-owner-koin-auth-policy-contract-20261217-2225wib.md).


## Run 280 identity refresh — 2026-12-17T23:25:39+07:00

- Active package verified: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip, SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; manifest 64/64 file hashes PASS.
- Repository main: 52880de973c59bb2e2f6832b79fca4edd250e80f; audit branch prior head: 0c67781fac88c936917b5ceece7987e009251997.
- Worker biner: active version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic; uploaded 2026-12-15T04:30:15.055542Z, deployed 2026-12-15T04:30:16.168586Z.
- D1 DB binding: DB -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; production has 28 applied migrations.
- Active Worker binding names include DB, ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; Owner secret names are absent.
- Domain: https://biner.my.id. Mode: read-only production inspection + isolated QA branch/PR.
- Detailed evidence: evidence/run280-live-worker-source-d1-policy-isolation-20261217-2325wib.md.


## Run 280D — public domain routing identity

Cloudflare zone biner.my.id is active. Workers custom domain biner.my.id is enabled and mapped to existing service biner, production environment; DNS AAAA 100:: is proxied and its origin_worker_id matches the custom-domain ID. No domain/DNS/Worker setting was changed. Direct web HTTP retrieval remains unavailable in this run. Evidence: evidence/run280-cloudflare-public-domain-routing-20261217-2340wib.md.

## Run 281 — verified identity and deployment refresh (2026-12-18T00:34:15+07:00)

Package SHA/CRC/manifest PASS. Main HEAD `52880de973c59bb2e2f6832b79fca4edd250e80f`; Worker biner v89 / 100% traffic / deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Active binding names omit `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`. Live health reports KOIN_PREVIEW and adminWinrate NOT_CONFIGURED. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


### Run 281 — Owner-session fix merged and main CI verified (2026-12-18T00:34:15+07:00)

PR #106 was squash-merged to main as `f607eaa68c7bcf7e2b266293aecc54da3ea5e10f`. The exact PR head passed CI #1592 (358/358); the new Member-token-in-Admin-cookie assertion returned 403. Main CI #1601 on the merge commit also passed full local migrations, source pack, `npm run check`, and `npm test` (358/358, 0 failures); production deploy job SKIPPED. Manual security inspection confirmed `handleKoinRequest` enforces admin/owner role and `currentUser` applies the Owner guard. Codex code review reported no major findings; formal GitHub review submissions remain 0 and separate security-review metadata remains null. Active Worker is still v89 at 100% traffic, so this code fix is not deployed. Gate 0 remains NO-GO. Evidence: [Run 281](evidence/run281-live-package-worker-d1-owner-session-public-qa-20261218-0034wib.md).


## Run 282 — authoritative package verification (2026-12-18T02:05:10+07:00)

Library file `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` reopened and materialized. SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` matches owner reference. Size 7,873,015 bytes; ZIP integrity PASS; 64/64 manifest files match declared byte lengths and SHA-256 values; root README SHA-256 `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`. Repository main `f607eaa68c7bcf7e2b266293aecc54da3ea5e10f`; Worker `biner` v89 / 100% traffic; D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Audit execution remains read-only. Evidence: [package verification](evidence/run282-authoritative-package-verification-20261218-0205wib.md).


## Run 283 — identity refresh (2026-12-18T02:20:25+07:00)
- Main commit after PR #108: `69e2904ed47f6e099a99347b8107933b841f1de2`.
- Active Worker: `biner` v89, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker binding names rechecked: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, DB. Owner-specific binding names remain absent. No secret values read.
- Evidence: [Run 283](evidence/run283-live-d1-owner-bindings-triggers-restore-verifier-20261218-0220wib.md).



### Run 283 — PR #111 merge and exact-head acceptance (2026-12-18)
- PR #111 merged to main as `a85ff7b63442441da080469c388144f08c97e66a`. Exact-head Actions #1658 SUCCESS: full local migration history PASS, `npm run check` PASS, `npm test` PASS, 369/369, 0 failures; production Worker deploy job SKIPPED.
- The merged restore verifier no longer requires a fabricated initial Global policy, reports NOT_CONFIGURED when no active Global policy exists, accepts an explicit 65% configured policy, and rejects the known unspecified migration-0029 50% seed. The actual restore workflow was not dispatched; this verifies its conformance logic, not a production backup restore.
- PR #108 remains merged; main commit now includes both A/B isolation tests and restore-verifier tests. Main CI after PR #111 merge was not yet listed at this checkpoint; no mainline post-merge run is claimed.
- Worker remains v89 / 100% traffic; no production deployment, D1 migration, or data mutation occurred.


## Run 284 identity refresh — 2026-12-18 03:33 WIB
- Current GitHub `main`: `a85ff7b63442441da080469c388144f08c97e66a`.
- Active Worker `biner`: version 89, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 is at migration 0028. The active deployed version metadata has no source commit SHA; provenance remains BELUM DIKETAHUI.
- Package SHA and 64/64 manifest checks passed again. Full evidence: [Run 284](evidence/run284-live-worker-v89-d1-outcome-ui-ci-and-owner-preflight-20261218-0333wib.md).


## Post-merge identity — 2026-12-18 03:40 WIB
- Main advanced from `a85ff7b63442441da080469c388144f08c97e66a` to `5702e7ca2e8552db7540ec57668956df495e8967` after merging the Owner secret-name release preflight PR #112.
- Main post-merge CI #50152270248 was IN_PROGRESS at capture. No production Worker or D1 deployment followed the merge; active Worker remains v89/100% traffic and D1 remains at migration 0028.


## Run 284 final CI verification — 2026-12-18T03:41:17+07:00
- Main `5702e7ca2e8552db7540ec57668956df495e8967` push CI #50152270248 completed SUCCESS, 374/374 tests; deploy job SKIPPED.
- Active Worker remains v89 and D1 remains at migration 0028. The merge changed release workflow/tests only; no production deployment occurred.


## Run 285 — identity refresh (2026-12-18T04:23:47+07:00)

- Authoritative package reopened from Library: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP integrity test PASS; MANIFEST verifies 64/64 payload files by byte length and SHA-256. Root `README.md` is authoritative; `99_ARSIP_NON_AKTIF` remains excluded.
- Repository `aryaandrayugabali01-hue/bin`: main HEAD `5702e7ca2e8552db7540ec57668956df495e8967`; audit branch pre-run HEAD `8fd08178ff480aa0566ef73a74fd5376349a8dcf`.
- Existing Worker `biner`: active version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Existing D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 application tables, 28 applied migrations through `0028_winrate_multiplier_contract.sql`.
- Inspection mode: Cloudflare/GitHub GET and D1 SELECT only; no production write, migration, deployment, secret change, or user mutation.


## Run 286 identity refresh — 2026-12-18T05:29:04.429+07:00
- Main HEAD: `5702e7ca2e8552db7540ec57668956df495e8967`.
- Worker `biner`: version 89 / 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- D1 `biner-db`: binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production storage, 28 migrations through 0028.
- Owner secret names are absent from the active Worker binding list; values were not read. See Run 286 evidence.


## Run 287 identity and rollback refresh — 2026-12-18T06:31:48+07:00

- Authoritative ZIP SHA-256 exact: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS; manifest 64/64 payload hashes and byte lengths PASS; revision 7 dated 2026-12-11.
- Current main: `5702e7ca2e8552db7540ec57668956df495e8967`.
- Worker `biner`: v89 active at 100%, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Previous v88 is `e24e7101-f494-4947-844a-e8c5a5b2721d`.
- v88/v89 share compatibility date `2026-11-16`, `nodejs_compat`, and the same binding names/types; both point DB to the existing `biner-db` UUID. Both lack Owner-specific binding names. v88 source commit mapping and compatibility after D1 migration 0028 remain BELUM DIKETAHUI.
- D1 `biner-db`: existing UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 28 applied migrations through 0028. Read-only Time Travel bookmark retrieval succeeded; bookmark value is not copied into this report.
- No production resources changed. D1 reads were SELECT-only: `rows_written=0`; `changed_db=false`.
- Detailed evidence: [Run 287](evidence/run287-live-d1-worker-rollback-pr113-slider-public-recheck-20261218-0631wib.md).


## Run 287 final audit-branch provenance — 2026-12-18T06:43:19+07:00

- Existing documentation branch `audit/gate0-v11` current head: `73bc48abcb9dcee05cd3be9625b493a5dfb1e603`.
- Compared with current `main` `5702e7ca2e8552db7540ec57668956df495e8967`, the audit branch is 782 commits ahead / 5 behind.
- Existing PR #60 remains draft/open and targets older base `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. No rebase, merge or production deployment was performed.
- Candidate code PR #113 remains draft/open, head `59e3d77eff5c3512474f37d5a57f4fb6635e1ec4`, current exact-head CI #50183500595 SUCCESS 377/377; deployment SKIPPED.



## Run 288 identity refresh — 2026-12-18T07:28:24+07:00
- Exact authoritative ZIP SHA-256 verified; ZIP integrity PASS; manifest 64/64 entries verified.
- Current main HEAD: `5702e7ca2e8552db7540ec57668956df495e8967`; existing audit branch head before this run: `b9abd96d4f207bc50c94ab075dea10d46fe7d452`.
- Worker `biner` v89 remains 100% traffic at deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; v88 source commit remains BELUM DIKETAHUI.
- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 tables, latest applied migration 0028.
- Production changes: none; D1 reads SELECT-only (`rows_written=0`, `changed_db=false`). See [Run 288 evidence](evidence/run288-pr113-ci-v88-deployment-live-d1-20261218-0728wib.md).


## Run 288 final audit pointer — 2026-12-18T07:42:00+07:00
- Final audit branch: audit/gate0-v11, HEAD 4905182cfa5f1b9d26ce8190b1d94cc770ece52e at end of screenshot correction; this baseline document is updated in the following commit.
- Current main remains 5702e7ca2e8552db7540ec57668956df495e8967. Production Worker remains v89; D1 latest applied migration remains 0028.
- No production mutation, deployment, provisioning, migration, or public/auth source change. D1 reads were SELECT-only; rows_written=0; changed_db=false.


## Run 289 — exact Worker v89 source mapping — 2026-12-18T08:34:14+07:00
- Cloudflare Worker `biner` v89 is at 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active Worker source map was retrieved from Cloudflare and all 9 embedded source modules exactly matched GitHub commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` (2026-12-15T04:28:49Z). This closes v89 source-commit mapping.
- v88 source mapping remains BELUM DIKETAHUI; historical version metadata has no commit annotation and no historical source body was exposed by the documented current-content endpoint.
- Current main HEAD `5702e7ca2e8552db7540ec57668956df495e8967`; audit branch head before Run 289 `dc72518d0ff37a4863e11a0338dca1bd5a6eba74`.


## Run 291 — live identity and D1 refresh — 2026-12-18T10:34:11+07:00

- Authoritative ZIP exact SHA verified; ZIP integrity PASS; manifest 64/64 hashes and byte lengths PASS; revision 7, dated 2026-12-11.
- Current main SHA `5702e7ca2e8552db7540ec57668956df495e8967`; audit branch pre-run SHA `94d38e4213fda67f474c69b655b975a51041b454`.
- Worker `biner` v89 remains 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production storage; 24 tables; applied migration watermark 0028. Owner=0, owner_guard=0, legacy wallets=18, Koin operational rows=0.
- Active Worker secret names contain Admin/Google only; Owner secret names absent. Values were not accessed.
- D1 queries were SELECT-only: `rows_written=0`, `changed_db=false`. No production resource changed. See [Run 291 evidence](evidence/run291-authority-pr114-worker-d1-conformance-20261218-1034wib.md).
## Run 293 — 2026-12-18T12:31:22+07:00 (Asia/Jakarta)

- Authority reopened and verified: exact ZIP SHA `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC PASS; manifest 64/64 payload hashes and byte lengths PASS.
- Current GitHub main: `f4dd425da17290e15822a8aac1d9f18f1018cbde`; audit branch at run start: `f7ae1d0752671c4b67ea4519c6d21f3461abb554`.
- Existing Worker `biner`: v89 / 100% traffic; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. v88 `e24e7101-f494-4947-844a-e8c5a5b2721d` remains available but predates migration 0028.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage `production`, 24 application tables, 28 applied migrations through 0028.
- Owner secrets names absent; Owner users 0; owner_guard 0. Koin accounts, ledger, rounds, policies, batches, policy audit and Admin operations all 0; legacy wallet rows 18; legacy ledger rows 0.
- PR #114 merged as `f4dd425da17290e15822a8aac1d9f18f1018cbde`; exact-head CI #1725 passed 378/378. Main push CI #1736 was in progress at capture; deploy is not eligible for this push event.
- Time Travel current and ~7-day bookmarks available; ~30-day lookup HTTP 500 / code 7500; plan/retention remains BELUM DIKETAHUI. No restore/export/rollback.
- Public source route map refreshed; direct web retrieval was inaccessible, so no new HTTP status/screenshots claimed. Prior Browser Rendering route evidence retained; numeric SSIM pending.
- D1 reads SELECT-only; `rows_written=0`, `changed_db=false`. No production resource changed.
- Evidence: [Run 293](evidence/run293-owner-auth-mode-preflight-d1-rollback-refresh-20261218-1228wib.md).


## Run 293 final main CI closure — 2026-12-18T12:34+07:00

- Main post-merge Actions #1736 (`50232627422`) on `f4dd425da17290e15822a8aac1d9f18f1018cbde`: SUCCESS. Full isolated local D1 migration history PASS, source pack PASS, `npm run check` PASS, `npm test` 378/378 PASS (0 failed, 0 skipped). Production Worker deploy job SKIPPED.
- Fresh Cloudflare Browser Rendering root request returned HTTP 200 at 390×844/DPR1. The subsequent route request was rate-limited HTTP 429/code 2001; this is a Browser Rendering API limit, not an origin status. Last full smoke remains Run 289 (19 paths: 16×200, 2×404, 1×410).
- No production deployment, migration, secret change, user provisioning or D1 write. `rows_written=0`, `changed_db=false`.



## Run 294 — identity and live deployment refresh — 2026-12-18T13:37:46+07:00

- Exact authoritative ZIP reopened: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; MANIFEST 64/64 payload hashes and byte lengths PASS.
- GitHub main HEAD: `f4dd425da17290e15822a8aac1d9f18f1018cbde`. Existing audit branch HEAD after Run 294 screenshot/evidence: `238af2626b51f3f91ee23eac03c2d7db827590d0` before the Run 294 report append.
- Worker `biner`: v89, 100% traffic; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. v88 remains retained as `e24e7101-f494-4947-844a-e8c5a5b2721d`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage `production`, 24 tables, 28 migrations through 0028, size 438272 bytes, created `2026-12-08T16:39:40Z`.
- Run mode: source inspection, read-only Cloudflare queries, isolated in-memory SQLite test, GitHub QA branch/PR and audit documentation only. No production writes, deployment, export, restore, rollback or migration.
- Evidence: [Run 294](evidence/run294-live-owner-d1-rollback-public-20261218-1337wib.md).


## Run 294 follow-up — Global seed correction merged (2026-12-18T13:41:21+07:00)

- PR #113 was marked ready and squash-merged to main as `cb9bb6a35f6f1a5bbb003f0728159de9cd170ae0`.
- The merge removes the unspecified `global-winrate-default-50-20261215` seed, preserves migration slot 0029 as `SELECT 1`, and changes Admin Winrate UI to show `Belum dikonfigurasi` until an authorized Admin explicitly creates Global policy. It also adds local D1 regression coverage with an active synthetic Admin.
- The PR diff touched only the Admin Winrate section of shared `src/ui.js`, migration 0029 and related tests; no public/auth route or component was changed. PR exact-head Actions #1694 passed 377/377 (0 failed/skipped); production deploy was SKIPPED.
- Main push Actions #1744 (`50241883548`) was queued/in progress at this capture. The deploy workflow only runs production deployment on explicit `workflow_dispatch` with Gate 0 GO, backup/restore evidence and rollback acceptance; this merge did not deploy.
- Production D1 remains at migration 0028; migration 0029 was not applied. No production Worker, D1, balance, ledger, round, settlement, user, session or secret changed.
- PR #115 rollback regression was updated to use the new no-op migration filename at head `40e8ff1e195132a7317078e3e6db3060bd495fe7`; exact-head Actions #1745 was in progress at capture.
- The 50% seed mismatch is closed in main source, but restore rehearsal remains unverified because the GitHub Actions Cloudflare token secret availability is BELUM DIKETAHUI and the current restore workflow has not been dispatched. BATCH_QUOTA/payout, Owner custody, v88 rollback, market/public/Member acceptance remain critical blockers.


## Run 294 CI follow-up — main validation PASS (2026-12-18T13:43:57+07:00)

- Main merge commit `cb9bb6a35f6f1a5bbb003f0728159de9cd170ae0` completed Actions #1744 / run `50241883548`: SUCCESS. `npm run source:pack`, full local D1 migration history, `npm run check`, and `npm test` passed; test summary 381/381, 0 failed, 0 skipped.
- Run #1744 had only the `validate` job. No production deployment job was created or run.
- Production remains Worker v89 / 100% traffic and D1 migration 0028; read-only post-merge SELECT confirms active Owner 0, `owner_guard` 0, legacy wallets 18, Koin accounts/ledger/rounds/policies/batches 0, `rows_written=0`, `changed_db=false`.
- PR #115 head `40e8ff1e195132a7317078e3e6db3060bd495fe7` is still running its exact-head validation after adapting the rollback test to the no-op 0029 migration. Do not merge it until this run finishes successfully.
- Gate 0 remains NO-GO: Owner custody/configuration, BATCH_QUOTA, payout range, rollback safety, restore rehearsal, market freshness and public/Member acceptance remain unresolved.


## Run 294 final follow-up — rollback regression merged and main CI PASS (2026-12-18T13:47:50+07:00)

- PR #115 was squash-merged as main commit `f340abe74cdae8fe4284860327f52dbe3d03f382` at `2026-12-18T06:44:39Z`. The in-memory v88/post-0028 rollback compatibility regression is now permanently in `tests/gate0-worker-v88-rollback-compat.test.mjs`.
- Main Actions #1751 / run `50242431769`: SUCCESS, 382/382 tests, 0 failed, 0 skipped. Source pack and `npm run check && npm test` passed. `Deploy existing BINER Worker` was SKIPPED.
- Current main contains both Gate 0 fixes: PR #113 no-seed Global policy migration/Admin UI correction (`cb9bb6a...`) and PR #115 rollback regression (`f340abe...`). No public/auth source was changed by either PR; PR #113 touched only Admin Winrate UI, migration 0029 and tests; PR #115 added a test file.
- Post-merge production recheck: Worker v89 remains 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; D1 remains at 28 migrations through `0028_winrate_multiplier_contract.sql`, active Owner 0, `owner_guard` 0, legacy wallets 18, Koin accounts/ledger/rounds/policies/batches 0. D1 SELECT metadata: `rows_written=0`, `changed_db=false`.
- The no-seed correction is source-merged but migration 0029 is not applied to production. The restore workflow is still not executed: GitHub Actions token availability is BELUM DIKETAHUI and the connected GitHub tools expose no workflow-dispatch action. No production export/restore/rollback occurred.
- Gate 0 remains NO-GO due Owner custody/configuration, BATCH_QUOTA and payout 85–95 vs 89–95 mismatch, unsupported stake bounds, market symbol/timeframe mismatch and missing source timestamps, restore rehearsal, remaining profile/external-consumer/public/Member acceptance.



## Run 298 — current identity refresh (2026-12-18T16:31:30+07:00)

- Authoritative ZIP re-opened and verified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- GitHub repository `aryaandrayugabali01-hue/bin`: `main` HEAD `f340abe74cdae8fe4284860327f52dbe3d03f382`; `audit/gate0-v11` HEAD before Run298 docs `9d20fc1e0060ce09d7f904f97eaaa65b19434864`.
- Cloudflare Worker `biner`: v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%. Domain `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; D1 version `production`, 24 application tables, 28 applied migrations through `0028_winrate_multiplier_contract.sql`. Current main contains migration 0029, not yet applied to production.
- Worker settings binding metadata (names/types only): `ADMIN_PASSWORD` secret_text, `ADMIN_USERNAME` secret_text, `DB` D1, `GOOGLE_CLIENT_ID` secret_text, `GOOGLE_CLIENT_SECRET` secret_text. Owner direct credentials/bootstrap bindings remain absent; no secret values were read.
- Timestamp: UTC `2026-12-18T09:31:30Z`; Asia/Jakarta `2026-12-18T16:31:30+07:00`. Mode: production observation read-only; no QA mutation.


## Run 298 final checkpoint — PR #116 merged (2026-12-18T16:31:30+07:00)

- Owner preflight PR #116 was merged by squash at 2026-12-18T09:39:29Z; main HEAD is now `8fe10af01a2cf474e9282e6656b91998ffee7e64`. Audit branch HEAD before this checkpoint was `72822721c4f9a2c99885beaf2f0d1f75700faeae`.
- Exact-head PR CI run `50267728964`: SUCCESS. `npm run source:pack`, `npm run db:local` (local migrations through 0030), `npm run check`, and `npm test` all passed; 387/387 tests, 0 failed, 0 skipped. Production deploy job was skipped for the pull_request event.
- Main push validation run `50268281992` was queued at the latest poll; its deploy job is not eligible for a push event. No production deploy was triggered by the merge.
- Correction to the migration inventory: current main contains both `0029_global_winrate_requires_explicit_admin_configuration.sql` and `0030_koin_canonical_market_reference_symbols.sql`; production D1 is still applied only through 0028.
- Production Worker remains v89 / 100% traffic; D1 remains read-only and unchanged.



## Run 298 post-merge production identity recheck (2026-12-18T16:41:05+07:00)

- Cloudflare deployed Worker re-read after PR #116 merge: version 89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. No new deployment.
- Existing `biner-db` production D1 re-read: 28 applied migrations through 0028; Koin accounts/ledger/rounds 0; Owner/owner_guard 0. Query metadata `rows_written=0`, `changed_db=false`.
- Main push validation run `50268281992` remains IN_PROGRESS at this check. No production operation was issued.


## Run 299 identity refresh — 2026-12-18T17:30:25+07:00

- Authority package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC and manifest 64/64 file hashes verified.
- Repository: `aryaandrayugabali01-hue/bin`, branch `main`, HEAD `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`. Gate 0 docs remain on `audit/gate0-v11`; latest evidence commits recorded in Progress Ledger.
- Domain: `https://biner.my.id`.
- Worker: `biner`, active version 89 / version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; 100% traffic. Deployment created 2026-12-15T04:30:16.168586Z. No new deployment after PR #117 merge.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, version `production`, 24 application tables, 28 applied migrations through 0028. Production Time Travel bookmark GET succeeded; restore not invoked.
- Existing BINER-named staging D1s `biner-gate0-final-staging-20261215` and `biner-gate0-staging-20261215` are empty and unbound; not used.
- Mode: production observations are read-only SELECT/API metadata only; local D1 migrations were run by CI in isolated test environment. No production DDL/DML, migration, restore, provisioning, or deployment.
- Current status: Gate 0 NO-GO. See `GATE0_DECISION.md` and Run 299 evidence files.


## Run 299 follow-up — active Worker provenance (2026-12-18T17:30:25+07:00)

- Cloudflare Worker v89 version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` metadata: created `2026-12-15T04:30:15.055542Z`, source `wrangler`, annotation `workers/triggered_by=version_upload`. Active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` created `2026-12-15T04:30:16.168586Z`, 100% traffic. Version metadata has no Git commit SHA/build run ID/source hash; exact deployed source commit remains BELUM DIKETAHUI.
- GitHub run `49463356231` at 04:28:52Z had only validate, no deploy job. Current deploy workflow was changed later in PR #101 at 05:51:19Z. Worker v89 was uploaded through Wrangler outside the observed GitHub deploy workflow.
- Evidence: `evidence/run299-worker-v89-provenance-20261218.md`.


## Run 300 — live baseline refresh (2026-12-18T17:58:31+07:00)

- Main HEAD: 3999a6df6d46c9ea416d26fcd1eb48c75354ba73; audit branch pre-run HEAD: ecefbabda26513792681a8090839259415ab3ee5.
- Worker biner v89 / version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b / deployment f5623454-2c7c-451e-a0c2-fb59e28edff1 / 100% traffic. No new deployment.
- D1 DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; production remains at 28 applied migrations through 0028. Current main has 0029/0030, applied only in local CI.
- Cloudflare metadata num_tables=0 conflicts with SELECT sqlite_master inventory of 25 non-system tables (24 application plus _cf_KV); see Run 300 evidence.
- Exact Worker source commit remains BELUM DIKETAHUI; v89 metadata has no commit annotation and content/v2 exceeds the connected tool's 32 MiB response limit.
- Authority package SHA/CRC/manifest checks PASS. Gate 0 remains NO-GO. Evidence: evidence/run300-live-d1-worker-source-recheck-20261218-1758wib.md.


## Run 300 follow-up — deployed Worker source provenance closed (2026-12-18T17:58:31+07:00)

- Active Worker identity is unchanged at v89/version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b/deployment f5623454-2c7c-451e-a0c2-fb59e28edff1/100% traffic.
- Run 265 and Run 270 source-map evidence records exact 9/9 sourcesContent matches to commit 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f. GitHub compare confirms current main 3999a6df6d46c9ea416d26fcd1eb48c75354ba73 is 30 commits ahead, 0 behind. Worker v89 source provenance is therefore PASS; current-main/production parity remains NO-GO.
- The current content/v2 re-fetch exceeded the connector 32 MiB cap, but the immutable version/deployment IDs still match the existing source-map evidence. See evidence/run300-worker-provenance-and-schema-export-followup-20261218.md.


## Run 301 — active Worker source-map fingerprint and main delta (2026-12-18T18:42:47.187+07:00)

- Worker `biner` remains v89 / 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Read-only Worker script download code-part SHA-256: `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`; source-map SHA-256: `148e7bd4b18a18c8d1ec089705861855f78f77b9c4a24b68bef3520c641d2742`.
- 9/9 embedded source modules exactly match GitHub commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. Current main `3999a6df6d46c9ea416d26fcd1eb48c75354ba73` is 30 commits ahead and 0 behind, so the deployed v89 source is proven but current-main parity is not.
- Current main CI run `50277591559` / run 1779: validate success; production Worker deployment job skipped.
- D1 was not queried in this run; last verified production binding `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 28 applied migrations through `0028` remains the prior Run 300 baseline. No D1 operation occurred in this run.
- No production Worker, D1, public/auth page, secret, account, balance, ledger, round, or settlement was changed. Full evidence: `docs/gate0/evidence/run301-api-external-consumer-compatibility-20261218.md`.

## Run 303 — current identity refresh (2026-12-18T20:31:39+07:00)

- Authoritative package SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; ZIP integrity PASS; manifest 64/64 payload hashes and byte lengths PASS.
- Current main HEAD: bdc1d9246c6ec7ca72d369b8480264f0d7440636.
- Production Worker biner v89 / 100% traffic; version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Domain biner.my.id; binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Production D1 read-only snapshot: 26 tables; 28 applied migrations through 0028_winrate_multiplier_contract.sql; Owner/owner_guard/Koin accounts/ledger/rounds/policy versions/batches counts are all 0; query metadata rowsWritten=0.
- Current main CI #1836 validate SUCCESS; deployment SKIPPED. Candidate PR #120 CI #1843 pending on exact head 83b1ebf7fe4ca57c9d47a3f545cb7a3b3e9c1715.
- Web access to homepage and /api/health unavailable in this run; public HTTP status remains BELUM DIKETAHUI. No production resource or data changed.

- Audit documentation branch head after Run 303 evidence/report updates: 986c2835613de12794836e049de2e634aae31169 before the final Public Baseline note; subsequent Public Baseline update commit: d90a51d04b2b6def506bca138270c1f363e20d6b.
- Non-production API transport candidate branch head: 83b1ebf7fe4ca57c9d47a3f545cb7a3b3e9c1715; draft PR #120; exact-head CI #1843 pending.

- Final audit/gate0-v11 documentation head for Run 303: ef56b4849a894e4f1b3154b881ab94fd4f4242bc.

- Final audit/gate0-v11 HEAD after all Run 303 evidence and progress updates: b1d2483c4a9508c5386154e0458075b07ab760d5.

## Run 303 final checkpoint

- Latest completed progress/evidence commit before this baseline refresh: fcb103fcfe30232ad44778e24d5fcb95c66bc5ee.
- Candidate API transport PR #120 exact head 0e0126b64629ea6d2b91872dd5c5fac9748b8bc4 passed Actions #1853 (400/400); deployment skipped.
- Production identity remains Worker v89 / 100%, D1 28 migrations through 0028; Gate 0 overall NO-GO.

## Run 303 — current main refresh after 7b77

- Current main HEAD: 7b77dfbf132c60d9cc985a4aca6b522e4ec6076f.
- Deployed Worker v89 source commit: 2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f; main is 32 commits ahead / 0 behind.
- Main added migration 0031 (50.00% Global seed) and 0032 (50,000 Koin cap). Active ZIP specifies neither numeric initial Global target nor maximum stake; both remain BELUM DIKETAHUI.
- Production D1 remains at 0028; neither migration is applied. No production resources changed.


## Run 308 — current identity recheck (2026-12-18T22:24:00+07:00)

- Active package SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64 PASS.
- Current main: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Audit branch before this run's doc updates: `79300fa31d4cff99afb2c4a073698625b128ce7e`.
- Worker `biner`: v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; last deployment 2026-12-15T04:30:16.168586Z.
- D1 `biner-db`: binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 applied migrations through 0028.
- Cloudflare confirms `biner.my.id` is an enabled production Worker custom domain for service `biner`; source-to-main commit provenance remains BELUM DIKETAHUI.
- Worker binding names were inspected only; secret values were not read. Owner and Twelve Data binding names are absent.
- Mode: read-only production inspection + GitHub audit-branch documentation. No production mutation.


## Run 310 — current identity refresh (2026-12-19T00:23:00+07:00)

- Active ZIP name and SHA-256 reverified; ZIP integrity PASS; MANIFEST.json 64/64 payload byte lengths and SHA-256 PASS.
- Repository main: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; existing audit branch `audit/gate0-v11`: `a5b6e65de04793cd5e6c7c6c5d6d418560cc8dc4` before Run 310 documentation commits.
- Branch compare: audit branch is 1,188 ahead / 15 behind current main, merge base `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. PR #60 remains draft/open and unmerged.
- Worker `biner` v89 / 100% traffic, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker binding names were read without secret values. Owner and Twelve Data secret binding names remain absent.
- Main CI #1925 and audit PR #60 CI #1949 both validate SUCCESS; production deploy jobs SKIPPED.
- Mode: production read-only inspection + audit-branch documentation. No production resource/data mutation.
- Evidence: `evidence/run310-live-d1-public-provider-branch-recheck-20261219-0023wib.md`.



## Run 311 — identity and deployment refresh (2026-12-19T01:38:10+07:00)

- Current main: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Production Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain `biner.my.id`; D1 binding `DB` to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 applied migrations through `0028_winrate_multiplier_contract.sql`.
- Current audit branch compare remains 1,198 ahead / 15 behind main; PR #60 draft/open. Candidate PR #126 is based on current main, 40 ahead / 0 behind, draft/open.
- Production mode: read-only SELECT and Cloudflare metadata only; no DDL/DML, migration, secret values, provisioning, or deployment.
- Evidence: `docs/gate0/evidence/run311-owner-zip-authority-20261219.md`.


## Run 312 — live identity refresh

- Verified active package SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC passed.
- Current production `main`: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`.
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Active D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 applied migrations through 0028.
- Raw deployed `index.js` module SHA-256 `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`; source-map SHA-256 `148e7bd4b18a18c8d1ec089705861855f78f77b9c4a24b68bef3520c641d2742`.
- See `evidence/run312-live-worker-v89-koin-admin-write-surface-20261219-0156wib.md`.



## Run 314 — identity refresh (2026-12-19T03:27:32+07:00)

- Active ZIP SHA-256 reverified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 65 ZIP entries, 64/64 manifest hashes match, CRC PASS.
- Current main: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; audit branch before this run: `c22e23cdcdf1573f881f2d3884cd18cbe3af13b1`.
- Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; domain `biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 28 migrations through 0028.
- Worker bindings expose DB, Admin credential names, and Google OAuth secret names; Owner credential/bootstrap-key names are absent. Secret values were not read.
- Production mode remained read-only; no Worker, D1, traffic, public/auth, user, session, balance, ledger, round, settlement, or secret changes.
- Evidence: `evidence/run314-owner-bootstrap-koin-write-gate-20261219-0327wib.md`.

## Run 315 — baseline identity refresh (2026-12-19T04:30:54+07:00)

- Authoritative ZIP SHA-256 matched: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; 64/64 manifest hashes and sizes matched.
- Current `main`: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`. Audit branch `audit/gate0-v11`; this run's final audit commit is recorded in the execution response.
- Worker `biner`: active v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%; domain `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production backend; 28 applied migrations through 0028.
- D1 Studio lists 24 application tables; D1 database-list metadata says `num_tables=0`. The discrepancy is BELUM DIKETAHUI.
- Read-only D1 counts: Owner/owner_guard 0/0; sessions 4; Koin accounts/ledger/rounds/policies/batches/Admin operations/audit 0; legacy wallets 18; `koin_policy_control.is_paused=0`. Every query `rowsWritten=0`; `changed_db=false`.
- Worker settings do not expose Owner credential/bootstrap-key binding names. Secret values were not read.
- Mode: production read-only metadata/SELECT; candidate branch CI only. No DDL/DML, migration, provisioning, deployment, or production mutation.



## Run 317 — exact deployed source provenance (2026-12-19T06:22:09+07:00)

Worker `biner` v89 (version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic) was created `2026-12-15T04:30:15.055542Z`. The deployed source map's `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e` and `src/koin-engine.js` blob `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` exactly match GitHub commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` (committed `2026-12-15T04:28:49Z`). They do not match current `main` blobs `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735` and `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.

Current main includes Owner guard enforcement in `currentUser` and `requireKoinAdminUser`; deployed v89 does not. The Worker version bindings are only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`; no Owner/bootstrap binding name appears. The live Cron Trigger is `* * * * *`.

D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: 24 tables, 28 migrations through `0028_winrate_multiplier_contract.sql`; role counts Admin 1/Member 4; Owner/owner_guard 0/0; Koin accounts/ledger/rounds/policy versions/batches/audit all 0; Global Pause 0; 19 Koin triggers. All checks were read-only. Evidence: `evidence/run317-worker-source-provenance-get-readonly-20261219-0622wib.md`.


## Run 322 — deployed Worker identity and source provenance (2026-12-19T08:37:45+07:00)

- Active Worker: v89 / version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; version created 2026-12-15T04:30:16Z.
- Current main SHA `a50563416a4ae7a969aeba8c26a7555a7058b4a5` was committed 2026-12-18T14:54:55Z, after v89 creation.
- Downloaded v89 script body SHA-256 `5cff509a10bf7a12fb82f89c6d3019094b280691e5c526fb4eacda5e40a66628`, 2,570,802 bytes. Source was not printed or persisted.
- Version metadata has no `workers/commit_sha`; exact source-to-commit parity is BELUM DIKETAHUI.
- v89 binding names: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, DB. Owner secret binding names absent.
- Evidence: `evidence/run322-owner-custody-source-parity-20261219.md`.

---

## Run 331 — refreshed identity and execution boundary — 2026-12-19T12:39:52+07:00

- Exact package SHA and all 64 manifest file hashes verified again; archive integrity PASS.
- Current main HEAD `a50563416a4ae7a969aeba8c26a7555a7058b4a5`; audit branch `audit/gate0-v11`; Worker biner v89 / deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` at 100%; domain `biner.my.id`.
- D1 binding DB → biner-db UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration head 0028; 1 active Admin, 4 active Members, 0 Owner; Koin operational tables empty.
- Worker settings secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner bootstrap and Twelve Data key names are absent. No values were read.
- Mode: production read-only Cloudflare metadata/SELECT and D1 export; isolated GitHub branch/PR edits only. No production writes, migration, provisioning, Worker deployment, public/auth modification, or balance/ledger/round/outcome change.

---

## Run 331 addendum — main workflow-only commit — 2026-12-19T12:42:51+07:00

- Main now points to `4e1cbc4f9d2507b9965a4265f0626b6dd4e293b8` after merging PR #129. This commit changes only the existing Gate 0 restore workflow trigger and its test; it does not change Worker application source or Wrangler runtime configuration.
- PR validation completed with production deploy SKIPPED. Main push CI `50450304756` was queued at this timestamp; final deploy status is pending.

---

## Run 331 final identity refresh — 2026-12-19T12:49:30+07:00

- Current main HEAD after PR #130: `d73dcf509923eac7418405d4f0d988b3c61dc13e`. The merged commit changes only the existing Gate 0 restore workflow trigger and its test; it does not change application source or runtime configuration.
- Main push CI run `50450739781` and PR #127 CI run `50450719685` were still validating tests at capture. PR #130 exact-head CI `50450443499` completed SUCCESS; its production deploy job was SKIPPED.
- Production Worker/D1 snapshot remains the last read-only verified state: Worker biner v89 at 100%; D1 biner-db migration 0028; no production change from the workflow merge.

## Run 332 identity refresh (2026-12-19T13:37:59+07:00)

- Authoritative ZIP: BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; manifest 64/64 PASS. Project root within archive: BINER_Rencana_Pengerjaan_Member_v1.1/.
- GitHub main after PR #127 merge: 5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd. Audit branch: audit/gate0-v11.
- Cloudflare Worker biner: version 89, 100% traffic, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Domain zone biner.my.id: active/proxied. D1 biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, production migration 0028.
- Mode this run: production inspection read-only; D1 restore/migrations only on ephemeral local D1. Timestamp: 2026-12-19T06:37:59.817Z / 2026-12-19T13:37:59+07:00.
- Production writes: none; rows_written=0; changed_db=false.


## Run 332 post-PR #132 main identity (2026-12-19T13:39:18+07:00)

- Main commit after payout-authority correction: 0585fea76ab3b957595946a0a293020cf2a555dc.
- PR #132 merged after exact-head CI 50455200588 passed 422/422; deploy SKIPPED. Main push CI was queued at checkpoint.
- Confirmed production deployment ID: f5623454-2c7c-451e-a0c2-fb59e28edff1; version v89 remains at 100% traffic. No deployment occurred.


## Run 333 identity refresh — 2026-12-19T14:31:57+07:00

- Authoritative ZIP `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64 file byte/hash entries PASS.
- Current main head: `0585fea76ab3b957595946a0a293020cf2a555dc`.
- Worker `biner`: v89 / version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain `biner.my.id`; D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`, 24 tables, latest applied migration 0028.
- Current deployed Worker source commit mapping: BELUM DIKETAHUI (version metadata has no commit SHA annotation).
- Evidence: [Run 333](`docs/gate0/evidence/run333-pr133-test-repair-live-d1-market-20261219.md`).


## D1 Time Travel capability refresh — Run 333

- Cloudflare D1 metadata confirms `biner-db` version `production`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 24 tables, file size 438272 bytes.
- Current Time Travel bookmark: `00000390-00000000-00005146-9655c01aef0ec9dd85bddd93bfb3c784`.
- Cloudflare documentation (updated 2026-12-08) says Time Travel is always on and supports point-in-time restore within 7 days on Workers Free or 30 days on Workers Paid. Actual account plan/retention entitlement remains BELUM DIKETAHUI. Bookmark existence does not prove a restore was performed.
- Run 332 local restore rehearsal remains the latest local restore evidence; no production restore was executed.


## Run 334 — fresh identity and read-only production verification — 2026-12-19T15:31:21+07:00

- Reopened the exact Library ZIP and verified SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Package README is at `BINER_Rencana_Pengerjaan_Member_v1.1/README.md` inside the ZIP's single top-level folder. Manifest has 64 files.
- Current main: `0585fea76ab3b957595946a0a293020cf2a555dc`; audit branch: `audit/gate0-v11`.
- Worker `biner` v89 ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Domain `https://biner.my.id`; D1 `biner-db`, production UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, applied migration 0028.
- Production SQL catalog: 24 application tables. Koin tables exist but accounts/ledger/rounds/policy versions/batches/policy audit are empty. Owner=0 and owner_guard=0.
- Production trigger still allows stake up to 10,000,000 cents (100,000.00 Koin), not the approved 50,000.00 cap.
- Secret inventory names only: Admin and Google secrets present; Owner credentials and bootstrap key absent. No secret values were read.
- Read-only SQL: `rows_written=0`; `changed_db=false`.
- Full evidence: [Run 334](evidence/run334-execution-evidence-20261219.md).

 
## Run 334 continuation — active Worker source-map verification — 2026-12-19T15:42:30+07:00

The active Worker v89 bundle was read from Cloudflare and its source map inspected. Bundle size 2,571,433 bytes; SHA-256 `2f9151444cca7e70033a2a1956697a503a8985c7e4593256856d5cb6e0065d12`. Deployed source matches current main only for `src/market-data.js`; `src/index.js`, `src/koin-engine.js`, and `src/ui.js` differ. Production parity is therefore not established.

The deployed Koin engine still allows 100,000.00 Koin per round, while current main and the BOS amendment require 50,000.00. The deployed payout component is already 85–95. Full evidence: [Worker v89 source parity](evidence/run334-worker-v89-source-parity.md).


## Run 335 — live Worker/D1 identity refresh — 2026-12-19T15:54:47+07:00

- Cloudflare API lists Worker biner version 89 (dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b), active deployment f5623454-2c7c-451e-a0c2-fb59e28edff1 at 100% traffic.
- Custom domain biner.my.id; binding DB → biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Worker secret binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner/bootstrap or Twelve Data key binding name appears; secret values were not accessed.
- D1 applied migration head 0028. Production user aggregate: 1 active Admin, 4 active Members, 0 Owner; owner_guard=0. Koin accounts/ledger/rounds/policy versions/policy audit/batches/Admin operations=0; koin_policy_control=1 row, is_paused=0; legacy wallets=18.
- Production users/sessions schema lacks auth_epoch. Candidate migration 0034 is not live.
- All production SQL was SELECT-only: rows_written=0; changed_db=false. No Worker/D1 mutation, migration, secret write or deployment.


## Run 335 continuation — current main after product-doc merge — 2026-12-19T16:10:00+07:00

- Main advanced to 52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5 by squash-merging PR #134. The merge contains product authority documentation and regression-test changes only; no Worker source, migration or deployment configuration change.
- PR #134 exact-head CI #2145 passed 422/422; deploy SKIPPED. Main commit's own workflow run was not yet listed at capture.
- Production Worker v89 and D1 migration 0028 remain unchanged.


## Run 336 — latest repository, Worker and D1 identity — 2026-12-19T16:24:29+07:00

- Current main verified via GitHub branch API: 52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5.
- Current audit branch: audit/gate0-v11.
- PR #133 auth candidate branch: security/owner-csrf-main-sync-20261219, latest head f19e46144e30ba2534390da56961a46a697ecd06, OPEN/UNMERGED.
- Worker biner v89, active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic; custom domain biner.my.id.
- D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, production, 24 tables, latest applied migration 0028.
- D1 users/sessions do not yet contain auth_epoch; Owner=0 and owner_guard=0. Owner/bootstrap secret names remain absent. No secret values were read.
- Current Worker deployed version does not include the candidate PR #133 changes; source provenance to current main remains BELUM DIKETAHUI.
- Read-only D1 metadata: rows_written=0; changed_db=false.


## Run 339 — current main and live identity refresh — 2026-12-19T19:22:50+07:00

- Main HEAD: `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; audit branch `audit/gate0-v11` continued from Run 338.
- Cloudflare Worker `biner` v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; domain `biner.my.id`.
- D1 binding DB → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; applied migrations 0001–0028 only.
- Live Worker binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, DB. Owner/bootstrap and Twelve Data binding names absent; no secret values read.
- Read-only schema/count checks: users=5 (1 ACTIVE Admin, 4 ACTIVE Members, 0 Owner); owner_guard=0; Koin accounts/admin operations/ledger/rounds/policy versions/policy audit=0; users/sessions lack auth_epoch.
- Evidence: `docs/gate0/evidence/run339-current-main-live-d1-auth-market-20261219.md`. SQL/PRAGMA metadata: rows_written=0; changed_db=false.


## Run 340 — deployed Worker version provenance recheck (2026-12-19)

Cloudflare API read-only metadata for active Worker `biner` version 89:

- Version ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`; traffic: 100%.
- Version created: `2026-12-15T04:30:15.055542Z`.
- Upload/deployment source: `wrangler`; `last_deployed_from=wrangler`.
- Script ETag: `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Handlers: `fetch`, `scheduled`; compatibility date `2026-11-16`; flag `nodejs_compat`.
- Binding names/types only: `ADMIN_USERNAME` secret_text, `ADMIN_PASSWORD` secret_text, `DB` D1, `GOOGLE_CLIENT_ID` secret_text, `GOOGLE_CLIENT_SECRET` secret_text.
- Exact Git commit SHA corresponding to deployed version 89 remains BELUM DIKETAHUI. The active version timestamp predates current main HEAD `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; no source-to-deployment equivalence is claimed.
- No script, setting, secret value, route, traffic allocation or deployment was changed.


## Run 340 — exact production Worker source commit resolved

The earlier BELUM DIKETAHUI source-to-deployment note is superseded by direct GitHub Actions evidence:

- Deployment workflow run #1232 / `49463356231`: https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49463356231
- The deploy job checked out exact main commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- The same job applied only `0028_winrate_multiplier_contract.sql` to production D1 `biner-db`, then ran `npm run deploy`.
- Wrangler output recorded `Current Version ID: dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, matching active Worker version 89 from the Cloudflare API.
- Cloudflare version metadata independently confirms version 89 was created `2026-12-15T04:30:15.055542Z`, source/last_deployed_from `wrangler`, with the same version ID and script ETag.
- Therefore production Worker v89 source commit is **`2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`**. Current main HEAD `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5` is 40 commits ahead and 0 behind that deployed commit. This establishes the source baseline; it does not prove production feature parity with later main changes.
- Production D1 migration head 0028 is corroborated by the same deploy job's remote migration output and current read-only D1 ledger.

## Run 342 — refreshed repository, Worker and D1 identity

- Timestamp: 2026-12-19T21:35:46+07:00 (Asia/Jakarta); authoritative ZIP SHA-256 exact match; archive integrity PASS; manifest 64/64 PASS.
- Main HEAD: `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; audit branch `audit/gate0-v11` existed at `82016b2e82125b72d315a7404f251adeefcda728` before Run 342 writes.
- PR #127 is CLOSED/MERGED at 2026-12-19T06:30:17Z.
- Cloudflare API confirms Worker `biner` version 89 / version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; cron `* * * * *`.
- Deployed source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`; current main is 40 commits ahead, 0 behind. `src/index.js`, `src/ui.js`, `src/koin-engine.js` blobs differ; `src/market-data.js` and migration 0028 match.
- Production D1 remains at migration 0028. Mode: production read-only inspection plus non-production PR branch repair.



## Run 343 — identity and deployed-source refresh (2026-12-19T22:33:35+07:00 (Asia/Jakarta))

- Authoritative ZIP SHA-256 reverified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive test passed and manifest 64/64.
- Remote main: `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; audit branch at run start: `810a71bf8356455e3a9af9530b434341e4dc2b8e`.
- Worker `biner` v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. D1 binding `DB` → `biner-db` / `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Deployed source map proves v89 matches GitHub source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` for index/ui/koin-engine/market-data. Current main differs in index/ui/koin-engine; market-data is identical. Full blob hashes are in the Run 343 evidence file.
- D1 production migration head remains 0028. Owner=0; owner_guard=0; auth_epoch columns absent; no Koin accounts/ledger/round/policy/audit rows; policy control singleton exists and is not paused.
- Gate 0 remains NO-GO. See `evidence/run343-live-worker-source-map-d1-public-20261219.md`.


## Run 344 — identity and D1 read-only recheck

- Main `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; audit branch pre-run `e1b8a31cd0366e7f249c719289587a06b3435b9a`.
- Worker `biner` v89 at 100%, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; domain `biner.my.id`; binding `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Read-only D1 query confirms applied migration 0028; rows_written=0; changed_db=false. Identity/provenance PASS; production feature parity remains NO-GO.

## Run 346 — live identity refresh (2026-12-20T00:26:38+07:00)

- Authority ZIP SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; manifest 64/64 PASS.
- Main HEAD `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; audit branch head before evidence commit `ea0b23a8dd0cf44b1d9ecb265a44b3d52ba24d4d`.
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. Read-only source string 2,570,868 characters; UTF-8 SHA-256 `0cdcfc3af382b795f8de12dfceebf5174fa27e1f26132e828a591c3a0d799ea6`.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`.
- D1 SELECT-only state: 5 users, 0 Owner, 0 owner_guard, 0 Koin accounts, 0 ledger rows, 0 rounds, 0 policy versions, 0 policy audit rows; global pause 0. rows_written=0; changed_db=false.
- Gate 0 remains NO-GO due deployed Worker/D1 parity, Owner authority, public visual comparison, Market Reference entitlement, and restore/rollback evidence.

## Run 347 — live identity refresh (2026-12-20T01:23:12+07:00; Asia/Jakarta)

- Authority ZIP SHA-256 exact match; ZIP CRC PASS; manifest 64/64 PASS.
- Main HEAD `52c7bcd44e734c7d3daec0e3a9b069ec6540e1c5`; audit branch pre-update head `5c0e9b9bf6a792704bc02030dbae2cb63daea40d`.
- Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; domain `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration head 0028.
- Worker binding names: `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner bootstrap binding names are absent. Secret values not read.
- SELECT/catalog-only D1 evidence: rows_written=0; changed_db=false. Full Run 347 evidence is in `evidence/run347-live-authority-d1-worker-owner-market-20261220-0123wib.md`.
- Identity PASS; production parity and release remain NO-GO.

### Run 347 restore acceptance update

- Workflow #14 / run `50524594749` completed SUCCESS. Production D1 snapshot export was read-only; snapshot restore and current-main migration application succeeded on isolated local D1; restored-clone integrity/migration/Global-policy verification passed; temporary SQL files were deleted.
- Current-main source/check/test step passed; test summary: 422/422, 0 failed. This proves export + isolated local restore, not a remote restore into a replacement production D1 and not Worker rollback.
