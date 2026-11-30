# PRD: Laporan

**Status:** Draft (menunggu review pemilik) · **Sumber:** Spesifikasi bagian 12 (Keputusan #86) · **Rilis:** belum ditempatkan · Lihat [00-overview.md](00-overview.md)

## 1. Ringkasan

**Pernyataan Masalah:** Ringkasan Tutup Bulan memotret satu periode, tetapi pola baru terlihat dari banyak periode sekaligus. Tanpa laporan lintas periode, pemilik sulit menjawab pertanyaan seperti "apakah tekor Makan makin besar?" atau "apakah tabungan saya tumbuh?".
**Solusi yang Diusulkan:** Laporan lintas periode yang dihitung dari data yang sudah ada, pada versi pertama berisi tren per kebutuhan, pola selisih, dan perkembangan saldo.
**Jejak metrik keberhasilan:** belum ada metrik yang didefinisikan; mendukung fungsi pokok riwayat (#52).

## 2. Cerita Pengguna & Kriteria Penerimaan

**US1 — Melihat tren per kebutuhan lintas periode**
Sebagai pemilik uang, saya ingin melihat pemakaian tiap kebutuhan dari periode ke periode, agar bisa menyesuaikan jatah dan nilai token.

- [ ] Untuk tiap kebutuhan dan tiap periode: token terpakai dibanding jatah, total kembalian, dan total tekor (resolved 2026-12-01, #86, laporan A).
- [ ] Rentang periode dapat dipilih.
- [ ] Token tambahan di luar jatah ditampilkan terpisah dari pemakaian jatah (#33).

**US2 — Melihat pola selisih**
Sebagai pemilik uang, saya ingin tahu apakah saya cenderung boros atau hemat, agar bisa mengatur Kantong Tekor dan nilai token dengan tepat.

- [ ] Net selisih = total kembalian dikurangi total tekor, per kebutuhan dan total, tiap periode (resolved 2026-12-01, #86, laporan C). Contoh dari [simulasi](../spec/simulasi-satu-bulan.md): Makan 27 token seharusnya 540.000 tetapi nyatanya 617.000, jadi boros 77.000.
- [ ] Angka net positif ditandai hemat dan negatif ditandai boros.

**US3 — Melihat perkembangan saldo**
Sebagai pemilik uang, saya ingin melihat bagaimana Kantong Sisa, tabungan, dan pinjaman berkembang, agar tahu apakah kebiasaan saya membaik.

- [ ] Saldo akhir tiap periode untuk Kantong Sisa, tiap pecahan Kantong Tabungan (Seharusnya, Pinjaman, Tersedia), dan total pinjaman belum lunas (resolved 2026-12-01, #86, laporan D; tampilan tiga angka dari #73).
- [ ] Data diambil per periode (saldo akhir) `(assumed, confirm: per periode, bukan per hari)`.

**US4 — Catatan susulan di laporan**
Sebagai pemilik uang, saya ingin tahu angka mana yang memuat catatan susulan, agar saya tidak salah membaca tren.

- [ ] Angka dasar laporan memakai **periode pencatatan**, sehingga angka periode yang sudah ditutup cocok dengan potret ringkasannya (resolved 2026-12-01, #88).
- [ ] Sel yang memuat catatan susulan ditandai, dengan jumlah dan nominal susulannya.
- [ ] Ada tombol "tampilkan menurut tanggal kejadian" yang memindahkan catatan susulan ke periode tanggal aslinya dalam tampilan laporan; potret ringkasan tidak berubah (#88, #54).

**US5 — Bentuk tampilan**
- [ ] Setiap laporan tampil sebagai **tabel dan grafik** (garis atau batang menurut jenis data) (resolved 2026-12-01, #87).
- [ ] Grafik dan tabel dapat dibaca di layar HP (responsif) `(assumed, confirm)`.
- [ ] Pustaka grafik adalah dependensi baru yang belum dipilih; pemilihannya perlu konfirmasi pemilik (ADR-001).

## 3. Kebutuhan Fungsional

**Wajib (P0):** laporan A (tren per kebutuhan), C (pola selisih), D (perkembangan saldo) dengan pilihan rentang periode; setiap laporan tampil sebagai tabel dan grafik (#87).
**Ditunda (di luar versi pertama):** laporan B (pengeluaran per kategori lintas periode), E (pola kekurangan). Laporan B dapat dilakukan sementara lewat ekspor CSV di spreadsheet (#83).

## 4. Kebutuhan Non-Fungsional

- Laporan **tidak mengubah data**, dan dihitung di server dari log dan potret ringkasan (#52, batasan keras 1).
- Periode yang sudah ditutup memakai potret ringkasan sehingga angkanya tidak berubah; periode berjalan ditandai sementara `(assumed, confirm)`.

## 5. Dependensi

- Bergantung pada: modul 08 (potret ringkasan, periode ditutup), 02 (log), 04 (transaksi), 06 (Kantong Sisa dan Tabungan), 05 (pinjaman).

## 6. Pertanyaan Terbuka

- **O2 (sisa):** rilis tempat modul ini dibangun, dan pustaka grafik yang dipakai (dependensi baru, perlu konfirmasi pemilik).
- Tidak ada pertanyaan terbuka tentang laporan acuan catatan susulan (O1 terjawab, Keputusan #88).

## Asumsi dan celah

- Saldo laporan D diambil per periode, bukan per hari `(assumed, confirm)`.
- Periode berjalan ditampilkan sementara dan ditandai `(assumed, confirm)`.
