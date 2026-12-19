# Run 305 — Owner bootstrap concurrency and production Gate 0 recheck

Audit timestamp: 2026-12-18T14:56:30Z (2026-12-18 21:56:30 Asia/Jakarta)  
Mode: isolated QA D1 regression + read-only production inspection  
Decision: **GATE 0 NO-GO**

## 1. Authority and product contract

Active package remains `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`, SHA-256 `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`. Root README is the highest product authority. The Gate 0 evidence record states:

- Both `PROBABILITY` and `BATCH_QUOTA` are required.
- Global batch and each Per User batch must be isolated.
- BATCH_QUOTA needs acceptance for batch size, remainder/rounding/partial batch and randomized order.
- Winning profit factor is random `0.89–0.95` in 0.01 increments, separate from Winrate and applied only after MENANG.
- Nominal stake minimum/maximum are **BELUM DIKETAHUI** in the active data contract.
- Policy versions/effective time/actor/reason/status/audit and immutable per-round policy snapshots are required.

This audit could not directly materialize the active ZIP bytes in the current runtime; the ZIP identity and package checks above are taken from the current Run 304 Gate 0 evidence record, not newly recomputed in this run.

## 2. Owner bootstrap QA — current-main regression merged

A narrow regression test was added to current main through PR #125:

- PR: https://github.com/aryaandrayugabali01-hue/bin/pull/125
- Base: `ab4c068338c2aa26f6c3dc43237b832b1d53afc3`
- Test head: `9c9485d5054e835275470abfca148654e434af13`
- Merge commit: `a50563416a4ae7a969aeba8c26a7555a7058b4a5`
- Exact-head CI run #1924: **SUCCESS** — 412 passed, 0 failed, 0 skipped, 0 TODO.
- Test `Concurrent Member Owner bootstrap claims exactly one singleton on isolated local D1`: **PASS**.
- Full D1 migration history applied to Wrangler local D1.
- Production Worker deploy job: **SKIPPED**.

The test config uses the current-main bootstrap-key-only first-claim path (no direct Owner credentials configured in the QA fixture), seeds four synthetic Members and hashed sessions, and issues four simultaneous `/api/owner/bootstrap` requests. It asserts exactly one HTTP 200; three HTTP 409 conflicts; only one active Owner; singleton `owner_guard` points to that winner; exactly one Owner session and one `OWNER_BOOTSTRAPPED` audit row; losing Members retain valid sessions and remain role `user`; and the winning Owner session can access a protected Owner route.

The existing PR #102 isolated-D1 concurrency test also passed on its own older head (CI #1484: 381 pass, 0 fail, 0 skipped, 3 TODO), including rollback on bootstrap-audit failure and rejection of rogue unguarded Owner sessions. PR #102 remains OPEN/unmerged and its branch is stale/diverged from current main. Its custody document marks production Owner identity/approver/custodians and the relationship between promoted Member identity and `OWNER_USERNAME` as **BELUM DIKETAHUI**. The current-main regression is now in main via PR #125; PR #102 itself is not required to merge the duplicate older implementation.

## 3. Production Worker and D1 — read-only observations

Cloudflare API observations:

| Item | Result |
|---|---|
| Worker | `biner` |
| Active Worker version | v89 |
| Worker version ID | `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b` |
| Active deployment ID | `f5623454-2c7c-451e-a0c2-fb59e28edff1` |
| Traffic | 100% to v89 |
| Production D1 | `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485` |

D1 reports exactly 28 applied migrations, latest `0028_winrate_multiplier_contract.sql`. Migrations 0031, 0032 and 0033 are not applied to production.

Read-only aggregate queries returned:

| Check | Result |
|---|---:|
| Owner users | 0 |
| Active Owner users | 0 |
| owner_guard singleton rows | 0 |
| Owner-to-guard matches | 0 |
| Unexpired Owner sessions | 0 |
| Koin accounts | 0 |
| Koin ledger rows | 0 |
| Koin rounds | 0 |
| Winrate policy versions | 0 |
| Winrate policy audit rows | 0 |
| Legacy batch policy rows | 0 |

Worker secret binding metadata lists only `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET`. The three required Owner bindings `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.

A current D1 time-travel bookmark was returned by Cloudflare. This proves a bookmark is available; it does **not** prove a completed export, isolated restore drill, or verified recovery. No restore or production write was attempted.

All production D1 inspection queries were SELECT-only; Cloudflare query metadata reported zero rows written and `changed_db=false`. No secret values were accessed.

## 4. Product-contract conflict on current main

Current main contains migrations 0031–0033 and source that conflict with the active package:

- 0031 inserts a Global Winrate seed of 50.00%; the active package does not establish that initial numeric default as mandatory.
- 0032 imposes a 50,000 Koin upper stake limit; the active contract says stake minimum/maximum are **BELUM DIKETAHUI**.
- 0028 and 0033 constrain the runtime to PROBABILITY and prevent new BATCH_QUOTA policies/batch rows, contrary to the active ZIP.
- Current settlement uses 85–95% profit (total 1.85x–1.95x including stake), while the active package requires 89–95% profit (total 1.89x–1.95x).
- Exact BATCH_QUOTA allocation details still need to be reconciled against the active package files; do not invent batch limits, quota rounding, or remainder behavior from migration schema names.

Therefore 0031–0033 and current main's payout contract are not approved for production application. Do not apply these migrations to production until a new additive migration/source change is reconciled to the active ZIP and passes exact-head isolated-D1 acceptance.

## 5. Current release decision

**GATE0_DECISION: NO-GO**

The Owner concurrency regression is now present in current main and passed exact-head CI. This closes the missing current-main reproduction test, but it does not authorize Owner provisioning or production activation.

Remaining release blockers:

1. Production Owner identity, eligibility, approver, secret custodians, recovery and emergency revocation authority remain unresolved.
2. Production Owner secret binding names are absent; Owner/owner_guard are uninitialized.
3. Active ZIP vs current-main BATCH_QUOTA and payout behavior conflict.
4. Initial Global Winrate numeric value and nominal stake bounds remain **BELUM DIKETAHUI** under the active ZIP.
5. Market Reference exact symbol/plan/quota/freshness/429 handling acceptance remains incomplete under Run 304.
6. Public HTTP baseline and same-version screenshot evidence remain incomplete.
7. D1 export + isolated restore drill and Worker rollback rehearsal remain unproven.

No production secret, D1 data/schema, Owner account, Koin balance/ledger/round, Worker version or traffic was changed. No production migration or deployment was initiated.

