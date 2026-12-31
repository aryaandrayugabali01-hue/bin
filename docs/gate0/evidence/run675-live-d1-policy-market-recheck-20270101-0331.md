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
