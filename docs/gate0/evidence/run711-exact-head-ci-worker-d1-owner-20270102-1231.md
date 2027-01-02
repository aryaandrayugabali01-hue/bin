# G0-R711 — exact-head CI, Worker, D1 and Owner refresh

**Timestamp:** 2027-01-02T12:31+07:00 (Asia/Jakarta)  
**Mode:** GitHub read-only, Cloudflare GET-only, production D1 SELECT-only, local package verification.  
**Task ID:** G0-R711

## Authoritative package

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original package name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad` — MATCH.
- `unzip -t`: PASS.
- The archive contains one package-root directory; its `README.md` is at `BINER_Rencana_Pengerjaan_Member_v1.1/README.md`.
- `MANIFEST.json`: 64/64 file byte lengths and SHA-256 digests verified, 0 mismatches.

## GitHub state

- `main`: `7a6f04e0846617e91a0cd6b0dd75bf91856b85ab` (unchanged).
- Audit branch before this run: `audit/gate0-v11` at `fd15166a34c2e74e39a27036db995696df664323`.
- GitHub reports main branch protection disabled and required status checks disabled.

### PR #176

- Open, Draft, unmerged; exact head `ab64edd4a1dd74fbb324be38129eb543f55e02be`.
- Biner CI [#53242072447](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072447): SUCCESS; 603 tests, 602 pass, 0 fail, 1 skip. The skipped test is the restored-production-D1 Admin A/B HTTP isolation integration test.
- Isolated rehearsal passed: 38 migrations through 0041, candidate runtime, and schema-aware v89 rollback rehearsal. This is local isolated D1 evidence only, not a production D1 restore or Worker rollback test.
- UI Boot QA [#53242072442](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072442): SUCCESS. Artifact [18442144028](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072442/artifacts/18442144028), SHA-256 `72515f83128f561efaa13197cb0139917d52d3ef4e42f73d1796c9748d4bec13`. Browser: 0 page errors, 0 failed requests, one unauthenticated 401 console response.
- Production Live Observation [#53242072485](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53242072485): SUCCESS as an observation run. Custom-domain probes returned Cloudflare challenge 403; workers.dev home/health returned 200, readiness 503 NOT_READY, market resolution NOT_READY, Top Up readiness false, and unauthenticated protected probes 401.
- Changed-file inventory confirms the candidate includes `migrations/0041_koin_topup_qris.sql`, `src/koin-topup.js`, and later QRIS/Dipay authority documents. The inspected source defines `IDR_PER_KOIN = 100` and Dipay callback/payment handling. This conflicts with the active 19-Dec BOS authority (Top Up disabled; no IDR conversion). PR #176 remains unmerged.

### PR #186

- Open, Draft, unmerged; head `bc30161458f47dd7c093280d782a127234460756`.
- Biner CI [#53235613205](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/53235613205): SUCCESS; 422/422 pass, 0 fail, 0 skip; deploy job SKIPPED.
- This validates the isolated fail-closed resolver regression for active legacy BATCH_QUOTA rows. It does not change production and remains an unmerged candidate.

## Cloudflare and production D1

- Current Worker deployment remains version 95 at 100% traffic; active version `64964be0-4b03-451b-a4ab-f89bad948723`, deployment `836d7011-5551-432f-9756-cbd4b7406a8e`, source annotation `f7d53334da560831c409a8425130416a13dce748` (PR #176 lineage).
- Secret-binding names only: `ADMIN_PASSWORD`, `ADMIN_USERNAME`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`. `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` are absent. Secret values were not read.
- Production D1 latest applied migration remains 0028, `0028_winrate_multiplier_contract.sql`, applied `2026-12-15 04:30:11`.
- Current SELECT confirms Owner=0, owner_guard=0, active Admin=0, and zero rows in Koin accounts, ledger, rounds, policy versions and policy audit. `admin_user_assignments` and `koin_topup_orders` are absent from production schema. `users.auth_epoch` remains absent per prior PRAGMA evidence.
- D1 queries were SELECT-only; `rows_written=0`; `changed_db=false`.

## Gate 0 decision

**NO-GO.** Critical blockers remain: production Owner custody/re-authentication and Admin A/B isolation; production schema parity; complete public-route baseline and visual comparison; required Market Reference 4-pair × 5-timeframe/freshness/provider-rights evidence; actual production restore and Worker rollback acceptance; authenticated Member/Admin live acceptance; and protected release controls.

## Work record

- Files inspected: exact Library ZIP; PR #176 and #186; CI/UI/live-observation job logs; current Worker version/deployment; current production D1 migrations and Owner/Koin row counts; Owner secret-preflight source.
- Commands/checks: `sha256sum`, `unzip -t`, manifest SHA/byte-length verification; GitHub CI #53242072447/#53242072442/#53235613205; Cloudflare Worker/secret GET; D1 SELECT-only.
- Files created/updated on audit branch: this evidence file, `GATE0_DECISION.md`, `QA_RELEASE_BASELINE.md`, `AUTH_ISOLATION_AUDIT.md`.
- Production/public/auth state: no public pages, production Worker, D1, balances, ledger, rounds, settlements, users, roles, sessions, bindings or secrets changed.
- Blockers: missing production Owner secret bindings and Owner/assignment/auth_epoch schema; PR #176 product-authority conflict; skipped restored-production-D1 A/B integration; public custom-domain challenge; market coverage/rights and production restore/rollback not proven.
- Next exact task: inspect and document the current main/audit release workflow's Owner preflight, protected approval inputs, and non-destructive production rollback proof path; then continue public-route baseline evidence without deploying or mutating production.
