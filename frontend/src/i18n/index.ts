import i18n from 'i18next'
import { initReactI18next, useTranslation } from 'react-i18next'
import { reverseDate } from '@/lib/format'
import { rp, rpShort } from '@/lib/money'
import { localizeManifest } from './manifest'

type Catalog = Record<string, unknown>

/** Every `locales/<code>.json` file automatically becomes a language; adding a language just means adding its file. */
const files = import.meta.glob<{ default: Catalog }>('./locales/*.json', { eager: true })

export const resources: Record<string, { translation: Catalog }> = Object.fromEntries(
  Object.entries(files).map(([path, mod]) => [path.replace(/^.*\/([\w-]+)\.json$/, '$1'), { translation: mod.default }]),
)

/** Cadangan bila bahasa browser bukan Indonesia (D3). */
export const DEFAULT_LOCALE = 'en'
export const LOCALE_STORAGE_KEY = 'kantong-locale'
export const supportedLocales = Object.keys(resources)

export const isSupported = (code: string | null | undefined): code is string => !!code && supportedLocales.includes(code)

/** Browser language: `id*` becomes `id`, other supported codes are used, the rest fall back to the default language. */
export function browserLocale(): string {
  const nav = (typeof navigator === 'undefined' ? '' : navigator.language ?? '').slice(0, 2).toLowerCase()
  return isSupported(nav) ? nav : DEFAULT_LOCALE
}

/** Order: language saved on the account, then localStorage, then the browser language. */
export function detectLocale(userLocale?: string | null): string {
  if (isSupported(userLocale)) return userLocale
  try {
    const stored = localStorage.getItem(LOCALE_STORAGE_KEY)
    if (isSupported(stored)) return stored
  } catch {
    // storage unavailable: fall through to the browser language
  }
  return browserLocale()
}

void i18n.use(initReactI18next).init({
  resources,
  lng: detectLocale(),
  fallbackLng: DEFAULT_LOCALE,
  initAsync: false,
  returnNull: false,
  interpolation: { escapeValue: false },
})

// Formats in the catalog: {{jumlah, rupiah}}, {{jumlah, rupiahShort}}, {{tanggal, isoDate}}; they follow the active language.
i18n.services.formatter?.add('rupiah', (value, lng) => rp(value as number, lng))
i18n.services.formatter?.add('rupiahShort', (value, lng) => rpShort(value as number, lng))
i18n.services.formatter?.add('isoDate', (value) => reverseDate(String(value)))

/** Active language code; the single source of language for number/date formats and text. */
export const currentLocale = (): string => i18n.resolvedLanguage ?? i18n.language ?? DEFAULT_LOCALE

/** Hook that re-renders the component when the language changes. */
export function useLocale(): string {
  const { i18n: instance } = useTranslation()
  return instance.resolvedLanguage ?? instance.language ?? DEFAULT_LOCALE
}

/** Syncs <html lang>, the meta description, and the PWA manifest with the active language. */
function syncDocument(code: string) {
  document.documentElement.lang = code
  document.querySelector('meta[name="description"]')?.setAttribute('content', i18n.t('manifest.description', { lng: code }))
  void localizeManifest(code)
}

export async function setLocale(code: string): Promise<void> {
  if (!isSupported(code)) return
  await i18n.changeLanguage(code)
  try {
    localStorage.setItem(LOCALE_STORAGE_KEY, code)
  } catch {
    // diabaikan
  }
  syncDocument(code)
}

syncDocument(currentLocale())

export default i18n
