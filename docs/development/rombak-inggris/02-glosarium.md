# 02 — Glosarium ID → EN

**Status:** istilah domain **disetujui** (D1: Shortfall, Leftover, Bucket). Bagian bertanda *(usulan)* belum dikonfirmasi. Tidak ada kode berubah sebelum fase R3. Kunci enum: `snake_case` huruf kecil. ✓ = sudah Inggris di kode. Cakupan lengkap nilai ada di [audit A/B/C](audit/).

## Konsep inti

| Indonesia | Inggris (UI) | Kunci kode | Catatan |
| --- | --- | --- | --- |
| Kantong | Pocket | `pocket` ✓ | |
| Dompet Utama | Main Wallet | `main` | `pockets.kind` utama → main |
| Kantong Token | Token Pocket | `token` ✓ | |
| Kantong Tekor | Shortfall Pocket | `shortfall` | disetujui D1 |
| Kantong Sisa | Leftover Pocket | `leftover` | disetujui D1 |
| Tabungan | Savings | `savings` | |
| Pecahan | Bucket | `bucket` | disetujui D1 |
| Kebutuhan | Need | `need` ✓ | |
| Jatah | Allotment | `allotment` ✓ | |
| Tutup Bulan | Close period | `period_closing` ✓ | |
| Pinjaman | Loan | `loan` ✓ | |
| Tagihan | Bill | `bill` ✓ | |
| Kembalian | Change | `change` ✓ | |
| Tekor | Shortfall | `shortfall` | |
| Susulan | Backdated | `backdated` | |
| Laporan / Pengaturan / Notifikasi / Cadangan | Reports / Settings / Notifications / Backup | ✓ | |

## Nilai enum tersimpan

| Kolom | Dulu | Usulan |
| --- | --- | --- |
| `transactions.type`, `categories.kind` | masuk/keluar/pindah | `income`/`expense`/`transfer` |
| `pockets.kind` | utama, token, tekor, sisa, tabungan | `main`, `token`, `shortfall`, `leftover`, `savings` |
| `needs.type` | tetap/fleksibel | `fixed`/`flexible` |
| `needs.pay_method` | langsung/token | `direct`/`token` |
| `needs.threshold_unit` | token/rupiah | `token`/`amount` |
| `allotments.source` | nol/salin/template | `blank`/`copy`/`template` |
| `allotment_items.kind` | token/tabungan | `token`/`savings` |
| `categories.system_key` | gaji, saldo_awal, nabung, other (dilindungi); food, transport, rent, bills, shopping, entertainment, health (bawaan, R2, tidak terkunci) | `salary`, `opening_balance`, `savings_deposit`, `other`; tujuh kunci bawaan sudah Inggris |
| notif. mode | mati/app/email | `off`/`app`/`email` |

## Jenis notifikasi

| Dulu | Usulan |
| --- | --- |
| `pinjaman_belum_lunas` | `loan_outstanding` |
| `jatuh_tempo` | `bill_due` |
| `jatah_belum_dibuat` | `allotment_missing` |
| `kantong_sisa_menumpuk` | `leftover_accumulating` |
| `sisa_menalangi_tekor` | `leftover_covering_shortfall` |
| `utama_rendah` | `main_balance_low` |
| `tutup_bulan` | `period_close_due` |
| `gaji` | `salary_reminder` |

## Nilai tambahan hasil audit *(usulan)*

| Sumber | Dulu → Usulan |
| --- | --- |
| `pocket_logs.event` | saldo_awal→`opening_balance`, pindah→`transfer`, kembalian→`change`, keluar→`expense`, jatah→`allotment`, tutup_kekurangan→`shortfall_close`, pembalik→`reversal`, masuk→`income`, pakai_token→`use_token`, pengembalian→`repayment` (pemetaan baca tunggal: `App\Services\PocketLogVocab`; baris lama tidak diubah, D2=A) |
| `flags` kunci | saran→`suggestion` (diterima→`accepted`, dipilih_sendiri→`self_selected`), talangan→`covered`, bukan_dari_jatah→`not_from_allotment`, token_tambahan→`extra_token`, pinjaman→`loan`, minus→`negative`, susulan→`backdated`, tanggal_asli→`original_date`, reminder_tagihan→`bill_reminder`, pengembalian→`repayment`, pembalik→`reversal`, tutup_bulan→`period_close` |
| `needs.freq_unit` (disimpan di `allotment_items.freq_unit`, dan JSON kebutuhan) | hari/minggu/bulan → `day`/`week`/`month` |
| Verdict laporan | hemat/boros/seimbang → `under_budget`/`over_budget`/`on_budget` (nilai lama sebenarnya `seimbang`, bukan "pas") |
| Notifikasi (R3c, dimigrasi) | pinjaman_belum_lunas→`loan_outstanding`, jatuh_tempo→`bill_due`, jatah_belum_dibuat→`allotment_missing`, kantong_sisa_menumpuk→`leftover_accumulating`, sisa_menalangi_tekor→`leftover_covering_shortfall`, utama_rendah→`main_balance_low`, tutup_bulan→`period_close_due`, gaji→`salary_reminder`, token_habis→`token_depleted`, token_sedikit→`token_low`, kantong_tekor_menipis→`shortfall_pocket_low`, kantong_tekor_habis→`shortfall_pocket_depleted`; grup biaya_tetap→`fixed_costs`, pinjaman→`loans`, kantong→`pockets`, jadwal→`schedule` (`token` tetap); prefix `dedupe_key` ikut diterjemahkan |
| Potret JSON | kembalian→`change`, tekor_used→`shortfall_used`, penutupan→`closing`, sisa_dipindah→`leftover_moved`, pecahan_utama→`main_buckets`, utama_terbawa→`main_carried`, catatan→`note` (dibaca lewat `App\Services\SnapshotVocab`; potret lama tidak ditulis ulang) |
| Kunci API | utama_balance→`main_balance`, from_utama→`from_main`, jatah_tokens→`allotment_tokens`, jatah_amount→`allotment_amount`, kembalian→`change`, tekor→`shortfall`, susulan_count/amount→`backdated_count`/`backdated_amount`, utama_split→`main_split` (request), preview utama→`main`, sisa_suggestion→`leftover_suggestion`, hints keluar/masuk→`expense`/`income` |
| Laporan | saldo→`balances`, sisa→`leftover`, tabungan→`savings`, seharusnya→`expected`, pinjaman→`loan`, tersedia→`available` |
| 7 kategori seed | diberi `system_key` baru (D13) |

## Format tampilan (D10, D11)
- Angka: ID `Rp 1.250.000`, EN `Rp 1,250,000`.
- Ringkas: ID `rb/jt/M`, EN `K/M/B`.
- `parseNominal` per bahasa dan diuji (D12, default saya).

## Route frontend (semua dengan redirect dari yang lama)

`/daftar→/register`, `/verifikasi→/verify-email`, `/lupa→/forgot-password`, `/atur-ulang→/reset-password`, `/kantong/:kind→/pockets/:kind`, `/jatah→/allotment`, `/tabungan→/savings`, `/riwayat→/history`, `/kebutuhan→/needs`, `/tagihan→/bills`, `/tutup-bulan→/period-close`, `/laporan→/reports`, `/cari→/search`, `/riwayat-periode→/period-history`, `/pengaturan→/settings`, `/notifikasi→/notifications`. `/` dan `/log` tetap.

## Query param
`bayar→pay`, `catat→record`, `kembalikan→repay`, `pindah→transfer`, `tarik→withdraw`.

## Komponen
`Beranda→HomePage`, `JatahPage→AllotmentPage`, `KantongPage→PocketPage`, `KebutuhanPage→NeedsPage`, `KebutuhanDetailPage→NeedDetailPage`, `TagihanPage→BillsPage`, `TutupBulanPage→PeriodClosePage`, `LaporanPage→ReportsPage`, `RiwayatPage→HistoryPage`, `RiwayatPeriodePage→PeriodHistoryPage`, `TabunganPage→SavingsPage`, `NotifikasiPage→NotificationsPage`, `CatatSheet→RecordSheet`, `nominal.ts→amountInput.ts`, `kantongGroups.ts→pocketGroups.ts`.

Tambahan R5 (rute/berkas lain, semua rute lama tetap dialihkan lewat `LegacyRedirects.tsx` dengan param, query, hash terjaga): `/pengaturan/notifikasi→/settings/notifications`, `/pengaturan/kebutuhan` dan `/settings/needs`→`/needs`, `/riwayat/:id→/history/:id`, `/tabungan/:id→/savings/:id`, `/tutup-bulan/saldo→/period-close/balance`, `/riwayat-periode/:id/saldo→/period-history/:id/balance`, `/laporan/:bagian→/reports/:section` (`tren/selisih/saldo→trend/variance/balance`), `/kantong/utama|sisa|tekor` masih terbaca (`normalizeKind`). Berkas/identifier: `Riwayat.tsx→TxnList.tsx` (default `RecentTransactions`), `PeriodeSummary→PeriodSummary`, `LaporanRincianPage→ReportDetailPage`, `kali/setiap→times/every`, `palet→categoryPalette`, `tokPalet→tokenPalette`, `parseNominal→parseAmount`, kelas CSS `hari→section-group`, `ket/jml/masuk→trx-main/trx-amt/income`, `arsip→archived`, `contoh→example`, `.kantong→.pocket`, `grid-kantong→grid-pockets`. Param lama (`bayar/catat/kembalikan/pindah/tarik`) tetap dibaca.

## Kolom
`user_settings.kantong_sisa_threshold→leftover_threshold`, `needs.is_tekor→is_shortfall`.

## Nama kelas (R3d, backend)
| Dulu | Sekarang |
| --- | --- |
| `Mail\KodeVerifikasi` (`kode`, `menit`) | `Mail\VerificationCode` (`code`, `minutes`) |
| `Services\VerifikasiEmail` (`kirim`, `periksa`, `tandai`) | `Services\EmailVerification` (`send`, `check`, `markVerified`) |
| `Services\AkunDefaults` | `Services\AccountDefaults` |
| `Seeders\AkunNormalSeeder` (`$nama`, `$bolehDiProduksi`) | `Seeders\RegularAccountSeeder` (`$accountName`, `$allowInProduction`) |
| Helper uji `daftar`, `kodeTerkirim`, `fundUtama`, `jatahSiap`, `tagihan` | `registrationPayload`, `sentCode`, `fundMain`, `allotmentReady`, `makeBill` |
| Uji `AkunDaftarTest`, `AkunPengaturanTest` | `RegistrationTest`, `AccountSettingsTest` |
| Uji `Fase2MasterKantongTest`, `Fase3SisaTabunganTest`, `Fase4JatahTokenTest` | `MasterPocketsTest`, `LeftoverSavingsTest`, `AllotmentTokenTest` |
| Uji `Fase5TransaksiTest`, `Fase6BiayaTetapTest`, `Fase7TutupBulanTest` | `TransactionsTest`, `FixedBillsTest`, `PeriodCloseTest` |
| Uji `Fase8LaporanTest`, `Fase9NotifikasiTest` | `ReportsTest`, `NotificationsTest` |

Migrasi `perbarui_tautan_notifikasi_lama` tidak diganti namanya (nama berkas tercatat di tabel `migrations`).

## Kunci dan kode teks (R4)

| Hal | Lokasi / bentuk |
| --- | --- |
| Kode galat API (`auth.invalid_credentials`, `pocket.insufficient_balance`, dst.) | `backend/lang/en/errors.php`; respons `{message (Inggris), code, params?, errors?}`; teks Indonesia sementara di `frontend/src/api/errorMessages.ts` (diganti R6) |
| Kunci alasan log (`opening_balance`, `allotment_added`, `allotment_approved`, `allotment_reduced`, `savings_allotment_added`, `savings_allotment_approved`, `use_token`, `change`, `shortfall_close`, `bill`, `category`, `savings_deposit`, `move`, `loan_repayment`, `period_close`, `reversal`) | `pocket_logs.reason_key` + `reason_params` (JSON); `reason` baris baru berisi teks Inggris bawaan; `backend/lang/en/log.php`; frontend `reasonMessages.ts` |
| Notifikasi | `notifications.params` (JSON); teks dirender dari `backend/lang/{id,en}/notifications.php` (`NotificationText`); `title`/`body` DB menjadi cadangan |
| Nama bawaan kategori dan kantong | `backend/lang/{id,en}/defaults.php` |
| Label CSV tutup bulan | `backend/lang/{id,en}/csv.php` |
| Format rupiah sisi server | `App\Support\Money::rp($v, $locale = 'id')` |

| Bahasa akun | `user_settings.locale` (`id`/`en`; akun lama `id`); daftar di `config/locales.php` |
| Kunci catatan tagihan token belum dibayar | `unpaid_token_bills[].note_key` = `unpaid_when_closed` (`note` lama tetap ada pada snapshot lama) |
| Teks surel | `backend/lang/{id,en}/mail.php` + Blade `resources/views/mail/*` |
| Peran | `users.role` (`user`/`admin`); daftar di `config/permissions.php`; hanya diubah operator lewat `php artisan access:grant` |
| Izin | Nama seperti `backup.export`; berasal dari peran (`config/permissions.php`) atau `user_permissions` per akun; dicek middleware `permission:` atau Gate |

Baris `pocket_logs` lama tidak diubah (append-only); `reason_key` NULL berarti tampilkan `reason` apa adanya.
