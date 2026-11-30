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
- Menabung dari Kantong Sisa ke Kantong Tabungan adalah **Pindah**, bukan Masuk (koreksi atas Keputusan #11).
- Pemasukan non-gaji boleh dicatat lewat Other atau kategori Masuk lainnya.

## 5. Kebutuhan dan Token

- **Kebutuhan** adalah data master (Keputusan #4, #38): nama, kategori, nilai per token, tipe (tetap atau fleksibel), cara bayar (untuk tipe tetap), tanggal jatuh tempo (untuk tipe tetap), ambang notifikasi (satuan + nilai, opsional), penanda khusus untuk Kantong Tekor, ditambah field kenyamanan (catatan, ikon atau warna, urutan tampil).
- **Satu kebutuhan punya satu nilai token.** Tingkat nilai berbeda dibuat sebagai kebutuhan terpisah (mis. Makan Hemat 15k dan Makan Normal 25k) (Keputusan #30).
- Tiap kebutuhan punya kantong, jatah, dan ambang notifikasi sendiri.
- Kebutuhan, kantong, dan pecahan tidak dihapus permanen; hanya dinonaktifkan atau diarsipkan (Keputusan #52).

## 6. Jatah Token Bulanan

- Jatah dibuat dari **draf** yang bisa disimpan dan dilanjutkan sebelum disetujui (Keputusan #31, #40).
- Sumber draf: **dari nol**, **salin bulan lalu**, atau **template**. Bila bulan lalu dan template sama-sama ada, salin bulan lalu menjadi pilihan utama (Keputusan #31).
- Pengguna bisa menyimpan jatah apa pun sebagai template.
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

Aturan pinjaman dari Kantong Tabungan (Keputusan #19, #42):

- Pengguna memilih pecahan tabungan yang diambil. Bila Kantong Tabungan kosong, saldo boleh minus dengan tanda jelas di layar dan di log.
- Pengambilan adalah Pindah yang ditandai sebagai minus atau utang ke tabungan, bukan penarikan biasa.
- **Pengembalian berbasis input pengguna, tidak otomatis**: pengguna mencatat Pindah dari Dompet Utama ke Kantong Tabungan dan menentukan waktu serta jumlahnya. Tiga pola dibolehkan: lebih dulu sebelum jatah token, sesudah jatah token, atau dicicil.
- Tiap pengembalian mengurangi saldo minus; bisa lunas sebagian atau penuh.
- Pinjaman yang belum lunas terbawa antar bulan sampai dikembalikan.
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

## 11. Biaya Tetap

- Kebutuhan bertipe **tetap** (kos, listrik, cicilan) punya dua cara bayar, dipilih per kebutuhan (Keputusan #27):
  - **Langsung dari Dompet Utama** sebagai Keluar, tanpa token, dibayar saat jatuh tempo.
  - **Lewat token**: jatah 1 token per bulan senilai tagihan, dengan kantong sendiri.
- Biaya tetap yang dibayar langsung dicatat **manual** saat jatuh tempo dengan nominal yang diisi bebas (Keputusan #28).
- Pengingat jatuh tempo dikirim H-3 dan H-0, bisa diatur per kebutuhan; bila terlewat, diingatkan H+1 lalu berhenti. Notifikasi punya tombol cepat "Catat pembayaran" yang membuka form dengan kebutuhan terisi; nominal tetap diisi pengguna dan tidak ada pencatatan otomatis (Keputusan #29, #46).

## 12. Tutup Bulan dan Riwayat

- Akhir bulan dijalankan lewat proses **Tutup Bulan manual**: app menampilkan ringkasan, lalu semua perpindahan dijalankan **setelah pengguna menyetujui** (Keputusan #34). Pengingat "waktunya tutup bulan" dikirim lewat notifikasi.
- Nasib tiap kantong saat Tutup Bulan:
  - Kantong Token: sisa token × nilai token pindah ke Kantong Sisa; kantong menjadi nol dan diisi lagi saat jatah bulan baru disetujui (Keputusan #6, #53).
  - Kantong Tekor: sisa saldo pindah ke Kantong Sisa (Keputusan #7).
  - Kantong Sisa dan Kantong Tabungan: terbawa.
  - Pinjaman dari tabungan yang belum lunas: terbawa.
  - **Dompet Utama**: sisa terbawa sebagai pilihan utama; pengguna boleh membagi sisa ke beberapa tujuan (terbawa, Kantong Sisa, Kantong Tabungan) dengan total pas dengan sisa; bagian yang tidak diisi terbawa (Keputusan #35).
- **Ringkasan Tutup Bulan harus lengkap** dan disimpan sebagai riwayat yang bisa dibuka lagi (Keputusan #44). Isi: sisa token per kebutuhan, total kembalian, total tekor dan pemakaian Kantong Tekor, pinjaman belum lunas, pengeluaran per kategori, perbandingan dengan bulan lalu, saldo awal dan akhir tiap kantong, total pemasukan, penalangan antar kantong, token tambahan di luar jatah, perpindahan Dompet Utama, biaya tetap yang dibayar, serta pengambilan dan pengembalian pinjaman.
- Ringkasan disimpan sebagai **potret** saat bulan ditutup; angkanya tidak berubah walau ada koreksi kemudian.
- **Bulan yang sudah ditutup terkunci.** Transaksi susulan dicatat di bulan berjalan sebagai koreksi dengan keterangan tanggal aslinya dan ditandai jelas sebagai "susulan" (Keputusan #54).

## 13. Log Perpindahan Dana

- Log bersifat **append-only**: entri tidak diedit atau dihapus. Koreksi dilakukan dengan entri pembalik yang merujuk entri aslinya (Keputusan #52).
- Setiap entri minimal memuat: waktu, jenis peristiwa, kantong asal, kantong tujuan, nominal, alasan, referensi pemicu, periode (bulan), dan id kebutuhan terkait (Keputusan #8, #52).
- Peristiwa yang dicatat: kembalian, tekor, penalangan antar kantong, token tambahan di luar jatah, pembuatan dan perubahan jatah, konversi sisa token, pemindahan sisa Kantong Tekor, penarikan dari Kantong Sisa, perpindahan antar pecahan tabungan, pengambilan dan pengembalian pinjaman, pembagian sisa Dompet Utama, pencatatan susulan.
- Saldo kantong bisa dihitung ulang dari log untuk memeriksa konsistensi.
- Tampilan: satu daftar kronologis dengan filter minimal (kantong, jenis transaksi, bulan), ditambah tab riwayat di setiap kantong (Keputusan #43).

## 14. Notifikasi

- Kanal: **di dalam app** (dengan status baru/dibaca) dan **email lewat SMTP**. Tidak ada push ke perangkat (Keputusan #22, #51).
- Notifikasi hanya memberi tahu; log perpindahan dana tetap catatan sumber kebenaran (Keputusan #21).
- Jenis dikelompokkan: **Pinjaman, Token, Kantong, Biaya Tetap, Jadwal** (termasuk Tutup Bulan) (Keputusan #49). Daftar jenis dan kelompok disimpan sebagai data.
- Pengaturan dua level: kelompok sebagai dasar, jenis bisa di-override. Pilihan per jenis: mati, di dalam app saja, atau di dalam app + email. Jenis yang tidak di-override mengikuti kelompoknya (Keputusan #23, #24).
- **Ambang** (mis. token tinggal sedikit) diatur per kebutuhan, satuan dipilih pengguna (persentase dari jatah bulan itu atau jumlah token); bila tidak diisi, dipakai nilai bawaan persentase dari jenis notifikasi. Angka bawaan diisi pengguna lewat konfigurasi, bukan ditanam di kode (Keputusan #25, #26, #48).
- **Token tinggal sedikit**: satu notifikasi per kebutuhan per bulan saat melewati ambang. **Token habis**: satu notifikasi terpisah saat token nol (Keputusan #55).
- **Email**: jenis penting dikirim langsung satu per satu, jenis lain digabung menjadi ringkasan harian. Jenis penting dapat diatur per jenis. Isi email boleh memuat nominal terkait notifikasi, tetapi tidak total saldo keseluruhan (Keputusan #47, #56).
- Pencegahan pengiriman berulang: satu pengingat per jenis per periode (Keputusan #22).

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
62. 2026-12-01 — Version control: repo lokal di `main`, remote GitHub (`ferdyhape/Kantong-Ajaib`), strategi `main` + `develop` + branch fitur. Alur review: digabung sendiri tanpa pull request `(assumed, confirm)`.
63. 2026-12-01 — Paket dokumen opsional yang dipilih: data-model, flows, design-system, copilot. Paket uat, server-access, audit, review-package tidak dipilih.
64. 2026-12-01 — Tidak ada push notifikasi; notifikasi hanya di dalam app dan email.
