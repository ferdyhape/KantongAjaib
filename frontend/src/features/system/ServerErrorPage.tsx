import { useTranslation } from 'react-i18next'
import SystemPage from './SystemPage'

type Props = { onRetry?: () => void }

/** Tanpa router dan tanpa detail galat: dipakai ErrorBoundary di luar maupun di dalam rute. */
export default function ServerErrorPage({ onRetry }: Props) {
  const { t } = useTranslation()
  return (
    <SystemPage code="500" title={t('system.serverError.title')} text={t('system.serverError.text')} testId="page-500">
      <button type="button" className="btn" onClick={onRetry ?? (() => window.location.reload())}>
        {onRetry ? t('system.retry') : t('system.reload')}
      </button>
      <a href="/" className="btn secondary">{t('system.home')}</a>
    </SystemPage>
  )
}
