# Audit B — Console, Mail, Models, Providers, Services, routes, bootstrap, config, resources, public

Cakupan: `backend\` (path relatif). Semua berkas dibaca penuh dari baris 1 sampai akhir; audit read-only. Nomor baris = nomor baris berkas asli.
Catatan encoding: karakter non-ASCII di `PocketLog.php` (…, U+2026), `LogPresenter.php` (· U+00B7, × U+00D7), `BillFund.php` (– U+2013) adalah UTF-8 sah. (Tampil sebagai `â€¦`/`Â·` hanya bila dibaca sebagai cp1252.)

Daftar berkas (glob terverifikasi): Console 3, Mail 1, Models 9, Providers 1, Services 13, routes 3, bootstrap 2 (cache dikecualikan), config 12, resources 4 (css, 2 js, welcome.blade), public 4 (.htaccess, favicon.ico kosong 0 byte, index.php, robots.txt), .env.example, composer.json, phpunit.xml.

---------------------------------------------------------------------

## 1. app\Console\Commands\CreateAccount.php
1. Fungsi: perintah `account:create` membuat user + settings + data awal (cadangan bila registrasi ditutup).
2. Identifier Indonesia: nama kelas Inggris. Memanggil `\App\Services\AkunDefaults::ensure` (baris 41) — kelas ber-nama Indonesia. Opsi `--name=Pemilik` (baris 11): nilai bawaan "Pemilik" (data, bukan identifier).
3. Teks pengguna (CLI): baris 11 `'Email login'`, `'Nama tampilan'`, default `Pemilik`; baris 12 deskripsi `'Membuat akun (cadangan bila pendaftaran di aplikasi ditutup)'`; 18 `'Email sudah terdaftar. Untuk lupa kata sandi pakai account:reset-password.'`; 23 `'Kata sandi (minimal 8 karakter)'`; 43 `"Akun {$user->email} dibuat."`. Pesan validasi (30) dari Laravel (ikut locale).
4. DB: users.name default "Pemilik"; membuat `user_settings` kosong (`settings()->create()`); data awal via AkunDefaults.
5. Komentar Indonesia: 0 (hanya string atribut).
6. Kopling: `User`, `AkunDefaults::ensure`; signature `account:create` (dipakai dokumen/ops). Kolom `name`, `email`, `password`.
7. Uji: kemungkinan ada uji artisan yang menyocokkan teks ("Email sudah terdaftar", "Akun ... dibuat") — dicek auditor tests.
8. Risiko: perintah tidak mengisi `email_verified_at` (akun CLI tak terverifikasi; periksa apakah login mensyaratkannya). Teks hardcode, perlu `__()`/trans CLI atau cukup Inggris.

## 2. app\Console\Commands\ResetPassword.php
1. Fungsi: `account:reset-password` ganti kata sandi + hapus semua sesi.
2. Identifier Indonesia: tidak ada (nama kelas `ResetPassword` bertabrakan nama dengan `Illuminate\Auth\Notifications\ResetPassword`, tapi beda namespace).
3. Teks: 11 `'Email akun'`; 12 `'Mengatur ulang kata sandi akun yang lupa kata sandi'`; 20 `'Akun tidak ditemukan.'`; 25 `'Kata sandi baru (minimal 8 karakter)'`; 28 `'Kata sandi minimal 8 karakter.'`; 36 `'Kata sandi diubah; sesi lama dihapus.'`.
4. DB: `DB::table('sessions')->where('user_id')->delete()` (34). Tabel `sessions` bawaan Laravel.
5. Komentar Indonesia: 0.
6. Kopling: signature `account:reset-password` dirujuk di pesan CreateAccount baris 18.
7. Uji: mungkin ada uji perintah.
8. Risiko: token Sanctum personal tidak dicabut (hanya sesi); aturan min 8 duplikat dengan validasi AuthController.

## 3. app\Console\Commands\RunNotifications.php
1. Fungsi: `notifications:run` (dijadwalkan per jam di routes\console.php:11); evaluasi pemicu + kirim email tiap user.
2. Identifier Indonesia: tidak ada (variabel `$made`, `$sent` Inggris).
3. Teks: 14 `'Hitung pemicu notifikasi dan kirim email yang tertunda'`; 21 output `"user {$user->id}: $made baru, $sent email"` ("baru" Indonesia).
4. DB: tidak langsung.
5. Komentar Indonesia: 0.
6. Kopling: `NotificationEngine::evaluate`, `NotificationMailer::send`; nama command di routes\console.php.
7. Uji: kemungkinan uji mencocokkan output.
8. Risiko: loop semua user tanpa chunk; error satu user menghentikan semua.

---------------------------------------------------------------------

## 4. app\Mail\KodeVerifikasi.php
1. Fungsi: Mailable email OTP verifikasi pendaftaran.
2. Identifier Indonesia: kelas `KodeVerifikasi` (9); properti publik `$kode`, `$menit` (11).
3. Teks email: subjek 17 `"Kode verifikasi Kantong Ajaib: {$this->kode}"`; isi 22 `'<p>Kode verifikasi emailmu:</p>'`; 24 `"<p>Kode berlaku {$this->menit} menit. Abaikan email ini bila kamu tidak mendaftar.</p>"`. Inline HTML (htmlString), tidak ada Blade view.
4. DB: tidak ada.
5. Komentar: 0.
6. Kopling: dipakai `VerifikasiEmail::kirim` (38) dengan `new KodeVerifikasi($kode, MENIT_BERLAKU)` — posisional. Tidak ada view; i18n cukup via `__()`/`trans_choice`.
7. Uji: `Mail::assertSent(KodeVerifikasi::class)` kemungkinan besar di tests (rename kelas harus diikuti uji; `$mail->kode` dibaca uji untuk memperoleh OTP kemungkinan besar).
8. Risiko: ditulis tanpa locale user; sapaan informal "kamu/-mu". Nama kelas/properti publik ikut terbaca uji.

---------------------------------------------------------------------

## 5. Models

### 5.1 Allotment.php
1. Fungsi: jatah (alokasi) periode; relasi `items`.
2. Identifier: nama kelas/tabel `Allotment` (Inggris; kata "Allotment" = terjemahan "Jatah"). Kolom dirujuk: `approved_at`, `closed_at` (16).
3. Teks: tidak ada. 4. DB: kolom `user_id`, `approved_at`, `closed_at`, `period`, `status` (nilai 'approved' dipakai di service; lihat §13/§15).
5. Komentar: 0. 6. Kopling: `AllotmentItem`; `PeriodClosing::target`.
7. Uji: factory/uji pakai model. 8. Aman; `$guarded` melindungi id, user_id; user_id `hidden`.

### 5.2 AllotmentItem.php
1. Fungsi: baris jatah. 2. Identifier: Inggris. Cast `token_value`, `amount` decimal:2 (20). Kolom lain dipakai di service: `kind` ('token'), `tokens`, `need_id`, `allotment_id`.
3. Teks: 0. 4. DB: `kind='token'` dipakai Report:47. 5. Komentar: 0. 6. Kopling: `Allotment`. 7. Uji: sama. 8. Tidak ada cast untuk `tokens`.

### 5.3 Category.php
1. Fungsi: kategori transaksi; atribut turunan `archived`, `locked`.
2. Identifier Indonesia: tidak ada. `$fillable` (10): `archived_at`, `name`, `kind`. Kolom `system_key`, `excluded_from_income` (cast boolean, 18).
3. Teks: 0.
4. DB: `kind` ∈ {masuk, keluar, pindah, NULL} (lihat AkunDefaults:13-23); `system_key` ∈ {gaji, saldo_awal, nabung, other, NULL}.
5. Komentar Indonesia: 1 — baris 26 `/** Kategori aturan (Gaji, Saldo Awal, Nabung, Other) tidak boleh diarsipkan. */`.
6. Kopling: AkunDefaults membuat; `locked` = `system_key !== null` dibaca frontend (field JSON `locked`, `archived`).
7. Uji: assert JSON `locked`/`archived`.
8. Risiko: nama kategori bawaan disimpan sebagai data DB di bahasa Indonesia ("Gaji", "Saldo Awal", "Nabung", "Makan"…) — i18n butuh pemetaan lewat `system_key`, tetapi 7 kategori bawaan lain tidak punya key (Makan, Transport, Sewa, Tagihan, Beli, Hiburan, Kesehatan). Aturan tersembunyi: kategori terkunci = punya system_key.

### 5.4 Need.php
1. Fungsi: kebutuhan (jatah biaya/token); relasi `category`, `pocket`.
2. Identifier Indonesia: kelas `Need` Inggris; cast `is_tekor` (24) — "tekor" Indonesia. Fillable (9-12): `category_id,name,token_value,type,pay_method,due_day,estimate,threshold_unit,threshold_value,note,color,sort_order`.
3. Teks: 0.
4. DB: `type` ∈ {tetap, …} (BillFund:33 'tetap'; nilai lain di controller/migrasi), `pay_method` ∈ {langsung, token}, `threshold_unit` ∈ {token, rupiah, (lainnya=persen)} (NotificationEngine:108-112), `is_tekor` boolean.
5. Komentar: 0 (baris 9 berformat janggal).
6. Kopling: `Pocket::need_id`, kolom dipakai di BillFund/NotificationEngine/Report.
7. Uji: factory fields. 8. `threshold_unit='rupiah'` — nilai literal Indonesia tersimpan.

### 5.5 Notification.php
1. Fungsi: notifikasi in-app/email. Model bernama `Notification` (bukan Laravel Notifications).
2. Identifier: kolom `type_key`, `dedupe_key`, `emailed_at`, `read_at`, `important`, `amount`, `mode`, `link`, `title`, `body`, `period` — Inggris.
3. Teks: 0. 4. DB: `mode` ∈ {app, email}.
5. Komentar: 0. 6. Kopling: NotificationEngine/Mailer; `hidden` dedupe_key, emailed_at, updated_at, user_id. 7. Uji: ya. 8. `title`/`body` tersimpan sebagai teks Indonesia final di DB (bukan kode+parameter) → data lama tidak ikut terjemah; perlu desain (simpan `type_key` + param, render di klien/locale).

### 5.6 Pocket.php
1. Fungsi: kantong. Fillable: `archived_at,kind,name,need_id,target,is_default_loan`.
2. Identifier: Inggris. 4. DB: `kind` ∈ {utama, sisa, tekor, token, tabungan}; nama bawaan "Dompet Utama", "Kantong Sisa" disimpan sebagai data.
5. Komentar: 0. 6. Kopling: seluruh service memfilter `kind` literal Indonesia. 7. Uji: ya. 8. `kind` literal Indonesia tersebar luas.

### 5.7 PocketLog.php
1. Fungsi: log perpindahan uang, append-only (trigger DB).
2. Identifier: `UPDATED_AT = null` (12); mutator `reason()` (19), `reasonDetail()` (24). Kolom: `amount,flags,occurred_at,reason,reason_detail,reference,event,from_pocket_id,to_pocket_id,period,transaction_id,reverses_id,need_id`.
3. Teks: tidak ada; memotong dengan `…`: `Str::limit($v, 119, '…')` (21) dan 254 (26).
4. DB: `flags` JSON array (cast 'array'); `reason` (≤120 kolom), `reason_detail` (≤255).
5. Komentar Indonesia: 2 — baris 9 `/** Append-only: tidak ada update atau hapus (dijaga trigger database). */`; baris 18 `/** Judul alasan 120 dan keterangan 255 karakter; ... galat 500. */`.
6. Kopling: Ledger, LogPresenter, PeriodClosing, Report, BillFund (flag `reminder_tagihan`).
7. Uji: uji trigger append-only dan pemotongan.
8. Risiko: `reason` berisi teks Indonesia final yang disimpan permanen & tak dapat diubah (trigger) → data log lama tidak bisa diterjemahkan/dimigrasi lewat UPDATE tanpa menurunkan trigger. Pemotongan menambah `…` (U+2026). `$guarded=[]` (mass-assign penuh).

### 5.8 Transaction.php
1. Fungsi: transaksi. Cast: `amount,paid,change,shortfall` decimal:2; `backdated` boolean; `occurred_on` date:Y-m-d; `reversed_at` datetime.
2. Identifier: Inggris ("backdated" = "susulan" di JSON Report). Kolom dipakai di service: `type` ∈ {masuk, keluar, token, pindah?}, `period`, `need_id`, `category_id`, `tokens`, `extra_tokens`.
4. DB: `type` literal 'masuk','keluar','token'. 5. Komentar: 0. 6. Kopling: BillFund, PeriodClosing, Report. 7. Uji: ya. 8. `$guarded=[]`.

### 5.9 User.php
1. Fungsi: akun; relasi categories, needs, allotments, pockets, transactions, pocketLogs, settings; `canBackup()`.
2. Identifier Indonesia: tidak ada (`canBackup` Inggris). Atribut PHP 8 `#[Fillable]`,`#[Hidden]`.
3. Teks: 0. 4. DB: `email_verified_at`. 5. Komentar Indonesia: 0.
6. Kopling: `config('auth.backup_emails')` (config\auth.php:11); middleware `can.backup`.
7. Uji: ya. 8. Tidak ada kolom locale user — perlu ditambah (preferensi bahasa) di `user_settings`.

### 5.10 UserSetting.php
1. Fungsi: pengaturan per user. Cast: `period_start_day, default_send_hour, salary_day` integer; `kantong_sisa_threshold, salary_estimate` decimal:2.
2. Identifier Indonesia: kolom `kantong_sisa_threshold` (18) — campuran Indonesia-Inggris.
3. Teks: 0. 4. DB: kolom juga `timezone`, `notification_email` (dipakai Mailer). 5. Komentar: 0.
6. Kopling: Engine, Mailer, PeriodService. 7. Uji + JSON SettingsController (di luar bagian ini) memakai `kantong_sisa_threshold` → kontrak SPA.
8. Risiko: rename kolom `kantong_sisa_threshold` → mis. `leftover_pocket_threshold` memengaruhi migrasi, SettingsController, SPA, uji.

---------------------------------------------------------------------

## 6. app\Providers\AppServiceProvider.php
1. Fungsi: rate limiter `app-api` (tak terbatas di local; 240/menit by user id/IP); URL & email reset password diarahkan ke SPA.
2. Identifier Indonesia: tidak ada. Nama limiter `'app-api'` (28) dirujuk routes\api.php:28 (`throttle:app-api`).
3. Teks (email reset, baris 40-46): subjek `'Atur ulang kata sandi Kantong Ajaib'`; sapaan `'Halo!'`; `'Kami menerima permintaan mengatur ulang kata sandi akunmu.'`; tombol `'Atur ulang kata sandi'`; `"Tautan berlaku {$minutes} menit. Bila bukan kamu yang meminta, abaikan email ini."`; salam `'Kantong Ajaib'`.
4. DB: tidak ada. Baca `config('auth.passwords.users.expire')` (=60).
5. Komentar Indonesia: 2 — baris 27 `// Batas API terautentikasi: longgar di lokal ...`; 32 `// Tautan reset membuka halaman SPA, bukan rute Laravel.`
6. Kopling PENTING: rute SPA Indonesia **`/atur-ulang?token=...&email=...`** muncul 2× (34, 37) — harus sama dengan rute frontend (`/atur-ulang` → mis. `/reset-password`). Memakai `config('app.frontend_url')`. Parameter query `token`, `email`.
7. Uji: uji forgot-password dapat memeriksa URL berisi `/atur-ulang` dan notifikasi `ResetPassword`.
8. Risiko: URL duplikat (createUrlUsing + toMailUsing) — ubah di dua tempat. Email tidak locale-aware.

---------------------------------------------------------------------

## 7. Services

### 7.1 AkunDefaults.php (13-42)
1. Fungsi: seeding per akun (idempoten bila sudah punya kantong): 11 kategori + kantong "Dompet Utama" + "Kantong Sisa".
2. Identifier Indonesia: nama kelas `AkunDefaults` (10; "Akun" = Account); konstanta `CATEGORIES` Inggris.
3. Teks tersimpan (data awal, tampil ke pengguna), baris 13-23: `Gaji`, `Saldo Awal`, `Nabung`, `Other`, `Makan`, `Transport`, `Sewa`, `Tagihan`, `Beli`, `Hiburan`, `Kesehatan`; baris 39-40: `Dompet Utama`, `Kantong Sisa`.
4. DB: categories.kind ∈ {masuk (Gaji,Saldo Awal), pindah (Nabung), NULL (Other), keluar (Makan, Transport, Sewa, Tagihan, Beli, Hiburan, Kesehatan)}; `system_key` ∈ {gaji, saldo_awal, nabung, other}; `excluded_from_income`=true hanya untuk saldo_awal. pockets.kind ∈ {utama, sisa}.
5. Komentar Indonesia: 1 — baris 9 `/** Data awal per akun (#77): kategori bawaan serta Dompet Utama dan Kantong Sisa. Aman dipanggil berulang. */`.
6. Kopling: dipanggil CreateAccount:41, AuthController (register; di luar bagian ini), mungkin migrasi. Kategori ditemukan oleh `system_key`.
7. Uji: uji register/seed memeriksa nama "Dompet Utama"/"Kantong Sisa"/jumlah kategori.
8. Risiko: untuk i18n nama default harus berdasarkan locale saat pendaftaran (atau disimpan kunci + render). Idempotensi hanya diuji dari `pockets()->exists()`. "Other" sudah Inggris.

### 7.2 BillFund.php (13-116)
1. Fungsi: tagihan biaya tetap periode berjalan, dana tagihan, penjaga saldo Utama (HTTP 409 reminder).
2. Identifier Indonesia: kelas `BillFund` Inggris. Kunci array JSON: `need_id,name,pay_method,due_day,due_on,overridden,estimate,token_value,paid,paid_on,paid_amount,days_left` (45-57) — Inggris. Parameter `$dueDay`. Kunci flag `'reminder_tagihan'` (114) — Indonesia. Request key `confirm_bill_reminder` (95) Inggris. Variabel `$utamaId` (81) Indonesia.
3. Teks: 97 `'Saldo Dompet Utama akan turun di bawah dana tagihan.'` (JSON `message` HTTP 409).
4. DB baca/tulis: `needs.type='tetap'` (33), `needs.pay_method` ∈ {'langsung','token'} (66), `transactions.type` ∈ {'keluar','token'} (37), tabel `bill_due_overrides` (user_id, period, need_id, due_on) (34), `bill_reminders` (user_id, need_id, period, reminded_on, created_at, updated_at) insertOrIgnore (108); `pockets.kind='utama'` (81). Respons 409: `reminder:{fund,balance,after,bills}`.
5. Komentar Indonesia: 5 — baris 12, 15 (…"tanggal 29–31 jatuh di hari terakhir bulan pendek (#79)"), 29, 62 (…"tanpa perkiraan tidak dihitung (#69)"), 71-74.
6. Kopling: PeriodService, PocketBalance, PeriodClosing::unpaidTokenBills, NotificationEngine (kunci `due_on`, `paid`, `estimate`, `need_id`, `name`); Controller memanggil `guard()`, hasil array disusun ke `flags` log (`reminder_tagihan`); SPA membaca `reminder` dari body 409 dan mengirim `confirm_bill_reminder`.
7. Uji: uji 409 + flag `reminder_tagihan`.
8. Risiko: `paid` = ada transaksi aktif apapun tipe keluar/token untuk need dalam periode (bukan nominal). `Carbon::parse($override)`. `days_left` negatif bila lewat. Toleransi 0.005 untuk float. `bill_reminders` memakai `reminded_on` hari server, bukan timezone user (Engine memakai tz user) — ketidakkonsistenan.

### 7.3 Ledger.php (8-22)
1. Fungsi: satu-satunya penulis `pocket_logs`.
2. Identifier: `record(int $userId, array $attrs)`. Tidak ada Indonesia. `$attrs + ['reference' => null]`.
3. Teks: 0. 4. DB: set `user_id`, `period` (PeriodService::keyFor), `occurred_at = now()`.
5. Komentar Indonesia: 1 (baris 7). 6. Kopling: dipanggil PeriodClosing:104,129 dan controller. 7. Uji: ya.
8. **Daftar nilai event** (dipakai di berkas bagianku; tersimpan di `pocket_logs.event`): `pindah` (PeriodClosing 105,130), `jatah` (LogPresenter:26), `kembalian` (PeriodClosing:203; Report:85), `tutup_kekurangan` (NotificationEngine:125; PeriodClosing:204,206; Report:85), `pengembalian` (PeriodClosing:207). Nilai event lain dapat ada di controller (tidak dalam bagian ini). Kunci `flags` JSON: `tutup_bulan` (true), `pinjaman` (dibaca PeriodClosing:206), `reminder_tagihan` (BillFund:114). `reference` string: `'tutup_bulan:'.$period` (PeriodClosing 106,131); dipakai juga sebagai teks nama kekurangan: Engine:128 `$l->reference ?? 'kekurangan'` (reference berisi teks bebas pada event `tutup_kekurangan`).

### 7.4 LogPresenter.php (9-66)
1. Fungsi: bentuk baris log untuk UI (nama asal/tujuan, arah).
2. Identifier: kunci array output (46-64): `id,event,amount,reason,reason_detail,reference,flags,need_id,occurred_at,period,transaction_id,reverses_id,from_pocket_id,to_pocket_id,from_name,to_name,direction`; `COLUMNS` (11). Arah `'in'`/`'out'`. Method `names/detail/row`. Semua Inggris.
3. Teks: tidak ada langsung, tetapi **pencocokan string** terhadap data tersimpan: prefix `" · "` (30-31: `($names[$id]).' · '` lalu `str_starts_with($detail,$prefix)`), komentar baris 19 `"Nama · N token × Rp"` (format lama reason_detail pada event `jatah`).
4. DB: baca `event==='jatah'`; kolom `reason`, `reason_detail`.
5. Komentar Indonesia: 2 (baris 8 dan 19).
6. Kopling: kunci JSON `direction`, `from_name/to_name` dibaca SPA. Heuristik `detail()` menghapus awalan nama kantong dan menyembunyikan detail bila sama dengan reason (case-insens).
7. Uji: uji log API (kunci).
8. Risiko: logika bergantung pada teks Indonesia lama ("token × Rp") di DB; bila format reason_detail diubah bahasa/format, heuristik berhenti bekerja (hanya kosmetik). `direction` null bila `$pocketId` tidak diberikan.

### 7.5 NotificationEngine.php (11-178)
1. Fungsi: hitung pemicu notifikasi (idempoten via `dedupe_key`), baca preferensi, tidak mengubah data keuangan.
2. Identifier Indonesia: tipe notifikasi (nilai `type_key`, lihat daftar); variabel `$tekor` (99), `$sisa` (119), `$utama` (132), `$none/$few/$low`; `$rp` (70, formatter). Kunci config: `type, mode, important, hour, percent`; kolom `default_mode, default_important, default_percent, group_key, send_hour, sort_order, scope, key`.
3. **Daftar tipe (type_key)** & dedupe: 
 - `pinjaman_belum_lunas` (84) key `"$period:w$week"`, judul `'Pinjaman belum lunas'`, isi `'Masih ada pinjaman antar kantong '.Rp.'.'`, link `/tabungan?kembalikan=1`.
 - `token_habis` (101/104) key `"{need}:{period}"`, judul `"Token {name} habis"`, isi `'Jatah periode ini sudah terpakai semua.'`, link `/kebutuhan/{id}`.
 - `kantong_tekor_habis` (101/104) judul `"Kantong Tekor {name} habis"`, isi sama.
 - `token_sedikit` (102/114) judul `"Token {name} tinggal sedikit"`, isi `'Sisa '.Rp.' dari jatah periode ini.'`.
 - `kantong_tekor_menipis` (102/114) judul `"Kantong Tekor {name} menipis"`.
 - `kantong_sisa_menumpuk` (122) key `$period`, judul `'Kantong Sisa menumpuk'`, isi `'Saldo Kantong Sisa '.Rp.' melewati ambang '.Rp.'.'`, link `/kantong/sisa`.
 - `sisa_menalangi_tekor` (128) key `(string) $l->id`, judul `'Kantong Sisa menalangi kekurangan'`, isi `'Kantong Sisa dipakai '.Rp.' untuk '.($l->reference ?? 'kekurangan').'.'`, link `"/riwayat/{transaction_id}"` atau `/kantong/sisa`.
 - `utama_rendah` (136) key `$period`, judul `'Saldo Dompet Utama rendah'`, isi `'Saldo Dompet Utama tinggal '.Rp.'.'`, link `/kantong/utama`.
 - `jatuh_tempo` (150) key `"{need}:{period}:{band}"`; band ∈ {`h3`,`h0`,`h+1`}; judul `"{name} $when"` dengan `$when` ∈ {`jatuh tempo $days hari lagi`, `jatuh tempo hari ini`, `lewat jatuh tempo kemarin`} (148); isi `'Perkiraan '.Rp.'.'` atau `'Belum dicatat dibayar.'`; link `'/tagihan?bayar='.need_id`.
 - `tutup_bulan` (157) key `$period`, judul `'Waktunya Tutup Bulan'`, isi `'Periode '.$period.' berakhir. Tutup bulan untuk merangkum dan memindahkan sisa.'`, link `/tutup-bulan`.
 - `jatah_belum_dibuat` (162) key `$period`, judul `'Jatah periode baru belum dibuat'`, isi `'Buat jatah periode '.$period.' supaya token terisi.'`, link `/jatah`.
 - `gaji` (166) key tanggal Y-m-d, judul `'Gaji sudah masuk?'`, isi `'Catat gaji bulan ini supaya Dompet Utama sesuai.'`, link `/?catat=1`.
 Format uang `'Rp'.number_format($v,0,',','.')` (70) — hard-coded rupiah & pemisah Indonesia (tak ikut locale).
4. DB: tabel `notification_groups` (key, default_mode), `notification_types` (key, group_key, default_mode, default_important, default_percent, sort_order), `notification_prefs` (user_id, scope ∈ {'type','group'}, key, mode, important, send_hour, percent); `notifications` (type_key, dedupe_key=`type:key`, period, title, body, link, amount, mode, important); nilai mode: `'mati'` (56), `'email'`, `'app'` (konfigurasi menyimpan mati/email/app; notifikasi hanya `email`/`app`). `allotments.status='approved'` (89, 160); `allotment_items.need_id/amount`; `pocket_logs.event='tutup_kekurangan'` (125); `pockets.kind` ∈ {'tabungan','sisa','utama'}; `needs.threshold_unit` ∈ {'token','rupiah', default persen}; `period_closings(user_id, period)`; `user_settings.kantong_sisa_threshold, salary_estimate, salary_day, default_send_hour, timezone, period_start_day`.
5. Komentar Indonesia: 8 — contoh 10 `/** Menghitung pemicu notifikasi di server; ... (PRD 09). */`, 13, 45, 74 `// Pinjaman: awal periode ...`, 87, 118, 140 `// Biaya tetap: H-3 sampai H-0, lalu H+1 bila belum dibayar.`, 154 `// Jadwal.`
6. Kopling: kunci `link` = rute SPA Indonesia (`/tabungan`, `/kantong/...`, `/kebutuhan/`, `/riwayat/`, `/tagihan`, `/tutup-bulan`, `/jatah`, `/?catat=1`, query `kembalikan=1`, `bayar=`) — harus identik dengan router SPA & NotificationMailer::url. `type_key` juga dipakai migrasi/seeder `notification_types` (di luar bagian), SPA (ikon/label per tipe), `NotificationMailer` (`$cfg[$n->type_key]['hour']`).
7. Uji: banyak uji engine memeriksa `type_key`, judul, dedupe.
8. Risiko: judul/isi disimpan jadi (non-lokal); band `h+1` hanya H+1, bukan H+2…; `config()` mem-fallback `groups[...]->default_mode` bisa null error bila grup hilang; `$tp?->mode ?? $t->default_mode ?? $gp?->mode` — urutan di komentar (jenis > grup > bawaan) tetapi kode menaruh default jenis sebelum pref grup (kemungkinan bug). `pinjaman` pekan: `intdiv(days,7)`. `salary_day` dibatasi `min(salaryDay, daysInMonth)`.

### 7.6 NotificationMailer.php (11-62)
1. Fungsi: kirim email notifikasi (penting langsung pada jam; sisanya ringkasan harian). Tanpa `timezone`/`notification_email` = tidak kirim.
2. Identifier: Inggris; `config` bertipe `$cfg[$n->type_key]['hour']`.
3. Teks: 39 `"Ringkasan Kantong Ajaib\n\n"`; 40 subjek `'Ringkasan harian ('.count.')'`; baris item `'- '.line.' '.url`; subjek email penting = `$n->title`; `line()` = `title. body`; url = `config('app.url') + link` (55).
4. DB: `notifications.mode='email'`, `emailed_at`; `user_settings.notification_email, timezone, default_send_hour`.
5. Komentar Indonesia: 1 (baris 10 "…(#R18)").
6. Kopling: NotificationEngine::config; `Notification.link` relatif ke `app.url` (bukan `frontend_url`!).
7. Uji: `Mail::raw` — uji periksa isi dan subjek.
8. Risiko: URL pakai `app.url` (backend) padahal link SPA; di produksi dapat salah bila frontend host beda. Plain text, tanpa Mailable. Default jam 8 dikodekan 2×.

### 7.7 PeriodClosing.php (12-231) — Tutup Bulan
1. Fungsi: pratinjau, penutupan atomik, potret ringkasan.
2. Identifier Indonesia: kunci JSON di `summary` yang tersimpan (`period_closings.summary` JSON) — **campuran**:
 - Inggris: `period,income,spending_total,spending_by_category[category,total],tekor_used(*),extra_tokens,loans_taken,loans_repaid,loans_outstanding,bills[name,paid,paid_amount,pay_method],pockets[pocket,kind,opening,closing],comparison[period,income,spending_total],unpaid_token_bills`.
 - Indonesia: `kembalian` (203), `tekor_used` (campur), `penutupan` (137), `sisa_dipindah`, `pecahan_utama`, `utama_terbawa` (138-139), `catatan` (94, nilai `'belum dibayar saat periode ditutup'`).
 - Preview: `target[allotment_id,period,starts_on,ends_on,closable], unpaid_token_bills, leftover[pocket_id,name,kind,amount], utama[balance,new_income,splittable], split_targets, sisa_suggestion[balance,threshold], summary`. Request: `accept_unpaid`, `utama_split[{pocket_id,amount}]`. Variabel `$utama`, `$sisa`, `$splittable`, `$moved`, `$label`.
3. Teks: 81 `'Tidak ada periode yang perlu ditutup.'` (key `period`); 85 `'Periode '.period.' baru berakhir '.d-m-Y.'.'`; 90 `'Ada tagihan token yang belum dibayar. Bayar dulu atau setujui lanjutkan konversi.'` (key `accept_unpaid`); 123 `'Kantong tujuan tidak valid.'` (key `utama_split`); 127 `'Pecahan melebihi sisa Dompet Utama Rp '.number.'.'`; log: label 98 `'Tutup Bulan '.$period` (→ `pocket_logs.reason`), 106 `'sisa '.$p->name`, 131 `'sisa Dompet Utama ke '.$target->name` (→ `reason_detail`), 94 catatan.
4. DB: tabel `period_closings` (user_id, period, allotment_id, summary JSON, closed_at, created_at, updated_at); `allotments.status='approved'`, `closed_at`; `pockets.kind` ∈ {token, tekor, sisa, tabungan, utama}; `transactions.type` ∈ {masuk, token, keluar}; `transactions.extra_tokens`; log event ditulis `pindah` dengan `reference='tutup_bulan:{period}'`, `flags={'tutup_bulan':true}`, `reason='Tutup Bulan YYYY-MM'`; dibaca event `kembalian`, `tutup_kekurangan` (flag `pinjaman`), `pengembalian`.
5. Komentar Indonesia: 4 — 11 `/** Tutup Bulan manual (modul 08, #109): ... */`, 159 (#71), dst.
6. Kopling: kunci summary tersimpan dibaca PeriodClosingController (index/show/csv; header CSV Indonesia kemungkinan) dan SPA halaman Tutup Bulan; pesan validasi menjadi error JSON 422 untuk SPA; `reference` 'tutup_bulan:' / flag `tutup_bulan` dapat dibaca oleh SPA untuk label.
7. Uji: banyak uji (kunci summary, pesan).
8. Risiko: ringkasan lama tersimpan permanen di JSON dengan kunci Indonesia → migrasi data wajib atau pembaca kompatibel ganda. `date 'd-m-Y'` Indonesia. `closable` memakai `Carbon::today()` bukan tz user. Aturan: sisa token/tekor → Kantong Sisa; Utama dapat dipecah ke sisa/tabungan, maks `utama - pemasukan periode baru`; `utama_terbawa` = sisa tak dipecah. `$summary['unpaid_token_bills']` ditulis ulang.

### 7.8 PeriodService.php (9-19)
1. Fungsi: kunci periode `YYYY-MM` dari `period_start_day` (1–28). Identifier/teks Indonesia: tak ada. Komentar Indonesia: 1 (baris 8 "(#71)"). DB: `user_settings.period_start_day`. Dipakai hampir semua service. Risiko: logika dibatasi 1–28 diduplikasi di BillFund:18, NotificationEngine:174, PeriodClosing:16.

### 7.9 PocketBalance.php (8-17)
1. Fungsi: saldo = Σ masuk − Σ keluar dari `pocket_logs` (`to_pocket_id` / `from_pocket_id`, kolom `amount`). Tidak ada identifier/teks Indonesia. Komentar Indonesia: 1 (baris 7 "(#8, #52)"). Kopling: dipakai di BillFund, Engine, Closing, Planner, controller. Risiko: dua query SUM per panggilan, N+1 di loop.

### 7.10 Report.php (13-187)
1. Fungsi: laporan lintas periode per kebutuhan (hemat/boros) + saldo akhir periode.
2. Identifier Indonesia — **kunci JSON keluaran**: `jatah_tokens`, `jatah_amount`, `kembalian`, `tekor`, `susulan_count`, `susulan_amount` (ZERO 15-16), `verdict` nilai `'hemat'`,`'boros'`,`'seimbang'` (180), `saldo` (143), `seharusnya`, `pinjaman`, `tersedia` (170-171), `sisa`, `tabungan` (174). Inggris: `basis, available_periods[period,status], range{from,to}, periods, needs[need_id,name,color,cells[period,used_tokens,extra_tokens,net,verdict,...]], totals, loans_outstanding, pocket_id, name`. Nilai: `status` ∈ {`closed`,`open`}; `basis` ∈ {`event`, lainnya (recorded)} (36). Variabel `$jatah`, `$tabungan`, `$sisa`, method `saldo()` (148).
3. Teks (nama baris ke pengguna): 121 `'Kebutuhan'` (fallback), `'Di luar kebutuhan'` (baris tanpa need).
4. DB baca: `period_closings.period`; `allotments.status='approved'`; `allotment_items.kind='token'`, `tokens`, `amount`; `transactions.type='token'`, `backdated`, `occurred_on`, `extra_tokens`; `pocket_logs.event` ∈ {`kembalian`,`tutup_kekurangan`}; `pockets.kind` ∈ {sisa, tabungan}; `needs(id,name,color)`.
5. Komentar Indonesia: 3 (9-12, 147 …"(#110, per periode bukan per hari)").
6. Kopling: ReportController (di luar bagian) → JSON → SPA halaman Laporan (membaca semua kunci di atas). Nilai verdict dirender label di SPA.
7. Uji: ReportTest memeriksa kunci/verdict.
8. Risiko: `usort` pada `[bool,name]` (Indonesia fallback name sort); `$c != self::ZERO` perbandingan longgar array; tiap pocket `delta` dari semua log (tidak efisien); "susulan" = backdated.

### 7.11 ShortfallPlanner.php (9-56)
1. Fungsi: urutan saran penutup kekurangan: Tekor → Sisa → Utama (bila `$includeUtama`) → pinjaman tabungan.
2. Identifier Indonesia: nilai `kind` 'tekor','sisa','utama','tabungan' (20,42,51); kunci keluaran `plan[pocket_id,name,kind,amount,available]`, `uncovered`, `options`. `is_default_loan` (43).
3. Teks: 0. 4. DB: `pockets.kind`; `is_default_loan`.
5. Komentar Indonesia: 1 (baris 8 "(modul 05)"). 6. Kopling: TransactionController (preview/store); SPA membaca `plan/uncovered/options`. 7. Uji: ya. 8. Aturan: pinjaman ke tabungan default atau saldo terbesar; `uncovered` selalu 0 bila ada tabungan.

### 7.12 VerifikasiEmail.php (12-71)
1. Fungsi: OTP 6 digit (berlaku 10 menit, jeda kirim 60 dtk, maks 5 salah).
2. Identifier Indonesia: kelas `VerifikasiEmail`; konstanta `MENIT_BERLAKU`, `DETIK_JEDA_KIRIM`, `MAKS_SALAH` (14-18); method `kirim` (21), `periksa` (48), `tandai` (66); variabel `$kode`.
3. Teks: tidak ada langsung (email via KodeVerifikasi).
4. DB: tabel `email_verifications` (user_id PK/unik, code_hash, attempts, expires_at, sent_at); `users.email_verified_at`.
5. Komentar Indonesia: 5 — baris 11, 20, 40 `// Pengguna masih bisa minta kirim ulang; ...`, 47.
6. Kopling: AuthController memanggil `VerifikasiEmail::kirim/periksa/tandai` dan konstanta; `KodeVerifikasi`. 7. Uji: ya (konstanta/mail). 8. Risiko: `now()->diffInSeconds($row->sent_at, true)` (absolut); `attempts` tidak direset saat lock; kegagalan SMTP ditelan (return true).

---------------------------------------------------------------------

## 8. routes\api.php (1-87)
1. Fungsi: seluruh route API.
2. Identifier Indonesia: tidak ada; nama controller Inggris. Rute (URL) bersifat Inggris: `/health, /login, /register, /verify-email, /verify-email/resend, /forgot-password, /reset-password, /logout, /me, /settings, /notifications(/read-all,/{id}/read), /notification-prefs, /categories(/{id}/archive|restore), /needs..., /pockets(/{id}/logs|archive|restore|withdraw), /transfers, /allotments(/current,/{id}/items,/{id}/items/{itemId},/{id}/approve,/{id}/template), /transactions(/{id},/notes,/hints,/preview,/{id}/reverse), /bills(/{needId}/due), /loans(/repay), /reports, /period/close, /period/closings(/{id},/{id}/csv), /log(/{id}), /backup/sql, /backup/csv`. Semua sudah Inggris. (Prioritas: tidak ada rute Indonesia di API.)
3. Teks: `/health` → `{status:'ok', registration: bool}` (19).
4. Middleware: `throttle:10,1`, `throttle:5,1`, `auth:sanctum`, `throttle:app-api`, `can.backup` (alias bootstrap\app.php:16).
5. Komentar: 0.
6. Kopling: klien SPA (`api.ts`), uji Feature, middleware `EnsureCanBackup`, nama limiter di AppServiceProvider. Urutan: `/transactions/{id}` ber-`whereNumber` dulu daripada `/transactions/notes|hints` (aman karena whereNumber).
7. Uji: seluruh uji HTTP.
8. Risiko: `\App\Http\Controllers\ReportController` ditulis FQCN (tidak di `use`). Tidak ada versioning/prefix bahasa. Jika menambah i18n via header `Accept-Language`/setting user, perlu middleware locale (belum ada).

## 9. routes\console.php (1-11)
Fungsi: perintah `inspire` (stok) + `Schedule::command('notifications:run')->hourly()` (11). Identifier Indonesia: tak ada. Teks: `'Display an inspiring quote'` (Inggris stok). Komentar 0. Kopling: nama command RunNotifications. Risiko: butuh cron `schedule:run` per menit.

## 10. routes\web.php (1-8)
Fungsi: `/` → view `welcome` (stok Laravel). Tidak ada Indonesia. Kemungkinan bukan dipakai (SPA terpisah). Risiko: boleh dihapus; bergantung welcome.blade.php.

## 11. bootstrap\app.php (1-20) & bootstrap\providers.php (1-7)
- app.php: routing web/api/commands, health `/up`; `statefulApi()`; alias `'can.backup'` → `\App\Http\Middleware\EnsureCanBackup` (16). Tak ada Indonesia. Komentar 0. Kopling: routes\api.php:83. Exceptions kosong (tidak ada handler pesan 4xx/5xx kustom).
- providers.php: `AppServiceProvider`. Tidak ada Indonesia.

## 12. config\*
- **app.php**: `name` env APP_NAME default 'Laravel' (16), `frontend_url` (58; dipakai AppServiceProvider), `timezone` 'UTC' (71), `locale` env APP_LOCALE='en' (84), `fallback_locale`='en' (86), `faker_locale` 'en_US' (88). Berkas stok kecuali frontend_url; locale sudah `en` → i18n server tinggal menambah `lang/`.
- **auth.php** (kustom 7-14, komentar Indonesia 2): `registration_enabled` env `REGISTRATION_ENABLED` (8), `backup_emails` env `BACKUP_EMAILS` dipisah koma, lowercase (11-14); `passwords.users.expire` = 60 (108) dipakai email reset. Komentar: `// Pendaftaran akun terbuka; set REGISTRATION_ENABLED=false untuk menutupnya.` dan `// Email (pisahkan dengan koma) yang boleh mengunduh cadangan seluruh data.` Kopling: User::canBackup, /health, AuthController.
- **cache.php, database.php, filesystems.php, logging.php, mail.php, queue.php, sanctum.php, services.php, session.php**: stok Laravel 13. Hal relevan: `database.default` env DB_CONNECTION default sqlite (.env.example mysql); mail.from env; cache/session prefix dari `Str::slug(APP_NAME)` (APP_NAME "Laravel" di .env.example → ganti ke "Kantong Ajaib"/nama Inggris memengaruhi nama cookie sesi & prefix cache); sanctum.stateful default `localhost,localhost:3000,127.0.0.1,127.0.0.1:8000,::1`; `sanctum.expiration` null. Tidak ada identifier/teks Indonesia selain dua komentar di auth.php.

## 13. resources\*
- css\app.css (1-11): Tailwind import; font 'Instrument Sans'. Tidak ada Indonesia.
- js\app.js, js\bootstrap.js: axios stok. Tidak ada Indonesia.
- views\welcome.blade.php (217 baris, 72 KB): halaman stok Laravel, `<html lang="{{ str_replace('_','-',app()->getLocale()) }}">` (2), `<title>{{ config('app.name','Laravel') }}</title>` (7); tautan ke laravel.com. Tidak ada Indonesia. **Tidak ada direktori `lang/`/`resources\lang` dan tidak ada view email** (email inline). Risiko: tidak dipakai SPA; kandidat dihapus/diganti.

## 14. public\*
- index.php (stok), .htaccess (stok), robots.txt (`User-agent: *` / `Disallow:`), favicon.ico (kosong 0 byte). Tidak ada Indonesia.

## 15. .env.example, composer.json, phpunit.xml
- .env.example: `APP_NAME=Laravel`, `FRONTEND_URL=` (kosong), `REGISTRATION_ENABLED=true`, `BACKUP_EMAILS=`, `APP_LOCALE=en`, `DB_DATABASE=kantong_ajaib` (29; nama DB Indonesia/brand), `MAIL_FROM_ADDRESS="hello@example.com"`, `MYSQLDUMP_PATH=mysqldump`. Komentar Indonesia: 1 (baris 70 `# Lokasi mysqldump bila tidak ada di PATH (dipakai unduhan cadangan SQL)`). Risiko: rename DB `kantong_ajaib` → nama Inggris memengaruhi deployment/backup; tambah `APP_LOCALE` ID/EN.
- composer.json: name `laravel/laravel`, deskripsi stok; PHP ^8.3, laravel ^13, sanctum, tinker; Pest 4. Tidak ada Indonesia. Autoload `App\`, `Database\...`, `Tests\`.
- phpunit.xml: suites Unit/Feature; env testing (sqlite :memory:, mail array, dll). Tidak ada Indonesia. Catatan: uji berjalan di SQLite sedangkan produksi MySQL; trigger append-only PocketLog harus ada di SQLite pula (periksa migrasi).

---------------------------------------------------------------------

## 16. Referensi silang: daftar nilai terpusat

**pocket_logs.event** (di bagian ini): `pindah`, `jatah`, `kembalian`, `tutup_kekurangan`, `pengembalian`. (Event lain mungkin di controller — audit bagian lain.)
**pocket_logs.flags kunci**: `tutup_bulan`, `pinjaman`, `reminder_tagihan`.
**pocket_logs.reference**: `tutup_bulan:{YYYY-MM}`; teks bebas pada `tutup_kekurangan`.
**pockets.kind**: `utama`, `sisa`, `tekor`, `token`, `tabungan`.
**categories.kind**: `masuk`, `keluar`, `pindah`, NULL; **system_key**: `gaji`, `saldo_awal`, `nabung`, `other`.
**transactions.type**: `masuk`, `keluar`, `token` (+ kemungkinan `pindah`).
**needs.type**: `tetap` (+ lain); **pay_method**: `langsung`, `token`; **threshold_unit**: `token`, `rupiah` (default = persen).
**allotments.status**: `approved` (+ draft lain); **allotment_items.kind**: `token` (+ lain).
**notification mode**: `mati`, `email`, `app`; **scope**: `type`, `group`.
**type_key notifikasi (12)**: `pinjaman_belum_lunas, token_habis, token_sedikit, kantong_tekor_habis, kantong_tekor_menipis, kantong_sisa_menumpuk, sisa_menalangi_tekor, utama_rendah, jatuh_tempo, tutup_bulan, jatah_belum_dibuat, gaji`.
**band jatuh tempo**: `h3`, `h0`, `h+1`. **Report verdict**: `hemat`, `boros`, `seimbang`. **Report period status**: `open`, `closed`. **Report basis**: `event`/lainnya. **Log direction**: `in`, `out`.
**Tabel DB disentuh**: users, user_settings, sessions, categories, needs, pockets, pocket_logs, transactions, allotments, allotment_items, period_closings, notifications, notification_groups, notification_types, notification_prefs, bill_due_overrides, bill_reminders, email_verifications.
**Rute SPA Indonesia tertanam di backend**: `/atur-ulang` (AppServiceProvider), `/tabungan?kembalikan=1`, `/kantong/sisa`, `/kantong/utama`, `/kebutuhan/{id}`, `/riwayat/{id}`, `/tagihan?bayar=`, `/tutup-bulan`, `/jatah`, `/?catat=1` (NotificationEngine).

## 17. Ringkasan angka (bagian B)
- Berkas diaudit: 59 (+3 root) — kustom berisi Indonesia: 22.
- Identifier Indonesia: kelas 2 (`KodeVerifikasi`, `AkunDefaults`, + `VerifikasiEmail` = 3); method 3 (`kirim, periksa, tandai`); konstanta 3 (`MENIT_BERLAKU, DETIK_JEDA_KIRIM, MAKS_SALAH`); properti/param 2 (`$kode,$menit`); kolom DB/atribut Indonesia 2 (`is_tekor`, `kantong_sisa_threshold`); kunci JSON Indonesia ± 14 (`kembalian, tekor, tekor_used, jatah_tokens, jatah_amount, susulan_count, susulan_amount, seharusnya, pinjaman, tersedia, penutupan, sisa_dipindah, pecahan_utama, utama_terbawa, catatan, sisa, tabungan, verdict` nilai); flag 3 (1 Indonesia `reminder_tagihan` +`tutup_bulan`).
- Nilai enum literal Indonesia: ±35 (event 5, pocket kind 5, category kind 3+4 key, tx type 2, need type/pay 3, unit 1, mode 1, type_key 12, band 0, verdict 3).
- Teks pengguna Indonesia: email 2 (OTP, reset) = 9 string; email notifikasi 3; notifikasi 12 jenis ≈ 30 string; validasi 5; 409 1; CLI ≈ 14; nama default data 13 (11 kategori(10 Indonesia + Other) + 2 kantong); label laporan 2; log reason 3.
- Komentar Indonesia: ≈ 35 (Models 3, Provider 2, Services ~27, config 2, .env 1).
- Tidak ada: direktori lang, view email, locale per user.

## 18. Risiko utama
1. **Data tersimpan Indonesia di DB** (event, kind, tipe, flags, `period_closings.summary`, `notifications.title/body`, `pocket_logs.reason` append-only trigger): rename butuh migrasi data + penanganan trigger; ringkasan lama (JSON) butuh kompatibilitas.
2. Rute SPA Indonesia tertanam di backend (`/atur-ulang`, `link` notifikasi) harus sinkron dengan router frontend; link notifikasi lama di DB (kolom `link`) akan patah jika rute berubah.
3. Teks pengguna dibangkitkan server dalam Indonesia (notifikasi, email, validasi) → perlu strategi i18n: kode+parameter vs render server menurut locale user; format uang `Rp` hard-coded.
4. Nama kategori & kantong bawaan adalah data; 7 kategori tanpa `system_key` → tidak bisa dipetakan kembali ke terjemahan.
5. `NotificationEngine::config` urutan prioritas tidak sesuai komentar; `NotificationMailer::url` memakai `app.url` bukan `frontend_url`; `bill_reminders` hari server vs tz user.

## 19. Pertanyaan/keputusan untuk pemilik
1. Rename nilai enum DB (event, kind, type_key, flags) → migrasi data + ubah trigger append-only boleh dilakukan? Atau pertahankan kode lama dan hanya tambahkan alias?
2. Notifikasi/log: simpan kode+parameter (render per bahasa di klien) atau tetap teks jadi dalam bahasa saat dibuat?
3. Bahasa default akun baru, dan sumber locale (setting user vs `Accept-Language`)? Nama kategori/kantong default mengikuti locale saat pendaftaran?
4. Kunci JSON `summary` lama (`penutupan`, `sisa_dipindah`, dll.): migrasi massal atau pembaca ganda?
5. Rute SPA baru (mis. `/reset-password`, `/savings`, `/month-close`) dan penanganan link notifikasi lama?
6. Nama DB `kantong_ajaib`, brand "Kantong Ajaib" (subjek email, `APP_NAME`) tetap atau diganti?
7. Apakah `welcome.blade.php`/`web.php` boleh dihapus?
8. Rename kolom `kantong_sisa_threshold`, `is_tekor` dan konsep "tekor/token/kantong/jatah" → istilah Inggris apa (glosarium)? Perlu keputusan sebelum penamaan.
