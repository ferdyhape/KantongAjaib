# Design System — Kantong Ajaib

**Status:** Draft

> Dokumen opsional: hanya untuk proyek dengan antarmuka. Karena pemilik belum memutuskan apa pun tentang nilai visual, setiap bagian ditandai "Belum diputuskan" dan tidak diisi dengan nilai karangan.

## 1. Prinsip

Dari keputusan pemilik yang berdampak pada tampilan:

- **Riwayat adalah fungsi pokok**: log dan ringkasan harus mudah dibuka dan dibaca (Keputusan #52, #43).
- **Tanda jelas untuk keadaan khusus** yang tidak boleh terlewat: pinjaman pada Kantong Tabungan (tiga angka sejajar Seharusnya · Pinjaman minus · Tersedia, Keputusan #73), token tambahan "bukan dari jatah", catatan "susulan" dengan tanggal asli, penalangan antar kantong (Keputusan #3, #33, #42, #54).
- **SPA yang mulus** dan terasa seperti app, bukan halaman yang dimuat ulang tiap berpindah (kebutuhan pemilik).
- Aksi harian (memilih kebutuhan, mengisi nominal, simpan) sebaiknya cepat `(assumed, confirm: usulan dari catatan diskusi, belum dikonfirmasi sebagai prinsip desain)`.

## 2. Tata Letak

Responsif dan nyaman dibuka dari HP, dapat dipasang di layar HP (PWA) (Keputusan #51). Titik henti (breakpoint), grid, dan navigasi: **Belum diputuskan**.

Layar yang sudah disebut keputusan: layar utama (sisa token), daftar kantong, riwayat per kantong, daftar log dengan filter, layar jatah bulanan (draf), Tutup Bulan, daftar notifikasi, pengaturan notifikasi. Isi dan susunan layar: **Belum diputuskan**.

## 3. Token Visual

Warna, tipografi, jarak, bentuk, ikon: **Belum diputuskan**. Nilai yang ditambahkan nanti ditandai `(assumed, confirm)` bila belum dikonfirmasi dan `(implemented)` bila sudah dibuat.

Field kenyamanan di data master kebutuhan (ikon atau warna, urutan tampil) sudah diputuskan ada (Keputusan #38); daftar ikon dan palet warna yang tersedia: **Belum diputuskan**.

## 4. Komponen Inti dan Aturan Pemakaian Ulang

**Belum diputuskan.** Komponen yang kemungkinan dibutuhkan dari kebutuhan: formulir pencatatan cepat, kartu kantong dengan saldo, daftar log dengan filter, ringkasan bulanan, dialog pengingat pinjaman, pengaturan notifikasi dua level. Pustaka komponen UI yang dipakai: **Belum diputuskan**.

## 5. Aksesibilitas dan Bahasa

Bahasa antarmuka: **Belum diputuskan** (bahasa dokumen proyek adalah Indonesia). Aksesibilitas (kontras, ukuran sentuh, pembaca layar): **Belum diputuskan**.

## 6. Belum Diputuskan

- Seluruh nilai visual (bagian 3) dan susunan layar (bagian 2).
- Pustaka komponen UI dan pustaka grafik untuk laporan.
- Bahasa antarmuka dan aturan aksesibilitas.
- Perilaku tampilan saat offline (SPA online-first, lihat ADR-001).
