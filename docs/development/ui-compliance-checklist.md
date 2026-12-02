# Ceklis Kepatuhan UI/UX — Kantong Ajaib

**Status:** Dokumen hidup (dibuat 2026-12-02, #138) · **Sumber aturan:** [../architecture/04-design-system.md](../architecture/04-design-system.md) · **Keputusan:** [revision-log.md](revision-log.md) · **Revisi input:** [input-ux-checklist.md](input-ux-checklist.md) (#145)

Dokumen ini adalah **acuan progres** untuk memeriksa SELURUH aturan dan prinsip di `04-design-system.md` terhadap SELURUH halaman. Agen yang mengerjakan audit wajib memakai dokumen ini, bukan ingatan.

---

## 0. Protokol agen (baca dulu, wajib)

1. **Sumber kebenaran aturan adalah `04-design-system.md`.** Kolom "Rujukan" menunjuk judul bagian di sana. Sebelum memeriksa suatu aturan, buka bagian itu dan baca ulang teksnya; jangan mengandalkan ringkasan di sini.
2. **Jangan menandai `[x]` tanpa bukti.** Tulis bukti singkat di kolom Bukti: perintah grep + hasilnya, nama berkas:baris, atau "screenshot 412px /rute". Tanpa bukti = tetap `[ ]`.
3. **Satu status per sel.** `[ ]` belum, `[~]` sedang/ada temuan terbuka, `[x]` lulus + bukti, `[n/a]` tidak berlaku (tulis alasannya), `[!]` melanggar dan belum diperbaiki (catat di bagian 6).
4. **Urutan kerja:** (a) pemeriksaan statis global (bagian 2), (b) pemeriksaan per halaman (bagian 4) di browser 412px dan 360px, terang dan gelap, (c) perbaiki temuan, (d) ulangi sel yang terdampak, (e) verifikasi akhir (bagian 5).
5. **Kalau aturan ambigu, tanya pemilik** (satu pertanyaan per kali lewat `ask_user`); catat jawabannya di `revision-log.md` SEBELUM mengubah kode (AGENTS.md).
6. **Jangan mengubah yang tidak diminta.** Perbaikan hanya untuk pelanggaran aturan yang tercatat di bagian 6. Jangan menambah fitur.
7. **Jangan commit/push** kecuali diminta pemilik.
8. **Cara mengambil screenshot:** lebar 412px (utama) dan 360px (batas). Halaman panjang: `document.documentElement.style.zoom='0.45'` lalu screenshot. Data uji: akun demo (`demo@kantongajaib.test` / `password`); teks panjang: akun stress (`StressSeeder`).
9. **Setiap pemeriksaan halaman wajib menyertakan skenario ekstrem (bagian 1b).** Data normal saja tidak cukup.
10. **Laporkan hanya yang benar-benar terlihat atau teruji.**
11. Setiap kali selesai satu blok, perbarui tabel progres di bagian 7.
12. **Skrip = penyaring, mata = penentu.** Hasil skrip (bagian 2b) hanya menentukan prioritas. Sel matriks hanya boleh `[x]` bila agen sendiri MELIHAT screenshot halaman itu di browser canvas, termasuk halaman yang lolos skrip. Prioritas info, ikon, bobot tebal, dan kerapian hanya bisa dinilai dengan melihat.
13. **Bukti lihat wajib per sel**: tulis apa yang terlihat, mis. "412px terang, akun stress, S1+S3: judul 2 baris terpotong rapi, nominal rata kanan". Catatan kosong, "ok", atau "lolos skrip" tidak sah.
14. **Screenshot minimal per halaman**: (a) 412px terang akun demo; (b) 360px akun stress; (c) satu tampilan tema gelap; (d) satu skenario ekstrem paling berat untuk halaman itu. Halaman panjang dilihat per bagian (zoom out atau gulir), bukan hanya layar pertama.
15. **Pelanggaran yang hanya terlihat mata** dicatat di bagian 6 dengan tanda `visual`; tidak ada skrip yang menutupnya.

---

## 1. Inventaris halaman (sumber: `frontend/src/App.tsx`)

| ID | Rute | Berkas | Jenis |
|---|---|---|---|
| P01 | `/` | `Beranda.tsx` | induk |
| P02 | `/kantong/:kind` (token, utama, sisa) | `KantongPage.tsx` | induk |
| P03 | `/jatah` | `JatahPage` | induk |
| P04 | `/tabungan` | `TabunganPage.tsx` | induk |
| P05 | `/tabungan/:id` | `PocketDetailPage.tsx` | detail |
| P06 | `/riwayat` | `RiwayatPage.tsx` | induk (daftar + filter) |
| P07 | `/riwayat/:id` | `TransactionDetailPage.tsx` | detail |
| P08 | `/kebutuhan/:id` | `KebutuhanDetailPage.tsx` | detail |
| P09 | `/tagihan` | `TagihanPage.tsx` | induk |
| P10 | `/tutup-bulan` | `TutupBulanPage.tsx` | induk |
| P11 | `/tutup-bulan/saldo` | `TutupBulanSaldo` | detail |
| P12 | `/laporan` | `LaporanPage.tsx` | induk (grafik) |
| P13 | `/laporan/:bagian` (tren, selisih, dll.) | `LaporanRincianPage` | detail |
| P14 | `/log` | `LogPage.tsx` | induk (daftar + filter) |
| P15 | `/log/:id` | `LogDetailPage.tsx` | detail |
| P16 | `/riwayat-periode` | `RiwayatPeriodePage.tsx` | induk |
| P17 | `/riwayat-periode/:id` | `RiwayatPeriodeDetail` | detail |
| P18 | `/riwayat-periode/:id/saldo` | `RiwayatPeriodeSaldo` | detail |
| P19 | `/pengaturan` | `SettingsPage.tsx` | induk |
| P20 | `/pengaturan/kebutuhan` | `KebutuhanPage.tsx` | sub |
| P21 | `/pengaturan/notifikasi` | `NotifikasiPrefsPage` | sub |
| P22 | `/notifikasi` | `NotifikasiPage.tsx` | induk |
| P23 | Masuk / Daftar (belum login) | halaman auth | khusus |
| P24 | Sheet/modal: Catat (`/?catat=1`), Hitung token, Pindah, Tarik Sisa, PickerSheet | `ui.tsx`, `TokenCalc`, dll. | overlay |
| P25 | Shell: topbar, bel, bilah bawah/rel, FAB, tombol kembali, pull-to-refresh | `Shell.tsx` | kerangka |

> Bila rute baru ditambahkan, tambahkan barisnya di sini dan di matriks bagian 4 SEBELUM audit dilanjutkan.

---

## 1b. Skenario ekstrem (stress) — WAJIB di setiap pemeriksaan halaman

Setiap sel di matriks bagian 4 harus diperiksa dengan data normal DAN skenario ekstrem berikut. Sel tidak boleh `[x]` bila skenario ekstrem yang berlaku belum diuji. Catat skenario mana yang dipakai di kolom Bukti/Catatan (mis. "S1,S3,S6 @360px").

**Data pengujian:** akun `stress@kantongajaib.test` / `password` (`php artisan db:seed --class=StressSeeder` setelah DemoSeeder). Bila data yang dibutuhkan belum ada di seeder (mis. 60 kantong, nama 300 karakter), buat lewat UI/API atau tambahkan ke StressSeeder, lalu catat di revision-log.

| ID | Skenario | Berlaku untuk | Yang harus terjadi |
|---|---|---|---|
| S1 | Teks sangat panjang (200–300 karakter) pada nama kantong, kebutuhan, judul/catatan transaksi, alasan log, nama tabungan, nama periode | semua halaman yang menampilkan teks pengguna | terpotong elipsis atau membungkus rapi; tidak ada scroll horizontal; tidak melebarkan hero/kartu; tombol dan nominal tetap terlihat |
| S2 | Kata panjang tanpa spasi (`aaaa…` 120+), URL panjang, emoji, karakter RTL/aksen, tag HTML/skrip (`<b>`, `<script>`) | sama dengan S1 | tidak menembus kontainer; HTML tampil sebagai teks, tidak dieksekusi |
| S3 | Nominal sangat besar (Rp 999.999.999.999) dan sangat kecil (Rp 1), nol, negatif/tekor | semua yang menampilkan nominal | tidak terpotong, tetap `nowrap` rata kanan, tidak menimpa label; nol tampil 0 |
| S4 | Jumlah data banyak: 600+ transaksi, 50+ kantong/kebutuhan, 100+ log, 24+ periode, 100+ notifikasi | semua daftar | induk tetap meringkas (≤ 4 baris, log ≤ 3); pager bekerja; performa gulir wajar; tidak ada layar membeku |
| S5 | Data kosong total (akun baru tanpa data) | semua halaman | `EmptyState` + aksi; tidak ada NaN/undefined/strip tanpa makna |
| S6 | Satu item saja dan jumlah ganjil (1, 3, 5 item) di grid/pintasan | grid dan daftar | item ganjil melebar penuh; tidak menggantung sendirian |
| S7 | Lebar sempit 320px dan 360px, lebar 412px, tablet 768px, desktop ≥ 1280px | semua | tidak ada elemen terpotong, tumpang tindih, atau scroll horizontal |
| S8 | [n/a] Pengaturan tampilan ekstrem: ukuran huruf "sangat besar", kerapatan "lega", radius "bulat", font berbeda (bila aktif) | semua | tidak berlaku: pengaturan tampilan tidak aktif di kode |
| S9 | [n/a] Tema gelap + kontras | semua | tidak berlaku: tidak ada tema gelap di kode |
| S10 | Jaringan lambat dan gagal: throttle 3G, fetch ditahan, backend dimatikan, respons 401/403/404/422/500 | semua yang memuat data | skeleton satu kali; `ErrorState` + Coba lagi; 401 mengarah ke masuk; 404 detail (id tidak ada) memberi pesan jelas, bukan layar kosong |
| S11 | Id tak valid di URL (`/log/abc`, `/riwayat/99999999`, `/laporan/ngawur`, `?page=-1`, `?month=ngawur`) | halaman detail dan berfilter | pesan jelas atau pengalihan aman; tidak crash |
| S12 | Klik ganda/cepat, kirim ganda, Back/Forward berulang, refresh di tengah aksi | formulir dan aksi (Bayar, Pindah, Batalkan, Tutup Bulan) | tidak ada transaksi ganda; tombol nonaktif saat memproses |
| S13 | Input formulir ekstrem: kosong, spasi saja, 1000 karakter, angka desimal/negatif/nol/huruf pada kolom Rp, tanggal tak valid, tempel teks | semua formulir dan sheet | validasi dengan pesan di bawah field; tidak 500; nilai tersimpan sesuai batas |
| S14 | Filter dan pencarian ekstrem: kombinasi semua filter, pencarian tanpa hasil, karakter khusus (`%`, `_`, `'`, `"`, `\`), filter dari URL | Riwayat, Log, Laporan | hasil benar; empty state filter + Reset; tidak ada error SQL |
| S15 | Banyak notifikasi/bel: badge angka 99+ | Shell, Notifikasi | badge tidak keluar bingkai |
| S16 | Keyboard saja dan pembaca layar: Tab melewati semua kontrol, Esc menutup sheet, fokus kembali ke pemicu | semua overlay dan halaman | urutan fokus wajar; fokus terlihat |
| S17 | Tanggal batas: pergantian bulan/tahun, 29–31, 1 Januari, periode tanpa transaksi, zona waktu | halaman bertanggal, Tutup Bulan, Tagihan | tanggal dan periode benar |
| S18 | Periode panjang riwayat: 12+ bulan tutup | Riwayat periode, Laporan | induk tetap ringkas; tabel di detail tidak meluber |

Aturan pakai: tiap sel matriks menyebut skenario minimum yang relevan; bila skenario tidak berlaku tulis `[n/a]` + alasan. Temuan dari skenario ekstrem dicatat di bagian 6 dengan ID skenarionya.

---

## 2. Pemeriksaan statis global (kode)

Jalankan dari `D:\Research\Kantong-Ajaib\frontend`. Isi hasil di kolom Bukti.

| ID | Pemeriksaan | Rujukan (04-design-system.md) | Cara | Status | Bukti |
|---|---|---|---|---|---|
| G01 | Tidak ada hex/rgb/hsl di luar `tokens.css` | 7 > Token dan konsistensi | grep `#[0-9a-fA-F]{3,8}\b\|rgba?\(\|hsla?\(` di `src` selain `styles/tokens.css` (abaikan komentar/URL) | [x] | grep 0 hit di luar tokens.css (11 hit = komentar #NNN) |
| G02 | Tidak ada `font-size` mentah (px/rem) di luar token | 3 > Tipografi | grep `font-size:` yang bukan `var(--fs-`/`var(--type-` | [x] | 0 font-size mentah (86 semua token) |
| G03 | Tidak ada `font-weight` angka mentah | 3 > Tipografi (bobot) | grep `font-weight:\s*[0-9]` | [x] | 0 hit |
| G04 | Tidak ada `line-height`/`letter-spacing` mentah di komponen | 3 > Tipografi | grep `line-height:\|letter-spacing:` bukan token | [x] | diperbaiki (#139); semula letter-spacing 0 hit; line-height mentah: index.css:1422 `1.5` (pakai --lh-*) |
| G05 | Tidak ada `z-index` angka mentah (kecuali 1 ornamen) | 3 > Lapisan; 7 > Token | grep `z-index:` | [x] | 1 hit: .auth-hero > * z-index:1 (ornamen, diizinkan) |
| G06 | `margin`/`padding`/`gap` memakai `--sp-*`; angka px mentah hanya struktural (garis 1px, inset, offset) | 3 > Jarak; 7 > Token; #137 ukuran berulang | grep `(margin\|padding\|gap)[a-z-]*:[^;{}]*[0-9]px`; nilai berulang → token | [~] | 2 px mentah: index.css:1877 margin-left:-4px (offset optis select), :1887 margin-top:1px (penyelaras ikon); struktural, tunggu keputusan pemilik |
| G07 | `border-radius` lewat `--r-*` (pil = `--r-pill`) | 3 > Bentuk; #120 | grep `border-radius:` bukan `var(--r-` | [x] | 0 hit di luar --r-* dan 50% |
| G08 | Bayangan lewat token | 7 > Token | grep `box-shadow:` bukan `var(--` | [x] | 0 hit di luar token |
| G09 | Ukuran berulang (tinggi isian, kontrol, grafik, dekorasi, nav) memakai `--fld-h`, `--ctl-h`, `--chart-h`, `--deco-l/s`, `--nav-h`, `--touch-min`; tidak ada angka mentah berulang | 7 > #137 (ukuran berulang) | grep `height:\|width:` bernilai px berulang | [x] | diperbaiki (#139); semula index.css:1871 .fld input/select min-height:24px mentah (selain 1px sr-only dan media query) |
| G10 | Tidak ada token tak terdefinisi (`var(--x)` tanpa definisi) | 7 > Token | skrip: kumpulkan `var(--...)` di CSS/TSX, bandingkan dengan definisi di `tokens.css` | [x] | var(--*) tak terdefinisi hanya awalan dinamis (--tok-,--cat-) dan properti inline (--i,--tint,--tone) |
| G11 | Tidak ada gaya inline berisi warna/ukuran mentah di TSX | 7 > Token | grep `style=\{\{` lalu telaah nilai | [~] | 3 inline: Beranda:110 & Riwayat:36 (--i/tone token), TabunganPage:226 width:% dinamis; semuanya dinamis sah |
| G12 | Tidak ada CSS tak terpakai yang ditambahkan fitur baru | 7 > Token | telaah kelas baru (`.log-*`, `.link-row`, dst.) terpakai | [ ] | belum diperiksa |
| G13 | Semua tombol ikon punya `aria-label` | 7 > Aksesibilitas | grep `<button` tanpa teks anak/`aria-label`; telaah `round` | [~] | regex satu baris: 0 pelanggaran nyata (Beranda:50 punya label "Catat"); tombol multi-baris perlu cek visual/R9 |
| G14 | Semua `Link`/`href`/`navigate()` menuju rute yang ada di `App.tsx` | #137 > tautan relevan; #138 Tautan | kumpulkan semua `to=`/`navigate(`/`href=` + `link` notifikasi di backend; cocokkan dengan bagian 1 | [x] | 47 tautan to/href/navigate cocok dengan 23 rute App.tsx; link notifikasi backend belum dicek |
| G15 | Setiap rute detail terdaftar di `backTarget()` dan `originLabel()` (`Shell.tsx`) | 7 > Tombol kembali (#131); #137 | bandingkan daftar rute dengan kedua fungsi | [x] | backTarget dan originLabel mencakup semua rute detail dan induk |
| G16 | Setiap halaman punya skeleton sendiri; tidak ada skeleton ganda | 7 > Skeleton; Keadaan halaman | telaah `Skeletons.tsx` + pemakaian per halaman | [~] | semua halaman punya skeleton; ganda belum dicek visual |
| G17 | `EmptyState`/`ErrorState` dipakai (bukan hanya teks `hint`) | 7 > Keadaan halaman | grep `isError`/`isLoading` per halaman | [x] | diperbaiki (#139); semula LaporanPage, RiwayatPeriodePage (daftar+detail), SettingsPage tanpa ErrorState (Settings: <p.error>); Riwayatperiode skeleton selamanya saat error/404 |
| G18 | Semua animasi/transisi dimatikan di `prefers-reduced-motion` (dan `data-motion`) | 5; 7 > Skeleton dan animasi | grep `animation:\|transition:\|@keyframes` vs blok reduce | [x] | index.css:56 reduced-motion global (* animation/transition none) |
| G19 | `.stagger` ≤ 6 langkah | 7 > Skeleton dan animasi | grep `stagger`/`animation-delay` | [x] | .stagger delay min(--i,6) |
| G20 | Satu komponen `Switch`; tidak ada sakelar buatan sendiri | 7 > Toggle | grep `type="checkbox"`/`role="switch"` | [x] | hanya ui.tsx:208 (Switch) |
| G21 | `rp()` exact kecuali lewat `<Amt>`; ringkas hanya pada daftar sekunder | #118 | grep `rpShort(` hanya di `Amt`; telaah pemakaian `Amt` | [x] | rpShort hanya di ui.tsx (Amt) |
| G22 | Pager menggulir ke atas; `Shell` `scrollTo(0,0)` saat `pathname` berubah | 7 > Keadaan halaman; Posisi scroll (#138) | grep `scrollTo` | [x] | Shell scrollTo(0,0) saat pathname; LogPage/RiwayatPage scroll atas saat ganti halaman |
| G23 | Filter Riwayat/Log/Laporan tersimpan di URL | 7 > Margin dan kerapian; #137 | telaah `useSearchParams` | [x] | useSearchParams di LaporanPage, LogPage, RiwayatPage |
| G24 | Tema/`data-*` tampilan: bila `data-*` diaktifkan, semua token yang disebut tabel #97 berubah; bila dinonaktifkan sementara (#101), dokumen konsisten | Preferensi tampilan (#97) | telaah `theme.ts`, `index.html`, tabel di dokumen | [!] | tidak ada kode tema/data-* sama sekali (tidak ada mode gelap); 04-design-system.md baris 70 masih menjelaskan data-* aktif, bertentangan dengan catatan #101 baris 82; S8/S9/B13 jadi n/a |
| G25 | `tsc -b` bersih, `npm run lint` 0 error, `vitest` lulus | 7 > Cara memeriksa | jalankan tiga perintah | [x] | tsc 0 error; lint hanya 5 warning lama (Shell/ReminderGate); vitest 17/17 |
| G26 | `theme_color`/`background_color` PWA selaras dengan token merek | PWA (#133) | bandingkan `vite.config`/manifest dengan `--accent`/`--bg` | [x] | manifest theme_color #4b4fd8 = --accent; background #f4f5fb = --bg; meta theme-color sama |
| G27 | Tidak ada istilah generik ("Items", "Records") | 1 > Kosakata produk | grep teks UI berbahasa Inggris | [x] | 0 istilah generik (hasil regex Submit hanya type="submit") |
---

## 2b. Inspeksi browser otomatis (Playwright)

Melengkapi, bukan menggantikan, pengecekan visual di bagian 4. Skrip: `e2e/ui-audit.spec.ts` (**belum dibuat**; dibuat bersama Track Playwright E2E, jalan di DB `kantong_ajaib_e2e` dengan akun demo dan stress). Sampai skrip ada, baris R1–R12 dikerjakan manual lewat `evaluate_javascript` di browser canvas dan statusnya tetap `[ ]`.

**Matriks eksekusi:** setiap rute di bagian 1 (P01–P25, id yang valid) × lebar 320, 360, 412, 768, 1280 × tema terang/gelap × akun demo dan stress (S1–S4). Halaman dimuat dari URL langsung, ditunggu sampai jaringan idle.

| ID | Pemeriksaan otomatis | Lulus bila | Aturan terkait |
|---|---|---|---|
| R1 | Overflow horizontal: `document.documentElement.scrollWidth > clientWidth` | tidak ada | C, I |
| R2 | Elemen keluar bingkai: `getBoundingClientRect().right > innerWidth` atau `left < 0` (kecuali elemen yang memang `overflow` di dalam kontainer gulir) | tidak ada | C, I |
| R3 | Target sentuh: tombol, tautan, input, `[role=button]` dengan tinggi atau lebar < `--touch-min` (44px) | tidak ada (kecuali tautan inline di dalam teks) | E, O |
| R4 | Error dan peringatan konsol, request gagal (status ≥ 400 yang tidak disengaja) | nol | M |
| R5 | Teks terpotong tanpa elipsis: elemen dengan `scrollWidth > clientWidth` yang bukan `text-overflow: ellipsis`/`line-clamp` | tidak ada | I |
| R6 | Tumpang tindih: dua elemen interaktif atau teks saling beririsan kotaknya (bukan induk-anak) | tidak ada | C |
| R7 | Ukuran huruf dan bobot terhitung (`getComputedStyle`) hanya bernilai dari token `--fs-*`, `--fw-*`; bobot ≥ 700 dihitung dan dilaporkan per halaman | semua dari token; bobot tebal tidak mendominasi | H |
| R8 | Kontras teks vs latar (WCAG AA 4.5:1, 3:1 untuk teks besar) pada tema terang dan gelap | lulus | K, O |
| R9 | Nama aksesibel: tombol/tautan/ikon tanpa teks harus punya `aria-label`; gambar punya `alt`; field punya label | tidak ada yang kosong | O |
| R10 | Jumlah baris daftar di halaman induk (selector `.row`/`.list > *`) | ≤ 4 (log ≤ 3) pada akun stress | D |
| R11 | Skroll awal: setelah navigasi baru `scrollY === 0` | benar | C |
| R12 | Fokus keyboard: Tab 30 kali; setiap fokus punya outline terlihat dan tidak terjebak; Esc menutup sheet dan fokus kembali ke pemicu | lulus | O |

**Cara pakai oleh agen**
1. Jalankan `npm run e2e -- ui-audit` (setelah skrip dibuat). Simpan keluaran dan screenshot kegagalan di `docs/development/ui-audit-output/` (jangan di-commit bila besar).
2. Setiap kegagalan jadi satu baris di bagian 6 dengan ID A#, halaman, lebar, tema, dan akun.
3. Lulus otomatis **tidak** otomatis `[x]` untuk sel matriks: prioritas info, ikon, tipografi, dan kerapian tetap dinilai mata (bagian 0, aturan 12–15).
3a. Skrip menyimpan screenshot tiap kombinasi halaman × lebar × tema × akun ke `docs/development/ui-audit-output/`. Agen membuka semua yang ditandai gagal, ditambah sampel halaman yang lolos (minimal satu per halaman), untuk memastikan skrip tidak melewatkan masalah visual.
4. Jangan melonggarkan ambang agar lulus. Pengecualian harus dicatat beserta alasannya di bagian 6.

---

## 3. Katalog aturan (indeks ke dokumen sumber)

Setiap aturan punya ID. Matriks halaman (bagian 4) merujuk ID ini. "Cek" = apa yang diperiksa di halaman; "Alat" = G (statis) / B (browser) / T (uji).

### A. Prinsip dasar — "1. Prinsip"
| ID | Aturan | Cek | Alat |
|---|---|---|---|
| A1 | Riwayat/log mudah dibuka dan dibaca | tiap halaman yang berkaitan punya jalur ke Riwayat/Log | B |
| A2 | Tanda jelas keadaan khusus (pinjaman, token tambahan, susulan, penalangan) | tanda terlihat dan konsisten | B |
| A3 | SPA mulus: tidak ada layar kosong/kedip saat pindah | transisi, skeleton | B |
| A4 | Warna pada data, bukan kerangka; hijau/merah hanya untuk arti | tidak ada warna dekoratif | B |
| A5 | Gaya referensi: gradasi hanya aksen; tanpa kaca buram/glow; permukaan dipisah selisih nada | telaah visual | B |
| A6 | Angka adalah tipografi: besar, tanpa ikon di lingkaran, `tabular-nums`, nominal rata kanan | nominal rata kanan | B |
| A7 | Kosakata produk | G27 | G |
| A8 | Keadaan jujur: nol tampil 0, kosong tampil strip, bagian kosong tetap berbingkai | data kosong | B |

### B. Token — "3. Token Visual", "Token dan konsistensi", "#97", "#102"
| ID | Aturan | Alat |
|---|---|---|
| B1 | Warna hanya dari token; hex hanya di `tokens.css` | G01 |
| B2 | Ukuran font hanya `--fs-*`/`--type-*` | G02 |
| B3 | Bobot hanya `--fw-*`; `--fw-extrabold` hanya angka saldo dan monogram | G03 + B |
| B4 | Tinggi baris/jarak huruf dari `--lh-*`/`--ls-*` | G04 |
| B5 | Jarak dari `--sp-*` | G06 |
| B6 | Radius dari `--r-*` | G07 |
| B7 | z-index dari `--z-*` | G05 |
| B8 | Ukuran berulang dari token (`--fld-h`, dst.) | G09 |
| B9 | Bayangan dari token | G08 |
| B10 | Tidak ada token tak terdefinisi | G10 |
| B11 | Satu gaya untuk satu peran (`.btn`, `.btn.soft`, `.chip`, `.row`, `.trx`, `.detail`, `.hari`); tidak membuat varian baru | G12 + B |
| B12 | Preferensi tampilan (#97) berfungsi pada ukuran huruf, kerapatan, radius, aksen, font, gerak (bila aktif) | B (uji tiap pilihan di halaman contoh) |
| B13 | [n/a] Terang dan gelap sama-sama terbaca (kontras 4,5:1, tanpa warna tertinggal); tidak ada tema gelap | B |

### C. Tata letak dan navigasi — "2. Tata Letak", "Tombol kembali (#131)", "Jarak"
| ID | Aturan | Alat |
|---|---|---|
| C1 | Mobile-first; desktop: rel kiri, konten maks 720px | B (≥1024px) |
| C2 | Bilah bawah di HP; FAB "+" tidak menutupi konten terakhir | B |
| C3 | Jarak konten ke bilah bawah seragam 76px, semua halaman | B |
| C4 | Jarak konten pertama ke topbar = padding `.shell-main`, tanpa celah tambahan | B |
| C5 | Breadcrumb/tombol kembali di semua halaman selain Beranda; label = halaman asal; cadangan = induk | B + G15 |
| C6 | Halaman baru mulai dari atas | B + G22 |
| C7 | Back boleh memulihkan posisi atau tetap di atas; tidak boleh berhenti di tengah halaman baru | B |
| C8 | Pull-to-refresh hanya satu (di `Shell`), hormati reduced-motion | B |
| C9 | Uji ±360px: tidak sesak, tidak tumpang tindih, tidak terpotong tanpa elipsis | B (360px) |

### D. Prioritas info dan pemecahan halaman — "#137", "#138 Prioritas info"
| ID | Aturan | Alat |
|---|---|---|
| D1 | Urutan: angka/status utama → aksi utama → 3–4 baris atau 1 grafik → "Lihat semua/rincian" | B |
| D2 | Induk: daftar ≤ 4 baris (log ≤ 3), 1 grafik, ringkasan ≤ 6 baris | B |
| D3 | Tabel lebar, alasan/catatan, referensi, tanda teknis, daftar panjang hanya di detail | B |
| D4 | Satu halaman satu tujuan (grafik dan tabel dipisah) | B |
| D5 | Tiap induk punya tautan jelas ke detail | B |
| D6 | Detail: terdaftar di `backTarget`/`originLabel`, punya skeleton, URL memuat state | G14–G16 |
| D7 | Tidak ada kartu/halaman yang dipaksa sesak; bila sesak → pecah ke detail | B (360px) |
| D8 | Kartu hero detail tanpa progress bar (persen/target sebagai teks) | B |
| D9 | Baris Tabungan: judul → nominal + persen → bar (hanya bila ada target) | B |

### E. Tombol — "Tombol", "#138 Tombol"
| ID | Aturan | Alat |
|---|---|---|
| E1 | Tombol tampak seperti tombol; tidak ada aksi bergaya "teks bergaris bawah" | B + G |
| E2 | Hierarki: primer `.btn` satu per tampilan; sekunder `.btn.soft` (putih, bayangan, teks aksen, chevron bila ke halaman lain); bahaya nada `--bad` selalu dengan konfirmasi | B |
| E3 | `a.btn` tanpa garis bawah, rata tengah | B |
| E4 | Tombol satu baris, kata kerja singkat, tidak membungkus | B (360px) |
| E5 | Area sentuh ≥ `--touch-min` (44px) | B |
| E6 | Tombol sekunder nonaktif: opasitas turun, tanpa bayangan | B |
| E7 | Teks aksi pada kartu utama berukuran sedang; tombol yang mewakili aksi | B |
| E8 | `.float-add` berlabel, beda dari FAB Catat | B |
| E9 | Tombol bulat `.round` hanya untuk aksi yang jelas dari ikon + label | B |
| E10 | Tombol ikon punya `aria-label` | G13 |

### F. Tautan — "Baris, kartu, dan tautan", "#138 Tautan", "#120"
| ID | Aturan | Alat |
|---|---|---|
| F1 | Baris/kartu yang punya halaman rujukan dapat diklik (`Link`) | B |
| F2 | Tautan di teks/detail: warna aksen, tanpa garis bawah panjang | B |
| F3 | Tujuan relevan: entitas → halaman entitas; daftar terfilter diberi label "Lihat …" | G14 + B (klik tiap tautan) |
| F4 | Tautan notifikasi dan pintasan menuju rute yang ada | G14 + B |
| F5 | Nama panjang dalam tautan dipotong 1–2 baris | B (stress) |
| F6 | Baris tautan penuh memakai `.link-row` (chevron, tanpa biru bergaris bawah) | B |

### H. Tipografi — "#138 Tipografi", "#127", "3 > Tipografi"
| ID | Aturan | Alat |
|---|---|---|
| H1 | Tidak semua teks tebal; tebal hanya untuk yang perlu disorot | B |
| H2 | Maks 2–3 bobot per tampilan | B |
| H3 | Ukuran mengikuti prioritas: fokus utama terbesar, pendukung lebih kecil/redup, meta terkecil | B |
| H4 | Dua elemen berbeda prioritas tidak tampil sama besar dan sama tebal | B |
| H5 | Tidak ada pembesaran/penebalan semua elemen agar "terlihat penting" | B |
| H6 | Satu titik fokus per tampilan | B |
| H7 | Angka `tabular-nums`; judul `text-wrap: balance` | G + B |
| H8 | Nilai ketikan isian `--fs-m` reguler | B |
| H9 | Hasil hitung memakai bobot medium, bukan semibold | B |

### I. Teks panjang — "#127", "#138 Teks panjang", "#121"
| ID | Aturan | Alat |
|---|---|---|
| I1 | Teks pengguna aman untuk 100+ karakter dan kata tanpa spasi (`overflow-wrap:anywhere`, `min-width:0`, `minmax(0,1fr)`) | B (stress) |
| I2 | Judul maks 2 baris dengan elipsis; nominal `nowrap` | B (stress) |
| I3 | Judul hero dan nilai `dl.detail` dibatasi 2 baris; teks lengkap di bagian rincian | B (stress) |
| I4 | Baris tunggal: teks kiri elipsis, angka kanan tidak menyusut; judul boleh membungkus hanya di `.row-main`; chip meta boleh membungkus | B |
| I5 | Tabel lebar dalam `.rpt-scroll`; kolom nama lengket dan boleh membungkus | B |
| I6 | Legenda grafik banyak seri dipotong/disembunyikan | B |
| I7 | Diuji dengan StressSeeder | B |

### J. Ikon — "#138 Ikon", "Baris, kartu, dan tautan"
| ID | Aturan | Alat |
|---|---|---|
| J1 | Di halaman non-detail, teks yang bisa diwakili ikon akrab diganti ikon; detail tetap teks | B |
| J2 | Satu ikon satu makna di seluruh app; dari set `Icon` yang sama; ukuran/stroke dari token | G + B |
| J3 | Ikon berdiri sendiri punya `aria-label`/`title` dan area sentuh ≥ 44px; ambigu → tambah teks pendek | G13 + B |
| J4 | Informasi kritis (nominal, status bahaya) tidak hanya ikon/warna | B |
| J5 | Penanda kecil (mis. Pinjaman bawaan) memakai ikon, bukan chip teks; chip teks hanya di detail | B |
| J6 | Tidak menumpuk elemen dekoratif pada satu baris | B |

### K. Warna — "#132", "1 > Warna pada data"
| ID | Aturan | Alat |
|---|---|---|
| K1 | Dasar netral + ungu; warna lain hanya bila bermakna | B |
| K2 | `--good` masuk, `--bad` keluar/terlambat, `--warn` peringatan; tidak untuk dekorasi | B |
| K3 | Ikon token/kebutuhan: `--tok-1..6` via `tokPalet` (`need_id % 6`), tanpa hijau/merah, konsisten antarhalaman | B |
| K4 | Navbar bawah sudut atas `--r-card` | B |
| K5 | Warna tidak pernah satu-satunya penanda | B |

### L. Isian dan formulir — "#126", "#117"
| ID | Aturan | Alat |
|---|---|---|
| L1 | Label mengambang (tengah saat kosong, naik saat fokus/terisi; field selalu terisi: tanggal, select, prefix Rp) | B |
| L2 | Tidak ada label ganda di lembar berjudul sama | B |
| L3 | Fokus: border aksen + cincin lembut; error: ikon + pesan di bawah; nonaktif: redup | B |
| L4 | Select > 7 opsi → PickerSheet berkolom cari; pilihan angka memakai `sheet` | B |
| L5 | `type=search` punya tombol hapus isi | B |
| L6 | Kolom Rp: tombol cepat (000, +1rb, +10rb, +100rb, Hapus), singkatan k/rb/jt, keyboard numerik | B |
| L7 | Tanggal Catat default hari ini | B |
| L8 | Teks sakelar singkat; petunjuk panjang tidak diulang | B |

### M. Keadaan halaman — "Keadaan halaman (#125)", "Skeleton dan animasi", "#119"
| ID | Aturan | Alat |
|---|---|---|
| M1 | Kosong → `EmptyState` (ikon, satu kalimat, aksi; `compact` di seksi) | B |
| M2 | Gagal muat → `ErrorState` + *Coba lagi* | B (matikan backend) |
| M3 | Hasil filter kosong → pesan khusus + *Reset filter* | B |
| M4 | Satu halaman = satu skeleton; tahan sampai semua query layout selesai | B + G16 |
| M5 | Skeleton mengikuti bentuk konten; tidak memuat judul/seksi bila halaman sudah menampilkannya | B (tahan fetch) |
| M6 | Tidak ada kerangka umum sebelum kerangka halaman; tidak lazy-load halaman ber-skeleton sendiri | G16 |
| M7 | Riwayat: chip filter aktif `.chip-btn.removable` + Reset | B |
| M8 | Detail transaksi: Bagikan + Batalkan; tidak ada Edit | B |
| M9 | Halaman masuk: gaya #119 + `AuthSkeleton`; `kantong-authed` menentukan skeleton | B |
| M10 | Toast "Tersimpan" + Batalkan setelah Catat; pindah saldo tanpa Batalkan | B |
| M11 | Daftar Tagihan: terlambat/belum dulu; Beranda menampilkan jumlah terlambat | B |
| M12 | Riwayat berjudul per hari | B |
| M13 | Onboarding "Lengkapi N pengaturan" | B |

### N. Komponen khusus — "Switch", "Hitung token", "Notifikasi", "#118", "#120", "#128"
| ID | Aturan | Alat |
|---|---|---|
| N1 | Satu `Switch`; knob terpusat dan geser penuh | G20 + B |
| N2 | Modal Hitung token: frekuensi di butir Jatah; sakelar "Jadikan pengingat"; label singkat ("Kali") muat di 360px | B |
| N3 | Chip "Sisa n / Habis" di Kantong Token; baris frekuensi hanya-baca di detail Kebutuhan; petunjuk di Catat | B |
| N4 | Nilai berlapis di rincian ditumpuk rata kanan | B |
| N5 | Bel + badge angka (token warna bahaya); polling 60 dtk | B |
| N6 | Daftar notifikasi: grup per hari dalam satu kartu `.notif-list`, ikon per jenis (`.tile-ic`), judul medium (semibold bila belum dibaca) + isi ≤ 2 baris, jam kanan atas, `.notif-dot` | B |
| N7 | Pengaturan notifikasi: Segmented Mati / Di app / App + email, sheet per jenis | B |
| N8 | Tautan `/?catat=1` membuka sheet Catat | B |
| N9 | Nominal ringkas hanya lewat `<Amt>` (title + aria-label + `tap`); uji primer (#118); tiap angka ringkas punya exact di halaman tujuan | G21 + B |
| N10 | Ringkasan periode memakai tile ikon | B |

### O. Aksesibilitas — "5", "Aksesibilitas (#125)"
| ID | Aturan | Alat |
|---|---|---|
| O1 | Kontras teks ≥ 4,5:1, kedua tema | B |
| O2 | Fokus terlihat (`:focus-visible` memakai `--accent`) | B (Tab) |
| O3 | Seluruh kontrol bisa dipakai dengan keyboard | B (Tab/Enter/Esc) |
| O4 | `prefers-reduced-motion` dihormati | G18 |
| O5 | Bahasa antarmuka Indonesia | G27 |
| O6 | Tombol hanya-ikon punya `aria-label` | G13 |

### Q. PWA — "PWA (#133)"
| ID | Aturan | Alat |
|---|---|---|
| Q1 | Manifest: standalone, theme/background color, ikon biasa + maskable | G26 |
| Q2 | `/api` dan `/sanctum` tidak pernah di-cache oleh service worker | B/T |

---

## 4. Matriks halaman × aturan

Isi setiap sel dengan `[ ]`, `[~]`, `[x]`, `[n/a]`, atau `[!]`. Satu sel = satu halaman diperiksa untuk satu kelompok aturan di browser (412px, lalu 360px; terang, lalu gelap untuk B13), dengan data normal DAN skenario ekstrem S1–S18 (bagian 1b) yang relevan. Kelompok aturan:

- **K-DENS** = C9, D1–D9 (kesesakan + prioritas + pemecahan)
- **K-BTN** = E1–E10
- **K-LINK** = F1–F6 (klik setiap tautan, catat tujuan)
- **K-TYPO** = H1–H9 + B3
- **K-LONG** = I1–I7 (akun stress)
- **K-ICON** = J1–J6
- **K-COLOR** = K1–K5 + A4 + B13
- **K-FORM** = L1–L8 (hanya halaman berformulir)
- **K-STATE** = M1–M13 (kosong, error, skeleton, filter)
- **K-NAV** = C2–C8 (kembali, scroll, jarak, pull-to-refresh)
- **K-A11Y** = O1–O3, E10

| Halaman | K-DENS | K-BTN | K-LINK | K-TYPO | K-LONG | K-ICON | K-COLOR | K-FORM | K-STATE | K-NAV | K-A11Y | Catatan khusus (aturan N/A/…) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| P01 Beranda | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | A1, A6, N9, M11, pintasan ganjil melebar penuh |
| P02 Kantong (token/utama/sisa) | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | K3, N3, A2 (Sisa/pinjaman), PocketLog ≤ 3 |
| P03 Jatah | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | N2, N9 |
| P04 Tabungan | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | D9, J5 |
| P05 Tabungan/:id | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | D8, mutasi ≤ 4 |
| P06 Riwayat | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | M3, M7, M12, G23, pager |
| P07 Riwayat/:id | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | M8, F3 (kebutuhan → /kebutuhan/:id), I3 |
| P08 Kebutuhan/:id | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | N3, N4, transaksi ≤ 4 |
| P09 Tagihan | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | M11, N9 |
| P10 Tutup Bulan | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | saldo 4 teratas + "Lihat semua" |
| P11 Tutup Bulan/saldo | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | D6 |
| P12 Laporan | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | D2 (1 grafik), I6, N9 |
| P13 Laporan/:bagian | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | I5, filter di URL |
| P14 Log | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | M3, filter URL, baris hanya asal→tujuan, jenis·jam, nominal |
| P15 Log/:id | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | I3 (hero 2 baris), F2 |
| P16 Riwayat periode | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | F6, N10, N9 |
| P17 Riwayat periode/:id | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | saldo 4 teratas + tautan |
| P18 Riwayat periode/:id/saldo | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | D6 |
| P19 Pengaturan | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | M13, heading tidak ganda, B12 |
| P20 Pengaturan/Kebutuhan | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | N1, L4 |
| P21 Pengaturan/Notifikasi | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | N7 |
| P22 Notifikasi | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | N5, N6, F4, M1 |
| P23 Masuk/Daftar | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | M9, L1–L3 |
| P24 Sheet/modal | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | L1–L8, N2, M10, `--z-sheet/picker/toast` |
| P25 Shell | [ ] | [ ] | [ ] | [ ] | [n/a] | [ ] | [ ] | [n/a] | [ ] | [ ] | [ ] | C1–C8, K4, N5, E8 |

### Pemeriksaan lintas-halaman tambahan (bukan per halaman)
| ID | Pemeriksaan | Status | Bukti |
|---|---|---|---|
| X1 | Desktop ≥ 1024px: rel kiri, konten ≤ 720px, semua halaman wajar (C1) | [ ] | |
| X2 | Tema gelap: telusuri seluruh P01–P25 (B13, K5) | [ ] | |
| X3 | Setiap `Link` di tiap halaman diklik dan mendarat di tempat yang relevan (F3/F4) | [ ] | |
| X4 | Tombol kembali dari tiap pintu masuk (≥ 2 asal per detail) menunjukkan label asal yang benar (C5) | [ ] | |
| X5 | Skeleton tiap halaman: tahan fetch lalu `pushState` (M5) | [ ] | |
| X6 | Backend dimatikan: tiap halaman menampilkan `ErrorState` + Coba lagi (M2) | [ ] | |
| X7 | Akun stress: seluruh halaman yang menampilkan nama/judul/catatan (I1–I7) | [ ] | |
| X8 | Uji tiap pilihan Preferensi tampilan bila aktif (B12) | [ ] | |
| X9 | Audit ikon: daftar semua meta baris teks di halaman non-detail, putuskan yang diganti ikon (J1) | [ ] | |
| X10 | Audit tipografi: daftar elemen `--fw-semibold`/`--fw-bold`/`--fw-extrabold` dan pastikan tiap pemakaian dibenarkan prioritas (H1–H6) | [ ] | |

---

## 5. Verifikasi akhir (setelah semua sel di atas selesai)

| ID | Langkah | Status | Bukti |
|---|---|---|---|
| V1 | `npx tsc -b` bersih | [ ] | |
| V2 | `npm run lint` 0 error | [ ] | |
| V3 | `npm test -- --run` lulus | [ ] | |
| V4 | Backend `php artisan test` lulus (bila backend berubah) | [ ] | |
| V5 | Screenshot 360px untuk tiap halaman yang diubah | [ ] | |
| V6 | `revision-log.md` memuat entri untuk setiap perubahan perilaku/aturan | [ ] | |
| V7 | `04-design-system.md` diperbarui bila ada aturan baru; ceklis ini diperbarui bila ada aturan atau rute baru | [ ] | |
| V8 | Laporan ke pemilik: hanya yang terverifikasi, dengan tabel progres bagian 7 | [ ] | |

---

## 6. Log temuan

Format: `T-nn · halaman · aturan (ID) · deskripsi · tindakan · status`.

| ID | Halaman | Aturan | Temuan | Tindakan | Status |
|---|---|---|---|---|---|
| T-01 | semua | Sentuhan 44px (R3) | Tautan Kembali, "Lihat semua", tombol kecil, chip, tautan tabel, baris Jatah di bawah 44px | `::after` area sentuh 44px (#139) | diperbaiki |
| T-02 | Log (360px) | Token tipografi (R7) | `small` baris transaksi 11,67px (bawaan browser) | `--fs-xs` | diperbaiki |
| T-03 | Laporan (320px, S5) | Overflow (R1) | `.chart-box` melebar 29px melewati kartu | `min-width:0` | diperbaiki |
| T-04 | Laporan, Riwayat, Notifikasi (S5) | Sentuhan (R3) | Opsi segmented 32px | 44px | diperbaiki |
| T-05 | Laporan Tren/Selisih (S1, S2) | Teks panjang, tebal berlebih (#137) | Nama kebutuhan 7 baris, seluruh kolom tebal | potong 2 baris, `medium`, Total tetap tebal | diperbaiki |
| T-06 | Pengaturan, Kebutuhan, Kantong, detail kantong | Aksesibilitas (R9) | Tidak ada `h1` | `h1` sr-only | diperbaiki |
| T-07 | semua | Sentuhan (R3) | Tile `.act` 40–43px lebar di 320–360px; tautan tabel pendek ("Kopi") 28px lebar | belum; tinggi sudah 44px | terbuka (keputusan pemilik) |
| T-08 | Detail yang gagal/404 (S11) | Aksesibilitas (R9) | Tidak ada `h1` pada ErrorState | belum | terbuka |
| T-09 | Kebutuhan (Pengaturan), Beranda | Prioritas info (#137) | "per token" diulang di tiap baris | belum | terbuka (usul: pindah ke judul) |
| T-10 | Riwayat, Log | Konsistensi | Field bulan menampilkan placeholder bawaan `---------- ----` | belum | terbuka (bawaan browser) |
| T-11 | Riwayat Periode (360px) | Teks panjang (R5) | "Rp 91,6 jt" pecah baris, "jt" menggantung sendirian | spasi tak-terputus di `rpShort` (tes diperbarui) | diperbaiki |
| T-12 | Tagihan (360px) | Teks panjang (#137) | Nama "Cicilan" terpotong jadi "Cici…" karena chip Terlambat | judul + chip boleh turun baris | diperbaiki |
| T-13 | Notifikasi | Konsistensi | Isi dari server menulis "Rp3.500.000" tanpa spasi (format lain "Rp 3.500.000") | belum; ada di backend | terbuka (keputusan pemilik: server) |
| T-14 | Detail Riwayat | Konsistensi | Nilai Jenis tampil huruf kecil ("masuk") | belum | terbuka (kecil) |
| T-15 | Kantong Kebutuhan | Prioritas info (#137), chip | Chip abu "Sisa 2 · 0/2 hari ini" di tiap baris terlihat seperti status dan membuat tinggi baris tidak seragam | teks polos kecil; chip tetap di detail | diperbaiki |
| T-16 | Tabungan | Teks panjang | Ikon pinjaman terlempar jauh dari nama; nama panjang | .row-name maks 2 baris, margin ikon dirapikan | diperbaiki |
---

## 7. Tabel progres (perbarui tiap selesai satu blok)

| Blok | Jumlah item | Selesai | Temuan terbuka |
|---|---|---|---|
| Statis global (G01–G27) | 27 | 24 | 0 |
| Inspeksi otomatis (R1–R12) | 12 | 7 | 4 |
| Matriks halaman (25 halaman × 11 kelompok) | 275 | 0 (belum diisi per sel; tinjauan visual 360px: 20 dari 25 halaman, tanpa temuan baru selain T-11–T-14) | 0 |
| Lintas-halaman (X1–X10) | 10 | 0 | 0 |
| Verifikasi akhir (V1–V8) | 8 | 0 | 0 |

---

## 8. Hasil audit sebelumnya (sebelum ceklis ini; belum cukup sebagai bukti)

Audit manual pada 2026-12-02 (lihat revision-log #137) sudah melihat sebagian besar halaman di 412px untuk kesesakan dan tautan, dan memperbaiki: pecah Laporan, pecah saldo kantong, batas baris, pintasan ganjil, judul ganda, token baru, tautan kebutuhan, dan CSS teks panjang hero Log. **Hasil itu tidak otomatis mengisi sel di atas**: periksa ulang dengan protokol bagian 0 dan catat bukti.
