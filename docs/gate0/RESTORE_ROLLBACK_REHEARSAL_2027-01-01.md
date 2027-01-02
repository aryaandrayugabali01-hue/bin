# Isolated restore/rollback rehearsal — 2027-01-01 (WIB)

**Scope:** Gate 0 G0-4 (restore rehearsal), G0-9/G0-10 (local, isolated), and the rollback
decision matrix. **No production access was used.** Production restore remains blocked by the
stale repo Cloudflare credential (token verify `401 Invalid API Token`, D1 export
`10000: Authentication error`) — recorded, not assumed.

## 1. What was executed

Script: `scripts/isolated-restore-rollback-rehearsal.mjs` (new, local only, `--local` asserted on
every wrangler call, `--remote` rejected, Cloudflare env variables cleared).

1. **Synthetic 0028 snapshot.** A throwaway workspace applied only migrations ≤ 0028, then
   `wrangler d1 export --local`. SHA-256 of the 0028 dump:
   `4821843f8ad5da1b7d1e5f6bf2b668c552aa91731e10619e2ae34fbc4d8e2e85`.
2. **Restore into a fresh isolated D1** — imported the 0028 dump, then applied the full candidate
   chain with `wrangler d1 migrations apply --local`.
3. **Post-restore assertions** — `d1_migrations` equals all 38 shipped migrations, head
   `0041_koin_topup_qris.sql`; `koin_topup_orders`, `admin_user_assignments`, `koin_ledger`,
   `koin_accounts`, `koin_rounds` exist; `koin_rounds` schema contains the 12-symbol market master
   (`XAGUSD`, `XAUUSD`, `BTCUSD`, `ETHUSD`, `LTCUSD` spot-checked); stake trigger
   `koin_round_validate_stake_bounds` still enforces `stake_cents > 5000000`.
4. **Candidate Worker runtime on the restored D1** — `wrangler dev --local`: `/api/config` returns
   durations `[15,30,45,60]`, `koin.topUp.enabled=true`, `koin.closedLoop=true`; `/api/ready`
   reports `koin_tables`, `topup_schema`, `admin_assignment_schema`, `auth_epoch_schema` all true.
5. **Retired production Worker v89 rollback on the migrated database** — the exact v89
   `src/index.js` (`364ef868…`) and `src/koin-engine.js` (`9b954042…`) sources were executed
   against a 0041 database: `/api/health` 200, `/api/config` 200 or 503 (no crash), privileged
   `/api/admin/login` fails closed (`>= 400`).

Result (verbatim log):
```
ISOLATED_REHEARSAL_SNAPSHOT_0028_SHA256: 4821843f8ad5da1b7d1e5f6bf2b668c552aa91731e10619e2ae34fbc4d8e2e85
ISOLATED_REHEARSAL_RESTORE_MIGRATIONS: PASS (38 migrations, head 0041)
ISOLATED_REHEARSAL_CANDIDATE_RUNTIME: PASS
ISOLATED_REHEARSAL_V89_SCHEMA_AWARE_ROLLBACK: PASS (health 200, privileged fail-closed)
ISOLATED_RESTORE_ROLLBACK_REHEARSAL: PASS
```

Re-run: `node scripts/isolated-restore-rollback-rehearsal.mjs` (needs `npm install`; deletes its
own temp directory and never writes repository state).

## 2. What is still NOT verified (production)

| Item | Status | Reason |
|---|---|---|
| Production D1 export snapshot | **BELUM DIKETAHUI** | repo CI Cloudflare token returns 401 / `10000: Authentication error` |
| Production restore into a scratch D1 | **BELUM DIKETAHUI** | blocked by the same credential |
| Production Worker v89 rollback | **BELUM DIKETAHUI** | requires a deploy, no authorisation |

Gate 0 G0-4 stays **BLOCKED**; G0-9/G0-10 local evidence PASS, production evidence pending the
credential. No deploy, migrate, or secret write was performed.

## 3. Rollback decision matrix

Trigger → decision → constraint. "Isolated" evidence is local and reproducible; "production"
evidence is currently missing.

| Situation | Evidence available now | Decision | Constraint / condition |
|---|---|---|---|
| Pre-deploy code defect found in candidate | Local suite 602 tests, isolated restore rehearsal PASS | **Do not deploy**; fix on branch | Gate 0 not GO |
| Deploy goes out, `/api/ready` fails on `topup_schema` or `admin_assignment_schema` | Local `/api/ready` fail-closed contract tested | **Rollback Worker to v89** | v89 runs schema-aware on 0041 DB (rehearsed); no reverse migration needed |
| Deploy goes out, privilege escalation observed (owner/admin routes) | Source: `ensureControlUser` owner-only, `auth_epoch` binding fixed | **Rollback Worker + rotate `BINER_BOOTSTRAP_KEY`** | Credential rotation by owner; `auth_epoch` bump invalidates sessions |
| D1 migration 0041 applied, application data corrupted | Isolated restore of 0028 dump → 0041 proven | **Restore from the last verified snapshot**, re-apply chain | Requires a **verified production snapshot first** — currently missing |
| Migration 0041 applied and must be reverted | No down-migration ships | **Roll forward** (additive migrations only) or restore snapshot | 0041 is additive; do not hand-drop tables while v1.1 Worker is live |
| Production snapshot unverifiable at deploy time | This rehearsal | **Tripwire — stop** | No snapshot, no migration; no snapshot SHA recorded, no authorisation |

Rollback rule in one line: **Worker rollback is always available (rehearsed); data rollback
requires a verified snapshot — unavailable today, so a data rollback tripwire stops the deploy.**

## 4. Verdict

- G0-4: **BLOCKED** (production snapshot/restore unproven — stale credential).
- G0-9 / G0-10: **local PASS**, production pending.
- Rollback path: Worker rollback **exercised**; data rollback **tripwire only**.
- Overall: `BINER_FULL_STACK_PRODUCTION_READY = NO-GO` unchanged.
