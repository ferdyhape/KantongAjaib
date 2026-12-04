> **Historical note:** this file is a historical working note written in Indonesian. It is kept for history only and is no longer maintained; the current documentation is English and starts at [../INDEX.md](../INDEX.md).

 Work Log — Kantong Ajaib

**Status:** Dokumen hidup · **Terkait:** [roadmap.md](../development/roadmap.md), [checklist.md](../development/checklist.md)

Catatan kemajuan kronologis: "apa yang dikerjakan", bukan "apa yang diputuskan" (itu di [revision-log.md](../development/revision-log.md)). Tambahkan entri baru setelah setiap sesi kerja, **terbaru di ATAS**. Jangan menghapus entri lama; ini riwayat, bukan status terkini (status terkini ada di tracker [checklist.md](../development/checklist.md)).

## 2026-12-03 - Agen - Fase 9 Notifikasi (#130)

- Backend: tabel notifications/prefs/types/groups, NotificationEngine, NotificationMailer, perintah notifications:run (hourly), API /notifications dan /notification-prefs. Tes 47/47.
- Frontend: bel + badge di topbar, /notifikasi, /pengaturan/notifikasi (mode per grup, sheet per jenis). Dicek di browser 360px.
- Produksi: jalankan cron schedule:run atau schedule:work; isi MAIL_* di .env (dev: MAIL_MAILER=log).

## 2026-12-02 - Agen - Perapian UI/UX (#111)

- Beranda: pintasan ikon (Laporan, Riwayat periode), Kelola kebutuhan jadi ikon, riwayat 5 baris + Lihat semua ke /riwayat (GET /api/transactions?page=), ikon tile per jenis kantong.
- Daftar diarsipkan dilipat; Laporan dibagi tab Tren/Selisih/Saldo.
- Umpan balik: skeleton, spinner, transisi halaman, masuk bertahap, efek tekan; mati lewat prefers-reduced-motion.
- Radius 12/16px diganti token. Sisa px mentah (lebar/tinggi ikon) belum ditokenkan.
- Pest 41/41, Vitest 13/13. Belum dicek visual di browser.

## 2026-12-02 - Agen - Fase 8 (Laporan)

- Backend laporan A (tren), C (selisih), D (saldo) hanya baca; rentang cepat 3/6/12 (parameter last) dan bebas (from/to); periode berjalan ditandai sementara; mode tanggal kejadian hanya mengubah tampilan.
- Frontend: LaporanPage dengan grafik Chart.js (warna dibaca dari token CSS) dan tabel; tautan Laporan di Beranda.
- Belum: seeder dengan banyak periode tertutup (butuh simulasi lintas bulan), jadi kotaknya di roadmap dibiarkan kosong.
- Asumsi untuk dikonfirmasi pemilik: pinjaman = saldo tabungan negatif (tidak dilacak terpisah); tekor = semua log tutup kekurangan.
- Pest 40/40, Vitest 12/12, tsc, lint, build lulus.

## 2026-12-02 - Agen - Fase 7 (Tutup Bulan dan riwayat)

- Backend: tabel period_closings, PeriodClosing (pratinjau, tutup atomik, potret JSON), PeriodClosingController (pratinjau, tutup, riwayat, detail, CSV), kunci pembatalan transaksi di periode tertutup (38 tes Pest lulus).
- Frontend: /tutup-bulan, /riwayat-periode dan detailnya, tautan di Beranda, unduh CSV (11 tes Vitest lulus). DemoSeeder: DEMO_TUTUP_BULAN=1 menyiapkan data bulan lalu agar bisa ditutup.
- Ditunda: PDF (dependensi baru), penanda akhir periode berupa tautan Tutup bulan di Beranda saja. Belum: uji manual dan konfirmasi pemilik.

## 2026-12-01 - Agen - Fase 6 (Biaya tetap)

- Backend: tabel bill_due_overrides dan bill_reminders, BillFund (tagihan periode, dana tagihan, penjaga reminder), BillController, pembayaran langsung lewat Keluar dengan need_id, penjaga reminder di transaksi, pindah, dan jatah (35 tes Pest lulus).
- Frontend: layar Tagihan (/tagihan, kartu di Beranda), dialog reminder bersama (ReminderGate) di Catat, Pindah, dan jatah, perkiraan nominal di form kebutuhan, Pindah di sheet Catat, tombol kurangi jatah di dialog pinjaman (10 tes Vitest lulus). DemoSeeder ditambah Sewa kos dan Internet.
- Belum: uji manual dan konfirmasi pemilik.

## 2026-12-01 - Agen - Fase 5 (Transaksi dan penutup kekurangan)

- Backend: transaksi (token/masuk/keluar/pindah), pratinjau kekurangan, penutup berurutan Tekor, Sisa, Utama, tabungan, Pinjaman dan pengembalian, pembatalan lewat entri pembalik (28 tes Pest lulus).
- Frontend: tombol + di tengah membuka sheet Catat (Token, Keluar, Masuk, tanggal susulan, saran teks Other), langkah Tutup kekurangan dengan peringatan pinjaman, Riwayat nyata di Beranda dengan pembatalan, bagian Pinjaman dan pengembalian di Tabungan, pengingat pinjaman di Jatah (8 tes Vitest lulus). Baris Tabungan dirapikan; halaman login ditata ulang.
- Belum: tombol kurangi jatah di dialog pinjaman, Pindah lewat sheet Catat (Pindah tetap di Tabungan), uji manual dan konfirmasi pemilik.

## 2026-12-01 - Agen - Fase 4 (Jatah token bulanan)

- Backend: migrasi jatah, periode, API draf/setujui/template/ubah tengah periode (22 tes Pest lulus).
- Frontend: halaman Jatah (/jatah) dibuka dari Beranda; mulai dari nol/salin/template, ubah butir, setujui (6 tes Vitest lulus).
- Dialog pinjaman menyusul di Fase 5; kunci periode aktif tetapi closed_at baru diisi di Fase 8.
- Menunggu uji manual dan konfirmasi pemilik.

## 2026-12-01 - Agen - Fase 3 (Kantong Sisa dan Tabungan)

- Backend: migrasi target dan pinjaman bawaan, API pecahan, Pindah, dan tarik Kantong Sisa (17 tes Pest lulus).
- Frontend: tab Tabungan di navigasi, halaman pecahan, form Pindah/Tarik/pecahan (5 tes Vitest lulus).
- Menunggu uji manual dan konfirmasi pemilik.

## 2026-12-01 - Agen - Fase 2 (Data master dan kantong)

- Backend: migrasi (categories, needs, pockets, pocket_logs append-only via trigger), model, AkunDefaults (seed idempoten), API kategori/kebutuhan/kantong/log. 13 tes Pest lulus.
- Frontend: halaman /kebutuhan (tambah, arsip, pulihkan) dan Beranda memakai kantong dan saldo nyata. Lint, 5 tes Vitest, build lulus.
- Belum: layar kelola kategori, uji manual pemilik, konfirmasi Definisi Selesai.

## 2026-12-01 — Agen — Fondasi UI

- Token terang/gelap (rontend/src/styles/tokens.css), font Figtree lokal, kerangka (bilah bawah/rel samping), pengganti tema, halaman masuk dan pengaturan didesain ulang. Keputusan #95; nilai detail (assumed, confirm).
- Lulus: lint, 3 uji Vitest, build, inspector (0 FAIL, 0 WARN) pada 1440/768/390 di tema gelap. Tema terang belum dilihat visual.

## 2026-12-01 — Agen — Fase 1 (Akun dan pengaturan)

**Selesai:**
- Fase 0 digabung ke develop; cabang feature/fase-1-akun-pengaturan.
- Backend: tabel user_settings, API login/logout/me/settings, perintah account:create dan account:reset-password; 6 tes Pest lulus.
- Frontend: layar masuk dan pengaturan, CSRF cookie Sanctum, proxy /sanctum; 3 tes Vitest, build dan lint bersih.

**Belum:** tombol unduh cadangan, uji manual di browser. Catatan: sesi cookie hanya aktif dari host di SANCTUM_STATEFUL_DOMAINS (bawaan localhost:5173; port lain perlu ditambahkan di .env).

## Cara Mengisi

```markdown
## YYYY-MM-DD — <Orang / Agen> — <Fase/Modul>

**Selesai:**
- Ringkasan yang diselesaikan.

**Berkas yang diubah (bila ada):**
- `path/ke/berkas` — deskripsi singkat.

**Status:** 🟡 Sedang dikerjakan / 🟢 Selesai (perbarui juga tracker checklist, bila dipakai)

**Verifikasi (bila ada):** cara memeriksa, dan hasilnya

**Hambatan/catatan (opsional):**
- …
```

---

## 2026-12-01 — Copilot (agen) — Fase 0 Setup

**Selesai:**
- Semua pertanyaan terbuka dan asumsi dituntaskan (#90-#93); stack Fase 0 dikonfirmasi (#94).
- `backend/`: Laravel 13, Sanctum (SPA cookie), Pest, MySQL `kantong_ajaib`, `GET /api/health`.
- `frontend/`: Vite + React 19 + TypeScript, TanStack Query, React Router, vite-plugin-pwa, Vitest; halaman awal membaca `/api/health`.

**Berkas yang diubah:** `backend/`, `frontend/`, ADR-001, roadmap, checklist, spesifikasi, codebase-map, revision-log.

**Status:** 🟡 Sedang dikerjakan (cadangan otomatis, uji pemulihan, dan Definisi Selesai Fase 0 belum dikonfirmasi pemilik)

**Verifikasi:** `php artisan test` 1 lulus; `npm test` 2 lulus; `npm run build` dan `npm run lint` bersih; `/api/health` terjangkau lewat proxy Vite.

**Hambatan/catatan:**
- Port 5173 dipakai proyek lain di mesin pemilik, dev server diuji di 5180.
- `.env` lokal (berisi kredensial) tidak masuk repo.

## 2026-12-01 — Claude Code (agen) — Persiapan dokumentasi

**Selesai:**
- Brainstorming konsep bersama pemilik dicatat di `docs/catatan-diskusi.md` (56 keputusan).
- Repo git diinisialisasi, commit pertama `be33697` berisi catatan diskusi; remote GitHub dipasang (belum push).
- Kerangka dokumentasi dibuat dengan paket data-model, flows, design-system, copilot, lalu diterjemahkan ke Indonesia dan diisi dari catatan diskusi dan jawaban kickoff.

**Berkas yang diubah:**
- `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `docs/**` — kerangka baru.

- Simulasi satu bulan dengan angka ilustrasi dijalankan dan ditulis di `docs/spec/simulasi-satu-bulan.md`; menemukan celah O8–O14 (ditambahkan ke pertanyaan terbuka).
- Celah O7–O15 dibahas dan dijawab satu per satu bersama pemilik; hasilnya Keputusan #65–#73 di spesifikasi (penutup kekurangan dipecah, menabung dari Dompet Utama, saldo awal, dialog pengeluaran langsung, dana tagihan, periode dengan tanggal mulai, dialog sebelum meminjam, tampilan tiga angka tabungan).

- Daftar modul dan rilis dikonfirmasi (Keputusan #74 dan #75); draf PRD Rilis 1 dibuat (modul 01, 02, 03, 04, 05, 06, 10) dari spesifikasi, dengan kriteria penerimaan yang merujuk keputusan bernomor. Pertanyaan baru O16–O18 ditemukan saat menyusun.

- O16–O18 dijawab (Keputusan #76–#78). Draf PRD modul 07, 08, 09 dibuat; pertanyaan baru O19–O21 ditemukan saat menyusun. Semua modul kecuali 11 (ditunda) kini punya draf PRD.

- Urutan rilis diubah menjadi empat tahap (Keputusan #89). Repo disiapkan: branch `develop` dibuat dan `docs/kerangka-dokumen` digabung ke dalamnya; `main` dan `develop` di-push ke GitHub lewat SSH.

**Status:** 🟡 Sedang dikerjakan (semua draf PRD menunggu review pemilik; isi butir roadmap belum).

**Verifikasi:** `scaffold.sh --check` dijalankan untuk mencari sisa penanda; hasil dan sisa penanda dilaporkan ke pemilik.

**Hambatan/catatan:**
- Daftar modul PRD, versi teknologi, alat uji, dan strategi cadangan belum dikonfirmasi.

- Form, Kebutuhan, dan Pengaturan dirombak mengikuti referensi (Keputusan #100): komponen `ui.tsx` (TextField, Segmented, Switch, Sheet, Group), halaman Kebutuhan berbentuk daftar baris dengan lembar tambah.

- Pengaturan tampilan dihapus sementara (Keputusan #101): UI statis terang + Poppins; token diskalakan ke referensi (teks kecil, jarak rapat, radius 16/12, tombol solid).

- Pengaturan diubah menjadi daftar baris berikon (label + nilai + chevron); edit lewat lembar bawah, satu isian per lembar.

- Hierarki tipografi dirapikan (judul 20/600, bagian 14/600, baris 13.5/500, keterangan 11.5/400, angka tabular saja); tautan bagian tanpa garis bawah.

- #102: tipografi jadi token --type-*, breadcrumb di topbar, ikon tile Pengaturan 20px dalam tile 40px.

- Breadcrumb: halaman utama adalah akar (Pengaturan / Kebutuhan), tanda > hanya untuk sub-halaman; judul halaman dan keterangan dihapus.

- Kebutuhan jadi sub-halaman Pengaturan (/pengaturan/kebutuhan, assumed, confirm); baris 'Kebutuhan' di grup Data master; breadcrumb 16px (token --type-crumb).

- Tombol tambah kebutuhan jadi float kanan bawah di atas nav (pilihan pemilik).

- Topbar dimodernkan: lengket, menyatu dengan latar, logo bergaya, aksi ghost tanpa lingkaran putih.

- Topbar v3 (gaya Flowza/Fireart): logo + nama tebal, pil periode (bulan berjalan), tombol keluar bulat berpermukaan.

- Topbar v6: bilah putih penuh menempel di atas, tanpa sudut membulat, garis tipis di bawah; pil periode dihapus.
- Topbar v7: warna bilah hampir sama dengan latar (token --topbar-bg), garis tipis tetap membedakan.
- Topbar v8: logo 32px, nama 15px semibold, padding atas-bawah dirapatkan.
- Topbar: teks nama brand 17px, logo tetap 32px.

- #112-#117: Riwayat berfilter, kantong dikelompokkan, kalkulator token, audit token CSS, tombol kembali + skeleton sesuai layout, nav solid, lalu peningkatan UX (toast+batalkan, FAB berlabel, chip nominal cepat, tarik-untuk-muat, kartu onboarding Pengaturan, tanggal default hari ini). Mode gelap ditunda.
