# Gate 0 Evidence — Admin Winrate policy snapshot and effective time

**Task:** `G0-OUTCOME-POLICY-SNAPSHOT-IMMUTABILITY-119`  
**Captured:** 2026-12-13T04:07:00+07:00 (Asia/Jakarta)  
**Authority package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Candidate:** PR #38 head `4d60d47d54d06a8f202a4bce45d70c82533bcdd0`

## Active package rule

The final README/Admin Winrate spec requires a versioned policy with effective time, actor, reason and audit trail; an immutable policy snapshot is attached when the round is accepted. Later policy changes apply only to new rounds and must not change active/completed rounds.

## Candidate policy storage and lookup

- `findEffectivePolicy(env,userId,now)` selects the latest Global version effective at the supplied time; disabled/expired Global returns inactive and does not resurrect an older version.
- It selects a Per User override only for the session-derived user ID and only when enabled/in-window; otherwise falls back to Global. Per User inherits Global distribution mode and batch size.
- `savePolicy` appends a new `winrate_policy_versions` row with actor, reason, effective_from/until, target and status, plus immutable policy audit and general audit rows in one idempotent D1 batch.
- Migration triggers prohibit UPDATE/DELETE of policy versions and policy audit rows. This append-only portion aligns with the final spec.

## Candidate round snapshot conflict

- `createRound` resolves policy using current acceptance time and stores some fields (scope, effective winrate, policy/global/user versions, mode, batch ID and policy effective_from).
- It does not populate `policy_context_at_open` or required `decision_mode` in the INSERT. Migration 0023 gives `policy_context_at_open` a default empty JSON object and requires `decision_mode TEXT NOT NULL`; no default exists. The insert therefore cannot satisfy the schema and the intended full opening snapshot is not persisted.
- The migration says opening context is immutable and expiry policy/outcome fields are populated only by the resolver. It has separate `policy_scope_applied`, `policy_version_applied`, `policy_effective_at_expiry`, `resolver_version`, `resolved_at` fields.
- `resolveAdminWinrateRound` requires `policyEffectiveAtExpiry===true`; the pure helper therefore uses expiry-time policy rather than the immutable accepted snapshot. This contradicts the active package if a policy changes during an active round.
- The engine does not import/call `resolveAdminWinrateRound`; `settleRound` reads a precomputed `round.outcome`. Thus the candidate contains two conflicting approaches: create-time outcome selection and an unintegrated expiry-time policy resolver.
- No integration test changes policy after a round is accepted and proves the active round's snapshot/outcome remains unchanged.

## CI and decision

- PR #38 CI #544 passed 405/405, deployment skipped. Tests verify policy lookup at a supplied expiry time and fallback precedence, not immutable accepted-round behavior across a policy update.
- **Policy version/audit immutability: SOURCE PASS. Accepted round snapshot completeness and no-active-round-change: NO-GO.** Candidate remains draft/fail-closed; no production changes.
