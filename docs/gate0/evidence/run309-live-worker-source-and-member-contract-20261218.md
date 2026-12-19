# BINER Gate 0 — Run 309 live Worker and Member contract evidence

- Timestamp: 2026-12-18T23:28:11+07:00
- Active authority: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- Archive integrity: PASS (`unzip -t`, no errors); required authority documents README + 00_MASTER_PLAN + 02/03/04 are present (5/5).
- Repository: `aryaandrayugabali01-hue/bin`
- Current main: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`
- Audit branch before this run: `audit/gate0-v11` at `a6cf0438b80d2e80304ee058e75ff43a7eabc658`
- Existing audit PR #60 is still draft/open; base is stale (`f7a23ff8...`), branch is 12 commits behind and 1,185 ahead. No merge was attempted.

## 1. Live production identity

- Cloudflare Worker: `biner`, version v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`; deployment routing is 100% to v89 (routing allocation, not a measured request count).
- Custom domain `biner.my.id` is still enabled on the existing Worker service.
- D1 binding `DB` points to `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1 has 24 user tables and 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`.
- Live Worker binding names: `DB`, `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner and Twelve Data binding names are absent. Secret values were not read.
- Retrieved Worker `/content/v2` response: 2,570,868 bytes; SHA-256 of the returned response string `81298588db3dbcf7aa513d03bd7935de41936e4cf9c27f8920866b2894a7f75d`. This is a response-content fingerprint, not a Git commit SHA. Worker-to-main source commit provenance remains BELUM DIKETAHUI.

## 2. Actual deployed Worker code — Owner and Koin contract

The live v89 source was retrieved from the existing Worker content endpoint and searched directly.

- `currentUser()` verifies session token, expiry and active user status, but the deployed SQL does **not** check `owner_guard` or enforce a single Owner row. Current main `src/index.js:82` contains the newer singleton guard; that main code is not the deployed v89 source.
- Deployed Owner bootstrap checks `BINER_BOOTSTRAP_KEY`, then performs the `owner_guard` insert, user role update and audit write as separate D1 calls rather than one atomic batch. The required bootstrap binding is absent from v89.
- Deployed Owner login requires `OWNER_USERNAME` and `OWNER_PASSWORD`; both binding names are absent. No Owner account can currently be established through the deployed configuration.
- The deployed bundle contains no `BATCH_QUOTA`, no `TWELVE_DATA_API_KEY`, and no `/api/koin/market` route.
- Deployed round validation still uses legacy `.vxc` symbols, 100–100,000 Koin stake bounds and win-profit 85–95% (total 1.85x–1.95x). This does not match the active ZIP's canonical symbols or 0.89–0.95 profit factor.
- The deployed bundle contains legacy `withdraw-form` / `exchange-form` markup and IDR/Rp strings. Its legacy financial API guard returns HTTP 410 `LEGACY_FEATURE_DISABLED` for wallet, deposit, withdrawal, exchange and trading endpoints. Member route gating excludes those legacy pages, but a live HTTP/render baseline is still needed to verify the actual rendered page.

## 3. Production D1 — SELECT-only snapshot

Aggregate counts only; no PII or transaction details were returned:

| Object | Rows |
|---|---:|
| users: admin / user / owner | 1 / 4 / 0 |
| sessions | 4 |
| owner_guard | 0 |
| wallets (legacy) | 18 |
| legacy ledger | 0 |
| deposit requests / withdrawal requests / exchange trades | 0 / 0 / 0 |
| audit_logs | 12 |
| koin_accounts / koin_ledger / koin_rounds | 0 / 0 / 0 |
| koin_policy_versions / koin_policy_batches | 0 / 0 |

Production trigger definitions still enforce:
- `koin_policy_config_only_winrate`: rejects `BATCH_QUOTA`.
- `koin_round_probability_only`: rejects non-PROBABILITY/batch rounds.
- `koin_round_validate_settlement`: accepts win-profit 85–95% / total 1.85x–1.95x.
- `koin_round_validate_stake_bounds`: 100–100,000 Koin.
- `koin_rounds.symbol`: legacy `.vxc` symbols.

All production SQL in this run was SELECT-only: `rows_written=0`, `changed_db=false`. No DDL, DML or migration was run.

## 4. Current main source — product conformance

Current main is not yet aligned with the active ZIP either:

- `src/koin-engine.js:87,137` resolves distribution as PROBABILITY only; no active BATCH_QUOTA engine is present.
- `src/koin-engine.js:187-210` sets win-profit 85–95% and stake bounds 100–50,000 Koin.
- `migrations/0033_retire_batch_policy_writes.sql:5-34` retires batch writes; `tests/koin-engine.test.mjs:178,232,275-281` asserts batch retirement.
- `migrations/0031_seed_global_winrate_50.sql` seeds 50%; the active ZIP does not specify an initial numeric Global target.
- `migrations/0032_koin_max_stake_50000.sql` sets a 50,000 Koin cap; the active ZIP does not specify nominal stake minimum/maximum.
- `migrations/0030_koin_canonical_market_reference_symbols.sql` adds canonical symbols in main, but it is not applied to production D1 (latest production migration is 0028).

## 5. Member UI — concrete contract gaps

Current main `src/ui.js` and the deployed Worker bundle contain the following Member-route behavior:

- `src/ui.js:4882` hardcodes 100–50,000 Koin in `memberKoinCanStart()`; those bounds are not in the active ZIP.
- `src/ui.js:5079-5098` renders the Arena with the same stake bounds and 1.85x–1.95x total multiplier.
- `src/ui.js:5117-5128` renders a preview/confirm disclosure that does not reproduce the exact required disclosure sentence; its payout display is 1.85x–1.95x instead of 1.89x–1.95x.
- `src/ui.js:5165-5180` exposes an enabled Top Up tab and an enabled “Pratinjau Detail Top Up” action.
- `src/ui.js:5210-5216` implements a separate Top Up detail page; `memberNavTarget()` maps that detail to the Log tab. The active ZIP permits only a disabled “Segera Hadir” placeholder, with no Top Up detail route/action.
- The Member-specific home, Arena, log, statistics, bag, profile, notification and help view functions do not contain Rp/IDR/DATA CONTOH strings. Legacy IDR/Rp/DATA CONTOH functions remain in the same bundle but are excluded by the ordinary Member route allowlist. Live HTTP rendering is still unverified.

## 6. Market Reference and licensing

- Production v89 has no Twelve Data key binding and no `/api/koin/market` route.
- PR #124 (`feat/koin-live-market-reference-20261218`, head `91f478c7a54e48d9feed60ab81651de483c4c99d`) remains open/unmerged. Exact-head CI #1941 passed; no deployment.
- Current account entitlement for BTC/USDT and ETH/USDT and exact exchange mapping remains BELUM DIKETAHUI. The provider's official reference endpoints must be used to confirm supported symbols and the selected plan's rights.
- Official Twelve Data guidance says external display in an app/site requires Venture or Enterprise; Basic is internal/non-display. Exact dataset/exchange licensing and account entitlement are not verified. Sources:
  - https://twelvedata.com/pricing-business
  - https://support.twelvedata.com/en/articles/18932660-how-you-can-use-the-data
  - https://support.twelvedata.com/en/articles/12647398-attribution-rules

## 7. Auth, QA and release

- Production roles: admin=1, user=4, owner=0; `owner_guard`=0. No Owner secrets are configured in v89.
- PR #125 is merged to main and adds Owner bootstrap concurrency regression coverage; it does not update production Worker v89 or create the missing Owner.
- PR #102 remains open/unmerged and unmergeable against current main; no independent reviewer is requested. Its exact-head CI passed, but it is not production evidence.
- Main CI #1925 passed on `a505634...`; PR #124 CI #1941 passed; PR #102 CI #1484 passed.
- Snapshot workflow run #6 completed successfully: production export was read-only, then restore and migration checks ran on isolated local D1. This is local-clone restore evidence only, not a production restore or Worker rollback rehearsal. Its verifier currently enforces the unsupported 50% seed, 50k stake cap and retired batch mode; therefore it is not active-ZIP product acceptance.
- `.github/workflows/deploy.yml` requires manual release/migration/deploy approvals, exact audit-branch HEAD, Gate0 GO, backup/restore evidence and Worker rollback evidence. Main branch protection and required checks are disabled at repository level.
- Public HTTP smoke remains blocked: `getent`/curl could not resolve `biner.my.id`; web open also failed. Browser Rendering's prior 429 retry-after window (30,731 seconds) has not elapsed. No screenshot was captured and HTTP statuses remain BELUM DIKETAHUI.

## 8. Decision

**GATE0_DECISION: NO-GO**

Critical unresolved items: production Worker is behind main and incompatible with the active ZIP; production D1 rejects BATCH_QUOTA and uses old payout/symbol/stake constraints; current main still retires batch and uses unsupported payout/stake defaults; Member Top Up navigation/detail and disclosure/payout text are non-compliant; Owner is absent and deployed session/bootstrap logic lacks the singleton guard/atomicity; market feed and commercial entitlement are unverified; public HTTP/screenshot baseline and Worker rollback rehearsal are incomplete.

No public page, production Worker, production D1, balance, ledger, round, settlement, user, session or secret was changed in this run.
