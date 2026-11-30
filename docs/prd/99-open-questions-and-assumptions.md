# Pertanyaan Terbuka & Asumsi

## Terjawab

| # | Modul | Pertanyaan | Keputusan (siapa, tanggal) |
| --- | --- | --- | --- |
| R1 | Seluruh app | Semua pertanyaan di [catatan diskusi](../catatan-diskusi.md) (kantong, jenis transaksi, jatah, penutup kekurangan, Tutup Bulan, notifikasi, riwayat) | Pemilik, 2026-11-29 s.d. 2026-12-01; lihat Riwayat Keputusan #1–#56 di [spesifikasi](../spec/specification.md) |
| R2 | Seluruh app | Stack, bentuk app, version control, paket dokumen | Pemilik, 2026-12-01; lihat #57–#64 dan [ADR-001](../architecture/00-tech-stack-adr.md) |
| R3 (O7) | Penutup kekurangan | Bila satu kantong tidak cukup untuk seluruh kekurangan, dipecah ke kantong berikutnya atau seluruhnya dari kantong berikutnya? | Pemilik, 2026-12-01: dipecah, kantong dihabiskan dulu; lihat #65 |
| R4 (O8) | Kantong | Bolehkah menabung langsung dari Dompet Utama ke Kantong Tabungan? | Pemilik, 2026-12-01: boleh lewat dua jalur sekaligus (baris tabungan di jatah bulanan, dan Pindah kapan saja di tengah bulan); lihat #66 |
| R5 (O9) | Awal pemakaian | Bagaimana uang yang sudah ada sebelum memakai app dicatat? | Pemilik, 2026-12-01: Masuk dengan kategori Saldo Awal ke Dompet Utama, tidak dihitung pemasukan, lalu dibagi lewat jalur biasa; lihat #67 |
| R6 (O10) | Biaya tetap dan Other | Bila pengeluaran langsung melebihi saldo Dompet Utama, apa yang terjadi? | Pemilik, 2026-12-01: dialog dengan saran urutan Kantong Tekor, Kantong Sisa, Kantong Tabungan (pinjaman); pengguna menerima sekali ketuk atau mengubah sumber dan nominal bebas; lihat #68 |
| R7 (O11) | Penutup kekurangan | Perlukah dana untuk biaya tetap langsung dilindungi agar tidak termakan tekor? | Pemilik, 2026-12-01: tidak ditahan dan tidak dibiarkan; perkiraan nominal tagihan dicatat, dan tindakan yang membuat saldo Dompet Utama di bawah dana tagihan memunculkan reminder dulu; lihat #69 |
| R8 (O15) | Dana tagihan | Frekuensi reminder bila tindakan yang menyentuh dana tagihan berulang? | Pemilik, 2026-12-01: sekali per hari per tagihan; lihat #70 |
| R9 (O12) | Periode | "Bulan" itu bulan kalender atau siklus gaji, dan gaji yang dicatat sebelum bulan ditutup? | Pemilik, 2026-12-01: pengguna menentukan tanggal mulai periode (bawaan 1); gaji sebelum Tutup Bulan masuk periode baru dan dikecualikan dari sisa Dompet Utama yang dibagi; lihat #71 |
| R10 (O13) | Pinjaman tabungan | Perlukah app menyarankan mengurangi jatah kantong yang masih bersisa sebelum meminjam dari tabungan? | Pemilik, 2026-12-01: ya, lewat dialog sebelum meminjam, dan keterangannya tampil di ringkasan Tutup Bulan; lihat #72 |
| R11 (O14) | Kantong Tabungan | Saat ada pinjaman, angka apa yang tampil di saldo tabungan? | Pemilik, 2026-12-01: tiga angka sejajar (Seharusnya, Pinjaman dengan minus jelas, Tersedia); lihat #73 |
| R12 (O6) | Modul dan rilis | Apakah daftar modul sudah sesuai, dan rilis tunggal atau bertahap? | Pemilik, 2026-12-01: sepuluh modul dikonfirmasi (termasuk modul baru Akun dan pengaturan), Laporan ditunda; rilis bertahap tiga tahap; lihat #74 dan #75 |
| R13 (O16) | Akun dan pengaturan | Bagaimana metode login dan pemulihan akun? | Pemilik, 2026-12-01: email dan kata sandi; akun pertama dan pemulihan lewat perintah di server, tanpa halaman pendaftaran; lihat #76 |
| R14 (O17) | Data master | Daftar kategori awal (seed) apa saja? | Pemilik, 2026-12-01: kategori aturan (Gaji, Saldo Awal, Nabung, Other) ditambah contoh umum Keluar (Makan, Transport, Sewa, Tagihan, Beli, Hiburan, Kesehatan) yang boleh diubah atau diarsipkan; lihat #77 |
| R15 (O18) | Penutup kekurangan | Pecahan tabungan mana yang menjadi saran awal di dialog pinjaman? | Pemilik, 2026-12-01: pecahan pinjaman bawaan yang ditandai pemilik, cadangan pecahan bersaldo tersedia terbesar; hanya saran, pemilik bebas memilih pecahan lain; lihat #78 |
| R16 (O19) | Biaya tetap | Bagaimana tanggal jatuh tempo dipasangkan dengan periode? | Pemilik, 2026-12-01: tanggal kalender yang jatuh di dalam periode berjalan, dan boleh diubah untuk satu periode saja; lihat #79 |
| R17 (O20) | Biaya tetap dan Tutup Bulan | Sisa token biaya tetap lewat token yang belum dibayar saat Tutup Bulan, dianggap hasil hemat? | Pemilik, 2026-12-01: peringatan sebelum menyetujui; pilih per tagihan bayar dulu atau lanjutkan konversi, yang ditandai di ringkasan; lihat #80 |
| R18 (O21) | Notifikasi | Jam pengiriman dan zona waktu untuk ringkasan harian email dan pengingat? | Pemilik, 2026-12-01: satu zona waktu dan satu jam bawaan yang diisi pemilik di pengaturan, dengan kemungkinan mengubah jam per jenis; lihat #81 |
| R19 (O5, bagian cadangan) | Keandalan | Bagaimana riwayat dicadangkan? | Pemilik, 2026-12-01: otomatis harian di server (di VPS dan di luar VPS) plus tombol unduh manual di app; pemulihan wajib diuji; lihat #82 |
| R20 (O5, bagian ekspor) | Keandalan | Perlukah riwayat bisa diekspor ke luar app? | Pemilik, 2026-12-01: log ke CSV dengan rentang periode, dan ringkasan tiap periode ke CSV serta bentuk yang mudah dibaca (PDF, dugaan); lihat #83 |
| R21 (O3) | Data master | Teks Other yang sering dipakai, bisakah dijadikan kategori tetap? | Pemilik, 2026-12-01: app menyarankan teks yang pernah dipakai dan menyediakan pintasan "Jadikan kategori" untuk entri berikutnya, entri lama tidak diubah, tanpa pengingat otomatis; lihat #84 |
| R22 (O4) | Pemasukan | Bagaimana gaji dicatat secara rinci? | Pemilik, 2026-12-01: manual dengan tanggal dan nominal sebenarnya, ditambah pengingat dan tombol cepat "Catat gaji" dari tanggal gajian dan perkiraan nominal di pengaturan; lihat #85 |
| R23 (O2, bagian isi) | Laporan | Laporan apa yang dibutuhkan untuk belajar dari riwayat? | Pemilik, 2026-12-01: versi pertama berisi tren per kebutuhan lintas periode, pola selisih, dan perkembangan saldo (A, C, D); pengeluaran per kategori (B) dan pola kekurangan (E) ditunda; lihat #86 |
| R24 (O2, bagian bentuk) | Laporan | Bagaimana laporan ditampilkan? | Pemilik, 2026-12-01: tabel dan grafik; pustaka grafik dependensi baru yang belum dipilih; lihat #87 |
| R25 (O1) | Tutup Bulan dan riwayat | Untuk catatan susulan, laporan acuan menurut tanggal kejadian atau periode pencatatan? | Pemilik, 2026-12-01: angka dasar menurut periode pencatatan (cocok dengan potret), sel susulan ditandai, dan tombol "tampilkan menurut tanggal kejadian"; lihat #88 |
| R26 (O2, bagian rilis) | Laporan | Modul 11 dibangun di rilis mana? | Pemilik, 2026-12-01: Rilis 3, dan notifikasi (modul 09) bergeser ke Rilis 4; lihat #89 |
## Masih Terbuka

Pertanyaan yang belum dijawab pemilik, dalam format klarifikasi. Pindahkan ke "Terjawab" setelah dijawab; jangan diubah menjadi asumsi.

| # | Modul | Pertanyaan | Mengapa penting |
| --- | --- | --- | --- |
| O2 | Laporan | Pustaka grafik apa yang dipakai untuk laporan (dependensi baru, perlu konfirmasi pemilik)? Diputuskan di awal fase laporan (Rilis 3). (Isi, bentuk, dan rilis sudah terjawab, lihat R23, R24, R26.) | Dependensi baru front-end |
| O22 | Keandalan | Detail cadangan: berapa lama salinan disimpan, di mana salinan di luar VPS, format unduhan manual, dan perlukah pemberitahuan bila cadangan otomatis gagal? Ditemukan saat menyusun [modul 10](10-akun-dan-pengaturan.md) | Cadangan yang tidak bisa dipulihkan atau gagal tanpa diketahui sama saja tidak ada cadangan |

## Asumsi (belum dikonfirmasi)

- Rumusan "Pernyataan Masalah" di [00-overview.md](00-overview.md) `(assumed, confirm)`.
- Alur review: digabung sendiri tanpa pull request `(assumed, confirm)`, lihat [git-workflow.md](../development/git-workflow.md).
- Tanggal mulai periode dibatasi 1–28, dan perubahannya berlaku mulai periode berikutnya `(assumed, confirm)`, lihat Keputusan #71 di [spesifikasi](../spec/specification.md).
- Nominal uang disimpan sebagai bilangan bulat rupiah `(assumed, confirm)`, lihat [data model](../architecture/02-data-model.md).
- Tekor per transaksi dan token tambahan tetap memakai urutan penutup otomatis tanpa dialog `(assumed, confirm)`, kecuali langkah Kantong Tabungan yang selalu memakai dialog (Keputusan #72); lihat Keputusan #68 di [spesifikasi](../spec/specification.md).
