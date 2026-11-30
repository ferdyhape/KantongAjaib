# Arsitektur & Desain Teknis — Kantong Ajaib

> Bagian dari dokumentasi proyek, lihat [docs/INDEX.md](../INDEX.md).

Acuan teknis, terpisah dari kebutuhan di [docs/prd/](../prd/README.md) dan aturan di [docs/spec/](../spec/specification.md).

## Dokumen

1. [00-tech-stack-adr.md](00-tech-stack-adr.md) — catatan keputusan teknologi.
2. [01-architecture-overview.md](01-architecture-overview.md) — komponen dan struktur.

Dokumen opsional (model data, diagram alur, design system) hanya ada bila tercantum di [INDEX.md](../INDEX.md): [02-data-model.md](02-data-model.md), [03-flow-diagrams.md](03-flow-diagrams.md), [04-design-system.md](04-design-system.md).

## Status

- Stack dan bentuk app dikonfirmasi pemilik pada 2026-12-01: Laravel API, MySQL, React + TypeScript SPA + PWA online-first, satu repo, satu server (ADR-001).
- **Tertunda:** versi dan pustaka, alat uji, strategi cadangan, hosting detail, struktur kode di dalam `backend/` dan `frontend/`, nilai visual design system.

**Batas review:** keputusan yang berdampak biaya, vendor, atau arah produk perlu konfirmasi pemilik dan dicatat. Detail implementasi murni adalah pertimbangan pengembang dan tidak direview satu per satu.

Bila perubahan kebutuhan memengaruhi arsitektur, perbarui folder ini dalam perubahan yang sama.
