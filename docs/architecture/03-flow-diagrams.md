# Diagram Alur — Kantong Ajaib

**Status:** Draft

> Dokumen opsional: hanya untuk alur yang kompleks atau rawan salah paham. Hanya alur yang dikonfirmasi pemilik yang digambar.

## 1. Penutup Kekurangan Uang

```mermaid
flowchart TD
    A["Butuh uang: tekor transaksi atau token tambahan"] --> B["Server menyusun saran pembagian menurut urutan: Kantong Tekor, Kantong Sisa, Dompet Utama, Kantong Tabungan; kantong dihabiskan dulu, sisanya ke kantong berikutnya"]
    B --> C{"Saran menyentuh Kantong Tabungan?"}
    C -- ya --> C1["Dialog ditambah: akan meminjam dari tabungan dan saran mengurangi jatah kantong yang masih bersisa"]
    C -- tidak --> D
    C1 --> D["Dialog menampilkan kekurangan dan saran pembagian"]
    D --> E{"Pengguna menerima saran atau mengubah sumber dan nominal?"}
    E -- terima --> F["Pindah dari sumber saran, tiap bagian entri log (ditandai saran diterima; Kantong Sisa ditandai penalangan; tabungan ditandai pinjaman minus dengan keterangan kantong yang bersisa)"]
    E -- ubah --> G["Pindah dari sumber pilihan sendiri, total pas dengan kekurangan (ditandai dipilih sendiri)"]
```

**Sumber kebutuhan:** [Spesifikasi](../spec/specification.md) bagian 8, Keputusan #18, #19, #3, #65, #68, #72, #92.
**Catatan implementasi:** dialog dan saran dihitung di server; pembagian yang disetujui dijalankan dalam satu transaksi database. Bila satu kantong tidak cukup untuk seluruh kebutuhan, kebutuhan **dipecah**, tiap bagian jadi entri log sendiri (Keputusan #65). "Cukup" dibaca sebagai "ada saldo". Dialog yang sama dipakai oleh diagram 5.

## 2. Pembuatan dan Perubahan Jatah Bulanan

```mermaid
flowchart TD
    A["Pilih sumber draf: dari nol, salin bulan lalu, template"] --> B["Susun draf: token per kebutuhan dan baris tabungan (bisa disimpan dan dilanjutkan)"]
    B --> C{"Bulan lalu sudah ditutup?"}
    C -- tidak --> X["Tidak bisa disetujui: tutup bulan lalu dulu"]
    C -- ya --> D{"Ada pinjaman tabungan belum lunas?"}
    D -- ya --> D1["Dialog: kembalikan sekarang atau nanti (boleh nanti)"]
    D -- tidak --> E
    D1 --> E{"Total jatah <= saldo Dompet Utama?"}
    E -- tidak --> X2["Tidak bisa disetujui: kurangi jatah"]
    E -- ya --> F["Setujui: salin nilai ke butir jatah, Pindah Dompet Utama ke kantong tiap kebutuhan dan ke pecahan tabungan (dicatat)"]
    F --> G["Di tengah bulan: tambah token (Pindah dari Dompet Utama) atau kurangi token belum terpakai (Pindah ke Dompet Utama)"]
```

**Sumber kebutuhan:** [Spesifikasi](../spec/specification.md) bagian 6, Keputusan #16, #20, #31, #32, #34, #40.

## 3. Tutup Bulan

```mermaid
flowchart TD
    A["Notifikasi pengingat akhir bulan"] --> B["Pengguna membuka Tutup Bulan"]
    B --> C["Tampilkan ringkasan lengkap, saran Kantong Sisa menumpuk (bila di atas ambang), dan peringatan tagihan lewat token yang belum dibayar (bayar dulu atau lanjutkan konversi)"]
    C --> D["Pengguna mengisi pembagian sisa Dompet Utama: terbawa, Kantong Sisa, Kantong Tabungan"]
    D --> E{"Pengguna menyetujui?"}
    E -- tidak --> C
    E -- ya --> F["Sisa token ke Kantong Sisa, sisa Kantong Tekor ke Kantong Sisa, pembagian Dompet Utama (semua Pindah, dicatat)"]
    F --> G["Simpan ringkasan sebagai potret, kunci bulan"]
```

**Sumber kebutuhan:** [Spesifikasi](../spec/specification.md) bagian 12, Keputusan #34, #35, #37, #44, #54.

## 4. Pinjaman dari Kantong Tabungan dan Pengembalian

```mermaid
stateDiagram-v2
    [*] --> Berjalan: Pindah dari pecahan tabungan (ditandai minus)
    Berjalan --> Berjalan: Pengembalian sebagian (input pengguna)
    Berjalan --> Lunas: Pengembalian penuh (input pengguna)
    Berjalan --> Berjalan: Pengingat awal bulan dan tiap 7 hari (boleh ditunda 7 hari)
    Lunas --> [*]
```

**Sumber kebutuhan:** [Spesifikasi](../spec/specification.md) bagian 8, Keputusan #19, #42, #45.
**Catatan implementasi:** pengembalian selalu manual berbasis input pengguna; tiga pola (sebelum jatah, sesudah jatah, dicicil) hanyalah pilihan pengguna kapan dan berapa.

## 5. Pengeluaran Langsung yang Melebihi Saldo Dompet Utama

```mermaid
flowchart TD
    A["Catat pengeluaran langsung (biaya tetap atau Other Keluar)"] --> B{"Saldo Dompet Utama cukup?"}
    B -- ya --> B1["Keluar dari Dompet Utama (dicatat)"]
    B -- tidak --> C["Dompet Utama dipakai sampai habis, lalu dialog menampilkan kekurangan dan saran: Kantong Tekor, Kantong Sisa, Kantong Tabungan (pinjaman)"]
    C --> D{"Pengguna menerima saran atau mengubah sumber dan nominal?"}
    D -- terima --> E["Pindah dari sumber saran, lalu Keluar (ditandai saran diterima)"]
    D -- ubah --> F["Pindah dari sumber pilihan sendiri, total pas dengan kekurangan, lalu Keluar (ditandai dipilih sendiri)"]
```

**Sumber kebutuhan:** [Spesifikasi](../spec/specification.md) bagian 8, Keputusan #68.
**Catatan implementasi:** tidak ada penolakan; pembayaran nyata selalu bisa dicatat. Tekor per transaksi dan token tambahan juga memakai dialog ini (Keputusan #92, diagram 1).

## 6. Reminder Dana Tagihan

```mermaid
flowchart TD
    A["Tindakan yang mengurangi Dompet Utama (Pindah, tambah jatah, Other Keluar, tekor atau token tambahan)"] --> B{"Saldo Dompet Utama sesudah tindakan < dana tagihan?"}
    B -- tidak --> Z["Jalankan tindakan (dicatat)"]
    B -- ya --> C["Reminder: tagihan belum dibayar, besar dana tagihan, saldo sesudah tindakan"]
    C --> D{"Pengguna memilih"}
    D -- lanjut --> E["Jalankan tindakan, log ditandai: dilanjutkan setelah reminder tagihan"]
    D -- ubah --> F["Kembali ke tindakan: pilih sumber lain atau kurangi nominal"]
```

**Sumber kebutuhan:** [Spesifikasi](../spec/specification.md) bagian 11, Keputusan #69. Dana tagihan = jumlah perkiraan nominal biaya tetap langsung bulan berjalan yang belum dibayar. Uang tidak ditahan.
**Catatan implementasi:** pemeriksaan dilakukan di server (batasan keras 1 di AGENTS.md); reminder untuk tagihan yang sama muncul sekali per hari (Keputusan #70); tindakan berikutnya di hari yang sama dijalankan tanpa dialog dan tetap di-log dengan penanda.

## Pertanyaan Terbuka untuk Alur

- **O7 (terjawab 2026-12-01):** dipecah, kantong dihabiskan dulu (Keputusan #65).
- **O10, O11, O13:** pengeluaran langsung saat Dompet Utama kurang, Dompet Utama dimakan tekor sebelum biaya tetap jatuh tempo, dan saran sebelum meminjam dari tabungan. Alur yang terdampak (diagram 1) diperbarui setelah dijawab. Lihat [pertanyaan terbuka](../prd/99-open-questions-and-assumptions.md).
