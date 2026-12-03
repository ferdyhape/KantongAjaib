# Audit K: docs/development, catatan-diskusi, INDEX, frontend-reference

Audit read-only. Semua berkas dibaca penuh dari baris 1. Tidak ada berkas lain yang diubah.

## 0. Ringkasan

| Berkas | Byte / baris | Status | Rekomendasi |
|---|---|---|---|
| docs/INDEX.md | 3.001 / - | Hidup (pintu masuk) | Terjemahkan; jaga marker scaffold |
| development/checklist.md | 2.966 / 37 | Hidup (tracker fase) | Terjemahkan + sinkronkan status |
| development/codebase-map.md | 4.076 / 59 | Hidup, sebagian usang | Tulis ulang setelah rename kode, lalu terjemahkan |
| development/git-workflow.md | 1.870 / 23 | Hidup | Terjemahkan + lengkapi |
| development/roadmap.md | 11.345 / 127 | Hidup + hibrida arsip | Terjemahkan + bersihkan |
| development/work-log.md | 11.862 / 169 | Semi-arsip | Ringkas lalu terjemahkan |
| development/shortcut-checklist.md | 19.673 / 189 | Hidup (aturan kerja, #161) | Terjemahkan bersama kode |
| development/input-ux-checklist.md | 20.313 / 276 | Hidup (#145) | Terjemahkan bersama kode; regenerasi baris/nomor |
| development/ui-compliance-checklist.md | 40.088 / 459 | Hidup (#138) | Terjemahkan bersama kode; ubah aturan bahasa UI |
| development/revision-log.md | 81.592 / 724 | Hidup, append-only | Terjemahkan; perbaiki teks rusak dulu (bagian 4) |
| catatan-diskusi.md | 51.243 / ~424 | Arsip | Lihat bagian 3 |
| development/ui-audit-output/ | 158 berkas | Keluaran audit | Jangan diterjemahkan; arsipkan/abaikan |
| frontend-reference/reference/ | 6 gambar .jpeg | Rujukan pihak ketiga | Tidak diubah |

Total beban terjemahan teks: kira-kira 245 KB (revision-log 33%, catatan-diskusi 21%, ui-compliance 16%).

Catatan penting: hampir semua nama berkas di development/ sudah berbahasa Inggris. Yang perlu di-rename hanya `catatan-diskusi.md`. Beban sebenarnya ada pada isi dan pengenal kode di dalamnya.

## 1. Per berkas

### INDEX.md
1. Peta dokumen; hidup.
2. Istilah: Keputusan #1-#56, "Tidak berlaku - diputuskan YYYY-MM-DD oleh <siapa>".
3. Merujuk `spec/simulasi-satu-bulan.md`, `catatan-diskusi.md`, `prd/...`, `architecture/...`, semua `development/*`, `../AGENTS.md`. Sudah menautkan `rombak-inggris/README.md`.
4. Putus bila di-rename: tautan ke `spec/simulasi-satu-bulan.md`, `catatan-diskusi.md`, dan berkas PRD/architecture yang diganti namanya.
5. Berisi marker `<!-- scaffold:optional-docs ... -->` yang dipakai `scaffold.sh`. Jangan diterjemahkan atau dihapus; cek apakah scaffold.sh membaca nama berkas.
7. Terjemahkan, ubah tautan setelah rename.

### checklist.md
1. Tracker fase 0-9; hidup.
2. Status berbahasa Indonesia ("Kode selesai, menunggu uji manual pemilik", "Sedang dikerjakan") berfungsi sebagai kosakata status baku.
3. MAIL_*, `php artisan test`, `npm test`, ADR-001.
4. Menaut ke roadmap, git-workflow, revision-log, work-log (relatif, aman selama nama tetap).
5. Legenda emoji; kosakata status harus diganti serempak.
Usang: Fase 0 masih "Sedang dikerjakan" padahal selesai. #176 menyatakan status Fase 1-6 sudah disinkronkan, jadi verifikasi ulang. Mengacu OTP (#174) tidak lengkap.
7. Terjemahkan + sinkronkan.

### codebase-map.md
1. Peta kode; hidup tetapi berantakan (bagian "Uji" bercampur catatan fase).
2. -
3. Banyak nama Indonesia yang akan berubah: JatahPage, TagihanPage, CatatSheet, Riwayat, RiwayatPage, TabunganPage, LaporanPage, NotifikasiPage, NotifikasiPrefsPage, TutupBulanPage, RiwayatPeriodePage, PeriodeSummary; route `/riwayat`, `/api/notifications`, `/api/reports`; kunci localStorage `kantong-theme`; akun `demo@kantongajaib.test`/`password`; seeder; `./dev.sh`.
Usang: `theme.ts` dan pengalih tema (dihapus #101).
7. Tulis ulang setelah rename kode (jadi sumber nama baru), lalu terjemahkan.

### git-workflow.md
1. Alur cabang; hidup (ditegaskan ulang di #176).
3. Path lokal keras `/home/ferdyhape/Project/Keuangan-Token`, remote `git@github.com:ferdyhape/Kantong-Ajaib.git`, cabang `docs/kerangka-dokumen`, commit `be33697`, strategi #62 (main/develop/feature, `--no-ff`).
5. Format pesan commit masih `<!-- FILL -->`; penanda `(assumed, confirm)`. Konvensi nama cabang untuk rombak (`docs/rencana-inggris-i18n`, dll.) belum ada.
7. Terjemahkan; hapus path pribadi; isi format commit (bahasa Inggris + trailer Co-authored-by).

### roadmap.md
1. Fase 0-9 plus Fase Terakhir (deploy); hidup tapi hibrida arsip.
2. Dompet Utama, Kantong Sisa, Kantong Token, Tekor, Tabungan (pecahan), Jatah, Tutup Bulan, Pinjaman (semua harus mengikuti glosarium 02-glosarium.md).
3. Domain `kantong-ajaib.ferdyhape.com`, aaPanel, GitHub Actions, `deploy.yml`/`deploy.sh`. Judul Fase 3 rusak (literal `` `n `` tempat baris baru).
Usang: bagian deploy ("mysqldump harian lewat cron") bertentangan dengan #134, #152, #155; kotak Fase 0 belum dicentang padahal selesai; dark mode/pengaturan tampilan (#97 dibatalkan #101).
4. Menaut PRD README dan ADR-001.
7. Terjemahkan setelah dibersihkan.

### work-log.md
1. Log kerja kronologis; semi-arsip.
3. Rujukan `scaffold.sh --check`. Teks rusak: "rontend/src/styles/tokens.css" (huruf f hilang).
Struktur: bagian "Cara Mengisi" (templat) berada di tengah berkas sehingga urutan terganggu; format tanggal campur ("-" dan "-" panjang); entri tidak sepenuhnya berurutan; banyak entri mikro UI (Topbar v6/v7/v8) bernilai rendah.
7. Ringkas (pangkas entri mikro UI) lalu terjemahkan; atau arsipkan, karena isinya tumpang tindih dengan revision-log.

### shortcut-checklist.md (hidup, #161, dibuat 2026-12-03)
1. Aturan pintasan S01-S23 dan M1-M5.
3. Parameter URL bergantung pada nama Indonesia: `/tagihan?bayar=<need_id>`, `?pindah=`, `?tarik=1`, `?kembalikan=1`, `/?catat=token`, fungsi `openCatat(preset)`. Komponen: CatatSheet, TagihanPage, TabunganPage, KebutuhanPage, KebutuhanDetailPage, KantongPage, PocketDetailPage, TutupBulanPage, NotifikasiPage. Token `--shortcut-*`.
5. Label tombol Indonesia (Bayar, Lunasi, Cicil, Catat lagi, Tarik, Kembalikan, "Lihat semua", "Tampilkan lebih banyak") adalah bagian aturan; harus diganti sama persis dengan kunci i18n. Merujuk nomor "aturan keras" AGENTS.md (1, 2, 3, 6, 7, 8, 10) dan `04-design-system.md` bagian "Pintasan #161".
Inkonsistensi: M1-M5 bertanda "usulan, belum dibangun" padahal `openCatat` sudah sebagian dibangun; S12-S14 masih `[ ]`; status `[x]` untuk #162/#163/#165/#167/#168.
7. Terjemahkan bersamaan dengan rename route/komponen; ganti teks UI dengan kunci i18n.

### input-ux-checklist.md (hidup, #145)
1. 70 baris I01-I70, komponen K1-K12 (Stepper, DayGrid, HourPicker, DateField, MonthStepper, PresetChips, PasswordField, SearchField, FilterSheet, TimezonePicker).
3. Nama berkas Indonesia dan nomor baris yang sudah basi: CatatSheet, JatahPage, KebutuhanPage, TabunganPage, TagihanPage, TutupBulanPage, SettingsPage, NotifikasiPrefsPage, LogPage, RiwayatPage, KantongPage, LaporanPage, LoginPage, ui.tsx. Kunci pengaturan: `period_start_day`, `salary_day`, `salary_estimate`, `notification_email`, `default_send_hour`, `kantong_sisa_threshold`.
5. Teks UI yang dikutip: "Lainnya", "Hari ini/Kemarin", "Semua saldo", "Pas", "Lunasi", "Bagi rata", "Semua sisa", "Tukar". T-I6: label "Other" menjadi "Lainnya" (mesti dipikir ulang untuk i18n).
Usang: T-I3 (daftar/lupa sandi) masih "menunggu" padahal #146 sudah mengimplementasikannya; status T-I7 ambigu; nomor baris basi.
7. Terjemahkan; regenerasi kolom berkas:baris setelah rename.

### ui-compliance-checklist.md (hidup, #138, 40 KB)
1. Aturan A-Q, cek statis G01-G27, cek browser R1-R12, inventori halaman P01-P25, temuan T-01..T-16.
3. Inventori route Indonesia: `/kantong/:kind`, `/jatah`, `/tabungan`, `/tabungan/:id`, `/riwayat`, `/riwayat/:id`, `/kebutuhan/:id`, `/tagihan`, `/tutup-bulan`, `/tutup-bulan/saldo`, `/laporan`, `/laporan/:bagian`, `/log`, `/log/:id`, `/riwayat-periode`, `/riwayat-periode/:id`, `/riwayat-periode/:id/saldo`, `/pengaturan`, `/pengaturan/kebutuhan`, `/pengaturan/notifikasi`, `/notifikasi`, `/daftar`, `/lupa`, `/atur-ulang`, `/cari`, `/?catat=1`. Berkas: Beranda.tsx, KantongPage.tsx, JatahPage, dsb. Helper `Amt`, `rpShort`, `tokPalet`, `backTarget()`, `originLabel()` (Shell.tsx), `kantong-authed`. Akun `demo@/stress@kantongajaib.test`, `StressSeeder`. Path `docs/development/ui-audit-output/`. Path Windows keras `D:\Research\Kantong-Ajaib\frontend`.
5. Aturan yang harus DIBALIK/ditulis ulang: G27/O5 mewajibkan "bahasa antarmuka Indonesia" dan "tidak ada istilah generik (Items, Records)". Setelah i18n, aturan menjadi: semua teks lewat kunci i18n, kedua bahasa lengkap. Matriks 25 halaman x 11 grup hampir seluruhnya `[ ]`.
Usang/inkonsisten: `e2e/ui-audit.spec.ts` "belum dibuat" sementara log menyebut `ui-audit.mjs` dan `btn-audit.mjs`; G24 bertentangan dengan `04-design-system.md`; rujukan "baris 70/82" di 04-design-system basi; S8/S9/B13 n/a (tanpa dark mode, #101).
7. Terjemahkan; tabel route diperbarui otomatis dari App.tsx setelah rename.

### revision-log.md (hidup, append-only, 81,6 KB, 724 baris)
Lihat bagian 4.

## 2. Tautan dan nama yang putus saat rename
- INDEX.md ke `catatan-diskusi.md`, `spec/simulasi-satu-bulan.md`, PRD/architecture bernama Indonesia.
- Tautan silang antar-checklist/roadmap/git-workflow/revision-log/work-log (aman jika nama development/* tidak berubah).
- Tautan ke `../architecture/04-design-system.md` (jangan sampai ditulis "4-design-system.md", lihat korupsi #164), `../prd/...`, `../spec/specification.md`, `../AGENTS.md`.
- Marker `scaffold:optional-docs` dan `scaffold.sh --check` (mungkin memeriksa nama berkas).
- `docs/development/ui-audit-output/` (path dipakai skrip audit dan checklist).
- `rombak-inggris/*` memakai nomor-nama Indonesia (`01-temuan-scan.md`, `02-glosarium.md` ... `08-keputusan-terbuka.md`) dan akan ikut diganti jika bagian itu juga dialihbahasakan.
- Kutipan nomor keputusan (#n) lintas dokumen: wajib stabil.

## 3. catatan-diskusi.md (arsip, 51 KB)
1. Catatan brainstorming 2026-11-29 s.d. 12-01, sumber Keputusan #1-#56. Judul menyatakan "belum ada keputusan teknis, belum ada kode" (tidak lagi berlaku, tetapi disengaja tetap apa adanya sesuai INDEX).
Struktur: konsep token; tabel Pertanyaan Terbuka (kode ID: 1, 1b, 2a-2ae, 3-9 dst, ~60 baris); "Belum Dibahas"; "Arah Desain Sementara"; "Log Keputusan" #1-#56.
2. Istilah unik: Kantong Sisa, Kantong Tekor, Kantong Tabungan (pecahan), Dompet Utama, kebutuhan, jatah token, kembalian, tekor, Jenis Transaksi (Masuk/Keluar/Pindah), Tutup Bulan, pinjaman, susulan, append-only.
3. Tidak merujuk kode. Merujuk silang "keputusan N" dan "pertanyaan 2ab" (ID alfanumerik yang harus dipertahankan).
Anomali: keputusan #13 diletakkan DI AKHIR (setelah #56) padahal seharusnya di antara #12 dan #14; sebagian tabel pertanyaan masih "Belum dijawab" padahal tercakup keputusan 38-51 (ada catatan penjelas di atasnya); kalimat "Status: brainstorming" usang.
4. Tautan putus: dirujuk dari INDEX dan spec; nama berkas Indonesia.
7. Rekomendasi: terjemahkan penuh bila ingin set dokumen Inggris utuh untuk portfolio (beban terbesar kedua, banyak istilah domain yang harus selaras dengan glosarium); alternatif hemat: biarkan arsip berbahasa Indonesia dengan banner Inggris dan ringkasan 1 halaman. Saran: terjemahkan penuh karena murah dan tidak berisiko kode; urutkan #13 ke tempat yang benar.

## 4. revision-log.md khusus
- Struktur: header, "Kapan Entri Wajib", "Setelah Mencatat", "Cara Mengisi" (templat `## YYYY-MM-DD - <topik>` dengan bidang Jenis/Konteks/Pernyataan/Keputusan/Dokumen yang diperbarui/Dampak kode). Pedoman: terbaru di ATAS.
- Nomor terakhir: **#177** (Rencana rombak Inggris dan multi bahasa, di baris 719). Rentang bernomor ada #94-#177.
- Urutan: kacau. Dari atas: #124, #125 (+ sub-butir #126/#127), #143 turun ke #128, #121-#117, entri bertanggal 2026-12-02 (#116-#109), 2026-12-01 (#108 ... kerangka), lalu #144-#147 sebagai `###`, kemudian #148-#177 NAIK (terbaru di BAWAH), melanggar aturan "terbaru di atas".
- Lompat/ganda/terbalik: #122 dan #123 tidak ada sebagai entri (hanya sela `---`; #126/#127 menumpang di #125); #139 punya addenda terpisah ("lanjutan"); #163 muncul sebelum #162; #144/#145 berada di tengah entri lama; nomor <#94 tinggal di spec (#1-#93) dan catatan-diskusi (#1-#56). Tidak ada nomor ganda sebagai judul entri utama.
- Format judul bercampur: `## #NNN - judul`, `## #NNN · tgl · judul`, `### #NNN - ...`, `## tgl - judul (#NNN)`, `## tgl - judul`, `## #NNN - ...` dengan em dash; tidak konsisten antar entri.
- Teks rusak (escape backslash tertelan; karakter kontrol di baris 182, 183, 299, 621): #130 ("otification_groups", "otification_types", "otification_prefs", "otifications", "otifications:run", "imezone"), #128 ("req_times", "llotment_items"), #108 ("und" untuk fund, "heme.ts", "okens.css"), #144 ("karakter n literal"), #164 ("uth-card", "4-design-system.md"). Pulihkan menjadi notification_groups, notification_types, notification_prefs, notifications, notifications:run, timezone, allotment_items, fund, theme.ts, tokens.css, auth-card, 04-design-system.md SEBELUM menerjemahkan. #157 dan #149 adalah catatan insiden serupa.
- Rujukan kode yang akan berubah: tabel `categories, needs, pockets, pocket_logs, transactions, allotments, allotment_items, allotment_templates, period_closings, bill_due_overrides, bill_reminders, notification_*`; artisan `account:create`, `account:reset-password`, `notifications:run`; route `/api/transactions`, `/api/transfers`, `/api/log`; env `BACKUP_EMAILS`, `REGISTRATION_ENABLED`, `FRONTEND_URL`, `MAIL_*`; seeder `DemoSeeder`, `StressSeeder`, `AkunNormalSeeder`; deploy `deploy.yml`, `deploy/release.sh`, `deploy/server-setup.sh`, `deploy/nginx-rewrite.conf`; komponen `PageTitle` (#173), `SHOW_BACK_LINK`, `openCatat`.
- Entri baru #173-#177 menambah konteks: #174 OTP (mengubah #76), #176 dokumen disesuaikan + kembali ke git-workflow #62, #177 rencana rombak.
- Sifat: jejak audit ("tidak pernah dihapus diam-diam") jadi JANGAN hapus entri.
- Saran perlakuan: (a) terjemahkan penuh entri keputusan substantif (#94-#110, #124-#138, #145-#150, #155, #161-#162, #172, #174-#177); (b) ringkas satu baris entri mikro UI (#111-#121, #139-#144, #151-#154, #164-#171) dengan #n sebagai jangkar; (c) JANGAN ubah nama/identifier kode lama di isi entri sejarah, tambahkan catatan "nama lama -> nama baru" di bagian atas atau lewat tabel pemetaan, sebab entri menggambarkan kondisi pada saat itu; (d) urutan biarkan, tetapi tambahkan indeks di atas yang mencantumkan #n -> baris; (e) entri baru "rombak" cukup dicatat per fase (R0-R7).

## 5. frontend-reference
Hanya `docs/frontend-reference/reference/`: 6 gambar .jpeg rujukan pihak ketiga (33 User Interface Design Inspiration, Expense Tracker Mobile App by Fireart Studio on Dribbble, Finance Mobile App UI_UX Design, Finology - Money Management App Template, Flowza Fintech Mobile App & AI Finance Insights, Payou digital wallet app UI kit). Nama berkas bergantung spasi/karakter khusus (em dash). Tidak diterjemahkan; pertimbangkan atribusi/lisensi untuk portfolio publik (gambar milik pihak ketiga).

## 6. Aturan proses yang harus diperbarui bersama kode
1. Tabel route P01-P25 (ui-compliance) mengikuti `App.tsx`; `backTarget()`/`originLabel()` di Shell.tsx.
2. G27/O5 (bahasa UI Indonesia) menjadi aturan i18n.
3. Parameter URL pintasan (`?bayar=`, `?pindah=`, `?tarik=`, `?kembalikan=`, `?catat=`), dan nilai `link` notifikasi dari backend (#175 sudah memigrasi tautan lama).
4. Label UI di tiga checklist -> kunci i18n.
5. Kunci penyimpanan: `kantong-theme`, `kantong-authed`, `kantong-font`, sessionStorage.
6. Akun seeder `@kantongajaib.test`.
7. Format commit/cabang di git-workflow.
8. Pemeriksa `scaffold.sh` terhadap INDEX.

## 7. Usulan nama berkas Inggris
- `catatan-diskusi.md` -> `discussion-notes.md` (satu-satunya rename wajib).
- Semua berkas development/* tetap. INDEX.md tetap. frontend-reference tetap.
- `rombak-inggris/` -> `english-i18n-migration/` (opsional); `01-temuan-scan.md` -> `01-scan-findings.md`, `02-glosarium.md` -> `02-glossary.md`, `03-roadmap.md`, `04-checklist.md`, `05-migrasi-data-dan-risiko.md` -> `05-data-migration-and-risks.md`, `06-arsitektur-i18n.md` -> `06-i18n-architecture.md`, `07-kesiapan-portfolio.md` -> `07-portfolio-readiness.md`, `08-keputusan-terbuka.md` -> `08-open-decisions.md`.
- Pertimbangkan `development/` ke `development/` (tetap).

## 8. Pertanyaan/keputusan untuk pemilik
1. revision-log: terjemahkan penuh atau ringkas entri mikro? Pertahankan identifier lama di entri sejarah (dengan tabel pemetaan)?
2. catatan-diskusi: terjemahkan penuh atau banner saja?
3. Perbaiki teks rusak dan urutan (#13 di catatan-diskusi, #162/#163, #122/#123) sekarang atau biarkan?
4. work-log: arsipkan atau terjemahkan?
5. Halaman checklist: apakah tracker perlu fase R0-R7 baru, atau tetap fase produk?
6. Label teks UI di checklist: kutip kunci i18n atau teks Inggris?
7. Apakah ui-audit-output (158 berkas) perlu dibersihkan/di-.gitignore sebelum portfolio?
8. Hapus path/akun pribadi (ferdyhape, D:\Research, kantongajaib.ferdyhape.com) dari dokumen publik?
9. Atribusi gambar frontend-reference untuk repositori publik?
