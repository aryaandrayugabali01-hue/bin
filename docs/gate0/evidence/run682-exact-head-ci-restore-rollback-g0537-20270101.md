# Run 682 — exact-head CI, restore, v89 rollback and G0-537 QA on `arena/02e8dc21-bin`

**Date:** 2027-01-01 (WIB)
**Candidate:** `c89fad0` (arena/02e8dc21-bin, PR #176) — merge of PR #166 v1.1
(Top Up QRIS Dipay, 12-symbol Market Master, chart timeframes M1/M5/M15/M30/H1/H4)
on top of the Gate-0 hardening consolidation, authority aligned to the
2027-01-01 owner ruling.

All runs below are on **one exact head** `c89fad0` (`c89fad0f…`):

| Check | Run | Result |
|---|---|---|
| Biner CI (validate: source pack, `npm run check`, full suite) | `53096327966` | SUCCESS |
| BINER Gate 0 Production Snapshot Restore (export → verify 0028 → restore → migrations 0031–0041 → verify → full suite) | `53096382504` | SUCCESS |
| BINER v89 Artifact Rollback After Migration 0041 | `53096379975` | SUCCESS |
| G0-537 Owner Direct Credential and Global 50 QA Acceptance (isolated local D1) | `53096384890` | SUCCESS |
| BINER Market Reference Live QA (live quote/FX/M15 OHLC evidence) | `53066024` @ `3f0cdb77` | SUCCESS |
| BINER Public Visual Baseline | `53088578919` @ `3f0cdb77` | SUCCESS |

Local evidence on the same tree: `CI=true npm test` = 600 tests / 599 pass / 0 fail / 1 skip
(the single skip is the restored-production-snapshot integration test, which only runs in CI
with `BINER_RESTORED_D1_INTEGRATION=1` and passed there in run `53096382504`).
`G0-537-OWNER-DIRECT-CREDENTIAL-AND-GLOBAL-50-DEFAULT-QA-ACCEPTANCE: PASS`
(`QA_MIGRATION_HEAD: 0041_koin_topup_qris.sql`, 38 migrations).

## Defects fixed to get here
1. `.github/workflows/biner-v89-artifact-rollback.yml` passed `BINER_PRODUCTION_D1_SNAPSHOT_SQL`
   to `scripts/verify-production-0028-snapshot.mjs`, which reads `BINER_PRODUCTION_D1_SNAPSHOT`.
   The v89 rollback rehearsal therefore always failed at the 0028 snapshot verification step.
2. `scripts/run-g0-537-qa-acceptance.mjs` asserted the candidate migration head was 0040 and
   that `koin_topup_orders` must be absent (pre-v1.1 authority). Updated to 0041 / table present.
3. `scripts/verify-restored-production-d1.mjs` and its fixtures still expected the retired
   four-symbol round schema; updated to check the canonical 12 symbols and require 0041.
4. `tests/admin-assignment-restored-d1-http.integration.test.mjs` (restored-D1 integration) still
   created rounds with `BTC/USDT`/`ETH/USDT` and `durationSeconds: 300`, which v1.1 rejects
   (12-symbol catalogue, 5m fails closed `MARKET_RESOLUTION_NOT_READY`). Ported to `BTCUSD`/`ETHUSD`
   with 60s. This was the step-9 failure of the production snapshot restore workflow.
5. `src/index.js`: added `GET /api/ready` reporting schema capabilities (`koin_tables`,
   `topup_schema`, `admin_assignment_schema`, `owner_guard_schema`, `auth_epoch_schema`)
   separately from liveness (`/api/health`), with a runtime test.

## What this does NOT establish
- No production Worker, D1, secret, binding, account, balance, ledger, round or deployment change
  was made. All restore/migration/QA work ran on isolated local D1.
- Owner custody in production (Owner row, `owner_guard`, Owner secrets), production D1 parity
  (still migration `0028`, stake cap 100,000, no `auth_epoch`, no `admin_user_assignments`,
  no `koin_topup_orders`), protected `production` environment, independent reviewer,
  live Dipay credentials/merchant limits and twelve-symbol feed acceptance remain **BELUM DIKETAHUI / OPEN**.
- Gate 0 overall remains **NO-GO**; `BINER_FULL_STACK_PRODUCTION_READY = NO-GO`.

## Addendum — runs on `c89fad0` and `8a1c7f76`
- BINER Public Visual Baseline run `53097304599` @ `c89fad0`: SUCCESS.
- BINER Market Reference Live QA run `53097306855` @ `c89fad0`: SUCCESS (live quote/FX/M15 OHLC evidence artifact uploaded).
- Biner CI run `53097343092` @ `8a1c7f76` (docs/blockers update): SUCCESS.

## Remaining Gate 0 gates that cannot be closed from a sandbox
- **G0-3/G0-11** independent security review and protected `production` environment: no independent
  reviewer exists and GitHub returns 403 for branch-protection/environment reads here — **BELUM DIKETAHUI**.
- **G0-4/G0-8** production parity and Owner custody: production still D1 `0028`, Owner=0, `owner_guard`=0,
  no Owner secret bindings, no `koin_topup_orders`; executing those requires Cloudflare credentials and an
  owner decision (**OPEN**).
- **G0-6/G0-12** twelve-symbol provider acceptance and post-deploy smoke: no accepted provider mapping and
  no deployment yet (**OPEN**; code + offline evidence only).
- **G0-14** exact-SHA release manifest: not yet produced (**OPEN**).

## Final head verification — `f8df9c7` (2027-01-01)
| Check | Run | Result |
|---|---|---|
| Biner CI | `53098338362` | SUCCESS |
| BINER Gate 0 Production Snapshot Restore | `53099265658` | SUCCESS |
| BINER v89 Artifact Rollback After Migration 0041 | `53099268868` | SUCCESS |
| G0-537 Owner Direct Credential and Global 50 QA Acceptance | `53099271677` | SUCCESS |

`scripts/generate-release-manifest.mjs` added (G0-14 prep): prints `GATE0: NO-GO` and emits a
`biner-release-manifest/v1` exact-SHA SHA-256 manifest; covered by `tests/release-manifest.test.mjs`.
The manifest itself is still unsigned and not attached to an approved release (B-13 OPEN).
