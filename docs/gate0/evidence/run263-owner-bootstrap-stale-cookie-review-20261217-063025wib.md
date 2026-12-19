# Run 263 — Owner bootstrap stale-cookie regression review

- Timestamp: 2026-12-17T06:30:25+07:00 (Asia/Jakarta).
- Active package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`; original package name `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`; SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- Package verification: ZIP CRC PASS; manifest payload 64/64 files match declared byte lengths and SHA-256.
- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch before this run: `audit/gate0-v11` at `6aa183ac995f1dcfde5939eaffb2ca5bb7439c2c`; 291 commits ahead / 0 behind main; 300 changed paths, all under `docs/`.
- Worker: `biner`, version 89 `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1: binding `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; production storage, APAC, 438,272 bytes.

## 1. Owner bootstrap/auth review

Eight source/security checks were performed against current main and PR #102 candidate:

1. **Owner session identity:** current main's `currentUser()` validates session and active user but does not bind Owner to `owner_guard`. PR #102 candidate adds exact singleton guard ownership and requires exactly one Owner identity.
2. **First Owner bootstrap:** current main's dispatcher routes `/api/owner/bootstrap` through `biner_owner_session`, while a first Owner necessarily has only a Member session. This makes the intended first-Owner bootstrap unreachable on current main.
3. **Stale Owner cookie edge case (new finding):** PR #102 initially selected the Owner cookie merely because the cookie name was present. A stale/invalid `biner_owner_session` could therefore shadow a valid `biner_session` and prevent first bootstrap. The candidate was corrected: it resolves the Owner cookie with `currentUser()` and selects it only when the resolved role is exactly `owner`; otherwise it falls back to the Member session.
4. **Atomic bootstrap:** candidate batches guard claim, role promotion, Owner session issuance, audit insertion, and Member-session removal. Session/audit inserts are conditional on the preceding statement's `changes()`; losing concurrent claims return conflict.
5. **CSRF:** candidate rejects mismatched Origin, cross-origin Fetch Metadata, and unsafe cookie-authenticated requests with neither exact Origin nor `Sec-Fetch-Site: same-origin`. Current main does not yet contain this guard.
6. **Login throttling:** candidate atomically admits IP + identifier keys before managed-Admin PBKDF2; successful login clears only the identity bucket, preserving the shared IP counter.
7. **Recovery and singleton:** candidate Owner login cannot create the first Owner outside Member bootstrap; Owner sessions require the singleton guard. Owner-wide session revocation is guard-bound and batched with audit.
8. **Release secret gate:** candidate checks required secret binding names before D1 migrations and Worker deployment. No secret values were read.

## 2. Candidate changes and exact validation status

PR #102: [Owner singleton, atomic bootstrap and CSRF](https://github.com/aryaandrayugabali01-hue/bin/pull/102)

- Source fix commit: `ce4de723c62d45b71b8dcca19021c8fdbca626c3`.
- Local-D1 integration regression commit: `f311e0d5ee8b0f6cd50ad49e8dcc724081c58267`. The test sends a valid Member cookie together with a stale Owner cookie during first bootstrap.
- Source-contract assertion update: `93e8ed04ccf2cfcbd720ef374a43a4676cf70e01`.
- Exact current PR head: `93e8ed04ccf2cfcbd720ef374a43a4676cf70e01`, based on current main `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Exact-head Actions #1474 / run `49932058969`: **PENDING at report time**. No pass is claimed.
- PR #102 remains OPEN, unmerged; review submissions: 0; review threads: 0. Independent human security review remains outstanding.

PR #103: [Atomic GLOBAL pause at round acceptance](https://github.com/aryaandrayugabali01-hue/bin/pull/103)

- Exact head `15400886ce14569811c31be8c398e7023e9f21c5`; Actions #1348 SUCCESS (348/348, no failures); PR remains draft/open/unmerged, with no independent review. This is candidate-only and is not deployed.

## 3. Production snapshot (SELECT-only)

Cloudflare API confirmed Worker version 89 at 100% traffic and the existing D1 UUID above. D1 schema inspection found 25 tables including `_cf_KV` and `d1_migrations`; latest applied migration is `0028_winrate_multiplier_contract.sql` (28 migrations total).

Aggregate counts only (no personal records returned):

| Item | Count/state |
|---|---:|
| Owner users / owner_guard rows | 0 / 0 |
| Admin / Member users | 1 / 3 |
| Legacy wallets | 18 |
| Koin accounts / ledger / rounds | 0 / 0 / 0 |
| Koin policy versions / batches / audit | 0 / 0 / 0 |
| Global policy control | one row; `is_paused=0` |

Production Worker secret binding names: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Required Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.

D1 query metadata for every statement: `rows_written=0`, `changed_db=false`. No DML, DDL, migration, export, restore, provisioning, or production deployment occurred.

## 4. Backup/restore evidence

Cloudflare's official D1 Time Travel documentation, updated 8 Dec 2026, states that Time Travel is always enabled and retention is up to 7 days on Workers Free or 30 days on Workers Paid; restore overwrites the database in place. The current account's plan/retention is **BELUM DIKETAHUI**. Existing production-snapshot-to-local-restore workflow remains manual-dispatch only and was not run. Source: https://developers.cloudflare.com/d1/reference/time-travel/

## 5. Decision and boundary

**Gate 0: NO-GO.** The stale-cookie issue has a candidate fix and regression test, but exact-head CI is pending and PR #102 has no independent review. Production Owner secret names are absent; Owner authority/custody is not assigned. Other critical blockers remain: public route/screenshot baseline is partial, production schema is behind the active package, BATCH_QUOTA and payout contract are unsupported in production, full account-isolation matrix and restore verification remain incomplete.

Public pages, auth pages on current main, production Worker, production D1, balances, ledger, rounds, settlements, users, sessions and secret values were not changed. The auth fix exists only on PR #102's non-production branch.


### Run 263 exact-head correction (2026-12-17T06:33:03+07:00)

- Static review of the new source-contract test found its regex had double-escaped whitespace tokens. Corrected the assertion to match JavaScript whitespace syntax; runtime source and integration scenario were unchanged.
- Test correction commit: `fd79c62cc097df8d47b1ba23a918e6bfe2f689cf`.
- PR #102 exact current head: `fd79c62cc097df8d47b1ba23a918e6bfe2f689cf`.
- Exact-head Actions #1480 / run `49932624587`: QUEUED at 2026-12-17T06:33:03+07:00. No pass is claimed. Prior run #1474 belongs to superseded head `93e8ed04ccf2cfcbd720ef374a43a4676cf70e01` and remains in progress.
- The integration test's initial Owner bootstrap now sends both a valid Member session cookie and a stale Owner cookie; the valid Member session must still bootstrap the singleton Owner. The same test file already exercises Owner credential rotation, recovery and session revocation on isolated Wrangler local D1.


### Run 263 validation progress — exact PR #102 head (2026-12-17T06:34:00+07:00)

- Current PR #102 head remains `fd79c62cc097df8d47b1ba23a918e6bfe2f689cf`; exact-head Actions #1480 / run `49932624587` is IN_PROGRESS.
- CI job `validate`: checkout, Node setup, runtime-change detection, source packaging, dependency install and full migration history against isolated local D1 all completed SUCCESS. `npm run check && npm test` is currently IN_PROGRESS; no final test result is claimed.
- Next task: `G0-RUN264-PR102-CI-1480-RESULT-AND-SECURITY-REVIEW` — retrieve the exact run result, fix any regression failures on the PR branch, and keep merge/deployment blocked until independent security review and Owner secret custody are resolved.


### Run 263 additional review — PR #103 pause race and PR #102 CSRF runtime coverage (2026-12-17T06:35:27+07:00)

**PR #103 pause race review**
- Reviewed exact head `15400886ce14569811c31be8c398e7023e9f21c5` and the `src/koin-engine.js` / D1 integration / unit-test patch.
- The round insert is now `INSERT ... SELECT ... WHERE EXISTS (SELECT 1 FROM koin_policy_control WHERE singleton_id=1 AND is_paused=0)`, so the GLOBAL pause check is evaluated in the same SQL statement as round acceptance. A missing control row fails closed; a paused row returns `KOIN_POLICY_PAUSED`.
- The local SQLite D1 integration test injects the pause after `resolvePolicy()` and immediately before the round INSERT, then verifies 503, unchanged available/reserved Koin, no persisted round and no ledger event. The unit test covers a PER_USER override while GLOBAL is paused.
- Exact-head Actions #1348 SUCCESS (348/348). No defect found in this patch review. PR #103 remains draft/open/unmerged and candidate-only; BATCH_QUOTA is not implemented by this change.

**PR #102 CSRF runtime coverage**
- Added runtime regression coverage for cross-origin Origin + Fetch Metadata, same-origin Origin paired with cross-site Fetch Metadata, and missing Origin + Fetch Metadata on a cookie-authenticated POST. Each case expects `403 CROSS_ORIGIN_FORBIDDEN` and verifies no session deletion or audit write.
- Test commit: `7390f5c539a491c852227a475b2b623372671511`; current PR #102 exact head is the same commit.
- Exact-head Actions #1484 / run `49933039320`: PENDING at report time. Previous #1480 is still in progress on superseded head `fd79c62cc097df8d47b1ba23a918e6bfe2f689cf`; no final pass is claimed.


### Run 263 final progress pointer (2026-12-17T06:36:10+07:00)

- PR #102 exact head `7390f5c539a491c852227a475b2b623372671511`; Actions #1484 / run `49933039320` IN_PROGRESS at the full D1 migration-history step. #1480 was cancelled after the branch advanced; no test pass is claimed for #1484 yet.
- PR #103 exact head `15400886ce14569811c31be8c398e7023e9f21c5`; atomic GLOBAL pause review found no defect; Actions #1348 SUCCESS (348/348), but PR remains draft/open/unmerged.
- Next exact task: `G0-RUN264-PR102-CI-1484-CLOSEOUT` — retrieve exact-head CI result, fix any failure on the candidate branch, then continue the unresolved Admin-Koin permission contract and public baseline evidence review. Gate 0 remains NO-GO.


## Run 263 — production schema drift and outcome-contract blockers (2026-12-17T06:38:31+07:00)

### Confirmed source/schema evidence

1. **Migration drift:** current main contains 30 migrations, while production D1 has only 28 applied through `0028_winrate_multiplier_contract.sql`. Unapplied migrations are `0029_seed_global_winrate_50.sql` and `0030_koin_canonical_market_reference_symbols.sql`. Migration 0029 creates the default Global 50.00% policy and audit event only if no Global policy exists; production currently has zero policy versions and zero policy-audit rows. Migration 0030 expands the `koin_rounds.symbol` CHECK to accept the four canonical visual-only symbols while retaining historical `.vxc` symbols.
2. **Symbol persistence mismatch:** main `src/koin-engine.js:205-215` accepts `BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD` and returns the input unchanged; `startRound` binds `input.symbol` unchanged at line 268. Production D1 at migration 0028 still allows only `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc` (migration 0027 line 7). Exact deployed Worker source mapping is BELUM DIKETAHUI; version 89 predates main commit `f7a23ff8dc5549f6980c213ff5fb69225a1ca797` by 1h23m36s and its metadata contains no Git SHA. If version 89 uses the current main handler, all four canonical round symbols are rejected by the production schema.
3. **Payout range mismatch:** current main `src/koin-engine.js:187-193` selects `winProfitPercent` from 85–95 and uses total multiplier 18,500–19,500 bp; migration 0028 lines 5-11, 60 and 102 enforces the same bounds. The active product contract requires factor 0.89–0.95 (89–95%) and total multiplier 18,900–19,500 bp. Values 85–88% are currently accepted by source and D1 but are outside the active contract. The BigInt calculation `(stake_cents * percent + 99) / 100` does implement ROUND_UP to one cent; the range is wrong.
4. **BATCH_QUOTA unavailable:** migration 0028 trigger `koin_policy_config_only_winrate` rejects GLOBAL policies unless mode is PROBABILITY and batch_size is null; it rejects PER_USER distribution_mode/batch_size fields. Trigger `koin_round_probability_only` rejects every non-PROBABILITY round and any batch_id/batch_position. Main `startRound` also hardcodes `'PROBABILITY'`. The schema's batch table/columns exist but production has zero batch rows; the required isolated GLOBAL/PER_USER BATCH_QUOTA behavior is not implemented.

### Local synthetic SQLite reproduction (no production writes)

Using the exact CHECK/trigger predicates read from production `sqlite_master` and migrations 0027/0028:

- `BTC/USDT` insert against the production symbol CHECK: REJECTED; historical `XAUUSD.vxc`: ACCEPTED.
- GLOBAL `BATCH_QUOTA` policy: REJECTED with `KOIN_GLOBAL_POLICY_WINRATE_ONLY`; GLOBAL PROBABILITY: ACCEPTED.
- BATCH_QUOTA round: REJECTED with `KOIN_ROUND_DISTRIBUTION_MODE_INVALID`; PROBABILITY: ACCEPTED.
- Payout values 85 and 88 pass the current 85–95 constraint, confirming the lower-bound mismatch.

Production D1 was queried only with SELECT. All metadata: `rows_written=0`, `changed_db=false`. No migration, DDL, DML, provisioning, round, settlement, or balance mutation was run. Exact source evidence: `src/koin-engine.js` lines 174-193, 200-215, 217-268; `migrations/0027_koin_payout_factor_range.sql` line 7; `migrations/0028_winrate_multiplier_contract.sql` lines 5-11, 24-64, 102; `migrations/0029_seed_global_winrate_50.sql`; `migrations/0030_koin_canonical_market_reference_symbols.sql`.

**Gate 0 remains NO-GO.** These findings are documented for acceptance planning only; functional round/outcome/schema work remains behind Gate 0 GO.
