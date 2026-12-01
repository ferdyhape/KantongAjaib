# Design System — Kantong Ajaib

**Status:** Sebagian diputuskan (Keputusan #95, 2026-12-01); nilai detail bertanda `(assumed, confirm)`

Sumber: enam referensi pemilik di [../frontend-reference/](../frontend-reference/). Yang diambil dari referensi adalah **struktur dan hierarki**, bukan gayanya: referensi memakai gradasi, kaca buram, dan kartu seragam yang justru menjadi ciri tampilan generik. Pemilik tidak menginginkan tampilan "AI slop".

## 1. Prinsip

- **Riwayat adalah fungsi pokok**: log dan ringkasan mudah dibuka dan dibaca (#52, #43).
- **Tanda jelas untuk keadaan khusus**: pinjaman Kantong Tabungan (tiga angka sejajar, #73), token tambahan "bukan dari jatah", catatan "susulan" dengan tanggal asli, penalangan antar kantong (#3, #33, #42, #54).
- **SPA yang mulus**, terasa seperti app.
- **Warna ada pada data, bukan pada kerangka.** Satu aksen untuk aksi utama dan data utama; hijau dan merah hanya untuk arti (masuk/keluar, baik/buruk).
- **Gaya mengikuti referensi (#96)**: gradasi halus hanya pada aksen (tombol, merek, panel sorotan), kartu sorotan berwarna, radius besar (20), bayangan lembut pada kartu. Tanpa kaca buram dan glow. Permukaan dipisahkan selisih nada.
- **Angka adalah tipografi**: angka besar tanpa ikon dalam lingkaran berwarna; font angka tabular; nominal rata kanan.
- **Kosakata produk** (kantong, token, tekor, tutup bulan), bukan istilah generik ("Items", "Records").
- **Keadaan jujur**: nol tampil sebagai nol, data kosong tampil sebagai tanda strip, bagian kosong tetap punya bingkai.
- Aksi harian cepat (memilih kebutuhan, mengisi nominal, simpan) `(assumed, confirm)`.

## 2. Tata Letak

- Mobile-first; di layar lebar menjadi rel navigasi di kiri dengan konten maksimal 720px `(assumed, confirm)`.
- Navigasi: bilah bawah di HP (tujuan hanya yang sudah ada), rel samping di desktop. Tombol aksi cepat "+" di tengah bilah bawah menyusul saat pencatatan transaksi ada.
- Layar yang sudah disebut keputusan: layar utama (sisa token), daftar kantong, riwayat per kantong, daftar log dengan filter, jatah bulanan (draf), Tutup Bulan, notifikasi, pengaturan. Susunan layar selain masuk dan pengaturan: belum diputuskan.

## 3. Token Visual `(assumed, confirm)`

Diimplementasikan di `frontend/src/styles/tokens.css`. Tema ikut sistem dan bisa diganti manual (terang, gelap, otomatis).

| Peran | Terang | Gelap |
| --- | --- | --- |
| Latar | `#F3F4F9` | `#0E0F1A` |
| Permukaan (kartu) | `#FFFFFF` | `#171829` |
| Permukaan 2 (isian, chip) | `#ECEEF6` | `#20223A` |
| Teks | `#14152B` | `#ECEDF8` |
| Teks sekunder | `#565A78` | `#A3A6C2` |
| Garis halus | `#E1E3EE` | `#2A2C47` |
| Aksen (tombol, data utama) | `#4B4FD8` | `#6C70F0` |
| Masuk / baik | `#12805C` | `#3FBF94` |
| Keluar / buruk | `#C23A3A` | `#F07A7A` |
| Peringatan | `#9A5B06` | `#E0A94A` |

- **Tipografi** (semua di tokens.css, tidak ada ukuran/bobot di luar token): Poppins (bawaan), dimuat lokal. Pengguna dapat mengganti font (10 pilihan) di Pengaturan > Tampilan (Keputusan #97).
  - Ukuran: xs 12 (label kecil), s 14 (petunjuk, label), m 16 (isi), l 20 (judul layar, judul kartu), xl 28 (judul besar), xxl 36 (angka saldo).
  - Bobot: regular 400, medium 500, semibold 600, bold 700, extrabold 800 (hanya angka saldo dan monogram).
  - Tinggi baris: 1,5 untuk isi, 1,15 untuk angka dan judul besar. Jarak huruf: -0,01em untuk judul, -0,02em untuk angka besar.
  - Angka memakai 	abular-nums; judul memakai 	ext-wrap: balance.
- **Jarak**: kelipatan 4 (4, 8, 12, 16, 24, 32, 48).
- **Bentuk**: radius 20 untuk kartu, 14 untuk kontrol, penuh untuk chip. Satu keputusan, dipakai di mana-mana.
- **Sentuhan**: target minimal 44px.
- **Ikon**: belum diputuskan; ikon dan warna kebutuhan menyusul bersama data master (#38).

## 4. Komponen Inti

Dibuat di `frontend/src/ui/`: kerangka aplikasi (navigasi bawah/rel), kartu, tombol (utama, sekunder), isian formulir dengan label dan pesan galat, pengganti tema. Komponen lain (kartu kantong, daftar log, dialog saran urutan) dibuat saat modulnya dikerjakan. Pustaka komponen eksternal: tidak dipakai `(assumed, confirm)`.

## 5. Aksesibilitas dan Bahasa

- Bahasa antarmuka: Indonesia `(assumed, confirm)`.
- Kontras teks minimal 4,5:1 di kedua tema; fokus terlihat; seluruh kontrol bisa dipakai dengan keyboard; `prefers-reduced-motion` dihormati.

## 6. Belum Diputuskan

- Susunan layar selain masuk dan pengaturan; set ikon; palet warna kebutuhan.
- Pustaka grafik sudah diputuskan (Chart.js, #91) tetapi gaya grafiknya belum.
- Perilaku tampilan saat offline (SPA online-first, lihat ADR-001).

## Preferensi tampilan pengguna (#97)

Disimpan di localStorage (`kantong-appearance`; tema di `kantong-theme`), dipasang sebagai atribut `data-*` pada `<html>` yang menimpa token di tokens.css. Tanpa atribut = nilai bawaan.

| Atribut | Pilihan (bawaan tebal) | Token yang berubah |
|---|---|---|
| data-theme | **otomatis**, terang, gelap | palet |
| data-font | **poppins**, outfit, jakarta, dmsans, inter, manrope, lexend, nunito, atkinson, system | `--font` |
| data-size | kecil, **normal**, besar, sangat-besar | font-size akar (semua ukuran memakai rem) |
| data-density | rapat, **normal**, lega | `--dens` (skala `--sp-*`) |
| data-radius | tajam, **normal**, bulat | `--r-card`, `--r-ctl` |
| data-accent | **indigo**, biru, ungu, hijau, teal, merah-muda | `--hue`/`--chroma` menurunkan `--accent`, `--grad` |
| data-motion | **normal**, kurang | mematikan transisi dan animasi |

> **Catatan (#101):** pilihan tampilan (#97) dihapus sementara; UI statis (terang, Poppins) sampai kemiripan dengan referensi tercapai.


> #102: hierarki tipografi dan ukuran ikon ada di token --type-* / --icon-* (tokens.css). Halaman selain Beranda memakai breadcrumb di topbar.
