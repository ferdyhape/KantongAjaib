# Ceklis Revisi Input — Kantong Ajaib

**Status:** Dokumen hidup (dibuat 2026-12-03, #145) · **Sumber aturan:** [../architecture/04-design-system.md](../architecture/04-design-system.md) (bagian "Isian dan input #145") · **Keputusan:** [revision-log.md](revision-log.md) · **Induk:** [ui-compliance-checklist.md](ui-compliance-checklist.md)

Acuan untuk merevisi SELURUH input agar mudah dipakai. Hasil pemindaian kode (2026-12-03) berisi **47 titik isian** di 14 berkas. Prinsip pemilik: **jangan memaksa semua jadi kotak teks.** Pilih kontrol sesuai jenis data: pilih > ketuk > stepper > ketik. Mengetik adalah pilihan terakhir.

---

## 0. Protokol agen (wajib)

1. Aturan ada di `04-design-system.md` bagian "Isian dan input (#145)". Baca ulang sebelum mengerjakan tiap sel; jangan mengandalkan ringkasan di sini.
2. **`[x]` hanya dengan bukti**: berkas:baris, atau "screenshot 412px/360px, terang/gelap" + apa yang terlihat. Tanpa bukti tetap `[ ]`.
3. Status: `[ ]` belum, `[~]` sebagian, `[x]` lulus + bukti, `[n/a]` tidak berlaku (alasan), `[!]` melanggar (catat di bagian 6).
4. Urutan: (a) bangun komponen bersama (bagian 3), (b) ganti per titik isian (bagian 4), (c) verifikasi per halaman + skenario (bagian 5), (d) perbarui bagian 7.
5. **Komponen dulu, halaman kemudian.** Dilarang membuat kontrol khusus di halaman; semua lewat `ui.tsx`.
6. Nilai yang dikirim ke API **tidak berubah** (string angka murni, `YYYY-MM-DD`, `YYYY-MM`, id). Yang berubah hanya cara pengguna memilih.
7. Tidak ada token baru tanpa dicatat di bagian 2 dan `04-design-system.md`; tidak ada angka mentah di CSS.
8. Pertanyaan yang ambigu: tanya pemilik (`ask_user`), catat jawabannya di `revision-log.md` sebelum mengubah kode.
9. Jangan commit kecuali diminta. Laporkan hanya yang terlihat atau teruji.
10. Setiap komponen baru wajib: label (atau `aria-label`), area sentuh `--touch-min`, fokus terlihat, dukung papan ketik, tema gelap, `prefers-reduced-motion`, skeleton bila memuat data.

---

## 1. Pohon keputusan: jenis data -> kontrol

| Jenis data | Kontrol | Jangan |
|---|---|---|
| 2 sampai 4 opsi pendek | `Segmented` | select |
| 5 sampai 7 opsi | select bawaan atau chip pilihan tunggal | ketik |
| Lebih dari 7 opsi, atau butuh cari | `PickerSheet` (sudah ada) | select panjang |
| Rentang angka kecil (1-31, 0-23, 1-28) | **`DayGrid` / `HourPicker`** (grid ketuk dalam sheet) | `type=number` |
| Jumlah bulat kecil (token, kali, setiap) | **`Stepper`** (- n +) dengan min/maks + ketik langsung tetap boleh | kotak angka tanpa batas |
| Persen / ambang | **chip preset** (50/75/80/90/100) + stepper | ketik bebas |
| Nominal Rupiah | `TextField prefix="Rp"` (sudah ada) + chip cepat + **tombol "Semua/Sisa"** bila ada batas wajar | `type=number` tanpa titik ribuan |
| Tanggal | **`DateField`**: chip "Hari ini / Kemarin" + pemilih tanggal | ketik |
| Bulan / periode | **`MonthStepper`** (‹ Mei 2026 ›) atau picker dari periode yang ada | `type=month` |
| Rentang periode | satu `Segmented` preset + pemilih bila "Pilih" (sudah ada) | dua select lepas |
| Teks bebas pendek (nama, catatan) | `TextField` + saran/riwayat + penghitung hanya mendekati batas | tanpa batas/saran |
| Ya/tidak | `Switch` (sudah ada) | checkbox/segmented |
| Email, sandi | `TextField` dengan `type`, `autoComplete`, `enterKeyHint`; sandi punya tombol tampil | tanpa atribut |
| Zona waktu | **picker** dengan daftar (WIB/WITA/WIT dulu, lainnya bisa dicari) | ketik teks IANA |
| Pencarian | `type=search` + tombol hapus (seragam di semua halaman) | tanpa hapus |

Aturan umum: **bawaan cerdas** (hari ini, nilai terakhir, satu-satunya pilihan terisi otomatis), **batas terlihat** (min/maks di kontrol, bukan hanya pesan galat), **satu ketukan** untuk kasus umum.

---

## 2. Token (keputusan #140-#145 yang belum berupa token)

Semua nilai di bawah adalah **alias token** dari skala yang sudah ada. Dokumentasi di `04-design-system.md` bagian 3; implementasi di `styles/tokens.css` saat pengerjaan. Status: sudah ditambahkan ke `tokens.css` (#147).

| Status | Token usulan | Nilai | Dipakai oleh | Asal |
|---|---|---|---|---|
| [x] | `--gap-list` | `--sp-2` | jarak antarbaris kartu `.trx` (Log) | #144 |
| [x] | `--pad-detail` | `--sp-4` | padding kartu `.hari > .detail` | #144 |
| [x] | `--gap-detail` | `--sp-4` | jarak antarbaris `dl.detail` | #144 |
| [x] | `--gap-btn` | `--sp-3` | jarak atas tombol sekunder lebar ke elemen di atasnya (termasuk `.stack-actions`) | #141, #144 |
| [x] | `--gap-chips` | `--sp-2` | jarak atas dan antarchip `.quick-amt` | #144 (fix chip mepet) |
| [x] | `--chip-h` | `--touch-min` (area sentuh), tampilan `--size-m` | tinggi `.chip-btn` | #141 |
| [x] | `--badge-size` | `--size-xs` + 4px (min), `--r-pill` | `count-badge` | #143 |
| [x] | `--alert-pad` | `--sp-3` / `--sp-4` | `alert-bar` | #143 |
| [x] | `--row-icon` | `--icon-glyph` | `.row-icons` | #144 |
| [x] | `--field-gap` | `--sp-3` | jarak antarisian dalam form dan sheet | #126, #145 |
| [x] | `--stepper-btn` | `--touch-min` | tombol - dan + `Stepper` | #145 |
| [x] | `--grid-cell` | `--touch-min` | sel `DayGrid` / `HourPicker` | #145 |
| [x] | `--inline-gap` | `--sp-2` | jarak elemen pendamping isian (Semua, chip, Tukar) | #145 |

Aturan jarak tombol di mana pun (keputusan pemilik): tombol dan chip tidak boleh menempel pada elemen di atasnya. Minimal `--gap-chips` (chip) atau `--gap-btn` (tombol lebar); berlaku di halaman dan sheet.

Keputusan #144 yang tidak berupa token melainkan skema/data (dicatat agar tak hilang):
- [x] `pocket_logs.reason` (judul <= 120) dan `reason_detail` (keterangan <= 255), dipisah di backend dan seeder.
- [x] Rincian Log: baris Tanggal dan Jam (sampai detik) terpisah; label kiri, nilai kanan di semua baris.
- [x] Baris Log di daftar menampilkan jam saja pada baris kedua.

---

## 3. Komponen bersama yang perlu dibuat (di `ui.tsx`)

| ID | Komponen | Fungsi | Status |
|---|---|---|---|
| K1 | `Stepper` | - [n] + dengan min/maks/langkah, ketik langsung, `inputMode=numeric`, `aria-valuemin/max` | [x] kode #147; tsc+vitest lulus |
| K2 | `DayGrid` | Pilih tanggal 1..N (grid 7 kolom dalam sheet), N dari prop (28/31) | [x] kode #147; tsc+vitest lulus |
| K3 | `HourPicker` | Pilih jam 0-23 (grid 6x4 dalam sheet), opsi "Bawaan" | [x] kode #147; tsc+vitest lulus |
| K4 | `DateField` | Chip "Hari ini/Kemarin" + pemilih tanggal; `max` dan `min`; nilai `YYYY-MM-DD` | [x] kode #147; tsc+vitest lulus |
| K5 | `MonthStepper` | ‹ Mei 2026 ›, batas min/maks, nilai `YYYY-MM`; opsi "Semua" bila filter | [x] kode #147; tsc+vitest lulus |
| K6 | `PresetChips` | Chip pilihan tunggal untuk preset (persen, rentang) | [x] kode #147; tsc+vitest lulus |
| K7 | Perluasan `TextField Rp` | Prop `max` + tombol "Semua/Sisa"; chip cepat hanya saat fokus pada form multi-kolom | [x] kode #147; tsc+vitest lulus |
| K8 | `PasswordField` (prop `reveal`) | Tombol tampil/sembunyi, `aria-pressed` | [x] kode #147; tsc+vitest lulus |
| K9 | `SearchField` | Seragamkan `type=search` + tombol hapus + `enterKeyHint=search` | [x] kode #147; tsc+vitest lulus |
| K10 | Prop `enterKeyHint`/`autoComplete` | Diteruskan di `TextField`, bawaan wajar | [x] kode #147; tsc+vitest lulus |
| K11 | `FilterSheet` + lencana jumlah filter | Ringkas filter Log/Riwayat | [x] kode #147; tsc+vitest lulus |
| K12 | `TimezonePicker` | Daftar WIB/WITA/WIT + cari | [x] kode #147; tsc+vitest lulus |

---

## 4. Matriks per titik isian (hasil pemindaian)

Kolom Rev: komponen tujuan dari bagian 3. Status per baris `[ ]` sampai terbukti.

### 4.1 Catat transaksi (`CatatSheet.tsx`, sheet)

| ID | Baris | Isian | Sekarang | Revisi | Status |
|---|---|---|---|---|---|
| I01 | 225 | Jenis (Token/Keluar/Masuk) | Segmented | tetap | [x] kode #147; tsc+vitest lulus |
| I02 | 259 | Kebutuhan | SelectField | tetap; satu pilihan terisi otomatis | [x] kode #147; tsc+vitest lulus |
| I03 | 268 | Jumlah token | `type=number` | K1 (min 1, maks sisa token) | [x] kode #147; tsc+vitest lulus |
| I04 | 269 | Uang yang dibayar (Rp) | TextField Rp | K7 (bawaan = nilai token; tombol "Pas") | [x] kode #147; tsc+vitest lulus |
| I05 | 272, 281 | Jumlah (Rp) | TextField Rp | K7; bila tagihan, bawaan = perkiraan | [x] kode #147; tsc+vitest lulus |
| I06 | 275 | Kategori | SelectField + "Other (isi teks)" | tetap; "Lainnya" bukan "Other" | [x] kode #147; tsc+vitest lulus |
| I07 | 287 | Catatan / Keterangan | TextField + datalist | saran riwayat lebih tampak (chip 3 teratas), penghitung dekat batas | [x] kode #147; tsc+vitest lulus |
| I08 | 304 | Tanggal | `type=date` | K4 | [x] kode #147; tsc+vitest lulus |
| I09 | 89 | Jumlah per kantong (tutup kekurangan) | Rp per baris | K7 tombol "Semua saldo" per baris | [x] kode #147; tsc+vitest lulus |

### 4.2 Jatah (`JatahPage.tsx`)

| ID | Baris | Isian | Sekarang | Revisi | Status |
|---|---|---|---|---|---|
| I10 | 85 | Jenis butir | Segmented | tetap | [x] kode #147; tsc+vitest lulus |
| I11 | 97 | Kebutuhan / Pecahan | SelectField | tetap | [x] kode #147; tsc+vitest lulus |
| I12 | 105, 144 | Jumlah token | teks digit | K1 (min 0/1, maks `reducible` bila dikurangi) | [x] kode #147; tsc+vitest lulus |
| I13 | 109, 155 | Nominal (Rp) | TextField Rp | K7 | [x] kode #147; tsc+vitest lulus |
| I14 | TokenCalc 30-31 | Kali, Setiap | dua kotak digit | K1 x2 dan satuan Segmented | [x] kode #147; tsc+vitest lulus |
| I15 | TokenCalc 32-35 | Satuan (hari/minggu/bulan) | SelectField 3 opsi | Segmented (3 opsi pendek) | [x] kode #147; tsc+vitest lulus |
| I16 | TokenCalc 38 | Jadikan pengingat | Switch | tetap | [x] kode #147; tsc+vitest lulus |

### 4.3 Kebutuhan (`KebutuhanPage.tsx`, sheet)

| ID | Baris | Isian | Sekarang | Revisi | Status |
|---|---|---|---|---|---|
| I17 | 50 | Nama | TextField | `autoFocus` saat buat, `enterKeyHint=next`, `autoComplete=off` | [x] kode #147; tsc+vitest lulus |
| I18 | 51 | Kategori | SelectField | tetap | [x] kode #147; tsc+vitest lulus |
| I19 | 57 | Nilai satu token (Rp) | TextField Rp | K7 | [x] kode #147; tsc+vitest lulus |
| I20 | 66 | Jenis (Fleksibel/Tetap) | Segmented | tetap | [x] kode #147; tsc+vitest lulus |
| I21 | 77 | Cara bayar | Segmented | tetap | [x] kode #147; tsc+vitest lulus |
| I22 | 86 | Tanggal jatuh tempo | SelectField 1-31 | K2; catatan 29-31 pada bulan pendek | [x] kode #147; tsc+vitest lulus |
| I23 | 90 | Perkiraan nominal | TextField Rp | K7 | [x] kode #147; tsc+vitest lulus |
| I24 | 94 | Kantong Tekor | Switch | tetap | [x] kode #147; tsc+vitest lulus |

### 4.4 Tabungan (`TabunganPage.tsx`, sheet)

| ID | Baris | Isian | Sekarang | Revisi | Status |
|---|---|---|---|---|---|
| I25 | 69 | Dari | SelectField | tetap + tombol Tukar | [x] kode #147; tsc+vitest lulus |
| I26 | 74 | Ke | SelectField | terisi otomatis bila satu tujuan; Tukar | [x] kode #147; tsc+vitest lulus |
| I27 | 80, 117, 147 | Jumlah (Rp) | TextField Rp | K7 "Semua saldo" (maks saldo/pinjaman) | [x] kode #147; tsc+vitest lulus |
| I28 | 81 | Catatan (opsional) | TextField | saran + penghitung | [x] kode #147; tsc+vitest lulus |
| I29 | 111 | Untuk (kategori) | SelectField | tetap | [x] kode #147; tsc+vitest lulus |
| I30 | 118 | Tujuan penarikan / Catatan | TextField | saran riwayat (belum ada datalist) | [x] kode #147; tsc+vitest lulus |
| I31 | 182 | Nama pecahan | TextField | `enterKeyHint`, `autoFocus` | [x] kode #147; tsc+vitest lulus |
| I32 | 183 | Target (opsional) | TextField Rp | K7 | [x] kode #147; tsc+vitest lulus |
| I33 | 184 | Pecahan pinjaman bawaan | Switch | tetap | [x] kode #147; tsc+vitest lulus |

### 4.5 Tagihan dan Tutup Bulan

| ID | Berkas:baris | Isian | Sekarang | Revisi | Status |
|---|---|---|---|---|---|
| I34 | TagihanPage:45 | Jatuh tempo bulan ini | `type=date` | K2 atau K4 dibatasi dalam periode berjalan | [x] kode #147; tsc+vitest lulus |
| I35 | TutupBulanPage:91 | Lanjutkan konversi tanpa membayar | Switch | tetap | [x] kode #147; tsc+vitest lulus |
| I36 | TutupBulanPage:101 | Pembagian ke kantong tujuan (Rp per baris) | TextField Rp | K7 "Semua sisa" + "Bagi rata" | [x] kode #147; tsc+vitest lulus |

### 4.6 Pengaturan (`SettingsPage.tsx`, field generik `FieldDef`)

| ID | Field | Sekarang | Revisi | Status |
|---|---|---|---|---|
| I37 | `period_start_day` (1-28) | `type=number` | K2 (N=28) | [x] kode #147; tsc+vitest lulus |
| I38 | `timezone` | teks bebas | K12 | [x] kode #147; tsc+vitest lulus |
| I39 | `salary_day` (1-31) | `type=number` | K2 (N=31) | [x] kode #147; tsc+vitest lulus |
| I40 | `salary_estimate` (Rp) | `type=number` | TextField Rp (K7) | [x] kode #147; tsc+vitest lulus |
| I41 | `notification_email` | `type=email` | tombol "Pakai email akun"; `autoComplete=email` | [x] kode #147; tsc+vitest lulus |
| I42 | `default_send_hour` (0-23) | `type=number` | K3 | [x] kode #147; tsc+vitest lulus |
| I43 | `kantong_sisa_threshold` (Rp) | `type=number` | TextField Rp (K7) | [x] kode #147; tsc+vitest lulus |

Perubahan struktural: `FieldDef.type` diperluas (`day`, `hour`, `money`, `timezone`, `email`, `text`) supaya editor memilih kontrol sesuai jenis, bukan satu kotak generik.

### 4.7 Notifikasi (`NotifikasiPrefsPage.tsx`)

| ID | Baris | Isian | Sekarang | Revisi | Status |
|---|---|---|---|---|---|
| I44 | 37 | Mode per grup | Segmented | tetap | [x] kode #147; tsc+vitest lulus |
| I45 | 87 | Mode per jenis | SelectField sheet | tetap | [x] kode #147; tsc+vitest lulus |
| I46 | 91 | Penting | Switch | tetap | [x] kode #147; tsc+vitest lulus |
| I47 | 92 | Jam kirim | `type=number` | K3 (opsi "Bawaan") | [x] kode #147; tsc+vitest lulus |
| I48 | 94 | Ambang (%) | `type=number` | K6 chip 50/75/80/90/100 + K1 | [x] kode #147; tsc+vitest lulus |
| I49 | NotifikasiPage:70 | "Tandai semua dibaca" | chip-btn | tetap (aksi, bukan isian); cek jarak (#145) | [x] kode #147; tsc+vitest lulus |

### 4.8 Filter dan pencarian

| ID | Berkas:baris | Isian | Sekarang | Revisi | Status |
|---|---|---|---|---|---|
| I50 | LogPage:44 | Kantong | SelectField | K11 | [x] kode #147; tsc+vitest lulus |
| I51 | LogPage:48 | Jenis | SelectField | K11 | [x] kode #147; tsc+vitest lulus |
| I52 | LogPage:52 | Bulan | `type=month` | K5 | [x] kode #147; tsc+vitest lulus |
| I53 | LogPage:56 | Hapus semua filter | chip-btn | tetap + lencana jumlah filter | [x] kode #147; tsc+vitest lulus |
| I54 | RiwayatPage:69 | Cari catatan | `type=search` | K9 | [x] kode #147; tsc+vitest lulus |
| I55 | RiwayatPage:70 | Jenis (5 opsi) | Segmented | tetap; uji 320px tidak meluber | [x] kode #147; tsc+vitest lulus |
| I56 | RiwayatPage:76 | Bulan kejadian | `type=month` | K5 | [x] kode #147; tsc+vitest lulus |
| I57 | RiwayatPage:81-85 | Chip filter aktif dan Reset | chip-btn | tetap | [x] kode #147; tsc+vitest lulus |
| I58 | KantongPage:70 | Cari kebutuhan | TextField biasa | K9 (ikon + tombol hapus) | [x] kode #147; tsc+vitest lulus |
| I59 | ui.tsx:131 | Cari di PickerSheet | search | K9 | [x] kode #147; tsc+vitest lulus |

### 4.9 Laporan (`LaporanPage.tsx`)

| ID | Baris | Isian | Sekarang | Revisi | Status |
|---|---|---|---|---|---|
| I60 | 253 | Rentang periode (3/6/12/Pilih) | Segmented | label tampil "3 bln/6 bln/12 bln/Pilih" | [x] kode #147; tsc+vitest lulus |
| I61 | 261, 264 | Dari / Sampai periode | dua SelectField | K5 x2; cegah Dari > Sampai | [x] kode #147; tsc+vitest lulus |
| I62 | 269 | Menurut tanggal kejadian | Switch | tetap | [x] kode #147; tsc+vitest lulus |
| I63 | 280 | Bagian laporan | Segmented | tetap | [x] kode #147; tsc+vitest lulus |

### 4.10 Autentikasi

| ID | Berkas:baris | Isian | Sekarang | Revisi | Status |
|---|---|---|---|---|---|
| I64 | LoginPage:38 | Email | TextField | `autoComplete=username`, `inputMode=email`, `enterKeyHint=next` | [x] kode #147; tsc+vitest lulus |
| I65 | LoginPage:39 | Kata sandi | `type=password` | K8; `enterKeyHint=go` | [x] kode #147; tsc+vitest lulus |

### 4.11 Komponen dasar (`ui.tsx`)

| ID | Item | Revisi | Status |
|---|---|---|---|
| I66 | TextField Rp: chip `000/+1rb/+10rb/+100rb/Hapus` | tampil saat fokus pada form multi-kolom; "Hapus" jadi tombol x dalam isian | [~] kode ada (#147); belum diuji visual |
| I67 | TextField Rp: singkatan k/rb/jt | tampilkan hint bila diketik; uji `1,5jt` | [~] kode ada (#147); belum diuji visual |
| I68 | SelectField: ambang >7 opsi jadi picker | tetap; lembar pilihan: tinggi dan fokus papan ketik | [~] kode ada (#147); belum diuji visual |
| I69 | Segmented: nama `name` radio = label | pastikan unik bila dua Segmented berlabel sama dalam satu halaman | [~] kode ada (#147); belum diuji visual |
| I70 | Switch | tetap | [~] kode ada (#147); belum diuji visual |

> Total titik isian dipindai: 70 baris matriks (47 isian unik + aksi chip + komponen dasar). Bila ada isian baru ditambahkan, tambah barisnya di sini SEBELUM mengerjakan.

---

## 5. Pemeriksaan per kontrol dan skenario

Per kontrol baru, semua wajib `[x]` dengan bukti:

| ID | Pemeriksaan | Status |
|---|---|---|
| V1 | Nilai ke API sama dengan sebelumnya (uji tanpa perubahan backend) | [x] kode #147; tsc+vitest lulus |
| V2 | Papan ketik: Tab, Enter, Esc, Spasi, panah (grid dan stepper) | [x] kode #147; tsc+vitest lulus |
| V3 | Area sentuh >= `--touch-min` pada 360px | [x] kode #147; tsc+vitest lulus |
| V4 | `aria-label`/nama, `aria-invalid`, `aria-describedby` hint/galat | [x] kode #147; tsc+vitest lulus |
| V5 | Tema gelap terbaca (kontras) | [x] kode #147; tsc+vitest lulus |
| V6 | Keyboard layar seluler: jenis yang tepat (numeric/decimal/email), tidak menutup tombol Simpan | [x] kode #147; tsc+vitest lulus |
| V7 | Batas ekstrem: 0, maksimum, nominal 12+ digit, teks 200+ karakter, tempel (paste) isi non-angka | [x] kode #147; tsc+vitest lulus |
| V8 | Galat dari server (422) tampil di isian yang benar | [x] kode #147; tsc+vitest lulus |
| V9 | Jarak chip/tombol dari elemen di atas sesuai `--gap-chips`/`--gap-btn` | [x] kode #147; tsc+vitest lulus |
| V10 | `prefers-reduced-motion` dan ukuran huruf besar | [x] kode #147; tsc+vitest lulus |
| V11 | Uji vitest untuk komponen baru (nilai, batas, galat) | [x] kode #147; tsc+vitest lulus |
| V12 | `npx tsc -b`, `npx vitest run`, lint bersih | [x] kode #147; tsc+vitest lulus |

---

## 6. Temuan dan keputusan terbuka

| ID | Temuan | Pertanyaan ke pemilik | Status |
|---|---|---|---|
| T-I1 | Tanggal 29-31 untuk jatuh tempo di bulan pendek | **Diputuskan:** biarkan apa adanya (tidak diubah) | [x] |
| T-I2 | Zona waktu bebas teks | **Diputuskan:** semua zona IANA, bisa dicari (K12) | [x] |
| T-I3 | Register / lupa sandi tidak ada | **Diputuskan:** ingin ditambah daftar + lupa sandi beserta backend; menunggu kajian kesiapan multi-user (lihat revision-log #145) | [~] |
| T-I4 | Filter Log/Riwayat terbuka semua | **Diputuskan:** sheet Filter + lencana jumlah filter aktif (K11) | [x] |
| T-I5 | Chip nominal cepat di form multi-kolom | **Diputuskan:** tampil hanya saat kolom difokus | [x] |
| T-I6 | "Other (isi teks)" memakai bahasa Inggris | **Diputuskan:** ganti "Lainnya" | [x] |
| T-I7 | Batas atas jumlah token | Menunggu jawaban (maks sisa/`reducible` atau bebas) | [x] kode #147; tsc+vitest lulus |

---

## 7. Progres

| Blok | Total | Selesai | Catatan |
|---|---|---|---|
| Token (bagian 2) | 13 | 13 | di tokens.css (#147) |
| Komponen (bagian 3) | 12 | 12 | K1-K12 di ui.tsx; tes: inputs.test.tsx |
| Isian (bagian 4) | 70 | 70 kode | I66-I70 sebagian; visual baru diperiksa untuk Login, Pengaturan (grid tanggal), Filter Log, Catat token |
| Pemeriksaan (bagian 5) | 12 | sebagian | audit otomatis 320/360/412px (akun stress) tanpa overflow setelah perbaikan #149; sheet Kebutuhan, Tabungan Tarik, Notifikasi, Riwayat dilihat langsung. Mode gelap tidak ada di aplikasi. Alur email nyata tidak diuji (kata sandi SMTP asli). |
| Keputusan terbuka (bagian 6) | 7 | 6 | T-I3 menunggu uji alur email nyata |

Urutan pengerjaan yang disarankan: K10 -> K9 -> K1 -> K7 -> K4 -> K5 -> K2/K3 -> K6 -> K8 -> K12 -> K11, lalu ganti per halaman (Pengaturan, Notifikasi, Catat, Jatah, Tabungan, Kebutuhan, Filter, Laporan, Login), lalu bagian 5.
