# 09 — Strategi Pengujian untuk Rombak

Sumber: [audit D](audit/D-tests.md) (inventaris tiap test case, peta cakupan, titik pecah). **Baseline 2026-12-03:** backend 65 uji / 595 asersi lulus; frontend 27 uji / 5 berkas lulus.

## Masalah
1. Hampir semua uji memegang nilai Indonesia (enum, nama kategori/kantong seed, pesan server, teks UI). Rename akan memecahkan semuanya, sehingga **uji lama tidak bisa dipakai sebagai bukti bahwa perilaku tetap**.
2. Tidak ada jaring pengaman untuk hal yang paling berbahaya: saldo/ledger, migrasi data, trigger append-only, potret periode, tautan lama.
3. Cakupan frontend tipis; e2e hanya skrip audit tanpa asersi.

## Prinsip
- **Satu sumbu per langkah:** nama DB → API → UI → teks. Jaring pengaman hijau **sebelum**, sama **sesudah**.
- Uji lama dipakai sebagai oracle; rename nilai di uji dilakukan mekanis bersama kode (satu commit per sumbu), bukan menulis ulang logika.
- Rename **berkas** uji dilakukan terpisah dari perubahan isi (`git mv` saja) agar riwayat terjaga, dan setelah rename kode.
- Jalankan keduanya tiap sumbu: `php artisan test` (backend, ±23 dtk) dan `npx vitest run` + `npx tsc -b` (frontend).

## Uji yang ditambah PERTAMA (fase R1, sebelum menyentuh kode)
Urut prioritas; semuanya harus hijau pada kode sekarang, lalu ditandai (tag baseline).

| # | Uji | Melindungi |
| --- | --- | --- |
| T1 | **Golden snapshot respons API** untuk satu skenario kanonik (jatah, token, tekor, pinjaman, tutup bulan, laporan, notifikasi); semua endpoint GET/POST utama; id/timestamp dinormalkan. Setelah rename, dibandingkan lewat **tabel pemetaan lama→baru**, bukan diff buta | kontrak API |
| T2 | **Invarian ledger:** `SUM(amount)` per kantong/event, saldo per kantong, total uang sistem, jumlah baris `pocket_logs`; uji permanen `sum(log)=saldo`. Juga dijalankan pada **salinan DB produksi** sebelum/sesudah migrasi | uang tidak berubah satu sen pun |
| T3 | **Migrasi data naik-turun** tiap migrasi rename: data lama → `migrate` → nilai baru + saldo sama → `rollback` → nilai lama; plus nilai tak dikenal. `down()` migrasi 2026_12_03_170000 kosong: tulis nyata atau nyatakan tak bisa dibalik | data produksi |
| T4 | **Trigger append-only di kedua dialek** (SQLite + MySQL `SIGNAL`), sebelum dan sesudah tiap migrasi (ALTER SQLite menghapus trigger diam-diam): UPDATE, DELETE, TRUNCATE ditolak | batasan keras 2 |
| T5 | **Potret periode tidak berubah:** fixture potret versi lama dibaca lewat `GET /period/closings/{id}` dan CSV sebelum/sesudah, angka identik; potret tidak dihitung ulang | batasan keras 5 |
| T6 | **Redirect/alias route lama** (SPA): semua route Indonesia, termasuk `/kantong/utama`, dengan query terjaga (`?catat`, `?bayar`, `?kembalikan`, `?token&email`); shortcut PWA | bookmark, PWA |
| T7 | **Tautan lama:** `Notif.link` tersimpan dan email reset yang sudah terkirim tetap membuka halaman benar | notifikasi/email lama |
| T8 | **Kontrak enum lintas lapisan:** satu sumber daftar enum, dicocokkan ke union TS di `api.ts`, migrasi, seed | rename setengah jalan |
| T9 | **Higiene:** helper global uji → `tests/Helpers`, factory untuk Pocket/Need/Allotment, bekukan waktu (`Carbon::setTestNow`), `tests/Unit` untuk `PocketBalance`, `Ledger`, `ShortfallPlanner`, `PeriodService`, `Report` | uji mandiri, logika murni |
| T10 | **Uji celah cakupan penting:** `AuthPages` (OTP, reset), `CatatSheet` (Other, susulan, pinjaman, token tambahan), `JatahPage`, `TabunganPage`, `TagihanPage`, `SettingsPage`, `ResetPassword`, tipe notifikasi selain 2, penutupan ganda, `PeriodService` dengan `period_start_day` ≠ 1 | perilaku yang belum terjaga |

## Uji yang ditambah di fase i18n
| # | Uji | Isi |
| --- | --- | --- |
| T11 | **Paritas kunci id/en** | himpunan kunci identik, placeholder sama, tidak ada nilai kosong, kunci yatim, plural lengkap, fallback |
| T12 | **Lint teks hardcoded** | gagal bila ada literal teks tampilan di JSX/atribut di luar locale |
| T13 | **Format per locale** | `formatRp`, `rpShort`, `parseNominal`, tanggal, nama bulan, zona waktu Asia/Jakarta; tabel kasus per locale (keputusan D6/D10) |
| T14 | **Teks server per locale** | `reason`, pesan error, notifikasi, email: locale `id` tetap identik dengan sekarang, `en` berbahasa Inggris |
| T15 | **E2E asersi nyata** | ubah `e2e/*.mjs` menjadi `@playwright/test`: login → kebutuhan → jatah → catat → tutup bulan; satu skenario per bahasa; audit UI untuk teks Inggris (lebih panjang) |
| T16 | **CI** | job backend + frontend (+ MySQL untuk T3/T4) |

## Penamaan ulang uji (setelah rename kode)
`Fase2…Fase9`, `AkunDaftar`, `AkunPengaturan` → berkas berbasis fitur (`Auth/RegistrationTest`, `Master/NeedsTest`, `Ledger/AppendOnlyTest`, `Allotments/AllotmentTest`, `Transactions/*`, `Bills/*`, `Periods/PeriodClosingTest`, `Reports/ReportTest`, `Notifications/*`). `App.test.tsx` dipecah per halaman. Rincian pemetaan ada di audit D §6.

## Gerbang
Sebuah sumbu hanya boleh digabung bila: uji hijau, T1–T5 sama (dengan pemetaan), tidak ada uji yang dilemahkan/dihapus tanpa dicatat di revision-log.
