# PRD: Data Master

**Status:** Draft (menunggu review pemilik) · **Sumber:** Spesifikasi bagian 4, 5 · **Rilis:** 1 · Lihat [00-overview.md](00-overview.md)

## 1. Ringkasan

**Pernyataan Masalah:** Nilai token, kategori, dan atribut kebutuhan tidak boleh diketik ulang tiap bulan, dan harus bisa berubah tanpa merusak riwayat.
**Solusi yang Diusulkan:** Data master kebutuhan dan kategori yang menjadi sumber jatah bulanan, dengan penonaktifan (bukan hapus) agar riwayat utuh.
**Jejak metrik keberhasilan:** belum ada metrik yang didefinisikan.

## 2. Cerita Pengguna & Kriteria Penerimaan

**US1 — Mengelola kebutuhan**
Sebagai pemilik uang, saya ingin mencatat kebutuhan beserta nilai tokennya, agar jatah bulanan tinggal memilih dari daftar.

- [ ] Satu kebutuhan memiliki **satu** nilai token; tingkat berbeda dibuat sebagai kebutuhan terpisah, mis. "Makan Hemat 15k" dan "Makan Normal 25k" (resolved 2026-12-01, #30).
- [ ] Field kebutuhan: nama, kategori, nilai per token, tipe (tetap atau fleksibel), cara bayar (untuk tipe tetap), tanggal jatuh tempo (untuk tipe tetap), perkiraan nominal (opsional, untuk biaya tetap langsung), ambang notifikasi (satuan + nilai, opsional), penanda Kantong Tekor, dan field kenyamanan (catatan, ikon atau warna, urutan tampil) (#38, #69).
- [ ] Field tipe tetap (cara bayar, tanggal jatuh tempo, perkiraan nominal) hanya muncul dan wajib sesuai aturan bila tipe tetap dipilih.
- [ ] Kebutuhan bertipe Kantong Tekor diperlakukan seperti kebutuhan biasa tetapi ditandai khusus (#5).

**US2 — Mengelola kategori**
Sebagai pemilik uang, saya ingin kategori dengan Jenis Transaksi bawaan, agar pencatatan Masuk, Keluar, dan Pindah konsisten.

- [ ] Setiap kategori terikat pada satu Jenis Transaksi bawaan: Masuk, Keluar, atau Pindah (#11, #14).
- [ ] Kategori **Other** berisi teks bebas per entri, dan tidak punya Jenis Transaksi bawaan sehingga pemilik wajib memilihnya saat memakai Other (#11).
- [ ] Kategori **Saldo Awal** bertipe Masuk dan dikecualikan dari total pemasukan (#67).
- [ ] Kategori awal (seed): Gaji (Masuk), Saldo Awal (Masuk, dikecualikan dari pemasukan), Nabung (Pindah), Other (tanpa bawaan), ditambah contoh umum kategori Keluar: Makan, Transport, Sewa, Tagihan, Beli, Hiburan, Kesehatan (resolved 2026-12-01, #77).
- [ ] Contoh umum boleh diubah atau diarsipkan; keempat kategori aturan tidak boleh diarsipkan `(assumed, confirm)`.
- [ ] Kategori baru dapat dibuat dari teks Other lewat pintasan "Jadikan kategori" di pencatatan (modul 04); berlaku untuk entri berikutnya, entri lama tidak berubah (#84).

**US3 — Menonaktifkan, bukan menghapus**
Sebagai pemilik uang, saya ingin menonaktifkan kebutuhan yang tidak dipakai lagi, agar riwayat lama tidak rusak.

- [ ] Kebutuhan dan kategori tidak dapat dihapus permanen; hanya dinonaktifkan atau diarsipkan (#52).
- [ ] Mengubah nilai token atau atribut master tidak mengubah jatah yang sudah disetujui, karena jatah menyimpan salinan (#52).
- [ ] Kebutuhan nonaktif tidak muncul di pilihan jatah baru tetapi tetap muncul di riwayat.

## 3. Kebutuhan Fungsional

**Wajib (P0):** buat, ubah, dan nonaktifkan kebutuhan dan kategori; seed kategori awal dan kategori Other, Saldo Awal; penanda Kantong Tekor.
**Sebaiknya (P1):** urutan tampil dan ikon atau warna; tanggal jatuh tempo dan perkiraan nominal (dipakai modul 07, Rilis 2); ambang notifikasi (dipakai modul 09, Rilis 3).

## 4. Kebutuhan Non-Fungsional

- Validasi nilai token (bilangan bulat positif rupiah `(assumed, confirm)`) di server.
- Semua perubahan data master tercatat dengan waktu perubahan `(assumed, confirm: pencatatan perubahan master belum dibahas)`.

## 5. Dependensi

- Bergantung pada: modul 10 (akun, setiap data berpemilik).
- Dipakai oleh: modul 03 (jatah), 04 (transaksi), 07 (biaya tetap), 09 (ambang).

## 6. Pertanyaan Terbuka

- Tidak ada pertanyaan terbuka tentang kategori awal (O17 terjawab, Keputusan #77).
- Bolehkah mengarsipkan kebutuhan yang masih punya jatah di periode berjalan? Usulan: boleh, berlaku mulai jatah berikutnya `(assumed, confirm)`.

## Asumsi dan celah

- Nilai token dan nominal disimpan sebagai bilangan bulat rupiah `(assumed, confirm)`.
