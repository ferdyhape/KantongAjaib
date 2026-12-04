# Audit G — Frontend inti (read-only)

Cakupan: `frontend\src\{ui.tsx, api.ts, Shell.tsx, SettingsPage.tsx, Skeletons.tsx, Toast.tsx, main.tsx, theme.ts, money.ts, nominal.ts, calcToken.ts, kantongGroups.ts}`, `index.html`, `vite.config.ts`, `pwa-assets.config.ts`, `package.json`, `tsconfig*.json`, `.oxlintrc.json`, `README.md`, `public\**`, `icon-source.svg`. Semua berkas dibaca penuh (ui.tsx dalam beberapa rentang). Nomor baris merujuk berkas sumber saat ini (± beberapa baris untuk ui.tsx karena tampilan CRLF; cari lewat nama simbol).

---

## 1. `src\api.ts` (397 baris) — klien HTTP + semua tipe

**Fungsi**: satu `request<T>()` (fetch, JSON, cookie sesi Sanctum, header `X-XSRF-TOKEN` untuk non-GET), kelas `ApiError`, dan ±70 fungsi pembungkus endpoint + tipe respons.

### 1.1 Identifier Indonesia / non-Inggris
| Identifier | Baris | Catatan |
|---|---|---|
| `loadingHold` (kunci sessionStorage + fungsi) | 78–90 | Inggris, tapi komentar Indonesia |
| `Need.is_tekor`, `NewNeed.is_tekor` | 17, 33 | field JSON "tekor" (shortfall) |
| `Need.type: 'tetap'\|'fleksibel'` | ~11 | enum Indonesia |
| `Need.pay_method: 'langsung'\|'token'` | ~12 | `langsung` Indonesia |
| `Need.freq_unit: 'hari'\|'minggu'\|'bulan'` | ~18 | enum Indonesia (juga `FreqBody`, `AllotmentItem`) |
| `Pocket.kind: 'utama'\|'token'\|'tekor'\|'sisa'\|'tabungan'` | ~35 | 4 dari 5 Indonesia |
| `Settings.kantong_sisa_threshold` | 6 | "kantong" = pocket, "sisa" = leftover |
| `AllotmentItem.kind: 'token'\|'tabungan'`; `Allotment.source: 'nol'\|'salin'\|'template'`; `status 'draft'\|'approved'` | allotment | `nol`,`salin`,`tabungan` Indonesia |
| `Txn.type: 'token'\|'masuk'\|'keluar'\|'pindah'` | ~Txn | `masuk/keluar/pindah` Indonesia |
| `NewTxn.type: 'token'\|'masuk'\|'keluar'` | | idem |
| `Txn.change`, `shortfall`, `paid` | | Inggris |
| `TxnHints = Record<'keluar'\|'masuk', …>` | | kunci JSON Indonesia |
| `ClosingSummary.kembalian`, `tekor_used` | | "kembalian"=change |
| `ClosingSummary.unpaid_token_bills[].catatan` | | field Indonesia |
| `ClosingSummary.penutupan.{sisa_dipindah, pecahan_utama, utama_terbawa}` | | blok+field Indonesia; `penutupan` juga nama field |
| `ClosingPreview.sisa_suggestion`, `utama`, `split_targets`, `utama_split` (body closePeriod) | | campuran |
| `ReportCell.jatah_tokens`, `jatah_amount`, `kembalian`, `tekor`, `susulan_count`, `susulan_amount` | | Indonesia (jatah=allotment, susulan=backdated) |
| `ReportCell.verdict: 'hemat'\|'boros'\|'seimbang'` | | enum Indonesia |
| `ReportSaldo.sisa`, `tabungan[].seharusnya/pinjaman/tersedia` | | Indonesia |
| `NotifMode = 'mati'\|'app'\|'email'` | | `mati`=off |
| `Report.basis: 'record'\|'event'` | | Inggris |
| `PocketLogRow.event/reason/reason_detail/flags/direction 'in'\|'out'` | | Inggris; nilai `event`, `reason`, `flags` bertipe `string` (nilai runtime tidak terlihat di sini → lihat audit backend) |
| Nama fungsi: `fetchSettings`, `saveSettings`, `fetchNeeds`, `createNeed`, `setNeedArchived`, `createSaving`, `updateSaving`, `withdrawSisa`, `fetchAllotment`, `fetchTxnNotes`, `fetchTxnHints`, `fetchClosing*`, `closePeriod`, `repayLoan`, `setBillDue` | | Inggris kecuali `Saving`/`Sisa`/`Txn` |
| Komentar Indonesia | 78–79, dll | ikut diterjemahkan |

### 1.2 Daftar lengkap endpoint (method + path)
Auth/akun
1. GET `/api/health` → `Health {status}`
2. GET `/api/me` → `User {id,name,email,can_backup}`
3. GET `/api/settings`; 4. PUT `/api/settings` (body = `Settings`)
5. POST `/api/logout` → `{status}`
6. GET `/sanctum/csrf-cookie` (dipanggil sebelum login/register/verify/resend/forgot/reset)
7. POST `/api/login` `{email,password}` → `User`
8. POST `/api/register` `{name,email,password,password_confirmation}` → `{status,email}`
9. POST `/api/verify-email` `{email,code}` → `User`
10. POST `/api/verify-email/resend` `{email}` → `{status}`
11. POST `/api/forgot-password` `{email}`
12. POST `/api/reset-password` `{token,email,password,password_confirmation}`

Master
13. GET `/api/categories` → `Category[] {id,name,kind,archived,locked}`
14. GET `/api/needs?today=YYYY-MM-DD` (tanggal lokal `sv-SE`) → `Need[]`
15. POST `/api/needs` (`NewNeed`)
16. POST `/api/needs/{id}/archive` | `/restore`
17. GET `/api/pockets` → `Pocket[]`
18. POST `/api/pockets` (`SavingInput`); 19. PUT `/api/pockets/{id}`
20. POST `/api/pockets/{id}/archive` | `/restore`
21. POST `/api/transfers` `{from_pocket_id,to_pocket_id,amount,note?,confirm_bill_reminder?}`
22. POST `/api/pockets/{id}/withdraw` `{category_id,amount,note?}`

Allotment (jatah)
23. GET `/api/allotments/current` → `AllotmentState {period,allotment,can_copy,previous_period,has_template,blocked_by,utama_balance}`
24. POST `/api/allotments` `{source}`
25. DELETE `/api/allotments/{id}`
26. POST `/api/allotments/{id}/items` (`AllotmentRow & Confirm`)
27. PUT `/api/allotments/{id}/items/{item}`
28. DELETE `/api/allotments/{id}/items/{item}`
29. POST `/api/allotments/{id}/approve` (`Confirm`)
30. POST `/api/allotments/{id}/template`

Transaksi/log/pinjaman
31. GET `/api/transactions` (tanpa param, `fetchTransactions`)
32. GET `/api/transactions?page=&type=&month=&q=&need_id=` → `TxnPage`
33. GET `/api/transactions/{id}`
34. GET `/api/log/{id}`; 35. GET `/api/pockets/{id}/logs`
36. GET `/api/log?page=&pocket_id=&kind=&event=&period=` → `LogPage`
37. GET `/api/transactions/notes` → `string[]`
38. GET `/api/transactions/hints` → `TxnHints`
39. POST `/api/transactions/preview` → `TxnPreview`
40. POST `/api/transactions`
41. POST `/api/transactions/{id}/reverse`
42. GET `/api/loans` → `Loans`; 43. POST `/api/loans/repay` `{pocket_id,amount,note?}`

Tagihan/periode/laporan/notifikasi
44. GET `/api/bills` → `Bills {period,bills[],fund}`
45. PUT `/api/bills/{needId}/due` `{due_on}`
46. GET `/api/period/close` → `ClosingPreview`; 47. POST `/api/period/close` `{accept_unpaid,utama_split[]}`
48. GET `/api/period/closings`; 49. GET `/api/period/closings/{id}`
50. GET `/api/reports?basis=&from=&to=&last=` → `Report`
51. GET `/api/notifications`; 52. POST `/api/notifications/{id}/read`; 53. POST `/api/notifications/read-all` → `{ok}`
54. GET `/api/notification-prefs`; 55. PUT `/api/notification-prefs`

Tidak di api.ts tapi dipakai SettingsPage: GET `/api/backup/sql`, `/api/backup/csv` (tautan unduh, SettingsPage ±176/±182).

**Catatan**: path sudah sebagian besar Inggris. Path Indonesia: **tidak ada** di api.ts. Rename path backend (mis. `allotments`) sudah Inggris; yang berubah adalah nilai/field JSON (lihat 1.1).

### 1.3 Tipe/interface (nama + field JSON)
`Health`, `User`, `Settings` (period_start_day, notification_email, kantong_sisa_threshold, timezone, default_send_hour, salary_day, salary_estimate), `Category`, `Need` (id, category_id, name, token_value, type, pay_method, due_day, is_tekor, estimate, archived, freq_times, freq_every, freq_unit, freq_used, uses_60d, last_used_on, tokens_left), `NewNeed`, `Pocket` (id, kind, name, balance, archived, target, is_default_loan), `SavingInput`, `Reminder` (fund, balance, after, bills[need_id,name,estimate,due_on]), `ApiError`, `AllotmentItem` (id, kind, need_id, pocket_id, name, category_name, token_value, tokens, amount, freq_*, inactive, reducible), `Allotment` (id, period, status, source, items, total), `AllotmentState`, `FreqBody`, `AllotmentRow`, `Confirm`, `Txn` (id,type,title,note,amount,paid,change,shortfall,occurred_on,backdated,reversed_at,need_id,tokens,category_id), `SourceRow`, `PlanRow`, `NewTxn` (… sources, confirm_bill_reminder), `TxnPreview` (title,value,paid,used_tokens,extra_tokens,change,shortfall,plan,uncovered,options,borrows,loan_total), `Loans`, `TxnPage`, `TxnFilter`, `PocketLogRow` (id,event,amount,reason,reason_detail,occurred_at,period,reference,flags,need_id,direction,transaction_id,reverses_id,from_pocket_id,to_pocket_id,from_name,to_name), `LogPage`, `LogFilter` (kind, event: string), `TxnHints`, `Bill`/`Bills`, `ClosingSummary`, `ClosingPreview`, `ClosingRow`, `ClosingDetail`, `ReportCell/ReportNeed/ReportTotal/ReportSaldo/ReportPeriod/Report`, `NotifMode`, `Notif` (id,type_key,title,body,link,amount,important,read_at,created_at), `NotifList`, `NotifType` (key,label,description,mode,custom_mode,important,send_hour,percent,has_percent), `NotifGroup`, `NotifTypePatch`.

### 1.4 Enum union Indonesia (semua)
- `type`: `tetap`, `fleksibel` (Need, NewNeed)
- `pay_method`: `langsung` (+ `token`)
- `freq_unit`: `hari`, `minggu`, `bulan`
- `Pocket.kind`: `utama`, `tekor`, `sisa`, `tabungan` (+ `token`)
- `AllotmentItem.kind`: `tabungan` (+ `token`)
- `Allotment.source`: `nol`, `salin` (+ `template`)
- `Txn.type`/`NewTxn.type`: `masuk`, `keluar`, `pindah` (+ `token`)
- `TxnHints` kunci: `keluar`, `masuk`
- `ReportCell.verdict`: `hemat`, `boros`, `seimbang`
- `NotifMode`: `mati` (+ `app`, `email`)
- `calcToken.ts` `CalcUnit` sama dengan freq_unit.
Nilai-nilai ini adalah **kontrak DB/API** (disimpan di DB, divalidasi backend) → rename wajib serempak dengan backend + migrasi data; label tampilan harus lewat i18n, bukan nilai enum.

### 1.5 Penanganan error / pesan server
- `request()` (95–101): bila `!res.ok` → parse JSON (gagal → `{}`), `throw new ApiError(status, data.message ?? \`Server menjawab ${status}\`, data.errors, data.reminder)`. **String UI**: `"Server menjawab {{status}}"` (interpolasi). Pesan `data.message` dan `data.errors` (Laravel validation, `Record<string,string[]>`) berasal dari **backend berbahasa Indonesia** → tampil apa adanya di UI (SettingsPage:`mutation.error.message`, `errors[name][0]`). Untuk i18n harus: (a) backend memakai kode/kunci terjemahan + `Accept-Language`/`X-Locale`, atau (b) klien memetakan kode. Keputusan dibutuhkan.
- `ApiError.reminder` (`Reminder`) dipakai alur `confirm_bill_reminder` (HTTP 409/422?; status tepat di backend).
- `res.json()` pada sukses: respons non-JSON/204 akan throw (tidak ada penanganan 204).
- Tidak ada penanganan 401 global (redirect/clear `me`) di api.ts; ditangani di App.tsx (di luar cakupan).
- Aksi dev `loadingHold`: param `?loading=2000|hold|off`, sessionStorage kunci `loadingHold`, hanya `import.meta.env.DEV`.
- `fetchNeeds` mengirim `today` dari `toLocaleDateString('sv-SE')` (trik ISO lokal; bukan locale Indonesia, aman untuk i18n).

---

## 2. `src\ui.tsx` (≈631 baris) — pustaka komponen form/lembar

**Fungsi**: kontrol form (kotak isian bergaya referensi), pemilih (sheet), stepper, picker tanggal/jam/zona waktu, Sheet, Group, Chip, empty/error state.

### 2.1 Ekspor + string/aria bawaan
| Ekspor | String tampilan / aria bawaan (kutipan) | Catatan i18n |
|---|---|---|
| `TextField` (prefix `Rp` = mode nominal) | aria group `"Pilihan nominal cepat"`; chip `"000"`, `"+1rb"`, `"+10rb"`, `"+100rb"` (dibangun dari `` `+${k}rb` ``), `"Hapus"`; hint ekspresi `` `= Rp ${groupRibu(raw)\|\|0}` ``; password: aria `"Sembunyikan kata sandi"`/`"Tampilkan kata sandi"`; search clear aria `"Hapus isi"`; `prefix === 'Rp'` hard-coded; regex singkatan `/^(\d+)\s*(k\|rb\|jt)$/i` | `rb`/`jt` = ribu/juta; interpolasi; prefix "Rp" sebagai sentinel perilaku (bukan sekadar teks) |
| `SelectField` (+ privat `PickerSheet`) | `"Tidak ada yang cocok."`, placeholder `"Cari"`, aria `` `Cari ${title}` `` (interpolasi), aria `"Tutup"` | `SEARCH_MIN_OPTIONS = 7`; filter `toLowerCase().includes` |
| `Segmented` | tanpa string bawaan; `name={label}` untuk radio (label dipakai sebagai nama grup → bentrok bila label sama; jadi bergantung teks terjemahan) | |
| `Switch` | tanpa | |
| `Sheet` | aria `"Tutup"` | |
| `Group` | tanpa (title/note dari pemanggil) | |
| `Amt` | tanpa; aria/title dari `rp()` | tergantung locale `rp` |
| `Chip` | tone `neutral\|accent\|warn\|bad` (Inggris) | |
| `PageTitle`, `EmptyState` | tanpa | ada dua komentar JSDoc bertumpuk salah tempat (EmptyState) |
| `Stepper` | aria `` `Kurangi ${label}` ``, `` `Tambah ${label}` `` (interpolasi); placeholder `"0"` | uji `inputs.test` mencari `/tambah/i` |
| `GridSheet`/`GridField` (privat) | aria `"Tutup"` | |
| `DayGrid` | tampilan `` `Tanggal ${value}` `` (interpolasi) | ordinal/format hari beda per bahasa ("Day 5") |
| `HourPicker` | format `` `${HH}.00` `` (titik, gaya Indonesia); `defaultLabel` dari pemanggil | EN biasanya `HH:00` / 12 jam |
| `DateField` | chip `"Hari ini"`, `"Kemarin"`; aria group `"Pilihan tanggal cepat"`; `type="date"` | |
| `MonthStepper` | aria `"Bulan sebelumnya"`, `"Bulan berikutnya"`; chip `"Bulan ini"`; fallback `'Semua'`; nama bulan `toLocaleDateString('id-ID', {month:'long',year:'numeric'})` | **locale hard-coded id-ID**; uji mencocokkan aria persis |
| `PresetChips` | tanpa | |
| `FilterSheet` | `"Filter"` (tombol & judul sheet), aria `` `${count} filter aktif` `` (**plural/interpolasi**), `"Terapkan"`, `"Hapus semua filter"` | uji mencari `'2 filter aktif'` |
| `TimezonePicker` | label zona `WIB/WITA/WIT` (peta `WIB_WITA_WIT`) dan nama IANA; `Intl.supportedValuesOf('timeZone')` | WIB/WITA/WIT khusus Indonesia; diurutkan di atas — pertimbangkan tetap/tidak untuk EN |
| `NoteChips` | aria `"Catatan sebelumnya"`; ambil 3 teratas | |
| `ErrorState` | default `"Gagal memuat"`, `"Periksa koneksi, lalu coba lagi."`, `"Memuat..."`, `"Coba lagi"` | |

Identifier Indonesia dalam ui.tsx: `groupRibu` (≈24), `WIB_WITA_WIT` (Inggris/singkatan), `todayLocal`, `shiftMonth`, `monthName`; komentar Indonesia di hampir semua blok, label "K1–K12", "S17" (kode komponen internal). Tidak ada nama komponen Indonesia.
Kopling: diimpor 28 berkas (semua halaman). Uji: `inputs.test.tsx` (4 uji; memakai teks Indonesia `"Jumlah"`, `"Pas"`, `"Bulan sebelumnya"`, `"Bulan berikutnya"`, `/tambah/i`, `'2 filter aktif'`, nilai `'5.000'`).
Risiko: (1) hard-code `id-ID` dan titik ribuan (`groupRibu` regex `.`) di komponen nominal; (2) parser `nominal.ts` mengasumsikan titik=ribuan, koma=desimal → saat locale EN (`1,250.50`) salah tafsir; (3) `PickerSheet` capture-Escape pada `window`; (4) `Segmented` `name={label}`; (5) kata `Rp` dipakai sebagai flag logika.

---

## 3. `src\Shell.tsx` (121 baris) — kerangka aplikasi
Fungsi: topbar, bottom nav 5 item (Beranda, Jatah, FAB, Kebutuhan, Pengaturan), tombol kembali (dinonaktifkan `SHOW_BACK_LINK = false`), polling notifikasi 60 dtk, buka CatatSheet via `/?catat=1|token`.

**Identifier Indonesia**: `CatatPreset`, `CatatSheet`, `openCatat`, `setCatat`, `catat` (state), param query `catat`, nilai `'token'`; fungsi `backTarget`, `originLabel` (Inggris/campur).
**Route Indonesia (hard-coded regex & string)** — 18–38, 28, 47–48 (±): `/kebutuhan`, `/tabungan`, `/laporan`, `/log`, `/riwayat`, `/riwayat-periode/:id[/saldo]`, `/tutup-bulan[/saldo]`, `/pengaturan`, `/pengaturan/notifikasi`, `/cari`, `/kantong`, `/kantong/token`, `/tagihan`, `/notifikasi`, `/jatah`, `/` ; navigasi `/cari`, `/notifikasi`, NavLink `/`, `/jatah`, `/kebutuhan`, `/pengaturan`; regex FAB `/^\/tabungan(\/|$)/`, `/^\/(kebutuhan|kantong\/token)(\/|$)/`.
**String tampilan**: `"Kantong Token"`, `"Tabungan"`, `"Laporan"`, `"Log perpindahan"`, `"Semua riwayat"`, `"Periode"`, `"Tutup Bulan"`, `"Riwayat periode"`, `"Pengaturan"`, `"Beranda"`, `"Jatah"`, `"Kebutuhan"`, `"Pengaturan notifikasi"`, `"Notifikasi"`, `"Cari"`, `"Kantong"` (label back, sebagian mati karena `SHOW_BACK_LINK=false` tapi tetap ada di bundel); `"Kantong Ajaib"` (merek, teks di DOM), `"K"` (logo), aria/title `"Cari"`, `"Notifikasi"`, `` `Notifikasi, ${unread} belum dibaca` `` (**interpolasi/plural**), `"Keluar"`, `"Navigasi utama"`, `"Catat transaksi"`; badge `9+`.
Storage: tidak ada. QueryKeys: `['notifications']`, `['me']`.
Kopling: `PullToRefresh`, `CatatSheet`, `Icon`, `Toast`, `api.fetchNotifications/logout`; uji `App.test.tsx` (di luar cakupan) kemungkinan mengklik nav berlabel Indonesia.
Risiko: daftar route hard-coded ganda (Shell regex + App routes + manifest shortcuts `/tagihan`, `/?catat=token` + link notifikasi dari server `Notif.link`) → rename route harus serempak, termasuk **tautan `link` yang tersimpan di DB notifikasi lama** (butuh redirect atau migrasi). Kode mati: `SHOW_BACK_LINK`.

---

## 4. `src\SettingsPage.tsx` (194 baris)
Fungsi: daftar pengaturan; tiap baris membuka Sheet editor; simpan via `PUT /api/settings`; tautan notifikasi, kebutuhan, unduh cadangan.
**Identifier Indonesia**: `rupiah`, `tanggal`, `jam`, `apa` (formatter, ±38–41), `groups` (Inggris), `unset`, `canBackup`; kunci Settings `kantong_sisa_threshold` (lihat api).
**String tampilan**:
- Judul grup: `"Periode dan zona waktu"`, `"Gaji"`, `"Pengiriman email"`, `"Jenis notifikasi"`, `"Data master"`, `"Cadangan"`.
- Label: `"Tanggal mulai periode"`, `"Zona waktu"`, `"Tanggal gajian"`, `"Perkiraan nominal gaji"`, `"Email tujuan notifikasi"`, `"Jam pengiriman bawaan"`, `"Ambang saran Kantong Sisa"`, `"Jenis dan saluran"`, `"Kebutuhan"`, `"Basis data penuh"`, `"Satu berkas per tabel"`.
- Hint panjang (6): "Hari pertama periode anggaranmu. Jatah tiap kebutuhan dihitung per periode, biasanya tanggal gajian. Berlaku mulai periode berikutnya." / "Menentukan kapan hari berganti dan jam kirim email…" / "Pada tanggal ini kamu diingatkan… Dompet Utama sesuai." / "Dipakai sebagai patokan… Tidak dicatat sebagai pemasukan." / "Alamat yang menerima pengingat dan ringkasan harian…" / "Jam kirim email jika…" / "Bila saldo Kantong Sisa melewati…" ; catatan grup: "Atur notifikasi mana yang tampil di app atau dikirim lewat email.", "Daftar kebutuhan yang kamu jatah tiap periode, misalnya listrik atau makan.", "Unduh salinan seluruh data. Simpan di tempat yang aman."
- Formatter (**interpolasi**): `` `Tanggal ${v}` ``, `` `Jam ${HH}:00` `` (di sini colon, berbeda dari HourPicker `.00` → **inkonsistensi**), `rp(v)`.
- Lain: `"Belum diatur"`, toast `meta.success: 'Pengaturan disimpan'`, `PageTitle "Pengaturan"` + `"Atur akun dan preferensi"`, onboarding `` `Lengkapi ${unset} pengaturan di bawah supaya jatah dan pengingat berjalan tepat.` `` (**plural/interpolasi**), `"Pakai jam bawaan"`, `"Pakai email akun"`, tombol `"Simpan"`/`"Menyimpan..."`.
- Istilah domain yang harus konsisten glosarium: Dompet Utama, Kantong Sisa, Jatah, Kebutuhan, Token.
Storage: tidak ada. QueryKeys: `['settings']`, `['me']` (`can_backup`).
Pesan server: `errors[field][0]` & `mutation.error.message` ditampilkan langsung.
Kopling: `ui`, `Skeletons.SettingsSkeleton`, `Icon`, `money.rp`, `api`; uji tidak langsung (App.test).
Risiko: `Form = Record<keyof Settings,string>` sehingga rename field `kantong_sisa_threshold` menyentuh `toForm`/`toSettings`/`groups`; tautan unduh `/api/backup/*` tidak melewati `request()`.

---

## 5. `src\Skeletons.tsx` (248 baris)
Fungsi: komponen kerangka pemuat. Ekspor: `SkHero`, `SkHead`, `SkRows`, `SkSection`, `SkTrx`, `SkDetail`, `SkBlock`, dan skeleton halaman.
**Identifier Indonesia**: `BerandaKantongSkeleton`, `KantongListSkeleton`, `TabunganSkeleton`, `JatahSkeleton`, `TagihanSkeleton`, `NotifSkeleton`, `TutupBulanSkeleton`, `LaporanSkeleton`, `KebutuhanSkeleton`, `PeriodeListSkeleton`, `KebutuhanDetailSkeleton`, `PocketDetailSkeleton`, `TransactionDetailSkeleton`, `PeriodeDetailSkeleton`, `TxnListSkeleton`, `AuthSkeleton`, `SettingsSkeleton`; kelas CSS `hari` (`section.hari`) & `ket` (`.trx .ket`), `day-head`; komentar Indonesia ("ungu", "TxnList").
**String**: `Root` default aria-label `"Memuat"`; `"Memuat kantong"`, `"Memuat kebutuhan"`, `"Memuat laporan"`, `"Memuat"` (AuthSkeleton). Semua aria-label status → i18n (6).
Kopling: 20 berkas; CSS di `index.css` (kelas `skel-*`, `hari`, `ket`). Rename kelas `hari`/`ket` perlu sinkron dengan CSS dan e2e (`e2e\*.mjs` — belum dibaca; di luar cakupan G).

---

## 6. `src\Toast.tsx` (50 baris)
Fungsi: `ToastProvider` + `useToast`; toast otomatis dari `mutation.meta.success`; umur 6000 ms; maksimal satu toast.
Identifier Indonesia: tidak ada. String: tanpa (teks dari pemanggil; 13 mutasi memakai `meta: { success: '…' }` di halaman lain → perlu diganti kunci i18n/`t()`; meta bertipe `string` sehingga i18n harus di-resolve saat render (simpan kunci, terjemahkan di toast) agar bahasa bisa ganti runtime).
Catatan: `role="status"` tanpa `aria-live` eksplisit (implisit polite); `key={toast.id}` = `Date.now()`; label aksi dipakai sebagai `key` (duplikat bila `extra.label===action.label`).

---

## 7. `src\main.tsx` (18 baris)
Entri: `QueryClient` default (tanpa opsi), `BrowserRouter`, `App`, `KeyboardMock` (DEV saja). Impor `./index.css`. **Tempat pemasangan i18n** (`import './i18n'` + `I18nextProvider`/suspense) dan `document.documentElement.lang`. Tidak ada registrasi SW eksplisit (otomatis oleh vite-plugin-pwa). Identifier Indonesia: tidak ada (`KeyboardMock`, `mockKeyboardEnabled`).

---

## 8. `src\theme.ts` (8 baris)
`palet` (`var(--cat-1..6)`), `tokPalet` (`var(--tok-1..6)`), `tone()` (CSS `--tone`, `--tint` via `color-mix`). Identifier Indonesia: **`palet`** (→ `palette`), **`tokPalet`** (→ `tokenPalette`); komentar Indonesia. Dipakai 13 berkas. Tidak ada string tampilan.

## 9. `src\money.ts` (22 baris) — asumsi locale
- `rp(v)`: `` `Rp ${n.toLocaleString('id-ID')}` `` → titik ribuan, **tanpa desimal pada format** (Number→locale; desimal akan muncul dengan koma jika ada pecahan, maksimum 3 digit default), simbol `Rp` + spasi biasa, nilai tidak valid → `Rp 0`.
- `periodLabel(key)`: `'YYYY-MM'` → `toLocaleDateString('id-ID',{month:'long',year:'numeric'})` ⇒ "Desember 2026" (nama bulan Indonesia dari ICU).
- `rpShort(v)`: singkatan `rb` / `jt` / `M` (miliar = **M**), satu desimal **koma** (`1,5 jt`), NBSP (`\u00a0`) setelah `Rp` dan sebelum satuan, tanda minus di depan `-Rp`. Ambang pembulatan 999.950→`1 jt`.
- Identifier: `rp` (singkatan Rupiah), `rpShort`, `periodLabel` (Inggris). Komentar Indonesia.
- Keputusan: mata uang tetap IDR di EN? Format EN seharusnya `Rp 1,250,000` (koma ribuan) dan `Rp 1.5M`/"1.5 mn"? Singkatan `rb/jt/M` perlu pemetaan per-locale (`K/M/B` untuk EN; `M` = miliar di ID tapi *million* di EN → **ambigu berbahaya**).
- Uji: `money.test.ts` (3 uji; hard-code `1,5 jt`, `rb`, `M`, NBSP) → ubah ke uji per-locale.
- Kopling: 23 berkas. Risiko: ICU Node/jsdom perlu data `id-ID` (Node full-icu; bawaan modern OK).

## 10. `src\nominal.ts` (53 baris) — parser nominal
- Asumsi: **titik = ribuan, koma = desimal** (`toNumber`: hapus `.`, `,`→`.`); sufiks `k`/`rb` ×1000, `jt` ×1.000.000; hapus `rp`; operator `+ - * /` plus `x`, `×`, `÷`, `:` (`:`→bagi); tempelan "Rp 1.250.000,00" → 1250000; `"1.5"` → 1 (titik desimal dianggap ribuan→ `15`? Uji menyatakan `parseNominal('1.5')` = **1**: karena trailing `.\d{1,2}` dibuang; perhatikan: `"1.5"` di EN = 1,5 → dibulatkan ke 1, konsisten secara kebetulan).
- Identifier: `NUM`, `EXPR`, `OP`, `toNumber`, `normalize`, `hasOperator`, `evalExpr`, `parseNominal` — `nominal`, `evalExpr`, `parseNominal` memakai kata Indonesia `nominal` (→ `amount`: `parseAmount`, `amount.ts`). Sufiks `rb`/`jt` hard-code; `x`/`:` operator.
- Tidak ada string tampilan. Uji: `nominal.test.ts` (6 ekspektasi, input id-ID).
- Risiko: bila UI EN memakai koma ribuan/titik desimal, perlu parser berparameter locale (kini dipanggil dari `ui.tsx` `onPaste`/`onChange` tanpa locale). Pilihan aman: tetap terima kedua format dengan heuristik atau fix per-locale yang dipilih pengguna.

## 11. `src\calcToken.ts` (11 baris)
`CalcUnit = 'hari'|'minggu'|'bulan'`; `daysInPeriod(period)`; `tokensFor(kali, setiap, unit, days)` — **parameter Indonesia `kali` (times), `setiap` (every)**; nama berkas `calcToken` (Inggris-campur "token"). Tanpa string. Uji `calcToken.test.ts` (1 uji, memanggil `'hari'`, `'minggu'`, `'bulan'`). Dipakai `TokenCalc.tsx`. Berpasangan dengan `freq_times/freq_every/freq_unit` di API.

## 12. `src\kantongGroups.ts` (7 baris)
Objek `groups` kunci `utama`, `token`, `sisa`, `tekor` (= Pocket.kind), `title`/`note`. Nama berkas **Indonesia** (`kantongGroups` → `pocketGroups`), kunci enum Indonesia. **String tampilan**: "Dompet Utama", "Tempat gaji masuk. Jatah token dipindahkan dari sini.", "Kantong Token", "Satu kantong per kebutuhan, berisi token × nilainya.", "Kantong Sisa", "Menampung kembalian dan sisa akhir bulan. Bisa ditarik.", "Kantong Tekor", "Anggaran khusus untuk menutup token yang kurang." Ikon: wallet/tag/coin/alert. Diimpor `Beranda`, `KantongPage`, `PeriodeSummary`. Tidak punya `tabungan` (ditangani halaman lain). Kunci ikon harus pindah ke i18n (title/note jadi kunci).

---

## 13. `index.html` (19 baris)
`<html lang="id">` (statis → set dinamis oleh i18n), `meta theme-color #4b4fd8`, `apple-mobile-web-app-title "Kantong Ajaib"`, `<title>Kantong Ajaib</title>`, ikon favicon.ico/svg/apple-touch. Tidak ada `<meta name="description">`. Judul halaman dinamis diatur di tempat lain (checkpoint 076). Merek "Kantong Ajaib" muncul di: index.html (2×), Shell, manifest (name & short_name) — keputusan nama merek EN.

## 14. PWA (`vite.config.ts` 52 baris + `pwa-assets.config.ts` 12 baris + `public\**`)
**Manifest** (di vite.config.ts, dibangkitkan jadi `manifest.webmanifest`): `name`/`short_name` `"Kantong Ajaib"`, `description` `"Gaji dibagi jadi token per kebutuhan."`, `lang: 'id'`, `display: standalone`, `orientation: portrait`, `start_url: '/'`, `scope: '/'`, `theme_color #4b4fd8`, `background_color #f4f5fb`; ikon 64/192/512 + maskable 512; **shortcuts**: `"Catat token"` (short_name sama, description `"Catat pemakaian token"`, url `/?catat=token`) dan `"Tagihan"` (url `/tagihan`). Manifest hanya satu bahasa & statis → i18n manifest tidak bisa runtime; opsi: satu manifest EN default dengan `lang:'en'`, atau manifest per-locale diganti dinamis (kompleks). Keputusan.
**Service worker**: `registerType: 'autoUpdate'` (Workbox generateSW; `injectRegister` default `'auto'` → skrip registrasi disuntik saat build; **tidak ada `registerSW` di src**; tidak ada UI "versi baru tersedia"; update otomatis & reload saat SW baru aktif). `workbox.globPatterns ['**/*.{js,css,html,svg,png,ico,woff2}']` (precache), `navigateFallback '/index.html'`, denylist `^/api/` dan `^/sanctum/`, `cleanupOutdatedCaches: true`. Tidak ada runtime caching (online-first). Versi cache = revision hash Workbox otomatis (tanpa versi manual). **Risiko**: file `src\i18n` JSON locale yang dimuat dinamis (`import()` / backend) harus masuk glob (`json` tidak ada di `globPatterns`!) bila di-fetch dari `/locales/*.json` publik → tidak ter-precache. Bila di-bundel via import Vite, aman (jadi js chunk). Rute `/backup/*` dilewatkan denylist `^/api/` benar. Pengguna lama dengan SW lama akan mengoper bundel Indonesia sampai SW baru aktif; rename route tanpa redirect memecahkan shortcut terpasang (`/tagihan`) di perangkat yang telah menginstal PWA.
**Dev proxy**: `/api` & `/sanctum` → `BACKEND_URL` atau `http://127.0.0.1:8000`. **Test**: vitest jsdom, `setupFiles ./src/test-setup.ts`, `globals`.
**pwa-assets.config.ts**: preset `minimal2023Preset`, padding 0 (transparent/maskable/apple), sumber `icon-source.svg`; komentar Indonesia "Ikon PWA dibuat dari icon-source.svg: npm run icons". **`npm run icons` TIDAK ADA di `package.json`** (skrip hilang → dokumentasi usang).
**public\**: `apple-touch-icon-180x180.png` (3,6 KB), `favicon.ico`, `maskable-icon-512x512.png`, `pwa-192x192.png`, `pwa-512x512.png`, `pwa-64x64.png` (gambar); `favicon.svg` (teks: hanya path SVG, rx=112, gradien #6a6df0→#3f43c9, glif "K" putih; tanpa teks/`<title>`); **`icons.svg`** (5 KB, sprite bluesky/discord/documentation/github/social/x; sisa template Vite, kemungkinan **tidak dipakai** — saya tidak menemukan referensi pada berkas yang dibaca; verifikasi di audit lain). `icon-source.svg`: gradien + glif K, tanpa teks. Tidak ada `robots.txt`, `manifest` statis, atau `sw.js` di public (SW dibangkitkan build).

## 15. `package.json`, `tsconfig*`, `.oxlintrc.json`, `README.md`
- `package.json`: `"name": "frontend"`, `version 0.0.0`, skrip `dev`, `build` (`tsc -b && vite build`), `lint` (oxlint), `test` (vitest run), `preview`; deps: `@fontsource/poppins`, `@tanstack/react-query`, `chart.js`, `react`, `react-chartjs-2`, `react-dom`, `react-router-dom`. **Belum ada `i18next`/`react-i18next`/`i18next-browser-languagedetector`** → tambah. Versi tidak lazim (react ^19.3.1, vite ^8.4, typescript ~7.0.2, vitest ^5) — periksa kompatibilitas i18next terbaru. `@playwright/test` ada (devDep) tetapi `e2e\*.mjs` tidak dijalankan lewat skrip. Tidak ada skrip `icons`.
- `tsconfig.app.json`: target es2023, `include: ["src"]`, `erasableSyntaxOnly`, `verbatimModuleSyntax`; `resolveJsonModule` **tidak** disetel (diperlukan jika JSON locale diimpor: tambah `"resolveJsonModule": true`). `tsconfig.node.json`: untuk `vite.config.ts` & `pwa-assets.config.ts`. `tsconfig.json`: referensi saja. Tanpa teks Indonesia.
- `.oxlintrc.json`: 2 aturan (rules-of-hooks, only-export-components warn); tidak ada aturan i18n (mis. no-literal-string) — pertimbangkan lint "no hard-coded strings" atau skrip pemeriksa kunci.
- `README.md` (23 baris): **template bawaan Vite** (Inggris), tidak menjelaskan proyek → ganti dokumentasi EN nyata. Tanpa teks Indonesia.
- Berkas lain ditemukan: `vite.log` (470 baris, log tak terlacak? tidak di-ignore selain `*.log` ya di-ignore), `e2e\` (btn-audit, row-lines, ui-audit; di luar cakupan), `.gitignore`.

## 16. Penyimpanan klien (seluruh `src`, ditemukan lewat pembacaan + penelusuran)
| Kunci | Jenis | Lokasi | Isi |
|---|---|---|---|
| cookie `XSRF-TOKEN` | cookie | api.ts:75 | CSRF Sanctum (Laravel) |
| cookie sesi Laravel | cookie | server | sesi |
| `loadingHold` | sessionStorage | api.ts:84–85 | hanya DEV |
| `kantong-authed` | localStorage | App.tsx:47–51 (`AUTH_HINT`) | hint "pernah login" `'1'` untuk memilih skeleton; nama merek Indonesia → `pocket-authed`/`app-authed` (pengguna lama kehilangan hint sekali; aman) |
| `late-bills-hidden` | sessionStorage | Beranda.tsx:34,61 | `'1'` |
| `kb-mock` | sessionStorage | KeyboardMock.tsx | DEV |
| (baru) kunci bahasa i18next (`i18nextLng`) | localStorage | belum ada | perlu keputusan: simpan di klien, di `User/Settings` backend, atau keduanya |
Tidak ada IndexedDB, Cache Storage manual (hanya Workbox).

## 17. Kopling & uji ringkas
- `api.ts` diimpor 31 berkas; `ui.tsx` 28; `money.ts` 23; `Skeletons` 20; `theme` 13; `Toast` 4; `kantongGroups` 3; `nominal` (ui + uji); `calcToken` (TokenCalc + uji).
- Uji terkait (semua berisi string/format Indonesia): `money.test.ts` (3), `nominal.test.ts` (6 ekspektasi), `calcToken.test.ts` (1), `inputs.test.tsx` (4), `App.test.tsx` (339 baris, di luar cakupan G tapi pasti ikut berubah), `test-setup.ts` (hanya jest-dom). Perlu setup uji i18n (init i18next sinkron dengan locale `en` agar kueri `getByRole` stabil) di `test-setup.ts`.

## 18. Risiko / keanehan (urut penting)
1. **Enum & field JSON Indonesia adalah kontrak backend + DB** (`tetap/fleksibel`, `langsung`, `utama/tekor/sisa/tabungan`, `nol/salin`, `masuk/keluar/pindah`, `hemat/boros/seimbang`, `mati`, `catatan`, `penutupan.*`, `kembalian`, `jatah_*`, `susulan_*`, `seharusnya/pinjaman/tersedia`): rename wajib atomik FE+BE+migrasi data+tes; label tampilan terpisah ke i18n.
2. **Pesan error server berbahasa Indonesia ditampilkan mentah** (`ApiError.message`, `errors[]`) → i18n tidak lengkap kecuali backend dilokalkan/berkode.
3. **Locale hard-coded `id-ID`** di `money.ts` (3×) dan `ui.tsx` (`monthName`), `rpShort` singkatan `rb/jt/M` (M=miliar → ambigu dengan "M" million di EN), parser `nominal.ts` mengikat titik/koma ke Indonesia, `groupRibu` regex titik, `HourPicker` `HH.00` vs SettingsPage `HH:00` (inkonsisten), `WIB/WITA/WIT`.
4. **Route Indonesia tersebar & tertanam di data persisten**: Shell regex, manifest shortcuts, `Notif.link` di DB, tautan terpasang di perangkat → butuh redirect lama→baru.
5. **PWA**: SW `autoUpdate` tanpa UI, manifest statis satu bahasa, `globPatterns` tak mencakup `json`; `npm run icons` rujukan mati; README template.
6. Kode mati: `SHOW_BACK_LINK=false` (+ semua label back di `backTarget/originLabel` tetap di bundel), `public\icons.svg` tampak tak terpakai, `fetchTransactions` (tanpa filter) kemungkinan dipakai sisa, JSDoc `EmptyState` bertumpuk dengan `PageTitle`.
7. `Segmented` memakai `label` sebagai atribut `name` radio; terjemahan yang sama antar grup akan bentrok.
8. `request()` tidak menangani 204/non-JSON dan 401 global.
9. Toast `meta.success` menyimpan string literal (13 tempat) → harus diubah menjadi kunci i18n agar mengikuti bahasa aktif.
10. Interpolasi/plural yang ditemukan (di cakupan ini): `Server menjawab {{status}}`, `Notifikasi, {{count}} belum dibaca`, `{{count}} filter aktif`, `Lengkapi {{count}} pengaturan…`, `Tanggal {{n}}`, `Jam {{hh}}:00`, `+{{k}}rb`, `Kurangi/Tambah {{label}}`, `Cari {{title}}`, `= Rp {{amount}}`; nama bulan via Intl (ikut locale).

## 19. Ringkasan angka
- Berkas dibaca penuh: 12 sumber + 11 konfigurasi/doc + 8 public + 5 uji kecil + storage/importer scan.
- Endpoint: **55** (+2 unduhan backup, +1 `sanctum/csrf-cookie` termasuk dalam hitungan).
- Tipe/interface ekspor di api.ts: **±45**; fungsi ekspor ±70.
- Enum union Indonesia: **9 kelompok** (~24 nilai Indonesia).
- Field JSON Indonesia (non-enum): ≥ **14** (`kembalian`, `tekor_used`, `is_tekor`, `catatan`, `penutupan`, `sisa_dipindah`, `pecahan_utama`, `utama_terbawa`, `jatah_tokens`, `jatah_amount`, `susulan_count`, `susulan_amount`, `seharusnya`, `pinjaman`, `tersedia`, `kantong_sisa_threshold`, `sisa_suggestion`, `utama_split`, `kind:'utama'`…).
- String tampilan unik dalam cakupan: ≈ **120** (SettingsPage ±45, Shell ±30, ui.tsx ±28, Skeletons 6, kantongGroups 8, manifest 4).
- String interpolasi/plural: **10** pola.
- Identifier nama berkas/simbol Indonesia: `kantongGroups.ts`, `nominal.ts`, `palet`, `tokPalet`, `groupRibu`, `rupiah/tanggal/jam/apa`, `kali/setiap`, `catat*`, 15+ nama Skeleton, `hari/ket` (CSS).
- Kunci storage: **5** aktif (+1 baru).

## 20. Pertanyaan / keputusan untuk pemilik
1. Rename enum & field JSON Indonesia (butir 1.4) sekarang bersamaan dengan backend + migrasi data, atau pertahankan kode lama dan hanya terjemahkan label? (Rekomendasi: rename + migrasi, terjemahan lewat kunci.)
2. Pesan error backend: kirim kode kunci + parameter (klien menerjemahkan) atau backend yang melokalkan via `Accept-Language`? Dan di mana bahasa pengguna disimpan (localStorage, `users.locale`/`settings.locale`, keduanya)?
3. Mata uang & format di EN: tetap IDR (`Rp 1,250,000`) atau tetap titik ribuan? Singkatan `rb/jt/M` → EN `K/M/B`? Parser `nominal.ts` ikut locale atau menerima keduanya?
4. Route diganti ke Inggris (`/tagihan`→`/bills`, dst): apakah redirect dari URL lama dipertahankan (shortcut PWA terpasang, `Notif.link` lama di DB)? Berapa lama?
5. Nama merek "Kantong Ajaib" tetap atau diterjemahkan ("Magic Pocket")? Manifest/`index.html` satu bahasa atau dua?
6. Glosarium istilah domain (Token, Jatah=Allotment, Dompet Utama=Main Wallet, Kantong Sisa/Tekor=Leftover/Shortfall Pocket, Tutup Bulan=Close Period, Susulan=Backdated, Kembalian=Change) — setujui sebelum menerjemahkan.
7. Tempat berkas locale: dibundel (import JSON, aman untuk SW) atau di-fetch dari `public\locales` (perlu `json` di `globPatterns`)?
8. Hapus kode mati (`SHOW_BACK_LINK`, `public\icons.svg`, README template, skrip `icons`)? Tambahkan lint/pemeriksa kunci i18n?
