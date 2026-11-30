# PRD: Notifikasi dan Pengaturannya

**Status:** Draft (menunggu review pemilik) · **Sumber:** Spesifikasi bagian 14 (dan #21–#26, #29, #37, #45–#49, #55, #56) · **Rilis:** 3 · Lihat [00-overview.md](00-overview.md)

## 1. Ringkasan

**Pernyataan Masalah:** Banyak hal di app ini perlu diingat tepat waktu (pinjaman, jatuh tempo, token menipis, Tutup Bulan), tetapi pemilik tidak ingin diganggu terlalu sering dan tidak ingin ada tindakan otomatis di belakangnya.
**Solusi yang Diusulkan:** Sistem notifikasi umum dengan dua kanal (di dalam app dan email lewat SMTP), jenis yang dikelompokkan, pengaturan dua level (kelompok dan jenis), dan ambang yang bisa diatur per kebutuhan.
**Jejak metrik keberhasilan:** belum ada metrik yang didefinisikan.

## 2. Cerita Pengguna & Kriteria Penerimaan

**US1 — Menerima notifikasi di dalam app**
Sebagai pemilik uang, saya ingin melihat daftar notifikasi di dalam app, agar tahu hal yang perlu perhatian.

- [ ] Daftar notifikasi dengan status baru atau dibaca (resolved 2026-12-01, #22).
- [ ] Tiap notifikasi punya jenis, kelompok, pesan, dan tautan ke data terkait (kantong, token, atau entri log) (#21).
- [ ] Notifikasi hanya memberi tahu; tidak mengubah data. Log tetap sumber kebenaran (#21).
- [ ] Tidak ada push ke perangkat (#22, #64).

**US2 — Menerima notifikasi lewat email**
Sebagai pemilik uang, saya ingin notifikasi tertentu sampai ke email saya, agar tidak terlewat walau app tidak dibuka.

- [ ] Email dikirim lewat SMTP ke alamat yang diisi di pengaturan (modul 10) (#22).
- [ ] **Jenis penting** dikirim langsung satu per satu; **jenis lain digabung** menjadi ringkasan harian (#56). Jenis penting dapat diatur per jenis.
- [ ] Usulan jenis penting awal: pinjaman belum lunas, Kantong Tekor habis, pengingat jatuh tempo, pengingat Tutup Bulan `(assumed, confirm)` (#56).
- [ ] Isi email boleh memuat nominal terkait notifikasi, tetapi **tidak** total saldo keseluruhan (#47).
- [ ] Email tidak mencatat apa pun sendiri; tombol aksi berupa tautan yang membuka form di app (#29).
- [ ] Jam pengiriman: satu jam bawaan dan satu zona waktu yang diisi pemilik di pengaturan (modul 10) berlaku untuk semua pengingat dan ringkasan harian; pemilik boleh mengubah jam untuk jenis tertentu (resolved 2026-12-01, #81).
- [ ] Tidak ada nilai bawaan zona waktu; bila belum diisi, email dan pengingat berbasis jam belum dikirim sampai pemilik mengisinya `(assumed, confirm)`.
- [ ] Pencegahan pengiriman berulang: satu pengingat per jenis per periode, kecuali jenis yang punya aturan frekuensi sendiri di bawah (#22).

**US3 — Mengatur notifikasi dua level**
Sebagai pemilik uang, saya ingin mengatur notifikasi per kelompok dan per jenis, agar jenis baru tidak menambah beban dan hal penting tetap ingatkan.

- [ ] Pilihan per kelompok dan per jenis: **mati**, **di dalam app saja**, atau **di dalam app + email** (#23, #24).
- [ ] Pengaturan kelompok adalah dasar; jenis bisa di-override; jenis yang tidak di-override mengikuti kelompoknya (#24).
- [ ] Jenis baru yang ditambahkan nanti otomatis mengikuti pengaturan kelompoknya (#24).
- [ ] Kelompok dan jenis, beserta nilai bawaan, disimpan sebagai **data** di database dan dimasukkan lewat seed (#23, #24).

**US4 — Mengatur ambang notifikasi**
Sebagai pemilik uang, saya ingin ambang "tinggal sedikit" diatur per kebutuhan, agar adil untuk kebutuhan dengan jumlah token berbeda.

- [ ] Ambang diatur per kebutuhan; satuannya dipilih pemilik: persentase dari jatah periode itu, atau jumlah token (#25, #26).
- [ ] Bila kebutuhan tidak mengisi ambang, dipakai nilai bawaan persentase dari jenis notifikasi (#26).
- [ ] Angka bawaan ambang diisi pemilik lewat konfigurasi di database, bukan ditanam di kode; contoh awal: tinggal sedikit 20%, Kantong Tekor menipis 30% (#48).

**US5 — Jenis notifikasi awal**
Sebagai pemilik uang, saya ingin jenis notifikasi dikelompokkan, agar pengaturannya tidak berupa daftar panjang.

Kelompok: **Pinjaman, Token, Kantong, Biaya Tetap, Jadwal** (#49).

| Kelompok | Jenis | Aturan pemicu | Sumber |
| --- | --- | --- | --- |
| Pinjaman | Pinjaman belum lunas | Tiap awal periode dan tiap 7 hari selama belum lunas; bisa ditunda 7 hari | #45 |
| Token | Token tinggal sedikit | Sekali per kebutuhan per periode saat melewati ambang | #55 |
| Token | Token habis | Sekali saat token nol | #55 |
| Kantong | Kantong Sisa menumpuk | Sekali saat saldo melewati ambang nominal tetap, lalu muncul lagi tiap Tutup Bulan selama masih di atas ambang; tidak aktif bila ambang belum diisi | #37, #50 |
| Kantong | Kantong Tekor menipis atau habis | Saat saldo melewati ambang atau nol `(assumed, confirm)` | #21, #48 |
| Kantong | Kantong Sisa menalangi Kantong Tekor | Saat terjadi penalangan `(assumed, confirm)` | #21 |
| Kantong | Saldo Dompet Utama rendah | Ambang belum ditentukan `(assumed, confirm)` | #21 |
| Biaya Tetap | Pengingat jatuh tempo | H-3 dan H-0 (bisa diatur per kebutuhan); bila terlewat H+1 lalu berhenti; tombol cepat "Catat pembayaran" | #29, #46 |
| Jadwal | Waktunya Tutup Bulan | Di akhir periode | #34 |
| Jadwal | Jatah periode baru belum dibuat | Bila periode lalu sudah ditutup tetapi jatah belum dibuat `(assumed, confirm)` | #21 |
| Jadwal | Pengingat gaji | Di tanggal gajian yang diisi pemilik: "Gaji sudah masuk?" dengan tombol cepat "Catat gaji" yang membuka form berisi perkiraan nominal yang bisa diubah; pencatatan tetap manual | #85 |

- [ ] Jenis yang bertanda `(assumed, confirm)` berasal dari usulan awal yang belum disetujui pemilik; jenis tanpa tanda sudah diputuskan.

## 3. Kebutuhan Fungsional

**Wajib (P0):** daftar notifikasi di dalam app; email SMTP; pengaturan dua level; jenis dan kelompok sebagai data; penjadwal; pengingat pinjaman, token, jatuh tempo, dan Tutup Bulan.
**Sebaiknya (P1):** ringkasan harian email; ambang per kebutuhan; saran Kantong Sisa menumpuk; jenis bertanda dugaan.

## 4. Kebutuhan Non-Fungsional

- **Rahasia:** kredensial SMTP di konfigurasi server (environment), bukan di repo atau database (#22, #24).
- **Penjadwal** berjalan sebagai layanan di server dan hidup lagi otomatis bila mati (ADR-001).
- Pemicu dihitung di server; SPA hanya menampilkan.
- Tidak ada push notification.

## 5. Dependensi

- Bergantung pada: modul 10 (email, preferensi, angka bawaan), 01 (ambang kebutuhan), 03 (jatah, token), 06 (Kantong Sisa), 07 (jatuh tempo), 08 (Tutup Bulan), 05 (pinjaman).
- Dibangun terakhir (Rilis 3); sebelum itu, pengingat Tutup Bulan dan jatuh tempo hanya penanda di layar.

## 6. Pertanyaan Terbuka

- Tidak ada pertanyaan terbuka tentang jam pengiriman dan zona waktu (O21 terjawab, Keputusan #81).
- Ambang untuk "Saldo Dompet Utama rendah" dan "Kantong Tekor menipis" (persentase atau nominal) belum ditentukan `(assumed, confirm)`.

## Asumsi dan celah

- Jenis notifikasi bertanda `(assumed, confirm)` di tabel US5.
- Pengaturan ulang kata sandi lewat email dapat ditambahkan di Rilis 3 (#76), belum diputuskan.
