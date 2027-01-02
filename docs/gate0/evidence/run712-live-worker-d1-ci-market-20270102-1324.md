# G0-R712 — fresh production identity, D1 schema, CI, market and public observation

**Timestamp:** 2027-01-02T13:24:00+07:00 (Asia/Jakarta)  
**Task ID:** G0-R712  
**Mode:** GitHub/Cloudflare read-only, production SELECT-only, isolated CI evidence. No production mutation.

## Authority package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- ZIP integrity test: PASS.
- Embedded `MANIFEST.json`: 64/64 file byte lengths and SHA-256 entries verified.
- Active root `README.md`, `00_PANDUAN/00_MASTER_PLAN.md`, product decision, 11-Dec revision, Admin Winrate specification, Gate 0 checklist, data/API contract, WBS, QA and change-control documents were re-read. 19-Dec BOS authority remains the later override for its exact scope.

## Repository and candidate status

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Audit branch at run start: `audit/gate0-v11` at `7480edb80167c70dcadfe061086c8fd093e343d0`.
- PR #176: Draft/open/unmerged, head `ab64edd4a1dd74fbb324be38129eb543f55e02be`, 134 changed files.
- PR #176 Biner CI run [#53242072447](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072447): SUCCESS; 602 pass, 0 fail, 1 skip. The skipped test is `Admin list, claim and status HTTP contracts isolate Admin A/B on restored production D1 clone`.
- PR #176 isolated rehearsal: PASS through 38 migrations to 0041; candidate runtime PASS; schema-aware v89 rollback rehearsal PASS. This is local isolated D1 evidence, not a production D1 restore or production Worker rollback.
- PR #176 UI Boot QA [#53242072442](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072442): SUCCESS; artifact 18442144028, SHA-256 `72515f83128f561efaa13197cb0139917d52d3ef4e42f73d1796c9748d4bec13`; viewport 393×852; 0 page errors, 0 failed requests, one unauthenticated 401 console response.
- PR #186: Draft/open/unmerged, head `bc30161458f47dd7c093280d782a127234460756`. Exact-head CI [#53235613205](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53235613205): SUCCESS; 422/422 pass, 0 fail, 0 skip; deploy job skipped. It is a fail-closed fix for active legacy BATCH_QUOTA policy rows.
- PR #176 remains unmerged because its candidate includes QRIS/Dipay Top Up, `IDR_PER_KOIN=100`, and migration 0041, contrary to BOS's 19-Dec Top Up-disabled/no-IDR authority. No stale PR was merged or cherry-picked.

## Current production Worker and D1

- Cloudflare Primary account: existing Worker `biner`.
- Active Worker: v95, version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, traffic 100%.
- Worker version annotation: source commit `f7d53334da560831c409a8425130416a13dce748`, PR #176. The deployed version is not current `main`.
- Existing custom domain `biner.my.id` is attached and enabled for Worker `biner`.
- Worker binding `DB` points to existing D1 `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Active Worker secret binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.
- D1 latest applied migration: id 28, `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- D1 Studio: 24 application tables and 34 triggers.
- Role/status aggregate: admin/CLOSED=1, user/ACTIVE=5, user/CLOSED=11; Owner=0; `owner_guard` rows=0.
- `admin_user_assignments`, `koin_topup_orders`, `users.auth_epoch`, and `sessions.auth_epoch` are absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, `koin_policy_batches`, and `koin_admin_operations` each have 0 rows.
- Actual production `koin_rounds.symbol` CHECK allows six legacy `.vxc` symbols; current main `src/koin-engine.js` validates BTC/USDT, ETH/USDT, XAU/USD and EUR/USD. These source/schema symbol contracts do not match.
- Production stake trigger permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), while current main application validation caps at 50,000.00 Koin. Migration 0032's 50,000 cap is not applied.
- Production table CHECK constraints still allow BATCH_QUOTA in `koin_policy_versions` and `koin_rounds`. Existing triggers reject new non-PROBABILITY policy/round inserts, but this does not remove legacy values from schema. PR #186's active-legacy-row fail-closed correction remains unmerged.
- The current D1 query metadata was read-only: `rows_written=0`; no DDL, DML, migration, restore or provisioning.

## Live observation and UI boot

Production Live Observation [#53242072485](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072485) completed successfully as a read-only probe:
- `biner.my.id`: tested routes returned Cloudflare challenge HTTP 403; this is an edge response, not an origin route result.
- Existing workers.dev host: home and health HTTP 200; readiness HTTP 503 / `NOT_READY`; market endpoint HTTP 200 but `MARKET_RESOLUTION_NOT_READY`; unauthenticated Top Up endpoint HTTP 401.
- Worker config reports `topUp.enabled=true` while `topUp.ready=false`. The enabled flag conflicts with the active BOS requirement that Top Up remain disabled.
- Readiness checks report missing Top Up schema, Admin assignment schema and auth_epoch schema.
- Browser boot QA at 393×852 found the logo breathing animation, no old spinner/orbit, zero page errors and zero failed requests. The unauthenticated API probe produced one 401 console response.
- No same-viewport full public-route screenshot set or before/after visual comparison was completed. Public baseline remains incomplete.

## Market Reference source and provider rights

- Current main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`: Kraken → Binance → CoinGecko; 24-hour ticker snapshots for PAXG/BTC/ETH/BNB/SOL/XRP plus USDT; 5-second cache TTL, 60-second stale fallback, 5-second request timeout. No OHLC/timeframe path for the required four visual pairs × 1m/5m/15m/30m/1H.
- Current main `src/koin-engine.js` blob `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`: validates the four required pair labels but does not import or consume market price, ticker, candle or OHLC data for outcome selection. Source-level outcome separation is confirmed; live market display contract is not.
- Kraken API documentation says prior permission is required for certain non-personal commercial use of publicly accessible endpoint data, including market data: https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- Binance API Market Data Terms v1.0, last updated 4 Dec 2026, apply to public market datasets and derivative data; commercial use is excluded without a separate written enterprise data licence (sections 2–4): https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- CoinGecko API Terms latest version 5 Sep 2025 prohibit using the API for or to promote gambling (section 4.1.7); paid-plan permissions remain subject to the API Terms: https://www.coingecko.com/id/api_terms
- BINER's classification under the CoinGecko gambling clause, provider account entitlements, and written permissions remain BELUM DIKETAHUI. No provider API call or provider configuration change was made.

## Gate 0 result

**GATE0_DECISION: NO-GO.**

Critical unresolved items include production Owner custody, assignment/auth_epoch schema parity, the four-pair/timeframe Market Reference, provider rights/classification, public route screenshots and visual comparison, production restore/rollback acceptance, current Worker/source parity, symbol/stake/schema mismatches, and the disabled Top Up contract.

**Production change statement:** no Worker deployment; no D1 write/migration; no restore/export; no secret read or change; no user, role, session, balance, ledger, round or settlement mutation; no public/auth page change.

**Next exact task:** continue non-mutating public route/source ownership and same-viewport baseline capture; inspect current QA-only restore/rollback evidence and Owner custody gaps; keep production Gate 0 NO-GO until every critical item is evidenced.

## G0-R712A — current backup bookmarks and retained Worker version

- D1 Time Travel GET current bookmark succeeded: `000003e9-00000000-00005154-b52f14e07cbe2aca92745f67f709ff45`.
- D1 Time Travel GET at 2026-12-26T06:24:00Z succeeded: `000003b1-00000002-0000514d-5b970d7167b00e7ebbf5ff796c6402ab`.
- Previous Worker version v94 remains available in Cloudflare version metadata: `4ab5af0c-ff36-40f3-94df-f4720e7518fc`, annotation commit `1ef83c0a8005a2830b84977c6a59b11d1edc0719` (PR #176 lineage).
- These are available recovery references only. No D1 restore POST or Worker deployment/rollback POST was sent. Production restore and rollback acceptance remain **BELUM TERBUKTI**.
