# Audit F-frontend-2 (read-only) — 16 berkas `frontend/src`

Semua berkas dibaca penuh (baris 1–akhir). Tidak ada kode diubah. Penyingkatan: **[I]** = butuh interpolasi/plural/format i18n; **[T]** = tanggal/angka diformat locale `id-ID` (hardcoded); `rp()` = format Rupiah dari `./money`.

Catatan lintas berkas (berlaku untuk semua):
- Semua format tanggal memakai `'id-ID'` hardcoded (`toLocaleDateString/TimeString`) → harus mengikuti bahasa aktif i18n (`i18n.language` → `en-US`/`id-ID`). `'sv-SE'` dipakai sebagai trik ISO `YYYY-MM-DD` (bukan tampilan; biarkan, atau ganti util tanggal).
- Rute SPA (dari `App.tsx` baris 93–117) yang disentuh: `/tabungan`, `/tabungan/:id`, `/riwayat`, `/riwayat/:id`, `/riwayat-periode`, `/riwayat-periode/:id`, `/riwayat-periode/:id/saldo`, `/tagihan`, `/tutup-bulan`, `/tutup-bulan/saldo`, `/cari`, `/notifikasi`, `/pengaturan/notifikasi`, `/kebutuhan`, `/kebutuhan/:id`, `/kantong/:kind`, `/log`. Rute ini juga di-hardcode di `e2e/btn-audit.mjs`, `row-lines.mjs`, `ui-audit.mjs` (baris 6/6/13) dan `Shell.tsx` (baris 19, 32).
- Tidak ada satu pun berkas ini memakai localStorage/sessionStorage (cek per berkas di bawah).

---

## 1. NotifikasiPage.tsx (103 baris)
**Fungsi:** daftar notifikasi dikelompokkan per hari, tandai dibaca satu/semua, navigasi ke `n.link`.

**Identifier Indonesia:** berkas+komponen `NotifikasiPage` (L50 default export, impor di App.tsx:16); kunci enum di `ICONS` (L8–19, lihat §5). Lain-lain Inggris (`dayLabel`, `clock`, `groupByDay`, `Notif`).

**String tampilan:**
- L17-ish `dayLabel`: `'Hari ini'` (L28), `'Kemarin'` (L29) → dipakai sebagai **kunci pengelompokan** (`g.label` jadi `key` dan dibandingkan `last.label === label`, L39) — lihat risiko.
- L30 `toLocaleDateString('id-ID', {day,month:'long',year})` [T].
- L34 `clock`: `toLocaleTimeString('id-ID', …)` [T].
- L63 `title="Notifikasi"`, `hint="Kabar terbaru untukmu"`.
- L65 `` `${data.unread} belum dibaca` `` **[I]** (plural-neutral di ID, tapi EN "N unread"); `'Semua sudah dibaca'`.
- L68 `Tandai semua dibaca`.
- L73 EmptyState: title `"Belum ada notifikasi"`, hint `"Pengingat jatuh tempo, token menipis, dan Tutup Bulan akan muncul di sini."` (menyebut istilah domain "Tutup Bulan", "token").
- L78 `aria-label={g.label}` (hari), L91 `aria-label="Belum dibaca"`.
- `n.title`, `n.body` datang dari **backend** (sudah teks Indonesia jadi) → perlu i18n di sisi server (lihat pertanyaan).
- `ErrorState` / `Skeleton` teks di `./ui`/`./Skeletons` (di luar lingkup).

**Route/query:** `navigate(n.link)` — `link` string dari server (path SPA, mis. `/tagihan?bayar=…`). Query key TanStack: `['notifications']`.

**Enum Indonesia:** `n.type_key` = `pinjaman_belum_lunas, token_sedikit, token_habis, kantong_sisa_menumpuk, kantong_tekor_menipis, kantong_tekor_habis, sisa_menalangi_tekor, utama_rendah, jatuh_tempo, tutup_bulan, jatah_belum_dibuat, gaji` (L8–19; `utama_rendah`, `gaji` campur) — nilai dari API; harus sinkron dengan backend. Fallback `'bell'`. Nilai ikon (`loan,coin,wallet,alert,swap,calendar,archive,doc`) Inggris.
**Storage:** tidak ada.
**Kopling:** `./api` (`fetchNotifications`, `readAllNotifications`, `readNotification`, `Notif`, field `read_at`, `important`, `link`, `type_key`, `created_at`, `unread`, `items`), `Icon`, `./ui` (`EmptyState, ErrorState, PageTitle`), `Skeletons.NotifSkeleton`. Invalidate `['notifications']`.
**Uji:** tidak ada uji langsung (hanya seed e2e `/notifikasi`). CSS kelas diandalkan: `notif-page, notif-day, notif-day-label, notif-list, notif-item(.unread/.important), notif-text, notif-side, notif-dot, tile-ic sm, chip-btn, sec-head`.
**Risiko:** (a) pengelompokan hari berbasis **teks label** ("Hari ini"/"Kemarin"/tanggal) → jika diterjemahkan dengan t(), tetap berfungsi tetapi lebih aman group by `dayKey`; `key={g.label}` bisa bentrok bila dua hari label sama (tidak mungkin tapi rapuh). (b) Konten notifikasi bahasa tetap Indonesia dari server. (c) `type_key` snake_case Indonesia → kontrak API.

---

## 2. NotifikasiPrefsPage.tsx (105 baris)
**Fungsi:** pengaturan mode notifikasi per grup & per tipe (sheet `TypeSheet`: mode, penting, jam kirim, ambang persen).

**Identifier Indonesia:** `NotifikasiPrefsPage` (L15, berkas); `modes` ids `'mati'` (Indonesia), `'app'`, `'email'`. Lain Inggris.

**String tampilan:**
- L8–10 label mode: `'Mati'`, `'Di app'`, `'App + email'` (dipakai di Segmented, `<option>`, dan `modeLabel` untuk aria).
- L11 `meta.success`: `'Pengaturan notifikasi disimpan'` (toast, lewat meta mutation → ditangani handler global).
- L32 `title="Pengaturan notifikasi"`, `hint="Pilih kapan dan bagaimana diingatkan"`.
- L34 `Group title={g.label}` (dari server), `` `Mode ${g.label}` `` **[I]** (aria/label Segmented).
- L45 `t.label` (server).
- L48 aria-label gabungan: `` `${modeLabel(t.mode)}${t.important ? ', penting' : ''}${t.custom_mode ? ', diatur sendiri' : ''}` `` **[I]** **dirakit konkatenasi**.
- L73-ish `TypeSheet`: `Sheet title={t.label}`; `t.description` (server); `label="Mode"`; `<option value="">Ikut grup</option>`; `Switch label="Penting" hint="Email dikirim langsung, tidak menunggu ringkasan harian."`; `HourPicker label="Jam kirim" defaultLabel="Pakai jam bawaan"`; `PresetChips label="Pilihan cepat"` dengan label `` `${n}%` `` [I-format angka]; `Stepper label="Ambang (%)"`, `unit="%"`, `hint="Persen dari jatah periode. Ambang per kebutuhan lebih diutamakan."`; tombol `'Menyimpan...'` / `'Simpan'`.
- `error` = `save.error?.message` (server).

**Route/query:** tidak ada. Query key `['notif-prefs']`, invalidate `['notifications']`.
**Enum Indonesia:** `NotifMode` = `'mati' | 'app' | 'email'` (dikirim ke API di `groups[key].mode` dan `types[key].mode`; dibandingkan L50 `t.mode === 'mati'`). Nilai `''` = ikut grup → `null`. Field payload `send_hour, percent, important, custom_mode, has_percent` (Inggris).
**Storage:** tidak ada.
**Kopling:** `./api` (`fetchNotifPrefs, saveNotifPrefs, NotifGroup, NotifMode, NotifType`), `./ui` (`ErrorState, Group, HourPicker, PresetChips, Segmented, SelectField, Sheet, Stepper, Switch, PageTitle`), `Skeletons.SettingsSkeleton`, `Icon`.
**Uji:** tidak ada; hanya seed e2e `/pengaturan/notifikasi`.
**Risiko:** nilai enum `'mati'` ikut kontrak backend (migrasi + data tersimpan di DB user). Label `group/type/description` dari server (perlu key i18n atau terjemah di backend). `HourPicker`'s `defaultLabel` konkat di `ui`.

---

## 3. PeriodeSummary.tsx (134 baris)
**Fungsi:** ringkasan satu periode (pengeluaran, perbandingan, ringkasan, per kategori, saldo kantong, biaya tetap, saat ditutup); ekspor `SaldoRows`.

**Identifier Indonesia:** berkas/komponen `PeriodeSummary` (L35), `SaldoRows` (L18), prop `saldoHref`; props/field API Indonesia/campur: `s.kembalian` (L60), `s.tekor_used`, `s.penutupan` (L110), `s.penutupan.sisa_dipindah`, `s.penutupan.pecahan_utama`, `s.penutupan.utama_terbawa`, `palet` (impor `./theme`), `groups` dari `./kantongGroups`. Id anchor: `h-ringkas`, `h-kategori`, `h-saldo`, `h-bill`, `h-tutup`; kelas CSS `hari`.

**String tampilan:**
- L24 `` `Awal ${rp(p.opening)}` `` **[I]**.
- L26 kecil: `aria-label="Ringkasan periode"` (L41).
- L43 `` `Pengeluaran ${periodLabel(s.period)}` `` **[I]** (rakit JSX `Pengeluaran {…}`).
- L47–49 kalimat perbandingan **dirakit konkatenasi bertingkat**: `'Sama dengan'` / `` `Naik ${rp(delta)} dari` `` / `` `Turun ${rp(-delta)} dari` `` + ` ${periodLabel(s.comparison.period)}` **[I][T]**; `'Belum ada periode sebelumnya untuk dibandingkan'` (**diuji**, App.test.tsx:272).
- L53 `Ringkasan` (h2).
- L55–60 label Stat: `Pemasukan`, `Kembalian ke Kantong Sisa`, `Tekor terpakai`, `Pinjaman diambil`, `Pinjaman dikembalikan`, `Pinjaman belum lunas`.
- L66 `Pengeluaran per kategori`; L68 `Tidak ada pengeluaran di periode ini.`
- L82 `Saldo kantong`; L87 `` `Lihat semua ${s.pockets.length} kantong` `` **[I]** (plural EN).
- L91 `Biaya tetap`; L98 `Belum`.
- L108 `Saat ditutup`; L114 `` `${m.pocket} → Kantong Sisa` `` [I]; L121 `` `Dompet Utama → ${m.pocket}` `` [I]; L124 `Terbawa di Dompet Utama`.
- L130 `` `Belum dibayar saat periode ditutup: ${names.join(', ')}.` `` **[I]** (join list → `Intl.ListFormat`).
- Dari server: `p.pocket` (nama kantong, bisa "Dompet Utama"/"Kantong Sisa"/"Token"), `c.category`, `b.name`.

**Route/query (ditulis):**
- `/kantong/${p.kind}` bila `p.kind in groups` (L26) else `/tabungan`.
- `/riwayat?q=${encodeURIComponent(c.category)}&month=${s.period}` (L76) → query `q`, `month` (format `YYYY-MM`) dibaca RiwayatPage. **Pencarian berdasarkan teks nama kategori** (bergantung pada nama kategori yang tersimpan; jika kategori default diterjemahkan, pencarian `q` tidak cocok dengan `note`/title lagi).
- `saldoHref` dari pemanggil (`/tutup-bulan/saldo` atau `/riwayat-periode/:id/saldo`).

**Enum Indonesia:** `p.kind` dibandingkan lewat `groups` (kunci di kantongGroups: kemungkinan `utama, token, sisa, tekor…` — periksa di berkas F lain); `kind==='tabungan'` jatuh ke `/tabungan`.
**Storage:** tidak ada.
**Kopling:** `ClosingSummary` (`api`: `pockets[{kind,pocket,opening,closing}]`, `comparison`, `spending_total`, `income`, `kembalian`, `tekor_used`, `loans_*`, `spending_by_category`, `bills`, `penutupan`, `unpaid_token_bills`), `money.periodLabel/rp`, `theme.palet/tone`, `kantongGroups.groups`, `Icon`. Dipakai: `TutupBulanPage`, `RiwayatPeriodePage`.
**Uji:** App.test.tsx:272 (teks "Belum ada periode sebelumnya untuk dibandingkan") lewat `/tutup-bulan`.
**Risiko:** kalimat perbandingan dirakit; kunci `key={`${p.kind}-${p.pocket}`}` memakai nama (bisa berubah jika nama ter-i18n); `JSON field` `penutupan/kembalian/tekor_used/sisa_dipindah/pecahan_utama/utama_terbawa` = kontrak API Indonesia. `icon as never` cast.

---

## 4. PocketDetailPage.tsx (56 baris)
**Fungsi:** detail satu pecahan tabungan: saldo, progres target, aksi Pindah/Ubah, log.

**Identifier Indonesia:** `PocketDetailPage` (Inggris, berkas Inggris). Tidak ada identifier ID kecuali nilai `kind === 'tabungan'` (L21).
**String:**
- L24 EmptyState `Pecahan tidak ditemukan`, hint `Pecahan ini mungkin sudah diarsipkan atau tautannya keliru.`; tombol `Kembali ke Tabungan`.
- L38 `` `${Math.round(pct)}% dari target ${rp(target)}` `` **[I]**; `'Tanpa target'`.
- `Pinjaman bawaan` (Chip); aksi `Pindah`, `Ubah`; sheet `Ubah pecahan`, `Pindah dana`.
- `aria-label={p.name}`.
**Route:** param `:id` (`useParams().id`), link `/tabungan`. Query key `['pockets']`.
**Enum:** `'tabungan'` (L21) harus tetap sinkron dengan API (`Pocket.kind`).
**Storage:** tidak ada.
**Kopling:** `TabunganPage.SavingForm/TransferForm` (reuse, ikut i18n di sana), `LogList.PocketLogSection`, `Skeletons.PocketDetailSkeleton`, `ui` (`Chip, EmptyState, ErrorState, PageTitle, Sheet`).
**Uji:** tidak ada langsung.
**Risiko:** istilah "pecahan" vs "tabungan" vs "pocket" tidak konsisten — perlu keputusan glosarium. `Pindah` sebagai label tombol diandalkan oleh uji (lihat TabunganPage).

---

## 5. PullToRefresh.tsx (51 baris)
**Fungsi:** gestur tarik-untuk-muat-ulang pada window (touch events).
**Identifier:** `PullToRefresh` (Inggris), state `'idle'|'pull'|'ready'|'busy'` (Inggris).
**String (L45):** `'Memuat ulang...'`, `'Lepas untuk memuat ulang'`, `'Tarik untuk memuat ulang'` — dalam `role="status" aria-live="polite"`. Tanpa interpolasi.
**Route/query/enum/storage:** tidak ada.
**Kopling:** `Shell.tsx:3,119` (`onRefresh={refresh}`).
**Uji:** tidak ada.
**Risiko:** rendah; hanya 3 string.

---

## 6. QuickToken.tsx (92 baris)
**Fungsi:** hook `useQuickToken` (+1 token satu ketukan: preview → simpan, atau buka Catat bila kurang), tombol `QuickTokenButton`, helper `recentNeed`, `quickNeeds`, `tokensLeftNote`, konstanta `TXN_KEYS`.
**Identifier Indonesia:** nama berkas `QuickToken` Inggris; `openCatat`, `CatatPreset` (dari `./CatatSheet`, "Catat" = Indonesia), `needs`/`Need` Inggris. Komentar berbahasa Indonesia.
**String:**
- L22 `` `Sisa ${n.tokens_left} token` `` **[I][plural]** (**diuji**, App.test.tsx:342 `'Sisa 9 token'`).
- L26–27 `aria-label` & `title`: `` `Catat 1 token ${need.name}` `` **[I]** (**diuji** `name: 'Catat 1 token Kopi'`, App.test.tsx:343/354). Teks tombol `+1`.
- L56 toast: `'Transaksi tersimpan'`, action `'+1 lagi'`, action `'Batalkan'` (**diuji**, :345), `'Transaksi dibatalkan'`, `'Gagal membatalkan'`.
- L66, L81: `save.error.message || 'Gagal mencatat'`.
**Route/query:** query keys `TXN_KEYS = ['pockets','needs','transactions','loans','txn-notes','bills']` (diinvalidate; diimpor `CatatSheet`).
**Enum Indonesia:** `n.type === 'fleksibel'` (L21 filter `quickNeeds`) — nilai tipe kebutuhan (Indonesia; lawannya `'tetap'`). Dikirim API: body `{type:'token', need_id, tokens:1, paid: need.token_value, occurred_on}` — `type:'token'` (kontrak transaksi: token/keluar/masuk/pindah, dua di antaranya Indonesia). `confirm_bill_reminder` Inggris.
**Storage:** tidak ada. `today()` memakai `toLocaleDateString('sv-SE')`.
**Kopling:** `api` (`createTransaction, previewTransaction, reverseTransaction, NewTxn, Need, Txn`), `ReminderGate.useReminderGate`, `Toast.useToast`, `CatatSheet` (preset). Konsumen: `Beranda.tsx:12,28,89,93`, `KebutuhanPage.tsx:10,112,144,176`, `CatatSheet.tsx:26`.
**Uji:** App.test.tsx:337 (+1 menyimpan token & menawarkan Batalkan), :349 (tidak menyimpan bila kurang). Mengandalkan teks/nama tombol di atas dan `'Sisa 9 token'`.
**Risiko:** `Need.uses_60d`, `last_used_on`, `is_tekor`, `tokens_left` Inggris/campur. Logika `Number(data.shortfall) > 0` tidak bergantung teks. `useEffect` dependency `[save, toast]` (objek baru tiap render — bukan soal i18n).

---

## 7. ReminderGate.tsx (78 baris)
**Fungsi:** hook `useReminderGate`: tahan aksi saat server balas 409 + `reminder`, tampilkan `ReminderSheet`, ulangi dengan `confirm=true`.
**Identifier:** semua Inggris (`Reminder`, `ReminderSheet`, `dayLabel`).
**String:**
- L8 `dayLabel` `toLocaleDateString('id-ID', {day:'numeric', month:'short'})` [T].
- L13 Sheet title `Ingat tagihanmu` (**diuji**, App.test.tsx:242).
- `Tindakan ini membuat saldo Dompet Utama lebih kecil dari dana tagihan.`
- dt: `Dana tagihan`, `Saldo sekarang`, `Saldo sesudahnya`.
- Tombol `Lanjutkan`, `Ubah tindakan`.
- `meta.success` diteruskan dari pemanggil (`success?: string`, mis. `'Saldo dipindahkan'`).
**Route/query:** tidak ada. **Enum:** status HTTP `409`; field `err.reminder` {fund, balance, after, bills[{need_id,name,due_on,estimate}]}.
**Storage:** tidak ada.
**Kopling:** `api.ApiError/Reminder`, `ui.Sheet`, `money.rp`, `theme`. Konsumen: `CatatSheet:20,190`, `JatahPage:23,46`, `QuickToken`, `TabunganPage:19,63`.
**Uji:** App.test.tsx:216 (`'Ingat tagihanmu'`).
**Risiko:** `held409` dihitung tapi `error` disembunyikan bila 409+reminder; pesan galat server lain tetap tampil bahasa server.

---

## 8. Riwayat.tsx (79 baris)
**Fungsi:** `TxnList` (daftar transaksi dengan kepala hari), `Empty`, `SkeletonRows`, dan default `Riwayat` (5 transaksi terbaru di Beranda).
**Identifier Indonesia:** berkas/komponen `Riwayat` (impor di Beranda:10); `look` kunci tipe `keluar`, `masuk`, `pindah`; kelas CSS `ket`, `ket-title`, `jml`, `jml masuk`, `hari`/`day-head`.
**String:**
- L22–23 `dayHead`: `'Hari ini'`, `'Kemarin'`, lalu `toLocaleDateString('id-ID', {weekday:'long', day, month:'long'})` [T].
- L41 `Dibatalkan` (Chip warn).
- L52 EmptyState `Belum ada transaksi` / `Catat pemasukan atau pengeluaran pertamamu.`; tombol `Catat transaksi` (**diuji**, App.test.tsx:172).
- L75 `Lihat semua riwayat`.
- Teks `t.title` dari server (mis. `'1 token Kopi'`, App.test.tsx:152 → judul transaksi dirakit **di backend** dalam bahasa Indonesia).
- Tanda `+`/`-` dikonkatenasi dengan `rp()`.
**Route:** `/riwayat/${t.id}` (L38), `/riwayat`. Outlet context `openCatat`.
**Enum Indonesia:** `Txn['type']` = `token | keluar | masuk | pindah` sebagai kunci `look`; `t.type === 'token'` memilih `t.paid` vs `t.amount`.
**Storage:** tidak ada. `new Date().toLocaleDateString('sv-SE')`.
**Kopling:** `Shell.ShellContext`, `api.fetchTransactions`, `Skeletons.TxnListSkeleton`, `ui.Chip/EmptyState`, `theme.tone/tokPalet`. Konsumen: `Beranda`, `RiwayatPage`, `SearchPage`, `KebutuhanDetailPage:7,85`.
**Uji:** App.test.tsx:182 (riwayat nyata di Beranda), :300 (paginasi), :172 (`'Catat transaksi'`).
**Risiko:** `dayHead` dihitung selisih hari via `new Date(string)` + UTC (risiko zona waktu, bukan i18n). Pengelompokan tidak bergantung teks (pakai `occurred_on`). Satu lagi: `dayHead`/`dayLabel` duplikat di 5 berkas (Notifikasi, Riwayat, ReminderGate, Tagihan, TutupBulan) → konsolidasikan jadi util tanggal i18n.

---

## 9. RiwayatPage.tsx (114 baris)
**Fungsi:** daftar semua transaksi berpaginasi, dengan filter (cari, jenis, bulan, need_id) yang disimpan di URL.
**Identifier Indonesia:** berkas/komponen `RiwayatPage`; tipe `Jenis` (L9), var `jenis`, `setJenis`, `jenisLabel` (L11), `'semua'`; `initType`.
**String:**
- L11 `jenisLabel`: `'Token'`, `'Keluar'`, `'Masuk'`, `'Pindah'`; L12 `monthLabel` `'id-ID'` [T].
- L55 `title="Semua riwayat"` `hint="Semua transaksi yang tercatat"` (juga di Shell.tsx:19,32).
- L56 kalimat dengan tautan: `Hanya transaksi. Perpindahan uang antar kantong ada di <Link to="/log">Log perpindahan</Link>.` **[I-rich: komponen `<Trans>`]**.
- L57 `aria-label="Saring riwayat"`; `TextField label="Cari catatan"`; `Segmented label="Jenis"`, opsi `Semua/Token/Keluar/Masuk/Pindah` (L63); `MonthStepper label="Bulan kejadian"`.
- L52: fallback `needName` `'Kebutuhan'`; chip `` `"${q}"` `` [I]; `aria-label={`Hapus filter ${a.label}`}` **[I]**; `aria-label="Filter aktif"`; tombol `Reset`.
- `Tidak ada transaksi yang cocok` / `Ubah atau hapus filter untuk melihat lebih banyak.` / tombol `Reset filter`; `aria-label="Daftar transaksi"`.
- Pager: `aria-label="Halaman riwayat"`, `Sebelumnya`, `Berikutnya` (**diuji**, App.test.tsx:316), `{page} / {last}` [I-angka].
**Route/query dibaca & ditulis:** `type` (nilai `token|keluar|masuk|pindah`; `'semua'` → dihapus), `month` (`YYYY-MM`), `q`, `need_id` (dibaca; dihapus saat clear/reset; tidak pernah ditulis di sini). Mode `replace:true`. API: `fetchTransactionsPage(page, {type, month, q, need_id})` → query param API `type, month, q, need_id, page`.
**Enum Indonesia:** `type` = `token|keluar|masuk|pindah` ke API (L36 `type: jenis`); nilai sentinel UI `'semua'`. `params.get('type') as Jenis` tanpa validasi.
**Storage:** tidak ada (URL).
**Kopling:** `Riwayat.{Empty,SkeletonRows,TxnList}`, `api.fetchNeeds/fetchTransactionsPage`, `ui.{EmptyState,ErrorState,MonthStepper,PageTitle,Segmented,TextField}`; tertaut dari `PeriodeSummary` (L76), `SearchPage`, `KebutuhanDetailPage` (kemungkinan memakai `need_id`).
**Uji:** App.test.tsx:300–317 (`renderApp('/riwayat')`, tombol `'Berikutnya'`).
**Risiko:** label chip filter jenis memakai `jenisLabel` yang sama dengan label Segmented (duplikat string); nilai query `type=keluar` ada di URL yang bisa di-bookmark → mengganti ke `expense` memutus tautan lama (perlu redirect/alias). `key` TxnList merakit `jenis`. Placeholder pencarian: tidak ada (hanya label).

---

## 10. RiwayatPeriodePage.tsx (80 baris)
**Fungsi:** tiga komponen: daftar periode tertutup (`RiwayatPeriodePage`), detail (`RiwayatPeriodeDetail`), saldo (`RiwayatPeriodeSaldo`).
**Identifier Indonesia:** nama berkas, ketiga komponen, `periode`; kelas `hari`, id `h-periode`.
**String:**
- `Riwayat periode` / `Periode yang sudah ditutup`; h2 `Pengeluaran per periode yang ditutup`; empty `Belum ada periode yang ditutup` / `Periode muncul di sini setelah kamu menutup bulan.`
- `Detail periode`; `` `Periode ${periodLabel(data.period)}` `` **[I][T]**; tombol `Unduh CSV`.
- `` `Saldo kantong ${periodLabel(data.period)}` `` **[I]** muncul **dua kali** (PageTitle L73 dan h2 L74).
**Route:** `/riwayat-periode/${r.id}`, `/riwayat-periode/${data.id}/saldo`; param `:id`; **URL API di-hardcode**: `/api/period/closings/${data.id}/csv` (L65, `<a download>`) → ikut rombak route backend (`period/closings`). Query keys `['closings']`, `['closing', id]`.
**Enum/Storage:** tidak ada.
**Kopling:** `api.fetchClosing/fetchClosings`, `PeriodeSummary`, `Skeletons.{PeriodeDetailSkeleton,PeriodeListSkeleton}`, `money.periodLabel/rp`, `theme`. Dipakai di `App.tsx:24,109–111`, link dari `TutupBulanPage` (navigate `/riwayat-periode`).
**Uji:** tidak ada langsung (seed e2e `/riwayat-periode`).
**Risiko:** nama CSV unduhan ditentukan server (header Content-Disposition + header kolom CSV Indonesia kemungkinan). `periodLabel` di `money.ts` harus locale-aware (di luar berkas ini; perhatikan `TagihanPage` punya salinan lokal sendiri).

---

## 11. SearchPage.tsx (77 baris)
**Fungsi:** pencarian global klien (kebutuhan, tagihan) + server (transaksi), debounce 300 ms.
**Identifier Indonesia:** berkas Inggris; id anchor `h-cari-kebutuhan`, `h-cari-tagihan`, `h-cari-riwayat`; route `/cari`.
**String:** `Cari` / `Temukan catatan dengan cepat`; `TextField label="Cari transaksi, kebutuhan, tagihan"`; `Tidak ada yang cocok` / `Coba kata lain, mis. nama kebutuhan atau isi catatan.`; `Kebutuhan`; `` `${rp(Number(n.token_value))}/token` `` **[I]**; `Tagihan bulan ini`; `Sudah dibayar` / `Belum dibayar, ketuk untuk bayar`; `Transaksi`; `Lihat semua`.
**Route/query:** dibaca none; ditulis: `/kebutuhan/${n.id}`, `/tagihan` atau `/tagihan?bayar=${need_id}` (param `bayar` dibaca TagihanPage), `/riwayat?q=<encoded>`. Query key `['transactions','page',1,{q}]`.
**Enum:** tidak ada. **Storage:** tidak ada.
**Kopling:** `api.fetchBills/fetchNeeds/fetchTransactionsPage`, `Riwayat.TxnList`, `ui.{EmptyState,PageTitle,TextField}`.
**Uji:** tidak ada.
**Risiko:** pencarian klien `has(n.name, q)` pada nama tampilan; bila nama default diterjemahkan, perilaku berubah. Pelabelan `Cari` tidak ada placeholder. Query key `{ q }` selalu `q:''` saat disabled.

---

## 12. TabunganPage.tsx (369 baris)
**Fungsi:** halaman Tabungan (Kantong Sisa, pecahan tabungan, pinjaman, arsip), plus form ekspor `TransferForm`, `SavingForm` (dipakai `PocketDetailPage`), `WithdrawForm`, `RepayForm`.
**Identifier Indonesia:** berkas/komponen `TabunganPage`; `destinations` (Inggris); prop `sisa` (L106 `WithdrawForm sisa`, `const sisa` L228), `kind: 'withdraw'` dll Inggris; **kelas CSS `arsip`** (L254 `row arsip`); id `h-sisa`, `h-tabungan`, `h-pinjaman`; impor `withdrawSisa` (api); tipe `Pocket.kind` nilai `'utama'|'sisa'|'tabungan'` + `kind === 'keluar'|null` untuk kategori.
**String (kelompok):**
- `TransferForm`: `Dari`, `Ke`, `` `Saldo ${rp(from.balance)}` `` [I], `Belum ada tujuan`, `Tukar arah`, `Jumlah` (prefix `Rp`), `Semua saldo` (fill), `Catatan (opsional)`, `Pindahkan` (**diuji**), `meta.success` `'Saldo dipindahkan'`.
- `WithdrawForm`: `Untuk`, hint `` `Saldo ${rp(sisa.balance)}` `` [I], `Pilih kategori`, label dinamis `'Tujuan penarikan'` vs `'Catatan (opsional)'` (**bergantung `chosen?.kind === null`**, bukan teks), tombol `Tarik`, success `'Sisa ditarik'`. Komentar menyebut "Other (kind kosong)".
- `RepayForm`: `` `Uang diambil dari Dompet Utama dan dikembalikan ke ${loan.name}.` `` **[I]**, `Jumlah`, `Lunasi`, `` `Pinjaman ${rp(loan.owed)}` `` [I], `Kembalikan`, success `'Pinjaman dikembalikan'`.
- `SavingForm`: success `'Tabungan diperbarui'`/`'Tabungan dibuat'`, `'Tabungan dipulihkan'`/`'Tabungan diarsipkan'` (kondisional), `Nama pecahan` (**diuji**, :93), `Target (opsional)`, Switch `Pecahan pinjaman bawaan` + hint `Jadi saran awal saat meminjam dari tabungan.`, `Simpan`, `Pulihkan`/`Arsipkan`, `Arsipkan setelah saldo pecahan nol.`
- Halaman: `Tabungan` / `Tujuan dan saldo tabunganmu`; `aria-label="Total tabungan"`; `Total tabungan`; `Pindah` (**diuji**, :239), `Log`; `Kantong Sisa` (h2 dan `aria-label="Pindah dari Kantong Sisa"`, `Tarik dari Kantong Sisa`); `Pecahan tabungan`; empty `Belum ada pecahan tabungan` / `Pisahkan uang untuk tujuan tertentu, mis. dana darurat.` / `Buat pecahan`; `Pinjaman dari tabungan`; aria `` `Kembalikan pinjaman ${l.name}` `` [I], title `Kembalikan`; `Diarsipkan` (+ Chip jumlah [I]); row aria `` `Buka ${p.name}` `` [I], `` `Progres ${p.name}` `` [I], `Pinjaman bawaan` (aria+title), `` `Pindah dari ${p.name}` `` [I], title `Pindah`; FAB `Tambah pecahan` (aria & title; **diuji** `getByRole('button',{name:'Tambah pecahan'})` :92) + teks `Pecahan`.
- Sheet titles: `Pindah uang`, `Tarik dari Kantong Sisa`, `Kembalikan pinjaman`, `Ubah pecahan` / `Pecahan baru`.
- Galat field dari server `errors.to_pocket_id[0]`, `amount`, `category_id`, `note`, `name`, `target`, `archive`.
**Route/query dibaca:** `?pindah=<id kantong>` (angka), `?tarik=1`, `?kembalikan=1` — shortcut dari halaman lain (dibaca L215–L224, lalu `setParams({}, replace)`). Ditulis: `/tabungan/${p.id}`, `/kantong/sisa`, `/log`. Query keys: `['pockets']`, `['loans']`, `['categories']`, `['txn-notes']`, `['transactions']`.
**Enum Indonesia:** `Pocket.kind` = `'utama'`, `'sisa'`, `'tabungan'` (L26–L39 destinations, L52 `['utama','sisa','tabungan']`, L224–L226 filter); `Category.kind` = `'keluar'` / `null` (L111); aturan Pindah (modul 06). Payload API: `{from_pocket_id, to_pocket_id, amount, note, confirm_bill_reminder}`, `{category_id, amount, note}`, `{pocket_id, amount}`, `{name, target, is_default_loan}`. Endpoint fungsi: `withdrawSisa`, `setPocketArchived`.
**Storage:** tidak ada.
**Kopling:** `api` (banyak), `ReminderGate`, `ui` (`Chip, EmptyState, ErrorState, NoteChips, PageTitle, SelectField, Sheet, Switch, TextField`), `Skeletons.TabunganSkeleton`, `theme`, `money.rp`; dikonsumsi `PocketDetailPage` (`SavingForm`, `TransferForm`) dan mungkin `Beranda`/`KantongPage` yang menautkan `?pindah=`/`?tarik=`/`?kembalikan=` (cek berkas F-frontend lain).
**Uji:** App.test.tsx:70 (membuat pecahan dari `/tabungan`: tombol `'Tambah pecahan'`, label `'Nama pecahan'`), :216/238–242 (tombol `'Pindah'`, `'Pindahkan'`, teks `'Ingat tagihanmu'`).
**Risiko:** banyak `name`-based `getByRole`/`getByLabelText` → uji harus diganti ke kunci i18n atau test-id/bahasa tetap. Param query Indonesia `pindah/tarik/kembalikan` adalah kontrak antarhalaman (perlu alias bila ada tautan tersimpan/notifikasi server `link`). Teks tombol `Pindah` ambigu (sheet title "Pindah uang", tombol "Pindah", aksi "Pindahkan"). Tidak ada konkatenasi kalimat kompleks. Kelas `arsip` (CSS) Indonesia.

---

## 13. TagihanPage.tsx (136 baris)
**Fungsi:** daftar tagihan (biaya tetap) bulan ini, bayar via `CatatSheet`, ubah jatuh tempo (`DueForm`).
**Identifier Indonesia:** berkas/komponen `TagihanPage`; **param query `bayar`**, var `bayar`; id `h-tagihan`; `dueNote`, `periodLabel` & `dayLabel` lokal (duplikat `money.periodLabel`).
**String:**
- L10–13 `dayLabel` ([T] `id-ID` day+month long), `periodLabel` ([T]).
- L16 `dueNote` **dirakit konkatenasi**: `` `Dibayar ${dayLabel}` + ` · ${rp}` `` ; `Lewat ${-b.days_left} hari` **[plural]**; `'Jatuh tempo hari ini'`; `` `Jatuh tempo ${dayLabel(b.due_on)}` ``; `<>{when} · perkiraan <Amt v/></>` **[rich]**.
- `DueForm`: success `'Jatuh tempo disimpan'`; `DateField label="Jatuh tempo bulan ini"` hint `Hanya berlaku untuk periode ini.`; `Simpan`; `` `Kembalikan ke tanggal ${bill.due_day}` `` **[I]**. Batas `min/max` memakai `-01` dan `-31`.
- Halaman: `Tagihan` / `Tagihan rutin dan jatuh tempo` (3 tempat); `aria-label="Ringkasan tagihan"`; `` `Dana tagihan ${periodLabel(data.period)}` `` [I]; `` `${open} dari ${data.bills.length} belum dibayar` `` **[I]**; `Biaya tetap`; empty `Belum ada biaya tetap` / `Tambahkan kebutuhan berjenis Tetap agar tagihannya muncul di sini.` (menyebut enum UI "Tetap"); `Kelola kebutuhan`; Chip `Dibayar`/`Terlambat`; tombol `Bayar`; aria `` `Ubah jatuh tempo ${b.name}` `` [I] + title `Ubah jatuh tempo`; Sheet title `` `Jatuh tempo ${editing.name}` `` [I].
**Route/query:** dibaca `?bayar=<need_id>` (lalu dihapus lewat `setParams({}, replace)`) — ditulis oleh `SearchPage` (`/tagihan?bayar=`), dan menurut komentar, banner/notifikasi/detail kebutuhan; menautkan `/kebutuhan/${need_id}`, `/kebutuhan`. Query key `['bills']`.
**Enum:** tidak ada nilai Indonesia dikirim; `bill.overridden`, `due_on`, `days_left`, `due_day`, `estimate`, `paid_on`, `paid_amount`, `need_id`, `period`, `fund` Inggris. API `setBillDue(need_id, due|null)`.
**Storage:** tidak ada.
**Kopling:** `CatatSheet bill=` (sheet bayar), `ui.{Amt,Chip,DateField,EmptyState,ErrorState,PageTitle,Sheet}`, `Skeletons.TagihanSkeleton`, `money.rp`, `theme`.
**Uji:** App.test.tsx:201–214 (menampilkan daftar tagihan & dana tagihan; teks spesifik tidak sempat diverifikasi per baris — cek uji bila memakai `Dana tagihan`), :216 (reminder).
**Risiko:** kalimat dirakit dari 4–5 potongan (`dueNote`) — urutan kata beda di EN; `Lewat N hari` perlu plural; duplikasi `periodLabel`/`dayLabel`; `max=…-31` salah untuk bulan <31 hari (bug laten non-i18n). `params.get('bayar')` nama param Indonesia.

---

## 14. TokenCalc.tsx (44 baris)
**Fungsi:** kalkulator token (kali × setiap × satuan) lalu isi jumlah token + frekuensi pengingat (`FreqBody`).
**Identifier Indonesia:** state `kali`, `setKali`, `setiap`, `setSetiap` (L12–13); `CalcUnit` nilai `'hari' | 'minggu' | 'bulan'` (Indonesia, juga di `calcToken.ts` & `FreqInfo.ts`); `noFreq`, `freqLabel`, `freqOfItem` (Inggris/campuran); `onUse`.
**String:** `Pengingat: ${freqLabel(...)}` **[I]** (isi dari `FreqInfo`, kemungkinan memuat konkatenasi); tombol `Hitung token`; `Stepper label="Kali"`, `label="Setiap"`; `Segmented label="Satuan"` opsi `Hari/Minggu/Bulan`; `Switch label="Jadikan pengingat"`; hasil `` `${tokens} token` + ` × ${rp} = ${rp}` `` **[I][plural][angka]**; `Periode ${days} hari` **[I][plural]**; tombol `Pakai ${tokens} token` **[I][plural]**.
**Route/query:** tidak ada. **Enum Indonesia:** unit `'hari'|'minggu'|'bulan'` dikirim ke API lewat `freq_unit` (`freq_times, freq_every, freq_unit`); diuji di `calcToken.test.ts` (tersentuh `tokensFor`, `daysInPeriod`).
**Storage:** tidak ada.
**Kopling:** `calcToken`, `FreqInfo`, `api.FreqBody`, `ui.{Segmented,Stepper,Switch}`, `money.rp`; dipakai `JatahPage.tsx:24,111,158`.
**Uji:** `calcToken.test.ts` (logika murni); `inputs.test.tsx` mungkin menyentuh Stepper/Segmented (tidak diverifikasi di sini).
**Risiko:** frase "Kali"/"Setiap" = bagian kalimat ("2 kali setiap 1 hari") yang dirakit dari tiga kontrol → di EN "2 times every 1 day" perlu key penuh; `freqLabel` perlu dilihat di `FreqInfo.ts` (di luar daftar, dependensi i18n penting).

---

## 15. TransactionDetailPage.tsx (102 baris)
**Fungsi:** detail satu transaksi, "Catat lagi", Bagikan, Batalkan.
**Identifier Indonesia:** komponen Inggris; id `h-rinci`; fungsi `again` (Inggris); kelas `hari`, `detail`.
**String:**
- L7 komentar "Catat lagi (S07)".
- L22 `dateLabel` [T] weekday+tanggal lengkap `id-ID`.
- Galat 404: `Transaksi tidak ditemukan` / `Transaksi ini mungkin sudah tidak ada atau tautannya keliru.` / `Kembali ke Riwayat`.
- Share (L48) **konkatenasi**: `` `${t.title} · ${rp(..)} · ${dateLabel(t.occurred_on)}${need ? ` · ${need.name}` : ''}` `` **[I]**; toast `'Ringkasan disalin'`.
- `aria-label="Ringkasan transaksi"`; `` `${dateLabel(..)}` + ' (susulan)' `` **[I][konkat]**; Chip `Dibatalkan`; `Rincian`; dt `Jenis` (dd menampilkan **`t.type` mentah** — nilai enum Indonesia `token/keluar/masuk/pindah` terpampang ke pengguna! L80), `Dibayar`, `Kembalian`, `Ditutup dari kantong lain`, `Catatan`, `Kebutuhan`.
- Tombol `Catat lagi`, `Bagikan`, `Batalkan transaksi`; `Transaksi ini sudah dibatalkan.`; success meta `'Transaksi dibatalkan'`.
**Route:** param `:id`; link `/riwayat`, `/kebutuhan/${need.id}`; query key `['transactions','one',id]`, invalidate `['pockets','transactions','loans','bills']`.
**Enum Indonesia:** `t.type === 'token'`, `'masuk'`, `'keluar'` (L13–16, L48, L66); preset `{kind:'token'|'masuk'|'keluar'}` → `CatatPreset.kind` (kontrak ke `CatatSheet`).
**Storage:** tidak ada.
**Kopling:** `Shell.ShellContext.openCatat`, `CatatSheet.CatatPreset`, `Toast.useToast`, `api` (`ApiError, fetchNeeds, fetchTransaction, reverseTransaction, Txn`), `Skeletons`, `Shell.tsx:19` (back link "Semua riwayat").
**Uji:** tidak ada khusus.
**Risiko:** **bug i18n nyata**: `<dd>{t.type}</dd>` menampilkan nilai enum mentah. `navigator.share/clipboard` teks dirakit. Catat `reverseTransaction` dipakai juga oleh `QuickToken`.

---

## 16. TutupBulanPage.tsx (165 baris)
**Fungsi:** layar Tutup Bulan: pratinjau ringkasan, sisa dipindah, tagihan token belum dibayar, bagi sisa Dompet Utama, tombol tutup; plus `TutupBulanSaldo`.
**Identifier Indonesia:** berkas/komponen `TutupBulanPage`, `TutupBulanSaldo`; field API `utama`, `utama_split`, `split_targets`, `sisa_suggestion`, `leftover`, `accept_unpaid`, `unpaid_token_bills`; state `done` (mutation), `accept`; route `/tutup-bulan`, `/riwayat-periode`; kelas `hari`, id `h-sisa`, `h-unpaid`, `h-utama`. `periode` di nama komponen impor.
**String:**
- `Tutup Bulan` / `Tutup periode dan rapikan saldo` (3x); success `'Periode ditutup'`; empty `Tidak ada periode yang perlu ditutup` + `Lihat riwayat periode`.
- `Sisa yang akan dipindah ke Kantong Sisa`; `Tidak ada sisa token atau Tekor.`
- `Tagihan token belum dibayar`; `<Link to="/tagihan">Bayar dulu</Link>, atau lanjutkan dan token-nya ikut dikonversi.` **[rich]**; Switch `Lanjutkan konversi tanpa membayar`.
- `Sisa Dompet Utama`; `Bisa dibagi ${rp(splittable)} (tidak termasuk pemasukan bertanggal periode baru). Bagian yang tidak dibagi tetap di Dompet Utama.` **[I]**; `label={`Ke ${t.name}`}` **[I]**, `prefix="Rp"`, fill `Semua sisa`; error `'Melebihi sisa Dompet Utama.'`; `Bagi rata`.
- `Kantong Sisa ${rp(balance)} sudah melewati ambang <Amt/>. Pertimbangkan memindahkannya ke Tabungan.` **[I][rich]**.
- `Periode ${periodLabel(...)} baru bisa ditutup setelah ${dayLabel(ends_on)}.` **[I][T]**.
- Tombol `Tutup bulan ${periodLabel(p.target.period)}` **[I]** (**diuji** regex `/Tutup bulan/`, App.test.tsx:270); `Penutupan tidak bisa dibatalkan. Koreksi dilakukan lewat entri susulan.`
- `TutupBulanSaldo`: `Saldo kantong` (PageTitle) dan h2 `` `Saldo kantong${p ? ` ${periodLabel}` : ''}` `` **[I][konkat]**.
- Galat server: `errors.utama_split[0]`, `accept_unpaid[0]`, `period[0]`, `done.error.message`.
**Route/query:** `navigate('/riwayat-periode')` setelah sukses; link `/tagihan`, `/tutup-bulan/saldo`, param tidak ada. Query keys `['closing-preview']`; `qc.invalidateQueries()` (semua).
**Enum:** payload `closePeriod({accept_unpaid, utama_split:[{pocket_id, amount}]})`.
**Storage:** tidak ada.
**Kopling:** `api` (`ApiError, closePeriod, fetchClosingPreview`), `PeriodeSummary/SaldoRows`, `ui` (`Amt, EmptyState, ErrorState, PageTitle, Switch, TextField`), `Skeletons.TutupBulanSkeleton`, `money.periodLabel/rp`, `theme`.
**Uji:** App.test.tsx:248–276 (`/tutup-bulan`, `button name /Tutup bulan/`, teks 'Belum ada periode sebelumnya…').
**Risiko:** istilah domain "Tutup Bulan" (judul) vs "Tutup bulan" (tombol, uji case-sensitive); "Tekor", "token-nya" (kalimat berbahasa campur/lokal "-nya"); `dayLabel` lokal ke-5 duplikat; `Number(v) > 0` filter.

---

## Ringkasan angka (perkiraan string tampilan unik per berkas, termasuk aria/title/toast/placeholder; tidak termasuk teks dari server)
| Berkas | String | dgn interpolasi/plural/tanggal |
|---|---|---|
| NotifikasiPage | 12 | 4 |
| NotifikasiPrefsPage | 19 | 3 |
| PeriodeSummary | 26 | 7 |
| PocketDetailPage | 9 | 1 |
| PullToRefresh | 3 | 0 |
| QuickToken | 8 | 2 |
| ReminderGate | 8 | 1 |
| Riwayat | 6 | 1 |
| RiwayatPage | 22 | 4 |
| RiwayatPeriodePage | 10 | 3 |
| SearchPage | 10 | 1 |
| TabunganPage | ±70 | ±12 |
| TagihanPage | 22 | 9 |
| TokenCalc | 10 | 5 |
| TransactionDetailPage | 20 | 3 |
| TutupBulanPage | 27 | 9 |
| **Total** | **≈282** | **≈65** |

Lokasi `toLocaleDateString/TimeString('id-ID')`: NotifikasiPage (2), PeriodeSummary (0, lewat `money.periodLabel`), ReminderGate (1), Riwayat (1), RiwayatPage (1), TagihanPage (2), TransactionDetailPage (1), TutupBulanPage (1) = 9 + `money.periodLabel`.

Enum Indonesia yang bocor ke API/URL dari berkas ini: `mati` (NotifMode); `token/keluar/masuk/pindah` (Txn.type, query `type`); `utama/sisa/tabungan` (Pocket.kind); `fleksibel` (Need.type); `hari/minggu/bulan` (freq_unit); `semua` (UI saja); `type_key` 12 nilai notifikasi; field `kembalian, tekor_used, penutupan, sisa_dipindah, pecahan_utama, utama_terbawa, utama_split, split_targets, sisa_suggestion`.
Query param Indonesia: `bayar`, `pindah`, `tarik`, `kembalikan`; param Inggris `q, month, type, need_id`. Path Indonesia: `/tabungan, /riwayat, /riwayat-periode, /tagihan, /tutup-bulan, /cari, /notifikasi, /pengaturan/notifikasi, /kebutuhan, /kantong, /log`. URL API hardcode: `/api/period/closings/:id/csv`.
localStorage/sessionStorage: **tidak ada** di 16 berkas.

## Pertanyaan / keputusan
1. Notifikasi (`title`, `body`, `label`, `description` grup/tipe), judul transaksi (`'1 token Kopi'`), nama kantong/kategori bawaan, pesan galat validasi: diterjemahkan di server (kirim key + params) atau klien? Pengaruh besar pada `type_key`, `t.title`, `p.pocket`.
2. Apakah nilai enum (`mati`, `keluar/masuk/pindah`, `utama/sisa/tabungan`, `fleksibel`, `hari/minggu/bulan`) dan query/path Indonesia ikut di-Inggriskan? Perlu alias/redirect untuk URL lama (`/riwayat`, `?bayar=`, `link` notifikasi tersimpan di DB).
3. Glosarium: pecahan / tabungan / pocket; Kantong Sisa; Tekor; Tutup Bulan; token; Dompet Utama — tentukan terjemahan EN resmi sebelum menulis katalog.
4. Konsolidasi util tanggal (`dayLabel`/`dayHead`/`periodLabel` duplikat ±6x) menjadi satu hook yang locale-aware.
5. Strategi uji: ubah `getByRole(name:'…')` (App.test.tsx:92,93,172,239,241,242,270,272,316,342,343,345) ke i18n kunci/`t()` dengan bahasa tetap `id` atau `en`?
6. Perbaiki `Jenis` mentah `{t.type}` di `TransactionDetailPage` (L80) dengan label terjemahan, dan `max=…-31` di `TagihanPage`.
7. `/api/period/closings/:id/csv` dan header CSV: ikut rombak backend; bahasa kolom CSV mengikuti locale?
