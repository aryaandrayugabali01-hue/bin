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
