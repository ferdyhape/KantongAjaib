# Checklist Development — Kantong Ajaib

**Status:** Draft · **Terkait:** [roadmap.md](roadmap.md), [git-workflow.md](git-workflow.md)

Dua bagian: (1) templat Definisi Selesai yang dipakai ulang untuk tiap modul, (2) tracker status.

> **Aturan bagian:** tiap butir di bagian 1 adalah KANDIDAT. Pertahankan hanya bila pemilik mengonfirmasi berlaku; tulis `Tidak berlaku — diputuskan …` untuk sisanya. Tambahkan butir yang diminta pemilik.

## 1. Definisi Selesai per Modul

- [ ] Aturan bisnis modul diterapkan di server, bukan di SPA (ADR-001).
- [ ] Setiap perpindahan dana antar kantong dalam transaksi atomik dan tercatat di log append-only; tidak ada edit atau hapus log (Keputusan #8, #52).
- [ ] Data master tidak dihapus permanen, dan jatah serta ringkasan menyimpan salinan nilai (Keputusan #52).
- [ ] Tampilan memberi tanda jelas untuk saldo minus, token tambahan, catatan susulan, dan penalangan (Keputusan #3, #33, #42, #54), bila modul menyentuhnya.
- [ ] Uji: `php artisan test` (Pest) dan `npm test` (Vitest) lulus; cakup aturan bisnis server dan komponen layar modul (#94).
- [ ] Setiap kebutuhan dan kriteria penerimaan di PRD modul dicek satu per satu.
- [ ] Setiap penyimpangan dari dokumen dicatat di [revision-log.md](revision-log.md) SEBELUM perubahan diserahkan.
- [ ] [work-log.md](work-log.md) diperbarui.

## 2. Tracker Status

| Fase | Modul | Status | Catatan |
| --- | --- | --- | --- |
| 0 Setup | — | 🟡 Sedang dikerjakan | Dikonfirmasi #94; scaffold backend dan frontend selesai; tersisa cadangan otomatis dan uji pemulihan, serta remote/branch |
| 1 (Rilis 1) | 10 Akun dan pengaturan | 🟡 Kode selesai, menunggu uji manual pemilik | Termasuk pendaftaran + OTP email (#174); butuh MAIL_* di server |
| 2 (Rilis 1) | 01 Data master, 02 Kantong dan log | 🟡 Kode selesai, menunggu uji manual pemilik | |
| 3 (Rilis 1) | 06 Kantong Sisa dan Tabungan | 🟡 Kode selesai, menunggu uji manual pemilik | |
| 4 (Rilis 1) | 03 Jatah token bulanan | 🟡 Kode selesai, menunggu uji manual pemilik | |
| 5 (Rilis 1) | 04 Pencatatan transaksi, 05 Penutup kekurangan dan pinjaman | 🟡 Kode selesai, menunggu uji manual pemilik | |
| 6 (Rilis 2) | 07 Biaya tetap | 🟡 Kode selesai, menunggu uji manual pemilik | |
| 7 (Rilis 2) | 08 Tutup Bulan dan riwayat | 🟡 Sedang dikerjakan | Kode selesai, menunggu uji manual pemilik (#109) |
| 8 (Rilis 3) | 11 Laporan | 🟡 Kode selesai, menunggu uji manual pemilik (#110) | Isi versi pertama diputuskan (#86); pustaka grafik Chart.js + react-chartjs-2 (#91) |
| 9 (Rilis 4) | 09 Notifikasi | 🟡 Kode selesai, menunggu uji manual pemilik (#130) | In-app + email SMTP; butuh cron schedule:run dan MAIL_* di produksi |

**Legenda:** ⬜ Belum dimulai · 🟡 Sedang dikerjakan · 🟢 Selesai (lolos bagian 1) · 🔴 Terblokir (alasan di Catatan + revision log)

Perbarui di awal (🟡, sebelum menulis kode) dan di akhir (🟢) setiap fase.
