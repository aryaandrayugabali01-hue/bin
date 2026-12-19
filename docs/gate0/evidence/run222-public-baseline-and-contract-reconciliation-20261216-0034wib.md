# Run 222 — Gate 0 public-baseline provenance and live-contract reconciliation

**Timestamp:** 2026-12-16T00:34:32.110+07:00 (Asia/Jakarta)  
**Authoritative ZIP:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected source name:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Manifest:** 64/64 files verified, 0 missing or mismatched; `unzip -t` PASS.

## Identity

- Main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch pre-run: `f0aed22d8399cc1260e1407f2a0a60ff90dbdf9d`.
- Worker `biner` v89, version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain `https://biner.my.id`; D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Worker version metadata has no source commit annotation. Cloudflare Builds API lookup by active version ID returned `builds: {}`; exact deployed source commit is **BELUM DIKETAHUI**. Main HEAD's latest commit is documentation-only, which does not prove deployed source equivalence.

## Public baseline

The repository-designated production reference is `baseline/public/README.md` on `qa/gate0-local-d1-migration-check`, commit `81f0b2817b06e65c951cbd7496e6364c9459ef5f`. It identifies real production captures from 11 December 2026 and says to preserve them as the visual reference.

Current comparison metadata `docs/gate0/evidence/public/run215-20261215/metadata.json` has blob SHA `8ff9854666f2f70d54ade97b6f809c4fdbdf70e4`; captured `2026-12-15T12:39:24.166Z`, Worker v89/100%, HeadlessChrome 159.0.8154.59, DPR 1, full-page JPEG quality 60.

| Pair | Normalized MAE | Changed pixels | PSNR |
|---|---:|---:|---:|
| Home 360×800 | 0.003038 | 0.950% | 30.02 dB |
| Home 390×844 | 0.003028 | 0.949% | 29.97 dB |
| Home 430×932 | 0.003038 | 0.913% | 29.79 dB |
| Home desktop 1440×1000 | 0.002086 | 0.602% | 31.33 dB |
| Privacy 390×844 | 0 | 0% | exact |
| Terms 390×844 | 0 | 0% | exact |

The same metadata records 40 route checks: 38 HTTP 200, `/sitemap.xml` HTTP 404, and the deliberately invalid MOU UUID HTTP 410; all 22 source-defined static assets returned HTTP 200. This supersedes stale Run 220/221 notes saying pixel diff was not run. Overall public baseline remains PARTIAL because the historical reference does not record browser build/DPR, Admin/Owner login numeric diffs are absent, and positive MOU bearer-signing is BELUM DIKETAHUI. A new Browser Rendering screenshot request in this run was rate-limited (HTTP 429); no new screenshot is claimed.

## Production D1

Applied Koin migrations are 0026, 0027 and 0028 only; 0029 and 0030 are not recorded as applied. Read-only counts: Koin accounts 0, ledger 0, policy versions 0, policy audit 0, batches 0, rounds 0, Owner guard 0, active Owner 0, legacy wallets 18, deposits 0, withdrawals 0, exchange trades 0. The singleton policy-control row exists and is unpaused, but no policy version exists. D1 Studio reports `rows_written=0`; `changed_db=false`.

Production triggers reject BATCH_QUOTA round inserts, enforce 85–95% profit / 1.85x–1.95x total, and enforce 100.00–100,000.00 Koin stake bounds.

## Active ZIP versus main

The active ZIP requires PROBABILITY and BATCH_QUOTA, profit factor 0.89–0.95, and does not define a 100.00–100,000.00 stake bound or a numeric 50% initial Global default. Current main hardcodes PROBABILITY, uses 85–95% profit, and has migrations 0026/0027/0028 enforcing the unsupported stake/payout constraints. Migration 0029 seeds 50% but is not applied. Main's Run 206 note that BATCH_QUOTA was removed conflicts with the active ZIP and is superseded by the current instruction.

Current `src/market-data.js` maps GOLD/PAXG to a PAXG proxy, has no EUR/USD mapping, and omits 30m. This does not meet the ZIP's XAU/USD, EUR/USD and 30m visual-reference requirements.

## PR, CI and recovery

PR #102 remains OPEN/unmerged at head `e5d20905b4afb343ba25251f740536b5328be3a2`, base `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`. Actions #1320 / run `49572372514` passed 30 local migrations, `npm run check`, and `npm test` 364/364; production deploy SKIPPED. Review submissions 0, review threads 0, reviewers requested none.

The active manual workflow `.github/workflows/biner-gate0-production-restore.yml` exports production D1 read-only to ephemeral runner storage, restores into local D1, applies migrations, verifies, runs tests and deletes the SQL files. It has no `confirm_production_export` input, contrary to older audit notes. It was not dispatched; the connected GitHub actions do not expose workflow dispatch. No matching D1 backup/restore artifact was found among six listed Actions artifacts.

## Change boundary

No public/auth source, Worker, production D1, balances, ledger, rounds, settlements, users, sessions or secrets changed. All D1 operations were SELECT-only.

**Decision: GATE 0 NO-GO.** Database/outcome contract, market reference, Owner readiness/review, source-to-deployment mapping and restore acceptance remain unresolved.
