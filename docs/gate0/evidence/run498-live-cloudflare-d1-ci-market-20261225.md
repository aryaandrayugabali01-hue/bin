# Run 498 — live Cloudflare, D1, CI and market evidence

**Timestamp:** 2026-12-25T13:25:05+07:00 (Asia/Jakarta)  
**Authority:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository:** `aryaandrayugabali01-hue/bin`  
**Main:** `242fe22363af465aa926dbb27acfd1e89f68d711`  
**Audit branch pre-update:** `audit/gate0-v11` @ `9503ce9168780d95240fba7a0ca492977e0db95a`

## 1. Authority verification
- Exact Library ZIP materialized and SHA-256 matched.
- `unzip -t` returned no errors; archive contains 65 entries.
- Root README and the priority plan/product/Admin Winrate documents were reopened. Later BOS overrides remain applied only to their stated scope.

## 2. Live Worker architecture
- Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic.
- Deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Domain `biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- workers.dev `biner.premiumdigital-id.workers.dev` is still enabled; cron is `* * * * *`; logs/traces enabled; previews disabled.

## 3. Production D1 read-only evidence
- `sqlite_master`: 60 objects, comprising 24 application tables and 36 triggers.
- Latest migration: `0028_winrate_multiplier_contract.sql`.
- Active Owner 0; owner_guard 0; Koin accounts 0; Koin ledger 0; Koin rounds 0; policy versions 0; policy audit 0; policy batches 0; legacy wallets 18.
- Aggregate SELECT metadata: rows_read 31, rows_written 0, changes 0, changed_db false.
- No production DDL/DML/migration was issued.

## 4. GitHub exact-head QA
- Audit branch commit `9503ce9168780d95240fba7a0ca492977e0db95a`: CI #3114 / run `51732565883` SUCCESS; 426/426 tests, 0 failed, 0 skipped; local migration validation PASS; deploy SKIPPED.
- PR #170 candidate `38469820f91c576e0a3ed95102d6a66a19417495`: CI #3113 / run `51732378500` SUCCESS; 480/480 tests, 0 failed, 0 skipped; local migration validation PASS; deploy SKIPPED.
- Candidate isolated production-snapshot restore #425 / run `51732375514` SUCCESS; read-only production export and exact 0028 precheck PASS; isolated local restore/candidate migrations, integrity, foreign keys and Global policy checks PASS; 480/480 tests; temporary snapshot removed.
- PR #170 remains Draft/open/unmerged; formal review submissions 0; inline review threads 0.

## 5. Candidate release/rollback boundary
- Candidate deployment workflow requires explicit release, D1 migration and Worker deploy approvals, exact audit HEAD with `GATE0_DECISION: GO`, backup/restore PASS evidence, Worker rollback PASS evidence and a change reference.
- Production deployment is restricted to manual dispatch on main. Worker deploy precedes D1 migration. Cloudflare token is step-scoped to preflight/deploy/migration.
- The exact v89 compatibility regression proves v89 is unsafe after migrations 0035/0039/0040. The retained schema-aware candidate passed only the isolated clone rehearsal; no production candidate version or accepted production rollback target exists.

## 6. Public and market checks
- Fresh web retrieval of `/`, `/privacy`, `/terms`, `/admin/login` and `/owner/login` returned tool-level inaccessible responses without HTTP status. This is not an origin outage finding. No screenshot was produced.
- Twelve Data business plans permit commercial external display subject to exchange licensing; non-US price data needs additional approval and redistribution requires separate agreement. Individual plans are personal/internal use only. Official sources: https://twelvedata.com/pricing-business and https://twelvedata.com/pricing
- Binance API Market Data Terms v1.0, updated 4 December 2026, states non-commercial CC BY-NC-SA 4.0 licensing and requires a separate written enterprise licence for commercial utilization: https://bin.bnbstatic.com/static/cms/cg08ou2ak0tn7mcplvfg/file/357e770240217327e18cb0709bffb5012253c00efaa7b52eb96add4d2fdb99c9.pdf
- BINER's actual provider, plan, exchange rights and commercial classification remain BELUM DIKETAHUI.

## 7. Decision and change boundary
**GATE0_DECISION: NO-GO.** Production migration parity, Owner/bootstrap and assignment/auth-generation parity, independent review, complete public baseline, Market Reference rights/freshness, production rollback acceptance and live Koin acceptance remain open.

No public/auth source, production Worker, D1, secret, binding, domain, traffic, user, balance, ledger, round or settlement was changed.
