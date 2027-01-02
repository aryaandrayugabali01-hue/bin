# G0-R698 — Live v95, Owner custody, D1 and rollback provenance

**Timestamp:** 2027-01-02T02:30:23+07:00 (Asia/Jakarta)  
**Task:** `G0-R698-OWNER-BOOTSTRAP-AND-PRODUCTION-ROLLBACK-PROVENANCE`  
**Mode:** production metadata GET + D1 SELECT/PRAGMA only + GitHub read-only source/PR/CI inspection.

## Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- `unzip -t`: PASS.
- Embedded manifest: 64 files checked, 64/64 SHA-256 and byte-length matches.

## Repository and active deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Audit branch: `audit/gate0-v11`; compare `main...audit/gate0-v11`: 2 behind / 2,517 ahead, merge base `ebcc6e2c430c268e30fb44556391907f58cd8e6b`. Keep audit-only; no wholesale merge.
- Worker: `biner`, **v95**, version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, 100% traffic, deployed `2027-01-01T17:42:34.072586Z`.
- Deployed source commit: `f7d53334da560831c409a8425130416a13dce748`, PR #176, branch `arena/02e8dc21-bin`.
- PR #176 remains OPEN / DRAFT / UNMERGED; 262 commits and 134 changed files.
- Worker bindings (names/types only): `DB` → D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap binding names. Secret values were not read.

## Production D1 read-only findings

- Database `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- 24 application tables; latest applied migration `0028_winrate_multiplier_contract.sql`.
- Aggregate role rows: Admin/CLOSED=1; Member/ACTIVE=5; Member/CLOSED=11; Owner=0.
- `owner_guard`=0; active Admin=0; active Owner=0.
- `users.auth_epoch` and `sessions.auth_epoch` absent; `admin_user_assignments` absent; `koin_topup_orders` absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, and `koin_policy_audit` each contain 0 rows.
- `koin_policy_batches` exists with 0 rows. Its only table trigger is `koin_policy_batches_no_delete`; no INSERT/UPDATE retirement guard was found.
- Read-only schema inspection confirmed Koin cents columns and round/policy fields, including legacy `batch_id`, `batch_position`, `distribution_mode`, and `batch_size` compatibility fields.
- D1 query metadata: `rows_written=0`; `changed_db=false`.

## Owner bootstrap candidate

- PR #183: `fix/gate0-admin-owner-provisioning-20270101`, head `9a6b38ae3a76139cd851538b3b78bce35a551606`, base main `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- PR #183 remains OPEN / UNMERGED; 14 commits, 5 files; formal review submissions=0.
- Exact-head workflow run #53119331234: validate SUCCESS; full isolated migration and source/regression steps completed; deployment job SKIPPED. Prior run evidence records 422/422 tests.
- Candidate control login requires Owner credentials `OWNER_USERNAME` + `OWNER_PASSWORD`; production v95 does not expose these binding names. Production Owner row and owner_guard record remain absent. Candidate CI does not establish production Owner custody.

## Deployed product-contract drift

Exact v95 source at commit `f7d53334da560831c409a8425130416a13dce748`:

- `src/index.js` imports Koin Top Up and Dipay callback handlers; routes include Top Up handling.
- `src/koin-topup.js` declares `IDR_PER_KOIN=100` and contains Dipay/QRIS invoice and credit logic.
- `src/ui.js` calls `GET /api/koin/topups?limit=50` and `POST /api/koin/topups`; it exposes a Top Up tab/detail and Rp payment fields.
- `src/config/catalog.js` contains 12 symbols (XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, LTCUSD). Every feed is UNVERIFIED; all entries have `is5mEnabled=false`.
- Legacy UI timeframe arrays include 4H and 1D.
- Production D1 has no `koin_topup_orders` table. The deployed UI is not the required inert “Segera Hadir” placeholder, and the 12-symbol catalog does not match the direct BOS four-symbol contract.

## QA and public observation

- PR #176 UI Boot/Mobile QA run #53175005506: **598 passed / 6 failed**. Failures include boot helper assertion, empty CSS rule hygiene, public/auth source-block hash mismatch, and public loader/initialPublicLanding assertions; the v89 rollback compatibility test also failed because the historical Git object was unavailable in that runner.
- PR #176 Biner CI run #53175005618: **599 passed / 5 failed**; deployment job SKIPPED.
- PR #176 live observation run #53175005497: SUCCESS. Workers.dev root returned HTTP 200 and Chromium mobile boot check passed at 393×852; logo breathing animation was present. Custom-domain probe returned a Cloudflare challenge page with HTTP 200, so this is not a full custom-domain public baseline.
- Existing accepted full public baseline remains Run 575 on the prior v89 deployment. Current v95 full-route/same-viewport visual parity is not established.

## Restore and rollback provenance

- Cloudflare deployment history still exposes the prior v89 version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` and deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; this establishes a candidate rollback target, not a successful rollback.
- D1 Time Travel returned a current bookmark and a bookmark at/before `2026-12-24T00:00:00Z`.
- No D1 restore/import or Worker rollback was executed. Restore integrity and rollback acceptance remain NOT VERIFIED. Prior Run 697 export URL download remained blocked by runtime egress/DNS; no production restore was attempted.

## Change statement and decision

- Public/auth pages: unchanged by this run.
- Production Worker/version/traffic/bindings/secrets: unchanged.
- Production D1/schema/data: unchanged.
- Users, sessions, balances, ledger, rounds, settlements: unchanged.
- All production D1 statements were SELECT/PRAGMA only; `rows_written=0`; `changed_db=false`.
- **Gate 0: NO-GO.** Critical Owner custody, production parity, current-v95 public baseline, market/provider acceptance, and restore/rollback evidence remain open.
- **Next exact task:** `G0-R699-CURRENT-V95-PUBLIC-ROUTE-BASELINE-AND-RESTORE-ARTIFACT-RECOVERY`.
