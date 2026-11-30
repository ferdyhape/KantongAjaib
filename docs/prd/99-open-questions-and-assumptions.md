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
| O6 | Modul | Apakah daftar dan urutan modul usulan di [README](README.md) sudah sesuai, dan apakah rilis tunggal atau bertahap? | Menentukan berkas modul PRD dan fase di roadmap |

## Asumsi (belum dikonfirmasi)

- Rumusan "Pernyataan Masalah" di [00-overview.md](00-overview.md) `(assumed, confirm)`.
- Alur review: digabung sendiri tanpa pull request `(assumed, confirm)`, lihat [git-workflow.md](../development/git-workflow.md).
- Nominal uang disimpan sebagai bilangan bulat rupiah `(assumed, confirm)`, lihat [data model](../architecture/02-data-model.md).
