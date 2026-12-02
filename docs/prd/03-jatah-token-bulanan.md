# PRD: Jatah Token Bulanan

**Status:** Draft (menunggu review pemilik) · **Sumber:** Spesifikasi bagian 6 · **Rilis:** 1 · Lihat [00-overview.md](00-overview.md)

## 1. Ringkasan

**Pernyataan Masalah:** Gaji harus dibagi menjadi token per kebutuhan tiap periode tanpa mengetik ulang semuanya, dan pembagian itu harus nyata (uang benar-benar berpindah) agar uang berjatah tidak mudah terpakai untuk hal lain.
**Solusi yang Diusulkan:** Jatah dibuat dari draf (dari nol, salin periode lalu, atau template), disetujui sekali, lalu uangnya dipindahkan dari Dompet Utama ke kantong tiap kebutuhan.
**Jejak metrik keberhasilan:** belum ada metrik yang didefinisikan.

## 2. Cerita Pengguna & Kriteria Penerimaan

**US1 — Menyusun draf jatah**
Sebagai pemilik uang, saya ingin menyusun draf jatah dari beberapa sumber, agar pembagian tiap periode cepat dan belajar dari periode lalu.

- [ ] Tiga sumber draf: **dari nol**, **salin periode lalu**, **template** (resolved 2026-12-01, #31).
- [ ] Bila periode lalu dan template sama-sama ada, **salin periode lalu** jadi pilihan utama di layar, template pilihan kedua (#31).
- [ ] Pada pemakaian pertama (belum ada periode lalu), sumber yang tersedia hanya dari nol dan template.
- [ ] Draf memuat butir token (kebutuhan dan jumlah token), jatah Kantong Tekor (diperlakukan seperti kebutuhan biasa, #5), dan **baris tabungan** (pecahan dan nominal, #66).

**US2 — Menyimpan dan melanjutkan draf**
Sebagai pemilik uang, saya ingin menyimpan draf yang belum selesai, agar bisa melanjutkannya nanti.

- [ ] Draf bisa disimpan dan dilanjutkan sebelum disetujui (#40).
- [ ] Draf yang belum disetujui tidak memindahkan uang apa pun.

**US3 — Menyetujui jatah**
Sebagai pemilik uang, saya ingin menyetujui draf, agar uangnya benar-benar terbagi ke kantong.

- [ ] Saat disetujui, uang senilai jumlah token × nilai token dipindahkan dari Dompet Utama ke kantong tiap kebutuhan (Pindah), tercatat di log (#16, #8). Contoh: 30 token Makan × 20.000 memindahkan 600.000.
- [ ] Baris tabungan dipindahkan ke pecahan yang dipilih (Pindah) (#66).
- [ ] Total jatah token + Kantong Tekor + baris tabungan tidak boleh melebihi saldo Dompet Utama saat disetujui (#16, #5, #66). Bila melebihi, persetujuan ditolak dengan pesan yang menyebut kelebihannya.
- [ ] Jatah menyimpan **salinan** nama, kategori, dan nilai token saat disetujui; perubahan data master kemudian tidak mengubahnya (#52).
- [ ] Jatah periode baru **tidak bisa disetujui sebelum periode sebelumnya ditutup** (#34).
- [ ] Bila ada pinjaman dari Kantong Tabungan yang belum lunas, muncul dialog "dikembalikan sekarang atau nanti?" sebelum atau saat membuat jatah; pemilik bebas memilih "nanti" dan jatah tidak ditahan (#20).

**US4 — Menyimpan template**
Sebagai pemilik uang, saya ingin menyimpan jatah sebagai template, agar bisa kembali ke susunan standar.

- [ ] Jatah apa pun (draf maupun yang sudah disetujui) bisa disimpan sebagai template (#31).
- [ ] Template tidak mengubah jatah yang sedang berjalan.

**US5 — Mengubah jatah di tengah periode**
Sebagai pemilik uang, saya ingin menambah atau mengurangi jatah di tengah periode, agar bisa menyesuaikan dengan keadaan.

- [ ] **Menambah** token atau kebutuhan baru memindahkan uangnya dari Dompet Utama ke kantong kebutuhan (Pindah) (#32).
- [ ] **Mengurangi** hanya token yang belum terpakai; uangnya kembali ke **Dompet Utama**, bukan Kantong Sisa (#32). Contoh: 30 token, 12 terpakai, paling banyak bisa dikurangi 18, jatah tidak turun di bawah 12.
- [ ] Setiap perubahan tercatat di log dengan alasan "jatah ditambah" atau "jatah dikurangi" (#32, #8).
- [ ] Mengurangi jatah juga dapat dipicu dari dialog sebelum meminjam dari tabungan (#72); dirinci di modul 05.

## 3. Kebutuhan Fungsional

**Wajib (P0):** draf dari nol dan dari periode lalu; menyimpan draf; persetujuan dengan pemindahan uang dan pemeriksaan total; salinan nilai; penguncian sebelum periode lalu ditutup; tambah dan kurangi di tengah periode; baris tabungan; dialog pinjaman.
**Sebaiknya (P1):** template (simpan dan pakai).

## 4. Kebutuhan Non-Fungsional

- Persetujuan jatah dan perpindahan uangnya dalam satu transaksi atomik (batasan keras 4).
- Aturan batas total dan penguncian dijalankan di server (batasan keras 1).
- **Dependensi lunak:** reminder dana tagihan (#69) memeriksa saldo Dompet Utama sesudah tindakan terhadap dana tagihan; aktif setelah modul 07 (Rilis 2) ada. Sebelum itu dana tagihan dianggap 0.

## 5. Dependensi

- Bergantung pada: modul 01 (kebutuhan), 02 (kantong, log), 06 (pecahan tabungan), 10 (periode).
- Dipakai oleh: modul 04 (token yang dipakai), 08 (Tutup Bulan menutup periode dan menguncinya), 05 (pengurangan jatah dari dialog pinjaman).

## 6. Pertanyaan Terbuka

- Bolehkah draf baris tabungan ikut disimpan di template? Usulan: boleh `(assumed, confirm)`.
- Bila kebutuhan di periode lalu sudah dinonaktifkan di data master, apakah ikut tersalin ke draf? Usulan: ikut tersalin tetapi ditandai nonaktif dan pemilik memilih mempertahankannya atau tidak `(assumed, confirm)`.

## Asumsi dan celah

- Penolakan persetujuan bila total jatah melebihi saldo Dompet Utama `(assumed, confirm)`; spesifikasi hanya menyatakan tidak boleh melebihi (#16).
