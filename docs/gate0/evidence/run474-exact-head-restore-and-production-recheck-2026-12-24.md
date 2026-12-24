# Run 474 — Exact-head restore and production recheck

**Timestamp:** 2026-12-24 14:34:32 WIB (Asia/Jakarta) / 2026-12-24T07:34:32Z  
**Mode:** production read-only; QA isolated local D1  
**Authority ZIP:** `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive integrity:** PASS

## Repository and candidate

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`; prior audit head `5c76c1b1ff6b3761173003bb51ef0d3ae0303fa0`.
- PR #170 branch: `qa/gate0-owner-auth-clean-main-20261224-run468`.
- PR #170 base: main `242fe22363af465aa926dbb27acfd1e89f68d711`.
- PR #170 exact head: `ac0578cf36d11941dfa71f3c0e3b91313ff0016f`.
- PR #170 remains Draft. Review submissions: 0; inline review threads: 0; discussion comments: 0.

## Exact-head CI

- BINER CI run #2903, run ID `51530445599`, exact head `ac0578cf36d11941dfa71f3c0e3b91313ff0016f`: SUCCESS.
- Source packing: PASS.
- `npm run check`: PASS.
- `npm test`: 476/476 PASS, 0 failed, 0 skipped.
- Production deployment: SKIPPED.

## Exact-head production snapshot restore rehearsal

- Restore workflow #278, run ID `51530436078`, event `push`, exact branch and head match PR #170: SUCCESS.
- Production D1 export: read-only.
- Export size: 64,393 bytes.
- Snapshot SHA-256: `b803ad82b529062ee645fd6877a2a107135797433e449538099e0e732ecf75b5`.
- Snapshot baseline: D1 migration 0028.
- Snapshot integrity: PASS.
- Foreign-key check: PASS.
- Snapshot Owner count: 0; Owner guard count: 0; user count: 12.
- Restore, migrations and regression suite ran on isolated local D1 only.
- Restored clone migration history/integrity/foreign keys: PASS.
- Global Winrate seed 50.00%: PASS; one active Global policy row on the restored clone.
- Full exact-candidate test suite: 476/476 PASS.
- Workflow log explicitly confirms production D1 was exported read-only and restore/migrations ran only on isolated local D1.

## Fresh production Cloudflare/D1 read-only snapshot

- Worker: `biner`, active v89 at 100% traffic.
- Deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`.
- Active version ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`.
- D1 binding: `DB`; database `biner-db`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Applied migration head: 0028, `0028_winrate_multiplier_contract.sql`, applied at `2026-12-15 04:30:11`.
- Application tables: 24.
- Active Admin: 1; active Members: 11; Owner: 0; owner_guard: 0.
- Koin accounts: 0; Koin ledger: 0; Koin rounds: 0; policy versions: 0; policy batches: 0; legacy wallets: 18.
- `admin_user_assignments` table: absent.
- Production Worker binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `DB`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No Owner credential/bootstrap binding is present.
- All production D1 queries were SELECT-only; rows_written=0; no production database change.

## Trigger and runtime parity

- Production has `koin_policy_batches_no_delete`, but no INSERT/UPDATE retirement trigger for `koin_policy_batches`.
- Production stake trigger accepts 10,000–10,000,000 cents (100.00–100,000.00 Koin); the approved maximum is 50,000.00 Koin.
- Production settlement trigger validates RUNNING→SETTLED, immutable snapshot, planned MENANG/KALAH outcome, profit component 85–95, total multiplier 18,500–19,500 bp, and null payout_factor_bp.
- Deployed v89 source commit `2b4168843f69db3d09b3993bd6bd2bf1c3bfe51f` has an early API retirement guard: legacy deposit, withdrawal, exchange, Dipay invoice/callback and old finance routes return 410.
- The same deployed v89 UI still renders a Top Up tab and a clickable “Pratinjau Detail Top Up” action that opens a Top Up detail page. This is not the required inert disabled “Segera Hadir” placeholder. Current main has the disabled placeholder, but it is not deployed.
- Deployed v89 UI retains legacy finance view code in the bundle; Member route allow-list does not expose deposit/withdraw/exchange pages. API routes are rejected by the early 410 guard.

## Public baseline

- Cloudflare zone `biner.my.id`: active, not paused.
- Worker custom domain: enabled.
- DNS inventory: proxied AAAA record `100::`; TXT verification record present.
- Web search did not return the target application; direct web open returned an internal retrieval error. Public HTTP status and same-viewport screenshots remain BELUM DIKETAHUI.

## Gate 0 decision

Gate 0 remains **NO-GO**. Exact-head CI and restore rehearsal are now proven, but production parity is not: Owner/bootstrap absent, auth_epoch and Admin–Member assignment absent, 50,000 cap not live, batch INSERT/UPDATE retirement not live, deployed Top Up UI is not inert, public HTTP/screenshots incomplete, Market Reference account entitlement and exact symbol/freshness behavior unverified, and PR #170 has no independent review.

## Production impact

No production Worker deployment, D1 migration/write, user provisioning, balance, ledger, round, settlement, secret or public-page change was made.
