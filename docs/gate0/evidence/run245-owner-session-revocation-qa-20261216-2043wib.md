# Run 245 — Owner-wide session revocation candidate

Timestamp: 2026-12-16T20:43:06+07:00 (Asia/Jakarta); UTC 2026-12-16T13:43:06Z.

## Authority package

- Library path: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original package name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- Materialized file: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP CRC check: PASS; 65 archive entries.
- The project root in the archive is `BINER_Rencana_Pengerjaan_Member_v1.1/`; its README and the 11 December 2026 product/admin specifications remain authoritative.

## Repository and deployment identity

- Repository: `aryaandrayugabali01-hue/bin`.
- Current main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch before this run: `bcd52494104740dbe5691e09fb3552f847a83335`; compare against current main: 125 ahead, 0 behind.
- Candidate PR: [#102](https://github.com/aryaandrayugabali01-hue/bin/pull/102), base main, OPEN/unmerged, not draft.
- Candidate branch: `security/owner-guard-final-mainline-20261215`; exact head after this run: `9972adc2a19ca65df00bba979515e0d1f8a45421`; 63 ahead, 0 behind main.
- PR #102 review submissions: 0; requested reviewers: 0. Independent human security review remains outstanding.
- Worker: `biner`; active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, version number 89, created 2026-12-15T04:30:15.055542Z; active traffic 100%.
- Domain: `https://biner.my.id`.
- D1 binding: `DB` -> `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Concrete candidate implementation

The PR #102 candidate adds `POST /api/owner/sessions/revoke-all` in `src/index.js`.

- Authentication derives the Owner identity from the server-side Owner session; no client-supplied `user_id` is accepted.
- The handler requires the `owner` role and checks the exact singleton `owner_guard.owner_user_id`.
- A non-empty audit reason of at least five characters is required.
- One D1 batch deletes every session for the authenticated Owner and inserts `OWNER_SESSIONS_REVOKED` audit data. The audit insert is conditional on `changes() > 0`, so a concurrent/replayed request cannot create a false revocation audit when it deleted no session.
- Audit failure aborts the batch; success clears the current `biner_owner_session` cookie and returns `reauthenticationRequired: true`.
- No schema migration or production operation was added.

Changed candidate files:
- `src/index.js`
- `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`
- `tests/gate0-owner-guard-source.test.mjs`

Candidate commits:
- Runtime endpoint: `d1c4e144f72aeef095c0c413b957de4a1508772d`
- Local-D1 integration coverage: `768025c257ef5954c5b617b1b605cfa289e132e5`
- Source contract assertion: `88912250e019c170720e37a14da2485606e236df`
- Race-safe audit condition: `1b46f700d11cf19a8c2dfaaa6b88219df339c89d`
- Final source assertion: `9972adc2a19ca65df00bba979515e0d1f8a45421`

## Exact-head QA

GitHub Actions [#1397 / run 49809886205](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49809886205) completed SUCCESS on exact head `9972adc2a19ca65df00bba979515e0d1f8a45421`.

- Distribution source packing: PASS.
- Full 30-migration history on isolated Wrangler local D1: PASS; production D1 was not targeted.
- `npm run check`: PASS (`node --check` for `src/index.js`, `src/ui.js`, `src/koin-engine.js`).
- `npm test`: 371 tests total; 368 pass, 0 fail, 0 skipped, 3 TODO.
- New source-level Owner revocation assertion passed as TAP subtest 81.
- The real Wrangler Worker + isolated local-D1 bootstrap/recovery integration test passed as TAP subtest 173; this test contains the new revocation scenarios.
- The three remaining TODOs are active-ZIP acceptance gaps: BATCH_QUOTA allocation/isolation/remainder audit; payout profit factor 0.89–0.95 and total 1.89x–1.95x; stake-bound reconciliation.
- Deployment job: not run on this candidate branch.

## Fresh production read-only snapshot

Cloudflare GET-only inventory and a single SELECT query were used.

- Worker secret names only: `ADMIN_USERNAME`, `ADMIN_PASSWORD`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. No secret values were read.
- `OWNER_USERNAME`, `OWNER_PASSWORD`, and `BINER_BOOTSTRAP_KEY` are absent.
- Production D1 latest applied migration: ID 28, `0028_winrate_multiplier_contract.sql`; 28 migrations applied.
- Counts: Owner users 0; admin users 1; Member users 3; `owner_guard` rows 0; active Owner sessions 0; Koin accounts 0; Koin ledger rows 0; policy versions 0; policy batches 0; policy audit rows 0; rounds 0; Admin operations 0.
- D1 query metadata: `rows_written=0`, `changes=0`, `changed_db=false`.
- No production SQL other than SELECT was executed.

## Gate 0 decision and boundaries

- Candidate Owner-wide session revocation mechanism: QA PASS, candidate only.
- Production Owner readiness: NO-GO. PR #102 is unmerged/unreviewed and not deployed; production has no Owner, no guard row, and no Owner secret bindings.
- Project-approved Owner credential issuance/reset runbook: BELUM DIKETAHUI. The active ZIP requires this audit but does not prescribe secret values or an operator procedure.
- Active Worker v89, production D1, public/auth pages, balances, ledger, rounds, settlements, users, sessions, and secret values were not changed.
- No Worker deployment, D1 migration/write, Owner provisioning, secret rotation, or public-page change occurred.
- Overall Gate 0 remains NO-GO; this candidate fix does not authorize production deployment.

## Next task

`G0-OWNER-CREDENTIAL-ISSUANCE-RESET-RUNBOOK-246`: continue the read-only audit of the supported secret/version workflow and document the project-specific Owner issuance/reset sequence as BELUM DIKETAHUI wherever the repository does not provide approval or operational evidence. Keep production unchanged and retain the independent review requirement for PR #102.
