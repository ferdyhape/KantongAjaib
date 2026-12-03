# 05 — Migrasi Data dan Risiko

## Prinsip migrasi
1. **Cadangan dulu:** `deploy/backup-db.sh` + salinan lepas sebelum tiap deploy yang berisi migrasi.
2. **Latih di salinan produksi** (impor dump ke DB lokal, jalankan `migrate`, jalankan uji dan penelusuran manual, uji `migrate:rollback`).
3. **Migrasi data idempoten** dan memakai tabel pemetaan eksplisit (dulu → baru), bukan cari-ganti buta.
4. Migrasi **bisa dibalik** (`down()` memetakan kembali).
5. Pada MySQL, kolom enum/varchar diubah dengan `UPDATE` pada nilai; bila ada CHECK/ENUM, ubah definisi dulu (tambah nilai baru → ubah data → hapus nilai lama).

## Pemetaan nilai
Lihat berkas 02 (tabel enum). Seluruh pemetaan disimpan sebagai satu konstanta/berkas yang dipakai migrasi **dan** uji agar konsisten.

## Titik rawan khusus

### Trigger append-only `pocket_logs` (batasan keras 2)
Trigger melarang UPDATE/DELETE. Keputusan **D2 = A**: log lama **tidak diubah**. Aplikasi membaca nilai lama (`event`, `flags`, `reason`) lewat **pemetaan baca** (`legacy → key`); baris baru memakai nilai baru. Trigger tidak disentuh, tetapi:
- Ada dua dialek (SQLite dan MySQL `SIGNAL`). ALTER tabel di SQLite menghapus trigger diam-diam, jadi setiap migrasi yang menyentuh `pocket_logs` harus diikuti uji trigger (T4).
- Pesan trigger (`pocket_logs bersifat append-only`) ikut diterjemahkan hanya bila trigger dibuat ulang; bila tidak, pesan lama dipetakan di sisi aplikasi.
- Pemetaan baca disimpan satu tempat dan dipakai juga oleh uji.

### Potret periode (batasan keras 5)
`period_closings.summary` JSON tidak boleh berubah angkanya. Pemetaan hanya pada kunci/label (kembalian, tekor_used, pecahan_utama, utama_split, catatan); sebaiknya **dibaca lewat pemetaan** seperti log, bukan ditulis ulang. Verifikasi dengan fixture potret lama (T5) dan perbandingan total tiap periode.

### Riwayat git
D5: `git filter-repo` (ganti email di metadata, hapus 6 gambar pihak ketiga). Semua hash berubah dan perlu force-push; lakukan di R9 setelah cadangan, sebelum repo dibuka.

### Tautan notifikasi lama
`notifications.link` memuat route/param Indonesia (`/tabungan?kembalikan=1`, `/tagihan?bayar=…`, `/?catat=1`). Migrasikan, **dan** pertahankan redirect + alias param di frontend.

### Saldo/ledger
Rombak tidak boleh mengubah satu angka pun. Verifikasi: sebelum dan sesudah migrasi, bandingkan `SUM` saldo per kantong, jumlah baris per tabel, dan hash potret.

## Daftar risiko

| # | Risiko | Dampak | Mitigasi |
| --- | --- | --- | --- |
| R1 | Migrasi enum merusak data produksi | Tinggi | Cadangan, latihan di salinan, `down()`, verifikasi checksum |
| R2 | Trigger append-only (dua dialek) | Tinggi | D2=A; uji trigger SQLite+MySQL (T4) |
| R3 | Potret periode berubah | Tinggi | Pemetaan kunci saja; bandingkan total |
| R4 | Tautan notifikasi/bookmark lama mati | Sedang | Migrasi link + redirect + alias param |
| R5 | Mengubah nama migrasi lama membuat `migrate` menjalankannya lagi | Sedang | Jangan ganti nama migrasi yang sudah jalan; atau ubah baris `migrations` di migrasi yang sama |
| R6 | Cache PWA menyajikan bundel lama dengan API baru | Sedang | Naikkan versi SW; deploy serentak; `skipWaiting` |
| R7 | String tertinggal (campur bahasa) | Rendah | Pemeriksaan otomatis string hardcoded + uji paritas kunci |
| R8 | Format angka/tanggal salah di locale Inggris | Sedang | Uji unit per locale; `Intl` |
| R9 | Terjemahan istilah keuangan menyesatkan | Rendah | Glosarium disetujui; tinjau pemilik |
| R10 | Riwayat Keputusan kehilangan penomoran | Sedang | Nomor tidak diubah; cek tautan `#nn` |
| R11 | Rahasia/data pribadi di riwayat git | Tinggi (portfolio) | Berkas 07: audit dan bersihkan riwayat |
| R12 | Rombak terlalu besar, kehilangan kendali | Sedang | Fase kecil, uji hijau, merge `--no-ff` per fase |

## Rollback
- Kode: revert merge fase.
- Data: `migrate:rollback` ke batch sebelum fase; bila gagal, restore cadangan.
- Frontend: SW versi sebelumnya tetap di cache sampai diganti; rilis ulang bundel lama bila perlu.
