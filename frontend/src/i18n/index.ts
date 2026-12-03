import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import { reverseDate } from '@/lib/format'
import { rp, rpShort } from '@/lib/money'

type Catalog = Record<string, unknown>

/** Setiap berkas `locales/<kode>.json` otomatis menjadi satu bahasa; menambah bahasa cukup menambah berkasnya. */
const files = import.meta.glob<{ default: Catalog }>('./locales/*.json', { eager: true })

export const resources: Record<string, { translation: Catalog }> = Object.fromEntries(
  Object.entries(files).map(([path, mod]) => [path.replace(/^.*\/([\w-]+)\.json$/, '$1'), { translation: mod.default }]),
)

export const DEFAULT_LOCALE = 'id'
export const LOCALE_STORAGE_KEY = 'kantong-locale'
export const supportedLocales = Object.keys(resources)

const isSupported = (code: string | null | undefined): code is string => !!code && supportedLocales.includes(code)

/** Bahasa awal: pilihan tersimpan, lalu bahasa browser, lalu bawaan. */
function detectLocale(): string {
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY)
    if (isSupported(stored)) return stored
    const nav = navigator.language?.slice(0, 2).toLowerCase()
    if (isSupported(nav)) return nav
  } catch {
    // penyimpanan tidak tersedia: pakai bawaan
  }
  return DEFAULT_LOCALE
}

void i18n.use(initReactI18next).init({
  resources,
  lng: detectLocale(),
  fallbackLng: DEFAULT_LOCALE,
  initAsync: false,
  returnNull: false,
  interpolation: { escapeValue: false },
})

// Format dalam katalog: {{jumlah, rupiah}}, {{jumlah, rupiahShort}}, {{tanggal, isoDate}}; mengikuti bahasa aktif.
i18n.services.formatter?.add('rupiah', (value, lng) => rp(value as number, lng))
i18n.services.formatter?.add('rupiahShort', (value, lng) => rpShort(value as number, lng))
i18n.services.formatter?.add('isoDate', (value) => reverseDate(String(value)))

/** Kode bahasa aktif; satu-satunya sumber bahasa untuk format angka/tanggal dan teks. */
export const currentLocale = (): string => i18n.resolvedLanguage ?? i18n.language ?? DEFAULT_LOCALE

/** Hook yang membuat komponen dirender ulang saat bahasa berganti. */
export function useLocale(): string {
  const { i18n: instance } = useTranslation()
  return instance.resolvedLanguage ?? instance.language ?? DEFAULT_LOCALE
}

export async function setLocale(code: string): Promise<void> {
  if (!isSupported(code)) return
  await i18n.changeLanguage(code)
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, code)
  } catch {
    // diabaikan
  }
  document.documentElement.lang = code
}

export default i18n
