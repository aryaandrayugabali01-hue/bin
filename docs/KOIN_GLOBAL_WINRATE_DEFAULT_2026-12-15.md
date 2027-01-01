# Keputusan Default Winrate Global BINER — 15 Desember 2026

> **HISTORICAL ONLY — NOT AN ACTIVE PRODUCT AUTHORITY (1 January 2027):** This dated document is retained for audit traceability. All product-rule clauses in it are superseded. The only active product rules are QRIS Dipay Top Up, the 12-symbol Market Reference catalogue, and 1 Koin = Rp100. Do not apply other clauses here as current requirements.

## Keputusan

Winrate Global awal ditetapkan **50.00%**. Nilai ini menjadi policy default bagi semua Member yang tidak memiliki override Per User aktif dan efektif.

Admin mengubah Winrate Global serta Winrate Per User melalui **slider 0.00%–100.00%**, dengan kenaikan 0.01%. Persentase ditampilkan langsung selama slider digeser dan disimpan otomatis saat slider dilepas.

Per User hanya tersedia bagi Member yang aktif dan terverifikasi. Override Per User berlaku hanya untuk akun yang dipilih. Member lain tetap memakai Winrate Global. Jika override dinonaktifkan atau kedaluwarsa, resolver kembali memakai Global.

## Batas pengaturan

Admin hanya mengatur persentase Winrate. Pengali kemenangan tetap otomatis ditentukan sistem pada rentang total **1.85x–1.95x**, termasuk modal, dan berlaku sama untuk UP maupun DOWN. UI slider tidak menyediakan input pengali.

## Penerapan data

Migration 0029 sengaja tidak membuat policy; ronde tetap fail-closed sampai konfigurasi Global yang sah tersedia. Migration 0031 kemudian menerapkan keputusan default 50.00% sebagai policy Global pertama hanya jika belum ada policy Global dan actor Admin/Owner aktif tersedia. Migration 0031 menulis audit event `POLICY_ENABLED`; policy Global yang sudah ada tidak ditimpa.

Seed memakai identitas Admin/Owner aktif yang sudah tercatat agar foreign key actor dan audit trail tetap valid. Bila database belum mempunyai Admin/Owner aktif, seed tidak membuat identitas palsu; policy tetap fail-closed sampai akun Admin/Owner tersedia dan migration dijalankan pada proses rilis yang disetujui.

## Bukti acceptance

- UI Global menggunakan slider, min 0, max 100, step 0.01.
- UI Per User menggunakan slider dan hanya menerima Member aktif serta terverifikasi.
- Perubahan tersimpan melalui endpoint policy yang sudah ada, dengan idempotency key dan alasan audit otomatis.
- Snapshot ronde menyimpan versi policy dan winrate efektif ketika ronde dibuat.
- Perubahan pengali, payout, atau mode distribusi dari Admin tetap ditolak.
- Tidak ada policy atau data Koin produksi yang dibuat di luar migrasi rilis yang disetujui.