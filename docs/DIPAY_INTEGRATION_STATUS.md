# Status Historis Integrasi Dipayuk.com

Dokumen ini mencatat integrasi Dipay lama untuk deposit Wallet IDR. Endpoint deposit tersebut sudah dipensiunkan bersama kontrak wallet IDR lama dan tidak digunakan oleh BINER Member v1.1.

## Kontrak yang masih berlaku

Integrasi pembayaran terkini adalah **Top Up Koin Member melalui QRIS Dipayuk.com**, bukan deposit Wallet IDR.

Gunakan dokumen berikut sebagai acuan aktif:
- `docs/BINER_KOIN_TOPUP_DIPAYUK_AMENDMENT_2026-12-22.md`
- Dokumentasi provider: https://www.dipayuk.com/docs

Keputusan aktif:
- 1 Koin = Rp100.
- Callback URL: https://biner.my.id/api/dipay/callback.
- Pembayaran diproses pada `koin_topup_invoices`.
- Kredit live dicatat ke `koin_accounts` dan `koin_ledger` setelah callback/status Dipay terverifikasi.
- Pembayaran sandbox tidak mengubah saldo Koin produksi.
- Legacy endpoint `/api/deposits`, wallet IDR, dan alur deposit admin tetap pensiun.

Catatan: isi historis tentang migrasi wallet IDR, persetujuan deposit Admin, dan kredit wallet lama bukan kontrak Top Up Koin yang aktif.
