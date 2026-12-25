# Run 509 — Worker restart, Cron recovery, and GET settlement semantics

**Timestamp:** 2026-12-25T23:41:24+07:00 (Asia/Jakarta)  
**Authority package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Authority SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Archive:** 65 entries; `unzip -t` PASS. The package's top-level directory is `BINER_Rencana_Pengerjaan_Member_v1.1/`; the authoritative README is its `README.md`.

## 1. Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Main: `242fe22363af465aa926dbb27acfd1e89f68d711`.
- Audit branch: `audit/gate0-v11`.
- Run509 audit PR #60 exact head after candidate changes: `093dfa03a4dfc27a909ecd945d00132474360b1c`.
- Worker: `biner`, active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, traffic 100%.
- Worker D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Cron trigger: `* * * * *` (every minute).
- Production D1 latest applied migration: 0028, `0028_winrate_multiplier_contract.sql`.

## 2. Fresh production D1 read-only verification

Cloudflare D1 read-only queries confirmed:

- Applied migration ledger ends at 0028.
- Active Owner and `owner_guard` rows: 0.
- Koin accounts, Koin ledger, Koin rounds, policy versions, policy audit, and policy batches: 0.
- Legacy `wallets` rows: 18.
- User schema has no `auth_epoch` column; the production binding does not include an Admin assignment table.
- The live D1 trigger definitions reserve stake and write one `ROUND_RESERVED` ledger event; settlement releases the reservation, writes `ROUND_SETTLED_WIN` or `ROUND_SETTLED_LOSS`, and uses idempotency key `round:<id>:settlement`.
- All production SQL was SELECT/PRAGMA only. Query metadata: `rows_written=0`, `changed_db=false`.

## 3. Cron telemetry

Cloudflare Worker Observability was queried for the last 24 hours.

- At least 200 scheduled invocation events were returned in the capped event query; the schedule was `* * * * *`.
- One scheduled recovery error log was found at **2026-12-25T18:05:38.542+07:00**.
- Error: `D1_ERROR: Currently processing a long-running export.`
- Stack identifies `settleDueRounds` in the deployed Worker v89 bundle.
- The same D1 export-lock interval also coincided with HTTP 500 events for legacy storage-path requests. The initiating export job is not attributed by these events; no claim is made about which workflow started it.
- This is a real recovery contention event, not proof of a lost or duplicated Koin settlement. Production Koin tables currently contain zero rows.

## 4. Source defect and audit-branch candidate fix

Current-main `src/index.js` had:

```js
async scheduled(_controller, env, ctx) {
  ctx.waitUntil(settleDueRounds(env).catch(error => {
    console.error('BINER Koin scheduled recovery failure', error?.stack || error);
  }));
}
```

The catch logged the failure and resolved the promise. Cloudflare's Scheduled Handler documentation says the runtime waits for the promise returned by `scheduled()`, and a rejected `waitUntil()` promise is observed as the Cron invocation status. Swallowing the rejection can therefore hide recovery failure from Cron status.

Candidate-only change on `audit/gate0-v11`:

- `src/index.js`: await `settleDueRounds(env)`; log and rethrow errors so the scheduled invocation fails visibly.
- Source change commit: `33423c54b4bf0ca0f0f4f8d308cefba0a92d3e8c`.
- No production deployment or main merge.

## 5. QA regression added

Updated `tests/koin-engine-d1.integration.test.mjs` on the audit branch:

- Uses a file-backed SQLite D1 adapter, closes it, reopens the same database, and invokes the Worker scheduled handler to simulate a fresh isolate over persisted D1 state.
- Verifies one settlement after restart and no duplicate ledger entry on the next scheduled invocation.
- Injects a transient pre-commit settlement failure; the scheduled handler must reject, the round remains RUNNING, and the next scheduled pass settles it.
- Injects a synthetic timeout after the settlement SQL commit; after reopening the database, the next scheduled pass must not duplicate settlement.
- Calls the Member GET account route for a due round and verifies that the current GET path settles the round and that subsequent GET does not append another settlement event.
- Test change commit / current PR #60 head: `093dfa03a4dfc27a909ecd945d00132474360b1c`.

**Test execution status:** NOT YET VERIFIED. GitHub Actions returned no workflow run or combined status for exact head `093dfa03a4dfc27a909ecd945d00132474360b1c`. A local repository clone was blocked because the execution environment could not resolve `github.com`; therefore `npm run check` and `npm test` were not run locally. No PASS is claimed.

The file-backed SQLite test simulates persistence across a new adapter/isolate; it is not a real Cloudflare runtime restart rehearsal.

## 6. Gate 0 decision

**GATE0_DECISION: NO-GO.**

Run509 advances the technical recovery audit and adds a candidate observability fix plus regression tests. Remaining critical gaps:

- Exact-head CI for the new source/test commit is not available yet.
- Real Worker restart and Cron acceptance remain unverified.
- Production Koin records are empty, so no live settlement-recovery sample exists.
- Production Owner, Admin assignment/auth_epoch and migration parity remain incomplete.
- Public route screenshot/baseline acceptance, Market Reference licensing/feed, independent security review, production restore/rollback and live acceptance remain incomplete.

## 7. Production boundary

No public/auth page, production Worker, D1 schema/data, binding, secret, domain, traffic, user, balance, ledger, round, or settlement was changed. Production D1 was read-only; `rows_written=0`, `changed_db=false`.

## 8. Next exact task

`G0-510-GET-SETTLEMENT-READ-SEMANTICS-AND-D1-EXPORT-CONTENTION-001`

Continue by verifying every GET route's mutation path and the export/cron contention timeline, then obtain exact-head QA evidence for Run509 before treating the recovery fix as accepted.
