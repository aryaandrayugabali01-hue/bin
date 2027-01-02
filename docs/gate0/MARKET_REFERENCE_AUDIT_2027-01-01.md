# Market Reference, timeframe and disclosure audit — 2027-01-01 (WIB)

**Scope:** Market Reference catalogue, chart timeframes, and Member-facing disclosure.
**Method:** source inspection (`src/member-market.js`, `src/config/catalog.js`, `src/ui.js`,
`src/index.js`), local test execution, and the repo's live Market Reference QA workflow
(`BINER Market Reference Live QA`, run `53103398321` on `1dd76539`, SUCCESS, report published
into the job summary).

## 1. Catalogue — 12 symbols (AC-2)

`src/config/catalog.js` / `src/koin-engine.js` accept exactly:
`XAGUSD, XAUUSD, AUDUSD, EURUSD, GBPUSD, NZDUSD, BCHUSD, BTCEUR, BTCUSD, DOGEUSD, ETHUSD, LTCUSD`.
Legacy aliases (`BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`) and `.vxc` symbols remain readable in
historical rows only; new rounds reject them with `400 INVALID_SYMBOL`.
`providerSymbolStatus: CANDIDATE` and `feedStatus: UNVERIFIED` are reported honestly per
instrument; unusable feeds return `UNAVAILABLE` rather than a substituted quote. Mutating
catalogue routes fail with `403 CATALOG_IMMUTABLE`.

## 2. Timeframes — five (AC-5, instruction "lima timeframe")

`MEMBER_MARKET_TIMEFRAMES` in `src/member-market.js` is now exactly:
`M1, M5, M15, M30, H1` (provider mapping `biquote 1m/5m/15m/30m/1h`, `kraken 1/5/15/30/60`,
default `M15`). `H4` was removed from the code, the UI fallback lists and the tests; it is **not**
an approved chart timeframe. Chart timeframes remain separate from Koin round durations
(15/30/45/60 s; 300 s fails closed `MARKET_RESOLUTION_NOT_READY`).
An unsupported interval returns `400 UNSUPPORTED_INTERVAL` with `available_timeframes` listing the
five approved values. `src/ui.js` renders only the timeframes the API returns; the two fallback
lists no longer contain `H4`.

## 3. Disclosure (Member-facing)

Current Aura/Arena disclosure (`memberKoinOutcomeDisclosure`) states:
- `SIMULASI KOIN NON-TUNAI.`
- `Market Reference hanya referensi visual, bukan penentu hasil.`
- For 15s/30s/45s/60s rounds the outcome is the Admin-configured Winrate simulation.
- The 5-minute Hybrid rule (≥2 pip → server feed decides; otherwise PROBABILITY) and the explicit
  `NONAKTIF karena feed resolusi belum lulus QA` blocked state.
- `Winrate efektif akun ini: <x>% (<GLOBAL|PER USER>)`.

`memberKoinNotice` (Top Up) states that Koin is an internal point, cannot be sold, withdrawn,
transferred or exchanged back for money or economic benefit; Rupiah appears only as the Top Up
invoice nominal (`1 Koin = Rp 100`).
`tests/member-post-login-regression.test.mjs` and `tests/member-koin-ui.test.mjs` pin the exact
strings, the PROBABILITY disclosure and the 5-minute exception.

### Gap recorded (not silently changed)
The 19-Dec BOS authority specifies one canonical sentence order:
“SIMULASI KOIN NON-TUNAI. Hasil ronde mengikuti winrate simulasi yang dikonfigurasi Admin.
Winrate efektif untuk akun ini: [nilai]% ([GLOBAL/PER USER]). Market Reference hanya referensi
visual, bukan penentu hasil.” The current string leads with the Market Reference sentence, because
the approved Hybrid disclosure must also name the 5-minute exception and its blocked state. Both
sentences required by the authority are present verbatim in the current copy; the ordering
difference is recorded here for owner sign-off rather than changed unilaterally.

## 4. Live QA result (repo workflow, read-only)

`BINER Market Reference Live QA` run `53103398321` @ `1dd76539`: SUCCESS. The report artifact is
uploaded per SHA and the Markdown summary is now also written to the GitHub job summary
(workflow step `Publish Market Reference QA summary to the job summary`).
Per-symbol `acceptance_status` remains `PENDING_RUNTIME_QA` and `mapping` remains `CANDIDATE`;
no symbol was marked `ACCEPTED` — twelve-symbol runtime acceptance (G0-6/B-20) stays **OPEN** and
provider display rights stay **BELUM DIKETAHUI**.

## 5. Verdict

Code, tests and docs are consistent with the 12-symbol, five-timeframe contract.
**G0-6 remains OPEN** because runtime acceptance per symbol and provider rights are not evidenced;
Gate 0 overall stays **NO-GO**.
