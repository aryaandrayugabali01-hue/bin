# Run 299 follow-up — Admin Winrate control/UI contract audit

- Timestamp: 2026-12-18T17:30:25+07:00 (Asia/Jakarta).
- Current main: `3999a6df6d46c9ea416d26fcd1eb48c75354ba73`.
- `src/ui.js` blob `d2b5a7cd2c54ac2da15aa976127bb141fbfbf693`:
  - Lines 4650–4654 define one Admin bottom tab `winrate`; lines 4678–4687 render one Winrate panel with Global slider, Per User slider and two history tables. This is one page with panels, not three distinct Admin Winrate screens.
  - Lines 4680–4681 describe total multiplier 1.85x–1.95x including stake, conflicting with active ZIP profit factor 0.89–0.95.
  - Lines 4683 and 4685 use hidden fixed reason values; no editable reason field.
  - No `data-admin-koin-pause`, `/api/admin/koin/pause` UI request, effectiveAt/expiry input, distribution-mode selector, or batch-size input exists in the Admin UI.
- `src/koin-engine.js` blob `a7f05d48dc95c113fa9651cf179af580cceb95d2`:
  - Lines 346–352 accept `effectiveAt` and `expiresAt` server-side and validate expiry after effective time.
  - Lines 353–387 force `distribution_mode='PROBABILITY'` for Global and write policy version/effective/expiry/reason/actor to D1.
  - Lines 433–448 implement a GLOBAL pause API with reason and audit event. Member policy resolution lines 115–120 blocks new rounds when Global pause is active.
  - Lines 507–510 expose batch listing only; no batch creation or allocation endpoint.
  - Lines 136–137 and 248–270 persist PROBABILITY only.
- `tests/koin-engine.test.mjs` blob `c960690b375eb61b1928d817b29ac9bee36fa165` explicitly constructs a BATCH_QUOTA policy but expects PROBABILITY/null batch (lines 177–193), asserts the engine has no BATCH_QUOTA implementation (line 232), and formally asserts BATCH_QUOTA retired (lines 275–281). These tests encode the superseded contract, not the active ZIP.
- Result: backend supports immediate/scheduled effective time, expiry, Global pause and audit, but the Admin UI cannot configure pause, effective time, expiry, or custom reason. BATCH_QUOTA has no operational implementation/API; only batch listing exists. Admin Winrate screen count remains one tab, not three screens.
- Decision: **Admin Winrate NO-GO**. Active ZIP requires PROBABILITY and BATCH_QUOTA, isolated batches, policy version/effective time/actor/reason/audit, and Global pause. Existing code is only partially compliant; no code change made in Gate 0.
- Production boundary: no Worker deployment, D1 schema/data, policy, pause state, balance, ledger, round, settlement, user, session, or secret changed.
