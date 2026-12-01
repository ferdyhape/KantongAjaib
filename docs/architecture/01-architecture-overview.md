# Ikhtisar Arsitektur — Kantong Ajaib

**Status:** Draft · **Terkait:** [00-tech-stack-adr.md](00-tech-stack-adr.md)

> Bagian yang tidak berlaku ditandai `Tidak berlaku — diputuskan …` dan dicatat. Jangan menggambar komponen yang belum dijelaskan pemilik.

## 1. Komponen

```mermaid
flowchart LR
    Browser["Browser / PWA<br/>(SPA React + TypeScript)"] -->|"/api (sesi cookie)"| API["Aplikasi Laravel<br/>(API + penjadwal)"]
    API --> DB[("MySQL")]
    API -->|SMTP| Email["Email"]
    Browser -. "cache kerangka dan data baca" .-> SW["Service worker"]
```

- **SPA (`frontend/`)**: menampilkan layar dan mengirim niat pengguna; tidak memuat aturan bisnis.
- **API Laravel (`backend/`)**: menerapkan seluruh aturan bisnis dalam transaksi atomik, menulis log append-only, melayani SPA dan menyajikan hasil build SPA.
- **Penjadwal**: bagian dari aplikasi Laravel, memicu pengingat (jatuh tempo, pinjaman, Tutup Bulan, ambang).
- **MySQL**: satu-satunya penyimpan data (kantong, kebutuhan, jatah, log, ringkasan, notifikasi, konfigurasi).
- **SMTP**: pengiriman email notifikasi; kredensial di konfigurasi server.
- **Service worker (PWA)**: menyimpan kerangka SPA dan data baca; online-first (Keputusan #58).

## 2. Pemetaan Modul PRD → Komponen

Daftar modul dikonfirmasi pemilik (Keputusan #74); pemetaan ke komponen di bawah masih `(assumed, confirm)`.

| Modul PRD (usulan) | Komponen / area kode | Catatan |
| --- | --- | --- |
| 01 Data master | `backend/` domain kebutuhan dan kategori, `frontend/` layar master | Seed awal kategori dan jenis notifikasi |
| 02 Kantong dan log | `backend/` domain kantong dan log | Log append-only, saldo bisa dihitung ulang |
| 03 Jatah token | `backend/` domain jatah | Menyimpan salinan nilai saat disetujui |
| 04 Transaksi | `backend/` domain transaksi | Kembalian, tekor, token tambahan |
| 05 Penutup kekurangan dan pinjaman | `backend/` domain kantong | Urutan tunggal di server |
| 06 Kantong Sisa dan Tabungan | `backend/` domain kantong | Pecahan tabungan |
| 07 Biaya tetap | `backend/` + penjadwal | Pengingat jatuh tempo |
| 08 Tutup Bulan dan riwayat | `backend/` domain periode | Potret ringkasan, penguncian bulan |
| 09 Notifikasi dan pengaturannya | `backend/` + penjadwal + SMTP | Kelompok dan jenis sebagai data |
| 10 Akun dan pengaturan | `backend/` autentikasi dan konfigurasi, `frontend/` layar pengaturan | Satu akun dulu, data punya pemilik; tanggal mulai periode, email, konfigurasi |
| 11 Laporan (ditunda) | Chart.js + react-chartjs-2 (#91) | Dibangun di Rilis 3 |

## 3. Struktur Kode

Satu repo dengan dua bagian (Keputusan #59):

```
backend/    aplikasi Laravel (API, penjadwal)
frontend/   SPA React + TypeScript (PWA)
docs/       dokumentasi
```

Struktur di dalam masing-masing bagian: <!-- FILL: belum diputuskan. -->

## 4. Antarmuka

- **UI**: SPA responsif yang bisa dipasang di layar HP (PWA).
- **API**: JSON di bawah `/api`, satu asal (origin) dengan SPA, autentikasi sesi cookie `(assumed, confirm)`.
- Format kontrak API dan versi: <!-- FILL: belum diputuskan. -->

## 5. Persyaratan Non-Fungsional

- **Integritas riwayat** (Keputusan #52): log append-only, jatah menyimpan salinan nilai, tidak ada hapus permanen, ringkasan bulan berupa potret, saldo bisa dihitung ulang dari log.
- **Atomik**: setiap perpindahan antar kantong terjadi dalam satu transaksi database (kedua sisi berubah, atau tidak sama sekali).
- **Online-first**: pencatatan butuh koneksi; kerja offline penuh di luar lingkup awal.
- **Privasi dan rahasia**: kredensial SMTP di environment; tidak ada rahasia di repo.
- **Tanpa push notification.**
- Performa dan kebutuhan lain: tidak disebutkan pemilik.

## 6. Penanganan Error

<!-- FILL: belum diputuskan. -->

## 7. Skala & Keandalan

Satu pengguna pada tahap awal; desain data siap multiuser (setiap data punya pemilik). Skala lebih besar: belum didefinisikan. Cadangan: otomatis harian di server (di VPS dan di luar VPS) dan manual lewat tombol unduh di app; pemulihan wajib diuji (Keputusan #82). Detail: simpan 30 hari, salinan luar VPS ke Google Drive atau Dropbox, unduhan .sql.gz dan ZIP CSV, email bila gagal (Keputusan #90).
