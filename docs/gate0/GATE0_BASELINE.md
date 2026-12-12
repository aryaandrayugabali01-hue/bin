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
- D1 SELECT-only snapshot: 58 sqlite_master objects; 19 application tables plus internal `_cf_KV`; 22 migrations through `0022_dipay_qris_invoices.sql`; `owner_guard=0`, active Owner=0, active Admin=1, active Member=3. Every query reported `rowsWritten=0`; `changed_db=false`.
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
