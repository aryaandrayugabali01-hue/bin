# Run 247 — Audit rotasi kredensial Owner dan preflight rilis

Timestamp: 2026-12-16T21:36:00+07:00 (Asia/Jakarta)  
Task ID: `G0-OWNER-SECRET-ROTATION-REVIEW-247`

## 1. Otoritas paket

- Library file: `/biner/BINER_Member_v1.1_ACUAN_FINAL_Gate0(2).zip`
- Nama internal/original: `BINER_Member_v1.1_ACUAN_FINAL_Gate0.zip`
- SHA-256: `37c951f565ca5fb11b714d2e569db0d52049ac41d4086b4a5b602961aa9572ad`
- `sha256sum`: cocok; `unzip -t`: PASS; MANIFEST: 64/64 file cocok ukuran dan SHA-256.
- Root `README.md`, Master Plan, keputusan produk, catatan revisi, spesifikasi Admin Winrate, checklist Gate 0 dan change-control dibuka kembali.
- Checklist aktif §8 meminta audit username/credential issuance dan reset serta larangan menyalin secret value. Paket tidak menetapkan nama secret, operator berwenang, custody/distribusi key, reset authority atau urutan rotasi.

## 2. Identitas aktual

- Main: `f7a23ff8dc5549f6980c213ff5fb69225a1ca797`.
- Audit branch: `audit/gate0-v11`; pre-run commit terakhir yang tercatat `34eb53269306a58be45fd314310dc57097e2c2fc`.
- Worker existing: `biner`, v89, active version `dbe2fa7d-8dcc-4e80-925c-49ca5fd7b66b`, deployment `f5623454-2c7c-451e-a0c2-fb59e28edff1`, 100% traffic.
- Domain: `biner.my.id`.
- D1: binding `DB` → `biner-db`, UUID `25ca82bc-ff0a-48ef-8a53-71cfa9832485`.
- Production D1: 25 nama tabel non-sqlite pada inventory, 28 migration terpasang sampai `0028_winrate_multiplier_contract.sql`; Owner=0, owner_guard=0, Owner sessions=0.
- SELECT metadata: rows_read=37, rows_written=0, changes=0, changed_db=false, size_after=438272 bytes.

## 3. Audit kode kandidat PR #102

Candidate branch: `security/owner-guard-final-mainline-20261215`  
Latest head: `14cb796c967d5dd15a229dd51a2c5f69595a84d2`  
PR: https://github.com/aryaandrayugabali01-hue/bin/pull/102  
Status: OPEN, belum merge; review submissions=0, review threads=0, requested reviewers=0.

Temuan source:

1. Owner control login menggunakan `OWNER_USERNAME` dan `OWNER_PASSWORD`; bila pasangan tidak tersedia, login fail-closed dengan 503.
2. Bootstrap memerlukan kedua kredensial login dan `BINER_BOOTSTRAP_KEY` 32 byte/64 karakter hexadecimal. Secret bootstrap yang salah ditolak.
3. `POST /api/owner/sessions/revoke-all` memerlukan sesi Owner aktif, owner_guard singleton yang cocok dan alasan audit. Penghapusan semua sesi Owner dan audit dilakukan dalam satu D1 batch; cookie Owner dibersihkan.
4. Tidak ada endpoint reset password Owner. Perubahan username/password/bootstrap dilakukan melalui binding secret Worker, bukan tabel password Member.
5. Mengganti secret tidak otomatis mencabut sesi yang sudah tersimpan. Revocation harus dipanggil secara eksplisit ketika sesi Owner lama masih valid. Endpoint itu tidak dapat dipakai untuk bootstrap pertama karena belum ada Owner/session.

## 4. Perbaikan QA kandidat yang dibuat

### 4.1 Uji rotasi secret + pencabutan sesi

Ditambahkan integration test pada `tests/owner-bootstrap-wrangler-d1.integration.test.mjs`:

- Bootstrap Owner menggunakan secret sintetis lama pada Wrangler Worker + D1 lokal.
- Restart Worker dengan username/password/bootstrap key sintetis baru, memakai D1 lokal yang sama.
- Kredensial lama ditolak; kredensial baru diterima.
- Bootstrap key lama ditolak; key baru lolos validasi tetapi tidak dapat membuat Owner kedua.
- Sesi Owner lama masih dapat mengautentikasi setelah secret diganti sampai revocation dijalankan.
- Revocation menghapus sesi bootstrap, sesi login lama dan sesi login baru serta menulis satu audit.
- Sesi Member B tetap aktif; login baru dengan secret baru berhasil setelah revocation.
- Fixture dan secret seluruhnya QA lokal, bukan data production.

Commits kandidat:
- Test rotasi: `2d6d8d3a9a57c0f0d6003f986d3497b68e101222`.
- Koreksi delimiter newline fixture: `52d570c54e9b2cc5af5f626197fadfaf0a6df1e4`.

### 4.2 Temuan urutan release yang diperbaiki di kandidat

Main `.github/workflows/deploy.yml` menjalankan `npm run db:remote` sebelum `npm run deploy`. Sementara Cloudflare `secrets.required` menolak deploy/version upload ketika salah satu binding wajib tidak tersedia. Tanpa preflight, kegagalan deploy bisa terjadi setelah migration D1 production telanjur diterapkan.

Perbaikan kandidat PR #102:

- `scripts/verify-worker-required-secrets.mjs`: GET metadata nama secret Worker dari Cloudflare API; membandingkan nama dengan `wrangler.jsonc → secrets.required`; tidak meminta atau mencetak secret value.
- `tests/worker-required-secret-preflight.test.mjs`: menguji inventory lengkap, nama yang hilang, API 403, token header dan urutan preflight sebelum remote migration.
- `.github/workflows/deploy.yml`: menjalankan preflight sebelum `npm run db:remote`; kegagalan metadata/permission/missing binding menghentikan job sebelum migration.

Commits kandidat:
- Script: `3664cc243ff4752f3cc457fdbaa83563dbce9952`.
- Tests: `eaa908c2e12adb7534eb1c4e00f298c85ae8503c`.
- Workflow: `14cb796c967d5dd15a229dd51a2c5f69595a84d2`.

### 4.3 CI

- Actions #1409 / run `49821205212` pada exact head `14cb796c967d5dd15a229dd51a2c5f69595a84d2`.
- Saat bukti ini dicatat: job validate masih berjalan; source packing dan install dependencies PASS; seluruh migration history diterapkan ke D1 lokal terisolasi PASS; tahap `npm run check && npm test` masih berjalan.
- Deployment job tidak dijalankan oleh event PR.
- CI exact-head sebelumnya #1400 / run `49811421294` pada head `8106ff1c29ef7631e49860c1ae5c98bd52aae7b3`: 30 migration lokal PASS; `npm run check` PASS; `npm test` 369 pass, 0 fail, 3 TODO; deploy SKIPPED.

## 5. Verifikasi Cloudflare production (read-only)

Worker secret metadata menampilkan nama berikut saja:

- `ADMIN_USERNAME`
- `ADMIN_PASSWORD`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

Nama `OWNER_USERNAME`, `OWNER_PASSWORD`, `BINER_BOOTSTRAP_KEY` belum ada pada Worker aktif. Nilai secret tidak dibaca.

D1 SELECT mengonfirmasi Owner=0, owner_guard=0 dan Owner sessions=0. Production belum mempunyai identitas Owner yang dapat melakukan revocation. Kandidat belum merge/deploy.

## 6. Keputusan dan risiko tersisa

- Candidate `secrets.required` hanya memvalidasi keberadaan binding saat deploy; ia tidak membuktikan kualitas nilai, custody, distribusi key, operator yang berwenang atau persetujuan rotasi.
- Preflight baru memeriksa nama binding melalui metadata API. Permission token deployment untuk GET metadata belum diuji melalui workflow release; bila tidak cukup, job akan fail-closed sebelum D1 migration.
- Project-approved issuance/reset/rotation runbook tetap **BELUM DIKETAHUI**.
- Independent human security review PR #102 tetap belum ada.
- Owner production belum ada; secret Owner/bootstrap belum tersedia.
- BATCH_QUOTA, payout 0.89–0.95 dan stake-bound reconciliation tetap menjadi TODO active-ZIP.
- Gate 0 tetap **NO-GO**. Tidak ada dasar untuk migration, provisioning, ledger/round mutation atau deployment production.

## 7. Batas perubahan

- Production Worker/version/traffic: tidak berubah.
- Production secrets: tidak dibaca nilainya, tidak ditambah, dirotasi atau dihapus.
- Production D1/schema/data: tidak berubah; rows_written=0; changed_db=false.
- Public/auth pages, users, sessions, balances, ledger, rounds, settlements: tidak berubah.
- Perubahan kode dan test hanya pada candidate branch PR #102; dokumentasi bukti hanya pada audit branch.

## 8. Task berikutnya

`G0-OWNER-SECRET-ROTATION-CI-AND-INDEPENDENT-REVIEW-248`

1. Tutup Actions #1409 pada exact head dan perbaiki semua regression bila ada.
2. Pastikan preflight gagal sebelum migration pada missing-name dan permission-error tests.
3. Lengkapi bukti project-approved secret issuance/reset authority; sampai terbukti tetap BELUM DIKETAHUI.
4. Dapatkan independent human security review sebelum merge. Gate 0 tetap NO-GO sampai seluruh matriks kritis lulus.
