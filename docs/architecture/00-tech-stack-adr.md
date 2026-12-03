# ADR-001: Keputusan Teknologi — Kantong Ajaib

**Status:** Sebagian diputuskan (tertunda: hosting detail, pustaka PDF)  ·  **Tanggal:** 2026-12-01  ·  **Diputuskan oleh:** pemilik

## Konteks

Kantong Ajaib mengurusi perpindahan uang dan riwayat yang tidak boleh keliru, dikerjakan sendirian oleh pemilik dibantu Claude Code dan Copilot. Pemilik kuat di Laravel, belum menguasai keluarga JavaScript, dan ingin belajar React dan TypeScript lewat proyek ini (Keputusan #60). Pemilik meminta teknologi yang ringan dengan setup mudah, dan SPA penuh yang mulus. MySQL sudah terpasang di mesin lokal dan VPS pemilik.

Batasan dari pemilik (bukan pilihan):

- Backend **Laravel** sebagai API, database **MySQL**, front-end **React + TypeScript** sebagai SPA penuh dan PWA, **online-first**.
- Satu repo (`backend/` dan `frontend/`), satu server.
- Seluruh aturan bisnis berada di server; SPA hanya menampilkan dan mengirim niat pengguna.
- Notifikasi lewat email SMTP dan di dalam app; tidak ada push (Keputusan #22, #64).
- Satu akun dulu, desain siap multiuser (Keputusan #51).

## Keputusan

**Opsi terpilih:** Aplikasi Laravel (API) + database MySQL, melayani SPA React + TypeScript yang disajikan dari server yang sama.

- Pemasangan ringan: satu server menyajikan hasil build SPA dan API di `/api`.
- Aturan kantong, urutan penutup kekurangan, Tutup Bulan, dan penguncian bulan hanya diterapkan di server dalam transaksi database atomik.
- PWA online-first: kerangka SPA dan data baca di-cache; pencatatan butuh koneksi. Kerja offline penuh di luar lingkup awal (Keputusan #58).
- Penjadwal dan email dijalankan oleh Laravel di server (penjadwal bawaan dan surel SMTP).

## Opsi yang Dipertimbangkan

Semua penilaian ini `[hunch]`, tanpa pengukuran.

- **Database berkas tertanam vs database server (MySQL).** Berkas tertanam paling mudah dipasang, tetapi kurang siap untuk penulisan bersamaan (penjadwal dan permintaan web) dan multiuser. Dipilih MySQL karena sudah terpasang, familiar bagi pemilik, tipe data lebih ketat, dan siap multiuser.
- **Cara menyajikan tampilan.** Blade + Alpine.js, Livewire, Inertia + React, dan SPA penuh. Pemilik pernah merasakan Inertia kurang mulus dan ingin SPA penuh, jadi dipilih SPA React + TypeScript.
- **Backend Node + TypeScript vs Laravel.** Node memberi satu bahasa di seluruh app, tetapi fondasi (penjadwal, email, migrasi, login) harus dirakit sendiri dan bagian paling berisiko (aturan uang) ditulis di bahasa yang belum dikuasai pemilik. Dipilih Laravel agar belajar terkonsentrasi di tampilan, tempat kesalahan murah.
- **Dua repo terpisah dan dua deploy:** lebih berat tanpa manfaat bagi satu pengguna; tidak dipilih.

## Pustaka / Dependensi

Dimandatkan atau dikonfirmasi pemilik: Laravel, MySQL, React, TypeScript.

Dikonfirmasi (#94): Vite sebagai alat build front-end, pustaka pengambilan data dengan cache di sisi klien untuk pembaruan optimistik, autentikasi sesi cookie Laravel (Sanctum), plugin PWA untuk Vite.

Dikonfirmasi pemilik 2026-12-01 (Keputusan #94): Laravel 13 di PHP 8.3, Composer 2.8, Node 22, MySQL 8.0; front-end Vite + React 19 + TypeScript, TanStack Query, React Router, vite-plugin-pwa; autentikasi Sanctum sesi cookie; alat uji Pest (backend) dan Vitest + React Testing Library (front-end). Versi persis tercatat di composer.lock dan package-lock.json.

Pustaka grafik untuk laporan (modul 11, Keputusan #87, #91): Chart.js dengan react-chartjs-2 (dipasang di Rilis 3).

## Konsekuensi & Butir Tindakan

- Dua rantai alat kerja (PHP/Composer dan JavaScript/npm). Alur build dan uji harus didokumentasikan di [codebase-map.md](../development/codebase-map.md) setelah ada kode.
- Kontrak API antara SPA dan server harus dijaga; validasi input di dua tempat (SPA untuk kenyamanan, server untuk keamanan).
- Penjadwal perlu dijalankan sebagai layanan di server dan hidup lagi otomatis bila mati.
- **Cadangan** (Keputusan #82): cadangan otomatis harian di server (di VPS dan di luar VPS) plus tombol unduh cadangan manual di app; pemulihan wajib diuji sebelum data nyata dipakai. Detail (Keputusan #90): simpan 30 hari; salinan di luar VPS ke Google Drive atau Dropbox (dipilih di Fase 0); unduhan manual berformat .sql.gz dan ZIP CSV per tabel; email ke pemilik bila cadangan otomatis gagal.
- **Ekspor** (Keputusan #83): log ke CSV, ringkasan periode ke CSV dan ke bentuk yang mudah dibaca (PDF `(assumed, confirm)`). Pustaka pembuat PDF ditunda sampai fase ekspor (Keputusan #94).
- Alat uji: Pest (backend, `php artisan test`) dan Vitest (front-end, `npm test`) (Keputusan #94).
- Kredensial SMTP dan rahasia lain disimpan di konfigurasi server (environment), tidak di repo dan tidak di database (Keputusan #24).
- Login email dan kata sandi; pendaftaran di app dengan verifikasi email OTP dan pemulihan lewat email (Keputusan #76 diubah oleh revision log #174); `account:create` tetap ada sebagai cadangan. Perintah pembuatan akun harus didokumentasikan di [codebase-map.md](../development/codebase-map.md) setelah ada kode.
