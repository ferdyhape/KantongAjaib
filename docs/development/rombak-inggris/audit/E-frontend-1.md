# Audit E-frontend-1 — frontend/src (16 berkas)

Cakupan: App, AuthPages, Beranda, CatatSheet, FreqInfo, Icon, JatahPage, KantongPage, KebutuhanDetailPage, KebutuhanPage, KeyboardMock, LaporanPage, LogDetailPage, LogList, LogPage, LoginPage (semua dibaca penuh), plus `App.test.tsx` dan `inputs.test.tsx` (dibaca penuh). Read-only. Nomor baris dari berkas saat ini; tanda `~` = perkiraan ±2 baris.

Singkatan: **[I]** = butuh interpolasi i18n (variabel/plural/angka/tanggal). **[C]** = rakitan konkatenasi/potongan kalimat. Semua `rp()` memakai format angka lokal id-ID (di `money.ts`, di luar cakupan) — setiap string ber-`rp` adalah [I] dan memerlukan formatter mata uang per-locale.

## Temuan lintas-berkas (baca dulu)

1. **Locale tanggal di-hardcode `'id-ID'`** (CatatSheet:268; JatahPage:34; KebutuhanDetailPage:12; LogDetailPage:13,15; LogList:60,62). Harus mengikuti bahasa aktif. `'sv-SE'` (CatatSheet:31, LogList:56) dipakai sebagai trik format ISO `YYYY-MM-DD` — bukan tampilan, JANGAN diubah ke locale pengguna.
2. **Enum Indonesia bocor ke API dan UI** (lihat bagian 5 tiap berkas): `masuk/keluar/pindah`, `utama/sisa/tekor/tabungan/token`, `langsung`, `tetap/fleksibel`, `hemat/boros/seimbang`, `susulan/otomatis`, event log (`saldo_awal, pindah, jatah, pakai_token, kembalian, masuk, keluar, tutup_kekurangan, pengembalian, pembalik`), `source: 'salin'|'template'|'nol'` (dikirim ke `createAllotment`), `unit: hari/minggu/bulan` (FreqUnit). Semua ini adalah kontrak backend; perombakan harus serempak backend+DB+frontend+tes.
3. **Logika bergantung pada teks/nama**: `KantongPage`/`Beranda`/`KebutuhanDetailPage` mencocokkan kantong dengan kebutuhan lewat **`p.name === need.name`** (bukan id) → nama yang diterjemahkan/diganti akan merusak. `Beranda:36,39`, `KantongPage:27-29,40`, `KebutuhanDetailPage:32`.
4. **Mesin di `ui`/`Sheet`/`Toast`/`meta.success`**: toast sukses dikirim lewat `meta: { success: '...' }` di useMutation (CatatSheet:56, KebutuhanPage:27,114) dan argumen ke-3 `useReminderGate`/`useAllotmentMutation` (JatahPage:79,133,136,187,229-231) → teks harus jadi kunci i18n yang di-resolve saat toast ditampilkan (bukan saat definisi modul).
5. **Teks pesan galat berasal dari server** (`error.message`, `errors.field[0]`) ditampilkan apa adanya (AuthPages:39, LoginPage:56, App:76, CatatSheet:127-128,…). Backend harus juga bilingual (Accept-Language) atau frontend memetakan kode galat.
6. **Teks nama domain di-hardcode di tampilan**: "Dompet Utama", "Kantong Token/Sisa/Tekor/Tabungan", "Kantong Ajaib" (merek, 4 tempat: App:58, AuthPages:14, LoginPage:34 + `Dompet Utama` JatahPage:175,257). Nama kantong sistem juga datang dari DB (`p.name`), jadi seed/DB harus dialih-bahasakan atau dipetakan lewat `kind`.
7. **Kunci query React-Query berbahasa Inggris** (aman). Hanya kunci `'kantong-authed'`, `'late-bills-hidden'`, `'kb-mock'` berbahasa Indonesia/semi.

## Penyimpanan klien (ringkasan)

| Kunci | Jenis | Berkas:baris | Nilai |
|---|---|---|---|
| `kantong-authed` | localStorage | App:34 (konstanta AUTH_HINT), 47, 48, 51 | `'1'` |
| `late-bills-hidden` | sessionStorage | Beranda:34 (baca), 61 (tulis) | `'1'` |
| `kb-mock` | sessionStorage | KeyboardMock:5 (STORE), 11-13 | `'1'` |

Kunci ini tidak terlihat pengguna; mengganti nama aman tetapi akan mereset petunjuk sesi (rendah risiko). Tidak ada penyimpanan bahasa; **kunci baru untuk bahasa pilihan perlu dirancang** (mis. `kantong-lang`).

## Route yang didefinisikan (App.tsx:82-117)

Belum-login: `/daftar`, `/verifikasi`, `/lupa`, `/atur-ulang`, `*` → LoginPage.
Sudah-login (dalam `<Shell/>`): `/`, `/kantong/:kind`, `/jatah`, `/tabungan`, `/tabungan/:id`, `/riwayat/:id`, `/kebutuhan/:id`, `/tagihan`, `/tutup-bulan`, `/tutup-bulan/saldo`, `/laporan`, `/laporan/:bagian`, `/riwayat`, `/cari`, `/log`, `/log/:id`, `/riwayat-periode`, `/riwayat-periode/:id`, `/riwayat-periode/:id/saldo`, `/kebutuhan`, `/pengaturan/kebutuhan` (redirect → `/kebutuhan`, legasi), `/pengaturan/notifikasi`, `/notifikasi`, `/pengaturan`, `*` → redirect `/`.
Param route: `:kind` (nilai = `utama|token|sisa|tekor` sesuai `kantongGroups`), `:id`, `:bagian` (`tren|selisih|saldo`).

---

## 1. App.tsx (121 baris)

**Fungsi**: akar aplikasi; ambil `/me`, pilih kerangka (skeleton/shell memuat/galat/auth routes/app routes), simpan petunjuk login.

**Identifier Indonesia**
- Impor/komponen: `Beranda` (5), `RiwayatPage` (6), `JatahPage` (7), `KantongPage` (9), `LaporanPage`,`LaporanRincianPage` (10), `KebutuhanPage` (11), `TutupBulanPage`,`TutupBulanSaldo` (22), `RiwayatPeriodePage`,`RiwayatPeriodeDetail`,`RiwayatPeriodeSaldo` (24), `KebutuhanDetailPage` (26), `NotifikasiPage`,`NotifikasiPrefsPage` (18-19), `TabunganPage` (20), `TagihanPage` (21), `PocketDetailPage`/`TransactionDetailPage` (27-28, sudah Inggris), `LogPage`/`LogDetailPage`.
- Param route: `:bagian` (laporan, 104).
- Konstanta `AUTH_HINT = 'kantong-authed'` (34). Komentar Indonesia (33).

**String tampilan**
- 58 `Kantong Ajaib` (merek)
- 62 `Beranda`, 63 `Jatah`, 65 `Tabungan`, 66 `Pengaturan` (nav palsu saat memuat; harus identik dengan Shell)
- 69 `Memuat` (sr-only status)
- 76 `Server tidak terjangkau: {error.message}` **[I][C]**

**Route/navigasi**: seluruh daftar di atas; `Navigate to="/kebutuhan" replace` (113), `Navigate to="/" replace` (117).
**Enum**: —
**Storage**: lihat tabel (`kantong-authed`).
**Kopling**: `fetchMe`, `ApiError` (`api`); `Shell` (nav asli harus selaras dengan nav palsu 61-67); `Skeletons.AuthSkeleton`; `Icon` nama `home|wallet|plus|bag|gear`; halaman lain.
**Uji**: App.test.tsx merender `<App/>` di MemoryRouter dengan path: `/` (masuk; Beranda), `/pengaturan`, `/tabungan`, `/jatah`, `/kebutuhan`, `/tagihan`, `/tutup-bulan`, `/laporan/tren`, `/riwayat`. Bergantung pada pemetaan route → halaman. Mengganti nama route WAJIB sinkron dengan tes.
**Risiko**: nav palsu (61-67) menduplikasi label Shell — dua tempat terjemahan; `Memuat` & `Server tidak terjangkau` masih memakai teks galat server. Nama komponen impor campuran Indonesia/Inggris.

## 2. AuthPages.tsx (253 baris)

**Fungsi**: layout auth + halaman Daftar, Verifikasi email (OTP 6 digit), Lupa, Atur ulang.

**Identifier Indonesia**: `RegisterPage`/`VerifyPage`/`ForgotPage`/`ResetPage` sudah Inggris; `AuthLayout` Inggris. Variabel Inggris. Tidak ada identifier Indonesia selain **route** dan teks. (komponen `FormError` memakai `fields` nama API Inggris.)

**String tampilan**
- 14 `Kantong Ajaib`
- 16 `Atur uangmu<br />per kebutuhan.` **[C]** (kalimat pecah oleh `<br/>`; perlu `<Trans>` atau dua kunci)
- 63 title `Daftar`, sub `Buat akun, gratis`
- 65 label `Nama`; 66 `Email`
- 68 label `Kata sandi`; 73 hint `Minimal 8 karakter` (angka 8 hardcode → [I] bila ingin param)
- 80 label `Ulangi kata sandi`
- 87, 243 error `Kata sandi tidak sama`
- 92 `Mendaftar...` / `Daftar`
- 96 `Sudah punya akun? <Link>Masuk</Link>` **[C]** (tautan di tengah kalimat → `<Trans>`)
- 133 title `Verifikasi email`; sub **`` `Kode 6 digit dikirim ke ${email}` `` [I]** atau `Masukkan kode dari emailmu`
- 136 label `Kode`
- 147 `Memeriksa...` / `Verifikasi`
- 151 **`` `Kirim ulang kode dalam ${wait} detik` `` [I plural/detik]** atau tombol `Kirim ulang kode`
- 154, 185 `Kembali ke Masuk`
- 170 title `Lupa kata sandi`, sub `Kami kirim tautan ke emailmu`
- 173 `Bila email terdaftar, tautan atur ulang sudah dikirim. Cek kotak masuk atau spam.`
- 180 `Mengirim...` / `Kirim tautan`
- 212 title `Atur ulang`, sub `Tautan tidak lengkap`; 213 `Buka tautan dari email, atau minta tautan baru.`; 215 `Minta tautan baru`
- 221 title `Atur ulang`, sub `{email}` (variabel murni)
- 224 label `Kata sandi baru`; 229 hint `Minimal 8 karakter`
- 248 `Menyimpan...` / `Simpan`
- 39 `{first ?? error.message}` (teks dari server)

**Route/query**: navigate `/verifikasi?email=<enc>` (53) tulis; baca `email` (106), `token`, `email` (194-195); `Link to="/"` (96,154,185), `"/lupa"` (215); `navigate('/')` (112, 201). Param `email`, `token` — nama dipakai juga oleh **tautan di email backend** (cek template email).
**Enum**: —
**Storage**: — (setQueryData `['me']`).
**Kopling**: `api.register/verifyEmail/resendCode/forgotPassword/resetPassword`, `ui.TextField` (props `label,hint,error,reveal,enterKeyHint`), `ApiError.errors[field][0]` dengan nama field `name,email,password,code`.
**Uji**: tidak ada tes langsung untuk halaman ini (App.test.tsx hanya login dari LoginPage).
**Risiko**: 2 detik-hitung `wait` plural/numerik; `\D` regex fine; `Minimal 8 karakter` kontrak dengan `minLength={8}`; `Atur ulang` dipakai untuk judul dua kali.

## 3. Beranda.tsx (167 baris)

**Fungsi**: dashboard: total saldo, peringatan tagihan terlambat, catat token cepat, tautan, daftar kantong, riwayat terbaru.

**Identifier Indonesia**: komponen `Beranda` (17), file `Beranda.tsx`; variabel `kantong` (42), `lateHidden`/`late`/`unpaid` (Inggris); impor `Riwayat` (komponen/berkas `Riwayat`), `palet`,`tokPalet` (`theme`), `groups` (`kantongGroups`), `BerandaKantongSkeleton` (Skeletons). Id elemen: `h-kantong` (65,136), `h-cepat` (79), `h-riwayat` (161). Kelas CSS: `hari` (79,135,160), `kantong`—CSS selector tidak diaudit.

**String tampilan**
- 43 `Dompet Utama` (+ `groups.utama.note`)
- 44 `Kantong Token`; note **`` `${tokens.length} kebutuhan` `` [I plural]**
- 45 `Kantong Sisa`; note `Kembalian dan sisa bulan`
- 46 `Kantong Tekor`; note `Cadangan token yang kurang` / `Belum dibuat, atur di Kebutuhan`
- 47 `Kantong Tabungan`; note **`` `${savings.length} tabungan` `` [I plural]**
- 51 PageTitle `Beranda`, hint `Ringkasan keuanganmu bulan ini`
- 57 **`{late} tagihan terlambat` [I plural]**
- 58 **`Bayar {lateTop.name} (lewat {-lateTop.days_left} hari)` [I][C]**
- 61 aria-label `Sembunyikan peringatan`
- 64 aria-label `Sisa seluruh kantong`; 65 aria-label `Sisa seluruh kantong, lihat rincian kantong`; 66 `Sisa seluruh kantong`
- 67 aria-label `Memuat saldo`; `—` (em dash)
- 70 `Catat`; 71 `Pindah`; 72 `Riwayat`
- 79 `Catat token cepat`
- 85 aria-label **`` `Catat ${n.name}, ubah isian` `` [I]**
- 87 **`` `${rp(...)}/token` `` + `tokensLeftNote(n)`** digabung `' · '` **[I][C]** (join manual di baris 87; QuickToken di luar cakupan)
- 101 `Jatah token bulanan`
- 110 `Tagihan bulan ini`; 112 aria-label **`` `${unpaid} belum dibayar` `` [I]**; `9+` (batas 9 hardcode)
- 121 **`Tutup bulan {closing.target.period}` [I]** (period = `YYYY-MM` mentah, tidak diformat)
- 128 aria-label `Pintasan`; 129 `Laporan`; 130 `Log`; 131 `Riwayat periode`
- 136 `Kantong`; 141 title `Kantong gagal dimuat`; 161 `Riwayat terbaru`

**Route/query**: `/kantong/utama|token|sisa|tekor`, `/kebutuhan`, `/tabungan`, `/tagihan?bayar=<need_id>` (tulis, 54), `/riwayat`, `/jatah`, `/tutup-bulan`, `/laporan`, `/log`, `/riwayat-periode`. Query `bayar` dibaca di TagihanPage (di luar cakupan).
**Enum**: `pay_method === 'langsung'` (36); kind `'token'`, `'tabungan'`, `'utama'`, `'sisa'`, `'tekor'` (39-47); `'sisa'/'tekor'` pada `groups`.
**Storage**: `late-bills-hidden` (34, 61).
**Kopling**: `QuickToken` (`QuickTokenButton, quickNeeds, tokensLeftNote, useQuickToken`), `Shell.useOutletContext().openCatat`, `Riwayat`, `Skeletons`, `ui.Amt/ErrorState/PageTitle`, `kantongGroups`, `theme`, `money.rp`. Seed `Pocket['kind']`.
**Uji (App.test.tsx)**: "mencatat token…" merender `/` dan klik tombol `Catat transaksi` (nama aksesibel dari FAB Shell, bukan Beranda); "menampilkan riwayat nyata di Beranda" memakai `Bonus`, `+Rp 250.000`. Mengandalkan teks tampilan item Riwayat.
**Risiko**: `rp` lokal di-wrap untuk negatif (15) — formatter harus locale-aware; pencocokan nama `direct.has(p.name)`; kalimat tagihan terlambat rakitan; pluralisasi `kebutuhan/tabungan` tanpa kata jamak di Inggris (`1 need` vs `N needs`).

## 4. CatatSheet.tsx (344 baris)

**Fungsi**: sheet "Catat transaksi" (token/keluar/masuk/pindah), pembayaran tagihan, langkah kedua "Tutup kekurangan" (shortfall).

**Identifier Indonesia**: komponen `CatatSheet` (export default, 142), tipe `CatatPreset` (29), `CloseShortfall` (inggris, komentar Indonesia 34 "Langkah kedua… (modul 05)"), nilai tipe `Kind` Indonesia. File `CatatSheet.tsx`. Prop `openCatat` dari Shell.

**String tampilan**
- 56 toast `Token dikurangi`
- 89 `Kurang <b>{rp(shortfall)}</b>` **[I][C]**
- 90 **`Bayar {rp(paid)}, jatah hanya {rp(value)}. Tutup dari kantong lain.` [I]**
- 98 fill label `Semua saldo`; 95 prefix `Rp` (mata uang → bergantung locale)
- 101 hint **`` `Saldo ${rp(r.available)}` `` [I]**
- 105 **`Terisi {rp(sum)} dari {rp(shortfall)}` [I]** (diandalkan tes regex)
- 109 **`Ini meminjam {rp(borrowed)} dari tabungan. Kembalikan nanti lewat halaman Tabungan.` [I][C]** (nama halaman "Tabungan" disebut di teks)
- 114 `Atau kurangi jatah supaya tidak meminjam dari tabungan:`
- 125 **`Kurangi 1 token {i.name} ({rp(token_value)})` [I]**
- 132 `Simpan transaksi`; 133 `Ubah isian`
- 178 toast `Transaksi tersimpan`; action label `Batalkan` (179); toast `Transaksi dibatalkan`, `Gagal membatalkan`
- 215 Sheet title `Tutup kekurangan`
- 235 label `Jenis`; 238-241 label `Token`, `Keluar`, `Masuk`, `Pindah`
- 252, 283 Sheet title `Catat transaksi`
- 256 toast `Pemindahan tersimpan`
- 264 Sheet title **`` `Bayar ${bill.name}` `` [I]**
- 267 `Tagihan`; 268 `Tanggal bayar` + **tanggal `toLocaleDateString('id-ID', {day,month:'long',year})` [I tanggal]**; 269 `Nominal`
- 272 label `Nominal`, fill label `Perkiraan`, hint **`` `Perkiraan ${rp(estimate)}` `` [I]**
- 275 `Bayar`
- 289 label `Kebutuhan`; 290 `Belum ada kebutuhan`; 291 option **`{n.name} ({rp(token_value)}/token)` [I]**
- 296 **`Pengingat: jatah ${need.name} sudah habis (${label}).`** / **`Pengingat: ${label}, sudah dipakai ${used}× ${window}.`** **[I][C]** — `label` dan `window` dirakit di `FreqInfo.freqStatus` (lihat #5); jadi kalimat tersusun dari potongan lintas-berkas
- 298 label `Jumlah token`
- 299 label `Uang yang dibayar`, fill label `Pas`, hint `Kurang dari nilai token menghasilkan kembalian; lebih perlu ditutup.`
- 302, 311 label `Jumlah`
- 305 label `Kategori`; 306 option `Lainnya`
- 313 aria-label `Nominal sebelumnya`
- 325 label `Keterangan` / `Catatan (opsional)` (logika `isOther` memakai teks? tidak — memakai `kind === null`)
- 336 label `Tanggal`
- 339 `Simpan`

**Route/query**: tidak ada navigasi; tidak membaca query.
**Enum dikirim ke API**: `type: 'token' | 'keluar' | 'masuk'` (185-187, `pindah` dipetakan ke `'keluar'` pada 187 — kode mati karena `pindah` memakai TransferForm), `kind 'token'|'tabungan'` perbandingan (69,72,97,116), `hints.data[kind]` kunci `keluar|masuk` (165, 312-314), `pay_method === 'langsung'` (145), `c.kind === kind || c.kind === null` (kategori `masuk|keluar`), `allotment.status === 'approved'` (111).
**Storage**: —
**Kopling**: `api` (`createTransaction, reverseTransaction, previewTransaction, fetchAllotment, updateAllotmentItem, fetchTxnHints, fetchTxnNotes,…`), `ReminderGate.useReminderGate` (`save.gate`), `TabunganPage.TransferForm`, `FreqInfo.freqStatus`, `ui.*`, `QuickToken.recentNeed/TXN_KEYS`, `Toast.useToast`, `Shell` (membuka sheet).
**Uji**: App.test.tsx "mencatat token yang kurang…": tombol `Catat transaksi` (nama aksesibel Shell), `findByLabelText(/Uang yang dibayar/)`, tombol `Simpan`, teks `/Terisi Rp 6\.000 dari Rp 6\.000/`, tombol `Simpan transaksi`, payload `{type:'token', need_id:3, paid:'31000', sources:[{pocket_id:9, amount:'6000'}]}`. Tes "+1 token" memakai `Transaksi tersimpan` dan `Batalkan` (toast dari QuickToken; teks sama).
**Risiko**: kalimat peringatan rakitan lintas berkas; plural `token`; `×` (karakter); komentar tentang `Other` bahasa Inggris di tengah kode Indonesia; kunci `hints.data[kind]` memakai enum Indonesia.

## 5. FreqInfo.tsx (43 baris)

**Fungsi**: util & komponen status frekuensi (pengingat jatah: N× per M hari/minggu/bulan).

**Identifier Indonesia**: tipe `FreqUnit = 'hari'|'minggu'|'bulan'` (4), `freqLabel`, `freqOfItem`, `noFreq`, `freqStatus`, `FreqNote`, `FreqChip` (nama Inggris-singkatan "Freq"). Properti `window`, `span`.

**String tampilan**
- 6 `freqLabel`: **`` `${times}× per ${every>1?`${every} `:''}${unit}` `` [I][C]** — `unit` adalah nilai enum Indonesia (`hari|minggu|bulan`) yang LANGSUNG ditampilkan (mis. "3× per 2 minggu"). Butuh peta enum → label dan plural.
- 19 `hari ini` / **`` `${span} hari terakhir` `` [I plural]** (span = hari/minggu/bulan×30, konversi hard-coded 7 & 30)
- 30, 40 `Habis` / **`Sisa ${times-used}` [I]** · `{used}/{times} {window}` **[C]** (disusun dari 3 potongan bergaris tengah `·`)

**Route/query**: —
**Enum**: `freq_unit` `'hari'|'minggu'|'bulan'` (4, 18) — dari API (`freq_unit`) dan dikirim ke API (`FreqBody.freq_unit`); `noFreq` null.
**Storage**: —
**Kopling**: `api` (`FreqBody, Need`), `ui.Chip` (`tone`), dipakai CatatSheet, KantongPage, KebutuhanDetailPage, JatahPage (`noFreq`), TokenCalc (`FreqUnit`, `freqOfItem`, di luar cakupan), `QuickToken` mungkin.
**Uji**: tidak langsung; teks `Sisa 9 token` pada tes quick-token berasal dari `tokensLeftNote` (QuickToken), bukan di sini.
**Risiko**: fungsi pembentuk teks (freqLabel/freqStatus.window) mengembalikan string, bukan kunci → perlu refaktor jadi kunci+param. `FreqUnit` Indonesia = kontrak API & DB.

## 6. Icon.tsx (92 baris)

**Fungsi**: kumpulan ikon SVG (nama → path). Tanpa teks tampilan.
**Identifier**: nama ikon Inggris (`home, wallet, bag, …`); kunci `'eye-off'`. Komentar Indonesia (3). Tidak ada string UI (aria-hidden).
**Route/enum/storage/uji**: tidak ada. Dipakai tes secara tidak langsung.
**Risiko**: tidak ada; hanya terjemahkan komentar. Pengaitan ikon ke kind dipakai di `kantongGroups` (di luar cakupan).

## 7. JatahPage.tsx (334 baris)

**Fungsi**: halaman Jatah (allotment) bulanan: mulai (salin/template/nol), tambah/ubah/buang butir, setujui, buang draf, simpan template.

**Identifier Indonesia**: komponen `JatahPage` (default, 221), `StartCard` (inggris), `AddItemForm/EditItemForm`; berkas `JatahPage.tsx`; id `h-mulai` (196), `h-butir` (269); nilai `id: 'salin'|'template'|'nol'` (189-191); `kind: 'token'|'tabungan'`; `periodLabel` (31, Inggris). Impor `Skeletons.JatahSkeleton`.

**String tampilan**
- 34 `periodLabel`: **bulan+tahun `'id-ID'` `{month:'long', year}` [I tanggal]**
- 79 toast `Butir ditambahkan`; 133 `Butir disimpan`; 136 `Butir dihapus`; 187 `Jatah dimulai`; 229 `Jatah disetujui`; 230 `Draf dibuang`; 231 `Template disimpan`; 302 `Template tersimpan.` (catatan; dua string mirip untuk hal sama)
- 91 label `Jenis butir`; 94-95 label `Kebutuhan`, `Tabungan`
- 100 `Semua kebutuhan aktif sudah ada di jatah.` / `Belum ada pecahan tabungan yang bisa ditambahkan.`
- 102 label `Kebutuhan` / `Pecahan`
- 110 label `Jumlah token`
- 114 label `Nominal`; prefix `Rp`
- 118 `Tambah`
- 151 label **`` `Jumlah token ${item.name}` `` [I]**
- 156 hint **`` `1 token = ${rp}${approved ? ` · bisa dikurangi sampai ${reducible} token` : ''}` ``  [I][C]**
- 162 label **`` `Nominal ${item.name}` `` [I]**; 168 hint `Hanya bisa ditambah.`
- 172 `Simpan`
- 175 `Kembalikan semua ke Dompet Utama` / `Buang dari jatah`
- 178 `Sebagian token sudah terpakai, jadi butir ini tidak bisa dibuang.` / `Baris tabungan yang disetujui tidak bisa dibuang.`
- 189 `Salin periode lalu`, note **`` `Dari ${periodLabel(...)}` `` [I]**
- 190 `Pakai template`, note `Susunan standar yang tersimpan`
- 191 `Mulai dari nol`, note `Tambah butir satu per satu`
- 196 **`Buat jatah {periodLabel}` [I]**
- 201 **`Ada pinjaman tabungan {rp}` [I]**; 202 `Pertimbangkan menyisihkan jatah untuk mengembalikannya`
- 238, 251 PageTitle `Jatah`, hint `Atur jatah token bulan ini`
- 252 aria-label `Ringkasan jatah`
- 254 **`Jatah {periodLabel} <Chip>Draf|Disetujui</Chip>` [I][C]**
- 257 **`Saldo Dompet Utama <Amt/>` [I][C]**
- 261 **`Tutup bulan {periodLabel} dulu sebelum jatah ini bisa disetujui.` [I][C]**
- 269 `Butir jatah`
- 271 title `Belum ada butir`, hint `Tambahkan kebutuhan atau tabungan yang akan dibagi bulan ini.`; 272 `Tambah butir`
- 279 aria-label **`` `Ubah ${i.name}` `` [I]**; 280 chip `Nonaktif`
- 281 **`{i.tokens} token × {rp}` [I plural]**
- ~292 `Setujui jatah`; ~304 `Simpan sebagai template`; ~309 `Buang draf`
- 314 aria-label & title `Tambah butir`; 315 `Butir` (label FAB)
- 322 Sheet title `Tambah butir jatah`; 327 Sheet title `{editing.name}`

**Route/query**: tulis `/tabungan?kembalikan=1` (199). Tidak membaca query.
**Enum**: `status === 'draft' | 'approved'` (Inggris), `kind 'token'|'tabungan'` (60,69,70,76,95,…), `source` dikirim `createAllotment('salin'|'template'|'nol')` (189-191; ke API), `i.kind` `'token'`.
**Storage**: —
**Kopling**: `api` (allotment CRUD, `fetchLoans`, `fetchPockets`, `fetchNeeds`), `TokenCalc` (`freq`, `onUse`), `FreqInfo.noFreq`, `ReminderGate`, `ui.*`, `Skeletons`, `theme`.
**Uji**: App.test.tsx "membuat jatah dari nol…": `button {name:/Mulai dari nol/}`, `findByText('Draf')`, `getByText('Belum ada butir')`; mock `/api/allotments` dengan `source: 'nol'`.
**Risiko**: nama "Dompet Utama" di tekst (175, 257); campuran dua bentuk toast untuk template; `periodLabel` duplikat dengan `money.periodLabel` (di LaporanPage dipakai versi `money`) → dua implementasi.

## 8. KantongPage.tsx (103 baris)

**Fungsi**: detail satu grup kantong (`utama|token|sisa|tekor`), daftar kebutuhan token berkantong dengan pencarian.

**Identifier Indonesia**: komponen `KantongPage` (default), berkas `KantongPage.tsx`; tipe `Kind = keyof typeof groups` (keys Indonesia); id `h-daftar` (78).

**String tampilan**
- 50 PageTitle `{group.title}` (dari `kantongGroups`), hint `Kantong dan saldonya`
- 54 aria-label `Memuat saldo`; `—`
- 58 `Jatah`; 59 `Kelola`; 60 `Pindah`; 61 `Tarik`; 62 `Log`
- 67 title `Mutasi terakhir`
- 73 label `Cari kebutuhan`
- 78 `Kebutuhan` / **`` `${list.length} kebutuhan` `` [I plural]**
- 84 title `Tidak ada yang cocok` / `Belum ada kebutuhan berkantong token`; hint `Coba kata kunci lain.`
- 86 `Hapus pencarian`; 88 `Kelola kebutuhan`
- 96 **`Tampilkan lebih banyak ({n})` [I]**
- Tak langsung: `group.title`, `group.note` (kantongGroups) tampil di 50-56

**Route/query**: baca param `:kind`; tulis `/kebutuhan/:id` (40), `/riwayat?q=<nama>` (40), `/jatah`, `/kebutuhan`, `/tabungan?pindah=<id>` (60), `/tabungan?tarik=1` (61), `/log`. Query `q`, `pindah`, `tarik` dibaca halaman lain.
**Enum**: `kind` URL `utama|token|sisa|tekor` (sekaligus kunci `groups`, perbandingan `p.kind === kind`, 25-35, 60-70), `pay_method === 'langsung'` (27).
**Storage**: —
**Kopling**: `kantongGroups`, `LogList.PocketLogSection` (`kind="tekor"` ⇒ juga ke API log), `FreqInfo`, `api`, `ui`, `Skeletons`.
**Uji**: tidak ada tes langsung.
**Risiko**: **URL berisi enum Indonesia** (`/kantong/utama` dst. = rute + kunci data); pencocokan kebutuhan lewat nama (27-29,40); `kind in groups` validasi route.

## 9. KebutuhanDetailPage.tsx (93 baris)

**Fungsi**: rincian satu kebutuhan: saldo kantong, info jenis/pembayaran/frekuensi/tagihan, transaksi terakhir, mutasi.

**Identifier Indonesia**: komponen `KebutuhanDetailPage`, berkas; id `h-info` (51), `h-trx` (79); `dayLabel` Inggris.

**String tampilan**
- 12 `dayLabel` **tanggal `'id-ID' {day,month:'long'}` [I tanggal]**
- 26 title `Kebutuhan tidak ditemukan`, hint `Kebutuhan ini mungkin sudah dihapus atau tautannya keliru.`; 27 `Kelola kebutuhan`
- 43 **`Saldo kantong · 1 token = {rp}` / `1 token = {rp}` [I][C]**
- 46 `Jatah`; 47 `Kelola`
- 52 `Rincian`
- 54 `Jenis`: `Biaya tetap` / `Fleksibel`
- 55 `Pembayaran`: `Langsung` / `Lewat token`
- 56 `Perkiraan`
- 59 `Frekuensi` (+ `freq.label`, `FreqChip`)
- 68 `Tagihan`; 70 link **`Dibayar {tanggal}` / `Jatuh tempo {tanggal}` [I tanggal][C]**
- 71 chip `Dibayar` / `Terlambat` / `Belum`
- 79 `Transaksi terakhir`; 81 title `Transaksi gagal dimuat`
- 83 title `Belum ada transaksi`, hint `Transaksi untuk kebutuhan ini akan muncul di sini.`
- 87 `Lihat semua`
- 90 title `Mutasi kantong`

**Route/query**: baca `:id`; tulis `/kebutuhan`, `/jatah`, `/tagihan`, `/tagihan?bayar=<need_id>` (70), `/riwayat?need_id=<id>` (87).
**Enum**: `need.type === 'tetap'` (54), `pay_method === 'langsung'` (55), `p.kind === 'token'` (32).
**Storage**: —
**Kopling**: `api` (`fetchNeeds, fetchPockets, fetchBills, fetchTransactionsPage`), `Riwayat.TxnList`, `LogList.PocketLogSection`, `FreqInfo`, `ui`, `Skeletons`.
**Uji**: tidak ada tes langsung.
**Risiko**: `p.name === need.name` (32); tanggal bisa kosong (`Dibayar ` + '' bila `paid_on` null → spasi gantung).

## 10. KebutuhanPage.tsx (192 baris)

**Fungsi**: daftar kebutuhan (aktif/diarsip), form kebutuhan baru, arsip/pulihkan, catat token cepat.

**Identifier Indonesia**: komponen `KebutuhanPage`, `NeedForm` (Inggris); berkas; variabel `tekor` (26), `arsip` (kelas CSS `row arsip`, 133); `KebutuhanSkeleton`; state `type: 'tetap'|'fleksibel'`.

**String tampilan**
- 27 toast `Kebutuhan ditambahkan`; 114 `Kebutuhan diperbarui`
- 54 label `Nama`; 55 `Kategori`; 56 option `Pilih kategori`
- 62 `Nilai satu token`, prefix `Rp`, 68 hint `Nominal tiap 1 token. Jatahmu dibagi dalam token dengan nilai ini.`
- 72 label `Jenis`; 73 hint `Tagihan rutin dengan tanggal jatuh tempo, mis. listrik atau langganan.` / `Pengeluaran sehari-hari yang jumlahnya berubah-ubah, mis. makan atau ojek.`; 77-78 `Fleksibel`, `Tetap`
- 84 `Cara bayar`; 85 hint `Dibayar langsung saat jatuh tempo, tanpa memakai token.` / `Tagihan dibayar memakai token kebutuhan ini.`; 89-90 `Lewat token`, `Langsung`
- 93 `Tanggal jatuh tempo`
- 95 `Perkiraan nominal (opsional)`; hint `Dipakai untuk dana tagihan.`
- 99 `Kantong Tekor`; hint `Saldonya boleh minus bila pengeluaran melebihi token.`
- 102 `Simpan`
- 139 aria-label **`` `Catat ${n.name}, ubah isian` `` [I]**
- 148 aria-label **`` `${Pulihkan|Arsipkan} ${n.name}` `` [I][C]** (kata kerja + nama dirakit); 149 title `Pulihkan` / `Arsipkan`
- 162 `Kebutuhan`, hint `Kantong token untuk pengeluaran rutinmu`
- 164 aria-label & title `Tambah kebutuhan`; 165 `Kebutuhan`
- 170 title `Belum ada kebutuhan`, hint `Tiap kebutuhan punya kantong token sendiri.`; 171 `Buat kebutuhan pertama`
- 180 `Diarsipkan <Chip>{n}</Chip>`
- 186 Sheet title `Kebutuhan baru`
- (tak langsung) `tokensLeftNote(n)` dari QuickToken (mis. `Sisa 9 token`)

**Route/query**: tak ada navigasi; `openCatat({needId})`.
**Enum**: `type 'tetap'|'fleksibel'` (dikirim ke API `type`), `pay_method 'langsung'|'token'` (dikirim), `c.kind !== 'masuk'` (37 kategori), `is_tekor` (Inggris tapi mengandung kata Indonesia "tekor").
**Storage**: —
**Kopling**: `api` (`createNeed, setNeedArchived, fetchCategories`), `QuickToken`, `Shell.openCatat`, `ui.DayGrid/Segmented/Switch/…`, `theme`.
**Uji (App.test.tsx)**: "menambah kebutuhan…" → tombol `Tambah kebutuhan`, label `Nama`, `Kategori` (diklik dan opsi tombol `Makan` → komponen SelectField kustom), `/Nilai satu token/`, `Simpan`, teks `Jajan`, `Rp 10.000`; "+1 token…" → `/kebutuhan`, `Sisa 9 token`, tombol `Catat 1 token Kopi` (dari QuickTokenButton), `Transaksi tersimpan`, `Batalkan`, `dialog` role.
**Risiko**: judul kebutuhan fitur bernama sama dengan item nav (`Kebutuhan`) dan FAB; ketergantungan tes pada label `Nama` (label ambigu dengan lainnya); kata `Kantong Tekor` dua fungsi (switch & grup).

## 11. KeyboardMock.tsx (55 baris)

**Fungsi**: mockup keyboard dev saja (`?kb=1`).
**Identifier**: `STORE='kb-mock'`, `MOCK_EVENT='kb-mock-change'` (Inggris), komentar Indonesia (3-4). Tak ada identifier Indonesia lain.
**String tampilan** (dev-only, `aria-hidden`): 48 `Mockup keyboard (?kb=0 untuk mematikan)`, `Sembunyikan`; 52 `spasi`, `Selesai`, `?123`. **Tidak perlu diterjemahkan** (opsional: biarkan dalam Inggris).
**Query**: `kb` (`?kb=1|0`). **Storage**: `kb-mock` (sessionStorage).
**Uji**: tidak ada. **Risiko**: nihil.

## 12. LaporanPage.tsx (316 baris)

**Fungsi**: laporan multi-periode: tab Tren/Selisih/Saldo, grafik (chart.js) dan tabel rincian, rentang & basis disimpan di URL.

**Identifier Indonesia**: komponen `LaporanPage` (default), `LaporanRincianPage` (export), `Susulan` (41), `Selisih` (105), `Saldo` (160), tipe `Bagian` (`'tren'|'selisih'|'saldo'`, 208), `bagianList` (209), `bagianTitle` (210), param `:bagian` (route), `Range = '3'|'6'|'12'|'bebas'` (17), `byEvent`, id `h-tren`,`h-selisih`,`h-saldo`; properti data `susulan_count/amount`, `kembalian`, `tekor`, `jatah_tokens`, `used_tokens`, `extra_tokens`, `seharusnya/pinjaman/tersedia`, `sisa`, `tabungan`, `verdict` (nilai `hemat|boros|seimbang`) — nama field API berbahasa campuran.

**String tampilan**
- 43 **`{susulan_count} susulan · <Amt/>` [I][C]**
- 51, ~188 `sementara`
- 59 `seimbang`; 60 `Hemat` / `Boros`
- 74 tooltip **`` `${label}: ${y} token` `` [I plural]**
- 78 `Token terpakai per kebutuhan`; 80 aria-label `Grafik token terpakai per kebutuhan`
- 83, 126 th `Kebutuhan`
- ~94 **`+{extra_tokens} tambahan` [I]** (diandalkan tes)
- 100 `Angka kiri: token terpakai dari jatah. Angka kanan: jatah periode itu. Token tambahan dihitung terpisah.` / `Lihat tabel rincian`
- 110 `Net selisih`; 121 `Pola selisih: hemat atau boros`; 123 aria-label `Grafik net selisih per periode`
- 141 `Total`; 146 **`kembalian <Amt/>` [C]**; 147 **`tekor <Amt/>` [C]**
- 155 `Net = total kembalian dikurangi total tekor. Positif berarti hemat, negatif berarti boros.`
- 166 `Kantong Sisa`; 167 `Tabungan tersedia`; 168 `Pinjaman belum lunas` (label dataset)
- 171 tooltip **`` `${label}: ${rp}` `` [I]**
- 175 `Perkembangan saldo`; 177 aria-label `Grafik perkembangan saldo`
- 182-183 th `Periode`, `Kantong Sisa`, `Seharusnya`, `Pinjaman`, `Tersedia`
- 202 `Saldo akhir tiap periode. Tabungan: Seharusnya, Pinjaman, dan Tersedia dijumlahkan dari semua kantong tabungan.`
- 210 `Tren token`, `Selisih hemat/boros`, `Saldo`
- 20 `short(key)`: **`periodLabel(key).slice(0,3) + ' ' + key.slice(2,4)` [I tanggal]** — memotong 3 huruf pertama nama bulan locale (rapuh di Inggris/lokal lain: "May 26", "Mei 26"?).
- 22 `clip` ellipsis `…`
- 254 PageTitle `Laporan`, hint `Ringkasan pemasukan dan pengeluaran`
- 255 aria-label `Pengaturan laporan`
- 257 `Rentang periode`; 260 `3 bln`, `6 bln`, `12 bln`, `Pilih` **[I plural/singkatan]**
- 264 `Dari`; 265 `Sampai`
- 268 `Menurut tanggal kejadian`
- 274, 305 title `Belum ada data untuk dilaporkan`, hint `Laporan muncul setelah ada periode yang ditutup.`
- 278 aria-label `Bagian laporan`; 280 label `Bagian laporan`; 283 `Tren`, `Selisih`, `Saldo`
- 301 title `Bagian laporan tidak dikenal`; `Kembali ke Laporan`
- 308 PageTitle `{bagianTitle[bagian]}`

**Route/query**: tulis `/laporan/<bagian>?<params>` (245), tautan `/kebutuhan/<need_id>` (87,130), `/laporan` (301). Baca param route `bagian`; baca/tulis query **`r`** (`3|6|12|bebas`), **`from`**, **`to`** (`YYYY-MM`), **`basis`** (`event` atau dihapus; nilai internal `record`) — semua 215-221, 228-230, 248-249, 268. API: `fetchReport({from,to,basis}|{last,basis})`.
**Enum**: `Range 'bebas'`; `Bagian` `tren|selisih|saldo` (URL!); `verdict` `hemat|boros|seimbang`; `basis event|record`; `status === 'open'`.
**Storage**: —
**Kopling**: `api.fetchReport` & tipe `Report/ReportCell`, `money.periodLabel/rp`, `theme.palet`, `ui` (`Amt, Chip, MonthStepper, Segmented, Switch,…`), `chart.js` & `react-chartjs-2`, `Skeletons`, `Icon`, CSS var `--cat-1..6`, `--good`, `--bad`.
**Uji (App.test.tsx)**: "menampilkan laporan dengan tanda sementara dan tanpa NaN": mock chart; render `/laporan/tren`; `findAllByText('sementara')`, `getByText('+1 tambahan')`, tidak ada `NaN`. Mengandalkan teks `sementara` dan `+1 tambahan` sebagai teks utuh satu node (`+{extra} tambahan` dirender sebagai satu `small`).
**Risiko**: URL berisi `tren/selisih/saldo` dan `bebas` (query nilai); **`short()` memotong 3 huruf** (hanya bekerja untuk bulan id/en tertentu); `periodLabel` impor dari `money` (locale id?); nama metrik `kembalian/tekor` di tabel adalah konsep domain; label dataset chart & tooltip harus reaktif ke bahasa (chart di-memoize? data dibuat tiap render, aman).

## 13. LogDetailPage.tsx (68 baris)

**Fungsi**: rincian satu entri log mutasi.

**Identifier Indonesia**: komponen `LogDetailPage`; `flagLabel` (10) keys `susulan|otomatis`; id `h-rinci` (46); `eventLabel` (impor LogList); `day`/`clock`.

**String tampilan**
- 10 `Susulan`, `Otomatis`
- 13 **tanggal `'id-ID'` weekday/day/month/year [I tanggal]**; 15 **jam `'id-ID'` HH:MM:SS 24j [I]**
- 25 title `Catatan tidak ditemukan`, hint `Entri log ini tidak ada atau tautannya keliru.`; 26 `Kembali ke Log`
- 34 **`Ke {to}` / `Dari {from}` / `{from} → {to}` [I][C]**
- 38 aria-label `Ringkasan log`
- 41 `eventLabel[l.event]` (dari LogList)
- 46 `Rincian`; 48 `Tanggal`; 49 `Jam`; 50 `Periode`; 51 `Dari`; 52 `Ke`; 53 `Alasan`; 54 `Keterangan`; 55 `Referensi`; 56 `Tanda` (+ `.join(', ')` [C], pemisah koma di JS); 57 `Membatalkan`, `Lihat entri asli`
- 62 `Lihat transaksi`; 63 `Lihat kebutuhan`
- `l.reason`, `l.reason_detail`, `l.reference` = teks dari server (perlu Bahasa?)

**Route/query**: baca `:id`; tulis `/log?pocket_id=<id>` (51,52), `/log/<reverses_id>` (57), `/riwayat/<transaction_id>` (62), `/kebutuhan/<need_id>` (63), `/log`.
**Enum**: `event` (10 nilai, lihat LogList), `flags` `susulan|otomatis`, `error.status === 404`.
**Storage**: —
**Kopling**: `api.fetchLogEntry`, `LogList.eventLabel`, `money.rp`, `ui`, `Skeletons.TransactionDetailSkeleton`.
**Uji**: tidak ada.
**Risiko**: `l.reason` dari DB/server kemungkinan Indonesia (apakah backend menulis kalimat? perlu dicek); `route` duplikat dengan LogList:72.

## 14. LogList.tsx (94 baris)

**Fungsi**: daftar mutasi per-hari; juga `PocketLogSection` (3 mutasi terakhir satu kantong atau satu jenis) dan `eventLabel`.

**Identifier Indonesia**: `eventLabel` keys (Indonesia: `saldo_awal, pindah, jatah, pakai_token, kembalian, masuk, keluar, tutup_kekurangan, pengembalian, pembalik`) (11-22), `eventIcon` keys `pindah,masuk,keluar,pembalik` (24), `KantongListSkeleton`, `PocketLogSection` (Inggris), `hari` (kelas), `ket`, `ket-title`, `jml`, `masuk` (kelas CSS `jml masuk`, 80), `trx`, `day-head`.

**String tampilan**
- 12-21 label peristiwa: `Saldo awal`, `Pindah dana`, `Jatah bulanan`, `Pakai token`, `Kembalian`, `Pemasukan`, `Pengeluaran`, `Tutup kekurangan`, `Pengembalian pinjaman`, `Pembatalan` (diiterasi sebagai opsi filter di LogPage:53)
- 27 default `title='Mutasi terakhir'` (juga dipakai KantongPage:67)
- 39, 40 `Lihat semua`
- 45 title `Mutasi gagal dimuat`
- 47 title `Belum ada mutasi`, hint `Setiap dana masuk dan keluar kantong ini tercatat di sini.`
- 58 `Hari ini`; 59 `Kemarin`; 60 **tanggal `'id-ID'` weekday/day/month [I tanggal]**
- 62 **jam `'id-ID'` HH.MM → `.replace('.', ':')` [I]** (hack ganti titik; bergantung format id-ID)
- 72 **`Ke {to}` / `Dari {from}` / `{from} → {to}` / `eventLabel` [I][C]**
- 80 **`+`/`-` + `rp` [I]** (tanda disusun manual)

**Route/query**: tulis `/log?pocket_id=<id>` (39), `/log?kind=<kind>` (40), `/log/<id>` (88).
**Enum**: `l.direction === 'in'` (Inggris); `event` (di atas) dikirim sebagai filter `event` ke `fetchLogPage`; `kind` (`tekor`) dikirim ke API.
**Storage**: —
**Kopling**: `api.fetchLogPage/fetchPocketLogs/PocketLogRow`, dipakai LogPage, KantongPage, KebutuhanDetailPage; `ui.EmptyState/ErrorState`, `theme`.
**Uji**: tidak ada.
**Risiko**: **kunci `eventLabel` = enum API Indonesia** (kontrak); `.replace('.', ':')` rapuh; perbandingan tanggal `sv-SE`+`T00:00:00`.

## 15. LogPage.tsx (89 baris)

**Fungsi**: log lengkap dengan filter kantong/jenis/bulan, paginasi, tersimpan di URL.

**Identifier Indonesia**: komponen `LogPage`; berkas; `kind`, `event`, `period` (Inggris).

**String tampilan**
- 44 PageTitle `Log perpindahan`, hint `Perpindahan uang antar kantong`
- 45 aria-label `Saring log`
- 47 label `Kantong`; 48 option `Semua kantong`
- 51 label `Jenis`; 52 option `Semua jenis`; 53 opsi dari `eventLabel` (I)
- 55 label `Bulan`, allLabel `Semua bulan`
- 60 `Hapus semua filter`
- 63 aria-label `Daftar log`
- 70 title `Tidak ada log yang cocok`, hint `Ubah atau hapus filter untuk melihat lebih banyak.`; 71 `Reset filter`
- 74 title `Belum ada log`, hint `Perpindahan uang antar kantong akan tercatat di sini.`
- 81 aria-label `Halaman log`
- 82 `Sebelumnya`; 83 **`{page} / {last}` [I angka]**; 84 `Berikutnya`

**Route/query**: baca/tulis `pocket_id`, `kind`, `event`, `period` (14-17, 30-33). `pocket_id` menghapus `kind` (32). Tidak ada param `page` di URL (state lokal).
**Enum**: `event` = kunci `eventLabel`; `kind` (mis. `tekor`) dari tautan lain.
**Storage**: —
**Kopling**: `LogList`, `ui.FilterSheet/MonthStepper/SelectField`, `api.fetchLogPage/fetchPockets`, `Skeletons`.
**Uji**: tidak ada tes langsung; `FilterSheet` diuji di inputs.test.tsx (`2 filter aktif`).
**Risiko**: nilai `event` di URL = enum Indonesia (tautan lama/bookmark akan rusak jika enum diganti tanpa kompat); judul "Log perpindahan" vs. menu "Log".

## 16. LoginPage.tsx (70 baris)

**Fungsi**: formulir masuk; 409 → arahkan ke verifikasi email.

**Identifier Indonesia**: tidak ada (komponen `LoginPage`).

**String tampilan**
- 34 `Kantong Ajaib`
- 36 `Atur uangmu<br />per kebutuhan.` **[C]**
- 40 `Masuk`; 41 `Selamat datang kembali`
- 43 label `Email`; 45 label `Kata sandi`
- 54 `Lupa kata sandi?`
- 56 `{emailError ?? mutation.error.message}` (server)
- 61 `Memeriksa...` / `Masuk`
- 64 `Belum punya akun? <Link>Daftar</Link>` **[C]**

**Route/query**: `navigate('/verifikasi?email=<enc>')` (17), `Link /lupa` (54), `/daftar` (64).
**Enum**: `status === 409` (HTTP semantik: email belum diverifikasi).
**Storage**: —
**Kopling**: `api.login/ApiError`, `ui.TextField`, Shell (hint login di App).
**Uji (App.test.tsx)**: "menampilkan halaman masuk": heading `Masuk` (role heading); "menampilkan kesalahan…": `findByLabelText('Email')`, `getByLabelText('Kata sandi')`, tombol `Masuk`, `role=alert` berisi `Email atau kata sandi salah.` (dari mock server, teks Indonesia).
**Risiko**: tes memakai teks `Masuk` untuk heading **dan** tombol (nama aksesibel sama) — pastikan kunci i18n tes diatur bahasa Inggris/Indonesia; blok merek/hero duplikat dengan AuthLayout (14-16 vs 34-36).

---

## Uji yang menyentuh berkas-berkas ini (ringkasan)

- **App.test.tsx (357 baris)**: 13 kasus; semua teks dicari persis dalam Indonesia (`Masuk`, `Kata sandi`, `Tanggal mulai periode`, `Tanggal 1`, `Tambah pecahan`, `Nama pecahan`, `/Target/`, `Progres Dana Darurat`, `Mulai dari nol`, `Draf`, `Belum ada butir`, `Tambah kebutuhan`, `Nama`, `Kategori`, `/Nilai satu token/`, `Catat transaksi`, `/Uang yang dibayar/`, `Simpan`, `Terisi Rp 6.000 dari Rp 6.000`, `Simpan transaksi`, `Bonus`, `+Rp 250.000`, `Sewa kos`, `1 dari 1 belum dibayar`, `Pindah`, `Pindahkan`, `Ingat tagihanmu`, `Lanjutkan`, `/Tutup bulan/`, `Belum ada periode sebelumnya untuk dibandingkan`, `/Lanjutkan konversi/`, `sementara`, `+1 tambahan`, `Berikutnya`, `Jajan 1/2`, `Sisa 9 token`, `Catat 1 token Kopi`, `Transaksi tersimpan`, `Batalkan`). **Seluruh payload mock memakai enum Indonesia** (`type: 'masuk'|'keluar'|'token'`, `kind: 'utama'|'sisa'|'tabungan'`, `source: 'nol'`, `pay_method: 'token'|'langsung'`, `type:'fleksibel'`, `verdict:'hemat'`, nama field `kembalian`, `tekor`, `sisa`, `saldo`, `seharusnya`, `tersedia`, `kantong_sisa_threshold`, `salary_day`). Route dipakai: `/`, `/pengaturan`, `/tabungan`, `/jatah`, `/kebutuhan`, `/tagihan`, `/tutup-bulan`, `/laporan/tren`, `/riwayat`.
  Tes harus dirombak: mock URL API (`/api/...`) mengikuti perubahan nama endpoint backend; teks harus memakai kunci i18n atau diatur locale uji (disarankan `en` atau pembungkus i18n di `renderApp`).
- **inputs.test.tsx (41 baris)**: menyentuh `ui` (Stepper `tambah`, MonthStepper `Bulan sebelumnya/berikutnya`, TextField fill `Pas`, FilterSheet `2 filter aktif`); **tidak** menyentuh 16 berkas auditan, tetapi label di `ui` harus tetap selaras.

## Ringkasan angka (string tampilan per berkas, hitungan satuan literal unik; termasuk title/aria-label/hint/toast; tidak termasuk nama merek berulang bila disebut)

| Berkas | String | Dengan interpolasi/plural/format [I] | Konkatenasi/pecahan [C] |
|---|---|---|---|
| App.tsx | 6 | 1 | 1 |
| AuthPages.tsx | 38 | 2 | 3 |
| Beranda.tsx | 40 | 10 | 5 |
| CatatSheet.tsx | 45 | 14 | 6 |
| FreqInfo.tsx | 4 | 4 | 3 |
| Icon.tsx | 0 | 0 | 0 |
| JatahPage.tsx | 62 | 14 | 7 |
| KantongPage.tsx | 17 | 3 | 0 |
| KebutuhanDetailPage.tsx | 22 | 5 | 3 |
| KebutuhanPage.tsx | 33 | 3 | 1 |
| KeyboardMock.tsx | 4 (dev-only) | 0 | 0 |
| LaporanPage.tsx | 55 | 8 | 5 |
| LogDetailPage.tsx | 18 | 3 | 2 |
| LogList.tsx | 17 | 3 | 2 |
| LogPage.tsx | 17 | 1 | 0 |
| LoginPage.tsx | 8 | 0 | 2 |
| **Total** | **~386** | **~71** | **~40** |

Penyimpanan klien: 3 kunci. Route unik terdefinisi: 29 (+ params `kind`, `id`, `bagian`). Query param: `email, token` (auth), `bayar` (tulis), `pindah, tarik, kembalikan, q, need_id` (tulis ke halaman lain), `pocket_id, kind, event, period` (LogPage), `r, from, to, basis` (Laporan), `kb` (dev).

## Pertanyaan/keputusan untuk pemilik

1. **Enum API** (`masuk/keluar`, `utama/sisa/tekor/tabungan`, `langsung`, `tetap/fleksibel`, `hemat/boros/seimbang`, `susulan/otomatis`, event log, `source salin/template/nol`, `freq_unit hari/minggu/bulan`): ganti ke Inggris serempak backend+DB+migrasi? Perlu kompat URL lama (`/kantong/utama`, `/laporan/tren`, `?event=`, `?kind=`) atau redirect?
2. **Rute**: nama baru (mis. `/pockets/:kind`, `/allotment`, `/needs`, `/bills`, `/close-month`, `/reports/:section`, `/history`, `/period-history`, `/register`, `/verify`, `/forgot`, `/reset`, `/settings`, `/notifications`, `/search`, `/log`). Perlu redirect rute lama? Tautan email backend (`/verifikasi?email`, `/atur-ulang?token&email`) juga berubah.
3. **Bahasa tampilan default & penyimpanan pilihan** (kunci mis. `kantong-lang`, deteksi `navigator.language`); locale tanggal/angka via `Intl` dari bahasa aktif; mata uang `Rp` tetap?
4. **Nama kantong sistem** (`Dompet Utama`, `Kantong Sisa`, dll.) datang dari DB sekaligus di-hardcode di UI: simpan kunci (`kind`) dan terjemahkan di UI, atau seed per bahasa?
5. **Pesan galat server** (validasi, `message`, `errors`, `reason`, `reference`, toast): bilingual di backend (Accept-Language) atau frontend memetakan kode?
6. **Pencocokan kantong↔kebutuhan lewat nama** (`p.name === need.name`): tambahkan `need_id` di pocket sebagai bagian perombakan?
7. **Komponen `Trans` untuk kalimat dengan tautan/`<br/>`/`<b>`** (AuthPages 16,96; LoginPage 36,64; CatatSheet 89): setuju memakai `<Trans>`?
8. **Plural**: `kebutuhan/tabungan/token/tagihan/detik/hari` → gunakan `_one/_other` i18next.
9. **Nama berkas**: ganti nama komponen dan berkas (Beranda→Home, JatahPage→AllotmentPage, KantongPage→PocketsPage/PocketGroupPage, KebutuhanPage→NeedsPage, KebutuhanDetailPage→NeedDetailPage, LaporanPage→ReportPage, LaporanRincianPage→ReportDetailPage, Riwayat*→History*, Tabungan*→Savings*, Tagihan*→Bills*, TutupBulan*→CloseMonth*, Notifikasi*→Notification*, Susulan→Backfill/LateEntry, Selisih→Variance, Saldo→Balance). Konfirmasi istilah Inggris: jatah (allotment/budget), kantong (pocket), tekor (deficit/overdraft), kembalian (change/leftover), susulan (backdated), pecahan (sub-pocket?), butir (item/line), kebutuhan (need).
10. **Strategi tes**: bungkus `renderApp` dengan i18n (locale `en`), dan tetapkan locale uji; apakah tes tetap mencari teks atau beralih ke role/testid?
11. **KeyboardMock**: tetap Inggris, tidak diterjemahkan?
12. **Karakter khusus**: `×`, `·`, `→`, `—`, `…` hard-coded; tetap atau dipindah ke kunci?
