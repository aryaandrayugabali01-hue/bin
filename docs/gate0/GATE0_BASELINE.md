
### Run 664 — live identity refresh (2026-12-31T16:27:24.705+07:00)

- Current main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; GitHub branch metadata reports `protected=false`.
- Audit branch `audit/gate0-v11` pre-run HEAD: `d7d6ce312f6174d32b011fb7fe4f4b7c4be365d7`. Compare against main: 1,965 commits ahead, 0 behind, 300 changed paths. This branch remains audit-only and is not merge-ready as a whole.
- Cloudflare read-only architecture scan locates Worker `biner` in the Primary account (account ID `67d2069a9ae076d3ce63a9aca629ea8b)); the separate Zaindodi account connection does not expose this Worker.
- Active Worker v89 / version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. D1 binding `DB` resolves to existing `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 read-only snapshot: latest applied migration `0028_winrate_multiplier_contract.sql`, 28 migrations. No production writes; direct SELECT metadata reported `changed_db=false`, `rows_written=0`.
- Authority ZIP SHA-256 verified; ZIP CRC PASS; embedded manifest hashes 64/64 PASS. Root README was re-read. Its 0.89–0.95 payout range is superseded only for that parameter by BOS's 19 December correction (r=0.85–0.95).


### Run 665 baseline identity

- Timestamp: 2026-12-31T17:25:30+07:00 Asia/Jakarta; mode production read-only / isolated QA retry.
- Current main HEAD `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch `audit/gate0-v11` pre-run HEAD `ae802c6ec7b08eb360bbf9606fbeba1f4de26659`.
- Worker `biner` v89 at 100%; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; active binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 latest applied migration remains `0028_winrate_multiplier_contract.sql` (28 rows). Read-only aggregates: 17 users; Owner 0; owner_guard 0; active Admin 0; Koin accounts/ledger/rounds/policies 0.
- Worker binding metadata contains no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`; no secret values read.
- Evidence: `evidence/run665-restore-market-public-recheck-20261231.md`.

## Run 666 — live identity recheck (2026-12-31T18:33:44+07:00)

- Repository main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch pre-run HEAD: `56a138950d3669a527838345f409dfd6a8f39a5e`; PR #170 candidate HEAD: `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`.
- Worker `biner`: active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100%; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; fetched at `2026-12-31T11:33:29.315Z`.
- Domain `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; D1 storage version `production`; latest applied migration 0028.
- Mode: production metadata/read-only SQL and isolated QA workflow retries. D1 writes=0; `rows_written=0`; `changed_db=false`.
- Owner secret binding names and Owner singleton remain unresolved; see `AUTH_ISOLATION_AUDIT.md` and Run 666 evidence.


## Run 667 — live identity recheck (2026-12-31T19:26:17+07:00)

- Authority ZIP SHA-256 reverified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS.
- Main commit: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; PR #170 candidate: `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`.
- Audit branch `audit/gate0-v11`; GitHub compare reports 1,986 commits ahead / 0 behind main. Keep audit-only; do not merge.
- Cloudflare API confirms Worker `biner` v89 at 100%, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, domain `biner.my.id`, D1 binding `DB` to `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 database version `production`, 24 tables, latest migration 0028. Mode: deployed metadata/read-only SQL and isolated GitHub QA reruns.
- Evidence: `evidence/run667-live-d1-owner-runner-recheck-20261231-1926.md`.


## Run 668 — live identity refresh (2026-12-31T20:30:14+07:00 Asia/Jakarta)

- Authority ZIP SHA-256 reverified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64 PASS.
- Main HEAD `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch pre-run HEAD `ed1d2bc7dab19ef4ecf941cf33dac988adf18126`; PR #170 QA candidate `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`.
- Worker `biner` v89 at 100%; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1); domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 production: 24 tables, latest applied migration 0028. Owner=0, owner_guard=0, active Admin=0. Binding metadata still has no Owner credential/bootstrap names; secret values were not read.
- Mode: production metadata and SELECT-only SQL; isolated local synthetic SQLite tests. Every D1 read had `rows_written=0`, `changed_db=false`.
- Evidence: `evidence/run668-live-d1-owner-seed-batch-runner-recheck-20261231-2030.md`.


## Run 669 — live identity and Worker settings (2026-12-31T21:29:59+07:00)

- Authority ZIP SHA-256 reverified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS.
- Main HEAD: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch starting HEAD: `1872a9ad9b820210580362ba0448d1f952e31e42`; PR #170 candidate: `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`.
- Cloudflare GET settings and active version metadata: Worker `biner` v89 / 100%, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`; D1 binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Active Worker secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` absent. Secret values were not read.
- Production D1: 24 tables; latest migration 0028; Owner=0, owner_guard=0, active Admin=0; Koin accounts/ledger/rounds/policies/audits/batches/Admin operations all 0 rows. SELECT-only, `rows_written=0`, `changed_db=false`.
- Evidence: `evidence/run669-live-owner-first-admin-runner-retry-20261231-2129.md`.


## Run 670 — live identity and production parity (2026-12-31T22:31:45+07:00 Asia/Jakarta)

- Main HEAD: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch pre-run HEAD: `e689e7cbf525989e086cf6dd6d73c88cf582e462`; PR #170 candidate HEAD: `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2` (Draft/open/unmerged).
- Exact authority ZIP SHA-256 verified; CRC PASS; manifest 64/64 file hashes and byte lengths PASS.
- Worker `biner` v89/version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` at 100%; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `biner.my.id`; D1 binding `DB` -> `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 has 24 enumerated tables and 28 applied migrations; latest is `0028_winrate_multiplier_contract.sql`. Owner=0, owner_guard=0, active Admin=0; Koin accounts/ledger/rounds/policy versions=0; Admin assignment table and both auth_epoch columns absent.
- Active Worker binding names only: Admin username/password, Google client ID/secret and D1 DB. Owner credential/bootstrap binding names absent; values not read.
- Cloudflare D1 direct SELECT metadata: `changed_db=false`, `rows_written=0`, `changes=0`. No production mutation.
- Cloudflare database-list metadata reported `num_tables=0` while D1 Studio schema enumeration returned 24 tables; direct sqlite_master/migration queries were used for the actual schema snapshot.
- Evidence: `evidence/run670-exact-head-runner-owner-d1-recheck-20261231-2231.md`.

## Run 671 — deployed Worker source fingerprint (2026-12-31T23:39:19+07:00)
Cloudflare version API confirms active Worker version 89 (version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b), deployment f5623454-2c7c-451e-a0c2-fb59e28edff1 at 100% traffic. Deployed module index.js is 1,204,895 bytes with SHA-256 da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7. Cloudflare metadata does not expose the source Git commit SHA; exact deployed source-to-commit mapping remains BELUM DIKETAHUI. D1 binding DB points to biner-db (UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485), latest applied migration 0028. Live secret metadata names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; no Owner credential/bootstrap names. No secret values were read.


### Run 673 — live identity refresh (2027-01-01T01:31:17+07:00 Asia/Jakarta)

- Authority ZIP reopened: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; extraction PASS; embedded manifest 64/64 byte-length and SHA-256 checks PASS.
- Current `main` HEAD: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`. Existing audit branch `audit/gate0-v11` pre-run HEAD: `927d17cf9a46af642b8552f00ec5d9297676b4f7`; compare is 2,069 ahead / 0 behind. Branch remains audit-only and not merge-ready as a whole.
- Worker `biner` version 89 / 100%; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Current D1 `d1_migrations` head remains ID 28 / `0028_winrate_multiplier_contract.sql`; 24 application tables plus two internal SQLite/Cloudflare table entries. All queries SELECT/PRAGMA only with `rows_written=0`, `changed_db=false`.
- Evidence: `evidence/run673-live-d1-market-pr175-recheck-20270101.md`.

### Run 675 identity recheck — 2027-01-01T03:31:13+07:00

- Authority ZIP SHA-256 reverified and archive CRC PASS (65 entries).
- Current main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; existing audit branch at run start: `6ec771d7ec8a8e112f986e86b067275b8770c05a`.
- Worker `biner` v89 remains at 100% traffic; D1 binding `DB` points to `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Production D1 applied migrations end at 0028.
- Full read-only details: `docs/gate0/evidence/run675-live-d1-policy-market-recheck-20270101-0331.md`.


### Run 675 Cloudflare account identity clarification

- Existing Worker `biner` and D1 `biner-db` were visible through the Cloudflare `Primary` connector. The `Zaindodi` connector did not find Worker `biner`.
- The resource-owning Cloudflare account and connector mapping are **BELUM DIKETAHUI**. All current Cloudflare inspection was read-only; no account/resource changes were made.


### Run 676 — account mapping and live identity correction (2027-01-01T04:27:00+07:00 Asia/Jakarta)

- Reopened exact authority ZIP; archive SHA-256 MATCH, CRC PASS, embedded manifest 64/64 PASS; root README re-read.
- Main HEAD: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch pre-run HEAD: `1f7866b333076484587116d63da5933e9b0ee4f2`.
- Cloudflare account mapping is now resolved: Worker `biner` and D1 `biner-db` are visible in the Primary account connection; the separate Zaindodi connection does not expose these resources. No resource was created, moved or modified.
- Worker v89 / 100%; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; D1 binding DB → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration head 0028.
- Active Worker settings expose names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY. Values were not read.
- D1 Time Travel bookmark lookup succeeded for current state and 2026-12-24 / 2026-12-08 historical timestamps. Bookmark availability is not restore acceptance.
- Evidence: `evidence/run676-live-primary-d1-v89-source-runner-recheck-20270101-0427.md`.


## Run 677 identity recheck — 2027-01-01 05:28 WIB

- Main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; audit branch pre-update: `f7187840e85abc2277ccb9742c00d73682056cc7`.
- Worker `biner`: v89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- D1 `biner-db`: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration 0028.
- Worker bindings confirmed: `DB` plus secret names `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner binding name is present. Values were not retrieved.
- Mode: production read-only inspection and non-production QA branch. Full evidence: `evidence/run677-github-actions-rerun-and-live-d1-recheck-20270101-0528.md`.


### Run G0-R679 — baseline identity refresh (2027-01-01T08:28:39+07:00 Asia/Jakarta)

- Mode: production control-plane/read-only SQL plus isolated GitHub QA branches; no production mutation.
- Authority package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive integrity PASS; root README and named authority documents re-read.
- Current repository main base SHA: `c3f0ecfac17869714e78ef89ff9c4ada4f4330e7`. Main now contains the later active BOS authority file `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md`; its exact scope is AC-1, AC-2, AC-3 and AC-5.
- Current integration QA candidate: PR #179, branch `qa/revisi9-integration-20270101`, head `21694a53f3b85cf94aabde40ad3b36b5f419386b`.
- Current authority documentation QA candidate: PR #178, branch `fix/final-authority-sweep-20270101`, head `b23a93cfe2e6814bd323d56be387d95ef2b56a4a`.
- Production Worker: `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic, custom domain `biner.my.id`.
- Production D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration remains 0028 per current execution checkpoint. Read-only table inventory shows no `admin_user_assignments` or `koin_topup_orders`.
- D1 query metadata: `rows_written=0`; no DDL/DML, migration, restore or production write was executed.
- Gate 0 remains NO-GO.


### Run G0-R682 — baseline identity refresh (2027-01-01 11:29:53 WIB)

- Exact authority ZIP reopened: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC PASS; manifest 64/64 SHA/byte checks PASS.
- Repository main `c3f0ecfac17869714e78ef89ff9c4ada4f4330e7`; audit branch before this run `a8a0682dc1e9f2057a428ea29523a79c2dacb3f9`.
- Worker `biner` v89 (`dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b)) at 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- D1 `biner-db`, binding DB, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration 0028. SELECT-only D1 checks: `rows_written=0`, `changed_db=false`.
- Detailed evidence: `evidence/run682-live-d1-auth-market-ci-20270101-1129.md`. Gate 0 remains NO-GO.


### Run G0-R683 — baseline identity refresh (2027-01-01T12:29:13+07:00 Asia/Jakarta)

- Authority ZIP reopened from Library: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 MATCH `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC PASS; 65 entries; previously verified manifest 64/64 retained.
- Repository main HEAD: `c3f0ecfac17869714e78ef89ff9c4ada4f4330e7`. Audit branch pre-update HEAD: `11a275b046e34b29ad299f732d561981bb4cd8f0`.
- Worker `biner`: v89 / version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; custom domain `biner.my.id`.
- D1 `biner-db`: binding DB, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; latest migration 0028. Migrations 0031/0032/0033 are not applied.
- The current-main 1 January authority file conflicts with the direct 19 December authority on Top Up and Koin valuation. PR #180 is the open Draft documentation/test reconciliation candidate; exact-head CI #53085463879 passed. No merge/deploy was performed.
- Evidence: `evidence/run683-live-production-parity-recheck-20270101-1229.md`.


### Deployed Worker source parity — Run G0-R684

Cloudflare version metadata confirms Worker v89, version ID and 100% traffic, but the version metadata response contains no script modules/source body. The Worker script download request through the connected API wrapper did not return a source body. Therefore the deployed Worker source SHA and exact code parity with GitHub main remain **BELUM DIKETAHUI**. Settings metadata confirms the `DB` D1 binding and secret names only; secret values were not read.

## Run G0-R685 — identity refresh (2027-01-01 14:29 WIB)

- `main` HEAD after authority reconciliation: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab` (PR #180 squash merge; docs/tests only).
- Audit branch pre-update HEAD: `2c2c21a62d27d21ed4dd291e7fdeeff2d483d250`; compare to main: 2,297 commits ahead, 2 behind, diverged. Keep the audit branch audit-only; it is not merge-ready as a whole.
- Worker `biner` v89 / version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; deployment created 2026-12-15T04:30:16.168586Z.
- D1 binding `DB` -> existing `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables, latest applied migration `0028_winrate_multiplier_contract.sql`.
- Worker source package and source map were downloaded read-only and SHA-256 fingerprinted; see Run 685 evidence for hashes and parity limitation.
- Mode: production metadata + SELECT-only D1, isolated CI. No production write or deployment.

### Run G0-R685 — backup/rollback metadata and branch control

- Current D1 Time Travel bookmark: `000003e2-00000000-00005153-c6a916f03ccc75cb7a33eff4ef117fbd`.
- Historical bookmark query at 2026-12-24T00:00:00Z returned `000003a1-0000000c-0000514b-9906565817ad42ab19cbd0da25f0760d`; query at 2026-12-08T17:00:00Z returned `00000000-00000006-0000513b-01e645dd0cb351f09dd9dde66dfdd90c`.
- Worker deployment history contains v89 (current, 100%) and v88 (previous deployment) with source/version metadata. No restore or rollback was performed.
- GitHub main branch metadata reports `protected=false`; branch protection/required independent review remains unconfigured or unverified.
- Production source still has direct Admin-secret bootstrap and legacy six-symbol/100,000 Koin contract; PR #183 remains the non-production fix.

### Run G0-R685 — Worker v89 provenance metadata

Cloudflare version detail for v89 confirms `source=wrangler`, `created_on=2026-12-15T04:30:15.055542Z`, script ETag `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`, handlers `fetch` and `scheduled`, compatibility date `2026-11-16`. Annotations contain only `workers/triggered_by=version_upload`; no Git commit SHA or build provenance annotation exists. Bindings include DB plus ADMIN_USERNAME/ADMIN_PASSWORD and Google OAuth secret names; no Owner secret names. Exact source commit remains BELUM DIKETAHUI.

### Run G0-R685 — final audit checkpoint

- Audit branch `audit/gate0-v11` HEAD: `93ddf6479e021383933f8723bd7b41e694239f38`.
- Main HEAD: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- PR #183 exact head: `ad83c8a847a96dc61e8b1af9d64aba187762be59`, Draft/open/unmerged, mergeable; CI #53108239448 422/422 PASS, production deploy SKIPPED.
- Main post-merge CI #53107088704 419/419 PASS, production deploy SKIPPED.
- Gate 0 remains NO-GO; no production state was changed.

### Run G0-R686 — current identity and source provenance

- Authority ZIP SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS, 65 entries. Active README path is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`; archive pointer under `99_ARSIP_NON_AKTIF` is not active.
- Main HEAD: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`. Audit branch at run start: `5a4dc0ba300a78edb24bbf7a000eb44e3ad2bc0f`.
- Worker `biner`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Production v89 source provenance is now **identified**: source map's nine source contents match Git blob SHA-1 for all nine files at commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` (commit 2026-12-15T04:28:49Z; deployment 2026-12-15T04:30:16Z). Current main is 50 commits ahead.
- D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`; max applied migration 0028.
- D1 query is SELECT-only; rows_written=0 and changed_db=false. Full evidence: [Run 686 source provenance and D1 parity](evidence/run686-production-source-provenance-and-d1-readonly-20270101.md).


## Run G0-R687 — live identity recheck

- Timestamp: 2027-01-01T09:26:09Z / 2027-01-01 16:26:09 Asia/Jakarta.
- Authority ZIP SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; integrity PASS, 65 entries.
- Main HEAD: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; main CI #53107088704 SUCCESS.
- PR #183 head after synchronization: `9a6b38ae3a76139cd851538b3b78bce35a551606`; base main `7a6f04e...`; compare ahead 14 / behind 0.
- Worker v89 version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 24 tables, latest migration 0028.
- Mode: Cloudflare production metadata + SELECT-only D1 + non-production GitHub branch synchronization. No production mutation.

## Run G0-R688 — live identity and Owner bootstrap custody recheck

- Timestamp: 2027-01-01T10:25:41Z / 2027-01-01 17:25:41 Asia/Jakarta.
- Authority ZIP SHA-256 MATCH: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; 65 entries.
- Main HEAD remains `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; main CI #53107088704 SUCCESS.
- PR #183 head `9a6b38ae3a76139cd851538b3b78bce35a551606`, base main; exact-head CI #53119331234 SUCCESS (422/422); PR now Ready for review, not merged.
- Cloudflare account ID `67d2069a9ae076d3ce63a9aca629ea8b`; Worker `biner` v89 / version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, 24 tables, latest applied migration 0028.
- Active secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner bootstrap/login names absent; values not read.
- Mode: production metadata GET + D1 SELECT-only + GitHub PR/CI metadata and non-production audit branch. No production mutation.


## Run G0-R689 — baseline identity recheck (2027-01-01 18:32 WIB)

- Authority archive: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS, 65 entries.
- GitHub: `aryaandrayugabali01-hue/bin`, main `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; current main CI #53107088704 SUCCESS.
- Cloudflare account `67d2069a9ae076d3ce63a9aca629ea8b`; Worker `biner` v89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; latest applied migration 0028.
- Mode: read-only Cloudflare metadata and D1 SELECT/PRAGMA, plus GitHub source/CI inspection; no production mutation.


## Run G0-R690 — live production, Owner, D1 and Member market recheck (2027-01-01 19:30:21 WIB)

- Authority ZIP reopened: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original source name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; CRC PASS; embedded manifest 64/64 hashes and byte lengths PASS.
- GitHub main HEAD: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`. Existing audit branch pre-run HEAD: `e36921b8ec20f08a9129b54d2c14864984ad838b`. GitHub compare reports audit branch 2,391 ahead / 2 behind main, merge base `ebcc6e2c430c268e30fb44556391907f58cd8e6b`; keep audit-only and do not merge wholesale.
- Worker `biner`: version 89 / version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic. D1 binding `DB` resolves to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- D1 production: 24 tables, latest applied migration `0028_winrate_multiplier_contract.sql`; migrations 0029–0033 are not applied. Aggregate roles: Admin/CLOSED=1, Member/ACTIVE=5, Member/CLOSED=11; no Owner row. Active Owner=0, owner_guard=0, active Admin=0, Koin accounts/ledger/rounds/policy versions/policy audit/batches/notifications all 0.
- Current Worker secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`. No secret values were read.
- Read-only mode: Cloudflare metadata GET and D1 SELECT only; every D1 query reported rows_written=0; changed_db=false. No production write/deploy/restore/rollback.
- Current main source blobs: `src/index.js` `d44b03c4647336718de6e3e606899743bdec4a81`; `src/koin-engine.js` `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`; `src/market-data.js` `bc918d5466e2a308682e8bd54561ed3f8d0c2357`; `src/ui.js` `42ff35cb316b221f7deb80b0598f4f821d11be34`; `wrangler.jsonc` `84e55f60f5cb42f15f70cb381be81dd0cae59f3f`; `.github/workflows/deploy.yml` `c9a38807d3f474a11d7d1ed832dda6cced61f0e8`.
- Main CI #53107088704: SUCCESS, full local D1 migration and validation steps passed, production deploy SKIPPED. PR #183 exact head #53119331234: SUCCESS, 422/422, deploy SKIPPED; PR remains open/unmerged and has no reviews or requested reviewers.
- Public baseline remains accepted for the same v89 version by Run 655 (48/48 captures, 28/28 HTTP checks, 26/26 visual pairs). Current web-reader open of `https://biner.my.id` was inaccessible at the retrieval layer and returned no origin HTTP status; no new outage/status is inferred.
- Evidence: `docs/gate0/evidence/run690-live-production-owner-market-recheck-20270101-1930.md`.


## Run G0-R691 — baseline identity and production D1 counters (2027-01-01T20:24:31.419+07:00)

- Authority archive SHA-256 MATCH: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- GitHub main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; audit branch before this run: `3db4811df1a1c03d5c80e4b4e228f74cc7b07362`.
- Worker `biner`: v89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- Current read-only counters: active Owner=0; owner_guard=0; active Admin=0; Koin accounts=0; Koin ledger=0; rounds=0; active Global policy=0; batch INSERT/UPDATE guards=0.
- D1 Studio reports rowsWritten=0. Mode remains production metadata GET + SELECT-only D1 + GitHub read-only source/PR/CI inspection. `changed_db=false`.
- No public/auth page, Worker, D1, binding, secret, traffic, user, balance, ledger, round or settlement changed.
- Evidence: `evidence/run691-provider-rights-symbol-coverage-and-d1-parity-20270101-2024.md`.


## Run G0-R692 — current Worker and D1 identity

- Timestamp: 2027-01-01T14:23:14Z / 2027-01-01 21:23:14 Asia/Jakarta.
- Authority ZIP SHA-256 MATCH: 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad; ZIP integrity PASS, 65 entries.
- Main HEAD: 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab. Audit branch pre-run HEAD: fdfee57cd25b18da87dc64391617b6ab2d4655d7.
- Worker biner v89, active version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, 100% traffic. Version metadata has source=wrangler and no commit SHA annotation.
- D1 biner-db, binding DB, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485; applied migration head 0028.
- Worker secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner secret/bootstrap names absent; values not read.
- D1 SELECT-only inventory: 26 sqlite_master table objects, 34 triggers; migration 0028; rows_written=0; changed_db=false. D1 list metadata num_tables=0 conflicts with the SQL inventory and is not used as schema proof.
- No production or public/auth resource changed.


## Run G0-R693 — fresh Worker/D1 baseline (2027-01-01T21:35:28.515+07:00)

- Authority ZIP: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 MATCH `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS.
- Main HEAD: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; audit branch pre-run HEAD: `6f0ed787431c8652156da989ac6f33b6cb39b767`.
- Worker `biner`: active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic; custom domain `biner.my.id`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, storage version `production`, read replication disabled. Applied migration head 0028; sqlite_master reports 26 table objects and 34 triggers.
- Current Worker secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; Owner bootstrap/login names absent. No values read.
- Read-only Cloudflare GET and D1 SELECT/PRAGMA only; all successful D1 statements report `rows_written=0`, `changed_db=false`. No production mutation.
- Evidence: `docs/gate0/evidence/run693-biquote-provider-live-d1-owner-recheck-20270101-2135.md`.

## Run 694 — current identity (2027-01-01T22:30:38+07:00)

- Library ZIP SHA-256 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad MATCH; unzip -t PASS, 65 entries.
- GitHub main 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab; audit pre-run HEAD 2cbb79304da1530bdf8c70159386b25367057148.
- Cloudflare Worker biner v89 / dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b at 100%, deployment f5623454-2c7c-451e-a0c2-fb59e28edff1, domain biner.my.id, D1 binding DB → biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- D1 production metadata: 24 application tables, 34 triggers, latest migration 0028. SELECT-only; rows_written=0, changed_db=false.
- Evidence: docs/gate0/evidence/run694-authority-d1-worker-market-pr183-recheck-20270101-2230.md.

## Run G0-R695 — identity recheck (2027-01-01 23:24 WIB)

- Authority ZIP SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- Main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Audit branch before this run: `f448d1914ecc8775254d75536c28f782440fd74d`; branch compare main→audit = 2 behind / 2,422 ahead; merge base `ebcc6e2a4e14e7f3103cfb0f46cbe4fda7c64b10`.
- Worker `biner`: v89, 100% traffic; D1 binding `DB`; D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Deployed Worker source map confirms v89 still carries 100,000 Koin stake cap and six legacy `.vxc` symbols, while current main has 50,000 Koin and four canonical symbols.
- Full evidence: [Run G0-R695](docs/gate0/evidence/run695-production-worker-d1-member-source-audit-20270101-2324.md).

## Run G0-R695 — stale authority checkpoint found in main documentation

- Current main `README.md` points to `docs/BOS_PRODUCT_AUTHORITY_2027-01-01.md`, which reflects the 19 December non-cash authority and the direct BOS overrides.
- `docs/BINER_EXECUTION_STATE.md` still contains a superseded “AC-1 QRIS / 12 symbols / 1 Koin = Rp100” snapshot in its historical checkpoint section. The same file says it is an execution checkpoint, not product authority, but its content remains internally conflicting and can mislead future runs.
- Treat that checkpoint as superseded by the direct BOS authority and the current BOS Product Authority file. This is a documentation hygiene item; no main-branch change was made during Gate 0.

## Final audit branch state after Run G0-R695 documentation updates

- Latest audit branch commit: `7bf7ef4598161f8e932b8ba5983a710beea9a611`.
- Rechecked compare main → audit branch after all Run 695 commits: 2 commits behind / 2,433 commits ahead; merge base `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- No workflow run was triggered for the documentation-only audit commits. Existing main and PR #183 validation results remain the last code-test evidence.


## Run G0-R696 — live production identity refresh (2027-01-02 00:30 WIB)

- Main HEAD: \`7a6f04e0846617e91a0cd6b0dd75bf91856b85ab\`; audit branch HEAD before this update: \`7ff2258b25a9fa16a8b63f4c2ae9dcce49ffb995\`.
- Worker \`biner\`: active version **v92**, version ID \`04294302-3e7d-4ccc-993b-4e8a6a35f503\`, deployment ID \`f172405b-46e4-4ff0-9b44-0e16bbc90d36\`, 100% traffic; source commit \`1a70f4ef6da5004443571ce33a534929696e5e85\` on open draft PR #176.
- D1 binding \`DB\` → \`biner-db\`, UUID \`25ca82bc-ff0a-48ef-8a53-71cfa9832485\`; latest applied migration 0028. No production writes.
- This supersedes the v89 snapshot in earlier run evidence for current deployment identity. See [Run G0-R696](evidence/run696-live-v92-authority-drift-public-boot-and-owner-audit-20270102-0030.md).


## Live deployment v93 addendum (2027-01-02 00:35 WIB)

- Cloudflare now reports Worker **v93** at 100% traffic: version ID `fc0819b2-8433-4271-af61-f3aa86eb3c32`, deployment ID `4f08410e-d33e-41d6-a9e9-c58b27eae368`, deployed `2027-01-01T17:34:38.516918Z`. Source commit is `5b37d86efd7141f8c38c5500ff0f167d57703c5a`, PR #176, branch `arena/02e8dc21-bin`. PR #176 remains OPEN/DRAFT/UNMERGED, now 256 commits and 134 changed files.
- Exact v93 source still defines 12 catalog symbols and `INTERNAL_NOMINAL_PER_COIN_IDR=100`; `src/koin-topup.js` still defines `IDR_PER_KOIN=100` and GET/POST Top Up handlers.
- The Member UI still calls `GET /api/koin/topups?limit=50`, retains the Top Up tab and Top Up QRIS Dipay status/card, and renders Rp payment estimates/details when the gateway is ready. When the D1 schema is not ready it displays a schema/gateway status note, not the required inert `Segera Hadir` placeholder. The API is still called.
- v93 source contains no `stopHeroCarousel` reference. The prior UI Boot QA run #53173251957 failed before Chromium/browser validation on the preceding commit: 605 tests, 600 passed, 4 failed, 1 skipped. The new v93 commit has no exact-head CI run yet; post-v93 browser acceptance is BELUM DIKETAHUI.
- D1 recheck: 28 migrations, latest `0028_winrate_multiplier_contract.sql`; `koin_topup_orders` table count 0. Successful SELECT metadata: `rows_written=0`, `changed_db=false`.
- PR #184 exact-head CI #53173998820 remains in progress.
- Gate 0 remains **NO-GO**.


## Live deployment v94 addendum (2027-01-02 00:40 WIB)

- Cloudflare current Worker is **v94** at 100% traffic: version ID `4ab5af0c-ff36-40f3-94df-f4720e7518fc`, deployment ID `983248cb-3b13-4c7b-94af-1cd5a75bf028`, deployed `2027-01-01T17:40:18.401812Z`. Version source commit `1ef83c0a8005a2830b84977c6a59b11d1edc0719`, PR #176, branch `arena/02e8dc21-bin`.
- PR #176 remains OPEN/DRAFT/UNMERGED, 260 commits and 134 changed files.
- Exact v94 source still has 12 catalog entries, all provider mappings candidate/unverified; it exports `INTERNAL_NOMINAL_PER_COIN_IDR=100`. `src/koin-topup.js` still uses `IDR_PER_KOIN=100`; Member UI still calls the Top Up API and renders the Top Up QRIS Dipay card/form. H4 remains in the timeframe set.
- v94 source has no `stopHeroCarousel` reference. UI Boot QA run #53174725169 is in progress; production live observation #53174725160 is cancelled. The v94 commit changes only `.github/workflows/biner-ui-boot-qa.yml`, not the source/tests behind the four failures in prior UI Boot QA #53173251957. No post-v94 browser result yet.
- Production D1 remains at migration 0028; `koin_topup_orders` table is absent. No production D1 write.
- PR #184 exact-head CI passed 420/420; deployment job skipped; PR remains open.
- Restore rehearsal #53174614083 failed at read-only export due GitHub Actions token permission error 10000; no local restore occurred.
- Gate 0 remains **NO-GO**.


## v94 deployed browser-script syntax defect and v95-candidate fix (2027-01-02 00:43 WIB)

- Exact deployed v94 source commit `1ef83c0a8005a2830b84977c6a59b11d1edc0719`, `src/ui.js` near line 3923, declares `const $` twice in the same scope:
  `const $=(s,r=document)=>r.querySelector(s),$=(s,r=document)=>[...r.querySelectorAll(s)];`
  This is a JavaScript parse-time duplicate-identifier error and prevents the browser script from executing. The v94 deployment remains 100% traffic at this snapshot.
- Current PR #176 head `f7d53334da560831c409a8425130416a13dce748` contains commit `d6edc4acc98c96ed199d6f57a4853b9d966960d9` fixing the declaration to use `$$` for query-all. This fix is not yet deployed; Worker v94 still points to `1ef83c0`.
- New UI Boot and Mobile QA run #53175000265 on PR #176 head is in progress. Production Live Observation run #53175000285 was cancelled. Browser confirmation for the live v94 syntax failure is therefore BELUM DIKETAHUI, while the source-level defect is proven.
- PR #176 remains draft/unmerged and still contains the 12-symbol / H4 / Top Up / IDR-per-Koin contract drift. No production fix was deployed by this audit.


## Live deployment v95 addendum (2027-01-02 00:43 WIB)

- Cloudflare current Worker is **v95** at 100% traffic: version ID `64964be0-4b03-451b-a4ab-f89bad948723`, deployment ID `836d7011-5551-432f-9756-cbd4b7406a8e`, deployed `2027-01-01T17:42:34.072586Z`. Source commit `f7d53334da560831c409a8425130416a13dce748`, PR #176.
- v95 source fixes the duplicate browser declaration by changing the query-all helper from a second `const $` to `const $$`; the exact v94 parse-time defect is therefore corrected in v95 source. This does not resolve the product-contract mismatch.
- v95 still contains 12 catalog symbols, H4, IDR-per-Koin constants, Top Up UI and Top Up API. D1 remains at migration 0028 with no Top Up orders table.
- UI Boot QA #53175000265 on PR #176 head remains in progress at the full regression-suite step; Chromium/browser validation has not started. Production Live Observation #53175000285 was cancelled. No post-v95 browser result yet.
- PR #176 remains open/draft/unmerged. PR #184 CI passed 420/420; its deploy job was skipped.
- Gate 0 remains **NO-GO**.

## G0-R697 — 2027-01-02 01:31 WIB

- Verified authority ZIP SHA-256 and archive integrity; root README extracted from the non-archive project folder.
- Current main `7a6f04e`; audit branch `audit/gate0-v11`.
- Worker v95 at 100% traffic; version/deployment IDs and binding names are recorded in [Run 697 evidence](evidence/run697-live-v95-d1-trigger-topup-market-owner-recheck-20270102-0131.md).
- Production D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, migration 0028. Read-only counts: Owner 0, owner_guard 0, active Admin 0, Koin account/ledger/round/policy/audit/batch rows 0.
- Production resources were not changed.



## G0-R698 — live identity refresh (2027-01-02T02:30:23+07:00)

- Authority ZIP SHA-256 MATCH; archive integrity PASS; embedded manifest 64/64 PASS.
- Main `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; audit branch `audit/gate0-v11`, 2 behind / 2,517 ahead of main (merge base `ebcc6e2c430c268e30fb44556391907f58cd8e6b`).
- Worker `biner` v95 / `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, 100% traffic; source commit `f7d53334da560831c409a8425130416a13dce748`, PR #176 OPEN/DRAFT/UNMERGED.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; 24 tables; applied migration 0028.
- Production Owner=0, owner_guard=0, active Admin=0; Owner bindings absent. SELECT/PRAGMA only, rows_written=0, changed_db=false.
- Full evidence: [Run G0-R698](evidence/run698-live-v95-owner-d1-market-rollback-recheck-20270102-0230.md).


## Run G0-R699 — live identity refresh (2027-01-02T03:24:28+07:00)

- Main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; audit branch prior head: `58d5a87dd6eadfd9683754962fe4cff055648604`; Run 699 evidence commit: `6035e3b298a4bd655328ce1e953d944e7f6cca9e`.
- Cloudflare direct API confirms Worker `biner` v95 at 100%, version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, source commit `f7d53334da560831c409a8425130416a13dce748` (PR #176).
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest migration 0028. Read-only mode; rows_written=0; changed_db=false.
- See [Run 699 evidence](docs/gate0/evidence/run699-current-v95-live-parity-public-d1-ci-recheck-20270102-0324.md).

## G0-R700 identity recheck — 2027-01-02 04:30 WIB

Authoritative ZIP SHA-256 verified: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Current main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`. Audit branch remains draft PR #60, base `ebcc6e2c430c268e30fb44556391907f58cd8e6b`, two commits behind current main. Production Worker `biner` v95 at 100%, active source annotation `f7d53334da560831c409a8425130416a13dce748` (PR #176 draft/unmerged). Production D1 `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, migration 0028. Existing QA Worker `biner-qa` v3 uses separate D1 `biner-qa-db` UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`, migration 0041. Run mode remained read-only for production; no Worker/D1/secrets/user/ledger/round mutations occurred.


## G0-R702 current baseline — 2027-01-02 05:02 WIB

- Reopened immutable authority package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; `unzip -t` PASS. Direct BOS 19-Dec authority is active.
- Main `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; audit branch `audit/gate0-v11`; PR #60 Draft/open. PR #127 merged; PR #176 Draft/open/unmerged.
- Production Worker `biner` v95 at 100%; version `64964be0-4b03-451b-a4ab-f89bad948723`; deployment `836d7011-5551-432f-9756-cbd4b7406a8e`; source lineage `f7d53334da560831c409a8425130416a13dce748` from PR #176.
- Production D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, migration 0028; 24 tables/34 triggers. Owner 0, active Admin 0, closed Admin 1, active Member 5, owner_guard 0; no Admin assignment or Top-Up order table; Koin accounts/ledger/rounds/policies/audit/batches 0.
- Live stake bound is 100–100,000 Koin; only batch no-delete guard; migrations 0031/0032/0033 are not live. All D1 queries were SELECT-only with rows_written=0 and changed_db=false.
- Main source is contract-aligned for Koin engine and inert Top Up; deployed v95 source is not. Gate 0 remains NO-GO.


### Authority checkpoint clarification — 2027-01-02

The superseded AC-1 QRIS / 12-symbol / 1 Koin=Rp100 snapshot in `docs/BINER_EXECUTION_STATE.md` is historical checkpoint text only. The direct BOS 19-Dec-2026 authority reaffirmed on 2-Jan-2027 is controlling; the historical snapshot must not be used to change product scope.



## G0-R703 — live identity and production parity refresh (2027-01-02 05:25 WIB)

- Authority ZIP reopened and verified: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; embedded manifest 64/64 file hashes and byte lengths PASS.
- Current main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`. Existing audit branch: `audit/gate0-v11`, head before this run `f023ed4c1cbefd42ca8113387b74a60974524bfa`, Draft PR #60. GitHub compare reports 2 commits behind / 2,677 ahead; no rebase or merge performed.
- Production Worker `biner`: v95, 100% traffic, version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`; source commit `f7d53334da560831c409a8425130416a13dce748`, annotated PR #176 (open/draft/unmerged). Active version bindings contain Admin, DB and Google names only; Owner credential/bootstrap names absent.
- Production D1 `biner-db` / binding `DB` / UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`: 24 tables, 34 triggers, applied through migration 0028. Owner=0, owner_guard=0, Admin/CLOSED=1, active Member=5, Koin accounts/ledger/rounds/policies/audit/batches=0. Assignment and Top Up orders tables absent; users/sessions auth_epoch absent.
- Live D1 stake trigger still allows 100.00–100,000.00 Koin. Round schema still allows six legacy `*.vxc` symbols and BATCH_QUOTA; batch table has only no-delete guard. Main source is aligned to four symbols, 100–50,000 Koin and inert Top Up, but deployed v95 source is not.
- Read-only SQL/PRAGMA only; every query reported `rows_written=0`, `changed_db=false`. No production resource or data changed.
- Detailed evidence: [Run 703](`docs/gate0/evidence/run703-live-v95-d1-readonly-20270102-0525.md`).


## G0-R704 — refreshed identity (2027-01-02T06:29:29+07:00)

- Main `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; audit branch before this update `e9ab716104cdd0ebbec9705c8d17b7a0adcec0a6`.
- Production Worker `biner` v95 / 100%, version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, source `f7d53334da560831c409a8425130416a13dce748`.
- D1 `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, migration 0028, 24 tables / 34 triggers.
- PR #176 remains Draft/open/unmerged; its current QA branch head is `f8453f9609c26c53ebeb88bc1a985a58e6c6492d`. Worker v95 source is five commits behind the PR's pre-repair head.
- No production writes or deployment. Full evidence: [G0-R704](evidence/run704-ci-d1-owner-recheck-20270102-0629.md).


## G0-R705 — identity refresh (2027-01-02T07:00:00+07:00)

- Authority ZIP SHA-256 verified; ZIP test PASS; embedded manifest 64/64 file hashes and byte lengths PASS.
- Main remains `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; audit branch head before this update was `0424ba27a363b4331ab15a07c3f29a2e9736c69a`.
- Production Worker remains v95 / 100%, version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, source lineage `f7d53334da560831c409a8425130416a13dce748`.
- D1 `biner-db` / binding `DB` / UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, applied migration 0028. Current read-only query reconfirmed 24 application tables/34 triggers and no Owner/active Admin/assignment/auth_epoch or Koin account/ledger/round/policy rows.
- Gate 0 remains NO-GO. Detailed evidence: [G0-R705](evidence/run705-ci-boot-splash-d1-market-recheck-20270102-0700.md).

## G0-R706 — refreshed production identity (2027-01-02T07:27:00+07:00)

- Current main remains 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab; audit branch final head after Run706 documentation updates: 3564aca44781bdf54c29f4fc1197ad4caf362ff9.
- PR #176 head after boot-splash regression test correction: 1bfde78427566365a9f298162569c987d2e59d3a; Draft/open/unmerged.
- Production Worker biner: v95 / 100%, version 64964be0-4b03-451b-a4ab-f89bad948723, deployment 836d7011-5551-432f-9756-cbd4b7406a8e, deployed source annotation f7d53334da560831c409a8425130416a13dce748.
- Production D1 biner-db, binding DB, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, applied migration 0028, 24 tables / 34 triggers.
- Owner secret binding names are absent; D1 Owner=0, owner_guard=0, active Admin=0, closed Admin=1. Assignment table and auth_epoch columns are absent.
- Authority ZIP SHA verified; embedded manifest 64/64 PASS. Read-only SQL/PRAGMA only; rows_written=0; changed_db=false.
- Evidence: [G0-R706](evidence/run706-exact-head-ci-d1-worker-topup-market-20270102-0727.md).

## G0-R707 — refreshed production and QA identity (2027-01-02T08:22:41+07:00)

- Authority ZIP SHA-256 verified; ZIP integrity PASS; root README present; embedded manifest 64/64 file hashes and byte lengths PASS.
- Current main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`. Audit branch compare: diverged, 2 behind / 2,717 ahead; no rebase/merge performed.
- PR #176 remains Draft/open/unmerged, based on current main; candidate head after this run's workflow-safety commits: `b5c2f589e699683916dc0b6cd5fc87ca40ed140d`.
- Production Worker `biner`: v95 / 100%, version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`. Cloudflare version metadata does not expose a Git commit SHA; exact deployed source mapping remains BELUM DIKETAHUI.
- Production D1 `biner-db`, binding DB, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, latest migration 0028, 24 tables / 34 triggers.
- Existing QA Worker `biner-qa` v3 / 100%; QA D1 `biner-qa-db`, UUID `9e9c1359-db5b-4837-a53e-bc63ef38a07a`, 38 migration rows, latest 0041.
- Evidence: [G0-R707](evidence/run707-production-qa-parity-restore-guard-20270102-0822.md).

## G0-R712 — refreshed production identity and actual schema (2027-01-02T13:24+07:00)

- Authority ZIP reopened and verified: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP integrity PASS; manifest 64/64 PASS.
- Current main remains `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; audit branch at run start was `7480edb80167c70dcadfe061086c8fd093e343d0`.
- Worker `biner` v95 / 100%, active version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`; source annotation `f7d53334da560831c409a8425130416a13dce748` (PR #176 lineage). Existing custom domain `biner.my.id` is enabled for this Worker.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration 0028; 24 application tables / 34 triggers.
- Owner=0, owner_guard=0, active Admin=0; Admin/CLOSED=1, user/ACTIVE=5, user/CLOSED=11. Koin accounts/ledger/rounds/policy/audit/batch/admin-operation rows=0.
- Owner secret binding names remain absent; values were not read. `admin_user_assignments`, `users.auth_epoch`, and `sessions.auth_epoch` remain absent.
- Current production source is not current main. D1 still has six legacy `.vxc` round symbols, a 100,000.00 Koin stake trigger ceiling, and legacy BATCH_QUOTA schema constraints; current main validates four pair labels and 50,000.00 Koin.
- Evidence: [G0-R712](evidence/run712-live-worker-d1-ci-market-20270102-1324.md). Gate 0 remains NO-GO.

### G0-R712A — recovery reference refresh

D1 Time Travel current and 7-day-prior bookmark GETs both succeeded. Worker v94 remains available as a prior version reference. No production restore or Worker rollback POST was sent; recovery acceptance remains BELUM TERBUKTI. Evidence: [G0-R712](evidence/run712-live-worker-d1-ci-market-20270102-1324.md).


## G0-R713 — fresh production identity refresh (2027-01-02T14:32:46+07:00 Asia/Jakarta)

- Current main HEAD: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; audit branch pre-run HEAD: `34db2bbee4e2a2f4367efa8b3af6847f5fda44c5`.
- Cloudflare GET confirms Worker `biner` v95 at 100%, version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`.
- Domain `biner.my.id`; workers.dev host `biner.premiumdigital-id.workers.dev`; binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Active secret binding names remain Admin + Google only; Owner credential/bootstrap names are absent. Secret values were not read.
- D1 latest applied migration remains 0028. Current Worker deployment is from PR #176 lineage, not current main.
- Authority ZIP re-opened and verified: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; archive test PASS; manifest 64/64 PASS.
- Mode: Cloudflare metadata GET and D1 SELECT-only; GitHub read-only inspection; isolated QA evidence. No production mutation.
- Evidence: [G0-R713](evidence/run713-live-worker-d1-pr176-qa-recheck-20270102-1433.md).


## G0-R717 — identity and production baseline refresh (2027-01-02T16:34:23.166+07:00)

- Current main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Active Worker `biner`: version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, 100% traffic.
- Worker bindings: `DB` → existing `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; secret binding names are Admin and Google only; no Owner credential/bootstrap names.
- D1 latest applied migration remains `0028_winrate_multiplier_contract.sql`; 24 application-visible tables / 34 triggers. Owner=0, owner_guard=0, active Admin=0; Admin assignment and auth_epoch schema absent. Koin/policy/ledger/round rows are empty. Stake trigger still allows a value above the approved 50,000.00 Koin maximum.
- Read mode: Cloudflare metadata GET and D1 SELECT-only; all D1 reads report `rowsWritten=0`. No production mutation.
- Evidence: [G0-R715](evidence/run715-live-worker-d1-pr176-qa-market-recheck-20270102.md).


## G0-R720 — refreshed production identity (2027-01-02T18:24:53+07:00)

- Current main: 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab; audit branch pre-run HEAD: fff79cd8c3ed3b2e9283b6654470f64bd971c000. Compare: audit branch 2,901 ahead / 2 behind; not merge-ready.
- Worker biner v95 at 100%, active version 64964be0-4b03-451b-a4ab-f89bad948723, deployment 836d7011-5551-432f-9756-cbd4b7406a8e, deployed source annotation f7d53334da560831c409a8425130416a13dce748 (PR #176 lineage).
- D1 biner-db, binding DB, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, latest migration 0028, 24 tables / 34 triggers. Owner=0, owner_guard=0, active Admin=0; assignment/auth_epoch schema absent.
- Worker secret names only: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; Owner credential/bootstrap names absent. No values read.
- Authority ZIP SHA-256 reverified; CRC PASS; manifest 64/64 PASS. D1 SELECT-only, rows_written=0. Evidence: [G0-R720](evidence/run720-live-authority-worker-d1-ci-20270102-1824.md).


## G0-R720B — clean Owner/Auth candidate identity

- PR #170 / branch qa/gate0-owner-auth-clean-main-20261224-run468, exact head 0b69e95d0204aa2799cba80a3425e4bcbdb32ae5; Draft/unmerged, 211 ahead / 2 behind current main. Candidate migration head 0040, 36 files, no Top Up migration 0041.
- Its local Owner/Global QA and read-only production-snapshot-to-local restore workflows both passed on that exact head. Current main's two missing commits include the 19-Dec authority restoration; candidate must be reconciled and rerun before current-head acceptance. Evidence: [G0-R720B](evidence/run720-live-authority-worker-d1-ci-20270102-1824.md).


## G0-R721 — refreshed identity and production read-only snapshot (2027-01-02T19:23:20+07:00)

- Current main SHA: 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab. Audit branch HEAD before this run's evidence commit: 7c064000eb86242ffe07e6201cbf9ba0a243ea04; it is 2,909 commits ahead / 2 behind main and remains evidence-only.
- Worker biner v95 at 100%; active version 64964be0-4b03-451b-a4ab-f89bad948723; deployment 836d7011-5551-432f-9756-cbd4b7406a8e; source annotation f7d53334da560831c409a8425130416a13dce748.
- DB binding DB → biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485. Latest applied migration 0028_winrate_multiplier_contract.sql; 24 application tables / 34 triggers. Owner=0, owner_guard=0, active Admin=0; Koin account/ledger/round/policy/audit/batch rows=0; admin_user_assignments and auth_epoch absent.
- Stake trigger still permits 100,000.00 Koin. koin_policy_batches has only its no-delete trigger; INSERT/UPDATE retirement guards are absent. Global pause state is 0.
- Worker secret names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap names are absent; values were not read.
- D1 inspection was SELECT/PRAGMA only: rows_written=0, changed_db=false. No production mutation.
- Evidence: [G0-R721](evidence/run721-current-worker-d1-pr176-owner-public-market-recheck-20270102-1923.md).


## G0-R721B — Worker version history and rollback target review

- Cloudflare versions GET confirms v95 active at 100%; v90–v95 are all annotated to PR #176. v89 is the prior pre-PR #176 version and is the only historical version in the returned window outside that candidate lineage.
- Existing WORKER_V89_ROLLBACK_AUDIT_2026-12-24.md records rollback verification FAIL: v89 lacks auth_epoch and Admin–Member assignment enforcement, Owner/bootstrap bindings, the four-symbol Market Reference contract, 50,000.00 Koin cap and full BATCH_QUOTA write guards.
- No rollback target is currently accepted. No rollback or deployment was performed. Evidence: [G0-R721](evidence/run721-current-worker-d1-pr176-owner-public-market-recheck-20270102-1923.md).

## G0-R722 — production parity refresh (2027-01-02T20:31:45+07:00)

- Current main remains 7a6f04e0846617e91a0cd6b0dd75bf91856b85ab; audit branch before this run was c0d8e5ae4f166fa4a5908f89d0340aa27eb7f9c6.
- Worker biner remains v95/100%, active version 64964be0-4b03-451b-a4ab-f89bad948723, deployment 836d7011-5551-432f-9756-cbd4b7406a8e. Current source annotation is PR #176 lineage.
- Worker secret binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner credential/bootstrap names are absent; values were not read.
- Production D1 biner-db remains at migration 0028 with 24 tables. Role/status aggregate: admin CLOSED=1; user ACTIVE=5; user CLOSED=11. owner_guard rows=0. Koin accounts/ledger/round/policy versions/policy audit/policy batches all have zero rows.
- Production round trigger rejects BATCH_QUOTA for new round inserts, but legacy batch columns/checks remain. Stake bounds still allow 100.00–100,000.00 Koin. Round symbol constraint remains six legacy symbols rather than the four approved visual reference pairs.
- D1 reads were SELECT/PRAGMA only; rowsWritten=0. No production D1 write, migration, user provisioning or Koin mutation occurred.
- PR #176 CI/UI boot QA passed but the candidate remains product-incompatible due Top Up/Dipay/IDR migration 0041 and code. PR #186 exact-head CI passed 422/422 and remains Draft/unmerged.
- Evidence: [G0-R722](evidence/run722-live-ci-worker-d1-market-recheck-20270102-2031.md). Gate 0 remains NO-GO.



## G0-R723 — current identity and production read-only refresh (2027-01-02T21:28:40+07:00)

- Exact Library ZIP `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. ZIP integrity PASS; MANIFEST 64/64 byte-length/hash PASS.
- Current main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`. Audit branch pre-run: `1c6419b948d0379bfafa2367e62e91d665f0a4a1`.
- PR #170 clean Owner/Auth candidate merge commit: `442832835402bfa32fe8a242debbf59694ac803a`; compare 212 ahead / 0 behind main; PR remains Draft/unmerged.
- Worker `biner`: active version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, 100% traffic. Settings annotation source commit `f7d53334da560831c409a8425130416a13dce748`, PR #176 lineage.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`. Migration head 0028; 25 tables including `_cf_KV`; 34 triggers.
- User aggregates: Admin/CLOSED=1, Admin/ACTIVE=0, user/ACTIVE=5, user/CLOSED=11; Owner=0; `owner_guard` table exists with 0 rows. Assignment/auth_epoch tables absent.
- Koin rows: accounts=0, ledger=0, rounds=0, policy versions=0, policy audit=0, policy batches=0, admin operations=0. Policy-control singleton=1, `is_paused=0`.
- Worker secret binding names only: ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET; no Owner credential/bootstrap names. Values not read.
- Latest D1 query metadata: rows_written=0, changed_db=false. All queries were SELECT/PRAGMA. No production export, restore, DML, DDL, migration, provisioning or settlement.
- Evidence: [G0-R723](evidence/run723-authority-merge-owner-qa-live-d1-market-20270102-2128.md).



## G0-R723 — D1 Time Travel read-only bookmark check

- Cloudflare D1 Time Travel GET `/time_travel/bookmark` returned a current bookmark for `biner-db`.
- No Time Travel restore POST was sent. The current bookmark confirms a restore point identifier exists; actual production restore and seven-day historical bookmark selection remain NOT VERIFIED in this run.
- No D1 data was changed. The D1 query metadata remains `rows_written=0`, `changed_db=false`.


## G0-R724 — refreshed production identity and current QA heads

- Current main remains `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`; audit branch pre-run was `6d0b9d6a9724a808b74659222c0bbd1812ee8f3b`.
- Production Worker `biner` is v95 at 100% traffic; active version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, source annotation `f7d53334da560831c409a8425130416a13dce748`.
- D1 binding `DB` → `biner-db` UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; migration head remains 0028. Fresh SELECT-only inventory shows 26 sqlite_master table entries and 34 triggers; Owner=0, owner_guard rows=0, active Admin=0; assignment/auth_epoch absent; Koin account/ledger/round/policy rows=0; Top Up table absent.
- PR #176 exact-head CI #53242072447 and UI Boot QA #53242072442 completed SUCCESS; one restored-production Admin A/B test remains skipped. PR #170 navigation correction commit `f6ffe9ddca34576d50f5e247578c6422e033ef54` is in the same QA branch; exact-head CI #53318018032 was running at capture.
- Evidence: [G0-R724](evidence/run724-pr176-ci-ui-pr170-nav-fix-d1-recheck-20270102-2228.md). Gate 0 remains NO-GO.


## G0-R724A — current corrected Owner QA candidate head

- PR #170 latest candidate head is `32600d8e92adf1ca1c83f32e28ef77bc6ca1eab1`. Member navigation behavior fix: `f6ffe9ddca34576d50f5e247578c6422e033ef54`; stale test expectations aligned in `tests/member-koin-ui.test.mjs` commit `32600d8...`.
- Exact-head Biner CI #53318332171 and G0-537 #53318327783 are IN_PROGRESS. No current-head acceptance result is claimed. Evidence: [G0-R724](evidence/run724-pr176-ci-ui-pr170-nav-fix-d1-recheck-20270102-2228.md).



## G0-R724B — direct Cloudflare Worker binding-name verification

- Read-only Cloudflare GET of Worker script settings confirms bindings: `ADMIN_PASSWORD` (secret_text), `ADMIN_USERNAME` (secret_text), `DB` (D1), `GOOGLE_CLIENT_ID` (secret_text), and `GOOGLE_CLIENT_SECRET` (secret_text).
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent from the deployed Worker settings. No secret values were requested or read.
- GET of active version `64964be0-4b03-451b-a4ab-f89bad948723` confirms source annotation `f7d53334da560831c409a8425130416a13dce748`, PR #176 lineage.
- This confirms the Owner custody blocker remains live. No binding or secret was changed. Exact-head Biner CI #53318332171 and G0-537 #53318327783 remain IN_PROGRESS at this evidence point.



## G0-R724D — official Twelve Data display-rights and coverage conditions (checked 2027-01-02)

- Twelve Data states that individual plans are for personal/internal use and data must not be shown outside the user's own company/institution; Basic is not licensed for commercial use. If data is shown to app/site users or the public, a business plan is required.
- Twelve Data business plans permit commercial external display subject to exchange licensing. Its business pricing page states that price data for regions outside the United States needs additional approval for commercial use, and redistribution requires a separate agreement.
- Twelve Data support documents intraday intervals from 1 minute to 8 hours, but says specific data availability depends on subscription tier and instrument and may be limited by historical licensing agreements. This establishes broad interval capability, not acceptance of the exact BTC/USDT, ETH/USDT, XAU/USD, EUR/USD × 1m/5m/15m/30m/1H matrix for the user's account.
- Fresh Cloudflare Worker settings inventory contains no Twelve Data/API-provider key binding. The actual BINER account plan, commercial classification, regional approvals, exchange licences, redistribution rights and per-symbol access are BELUM DIKETAHUI.
- Therefore Twelve Data is not cleared as the production provider. Market Reference remains visual-only, but provider rights and exact pair/timeframe coverage must be evidenced before Gate 0 GO.
- Official sources checked: [Twelve Data business pricing](https://twelvedata.com/pricing-business), [individual pricing](https://twelvedata.com/pricing), and [API introduction / data coverage](https://support.twelvedata.com/en/articles/5609168-introduction-to-twelve-data).


### G0-R725 — current identity and production snapshot (2027-01-02T23:28:10+07:00)

- Exact authority ZIP re-opened and verified: SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`; ZIP CRC PASS; manifest 64/64 entries verified.
- Current `main` SHA: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`. Audit branch `audit/gate0-v11`; pre-run HEAD `dedbcc701b3a738a948a34d41e576db00a31076d`.
- Active production Worker `biner`: version 95 at 100%; version ID `64964be0-4b03-451b-a4ab-f89bad948723`; deployment ID `836d7011-5551-432f-9756-cbd4b7406a8e`. Settings annotation points to PR #176 source commit `f7d53334da560831c409a8425130416a13dce748`.
- Active D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration remains 0028.
- Active Worker secret names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap names were present; values were not read.
- Exact-head PR #170 Biner CI and G0-537 Owner QA completed PASS; see `evidence/run725-owner-qa-production-d1-recheck-20270102-2328.md`.
- Production Worker, D1, binding, secret, traffic, public/auth pages and user/Koin data were unchanged.
