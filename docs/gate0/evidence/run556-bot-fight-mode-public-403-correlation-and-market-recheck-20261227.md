# Run 556 — Bot Fight Mode 403 attribution, browser baseline automation, and four-symbol recheck

**Timestamp:** 2026-12-27T19:34:36+07:00 (Asia/Jakarta)  
**Task ID:** G0-556-CLOUDFLARE-BROWSER-CHECK-403-CORRELATION-AND-FOUR-SYMBOL-SESSION-REOPEN-RECHECK-001

## Authority and identity

- Reopened the Library archive `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`.
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- `unzip -t`: archive integrity PASS.
- Repository: `aryaandrayugabali01-hue/bin`.
- Main baseline recorded: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch before this run's report updates: `audit/gate0-v11`, `080633d0579246c72497e57ccc56ea7585df1a49`.
- PR #166 candidate head: `e8df3ad31e65afe7ef17c8f7fe1d71ddf7e4542d`.
- Worker: `biner`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; latest applied migration `0028_winrate_multiplier_contract.sql`.

## Exact cause of the canonical-domain 403

Read-only Cloudflare API checks:

- `GET /zones/{zone_id}/bot_management`: `fight_mode=true`, `enable_js=true`.
- Zone settings: `browser_check=on`, `security_level=medium`.
- No custom or managed WAF entrypoint ruleset was returned for the checked phases.
- Cloudflare GraphQL `firewallEventsAdaptive` and `httpRequestsAdaptive` were queried for `biner.my.id` between 2026-12-27T07:20:00Z and 07:24:00Z.

Request-level correlation:

- At 07:21:13Z, the public route smoke User-Agent `BINER-Gate0-public-route-smoke/1.0` received HTTP 403 for `/` and `/index.html`. Firewall event source was `botFight`, rule ID `bot_fight_mode`, action `managed_challenge`. Representative Ray IDs: `a70691349de3710e`, `a70691349b888605`.
- At 07:21:37Z–07:21:59Z, Playwright `HeadlessChrome/161.0.8219.4` received the same HTTP 403 / `botFight` / `bot_fight_mode` / `managed_challenge` result across `/`, `/index.html`, `/admin`, `/owner`, `/admin/login`, `/owner/login`, `/privacy`, `/privacy-policy`, `/terms` and `/terms-of-service`. Representative Ray IDs: `a70691c67f3e9007`, `a70691de9acea1bf`, `a70691e38b19a1bf`, `a70691f4ac23a1bf`, `a706924e4b8da21b`, `a70692534bd5a21b`.
- Normal browser requests were independently observed with HTTP 200: Chrome 141 at 11:58:27Z for `/` and its loaded assets/API, Chrome 150 at 12:09:18Z for `/`, and a normal Mozilla User-Agent at 12:14:21Z for `/`.

**Conclusion:** the previously unresolved 403 is attributed to Cloudflare Bot Fight Mode challenging the automated smoke/Playwright clients. Browser Integrity Check is also enabled, but the matching Security Event source/rule is specifically `botFight` / `bot_fight_mode`; BIC is not the demonstrated cause of these requests. Normal-browser HTTP 200 evidence means the 403 results do not establish a general public-site outage.

Cloudflare's current documentation says Bot Fight Mode challenges traffic matching known bot patterns, applies domain-wide, and cannot be bypassed or skipped using WAF custom rules because it runs in a separate evaluation pipeline: https://developers.cloudflare.com/bots/get-started/bot-fight-mode/ . No Bot Fight Mode, WAF, Browser Integrity Check, DNS, Worker or zone setting was changed.

Cloudflare Browser Rendering `content` successfully retrieved `https://biner.my.id/` with origin HTTP 200, title `Biner | BINER`, unchanged final URL, and CF-Ray `a708528b7fd9a9dc-MCI`.

## Read-only canonical browser baseline collector

Added to the existing audit branch:

- `scripts/gate0-cloudflare-browser-baseline.mjs`
- `tests/gate0-cloudflare-browser-baseline.test.mjs`
- `.github/workflows/gate0-cloudflare-browser-baseline.yml`

The collector is read-only and covers both existing hosts, 12 route probes per host, and the fixed desktop/mobile viewports (1365×900 DPR 1; 390×844 DPR 2): 48 screenshots total. It records origin HTTP status, title, final URL, challenge detection, screenshot SHA-256, byte size and Cloudflare request Ray ID. Requests are paced at 12 seconds to respect the observed Browser Rendering rate limit. The workflow uploads screenshots and manifests as a 30-day GitHub Actions artifact. It does not modify zone settings or application data.

- Initial Browser Rendering workflow run #1 (run ID `52108884799`) failed on a JavaScript regex syntax issue in the first script revision.
- The script was corrected in commit `37c7817c440115ce726256621362e5b7307609b8`.
- The workflow was updated to run the new contract tests before capture in commit `080633d0579246c72497e57ccc56ea7585df1a49`.
- Audit Biner CI #4377 on the updated commit completed SUCCESS: `npm run check` and `npm test` passed; Node test summary `440 tests, 440 pass, 0 fail`; production deployment job SKIPPED.
- Browser Rendering capture run #2 (run ID `52108942889`) was still IN PROGRESS at this report timestamp. Run #3 (run ID `52108949323`) was PENDING behind the concurrency group and includes the explicit five-test contract step. No 48/48 screenshot acceptance is claimed until an artifact and manifest are available.

## Current four-symbol market recheck

Biquote `/api/latest` was read through Cloudflare Browser Rendering at 2026-12-27T12:29:13Z.

| BOS instrument | Provider symbol | Market state | Quote age | Current result |
|---|---|---|---:|---|
| BTC/USDT | BTCUSDT | open | 0 s | FRESH |
| ETH/USDT | ETHUSDT | open | 0 s | FRESH |
| XAU/USD | XAUUSD | closed | 236,674 s | STALE |
| EUR/USD | EURUSD | closed | 225,039 s | STALE |

Exact symbol mapping and all 20 OHLC interval checks remain PASS from Run 554. Current quote freshness remains NO-GO at 2/4. Closed/stale quotes are not counted as live. Market Reference remains visual-only and is not an outcome, payout or Koin-value input.

## Current production Owner and D1 preflight

Read-only D1 Studio checks:

- Latest migration: `0028_winrate_multiplier_contract.sql`.
- User aggregate: 1 Admin/CLOSED, 2 Member/ACTIVE, 11 Member/CLOSED.
- `owner_guard` rows: 0.
- `admin_user_assignments` table: absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`: each 0 rows.
- Every D1 statement was SELECT-only; latest migration query reports `rowsWritten=0`.

Read-only Worker secret-binding metadata returned no names matching `OWNER_USERNAME`, `OWNER_PASSWORD` or `BINER_BOOTSTRAP_KEY`; four other secret bindings exist. Secret values were not accessed or printed. Production Owner authentication remains unconfigured.

## Gate 0 decision

- Canonical-domain 403 root cause: **CLOSED** — Bot Fight Mode attribution is proven.
- Public baseline: **NO-GO** — 48 canonical/worker screenshots and same-viewport visual comparison are still pending the new Browser Rendering workflow artifact.
- Market Reference: **NO-GO** — 2/4 quotes fresh.
- Owner/auth: **NO-GO** — Owner secrets absent, Owner guard empty, Admin assignment table absent.
- Production parity: **NO-GO** — D1 remains migration 0028; production stake cap remains 100,000.00 Koin; no active Global 50.00% policy.

**Overall Gate 0 remains NO-GO.**

## Safety

No public/auth page, production Worker, D1 schema/data, binding, secret, DNS, WAF/Bot Fight setting, account, balance, ledger, round or settlement was changed. No production deployment, migration, provisioning or payment action occurred. D1 operations were SELECT-only; `rows_written=0`, `changed_db=false`.
