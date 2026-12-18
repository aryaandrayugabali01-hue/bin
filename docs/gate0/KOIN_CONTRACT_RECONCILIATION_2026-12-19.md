# Rekonsiliasi Engine, Database, dan UI BINER v1.1 — 19 Desember 2026

**Acuan baseline:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`  
**Kode pembanding:** `main` pada `a50563416a4ae7a969aeba8c26a7555a7058b4a5`  
**Mode kerja:** non-produksi; migrasi CI dijalankan pada D1 lokal terisolasi.

## 1. Otoritas keputusan

ZIP 11 Desember adalah baseline tertulis utama. Amendment produk bertanggal 15 Desember yang sudah berada di `main` menjadi keputusan lanjutan untuk bagian yang secara eksplisit diubah:

| Ketentuan | ZIP 11 Desember | Amendment 15 Desember | Implementasi kandidat |
|---|---|---|---|
| Distribusi | PROBABILITY dan BATCH_QUOTA | BATCH_QUOTA dihapus; PROBABILITY saja | PROBABILITY saja |
| Hadiah MENANG | Profit 0,89x–0,95x dari stake; total 1,89x–1,95x termasuk stake | Profit 0,85x–0,95x; total 1,85x–1,95x | 1,85x–1,95x termasuk stake |
| Winrate Global awal | Tidak menetapkan nilai seed eksplisit | 50,00% | Migration 0031 seed 50,00% jika actor Admin/Owner ACTIVE tersedia |
| Stake per ronde | Kontrak data menandai batas nominal belum diketahui | 100,00–50.000,00 Koin | Migration 0032 dan validator Worker |
| Top Up | Ditunda/nonaktif | Tetap nonaktif | UI placeholder; tidak ada Koin checkout |

Winrate dan multiplier adalah dua parameter berbeda. Winrate memilih MENANG/KALAH; multiplier hanya menghitung hadiah setelah MENANG. Kandidat mengikuti amendment 15 Desember, bukan mencampur faktor profit dengan total multiplier.

## 2. Engine

- Resolver memilih override Per User yang aktif/efektif hanya untuk user target; akun lain memakai Global. Pause Global menghentikan ronde baru untuk semua akun.
- Outcome dibuat server-side memakai CSPRNG dengan sampling PROBABILITY per ronde. UI tidak mengirim hasil.
- Snapshot ronde menyimpan scope, target winrate basis points, versi policy Global/Per User, waktu efektif/resolusi, target user, mode PROBABILITY, dan aturan payout.
- Settlement hanya MENANG/KALAH. Profit diacak hanya setelah MENANG; KALAH mengonsumsi stake penuh. Peralihan RUNNING → SETTLED bersyarat dan trigger D1 menangani saldo/ledger pada operasi yang sama.
- Idempotency key dikunci per user. Payload sama mengembalikan ronde yang sama; penggunaan key dengan payload berbeda ditolak.
- Timeout/disconnect bukan hasil permainan. UI mempertahankan payload dan key yang sama untuk rekonsiliasi status server.

## 3. Database dan migrasi

| Migrasi | Fungsi | Catatan |
|---|---|---|
| 0023 | Skema akun/ledger/round/policy; tabel batch historis dan trigger integritas | Tabel batch tetap ada untuk kompatibilitas skema |
| 0028 | Kontrak payout/settlement awal | Kontrak aktif dikunci oleh migrasi berikutnya |
| 0031 | Seed Global 50,00% dan audit event | Insert mensyaratkan actor Admin/Owner ACTIVE; cek actor sebelum menjalankan migrasi |
| 0032 | Stake baru 100,00–50.000,00 Koin | Tidak menulis ulang ronde historis |
| 0033 | Menolak policy dan round batch baru | Mengimplementasikan keputusan 15 Desember; bukan blocker yang perlu dibalik |

Kandidat tidak menjalankan migrasi remote atau menulis D1 produksi. Pipeline PR menerapkan riwayat migrasi di D1 lokal terisolasi. Status produksi tetap ditentukan bukti Gate 0 terpisah.

## 4. UI

- Admin mengatur Winrate Global dan Per User melalui slider. Per User hanya mengubah target akun terpilih; Admin tidak mengatur payout.
- Arena dan sheet konfirmasi menampilkan winrate efektif, sumber policy, nominal, durasi, dan aturan hasil.
- Disclosure Arena/konfirmasi menyebut winrate simulasi yang dikonfigurasi Admin, nilai efektif dan sumbernya, serta Market Reference sebagai visual saja.
- Stake UI mengikuti amendment 100,00–50.000,00 Koin; UI Member hanya menampilkan Koin, bukan IDR/Rupiah.
- Top Up tetap placeholder nonaktif. Navigasi memakai urutan Home → Arena → Log → Profil.

## 5. Acceptance / sisa Gate 0

CI perlu membuktikan syntax, full migration history lokal, unit/integration, UI source tests, Owner bootstrap/recovery/concurrency, dan secret preflight. Gate 0 tetap NO-GO sampai identitas Owner, approver/kustodian secret, hubungan identitas login kontrol, backup/restore D1, rollback Worker, smoke test publik, serta QA viewport dan A/B disertai bukti.
