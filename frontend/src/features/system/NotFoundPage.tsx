import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import SystemPage from './SystemPage'

export default function NotFoundPage() {
  const { t } = useTranslation()
  return (
    <SystemPage code="404" title={t('system.notFound.title')} text={t('system.notFound.text')} testId="page-404">
      <Link to="/" className="btn">{t('system.home')}</Link>
    </SystemPage>
  )
}
