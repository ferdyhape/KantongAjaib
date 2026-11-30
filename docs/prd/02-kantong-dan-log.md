# PRD: Kantong dan Log

**Status:** Draft (menunggu review pemilik) · **Sumber:** Spesifikasi bagian 3, 13 (dan #52, #54, #67) · **Rilis:** 1 · Lihat [00-overview.md](00-overview.md)

## 1. Ringkasan

**Pernyataan Masalah:** Uang yang berpindah antar kantong harus selalu bisa ditelusuri, karena fungsi pokok app ini adalah riwayat untuk belajar. Perpindahan diam-diam atau data yang bisa diubah akan merusak tujuan itu.
**Solusi yang Diusulkan:** Kantong untuk memegang uang, dan log perpindahan append-only yang menjadi sumber kebenaran saldo.
**Jejak metrik keberhasilan:** belum ada metrik yang didefinisikan; fungsi pokok dari #52.

## 2. Cerita Pengguna & Kriteria Penerimaan

**US1 — Melihat kantong dan saldonya**
Sebagai pemilik uang, saya ingin melihat semua kantong dan saldonya, agar tahu uang saya ada di mana.

- [ ] Jenis kantong: Dompet Utama, Kantong Token (satu per kebutuhan), Kantong Tekor, Kantong Sisa, Kantong Tabungan (dengan pecahan) (resolved 2026-12-01, bagian 3).
- [ ] Total uang = jumlah semua kantong (bagian 3).
- [ ] Saldo kantong dapat dihitung ulang dari log dan hasilnya sama dengan saldo yang tampil (#8, #52).
- [ ] Kantong tidak dihapus permanen, hanya diarsipkan (#52).

**US2 — Mencatat saldo awal dan gaji**
Sebagai pemilik uang, saya ingin mencatat gaji dan uang yang sudah ada sebelum memakai app, agar app dimulai dengan angka yang benar.

- [ ] Gaji dicatat sebagai Masuk dan mendarat di Dompet Utama (#15).
- [ ] Gaji dicatat **manual** dengan tanggal dan nominal yang sebenarnya; bonus dan pemasukan lain lewat kategori Masuk lain atau Other; tidak ada pencatatan otomatis (resolved 2026-12-01, #85).
- [ ] Saldo awal dicatat sebagai Masuk kategori Saldo Awal ke Dompet Utama, dikecualikan dari total pemasukan di ringkasan, lalu dibagi lewat jalur biasa (#67).
- [ ] Contoh: saldo awal 10.000.000 dibagi 5.000.000 tabungan, 2.000.000 Dana Darurat, 3.000.000 token; total pembagian pas 10.000.000 dan tiap perpindahan tercatat (#67).
- [ ] Pemasukan non-gaji boleh dicatat lewat Other atau kategori Masuk lain (bagian 4).

**US3 — Memindahkan uang antar kantong**
Sebagai pemilik uang, saya ingin memindahkan uang antar kantong, agar bisa mengatur uang sesuai rencana.

- [ ] Jenis Transaksi Pindah tidak mengubah total uang (#14).
- [ ] Pindah dari Dompet Utama ke pecahan tabungan boleh kapan saja selama saldo Dompet Utama cukup (#66); aturan tabungan dirinci di modul 06.
- [ ] Setiap perpindahan terjadi dalam satu transaksi database atomik: kedua sisi berubah, atau tidak sama sekali (batasan keras 4 di AGENTS.md).

**US4 — Menelusuri riwayat lewat log**
Sebagai pemilik uang, saya ingin membuka log perpindahan, agar paham asal dan alasan setiap perubahan saldo.

- [ ] Log append-only: entri tidak diedit atau dihapus; koreksi lewat entri pembalik yang merujuk entri aslinya (#52).
- [ ] Setiap entri memuat: waktu, jenis peristiwa, kantong asal, kantong tujuan, nominal, alasan, referensi pemicu, periode, dan id kebutuhan terkait (#8, #52).
- [ ] Tampilan: satu daftar kronologis dengan filter minimal kantong, jenis transaksi, dan bulan (periode), ditambah tab riwayat di setiap kantong (#43).
- [ ] Penanda khusus yang wajib terlihat di log: penalangan Kantong Sisa, token tambahan "bukan dari jatah", pinjaman tabungan (minus), catatan susulan dengan tanggal asli, "saran diterima" atau "dipilih sendiri", "dilanjutkan setelah reminder tagihan" (#3, #33, #42, #54, #68, #69).

**US5 — Mencatat transaksi susulan**
Sebagai pemilik uang, saya ingin mencatat transaksi yang lupa dicatat, agar riwayat tetap lengkap.

- [ ] Periode yang sudah ditutup terkunci; catatan susulan dicatat di periode berjalan dengan tanggal aslinya dan ditandai "susulan" (#54).
- [ ] Setiap catatan masuk ke periode menurut tanggal pencatatannya (#71).

**US6 — Mengekspor log**
Sebagai pemilik uang, saya ingin mengekspor log ke spreadsheet, agar bisa belajar dari riwayat di luar app.

- [ ] Log perpindahan dapat diekspor ke **CSV** dengan pilihan rentang periode (resolved 2026-12-01, #83).
- [ ] Kolom CSV minimal sama dengan field log: waktu, jenis peristiwa, kantong asal, kantong tujuan, nominal, alasan, referensi, periode, kebutuhan, dan penanda khusus (#8, #52, #83).
- [ ] Ekspor tidak mengubah data apa pun.
- [ ] Detail format (pemisah kolom, penyandian agar terbaca benar di spreadsheet) adalah keputusan pengembang `(assumed, confirm)`.

## 3. Kebutuhan Fungsional

**Wajib (P0):** kantong dan saldo; log append-only dengan field lengkap; Pindah atomik; saldo awal dan gaji; entri pembalik; filter log; tab riwayat per kantong; penandaan susulan.
**Sebaiknya (P1):** pemeriksaan konsistensi saldo terhadap log yang bisa dijalankan pemilik; ekspor log ke CSV (#83).

## 4. Kebutuhan Non-Fungsional

- **Integritas riwayat:** tidak ada operasi yang mengubah atau menghapus entri log (#52). Dijaga di server dan di database, bukan hanya di tampilan.
- **Atomik:** setiap perpindahan dalam satu transaksi.
- **Keandalan:** riwayat dicadangkan otomatis harian di server (di VPS dan di luar VPS) dan bisa diunduh manual dari app; pemulihan wajib diuji sebelum data nyata dipakai (resolved 2026-12-01, #82). Detail cadangan: O22. Ekspor riwayat: lihat US6 (#83).

## 5. Dependensi

- Bergantung pada: modul 10 (akun, periode), 01 (kebutuhan untuk kantong token).
- Dipakai oleh: semua modul lain; modul 06 mengatur isi kantong Sisa dan Tabungan.

## 6. Pertanyaan Terbuka

- **O1:** laporan acuan utama untuk catatan susulan (tanggal kejadian atau bulan pencatatan), lihat [pertanyaan terbuka](99-open-questions-and-assumptions.md).
- Ekspor riwayat sudah diputuskan (O5 terjawab, Keputusan #83); lihat US6.
- **O22:** detail cadangan (lama simpan, tempat salinan di luar VPS, format unduhan, pemberitahuan bila gagal).
- Cara koreksi yang ramah pengguna (mis. tombol "batalkan" yang membuat entri pembalik) belum dibahas `(assumed, confirm)`.

## Asumsi dan celah

- Nominal disimpan sebagai bilangan bulat rupiah `(assumed, confirm)`.
