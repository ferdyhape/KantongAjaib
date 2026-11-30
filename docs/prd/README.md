# PRD: Kantong Ajaib

> Bagian dari dokumentasi proyek, lihat [docs/INDEX.md](../INDEX.md).

Kebutuhan yang diterjemahkan dari [spesifikasi](../spec/specification.md), dipecah per modul.

**Mulai dari sini:** [00-overview.md](00-overview.md).

**Status pertanyaan terbuka:** semua pertanyaan di catatan diskusi (#1–#56) terjawab; 2 pertanyaan baru masih terbuka (O2, O22; O1 dan O3 sampai O21 terjawab), lihat [99-open-questions-and-assumptions.md](99-open-questions-and-assumptions.md).

## Daftar Modul

Daftar modul dan lingkup rilis dikonfirmasi pemilik pada 2026-12-01 (Keputusan #74 dan #75). **Draf berkas semua modul sudah dibuat** (menunggu review pemilik): modul 01 sampai 11. Modul 11 (laporan) sudah punya isi versi pertama (Keputusan #86) dan ditempatkan di Rilis 3 (Keputusan #89).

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
| 09 | [09-notifikasi.md](09-notifikasi.md) | Notifikasi dan pengaturannya | Di dalam app, email, ambang | 14 | 4 |
| 10 | [10-akun-dan-pengaturan.md](10-akun-dan-pengaturan.md) | Akun dan pengaturan | Login, tanggal mulai periode, email, konfigurasi | 2, 12, 14 | 1 |
| 11 | [11-laporan.md](11-laporan.md) | Laporan | Tren per kebutuhan, pola selisih, perkembangan saldo (versi pertama) | 12 | 3 |

## Struktur Setiap Berkas Modul

Ringkasan → Cerita Pengguna & Kriteria Penerimaan → Kebutuhan Fungsional → Kebutuhan Non-Fungsional → Dependensi → Pertanyaan Terbuka → Asumsi dan celah. Semua berkas modul dibuat dari templat modul; templat `_module.md` sudah dihapus setelah modul terakhir dibuat. Untuk modul baru, salin struktur dari salah satu berkas modul yang ada.

## Lingkup Rilis

Bertahap, empat rilis, dikonfirmasi pemilik (Keputusan #75, diubah oleh #89):

- **Rilis 1, inti uang:** modul 10, 01, 02, 03, 04, 05, 06. Pemilik bisa membagi gaji, mencatat pemakaian token, dan menutup kekurangan. Notifikasi belum ada.
- **Rilis 2:** modul 07 dan 08 (biaya tetap, Tutup Bulan dan riwayat). Harus selesai sebelum periode pertama berakhir, karena jatah baru tidak bisa dibuat sebelum periode lama ditutup (Keputusan #34).
- **Rilis 3:** modul 11 (laporan: tren per kebutuhan, pola selisih, perkembangan saldo; tabel dan grafik). Butuh beberapa periode data agar tren terlihat; dibangun sesudah Rilis 2, sehingga potret ringkasan tersedia (Keputusan #86, #89).
- **Rilis 4:** modul 09 (notifikasi di dalam app dan email). Sebelum Rilis 4, pengingat hanya berupa penanda di layar (Keputusan #89).
