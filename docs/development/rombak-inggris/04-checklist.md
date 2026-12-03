# 04 — Checklist Rombak Inggris + i18n

Legenda: ⬜ belum · 🟡 sedang/menunggu uji pemilik · ✅ selesai.

## Tracker

| Fase | Status |
| --- | --- |
| R0 Keputusan | ⬜ |
| R1 Jaring pengaman uji | ⬜ |
| R2 Pembersihan pra-rombak | ✅ (kecuali CSS yatim, opsional) |
| R3 Backend nama & nilai | ⬜ |
| R4 Teks tersimpan → kunci | ⬜ |
| R5 Frontend nama & route | ⬜ |
| R6 i18n infrastruktur (ID) | ⬜ |
| R7 Inggris + pemilih | ⬜ |
| R8 Dokumen | ⬜ |
| R9 Portfolio & rilis | ⬜ |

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
- [ ] Rename kelas: VerificationCode, EmailVerification, AccountDefaults, RegularAccountSeeder (+ deploy.yml)
- [ ] Rename variabel Indonesia
- [ ] Migrasi nilai: pockets.kind, kategori kind/system_key, transactions.type, needs.type/pay_method/threshold_unit/freq_unit, allotments.source, event, flags, tipe/grup/mode notifikasi, verdict
- [ ] Rename kolom `leftover_threshold`, `is_shortfall`; kunci JSON API (`utama_*`, `jatah_tokens`, `tekor_used`, `kembalian`)
- [ ] Potret `period_closings.summary`: pemetaan kunci tanpa ubah angka (T5)
- [ ] Trigger utuh; D2 dijalankan (T4)
- [ ] Nama migrasi Indonesia ditangani (aman untuk `migrations`)
- [ ] Golden dipetakan (T1), invarian sama (T2), migrasi naik-turun (T3), salinan DB produksi
- [ ] Suite hijau; rename berkas uji

## R4 Teks tersimpan → kunci
- [ ] Rancang `reason_key` + params, notifikasi `type_key` + params
- [ ] Nama bawaan dan kategori seed dari kunci
- [ ] Kode error API menggantikan ±55 pesan
- [ ] Format `Rp` (5 tempat) dan label/nama berkas CSV
- [ ] Migrasi teks lama + `link` notifikasi; alias route sebagai jaring
- [ ] Label/deskripsi notifikasi keluar dari DB
- [x] T7 tautan lama (hijau di kode; salinan DB produksi belum, butuh akses)

## R5 Frontend nama & route
- [ ] Rename komponen/berkas sesuai glosarium
- [ ] Route Inggris + redirect semua route lama (T6), `/kantong/:kind` dengan kind baru
- [ ] Query param baru + alias lama
- [ ] Kunci storage dipetakan
- [ ] Pencocokan kantong↔kebutuhan lewat id, bukan nama
- [ ] Locale `id-ID` terpusat (7+ tempat); `dayLabel` duplikat disatukan
- [ ] Manifest shortcut PWA, versi service worker
- [ ] `tsc -b`, vitest hijau; `App.test` dipecah per halaman

## R6 i18n infrastruktur (ID)
- [ ] `react-i18next`, `locales/id.json`
- [ ] ±386 string dipindah; 71 interpolasi/plural; 40 kalimat rakitan → satu kunci
- [ ] Galat API dipetakan via kode
- [ ] Format angka/tanggal/bulan per locale (D6/D10)
- [ ] aria-label, judul halaman, toast
- [ ] T11, T12, T13 hijau; tampilan identik (T15)

## R7 Inggris + pemilih
- [ ] `en.json` lengkap
- [ ] `user_settings.locale`; pemilih di Pengaturan; bawaan sesuai D3
- [ ] Email 2 bahasa; ringkasan harian; T14
- [ ] Kategori/nama bawaan bilingual
- [ ] Manifest PWA per bahasa; `.env` server diatur manual
- [ ] Audit layout teks Inggris (nav 5 tab, `.detail dt`, tabel `.rpt`, FAB, chip)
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
- [ ] Butir berkas 07
- [ ] CI (T16), LICENSE, README akar
- [ ] Cadangan produksi + latihan restore
- [ ] Deploy `mode=full`, verifikasi alur utama
- [ ] Merge `develop` → `main`
