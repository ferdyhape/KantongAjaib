# Pertanyaan Terbuka & Asumsi

## Terjawab

| # | Modul | Pertanyaan | Keputusan (siapa, tanggal) |
| --- | --- | --- | --- |
| R1 | Seluruh app | Semua pertanyaan di [catatan diskusi](../catatan-diskusi.md) (kantong, jenis transaksi, jatah, penutup kekurangan, Tutup Bulan, notifikasi, riwayat) | Pemilik, 2026-11-29 s.d. 2026-12-01; lihat Riwayat Keputusan #1–#56 di [spesifikasi](../spec/specification.md) |
| R2 | Seluruh app | Stack, bentuk app, version control, paket dokumen | Pemilik, 2026-12-01; lihat #57–#64 dan [ADR-001](../architecture/00-tech-stack-adr.md) |

## Masih Terbuka

Pertanyaan yang belum dijawab pemilik, dalam format klarifikasi. Pindahkan ke "Terjawab" setelah dijawab; jangan diubah menjadi asumsi.

| # | Modul | Pertanyaan | Mengapa penting |
| --- | --- | --- | --- |
| O1 | Tutup Bulan dan riwayat | Untuk catatan susulan (Keputusan #54), laporan acuan utama berdasarkan tanggal kejadian atau bulan pencatatan? Contoh: makan 30 Desember dicatat 3 Januari; masuk laporan Desember atau Januari? | Menentukan angka laporan per bulan dan perbandingan antar bulan |
| O2 | Laporan | Laporan dan visualisasi apa yang dibutuhkan untuk belajar dari riwayat (tren per kebutuhan, per kategori, perbandingan antar bulan)? | Riwayat adalah fungsi pokok; bentuk laporan menentukan data apa yang harus disimpan |
| O3 | Data master | Teks bebas di kategori Other yang sering dipakai, bisakah dijadikan kategori tetap? | Memengaruhi struktur kategori dan laporan per kategori |
| O4 | Pemasukan | Bagaimana gaji dicatat (tanggal, apakah bisa ada beberapa kali pemasukan dalam sebulan, bonus)? | Menentukan alur masuknya uang ke Dompet Utama |
| O5 | Keandalan | Bagaimana ekspor atau cadangan data riwayat dilakukan, dan seberapa sering? | Riwayat tidak boleh hilang; berpengaruh ke arsitektur dan operasional |
| O7 | Penutup kekurangan | Bila Kantong Tekor hanya cukup sebagian dari kebutuhan, apakah sisa kebutuhan diambil dari kantong berikutnya (dipecah) atau seluruhnya dari kantong berikutnya? Contoh: tekor 4k, Kantong Tekor sisa 1k; apakah 1k dari Kantong Tekor dan 3k dari Kantong Sisa? `(assumed, confirm: dipecah)` | Menentukan hasil di log dan saldo tiap kantong; ditemukan saat menggambar [diagram alur](../architecture/03-flow-diagrams.md) |
| O8 | Kantong | Bolehkah memindahkan uang dari Dompet Utama langsung ke Kantong Tabungan di tengah bulan (menabung dari gaji)? Contoh: gaji 3.000.000 masuk, pemilik ingin langsung menabung 200.000 ke Dana Darurat. Saat ini hanya ada jalur dari Kantong Sisa (#10) dan saat Tutup Bulan (#35) | Menabung adalah kebutuhan umum; tanpa jalur ini pemilik terpaksa memakai jalan memutar. Ditemukan di [simulasi](../spec/simulasi-satu-bulan.md) |
| O9 | Awal pemakaian | Bagaimana uang yang sudah ada sebelum memakai app dicatat? Contoh: tabungan 500.000 yang sudah ada di rekening: masuk ke kantong mana, dan jenis transaksinya apa (Masuk lewat Other, atau saldo awal khusus)? | Menentukan saldo awal dan apakah total pemasukan di ringkasan bulan pertama ikut membesar |
| O10 | Biaya tetap dan Other | Bila pengeluaran langsung (biaya tetap atau Other Keluar) lebih besar dari saldo Dompet Utama, apa yang terjadi? Contoh: listrik 250.000, Dompet Utama 100.000. Ditolak, atau memakai urutan penutup (Kantong Tekor, Kantong Sisa, lalu pinjaman tabungan)? | Aturan di #18 hanya mencakup tekor dan token habis; kasus ini tidak terdefinisi |
| O11 | Penutup kekurangan | Dompet Utama dipakai menutup tekor sebelum biaya tetap langsung jatuh tempo. Contoh: tekor menguras Dompet Utama dari 350.000 menjadi 72.000, lalu listrik 250.000 jatuh tempo. Perlukah dana untuk biaya tetap langsung dicadangkan (mis. kantong atau penanda) agar tidak termakan tekor? | Biaya tetap bisa tidak terbayar karena tekor kecil yang terus menumpuk |
| O12 | Periode | "Bulan" itu bulan kalender atau siklus gaji? Dan bila gaji bulan depan dicatat sebelum bulan ini ditutup, gaji itu masuk bulan mana, dan apakah sisa Dompet Utama saat Tutup Bulan ikut menghitungnya? | Menentukan batas periode, potret ringkasan, dan penguncian bulan |
| O13 | Pinjaman tabungan | Sebelum meminjam dari Kantong Tabungan, apakah app perlu menyarankan mengurangi jatah token kebutuhan lain yang masih bersisa? Contoh: kantong Makan masih 60.000 (3 token) saat pinjaman 53.000 terjadi | Pinjaman bisa dihindari; #32 mengizinkan mengurangi jatah tetapi tidak ada saran otomatis |
| O14 | Kantong Tabungan | Saat ada pinjaman, saldo tabungan ditampilkan 447.000 dengan catatan pinjaman 53.000, atau 500.000 dengan minus 53.000? | #19 dan #42 menyebut "tercatat minus"; tampilan memengaruhi cara membaca tabungan |
| O6 | Modul | Apakah daftar dan urutan modul usulan di [README](README.md) sudah sesuai, dan apakah rilis tunggal atau bertahap? | Menentukan berkas modul PRD dan fase di roadmap |

## Asumsi (belum dikonfirmasi)

- Rumusan "Pernyataan Masalah" di [00-overview.md](00-overview.md) `(assumed, confirm)`.
- Alur review: digabung sendiri tanpa pull request `(assumed, confirm)`, lihat [git-workflow.md](../development/git-workflow.md).
- Nominal uang disimpan sebagai bilangan bulat rupiah `(assumed, confirm)`, lihat [data model](../architecture/02-data-model.md).
