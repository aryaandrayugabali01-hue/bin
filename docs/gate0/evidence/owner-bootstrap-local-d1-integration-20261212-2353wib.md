# Owner bootstrap local-D1 integration — Gate 0

**Task:** G0-OWNER-BOOTSTRAP-LOCAL-D1-INTEGRATION-079  
**Captured:** 2026-12-12T23:53:11+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Audit branch before evidence update:** `audit/gate0-v11` at `4cbbb01b11cb9f4543342164eb0c96e7b84578bb`  
**Candidate:** PR [#40](https://github.com/aryaandrayugabali01-hue/bin/pull/40), branch `fix/gate0-owner-bootstrap-session-main-current`, head `4e220dcfe4f833aff251d85e1e4a97a3fc6521c4` (OPEN, DRAFT, UNMERGED).

## 1. Real Wrangler local-D1 integration

Candidate test: `tests/owner-bootstrap-local-d1.integration.test.mjs`.  
Candidate commit: `4e220dcfe4f833aff251d85e1e4a97a3fc6521c4` — `test(auth): verify missing bootstrap key against local D1`.

GitHub Actions Biner CI run **#580**, run ID `49000164927`, event `pull_request`, head `4e220dcfe4f833aff251d85e1e4a97a3fc6521c4`:

- Validation job `150714724212`: SUCCESS.
- Production deployment job `150714995375`: SKIPPED.
- `npm run check`: PASS.
- `npm test`: **419/419 PASS**, 0 failed, 0 skipped.
- Integration subtest `Owner bootstrap batch is atomic and issues a distinct Owner session against local D1`: PASS (test 172).
- Local D1 migration/export/restore stage: 22 migrations applied; 19 tables restored into isolated SQLite; 0 foreign-key violations.

## 2. Integration scenarios proven

The test launches the actual Worker with `wrangler dev --local` and the existing `wrangler.jsonc` D1 binding. It uses a generated synthetic Member/session and a random test-only bootstrap key.

1. **Missing deployment key:** Worker starts without `BINER_BOOTSTRAP_KEY`; a bootstrap request returns HTTP 403 / `INVALID_BOOTSTRAP_KEY`. Assertions confirm no `owner_guard`, no role promotion, no audit event, and no Owner session.
2. **Atomic rollback:** a temporary local SQLite trigger rejects the `OWNER_BOOTSTRAPPED` audit insert. The Worker returns HTTP 500; the D1 batch rolls back guard, role, audit and Owner-session changes. The Member remains `user`; only the pre-existing Member session remains.
3. **Successful retry:** after removing the synthetic trigger and restarting with the test-only key, bootstrap returns HTTP 200, promotes the synthetic account, records one audit event, claims the singleton guard and creates a second session.
4. **Session separation:** the returned `biner_owner_session` can read `/api/owner/wallets` (HTTP 200); the original `biner_session` is rejected by the same Owner route (HTTP 401).

The test restores the original `.dev.vars` content in its cleanup. All mutations occur in the CI runner's local D1 state; no production database is used.

## 3. Fresh production identity and D1 snapshot

Cloudflare read-only deployment/version inspection:

- Worker `biner`, active deployment `96b26110-9432-4d9d-915b-2e7193fd9c54`, active version `50c0d0f0-2d1e-4e5f-8802-cfa307043fd5`, 100% traffic.
- Domain `biner.my.id`.
- Active version D1 binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Active version binding names/types only: `DB` (D1), `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `BINER_BOOTSTRAP_KEY`, `OWNER_USERNAME` or `OWNER_PASSWORD` binding is present. Secret values were not read.

Production D1 read-only Studio snapshot:

- 19 application tables; 22 applied migrations.
- `owner_guard=0`; active Owner=0; active Admin=1; active Member=3.
- Koin/round/Winrate/policy/reservation table count=0.
- `rows_written=0`; `changed_db=false`.

## 4. Decision

**Task 079 PASS for candidate local-D1 behavior.** This closes the previous fake-D1-only gap: the candidate's real D1 SQL batch, missing-key fail-closed path, rollback and separate Owner session now execute in CI against Wrangler local D1.

**Production Auth/Owner remains NO-GO.** PR #40 is still draft/open/unmerged. The deployed Worker lacks the required bootstrap/Owner credential bindings and production D1 still has no Owner guard or active Owner. This CI result does not provision an Owner or authorize merge/deployment.

Koin A/B isolation remains **BELUM DAPAT DIUJI** because production main has no Koin API/schema. No public/auth page, main source, Worker, production D1, user, role, session, balance, ledger, round, settlement, secret or deployment was changed.
