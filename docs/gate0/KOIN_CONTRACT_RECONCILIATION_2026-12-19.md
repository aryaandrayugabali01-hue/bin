# Rekonsiliasi Engine, Database, dan UI BINER v1.1 — 19 Desember 2026

**Acuan baseline:** BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip  
**SHA-256:** 37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad  
**Kode pembanding:** main pada a50563416a4ae7a969aeba8c26a7555a7058b4a5  
**Mode kerja:** non-produksi; migrasi CI dijalankan pada D1 lokal terisolasi.

## 1. Otoritas keputusan

ZIP 11 Desember adalah baseline tertulis. Amendment produk BOS bertanggal 15 Desember yang sudah berada di main mengubah secara eksplisit aturan yang disebutkan di bawah. ZIP tetap menjadi referensi historis yang tidak diubah; amendment 15 Desember mengatur eksekusi aktif pada ruang lingkup yang dinyatakannya.

| Ketentuan | Baseline ZIP 11 Desember | Keputusan aktif 15 Desember | Kontrak aktif |
|---|---|---|---|
| Distribusi hasil | PROBABILITY dan BATCH_QUOTA | BATCH_QUOTA dihapus secara resmi | PROBABILITY saja |
| Hadiah MENANG | Profit factor 0,89–0,95; total 1,89x–1,95x | Profit 0,85–0,95; total 1,85x–1,95x termasuk stake | Total multiplier 1,85x–1,95x, acak sistem |
| Winrate Global awal | Nilai seed numerik tidak ditentukan | 50,00% | Migration 0031 seed 50,00% dan audit event |
| Stake ronde | Batas nominal pada baseline tidak dinyatakan lengkap | 100,00–50.000,00 Koin | Migration 0032 dan validator server |
| Top Up | Ditunda/nonaktif | Tetap nonaktif | Tidak ada checkout/top-up Member |

**Pemisahan konsep:** Winrate adalah kebijakan probabilitas MENANG/KALAH. Multiplier hanya menghitung pengembalian setelah MENANG. Admin hanya mengatur Winrate Global dan override Winrate Per User; Admin tidak mengatur multiplier atau payout.

## 2. Engine aktif

- Resolver memilih override Per User yang aktif dan efektif hanya untuk Member target; Member lain memakai Global.
- Global pause menghentikan ronde baru untuk semua Member.
- Outcome dibuat backend dengan sampling PROBABILITY per ronde menggunakan sumber acak aman. UI tidak mengirim hasil.
- Snapshot ronde menyimpan scope, target Winrate basis points, versi policy Global/Per User, waktu efektif/resolusi, target Member, mode PROBABILITY, dan aturan payout.
- Pada MENANG, sistem memilih multiplier total 1,85x–1,95x dalam kenaikan 0,01x. Multiplier mencakup stake awal. Pada KALAH, total pengembalian nol.
- Settlement memakai transisi RUNNING → SETTLED yang bersyarat; perubahan saldo dan ledger berlangsung atomik.
- Idempotency key berlaku per Member. Payload sama mengembalikan ronde yang sama; key yang dipakai ulang dengan payload berbeda ditolak.
- Timeout/disconnect bukan hasil permainan. UI mempertahankan payload dan key yang sama untuk rekonsiliasi status server.

## 3. Database dan migrasi

| Migrasi | Fungsi | Ketentuan |
|---|---|---|
| 0023 | Skema akun, ledger, ronde, policy, tabel batch historis, dan trigger integritas | Struktur batch yang sudah ada dipertahankan untuk kompatibilitas historis; bukan fitur aktif |
| 0027–0028 | Constraint payout dan settlement | Aturan payout 15 Desember berlaku pada runtime aktif |
| 0031 | Seed Global 50,00% dan audit event | Hanya seed jika belum ada Global policy; mencatat actor aktif |
| 0032 | Stake baru 100,00–50.000,00 Koin | Ronde historis tidak ditulis ulang |
| 0033 | Retire BATCH_QUOTA pada policy/round baru | Dipertahankan sebagai implementasi keputusan 15 Desember |

Migrasi 0031 dan 0032 adalah bagian dari sejarah migrasi aktif dan tidak boleh diubah menjadi no-op. Migrasi baru yang menghidupkan kembali BATCH_QUOTA atau mengubah multiplier ke aturan lama bertentangan dengan amendment 15 Desember dan tidak termasuk perubahan yang diterima. Tidak ada migrasi remote atau penulisan D1 produksi dalam pekerjaan ini.

## 4. UI aktif

- Admin mengatur hanya Winrate Global dan Per User melalui slider 0,00%–100,00%, langkah 0,01%.
- Per User hanya tersedia untuk Member aktif yang telah diverifikasi dan hanya berlaku pada akun terpilih.
- Tidak ada kontrol distribusi BATCH_QUOTA, ukuran batch, payout, atau multiplier di UI Admin.
- Arena dan sheet konfirmasi menampilkan Winrate efektif, sumber policy, nominal Koin, durasi, serta penjelasan hasil.
- Stake mengikuti 100,00–50.000,00 Koin; tampilan Member menggunakan Koin.
- Top Up tetap nonaktif. Navigasi Member tetap Home → Arena → Log → Profil.

## 5. Hasil penerimaan dan sisa Gate 0

Validasi CI harus membuktikan syntax, seluruh riwayat migrasi pada D1 lokal terisolasi, regresi Koin, Owner bootstrap/recovery/concurrency, CSRF, rate-limit, isolasi akun, dan preflight secret.

Gate 0 tetap **NO-GO** sampai bukti produksi berikut tersedia dan diterima: identitas Owner serta kustodian/persetujuan secret; pemulihan/restore D1; rollback Worker; verifikasi produksi read-only; smoke test publik dan autentikasi; QA viewport; serta acceptance backend dan settlement. Dokumen audit tidak mengizinkan pengisian secret, bootstrap Owner produksi, migrasi remote, perubahan traffic, atau provisioning saldo.