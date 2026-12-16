# Run 163 — Authentication step-up and current Gate 0 evidence

- Executed: 2026-12-13T21:39:02.319Z (2026-12-14, 04:39:02 Asia/Jakarta)
- Authoritative package: `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Original source name: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- ZIP integrity: `unzip -t` passed; package hash matched exactly.

## Identity and deployment snapshot

- Repository: `aryaandrayugabali01-hue/bin`
- Production main: `109877939349191b5951fd765bf57c581642762e`
- Audit branch before this evidence update: `audit/gate0-v11` at `9fdb7d85eb2f38f98ac7b3342ee8a8d45e088a21`
- Security PR: [#51](https://github.com/aryaandrayugabali01-hue/bin/pull/51), still OPEN and not merged.
- PR working branch: `fix/gate0-owner-bootstrap-main-20261213-current`
- PR head at this run: `63f4e826590f0ec6d7263621af018484d79034e2`
- Worker: `biner`; active deployment version `86341029-5724-49d2-8f1d-5a91d4e4109b`; traffic allocation 100%; deployment created `2026-12-12T23:40:41Z`.
- Domain: `https://biner.my.id`.
- D1: `biner-db`; binding `DB`; UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Applied migrations: 22; latest migration id: 22.

## Read-only D1 evidence

Production D1 query:
```sql
SELECT name, sql
FROM sqlite_master
WHERE type='table' AND name='auth_attempts';
```

Observed schema:
```sql
CREATE TABLE auth_attempts (
  key TEXT PRIMARY KEY,
  attempts INTEGER NOT NULL DEFAULT 0,
  window_started_at INTEGER NOT NULL,
  blocked_until INTEGER NOT NULL DEFAULT 0
)
```

Migration count query:
```sql
SELECT COUNT(*) AS applied_migrations, MAX(id) AS latest_migration_id
FROM d1_migrations;
```

Both SELECT responses reported `rows_written=0` and `changed_db=false`. The schema inventory still has no active Koin, round, reservation, or settlement tables. No DDL/DML/migration was run.

## Non-production authentication mitigation

PR #51 now contains an account-bound one-time proof-of-work challenge for Member, managed Admin, Admin, and Owner login:

- Trigger: account failure budget reaches eight attempts in the active 15-minute window.
- Challenge: 20 leading-zero bits, 180-second expiry, account-bound random id and nonce.
- Verification: server verifies the proof before PBKDF2; D1 batch consumes the challenge and resets the account budget to seven for one password attempt.
- Invalid password: account budget is incremented and re-blocked.
- Valid password: account, source-IP, and challenge-issuance counters are cleared.
- Parallel challenges remain valid until consumed or expired; one source IP cannot invalidate another user's active challenge.
- Challenge issuance has its own per-IP rate limit; expired challenge rows are cleaned during issuance.
- UI behavior: login helper solves the challenge automatically; no visual layout or public route changes.

Files changed on the PR branch include `src/index.js`, `src/ui.js`, `tests/auth-runtime.test.mjs`, `tests/owner-control-login-singleton-runtime.test.mjs`, `tests/control-login-configuration.test.mjs`, `tests/owner-bootstrap-recovery-local-d1.integration.test.mjs`, `tests/source.test.mjs`, and `docs/gate0/OWNER_BOOTSTRAP_PROVISIONING.md`.

## Validation and residual risk

- Exact-head GitHub Actions run: [49167183359](https://github.com/aryaandrayugabali01-hue/bin/actions/runs/49167183359), completed `success` on PR head `63f4e826590f0ec6d7263621af018484d79034e2`.
- The immediately preceding run exposed 13 test failures caused by incomplete fake-D1 challenge support, an unupdated Owner fake, a VM harness boundary, and a local-D1 test still expecting direct login. Those harnesses and the local-D1 expectation were corrected in commit `63f4e826590f0ec6d7263621af018484d79034e2`; the new exact-head run must pass before this work is accepted.
- Cloudflare account query returned zero existing Turnstile widgets. No MFA/OTP delivery path is evidenced.
- Proof-of-work is computational friction, not an identity factor. Independent security review is still required to decide whether it is sufficient or a separately provisioned identity challenge is needed.

## Production impact

- Public pages: unchanged.
- Auth page layout: unchanged; only login request behavior is changed on the PR branch.
- Production Worker: unchanged; no deployment.
- Production D1: read-only SELECT only; `rows_written=0`, `changed_db=false`.
- Balances, ledger, rounds, settlements, and users: unchanged.
- Secrets: no values read, created, or changed.

## Gate 0 decision

`NO-GO`. Authentication hardening is under test and review; public visual baseline, complete nine-artboard route map, full API inventory, ledger/outcome evidence, and backup/restore verification remain incomplete. No functional Koin/round/schema work is authorized before the decision matrix reaches GO.

## Next exact work

1. Confirm exact-head CI run 49167183359 and repair any remaining failure.
2. Request independent security review against PR head `63f4e826590f0ec6d7263621af018484d79034e2`; resolve any new finding.
3. Continue the first incomplete Gate 0 evidence item: public route/screenshot baseline and non-destructive backup/restore verification.
