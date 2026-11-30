# PRD: Biaya Tetap

**Status:** Draft (menunggu review pemilik) · **Sumber:** Spesifikasi bagian 11 (dan #27–#29, #46, #69, #70) · **Rilis:** 2 · Lihat [00-overview.md](00-overview.md)

## 1. Ringkasan

**Pernyataan Masalah:** Biaya tetap (kos, listrik, cicilan) bernilai besar dan jatuh tempo pada tanggal tertentu. Uang untuknya tidak boleh termakan tekor tanpa disadari, tetapi pemilik tidak ingin uangnya ditahan atau dicatat otomatis.
**Solusi yang Diusulkan:** Biaya tetap sebagai tipe kebutuhan dengan dua cara bayar (langsung atau lewat token), pencatatan manual saat jatuh tempo, dan "dana tagihan" yang memunculkan reminder sebelum uang di Dompet Utama berkurang di bawahnya.
**Jejak metrik keberhasilan:** belum ada metrik yang didefinisikan.

## 2. Cerita Pengguna & Kriteria Penerimaan

**US1 — Mengatur biaya tetap**
Sebagai pemilik uang, saya ingin menandai kebutuhan sebagai biaya tetap dan memilih cara bayarnya, agar sesuai dengan cara saya membayar.

- [ ] Kebutuhan bertipe **tetap** punya dua cara bayar yang dipilih per kebutuhan: **langsung dari Dompet Utama** atau **lewat token** (resolved 2026-12-01, #27).
- [ ] Biaya tetap punya tanggal jatuh tempo, dan boleh punya perkiraan nominal (opsional) (#29, #69). Field-nya dikelola di modul 01.
- [ ] Jatuh tempo berupa tanggal kalender; tagihan masuk periode bila tanggal itu jatuh di dalam periode berjalan (resolved 2026-12-01, #79). Contoh: periode 25 Januari sampai 24 Februari; Kos tanggal 5 jatuh pada 5 Februari, Listrik tanggal 28 jatuh pada 28 Januari.
- [ ] Pemilik boleh mengubah tanggal jatuh tempo untuk satu periode saja; data master tidak berubah (#79) `(assumed, confirm: tercatat di log)`.
- [ ] Tanggal 29, 30, atau 31 di bulan yang lebih pendek jatuh pada hari terakhir bulan itu `(assumed, confirm)`.
- [ ] Biaya tetap langsung tidak masuk total jatah token (#27).

**US2 — Membayar biaya tetap langsung**
Sebagai pemilik uang, saya ingin mencatat pembayaran biaya tetap saat jatuh tempo dengan nominal yang sebenarnya, agar tagihan yang berubah (mis. listrik) tidak bermasalah.

- [ ] Pencatatan **manual** saat jatuh tempo, nominal diisi bebas tiap kali; tidak ada pencatatan otomatis atau terjadwal (#28).
- [ ] Pembayaran berjenis **Keluar** dari Dompet Utama dengan kategori terkait (mis. Sewa), tercatat di log (#27, #28).
- [ ] Bila saldo Dompet Utama kurang, dialog penutup kekurangan muncul (modul 05, #68); pembayaran nyata selalu bisa dicatat.
- [ ] Setelah dicatat, tagihan itu dianggap **sudah dibayar** untuk periode berjalan `(assumed, confirm: ada pembayaran Keluar untuk kebutuhan itu di periode berjalan)`.

**US3 — Membayar biaya tetap lewat token**
Sebagai pemilik uang, saya ingin biaya tetap tertentu ikut jatah token, agar uangnya sudah terpisah sejak awal periode.

- [ ] Jatah **1 token per periode** senilai nominal tagihan, dengan kantong sendiri (#27, #16, #17).
- [ ] Pembayaran dicatat sebagai pemakaian token (modul 04).
- [ ] Bila tagihan lewat token belum dibayar saat Tutup Bulan, Tutup Bulan memperingatkan dan pemilik memilih bayar dulu atau lanjutkan konversi, yang ditandai di ringkasan (resolved 2026-12-01, #80); dirinci di modul 08.

**US4 — Dana tagihan dan reminder**
Sebagai pemilik uang, saya ingin diingatkan sebelum uang yang kemungkinan untuk tagihan berkurang, agar saya memutuskan dengan sadar tanpa uang ditahan.

- [ ] **Dana tagihan** = jumlah perkiraan nominal semua biaya tetap langsung periode berjalan yang belum dibayar (resolved 2026-12-01, #69).
- [ ] Uang **tidak ditahan**: seluruh saldo Dompet Utama tetap bebas dipakai (#69).
- [ ] Tindakan yang akan membuat saldo Dompet Utama **di bawah dana tagihan** memunculkan reminder **sebelum dijalankan**: tagihan apa yang belum dibayar, besar dana tagihan, dan saldo sesudah tindakan (#69).
- [ ] Tindakan yang memicu reminder: Pindah dari Dompet Utama (ke kantong lain atau tabungan), penambahan jatah, Other Keluar, serta tekor atau token tambahan yang mengambil dari Dompet Utama (#69).
- [ ] Pemilik memilih melanjutkan atau mengubah tindakan; bila melanjutkan, log ditandai "dilanjutkan setelah reminder tagihan" (#69).
- [ ] Reminder untuk tagihan yang sama muncul **sekali per hari**; tindakan berikutnya di hari yang sama dijalankan tanpa dialog dan tetap di-log dengan penanda (#70).
- [ ] Biaya tetap tanpa perkiraan nominal tidak menambah dana tagihan `(assumed, confirm)`.
- [ ] Sebelum modul ini ada (Rilis 1), dana tagihan dianggap 0 dan reminder tidak aktif.

**US5 — Melihat dan mengingat jatuh tempo**
Sebagai pemilik uang, saya ingin tahu tagihan mana yang akan jatuh tempo, agar tidak terlewat.

- [ ] Daftar tagihan periode berjalan dengan status (belum dibayar atau sudah dibayar) dan tanggal jatuh temponya tampil di layar `(assumed, confirm: layar ini belum dibahas)`.
- [ ] Pengingat lewat notifikasi H-3 dan H-0 (bisa diatur per kebutuhan), dan bila terlewat diingatkan H+1 lalu berhenti (#46); dirinci di modul 09 (Rilis 3).
- [ ] Notifikasi punya tombol cepat "Catat pembayaran" yang membuka form dengan kebutuhan terisi; **nominal tetap diisi pemilik**; email berisi tautan ke form dan tidak mencatat apa pun sendiri (#29).

## 3. Kebutuhan Fungsional

**Wajib (P0):** cara bayar langsung dan lewat token; pembayaran manual dengan nominal bebas; status dibayar; dana tagihan dan reminder dengan frekuensi sekali per hari.
**Sebaiknya (P1):** daftar tagihan periode berjalan di layar; tombol cepat "Catat pembayaran" (menunggu modul 09).

## 4. Kebutuhan Non-Fungsional

- Perhitungan dana tagihan dan pemeriksaan reminder dilakukan di server (batasan keras 1), bukan di SPA.
- Pencatatan butuh koneksi (online-first, #58).

## 5. Dependensi

- Bergantung pada: modul 01 (kebutuhan bertipe tetap), 02 (kantong, log), 05 (dialog kekurangan), 04 (pemakaian token), 10 (periode).
- Memengaruhi: modul 03, 05, 04 (tindakan yang memicu reminder), 08 (status tagihan di ringkasan), 09 (pengingat jatuh tempo).

## 6. Pertanyaan Terbuka

- Tidak ada pertanyaan terbuka tentang jatuh tempo dan periode (O19 terjawab, Keputusan #79).
- Tidak ada pertanyaan terbuka tentang tagihan lewat token yang belum dibayar (O20 terjawab, Keputusan #80).

## Asumsi dan celah

- Status "sudah dibayar" ditentukan dari ada atau tidaknya pembayaran Keluar untuk kebutuhan itu di periode berjalan `(assumed, confirm)`.
- Tagihan tanpa perkiraan nominal tidak menambah dana tagihan `(assumed, confirm)`.
