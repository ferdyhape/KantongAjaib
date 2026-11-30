# PRD: Kantong Sisa dan Tabungan

**Status:** Draft (menunggu review pemilik) · **Sumber:** Spesifikasi bagian 9, 10 · **Rilis:** 1 · Lihat [00-overview.md](00-overview.md)

## 1. Ringkasan

**Pernyataan Masalah:** Hasil hemat dan tabungan perlu tempat yang jelas, bisa dipakai kembali, dan tidak bercampur dengan uang jatah.
**Solusi yang Diusulkan:** Kantong Sisa untuk hasil hemat (terakumulasi antar bulan) dan Kantong Tabungan dengan pecahan bebas, lengkap dengan cara memakai dan memindahkan isinya.
**Jejak metrik keberhasilan:** belum ada metrik yang didefinisikan.

## 2. Cerita Pengguna & Kriteria Penerimaan

**US1 — Mengumpulkan hasil hemat di Kantong Sisa**
Sebagai pemilik uang, saya ingin kembalian dan sisa jatah terkumpul di satu kantong, agar hasil hemat terlihat.

- [ ] Kembalian per transaksi masuk ke Kantong Sisa (resolved 2026-12-01, #1).
- [ ] Sumber lain (sisa token dan sisa Kantong Tekor akhir bulan) ditangani modul 08 (#6, #7, #34).
- [ ] Saldo Kantong Sisa terbawa dan terakumulasi antar bulan (#9).

**US2 — Memakai isi Kantong Sisa**
Sebagai pemilik uang, saya ingin memakai isi Kantong Sisa untuk tujuan yang berbeda, agar hasil hemat bermanfaat.

- [ ] Tarik untuk membeli: Jenis Transaksi **Keluar**, dengan kategori (#10).
- [ ] Tarik untuk menabung: **Pindah** ke pecahan tabungan (#10, #14).
- [ ] Tarik untuk hal lain lewat Other, pemilik memilih Jenis Transaksi (#10, #11).
- [ ] **Pindah** ke Dompet Utama, sebagian atau seluruhnya (#36).
- [ ] Setiap pemakaian tercatat di log dengan tujuannya.

**US3 — Mengelola Kantong Tabungan dan pecahannya**
Sebagai pemilik uang, saya ingin memecah tabungan menjadi beberapa tujuan, agar tiap tabungan punya makna dan progres.

- [ ] Pecahan dinamai bebas oleh pemilik (per tujuan, rekening, atau lainnya) (#13).
- [ ] Pecahan boleh punya target nominal dan progres (opsional); pecahan tanpa target tetap sah (#41).
- [ ] Pindah antar pecahan diperbolehkan, berjenis Pindah, tercatat di log (#41).
- [ ] Pemilik boleh menandai satu pecahan sebagai **pecahan pinjaman bawaan**, dipakai sebagai saran awal di dialog pinjaman (#78); dirinci di modul 05.
- [ ] Pecahan terbawa antar bulan (bagian 10) dan hanya diarsipkan, tidak dihapus (#52).
- [ ] Pecahan tabungan dapat diarsipkan hanya bila saldo dan pinjamannya nol `(assumed, confirm)`.

**US4 — Menabung dari Dompet Utama**
Sebagai pemilik uang, saya ingin menabung langsung dari gaji, agar tidak harus menunggu Tutup Bulan.

- [ ] Pindah dari Dompet Utama ke pecahan tabungan (kategori Nabung) kapan saja selama saldo Dompet Utama cukup (#66).
- [ ] Baris tabungan di draf jatah bulanan dipindahkan saat jatah disetujui; dirinci di modul 03 (#66).

**US5 — Melihat tabungan saat ada pinjaman**
Sebagai pemilik uang, saya ingin melihat dengan jelas bila tabungan saya sedang dipinjam, agar tidak tertipu angka.

- [ ] Pecahan dan Kantong Tabungan menampilkan tiga angka sejajar: **Seharusnya**, **Pinjaman** (minus, jelas), **Tersedia**. Contoh: 500.000 · −53.000 · 447.000 (resolved 2026-12-01, #73).
- [ ] Di layar sempit boleh dipadatkan jadi satu baris tanpa menghilangkan angka (#73).
- [ ] Pengembalian pinjaman dicatat manual oleh pemilik; dirinci di modul 05 (#19).

## 3. Kebutuhan Fungsional

**Wajib (P0):** kembalian ke Kantong Sisa; tarik dari Kantong Sisa (Keluar, Pindah, Other); Pindah ke Dompet Utama; pecahan tabungan bernama bebas; Pindah Dompet Utama ke tabungan; tiga angka tabungan.
**Sebaiknya (P1):** target dan progres pecahan; Pindah antar pecahan; pengarsipan pecahan.

## 4. Kebutuhan Non-Fungsional

- Semua perpindahan atomik dan tercatat di log (modul 02).
- Aturan hitung (mis. batas saldo cukup, minus) berada di server.

## 5. Dependensi

- Bergantung pada: modul 02 (kantong, log), 10 (akun), 01 (kategori).
- Dipakai oleh: modul 03 (baris tabungan), 05 (pinjaman), 08 (pemindahan saat Tutup Bulan, saran Kantong Sisa menumpuk).
- **Dependensi lunak:** saran saat Kantong Sisa menumpuk (ambang nominal tetap, #37) tampil di Tutup Bulan (Rilis 2) dan notifikasi (Rilis 4); ambang disimpan sejak Rilis 1 lewat modul 10.

## 6. Pertanyaan Terbuka

- Bentuk dan isi alasan "tujuan penarikan" untuk penarikan dari Kantong Sisa yang bukan beli atau tabung belum dirinci `(assumed, confirm: pakai kategori Other dengan teks bebas)`.
- Saran pecahan untuk pinjaman sudah diputuskan (O18, Keputusan #78): pecahan pinjaman bawaan yang ditandai pemilik, dengan cadangan pecahan bersaldo terbesar.

## Asumsi dan celah

- Pengarsipan pecahan hanya bila saldo dan pinjaman nol `(assumed, confirm)`.
