# PRD: Kantong Ajaib

> Bagian dari dokumentasi proyek, lihat [docs/INDEX.md](../INDEX.md).

Kebutuhan yang diterjemahkan dari [spesifikasi](../spec/specification.md), dipecah per modul.

**Mulai dari sini:** [00-overview.md](00-overview.md).

**Status pertanyaan terbuka:** semua pertanyaan di catatan diskusi (#1–#56) terjawab; 6 pertanyaan baru masih terbuka (O1–O6; O7 sampai O15 terjawab), lihat [99-open-questions-and-assumptions.md](99-open-questions-and-assumptions.md).

## Daftar Modul

| # | Berkas | Modul | Bagian spesifikasi sumber |
| --- | --- | --- | --- |
| 00 | [00-overview.md](00-overview.md) | Ringkasan | — |
| 99 | [99-open-questions-and-assumptions.md](99-open-questions-and-assumptions.md) | Pertanyaan terbuka & asumsi | — |

**Usulan modul (belum dikonfirmasi pemilik, berkas modulnya belum dibuat `(assumed, confirm)`):**

| # | Modul usulan | Bagian spesifikasi sumber |
| --- | --- | --- |
| 01 | Data master (kebutuhan, kategori) | 4, 5 |
| 02 | Kantong dan log perpindahan dana | 3, 13 |
| 03 | Jatah token bulanan | 6 |
| 04 | Pencatatan transaksi (token, kembalian, tekor, token tambahan, Other) | 4, 7 |
| 05 | Penutup kekurangan dan pinjaman dari tabungan | 8 |
| 06 | Kantong Sisa dan Kantong Tabungan | 9, 10 |
| 07 | Biaya tetap | 11 |
| 08 | Tutup Bulan dan riwayat | 12 |
| 09 | Notifikasi dan pengaturan | 14 |

Berkas modul dibuat setelah pemilik mengonfirmasi daftar dan urutannya, satu per satu dari `_module.md`.

## Struktur Setiap Berkas Modul

Ringkasan → Cerita Pengguna & Kriteria Penerimaan → Kebutuhan Fungsional → Kebutuhan Non-Fungsional → Dependensi → Pertanyaan Terbuka → Asumsi dan celah. Mulai dari `_module.md`: salin, ganti nama menjadi nama modul sebenarnya, lalu hapus `_module.md`.

## Lingkup Rilis

<!-- FILL: satu rilis atau bertahap; siapa yang mengonfirmasi. -->
