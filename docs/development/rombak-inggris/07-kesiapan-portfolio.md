# 07 — Kesiapan Portfolio

Dikerjakan di R7 (sebagian bisa lebih awal). Tujuan: repo aman dibuka ke publik.

## Wajib sebelum publik
- [ ] **Rahasia:** pastikan tidak ada `.env`, kunci, token, kata sandi di riwayat git (`git log -p` + pemindai seperti gitleaks/trufflehog atas seluruh riwayat)
- [x] **`docs/private/server-access.md`:** terkonfirmasi diabaikan git dan tidak pernah di-commit (audit I). Tidak ada rahasia di berkas maupun riwayat. Tetap bila perlu rotasi kredensial sendiri
- [x] **Akun contoh:** `AkunNormalSeeder`/`DemoSeeder` memuat email dan kata sandi contoh (`normal@kantongajaib.test`, `password`); pastikan hanya data fiktif dan tidak sama dengan akun produksi
- [x] **Alamat server/host/IP/domain produksi** (HEAD; riwayat tetap memuatnya) di `deploy.yml`, `deploy/*.sh`, dokumen: ganti dengan placeholder atau dokumentasikan sebagai variabel/secret
- [x] **`frontend/vite.log`:** diabaikan lewat `*.log`, tidak terlacak
- [ ] **Metadata commit memuat 3 email pribadi** (termasuk email kerja dan Gmail): perlu `git filter-repo` (mailmap) atau repo baru (D5)
- [x] **6 gambar rujukan pihak ketiga** dihapus dari HEAD (`git rm`, belum di-commit); [ ] masih ada di riwayat
- [x] Domain produksi, user server, path aaPanel di skrip deploy/dokumen diganti variabel/placeholder; path lokal `D:\...` dibersihkan (sisa: catatan historis revision-log #131-133 dan dokumen audit rombak-inggris)
- [x] LICENSE dan README akar ada; README backend/frontend diganti
- [x] **Gambar referensi `docs/frontend-reference/*.jpeg`:** dihapus dari HEAD
- [x] **Lisensi:** MIT ditambahkan; dependensi produksi permisif, dev-only ada LGPL-3.0/MPL-2.0/CC-BY-4.0, Poppins OFL, ikon buatan sendiri
- [x] **Data pribadi pemilik** di dokumen HEAD dibersihkan (kecuali catatan historis di atas); riwayat commit belum

## README untuk publik
- [x] README berbahasa Inggris (tangkapan layar: bagian placeholder, pemilik menambahkan)
- [x] Bagian "keputusan desain" (ledger append-only, token, Tutup Bulan) sebagai nilai jual
- [ ] Demo langsung (opsional) dengan akun demo terpisah dari produksi
- [ ] Lencana CI (opsional)

## Kualitas yang dilihat pewawancara
- [ ] Riwayat commit rapi (pesan Inggris dari titik rombak; riwayat lama dibiarkan atau di-squash, lihat D5)
- [x] CI menjalankan uji backend + frontend (belum terverifikasi di runner)
- [x] Tidak ada `TODO`/komentar Indonesia tersisa (hasil pemindaian heuristik; tes/i18n/data Indonesia sengaja tetap)
- [ ] Docs dua bahasa atau Inggris saja (D5)

## Keputusan terkait
Riwayat git: **bersihkan (filter-repo)** vs **repo baru tanpa riwayat** vs **biarkan** bila audit bersih. Lihat D5.
