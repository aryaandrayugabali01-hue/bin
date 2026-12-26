# BINER Gate 0 — Run 500 Evidence

**Timestamp:** 2026-12-25T15:26:00+07:00 (Asia/Jakarta)  
**Task ID:** `G0-500-PRODUCTION-PARITY-MARKET-AND-UI-ACCEPTANCE-001`  
**Mode:** production read-only inspection + isolated QA candidate; no production mutation.

## 1. Authoritative package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- Package SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Archive integrity: PASS; 65 entries.
- Root authority path inside archive: `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`
- Root README SHA-256: `31e1f3f51f09d143a7ad9a8f4668484e778f9408a225a2384441a05bc2e0716e`
- `00_PANDUAN/00_MASTER_PLAN.md` SHA-256: `04e63030d9916969f920f66562cd48f673e99339ab9e84ef7a78f039661c9092`
- `00_PANDUAN/02_KEPUTUSAN_PRODUK_FINAL.md` SHA-256: `516a622c7f38f8dd0c4b9469a5392a687538662d87943b75a09cba48ba7f73a1`
- `00_PANDUAN/03_CATATAN_REVISI_11_DESEMBER_2026.md` SHA-256: `bb5afc4523589e2c6b6bef06da2408ed1cf5e073070a69699d486b6935dc8c01`
- `00_PANDUAN/04_SPESIFIKASI_ADMIN_WINRATE_FINAL.md` SHA-256: `590b6697b19a5a0fcc86cf214795b055bc38f11eff472993f152dc05469627f7`

The 19 December BOS corrections remain authoritative for the exact superseded payout and closed-loop decisions; no obsolete ZIP value was restored.

## 2. GitHub identity

- Repository: `aryaandrayugabali01-hue/bin`
- Main SHA: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Audit branch at start of this run: `audit/gate0-v11` / `2821975d0f6bf9a88b49325431fc1842fbaa5ddf`
- Candidate PR: #170, branch `qa/gate0-owner-auth-clean-main-20261224-run468`
- Exact candidate HEAD after Run 500 changes: `0734662318b75f47d58800b142b5f516a66e8fc9`
- PR #170 remains open and Draft. Formal independent reviews: 0.

## 3. Live Cloudflare and D1 evidence

- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Active deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- D1 binding/database: `DB` / `biner-db`.
- D1 UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Database version: `production`; size: 442,368 bytes.
- Latest applied migration: `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- Application schema inventory: 24 tables and 36 triggers (60 objects in the table/trigger inventory).
- Aggregate users: 1 ACTIVE Admin, 11 ACTIVE Members; no user PII was selected.
- `owner_guard`: 0 rows.
- `admin_user_assignments`: table absent.
- `users.auth_epoch` and `sessions.auth_epoch`: columns absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`: 0 rows each.
- Legacy `wallets`: 18 rows; legacy `ledger`: 0 rows.
- `koin_policy_batches` has only the existing no-delete trigger; INSERT and UPDATE retirement guards are absent.
- Production `koin_round_validate_stake_bounds` still permits up to 10,000,000 cents = 100,000.00 Koin. Main migration `0032_koin_max_stake_50000.sql` sets 5,000,000 cents = 50,000.00 Koin.
- Production settlement triggers already enforce PROBABILITY-only round inserts, immutable policy snapshot, terminal MENANG/KALAH match to planned outcome, win-profit 85–95 in 0.01 steps, and total multiplier 1.85x–1.95x including stake. This is trigger/source evidence only; production has no Koin accounts or rounds yet.
- All production D1 requests in this run were SELECT-only. Every query reported `rows_written=0` and `changed_db=false`.

## 4. Candidate source-level corrections on PR #170

Member-only source/test changes were committed to the existing QA branch:

- `daf69501c5fa7aa575b131d0c4c2bb99f38acd58` — `src/ui.js`
- `feaa584fdbd315894c07eefcc8b8091327b71c3e` — `tests/member-koin-ui.test.mjs`
- `0734662318b75f47d58800b142b5f516a66e8fc9` — exact-head restore trigger

Corrections:
1. The confirmation sheet now renders the approved full disclosure, including effective account Winrate and GLOBAL/PER USER source.
2. Batal, backdrop close and Escape clear the preview direction; a later PRATINJAU cannot inherit stale NAIK/TURUN.
3. Unknown/technical round states display `MENUNGGU SINKRONISASI`, not `SELESAI`.
4. Net performance ignores SETTLED records whose outcome is not MENANG or KALAH, rather than counting an unknown outcome as a loss.
5. Three source regression tests cover the disclosure, preview reset and technical-state aggregation.

The changes are limited to authenticated Member Koin UI and tests. Public/auth source and production resources were not changed.

## 5. Admin policy source audit

Candidate `src/koin-engine.js` confirms backend support for:
- GLOBAL and PER_USER policy creation;
- `effectiveAt`, `expiresAt`, `enabled` fields;
- expiry/disable fallback to GLOBAL;
- GLOBAL pause/resume with audit events;
- idempotency and active Admin session-generation checks.

Candidate Admin UI currently sends only `targetWinrate` and `reason` from its forms. Scheduling, expiry/disable and pause/resume controls are not exposed in the current Admin UI. This remains an acceptance gap; no new Admin UI changes were made during Gate 0.

## 6. Exact-head QA status at report time

- Audit branch CI #3121 on `2821975d0f6bf9a88b49325431fc1842fbaa5ddf`: SUCCESS, 426/426; deployment skipped.
- PR #170 earlier exact candidate CI #3113 on `38469820f91c576e0a3ed95102d6a66a19417495`: SUCCESS, 480/480.
- PR #170 earlier isolated restore #425 on the same prior candidate: SUCCESS, 480/480; production export read-only; local D1 restore/migrations/integrity/Global policy passed.
- New exact-head Biner CI #3124 on `0734662318b75f47d58800b142b5f516a66e8fc9`: IN PROGRESS at report time.
- New exact-head isolated restore #434 on the same SHA: IN PROGRESS. Read-only export, migration-0028 verification, local restore/migrations, integrity and Global policy steps passed; exact source/regression test step still running.
- Audit docs-only restore #433: SKIPPED, as expected for a docs-only audit commit.

## 7. Public baseline and decision

Fresh web search returned no indexed BINER result. Direct web opens for `https://biner.my.id/`, `/privacy`, and `/terms` returned tool-level inaccessible errors without origin HTTP status. This is not evidence of an origin outage; route-specific HTTP and screenshot baseline remain incomplete.

**Gate 0 remains NO-GO.** Critical blockers: production Owner/assignment/auth_epoch and schema parity, exact-head QA completion, independent human security review, public route HTTP/screenshots, Market Reference provider entitlement/freshness, Admin policy UI acceptance, and schema-aware production rollback acceptance.

## 8. Change boundary

No public page, auth page, production Worker, D1 schema/data, secret, binding, domain, traffic, user, balance, ledger, round or settlement was changed. Production D1 remained SELECT-only; `rows_written=0`, `changed_db=false`.


## 9. Market Reference provider/licence recheck (2026-12-25)

Fresh official-source lookup:
- Binance API Market Data Terms v1.0, last updated 4 December 2026, grant CC BY-NC-SA 4.0 non-commercial rights; commercial utilization requires a separate written enterprise data licence.
- Twelve Data individual plans are internal-use only; customer-facing external display requires Venture/Enterprise; redistribution requires Enterprise+.
- CoinGecko paid plans include commercial public display with attribution; Demo/free does not include commercial rights. Pricing currently lists data freshness from 60 seconds (Demo), from 10 seconds (Basic), and real-time on higher paid tiers.

Official sources:
- https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- https://developers.binance.me/en/docs/products/spot/faqs/market_data_only
- https://twelvedata.com/pricing
- https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- https://www.coingecko.com/en/api/pricing
- https://support.coingecko.com/articles/1043089972-what-are-the-differences-between-commercial-and-custom-licenses

Project provider/contract/plan remains BELUM DIKETAHUI. Candidate Koin UI has placeholder values for the four required symbols and no Koin Market Reference API, timeframe selector or freshness/error handling. No feed is enabled; market remains visual-only.
