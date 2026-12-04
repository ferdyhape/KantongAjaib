# Audit H: CSS (index.css + styles/tokens.css)

Status: read-only. Dibaca penuh. Catatan: `index.css` ternyata **2164 baris**, bukan 1888 (selisih ~276 baris sudah ikut dibaca). `tokens.css` 165 baris.

## 1. Nama berbahasa Indonesia / non-Inggris

Hasil utama: CSS sudah hampir seluruhnya Inggris. Hanya segelintir nama kelas Indonesia, dan **tidak ada** id, custom property, atau keyframes berbahasa Indonesia.

| Nama | Baris (index.css) | Dipakai di TSX? |
|---|---|---|
| `.hari` (+ `.hari h3`, `.hari .btn.soft`, `.hari > .detail`, `.hari > .detail dt`, grup `.hari, .rows, .fold`) | 491, 496, 1626, 1838, 1882, 2113, 2114 | **Ya, sangat banyak (~35 pemakaian)**: `<section className="hari">` di Beranda, JatahPage, KantongPage, KebutuhanDetailPage, LaporanPage, LogDetailPage, LogList, LogPage, PeriodeSummary, dll. Artinya "day", tetapi dipakai sebagai pembungkus seksi generik. Saran: ganti nama jadi `.section` / `.block`. |
| `.ket` (+ `.ket small`) | 512, 517, 2013 | Ya: LogList.tsx:77, Riwayat.tsx:38 (`<span className="ket">`) |
| `.ket-title` | 2014 | Ya: LogList.tsx:78, Riwayat.tsx:39 |
| `.jml` | 522, 1530, 2015 | Ya: LogList.tsx:81, Riwayat.tsx:42 (`'jml masuk'`/`'jml'`) |
| `.masuk` (`.jml.masuk`) | 527 | Ya, sebagai kelas bersama `jml` (LogList.tsx:81, Riwayat.tsx:42) |
| `.arsip` (`.row.arsip .row-main/.row-end`) | 676, 677 | Ya: KebutuhanPage.tsx:136, TabunganPage.tsx:244 (`'row arsip'`) |
| `.grid-kantong` | 444 | **Tidak** (tampak yatim) |
| `.kantong`, `.kantong .nama`, `.kantong .sisa` | 450, 459, 472 | **Tidak** sebagai kelas (kata "kantong" di TSX hanya rute/teks). `.nama` dan `.sisa` juga tidak muncul sebagai kelas; `sisa` di TSX hanya properti data (`s.sisa`, `groups.sisa`, rute `/kantong/sisa`) |
| `.contoh` | 531 | **Tidak** |

Catatan tidak berbahasa Indonesia tapi perlu dicermati: `.rpt*` (singkatan "report", Inggris, tidak dirombak), `.trx` (singkatan transaction), `.fld`, `.sec-head`: Inggris/singkatan, aman. Custom property: `--tint-warm`, `--rpt-th-min/max`, `--kb-mock-h`, `--z-kb-mock` semuanya Inggris. `--tok-*` dan `--cat-*` Inggris. Satu-satunya warna bernama "warm" bukan Indonesia.

Terkait nama (bukan CSS): nilai `data-` dan `aria-` tidak berbahasa Indonesia di CSS. Namun di TSX ada variabel `tokPalet`, `palet` (bukan urusan CSS, catat untuk audit TSX).

Class yang dibangun dinamis di TSX dan **harus tetap ada** bila diganti: `skel-bar w{20..90}` (Skeletons.tsx:7), `tile-ic skel-ic sm` (:51), `skeleton skel-{h}` (:110, mis. `skel-hero`, `skel-list`, `skel-amt`...), `chip chip-{tone}` (ui.tsx:360, yaitu `chip-accent/warn/bad`). Pencarian literal mengira kelas-kelas ini yatim padahal dipakai.

## 2. Komentar berbahasa Indonesia

- `index.css`: 73 baris komentar `/* ... */`; hampir semuanya berbahasa Indonesia (±70). Contoh: "Kerangka: kolom tunggal ala app, bilah bawah dengan tombol tengah" (L51), "Petak kantong pastel, 4 kolom" (L215), "Halaman masuk" (L~400), "Lembar bawah", "Isian", "Cegah halaman melebar: kolom grid dan teks baris boleh menyusut", "Tombol sekunder di atas latar halaman harus tampak sebagai tombol", "Pemilih tanpa lembar putih...", "Peringatan terlambat di Beranda dan lencana jumlah (#143)".
- Komentar multi-baris/inline di dalam aturan (bukan hanya baris awal `/*`) menambah ±5.
- `tokens.css`: 18 komentar Indonesia, mis. "Token visual — lihat docs/architecture/04-design-system.md (#95)", "Tipografi: satu keluarga, lima ukuran utama + dua kecil", "Hierarki tipografi (#102)", "garis tipis pemisah", "hanya alat dev: mockup keyboard (?kb=1)", "tinggi keyboard Android tipikal", "Prinsip: induk ringkas, detail lengkap (#137)...", "Gerak: durasi dan easing...", "Alias keputusan #140-#145", "Pintasan (#161...)".
- Banyak komentar memuat istilah domain Indonesia (Tabungan, Jatah, Kantong, Riwayat, Fase N, Beranda, Pintasan, Laporan) dan referensi isu `#NNN`. Ikut diterjemahkan sekalian.

## 3. Teks yang di-inject CSS

**Tidak ada.** Semua `content:` bernilai `''` (`.page-title-text::before` L~590, `.switch::after`, `.btn[aria-busy]::before`, `.auth-hero::before/::after`, `.fld:has(select)::after`, `.round::after`, dst.). Tidak ada `attr()`. Satu-satunya "konten" non-teks adalah data-URI SVG panah dropdown (L~1962) yang netral bahasa. Tidak ada counter. Jadi tak ada string UI tersembunyi di CSS.

## 4. Kelas tampak tidak terpakai (sudah dicek dengan memindai semua `.ts/.tsx` non-test, mengecualikan kelas dinamis di §1)

Kandidat yatim (tidak ada kecocokan token utuh di TSX): `.grid-kantong`, `.kantong`(+`.nama`,`.sisa`), `.contoh`, `.dot`, `.progress` (L1608 hanya selektor transisi), `.tiles` (L222, 1635) dan `.tile` (L228–247, 1105, 1604) , `.link-list` (L377–394), `.form-grid` (L372), `.actions` (L360), `.page-head` (L623), `.ok` (L367), `.row-end` (L710, 1857, dst., tidak ada di TSX), `.row-sum`, `.row-tag` (L1895–1898), `.fld-chip` (L2061), `.chip-period` (L1270–1284), `.brand-text` (L1249–1259), `.spinner` (L1599), `.auth-skel-title` (L1828), `.chip-accent/warn/bad` hanya dinamis (dipakai).

Cara memastikan sebelum menghapus: (a) `rg -n "<nama>" frontend/src frontend/index.html` untuk token utuh dan template literal `` `...${x}` ``; (b) cek e2e/test (`*.test.tsx`, Playwright) yang memakai selektor; (c) buka app, jalankan DevTools Coverage; atau pakai PurgeCSS dalam mode dry-run; (d) cek `docs/` bila ada referensi. Keputusan: hapus kelas yatim **sebelum** rombak supaya jumlah yang diganti nama lebih kecil.

## 5. Bagian CSS yang bergantung pada panjang teks (risiko saat terjemahan Inggris)

Teks Inggris umumnya lebih pendek dari Indonesia (rata-rata 10–25%), jadi risiko meluap kecil. Pengecualian: kata Inggris lebih panjang pada label singkat (mis. "Savings", "Transactions", "Notifications", "Adjustments" vs "Tabungan"/"Riwayat"). Titik yang perlu diuji visual:

- **Nav bawah 5 slot** (`.nav` L108, 1396, 1619: `1fr 1fr 72px 1fr 1fr`; `.nav a` font `--type-nav` = 0.65625rem, L123, 1134): label tab tidak punya truncation, hanya `gap`. Label panjang (mis. "Transactions", "Allowance") bisa wrap/overflow di layar 360px (~58px per slot). **Risiko tinggi.**
- **`.seg-opt span`** (L868, 1848: `white-space: nowrap`; `.seg` `overflow-x: auto` L1844): segmen tidak patah tapi bisa scroll horizontal; label panjang membuat segmented control scroll (OK, tidak pecah).
- **`.shortcuts`** grid 2 kolom `1fr 1fr` (L1610, 1630) dengan `a { display:flex; padding... }` tanpa truncation: label pintasan panjang akan wrap (acceptable), ikon `.shortcuts i` fixed `--touch`.
- **`.tiles`** (L222/1635): grid 3 kolom, tapi yatim.
- **`.balance .acts`** (L199, 1637) flex `gap: --sp-5`, `.act` tanpa wrap: label aksi di kartu saldo (mis. "Add income") bisa melebar; `.balance .hint,.lbl` clamp 2 baris (L2078).
- **`.btn`** (L322): `min-height` saja, padding horizontal `--sp-5`; lebar mengikuti teks, tidak tetap. `.btn.small`, `.chip-btn` (`min-width: --touch-min`, L2074) lentur. **`.btn.wide`** 100%. Aman. `.float-add .round.ext` (L1735, 1792): FAB berlabel `white-space: nowrap`, lebar `auto`, akan melebar sesuai label; di kanan bawah bisa menabrak tepi bila label panjang.
- **`.toast`** (L1694): `max-width: calc(--w-page - --sp-6)`, tanpa `white-space`; teks wrap. Aman.
- **Chip**: `.chip` `white-space: nowrap` (L1686); di `.row-meta .chip` (L1840) `overflow:hidden; text-overflow: ellipsis; min-width:0`, di `.row-title .chip` `flex:none` (L2052) (tidak menyusut → bisa mendesak judul). `.quick-amt .chip-btn` ellipsis (L~1773). Chip status ("Overdue", "Archived") lebih panjang bisa memotong.
- **Truncation / line-clamp 2 baris** (perilaku berubah bila terjemahan panjang/pendek): `.row-main > strong` (L1865), `.row-main > small:not(.row-meta)` (L2016), `.trx .ket-title` (L2014), `.notif-text > strong/span` (L2036–2038), `.balance .hint/.lbl` (L2078), `.detail dd a` (L2079), `.rpt-name` (L2071), `.row-name` (L2085). Satu baris ellipsis: `.fld-label` (L1930), `.fld-pick span` (L1948), `.row-title` (L~1443, 2049), `.row-main > small` (L1861).
- **Tabel laporan `.rpt`** (L1585–1593, 2017, 2069): sel `white-space: nowrap`, kolom `th` baris `min-width: 7rem; max-width: 8rem` (`--rpt-th-min/max`); header kolom bahasa Inggris ("Planned", "Actual", "Difference") lebih lebar → scroll horizontal (`.rpt-scroll` sudah `overflow-x:auto`). Sticky kolom pertama aman.
- **Label mengambang `.fld-label`** (L1928–1936): satu baris, ellipsis, `right: --sp-4`; label Inggris pendek umumnya aman.
- **`.detail`** (L1550 / 2092): `grid-template-columns: auto minmax(0,1fr)`; `dt` `white-space: nowrap` di `.hari > .detail` (L2114) → label dt panjang mendesak kolom nilai; **risiko menengah**.
- **`.kv`** (L1997), `.stepper-label`, `.monthstep` (flex-wrap OK).
- **`.skel-bar.w20..w90`**: lebar persen, tak peduli bahasa.
- **`.stepper`** `min-height: --fld-h`, label dan unit di satu baris flex tanpa wrap (L2134): label panjang + `input` lebar `--size-xxl` + 2 tombol 44px; di 360px terbatas.
- **Pager / alert-bar / auth**: `.alert-bar .alert-link` flex dengan `strong` `display:block` tanpa clamp (L~2107): wrap, aman. `.auth-tag` 1.875rem/800: slogan Inggris wrap di hero `min-height:40dvh`, aman.
- **Tidak ada** lebar tetap piksel pada tombol bertulisan (kecuali `.skel-btn`, `.nav` slot tengah 72px untuk FAB, `.stepper-ctl input`).

## 6. RTL / locale

Tidak ada aturan RTL/locale: tidak ada `:dir()`, `[dir=rtl]`, `:lang()`, properti logis (`margin-inline`, `padding-inline`, `inset-inline`), dan tidak ada pengaturan `font-variant-numeric` berbasis locale selain `tabular-nums`. Banyak aturan memakai `left/right` fisik, `text-align:left/right`, `translateX(...)`, `rotate(180deg)` untuk panah kembali (`.back-link svg` L1647), bila nanti butuh RTL harus diubah. Font `Poppins` (latin) hanya subset latin: aman untuk Inggris; tidak mencakup aksara non-Latin.

## 7. Pertanyaan / keputusan untuk pemilik

1. Ganti nama `.hari` → apa (`.section`/`.block`)? Dampak ±35 pemakaian TSX + 5 selektor CSS. Konfirmasi.
2. Ganti `.ket/.ket-title/.jml/.masuk/.arsip` → `.desc/.desc-title/.amt/.in/.archived`? Perlu ubah di 4 TSX. `.jml.masuk` bisa jadi `.amt.income`.
3. Hapus kelas yatim (§4) sebelum rombak? Sarankan ya, lakukan sebagai langkah terpisah dengan verifikasi.
4. Dokumen rujukan `docs/architecture/04-design-system.md` dan `development/*-checklist.md` dikutip di komentar; apakah dokumen tersebut ikut dirombak ke Inggris sehingga referensi komentar konsisten?
5. Komentar CSS (~90) diterjemahkan sekalian atau dibiarkan? Rekomendasi sekalian, karena nol risiko.
6. Perlu tes visual 360px untuk nav 5 tab, FAB berlabel, `.detail dt`, `.rpt`, chip. Siapkan screenshot sebelum/sesudah.
7. Kelas e2e/test: apakah ada selektor Indonesia di test/Playwright yang harus diperbarui bersamaan (belum diperiksa di audit ini)?
8. File ini berkata 1888 baris pada brief, nyatanya 2164; pastikan tidak ada berkas CSS lain (mis. di `frontend/public`/index.html inline style).
