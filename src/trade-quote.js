export const TRADE_QUOTE_MAX_DRIFT_RATIO = 0.0025;

export function isTradeQuoteWithinTolerance(expectedPrice, expectedMargin, actualPrice, actualMargin) {
  const values = [expectedPrice, expectedMargin, actualPrice, actualMargin].map(Number);
  if (!values.every(value => Number.isFinite(value) && value > 0)) return false;
  const [expectedPriceValue, expectedMarginValue, actualPriceValue, actualMarginValue] = values;
  const priceDrift = Math.abs(actualPriceValue - expectedPriceValue) / expectedPriceValue;
  const marginDrift = Math.abs(actualMarginValue - expectedMarginValue) / expectedMarginValue;
  return priceDrift <= TRADE_QUOTE_MAX_DRIFT_RATIO && marginDrift <= TRADE_QUOTE_MAX_DRIFT_RATIO;
}
