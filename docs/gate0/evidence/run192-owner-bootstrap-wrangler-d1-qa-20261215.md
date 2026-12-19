# Run 192 — Owner bootstrap on Wrangler Worker + isolated local D1

Timestamp: 2026-12-15T03:32:44+07:00 (Asia/Jakarta)

## Authoritative package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: PASS; manifest: 64/64 file hashes and byte lengths PASS.

## Current production identity (read-only)

- Repository `aryaandrayugabali01-hue/bin`, current `main`: `38c5998dcdb11eb49f3b150d4f19836ef637239c`.
- Worker `biner`: version 79, version ID `ddf1b80c-c201-4ddb-96a9-48b17369c575`, deployment `d730e6c5-9e88-417b-8e7e-4ebe62c88412`, traffic 100%, created `2026-12-14T18:08:22.110488Z`.
- Domain: `https://biner.my.id`.
- D1 `biner-db`: UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Live D1 SELECT: 22 applied migrations (`0001_initial.sql` through `0022_dipay_qris_invoices.sql)); users aggregate = 1 ACTIVE Admin + 3 ACTIVE Member, 0 Owner; `owner_guard=0`; `wallets=18`; `ledger=0`; `positions=0`; `user_notifications=0`; `idempotency_requests=0`. No Koin round/policy/batch/reservation schema exists.
- Worker secret binding names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY` binding name. No secret values were read.
- Successful live D1 SELECT queries: `rows_written=0`; `changed_db=false`.

## Candidate source correction

- PR #62 branch: `fix/gate0-owner-guard-main-20261214`.
- Source correction commit: `7fc83c9497086d79165df30f1db24513fc2a6309`.
- Integration-test commit / exact candidate head: `4d6ac56451f4151ee26ab5ba66265bcb794c12a4`.
- A second concrete defect was found in the candidate itself: `POST /api/owner/bootstrap` always selected `biner_session`, making its `user.role === 'owner'` recovery branch unreachable after a Member session had been consumed. The route now selects `biner_owner_session` when that cookie is present; otherwise first-time bootstrap continues to use `biner_session`.
- New test: `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`. It copies the existing Worker source/config/migrations to a temporary workspace, applies all 22 migrations to an isolated local D1, and runs the actual Worker through `wrangler dev --local`.
- Scenarios verified: audit-trigger failure rolls back the complete bootstrap batch and preserves the Member session; successful Member-to-Owner bootstrap creates the singleton guard and Owner cookie and consumes the Member session; an authenticated Owner can reach the recovery branch and receive a fresh Owner session; a second Member is rejected without losing their session; cross-origin mutation is rejected; an unguarded synthetic Owner session is rejected.
- All fixtures and temporary D1 persistence are local-only and deleted after the test.

## CI evidence

- GitHub Actions run #1062 / run ID `49385684522`, exact candidate head `4d6ac56451f4151ee26ab5ba66265bcb794c12a4`: SUCCESS.
- `npm run source:pack`, `npm run check`, and `npm test` passed; test totals: **319/319 PASS, 0 failed, 0 skipped**.
- Wrangler local D1 integration subtest: test 133 PASS.
- Production Worker deployment job: SKIPPED.

## Release boundary and remaining Gate 0 blockers

- PR #62 remains draft/open/unmerged and has no independent review record.
- Candidate code is not active in production; production Worker remains v79. Production Owner secret bindings are absent.
- This integration test validates candidate behavior against local D1 and the real Worker handler, not production Owner secret readiness or production Owner account provisioning.
- Public visual baseline and same-viewport historical comparison remain partial; public domain could not be opened by the web renderer in this run.
- Koin API/schema/ledger/outcome engine, A/B account isolation matrix, native production backup/restore and Worker rollback remain incomplete or unverified.
- **Gate 0 remains NO-GO.** No functional round, Koin ledger, provisioning, migration, or production release is authorized by this evidence.

No production Worker, D1, secret, user/session, balance, ledger, round, settlement, public page, or auth page was changed in this run.
