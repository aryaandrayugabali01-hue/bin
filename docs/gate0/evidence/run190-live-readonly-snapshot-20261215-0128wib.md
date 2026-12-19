# Run 190 — live read-only production snapshot and Gate 0 evidence

Captured: 2026-12-15T01:28:51+07:00 (Asia/Jakarta) / 2026-12-14T18:28:51Z.

## Authoritative package
- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS. Manifest: 64 files, 64/64 size/hash verified, zero mismatches.
- Active package documents reread: root README, `00_MASTER_PLAN.md`, product decisions, 11 December revision notes, Admin Winrate final specification. Historical `99_ARSIP_NON_AKTIF` excluded.

## GitHub identity
- Repository: `aryaandrayugabali01-hue/bin`
- Main: `38c5998dcdb11eb49f3b150d4f19836ef637239c`
- Audit branch pre-run: `audit/gate0-v11` at `9cb101c19a7532f40863c994078e340c2d013f83`
- PR #60: open/draft, based on `5dfa1a2fd27c30abf8c4be7aa2ecaced1c0c1660`; compare main...audit branch reports 2,023 ahead / 9 behind and 261 changed files (260 `docs/gate0/**`, one `tests/gate0-api-contract.test.mjs`). No runtime source/config file is included in this branch comparison.

## Cloudflare Worker and binding
- Worker: `biner`
- Active version: 79; version ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`
- Active deployment: `d730e6c5-9e88-417b-8e7e-4ebe62c88412`
- Traffic: 100%; deployment time `2026-12-14T18:08:22.110488Z`
- Domain: `biner.my.id`
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`
- Version metadata contains no Git commit SHA. GitHub main workflow #1028 / run `49356210543` on main SHA `38c5998dcdb11eb49f3b150d4f19836ef637239c` completed successfully; both validation and production deploy jobs succeeded. This is the deployment correlation.
- Binding names only: `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Secret values were not accessed.

## Production D1 — SELECT only
Metadata: `version=production`, `num_tables=19`, `file_size=319488`. SQLite catalog: 20 table objects including internal `_cf_KV`; 23 indexes; 15 triggers. The 19 user-managed objects are 18 application tables plus `d1_migrations`.

| Read-only query | Result |
|---|---|
| `sqlite_master` tables | 20 objects including internal `_cf_KV` |
| `d1_migrations` | 22 applied; latest `0022_dipay_qris_invoices.sql` at 2026-12-09 03:28:10 |
| Users by role/status | ACTIVE Admin 1; ACTIVE Member 3; no Owner |
| `owner_guard` | 0 rows |
| `wallets` | 18 rows; BTC/ETH/HT/IDR/TEST/USDT each 3; aggregate available/locked units all 0 |
| `ledger` | 0 rows |
| `positions` | 0 rows |
| `user_notifications` | 0 rows |
| `idempotency_requests` | 0 rows |
| Koin/coin/round/winrate/policy/reservation/batch table-name scan | 0 matches |

Every successful D1 query reported `rows_written=0`, `changes=0`, `changed_db=false`, `size_after=319488`. No DDL/DML/migration/seed/export/restore was issued. Two exploratory SELECTs failed read-only because `notifications` is not the live table name (`user_notifications` is) and SQLite does not implement `REGEXP`; corrected SELECTs succeeded.

## Current public GET smoke on Worker v79
Browser Run used 1440×900 viewport, DPR 1. All 16 navigations returned HTTP 200:
`/`, `/privacy`, `/privacy-policy`, `/terms`, `/terms-of-service`, `/manifest.webmanifest`, `/favicon.svg`, `/brand/biner-favicon.webp`, `/brand/biner-logo-dark.webp`, `/admin/login`, `/owner/login`, `/admin`, `/owner`, `/api/health`, `/api/config`, `/api/market`.
No credentials were submitted and no protected action was attempted. This run did not collect page-error events or create a new screenshot. Existing valid root screenshot: `evidence/public-root-v79-1440x900-viewport-20261215.jpg`, 14,933 bytes, SHA-256 `cbb16be1be9bb6105c13214e6ea332cec617ec2aff973c7d86645c645c23b6e9`.

## Current source facts
- `src/index.js` blob `7223896e43dfb229afc0d0d1e7d84a41874dbd18`: `currentUser()` lines 81–93 resolves session token hash, expiry and active-user status; `requireRole()` lines 100–102 checks role; no Owner guard binding is present in session resolution. Health/config lines 462–467 report Koin Engine/Admin Winrate NOT_CONFIGURED and rounds disabled. Legacy finance routes are short-circuited with HTTP 410 at lines 412–447.
- `src/ui.js` blob `44be5c618e1bd45d0c40200d2b570fd1f4a5e20a`: Member refresh lines 4044–4072 fetches only notifications and `/api/auth/me`; no Koin balance/round/ledger/stats/policy hook. Arena symbol list does not match the four required visual symbols; 1m/5m/15m/30m/1H timeframe controls are absent. Preview and confirm are separate modal templates. Top Up tab and detail preview remain reachable. Result overlay state is initialized null and no assignment/API source was found.
- `src/market-data.js` blob `d6913319fcdf4268022f8ef6cee02b157f24fc43`: legacy Kraken/Binance/CoinGecko providers, PAXG gold proxy, no direct XAU/USD or EUR/USD and no 30m interval. Koin Member does not consume this endpoint.
- Audit branch test `tests/gate0-api-contract.test.mjs` checks legacy 410, Koin route 404/401, portal role enforcement, session-owned notification ID checks, malformed JSON and OPTIONS behavior using synthetic D1. It does not prove live A/B account isolation.

## CI and release
- Audit PR #60 exact pre-run head Actions #1042 / `49358453885`: SUCCESS. Source pack, `npm run check`, and `npm test` steps succeeded; production deploy job SKIPPED. The job summary does not expose test count.
- Main Actions #1028 / `49356210543`: SUCCESS on main SHA above; validation and existing Worker deploy succeeded before this run.
- PR #62 Owner-guard candidate remains open/draft/unmerged with no submitted review records. Native D1 restore and production Worker traffic rollback remain unverified.

## Gate 0 result
**NO-GO.** Current identity, D1 snapshot and 16-route HTTP smoke are evidenced. Koin API/schema/ledger/outcome, Admin Winrate, policy snapshots, recovery, Owner session guard, A/B isolation, native restore/rollback and complete visual comparison remain incomplete or unverified.

## Production impact
Run 190 performed no production deployment, migration, DDL/DML, provisioning, balance/ledger/round/settlement/user/session/secret change, and no public/auth source change. Production D1 `rows_written=0`; `changed_db=false`.
