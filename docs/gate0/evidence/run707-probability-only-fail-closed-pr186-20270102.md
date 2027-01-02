# G0-R707B — PROBABILITY-only fail-closed regression fix
**Timestamp:** 2027-01-02T08:22+07:00  
**Branch:** `fix/gate0-probability-only-fail-closed-20270102`  
**PR:** [#186](https://github.com/aryaandrayugabali01-hue/bin/pull/186) — Draft  
**Base:** `main` at `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab`  
**Head:** `f554fd6cbfc0177a8796ee1594501b7df21612a3`

## Reproduced defect
Current main's `src/koin-engine.js` `resolvePolicy()` read active GLOBAL/PER_USER policy rows but did not validate stored `distribution_mode` or `batch_size`. It unconditionally returned `distributionMode: 'PROBABILITY'`. The existing unit test fixture supplied an active GLOBAL row with `distribution_mode='BATCH_QUOTA'` and `batch_size=500`, yet the resolver accepted it as PROBABILITY. This silently reused a retired policy row for new-round decisions.

## Minimal candidate fix
- Active GLOBAL policy must be `PROBABILITY` with `batch_size IS NULL`; otherwise resolve as unconfigured with reason `GLOBAL_POLICY_DISTRIBUTION_RETIRED`.
- Active PER_USER override may use null/PROBABILITY mode and must have no batch size; otherwise resolve as unconfigured with reason `PER_USER_POLICY_DISTRIBUTION_RETIRED`.
- Expired/disabled historical PER_USER rows are not selected and continue to fall back to valid GLOBAL PROBABILITY.
- No migration or D1 write. No outcome, payout, stake, ledger, account, or round logic changed.

## Regression tests added
1. Active GLOBAL BATCH_QUOTA fails closed.
2. Active PER_USER BATCH_QUOTA fails closed for that Member.
3. Expired PER_USER BATCH_QUOTA falls back to valid GLOBAL PROBABILITY.
4. Existing GLOBAL/PER_USER precedence test now uses a valid PROBABILITY GLOBAL row.

## Validation
- PR #186 created as Draft to trigger exact-head CI.
- CI status at capture: no workflow run had appeared yet; exact-head validation remains PENDING.
- No production Worker/D1 changes, no deployment, no secrets or user records accessed.
