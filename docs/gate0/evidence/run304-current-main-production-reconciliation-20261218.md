# Run 304 — Active ZIP / main / production reconciliation

Audit timestamp: **2026-12-18T14:37:49Z (2026-12-18 21:37:49 Asia/Jakarta)**  
Mode: **read-only production inspection + non-production GitHub candidate regression**  
Decision: **GATE 0 NO-GO**

## 1. Authoritative package verification

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- Revision: final revision 11 December 2026.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — **MATCH**.
- ZIP archive test: **PASS**.
- `MANIFEST.json`: **64/64 file hashes PASS**.
- Root `README.md` remains the highest authority. No later PR description, branch note, previous memory, or repository addendum overrides it.

The active package explicitly requires `PROBABILITY` and `BATCH_QUOTA`, isolated by Global and each Per User scope. It defines win-profit factor `0.89–0.95` and total prize `1.89–1.95 × stake`. The active data contract explicitly leaves nominal minimum/maximum **BELUM DIKETAHUI**.

## 2. Current identity

| Resource | Verified value |
|---|---|
| Repository | `aryaandrayugabali01-hue/bin` |
| Main branch | `ab4c068338c2aa26f6c3dc43237b832b1d53afc3` |
| Audit branch | `audit/gate0-v11` |
| Worker | `biner`, active version 89 |
| Worker version ID | `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` |
| Active deployment ID | `f5623454-2c7c-451e-a0c2-fb59e28edff1` |
| Traffic | 100% on version 89 |
| Last deployment timestamp | `2026-12-15T04:30:16.168586Z` |
| D1 | `biner-db` |
| D1 UUID | `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |
| D1 binding | `DB` |

The deployed Worker version did not change during this run. No deployment was initiated.

## 3. Production D1 — SELECT-only snapshot

Applied migration history: **28 rows**, from `0001_initial.sql` through `0028_winrate_multiplier_contract.sql`. Migrations `0031`, `0032`, and `0033` exist on current main but are **not applied** to production.

Aggregate rows (no personal records selected):

| Table / aggregate | Count |
|---|---:|
| users | 5 |
| users by role: admin / user / owner | 1 / 4 / 0 |
| owner_guard | 0 |
| wallets (legacy) | 18 |
| legacy ledger | 0 |
| deposit_requests | 0 |
| withdrawal_requests | 0 |
| exchange_trades | 0 |
| auth_identities | 4 |
| user_notifications | 0 |
| audit_logs | 12 |
| koin_accounts | 0 |
| koin_ledger | 0 |
| koin_rounds | 0 |
| koin_policy_versions | 0 |
| koin_policy_audit | 0 |
| koin_policy_batches | 0 |
| koin_admin_operations | 0 |

All production queries used SQL `SELECT` only. Cloudflare D1 metadata for every query reported `rows_written=0`, `changes=0`, and `changed_db=false`.

### Production trigger contract

Read-only `sqlite_master` inspection confirms:

- `koin_policy_config_only_winrate` rejects Global policies other than `PROBABILITY` and rejects Per User batch fields.
- `koin_round_probability_only` rejects non-`PROBABILITY` rounds and any batch ID/position.
- `koin_round_validate_settlement` requires `win_profit_percent BETWEEN 85 AND 95` and total multiplier `18500–19500` basis points.
- `koin_round_validate_stake_bounds` allows 100.00–100,000.00 Koin.

These production constraints conflict with the active package's required `BATCH_QUOTA` and 0.89–0.95 win-profit factor. The active package does not authorize a 50,000 Koin maximum; the active data contract explicitly says the minimum/maximum are unknown.

## 4. Current main source — product-contract conflicts

Current main commit `ab4c068...` is merge PR #123. PR #123 disabled batch-policy writes and migration `0033_retire_batch_policy_writes.sql` rejects new batch policy/records. This is a direct contradiction of the active ZIP and is a **critical NO-GO**.

Additional unsupported assumptions in current main:

- Migration `0031_seed_global_winrate_50.sql` seeds Global Winrate at 50.00%. The active ZIP specifies Global as the default scope but does not specify its initial numeric value. Initial 50% is **BELUM DIKETAHUI**.
- Migration `0032_koin_max_stake_50000.sql` sets a 50,000.00 Koin maximum. The active data contract says nominal minimum/maximum are **BELUM DIKETAHUI**.
- `src/koin-engine.js` fixes round distribution to `PROBABILITY`, rejects batch fields, and uses win-profit percentage 85–95.
- `src/ui.js` currently displays total multiplier 1.85x–1.95x and hard-codes input bounds 100–50,000. The active package requires profit factor 0.89–0.95 (total 1.89x–1.95x); stake bounds remain unknown.
- Global/Per User policy versioning, effective time, audit, server-side policy resolution, idempotency, and immutable round snapshots exist in current source/schema, but batch isolation is retired and payout contract is wrong.

Relevant source:
- [Koin engine](https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/koin-engine.js#L217-L410)
- [Member UI](https://github.com/aryaandrayugabali01-hue/bin/blob/main/src/ui.js#L5079-L5135)
- [Migration 0031](https://github.com/aryaandrayugabali01-hue/bin/blob/main/migrations/0031_seed_global_winrate_50.sql)
- [Migration 0032](https://github.com/aryaandrayugabali01-hue/bin/blob/main/migrations/0032_koin_max_stake_50000.sql)
- [Migration 0033](https://github.com/aryaandrayugabali01-hue/bin/blob/main/migrations/0033_retire_batch_policy_writes.sql)
- [PR #123](https://github.com/aryaandrayugabali01-hue/bin/pull/123)

## 5. Frontend and legacy-scope findings

Current main has source functions for all nine Member artboards:

1. Beranda Gim — `memberKoinHomeView`
2. Arena Tantangan — `memberKoinArenaView`
3. Ronde Berjalan/detail — `memberKoinRoundDetailView`
4. Log Ronde — `memberKoinLogView`
5. Statistik & Performa — `memberKoinStatsView`
6. Tas Koin — `memberKoinBagView`
7. Profil & Keamanan — `memberKoinProfileView`
8. Notifikasi — `memberKoinNotificationsView` plus detail
9. Pusat Bantuan — `memberKoinHelpView`

Shared render/navigation owns Member route state and bottom navigation. The Arena preview and confirm are routed through the same `memberKoinModalHtml('preview') → memberKoinConfirmHtml(...)` function; no second confirmation modal is found in that path. Visual acceptance still requires current screenshots.

Top Up tab content is a disabled `Segera Hadir` placeholder and has no payment action. A dormant `koin-topup-detail` view remains in the route whitelist; it should be removed or redirected before final acceptance. It is not an active payment flow.

The legacy public privacy/terms copy still mentions wallet, deposit, withdrawal, asset exchange, and simulated trading. Those public pages are frozen by the owner's instruction and were not edited. Record this as a content-risk requiring separate approval, not as permission to change public pages.

## 6. API and ownership findings

Current Koin handlers include:

- Member: `GET /api/koin/policy`, `GET /api/koin/account`, `GET|POST /api/koin/rounds`, `GET /api/koin/rounds/:id`, `GET /api/koin/ledger`.
- Admin: `GET /api/admin/koin/overview`, `GET /api/admin/koin/policies`, `POST /api/admin/koin/policies/global`, `POST /api/admin/koin/policies/per-user`, `POST /api/admin/koin/pause`, `POST /api/admin/koin/accounts/:id/provision`, plus audit and legacy batch routes.

Member round/account/ledger queries use the authenticated server session's `user.id`; they do not accept a free client `user_id` for ownership. Per User policy accepts a target identifier from the admin request but validates it against an active, verified Member. The current admin policy writer rejects `distributionMode` and `batchSize`, so it cannot implement the ZIP's `BATCH_QUOTA`.

Legacy wallet, deposit, withdrawal, exchange, Dipay, and trading mutation routes return `410 LEGACY_FEATURE_DISABLED` in current main. Legacy database tables remain.

## 7. Owner bootstrap / account isolation

Production has zero Owner users and zero `owner_guard` rows. Deployed Worker v89 has no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding names. The current source expects those names for Owner credentials/bootstrap.

PR #102 contains candidate singleton-guard, atomic bootstrap, session, CSRF, and rate-limit fixes, but remains open/unmerged. Its last recorded exact-head validation passed 369 tests with 3 TODO on 16 December; it has not been deployed and its base SHA `f7a23ff8...` predates current main `ab4c068...`. No independent review is recorded. Production A/B Koin isolation cannot be demonstrated because Koin accounts, ledger, and rounds are empty.

## 8. Market Reference

Main has no live Koin Market Reference feed; the Arena shows unavailable placeholder data. PR #124 is a non-production Twelve Data candidate for the four required symbols. Its interval set was corrected to exactly 1m/5m/15m/30m/1H. The candidate is not merged.

Latest observed PR #124 head: `b13c9730a6dc6b648d4ea7bdcf02e87478422379`; latest exact-head Actions run `50317302803` was queued at 2026-12-18T14:37:37Z.

Unresolved market items:

- `TWELVE_DATA_API_KEY` is absent from Worker v89 bindings.
- Provider plan entitlement for XAU/USD and commercial/external display rights are unverified.
- Source-candle freshness threshold is not defined in the active ZIP and the candidate does not validate the age of the latest candle before marking a fresh response `stale:false`.
- Provider HTTP 429 is mapped to generic 503; Retry-After/backoff is not preserved.
- Cache and stale fallback are in-memory per isolate.

## 9. Public baseline / screenshot limitation

Source-level public routes are `/`, `/index.html`, `/privacy`, `/privacy-policy`, `/terms`, and `/terms-of-service`, plus static `/manifest.webmanifest`, `/favicon.svg`, and referenced brand assets. Source returns HTTP 200 for legal pages, but live HTTP status was not verified.

Direct `curl` probes could not resolve `biner.my.id`; web page open also failed. Cloudflare Browser Rendering screenshot API returned HTTP 429 / error 2001 and instructed waiting 33,967 seconds before retry. No current v89 screenshot was captured. Earlier screenshots from Worker v65 are not a valid same-version comparison.

## 10. QA / release

- Main Actions run `50314587192`: **SUCCESS**. Source packing, isolated local D1 full migration history, `npm run check`, and `npm test` passed. Deployment job **SKIPPED**.
- PR #124 latest exact-head CI: queued at run `50317302803`; not yet accepted.
- PR #102 remains open and unreviewed; no production deployment.
- No production Worker, D1, secret, user, balance, ledger, round, settlement, or public-page change occurred.

## 11. Gate 0 decision

**NO-GO.** Critical blockers remain: active ZIP vs main outcome/payout/migration conflict; Owner bootstrap not live; production account isolation has no Koin data; market feed not configured and freshness unresolved; public HTTP/screenshot baseline incomplete; rollback/restore proof remains local-only. No round/outcome/ledger/provisioning/schema change or production deployment is authorized by this run.

## 12. Next exact tasks

1. Sync/reconcile PR #102 with current main in a non-production branch, rerun exact-head CI, reproduce Owner singleton bootstrap and concurrency on isolated local D1, and obtain independent security review. Do not provision production Owner.
2. Keep PR #124 non-production until exact-head CI passes and source-candle freshness, provider 429, API-key plan access, and display rights are evidenced.
3. Resume public baseline after the Browser Rendering rate-limit window; capture the same 390×844 viewport and HTTP smoke results for all public routes.
4. Reconcile migrations 0031–0033 against the active ZIP before any migration plan. The 50% seed and 50,000 Koin cap are not authorized by the ZIP; BATCH_QUOTA retirement is directly incompatible.


### Follow-up — PR #124 exact-head refresh (2026-12-18T14:40:47Z)

PR #124 remains OPEN/unmerged. Its branch advanced again to `c8590504beacd19513e154636f495f72f6118543`; exact-head Actions run `50317770095` is IN_PROGRESS. The PR body now states that CI must be checked against the current head after each branch update. No production change or deployment occurred.

### Follow-up — official Twelve Data contract check (2026-12-18T14:42:29Z)

Official documentation confirms: `time_series` supports 1min/5min/15min/30min/1h, costs 1 API credit per symbol, and is listed Basic+; the recommended credential transport is `Authorization: apikey ...`. The `XAU/USD` commodity and `EUR/USD` forex pairs are documented. The public crypto catalog example is `BTC/USD`; exact `BTC/USDT` and `ETH/USDT` were not found in the catalog documentation, so those two required symbols and exchange mapping remain **BELUM DIKETAHUI** pending authenticated symbol search.

The Basic plan has an 800-credit/day cap. Candidate 15-second refresh of four symbols consumes approximately 23,040 credits/day per continuously active isolate (4 symbols × 4 refreshes/min × 60 × 24), so the actual provider plan/quota must be verified or refresh/cache design changed. Twelve Data's `datetime` is the candle-open time; source-candle age threshold is not defined by the active ZIP and remains unresolved. The candidate maps upstream 429 to generic 503 without preserving Retry-After/backoff.

Official sources: [time_series](https://twelvedata.com/docs/market-data/time-series), [authentication and rate limits](https://twelvedata.com/docs/introduction/quickstart), [commodities](https://twelvedata.com/docs/asset-catalogs/commodities-list), [crypto catalog](https://twelvedata.com/docs/asset-catalogs/cryptocurrencies-list).

### Follow-up — PR #124 latest head and provider quota (2026-12-18T14:42:29Z)

PR #124 remains OPEN/unmerged. The branch advanced to `fa7796616aecdbe5d4252c83bd6f96ecf6b4263b`; exact-head Actions run `50318206069` is PENDING. Official Twelve Data docs confirm header auth, 1 credit per symbol, Basic 800/day, and documented XAU/USD/EUR/USD catalogs; exact BTC/USDT and ETH/USDT were not found in the public catalog. Four symbols refreshed every 15 seconds would consume approximately 23,040 credits/day per continuously active isolate, above the Basic daily cap. Exact crypto pair support, plan quota, source freshness threshold, and 429 retry behavior remain open.

### Follow-up — PR #124 current exact-head status (2026-12-18T14:43:40Z)

The candidate branch retains the five allowed intervals exactly, restores `koinLastResult:null`, includes the non-outcome disclosure, and includes an interval regression test. Current PR #124 head is `fa7796616aecdbe5d4252c83bd6f96ecf6b4263b`; exact-head Actions run `50318206069` is IN_PROGRESS. PR remains OPEN/unmerged; no production changes.