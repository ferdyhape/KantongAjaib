import { useTranslation } from 'react-i18next'
import SystemPage from './SystemPage'

type Props = { onRetry?: () => void }

/** No router and no error details: used by ErrorBoundary both outside and inside routes. */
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
