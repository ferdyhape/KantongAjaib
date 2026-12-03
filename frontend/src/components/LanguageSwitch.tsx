import { useTranslation } from 'react-i18next'
import { setLocale, useLocale } from '@/i18n'
import type { Locale } from '@/api/api'

export const LOCALE_CHOICES: Locale[] = ['id', 'en']

/** Pemilih bahasa ringkas (ID | EN) untuk halaman tanpa sesi; pilihan disimpan di localStorage. */
export default function LanguageSwitch() {
  const { t } = useTranslation()
  const current = useLocale()
  return (
    <div className="lang-switch" role="group" aria-label={t('settings.language.label')}>
      {LOCALE_CHOICES.map((code) => (
        <button key={code} type="button" lang={code} aria-pressed={current === code} aria-label={t(`settings.language.${code}`)} title={t(`settings.language.${code}`)} onClick={() => void setLocale(code)}>
          {code.toUpperCase()}
        </button>
      ))}
    </div>
  )
}
