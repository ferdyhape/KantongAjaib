# Audit J — docs\prd, docs\spec, docs\architecture

Audit read-only. 22 berkas dibaca penuh dari baris 1 (total ±26 ribu kata). Tidak ada berkas lain yang diubah. Sebagian pemeriksaan silang ke kode (backend\database\migrations, routes\api.php, frontend\src\App.tsx, tokens.css, theme.ts) sudah dilakukan; hasilnya ditandai **[USANG]** (tidak sinkron dengan kode/dokumen lain sekarang) atau **[RISIKO]**.

## 0. Ringkasan lintas-berkas

### 0.1 Inventaris (baris/kata = beban terjemahan)
| Berkas | Baris | Kata |
|---|---|---|
| prd\README.md | 42 | 541 |
| prd\00-overview.md | 43 | 421 |
| prd\01-data-master.md | 60 | 601 |
| prd\02-kantong-dan-log.md | 84 | 880 |
| prd\03-jatah-token-bulanan.md | 74 | 776 |
| prd\04-pencatatan-transaksi.md | 74 | 717 |
| prd\05-penutup-kekurangan-dan-pinjaman.md | 80 | 959 |
| prd\06-kantong-sisa-dan-tabungan.md | 75 | 693 |
| prd\07-biaya-tetap.md | 80 | 964 |
| prd\08-tutup-bulan-dan-riwayat.md | 85 | 1014 |
| prd\09-notifikasi.md | 94 | 1094 |
| prd\10-akun-dan-pengaturan.md | 96 | 1044 |
| prd\11-laporan.md | 66 | 642 |
| prd\99-open-questions-and-assumptions.md | 43 | 1108 |
| spec\specification.md | 323 | 6548 |
| spec\simulasi-satu-bulan.md | 104 | 1482 |
| architecture\README.md | 21 | 144 |
| architecture\00-tech-stack-adr.md | 54 | 713 |
| architecture\01-architecture-overview.md | 75 | 613 |
| architecture\02-data-model.md | 66 | 737 |
| architecture\03-flow-diagrams.md | 104 | 869 |
| architecture\04-design-system.md | 307 | 4181 |

Prioritas beban: specification.md (6,5k kata, inti aturan) > 04-design-system.md (4,2k, padat nama kode) > simulasi (1,5k) > modul PRD 09/10/08/07/05 (±1k masing-masing).

### 0.2 Pola yang berlaku di banyak berkas
- **Templat PRD tetap** (modul 01–11): judul bagian "Ringkasan; Pernyataan Masalah; Solusi yang Diusulkan; Jejak metrik keberhasilan; Cerita Pengguna & Kriteria Penerimaan; Kebutuhan Fungsional (Wajib P0 / Sebaiknya P1); Kebutuhan Non-Fungsional; Dependensi; Pertanyaan Terbuka; Asumsi dan celah". Pola cerita: "Sebagai pemilik uang, saya ingin …, agar …". Baris status: "Draft (menunggu review pemilik) · Sumber: Spesifikasi bagian N · Rilis N". Penanda: `(assumed, confirm)`, `(resolved YYYY-MM-DD, #n)`, "Tidak berlaku — diputuskan YYYY-MM-DD oleh <siapa>". Terjemahkan **sekali** sebagai set tetap, jangan per berkas. Setiap modul menaut `[00-overview.md](00-overview.md)`.
- **ID yang harus dipertahankan**: Keputusan #1–#98 (spec bagian 15) + #99+ (revision-log, lihat 0.3); O1–O22 (pertanyaan terbuka, semua terjawab); R1–R28 (baris jawaban di 99, dipetakan ke O); US1.. per modul; P0/P1; Rilis 1–4; Modul 01–11; Fase 0/2/3/5; aturan keras AGENTS.md "batasan keras 1, 4, 9" (1 = aturan di server, 4 = transaksi atomik, 9 = rahasia).
- Tautan ke luar folder (akan putus bila berkas tujuan di-rename; di luar lingkup audit ini): `../INDEX.md`, `../catatan-diskusi.md`, `../development/codebase-map.md`, `../frontend-reference/`, `docs/development/input-ux-checklist.md`, `ui-compliance-checklist.md` (S1–S18), `shortcut-checklist.md`, `AGENTS.md`, `frontend/src/styles/tokens.css`, `frontend/src/ui/`, `frontend/icon-source.svg`, `Shell.tsx`.
- **Pengacu balik (berkas lain yang menautkan berkas audit ini)**: docs\development\revision-log.md (22 rujukan), ui-compliance-checklist.md (6), input-ux-checklist.md (4), roadmap.md (2), shortcut-checklist.md (2), work-log.md (1), docs\INDEX.md (7), AGENTS.md (2). Semuanya harus ikut diperbarui saat rename.

### 0.3 Temuan struktural penting
1. **Penomoran keputusan terbelah.** specification.md bagian 15 memuat #1–#98 saja. Dokumen yang sama, PRD 10, ADR, dan design-system menyebut #101, #102, #117–#174 — itu ada di `docs\development\revision-log.md` (entri berjudul `## #124 — …`, `## #143 · …`, dst.; entri baru di atas). Jadi ID keputusan tersebar di dua tempat dan "Keputusan #76 diubah oleh revision log #174" hanya tertulis di prosa (spec §2, ADR baris 54, PRD 10), **tidak** di daftar #76.
2. **Urutan daftar keputusan di spec kacau**: #1–#87 menaik, lalu #98, 97, 96, 95, 94, 93, 92, 91, 90, 89, 88 (menurun). Perlu keputusan: biarkan (untuk menjaga diff terjemahan) atau urutkan.
3. **Dokumen arsitektur memuat nama entitas Indonesia yang tidak ada di kode** (kode sudah Inggris di tingkat tabel; lihat 0.4).
4. **Banyak isi usang** (lihat daftar per berkas dan 0.5).

### 0.4 Pemeriksaan silang ke kode (fakta terverifikasi)
- Tabel DB nyata (migrasi): `users, user_settings, categories, needs, pockets, pocket_logs, allotments, allotment_items, allotment_templates, transactions, bill_due_overrides, bill_reminders, period_closings, notification_groups, notification_types, notification_prefs, notifications, email_verifications, personal_access_tokens`. **Tidak ada** tabel `PERIODE`, `PECAHAN_TABUNGAN`, `RINGKASAN_BULAN`, `LOG_PERPINDAHAN` seperti di ER 02-data-model.md; Pecahan = baris `pockets` dengan `kind='tabungan'` + kolom `target`, `is_default_loan`; ringkasan penutupan = `period_closings.summary` (JSON); periode = string `period` 'YYYY-MM'; log = `pocket_logs`.
- **Nilai enum tersimpan masih Indonesia** (akan berubah di rombak): `pockets.kind` utama/token/tekor/sisa/tabungan; `needs.type` tetap/fleksibel; `needs.pay_method` langsung/token; `needs.threshold_unit` token/rupiah (doc: persentase/jumlah token → **[USANG]**); `allotments.status` draft/approved; `allotments.source` nol/salin/template; `allotment_items.kind` token/tabungan; `transactions.type` token/masuk/keluar/pindah; `categories.kind` masuk/keluar/pindah; `categories.system_key` gaji/saldo_awal/nabung/other; kolom `needs.is_tekor`, `user_settings.kantong_sisa_threshold`; seed `AkunDefaults.php`: 'Dompet Utama', 'Kantong Sisa', 'Gaji', 'Makan', dst.
- Kelas Indonesia di backend: `Mail\KodeVerifikasi`, `Services\AkunDefaults`, `Services\VerifikasiEmail`, `Console\Commands\CreateAccount`; migrasi `perbarui_tautan_notifikasi_lama`.
- Rute API **Inggris** (`/needs`, `/pockets`, `/allotments`, `/transactions`, `/period/close`, `/notification-prefs`, …); rute frontend **Indonesia**: `/daftar /verifikasi /lupa /atur-ulang /kantong/:kind /jatah /tabungan(/:id) /riwayat(/:id) /kebutuhan(/:id) /tagihan /tutup-bulan(/saldo) /laporan(/:bagian) /cari /log(/:id) /riwayat-periode(/:id)(/saldo) /pengaturan /pengaturan/notifikasi /pengaturan/kebutuhan(redirect) /notifikasi`. Rute-rute ini disebut di design-system dan PRD. Glosarium usulan sudah ada di `docs\development\rombak-inggris\02-glosarium.md` — selaraskan dengan itu.
- `frontend/src/ui/` (dirujuk design-system) **tidak ada**; komponen ada di `src/ui.tsx` (berkas tunggal). Berkas komponen Indonesia: Beranda, JatahPage, KantongPage, KebutuhanPage, TagihanPage, TutupBulanPage, LaporanPage, RiwayatPage, dll.
- tokens.css: tidak ada `data-theme`/`prefers-color-scheme` (cocok dengan #101: UI statis terang, Poppins); `--accent:#4b4fd8`, `--bg:#f4f5fb` cocok dengan PWA di dokumen. `theme.ts` memuat `palet` (`--cat-1..6`) dan `tokPalet` (`--tok-1..6`). `backTarget()` dan `originLabel()` ada di kode; ejaan "ackTarget()" di design-system = typo. `StressSeeder` ada di **backend** (database\seeders), bukan frontend. Chart.js dipakai di frontend (cek apakah ADR menyebutnya).

### 0.5 Daftar konten USANG (tidak sinkron)
- #76 (login tanpa halaman daftar) → diganti #174 (daftar + OTP 6 digit). Masih tertulis lama di: prd\README, 99 (R13), keputusan #76 di spec, dan ADR header sebagian. Kode: ada `/register`, `/verify-email`, `/forgot-password`, `/reset-password`.
- #75 (tiga rilis) → #89 (empat rilis). 99 R12 ("rilis bertahap tiga tahap", "sepuluh modul … Laporan ditunda") usang karena Modul 11 Laporan sudah ada (#86/#89, Rilis 3). 01-architecture-overview §2 baris "11 Laporan (ditunda)" usang. #76 menulis "Rilis 3" untuk reset-email, PRD 09 menulis Rilis 4.
- ADR header "Sebagian diputuskan (tertunda: hosting detail, pustaka PDF)" dan architecture\README "Tertunda: versi dan pustaka, alat uji, strategi cadangan…" usang (diputuskan #90/#94).
- 01-architecture-overview masih berisi placeholder `<!-- FILL: belum diputuskan -->` (struktur kode, format kontrak API, penanganan error) dan "autentikasi sesi cookie (assumed, confirm)" — sudah diputuskan (#94: Sanctum, token). Kode memakai `personal_access_tokens` + `auth:sanctum`.
- 03-flow-diagrams bagian pertanyaan terbuka menyebut O10, O11, O13 belum dijawab, padahal sudah (#68, #69, #72).
- Banyak `(assumed, confirm)` tersisa di PRD padahal 99 menyatakan semua asumsi dikonfirmasi (#91, #92, #93).
- PRD 10 US1: "keputusan saya, bisa diubah" — sisa gaya orang pertama; dan ada rujukan `MAIL_*` di `.env`.
- 02-data-model: seluruh nama entitas ER (lihat 0.4) tidak ada di kode; dokumen sendiri menyebutnya "usulan".
- 04-design-system: status "Sebagian diputuskan (#95)"; aturan gradasi/bayangan direvisi #96; blok "Preferensi tampilan pengguna (#97)" **dihapus sementara (#101)** tetapi masih utuh (data-theme/font/ukuran/kepadatan/radius/aksen/gerak, localStorage `kantong-appearance`, `kantong-theme`) dan tema gelap/otomatis di §3; spec #97 masih berkata "Semua disimpan di localStorage". Jumlah `ui/` path usang (lihat 0.4).
- Istilah "bulan" vs "periode" tidak konsisten (lihat 0.6).

### 0.6 Risiko terjemahan lintas-berkas (bahan glosarium)
Tekor, Kembalian, Jatah, Kantong Sisa, Pecahan, Penalangan, Susulan, "bulan vs periode", Pindah, Masuk/Keluar, Tutup Bulan, Dana tagihan, Kebutuhan vs Kategori. Nama produk "Kantong Ajaib" = permainan kata (kantong ajaib Doraemon). Angka memakai pemisah titik (17.000), "Rp", singkatan input k/rb/jt, tampilan "Rb/Jt" — keputusan locale.

---

## 1. docs\prd\README.md (42 baris / 541 kata)
1. Indeks PRD, rencana rilis, ringkasan status. 
2. Istilah: modul, rilis, Keputusan, pertanyaan terbuka, asumsi, pemilik.
3. Rujukan: Keputusan #1–#56 "terjawab", O1–O22 (**[USANG]**: sekarang #1–#98+), Keputusan #74/#75/#86/#89, Rilis 1–4, modul 01–11.
4. Tautan: `00-overview.md`, `99-open-questions-and-assumptions.md`, `01-data-master.md`, `02-kantong-dan-log.md`, `03-jatah-token-bulanan.md`, `04-pencatatan-transaksi.md`, `05-penutup-kekurangan-dan-pinjaman.md`, `06-kantong-sisa-dan-tabungan.md`, `07-biaya-tetap.md`, `08-tutup-bulan-dan-riwayat.md`, `09-notifikasi.md`, `10-akun-dan-pengaturan.md`, `11-laporan.md`, `../INDEX.md`; menyebut templat `_module.md` (sudah dihapus **[USANG]**).
5. Nama kode: tidak ada. Usang: pernyataan akun via perintah server (#76).
6. Tidak ada copywriting UI.
7. Risiko: judul tabel "Modul/Rilis/Status" konsisten dengan modul.

## 2. docs\prd\00-overview.md (43 / 421)
1. Ringkasan produk, tujuan, non-tujuan, pengguna (pemilik tunggal).
2. Istilah: Kantong, Token, Jatah, Kembalian, Tekor, Tutup Bulan, Dompet Utama, pemilik uang.
3. #… via `../catatan-diskusi.md`; modul 01–11; Rilis 1–4.
4. Tautan: `../spec/specification.md`, `README.md`, `99-open-questions-and-assumptions.md`, `../catatan-diskusi.md`.
5. Tidak ada nama kode.
6. Tidak ada UI copy.
7. Risiko: nama produk "Kantong Ajaib" (kata-kata), definisi "Token" sebagai satuan nilai kebutuhan (tetap "Token").

## 3. docs\prd\01-data-master.md (60 / 601)
1. Modul 01: Kategori dan Kebutuhan (master data).
2. Istilah: Kategori, Kebutuhan, nilai token, tipe (tetap/fleksibel), cara bayar (langsung/lewat token), jatuh tempo, estimasi, ambang, arsip/pulihkan, Other, Gaji, Saldo Awal, Nabung, warna.
3. Spec bagian 4–5, Keputusan #… (kategori sistem tidak boleh dihapus), US1.. P0/P1.
4. Tautan `00-overview.md`.
5. Kode: tabel `categories`, `needs` (`type`, `pay_method`, `token_value`, `threshold_unit`, `is_tekor`, `system_key`); **[USANG]** ambang "persentase/jumlah token" vs kode `token/rupiah`.
6. Contoh kategori: Makan, Transport, Sewa, Tagihan, Beli, Hiburan, Kesehatan — **seed** (`AkunDefaults.php`); putuskan terjemahkan atau tidak.
7. Risiko: "Kebutuhan" (Need vs Category vs Expense item), "Arsip".

## 4. docs\prd\02-kantong-dan-log.md (84 / 880)
1. Modul 02: Kantong (Dompet Utama, Token, Tekor, Sisa, Tabungan) dan Log perpindahan append-only.
2. Istilah: Kantong, Dompet Utama, Kantong Token, Kantong Tekor, Kantong Sisa, log, append-only, pindah, koreksi (reversal), alasan, rujukan, penandaan (penalangan, bukan dari jatah, susulan, pinjaman/minus), saldo, nominal.
3. Aturan keras: log tak boleh diubah/dihapus (trigger), batasan keras 1/4; Keputusan #… (log, koreksi); US#.
4. Tautan `00-overview.md`.
5. Kode: `pockets`, `pocket_logs` (`event`, `reason`, `reason_detail`, `reverses_id`, `flags`); trigger append-only (dinyatakan di migrasi). `pockets.kind` bernilai Indonesia → berubah.
6. Tabel contoh alasan/log; teks alasan tersimpan (`reason` string Indonesia di DB) → **keputusan data historis**: apakah isi `reason` dimigrasi atau dibuat kunci + terjemah UI.
7. Risiko: "Tekor" dan "Sisa" sebagai nama kantong; "Pindah" = Transfer.

## 5. docs\prd\03-jatah-token-bulanan.md (74 / 776)
1. Modul 03: Jatah bulanan (alokasi token per kebutuhan, draf/disetujui, sumber nol/salin/template).
2. Istilah: Jatah, butir jatah, draf, disetujui, salin periode lalu, template, token tambahan, total jatah ≤ saldo Dompet Utama, tanggal mulai periode.
3. #52 (salinan nama saat butir dibuat), #71 (bulan = periode), #… ; US#.
4. Tautan `00-overview.md`.
5. Kode: `allotments`, `allotment_items`, `allotment_templates`; `source` nol/salin/template, `status` draft/approved. Kode sudah menyimpan salinan `name`, `category_name`.
6. Teks UI: "Hitung token", tombol persetujuan.
7. Risiko: "Jatah" (Allotment vs Budget vs Quota), "bulan vs periode".

## 6. docs\prd\04-pencatatan-transaksi.md (74 / 717)
1. Modul 04: mencatat Token/Masuk/Keluar/Pindah, hitung kembalian/tekor, susulan, koreksi.
2. Istilah: Jenis Transaksi, token terpakai, token tambahan di luar jatah, uang asli, kembalian, tekor, susulan (backdated), koreksi, catatan, judul, tanggal kejadian, pratinjau.
3. Batasan keras 1 (hitung di server), 4 (atomik); #… ; US#.
4. Tautan `00-overview.md`.
5. Kode: `transactions` (`type`, `tokens`, `extra_tokens`, `amount`, `paid`, `change`, `shortfall`, `backdated`, `reversed_at`); API `/transactions/preview`, `/transactions/{id}/reverse`.
6. Contoh nominal ("tekor 6.000", singkatan k/rb/jt) — locale.
7. Risiko: "Kembalian" (change/leftover, bukan refund), "Tekor" (shortfall/overrun), "Masuk/Keluar" (Income/Expense vs Inflow/Outflow).

## 7. docs\prd\05-penutup-kekurangan-dan-pinjaman.md (80 / 959)
1. Modul 05: menutup tekor (Kantong Sisa menalangi, pinjaman dari Tabungan), pengembalian pinjaman.
2. Istilah: penutup kekurangan, penalangan, pinjaman, Pinjaman bawaan, saran diterima / dipilih sendiri, tidak tertutup, minus, kembalikan.
3. #… (urutan saran), US#, batasan keras 4.
4. Tautan `00-overview.md`.
5. Kode: `ShortfallPlanner` (`plan`, `uncovered`, `options`), `LoanController`, `pockets.is_default_loan`, rute `/loans`, `/loans/repay`.
6. Teks UI: opsi saran, label "Seharusnya · Pinjaman · Tersedia".
7. Risiko: "Penalangan" (covering/bridging), "Pinjaman" vs minus.

## 8. docs\prd\06-kantong-sisa-dan-tabungan.md (75 / 693)
1. Modul 06: Kantong Sisa (hasil hemat) dan Tabungan (Pecahan, target).
2. Istilah: Kantong Sisa, Tabungan, Pecahan, target, Dana Darurat, ambang menumpuk, tarik.
3. #… ; US#.
4. Tautan `00-overview.md`.
5. Kode: `pockets` (`kind='tabungan'`, `target`), `user_settings.kantong_sisa_threshold`, `/pockets/{id}/withdraw`, rute frontend `/tabungan`, `/tabungan/:id`. **[USANG]** ER "PECAHAN_TABUNGAN".
6. Contoh: "Dana Darurat" (data/seed).
7. Risiko: "Pecahan" (bucket/sub-account), "Sisa" ("Leftover" vs "Savings").

## 9. docs\prd\07-biaya-tetap.md (80 / 964)
1. Modul 07: biaya tetap, tagihan, jatuh tempo, reminder, dana tagihan.
2. Istilah: biaya tetap, tagihan, jatuh tempo, dana tagihan, periode tagihan, bayar langsung vs lewat token, lanjutkan setelah reminder, kos, listrik, H-3/H-0/H+1.
3. #… ; US#.
4. Tautan `00-overview.md`.
5. Kode: `bill_due_overrides`, `bill_reminders`, `BillFund`, `BillController`, `/bills`, `/bills/{needId}/due`; frontend `/tagihan`; `needs.due_day`.
6. Teks UI: "Tagihan", "reminder".
7. Risiko: "Dana tagihan" (bill reserve), "H-3" (D-3).

## 10. docs\prd\08-tutup-bulan-dan-riwayat.md (85 / 1014)
1. Modul 08: Tutup Bulan, potret ringkasan, riwayat periode, CSV.
2. Istilah: Tutup Bulan, periode berjalan/ditutup, potret (snapshot), ringkasan, riwayat, saldo awal periode, sisa, kembalian.
3. #… ; US#; Rilis.
4. Tautan `00-overview.md`.
5. Kode: `period_closings` (`summary` JSON), `PeriodClosing`, `PeriodService`, `/period/close`, `/period/closings(/{id}/csv)`; frontend `/tutup-bulan`, `/riwayat-periode`. **[USANG]** ER `PERIODE`, `RINGKASAN_BULAN`.
6. Teks UI: "waktunya tutup bulan", judul CSV (header kolom ber-bahasa Indonesia di berkas CSV → keputusan).
7. Risiko: "Tutup Bulan" (Close Month vs Close Period), "potret".

## 11. docs\prd\09-notifikasi.md (94 / 1094)
1. Modul 09: notifikasi (grup, jenis, kanal, ambang, jadwal, email).
2. Istilah: Notifikasi, kelompok (Pinjaman, Token, Kantong, Biaya Tetap, Jadwal), jenis, kanal (Mati / Di app / App + email), ambang (persentase/jumlah token), jeda, zona waktu, jam kirim, gajian, utama rendah.
3. #…, Rilis 4 (reset-email), US#.
4. Tautan `00-overview.md`.
5. Kode: `notification_groups/types/prefs`, `notifications`, `NotificationEngine`, `NotificationMailer`, `RunNotifications`; kunci jenis Indonesia (`pinjaman_belum_lunas`, `jatuh_tempo`, `jatah_belum_dibuat`, `kantong_sisa_menumpuk`, `sisa_menalangi_tekor`, `utama_rendah`, `tutup_bulan`, `gaji`) — sudah diusulkan di 02-glosarium. Rute frontend `/notifikasi`, `/pengaturan/notifikasi`; migrasi `perbarui_tautan_notifikasi_lama` menaut-ulang rute lama (penting saat rename rute).
6. **Teks notifikasi/email (copy)** — keputusan: terjemahkan (dan bahasa email per pengguna?).
7. Risiko: "Gajian" (payday), "Ketuk" (tap).

## 12. docs\prd\10-akun-dan-pengaturan.md (96 / 1044)
1. Modul 10: akun (daftar + OTP #174), login, lupa kata sandi, pengaturan (hari mulai periode, zona waktu, jam kirim, email notifikasi, gaji, ambang), cadangan.
2. Istilah: kata sandi, kode OTP, terverifikasi, tanggal mulai periode, hari gaji, estimasi gaji, zona waktu, cadangan (SQL/CSV).
3. #76 (diganti), #174, #… ; US1–.
4. Tautan `00-overview.md`.
5. Kode: `users`, `user_settings` (`period_start_day`, `notification_email`, `kantong_sisa_threshold`, `timezone`, `default_send_hour`, `salary_day`, `salary_estimate`), `email_verifications`, `KodeVerifikasi`, `VerifikasiEmail`, `CreateAccount`, `ResetPassword`; `MAIL_*`; rute `/register /verify-email /forgot-password /reset-password /backup/sql /backup/csv`; frontend `/daftar /verifikasi /lupa /atur-ulang /pengaturan`.
6. Teks email OTP & layar kode; "keputusan saya, bisa diubah" (gaya orang pertama — perbaiki saat terjemah).
7. Risiko: "Pengaturan ulang" (reset) vs "pengaturan" (settings) homonim.

## 13. docs\prd\11-laporan.md (66 / 642)
1. Modul 11: laporan (rincian per bagian, grafik, filter).
2. Istilah: laporan, bagian, rincian, periode, pemasukan/pengeluaran, kategori, token terpakai.
3. #86/#89, US#.
4. Tautan `00-overview.md`, `../spec/simulasi-satu-bulan.md`.
5. Kode: `ReportController`, `Services\Report`, `/reports`; frontend `/laporan`, `/laporan/:bagian`; Chart.js.
6. Judul bagian laporan dan "Lihat tabel rincian".
7. Risiko: singkatan Rb/Jt.

## 14. docs\prd\99-open-questions-and-assumptions.md (43 / 1108)
1. Log pertanyaan terbuka dan asumsi; tabel R1–R28 ↔ O1–O22 (padat per baris).
2. Istilah: asumsi, pertanyaan terbuka, terjawab, dikonfirmasi.
3. R1–R28, O1–O22, #91/#92/#93.
4. Tautan: `../spec/specification.md`, `../architecture/00-tech-stack-adr.md`, `../catatan-diskusi.md`.
5. **[USANG]** R12 (rilis tiga tahap, modul 11 ditunda), R13 (login tanpa pendaftaran).
6. Tidak ada UI copy.
7. Risiko: ID R#/O# harus tetap; kolom judul tabel; nama tabel padat → kunci konsistensi.

## 15. docs\spec\specification.md (323 / 6548) — inti
1. Spesifikasi bagian 1–15 + Glosarium (di antara 14 dan 15): tujuan, aturan, model, alur, kegagalan, kepatuhan, daftar keputusan.
2. Istilah (Glosarium 8): Token, Kebutuhan, Jatah, Kembalian, Tekor, Token tambahan di luar jatah, Pindah, Tutup Bulan; plus Dompet Utama, Kantong Token/Tekor/Sisa, Tabungan, Pecahan, Kategori, Jenis Transaksi, Biaya Tetap, Pinjaman, Penalangan, Susulan, Koreksi.
3. Keputusan #1–#98 (+ rujukan #174, #101…); aturan keras (server, atomik); angka rilis; "Fase 2" (#98 bukan keputusan produk, tetapi lingkup fase proyek).
4. Tautan: `../INDEX.md`, `../catatan-diskusi.md`, kemungkinan `../prd/`. Rujukan "bagian N" dari banyak dokumen (judul bagian = penambat).
5. Nama kode: sedikit; menyebut tabel/log; `localStorage` pada #97 (**[USANG]**, #101). Daftar #57–#98 tidak berurutan.
6. Contoh teks UI dan angka (17.000, "Rp") dalam bagian alur; pesan error.
7. Risiko: bagian terpanjang; kalimat bersyarat berlapis; definisi Glosarium harus identik dengan istilah modul.

## 16. docs\spec\simulasi-satu-bulan.md (104 / 1482)
1. Simulasi satu bulan memakai angka ilustratif (Makan 30@20.000, Transport 20@15.000, Kopi 10@10.000, Tekor 50.000, Kos 1.200.000, Listrik 250.000); tabel log (Hari/Jenis/Asal/Tujuan/Nominal/Alasan); bagian 5 "Temuan" memakai O7–O14.
2. Istilah: sama dengan spec, plus label `Token:Makan`, `Tabungan:Dana Darurat`, `[penalangan Kantong Sisa]`.
3. O7–O14; Keputusan #…
4. Tautan: `specification.md`, `../architecture/03-flow-diagrams.md`, `../prd/99-open-questions-and-assumptions.md`.
5. Kemungkinan dipakai sebagai data uji (`DemoSeeder`/`StressSeeder` ada; belum dicek hubungannya).
6. **Seluruh isi adalah contoh data**: nama kebutuhan, kolom log, alasan → keputusan terjemahkan vs pertahankan. Label tabel log harus mengikuti istilah UI final.
7. Risiko: angka dan teks tersimpan di tabel (kolom lebar); label "[penalangan …]".

## 17. docs\architecture\README.md (21 / 144)
1. Indeks arsitektur. 2. Istilah: ADR, arsitektur.
3. ADR-001 (rujukan).
4. Tautan: `00-tech-stack-adr.md`, `01-architecture-overview.md`, `02-data-model.md`, `03-flow-diagrams.md`, `04-design-system.md`, `../prd/README.md`, `../spec/specification.md`.
5. **[USANG]** daftar "Tertunda: versi dan pustaka, alat uji, strategi cadangan, …".
6–7. Tidak ada.

## 18. docs\architecture\00-tech-stack-adr.md (54 / 713)
1. ADR-001 tech stack (Laravel, React, SQLite/…, Sanctum, hosting, PDF).
2. Istilah: ADR, tumpukan teknologi, hosting, cadangan.
3. ADR-001; #90, #94, #76/#174.
4. Tautan: `../development/codebase-map.md`; (header) `../catatan-diskusi.md`.
5. Nama kode: `account:create`, `.env`; **[USANG]** header "Sebagian diputuskan (tertunda: hosting detail, pustaka PDF)".
6. Tidak ada. 7. Kalimat "Perintah pembuatan akun harus didokumentasikan di codebase-map.md setelah ada kode" sudah terpenuhi → hapus/perbarui.

## 19. docs\architecture\01-architecture-overview.md (75 / 613)
1. Gambaran arsitektur: diagram Mermaid konteks, tabel modul ↔ komponen.
2. Istilah: modul, komponen, aliran.
3. #74/#75; ADR-001.
4. Tautan: `00-tech-stack-adr.md`.
5. **[USANG]** placeholder `<!-- FILL: belum diputuskan -->`, "(assumed, confirm)" cookie, baris "11 Laporan (ditunda)". Label simpul Mermaid Indonesia.
6. Label diagram — terjemahkan.
7. Risiko: Mermaid; label berspasi/tanda baca bisa memecah sintaks saat diganti.

## 20. docs\architecture\02-data-model.md (66 / 737)
1. Model data konseptual ER (Mermaid).
2. Entitas: PENGGUNA, KANTONG, KEBUTUHAN, KATEGORI, PECAHAN_TABUNGAN, JATAH_BULANAN, BUTIR_JATAH, LOG_PERPINDAHAN, TRANSAKSI, PERIODE, RINGKASAN_BULAN, NOTIFIKASI, KELOMPOK_NOTIFIKASI, JENIS_NOTIFIKASI; Tagihan Periode, Pinjaman Tabungan, Preferensi Notifikasi, Konfigurasi Pengguna.
3. #… (log append-only, salinan nama #52).
4. Tautan: `00-tech-stack-adr.md`, `../prd/`, `../spec/specification.md`.
5. **[USANG]** Hampir semua nama entitas tidak cocok dengan tabel nyata (lihat 0.4). Rekomendasi: tulis ulang dari migrasi saat dokumen diterjemahkan (satu sumber kebenaran: `pocket_logs`, `allotments`, …).
6. Tidak ada UI copy. 7. Risiko: ER Mermaid memakai nama kolom/entitas — rename harus konsisten dengan `02-glosarium.md`.

## 21. docs\architecture\03-flow-diagrams.md (104 / 869)
1. Diagram alur Mermaid (catat transaksi, tutup tekor, tutup bulan, jatah, …).
2. Istilah: status Berjalan/Lunas, penalangan, pinjaman, jatah.
3. Rujukan "bagian 8", "Keputusan …", O10, O11, O13 (**[USANG]**, sudah #68, #69, #72).
4. Tautan: `../spec/specification.md`, `../prd/99-open-questions-and-assumptions.md`.
5. Label simpul/status Indonesia.
6. Label alur ("Total jatah ≤ saldo Dompet Utama"). 7. Risiko Mermaid, panah/label dengan tanda baca.

## 22. docs\architecture\04-design-system.md (307 / 4181) — paling padat nama kode
1. Sistem desain: prinsip, token, tipografi, ikon, komponen, pola layar, dan log penambahan (§7+ berupa append log, bukan spesifikasi).
2. Istilah UI: lencana, baris, kartu, lembar (sheet), pemilih (picker), kapsul (chip), pelacak, tarik untuk muat ulang, keadaan kosong/galat, penahan keyboard, kepadatan.
3. #95, #96, #97, #101, #102, #117–#133, #137, #138, #140, #141, #143–#145, #147, #161, #166, #173 (semuanya di revision-log, bukan di spec); S1–S18 dari ui-compliance-checklist.
4. Tautan: `../frontend-reference/`, `docs/development/ui-compliance-checklist.md`, `input-ux-checklist.md`, `shortcut-checklist.md`, `frontend/src/styles/tokens.css`, `frontend/src/ui/` (**tidak ada**), `frontend/icon-source.svg`, `Shell.tsx`.
5. Nama kode (banyak; akan berubah/rename komponen): kelas CSS (`.btn .btn.soft .chip .row .trx .detail .hari .shell-main .nav .topbar .stagger .rpt-scroll .row-main .link-row .count-badge .alert-bar .float-add .ptr .bell-count .notif-day .notif-list .notif-item .tile-ic .notif-dot .back-link .chip-btn.removable .stack-actions .row-icons .round .page-in`), komponen (`Link Icon SelectField PickerSheet Switch TokenCalc EmptyState ErrorState PullToRefresh Shell Amt rpShort rp() Stepper DayGrid HourPicker DateField MonthStepper PresetChips FilterSheet TimezonePicker NoteChips TextField(prefix,maxAmount,fill,reveal) Segmented Sheet useKeyboardInset PageTitle AuthSkeleton StressSeeder tokPalet tone() originLabel() backTarget() SHOW_BACK_LINK`), token CSS (`--fs-* --fw-* --lh-* --ls-* --sp-1..7 --dens --r-* --z-* --dur-* --ease --bw-* --ring-w --touch-min --type-* --icon-* --size-* --tok-1..6 --good/--bad/--warn --grad --accent --hue/--chroma --kb --gap-* --pad-detail --chip-h --badge-size --alert-pad --row-icon --field-gap --stepper-btn --grid-cell --inline-gap --shortcut-* --fld-h --ctl-h --chart-h --deco-l/--deco-s --nav-h --tint-warm`), rute (`/notifikasi /pengaturan/notifikasi /?catat=1 /log/:id /laporan/:bagian /riwayat/:id /kebutuhan/:id /kantong/… /tabungan/:id /api /api/me`; query `?q ?type ?month ?need_id`), kolom `reason`, `reason_detail`, `need_id`, localStorage `kantong-authed` (ada di App.tsx), `kantong-appearance`, `kantong-theme` (blok #97 nonaktif), PWA `theme_color #4b4fd8` dan `background_color #f4f5fb` (cocok dengan tokens.css). Typo "ackTarget()". **[USANG]**: `frontend/src/ui/`, blok #97, tema gelap/otomatis (#101), "Bahasa antarmuka: Indonesia (assumed, confirm)".
6. **Copywriting UI banyak**: "Hitung token", "Jadikan pengingat", "Catat", "Coba lagi", "Reset filter", "Tersimpan", "Batalkan", "Bagikan", "Hari ini/Kemarin", "Lengkapi N pengaturan", "Unduh cadangan", "Catat gaji", "Catat pembayaran", "Jadikan kategori", "Lihat semua", "Lihat tabel rincian", "Mati / Di app / App + email", "Pinjaman bawaan", "Sisa n / Habis", "Rb/Jt", "Berikut/Sebelum", "Seharusnya · Pinjaman · Tersedia", "Gaji sudah masuk?", "waktunya tutup bulan". Kunci pertanyaan: apakah bahasa antarmuka berubah? (lihat Pertanyaan 1).
7. Risiko: campuran spesifikasi dan changelog; nama kelas CSS Inggris tercampur kata Indonesia (`.hari`, `.trx`); "Berikut/Sebelum" (kata ganti dalam pembanding); "Catat" (Record/Log/Add — dipakai sebagai kata kerja utama).

---

## 23. Usulan nama berkas Inggris
| Sekarang | Usulan |
|---|---|
| prd\README.md | tetap |
| prd\00-overview.md | tetap |
| prd\01-data-master.md | 01-master-data.md |
| prd\02-kantong-dan-log.md | 02-pockets-and-ledger.md |
| prd\03-jatah-token-bulanan.md | 03-monthly-token-allotment.md |
| prd\04-pencatatan-transaksi.md | 04-transaction-recording.md |
| prd\05-penutup-kekurangan-dan-pinjaman.md | 05-shortfall-coverage-and-loans.md |
| prd\06-kantong-sisa-dan-tabungan.md | 06-leftover-pocket-and-savings.md |
| prd\07-biaya-tetap.md | 07-fixed-costs.md |
| prd\08-tutup-bulan-dan-riwayat.md | 08-period-close-and-history.md |
| prd\09-notifikasi.md | 09-notifications.md |
| prd\10-akun-dan-pengaturan.md | 10-account-and-settings.md |
| prd\11-laporan.md | 11-reports.md |
| prd\99-open-questions-and-assumptions.md | tetap |
| spec\specification.md | tetap |
| spec\simulasi-satu-bulan.md | one-month-simulation.md |
| architecture\README.md, 00-tech-stack-adr, 01-architecture-overview, 02-data-model, 03-flow-diagrams, 04-design-system | tetap (sudah Inggris) |

Berkas luar yang ikut diperbarui tautannya: docs\INDEX.md, catatan-diskusi.md (jadi mis. `discussion-notes.md`), development\revision-log.md, roadmap.md, checklist.md, work-log.md, ui-compliance-checklist.md, input-ux-checklist.md, shortcut-checklist.md, AGENTS.md.

## 24. Glosarium gabungan (ID → usulan EN + konteks)
Selaraskan dengan docs\development\rombak-inggris\02-glosarium.md.
| ID | Usulan EN | Konteks / catatan |
|---|---|---|
| Kantong | Pocket | wadah uang; juga nama produk |
| Kantong Ajaib | (nama produk: keep / "Magic Pocket") | permainan kata Doraemon — keputusan |
| Dompet Utama | Main Wallet | `kind` utama→main |
| Kantong Token | Token Pocket | satu per kebutuhan |
| Kantong Tekor | Shortfall Pocket | menampung kekurangan |
| Kantong Sisa | Leftover Pocket | hasil hemat/kembalian |
| Tabungan | Savings | kantong tabungan |
| Pecahan | Savings bucket | sub-tabungan bertarget |
| Token | Token | satuan nilai kebutuhan; tetap "Token" |
| Jatah | Allotment | token per kebutuhan per periode |
| Butir jatah | Allotment item | |
| Draf / Disetujui | Draft / Approved | |
| Salin periode lalu | Copy previous period | |
| Kebutuhan | Need | master data pengeluaran |
| Kategori | Category | |
| Jenis Transaksi | Transaction type | |
| Masuk / Keluar / Pindah | Income / Expense / Transfer | `kind`/`type` |
| Kembalian | Change | uang kembali, bukan refund |
| Tekor | Shortfall | kekurangan; bukan "loss" |
| Token tambahan di luar jatah | Extra tokens (beyond allotment) | |
| Penutup kekurangan | Shortfall coverage | |
| Penalangan | Covering / bridging | Kantong Sisa menalangi |
| Pinjaman / Pinjaman bawaan | Loan / Default loan source | |
| Susulan | Backdated | entri terlambat |
| Koreksi / Dibatalkan | Reversal / Reversed | `reverses_id` |
| Log (perpindahan) | Ledger / Pocket log | append-only |
| Tutup Bulan | Close Period (feature: "Month-end close") | #71 bulan = periode |
| Periode | Period | mulai tanggal pengguna |
| Potret | Snapshot | ringkasan penutupan |
| Biaya Tetap | Fixed costs | |
| Tagihan | Bill | |
| Dana tagihan | Bill reserve | |
| Jatuh tempo | Due date | |
| Ambang | Threshold | |
| Gajian / Gaji | Payday / Salary | |
| Dana Darurat | Emergency Fund | seed contoh |
| Notifikasi / Kelompok / Jenis | Notification / Group / Type | |
| Mati / Di app / App + email | Off / In-app / In-app + email | kanal |
| Cadangan | Backup | |
| Pemilik uang | Money owner | persona |
| Arsip / Pulihkan | Archive / Restore | |
| Kebutuhan tetap / fleksibel | Fixed / Flexible need | |
| Langsung / lewat token | Direct / via token | `pay_method` |
| Ketuk | Tap | |
| H-3 / H-0 / H+1 | D-3 / D-0 / D+1 | |
| Rb / Jt / k | K / M (atau tetap) | tampilan angka — locale |
| Pengaturan ulang (kata sandi) | Password reset | homonim dengan Settings |
| Keputusan #n / Pertanyaan terbuka O# / R# | Decision #n / Open question O# / R# | ID dipertahankan |

## 25. Pertanyaan / keputusan
1. Bahasa antarmuka: apakah UI ikut berganti ke Inggris (design-system §5 menandai "Indonesia (assumed, confirm)"), atau i18n dua bahasa? Menentukan nasib semua copywriting di bagian 6.
2. Nama produk "Kantong Ajaib": pertahankan atau terjemahkan?
3. "Bulan" vs "Periode": satukan sebagai "Period" dan "Close Period"? (#71 menyatakan bulan = periode pengguna.)
4. Penomoran keputusan: mana sumber tunggal (spec #1–#98 vs revision-log #99+)? Urutkan ulang daftar #57–#98? Tambahkan #174 ke daftar #76?
5. Isi dokumen USANG (0.5): perbarui saat menerjemahkan, atau terjemahkan apa adanya lalu perbaiki terpisah? Rekomendasi: terjemahkan dulu, pindahkan perbaikan ke commit lain.
6. 02-data-model.md: tulis ulang dari migrasi (disarankan) atau terjemahkan entitas lama?
7. Bagian #97 (preferensi tampilan) di design-system dan spec: hapus, tandai "deferred (#101)", atau pertahankan?
8. design-system §7+ (append log): pertahankan sebagai log atau pindahkan ke revision-log?
9. Locale angka/uang: tampilan "17.000"/"Rp", singkatan k/rb/jt, simbol; kunci locale default?
10. Data seed (kategori Makan/Transport/…, Dompet Utama, Kantong Sisa, Dana Darurat): terjemahkan atau tidak; migrasi isi `reason` historis di `pocket_logs`.
11. Contoh pada simulasi-satu-bulan.md: terjemahkan label dan nama kebutuhan; apakah dipakai sebagai data uji?
12. Teks email/notifikasi: bahasa per pengguna atau satu bahasa?
13. Penanda `(assumed, confirm)`, `(resolved …)`, "Tidak berlaku — diputuskan …": terjemahkan atau pertahankan sebagai token pencarian?
14. Penambat "Spesifikasi bagian N": jangan ubah penomoran bagian; perlu pemeriksaan anchor Markdown (judul bagian berubah → anchor `#...` ikut berubah).
15. Rute frontend: ikuti usulan 02-glosarium (`/jatah→/allotment`, …) dengan redirect lama; dokumen yang menyebut rute (design-system, PRD 09/10) harus diperbarui; migrasi `perbarui_tautan_notifikasi_lama` perlu migrasi serupa.
16. Hapus rujukan `frontend/src/ui/` dan `_module.md` yang tidak ada.
