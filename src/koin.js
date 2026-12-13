const MAX_SAFE_SUBUNITS = BigInt(Number.MAX_SAFE_INTEGER);

/**
 * Parse a positive decimal Koin amount into integer 0.01-Koin subunits.
 * Extra fractional precision is rounded up on the absolute amount.
 * The caller applies a debit sign only after parsing.
 */
export function parseKoinSubunits(value) {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw || raw.length > 64 || !/^\d+(?:\.\d+)?$/.test(raw)) {
    throw Object.assign(new Error('Nominal Koin harus berupa string angka positif.'), {
      status: 400,
      code: 'INVALID_KOIN_AMOUNT'
    });
  }

  const [wholePart, fractionPart = ''] = raw.split('.');
  let subunits = BigInt(wholePart) * 100n;
  subunits += BigInt((fractionPart + '00').slice(0, 2) || '0');
  if (/[1-9]/.test(fractionPart.slice(2))) subunits += 1n;

  if (subunits <= 0n || subunits > MAX_SAFE_SUBUNITS) {
    throw Object.assign(new Error('Nominal Koin harus lebih besar dari nol dan berada dalam batas angka aman.'), {
      status: 400,
      code: 'INVALID_KOIN_AMOUNT'
    });
  }
  return Number(subunits);
}

/** Format signed integer subunits as a fixed two-decimal Koin string. */
export function formatKoinSubunits(value) {
  let subunits;
  try {
    if (typeof value === 'number' && !Number.isSafeInteger(value)) throw new Error('unsafe integer');
    subunits = typeof value === 'bigint' ? value : BigInt(String(value ?? '0'));
  } catch {
    throw new TypeError('Nilai subunit Koin harus berupa integer aman.');
  }
  const negative = subunits < 0n;
  const absolute = negative ? -subunits : subunits;
  const whole = absolute / 100n;
  const fraction = String(absolute % 100n).padStart(2, '0');
  return (negative ? '-' : '') + whole.toString() + '.' + fraction;
}

/**
 * Convert an integer IDR asset reference price into whole Koin using the
 * fixed backend-only reference basis Rp100 per Koin. This is not a cash
 * conversion or a Member-balance valuation.
 */
export function convertIdrAssetReferencePriceToKoin(value) {
  const raw = typeof value === 'string' ? value.trim() : '';
  if (!raw || raw.length > 64 || !/^\\d+$/.test(raw)) {
    throw Object.assign(new Error('Harga referensi IDR harus berupa string integer positif.'), {
      status: 400,
      code: 'INVALID_IDR_REFERENCE_PRICE'
    });
  }
  const idr = BigInt(raw);
  if (idr <= 0n) {
    throw Object.assign(new Error('Harga referensi IDR harus lebih besar dari nol.'), {
      status: 400,
      code: 'INVALID_IDR_REFERENCE_PRICE'
    });
  }
  const koin = (idr + 99n) / 100n;
  if (koin > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw Object.assign(new Error('Harga referensi Koin melampaui batas integer aman.'), {
      status: 400,
      code: 'IDR_REFERENCE_PRICE_TOO_LARGE'
    });
  }
  return Number(koin);
}
