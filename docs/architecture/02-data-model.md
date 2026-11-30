# Model Data — Kantong Ajaib

**Status:** Draft · **Terkait:** [00-tech-stack-adr.md](00-tech-stack-adr.md), [docs/prd/](../prd/README.md)

> Dokumen opsional (paket data-model dipilih pemilik). Nama di bawah adalah usulan sampai dikonfirmasi; perbarui dokumen ini dalam perubahan yang sama bila skema yang diimplementasikan menyimpang.

## 1. Ikhtisar

Seluruh data disimpan di database MySQL. Setiap data memiliki pemilik (pengguna) sejak awal agar siap multiuser (Keputusan #51). Prinsip data yang berlaku di semua entitas (Keputusan #52):

- **Append-only** untuk log: tidak ada edit atau hapus; koreksi lewat entri pembalik yang merujuk entri asli.
- **Salinan (snapshot)** nilai pada jatah yang disetujui dan ringkasan bulan yang ditutup.
- **Tidak ada hapus permanen** untuk kebutuhan, kantong, dan pecahan; hanya dinonaktifkan atau diarsipkan.
- **Keterlacakan**: tiap entri log memuat periode (bulan), kebutuhan terkait, dan referensi pemicu.
- Nominal uang disimpan sebagai bilangan bulat rupiah `(assumed, confirm)`.

## 2. Entitas dan Relasi

```mermaid
erDiagram
    PENGGUNA ||--o{ KANTONG : memiliki
    PENGGUNA ||--o{ KEBUTUHAN : memiliki
    KATEGORI ||--o{ KEBUTUHAN : mengelompokkan
    KEBUTUHAN ||--o| KANTONG : "punya kantong token"
    KANTONG ||--o{ PECAHAN_TABUNGAN : "dipecah (khusus tabungan)"
    JATAH_BULANAN ||--|{ BUTIR_JATAH : berisi
    KEBUTUHAN ||--o{ BUTIR_JATAH : "disalin ke"
    KANTONG ||--o{ LOG_PERPINDAHAN : "asal atau tujuan"
    TRANSAKSI ||--o{ LOG_PERPINDAHAN : memicu
    PERIODE ||--|| RINGKASAN_BULAN : "potret saat ditutup"
    PENGGUNA ||--o{ NOTIFIKASI : menerima
    KELOMPOK_NOTIFIKASI ||--o{ JENIS_NOTIFIKASI : berisi
    JENIS_NOTIFIKASI ||--o{ NOTIFIKASI : "jenis dari"
```

Relasi di atas `(assumed, confirm)`; entitas diturunkan dari [spesifikasi](../spec/specification.md), bukan dari keputusan skema.

## 3. Detail per Entitas

**Kantong** — jenis (Dompet Utama, Token, Tekor, Sisa, Tabungan), nama, pemilik, status aktif/arsip, tautan ke kebutuhan (untuk Token dan Tekor). Saldo dapat dihitung ulang dari log. Kantong Tabungan dapat bersaldo minus (pinjaman) dengan penanda jelas.

**Pecahan Tabungan** — nama bebas, target nominal opsional, progres, status aktif/arsip.

**Kategori** — nama, Jenis Transaksi bawaan (Masuk, Keluar, Pindah), kategori Other berisi teks bebas per entri, penanda **dikecualikan dari total pemasukan** (dipakai kategori Saldo Awal, Keputusan #67).

**Kebutuhan** — nama, kategori, nilai per token, tipe (tetap atau fleksibel), cara bayar (langsung atau lewat token, untuk tipe tetap), tanggal jatuh tempo (untuk tipe tetap), perkiraan nominal (opsional, untuk biaya tetap langsung; dasar perhitungan dana tagihan, Keputusan #69), ambang notifikasi (satuan dan nilai, opsional), penanda Kantong Tekor, field kenyamanan (catatan, ikon atau warna, urutan tampil), status aktif/arsip.

**Jatah Bulanan dan Butir Jatah** — periode, status (draf atau disetujui), sumber draf (dari nol, salin bulan lalu, template). Butir jatah menyimpan **salinan** nama, kategori, dan nilai token saat disetujui, ditambah jumlah token. Butir jatah juga bisa berupa **baris tabungan** (pecahan tabungan dan nominal) tanpa nilai token (Keputusan #66). Template jatah adalah jatah yang disimpan untuk dipakai ulang.

**Transaksi** — jenis transaksi, kategori, kebutuhan terkait, jumlah token, nilai token tersalin, uang asli yang keluar, selisih (kembalian atau tekor), penanda token tambahan di luar jatah, tanggal kejadian, tanggal pencatatan, penanda susulan.

**Log Perpindahan** (append-only) — waktu, jenis peristiwa, kantong asal, kantong tujuan, nominal, alasan, referensi pemicu, periode, id kebutuhan, referensi entri asli bila entri pembalik.

**Periode** — tanggal mulai dan tanggal akhir (dari tanggal mulai yang ditentukan pengguna, Keputusan #71), status (berjalan atau ditutup), waktu penutupan. Periode yang ditutup terkunci. Setiap catatan masuk ke periode menurut tanggal pencatatannya.

**Tagihan Periode** — pasangan kebutuhan bertipe tetap dan periode: tanggal jatuh tempo efektif (dari tanggal kalender di master yang jatuh di dalam periode, atau diubah pemilik untuk periode itu saja, Keputusan #79), perkiraan nominal tersalin, dan status dibayar `(assumed, confirm)`.

**Ringkasan Bulan** — potret isi lengkap saat penutupan: sisa token per kebutuhan, total kembalian, total tekor dan pemakaian Kantong Tekor, pinjaman belum lunas, pengeluaran per kategori, perbandingan bulan lalu, saldo awal dan akhir tiap kantong, total pemasukan, penalangan antar kantong, token tambahan, perpindahan Dompet Utama, biaya tetap yang dibayar, pengambilan dan pengembalian pinjaman.

**Pinjaman Tabungan** — pecahan asal, jumlah, sisa minus, riwayat pengembalian (terhubung ke log).

**Notifikasi** — jenis, kelompok, pesan, status (baru atau dibaca), tautan ke data terkait, kanal terkirim.

**Kelompok dan Jenis Notifikasi** — disimpan sebagai data: nama, kelompok, nilai bawaan kanal, nilai bawaan ambang. **Preferensi Notifikasi** — override per kelompok dan per jenis (mati, di dalam app, di dalam app + email), serta jam pengiriman per jenis (opsional, Keputusan #81).

**Konfigurasi Pengguna** — tanggal mulai periode (bawaan 1, dibatasi 1–28 `(assumed, confirm)`), pecahan pinjaman bawaan (opsional, Keputusan #78), zona waktu dan jam pengiriman bawaan (Keputusan #81, tanpa nilai bawaan zona waktu), tanggal gajian dan perkiraan nominal gaji (opsional, Keputusan #85), alamat email tujuan, ambang saran Kantong Sisa, angka bawaan ambang. Rahasia (kredensial SMTP) tidak di database, tetapi di environment server.
