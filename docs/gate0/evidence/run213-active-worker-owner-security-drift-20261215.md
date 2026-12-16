# Run 213 — active Worker Owner-security drift audit

**Timestamp:** 2026-12-15T18:53:40+07:00  
**Production Worker:** `biner`, v89, version ID `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.  
**Production D1:** `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.

## Active v89 source (read-only GET)

- `currentUser` checks token hash, expiry and active user status, but its SQL does not check that an Owner is the single `owner_guard` target.
- Owner bootstrap inserts `owner_guard` with `ON CONFLICT DO NOTHING`, then separately updates `users.role='owner'`, then separately writes audit. These operations are not one atomic D1 batch.
- Active v89 `controlLogin` creates one IP-only `control-login:<role>:<ip>` bucket and calls `rateLimitAuth` after credential matching; managed PBKDF2 verification is not protected by the new dual IP+identity admission path.
- Worker settings secret names do not include `OWNER_USERNAME`, `OWNER_PASSWORD`, or `BINER_BOOTSTRAP_KEY`; secret values were not read.
- Production D1 Owner rows = 0 and `owner_guard` rows = 0. There is currently no configured production Owner account.

## Remediation candidate

PR #102 current head `dd3afd3b559750d78e715d5bb1a9cb6f6c69985e` contains:
- Owner session guard check requiring the exact singleton guard row and exactly one Owner identity.
- Atomic D1 batch for guard claim, role promotion, Owner session creation, and audit.
- Atomic dual-scope IP + identity rate limiting before managed Admin PBKDF2.
- CSRF/Origin/Fetch Metadata enforcement for unsafe cookie-authenticated requests.
- Member/Admin/Owner rate-limit regression coverage.

Actions #1310 on this exact head passed source packing, `npm run check`, full D1 migrations on isolated local D1, and `npm test` 360/360. Deployment job skipped.

## Release/security decision

PR #102 remains OPEN/unmerged, with no review submission or requested reviewer. Independent human security review remains outstanding. Because the active Worker still runs v89 at 100% traffic, the candidate remediation is not live. Owner readiness and production auth security remain **NO-GO** until review, merge authorization, deployment approval, and post-deploy verification are completed through the release workflow.

No production Worker, D1, secrets, user, session, balance, ledger, round, settlement, or public page was changed.
