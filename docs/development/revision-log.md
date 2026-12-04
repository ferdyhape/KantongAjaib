# Revision Log — Kantong Ajaib

**Status:** Dokumen hidup · **Terkait:** [roadmap.md](roadmap.md), [checklist.md](checklist.md), [work-log.md](../archive/work-log.md)

Log untuk **pernyataan, revisi konsep, atau keputusan baru** yang muncul SELAMA development — bukan kemajuan (itu di [work-log.md](../archive/work-log.md)). Melanjutkan pola Riwayat Keputusan di spesifikasi, yang mencatat keputusan sebelum coding.

## Kapan Entri Wajib

- Pemilik menyatakan sesuatu yang mengubah atau memperjelas kebutuhan yang ada.
- Pengembang/agen menemukan kebutuhan yang ambigu atau bertentangan saat implementasi (JANGAN berasumsi; tanya dulu, lalu catat jawabannya).
- Keputusan desain teknis menyimpang dari [docs/architecture/](../architecture/).
- Perubahan lingkup.

**Urutan wajib:** tanya/klarifikasi → dapat jawaban → catat di sini → BARU lanjut menulis kode. Jangan menulis kode dulu lalu mencatat "sekadar formalitas".

## Setelah Mencatat

Entri HARUS dirambatkan ke dokumen sumber:
- Perubahan kebutuhan bisnis → perbarui modul PRD + tambah entri Riwayat Keputusan di spesifikasi.
- Perubahan data/arsitektur → perbarui dokumen arsitektur yang terpengaruh (ADR, ikhtisar, model data, diagram alur).
Berkas ini adalah INDEKS kronologis yang menunjuk ke perubahan itu, bukan pengganti.

## Cara Mengisi (terbaru dulu: sisipkan entri baru di ATAS, di bawah `---`)

```markdown
## YYYY-MM-DD — <topik singkat>

**Jenis:** keputusan · perubahan lingkup · dokumen/bagian dihapus/tidak berlaku · asumsi dicabut · lainnya
**Konteks:** apa yang dikerjakan saat hal ini muncul.
**Pernyataan/revisi:** persis apa yang dinyatakan atau diubah (kutip bila relevan).
**Keputusan:** hasilnya.
**Dokumen yang diperbarui:** tautan ke berkas PRD/arsitektur/spesifikasi yang tersentuh.
**Dampak kode:** berkas/modul yang perlu disesuaikan (bila kode sudah ada).
```

---
## #124 — Antarmuka saling terhubung: tautan dan halaman detail

- **Keputusan:** baris yang punya tujuan nyata menjadi tautan. Baru: `/tabungan/:id` (target, progres, mutasi, Ubah/Pindah) dan `/riwayat/:id` (rincian transaksi, batalkan). Riwayat memakai filter dari URL (`q`, `type`, `month`, `need_id`).
- **Backend:** `GET /transactions/{id}`, `GET /pockets/{id}/logs`, filter `need_id` pada daftar transaksi.
- **Juga:** `/kebutuhan/:id` (saldo, rincian, tagihan, transaksi terakhir) ditautkan dari Kantong Token, Tagihan dan Laporan. Tagihan tidak punya halaman sendiri; detailnya ada di sini.
- **Juga:** jarak bawah kartu saldo ber-aksi dan teks aksi dibuat lebih ringan.

- Tombol sekunder (.btn.soft pada tautan) kini berlatar putih, bayangan, teks aksen, dan chevron; paginasi Riwayat otomatis scroll ke atas.

- Baris Tabungan: jumlah dipindah ke bawah judul (tidak sesak di 360px). Skeleton disesuaikan: Tabungan, Riwayat (kepala hari + baris trx), serta skeleton khusus untuk detail kebutuhan, pecahan, dan transaksi. Stagger dibatasi 6 langkah; `.nav` diberi z-index.

- Addendum #124: baris Tabungan v2 (nominal+persen di bawah judul, chip Pinjaman bawaan di baris sendiri); kartu utama detail pecahan tanpa progress bar; skeleton ganda di Riwayat Periode dan Laporan dibenahi.

- Addendum #124: scan token seluruh halaman (hex hanya di tokens.css; literal tersisa hanya struktural). Keputusan UI/UX dikodifikasi di 04-design-system.md bagian 7 dan ditunjuk dari AGENTS.md; penanda Pinjaman bawaan di daftar Tabungan kini ikon.

## #125 Peningkatan UI/UX (empty/error state, pull-to-refresh, filter aktif, aksi detail, a11y)

- `EmptyState` dan `ErrorState` (ui.tsx) dipakai di semua halaman; error selalu punya tombol *Coba lagi*.
- Pull-to-refresh (`PullToRefresh`) di Beranda dan Riwayat.
- Riwayat: chip filter aktif yang bisa dihapus + Reset; filter tersimpan di URL; empty state khusus bila filter tak cocok.
- Detail transaksi: aksi *Bagikan* (Web Share, fallback salin). *Edit* sengaja tidak ada karena log append-only; koreksi lewat *Batalkan*.
- A11y: area sentuh tombol bulat >= 44px (`::after`), `:focus-visible` global.
- Validasi/keyboard numerik form Rupiah sudah ada sebelumnya.
- Skeleton ganda dihapus (kerangka umum saat start, lazy Laporan, bagian detail yang terisi menyusul); satu skeleton per halaman.
- Scroll ke atas saat pindah halaman; pull-to-refresh dipusatkan di Shell. Token baru `--touch-min` (44px).

- Isian (#126): label mengambang (di tengah saat kosong, naik dan mengecil saat fokus atau terisi); nilai 14px reguler (bukan tebal/besar); cincin fokus lembut; error ber-ikon; nonaktif redup. Select dengan >7 opsi (atau sheet) menjadi lembar pilihan dengan kolom cari (PickerSheet); tanggal jatuh tempo memakai lembar pilihan; kolom cari punya tombol hapus; ikon Bagikan diperbaiki (tombol flex).

- Teks panjang dan data besar (#127): `StressSeeder` (`php artisan db:seed --class=StressSeeder` setelah DemoSeeder; akun stress@kantongajaib.test / password) membuat ~600 transaksi dengan judul/catatan pendek-panjang, kata tanpa spasi, emoji, dan HTML. Perbaikan: judul transaksi dibatasi 159+… (sebelumnya 500 saat catatan 200 karakter), alasan PocketLog dibatasi 254+…, baris Riwayat/Tagihan/Laporan/detail membungkus dan memotong 2 baris, kolom nama tabel Laporan lengket dan membungkus, legenda grafik dipotong dan disembunyikan bila >8 kebutuhan, grid detail `minmax(0,1fr)`, teks mojibake di KantongPage/KebutuhanDetail dibetulkan.

## #143 · Kurangi teks: lencana jumlah dan peringatan terlambat

- Arahan pemilik: kurangi teks yang tidak perlu; bila bisa diwakili ikon/angka, wakili; baru bila tak bisa semuanya, baris kedua.
- Beranda: 'Jatah token bulanan' tanpa deskripsi; 'Tagihan bulan ini' satu baris dengan lencana jumlah belum dibayar (`count-badge`, bulat seperti lonceng); 'Tutup bulan {periode}' satu baris.
- Tagihan terlambat jadi peringatan di atas Beranda (`alert-bar`, tautan ke /tagihan). Tombol X menyembunyikan lewat `sessionStorage` (muncul lagi setelah browser ditutup dan dibuka).
- Dana tagihan dan 'terlambat' tidak lagi di kartu; dana tetap di halaman Tagihan.

## #142 · Baris dengan tautan judul bisa diketuk penuh

- Temuan scan R3: tautan judul di baris hanya setinggi 16px. `.row-link::after` meregang ke seluruh baris; tombol/tautan lain di baris tetap di atasnya.

## #141 · Tombol sekunder lebar seragam

- Temuan pemilik: tombol di bawah kartu tidak seragam (ada ikon di depan, ada chevron, ada yang tanpa ikon; jarak ke kartu 10/20/28px).
- Aturan: tombol `btn wide soft` memakai chevron di belakang hanya bila membuka halaman lain; tombol aksi (sheet, batalkan, bagikan, simpan) tanpa ikon. Tidak ada ikon di depan.
- Jarak tombol ke kartu/daftar di atasnya selalu `--sp-3`; di dalam kartu mengikuti `gap` kartu (`--sp-4`).
- Kode: ikon di 'Tarik dari Kantong Sisa' dan 'Bagikan' dihapus; CSS `.page-in > .btn.wide.soft` dan `.card > .chart-box`. Skrip audit: `frontend/e2e/ui-audit.mjs` dan `btn-audit.mjs`.

## #140 · Baris kartu data: satu teks

- **Keputusan pemilik:** kartu baris yang mewakili satu data sebaiknya hanya satu teks (nama + nominal sebaris); baris teks kedua (small, chip) hanya bila terpaksa dan informasinya memang perlu di situ. Perluasan #137.
- Penerapan: Tabungan (persen/"Tanpa target"/"Hasil hemat terkumpul"/"Perlu dikembalikan" dibuang, progres tetap sebagai bilah; tombol Tarik Kantong Sisa menjadi tombol lebar di bawah baris), Kantong (catatan frekuensi hanya bila "habis"), Kebutuhan (jenis dan "per token" dibuang; ada di detail), Beranda dan Pengaturan (keterangan kecil dibuang), Pengingat dan Tutup Bulan (jatuh tempo menjadi nilai kanan; "Masuk ke Kantong Sisa" pindah ke judul bagian), ringkasan periode ("A → Kantong Sisa"), Riwayat periode ("Pemasukan/Keluar" dibuang; saldo "Awal" hanya di halaman saldo penuh), Jatah ("Tabungan" dibuang). Dipertahankan karena perlu: jatuh tempo di Tagihan, pilihan awal Jatah, "Dibatalkan" di Riwayat/Log, rincian token di butir Jatah.

## #139 · Audit kepatuhan UI: perbaikan temuan statis

- **Konteks:** pemilik meminta audit penuh berdasar ui-compliance-checklist.md; agen menjalankan sampai selesai, tanpa commit sebelum direview pemilik.
- Temuan statis (G04, G09, G17, G24) diperbaiki: line-height mentah di .row-meta .chip memakai token; tinggi isian .fld memakai token; halaman Laporan, Riwayat periode (daftar, detail, saldo), dan Pengaturan memakai ErrorState dengan Coba lagi (sebelumnya skeleton selamanya atau teks mentah saat gagal/404); dokumen tema disesuaikan dengan kenyataan (tidak ada mode gelap dan atribut data-* sementara ini).
- Hasil pindai browser 360px (akun demo): area sentuh kecil (tautan Kembali, "Lihat semua", tombol kecil, chip, tautan tabel, baris Jatah) diperluas ke 44px tinggi lewat `::after` tanpa mengubah tampilan; teks `small` di baris transaksi memakai `--fs-xs` (sebelumnya 11,67px bawaan browser).
- Temuan stres (360px, akun stres): grafik Laporan melebar di 320px (`.chart-box` diberi `min-width:0`); opsi segmented 32px menjadi 44px; nama kebutuhan di tabel laporan dipotong 2 baris dan tidak tebal (hanya baris Total); h1 tersembunyi ditambahkan di halaman Pengaturan, Kebutuhan, Kantong dan detail kantong.
- Temuan visual/stres per halaman dicatat di checklist bagian 6.

## #138 · Aturan UI lengkap dan ikon di halaman non-detail

- **Keputusan pemilik:** aturan UI/UX dilengkapi (prioritas info dan pemecahan halaman, hierarki tombol, tautan, teks panjang, kerapian layout) dan ditulis di 04-design-system.md. Tambahan: bila teks bisa diwakili ikon yang akrab, wakilkan dengan ikon di halaman non-detail agar ringkas tapi informatif; halaman detail tetap lengkap.
- Scroll: halaman baru dimuat dari atas; saat Back boleh kembali ke posisi sebelumnya atau tetap di atas (sudah berlaku di Shell).
- Tipografi: tidak semua teks tebal; ukuran dan bobot mengikuti prioritas info, tidak dipaksakan; semuanya wajib lewat token (--fs-*, --fw-*, --lh-*).
- Aturan UI dari #117-#121, #128, #133 yang sebelumnya hanya di log ini dipindahkan ke 04-design-system.md (bagian 'Aturan yang dipindahkan dari revision-log').
- Penerapan: teks panjang pada hero/detail dipotong 2 baris, tautan rincian memakai warna aksen tanpa garis bawah (CSS). Penerapan ikon pada meta baris dilakukan lewat audit per halaman.

## #137 · Induk ringkas, rincian di halaman sendiri

- **Keputusan pemilik (prinsip tetap, berlaku untuk seluruh aplikasi):** jangan pernah memaksa isi masuk ke halaman atau kartu hingga sesak. Alternatifnya, buat halaman rincian; halaman induk hanya menampilkan yang penting dan sederhana, semua keterangan di rincian.
- Penerapan pada Log: baris daftar hanya memuat asal → tujuan, jenis · jam, dan nominal; alasan, referensi, tanda, dan tautan terkait pindah ke halaman baru `/log/:id` (API baru `GET /api/log/{id}`). Bagian "Mutasi terakhir" di halaman induk (Kantong, kebutuhan) dibatasi 3 entri dengan "Lihat semua".
- Audit (hasil): Laporan dipecah, parent hanya grafik + "Lihat tabel rincian" ke `/laporan/:bagian` (filter di URL). Saldo kantong di Tutup Bulan dan Riwayat periode menampilkan 4 teratas + "Lihat semua N kantong" ke `/tutup-bulan/saldo` dan `/riwayat-periode/:id/saldo`. Transaksi terakhir di detail Kebutuhan dibatasi 4, Mutasi terakhir di detail Kantong 4. Pintasan Beranda ganjil melebar penuh. Judul ganda "Notifikasi" di Pengaturan dibedakan.
- Audit tautan: semua valid; kebutuhan di detail transaksi kini menuju `/kebutuhan/:id`.
- Audit token: token baru `--fld-h`, `--ctl-h`, `--chart-h`, `--deco-l`, `--deco-s`; `--ink-3` tak terdefinisi diganti `--ink-2`; fallback `#888` diganti `currentColor`; CSS `.log-reason` yang tak terpakai dihapus. Prinsip dicatat di 04-design-system.md dan komentar tokens.css.

## #136 · Log perpindahan terlihat di semua tempat yang relevan

- **Keputusan pemilik:** semua perpindahan harus tampil jelas. Bila perlu halaman baru, buat; hubungkan dengan sederhana ke halaman yang ada (mis. log Dompet Utama muncul di `/kantong/utama`).
- Temuan: Pindah (`/api/transfers`) hanya menulis log kantong, tidak membuat transaksi, jadi tidak ada di Riwayat. Log hanya terlihat di detail pecahan tabungan; `/api/log` (daftar kronologis, #43) belum punya layar.
- Halaman baru `/log` (Log perpindahan): daftar kronologis dengan filter kantong, jenis peristiwa, dan periode (disimpan di URL), pagina, serta rincian asal → tujuan. Komponen daftar log dipakai bersama.
- Tersambung ke: `/kantong/utama`, `/kantong/sisa`, `/kantong/token` (tombol Log + mutasi terakhir), detail pecahan tabungan, detail kebutuhan, Tabungan, Beranda (tautan), Riwayat (tautan). Tiap tautan membawa filter kantong yang sesuai.
- Tata letak ulang (umpan balik: terlalu sesak): baris memakai pola `.trx` seperti Riwayat, dikelompokkan per hari (Hari ini/Kemarin/tanggal); judul = asal → tujuan, baris kedua jenis · jam, alasan dipotong satu baris; nominal bertanda +/- bila dilihat dari satu kantong. Filter ringkas (Kantong penuh lebar, Jenis + Bulan sejajar), kalimat pengantar dan chip filter dihapus; satu tombol "Hapus semua filter".
- API: `/api/log` dan `/api/pockets/{id}/logs` kini mengembalikan nama kantong asal/tujuan dan arah relatif terhadap kantong yang dilihat. Log tetap append-only; tidak ada transaksi baru yang dibuat.

## #135 · Uji end-to-end dengan Playwright

- **Keputusan pemilik:** tes E2E mencakup semua, berurutan dan bertahap: alur inti (login, catat transaksi, jatah, tutup bulan), lalu smoke test semua halaman, tampilan HP, mode gelap, dan PWA. Tujuannya tidak ada bug.
- `@playwright/test` dipasang di `frontend` (folder `frontend/e2e`, perintah `npm run e2e`). Vitest tetap untuk unit test.
- DB terpisah `kantong_ajaib_e2e` (berkas `backend/.env.e2e`, tidak di-commit) agar data lokal tidak tersentuh; di-reset dan di-seed (`DemoSeeder`) sebelum tes.
- Playwright menyalakan sendiri backend (`php artisan serve` pada port khusus) dan Vite (proxy ke port itu).
- Bug yang ditemukan tes diperbaiki di kode aplikasi dan dicatat; tes tidak dilonggarkan demi lolos.

## #134 · Rancangan deploy ke aaPanel

- **Keputusan pemilik:** server aaPanel (situs `/www/wwwroot/kantong-ajaib.ferdyhape.com`, PHP 8.3), SSH sebagai `hapeworld`; situs lain di server tidak boleh diubah. Kata sandi DB diisi pemilik sendiri.
- Root situs menjadi `backend/public`; build SPA disalin ke situ. Aturan Nginx per-situs ada di `deploy/nginx-rewrite.conf` (API/Sanctum ke Laravel, sisanya SPA, PWA no-cache).
- GitHub Actions (`deploy.yml`, saat merge ke `main`): build di runner, rsync via SSH (`.env` dan `storage` milik server tidak ditimpa), lalu `deploy/release.sh` menjalankan migrasi dan cache.
- `disable_functions` PHP global tidak diubah; artisan dijalankan dengan `-d disable_functions=`.
- `deploy/server-setup.sh` (sekali jalan, hanya menyentuh situs ini): izin, `.env` (APP_KEY dibuat di server, `DB_PASSWORD`/`MAIL_*` kosong), rewrite, cron scheduler dan backup harian 14 hari.
- Perbaikan pasca-deploy: `location = /` di Nginx memaksa `/` melayani SPA (tanpa ini `index.php` menampilkan halaman Laravel). Data dummy lokal disalin ke DB server (akun demo/stress masih ada; harus diganti).
- Pembaruan PWA di HP: `registerType: 'autoUpdate'`. Frontend: HP mengecek `sw.js` (no-cache) saat aplikasi dibuka, mengunduh versi baru di latar belakang, aktif setelah aplikasi ditutup-buka atau dimuat ulang; tanpa instal ulang. Backend: `/api` tidak pernah di-cache sehingga berlaku seketika; selama deploy (beberapa detik) API membalas 503. Risiko kecil: tampilan lama bisa sebentar bertemu API baru bila perubahan tidak kompatibel.

## #133 · PWA dapat dipasang

- **Keputusan pemilik:** PWA harus benar-benar siap (sebelumnya hanya manifest minimal tanpa ikon, jadi belum bisa dipasang).
- Ikon dibuat dari `frontend/icon-source.svg` (huruf K di atas gradien merek) lewat `npx pwa-assets-generator`; hasilnya (`pwa-*.png`, `maskable-icon-512x512.png`, `apple-touch-icon-180x180.png`, `favicon.ico`) dipindah ke `frontend/public` dan di-commit. Favicon lama (logo bawaan Vite) diganti.
- Manifest lengkap: nama, deskripsi, `standalone`, `theme_color` `#4b4fd8`, `background_color` `#f4f5fb`, ikon biasa + maskable. `index.html` memuat `theme-color` dan `apple-touch-icon`.
- Service worker online-first: hanya kerangka SPA yang di-cache; `/api` dan `/sanctum` tidak pernah di-cache dan dikecualikan dari navigasi fallback (data keuangan dan sesi tidak boleh basi atau bocor setelah keluar). Pembaruan otomatis.
- Untuk Nginx: `sw.js`, `registerSW.js`, dan `manifest.webmanifest` jangan di-cache lama (`Cache-Control: no-cache`). Masuk ke panduan deploy.

## #132 · Variasi warna terbatas (semantik + ikon token) dan navbar membulat

- **Keputusan pemilik:** perlu variasi warna tapi tidak ramai. Dasar tetap netral + ungu; warna semantik hanya untuk makna uang (hijau masuk, merah keluar/terlambat, kuning peringatan); ikon token/kebutuhan diberi satu dari enam warna pastel tetap.
- Token baru `--tok-1..6` (indigo, teal, amber, violet, pink, biru), sengaja tanpa hijau/merah. Warna dipilih stabil dari `need_id % 6` (`tokPalet` di `theme.ts`): kebutuhan yang sama selalu berwarna sama di Riwayat dan Kebutuhan.
- Navbar bawah kembali bersudut atas membulat (`--r-card`); jarak konten ke navbar seragam 76px.

## #131 · Tombol kembali mengikuti asal masuk + layout notifikasi

- **Keputusan pemilik:** tombol kembali di halaman sub harus menunjukkan dari mana pengguna masuk (bukan induk tetap). Berlaku untuk semua halaman sub yang punya induk.
- Label diambil dari halaman sebelumnya (`Shell.tsx` `originLabel`); induk statis (`backTarget`) jadi cadangan untuk tautan langsung/refresh, atau bila asal adalah halaman detail lain.
- Daftar notifikasi didesain ulang (grup per hari, satu kartu, ikon per jenis, jam di kanan atas); jarak header-grup-kartu harus token (--sp-2/3), setara halaman lain.

## #130 · Fase 9 Notifikasi: lingkup dan nilai bawaan

- **Keputusan pemilik:** sekaligus di dalam app dan email SMTP (termasuk ringkasan harian); semua jenis termasuk yang usulan, nilai bawaan dari saya.
- Grup dan jenis (notification_groups, notification_types) adalah data di DB (di-seed), bukan kode. Preferensi dua tingkat (grup lalu jenis) di notification_prefs: mati / app / app+email, plus jam kirim dan penanda penting per jenis.
- Daftar notifikasi (notifications) punya status baca, tautan, dan kunci dedup per jenis per periode (atau per aturan frekuensi sendiri). Hanya informasi, tidak mengubah data.
- Pemicu dihitung server lewat perintah terjadwal tiap jam (notifications:run). Email penting dikirim langsung pada jam kirim; sisanya dikumpulkan jadi ringkasan harian. Tanpa timezone email tidak dikirim. Email tanpa total saldo.
- Nilai bawaan: tinggal sedikit 20%, Tekor menipis 30%, Dompet Utama rendah 10% dari gaji perkiraan (nonaktif jika kosong), jatuh tempo H-3 dan H-0 lalu H+1, pinjaman tiap 7 hari. Penting: pinjaman, Tekor habis, jatuh tempo, Tutup Bulan.

## #129 · Audit design token + dokumentasi keputusan desain

- Audit: tidak ada hex/rgba di luar `tokens.css`; bobot huruf dan z-index sudah lewat token (`--fw-*`, `--z-*`). Literal hanya untuk struktur.
- `04-design-system.md` dirapikan: bagian ganda dihapus, ukuran huruf dan warna disamakan dengan `tokens.css`, ditambah aturan z-index, bobot, Switch, modal Hitung token + frekuensi di Jatah, dan jarak atas halaman.

## #128 · Pengingat frekuensi token di butir Jatah (opsional) + perapian toggle

- **Keputusan:** frekuensi ditempel pada butir jatah saat tokenisasi (bukan pada Kebutuhan), karena pembagian tiap bulan bisa berbeda. Diatur di modal "Hitung token" lewat sakelar "Jadikan pengingat frekuensi"; isian Berapa kali / Setiap / Satuan dipakai bersama.
- Kolom opsional freq_times/freq_every/freq_unit di allotment_items; ikut tersalin ke jatah salinan/templat. Murni informasi, tidak memengaruhi perhitungan.
- GET /api/needs?today= menurunkan freq_* dan freq_used dari butir jatah periode berjalan; freq_used = token transaksi non-batal dalam jendela bergulir (hari=1, minggu=7, bulan=30 hari).
- Chip "Sisa n / Habis" di Kantong Token, baris Frekuensi (hanya baca) di detail Kebutuhan, dan pengingat di Catat.
- Rincian detail: nilai berlapis (frekuensi, tagihan) ditumpuk rata kanan.
- Toggle: knob dipusatkan vertikal dan geser penuh sampai tepi kanan.
---
---
## #121 · 2026-12-02 · Aturan baris tunggal (anti sesak/tumpang tindih)

- **Keputusan:** teks kiri baris dipotong (subjudul ellipsis, judul boleh 2 baris), angka kanan tidak menyusut, chip meta boleh membungkus; label baris periode diringkas jadi Keluar; ruang bawah untuk FAB.

---
## #120 · 2026-12-02 · Riwayat periode dirapikan, audit token, seeder demo 5 bulan

- **Keputusan:** baris periode jadi tautan penuh bergaya .link-row (tanpa biru bergaris bawah) dengan label Pengeluaran dan chevron; ringkasan periode memakai tile ikon.
- **Audit token:** tidak ada warna/font hardcoded; 2 radius 999px diganti --r-pill.
- **Seeder:** DemoSeeder kini membuat 5 bulan (gaji, jatah, ~200 transaksi, tagihan, tabungan), 4 periode ditutup, bulan ini terbuka. Wajib migrate:fresh --seed --seeder=DemoSeeder.

---
## #119 · 2026-12-02 · Halaman masuk modern + skeleton sesuai

- **Pernyataan pemilik:** login dibuat lebih menarik tapi tetap sesuai design token; skeleton login harus sesuai halaman login, bukan skeleton konten. Revisi: terlalu ramai → "simple modern", bukan simple kuno.
- **Keputusan:** latar gradien `--grad` penuh, hero berisi merek + slogan besar, formulir berupa bottom sheet (kartu mengambang di layar ≥640px). `AuthSkeleton` meniru struktur ini. Petunjuk `kantong-authed` di localStorage menentukan skeleton saat `/api/me` dimuat: ada → kerangka shell, tidak ada → `AuthSkeleton`.
- Belum diverifikasi visual (dev server tidak terjangkau saat dikerjakan).

---
## #118 · 2026-12-02 · Nominal sekunder diringkas

- **Pernyataan pemilik:** nominal yang sifatnya sekunder boleh diringkas (Rb, Jt, dst) agar elemen rapi, tanpa menghilangkan akses ke angka exact.
- **Uji primer:** exact bila (1) jumlah yang dibayar/dipindah/dicatat, (2) jawaban utama halaman, atau (3) dibandingkan dengan angka lain di layar. Lolos ketiganya = sekunder.
- **Keputusan:** `rp()` default exact; `rpShort()` hanya lewat `<Amt>` (nominal lengkap di `title` dan `aria-label`; `tap` untuk ketuk-buka exact). Diringkas: dana Tagihan dan total grup Kantong (Beranda), Saldo Dompet Utama (Jatah), Pemasukan (Riwayat periode), perkiraan tagihan, kembalian/tekor/susulan (Laporan, susulan bisa diketuk), ambang Kantong Sisa. Tetap exact: "Awal" per kantong, hint saldo/pinjaman di form, semua saldo, transaksi, dan tabel.
- Tiap angka ringkas punya exact di halaman tujuan (Tagihan, halaman Kantong, detail periode, Pengaturan).

---
## #117 · 2026-12-02 · Peningkatan UX

- Toast "Tersimpan" dengan aksi Batalkan setelah Catat transaksi (memakai reverseTransaction); pindah saldo memakai toast tanpa batal.
- Kerangka shell + skeleton saat auth dimuat (bukan spinner kosong).
- Tombol tambah halaman (.float-add) berlabel agar beda dari FAB Catat; empty state punya tombol aksi.
- Tagihan: urut terlambat/belum dulu; Beranda menampilkan jumlah terlambat.
- Riwayat: judul per hari.
- Onboarding Pengaturan (kartu "Lengkapi N pengaturan") dan pull-to-refresh (sentuh, tarik >90px).
- Kolom Rp: tombol cepat (000, +1rb, +10rb, +100rb, Hapus) dan singkatan k/rb/jt; tanggal Catat default hari ini.
- Ditunda: mode gelap (butuh palet gelap penuh).

---

## 2026-12-02 - Audit design token dan konsistensi halaman (#116)

- Skeleton diganti per halaman (`Skeletons.tsx`): meniru layout asli (hero, bagian, baris, kelompok pengaturan), bukan generik. `PageSkeleton` lama sudah tidak dipakai.

- Konteks: permintaan pemilik agar semua halaman memakai design token dan konsisten, lewat pemindaian menyeluruh.
- Temuan awal: warna dan bayangan sudah lewat token; yang masih mentah adalah radius (3 sampai 24px), jarak (px), ukuran ikon dan tombol (28 sampai 56px), bobot huruf, letter-spacing, line-height. Ada dua token tak terdefinisi yang saya pakai di #114/#115 (--fs-sm, --text-2).
- Keputusan: tambah token --r-xs/sm/md/lg/sheet/pill, --size-xs/s/m/l/xl/xxl, --w-narrow/--w-page; ganti nilai mentah ke token terdekat (selisih visual maksimum 2px); perbaiki dua token tak terdefinisi. Hanya CSS dan satu penyesuaian TSX bila ditemukan.
- Nilai 1px (garis) dan dimensi khusus (tinggi grafik 220px, skeleton) tidak ditokenkan.
- Konsistensi navigasi: tombol kembali kini satu mekanisme di Shell untuk semua halaman detail (kantong, tagihan, tutup bulan, laporan, riwayat, riwayat periode, detail periode); sebelumnya hanya halaman Kantong yang punya. Kebutuhan juga memakai tombol kembali ke Pengaturan (breadcrumb dihapus). Tab utama (Beranda, Jatah, Tabungan, Pengaturan) tidak punya tombol kembali.
- Skeleton diganti komponen PageSkeleton yang meniru bentuk halaman (kartu hero + baris berikon) dengan kontras jelas dan efek sapuan; sebelumnya blok abu hampir tak terlihat. Dipakai di semua halaman. Skeleton memanjang sampai ke bawah layar dan selama tampil halaman dikunci tidak bisa digulir.
- Alat uji loading (hanya dev): parameter URL ?loading=2000 menahan semua GET selama 2 detik, ?loading=hold menahan tanpa batas, ?loading=off mematikan; tersimpan di sessionStorage. /api/me dikecualikan agar login tidak tertahan. Tidak aktif di build produksi.
- Umpan balik muat: hanya skeleton (bilah progres global sempat dicoba lalu dibuang atas keputusan pemilik karena terasa kuno), untuk Tabungan, Kebutuhan, dan Riwayat periode yang sebelumnya kosong saat memuat (Riwayat periode bahkan sempat menampilkan state kosong palsu).

## 2026-12-02 - Kantong di Beranda dikelompokkan, tiap kelompok punya halaman (#115)

- Konteks: grid ubin menampilkan semua kantong, termasuk tiap kebutuhan; makin banyak kebutuhan makin panjang. Kebutuhan bayar langsung (mis. Sewa kos) ikut tampil dengan saldo 0 padahal tidak punya kantong token (keputusan 27).
- Keputusan pemilik: kebutuhan masuk kelompok Kantong Token. Beranda hanya menampilkan kelompok: Dompet Utama, Kantong Token, Kantong Sisa, Kantong Tekor (hanya bila ada), Kantong Tabungan; masing-masing satu baris ringkas ke halaman detail.
- Halaman baru /kantong/:kind (utama, token, sisa, tekor). Kantong Token punya pencarian dan tombol Tampilkan lebih banyak (20 per tampilan) serta menyembunyikan kebutuhan bayar langsung. Tabungan memakai halaman /tabungan yang sudah ada.
- Kantong Tekor selalu tampil; bila belum dibuat barisnya mengarah ke Kebutuhan. Seeder demo kini membuat Kantong Tekor (2 token) agar terlihat.
- Hanya frontend dan seeder.

## 2026-12-02 - Kalkulator token di form Jatah (#114)

- Konteks: pembagian token sulit dihitung manual (makan 2x sehari, galon 2 minggu sekali, susu 3x seminggu).
- Keputusan pemilik: alat ada di form Jatah (tambah dan ubah butir), hasilnya mengisi jumlah token otomatis; pembulatan memakai jumlah hari periode, ke atas.
- Rumus: token = ceil(kali x hari periode / (setiap x hari per satuan)); satuan hari=1, minggu=7, bulan=jumlah hari periode. Contoh Desember (31 hari): makan 2x/hari = 62; susu 3x/minggu = 14; galon 1x/2 minggu = 3.
- Hanya frontend; backend tidak berubah (jumlah token tetap divalidasi server).

## 2026-12-02 - Halaman Riwayat berfilter, tombol tambah melayang, aksi kartu rata kanan (#113)

- Konteks: pemilik menilai riwayat hanya di Beranda akan memanjang jika data ribuan; tombol + tidak boleh kehilangan posisi kanan-bawah; tombol aksi kartu utama rata kanan.
- Aksi Riwayat di kartu utama kini membuka /riwayat (bukan anchor). /riwayat memakai paginasi 20 per halaman dengan filter jenis, bulan kejadian, dan pencarian judul/catatan (param type, month, q; hanya aktif bersama page).
- Tombol tambah (Tabungan/Jatah/Kebutuhan) kembali melayang kanan-bawah di atas navigasi; override #112 dicabut.
- Skeleton ditambahkan juga pada kartu utama Beranda saat memuat.

## 2026-12-02 - Perapian navbar dan Beranda (#112)

- Navbar jadi 5 slot sejajar (Beranda, Jatah, +, Tabungan, Pengaturan); ikon pengaturan diganti slider; ikon grafik baru untuk Laporan.
- Grid tile kantong 3 kolom agar tidak ada baris yatim; tautan Beranda dikelompokkan; jarak antarbagian memakai --sp-5.
- Tombol tambah halaman tidak lagi melayang (menumpuk dengan FAB); teks Memuat diganti skeleton; rute tak dikenal diarahkan ke Beranda.
- Dicatat setelah kode (terlewat di commit a41e6ec).

## 2026-12-02 - Perapian UI/UX seluruh halaman (#111)

**Pernyataan pemilik:** tidak semua data asal ditampilkan; pertimbangkan hierarki, highlight, halaman detail, paginasi dan tombol Lihat semua; aksi berupa teks mentah (mis. Kelola kebutuhan) diganti ikon; tambah umpan balik (loading, animasi) agar tidak terkesan ala kadarnya. Acuan: docs/frontend-reference dan design token.

**Keputusan:** (1) Beranda: riwayat dibatasi 5 baris + Lihat semua ke halaman /riwayat berpaginasi (GET /api/transactions?page=); Laporan dan Riwayat periode menjadi pintasan ikon ringkas, bukan baris tautan bertumpuk. (2) Aksi teks diganti tombol ikon beraria-label. (3) Daftar diarsipkan dilipat. (4) Laporan dibagi per bagian dengan pilihan Tren, Selisih, Saldo. (5) Umpan balik: kerangka pemuat (skeleton), transisi halaman, efek tekan, masuk bertahap; semua dimatikan oleh prefers-reduced-motion. (6) Radius px mentah diganti token.

## 2026-12-02 - Lingkup Fase 8: Laporan lintas periode

- **Jenis:** Keputusan (jawaban pemilik atas tiga asumsi PRD 11)
- **Keputusan (#110):** (1) Rentang periode: pilihan cepat 3, 6, 12 periode terakhir (bawaan 6) DAN pilihan bebas periode awal dan akhir. (2) Periode yang sedang berjalan ikut ditampilkan dan ditandai sementara. (3) Tombol tampilkan menurut tanggal kejadian ikut versi pertama (US4): hanya mengubah tampilan, potret ringkasan dan data tidak berubah; tanpa tombol, angka memakai periode pencatatan dan sel yang memuat catatan susulan ditandai dengan jumlah dan nominalnya. (4) Pustaka grafik mengikuti #91 (Chart.js + react-chartjs-2). (5) Laporan A (tren per kebutuhan), C (pola selisih), D (perkembangan saldo), tabel dan grafik; B dan E ditunda (#83).
- **Dokumen yang diperbarui:** revision-log, roadmap (Fase 8), PRD 11 (asumsi menjadi resolved).
- **Dampak kode:** ReportController dan service laporan (hanya baca), SPA layar Laporan, dependensi chart.js dan react-chartjs-2, tes Pest dan Vitest.

---

## 2026-12-02 - Lingkup Fase 7: Tutup Bulan dan riwayat

- **Jenis:** Perubahan lingkup (permintaan pemilik: "Penuh sesuai PRD")
- **Keputusan (#109):** (1) Tutup Bulan manual, hanya boleh sesudah tanggal akhir periode lewat, sasarannya periode disetujui tertua yang belum ditutup; tidak bisa dibatalkan, koreksi lewat entri susulan (assumed, confirm). (2) Satu transaksi basis data: sisa token tiap kebutuhan dan sisa Tekor dipindah ke Kantong Sisa (event pindah, alasan Tutup Bulan), pecahan sisa Dompet Utama dijalankan (Sisa Utama tidak menghitung pemasukan bertanggal periode baru, #71; bagian yang tidak dibagi terbawa otomatis), closed_at diisi, potret ringkasan disimpan di tabel period_closings (JSON, tidak diubah lagi). (3) Tagihan token yang belum dibayar: pemilik memilih bayar dulu (di layar Tagihan) atau menyetujui lanjutkan konversi; server menolak penutupan tanpa persetujuan itu dan menandai tagihannya "belum dibayar saat periode ditutup" di potret. (4) Ringkasan memuat pemasukan (tanpa Saldo Awal), pengeluaran per kategori, kembalian, tekor, token tambahan, pinjaman diambil/dikembalikan, tagihan tetap, saldo awal/akhir tiap kantong, dan perbandingan dengan periode sebelumnya (atau "tidak ada" bila periode pertama). (5) Saran Kantong Sisa hanya muncul bila ambang kantong_sisa_threshold diisi dan terlampaui. (6) Kunci periode: transaksi yang tercatat di periode tertutup tidak bisa dibatalkan; entri susulan tercatat di periode pencatatan dengan penanda susulan. (7) Ekspor CSV riwayat disertakan; PDF ditunda karena butuh dependensi baru (ADR-001) dan belum disetujui pemilik.
- **Dokumen yang diperbarui:** revision-log, roadmap (Fase 7).
- **Dampak kode:** migrasi period_closings; PeriodClosing (service) dan PeriodClosingController; kunci pembatalan di TransactionController; SPA layar Tutup Bulan dan Riwayat; DemoSeeder; tes Pest dan Vitest.

---

## 2026-12-01 - Nominal tanpa NaN dan titik ribuan otomatis

- **Jenis:** Revisi (permintaan pemilik)
- **Pernyataan/revisi:** Tidak boleh pernah tampil NaN; setiap isian nominal uang harus otomatis diberi titik ribuan ala Indonesia (10.000); semua halaman wajib memakai design token secara konsisten.
- **Keputusan (#108):** (1) Satu pemformat rupiah bersama money.ts (nilai tidak valid tampil Rp 0). (2) Semua TextField berawalan Rp menampilkan titik ribuan sambil menyimpan angka murni. (3) Palet kategori dan warna kantong dipusatkan di token --cat-1..6 dan 	heme.ts, urutan sama di semua halaman. (4) Sisa warna, bayangan, dan ukuran huruf mentah di index.css dipindah ke token. (5) Perbaikan bug: API tagihan mengirim fund sebagai string sedangkan SPA membaca fund.total (penyebab NaN di layar Tagihan).
- **Dokumen yang diperbarui:** revision-log.
- **Dampak kode:** money.ts, 	heme.ts, ui.tsx, 	okens.css, index.css, halaman Beranda, Jatah, Kebutuhan, Tabungan, Tagihan, Riwayat, Catat.

---

## 2026-12-01 - Lingkup Fase 6: Biaya tetap

**Jenis:** perubahan lingkup
**Pernyataan/revisi:** pemilik: "oke, lanjut, pastikan masih sesuai dengan acuan dokumen". Atas pertanyaan lingkup, pemilik memilih: cakupan "Daftar tagihan + dana tagihan + reminder semua tindakan"; status dibayar "Setuju usulan PRD"; tagihan tanpa perkiraan "Setuju, tidak dihitung"; dan dua butir Fase 5 yang tertunda dikerjakan lebih dulu.
**Keputusan:** Keputusan #107. (1) Status "sudah dibayar" = ada transaksi aktif (tidak dibatalkan) untuk kebutuhan itu di periode berjalan: Keluar untuk cara bayar langsung, pakai token untuk cara bayar token; membatalkan transaksi mengembalikan status belum dibayar. (2) Pembayaran langsung memakai transaksi Keluar dengan need_id biaya tetap (kategori diambil dari kebutuhan, nominal bebas); kekurangannya memakai dialog penutup tanpa Dompet Utama sebagai sumber. (3) Jatuh tempo = tanggal kalender di dalam periode; tanggal 29-31 jatuh di hari terakhir bulan pendek; boleh diubah untuk periode berjalan saja lewat tabel bill_due_overrides. (4) Dana tagihan = jumlah perkiraan biaya tetap langsung yang belum dibayar; tanpa perkiraan tidak dihitung; uang tidak ditahan. (5) Reminder dihitung di server (BillFund::guard) dan dijalankan sebelum Pindah dari Dompet Utama, persetujuan dan penambahan jatah, Keluar (Other), serta tekor atau token tambahan yang mengambil dari Dompet Utama; pembayaran tagihan itu sendiri tidak memicu reminder. Server menjawab 409 berisi tagihan, dana tagihan, dan saldo sesudah tindakan; tindakan diulang dengan confirm_bill_reminder=true dan log ditandai reminder_tagihan. Reminder per tagihan sekali per hari (bill_reminders); tindakan berikutnya hari itu jalan tanpa dialog tetap dengan penanda. (6) Layar Tagihan baru di /tagihan, dibuka dari kartu di Beranda. (7) Dua butir Fase 5: tombol "kurangi jatah" di dialog pinjaman, dan Pindah di sheet Catat.
**Dokumen yang diperbarui:** roadmap.md (Fase 6). PRD 07 tidak berubah.
**Dampak kode:** migrasi bill_due_overrides dan bill_reminders; BillFund, BillController; penjaga reminder di TransactionController, TransferController, AllotmentController; SPA layar Tagihan, dialog reminder, kolom perkiraan di form kebutuhan; tes Pest dan Vitest.

---
## 2026-12-01 - Seeder data uji

**Jenis:** perubahan lingkup
**Pernyataan/revisi:** pemilik: "sambil buatkan seeder deh agar bisa di test".
**Keputusan:** Keputusan #106. DemoSeeder (hanya non-produksi, dijalankan manual dengan db:seed --class=DemoSeeder, tidak masuk DatabaseSeeder) membuat akun demo@kantongajaib.test / password, saldo awal, 3 kebutuhan, 2 tabungan (Dana Darurat sebagai pecahan pinjaman bawaan), jatah bulan ini yang disetujui, dan 5 transaksi contoh (pas, kembalian, tekor, masuk, keluar). Semua lewat endpoint API agar aturan bisnis sama; akun terpisah dari akun pemilik sungguhan (assumed, confirm).
**Dokumen yang diperbarui:** codebase-map.md.
**Dampak kode:** DemoSeeder.

---
## 2026-12-01 - Lingkup Fase 5: Transaksi dan penutup kekurangan

**Jenis:** perubahan lingkup
**Pernyataan/revisi:** pemilik: "oke, lanjut". Atas pertanyaan lingkup, pemilik memilih: "Penuh PRD 04+05"; tempat mencatat: "FAB tengah di nav membuka sheet Catat transaksi"; koreksi salah catat: "Masukkan di Fase 5"; beberapa token dalam satu transaksi: "A: satu total uang asli untuk semua token". Pemilik juga meminta: tiap pertanyaan interaktif wajib lengkap dengan konteks dan contoh kasus (AGENTS.md bagian 5 diperjelas).
**Keputusan:** Keputusan #105. (1) Tabel transactions mengelompokkan log tiap kejadian (kolom transaction_id di pocket_logs); jenis token, masuk, keluar, pindah; tanggal kejadian opsional, bila lampau ditandai susulan dengan tanggal aslinya di flags dan dicatat di periode berjalan (#54). (2) Pakai token: kantong kebutuhan dikurangi sebanyak token yang masih ada (saldo dibagi nilai token); token di atas itu adalah token tambahan di luar jatah, ditandai di log. Uang asli satu total untuk semua token. (3) Kembalian = nilai token jatah dikurangi uang asli bila positif, masuk Kantong Sisa. Tekor = uang asli dikurangi nilai token jatah bila positif, ditutup dari sumber. Kekurangan untuk token tambahan sama dengan uang asli dikurangi bagian jatah; kembalian hanya berasal dari token jatah (assumed, confirm: bayar kurang dari nilai token tambahan tidak menghasilkan kembalian). (4) Urutan saran kekurangan: Kantong Tekor, Kantong Sisa, Dompet Utama, Kantong Tabungan sebagai pinjaman; tiap kantong dihabiskan dulu, sisanya ke berikutnya; pecahan pinjaman: bawaan, atau saldo terbesar; saldo tabungan boleh minus. Server menghitung saran dan menandai tiap bagian "saran diterima" bila persis sama, selain itu "dipilih sendiri". Total sumber wajib pas dengan kekurangan. (5) Other: kategori Other dengan teks wajib, atau kategori Masuk/Keluar biasa yang cocok dengan jenisnya (agar "Jadikan kategori" berguna). Other Keluar memakai Dompet Utama sampai habis, sisanya lewat dialog (tanpa Dompet Utama sebagai sumber); Other Masuk menambah Dompet Utama; Other Pindah antar dua kantong dengan saldo cukup. Saran teks Other diambil dari teks yang pernah dipakai. (6) Koreksi: entri pembalik per transaksi (reverses_id), ditolak bila kantong yang harus dikurangi tidak cukup; transaksi asli ditandai dibatalkan. (7) Pinjaman = saldo minus pecahan tabungan; pengembalian manual Dompet Utama ke pecahan (event pengembalian), sebagian atau penuh. (8) Dialog pinjaman memuat saran kurangi jatah kebutuhan yang bersisa, memakai API ubah jatah Fase 4; dialog pengingat saat membuat jatah (#20) ditambahkan di halaman Jatah. (9) Letak: FAB nav tengah membuka sheet Catat transaksi; Riwayat Beranda memakai data nyata dengan tombol batalkan.
**Dokumen yang diperbarui:** roadmap.md (Fase 5), AGENTS.md bagian 5, PRD 04 dan 05 tidak berubah.
**Dampak kode:** migrasi transactions dan kolom transaction_id; TransactionController, LoanController, ShortfallPlanner; SPA sheet Catat transaksi, dialog penutup, Pinjaman di Tabungan, Riwayat Beranda; tes Pest dan Vitest.

---
## 2026-12-01 - Lingkup Fase 4: Jatah token bulanan

**Jenis:** perubahan lingkup
**Pernyataan/revisi:** atas pertanyaan lingkup, pemilik memilih: "Penuh sesuai PRD (draf dari nol/periode lalu/template, simpan draf, setujui, tambah/kurangi di tengah periode, baris tabungan)"; kunci periode: "Pasang aturannya sekarang; periode pertama selalu boleh, periode berikutnya terkunci sampai Tutup Bulan ada"; letak layar: "Kartu/aksi di Beranda yang membuka halaman Jatah"; kebutuhan nonaktif: "Ikut tersalin, ditandai nonaktif, pemilik pilih pertahankan atau buang".
**Keputusan:** Keputusan #104. (1) Satu jatah per periode (draf lalu disetujui); periode dihitung dari tanggal mulai periode di pengaturan, kunci berbentuk YYYY-MM dari tanggal mulai. (2) Butir jatah menyimpan salinan nama, kategori, nilai token; baris tabungan menyimpan pecahan dan nominal. (3) Persetujuan atomik: Dompet Utama ke kantong kebutuhan (event jatah) dan ke pecahan (event pindah); ditolak bila total melebihi saldo Dompet Utama, dengan pesan yang menyebut kelebihannya (assumed, confirm). (4) Jatah periode baru ditolak bila ada jatah periode sebelumnya yang belum ditutup (kolom closed_at, diisi Fase 8); periode pertama bebas. (5) Template: satu per akun, boleh memuat baris tabungan (assumed, confirm); jatah apa pun bisa disimpan sebagai template. (6) Ubah tengah periode: tambah memindahkan dari Dompet Utama; kurangi hanya sebanyak token yang masih utuh di kantong (saldo kantong dibagi nilai token, tanpa menunggu Fase 5), uang kembali ke Dompet Utama; baris tabungan hanya bisa ditambah. (7) Dialog pinjaman tabungan (#20) menunggu Fase 5 karena pinjaman belum ada. (8) Layar Jatah: kartu di Beranda, bukan tab baru. (9) Log baru memakai periode dari tanggal mulai periode, bukan bulan kalender.
**Dokumen yang diperbarui:** roadmap.md (Fase 4), PRD 03 tidak berubah.
**Dampak kode:** migrasi allotments, allotment_items, allotment_templates; PeriodService; AllotmentController; route; SPA halaman Jatah; tes Pest dan Vitest.

---
## 2026-12-01 - Lingkup Fase 3: Kantong Sisa dan Tabungan

**Jenis:** perubahan lingkup
**Pernyataan/revisi:** pemilik: "lanjutkan proses developmentnya, stylenya sudah bagus". Atas pertanyaan lingkup, pemilik memilih: "Sesuai PRD penuh, termasuk tarik Kantong Sisa untuk Keluar/Other"; layar Tabungan sebagai "Tab baru di navigasi bawah"; pengarsipan pecahan hanya bila saldo nol.
**Keputusan:** Keputusan #103. (1) Pecahan tabungan = kantong berjenis `tabungan` (nama bebas, target opsional, penanda pecahan pinjaman bawaan maksimal satu). (2) Pindah: Dompet Utama ke pecahan, pecahan ke pecahan, Kantong Sisa ke Dompet Utama atau pecahan; saldo sumber harus cukup; atomik; tercatat di log (event `pindah`). (3) Tarik dari Kantong Sisa: kategori Keluar (event `keluar`) atau Other dengan teks bebas wajib (assumed, confirm, sesuai PRD 06 bagian 6). (4) Pecahan hanya diarsipkan bila saldo nol (pinjaman belum ada sampai Fase 5, jadi cukup saldo). (5) Tiga angka Seharusnya/Pinjaman/Tersedia: Pinjaman baru bernilai setelah modul 05 (Fase 5); sampai itu layar menampilkan saldo saja. (6) Kembalian ke Kantong Sisa menunggu Fase 5 (transaksi). (7) Layar Tabungan: tab baru di navigasi bawah.
**Dokumen yang diperbarui:** roadmap.md (Fase 3), PRD 06 tidak berubah.
**Dampak kode:** migrasi kolom pockets (target, is_default_loan), PocketController, TransferController, route, SPA (tab Tabungan, Tarik dari Kantong Sisa), tes Pest dan Vitest.

---## 2026-12-01 - Tipografi masuk token, breadcrumb, ikon Pengaturan

**Jenis:** perubahan desain
**Pernyataan/revisi:** pemilik: "ini lebih baik, pastikan itu di tulis di token ya, dan kita perlu membuat breadcrumb nya yang lebih baik deh; dan ini kok sepertinya sesak sekali ya iconnya di pengaturan".
**Keputusan:** Keputusan #102. (1) Hierarki tipografi (judul halaman 20/600, judul bagian 14/600, judul baris 13.5/500, keterangan 11.5/400, angka 600 tabular, saldo 28/700, tombol 14/600, label field 11, nav 10.5) menjadi token `--type-*` di tokens.css; index.css hanya memakai token. (2) Breadcrumb "Beranda > Halaman" di topbar untuk halaman selain Beranda, dengan tautan kembali (assumed, confirm). (3) Ikon di tile Pengaturan 20px dalam tile 40px agar lega.
**Dokumen yang diperbarui:** docs/architecture/04-design-system.md, work-log.md.
**Dampak kode:** tokens.css, index.css, Shell.tsx, Icon (ukuran).

---
## 2026-12-01 - Pengaturan tampilan dihapus sementara (UI statis)

**Jenis:** perubahan lingkup
**Pernyataan/revisi:** pemilik: "hapus mengenai appearance nya saja agar kita mencapai kemiripan yang sesuai dulu, jadi static dulu".
**Keputusan:** Keputusan #101. Fitur pengaturan tampilan (#97: tema, font, ukuran, kepadatan, sudut, aksen, gerak) dihapus dulu. UI statis: tema terang, font Poppins, satu set token. Skala token disesuaikan ke referensi (teks lebih kecil, jarak rapat, radius 16/12, tombol solid). Pilihan tampilan dapat dikembalikan setelah kemiripan dengan referensi tercapai (assumed, confirm).
**Dokumen yang diperbarui:** docs/architecture/04-design-system.md, work-log.md.
**Dampak kode:** hapus appearance.ts dan theme.ts, kartu Tampilan di SettingsPage, tombol tema di Shell, blok data-* di tokens.css, font tambahan, satu tes Vitest.

---
## 2026-12-01 - Form dan pengaturan dirombak mengikuti referensi

**Jenis:** keputusan
**Pernyataan/revisi:** pemilik: tampilan frontend, form, dan pengaturan terasa kuno dan tidak sesuai gaya referensi di docs/frontend-reference.
**Keputusan:** Keputusan #100. Komponen form memakai gaya referensi (Finology/Payou): kolom isian dengan label kecil di dalam kotak, saklar, kontrol segmen, daftar baris berikon, dan lembar bawah (bottom sheet) untuk tambah data; halaman Pengaturan menjadi daftar berkelompok. Perilaku dan data tidak berubah. Detail visual (assumed, confirm).
**Dokumen yang diperbarui:** docs/architecture/04-design-system.md, work-log.md.
**Dampak kode:** frontend (ui.tsx baru, KebutuhanPage, SettingsPage, LoginPage, index.css).

---

## 2026-12-01 - Nama perintah teknis berbahasa Inggris

**Jenis:** keputusan
**Pernyataan/revisi:** pemilik: perintah-perintah teknis seharusnya berbahasa Inggris.
**Keputusan:** Keputusan #99. Perintah artisan memakai bahasa Inggris: `akun:buat` menjadi `account:create`, `akun:atur-ulang-sandi` menjadi `account:reset-password` (kelas `CreateAccount`, `ResetPassword`). Teks bantuan dan pesan untuk pemilik tetap bahasa Indonesia. Nama rute API dan istilah domain (kebutuhan, kantong) tidak diubah; berlaku (assumed, confirm).
**Dokumen yang diperbarui:** roadmap.md, work-log.md.
**Dampak kode:** backend/app/Console/Commands, tes Pest.

---

## 2026-12-01 — Lingkup Fase 2 (data master dan kantong)

**Jenis:** keputusan · perubahan lingkup
**Konteks:** Fase 2 belum punya Definisi Selesai; ditanyakan ke pemilik setelah Fase 1 dan UI digabung ke develop.
**Pernyataan/revisi:** pemilik memilih "data master + kantong sekaligus" dan "boleh arsipkan kebutuhan yang masih punya jatah, berlaku mulai jatah berikutnya".
**Keputusan:** Keputusan #98. Fase 2 mencakup: tabel kategori, kebutuhan, kantong, dan log perpindahan (append-only, dijaga di database dengan trigger); seed kategori awal (#77); kantong Dompet Utama, Sisa, dan satu Kantong Token/Tekor per kebutuhan; API dan layar kelola kategori dan kebutuhan; daftar kantong dengan saldo dihitung dari log; daftar log dengan filter. Di luar Fase 2: gaji, saldo awal, Pindah, entri pembalik (Fase 5), kantong Tabungan dan pecahan (Fase 3), ekspor CSV log dan pemeriksaan konsistensi (P1, menyusul).
**Dokumen yang diperbarui:** [spesifikasi](../spec/specification.md), [roadmap.md](roadmap.md).
**Dampak kode:** backend (migrasi, model, API, tes Pest) dan frontend (layar Kebutuhan, daftar kantong).

---

## 2026-12-01 — Pengaturan tampilan (font, ukuran, dan lain-lain)

**Jenis:** keputusan · perubahan lingkup
**Konteks:** uji beberapa font (Figtree, Plus Jakarta Sans, Outfit, Poppins) untuk UI.
**Pernyataan/revisi:** "sebaiknya kita berikan opsi untuk mengubah-ubah font di pengaturan dan disimpan di semacam local storage user, ini nanti sesuai preferensi user".
**Pernyataan lanjutan:** "berikan lebih banyak pilihan font dan sizing dan lain lain terkait appearance agar memudahkan UI UX".
**Keputusan:** Keputusan #97, diperluas. Pilihan: tema (otomatis/terang/gelap); font (Poppins bawaan, Outfit, Plus Jakarta Sans, DM Sans, Inter, Manrope, Lexend, Nunito, Atkinson Hyperlegible, Sistem); ukuran teks (4 tingkat); kepadatan (rapat/normal/lega); sudut (tajam/normal/bulat); warna aksen (indigo bawaan, biru, ungu, hijau, teal, merah muda); kurangi gerakan. Semua lewat atribut data-* pada html yang menimpa token. Disimpan di localStorage (kunci kantong-font) per perangkat, tanpa tabel atau API. Daftar font dan bawaan (assumed, confirm).
**Dokumen yang diperbarui:** [spesifikasi](../spec/specification.md), [04-design-system.md](../architecture/04-design-system.md).
**Dampak kode:** frontend saja (appearance.ts, tokens.css, SettingsPage).

---

## 2026-12-01 — Gaya UI didekatkan ke referensi

**Jenis:** revisi keputusan
**Konteks:** Hasil Fondasi UI dinilai tidak sama dengan sampel.
**Pernyataan/revisi:** 'kok tidak sama dengan sample di gambar ya'; pemilik memilih 'dekatkan gaya: boleh kartu berwarna, gradasi halus, sudut lebih bulat'.
**Keputusan:** Keputusan #96 merevisi sebagian #95: gradasi halus pada aksen (tombol, merek, panel sambutan), kartu berwarna untuk sorotan, radius lebih besar (20), bayangan lembut pada kartu. Tetap: satu aksen, tanpa kaca buram, angka tabular. (assumed, confirm)
**Dokumen yang diperbarui:** architecture/04-design-system.md, spec (#96).
**Dampak kode:** tokens.css, index.css, LoginPage, SettingsPage.

---

## 2026-12-01 — Arah UI/UX: referensi, tema terang dan gelap, aksen biru-indigo

**Jenis:** keputusan
**Konteks:** Fase 1 selesai tanpa desain visual; pemilik menambah 6 referensi di docs/frontend-reference dan meminta token UI dari referensi itu, tanpa tampilan generik ('AI slop').
**Pernyataan/revisi:** Tema terang dan gelap sejak awal; aksen biru-indigo seperti referensi; UI/UX diimplementasikan untuk fitur yang sudah ada.
**Keputusan:** Mobile-first dengan navigasi bawah; kartu datar tanpa gradasi, kaca, atau bayangan; satu warna aksen, warna hijau/merah hanya untuk data; angka tabular; istilah produk (kantong, token). Token ada di docs/architecture/04-design-system.md. Nilai detail (ukuran, jarak) bertanda (assumed, confirm).
**Dokumen yang diperbarui:** architecture/04-design-system.md, spec (#95).
**Dampak kode:** frontend/src (token CSS, kerangka aplikasi, halaman masuk dan pengaturan).

---

## 2026-12-01 — Fase 0 dikonfirmasi dan stack dipilih

**Jenis:** keputusan
**Konteks:** memulai Fase 0 setelah semua pertanyaan terbuka terjawab.
**Pernyataan/revisi:** pemilik memilih Laravel 13 (semula Laravel 12; diubah setelah pemilik menanyakannya dan Laravel 13 terbukti rilis dan cocok dengan PHP 8.3), Vite + React 19 + TypeScript dengan TanStack Query, React Router, vite-plugin-pwa; Sanctum; Pest dan Vitest; PDF ditunda; scaffold keduanya sekaligus.
**Keputusan:** Keputusan #94. Definisi Selesai Fase 0 adalah usulan (assumed, confirm).
**Dokumen yang diperbarui:** [ADR-001](../architecture/00-tech-stack-adr.md), [roadmap.md](roadmap.md), [checklist.md](checklist.md), [spesifikasi](../spec/specification.md).
**Dampak kode:** membuat `backend/` dan `frontend/`.

## 2026-12-01 — Sisa pertanyaan dan asumsi dihabiskan (O2, #91-#93)

**Jenis:** keputusan · perubahan perilaku
**Konteks:** pemilik meminta seluruh pertanyaan terbuka dan asumsi dituntaskan.
**Pernyataan/revisi:** O2 Chart.js + react-chartjs-2; nominal boleh ada sen; tekor per transaksi dan token tambahan selalu lewat dialog; alur review, tanggal mulai periode 1-28, dan rumusan masalah dikonfirmasi.
**Keputusan:** Keputusan #91, #92 (mengubah asumsi #68 dan #72), #93. Diagram alur 1 dan user story PRD 05 sudah disesuaikan.
**Dokumen yang diperbarui:** [spesifikasi](../spec/specification.md), [data model](../architecture/02-data-model.md), [alur](../architecture/03-flow-diagrams.md), PRD 00, 01, 02, 05, [pertanyaan terbuka](../prd/99-open-questions-and-assumptions.md).
**Dampak kode:** tidak ada (belum ada kode).

## 2026-12-01 — Detail cadangan diputuskan (O22)

**Jenis:** keputusan
**Konteks:** menjawab O22, detail cadangan dari Keputusan #82.
**Pernyataan/revisi:** pemilik memilih simpan 30 hari saja, salinan luar VPS ke Google Drive atau Dropbox, unduhan manual dua format, dan email bila cadangan otomatis gagal.
**Keputusan:** Keputusan #90. Catatan: email gagal-cadangan butuh SMTP sebelum modul 09 (Rilis 4); mekanismenya (assumed, confirm). Pilihan Google Drive atau Dropbox diputuskan di Fase 0.
**Dokumen yang diperbarui:** [spesifikasi](../spec/specification.md), [ADR-001](../architecture/00-tech-stack-adr.md), [modul 10](../prd/10-accounts-and-settings.md), [pertanyaan terbuka](../prd/99-open-questions-and-assumptions.md).
**Dampak kode:** tidak ada (belum ada kode).

## 2026-12-01 — Urutan rilis diubah: laporan Rilis 3, notifikasi Rilis 4

**Jenis:** perubahan lingkup
**Konteks:** membahas sisa O2 setelah isi dan bentuk laporan diputuskan.
**Pernyataan/revisi:** pemilik memilih "Rilis 3, notifikasi ke Rilis 4".
**Keputusan:** Keputusan #89 mengubah #75: empat rilis (1 inti uang; 2 biaya tetap dan Tutup Bulan; 3 laporan; 4 notifikasi). Alasan: fungsi pokok app adalah belajar dari riwayat (#52). Sebelum Rilis 4, pengingat hanya berupa penanda di layar.
**Dokumen yang diperbarui:** [PRD README](../prd/README.md), [00-overview.md](../prd/00-overview.md), modul PRD 01, 05, 06, 07, 08, 09, 10, 11, [roadmap.md](roadmap.md), [checklist.md](checklist.md), [spesifikasi](../spec/specification.md), [pertanyaan terbuka](../prd/99-open-questions-and-assumptions.md).
**Dampak kode:** tidak ada (belum ada kode).

## 2026-12-01 — Daftar modul PRD dan lingkup rilis dikonfirmasi

**Jenis:** keputusan · perubahan lingkup
**Konteks:** membahas O6 setelah celah simulasi (O7–O15) terjawab.
**Pernyataan/revisi:** pemilik memilih daftar sepuluh modul (usulan asisten, ditambah modul baru Akun dan pengaturan, dengan Laporan ditunda) dan rilis bertahap tiga tahap.
**Keputusan:** Keputusan #74 dan #75 di spesifikasi. Berkas modul PRD belum dibuat; urutan fase di dalam Rilis 1 masih `(assumed, confirm)`.
**Dokumen yang diperbarui:** [PRD README](../prd/README.md), [00-overview.md](../prd/00-overview.md), [roadmap.md](roadmap.md), [checklist.md](checklist.md), [spesifikasi](../spec/specification.md), [pertanyaan terbuka](../prd/99-open-questions-and-assumptions.md).
**Dampak kode:** tidak ada (belum ada kode).

## 2026-12-01 — Kerangka dokumentasi dibuat

**Jenis:** dokumen/bagian tidak berlaku · keputusan
**Konteks:** kickoff proyek; kerangka dokumentasi dibuat dengan skill project-docs-lifecycle setelah brainstorming selesai.
**Pernyataan/revisi:** pemilik memilih paket dokumen opsional data-model, flows, design-system, dan copilot. Pemilik menyatakan tidak ada klien atau pihak luar dan seluruh keputusan serta review ada padanya.
**Keputusan:**
- Paket uat, server-access, audit, dan review-package **tidak dipilih** (tidak ada pihak luar, belum ada kode, belum ada lingkungan uji). Dapat ditambahkan nanti dengan `scaffold.sh --with <paket> --packs-only`.
- Spesifikasi disarikan dari `docs/catatan-diskusi.md` (Keputusan #1–#56), ditambah #57–#64 dari kickoff. Catatan diskusi dibiarkan sebagai arsip.
- Berkas modul PRD belum dibuat karena daftar modul belum dikonfirmasi (O6).
**Dokumen yang diperbarui:** seluruh kerangka di [docs/](../INDEX.md); [spesifikasi](../spec/specification.md), [ADR-001](../architecture/00-tech-stack-adr.md).
**Dampak kode:** tidak ada (belum ada kode).

- (#139 lanjutan) Tagihan: judul + chip 'Terlambat' kini boleh turun baris (nama tidak lagi terpotong jadi 'Cici…'); chip Tutup Bulan min-width 44px.
- (#139 lanjutan) rpShort memakai spasi tak-terputus agar "Rp 91,6 jt" tidak pecah baris (Riwayat Periode).
- (#139 lanjutan) Daftar Kebutuhan: info frekuensi di baris kini teks polos (FreqNote), chip hanya di halaman detail; nama panjang di baris Tabungan dibungkus .row-name (maks 2 baris, ikon pinjaman tetap terlihat, jarak ikon dirapikan).

### #144 - Rincian dalam kartu, jarak baris Log, ikon prefs notifikasi
- .hari > .detail kini kartu (surface, padding --sp-4, gap --sp-4) agar tidak sesak.
- Daftar .trx diberi jarak --sp-2; baris Log hanya menampilkan jam.
- Baris preferensi notifikasi memakai ikon (email/penting/custom/mati) dengan aria-label.
- Fix: karakter n literal di baris prefs notifikasi dihapus; .page-in > .stack-actions jaraknya disamakan (--sp-3); rincian tetap label kiri / nilai kanan di semua baris (tanpa penumpukan) agar konsisten.
- Rincian Log: Waktu dipecah jadi Tanggal + Jam (sampai detik). Kolom pocket_logs.reason dipecah: reason (judul, maks 120) + reason_detail (keterangan, nullable, maks 255), diisi terpisah oleh semua penulis (jatah, pindah, transaksi, tutup bulan, pinjaman). Migrasi awal diedit langsung (pra-rilis; deploy dengan migrate:fresh). Rincian Log menampilkan baris Alasan + Keterangan.
- Fix: day/clock di LogDetailPage (ReferenceError); chip nominal cepat (000, +1rb, ...) tidak lagi ditarik ke atas (.quick-amt margin-top 0).

### #145 - Revisi input: dokumen acuan dan token komponen
- Keputusan pemilik: tidak semua input dipaksa jadi kotak teks; pilih kontrol sesuai jenis data (stepper, grid tanggal/jam, chip preset, pemilih bulan, tombol Semua/Sisa), mudah dipakai di seluler.
- Pemindaian kode: 70 titik di docs/development/input-ux-checklist.md (47 isian unik di 14 berkas). Dokumen itu menjadi acuan kerja dan ceklis; kode belum diubah.
- Keputusan #140-#144 yang belum berupa token dicatat sebagai alias token (--gap-list, --pad-detail, --gap-detail, --gap-btn, --gap-chips, --chip-h, --badge-size, --alert-pad, --row-icon) di 04-design-system.md dan input-ux-checklist.md bagian 2; ditambahkan ke tokens.css saat implementasi.
- Keputusan pemilik (jawaban pertanyaan input): jatuh tempo 29-31 dibiarkan; zona waktu semua IANA dengan pencarian; filter Log/Riwayat jadi sheet Filter + lencana; chip nominal cepat hanya saat fokus pada form multi-kolom; "Other" diganti "Lainnya". Daftar akun dan lupa sandi diinginkan (dengan backend), menunggu kajian multi-user; batas atas token belum dijawab.
- Aturan pohon keputusan (jenis data -> kontrol) dan jarak tombol/chip dirujuk di dokumen ceklis.
### #146 - Multi-user: daftar, lupa sandi, atur ulang sandi
- Keputusan pemilik: aplikasi dibuka untuk banyak akun; ada halaman Daftar dan Lupa kata sandi, dengan backend.
- Kajian: semua tabel data sudah ber-user_id dan semua rute data di auth:sanctum, jadi data antar akun sudah terpisah; tes isolasi lintas akun ditambahkan.
- Backend: POST /api/register (nama, email unik, sandi min 8; langsung masuk; siapkan pengaturan + kategori/kantong awal), POST /api/forgot-password (jawaban selalu sama agar email tidak bisa ditebak), POST /api/reset-password (token sekali pakai, kedaluwarsa 60 menit). Throttle 5/menit untuk daftar dan lupa, 10/menit untuk atur ulang.
- Tautan email membuka SPA /atur-ulang?token=&email= (config app.frontend_url, env FRONTEND_URL, bawaan APP_URL). Pendaftaran dapat ditutup dengan REGISTRATION_ENABLED=false (health menampilkan flag registration).
- Tanpa verifikasi email pada tahap ini (keputusan agar sederhana; dapat ditambah nanti). account:create kini cadangan untuk akun tambahan.
- Frontend: halaman /daftar, /lupa, /atur-ulang (AuthPages.tsx) dan tautan dari Masuk; rute tamu di App.tsx.
- Cadangan (unduh seluruh DB, lintas akun) disembunyikan: hanya email di BACKUP_EMAILS (.env, pisah koma) yang melihat menunya (flag can_backup di /api/me) dan rute /api/backup/* dijaga middleware can.backup (403 untuk lainnya).
- Audit middleware: semua rute /api kecuali health/login/register/forgot/reset berada di auth:sanctum + throttle 240/menit; rute tamu berpassword ber-throttle; CSRF via statefulApi. Dijaga tes (daftar rute dipindai otomatis). Kueri controller/service dipindai: semua dibatasi user_id.
- Batas atas token (T-I7): dibatasi (stepper berhenti di maksimum).

### #147 - Revisi input: komponen dan penerapan di semua halaman
- Dasar: development/input-ux-checklist.md (K1-K12, I01-I70). 13 token alias baru di tokens.css (--gap-list, --pad-detail, --gap-detail, --gap-btn, --gap-chips, --chip-h, --badge-size, --alert-pad, --row-icon, --field-gap, --stepper-btn, --grid-cell, --inline-gap).
- Komponen baru di ui.tsx: Stepper, DayGrid, HourPicker, DateField, MonthStepper, PresetChips, FilterSheet, TimezonePicker, NoteChips; TextField bertambah maxAmount (batas Rp), fill (tombol isi cepat, mis. Pas / Semua saldo / Lunasi), reveal (mata kata sandi). Chip nominal (000, +1rb, ...) hanya muncul saat kolom difokus; tombol fill selalu tampak.
- Diterapkan: Pengaturan (hari, jam, zona waktu, Rp, email), Notifikasi (jam, persen), Catat (stepper token, Pas, Perkiraan, Lainnya, chip catatan, tanggal), Jatah/Hitung token, Kebutuhan (grid tanggal), Tabungan (Tukar arah, Semua saldo, Lunasi, chip catatan), Tagihan (tanggal dibatasi bulan tagihan), Tutup Bulan (Semua sisa, Bagi rata), Log (sheet Filter + lencana), Riwayat (stepper bulan), Laporan (3/6/12 bln, Dari/Sampai stepper), Login/Daftar/Atur ulang (mata, enterKeyHint, autocomplete).
- Keputusan sementara T-I7: batas atas stepper token 999 bila batas nyata tidak tersedia; Jatah memakai batas bawah dari token yang bisa dikurangi. Nilai yang dikirim ke API tidak berubah.
- Belum diuji: pemeriksaan visual 320px/mode gelap menyeluruh dan alur email nyata. Tidak di-commit.

## #148 - Konfirmasi kata sandi di daftar dan atur ulang

- Keputusan: tambah kolom "Ulangi kata sandi" (ada ikon mata) di halaman Daftar dan Atur ulang; galat "Kata sandi tidak sama" muncul setelah kolom diisi dan tombol dinonaktifkan selama beda.
- Server: aturan confirmed pada register dan reset-password (butuh password_confirmation); klien mengirimnya.
- Uji: backend 58 lulus (ada tes konfirmasi berbeda), frontend tsc bersih, vitest 21 lulus. Tampilan field di Daftar sudah dilihat; perilaku beda-sandi di browser belum diuji.

## #149 - Penjelasan tiap pengaturan, email Cadangan, label chip

- Keputusan: tiap editor di Pengaturan memberi petunjuk fungsi pengaturannya (arti disesuaikan dengan perilaku backend: gaji -> pengingat catat gaji, perkiraan gaji -> patokan saldo Dompet Utama rendah, ambang Kantong Sisa -> pengingat menumpuk, email tujuan wajib agar email terkirim). Kartu daftar tetap satu baris; penjelasan hanya di sheet dan catatan grup.
- BACKUP_EMAILS di .env lokal diisi dua email pemilik; server produksi perlu diisi sendiri.
- Sheet Notifikasi: label chip dibedakan ("Pilihan cepat") dan ada pilihan 20%.

- Sheet Kebutuhan: petunjuk untuk nilai token, Jenis, Cara bayar, dan Tekor; `Segmented` kini punya prop `hint` opsional.
- Perbaikan dari audit UI otomatis (320/360/412 px): `.filters` satu kolom di bawah 480px (sebelumnya kolom Bulan kejadian meluber di Riwayat) dan `.monthstep` boleh membungkus; hint `Segmented` diberi jarak atas.
- Insiden: skrip bantu saya merusak `ui.tsx` (semua `t` jadi `y`). Dipulihkan lewat pemetaan kosakata dan dicek dengan tsc, vitest 21 lulus, dan audit UI; tidak dibandingkan baris per baris dengan versi sebelumnya.

## #150 - Rilis ke server
- Keputusan: seluruh perubahan input-UX digabung ke `main` (memicu deploy GitHub Actions). Server memakai data dummy: `migrate:fresh --seed` terbatas pada folder dan database proyek ini; `.env` server hanya ditambah `BACKUP_EMAILS`.

## #151 - Konsistensi token dan chip

- Chip catatan panjang di Catat dibatasi selebar kontainer (satu baris, dipotong). Datalist bawaan di Keterangan dihapus karena chip saran sudah ada.
- Riwayat: chip "Semua bulan" dihapus karena kembar dengan chip filter aktif.
- Audit angka mentah di index.css: 8 nilai dijadikan token (--bw-fld, --fld-label-top, --rpt-th-min/max, margin select memakai --sp-1). Sisanya (sr-only, bagian dalam switch, offset animasi) sengaja tetap.

## #152 - Deploy hanya manual

Trigger push ke main dihapus dari deploy.yml; deploy dipicu manual (workflow_dispatch) oleh orkestrator agar tidak membebani VPS atau bertabrakan dengan commit beruntun.


## #153 - Sheet tanpa geser samping, panah dropdown dan ikon baris sejajar

- .sheet dan .sheet-form memakai kolom minmax(0, 1fr) dan overflow-x hidden agar isi panjang tidak melebarkan lembar (52 sheet diuji di lebar 360px).
- Panah dropdown (picker dan select asli) disamakan: satu bentuk chevron, tepat di tengah kotak isian.
- Ikon peringatan di baris Notifikasi dibuat inline-flex agar sejajar dengan ikon lain.


## #154 - Chip berikon dan select asli

- Chip tombol berikon (Tukar arah) memakai inline-flex dengan perataan tengah; chip teks biasa tetap bisa dipotong titik-titik.
- Select asli tanpa tampilan bawaan, jadi margin kiri negatif penyeimbang dihapus agar nilai sejajar dengan pemilih.

## #155 - Deploy bertingkat

Deploy punya input mode (auto, frontend, full). Mode auto membandingkan HEAD dengan SHA rilis terakhir di server (.deployed-sha): hanya frontend yang berubah berarti tanpa PHP/composer, tanpa maintenance mode, dan tanpa migrate; hanya backend berarti tanpa build frontend; perubahan dokumen saja berarti tidak ada yang dikerjakan.

## #156 - Umpan balik setelah simpan/ubah/hapus

Sebelumnya hanya Catat transaksi dan Pindah saldo yang memberi toast. Kini setiap mutasi di sheet dan halaman (Jatah, Tabungan, Kebutuhan, Tagihan, Notifikasi, Pengaturan, Detail transaksi, Tutup bulan) menyertakan meta.success; ToastProvider berlangganan MutationCache dan menampilkan toast otomatis saat berhasil. Tombol .btn berstatus aria-busy menampilkan spinner (token --icon-glyph). Toast masuk dengan animasi rise-s.

## #157 - Perbaiki teks rusak (mojibake)

Tanda kali dan titik tengah di Jatah dan pengingat Catat tertulis sebagai karakter rusak sejak commit 9829d0c; dikembalikan menjadi x dan titik tengah yang benar.

## #158 - Nav: Kebutuhan menggantikan Tabungan

Nav bawah kini Beranda, Jatah, (+), Kebutuhan, Pengaturan. Kebutuhan dipindah ke rute /kebutuhan (rute lama /pengaturan/kebutuhan dialihkan). Tabungan diakses lewat Beranda (Kantong Tabungan dan Pindah) dan memakai tombol kembali ke Beranda.

## #159 - Pemilih bertinggi tetap dan sheet Bayar ringkas

Pemilih dengan kolom cari kini bertinggi tetap (.picker.has-search) sehingga lembar tidak menyusut dan turun saat hasil menyempit. Tombol Bayar di Tagihan membuka sheet ringkas (nama, tanggal, nominal, tombol Bayar) tanpa dropdown kebutuhan dan token; tagihan langsung tetap bisa mengisi nominal.

## #160 - Pemilih zona jempol, keyboard-aware, dan mockup keyboard dev

Pemilih bercari: kolom cari dan tombol tutup di bawah, naik mengikuti keyboard lewat visualViewport (--kb). Alat dev: tambahkan ?kb=1 pada alamat (hanya build dev, disimpan di sessionStorage; ?kb=0 mematikan) untuk menampilkan mockup keyboard Android (KeyboardMock.tsx, token --kb-mock-h) saat input teks fokus. Mockup punya tombol Sembunyikan (seperti tombol back Android: keyboard turun, fokus tetap); keyboard muncul lagi saat input diketuk atau fokus berpindah ke input lain. Aturan zona jempol dicatat di 04-design-system.md. Tanpa keyboard dan sebelum kolom cari diketuk (tanpa autofocus), pemilih penuh ke atas; token --picker-h dihapus. Pemilih bercari tanpa lembar putih: pilihan menjadi kartu mengambang (aktif berwarna aksen), kolom cari berbentuk pil dan tombol tutup bulat, di atas scrim pekat berburam (token --scrim-strong, --blur-scrim, --on-scrim). Saat keyboard terbuka, tinggi pemilih mengikuti isi (height: auto, max-height: 100% dari ruang di atas keyboard): hasil menyempit membuat sheet mengecil, tetapi dasarnya tetap di atas keyboard. Semua SelectField kini memakai pemilih ini (tanpa select bawaan browser): daftar pendek tanpa kolom cari, setinggi isi, tombol tutup di bawah kanan; gaya sama (kelas .floating). Tes Kategori diubah dari selectOptions ke klik opsi, dan scrollIntoView dibuat opsional agar aman di jsdom.

## #161 - Dokumen acuan pintasan (shortcut)

Pemindaian proses yang bisa dibuat pintasan menghasilkan development/shortcut-checklist.md: 7 pintasan (S01 Bayar tagihan langsung dari banner/notifikasi/Beranda, S02 Catat token terarah, S03 FAB sesuai halaman, S04 Pindah dari kantong, S05 Tarik dari Kantong Sisa, S06 Kembalikan pinjaman, S07 Catat lagi), prinsip (isi jangan putuskan, selalu konfirmasi, tanggal hari ini, server tetap penjaga), daftar yang sengaja tidak dijadikan pintasan (Tutup Bulan, pengembalian pinjaman otomatis, persetujuan jatah otomatis, melewati dialog tutup kekurangan, hapus, bayar massal), mekanisme bersama usulan (openCatat dengan prasetel), skenario uji, dan 4 pertanyaan terbuka. Token ditambahkan ke tokens.css: --shortcut-h, --shortcut-gap, --shortcut-pad, --shortcut-icon, --shortcut-note (alias skala yang ada). Aturan ringkas di 04-design-system.md bagian "Pintasan (#161)". Belum ada kode pintasan yang dibuat; menunggu jawaban pertanyaan terbuka dan perintah pengerjaan.

Tambahan: bagian 3b pintasan pencatatan token (S08 Token cepat +1 satu ketukan dengan Batalkan, S09 tambah 1 lagi, S10 kebutuhan terakhir diingat, S11 pintasan ikon PWA, S12 pola berulang, S13 catat dari notifikasi, S14 geser +1) dan pertanyaan Q5-Q6. Keputusan: tujuan awal aplikasi adalah kemudahan mencatat token, jadi bukan halaman baru melainkan satu ketukan di Beranda dan halaman Kebutuhan; urutan kerja diubah agar S02, S08, S10 lebih dulu.

Pemindaian kedua (bagian 3c): S15-S23 (chip nominal, kategori terakhir, saran catatan, kalkulator nominal, tempel nominal, kartu Beranda diketuk, pencarian cepat, lompat ke bulan ini, lencana sisa token), semuanya hanya mengisi atau menavigasi. Ditahan karena belum ada di PRD atau melanggar aturan: tombol Koreksi (alur belum dibahas), tagihan berulang otomatis, pengingat harian baru, catat otomatis dari SMS.

Jawaban pemilik (2026-12-03): S08 +1 tersimpan langsung satu ketukan dengan Batalkan, tampil di Beranda (maks. 3 tersering) dan halaman Kebutuhan (semua); S07 menyalin jumlah; S06 chip Lunasi dianggap input pemilik; S01 banner membuka tagihan paling lama terlambat + tautan Lihat semua; S03 jenis bawaan FAB menyesuaikan halaman; pengerjaan 4 tahap dengan uji pemilik per tahap; gagasan yang ditahan ditunda sampai tahap 1-2 selesai.


## #163 — Tahap 2 pintasan (sebagian): S03, S15, S16

- Backend: `GET /api/transactions/hints` (nominal tersering dan kategori terakhir per jenis keluar/masuk, dari riwayat sendiri, tanpa transaksi dibatalkan dan tanpa token). Diuji.
- Frontend: FAB membuka Catat dengan jenis sesuai halaman (S03); chip nominal di bawah Jumlah (S15); kategori bawaan = terakhir dipakai, bisa diganti (S16).
- S01 belum dikerjakan. Belum dicek di browser.
- Kantong Tekor: bagian "Mutasi terakhir" (3 terbaru) lewat filter baru `GET /api/log?kind=`; diuji dan dicek di browser.
- Keterangan log jatah disingkat saat ditampilkan ("2 token × Rp 100.000", tanpa mengulang nama kantong) di `LogPresenter`; data log tidak diubah.

- S01: banner terlambat, notifikasi tagihan, dan tautan di detail kebutuhan membuka `/tagihan?bayar=<need_id>` yang langsung menampilkan sheet Bayar (banner memilih tagihan paling lama terlambat; menutup sheet menampilkan semua tagihan). Reminder gate dan dialog tekor tetap berlaku.

## #162 — Tahap 1 pintasan: S02, S08, S10, S23

- Backend: `NeedController` menambah `uses_60d`, `last_used_on`, `tokens_left` (diuji).
- Frontend: `QuickToken.tsx` (+1 satu ketukan: pratinjau dulu; bila kurang, form Catat dibuka; bila cukup, tersimpan dengan Batalkan). Beranda (maks 3 kebutuhan terpakai), halaman Kebutuhan (semua fleksibel). Nama kebutuhan membuka Catat terisi (S02). Catat memilih kebutuhan terakhir dipakai (S10). Subjudul "Sisa N token" (S23).
- Verifikasi: `tsc -b` bersih, vitest 21 lulus, test backend lulus. Belum diuji di browser/HP oleh pemilik.

## #164 — Audit design token

- Audit seluruh CSS/TSX: warna, ukuran teks, z-index, radius sudah token. Celah yang dirapikan: durasi dan easing animasi (token --dur-*, --ease*), tebal garis dan cincin fokus (--bw-*, --ring-w), ukuran kecil (--nudge, --inset-knob, --icon-flag). Kelas mati auth-card dihapus. Aturan ditambah ke 04-design-system.md.
- Perbaikan: tombol di .row-acts (mis. Bayar di Tagihan) tertutup lapisan ketuk-seluruh-baris (#142) sehingga membuka detail kebutuhan. .row-acts kini position: relative; z-index: 1.
- Perbaikan lanjutan: baris yang tautan judulnya adalah `.row-main` sendiri (Tagihan) kini juga menjadi acuan posisi lapisan ketuk-baris (`.row:has(> a.row-link)`); sebelumnya lapisan melebar ke seluruh kartu. Diperiksa otomatis di 14 rute: 0 elemen tertutup.

## #165 — Tahap 3 pintasan S04–S07

- S04/S05/S06: Tabungan membaca `?pindah=<id kantong>`, `?tarik=1`, `?kembalikan=1`, membuka sheet terkait, lalu menghapus parameter. Kantong Utama/Sisa memakai tautan ini; Kantong Sisa mendapat tombol Tarik. Tautan pinjaman di Jatah dan notifikasi `pinjaman_belum_lunas` kini ke `/tabungan?kembalikan=1` (pinjaman terbesar dulu).
- S06: jumlah Kembalikan kini kosong; chip "Lunasi" yang mengisi (input pemilik).
- S07: tombol "Catat lagi" di detail transaksi (token: kebutuhan+token+catatan; masuk/keluar: jumlah+kategori+catatan; tanggal hari ini). Belum ada di baris daftar Riwayat (hindari tumpang tindih lapisan ketuk-baris).
- Verifikasi browser: `?pindah=2` (Dari = Kantong Sisa), `?tarik=1`, dan Catat lagi terisi benar. `?kembalikan` belum diuji (belum ada pinjaman). Menunggu uji pemilik.


## #166 - Sheet, keyboard, dan pesan validasi

- Banner tagihan telat di Beranda diberi jarak (padding link dan margin sub) agar tidak sesak.
- Semua Sheet kini naik di atas keyboard layar lewat hook bersama `useKeyboardInset` (visualViewport, `--kb`), dan kolom aktif di-scroll ke tengah. Uji tanpa HP: buka `?kb=1` (keyboard tiruan).
- Sheet yang isinya sampai menyentuh tepi atas menjadi layar penuh (lebar penuh, sudut siku, `data-full`); sheet pendek tetap bulat menempel bawah.
- Pesan validasi input tanpa ikon, hanya teks merah (FieldShell dan Stepper).
- Verifikasi: tsc bersih; tampilan dicek di browser dengan keyboard tiruan.


## #167 - Tahap 4: S18 kalkulator, S19 tempel nominal

- Modul `nominal.ts` (`evalExpr`, `parseNominal`, dengan tes). Kolom Rp menerima ekspresi (`+ - * / x`, `k`/`rb`/`jt`, mis. `25000+15000`): hasil tampil di bawah kolom (`= Rp 40.000`), nilai yang dikirim tetap angka bulat, ekspresi hilang saat kolom ditinggalkan. Hasil negatif ditolak.
- S19: menempel ke kolom Rp membaca `Rp 1.250.000,00` dst. menjadi 1250000 (sebelumnya desimal ikut terbaca menjadi 125000000). Tombol Tempel terpisah tidak dibuat: tempel bawaan perangkat sudah memenuhi tanpa izin papan klip.
- Keterbatasan: keyboard angka HP mungkin tidak punya tombol `+`; ekspresi paling nyaman di desktop atau lewat tempel.
- Verifikasi: tsc bersih, vitest 27 lulus, browser: `25000+15000` menampilkan `= Rp 40.000`.


## #168 - Tahap 4 sisanya: S09, S11, S17, S20, S21, S22

- S20: kartu Jatah dan Tagihan di Beranda sudah tautan; kartu saldo kini bisa diketuk dan menggulir ke daftar Kantong.
- S21: halaman `/cari` (ikon cari di topbar) satu kolom untuk kebutuhan, tagihan bulan ini, dan transaksi (maks. hasil pertama, ada Lihat semua ke Riwayat). Hanya baca.
- S22: `MonthStepper` menampilkan chip Bulan ini saat bulan yang dipilih bukan bulan berjalan (Riwayat dan semua tempat yang memakainya).
- S09: toast setelah +1 token punya tombol +1 lagi di samping Batalkan (menjalankan alur S08 yang sama, termasuk pemeriksaan kekurangan).
- S11: manifest PWA punya pintasan Catat token (`/?catat=token`) dan Tagihan. Perlu pasang ulang PWA agar pintasan muncul.
- S17: saran catatan di Catat memakai `NoteChips`; saat mengetik, saran difilter yang memuat teks itu.
- Verifikasi: tsc bersih, vitest 27 lulus; browser: /cari, chip Bulan ini. S09 dan S11 belum dicoba di browser/HP (S09 membuat transaksi pada data pemilik).


## #169 - Pemilih dengan kolom cari di atas keyboard HP

- Masalah (HP): saat keyboard terbuka, daftar hasil terdorong keluar layar dan hanya kolom cari terlihat.
- Perbaikan: `picker-back` mengikuti viewport visual (`--vv-top`, `--vv-h`) saat keyboard terbuka, sehingga tingginya fleksibel mengikuti layar. Pemilih tidak lagi memicu gulir-ke-tengah pada kolom cari.
- Daftar, judul, dan kolom cari menempel ke bawah (`justify-content: flex-end`), dengan atau tanpa keyboard.
- Verifikasi: tsc bersih, vitest 27 lulus, browser dengan keyboard tiruan; HP asli belum diuji.


## #170 - Kunci gulir halaman saat lembar terbuka

- Masalah (HP): menggulir saat modal terbuka malah menggulir halaman di belakangnya.
- Perbaikan: `useScrollLock` (dihitung, aman untuk lembar bertumpuk) mengunci `body` di `Sheet` dan `PickerSheet`; `.sheet` dan `.sheet-back` memakai `overscroll-behavior: contain`.
- Verifikasi: tsc bersih, vitest 27 lulus, browser: body `hidden` saat terbuka dan kembali saat ditutup. HP asli belum diuji.


## #171 - Pencarian dropdown fleksibel

- Masalah: dropdown zona waktu di Pengaturan tidak punya pencarian karena prop `sheet` mematikannya (aturan lama `options.length > 7 && !sheet`).
- Perbaikan: prop `sheet` dihapus. Pencarian otomatis muncul bila opsi lebih dari `SEARCH_MIN_OPTIONS` (7, satu tempat di `ui.tsx`); `searchable` pada `SelectField` menimpa (true/false).
- Verifikasi: tsc bersih; ditinjau lewat kode, belum dicoba di browser/HP.


## #172 - Akun contoh realistis di server

- Keputusan pemilik: akun terpisah baru `normal@kantongajaib.test` (password pilihan pemilik), data pemilik tidak disentuh.
- `DemoSeeder` diparameterkan (email, nama, `bolehDiProduksi`); `AkunNormalSeeder` memakai data 5 bulan yang sama (gaji, token harian, sewa, internet, tabungan, tutup periode) dan boleh jalan di produksi karena berhenti bila akunnya sudah ada.
- Workflow Deploy punya opsi `seed` yang menjalankannya sekali di server.
- Verifikasi: seeder jalan lokal (214 transaksi), php artisan test 62 lulus. Uji di HP belum.
- Deploy pertama gagal (Sanctum::actingAs butuh Mockery, tidak ada di produksi). Seeder kini memakai token Sanctum asli (dihapus setelah selesai), memakai ulang akun setengah jadi tanpa data, dan dilewati bila akun sudah berisi data. Diuji di sqlite sementara: 214 transaksi, jalan kedua dilewati.


## #173 - Judul halaman di semua halaman

- Keputusan pemilik: setiap halaman punya judul terlihat (PageTitle di ui.tsx): judul + keterangan singkat, rata kiri, tanpa tombol aksi dan tanpa ikon (ikon dibuang karena menyerupai konten). Hiasan satu-satunya: garis aksen pendek (28x3px) di atas judul.
- Ukuran: judul di antara --fs-l dan --fs-xl, keterangan --fs-s, jarak judul-keterangan --sp-1.
- Dipasang di semua halaman yang tadinya sr-only; halaman detail dengan h1 berisi nominal tidak diubah.
- Tombol kembali di Shell.tsx disembunyikan sementara lewat SHOW_BACK_LINK = false (percobaan pemilik).
- Verifikasi: tsc bersih, vitest 27 lulus; ditinjau di browser hanya Beranda, Jatah, Kebutuhan.

## #174 - Verifikasi email dengan kode OTP

- Keputusan pemilik: pendaftar wajib memverifikasi email dengan kode 6 digit. SMTP sudah ada, tinggal diisi di .env server. Akun lama ditandai terverifikasi otomatis. Setelah daftar pengguna belum login: masuk ke layar kode dan baru masuk aplikasi setelah kode benar.
- Keputusan saya (bisa diubah): kode berlaku 10 menit, maksimal 5 kali salah, kirim ulang dengan jeda 60 detik. Login akun belum terverifikasi mengirim kode baru dan diarahkan ke layar kode. Mendaftar dengan email milik akun yang belum terverifikasi menimpa akun kosong itu (agar pemilik email asli tidak terkunci). Atur ulang kata sandi yang berhasil juga menandai email terverifikasi.
## #175 - Perbaikan masalah kecil yang tercatat

- Log: keterangan yang sama dengan alasan (mis. Other/Other) tidak ditampilkan dua kali.
- Log tekor: tombol Lihat semua membuka /log?kind=tekor; Log mendukung filter kind.
- Notifikasi lama (pinjaman, jatuh tempo, gaji) diperbarui lewat migrasi ke tautan yang membuka dialog tujuan.
- CSS .error.with-icon yang tak terpakai dihapus.
- Belum: Catat lagi di baris Riwayat (perlu keputusan desain).

## #176 - Dokumen disesuaikan: pendaftaran, OTP, tracker

- Permintaan pemilik: perbarui PRD modul 10 (pendaftaran + OTP) dan checklist.md.
- PRD modul 10: halaman pendaftaran dan verifikasi email OTP menggantikan aturan "tanpa halaman pendaftaran" (#76 diubah oleh #174).
- checklist.md: status Fase 1-6 disesuaikan dengan kode yang sudah ada (menunggu uji manual pemilik).
- Keputusan pemilik: kembali ke alur git-workflow.md (#62). Karena `main` sempat menerima commit langsung (113 commit di depan `develop`), `develop` dimajukan ke `main` (fast-forward lokal). Pekerjaan berikutnya lewat branch fitur dari `develop`, digabung `--no-ff`; `main` hanya untuk rilis. Perubahan dokumen ini dikerjakan di `docs/sinkron-pendaftaran-otp`. Belum di-push.

## #177 - Rencana rombak ke bahasa Inggris dan multi bahasa

- Permintaan pemilik: seluruh kode, nama teknis, dan dokumen menjadi bahasa Inggris (proyek akan menjadi portfolio); aplikasi mendukung bahasa Indonesia dan Inggris.
- Baru perencanaan, belum ada kode berubah. Pemindaian, glosarium usulan, roadmap (R0-R7), checklist, rencana migrasi data, rancangan i18n, kesiapan portfolio, dan keputusan terbuka (D1-D9) ada di docs/development/rombak-inggris/.
- Urutan: glosarium dan keputusan, nama + enum backend, teks tersimpan menjadi kunci, nama + route frontend, i18n (ID), bahasa Inggris + pemilih, dokumen, portfolio.
- Dikerjakan di docs/rencana-inggris-i18n. Fase kode menunggu persetujuan glosarium dan D1-D9.
- Revisi: pemindaian ulang penuh per berkas (11 audit, 250 berkas terlacak, hasil di rombak-inggris/audit/), bukan berbasis pola. Roadmap diperbarui menjadi R0-R9 dengan fase jaring pengaman uji (R1) sebelum kode berubah; strategi uji di 09-strategi-pengujian.md. Baseline: backend 65 uji, frontend 27 uji lulus. Keputusan baru D10-D15 ditambahkan.
- Jawaban pemilik: D1 Shortfall/Leftover/Bucket; D2 A (log lama tidak diubah, dibaca lewat pemetaan); D3 ikut browser, cadangan Inggris; D4 redirect sampai R9; D5 filter-repo, arsip catatan-diskusi dan work-log; D6 tetap rupiah; D7 nama tetap + subjudul Inggris; D8 commit/branch Inggris mulai R1; D9 semua dokumen aktif; D10 format angka per bahasa; D11 EN K/M/B; D13 beri system_key; D14/D15 CI MySQL, Playwright test, react-i18next. D12 (parseNominal per bahasa) memakai rekomendasi, belum ditanyakan.

## #178 - R1 jaring pengaman uji: langkah awal

- Mulai fase R1 rombak (rombak-inggris/03-roadmap.md) di branch test/safety-net-baseline dari develop. Hanya uji dan helper uji yang berubah, tidak ada kode aplikasi.
- Helper uji global dipindah dari berkas Fase*/Akun* ke backend/tests/Helpers.php (dimuat dari Pest.php), supaya uji tidak bergantung urutan muat berkas.
- Ditambah backend/tests/Feature/Safety/LedgerInvariantTest.php: invarian ledger (total saldo = masuk luar - keluar luar, saldo API = hitungan log, tidak ada log tanpa asal/tujuan atau jumlah <= 0) dan keberadaan trigger append-only. Baseline backend: 67 lulus.
- Sisa R1: golden snapshot API, uji migrasi, trigger MySQL, potret periode, kontrak enum, celah cakupan, tests/Unit, frontend.
- T1 golden snapshot: backend/tests/Feature/Safety/GoldenApiTest.php membekukan waktu, menjalankan skenario kanonik, lalu membandingkan respons 17 endpoint GET dengan backend/tests/Fixtures/golden/canonical.json (perbarui sengaja dengan UPDATE_GOLDEN=1). Backend: 68 lulus.
- T5 potret periode: GoldenApiTest menambah skenario Tutup Bulan dan fixture period-closing.json (daftar + detail penutupan, CSV, kantong, log, laporan, notifikasi). Helper assertGolden dan fetchEndpoints dipindah ke Helpers.php.
- T3 uji migrasi: Safety/MigrationTest.php menjalankan rollback, reset, lalu migrate dan membandingkan skema (tabel + kolom) serta trigger append-only. Menemukan bug nyata: down() migrasi create_transactions_table gagal di SQLite (kolom pocket_logs.transaction_id masih berindeks); diperbaiki dengan dropIndex sebelum dropColumn. Satu-satunya perubahan di luar uji.
- T8 kontrak enum: Safety/EnumContractTest.php menyimpan daftar enum kanonik (jenis kantong, tipe kebutuhan, metode bayar, satuan frekuensi, sumber jatah, tipe transaksi, event log, vonis, mode notifikasi) lalu mencocokkannya dengan union di frontend/src/api.ts, literal di app/, label LogList.tsx, dan data hasil skenario. Event 'saldo_awal' dicatat sebagai event warisan (tidak ditulis kode, hanya data lama dan label), relevan untuk D2.
- tests/Unit/ServicesTest.php (Pest.php kini memuat folder Unit): PeriodService (tanggal mulai 1/15/25/28, batas 31 dan 0, lintas tahun), PocketBalance (selisih masuk-keluar, terpisah per akun), Ledger (periode dan waktu), ShortfallPlanner (urutan Tekor, Sisa, Utama, tabungan).
- T10 celah backend: Safety/NotificationTypesTest.php (tutup_bulan, jatah_belum_dibuat, gaji, kantong_sisa_menumpuk, utama_rendah, pinjaman_belum_lunas, sisa_menalangi_tekor) dan Safety/PeriodAndCommandsTest.php (penutupan ganda, period_start_day 15, perintah account:reset-password). Belum: token_sedikit, kantong_tekor_menipis dan kantong_tekor_habis.

### #179 - R1: tes frontend (auth, kontrak rute, halaman Tagihan)

- Tambah AuthPages.test.tsx (7), routes.test.tsx (kontrak rute T6; query aksi ?kembalikan/?bayar dipakai lalu dibersihkan halaman), TagihanPage.test.tsx (4). Frontend: 69 lulus, tsc bersih.
- Belum: T7 (tautan lama), CatatSheet/Jatah/Tabungan/Settings, token_sedikit+tekor backend, CI MySQL, tag baseline.

## #180 · R1: tes T6/T7/T10, job CI, dan perbaikan bug CSV cadangan di MySQL

- Tes baru: tipe notifikasi (token_sedikit, kantong_tekor_*), semua tautan notifikasi, URL reset sandi, `?catat`, shortcut PWA, CatatSheet, Pengaturan, Tabungan/Jatah.
- Job CI `.github/workflows/tests.yml` (sqlite, mysql 8.0, frontend); belum terverifikasi di GitHub (belum push).
- **Perubahan non-tes (bug nyata):** di MySQL `Schema::getTableListing()`/`getTables()` mengembalikan tabel semua database di server, sehingga `BackupController::csv` bisa 500. Kini diberi nama database sebagai skema (`BackupController` dan `MigrationTest`).
- Hasil: backend 100 tes hijau di SQLite dan MySQL lokal; frontend 79 tes hijau, `tsc` bersih.
- DB dev lokal dicek read-only: event semua sesuai kontrak enum; `saldo_awal` ada di 6 baris (relevan D2). DB produksi belum dicek (tanpa akses).
## #181 · R2: pembersihan pra-rombak

Keputusan dan perubahan (semua lokal, belum menyentuh produksi):

- **Prioritas mode notifikasi** (`NotificationEngine::config`): pengaturan jenis pengguna > pengaturan grup pengguna > bawaan jenis > bawaan grup. Sebelumnya bawaan jenis mengalahkan pengaturan grup pengguna, sehingga mematikan satu grup tidak berefek pada jenis yang punya bawaan sendiri.
- **Email notifikasi** menaut ke `frontend_url` (sebelumnya `app.url`, host API).
- **Cadangan CSV**: tabel `email_verifications` (hash OTP) masuk `SKIP`. Ekspor memuat data semua pengguna; itu disengaja karena cadangan hanya untuk akun `can_backup` (pemilik), jadi tidak diubah.
- **Detail transaksi** menampilkan label Indonesia untuk jenis (bukan nilai mentah `masuk`/`keluar`/`token`).
- **`system_key` untuk 7 kategori bawaan**: `food, transport, rent, bills, shopping, entertainment, health` (Makan, Transport, Sewa, Tagihan, Beli, Hiburan, Kesehatan). `locked` kini dihitung dari kunci yang dilindungi saja (`gaji, saldo_awal, nabung, other`), jadi ketujuh kategori itu tetap bisa diubah dan diarsipkan. Migrasi backfill `2026_12_04_090000` mencocokkan per pengguna berdasarkan nama + `kind=keluar` + `system_key` kosong, mengambil id terkecil, idempoten, dan `down()` mengosongkannya. Kategori yang sudah diganti nama pengguna tidak ikut terisi (tidak bisa dikenali dengan aman). Fixture golden diperbarui (hanya 7 nilai `system_key`).
- **Revision-log**: teks rusak (escape backslash tertelan) dipulihkan: `notification_*`, `freq_*`, `allotment_items`, `fund`, `timezone`, `theme.ts`, `auth-card`, `04-design-system.md`. Catatan urutan: entri tidak berurutan (terbaru di bawah, bukan di atas), #122/#123 tidak pernah ada, #163 mendahului #162; dibiarkan apa adanya karena riwayat append-only.
- Hasil: backend 105 tes hijau, frontend 79 tes hijau, `tsc` bersih.
## #182 · R3a: nilai enum tersimpan jadi Inggris (backend + kontrak API + frontend)

Dikerjakan di branch `refactor/backend-english-names`, lokal saja. Karena nilai enum ikut di kontrak API, sisi backend dan frontend diubah bersamaan dan baru di-merge bila keduanya hijau (R3 dan bagian nilai R5 digabung untuk langkah ini).

Pemetaan (dulu → baru), satu migrasi data yang bisa dibalik:
- `pockets.kind`: utama→main, tekor→shortfall, sisa→leftover, tabungan→savings (token tetap).
- `categories.kind` dan `transactions.type`: masuk→income, keluar→expense, pindah→transfer (token tetap).
- `needs.type`: tetap→fixed, fleksibel→flexible. `needs.pay_method`: langsung→direct. `needs.threshold_unit`: rupiah→amount.
- `allotments.source`: nol→blank, salin→copy. `allotment_items.kind`: tabungan→savings, tekor→shortfall bila ada.
- `categories.system_key`: gaji→salary, saldo_awal→opening_balance, nabung→savings_deposit.
- Mode notifikasi (`notification_groups.default_mode`, `notification_types.default_mode`, `notification_prefs.mode`, `notifications.mode`): mati→off.

Di luar langkah ini (langkah R3 berikutnya): `pocket_logs.event`/`flags`/`reason` (D2=A, log lama tidak diubah), kunci JSON API, nama kolom, tipe/grup notifikasi, kelas dan variabel, potret `period_closings.summary`.
## #183 · R3a selesai (lokal)

Nilai enum tersimpan kini berbahasa Inggris (migrasi `2026_12_04_100000_translate_enum_values_to_english`, idempoten dan bisa dibalik, `pocket_logs` tidak disentuh). Backend 106 tes, frontend 86 tes, `tsc` bersih; golden fixture hanya berubah di nilai. Snapshot `period_closings.summary` diterjemahkan saat dibaca. URL lama `/kantong/:kind` dinormalkan. Di MySQL 3 tes gagal (urutan key Golden, `trigger_name` di LedgerInvariant); belum diketahui apakah sudah ada sebelum R3a, perlu dicek.

## #184 · R3b: event/flags pocket_logs berbahasa Inggris (D2=A)

Baris `pocket_logs` baru ditulis dengan event dan kunci flags berbahasa Inggris. Baris lama tidak diubah (trigger append-only). Semua pembaca log (LogPresenter, Report, query ledger, frontend LogList) memakai satu lapisan pemetaan baca legacy->baru, sehingga log lama dan baru terbaca sama. Daftar dan pemetaan mengikuti glosarium; angka laporan tidak boleh berubah.

## #185 · R3b selesai (lokal)

Event dan flags `pocket_logs` baru berbahasa Inggris lewat `PocketLogVocab` (pemetaan baca legacy->baru, baris lama tidak diubah). Event/flag di luar glosarium ditambahkan ke glosarium (masuk, pakai_token, pengembalian, pembalik, tutup_bulan). Backend 108 tes, frontend 86 tes, `tsc` bersih, angka laporan tidak berubah.

## #186 · R3c: key JSON, kolom, key notifikasi, freq_unit, verdict

Sesuai glosarium: kolom `kantong_sisa_threshold`->`leftover_threshold` dan `is_tekor`->`is_shortfall` (migrasi, reversible, tanpa menyentuh `pocket_logs`); nilai `needs.freq_unit`, key jenis dan grup notifikasi tersimpan (type_key, group, prefs, notifications) lewat migrasi data; key JSON API (utama_balance, from_utama, jatah_tokens, kembalian, tekor, dst) dan verdict laporan. Snapshot `period_closings.summary` tidak ditulis ulang: dibaca lewat pemetaan legacy->baru, snapshot baru memakai key Inggris. Backend dan frontend berubah bersama.


## #187 · R3c selesai (lokal)

Kolom `leftover_threshold` dan `is_shortfall` (migrasi 2026_12_04_110000, reversible, `pocket_logs` dan trigger tidak tersentuh), nilai `freq_unit`, key jenis/grup notifikasi beserta prefix `dedupe_key`, verdict laporan, dan key JSON API/payload berbahasa Inggris; backend dan frontend berubah bersama. Potret `period_closings.summary` lama dibaca lewat `SnapshotVocab` (tidak ditulis ulang). Catatan: cadangan (BackupController) hanya ekspor, tidak ada importer; header CSV ekspor lama tetap memakai nama kolom lama. Backend 110 tes, frontend 86 tes, `tsc` bersih, golden hanya berubah nama key/nilai.

## #188 · R3d: identifier backend berbahasa Inggris

Nama kelas, method, variabel, nama berkas tes dan helper tes di backend diganti ke Inggris (contoh `VerificationCode`, `EmailVerification`, `AccountDefaults`, `RegularAccountSeeder` beserta `deploy.yml`). Nama berkas migrasi lama TIDAK diganti (tabel `migrations`). Route path dan teks UI tidak berubah (fase berikutnya). Perilaku tidak boleh berubah; tes menjadi bukti.

Selesai (lokal, tanpa commit). Kelas/berkas: `KodeVerifikasi`->`VerificationCode` (properti `code`, `minutes`), `VerifikasiEmail`->`EmailVerification` (`send`, `check`, `markVerified`; konstanta `MINUTES_VALID`, `RESEND_COOLDOWN_SECONDS`, `MAX_WRONG_ATTEMPTS`), `AkunDefaults`->`AccountDefaults`, `AkunNormalSeeder`->`RegularAccountSeeder` (`deploy.yml` ikut diperbarui; properti seeder `allowInProduction`, `accountName`). Method privat `utamaId`/`assertEnoughUtama`/`utamaReduction` -> `mainId`/`assertEnoughMain`/`mainReduction`; variabel lokal (`$utama`, `$sisa`, `$tekor`, `$jatah`, dst.) diterjemahkan. Helper uji `daftar`->`registrationPayload`, `kodeTerkirim`->`sentCode`, `fundUtama`->`fundMain`, `jatahSiap`->`allotmentReady`, `tagihan`->`makeBill`; berkas uji `Fase*`/`Akun*` diganti nama Inggris (lihat glosarium). Tidak diubah: berkas/kelas migrasi, route path, teks UI/email/validasi, key terjemahan, `from_jatah` (key JSON API), deskripsi tes. Verifikasi: `php artisan test` 110 lulus (sama), `route:list`, `list`, `schedule:list` utuh, Demo/Regular/Stress seeder jalan di SQLite sementara. Saat rilis: server harus memakai `--class=RegularAccountSeeder` (workflow sudah diperbarui; perintah manual lama dengan `AkunNormalSeeder` tidak akan berjalan) dan jalankan `composer dump-autoload -o` pada deploy.

## #189 · R5: rename frontend (route, komponen, query param, berkas)

Sesuai glosarium: route frontend ke Inggris (/daftar->/register dst.) dengan redirect dari route lama; query param (bayar->pay, catat->record, kembalikan->repay, pindah->transfer, tarik->withdraw) dengan param lama tetap diterima; komponen/berkas (Beranda->HomePage, CatatSheet->RecordSheet, nominal.ts->amountInput.ts, dst.), variabel, dan nama berkas tes. Teks UI belum berubah (i18n fase berikutnya). Link lama (bookmark, email notifikasi, PWA) tetap hidup lewat redirect.


**Selesai R5 (frontend, #189):** komponen/berkas/identifier/kelas CSS dan rute diganti nama Inggris (lihat tambahan di 02-glosarium); semua rute lama dialihkan lewat LegacyRedirects.tsx (param, query, hash terjaga); param pay/record/repay/transfer/withdraw baru, param lama tetap dibaca; shortcut PWA ke /?record=token dan /bills; pemancar tautan backend (NotificationEngine, AppServiceProvider) memakai rute baru, migrasi tautan lama tidak diubah. Belum: pemusatan locale/dayLabel, pencocokan kantong-kebutuhan lewat id, pemecahan App.test. Verifikasi: 	sc -b, vitest 120 lulus, build, php artisan test 110 lulus.

## #190 · Rencana R10 (halaman galat), R11 (RBAC + isolasi data), R12 (struktur direktori)

Atas permintaan pemilik, tiga fase ditambahkan ke roadmap dan checklist, dirinci di `docs\development\rombak-inggris\10-halaman-sistem-rbac-struktur.md`. Temuan kode: hanya ada satu middleware izin (`EnsureCanBackup`), isolasi data bergantung pada relasi milik user di tiap controller dengan tes sampel saja, `withExceptions` kosong, frontend tidak punya 404/403/500 maupun `ErrorBoundary`, `frontend/src` datar. Urutan disarankan: R12 setelah R5 dan sebelum R6; R10 dan R11 setelah R7 dan sebelum R9. Keputusan peran/izin menunggu pemilik. Tidak ada kode diubah.

## #191 · R12: struktur direktori (mulai)

Dijalankan setelah R5 dan sebelum R6 sesuai berkas 10. Frontend: `src` berbasis fitur, alias `@/`, tes berdampingan, `git mv` tanpa ubah isi (pemecahan berkas besar hanya bila aman). Backend: `app/Services` dikelompokkan per domain (namespace ikut), tes `Feature` dikelompokkan per domain, artefak dibersihkan. `Http/Resources`, enum PHP, `Actions` dan pemangkasan controller besar DITUNDA: berisiko mengubah perilaku tanpa manfaat bagi fase i18n; dicatat sebagai opsional di checklist. Gerbang tiap fase mulai sekarang: pint --test, pest, oxlint, tsc, vitest, build.

## #192 · R12 selesai: struktur direktori

Frontend src dipindah ke app/, api/, features/<fitur>/, components/, lib/, styles/, test/ dengan alias `@/` (git mv, isi tidak berubah selain import). Backend: Services dikelompokkan per domain (Ledger, Notifications, Periods, Accounts, Bills) beserta namespace; tests/Feature per domain. EnumContractTest disesuaikan ke path baru. File Vite/npm backend dan README boilerplate dibiarkan (masih dipakai welcome view). Gate: pint, 110 pest, 120 vitest, tsc, build hijau.

## #193 · R4 mulai: teks tersimpan jadi kunci + kode error API

Keputusan: reason/teks notifikasi/nama default disimpan sebagai kunci + params (bukan kalimat Indonesia); error API memakai kode stabil; data lama dimigrasi/dibaca lewat lapisan pemetaan (log append-only tidak diubah). Detail mengikuti 03-roadmap dan 05-migrasi-data-dan-risiko.

## #194 · R4 selesai: teks tersimpan jadi kunci

Backend: semua pesan galat memakai `ApiException`/`ValidationError` dengan kode stabil (`lang/en/errors.php`), respons `{message, code, params?, errors?}`. Frontend `errorMessages.ts` memetakan kode ke teks Indonesia yang sama persis (sementara sampai R6). Migrasi `2026_12_05_100000` menambah `pocket_logs.reason_key/reason_params` dan `notifications.params` (trigger append-only dijaga, idempoten; notifikasi lama diturunkan params-nya bila render ulang identik). Log baru menyimpan kunci + params; API menyertakan keduanya dan UI merender lewat `reasonMessages.ts`, baris lama tetap teks lama. Nama bawaan, teks notifikasi, label/nama berkas CSV dipindah ke `backend/lang/{id,en}`; `Money::rp` memusatkan format rupiah. Golden diregenerasi: hanya teks/kunci alasan dan params yang berubah, tidak ada angka. Tes baru `StoredTextKeysTest` (kontrak kode, kunci alasan, trigger, migrasi idempoten, notifikasi). Ditunda: teks surel, kolom label notifikasi di DB, `unpaid_token_bills[].note` di snapshot (ke R7); rehearsal salinan DB produksi belum bisa. Gate: pint, 119 pest, 125 vitest, tsc, build hijau.

## #195 · R6 mulai: infrastruktur i18n frontend (ID)

Keputusan: react-i18next, locales/id.json berisi seluruh string UI, kalimat rakitan jadi satu kunci dengan interpolasi/plural, format angka/tanggal terpusat per locale, kode error API dipetakan lewat katalog i18n (errorMessages.ts sementara dilebur). Tampilan harus identik dalam bahasa Indonesia.

## #196 · R6 selesai: infrastruktur i18n frontend (ID)

`react-i18next` + `i18next` dipasang; `src/i18n/index.ts` (init, bahasa dari satu sumber `i18n.language`), `locales/id.json` (755 kunci, per fitur), `apiText.ts` (kode galat/alasan → `errors.*`/`reasons.*`). `errorMessages.ts` dan `reasonMessages.ts` dihapus. Seluruh string UI (aria-label, placeholder, judul, toast, dokumen, keadaan kosong, dialog) kini lewat `t()`; kalimat rakitan menjadi satu kunci berinterpolasi, jamak lewat `_other`. Format angka/rupiah/singkat/tanggal/bulan/hari dipusatkan di `lib/format.ts`, `money.ts`, `amountInput.ts` per locale (id: `Rp 1.250.000`, rb/jt/M; en: `Rp 1,250,000`, K/M/B; `parseAmount` sadar locale); `'id-ID'` hardcode dan `dayLabel` ganda hilang. Tes baru: pemindaian kunci `t('…')` terhadap id.json, format/parseAmount id+en, jamak, apiText. 125 tes lama tidak diubah. `en.json` belum ada (R7). Sisa: manifest PWA di `vite.config.ts`, `index.html`, `KeyboardMock`; kunci dinamis (template literal) tidak terjangkau tes pemindaian.

## #197 · R7 mulai: bahasa Inggris + pemilih bahasa

Keputusan: kolom user_settings.locale (id|en), default sesuai D3 di 08-keputusan-terbuka; API settings membaca/menulis locale; frontend memakai locale pengguna (fallback bahasa browser lalu id); email, ringkasan harian, notifikasi, kategori bawaan memakai locale pengguna lewat backend lang/{id,en}; manifest PWA mengikuti bahasa.

## #199 · R7 frontend selesai: en.json, pemilih bahasa, manifest per bahasa

Frontend: en.json lengkap (plural _one/_other); urutan bahasa akun > localStorage > navigator (id* -> id, lainnya en); setLocale mengubah i18n, localStorage, <html lang>, meta description, manifest. Pemilih di Pengaturan (simpan via PUT /api/settings dengan locale) dan LanguageSwitch di halaman auth. api.ts mengirim Accept-Language dan locale saat daftar. Manifest runtime per bahasa (produksi saja), cadangan statis Inggris. CSS nav/.detail/chip diperkuat untuk teks Inggris. Uji: paritas katalog, resolusi bahasa, format en, pemilih di halaman daftar; test-setup memaksa id. Gate: lint, tsc, vitest 145, build hijau. Asumsi kontrak backend: locale di settings GET/PUT, payload register, dan /api/me. Belum: uji visual manual EN, email/backend.

## #198 · R7 backend selesai: locale pengguna, surel 2 bahasa, kolom label dihapus

Backend: migrasi `user_settings.locale` (string(5), default `id`; akun lama tetap id) dan migrasi baru yang menghapus `notification_groups.label` serta `notification_types.label/description` (hanya fallback controller yang membacanya; migrasi lama tidak diubah). `config/locales.php` (id, en; bawaan en). Middleware `SetLocale` di grup api: locale pengguna masuk > Accept-Language (id/en) > en. Field API: `locale` di GET/PUT `/api/settings`, payload `/api/me`/login/verifikasi `{id,name,email,can_backup,locale}`, dan register (`locale` opsional, divalidasi in:id,en; bila kosong memakai locale permintaan). `message` galat API diterjemahkan (`lang/id/errors.php` baru, memakai teks frontend sebagai sumber; `Money::rp` ikut locale). Surel (kode verifikasi, reset kata sandi, notifikasi, ringkasan harian) kini Mailable/Blade dengan `lang/{id,en}/mail.php`; menyimpang dari 06 yang menyebut direktori per locale (dipakai satu templat + `__()`). Kategori/kantong bawaan disemai sesuai locale pengguna saat daftar. `unpaid_token_bills[].note` diganti `note_key` (`unpaid_when_closed`); snapshot lama dimodernisasi lewat `SnapshotVocab` (`note` lama tetap). Kunci grup di `lang/{id,en}/notifications.php` disesuaikan ke kunci DB berbahasa Inggris (`loans`, `pockets`, `fixed_costs`, `schedule`). Golden `canonical.json` diperbarui sengaja: hanya penambahan `locale`. Tes T14 baru (`LocaleTest`) dan penyesuaian `StoredTextKeysTest`/`PeriodCloseTest`. Belum: teks CLI/seeder tetap Indonesia; `lang/id/validation.php` belum ada (pesan validasi Laravel locale id jatuh ke Inggris). Gate: pint lulus, `php artisan test` 129 lulus (1 skip), `migrate:fresh --seed` sqlite sementara berhasil.

## #200 · R10 mulai: halaman sistem dan penanganan error

Keputusan: JSON error seragam di API (404/401/403/419/422/429/500, tanpa trace), cek APP_DEBUG; frontend: halaman 404/403/500/offline, ErrorBoundary, interceptor api.ts; semua teks lewat i18n (id+en). Catatan terbuka dari R7: lang/id/validation.php belum ada (pesan validasi bawaan Laravel jatuh ke Inggris untuk id) - ikut dikerjakan di sini.

## #201 · R10 selesai: halaman sistem dan penanganan galat

Backend: `App\Support\Errors\ApiErrorRenderer` dipasang di `withExceptions`; semua galat `api/*` atau expectsJson menjadi JSON `{message, code}` (+`errors` untuk 422, `params`/`retry_after` untuk 429). Kode baru: `auth.unauthenticated`, `auth.forbidden`, `resource.not_found`, `route.not_found`, `route.method_not_allowed`, `csrf.token_mismatch`, `validation.failed`, `rate.too_many_requests`, `http.client_error`, `server.error`; ada di `lang/{id,en}/errors.php` dan katalog frontend (kontrak tiga tempat diperluas di `StoredTextKeysTest`; kode auth OTP yang sebelumnya hilang di frontend ikut ditambahkan). 5xx selalu memakai teks katalog tanpa trace/SQL; halaman debug Laravel hanya bila `app.debug` true. Tamu ke endpoint terlindung kini 401 JSON (sebelumnya 500 karena tak ada route `login`). `lang/{id,en}/validation.php` dibuat. `.env.example` `APP_DEBUG` diubah ke `false`. Tes: `ApiErrorsTest` (401/403/404/405/419/422/429/500/503, tanpa kebocoran dengan debug=false).

Frontend: `features/system/` (NotFound, Forbidden, ServerError, Offline, ErrorBoundary, SystemListener, event bus). `*` untuk pengguna masuk kini 404 (tidak lagi ke `/`); tamu tetap ke halaman masuk. ErrorBoundary di `main.tsx` dan per rute di `Shell`. Interseptor `api.ts` menangani 401, 419 (sekali ulang), 403, 5xx, dan jaringan gagal (status 0, banner offline). Tes `system.test.tsx`; tes `routes.test.tsx` diperbarui.

Belum/ditunda: 403 API hanya toast; penyeragaman "data tidak ditemukan" per halaman; halaman galat web non-API memakai bawaan Laravel. Risiko: bawaan `APP_DEBUG` di `.env.example` berubah; toast 403/5xx bisa ganda dengan pesan inline.
## #202 · R11 mulai: isolasi data + RBAC

Keputusan (otonom, sesuai persetujuan pemilik): users.role (user|admin) + permission bernama (backup.export dst); can_backup dimigrasi jadi permission; Policy per model milik user; rule exists dibatasi per user untuk ID di body; data milik user lain -> 404; tes sapu terparameter atas SEMUA route ber-ID di routes/api.php yang gagal bila ada route ber-ID baru belum terdaftar; tes 403 per role dan permission backup.

## #203 · R11 selesai: RBAC + isolasi data

Lubang isolasi ditemukan dan ditutup (audit semua route/controller): (1) `POST /allotments/{id}/items` dengan `need_id`/`pocket_id` asing atau tak ada kini 404 (sebelumnya 200 diabaikan diam-diam, atau 500 pada alokasi disetujui); (2) `GET /log?pocket_id=<asing>` kini 404 (sebelumnya 200 kosong); (3) `GET /transactions?need_id=<asing>` kini 404. Rute lain sudah ter-scope.

Perubahan: migrasi `users.role` + tabel `user_permissions` (akun `BACKUP_EMAILS` otomatis diberi `backup.export`); `config/permissions.php`; middleware `permission:` (403 `auth.forbidden`) menggantikan `EnsureCanBackup`, Gate per izin; `/api/me` menambah `role` dan `permissions` (`can_backup` tetap, diturunkan); role/izin tidak mass-assignable dan tidak diterima request; perintah `access:grant`/`access:revoke`; kode `backup.forbidden` dihapus (tak terpakai). Tes: `IsolationSweepTest` (gagal bila ada route ber-ID baru belum terdaftar; ID asing di path/body; tamu 401), `AccessControlTest`; golden `/api/me` diperbarui sengaja. Frontend: tipe `role`/`permissions`, menu backup memakai izin.

Ditunda: Policy (tak perlu, lookup relasi sudah 404); UI admin. Risiko: produksi harus menjalankan migrasi dengan `BACKUP_EMAILS` terisi; mencabut izin tidak mencabut akses dari peran admin.

## #204 · R8 mulai: dokumen berbahasa Inggris

Keputusan: terjemahkan PRD, spesifikasi, arsitektur, development; ganti nama berkas ke Inggris, perbaiki tautan relatif dan rujukan bagian; nomor keputusan tidak berubah; ganti aturan G27/O5; perbarui AGENTS.md, CLAUDE.md, copilot-instructions, INDEX; arsipkan catatan-diskusi.md dan work-log.md. Dokumen rombak-inggris tetap Indonesia sebagai arsip proyek.

## #205 · R8 completed: English documentation

PRD, spec, architecture and development docs translated to English; PRD/spec files renamed (see docs/INDEX.md); stale codebase-map, git-workflow and architecture sections updated (i18n, error codes, RBAC, directory structure); catatan-diskusi and work-log archived under docs/archive; AGENTS.md, CLAUDE.md and copilot-instructions translated, rules G27/O5 replaced by English-artifacts policy (AGENTS.md section 4, items 11-14). The revision-log and docs/development/rombak-inggris stay in Indonesian as historical record; new entries are in English.

## #206 · R9 mulai (persiapan saja): kesiapan portfolio

Keputusan: README akar Inggris, LICENSE MIT, bersihkan komentar/TODO Indonesia, samarkan host/path/email pribadi di HEAD, hapus gambar rujukan pihak ketiga dari HEAD, pindai rahasia di HEAD. Pembersihan RIWAYAT git (filter-repo, D5), push, deploy, dan merge ke main TIDAK dijalankan; hanya rencana tertulis (docs/development/rombak-inggris/11-history-cleanup-plan.md).

## #207 · R9 selesai (persiapan): portfolio readiness in HEAD

- Added a root English README, MIT LICENSE, and replaced the backend/frontend boilerplate READMEs.
- Removed the 6 third-party reference images (`docs/frontend-reference`) and the unused template `frontend/public/icons.svg` from HEAD (still in history).
- HEAD scan found no real secrets; production host/user/paths in `deploy/*.sh` and `deploy.yml` now come from variables (`DOMAIN`, `DEPLOY_OWNER`, `vars.DEPLOY_PATH`); docs use placeholders. Historical revision-log entries and the audit docs still mention them.
- Translated leftover Indonesian comments (backend, database, tests, frontend, `dev.sh`) to English; comments only.
- CI: `tests.yml` now runs pint, artisan test, npm ci, lint, `tsc -b`, vitest and build; `deploy.yml` cleaned up. Not run locally.
- Written, NOT executed: `11-history-cleanup-plan.md` (D5). Git history cleanup, backup/restore drill, deploy and the develop to main merge remain open.

## #208 · MySQL compatibility verified: the full suite (157) and `migrate:fresh --seed` pass on MySQL 8

- Cause: tests assumed sqlite only (`sqlite_master` in the data snapshot and the R4 trigger count; `trigger_name` column casing), MySQL JSON columns reorder object keys, and auto-increment ids are not reset between tests.
- Tests are now driver-aware: table and trigger listing via `information_schema` (aliased lower-case), `pocketLogTriggerCount()` helper, flags compared key-order-insensitively. Golden comparison on MySQL canonicalizes key order and renumbers ids/`reference` suffixes only; money and counts are untouched, fixtures unchanged, sqlite comparison stays byte-exact.
- No production nondeterminism found; no production code changed. Migrations (incl. dedupe_key, R4, R7, R11) ran cleanly on a temporary MySQL DB, which was dropped afterwards.
