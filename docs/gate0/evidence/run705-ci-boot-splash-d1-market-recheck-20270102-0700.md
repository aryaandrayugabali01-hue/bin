# G0-R705 — CI, boot-splash, market and production D1 recheck

**Timestamp:** 2027-01-02T07:00:00+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Integrity:** `unzip -t` PASS; embedded MANIFEST.json 64/64 files match byte lengths and SHA-256.

## 1. Repository and production identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`.
- Audit branch: `audit/gate0-v11`; branch head before this evidence update: `0424ba27a363b4331ab15a07c3f29a2e9736c69a`.
- Production Worker: `biner`, version **v95**, 100% traffic.
- Active version ID: `64964be0-4b03-451b-a4ab-f89bad948723`; deployment ID: `836d7011-5551-432f-9756-cbd4b7406a8e`.
- Deployed source lineage: PR #176 commit `f7d53334da560831c409a8425130416a13dce748`.
- D1: `biner-db`, binding `DB`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 2. PR #176 CI failure and minimal candidate correction

Before the correction, exact-head commit `005793a7230f0b7999234e816721c835d7eaeddb` had:
- Biner CI run #53218456157: **603 passed, 1 failed, 1 skipped**.
- UI Boot/Mobile QA run #53218456200: **603 passed, 1 failed, 1 skipped**.
- The sole failing assertion was `tests/source.test.mjs:254`, test “Landing and boot splash use the logo-only breathing fade on a neutral white canvas”. It expected no `class="nx-boot-caption"`; `src/ui.js` still rendered the caption.

A minimal candidate correction was committed to the existing PR #176 branch `arena/02e8dc21-bin`:
- Commit: `dba2f0a93edd8213631b6e052f58ccb56d187584`.
- File: `src/ui.js` only.
- Change: remove the visible “MEMUAT BINER” caption; retain the existing logo and `nx-boot-breathe` animation, neutral white splash canvas and existing hide timing.
- The change is on the unmerged candidate branch only. It has not been deployed to production.
- Post-fix exact-head Biner CI #53219760880 and UI Boot/Mobile QA #53219760896 were in progress at evidence capture; no PASS is claimed.
- Production Live Observation #53219755392 completed SUCCESS. It checked the deployed Worker, not the unmerged source change.

## 3. Live observation

The successful production observation used a 393×852 mobile emulation against the current production Worker:
- workers.dev: `/` 200; `/api/health` 200; `/api/ready` 503 / `NOT_READY`; `/api/config` 200; unauthenticated Member instruments, auth/me and Top Up probes 401.
- Custom domain `biner.my.id`: all tested paths returned Cloudflare challenge 403; origin behavior through the custom domain remains unverified.
- Browser: document readyState complete, splash present then hidden, logo present, `nx-boot-breathe` animation present, old spinner animation absent, orbit SVG absent, no page errors. One console 401 was recorded.
- Artifact: `production-live-observation`, ID `18433112884`, ZIP SHA-256 `7254746671461b7f2953e6741e87f70417efe624e2b0c1340eee5a0c107846a3`.
- The browser sample is an additional 393×852 observation, not a same-viewport comparison against the accepted 360/390/430 baseline. Splash caption visibility was not assessed because the splash was already hidden at inspection time.

## 4. Production D1 read-only recheck

- Applied migration head: `0028_winrate_multiplier_contract.sql`.
- SQL catalog: 24 application tables and 34 triggers (26 table objects including SQLite internal objects).
- Owner=0; owner_guard=0; active Admin=0; closed Admin=1.
- `admin_user_assignments` absent; `users.auth_epoch` and `sessions.auth_epoch` absent.
- Koin accounts, Koin ledger, rounds, policy versions and policy audit rows all 0.
- Stake trigger still permits 10,000–10,000,000 cents (100.00–100,000.00 Koin), above the approved 50,000.00 maximum.
- Round and policy CHECK constraints still admit `BATCH_QUOTA`; the batch table has only a no-delete trigger. Separate insert triggers reject BATCH_QUOTA for new policy/round rows, but the schema retirement is incomplete.
- Round symbol CHECK still contains six legacy `*.vxc` values rather than the approved four visual references.
- Settlement trigger's 85–95 profit component and 18,500–19,500 bp total-return checks align with the 19-Dec correction.
- All D1 statements were SELECT-only. `rows_written=0`; `changed_db=false`.

## 5. Market source mapping

- Current main `src/market-data.js` blob: `bc918d5466e2a308682e8bd54561ed3f8d0c2357`.
- Providers: Kraken, Binance and CoinGecko. The current ticker snapshot requires PAXG, BTC, ETH, BNB, SOL and XRP, then appends USDT. It returns 24-hour ticker data, not OHLC data for the approved 1m/5m/15m/30m/1H intervals.
- Current main `src/koin-engine.js` blob: `07a9fea0b6a4a8b0b222da3aff28221cf8c749b4`; new-round validation accepts BTC/USDT, ETH/USDT, XAU/USD and EUR/USD and stake 100.00–50,000.00 Koin.
- The generic ticker provider does not prove the required four-symbol × five-timeframe visual feed. Runtime mapping, provider entitlement, freshness/stale behavior and all 20 combinations remain BELUM DIKETAHUI.

## 6. Gate decision and production boundary

**GATE 0: NO-GO.** Critical blockers remain production/main parity, Owner custody and re-authentication, Admin assignment isolation, public visual baseline comparison, complete Market Reference runtime acceptance, and isolated D1 restore/Worker rollback verification.

No production Worker deployment, D1 migration/write, secret/binding change, user provisioning, balance, ledger, round or settlement mutation occurred. No approved public page content was changed. The only source change was the unmerged PR #176 boot-splash candidate correction described above.
