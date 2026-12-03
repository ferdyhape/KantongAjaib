import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import SystemPage from './SystemPage'

export default function ForbiddenPage() {
  const { t } = useTranslation()
  return (
    <SystemPage code="403" title={t('system.forbidden.title')} text={t('system.forbidden.text')} testId="page-403">
      <Link to="/" className="btn">{t('system.home')}</Link>
    </SystemPage>
  )
}
