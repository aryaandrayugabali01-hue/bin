# BINER v1.1 — Gate 0 Validation Record

Tanggal: 11 Desember 2026  
Branch: `feature/koin-engine-admin-winrate-v1.1`  
Acuan: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`

## Baseline production yang diverifikasi

- D1 yang dipakai tetap database `biner-db`, binding `DB`.
- Migration terakhir yang sudah diterapkan di production adalah `0022_dipay_qris_invoices.sql` (id 22).
- Database production memiliki 18 tabel aplikasi (di luar `d1_migrations`) dan 4 row `users`.
- Snapshot role/status: 1 Admin dan 3 Member, semuanya `ACTIVE`; seluruh akun pada snapshot memiliki `is_verified=0`.
- Belum ada tabel `koin_*` di D1 production.
- Tidak ada migration production atau deployment Worker yang dilakukan dalam pekerjaan ini.

## Gate yang diuji pada D1 lokal

1. `npm run check` — syntax Worker, UI, module Koin, dan test.
2. `npm run db:local` — apply migration `0023_koin_engine.sql` pada D1 lokal.
3. `BINER_KOIN_D1_TEST=1 npm test` — auth/session, halaman publik, provisioning, alokasi Owner, idempotency dan recovery, reservation, settlement, ledger reconciliation, immutable snapshot, Global/Per User policy, exact batch quota, partial batch, Global pause, dan penonaktifan API transaksi lama.

## Invariant utama

- Saldo available/reserved tidak negatif dan totalnya tidak melebihi batas integer aman.
- Setiap perubahan saldo memiliki ledger event dalam D1 batch yang sama.
- Jumlah delta ledger sepanjang umur akun harus sama dengan saldo available/reserved.
- Round, policy, batch snapshot, policy audit, dan ledger tidak dapat diubah/dihapus setelah dicatat.
- Outcome dan payout factor tidak bocor sebelum settlement.
- Settlement dan alokasi Owner idempotent serta dapat dipulihkan.
- Global pause menghentikan ronde baru, termasuk override Per User.
- Batch Global dan Per User terisolasi; kuota, pembulatan, serta batch parsial tercatat.
- Per User dan alokasi Owner hanya menargetkan Member aktif terverifikasi.

## Status

**GO belum diberikan.** Status baru menjadi GO setelah workflow D1-local menyelesaikan seluruh langkah tanpa kegagalan. Durasi ronde dan alokasi awal tidak ditetapkan oleh paket acuan; konfigurasi durasi Worker tetap menjadi prasyarat untuk membuka ronde, dan saldo awal akun tetap nol sampai Owner melakukan alokasi yang diaudit.
