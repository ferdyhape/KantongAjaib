# Rombak ke Bahasa Inggris + Multi Bahasa (ID/EN)

**Status:** Rencana (belum ada kode yang diubah) · **Diusulkan:** 2026-12-03 oleh pemilik · **Tujuan:** menjadikan proyek ini portfolio.

## Tujuan

1. Seluruh **kode, nama teknis, dan dokumen** berbahasa Inggris (route, fungsi, kelas, tabel, kolom, nilai enum, nama berkas, dokumen).
2. **Aplikasi multi bahasa**: Indonesia dan Inggris, dipilih pengguna di Pengaturan. Teks tampilan bukan lagi bagian dari kode.
3. Repo **siap dibuka ke publik** (tanpa rahasia, tanpa data pribadi, tanpa aset berhak cipta pihak lain).

## Dokumen di folder ini

| Berkas | Isi |
| --- | --- |
| [01-temuan-scan.md](01-temuan-scan.md) | Hasil pemindaian seluruh kode: apa saja yang perlu diubah, dengan angka |
| [02-glosarium.md](02-glosarium.md) | Padanan istilah domain ID → EN (USULAN, menunggu persetujuan pemilik) |
| [03-roadmap.md](03-roadmap.md) | Fase, urutan, dependensi, gerbang tiap fase |
| [04-checklist.md](04-checklist.md) | Tracker status + daftar periksa per fase |
| [05-migrasi-data-dan-risiko.md](05-migrasi-data-dan-risiko.md) | Rencana migrasi data produksi, kompatibilitas, rollback, daftar risiko |
| [06-arsitektur-i18n.md](06-arsitektur-i18n.md) | Rancangan multi bahasa (frontend, backend, email, data tersimpan) |
| [07-kesiapan-portfolio.md](07-kesiapan-portfolio.md) | Yang harus dibersihkan sebelum repo dibuka |
| [08-keputusan-terbuka.md](08-keputusan-terbuka.md) | Pertanyaan untuk pemilik, dengan opsi dan rekomendasi |
| [09-strategi-pengujian.md](09-strategi-pengujian.md) | Baseline uji, celah cakupan, jaring pengaman T1–T16 |
| [10-halaman-sistem-rbac-struktur.md](10-halaman-sistem-rbac-struktur.md) | R10 halaman error, R11 RBAC dan tes isolasi, R12 struktur direktori |
| [audit/](audit/) | 11 laporan audit per berkas (A–K) dengan nomor baris |

## Prinsip kerja

- **Tidak ada perubahan perilaku.** Rombak ini murni penamaan dan bahasa. Aturan PRD tidak berubah.
- **Glosarium dulu, kode kemudian.** Glosarium disetujui pemilik sebelum fase kode mana pun.
- **Satu lapisan per fase, uji hijau tiap fase**, di branch fitur dari `develop` (git-workflow.md), digabung `--no-ff`.
- **Data produksi tidak boleh rusak.** Cadangan penuh dan latihan migrasi di salinan database sebelum deploy.
- **`pocket_logs` append-only** (batasan keras 2) dan **potret periode tetap** (batasan keras 5): migrasi data yang menyentuhnya mengikuti keputusan D2.
- **Dokumen diterjemahkan paling akhir**, agar tetap bisa jadi acuan selama kode berubah. Nomor keputusan (#1…) tidak berubah.
