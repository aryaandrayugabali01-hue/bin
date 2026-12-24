BINER Market Reference live QA trigger.
Candidate branch: qa/biner-v11-12-symbols-qris-sync-20261224
Run scripts/market-reference-live-qa.mjs against public Biquote, Kraken Spot and Frankfurter APIs.
Collect one batched tick snapshot, exact BTCEUR XBT/EUR pair lookup, USD/IDR and EUR/IDR reference dates, and M15 OHLC evidence for all canonical 12 symbols.
Output artifacts/market-reference-live-qa/report.json and report.md.
Do not mutate canonical acceptance flags, pip sizes, spread caps, 5-minute Hybrid readiness, Koin outcomes or production resources. Keep all market data visual-only.
