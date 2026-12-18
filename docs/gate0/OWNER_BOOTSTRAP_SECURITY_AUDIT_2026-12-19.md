# Owner Bootstrap Security Audit — 19 Desember 2026

**Status: kandidat QA non-produksi / bootstrap Owner produksi belum diotorisasi**  
**Acuan aktif:** `BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`  
**SHA-256:** `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`

## Hasil pemeriksaan source dan rancangan perbaikan

1. Sesi ber-role Owner hanya valid jika terdapat tepat satu baris `users.role='owner'` dan `owner_guard.singleton_id=1` menunjuk ID yang sama. Login Owner tidak boleh membuat Owner baru atau mengadopsi row lama yang belum memiliki guard.
2. Bootstrap dipisah dari login. Bootstrap memerlukan sesi Member yang sah, bootstrap key 256-bit, pasangan binding `OWNER_USERNAME` dan `OWNER_PASSWORD`, serta melakukan klaim singleton, promosi akun, penerbitan sesi, audit, dan konsumsi sesi Member melalui satu batch D1.
3. Percobaan bootstrap paralel diuji pada Worker lokal dengan D1 terisolasi. Kriteria: tepat satu Member menang; request lain mendapat konflik; hanya satu Owner/guard/audit tercatat; sesi Member yang kalah tetap berlaku.
4. Mutasi yang membawa cookie sesi harus membuktikan Origin yang sama atau Fetch Metadata `same-origin`. Origin sibling, `cross-site`, `same-site`, serta permintaan cookie tanpa konteks asal ditolak.
5. Rate-limit IP dan username diterapkan sebelum pencarian akun/kerja PBKDF2. Login sukses hanya menghapus bucket username, bukan bucket IP bersama.

## Secret custody dan identitas

Nama binding yang dibutuhkan adalah `OWNER_USERNAME`, `OWNER_PASSWORD`, dan `BINER_BOOTSTRAP_KEY`. Nilai rahasia tidak dibaca atau dicetak dan tidak disimpan pada source, test fixture produksi, atau laporan ini.

**BELUM DIKETAHUI:** identitas orang yang ditetapkan sebagai Owner produksi; pihak yang menyetujui bootstrap; kustodian utama dan cadangan; otoritas reset/rotasi/pencabutan; serta hubungan formal antara username kontrol Owner dan akun Member yang akan dipromosikan. ZIP final tidak menetapkan identitas maupun pemegang kewenangan tersebut. Dokumen ini tidak menunjuk orang atau akun secara sepihak.

Produksi Worker, D1 produksi, saldo, ledger, sesi, domain, dan secret store tidak dimutasi. Pengisian/rotasi secret dan bootstrap Owner produksi tetap menunggu penetapan identitas, kustodian, dan persetujuan change-control yang dapat dibuktikan.
