BINER Market Reference live QA trigger — Gate 0 acceptance retry, 25 December 2026.
Candidate branch: qa/biner-v11-12-symbols-qris-sync-20261224
Exact commit is supplied by the push event.
Collect Biquote batch ticks, Kraken Spot AssetPairs/Spread XBT/EUR, Frankfurter USD/IDR and EUR/IDR reference dates, and M15 OHLC for each of the 12 canonical instruments.
Report quote freshness, age, FX freshness, candle ordering and integrity, provider mapping evidence and unresolved acceptance requirements.
No changes to Market Master acceptance flags, pip/spread metadata, 5m Hybrid, Koin outcomes, production D1, Worker or secrets.
Run 2: request fresh evidence for the current exact candidate head; manual provider acceptance remains required.Run 3: fresh provider evidence is required for the current exact pushed candidate commit 2805d31d49d989f62512fcb64e74493a3d5be02c. Keep all unresolved mappings/freshness statuses explicit; do not promote 5m or acceptance flags.
