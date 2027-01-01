export const INTERNAL_NOMINAL_PER_KOIN_IDR = 100;
export const KOIN_MINOR_UNITS_PER_KOIN = 100;

function decimalParts(value) {
  const match = String(value ?? '').trim().match(/^([+]?)(\d+)(?:\.(\d*))?(?:e([+-]?\d+))?$/i);
  if (!match) return null;
  let digits = (match[2] + (match[3] || '')).replace(/^0+(?=\d)/, '');
  let scale = (match[3] || '').length - Number(match[4] || 0);
  if (scale < 0) {
    digits += '0'.repeat(-scale);
    scale = 0;
  }
  if (scale > 24) return null;
  return { integer: BigInt(digits || '0'), scale };
}

/**
 * Converts a balance already represented in 0.01-Koin minor units to whole IDR.
 * 100 minor units are one Koin and one Koin is Rp100, so both scales cancel.
 */
export function koinMinorUnitsToIdr(koinMinorUnits) {
  if (!Number.isSafeInteger(koinMinorUnits) || koinMinorUnits < 0) return null;
  const value = BigInt(koinMinorUnits) * BigInt(INTERNAL_NOMINAL_PER_KOIN_IDR) /
    BigInt(KOIN_MINOR_UNITS_PER_KOIN);
  if (value > BigInt(Number.MAX_SAFE_INTEGER)) return null;
  return Number(value);
}

/**
 * Converts a positive market price in quote currency plus a validated IDR FX rate
 * into 0.01-Koin minor units. The value is rounded upward to the next 0.01 Koin.
 */
export function marketPriceToKoinMinorUnits(price, fxRate) {
  const p = decimalParts(price);
  const fx = decimalParts(fxRate);
  if (!p || !fx || p.integer <= 0n || fx.integer <= 0n) return null;

  const decimalScale = 10n ** BigInt(p.scale + fx.scale);
  const numerator = p.integer * fx.integer * BigInt(KOIN_MINOR_UNITS_PER_KOIN);
  const denominator = decimalScale * BigInt(INTERNAL_NOMINAL_PER_KOIN_IDR);
  const minorUnits = (numerator + denominator - 1n) / denominator;
  if (minorUnits <= 0n || minorUnits > BigInt(Number.MAX_SAFE_INTEGER)) return null;
  return Number(minorUnits);
}

/** Formats integer 0.01-Koin minor units without floating-point arithmetic. */
export function formatKoinMinorUnits(koinMinorUnits) {
  if (!Number.isSafeInteger(koinMinorUnits) || koinMinorUnits < 0) return null;
  const whole = Math.floor(koinMinorUnits / KOIN_MINOR_UNITS_PER_KOIN);
  const fraction = String(koinMinorUnits % KOIN_MINOR_UNITS_PER_KOIN).padStart(2, '0');
  return whole + '.' + fraction;
}
