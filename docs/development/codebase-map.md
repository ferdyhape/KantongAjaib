# Peta Kode

Panduan menemukan titik masuk dan tanggung jawab di kode, tanpa mendaftar tiap berkas. Path relatif terhadap root repositori.

> **Aturan bagian:** tulis `Tidak berlaku — diputuskan …` untuk bagian yang tidak cocok. Selama belum ada kode, pertahankan berkas ini sebagai kerangka.

**Status:** kerangka Fase 0 sudah ada (health check saja).

## Titik Masuk

Belum ada. Rencana struktur (Keputusan #59):

```
backend/    aplikasi Laravel (API, penjadwal)
frontend/   SPA React + TypeScript (PWA)
```

Jalankan lokal (dua terminal):

- `cd backend; php artisan serve --port=8000` (butuh MySQL; salin `.env.example` ke `.env`, isi `DB_PASSWORD`, lalu `php artisan migrate`).
- `cd frontend; npm run dev` (port 5173, proxy `/api` ke 127.0.0.1:8000; ubah dengan `-- --port`).

Titik masuk: `backend/routes/api.php` (API: akun, pengaturan, cadangan, kategori, kebutuhan, kantong, log), `frontend/src/main.tsx` dan `frontend/src/App.tsx`.

## Area dan Tanggung Jawab

- **`backend/`:** aturan bisnis, transaksi atomik, log append-only, penjadwal, email SMTP, API.
- **`frontend/`:** layar dan interaksi; tanpa aturan bisnis.

- Jatah: `AllotmentController` + `PeriodService` + `Ledger` (backend); `AllotmentPage.tsx` (frontend).

<!-- FILL: rincian area di dalam masing-masing setelah ada kode. -->

## Uji

- Transaksi: `TransactionController` + `ShortfallPlanner` + `LoanController` (backend).
- Fase 6: backend Services/BillFund.php, BillController.php, penjaga reminder dipanggil di TransactionController, TransferController, AllotmentController; frontend BillsPage.tsx dan ReminderGate.tsx (hook useReminderGate untuk semua aksi yang bisa memicu 409 reminder).
- Fase 5 frontend: `RecordSheet.tsx` (sheet Catat dan langkah Tutup kekurangan, dibuka dari FAB di `Shell.tsx`), `TxnList.tsx` (daftar dan pembatalan di Beranda), bagian Pinjaman dan `RepayForm` di `SavingsPage.tsx`.
- Data uji: `cd backend; php artisan db:seed --class=DemoSeeder` membuat akun `demo@kantongajaib.test` / `password` beserta jatah dan transaksi contoh (hanya non-produksi).
- Backend: Pest di `backend/tests` (`cd backend; php artisan test`); uji memakai SQLite memori, bukan MySQL.
- Front-end: Vitest + React Testing Library, berkas `*.test.tsx` di samping kode (`cd frontend; npm test`).

## Pemeliharaan

Perbarui berkas ini dalam perubahan YANG SAMA yang menambah atau menghapus titik masuk, atau mengubah tanggung jawab berkas inti. Jelaskan tanggung jawab dan hubungan, bukan daftar berkas.

## Menjalankan semuanya

`./dev.sh` dari root (Git Bash/WSL): memilih dua port bebas otomatis, menjalankan backend dan frontend, mengatur proxy Vite dan SANCTUM_STATEFUL_DOMAINS, lalu mencetak URL aplikasi. Ctrl+C menghentikan keduanya.

## UI

- `frontend/src/styles/tokens.css`: token warna/jarak/tipografi (terang, gelap, otomatis). `index.css`: gaya dasar dan komponen.
- `Shell.tsx`: kerangka + navigasi; `theme.ts`: pengganti tema (localStorage `kantong-theme`).
- Perapian UI (#111): HistoryPage.tsx (/history berpaginasi), TxnList/SkeletonRows di TxnList.tsx, kelas skeleton/page-in/stagger/shortcuts/fold di index.css.
- Fase 8: backend Services/Report.php, ReportController.php (GET /api/reports: from, to, last, basis); frontend ReportsPage.tsx (Chart.js, dimuat lazy), tipe dan fetchReport di api.ts.
- Fase 9: backend Services/NotificationEngine.php (pemicu + konfigurasi efektif), NotificationMailer.php (email penting langsung, ringkasan harian), perintah notifications:run (hourly), NotificationController.php (/api/notifications, /api/notification-prefs); frontend NotificationsPage.tsx, NotificationPrefsPage.tsx, bel di Shell.tsx.
- Fase 7: backend Services/PeriodClosing.php, PeriodClosingController.php, tabel period_closings; frontend PeriodClosePage.tsx, RiwayatPeriodePage.tsx, PeriodeSummary.tsx.
- UX (#112-#117): Toast.tsx (ToastProvider/useToast, batalkan transaksi), Skeletons.tsx (SkHero/SkRows sesuai layout), usePullRefresh di Shell.tsx, chip nominal cepat di TextField (ui.tsx), tajuk hari di TxnList.
