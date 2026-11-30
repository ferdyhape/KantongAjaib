# Diagram Alur — Kantong Ajaib

**Status:** Draft

> Dokumen opsional: hanya untuk alur yang kompleks atau rawan salah paham. Hanya alur yang dikonfirmasi pemilik yang digambar.

## 1. Penutup Kekurangan Uang

```mermaid
flowchart TD
    A["Butuh uang: tekor transaksi atau token tambahan"] --> B{"Kantong Tekor cukup?"}
    B -- ya --> B1["Ambil dari Kantong Tekor (Pindah, dicatat)"]
    B -- tidak --> C{"Kantong Sisa cukup?"}
    C -- ya --> C1["Ambil dari Kantong Sisa (Pindah, ditandai penalangan)"]
    C -- tidak --> D{"Dompet Utama cukup?"}
    D -- ya --> D1["Ambil dari Dompet Utama (Pindah, dicatat)"]
    D -- tidak --> E["Ambil dari Kantong Tabungan sebagai pinjaman (ditandai minus)"]
```

**Sumber kebutuhan:** [Spesifikasi](../spec/specification.md) bagian 8, Keputusan #18, #19, #3.
**Catatan implementasi:** seluruh urutan dijalankan di server dalam satu transaksi database. Bila satu kantong tidak cukup untuk seluruh kebutuhan, apakah kebutuhan dipecah di beberapa kantong atau seluruhnya dari satu kantong: tidak diputuskan, lihat pertanyaan terbuka O7 di bawah.

## 2. Pembuatan dan Perubahan Jatah Bulanan

```mermaid
flowchart TD
    A["Pilih sumber draf: dari nol, salin bulan lalu, template"] --> B["Susun draf (bisa disimpan dan dilanjutkan)"]
    B --> C{"Bulan lalu sudah ditutup?"}
    C -- tidak --> X["Tidak bisa disetujui: tutup bulan lalu dulu"]
    C -- ya --> D{"Ada pinjaman tabungan belum lunas?"}
    D -- ya --> D1["Dialog: kembalikan sekarang atau nanti (boleh nanti)"]
    D -- tidak --> E
    D1 --> E{"Total jatah <= saldo Dompet Utama?"}
    E -- tidak --> X2["Tidak bisa disetujui: kurangi jatah"]
    E -- ya --> F["Setujui: salin nilai ke butir jatah, Pindah Dompet Utama ke kantong tiap kebutuhan (dicatat)"]
    F --> G["Di tengah bulan: tambah token (Pindah dari Dompet Utama) atau kurangi token belum terpakai (Pindah ke Dompet Utama)"]
```

**Sumber kebutuhan:** [Spesifikasi](../spec/specification.md) bagian 6, Keputusan #16, #20, #31, #32, #34, #40.

## 3. Tutup Bulan

```mermaid
flowchart TD
    A["Notifikasi pengingat akhir bulan"] --> B["Pengguna membuka Tutup Bulan"]
    B --> C["Tampilkan ringkasan lengkap dan saran Kantong Sisa menumpuk (bila di atas ambang)"]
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

## Pertanyaan Terbuka untuk Alur

- **O7:** bila Kantong Tekor hanya cukup sebagian dari kebutuhan, apakah sisa kebutuhan diambil dari kantong berikutnya (pecah), atau seluruhnya dari kantong berikutnya? Contoh: tekor 4k, Kantong Tekor sisa 1k; apakah 1k dari Kantong Tekor dan 3k dari Kantong Sisa? `(assumed, confirm: pecah)`. Belum ditanyakan kepada pemilik.
