# Keputusan Default Winrate Global BINER — 15 Desember 2026

## Keputusan

Winrate Global awal ditetapkan **50.00%**. Nilai ini menjadi policy default bagi semua Member yang tidak memiliki override Per User aktif dan efektif.

Admin mengubah Winrate Global serta Winrate Per User melalui **slider 0.00%–100.00%**, dengan kenaikan 0.01%. Persentase ditampilkan langsung selama slider digeser dan disimpan otomatis saat slider dilepas.

Per User hanya tersedia bagi Member yang aktif, terverifikasi, dan secara eksklusif ditugaskan kepada Admin yang melakukan perubahan. Override berlaku hanya untuk User dalam assignment scope Admin tersebut. Member lain tetap memakai Winrate Global. Jika override dinonaktifkan atau kedaluwarsa, resolver kembali memakai Global.

## Batas pengaturan

Admin hanya mengatur persentase Winrate. Pengali kemenangan tetap otomatis ditentukan sistem pada rentang total **1.85x–1.95x**, termasuk modal, dan berlaku sama untuk UP maupun DOWN. UI slider tidak menyediakan input pengali.

## Penerapan data

Migration 0029 sengaja tidak membuat policy; ronde tetap fail-closed sampai konfigurasi Global yang sah tersedia. Berdasarkan Revision 6, Migration 0031 harus mencatat Admin aktif sebagai actor untuk policy Global awal 50.00%, menulis audit event POLICY_ENABLED, dan tidak menimpa policy Global yang sudah ada.

**Temuan source:** migration 0031 pada main saat audit masih menerima role admin atau owner sebagai actor, dengan Owner sebagai fallback bila tidak ada Admin. Ini bertentangan dengan izin Winrate Admin-only pada Revision 6 dan menjadi blocker yang harus diperbaiki sebelum migration 0031 dijalankan di produksi. Perubahan tersebut memerlukan migration/release review baru; migration historis tidak diedit.

## Bukti acceptance

- UI Global menggunakan slider, min 0, max 100, step 0.01.
- UI Per User menggunakan slider dan hanya menerima Member aktif serta terverifikasi.
- Perubahan tersimpan melalui endpoint policy yang sudah ada, dengan idempotency key dan alasan audit otomatis.
- Snapshot ronde menyimpan versi policy dan winrate efektif ketika ronde dibuat.
- Perubahan pengali, payout, atau mode distribusi dari Admin tetap ditolak.
- Tidak ada policy atau data Koin produksi yang dibuat di luar migrasi rilis yang disetujui.