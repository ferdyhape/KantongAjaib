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
- [ ] Login dengan email dan kata sandi (resolved 2026-12-01, #76).
- [ ] Pendaftaran tersedia di app (#174, menggantikan aturan awal #76 "tanpa halaman pendaftaran"). Pendaftar wajib memverifikasi email dengan kode OTP 6 digit sebelum masuk.
- [ ] Setelah daftar, pengguna belum login dan diarahkan ke layar kode; masuk ke app hanya setelah kode benar (#174).
- [ ] Kode berlaku 10 menit, maksimal 5 kali salah, kirim ulang dengan jeda 60 detik (#174, keputusan saya, bisa diubah).
- [ ] Login akun yang belum terverifikasi mengirim kode baru dan mengarahkan ke layar kode. Mendaftar dengan email akun yang belum terverifikasi menimpa akun kosong itu (#174).
- [ ] Akun yang ada sebelum fitur ini ditandai terverifikasi otomatis (#174).
- [ ] Lupa kata sandi dipulihkan lewat email (pengaturan ulang kata sandi); pengaturan ulang yang berhasil juga menandai email terverifikasi (#174).
- [ ] Pengiriman kode butuh kredensial SMTP (`MAIL_*`) di `.env` server; tanpa itu pendaftar baru tidak menerima kode.
- [ ] Kata sandi disimpan dalam bentuk hash, tidak pernah dalam teks asli `(assumed, confirm: praktik standar, belum dinyatakan pemilik)`.

**US2 — Menentukan tanggal mulai periode**
Sebagai pemilik uang, saya ingin menentukan tanggal mulai periode, agar "bulan" mengikuti siklus gajian saya.

- [ ] Nilai bawaan tanggal 1 (resolved 2026-12-01, #71).
- [ ] Periode berjalan dari tanggal mulai sampai sehari sebelum tanggal yang sama bulan berikutnya (#71). Contoh: tanggal mulai 25, periode 25 Januari sampai 24 Februari.
- [ ] Tanggal mulai dibatasi 1–28 `(assumed, confirm)`.
- [ ] Perubahan tanggal mulai berlaku mulai periode berikutnya; periode yang berjalan dan yang sudah ditutup tidak berubah `(assumed, confirm)`.

**US3 — Menentukan alamat email tujuan notifikasi**
Sebagai pemilik uang, saya ingin menyimpan alamat email tujuan, agar notifikasi email dikirim ke alamat yang benar.

- [ ] Alamat email tersimpan di database sebagai konfigurasi pengguna (#22, #24).
- [ ] Alamat tidak dipakai sampai modul 09 (Rilis 4) tersedia, tetapi bisa diisi sejak Rilis 1.

**US4 — Menentukan ambang saran Kantong Sisa**
Sebagai pemilik uang, saya ingin mengisi nominal ambang Kantong Sisa, agar saya diingatkan bila hasil hemat menumpuk.

- [ ] Ambang berupa nominal tetap yang diisi pemilik (resolved 2026-12-01, #37).
- [ ] Bila ambang belum diisi, saran tidak aktif (#50).
- [ ] Nilainya disimpan sejak Rilis 1; saran sendiri baru tampil di Tutup Bulan (Rilis 2) dan lewat notifikasi (Rilis 4).

**US5 — Menentukan zona waktu dan jam pengiriman**
Sebagai pemilik uang, saya ingin menentukan zona waktu dan jam pengiriman, agar pengingat tiba pada waktu yang berguna dan tidak bergeser sehari.

- [ ] Pemilik mengisi satu zona waktu dan satu jam pengiriman bawaan; tidak ada nilai bawaan zona waktu (resolved 2026-12-01, #81).
- [ ] Jam untuk jenis notifikasi tertentu boleh diubah dari jam bawaan (diatur di pengaturan notifikasi, modul 09) (#81).
- [ ] Zona waktu juga menentukan batas hari untuk H-3 dan H-0, reminder "sekali per hari", dan tanggal periode `(assumed, confirm)`.
- [ ] Nilainya disimpan sejak Rilis 1 dan dipakai penuh di Rilis 4.

**US6 — Mengunduh cadangan**
Sebagai pemilik uang, saya ingin mengunduh seluruh data kapan pun, agar riwayat saya aman walau server bermasalah.

- [ ] Ada tombol "Unduh cadangan" di pengaturan yang memberi seluruh data pemilik (resolved 2026-12-01, #82).
- [ ] Cadangan otomatis harian di server (di VPS dan di luar VPS) adalah bagian setup server, bukan fitur layar (#82).
- [ ] Pemulihan dari cadangan diuji sebelum app dipakai untuk data nyata (#82).
- [ ] Cadangan (Keputusan #90): simpan 30 hari; salinan di luar VPS ke Google Drive atau Dropbox; unduhan manual berformat .sql.gz dan ZIP CSV per tabel; email ke pemilik bila cadangan otomatis gagal.

**US7 — Menyimpan tanggal gajian dan perkiraan nominal**
Sebagai pemilik uang, saya ingin app mengingatkan saya mencatat gaji, agar riwayat pemasukan lengkap tanpa pencatatan otomatis.

- [ ] Pemilik boleh mengisi tanggal gajian dan perkiraan nominal gaji (opsional) di pengaturan (resolved 2026-12-01, #85).
- [ ] Nilai disimpan sejak Rilis 1; pengingat dan tombol cepat "Catat gaji" tampil lewat notifikasi di Rilis 4 (modul 09).
- [ ] Tombol cepat membuka form pencatatan gaji berisi perkiraan nominal yang bisa diubah; pencatatan tetap manual (#85).

## 3. Kebutuhan Fungsional

**Wajib (P0):** login satu akun; pengaturan tanggal mulai periode; pengaturan alamat email; setiap data berpemilik; tombol unduh cadangan.
**Sebaiknya (P1):** ambang saran Kantong Sisa; pecahan pinjaman bawaan (#78); zona waktu dan jam pengiriman bawaan (#81); tanggal gajian dan perkiraan nominal gaji (#85); tempat pengaturan angka bawaan ambang notifikasi (#48) dan preferensi notifikasi, diisi di Rilis 4.

## 4. Kebutuhan Non-Fungsional

- **Rahasia:** kredensial SMTP dan rahasia lain hanya di konfigurasi server (environment), tidak di repo dan tidak di database (#24, batasan keras 9 di AGENTS.md).
- **Online-first:** mengubah pengaturan butuh koneksi (#58).
- **Aturan di server:** pemeriksaan batas nilai (mis. tanggal mulai 1–28) dilakukan di server, bukan hanya di SPA (batasan keras 1).

## 5. Dependensi

- Bergantung pada: Fase 0 (setup).
- Dipakai oleh: modul 02 dan 08 (periode), 09 (email, preferensi, ambang), 06 (ambang Kantong Sisa).

## 6. Pertanyaan Terbuka

- Tidak ada pertanyaan terbuka yang tersisa untuk modul ini (O16 terjawab, Keputusan #76).

## Asumsi dan celah

- Sesi cookie Laravel untuk login `(assumed, confirm)` (ADR-001).
- Tanggal mulai periode 1–28 dan perubahan berlaku periode berikutnya `(assumed, confirm)` (#71).
