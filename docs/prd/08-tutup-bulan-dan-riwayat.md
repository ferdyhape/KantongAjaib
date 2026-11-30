# PRD: Tutup Bulan dan Riwayat

**Status:** Draft (menunggu review pemilik) · **Sumber:** Spesifikasi bagian 12 (dan #34, #35, #37, #44, #54, #71, #72) · **Rilis:** 2 · Lihat [00-overview.md](00-overview.md)

## 1. Ringkasan

**Pernyataan Masalah:** Fungsi pokok app adalah belajar dari riwayat. Tanpa penutupan periode yang jelas dan ringkasan yang tersimpan, riwayat bisa berubah atau tidak lengkap, dan perpindahan akhir periode bisa terjadi tanpa disadari.
**Solusi yang Diusulkan:** Proses Tutup Bulan manual yang menampilkan ringkasan lengkap, menjalankan perpindahan akhir periode setelah pemilik menyetujui, menyimpan ringkasan sebagai potret, dan mengunci periode.
**Jejak metrik keberhasilan:** belum ada metrik; fungsi pokok dari #52.

## 2. Cerita Pengguna & Kriteria Penerimaan

**US1 — Membuka Tutup Bulan**
Sebagai pemilik uang, saya ingin menutup periode dengan sadar, agar tidak ada perpindahan akhir periode yang terjadi diam-diam.

- [ ] Tutup Bulan dijalankan **manual** oleh pemilik; app tidak menutup periode otomatis (resolved 2026-12-01, #34).
- [ ] Pengingat "waktunya tutup bulan" muncul di akhir periode; di Rilis 2 berupa penanda di layar, dan lewat notifikasi di Rilis 3 (modul 09).
- [ ] Tutup Bulan hanya bisa dijalankan setelah tanggal akhir periode lewat `(assumed, confirm)`.

**US2 — Melihat ringkasan sebelum menyetujui**
Sebagai pemilik uang, saya ingin melihat ringkasan lengkap sebelum menyetujui, agar paham apa yang terjadi dan belajar darinya.

- [ ] Ringkasan **harus lengkap** (penekanan pemilik, #44) dan memuat: sisa token per kebutuhan, total kembalian, total tekor dan pemakaian Kantong Tekor, pinjaman belum lunas, pengeluaran per kategori, perbandingan dengan periode lalu, saldo awal dan akhir tiap kantong, total pemasukan, penalangan antar kantong, token tambahan di luar jatah, perpindahan Dompet Utama, biaya tetap yang dibayar, pengambilan dan pengembalian pinjaman dengan keterangan kantong lain yang masih bersisa (#44, #72), serta tagihan lewat token yang belum dibayar saat ditutup (#80).
- [ ] Total pemasukan tidak menghitung Saldo Awal (#67).
- [ ] Tagihan biaya tetap lewat token yang belum dibayar ditandai, dan sebelum menyetujui pemilik memilih per tagihan: **bayar dulu** (mencatat pembayaran lalu lanjut) atau **lanjutkan konversi** (sisa token masuk Kantong Sisa, ringkasan menandai "belum dibayar saat periode ditutup") (resolved 2026-12-01, #80).
- [ ] Pada periode pertama, bagian "perbandingan dengan periode lalu" dinyatakan tidak ada, bukan dikosongkan diam-diam.
- [ ] Bila saldo Kantong Sisa di atas ambang yang diisi pemilik, ringkasan menampilkan saran memindahkannya dengan tombol cepat; bila ambang belum diisi, saran tidak muncul (#37, #50).
- [ ] Angka di ringkasan dapat ditelusuri ke log; ringkasan dihitung seluruhnya dari log (#52).

**US3 — Membagi sisa Dompet Utama**
Sebagai pemilik uang, saya ingin menentukan nasib sisa Dompet Utama, agar uang bebas tidak berpindah tanpa keputusan saya.

- [ ] Pilihan utama: sisa **terbawa** ke periode berikutnya; pemilik boleh membaginya ke beberapa tujuan: terbawa, Kantong Sisa, dan pecahan Kantong Tabungan (#35).
- [ ] Total pembagian harus pas dengan sisa Dompet Utama; bagian yang tidak diisi otomatis terbawa (#35).
- [ ] Sisa yang dibagi **mengecualikan pemasukan bertanggal periode baru** (gaji yang sudah dicatat sebelum periode ditutup) (#71).
- [ ] Tiap bagian tercatat sebagai perpindahan sendiri di log (#35, #8).

**US4 — Menyetujui Tutup Bulan**
Sebagai pemilik uang, saya ingin menyetujui penutupan, agar riwayat periode itu terkunci dan jatah baru bisa dibuat.

- [ ] Saat disetujui: sisa token × nilai token pindah ke Kantong Sisa; sisa Kantong Tekor pindah ke Kantong Sisa; pembagian sisa Dompet Utama dijalankan; semuanya Pindah dan tercatat di log (#6, #7, #34, #35).
- [ ] Kantong Sisa, Kantong Tabungan, dan pinjaman yang belum lunas terbawa ke periode berikutnya (#9, #19).
- [ ] Ringkasan disimpan sebagai **potret** dan angkanya tidak berubah, walau ada koreksi atau transaksi susulan kemudian (#44).
- [ ] Periode yang ditutup **terkunci**; jatah periode baru baru bisa dibuat sesudahnya (#34, #54).
- [ ] Seluruh Tutup Bulan dijalankan dalam satu transaksi atomik; bila gagal, tidak ada perpindahan yang terjadi (batasan keras 4).
- [ ] Tutup Bulan tidak bisa dibatalkan setelah disetujui; koreksi lewat catatan susulan `(assumed, confirm)`.

**US5 — Membuka riwayat ringkasan**
Sebagai pemilik uang, saya ingin membuka ringkasan periode lalu, agar bisa belajar dari tiap bulan.

- [ ] Daftar ringkasan semua periode yang sudah ditutup, dibuka kembali kapan saja, dan isinya sama dengan saat ditutup (#44, #52).
- [ ] Catatan susulan terhadap periode yang sudah ditutup tampil di periode tempat ia dicatat, dengan tanggal asli dan penanda "susulan" (#54); acuan laporan: periode pencatatan, dengan pilihan menurut tanggal kejadian (#88).

**US6 — Mengekspor ringkasan**
Sebagai pemilik uang, saya ingin membawa ringkasan tiap periode keluar app, agar bisa dibaca dan diolah di tempat lain.

- [ ] Ringkasan tiap periode yang sudah ditutup dapat diekspor ke **CSV** dan ke bentuk yang **mudah dibaca**, PDF `(assumed, confirm: format PDF)` (resolved 2026-12-01, #83).
- [ ] Isi ekspor sama dengan potret yang tersimpan (#44, #83).
- [ ] Pembuatan PDF butuh pustaka baru; pemilihannya adalah dependensi baru yang perlu konfirmasi pemilik (ADR-001) `(assumed, confirm)`.

## 3. Kebutuhan Fungsional

**Wajib (P0):** Tutup Bulan manual; ringkasan lengkap; pembagian sisa Dompet Utama; perpindahan akhir periode; potret ringkasan; penguncian periode; daftar riwayat ringkasan.
**Sebaiknya (P1):** saran Kantong Sisa menumpuk dengan tombol cepat; perbandingan dengan periode lalu yang kaya (menunggu O2); ekspor ringkasan ke CSV dan PDF (#83).

## 4. Kebutuhan Non-Fungsional

- Seluruh perhitungan ringkasan dan perpindahan di server (batasan keras 1); potret disimpan di database dan tidak dapat diubah (#52).
- Bulan terkunci: server menolak perubahan langsung pada periode yang sudah ditutup (#54).

## 5. Dependensi

- Bergantung pada: modul 02 (log, kantong, periode), 03 (sisa token, penguncian jatah), 04 (transaksi), 05 (pinjaman), 06 (Kantong Sisa dan Tabungan), 07 (status tagihan), 10 (tanggal mulai periode).
- Dipakai oleh: modul 09 (pengingat akhir periode), 11 (laporan, ditunda).

## 6. Pertanyaan Terbuka

- Tidak ada pertanyaan terbuka tentang laporan acuan catatan susulan (O1 terjawab, Keputusan #88).
- **O2:** bentuk laporan dan visualisasi untuk perbandingan antar periode.
- Tidak ada pertanyaan terbuka tentang tagihan lewat token yang belum dibayar (O20 terjawab, Keputusan #80).
- Apakah Tutup Bulan boleh dijalankan sebelum tanggal akhir periode? Usulan: tidak boleh `(assumed, confirm)`.

## Asumsi dan celah

- Tutup Bulan hanya setelah tanggal akhir periode, dan tidak bisa dibatalkan `(assumed, confirm)`.
