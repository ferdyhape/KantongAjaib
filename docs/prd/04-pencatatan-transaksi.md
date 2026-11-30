# PRD: Pencatatan Transaksi

**Status:** Draft (menunggu review pemilik) · **Sumber:** Spesifikasi bagian 4, 7 · **Rilis:** 1 · Lihat [00-overview.md](00-overview.md)

## 1. Ringkasan

**Pernyataan Masalah:** Pengeluaran harian harus dicatat dengan cara yang membatasi pengeluaran per kebutuhan dan merekam selisih antara nilai token dan uang yang benar-benar keluar, supaya bisa dipelajari.
**Solusi yang Diusulkan:** Mencatat pemakaian token dengan uang asli yang keluar, menghitung kembalian atau tekor, dan menangani token yang habis dan pengeluaran Other.
**Jejak metrik keberhasilan:** belum ada metrik yang didefinisikan.

## 2. Cerita Pengguna & Kriteria Penerimaan

**US1 — Memakai token**
Sebagai pemilik uang, saya ingin memakai token saat membayar sesuatu dan mengisi uang aslinya, agar selisihnya tercatat.

- [ ] Pemakaian: pilih kebutuhan, jumlah token, dan uang asli yang keluar (resolved 2026-12-01, bagian 7).
- [ ] Jumlah token yang dipakai dalam satu hari tidak dibatasi; token yang tidak terpakai menumpuk selama periode berjalan (#6, #39).
- [ ] Saldo kantong kebutuhan setelah pemakaian = sisa token × nilai token (#32).
- [ ] **Kembalian:** uang asli < nilai token; selisih masuk Kantong Sisa (Pindah). Contoh: token 20.000, bayar 17.000, kembalian 3.000 (#1).
- [ ] **Tekor:** uang asli > nilai token; selisih diambil dengan urutan penutup kekurangan (modul 05), dimulai dari Kantong Tekor. Contoh: token 20.000, bayar 24.000, tekor 4.000 (#2, #18, #65).
- [ ] Bayar tepat nilai token tidak menghasilkan selisih.
- [ ] Pemakaian beberapa token dalam satu transaksi memakai satu total uang asli; selisih dihitung dari total terhadap jumlah token × nilai `(assumed, confirm)`.

**US2 — Mencatat saat token habis**
Sebagai pemilik uang, saya ingin tetap bisa mencatat pembelian ketika token kebutuhan itu habis, agar laporan kebutuhan tetap utuh.

- [ ] Pembelian dicatat sebagai **token tambahan di luar jatah** untuk kebutuhan yang sama, bernilai sama dengan token kebutuhan itu (#33).
- [ ] Uang untuk token tambahan diambil dengan urutan penutup kekurangan (modul 05) lalu dipakai; selisih bayar tetap jadi kembalian atau tekor seperti biasa (#33).
- [ ] Log menandai token tambahan "bukan dari jatah" lengkap dengan kantong sumber uangnya (#33, #8).

**US3 — Mencatat pengeluaran Other atau pemasukan Other**
Sebagai pemilik uang, saya ingin mencatat kejadian di luar rencana, agar riwayat tetap lengkap.

- [ ] Kategori Other berisi teks bebas, dan pemilik memilih Jenis Transaksi Masuk, Keluar, atau Pindah (#11, #14).
- [ ] Other Keluar mengurangi Dompet Utama; bila saldo Dompet Utama kurang, dialog penutup kekurangan muncul (modul 05) (#68).
- [ ] Teks Other tercatat di log bersama entrinya (#11).
- [ ] Saat mengisi teks Other, app menyarankan teks Other yang pernah dipakai pemilik agar penulisan seragam (resolved 2026-12-01, #84).
- [ ] Ada pintasan "Jadikan kategori" yang membuat kategori baru dari teks itu untuk entri berikutnya; entri lama tidak diubah dan tetap tercatat sebagai Other karena log append-only (#52, #84).

**US4 — Mencatat transaksi susulan**
Sebagai pemilik uang, saya ingin mencatat transaksi yang lupa dicatat di periode yang sudah ditutup, agar riwayat tetap lengkap.

- [ ] Pemilik mengisi tanggal kejadian; transaksi dicatat di periode berjalan dan ditandai "susulan" dengan tanggal aslinya (#54).
- [ ] Periode yang sudah ditutup tidak berubah.

**US5 — Mencatat dengan cepat**
Sebagai pemilik uang, saya ingin alur pencatatan harian singkat, agar saya tidak berhenti memakai app.

- [ ] Alur harian: pilih kebutuhan, isi uang asli, simpan `(assumed, confirm: berasal dari catatan diskusi awal, belum dikonfirmasi sebagai kriteria)`.

## 3. Kebutuhan Fungsional

**Wajib (P0):** pemakaian token dengan kembalian dan tekor; token tambahan; Other (Masuk, Keluar, Pindah); transaksi susulan; log tiap perpindahan.
**Sebaiknya (P1):** alur pencatatan cepat; pemakaian beberapa token sekaligus.

## 4. Kebutuhan Non-Fungsional

- Satu transaksi pemakaian token, kembalian, dan penutup tekor dalam satu transaksi database atomik (batasan keras 4).
- Seluruh aturan hitung di server (batasan keras 1).
- Pencatatan butuh koneksi (online-first, #58).

## 5. Dependensi

- Bergantung pada: modul 01 (kebutuhan, kategori), 02 (kantong, log), 03 (jatah, token), 05 (penutup kekurangan), 06 (Kantong Sisa).
- Dipakai oleh: modul 08 (ringkasan), 07 (kebutuhan tipe tetap yang dibayar lewat token).

## 6. Pertanyaan Terbuka

- **O1:** laporan acuan untuk catatan susulan (tanggal kejadian atau periode pencatatan), lihat [pertanyaan terbuka](99-open-questions-and-assumptions.md).
- Pembatalan atau koreksi transaksi yang salah catat: entri pembalik (#52), tetapi alur layarnya belum dibahas `(assumed, confirm)`.

## Asumsi dan celah

- Satu total uang asli untuk beberapa token dalam satu transaksi `(assumed, confirm)`.
