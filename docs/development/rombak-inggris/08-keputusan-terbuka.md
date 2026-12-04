# 08 — Keputusan Terbuka (untuk pemilik)

Format: pertanyaan → opsi → rekomendasi. Jawaban dicatat di revision-log (#177 dst.).

| # | Pertanyaan | Opsi | Rekomendasi | Jawaban |
| --- | --- | --- | --- | --- |
| D1 | Istilah domain: "Tekor", "Sisa", "Pecahan" | Tekor: Shortfall / Overspend; Sisa: Leftover / Surplus; Pecahan: Bucket / Sub-pocket | Shortfall, Leftover, Bucket | Shortfall, Leftover, Bucket |
| D2 | Log lama `pocket_logs` (append-only) | A: tidak diubah, baca lewat pemetaan; B: lepas trigger sementara lalu migrasi | A (menjaga batasan keras 2) | A (log lama tidak diubah, dibaca lewat pemetaan) |
| D3 | Bahasa bawaan pengunjung baru | Inggris / Indonesia / ikuti bahasa browser | Ikut browser, cadangan Inggris | Ikut browser, cadangan Inggris |
| D4 | Route dan param lama | Redirect permanen / hapus langsung | Redirect sampai R7 | Redirect sampai R9 |
| D5 | Riwayat git & dokumen lama | Bersihkan riwayat / repo baru / biarkan; `catatan-diskusi.md`: terjemahkan / arsipkan / hapus | Audit dulu; arsipkan catatan | filter-repo; catatan-diskusi/work-log diarsipkan |
| D6 | Mata uang | Tetap rupiah / siapkan mata uang per pengguna | Tetap rupiah (di luar lingkup) | Tetap rupiah |
| D7 | Nama produk "Kantong Ajaib" untuk versi Inggris | Tetap / "Magic Pocket" / nama baru | Tetap; subjudul Inggris | Tetap Kantong Ajaib + subjudul Inggris |
| D8 | Bahasa komit dan nama branch | Inggris mulai R1 / tetap | Inggris mulai R1 | Inggris mulai R1 |
| D9 | Cakupan dokumen diterjemahkan | Semua / PRD+spesifikasi+arsitektur saja | Semua kecuali arsip | Semua dokumen aktif kecuali arsip |
| D10 | Format angka Inggris | `Rp 1.250.000` tetap / `Rp 1,250,000` per locale | Per locale | Per bahasa (EN koma) |
| D11 | Singkatan `rb/jt/M` di Inggris (`M` ambigu) | K/M/B / tetap | K/M/B untuk Inggris | EN K/M/B, ID rb/jt/M |
| D12 | `parseNominal` (ambiguitas titik/koma per locale) | Per locale / hanya angka dan spasi | Per locale, diuji | Per bahasa, diuji (default saya) |
| D13 | Tujuh kategori seed tanpa `system_key` | Beri key / biarkan tak diterjemahkan | Beri key (R2) | Beri system_key |
| D14 | CI dengan MySQL untuk uji migrasi/trigger | Ya / hanya SQLite | Ya | CI MySQL: ya |
| D15 | E2E dan perpustakaan i18n | `@playwright/test` + `react-i18next` / lain | Keduanya | Playwright test + react-i18next |
| D16 | RBAC dan isolasi data (R11) | Policy per model / lookup ber-scope; `can_backup` env / izin per akun | Peran `user\|admin` + izin bernama di `config/permissions.php`; izin per akun di `user_permissions`; tanpa Policy (relasi user + `findOrFail` = 404); `BACKUP_EMAILS` hanya dibaca saat migrasi; admin tidak bisa membaca data keuangan akun lain | Sesuai kolom kiri |
