# Outcome and Admin Winrate Audit

**Target specification:** authoritative ZIP `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`, revision 11 December 2026.  
**Source inspected:** `src/index.js`, `src/ui.js`, actual production D1 schema.

## Product rules locked by package

- Admin policy is simulation-only for the closed-loop, non-cash Koin game.
- Global is default policy; Per User override applies to one `user_id`.
- Disabled/expired/no override returns to Global.
- Global pause blocks new rounds for all users, including users with overrides.
- Modes: PROBABILITY and BATCH_QUOTA; global and each per-user batch are isolated.
- Policy version/effective time/actor/reason/status/audit trail are required.
- The accepted round stores immutable policy snapshot. Policy changes do not change active/completed rounds.
- Client must not determine outcome or effective winrate.
- Market Reference is visual only and is not an outcome source.
- Terminal outcome must be MENANG or KALAH. Technical states are recovery statuses, not outcomes.
- This audit does not implement any policy or engine.

## Source findings

Search/inspection of active Worker `src/index.js` and Koin UI shows:
- No active Koin Global policy resolver found.
- No Per User override resolver found.
- No PROBABILITY/BATCH_QUOTA outcome-selection engine found.
- No per-scope batch state/isolation logic found.
- No Koin policy version/effective-time/audit persistence found.
- No immutable policy snapshot on a Koin round found.
- No Koin round API, Koin round table or outcome record found.
- No Koin server-side terminal MENANG/KALAH settlement path found.
- No Koin payout multiplier or two-decimal integer-cents settlement logic found.
- No Koin active/completed immutability/replay behavior found.
- No Koin technical-state recovery/reconciliation path found.
- No effective winrate API exposed to Member.
- Existing Admin Winrate UI is a local preview/scaffolding only; latest main commit states preview is local and Save/Apply remain disabled, with no backend/D1 changes.

The Member preview modal contains explanatory text saying Admin-configured winrate is used, but it displays no server-sourced effective rate/scope. This text is not evidence that the policy/engine exists.

## Legacy settlement must remain separate

The legacy Admin endpoint `POST /api/admin/trades/:id/settle` accepts an Admin-supplied `profitLoss` for a legacy LONG/SHORT asset position and updates the legacy wallet/ledger. It is not the Koin outcome engine and must not be reused as one.

## Required acceptance evidence missing

| Requirement | Status |
|---|---|
| Global default policy | NOT IMPLEMENTED / not found |
| Per User precedence | NOT IMPLEMENTED / not found |
| Policy disable/expire fallback | NOT IMPLEMENTED / not found |
| Global pause precedence | Legacy system pause exists, Koin round block behavior not implemented |
| Probability selection | NOT IMPLEMENTED / not found |
| Batch quota selection/isolation/shuffle/partial accounting | NOT IMPLEMENTED / not found |
| Policy version/effective_at/actor/reason/status | NOT IMPLEMENTED / not found |
| Immutable accepted-round snapshot | NOT IMPLEMENTED / not found |
| Server-side outcome | NOT IMPLEMENTED / not found |
| MENANG/KALAH-only terminal state | NOT IMPLEMENTED / not found |
| Two-decimal Koin arithmetic/ROUND_UP | Package rule exists; executable code/storage not found |
| Active/completed round invariance | NOT IMPLEMENTED / not found |
| Idempotent Koin settlement | BELUM DIKETAHUI; generic idempotency exists but no Koin operation |
| Technical state recovery | BELUM DIKETAHUI / not found |

## Gate 0 decision contribution

Outcome/Admin engine is a critical NO-GO item. Do not connect the Winrate UI to production or mutate legacy wallet/ledger/positions. Implementation begins only after Gate 0 GO and according to the ordered phase plan in the ZIP.

## Current source/test confirmation — 2026-12-11T08:31:36+07:00

Current main source still contains no Koin round outcome or Admin Winrate persistence/API. The QA branch test `tests/admin-owner-controls.test.mjs` asserts the Admin Winrate panels are preview-only: the panel states the Koin control is not active, includes the visual-only market disclaimer, shows `Simpan konfigurasi · belum aktif`, and contains no API invocation in the Admin Winrate panel slice. This is a UI/test assertion, not a production outcome engine.

Current D1 schema has no Koin round, policy, batch, snapshot or settlement tables. No server-side GLOBAL/PER_USER resolver, PROBABILITY/BATCH_QUOTA allocator, immutable policy snapshot, or Koin MENANG/KALAH settlement endpoint is evidenced. The existing Admin position settlement endpoint is legacy trading settlement and is not the Koin outcome engine.

Gate 0 remains NO-GO for round/outcome/balance/ledger implementation. No outcome or financial data was mutated.


## Current main source verification — 2026-12-11T05:39:47.487Z (2026-12-11 12:39:47 Asia/Jakarta)

Search of current `src/index.js` blob `3404333204784e93bfa5aaba4bcc00dd12041dae` finds no Koin round or Winrate API route: no `/api/rounds`, `/api/koin`, `/api/admin/winrate`, policy resolver, batch allocator, policy snapshot, or Koin settlement handler. The matching source tokens are legacy `positions` and `trade-settlement` only.
`src/ui.js` contains a Winrate prototype panel (`data-admin-panel="winrate"`, around line 4181) and Winrate Analytics prototype. The control panel states it changes local preview only, labels the policy `WINRATE-PROTOTYPE-0.1`, and has a disabled `Simpan konfigurasi · belum aktif` action. It exposes target, probability/quota preview, chart scope and batch size, but has no Global/Per User selector or user_id override. The audit table contains sample Admin/time/version rows. No API invocation is wired to the panel. This is not an active Admin Winrate implementation.
The Koin Member screens remain static UI scaffold; the only backend market feed is legacy `/api/market`, and legacy `/api/trading/open` consumes its price for position entry/margin. No Koin outcome consumes Market Reference. No production outcome or policy code exists.


## Legacy transaction recovery audit — 2026-12-11T05:45:21.054Z (2026-12-11 12:45:21 Asia/Jakarta)

Current legacy `idempotency_requests` stores only PROCESSING/COMPLETED. Same-key completed requests replay their stored response; same key/different payload returns 409; existing PROCESSING returns 409 `IDEMPOTENCY_IN_PROGRESS`. Caught failures delete the processing row. There is no lease expiry, owner reconciliation endpoint, recovery state, or restart cleanup for a Worker termination after idempotency insert but before cleanup. Current production count is 0, so no stale request is present.
Legacy `positions` only allow OPEN/CLOSED. `POST /api/admin/trades/:id/settle` accepts Admin-supplied P/L and credits margin+P/L in a D1 batch; it is not a server-side outcome engine. `ledger` has immutable triggers and unique user/idempotency key; `wallets` remains the materialized balance and is reconciled against ledger aggregates. D1 batch is atomic per Cloudflare docs, but that does not solve a stuck PROCESSING ticket. Koin's technical-state recovery requirement remains completely unimplemented.


## Legacy financial outcome and payment scope conflict — 2026-12-11T05:48:34.944Z (2026-12-11 12:48:34 Asia/Jakarta)

Current main retains manual IDR deposit/withdrawal and asset exchange mutation endpoints, plus Dipay QRIS invoice/status/callback routes. The deployed Worker has no Dipay API key secret bindings, so Dipay reports NOT_CONFIGURED; manual deposit/withdrawal and exchange handlers remain in source. Legacy trade-open and Admin P/L settlement also remain. These are not part of the locked non-cash Koin product and must not be reused for Koin or left reachable in the final release. Current production counts for deposits, withdrawals, exchanges, ledger and positions are all zero; no mutation was tested or executed.


## Current-main source confirmation — 2026-12-11T14:25:56+07:00

Current main `src/index.js` contains no server-side Koin outcome/policy route or Koin round settlement engine. `src/ui.js` contains the Admin Winrate prototype in `adminStage1Panels()` and local-only `updateWinratePreview()`. The Save action is disabled, the preview states it is local and not saved/applied, and the Winrate panel contains no API call. The analytics and audit-history rows are fixed fixture content. There is no Global/Per User policy resolver, precedence, effective-time scheduler, server-side probability or isolated batch quota, policy version/snapshot, immutable round policy, Koin audit persistence, pause enforcement for Koin rounds, or technical-state recovery.

The legacy `system_control` pause is an application-wide legacy control; it is not the required Admin Winrate GLOBAL pause policy. Legacy Admin settlement and wallet operations remain attached to the old asset/position model and are not Koin settlement. This is source absence verified on current main, not a claim that the product engine works.
