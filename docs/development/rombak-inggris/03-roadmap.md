# 03 — Roadmap Rombak Inggris + i18n

Urutan: keputusan → **jaring pengaman uji** → data/backend → frontend → i18n → bahasa Inggris → dokumen → portfolio. Satu fase = satu branch fitur dari `develop`, uji hijau, digabung `--no-ff`. Detail centang di [04-checklist.md](04-checklist.md); strategi uji di [09-strategi-pengujian.md](09-strategi-pengujian.md).

| Fase | Nama | Isi | Bergantung pada |
| --- | --- | --- | --- |
| R0 | Keputusan | Setujui glosarium + D1–D12; catat di revision-log | — |
| R1 | **Jaring pengaman uji** | T1–T10: golden API, invarian ledger, uji migrasi, trigger 2 dialek, potret, kontrak enum, higiene, uji celah cakupan; tag `baseline-pre-overhaul` | R0 |
| R2 | Pembersihan pra-rombak | Perbaiki bug/keanehan yang ditemukan audit (NotificationEngine config, `app.url`, backup OTP, `TransactionDetailPage` type mentah), `system_key` untuk 7 kategori, perbaiki revision-log rusak | R1 |
| R3 | Backend: nama & nilai | Ganti nama kelas/variabel/kolom; migrasi nilai tersimpan (enum, event, flags, kunci JSON, tipe notifikasi); urus trigger (D2); seeder/factory/uji ikut | R2 |
| R4 | Teks tersimpan → kunci | `reason`, notifikasi, nama bawaan → kunci + parameter; kode error API; format `Rp`/CSV di server; migrasi data lama | R3 |
| R5 | Frontend: nama & route | Komponen, route Inggris + redirect lama, query param + alias, storage key, `id-ID` terpusat, nama kantong bukan pengenal, versi service worker | R3 |
| R6 | i18n infrastruktur (ID) | `react-i18next`, seluruh ±386 string ke `id.json`, kalimat rakitan jadi satu kunci, format per locale; UI tidak berubah; T11–T15 | R4, R5 |
| R7 | Bahasa Inggris + pemilih | `en.json`, `user_settings.locale`, pemilih di Pengaturan, email 2 bahasa, manifest PWA, audit layout teks Inggris | R6 |
| R8 | Dokumen | Terjemahkan docs, rename berkas, perbaiki tautan, ganti aturan G27/O5, perbarui AGENTS.md/CLAUDE.md | R7 (mulai bisa setelah R5) |
| R9 | Portfolio & rilis | Berkas 07, README publik, LICENSE, email commit, cadangan, deploy | R8 |
| R10 | Halaman sistem dan galat | 404/403/500, `ErrorBoundary`, respons galat API seragam, teks via i18n (lihat berkas 10) | R7 |
| R11 | Otorisasi (RBAC) dan isolasi data | Peran/izin, Policy, tes isolasi lintas user untuk semua route ber-ID (berkas 10); keputusan peran dari pemilik | R7 (boleh lebih awal) |
| R12 | Struktur berkas dan direktori | Frontend berbasis fitur, alias `@/`, backend Resources/Enums/Actions, bersih-bersih artefak (berkas 10); **disarankan tepat setelah R5, sebelum R6** | R5 |

## Gerbang tiap fase
1. `php artisan test`, `npx vitest run`, `npx tsc -b` hijau; uji tidak dilemahkan tanpa catatan.
2. Revision-log ditulis **sebelum** kode; PRD/spec/arsitektur sinkron.
3. R3, R4, R5: migrasi dilatih di **salinan DB produksi**, naik-turun, T2 sama.
4. Pemilik menguji manual alur utama sebelum merge ke `develop`.
5. Deploy hanya atas permintaan, selalu setelah cadangan.

## Kompatibilitas
- Route/param lama: redirect sampai R9. Tautan notifikasi dan email lama: T6/T7.
- Cache PWA: naikkan versi service worker di R5 dan R7.
- Enum baru diterbitkan serentak dengan frontend baru (satu deploy).

## Perkiraan beban
R1 besar, R2 kecil, R3 sedang, R4 besar (paling berisiko), R5 sedang, R6 besar, R7 sedang, R8 besar tapi mekanis, R9 kecil.
