# Work Log — Kantong Ajaib

**Status:** Dokumen hidup · **Terkait:** [roadmap.md](roadmap.md), [checklist.md](checklist.md)

Catatan kemajuan kronologis: "apa yang dikerjakan", bukan "apa yang diputuskan" (itu di [revision-log.md](revision-log.md)). Tambahkan entri baru setelah setiap sesi kerja, **terbaru di ATAS**. Jangan menghapus entri lama; ini riwayat, bukan status terkini (status terkini ada di tracker [checklist.md](checklist.md)).

## Cara Mengisi

```markdown
## YYYY-MM-DD — <Orang / Agen> — <Fase/Modul>

**Selesai:**
- Ringkasan yang diselesaikan.

**Berkas yang diubah (bila ada):**
- `path/ke/berkas` — deskripsi singkat.

**Status:** 🟡 Sedang dikerjakan / 🟢 Selesai (perbarui juga tracker checklist, bila dipakai)

**Verifikasi (bila ada):** cara memeriksa, dan hasilnya

**Hambatan/catatan (opsional):**
- …
```

---

## 2026-12-01 — Claude Code (agen) — Persiapan dokumentasi

**Selesai:**
- Brainstorming konsep bersama pemilik dicatat di `docs/catatan-diskusi.md` (56 keputusan).
- Repo git diinisialisasi, commit pertama `be33697` berisi catatan diskusi; remote GitHub dipasang (belum push).
- Kerangka dokumentasi dibuat dengan paket data-model, flows, design-system, copilot, lalu diterjemahkan ke Indonesia dan diisi dari catatan diskusi dan jawaban kickoff.

**Berkas yang diubah:**
- `AGENTS.md`, `CLAUDE.md`, `.github/copilot-instructions.md`, `docs/**` — kerangka baru.

- Simulasi satu bulan dengan angka ilustrasi dijalankan dan ditulis di `docs/spec/simulasi-satu-bulan.md`; menemukan celah O8–O14 (ditambahkan ke pertanyaan terbuka).
- Celah O7–O15 dibahas dan dijawab satu per satu bersama pemilik; hasilnya Keputusan #65–#73 di spesifikasi (penutup kekurangan dipecah, menabung dari Dompet Utama, saldo awal, dialog pengeluaran langsung, dana tagihan, periode dengan tanggal mulai, dialog sebelum meminjam, tampilan tiga angka tabungan).

**Status:** 🟡 Sedang dikerjakan (berkas modul PRD dan isi roadmap menunggu jawaban pemilik).

**Verifikasi:** `scaffold.sh --check` dijalankan untuk mencari sisa penanda; hasil dan sisa penanda dilaporkan ke pemilik.

**Hambatan/catatan:**
- Daftar modul PRD, versi teknologi, alat uji, dan strategi cadangan belum dikonfirmasi.
