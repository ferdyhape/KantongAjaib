# Roadmap Development — Kantong Ajaib

**Status:** Draft · **Terkait:** [checklist.md](checklist.md), [git-workflow.md](git-workflow.md), [revision-log.md](revision-log.md)

Fase diurutkan berdasarkan **dependensi modul**, bukan prioritas bisnis.

> **Aturan bagian:** fase yang belum dikonfirmasi pemilik ditandai `Status: belum dikonfirmasi`; fase yang tidak berlaku ditandai `Tidak berlaku — diputuskan …`. Isi fase hanya dari jawaban pemilik dan stack yang dikonfirmasi.

## Cara Memakai

- Tiap fase punya tujuan, modul PRD, dependensi, dan Definisi Selesai.
- Pelacakan per fase di sini; rincian tugas di [checklist.md](checklist.md); keputusan ke revision log SEBELUM menulis kode; kemajuan ke work log.

## Yang Sudah Dikonfirmasi dan Yang Belum

- **Dikonfirmasi pemilik (2026-12-01):** daftar modul dan pembagian empat rilis (Keputusan #74, #75, dan #89 yang menempatkan laporan di Rilis 3 dan notifikasi di Rilis 4), lihat [PRD README](../prd/README.md).
- **Belum dikonfirmasi `(assumed, confirm)`:** pecahan fase dan urutan modul di dalam Rilis 1, yang kususun dari dependensi: Akun dan pengaturan dulu sebagai dasar, lalu data master dan kantong, lalu Kantong Sisa dan Tabungan (dibutuhkan jatah dan penutup kekurangan), lalu jatah, lalu transaksi dan penutup kekurangan.
- **Belum diisi:** butir tugas dan Definisi Selesai tiap fase (menunggu PRD per modul).

## Fase 0 — Setup `Status: dikonfirmasi (#94), sedang dikerjakan`

**Tujuan:** menyiapkan fondasi proyek untuk stack yang dikonfirmasi.
- [ ] Buat `backend/` (Laravel) dan `frontend/` (React + TypeScript), koneksi ke MySQL lokal.
- [ ] Putuskan dan catat versi serta pustaka di [ADR-001](../architecture/00-tech-stack-adr.md).
- [ ] Buat branch `develop` dan atur remote.
- [ ] Siapkan cadangan otomatis harian (di VPS dan di luar VPS) dan uji pemulihannya sebelum data nyata dipakai (Keputusan #82).

**Definisi Selesai** `(assumed, confirm)`: app kosong berjalan di lokal; `backend/` melayani `/api/health` dan lolos uji Pest; `frontend/` memanggil endpoint itu lewat TanStack Query dan lolos uji Vitest; cadangan otomatis dan uji pemulihan menyusul sebelum data nyata dipakai.

## Rilis 1 — Inti Uang `Status: urutan fase belum dikonfirmasi`

Rilis 1 selesai bila pemilik bisa memakai app dari gaji sampai pencatatan harian dan penutup kekurangan, tanpa notifikasi.

### Fase 1 — Akun dan pengaturan
**PRD modul:** 10. **Dependensi:** Fase 0. **Definisi Selesai:** pemilik bisa login/logout, menyimpan dan membaca pengaturan (tanggal mulai 1-28, email, ambang, zona waktu, jam, gajian), tanpa login API menolak; akun dibuat lewat perintah server (assumed, confirm).
- [x] API login/logout/me (Sanctum cookie) dan pengaturan, dengan tes Pest
- [x] Perintah account:create dan account:reset-password (#76)
- [x] Layar masuk dan pengaturan di SPA, dengan tes Vitest
- [x] Tombol unduh cadangan (.sql.gz dan ZIP CSV, #90)
- [ ] Uji manual end-to-end di browser dan konfirmasi pemilik

### Fase 2 — Data master dan kantong `Status: lingkup dikonfirmasi (#98), sedang dikerjakan`
**PRD modul:** 01, 02. **Dependensi:** Fase 1. **Definisi Selesai:** pemilik bisa membuat, mengubah, dan mengarsipkan kategori dan kebutuhan (tanpa hapus permanen); kategori awal ter-seed; tiap kebutuhan punya Kantong Token (atau Tekor); daftar kantong menampilkan saldo yang dihitung dari log; log tidak bisa diubah atau dihapus (dijaga di database); semua lolos tes Pest dan Vitest.
- [x] Migrasi, model, dan seed (kategori, kebutuhan, kantong, log)
- [x] API kategori, kebutuhan, kantong, log, dengan tes Pest
- [x] Layar kelola kebutuhan dan kantong di Beranda (kategori baru lewat API; layar kategori menyusul), dengan tes Vitest
- [ ] Uji manual dan konfirmasi pemilik

### Fase 3 — Kantong Sisa dan Tabungan Status: lingkup dikonfirmasi (#103), sedang dikerjakan`n**PRD modul:** 06. **Dependensi:** Fase 2. **Definisi Selesai:** pemilik bisa membuat, mengubah, menargetkan, dan mengarsipkan (saldo nol) pecahan tabungan; memindahkan uang Dompet Utama ke pecahan, antar pecahan, dan dari Kantong Sisa ke Dompet Utama atau pecahan; menarik Kantong Sisa untuk Keluar atau Other; semuanya atomik dan tercatat di log; tab Tabungan menampilkan pecahan dan Kantong Sisa; lolos tes Pest dan Vitest. Angka Pinjaman menyusul di Fase 5.
- [x] Migrasi dan API pecahan tabungan
- [x] API Pindah dan tarik Kantong Sisa, dengan tes Pest
- [x] Tab Tabungan di SPA, dengan tes Vitest
- [ ] Uji manual dan konfirmasi pemilik

### Fase 4 — Jatah token bulanan Status: lingkup dikonfirmasi (#104), sedang dikerjakan
**PRD modul:** 03. **Dependensi:** Fase 2, 3 (baris tabungan memakai pecahan). **Definisi Selesai:** pemilik bisa menyusun draf jatah (dari nol, salin periode lalu, template), menyimpan dan melanjutkannya, menyetujui sehingga uang berpindah atomik dari Dompet Utama ke kantong kebutuhan dan pecahan (ditolak bila melebihi saldo atau periode sebelumnya belum ditutup), menyimpan template, serta menambah atau mengurangi jatah di tengah periode; layar Jatah dibuka dari Beranda; lolos tes Pest dan Vitest. Dialog pinjaman menyusul di Fase 5.
- [x] Migrasi, periode, dan API jatah dengan tes Pest
- [x] Halaman Jatah di SPA dengan tes Vitest
- [ ] Uji manual dan konfirmasi pemilik

### Fase 5 — Pencatatan transaksi dan penutup kekurangan
**PRD modul:** 04, 05. **Dependensi:** Fase 2, 3, 4. **Definisi Selesai:** pemilik bisa mencatat pemakaian token (kembalian ke Kantong Sisa, tekor dan token tambahan lewat dialog penutup kekurangan), pengeluaran Other, transaksi susulan, mencatat dan membatalkan lewat entri pembalik; pinjaman dari tabungan tercatat minus dan bisa dikembalikan manual; semuanya atomik dan tercatat di log; lolos tes Pest dan Vitest (#105).
- [x] Migrasi dan API transaksi, penutup kekurangan, pinjaman dengan tes Pest
- [x] Sheet Catat transaksi, dialog penutup, Pinjaman, dan Riwayat di SPA dengan tes Vitest
- [ ] Uji manual dan konfirmasi pemilik

## Rilis 2 — Biaya Tetap dan Tutup Bulan `Status: belum dikonfirmasi`

Harus selesai sebelum periode pertama berakhir (Keputusan #34).

### Fase 6 — Biaya tetap
**PRD modul:** 07. **Dependensi:** Fase 2, 5. Pengingat jatuh tempo memakai notifikasi (Rilis 4), jadi reminder dana tagihan di dalam app dulu. **Definisi Selesai:** pemilik bisa menandai kebutuhan tetap dengan cara bayar langsung atau token, melihat daftar tagihan periode berjalan beserta status dan jatuh tempo (bisa diubah per periode), mencatat pembayaran dengan nominal bebas, dan mendapat reminder dana tagihan sekali per hari sebelum tindakan yang menurunkan Dompet Utama di bawahnya; lolos tes Pest dan Vitest (#107).
- [x] Migrasi dan API tagihan, dana tagihan, reminder dengan tes Pest
- [x] Layar Tagihan, dialog reminder, perkiraan nominal di form kebutuhan, dan dua butir tertunda Fase 5 di SPA dengan tes Vitest
- [ ] Uji manual dan konfirmasi pemilik

### Fase 7 — Tutup Bulan dan riwayat
**PRD modul:** 08. **Dependensi:** Fase 2 sampai 6. **Definisi Selesai:** Tutup Bulan manual berjalan atomik dengan potret ringkasan tersimpan, periode terkunci, riwayat dapat dibuka kembali, dan ekspor CSV (keputusan #109).
- [x] Backend: pratinjau dan penutupan periode (sisa token dan Tekor ke Sisa, pecahan Utama, closed_at, potret) dengan tes Pest.
- [x] Kunci periode tertutup dan peringatan tagihan token belum dibayar.
- [x] SPA: layar Tutup Bulan, riwayat dan detail potret, penanda akhir periode di Beranda, ekspor CSV, dengan tes Vitest.
- [x] Seeder dapat menyiapkan periode yang bisa ditutup; pemilik menguji manual.

## Rilis 3 — Laporan `Status: urutan rilis dikonfirmasi (#89), isi fase belum`

Laporan butuh beberapa periode ditutup agar tren terlihat; dibangun sesudah Rilis 2 supaya potret ringkasan tersedia.

### Fase 8 — Laporan lintas periode
**PRD modul:** 11. **Dependensi:** Fase 7 (potret ringkasan), 2 sampai 6. Keputusan pustaka grafik (dependensi baru) diambil di awal fase ini (O2). **Definisi Selesai (#110):**
- [x] Backend: laporan A (tren per kebutuhan), C (selisih), D (saldo) dari log dan potret, rentang periode, tanda susulan, mode tanggal kejadian, periode berjalan sementara; tidak mengubah data
- [x] SPA: layar Laporan (tabel dan grafik Chart.js, pilihan cepat dan bebas, responsif HP)
- [x] Seeder demo punya cukup periode tertutup untuk melihat tren (DemoSeeder: 5 bulan, 4 ditutup)
- [x] Tes Pest dan Vitest lulus

## Rilis 4 — Notifikasi `Status: urutan rilis dikonfirmasi (#89), isi fase belum`

Sebelum Rilis 4, pengingat (Tutup Bulan, jatuh tempo, gaji, pinjaman) hanya berupa penanda di layar.

### Fase 9 — Notifikasi di dalam app dan email
**PRD modul:** 09. **Dependensi:** Fase 1 dan modul yang memicunya (3, 6, 7, 8). **Definisi Selesai:** notifikasi dalam app + email SMTP (penting langsung, sisanya ringkasan harian) dengan pengaturan per grup dan per jenis (#130).
- [x] 12 jenis notifikasi, dedupe, mesin pemicu, bel + daftar, halaman pengaturan.
- [ ] Uji manual pemilik; cron/schedule:work dan MAIL_* di VPS.

## Fase Terakhir — Rilis atau Serah-Terima

<!-- FILL: belum dibahas; app dipakai pribadi di VPS pemilik. Tentukan apakah ada langkah rilis. -->

Keputusan pemilik (sesi 2026-12-02):

- **Hosting:** VPS sendiri dengan **aaPanel** (Nginx, PHP 8.3, MySQL 8, dikelola lewat panel).
- **Akses:** satu domain `kantong-ajaib.ferdyhape.com` untuk SPA dan API (`APP_URL=https://kantong-ajaib.ferdyhape.com`, `SANCTUM_STATEFUL_DOMAINS=kantong-ajaib.ferdyhape.com`, `SESSION_DOMAIN=kantong-ajaib.ferdyhape.com`), HTTPS lewat Cloudflare (DNS dikelola Cloudflare). Nginx menyajikan build SPA dan meneruskan `/api` ke Laravel.
- **Deploy:** GitHub Actions otomatis lewat SSH saat merge ke `main` (build frontend, `composer install --no-dev`, `php artisan migrate --force`, cache config/route, reload PHP-FPM).
- **Backup:** `mysqldump` harian lewat cron, hanya di VPS.
- **Email:** SMTP yang sama dengan dev, diisi di `.env` server (`MAIL_*`).

Tugas (A = aksi pemilik di aaPanel/GitHub, C = saya kerjakan di repo):

- [ ] A: aaPanel, App Store: pasang Nginx, MySQL 8, PHP 8.3 (aktifkan ekstensi `fileinfo`, `opcache`, `redis` tidak wajib; buka fungsi `proc_open`, `exec`, `putenv` yang diblokir default).
- [ ] A: aaPanel, Website: buat situs untuk domain, root = `public` folder Laravel, pasang rewrite Laravel + `try_files` untuk SPA; HTTPS lewat Cloudflare (mode SSL Full).
- [ ] A: aaPanel, Database: buat DB + user `kantong_ajaib`.
- [ ] A: buat SSH key khusus deploy; simpan `DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_KEY` di GitHub Secrets.
- [ ] A: isi `.env` produksi di server (`APP_ENV=production`, `APP_DEBUG=false`, `APP_URL`, `DB_*`, `SANCTUM_STATEFUL_DOMAINS`, `SESSION_DOMAIN`, `MAIL_*`), lalu `php artisan key:generate`.
- [ ] A: aaPanel, Cron: `php artisan schedule:run` tiap menit dan backup database harian (tipe Backup Database, simpan 14 hari).
- [ ] C: `deploy.yml` (GitHub Actions) + `deploy.sh` di server: build frontend, `composer install --no-dev`, `migrate --force`, cache config/route.
- [ ] C: contoh konfigurasi Nginx untuk aaPanel + panduan langkah A di `docs`.
- [ ] C: panduan pemulihan backup.
- [x] C: PWA (manifest, ikon, service worker online-first) #133. Uji pasang di HP setelah deploy HTTPS.
