> **Historical note:** this file is a historical working note written in Indonesian. It is kept for history only and is no longer maintained; the current documentation is English and starts at [../INDEX.md](../INDEX.md).

 Catatan Diskusi: App Keuangan Berbasis Token

Status: brainstorming (belum ada keputusan teknis, belum ada kode)

## Ide Dasar

App untuk tracking pemasukan dan pengeluaran.

- **Pemasukan**: sederhana, hanya gaji.
- **Pengeluaran**: dicatat dengan sistem **token**.

### Konsep Token

- Tiap awal bulan, buat "jatah token" per kategori. Satu token mewakili nilai tetap.
  - Contoh: 1 token Makan = 20k.
- Setiap ada pengeluaran, pakai 1 token dari kategori terkait.
- Catat uang asli yang keluar. Selisihnya dengan nilai token adalah:
  - **Kembalian** (bayar lebih murah dari nilai token), atau
  - **Tekor** (bayar lebih mahal dari nilai token).
- Total nilai semua token harus <= gaji bulanan.

Mirip *envelope budgeting*, tapi amplopnya dipecah jadi satuan kecil bernilai tetap.

## Pertanyaan Terbuka (dibahas satu per satu)

Catatan: baris yang masih tertulis "Belum dijawab" atau "Sebagian" tetapi tercakup oleh keputusan 38 sampai 51 dianggap terjawab oleh keputusan tersebut. Semua pertanyaan di tabel ini sudah terjawab; yang terakhir ditutup oleh keputusan 52 sampai 56 (prinsip riwayat, kantong token antar bulan, bulan terkunci, pemicu token tinggal sedikit, bentuk email). Yang belum dibahas ada di bagian "Belum Dibahas" di bawah.

| # | Pertanyaan | Status |
|---|-----------|--------|
| 1 | Kembalian dan tekor lari ke mana? (kantong sisa bersama vs tetap di kategori; tekor diambil dari mana) | Terjawab: kembalian masuk Kantong Sisa, tekor diambil dari Kantong Tekor (anggaran sendiri). Lihat Log Keputusan |
| 1b | Hubungan Kantong Sisa dan Kantong Tekor: kalau Kantong Tekor habis tapi Kantong Sisa masih ada, boleh menalangi (fleksibel) atau terpisah total (disiplin)? | Terjawab: Kantong Sisa boleh menalangi, hanya jika Kantong Tekor benar-benar habis (opsi terakhir). Lihat Log Keputusan |
| 1c | Berapa isi Kantong Tekor tiap bulan, dan bagaimana menentukannya? (nominal tetap, persen dari gaji, dll.) | Terjawab: dibuat seperti kebutuhan biasa di data master, nilainya bebas diatur tiap bulan. Lihat Log Keputusan |
| 7 | Data master "Kebutuhan": field apa saja yang melekat? (nama, kategori, harga/nilai token, dll.) | Belum dijawab |
| 8 | Alur pembuatan token bulanan dari data master (pilih kebutuhan, tentukan jumlah token, salin dari bulan lalu) | Terjawab: tiga sumber draf (dari nol, salin bulan lalu, template); salin bulan lalu jadi pilihan utama. Lihat keputusan 31 |
| 8b | Detail pembuatan jatah: apakah draf boleh disimpan sebelum disetujui, apa yang terjadi saat disetujui (memindahkan uang dari Dompet Utama), dan bisakah jatah diubah di tengah bulan? | Sebagian: jatah bisa ditambah dan dikurangi di tengah bulan, pengurangan kembali ke Dompet Utama. Lihat keputusan 32. Penyimpanan draf belum dibahas |
| 8c | Batas pengurangan jatah di tengah bulan: hanya token yang belum terpakai, dan apakah ada batas lain (mis. tidak boleh mengurangi di bawah jumlah yang sudah terpakai)? | Terjawab: hanya token yang belum terpakai; jatah tidak boleh turun di bawah jumlah yang sudah terpakai. Lihat keputusan 32 |
| 2 | Token yang tidak terpakai di hari itu: hangus atau menumpuk (rollover)? Boleh pakai banyak token sekaligus? | Sebagian: token menumpuk dalam bulan, sisa akhir bulan masuk Kantong Sisa. Lihat Log Keputusan. Soal batas pakai banyak token sekaligus belum dibahas |
| 2b | Sisa Kantong Tekor di akhir bulan: ikut masuk Kantong Sisa juga, hangus, atau dibawa ke bulan depan? | Terjawab: masuk Kantong Sisa. Lihat Log Keputusan |
| 2c | Apakah saldo Kantong Sisa terbawa terus antar bulan (terakumulasi) atau di-reset tiap bulan? | Terjawab: terakumulasi, plus fitur tarik. Lihat Log Keputusan |
| 2d | Fitur tarik dari Kantong Sisa: untuk apa penarikan dicatat (alasan/tujuan), apakah ada batas, apakah dihitung sebagai pengeluaran? | Terjawab: tergantung tujuan, fleksibel. Lihat Log Keputusan |
| 2e | Kalau tujuan penarikan adalah menabung lagi: "tabungan" itu kantong yang dilacak app, atau cukup dicatat sebagai uang keluar dari Kantong Sisa? | Terjawab: Kantong Tabungan, dilacak app, bisa dipecah-pecah. Lihat Log Keputusan |
| 2f | Pecahan di dalam Kantong Tabungan: bentuknya apa (per tujuan/target, per rekening, dll.)? Punya target nominal dan progres? Bisa pindah antar pecahan? | Sebagian: bentuk bebas, user menamai sendiri. Target/progres dan perpindahan antar pecahan belum dibahas. Lihat keputusan 13 |
| 2g | Daftar kategori awal dan bagaimana opsi "Other" disimpan (teks bebas per entri, atau bisa dijadikan kategori tetap nanti)? | Sebagian: struktur dua lapis (nama lapis pertama dan perspektif masuk/keluar masih dibahas). Lihat keputusan 11 |
| 2h | Nama lapis pertama (masuk/keluar): "arah" dianggap kurang pas oleh user. Pilih istilah lain. | Terjawab: "Jenis Transaksi". Lihat keputusan 14 |
| 2i | Perspektif masuk/keluar: terhadap total uang user, atau terhadap satu kantong? Perpindahan internal (mis. Kantong Sisa ke Kantong Tabungan) dicatat sebagai apa? | Terjawab: perspektif total uang, perpindahan internal adalah jenis ketiga "Pindah". Lihat keputusan 14 |
| 2j | Gaji yang masuk dialokasikan ke mana? (jatah token, Kantong Tekor, biaya tetap, tabungan langsung) dan bagaimana alokasi itu dicatat? | Sebagian: gaji masuk ke Dompet Utama dulu. Lihat keputusan 15 |
| 2k | Bagaimana jatah token bulanan "mengambil" uang dari Dompet Utama: sekaligus di awal bulan (uang dipindah ke kantong token), atau hanya dicadangkan (dihitung tapi uang tetap di Dompet Utama)? | Terjawab: uang benar-benar dipindahkan (opsi A). Lihat keputusan 16 |
| 2m | Kantong token: satu kantong gabungan, atau satu kantong per kebutuhan/kategori? | Terjawab: satu kantong per kebutuhan (opsi B). Lihat keputusan 17 |
| 2n | Bagaimana kalau kantong token suatu kebutuhan habis tapi masih ada kebutuhan itu (token habis sebelum akhir bulan)? Boleh ambil dari kantong lain, Kantong Tekor, atau Dompet Utama? | Terjawab: Kantong Tekor, lalu Kantong Sisa, lalu Dompet Utama (urutan tunggal untuk semua kekurangan). Lihat keputusan 18 |
| 2p | Kalau Kantong Tekor, Kantong Sisa, dan Dompet Utama semuanya kosong, apa yang terjadi? (saldo boleh minus, atau pengeluaran ditandai sebagai kekurangan, atau ditolak) | Terjawab: diambil dari Kantong Tabungan sebagai pinjaman yang tercatat minus dan harus dikembalikan. Lihat keputusan 19 |
| 2r | Aturan pengembalian pinjaman ke Kantong Tabungan: kapan (awal bulan depan, sebelum atau sesudah jatah token?), berapa (penuh atau dicicil), dan kalau Dompet Utama tidak cukup? | Terjawab: berbasis input user, tidak otomatis; waktu dan jumlah dipilih user (sebelum jatah token, sesudah, atau dicicil). Lihat keputusan 19 |
| 2t | Apakah app perlu mengingatkan atau menghentikan user saat ada pinjaman belum lunas (mis. saat membuat jatah token bulanan), atau hanya menampilkan sisanya? | Terjawab: dialog pengingat saat membuat jatah token (boleh pilih "nanti") plus notifikasi. Lihat keputusan 20 dan 21 |
| 2u | Sistem notifikasi: jenis notifikasi awal apa saja, kapan tiap jenis muncul (pemicu), apakah ada status baca/belum dibaca, dan apakah juga dikirim sebagai push di luar app atau cukup di dalam app? | Sebagian: kanal = di dalam app + email lewat SMTP (tanpa push). Lihat keputusan 22. Jenis final dan pemicu belum dibahas |
| 2w | Pengaturan notifikasi: apakah semua jenis dikirim ke kedua kanal, atau user bisa mengatur per jenis (on/off, in-app saja, in-app + email)? | Terjawab: bisa diatur per jenis, dengan nilai bawaan. Lihat keputusan 23 |
| 2y | Karena jenis notifikasi akan banyak: pengaturannya di level apa (per kelompok, per jenis, atau keduanya), dan apa saja kelompoknya? | Sebagian: pengaturan dua level (kelompok sebagai dasar, jenis bisa di-override). Daftar kelompok final belum. Lihat keputusan 24 |
| 2z | Ambang notifikasi seperti "token tinggal sedikit": berapa nilainya dan di level mana diatur (satu nilai bawaan global, per jenis notifikasi, atau per kebutuhan)? | Terjawab: per kebutuhan, dengan nilai bawaan dari jenis notifikasi. Lihat keputusan 25 |
| 2aa | Satuan ambang: persentase dari jatah bulan itu, jumlah token absolut, atau user memilih salah satu per kebutuhan? Dan berapa nilai bawaan awalnya? | Sebagian: user memilih satuan per kebutuhan; nilai bawaan jenis notifikasi berupa persentase. Angka bawaan awal belum ditentukan. Lihat keputusan 26 |
| 2ab | Kapan notifikasi ambang dipicu: tiap kali saldo token melewati ambang (sekali saja per kebutuhan per bulan, atau berulang)? Ada notifikasi terpisah untuk "habis"? | Belum dijawab |
| 2x | Email: alamat tujuan, apakah satu email per notifikasi atau digabung (ringkasan harian), dan apakah isinya boleh memuat nominal? | Belum dijawab |
| 2v | Frekuensi pengingat pinjaman: seberapa sering dan sampai kapan (tiap hari, tiap minggu, tiap awal bulan, berhenti saat lunas)? Apakah user bisa menunda (snooze)? | Belum dijawab |
| 2s | Pinjaman diambil dari pecahan Kantong Tabungan yang mana (user memilih, atau ada urutan/pecahan bawaan)? Dan kalau Kantong Tabungan juga kosong? | Belum dijawab |
| 2q | Pembelian tambahan saat token habis dicatat sebagai apa: token tambahan di luar jatah untuk kebutuhan yang sama, atau transaksi biasa? | Terjawab: token tambahan di luar jatah untuk kebutuhan yang sama. Lihat keputusan 33 |
| 2o | Satu kantong per kebutuhan per bulan (kantong baru tiap bulan) atau kantong yang sama terus dipakai antar bulan? | Belum dijawab |
| 2l | Biaya tetap (kos, listrik, cicilan) dibayar dari Dompet Utama langsung (Keluar), atau juga lewat token? (lihat pertanyaan 5) | Terjawab: dua cara, dipilih per kebutuhan. Lihat keputusan 27 |
| 2ac | Biaya tetap yang dibayar langsung: kapan dicatat (saat jatuh tempo, atau dijadwalkan otomatis tiap bulan), dan apakah nominalnya bisa berubah antar bulan (mis. listrik)? | Terjawab: manual saat jatuh tempo, nominal bebas diisi. Lihat keputusan 28 |
| 2ad | Apakah tetap ada pengingat jatuh tempo biaya tetap lewat notifikasi (tanpa mencatatkan otomatis)? Perlu field tanggal jatuh tempo di data master? | Terjawab: ada pengingat plus tombol "Catat pembayaran" di notifikasi; tanggal jatuh tempo di data master. Lihat keputusan 29 |
| 2ae | Pengingat jatuh tempo: berapa hari sebelum tanggalnya (H-0, H-3, dst.), apakah bisa diatur per kebutuhan, dan bagaimana kalau jatuh tempo lewat tapi belum dicatat (diingatkan lagi atau tidak)? | Belum dijawab |
| 9 | Desain log perpindahan dana: field apa saja yang dicatat, bagaimana ditampilkan ke user? | Belum dijawab |
| 3 | Satu kategori boleh punya beberapa tingkat nilai token? (mis. Makan Hemat 15k, Makan Normal 25k) | Terjawab: satu kebutuhan satu nilai token; tingkat berbeda dibuat sebagai kebutuhan terpisah. Lihat keputusan 30 |
| 4 | Pengeluaran di luar rencana masuk ke mana? (token darurat vs langsung potong kantong sisa) | Sebagian: dicatat lewat kategori Other (keputusan 11), kekurangan dana ditutup dengan urutan di keputusan 18 dan 19. Perlu dikonfirmasi apakah cukup, atau perlu token darurat khusus |
| 5 | Biaya tetap (kos, listrik, cicilan) dipisah dari token? | Terjawab: dua cara, dipilih per kebutuhan. Lihat keputusan 27 dan 28 |
| 6 | Perlakuan akhir bulan: sisa token dan kembalian jadi tabungan? Perlu ringkasan bulanan? | Sebagian: ada proses "Tutup Bulan" manual dengan ringkasan dan pengingat. Lihat keputusan 34. Nasib saldo Dompet Utama saat tutup bulan belum diputuskan (pertanyaan 6b) |
| 6b | Saldo sisa Dompet Utama saat tutup bulan: terbawa ke bulan berikutnya, dipindah ke Kantong Sisa, atau user memilih saat tutup bulan? | Terjawab: terbawa sebagai pilihan utama, user bisa memilih memindahkannya saat tutup bulan. Lihat keputusan 35 |
| 6d | Saat memindahkan sisa Dompet Utama waktu tutup bulan: boleh dibagi (sebagian terbawa, sebagian ke Kantong Sisa, sebagian ke Kantong Tabungan) atau satu tujuan saja? | Terjawab: boleh dibagi. Lihat keputusan 35 |
| 6e | Kantong Sisa terus menumpuk antar bulan: apa saja yang boleh dilakukan terhadap isinya? Sudah ada fitur tarik (keputusan 9 dan 10). Apakah boleh juga dipindah ke Dompet Utama, dan perlu notifikasi saran saat menumpuk besar? | Sebagian: boleh dipindah ke Dompet Utama (keputusan 36). Notifikasi saran saat menumpuk besar belum dibahas |
| 6f | Notifikasi saran saat Kantong Sisa menumpuk besar: perlu atau tidak, ambangnya berapa, dan diatur di level mana (global atau lewat pengaturan notifikasi)? | Sebagian: ada notifikasi saran dan muncul juga di layar Tutup Bulan dengan tombol cepat (keputusan 37). Ambangnya belum ditentukan |
| 6g | Ambang saran Kantong Sisa menumpuk: berapa nilainya (nominal tetap atau kelipatan jatah bulanan), diisi user, dan seberapa sering saran diulang? | Sebagian: nominal tetap yang diisi user (keputusan 37). Frekuensi pengulangan saran belum dibahas |
| 6h | Frekuensi saran Kantong Sisa menumpuk: sekali saat melewati ambang, atau berulang selama saldo di atas ambang (mis. tiap bulan di layar Tutup Bulan)? Bagaimana kalau user belum mengisi ambang? | Sebagian: sekali saat melewati ambang, lalu muncul lagi tiap Tutup Bulan selama masih di atas ambang (keputusan 37). Perilaku bila ambang belum diisi: usulan "tidak aktif", belum dikonfirmasi |
| 6c | Isi ringkasan tutup bulan: data apa saja yang ditampilkan (sisa token, kembalian, tekor, pinjaman, pengeluaran per kategori, dll.) dan apakah ringkasan disimpan sebagai riwayat per bulan? | Belum dijawab |

## Belum Dibahas

- Laporan acuan utama untuk catatan susulan: berdasarkan tanggal kejadian atau bulan pencatatan (lihat keputusan 54).
- Jenis laporan dan visualisasi untuk belajar dari riwayat (tren per kebutuhan, per kategori, perbandingan antar bulan).
- Opsi "Other": apakah teks bebas yang sering dipakai bisa dijadikan kategori tetap (pertanyaan 2g).
- Pencatatan gaji: tanggal, dan pemasukan non-gaji lewat Other (keputusan 11).
- Teknologi: stack backend, database, penjadwal, SMTP, autentikasi (keputusan 22 dan 51).
- Model data lengkap (kantong, kebutuhan, jatah, token, log, notifikasi, ringkasan) dan skenario uji satu bulan penuh.
- Ekspor atau cadangan data, mengingat riwayat adalah fungsi pokok (keputusan 52).
- Persiapan multiuser di masa depan (keputusan 51).

## Arah Desain Sementara

- Layar utama: sisa token hari ini dan sisa token bulan ini per kategori.
- Pencatatan cepat: ketuk kategori, isi nominal asli, selesai.
- Satu kantong "kembalian" sebagai penyangga, saldo bisa naik dan turun.
- Template jatah token bulanan yang bisa disalin ke bulan berikutnya.
- Platform belum diputuskan (web/PWA, Android, atau spreadsheet dulu).
- Saran: uji konsep token 1 bulan di spreadsheet atau catatan sederhana sebelum membangun app.

## Log Keputusan

1. **Kembalian masuk ke satu kantong bersama bernama "Kantong Sisa"** (bukan per kategori).
   - Konsekuensi: kembalian dari satu kategori bisa dipakai untuk kategori lain.
   - Nama dipilih user; alternatif yang dipertimbangkan: Dana Hemat, Tabungan Hemat.
   - Saldo Kantong Sisa murni hasil hemat (kembalian), tidak dipotong oleh tekor biasa, karena tekor punya Kantong Tekor sendiri (keputusan 2). Pengecualian: penalang terakhir (keputusan 3).
2. **Tekor diambil dari "Kantong Tekor", anggaran yang disiapkan di awal bulan** (bukan memotong Kantong Sisa).
   - Struktur: dua kantong berlawanan arah.
     - Kantong Sisa: tempat kembalian (hasil hemat) terkumpul.
     - Kantong Tekor: jatah yang disiapkan untuk menutup kelebihan bayar.
   - Nama "Kantong Tekor" dipilih user.
   - Isi Kantong Tekor: lihat keputusan 5.
3. **Kantong Sisa boleh menalangi Kantong Tekor, tetapi hanya sebagai opsi terakhir.**
   - Syarat: Kantong Tekor sudah benar-benar habis (nol).
   - Urutan penutupan tekor: Kantong Tekor dulu, baru Kantong Sisa.
   - Implikasi: app harus menandai kejadian ini (mis. catatan "ditalangi Kantong Sisa") agar terlihat bulan itu tekornya melebihi rencana.
4. **Token dibuat per bulan, dan "kebutuhan" adalah data master.**
   - Kebutuhan melekat dengan harga (nilai token), kategori, dan atribut relevan lainnya.
   - Token bulanan dibuat dari data master ini, sehingga nilai token tidak diketik ulang tiap bulan.
   - Detail field data master dibahas di pertanyaan 7 dan 8.
5. **Isi Kantong Tekor dibuat seperti kebutuhan biasa di data master.**
   - Nilainya bebas diatur tiap bulan, tidak ada aturan khusus (bukan persen tetap atau nominal tetap).
   - Konsekuensi: Kantong Tekor ikut dalam total jatah bulanan, sehingga total nilai semua token + Kantong Tekor tetap harus <= gaji.
   - Konsekuensi untuk data master (lihat juga keputusan 6): perlu cara menandai satu kebutuhan sebagai bertipe "kantong tekor" (mis. field tipe/peran), karena perilakunya berbeda dari token biasa (dipakai menutup selisih, bukan dibelanjakan langsung).
6. **Token yang tidak terpakai menumpuk (rollover) selama bulan berjalan.**
   - Contoh: 1 token makan per hari, tidak terpakai hari ini, besok punya 2 token makan.
   - Akhir bulan: token yang masih tersisa dikonversi ke nilai uangnya (jumlah token x nilai token) dan **masuk ke Kantong Sisa**.
   - Implikasi: token lebih tepat dipandang sebagai jumlah total per bulan, bukan jadwal harian yang kaku.
   - Sumber isi Kantong Sisa sekarang dua: (a) kembalian per transaksi, (b) sisa token akhir bulan. (Lihat keputusan 7 untuk sumber ketiga.)
7. **Sisa Kantong Tekor di akhir bulan masuk ke Kantong Sisa.**
   - Contoh: Kantong Tekor 300k terpakai 100k, sisa 200k masuk Kantong Sisa.
   - Sumber isi Kantong Sisa menjadi tiga: kembalian, sisa token akhir bulan, sisa Kantong Tekor akhir bulan.
8. **Prinsip: semua perpindahan dana antar kantong wajib tercatat di log (tidak boleh pindah diam-diam).**
   - Tujuan: user selalu paham asal dan alasan setiap perubahan saldo.
   - Peristiwa yang harus di-log (daftar sementara):
     - Kembalian transaksi masuk ke Kantong Sisa.
     - Tekor transaksi diambil dari Kantong Tekor.
     - Penalangan Kantong Tekor oleh Kantong Sisa (saat Kantong Tekor habis).
     - Konversi sisa token akhir bulan ke Kantong Sisa.
     - Pemindahan sisa Kantong Tekor akhir bulan ke Kantong Sisa.
   - Tiap entri log minimal: waktu, jenis peristiwa, kantong asal, kantong tujuan, nominal, penjelasan/alasan, dan referensi (transaksi atau proses akhir bulan yang memicu).
   - Implikasi desain: saldo kantong sebaiknya bisa dihitung ulang dari log (log sebagai sumber kebenaran), sehingga angka selalu bisa ditelusuri.
   - Proses otomatis akhir bulan juga ditulis ke log, bukan hanya mengubah saldo.
9. **Saldo Kantong Sisa terbawa dan terakumulasi antar bulan** (tidak di-reset).
   - Kantong Sisa berfungsi sebagai tabungan jangka panjang hasil hemat.
   - Ada **fitur "tarik dari Kantong Sisa"** untuk mengambil saldo yang terkumpul.
   - Setiap penarikan juga wajib tercatat di log (keputusan 8), sehingga ditambahkan ke daftar peristiwa log: penarikan dari Kantong Sisa.
   - Detail aturan penarikan: lihat keputusan 10.
10. **Penarikan dari Kantong Sisa bersifat fleksibel, tergantung tujuan.**
   - Tidak semua penarikan untuk membeli sesuatu. Uang yang ditarik bisa juga dipakai untuk menabung lagi.
   - Implikasi: tiap penarikan perlu field **tujuan/jenis penarikan** yang dipilih user saat menarik, karena perlakuannya berbeda:
     - Dipakai untuk membeli sesuatu: dihitung sebagai pengeluaran (muncul di laporan).
     - Dipakai untuk menabung: bukan pengeluaran, hanya perpindahan.
     - Jenis lain: boleh ditambah nanti.
   - Semua tetap tercatat di log dengan tujuannya (keputusan 8).
   - Tabungan adalah kantong yang dilacak app: lihat keputusan 12.
11. **Pencatatan uang punya dua lapis: lapis pertama Masuk/Keluar, lapis kedua Kategori. "Other" ada di lapis kategori.**
   - Lapis pertama: **Masuk** atau **Keluar** (user belum yakin istilah "arah" tepat, lihat pertanyaan 2h).
   - Lapis kedua: **Kategori**, dan tiap kategori terikat pada satu sisi:
     - Beli: keluar
     - Nabung: masuk
     - Gaji: masuk
     - Sewa: keluar
     - dst.
   - **Other** adalah salah satu kategori dengan teks bebas, untuk hal yang tidak terduga (mis. kebutuhan mendesak).
   - Karena Other tidak punya sisi bawaan, saat memilih Other user **wajib memilih Masuk atau Keluar** dulu.
   - Alasan: tidak semua kejadian bisa diprediksi, dan pemasukan non-gaji pun mungkin ada (melonggarkan asumsi awal "pemasukan hanya gaji").
   - Teks Other tercatat di log bersama entrinya (keputusan 8).
   - Perlu dijernihkan: perspektif masuk/keluar (pertanyaan 2i). Contoh: "Nabung = masuk" benar dari sisi Kantong Tabungan, tetapi dari sisi Kantong Sisa itu keluar.
12. **Tabungan adalah kantong ketiga bernama "Kantong Tabungan", dilacak app dan tercatat di log.**
   - Nama "Kantong Tabungan" dipilih user.
   - Di dalamnya **bisa dipecah-pecah** (sub-kantong). Bentuk pecahannya belum ditentukan (pertanyaan 2f).
   - Penarikan dari Kantong Sisa dengan tujuan menabung memindahkan uang ke Kantong Tabungan (bukan pengeluaran).
   - Struktur kantong sekarang: Kantong Sisa, Kantong Tekor, Kantong Tabungan.
14. **Lapis pertama bernama "Jenis Transaksi" dengan tiga nilai: Masuk, Keluar, Pindah. Masuk/Keluar dilihat dari total uang user.**
   - **Masuk**: uang bertambah dari luar (mis. Gaji, atau pemasukan lain lewat Other).
   - **Keluar**: uang benar-benar keluar dari total (mis. Beli, Sewa, atau pengeluaran lain lewat Other).
   - **Pindah**: uang hanya berpindah antar kantong, total uang tidak berubah.
   - Alasan: laporan pengeluaran tidak salah menghitung tabungan sebagai uang yang hilang.
   - Di level kantong, satu Pindah tetap terlihat dua sisi (berkurang di kantong asal, bertambah di kantong tujuan).
   - Konsekuensi untuk keputusan sebelumnya:
     - Kategori **Nabung** dari Kantong Sisa ke Kantong Tabungan menjadi **Pindah**, bukan Masuk (mengoreksi contoh "Nabung = masuk" di keputusan 11, yang benar hanya dari sudut Kantong Tabungan).
     - Perpindahan otomatis sistem juga berjenis Pindah: penalangan Kantong Sisa ke Kantong Tekor, sisa token akhir bulan ke Kantong Sisa, sisa Kantong Tekor ke Kantong Sisa.
     - Penarikan dari Kantong Sisa: Keluar kalau dipakai membeli, Pindah kalau untuk menabung (selaras keputusan 10).
   - Kategori punya sisi bawaan (Beli = Keluar, Gaji = Masuk, dst.), dan Other memilih Jenis Transaksi sendiri (keputusan 11, sekarang termasuk opsi Pindah).
15. **Ada "Dompet Utama" yang menampung gaji lebih dulu, sebelum dibagi ke jatah-jatah lain.**
   - Gaji (Masuk) mendarat di Dompet Utama, bukan langsung terbagi.
   - Dari Dompet Utama, user membuat jatah token bulanan, mengisi Kantong Tekor, dan seterusnya.
   - Setiap pembagian dari Dompet Utama ke kantong lain adalah Pindah dan tercatat di log (keputusan 8 dan 14).
   - Struktur kantong sekarang: Dompet Utama, Kantong Sisa, Kantong Tekor, Kantong Tabungan (plus jatah token per kebutuhan).
   - Belum diputuskan: apakah jatah token benar-benar memindahkan uang atau hanya mencadangkan (pertanyaan 2k), dan bagaimana biaya tetap (2l).
16. **Jatah token bulanan memindahkan uang secara nyata dari Dompet Utama ke kantong token (bukan sekadar mencadangkan).**
   - Contoh: 30 token makan x 20k = 600k. Saat jatah dibuat, saldo Dompet Utama langsung berkurang 600k dan uang itu berada di kantong token.
   - Token yang dipakai mengambil dari kantong token, bukan dari Dompet Utama.
   - Pembuatan jatah adalah Pindah dan tercatat di log (keputusan 8 dan 14).
   - Alasan: pembagian tiap bulan jelas, dan uang yang sudah punya jatah tidak mudah terpakai untuk hal lain.
   - Konsekuensi: total jatah token + Kantong Tekor tidak boleh melebihi saldo Dompet Utama saat jatah dibuat (selaras dengan batas gaji di keputusan 5).
   - Belum diputuskan: bentuk kantong token, satu gabungan atau per kebutuhan (pertanyaan 2m).
17. **Kantong token dibuat per kebutuhan (satu kantong per kebutuhan), bukan satu kantong gabungan.**
   - Contoh: "Kantong Makan 600k", "Kantong Transport 150k". Saldo tiap kebutuhan terlihat sendiri.
   - Alasan: jatah per kebutuhan jelas sejak awal, selaras dengan data master kebutuhan (keputusan 4).
   - Jumlah kantong yang banyak dan terpecah dianggap tidak masalah, karena data yang disimpan kecil.
   - Struktur kantong sekarang: Dompet Utama, Kantong Sisa, Kantong Tekor, Kantong Tabungan (dengan pecahan bebas), dan satu kantong token per kebutuhan.
   - Implikasi: Kantong Tekor pada dasarnya juga satu kantong per kebutuhan bertipe khusus (keputusan 5).
18. **Urutan tunggal untuk menutup kekurangan uang: Kantong Tekor, lalu Kantong Sisa, lalu Dompet Utama.**
   - Berlaku untuk dua situasi sekaligus:
     - Tekor per transaksi (bayar 24k untuk token 20k).
     - Token suatu kebutuhan habis sebelum akhir bulan (mis. 30 token makan habis di tanggal 25, masih perlu makan sampai akhir bulan).
   - Urutan sumber: (1) Kantong Tekor, (2) Kantong Sisa (hanya saat Kantong Tekor sudah nol, sesuai keputusan 3), (3) Dompet Utama (hanya saat Kantong Sisa juga kosong).
   - Dipilih user setelah ada koreksi: sebelumnya sempat tercatat "Kantong Tekor, lalu Dompet Utama", yang bertabrakan dengan keputusan 3. Keputusan 3 tetap berlaku; yang berubah adalah posisi Dompet Utama, kini paling akhir.
   - Catatan makna: "opsi terakhir" di keputusan 3 berarti Kantong Sisa dipakai hanya setelah Kantong Tekor habis, bukan terakhir secara mutlak (Dompet Utama masih di belakangnya).
   - Konsekuensi: fungsi Kantong Tekor melebar. Selain menutup kelebihan bayar per transaksi (keputusan 2), ia juga menutup jatah token yang jumlahnya kurang.
   - Tiap pengambilan dari kantong mana pun dalam urutan ini adalah Pindah, tercatat di log dengan alasan (mis. "tekor transaksi" atau "token habis") dan kantong sumbernya (keputusan 8).
   - Belum diputuskan: kalau ketiganya kosong (pertanyaan 2p), dan cara mencatat pembelian tambahan (pertanyaan 2q).
19. **Kalau Kantong Tekor, Kantong Sisa, dan Dompet Utama semuanya kosong, kekurangan diambil dari Kantong Tabungan sebagai pinjaman yang tercatat minus dan harus dikembalikan.**
   - Urutan penutup kekurangan menjadi: (1) Kantong Tekor, (2) Kantong Sisa, (3) Dompet Utama, (4) Kantong Tabungan (keputusan 18 diperpanjang).
   - Pengambilan dari Kantong Tabungan adalah Pindah, tetapi ditandai sebagai **minus/utang ke tabungan**, bukan penarikan biasa (keputusan 10).
   - **Pengembalian berbasis input user, tidak otomatis.** User sendiri yang mencatat pengembalian dari Dompet Utama ke Kantong Tabungan (Pindah), dan menentukan waktu serta jumlahnya.
   - Ketiga pola pengembalian dibolehkan, dipilih user per kasus:
     - Dikembalikan lebih dulu, segera setelah gaji masuk, sebelum jatah token dibuat.
     - Dikembalikan sesudah jatah token dibuat, dari sisa Dompet Utama.
     - Dicicil dalam jumlah tertentu per bulan.
   - Tiap pengembalian mengurangi saldo minus sebesar jumlah yang dikembalikan, sehingga minus bisa lunas sebagian atau penuh.
   - Pengambilan dan pengembalian keduanya tercatat di log (keputusan 8), dengan alasan dan referensi transaksi yang memicunya.
   - Alasan: tabungan tetap "utuh" di mata sistem, kekurangannya terlihat, dan ada jalan pulang yang dikendalikan user.
   - Catatan: ini tidak bertentangan dengan proses otomatis akhir bulan (keputusan 6 dan 7), karena itu aturan tetap yang hasilnya selalu di-log. Pengembalian pinjaman sengaja dibiarkan manual.
   - Belum diputuskan: pengingat atau penghalang saat pinjaman belum lunas (pertanyaan 2t), serta pecahan tabungan yang diambil dan kasus Kantong Tabungan juga kosong (2s).
20. **Pinjaman dari Kantong Tabungan yang belum lunas diingatkan lewat dialog saat membuat jatah token bulanan, dan lewat notifikasi.**
   - Saat user membuat jatah token bulanan dan masih ada pinjaman, app menampilkan dialog, mis. "masih ada pinjaman X ke tabungan, mau dikembalikan sekarang atau nanti?".
   - User bebas memilih "nanti"; app tidak menghalangi pembuatan jatah (bukan opsi yang memaksa).
   - Selain dialog, ada **reminder lewat notifikasi** selama pinjaman belum lunas.
   - Sisa pinjaman juga tetap ditampilkan jelas di layar (keputusan 19).
21. **App punya sistem notifikasi sebagai tabel/komponen umum, bukan hanya untuk pinjaman.**
   - Dirancang bisa dipakai untuk kebutuhan lain yang belum terpikir.
   - Contoh jenis notifikasi yang disebut user: token tinggal sedikit.
   - Daftar jenis awal (usulan, belum disetujui): pinjaman belum lunas; token suatu kebutuhan tinggal sedikit atau habis; Kantong Tekor tinggal sedikit atau habis; Kantong Sisa menalangi Kantong Tekor; saldo Dompet Utama rendah; akhir bulan mendekat (proses otomatis akan berjalan); jatah token bulan baru belum dibuat.
   - Implikasi desain: tiap notifikasi punya jenis, pemicu, pesan, status (baru/dibaca), dan tautan ke data terkait (kantong, token, atau entri log).
   - Notifikasi bukan pengganti log perpindahan dana (keputusan 8); notifikasi memberi tahu, log menjadi catatan sumber kebenaran.
   - Belum diputuskan: daftar jenis final, pemicu, dan frekuensi (pertanyaan 2u dan 2v).
22. **Notifikasi dikirim lewat dua kanal: di dalam app, dan email menggunakan SMTP.**
   - Tidak ada push ke perangkat (untuk saat ini).
   - Kanal di dalam app: daftar notifikasi dengan status baru/dibaca.
   - Kanal email: dikirim lewat SMTP.
   - Implikasi teknis:
     - Perlu **backend/server** untuk mengirim email, jadi app tidak bisa murni statis atau murni di sisi klien. Ini memengaruhi keputusan platform (pertanyaan di bagian Arah Desain).
     - Pemicu berbasis waktu (mis. reminder pinjaman, akhir bulan mendekat) perlu **penjadwal (scheduler)** yang berjalan di server.
     - Konfigurasi SMTP (host, port, kredensial) disimpan sebagai rahasia di konfigurasi server, bukan di data app.
     - Perlu alamat email tujuan milik user di pengaturan.
     - Perlu pencegahan pengiriman berulang (agar email tidak membanjiri), mis. satu pengingat per jenis per periode.
   - Belum diputuskan: pengaturan per jenis notifikasi (pertanyaan 2w) dan bentuk email (2x).
23. **Notifikasi bisa diatur per jenis, dengan nilai bawaan per jenis.**
   - Tiap jenis punya tiga pilihan: mati, di dalam app saja, atau di dalam app + email.
   - Tiap jenis punya nilai bawaan yang masuk akal. Contoh (usulan): pinjaman belum lunas dan Kantong Tekor habis ke email juga; token tinggal sedikit hanya di dalam app.
   - Jenis baru yang ditambahkan nanti cukup diberi nilai bawaan, lalu user bisa menyesuaikan.
   - Karena jumlah jenis diperkirakan banyak, daftar jenis perlu dikelompokkan agar pengaturannya tidak berupa satu daftar panjang (pertanyaan 2y).
   - Daftar jenis disimpan sebagai data (nama, kelompok, nilai bawaan), sehingga jenis baru tidak perlu mengubah struktur pengaturan. Pemicu tiap jenis tetap perlu logika di server.
24. **Pengaturan notifikasi berlaku di dua level (kelompok dan jenis), dan konfigurasi yang bisa diubah user disimpan di database.**
   - Level kelompok: pengaturan dasar (mati, di dalam app, di dalam app + email) untuk seluruh jenis di kelompok itu.
   - Level jenis: bisa di-override untuk satu jenis tertentu. Jenis yang tidak di-override mengikuti kelompoknya.
   - Jenis notifikasi baru otomatis mengikuti pengaturan kelompoknya, jadi user tidak perlu menyentuh satu per satu.
   - **Konfigurasi berbasis database dibutuhkan.** Pembagian yang diusulkan:
     - Di database (bisa diubah tanpa deploy ulang):
       - Kelompok dan jenis notifikasi beserta nilai bawaannya.
       - Preferensi notifikasi user (override per kelompok dan per jenis).
       - Data master kebutuhan dan kategori transaksi beserta Jenis Transaksi bawaan tiap kategori (keputusan 4 dan 11).
       - Parameter ambang, mis. batas "token tinggal sedikit" (pertanyaan 2z).
       - Alamat email tujuan notifikasi.
     - Di konfigurasi server/environment (bukan di database):
       - Kredensial SMTP dan rahasia lain (keputusan 22).
       - Pengaturan infrastruktur penjadwal.
   - Data bawaan (kelompok, jenis, kategori awal) dimasukkan lewat **seed** saat pertama kali dipasang, lalu bisa diubah dari app.
   - Catatan: aturan inti perpindahan dana (mis. urutan penutup kekurangan di keputusan 18) saat ini dianggap aturan tetap di kode, bukan konfigurasi. Perlu dikonfirmasi nanti apakah ingin dibuat bisa diatur.
25. **Ambang notifikasi (mis. "token tinggal sedikit") diatur per kebutuhan, dengan nilai bawaan dari jenis notifikasi.**
   - Tiap kebutuhan di data master boleh punya ambangnya sendiri (mis. Makan tinggal 5 token, Transport tinggal 2 token).
   - Kalau ambang kebutuhan tidak diisi, dipakai nilai bawaan dari jenis notifikasinya.
   - Alasan: jumlah dan nilai token tiap kebutuhan sangat berbeda, sehingga satu angka global (mis. 20%) tidak adil untuk semua.
   - Implikasi data master (keputusan 4): kebutuhan punya field ambang opsional, selain nama, kategori, dan nilai token.
   - Belum diputuskan: satuan ambang dan nilai bawaan (pertanyaan 2aa).
26. **Satuan ambang dipilih user per kebutuhan: persentase dari jatah bulan itu, atau jumlah token.**
   - Nilai bawaan di level jenis notifikasi berupa **persentase**.
   - Kebutuhan yang tidak mengisi ambang sendiri memakai nilai bawaan persentase tersebut.
   - Kebutuhan yang mengisi ambang sendiri memilih satuannya (persen atau jumlah token) beserta angkanya.
   - Implikasi data: field ambang di kebutuhan terdiri dari satuan + nilai, keduanya opsional.
   - Konsekuensi tampilan: pengaturan ambang per kebutuhan perlu pilihan satuan. Untuk jatah sangat kecil, jumlah token lebih masuk akal daripada persentase (mis. jatah 4 token, 20% = 0,8 token).
   - Belum diputuskan: angka bawaan awal dan cara pemicunya (pertanyaan 2ab).
27. **Biaya tetap (kos, listrik, cicilan) ditandai sebagai tipe "tetap" di data master, dan cara bayarnya dipilih per kebutuhan.**
   - Dua cara bayar:
     - **Langsung dari Dompet Utama** sebagai Keluar dengan kategori terkait (mis. Sewa). Tidak memakai token, dibayar saat jatuh tempo.
     - **Lewat token**, dengan jatah 1 token per bulan yang nilainya sebesar nominal tagihan, sehingga ikut jatah bulanan dan punya kantong sendiri (keputusan 16 dan 17).
   - Implikasi data master (keputusan 4): kebutuhan punya field **tipe** (tetap atau harian/fleksibel) dan field **cara bayar** (langsung atau lewat token) untuk tipe tetap.
   - Implikasi hitungan: biaya tetap yang dibayar langsung tidak masuk total jatah token, tapi tetap harus dipertimbangkan saat membuat jatah bulanan agar saldo Dompet Utama cukup untuk jatuh temponya.
   - Waktu pencatatan dan nominal: lihat keputusan 28.
28. **Biaya tetap yang dibayar langsung dicatat manual oleh user saat jatuh tempo, dengan nominal yang diisi bebas.**
   - Tidak ada pencatatan otomatis atau terjadwal; selaras dengan prinsip berbasis input (keputusan 19).
   - Nominal bebas diisi tiap kali, sehingga tagihan yang berubah-ubah (mis. listrik) tidak bermasalah.
   - Pencatatan ini berjenis Keluar, dengan kategori terkait, dan tercatat di log (keputusan 8).
   - Pengingat jatuh tempo: lihat keputusan 29.
29. **Biaya tetap punya pengingat jatuh tempo lewat notifikasi, dengan tombol cepat "Catat pembayaran". Pencatatan tetap manual.**
   - Data master kebutuhan bertipe tetap punya field **tanggal jatuh tempo**.
   - Pengingat dikirim di tanggal jatuh tempo (atau beberapa hari sebelumnya) sebagai jenis notifikasi baru, mengikuti pengaturan dua level (keputusan 23 dan 24).
   - Notifikasi memuat tombol "Catat pembayaran" yang membuka form pencatatan dengan kebutuhan sudah terisi. **Nominal tetap diisi user** (keputusan 28).
   - Pengingat hanya memberi tahu; tidak ada pencatatan otomatis.
   - Di email, tombol tersebut berbentuk tautan yang membuka form di app (email tidak mencatat apa pun sendiri).
   - Gabungan dua opsi ini bisa diterapkan tanpa konflik: pengingat (B) adalah dasar, tombol cepat (C) hanya jalan pintas di atasnya.
   - Belum diputuskan: jarak hari sebelum jatuh tempo dan perilaku kalau terlewat (pertanyaan 2ae).
30. **Satu kebutuhan memiliki satu nilai token. Tingkat nilai yang berbeda dibuat sebagai kebutuhan terpisah.**
   - Contoh: "Makan Hemat 15k" dan "Makan Normal 25k" adalah dua kebutuhan.
   - Tiap kebutuhan punya kantong, jatah, dan ambang notifikasi sendiri (keputusan 17 dan 25).
   - Alasan: sederhana dan konsisten dengan satu kantong per kebutuhan; tidak ada kantong berisi token bernilai campuran.
   - Kategori (lapis kedua di keputusan 11) tetap bisa mengelompokkan beberapa kebutuhan, mis. kategori Makan berisi Makan Hemat dan Makan Normal.
31. **Jatah token bulanan dibuat dari draf, dengan tiga sumber yang tersedia: dari nol, salin bulan lalu, atau template. Salin bulan lalu menjadi pilihan utama.**
   - **Dari nol:** dipakai saat app masih kosong (bulan pertama), atau kapan saja user mau. User memilih kebutuhan dari data master dan mengisi jumlah token.
   - **Salin bulan lalu:** menyalin jatah bulan sebelumnya sebagai draf, lalu user menyesuaikan sebelum disetujui. Alasan: pelajaran dari bulan lalu ikut terbawa.
   - **Template:** user bisa menyimpan jatah apa pun sebagai template dan memakainya kapan saja sebagai titik awal. Berfungsi sebagai jaring pengaman untuk kembali ke susunan standar.
   - Bila bulan lalu dan template sama-sama ada, **salin bulan lalu** jadi pilihan utama di layar, dan template pilihan kedua.
   - Draf baru berlaku setelah disetujui user; saat itu uangnya dipindahkan dari Dompet Utama (keputusan 16) dan dialog pengingat pinjaman muncul bila ada (keputusan 20).
   - Belum diputuskan: penyimpanan draf, perubahan jatah di tengah bulan (pertanyaan 8b).
32. **Jatah token bisa ditambah dan dikurangi di tengah bulan. Pengurangan mengembalikan uangnya ke Dompet Utama.**
   - **Menambah:** token atau kebutuhan baru bisa ditambahkan, uangnya dipindahkan dari Dompet Utama ke kantong kebutuhan (Pindah).
   - **Mengurangi:** hanya token yang belum terpakai yang bisa dikurangi. Uangnya kembali ke **Dompet Utama** (Pindah).
   - Semua perubahan tercatat di log dengan alasan, misalnya "jatah ditambah" atau "jatah dikurangi" (keputusan 8).
   - Pengurangan dianggap **keputusan sadar user** karena merasa kelebihan jatah melihat situasi saat itu. Itu bukan penghematan, jadi tidak masuk Kantong Sisa. Berbeda dari sisa token di akhir bulan yang masuk Kantong Sisa (keputusan 6).
   - Konsekuensi yang diterima: mengurangi token di hari terakhir bulan memindahkan uang ke Dompet Utama, bukan Kantong Sisa. Dianggap wajar karena disadari user.
   - **Batas pengurangan:** hanya sampai jumlah token yang sudah terpakai. Contoh: 30 token, 12 terpakai, paling banyak bisa dikurangi 18, jadi jatah tidak turun di bawah 12.
   - Saldo kantong kebutuhan selalu sama dengan sisa token x nilai token, karena selisih bayar per transaksi tidak diambil dari kantong itu (kembalian ke Kantong Sisa, tekor dari Kantong Tekor). Jadi batas pengurangan cukup dihitung dari jumlah token, tidak perlu dari saldo uang.
33. **Pembelian saat token suatu kebutuhan habis dicatat sebagai "token tambahan di luar jatah" untuk kebutuhan yang sama.**
   - Pembelian tetap tercatat sebagai pemakaian token kebutuhan itu (mis. "Makan"), jadi laporan per kebutuhan bulan itu tidak terpecah.
   - Nilai token tambahan sama dengan nilai token kebutuhan itu (mis. 20k).
   - Uang untuk token tambahan diambil dengan urutan penutup kekurangan: Kantong Tekor, Kantong Sisa, Dompet Utama, lalu Kantong Tabungan (keputusan 18 dan 19).
   - Selisih bayar tetap diperlakukan seperti biasa: kembalian ke Kantong Sisa, tekor dari Kantong Tekor.
   - Di log, token tambahan ditandai jelas sebagai "bukan dari jatah", lengkap dengan kantong sumber uangnya (keputusan 8).
   - Catatan: ini juga memengaruhi ambang notifikasi (keputusan 25). Notifikasi "token habis" bisa dipicu ketika pemakaian pertama melewati jatah.
34. **Akhir bulan dijalankan lewat proses "Tutup Bulan" manual, dengan ringkasan dan pengingat.**
   - App menampilkan **ringkasan** dulu (sisa token, sisa Kantong Tekor, kembalian, tekor, pinjaman, dll.), lalu semua perpindahan dijalankan **setelah user menyetujui**.
   - Di akhir bulan muncul **notifikasi pengingat** "waktunya tutup bulan" (jenis notifikasi baru, mengikuti pengaturan di keputusan 23 dan 24).
   - Kalau terlewat, bulan baru tetap berjalan, tetapi **jatah bulan baru tidak bisa dibuat sebelum bulan lalu ditutup**.
   - Ini menggantikan asumsi "proses otomatis akhir bulan" di keputusan 6, 7, dan 8: perpindahan akhir bulan kini terjadi saat user menyetujui Tutup Bulan, bukan otomatis diam-diam. Tetap tercatat di log.
   - **Nasib tiap kantong saat tutup bulan, berdasarkan keputusan sejauh ini:**
     - Kantong token per kebutuhan: sisa token x nilai token pindah ke **Kantong Sisa** (keputusan 6). Kantong menjadi nol.
     - Kantong Tekor: sisa saldo pindah ke **Kantong Sisa** (keputusan 7). Kantong menjadi nol.
     - Kantong Sisa: **terbawa dan terakumulasi** ke bulan berikutnya (keputusan 9).
     - Kantong Tabungan (beserta pecahannya): terbawa ke bulan berikutnya (belum disebut eksplisit, tetapi tidak ada keputusan yang mengubahnya).
     - Pinjaman dari Kantong Tabungan yang belum lunas: **tetap terbawa** sampai user mengembalikannya (keputusan 19).
     - Dompet Utama: **terbawa** sebagai pilihan utama, dan user bisa memilih memindahkannya (keputusan 35).
   - Belum diputuskan: isi ringkasan dan penyimpanannya sebagai riwayat (pertanyaan 6c).
35. **Sisa saldo Dompet Utama saat tutup bulan terbawa ke bulan berikutnya sebagai pilihan utama, dan user bisa memilih memindahkannya di layar Tutup Bulan.**
   - Pilihan utama: **terbawa** sebagai saldo awal bulan berikutnya. Alasan: Dompet Utama memang tempat uang yang belum dialokasikan.
   - Pilihan lain yang bisa dipilih user saat tutup bulan: pindah ke **Kantong Sisa**, atau pindah ke **Kantong Tabungan** (pecahan dipilih user, keputusan 13).
   - Tiap pilihan tercatat di log (keputusan 8); bila terbawa, tetap dicatat sebagai saldo awal bulan baru agar penelusuran angka konsisten.
   - **Boleh dibagi** ke beberapa tujuan. User mengisi nominal per tujuan, misalnya 100k terbawa, 100k ke Kantong Sisa, 200k ke Kantong Tabungan (pecahan "Liburan").
   - Total pembagian harus pas dengan sisa Dompet Utama; bagian yang tidak diisi otomatis terbawa (pilihan utama tetap berlaku).
   - Tiap bagian tercatat sebagai perpindahan sendiri di log (keputusan 8).
36. **Isi Kantong Sisa boleh dipindah ke Dompet Utama, selain lewat fitur tarik.**
   - Sebagian atau seluruh isi Kantong Sisa bisa dipindahkan ke Dompet Utama, lalu dipakai untuk jatah token bulan berikutnya atau kebutuhan lain.
   - Tercatat sebagai Pindah di log, dengan alasan (keputusan 8 dan 14).
   - Cara memakai isi Kantong Sisa sekarang ada empat: tarik untuk membeli (Keluar), tarik untuk menabung (Pindah ke Kantong Tabungan), tarik untuk hal lain lewat Other, dan Pindah ke Dompet Utama.
   - Konsekuensi yang diterima: hasil hemat bisa terpakai untuk jatah rutin, sehingga Kantong Sisa tidak selalu berfungsi sebagai tabungan hemat murni. Dianggap wajar karena keputusan ada di tangan user.
   - Belum diputuskan: notifikasi saran saat Kantong Sisa menumpuk besar (pertanyaan 6f).
37. **Ada saran saat Kantong Sisa menumpuk besar, lewat notifikasi dan juga di layar Tutup Bulan.**
   - Notifikasi saran dipicu saat saldo Kantong Sisa melewati ambang, misalnya "Kantong Sisa sudah 2 juta, mau dipindah ke Kantong Tabungan?".
   - Jenis notifikasi baru di kelompok Kantong, mengikuti pengaturan dua level (keputusan 23 dan 24).
   - Di layar Tutup Bulan (keputusan 34), saran yang sama muncul sebagai pengingat bahwa Kantong Sisa menumpuk, dengan **tombol cepat** untuk memindahkannya.
   - Saran hanya memberi tahu; perpindahan tetap hasil keputusan user (keputusan 36).
   - **Ambang berupa nominal tetap yang diisi user sendiri**, misalnya 2 juta. Bukan kelipatan jatah bulanan.
   - Konsekuensi: user perlu menyesuaikan angkanya sendiri bila penghasilan atau kebutuhannya berubah.
   - **Frekuensi:** notifikasi muncul sekali saat saldo melewati ambang, lalu saran muncul lagi tiap Tutup Bulan selama saldo masih di atas ambang. Tidak ada pengulangan mingguan.
   - Belum dikonfirmasi: bila ambang belum diisi, usulan saran tidak aktif sampai user mengisinya (pertanyaan 6h).
38. **Field final data master kebutuhan, ditambah field kenyamanan.**
   - Field inti: nama, kategori, nilai per token (keputusan 30), tipe tetap atau fleksibel (27), cara bayar untuk tipe tetap (27), tanggal jatuh tempo untuk tipe tetap (29), ambang notifikasi berupa satuan + nilai opsional (26), dan penanda khusus untuk kebutuhan "Kantong Tekor" (5).
   - Field kenyamanan (tidak memengaruhi hitungan): catatan, ikon atau warna, dan urutan tampil di layar.
39. **Memakai banyak token sekaligus dibebaskan, tanpa batas harian.** Token yang menumpuk (keputusan 6) boleh dipakai berapa pun di hari yang sama.
40. **Draf jatah bulanan bisa disimpan dan dilanjutkan nanti** sebelum disetujui (melengkapi keputusan 31).
41. **Pecahan Kantong Tabungan punya target nominal dan progres (opsional), dan boleh dipindah antar pecahan.**
   - Perpindahan antar pecahan berjenis Pindah dan tercatat di log (keputusan 8 dan 14).
   - Target dan progres bersifat opsional; pecahan tanpa target tetap sah (melengkapi keputusan 13).
42. **Pinjaman dari Kantong Tabungan: user memilih pecahannya, dan bila Kantong Tabungan kosong boleh minus dengan tanda jelas.**
   - Melengkapi keputusan 19. Tanda minus harus terlihat jelas di layar dan di log.
43. **Log perpindahan dana: satu daftar kronologis dengan filter, ditambah tab riwayat di setiap kantong.**
   - Filter minimal: kantong, jenis transaksi, bulan.
   - Setiap kantong punya tab riwayat sendiri yang menampilkan perpindahan terkait kantong itu.
   - Field minimal per entri sudah ditetapkan di keputusan 8 (waktu, jenis peristiwa, kantong asal, kantong tujuan, nominal, alasan, referensi).
44. **Ringkasan Tutup Bulan harus lengkap, dan disimpan sebagai riwayat yang bisa dibuka lagi.**
   - Penekanan user: poin ini harus benar-benar lengkap.
   - Isi yang dipilih user: sisa token per kebutuhan, total kembalian, total tekor dan pemakaian Kantong Tekor, pinjaman belum lunas, pengeluaran per kategori, perbandingan dengan bulan lalu.
   - Usulan tambahan agar benar-benar lengkap (disetujui user): saldo awal dan akhir tiap kantong, total pemasukan, penalangan antar kantong yang terjadi, token tambahan di luar jatah, perpindahan Dompet Utama, biaya tetap yang dibayar, dan pengambilan atau pengembalian pinjaman.
   - Riwayat per bulan disimpan sebagai potret saat bulan ditutup, sehingga angkanya tidak berubah bila ada koreksi di kemudian hari.
45. **Pengingat pinjaman: notifikasi tiap awal bulan dan tiap 7 hari selama belum lunas, dengan pilihan tunda 7 hari.** Melengkapi keputusan 20.
46. **Pengingat jatuh tempo biaya tetap: dikirim H-3 dan H-0, bisa diatur per kebutuhan; kalau terlewat, diingatkan H+1 lalu berhenti.** Melengkapi keputusan 29.
47. **Isi email boleh memuat nominal terkait notifikasi, tetapi tidak memuat total saldo keseluruhan.** Bentuk pengiriman email (satuan atau digabung) masih terbuka.
48. **Angka bawaan ambang notifikasi diisi sendiri oleh user lewat konfigurasi (bukan angka yang ditanam di kode).**
   - Contoh yang diusulkan, nilainya bisa diubah di konfigurasi: tinggal sedikit 20%, Kantong Tekor menipis 30%.
   - Disimpan di database (keputusan 24).
49. **Kelompok notifikasi: Pinjaman, Token, Kantong, Biaya Tetap, dan Jadwal (termasuk Tutup Bulan).** Melengkapi keputusan 24.
50. **Ambang saran Kantong Sisa yang belum diisi: saran tidak aktif sampai user mengisinya.** Mengonfirmasi usulan di keputusan 37.
51. **Pengguna dan bentuk app.**
   - Satu akun dulu, tetapi desain harus memungkinkan diperluas ke multiuser: tiap data punya pemilik sejak awal.
   - Bentuk app: web responsif yang nyaman dibuka dari HP, plus bisa dipasang di layar HP (PWA). Gabungan opsi A dan B.
   - Tetap butuh backend untuk email SMTP dan penjadwal (keputusan 22). Tidak ada push notifikasi.
52. **Prinsip utama: fungsi pokok app ini adalah riwayat, supaya user bisa melihat dan belajar dari pengelolaan keuangannya.**
   - Kelengkapan dan keandalan riwayat lebih penting daripada kemudahan lain. Bila ada dua desain yang bersaing, pilih yang menjaga riwayat tetap utuh dan bisa ditelusuri.
   - Pengaman riwayat (disetujui user):
     - Log bersifat **append-only**: entri tidak diedit atau dihapus. Koreksi dilakukan dengan entri pembalik yang merujuk entri aslinya.
     - Setiap entri mencatat **periode (bulan)** dan **id kebutuhan** terkait.
     - Jatah bulanan menyimpan **salinan** nama, kategori, dan nilai token saat disetujui. Perubahan data master di kemudian hari tidak mengubah riwayat bulan lalu (mis. nilai token Makan naik dari 20k ke 25k).
     - Kebutuhan, kantong, dan pecahan **tidak dihapus permanen**, hanya dinonaktifkan atau diarsipkan.
     - Ringkasan Tutup Bulan disimpan sebagai potret (keputusan 44).
     - Saldo kantong bisa dihitung ulang dari log untuk memeriksa konsistensi (keputusan 8).
53. **Kantong token antar bulan: kantong yang sama dipakai terus (pertanyaan 2o).**
   - Kantong "Makan" tetap satu. Setelah Tutup Bulan saldonya nol, lalu diisi lagi saat jatah bulan baru disetujui.
   - Riwayat per bulan dijaga oleh pengaman di keputusan 52: tiap entri log mencatat periode dan kebutuhan, jatah menyimpan salinan nilai, dan ringkasan bulanan disimpan sebagai potret.
   - Alasan: daftar kantong tetap ringkas, dan tren satu kebutuhan lintas bulan mudah dilihat.
54. **Bulan yang sudah ditutup terkunci. Transaksi susulan dicatat sebagai koreksi di bulan berjalan, dengan keterangan tanggal aslinya.**
   - Contoh: pada 3 Januari user mencatat makan 30 Desember. Dicatat di bulan berjalan (Januari) dengan keterangan tanggal asli 30 Desember.
   - Ringkasan bulan yang sudah ditutup tidak berubah (potret, keputusan 44).
   - Di riwayat, catatan susulan harus ditandai jelas sebagai "susulan", lengkap dengan tanggal asli, sehingga terlihat bahwa ia dicatat belakangan.
   - Konsekuensi untuk analisis: laporan per tanggal kejadian dan laporan per bulan pencatatan bisa sedikit berbeda. Perlu diputuskan nanti laporan mana yang jadi acuan utama.
55. **Pemicu "token tinggal sedikit": sekali per kebutuhan per bulan saat melewati ambang, dan notifikasi "habis" terpisah sekali saat token nol.** (pilihan 10A)
56. **Bentuk email: jenis penting dikirim langsung satu per satu, jenis lain digabung jadi ringkasan harian.** (pilihan 13A)
   - Jenis yang dianggap penting dapat diatur lewat pengaturan notifikasi per jenis (keputusan 23 dan 24).
   - Usulan jenis penting awal: pinjaman belum lunas, Kantong Tekor habis, pengingat jatuh tempo, dan pengingat Tutup Bulan.
13. **Pecahan di dalam Kantong Tabungan bersifat bebas.**
   - User menamai pecahan sesuai kebutuhan, tanpa aturan khusus: bisa per tujuan (Dana Darurat, Liburan), per tempat (rekening, celengan), atau lainnya.
   - Belum dibahas: target nominal dan progres per pecahan, serta perpindahan antar pecahan (yang juga wajib ter-log).
