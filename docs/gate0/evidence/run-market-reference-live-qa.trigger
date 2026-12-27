BINER Market Reference live QA trigger — Gate 0 acceptance retry, 25 December 2026.
Candidate branch: qa/biner-v11-12-symbols-qris-sync-20261224
Exact commit is supplied by the push event.
Collect Biquote batch ticks, Kraken Spot AssetPairs/Spread XBT/EUR, Frankfurter USD/IDR and EUR/IDR reference dates, and M15 OHLC for each of the 12 canonical instruments.
Report quote freshness, age, FX freshness, candle ordering and integrity, provider mapping evidence and unresolved acceptance requirements.
No changes to Market Master acceptance flags, pip/spread metadata, 5m Hybrid, Koin outcomes, production D1, Worker or secrets.
Run 2: obtain fresh evidence for the current exact candidate head; manual provider acceptance remains required.
Run 3: capture current push-event SHA; preserve all unresolved mappings/freshness and do not promote 5m or acceptance flags.
Run 4: repeat on strict exact branch HEAD after the CI checkout correction. No production writes, outcome changes or provider substitutions.

Run 5: collect provider evidence on strict latest branch HEAD after correcting the artifact-name contract test. Do not modify symbol mappings, spreads, or acceptance flags.
Run 6: collect exact-candidate market evidence after the missing-symbol individual endpoint fallback. Keep the exact DOGEUSD pair; no provider/pair substitutions and no acceptance-flag changes.

Run 7: capture read-only exact Biquote DOGEUSD endpoint status, response shape, returned symbol, field presence and timestamp. Do not substitute symbols or alter acceptance flags.

Run 8: refresh the live 12-symbol evidence at the current exact candidate head after Run 505. Re-check individual DOGEUSD and Kraken XBT/EUR metadata, quote ages, FX dates, M15 candle freshness/order/integrity, and provider mapping. Preserve exact canonical symbols; no substitutions, acceptance-flag promotion, pip/spread guesses, 5m Hybrid activation, or production changes.


Run 9 — exact current-head refresh, 27 December 2026.
Capture live 12-canonical-symbol quote, FX and M15 OHLC observations, including timestamp/age, exact provider pair identity, symbol mapping, stale/closed/unavailable classification and candle integrity. Record current DOGEUSD direct endpoint and Kraken BTCEUR AssetPairs verification. Sunday/closed-market responses remain unavailable; do not infer freshness, substitute pairs, edit Market Master acceptance, set unverified pip/spread values, enable 5m Hybrid, or change production D1/Worker/secrets.
