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

## 2026-12-24T08:00+07:00 — Latest Cloudflare artifact and restored-candidate reconciliation

### Authoritative active Worker artifact

The Cloudflare Workers Versions and Deployments APIs were re-read directly. The active deployment still assigns 100% traffic to version 89.

- Active deployment ID: `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created `2026-12-15T04:30:16.168586Z`.
- Active version: `89`, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, created `2026-12-15T04:30:15.055542Z`.
- Cloudflare version `resources.script.etag`: `5b0ad7fa6590e08417c2931038368440f0538f78268ab7cb541d012e50722ca6`.
- Latest read-only `GET /accounts/{account_id}/workers/scripts/biner` multipart response: 2,570,802 bytes; response SHA-256 `98448975e6dce75325592dbdd7a8a9f7544eabc0ef4ded9775a304a84ce790a6`.
- Multipart parts: `index.js` (1,204,895 bytes; SHA-256 `da2456a6586d948b2b6270a2b3e8189fbd49097a80e71108f71a1e1b2b99f5f7`) and `index.js.map` (1,365,540 bytes; SHA-256 `148e7bd4b18a18c8d1ec089705861855f78f77b9c4a24b68bef3520c641d2742`). The multipart response digest is a capture fingerprint; the Cloudflare version ETag remains the authoritative platform identifier.
- Version bindings: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, and D1 `DB`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY`, `DIPAY_API_KEY`, or `DIPAY_SANDBOX_API_KEY` binding is present in version 89.

### Direct source proof for rollback failure

The current downloaded v89 `index.js` contains these unscoped paths:

```sql
-- currentUser() in Worker v89
SELECT u.id, u.phone, u.display_name, u.role, u.status, u.created_at,
       u.bank, u.account_number, u.account_name, u.is_verified
FROM sessions s
JOIN users u ON u.id=s.user_id
WHERE s.token_hash=? AND s.expires_at>? AND u.status='ACTIVE'
LIMIT 1;
```

The v89 resolver does not compare `sessions.auth_epoch` with `users.auth_epoch`.

```sql
-- GET /api/admin/users in Worker v89
SELECT id,phone,display_name,role,status,created_at,is_verified
FROM users
ORDER BY created_at DESC
LIMIT 200;
```

There is no active-assignment predicate in this query. The v89 Admin Koin overview also aggregates all `koin_accounts` and `koin_rounds` globally; its provisioning path selects a Member by ID and role/status without an assignment predicate. Candidate migration 0039 introduces assignment-aware enforcement, but it cannot retrofit missing application-level read scoping into v89.

The downloaded v89 bundle contains none of `auth_epoch`, `admin_user_assignments`, `koin_topup_orders`, `TOPUP_CREDIT`, or `DIPAY_MIN_TOPUP_IDR`. Its `/api/config` source advertises `maximumPerRound: 1e5`, `durationsSeconds: [15,30,45,60,300]`, and `topUp: "DISABLED"`. Its Member Arena hardcodes the six legacy `.vxc` symbols. These behaviors conflict with the Revisi 8 contract and the candidate migrations/runtime.

### Read-only production D1 state at this recheck

- Latest migration: `0028_winrate_multiplier_contract.sql`.
- Users: 12 total; 1 active Admin; 11 active Member; 0 Owner.
- `owner_guard`: table exists, 0 rows.
- `users.auth_epoch` and `sessions.auth_epoch`: absent.
- `admin_user_assignments`: table absent.
- `koin_topup_orders`: table absent.
- `koin_accounts`, `koin_ledger`, `koin_rounds`: tables exist, each 0 rows.
- Each D1 inspection query was SELECT-only; metadata reported `rows_written=0` and `changed_db=false`.

### Restore rehearsal #177 mapped to the current candidate

Restore run `51429600382` (#177), triggered by push commit `e147bebeb67835d7ae81f8ccdc2a62ae45880ba8`, completed successfully after exporting the production D1 snapshot read-only and restoring/migrating only the isolated local clone.

- `BACKUP_RESTORE_VERIFIED: PASS`
- `RESTORED_LOCAL_MIGRATION_HISTORY: PASS`
- `RESTORED_LOCAL_INTEGRITY_CHECK: PASS`
- `RESTORED_LOCAL_FOREIGN_KEYS: PASS`
- `CANONICAL_KOIN_SYMBOL_SCHEMA: PASS`
- `ADMIN_MEMBER_ASSIGNMENT_SCHEMA: PASS`
- `GLOBAL_POLICY_STATE: CONFIGURED`
- `npm run check && npm test`: 485/485 passed, 0 failed.

The restore-trigger commit's blobs are identical to the current PR #166 candidate for migrations 0035, 0038, 0039, 0040, and 0041; `src/index.js`, `src/koin-topup.js`, `src/admin-member-assignment.js`, `src/config/catalog.js`, `scripts/verify-restored-production-d1.mjs`, and `package.json`. The UI file differs because PR #166 later corrected the bottom-navigation label to Home; current exact-head CI #2817 passed 489/489 tests after that UI correction. Therefore run #177 is valid evidence for the candidate's database migration chain and backend runtime blobs, but it is not a rollback test of Worker v89.

### Final rollback decision

`BACKUP_RESTORE_VERIFIED: PASS`

`WORKER_ROLLBACK_VERIFIED: FAIL`

Worker v89 is not an acceptable rollback target once the candidate schema is applied. The failure is evidenced by the deployed v89 artifact itself: it does not enforce auth generation or Admin–Member read scope, does not implement the new twelve-symbol contract, and has no paid Koin Top Up endpoint. Release must remain blocked until a rollback-capable Worker build that understands the migrated schema is separately built and tested against this restored clone.

No production Worker, D1, user, session, account balance, ledger, round, payment, binding, secret, route, or traffic configuration was changed by these checks.
