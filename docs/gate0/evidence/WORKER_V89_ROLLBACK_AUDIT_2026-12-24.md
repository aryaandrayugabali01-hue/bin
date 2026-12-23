# Worker v89 Rollback Compatibility Audit

**Date:** 2026-12-24  
**Result:** `WORKER_ROLLBACK_VERIFIED: FAIL`  
**Scope:** Read-only inspection of the currently deployed BINER Worker source and production D1 schema. This is a static compatibility audit, not a claim that the old Worker was executed against a migrated production clone.

## Source identity

- Worker: `biner`
- Active production version: `89`
- Version ID: `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`
- Active deployment: `f5623454-2c7c-451e-a0c2-fb59e28edff1`
- Deployment traffic: `100%`
- Read method: Cloudflare Worker Script GET endpoint, read-only.
- Retrieved multipart source size: `2,571,433` bytes.
- SHA-256 of retrieved multipart source: `7fea00ed3868be1a9b628417104664b9527e9d2d8680e1c94bd1a9e77c831d9f`
- Source map includes `src/index.js`, `src/koin-engine.js`, and `src/ui.js`.

## Confirmed incompatibilities

### 1. Member/Admin assignment isolation is absent

The v89 `GET /api/admin/users` handler runs:

```sql
SELECT id,phone,display_name,role,status,created_at,is_verified
FROM users
ORDER BY created_at DESC
LIMIT 200
```

There is no `admin_user_assignments` lookup or assignment predicate in this handler. The route only performs the role check for Admin.

The candidate schema and v1.1 access model require Member access to be scoped by active Admin assignments. Rolling v89 back after that release would re-expose the global Member list to each Admin.

### 2. v89 uses a retired six-symbol market catalog

The v89 Koin engine accepts:

- `XAUUSD.vxc`
- `BTCUSD.vxc`
- `CADJPY.vxc`
- `EURUSD.vxc`
- `EURCAD.vxc`
- `XAGUSD.vxc`

The candidate's canonical catalog contains the approved 12 symbols without the `.vxc` suffix and excludes the two legacy symbols `CADJPY` and `EURCAD`. Candidate migration `0038_koin_market_master_v3_symbols.sql` changes the market-symbol contract. Requests from v89 using its old symbols are not compatible with that contract.

### 3. v89 re-enables 5-minute rounds and the old stake ceiling

The v89 Koin engine accepts durations `[15,30,45,60,300]` and allows a maximum stake of `100,000.00 Koin`.

The current candidate contract limits the stake to `50,000 Koin` and keeps 5-minute Hybrid disabled until Resolution Feed evidence is accepted. Candidate migration `0032_koin_max_stake_50000.sql` and current runtime readiness therefore do not match v89 behavior.

### 4. Authentication generation and paid Top Up support are absent

The retrieved v89 source map contains no references to:

- `auth_epoch`
- `admin_user_assignments`
- `koin_topup_orders`
- `TOPUP_CREDIT`

The candidate adds `auth_epoch`, assignment isolation, and Dipay QRIS Koin Top Up via migrations `0035`, `0039`, and `0041`. The v89 source has no matching Top Up-order/ledger-credit implementation. Its legacy Dipay callback path is guarded as retired.

## Production schema checkpoint

A read-only query of production D1 showed the latest applied migration as:

`28 / 0028_winrate_multiplier_contract.sql`

At that checkpoint, the candidate-only `admin_user_assignments` and `koin_topup_orders` tables were absent. The active production Worker remains v89 on 100% traffic.

## Gate decision

`WORKER_ROLLBACK_VERIFIED: FAIL`

**Do not use Worker v89 as the rollback target after applying candidate migrations `0035` through `0041`.** A code-only rollback would restore a Worker that does not implement the candidate auth-generation, Admin assignment, symbol, stake, duration, and Top Up contracts.

A compatible rollback target must be built and tested against a restored production snapshot after the complete candidate migration chain. The test must include real application behavior, including Admin assignment-scoped Member reads, Member session generation, supported market instruments, round limits, and paid Top Up order/callback/ledger behavior.

## Safety boundary

This audit performed no production D1 write, migration, Worker upload/deployment, traffic split, secret update, route change, or balance mutation. The raw Worker source and production data are not committed to this repository; only the SHA-256 and compatibility findings are recorded.
