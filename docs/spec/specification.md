# Spesifikasi Kantong Ajaib

_Dasar untuk PRD; versi bersih yang disarikan dari [catatan diskusi awal](../catatan-diskusi.md) (sesi 2026-11-29 s.d. 2026-12-01) dan jawaban pemilik pada tahap kickoff._

> Bagian dari dokumentasi proyek, lihat [docs/INDEX.md](../INDEX.md).
> Bagian yang tidak berlaku ditulis `Tidak berlaku — diputuskan YYYY-MM-DD oleh <siapa>` dan dicatat di revision log. Angka contoh (mis. 20k) hanya ilustrasi, bukan nilai bawaan.

## 1. Ringkasan Sistem

Kantong Ajaib adalah app web untuk mencatat pemasukan dan pengeluaran pribadi dengan sistem token per kebutuhan, lengkap dengan riwayat untuk belajar mengelola keuangan. Gaji masuk ke satu dompet utama, lalu dibagi tiap bulan menjadi token bernilai tetap per kebutuhan (mis. 1 token Makan = 20k). Setiap pengeluaran memakai token, dan selisih antara nilai token dengan uang yang benar-benar keluar dicatat sebagai kembalian atau tekor.

Prinsip inti:

- **Riwayat adalah fungsi pokok.** Kelengkapan dan keandalan riwayat lebih penting daripada kemudahan lain; bila dua desain bersaing, pilih yang menjaga riwayat tetap utuh dan bisa ditelusuri (Keputusan #52).
- **Tidak ada perpindahan dana yang terjadi diam-diam.** Setiap perpindahan antar kantong tercatat di log dengan asal, tujuan, nominal, dan alasan (Keputusan #8).
- **Perubahan dilakukan oleh pengguna dan terlihat.** Pengembalian pinjaman, Tutup Bulan, dan pemindahan sisa selalu hasil keputusan pengguna, bukan proses otomatis tersembunyi (Keputusan #19, #34).
- **Uang yang berpindah tidak mengubah total uang.** Hanya Jenis Transaksi Masuk dan Keluar yang mengubah total (Keputusan #14).

## 2. Aktor & Akses

Satu jenis pengguna: pemilik uang itu sendiri. **Tidak ada peran** (Keputusan #51).

- Satu akun pada tahap awal.
- Desain harus memungkinkan perluasan ke multiuser: setiap data punya pemilik sejak awal (Keputusan #51).
- Tidak ada pihak luar (klien atau pereview) yang membaca atau menyetujui (Keputusan #61).
- **Login dengan email dan kata sandi.** Pendaftaran tersedia di app dan wajib verifikasi email dengan kode OTP 6 digit; lupa kata sandi dipulihkan lewat email (awalnya Keputusan #76: tanpa halaman pendaftaran dan pemulihan lewat perintah di server; diubah di revision log #174).

## 3. Kantong dan Aliran Uang

- Uang dipegang dalam kantong. Total uang = jumlah semua kantong.
- Jenis kantong:
  - **Dompet Utama**: menampung gaji lebih dulu sebelum dibagi (Keputusan #15).
  - **Kantong Token**: satu per kebutuhan (Keputusan #17).
  - **Kantong Tekor**: jatah yang disiapkan untuk menutup kelebihan bayar dan token yang kurang. Diperlakukan seperti kebutuhan biasa di data master dengan penanda tipe khusus (Keputusan #2, #5, #18).
  - **Kantong Sisa**: menampung hasil hemat; terbawa dan terakumulasi antar bulan (Keputusan #1, #9).
  - **Kantong Tabungan**: dilacak app, boleh dipecah-pecah (Keputusan #12, #13).
- Gaji (Masuk) mendarat di Dompet Utama. Dari sana pengguna membuat jatah token dan mengisi Kantong Tekor (Keputusan #15, #16).
- Sumber isi Kantong Sisa ada tiga: kembalian per transaksi, sisa token akhir bulan, sisa Kantong Tekor akhir bulan (Keputusan #1, #6, #7).

## 4. Jenis Transaksi dan Kategori

Setiap pencatatan uang punya dua lapis (Keputusan #11, #14):

- **Jenis Transaksi** (lapis pertama), dilihat dari total uang:
  - **Masuk**: uang bertambah dari luar (mis. Gaji).
  - **Keluar**: uang benar-benar keluar dari total (mis. Beli, Sewa).
  - **Pindah**: uang hanya berpindah antar kantong; total tidak berubah.
- **Kategori** (lapis kedua), tiap kategori terikat pada satu Jenis Transaksi bawaan (mis. Beli = Keluar, Gaji = Masuk, Sewa = Keluar).
- Kategori **Other** berisi teks bebas untuk kejadian tak terduga. Karena tidak punya Jenis Transaksi bawaan, pengguna wajib memilih Masuk, Keluar, atau Pindah saat memakainya.
  - **Saran isian dan pintasan** (Keputusan #84): saat mengisi teks Other, app menyarankan teks Other yang pernah dipakai pemilik agar penulisan seragam. Ada pintasan **"Jadikan kategori"** yang membuat kategori baru dari teks itu untuk entri berikutnya. Entri lama **tidak diubah** dan tetap tercatat sebagai Other, karena log append-only (#52).
- Menabung dari Kantong Sisa ke Kantong Tabungan adalah **Pindah**, bukan Masuk (koreksi atas Keputusan #11).
- Pemasukan non-gaji boleh dicatat lewat Other atau kategori Masuk lainnya.
- **Saldo awal** (uang yang sudah ada sebelum memakai app) dicatat sebagai **Masuk** dengan kategori **Saldo Awal** yang mendarat di **Dompet Utama**; kategori ini **tidak dihitung sebagai pemasukan** di ringkasan bulanan. Setelah itu pemilik membagi uangnya lewat jalur biasa: baris tabungan dan token di draf jatah, atau Pindah ke pecahan tabungan (Keputusan #67).
  - Contoh: saldo awal 10.000.000 masuk ke Dompet Utama; lalu dibagi 5.000.000 ke pecahan tabungan, 2.000.000 ke pecahan Dana Darurat, dan 3.000.000 untuk token di draf jatah beserta kantongnya. Total pembagian pas 10.000.000 dan setiap perpindahan tercatat di log.
- **Kategori awal (seed)** (Keputusan #77):
  - Kategori yang dibutuhkan aturan: **Gaji** (Masuk), **Saldo Awal** (Masuk, dikecualikan dari total pemasukan), **Nabung** (Pindah), dan **Other** (tanpa Jenis Transaksi bawaan). Keempatnya tidak boleh diarsipkan `(assumed, confirm)` karena aturan bergantung padanya.
  - Contoh umum siap pakai sebagai kategori Keluar: **Makan, Transport, Sewa, Tagihan, Beli, Hiburan, Kesehatan**. Pemilik boleh mengubah atau mengarsipkannya, dan membuat kategori sendiri.
- **Pencatatan gaji** (Keputusan #85): gaji dicatat **manual** sebagai Masuk kategori Gaji dengan tanggal dan nominal yang sebenarnya; bonus dan pemasukan lain dicatat Masuk kategori lain atau Other. Pemilik boleh menyimpan **tanggal gajian dan perkiraan nominal gaji** di pengaturan; di tanggal itu muncul **pengingat** "Gaji sudah masuk?" dengan tombol cepat "Catat gaji" yang membuka form berisi perkiraan nominal yang bisa diubah. Pencatatan tetap manual; tidak ada pencatatan otomatis. Pengingat memakai notifikasi (Rilis 4).

## 5. Kebutuhan dan Token

- **Kebutuhan** adalah data master (Keputusan #4, #38): nama, kategori, nilai per token, tipe (tetap atau fleksibel), cara bayar (untuk tipe tetap), tanggal jatuh tempo (untuk tipe tetap), perkiraan nominal (opsional, untuk biaya tetap langsung), ambang notifikasi (satuan + nilai, opsional), penanda khusus untuk Kantong Tekor, ditambah field kenyamanan (catatan, ikon atau warna, urutan tampil).
- **Satu kebutuhan punya satu nilai token.** Tingkat nilai berbeda dibuat sebagai kebutuhan terpisah (mis. Makan Hemat 15k dan Makan Normal 25k) (Keputusan #30).
- Tiap kebutuhan punya kantong, jatah, dan ambang notifikasi sendiri.
- Kebutuhan, kantong, dan pecahan tidak dihapus permanen; hanya dinonaktifkan atau diarsipkan (Keputusan #52).

## 6. Jatah Token Bulanan

- Jatah dibuat dari **draf** yang bisa disimpan dan dilanjutkan sebelum disetujui (Keputusan #31, #40).
- Sumber draf: **dari nol**, **salin bulan lalu**, atau **template**. Bila bulan lalu dan template sama-sama ada, salin bulan lalu menjadi pilihan utama (Keputusan #31).
- Pengguna bisa menyimpan jatah apa pun sebagai template.
- Draf boleh memuat **baris tabungan** (pecahan Kantong Tabungan dan nominal) selain token kebutuhan; baris ini ikut dalam pemeriksaan total jatah terhadap saldo Dompet Utama (Keputusan #66).
- Saat draf disetujui, uang senilai jumlah token × nilai token dipindahkan dari Dompet Utama ke kantong tiap kebutuhan (Pindah). Total jatah token + Kantong Tekor tidak boleh melebihi saldo Dompet Utama saat itu (Keputusan #16, #5).
- Jatah menyimpan **salinan** nama, kategori, dan nilai token saat disetujui; perubahan data master kemudian tidak mengubah jatah yang sudah disetujui (Keputusan #52).
- Jatah bulan baru **tidak bisa dibuat sebelum bulan sebelumnya ditutup** (Keputusan #34).
- Saat membuat jatah, bila ada pinjaman dari Kantong Tabungan yang belum lunas, app menampilkan dialog "dikembalikan sekarang atau nanti?"; pengguna bebas memilih "nanti" (Keputusan #20).
- **Mengubah jatah di tengah bulan** (Keputusan #32):
  - Boleh menambah token atau kebutuhan baru; uang dipindahkan dari Dompet Utama.
  - Boleh mengurangi token yang belum terpakai; uang kembali ke **Dompet Utama** (bukan Kantong Sisa). Jatah tidak boleh turun di bawah jumlah token yang sudah terpakai.
  - Contoh: 30 token, 12 terpakai, paling banyak bisa dikurangi 18.

## 7. Pemakaian Token, Kembalian, dan Tekor

- Mencatat pengeluaran = memakai token dari kantong kebutuhan dan mengisi uang asli yang keluar.
- **Kembalian**: uang asli < nilai token. Selisih masuk ke Kantong Sisa (Pindah). Contoh: token 20k, bayar 17k, kembalian 3k.
- **Tekor**: uang asli > nilai token. Selisih diambil dari Kantong Tekor. Contoh: token 20k, bayar 24k, tekor 4k (Keputusan #1, #2).
- Saldo kantong kebutuhan selalu = sisa token × nilai token; selisih bayar tidak diambil dari kantong itu (Keputusan #32).
- Token yang tidak terpakai **menumpuk** selama bulan berjalan; boleh dipakai berapa pun di hari yang sama, tanpa batas harian (Keputusan #6, #39).
- **Token habis** sebelum akhir bulan: pembelian dicatat sebagai **token tambahan di luar jatah** untuk kebutuhan yang sama, bernilai sama dengan token kebutuhan itu, ditandai "bukan dari jatah" di log. Uangnya diambil dengan urutan di bagian 8 (Keputusan #33).

## 8. Penutup Kekurangan Uang dan Pinjaman dari Tabungan

Urutan tunggal untuk menutup kekurangan uang, berlaku untuk tekor per transaksi dan token tambahan (Keputusan #18, #19):

1. **Kantong Tekor**
2. **Kantong Sisa** (hanya bila Kantong Tekor sudah nol; penalangan ini ditandai di log agar terlihat bahwa tekor bulan itu melebihi rencana) (Keputusan #3)
3. **Dompet Utama** (hanya bila Kantong Sisa juga kosong)
4. **Kantong Tabungan** sebagai **pinjaman yang tercatat minus** (hanya bila ketiganya kosong)

Bila satu kantong tidak cukup untuk seluruh kekurangan, kekurangan **dipecah**: kantong itu dihabiskan dulu, lalu sisanya diambil dari kantong berikutnya dalam urutan, dan tiap bagian tercatat sebagai entri tersendiri di log (Keputusan #65). Contoh: tekor 6.000, Kantong Tekor tinggal 5.000, Kantong Sisa 3.000: 5.000 dari Kantong Tekor, 1.000 dari Kantong Sisa (penalangan).

**Pengeluaran langsung yang melebihi saldo Dompet Utama** (biaya tetap yang dibayar langsung, atau Other Keluar), Keputusan #68:

- App menampilkan **dialog** berisi kekurangan dan **saran urutan** yang sama dengan urutan di atas, tanpa Dompet Utama yang sudah terpakai habis: Kantong Tekor, Kantong Sisa, lalu Kantong Tabungan sebagai pinjaman. Saran sudah terisi di dialog dan dipecah menurut aturan di atas.
- Pengguna boleh **menerima saran** sekali ketuk, atau **mengubah sumber dan nominal tiap sumber** (kombinasi bebas); total harus pas dengan kekurangan.
- Pembayaran nyata selalu bisa dicatat; tidak ada penolakan.
- Tiap bagian tercatat di log dengan alasan (biaya tetap atau Other) dan penanda **saran diterima** atau **dipilih sendiri**; sumber dari Kantong Tabungan tetap berstatus pinjaman (#19).
- Aturan otomatis urutan penutup untuk **tekor per transaksi dan token tambahan kini selalu memakai dialog** (Keputusan #92), sama seperti langkah Kantong Tabungan (Keputusan #72).

Aturan pinjaman dari Kantong Tabungan (Keputusan #19, #42):

- Pengguna memilih pecahan tabungan yang diambil. Bila Kantong Tabungan kosong, saldo boleh minus dengan tanda jelas di layar dan di log.
- Pengambilan adalah Pindah yang ditandai sebagai minus atau utang ke tabungan, bukan penarikan biasa.
- **Saran pecahan** di dialog pinjaman (Keputusan #78): saran awal adalah **pecahan pinjaman bawaan** yang ditandai pemilik di pengaturan; bila belum ditandai, saran awal adalah **pecahan dengan saldo tersedia terbesar**. Ini **hanya saran**: pemilik bebas memilih pecahan lain, dan boleh membagi pinjaman ke beberapa pecahan `(assumed, confirm: pembagian ke beberapa pecahan mengikuti pola dialog #68)`.
- **Pengembalian berbasis input pengguna, tidak otomatis**: pengguna mencatat Pindah dari Dompet Utama ke Kantong Tabungan dan menentukan waktu serta jumlahnya. Tiga pola dibolehkan: lebih dulu sebelum jatah token, sesudah jatah token, atau dicicil.
- Tiap pengembalian mengurangi saldo minus; bisa lunas sebagian atau penuh.
- Pinjaman yang belum lunas terbawa antar bulan sampai dikembalikan.
- **Dialog sebelum meminjam** (Keputusan #72): setiap kali urutan penutup akan menyentuh Kantong Tabungan, termasuk untuk tekor per transaksi dan token tambahan, muncul dialog lebih dulu. Dialog menyebut jumlah pinjaman dan **menyarankan mengurangi jatah** kantong kebutuhan yang masih bersisa (mis. "Kantong Makan masih bersisa 3 token, 60.000"), dengan tombol cepat untuk mengurangi jatah (uang kembali ke Dompet Utama, #32), atau melanjutkan meminjam. Pinjaman selalu keputusan sadar.
- Pinjaman yang dilanjutkan dicatat bersama **keterangan kantong lain yang masih bersisa saat itu**, dan keterangan itu tampil di ringkasan Tutup Bulan untuk bahan belajar.
- Pengingat: dialog saat membuat jatah (bagian 6) dan notifikasi tiap awal bulan serta tiap 7 hari selama belum lunas, dengan pilihan tunda 7 hari (Keputusan #45).

## 9. Kantong Sisa

- Terbawa dan terakumulasi antar bulan (Keputusan #9).
- Cara memakai isinya (Keputusan #10, #36):
  - Tarik untuk membeli: **Keluar**.
  - Tarik untuk menabung: **Pindah** ke Kantong Tabungan.
  - Tarik untuk hal lain lewat Other.
  - **Pindah** ke Dompet Utama.
- Saran saat menumpuk (Keputusan #37, #50): bila saldo melewati **ambang nominal tetap yang diisi pengguna**, ada notifikasi satu kali saat melewati ambang, lalu saran muncul lagi tiap Tutup Bulan selama masih di atas ambang. Bila ambang belum diisi, saran tidak aktif.

## 10. Kantong Tabungan

- Boleh dipecah-pecah; pengguna menamai pecahan sesuai kebutuhan (per tujuan, per rekening, dll.) (Keputusan #13).
- Pecahan boleh punya target nominal dan progres (opsional), dan boleh dipindah antar pecahan (Pindah, tercatat di log) (Keputusan #41).
- Pecahan terbawa antar bulan.
- **Tampilan saat ada pinjaman** (Keputusan #73): pecahan dan Kantong Tabungan menampilkan **tiga angka sejajar**: **Seharusnya** (saldo tanpa pinjaman), **Pinjaman** (dengan tanda minus yang jelas), dan **Tersedia** (uang yang benar-benar ada). Contoh: Seharusnya 500.000 · Pinjaman −53.000 · Tersedia 447.000. Di layar sempit boleh dipadatkan menjadi satu baris, tanpa menghilangkan salah satu angka.
- **Menabung dari Dompet Utama** punya dua jalur, boleh dipakai bersamaan (Keputusan #66):
  - **Bagian dari jatah bulanan:** draf jatah boleh memuat baris tabungan (pecahan dan nominal); saat disetujui, uangnya dipindahkan dari Dompet Utama ke pecahan itu (Pindah).
  - **Kapan saja di tengah bulan:** Pindah dari Dompet Utama ke pecahan tabungan (kategori Nabung) selama saldo Dompet Utama cukup.
  - Keduanya tercatat di log. Jalur lain yang sudah ada tetap berlaku: dari Kantong Sisa (#10) dan saat Tutup Bulan (#35).

## 11. Biaya Tetap

- Kebutuhan bertipe **tetap** (kos, listrik, cicilan) punya dua cara bayar, dipilih per kebutuhan (Keputusan #27):
  - **Langsung dari Dompet Utama** sebagai Keluar, tanpa token, dibayar saat jatuh tempo.
  - **Lewat token**: jatah 1 token per bulan senilai tagihan, dengan kantong sendiri.
- Biaya tetap yang dibayar langsung dicatat **manual** saat jatuh tempo dengan nominal yang diisi bebas (Keputusan #28).
- **Jatuh tempo dan periode** (Keputusan #79): jatuh tempo ditulis sebagai **tanggal kalender**. Tagihan masuk periode bila tanggal kalender itu **jatuh di dalam periode berjalan**. Contoh: periode 25 Januari sampai 24 Februari; Kos jatuh tempo tanggal 5 jatuh pada 5 Februari, Listrik tanggal 28 jatuh pada 28 Januari, dua-duanya masuk periode ini.
  - Tanggal 29, 30, atau 31 di bulan yang lebih pendek jatuh pada hari terakhir bulan itu `(assumed, confirm)`.
  - Pemilik boleh **mengubah tanggal jatuh tempo untuk satu periode saja** bila tagihan bergeser; perubahan itu tidak mengubah data master `(assumed, confirm: perubahan per periode tercatat di log)`.
- **Dana tagihan dan reminder** (Keputusan #69): kebutuhan biaya tetap langsung boleh punya **perkiraan nominal** (opsional) dan tanggal jatuh tempo.
  - **Dana tagihan** = jumlah perkiraan nominal semua biaya tetap langsung bulan berjalan yang **belum dibayar**.
  - Uang **tidak ditahan**: seluruh saldo Dompet Utama tetap bebas dipakai.
  - Bila sebuah tindakan akan membuat saldo Dompet Utama **di bawah dana tagihan**, app menampilkan **reminder sebelum tindakan dijalankan**: tagihan apa saja yang belum dibayar, besar dana tagihan, dan saldo Dompet Utama sesudah tindakan. Pengguna memilih melanjutkan atau mengubah tindakannya (mis. memakai sumber lain).
  - Tindakan yang memicu reminder: Pindah dari Dompet Utama (ke kantong lain atau tabungan), penambahan jatah, pengeluaran langsung Other, serta tekor atau token tambahan yang mengambil dari Dompet Utama.
  - Bila pengguna melanjutkan, log menandai tindakan itu **dilanjutkan setelah reminder tagihan**.
  - **Frekuensi:** untuk tindakan beruntun, reminder muncul **sekali per hari per tagihan**. Setelah pengguna melanjutkan, reminder untuk tagihan itu baru muncul lagi keesokan harinya bila saldo Dompet Utama masih di bawah dana tagihan (Keputusan #70). Tindakan yang dilanjutkan pada hari yang sama tetap tercatat di log dengan penanda yang sama.
- Pengingat jatuh tempo dikirim H-3 dan H-0, bisa diatur per kebutuhan; bila terlewat, diingatkan H+1 lalu berhenti. Notifikasi punya tombol cepat "Catat pembayaran" yang membuka form dengan kebutuhan terisi; nominal tetap diisi pengguna dan tidak ada pencatatan otomatis (Keputusan #29, #46).

## 12. Tutup Bulan dan Riwayat

- **Definisi periode** (Keputusan #71): "bulan" adalah **periode** yang dimulai pada **tanggal mulai yang ditentukan pengguna** di pengaturan (bawaan tanggal 1) dan berakhir sehari sebelum tanggal mulai yang sama di bulan kalender berikutnya. Contoh: tanggal mulai 25, periode berjalan 25 Januari sampai 24 Februari.
  - Tanggal mulai dibatasi 1–28 `(assumed, confirm)` agar tidak bermasalah dengan bulan yang lebih pendek.
  - Perubahan tanggal mulai berlaku mulai periode berikutnya; periode yang sedang berjalan dan yang sudah ditutup tidak berubah `(assumed, confirm)`.
  - Setiap catatan masuk ke periode menurut **tanggal pencatatannya**; transaksi susulan mengikuti aturan #54.
- **Gaji yang dicatat sebelum periode lama ditutup:** gaji itu masuk periode baru menurut tanggalnya, tetapi **Tutup Bulan mengecualikan pemasukan bertanggal periode baru** saat menghitung sisa Dompet Utama yang dibagi. Jadi gaji baru tidak ikut terbagi saat menutup periode lama (Keputusan #71).

- Akhir bulan dijalankan lewat proses **Tutup Bulan manual**: app menampilkan ringkasan, lalu semua perpindahan dijalankan **setelah pengguna menyetujui** (Keputusan #34). Pengingat "waktunya tutup bulan" dikirim lewat notifikasi.
- Nasib tiap kantong saat Tutup Bulan:
  - Kantong Token: sisa token × nilai token pindah ke Kantong Sisa; kantong menjadi nol dan diisi lagi saat jatah bulan baru disetujui (Keputusan #6, #53).
  - Kantong Tekor: sisa saldo pindah ke Kantong Sisa (Keputusan #7).
  - Kantong Sisa dan Kantong Tabungan: terbawa.
  - Pinjaman dari tabungan yang belum lunas: terbawa.
  - **Dompet Utama**: sisa terbawa sebagai pilihan utama; pengguna boleh membagi sisa ke beberapa tujuan (terbawa, Kantong Sisa, Kantong Tabungan) dengan total pas dengan sisa; bagian yang tidak diisi terbawa (Keputusan #35).
- **Tagihan lewat token yang belum dibayar** (Keputusan #80): sebelum menyetujui, Tutup Bulan memperingatkan setiap biaya tetap yang dibayar lewat token tetapi belum dibayar. Pengguna memilih per tagihan: **bayar dulu** (mencatat pembayarannya, lalu lanjut) atau **lanjutkan konversi** (sisa token masuk Kantong Sisa seperti biasa, dan ringkasan menandai "belum dibayar saat periode ditutup"). Contoh: 1 token Listrik 250.000 belum dibayar; tanpa pilihan ini, 250.000 akan terhitung sebagai hasil hemat.
- **Ringkasan Tutup Bulan harus lengkap** dan disimpan sebagai riwayat yang bisa dibuka lagi (Keputusan #44). Isi: sisa token per kebutuhan, total kembalian, total tekor dan pemakaian Kantong Tekor, pinjaman belum lunas, pengeluaran per kategori, perbandingan dengan bulan lalu, saldo awal dan akhir tiap kantong, total pemasukan, penalangan antar kantong, token tambahan di luar jatah, perpindahan Dompet Utama, biaya tetap yang dibayar, serta pengambilan dan pengembalian pinjaman (dengan keterangan kantong lain yang masih bersisa saat pinjaman dilanjutkan), dan tagihan lewat token yang belum dibayar saat periode ditutup.
- Ringkasan disimpan sebagai **potret** saat bulan ditutup; angkanya tidak berubah walau ada koreksi kemudian.
- **Laporan lintas periode, versi pertama** (Keputusan #86): (A) tren per kebutuhan (token terpakai dibanding jatah, total kembalian, total tekor); (C) pola selisih (net boros atau hemat = kembalian dikurangi tekor, per kebutuhan dan total); (D) perkembangan saldo Kantong Sisa, tiap pecahan tabungan, dan pinjaman. Laporan pengeluaran per kategori (B) dan pola kekurangan (E) ditunda; B dapat dilakukan lewat ekspor CSV. Tampilan: tabel dan grafik (Keputusan #87); dibangun di Rilis 3 (Keputusan #89).
- Ringkasan tiap periode dapat **diekspor ke CSV** dan **ke bentuk yang mudah dibaca** (PDF `(assumed, confirm: format PDF; pilihan pemilik berbunyi "mis. PDF")`) (Keputusan #83). Isi ekspor sama dengan potret yang tersimpan.
- **Bulan yang sudah ditutup terkunci.** Transaksi susulan dicatat di bulan berjalan sebagai koreksi dengan keterangan tanggal aslinya dan ditandai jelas sebagai "susulan" (Keputusan #54).
- **Susulan di laporan** (Keputusan #88): angka dasar laporan memakai **periode pencatatan**, sehingga angka periode yang sudah ditutup cocok dengan potret ringkasannya. Sel yang memuat catatan susulan **ditandai**, dan ada tombol **"tampilkan menurut tanggal kejadian"** untuk melihat gambaran yang lebih akurat. Contoh: makan 30 Desember dengan tekor 5.000, dicatat 3 Januari; angka dasar menampilkannya di Januari dengan penanda "susulan", dan di Desember bila tombol tanggal kejadian dipakai.

## 13. Log Perpindahan Dana

- Log bersifat **append-only**: entri tidak diedit atau dihapus. Koreksi dilakukan dengan entri pembalik yang merujuk entri aslinya (Keputusan #52).
- Setiap entri minimal memuat: waktu, jenis peristiwa, kantong asal, kantong tujuan, nominal, alasan, referensi pemicu, periode (bulan), dan id kebutuhan terkait (Keputusan #8, #52).
- Peristiwa yang dicatat: kembalian, tekor, penalangan antar kantong, token tambahan di luar jatah, pembuatan dan perubahan jatah, konversi sisa token, pemindahan sisa Kantong Tekor, penarikan dari Kantong Sisa, perpindahan antar pecahan tabungan, pengambilan dan pengembalian pinjaman, pembagian sisa Dompet Utama, pencatatan susulan.
- Saldo kantong bisa dihitung ulang dari log untuk memeriksa konsistensi.
- Tampilan: satu daftar kronologis dengan filter minimal (kantong, jenis transaksi, bulan), ditambah tab riwayat di setiap kantong (Keputusan #43).
- **Cadangan** (Keputusan #82): riwayat dilindungi dari kehilangan data dengan dua cara sekaligus:
  - **Otomatis harian di server**: salinan database dibuat tiap hari dan disimpan di VPS serta **di luar VPS**.
  - **Manual lewat app**: tombol "Unduh cadangan" yang memberi pemilik seluruh data kapan pun diminta (mis. sebelum Tutup Bulan atau sebelum memperbarui app).
  - **Pemulihan dari cadangan harus diuji** sebelum app dipakai untuk data nyata.
  - Detail (Keputusan #90): salinan otomatis disimpan 30 hari; salinan di luar VPS ke Google Drive atau Dropbox; unduhan manual dalam dua format (dump SQL terkompres .sql.gz dan ZIP berisi CSV per tabel); email ke pemilik bila cadangan otomatis gagal.
- **Ekspor riwayat** (Keputusan #83): pemilik dapat mengekspor **log perpindahan** ke berkas **CSV** yang bisa dibuka di spreadsheet, dengan pilihan rentang periode. Ekspor tidak mengubah data apa pun.

## 14. Notifikasi

- Kanal: **di dalam app** (dengan status baru/dibaca) dan **email lewat SMTP**. Tidak ada push ke perangkat (Keputusan #22, #51).
- Notifikasi hanya memberi tahu; log perpindahan dana tetap catatan sumber kebenaran (Keputusan #21).
- Jenis dikelompokkan: **Pinjaman, Token, Kantong, Biaya Tetap, Jadwal** (termasuk Tutup Bulan) (Keputusan #49). Daftar jenis dan kelompok disimpan sebagai data.
- Pengaturan dua level: kelompok sebagai dasar, jenis bisa di-override. Pilihan per jenis: mati, di dalam app saja, atau di dalam app + email. Jenis yang tidak di-override mengikuti kelompoknya (Keputusan #23, #24).
- **Ambang** (mis. token tinggal sedikit) diatur per kebutuhan, satuan dipilih pengguna (persentase dari jatah bulan itu atau jumlah token); bila tidak diisi, dipakai nilai bawaan persentase dari jenis notifikasi. Angka bawaan diisi pengguna lewat konfigurasi, bukan ditanam di kode (Keputusan #25, #26, #48).
- **Token tinggal sedikit**: satu notifikasi per kebutuhan per bulan saat melewati ambang. **Token habis**: satu notifikasi terpisah saat token nol (Keputusan #55).
- **Email**: jenis penting dikirim langsung satu per satu, jenis lain digabung menjadi ringkasan harian. Jenis penting dapat diatur per jenis. Isi email boleh memuat nominal terkait notifikasi, tetapi tidak total saldo keseluruhan (Keputusan #47, #56).
- Pencegahan pengiriman berulang: satu pengingat per jenis per periode (Keputusan #22).
- **Jam pengiriman dan zona waktu** (Keputusan #81): pemilik mengisi **satu zona waktu** dan **satu jam pengiriman bawaan** di pengaturan, dipakai untuk semua pengingat dan ringkasan harian. Pemilik boleh **mengubah jam untuk jenis tertentu** (mis. ringkasan harian malam, pengingat jatuh tempo pagi). Tidak ada nilai bawaan zona waktu; pemilik mengisinya.
  - Zona waktu pemilik juga dipakai untuk hal yang bergantung pada hari: batas hari untuk H-3 dan H-0, "sekali per hari" pada reminder dana tagihan (#70), dan tanggal periode (#71) `(assumed, confirm)`.

## Glosarium

- **Token**: satuan nilai tetap per kebutuhan (mis. 1 token Makan = 20k).
- **Kebutuhan**: data master yang melekat pada nilai token, kategori, dan atribut lain.
- **Jatah**: jumlah token per kebutuhan untuk satu bulan.
- **Kembalian**: selisih bila uang yang keluar lebih kecil dari nilai token; masuk Kantong Sisa.
- **Tekor**: selisih bila uang yang keluar lebih besar dari nilai token; ditutup dari Kantong Tekor.
- **Token tambahan di luar jatah**: pemakaian token setelah jatah bulan itu habis.
- **Pindah**: perpindahan uang antar kantong tanpa mengubah total uang.
- **Tutup Bulan**: proses manual akhir bulan yang menampilkan ringkasan dan menjalankan perpindahan setelah disetujui.

## 15. Lampiran: Riwayat Keputusan

Bernomor dan hanya bertambah. Koreksi adalah entri baru yang mengutip entri lama. Nomor #1–#56 mengikuti [catatan diskusi awal](../catatan-diskusi.md); tanggal tepat per keputusan tidak tercatat, seluruhnya diputuskan pada sesi 2026-11-29 s.d. 2026-12-01 oleh pemilik. Keputusan yang pernah berubah ditandai.

1. Kembalian masuk ke satu kantong bersama bernama Kantong Sisa (bukan per kategori). Saldo Kantong Sisa murni hasil hemat; tekor biasa tidak memotongnya (bagian 3, 7).
2. Tekor diambil dari Kantong Tekor, anggaran sendiri yang disiapkan di awal bulan (bagian 3, 7).
3. Kantong Sisa boleh menalangi Kantong Tekor hanya bila Kantong Tekor sudah nol; penalangan ditandai di log (bagian 8).
4. Token dibuat per bulan dari kebutuhan sebagai data master (bagian 5, 6).
5. Isi Kantong Tekor dibuat seperti kebutuhan biasa di data master, nilainya bebas diatur tiap bulan; ikut dalam total jatah dan memerlukan penanda tipe khusus (bagian 3, 6).
6. Token tidak terpakai menumpuk selama bulan berjalan; sisa akhir bulan dikonversi ke nilai uang dan masuk Kantong Sisa. _Pelaksanaannya diubah oleh #34 (manual, bukan otomatis)._
7. Sisa Kantong Tekor akhir bulan masuk Kantong Sisa. _Pelaksanaannya diubah oleh #34._
8. Semua perpindahan dana antar kantong wajib tercatat di log; saldo dapat dihitung ulang dari log (bagian 13). _Pernyataan "proses otomatis akhir bulan ditulis ke log" diubah oleh #34._
9. Saldo Kantong Sisa terbawa dan terakumulasi antar bulan; ada fitur tarik (bagian 9).
10. Penarikan dari Kantong Sisa fleksibel menurut tujuan: membeli (Keluar), menabung (Pindah), lain-lain (bagian 9).
11. Pencatatan uang dua lapis: lapis pertama, lapis kedua Kategori dengan Other bertulisan bebas yang wajib memilih sisi. _Lapis pertama dinamai ulang dan diperluas oleh #14; contoh "Nabung = masuk" dikoreksi oleh #14._
12. Tabungan adalah kantong ketiga bernama Kantong Tabungan, dilacak app dan tercatat di log (bagian 10).
13. Pecahan Kantong Tabungan bersifat bebas, dinamai pengguna (bagian 10).
14. Lapis pertama bernama Jenis Transaksi dengan tiga nilai Masuk, Keluar, Pindah, dilihat dari total uang (bagian 4). Mengoreksi #11.
15. Ada Dompet Utama yang menampung gaji sebelum dibagi (bagian 3).
16. Jatah token memindahkan uang nyata dari Dompet Utama ke kantong token (bagian 6).
17. Kantong token dibuat per kebutuhan (bagian 3, 5).
18. Urutan tunggal penutup kekurangan: Kantong Tekor, Kantong Sisa, Dompet Utama; berlaku untuk tekor per transaksi dan token habis (bagian 8). _Sempat tercatat "Kantong Tekor lalu Dompet Utama", lalu dikoreksi pada hari yang sama agar selaras dengan #3._
19. Bila ketiganya kosong, kekurangan diambil dari Kantong Tabungan sebagai pinjaman tercatat minus; pengembalian manual berbasis input pengguna dengan tiga pola (bagian 8).
20. Pinjaman belum lunas diingatkan lewat dialog saat membuat jatah dan lewat notifikasi (bagian 6, 8).
21. Sistem notifikasi umum yang dapat dipakai untuk banyak kebutuhan (bagian 14).
22. Notifikasi lewat dua kanal: di dalam app dan email SMTP; butuh backend dan penjadwal; kredensial SMTP di konfigurasi server (bagian 14).
23. Notifikasi diatur per jenis dengan nilai bawaan (bagian 14).
24. Pengaturan dua level (kelompok dan jenis); konfigurasi yang bisa diubah pengguna disimpan di database, rahasia di konfigurasi server (bagian 14).
25. Ambang notifikasi diatur per kebutuhan dengan nilai bawaan dari jenis notifikasi (bagian 14).
26. Satuan ambang dipilih pengguna per kebutuhan: persentase atau jumlah token (bagian 14).
27. Biaya tetap bertipe "tetap" di data master dengan dua cara bayar dipilih per kebutuhan (bagian 11).
28. Biaya tetap yang dibayar langsung dicatat manual saat jatuh tempo dengan nominal bebas (bagian 11).
29. Pengingat jatuh tempo biaya tetap dengan tombol cepat "Catat pembayaran"; pencatatan tetap manual (bagian 11).
30. Satu kebutuhan satu nilai token; tingkat berbeda dibuat sebagai kebutuhan terpisah (bagian 5).
31. Jatah bulanan dari draf dengan tiga sumber; salin bulan lalu jadi pilihan utama (bagian 6).
32. Jatah bisa ditambah dan dikurangi di tengah bulan; pengurangan kembali ke Dompet Utama dan dibatasi pada token yang belum terpakai (bagian 6).
33. Pembelian saat token habis dicatat sebagai token tambahan di luar jatah (bagian 7).
34. Akhir bulan lewat Tutup Bulan manual dengan ringkasan dan pengingat; jatah baru tidak bisa dibuat sebelum bulan lalu ditutup (bagian 12). Mengubah pelaksanaan #6, #7, #8 dari otomatis menjadi manual.
35. Sisa Dompet Utama terbawa sebagai pilihan utama, boleh dibagi ke beberapa tujuan saat Tutup Bulan (bagian 12).
36. Isi Kantong Sisa boleh dipindah ke Dompet Utama (bagian 9).
37. Saran saat Kantong Sisa menumpuk, lewat notifikasi dan di layar Tutup Bulan, dengan ambang nominal tetap (bagian 9).
38. Field final data master kebutuhan, ditambah field kenyamanan (bagian 5).
39. Memakai banyak token sekaligus dibebaskan tanpa batas harian (bagian 7).
40. Draf jatah bulanan bisa disimpan dan dilanjutkan (bagian 6).
41. Pecahan tabungan punya target nominal dan progres opsional, dan boleh dipindah antar pecahan (bagian 10).
42. Pinjaman tabungan: pengguna memilih pecahan; tabungan kosong boleh minus dengan tanda jelas (bagian 8).
43. Log: satu daftar kronologis dengan filter, ditambah tab riwayat per kantong (bagian 13).
44. Ringkasan Tutup Bulan harus lengkap dan disimpan sebagai riwayat potret (bagian 12).
45. Pengingat pinjaman: awal bulan dan tiap 7 hari selama belum lunas, tunda 7 hari (bagian 8).
46. Pengingat jatuh tempo: H-3 dan H-0, bisa diatur per kebutuhan; bila terlewat H+1 lalu berhenti (bagian 11).
47. Isi email boleh memuat nominal terkait notifikasi, tanpa total saldo (bagian 14).
48. Angka bawaan ambang diisi pengguna lewat konfigurasi, tidak ditanam di kode (bagian 14).
49. Kelompok notifikasi: Pinjaman, Token, Kantong, Biaya Tetap, Jadwal (bagian 14).
50. Ambang saran Kantong Sisa yang belum diisi: saran tidak aktif (bagian 9).
51. Satu akun dulu, desain siap multiuser; bentuk app web responsif + PWA; backend dibutuhkan; tanpa push (bagian 2, 14).
52. Prinsip utama riwayat: log append-only, tiap entri mencatat periode dan kebutuhan, jatah menyimpan salinan nilai, tanpa hapus permanen, ringkasan potret, saldo bisa dihitung ulang dari log (bagian 1, 5, 12, 13).
53. Kantong token yang sama dipakai terus antar bulan; riwayat dijaga oleh pengaman di #52 (bagian 12).
54. Bulan yang sudah ditutup terkunci; transaksi susulan dicatat di bulan berjalan dengan tanggal asli dan ditandai "susulan" (bagian 12). Laporan acuan utama (tanggal kejadian atau bulan pencatatan) belum diputuskan.
55. Pemicu token tinggal sedikit sekali per kebutuhan per bulan, dan notifikasi habis terpisah (bagian 14).
56. Email: jenis penting langsung satu per satu, lainnya digabung ringkasan harian (bagian 14).
57. 2026-12-01 — Nama proyek **Kantong Ajaib**; deskripsi: app web untuk mencatat pemasukan dan pengeluaran pribadi dengan sistem token per kebutuhan, lengkap dengan riwayat untuk belajar mengelola keuangan (bagian 1).
58. 2026-12-01 — Bentuk app: SPA penuh + PWA, **online-first**: membaca bisa dari cache, mencatat butuh koneksi; kerja offline penuh di luar lingkup awal (bagian 14, ADR-001).
59. 2026-12-01 — Backend **Laravel** sebagai API dengan **MySQL** (sudah terpasang di lokal dan VPS); front-end **React + TypeScript**; satu repo (`backend/`, `frontend/`), satu server; seluruh aturan bisnis berada di server (ADR-001).
60. 2026-12-01 — Tujuan sekunder proyek: belajar React dan TypeScript dari kebutuhan sendiri. Pengerjaan ramah pemula: mulai dari layar baca, lalu formulir sederhana, lalu aksi yang mengubah data (AGENTS.md).
61. 2026-12-01 — Dikerjakan sendirian oleh pemilik dibantu Claude Code dan Copilot; pemilik memutuskan dan mereview sendiri; tidak ada klien atau pihak luar; bahasa dokumen Indonesia.
62. 2026-12-01 — Version control: repo lokal di `main`, remote GitHub (`ferdyhape/Kantong-Ajaib`), strategi `main` + `develop` + branch fitur. Alur review: digabung sendiri tanpa pull request (dikonfirmasi #93).
63. 2026-12-01 — Paket dokumen opsional yang dipilih: data-model, flows, design-system, copilot. Paket uat, server-access, audit, review-package tidak dipilih.
64. 2026-12-01 — Tidak ada push notifikasi; notifikasi hanya di dalam app dan email.
65. 2026-12-01 — Penutup kekurangan **dipecah** bila satu kantong tidak cukup: kantong dihabiskan dulu sebelum lanjut ke kantong berikutnya, tiap bagian jadi entri log sendiri (bagian 8). Melengkapi #18; menjawab O7 dan mengonfirmasi asumsi simulasi.
66. 2026-12-01 — Menabung dari Dompet Utama: dua jalur sekaligus. (a) Baris tabungan di draf jatah bulanan, dipindahkan saat jatah disetujui; (b) Pindah dari Dompet Utama ke pecahan tabungan kapan saja di tengah bulan selama saldo cukup. Menjawab O8; melengkapi #10 dan #35 (bagian 6, 10).
67. 2026-12-01 — Saldo awal dicatat sebagai Masuk dengan kategori **Saldo Awal** ke Dompet Utama, tidak dihitung sebagai pemasukan di ringkasan bulanan, lalu dibagi lewat jalur biasa (baris tabungan dan token di draf jatah, atau Pindah ke pecahan tabungan). Contoh pemilik: 10.000.000 dibagi 5.000.000 tabungan, 2.000.000 Dana Darurat, 3.000.000 token. Menjawab O9 (bagian 4).
68. 2026-12-01 — Pengeluaran langsung (biaya tetap atau Other Keluar) yang melebihi saldo Dompet Utama: dialog dengan **saran urutan** (Kantong Tekor, Kantong Sisa, Kantong Tabungan sebagai pinjaman); pengguna menerima sekali ketuk atau mengubah sumber dan nominal bebas; tidak ada penolakan; log menandai saran diterima atau dipilih sendiri. Tekor per transaksi dan token tambahan semula otomatis, diubah menjadi dialog di #92. Menjawab O10 (bagian 8).
69. 2026-12-01 — Dana tagihan: biaya tetap langsung punya perkiraan nominal opsional; dana tagihan = jumlah perkiraan tagihan bulan berjalan yang belum dibayar. Uang **tidak ditahan** dan **tidak dibiarkan diam**: tindakan yang akan membuat saldo Dompet Utama di bawah dana tagihan memunculkan **reminder sebelum dijalankan**, pengguna memutuskan; log menandai "dilanjutkan setelah reminder tagihan". Jalan tengah antara opsi A (dibiarkan) dan B (ditahan). Menjawab O11 (bagian 11).
70. 2026-12-01 — Frekuensi reminder dana tagihan: **sekali per hari per tagihan**; tindakan yang dilanjutkan di hari yang sama tetap di-log dengan penanda "dilanjutkan setelah reminder tagihan". Menjawab O15 (bagian 11).
71. 2026-12-01 — Periode: pengguna menentukan tanggal mulai periode di pengaturan (bawaan tanggal 1; dibatasi 1–28, dikonfirmasi #93); periode berjalan dari tanggal itu sampai sehari sebelum tanggal yang sama bulan berikutnya. Gaji yang dicatat sebelum periode lama ditutup masuk periode baru menurut tanggalnya, dan Tutup Bulan mengecualikannya dari sisa Dompet Utama yang dibagi. Menjawab O12 (bagian 12).
72. 2026-12-01 — Dialog sebelum meminjam dari Kantong Tabungan: setiap kali urutan penutup akan menyentuh tabungan (termasuk tekor otomatis dan token tambahan), muncul dialog dengan saran mengurangi jatah kantong kebutuhan yang masih bersisa; pinjaman yang dilanjutkan dicatat dengan keterangan kantong yang masih bersisa, dan keterangan itu tampil di ringkasan Tutup Bulan. Menjawab O13; menjadi pengecualian atas asumsi tekor otomatis di #68 (bagian 8, 12).
73. 2026-12-01 — Tampilan saldo tabungan saat ada pinjaman: tiga angka sejajar **Seharusnya · Pinjaman (minus, jelas) · Tersedia**; boleh dipadatkan menjadi satu baris di layar sempit. Menjawab O14; memperjelas #19 dan #42 (bagian 10).
74. 2026-12-01 — Daftar modul PRD dikonfirmasi: 01 Data master, 02 Kantong dan log, 03 Jatah token bulanan, 04 Pencatatan transaksi, 05 Penutup kekurangan dan pinjaman, 06 Kantong Sisa dan Tabungan, 07 Biaya tetap, 08 Tutup Bulan dan riwayat, 09 Notifikasi, 10 Akun dan pengaturan (modul baru). Modul 11 Laporan ditunda sampai O2 dijawab. Menjawab O6 (bagian daftar modul).
75. 2026-12-01 — Lingkup rilis bertahap tiga tahap: Rilis 1 (modul 10, 01, 02, 03, 04, 05, 06), Rilis 2 (modul 07 dan 08, sebelum periode pertama berakhir), Rilis 3 (modul 09). Menjawab O6.
76. 2026-12-01 — Login dengan email dan kata sandi; akun pertama dibuat lewat perintah di server, tanpa halaman pendaftaran; lupa kata sandi dipulihkan lewat perintah di server. Pengaturan ulang lewat email baru dipertimbangkan di Rilis 3. Menjawab O16 (bagian 2).
77. 2026-12-01 — Kategori awal (seed): kategori yang dibutuhkan aturan (Gaji, Saldo Awal, Nabung, Other) ditambah contoh umum siap pakai kategori Keluar (Makan, Transport, Sewa, Tagihan, Beli, Hiburan, Kesehatan) yang boleh diubah atau diarsipkan. Menjawab O17 (bagian 4).
78. 2026-12-01 — Saran pecahan di dialog pinjaman: pecahan pinjaman bawaan yang ditandai pemilik, dengan cadangan pecahan bersaldo tersedia terbesar bila belum ditandai. Hanya saran; pemilik bebas memilih pecahan lain (dan boleh membagi ke beberapa pecahan `(assumed, confirm)`). Menjawab O18 (bagian 8).
79. 2026-12-01 — Jatuh tempo biaya tetap berupa tanggal kalender; tagihan masuk periode bila tanggal itu jatuh di dalam periode berjalan; pemilik boleh mengubah tanggal untuk satu periode saja (gabungan opsi A dan C). Tanggal 29–31 di bulan pendek jatuh di hari terakhir bulan `(assumed, confirm)`. Menjawab O19 (bagian 11).
80. 2026-12-01 — Tagihan biaya tetap lewat token yang belum dibayar saat Tutup Bulan: peringatan sebelum menyetujui; pengguna memilih per tagihan bayar dulu atau lanjutkan konversi ke Kantong Sisa; konversi yang dilanjutkan ditandai di ringkasan "belum dibayar saat periode ditutup". Menjawab O20 (bagian 12).
81. 2026-12-01 — Jam pengiriman: satu zona waktu dan satu jam bawaan yang diisi pemilik di pengaturan untuk semua pengingat dan ringkasan harian, dengan kemungkinan mengubah jam per jenis (gabungan opsi A dan B). Tidak ada nilai bawaan zona waktu. Zona waktu juga dipakai untuk batas hari `(assumed, confirm)`. Menjawab O21 (bagian 14).
82. 2026-12-01 — Cadangan riwayat: otomatis harian di server (disimpan di VPS dan di luar VPS) dan manual lewat tombol "Unduh cadangan" di app (gabungan opsi A dan B); pemulihan wajib diuji sebelum data nyata. Detail: lihat #90. Menjawab bagian cadangan dari O5 (bagian 13).
83. 2026-12-01 — Ekspor riwayat: log perpindahan ke CSV dengan pilihan rentang periode, serta ringkasan tiap periode ke CSV dan ke bentuk yang mudah dibaca (PDF `(assumed, confirm)`); gabungan opsi B dan C. Menjawab bagian ekspor dari O5 (bagian 12, 13).
84. 2026-12-01 — Teks Other: app menyarankan teks yang pernah dipakai dan menyediakan pintasan "Jadikan kategori" untuk entri berikutnya; entri lama tidak diubah (log append-only). Tanpa pengingat otomatis. Menjawab O3 (bagian 4).
85. 2026-12-01 — Gaji dicatat manual (Masuk kategori Gaji, tanggal dan nominal sebenarnya), dengan pengingat dan tombol cepat "Catat gaji" yang berasal dari tanggal gajian dan perkiraan nominal di pengaturan; tanpa pencatatan otomatis (gabungan opsi A dan B). Menjawab O4 (bagian 4, 14).
86. 2026-12-01 — Isi laporan versi pertama: tren per kebutuhan lintas periode (A), pola selisih (C), dan perkembangan saldo Kantong Sisa, tabungan, serta pinjaman (D). Laporan pengeluaran per kategori (B) dan pola kekurangan (E) ditunda. Menjawab bagian isi dari O2 (bagian 12).
87. 2026-12-01 — Bentuk tampilan laporan: tabel dan grafik (opsi B), bukan tabel saja. Pustaka grafik adalah dependensi baru yang belum dipilih dan perlu konfirmasi pemilik. Menjawab bagian bentuk dari O2 (bagian 12).
98. 2026-12-01 — Lingkup Fase 2: data master (kategori, kebutuhan) dan kantong sekaligus; arsip kebutuhan yang masih punya jatah di periode berjalan diizinkan, berlaku mulai jatah berikutnya. Saldo awal, gaji, dan Pindah menunggu Fase 5; Kantong Sisa/Tabungan menunggu Fase 3.
97. 2026-12-01 — Pengguna dapat mengatur tampilan di Pengaturan > Tampilan: tema, font (10 pilihan, Poppins bawaan), ukuran teks, kepadatan, kebulatan sudut, warna aksen, dan kurangi gerakan. Semua disimpan di localStorage perangkat, bukan di server (assumed, confirm: daftar pilihan dan nilai bawaan).
96. 2026-12-01 — Gaya UI didekatkan ke referensi: gradasi halus pada aksen, kartu berwarna untuk sorotan, sudut lebih bulat (radius 20), bayangan lembut; merevisi bagian 'tanpa gradasi/bayangan' pada #95. Tanpa kaca buram.
95. 2026-12-01 — Arah UI/UX dikonfirmasi: tema terang dan gelap sejak awal, aksen biru-indigo, mobile-first, tampilan datar tanpa gradasi/kaca/bayangan, token dari referensi di docs/frontend-reference (detail di architecture/04-design-system.md).
94. 2026-12-01 — Stack Fase 0 dikonfirmasi: Laravel 13 (PHP 8.3), Vite + React 19 + TypeScript dengan TanStack Query, React Router, vite-plugin-pwa; autentikasi Sanctum sesi cookie; alat uji Pest dan Vitest + React Testing Library; pustaka PDF ditunda; backend dan frontend di-scaffold sekaligus. Melengkapi #57-#64.
93. 2026-12-01 — Rumusan Pernyataan Masalah di PRD, alur review (digabung sendiri tanpa pull request), dan tanggal mulai periode 1-28 yang berlaku mulai periode berikutnya dikonfirmasi pemilik. Mengonfirmasi asumsi pada #62 dan #71.
92. 2026-12-01 — Tekor per transaksi dan token tambahan **selalu memakai dialog** dengan saran urutan penutup yang sama seperti #68 (Kantong Tekor, Kantong Sisa, Kantong Tabungan); tidak ada lagi penutupan otomatis tanpa dialog. Mengubah asumsi di #68 dan #72.
91. 2026-12-01 — Nominal uang disimpan dengan **dua digit desimal (sen)**, bukan bilangan bulat rupiah; nilai token tetap harus positif. Pustaka grafik laporan: **Chart.js dengan react-chartjs-2** (menjawab O2).
90. 2026-12-01 — Detail cadangan: salinan otomatis harian disimpan 30 hari saja (tanpa salinan bulanan); salinan di luar VPS ke Google Drive atau Dropbox (pilih salah satu saat Fase 0); unduhan manual tersedia dalam dua format, dump SQL terkompres (.sql.gz) dan ZIP berisi CSV per tabel; pemilik diberi tahu lewat email bila cadangan otomatis gagal. Melengkapi #82. Menjawab O22. Catatan: pemberitahuan email gagal-cadangan memakai SMTP di luar modul 09 (Rilis 4), jadi perlu mekanisme sendiri sebelum Rilis 4 (assumed, confirm).
89. 2026-12-01 — Urutan rilis diubah menjadi empat tahap: modul 11 (laporan) di **Rilis 3** dan modul 09 (notifikasi) bergeser ke **Rilis 4**, karena fungsi pokok app adalah belajar dari riwayat (#52). Mengubah #75. Sebelum Rilis 4, pengingat hanya berupa penanda di layar. Menjawab bagian rilis dari O2.
88. 2026-12-01 — Laporan acuan untuk catatan susulan: angka dasar menurut periode pencatatan (cocok dengan potret ringkasan), sel yang memuat susulan ditandai, dan tombol "tampilkan menurut tanggal kejadian" (gabungan opsi A dan B). Melengkapi #54. Menjawab O1 (bagian 12).
