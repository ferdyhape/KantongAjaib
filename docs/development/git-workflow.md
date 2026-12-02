# Version Control — Kantong Ajaib

**Status:** Draft · **Terkait:** [roadmap.md](roadmap.md), [checklist.md](checklist.md), [revision-log.md](revision-log.md)

> Hanya yang dinyatakan pemilik. Yang tidak berlaku adalah `Tidak berlaku — diputuskan YYYY-MM-DD oleh <siapa>` dan dicatat sekali di revision log.

## 1. Repositori dan Riwayat

- Repo lokal di `/home/ferdyhape/Project/Keuangan-Token` (folder belum diganti nama; nama proyek Kantong Ajaib). Commit pertama: `be33697` di `main`.
- Remote: GitHub `Kantong-Ajaib` milik `ferdyhape` sebagai `origin`, diakses lewat **SSH** (`git@github.com:ferdyhape/Kantong-Ajaib.git`). URL HTTPS pemberian pemilik tidak dipakai karena tidak ada kredensial HTTPS di mesin ini; SSH sudah terautentikasi. Push pertama (`main` dan `develop`) dilakukan pada 2026-12-01 atas permintaan pemilik.
- Strategi branch (Keputusan #62): `main` + `develop` + branch fitur dari `develop`. `main` untuk rilis (saat ini hanya commit pertama), `develop` menampung pekerjaan, dan tiap tugas dikerjakan di branch fitur yang digabung ke `develop` dengan `--no-ff`.
- Branch dokumentasi awal `docs/kerangka-dokumen` sudah digabung ke `develop` (2026-12-01). Branch fitur berikutnya dibuat dari `develop`.
- Branch default repo di GitHub mengikuti branch pertama yang di-push (`main`); memilih `develop` sebagai default adalah pengaturan GitHub dan belum diputuskan pemilik.

## 2. Pesan Commit

Format: <!-- FILL: belum dinyatakan pemilik. -->

## 3. Review, Integrasi, dan Serah-Terima Agen

- Pemilik mengerjakan, memutuskan, dan mereview sendiri; tidak ada pihak luar.
- Alur: digabung sendiri tanpa pull request `(assumed, confirm)`.
- Serah-terima agen: agen menyiapkan perubahan di branch fitur dan pemilik yang menggabungkan `(assumed, confirm)`; agen tidak melakukan push atau menggabungkan tanpa diminta pemilik.
