# Gate 0 Run 630 — production D1, Owner custody, market rights and QA recheck

**Timestamp:** 2026-12-30T13:30:57+07:00 (Asia/Jakarta)  
**Task ID:** G0-630-PRODUCTION-D1-OWNER-MARKET-RIGHTS-RECHECK-001  
**Mode:** production read-only metadata and SELECT/PRAGMA; public-provider documentation review; GitHub CI evidence review; isolated QA evidence only  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Identity and authority

- ZIP SHA-256 matches the expected hash; `unzip -t` passed with 65 archive entries.
- Main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Existing audit branch before this run: `audit/gate0-v11` at `ce58bda0662a83c15a877dccaafd26ab4987ea27`.
- Worker `biner`: version 89 / `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; 100% traffic; custom domain `biner.my.id`.
- D1 binding `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 2. Production D1 facts

- 28 applied migrations; latest `0028_winrate_multiplier_contract.sql`.
- 24 application tables. Main has migrations 0029–0033, not applied in production.
- Aggregate SELECT: 16 users; Owner=0; active Owner=0; active Admin=0; owner_guard=0; Koin accounts=0; Admin operations=0; Koin ledger=0; Koin rounds=0; policy versions/audit/batches=0; legacy wallets=0.
- `users` has 14 columns; `auth_epoch` is absent. `admin_user_assignments` is absent.
- Production stake trigger still allows 10,000–10,000,000 cents (100.00–100,000.00 Koin).
- Production has PROBABILITY-only round/policy insert controls and 0.85–0.95 profit / 1.85x–1.95x settlement constraints from migration 0028.
- Batch table has only a no-delete trigger. INSERT/UPDATE retirement guards from main migration 0033 are absent.
- All SQL was SELECT/PRAGMA-only. Query metadata showed `rows_written=0`; no DDL/DML/migration or production mutation occurred.

## 3. Owner custody

- Active Worker settings expose binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and `DB`. No secret values were read.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.
- Current-main `/api/owner/bootstrap` fails closed without a valid bootstrap key when Owner credential bindings are absent.
- PR #170 is OPEN/DRAFT/UNMERGED at `0acfa1cbdfa98558907480fbee969c6940d5558e`; submitted review count=0; requested reviewers=0. Main branch reports `protected=false`; production Environment reviewer rules remain BELUM DIKETAHUI.

## 4. Market rights and integration

- Biquote terms permit in-product display only to the extent Biquote can grant; upstream terms may apply, raw-feed redistribution is prohibited, and no SLA is provided.
- Arwen Prime public terms say prices derive from liquidity-provider quotes but do not establish downstream display permission for BINER.
- Twelve Data states external app/client-portal display requires Venture or Enterprise; Basic is evaluation/internal non-display only. Non-US market data needs additional approval. BINER entitlement and exchange permissions are not evidenced.
- Run 629's technical probe remains a sampled PASS (34/34 HTTP 200; 4/4 metadata; 4/4 strict ticks; 20/20 OHLC), but rights remain unresolved.
- Koin UI still shows placeholders and does not call a Koin Market Reference API. Failure-state/reconnect acceptance is not implemented.

## 5. QA and release

- Audit branch CI #5219: SUCCESS, 444/444 passed, 0 failed, 0 skipped; deploy job SKIPPED.
- Main CI #2714: validation SUCCESS; deploy job SKIPPED.
- PR #170 candidate: Biner CI #5092 SUCCESS; snapshot restore #1031 SUCCESS (519/519, 0 failed, 0 skipped); G0-537 #37 SUCCESS with acceptance marker PASS (one intentional restore-only skip). All restore/migration/QA actions used disposable local D1. No production deploy.
- PR #170 still requires independent formal review and production release protection/custody evidence.

## 6. Decision and boundaries

**Overall Gate 0: NO-GO.** Critical blockers: production Owner custody, migration/schema parity, market upstream display rights and Koin feed failure-state acceptance, independent review and production rollback/release protection.

Public/auth pages, production Worker, D1, secrets, bindings, traffic, balances, ledger, rounds, settlements and users were not changed. No production migration, restore, provisioning or deployment occurred.

**Next task:** `G0-631-OWNER-CREDENTIAL-CUSTODY-AND-PRODUCTION-RELEASE-PROTECTION-ACCEPTANCE-001`. Market-rights acceptance remains an independent blocker.



## Run 630 D1 Query API metadata confirmation (2026-12-30T13:34:07+07:00 Asia/Jakarta)

A second direct Cloudflare D1 Query API SELECT confirmed the production read-only metadata: `changed_db=false`, `rows_written=0`, `changes=0`, `rows_read=45`, latest migration `0028_winrate_multiplier_contract.sql`, Owner=0, owner_guard=0 and Koin account/ledger/round/batch rows=0. No write statement was submitted.
