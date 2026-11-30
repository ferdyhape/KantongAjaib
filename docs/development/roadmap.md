# Roadmap Development — Kantong Ajaib

**Status:** Draft · **Terkait:** [checklist.md](checklist.md), [git-workflow.md](git-workflow.md), [revision-log.md](revision-log.md)

Fase diurutkan berdasarkan **dependensi modul**, bukan prioritas bisnis.

> **Aturan bagian:** fase yang belum dikonfirmasi pemilik ditandai `Status: belum dikonfirmasi`; fase yang tidak berlaku ditandai `Tidak berlaku — diputuskan …`. Isi fase hanya dari jawaban pemilik dan stack yang dikonfirmasi.

## Cara Memakai

- Tiap fase punya tujuan, modul PRD, dependensi, dan Definisi Selesai.
- Pelacakan per fase di sini; rincian tugas di [checklist.md](checklist.md); keputusan ke revision log SEBELUM menulis kode; kemajuan ke work log.

**Status seluruh roadmap: belum dikonfirmasi.** Daftar modul PRD belum dikonfirmasi pemilik (lihat O6 di [pertanyaan terbuka](../prd/99-open-questions-and-assumptions.md)), sehingga urutan di bawah hanya usulan dari dependensi modul usulan `(assumed, confirm)`.

## Fase 0 — Setup `Status: belum dikonfirmasi`

**Tujuan:** menyiapkan fondasi proyek untuk stack yang dikonfirmasi.
- [ ] Buat `backend/` (Laravel) dan `frontend/` (React + TypeScript), koneksi ke MySQL lokal.
- [ ] Putuskan dan catat versi serta pustaka di [ADR-001](../architecture/00-tech-stack-adr.md).
- [ ] Buat branch `develop` dan atur remote.

**Definisi Selesai:** <!-- FILL: hasil yang bisa diamati, mis. app kosong berjalan di lokal; ditentukan pemilik. -->

## Usulan Fase Modul `Status: belum dikonfirmasi`

Urutan dari dependensi modul usulan (modul di [PRD README](../prd/README.md)):

1. **Data master + Kantong dan log** (modul 01, 02). Dependensi: Fase 0. Dasar semua modul lain.
2. **Jatah token bulanan** (modul 03). Dependensi: 1.
3. **Pencatatan transaksi** (modul 04). Dependensi: 1, 2.
4. **Penutup kekurangan dan pinjaman** (modul 05), **Kantong Sisa dan Tabungan** (modul 06). Dependensi: 3.
5. **Biaya tetap** (modul 07). Dependensi: 1, 2, dan notifikasi (9).
6. **Tutup Bulan dan riwayat** (modul 08). Dependensi: 2–6.
7. **Notifikasi dan pengaturan** (modul 09). Dependensi: 1, dan modul yang memicunya.

Tiap fase: Tujuan, butir tugas, dan Definisi Selesai: <!-- FILL: ditentukan setelah modul dikonfirmasi. -->

## Fase Terakhir — Rilis atau Serah-Terima

<!-- FILL: belum dibahas; app dipakai pribadi di VPS pemilik. Tentukan apakah ada langkah rilis. -->
