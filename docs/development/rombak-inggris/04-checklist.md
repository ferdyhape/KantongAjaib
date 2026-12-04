# 04 — Checklist Rombak Inggris + i18n

Legenda: ⬜ belum · 🟡 sedang/menunggu uji pemilik · ✅ selesai.

## Tracker

| Fase | Status |
| --- | --- |
| R0 Keputusan | ⬜ |
| R1 Jaring pengaman uji | ✅ |
| R2 Pembersihan pra-rombak | ✅ (kecuali CSS yatim, opsional) |
| R3 Backend nama & nilai | ✅ (R3a–R3d, lokal) |
| R4 Teks tersimpan → kunci | ✅ (sisa surel/kolom label/note snapshot selesai di R7 backend) |
| R5 Frontend nama & route | ✅ (lokal) |
| R6 i18n infrastruktur (ID) | ✅ |
| R7 Inggris + pemilih | ⬜ |
| R8 Dokumen | ✅ |
| R9 Portfolio & rilis | 🟨 persiapan HEAD selesai; riwayat git, backup, deploy, merge belum |
| R10 Halaman sistem dan galat | ✅ |
| R11 RBAC dan isolasi data | ✅ |
| R12 Struktur berkas dan direktori | ✅ |

Pemindaian: ✅ 11 audit per berkas selesai (folder `audit/`).

## R0 Keputusan
- [ ] Glosarium disetujui (02)
- [ ] D1–D12 dijawab (08)
- [ ] Revision-log mencatat keputusan
- [ ] Branch fitur dari `develop`

## R1 Jaring pengaman uji
- [x] T9 (sebagian) helper global → `tests/Helpers.php`; factory dan pembekuan waktu menyusul
- [x] T1 golden snapshot API (17 endpoint GET, skenario kanonik)
- [x] T2 (sebagian) invarian ledger di `Safety/LedgerInvariantTest`; salinan DB produksi menyusul
- [x] T3 uji migrasi naik-turun (juga hijau di MySQL lokal)
- [x] T4 trigger diuji di SQLite dan MySQL lokal
- [x] T5 potret periode lama beku
- [ ] T8 kontrak enum lintas lapisan
- [x] T10 celah cakupan (SettingsPage Cadangan, CatatSheet, Tagihan, Auth, Tabungan, Jatah, tipe notifikasi): AuthPages, CatatSheet, JatahPage, TabunganPage, TagihanPage, SettingsPage, ResetPassword, tipe notifikasi, `period_start_day`≠1
- [ ] `tests/Unit` untuk PocketBalance, Ledger, ShortfallPlanner, PeriodService, Report
- [ ] Semua hijau; tag `baseline-pre-overhaul`

## R2 Pembersihan pra-rombak
- [x] `NotificationEngine::config` urutan prioritas (bug?) diputuskan + diuji
- [x] `NotificationMailer` memakai `frontend_url`
- [x] Backup: tabel OTP masuk `SKIP`; ekspor semua pengguna ditinjau
- [x] `TransactionDetailPage` tidak menampilkan `type` mentah
- [x] `system_key` untuk 7 kategori seed
- [x] Revision-log: perbaiki teks rusak (#108, #128, #130, #144, #164), catat urutan/nomor hilang
- [ ] Kelas CSS yatim dibersihkan (opsional)

## R3 Backend nama & nilai
- [ ] Revision-log sebelum kode
- [x] Rename kelas: VerificationCode, EmailVerification, AccountDefaults, RegularAccountSeeder (+ deploy.yml)
- [x] Rename variabel Indonesia
- [ ] Migrasi nilai: pockets.kind, kategori kind/system_key, transactions.type, needs.type/pay_method/threshold_unit/freq_unit, allotments.source, event, flags, tipe/grup/mode notifikasi, verdict
- [ ] Rename kolom `leftover_threshold`, `is_shortfall`; kunci JSON API (`utama_*`, `jatah_tokens`, `tekor_used`, `kembalian`)
- [ ] Potret `period_closings.summary`: pemetaan kunci tanpa ubah angka (T5)
- [ ] Trigger utuh; D2 dijalankan (T4)
- [ ] Nama migrasi Indonesia ditangani (aman untuk `migrations`)
- [ ] Golden dipetakan (T1), invarian sama (T2), migrasi naik-turun (T3), salinan DB produksi
- [x] Suite hijau; rename berkas uji

## R4 Teks tersimpan → kunci
- [x] Rancang `reason_key` + params (`pocket_logs.reason_key/reason_params`), notifikasi `type_key` + `params`
- [x] Nama bawaan dan kategori seed dari kunci (`backend/lang/{id,en}/defaults.php`)
- [x] Kode error API menggantikan ±55 pesan (`lang/en/errors.php` + `frontend/src/api/errorMessages.ts` sementara sampai R6; tes kontrak)
- [x] Format `Rp` (`Support\Money::rp`) dan label/nama berkas CSV (`lang/{id,en}/csv.php`)
- [x] Migrasi notifikasi lama (turunkan params, idempoten); log lama append-only tidak diubah (D2=A, dibaca apa adanya)
- [x] Label/deskripsi notifikasi keluar dari DB — migrasi baru `2026_12_06_110000_drop_notification_label_columns` menghapus `notification_groups.label` dan `notification_types.label/description` (R7 backend)
- [x] Teks surel (kode verifikasi, reset kata sandi, notifikasi, ringkasan harian) dan `unpaid_token_bills[].note` di snapshot tutup bulan — selesai di R7 backend (snapshot baru menyimpan `note_key`; snapshot lama tetap terbaca lewat `SnapshotVocab`)
- [x] T7 tautan lama (hijau di kode; salinan DB produksi belum, butuh akses)

## R5 Frontend nama & route
- [x] Rename komponen/berkas sesuai glosarium
- [x] Route Inggris + redirect semua route lama (T6), `/kantong/:kind` dengan kind baru
- [x] Query param baru + alias lama
- [x] Kunci storage dipetakan
- [ ] Pencocokan kantong↔kebutuhan lewat id, bukan nama
- [x] Locale `id-ID` terpusat (7+ tempat); `dayLabel` duplikat disatukan
- [x] Manifest shortcut PWA, versi service worker
- [x] `tsc -b`, vitest hijau; `App.test` dipecah per halaman

## R6 i18n infrastruktur (ID)
- [x] `react-i18next`, `locales/id.json`
- [x] ±386 string dipindah; 71 interpolasi/plural; 40 kalimat rakitan → satu kunci (755 kunci)
- [x] Galat API dipetakan via kode (`errorMessages.ts`/`reasonMessages.ts` dilebur ke katalog)
- [x] Format angka/tanggal/bulan per locale (D6/D10) — `lib/format.ts`, `money.ts`, `amountInput.ts`
- [x] aria-label, judul halaman, toast
- [x] T11, T12, T13 hijau; tampilan identik (T15)

## R7 Inggris + pemilih
- [x] `en.json` lengkap (paritas kunci/variabel dengan `id.json` diuji di `locale.test.ts`)
- [x] Sisi frontend: pemilih ID/EN di Pengaturan (tersimpan lewat API settings `locale`) dan di halaman auth (localStorage); urutan bahasa akun > localStorage > `navigator.language`, bawaan en (D3). Kolom `user_settings.locale` = sisi backend (sudah ada, lihat di bawah)
- [x] Backend: `user_settings.locale` (migrasi `2026_12_06_100000`, default `id` untuk akun lama; `config/locales.php`); GET/PUT `/api/settings`, `/api/me`, login, verifikasi email, dan register (`locale` opsional) memakai `locale`; middleware `SetLocale` (pengguna > Accept-Language > en); pesan galat API diterjemahkan (`lang/{id,en}/errors.php`)
- [x] Email 2 bahasa (kode verifikasi, reset kata sandi, notifikasi, ringkasan harian) lewat Mailable + Blade `resources/views/mail/*` dan `lang/{id,en}/mail.php`; ringkasan harian; T14 (`tests/Feature/Safety/LocaleTest.php`: paritas kunci id/en, validasi locale, roundtrip settings, Accept-Language, galat terjemahan, render email per bahasa)
- [x] Kategori/nama bawaan bilingual — disemai saat daftar sesuai locale pengguna; mengganti bahasa kemudian tidak mengubah nama yang sudah tersemai
- [ ] Sisa backend yang sengaja tidak diubah: teks CLI/seeder (perintah konsol, `DemoSeeder`, `StressSeeder`) tetap Indonesia karena untuk operator; pesan validasi bawaan Laravel belum punya `lang/id/validation.php` (locale id memakai teks Inggris bawaan)
- [x] Manifest PWA: berkas statis berbahasa Inggris sebagai cadangan; manifest per bahasa dibuat saat runtime (blob, hanya produksi) termasuk judul shortcut. `.env` server diatur manual (belum)
- [x] Audit layout teks Inggris (nav 5 tab, `.detail dt`, tabel `.rpt`, FAB, chip) — CSS dibuat aman untuk teks panjang (blok R7 di `index.css`); verifikasi visual manual belum
- [ ] Uji manual penuh EN dan ID

## R8 Dokumen
- [ ] Terjemahkan PRD, spesifikasi, arsitektur, development
- [ ] Rename berkas; perbaiki tautan relatif dan rujukan "Spesifikasi bagian N"
- [ ] Nomor keputusan tidak berubah; selesaikan nomor ganda/lompat
- [ ] Hapus konten usang (#76, "tiga rilis", `FILL`, #97)
- [ ] Ganti aturan G27/O5 dengan aturan i18n; perbarui tabel route P01–P25 dan tiga checklist
- [ ] Perbarui INDEX, AGENTS.md, CLAUDE.md, copilot-instructions, README, codebase-map
- [ ] `catatan-diskusi.md` dan `work-log.md`: arsipkan (D5)

## R9 Portfolio & rilis
- [x] Persiapan HEAD berkas 07 selesai (#207); butir riwayat git tetap terbuka
- [ ] Pembersihan riwayat git (D5): rencana tertulis di berkas 11, BELUM dijalankan
- [x] CI (T16) diperbaiki (belum bisa dijalankan di sini), LICENSE MIT, README akar/backend/frontend Inggris
- [ ] Cadangan produksi + latihan restore
- [ ] Deploy `mode=full`, verifikasi alur utama
- [ ] Merge `develop` → `main`

## R10 Halaman sistem dan galat (berkas 10)
- [x] Respons galat API seragam (401/403/404/405/419/422/429/500) + kode stabil; 500 tanpa jejak. `lang/id/validation.php` ikut dibuat
- [x] `APP_DEBUG=false` bawaan `.env.example` diverifikasi tes (nilai produksi sebenarnya tetap dicek saat deploy)
- [x] Halaman 404, 403 (`/forbidden`), 500, offline; route tak dikenal (sudah masuk) menampilkan 404. Tamu tetap ke halaman masuk. 403 dari API berupa toast, belum pengalihan ke halaman 403
- [x] `ErrorBoundary` tingkat atas (`main.tsx`) dan per rute (`Shell`)
- [x] Interseptor `api.ts`: 401 mengosongkan sesi (URL dipertahankan, kembali setelah masuk), 419 ambil CSRF lalu ulang sekali, 403/5xx toast, jaringan gagal menjadi status offline
- [x] Teks lewat i18n; tes tiap kode galat (backend `ApiErrorsTest`, frontend `system.test.tsx`)

## R11 RBAC dan isolasi data (berkas 10)
- [x] Keputusan peran/izin dari pemilik dicatat (08 D16 + revision-log #202/#203)
- [x] `users.role` + tabel `user_permissions` (akun `BACKUP_EMAILS` dimigrasi jadi izin `backup.export`); middleware `permission:` menggantikan `EnsureCanBackup`; perintah `access:grant`/`access:revoke`
- [ ] Policy per model milik user: sengaja dilewati (lookup lewat relasi user + `findOrFail` sudah 404 dan lebih sederhana, lihat D16); ID di body di-scope lewat relasi/`exists` ber-scope
- [x] Tes sapuan: semua route ber-ID memberi 404 untuk data user lain; gagal bila ada route baru tak terdaftar
- [x] Tes ID asing di body, tes peran (403), tes akses backup, tes anti-eskalasi diri
- [x] PRD/spesifikasi/arsitektur sinkron (tidak ada bagian RBAC yang perlu diubah; glosarium diperbarui)

## R12 Struktur berkas dan direktori (berkas 10)
- [ ] Frontend: `src` berbasis fitur + alias `@/`; tes berdampingan; `git mv` tanpa ubah isi
- [ ] Pecah berkas besar (`ui.tsx`, `api.ts`, `App.test.tsx`) tanpa ubah perilaku
- [ ] Backend: `Http/Resources`, `Enums`, `Policies`, `Actions`/Services per domain; controller besar dipangkas
- [ ] Bersihkan artefak (`vite.log`, `dist`, `.env` di-ignore; `backend/vite.config.js`/`package.json` dicek)
- [ ] Codebase-map, arsitektur, AGENTS.md diperbarui
- [ ] Gerbang: tes + build + PWA hijau
