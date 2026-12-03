# Design System — Kantong Ajaib

**Status:** Sebagian diputuskan (Keputusan #95, 2026-12-01); nilai detail bertanda `(assumed, confirm)`

Sumber: enam referensi pemilik di [../frontend-reference/](../frontend-reference/). Yang diambil dari referensi adalah **struktur dan hierarki**, bukan gayanya: referensi memakai gradasi, kaca buram, dan kartu seragam yang justru menjadi ciri tampilan generik. Pemilik tidak menginginkan tampilan "AI slop".

## 1. Prinsip

- **Riwayat adalah fungsi pokok**: log dan ringkasan mudah dibuka dan dibaca (#52, #43).
- **Tanda jelas untuk keadaan khusus**: pinjaman Kantong Tabungan (tiga angka sejajar, #73), token tambahan "bukan dari jatah", catatan "susulan" dengan tanggal asli, penalangan antar kantong (#3, #33, #42, #54).
- **SPA yang mulus**, terasa seperti app.
- **Warna ada pada data, bukan pada kerangka.** Satu aksen untuk aksi utama dan data utama; hijau dan merah hanya untuk arti (masuk/keluar, baik/buruk).
- **Gaya mengikuti referensi (#96)**: gradasi halus hanya pada aksen (tombol, merek, panel sorotan), kartu sorotan berwarna, radius besar (20), bayangan lembut pada kartu. Tanpa kaca buram dan glow. Permukaan dipisahkan selisih nada.
- **Angka adalah tipografi**: angka besar tanpa ikon dalam lingkaran berwarna; font angka tabular; nominal rata kanan.
- **Kosakata produk** (kantong, token, tekor, tutup bulan), bukan istilah generik ("Items", "Records").
- **Keadaan jujur**: nol tampil sebagai nol, data kosong tampil sebagai tanda strip, bagian kosong tetap punya bingkai.
- Aksi harian cepat (memilih kebutuhan, mengisi nominal, simpan) `(assumed, confirm)`.

## 2. Tata Letak

- Mobile-first; di layar lebar menjadi rel navigasi di kiri dengan konten maksimal 720px `(assumed, confirm)`.
- Navigasi: bilah bawah di HP (tujuan hanya yang sudah ada), rel samping di desktop. Tombol aksi cepat "+" di tengah bilah bawah menyusul saat pencatatan transaksi ada.
- Layar yang sudah disebut keputusan: layar utama (sisa token), daftar kantong, riwayat per kantong, daftar log dengan filter, jatah bulanan (draf), Tutup Bulan, notifikasi, pengaturan. Susunan layar selain masuk dan pengaturan: belum diputuskan.

## 3. Token Visual `(assumed, confirm)`

Diimplementasikan di `frontend/src/styles/tokens.css`. Tema ikut sistem dan bisa diganti manual (terang, gelap, otomatis).

| Peran | Terang | Gelap |
| --- | --- | --- |
| Latar | `#F4F5FB` | `#0E0F1A` |
| Permukaan (kartu) | `#FFFFFF` | `#171829` |
| Permukaan 2 (isian, chip) | `#F1F2F9` | `#20223A` |
| Teks | `#14152B` | `#ECEDF8` |
| Teks sekunder | `#565A78` | `#A3A6C2` |
| Garis halus | `#ECEEF6` | `#2A2C47` |
| Aksen (tombol, data utama) | `#4B4FD8` | `#6C70F0` |
| Masuk / baik | `#12805C` | `#3FBF94` |
| Keluar / buruk | `#C23A3A` | `#F07A7A` |
| Peringatan | `#9A5B06` | `#E0A94A` |

- **Tipografi** (semua di tokens.css, tidak ada ukuran/bobot di luar token): Poppins (bawaan), dimuat lokal. Pengguna dapat mengganti font (10 pilihan) di Pengaturan > Tampilan (Keputusan #97).
  - Ukuran (`--fs-*`, rem): xs 11, s 12,5, m 14 (isi dan nilai isian), l 17, xl 24, xxl 30. Peran khusus lewat `--type-*` (page, section, row, note, amount, balance, label, field, button, nav, link, brand, crumb).
  - Bobot (`--fw-*`): regular 400, medium 500, semibold 600, bold 700, extrabold 800 (hanya angka saldo dan monogram). Tidak ada angka bobot mentah di CSS; nilai di dalam isian dan hasil hitung memakai regular/medium, bukan tebal.
  - Tinggi baris: `--lh-body` 1,45 untuk isi, `--lh-tight` 1,15 untuk angka dan judul besar. Jarak huruf: `--ls-snug` -0,01em untuk judul, `--ls-tight` -0,02em untuk angka besar.
  - Angka memakai `tabular-nums`; judul memakai `text-wrap: balance`.
- **Jarak** (`--sp-1..7`, ikut `--dens`): 4, 8, 10, 14, 20, 28, 48. Ukuran struktural: `--size-*`, `--icon-tile`, `--icon-glyph`.
- **Bentuk**: `--r-card` 16 untuk kartu, `--r-ctl` 12 untuk kontrol, `--r-md` 14, `--r-lg` 20 untuk panel sorotan, `--r-sheet` 24, `--r-pill` untuk chip. Satu keputusan, dipakai di mana-mana.
- **Lapisan (z-index)**: `--z-fab` 5, `--z-topbar` 6, `--z-nav` 7, `--z-sheet` 50, `--z-toast` 60, `--z-picker` 70. Dilarang memakai angka z-index mentah (kecuali 1 untuk isi dalam ornamen).
- **Gerak dan garis**: durasi pakai --dur-* dan easing --ease/--ease-out; tebal garis pakai --bw-hair/--bw-thick/--bw-fab, cincin fokus --ring-w. Dilarang detik/milidetik atau px mentah di index.css (kecuali 1px untuk teks khusus pembaca layar).
- **Sentuhan**: target minimal 44px.
- **Zona jempol**: kontrol yang disentuh saat mengetik atau memilih (kolom cari, tombol tutup, aksi utama sheet) ditaruh di bagian bawah, bukan di atas. Pemilih bercari: daftar di atas, kolom cari dan tombol tutup di bawah; penuh ke atas selagi kolom cari belum diketuk, lalu mengikuti isi dan menempel di atas keyboard saat keyboard terbuka.
- **Ikon**: belum diputuskan; ikon dan warna kebutuhan menyusul bersama data master (#38).

## 4. Komponen Inti

Dibuat di `frontend/src/ui/`: kerangka aplikasi (navigasi bawah/rel), kartu, tombol (utama, sekunder), isian formulir dengan label dan pesan galat, pengganti tema. Komponen lain (kartu kantong, daftar log, dialog saran urutan) dibuat saat modulnya dikerjakan. Pustaka komponen eksternal: tidak dipakai `(assumed, confirm)`.

## 5. Aksesibilitas dan Bahasa

- Bahasa antarmuka: Indonesia `(assumed, confirm)`.
- Kontras teks minimal 4,5:1 di kedua tema; fokus terlihat; seluruh kontrol bisa dipakai dengan keyboard; `prefers-reduced-motion` dihormati.

## 6. Belum Diputuskan

- Susunan layar selain masuk dan pengaturan; set ikon; palet warna kebutuhan.
- Pustaka grafik sudah diputuskan (Chart.js, #91) tetapi gaya grafiknya belum.
- Perilaku tampilan saat offline (SPA online-first, lihat ADR-001).

## Preferensi tampilan pengguna (#97) — dihapus sementara (#101)

**Status sekarang: tidak aktif.** Tidak ada tema gelap, pilihan font, ukuran, kerapatan, radius, aksen, atau gerak di kode; UI statis terang dengan Poppins. Tabel di bawah adalah rancangan yang akan dihidupkan lagi, bukan kenyataan saat ini. Pengecualian: `prefers-reduced-motion` tetap dihormati lewat CSS.

Rancangan: disimpan di localStorage (`kantong-appearance`; tema di `kantong-theme`), dipasang sebagai atribut `data-*` pada `<html>` yang menimpa token di tokens.css. Tanpa atribut = nilai bawaan.

| Atribut | Pilihan (bawaan tebal) | Token yang berubah |
|---|---|---|
| data-theme | **otomatis**, terang, gelap | palet |
| data-font | **poppins**, outfit, jakarta, dmsans, inter, manrope, lexend, nunito, atkinson, system | `--font` |
| data-size | kecil, **normal**, besar, sangat-besar | font-size akar (semua ukuran memakai rem) |
| data-density | rapat, **normal**, lega | `--dens` (skala `--sp-*`) |
| data-radius | tajam, **normal**, bulat | `--r-card`, `--r-ctl` |
| data-accent | **indigo**, biru, ungu, hijau, teal, merah-muda | `--hue`/`--chroma` menurunkan `--accent`, `--grad` |
| data-motion | **normal**, kurang | mematikan transisi dan animasi |

> **Catatan (#101):** pilihan tampilan (#97) dihapus sementara; UI statis (terang, Poppins) sampai kemiripan dengan referensi tercapai.


> #102: hierarki tipografi dan ukuran ikon ada di token --type-* / --icon-* (tokens.css). Halaman selain Beranda memakai breadcrumb di topbar.


## 7. Aturan UI/UX yang Sudah Diputuskan (#124)

Ini keputusan pemilik yang berlaku untuk SEMUA halaman. Ikuti tanpa perlu diingatkan. Bila ingin menyimpang, tanyakan dulu.

### Token dan konsistensi
- Semua warna, jarak, radius, ukuran huruf, bobot huruf, bayangan dan z-index lewat token (`tokens.css`). Hex hanya boleh ada di `tokens.css`. Nilai literal hanya untuk struktur (garis 1px, inset knob switch, lebar kolom grid, offset animasi, lebar bar dinamis).
- Satu gaya untuk satu peran: jangan membuat varian baru bila sudah ada (`.btn`, `.btn.soft`, `.chip`, `.row`, `.trx`, `.detail`, `.hari`).
- Teks aksi pada kartu utama berukuran sedang, tidak mencolok; tombolnya yang mewakili aksi, bukan teksnya.

### Tombol
- Tombol harus tampak seperti tombol: teks sedikit, ada bentuk. Dilarang gaya "teks bergaris bawah" untuk aksi. Aksi sekunder memakai `.btn.soft` (putih, bayangan, teks aksen, ikon chevron bila menuju halaman lain).
- Tautan berbentuk tombol (`a.btn`) tanpa garis bawah, rata tengah.
- Tombol sekunder yang dinonaktifkan: opasitas turun, tanpa bayangan.

### Baris, kartu, dan tautan
- Setiap kartu/baris yang punya halaman rujukan harus dapat diklik (`Link`) agar halaman saling tersambung; sediakan halaman detail bila teks dipotong.
- Baris tunggal: teks kiri dipotong dengan elipsis, angka kanan tidak menyusut (#121). Judul boleh membungkus hanya bila di dalam `.row-main`.
- Jangan menumpuk banyak elemen dekoratif pada satu baris (judul, nominal+persen, bar sudah cukup). Penanda kecil seperti "Pinjaman bawaan" memakai ikon (`Icon name="loan"`) di samping judul, bukan chip teks. Chip teks hanya di halaman detail.
- Kartu utama (hero) pada halaman detail tidak memakai progress bar; persen/target cukup sebagai teks.
- Baris Tabungan: judul, lalu nominal + persen, lalu bar (hanya bila ada target).

### Margin dan kerapian
- Jarak antarbagian konsisten (`--sp-*`); breadcrumb "kembali" di topbar untuk halaman selain Beranda.
- Uji di lebar ±360px. Tidak boleh ada teks sesak, tumpang tindih, atau terpotong tanpa elipsis.
- Pagination: tombol Berikut/Sebelum menggulir ke atas halaman.
- Filter Riwayat tersimpan di URL (`?q`, `?type`, `?month`, `?need_id`) agar bisa ditautkan.

### Skeleton dan animasi
- Skeleton harus mengikuti bentuk konten asli (jumlah kolom, ikon, tombol, ketebalan). Bila halaman sudah menampilkan judul/seksi asli, skeleton TIDAK boleh memuat judul/seksi sendiri (hindari skeleton ganda). Judul yang bergantung data (mis. "N kebutuhan") memakai teks netral saat memuat.
- Setiap halaman baru wajib punya skeleton sendiri; setiap perubahan layout wajib menyesuaikan skeleton-nya.
- Tunda animasi bertahap (`.stagger`) dibatasi maksimum 6 langkah agar baris bawah tidak tampak transparan. Elemen beranimasi tidak boleh menimpa navbar (`.nav` z-index 7, `.topbar` 6, FAB 5).
- Semua animasi mati di bawah `prefers-reduced-motion`.

### Isian (#126)
- Label mengambang: di tengah saat kosong, naik dan mengecil ke kiri atas saat fokus atau terisi (field selalu terisi seperti tanggal, select, dan prefix Rp langsung di atas). Jangan beri label ganda di dalam lembar yang judulnya sama bila bisa dihindari.
- Nilai ketikan memakai --fs-m reguler, bukan besar/tebal. Fokus: border aksen + cincin lembut; error: border/cincin merah + pesan merah di bawah field, tanpa ikon (#166); nonaktif: redup.
- Select selalu dibuka sebagai lembar pilihan (SelectField/PickerSheet), gayanya sama: kartu melayang di atas scrim, tutup di zona jempol. Kolom cari hanya muncul bila opsi lebih dari 7; daftar pendek berukuran sesuai isi. Pilihan angka seperti tanggal memakai prop sheet tanpa cari.
- Kolom cari (`type=search`) punya tombol hapus isi.

### Cara memeriksa (wajib sebelum menyatakan selesai)
- Buka di browser pada lebar ±360px dan lihat screenshot; skeleton diperiksa dengan menahan fetch lalu pushState ke rute tersebut.
- `npx tsc -b` bersih dan `npx vitest run` lulus.
- Uji juga skenario ekstrem (teks 200+ karakter, kata tanpa spasi, nominal sangat besar/kecil, 600+ data, data kosong, lebar 320-360px, ukuran huruf besar, tema gelap, jaringan gagal, id URL tak valid, klik ganda); daftar lengkap S1-S18 di docs/development/ui-compliance-checklist.md bagian 1b.
- Laporkan hanya yang benar-benar terlihat atau teruji.

### Keadaan halaman (#125)
- Kosong: `EmptyState` (ikon, satu kalimat, aksi; `compact` di dalam seksi). Gagal memuat: `ErrorState` dengan tombol *Coba lagi*. Jangan hanya teks `hint`. Hasil filter kosong memakai pesan khusus + *Reset filter*.
- Satu halaman = satu skeleton: tahan skeleton sampai SEMUA query yang membentuk layout selesai (hindari skeleton A lalu skeleton B, atau bagian kosong yang terisi menyusul). Jangan memakai kerangka umum sebelum kerangka halaman, dan jangan lazy-load halaman yang punya skeleton sendiri.
- Pindah halaman selalu mulai dari paling atas (`Shell`: scroll ke 0 saat `pathname` berubah); tombol pager juga menggulir ke atas.
- Pull-to-refresh hanya satu, di `Shell` (`PullToRefresh`), berlaku di semua halaman; respek `prefers-reduced-motion`.
- Riwayat: filter aktif tersimpan di URL dan tampil sebagai chip yang bisa dihapus + *Reset* (chip memakai `.chip-btn.removable`, ikon `--icon-glyph` abu-abu).
- Detail transaksi: *Bagikan* (Web Share, cadangan salin) dan *Batalkan*; tidak ada *Edit* karena log append-only.

### Aksesibilitas (#125)
- Tombol bulat (`.round`) punya area sentuh minimal `--touch-min` (44px) lewat `::after`; `:focus-visible` global memakai `--accent`.
- Tombol hanya ikon wajib `aria-label`.

### Teks panjang (#127)
- Setiap teks dari pengguna (judul, catatan, nama) harus aman untuk 100+ karakter dan kata tanpa spasi: `overflow-wrap:anywhere`, `min-width:0` pada anak flex/grid (grid memakai `minmax(0,1fr)`), judul maksimal 2 baris dengan elipsis, nominal `white-space:nowrap`.
- Tabel lebar berada dalam `.rpt-scroll`; kolom nama lengket di kiri dan boleh membungkus. Legenda grafik dengan banyak seri dipotong atau disembunyikan.
- Uji dengan StressSeeder sebelum menyatakan halaman rapi.

### Toggle / Switch (#128)
- Satu komponen `Switch` (`ui.tsx`) untuk semua sakelar (Kebutuhan, Tabungan, Laporan, Tutup Bulan, kalkulator token). Knob dipusatkan vertikal dan bergeser penuh sampai tepi kanan; ukurannya diturunkan dari `--size-m`/`--size-xl.` Jangan membuat sakelar sendiri.
- Teks sakelar singkat; petunjuk panjang tidak diulang bila sudah jelas dari label.

### Modal "Hitung token" dan pengingat frekuensi (#128)
- Frekuensi (mis. harian, 3× seminggu) menempel pada **butir Jatah** saat tokenisasi, bukan pada Kebutuhan, karena pembagian tiap bulan bisa berbeda. Diatur di modal "Hitung token" (`TokenCalc`) lewat sakelar "Jadikan pengingat"; isian Kali / Setiap / Satuan dipakai bersama dengan perhitungan token.
- Opsional dan murni informasi: tidak memengaruhi saldo atau perhitungan. Ditampilkan sebagai chip "Sisa n / Habis" di Kantong Token, baris hanya-baca di detail Kebutuhan, dan petunjuk di Catat.
- Hasil hitung memakai bobot medium, bukan semibold; label singkat ("Kali") agar tidak terpotong di 360px.

### Jarak atas halaman (#128)
- Jarak konten pertama ke topbar = padding `.shell-main` (14px), tanpa celah tambahan. Elemen kosong pull-to-refresh (`.ptr`) dikeluarkan dari alur grid saat tidak aktif agar tidak memakan celah.

### Notifikasi (#130)
- Bel di topbar dengan badge angka (.bell-count, token warna bahaya); polling 60 dtk.
- Daftar (/notifikasi): dikelompokkan per hari (.notif-day, label Hari ini/Kemarin/tanggal) dalam satu kartu .notif-list; baris .notif-item = ikon per jenis (.tile-ic, tint --tint-warm + --bad bila penting), judul (medium, semibold bila belum dibaca) + isi maks 2 baris, jam di kanan atas + titik .notif-dot (belum dibaca). Jarak seluruhnya token (--sp-2/3/4); jumlah uang hanya di teks.
- Pengaturan (/pengaturan/notifikasi): Segmented Mati / Di app / App + email per grup, baris per jenis membuka sheet (Mode, Penting, Jam kirim, Ambang %).
- Tautan notifikasi /?catat=1 membuka sheet Catat.

### Tombol kembali (#131)
- Keputusan pemilik: tombol kembali (.back-link) di halaman sub menunjukkan halaman asal pengguna, bukan induk tetap. Contoh: masuk ke Notifikasi dari Jatah menampilkan "‹ Jatah", dari Beranda "‹ Beranda".
- Berlaku untuk setiap halaman sub yang punya induk; label dari originLabel() di Shell.tsx. Halaman baru yang punya induk wajib didaftarkan di ackTarget() (cadangan) dan originLabel() (label).
- Cadangan induk dipakai bila tidak ada halaman asal (tautan langsung, refresh) atau asalnya halaman detail lain (mencegah berputar).
- Jarak: tombol kembali, header, dan konten memakai token (--sp-2/3), setara halaman lain; tidak ada angka mentah.

### Warna: dasar netral, aksen terbatas (#132)

- Dasar (latar, kartu, tombol utama) netral + ungu. Warna lain hanya bila punya arti.
- Semantik: `--good` pemasukan, `--bad` pengeluaran/terlambat, `--warn` peringatan. Jangan dipakai untuk dekorasi.
- Ikon token/kebutuhan: satu dari `--tok-1..6` (tanpa hijau/merah), dipilih stabil `need_id % 6` lewat `tokPalet`. Latar pastel diturunkan oleh `tone()` (16% campuran).
- Navbar bawah: sudut atas membulat `--r-card` (pilihan pemilik).

### Jarak konten ke bilah bawah
- Semua halaman: jarak konten terakhir ke bilah navigasi 76px (`.shell-main` padding-bottom `--sp-7` + padding `.shell` `--sp-6`), tanpa kecuali halaman ber-FAB, supaya seragam dan FAB tidak menutupi konten terakhir.

### Prinsip halaman: ringkas di induk, lengkap di detail (#137)

- Baris kartu yang mewakili satu data: satu teks saja (nama + nominal sebaris). Baris kedua (small/chip) hanya bila terpaksa dan informasinya perlu di kartu itu; selebihnya ke judul bagian atau halaman detail (#140).
- Tombol sekunder lebar (`btn wide soft`) di bawah kartu: chevron di belakang hanya untuk pindah halaman; aksi tanpa ikon; tidak ada ikon di depan; jarak ke atasnya `--sp-3` (#141).
- Kurangi teks: informasi jumlah diwakili lencana bulat (`count-badge`); kondisi mendesak (mis. tagihan terlambat) jadi `alert-bar` di atas Beranda yang bisa ditutup per sesi browser (#143).
- Keputusan pemilik: jangan pernah memaksa halaman atau kartu menjadi sesak. Alternatifnya, buat halaman detail.
- Halaman induk hanya menampilkan sorotan penting (angka utama, 3 baris terbaru, satu grafik). Seluruh isi (tabel, alasan, referensi, tanda) ada di halaman detail.
- Setiap induk punya tautan jelas ke detail ("Lihat semua", "Lihat tabel rincian"); setiap detail didaftarkan di backTarget() dan originLabel() (Shell.tsx).
- Contoh: Log -> /log/:id, Laporan -> /laporan/:bagian, Riwayat -> /riwayat/:id.
- Tautan harus relevan: entitas menuju halaman entitasnya (kebutuhan -> /kebutuhan/:id), bukan daftar yang difilter.
- Ukuran berulang wajib token (--fld-h, --ctl-h, --chart-h, --deco-l/--deco-s, --nav-h); angka mentah hanya bila token belum ada, lalu tambahkan tokennya.

### Aturan lengkap tambahan (#138)

**Prioritas info dan pemecahan halaman**
- Urutan prioritas: (1) angka/status utama di hero, (2) aksi utama, (3) 3-4 baris terbaru atau 1 grafik, (4) tautan "Lihat semua / Lihat rincian". Selebihnya pindah ke halaman detail.
- Takaran induk: daftar maksimal 4 baris (3 untuk log), satu grafik, satu bagian ringkasan dengan paling banyak 6 baris. Lebih dari itu: potong dan beri tautan ke halaman detail.
- Tabel lebar, alasan/catatan, referensi, tanda teknis, dan daftar panjang hanya di halaman detail.
- Satu halaman satu tujuan: bila ada dua tujuan (mis. grafik dan tabel), pecah jadi dua halaman.
- Halaman detail wajib: didaftarkan di backTarget()/originLabel(), punya skeleton, dan URL-nya memuat state (filter, periode) agar bisa ditautkan.

**Tombol**
- Hierarki: primer (`.btn`, satu per tampilan), sekunder (`.btn.soft`), bahaya (nada `--bad`, selalu dengan konfirmasi). Tombol ikon bulat (`.round`) hanya untuk aksi yang maknanya jelas dari ikon + label di bawahnya.
- Tombol selalu satu baris, teks singkat berupa kata kerja ("Bayar", "Pindah"), tidak membungkus; area sentuh minimal `--touch-min`.

**Tautan (anchor)**
- Tautan dalam teks/detail memakai warna aksen tanpa garis bawah panjang; bila tujuannya entitas ber-nama panjang, teks dipotong 1-2 baris dengan elipsis (tujuan tetap utuh).
- Tujuan harus relevan: entitas menuju halaman entitasnya (kebutuhan -> `/kebutuhan/:id`, kantong -> `/kantong/...` atau `/tabungan/:id`, transaksi -> `/riwayat/:id`), bukan daftar yang difilter. Tautan yang membuka daftar terfilter diberi label "Lihat ...".
- Tautan notifikasi dan pintasan harus mengarah ke rute yang ada; periksa saat menambah rute.

**Teks panjang pada hero dan detail**
- Judul hero dan nilai di `dl.detail` dibatasi 2 baris dengan elipsis; teks lengkap tersedia di bagian rincian yang memang boleh membungkus. Nama kantong/kebutuhan yang panjang tidak boleh melebarkan hero.

**Kerapian layout**
- Item ganjil di grid 2 kolom melebar penuh (tidak menggantung sendirian).
- Satu judul bagian tidak boleh dipakai dua kali dalam satu halaman.
- Jarak, radius, dan ukuran berulang selalu lewat token; bila token belum ada, tambahkan dulu.
**Ikon menggantikan teks di halaman non-detail (#138)**
- Bila suatu teks bisa diwakili ikon yang sudah akrab bagi pengguna, pakai ikon di halaman induk/non-detail agar ringkas namun tetap informatif. Halaman detail tetap memakai teks lengkap.
- Syarat ikon: (1) maknanya universal (lonceng = notifikasi, jam = waktu, kalender = tanggal/jatuh tempo, panah = arah/pindah, centang = lunas/selesai, tanda seru = perlu perhatian); (2) satu ikon satu makna di seluruh aplikasi; (3) diambil dari set ikon yang sama (`Icon`), ukuran/stroke dari token.
- Ikon yang berdiri sendiri wajib punya `aria-label` (atau `title`) dan area sentuh minimal `--touch-min`; ikon yang maknanya ambigu tetap disertai teks pendek.
- Jangan mengandalkan ikon untuk informasi kritis (nominal, status bahaya): beri teks atau warna semantik di sampingnya. Warna tidak pernah satu-satunya penanda.
- Contoh: meta baris ("Tagihan · jatuh tempo 5 Des") menjadi ikon kalender + "5 Des"; label jenis log menjadi ikon panah/kantong; status "Lunas" menjadi ikon centang + warna.
**Posisi scroll saat pindah halaman (#138)**
- Halaman baru selalu dimuat dari tampilan paling atas (`Shell` memanggil `window.scrollTo(0, 0)` setiap `pathname` berubah).
- Saat kembali (Back), boleh memulihkan posisi scroll sebelumnya atau tetap di atas; keduanya diterima. Yang tidak boleh: berhenti di tengah halaman baru.
- Perubahan hanya pada query (filter, halaman pager) tidak mengubah `pathname`; pager memanggil scroll ke atas sendiri.
**Tipografi: hierarki, bobot, dan proporsi (#138)**
- Tidak semua teks ditebalkan. Tebal hanya untuk yang memang perlu disorot (angka utama, judul bagian, status penting). Teks biasa, label, dan meta memakai bobot reguler; satu tampilan memakai paling banyak 2-3 bobot.
- Ukuran font mengikuti urutan prioritas informasi: yang terpenting terbesar/terkuat, pendukung lebih kecil dan lebih redup, meta paling kecil. Selisih antartingkat harus jelas; dua elemen berbeda prioritas tidak boleh tampil sama besar dan sama tebal.
- Proporsi dijaga agar tampilan tidak terasa dipaksakan: walau yang tampil sudah yang terpenting, jangan memperbesar atau menebalkan semuanya supaya "kelihatan penting"; bila semua disorot, tidak ada yang menonjol.
- Satu tampilan memiliki satu titik fokus utama (biasanya angka hero), lalu tingkat kedua, lalu pendukung.
- Semuanya wajib berbasis design token: ukuran dari skala `--fs-*`, bobot dari `--fw-*`, tinggi baris dari `--lh-*`, warna teks dari token ink. Dilarang nilai mentah (px/rem/angka bobot) di komponen; bila skala belum cukup, tambahkan token dulu.
### Kartu rincian, jarak baris, ikon baris (#144)
- `.hari > .detail` adalah kartu: permukaan, `--r-card`, padding `--sp-4`, jarak baris `--sp-4`; label kiri, nilai kanan di semua baris (tanpa penumpukan). Alias token: `--pad-detail`, `--gap-detail`.
- Baris kartu `.trx` berjarak `--sp-2` (alias `--gap-list`); baris Log menampilkan jam saja di baris kedua.
- Ikon pengganti teks pada baris preferensi: `.row-icons` (`--icon-glyph`), selalu dengan `aria-label`.
- Log menyimpan `reason` (judul, maks 120) dan `reason_detail` (keterangan, maks 255); rincian memisahkan Tanggal dan Jam (sampai detik).
- Tombol lebar di dalam pembungkus (`.stack-actions`) berjarak sama dengan tombol langsung di `.page-in` (`--sp-3`, alias `--gap-btn`).

### Isian dan input (#145)
Acuan kerja dan ceklis: docs/development/input-ux-checklist.md.
- **Prinsip:** pilih kontrol sesuai jenis data; mengetik adalah pilihan terakhir. Urutan: pilih > ketuk > stepper > ketik.
- 2-4 opsi pendek: `Segmented`; >7 opsi atau butuh cari: `PickerSheet`; angka kecil berbatas (tanggal 1-31, jam 0-23): grid ketuk (`DayGrid`, `HourPicker`); jumlah bulat kecil: `Stepper` dengan min/maks; persen: chip preset; tanggal: `DateField` (Hari ini/Kemarin + pemilih); bulan: `MonthStepper`; nominal: `TextField prefix="Rp"` dengan chip cepat dan tombol "Semua/Sisa" bila ada batas wajar.
- Bawaan cerdas (hari ini, satu-satunya pilihan terisi otomatis), batas terlihat di kontrol, kasus umum cukup satu ketukan.
- Nilai ke API tidak berubah (angka murni, `YYYY-MM-DD`, `YYYY-MM`, id); hanya cara memilih yang berubah.
- Semua kontrol: label atau `aria-label`, area sentuh `--touch-min`, `enterKeyHint`/`autoComplete`/`inputMode` yang tepat, kontras tema gelap.
- Jarak: tombol dan chip tidak boleh menempel pada elemen di atasnya (chip nominal `--gap-chips`; tombol lebar `--gap-btn`), di halaman maupun sheet.
- Token komponen baru (alias skala yang ada, ditambahkan ke tokens.css saat implementasi): `--gap-list`, `--pad-detail`, `--gap-detail`, `--gap-btn`, `--gap-chips`, `--chip-h`, `--badge-size`, `--alert-pad`, `--row-icon`, `--field-gap`, `--stepper-btn`, `--grid-cell`, `--inline-gap`; nilainya di input-ux-checklist.md bagian 2.

### Aturan yang dipindahkan dari revision-log (#117-#133)

**Nominal ringkas (#118)**
- `rp()` selalu exact. Bentuk ringkas (Rb, Jt) hanya lewat `<Amt>` (`rpShort`), dengan nominal lengkap di `title` dan `aria-label`, dan `tap` untuk mengetuk-buka angka exact.
- Uji "primer": angka tetap exact bila (1) jumlah yang dibayar/dipindah/dicatat, (2) jawaban utama halaman, atau (3) dibandingkan dengan angka lain di layar. Lolos ketiganya = sekunder boleh diringkas.
- Diringkas: dana Tagihan dan total grup Kantong (Beranda), saldo Dompet Utama (Jatah), pemasukan (Riwayat periode), perkiraan tagihan, kembalian/tekor/susulan (Laporan), ambang Kantong Sisa. Tetap exact: "Awal" per kantong, hint saldo/pinjaman di form, semua saldo, transaksi, dan tabel.
- Setiap angka ringkas harus punya angka exact di halaman tujuannya.

**Umpan balik dan aksi (#117)**
- Setelah Catat transaksi tampil toast "Tersimpan" dengan aksi Batalkan; pindah saldo memakai toast tanpa Batalkan.
- Tombol tambah di halaman (`.float-add`) berlabel agar berbeda dari FAB Catat.
- Empty state selalu punya tombol aksi.
- Daftar Tagihan mengurutkan yang terlambat/belum dibayar lebih dulu; Beranda menampilkan jumlah terlambat.
- Riwayat diberi judul per hari.
- Kolom Rp menyediakan tombol cepat (000, +1rb, +10rb, +100rb, Hapus) dan menerima singkatan k/rb/jt; tanggal Catat default hari ini.
- Onboarding: kartu "Lengkapi N pengaturan" di Pengaturan.

**Baris tautan dan baris tunggal (#120, #121, #128)**
- Baris yang seluruhnya tautan memakai `.link-row`: tanpa biru bergaris bawah, dengan chevron. Ringkasan periode memakai tile ikon. Radius pil selalu `--r-pill`.
- Baris tunggal: subjudul dipotong elipsis, judul boleh 2 baris, angka kanan tidak menyusut, chip meta boleh membungkus, label panjang diringkas (mis. "Keluar"), dan sediakan ruang bawah untuk FAB.
- Nilai berlapis di rincian (frekuensi, tagihan) ditumpuk rata kanan.

**Halaman masuk (#119)**
- Latar `--grad` penuh, hero berisi merek dan slogan besar, formulir berupa bottom sheet (kartu mengambang di layar >=640px). "Simple modern", tidak ramai.
- `AuthSkeleton` meniru struktur ini. Petunjuk `kantong-authed` di localStorage menentukan skeleton saat `/api/me` dimuat: ada = kerangka shell, tidak ada = `AuthSkeleton`.

**PWA (#133)**
- `standalone`, `theme_color` `#4b4fd8`, `background_color` `#f4f5fb`, ikon biasa + maskable dari `frontend/icon-source.svg`. Perubahan warna merek harus ikut memperbarui nilai ini.


### Komponen input dan token tambahan (#147)
- Token: --gap-list, --pad-detail, --gap-detail, --gap-btn, --gap-chips, --chip-h, --badge-size, --alert-pad, --row-icon, --field-gap, --stepper-btn, --grid-cell, --inline-gap (alias skala --sp-*).
- Komponen (ui.tsx): Stepper, DayGrid, HourPicker, DateField, MonthStepper, PresetChips, FilterSheet, TimezonePicker, NoteChips; TextField: maxAmount, fill, reveal. Ketik adalah pilihan terakhir; rincian di development/input-ux-checklist.md.

### Pintasan (#161)
- Pintasan = jalan pendek ke aksi yang hampir pasti dimaksud; hanya mengisi nilai awal dan membuka sheet yang sudah ada. Jumlah dan keputusan uang tetap dari pemilik; server tetap penjaga aturan; selalu ada konfirmasi; tanggal bawaan hari ini; satu pintasan kontekstual per kartu.
- Tidak dijadikan pintasan: menjalankan Tutup Bulan, pengembalian pinjaman otomatis, persetujuan jatah otomatis, melewati dialog tutup kekurangan/pinjaman, hapus, bayar massal.
- Token: --shortcut-h, --shortcut-gap, --shortcut-pad, --shortcut-icon, --shortcut-note (alias skala yang ada). Daftar pintasan, mekanisme dan skenario uji di development/shortcut-checklist.md.

### Sheet, keyboard, banner (#166)
- Semua sheet (`Sheet` dan `PickerSheet`) memakai hook `useKeyboardInset`: `--kb` dari visualViewport menaikkan sheet di atas keyboard layar, dan kolom yang difokus di-scroll ke tengah. Sheet baru wajib memakai komponen ini, jangan menaruh sheet sendiri.
- Tinggi sheet maksimal `100dvh - --kb`. Bila isi setinggi itu (menyentuh tepi atas), sheet menjadi layar penuh: `data-full`, lebar 100%, tanpa sudut bulat. Sheet pendek tetap menempel bawah, sudut atas bulat.
- Uji keyboard tanpa HP: `?kb=1` (keyboard tiruan, khusus dev); emulasi DevTools tidak menampilkan keyboard.
- Banner peringatan (`.alert-bar`): link ber-padding `--sp-3`, sub-teks berjarak `--sp-1`; jangan terlalu rapat.


### Judul halaman (#173)

- Setiap halaman memakai PageTitle (judul + keterangan opsional, tanpa ikon dan tombol), dengan garis aksen pendek di atasnya. Jangan memakai kotak atau ikon karena terbaca sebagai konten.
- Tombol kembali disembunyikan lewat SHOW_BACK_LINK di Shell.tsx.