# Run 593 — Owner/Admin/Global 50 exact-candidate QA and production parity

**Timestamp:** 2026-12-29T03:45:04+07:00 (Asia/Jakarta)  
**Authority package:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Original package name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** ZIP test PASS; 65 ZIP entries; manifest 64/64 PASS.

## 1. Repository and exact candidate

- Repository: `aryaandrayugabali01-hue/bin`.
- Main remains `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch pre-run HEAD: `05cbea06c21d118c084f4268f86f758fbb0799e2`.
- QA candidate branch: `qa/gate0-owner-auth-clean-main-20261224-run468`.
- Exact candidate HEAD for this run: `cff01d05321112c6669fe0df48776d34207cf23a`.
- The Run 593 candidate commit changes only `docs/gate0/evidence/run468-restore-rehearsal.trigger`; no runtime source, migration, public or auth component was changed by this trigger commit.
- PR #170 remains OPEN / DRAFT / UNMERGED, mergeable, with **0 formal reviews**. Independent reviewer approval is still outstanding.

## 2. Live production identity — read-only

- Worker `biner`: version 89, 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `https://biner.my.id`, custom domain enabled.
- Worker binding: `DB` → D1 `biner-db`.
- D1 UUID: `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; storage version `production`; 24 application tables; latest applied migration 0028.
- Current D1 Time Travel bookmark was retrieved through a read-only API request: `000003bc-00000000-0000514f-3df49538643ee8238eda06e39b5f9c6c`. No Time Travel restore was invoked. Account plan/retention window remains BELUM DIKETAHUI.
- Worker secret binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD` and `BINER_BOOTSTRAP_KEY` are absent. Secret values were never read.

## 3. Production D1 findings

All production D1 statements in this run were SELECT/PRAGMA only.

| Item | Observed production state |
|---|---:|
| Applied migration | 0028 |
| Owner rows | 0 |
| `owner_guard` rows | 0 |
| Admin ACTIVE | 0 |
| Admin CLOSED | 1 |
| Member ACTIVE | 4 |
| Member CLOSED | 11 |
| `admin_user_assignments` table | absent |
| `auth_epoch` on users/sessions | absent |
| Koin accounts | 0 |
| Koin ledger | 0 |
| Koin rounds | 0 |
| Koin policy versions/audit | 0 / 0 |
| Koin policy batches | 0 |

Additional schema parity blockers:

- Production round-symbol constraints still use historical `.vxc` symbols; canonical symbols from migration 0030 are not live.
- Production stake constraint remains 100.00–100,000.00 Koin; the approved 50,000.00 maximum is not live.
- Legacy `BATCH_QUOTA` remains permitted by table CHECK constraints. Production has an archive no-delete guard but lacks the migration 0033 batch INSERT/UPDATE retirement guards.
- Production has no active Admin actor, so migration 0031 cannot create the initial Global policy on the untouched snapshot.

Read-only D1 metadata: `rows_written=0`; `changed_db=false`.

## 4. Confirmed production Worker mismatch

The deployed v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`, `src/index.js` lines 344–377, still accepts `ADMIN_USERNAME` / `ADMIN_PASSWORD` (and the second legacy pair) and calls `ensureControlUser` to create an Admin identity during login. This does not satisfy the approved manual-Admin-provisioning-only contract.

The PR #170 candidate source commit `8ccf8b4d41fba21bc86197e6fb78c3286d29a887` removes that path: Admin login authenticates only an already managed Admin; Owner credentials are separate; only the authenticated Owner management endpoint creates Admins. Candidate `src/index.js` lines 561–603 and 1176–1213 show the role boundary and Owner-only creation path.

The production Worker has no Owner secret bindings, no Owner row and no active Admin. Candidate release preflight therefore remains blocked until the required Owner authentication mode is configured under approved release control.

## 5. Exact-candidate QA results

All three workflows below ran against exact candidate HEAD `cff01d05321112c6669fe0df48776d34207cf23a`.

### Biner CI #4782 — SUCCESS

- Run ID: `52380239333`.
- `npm run source:pack`: PASS.
- `npm run check`: PASS.
- `npm test`: 498 passed, 0 failed, 1 skipped.
- Production Worker deployment job: SKIPPED.

### Production snapshot restore #936 — SUCCESS

- Run ID: `52380228862`.
- Production D1 export was read-only and verified as exact migration 0028.
- Snapshot restored only to isolated local D1; candidate migrations applied through `0040_retire_batch_quota_write_paths.sql`.
- Restored-clone schema/integrity/foreign-key verifier: PASS.
- Exact candidate source/regression suite: 499 passed, 0 failed, 0 skipped.
- Ephemeral production snapshot SQL files and local Wrangler state were removed.
- The untouched restored snapshot correctly reports no active Admin actor and no Global policy before QA provisioning; this is expected for the production snapshot, not a restore failure.

### G0-537 Owner Direct Credential and Global 50 QA #33 — SUCCESS

- Run ID: `52380228891`.
- `npm run source:pack`, `npm run check`, `npm test`: PASS; 498 passed, 0 failed, 1 skipped.
- Direct Owner credential login on disposable local D1: PASS; bootstrap key not used in this direct-credential path.
- Owner singleton guard: PASS.
- Manual Owner-created Admin: PASS.
- Managed Admin login and Owner/Admin role separation: PASS.
- Initial Global Winrate: exactly 50.00% / 5000 bp, enabled, PROBABILITY.
- Global policy actor: created Admin, not Owner.
- Exactly one immutable Global policy audit event: PASS.
- QA used one disposable local D1 and local Worker only; no Cloudflare API, remote D1 or production deployment. Temporary QA state was removed.

### Restored production-clone integration evidence

The restore workflow enabled `BINER_RESTORED_D1_INTEGRATION=1`. These exact restored-clone tests passed:

- `Admin list, claim and status HTTP contracts isolate Admin A/B on restored production D1 clone` — PASS.
- `Owner bootstrap and recovery use real Wrangler Worker + isolated local D1 batch semantics` — PASS.
- `Concurrent Member Owner bootstrap claims exactly one singleton on isolated local D1` — PASS.
- `first Owner-created Admin seeds Global 50.00% after migration 0031 skipped without an active Admin` — PASS.
- The test also verifies Owner-created Admin A/B, Global policy actor=Admin, Global audit, Owner denied Admin Koin controls, Admin denied Owner management, and Admin–Member assignment isolation.
- Registration test confirms a new Member starts with zero initial Koin.

## 6. Backup / restore evidence

- Production snapshot export + isolated local restore is now verified on the exact candidate and full test suite.
- D1 Time Travel current-bookmark lookup also succeeded read-only.
- Cloudflare's official D1 documentation says Time Travel is always enabled for production D1, with retention of 7 days on Workers Free and 30 days on Workers Paid; restore overwrites the database in place. The account's plan is not established in this audit. No destructive Time Travel restore was performed.
- Official references: https://developers.cloudflare.com/d1/reference/time-travel/ (last updated 2026-12-08) and https://developers.cloudflare.com/api/d1/time-travel/methods/restore/.

## 7. Gate 0 decision after Run 593

**Overall: NO-GO.**

Closed or strengthened:
- Baseline identity refreshed.
- Public baseline remains PASS from Run 575/582 evidence: 48/48 captures, 28/28 HTTP checks, 24/24 exact visual pairs, plus 390×844 supplemental capture.
- Owner singleton bootstrap, direct Owner login, manual Admin provisioning, Global 50.00% PROBABILITY seed and audit are now proven on disposable local D1 and on a restored production snapshot clone.
- Exact-candidate CI, restore and Owner/Admin QA all PASS.

Still critical:
- Production remains Worker v89 / D1 migration 0028.
- Owner secret bindings are absent; Owner=0; active Admin=0; existing Admin is CLOSED.
- Production still has legacy Admin auto-provisioning from secret credentials, old `.vxc` symbols, 100,000.00 stake maximum, incomplete BATCH_QUOTA write retirement, no `auth_epoch` and no Admin–Member assignment table.
- PR #170 remains Draft/unmerged with zero formal independent reviews.
- Market source licensing/upstream display rights and exact per-symbol live-source mapping remain BELUM DIKETAHUI; Koin Market Reference integration remains incomplete.
- Full 9-artboard frontend/state coverage, API recovery mapping and exact Member disclosure acceptance remain incomplete.
- No production migration, secret change, provisioning or deployment is authorized by this evidence.

## 8. Production change boundary

During Run 593:
- Public/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1/schema/data: unchanged.
- Balances, ledger, rounds, settlements and users: unchanged.
- Production secrets/bindings/domain: unchanged.
- Only a QA trigger documentation file was committed to the existing candidate branch; audit evidence is written to the existing audit branch.
- No new repository, Worker, D1 database, domain or infrastructure was created.

## 9. Next exact task

`G0-594-PRODUCTION-PARITY-AND-RELEASE-PREFLIGHT-AUDIT-001`

Focus: produce a source-to-production parity matrix for the legacy v89 Admin provisioning path, Owner secret preflight, migrations 0030–0040, canonical symbols, 50,000.00 cap, batch retirement, auth_epoch and Admin–Member assignments; verify the schema-aware retained rollback target; continue Market Reference rights/source verification. Keep production read-only and PR #170 Draft until independent review and release gates are satisfied.

## 10. Run 593 Market Reference public-source follow-up

- Biquote Terms of Use last updated 30 September 2026 permits using/displaying/caching quotes in a product, but only to the extent Biquote can grant the rights; upstream terms may apply. Raw-feed redistribution/sublicensing and claims of official/guaranteed prices are prohibited. The free service has no SLA and may change sources/instruments without notice.
- Exact public symbols found: BTCUSDT and ETHUSDT (source field shown as `aggr`, upstream identity unknown); XAUUSD (current page source `arwenprime.com`); EURUSD (public API examples show changing source metadata, so current runtime source remains BELUM DIKETAHUI).
- Biquote documents REST tick/ OHLC, UTC timestamps, `marketState`, `stale`, `quoteAgeSeconds`, `lastQuoteAt`; strict stale returns 404 after five minutes; 429/503 retry headers; 15,000 REST req/min/IP; SignalR reconnect requires resubscribe and history backfill. Required 1m/5m/15m/30m/1h intervals are documented.
- Existing BINER `GET /api/market` is a separate Kraken/Binance/CoinGecko legacy snapshot. `getLiveTradeMarketData` uses PAXG/GOLD proxies and does not provide the Koin XAU/USD + EUR/USD contract. Koin Arena remains a quote/chart placeholder and has no chart-timeframe selector.
- Exact Member non-cash disclosure is present in the single preview/confirm sheet and asserted by `tests/member-koin-ui.test.mjs`; disclosure source/test acceptance is PASS.
- Market remains NO-GO because upstream display rights are not established for every current source, Biquote has no SLA, and Koin integration/freshness/fallback/timeframe UI are incomplete.
- Public references: https://api.biquote.io/terms.html (last updated 2026-09-30); https://api.biquote.io/docs/; symbol pages https://api.biquote.io/crypto/btcusdt, https://api.biquote.io/crypto/ethusdt, https://api.biquote.io/commodities/xauusd, https://api.biquote.io/forex/eurusd.
