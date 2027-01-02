# Keputusan Pemilik BINER v1.1 — 1 Januari 2027

**Decision ID:** BOS-BINER-20270101-AC1-AC3
**Tanggal efektif:** 1 Januari 2027 (WIB)
**Status:** FINAL — otoritas produk aktif untuk AC-1, AC-2, AC-3 dan timeframe chart (AC-5).
**Ditetapkan oleh:** Pemilik proyek BINER.

Keputusan ini menegaskan dan menggantikan keputusan atau interpretasi lama yang bertentangan pada area di bawah.
Rumusan verbatim pemilik pada sesi 1 Januari 2027 (WIB): **“Ac 1 top up qris wajib aktif. AC-2 12 simbol. AC-5 timeframe. AC3 1 koin = Rp 100.”**
Pemilik menegaskan kembali pada sesi yang sama bahwa **keputusan terbaru pemilik yang dipakai** ketika dokumen repo bertentangan dengan rumusan tersebut.

## AC-1 — Top Up, Dipay, QRIS

**Keputusan final: Top Up Member AKTIF melalui QRIS Dipay.**

- Member dapat membuat invoice Top Up QRIS (`POST /api/koin/topups`), melihat riwayat (`GET /api/koin/topups`), dan memeriksa status (`GET /api/koin/topups/{id}/status`).
- Kredit Koin **hanya** setelah pembayaran terverifikasi: HMAC-SHA256 callback Dipay valid, mode (`sandbox`/`live`) cocok, invoice + ref + amount + total cocok, dan idempoten (`provider_credit_token`, `idempotency_key = 'topup:' + provider_invoice_id`).
- Setiap kredit dicatat sebagai baris ledger append-only `TOPUP_CREDIT`; tidak ada jalur kredit lain (tidak ada wallet IDR, tidak ada deposit/withdrawal legacy).
- Jalur sandbox **tidak pernah** mengkredit Koin produksi (`koinCredited: false`).
- Callback hanya menerima `POST`; `GET`/`PUT` tetap ditolak `410 LEGACY_FEATURE_DISABLED`.
- Secret Dipay (`DIPAY_MODE`, `DIPAY_API_KEY`/`DIPAY_SANDBOX_API_KEY`, `DIPAY_MIN_TOPUP_IDR`) wajib diisi operator lewat kanal aman; tanpa itu invoice live gagal-tertutup (`DIPAY_CREDENTIALS_MISSING`).
- Koin tetap internal, closed-loop, non-tunai: tidak dapat ditransfer, ditarik, atau ditukar menjadi Rupiah/manfaat bernilai ekonomi. Top Up adalah satu-satunya pintu masuk, bukan pintu keluar.

**Implementasi:** `src/koin-topup.js`, `migrations/0041_koin_topup_qris.sql` (`TOPUP_CREDIT` di CHECK ledger + tabel `koin_topup_orders`), wiring di `src/index.js`, UI di `src/ui.js`.
**Bukti:** `tests/koin-topup.test.mjs`, `tests/koin-topup-d1.integration.test.mjs`, `tests/member-koin-ui.test.mjs`, `tests/market-catalog.test.mjs`.

## AC-2 — Market Reference (katalog 12 simbol)

**Keputusan final: tepat dua belas instrumen sesuai `12_MARKET_SYMBOL_MASTER_SPECIFICATION.md`.**

1. `XAGUSD` — METALS
2. `XAUUSD` — METALS
3. `AUDUSD` — FOREX
4. `EURUSD` — FOREX
5. `GBPUSD` — FOREX
6. `NZDUSD` — FOREX
7. `BCHUSD` — CRYPTO
8. `BTCEUR` — CRYPTO (Kraken `XBT/EUR`, lookup `AssetPairs`)
9. `BTCUSD` — CRYPTO
10. `DOGEUSD` — CRYPTO
11. `ETHUSD` — CRYPTO
12. `LTCUSD` — CRYPTO

- Katalog immutable dan read-only: route mutasi (`POST/PUT/PATCH/DELETE /api/member|admin|owner/instruments`) ditolak `403 CATALOG_IMMUTABLE`; perubahan katalog hanya melalui perubahan kode + review + rilis.
- Alias lama (`BTC/USDT`, `ETH/USDT`, `XAU/USD`, `EUR/USD`) dan simbol `.vxc` ditolak `400 INVALID_SYMBOL`.
- Provider mapping belum diterima runtime: `providerSymbolStatus: CANDIDATE`, `feedStatus: UNVERIFIED`, `is5mEnabled: false`. Selama `acceptance_status` belum `ACCEPTED`, `sanitizeMemberMarketCatalog` menahan semua harga (`status: UNAVAILABLE`, `quote: null`).
- Market Reference tetap visual-only: harga, quote, dan candle tidak menentukan hasil ronde atau nilai Koin.

**Implementasi:** `src/config/catalog.js` (`IMMUTABLE_INSTRUMENTS`, `SUPPORTED_KOIN_SYMBOLS`), `src/member-market.js`, `migrations/0038_koin_market_master_v3_symbols.sql`, `src/koin-engine.js` (`isSupportedKoinSymbol`).
**Bukti:** `tests/market-catalog.test.mjs`, `tests/member-market.test.mjs`.

## AC-3 — Rupiah dan konversi

**Keputusan final: 1 Koin = Rp 100 sebagai referensi nominal internal.**

- `IDR_PER_KOIN = 100` dipakai **hanya** untuk nominal invoice Top Up QRIS dan penayangan nominal pembayaran di layar Top Up.
- Rupiah **tidak** muncul pada saldo Koin, statistik, riwayat ronde, atau layar permainan lain.
- Konversi pasar: `P_KOIN = ROUND_UP_2(BASE_QUOTE × FX_QUOTE_IDR ÷ 100)`; Bid/Ask dan O/H/L/C dikonversi terpisah dengan faktor FX yang sama, tanpa spread sintetis, pembulatan tunggal di akhir, dua desimal.
- Tidak ada valuasi Rupiah atas saldo Koin, tidak ada cash-out, transfer, atau penukaran Koin menjadi uang.

**Implementasi:** `src/koin-topup.js` (`IDR_PER_KOIN`), `src/config/catalog.js` (`INTERNAL_NOMINAL_PER_COIN_IDR`), `src/member-market.js` (`ceilKoinAmount`).
**Bukti:** `tests/member-koin-noncash-ui.test.mjs` (tidak ada `Rp`/`IDR` di layar permainan & profil), `tests/koin-topup.test.mjs`, `tests/member-market.test.mjs`.

## AC-5 — Timeframe chart vs durasi ronde

**Keputusan final: lima timeframe chart `M1/M5/M15/M30/H1`, default `M15`, terpisah dari durasi ronde.**

- Timeframe chart (lima): `M1, M5, M15, M30, H1`; default tampilan `M15`. `H4` BUKAN timeframe chart yang disetujui (instruksi pemilik 2027-01-01: "lima timeframe").
- Durasi ronde Koin: `15s, 30s, 45s, 60s, 5m`; keduanya tidak boleh dicampur dalam UI maupun QA.
- Interval hanya ditampilkan bila sumber datanya benar-benar menyediakan; Frankfurter (kurs harian) tidak pernah disajikan sebagai candle intraday.
- Ronde `5m` (Hybrid 2 pip) saat ini gagal-tertutup: `503 MARKET_RESOLUTION_NOT_READY` sampai feed per simbol lulus acceptance.

**Implementasi:** `src/member-market.js` (`MEMBER_MARKET_TIMEFRAMES`), `src/koin-engine.js`, `src/index.js` (`/api/member/instruments/{symbol}/candles?interval=`).
**Bukti:** `tests/member-market.test.mjs`, `tests/market-catalog.test.mjs`, `tests/koin-engine.test.mjs`.

## Supersession dan implementasi

- Untuk AC-1, AC-2, AC-3 dan timeframe chart, dokumen paket Revisi 8 **adalah sumber aktif**; catatan 29 Desember 2026 yang melarang Top Up/Dipay/`TOPUP_CREDIT`/`IDR_PER_KOIN`, membatasi keempat simbol, dan melarang konversi Rupiah berstatus **HISTORIS / SUPERSEDED**.
- PR #166 (head `751a1516…`) adalah kendaraan implementasi fitur ini dan diintegrasikan pada commit merge `arena/02e8dc21-bin`; guard Gate-0 branch ini (Owner-only control login, schema gate, cron settlement, validasi JSON 400) dipertahankan di atasnya.
- Aturan produk lain yang tidak diubah oleh AC-1/AC-2/AC-3/AC-5 tetap mengikuti keputusan pemilik terakhir yang eksplisit pada area tersebut (payout 0,85–0,95, stake 100–50.000 Koin, PROBABILITY saja, bootstrap Owner → Admin → seed Global 50%).
- Keputusan ini **tidak** mengotorisasi deployment, migrasi D1 produksi, perubahan Worker, traffic, binding, secret, saldo, ledger, atau domain. Gate 0 dan protected release tetap wajib dipenuhi; verdict rilis tetap **NO-GO** sampai gate lain lulus.
- Kesiapan gateway Dipay live dan acceptance runtime 12 simbol tetap **BELUM DIKETAHUI** dan dicatat sebagai blocker B-19/B-20 pada `docs/release/blockers.md`.
