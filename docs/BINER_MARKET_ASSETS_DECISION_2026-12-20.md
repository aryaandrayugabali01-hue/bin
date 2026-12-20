# BINER Market Reference and Entry Price Amendment — 20 December 2026

**Authority:** BOS instructions in this project conversation on 20 December 2026.  
**Status:** Approved for the exact 12 symbols, market quote display, derived Koin estimate and immutable entry-price history.  
**Scope:** Member Home quotes, Arena asset picker and detail, All Symbols, new-round validation, market snapshot API, Koin round records and history.

## 1. Approved symbols

Only these clean symbols are selectable for new Koin rounds. The displayed symbol has no .vxc or CENT suffix.

| Group | Symbol | Description |
|---|---|---|
| Metals | XAGUSD | Silver vs US Dollar |
| Metals | XAUUSD | Gold vs US Dollar |
| FX Majors | AUDUSD | Australian Dollar vs US Dollar |
| FX Majors | EURUSD | Euro vs US Dollar |
| FX Majors | GBPUSD | Great Britain Pound vs US Dollar |
| FX Majors | NZDUSD | New Zealand Dollar vs US Dollar |
| Crypto | BCHUSD | Bitcoin Cash vs US Dollar |
| Crypto | BTCEUR | Bitcoin vs Euro |
| Crypto | BTCUSD | Bitcoin vs US Dollar |
| Crypto | DOGEUSD | Dogecoin vs US Dollar |
| Crypto | ETHUSD | Ethereum vs US Dollar |
| Crypto | LTCUSD | Litecoin vs US Dollar |

The UI, server allowlist and new-round D1 constraint use this same exact list. Earlier canonical symbols and .vxc values are retained in historical database compatibility only; the application rejects them for new rounds.

## 2. Live quote provider and freshness

- **Primary quote feed:** BiQuote public /api/latest batch Market Data endpoint. The request uses the 12 approved symbols. Its API documentation describes anonymous/no-key read access, mid pricing for FX/CFD, marketState, stale, quoteAgeSeconds, timestamp, and lastQuoteAt.
- **Crypto fallback:** Kraken public Ticker endpoint fills only missing or stale crypto pairs: BCHUSD, BTCEUR (Kraken XBT/EUR), BTCUSD (XBT/USD), DOGEUSD (XDG/USD), ETHUSD and LTCUSD. It is unauthenticated public market data.
- A new round can start only when its selected instrument has a positive price, marketState=open, stale=false, an explicit quote age no greater than 30 seconds, and a valid Rupiah conversion reference. A closed market, stale quote or unavailable quote is displayed distinctly and rejected for new entry.
- The server forces a fresh quote snapshot at round acceptance. The server derives the entry price from BiQuote mid, or from the midpoint of Kraken best bid/ask when Kraken supplied the fallback quote. The browser cannot submit or override entry price.
- Member screens refresh the public snapshot on a five-second cadence and show per-symbol market state. This is snapshot delivery by polling; it is not tick-by-tick exchange execution.

Official references:
- BiQuote API: https://biquote.io/docs/
- Kraken public ticker support: https://support.kraken.com/articles/360000920306-api-symbols-and-tickers

## 3. Rp100 per Koin conversion

**Display conversion rule:** 1 Koin = Rp100.

For a symbol quoted in USD or EUR:

1. Use the live instrument quote in its quote currency (USD or EUR).
2. Fetch the relevant quote-currency-to-IDR reference rate from Frankfurter (USD/IDR or EUR/IDR).
3. Calculate the estimated instrument value in Koin using whole-Koin ceiling rounding:

   **priceKoin = ceil(marketPrice × quoteCurrencyToIDR ÷ 100)**

The conversion rate is a dated reference rate, not a live intraday FX market quote. The UI and round history therefore show the quote currency, rate, rate date and source. If the FX rate is unavailable, Koin conversion is unavailable and a new round cannot be started.

This Rp100/Koin ratio is used only to display and freeze the derived market-instrument reference price. It does not convert a Member wallet balance, enable top-up/withdrawal, or create cash redemption or transfer rights.

Official reference:
- Frankfurter API: https://frankfurter.dev/ (free/no-key reference rates from official sources; rates are published once or a few times per day).

## 4. Entry price, Winrate and history

- At round start, the server stores an immutable snapshot of: raw entry price, quote currency, calculated Koin estimate, quote-currency/IDR rate, FX rate date/source, market quote source, quote timestamp and quote age.
- The Member preview shows the latest available market price and estimated Koin value. The server re-fetches the quote on confirmation; the saved server snapshot, not the earlier browser preview, becomes the authoritative entry price.
- Round detail/history displays the saved entry price and conversion fields from the round record. It never recalculates old history using a later market price or later FX rate. Historical rows created before this amendment display no entry snapshot.
- **Outcome remains Winrate-only.** The server decides MENANG/KALAH from the effective Global/Per User Winrate policy and immutable round policy snapshot. The symbol, market price, price movement, entry conversion and direction do not influence outcome, Winrate, payout multiplier or settlement.
- Existing payout policy is unchanged: the system selects a total multiplier of 1.85x–1.95x on MENANG; no Admin multiplier control is introduced.

## 5. Acceptance criteria

1. Exact 12-symbol catalogue and screenshot grouping match in UI, server validation and migration.
2. BiQuote batch data is mapped by full symbol, so BTCUSD and BTCEUR cannot collide.
3. Kraken fallback maps the appropriate public crypto pair and never fabricates missing metals/FX prices.
4. Market state, quote age and rate date are preserved; stale/closed quotes fail entry.
5. Koin estimate matches ceil(marketPrice × dated FX rate ÷ 100) and is frozen with the entry.
6. The same entry snapshot is returned from the Member round API and shown in History/Detail.
7. Outcome tests demonstrate that only the effective Winrate policy determines MENANG/KALAH.
8. CI, full D1 migration history and regression suite pass before merge. Production remains untouched until separately approved and Gate 0 release evidence is complete.

## 6. Release boundary

Implementation is being reviewed in PR #136 on feat/koin-market-assets-12-20261220. No production D1 migration, Worker deployment, traffic shift or production data mutation is part of this amendment. Gate 0 remains NOT GO until its separate acceptance and rollback requirements are satisfied.
