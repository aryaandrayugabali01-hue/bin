# Run 563 — API config production parity and deployed-v89 route inventory

**Timestamp:** 2026-12-28T00:29:00+07:00 (Asia/Jakarta)  
**Task ID:** G0-563-API-CONFIG-PRODUCTION-PARITY-AND-DEPLOYED-V89-ROUTE-INVENTORY-001  
**Mode:** GitHub source read-only; Cloudflare control-plane GET; production D1 SELECT-only; no deployment or mutation.

## 1. Authority package and amendments

- Library package: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP integrity: PASS; embedded manifest: 64/64 file size and SHA-256 checks PASS.
- The 11 December README/manifest contains the superseded 0.89–0.95 profit-factor wording and BATCH_QUOTA scope. Apply only the later BOS amendments: profit component `r=0.85–0.95` inclusive, step `0.01`; `N=M×r`; `H=M+N`, total return 1.85x–1.95x including stake; Admin Winrate is a separate 0–100% outcome distribution; PROBABILITY only; BATCH_QUOTA retired; no IDR/Rupiah value or exchange rate; stake 100.00–50,000.00 Koin; initial Member Koin 0; manual Admin provisioning; Top Up disabled. The ZIP was not modified.

## 2. Baseline identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch: `audit/gate0-v11`; pre-run HEAD `ce3a2400923303e117594ce8ce6c982014b45f39`.
- Worker: `biner`, active version 89; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; 100% traffic.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created 2026-12-15T04:30:16.168586Z.
- GitHub Actions Biner CI run #1232 / run ID `49463356231` is SUCCESS on source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, matching the active Worker version/deployment evidence. Worker version metadata itself does not expose a direct commit annotation.
- Domain: `https://biner.my.id`.
- D1: binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; Cloudflare reports production version, APAC, 24 tables.

## 3. API/config source parity

### Current main

- `src/index.js` blob `c2cd7b2ba170b2858e347dc96e1bc340ec1b2735`, `GET /api/config` handler lines 642–651.
- Response contract advertises `minimumPerRound: 100`, `maximumPerRound: 50000`, `initialProvisioning: 0`, `provisioning: ADMIN_MANUAL`, `closedLoop: true`, `topUp: DISABLED`, precision 2, and total multiplier 1.85–1.95 including stake.
- Current-main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4` sets `MAX_ROUND_STAKE_CENTS = 50000 * 100`, uses PROBABILITY, and returns HTTP 410 `LEGACY_FEATURE_DISABLED` for `GET /api/admin/koin/batches`.

### Deployed Worker v89 source

- Deployed source commit: `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`.
- `src/index.js` blob `10ba2752bc426e1678fba64361c849df13e9471e`, `GET /api/config` handler lines 474–483.
- The deployed response advertises `maximumPerRound: 100000`, not 50,000.
- Deployed `src/koin-engine.js` blob `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` sets `MAX_ROUND_STAKE_CENTS = 100000 * 100` and still serves `GET /api/admin/koin/batches` by reading `koin_policy_batches`.
- Therefore the active v89 Worker is behind current main for the 50,000 Koin cap and the retired batch-read route. This is a source/deployment parity finding, not a claim that a fresh live HTTP request succeeded.

### Runtime retrieval

- Direct web-reader requests to `/api/config` and `/api/health` were inaccessible at the tool layer; no origin HTTP status was returned in this run.
- Existing Run 546 evidence records a live `GET /api/config` response with `maximumPerRound=100000`. Treat that as prior runtime evidence; current-run proof is the active Worker version + exact deployed source mapping above.
- Current live response body/status remains **BELUM DIKETAHUI** for this run.

## 4. Production D1 read-only evidence

Cloudflare D1 API GET confirms database UUID, production version and 24 tables. Migration query confirms 28 applied migrations, latest `0028_winrate_multiplier_contract.sql` (applied 2026-12-15 04:30:11). All SQL below was SELECT-only.

| Check | Current result |
|---|---:|
| Users by role/status | 1 Admin/CLOSED; 4 Member/ACTIVE; 11 Member/CLOSED |
| Active Owner | 0 |
| Active Admin | 0 |
| `owner_guard` rows | 0 (table exists) |
| `admin_user_assignments` table | absent |
| `users.auth_epoch` | absent |
| `sessions.auth_epoch` | absent |
| `koin_accounts` | 0 |
| `koin_admin_operations` | 0 |
| `koin_ledger` | 0 |
| `koin_rounds` | 0 |
| `koin_policy_versions` | 0 |
| `koin_policy_audit` | 0 |
| `koin_policy_batches` | 0 |
| legacy `wallets` / `ledger` | 0 / 0 |
| `koin_policy_control` / `system_control` rows | 1 / 1 |
| `koin_policy_control.is_paused` / `system_control.is_paused` | 0 / 0 |

Actual `koin_round_validate_stake_bounds` trigger allows 10,000–10,000,000 cents (100.00–100,000.00 Koin). The `koin_policy_batches` table has only `koin_policy_batches_no_delete`; INSERT/UPDATE retirement triggers are absent. All successful D1 query metadata reported `rows_written=0` and `changed_db=false`.

## 5. Migration and Owner dependency findings

- Main contains migrations 0030–0033; production has applied only through 0028.
- Migration 0030 changes new-round symbols to the canonical visual-only set BTC/USDT, ETH/USDT, XAU/USD and EUR/USD; production still has the legacy `.vxc` symbol CHECK.
- Migration 0031 seeds the initial Global Winrate 50.00% only when an ACTIVE Admin/Owner actor exists. Current production has zero ACTIVE Admin and zero ACTIVE Owner, so the seed actor subquery currently returns no row. The default policy cannot be established by this migration until the Owner/Admin prerequisite is resolved in QA and release planning.
- Migration 0032 changes the maximum stake to 5,000,000 cents (50,000.00 Koin); not live.
- Migration 0033 adds PROBABILITY-only policy and batch INSERT/UPDATE retirement guards; not live.
- The production schema already enforces the BOS 85–95 profit component and 1.85x–1.95x total payout contract in migration 0028. No Koin account, ledger, round or policy data exists to validate settlement acceptance.

## 6. PR reconciliation

- PR #127 is merged (2026-12-19) and remains the product reconciliation source.
- PR #166 is OPEN/DRAFT and still contains active QRIS/Dipay Top Up, IDR/Rupiah conversion references and a 12-symbol catalog. These conflict with the current BOS authority; it is not a merge candidate.
- PR #170 is OPEN/DRAFT; it contains Owner auth-generation and Admin–Member assignment candidate work, but it is not deployed or approved for merge.
- No stale historical PR was merged, cherry-picked or modified in this run.

## 7. Gate 0 decision

**GATE0_DECISION: NO-GO.**

Critical blockers evidenced this run:
1. Active Worker v89 and production D1 remain on the 100,000 Koin cap; current main specifies 50,000.
2. Production D1 remains at migration 0028; canonical symbols, Global 50% seed, 50,000 cap and retired batch write guards are not live.
3. There is no ACTIVE Owner or Admin; Owner guard has no row; Owner credential bindings are absent; Admin assignment and auth_epoch schema are absent.
4. Migration 0031 cannot create the Global 50.00% seed while its ACTIVE Admin/Owner actor query returns no row.
5. Current live `/api/config` response body/status was not obtained in this run.
6. Public per-route visual/asset acceptance, market live freshness/licensing, backup retention, current-head rollback and independent security review remain incomplete in existing Gate 0 evidence.

## 8. Safety declaration

- D1 access was SELECT-only. Every successful query: `rows_written=0`, `changed_db=false`.
- Public pages/auth pages: unchanged.
- Production Worker/deployment/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Balances, Koin accounts, ledger, rounds, settlements and users: unchanged.
- Secrets: names only; no secret values accessed.
- No migration, DDL, DML, provisioning, deployment or production release was performed.

**Next exact task:** `G0-564-OWNER-BOOTSTRAP-ACTIVE-ADMIN-AND-GLOBAL-50-SEED-REHEARSAL-001`.
