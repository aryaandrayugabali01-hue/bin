# Run 690 — Live Production, Owner, D1 and Market Reference Recheck

**Timestamp:** 2027-01-01T19:30:21+07:00 (Asia/Jakarta)  
**Mode:** production metadata GET + SELECT-only D1 + GitHub source/CI inspection  
**Authority archive:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**Original source name:** BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip  
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Archive integrity:** CRC PASS; manifest 64/64 byte-length and SHA-256 checks PASS.

## Identity

- Repository main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Existing audit branch `audit/gate0-v11` pre-run HEAD: `e36921b8ec20f08a9129b54d2c14864984ad838b`; compare against main: 2,391 ahead / 2 behind; merge base `ebcc6e2c430c268e30fb44556391907f58cd8e6b`. Keep audit-only; do not merge wholesale.
- Worker `biner`: version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Worker binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; D1 reports 24 tables and latest migration 0028.

## Owner and account isolation

- Worker secret-name list only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. Owner names `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. No values were read.
- Production role/status aggregates: Admin/CLOSED=1, Member/ACTIVE=5, Member/CLOSED=11; no Owner. Active Owner=0, owner_guard=0, active Admin=0.
- Current main `src/index.js` lines 402–451 still accepts legacy Admin secret credentials and can call `ensureControlUser` for Admin creation.
- PR #183 head `9a6b38ae3a76139cd851538b3b78bce35a551606` removes that path, requires an existing active managed Admin, and makes control-user creation Owner-only. Exact-head CI #53119331234 SUCCESS (422/422), deploy SKIPPED. PR open/mergeable/unmerged; reviews and requested reviewers empty. Code-review attempt failed due service usage limit.

## D1 schema, triggers and data

- `d1_migrations` has 28 rows, latest `0028_winrate_multiplier_contract.sql`; 0029–0033 are not applied.
- Aggregate counts: Koin accounts=0, Koin ledger=0, rounds=0, policy versions=0, policy audit=0, batch rows=0, notifications=0.
- `koin_accounts` is materialized available/reserved cents; `koin_ledger` is append-only event history with post-event balances; `koin_rounds` stores stake/outcome/policy snapshot.
- Live reservation and settlement triggers exist; ledger and policy immutability triggers exist; PROBABILITY-only policy/round insert guards exist.
- Live stake trigger still permits 10,000,000 cents (100,000.00 Koin); approved ceiling is 5,000,000 cents (50,000.00 Koin).
- `koin_policy_batches` has a no-delete trigger only. INSERT/UPDATE retirement guards from migration 0033 are absent. Policy/round DDL still retains BATCH_QUOTA compatibility fields/checks.
- All D1 statements were SELECT-only. Tool metadata reports rows_written=0; changed_db=false.

## Market and Member UI

- Main `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357` uses PAXG/BTC/ETH/BNB/SOL/XRP 24-hour ticker sources, 5-second cache TTL, 60-second maximum stale fallback and 5-second request timeout.
- Main `src/index.js:578` serves the legacy snapshot at `GET /api/market`. Main `src/ui.js:4034–4044` skips that request for authenticated Members.
- Main `src/ui.js:5005–5012` lists the four approved symbol labels but shows unavailable quote placeholders; no 1m/5m/15m/30m/1H chart selector or OHLC Member feed is implemented.
- Main `src/ui.js:5043–5053` has shortened confirmation disclosure, not the exact BOS sentence. `src/ui.js:5055–5058` accepts WIN/LOSS while server outcomes are MENANG/KALAH.
- Current Koin engine source selects outcomes server-side and has no market-price dependency. Market remains visual-only at source level.

## CI, public baseline and release

- Main CI #53107088704 SUCCESS on main HEAD; isolated D1 migration and validation steps passed; production deploy SKIPPED.
- PR #183 exact-head CI #53119331234 SUCCESS, 422/422; deploy SKIPPED.
- Main branch metadata: `protected=false`; rulesets list empty. Branch-protection details endpoint returned 403. Current workflow has manual dispatch inputs for release/D1/Worker approval and exact audit/backup/rollback evidence, but no protected GitHub environment declaration.
- Existing public baseline remains Run 655 for the same v89 version: 48/48 captures, 28/28 HTTP checks, 26/26 accepted visual pairs. This run's web-reader open of `https://biner.my.id` was inaccessible at the reader layer and returned no origin HTTP status.

## Change statement

No public/auth page, production Worker, D1, binding, secret, traffic, user, balance, ledger, round or settlement was changed. No production migration, deployment, restore or rollback was executed.

**Gate 0:** NO-GO.


## Official market provider check

- Kraken's official OHLC docs list 1/5/15/30/60-minute intervals. Its market list includes BTC/USDT and ETH/USDT, but not exact XAU/USD or EUR/USD; XAUT/USD and PAXG are distinct products and not equivalent to the approved XAU/USD symbol.
- Kraken's API notice requires prior permission for certain non-personal commercial uses of public market data. BINER's permission is not evidenced. Public OHLC endpoints are rate-limited by IP and pair.
- References: https://docs.kraken.com/exchange/api-reference/spot-websocket-v1/ohlc ; https://docs.kraken.com/exchange/guides/general/historical-data ; https://support.kraken.com/articles/kraken-markets ; https://docs-legacy.kraken.com/api/docs/guides/global-intro/ ; https://support.kraken.com/articles/206548367-what-are-the-api-rate-limits-.
