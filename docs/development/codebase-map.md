# Peta Kode

Panduan menemukan titik masuk dan tanggung jawab di kode, tanpa mendaftar tiap berkas. Path relatif terhadap root repositori.

> **Aturan bagian:** tulis `Tidak berlaku — diputuskan …` untuk bagian yang tidak cocok. Selama belum ada kode, pertahankan berkas ini sebagai kerangka.

**Status:** belum ada kode.

## Titik Masuk

Belum ada. Rencana struktur (Keputusan #59):

```
backend/    aplikasi Laravel (API, penjadwal)
frontend/   SPA React + TypeScript (PWA)
```

<!-- FILL: cara program dijalankan, setelah ada kode. -->

## Area dan Tanggung Jawab

- **`backend/`:** aturan bisnis, transaksi atomik, log append-only, penjadwal, email SMTP, API.
- **`frontend/`:** layar dan interaksi; tanpa aturan bisnis.

<!-- FILL: rincian area di dalam masing-masing setelah ada kode. -->

## Uji

<!-- FILL: lokasi uji dan cara menjalankannya; belum ada. -->

## Pemeliharaan

Perbarui berkas ini dalam perubahan YANG SAMA yang menambah atau menghapus titik masuk, atau mengubah tanggung jawab berkas inti. Jelaskan tanggung jawab dan hubungan, bukan daftar berkas.
