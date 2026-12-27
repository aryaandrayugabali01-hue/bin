# Run 555 — Canonical-domain 403 and production schema recheck

**Timestamp:** 2026-12-27T18:31:03+07:00 (Asia/Jakarta)  
**Task ID:** G0-555-CANONICAL-DOMAIN-403-ROOT-CAUSE-AND-FOUR-SYMBOL-FRESHNESS-RECHECK-001  
**Mode:** production control-plane read-only; production D1 SELECT-only; QA evidence only.

## Authority package

- Library file: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS.
- The 15 December PROBABILITY-only amendment and 19 December payout-component correction remain higher priority for their exact scopes. No IDR/Koin conversion and no active Top Up are accepted.

## Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`
- Audit branch before this run: `audit/gate0-v11` at `2cacb66e246198f9ed04c18cfe6053b3807db8d0`
- PR #166 candidate: `qa/biner-v11-12-symbols-qris-sync-20261224` at `e8df3ad31e65afe7ef17c8f7fe1d71ddf7e4542d`, OPEN/DRAFT/NOT MERGED.
- Worker: `biner`; active deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`; version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`; traffic 100%.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` → `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cloudflare Worker architecture read completed at 2026-12-27T11:31:55.688Z; custom domain, D1 binding and one-minute cron are present.

## Canonical-domain HTTP 403 investigation

Read-only Cloudflare zone inspection for `biner.my.id` returned:

- Zone status `active`; zone plan `Free Website` (this is the zone plan, not proof of the Workers/D1 account subscription).
- `browser_check=on`
- `security_level=medium`
- `waf=off`
- `challenge_ttl=1800`
- `always_use_https=on`
- `min_tls_version=1.2`
- `http_request_firewall_custom`: no entrypoint ruleset.
- `http_request_firewall_managed`: no entrypoint ruleset.
- `http_ratelimit`: one enabled rule, “Leaked credential check”, matching `cf.waf.credential_check.password_leaked`, 5 requests / 10 seconds, block action.
- The `bot_fight_mode` zone setting is not defined by this API for this zone; this does not prove that all bot controls are disabled.

Official Cloudflare documentation says Browser Integrity Check inspects suspicious/common HTTP headers and may challenge clients with missing or non-standard User-Agent values. Cloudflare also documents that Playwright/Puppeteer/Selenium/Cypress are not supported for solving production challenges. Because the public-baseline workflow uses automated browser capture, the confirmed `browser_check=on` and `security_level=medium` are the strongest current explanation for the Playwright challenge result.

**Causality is not fully proven:** no per-request Security Event, Ray ID correlation, or human-browser capture was available in this run. The 403 result must not be described as a confirmed human-visitor outage. No WAF, Browser Integrity Check, security-level or challenge setting was changed.

References:
- https://developers.cloudflare.com/waf/tools/browser-integrity-check/
- https://developers.cloudflare.com/cloudflare-challenges/reference/supported-browsers/
- https://developers.cloudflare.com/support/troubleshooting/http-status-codes/4xx-client-error/error-403/

## Production D1 SELECT-only schema verification

Read-only SQL verified:

- Latest applied migration: ID `28`, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- `sqlite_master` reports 25 non-internal tables including Cloudflare's `_cf_KV`; 24 are application tables.
- `users` role constraint remains `user/admin/owner`; status constraint is `ACTIVE/FROZEN/CLOSED`. The table definition has no `auth_epoch`.
- `admin_user_assignments` and `koin_topup_orders` are absent.
- Owner rows: 0; `owner_guard` rows: 0; Admin rows: 0.
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches`: 0 rows each. `koin_policy_control`: 1 row.
- The Koin stake-bound trigger still permits 10,000–10,000,000 cents, i.e. 100.00–100,000.00 Koin. The approved maximum is 50,000.00 Koin.
- `koin_rounds` still has the six legacy `.vxc` symbol values and legacy schema CHECK clauses mentioning `BATCH_QUOTA`.
- `koin_round_probability_only` rejects non-PROBABILITY round inserts and batch fields; `koin_policy_config_only_winrate` rejects non-PROBABILITY GLOBAL policy inserts. However, `koin_policy_batches` has only a no-delete trigger; no INSERT/UPDATE retirement guard is present. The batch table is empty, but its direct-write surface is not yet retired at the database layer.
- Settlement and reservation triggers exist in schema, but there are no production Koin accounts, rounds or ledger rows to establish live acceptance.

All successful SQL statements were SELECT-only and returned `rows_written=0`, `changed_db=false`. No DDL/DML or migration was run. One exploratory SELECT using a nonexistent `users.is_active` column returned a read error and made no changes; the actual status column is `users.status`.

## Exact-head CI and artifacts

PR #166 exact candidate head `e8df3ad31e65afe7ef17c8f7fe1d71ddf7e4542d` is now fully validated:

| Run | Result | Tests | Artifact |
|---|---|---:|---|
| Push CI #4333 / 52074401230 | SUCCESS | 553/553, 0 failed, 0 skipped, 0 TODO | 17961882652, SHA-256 `70533e1bd53b544d36d176746628df3dceec6960085c1a657fb76f90f3cda469` |
| PR CI #4334 / 52074405339 | SUCCESS | 553/553, 0 failed, 0 skipped, 0 TODO | 17961702451, SHA-256 `7760b1b2c516ff2c713da6855c8ba518de3c39d6fa577d44f3bf6a3b532b1f83` |

Both runs executed `npm run check && npm test`, applied the full candidate migration history to isolated local D1, built and retained a schema-aware Worker artifact, and skipped the production deployment job. These are QA results, not release acceptance: PR #166 still adds active Dipay/QRIS Top Up, IDR conversion constants and a 12-symbol catalog, which conflict with the current BOS authority.

The audit branch at the pre-run head also completed Biner CI #4362 and #4363 successfully: 435/435 tests in each run; deployment skipped. Snapshot-restore workflow #781 was skipped, so no restore was claimed for this documentation-only audit commit.

## Public baseline and Market Reference

- Latest public visual evidence remains Run #12: 24/48 captures; workers.dev 24/24; canonical `biner.my.id` 0/24 due the automated browser receiving Cloudflare challenge pages; HTTP smoke 82/86 with four canonical route failures.
- The current zone settings and Cloudflare documentation make an automation-specific challenge plausible. A same-viewport capture using a normal human browser and request-level event correlation remain unverified.
- Latest accepted four-symbol runtime evidence remains Run #554: exact mapping 4/4 and OHLC 20/20, but only BTCUSDT and ETHUSDT were fresh; XAUUSD and EURUSD were closed/stale. Direct Biquote JSON endpoints were not retrievable through the web reader in this run, so no new live quote result is claimed.
- Biquote documentation says closed markets can return the last quote with `marketState=closed`, and `allowStale=false` returns 404 once a quote is older than five minutes. Its terms permit in-product display/caching but prohibit raw-feed redistribution; underlying-source terms and reliability acceptance remain open.

References:
- https://api.biquote.io/docs/
- https://api.biquote.io/terms.html

## Independent review

PR #166: 0 formal review submissions and 0 inline review threads.  
PR #170: 0 formal review submissions and 0 inline review threads.  
No independent security approval exists yet.

## Gate 0 decision

**NO-GO.** Exact-head QA is closed, but production parity, Owner/bootstrap, Koin cap, batch retirement, public baseline, Market Reference freshness/source acceptance, independent review, and authoritative backup-retention evidence remain open.

## Safety boundary

No public page, production Worker, D1, binding, secret, domain, traffic, user, balance, ledger, round, settlement or payment was changed. No production deployment, migration, DML, Owner bootstrap or Koin provisioning was performed.
