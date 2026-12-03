# 06 — Arsitektur i18n

## Frontend
- Pustaka: `react-i18next` + `i18next`. Berkas `src/locales/id.json`, `src/locales/en.json`; namespace per area (common, home, pockets, allotment, bills, savings, reports, settings, auth, errors).
- Kunci bermakna (`pockets.main.title`), bukan teks sebagai kunci. Interpolasi + plural (`{{count}}`).
- **Format** lewat `Intl.NumberFormat` / `Intl.DateTimeFormat` memakai locale aktif (D10: EN `Rp 1,250,000`; D11: EN `K/M/B`, ID `rb/jt/M`). `money.ts`, `ui.tsx` `monthName`, `LaporanPage.short()` dan `dayLabel` (duplikat di ~6 berkas) dipusatkan. `nominal.ts` (`parseNominal`) mengikuti pemisah locale dan diuji (D12). Mata uang: rupiah tetap (D6).
- Locale aktif: dari `user_settings.locale`; sebelum masuk: dari `localStorage`/bahasa browser, cadangan Inggris (D3). Perubahan di Pengaturan berlaku seketika.
- Kalimat dirakit dari potongan (±40, mis. `dueNote`, perbandingan periode, aria-label preferensi notifikasi, teks Bagikan, hasil kalkulator) menjadi satu kunci berparameter; yang memuat `<br/>`/tautan memakai `Trans`. Toast lewat `meta.success` dipetakan ke kunci.
- Pencocokan kantong↔kebutuhan lewat id, bukan nama, sehingga nama tampil boleh diterjemahkan.
- Manifest PWA per bahasa (`lang`, nama, shortcut); service worker dinaikkan versinya.
- Pemeriksaan otomatis: skrip/ESLint yang gagal bila ada teks literal di JSX/atribut (`aria-label`, `title`, `placeholder`) di luar berkas locale; uji paritas kunci id ↔ en.
- Judul halaman, aria-label, toast, dialog konfirmasi ikut diterjemahkan.

## Backend
- **Kode error, bukan kalimat:** respons error berbentuk `{ "code": "pocket.insufficient_balance", "params": {...} }`; frontend memetakan ke teks. Validasi Laravel memakai `lang/` (en, id) sebagai cadangan.
- `user_settings.locale` (`id`|`en`); middleware menetapkan `App::setLocale` dari pengguna (atau header `Accept-Language` untuk pra-login).
- **Email** (`VerificationCode`, notifikasi, ringkasan harian): satu templat Blade per surel di `resources/views/mail/` (bukan direktori per locale); teks dan subjek dari `lang/{id,en}/mail.php` lewat `__()` dengan locale penerima (`Mailable::locale`).
- Mata uang dan zona waktu: tidak berubah.

## Data tersimpan
Aturan: **simpan fakta, bukan kalimat.**
| Data | Sekarang | Rancangan |
| --- | --- | --- |
| `pocket_logs.reason` | kalimat Indonesia (13 literal) | `reason_key` + `reason_params` (JSON) untuk baris baru; baris lama dibaca lewat pemetaan kalimat→kunci, tidak diubah (D2=A) |
| `notifications.title/body` | kalimat jadi | `type_key` + `params`; teks dibuat saat tampil/kirim sesuai locale penerima |
| `notifications.link` | path Indonesia | path baru; param baru |
| `notification_groups/types.label/description` | Indonesia | dihapus dari DB; label dari `lang/` berdasarkan `key` |
| Nama bawaan (Dompet Utama, Kantong Sisa) | string | tampil dari kunci `kind` (bukan dari `name`) bila `name` bawaan; nama buatan pengguna tetap |
| Kategori seed | string | 7 kategori diberi `system_key` (D13) → label terjemahan; kategori buatan pengguna tetap apa adanya |
| Potret periode | JSON dengan label | kunci stabil; label saat tampil |

**Tidak diterjemahkan:** nama kebutuhan, catatan, nama tabungan, dan semua input pengguna.

## Dampak ke PRD
Perlu aturan baru di modul 10 (Akun & Pengaturan): bahasa antarmuka per pengguna, bawaan, dan bahwa data buatan pengguna tidak diterjemahkan. Dicatat di revision-log saat R0.
