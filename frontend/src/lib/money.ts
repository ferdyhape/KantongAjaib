import { formatNumber, monthYear, rulesFor } from './format'

/** Rupiah format using the active locale's separators (id: Rp 1.250.000, en: Rp 1,250,000); empty or invalid values show Rp 0, never NaN. */
export const rp = (v: string | number | null | undefined, locale?: string) => {
  const n = Number(v)
  return `Rp ${formatNumber(Number.isFinite(n) ? n : 0, locale)}`
}

export const periodLabel = (key: string, locale?: string) => monthYear(key, locale)

/** Abbreviated secondary amount (id: rb/jt/M, en: K/M/B); one decimal, no trailing zero. Only for supporting figures, not what is calculated or paid. */
export const rpShort = (v: string | number | null | undefined, locale?: string) => {
  const n = Number(v)
  const x = Number.isFinite(n) ? n : 0
  const a = Math.abs(x)
  const [k, m, b] = rulesFor(locale).short
  const fmt = (d: number, u: string) => `${formatNumber(Math.round((a / d) * 10) / 10, locale)}\u00a0${u}`
  let body: string
  if (a < 1000) body = formatNumber(a, locale)
  else if (Math.round(a / 100) / 10 < 1000) body = fmt(1e3, k)
  else if (Math.round(a / 1e5) / 10 < 1000) body = fmt(1e6, m)
  else body = fmt(1e9, b)
  return `${x < 0 ? '-' : ''}Rp\u00a0${body}`
}