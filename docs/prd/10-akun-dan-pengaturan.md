# PRD: Akun dan Pengaturan

**Status:** Draft (menunggu review pemilik) · **Sumber:** Spesifikasi bagian 2, 12, 14 · **Rilis:** 1 · Lihat [00-overview.md](00-overview.md)

## 1. Ringkasan

**Pernyataan Masalah:** App menyimpan data keuangan pribadi, sehingga hanya pemilik yang boleh masuk, dan beberapa pengaturan (tanggal mulai periode, email, ambang) dipakai banyak modul tetapi belum punya rumah.
**Solusi yang Diusulkan:** Satu akun pemilik dengan login, dan satu halaman pengaturan yang menyimpan konfigurasi pengguna di database.
**Jejak metrik keberhasilan:** belum ada metrik yang didefinisikan.

## 2. Cerita Pengguna & Kriteria Penerimaan

**US1 — Masuk ke app**
Sebagai pemilik uang (satu jenis pengguna, tanpa peran), saya ingin masuk dengan akun saya, agar data keuangan saya tidak bisa dibuka orang lain.

- [ ] Hanya ada satu akun pada tahap awal (resolved 2026-12-01, #51).
- [ ] Setiap data yang dibuat memiliki pemilik (akun) sejak awal, agar bisa diperluas ke multiuser (#51).
- [ ] Tanpa login, tidak ada data yang bisa dibaca maupun diubah lewat API.
- [ ] Metode login dan pemulihan akun: lihat pertanyaan terbuka O16.

**US2 — Menentukan tanggal mulai periode**
Sebagai pemilik uang, saya ingin menentukan tanggal mulai periode, agar "bulan" mengikuti siklus gajian saya.

- [ ] Nilai bawaan tanggal 1 (resolved 2026-12-01, #71).
- [ ] Periode berjalan dari tanggal mulai sampai sehari sebelum tanggal yang sama bulan berikutnya (#71). Contoh: tanggal mulai 25, periode 25 Januari sampai 24 Februari.
- [ ] Tanggal mulai dibatasi 1–28 `(assumed, confirm)`.
- [ ] Perubahan tanggal mulai berlaku mulai periode berikutnya; periode yang berjalan dan yang sudah ditutup tidak berubah `(assumed, confirm)`.

**US3 — Menentukan alamat email tujuan notifikasi**
Sebagai pemilik uang, saya ingin menyimpan alamat email tujuan, agar notifikasi email dikirim ke alamat yang benar.

- [ ] Alamat email tersimpan di database sebagai konfigurasi pengguna (#22, #24).
- [ ] Alamat tidak dipakai sampai modul 09 (Rilis 3) tersedia, tetapi bisa diisi sejak Rilis 1.

**US4 — Menentukan ambang saran Kantong Sisa**
Sebagai pemilik uang, saya ingin mengisi nominal ambang Kantong Sisa, agar saya diingatkan bila hasil hemat menumpuk.

- [ ] Ambang berupa nominal tetap yang diisi pemilik (resolved 2026-12-01, #37).
- [ ] Bila ambang belum diisi, saran tidak aktif (#50).
- [ ] Nilainya disimpan sejak Rilis 1; saran sendiri baru tampil di Tutup Bulan (Rilis 2) dan lewat notifikasi (Rilis 3).

## 3. Kebutuhan Fungsional

**Wajib (P0):** login satu akun; pengaturan tanggal mulai periode; pengaturan alamat email; setiap data berpemilik.
**Sebaiknya (P1):** ambang saran Kantong Sisa; tempat pengaturan angka bawaan ambang notifikasi (#48) dan preferensi notifikasi, diisi di Rilis 3.

## 4. Kebutuhan Non-Fungsional

- **Rahasia:** kredensial SMTP dan rahasia lain hanya di konfigurasi server (environment), tidak di repo dan tidak di database (#24, batasan keras 9 di AGENTS.md).
- **Online-first:** mengubah pengaturan butuh koneksi (#58).
- **Aturan di server:** pemeriksaan batas nilai (mis. tanggal mulai 1–28) dilakukan di server, bukan hanya di SPA (batasan keras 1).

## 5. Dependensi

- Bergantung pada: Fase 0 (setup).
- Dipakai oleh: modul 02 dan 08 (periode), 09 (email, preferensi, ambang), 06 (ambang Kantong Sisa).

## 6. Pertanyaan Terbuka

- **O16:** metode login dan pemulihan akun belum dibahas. Contoh: email dan kata sandi, apakah ada lupa kata sandi lewat email, bagaimana akun pertama dibuat (lewat perintah di server atau halaman pendaftaran satu kali)? Opsi: (a) email + kata sandi, akun pertama dibuat lewat perintah di server, pemulihan lewat perintah di server; (b) halaman pendaftaran satu kali yang menutup diri setelah akun pertama; (c) lainnya. Dampak: menentukan layar login dan keamanan akses.

## Asumsi dan celah

- Sesi cookie Laravel untuk login `(assumed, confirm)` (ADR-001).
- Tanggal mulai periode 1–28 dan perubahan berlaku periode berikutnya `(assumed, confirm)` (#71).
