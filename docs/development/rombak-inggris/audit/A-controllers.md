# Audit A — backend\app\Http\** (Controllers, Middleware, Requests)

Audit read-only. Semua 18 berkas dibaca penuh dari baris 1 sampai akhir. Nomor baris diambil dari tampilan berkas; yang bertanda `~` adalah perkiraan ±2 baris.
Istilah: "ID" = Indonesia, "EN" = Inggris. Catatan penting: **nama kelas, method, variabel, kunci JSON, dan kolom DB di lapisan Http sebagian besar sudah Inggris.** Yang masih ID terkonsentrasi pada (a) nilai enum literal yang tersimpan di DB/JSON, (b) teks pesan ke pengguna, (c) komentar, (d) kunci `flags` pada log, (e) nama kelas Service yang dipanggil (`AkunDefaults`, `VerifikasiEmail`) beserta method-nya (`kirim`, `periksa`, `tandai`).

## Daftar enum literal ID (dipakai lintas berkas — rujukan silang)

| Literal | Domain | Tersimpan di DB? | Muncul di |
|---|---|---|---|
| `nol`, `salin`, `template` | `allotments.source` (input `source`) | ya | AllotmentController |
| `tabungan`, `utama`, `sisa`, `tekor`, `token` | `pockets.kind`, `allotment_items.kind` (`token`/`tabungan`) | ya | hampir semua |
| `tetap`, `fleksibel` | `needs.type` | ya | Need, Bill, Transaction |
| `langsung`, `token` | `needs.pay_method` | ya | Need, Transaction |
| `masuk`, `keluar`, `pindah` | `categories.kind`, `transactions.type` | ya | Category, Transaction, Transfer |
| `token` (`transactions.type`) | transaksi pakai token | ya | Transaction |
| `hari`, `minggu`, `bulan` | `allotment_items.freq_unit` | ya | Allotment, Need |
| `token`, `rupiah` | `needs.threshold_unit` | ya | Need |
| `mati`, `app`, `email` | `notification_prefs.mode` | ya | Notification |
| `jatah`, `pindah`, `pengembalian`, `pembalik`, `keluar`, `masuk`, `pakai_token`, `kembalian`, `tutup_kekurangan` | `pocket_logs.event` | ya | Allotment, Loan, Transaction, Transfer |
| `draft`, `approved` | `allotments.status` (EN, aman) | ya | Allotment |
| `record`, `event` | param `basis` laporan (EN) | tidak | Report |
| `other` | `categories.system_key` (EN) | ya | Transaction, Transfer |

---

## 1. AllotmentController.php (474 baris)

**(1) Fungsi.** Jatah token bulanan: ambil jatah periode berjalan, buat draf (sumber `nol`/`salin`/`template`), tambah/ubah/hapus butir, setujui (memindahkan dana Dompet Utama → kantong token/tabungan lewat `Ledger`), simpan template, buang draf.

**(2) Identifier ID.**
- Kelas: `AllotmentController` (EN). Namespace import ID: `App\Services\AkunDefaults` (baris 10, dipakai 27, 40).
- Method: semua EN, kecuali private `utamaId` (370), `assertEnoughUtama` (~378), `moveIn`/`moveOut` (EN), `rp` (468+; singkatan "rupiah").
- Variabel/param: `$utama` hanya di nama method; `$verb` (parameter string ID, bernilai `'ditambah'`/`'disetujui'`) — baris 103, 130, 148, 211 dan deklarasi `moveIn` (~388).
- Kunci array/JSON: `utama_balance` (respons payload ~468), `can_copy`, `previous_period`, `has_template`, `blocked_by`, `reducible`, `inactive` — EN kecuali `utama_balance`. Kolom `freq_times/freq_every/freq_unit` EN.
- Nilai enum literal ID: `'nol'` (validasi baris 41 `in:nol,salin,template`, cek 53), `'salin'` (49), `'template'` (50), `'tabungan'` (98, 307), `'utama'` (204, 370), `'hari','minggu','bulan'` (244), `'jatah'` (395, 415), `'pindah'` (395), `'ditambah'` (103/130/148), `'disetujui'` (211), `'token'` (EN, tapi domain-kind). Reference string `'jatah:'.$id` (~399, ~421).
- Tabel DB: `allotment_templates` (baris 233, 281, ~462) — ID? "allotment" EN; aman.

**(3) Teks ke pengguna (semua ValidationException → 422 kecuali dinyatakan lain).**
- 45 `source`: "Periode ini sudah punya jatah."
- 54 `source`: "Sumber draf ini belum tersedia."
- 76 `status`: "Jatah yang sudah disetujui tidak bisa dibuang."
- 143 `amount`: "Baris tabungan tidak bisa dikurangi; gunakan Pindah di halaman Tabungan."
- 166 `item`: "Baris tabungan yang sudah disetujui tidak bisa dihapus."
- 181 `status`: "Jatah ini sudah disetujui."
- 189 `status`: 'Tutup bulan periode '.$period.' dulu sebelum menyetujui jatah baru.' (dinamis)
- 195 & 229 `items`: "Jatah masih kosong."
- 199 `items`: '"'.$name.'" sudah nonaktif; buang dari jatah dulu.'
- 206 `items`: 'Total jatah '.rp.' melebihi saldo Dompet Utama '.rp.', kelebihan '.rp.'.'
- 299 `need_id`: "Kebutuhan ini nonaktif."
- 302 `need_id`: "Kebutuhan ini sudah ada di jatah."
- 312 `pocket_id`: "Pecahan ini diarsipkan."
- 315 `pocket_id`: "Pecahan ini sudah ada di jatah."
- 364 `item`: '"'.$name.'" nonaktif, jatahnya tidak bisa ditambah.'
- 384 `amount`: 'Saldo Dompet Utama '.rp.' tidak cukup untuk '.rp.'.'
- 412 `tokens`: 'Paling banyak bisa dikurangi '.$max.' token; sisanya sudah terpakai.'
- Format uang `rp()` (~468): `'Rp '.number_format($n,0,',','.')` — **hard-code simbol & pemisah locale ID**; perlu diganti formatter locale-aware.
- Total 17 pesan.

**(4) Tulis/baca DB.**
- `allotments`: `status` `draft`/`approved`, `source` (`nol|salin|template`), `period`, `approved_at`, `closed_at`.
- `allotment_items`: `kind` (`token`/`tabungan`), `name`, `category_name` (salinan nama kategori — bila kategori default di-seed ID, data tersimpan ID), `token_value`, `tokens`, `amount`, `freq_*`.
- `allotment_templates.items` JSON (baris 233): menyimpan array dengan kunci `kind` (`token`/`tabungan`), `need_id`, `pocket_id`, `tokens`, `amount`, `freq_times`, `freq_every`, **`freq_unit` bernilai `hari|minggu|bulan`**. Data lama di DB harus dimigrasi bila nilai di-rename (JSON blob, bukan kolom → butuh migrasi data).
- `pocket_logs` lewat `Ledger::record`: `event` `jatah`/`pindah`; `reason` `'Jatah ditambah'`, `'Jatah disetujui'`, `'Nabung ditambah (jatah)'`, `'Nabung disetujui (jatah)'`, `'Jatah dikurangi'` (baris ~395–419); `reason_detail` `"{nama} · {n} token × Rp x"` (~392, ~417); `reference` `'jatah:{id}'`; `flags` = `$billFlags` (dari BillFund::guard).
- **`reason` adalah teks ID yang tersimpan permanen** → data historis tidak otomatis ikut berubah bahasa.

**(5) Komentar ID.** ~8 docblock: 21 ("Jatah token bulanan (modul 03)…"), 248, 265, 287, 336 ("Draf mengikuti data master terkini… (#52)"), 407 ("Mengembalikan token yang masih utuh…(#32)"), 426. Mengandung rujukan nomor requirement (#32, #52) dan "modul 03".

**(6) Kontrak API.**
Request: `source`, `need_id`, `pocket_id`, `tokens`, `amount`, `freq_times`, `freq_every`, `freq_unit`. Respons: `period`, `allotment{...kolom model..., items[], total}`, `can_copy`, `previous_period`, `has_template`, `blocked_by`, `utama_balance`, item: `inactive`, `reducible`, plus semua atribut `AllotmentItem::toArray()`. Nilai yang dikirim FE: `source` ∈ {nol,salin,template}, `freq_unit` ∈ {hari,minggu,bulan}, `kind`. Rute: `/allotments/*` (EN). **`utama_balance` dan nilai enum di atas harus dikoordinasi dengan FE.**

**(7) Kopling.** `Services\AkunDefaults`, `BillFund`, `Ledger`, `PeriodService`, `PocketBalance`; model `Allotment`, `AllotmentItem`, `Need`, `Pocket`, `User`; tabel `allotment_templates`; migrasi; FE halaman Jatah; `NeedController::withUsage` (membaca `freq_*` dan memetakan `hari/minggu/bulan`); `LogPresenter` (membaca `reason`/`event`).

**(8) Uji.** `Fase4JatahTokenTest.php` hampir pasti menegaskan literal `source`, pesan error, `event 'jatah'`, `reason`. Wajib disesuaikan.

**(9) Risiko.**
- `private array $billFlags = []` (properti di tengah kelas, ~388) dipakai sebagai state antar-method — controller singleton per request, aman tapi rapuh.
- `approve` memeriksa saldo manual (204–207) padahal `Ledger::record` mungkin juga memeriksa → logika ganda.
- `saveTemplate` `updateOrInsert` men-set `created_at => now()` setiap kali (menimpa created_at).
- Duplikasi pemetaan baris item di `saveTemplate` (222–227) dan `previousRows` (~272–277).
- Aturan bisnis tersembunyi: tabungan `kind` jatah tidak bisa dikurangi/dihapus setelah disetujui; token hanya bisa dikurangi sebanyak `reducible`.
- `refreshDraft` dipanggil pada setiap GET `current` (side effect pada GET).
- `moveOut` memakai pesan "token" bahasa ID campur kata "token".

---

## 2. AuthController.php (154 baris)

**(1)** Login, register, verifikasi email OTP, kirim ulang kode, lupa/reset kata sandi, logout, `me`.

**(2) Identifier ID.**
- Import: `App\Services\AkunDefaults` (6; dipakai 65), `App\Services\VerifikasiEmail` (7; dipakai 31, 68, 78, 93, 122).
- Method statis ID pada Service: `VerifikasiEmail::kirim` (31, 68, 93), `::periksa` (78), `::tandai` (122).
- Variabel: `$ada` (53; "ada" = existing) → `$existing`.
- Kunci JSON: `status` bernilai `'verify'` (70), `'ok'` (98,108,131,140); `message`, `email`, `code`, `can_backup` — semua EN.
- Tidak ada enum ID lain.

**(3) Teks pengguna.**
- 26 (422, `email`): "Email atau kata sandi salah."
- 33 (409, JSON `message`): "Email belum diverifikasi. Kode baru sudah dikirim."
- 45 (403 via abort): "Pendaftaran sedang ditutup."
- 55 (422 `email`): "Email sudah terdaftar."
- 79 (422 `code`): "Kode salah atau sudah kedaluwarsa."
- 94 (422 `code`): "Tunggu sebentar sebelum meminta kode lagi."
- 128 (422 `email`): "Tautan tidak valid atau sudah kedaluwarsa. Minta tautan baru."
- Total 7. Pesan validasi bawaan Laravel (`required`, `email`, `confirmed`) berasal dari `lang/` — periksa locale aplikasi.

**(4) DB.** `users.name/email/password/email_verified_at/remember_token`; `user->settings()->create()` baris 64; `AkunDefaults::ensure` menyemai data awal (kategori, kantong). `password_reset_tokens` lewat broker.

**(5) Komentar ID.** 3: 58 ("Akun yang belum diverifikasi belum punya data; ditimpa…"), 97, 105 ("Jawaban selalu sama agar daftar email tidak bisa ditebak.").

**(6) Kontrak.** Request: `email`, `password`, `password_confirmation`, `name`, `code`, `token`. Respons: `{id,name,email,can_backup}`; register `{status:'verify',email}` 202; login belum-verifikasi 409 `{message,email}`. **FE kemungkinan bercabang pada status 409/202 dan `status==='verify'` — jangan ubah tanpa koordinasi.** Rute `/verify-email`, `/verify-email/resend`, `/forgot-password`, `/reset-password` (EN).

**(7) Kopling.** `Services\VerifikasiEmail`, `AkunDefaults`; `Models\User` (`canBackup`, `settings`); `config('auth.registration_enabled')`; mailer/notifikasi reset; FE halaman auth; middleware throttle di `routes\api.php`.

**(8) Uji.** `AkunDaftarTest.php` (menegaskan pesan/status 409/202/422, kelas `VerifikasiEmail`).

**(9) Risiko.**
- `login` mengirim ulang kode OTP pada setiap percobaan login dari akun belum terverifikasi (potensi spam email; ada throttle 10/menit rute).
- `register` menimpa nama+password akun belum diverifikasi milik email yang sama (disengaja, tapi bisa dipakai pihak lain untuk men-set password sebelum pemilik verifikasi → pemilik email tetap perlu OTP; risiko rendah).
- Respons 409 untuk login bukan error validasi — pola berbeda dari yang lain.
- `$ada->forceFill(['password'=>...])` mengandalkan cast `hashed` pada model.
- Pesan "Email atau kata sandi salah." memakai kunci `email`.

---

## 3. BackupController.php (78 baris)

**(1)** Unduh cadangan SQL (mysqldump, gzip) dan CSV (zip semua tabel). Dilindungi middleware `can.backup`.

**(2) Identifier ID.** Tidak ada identifier ID. Nama berkas unduhan **`'kantong-ajaib-'.date.'.sql.gz'`** (35) dan **`.zip`** (~56) — nama merek ID. Konstanta `SKIP`, `SECRET_COLUMNS`, method `sql`, `csv`, `toCsv` EN.

**(3) Teks pengguna.** 23 (501): "Cadangan SQL hanya untuk MySQL." — 33 (500): "Cadangan SQL gagal dibuat." (2 pesan). Header CSV memakai nama kolom DB apa adanya.

**(4) DB.** Membaca seluruh tabel (`Schema::getTableListing`) kecuali `SKIP`; kolom `password`, `remember_token` dibuang. Menyertakan data semua pengguna (bukan hanya milik pemanggil) — lihat risiko. Env `MYSQLDUMP_PATH`.

**(5) Komentar ID.** 2 (13, 17).

**(6) Kontrak.** GET `/backup/sql`, `/backup/csv` → unduhan biner; nama berkas dipakai FE hanya via header. Tidak ada JSON.

**(7) Kopling.** `Middleware\EnsureCanBackup`, `User::canBackup`, `bootstrap\app.php` (alias `can.backup`), `.env MYSQLDUMP_PATH`, `config\database`. Nama merek di file ZIP berubah bila rebrand.

**(8) Uji.** Tidak terlihat uji khusus backup di daftar `tests` (ada kemungkinan di `AkunPengaturanTest`). Perlu dicek.

**(9) Risiko.**
- **Keamanan/privasi:** dump SQL dan CSV memuat data semua pengguna, termasuk `users.email`, token OTP bila tabelnya tidak di `SKIP` (`email_verifications`/tabel OTP baru tidak ada di SKIP!), `notification_prefs`, dll. Tabel OTP (dari fitur OTP terbaru) harus ditambahkan ke `SKIP`/kolom rahasia.
- `mysqldump` dengan `MYSQL_PWD` di env: ok. `getenv()` digabung dengan array `+` — urutan operan: `['MYSQL_PWD'=>…] + getenv()` mempertahankan MYSQL_PWD.
- `tempnam` + `ZipArchive` tanpa cek hasil `open`.
- `csv` tidak membatasi ke data pemilik.
- Tidak ada pembersihan file bila stream gagal.

---

## 4. BillController.php (50 baris)

**(1)** Daftar tagihan + dana tagihan (`BillFund`), ubah jatuh tempo per periode (override).

**(2) Identifier ID.** Method `index`, `due` (EN; `due` = jatuh tempo). Nilai enum: `'tetap'` (30). Tabel `bill_due_overrides`.

**(3) Teks pengguna.** 40 (422 `due_on`): "Tanggal terlalu jauh dari periode berjalan." (1 pesan).

**(4) DB.** Tulis/hapus `bill_due_overrides` (`need_id, period, user_id, due_on, created_at, updated_at`) baris 33, 43–46; `updated_at/created_at` selalu di-set ulang (created_at ikut tertimpa).

**(5) Komentar ID.** 1 (26: "Ubah jatuh tempo untuk periode berjalan saja… (#79)").

**(6) Kontrak.** GET `/bills` → `{period, bills[], fund}`; PUT `/bills/{needId}/due` body `{due_on:'Y-m-d'|null}`. Bentuk `bills[]` ditentukan `BillFund::bills`.

**(7) Kopling.** `Services\BillFund`, `PeriodService`; `Need` (`due_day`, `type='tetap'`); FE halaman Tagihan.

**(8) Uji.** `Fase6BiayaTetapTest.php` (nama berkas ID: "BiayaTetap").

**(9) Risiko.** Validasi rentang tanggal membandingkan string tanggal. Rentang: ±1 bulan dari tanggal default — aturan bisnis tersembunyi. `due()` memanggil `$this->index($request)` (reuse). `whereNull('archived_at')` bukan pada `pay_method`.

---

## 5. CategoryController.php (65 baris)

**(1)** CRUD kategori (arsip/pulihkan); kategori `locked` (aturan) tidak bisa diubah jenisnya/diarsipkan.

**(2) Identifier ID.** Import `AkunDefaults` (6, 15). Enum: `Rule::in(['masuk','keluar','pindah'])` (62). Kolom `kind`, `locked`, `archived_at`, `system_key` EN.

**(3) Teks pengguna.** 41 (422 via abort_if): "Kategori aturan tidak boleh diarsipkan." (1). ("aturan" = rule-based/system category → terjemahan istilah perlu keputusan.)

**(4) DB.** `categories.name/kind/locked/archived_at`; unik per user pada `name`. Nilai `kind` ID tersimpan. Seeding default dilakukan `AkunDefaults` (di luar berkas ini): nama kategori default (mis. "Makan", "Gaji"?) tersimpan ID dan dipakai ulang sebagai `name`.

**(5) Komentar ID.** 1 (32: "Jenis Transaksi kategori aturan tidak boleh diubah.").

**(6) Kontrak.** Request `{name, kind}`; Respons model `Category` lengkap (atribut `id,user_id,name,kind,locked,system_key,archived_at,…`). FE mengirim `kind` ∈ {masuk,keluar,pindah}.

**(7) Kopling.** `Services\AkunDefaults`; `Models\Category`; Transaction/Transfer (`category->kind`, `system_key='other'`); FE tab kategori.

**(8) Uji.** `Fase2MasterKantongTest.php`.

**(9) Risiko.** `update` pada kategori terkunci: `kind` `nullable` namun tidak dipakai — kind kiriman FE diabaikan diam-diam. `Rule::unique(...)` menyertakan kategori terarsip. Tidak ada cek bahwa kategori yang diarsipkan masih dipakai kebutuhan.

---

## 6. Controller.php (8 baris)

Kelas abstrak kosong `Controller`; komentar `//` (bukan ID). Tidak ada temuan.

---

## 7. LoanController.php (71 baris)

**(1)** Daftar pinjaman (saldo minus pada kantong tabungan) dan pengembalian manual dari Dompet Utama.

**(2) Identifier ID.** `$utama` (41); kunci `owed` (EN); `pocket_id`, `total_owed`, `loans` EN. Enum: `'tabungan'` (18, 40), `'utama'` (41), event `'pengembalian'` (58), `reference 'pinjaman'` (64), flag `'pengembalian'` (65).

**(3) Teks pengguna (422).**
- 46 `pocket_id`: $pocket->name.' tidak sedang dipinjam.'
- 49 `amount`: 'Pinjaman hanya Rp '.number_format(...).'.'
- 52 `amount`: "Saldo Dompet Utama tidak cukup."
(3 pesan; satu memakai format "Rp " hard-code.)

**(4) DB.** `pocket_logs`: `event='pengembalian'`, `reason='Kembalikan pinjaman ke {nama}'` (62), `reason_detail`=note, `reference='pinjaman'`, `flags={"pengembalian":true}`. Semua tersimpan.

**(5) Komentar ID.** 1 (12: "Pinjaman dari Kantong Tabungan = saldo minus; dikembalikan manual (modul 05 US4-US5).").

**(6) Kontrak.** GET `/loans` → `{loans:[{owed,pocket_id,name}], total_owed}`; POST `/loans/repay` `{pocket_id,amount,note}` → log (201) dengan `event:'pengembalian'`, `flags.pengembalian`. FE kemungkinan memetakan `event` ke label & ikon.

**(7) Kopling.** `Services\Ledger`, `PocketBalance`, `LogPresenter` (membaca event/flags), `PeriodClosing` (menghitung `loans_repaid` kemungkinan via `event/flags/reference`), FE.

**(8) Uji.** `Fase3SisaTabunganTest.php` / `Fase5TransaksiTest.php` (nama berkas ID).

**(9) Risiko.** Konsep "pinjaman" = saldo kantong negatif, tidak ada tabel khusus; `PeriodClosing` bergantung pada string `reference='pinjaman'` & flag → rename harus serentak. Toleransi float 0.005 di tiga tempat berbeda (0.005 / 0.00001 di tempat lain) — tidak konsisten.

---

## 8. LogController.php (51 baris)

**(1)** Rincian satu entri log dan daftar log berpaginasi (30/halaman) dengan filter.

**(2) Identifier ID.** `$pocketId`, `$ids`, `$names`, `$filters` EN. Nilai enum validasi `in:utama,sisa,token,tekor,tabungan` (24, `kind` kantong). Kolom `occurred_at`, `from_pocket_id`, `to_pocket_id`.

**(3) Teks pengguna.** Tidak ada pesan custom.

**(4) DB.** Baca `pocket_logs` (`event`, `period`, `occurred_at`); filter `event` bebas string ≤30 (menerima nilai ID: `jatah`, `pindah`, dll.).

**(5) Komentar ID.** 2 (11, 19: "…filter kantong, jenis peristiwa, dan periode (#43).").

**(6) Kontrak.** GET `/log?pocket_id=&kind=&event=&period=YYYY-MM&page=`; respons paginasi Laravel (`data,current_page,last_page,…`) dengan baris dari `LogPresenter::row`. FE mengirim `kind` ID dan `event` ID. GET `/log/{id}`.

**(7) Kopling.** `Services\LogPresenter` (`COLUMNS`, `names`, `row`) — presenter kemungkinan memuat label ID; model `PocketLog`; relasi `User::pocketLogs`. FE halaman Log.

**(8) Uji.** Dicakup uji Fase 3/5/8 (belum diverifikasi).

**(9) Risiko.** Filter `kind` menarik semua id kantong lalu `whereIn` (dua kali) — bisa lambat. `show` memakai `findOrFail($id, COLUMNS)`.

---

## 9. NeedController.php (158 baris)

**(1)** CRUD kebutuhan (token) + kantong token otomatis (dibuat bersama), arsip/pulihkan, dan data penggunaan untuk pintasan FE.

**(2) Identifier ID.**
- Import `AkunDefaults` (9, 21). Urutan import tidak rapi (`Carbon` di tengah).
- Variabel: `$tekor` (28, 29, 40) → `$shortfall`/`$deficit`; `is_tekor` (kunci request/DB/JSON, 29–30, 154).
- Kunci JSON hasil `withUsage`: `freq_times`, `freq_every`, `freq_unit`, `freq_used`, `uses_60d`, `last_used_on`, `tokens_left` (EN).
- Enum literal ID: `'tekor'`/`'token'` (kind kantong, 40), `'tetap'` (130, 145), `'fleksibel'` (145), `'langsung'` (131, 146), `'token'`, `'rupiah'` (149, `threshold_unit`), `'hari'=>1,'minggu'=>7,'bulan'=>30` (114).
- Kolom DB `is_tekor`, `needs.type`, `needs.pay_method`, `needs.threshold_unit`, `needs.due_day`, `needs.estimate`.

**(3) Teks pengguna.** Tidak ada pesan custom (hanya bawaan Laravel). Validasi ID-isi: tidak ada.

**(4) DB.** `needs` (name, category_id, token_value, type, pay_method, due_day, estimate, threshold_unit/value, note, color, sort_order, is_tekor, archived_at); `pockets` (kind `tekor`|`token`, name, need_id). Pembuatan kantong dilakukan di controller (bukan model/service). Nama kantong disinkronkan saat update (`$need->pocket()->update`).

**(5) Komentar ID.** 4: 64, 81–84 (docblock "Pengingat frekuensi diambil dari butir jatah…(#128)"), 92 ("Bahan pintasan…(#161)"), 154 ("Penanda Kantong Tekor ditetapkan saat dibuat…").

**(6) Kontrak.** Request: `name, category_id, token_value, type, pay_method, due_day, estimate, threshold_unit, threshold_value, note, color, sort_order, is_tekor`. Respons: model `Need` + `freq_*`, `freq_used`, `uses_60d`, `last_used_on`, `tokens_left`; query param `today` (`?today=`, dipakai FE/uji). Nilai FE: `type` ∈ {tetap,fleksibel}, `pay_method` ∈ {langsung,token}, `threshold_unit` ∈ {token,rupiah}.

**(7) Kopling.** `Models\Need/Pocket/Transaction/AllotmentItem`, `PocketBalance`, `AkunDefaults`, `BillFund`/`NotificationEngine` (kemungkinan membaca `type='tetap'`, `pay_method`), `AllotmentController` (`freq_unit`), tabel `needs`, FE halaman Kebutuhan/Kantong.

**(8) Uji.** `Fase2MasterKantongTest.php`, `Fase6BiayaTetapTest.php`.

**(9) Risiko.**
- "Kantong Tekor" (`tekor` = tekor besar pasak/shortfall) tidak pernah dipakai langsung (Transaction menolak) — fitur tersembunyi.
- `withUsage` membuat N+1 query per kebutuhan (4–5 query per baris).
- `?today=` bisa dimanipulasi pengguna untuk jendela perhitungan (informasional saja).
- Satuan `bulan` = 30 hari (aturan bisnis tersembunyi).
- `Rule::in(['token','rupiah'])` — `threshold_unit` `token` bentrok istilah dengan `pay_method token`.
- Jarak baris kosong hilang sebelum `validated` (format: 125 tanpa baris kosong).
- Pocket dibuat saat store tapi bila nama diubah dicocokkan lewat relasi `pocket()`.

---

## 10. NotificationController.php (104 baris)

**(1)** Daftar notifikasi (memicu evaluasi engine), tandai dibaca, preferensi notifikasi (grup/jenis), simpan preferensi.

**(2) Identifier ID.** Enum `mati` (73, 75) — satu-satunya ID (`app`,`email` EN). Variabel `$uid`, `$n`, `$cfg`, `$own` EN. Tabel `notification_groups`, `notification_types`, `notification_prefs` EN. Kolom `label`, `description`, `default_mode`, `default_percent`, `send_hour`, `custom_mode`.

**(3) Teks pengguna.** 83 (422): "Grup tidak dikenal." — 87 (422): "Jenis tidak dikenal." (2). Catatan: `label` & `description` grup/jenis berasal dari **DB (tabel `notification_groups`/`notification_types`)** — teks ID tersimpan di seeder/migrasi; perlu strategi i18n (kunci terjemahan vs kolom).

**(4) DB.** Tulis `notification_prefs` (`scope` `group`|`type`, `key`, `mode`, `important`, `send_hour`, `percent`). `mode` `mati|app|email` tersimpan.

**(5) Komentar ID.** 0.

**(6) Kontrak.** GET `/notifications` → `{unread, items[]}`; POST read-all → `{ok:true}`; GET `/notification-prefs` → `{groups:[{key,label,mode,types:[{key,label,description,mode,custom_mode,important,send_hour,percent,has_percent}]}]}`; PUT body `{groups:{key:{mode}}, types:{key:{mode,important,send_hour,percent}}}`. FE memakai `mode==='mati'`.

**(7) Kopling.** `Services\NotificationEngine` (`evaluate`, `config`), `Models\Notification` (teks `title/body` kemungkinan dibangun di engine dalam ID), seeder jenis notifikasi, FE pengaturan notifikasi, `Fase9NotifikasiTest.php`.

**(8) Uji.** `Fase9NotifikasiTest.php`.

**(9) Risiko.** `index` (GET) menjalankan `evaluate` dengan side effect. `store` privat bernama sama dengan konvensi resource — membingungkan. `updatePrefs` memvalidasi key di loop dengan query per item. `updatePrefs` batalkan seluruh transaksi lewat `abort` di dalam closure (OK).

---

## 11. PeriodClosingController.php (77 baris)

**(1)** Pratinjau tutup bulan, eksekusi tutup bulan, daftar & detail penutupan, ekspor CSV ringkasan.

**(2) Identifier ID.** Kunci `utama_split` (14–16; "utama"), `accept_unpaid` (EN), `spending_total`, `spending_by_category`, `kembalian` (61 — kunci summary JSON ID!), `tekor_used`, `loans_taken/loans_repaid/loans_outstanding`, `income`, `pockets`, `bills`, `opening/closing`, `paid_amount`. Tabel `period_closings` (`summary` JSON). Method `preview`, `close`, `index`, `show`, `csv` EN.

**(3) Teks pengguna (isi CSV, bukan pesan):**
- Header baris 58: `'Bagian','Nama','Nilai','Nilai 2'`
- 59: `'Ringkasan','Periode'`
- 61–62 label: "Pemasukan", "Pengeluaran", "Kembalian", "Tekor terpakai", "Pinjaman diambil", "Pinjaman dikembalikan", "Pinjaman belum lunas"
- Bagian: `'Ringkasan'` (59, 63), `'Kategori'` (~67), `'Kantong'` (~70), `'Tagihan'` (~73), nilai `'dibayar'`/`'belum'` (~73)
- Nama berkas unduhan: `'tutup-bulan-'.$period.'.csv'` (~77)
- 404 (`abort_if(!$r, 404)`) tanpa pesan.
Total ±17 string UI-bearing.

**(4) DB.** Baca `period_closings` (`summary` JSON dari `PeriodClosing::close`). Kunci JSON summary (dibaca di sini): `income`, `spending_total`, `kembalian`, `tekor_used`, `loans_*`, `period`, `spending_by_category[].category/total`, `pockets[].pocket/opening/closing`, `bills[].name/paid/paid_amount`. **`kembalian` & `tekor_used` kunci campur-ID tersimpan permanen di JSON historis.**

**(5) Komentar ID.** 0.

**(6) Kontrak.** GET `/period/close` (preview), POST `/period/close` `{accept_unpaid, utama_split:[{pocket_id,amount}]}` 201, GET `/period/closings`, GET `/period/closings/{id}` (`summary` mentah), GET `.../csv`. FE membaca seluruh kunci summary; rename `kembalian`/`tekor_used`/`utama_split` memengaruhi FE + data historis.

**(7) Kopling.** `Services\PeriodClosing` (pembuat summary), FE halaman Tutup Bulan/Riwayat, `Fase7TutupBulanTest.php`, `Report` (mungkin membaca summary).

**(8) Uji.** `Fase7TutupBulanTest.php`.

**(9) Risiko.**
- Summary tersimpan sebagai JSON: rename kunci butuh migrasi data atau alias baca ganda.
- `csv`: `fputcsv` tanpa BOM UTF-8, tanpa perlindungan CSV-injection (`=`/`+` pada nama kategori/kantong buatan pengguna).
- Header Content-Type menyebut UTF-8 tapi tanpa BOM (Excel bisa salah baca).
- Labelnya hard-code ID → butuh i18n sisi server (header `Accept-Language`/setting user).
- `json_decode($r->summary)` diulang di tiga tempat.

---

## 12. PocketController.php (137 baris)

**(1)** Daftar kantong dengan saldo (dari log), mutasi per kantong, CRUD "pecahan" tabungan, arsip/pulihkan, penanda pinjaman bawaan.

**(2) Identifier ID.** `markDefaultLoan` (EN), `is_default_loan`. Enum: `'tabungan'` (61, 76, 97, 109). Import `AkunDefaults` (6, 34). Istilah domain ID dalam komentar: "pecahan" (= sub-pocket/savings split).

**(3) Teks pengguna.** 99 (422 `archive`): "Pecahan hanya bisa diarsipkan bila saldonya nol." (1).

**(4) DB.** `pockets` (`kind='tabungan'`, name, target, is_default_loan, archived_at). Saldo dihitung dari `pocket_logs` (SUM amount masuk − keluar) — duplikat logika dengan `PocketBalance::of` (lihat risiko).

**(5) Komentar ID.** 5: 17 ("Mutasi satu kantong, terbaru dulu (#125)"), 30 ("Saldo selalu dihitung dari log (#8, #52)…"), 52 ("Pecahan tabungan: nama bebas (#13), target opsional (#41)"), 93 ("Pecahan tidak dihapus, hanya diarsipkan…(#52)").

**(6) Kontrak.** GET `/pockets` → array pocket + `balance` (string 2 desimal); GET `/pockets/{id}/logs` → array baris `LogPresenter`; POST/PUT `{name,target,is_default_loan}`; arsip/restore. Atribut `kind` ID di respons dibaca FE.

**(7) Kopling.** `Services\PocketBalance`, `LogPresenter`, `AkunDefaults`, `Models\Pocket`; FE halaman Tabungan/Kantong.

**(8) Uji.** `Fase2MasterKantongTest.php`, `Fase3SisaTabunganTest.php`.

**(9) Risiko.**
- Saldo dihitung dua kali (inline di `index` dan `PocketBalance::of`) → logika ganda.
- `update` menulis `target => null` setiap kali (`$data + ['target'=>null]`): jika FE tidak mengirim target, target terhapus — bisa disengaja tapi tersembunyi (PATCH-semantik tidak ada).
- Pembaruan nama pocket tabungan tidak disinkronkan ke `allotment_items.name` selain saat refresh draf.
- `restore` tidak mengembalikan `is_default_loan`.

---

## 13. ReportController.php (22 baris)

**(1)** Laporan periode (`Report::build`).

**(2) Identifier ID.** Tidak ada. Parameter `basis` ∈ {record,event} (EN), `from`, `to`, `last`.

**(3) Teks.** Tidak ada.

**(4) DB.** Hanya baca lewat Service.

**(5) Komentar ID.** 0.

**(6) Kontrak.** GET `/reports?from=YYYY-MM&to=&basis=record|event&last=6`; bentuk respons ditentukan `Report::build` (kemungkinan memuat kunci/label ID).

**(7) Kopling.** `Services\Report`, FE halaman Laporan, rute memakai FQCN `\App\Http\Controllers\ReportController` (tidak di-import di `routes\api.php`, baris 56).

**(8) Uji.** `Fase8LaporanTest.php`.

**(9) Risiko.** Default `last` 6 di controller, default lain mungkin di Service (duplikasi). Regex bulan `\d{2}` tidak membatasi 01–12 (berbeda dengan LogController yang membatasi).

---

## 14. SettingsController.php (42 baris)

**(1)** Baca/ubah pengaturan pengguna.

**(2) Identifier ID.** Kunci payload **`kantong_sisa_threshold`** (baris ~32 dan Request) — campuran ID/EN (kantong = pocket, sisa = remainder). Lainnya EN: `period_start_day`, `notification_email`, `timezone`, `default_send_hour`, `salary_day`, `salary_estimate`. Kelas `UserSetting` EN.

**(3) Teks.** Tidak ada.

**(4) DB.** `user_settings.*` (kolom di atas). `settings()->firstOrCreate()` — membuat baris bila belum ada (GET menulis).

**(5) Komentar ID.** 0.

**(6) Kontrak.** GET/PUT `/settings` ↔ 7 field di atas; **`kantong_sisa_threshold`** dikirim/diterima FE. Kemungkinan perlu field baru `locale`/`language` untuk fitur EN/ID (tidak ada sekarang!).

**(7) Kopling.** `UpdateSettingsRequest`, `Models\UserSetting` (`$fillable`), migrasi `user_settings`, `NotificationEngine`, `PeriodService` (`period_start_day`, `timezone`), FE Pengaturan, `AkunPengaturanTest.php`.

**(8) Uji.** `AkunPengaturanTest.php`.

**(9) Risiko.** `$settings->update($request->validated())` — mass-assignment, aman bila `$fillable` rapi. Tidak ada tempat untuk `locale`.

---

## 15. TransactionController.php (451 baris)

**(1)** Daftar/detail/petunjuk transaksi, pratinjau & penyimpanan (token, masuk, keluar, pindah) dengan penutup kekurangan (shortfall) dari kantong lain, pembatalan lewat entri pembalik.

**(2) Identifier ID.**
- Import: tidak ada ID (kecuali `ShortfallPlanner` EN).
- Variabel/kunci array internal: `'from_jatah'` (~188, 207, 213), `$fromJatah` (205), `$paidFromJatah` (384), `'from_utama'` (~189, 234+), `$utama` (234), `$sisa` (390), `utamaReduction` (method, 429), kunci hasil `'saran'` (346, 412) — mencampur ID/EN.
- Kunci JSON respons `summary`: `title, value, paid, used_tokens, extra_tokens, change, from_utama, shortfall, plan, uncovered, options, borrows, loan_total` (EN kecuali `from_utama`).
- Enum literal ID: `'masuk','keluar','pindah'` (validasi 130, `in:token,masuk,keluar,pindah`; 63, 222, 227, 238, 276, 395–406, 433–436, 444); `'tetap'`, `'langsung'` (229); `'tabungan'`,`'utama'`,`'sisa'`,`'tekor'` (kind kantong: 234, 239, 305, 321, 331, 390, 416–419, 432); event: `'pembalik'` (139), `'pakai_token'` (386), `'kembalian'` (391), `'masuk'`, `'keluar'`, `'pindah'`, `'tutup_kekurangan'` (422).
- Kunci `flags` (disimpan JSON di `pocket_logs.flags`): `pembalik` (149), `susulan` & `tanggal_asli` (378), `saran`→ nilai `'diterima'|'dipilih_sendiri'` (412), `token_tambahan`, `bukan_dari_jatah` (414), `pinjaman`, `minus` (417), `talangan` (420), plus `tokens` (387). **Delapan kunci ID dalam JSON tersimpan.**

**(3) Teks pengguna (422 semua, ValidationException).**
- 114 `transaction`: "Transaksi ini sudah dibatalkan."
- 117 `transaction`: 'Periode '.$period.' sudah ditutup; koreksi lewat entri susulan.'
- 133 `transaction`: 'Saldo '.$name.' tidak cukup untuk membatalkan transaksi ini.'
- 194 `need_id`: "Kebutuhan tidak ditemukan."
- 196 `need_id`: "Kantong Tekor tidak dipakai langsung."
- 199 `need_id`: "Kantong kebutuhan belum ada."
- 230 `need_id`: "Biaya tetap tidak ditemukan."
- 242 `from_pocket_id`: "Kantong asal tidak ditemukan."
- 244 `to_pocket_id`: "Kantong tujuan tidak ditemukan."
- 246 `amount`: 'Saldo '.$name.' tidak cukup.'
- 261 `category_id`: "Kategori tidak ditemukan."
- 265 `note`: "Teks Other wajib diisi."
- 268 `category_id`: "Kategori tidak cocok dengan jenis transaksi."
- 318 `sources`: 'Kekurangan Rp '.n.' perlu ditutup dari kantong lain.'
- 327 `sources`: "Sumber penutup tidak diperbolehkan."
- 332 `sources`: 'Saldo '.$name.' tidak cukup.'
- 338 `sources`: 'Total sumber harus pas Rp '.n.'.'
Total 17 pesan + 2 pemakaian `Rp ` hard-code (318, 338).
Juga `title` yang tersimpan & dikembalikan: `$c['tokens'].' token '.$name` (279, 'token' kata campur) dan elipsis `…`.

**(4) DB.**
- `transactions`: `type` (`token|masuk|keluar|pindah`), `need_id`, `category_id`, `title` (dengan teks ID/EN "N token Nama"), `note`, `tokens`, `extra_tokens`, `amount`, `paid`, `change`, `shortfall`, `occurred_on`, `backdated`, `period`, `reversed_at`.
- `pocket_logs` via `Ledger::record`: `event` (ID, lihat atas), `reason` tersimpan: `'Batal: '.reason` (140), `'Pakai token'` (387), `'Kembalian'` (392), `'Tutup kekurangan'` (423), `'Tagihan '.$need->name` (~447), nama kategori atau `'Other'` (~450); `reason_detail`, `reference` (nama kebutuhan/kategori), `flags` (lihat atas), `reverses_id`, `transaction_id`.
- **Teks `reason` tersimpan dan dikonsumsi oleh FE/LogPresenter; juga `'Batal: '` memakai prefiks teks yang mungkin di-parse (`LogPresenter`/FE) — periksa.**

**(5) Komentar ID.** 8: 18, 50, 59, 106, 180, 310, 429, dan satu docblock lain; mengandung "(batasan keras 1)", "(#84)", "(S15, S16)", "(#52)", "(#92)", "modul 04/05".

**(6) Kontrak.**
- GET `/transactions` (paginate 20 bila `page`, jika tidak 30 terbaru), filter `type, month, q, need_id`; atribut model `Transaction` lengkap.
- GET `/transactions/notes` → array string; GET `/transactions/hints` → `{keluar:{amounts[],category_id}, masuk:{...}}` (**kunci objek = nilai enum ID `keluar`/`masuk`**, baris 63–70).
- POST `/transactions/preview` & `/transactions`: request `type, need_id, tokens, paid, amount, category_id, from_pocket_id, to_pocket_id, note, occurred_on, sources[{pocket_id,amount}]`; respons preview = `summary` di atas; store → model `Transaction` 201.
- POST `/transactions/{id}/reverse`.
- Rename enum (`masuk/keluar/pindah`) menyentuh FE form, filter, hints, ikon, laporan.

**(7) Kopling.** `Services\Ledger`, `PocketBalance`, `BillFund`, `ShortfallPlanner` (mengembalikan `plan[].kind/pocket_id/amount`, `options`), `PeriodClosing::isClosed`, `PeriodService`, `LogPresenter`, `Report`/`PeriodClosing` (membaca `event`/`flags`/`type`), `NotificationEngine` (memakai flags/log), model `Transaction/Category/User`, FE (form catat, riwayat, log), tabel `transactions` & `pocket_logs`.

**(8) Uji.** `Fase5TransaksiTest.php`, `Fase6BiayaTetapTest.php`, `Fase7TutupBulanTest.php`, `Fase8LaporanTest.php` — hampir pasti menegaskan literal tipe/event/flag/pesan.

**(9) Risiko.**
- `reverse` memeriksa periode tertutup lewat FQCN inline `\App\Services\PeriodClosing` (118) dan `\App\Services\PeriodService` (~370), `\Illuminate\Support\Str` (281) → gaya inkonsisten.
- Pembatalan memeriksa saldo sendiri, `Ledger::record` mungkin juga → logika ganda.
- Kalkulasi: `floor(.../$value + 1e-9)` — pembagi `$value` bisa nol bila `token_value` 0 (validasi `gt:0` di Need menjaga, tapi data lama?).
- `$c['bill_flags']` ditambahkan di `store` setelah `calculate` (state di array).
- `checkedSources` mengakui sumber `tabungan` boleh saldo minus (pinjaman) tanpa batas — aturan bisnis tersembunyi, memicu tanda `pinjaman`/`minus`.
- `$r['saran']` dilakukan dengan `foreach (&$r)` tanpa `unset($r)` (referensi menggantung; aman karena langsung `return`).
- Kunci `saran` bernilai `'diterima'|'dipilih_sendiri'` dipakai analitik/Report.
- `index` menerapkan paginasi hanya bila `page` terisi (kontrak ganda).
- `occurred_on` backdated: `period` ditetapkan dari `now()`, bukan dari tanggal transaksi → transaksi susulan jatuh ke periode berjalan (disengaja?).
- `title` terpotong 159 + `…` (kolom 160?).
- Rute `/transactions/{id}` didaftarkan SEBELUM `/transactions/notes` dan `/hints`; dilindungi `whereNumber('id')` — aman tapi rapuh.

---

## 16. TransferController.php (112 baris)

**(1)** Pindah antar kantong (aturan rute asal→tujuan) dan Tarik dari Kantong Sisa untuk dipakai (kategori Keluar/Other).

**(2) Identifier ID.** Konstanta `ROUTES` (EN) dengan kunci/nilai ID: `'utama' => ['tabungan']`, `'tabungan' => ['tabungan']`, `'sisa' => ['utama','tabungan']` (19–21). Variabel `$sisa` (62, 84). Event `'pindah'` (46), `'keluar'` (83). Method `reason` EN.

**(3) Teks pengguna (422).**
- 38 `to_pocket_id`: "Perpindahan ini tidak diperbolehkan."
- 72 `category_id`: "Pilih kategori Keluar atau Other."
- 76 `note`: "Tujuan penarikan wajib diisi untuk Other."
- 99 `amount`: 'Saldo '.$from->name.' tidak cukup.'
(4 pesan.)

**(4) DB.** `pocket_logs`: event `pindah` (`reason`: `'Nabung ke {nama}'` atau `'Pindah {asal} ke {tujuan}'`, 105–108), event `keluar` (`reason`=nama kategori, `reference`=nama kategori); `reason_detail`=note; `flags` = hasil `BillFund::guard`.

**(5) Komentar ID.** 2 (17, 58: "(modul 06)", "(modul 06 US2)").

**(6) Kontrak.** POST `/transfers` `{from_pocket_id,to_pocket_id,amount,note}` → log 201; POST `/pockets/{id}/withdraw` `{category_id,amount,note}` → log 201. FE mengandalkan `reason` sebagai tampilan riwayat (kemungkinan).

**(7) Kopling.** `Ledger`, `PocketBalance`, `BillFund`, `LogPresenter`, `Models\Pocket/PocketLog` (PocketLog diimpor tapi tidak dipakai di berkas — import mati), FE halaman Pindah/Tarik, kategori `system_key='other'`.

**(8) Uji.** `Fase3SisaTabunganTest.php`.

**(9) Risiko.** `use App\Models\PocketLog` tak terpakai. Duplikasi `assertEnough` (toleransi 0.00001) vs Transaction (0.005). Frasa pembentuk `reason` (`Nabung ke`) dibedakan hanya berdasar `kind` — teks tersimpan ID. Rute `'sisa' => ['utama','tabungan']` menempatkan aturan bisnis di konstanta; "Fase 3" di komentar merujuk fase proyek lama.

---

## 17. Middleware\EnsureCanBackup.php (17 baris)

**(1)** Gerbang akses unduh cadangan.

**(2) ID.** Tidak ada (alias rute `can.backup`).

**(3) Teks.** 13 (403): "Akun ini tidak diizinkan mengunduh cadangan." (1).

**(4) DB.** — (memanggil `User::canBackup`, biasanya daftar email di config/env).

**(5) Komentar ID.** 0.

**(6) Kontrak.** Respons 403 `{message}` bila ditolak; FE memakai `can_backup` dari `/me`.

**(7) Kopling.** `bootstrap\app.php` (alias), `routes\api.php` (grup `can.backup`), `User::canBackup`.

**(8) Uji.** `AkunPengaturanTest` (kemungkinan).

**(9) Risiko.** Pesan error dikembalikan sebagai teks ID dari server; FE sebaiknya menerjemahkan lewat kode, bukan pesan.

---

## 18. Requests\UpdateSettingsRequest.php (28 baris)

**(1)** Validasi pembaruan pengaturan.

**(2) ID.** Kunci `kantong_sisa_threshold` (baris ~19). Lainnya EN.

**(3) Teks.** Tidak ada pesan custom. Pesan default Laravel muncul dalam bahasa locale aplikasi (periksa `config('app.locale')` & `lang/`).

**(4) DB.** Kolom `user_settings.kantong_sisa_threshold` (nama kolom campur ID) dan lainnya.

**(5) Komentar ID.** 1 (15: "Aturan batas nilai berada di server (batasan keras 1), SPA hanya untuk kenyamanan.").

**(6) Kontrak.** Field PUT `/settings`: `period_start_day` (1–28, wajib), `notification_email`, `kantong_sisa_threshold`, `timezone`, `default_send_hour`, `salary_day` (1–31), `salary_estimate`. Perlu penambahan field `locale` untuk i18n.

**(7) Kopling.** `SettingsController`, `UserSetting::$fillable`, migrasi, FE.

**(8) Uji.** `AkunPengaturanTest.php`.

**(9) Risiko.** `period_start_day` maks 28 sedangkan `salary_day` maks 31 (inkonsistensi disengaja?). `timezone` memakai `Rule::in(timezone_identifiers_list())` dievaluasi tiap request.

---

# Ringkasan angka (lapisan Http, 18 berkas)

| Kategori | Jumlah |
|---|---|
| Berkas diaudit | 18 (±2.250 baris) |
| Pesan ke pengguna (ValidationException/abort/JSON `message`) | AllotmentController 17, AuthController 7, BackupController 2, BillController 1, CategoryController 1, LoanController 3, NotificationController 2, TransactionController 17, TransferController 4, EnsureCanBackup 1 = **55** |
| Label teks CSV hard-code ID (PeriodClosingController) | ~17 string + nama berkas `tutup-bulan-…` |
| Nama berkas unduhan bermerek | 3 (`kantong-ajaib-*.sql.gz`, `.zip`, `tutup-bulan-*.csv`) |
| Teks `reason` yang tersimpan di DB (literal berbeda) | 13 (`Jatah ditambah/disetujui/dikurangi`, `Nabung ditambah/disetujui (jatah)`, `Kembalikan pinjaman ke`, `Batal:`, `Pakai token`, `Kembalian`, `Tutup kekurangan`, `Tagihan `, `Nabung ke`, `Pindah … ke …`) |
| Nilai enum literal ID unik (tersimpan) | ±30: `nol,salin,template,tabungan,utama,sisa,tekor,tetap,fleksibel,langsung,masuk,keluar,pindah,mati,hari,minggu,bulan,rupiah` + event `jatah,pengembalian,pembalik,pakai_token,kembalian,tutup_kekurangan` |
| Kunci `flags` ID (JSON tersimpan) | 9: `pembalik, susulan, tanggal_asli, saran(+diterima/dipilih_sendiri), token_tambahan, bukan_dari_jatah, pinjaman, minus, talangan, pengembalian` |
| Kunci JSON/field API campuran ID | `utama_balance`, `from_utama`, `utama_split`, `kantong_sisa_threshold`, summary `kembalian`, `tekor_used`, request/DB `is_tekor` |
| Nama kelas/method Service ID yang dipanggil | `AkunDefaults`, `VerifikasiEmail` (+ `kirim`, `periksa`, `tandai`) |
| Komentar berbahasa ID | ±30 baris komentar/docblock (Allotment 8, Auth 3, Backup 2, Bill 1, Category 1, Loan 1, Log 2, Need 4, Pocket 4, Transaction 8, Transfer 2, Settings/Request 1) |
| Rujukan requirement di komentar (#NN / S15 / modul 0N) | ±17 |
| Format uang `Rp` hard-code | 5 titik (Allotment `rp()`, Loan 49, Transaction 318/338, rp di 206/384) |
| Berkas uji terdampak | `AkunDaftarTest, AkunPengaturanTest, Fase2…Fase9*` (+ nama berkas ID) |

# Pertanyaan / keputusan yang muncul

1. **Enum tersimpan**: apakah rename (`tabungan→savings`, `utama→main`, `sisa→leftover`, `tekor→shortfall`, `masuk/keluar/pindah→income/expense/transfer`, dst.) disertai migrasi data (kolom + JSON `allotment_templates.items`, `pocket_logs.flags`, `period_closings.summary`)? Perlu daftar kamus pemetaan resmi.
2. **`pocket_logs.reason`/`reason_detail`/`title` tersimpan teks ID**: ubah menjadi kode + parameter (i18n pada render) atau tetap teks? Rekomendasi: simpan kunci (`reason_key`+`params`) dan terjemahkan di `LogPresenter`/FE; data lama butuh backfill.
3. **Pesan error server**: pakai kode (`error.code`) + terjemahan FE, atau `lang/en|id` di Laravel dengan locale dari `user_settings.locale`/`Accept-Language`? Perlu kolom `locale` baru pada `UpdateSettingsRequest`/`SettingsController` payload.
4. **Format uang & CSV**: `Rp` hard-code → formatter locale-aware; label CSV tutup bulan dan nama berkas mengikuti locale?
5. **Kunci summary JSON historis** (`kembalian`, `tekor_used`): alias baca ganda atau migrasi?
6. **Merek**: nama berkas `kantong-ajaib-*` ikut berubah?
7. **Rute API**: sudah EN; apakah `/period/close`, `/log` dipertahankan? Rename `utama_balance`, `from_utama`, `utama_split`, `kantong_sisa_threshold`, `is_tekor` memerlukan sinkronisasi FE + migrasi kolom.
8. **Label notifikasi** (`notification_groups.label`, `notification_types.label/description`) berasal dari DB: pindah ke kunci terjemahan?
9. **Backup**: tambahkan tabel OTP/verification ke `SKIP` dan batasi data per pengguna? (temuan keamanan, di luar rombak bahasa)
10. **Kategori default seed** (`AkunDefaults`, di luar berkas ini): nama default ID tersimpan di `categories.name` per user — strategi untuk pengguna lama vs baru?
11. **Duplikasi logika** (saldo di PocketController vs `PocketBalance`, toleransi float berbeda, validasi saldo ganda di controller dan `Ledger`): rapikan sekaligus atau tunda?
12. **Pesan Laravel bawaan** pada validasi: pastikan `lang/id` tersedia bila locale ID dipakai.
