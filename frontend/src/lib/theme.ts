import type { CSSProperties } from 'react'

/** Enam warna kategori dari token (--cat-1..6); urutan sama di semua halaman. */
export const categoryPalette = [1, 2, 3, 4, 5, 6].map((n) => `var(--cat-${n})`)

/** Enam warna khusus token/kebutuhan; sengaja tanpa hijau dan merah (itu milik masuk dan keluar). */
export const tokenPalette = [1, 2, 3, 4, 5, 6].map((n) => `var(--tok-${n})`)

// Satu warna per kantong; latar pastelnya diturunkan dari warna itu agar tema gelap ikut benar.
export const tone = (c: string): CSSProperties =>
  ({ '--tone': c, '--tint': `color-mix(in srgb, ${c} 16%, transparent)` }) as CSSProperties
