# Run 307 — Owner QA, Market Reference candidate and rollback rehearsal

Audit timestamp: 2026-12-18T15:22:00Z (2026-12-18 22:22 Asia/Jakarta)  
Mode: isolated D1/GitHub CI + read-only production inspection + temporary QA Worker deploy/rollback  
Decision: **GATE 0 NO-GO**

## 1. Decision precedence

The project owner explicitly instructed on 18 December to use the latest decision when records differ and ask when uncertain. The latest project decisions are:

- Initial Global Winrate 50.00%.
- Admin controls Global and Per User Winrate only.
- PROBABILITY only; BATCH_QUOTA removed.
- New round stake 100.00–50,000.00 Koin.
- Winning total multiplier 1.85x–1.95x including stake, equivalent to 85–95% profit.
- Loss consumes the full round stake.

These decisions amend only those exact fields of the earlier ZIP. The ZIP remains baseline for requirements not superseded by a later explicit decision.

## 2. Owner bootstrap QA and source review

PR #125 is merged into main:

- PR #125: https://github.com/aryaandrayugabali01-hue/bin/pull/125
- Merge commit: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`
- Exact-head CI #1924: **SUCCESS**, 412 pass, 0 fail, 0 skipped, 0 TODO.
- Main push CI #1925: **SUCCESS**.
- Four-way concurrent first Owner claim on Wrangler local D1: PASS.
- Full migration history applied to isolated local D1; production deployment job skipped.

Test guarantees one winner, three 409 losers, singleton guard tied to winner, exactly one Owner session/audit, loser Member sessions intact, and authenticated access through Owner route.

PR #102 remains OPEN/unmerged and stale/diverged from current main. Its older isolated D1 race test passed on its own head (381 pass, 0 fail, 0 skipped, 3 TODO), but its branch cannot be merged wholesale. Current-main concurrency regression is in main through PR #125. Review comments corrected the earlier product-contract misstatement and recorded why PR #102 must be reconciled, not merged as-is.

## 3. Owner production state — read-only

Cloudflare production remains:
- Worker `biner`, v89, 100% traffic.
- Deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- D1 `biner-db`, 28 migrations through `0028_winrate_multiplier_contract.sql`.

Aggregate Owner checks:
- Owner users 0; active Owner users 0.
- `owner_guard` 0; guard-to-owner matches 0; unexpired Owner sessions 0.
- Koin accounts, ledger, rounds, policies, policy audits and batch rows all 0.
- Production Worker secret metadata lacks `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY`.

The current Worker source defines two valid initial Owner paths:
1. Direct control account using `OWNER_USERNAME` + `OWNER_PASSWORD`; first login creates/adopts one guard-bound Owner control account. Subsequent login uses this direct pair.
2. Member promotion using `BINER_BOOTSTRAP_KEY`; an authenticated active Member becomes the single Owner, and subsequent login/recovery still requires direct Owner credentials.

These paths create materially different production Owner identity models. The designated Owner identity, eligible Member (if promotion), approver, secret custodians, recovery authority and emergency revocation authority remain **BELUM DIKETAHUI**. No Owner secrets were created, read or modified.

## 4. Market Reference candidate PR #124

PR #124 remains OPEN/unmerged:
- Current head: `91f478c7a54e48d9feed60ab81651de483c4c99d`.
- Exact-head CI #1941: **SUCCESS**, 438 passed, 0 failed, 0 skipped, 0 TODO. Full local D1 migration history applied; production deploy job skipped.
- Review P2 request-loop thread was fixed with per-symbol retry deadline, Retry-After handling, shared D1 lock/cache and 700-credit daily ceiling; thread resolved after exact-head CI passed.
- Earlier exact-head CI #1937 had 4 assertion failures (433/437 pass); #1940 had 2 test-fixture expectation failures (436/438 pass). The affected tests were corrected and CI #1941 reruns the current head.

Candidate implementation includes:
- Shared D1 cache `koin_market_cache` with atomic refresh lock per symbol/interval.
- Shared UTC daily request budget in `koin_market_usage_daily`; hard default cap 700 credits/day.
- 5-minute client quote cooldown and client retry backoff honoring provider `Retry-After`.
- Source candle freshness validation and stale fallback visibly labelled STALE.
- Exact metadata check for symbol/interval, OHLC validation and maximum 60 candle rows.
- External provider attribution linked near visible price blocks.
- Member-only market API; Koin round start/settlement does not read market price.

Migration `0034_koin_market_shared_cache.sql` is included on the PR branch only; not applied to main or production.

### Provider/legal blockers

Official Twelve Data documentation states its free Basic tier is internal/non-display only. Showing market data to Member/customer users in BINER requires a business plan such as Venture or Enterprise, and markets outside the US may need additional exchange/region approval. The app must attribute the data source; linked `Source: Twelve Data` attribution has been added in three visible UI states.

Exact availability and exchange mapping for `BTC/USDT` and `ETH/USDT` remains **BELUM DIKETAHUI** until authenticated symbol lookup with the account's provider entitlement. `XAU/USD` and `EUR/USD` are documented in provider catalogs. The account's commercial plan entitlement and `TWELVE_DATA_API_KEY` are not verified; production Worker has no such secret binding. PR #124 must stay unmerged until CI passes and provider license/pairs are evidenced or the owner chooses another data provider.

## 5. Cloudflare rollback control-plane rehearsal

A temporary Worker `biner-rollback-qa-20261218` was created specifically for this rehearsal with:
- no D1 binding, no secrets, no routes/custom domain;
- workers.dev disabled and previews disabled;
- test version 1 and test version 2 only.

Rehearsal:
1. Upload test v1; initial deployment routed 100% to v1.
2. Upload v2 and create a deployment routing 100% to v2; Cloudflare deployment record verified v2 at 100%.
3. Create a rollback deployment routing 100% back to v1; Cloudflare deployment record verified v1 at 100%.

The temporary QA Worker was then deleted. A follow-up GET returned 404 Worker-not-found, confirming cleanup. Production Worker `biner` active deployment/version/100% traffic were re-read and remained unchanged.

Result: **Cloudflare version-routing rollback mechanics PASS on an isolated QA Worker**. This is not a production `biner` rollback rehearsal, and it does not prove rollback of the production Worker with its actual bindings/configuration. Production rollback evidence remains PARTIAL.

## 6. Production D1 backup export

Cloudflare D1 export completed using the current production bookmark:
`0000038d-00000000-00005145-515403990c4a71ea19f6461ba3cb40dc`.

Cloudflare returned a completed D1-compatible SQL export named:
`25ca82bc-ff0a-48ef-8a53-71cfa9832485-0000038d-00000000-00005145-515403990c4a71ea19f6461ba3cb40dc.sql`.

The SQL file was not downloaded into the QA restore environment because only a short-lived signed storage URL was exposed, and that would transfer a production data export into an external URL-fetching service. Thus:
- Export generation: **PASS**.
- Download/checksum and isolated D1 import: **NOT VERIFIED**.
- Restore integrity/row-count comparison: **NO-GO**.

All production D1 checks stayed SELECT-only; Cloudflare returned zero rows written and `changed_db=false`. No production D1 restore/migration was attempted.

## 7. Overall Gate 0 decision

**GATE0_DECISION: NO-GO**

Closed in this run:
- Owner singleton concurrency regression is on main and exact-head CI passed.
- Main CI #1925 passed.
- QA Worker version-routing rollback control-plane rehearsal passed.
- Production D1 export job completed.
- Latest user product decisions are reconciled.

Still open:
1. Owner identity model and production secret custody must be chosen and approved.
2. Market provider business display license and exact USDT pair entitlement remain unknown; PR #124 current-head CI #1941 still pending at audit timestamp.
3. Production D1 export must be downloaded, restored to isolated D1 and compared before restore acceptance can pass.
4. Production `biner` Worker rollback rehearsal with its actual bindings/configuration remains unproven.
5. Live public HTTP and same-version screenshot baseline remain incomplete.
6. Production D1 still has 28 migrations, no Koin operational data, no Owner and no singleton guard; no Koin migrations or Owner bootstrap have been activated.

No production Owner, secret, migration, Koin balance/ledger/round, Worker version, traffic or public page was changed.

