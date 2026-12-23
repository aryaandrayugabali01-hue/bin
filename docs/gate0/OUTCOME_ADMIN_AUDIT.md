# Outcome Engine and Admin Winrate Audit — Gate 0

## 1. Verified source behavior

Current main `src/koin-engine.js` contains:
- Global and Per User policy resolution in `resolvePolicy()`.
- Per-user override precedence when an active, effective override exists; otherwise Global policy is used.
- Server-side outcome selection: `secureRandomInt(10000) < effectiveWinrateBp`.
- New round stores `planned_outcome`, effective winrate, policy version fields, target user, and immutable `policy_snapshot_json`.
- Admin policy input rejects payout/multiplier fields; Admin Winrate is not a payout factor.
- Global pause is checked in the round insert predicate together with system pause. The atomic GLOBAL pause fix is present in main; PR #103 must not be cherry-picked.
- Round creation and policy/provisioning requests use idempotency keys.
- Terminal outcome is MENANG or KALAH; source does not define draw/expired as an outcome.
- Market data is not imported by the outcome engine.

## 2. Payout contract

The current source and migration 0028 implement a server-selected profit component of 85–95% in 1% steps. The current BOS correction is authoritative:
- `r = 0.85–0.95`, inclusive, step 0.01.
- `N = M × r`.
- `H = M + N`.
- Total return is 1.85x–1.95x including stake.
- Admin Winrate 0–100% is a separate MENANG/KALAH distribution setting.
- All amounts use integer cents / two decimal Koin and round up the absolute value to one cent.

The older ZIP payout range is superseded only by the direct 19 December BOS correction.

## 3. Policy and audit trail

- Main source supports GLOBAL and PER_USER policy writes.
- Migration 0031 seeds initial Global Winrate 50.00% only if no Global policy exists; it is not applied in production.
- Production `koin_policy_versions` has 0 rows; therefore no active Global policy is evidenced.
- Migration 0028 blocks non-PROBABILITY policy/round writes and batch fields on new rounds.
- Migration 0033 is not applied; its additional insert/update guards on `koin_policy_batches` are not live.
- Policy versions are immutable in production through triggers; round snapshot immutability is enforced by the settlement trigger.
- The Admin/Owner controls cannot be accepted in production because Owner and assignment/auth generation are absent.

## 4. Settlement and recovery

- Round reservation and settlement are database-triggered.
- The settlement trigger accepts only RUNNING → SETTLED and validates the immutable snapshot and planned outcome.
- The after-settlement trigger updates the materialized account and writes one ledger event.
- `settleDueRounds()` scans due RUNNING rounds; Worker cron is configured every minute, and Member read APIs also invoke settlement.
- No production rounds exist, so live restart/reconciliation behavior remains a QA acceptance item.
- Technical failures are not terminal outcomes; recovery behavior after a Worker restart must be proven by QA.

## 5. Member disclosure and UI findings

- UI has a pre-confirmation modal with effective Winrate and GLOBAL/PER USER source.
- It states non-cash simulation and that the graph is visual only.
- The current disclosure wording is shorter than the exact BOS-required sentence; exact copy acceptance remains open.
- Current UI shows the 1.85x–1.95x total multiplier including stake.
- Top Up is rendered as a disabled “Segera Hadir” placeholder in the Log tab; no active top-up API is present in main source.

## 6. Gate decision

Outcome logic is present in source, but production readiness is NO-GO because the Global 50% seed and 50,000 cap are not live, Owner/assignment/auth generation are absent, and restart/settlement QA has not been accepted against the approved schema.
