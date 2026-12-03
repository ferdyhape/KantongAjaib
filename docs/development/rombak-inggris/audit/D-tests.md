# Audit D — Pengujian (rombak Inggris + i18n)

Status: audit read-only. Seluruh berkas uji dibaca penuh (baris 1–akhir). Satu-satunya perintah yang dijalankan: `php artisan test` dan `npx vitest run` (baseline). Tidak ada migrate/seed, tidak ada kode diubah.
Catatan: nomor baris di bagian 2 berasal dari pemindaian per berkas; untuk setiap berkas dicantumkan daftar baris tempat nilai Indonesia muncul. Rujukan PRD memakai nama berkas `docs\prd\NN-*.md` (pencocokan tingkat topik, bukan per-ID aturan).

## 0. Baseline (dijalankan 2026-12-03)

| Suite | Perintah (cwd) | Hasil | Durasi |
|---|---|---|---|
| Backend (Pest) | `php artisan test` di `backend` | **65 lulus, 595 asersi, 0 gagal** (11 berkas, tanpa Unit) | 23,4 dtk |
| Frontend (Vitest) | `npx vitest run` di `frontend` | **27 lulus di 5 berkas, 0 gagal** | 15,1 dtk |
| Lint | `npm run lint` (oxlint) | tidak dijalankan (di luar batas perintah) | – |

Catatan baseline: Vitest mencetak peringatan `Not implemented: Window's scrollTo()` (13x, jsdom; tidak gagal, tapi mengotori keluaran — stub `window.scrollTo` di `test-setup.ts`). PowerShell menampilkannya sebagai `NativeCommandError` padahal exit sukses.
Lingkungan uji backend: SQLite `:memory:` (phpunit.xml), `RefreshDatabase` untuk semua `tests/Feature` (Pest.php), mailer `array`, cache `array`. Trigger append-only `pocket_logs` ada di migrasi `2026_12_01_120000_create_master_and_pockets_tables.php` baris ±92 (SQLite `RAISE(ABORT)` dan varian MySQL `SIGNAL`) — **hanya varian SQLite yang diuji**.

## 1. Inventaris uji

### 1.1 Backend (`backend\tests`)

Infrastruktur: `Pest.php` (extend TestCase + RefreshDatabase di `Feature`), `TestCase.php` (kosong), `phpunit.xml` (suite Unit kosong/tidak ada direktorinya, Feature). **Tidak ada `tests\Unit`.**
Helper global (fungsi Pest, bocor lintas berkas karena didefinisikan global — urutan muat bergantung alfabet!): `daftar()`, `kodeTerkirim()` (AkunDaftar); `needPayload()` (Fase2); `fundUtama()`, `balanceOf()` (Fase3); `makeNeed()`, `needPocket()` (Fase4); `jatahSiap()`, `addBalance()` (Fase5); `tagihan()` (Fase6). Berkas lain memakai helper dari berkas lain (mis. Fase4 memakai `fundUtama` Fase3; AkunDaftar memakai `needPayload` Fase2) → **ketergantungan implisit antar berkas**; rename/hapus satu berkas bisa mematahkan yang lain. Menjalankan satu berkas sendirian (`--filter`) bisa gagal "undefined function".

| # | Berkas | Test case (nama persis, awalan "it ") | Yang diverifikasi | Aturan PRD / batasan keras dilindungi |
|---|---|---|---|---|
| 1 | `HealthTest.php` | `melayani endpoint health` | `/api/health` = `{"status":"ok","registration":true}` persis | 10-akun |
| 2 | `AkunDaftarTest.php` (13) | `mendaftar, memverifikasi email dengan kode, lalu masuk dan menyiapkan data awal akun` | register→202 `status=verify`, belum login, verify-email → login; sandi di-hash; 2 kantong + >5 kategori + settings tersemai | 10-akun (verifikasi OTP email) |
| | | `menolak kode salah, kedaluwarsa, dan terlalu banyak percobaan` | kode salah 422; kedaluwarsa 10 mnt; resend dibatasi 2 mnt; 5 percobaan salah mengunci | 10-akun |
| | | `login akun belum terverifikasi dijawab 409 dan mengirim kode` | login belum verifikasi=409 + email kode | 10-akun |
| | | `mendaftar dengan email akun yang belum terverifikasi menimpa akun kosong itu` | daftar ulang email tak terverifikasi menimpa (1 baris, nama baru) | 10-akun |
| | | `menolak pendaftaran tidak valid atau email ganda` | validasi email unik, sandi pendek, name/email kosong | 10-akun |
| | | `menutup pendaftaran lewat konfigurasi` | `auth.registration_enabled=false` → 403; health `registration:false` | 10-akun |
| | | `mengirim tautan atur ulang tanpa membocorkan email terdaftar` | forgot-password selalu 200, hanya 1 notifikasi | 10-akun (anti enumerasi) |
| | | `tautan di email membuka halaman atur ulang di SPA` | actionUrl diawali `https://kantong.test/atur-ulang?token=` + `email=a%40b.test` | 10-akun; **route SPA** |
| | | `mengatur ulang kata sandi dengan token sah dan menolak token salah` | reset sah/tidak sah/sekali pakai, validasi sandi | 10-akun |
| | | `menjaga data tiap akun tertutup dari akun lain` | 11 endpoint (transactions, reverse, log, pockets, needs, categories, bills due) dari akun lain → 404/422; list kosong | isolasi per-akun (PRD 00/10) |
| | | `hanya email yang diizinkan di env yang boleh mengunduh cadangan` | `auth.backup_emails`, `can_backup` di `/me`, 401/403/200 | 10-akun |
| | | `semua rute data wajib login kecuali auth dan health` | **semua** rute `api/*` ber-`auth:sanctum` kecuali daftar terbuka; rute tamu ber-`throttle` | keamanan; **daftar rute hardcode** |
| | | `pendaftaran menolak konfirmasi sandi yang berbeda` | password_confirmation | 10-akun |
| 3 | `AkunPengaturanTest.php` (6) | `menolak data tanpa login` | 401 `/me`, `/settings` GET/PUT | 10-akun |
| | | `login dengan sandi benar dan menolak sandi salah` | login 422/200 | 10-akun |
| | | `menyimpan dan membaca pengaturan milik sendiri` | PUT/GET settings (period_start_day, timezone, default_send_hour, kantong_sisa_threshold `'500000.00'`, notification_email) | 10-akun |
| | | `menolak tanggal mulai di luar 1-28 dan zona waktu tidak valid` | period_start_day 1–28; timezone valid | 10 / 03 |
| | | `cadangan butuh login dan CSV tidak memuat kata sandi` | ZIP csv: `users.csv` ada, tanpa `password`, tanpa `sessions.csv` | 10; **nama berkas CSV** |
| | | `perintah account:create menolak email yang sudah terdaftar` | artisan `account:create`, pertanyaan interaktif `'Kata sandi (minimal 8 karakter)'`, gagal bila duplikat | 10 |
| 4 | `Fase2MasterKantongTest.php` (6) | `menolak akses tanpa login` | 401 needs/pockets | 10 |
| | | `menyemai kategori dan dua kantong bawaan sekali saja` | 11 kategori; kantong `['utama','sisa']` urut; idempoten | 01-data-master, 02 |
| | | `membuat kebutuhan beserta kantongnya dan memvalidasi aturan tetap/fleksibel` | need→pocket `token`; `tetap` wajib due_day/pay_method; fleksibel ditolak bila tidak sah; `is_tekor`→pocket `tekor` | 01, 07 |
| | | `mengarsipkan kebutuhan dan kategori aturan tidak boleh diarsipkan` | archive/restore need; kategori `Gaji` terkunci, `Makan` boleh | 01 |
| | | `memisahkan data antar akun` | 404 lintas akun | isolasi |
| | | `menghitung saldo dari log dan log tidak bisa diubah atau dihapus` | saldo turunan dari `pocket_logs` (`'70000.00'`/`'30000.00'`); UPDATE/DELETE raw melempar Exception (**trigger append-only**) | 02 (ledger append-only, batasan keras) |
| 5 | `Fase3SisaTabunganTest.php` (5) | `membuat, mengubah, dan menandai satu pecahan pinjaman bawaan` | tabungan, `is_default_loan` hanya satu, target | 06 |
| | | `memindahkan uang secara atomik sesuai rute yang diizinkan` | transfer utama→tabungan→tabungan; tolak tabungan→utama, utama→sisa, saldo kurang; 2 log `pindah` | 02, 06 (rute pindah) |
| | | `log memuat nama kantong dan arah relatif terhadap kantong yang disaring` | `from_name`, `to_name`, `direction` (`out`/`in`/null), `/pockets/{id}/logs`, `/log/{id}`, isolasi | 02 |
| | | `menarik Kantong Sisa untuk Keluar atau Other dan memindahkannya ke Dompet Utama` | withdraw sisa: kategori Keluar, `Other` wajib `note`, kategori `Gaji` ditolak, saldo kurang ditolak; `reason_detail` | 06 |
| | | `mengarsipkan pecahan hanya bila saldonya nol dan tidak lintas akun` | arsip hanya saldo 0, tak bisa jadi tujuan transfer, restore | 06 |
| 6 | `Fase4JatahTokenTest.php` (5) | `menyusun draf dari nol, menyimpannya, lalu menyetujui dan memindahkan uang secara atomik` | alur current→store(nol)→items→approve; total draf; saldo utama/kantong; approve ganda ditolak; **salinan jatah tak berubah saat master berubah (#52)** | 03 (jatah, snapshot butir) |
| | | `menolak persetujuan bila total melebihi saldo Dompet Utama dan menyebut kelebihannya` | 422 + pesan `kelebihan Rp 60.000`; tak ada log `jatah` | 03 |
| | | `mengubah jatah di tengah periode: tambah dari Dompet Utama, kurangi hanya token yang utuh` | edit tokens; kurang < terpakai 422; log `Jatah dikurangi%` | 03 |
| | | `menyalin periode lalu dan memakai template, menandai kebutuhan nonaktif, dan mengunci periode` | `source=salin`, `can_copy`, `blocked_by`, `inactive`, approve terkunci sampai periode lalu ditutup (`closed_at`), template | 03 |
| | | `menjaga jatah antar akun dan butuh login` | 401, 404 lintas akun | isolasi |
| 7 | `Fase5TransaksiTest.php` (11) | `mencatat pemakaian token dengan kembalian ke Kantong Sisa` | tx token: `change`, `shortfall`, saldo kantong, sisa | 04 |
| | | `menutup tekor dari saran urut, memecah antar kantong, dan menolak total yang tidak pas` | preview `plan` urut `tekor`→`sisa`, validasi `sources`, log `tutup_kekurangan` flags `saran=diterima/dipilih_sendiri`, `talangan` | 05 |
| | | `mencatat token tambahan di luar jatah dan menandainya di log` | `extra_tokens`, flags `bukan_dari_jatah`, `token_tambahan` | 05 |
| | | `meminjam dari tabungan sampai minus lalu mengembalikannya manual` | preview `borrows`, `loan_total`, saldo negatif, `/loans`, `/loans/repay` (batas), flags `pinjaman`, `minus` | 05 |
| | | `mencatat Other masuk, keluar, pindah, susulan, dan memvalidasi kategori` | note wajib; tanggal masa depan ditolak; `backdated`; flags `susulan`, `tanggal_asli`; masuk/keluar/pindah; kategori jenis salah; `/transactions/notes` | 04 |
| | | `membatalkan transaksi lewat entri pembalik dan menolak pembatalan ganda atau saldo kurang` | reverse → 2 log `pembalik`; ganda ditolak; kembalian terpakai ditolak | 04 (koreksi lewat entri pembalik) |
| | | `menyertakan bahan pintasan Catat: nominal tersering dan kategori terakhir per jenis` | `/transactions/hints` (keluar/masuk: amounts, category_id), transaksi dibatalkan tak dihitung | 04 (pintasan) |
| | | `menyingkat keterangan log jatah tanpa mengulang nama kantong` | regex `^\d+ token × Rp` pada `reason_detail` | 02 — **teks tampilan di server** |
| | | `menyaring log per jenis kantong` | `/log?kind=`; `kind=ngawur` 422 | 02 |
| | | `menyertakan bahan pintasan kebutuhan: urutan pemakaian, terakhir dipakai, sisa token` | `uses_60d`, `last_used_on`, `tokens_left` (+ efek reverse) | 04 |
| | | `menandai pemakaian token sesuai frekuensi pengingat di butir jatah (opsional)` | `freq_times/every/unit` (`hari`), `freq_used` | 03 |
| 8 | `Fase6BiayaTetapTest.php` (7) | `menempatkan tanggal jatuh tempo di dalam periode dan menggeser tanggal 31 ke akhir bulan` | `BillFund::dueDate` (kelas statis langsung, period_start_day 25) | 07 |
| | | `menghitung dana tagihan dari perkiraan biaya tetap langsung yang belum dibayar` | `/bills`: bills, `fund`, `paid`, `paid_amount` | 07 |
| | | `menandai tagihan lewat token sebagai dibayar setelah token dipakai dan membatalkannya kembali` | paid ikut tx token & reverse | 07 |
| | | `mengubah jatuh tempo untuk satu periode tanpa mengubah data master` | `PUT /bills/{id}/due`, `overridden` | 07 |
| | | `memunculkan reminder sebelum saldo Utama di bawah dana tagihan, sekali per hari, dan menandai log` | 409 + `reminder{fund,after,bills}`; `confirm_bill_reminder`; flag `reminder_tagihan` | 07 (reminder) |
| | | `tidak mengingatkan bila saldo setelah tindakan masih cukup untuk dana tagihan` | kasus negatif | 07 |
| | | `mengingatkan saat Other Keluar dan saat persetujuan jatah menembus dana tagihan` | 409 di approve jatah dan tx `keluar` | 07 |
| 9 | `Fase7TutupBulanTest.php` (3) | `menolak Tutup Bulan sebelum periode berakhir` | `/period/close` target `closable=false`; POST 422 `period` | 08 |
| | | `menutup periode: sisa token ke Sisa, pecahan Utama, potret tersimpan, dan periode terkunci` | summary `kembalian`, split Utama, `/period/closings`, detail `summary.penutupan.pecahan_utama`, `comparison=null`, CSV, tx ter-reverse ditolak 422 setelah ditutup | 08 (potret, kunci periode) |
| | | `meminta persetujuan bila ada tagihan token belum dibayar dan menandainya di potret` | 422 `accept_unpaid`; `unpaid_token_bills[0].catatan` memuat `belum dibayar` | 08 — **teks di potret tersimpan** |
| 10 | `Fase8LaporanTest.php` (4) | `menghitung laporan per kebutuhan, selisih, dan saldo tanpa mengubah data` | `/reports`: cell `jatah_tokens`, `used_tokens`, `kembalian`, `tekor`, `verdict=hemat`, totals `net`, saldo `sisa`; GET tak mengubah log | 11 |
| | | `menaruh catatan susulan di periode pencatatan atau tanggal kejadian sesuai pilihan` | `basis=record|event`, `susulan_count`, range from/to, `basis=salah` 422 | 11 |
| | | `melayani transaksi berpaginasi hanya bila page diberikan` | bentuk respons dengan/tanpa `page` | 04 |
| | | `menyaring riwayat berpaginasi menurut jenis, bulan, dan kata kunci` | filter `type=masuk`, `month`, `q=kopi` | 04 |
| 11 | `Fase9NotifikasiTest.php` (4) | `membuat notifikasi token habis sekali per periode dan menandainya terbaca` | `type_key=token_habis`, dedupe, `read-all` | 09 |
| | | `memberi pengingat jatuh tempo H-3 dan tidak mengulang di hari yang sama` | `NotificationEngine::evaluate` ×2 → 1 baris `jatuh_tempo` | 09 |
| | | `menghormati pengaturan mati per jenis dan per grup` | prefs `groups.biaya_tetap.mode=mati`, `types.jatuh_tempo.mode=app` | 09 |
| | | `mengirim email penting langsung dan sisanya ringkasan, hanya jika timezone terisi` | `NotificationMailer::send` | 09 |

### 1.2 Frontend (`frontend\src`, Vitest + jsdom + Testing Library; fetch di-stub global)

| Berkas | Test case (nama persis) | Yang diverifikasi |
|---|---|---|
| `App.test.tsx` (15) | `menampilkan halaman masuk bila belum login` | 401 `/api/me` → heading "Masuk" |
| | `menampilkan pengaturan bila sudah login` | `/pengaturan`: tombol `/Tanggal mulai periode/` berisi "Tanggal 1" |
| | `menampilkan kesalahan dari server saat login gagal` | label "Email", "Kata sandi", pesan server 422 di `role=alert` |
| | `membuat pecahan tabungan dari halaman Tabungan` | `/tabungan`: "Rp 25.000", "Tambah pecahan", "Nama pecahan", `/Target/`, "Simpan", progressbar "Progres Dana Darurat" |
| | `membuat jatah dari nol dan menampilkan draf` | `/jatah`: "Mulai dari nol", "Draf", "Belum ada butir" |
| | `menambah kebutuhan dari halaman Kebutuhan` | `/kebutuhan`: "Tambah kebutuhan", "Nama", "Kategori", "Makan", `/Nilai satu token/`, "Rp 10.000" |
| | `mencatat token yang kurang lalu menutup dari kantong lain` | "Catat transaksi", `/Uang yang dibayar/`, "Simpan", `/Terisi Rp 6\.000 dari Rp 6\.000/`, "Simpan transaksi"; body POST `{type:'token',need_id:3,paid:'31000',sources:[{pocket_id:9,amount:'6000'}]}` |
| | `menampilkan riwayat nyata di Beranda` | tx `masuk` "Bonus", teks `+Rp 250.000` |
| | `menampilkan daftar tagihan dan dana tagihan` | `/tagihan`: "Sewa kos", "Rp 1.200.000", "1 dari 1 belum dibayar" |
| | `menahan tindakan dengan reminder tagihan lalu mengulang dengan konfirmasi` | "Pindah", `/Jumlah/`, "Pindahkan", "Ingat tagihanmu", "Lanjutkan"; body `confirm_bill_reminder` false→true |
| | `menampilkan layar Tutup Bulan dan mengunci tombol sampai tagihan token disetujui` | `/tutup-bulan`: tombol `/Tutup bulan/` disabled; teks "Belum ada periode sebelumnya untuk dibandingkan"; switch `/Lanjutkan konversi/` |
| | `menampilkan laporan dengan tanda sementara dan tanpa NaN` | `/laporan/tren`: "sementara", "+1 tambahan", tanpa "NaN" |
| | `halaman Semua riwayat berpaginasi` | `/riwayat`: "Berikutnya" |
| | `+1 token menyimpan satu token dan menawarkan Batalkan` | `/kebutuhan`: "Sisa 9 token", aria "Catat 1 token Kopi", "Transaksi tersimpan", "Batalkan", body `{type:'token',need_id:7,tokens:1}` |
| | `+1 token tidak menyimpan bila saldo kurang` | `role=dialog` muncul, tanpa POST |
| `calcToken.test.ts` (1) | `menghitung token sebulan dibulatkan ke atas` | `daysInPeriod('2026-12')=31`; `tokensFor(n, every, unit)` dengan unit `'hari'`, `'minggu'`, `'bulan'` |
| `inputs.test.tsx` (4) | `Stepper berhenti di batas maksimum` (aria `/tambah/i`); `MonthStepper tidak melewati batas` ("Bulan sebelumnya"/"Bulan berikutnya"); `TextField Rp: tombol isi cepat mengisi nilai` (label "Pas", nilai `5.000`); `FilterSheet menampilkan jumlah filter aktif` (aria `2 filter aktif`) | komponen `ui.tsx` |
| `money.test.ts` (3) | `meringkas dengan satu desimal tanpa nol di belakang`; `tidak menghasilkan 1.000 rb saat pembulatan melewati batas`; `menangani negatif dan nilai tidak valid` | `rpShort`: `Rp\u00a045\u00a0rb`, `1,5\u00a0jt`, `2,3\u00a0M` — **format angka/satuan locale-id hardcode (NBSP)** |
| `nominal.test.ts` (4) | `menghitung dengan prioritas operator`; `null bila belum utuh`; `membaca format tempelan umum`; `menolak teks bukan angka dan hasil negatif` | `evalExpr/parseNominal`: `1,5jt`, `500rb`, `3x15.000`, `Rp 1.250.000,00` — **parser sintaks id** |
| `test-setup.ts` | (setup) `@testing-library/jest-dom/vitest` | tidak ada stub scrollTo/localStorage/Intl/locale |

Konfigurasi: `vite.config.ts` blok `test` = jsdom, `setupFiles ./src/test-setup.ts`, `globals:true`. `package.json`: `test = vitest run`, `lint = oxlint`, `build = tsc -b && vite build`. **Tidak ada skrip `test:e2e`**, tak ada `typecheck` terpisah (build memakai `tsc -b`). Playwright terpasang tetapi tanpa `playwright.config` dan tanpa spesifikasi `*.spec`.

### 1.3 E2E (`frontend\e2e\*.mjs`) — bukan uji, melainkan skrip audit manual

Bukan bagian dari `vitest`/`npm test`; tidak ada asersi lulus/gagal selain pencetakan. Butuh backend :8000, vite :5199 (`BASE` hardcode), akun `demo|stress|empty@kantongajaib.test` / sandi `password` (dari `DemoSeeder`/`StressSeeder`), viewport 360 px (btn/row) atau 320/360/412/768/1280 (ui).
- `btn-audit.mjs`: sidik gaya semua `.btn.wide, .btn.soft` per halaman (tinggi, radius, warna) — selektor kelas CSS, bukan identifier Indonesia. Daftar `seeds` (17 rute Indonesia, baris 6).
- `row-lines.mjs`: baris `.row, .link-row, .trx` dengan >1 teks (`small,.row-meta,.chip,.rpt-note`). `seeds` baris 6.
- `ui-audit.mjs`: R1 overflow, R2 elemen keluar viewport, R3 target sentuh <44 px, R4 error konsol/respons API ≥400, R5 teks terpotong, R9 tanpa nama aksesibel; tulis `docs/development/ui-audit-output/` (path absolut hardcode `D:/Research/Kantong-Ajaib/...`, baris 12) + `report-<acct>.json`. `seeds` 14 rute (baris 13). Crawl otomatis mengikuti `a[href^="/"]`.
Dampak rename: `seeds` (route lama), email akun `@kantongajaib.test` (jika merek diganti), path output docs. Skrip ini **berguna** sebagai uji regresi visual/aksesibilitas pasca-rename dan i18n (panjang teks EN vs ID → overflow R1/R5) — layak dijadikan gerbang.

## 2. Nilai Indonesia yang di-hardcode di uji (titik pecah saat rename)

Kolom "Baris" = nomor baris tempat pola muncul (dari pemindaian; kutipan di kolom nilai).

### 2.1 Enum / kunci API (nilai data)
| Kategori | Nilai | Dipakai di |
|---|---|---|
| `pocket.kind` | `'utama'`, `'sisa'`, `'token'`, `'tekor'`, `'tabungan'` | Fase2 (L27,33,36,38,40,43,45,51,55,56,74–84); Fase3 (L9–12,27,65,69,77,82,86–88); Fase4 (L6,10,27…); Fase5 (L190,194,206,224–226); AkunDaftar (L125–154 `firstWhere('kind','utama')`); frontend App.test (`kind:'utama'/'sisa'/'tabungan'` L64–66, L238–243 dst) |
| `need.type` | `'tetap'`, `'fleksibel'` | Fase2 L11; Fase4 L6; Fase6 L8; Fase7 L59; Fase5 L12; App.test `type:'fleksibel'` |
| `need.pay_method` | `'token'`, `'langsung'` | Fase2 L11; Fase6 L8–10; Fase7 L59; App.test (bill `pay_method:'langsung'`, quickNeed `'token'`) |
| `transaction.type` | `'token'`, `'keluar'`, `'masuk'`, `'pindah'` | Fase5 (L23,28,53–93,103,121–136,…), Fase6 L54,87,119, Fase7, Fase8 (L21,35,65), Fase9, AkunDaftar L130 (`'keluar'`); App.test `type:'masuk'`, `'token'`, `'keluar'` |
| `category.kind` | `'keluar'` (di data stub App.test) | App.test L~115 |
| `pocket_logs.event` | `'saldo_awal'`, `'pindah'`, `'kembalian'`, `'keluar'`, `'jatah'`, `'tutup_kekurangan'`, `'pembalik'` | AkunDaftar L130–134 (insert raw); Fase2 L74–84; Fase3 L9–27,65,69; Fase4 L77,87,94; Fase5 L46–70,145,163–173; query `/api/log?event=pindah|keluar|jatah` |
| `log.flags` kunci/nilai | `saran` = `'diterima'` / `'dipilih_sendiri'`; `talangan`; `bukan_dari_jatah`; `token_tambahan`; `pinjaman`; `minus`; `susulan`; `tanggal_asli`; `reminder_tagihan` | Fase5 L56,64–70,79,84–85,103–106,134–136; Fase6 L50 |
| `allotment.source` | `'nol'`, `'salin'` | Fase4 L27–30,55–69; Fase6 L87–113; Fase7; Fase9 |
| status/verdict | `'approved'`, `'open'`, `'hemat'`; `jatah_tokens` | Fase4 L30; Fase8 L13,21,22; Fase7 (potret) |
| `freq_unit` | `'hari'` | Fase5 L224–226; calcToken.test (`'hari','minggu','bulan'`) |
| ringkasan potret | kunci `kembalian`, `penutupan.pecahan_utama`, `unpaid_token_bills[].catatan`, `accept_unpaid`, `utama_split` | Fase7 L24,31,34,35,44,54,59–65; App.test L~160 (`kembalian`, `tekor_used`) |
| notifikasi | `type_key` `'token_habis'`, `'jatuh_tempo'`; grup `'biaya_tetap'`; mode `'mati'`, `'app'` | Fase9 L17,21,24,38,46,49–53 |
| param validasi | `kind=ngawur`, `basis=salah`, `month=bukan`, `confirm_bill_reminder` | Fase5 L168; Fase8 L35,65,66; Fase6 L38,50; App.test (body `confirm_bill_reminder`) |
| nama kolom/tabel | `pocket_logs`, `allotments` (sudah Inggris) — **setengah Inggris**: respons campur (`jatah_tokens`, `kembalian`, `tekor` kolom/key vs `tokens`, `period`) | Fase8 L21–24 |

### 2.2 Nama/teks data seed yang diasumsikan uji
- Kategori bawaan (diambil via `firstWhere('name', …)`): `'Tagihan'` (Fase2 L33,43; Fase4), `'Gaji'` (Fase2 L45; Fase3 L77 → *harus* terkunci/ditolak), `'Makan'` (Fase2 L45, Fase3 L77, Fase5, Fase6 L9, Fase7 L59), `'Other'` (Fase3 L77–88). **Jumlah 11** (Fase2 L36–40). Kategori terkunci = `Gaji` (PRD 01). Rename kategori seed = pecah.
- Kantong bawaan: nama `'Dompet Utama'` (Fase3 L65: `from_name`), `'Kantong Sisa'` (App.test fixture), kind urut `['utama','sisa']`.
- Pesan server: `'kelebihan Rp 60.000'` (Fase4 L51, format rupiah id + kata Indonesia di server), `'Jatah dikurangi%'` (Fase4 L68; **LIKE terhadap `reason` yang tersimpan di DB**), `'belum dibayar'` (Fase7 L65, teks tersimpan di potret), regex `'/^\d+ token × Rp/'` (Fase5 L194), `'2000-01'` di pesan (Fase4 L61).
- Teks CLI: `'Kata sandi (minimal 8 karakter)'` (AkunPengaturan L64) — pertanyaan artisan.
- URL SPA di email: `'https://kantong.test/atur-ulang?token='` (AkunDaftar L~143 setelah `str_starts_with`), nama tautan `kantong.test`.
- Kelas: `App\Mail\KodeVerifikasi` (AkunDaftar L5, L12–20), `->kode` (properti), helper `daftar()`, `kodeTerkirim()`, `tagihan()`, `jatahSiap()`.
- Rute API hardcode: `/api/needs`, `/api/pockets`, `/api/categories`, `/api/transfers`, `/api/allotments[...]`, `/api/transactions[...]`, `/api/loans[...]`, `/api/bills`, `/api/period/close`, `/api/period/closings`, `/api/reports`, `/api/log`, `/api/notifications`, `/api/notification-prefs`, `/api/backup/*`, `/api/verify-email`, `/api/forgot-password`, `/api/reset-password` — sudah Inggris, **aman** kecuali rute dan nama kunci JSON ikut diganti. Daftar rute terbuka `AkunDaftarTest` L~167 (`$terbuka`).
- Perintah artisan: `account:create` (sudah Inggris).
- File ZIP: `users.csv`, `sessions.csv` (Inggris).

### 2.3 Frontend: teks UI & route (rapuh terhadap i18n)
Hampir **semua** asersi frontend memakai teks Indonesia (kueri `getByRole('button',{name})`, `findByText`, `getByLabelText`): "Masuk", "Email", "Kata sandi", "Email atau kata sandi salah." (dari mock server), "Tanggal mulai periode", "Tanggal 1", "Tambah pecahan", "Nama pecahan", "Target", "Simpan", "Progres Dana Darurat", "Mulai dari nol", "Draf", "Belum ada butir", "Tambah kebutuhan", "Nama", "Kategori", "Nilai satu token", "Catat transaksi", "Uang yang dibayar", "Terisi Rp 6.000 dari Rp 6.000", "Simpan transaksi", "+Rp 250.000", "1 dari 1 belum dibayar", "Pindah", "Jumlah", "Pindahkan", "Ingat tagihanmu", "Lanjutkan", "Tutup bulan", "Belum ada periode sebelumnya untuk dibandingkan", "Lanjutkan konversi", "sementara", "+1 tambahan", "Berikutnya", "Sisa 9 token", "Catat 1 token Kopi", "Transaksi tersimpan", "Batalkan"; inputs.test: "Jumlah", "tambah", "Bulan sebelumnya", "Bulan berikutnya", "Pas", "2 filter aktif".
Route Indonesia di `renderApp()`: `/pengaturan` (L~44), `/tabungan` (L~64,238), `/jatah` (L~91), `/kebutuhan` (L~110,~340), `/tagihan` (L~230), `/tutup-bulan` (L~260), `/laporan/tren` (L~285), `/riwayat` (L~300). `inputs.test.tsx` mencocokkan label berbahasa Indonesia. Nilai uang dirender `Rp 25.000` (separator titik, NBSP pada ringkas): `money.test.ts` L7–16 mengasumsikan locale id-ID dan "rb/jt/M".
Harapan i18n: setelah ganti ke i18n, kueri berbasis teks harus diganti ke kunci terjemahan/`getByRole` + locale tetap `id` di test, atau aksesor `data-testid`.

## 3. Data uji / factory / seed yang dipakai

- Satu-satunya factory: `UserFactory` (name faker, email `safeEmail` unik, `email_verified_at=now()`, sandi hash `password`, state `unverified()`). Akun eksplisit pakai email `rina@example.test`, `a@b.test`, `admin@example.test`.
- Tidak ada factory model domain (Pocket, Need, Transaction, Allotment, Category). Data dibangun lewat **API HTTP** (`postJson`) dan **insert raw** ke `pocket_logs` (kolom: `user_id, event, from_pocket_id, to_pocket_id, reason, amount, period, occurred_at, created_at`) dan `->transactions()->create([...])` langsung (AkunDaftar L~138, Fase8 L~62). Insert raw/`DB::table('allotments')->update(...)` mengikat uji ke **nama kolom DB** → rename kolom/tabel pecah (mis. `period`, `closed_at`, `reason`, `event`, `amount`).
- Seed produksi di uji: seeding kategori/kantong bawaan dipicu `/api/categories` & `/api/pockets` (lazy, lewat `AkunDefaults`), bukan seeder.
- Tanggal: `Carbon::setTestNow('2027-01-10 09:00:00')`, `'2027-02-02'`, `'2027-01-17'`; periode hardcode `'2026-12'`, `'2026-11'`, `'2000-01'`, `'2027-01'`, `'2027-02'`. Periode '2026-12' dipakai sebagai literal di insert `pocket_logs` sementara tes lain memakai `now()` → **uji bergantung jam sistem** (`now()->format('Y-m')` di Fase4 L~84, Fase5 `today`). Berisiko lintas pergantian periode/awal bulan.
- Seeder non-uji (`AkunNormalSeeder`, `DemoSeeder`, `StressSeeder`, `DatabaseSeeder`): dipakai skrip e2e (akun `demo`/`stress`); **tidak** dipanggil Pest.
- Frontend: fixture inline (objek `need`, `preview`, `summary`, `report`) dengan key Indonesia/campur (`kembalian`, `tekor`, `verdict:'hemat'`, `jatah_tokens`).

## 4. Peta cakupan

### 4.1 Tidak ada uji sama sekali (backend)
Controller/service/endpoint:
- `CategoryController`: `POST /categories` (buat), `PUT /categories/{id}` (ubah; hanya dipakai di uji isolasi sebagai 404), `POST /categories/{id}/restore`; validasi nama kembar, jenis `masuk/keluar`; kategori terkunci selain `Gaji`?
- `NeedController::update` jalur sukses (dipakai hanya sekali di Fase4 untuk #52) — tak ada uji validasi ubah tipe tetap↔fleksibel, ubah `is_tekor`, ubah `pay_method`.
- `AuthController`: `POST /logout`, `GET /me` (hanya sebagian), jalur `me` mengembalikan field lain; login dibatasi throttle (10/mnt) tidak dites perilakunya.
- `SettingsController`: `salary_day`, `salary_estimate` (ada di fixture frontend, **tidak** di uji backend); `default_send_hour` validasi rentang; `notification_email` format.
- `NotificationController`: `POST /notifications/{id}/read`, `GET /notification-prefs`, isolasi antar akun; sebagian tipe notifikasi lain (pinjaman belum lunas, gaji, tekor, kantong sisa melebihi ambang `kantong_sisa_threshold`, tabungan target) — hanya `token_habis` dan `jatuh_tempo` yang dicakup. `RunNotifications` (artisan) tak dites. `AppServiceProvider` rate limiter `app-api` tak dites.
- `PeriodClosingController`: `GET /period/closings/{id}/csv` hanya `assertOk` (isi tak dicek), `utama_split` valid dengan >1 pecahan, `comparison` periode ke-2 (bandingkan dengan sebelumnya) tak dites (hanya `null`), `sisa_suggestion`, penutupan ganda, perubahan `period_start_day` mengubah potret.
- `PeriodService` (potong periode: `period_start_day` ≠ 1, bulan Februari) — hanya `BillFund::dueDate` dites dengan start 25; hitung periode saat `occurred_on` di batas periode tak dites.
- `ReportController`/`Report`: `from/to` tak valid, periode tertutup vs terbuka (hanya `open`), tren, tabungan di `saldo[].tabungan`, kebutuhan nonaktif; verdict selain `hemat` (`tekor`, `pas`?) tak dites.
- `LogPresenter`: hanya `reason_detail` jatah/keluar dan `direction`; teks tampilan untuk event lain (`pembalik`, `tutup_kekurangan`, `kembalian`) tak dites.
- `LoanController`: GET dan repay dasar dites; pelunasan sebagian lintas dua pinjaman, pinjaman dari >1 tabungan tak dites.
- `ShortfallPlanner`: urutan penuh saran (tekor → sisa → default loan → tabungan lain → utama?) hanya skenario 2 langkah; skenario `uncovered > 0` & `borrows` multi-sumber.
- `BackupController::sql` — hanya 401/403 (tanpa isi, tanpa uji sukses); `csv` hanya `users.csv`; tabel lain di CSV tak dicek.
- `EnsureCanBackup` — dicakup tidak langsung.
- `ResetPassword` artisan command: **tak dites**. `CreateAccount` sebagian.
- `VerifikasiEmail`: dicakup via feature; kelas `KodeVerifikasi` (Mailable) — isi/subjek/tampilan email tak dites; email notifikasi (`NotificationMailer`) hanya hitungan 0/1, konten tak dites.
- `PocketController::update` (target kosong/negatif), `restore`; `PocketBalance` (negatif/pinjaman) tak unit.
- Models: `scope`, relasi, casting uang (string `.00`) tak diuji langsung; **tidak ada uji Unit sama sekali**.
- Migrasi: **tak ada uji migrasi** (`up` data), terutama `2026_12_03_170000_perbarui_tautan_notifikasi_lama` (rewriting `link` notifikasi: `/tabungan?kembalikan=1`, `/?catat=1`, `/tagihan?bayar={id}`) — `down()` kosong. Tidak ada uji trigger MySQL; tidak ada uji `migrate:fresh` lintas driver; tidak ada uji `migrate:rollback`.
- Seeder (`DemoSeeder`, `StressSeeder`, `AkunNormalSeeder`) tak dites (dipakai skrip e2e).

Aturan bisnis tanpa uji eksplisit (per PRD): tutup bulan **mengunci semua tulisan ke periode itu** (hanya `reverse` yang dicek; transaksi `occurred_on` di periode tertutup, ubah jatah, transfer lintas?); `#52` hanya untuk satu bidang (token_value) — butir lain (`name`, `category`) tidak; kebutuhan nonaktif tidak boleh menerima transaksi; konsistensi `sum(log)=saldo` (invarian ledger global) tidak dites; atomisitas `approve`/`transfer` saat gagal di tengah (rollback transaksi DB) tidak dites; keamanan mass-assignment/`user_id` palsu; idempotensi seed AkunDefaults saat balapan.

### 4.2 Frontend tanpa uji
Dari ±60 berkas: yang tersentuh uji hanya jalur tipis lewat `App`. **Tidak ada uji** untuk: `AuthPages.tsx` (RegisterPage, VerifyPage OTP, ForgotPage, ResetPage — kritis karena OTP & tautan atur ulang), `LoginPage.tsx` (hanya 1 jalur gagal), `Beranda.tsx` (hanya daftar riwayat), `CatatSheet.tsx` (alur tekor saja; tidak: Other masuk/keluar/pindah, susulan, pinjaman, token tambahan), `JatahPage.tsx` (hanya mulai dari nol; tidak: tambah butir, setujui, salin, template, ubah di tengah periode, frekuensi), `KantongPage`, `KebutuhanDetailPage`, `PocketDetailPage`, `TransactionDetailPage` (reverse), `LogPage`, `LogDetailPage`, `LogList`, `LaporanPage` (hanya `/laporan/tren`, tidak `/laporan`, basis `event`), `RiwayatPeriodePage` (tiga layar), `NotifikasiPage`, `NotifikasiPrefsPage`, `SearchPage`, `SettingsPage` (hanya render awal, tidak simpan/cadangan/keluar), `TabunganPage` (pinjaman/kembalikan, arsip, `?kembalikan=1`), `TagihanPage` (`?bayar=`, ubah jatuh tempo), `QuickToken` (dites), `ReminderGate` (dites sebagian lewat Pindah), `Shell` (nav, route), `PullToRefresh`, `Toast`, `Skeletons`, `Icon`, `FreqInfo`, `TokenCalc`, `KeyboardMock`, `theme.ts` (dark mode), `kantongGroups.ts`, `api.ts` (18 KB: klien, `ApiError`, header CSRF/Sanctum — tak diuji sendiri), `ui.tsx` (30 KB; hanya Stepper, MonthStepper, TextField, FilterSheet; tak: Sheet, Select, Switch, Chip, dll.), `main.tsx`, `index.css`/`tokens.css`.
Tidak ada uji: redirect `/pengaturan/kebutuhan` → `/kebutuhan`; route `*` → `/`; PWA (manifest `lang:'id'`, `shortcuts` URL `/?catat=token`, `/tagihan`); deep link `?catat=`, `?bayar=`, `?kembalikan=`; localStorage `kantong-authed`; format tanggal (tak ada uji tanggal sama sekali); fokus/aksesibilitas; dark mode.

### 4.3 Rapuh (bergantung teks UI / jam / urutan)
- **Frontend**: hampir semua asersi bergantung pada teks UI Indonesia (bagian 2.3) → 100% pecah saat i18n tanpa penyesuaian. Beberapa bergantung pada fragmen teks gabungan (`Terisi Rp 6.000 dari Rp 6.000`, `1 dari 1 belum dibayar`, `Sisa 9 token`).
- **Frontend**: `fetch` di-stub dengan kecocokan string URL persis (`url === '/api/transactions'`, `url.startsWith('/api/needs')`) → mengikat uji ke rute API dan string query; tak ada MSW.
- **Frontend**: `money.test.ts` bergantung pada karakter NBSP dan singkatan `rb/jt/M` — jika memakai `Intl` per locale hasil berubah (en: `Rp 45K`/`1.5M`?).
- **Backend**: bergantung pada pesan bahasa Indonesia (`kelebihan Rp 60.000`, `belum dibayar`, `Jatah dikurangi%`, regex `token × Rp`), nama kategori/kantong seed, kolom `reason` tersimpan sebagai teks Indonesia (artinya catatan lama di DB prod berbahasa Indonesia **tidak dapat** ditranslasi tanpa menyimpan kode/parameter).
- **Backend**: ketergantungan helper global lintas berkas (bagian 1.1); `now()` vs literal `'2026-12'`; `travel(11)->minutes()`; ketergantungan urutan `firstWhere('kind','utama')` & `->first()` kategori (`collect(...)->first()['id']`, kategori pertama bergantung urutan seed); `toBeIn([404, 422])` (isolasi longgar).
- Uji isolasi `semua rute data wajib login` bagus (introspeksi rute) — tetap berlaku setelah rename tanpa perubahan jika rute tak berganti.
- Tak ada uji kontrak API (bentuk respons penuh) kecuali `assertJsonStructure` sporadis → setelah rename key JSON, tipe TS di `api.ts` bisa menyimpang diam-diam (tsc tidak melihat backend).

## 5. Rekomendasi strategi pengujian untuk rombak

Prinsip: ubah satu sumbu setiap tahap (nama DB → API → UI → teks) dengan **jaring pengaman golden/karakterisasi hijau sebelum, sama sesudah**. Karena uji sekarang memegang nilai Indonesia, kita pakai *uji-yang-dikarakterisasi* sebagai oracle, lalu ubah nilai di uji bersama kode (mekanik, satu commit per sumbu), bukan menulis ulang logika uji.

### 5.1 Uji yang ditambah PERTAMA (sebelum menyentuh kode), urut prioritas
1. **Golden snapshot respons API** (backend, Pest): skenario kanonik tunggal (akun dengan jatah, transaksi token, tekor, pinjaman, tutup bulan, laporan, notifikasi) lalu simpan JSON tiap endpoint GET/POST ke `tests/golden/*.json` (normalisasi id, timestamp). Setelah rename: bandingkan dengan **peta kunci/nilai lama→baru** (tabel pemetaan) alih-alih diff buta. Wajib mencakup `/pockets`, `/needs`, `/categories`, `/allotments/current`, `/transactions` (+preview/hints), `/log`, `/bills`, `/loans`, `/reports`, `/period/close` (+closings), `/notifications`, `/settings`, `/me`.
2. **Invarian ledger sebelum/sesudah migrasi**: uji yang (a) membangun data lewat skenario kanonik, (b) menghitung `SUM(amount)` per kantong per event, saldo per kantong, total uang sistem (utama+kantong = pemasukan − keluaran), dan jumlah baris `pocket_logs`; simpan sebagai fixture. Dijalankan juga terhadap **salinan DB nyata** (dump) sebelum/sesudah migrasi rename: saldo tiap kantong, total per periode, jumlah log identik ke sen. Termasuk uji `sum(log)=saldo` (invarian) sebagai uji permanen.
3. **Uji migrasi data naik-turun**: untuk setiap migrasi rename (enum nilai Indonesia→Inggris di `pocket_logs.event`, `pockets.kind`, `needs.type/pay_method`, `transactions.type`, `allotments.source`, `notifications.type_key`, key JSON `flags`/`summary`, `settings` pref JSON): isi DB (SQLite & MySQL jika tersedia) dengan data lama → `migrate` → asersi nilai baru + saldo sama → `migrate:rollback` → nilai lama kembali, **dan** kasus enum tak dikenal (data korup). Penting: `down()` migrasi 2026_12_03_170000 kosong — rollback tak simetris; tulis `down()` nyata atau tegaskan "tak bisa dibalik".
4. **Uji trigger append-only** untuk **kedua dialek** (SQLite sekarang; MySQL `SIGNAL`) **dan setelah rename tabel/kolom**: trigger dibuat dengan nama kolom/tabel; rename tabel (`pocket_logs` → `ledger_entries`?) harus membangun ulang trigger (catatan di migrasi transactions: ALTER pada SQLite menghapus trigger). Uji: UPDATE, DELETE, `TRUNCATE`, `UPDATE ... SET reason` ditolak sebelum dan sesudah semua migrasi; plus uji "trigger masih ada setelah `migrate:fresh` dan setelah tiap migrasi ALTER".
5. **Uji potret periode tidak berubah**: potret `period_closings.summary` (JSON) yang sudah tersimpan memakai kunci Indonesia (`kembalian`, `penutupan`, `pecahan_utama`, `catatan` teks Indonesia). Uji: baca potret lama (fixture JSON versi lama) lewat `GET /period/closings/{id}` dan CSV sebelum dan sesudah → konten angka identik; renderer tahan terhadap dua versi skema (atau migrasi data potret). Potret adalah arsip: **tidak boleh dihitung ulang** dengan logika baru; uji bahwa tetap sama bila data master/log berubah (sudah sebagian: pakai fixture beku).
6. **Uji redirect/alias route lama**: SPA — `/jatah`, `/tabungan`, `/kebutuhan`, `/tagihan`, `/tutup-bulan`, `/laporan[/...]`, `/riwayat[/...]`, `/riwayat-periode`, `/pengaturan[/...]`, `/notifikasi`, `/cari`, `/kantong/:kind` (nilai `:kind` `utama|sisa|token` juga di URL!), `/daftar`, `/verifikasi`, `/lupa`, `/atur-ulang` → `<Navigate>` ke padanan Inggris dengan query terjaga (`?catat=`, `?bayar=`, `?kembalikan=`, `?token=&email=`). API: bila API lama dipanggil klien lama/PWA ter-cache, uji 301/308 atau alias. Layanan PWA `shortcuts` & `start_url`.
7. **Uji tautan notifikasi lama & email**: notifikasi tersimpan `link` (`/tabungan?kembalikan=1`, `/?catat=1`, `/tagihan?bayar=ID`, `/tabungan`) dan **email reset sandi yang sudah terkirim** (`…/atur-ulang?token=…&email=…`) harus tetap terbuka setelah rename → uji bahwa tiap tautan lama masuk ke halaman yang benar; plus migrasi data tautan baru (`link` ditulis ulang) atau alias route permanen. Uji juga tautan dalam e-mail ringkasan (`NotificationMailer`).
8. **Uji paritas kunci i18n** (frontend, Vitest): `id.json` vs `en.json`: himpunan kunci identik, placeholder (`{{count}}`, `{name}`) sama, tak ada nilai kosong, tak ada kunci yatim (tak dipakai) dan tak ada kunci dipakai-tak-ada (pindai statik `t('…')`), pluralisasi lengkap; uji fallback (kunci hilang → en). Tambahkan lint untuk literal teks tampilan di JSX (`oxlint` rule / skrip pindai).
9. **Uji format angka/tanggal per locale**: `rpShort`, `formatRp`, tanggal, `Intl` untuk `id` & `en` (kunci: `Rp 1.250.000` vs `Rp 1,250,000`? — **keputusan produk**), `parseNominal` (paste `1.250.000` vs `1,250,000`; ambigu titik/koma — di id `1.5` = 1 (dites) tapi di en = 1,5) → parser harus sadar-locale atau tetap tunggal; uji tabel kasus per locale, zona waktu `Asia/Jakarta`.
10. **Kontrak enum/kunci lintas lapisan**: uji yang membaca daftar enum dari satu sumber (backend `Enum` PHP / konstanta) dan memastikan sama dengan union type TS (`api.ts`) dan nilai di migrasi/seed — mencegah rename setengah jalan.
11. **Uji tampilan teks tersimpan di server**: `reason`/`reason_detail`/`catatan`/pesan validasi: tentukan strategi (kode + parameter di server, teks di klien; atau Accept-Language). Tambah uji "locale en menghasilkan teks Inggris, id tetap sama" sebelum mengubah; simpan golden pesan.
12. **E2E smoke nyata (Playwright test)**: ubah `e2e/*.mjs` jadi `@playwright/test` dengan asersi (login → buat kebutuhan → jatah → catat → tutup bulan) dijalankan terhadap backend nyata + seed; satu skenario per bahasa. Jalankan `ui-audit` untuk en dan id (teks EN lebih panjang/pendek).
13. Perbaikan higiene uji sebelum rename: pindahkan helper global ke `tests/Helpers/*.php` (autoload di `Pest.php`) agar tiap berkas mandiri; tambahkan `Pocket/Need/Allotment` factory; bekukan waktu (`Carbon::setTestNow`) di semua uji yang memakai `now()`; stub `scrollTo`.

### 5.2 Urutan kerja yang disarankan
A. Tambah 5.1 (1–5, 13) di main, hijau pada kode sekarang → tag baseline.
B. Rename DB (migrasi + model) — jalankan golden/invarian/migrasi/trigger.
C. Rename API (kunci JSON, rute) dengan lapisan kompatibilitas bila perlu — golden diganti dengan pemetaan.
D. Rename frontend (route + alias 6/7), lalu i18n (8, 9, 11), lalu e2e (12).
E. Hapus alias/kompatibilitas hanya setelah periode peluncuran (keputusan produk).

## 6. Rekomendasi penamaan ulang berkas/kelas uji

Penamaan sekarang berbasis fase proyek ("Fase2 … Fase9") dan campur ID — tidak bermakna bagi pembaca Inggris/jangka panjang. Usul (Pest `tests/Feature`, kelas Pest tanpa class, nama berkas yang jadi nama suite):

| Sekarang | Usul |
|---|---|
| `HealthTest.php` | `HealthTest.php` |
| `AkunDaftarTest.php` | `Auth/RegistrationTest.php` + `Auth/EmailVerificationTest.php` + `Auth/PasswordResetTest.php` + `Security/TenantIsolationTest.php` + `Security/RouteProtectionTest.php` + `Backup/BackupAccessTest.php` (pecah 13 uji) |
| `AkunPengaturanTest.php` | `Account/SettingsTest.php` + `Backup/BackupExportTest.php` + `Console/CreateAccountCommandTest.php` |
| `Fase2MasterKantongTest.php` | `Master/DefaultsSeedingTest.php`, `Master/NeedsTest.php`, `Master/CategoriesTest.php`, `Ledger/AppendOnlyTest.php` |
| `Fase3SisaTabunganTest.php` | `Pockets/SavingsPocketTest.php`, `Pockets/TransfersTest.php`, `Pockets/LeftoverWithdrawTest.php`, `Ledger/LogPresentationTest.php` |
| `Fase4JatahTokenTest.php` | `Allotments/AllotmentTest.php` (token budget) |
| `Fase5TransaksiTest.php` | `Transactions/TokenSpendTest.php`, `Transactions/ShortfallCoverTest.php`, `Transactions/LoansTest.php`, `Transactions/OtherTransactionsTest.php`, `Transactions/ReversalTest.php`, `Transactions/HintsTest.php` |
| `Fase6BiayaTetapTest.php` | `Bills/BillsTest.php`, `Bills/BillReminderTest.php` |
| `Fase7TutupBulanTest.php` | `Periods/PeriodClosingTest.php` |
| `Fase8LaporanTest.php` | `Reports/ReportTest.php`, `Transactions/HistoryPaginationTest.php` |
| `Fase9NotifikasiTest.php` | `Notifications/NotificationEngineTest.php`, `Notifications/NotificationMailerTest.php` |
Nama test: ubah ke Inggris deklaratif ("it records token usage with change going to the leftover pocket"); tetap tulis kasus domain istilah baru sesuai glosarium produk (token, pocket, allotment…). Helper → `tests/Helpers/` (`fundMain()`, `readyAllotment()`, `billNeed()`). Frontend: `App.test.tsx` pecah per halaman (`pages/Pockets.test.tsx`, `Allotment.test.tsx`, …) dan pindahkan uji util ke `lib/` sesuai struktur baru; tambah `i18n.parity.test.ts`. e2e: pindahkan ke `e2e/*.spec.ts` + `playwright.config.ts`; `btn-audit`→`button-style-audit`, `row-lines`→`row-density-audit`. Rencanakan agar rename uji dilakukan **setelah** rename kode ("ubah satu sumbu"), bukan bersamaan; satu commit khusus rename berkas (git mv) tanpa perubahan isi agar riwayat terjaga.

## 7. Cara dan kapan menjalankan suite

| Kapan | Backend | Frontend |
|---|---|---|
| Per perubahan kecil | `php artisan test --filter=<Nama>` (hati-hati: helper global; jalankan seluruh berkas Fase2–Fase5 bila memakai helper) | `npx vitest run <berkas>` |
| Sebelum commit / tiap sumbu rename | `php artisan test` (di `backend`) — ±23 dtk, saat ini **65 lulus / 595 asersi** | `npx vitest run` (di `frontend`) — ±15 dtk, saat ini **27 lulus / 5 berkas** |
| Gerbang CI/PR | kedua di atas + `npm run lint` + `npm run build` (tsc -b) | idem |
| Pasca-migrasi data nyata | uji invarian terhadap salinan DB (bukan `RefreshDatabase`) di lingkungan staging; jangan di prod | – |
| Visual/aksesibilitas | – | `node e2e/ui-audit.mjs demo` (+`stress`, `empty`) dengan backend :8000 dan `vite --port 5199` hidup, DB di-seed (`DemoSeeder`) |
Catatan: Pest memakai SQLite memori — uji migrasi dialek MySQL butuh job CI terpisah. Tambah `php artisan test --parallel` bila waktu bertambah. Tambahkan skrip `"test:e2e"` dan `"typecheck"` ke `package.json`.

## 8. Pertanyaan / keputusan

1. **Format angka locale en**: pakai `Rp 1,250,000` (Intl en) atau tetap `Rp 1.250.000` untuk uang rupiah di semua locale? `parseNominal` (`1.5` = 1) dan singkatan `rb/jt/M` → `K/M/B` atau tetap? Keputusan produk menentukan ulang `money.test`/`nominal.test`.
2. **Teks tersimpan di DB** (`pocket_logs.reason`, `catatan` potret, notifikasi `title/body`, flags JSON): dimigrasi ke kode+parameter (uji ulang besar) atau dibiarkan Indonesia untuk data lama (campur bahasa dalam riwayat)? Menentukan golden test & uji `LIKE 'Jatah dikurangi%'`.
3. **Kategori & kantong bawaan** (`Gaji`, `Makan`, `Other`, `Dompet Utama`, `Kantong Sisa`) disimpan sebagai teks per akun: nama diterjemahkan per locale atau kunci sistem (`system_key`) + nama tampilan? Uji memakai nama sebagai pengenal; perlu `system_key`.
4. **Strategi kompatibilitas**: apakah rute SPA/API lama harus tetap hidup (alias/redirect) dan berapa lama? Tautan email reset sandi & notifikasi lama menentukan keharusan uji 5.1 (6–7).
5. **Rename nilai enum DB**: dilakukan migrasi data in-place (dengan `down()` simetris) atau kolom/baris baru? Apakah ada DB produksi yang harus dimigrasi (jumlah data nyata)? Butuh salinan DB untuk uji invarian 5.1(2).
6. **Dialek DB produksi**: MySQL? Trigger append-only punya varian `SIGNAL` yang tak diuji. Perlu CI MySQL?
7. **Uji E2E**: setuju menjadikan `e2e/*.mjs` uji Playwright dengan asersi + CI? (Playwright terpasang, tanpa konfigurasi.)
8. **Pustaka i18n** (react-i18next / paket kecil): menentukan cara render di uji (provider + locale `id` default di test-setup; helper `renderWithI18n`).
9. **Bahasa default** (id atau en) dan penyimpanan pilihan (settings akun vs localStorage vs `Accept-Language`): mempengaruhi uji `/api/me`, `/settings`, email OTP/notifikasi (bahasa email per akun).
10. **Apakah `tests/Unit` akan dibuat** untuk `PocketBalance`, `Ledger`, `ShortfallPlanner`, `PeriodService`, `Report` (logika murni) sebelum rename? Disarankan ya (tambahan 5.1).
11. Apakah **lint** (`oxlint`) dan `tsc -b` dimasukkan sebagai gerbang wajib setelah rename? (saat ini tidak dijalankan di audit).
