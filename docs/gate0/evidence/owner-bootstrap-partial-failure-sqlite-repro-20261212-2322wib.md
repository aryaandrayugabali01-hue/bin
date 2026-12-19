# Owner bootstrap partial-failure reproduction — 2026-12-12T23:22:11+07:00

- **Task:** G0-OWNER-BOOTSTRAP-PARTIAL-FAILURE-REPRO-078
- **Authoritative ZIP SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- **Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`
- **Current-main route:** `POST /api/owner/bootstrap`, `src/index.js` around line 1492.
- **Mode:** isolated synthetic SQLite QA only. No production D1 was touched.

## 1. Reproduction method

The current-main handler issues separate D1 `prepare().run()` operations for:

1. `INSERT OR IGNORE INTO owner_guard`;
2. `SELECT owner_guard`;
3. `UPDATE users SET role='owner'`;
4. `INSERT INTO audit_logs`.

There is no enclosing `DB.batch()` around these writes and no cleanup after a later statement fails. A synthetic in-memory SQLite schema mirrored these separate committed statements. A trigger injected a deterministic `RAISE(ABORT, 'synthetic audit failure')` on the audit insert.

## 2. Observed result

| State after injected audit failure | Current-main sequential sequence | Atomic batch control |
|---|---:|---:|
| `owner_guard` rows | 1 (points to QA Member A) | 0 |
| QA Member A role | `owner` | `user` |
| audit rows | 0 | 0 |
| error | synthetic audit failure | synthetic audit failure |

The sequential path leaves a reserved Owner guard and promoted role without an audit row or dedicated Owner session. The atomic transaction control rolls back all three state changes.

This is an isolated synthetic SQLite reproduction of the statement sequence, not a production D1 test. It demonstrates the partial-commit failure mode; it does not mutate the live database.

## 3. Candidate fix and test coverage

PR #40 candidate `dc72300ad274eb5380e17bd519423a365cfdc423` wraps guard/role/audit/Owner-session writes in `env.DB.batch([...])` and issues a distinct `biner_owner_session` cookie. Its `tests/owner-bootstrap-runtime.test.mjs` has seven tests, including rollback on injected audit/session statement failure, missing/incorrect key, session separation, Admin rejection and existing-owner guard behavior.

The candidate tests use a custom in-memory `BootstrapD1` fake. They prove the candidate handler's mocked batch rollback but are not a live/local D1 integration test. PR #40 CI #576 passed 418/418 overall, with separate local D1 migration/restore checks (22 migrations, 19 tables, 0 FK violations). The Owner bootstrap SQL itself has not yet been executed against local D1.

Cloudflare's official D1 docs state that `D1Database.batch()` executes statements in order in one SQLite transaction and commits them together; if a statement fails, none of the batch changes take effect: https://developers.cloudflare.com/d1/worker-api/d1-database/ and https://developers.cloudflare.com/d1/sql-api/sql-statements/.

## 4. Risk and decision

- Current main's Owner bootstrap has a reproducible partial-commit defect if a later D1 statement fails.
- The candidate PR #40 is the non-production remediation path; it remains draft/unmerged and still needs the missing production `BINER_BOOTSTRAP_KEY` through release control.
- Production `owner_guard=0`, active Owner=0. The route is currently blocked by the missing key, so no live partial state exists in the observed database.
- A local D1 integration test of the candidate batch is still required before the Owner bootstrap acceptance can be marked PASS.

No production code, Worker, D1, secret, user, role, session, balance, ledger, round, settlement or deployment was changed.
