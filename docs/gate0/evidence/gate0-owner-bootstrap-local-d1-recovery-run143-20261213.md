# Gate 0 — Owner bootstrap local-D1 recovery integration (Run 143)

**Task:** `G0-OWNER-BOOTSTRAP-LOCAL-D1-RECOVERY-155`  
**Timestamp:** 2026-12-13T10:50:00+07:00 (Asia/Jakarta)  
**Authoritative ZIP SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`.

## Candidate

- Existing repository: `aryaandrayugabali01-hue/bin`.
- PR #51 branch: `fix/gate0-owner-bootstrap-main-20261213-current`.
- Exact head: `c640658e57fecd1a0db74ae7f99360ef7f79c5f3`.
- PR base: current `main`; PR reports `mergeable=true`, `merged=false`.
- Added test: `tests/owner-bootstrap-recovery-local-d1.integration.test.mjs`.

## Local-D1 test flow

1. Applies the existing migrations using `wrangler d1 migrations apply biner-db --local`.
2. Creates two synthetic Member users and session hashes in the local D1 database only.
3. Starts `wrangler dev --local` with a synthetic `BINER_BOOTSTRAP_KEY`.
4. Calls `POST /api/owner/bootstrap` using the first Member session and deliberately discards the returned Owner cookie to simulate a lost HTTP response.
5. Retries with the original Member cookie; verifies a replacement `biner_owner_session` is issued and accepted by `GET /api/owner/login`.
6. Verifies exactly one `owner_guard`, first user promoted to Owner, one `OWNER_BOOTSTRAPPED` event, one `OWNER_BOOTSTRAP_SESSION_RECOVERED` event, and expected session count.
7. Attempts bootstrap from a second Member and with an invalid key; verifies 409 `OWNER_ALREADY_INITIALIZED`, 403 `INVALID_BOOTSTRAP_KEY`, no second Owner, no guard transfer, and no extra audit/session rows.
8. Deletes only the synthetic test rows from the local D1 database in `finally`.

## CI evidence

- GitHub Actions Run #682 / run ID `49063521908`.
- Validation job: SUCCESS.
- `npm run check`: PASS.
- `npm test`: 298/298 PASS, 0 failures.
- Local-D1 test: `Owner bootstrap recovers a lost Set-Cookie response on local D1 without changing guard ownership` — PASS.
- Deploy existing BINER Worker job: SKIPPED.
- Fresh review requested on exact head; review response pending.

## Production impact

No production D1, Owner account, session, secret, Worker, traffic, public/auth page, balance, ledger, round, settlement, domain, or deployment changed. The test uses synthetic local-only identifiers and a synthetic local bootstrap key.
