# Gate 0 Run 648 — live D1, Owner custody, candidate QA and public baseline recheck

**Timestamp:** 2026-12-31T02:31:15+07:00 Asia/Jakarta  
**Task:** G0-648-LIVE-D1-OWNER-QA-PUBLIC-RECHECK  
**Mode:** production read-only + isolated QA; no production mutation.

## Authority and identity

- Re-materialized Library package `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip` (original `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`).
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.
- ZIP CRC: PASS; manifest: 64/64 internal file hashes PASS.
- Active later BOS overrides retained: PROBABILITY only; BATCH_QUOTA retired; max stake 50,000.00 Koin; Global default 50.00%; profit component 0.85–0.95 (step 0.01), total return 1.85x–1.95x. No Koin cash value or conversion.
- Current main: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Audit branch before this evidence update: `06a279e44979cfa60f2b1d84db80229c1554f8be`.
- Production Worker `biner`: active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Production D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`; applied migration history ends at `0028_winrate_multiplier_contract.sql`.

## Production D1 read-only findings

All SQL statements were SELECT/PRAGMA only. Each returned `rows_written=0` and `changed_db=false`.

- Aggregate users: 1 Admin/CLOSED, 5 User/ACTIVE, 11 User/CLOSED; Owner=0 and active Admin=0.
- `owner_guard` exists with 0 rows.
- `admin_user_assignments` table is absent.
- `users.auth_epoch` and `sessions.auth_epoch` columns are absent.
- Koin accounts=0; Koin admin operations=0; Koin ledger=0; Koin rounds=0; Koin policy versions=0; Koin policy audit=0; Koin batch rows=0.
- Legacy wallets=0; legacy ledger=0; deposit requests=0; withdrawal requests=0; exchange trades=0.
- `koin_round_validate_stake_bounds` enforces 10,000–10,000,000 cents (100.00–100,000.00 Koin). Approved maximum is 5,000,000 cents (50,000.00 Koin).
- Production `koin_policy_versions` CHECK still permits `BATCH_QUOTA`; the persisted schema is not at the fully retired contract.
- `koin_round_reserve_stake` moves available Koin to reserved and inserts `ROUND_RESERVED`; there are currently no Koin account/ledger/round rows.
- No migration, DDL, DML, provisioning, balance, ledger, round or settlement mutation was performed.

## Owner custody and release protection

- Cloudflare Worker settings binding names/types only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `DB`.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. No secret values were read.
- GitHub main branch metadata: `protected=false`.
- Production environment required-reviewer and prevent-self-review protection remain unverified; the previous environment lookup returned HTTP 404.
- PR #170 has zero formal reviews and zero review threads. The second connected GitHub identity has repository permission `none`; it cannot provide an independent review.
- The audit branch is 1,841 commits ahead / 0 behind main with 300+ changed paths. It remains an evidence branch, not a clean merge candidate.

## Candidate QA evidence

- PR #170 current head: `98128360dd1ee4eb9acb31876a3b71f74031f6f8`; base SHA `242fe22363af465aa926dbb27acfd1e89f68d711`; 189 commits, 61 changed files, 4 commits behind current main, `mergeable=false`, Draft.
- Source head tested by the latest candidate workflows: `7e924972a947b264eba9e95d83c922e8406a3fe8`. Compare confirms the only later commit to PR head `98128360` changes 8 documentation lines in `docs/BINER_EXECUTION_STATE.md`; runtime source is unchanged.
- Restore workflow `52789285372`: SUCCESS, 520/520 tests; production snapshot exported read-only and restored only to isolated local D1.
- Owner/Admin/Global-50 workflow `52789285067`: SUCCESS, 519 passed, 0 failed, 1 skipped. The skipped Admin A/B restored-D1 HTTP integration is executed by the separate restore workflow above, where it passed.
- These results close the prior candidate-only `SESSION_GENERATION_CHANGED` regression. They do not establish production Owner custody or production schema parity.
- Main CI `52756784966`: 419/419 PASS; deployment skipped.

## Public baseline revalidation

- Cloudflare Browser Rendering content for `https://biner.my.id/`: HTTP 200, title `Biner | BINER`.
- `https://biner.my.id/privacy`: HTTP 200, title `Kebijakan Privasi | BINER`.
- Further Browser Rendering requests for `/terms`, `/admin/login`, `/owner/login`, `/manifest.webmanifest`, and `/favicon.svg` were rate-limited by the Browser Rendering API with HTTP 429. No origin status is inferred for those routes.
- Existing public baseline workflow was triggered by commit `06a279e44979cfa60f2b1d84db80229c1554f8be`: run `52824160898`. At this evidence timestamp Chromium installation passed and the route/screenshot capture step was IN_PROGRESS.
- Biner CI on the same audit commit: run `52824160835`. Full isolated D1 migration passed; source/regression validation was IN_PROGRESS. No result is claimed until the workflow completes.
- Public/auth source was not modified. No new screenshot artifact is claimed by this evidence.

## Decision

**GATE 0: NO-GO.**

Critical blockers remain: Owner custody and Owner bindings, production auth_epoch/assignment schema, 50,000 Koin cap and full BATCH_QUOTA schema retirement, PR #170 mainline reconciliation and independent review, protected production environment, market provider rights/feed acceptance, accepted schema-aware live rollback, fresh complete public baseline, and full live acceptance.

No production Worker, D1, secrets, bindings, domain, traffic, users, balances, ledger, rounds, settlements or public/auth pages were changed.



## Run 648 follow-up — public screenshot comparison and Market Reference

- Route status workflow `52824160898`: 28/28 matched prior statuses; 17/17 Playwright screenshots blocked by Cloudflare Edge 403. No origin status inferred from the screenshot 403 responses.
- Current root PNGs stored in the audit branch: mobile 390x844 SHA-256 `f983c1f72e0ff8a847b59b3375c9dda6cf8164c19f23c8cdbcdc39d886b0d61b`; desktop 1440x900 SHA-256 `fc47ed49f12171b6bbb57e6498338a0658d164d488bf206c48eef5fb22f265a0`.
- Screenshot comparison run `52825481197`: SUCCESS, 26 compared, 23 pass, 3 review, 0 fail. Run648 mobile global/local SSIM 0.984076/0.962772; desktop 0.987234/0.967855; both meet >=0.98 global and >=0.95 local thresholds. Artifact `18271422555`, SHA-256 `8a61bb929ae35f2cb2be1a90c04743932bcc1743eef6150ceae3b738d86cda17`.
- Live production `GET /api/market`: HTTP 200, Kraken source, live=true, stale=false; pairs PAXGUSDT/BTCUSDT/ETHUSDT/BNBUSDT/SOLUSDT/XRPUSDT/USDT; 24h ticker only. No XAU/USD, EUR/USD or required timeframe series.
- Main `src/market-data.js` uses Kraken primary, Binance then CoinGecko fallback; cache TTL 5s, stale ceiling 60s. Main `src/koin-engine.js` has no market-price dependency and validates the four approved symbols.
- Provider terms: Kraken prior permission for certain non-personal commercial market-data use; Binance market-data licence is non-commercial unless a written enterprise licence is executed; CoinGecko Demo/free is not commercial and paid public display requires attribution. Twelve Data Venture/Enterprise supports external display; pricing starts at $149/month monthly or $124/month annual, and Enterprise+ is required for redistribution. Current project entitlement remains BELUM DIKETAHUI.
- Main-source outcome validation confirms PROBABILITY only, profit component 85–95%, total multiplier 1.85x–1.95x, stake 100–50,000 Koin and required round symbols/durations. Production D1 parity is still absent.
- Biner CI runs `52825481271` and `52825490873` had full local migration PASS; source/regression step remained IN_PROGRESS at evidence capture.
