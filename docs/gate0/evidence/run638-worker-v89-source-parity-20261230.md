# Run 638D — active Worker v89 source parity

Timestamp: 2026-12-30T21:43:57+07:00 Asia/Jakarta

## Version identity

- Worker: `biner`
- Latest version: 89, ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`
- Active deployment: ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Read-only Cloudflare `GET /accounts/{account_id}/workers/scripts/biner/content/v2` returned 2,570,868 bytes. Latest versions endpoint confirms v89 is the latest version and matches the active deployment.

## Verified active-source signals

- Present: GLOBAL, PER_USER, effectiveWinrateBp, globalPolicyVersion, policySnapshot/snapshot_json, GLOBAL_PAUSED, MENANG, KALAH, PENDING, PROCESSING, idempotency_key, PROBABILITY.
- Absent: BATCH_QUOTA, DRAW, SERI, BATAL, EXPIRED, CANCELLED, CANCELED, RECONCILIATION.
- Payout constants: `MIN_WIN_PROFIT_PERCENT = 85`, `MAX_WIN_PROFIT_PERCENT = 95`, `MIN_TOTAL_MULTIPLIER_BP = 18500`, `MAX_TOTAL_MULTIPLIER_BP = 19500`. The policy update rejects client-provided `payoutFactor` among unsupported fields. This confirms the BOS 19 December profit-component correction is in v89 source.
- Recovery token exists, but explicit reconciliation behavior is not established by this source scan.

## Critical Owner/Admin mismatch

- Active source's `controlLogin` reads `env.ADMIN_USERNAME` and `env.ADMIN_PASSWORD`; it also reads `env.OWNER_USERNAME` and `env.OWNER_PASSWORD`.
- Worker settings expose ADMIN_* and Google secret binding names only; no OWNER_* binding. Values were not read.
- Active v89 source contains `owner_guard` but does not contain `auth_epoch` or `admin_user_assignments`. Production D1 likewise lacks the auth_epoch columns and assignment table; owner_guard has 0 rows.
- Manual Owner-only Admin provisioning and per-Admin Member isolation are therefore not production-proven. The legacy direct Admin credential path conflicts with the locked manual provisioning rule.

## Member UI parity mismatch

- Active v89 source has no `Market Reference` string or exact `winrate efektif` disclosure phrase.
- It contains generic SIMULASI/NON-TUNAI text, but not the required disclosure wording.
- It has no `Segera Hadir` text and no `/api/koin/topup` or `/api/koin/top-up` path. Top Up appears as a history tab/detail preview with “Aktivasi Top Up belum tersedia” and “BELUM TERSEDIA”, not the exact disabled placeholder contract.
- Current main source has the Member Market Reference placeholder at `src/ui.js:4986-5010`; the v89 deployment does not.

## Safety

All source and settings inspection was read-only. No Worker source upload, deployment, settings change, secret-value read, D1 write, migration, provisioning or settlement occurred. Gate 0 remains NO-GO.
