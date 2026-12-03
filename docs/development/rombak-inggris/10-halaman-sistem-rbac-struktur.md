# 10 — Halaman sistem, otorisasi (RBAC), dan struktur direktori

**Status:** rencana (belum ada kode diubah) · **Diminta:** 2026-12-03 oleh pemilik · **Fase:** R10, R11, R12 (lihat [03-roadmap.md](03-roadmap.md) dan [04-checklist.md](04-checklist.md)).

Tiga topik tambahan hasil diskusi. Semuanya dikerjakan berurutan, satu branch per fase, dengan gerbang yang sama seperti fase lain.

## Urutan yang disarankan

| Urutan | Fase | Alasan |
| --- | --- | --- |
| Segera setelah R5 | **R12 Struktur direktori** | R6 menyentuh hampir semua berkas frontend. Memindahkan berkas sebelum R6 menghindari konflik besar dan riwayat yang berantakan. |
| Setelah R7 | **R10 Halaman sistem dan error** | Teks halaman error ikut i18n (R6/R7), jadi dibuat setelah infrastruktur bahasa ada. |
| Setelah R7 | **R11 Otorisasi dan isolasi data** | Tidak bergantung pada bahasa; boleh lebih awal bila dianggap mendesak. Tes isolasi sebaiknya sebelum rilis publik (R9). |

R10 dan R11 harus selesai sebelum R9 (portfolio dan rilis).

## Temuan keadaan sekarang (diverifikasi dari kode)

### Otorisasi
- Hanya satu middleware kustom: `EnsureCanBackup` (alias `can.backup`), membatasi grup route backup berdasarkan flag `users.can_backup`.
- Tidak ada tabel role atau permission, tidak ada policy atau gate, tidak ada flag admin.
- Rute lain dilindungi `auth:sanctum` dan throttle; isolasi data bergantung pada tiap controller yang memakai relasi milik user (`$user->pockets()->findOrFail($id)`, `$user->allotments()->findOrFail($id)`).
- Tes 404 untuk data milik user lain ada, tetapi hanya sampel: `/api/log/{id}`, transfer, update pocket, update need, approve allotment. Tidak ada tes yang menyapu semua endpoint ber-ID.
- Backup `can_backup` mengekspor data semua user (disengaja, R2).

### Halaman error
- Backend: `withExceptions` di `bootstrap/app.php` kosong. Respons 401/403/404/419/422/429/500 memakai bawaan Laravel (format dan isi bisa berbeda antar kasus; pesan error produksi bergantung pada `APP_DEBUG`).
- Frontend: tidak ada halaman 404, 403, atau 500. Route tak dikenal (`path="*"`) dialihkan ke `/` (sudah login) atau ke halaman login (belum). Tidak ada `ErrorBoundary`, sehingga galat saat render dapat membuat layar kosong. Hanya ada penanganan 404 per halaman detail (`TransactionDetailPage`, `LogDetailPage`).

### Struktur direktori
- `frontend/src` datar: sekitar 59 entri (halaman, komponen, util, tes, CSS) dalam satu folder.
- Berkas yang seharusnya tidak ada di repo atau perlu dicek: `frontend/vite.log`, `frontend/dist`, `backend/.env` (harus di-ignore), `backend/vite.config.js` dan `backend/package.json` (apakah masih dipakai).
- Backend mengikuti struktur Laravel standar: `Services` sudah dipakai untuk logika domain, tetapi controller besar (`TransactionController`, `AllotmentController`) memuat logika bisnis.
- `docs/` sudah terstruktur (`prd`, `spec`, `architecture`, `development`, `frontend-reference`, `private`); penamaan berkas dokumen masih Indonesia (R8).

---

## R10 — Halaman sistem dan penanganan galat

Tujuan: setiap kegagalan menghasilkan tampilan dan respons yang jelas, konsisten, dan tidak membocorkan detail internal.

### Backend
- Seragamkan respons galat API di `withExceptions`: bentuk JSON tunggal `{ "message": "...", "code": "..." }` (kode stabil, siap i18n sesuai R4), kecuali 422 yang tetap memuat `errors` per field.
- Petakan: 401 (`unauthenticated`), 403 (`forbidden`), 404 (`not_found`, termasuk `ModelNotFoundException`), 419/CSRF, 422 (`validation_failed`), 429 (`too_many_requests`), 500 (`server_error`, tanpa jejak).
- Pastikan produksi memakai `APP_DEBUG=false` dan 500 tidak membocorkan pesan, query, atau path. Catat ke log, bukan ke respons.
- Halaman web non-API (`routes/web.php`, health): tampilan 404/500 sederhana atau JSON.
- Tes: tiap kode galat memberi bentuk yang sama; 500 tidak memuat jejak saat `APP_DEBUG=false`.

### Frontend
- Halaman 404 ("Halaman tidak ditemukan") untuk route tak dikenal; tidak lagi diam-diam mengalihkan ke `/` untuk pengguna yang sudah login. Pengguna belum login tetap ke login.
- Halaman 403 ("Tidak punya akses") dan keadaan "data tidak ditemukan" yang seragam (menggantikan penanganan 404 per halaman).
- `ErrorBoundary` tingkat atas dan per rute dengan tombol muat ulang; halaman 500 untuk galat tak terduga.
- Halaman offline / gagal jaringan yang selaras dengan PWA.
- Interseptor di `api.ts`: 401 → bersihkan sesi dan ke login; 403/404/5xx → tampilan terpadu; 419 → muat ulang token.
- Semua teks lewat i18n (kunci galat dari backend dipetakan ke teks per bahasa).
- Tes: route tak dikenal tampil 404; `ErrorBoundary` menangkap galat render; 401 mengarah ke login.

### Gerbang R10
Uji hijau; setiap kode galat teruji; tidak ada layar kosong saat galat; teks lewat i18n.

---

## R11 — Otorisasi (RBAC) dan isolasi data

Tujuan: akses ditentukan secara terpusat dan terbukti lewat tes, bukan bergantung pada disiplin tiap controller.

### Keputusan yang masih perlu dari pemilik
- Apakah butuh peran sama sekali (misalnya `admin` dan `user`), atau cukup "izin" bernama (`backup`, dan seterusnya)? Untuk portfolio, rekomendasi: peran sederhana (`user`, `admin`) plus izin bernama, tanpa paket pihak ketiga, agar mudah dijelaskan.
- Apa yang boleh dilakukan admin (kelola pengguna, beri `can_backup`, lihat metrik tanpa data keuangan)? Admin tidak boleh membaca data keuangan user lain.
- Catat keputusan di `08-keputusan-terbuka.md` dan revision-log sebelum kode.

### Rancangan
- Kolom `users.role` (enum `user`/`admin`) dan migrasi data dari `can_backup`; `can_backup` menjadi izin, bukan peran.
- Middleware `EnsureRole` / `EnsurePermission` menggantikan `EnsureCanBackup`; alias route yang jelas (`role:admin`, `can:backup`) memakai Gate dan Policy Laravel.
- Policy per model milik user (`Pocket`, `Need`, `Transaction`, `Allotment`, `Category`, `Loan`, `Notification`, `PeriodClosing`) dengan satu aturan: pemilik saja. Pertimbangkan global scope atau trait `OwnedByUser` sebagai lapis kedua.
- Validasi ID di body (`pocket_id`, `category_id`, `need_id`, `from_pocket_id`, `to_pocket_id`) dengan aturan `exists` yang dibatasi `user_id`.
- Respons untuk data milik user lain: **404** (tidak membocorkan keberadaan), bukan 403.
- Throttle per user dan per IP sudah ada; periksa pembatasan untuk endpoint backup dan ekspor.
- Frontend: flag peran/izin dari `/api/me` dipakai untuk menyembunyikan menu, tetapi tidak pernah dianggap sebagai pengamanan.

### Tes isolasi lintas user (inti R11)
- Satu tes terparameter yang menyapu **semua** route ber-ID di `routes/api.php`: buat data user B, panggil sebagai user A, harapkan 404 (atau 403 bila route admin). Tes gagal bila ada route baru ber-ID yang belum terdaftar di daftar sapuan (mencegah regresi).
- Tes ID asing di body untuk setiap endpoint yang menerima relasi.
- Tes peran: user biasa ke route admin = 403; backup tanpa izin = 403.
- Tes bahwa ekspor backup hanya untuk akun berizin dan jejaknya tercatat.

### Gerbang R11
Daftar semua route ber-ID tercakup tes sapuan; tidak ada endpoint yang mengembalikan data user lain; keputusan peran tercatat; PRD/spesifikasi/arsitektur sinkron.

---

## R12 — Struktur berkas dan direktori sesuai best practice

Tujuan: struktur mudah dinavigasi oleh pembaca portfolio, tanpa mengubah perilaku. Murni memindahkan berkas dan merapikan impor; tes sebagai bukti.

### Frontend (`frontend/src`) — dari datar ke berbasis fitur
Usulan (disesuaikan saat pelaksanaan, tanpa mengubah nama komponen):

```
src/
  app/            App.tsx, main.tsx, routes, LegacyRedirects.tsx, providers
  api/            api.ts (klien, tipe, interseptor)
  features/
    home/         HomePage, QuickToken, ReminderGate
    pockets/      PocketPage, PocketDetailPage, SavingsPage, pocketGroups
    transactions/ RecordSheet, TxnList, TransactionDetailPage, HistoryPage, SearchPage
    needs/        NeedsPage, NeedDetailPage, FreqInfo
    bills/        BillsPage
    allotment/    AllotmentPage
    period/       PeriodClosePage, PeriodHistoryPage, PeriodSummary
    reports/      ReportsPage, ReportDetailPage
    log/          LogPage, LogDetailPage, LogList
    notifications/NotificationsPage, NotificationPrefsPage
    settings/     SettingsPage
    auth/         AuthPages, LoginPage
  components/     ui.tsx (dipecah per komponen bila besar), Icon, Toast, Skeletons, PullToRefresh, Shell, KeyboardMock
  lib/            money.ts, amountInput.ts, calcToken.ts, theme.ts
  styles/         css per area (index.css dipecah bila besar)
  test/           test-setup.ts, helper tes bersama
```

- Tes berdampingan dengan kodenya (`X.test.tsx` di folder fitur yang sama).
- Alias impor `@/` di `tsconfig` dan `vite.config.ts` agar tidak ada `../../..`.
- Berkas besar dipecah per tanggung jawab (`ui.tsx`, `api.ts`, `App.test.tsx`) tanpa mengubah perilaku.
- Bersihkan artefak: `vite.log`, pastikan `dist` dan `.env` di-ignore.

### Backend (`backend/`)
- Pertahankan struktur Laravel standar; tambahkan hanya yang berguna: `app/Http/Resources` (bentuk respons API), `app/Enums` (enum PHP bagi nilai tersimpan: `PocketKind`, `TransactionType`, dst.), `app/Policies` (R11), `app/Actions` atau `Services` per domain untuk logika yang kini ada di controller besar.
- Kurangi isi controller besar (`TransactionController`, `AllotmentController`) dengan memindahkan logika bisnis ke Service/Action; perilaku sama, dibuktikan tes golden dan invarian ledger.
- Kelompokkan `app/Services` per domain bila sudah banyak (`Ledger/`, `Notifications/`, `Periods/`).
- Tes: `tests/Feature` per domain, `Safety` tetap; tidak ada perubahan pada fixture kecuali nama berkas.
- Cek berkas tak terpakai: `backend/vite.config.js`, `backend/package.json`, `backend/README.md` bawaan.

### Akar repo dan dokumentasi
- Akar: `backend/`, `frontend/`, `deploy/`, `docs/`, `.github/`, README, LICENSE (R9). Pindahkan `dev.sh` ke `scripts/` bila ada lebih dari satu skrip.
- `docs/`: penamaan Inggris dan struktur sesuai R8; folder `private` tidak ikut repo publik (R9).
- `.gitignore` dan `.gitattributes` ditinjau (CRLF/LF konsisten, `.editorconfig`).

### Aturan pelaksanaan R12
1. Satu langkah pindah per commit (`git mv`) agar riwayat berkas terjaga; tidak ada perubahan isi bersamaan dengan perpindahan.
2. `tsc -b`, `vitest`, `npm run build`, dan `php artisan test` hijau di setiap commit.
3. Frontend dan backend dikerjakan di branch terpisah.
4. Tidak mengubah nama berkas migrasi lama.
5. Dokumen arsitektur, codebase-map, dan AGENTS.md diperbarui setelah struktur final.

### Gerbang R12
Semua tes hijau; build produksi dan PWA jalan; tidak ada impor relatif lebih dari dua tingkat; codebase-map sesuai struktur baru.
