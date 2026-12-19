# Run 198 — BINER backend candidate conformance review

**Observed at:** 2026-12-15T08:23+07:00 (Asia/Jakarta)  
**Task IDs:** `G0-R198-PACKAGE-REVERIFY`, `G0-R198-PRODUCTION-DB-READONLY`, `G0-R198-ACTIVE-ROUTER-RECHECK`, `G0-R198-BACKEND-CANDIDATE-CONFORMANCE`  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Expected and recomputed SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — PASS.

## 1. Current production identity

- GitHub repository: `aryaandrayugabali01-hue/bin`; current `main`: `38c5998dcdb11eb49f3b150d4f19836ef637239c`.
- Current `src/index.js` blob inspected: `7223896e43dfb229afc0d0d1e7d84a41874dbd18`.
- Existing Cloudflare Worker: `biner`; control-plane diagram snapshot reports deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`, version `ddf1b80c-c201-4ddb-96a9-48b17369c575`, 100% traffic, custom domain `biner.my.id`.
- Existing D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- The current branch inventory confirms `audit/gate0-v11` already exists. No new repository, Worker, D1 or domain was created.

## 2. Current production backend evidence

Main-source inspection confirms:

- `GET /api/health` returns `mode=KOIN_PREVIEW`, `realExecution=false`, `legacyFeatures=DISABLED`, `koinEngine=NOT_CONFIGURED`, `adminWinrate=NOT_CONFIGURED` (`src/index.js`, lines 462–464).
- `GET /api/config` reports `rounds.enabled=false`, Koin engine and GLOBAL/PER_USER policy as `NOT_CONFIGURED`, and initial provisioning 0 (`src/index.js`, lines 466–467).
- The legacy wallet/deposit/withdrawal/exchange/trading/Dipay/MOU routes are short-circuited before authentication to HTTP 410 `LEGACY_FEATURE_DISABLED` (`src/index.js`, lines 408–447). Those handlers are not a usable Koin backend.
- No active main-router endpoint was found for Koin account/balance, Koin ledger, reserve, create/recover round, round history/detail, result/settlement, statistics, policy snapshot or Admin Winrate persistence.

A direct public web open for `/api/health` and `/api/config` was not accessible from the web capture tool in this run. Therefore this section records source/control-plane evidence, not a new live HTTP status claim.

## 3. Fresh D1 production read-only snapshot

The actual `biner-db` catalog and aggregate rows were inspected using SELECT-only D1 Studio calls:

- 19 user-visible table objects (18 application tables plus `d1_migrations`); 22 migration records, latest `0022_dipay_qris_invoices.sql`.
- Aggregate users: 1 Admin, 3 Member, 0 Owner; `owner_guard` rows 0.
- `wallets`: 18 rows; `ledger`: 0; `positions`: 0; `deposit_requests`: 0; `withdrawal_requests`: 0; `exchange_trades`: 0.
- `user_notifications`: 0; `idempotency_requests`: 0; `audit_logs`: 10; active sessions: 2.
- The live schema contains the legacy `wallets`, `ledger`, `positions`, financial request, auth, session, notification and control tables. It contains no Koin account/ledger/reservation, round, outcome, winrate-policy, batch or round-snapshot tables.

Every successful D1 statement was SELECT-only; D1 metadata reported `rows_written=0`. No DDL, DML, migration, seed, export, restore, account mutation or deployment was performed. `changed_db=false`.

## 4. Existing feature-candidate branches — conformance review only

These branches already exist in the same repository. They were inspected but not merged, rebased, deployed or modified.

### 4.1 `feat/winrate-effective-round-snapshot-20261215`

- Branch head observed: `0cee31148970e87bb58e1f846af373b65cdb735c`; compare against current `main`: 50 commits ahead, 0 behind.
- It includes `migrations/0023_koin_game_engine.sql`, `0024_winrate_round_policy_snapshot.sql`, `0025_winrate_snapshot_consistency.sql`, server-side Koin modules, member/admin route code, batch allocator, immutable ledger/policy/round triggers and snapshot consistency guards.
- **Blocking product mismatch:** `src/koin-engine-core.js` declares `FACTOR_MIN_BP=8500` and `FACTOR_MAX_BP=9500`; migration 0023 permits planned factors from 8500 to 9500; the implementation note explicitly says 0.85–0.95. The authoritative ZIP README requires the payout factor to be one of 0.89, 0.90, 0.91, 0.92, 0.93, 0.94, or 0.95. This candidate would permit a 0.85–0.88 win factor and fails the exact payout acceptance.
- The same candidate hard-codes symbols `XAUUSD.vxc`, `BTCUSD.vxc`, `CADJPY.vxc`, `EURUSD.vxc`, `EURCAD.vxc`, `XAGUSD.vxc`; durations `[15,30,45,60,300]`; and stake range 100.00–50,000.00. The active data contract explicitly marks supported durations and min/max stake as **BELUM DIKETAHUI** pending Gate 0 evidence. These constants cannot be treated as approved product facts without a source/decision.
- Candidate commit-status lookup returned no status contexts; no current exact-head passing CI result is asserted here.

### 4.2 `work/koin-ledger-core-20261214` / PR #58

- Branch head observed: `27d645a04e5c8e0351607f6a81e7bc63d3577de2`; compare against current `main`: 87 commits ahead, 14 behind (diverged).
- Its math module validates the required 0.89–0.95 set, integer-cent settlement and only MENANG/KALAH.
- **Blocking feature gap:** `src/winrate-service.js` explicitly rejects `BATCH_QUOTA` with `BATCH_QUOTA_NOT_READY` and supports only `PROBABILITY` (lines 235–240); `src/round-engine.js` similarly refuses round creation unless mode is `PROBABILITY` (lines 239–240). The active product contract requires both PROBABILITY and BATCH_QUOTA, including isolated GLOBAL and per-user batches. This branch is not a complete implementation.
- PR #58 is open and draft. It is not a released backend.

### 4.3 `feat/koin-engine-gate0-20261215` and older branches

- `feat/koin-engine-gate0-20261215` is 18 commits ahead / 0 behind current `main`, but its Koin core has the same `FACTOR_MIN_BP=8500` mismatch.
- `codex/biner-koin-backend-winrate`, `feat/gate0-koin-engine-winrate`, and `feat/gate0-koin-engine-winrate-v2` are diverged from the current main (27 commits behind in the branch comparisons) and are not safe integration bases without reconciliation.
- `fix/koin-ledger-integrity-2026-12-14` is a ledger-foundation candidate only; it is not the full round + policy + Admin Winrate backend.
- PR #62 (Owner bootstrap/session candidate) remains open and draft. Its CI/security-review state does not authorize production deployment or D1/account mutation.

## 5. Gate decision and production impact

**Gate 0 remains NO-GO.** A useful backend candidate exists, but neither inspected implementation branch presently satisfies the full locked contract: the snapshot candidate violates the exact payout-factor range and assumes not-yet-verified stake/duration constants; the ledger-core candidate does not implement BATCH_QUOTA. Production main still declares Koin and Winrate NOT_CONFIGURED, and production D1 still lacks the required schema.

No code, migration, test, public/auth page, Worker, D1, balance, ledger, round, settlement, user, session or secret was changed in this run. This review makes no claim that backend completion or release acceptance has been achieved.

**Next exact task:** `G0-R199-VERIFY-PR62-OWNER-BOOTSTRAP-REVIEW-AND-CURRENT-HEAD-REGRESSIONS`; retain the Gate 0 lock while completing the remaining Owner security review and external API-consumer evidence. Only after a documented Gate 0 GO may the Koin backend candidate be reconciled with the locked contract and implemented on a feature branch.
