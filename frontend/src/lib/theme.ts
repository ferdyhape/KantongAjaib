import type { CSSProperties } from 'react'

/** Six category colors from tokens (--cat-1..6); same order on all pages. */
export const categoryPalette = [1, 2, 3, 4, 5, 6].map((n) => `var(--cat-${n})`)

/** Six colors dedicated to tokens/needs; deliberately without green and red (those belong to income and spend). */
export const tokenPalette = [1, 2, 3, 4, 5, 6].map((n) => `var(--tok-${n})`)

// One color per pocket; its pastel background is derived from that color so the dark theme is also correct.
export const tone = (c: string): CSSProperties =>
  ({ '--tone': c, '--tint': `color-mix(in srgb, ${c} 16%, transparent)` }) as CSSProperties
