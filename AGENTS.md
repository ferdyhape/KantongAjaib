# AGENTS.md — Kantong Ajaib

Instruksi untuk setiap agen pengodean AI yang bekerja di proyek ini. Berkas ini adalah SATU-SATUNYA sumber instruksi agen; berkas agen lain (`CLAUDE.md`, dll.) hanya menunjuk ke sini.

> **Aturan bagian:** bila sebuah bagian atau butir tidak berlaku untuk proyek ini, tulis `Tidak berlaku — diputuskan YYYY-MM-DD oleh <siapa>` dan catat di [revision-log.md](docs/development/revision-log.md). Jangan menghapus diam-diam, jangan mengisi dengan tebakan.

## 1. Ikhtisar Proyek

Kantong Ajaib adalah app web untuk mencatat pemasukan dan pengeluaran pribadi dengan sistem token per kebutuhan, lengkap dengan riwayat untuk belajar mengelola keuangan. Dikerjakan sendirian oleh pemilik, dibantu Claude Code dan Copilot. Belum ada kode.

Stack: backend Laravel (API) dengan MySQL; front-end React + TypeScript sebagai SPA + PWA online-first; satu repo (`backend/`, `frontend/`), satu server. Versi dan pustaka belum ditentukan (lihat [ADR-001](docs/architecture/00-tech-stack-adr.md)).

Tujuan sekunder pemilik: belajar React dan TypeScript lewat proyek ini. Karena itu, kerjakan bertahap (layar yang hanya membaca data dulu, lalu formulir sederhana, lalu aksi yang mengubah data), jelaskan kode yang kamu tulis, dan biarkan pemilik menulis sendiri beberapa komponen awal. Pemilik kuat di Laravel, kosong di keluarga JavaScript (Keputusan #60).

Teks ini adalah ikhtisar dan tidak diperbarui otomatis. Status sebenarnya ada di tracker di [checklist.md](docs/development/checklist.md).

## 2. WAJIB Dibaca Sebelum Mulai (urut)

1. [docs/INDEX.md](docs/INDEX.md) — peta seluruh dokumentasi.
2. [docs/development/checklist.md](docs/development/checklist.md) bagian 2 — tracker status.
3. [docs/development/roadmap.md](docs/development/roadmap.md) — fase yang dikerjakan dan dependensinya.
4. PRD modul terkait di [docs/prd/](docs/prd/) — SELURUHNYA.
5. Bagian relevan di [docs/architecture/](docs/architecture/).
6. [docs/development/codebase-map.md](docs/development/codebase-map.md) — bila tugas menyentuh kode.
7. [docs/development/revision-log.md](docs/development/revision-log.md) — entri terbaru.

**Checkpoint dokumentasi:** setiap ~0,5–1 fase roadmap, dan sebelum potongan berikutnya, baca ulang butir 2–5 dan 7. Bila implementasi dan dokumen berbeda, berhenti dan perbaiki arah dokumentasi sebelum menulis kode.

**Bila ada butir yang belum dibaca, JANGAN mulai menulis kode.**

## 3. Alur Kerja

1. Pilih tugas dari roadmap sesuai urutan; periksa dependensinya.
2. Tandai tracker "sedang dikerjakan" SEBELUM menulis kode.
3. Ikuti [git-workflow.md](docs/development/git-workflow.md) untuk branch dan commit.
4. Kerjakan checklist modul di [checklist.md](docs/development/checklist.md) bagian 1 (hanya butir yang dikonfirmasi pemilik berlaku).
5. Pada kebutuhan yang ambigu atau saling bertentangan: **jangan berasumsi.** Tanyakan dengan format bagian 5; catat jawabannya di revision log SEBELUM menulis kode.
6. Bila ada uji, uji lulus; checklist lengkap → perbarui [work-log.md](docs/development/work-log.md); ubah tracker menjadi selesai.
7. Ikuti aturan serah-terima di [git-workflow.md](docs/development/git-workflow.md) bila ada; bila tertulis Tidak berlaku, tidak ada yang diserahkan.

## 4. Batasan Keras (tidak bisa ditawar)

Hanya batasan yang dinyatakan atau dikonfirmasi pemilik, masing-masing dengan sumbernya.

1. **Seluruh aturan bisnis berada di server.** SPA hanya menampilkan dan mengirim niat pengguna; jangan jadikan SPA satu-satunya penjaga aturan kantong. (ADR-001; Keputusan #59)
2. **Log perpindahan dana bersifat append-only.** Jangan mengedit atau menghapus entri; koreksi dengan entri pembalik yang merujuk entri aslinya. (Keputusan #52)
3. **Setiap perpindahan dana antar kantong tercatat di log**, termasuk yang dipicu sistem; tidak ada perpindahan diam-diam. (Keputusan #8)
4. **Perpindahan antar kantong terjadi dalam satu transaksi database atomik.** (ADR-001)
5. **Jatah bulanan dan ringkasan Tutup Bulan menyimpan salinan nilai**; perubahan data master tidak boleh mengubah riwayat yang sudah ada. (Keputusan #52, #44)
6. **Kebutuhan, kantong, dan pecahan tidak dihapus permanen**, hanya dinonaktifkan atau diarsipkan. (Keputusan #52)
7. **Bulan yang sudah ditutup terkunci.** Transaksi susulan dicatat di bulan berjalan dengan tanggal asli dan tanda "susulan". (Keputusan #54)
8. **Pengembalian pinjaman tabungan, Tutup Bulan, dan pembagian sisa Dompet Utama hanya terjadi atas input pengguna**, tidak otomatis. (Keputusan #19, #34, #35)
9. **Jangan memasukkan rahasia ke repo** (kredensial SMTP, `.env`). Rahasia hanya di konfigurasi server. (Keputusan #22, ADR-001)
10. **Jangan pernah memaksakan isi ke halaman atau kartu hingga sesak.** Halaman induk menampilkan ringkasan sederhana dan hanya hal terpenting; bila ada yang lebih banyak, buat halaman rincian dan tampilkan semuanya di sana. (Keputusan #137)

## 5. Kapan Harus Bertanya dan Kapan Boleh Memutuskan

- **Boleh memutuskan sendiri:** penamaan, struktur internal dalam satu area, memilih antara dua pendekatan teknis yang sama sahnya, refaktor kecil tanpa perubahan perilaku.
- **WAJIB bertanya dulu:** kebutuhan bisnis yang ambigu, perubahan yang menyimpang dari model data atau struktur yang terdokumentasi, dependensi baru yang berdampak biaya atau vendor, apa pun yang mengubah perilaku yang terdokumentasi di PRD atau spesifikasi, konflik antar dua dokumen.

### Format pertanyaan klarifikasi

Pisahkan apa yang tertulis dari apa yang kamu simpulkan. Setiap pertanyaan memuat: **konteks sumber** (apa yang sudah tertulis), **apa yang belum jelas** dan mengapa penting, **contoh konkret** dengan angka nyata, **opsi dan dampaknya** (rekomendasi boleh), dan **satu pertanyaan langsung**. Setelah dijawab: ringkas sekali, catat di revision log dan dokumen sumber, baru ubah perilaku. **Berlaku juga untuk formulir/pilihan interaktif (ask_user):** kolom pilihan tidak boleh berupa judul singkat saja. Pesan pertanyaan harus lengkap sendiri (konteks, contoh angka nyata, dampak tiap opsi), karena pemilik tidak membaca dokumen saat menjawab (Keputusan #105).

## 6. Referensi Cepat

| Perlu tahu… | Buka |
| --- | --- |
| Kebutuhan sebuah modul | `docs/prd/<NN>-<modul>.md` |
| Urutan & dependensi | `docs/development/roadmap.md` |
| Definisi selesai / status | `docs/development/checklist.md` |
| Aturan branch / commit / review | `docs/development/git-workflow.md` |
| Kemajuan terbaru | `docs/development/work-log.md` + tracker |
| Keputusan sebelum coding | `docs/spec/` Riwayat Keputusan |
| Keputusan saat coding | `docs/development/revision-log.md` |
| Dokumen opsional (model data, alur, design system) | tercantum di `docs/INDEX.md` |
| Aturan UI/UX (WAJIB untuk setiap perubahan tampilan) | `docs/architecture/04-design-system.md` bagian 7 |
