# Checklist Development — Kantong Ajaib

**Status:** Draft · **Terkait:** [roadmap.md](roadmap.md), [git-workflow.md](git-workflow.md)

Dua bagian: (1) templat Definisi Selesai yang dipakai ulang untuk tiap modul, (2) tracker status.

> **Aturan bagian:** tiap butir di bagian 1 adalah KANDIDAT. Pertahankan hanya bila pemilik mengonfirmasi berlaku; tulis `Tidak berlaku — diputuskan …` untuk sisanya. Tambahkan butir yang diminta pemilik.

## 1. Definisi Selesai per Modul

- [ ] Aturan bisnis modul diterapkan di server, bukan di SPA (ADR-001).
- [ ] Setiap perpindahan dana antar kantong dalam transaksi atomik dan tercatat di log append-only; tidak ada edit atau hapus log (Keputusan #8, #52).
- [ ] Data master tidak dihapus permanen, dan jatah serta ringkasan menyimpan salinan nilai (Keputusan #52).
- [ ] Tampilan memberi tanda jelas untuk saldo minus, token tambahan, catatan susulan, dan penalangan (Keputusan #3, #33, #42, #54), bila modul menyentuhnya.
- [ ] Uji: <!-- FILL: perintah dan apa yang harus tercakup; alat uji belum dipilih. -->
- [ ] Setiap kebutuhan dan kriteria penerimaan di PRD modul dicek satu per satu.
- [ ] Setiap penyimpangan dari dokumen dicatat di [revision-log.md](revision-log.md) SEBELUM perubahan diserahkan.
- [ ] [work-log.md](work-log.md) diperbarui.

## 2. Tracker Status

| Fase | Modul | Status | Catatan |
| --- | --- | --- | --- |
| <!-- FILL: satu baris per fase yang dikonfirmasi --> | | ⬜ Belum dimulai | |

**Legenda:** ⬜ Belum dimulai · 🟡 Sedang dikerjakan · 🟢 Selesai (lolos bagian 1) · 🔴 Terblokir (alasan di Catatan + revision log)

Perbarui di awal (🟡, sebelum menulis kode) dan di akhir (🟢) setiap fase.
