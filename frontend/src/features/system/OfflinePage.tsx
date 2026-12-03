import { useTranslation } from 'react-i18next'
import SystemPage from './SystemPage'

type Props = { onRetry?: () => void }

export default function OfflinePage({ onRetry }: Props) {
  const { t } = useTranslation()
  return (
    <SystemPage code="OFF" title={t('system.offline.title')} text={t('system.offline.text')} testId="page-offline">
      <button type="button" className="btn" onClick={onRetry ?? (() => window.location.reload())}>{t('system.retry')}</button>
    </SystemPage>
  )
}
