# Keputusan Pemilik BINER v1.1 — 1 Januari 2027

**Decision ID:** BOS-BINER-20270101-AC1-AC3
**Tanggal efektif:** 1 Januari 2027 (WIB)
**Status:** FINAL — satu-satunya otoritas produk aktif untuk AC-1, AC-2, dan AC-3.
**Ditetapkan oleh:** Pemilik proyek BINER.

Keputusan ini menegaskan dan menggantikan keputusan atau interpretasi lama yang bertentangan pada tiga area di bawah. Rujukan instruksi pemilik yang telah tercatat di GitHub: [PR #166, komentar #8190828171](https://github.com/aryaandrayugabali01-hue/bin/pull/166#issuecomment-8190828171). Penegasan terbaru pemilik pada sesi 1 Januari 2027 menetapkan agar hanya keputusan terbaru pemilik yang dipakai.

## AC-1 — Top Up, Dipay, QRIS

**Keputusan final: Top Up Member NONAKTIF.**

- UI Member hanya menampilkan placeholder inert **Segera Hadir**.
- Tidak ada checkout, invoice, QRIS, integrasi Dipay aktif, callback pembayaran, pemeriksaan status pembayaran, atau jalur kredit saldo oleh Member.
- Tidak ada secret Dipay yang diperlukan untuk BINER v1.1 dalam keputusan ini.
- Tidak ada event ledger TOPUP_CREDIT dan tidak ada implementasi aktif migration 0041_koin_topup_qris.sql.
- Koin tetap internal, closed-loop, non-tunai, tidak dapat ditransfer, ditarik, atau ditukar menjadi Rupiah/manfaat bernilai ekonomi.

## AC-2 — Market Reference

**Keputusan final: tepat empat instrumen.**

1. BTC/USDT
2. ETH/USDT
3. XAU/USD
4. EUR/USD

Timeframe visual Market Reference hanya: **1m, 5m, 15m, 30m, 1H**.

- Market Reference hanya visual; harga, quote, candle, dan provider tidak boleh menentukan hasil ronde atau nilai Koin.
- Katalog 12 simbol, simbol tambahan, H4, serta mekanisme 5-minute Hybrid dari Revisi 8 tidak berlaku.
- Durasi ronde Koin 15s/30s/45s/60s/5m merupakan kontrak durasi permainan yang terpisah dari timeframe chart. Keduanya tidak boleh dicampur dalam UI maupun QA.

## AC-3 — Rupiah dan konversi

**Keputusan final: tidak ada valuasi atau konversi Rupiah untuk Koin.**

- Tidak ada konstanta atau aturan IDR_PER_KOIN.
- Tidak ada ekuivalensi Koin ke Rupiah, konversi USD/IDR atau EUR/IDR untuk menghasilkan harga Koin, maupun saldo Koin berdenominasi IDR.
- Market Reference menampilkan harga dalam mata uang quote sumber masing-masing instrumen dan tetap bersifat visual-only.

## Supersession dan implementasi

- Untuk AC-1 sampai AC-3, dokumen paket Revisi 8, PR/branch lama, catatan implementasi, fixture test, dan komentar lama yang bertentangan berstatus **HISTORIS / SUPERSEDED**. Dokumen tersebut tidak boleh dipakai untuk menghidupkan kembali fitur atau aturan yang ditolak.
- ZIP Revisi 8 boleh dipertahankan sebagai bukti historis yang tidak aktif. Penghapusan keputusan lama berarti menghapus statusnya sebagai otoritas aktif, bukan memusnahkan jejak audit.
- File migration yang telah menjadi bagian riwayat database tidak boleh dihapus atau ditulis ulang. Migration Top Up 0041 tidak boleh ditambahkan ke jalur kandidat.
- Aturan produk lain yang tidak diubah oleh AC-1 sampai AC-3 tetap mengikuti keputusan pemilik terakhir yang eksplisit pada area tersebut; kode dan hasil implementasi bukan sumber otoritas.
- Keputusan ini **tidak** mengotorisasi deployment, migrasi D1 produksi, perubahan Worker, traffic, binding, secret, saldo, ledger, atau domain. Gate 0 dan protected release tetap wajib dipenuhi.
