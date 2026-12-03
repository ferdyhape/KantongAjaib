# Indeks Dokumentasi — Kantong Ajaib

Satu pintu masuk ke seluruh dokumentasi proyek (lihat [AGENTS.md](../AGENTS.md) untuk instruksi agen).

> **Aturan bagian:** dokumen atau bagian yang tidak berlaku ditandai `Tidak berlaku — diputuskan YYYY-MM-DD oleh <siapa>` dan dicatat di [revision-log.md](development/revision-log.md); tidak pernah dihapus diam-diam.

## Struktur

```
docs/
├── catatan-diskusi.md   arsip sumber: catatan brainstorming awal (tidak diubah lagi)
├── spec/                sumber kebenaran aturan domain & bisnis
├── prd/                 kebutuhan per modul
├── architecture/        keputusan teknis
└── development/         proses kerja: roadmap, checklist, git workflow, log
```

**Alur baca:** Spesifikasi (apa & mengapa) → PRD (detail modul) → Arsitektur (cara membangun) → Development (cara bekerja).

## Dokumen inti

- [spec/specification.md](spec/specification.md), [spec/simulasi-satu-bulan.md](spec/simulasi-satu-bulan.md) (simulasi ilustrasi untuk menguji aturan)
- [prd/README.md](prd/README.md), [prd/00-overview.md](prd/00-overview.md), [prd/99-open-questions-and-assumptions.md](prd/99-open-questions-and-assumptions.md)
- [architecture/README.md](architecture/README.md), [00-tech-stack-adr.md](architecture/00-tech-stack-adr.md), [01-architecture-overview.md](architecture/01-architecture-overview.md)
- [development/roadmap.md](development/roadmap.md), [checklist.md](development/checklist.md), [git-workflow.md](development/git-workflow.md), [codebase-map.md](development/codebase-map.md), [work-log.md](development/work-log.md), [revision-log.md](development/revision-log.md), [shortcut-checklist.md](development/shortcut-checklist.md), [rombak-inggris/](development/rombak-inggris/README.md) (rencana rombak Inggris + i18n)

## Dokumen opsional (hanya yang dipilih pemilik)

<!-- scaffold:optional-docs  (marker yang dipakai scaffold.sh; pertahankan, jangan diterjemahkan. Tautan paket yang dipilih ditambahkan tepat di bawah.) -->
- [architecture/04-design-system.md](architecture/04-design-system.md) — design system
- [architecture/03-flow-diagrams.md](architecture/03-flow-diagrams.md) — diagram alur
- [architecture/02-data-model.md](architecture/02-data-model.md) — model data

## Arsip sumber

- [catatan-diskusi.md](catatan-diskusi.md) — catatan brainstorming 2026-11-29 s.d. 2026-12-01 yang menjadi sumber [spesifikasi](spec/specification.md) (Keputusan #1–#56). Dibiarkan apa adanya sebagai arsip; sumber kebenaran sekarang adalah spesifikasi.

## Menjaga Dokumentasi Tetap Sinkron

1. **Satu sumber kebenaran untuk tiap jenis informasi.** Jangan menduplikasi informasi yang sama di dua tempat.
2. **Perubahan kebutuhan berlaku dua arah:** perbarui PRD, Riwayat Keputusan di spesifikasi, dan dokumen arsitektur yang terpengaruh dalam perubahan yang sama, lalu catat di revision log.
3. **Jangan berasumsi bila ambigu:** tanyakan dulu dengan contoh konkret.
