# PRD: Penutup Kekurangan dan Pinjaman

**Status:** Draft (menunggu review pemilik) · **Sumber:** Spesifikasi bagian 8 · **Rilis:** 1 · Lihat [00-overview.md](00-overview.md)

## 1. Ringkasan

**Pernyataan Masalah:** Kekurangan uang (tekor, token tambahan, pengeluaran langsung yang melebihi Dompet Utama) harus ditutup dari sumber yang jelas, tanpa perpindahan diam-diam, dan pinjaman dari tabungan harus selalu disadari dan bisa dikembalikan.
**Solusi yang Diusulkan:** Urutan tunggal penutup kekurangan, dialog saran di titik yang berisiko, dan pinjaman dari Kantong Tabungan yang tercatat minus dengan pengembalian manual.
**Jejak metrik keberhasilan:** belum ada metrik yang didefinisikan.

## 2. Cerita Pengguna & Kriteria Penerimaan

**US1 — Menutup tekor dan token tambahan secara otomatis**
Sebagai pemilik uang, saya ingin tekor ditutup dari sumber yang sudah disepakati, agar saya tidak perlu memutuskan tiap kali.

- [ ] Urutan: (1) Kantong Tekor, (2) Kantong Sisa (hanya bila Kantong Tekor sudah nol), (3) Dompet Utama (hanya bila Kantong Sisa kosong), (4) Kantong Tabungan sebagai pinjaman (hanya bila ketiganya kosong) (resolved 2026-12-01, #18, #19, #3).
- [ ] Bila satu kantong tidak cukup untuk seluruh kekurangan, kekurangan **dipecah**: kantong dihabiskan dulu, sisanya dari kantong berikutnya, tiap bagian jadi entri log sendiri (#65). Contoh: tekor 6.000, Kantong Tekor 5.000, Kantong Sisa 3.000: 5.000 dari Kantong Tekor, 1.000 dari Kantong Sisa.
- [ ] Penalangan Kantong Sisa ditandai di log (#3).
- [ ] Langkah (1) sampai (3) berjalan tanpa dialog `(assumed, confirm)`; langkah (4) selalu lewat dialog (US2).

**US2 — Dialog sebelum meminjam dari tabungan**
Sebagai pemilik uang, saya ingin diberi tahu sebelum tabungan saya dipinjam, agar pinjaman selalu keputusan sadar.

- [ ] Setiap kali urutan akan menyentuh Kantong Tabungan, muncul dialog yang menyebut jumlah pinjaman (resolved 2026-12-01, #72).
- [ ] Dialog **menyarankan mengurangi jatah** kantong kebutuhan yang masih bersisa (mis. "Kantong Makan masih bersisa 3 token, 60.000"), dengan tombol cepat; uang hasil pengurangan kembali ke Dompet Utama (#32, #72).
- [ ] Pemilik bisa melanjutkan meminjam; pinjaman dicatat dengan keterangan kantong lain yang masih bersisa, dan keterangan itu tampil di ringkasan Tutup Bulan (#72).

**US3 — Pengeluaran langsung yang melebihi Dompet Utama**
Sebagai pemilik uang, saya ingin tetap bisa mencatat pembayaran nyata walau Dompet Utama kurang, agar riwayat lengkap.

- [ ] Dompet Utama dipakai sampai habis, lalu dialog menampilkan kekurangan dan **saran urutan**: Kantong Tekor, Kantong Sisa, Kantong Tabungan (pinjaman) (#68).
- [ ] Pemilik bisa menerima saran sekali ketuk, atau mengubah sumber dan nominal tiap sumber secara bebas; total harus pas dengan kekurangan (#68).
- [ ] Tidak ada penolakan: pembayaran nyata selalu bisa dicatat (#68).
- [ ] Log menandai tiap bagian "saran diterima" atau "dipilih sendiri" (#68).
- [ ] Berlaku untuk Other Keluar (modul 04, Rilis 1) dan biaya tetap langsung (modul 07, Rilis 2).

**US4 — Mengelola pinjaman dari Kantong Tabungan**
Sebagai pemilik uang, saya ingin tahu dan mengendalikan pinjaman dari tabungan, agar tabungan saya tidak menyusut tanpa terlihat.

- [ ] Pemilik memilih pecahan tabungan yang diambil; bila Kantong Tabungan kosong, saldo boleh minus dengan tanda jelas di layar dan log (#42).
- [ ] Pengambilan adalah Pindah yang ditandai minus atau utang ke tabungan, bukan penarikan biasa (#19).
- [ ] Pinjaman yang belum lunas terbawa antar periode sampai dikembalikan (#19, #34).
- [ ] Tampilan: Seharusnya · Pinjaman (minus) · Tersedia (#73); dirinci di modul 06.

**US5 — Mengembalikan pinjaman**
Sebagai pemilik uang, saya ingin mengembalikan pinjaman kapan dan sebesar yang saya putuskan, agar tidak ada pengembalian otomatis yang mengejutkan.

- [ ] Pengembalian berbasis input pemilik, tidak otomatis: Pindah dari Dompet Utama ke Kantong Tabungan, waktu dan jumlah ditentukan pemilik (#19).
- [ ] Tiga pola dibolehkan: lebih dulu sebelum jatah, sesudah jatah, atau dicicil (#19).
- [ ] Tiap pengembalian mengurangi saldo minus sebesar jumlahnya; bisa lunas sebagian atau penuh (#19).
- [ ] Pengambilan dan pengembalian tercatat di log dengan alasan dan referensi (#19, #8).
- [ ] Pengingat: dialog saat membuat jatah (modul 03, #20) dan notifikasi tiap awal bulan dan tiap 7 hari selama belum lunas dengan pilihan tunda 7 hari (modul 09, Rilis 3, #45).

## 3. Kebutuhan Fungsional

**Wajib (P0):** urutan penutup dengan pecahan; dialog sebelum meminjam; dialog pengeluaran langsung; pinjaman dengan minus; pengembalian manual.
**Sebaiknya (P1):** tombol cepat pengurangan jatah di dialog; keterangan kantong bersisa di ringkasan.

## 4. Kebutuhan Non-Fungsional

- Seluruh urutan dijalankan di server dalam satu transaksi atomik per kejadian (batasan keras 1 dan 4).
- **Dependensi lunak:** reminder dana tagihan (#69, #70) memeriksa tindakan yang menyentuh Dompet Utama; aktif setelah modul 07 (Rilis 2) ada.

## 5. Dependensi

- Bergantung pada: modul 02 (kantong, log), 06 (Kantong Sisa, Tabungan), 03 (pengurangan jatah), 04 (pemicu tekor dan Other).
- Dipakai oleh: modul 07 (pengeluaran langsung biaya tetap), 08 (ringkasan), 09 (pengingat pinjaman).

## 6. Pertanyaan Terbuka

- **O18:** pecahan tabungan mana yang menjadi **saran awal** di dialog pinjaman bila ada beberapa pecahan? Contoh: Dana Darurat 500.000 dan Liburan 1.000.000; saran awal yang mana? Opsi: (a) pecahan bersaldo terbesar; (b) pemilik menandai satu pecahan sebagai "pecahan pinjaman bawaan" di pengaturan; (c) tanpa saran, pemilik memilih tiap kali. Dampak: seberapa cepat dialog bisa dijawab. #42 hanya menyatakan pemilik memilih pecahannya.
- Konfirmasi: tekor per transaksi langkah (1) sampai (3) tanpa dialog `(assumed, confirm)`.

## Asumsi dan celah

- Langkah (1) sampai (3) tanpa dialog `(assumed, confirm)` (#68).
