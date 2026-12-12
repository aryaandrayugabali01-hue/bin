export const KOIN_ROUND_DURATION_OPTIONS = Object.freeze([
  Object.freeze({ seconds: 15, milliseconds: 15000, mode: 'ADMIN_WINRATE' }),
  Object.freeze({ seconds: 30, milliseconds: 30000, mode: 'ADMIN_WINRATE' }),
  Object.freeze({ seconds: 45, milliseconds: 45000, mode: 'ADMIN_WINRATE' }),
  Object.freeze({ seconds: 60, milliseconds: 60000, mode: 'ADMIN_WINRATE' }),
  Object.freeze({ seconds: 300, milliseconds: 300000, mode: 'ADMIN_WINRATE' })
]);

export const KOIN_MIN_STAKE_MINOR = 10000;
export const KOIN_MAX_STAKE_MINOR = 5000000;
const MAX_TICKET = 10000;

function invalid(message, code) {
  return Object.assign(new Error(message), { status: 400, code });
}

export function normalizeKoinRoundDurationSeconds(value) {
  const seconds = typeof value === 'number' ? value : Number(String(value ?? '').trim());
  if (!Number.isInteger(seconds) || !KOIN_ROUND_DURATION_OPTIONS.some(option => option.seconds === seconds)) {
    throw invalid('Durasi ronde harus 15, 30, 45, 60, atau 300 detik.', 'INVALID_DURATION');
  }
  return seconds;
}

export function validateKoinStakeMinor(value) {
  if (!Number.isSafeInteger(value) || value < KOIN_MIN_STAKE_MINOR || value > KOIN_MAX_STAKE_MINOR) {
    throw invalid('Modal ronde harus 100.00 sampai 50,000.00 Koin.', 'STAKE_OUT_OF_RANGE');
  }
  return value;
}

/** Resolve a round from the immutable Admin Winrate snapshot taken at acceptance. */
export function resolveAdminWinrateRound({ targetBps, ticket, policySnapshotAtAcceptance }) {
  if (policySnapshotAtAcceptance !== true) {
    return {
      technicalStatus: 'RECONCILIATION_REQUIRED',
      outcome: null,
      resolverReason: 'POLICY_SNAPSHOT_MISSING_AT_ACCEPTANCE',
      houseLedgerMutation: false
    };
  }
  if (!Number.isInteger(targetBps) || targetBps < 0 || targetBps > 10000) {
    throw invalid('Winrate policy harus berada pada 0 sampai 100 persen.', 'INVALID_WINRATE');
  }
  if (!Number.isInteger(ticket) || ticket < 0 || ticket >= MAX_TICKET) {
    throw invalid('Tiket resolver harus berada pada 0 sampai 9,999.', 'INVALID_OUTCOME_TICKET');
  }
  return {
    technicalStatus: 'OUTCOME_FIXED',
    outcome: ticket < targetBps ? 'MENANG' : 'KALAH',
    outcomeTicket: ticket,
    decisionMode: 'ADMIN_WINRATE',
    policySnapshotAtAcceptance: true
  };
}

/** Paired internal house posting for the Member's net round movement. */
export function planHouseCounterPosting({ outcome, stakeMinor, profitMinor, totalReturnMinor }) {
  if (!Number.isSafeInteger(stakeMinor) || stakeMinor <= 0 ||
      !Number.isSafeInteger(profitMinor) || profitMinor < 0 ||
      !Number.isSafeInteger(totalReturnMinor) || totalReturnMinor < 0) {
    throw new RangeError('Round settlement amounts are invalid.');
  }
  if (outcome === 'MENANG') {
    if (profitMinor <= 0 || totalReturnMinor !== stakeMinor + profitMinor) {
      throw new RangeError('Winning round payout does not match stake plus profit.');
    }
    return {
      eventType: 'ROUND_WIN_PROFIT_DEBIT',
      houseDeltaMinor: -profitMinor,
      memberNetDeltaMinor: profitMinor
    };
  }
  if (outcome === 'KALAH') {
    if (profitMinor !== 0 || totalReturnMinor !== 0) {
      throw new RangeError('Losing round cannot include a profit or return.');
    }
    return {
      eventType: 'ROUND_LOSS_STAKE_CREDIT',
      houseDeltaMinor: stakeMinor,
      memberNetDeltaMinor: -stakeMinor
    };
  }
  throw new RangeError('Round outcome must be MENANG or KALAH.');
}
