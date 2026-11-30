# Simulasi Satu Bulan — Kantong Ajaib

**Status:** Draft · **Terkait:** [Spesifikasi](specification.md), [diagram alur](../architecture/03-flow-diagrams.md), [pertanyaan terbuka](../prd/99-open-questions-and-assumptions.md)

> **SEMUA ANGKA DI SINI ILUSTRASI**, dibuat asisten AI atas pilihan pemilik ("angka ilustrasi"). Bukan data nyata dan bukan nilai bawaan app. Tujuan: menguji apakah aturan di spesifikasi saling cocok, dan menemukan celah. Dihitung dengan skrip sementara yang tidak disimpan di repo; pemeriksaan konsistensi: total uang selalu sama dengan saldo awal + Masuk − Keluar.

## 1. Asumsi Simulasi

- Bulan pertama memakai app. **Saldo awal Kantong Tabungan, pecahan "Dana Darurat", 500.000.** Menurut Keputusan #67, ini dicatat Masuk kategori Saldo Awal ke Dompet Utama lalu dipindah ke Dana Darurat; simulasi menampilkannya langsung sebagai saldo awal supaya ringkas, dan memperlakukannya sebagai bukan pemasukan. Dompet Utama dan kantong lain mulai dari 0.
- Gaji 3.000.000 masuk di hari 1; jatah disetujui di hari 1 (dari nol).
- Kebutuhan: Makan 30 token @ 20.000; Transport 20 token @ 15.000; Kopi 10 token @ 10.000; Kantong Tekor 50.000. Total jatah 1.050.000.
- Biaya tetap dibayar langsung dari Dompet Utama: Kos 1.200.000 (hari 5), Listrik 250.000 (hari 20).
- Penutup kekurangan **dipecah** di beberapa kantong bila satu kantong tidak cukup (Keputusan #65, dikonfirmasi pemilik 2026-12-01 setelah simulasi).

## 2. Garis Waktu

| Hari | Kejadian | Efek |
| --- | --- | --- |
| 1 | Gaji masuk; jatah disetujui | Dompet Utama 3.000.000 → 1.950.000; kantong Makan 600.000, Transport 300.000, Kopi 100.000, Tekor 50.000 |
| 2 | Makan 1 token, bayar 17.000 | **Kembalian 3.000** ke Kantong Sisa |
| 3 | Makan 2 token (nilai 40.000), bayar 45.000 | **Tekor 5.000** dari Kantong Tekor (sisa 45.000) |
| 4 | Transport 1 token, bayar 15.000 | pas, tanpa selisih |
| 5 | Bayar Kos 1.200.000 langsung | Keluar dari Dompet Utama → 750.000 |
| 6–15 | Kopi 10 token @ 12.000; hari 8–12 Makan 5 token @ 24.000 | Tekor 2.000 × 10 + 4.000 × 5 = 40.000; Kantong Tekor tersisa 5.000 |
| 13 | Servis motor 400.000 (Other, Keluar) | Dompet Utama → 350.000 |
| 16 | Makan @ 26.000 (tekor 6.000) | 5.000 Kantong Tekor + **1.000 Kantong Sisa (penalangan)**; Kantong Tekor habis |
| 17 | Makan @ 26.000 (tekor 6.000) | 2.000 Kantong Sisa + 4.000 Dompet Utama; Kantong Sisa habis |
| 18–21 | Makan 4 token @ 26.000 | tekor 6.000 × 4 dari Dompet Utama |
| 20 | Bayar Listrik 250.000 langsung | Dompet Utama → 72.000 |
| 22 | Kado 72.000 (Other, Keluar) | Dompet Utama → 0 |
| 23 | Makan 1 token, bayar 15.000 | **Kembalian 5.000** ke Kantong Sisa |
| 24–30 | Makan 12 token @ 22.000 | tekor 24.000: 5.000 Kantong Sisa, 19.000 **pinjaman dari Kantong Tabungan** |
| 24–30 | Transport 19 token @ 16.000 | tekor 19.000 seluruhnya **pinjaman dari Kantong Tabungan** |
| 30 | Transport token ke-21 (jatah 20 sudah habis) | **Token tambahan di luar jatah**: 15.000 diambil dari Kantong Tabungan (pinjaman), dipakai, bayar 15.000 |
| 31 | Tutup Bulan | lihat bagian 4 |

Contoh potongan log (bentuk entri sesuai Keputusan #8 dan #52; kolom periode dan referensi tidak ditampilkan):

| Hari | Jenis | Asal | Tujuan | Nominal | Alasan |
| --- | --- | --- | --- | --- | --- |
| 1 | Pindah | Dompet Utama | Token:Makan | 600.000 | Jatah 30 token Makan @ 20.000 |
| 2 | Keluar | Token:Makan | — | 17.000 | Pakai 1 token Makan, bayar 17.000 |
| 2 | Pindah | Token:Makan | Kantong Sisa | 3.000 | Kembalian Makan |
| 16 | Keluar | Kantong Tekor | — | 5.000 | Tekor Makan |
| 16 | Keluar | Kantong Sisa | — | 1.000 | Tekor Makan [penalangan Kantong Sisa] |
| 25 | Keluar | Tabungan:Dana Darurat | — | 3.000 | Tekor Makan [pinjaman dari tabungan, minus] |
| 30 | Pindah | Tabungan:Dana Darurat | Token:Transport | 15.000 | Token tambahan Transport ×1 (bukan dari jatah) [pinjaman, minus] |

## 3. Saldo Sebelum Tutup Bulan (hari 31)

| Kantong | Saldo |
| --- | --- |
| Dompet Utama | 0 |
| Kantong Sisa | 0 |
| Kantong Tekor | 0 |
| Kantong Tabungan (Dana Darurat) | 447.000 |
| Kantong Makan (3 token tersisa) | 60.000 |
| Kantong Transport | 0 |
| Kantong Kopi | 0 |
| **Pinjaman dari Kantong Tabungan belum lunas** | **53.000** |

Pemeriksaan: total uang 507.000 = 500.000 saldo awal + 3.000.000 Masuk − 2.993.000 Keluar. ✔

## 4. Tutup Bulan dan Ringkasan (sesuai Keputusan #44)

Perpindahan saat disetujui: sisa 3 token Makan × 20.000 = **60.000 → Kantong Sisa**; sisa Kantong Tekor 0; sisa Dompet Utama 0 (tidak ada yang dibagi). Pinjaman 53.000 terbawa.

Saldo sesudah Tutup Bulan: Kantong Sisa 60.000, Kantong Tabungan 447.000, pinjaman 53.000 terbawa, kantong lain 0.

| Butir ringkasan | Nilai simulasi |
| --- | --- |
| Total pemasukan | 3.000.000 |
| Total pengeluaran (Keluar) | 2.993.000 |
| Token terpakai / jatah | Makan 27/30, Transport 21/20 (1 tambahan), Kopi 10/10 |
| Sisa token | Makan 3 token (60.000) |
| Total kembalian | 8.000 |
| Total tekor | 124.000 (Makan 85.000, Kopi 20.000, Transport 19.000) |
| Pemakaian Kantong Tekor | 50.000 dari 50.000 (habis hari 16) |
| Penutup tekor dari kantong lain | Kantong Sisa 8.000, Dompet Utama 28.000, Kantong Tabungan 38.000 |
| Token tambahan di luar jatah | 1 (Transport, 15.000 dari Kantong Tabungan) |
| Pinjaman dari tabungan belum lunas | 53.000 (38.000 tekor + 15.000 token tambahan) |
| Pengeluaran per kategori | Makan 617.000, Kopi 120.000, Transport 334.000, Kos 1.200.000, Listrik 250.000, Servis motor 400.000, Kado 72.000 |
| Perbandingan dengan bulan lalu | tidak ada (bulan pertama) |

Contoh pelajaran yang bisa dibaca dari ringkasan ini: Makan 27 token seharusnya 540.000, tetapi pengeluaran nyata 617.000, jadi bulan ini **boros 77.000 (tekor 85.000 dikurangi kembalian 8.000)**. Kantong Tekor 50.000 jelas terlalu kecil untuk pola ini.

Bulan berikutnya (contoh alur): gaji masuk, dialog pinjaman muncul saat membuat jatah ("masih ada pinjaman 53.000 ke tabungan, kembalikan sekarang atau nanti?"). Bila pemilik memilih sekarang, ia mencatat Pindah 53.000 dari Dompet Utama ke Kantong Tabungan, dan pinjaman lunas.

## 5. Temuan

**Aturan yang terbukti konsisten:** urutan penutup kekurangan berjalan sampai ke pinjaman tabungan; total uang tetap cocok di setiap tahap; kembalian dan tekor masuk log dengan alasan jelas; token tambahan dan penalangan bisa dibedakan di log; ringkasan Tutup Bulan dapat dihitung seluruhnya dari log.

**Celah yang ditemukan** (ditambahkan ke [pertanyaan terbuka](../prd/99-open-questions-and-assumptions.md) sebagai O7–O14):

1. **O7, penutup kekurangan dipecah? (terjawab: dipecah, Keputusan #65).** Hari 16, 17, dan 25 tekor terpaksa dipecah di dua kantong. Spesifikasi belum menyebutnya saat simulasi dibuat; sekarang sudah.
2. **O8, memindahkan Dompet Utama langsung ke Kantong Tabungan (terjawab: dua jalur sekaligus, Keputusan #66).** Saat simulasi dibuat, menabung dari gaji atau saldo bebas di tengah bulan tidak diatur; yang ada hanya dari Kantong Sisa (#10) dan saat Tutup Bulan (#35).
3. **O9, saldo awal (terjawab: Masuk kategori Saldo Awal ke Dompet Utama, Keputusan #67).** Saat simulasi dibuat, belum ada aturan untuk uang yang sudah ada sebelum memakai app (mis. tabungan 500.000).
4. **O10, pengeluaran langsung saat Dompet Utama kurang (terjawab: dialog dengan saran urutan, Keputusan #68).** Saat simulasi dibuat, tidak ada aturan bila Dompet Utama kurang untuk kos, listrik, atau Other (Keluar); skrip simulasi sampai berhenti dengan kesalahan di kasus ini.
5. **O11, Dompet Utama dimakan tekor padahal ada biaya tetap belum jatuh tempo (terjawab: reminder dana tagihan, Keputusan #69).** Hari 17–21 tekor menguras Dompet Utama; seandainya tekornya lebih besar, listrik hari 20 bisa tidak terbayar. Saat simulasi dibuat, Keputusan #27 hanya menyebut biaya tetap langsung harus "dipertimbangkan", tanpa mekanisme.
6. **O12, definisi periode dan gaji sebelum Tutup Bulan (terjawab: tanggal mulai periode ditentukan pengguna, gaji sebelum Tutup Bulan dikecualikan, Keputusan #71).** Saat simulasi dibuat, belum jelas apakah "bulan" bulan kalender atau siklus gaji, dan sisa Dompet Utama saat Tutup Bulan bisa ikut menghitung gaji baru.
7. **O13, meminjam dari tabungan padahal kantong token lain masih bersisa (terjawab: dialog sebelum meminjam dengan saran mengurangi jatah, Keputusan #72).** Pinjaman 53.000 terjadi sementara kantong Makan masih menyimpan 60.000 untuk 3 token. Keputusan #32 mengizinkan mengurangi jatah sehingga uangnya kembali ke Dompet Utama, tetapi saat simulasi dibuat app tidak menyarankannya sebelum meminjam.
8. **O14, tampilan saldo tabungan saat ada pinjaman (terjawab: tiga angka sejajar, Keputusan #73).** Simulasi menampilkan saldo 447.000 dan pinjaman 53.000 sebagai catatan terpisah; sekarang layar menampilkan Seharusnya 500.000 · Pinjaman −53.000 · Tersedia 447.000.

**Pengamatan tanpa celah (perlu diketahui):** Kantong Sisa tidak pernah menjadi "hasil hemat" bersih di bulan ini. Kembalian (8.000) seluruhnya terserap untuk menalangi tekor (8.000), dan satu-satunya isinya saat Tutup Bulan berasal dari sisa token. Ini sesuai Keputusan #18, tetapi layak dilihat pemilik.
