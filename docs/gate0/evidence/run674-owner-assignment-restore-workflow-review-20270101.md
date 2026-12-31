# Run 674 — Owner/Admin source review, exact-head QA workflow and production D1 recheck

**Timestamp:** 2027-01-01T02:32:06.452+07:00 Asia/Jakarta  
**UTC:** 2026-12-31T19:32:06.452Z  
**Task ID:** `G0-674-OWNER-ASSIGNMENT-AND-RESTORE-WORKFLOW-SOURCE-REVIEW-001`

## Authority and identity

- Authority package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — verified against the supplied expected hash.
- Current `main`: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Owner/Admin QA PR #170: `qa/gate0-owner-auth-clean-main-20261224-run468`, exact head `f27ce70fe7a79b5126e4912f65871a9e920fff62`, open Draft, unmerged.
- PR #175: head `b09962dce1d34280b48cc515e50d8fed7310fb2a`, open Draft.
- Worker: `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- D1: `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`, binding `DB`, migration 0028 (`0028_winrate_multiplier_contract.sql`).
- All production D1 reads were SELECT-only. Latest query metadata: `rows_written=0`, `changes=0`, `changed_db=false`.

## Owner/auth-generation/Admin assignment source review

PR #170 candidate source was inspected at exact head `f27ce70...`.

- `src/index.js` blob `461a31dd3958583c60d337c687b30e8943085800`:
  - `authSchemaCapabilities()` checks `users.auth_epoch`, `sessions.auth_epoch`, assignment table and contract migrations (lines 83–105).
  - session lookup requires matching session/user `auth_epoch`; Owner sessions also require the singleton `owner_guard` row and exactly one Owner (lines 126–156).
  - direct Owner credential login only accepts `OWNER_USERNAME` + `OWNER_PASSWORD`; the Owner singleton is created/reconciled through `ensureOwnerControlUser()` (lines 453–562).
  - Member-session Owner bootstrap requires a 256-bit `BINER_BOOTSTRAP_KEY`, dual rate limits, and atomic Owner/guard/session creation (lines 935–1000).
  - Owner Admin management requires Owner role; Admin creation checks the current Owner actor in SQL and batches Admin insert, Admin audit, Global 50.00% PROBABILITY seed and policy audit (lines 1095–1137).
- `src/admin-member-assignment.js` blob `e4f017634ef3ab02636830cec68c31334ea61197`: claim derives Admin identity from the authenticated session object, validates role/status/session generation, atomically inserts assignment plus audit, and returns success only if the active assignment belongs to that Admin (lines 1–29).
- Migration 0035 adds auth-generation fields; migration 0039 adds Admin–Member assignment constraints; migration 0040 adds BATCH_QUOTA retirement write guards.
- Candidate tests exist:
  - `tests/owner-bootstrap-wrangler-d1.integration.test.mjs` — 1,641 lines.
  - `tests/admin-assignment-restored-d1-http.integration.test.mjs` — 618 lines, including Admin A/B isolation, cross-Admin rejection, idempotent claim, foreign-ID tampering, role boundaries and session revocation.
- `scripts/run-g0-537-qa-acceptance.mjs` runs against disposable local D1, applies the candidate migration chain through 0040, creates synthetic Owner/Admin accounts locally, checks Owner-only first-Admin provisioning and the single 50.00% PROBABILITY Global seed/audit, then removes its temporary `.dev.vars`, config and local persistence directory. No production D1 or Worker is used by this QA script.

**Production custody is still absent.** Active Worker settings expose binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`. There is no `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding. Values were not read. Production D1 has Owner=0, owner_guard rows=0, active Admin=0, and no `admin_user_assignments` table. The candidate code is not deployed.

## Exact-head workflow correction

The restore workflow already checks out `${{ github.event.pull_request.head.sha || github.sha }}` and keeps production D1 export read-only, with restore/migrations confined to local D1.

The G0-537 Owner/Admin QA workflow previously checked out the moving branch name rather than the triggering commit. This could test a different branch tip if another push occurred before runner checkout. It was corrected to pin `ref: ${{ github.event.pull_request.head.sha || github.sha }}`.

- Workflow commit: `9ad92c65ab20c7d6d020ea47dbaee9065d742272`.
- Regression test commit: `7c8948c6b4ab061c65a7abe939649f364c2b071e`; test added to `tests/production-backup-restore-workflow.test.mjs`.
- Restore trigger commit/current PR #170 head: `f27ce70fe7a79b5126e4912f65871a9e920fff62`.
- The change is QA workflow/test/sentinel only. No production workflow or runtime code was deployed.

## GitHub Actions result

The exact-head push triggered:
- Restore run #53025596904, job #164189230943: failure before runner assignment; `runner_id=0`, empty runner name, `steps=[]`.
- G0-537 Owner QA run #53025596966, job #164189231115: failure before runner assignment; `runner_id=0`, empty runner name, `steps=[]`.

Job-log retrieval for both returned HTTP 404 `BlobNotFound` at 2026-12-31T19:31:39Z. Therefore neither the new regression test nor Owner/Admin local-D1 QA nor production snapshot export/restore executed on this head.

PR #175 exact-head Biner CI #53009304401, validate job #164163254107, likewise has `runner_id=0`, `steps=[]`, and log retrieval 404 `BlobNotFound`; deploy job is skipped. PR #175 was not rerun because no runner was assigned.

GitHub Status marks the 30–31 December 2026 Actions runner-start-delay incident resolved at 2026-12-31 00:19 UTC. The new jobs above failed much later, so the resolved incident does not establish the cause of these repository jobs' failures. Root cause remains **BELUM DIKETAHUI**. Source: https://www.githubstatus.com/

## Production D1 read-only snapshot

The current D1 aggregate query returned:
- latest migration ID 28 / `0028_winrate_multiplier_contract.sql`;
- 26 total SQLite tables (24 application tables plus internal tables);
- Owner=0, active Admin=0, active Member=5;
- `owner_guard` table exists with 0 rows;
- `admin_user_assignments` table absent;
- `koin_accounts`, `koin_ledger`, `koin_rounds`, `koin_policy_versions`, `koin_policy_audit`, and `koin_policy_batches` each contain 0 rows;
- only existing trigger on `koin_policy_batches` is `koin_policy_batches_no_delete`; INSERT/UPDATE retirement guards are absent.

Every D1 query returned `rows_written=0` and `changed_db=false`.

## Market Reference recheck

Current main and PR #170 use identical `src/market-data.js` blob `bc918d5466e2a308682e8bd54561ed3f8d0c2357`.

- Provider order: Kraken → Binance → CoinGecko.
- Ticker set: PAXG, BTC, ETH, BNB, SOL, XRP; Kraken uses USD pairs, Binance uses USDT pairs, CoinGecko uses USD prices.
- Cache TTL 5 seconds, maximum stale cache 60 seconds, request timeout 5 seconds.
- It is 24-hour ticker data only; no provider timestamp, OHLC candles, or timeframe mapping is produced.
- Required BINER symbols BTC/USDT, ETH/USDT, XAU/USD and EUR/USD are not supplied as the required set. PAXG is a token proxy, not XAU/USD; EUR/USD is absent.
- Member Koin Arena in `src/ui.js` blob `42ff35cb316b221f7deb80b0598f4f821d11be34` shows four static placeholder rows and “Market Reference belum tersedia”; chart is placeholder. The apparent `.biner-koin-timeframes` CSS has no corresponding Member Koin Arena markup. The authenticated refresh path skips `/api/market` when `state.user` exists.
- `src/koin-engine.js` does not call the market provider or consume market prices for outcome; market reference is currently not an outcome input.

Provider-rights recheck:
- Twelve Data is not in the active source provider chain. Its current terms permit customer/public display only as authorized by subscription tier/add-on or separate agreement; business pricing is subject to exchange licensing and additional approval for non-US market data: https://twelvedata.com/terms and https://twelvedata.com/pricing-business.
- CoinGecko API Terms (latest version shown as 5 September 2025) prohibit use of the API for or to promote gambling; whether BINER's closed-loop non-cash game falls within that clause is **BELUM DIKETAHUI**: https://www.coingecko.com/en/api_terms.
- Binance API Market Data Terms last updated 4 December 2026 govern the described market-data datasets and derived data; commercial utilization requires a separate written enterprise data licence: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf.
- Kraken API docs require prior permission for certain non-personal commercial uses of public endpoints, including market data: https://docs-legacy.kraken.com/api/docs/guides/global-intro/.
- Provider entitlements/agreements and BINER's legal classification under provider terms remain **BELUM DIKETAHUI**.

## Decision

**GATE0_DECISION: NO-GO.** Critical blockers remain Owner custody and Admin assignment/auth-generation production parity; D1 migration 0028 versus candidate 0031/0032/0035/0039/0040; 100,000.00 production stake cap; missing batch INSERT/UPDATE guards; market-symbol/timeframe/provider-rights mismatch; exact-head CI/restore jobs not actually executed; independent review and rollback/live acceptance evidence absent.

No public/auth page, production Worker, D1 schema/data, binding, secret, user, balance, ledger, round, settlement, or traffic was changed in this run.

## Late Run674 CI and protection recheck

PR #170 Biner CI run #53025600238 / validate job #164189242926 failed before runner assignment (`runner_id=0`, `steps=[]`); deploy job skipped. Job log returned 404 `BlobNotFound` at 2026-12-31T19:32:50Z. The G0-537 and restore runs also failed pre-runner. GitHub branch metadata reported `protected=false`; branch-protection and repository-rulesets endpoints returned 403, so actual protection/ruleset configuration is **BELUM DIKETAHUI**. No production changes.

## Run674 static source assertions

A focused exact-head static source suite passed **12/12** assertions covering exact SHA checkout in both workflows, regression presence, disposable local D1 isolation/cleanup, Admin session-bound assignment and A/B tests, active market provider chain, required-symbol mismatch, Member placeholder and no market-provider dependency in the outcome engine. This is not full npm check/test or runtime acceptance; GitHub jobs did not reach a runner.

### Run 674 final D1 trigger detail

Direct read-only trigger inspection confirms `koin_round_validate_stake_bounds` still rejects only stakes below 10,000 cents or above 10,000,000 cents (100.00–100,000.00 Koin). The only trigger on `koin_policy_batches` remains `koin_policy_batches_no_delete`; no `no_insert` or `no_update` trigger exists. Query metadata: `rows_written=0`, `changes=0`, `changed_db=false`.
