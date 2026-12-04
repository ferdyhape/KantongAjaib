# Audit C — backend\database (read-only)

Cakupan: 19 berkas PHP (15 migrasi, 4 seeder, 1 factory) + `.gitignore` (`*.sqlite*`) + `database.sqlite` (biner, tidak dibaca). Semua dibaca penuh. Nomor baris yang tercantum diambil dari berkas.

Dasar: nama tabel dan nama kolom **sudah berbahasa Inggris**. Yang Indonesia adalah **nilai data** (enum varchar), **kunci notifikasi**, **label/deskripsi bawaan**, **nama migrasi**, **pesan trigger**, serta seeder.

---
## 1. KAMUS SKEMA

Semua `foreignId` = `unsignedBigInteger` + FK. `constrained()` tanpa cascade berarti RESTRICT (default Laravel). `timestamps()` = `created_at`, `updated_at` nullable.

### users (0001_01_01_000000)
id PK; name varchar255; email varchar255 UNIQUE; email_verified_at timestamp null; password varchar255; remember_token varchar100 null; timestamps.
### password_reset_tokens
email varchar PK; token varchar; created_at ts null.
### sessions
id varchar PK; user_id FK-less bigint null INDEX; ip_address varchar45 null; user_agent text null; payload longText; last_activity int INDEX.
### cache / cache_locks (000001)
cache: key PK, value mediumText, expiration bigint INDEX. cache_locks: key PK, owner varchar, expiration bigint INDEX.
### jobs / job_batches / failed_jobs (000002)
jobs: id, queue varchar INDEX, payload longText, attempts utinyint, reserved_at uint null, available_at uint, created_at uint.
job_batches: id varchar PK, name, total_jobs, pending_jobs, failed_jobs int, failed_job_ids longText, options mediumText null, cancelled_at int null, created_at int, finished_at int null.
failed_jobs: id, uuid varchar UNIQUE, connection text, queue text, payload longText, exception longText, failed_at ts default CURRENT.
### personal_access_tokens (2026_12_01_051010)
id; morphs('tokenable') = tokenable_type varchar + tokenable_id bigint + index; name text; token varchar64 UNIQUE; abilities text null; last_used_at null; expires_at null INDEX; timestamps.

### user_settings (2026_12_01_100000, baris 11-24)
id; user_id FK users UNIQUE cascadeOnDelete; period_start_day utinyint default 1; notification_email varchar255 null; **kantong_sisa_threshold** decimal(15,2) null (baris 16, nama bercampur Indonesia: "kantong_sisa"); timezone varchar64 null; default_send_hour utinyint null; salary_day utinyint null; salary_estimate decimal(15,2) null; timestamps.

### categories (2026_12_01_120000, baris 12-22)
id; user_id FK; name varchar80; **kind varchar10 null** — komentar baris 16: `masuk, keluar, pindah; null untuk Other`; **system_key varchar20 null** — komentar baris 17: `gaji, saldo_awal, nabung, other`; excluded_from_income bool default false; archived_at ts null; timestamps; UNIQUE(user_id,name).
### needs (baris 24-43)
id; user_id FK; category_id FK categories; name varchar120; token_value decimal(15,2); **type varchar10** `tetap, fleksibel` (baris 30); **pay_method varchar10 null** `langsung, token (hanya tipe tetap)` (31); due_day utinyint null; estimate decimal null; **threshold_unit varchar10 null** `token, rupiah` (34); threshold_value decimal null; **is_tekor** bool default false; note varchar255 null; color varchar20 null; sort_order uint default 0; archived_at null; timestamps; UNIQUE(user_id,name).
### pockets (45-53)
id; user_id FK; **kind varchar10** `utama, token, tekor, sisa` (48); name varchar120; need_id FK needs null UNIQUE; archived_at null; timestamps. + (migrasi 150000) target decimal(15,2) null after need_id (komentar "hanya pecahan tabungan"); is_default_loan bool default false after target.
### pocket_logs (55-72)
id; user_id FK; **event varchar30** (tanpa komentar; nilai di kode/seeder: `saldo_awal` dst.); from_pocket_id FK null; to_pocket_id FK null; amount decimal(15,2); **reason varchar120** (teks bebas, seeder: "Saldo awal"); reason_detail varchar255 null; reference varchar120 null; period varchar7 `YYYY-MM`; need_id FK null; reverses_id FK pocket_logs null; **flags json null**; occurred_at ts; created_at ts default CURRENT (tanpa updated_at); INDEX(user_id,period). + (migrasi 170000) transaction_id unsignedBigInteger null INDEX, **sengaja tanpa FK**.
**Trigger append-only** (guardAppendOnly, baris 85-97):
- Nama: `pocket_logs_no_update`, `pocket_logs_no_delete`.
- Pesan: `pocket_logs bersifat append-only` (variabel `$msg` baris 88; ditanam literal di dalam SQL trigger).
- SQLite (baris 92): `CREATE TRIGGER {name} BEFORE {UPDATE|DELETE} ON pocket_logs BEGIN SELECT RAISE(ABORT, '{msg}'); END`
- MySQL/lain (baris 94): `CREATE TRIGGER {name} BEFORE {op} ON pocket_logs FOR EACH ROW SIGNAL SQLSTATE '45000' SET MESSAGE_TEXT = '{msg}'`
- down() hanya `dropIfExists('pocket_logs')`; trigger ikut hilang pada SQLite, pada MySQL ikut hilang bersama tabel.
- Komentar: `/** Log tidak boleh diubah atau dihapus (#52); ... */`.

### allotments (2026_12_01_160000, 11-21)
id; user_id FK; period varchar7 (`YYYY-MM dari tanggal mulai periode`); **status varchar10 default 'draft'** `draft, approved` (15); **source varchar10** `nol, salin, template` (16); approved_at null; closed_at null (`diisi Tutup Bulan (Fase 8)`); timestamps; UNIQUE(user_id,period).
### allotment_items (23-35)
id; allotment_id FK cascade; **kind varchar10** `token, tabungan` (26); need_id FK null; pocket_id FK null; name varchar120 (`salinan saat butir dibuat (#52)`); category_name varchar80 null; token_value decimal null; tokens uint null; amount decimal(15,2); timestamps. + (110000) freq_times usmallint null; freq_every usmallint null; **freq_unit varchar10 null** (tanpa komentar nilai; nilai di kode).
### allotment_templates (37-42)
id; user_id FK UNIQUE; **items json** (isi: salinan butir jatah, struktur ditentukan kode, lihat bahaya); timestamps.

### transactions (2026_12_01_170000, 11-31)
id; user_id FK; **type varchar10** `token, masuk, keluar, pindah` (14); need_id FK null; category_id FK null; title varchar160; note varchar200 null; tokens uint null; extra_tokens uint default 0; amount decimal(15,2) (`nilai token atau nominal Other`); paid decimal(15,2); **`change`** decimal(15,2) default 0 (kata cadangan SQL, perlu backtick); shortfall decimal default 0; occurred_on date; backdated bool default false; period varchar7; reversed_at null; timestamps; INDEX(user_id,period).

### bill_due_overrides (2026_12_02_090000)
id; user_id FK; need_id FK; period varchar7; due_on date; timestamps; UNIQUE(need_id,period). Komentar: "Tanggal jatuh tempo yang diubah untuk satu periode saja ... (#79)".
### bill_reminders
id; user_id FK; need_id FK; period varchar7; reminded_on date; timestamps; UNIQUE(need_id,period,reminded_on). Komentar "#70".
### period_closings (2026_12_02_100000)
id; user_id FK cascade; period varchar7; allotment_id FK cascade; **summary json** (potret periode); closed_at ts; timestamps; UNIQUE(user_id,period).

### notification_groups (2026_12_03_090000, baris 12-17)
**key varchar30 PK**; label varchar60; **default_mode varchar10 default 'app'** komentar `mati, app, email` (baris 15); sort_order usmallint default 0.
### notification_types
**key varchar40 PK**; group_key varchar30 FK→notification_groups.key; label varchar80; description varchar255; default_mode varchar10 null (`null = ikut grup`); default_important bool default false; default_percent usmallint null (`ambang bawaan (% jatah)`); sort_order usmallint default 0.
### notification_prefs
id; user_id FK cascade; **scope varchar5** `group, type` (Inggris); key varchar40 (menyimpan key grup/tipe); mode varchar10 null; important bool null; send_hour utinyint null; percent usmallint null; timestamps; UNIQUE(user_id,scope,key).
### notifications
id; user_id FK cascade; **type_key varchar40** (tanpa FK ke notification_types); **dedupe_key varchar120**; period varchar7 null; title varchar120; body varchar255; **link varchar120 null** (rute SPA berbahasa Indonesia); amount decimal null; **mode varchar10 default 'app'** `mode saat dibuat: app, email`; important bool default false; read_at null; emailed_at null; timestamps; UNIQUE(user_id,dedupe_key); INDEX(user_id,read_at).

### email_verifications (2026_12_03_160000)
user_id FK PK cascade (primary + constrained); code_hash varchar255; attempts utinyint default 0; expires_at ts; sent_at ts. Tanpa timestamps.

---
## 2. Rantai migrasi

Urutan: 0001 users/cache/jobs → 051010 tokens → 100000 user_settings → 120000 master (categories, needs, pockets, pocket_logs + trigger) → 150000 ALTER pockets → 160000 allotments → 170000 transactions + ALTER pocket_logs → 090000(12-02) bills → 100000(12-02) period_closings → 110000(12-02) ALTER allotment_items → 090000(12-03) notifications + seed → 160000(12-03) email_verifications + data → 170000(12-03) data-only.

**Migrasi yang mengubah migrasi sebelumnya**
- `2026_12_01_150000_add_savings_fields_to_pockets`: tambah `pockets.target`, `pockets.is_default_loan` (down drop 2 kolom).
- `2026_12_01_170000_create_transactions_table`: tambah `pocket_logs.transaction_id` + index. Komentar baris 34: tanpa FK karena ALTER dengan FK memicu rebuild tabel SQLite yang menghapus trigger append-only. **Jangan pernah ALTER pocket_logs dengan FK/rename pada SQLite.** (down: dropColumn pada SQLite juga membangun ulang tabel → trigger hilang.)
- `2026_12_02_110000_add_frequency_to_allotment_items`: tambah `freq_times`, `freq_every`, `freq_unit`.

**Migrasi berisi data**
- `2026_12_03_090000_create_notifications_tables`: **seed referensi** ke notification_groups (5 baris) dan notification_types (12 baris) langsung di dalam migrasi (baris 64-97). down() hanya drop tabel.
- `2026_12_03_160000_create_email_verifications_table`: UPDATE `users.email_verified_at = now()` untuk semua yang null (baris 21). Tidak reversible.
- `2026_12_03_170000_perbarui_tautan_notifikasi_lama`: data-only, UPDATE `notifications.link` untuk 3 tipe (rinci di bagian 4). down() kosong.

---
## 3. Seeder / factory

### DatabaseSeeder
`User::factory()->create(['name'=>'Test User','email'=>'test@example.com'])` (bawaan Laravel). Tidak ada isi Indonesia. Catatan: tidak memanggil seeder lain.

### UserFactory
Bawaan Laravel: `fake()->name()`, `safeEmail()`, password `Hash::make('password')`, state `unverified()`. Tidak ada teks Indonesia; Faker locale mengikuti `config('app.faker_locale')` (periksa nilainya di C-config, bila `id_ID` ikut berubah).

### DemoSeeder (login `demo@kantongajaib.test` / `password`)
Identifier Indonesia: kelas `DemoSeeder` (ok), properti `$nama` (22), `$bolehDiProduksi` (24), method `isi()`, `history()`, `attempt()`, env `DEMO_TUTUP_BULAN` (28/31), variabel `$darurat`, `$liburan`, `$utama`, `$token` bercampur.
Komentar/docblock Indonesia: 14-16 (docblock kelas), 28, 58, 96, 123-125, 198, ditambah pesan di 45, 52, 119, 208.
Pesan runtime: `'Seeder ini tidak boleh dijalankan di produksi.'` (45), `"Akun {$this->email} sudah berisi data; tidak ditimpa."` (52), `"Akun siap: {$this->email}"` (119), `"Seeder gagal di {$method} {$uri}: ..."` (208).
Data bawaan (persis):
- email `demo@kantongajaib.test` (20), nama `'Pemilik Demo'` (22), password `'password'`, token name `'seeder'` (64).
- pocket_logs insert (81, 112): `event => 'saldo_awal'`, `reason => 'Saldo awal'`, `reason_detail => 'Data demo'`; saldo Utama `5000000.00`; Dana Darurat `1500000`; Liburan `400000`.
- Pencarian kantong: `firstWhere('kind','utama')` (77). Kategori diambil via nama: `'Makan'`, `'Transport'`, `'Hiburan'`, `'Sewa'`, `'Tagihan'` (kategori bawaan dari `AkunDefaults`, di luar cakupan; **nama kategori ini jadi kunci pencarian**, bila AkunDefaults diganti ke Inggris, seeder rusak).
- Kebutuhan fleksibel (87-89): `['Makan harian','Makan','20000']`, `['Transport','Transport','15000']`, `['Kopi','Hiburan','25000']`; `type=>'fleksibel'`.
- Biaya tetap: `'Sewa kos'` (kategori Sewa, token_value 1, type `'tetap'`, pay_method `'langsung'`, due_day 5, estimate 1500000) (98); `'Internet'` (Tagihan, 300000, `'tetap'`, pay_method `'token'`, due_day 20) (101-102); `'Kantong Tekor'` (Tagihan, 100000, `'fleksibel'`, `is_tekor=>true`) (105-106).
- Kantong tabungan: `'Dana Darurat'` target 10000000 is_default_loan true (108); `'Liburan'` target 3000000 (109).
- Daftar acak (seed 42, 129-133): `$meals` = Nasi padang, Warteg, Ayam geprek, Bakso, Mie ayam, Nasi goreng, Soto, Gado-gado; `$outs` = Belanja bulanan, Pulsa, Parkir, Nonton bioskop, Servis motor, Obat, Cukur rambut, Hadiah teman; `$ins` = Freelance, Jual barang bekas, Bonus proyek.
- Transaksi: `type` `'masuk'` title `'Gaji'` note `'Gaji bulanan'` amount 5500000 (143); allotment `source` `'nol'`/`'salin'` (145); butir jatah (147) Makan harian 40, Transport 20, Kopi 10, Internet 1, Kantong Tekor 2; `'keluar'` `'Sewa kos'` (158); `'token'` Internet (161); transfer note `'Sisihkan bulanan'`, `'Tabungan liburan'` (165-166).
- Endpoint dipakai: `/api/pockets`, `/api/categories`, `/api/needs`, `/api/transactions`, `/api/transfers`, `/api/allotments`, `/api/allotments/{id}/items`, `/api/allotments/{id}/approve`, `/api/period/close` (body `accept_unpaid`), `/api/transactions/{id}/reverse` (Stress). **Seeder bergantung pada route + nama field request + kunci respons** (`['allotment']['id']`, `['transaction']['id']`): rename route/field wajib diikuti seeder.
- Pemanggilan `AkunDefaults::ensure($user)` (App\Services\AkunDefaults — nama kelas Indonesia, di luar cakupan tapi dirujuk, 56 & 71).

### AkunNormalSeeder
Nama kelas Indonesia ("Akun Normal"). Docblock 6-8 Indonesia. `$email='normal@kantongajaib.test'` (12), `$nama='Akun Normal'` (14), `$bolehDiProduksi=true`. Perintah: `php artisan db:seed --class=AkunNormalSeeder` — **dirujuk oleh workflow Deploy (opsi seed)**; rename kelas = ubah workflow CI.

### StressSeeder (`stress@kantongajaib.test` / `password`)
Docblock 12-14 Indonesia; pesan 21, 26, 189. Nama `'Pemilik Beban Uji'` (68). Kata acak `$words` (kalimat Indonesia, `text()`), `note()` (string uji: emoji, `'Traktir 🍜🎉 ulang tahun Budi & Siti <3 "spesial" '`, XSS `'<b>tebal</b> & <script>alert(1)</script> 100% — “kutip” ‘tunggal’'`).
Kategori tambahan (76): Zakat, Hobi, Pendidikan, Kesehatan, Hewan peliharaan, `'Langganan streaming dan aplikasi digital bulanan keluarga besar dan teman-teman'`, Bensin, Hadiah, Anak, Servis (`kind=>'keluar'`). Subset `$keluarCats` (82).
`$flex` (91-98): Kopi/Hiburan 25000; Makan/Makan 20000; Ojek online/Transport 18000; Jajan sore/Makan 12000; Es teh/Makan 5000; `'Belanja kebutuhan dapur mingguan di pasar tradisional dan minimarket'`; `'Langganan streaming musik, film, dan penyimpanan awan keluarga besar bersama sepupu'`; Hobi fotografi; Buku; Vitamin; Bensin motor; Makanan kucing; Hadiah; `str_repeat('Kebutuhan bernama sangat panjang ',3).'ok'`; Zakat; `'A'`.
Tetap (105-111): `'Sewa apartemen'` 3500000, `'Internet rumah dan streaming televisi berlangganan paket keluarga super cepat'`, `'Listrik'` due_day 31, `'Cicilan'` 2750000, `'Kantong Tekor'`.
Kantong (112): Dana Darurat (30jt, loan), Liburan (8jt), `'Dana pernikahan dan resepsi keluarga besar di kampung halaman tahun depan'`, Laptop, `'X'`, `'Dana pensiun dini'`. Saldo awal Utama `40000000.00`, `reason_detail => 'Data uji'`. Gaji 75000000. Judul acak: Beli, `'Pembelian peralatan rumah tangga'`, Freelance, Bonus, `'Jual laptop lama dan aksesoris beserta tas dan charger bawaan'`, THR.
Uji panjang: nilai yang menguji batas panjang kolom (title 160, name 120/80, note 200). Terjemahan Inggris harus tetap pada panjang uji yang sama.
Catatan: `use Laravel\Sanctum\Sanctum` + `Sanctum::actingAs` (Stress, baris 71) berlawanan dengan komentar Demo bahwa Mockery tak ada di produksi; hanya dev.

### Notifikasi bawaan (seed di migrasi 090000)
Grup (baris 64-65; format key, label, default_mode):
| key | label | default_mode |
|---|---|---|
| pinjaman | Pinjaman | email |
| token | Token | app |
| kantong | Kantong | app |
| biaya_tetap | Biaya Tetap | email |
| jadwal | Jadwal | email |
sort_order = indeks 0-4.
Tipe (73-84; key, group, label, description, important, percent):
1. `pinjaman_belum_lunas`, pinjaman, "Pinjaman belum lunas", "Awal periode dan tiap 7 hari selama masih ada pinjaman.", true, null
2. `token_sedikit`, token, "Token tinggal sedikit", "Sekali per kebutuhan per periode saat mencapai ambang.", false, 20
3. `token_habis`, token, "Token habis", "Sekali per kebutuhan per periode saat token nol.", false, null
4. `kantong_sisa_menumpuk`, kantong, "Kantong Sisa menumpuk", "Saat saldo melewati ambang di Pengaturan, lalu tiap Tutup Bulan.", false, null
5. `kantong_tekor_menipis`, kantong, "Kantong Tekor menipis", "Saat saldo Kantong Tekor turun di bawah ambang.", false, 30
6. `kantong_tekor_habis`, kantong, "Kantong Tekor habis", "Saat saldo Kantong Tekor nol.", true, null
7. `sisa_menalangi_tekor`, kantong, "Kantong Sisa menalangi Tekor", "Saat Kantong Sisa dipakai menutup kekurangan.", false, null
8. `utama_rendah`, kantong, "Saldo Dompet Utama rendah", "Saat saldo di bawah ambang persen dari perkiraan gaji.", false, 10
9. `jatuh_tempo`, biaya_tetap, "Pengingat jatuh tempo", "H-3 dan H-0, lalu H+1 bila belum dibayar.", true, null
10. `tutup_bulan`, jadwal, "Waktunya Tutup Bulan", "Di akhir periode bila belum ditutup.", true, null
11. `jatah_belum_dibuat`, jadwal, "Jatah periode baru belum dibuat", "Periode sebelumnya sudah ditutup tapi jatah baru belum ada.", false, null
12. `gaji`, jadwal, "Pengingat gaji", "Pada tanggal gaji: Gaji sudah masuk?", false, null
default_mode tipe tidak diisi (null = ikut grup). sort_order = indeks 0-11. Komentar Indonesia: baris 15, 21 (`ambang bawaan (% jatah)`), 56 (`mode saat dibuat`), 71 (`[key, grup, label, keterangan, penting, % bawaan]`).

---
## 4. Kolom/nilai yang perlu rename atau pemetaan

Tidak ada nama tabel/kolom yang wajib diganti kecuali yang ditandai (R). Yang utama adalah **pemetaan nilai** (M).

| Lokasi | Tipe | Nilai Indonesia → usulan | Catatan |
|---|---|---|---|
| user_settings.kantong_sisa_threshold | R | → `leftover_pocket_threshold` | satu-satunya kolom bernama Indonesia |
| categories.kind | M | masuk→income, keluar→expense, pindah→transfer | juga `transactions.type` (`token`,masuk,keluar,pindah): konsisten satu kamus |
| categories.system_key | M | gaji→salary, saldo_awal→opening_balance, nabung→savings, other | dipakai kode untuk mencari kategori sistem |
| needs.type | M | tetap→fixed, fleksibel→flexible | |
| needs.pay_method | M | langsung→direct, token | |
| needs.threshold_unit | M | token, rupiah→currency (atau `money`) | |
| needs.is_tekor | R | → `is_shortfall_cover` (tekor = pocket penutup kekurangan) | juga `pockets.kind='tekor'` |
| pockets.kind | M | utama→main, token, tekor→shortfall, sisa→leftover | filter di seeder `firstWhere('kind','utama')` |
| pocket_logs.event | M | saldo_awal→opening_balance dst. (daftar lengkap ada di kode App, bukan di database) | **tak dapat dimigrasi tanpa trigger** (lihat bawah) |
| pocket_logs.reason | M? | teks tampilan Indonesia ("Saldo awal") tersimpan di data | idealnya ganti jadi kode + terjemahan di UI (i18n) |
| allotments.status | M | draft, approved (sudah Inggris) | |
| allotments.source | M | nol→zero/blank, salin→copy, template | |
| allotment_items.kind | M | token, tabungan→savings | |
| allotment_items.freq_unit | M | nilai ada di kode (kemungkinan hari/minggu/bulan) | cek di kode App |
| notification_groups.key / types.key / prefs.key / notifications.type_key | M | semua 5 key grup + 12 key tipe (bagian 3) | `type_key` & `prefs.key` memuat key tanpa FK; dedupe_key juga memuat prefix |
| notification_groups.default_mode, types.default_mode, prefs.mode, notifications.mode | M | mati→off, app, email | |
| notification_groups.label / types.label / description | — | teks bahasa Indonesia tersimpan di DB | untuk multi bahasa: pindahkan ke file terjemahan berdasarkan `key`, jadikan kolom ini tak dipakai atau fallback |
| notifications.title / body | — | teks yang sudah dirender dalam bahasa saat dibuat | notifikasi lama akan tetap Indonesia; putuskan apakah simpan key+params |
| notifications.link | M | `/tabungan`, `/tabungan?kembalikan=1`, `/?catat=gaji`, `/?catat=1`, `/tagihan`, `/tagihan?bayar=<id>` | rute SPA Indonesia (/tabungan, /tagihan, kembalikan, catat, bayar) |
| notifications.dedupe_key | M | format `<needId>:...` dibaca migrasi 170000 via `explode(':')` | |

**Bahaya khusus**
1. **Trigger append-only**: UPDATE pada `pocket_logs` (untuk memetakan `event`/`reason`/`flags`) akan di-ABORT oleh trigger. Data-migration harus (a) drop trigger, UPDATE, create ulang (kedua dialek), atau (b) tidak memigrasi data lama, memetakan saat dibaca. Pesan `pocket_logs bersifat append-only` mungkin juga di-assert oleh tes dan ditampilkan ke pengguna (periksa tes/ Handler di audit lain). Rename kolom/tabel `pocket_logs` pada SQLite membangun ulang tabel dan **menghapus trigger diam-diam** (bukti: komentar 170000 baris 34); pada MySQL RENAME COLUMN aman namun trigger tetap merujuk nama lama. Pasca-migrasi, harus ada uji bahwa trigger ada.
2. **Jangan edit migrasi lama?** Bila proyek belum pernah dipasang selain milik pemilik (production ada, ada AkunNormalSeeder di server), mengedit migrasi lama tidak menyentuh DB produksi yang sudah jalan; perlu migrasi baru yang melakukan rename/UPDATE. Alternatif: reset (`migrate:fresh`) bila data pemilik boleh dibuang.
3. **JSON**: `pocket_logs.flags`, `allotment_templates.items`, `period_closings.summary` menyimpan kunci/nilai bahasa Indonesia (potret periode). `summary` adalah **potret historis**: berisi nilai/label saat penutupan, jangan di-rewrite; reader harus menerima kunci lama dan baru (versi skema) atau dipetakan sekali lewat migrasi JSON (`JSON_EXTRACT`/`json_set` berbeda per dialek; di SQLite JSON1). `allotment_templates.items` memuat `kind` (`token`/`tabungan`) dan kunci butir; UPDATE aman (tanpa trigger).
4. **Enum MySQL**: semua kolom enum-like adalah `varchar` (bukan `ENUM`), jadi mengganti nilai cukup UPDATE tanpa ALTER; tidak ada CHECK constraint. Panjang varchar10 cukup: `expense`(7), `transfer`(8), `income`(6), `flexible`(8), `direct`(6), `opening_balance` (15) **tidak muat varchar10 untuk kolom kecil**: `categories.system_key` varchar20 ok; `pocket_logs.event` varchar30 ok; `allotments.source` 10, `kind` 10 ok. `notification_types.key` varchar40 / `notification_groups.key` varchar30 / `prefs.key` varchar40 / `type_key` varchar40: key Inggris perlu dicek ≤ batas (mis. `fixed_cost_due_reminder`). `notification_types.group_key` varchar30 harus berubah serentak dengan FK (PK `notification_groups.key`): UPDATE PK yang direferensikan FK → pada MySQL perlu `ON UPDATE CASCADE` (tidak ada) atau SET FOREIGN_KEY_CHECKS=0 / insert baru lalu hapus lama. Pada SQLite FK default off kecuali PRAGMA foreign_keys.
5. **Reseed notifikasi**: key bawaan ditanam dalam migrasi, bukan seeder; di instalasi baru (bila migrasi lama diedit) otomatis Inggris, di produksi harus ada migrasi pemetaan. `notification_prefs` pengguna menunjuk key lama → harus ikut dipetakan; `UNIQUE(user_id,scope,key)` aman bila pemetaan 1:1.
6. **Unique pada name**: `categories(user_id,name)` dan `needs(user_id,name)` unik; data pengguna (bukan hanya bawaan) tidak boleh ditranslasi paksa. Kategori sistem bawaan dibuat oleh `AkunDefaults` (di luar cakupan): perlu dibedakan `system_key` dari `name` yang bisa disunting.
7. `decimal(15,2)` + string numerik: seeder mengirim string; tidak terkait bahasa.
8. Seeder mencari berdasarkan **nama** kategori Indonesia dan `kind=utama`; ubah bersama.

---
## 5. Nama migrasi berbahasa Indonesia

Hanya satu: `2026_12_03_170000_perbarui_tautan_notifikasi_lama.php` (→ mis. `update_legacy_notification_links`). Isi/klasifikasi anonim `return new class`, sehingga nama berkas tidak dirujuk di kode. **Risiko rename**: tabel `migrations` menyimpan nama berkas sebagai string (`2026_12_03_170000_perbarui_tautan_notifikasi_lama`); rename berkas tanpa memperbarui baris itu membuat Laravel menganggapnya migrasi baru dan menjalankan ulang (UPDATE-nya idempoten, aman, namun tetap): pada DB produksi cukup `UPDATE migrations SET migration='…' WHERE migration='…'` atau biarkan berjalan ulang. Bila rencana juga mengganti isi (link rute baru `/savings?return=1`), migrasi ini akan memetakan ke rute Indonesia lama → harus diubah juga (atau ditambah migrasi baru yang memetakan `/tabungan…`→`/savings…`). Migrasi lain sudah berbahasa Inggris. Semua kelas anonim, jadi tak ada konflik nama kelas.

---
## 6. Pertanyaan/keputusan untuk pemilik

1. Apakah produksi berisi data yang harus dipertahankan? (menentukan: edit migrasi lama + `migrate:fresh` vs migrasi pemetaan baru.)
2. Apakah DB mengikuti dua dialek (SQLite dev + MySQL prod)? Pemetaan data pada `pocket_logs` harus kompatibel keduanya.
3. Kunci kanonis: apakah `pocket_logs.event`/`reason`, `notifications.title/body` menyimpan **kode + parameter** (diterjemahkan UI/server saat tampil) alih-alih teks jadi? Menentukan apakah data lama bisa multi bahasa.
4. Label/description notifikasi: pindah ke file terjemahan lalu kolom `label/description` dihapus/dibiarkan sebagai fallback?
5. Locale pengguna: di mana disimpan (kolom baru `users.locale` atau `user_settings.locale`)? Perlu migrasi tambahan; juga untuk email.
6. Rute SPA (`/tabungan`, `/tagihan`, `?catat`, `?kembalikan`, `?bayar`) ikut berganti? Tautan tersimpan dalam `notifications.link` perlu dipetakan; tautan lama sebaiknya tetap bekerja sebagai redirect.
7. Bentuk akun contoh (`demo@`, `normal@`, `stress@kantongajaib.test`, nama "Pemilik Demo", "Akun Normal", "Pemilik Beban Uji") dan data (nama kebutuhan/kategori) ikut Inggris atau bergantung locale? `AkunNormalSeeder` dipakai di workflow Deploy.
8. Nama brand `kantongajaib` pada email seeder tetap?
9. `JSON period_closings.summary`: versi skema atau migrasi-ulang? Apakah periode tertutup lama harus tetap tampil dengan label baru?
10. `is_tekor`, `kantong_sisa_threshold`: nama Inggris untuk konsep domain (Kantong/Tekor/Sisa/Jatah/Token/Tutup Bulan) — perlu glosarium tunggal sebelum rename tabel/kolom/kunci.
11. `database.sqlite` ada di berkas (diabaikan git); jangan dilibatkan.
