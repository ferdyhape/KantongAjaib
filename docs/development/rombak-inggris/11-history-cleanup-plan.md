# 11 — Rencana Pembersihan Riwayat Git (D5)

**STATUS: BELUM DIJALANKAN.** Semua perintah di bawah bertanda `# NOT RUN`. Jangan dijalankan tanpa persetujuan pemilik. Operasi ini menulis ulang riwayat dan butuh force-push.

## Masalah yang tersisa di riwayat
- 3 email pribadi di metadata commit (author/committer).
- 6 gambar rujukan pihak ketiga di `docs/frontend-reference/` (sudah dihapus dari HEAD).
- Domain/user/path server produksi di commit lama (`deploy.yml`, `deploy/*.sh`, docs, revision-log).
- Hasil audit rahasia atas seluruh riwayat belum ada.

## 0. Prasyarat
- Pekerjaan R9 di HEAD sudah di-commit dan di-merge (kerja di cabang bersih).
- Pasang `git-filter-repo`, `gitleaks` atau `trufflehog`.
- Tidak ada pekerjaan tak ter-commit; beri tahu semua kolaborator.

## 1. Cadangan dan tag (sebelum apa pun)
```bash
# NOT RUN
git clone --mirror <url-repo> kantong-ajaib-backup.git
git bundle create kantong-ajaib-pre-cleanup.bundle --all
git tag pre-history-cleanup-2026 main
```
Simpan cadangan di luar repo dan jangan dipublikasikan (memuat data yang akan dibuang).

## 2. Audit
```bash
# NOT RUN
gitleaks detect --source . --log-opts="--all" --report-format json --report-path ../gitleaks-report.json
trufflehog git file://$PWD --only-verified
git log --all --format='%an <%ae>%n%cn <%ce>' | sort -u
git log --all --diff-filter=A --name-only --format= | sort -u | grep -Ei '\.env|\.pem|\.key|id_rsa|server-access'
git log --all -S'APP_KEY=base64' --oneline
git log --all --oneline -- docs/frontend-reference docs/private
```
Hasil audit menentukan apakah perlu rotasi kredensial dan path tambahan di langkah 3. Bila rahasia asli ditemukan: rotasi dulu, baru bersihkan.

## 3. Tulis ulang dengan git-filter-repo
Kerjakan di klon baru segar (filter-repo menolak klon bukan-segar).
```bash
# NOT RUN
git clone <url-repo> kantong-ajaib-clean && cd kantong-ajaib-clean

cat > ../mailmap.txt <<'EOF'
Kantong Ajaib Dev <dev@example.com> <email-pribadi-1@example.com>
Kantong Ajaib Dev <dev@example.com> <email-pribadi-2@example.com>
Kantong Ajaib Dev <dev@example.com> <email-pribadi-3@example.com>
EOF

cat > ../replace.txt <<'EOF'
kantong-ajaib.ferdyhape.com==>app.example.com
ferdyhape==><owner>
hapeworld==><deploy-user>
EOF

git filter-repo \
  --mailmap ../mailmap.txt \
  --invert-paths --path docs/frontend-reference --path docs/private \
  --replace-text ../replace.txt
```
Tambahkan `--path <berkas>` untuk tiap berkas bermasalah hasil audit. Catatan: `--replace-text` juga menyentuh isi tes/dokumen; periksa hasilnya (gate harus tetap lulus).

## 4. Verifikasi
```bash
# NOT RUN
git log --all --format='%ae %ce' | sort -u            # hanya email baru
git log --all --oneline -- docs/frontend-reference    # kosong
git grep -I -n -e ferdyhape -e hapeworld $(git rev-list --all) | head   # kosong
gitleaks detect --source . --log-opts="--all"
git diff --stat <HEAD-lama> HEAD -- . ':!docs/frontend-reference'       # pohon sama kecuali substitusi
git count-objects -vH
cd backend && composer install && php artisan test && cd ../frontend && npm ci && npm run lint && npx tsc -b && npx vitest run && npm run build
```

## 5. Force-push dan dampaknya
```bash
# NOT RUN
git remote add origin <url-repo>      # filter-repo melepas remote
git push --force --all origin
git push --force --tags origin
```
- Semua hash commit berubah; kolaborator harus klon ulang (jangan `pull`/merge).
- PR, fork, klon, dan cache GitHub tetap menyimpan objek lama; minta GitHub Support menghapus objek yatim dan cache tampilan (commit lama masih bisa diakses lewat SHA).
- Aturan proteksi cabang mungkin perlu dimatikan sementara.
- Setiap rahasia yang pernah bocor tetap dianggap bocor: rotasi.
- Ulangi pada `develop` dan cabang lain, atau hapus cabang yang tidak perlu.

## 6. Alternatif: repo baru tanpa riwayat
Bila audit menunjukkan terlalu banyak masalah atau riwayat lama tidak bernilai:
```bash
# NOT RUN
git checkout --orphan portfolio main
git commit -m "Initial public release"
# buat repo baru di GitHub, lalu push cabang ini sebagai main
```
Kelebihan: tidak ada jejak lama, tanpa risiko cache objek (repo lama dihapus/diprivatkan). Kekurangan: riwayat kerja hilang; kurang menunjukkan proses pengembangan. Opsi tengah: squash per fase.

## 7. Setelah selesai
- Arsipkan `catatan-diskusi.md` dan `work-log.md` (D5) sebelum push bila dimau.
- Ubah revision-log dengan entri baru (tanpa menulis ulang entri lama).
- Centang butir riwayat di berkas 07 dan 04 hanya setelah verifikasi langkah 4 lulus.
