# 01 — Temuan Pemindaian Kode (diaudit per berkas)

**Metode:** 11 audit terpisah, tiap berkas dibaca penuh dari baris 1 sampai akhir (bukan pencarian pola). Laporan rinci per berkas, lengkap dengan nomor baris, ada di folder [audit/](audit/). Dokumen ini adalah ringkasannya. **Cabang:** `main` @ `5e37f83`. Baseline uji: backend 65 lulus (595 asersi), frontend 27 lulus.

**Cakupan:** 250 berkas terlacak git. Yang dibaca penuh: seluruh kode backend (app, database, tests, config, routes, resources), seluruh frontend (src, e2e, config, public), CSS, deploy/infra/berkas akar, dan seluruh dokumen. Tidak dibaca isinya: `package-lock.json`, gambar, ikon.

| Laporan | Cakupan |
| --- | --- |
| [A-controllers](audit/A-controllers.md) | `backend/app/Http/**` |
| [B-services](audit/B-services.md) | Services, Models, Mail, Console, Providers, routes, config, resources |
| [C-database](audit/C-database.md) | Migrasi, seeder, factory, kamus skema, trigger |
| [D-tests](audit/D-tests.md) | Seluruh uji backend/frontend/e2e, peta cakupan, strategi |
| [E-frontend-1](audit/E-frontend-1.md), [F-frontend-2](audit/F-frontend-2.md), [G-frontend-core](audit/G-frontend-core.md) | Seluruh `frontend/src` + config + PWA |
| [H-css](audit/H-css.md) | `index.css`, `tokens.css` |
| [I-infra](audit/I-infra.md) | deploy, CI, berkas akar, riwayat git, kesiapan portfolio |
| [J-docs-prd-spec-arch](audit/J-docs-prd-spec-arch.md), [K-docs-development](audit/K-docs-development.md) | Seluruh dokumen |

## Koreksi atas pemindaian awal
- `index.css` ternyata **2.164 baris** (bukan 1.888).
- Kelas CSS Indonesia hanya: `.hari` (~35 pemakaian), `.ket`, `.ket-title`, `.jml`, `.masuk`, `.arsip`. Tidak ada custom property/keyframes/id Indonesia. ~90 komentar CSS Indonesia.
- `docs/private/` dan `frontend/vite.log` **sudah di-ignore** dan tidak pernah di-commit. Tidak ada rahasia sungguhan di berkas maupun riwayat.
- Daftar enum saya sebelumnya **tidak lengkap**. Daftar lengkap ada di bagian A3.

## A. Backend

**Kesimpulan:** nama kelas/method/tabel/kolom dan URL API sudah Inggris. Yang Indonesia: **nilai yang tersimpan**, **teks ke pengguna**, **kunci JSON campuran**, komentar.

### A1. Kelas dan berkas
`Mail/KodeVerifikasi` (properti `kode`), `Services/VerifikasiEmail`, `Services/AkunDefaults`, `Seeders/AkunNormalSeeder` (dipanggil deploy.yml), migrasi `perbarui_tautan_notifikasi_lama` (satu-satunya migrasi berbahasa Indonesia; `down()` kosong). Helper uji `daftar()`, `kodeTerkirim()`, `tagihan()`, `jatahSiap()`.

### A2. Kolom dan kunci API campuran
- Kolom: `user_settings.kantong_sisa_threshold`, `needs.is_tekor`. Tabel semuanya Inggris.
- Kunci JSON API campuran: `utama_balance`, `from_utama`, `utama_split`, `kantong_sisa_threshold`, `is_tekor`, `jatah_tokens`, `tekor_used`, `kembalian`.

### A3. Nilai tersimpan (tidak ada ENUM/CHECK di DB; semuanya varchar, jadi cukup UPDATE)
| Sumber | Nilai |
| --- | --- |
| `pockets.kind` | utama, token, tekor, sisa, tabungan |
| `transactions.type`, `categories.kind` | token, keluar, masuk, pindah |
| `categories.system_key` | gaji, saldo_awal, nabung, other. **Tujuh kategori seed tidak punya `system_key`**, jadi tidak bisa dipetakan ke terjemahan |
| `needs.type` / `pay_method` / `threshold_unit` | tetap, fleksibel / langsung, token / token, rupiah |
| `allotments.source` | nol, salin, template |
| `needs.freq_unit` | hari, minggu, bulan |
| `pocket_logs.event` | saldo_awal, pindah, kembalian, keluar, jatah, tutup_kekurangan, pembalik (+ lainnya; daftar penuh di audit B) |
| `pocket_logs.flags` (JSON) | saran = diterima/dipilih_sendiri, talangan, bukan_dari_jatah, token_tambahan, pinjaman, minus, susulan, tanggal_asli, reminder_tagihan |
| Notifikasi | `type_key` (token_habis, jatuh_tempo, …12 tipe), grup `biaya_tetap` (5 grup), mode mati/app/email. Key dipakai oleh `prefs`, `type_key`, `dedupe_key`, FK `group_key` |
| Laporan | verdict hemat/boros/pas |
| Potret `period_closings.summary` (JSON) | kembalian, penutupan.pecahan_utama, tekor_used, utama_split, unpaid_token_bills[].catatan, accept_unpaid |

### A4. Teks Indonesia yang tersimpan sebagai data
`pocket_logs.reason` (13 literal), nama kantong bawaan, nama kategori seed, `transactions.title`, `notifications.title/body/link`, label/deskripsi 5 grup + 12 tipe notifikasi (di-seed di migrasi), `catatan` di potret, nama salinan di `allotment_items`. **Notifikasi tersimpan sebagai kalimat jadi.**

### A5. Teks yang dirakit server
~55 pesan validasi/error ke pengguna di controller, ditambah pesan di Services dan CSV (label dan nama berkas tutup bulan). Format `Rp` ditulis langsung di 5 tempat. Tidak ada `lang/`, tidak ada kolom `locale`.

### A6. Rute SPA tertanam di backend
`/atur-ulang` di `AppServiceProvider` (tautan reset sandi dalam email), `link` notifikasi di `NotificationEngine`. **Email reset yang sudah terkirim memuat URL Indonesia.**

### A7. Temuan lain di backend (bukan bahasa, perlu keputusan)
- Kemungkinan **bug**: urutan prioritas `NotificationEngine::config` tidak sesuai komentarnya.
- `NotificationMailer` memakai `app.url`, bukan `frontend_url`.
- `BackupController` mengekspor data **semua** pengguna; tabel OTP belum masuk daftar `SKIP`.
- Trigger append-only `pocket_logs` ada dua dialek (SQLite, MySQL). ALTER pada SQLite menghapus trigger secara diam-diam.

## B. Frontend (≈386 string tampilan; 71 butuh interpolasi/plural; 40 dirakit dari potongan)
- **Komponen/berkas Indonesia:** Beranda, CatatSheet, JatahPage, KantongPage, KebutuhanPage/DetailPage, LaporanPage, NotifikasiPage/PrefsPage, PeriodeSummary, Riwayat, RiwayatPage, RiwayatPeriodePage, TabunganPage, TagihanPage, TutupBulanPage, `kantongGroups.ts`, `nominal.ts`, `CatatPreset`.
- **Enum Indonesia adalah juga bagian URL**: `/kantong/utama`, `/laporan/tren`, `?event=pindah`, `?bayar`, `?pindah`, `?tarik`, `?kembalikan`, `?catat`, `/api/period/closings/:id/csv`.
- **Kalimat dirakit dengan konkatenasi** (`dueNote`, perbandingan periode, `aria-label` pengaturan notifikasi, teks Bagikan, hasil kalkulator, `FreqInfo` → `CatatSheet`). Tidak bisa diterjemahkan per potongan.
- **Locale `id-ID` ditulis langsung di 7+ tempat** (`money.ts`, `ui.tsx` `monthName`, parser `nominal.ts`, `dayLabel` duplikat di ~6 berkas). `LaporanPage.short()` memotong 3 huruf nama bulan. Singkatan `rb/jt/M` ambigu di Inggris (`M` = miliar).
- **Kantong dan kebutuhan dicocokkan lewat nama** (`p.name === need.name`): menerjemahkan nama akan merusaknya.
- **`TransactionDetailPage` baris 80 menampilkan `t.type` mentah** ke pengguna (`keluar/masuk/…`). Bug tampilan yang ada sekarang.
- Route Indonesia tertanam di Shell, manifest shortcut PWA, dan `Notif.link` di DB.
- **PWA:** manifest statis satu bahasa (`lang:'id'`), `globPatterns` tidak mencakup `json`, skrip `npm run icons` tidak ada, README masih template.
- `ApiError.message` dari server tampil apa adanya, jadi i18n tidak lengkap tanpa kode error di backend.

## C. CSS
Hampir seluruhnya sudah Inggris (lihat koreksi). Risiko layout teks Inggris: nav 5 tab, `.detail dt` nowrap, tabel `.rpt`, FAB berlabel, chip. Kelas yatim (`.grid-kantong`, `.kantong`, `.contoh`, `.tile(s)`, `.link-list`, `.form-grid`) boleh dibersihkan.

## D. Pengujian
Ringkasan; rincian dan strategi di [09-strategi-pengujian.md](09-strategi-pengujian.md).
- Hampir semua uji memegang nilai Indonesia (enum, nama seed, teks pesan, teks UI). **Semuanya pecah** saat rename.
- **Tidak ada:** golden/uji kontrak API, uji invarian saldo/ledger, uji migrasi data, uji rollback, uji trigger MySQL, `tests/Unit`, factory model domain, uji format tanggal/angka per locale.
- Cakupan frontend tipis; tanpa uji: `AuthPages` (OTP/reset), mayoritas `JatahPage`, `SettingsPage`, `LaporanPage`, `CatatSheet` (selain tekor), `TabunganPage`, `TagihanPage`.
- `e2e/*.mjs` hanya skrip audit manual tanpa asersi.

## E. Dokumen (≈245 KB)
- Penomoran keputusan terbelah: spesifikasi memuat #1–#98 (urutan #57–#98 acak), #99 dst. di `revision-log.md`. `revision-log` punya urutan kacau, #122/#123 tidak ada, #163 sebelum #162, teks rusak di #108, #128, #130, #144, #164 (**perbaiki sebelum diterjemahkan**).
- Konten usang: #76 diganti #174, "tiga rilis" sudah empat, placeholder `FILL`, blok #97 sudah dihapus #101; `02-data-model.md` memakai nama entitas yang tidak ada di kode; `04-design-system.md` merujuk `frontend/src/ui/` yang tidak ada.
- **Aturan G27/O5 di `ui-compliance-checklist.md` mewajibkan antarmuka Indonesia**: harus diganti aturan i18n.
- Tabel route P01–P25 dan label UI di tiga checklist harus ikut diperbarui bersama kode.
- Rename dokumen memutus tautan relatif, rujukan "Spesifikasi bagian N", dan rujukan dari 8 berkas luar.
- `catatan-diskusi.md` (arsip) punya #13 salah tempat; `work-log.md` bisa diarsipkan.

## F. Infra dan portfolio
Rincian di [07-kesiapan-portfolio.md](07-kesiapan-portfolio.md). Intinya: tidak ada rahasia; **metadata commit memuat 3 email pribadi**; 6 gambar rujukan pihak ketiga terlacak; domain/user server/path panel tertanam di skrip deploy; tidak ada LICENSE dan README akar; `AGENTS.md` sec. 1 usang. `server-setup.sh` tidak menimpa `.env` yang sudah ada, jadi locale harus diubah manual di server.
