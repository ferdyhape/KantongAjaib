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
## Masih Terbuka

Pertanyaan yang belum dijawab pemilik, dalam format klarifikasi. Pindahkan ke "Terjawab" setelah dijawab; jangan diubah menjadi asumsi.

| # | Modul | Pertanyaan | Mengapa penting |
| --- | --- | --- | --- |
| O1 | Tutup Bulan dan riwayat | Untuk catatan susulan (Keputusan #54), laporan acuan utama berdasarkan tanggal kejadian atau bulan pencatatan? Contoh: makan 30 Desember dicatat 3 Januari; masuk laporan Desember atau Januari? | Menentukan angka laporan per bulan dan perbandingan antar bulan |
| O2 | Laporan | Laporan dan visualisasi apa yang dibutuhkan untuk belajar dari riwayat (tren per kebutuhan, per kategori, perbandingan antar bulan)? | Riwayat adalah fungsi pokok; bentuk laporan menentukan data apa yang harus disimpan |
| O3 | Data master | Teks bebas di kategori Other yang sering dipakai, bisakah dijadikan kategori tetap? | Memengaruhi struktur kategori dan laporan per kategori |
| O4 | Pemasukan | Bagaimana gaji dicatat (tanggal, apakah bisa ada beberapa kali pemasukan dalam sebulan, bonus)? | Menentukan alur masuknya uang ke Dompet Utama |
| O5 | Keandalan | Bagaimana ekspor atau cadangan data riwayat dilakukan, dan seberapa sering? | Riwayat tidak boleh hilang; berpengaruh ke arsitektur dan operasional |
| O19 | Biaya tetap | Bagaimana tanggal jatuh tempo dipasangkan dengan periode? Contoh: tanggal mulai periode 25 dan kos jatuh tempo tanggal 5; periode 25 Januari sampai 24 Februari memuat 5 Februari, jadi tagihan itu masuk periode ini. Usulan: tagihan jatuh pada tanggal kalender yang berada di dalam periode berjalan `(assumed, confirm)`. Ditemukan saat menyusun [modul 07](07-biaya-tetap.md) | Menentukan tagihan mana yang belum dibayar di dana tagihan dan pengingat jatuh tempo |
| O20 | Biaya tetap dan Tutup Bulan | Biaya tetap yang dibayar lewat token tetapi belum dibayar saat Tutup Bulan: sisa tokennya dikonversi ke Kantong Sisa sebagai hasil hemat (#6)? Contoh: jatah 1 token Listrik 250.000 belum dipakai. Opsi: (a) ditandai dan Tutup Bulan memperingatkan sebelum menyetujui; (b) dikecualikan dari konversi sampai dibayar; (c) tetap dikonversi. Ditemukan saat menyusun [modul 07](07-biaya-tetap.md) dan [modul 08](08-tutup-bulan-dan-riwayat.md) | Mencegah hasil hemat terhitung palsu padahal tagihan belum dibayar |
| O21 | Notifikasi | Jam pengiriman dan zona waktu untuk ringkasan harian email dan pengingat (H-3, H-0)? Opsi: jam tetap dalam zona waktu yang diisi pemilik, atau diatur per jenis, atau mengikuti jam server. Ditemukan saat menyusun [modul 09](09-notifikasi.md) | Menentukan kapan pengingat berguna dan mencegah H-3 dan H-0 bergeser sehari |

## Asumsi (belum dikonfirmasi)

- Rumusan "Pernyataan Masalah" di [00-overview.md](00-overview.md) `(assumed, confirm)`.
- Alur review: digabung sendiri tanpa pull request `(assumed, confirm)`, lihat [git-workflow.md](../development/git-workflow.md).
- Tanggal mulai periode dibatasi 1–28, dan perubahannya berlaku mulai periode berikutnya `(assumed, confirm)`, lihat Keputusan #71 di [spesifikasi](../spec/specification.md).
- Nominal uang disimpan sebagai bilangan bulat rupiah `(assumed, confirm)`, lihat [data model](../architecture/02-data-model.md).
- Tekor per transaksi dan token tambahan tetap memakai urutan penutup otomatis tanpa dialog `(assumed, confirm)`, kecuali langkah Kantong Tabungan yang selalu memakai dialog (Keputusan #72); lihat Keputusan #68 di [spesifikasi](../spec/specification.md).
