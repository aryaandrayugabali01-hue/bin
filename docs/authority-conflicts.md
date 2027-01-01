# BINER v1.1 — Conflict Resolution Register

**Tanggal pembaruan:** 1 Januari 2027 (WIB).
**Otoritas produk aktif:** docs/OWNER_DECISION_2027-01-01.md.
**Aturan:** Konflik AC-1 sampai AC-3 telah diputuskan langsung oleh pemilik. Tidak ada interpretasi alternatif yang boleh dipakai dalam branch kandidat.

| ID | Area | Keputusan pemilik terbaru | Perlakuan terhadap sumber lama | Status |
|---|---|---|---|---|
| AC-1 | Top Up / Dipay / QRIS | Top Up Member nonaktif; UI inert Segera Hadir; tanpa invoice, QRIS, Dipay aktif, callback, secret Dipay, TOPUP_CREDIT, atau migration 0041. | Revisi 8, PR #166, IDR_PER_KOIN, TOPUP_CREDIT, dan dokumen Top Up terdahulu menjadi HISTORIS / SUPERSEDED. Migration historis tidak dihapus atau ditulis ulang. | **RESOLVED — A9** |
| AC-2 | Katalog dan timeframe visual | Tepat 4 simbol: BTC/USDT, ETH/USDT, XAU/USD, EUR/USD; timeframe visual 1m, 5m, 15m, 30m, 1H. Market Reference visual-only. | Katalog 12 simbol, H4, 5m Hybrid, migration 0038, dan provider mapping Revisi 8 tidak berlaku pada kandidat. | **RESOLVED — A9** |
| AC-3 | Rupiah / valuasi Koin | Tidak ada IDR_PER_KOIN, nilai Koin dalam Rupiah, kurs USD/IDR atau EUR/IDR untuk mengonversi harga pasar menjadi Koin. Tampilkan mata uang quote sumber. | Konversi Rupiah dalam Revisi 8 atau implementasi lama menjadi HISTORIS / SUPERSEDED. | **RESOLVED — A9** |
| AC-4 | Mode distribusi | PROBABILITY saja; BATCH_QUOTA retired. | Data/kolom batch lama dipertahankan untuk kompatibilitas dan audit, bukan untuk write baru. | **RESOLVED — keputusan pemilik sebelumnya tetap berlaku** |
| AC-5 | Rentang payout | Profit MENANG 0,85–0,95 inklusif; total pengembalian 1,85x–1,95x termasuk stake. | Rentang Revisi 8 yang lebih lama tidak berlaku. | **RESOLVED — amendemen pemilik 19 Des 2026** |
| AC-6 | Batas stake ronde | 100,00–50.000,00 Koin untuk ronde baru. | Batas lama 100.000 Koin hanya kondisi produksi pra-migrasi, bukan spesifikasi aktif. | **RESOLVED — amendemen pemilik 15 Des 2026** |
| AC-7 | Owner bootstrap / Admin | Ini blocker operasional keamanan, bukan konflik produk. Urutan bootstrap harus memakai prosedur Owner yang disetujui dan Admin dibuat oleh Owner. | Dipantau dalam blocker G0-8; tidak meminta perubahan keputusan AC-1–AC-3. | **TRACKED DI G0-8** |
| AC-8 | Timeframe chart vs durasi ronde | Timeframe visual 1m/5m/15m/30m/1H berbeda dari durasi ronde 15s/30s/45s/60s/5m. Dua satuan dengan fungsi berbeda. | Timeframe chart legacy 1m/5m/15m/1H/4H/1D tidak menjadi Market Reference aktif. | **RESOLVED — dipisahkan berdasarkan fungsi** |

## Konsekuensi implementasi

- PR #166 tidak boleh digabung; kandidat tersebut digantikan jalur konsolidasi PR #176 dan keputusan A9.
- Kandidat hanya boleh menggunakan satu kontrak produk A9 untuk AC-1–AC-3.
- Jangan menghapus atau mengubah migration yang telah menjadi bagian riwayat D1. Jangan menambahkan migration Top Up 0041 ke jalur kandidat.
- Keputusan produk A9 tidak mengizinkan perubahan Worker/D1/secret/traffic/domain produksi.
- **G0-1 Product Authority: PASS.** Gate 0 keseluruhan tetap **NO-GO** karena G0-2 sampai G0-14 masih memiliki acceptance yang belum lengkap.
