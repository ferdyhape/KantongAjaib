# PRD: Kantong Ajaib — Ringkasan

**Status:** Draft · **Sumber:** [Spesifikasi](../spec/specification.md) · **Reviewer (bila ada):** pemilik sendiri (tanpa pihak luar)
**Lingkup rilis (bila ada):** bertahap, tiga rilis (inti uang; biaya tetap dan Tutup Bulan; notifikasi), dikonfirmasi pemilik 2026-12-01. Lihat [README](README.md) dan Keputusan #75.

> Bagian yang tidak berlaku ditandai `Tidak berlaku — diputuskan YYYY-MM-DD oleh <siapa>`. Jangan mengisi dari tebakan.

## 1. Ringkasan

**Pernyataan Masalah:** Pemilik ingin mengendalikan pengeluaran bulanan dari satu gaji dan belajar dari riwayat pengelolaannya, tetapi belum punya cara pencatatan yang membatasi pengeluaran per kebutuhan dan menyimpan jejak lengkap setiap perpindahan uang `(assumed, confirm: rumusan ini kusimpulkan dari diskusi, belum diucapkan pemilik sebagai pernyataan masalah)`.

**Solusi yang Diusulkan:** App web (SPA + PWA) yang membagi gaji menjadi token bernilai tetap per kebutuhan, mencatat selisih sebagai kembalian atau tekor, memindahkan uang antar kantong dengan log yang tidak bisa diubah, dan menutup tiap bulan dengan ringkasan yang tersimpan. Lihat [Spesifikasi](../spec/specification.md) bagian 1.

**Metrik Keberhasilan:** belum didefinisikan. Fungsi pokok yang dinyatakan pemilik: app dipakai untuk melihat riwayat dan belajar dari pengelolaan uang sendiri (Keputusan #52). Tidak ada baseline (not baselined).

## 2. Konteks & Latar Belakang

- **Sumber kebutuhan:** diskusi brainstorming antara pemilik dan asisten AI pada 2026-11-29 s.d. 2026-12-01, tercatat di [catatan diskusi](../catatan-diskusi.md).
- **Tujuan sekunder:** pemilik ingin belajar React dan TypeScript lewat proyek ini (Keputusan #60).
- Alasan waktu dan keselarasan strategis: tidak disebutkan pemilik.

## 3. Aktor

Satu jenis pengguna: pemilik uang itu sendiri (Keputusan #51). Satu akun pada tahap awal, desain siap diperluas ke multiuser.

## 4. Lingkup

**Dalam lingkup (daftar modul dikonfirmasi pemilik, lihat [README](README.md)):** data master kebutuhan dan kategori; kantong dan log perpindahan dana; jatah token bulanan; pencatatan transaksi (token, kembalian, tekor, token tambahan, Other); penutup kekurangan dan pinjaman dari tabungan; Kantong Sisa dan Kantong Tabungan; biaya tetap; Tutup Bulan dan riwayat; notifikasi (di dalam app dan email) dan pengaturannya; akun dan pengaturan (login, tanggal mulai periode, email, konfigurasi).

**Di luar lingkup (yang sudah dinyatakan):**
- Push notifikasi ke perangkat (Keputusan #64).
- Kerja offline penuh; tahap awal online-first (Keputusan #58).
- Multiuser aktif; hanya disiapkan di desain data (Keputusan #51).

**Belum ditempatkan di rilis:** modul laporan; isi versi pertama sudah diputuskan (tren per kebutuhan, pola selisih, perkembangan saldo; Keputusan #86), bentuk tampilan dan rilisnya belum (O2).

**Belum diputuskan:** jenis laporan dan visualisasi untuk belajar dari riwayat, ekspor dan cadangan data. Lihat [pertanyaan terbuka](99-open-questions-and-assumptions.md).

## 5. Asumsi Lingkungan

- Platform: web responsif yang nyaman dibuka dari HP, dan bisa dipasang di layar HP (PWA) (Keputusan #51).
- Koneksi: online-first; data dibaca dari cache saat koneksi buruk, mencatat butuh koneksi (Keputusan #58).
- Perangkat dan sistem operasi spesifik: belum disebutkan pemilik.
