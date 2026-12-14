const MAX_SAFE_BIGINT = BigInt(Number.MAX_SAFE_INTEGER);

function parseUnsignedDecimal(value, label) {
  const raw = typeof value === 'string'
    ? value.trim()
    : typeof value === 'number' && Number.isFinite(value)
      ? String(value)
      : '';

  if (!raw || raw.length > 80 || !/^(?:0|[1-9][0-9]*)(?:\.[0-9]+)?$/.test(raw)) {
    throw new TypeError(label + ' harus berupa angka desimal non-negatif yang valid.');
  }

  const [wholeText, fractionText = ''] = raw.split('.');
  return { whole: BigInt(wholeText), fraction: fractionText };
}

function toSafeNumber(value, label) {
  if (value < 0n || value > MAX_SAFE_BIGINT) {
    throw new RangeError(label + ' berada di luar rentang integer aman.');
  }
  return Number(value);
}

/**
 * Convert a positive Koin decimal into integer hundredths (0.01 Koin).
 * Extra non-zero decimal places are rounded upward, never downward.
 */
export function parseKoinCents(value) {
  const { whole, fraction } = parseUnsignedDecimal(value, 'Nominal Koin');
  const hundredths = BigInt(fraction.slice(0, 2).padEnd(2, '0') || '0');
  const discarded = fraction.slice(2);
  let cents = whole * 100n + hundredths;

  if (/[1-9]/.test(discarded)) cents += 1n;
  return toSafeNumber(cents, 'Nominal Koin');
}

/** Format integer hundredths as an exact Koin decimal string. */
export function formatKoinCents(value) {
  if (!Number.isSafeInteger(value)) {
    throw new TypeError('Saldo Koin harus berupa integer aman.');
  }

  const amount = BigInt(value);
  const negative = amount < 0n;
  const absolute = negative ? -amount : amount;
  const whole = absolute / 100n;
  const fraction = String(absolute % 100n).padStart(2, '0');
  return (negative ? '-' : '') + whole.toString() + '.' + fraction;
}

/**
 * Convert an IDR-denominated asset reference price to whole Koin.
 * This is a backend reference-price transform, not a redemption/exchange rate.
 */
export function assetIdrPriceToWholeKoin(value) {
  const { whole, fraction } = parseUnsignedDecimal(value, 'Harga referensi aset');
  const scale = 10n ** BigInt(fraction.length);
  const numerator = whole * scale + BigInt(fraction || '0');
  const denominator = 100n * scale;
  const koin = (numerator + denominator - 1n) / denominator;
  return toSafeNumber(koin, 'Harga referensi aset dalam Koin');
}

/**
 * Compute the approved game settlement using integer hundredths only.
 * payoutFactor is one of the exact two-decimal strings from 0.89 to 0.95.
 */
export function calculateKoinSettlement(stakeCents, outcome, payoutFactor) {
  if (!Number.isSafeInteger(stakeCents) || stakeCents <= 0) {
    throw new TypeError('Modal ronde harus berupa integer Koin positif.');
  }

  if (outcome !== 'MENANG' && outcome !== 'KALAH') {
    throw new TypeError('Outcome final hanya MENANG atau KALAH.');
  }

  if (outcome === 'KALAH') {
    return {
      stakeCents,
      outcome,
      winValueCents: 0,
      payoutCents: 0,
      netChangeCents: -stakeCents
    };
  }

  if (typeof payoutFactor !== 'string' || !/^0\.(89|90|91|92|93|94|95)$/.test(payoutFactor)) {
    throw new TypeError('Faktor kemenangan harus 0.89 sampai 0.95 dengan langkah 0.01.');
  }

  const factorPercent = BigInt(payoutFactor.slice(2));
  const stake = BigInt(stakeCents);
  const winValue = (stake * factorPercent + 99n) / 100n;
  const payout = stake + winValue;

  return {
    stakeCents,
    outcome,
    winValueCents: toSafeNumber(winValue, 'Nilai kemenangan'),
    payoutCents: toSafeNumber(payout, 'Total hadiah'),
    netChangeCents: toSafeNumber(winValue, 'Perubahan bersih')
  };
}
