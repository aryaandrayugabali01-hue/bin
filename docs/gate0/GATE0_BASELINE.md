

## Run 568 — identity refresh (2026-12-28T03:27:22+07:00 Asia/Jakarta)

- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch start: `audit/gate0-v11` at `9b7c41281f169d4a4012dc5ad4dede2bda21d774`.
- Worker `biner`: active v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1: 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`; current D1 backend reports `production`.
- Authority ZIP SHA-256 reverified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; embedded manifest 64/64 files verified.
- Mode: read-only production inspection; Observability queries used `dry=true`; D1 SQL was SELECT-only.
- Evidence: `evidence/run568-public-route-status-viewport-matrix-and-visual-baseline-closeout-20261228.md`.


## Run 569 — identity refresh (2026-12-28T04:38:33+07:00 Asia/Jakarta)

- Authority package SHA verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS; manifest 64/64.
- Main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-update head `5fa03ff9942523f5bed17ace5b475e59313bfb35`.
- Worker `biner` v89 at 100%; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `biner.my.id`; D1 binding `DB`; database UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration 0028.
- No production mutation. Worker source commit parity and full Gate 0 acceptance remain unverified.


## Run 571 — production identity and Owner readiness (2026-12-28T05:54:08+07:00 Asia/Jakarta)

- Main HEAD: 242fe22363af465aa926dbb27acfd1e89f68d711; audit branch pre-run HEAD: 2e7f8acd17d49a4293c28a612e5b5ccf8115522b; current evidence is recorded on existing branch audit/gate0-v11 only.
- Worker biner v89 / 100%; version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Domain https://biner.my.id; D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; applied migration 0028.
- Worker binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, DB, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner credential/bootstrap binding name. No secret value was read.
- D1 aggregate: 1 Admin/CLOSED, 4 Member/ACTIVE, 11 Member/CLOSED; Owner=0; owner_guard=0; auth_epoch absent; admin_user_assignments absent; Koin accounts/operations/ledger/rounds/policy/audit/batches all 0.
- D1 stake trigger remains 100.00–100,000.00 Koin. Global 50.00% seed and 50,000.00 cap migrations are not applied.
- Authority ZIP SHA and 64/64 manifest verification PASS. All D1 reads SELECT-only with rows_written=0 and changed_db=false. No production mutation.

## Run 573 — fresh production identity and read-only D1 snapshot (2026-12-28T07:30:45+07:00 Asia/Jakarta)

- Current main SHA: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch candidate head before evidence update: `ff9c23aa85eb0a34e7510c1d3af1926e436067fd`.
- Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; latest deployment reports 100% traffic.
- Domain `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; Cloudflare metadata reports 24 application tables.
- D1 latest applied migration: `0028_winrate_multiplier_contract.sql`.
- SELECT-only counts: Owner=0, owner_guard=0, Koin accounts=0, Koin ledger=0, Koin rounds=0, policy versions=0.
- Worker secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner credential/bootstrap names absent. No secret values were read.
- Direct D1 Query API SELECT metadata: `changed_db=false`, `rows_written=0`.
- Mode: read-only production API/DB inspection; market QA used public provider endpoints from isolated GitHub Actions; no production Worker/D1 mutation.

## Run 574 — identity and read-only production recheck (2026-12-28T08:28:23+07:00 Asia/Jakarta)

- Authority ZIP SHA-256 verified: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; archive integrity PASS; manifest 64/64 files verified.
- Current main: 242fe22363af465aa926dbb27acfd1e89f68d711. Existing audit branch pre-run HEAD: 25612cadcd83a6cd943f7181bc4ef58a2fc3c17b.
- Worker biner: active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, traffic 100%.
- Domain https://biner.my.id; D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest applied migration 0028_winrate_multiplier_contract.sql.
- Three production D1 SELECT statements rechecked migration history, sqlite_master schema and Owner/Koin counts. Owner=0, owner_guard=0, Koin accounts=0, Koin ledger=0, Koin rounds=0. All successful query metadata: rows_written=0, changed_db=false.
- Inspection mode: production read-only. No production writes, migrations, provisioning, deployment or traffic change.
- Evidence: docs/gate0/evidence/run574-market-reference-api-failure-contract-and-upstream-rights-review-20261228.md.



## Run 575 identity recheck (2026-12-28T09:37:59+07:00 Asia/Jakarta)

- Authority ZIP SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; archive integrity PASS; manifest 64/64.
- Production repository main: 242fe22363af465aa926dbb27acfd1e89f68d711. Audit branch: audit/gate0-v11; screenshot commits 96ace53cc67a5c77a79043cd8f8f9fb47c18bed5, 8c1d117ea7488f19d5c045f88f5e135cf88ad3da, 221177b1b5029584e8b076eef89d98414d22f3e0.
- Worker biner v89 active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic; domain https://biner.my.id.
- D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest applied migration 0028.
- Mode: production read-only plus existing Browser Rendering screenshot capture; no production data or configuration mutation.


## Run 576 — live identity and production schema recheck (2026-12-28T10:29:46+07:00 Asia/Jakarta)

- GitHub `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`; `audit/gate0-v11` pre-run HEAD: `8639992380cda8a10ac25ac4d007885c2b4e1560`.
- Cloudflare Worker architecture read confirms `biner` version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, custom domain `biner.my.id`, D1 binding `DB` to `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 Studio read-only inventory: 24 application tables; latest applied migration is ID 28, `0028_winrate_multiplier_contract.sql`. Read-only counts: Owner 0, owner_guard 0, Koin accounts 0, Koin ledger rows 0, Koin rounds 0 and Koin policy versions 0. Queries were SELECT/PRAGMA only; rowsWritten=0.
- `src/ui.js` blob SHA matches between main and audit branch (`bb73f7d4692acde9a56854ede8ba950310c8e3b9`). No application source or production configuration was changed.

## Run 579 — Owner/Admin release-sequence identity and read-only production snapshot (2026-12-28T13:39:31+07:00 Asia/Jakarta)

- Authority package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS; manifest 64/64 verified.
- Current GitHub main: `242fe22363af465aa926dbb27acfd1e89f68d711`. Audit branch pre-run HEAD: `8a0adc711022dccdda2d63a552ee30673310d94e`.
- Candidate PR #170 remains open/Draft/unmerged; latest candidate HEAD after Run 579 QA changes: `0413b847b5f45d746bed1101bc803552d618d935`; base main `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Cloudflare Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Domain `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028_winrate_multiplier_contract.sql`.
- Production read-only role counts: Owner=0, active Owner=0, owner_guard=0, active Admin=0, Admin/CLOSED=1. Production D1 has no `users.auth_epoch` column and no `admin_user_assignments` table.
- Cloudflare GET secret metadata only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.
- All production D1 queries were SELECT-only. Metadata: `changed_db=false`, `rows_written=0`; no production writes, DDL, DML, migration or provisioning.
- Mode: production read-only inspection plus isolated local-D1 QA and GitHub Actions restore rehearsal. No production Worker/D1 mutation or deployment.

## Run 579 addendum — source/production contract parity (2026-12-28 13:50 WIB)

- Current main and PR #170 candidate `src/koin-engine.js` both implement `MIN_WIN_PROFIT_PERCENT=85`, `MAX_WIN_PROFIT_PERCENT=95`, total multiplier bounds 18500–19500 bp, and stake bounds 10,000–5,000,000 cents (100.00–50,000.00 Koin). No active 0.89 lower bound was found.
- Production D1 migration 0028 still has a stake trigger ceiling of 10,000,000 cents (100,000.00 Koin); migration 0032 is not live. Production parity remains NO-GO.
- Active authenticated Member Koin view source contains no Rp/IDR, DATA CONTOH, QRIS, invoice, deposit, withdrawal or cash-out labels. Legacy IDR/demo prototype functions remain in `src/ui.js`, but `render()` selects Koin-specific renderers for authenticated `userArea`; those legacy `homeView` functions are not selected for authenticated Member. `memberKoinBagView()` currently has no Top Up placeholder; record as a post-Gate0 UI acceptance gap.
- PR #170 changed-path review: no `public/*`, landing-page, legal-page or auth-page template file is changed. The `src/ui.js` diff hunks are Member Koin modal and Admin/Owner event handlers. `src/index.js` changes are backend Owner/Admin auth and management routes. PR remains Draft/unmerged; production public baseline unchanged.

## Run 579 exact candidate workflow reference (2026-12-28 13:50 WIB)

- PR #170 current exact-head QA/restore trigger commit: `26a5e2d794c236d263461ad9bebb7f28ee4c2905`; runtime Owner-only bootstrap guard source commit: `0413b847b5f45d746bed1101bc803552d618d935`.
- Exact-head restore workflow #52242249464 and G0-537 workflow #52242249337 are running. The read-only production export, 0028 verification, isolated restore, candidate migration application and restored-clone integrity/Global policy checks have passed; source/regression checks remain pending.


## Run 585 — fresh Worker and D1 identity recheck (2026-12-28T19:31:55+07:00 Asia/Jakarta)

- Authority ZIP SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS; manifest 64/64 hashes PASS.
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`. Audit branch pre-run HEAD: `85180038e95e842592c0a9e122c43ef8f709713d`; regression test commit: `708c9cc3a48535fbd7381e57c422e5a9ca5fe2ab`; evidence commit: `5a24f82795f7eed19d2f9e8ed8c1a6e68c1f61f6`.
- Worker `biner`: v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Active deployed `index.js` module SHA-256 `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`; deployment run #1232 pins source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028_winrate_multiplier_contract.sql` (28 migrations).
- Fresh SELECT counts: Owner 0; owner_guard 0; active Admin 0; Admin–Member assignment table absent; users/sessions auth_epoch absent; active Global policy 0; Koin accounts/ledger/rounds all 0. Query metadata: rowsRead=203, rowsWritten=0, changed_db=false.
- Mode: Cloudflare production read-only inspection and synthetic local-D1 test definition. Public pages, production Worker, D1, balances, ledger, rounds, settlements and users were not changed.

## Run 589 — baseline identity and deployment/schema recheck (2026-12-28T23:29:06+07:00 Asia/Jakarta)

- Authority ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS (65 entries).
- GitHub main: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD: `21f3e3bb7bfa0c5b247928aae53a82cdad8f94b7`; candidate QA branch exact trigger commit: `e05c3a84540cf71b312714e7f07905d3fc62cfb7`.
- Worker `biner`: active version 89 / 100%; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; deployment created `2026-12-15T04:30:16.168586Z`.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028_winrate_multiplier_contract.sql`.
- Production inspection mode: read-only Cloudflare Worker/D1 API; SELECT-only D1 Studio queries; rowsWritten=0; changed_db=false.
- No public/auth page, Worker, D1, balance, ledger, round, settlement, user, secret, binding, domain or traffic mutation occurred.

### Run 589 final audit branch reference

- Audit branch after Run 589 evidence commits: `7a5fbc10880c2147ed94ea7fe587c1d84d3cf4c0`.
- Candidate PR #170 branch remains at exact QA trigger head `e05c3a84540cf71b312714e7f07905d3fc62cfb7`; PR base main `242fe22363af465aa926dbb27acfd1e89f68d711`.

## Run 590 identity refresh — 2026-12-29 00:35 WIB

- Authority package: /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; source name BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad verified; ZIP integrity PASS; MANIFEST 64/64.
- Repository main HEAD: 242fe22363af465aa926dbb27acfd1e89f68d711. Audit branch pre-run HEAD: 867a960cf3b99fe3ff72a2f7bfab2d9ae0078d67.
- Worker biner v89, active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, traffic 100%.
- D1 biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, 24 tables, latest applied migration 0028.
- Worker secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner credential binding.
- Mode: production inspection read-only; candidate QA isolated; audit documentation branch. No production D1 writes, migration, deployment or user/account mutation. SQL meta rows_written=0; changed_db=false.
- Overall Gate 0 remains NO-GO; see Run 590 evidence file for current D1, Worker, QA and market-rights details.


## Run 591 identity refresh — 2026-12-29T01:30:31+07:00 Asia/Jakarta

- Authority ZIP SHA-256 verified: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; manifest 64/64.
- Repository main remains 242fe22363af465aa926dbb27acfd1e89f68d711. Audit branch pre-run HEAD 506a08fab1384356ffaee29faab045b4cf609f27; after Run 591 report updates the audit branch advances to the commit recorded in PROGRESS_LEDGER.md.
- Worker biner version 89 / 100% traffic; version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1.
- Domain https://biner.my.id; D1 binding DB -> biner-db; UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; applied migration 0028.
- Direct D1 Studio inventory: 24 tables. One Admin exists with status CLOSED; 15 role=user accounts; Owner=0; owner_guard=0; Koin accounts/ledger/rounds=0; admin_user_assignments and auth_epoch absent.
- Inspection mode: read-only Worker/D1 metadata and SELECT/PRAGMA. rowsWritten=0; changed_db=false. No production deployment, migration, provisioning or data mutation.
- PR #170 remains Draft/unmerged; candidate CI #4734 SUCCESS; production deployment skipped. Overall Gate 0 remains NO-GO.

## Run 592 live control-plane refresh — 2026-12-29T02:30:38+07:00 Asia/Jakarta

- Authority ZIP SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64.
- Current main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run head `467754531bc786e36bd81279c7d9d9f65cbd1e42`; restore-trigger commit `09ce527fed6f7df55f9f10486eebd3068c8dddf2`.
- Worker `biner` v89 / 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Custom domain `biner.my.id` is attached and enabled.
- Worker binding `DB` → D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; latest production migration 0028.
- Secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No values read; no Owner credential binding.
- Production reads were metadata/SELECT only; rows_written=0; changed_db=false. No production resource changed.

## Run 593 live identity refresh — 2026-12-29T03:45:04+07:00 Asia/Jakarta

- Authority ZIP SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64.
- Main SHA `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run SHA `05cbea06c21d118c084f4268f86f758fbb0799e2`; candidate PR #170 exact run SHA `cff01d05321112c6669fe0df48776d34207cf23a`.
- Worker `biner` v89 / 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `https://biner.my.id`; D1 binding DB → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; D1 production storage version; 24 tables; applied migration 0028.
- Current D1 Time Travel bookmark lookup succeeded read-only; no restore invoked.
- Worker secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; no Owner credential/bootstrap names. Secret values were not read.
- Public baseline remains PASS from Run 575/582 evidence. Overall Gate 0 remains NO-GO due production parity, Owner/active Admin, Market Reference rights/source mapping, incomplete frontend/API/disclosure acceptance and missing independent review.
- Production inspection mode: read-only metadata, SELECT/PRAGMA; rows_written=0; changed_db=false.


## Run 594 — fresh production identity and release preflight (2026-12-29T04:27:52+07:00 Asia/Jakarta)

- Authority ZIP hash verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64 verified.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD: `9c9ee8a46bb9040cc749c6066700d85847e3fa27`; PR #170 candidate HEAD: `cff01d05321112c6669fe0df48776d34207cf23a`.
- Worker `biner` v89 / 100%; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `https://biner.my.id`.
- D1 binding DB → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration 0028; direct table inventory 24.
- Worker secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner secret names; no secret values read.
- D1 current bookmark retrieved read-only; account plan/retention remains BELUM DIKETAHUI. All SQL was SELECT/schema-only, rows_written=0, changed_db=false.
- Mode: production control-plane read-only, D1 read-only, candidate CI/restore evidence only. No production resource or data changed.


## Run 596 — fresh identity and production Owner/Admin parity (2026-12-29T06:26:26+07:00 Asia/Jakarta)

- Authority ZIP SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64.
- Main HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD `e51669690b9783600beef0cef1ba2fa39428fe5e`; PR #170 candidate HEAD `cff01d05321112c6669fe0df48776d34207cf23a`.
- Worker `biner` v89 at 100%; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `https://biner.my.id`.
- D1 binding DB → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; storage version `production`; latest applied migration 0028.
- Worker binding names/types only: DB (D1), ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET (secret_text). OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY are absent; values were not read.
- Owner=0; owner_guard rows=0; active Admin=0; one Admin CLOSED; assignment table absent; auth_epoch absent from users/sessions; Koin accounts/ledger/rounds/policies/audit=0.
- Production inspection used metadata and SELECT/PRAGMA only; rows_written=0; changed_db=false. No production resource changed.

## Run 598 — fresh identity and production schema snapshot (2026-12-29T08:27:36+07:00 Asia/Jakarta)

- Authority package reopened: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 65 archive entries; embedded manifest 64/64 hashes PASS.
- GitHub main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD: `2c9d942684f15995399d87a49850800948198a3f`; new test commit: `88ba55a7acd193cdd907030af6e97e88414ae54c`.
- Cloudflare Worker `biner`: active version 89 / 100%; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `https://biner.my.id`.
- D1 binding `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028_winrate_multiplier_contract.sql`. D1 Studio returned 24 named tables; migration ledger latest ID 28.
- Mode: Cloudflare architecture/control-plane read-only, D1 SELECT/PRAGMA only, GitHub audit-branch test work. D1 query metadata `rowsWritten=0`; no production migration, DML/DDL, provisioning or settlement was executed.
- Production public/auth pages, Worker, D1 data, balances, ledger, rounds, settlements, users, secrets, bindings, domain and traffic were unchanged.


## Run 599 — deployed Worker source and live D1 identity refresh (2026-12-29T10:31:08+07:00 Asia/Jakarta)

- Authority ZIP SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive 65 entries; embedded manifest 64/64 PASS.
- `main` HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`; audit pre-run HEAD `d91b7af9f397b9de07d2b971daff17093b1aee11`; PR #170 QA pre-run HEAD `cff01d05321112c6669fe0df48776d34207cf23a`.
- Worker `biner` v89 / 100%; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `https://biner.my.id`.
- Read-only deployed bundle download verified `index.js` 1,204,895 bytes, SHA-256 `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`. Its scheduled handler still catches/logs settlement errors without rethrowing.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; latest migration 0028. Fresh aggregate SELECT confirms Owner=0, active Admin=0, owner_guard=0, no assignment table, and no Koin accounts/ledger/round/policy rows.
- PR #170 QA recovery fix committed as `53d836b6ba83bbe3d2448acc247f0fab680fc382`; exact-head CI #4835, restore #957 and G0-537 #34 are queued.
- Production SQL was SELECT-only; rows_written=0; changed_db=false. No production resource changed.

## Run 600 — exact-head QA and live baseline recheck (2026-12-29T11:27:18+07:00 Asia/Jakarta)

- Authoritative Library package reopened: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Manifest declares 64 files excluding `MANIFEST.json`; ZIP has 65 entries including the manifest. Root `README.md` remains the package's highest authority. The 19 December BOS amendment supersedes only the obsolete 11 December payout range: (r=0.85)–(0.95), step (0.01); PROBABILITY only; BATCH_QUOTA retired; Koin has no IDR conversion.
- Repository: `aryaandrayugabali01-hue/bin`; `main` = `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD = `259df8828a987c0fb1e97ed89472439798ed7d57`; PR #170 candidate HEAD = `53d836b6ba83bbe3d2448acc247f0fab680fc382`.
- Cloudflare: Worker `biner`, active version 89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b)) at 100% on deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1); custom domain `biner.my.id`.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; metadata reports 24 application tables; latest applied migration remains 0028.
- No production resource or data was changed. All D1 reads in this run were SELECT/schema inspection; `rows_written=0`; `changed_db=false`.


## Run 601 — fresh production identity and parity recheck (2026-12-29T12:30:24+07:00 Asia/Jakarta)

- Reopened the exact Library authority ZIP and verified SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS, 65 entries, manifest 64/64 hashes and byte lengths PASS.
- Current `main` HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD: `a6de50dc4e7fed52cdb7e81faadd9065aaad2d16`.
- Cloudflare deployment API confirms Worker `biner` v89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`) at 100% on deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Worker setting confirms D1 binding `DB` to `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Secret-name inventory has ADMIN and Google names only; no Owner bootstrap names. Values were not read.
- Latest production D1 migration remains 0028; full read-only findings are recorded in `DATABASE_LEDGER_MAP.md` and `evidence/run601-production-parity-and-review-readiness-20261229.md`.
- All D1 statements in this run reported `rows_written=0`, `changed_db=false`. No production resource changed.

### Run 603 — fresh deployed identity refresh

- Authority ZIP reopened from Library and re-hashed: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS, 65 entries, manifest 64/64.
- GitHub main HEAD remains `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch HEAD before this run was `28307b642f6a0eb37c7db161faaa3670f3b4a68d`.
- Direct Cloudflare API and Worker diagram reconfirm Worker `biner` v89 at 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1), domain `biner.my.id`, D1 binding `DB` to `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, and Cron `* * * * *`.
- Cloudflare version inventory contains 89 versions and 90 deployments; latest version is v89 from 2026-12-15. No PR #170 candidate version is present.
- D1 latest migration remains 0028. Full schema/identity details are in the Run 603 evidence file.


## Run 607 — current identity and production snapshot (2026-12-29T17:30:19+07:00 Asia/Jakarta)

- Authority ZIP SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; ZIP integrity PASS; embedded manifest 64/64 PASS.
- Main HEAD 242fe22363af465aa926dbb27acfd1e89f68d711; audit branch pre-update HEAD 21744bd793e14b48f25f4a8d5f29110596efc4ad; candidate PR #170 HEAD 0ea7c5c3082b27946f225871e6c0e9f14ccb34d0.
- Worker biner v89, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic; domain https://biner.my.id.
- D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; applied migration 0028.
- Cloudflare secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner secret names are absent; values were not read.
- Production D1 read-only verification: 28 migrations, latest 0028; Owner=0, owner_guard=0, active Admin=0; no auth_epoch or assignment schema. Direct D1 Query API reports changed_db=false and rows_written=0.
- No public/auth page, production Worker, D1, secret, binding, domain, traffic, user, balance, ledger, round or settlement was changed.

## Run 609 identity refresh — 2026-12-29T19:29:00+07:00 (Asia/Jakarta)

- Authority package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; MANIFEST 64/64 file hashes PASS.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch pre-Run-609 HEAD: `762c6740c540e6b57bed7e2de10a307e88fe8bff`.
- PR #170 candidate HEAD: `0ea7c5c3082b27946f225871e6c0e9f14ccb34d0`; PR remains OPEN/DRAFT/UNMERGED with zero formal review submissions and no requested reviewers.
- Cloudflare Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; D1 binding `DB` points to `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Fresh production D1 read: latest `d1_migrations.name` is `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`. `users` has 14 columns and no `auth_epoch`; `sessions` has 4 columns and neither `auth_epoch` nor `revoked_at`.
- Non-PII role counts: 1 CLOSED Admin, 4 ACTIVE Members, 11 CLOSED Members. `owner_guard`=0; `koin_accounts`=0; `koin_ledger`=0; `koin_rounds`=0.
- D1 reads were SELECT/PRAGMA-only; every query reported `rowsWritten=0`; `changed_db=false`. No production data or schema changed.

## Run 615 — production identity refresh (2026-12-29T22:41:00+07:00 Asia/Jakarta)

- Authority ZIP SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; embedded manifest 64/64 PASS.
- Main HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch PR #60 HEAD at run start `bd4a4664268110c38191847a76f577e1e425bb51`.
- Worker `biner` v89 / version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `biner.my.id`; Cron `* * * * *`.
- D1 `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, 24 tables, migration head 0028.
- Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no Owner secret names. No secret values read.
- Full run evidence: `docs/gate0/evidence/run615-exact-head-ci-and-release-blocker-recheck-20261229.md`.

Production resources remained read-only; no deployment or data mutation occurred.

## Run 616 identity refresh — 2026-12-29T23:22:09+07:00 Asia/Jakarta

- Exact authority file `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC PASS; 65 entries; embedded manifest 64/64 SHA-256 PASS.
- Main HEAD rechecked: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; compatibility date `2026-11-16`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, database version `production`, migration head 0028.
- Worker secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner names OWNER_USERNAME, OWNER_PASSWORD, BINER_BOOTSTRAP_KEY are absent. Secret values were not read.
- Inspection mode: Cloudflare GET/metadata plus SELECT/PRAGMA-only D1. No production mutation; `rowsWritten=0`, `changed_db=false`.
- Full evidence: `docs/gate0/evidence/run616-exact-head-ci-owner-custody-and-protected-release-gate-20261229.md`.


## Run 618 identity refresh — 2026-12-30T01:30:09+07:00 Asia/Jakarta

- Repository main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch prior HEAD: `3f5ca406760f1dd929f3a8745316613e8e6d243c`.
- Worker `biner`: deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version 89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; traffic 100%.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration head 0028.
- Exact authority ZIP SHA verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64, 0 mismatches.
- Mode: production read-only inspection + non-production PR candidate changes. No production writes/deployment.

**Evidence:** `docs/gate0/evidence/run618-market-reference-live-schema-release-guard-20261230.md`.


## Run 619 identity refresh — 2026-12-30T02:30:02+07:00 Asia/Jakarta

- Authority ZIP SHA-256 verified as `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS; manifest 64/64, 0 mismatches.
- Repository `main` HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-update HEAD: `598726a8e68e149e2aa66a997e01bd9062471797`.
- Worker `biner`: active version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `biner.my.id`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration head 0028; 26 sqlite_master table objects.
- Mode: production metadata and D1 inspected read-only; all SQL statements SELECT-only, rowsWritten=0, changed_db=false.
- Full evidence: `docs/gate0/evidence/run619-owner-custody-d1-schema-and-pr170-ci-root-cause-20261230.md`.


## Run 620 identity refresh — 2026-12-30T03:24:28+07:00 Asia/Jakarta

- Authority ZIP SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS; manifest 64/64 hashes and byte counts PASS.
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; existing audit branch pre-run HEAD: `1566f03643abc176d7cb8d954e0976d86f56d1e1`.
- Worker `biner`: v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; script ETag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Domain: `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 is `version=production`, 24 application tables, 446,464 bytes; 26 sqlite_master table objects including two system tables. Applied migration head remains 0028.
- Mode: production metadata + SELECT-only D1 inspection; GitHub candidate validation is non-production. No production write/deployment.
- Evidence: `docs/gate0/evidence/run620-exact-head-ci-d1-production-owner-custody-recheck-20261230.md`.

## Run 621 identity refresh — 2026-12-30T04:29:27+07:00 Asia/Jakarta

- Authority ZIP reopened: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 65 archive entries, embedded 64-file manifest independently verified 64/64 (sizes and hashes).
- Main HEAD: `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch prior Run 621 HEAD: `459d0040605e37fc39218d79c7b8d07367249d28`.
- PR #170 QA branch exact candidate after Run 621 trigger: `0acfa1cbdfa98558907480fbee969c6940d5558e`; trigger commit changes only the restore sentinel.
- Worker `biner`: v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; domain `https://biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production version, 24 application tables, 446,464 bytes, applied migration head 0028.
- Current D1 Time Travel bookmark exists. Plan/retention remains BELUM DIKETAHUI; subscription lookup required interactive billing authorization and could not complete in this non-interactive run.
- Production inspection was metadata + SELECT-only. No public/auth source, Worker, D1, secret, binding, user, balance, ledger, round or settlement changed.
- Evidence: `docs/gate0/evidence/run621-live-d1-exact-head-restore-and-owner-custody-recheck-20261230.md`.


## Run 623 identity and production snapshot refresh — 2026-12-30T06:28:45+07:00 Asia/Jakarta

- Authority ZIP `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 65 entries; ZIP CRC verification PASS.
- Main HEAD `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD `d506600f063acf9528df22f893b6b42976e30caa`; PR #170 candidate HEAD `0acfa1cbdfa98558907480fbee969c6940d5558e`.
- Worker `biner` v89 / version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` / deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` / 100% traffic.
- D1 `DB → biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production storage, 24 application tables, 446,464 bytes, applied migration head 0028.
- Worker Owner secret bindings remain absent; exact names and D1 SELECT metadata are recorded in `docs/gate0/evidence/run623-owner-custody-release-protection-recheck-20261230.md`.
- No production write, migration, provisioning, restore or deployment occurred.


## Run 625 identity refresh — 2026-12-30T08:28:13+07:00 Asia/Jakarta

- Authority ZIP /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. Archive integrity PASS; 65 entries; embedded 64-file manifest independently verified 64/64 with zero mismatches.
- Repository main HEAD 242fe22363af465aa926dbb27acfd1e89f68d711. Existing audit branch audit/gate0-v11 before this evidence update a1cec37a58cbdab37f3193614eeb887d62239719; PR #60 OPEN/DRAFT. Candidate PR #170 remains OPEN/DRAFT/UNMERGED.
- Worker biner v89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic. Compatibility date 2026-11-16; script ETag 5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6.
- Domain https://biner.my.id; Worker D1 binding DB maps to biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- D1 version production, 24 application tables, 446,464 bytes; applied migration head 0028.
- Worker secret binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner names OWNER_USERNAME, OWNER_PASSWORD and BINER_BOOTSTRAP_KEY absent. Secret values not read.
- Mode: production metadata and SELECT/PRAGMA-only D1 inspection plus public-provider GET-only probe from an isolated GitHub Actions job. No production write/deployment.

Evidence: docs/gate0/evidence/run625-live-production-d1-and-market-api-acceptance-20261230.md.

## Run 626 fresh Worker/D1 identity addendum — 2026-12-30T09:33:30+07:00 Asia/Jakarta

- Cloudflare Worker version endpoint confirms `biner` version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployed deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1` remains at 100% traffic.
- Worker settings binding-name inventory (names only; secret values were not read): `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 binding `DB`. `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.
- D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 application tables; migration head `0028_winrate_multiplier_contract.sql`.
- Current role aggregate: Admin/CLOSED=1; User/ACTIVE=4; User/CLOSED=11. Owner role row=0; `owner_guard`=0.
- Koin account, ledger, rounds, policy versions, policy audit and policy batches each have zero rows. `users.auth_epoch`, `sessions.auth_epoch`, and `admin_user_assignments` are absent. `koin_policy_batches` has only a no-delete trigger; no INSERT/UPDATE retirement guard found. Global policy control is not paused.
- Every D1 statement was SELECT-only; each query reports `rows_written=0` and `changed_db=false`. No production data or configuration changed.

## Run 627 — refreshed identity (2026-12-30 10:27 WIB)

- Authority ZIP SHA-256 verified; manifest 64/64 PASS, archive 65 entries.
- Main HEAD 242fe22363af465aa926dbb27acfd1e89f68d711; audit branch pre-run HEAD 32fb89bfe153f8d2bb1305ccd97671f4364da660.
- Worker biner active deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100%; domain biner.my.id; D1 binding DB UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Production D1 latest migration 0028. All SQL SELECT-only; rows_written=0; changed_db=false.
- Evidence: docs/gate0/evidence/run627-current-main-production-migration-parity-owner-review-market-rights-20261230.md.


## Run 628 identity refresh — 2026-12-30T11:31:02+07:00 Asia/Jakarta

- Authority ZIP verified: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; manifest 64/64 file hashes pass.
- GitHub main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch HEAD before this evidence commit `92da71610dfcda544bf08e4aad18d171df51e239`.
- Worker `biner` v89 remains at 100% traffic; D1 `biner-db` / binding `DB` / UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, production migration head 0028.
- Full details and read-only metadata: `docs/gate0/evidence/run628-migration-owner-release-parity-20261230.md`.



## Run 630 — fresh production identity and read-only Gate 0 recheck (2026-12-30T13:30:57+07:00 Asia/Jakarta)

- Authority ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS (65 entries).
- GitHub main: `242fe22363af465aa926dbb27acfd1e89f68d711`; existing audit branch pre-run HEAD: `ce58bda0662a83c15a877dccaafd26ab4987ea27`.
- Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%; custom domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker settings and deployment architecture were re-read through Cloudflare API. No deployment, setting, binding, route, secret or traffic change occurred.
- D1 inspection was production read-only: `d1_migrations` contains 28 applied rows; latest is `0028_winrate_multiplier_contract.sql`. Main contains migrations 0029–0033, but none is applied in production.
- Production D1 has 24 application tables. The `users` table has 14 columns and no `auth_epoch`; `admin_user_assignments` is absent.
- Aggregate SELECT: users=16; Owner=0; active Owner=0; active Admin=0; `owner_guard`=0; Koin accounts/admin operations/ledger/rounds/policy versions/policy audit/batches=0; legacy wallets=0.
- All SQL was SELECT/PRAGMA-only; successful query metadata reported `rows_written=0`. No DML, DDL, migration, restore, provisioning or production mutation was performed.



## Run 631 — fresh Cloudflare identity and D1 metadata (2026-12-30T14:31:05+07:00 Asia/Jakarta)

- Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%; domain `biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration head 0028.
- D1 has 23 application tables when excluding `d1_migrations` and Cloudflare internal `_cf_KV`; migration history has 28 applied rows.
- Read-only D1 checks returned `changed_db=false`, `rows_written=0`, `changes=0`.
- Evidence: `docs/gate0/evidence/run631-owner-credential-custody-release-protection-acceptance-20261230.md`.


## Run 632 — fresh identity and production parity refresh (2026-12-30T15:31:36.212+07:00 Asia/Jakarta)

- Authority ZIP SHA-256 exact match: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive CRC PASS (65 entries); manifest 64/64 hashes and byte counts PASS.
- GitHub main `242fe22363af465aa926dbb27acfd1e89f68d711`; audit branch pre-run HEAD `78f7fd452581cadc1d064f08ab0458e05d221e06`.
- Worker `biner` version 89 / version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%; domain `biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration head 0028.
- Read-only D1 aggregate: admin/CLOSED=1; user/ACTIVE=4; user/CLOSED=11; Owner role=0; owner_guard=0; active Admin=0; Koin accounts/ledger/rounds=0.
- Read-only trigger review: stake max 10,000,000 cents (100,000.00 Koin); batch table has only no-delete trigger; round insert requires PROBABILITY and null batch identifiers.
- D1 statements were SELECT-only; `rows_written=0`. No production change occurred.
- Evidence: `docs/gate0/evidence/run632-private-repo-release-guard-entitlement-and-independent-review-acceptance-20261230.md`.


## Run 633 — fresh repository, Worker and D1 identity (2026-12-30T16:29:18+07:00 Asia/Jakarta)

- Authority package reopened from /biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip; SHA-256 exact match 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. ZIP CRC passed; embedded manifest 64/64 file hashes and byte counts passed.
- Repository aryaandrayugabali01-hue/bin: current main HEAD 41f0116a1629fdaedbdd035d454d587c6a737f7c. Existing audit branch audit/gate0-v11 pre-run HEAD 0750fef4b7550c888541ac96cefcabed24e52e1c.
- src/ui.js blob is identical on current main and the existing audit branch: bb73f7d4692acde9a56854ede8ba950310c8e3b9.
- Worker biner: active version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; latest deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; traffic 100%; domain https://biner.my.id.
- D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; applied migration head 0028_winrate_multiplier_contract.sql.
- Fresh production aggregate: 23 application tables plus migration metadata; koin_accounts=0, koin_ledger=0, koin_rounds=0, owner_guard=0, active Admin=0, Owner=0. Users aggregate remains 4 active users and 11 closed users.
- Direct D1 Query API read returned changed_db=false, changes=0, rows_written=0. D1 Studio SELECT-only inventory also returned rows_written=0.
- Mode: production read-only inspection and GitHub audit-branch documentation only. No production or public mutation.

## Run 634 — API, Owner and production schema baseline (2026-12-30T17:28:17+07:00 Asia/Jakarta)

- Authority ZIP reopened; SHA-256 exact match 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; CRC PASS; embedded manifest 64/64 file presence, byte count and SHA-256 checks PASS.
- Main HEAD 41f0116a1629fdaedbdd035d454d587c6a737f7c; audit branch pre-run HEAD ae64affe00e53d5833c1a9e77a71b4229e102dfc.
- Worker biner v89 / 100% traffic; version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1; domain https://biner.my.id.
- D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; migration head 0028.
- Worker secret binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap names are absent; no values read.
- Production Owner=0, owner_guard=0, active Admin=0; assignment table absent; users/sessions have no auth_epoch; Koin accounts/ledger/rounds/policy/audit rows=0.
- Mode: production read-only API/schema/Worker inspection plus existing audit-branch documentation. No production or public mutation.
- Evidence: evidence/run634-api-inventory-owner-session-reconciliation-20261230.md.

### Run 634 — audit branch and runtime-source identity

- Current main HEAD: 41f0116a1629fdaedbdd035d454d587c6a737f7c.
- Audit branch final Run634 HEAD: 41c3306d6dd51c99b1b434fbfec09684a8ed6fe7; the branch ref was verified identical to this commit.
- The existing audit branch is pre-existing divergent work: compare against main reports 1,730 commits ahead, 2 behind and 300 changed paths. src/index.js and src/koin-engine.js blob hashes differ from current main. This run updated documentation only; it did not add or modify runtime code. Keep this branch out of main until its complete source diff is separately reconciled.
- Production Worker v89 is still not proven to match either the current main source or the audit-branch source.

### Run 634 final commit correction

- The documentation checkpoint 41c3306d6dd51c99b1b434fbfec09684a8ed6fe7 was followed by the branch reconciliation addenda.
- Final Run634 audit branch HEAD is 547dcd086f841c90f421070bcde6c83166d0ea32; GitHub compare confirms the branch ref is identical to this commit.
- The branch remains pre-existing divergent work relative to main (1,730 ahead, 2 behind, 300 changed paths). Run634 changed only Gate0 Markdown and evidence.

### Run 634 terminal branch-head correction

- Final Run634 audit branch HEAD after all documentation commits is 5c8ca0a83c18be6869558ae7ac4e4a7bac2f072d; compare confirms audit/gate0-v11 points to this exact commit.
- Compare from pre-run HEAD ae64affe00e53d5833c1a9e77a71b4229e102dfc shows 8 changed paths, all under docs/gate0 (7 existing reports plus the new Run634 evidence file); no runtime source, tests, public/auth pages or workflow file changed in Run634.

### Run 634 terminal audit-branch divergence refresh

- Immediately before this addendum, audit/gate0-v11 HEAD was 9d0f1b4a8ccc570a003f64aecb4172340235eb36.
- Fresh compare against main reports 1,749 commits ahead, 2 behind and 300 changed paths. Current audit-branch src/index.js and src/koin-engine.js blobs differ from main; these are pre-existing branch differences, not Run634 runtime edits.
- Run634's change set from its pre-run audit HEAD remains confined to docs/gate0 reports and evidence. The branch is not a safe merge candidate without separate runtime-diff reconciliation.

## Run 635 identity recheck - 2026-12-30

Cloudflare architecture recheck confirms Worker biner's active deployment ID f5623454-2c7c-451e-a0c2-fb59e28edff1 and version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100%. Existing domain remains biner.my.id; binding DB points to D1 biner-db (25ca82bc-ff0a-48ef-8a53-71cfa9832485); cron remains * * * * *. Repository main was rechecked at 41f0116a1629fdaedbdd035d454d587c6a737f7c. Production D1 remains migration 0028. All D1 reads in this run were read-only: rows_written=0; changed_db=false.


## Run 636 identity and provider recheck — 2026-12-30T19:27:10.791+07:00

- Authority archive: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Container verification: ZIP CRC PASS; manifest contains 64 non-manifest files; all 64 internal SHA-256 values match. The archive README remains the highest package authority; the explicit BOS 15/19 December amendments override only their stated fields.
- GitHub `main`: `41f0116a1629fdaedbdd035d454d587c6a737f7c`.
- Audit branch before this evidence commit: `840fef072d71b0ae83a58c45b28865202ef5d1f8`; compare against current main: 1,775 commits ahead, 2 behind, 300 changed paths. The audit branch remains an evidence branch, not a merge candidate.
- Worker `biner`: active version 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; cron `* * * * *`.
- Cloudflare D1 metadata: 24 tables, 446,464 bytes, APAC. Current Time Travel bookmark lookup succeeded. No production restore was executed.
- Production D1 applied migration head is 0028. All SQL/PRAGMA inspections were read-only; `rows_written=0`, `changed_db=false`.
- Exact current PR #170 candidate after the restore trigger commit: `5e086a1a40ec317581d9c83f460f2fb4dbfc4049`; open Draft, 167 commits ahead, 2 behind current main, 60 changed files, 0 formal review submissions.


### Run 636D — D1 Time Travel and Worker version inventory (2026-12-30T19:30:38+07:00)

- Cloudflare D1 metadata explicitly reports `version=production`, 24 tables, 446,464 bytes, and a current Time Travel bookmark. Worker version inventory contains 89 versions; active v89 is pinned at 100%, and v88 is the immediately preceding 100% deployment.
- Cloudflare's current D1 documentation confirms Time Travel restore overwrites the database in place and cancels in-flight queries/transactions; the restore API requires D1 Write permission. No production Time Travel restore was attempted. Plan-specific retention (7 vs 30 days) remains BELUM DIKETAHUI.
- The existing candidate workflow's successful production export and isolated local restore is the non-destructive backup/restore rehearsal. It does not establish a production restore/undo rehearsal or live Worker rollback.


## Run 637 — current identity and live snapshot (2026-12-30T20:24:00+07:00 Asia/Jakarta)

- Authority archive: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC PASS; manifest 64/64 files match declared byte sizes and SHA-256 values.
- Repository `aryaandrayugabali01-hue/bin`, default branch `main`, latest SHA `ebcc6e2c430c268e30fb44556391907f58cd8e6b` (2026-12-30T13:10:05Z). Repository remains private; main branch API reports `protected=false`.
- PR #170 candidate branch `qa/gate0-owner-auth-clean-main-20261224-run468`, latest head after Run 637 test correction `528a42ebee5e7109e3550a45ed92cef979d0a9e5`; PR remains OPEN/DRAFT/UNMERGED.
- Cloudflare Worker `biner`: active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Read timestamp: 2026-12-30T13:22:49Z / 20:22:49 WIB.
- D1 read-only snapshot: migration head 0028, 24 application tables. All Run 637 SQL operations were SELECT/PRAGMA only; each returned `rows_written=0`.
- Execution mode: production metadata/schema read-only plus isolated QA workflow; no production DML, DDL, migration, restore, provisioning or deployment.

### Run 637D — deployed Worker binding-name inventory

Cloudflare Worker settings API read returned only binding names/types (secret values were not requested or read): `ADMIN_PASSWORD` (secret_text), `ADMIN_USERNAME` (secret_text), `DB` (D1), `GOOGLE_CLIENT_ID` (secret_text), `GOOGLE_CLIENT_SECRET` (secret_text). No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present on active Worker v89. Observability is enabled with logs and traces enabled. This confirms the production Owner credential/bootstrap binding gap from live Worker settings, not merely a stale repository assumption.


## Run 638D — deployed Worker source/version identity

- Latest Worker version list ends at v89; v89 ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` matches the active deployment at 100%. The version source was inspected through Cloudflare's read-only Worker content endpoint.
- Source parity findings and code-contract checks are recorded in `docs/gate0/evidence/run638-worker-v89-source-parity-20261230.md` and the Outcome/Admin, Auth and Market audits.
- The deployed source already has PROBABILITY-only, GLOBAL/PER_USER, policy snapshot and corrected 85–95% profit-component constants. However it still reads legacy ADMIN_USERNAME/ADMIN_PASSWORD directly and lacks auth_epoch/admin_user_assignments; no OWNER_* binding is configured. The deployed source is not production-parity with the Owner custody/assignment contract.

## Run 638E — deployed code and schema parity evidence

- Active Worker v89 source scan confirms server-side probability outcome and corrected 85–95% profit bounds, but still uses legacy `.vxc` symbols and 100,000.00 Koin max stake. Production D1 0028 has the same old symbol CHECK and 100,000.00 cap.
- Current main `src/koin-engine.js:197-205` accepts canonical symbols and caps at 50,000.00 Koin. Required migrations 0030 (canonical symbols), 0031 (Global 50.00% seed) and 0032 (50,000 cap) are not live. Migration 0031 also requires an active Admin/Owner actor; production has none.
- Main CI on current main `ebcc6e2c430c268e30fb44556391907f58cd8e6b` passed run `52756784966`: check + test, 419/419; local full migration history applied; production deploy skipped.

## Run 638I — candidate/mainline identity

- Current main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- PR #170 candidate: `f08ed88967c59ab9a4c69878c686cb89cbe28400`, OPEN/DRAFT, 171 commits ahead / 4 behind, 60 files, GitHub mergeable=false/dirty.
- Mainline overlapping files and cleanup commits are recorded in `docs/gate0/QA_RELEASE_BASELINE.md` and `docs/gate0/evidence/run638-mainline-conflict-inventory-20261230.md`.

## Run 639 — progress ledger (2026-12-30T22:26:05+07:00 Asia/Jakarta)

| Task ID | Files / evidence | Commit / run | Command or check | Result | Blocker / next task |
|---|---|---|---|---|---|
| G0-639-AUTHORITY | Exact Library ZIP; root README; 00_PANDUAN/00_MASTER_PLAN.md | SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad | sha256sum, unzip -Z1, unzip -p | PASS; package hash and required docs verified | Apply later BOS overrides only to amended fields |
| G0-639-D1 | docs/gate0/DATABASE_LEDGER_MAP.md | b3e1559d97470c54993f8c96cc8597211c8778ac | Cloudflare D1 sqlite_master, d1_migrations, pragma_table_info, aggregate SELECTs | PASS read-only; migration 0028; auth_epoch/assignment schema absent; no Owner/active Admin/Global policy | Production custody/schema parity NO-GO |
| G0-639-AUTH-DIAG | tests/admin-assignment-restored-d1-http.integration.test.mjs | daf6ea20e7e18d8c71f2623c53c111192feb918f; trigger b954570ee972ac52f6922efebb68b4c0a1af24d2 | Exact-head restored-D1 workflow 52781022777; Owner/Admin/Global-50 QA 52781022781 | Diagnostic test-only change; both runs pending | Read captured Admin A DB/session epoch and Worker log; identify exact predicate mismatch |
| G0-639-MARKET | docs/gate0/MARKET_REFERENCE_AUDIT.md | cfcbb91bc83192ae1fa802ea90b5a966471039fb | Current-main source scan; official provider terms lookup | PASS source/terms inventory; required Member feed absent; commercial rights unproven | Obtain provider rights and implement/verify only after Gate 0 GO |
| G0-639-PUBLIC | docs/gate0/PUBLIC_BASELINE.md | 7e5b2893ba3a486f19f782f55659dfb8ef03337f | Web open + getent ahosts + curl -I | Execution DNS unresolved; HTTP 000; not proof of site outage | Retry from a networked browser and capture same-viewport screenshots |
| G0-639-DECISION | docs/gate0/GATE0_DECISION.md | e15291e2188579333e3aeeafed9214deceb3d8ad | Reconcile D1, auth, market, release evidence | NO-GO retained | Wait for exact-head restore/Owner QA, then re-evaluate matrix |
| G0-639-PR-ANCESTRY | docs/gate0/QA_RELEASE_BASELINE.md | 18bc025749b608a746af47b72779a60b7c2023b9 | GitHub PR metadata and compare commits | PR #127 merged; main 10 ahead/0 behind; PR #102 open/auth-only; PR #170 draft/dirty | Do not merge PR #170 before QA and mainline conflict reconciliation |

Production mutation summary: public/auth pages unchanged; Worker unchanged; D1 unchanged; balances, ledger, rounds, settlements and users unchanged. All production D1 queries were SELECT-only (rowsWritten=0, changed_db=false).

Next exact task: inspect completed workflow 52781022777 and read the G0-639 Admin A pre-provision snapshot plus Worker log. Fix only the proven QA actor-predicate defect, add regression coverage, rerun restore and Owner/Admin acceptance on the exact candidate head; keep PR #170 draft and production NO-GO until all release gates are evidenced.


### Run 639D — completed QA acceptance checkpoint

- Task G0-639-QA-OWNER: workflow `52781022781` SUCCESS; candidate `b954570ee972ac52f6922efebb68b4c0a1af24d2`; `npm run check` PASS; `npm test` 518 PASS / 0 FAIL / 1 SKIPPED; G0-537 Owner/Admin/Global-50 acceptance PASS on disposable local D1, 36 migrations through 0040. No production access or mutation.
- Task G0-639-RESTORE-DIAG: workflow `52781022777` still running at the last poll; its test/log outcome remains pending. Next: collect the Admin A pre-provision snapshot and Worker log, then determine whether the previous `SESSION_GENERATION_CHANGED` is reproduced.

### Run 640 — restore failure narrowed; next rerun queued

- Task G0-640-RESTORE-DB-STATE: run `52781022777` reproduced Admin A provisioning HTTP 401 `SESSION_GENERATION_CHANGED`; pre-provision SELECT showed ACTIVE / user auth_epoch 0 / session auth_epoch 0. Stored account/session generation mismatch ruled out for this run.
- Task G0-640-WORKER-LOG: test changed from Wrangler log-level error to info in commit `b510823f7ca0c2bb2cd1313c749032467e050cae`; trigger `71149ec448dab62a74c9ab016c010d7c9de7fa1b`. Reruns `52782681194` and `52782681180` queued.
- Next exact task: inspect `[G0-638] ADMIN_PROVISION_ACTOR` log on the next restore run. Fix only the proven user/session binding or actor predicate defect, add regression test, and rerun full restore acceptance.

### Run 642 — sanitized Worker actor diagnostic rerun queued

- QA test commit: cd57a8be890e4a3996986a6f1be983f104738738; restore trigger: b75a1a93389a3d4697841257009699a72047a9ac.
- Wrangler local log level is info, but the failure message now includes only the single G0-638 ADMIN_PROVISION_ACTOR diagnostic line via String.fromCharCode(10) filtering. Full Worker logs and user identifiers are not emitted.
- Exact-head restore workflow 52782960078 and Owner/Admin/Global-50 QA workflow 52782960092 are queued. Previous run 52781022777 confirmed DB status ACTIVE and both stored epochs 0, but the Worker log was suppressed; no root cause is claimed yet.
- Next: collect the sanitized actor diagnostic from 52782960078 and use its user id presence, role, sessionEpochSafe, actorFound, actorStatus, actorEpoch and epochMatches fields to isolate the mismatch.


### Run 643 — live stake/BATCH schema verified

- Task G0-643-D1-STAKE: queried production sqlite_master for koin_rounds and stake triggers. Confirmed min 100.00 / max 100,000.00 Koin, BATCH_QUOTA still accepted by the production CHECK constraint, legacy .vxc symbol set, and ROUND_RESERVED trigger moving available to reserved plus ledger event. Numeric profit bounds 85–95 and total multiplier 18,500–19,500 match the BOS 19 December amendment.
- Evidence updated: DATABASE_LEDGER_MAP.md commit 895263d6b679e37d10681a63f36b654ff1929a06; OUTCOME_ADMIN_AUDIT.md commit 5cde905ce29bbbaed2e50a83257d43214148d285; GATE0_DECISION.md commit aafd5cc35c215ba6fb8fa9c48f265957d41df14a.
- Command/check: Cloudflare D1 SELECT against sqlite_master only; rowsRead=127, rowsWritten=0, changed_db=false.
- Blocker: production schema is still migration 0028 and permits the retired batch mode and 100,000 Koin cap. Next: complete Admin actor predicate diagnostics and then reconcile production parity only after Gate 0 GO and release authorization.

## Run 645 baseline refresh — 2026-12-30T23:38:14+07:00

Authority ZIP reopened; SHA-256 verified: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad. Current main: ebcc6e2c430c268e30fb44556391907f58cd8e6b. Existing audit branch synced with current main by audit-only merge commit 7b1daced745225d5489f7a7a2bbba8d2b27ff3d2; compare: 1823 ahead, 0 behind. Main ref unchanged.

Production: Worker biner v89 at 100%, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1. D1 binding DB -> biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, applied migration 0028. Latest read-only D1 snapshot captured 2026-12-30T23:32:56+07:00; rows_written=0, changed_db=false.

Main CI #52756784966: npm run check PASS; npm test 419/419 PASS; deploy skipped. Candidate QA source head 7e924972a947b264eba9e95d83c922e8406a3fe8: restore #52789285372 PASS 520/520; Owner/Admin/Global-50 #52789285067 PASS 519 passed, 0 failed, 1 skipped. Both used isolated local D1 only. PR #170 remains OPEN/DRAFT with 0 formal reviews; its later head 98128360dd1ee4eb9acb31876a3b71f74031f6f8 changes only docs/BINER_EXECUTION_STATE.md after the tested source head.

## Run 646 — current identity and production snapshot (2026-12-31T00:25:31+07:00 Asia/Jakarta)

- Exact authority ZIP SHA-256 reverified: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad.
- Current main: ebcc6e2c430c268e30fb44556391907f58cd8e6b. Audit branch audit/gate0-v11 was current with main before this update.
- Worker biner v89 at 100%; version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; domain https://biner.my.id.
- D1 DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest migration 0028.
- Read-only D1: Owner=0; active Admin=0; owner_guard=0; assignment table absent; users/sessions auth_epoch absent; policy/accounts/ledger rows=0; live stake cap=100,000.00 Koin.
- Worker secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap binding names absent. No secret values were read.
- All production SQL was SELECT-only; rows_written=0, changed_db=false.


### Run 647 — source and production recheck

- Timestamp: 2026-12-31T01:32:16+07:00 Asia/Jakarta. Authority ZIP SHA-256 reverified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch pre-update `585986637b4e9b8a22637c3484517702fc287f99`. Compare: 1,831 ahead, 0 behind, 300 changed paths, including runtime/deployment/workflow files; branch is not a clean docs-only merge candidate.
- Worker `biner` v89 at 100%; D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, latest migration 0028.
- PR #170 is OPEN/DRAFT/UNMERGED, 189 ahead / 4 behind, 61 changed files, dirty, 0 formal reviews. `main.protected=false`.
- D1 SELECT/PRAGMA: assignment table absent; `users.auth_epoch` and `sessions.auth_epoch` absent; Owner/Admin/owner_guard=0; Koin account/ledger/round/policy counts=0; stake max=100,000 Koin; batch mode remains in table CHECK but is rejected by insert trigger.
- Main CI 419/419, candidate restore 52789285372 SUCCESS and Owner/Admin QA 52789285067 SUCCESS on isolated local D1 only. Five public route fetches failed at tool access layer; no HTTP status inferred.
- D1 rows_written=0, changed_db=false; no production mutation. Evidence: `evidence/run647-live-readonly-branch-protection-pr-recheck-20261231.md`.

## Run 648 identity delta — 2026-12-31T02:31:15+07:00 Asia/Jakarta

- Authority ZIP SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC and manifest 64/64 pass.
- Main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch pre-update `06a279e44979cfa60f2b1d84db80229c1554f8be`.
- Worker `biner` active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100%; D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, migration 0028.
- Production read-only mode; all D1 statements SELECT/PRAGMA, rows_written=0, changed_db=false. Full evidence: `evidence/run648-live-d1-owner-candidate-qa-public-baseline-20261231.md`.

## Run 649 — current identity and deployment snapshot

- Timestamp 2026-12-31T03:28:39+07:00; main SHA `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit parent `c1bf642919f61f5b8cc535cdef46e6486dbd6e62`.
- Worker biner v89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`) at 100%; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- D1 binding DB -> `biner-db` (`25ca82bc-ff0a-48ef-8a53-71cfa9832485`); applied migrations 0001–0028.
- Current mode: read-only production inspection plus audit-branch QA. Production rows_written=0; changed_db=false.

## Run 649 exact-head verification

- Audit branch head: `4e9a4454893a85827a6883e4040a3c471bcf7dfa`.
- Workflow #52834404563 passed; `npm run check` and `npm test` passed with 440/440 tests. Full migration history passed in isolated local D1. Existing Worker deployment job was skipped.

## Run 650 — branch reconciliation baseline

- Timestamp: `2026-12-31T03:46:07+07:00` (Asia/Jakarta).
- Main remains `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- PR #170 QA branch `qa/gate0-owner-auth-clean-main-20261224-run468` now points to merge commit `63895459598805640eb760824762b565e6a52e30`, with parents candidate `98128360dd1ee4eb9acb31876a3b71f74031f6f8` and main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`. Compare: 190 ahead / 0 behind; PR mergeable=true, still Draft.
- Audit branch latest recorded head before this update: `66274ba6949bf40d2d26ff1b3b0948568019fec2`.
- Worker `biner` remains v89 at 100%; D1 `biner-db` remains migration 0028; production UUID and binding unchanged from the read-only baseline.
- Candidate merge is QA-only. No production deployment or database mutation occurred.

## Run 651 — live infrastructure identity refresh

- Timestamp: 2026-12-31T03:57:36+07:00 (Asia/Jakarta).
- Repository main: ebcc6e2c430c268e30fb44556391907f58cd8e6b.
- PR #170 QA branch head: a708f7efb04e7ef4a2412ac6ff7582296ff3ef95; 194 ahead / 0 behind main; Draft; mergeable=true; 62 changed files.
- Worker biner: deployment f5623454-2c7c-451e-a0c2-fb59e28edff1; version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100%; custom domain biner.my.id; DB binding DB to biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- D1 latest migration 0028_winrate_multiplier_contract.sql. Active Owner/Admin=0; owner_guard=0; assignment table absent; users/sessions auth_epoch absent; Koin account/ledger/round/policy rows=0.
- All D1 queries were read-only; rows_written=0 and changed_db=false. No production resource changed.


## Run 652 — current identity and production read-only snapshot

- Timestamp: 2026-12-31T04:30:46+07:00 (Asia/Jakarta).
- Authority ZIP SHA-256: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; CRC passed; manifest 64/64 verified.
- Main SHA: ebcc6e2c430c268e30fb44556391907f58cd8e6b.
- PR #170 candidate head: a708f7efb04e7ef4a2412ac6ff7582296ff3ef95; 194 ahead / 0 behind; 62 changed files; Draft; mergeable=true.
- Worker biner v89: version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100%; deployment f5623454-2c7c-451e-a0c2-fb59e28edff1.
- D1 DB binding DB -> biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; latest applied migration 0028.
- D1 role aggregate: Admin 1 CLOSED; User 5 ACTIVE and 11 CLOSED; Owner 0. owner_guard=0; admin_user_assignments absent; auth_epoch absent from users/sessions.
- Koin accounts/ledger/rounds/policies/legacy batch rows=0. Stake trigger max=10,000,000 cents (100,000 Koin); batch and old symbol compatibility remain in the current schema.
- D1 queries SELECT/PRAGMA only; rows_written=0, changed_db=false.
- No production resource or user/account state changed.

## Run 654 — current identity refresh (2026-12-31T06:30:48+07:00 Asia/Jakarta)

- Main SHA: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Existing audit branch pre-run HEAD: `c8f984dec467dc1412d4ab8782fa1aae3a27523a`.
- PR #170 candidate head: `433e5d9ca18708732060b943b1210c0ff1e5cda4`, Draft, 195 commits, 62 changed files, 0 formal reviews.
- Worker `biner` v89 / 100%; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production migration head 0028.
- Worker binding names only: ADMIN_PASSWORD, ADMIN_USERNAME, DB, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner bootstrap/login binding names remain absent; no secret values were read.
- Exact authority ZIP SHA-256, CRC and manifest 64/64 verification PASS.
- Mode: read-only production inspection and isolated QA workflow retries. No production mutation.
- Evidence: `evidence/run654-live-d1-schema-owner-market-ci-runner-recheck-20261231.md`.


## Run 656 — identity refresh (2026-12-31T08:31:39+07:00 Asia/Jakarta)
- Authority ZIP SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; manifest 64/64 hashes and byte lengths PASS.
- Main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit pre-update `310ceb48e354eeb2da08dd70a7118be5e264145f`.
- PR #170 head `433e5d9ca18708732060b943b1210c0ff1e5cda4`, Draft, 195 commits, 62 files, 0 reviews. PR #127 merged 2026-12-19T06:30:17Z at `5a8f3a8b0f4a66e071bf9d99edd460bf5b9e0efd`.
- Worker `biner` v89 / 100%; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `https://biner.my.id`.
- D1 binding DB → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest migration 0028. Worker secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; Owner names absent.
- Mode: production read-only; no production resource mutation.


## Run 657 — Cloudflare resource identity refresh (2026-12-31T09:29:37+07:00 Asia/Jakarta)

- The existing BINER Worker and D1 were located in the connected Primary Cloudflare account (account ID 67d2069a9ae076d3ce63a9aca629ea8b). The separate Zaindodi account connection returned 404 for Worker script biner; no resource was created or changed.
- Worker biner version 89 (dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b) remains the 100% production deployment (f5623454-2c7c-451e-a0c2-fb59e28edff1).
- Cloudflare Worker Domain API confirms biner.my.id is attached to service biner in production, enabled=true, previews_enabled=false.
- Worker script settings confirm binding DB -> D1 UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. No Owner bootstrap secret names are present.
- Repository main remains ebcc6e2c430c268e30fb44556391907f58cd8e6b. Audit branch pre-update head d97a367824fb63865d3e14f1a93c4c63b75a0cb5. PR #170 head 433e5d9ca18708732060b943b1210c0ff1e5cda4; Draft, 195 commits, 62 files, zero formal reviews.
- Authority package SHA-256 reverified; CRC passed; manifest declares 64 files excluding MANIFEST.json (65 ZIP entries total).
- Mode: Cloudflare/GitHub read-only inspection plus isolated QA workflow reruns. No production mutation.
\n\n## Run 658 deployed identity delta (2026-12-31T10:34:07+07:00 Asia/Jakarta)\n\n- Main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch `audit/gate0-v11` head before evidence commit `c8c96cf52a4392cdae6776559541c205fe5eac1a`.\n- Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, created 2026-12-15T04:30:15.055542Z, traffic 100%, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Stable deployed-version script ETag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.\n- Existing D1 binding `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; domain `biner.my.id`.\n- Production Worker v89 is not source-parity with current main: v89 has 100,000 Koin stake cap and legacy `.vxc` symbols; current main has 50,000 cap and four approved symbol labels. Full evidence: [Run 658](evidence/run658-live-d1-worker-market-ci-20261231.md).

## Run 659 — identity and live baseline (2026-12-31T11:29:39+07:00 Asia/Jakarta)

- Reopened authoritative package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 matches `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; manifest 64 files / 65 ZIP entries including manifest.
- Current main `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; PR #170 QA branch head after release-guard fix `236ea6a7f18f19ed316f0f9bf9fb518754398a20`; audit branch pre-report head `b4759ef16575a0e83b63bc2a79e32391e9380559`.
- Worker `biner` v89 at 100% traffic; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `https://biner.my.id`.
- D1 `DB` binding → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration 0028 remains latest.
- Secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap names are absent; no values read.
- Production read-only snapshot: Owner=0, active Admin=0, owner_guard=0; auth_epoch columns absent; Admin assignment table absent; Koin accounts/ledger/rounds/policy versions=0; one unpaused Global control row. Every SELECT reports rows_written=0 and changed_db=false.
- Mode: production read-only plus QA-branch source/test changes and isolated workflow trigger. No production mutation.
- Full source, D1, Owner and release-gate evidence: [Run 659](evidence/run659-owner-bootstrap-session-isolation-release-guard-20261231.md).

## Run 661 — baseline identity refresh (2026-12-31T13:34:31+07:00 Asia/Jakarta)

- Authoritative Library package reopened: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC PASS; 65 archive entries, 64 manifest files.
- GitHub repository: `aryaandrayugabali01-hue/bin`, private, default branch `main`; current main SHA `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Audit branch `audit/gate0-v11`; prior head before this Run661 documentation update `1f2ae0036f0df58628fe237aa72361bc4a2a65fa`.
- QA PR #170: `qa/gate0-owner-auth-clean-main-20261224-run468`; exact head after Run661 restore-trigger commit `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`; PR remains Draft/open.
- Cloudflare Worker `biner`: active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Domain `https://biner.my.id` remains attached to existing Worker.
- Cloudflare D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration 0028.
- Mode: production inspection read-only; candidate workflows use isolated local D1 after read-only export.


## Run 662 identity refresh (2026-12-31T14:23:13+07:00 Asia/Jakarta)

- Authority ZIP `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 exact match `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; 65 archive entries; all 64 manifest file hashes verified.
- Current main SHA: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Audit branch pre-run SHA: `162fcf1f2eac83953a6134297cfa088b71b08502`.
- PR #170 exact candidate head: `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2` (OPEN/DRAFT).
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `biner.my.id`; Worker binding `DB` points to D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 latest applied migration remains 0028. Read-only query metadata: rows_written=0; changed_db=false.
- Evidence: `evidence/run662-authority-zip-d1-batch-retirement-runner-retry-20261231.md`.
