# Status Integrasi Dipayuk.com BINER

Dokumen integrasi lama untuk wallet IDR/deposit umum telah digantikan oleh kontrak Koin Top Up pada [BINER Koin Top Up via Dipayuk.com](BINER_KOIN_TOPUP_DIPAYUK_AMENDMENT_2026-12-22.md).

Batasan:
- Endpoint invoice legacy `/api/dipay/invoices` dan wallet IDR lama tetap dinonaktifkan.
- Callback `https://biner.my.id/api/dipay/callback` kini hanya menangani invoice Koin Top Up yang tercatat pada `koin_topup_invoices`.
- Saldo yang dikreditkan adalah Koin pada `koin_accounts` dan `koin_ledger`, bukan wallet IDR lama.
- Acuan API: https://www.dipayuk.com/docs.
- Pengaturan biaya: `fee_by=merchant`; tipe QRIS: `qris`.
- API key yang terlihat pada screenshot harus dirotasi dan tidak disalin ke repository.
- Detail kontrak, konversi Rp100/Koin, schema baru, verifikasi callback, mode sandbox/live dan acceptance test berada pada dokumen amendment di atas.
