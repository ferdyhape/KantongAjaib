# 07 — Kesiapan Portfolio

Dikerjakan di R7 (sebagian bisa lebih awal). Tujuan: repo aman dibuka ke publik.

## Wajib sebelum publik
- [ ] **Rahasia:** pastikan tidak ada `.env`, kunci, token, kata sandi di riwayat git (`git log -p` + pemindai seperti gitleaks/trufflehog atas seluruh riwayat)
- [x] **`docs/private/server-access.md`:** terkonfirmasi diabaikan git dan tidak pernah di-commit (audit I). Tidak ada rahasia di berkas maupun riwayat. Tetap bila perlu rotasi kredensial sendiri
- [ ] **Akun contoh:** `AkunNormalSeeder`/`DemoSeeder` memuat email dan kata sandi contoh (`normal@kantongajaib.test`, `password`); pastikan hanya data fiktif dan tidak sama dengan akun produksi
- [ ] **Alamat server/host/IP/domain produksi** di `deploy.yml`, `deploy/*.sh`, dokumen: ganti dengan placeholder atau dokumentasikan sebagai variabel/secret
- [x] **`frontend/vite.log`:** diabaikan lewat `*.log`, tidak terlacak
- [ ] **Metadata commit memuat 3 email pribadi** (termasuk email kerja dan Gmail): perlu `git filter-repo` (mailmap) atau repo baru (D5)
- [ ] **6 gambar rujukan pihak ketiga** di `docs/frontend-reference/` terlacak: hapus dari HEAD dan riwayat
- [ ] Domain produksi, user server, path aaPanel tertanam di skrip deploy/dokumen; path lokal `D:\...` muncul: samarkan
- [ ] Tidak ada LICENSE dan README akar; README backend/frontend masih template
- [ ] **Gambar referensi `docs/frontend-reference/*.jpeg`:** ini rujukan desain milik pihak lain dan terlacak di git; hapus dari repo (dan riwayat bila perlu) atau ganti dengan tangkapan layar karya sendiri
- [ ] **Lisensi:** pilih (mis. MIT) dan tambahkan `LICENSE`; periksa lisensi font/ikon/pustaka
- [ ] **Data pribadi pemilik** (nama, email, path lokal seperti `D:\Research\…`) di dokumen/log: bersihkan

## README untuk publik
- [ ] README berbahasa Inggris: apa itu, fitur, tangkapan layar/GIF, tumpukan teknologi, arsitektur singkat, cara menjalankan lokal, cara menguji
- [ ] Bagian "keputusan desain" (ledger append-only, token, Tutup Bulan) sebagai nilai jual
- [ ] Demo langsung (opsional) dengan akun demo terpisah dari produksi
- [ ] Lencana CI (opsional)

## Kualitas yang dilihat pewawancara
- [ ] Riwayat commit rapi (pesan Inggris dari titik rombak; riwayat lama dibiarkan atau di-squash, lihat D5)
- [ ] CI menjalankan uji backend + frontend
- [ ] Tidak ada `TODO`/komentar Indonesia tersisa
- [ ] Docs dua bahasa atau Inggris saja (D5)

## Keputusan terkait
Riwayat git: **bersihkan (filter-repo)** vs **repo baru tanpa riwayat** vs **biarkan** bila audit bersih. Lihat D5.
