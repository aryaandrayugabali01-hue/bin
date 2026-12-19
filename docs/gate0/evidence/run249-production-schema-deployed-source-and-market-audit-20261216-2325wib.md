# Run 249 — production schema, deployed-source and market contract audit

Timestamp: 2026-12-16T23:25:40+07:00 (Asia/Jakarta)  
Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (original name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`)  
SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## 1. Package integrity and authority

- Exact archive SHA-256 matched the required value.
- `unzip -t`: PASS.
- `MANIFEST.json`: all 64 payload files matched declared byte sizes and SHA-256 hashes (64/64; zero mismatches).
- Active README, Master Plan, final product decisions, 11 December revision notes, Admin Winrate specification, data/API contract, interaction flow, WBS and QA acceptance were checked. The README remains the highest product authority.
- The active package requires both `PROBABILITY` and `BATCH_QUOTA`; Global and each Per User batch scope are isolated. It requires random win-profit factor 0.89–0.95 in 0.01 steps, not winrate as payout factor. It does not define an initial Global winrate value or an explicit round stake min/max.

## 2. Repository, Worker and D1 identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Existing audit branch: `audit/gate0-v11`.
- Worker: `biner`; active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`; traffic 100%.
- Version created: `2026-12-15T04:30:15.055542Z`; deployment created: `2026-12-15T04:30:16.168586Z`.
- Domain: `https://biner.my.id`.
- Worker binding `DB` points to `biner-db`, D1 UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Active Worker version binding names observed (secret values not requested): `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`; D1 binding `DB`. Owner/bootstrap secret names are absent from v89.

## 3. Fresh production D1 SELECT snapshot

Query endpoint: D1 database query API; one SELECT statement only.

| Metric | Result |
|---|---:|
| Applied migrations | 28 |
| Latest migration | `0028_winrate_multiplier_contract.sql` |
| `owner_guard` rows | 0 |
| Users with role Owner | 0 |
| Koin accounts | 0 |
| Koin ledger rows | 0 |
| Koin rounds | 0 |
| Global policy versions | 0 |
| Per User policy versions | 0 |
| Policy batch rows | 0 |
| Legacy wallet rows | 18 |
| Legacy ledger rows | 0 |
| Notifications | 0 |

D1 query metadata: `rows_read=51`, `rows_written=0`, `changes=0`, `changed_db=false`, `size_after=438272`, served by primary APAC/HKG. A second SELECT inspected the active trigger definitions: `rows_read=128`, `rows_written=0`, `changes=0`, `changed_db=false`. No DDL, DML, migration, seed, provisioning, restore or production data change was executed.

### Actual active trigger constraints

- `koin_policy_config_only_winrate`: GLOBAL inserts require `distribution_mode='PROBABILITY'` and null batch size; PER_USER inserts require null distribution mode and null batch size. `BATCH_QUOTA` cannot be configured.
- `koin_round_probability_only`: every new round must be `PROBABILITY`, with null `batch_id` and `batch_position`. The snapshot trigger requires total multiplier bounds 18,500–19,500 basis points.
- `koin_round_validate_settlement`: a winning round requires `win_profit_percent BETWEEN 85 AND 95` and total multiplier 18,500–19,500 basis points. The active package requires win-profit factor 89–95% and total multiplier 18,900–19,500 basis points.
- `koin_round_validate_stake_bounds`: current production trigger enforces 100.00–100,000.00 Koin. The active package contains no explicit round min/max; this current bound is therefore `BELUM DIKETAHUI` as an approved product rule.

## 4. Deployed Worker source versus current main

Prior source-map provenance for v89 identifies build commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f`. Fresh GitHub blob comparison:

| Source | Deployed build commit blob | Current main blob | Identical |
|---|---|---|---|
| `src/index.js` | `10ba2752bc426e1678fba64361c849df13e9471e` | `10ba2752bc426e1678fba64361c849df13e9471e` | YES |
| `src/koin-engine.js` | `4affc928b4700af7db2c58a5f0486c3e5c7fb45f` | `a7f05d48dc95c113fa9651cf179af580cceb95d2` | NO |
| `src/market-data.js` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | `d6913319fcdf4268022f8ef6cee02b157f24fc43` | YES |

The deployed Koin engine is not the current main Koin engine. The deployed source accepts historical `.vxc` symbols; current main uses the four canonical symbol strings. Both source versions remain Probability-only and enforce 85–95% win-profit factor. This confirms a production source/main drift that must be resolved only after Gate 0 and QA acceptance.

Current main source references:
- `src/koin-engine.js:132-143`: policy resolution hardcodes `distributionMode: 'PROBABILITY'`.
- `src/koin-engine.js:187-198`: win-profit range is 85–95%; stake bounds are 100–100,000.
- `src/koin-engine.js:334-354`: Admin policy input rejects `distributionMode`, `mode`, and `batchSize`; mode is forced to Probability.
- `src/koin-engine.js:517-529`: Admin/Owner and Member role checks.
- `src/index.js:82-94`: `currentUser` derives the user from a hashed server session cookie.
- `src/index.js:593-596`: API requests resolve the session user before dispatching Koin handlers.
- `src/koin-engine.js:283-332`: Member policy/account/round/history/detail/ledger routes; queries scope account, round and ledger rows by `user.id`.

## 5. Unapplied migrations on main

- Main migration `0029_seed_global_winrate_50.sql` seeds a 50.00% Global policy and records it as an Admin policy event. The active package does not specify an initial Global target. The 50% value is therefore `BELUM DIKETAHUI` and the migration is not authorized by the active package.
- Main migration `0030_koin_canonical_market_reference_symbols.sql` adds the canonical reference symbols but retains a Probability-only trigger and 85–95% win-profit constraint. It does not implement Batch Quota or the active 89–95% payout contract.
- Production D1 remains at migration 0028. Migrations 0029/0030 were not applied.

## 6. Market Reference implementation audit

Current `src/market-data.js`:
- Ticker provider fallback order: Kraken → Binance → CoinGecko.
- Ticker bases: PAXG, BTC, ETH, BNB, SOL, XRP, plus USDT/USD display value.
- Candle symbols: PAXG, BTC, ETH, BNB, SOL, XRP, GOLD.
- Timeframes include 1m, 5m, 15m, 1H, plus 4H/1D/1W/1M.
- Ticker cache TTL: 5 seconds; maximum stale fallback: 60 seconds. Candle cache TTL: 5 seconds; stale cached candle fallback: up to 60 seconds.
- `GOLD`/PAXG is mapped to PAXGUSDT/PAXGUSD proxy. It is not verified as a true XAU/USD spot feed.
- `EUR/USD` is not present in the supported market symbols or provider mappings.
- The current market module has no evidence in this audit that all required BINER v1.1 references are displayed as visual-only data. The Koin engine selects outcome from server policy, not market-price movement; explicit UI/source separation still needs acceptance evidence.

## 7. Owner and release readiness

- Current main `currentUser` session query does not bind an Owner session to `owner_guard`. Production `owner_guard=0` and Owner count=0.
- PR #102 (`security/owner-guard-final-mainline-20261215`) remains OPEN, unmerged, exact head `ee168075587340bc12177e4d2d1bf82cc1a986b1`; review count 0; requested reviewers 0.
- Candidate PR #102 adds the owner singleton check in session resolution and a fail-closed Worker secret-name preflight before remote D1 migrations. Static inspection only; this is not an independent human security review.
- Production v89 lacks `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` secret binding names. No values were requested.
- GitHub Actions #1413 / run `49834605631` is SUCCESS: source pack PASS, isolated local D1 migration history PASS, `npm run check` PASS, `npm test` 380 total / 377 pass / 0 fail / 0 skipped / 3 TODO. Production deploy was SKIPPED. The three TODOs correspond to active-package gaps: Batch Quota, 89–95% payout contract, and stake-bound reconciliation.
- No local checkout was available in this runtime; `git clone` failed because github.com DNS was unavailable. No local npm test result is claimed.

## 8. Public baseline and limitations

- A verified current Home screenshot is persisted at `docs/gate0/evidence/public/run249-home-v89-390x844-20261216.jpeg.base64` with adjacent JSON metadata. Viewport 390×844 CSS px, DPR 1, mobile/touch, JPEG quality 60, viewport-only.
- Raw JPEG length 42,283 bytes; raw JPEG SHA-256 `652a45570a5b4c2c1adb026d2bced5777ea55a09cdbe41a7d98a4027882a1c74`; base64 evidence file SHA-256 `fd61b53b1fd76c87ba1e0d5c3fca9ea543a700f2fac4cfbecd7164ff81db2418`.
- Visual inspection shows the frozen public root page retains digital-asset, multi-asset wallet and Long/Short trading marketing. It was not modified; Member UI separation remains to be proven.
- A separate Browser Run Playwright GET-only smoke verified 20 routes/resources: 18×HTTP 200, `/sitemap.xml` HTTP 404, and retired invalid MOU URL HTTP 410. Root, legal, auth-shell, manifest, favicon final destination, robots, health/config/market API routes returned 200.
- Route evidence: `docs/gate0/evidence/public/run249-public-route-smoke-20261216.json`. Full 40-route/22-asset status evidence remains Run 229; Run 238 remains the numeric Home/Privacy/Terms pixel-diff reference.
- Run 249's viewport screenshot has not been numerically compared against the historical full-page reference. Admin/Owner visual comparison and a current full 40-route/22-asset refresh remain open. Public baseline remains PARTIAL.
- No public page, route, auth page, shared component, or production Worker was changed.

## 9. Gate 0 decision

**NO-GO.** Critical items remain: Owner bootstrap/guard and required secret readiness; independent human security review; BATCH_QUOTA support; payout range 0.89–0.95 and 1.89x–1.95x total; unresolved initial Global policy value; current stake-bound rule not defined by the active package; production Koin tables empty; market symbol/provider mismatch; full current 40-route/22-asset refresh and Admin/Owner visual comparison; production D1 restore and Worker rollback verification.

## 10. Change boundary

- Public pages/auth pages: unchanged.
- Production Worker/version/traffic: unchanged.
- Production D1 schema/data: unchanged.
- Balances, legacy wallets, Koin ledger, rounds, settlements, users, sessions: unchanged.
- Secret values and secret bindings: unchanged.
- All production D1 statements in this run were SELECT-only; `rows_written=0`, `changed_db=false`.

Next exact task: `G0-RUN250-OWNER-REVIEW-AND-OUTCOME-QA` — obtain a real independent security review through an authorized reviewer; continue isolated QA proof of the active BATCH_QUOTA and payout contract gaps; keep the unapproved 50% seed and undefined stake limits unresolved; then verify production-snapshot restore and Worker rollback procedures without mutating production.
