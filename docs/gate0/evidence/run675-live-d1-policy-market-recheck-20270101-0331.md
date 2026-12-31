# Run 675 — live D1, policy, market and CI recheck

- Run timestamp: 2027-01-01T03:31:13+07:00 (Asia/Jakarta).
- Authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- Expected SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP verification: SHA-256 matched; archive CRC test PASS; 65 entries. Root README path inside the archive is `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`. The 19 December BOS override and 15 December amendment remain controlling for their exact scopes.

## Repository and release identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current `main`: `ebcc6e2c430c268e30fb44556391907f58cd8e6b` (2026-12-30T13:10:05Z).
- Existing audit branch `audit/gate0-v11`: `6ec771d7ec8a8e112f986e86b067275b8770c05a` at the start of this run; PR #60 remains Draft.
- PR #127 is merged and contains the 15/19 December product-contract reconciliation.
- PR #170 remains Draft/unmerged at `f27ce70fe7a79b5126e4912f65871a9e920fff62`; PR #175 remains Draft/unmerged at `b09962dce1d34280b48cc515e50d8fed7310fb2a`.
- Active Worker remains `biner` v89 / 100% traffic; version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`. Domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare read-only metadata: D1 schema version `production`, 24 tables, 446,464 bytes.

## Production D1 read-only evidence

Applied migration history ends at `0028_winrate_multiplier_contract.sql`. The next seven rows are 0028, 0027, 0026, 0025, 0024, 0023, 0022 and 0021. Migrations 0031/0032/0033 and candidate auth/assignment migrations are not applied in production.

Aggregate-only role/status result:
- `admin / CLOSED`: 1.
- `user / ACTIVE`: 5.
- `user / CLOSED`: 11.
- Owner rows: 0; `owner_guard` rows: 0.
- `admin_user_assignments` table: absent.
- `auth_epoch` columns: absent from `users` and `sessions`.

Koin table counts:
- `koin_accounts`: 0.
- `koin_ledger`: 0.
- `koin_rounds`: 0.
- `koin_policy_versions`: 0.
- `koin_policy_audit`: 0.
- `koin_policy_batches`: 0.
- `koin_policy_control` and `system_control` each contain one unpaused control row.

Trigger inspection:
- `koin_round_validate_stake_bounds` still permits up to 10,000,000 cents = 100,000.00 Koin; the approved 50,000.00 cap is not live.
- `koin_policy_batches_no_delete` is present, but INSERT/UPDATE retirement guards are absent.
- `koin_policy_config_only_winrate` rejects invalid new policy INSERTs.
- `koin_round_probability_only` rejects new non-PROBABILITY/batch-linked round INSERTs.
- The D1 query API returned `rows_written=0` and `changed_db=false` for all statements. All SQL was SELECT/PRAGMA only.

## Outcome and policy source finding

- Main `src/koin-engine.js` blob: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`.
- Current-main `resolvePolicy()` checks GLOBAL enabled/expiry but does not validate `distribution_mode` or `batch_size`; it then emits `distributionMode: 'PROBABILITY'` and `batchSize: null`. A historical enabled GLOBAL `BATCH_QUOTA` row is therefore silently reinterpreted for new rounds.
- PR #175 adds a fail-closed guard returning `GLOBAL_POLICY_MODE_RETIRED` when GLOBAL is not PROBABILITY or carries a batch size, plus regression coverage for both cases. It remains unmerged and has no independent review.
- Local isolated Node regression harness: 5/5 PASS, covering current-main reproduction, candidate rejection, invalid PROBABILITY+batch-size rejection, valid Per User override and GLOBAL pause precedence. This is supplemental logic-level evidence, not a full repository test or Worker/D1 integration run.

## Market Reference source and licensing

- Main `src/market-data.js` blob: `bc918d5466e2a308682e8bd54561ed3f8d0c2357`. It falls back Kraken → Binance → CoinGecko and returns 24-hour ticker data for PAXG, BTC, ETH, BNB, SOL and XRP. Cache TTL is 5 seconds; maximum stale cache age is 60 seconds. It does not implement the required BTC/USDT, ETH/USDT, XAU/USD, EUR/USD mapping or the 1m/5m/15m/30m/1H timeframes.
- Main `src/ui.js` blob: `42ff35cb316b221f7deb80b0598f4f821d11be34`. Member Koin Home says the feed is not connected; Arena shows placeholder quotes and a missing chart. Authenticated Member refresh skips `/api/market`; the public legacy endpoint exists in `src/index.js` but is not wired into Member Koin. Round durations (15s/30s/45s/60s/5m) are not Market Reference timeframes.
- Current source keeps market prices out of the Koin outcome engine. The visual-only separation is present; the required Member feed and failure-state acceptance are not.
- Provider terms rechecked 2027-01-01:
  - Twelve Data terms/pricing: external display requires a qualifying business tier and exchange licensing; redistribution requires a separate agreement. Actual BINER entitlement is BELUM DIKETAHUI.
  - Binance Public Data terms: datasets are CC BY-NC-SA 4.0 for permitted non-commercial use; commercial use requires a separate written enterprise data licence.
  - CoinGecko API terms prohibit using the API for or to promote gambling; whether this closed-loop non-cash game is within that term is BELUM DIKETAHUI and no written provider determination is present.
  - Kraken API documentation requires prior permission for certain non-personal commercial uses of publicly accessible market data.
- No provider entitlement, exchange grant or executed agreement was found in the project evidence. Market acceptance remains FAIL / BELUM DIKETAHUI.

## Exact-head QA reruns

- Main CI `52756784966` remains SUCCESS on main: 419/419 tests, deploy skipped. This is not candidate acceptance.
- PR #175 Biner CI `53009304401`, attempt 5, validate job `164217573593`: failure before runner assignment; `runner_id=0`, empty runner name, `steps=[]`; log retrieval 404 BlobNotFound.
- PR #170 Biner CI `53025600238`, attempt 2, validate job `164217580120`: same pre-runner failure; deploy job skipped.
- PR #170 G0-537 Owner/Admin QA `53025596966`, attempt 2, job `164217587206`: same pre-runner failure; no regression or isolated QA step ran.
- PR #170 production-snapshot restore `53025596904`, attempt 2, job `164217594203`: same pre-runner failure; no production snapshot export or local restore ran.
- GitHub Status currently reports All Systems Operational and records the runner-start incident as resolved at 2026-12-31 00:19 UTC. The later exact-head attempts still fail before a runner is assigned; repository-specific cause remains BELUM DIKETAHUI.

## Gate 0 boundary and next work

- Gate 0 remains **NO-GO**. Critical blockers: Owner custody/first-Admin and Admin assignment; production migration parity; the 50,000 cap and full batch retirement guards; exact-head candidate CI and isolated restore/rollback; independent security review; public same-viewport visual comparison; Market Reference feed/provider rights; full Member/Admin acceptance.
- No production Worker, D1, binding, secret, user, balance, ledger, round, settlement, public page or auth page was changed. No production migration or deployment occurred.
- Next exact item: continue Gate 0 evidence work by resolving the pre-runner CI dispatch failure and verifying candidate restore/rollback on an isolated D1 snapshot; keep the decision NO-GO until exact-head evidence exists.


## Run 675 addendum — complete Koin schema and ledger mechanics

### Live schema inventory

The D1 catalogue contains 24 application tables plus Cloudflare's `_cf_KV` system table:
`audit_logs`, `auth_attempts`, `auth_identities`, `d1_migrations`, `deposit_requests`, `exchange_trades`, `idempotency_requests`, `invite_codes`, `koin_accounts`, `koin_admin_operations`, `koin_ledger`, `koin_policy_audit`, `koin_policy_batches`, `koin_policy_control`, `koin_policy_versions`, `koin_rounds`, `ledger`, `owner_guard`, `sessions`, `system_control`, `user_notifications`, `users`, `wallets`, `withdrawal_requests`.

The full applied migration history is 0001–0028. The active Koin schema was introduced in 0023; 0024/0025 remove older trading/MOU contracts; 0026 sets the original stake limits; 0027 records the legacy payout range; 0028 separates win-profit percent from Admin Winrate and adds the probability/payout-snapshot guards. 0029–0033 are present in main but not applied to production.

### Actual Koin schema and ledger mechanics

- `koin_accounts`: one row per user, integer `available_cents` and `reserved_cents`; `accountSummary()` reads these materialized fields directly. One Koin is represented internally as 100 cents; this is an internal decimal scale, not an IDR or cash exchange rate.
- `koin_ledger`: append-only event journal with available/reserved deltas and after-balance snapshots, reference type/id, actor and unique per-user idempotency key. UPDATE and DELETE are blocked by triggers.
- `koin_admin_operations`: append-only PROVISION operation, unique per actor/idempotency key. Its AFTER INSERT trigger creates/increments the Koin account and writes the PROVISION ledger event in the same D1 statement.
- `koin_rounds`: one record per round, unique per user/idempotency key; status is RUNNING or SETTLED; planned and terminal outcome are constrained to MENANG/KALAH; policy snapshot and effective policy versions are stored on the row. There is no separate Koin position or reservation table; `reserved_cents` is the account reservation.
- `koin_policy_versions` and `koin_policy_audit` store policy versions and audit events; versions/audit are immutable by triggers. `koin_policy_batches` is a legacy compatibility table with quota fields, currently empty.
- Legacy `wallets`, `ledger`, `deposit_requests`, `withdrawal_requests` and `exchange_trades` remain in the database but are separate legacy systems; the Koin engine reads/writes its dedicated `koin_accounts` and `koin_ledger` tables.

### Transaction and recovery source evidence

- Round creation is a single `INSERT INTO koin_rounds` guarded by account availability and the global pause row. The AFTER INSERT trigger moves stake from available to reserved and appends `ROUND_RESERVED`; both changes are atomic with the round insert.
- Settlement uses a conditional `UPDATE ... WHERE status='RUNNING' AND ends_at<=?`. The BEFORE UPDATE trigger checks the immutable round snapshot, due time, reserved balance, MENANG/KALAH-only result and payout arithmetic. The AFTER UPDATE trigger releases the reservation, credits total payout only on MENANG, and appends one settlement ledger event. The state transition is the concurrency guard.
- The server applies the approved 85–95% profit component with integer-cent ceiling arithmetic. On MENANG the total payout includes stake plus profit; on KALAH the entire reserved stake is consumed.
- GET account/round/history/ledger paths call `settleDueRounds()` and then read persisted server records. The Worker scheduled handler also invokes settlement and logs caught errors. This is source-level recovery evidence; end-to-end disconnect/restart/reconciliation and rollback acceptance remain unverified.
- No Koin account, ledger, round, policy or batch rows exist in production, so no live transaction or balance reconciliation has yet been exercised.

### Migration parity details

- 0029 is a no-op placeholder and expects an authorized Admin to create the first Global policy.
- 0030 adds the four canonical visual-reference symbols while retaining historical `.vxc` symbols.
- 0031 seeds Global Winrate 50.00% only when an ACTIVE Admin/Owner exists to be recorded as actor. Current production has zero ACTIVE Admin/Owner, so applying 0031 before Owner/Admin custody is established would create no seed row.
- 0032 changes the new-round cap from 100,000.00 to 50,000.00 Koin.
- 0033 adds INSERT and UPDATE guards for retired batch policy writes.
- Production remains at 0028, so the live symbol CHECK still contains only the historical `.vxc` set, the live stake trigger still permits 100,000.00 Koin, and batch INSERT/UPDATE retirement guards are absent.

Source references: `migrations/0023_koin_engine.sql` blob `8ace4e53db8fc6f2f80215a4523d75e0e5935fe6`; `migrations/0029_global_winrate_requires_explicit_admin_configuration.sql` blob `0e2e27e6b2286e9a8144681a4f19d60351d77468`; `migrations/0030_koin_canonical_market_reference_symbols.sql` blob `51fbf26192e2f14c321256c55307ba8fad6dff40`; `migrations/0031_seed_global_winrate_50.sql` blob `1b90497a6dbceb30b165dcfdbae07f0a4853d75d`; `migrations/0032_koin_max_stake_50000.sql` blob `af3bfd614b092669232414fd8494529bc5fd0e62`; `migrations/0033_retire_batch_policy_writes.sql` blob `097ccc326ecb3ed96bf34c2af5071fc47ea4dac7`. The live D1 reads remained SELECT/PRAGMA only (`rows_written=0`, `changed_db=false`).


## Run 675 addendum — provider terms and session/API verification

### Provider terms (official pages checked 2027-01-01)

- Twelve Data Terms of Use, clauses 2.2–2.4: external display/redistribution is allowed only when the subscription tier, Redistribution Rights Add-On or separate written agreement expressly permits it; third-party exchange agreements/fees may also apply. The Business Pricing page says business tiers are licensed for commercial display, subject to exchange licensing, and non-US price data needs additional approval. Sources: https://twelvedata.com/terms and https://twelvedata.com/pricing-business.
- Binance API Market Data Terms, last updated 4 December 2026: CC BY-NC-SA 4.0 applies to the datasets; commercial licensing is excluded and requires a separate written enterprise data licence. Source: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf.
- CoinGecko API Terms, latest version 5 September 2025, clause 2.2(2): prohibits use of the API for or to promote gambling. Whether the closed-loop non-cash BINER game is within that clause is BELUM DIKETAHUI; no written provider determination is in project evidence. Source: https://www.coingecko.com/en/api_terms.
- Kraken API documentation states prior permission is required for certain non-personal commercial uses of publicly accessible endpoint data, including market data; it gives marketdata@kraken.com as the contact. Source: https://docs-legacy.kraken.com/api/docs/guides/global-intro/.

### Session and API source verification

- `src/index.js` blob `d44b03c4647336718de6e3e606899743bdec4a81`: `currentUser()` hashes the cookie token and joins `sessions` to `users`; Owner sessions additionally require the singleton `owner_guard` match and exactly one Owner role. `requireKoinAdminUser()` checks the Admin session and then the Owner session.
- Active Worker settings show only ADMIN_USERNAME, ADMIN_PASSWORD, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET and D1 binding DB; no OWNER_USERNAME, OWNER_PASSWORD or BINER_BOOTSTRAP_KEY secret/variable. The Owner bootstrap endpoint in current main requires BINER_BOOTSTRAP_KEY, so the deployed Worker cannot complete first-Owner bootstrap with its current binding set.
- `handleKoinRequest()` allows Admin/Owner for `/api/admin/koin/*` and only role user for `/api/koin/*`. Member round detail uses `WHERE id=? AND user_id=?`; client-supplied user_id is not used to select the account owner.
- Koin API route inventory is appended to `docs/gate0/API_INVENTORY.md`. Explicit per-Koin endpoint rate limits and external consumers remain BELUM DIKETAHUI.


### Run 675 main CI log verification

- Re-read the current-main CI log for commit `ebcc6e2c430c268e30fb44556391907f58cd8e6b`, run `52756784966`, validate job `163287158460`.
- Exact command: `npm run check && npm test` — SUCCESS; test summary: 419 total, 419 passed, 0 failed, 0 skipped.
- The same job applied the full D1 migration history to an isolated local database before source/regression validation. The production deploy job was skipped.
- This verifies current main only; PR #170/#175 exact-head CI and production snapshot restore still lack runner-executed evidence.


## Run 675 Cloudflare account connector reconciliation

- The Worker/D1 inventory request through the Cloudflare `Primary` connection returned Worker `biner`, version v89 and the `biner-db` binding.
- The same Worker lookup through the Cloudflare `Zaindodi` connection returned `worker not found`.
- This is a connector/account mapping discrepancy. The owning Cloudflare account identity for the existing production Worker/D1 is BELUM DIKETAHUI; the Primary connection was used only for read-only inspection. No resource was created, moved, changed or deployed.
- Account identity/mapping is a Gate 0 baseline blocker until the existing resource is confirmed under the intended authorized account connection.
