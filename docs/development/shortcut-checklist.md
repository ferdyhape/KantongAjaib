# Ceklis Pintasan (Shortcut) — Kantong Ajaib

**Status:** Dokumen hidup (dibuat 2026-12-03, #161) · **Belum ada kode pintasan baru yang dikerjakan** · **Sumber aturan:** [../architecture/04-design-system.md](../architecture/04-design-system.md) (bagian "Pintasan #161") · **Keputusan:** [revision-log.md](revision-log.md) · **Induk:** [ui-compliance-checklist.md](ui-compliance-checklist.md), [input-ux-checklist.md](input-ux-checklist.md)

Acuan untuk menambah pintasan: jalan pendek dari tempat pengguna berada ke aksi yang hampir pasti ia mau, tanpa mengubah aturan bisnis. Contoh yang sudah ada dan menjadi pola: tombol **Bayar** di Tagihan membuka sheet ringkas (nama, tanggal, nominal, tombol Bayar) tanpa dropdown kebutuhan dan token (#159).

Hasil pemindaian (2026-12-03) membaca: `Beranda`, `CatatSheet`, `TagihanPage`, `TabunganPage`, `KebutuhanPage`, `KebutuhanDetailPage`, `KantongPage`, `PocketDetailPage`, `TutupBulanPage`, `NotifikasiPage`, PRD 02, 03, 05, 06, 07, 08 dan aturan keras `AGENTS.md`. Ini hasil baca kode dan dokumen, bukan uji di browser.

---

## 0. Protokol agen (wajib)

1. Baca ulang bagian 1 (prinsip) dan bagian 2 (yang dilarang) sebelum mengerjakan tiap baris. Pintasan yang bertabrakan dengan bagian 2 **tidak dibuat**, bukan "dibuat dengan pengecualian".
2. **`[x]` hanya dengan bukti**: berkas:baris, atau screenshot 412px/360px (terang/gelap) + apa yang terlihat, + hasil uji server bila menyentuh aturan bisnis. Tanpa bukti tetap `[ ]`.
3. Status: `[ ]` belum, `[~]` sebagian, `[x]` lulus + bukti, `[n/a]` tidak berlaku (alasan), `[!]` melanggar (catat di bagian 7).
4. Urutan: (a) token dan mekanisme bersama (bagian 4 dan 5), (b) per pintasan (bagian 3), (c) verifikasi skenario (bagian 6).
5. **Pintasan hanya mengisi dan membuka; server tetap penjaga.** Semua validasi dan aturan kantong tetap di backend (aturan keras 1). Jangan menambah endpoint "lewat jalan pintas" yang melewati aturan normal.
6. Pintasan memakai komponen dan sheet yang **sudah ada** (`CatatSheet`, sheet Pindah, dst.) lewat prop prasetel. Dilarang membuat form kembar untuk pintasan.
7. Nilai yang dikirim ke API tidak berubah. Yang berubah hanya isian awal dan jumlah ketukan.
8. Tidak ada angka mentah di CSS; semua lewat token bagian 4. Token baru wajib dicatat di bagian 4 dan `04-design-system.md`.
9. Pertanyaan ambigu: tanya pemilik, catat jawaban di `revision-log.md` sebelum mengubah kode.
10. Jangan commit kecuali diminta. Laporkan hanya yang terlihat atau teruji.

---

## 1. Prinsip pintasan

| # | Prinsip | Artinya |
|---|---|---|
| P1 | **Tujuan jelas** | Satu pintasan = satu aksi yang namanya terbaca di tombol ("Bayar", "Catat token Kopi", "Kembalikan pinjaman"). Bukan tombol serbaguna. |
| P2 | **Isi, jangan putuskan** | Pintasan boleh mengisi jenis, kebutuhan, pecahan, dan sumber. **Jumlah dan keputusan uang tetap dari pemilik**, kecuali nilainya sudah ditetapkan data (nilai token, nominal tagihan token). |
| P3 | **Selalu ada konfirmasi** | Pintasan membuka sheet dengan tombol Simpan/Bayar. Tidak ada pintasan yang menyimpan sendiri. |
| P4 | **Isian awal terlihat dan bisa diubah** | Isian dari pintasan tampil seperti isian biasa; yang tidak boleh diubah (mis. nominal tagihan token) tampil sebagai ringkasan baca-saja. Bila perlu beri catatan kecil "Terisi dari ...". |
| P5 | **Tanggal tetap hari ini** | Pintasan tidak membawa tanggal lama. "Catat lagi" memakai hari ini (pemilik bisa mengganti). |
| P6 | **Jejak log tetap utuh** | Setiap perpindahan dana tetap tercatat di log, termasuk penanda "saran diterima" atau "dipilih sendiri" (aturan keras 3). |
| P7 | **Zona jempol** | Aksi utama di bagian bawah sheet; tombol pintasan di halaman setinggi `--shortcut-h` (>= area sentuh). |
| P8 | **Ringkas di induk** | Pintasan tidak boleh memenuhi kartu atau halaman induk (aturan keras 10). Tampilkan paling banyak satu pintasan kontekstual per kartu; sisanya di halaman rincian. |

---

## 2. Yang SENGAJA tidak dijadikan pintasan

| Aksi | Alasan | Yang boleh |
|---|---|---|
| Menjalankan **Tutup Bulan** | Wajib melihat ringkasan lengkap dan pembagian sisa atas input pemilik (aturan keras 8; #34, #35) | Tautan ke halaman Tutup Bulan (sudah ada di Beranda dan notifikasi) |
| **Mengembalikan pinjaman tabungan otomatis** atau mengisi jumlah sendiri | Hanya atas input pengguna (aturan keras 8; #19) | Membuka sheet Kembalikan dengan pecahan terisi; jumlah diisi pemilik |
| **Menyetujui jatah** otomatis | Total harus dicek melawan saldo Dompet Utama (PRD 03) | Menandai tautan ke halaman Jatah |
| **Menutup kekurangan** sekali ketuk tanpa dialog | PRD 05 US1-US3: dialog saran wajib; log membedakan "saran diterima" dan "dipilih sendiri" | Tetap dialog yang ada |
| **Meminjam dari tabungan** tanpa dialog | PRD 05 US2: pinjaman selalu keputusan sadar | Tetap dialog yang ada |
| **Menghapus** apa pun | Tidak ada hapus permanen; hanya arsip atau entri pembalik (aturan keras 2, 6) | "Batalkan" lewat entri pembalik (sudah ada di toast dan detail transaksi) |
| **Mengubah bulan yang sudah ditutup** | Bulan tertutup terkunci (aturan keras 7) | Catatan susulan di bulan berjalan dengan tanggal asli |
| **Membayar tagihan secara massal** ("Bayar semua") | Tiap tagihan bisa beda nominal (perkiraan) dan dapat menimbulkan tekor; keputusan per tagihan | Bayar satu per satu |
| Pintasan yang menyentuh Dompet Utama tanpa reminder dana tagihan | Reminder gate (#69, #70) harus tetap muncul | Gate tetap berjalan karena pintasan memakai alur normal |

---

## 3. Daftar pintasan (hasil pemindaian)

Kolom Terisi = yang diisi pintasan. Kolom Tetap dari pemilik = yang tidak boleh diisi pintasan (P2). Kolom Penjaga = aturan server yang tetap berlaku.

| ID | Pintasan | Dari | Sekarang | Setelah | Terisi | Tetap dari pemilik | Penjaga | Prioritas | Status |
|---|---|---|---|---|---|---|---|---|---|
| S01 | **Bayar tagihan** langsung | Banner "N tagihan terlambat", notifikasi tagihan, baris Tagihan di Beranda, tautan tagihan di detail kebutuhan | Mengarah ke halaman Tagihan, ketuk lagi | Membuka sheet Bayar tagihan yang dimaksud (yang terlambat/terdekat dulu) | Tagihan, tanggal bayar (hari ini), nominal (perkiraan atau nilai token) | Nominal tagihan langsung (boleh diubah); konfirmasi | Reminder gate, tutup kekurangan bila tekor | P1 | [x] #163 (menunggu uji pemilik) |
| S02 | **Catat token** terarah | Baris kebutuhan, detail kebutuhan, Kantong Token | Buka Catat, pilih Jenis, pilih Kebutuhan | Sheet Catat terbuka dengan Jenis = Token dan Kebutuhan terpilih | Jenis, Kebutuhan, Jumlah token = 1, Uang dibayar = nilai token, Tanggal = hari ini | Jumlah token dan uang yang dibayar tetap bisa diubah | Hitung kembalian/tekor di server, dialog tutup kekurangan | P1 | [x] #162 (dicoba di Kebutuhan; menunggu uji pemilik) |
| S03 | **Tombol Catat sesuai halaman** (FAB) | Halaman Kebutuhan, Kantong Token, Tabungan | Form kosong dari mana pun | Jenis bawaan menyesuaikan halaman (Kebutuhan/Kantong Token = Token; Tabungan = Pindah) | Jenis saja | Semua isian lain | Sama seperti Catat biasa | P1 | [x] #163 (menunggu uji pemilik) |
| S04 | **Pindah** dari kantong | Kantong Utama, Kantong Sisa, detail pecahan tabungan | Membuka halaman Tabungan | Sheet Pindah terbuka dengan "dari" terisi | Dari, tanggal | Tujuan dan jumlah | Perpindahan atomik + log append-only | P2 | [x] #165 (menunggu uji pemilik) |
| S05 | **Tarik dari Kantong Sisa** | Halaman Kantong Sisa | Tombol hanya di Tabungan | Tombol yang sama di Kantong Sisa | Sumber = Kantong Sisa | Jumlah dan tujuan | Log, tidak melebihi saldo | P2 | [x] #165 (menunggu uji pemilik) |
| S06 | **Kembalikan pinjaman** | Banner pinjaman, Kantong Tabungan, notifikasi pengingat pinjaman | Hanya di Tabungan | Sheet Kembalikan terbuka dengan pecahan pinjaman terisi (terbesar dulu, #78) | Pecahan, sumber = Dompet Utama | **Jumlah.** Chip "Lunasi" dan "Cicil" hanya memilih nilai atas ketukan pemilik | Atas input pemilik (aturan keras 8); tidak melebihi pinjaman | P2 | [x] #165 (menunggu uji pemilik) |
| S07 | **Catat lagi** | Detail transaksi, daftar Riwayat | Tidak ada | Sheet Catat terbuka berisi salinan transaksi (jenis, kebutuhan/kategori, jumlah, catatan) | Jenis, kebutuhan atau kategori, jumlah, catatan | Tanggal = hari ini (P5); konfirmasi | Transaksi baru biasa; tidak menyalin tanda "susulan" | P3 | [x] #165 (menunggu uji pemilik) |


### 3b. Pintasan pencatatan token (prioritas tertinggi)

Tujuan awal aplikasi: mencatat pengeluaran berbasis token harus semudah mungkin. Alur sekarang di FAB: buka → pilih kebutuhan → atur jumlah → "Pas" → Simpan (4–5 ketukan). Keputusan: **tidak membuat halaman baru** (menambah navigasi) dan **bukan sekadar tombol baru**; pencatatan token dijadikan **satu ketukan** dari tempat yang sudah sering dibuka, dengan Batalkan sebagai pengaman.

| ID | Pintasan | Dari | Setelah | Terisi | Tetap dari pemilik | Penjaga | Prioritas | Status |
|---|---|---|---|---|---|---|---|---|
| S08 | **Token cepat +1** | Baris kebutuhan berbasis token di Beranda dan halaman Kebutuhan (tombol +1) | Satu ketukan menyimpan 1 token; toast "Transaksi tersimpan" + Batalkan. Ketuk-tahan atau tombol "ubah" membuka form (S02) untuk jumlah lain atau bayar tidak pas | Jenis = Token, Kebutuhan, jumlah 1, uang dibayar = nilai token (pas), tanggal = hari ini | Ketukan itu sendiri (input pemilik); jumlah lain lewat form | Server tetap menghitung; kekurangan atau token habis memicu dialog tutup kekurangan, tidak dilewati; Batalkan = entri pembalik | P1 | [x] #162 (dicoba di Kebutuhan; menunggu uji pemilik) |
| S09 | **Tambah 1 lagi** | Toast setelah S08 | Toast menawarkan "+1 lagi" untuk token beruntun | Sama dengan S08 | Ketukan | Sama dengan S08 | P2 | [x] #168 (menunggu uji pemilik) |
| S10 | **Kebutuhan terakhir diingat** | FAB, jenis Token | Kebutuhan bawaan = yang terakhir dicatat (S08 mengurutkan kebutuhan tersering ke atas) | Kebutuhan | Semua isian lain | Sama dengan Catat biasa | P1 | [x] #162 (dicoba di Kebutuhan; menunggu uji pemilik) |
| S11 | **Pintasan ikon PWA** | Tekan lama ikon aplikasi | "Catat token" membuka Catat berjenis Token | Jenis | Semua isian lain | Perlu login; sama dengan Catat biasa | P2 | [x] #168 (menunggu uji pemilik) |
| S12 | **Pengeluaran umum berulang** | Beranda, chip pola yang sering (kategori + nominal biasa) | Ketuk chip membuka Catat terisi; konfirmasi Simpan | Jenis, kategori, nominal | Konfirmasi Simpan | Sama dengan Catat biasa | P3 | [ ] |
| S13 | **Catat dari notifikasi pengingat** | Notifikasi/pengingat | Tombol "Catat" membuka form terisi | Jenis, kebutuhan | Jumlah, konfirmasi | Reminder gate tetap | P3 | [ ] |
| S14 | **Geser untuk +1** | Baris kebutuhan | Gestur geser menjalankan S08 dengan Batalkan | Sama dengan S08 | Gestur | Sama dengan S08; wajib ada alternatif tombol (aksesibilitas) | P3 | [ ] |

Aturan khusus S08: tombol memakai token `--shortcut-h` (minimal `--touch-min`), tidak menyimpan diam-diam saat kebutuhan tidak punya nilai token, dan menampilkan hasil (toast + saldo berubah) agar salah ketuk terlihat dan bisa dibatalkan.

### 3c. Pintasan tambahan (hasil pemindaian kedua, hanya yang lolos uji logika bisnis)

Uji tiap butir: hanya mengisi atau menavigasi; tidak menyimpan tanpa ketukan pemilik kecuali S08; tidak mengubah log lama; tidak menyentuh bulan tertutup, Tutup Bulan, pinjaman, atau jatah; server tetap memvalidasi semuanya.

| ID | Pintasan | Dari | Setelah | Terisi / dilakukan | Tetap dari pemilik | Penjaga | Prioritas | Status |
|---|---|---|---|---|---|---|---|---|
| S15 | **Chip nominal cepat** | Catat Keluar/Masuk | Beberapa chip nominal yang sering dipakai (dari riwayat sendiri) di bawah kolom jumlah | Isi kolom jumlah | Ketuk chip, bisa diubah, Simpan | Validasi nominal di server | P1 | [x] #163 (menunggu uji pemilik) |
| S16 | **Kategori terakhir diingat** | Catat Keluar/Masuk | Kategori bawaan = yang paling sering/terakhir dipakai untuk jenis itu | Kategori | Bisa diganti, Simpan | Kategori harus aktif (server) | P1 | [x] #163 (menunggu uji pemilik) |
| S17 | **Saran catatan** | Kolom Catatan | Saran dari catatan sendiri sebelumnya saat mengetik | Teks catatan | Memilih saran | Tidak ada efek keuangan | P3 | [x] #168 (menunggu uji pemilik) |
| S18 | **Kalkulator di kolom nominal** | Kolom jumlah/uang dibayar | Ketik `15000+8000` menampilkan 23.000 sebelum Simpan | Hasil hitung ditampilkan | Hasil yang tampil jelas sebelum Simpan | Server menerima angka saja; ekspresi tidak dikirim | P2 | [x] #167 (menunggu uji pemilik) |
| S19 | **Tempel nominal** | Kolom jumlah | Tombol "Tempel" membaca papan klip ("Rp 25.000" jadi 25000) | Isi kolom jumlah | Ketuk tempel (izin papan klip hanya atas gestur), Simpan | Validasi nominal di server | P3 | [x] #167 (tempel langsung ke kolom, tanpa tombol; menunggu uji pemilik) |
| S20 | **Kartu Beranda bisa diketuk** | Kartu saldo, jatah, tagihan di Beranda | Membuka halaman terkait | Navigasi saja | Ketukan | Baca saja | P2 | [x] #168 (menunggu uji pemilik) |
| S21 | **Pencarian cepat** | Ikon cari di Riwayat (kemudian global) | Satu kolom cari untuk transaksi, kebutuhan, tagihan | Daftar tersaring | Memilih hasil | Baca saja; menghormati kunci bulan tertutup | P2 | [x] #168 (menunggu uji pemilik) |
| S22 | **Lompat ke bulan ini** | Riwayat dan Laporan saat melihat bulan lama | Tombol kembali ke bulan berjalan | Navigasi saja | Ketukan | Baca saja | P3 | [x] #168 (menunggu uji pemilik) |
| S23 | **Lencana sisa token** | Baris kebutuhan di Beranda dan Kebutuhan | Sisa token tampil di baris tanpa membuka halaman | Tampilan saja | - | Angka dari server | P2 | [x] #162 (dicoba di Kebutuhan; menunggu uji pemilik) |

#### Ditahan: butuh keputusan pemilik atau belum dibahas PRD (tidak dibangun dulu)

| Gagasan | Alasan ditahan |
|---|---|
| Tombol "Koreksi" transaksi terakhir (entri pembalik + entri baru) | PRD 02 dan 04: alur koreksi di layar belum dibahas `(assumed, confirm)`. Batalkan di toast sudah ada; koreksi lebih lanjut menunggu keputusan |
| Tagihan berulang otomatis dibuat dari pola | Tidak ada di PRD; membuat tagihan tanpa input pemilik. Pembayaran tetap manual, tetapi pembuatannya perlu keputusan |
| Pengingat harian "Sudah catat token hari ini?" | Jenis notifikasi baru; PRD 09 mengatur jenis dan frekuensi pengingat, jadi harus ditambah dulu ke PRD |
| Catat otomatis dari SMS atau notifikasi bank | Melanggar input pemilik (aturan keras 8) |
| Pembayaran tagihan otomatis, bayar semua, tutup bulan otomatis | Sudah di bagian 2 |

Sudah ada dan cukup (tidak diubah): Batalkan di toast, chip Hari ini/Kemarin, "Pas", "Semua saldo", "Kurangi 1 token", baris "Tutup bulan" di Beranda, "Bagi rata" di Tutup Bulan.

---

## 4. Token

Semua alias dari skala yang ada. Sudah ditambahkan ke `styles/tokens.css` (#161); belum dipakai komponen mana pun sampai pintasan dibangun.

| Status | Token | Nilai | Dipakai oleh |
|---|---|---|---|
| [x] token | `--shortcut-h` | `--touch-min` | tinggi minimum tombol/baris pintasan (P7) |
| [x] token | `--shortcut-gap` | `--sp-2` | jarak antarpintasan dan antara pintasan dan isinya |
| [x] token | `--shortcut-pad` | `--sp-3` | padding tombol pintasan kontekstual di dalam kartu |
| [x] token | `--shortcut-icon` | `--icon-glyph` | ikon pintasan |
| [x] token | `--shortcut-note` | `--fs-s` | catatan kecil "Terisi dari ..." (P4) |

Pintasan yang sudah ada memakai token lain dan tidak diubah: `.shortcuts` di Beranda (`--sp-2`, `--touch`), tombol Bayar Tagihan (`.btn`), ringkasan baca-saja `.kv`.

---

## 5. Mekanisme bersama (usulan, belum dibangun)

| ID | Mekanisme | Fungsi | Status |
|---|---|---|---|
| M1 | `openCatat(preset?)` di `ShellContext` | Satu pintu untuk membuka `CatatSheet` dengan prasetel `{ kind, needId, categoryId, amount, note }`; tanpa argumen = perilaku sekarang | [ ] |
| M2 | Prop `preset` di `CatatSheet` | Menerima prasetel dan memakainya sebagai nilai awal state (bukan mengunci isian) | [ ] |
| M3 | Prop prasetel di sheet Pindah/Kembalikan/Tarik (`TabunganPage`) | `from`, `pocketId`, `kind` sebagai nilai awal | [ ] |
| M4 | Tautan notifikasi membawa tujuan aksi | `link` notifikasi tagihan/pinjaman membuka sheet yang dimaksud (parameter pada rute), bukan hanya halaman | [ ] |
| M5 | Komponen tombol pintasan kontekstual `ShortcutButton` | Tombol/baris seragam: ikon, label aksi, `--shortcut-h`, fokus terlihat, `aria-label` | [ ] |

Aturan M1-M5: prasetel hanya nilai awal; pengguna bisa mengubahnya; server memvalidasi ulang.

---

## 6. Skenario verifikasi (wajib sebelum `[x]`)

| ID | Skenario | Hasil yang diharapkan |
|---|---|---|
| V01 | Bayar tagihan dari banner terlambat | Sheet Bayar tagihan yang benar terbuka; simpan membuat transaksi; tagihan jadi dibayar |
| V02 | Bayar tagihan token dengan Dompet Utama kurang | Dialog tutup kekurangan tetap muncul (tidak dilewati) |
| V03 | Catat token dari baris kebutuhan | Jenis dan kebutuhan terisi; ubah jumlah lalu simpan; kembalian/tekor benar |
| V04 | FAB di halaman Tabungan | Jenis bawaan Pindah; di Beranda tetap bawaan lama |
| V05 | Kembalikan pinjaman | Pecahan terisi, jumlah kosong sampai diisi/ chip diketuk; tidak otomatis |
| V06 | "Catat lagi" | Tanggal = hari ini walau transaksi asal beda tanggal; tanda susulan tidak ikut |
| V07 | Pintasan tidak melewati reminder gate | Gate muncul bila tindakan menyentuh Dompet Utama dan dana tagihan belum aman |
| V08 | Tema gelap, 412px dan 360px | Tombol pintasan tidak terpotong; area sentuh >= `--shortcut-h` |
| V09 | Papan ketik/pembaca layar | Label aksi jelas, fokus terlihat |
| V10 | `tsc -b` dan vitest | Lulus; ada uji untuk prasetel (isi awal benar, bisa diubah) |

---

## 7. Pertanyaan terbuka dan pelanggaran

| ID | Pertanyaan untuk pemilik | Usulan | Jawaban |
|---|---|---|---|
| Q1 | "Catat lagi" (S07): boleh menyalin **jumlah**, atau hanya jenis dan kebutuhan? | Menyalin jumlah; pemilik tetap menekan Simpan | **Salin jumlah** (2026-12-03) |
| Q2 | S06: apakah chip "Lunasi" (mengisi jumlah = seluruh pinjaman) dianggap input pemilik karena diketuk? | Ya, karena diketuk dan terlihat sebelum Simpan | **Ya, chip Lunasi boleh** (2026-12-03) |
| Q3 | S01: bila beberapa tagihan terlambat, banner membuka tagihan yang mana? | Yang paling lama terlambat; sheet punya tautan "Lihat semua tagihan" | **Paling lama terlambat langsung terbuka + tautan Lihat semua** (2026-12-03) |
| Q4 | S03: apakah FAB berubah jenis bawaan di halaman tertentu mengejutkan? | Cukup jenis bawaan; terlihat jelas di Segmented | **Ya, menyesuaikan halaman** (2026-12-03) |

| Q5 | S08: boleh +1 tersimpan satu ketukan **tanpa konfirmasi**? | Ya; ada toast Batalkan dan entri pembalik | **Simpan langsung + Batalkan, 1 ketukan** (2026-12-03) |
| Q6 | S08: +1 muncul di Beranda, halaman Kebutuhan, atau keduanya? | Keduanya; hanya kebutuhan berbasis token | **Keduanya: Beranda maks. 3 tersering, halaman Kebutuhan semua** (2026-12-03) |

Keputusan lain (2026-12-03): urutan 4 tahap, tiap tahap dicoba pemilik sebelum lanjut (tahap 1: S02, S08, S10, S23; tahap 2: S01, S03, S15-S16; tahap 3: S04-S07; tahap 4: S18-S22, lalu S09, S11, S17). Gagasan yang ditahan (Koreksi, tagihan berulang, pengingat harian) ditunda sampai tahap 1-2 selesai.

Pelanggaran `[!]`: belum ada.

---

## 8. Urutan kerja usulan

1. Token (bagian 4, sudah) dan M1, M2, M5.
2. S02, S08, S10 (inti tujuan aplikasi: token satu ketukan), lalu S01, S03.
3. M3, lalu S06, S04, S05.
4. M4, lalu S07.
5. Skenario bagian 6; perbarui tabel dan `revision-log.md`.
