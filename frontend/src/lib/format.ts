import { currentLocale, DEFAULT_LOCALE } from '@/i18n'

/** Aturan format per bahasa. Menambah bahasa cukup menambah satu entri di sini dan satu berkas locales/<kode>.json. */
export type LocaleRules = {
  /** Kode BCP 47 untuk Intl. */
  intl: string
  thousands: string
  decimal: string
  /** Singkatan ribu, juta, miliar untuk nominal ringkas. */
  short: [string, string, string]
  /** Akhiran pengali yang dikenali saat membaca nominal (huruf kecil). */
  suffixes: Record<string, number>
}

export const LOCALE_RULES: Record<string, LocaleRules> = {
  id: { intl: 'id-ID', thousands: '.', decimal: ',', short: ['rb', 'jt', 'M'], suffixes: { k: 1e3, rb: 1e3, jt: 1e6 } },
  en: { intl: 'en-US', thousands: ',', decimal: '.', short: ['K', 'M', 'B'], suffixes: { k: 1e3, m: 1e6, b: 1e9 } },
}

export const rulesFor = (locale: string = currentLocale()): LocaleRules => LOCALE_RULES[locale] ?? LOCALE_RULES[DEFAULT_LOCALE]

export const formatNumber = (n: number, locale?: string) => n.toLocaleString(rulesFor(locale).intl)

const toDate = (iso: string) => new Date(`${iso}`.length === 10 ? `${iso}T00:00:00` : iso)

export type DayOptions = { weekday?: boolean; year?: boolean; shortMonth?: boolean }

/** Tanggal "3 Desember" (opsional hari, tahun, bulan singkat) dari `YYYY-MM-DD` atau waktu ISO. */
export function dayLabel(iso: string, { weekday, year, shortMonth }: DayOptions = {}, locale?: string): string {
  return toDate(iso).toLocaleDateString(rulesFor(locale).intl, {
    ...(weekday && { weekday: 'long' as const }),
    day: 'numeric',
    month: shortMonth ? 'short' : 'long',
    ...(year && { year: 'numeric' as const }),
  })
}

/** "Desember 2026" dari `YYYY-MM` (atau tanggal penuh). */
export function monthYear(ym: string, locale?: string): string {
  const [y, m] = ym.split('-').map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString(rulesFor(locale).intl, { month: 'long', year: 'numeric' })
}

/** Jam:menit; `seconds` menambah detik dalam format 24 jam. */
export function clock(iso: string, { seconds }: { seconds?: boolean } = {}, locale?: string): string {
  return new Date(iso).toLocaleTimeString(rulesFor(locale).intl, {
    hour: '2-digit',
    minute: '2-digit',
    ...(seconds && { second: '2-digit' as const, hour12: false }),
  })
}

/** `YYYY-MM-DD` ke `DD-MM-YYYY`, dipakai di pesan galat. */
export const reverseDate = (iso: string) => iso.split('-').reverse().join('-')

/** Label periode ringkas untuk sumbu grafik, mis. "Des 26". */
export const shortPeriod = (ym: string, locale?: string) => `${monthYear(ym, locale).slice(0, 3)} ${ym.slice(2, 4)}`
