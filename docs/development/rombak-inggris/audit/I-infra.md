# Audit I — Infrastruktur, deploy, metadata repo

Cakupan: `.github/**`, `deploy/**`, `dev.sh`, berkas ignore/attributes, `CLAUDE.md`, `AGENTS.md`, README, `.env.example`, `composer.json`, `backend/public/**`, metadata git. Read-only; tidak ada nilai rahasia yang dicantumkan (hanya jenis + lokasi).

## 1. Metadata git

- 191 commit, 250 berkas terlacak, 11 MiB loose + pack 117 KiB (ukuran kecil, tidak ada blob besar; yang terbesar `composer.lock`, `package-lock.json`, `welcome.blade.php` 72 KB).
- Riwayat 2026-12-01 s/d 2026-12-03. Remote `origin` = repo GitHub milik pemilik, **visibilitas saat ini PRIVATE**, tanpa lisensi (`licenseInfo` kosong).
- Cabang: `main`, `develop`, 11 `feature/*`, 3 `docs/*` (sebagian di remote: develop, feature/ui-polish, main). Cabang lokal bernama Indonesia: `docs/tuntaskan-pertanyaan`, `docs/sinkron-pendaftaran-otp`, `docs/rencana-inggris-i18n`, `feature/fase-*` (nama `fase` = Indonesia).
- **Penulis**: satu orang, 3 identitas e-mail: nama lengkap pemilik dengan (a) e-mail GitHub noreply, (b) e-mail kantor (domain perusahaan game), (c) e-mail Gmail pribadi. **E-mail kantor + Gmail bocor di metadata commit** → keputusan: tulis ulang (mailmap/filter-repo) atau mulai repo baru.
- Berkas terlacak aneh: tidak ada `.env`, `vendor`, `node_modules`, `dist`. Yang janggal untuk portfolio: `docs/frontend-reference/*.jpeg` (6 gambar pihak ketiga), `docs/catatan-diskusi.md` (catatan internal), `frontend/e2e/*.mjs` (skrip audit dengan path lokal), `backend/resources/views/welcome.blade.php` (bawaan Laravel, tidak terpakai), `backend/README.md` (README bawaan Laravel), `frontend/README.md` (bawaan template Vite), `backend/package.json`+`vite.config.js` (sisa skeleton Laravel).
- Berkas dihapus pernah di-commit (`--diff-filter=D`): `frontend/src/appearance.ts`, `frontend/src/theme.ts` (ccc1a23); `dev.ps1` (b591d51); `docs/prd/_module.md` (5c0ad46). Tidak ada yang sensitif. **`docs/private/` tidak pernah di-commit** (riwayat semua cabang kosong; di-ignore `.gitignore:1`). Berkas lokal `docs/private/server-access.md` (6,3 KB, detail akses server) ada di disk saja: jangan sampai ikut ke repo baru/arsip.

## 2. Pemindaian rahasia (hanya lokasi)

Riwayat (`git log --all -S`) dan berkas terlacak. **Tidak ditemukan** kunci privat (`BEGIN PRIVATE/OPENSSH`), token `ghp_`/`github_pat_`, kunci AWS, ataupun `DB_PASSWORD` berisi nilai. Hit "password/secret/token" semuanya kode/dokumen yang sah (nama field, `AuthController`, tes, `.env.example` kosong, `deploy.yml` merujuk `secrets.*`). Yang tetap perlu diganti/disamarkan (bukan rahasia kriptografis, tetapi identitas/infrastruktur):

| Jenis | Lokasi (berkas:baris / commit) |
| --- | --- |
| Domain produksi | `.github/workflows/deploy.yml:21`; `deploy/server-setup.sh:3,6,8,9,10,13,69`; `deploy/release.sh:5`; `deploy/backup-db.sh:5`; `deploy/nginx-rewrite.conf:1,2`; `docs/development/revision-log.md:65,133,318,684`; `docs/development/codebase-map.md:39`; `docs/development/git-workflow.md:9,10`; diperkenalkan commit 8ccea6a, c907e3d |
| Nama user server deploy | `deploy/server-setup.sh:12,21` (user pemilik + grup `www`); revision-log (8ccea6a) |
| Path server | `deploy.yml:21,~125`, `release.sh:5-6`, `server-setup.sh` (`/www/wwwroot`, `/www/server/php`, `/www/server/panel`, `/www/server/nginx`, `/www/server/mysql`, `/www/wwwlogs`), `backup-db.sh:5-6,17` (`/www/backup`) — semua khas panel hosting; samarkan jadi `/var/www/app` atau variabel |
| Akun contoh + sandi lemah literal | `backend/database/seeders/DemoSeeder.php:16,20,59`; `StressSeeder.php:14,25,68`; `AkunNormalSeeder.php:12` (e-mail domain `.test`); tes `AkunDaftarTest.php`, `AkunPengaturanTest.php`; `frontend/src/ui.tsx:115`; `frontend/src/LoginPage.tsx` (riwayat d4068a2, 6d63876). Sandi demo = kata umum; boleh untuk portfolio bila dinyatakan "demo only" |
| Path lokal | `frontend/e2e/ui-audit.mjs:10` (path Windows lokal), `docs/development/ui-compliance-checklist.md:96` (`D:\Research\...`) |
| Nama pribadi | `.github/workflows/deploy.yml:12` & domain (`ferdyhape`), URL remote; revision-log |
| Domain e-mail akun contoh | `*@kantongajaib.test` di seeders + `deploy.yml:12` (deskripsi input) |
| Berkas lock | hit `hape/gmail/AKIA` di `composer.lock`, `package-lock.json` = false positive (nama paket/hash) |

## 3. Per berkas

### `.github/workflows/deploy.yml` (workflow_dispatch)
Fungsi: build SPA + deploy backend Laravel via SSH/rsync (lihat §4). Teks Indonesia:
- L7: `'auto = bandingkan dengan rilis terakhir di server; frontend = hanya SPA; full = semuanya'`
- L12: `'Isi akun contoh normal@kantongajaib.test (sekali; dilewati bila akun sudah ada, data lain tidak disentuh)'`
- Nama step: `Tentukan cakupan` (L~36), `Cakupan: frontend=… backend=…` (echo), `Backend dependencies (tanpa dev)`, `Isi akun contoh`, `Catat rilis`, `Rilis backend`, `Upload SPA/backend` (campur Inggris).
- Komentar: `# SPA: aset berhash dibersihkan; berkas akar … ditimpa`, `# Laravel: .env dan storage milik server; berkas SPA di public dilindungi dari --delete`.
- Identifier: `AkunNormalSeeder` (class seeder, ikut rename), `SITE` path server, `.deployed-sha`.
Ganti: `SITE` (domain+path), nama seeder, input description, nama step/komentar.

### `deploy/release.sh`
Jalan di server: maintenance mode → migrate → cache → storage:link. Indonesia: L2 `# Dijalankan di server oleh GitHub Actions…`, L10 `# Artisan dijalankan sebagai www supaya…`, L12 `".env belum ada; jalankan deploy/server-setup.sh"`, L25 `"Rilis selesai."`. Ganti: `SITE`, `PHP` path, user `www`.

### `deploy/server-setup.sh`
Satu kali: izin, buat `.env` produksi, rewrite Nginx, cron. Indonesia: L2-3 header, L9 (komentar pemilik), L36 `# .env produksi (hanya bila belum ada)`, L38+ heredoc `.env`: **`APP_NAME="Kantong Ajaib"`, `APP_LOCALE=id`, `APP_FALLBACK_LOCALE=id`** (→ `en` setelah i18n; **bug risiko**: server `.env` yang sudah ada tidak diperbarui karena dibuat "hanya bila belum ada" — locale server harus diubah manual), `MAIL_FROM_NAME="Kantong Ajaib"`, `DB_DATABASE`/`DB_USERNAME=kantong_ajaib`, pesan `".env dibuat; isi DB_PASSWORD dan MAIL_*…"`, `"Uji Nginx gagal; mengembalikan"`, `"Selesai."`, `/etc/cron.d/kantong-ajaib`, `*.bak-kantong`. Nilai pengganti: domain, user pemilik, nama DB/user, path panel, `MYSQLDUMP_PATH`.

### `deploy/backup-db.sh`
Cron root 03:00, mysqldump gz, simpan 14 hari. Indonesia: L2 `# Backup harian database…`, L14 `"DB_PASSWORD kosong"`. Ganti: `SITE`, `OUT=/www/backup/kantong-ajaib`, binary path. Membaca `DB_*` dari `.env` server (tidak ada rahasia di repo).

### `deploy/nginx-rewrite.conf`
Rewrite SPA/API (`/api/`, `/sanctum/`, `/up`, cache PWA). Indonesia: L1-2, L4 `# API dan Sanctum ke Laravel`, L8 `# Berkas PWA tidak boleh di-cache lama…`, L14 `# Selain itu SPA; "/" harus eksplisit…`. Route `/api/`, `/sanctum/`, `/up` terikat ke route Laravel; ganti bila prefix berubah.

### `dev.sh`
Dev lokal: backend `artisan serve` + Vite, port bebas, opsi `--lan`. Indonesia: L2 header, L3-5 usage, L7 `Node pasti ada…`, L16 `Opsi tidak dikenal: … (yang tersedia: --lan)`, L21 `Alamat IPv4 LAN…`, L28 `Env proses menimpa .env…`, output `Buka aplikasi`, `Dari LAN`, `Jika tidak bisa dibuka, izinkan Node.js di firewall…`, `Ctrl+C untuk berhenti.`. Tidak ada nilai sensitif; berisi `taskkill //T` (spesifik Git-Bash Windows). Catatan: `dev.ps1` pernah ada lalu dihapus (b591d51).

### `.gitignore` (root)
Hanya 2 baris: `docs/private/` dan `docs/development/ui-audit-output/`. Tidak ada `.env`, `.DS_Store`, dll. di tingkat root (ditutup `backend/.gitignore`, `frontend/.gitignore`). Aman, tapi tambahkan OS/editor ignore umum.

### `.gitattributes` (root) / `backend/.gitattributes`
Root: `deploy/* text eol=lf`, `*.sh text eol=lf`. Backend: bawaan Laravel (`* text=auto eol=lf`, export-ignore). Tidak ada Indonesia.

### `CLAUDE.md`
Penunjuk tipis ke AGENTS.md; seluruhnya Indonesia (3 kalimat, L3-5). Putuskan: pertahankan (alat AI terlihat di portfolio) atau hapus; bila ada, terjemahkan.

### `AGENTS.md`
Instruksi agen, ±100 baris, **seluruhnya Indonesia** dan terikat ke dokumentasi Indonesia. Poin usang/penting:
- L9 `Belum ada kode.` — **usang** (aplikasi sudah penuh, 191 commit).
- L9 `versi dan pustaka belum ditentukan (ADR-001)` — usang.
- Menyebut "Keputusan #22/#52/#59/#60/#105/#137", `Tidak berlaku — diputuskan YYYY-MM-DD oleh <siapa>`, `revision-log.md`, `checklist.md`, `work-log.md`, `catatan-diskusi`: nama berkas dokumen Indonesia (`docs/prd/03-jatah-token-bulanan.md` dst.) — harus sinkron bila dokumen di-rename.
- L11 "Pemilik kuat di Laravel, kosong di keluarga JavaScript (Keputusan #60)" dan "belajar React" — informasi pribadi/pengakuan kemampuan; pertimbangkan dibuang untuk portfolio.
- Istilah domain Indonesia: Kantong, Jatah Token, Tutup Bulan, Dompet Utama, susulan, Biaya Tetap, Sisa/Tabungan, Pecahan (harus mengikuti glosarium rename).
- Batasan #9 rahasia di repo: tetap berlaku dan konsisten dengan temuan (tidak ada rahasia).

### `.github/copilot-instructions.md`
Penunjuk 2 kalimat ke AGENTS.md (Indonesia). Terjemahkan/hapus bersama CLAUDE.md.

### `backend/README.md`
**README bawaan Laravel** apa adanya (Inggris). Tidak menyebut proyek, instal, deploy, atau lisensi proyek; memuat badge/tautan Laravel, "send e-mail to Taylor Otwell". Usang untuk portfolio: ganti seluruhnya.

### `frontend/README.md`
**README bawaan template Vite** (Inggris), tidak menyebut proyek; klaim "React Compiler is not enabled" generik. Ganti.
- **Tidak ada README root** — halaman depan repo kosong. Wajib dibuat (tujuan, screenshot, stack, cara jalan lokal dengan `dev.sh`, tautan demo, lisensi).

### `backend/.env.example`
Template env. Teks Indonesia hanya L72 komentar `# Lokasi mysqldump bila tidak ada di PATH (dipakai unduhan cadangan SQL)`. Nilai: `APP_NAME=Laravel` (belum "Kantong Ajaib"), `APP_LOCALE=en`/`FALLBACK=en` (**sudah Inggris, berbeda dari `.env` produksi `id`** — inkonsistensi), `DB_DATABASE=kantong_ajaib` (ikut bila DB di-rename), `DB_USERNAME=root`, `MAIL_FROM_ADDRESS="hello@example.com"` (aman), `BACKUP_EMAILS`, `FRONTEND_URL`, `REGISTRATION_ENABLED=true`. Bersih dari rahasia; `AWS_*`/`REDIS_*` kosong atau `null`. Tidak memuat `OTP_*`/pengaturan e-mail OTP terbaru: periksa kelengkapannya terhadap `config/` (di luar cakupan ini).

### `backend/.gitignore`, `frontend/.gitignore`, `backend/.editorconfig`
Standar bawaan, tidak ada teks Indonesia. `backend/.gitignore` meng-ignore `.env`, `.env.production`, `auth.json`, `storage/*.key`. `frontend/.gitignore` meng-ignore `dist`, `*.local`. `.editorconfig` merujuk `compose.yaml` yang tidak ada (sisa skeleton, tidak berbahaya).

### `backend/composer.json`
`name: laravel/laravel`, deskripsi "The skeleton application for the Laravel framework.", `keywords: laravel, framework`, `license: MIT` (lisensi skeleton, bukan keputusan proyek). Ganti `name` (mis. `vendor/kantong-ajaib` atau nama baru), `description`, `keywords`. Skrip `setup`/`dev` memanggil `npm install`/`npm run build` dan `vite` dari `backend/package.json` (sisa skeleton; frontend sebenarnya di `frontend/`) — `composer run dev` tidak sesuai arsitektur nyata. `pestphp` terpasang di `require-dev`; `laravel/framework ^13.0`, `minimum-stability: dev` (periksa apakah masih perlu). Identifier `Database\Seeders\` terkait nama seeder.

### `backend/public/**`
- `.htaccess`, `index.php`: bawaan Laravel, Inggris, aman. Produksi memakai Nginx, `.htaccess` tidak terpakai.
- `robots.txt`: `User-agent: * / Disallow:` (boleh semua; pertimbangkan Disallow untuk demo).
- `favicon.ico`: biner (generik Laravel?) — periksa; SPA menimpanya dari `frontend/public` saat deploy.
- Catatan: `deploy.yml` meng-upload `frontend/dist` ke `backend/public/` dan `--delete` pada `assets/` — berkas SPA tidak terlacak di git.

## 4. Alur deploy

Pemicu: `workflow_dispatch` saja (manual). `concurrency: group deploy` tanpa cancel. Satu job `deploy` (ubuntu-latest). Input: `mode` (auto|frontend|full, default auto), `seed` (boolean, false).
Secret dipakai (nama saja): `DEPLOY_KEY`, `DEPLOY_HOST`, `DEPLOY_USER`. Tidak ada secret DB/mail di Actions (ada di `.env` server). Environment: `SITE` (env tingkat workflow, hardcoded).

Langkah:
1. `actions/checkout@v4` (`fetch-depth: 0`).
2. **SSH**: tulis `DEPLOY_KEY` ke `~/.ssh/deploy`, `ssh-keyscan` host (TOFU, tanpa pin fingerprint).
3. **Tentukan cakupan**: mode frontend → be=false; mode auto → baca `$SITE/.deployed-sha` di server, `git diff --name-only` terhadap HEAD: `^frontend/` → fe; `^(backend|deploy)/` → be. SHA tak dikenal → deploy keduanya. Mode `full` → keduanya. (Catatan: perubahan `.github/`, `docs/`, root tidak memicu apa pun.)
4. Bila be: setup-php 8.3 + `composer install --no-dev`.
5. Bila fe: setup-node 22 (cache npm) + `npm ci && npm run build`.
6. Upload SPA (fe): rsync `frontend/dist/assets/` → `backend/public/assets/` (--delete), lalu sisa `dist/` → `backend/public/`.
7. Upload backend (be): rsync `backend/` → server dengan `--delete`, melindungi `public/`, `.env`, `storage/`, `bootstrap/cache/`, mengecualikan `tests`; rsync `deploy/` ke `$SITE/deploy/`.
8. Rilis backend (be): jalankan `deploy/release.sh` (down → migrate --force → optimize:clear → config/route/view/event cache → storage:link → up via trap).
9. Seed (jika `seed`): `artisan db:seed --class=AkunNormalSeeder --force` sebagai user `www`.
10. Catat rilis (jika mode ≠ frontend): tulis `github.sha` ke `$SITE/.deployed-sha`. (Perhatikan: langkah ini juga jalan bila mode=auto dan hanya frontend yang berubah, dan ketika job gagal sebelumnya tidak akan sampai ke sini — wajar.)

Setup awal manual: `server-setup.sh` (sekali), buat DB + isi `DB_PASSWORD`/`MAIL_*` di `.env` server, cron `schedule:run` + backup 03:00.

Bila nama seeder/route/DB berubah, ubah dan uji:
- **Seeder** `AkunNormalSeeder` (`deploy.yml` step seed + docs/AGENTS) → samakan dengan nama baru; seeder `DemoSeeder`, `StressSeeder` pun. Uji: jalankan workflow `seed=true` di staging/lokal `php artisan db:seed --class=<Baru>`; autoload (`composer dump-autoload`, PSR-4 `Database\Seeders\`) dan `DatabaseSeeder` bila memanggilnya.
- **E-mail akun contoh** `normal@kantongajaib.test` di deskripsi input dan seeder.
- **Route**: `deploy/nginx-rewrite.conf` (`/api/`, `/sanctum/`, `/up`) dan `SANCTUM_STATEFUL_DOMAINS`/`dev.sh` proxy `BACKEND_URL`; `frontend/vite.config.ts` proxy; `route:cache` di `release.sh` gagal bila ada closure/nama duplikat → uji `php artisan route:cache` lokal. Jika route diganti dari Indonesia ke Inggris, `vite` proxy, `api.ts`, tes, dan service worker (jika cache pola `/api`) ikut.
- **DB / nama tabel/kolom**: migrasi baru jalan otomatis (`migrate --force`) dan tidak mengganti nama lama bila migrasi lama diedit. Untuk rombak penuh: pilih (a) tulis migrasi `rename` (data produksi terjaga) atau (b) `migrate:fresh` di server (data hilang, wajib backup `deploy/backup-db.sh` dahulu). Uji migrasi dari nol dan dari snapshot data lama. **`DB_DATABASE`/`DB_USERNAME` di `server-setup.sh` hanya dipakai saat `.env` belum ada**; perubahan nama DB tidak otomatis (ubah `.env` server + `backup-db.sh` membaca dari `.env`).
- **Locale**: `.env` server `APP_LOCALE=id` harus diubah manual ke `en` (file tidak ditimpa); `config:cache` perlu dijalankan ulang (sudah di release.sh).
- **Nama situs/domain/cron/backup**: `/etc/cron.d/kantong-ajaib`, `*.bak-kantong`, log `/www/wwwlogs/kantong-ajaib-backup.log`, `/www/backup/kantong-ajaib` — rename bersama.
- Uji menyeluruh: workflow `mode=full` ke staging; cek `/up`, login, `artisan about`, cron backup.

## 5. Masalah kesiapan portfolio

1. **Repo PRIVATE dan tanpa lisensi** — tidak ada `LICENSE` (root) → wajib pilih (MIT disarankan) sebelum publik. `composer.json` mengklaim MIT milik skeleton.
2. **Metadata commit membocorkan e-mail pribadi dan e-mail kantor** (3 identitas) — butuh `git filter-repo --mailmap` atau repo baru.
3. **Gambar referensi berhak cipta pihak ketiga** di `docs/frontend-reference/` (diambil dari Dribbble/Behance/dll.; di riwayat juga):
   - `33 User Interface Design Inspiration - Inspiration & Productivity for Everyone.jpeg`
   - `Expense Tracker Mobile App by Fireart Studio on Dribbble.jpeg`
   - `Finance Mobile App UI_UX Design.jpeg`
   - `Finology - Money Management App Template.jpeg` (140 KB)
   - `Flowza — Fintech Mobile App & AI Finance Insights.jpeg` (nama berisi em-dash, 95 KB)
   - `Payou digital wallet app UI kit.jpeg`
   Hapus dari HEAD **dan** dari riwayat; ganti dengan daftar tautan. Kode/CSS bergaya "Payou" (token UI) perlu atribusi/uji kemiripan.
4. **Domain produksi, user server, path panel hosting** dalam skrip deploy dan dokumen (lokasi di §2); anonimkan/parametrisasi (`vars`/`secrets`) dan jangan pakai domain asli di demo bila tidak mau diserang.
5. **Path lokal `D:\Research\...`** (`ui-compliance-checklist.md:96`, `frontend/e2e/ui-audit.mjs:10`).
6. **README usang/tidak ada**: root tidak ada; backend/frontend README bawaan. `AGENTS.md` mengatakan "Belum ada kode".
7. **Dokumen internal bukan Inggris** (PRD, spec, `catatan-diskusi.md` berisi catatan diskusi mentah, `revision-log.md` 81 KB, `work-log.md`) dan seluruh `docs/` ikut dipublikasikan; putuskan terjemah/arsip/hapus.
8. Berkas sisa: `backend/package.json`, `backend/vite.config.js`, `welcome.blade.php`, `composer.json` `setup/dev` — tidak sesuai arsitektur nyata.
9. Sandi demo lemah literal di seeders/tes dan UI (`ui.tsx:115` kemungkinan placeholder) — beri label "demo only"; jangan seed di produksi publik tanpa penjaga.
10. `ssh-keyscan` tanpa pin fingerprint, `deploy.yml` tanpa `permissions:` minimal; tidak ada workflow CI (tes/lint) — untuk portfolio tambahkan CI pull_request (Pest + oxlint + tsc) dan `permissions: contents: read`. Aksi tidak dipin SHA.
11. Tanpa `CODEOWNERS`, `dependabot.yml`, `SECURITY.md`, `CONTRIBUTING`.
12. Branch usang (`feature/fase-*`, `docs/*`) dan cabang lokal berbahasa Indonesia — rapikan sebelum publikasi (squash ke `main`).
13. Inkonsistensi `.env.example` (locale `en`, `APP_NAME=Laravel`) vs `.env` produksi (`id`, "Kantong Ajaib").

## 6. Pertanyaan / keputusan

1. Publikasikan riwayat penuh (setelah filter-repo) atau repo baru dengan satu commit awal? (Riwayat mengandung gambar berhak cipta dan 3 e-mail.)
2. Nama baru proyek/domain/DB/user server/cron: apa? (Menentukan rename `SITE`, `kantong_ajaib`, `*-kantong`.)
3. Demo publik tetap hidup di domain sekarang? Bila ya, pertahankan nilai domain di repo atau pindah ke `vars`/secret Actions.
4. Rename DB produksi: migrasi rename (data terjaga) atau `migrate:fresh`? Data produksi nyata dipertahankan?
5. Lisensi: MIT / Apache-2.0 / "all rights reserved"?
6. `CLAUDE.md`, `AGENTS.md`, `.github/copilot-instructions.md`: pertahankan sebagai bagian portfolio (terjemahkan, buang "pemilik kosong di JavaScript") atau hapus?
7. `docs/`: terjemahkan semua, simpan sebagian (architecture), atau pindah ke arsip privat? `docs/private/server-access.md` harus tetap lokal.
8. Nama cabang/aturan penamaan Inggris (`phase-N`)? Boleh ubah nama cabang remote?
9. Tambah CI (tes + lint) dan batasi izin workflow?
10. Seeder demo: tetap menyertakan sandi literal atau generate acak dan tampilkan di konsol?
