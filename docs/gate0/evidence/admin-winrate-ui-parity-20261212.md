# Admin Winrate UI/API Parity Audit

**Task:** G0-OUTCOME-ADMIN-AUDIT-045  
**Inspected:** 2026-12-12T15:13:09.306+07:00 (Asia/Jakarta)  
**Authoritative package SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Repository main:** 1f05f2d08072441ac14f5890cfcab4c39efcd66b  
**Source:** src/ui.js blob 69928dc7dc539207d15e042b90d11c15574256d0; src/index.js main; D1 biner-db read-only catalog.

## 1. Existing Admin prototype

- adminStage1Panels() begins at src/ui.js:4174.
- The legacy Winrate Control panel is rendered at src/ui.js:4181.
- updateWinratePreview() begins at src/ui.js:4194 and computes only a local DOM preview. Its UI copy explicitly says the preview is local and is not saved or applied.
- adminView() begins at src/ui.js:4241 and fetches only legacy endpoints: /api/admin/overview, /deposits, /withdrawals, /users, /positions, /trades, /accounts, /invites and /mous. No Winrate policy endpoint is called.
- applyAdminTab() begins at src/ui.js:4609 and only switches local panels.
- The Winrate panel's save/apply action is disabled. The Audit Log panel contains fixture/demo rows and a DATA CONTOH marker; it is not a server audit.
- Legacy navigation includes winrate, winrate-analytics, audit-log and payout-config. These do not equal the final Global, Per User and Winrate Audit Log screens.

### Prototype fields observed

- Target percentage 0–100.
- Mode values probability and quota (not a persisted PROBABILITY/BATCH_QUOTA policy).
- Scope by market symbol: all, BTC/USDT, ETH/USDT, XAU/USD, EUR/USD.
- Duration scope; the visible 1-minute option is disabled pending approval.
- Player group values all, virtual and test; no user_id override selector.
- Start/end, daily/weekday/weekend schedule, batch size, status, pause and reason inputs.
- Preview calculation is local; there is no server write, effective policy resolution, per-user precedence or batch isolation.

## 2. Required final contract comparison

| Required final behavior | Current source evidence | Result |
|---|---|---|
| GLOBAL default and PER_USER override by one user_id | No per-user screen or user_id selector; current scope is market symbol/group | ABSENT |
| Disable/expire override falls back to GLOBAL | No persisted override model | ABSENT |
| PROBABILITY and BATCH_QUOTA server policy | UI-only probability/quota preview; no API | ABSENT |
| GLOBAL and each PER_USER batch isolation, randomized order, partial/rounding ledger | No batch engine/table/API | ABSENT |
| Version, effective_at, actor, reason, status and audit trail | Local form fields only; audit panel is fixture | ABSENT |
| Immutable policy snapshot on accepted round | No Koin round table or snapshot field | ABSENT |
| GLOBAL pause blocks all new rounds, including PER_USER | Local pause input only; no server gate | ABSENT |
| Server-side MENANG/KALAH outcome | No Koin outcome endpoint/engine | ABSENT |
| Active/completed round invariant | No Koin round lifecycle | ABSENT |
| Idempotent settlement and technical recovery | Legacy wallet/trading idempotency exists, but no Koin settlement/recovery | ABSENT for Koin |
| Winrate independent of payout factor | No Koin payout engine | ABSENT |
| Member effective-winrate disclosure | Arena preview does not show effective percentage or GLOBAL/PER_USER source | ABSENT |
| No economic-asset outcome control | Prototype banner says internal non-cash game only, but market-symbol scope and legacy wallet/trading Admin remain separate | PARTIAL boundary statement only |

## 3. Worker/API evidence

A complete main src/index.js source scan found no active route or symbol matching Koin, Winrate, BATCH_QUOTA, policy_snapshot or round_outcome. The Admin UI's data loader only calls the legacy Admin endpoints listed above. No server-side Winrate policy API is present.

## 4. Actual production D1 evidence

A read-only sqlite_master SELECT returned 19 application tables:

audit_logs, auth_attempts, auth_identities, d1_migrations, deposit_requests, exchange_trades, idempotency_requests, invite_codes, ledger, mou_documents, owner_guard, positions, sessions, system_control, trade_open_rate_limits, user_notifications, users, wallets, withdrawal_requests.

The policy/table filter returned only the legacy ledger table. No Koin, Winrate, round, policy, batch or outcome table exists. The existing ledger stores legacy asset/event_type/available_delta/locked_delta/reference/idempotency fields; it is not a Koin ledger contract.

D1 metadata: rows_written=0; changed_db=false. No production DDL/DML or migration occurred.

## 5. Tests and decision

- Member Koin UI suite has 10 tests, but these verify visual scaffolding and disabled actions, not a Winrate engine.
- Candidate PR #40 CI run #555 passed 412/412 overall; production deploy was skipped.
- No final Admin Winrate backend or policy regression suite exists.

**Result:** the old Winrate screen is a read-only prototype only. All final server-side policy, outcome, snapshot, batch, audit and recovery requirements remain ABSENT. Gate 0 remains NO-GO for functional round/ledger/schema/data changes.

No production Worker, D1, balance, ledger, round, settlement, user, session, public page or secret value was changed.
