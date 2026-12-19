# Gate 0 Evidence — Koin outcome resolver and settlement call graph

**Task:** `G0-OUTCOME-CANDIDATE-ADMIN-WINRATE-ONLY-116`  
**Captured:** 2026-12-13T04:05:00+07:00 (Asia/Jakarta)  
**Authority package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Candidate scope and safety gate

- Draft PR #38 branch: `work/gate0-koin-engine-2026-12-11`.
- Head: `4d60d47d54d06a8f202a4bce45d70c82533bcdd0`.
- `src/koin-engine.js` blob `c559b64e7d1b9c6fa64e3b32c954b3b83742d6aa`.
- `src/koin-round-rules.js` blob `604f40fcb76aab500a3d0bfbc045f5bf04f8ce43`.
- `migrations/0023_koin_engine.sql` blob `5b9328538ba7d8889428b76ba7579f4710c39aae`.
- `KOIN_ROUND_ENGINE_READY=false` is hard-coded (engine line 8). `createRound` returns 503 before idempotency or D1 writes (lines 393–394); 5m returns 503 `HYBRID_5M_FEED_NOT_READY` first. `settleDueRounds` returns 0 (line 731); scheduled sweep logs blocked and returns zero. Worker `scheduled()` calls this sweep (candidate `src/index.js` lines 9, 2097).
- Current main/production has no Koin migration/API; D1 has no Koin tables. This candidate is not deployed.

## Call graph and internal inconsistencies

1. **No expiry resolver is wired into the engine.** Engine imports only duration/stake validators from `koin-round-rules.js`; it does not import `resolveAdminWinrateRound` or `resolveHybrid5mRound`. `settleRound` reads `round.outcome` and never calls either resolver.
2. **Opening-time outcome write conflicts with migration contract.** If the readiness flag were toggled, `createRound` selects a win/loss ticket and payout factor before expiry, then inserts an ACTIVE row with non-null `outcome` (engine lines 454–500, 574–581). Migration 0023 explicitly says outcome fields remain NULL until expiry; its CHECK requires `outcome IS NULL OR technical_status='SETTLED'`. The same INSERT omits required `decision_mode TEXT NOT NULL` (no default). Therefore the create-round INSERT is incompatible with the migration and would fail.
3. **Settlement update is incomplete for migration constraints.** `settleRound` (lines 662–718) only updates `technical_status`, `settlement_ledger_id`, and `settled_at`; migration 0023 requires `resolved_at IS NOT NULL` for SETTLED. The update does not set `resolved_at` or the applied-policy/resolver fields. It also treats any outcome other than MENANG as the loss branch; an absent/invalid outcome is not explicitly moved to reconciliation.
4. **Policy timing conflict.** `resolveAdminWinrateRound` requires `policyEffectiveAtExpiry===true` and returns reconciliation otherwise. The active package requires immutable policy snapshot on round acceptance and says later policy edits do not change active rounds. This expiry-policy helper is not integrated and conflicts with the accepted-snapshot rule.
5. **Market and refund conflicts.** `resolveHybrid5mRound` uses market direction to choose MENANG/KALAH at a two-pip threshold (`HYBRID_5M_MARKET`, `policyUsed=false`). Missing/stale expiry evidence returns `VOID_REFUNDED`. The active package says Market Reference is visual-only and technical failures must be recovered from server records without automatic refund. This helper is not wired, but tests explicitly assert both conflicting behaviors.
6. **House ledger gap.** Engine writes `coin_house_ledger` only for Admin credit issuance (line 318). `settleRound` writes the Member `coin_ledger` and audit record but no house-side round posting; house/member settlement reconciliation is therefore not proven.
7. **Admin write endpoints are not gated by round readiness.** Candidate `/api/admin/koin/credit` and `/api/admin/koin/winrate` routes call write handlers without checking `KOIN_ROUND_ENGINE_READY`. If this candidate and migration were deployed, Admin credit/policy mutation could run even while round creation is disabled. No such deployment occurred.

## Candidate CI evidence

- Exact head Actions #544 / run `48880864972`: validation SUCCESS; local D1 migrations applied; provisioning/immutable-ledger and expiry-state-machine steps passed; `npm run check` and `npm test` reported **405/405 passed, 0 failed, 0 skipped**; Worker deploy job SKIPPED.
- CI explicitly passes test 121 `HYBRID_5M market direction controls outcome at exactly two pips and above`, test 122 below-two-pip expiry-policy fallback, and test 123 stale/missing expiry evidence returns full-refund status. Passing CI demonstrates candidate tests, not compliance with the active product specification.
- CI test 92 confirms scheduled settlement remains fail-closed while the engine readiness flag is false.

## Decision

PR #38 is draft and fail-closed, but its resolver helper, migration schema and engine write path are internally inconsistent and conflict with the active visual-only/no-auto-refund/accepted-policy-snapshot rules. **Outcome/Admin candidate: NO-GO.** Do not enable or deploy this candidate. No source, migration, production Worker, D1, balance, ledger, round, settlement or user was changed.
