# Run G0-663 — release protection, Owner custody, production D1 and market-source recheck

**Timestamp:** 2026-12-31T15:33:00+07:00 (Asia/Jakarta)  
**Mode:** read-only GitHub/Cloudflare inspection + exact authority-package verification  
**Decision:** GATE 0 NO-GO

## 1. Authority package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original filename: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP integrity: CRC PASS; 65 archive entries; 64/64 manifest file sizes and SHA-256 digests PASS.
- Root README and the required master plan, product decision, revision notes and Admin Winrate specification were reopened. BOS's 19 December amendment remains controlling for the superseded payout range and the 15 December amendment remains controlling for PROBABILITY-only, retired BATCH_QUOTA, 50.00% Global default and 100.00–50,000.00 Koin stake.

## 2. Repository and release-control identity

- Repository: `aryaandrayugabali01-hue/bin` (private).
- Current `main`: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Current `audit/gate0-v11` before this run: `f4c1dd3eb206d2e1587c5d0629b8c2b5fcb219b6`.
- Compare `main...audit/gate0-v11`: audit branch ahead 1,954, behind 0, with 300 changed paths. This run only added Gate 0 evidence and documentation; no runtime/public/auth file was changed.
- Fresh GitHub branch metadata: `main.protected=false`; `protection.enabled=false`.
- PR #170 remains OPEN / DRAFT / UNMERGED. Current head `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`; formal review submissions 0; requested reviewers empty.
- Connected secondary GitHub identity `indrabli00-bot` has repository permission `none`. The primary connected identity is the PR author. No eligible independent reviewer was established through the connected accounts.
- The GitHub branch-protection detail endpoint returned 403 `Resource not accessible by integration`; branch metadata nevertheless explicitly reports protection disabled. Production Environment reviewer settings remain **BELUM DIKETAHUI** because the environment endpoint is not exposed by the current connector.
- Current main `.github/workflows/deploy.yml` does not declare `environment: production`; its Cloudflare token is job-scoped to the deployment job.
- PR #170 candidate `.github/workflows/deploy.yml` adds `environment: production`, a preflight requiring a non-empty `required_reviewers` rule and `prevent_self_review=true`, and step-scopes the Cloudflare token. This is candidate-only code; it is not merged or live.

## 3. CI and runner evidence

- Current main Biner CI run #52756784966 / run number 5320: validation job SUCCESS; full test log ends `1..419`, `# pass 419`, `# fail 0`; local D1 migration step SUCCESS; production deploy job SKIPPED.
- PR #170 exact-head rerun attempt 4:
  - Biner CI #52916636429, validation job 163876442648: FAILURE, no steps; log download 404 `BlobNotFound`.
  - G0-537 #52916630320, QA job 163876450021: FAILURE, no steps; log download 404 `BlobNotFound`.
  - Snapshot restore #52916630321, restore job 163876463635: FAILURE, no steps; log download 404 `BlobNotFound`.
- Audit-branch Biner CI #52923606887 was rerun successfully accepted by GitHub, then failed again before steps: job 163876888712 has an empty step list and log download 404 `BlobNotFound`. Deploy job remained SKIPPED.
- GitHub Status currently shows All Systems Operational. Its 31 December runner-start-delay incident was marked resolved at 00:19 UTC, with the 00:11 UTC update noting one remaining backlog partition. The later BINER jobs still did not execute; their repository-specific cause remains **BELUM DIKETAHUI** and is not attributed to the public incident.

## 4. Deployed Worker and production D1 — read-only

- Worker: `biner`, version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Live binding names/types only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` (secret_text) and `DB` (d1). No `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY` binding. No secret values were read.
- `d1_migrations` latest row: id 28, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- Read-only aggregate counts: Owner 0; active Admin 0; owner_guard 0; koin_accounts 0; koin_ledger 0; koin_rounds 0; koin_policy_versions 0; koin_policy_batches 0.
- `koin_policy_batches` still exists and only `koin_policy_batches_no_delete` is present; INSERT/UPDATE retirement triggers from main migration 0033 are absent in production.
- Live `koin_round_validate_stake_bounds` still allows up to 10,000,000 cents = 100,000.00 Koin; the approved 50,000.00 cap is not live.
- All production D1 statements in this run were SELECT/PRAGMA only. Each response reported `rows_written=0`, `changes=0`, `changed_db=false`.

## 5. Market Reference source and rights

- Current main `src/market-data.js` blob: `bc918d5466e2a308682e8bd54561ed3f8d0c2357`.
- Source uses Kraken, Binance and CoinGecko 24-hour ticker endpoints; required bases are PAXG, BTC, ETH, BNB, SOL and XRP, plus USDT. Cache TTL is 5 seconds and maximum stale fallback is 60 seconds.
- This source does not implement the required exact four visual symbols BTC/USDT, ETH/USDT, XAU/USD, EUR/USD or the 1m, 5m, 15m, 30m and 1H timeframes. PAXG is not XAU/USD. No OHLC/timeframe feed is present in this module.
- Current Twelve Data terms/pricing state that customer-facing display requires Venture or Enterprise, non-US price data requires additional approval, and redistribution requires Enterprise+ or a separate agreement. External display attribution is required. BINER's actual subscription, exchange approvals and written rights remain **BELUM DIKETAHUI**.
- Market Reference remains visual-only and must not influence outcome, payout or Koin value.

## 6. Decision and change boundary

**GATE0_DECISION: NO-GO.** Critical blockers remain: Owner custody/bootstrap, production schema parity (0031/0032/0033 and later auth/assignment migrations), independent review and release protection, exact-head candidate CI/restore execution, market rights and required symbol/timeframe coverage, and verified schema-aware rollback/live acceptance.

No public/auth pages, production Worker, D1 schema/data, secrets, bindings, domain, traffic, users, balances, ledger, rounds, settlements or outcomes were changed. No production deployment, migration, provisioning or restore was performed.


## 7. Post-documentation CI and D1 contract detail (2026-12-31T15:34:00+07:00 Asia/Jakarta)

- The evidence/documentation commit `aac8c14ba94a15c9367d5b0c323e174a7d725796` triggered audit-branch Biner CI #5577. Validation job 163877631805 completed FAILURE with an empty step list; log download returned 404 `BlobNotFound`; deployment job was SKIPPED. No test step executed.
- Live `koin_policy_control` contains one row with `is_paused=0`, `updated_by IS NULL`; `koin_policy_versions` contains zero rows. The control singleton is unpaused, but no effective Global/Per User policy has been seeded.
- Production `koin_round_probability_only` trigger enforces `PROBABILITY`, null batch identifiers and zero client-supplied payout fields; its immutable payout snapshot requires total multiplier 18,500–19,500 basis points.
- Production settlement trigger enforces winning profit component 85–95 percent, total multiplier 18,500–19,500 basis points, and integer-ceiling calculation of win amount and total payout. This matches BOS's 19 December correction `r=0.85–0.95`; Admin Winrate remains a separate policy distribution value.
- The same production trigger inventory confirms the new-round stake maximum remains 10,000,000 cents (100,000.00 Koin), not 5,000,000 cents (50,000.00 Koin). Batch table still has only a no-delete trigger.
- All D1 statements remained SELECT/PRAGMA-only: `rows_written=0`, `changed_db=false`, `changes=0`.
