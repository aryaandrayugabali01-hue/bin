# Current-Main Admin Winrate and Outcome Engine Audit

**Task ID:** G0-OUTCOME-ADMIN-AUDIT-054  
**Captured:** 2026-12-12T17:29:36+07:00 (Asia/Jakarta)  
**Authoritative package:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**Package SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Repository main:** `1f05f2d08072441ac14f5890cfcab4c39efcd66b`  
**Source blobs:** `src/index.js` `3404333204784e93bfa5aaba4bcc00dd12041dae`; `src/ui.js` `69928dc7dc539207d15e042b90d11c15574256d0`.

## 1. Backend source scan

A full current-main `src/index.js` scan returned zero occurrences of each of these exact implementation terms: `winrate`, `BATCH_QUOTA`, `policy_snapshot`, `effective_winrate`, `MENANG`, `KALAH`, `round_outcome`, and `koin`. The Admin/Owner route inventory contains no Winrate policy, round-create, active-round, Koin balance, outcome or Koin settlement endpoint.

This is source evidence of absence in the inspected main file; it does not treat candidate PR code or documentation as production implementation.

## 2. Admin Winrate UI

Current `src/ui.js` has a `data-admin-panel="winrate"` section around lines 4181–4240, but it is a local prototype:

- The banner states that the controls change only local preview; the save button is disabled and marked not active.
- The preview function reads/writes DOM elements only. Exact function block contains **0 API calls**.
- Controls have a target percentage, a local probability/quota selector, chart-symbol scope, duration, player group labels, schedule, batch size, status, pause preview, prototype version and reason field.
- It has no GLOBAL/PER_USER precedence or selected `user_id` override, and it does not persist a policy version/effective time/actor/reason/status.
- The quota preview uses a local nearest-integer estimate; it is not the server-side isolated batch quota, shuffled sequence, partial remainder or immutable round snapshot required by the active package.
- The audit history is a single sample row marked `DATA CONTOH`; it is not a durable immutable audit trail.
- Adjacent analytics, payout, risk and settlement-monitor panels are prototype/sample panels, not the final three Admin Winrate screens.

## 3. Tests and migrations

Current-main test files matching Winrate/round/Koin/settlement/ledger are only:

- `tests/member-koin-ui.test.mjs`: verifies the nine Koin Member screens render locally, that Member pages do not call production APIs, and that round-start controls remain disabled. It is a UI-only test, not a round-engine test.
- `tests/admin-settlement-runtime.test.mjs`: exercises the legacy Admin USDT trade settlement path with OPEN/CLOSED positions, wallet/ledger/idempotency/notification/audit behavior. It is not a Koin MENANG/KALAH outcome test.

No dedicated current-main test file covers Admin Winrate Global/Per User, PROBABILITY/BATCH_QUOTA, policy snapshot immutability, pause precedence, batch isolation, server-side outcome, terminal MENANG/KALAH, or technical-state recovery.

The current-main migration directory has no migration filename containing Koin, Coin, Winrate, outcome, round or policy. Fresh production D1 `sqlite_master` and `d1_migrations` SELECT queries returned no matching table or applied migration names; 22 migrations are applied. Every read reported `rowsWritten=0`.

## 4. Candidate branch separation

PR #38 remains OPEN and draft, unmerged, and undeployed. Its candidate engine is not evidence of production behavior and was previously found nonconformant with the active package (money conversion assumptions, fixture/seed assumptions, and automatic technical refund path). No PR #38 migration or engine flag was applied to production.

PR #41 remains OPEN/unmerged/undeployed; CI #566 succeeded with `npm run check` PASS and `npm test` 348/348 PASS. That PR is a Member legacy-route boundary candidate only; it does not implement Winrate or the round engine. No push workflow run was returned for the current main commit during this check; no local checkout/test was run in this environment.

## 5. Requirement-by-requirement finding

| Active package requirement | Current-main evidence | Result |
|---|---|---|
| Winrate GLOBAL default | No backend policy code/table/route | ABSENT |
| PER_USER override by one user_id | No user override control or backend policy | ABSENT |
| PROBABILITY mode | Local UI preview only; no server engine | ABSENT |
| BATCH_QUOTA with isolated batches, shuffle, partial/remainder records | Local estimate only; no backend batch store/engine | ABSENT |
| Global pause blocks every new round | Legacy Owner system pause is separate; no Koin round admission gate | ABSENT |
| Version/effective time/actor/reason/status/audit | Only prototype label and fixture row | ABSENT |
| Immutable policy snapshot on accepted round | No round record/snapshot code | ABSENT |
| Server-trusted outcome and effective winrate | No backend outcome function or route | ABSENT |
| MENANG/KALAH terminal outcomes only | No Koin outcome state machine | ABSENT |
| Idempotent Koin settlement and no double debit/credit | Existing idempotency tests cover legacy USDT trade settlement only | ABSENT |
| Technical recovery without automatic refund | No Koin recovery path; legacy PR #38 candidate has a conflicting auto-refund path | ABSENT |
| Exact pre-confirmation Member disclosure | UI prototype contains partial generic wording, but no server-sourced effective policy disclosure | NOT INTEGRATED |

## 6. Decision

**Outcome/Admin Winrate implementation is ABSENT from current production main and production D1.** The only Winrate UI is a disabled local prototype. The existing Admin settlement engine is an economic-asset USDT flow and must remain separate from Koin.

Gate 0 remains **NO-GO** for round, outcome, ledger, provisioning or schema implementation. No source/main/public/auth page, Worker, D1 schema/data, balance, ledger, round, settlement, user, session or secret was changed.

**Next exact task:** `G0-MARKET-REFERENCE-AUDIT-055` — reverify current-main market provider/symbol/timeframe mapping, timestamps/freshness/stale/error/fallback behavior and prove market reference cannot feed the Koin outcome engine.
