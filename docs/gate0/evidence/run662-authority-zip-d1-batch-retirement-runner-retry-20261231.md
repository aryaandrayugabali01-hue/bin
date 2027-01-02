# Run G0-662 — Authority ZIP, production D1 batch-retirement parity, and exact-head runner retry

**Timestamp:** 2026-12-31T14:23:13+07:00 (Asia/Jakarta)  
**Mode:** read-only production inspection + isolated local SQLite regression  
**Decision:** GATE 0 NO-GO

## 1. Authority package reopened and verified

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original package name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — exact match.
- ZIP CRC: PASS; archive entries: 65.
- Root package manifest: 64 files; all 64 file byte counts and SHA-256 digests verified against `MANIFEST.json`.
- Active root README and the required 00_PANDUAN, WBS, Gate 0 checklist, contract, QA and change-control documents were reopened.
- The package's 11 December payout value 0.89–0.95 is superseded only for that decision by BOS's 19 December correction: profit component r=0.85–0.95 inclusive, step 0.01. BATCH_QUOTA is retired; PROBABILITY only. The package remains immutable.

## 2. Fresh identity and deployment evidence

- Repository: `aryaandrayugabali01-hue/bin`, private, default branch `main`.
- Current main SHA: `ebcc6e2c430c268e30fb44556391907f58cd8e6b`.
- Audit branch pre-run SHA: `162fcf1f2eac83953a6134297cfa088b71b08502`.
- PR #170 is OPEN/DRAFT; exact candidate head: `ebaf7fb4d078e53f1c57db07f95012ecf30ebfb2`.
- Cloudflare Worker `biner`: active version 89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, 100% traffic; active deployment ID `f5623454-2c7c-451e-a0c2-fb59e28edff1`, created 2026-12-15T04:30:16.168586Z.
- Custom domain: `biner.my.id`.
- D1 binding: `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## 3. Production D1 — read-only findings

Direct Cloudflare D1 Query API SELECTs and sqlite_master reads confirm:

- Latest applied migration: `0028_winrate_multiplier_contract.sql`, applied 2026-12-15 04:30:11.
- `koin_policy_batches` still exists.
- Active Owner=0; active Admin=0; `owner_guard` rows=0.
- `koin_accounts`=0; `koin_ledger`=0; `koin_rounds`=0; policy versions=0; policy batches=0.
- Production has `koin_policy_config_only_winrate` and `koin_round_probability_only` INSERT guards. The batch table currently has only `koin_policy_batches_no_delete`; INSERT/UPDATE retirement triggers are absent.
- Production's `koin_round_validate_stake_bounds` still permits 100.00–100,000.00 Koin. Migration 0032 is not live.
- Migration 0031 Global 50 seed selects an ACTIVE Admin/Owner as actor. Current production has no eligible actor, so applying 0031 in this state would insert no Global policy/audit row.
- Successful D1 query metadata: `rows_written=0`, `changed_db=false`, `changes=0`.

## 4. Main source already contains the batch retirement fix

Current main includes:

- `migrations/0033_retire_batch_policy_writes.sql` (blob SHA `097ccc326ecb3ed96bf34c2af5071fc47ea4dac7`).
- `tests/koin-batch-policy-retirement.test.mjs` (blob SHA `4481155fcd8eac881f157fb8137cfcd256c8711d`).

Migration 0033 preserves historical batch records while rejecting new BATCH_QUOTA policy rows and direct batch-table INSERT/UPDATE. The test explicitly checks historical-row preservation, PROBABILITY policy acceptance, BATCH_QUOTA policy rejection, batch INSERT/UPDATE rejection and SQLite integrity.

An independent in-memory SQLite reproduction ran locally with Node v22.16.0 / `node:sqlite` against the exact migration SQL:
- historical batch policy and batch row preserved;
- new PROBABILITY Global and Per User policies accepted;
- new BATCH_QUOTA policy rejected;
- batch INSERT and UPDATE rejected;
- `PRAGMA integrity_check=ok`.

Result: **PASS**. This is isolated local SQLite QA, not a production D1 migration. Main CI #52756784966 on `ebcc6e2c...` remains 419/419 PASS with deployment SKIPPED.

## 5. Exact-head QA retry and reviewer state

GitHub accepted a rerun request for the failed jobs of Biner CI #52916636429, G0-537 #52916630320 and restore #52916630321. Latest attempt 3 still failed before any workflow step:

| Workflow | Run / attempt | Job | Runner ID | Steps | Result |
|---|---:|---:|---:|---:|---|
| Biner CI | 52916636429 / 3 | 163847496648 | 0 | 0 | failure |
| G0-537 | 52916630320 / 3 | 163847501806 | 0 | 0 | failure |
| D1 snapshot restore | 52916630321 / 3 | 163847507434 | 0 | 0 | failure |

Each job has empty runner name, empty steps and a 6–8 second lifetime. Job-log retrieval returned HTTP 404 `BlobNotFound`. Therefore the candidate source, Owner QA and restore acceptance did not execute on these attempts.

GitHub's official status page lists the Actions runner start-delay incident as resolved at 2026-12-31 00:19 UTC, but the exact-head repository jobs above still show runner_id=0 at 07:23 UTC. The repository-specific cause remains **BELUM DIKETAHUI**; no billing/runner root cause is asserted.

PR #170 remains Draft with zero formal review submissions and no requested reviewers. Branch-protection read returned 403 `Resource not accessible by integration`; production Environment settings could not be read through the connected GitHub endpoint. Current independent-review/environment protection state is therefore **BELUM DIKETAHUI**.

## 6. Gate 0 decision

- Public baseline remains PASS from Run 655; no public/auth source changed.
- Main migration 0033 and its retirement regression are source/test PASS.
- Production parity remains NO-GO because D1 is still at 0028 and lacks 0031/0032/0033 effects.
- Owner custody, active Admin, auth_epoch, assignment table, Global 50 live seed, market rights/freshness, exact-head CI, production snapshot restore, rollback and independent review remain incomplete.

**GATE0_DECISION: NO-GO.** No functional round/ledger/provisioning/schema phase and no production release is accepted.

## 7. Production change boundary

No production Worker deployment, D1 DDL/DML/migration, secret/binding change, domain/traffic change, Owner/Admin provisioning, balance/ledger/round/settlement mutation, user change or public/auth page change occurred. All production SQL was SELECT/metadata-only; `rows_written=0`, `changed_db=false`.


## Run 662 Owner secret-binding metadata addendum (2026-12-31T14:24:30+07:00 Asia/Jakarta)

Cloudflare's read-only Worker secret-binding metadata endpoint returned four names/types only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, and `GOOGLE_CLIENT_SECRET` (all `secret_text`). No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding is present. No secret value was requested, read, or recorded.

Candidate PR #170 `scripts/check-owner-secrets.mjs` accepts either the direct Owner credential pair or, while the Owner singleton is uninitialized, `BINER_BOOTSTRAP_KEY`. Given the live Owner=0 / owner_guard=0 state and the observed secret names, the candidate release preflight resolves to `OWNER_AUTH_MODE_NOT_CONFIGURED`. The candidate test `tests/owner-secret-preflight.test.mjs` explicitly covers the same observed production binding set and expects fail-closed behavior.

This is a verified production Owner-custody blocker, not a missing test assertion. No secret was changed and no Owner was provisioned.


## Run 662 migration rehearsal addendum (2026-12-31T14:25:10+07:00 Asia/Jakarta)

Two additional exact-source migration rehearsals passed in isolated in-memory SQLite using Node v22.16.0:

- Migration 0031: with no active Admin/Owner, it creates neither Global policy nor audit row; with one active Admin, it creates the audited 50.00% PROBABILITY Global policy. This confirms the live zero-Admin/zero-Owner state cannot produce the initial Global seed through migration 0031 alone.
- Migration 0032: preserves a historical round above the new cap, accepts a new 50,000.00 Koin stake and rejects 50,000.01 Koin.

These are local SQLite migration rehearsals, not D1 production writes or restores. Current production remains at migration 0028; `rows_written=0`, `changed_db=false`.
