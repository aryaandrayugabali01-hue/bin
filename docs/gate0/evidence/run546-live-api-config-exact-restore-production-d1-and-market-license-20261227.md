# Run 546 — live API, exact restore, production D1 and market licensing recheck

**Timestamp:** 2026-12-27T09:32:29+07:00 (Asia/Jakarta)
**Authority package:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip
**Authority SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad
**Repository:** aryaandrayugabali01-hue/bin
**Main HEAD:** 242fe22363af465aa926dbb27acfd1e89f68d711
**QA candidate:** qa/gate0-owner-auth-clean-main-20261224-run468 @ 55754515f74b20e40f7a10711cead51986a0aeb4
**Audit branch at start:** audit/gate0-v11 @ 5ea1c286652c9b84249b29ec6ed0432fdff06f65
**Production Worker:** biner v89, version dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, 100% traffic
**Production D1:** biner-db, UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485, applied migration 0028

## 1. Exact-head QA and restore evidence

| Workflow | Run | Result | Evidence |
|---|---:|---|---|
| Biner CI #3979 | 52031940590 | SUCCESS | source pack PASS; npm run check PASS; npm test: 492 total, 491 pass, 0 fail, 1 skipped |
| Production snapshot restore #664 | 52031938441 | SUCCESS | read-only production D1 export; exact 0028 baseline; local restore and candidate migrations; full suite 492/492 PASS, 0 skipped; cleanup passed |
| G0-537 Owner/Admin/Global QA #9 | 52031938444 | SUCCESS | G0-537_QA_ACCEPTANCE_ALREADY_VERIFIED: PASS; Global 50.00% / 5000 bp / PROBABILITY; active Admin actor; audit PASS |

Restore run uses the exact candidate head and an isolated local D1 clone. Production D1 was exported read-only; migrations and restore tests ran locally. Production deployment was skipped.

Remote biner-qa-db is not exact-candidate schema evidence because its historical schema has drifted through migration 0041 and includes koin_topup_orders. The restored production snapshot clone is the exact 0028 baseline used for candidate migration and HTTP acceptance.

## 2. Workflow secret-scope security finding

The prior P1 job-scoped Cloudflare export token finding is remediated in the current candidate source:
- .github/workflows/biner-gate0-production-restore.yml places the token only on the read-only production export step.
- The restore job scope contains no Cloudflare token.
- tests/production-backup-restore-workflow.test.mjs includes the regression test 'production Cloudflare export credential is scoped only to the read-only export step'.
- Exact-head CI passed the regression suite.

An automated @codex review was requested for commit 55754515f74b20e40f7a10711cead51986a0aeb4. The Codex review bot returned FAILED because the account reached its code-review usage limit. No formal independent PR review exists: PR #170 reviews API returned an empty list. PR #170 remains Draft/open/unmerged.

## 3. Current production Worker and bindings

Cloudflare read-only control-plane inspection confirms:
- Worker biner version 89, version ID dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b, 100% traffic.
- D1 binding DB points to biner-db UUID 25ca82bc-ff0a-48ef-8a53-71cfa9832485.
- Active version metadata has no workers/commit_sha or repository commit annotation; deployed source commit remains BELUM DIKETAHUI.
- Secret binding names present: ADMIN_PASSWORD, ADMIN_USERNAME, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET. Owner username/password/bootstrap secret names are absent. Secret values were not read.

## 4. Production D1 SELECT-only findings

Fresh SQL reads against production confirm:
- Latest applied migration: 0028_winrate_multiplier_contract.sql.
- 24 application tables (verified from sqlite_master; D1 list metadata separately returned num_tables=0, inconsistent with the SQL inventory).
- 12 users: 1 Admin CLOSED, 11 Members CLOSED; 0 Owner.
- owner_guard rows 0; admin_user_assignments absent.
- sessions columns are token_hash, user_id, expires_at, created_at; sessions.auth_epoch is absent.
- koin_accounts 0; koin_ledger 0; koin_rounds 0; koin_policy_versions 0; koin_policy_audit 0; koin_policy_batches rows 0.
- Current stake trigger uses maximum 10,000,000 cents = 100,000.00 Koin; candidate migration 0032 changes the new-round maximum to 5,000,000 cents = 50,000.00 Koin.
- koin_policy_batches currently has only koin_policy_batches_no_delete; production INSERT/UPDATE retirement triggers are absent.
- koin_policy_versions and koin_rounds have existing triggers that block new BATCH_QUOTA policy/round inserts, but migration 0040 adds explicit INSERT/UPDATE/DELETE archive protection for the legacy batch table and update-path retirement protections.

Every production D1 query in this run was SELECT-only. D1 query metadata reported rows_written=0 and changed_db=false.

## 5. Live production API baseline

Cloudflare Browser Rendering content retrieval returned HTTP 200 for https://biner.my.id/api/config. The live JSON response reports:
- mode KOIN_PREVIEW; legacyFeatures DISABLED; realExecution false.
- Koin minimumPerRound 100; maximumPerRound 100000; closedLoop true; topUp DISABLED.
- rounds.enabled false.
- adminWinrate.global NOT_CONFIGURED; perUser AVAILABLE.
- payout total multiplier 1.85–1.95 including stake; adminConfigurable false.

This is direct live evidence that the deployed Worker still advertises the obsolete 100,000.00 Koin maximum and has no configured Global policy. It is not a production outage.

The first screenshot requests captured the pre-hydration spinner and were removed. Loaded screenshots are persisted at `docs/gate0/screenshots/run546-public-root-1440x900-loaded.svg` (SHA-256 `d1065507a335bd7cbdb30162d74efe4086e32eca3fbb3a8507c34235276585c6`) and `docs/gate0/screenshots/run546-public-root-390x844-loaded.svg` (SHA-256 `712802d1bd66156c9b067a8539125a9a678c51297ae392e60542111d36377b34`). They were captured after `.nx-public-landing` became visible with networkidle2 and a 1-second wait. The mobile screenshot was manually compared with Run 522 at the same viewport; no structural layout drift was observed, while ticker position and live values differ. Pixel/SSIM scoring remains open. Web retrieval of the domain returned an internal retrieval error, which is not an origin HTTP status.

## 6. Market provider rights recheck

Current official public provider documentation confirms:
- Twelve Data individual plans are for personal/internal use. Customer-facing external display requires a Venture or Enterprise business plan; redistribution requires Enterprise+ or a separate written agreement. No project entitlement or written agreement is evidenced.
- Kraken public market-data endpoints do not require an API key, but Kraken documentation says prior permission is required for certain non-personal commercial uses of public API data. No project permission is evidenced.
- Binance API Market Data Terms are dated 4 December 2026. Public dataset access is not blanket permission for commercial customer-facing display or redistribution; the current official FAQ states commercial customer display requires an enterprise licence. No project licence is evidenced.

Official references:
- https://twelvedata.com/pricing
- https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
- https://twelvedata.com/terms
- https://docs-legacy.kraken.com/api/docs/guides/global-intro/
- https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- https://github.com/binance/binance-public-data/blob/master/FAQ.md

Market Reference remains NO-GO: approved Member symbols/timeframes are not served by a live canonical feed, and external-display rights are unproven.

## 7. Gate 0 decision and change boundary

**Gate 0 remains NO-GO.** Critical blockers: production D1/Worker parity, Owner bootstrap and Owner secrets, auth_epoch and assignment schema, 50,000 Koin cap, batch-table retirement migration, public visual baseline, Market Reference feed/licensing, formal independent review, and production rollback/live acceptance.

During this run: public/auth source unchanged; production Worker unchanged; production D1 unchanged; no users/Owner/Admin provisioned; no balances, ledger, rounds or settlements changed; no secrets/bindings/domain changed. No production deployment occurred.

## 8. Root public route verification

Cloudflare Browser Rendering retrieved `https://biner.my.id/` with origin HTTP 200, title `Biner | BINER`, final URL unchanged. The current HTML meta description reads `BINER digital asset wallet and trading platform`, which may be inconsistent with the approved closed-loop non-cash Member contract. This is a public-content risk for owner review; no public/auth source was changed. The root 1440×900 screenshot artifact and SHA-256 are recorded in PUBLIC_BASELINE.md.


## 9. Additional Gate 0 security regression found and fixed

Source review of PR #170 found that `authSchemaCapabilities()` required migrations 0031/0032/0033 but did not require migration 0040, and the Koin API route allowed requests to proceed when the schema capability probe returned unknown. This left a fail-open path if the batch-retirement guard migration were missing or the schema probe failed.

Fixes on the existing candidate branch:
- `src/index.js`: require migration `0040_retire_batch_quota_write_paths.sql` (four required Koin contract migrations) and fail closed for Koin API requests when the schema probe is unknown or the required contract is incomplete. Commit `1e62c2d0a741ef106e970464cf3ce7c3dfa6cf9d`.
- `tests/auth-runtime.test.mjs`: add runtime regression for missing migration 0040 and unknown schema probe; deterministic token follow-up. Commits `0fe2722d6db643b2561bef024e568a9804999170` and `f50a20aafc181f10844f1b22b4c2cd753480fbff`.
- `docs/gate0/evidence/run468-restore-rehearsal.trigger`: retrigger exact production-snapshot restore for the latest candidate. Commit `221b91b947af33048e92f203ce20a1500ae6995f`.

Latest candidate head: `221b91b947af33048e92f203ce20a1500ae6995f`. CI run `52045808205`, G0-537 QA run `52045801688`, and restored-production-snapshot run `52045801684` are in progress. No PASS is claimed for this new patch until those workflows complete.


## Run 546 live /api/market response (2026-12-27T09:38:09+07:00)

Cloudflare Browser Rendering retrieved `https://biner.my.id/api/market` with HTTP 200. The live response reports source `Kraken`, `isLive=true`, `stale=false`, and `updatedAt=2026-12-27T02:38:09.536Z`. Current symbols are `PAXGUSDT`, `BTCUSDT`, `ETHUSDT`, `BNBUSDT`, `SOLUSDT`, `XRPUSDT`, and `USDT/USD`. This does not match the approved Member set `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`; PAXGUSDT is not canonical XAU/USD, EUR/USD is absent, and extra symbols are exposed. Timeframe mapping for 1m/5m/15m/30m/1H is not evidenced in this response. The Koin outcome engine source does not fetch market prices; Market Reference remains visual only in the reviewed Koin engine path. Feed/contract/licensing mismatch keeps Market Reference NO-GO.

Root page body text includes multi-asset wallet, exchange, Long/Short, and transaction language, consistent with the stale meta description; it remains frozen and unchanged.
