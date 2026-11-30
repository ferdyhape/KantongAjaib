# PRD: Kantong Ajaib

> Bagian dari dokumentasi proyek, lihat [docs/INDEX.md](../INDEX.md).

Kebutuhan yang diterjemahkan dari [spesifikasi](../spec/specification.md), dipecah per modul.

**Mulai dari sini:** [00-overview.md](00-overview.md).

**Status pertanyaan terbuka:** semua pertanyaan di catatan diskusi (#1–#56) terjawab; 8 pertanyaan baru masih terbuka (O1–O5, O19–O21; O6 sampai O18 terjawab), lihat [99-open-questions-and-assumptions.md](99-open-questions-and-assumptions.md).

## Daftar Modul

Daftar modul dan lingkup rilis dikonfirmasi pemilik pada 2026-12-01 (Keputusan #74 dan #75). **Draf berkas modul sudah dibuat untuk semua modul kecuali modul 11** (menunggu review pemilik): modul 01 sampai 10. Modul 11 (laporan) ditunda, jadi namanya masih teks, bukan tautan, dan `_module.md` dipertahankan sebagai templat untuk modul itu.

| # | Berkas (rencana) | Modul | Isi | Bagian spesifikasi | Rilis |
| --- | --- | --- | --- | --- | --- |
| 00 | [00-overview.md](00-overview.md) | Ringkasan | — | — | — |
| 99 | [99-open-questions-and-assumptions.md](99-open-questions-and-assumptions.md) | Pertanyaan terbuka & asumsi | — | — | — |
| 01 | [01-data-master.md](01-data-master.md) | Data master | Kebutuhan, kategori | 4, 5 | 1 |
| 02 | [02-kantong-dan-log.md](02-kantong-dan-log.md) | Kantong dan log | Dompet Utama, kantong, saldo awal, log append-only | 3, 13 | 1 |
| 03 | [03-jatah-token-bulanan.md](03-jatah-token-bulanan.md) | Jatah token bulanan | Draf, sumber draf, baris tabungan, ubah jatah | 6 | 1 |
| 04 | [04-pencatatan-transaksi.md](04-pencatatan-transaksi.md) | Pencatatan transaksi | Token, kembalian, tekor, token tambahan, Other | 4, 7 | 1 |
| 05 | [05-penutup-kekurangan-dan-pinjaman.md](05-penutup-kekurangan-dan-pinjaman.md) | Penutup kekurangan dan pinjaman | Urutan, dialog, pinjaman tabungan | 8 | 1 |
| 06 | [06-kantong-sisa-dan-tabungan.md](06-kantong-sisa-dan-tabungan.md) | Kantong Sisa dan Tabungan | Pecahan, target, tarik, pindah | 9, 10 | 1 |
| 07 | [07-biaya-tetap.md](07-biaya-tetap.md) | Biaya tetap | Cara bayar, dana tagihan, reminder | 11 | 2 |
| 08 | [08-tutup-bulan-dan-riwayat.md](08-tutup-bulan-dan-riwayat.md) | Tutup Bulan dan riwayat | Ringkasan potret, penguncian periode | 12 | 2 |
| 09 | [09-notifikasi.md](09-notifikasi.md) | Notifikasi dan pengaturannya | Di dalam app, email, ambang | 14 | 3 |
| 10 | [10-akun-dan-pengaturan.md](10-akun-dan-pengaturan.md) | Akun dan pengaturan | Login, tanggal mulai periode, email, konfigurasi | 2, 12, 14 | 1 |
| 11 | `11-laporan.md` | Laporan | Ditunda sampai bentuk laporan diputuskan (O2) | — | ditunda |

## Struktur Setiap Berkas Modul

Ringkasan → Cerita Pengguna & Kriteria Penerimaan → Kebutuhan Fungsional → Kebutuhan Non-Fungsional → Dependensi → Pertanyaan Terbuka → Asumsi dan celah. Mulai dari `_module.md`: salin, ganti nama menjadi nama modul sebenarnya, lalu hapus `_module.md` setelah semua modul dibuat.

## Lingkup Rilis

Bertahap, tiga rilis, dikonfirmasi pemilik (Keputusan #75):

- **Rilis 1, inti uang:** modul 10, 01, 02, 03, 04, 05, 06. Pemilik bisa membagi gaji, mencatat pemakaian token, dan menutup kekurangan. Notifikasi belum ada.
- **Rilis 2:** modul 07 dan 08 (biaya tetap, Tutup Bulan dan riwayat). Harus selesai sebelum periode pertama berakhir, karena jatah baru tidak bisa dibuat sebelum periode lama ditutup (Keputusan #34).
- **Rilis 3:** modul 09 (notifikasi di dalam app dan email).
- **Ditunda:** modul 11 (laporan), sampai O2 dijawab.
