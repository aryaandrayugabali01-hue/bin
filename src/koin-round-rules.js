export const KOIN_ROUND_DURATION_OPTIONS = Object.freeze([
  Object.freeze({ seconds: 15, milliseconds: 15000, mode: 'ADMIN_WINRATE' }),
  Object.freeze({ seconds: 30, milliseconds: 30000, mode: 'ADMIN_WINRATE' }),
  Object.freeze({ seconds: 45, milliseconds: 45000, mode: 'ADMIN_WINRATE' }),
  Object.freeze({ seconds: 60, milliseconds: 60000, mode: 'ADMIN_WINRATE' }),
  Object.freeze({ seconds: 300, milliseconds: 300000, mode: 'HYBRID_5M' })
]);

export const KOIN_MIN_STAKE_MINOR = 10000;
export const KOIN_MAX_STAKE_MINOR = 5000000;
const MAX_TICKET = 10000;

function invalid(message, code) {
  return Object.assign(new Error(message), { status: 400, code });
}

function isSafePositiveInteger(value) {
  return Number.isSafeInteger(value) && value > 0;
}

function validateDirection(direction) {
  if (direction !== 'NAIK' && direction !== 'TURUN') {
    throw invalid('Arah ronde harus NAIK atau TURUN.', 'INVALID_DIRECTION');
  }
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

function validatePriceTicks({ entryTicks, tickSizeTicks }) {
  if (!isSafePositiveInteger(entryTicks) || !isSafePositiveInteger(tickSizeTicks)) {
    throw invalid('Harga entry atau tick size tidak valid.', 'INVALID_PRICE_TICK');
  }
}

function syntheticCloseTicks({ entryTicks, tickSizeTicks, direction, outcome }) {
  validateDirection(direction);
  if (outcome !== 'MENANG' && outcome !== 'KALAH') {
    throw invalid('Outcome sintetis hanya MENANG atau KALAH.', 'INVALID_OUTCOME');
  }
  const followsDirection = outcome === 'MENANG';
  const movesUp = (direction === 'NAIK') === followsDirection;
  const result = entryTicks + (movesUp ? tickSizeTicks : -tickSizeTicks);
  if (!Number.isSafeInteger(result) || result <= 0) {
    throw invalid('Harga penutupan sintetis keluar dari batas valid.', 'SYNTHETIC_PRICE_OUT_OF_RANGE');
  }
  return result;
}

function validatePolicyTicket(targetBps, ticket) {
  if (!Number.isInteger(targetBps) || targetBps < 0 || targetBps > 10000) {
    throw invalid('Winrate policy harus berada pada 0 sampai 100 persen.', 'INVALID_WINRATE');
  }
  if (!Number.isInteger(ticket) || ticket < 0 || ticket >= MAX_TICKET) {
    throw invalid('Tiket resolver harus berada pada 0 sampai 9,999.', 'INVALID_OUTCOME_TICKET');
  }
}

export function resolveAdminWinrateRound({
  targetBps, ticket, direction, entryTicks, tickSizeTicks, policyEffectiveAtExpiry
}) {
  if (policyEffectiveAtExpiry !== true) {
    return {
      technicalStatus: 'RECONCILIATION_REQUIRED',
      outcome: null,
      resolverReason: 'POLICY_NOT_PROVEN_EFFECTIVE_AT_EXPIRY',
      houseLedgerMutation: false
    };
  }
  validatePolicyTicket(targetBps, ticket);
  validateDirection(direction);
  validatePriceTicks({ entryTicks, tickSizeTicks });
  const outcome = ticket < targetBps ? 'MENANG' : 'KALAH';
  return {
    outcome,
    outcomeTicket: ticket,
    decisionMode: 'ADMIN_WINRATE',
    syntheticClosingTicks: syntheticCloseTicks({ entryTicks, tickSizeTicks, direction, outcome }),
    closingPriceProvenance: 'SYNTHETIC_FOR_DISPLAY'
  };
}

export function resolveHybrid5mRound({
  entryTicks,
  closingTicks,
  pipSizeTicks,
  tickSizeTicks,
  direction,
  expiryQuoteAgeMs,
  exactExpiryTickAvailable,
  feedHealthyAtExpiry,
  policyEffectiveAtExpiry,
  policyEnabled,
  targetBps,
  winrateTicket
}) {
  validateDirection(direction);
  validatePriceTicks({ entryTicks, tickSizeTicks });

  if (!Number.isSafeInteger(closingTicks) || closingTicks <= 0 ||
      !isSafePositiveInteger(pipSizeTicks)) {
    throw invalid('Historical closing tick atau pip size tidak valid.', 'INVALID_EXPIRY_PRICE');
  }

  const quoteAgeValid = Number.isInteger(expiryQuoteAgeMs) &&
    expiryQuoteAgeMs >= 0 && expiryQuoteAgeMs <= 2000;
  if (!quoteAgeValid || exactExpiryTickAvailable !== true || feedHealthyAtExpiry !== true) {
    return {
      technicalStatus: 'VOID_REFUNDED',
      outcome: null,
      resolverReason: !quoteAgeValid ? 'EXPIRY_QUOTE_STALE_OR_INVALID'
        : exactExpiryTickAvailable !== true ? 'EXACT_EXPIRY_TICK_MISSING'
          : 'FEED_NOT_HEALTHY_AT_EXPIRY',
      houseLedgerMutation: false
    };
  }

  const deltaTicks = Math.abs(closingTicks - entryTicks);
  if (!Number.isSafeInteger(deltaTicks)) {
    throw invalid('Jarak harga expiry melampaui batas numerik.', 'INVALID_EXPIRY_DELTA');
  }

  if (BigInt(deltaTicks) >= BigInt(pipSizeTicks) * 2n) {
    const marketUp = closingTicks > entryTicks;
    const won = (direction === 'NAIK') === marketUp;
    return {
      technicalStatus: 'SETTLEMENT_READY',
      outcome: won ? 'MENANG' : 'KALAH',
      decisionMode: 'HYBRID_5M_MARKET',
      deltaTicks,
      marketClosingTicks: closingTicks,
      closingPriceProvenance: 'HISTORICAL_EXPIRY_TICK',
      resolverReason: 'MARKET_DIRECTION_AT_LEAST_TWO_PIPS',
      policyUsed: false,
      houseLedgerMutation: true
    };
  }

  if (policyEffectiveAtExpiry !== true) {
    return {
      technicalStatus: 'RECONCILIATION_REQUIRED',
      outcome: null,
      decisionMode: 'HYBRID_5M_WINRATE_FALLBACK',
      deltaTicks,
      resolverReason: 'POLICY_NOT_PROVEN_EFFECTIVE_AT_EXPIRY',
      houseLedgerMutation: false
    };
  }

  if (policyEnabled !== true) {
    return {
      technicalStatus: 'VOID_REFUNDED',
      outcome: null,
      decisionMode: 'HYBRID_5M_WINRATE_FALLBACK',
      deltaTicks,
      resolverReason: 'WINRATE_POLICY_INACTIVE_AT_EXPIRY',
      houseLedgerMutation: false
    };
  }
  validatePolicyTicket(targetBps, winrateTicket);

  if (BigInt(tickSizeTicks) >= BigInt(pipSizeTicks) * 2n) {
    throw invalid('Tick size tidak memungkinkan harga sintetis tetap di bawah dua pip.', 'SYNTHETIC_TICK_TOO_LARGE');
  }

  const outcome = winrateTicket < targetBps ? 'MENANG' : 'KALAH';
  return {
    technicalStatus: 'SETTLEMENT_READY',
    outcome,
    decisionMode: 'HYBRID_5M_WINRATE_FALLBACK',
    deltaTicks,
    marketClosingTicks: closingTicks,
    syntheticClosingTicks: syntheticCloseTicks({
      entryTicks, tickSizeTicks, direction, outcome
    }),
    closingPriceProvenance: 'SYNTHETIC_FOR_DISPLAY',
    resolverReason: 'MARKET_MOVE_BELOW_TWO_PIPS_USE_POLICY_AT_EXPIRY',
    policyUsed: true,
    houseLedgerMutation: true
  };
}
