import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Route, Routes } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { ApiError, fetchMe } from '@/api/api'
import { currentLocale, isSupported, setLocale } from '@/i18n'
import HomePage from '@/features/home/HomePage'
import HistoryPage from '@/features/transactions/HistoryPage'
import AllotmentPage from '@/features/allotment/AllotmentPage'
import SearchPage from '@/features/transactions/SearchPage'
import PocketPage from '@/features/pockets/PocketPage'
import ReportsPage, { ReportDetailPage } from '@/features/reports/ReportsPage'
import NeedsPage from '@/features/needs/NeedsPage'
import LoginPage from '@/features/auth/LoginPage'
import { ForgotPage, RegisterPage, ResetPage, VerifyPage } from '@/features/auth/AuthPages'
import LogDetailPage from '@/features/log/LogDetailPage'
import LogPage from '@/features/log/LogPage'
import NotificationsPage from '@/features/notifications/NotificationsPage'
import NotificationPrefsPage from '@/features/notifications/NotificationPrefsPage'
import SettingsPage from '@/features/settings/SettingsPage'
import Shell from './Shell'
import SavingsPage from '@/features/pockets/SavingsPage'
import BillsPage from '@/features/bills/BillsPage'
import PeriodClosePage, { PeriodCloseBalance } from '@/features/period/PeriodClosePage'

import { PeriodHistoryDetail, PeriodHistoryPage, PeriodHistoryBalance } from '@/features/period/PeriodHistoryPage'

import NeedDetailPage from '@/features/needs/NeedDetailPage'
import PocketDetailPage from '@/features/pockets/PocketDetailPage'
import TransactionDetailPage from '@/features/transactions/TransactionDetailPage'

import { appLegacyRoutes, authLegacyRoutes } from './LegacyRedirects'
import Icon from '@/components/Icon'
import { AuthSkeleton } from '@/components/Skeletons'
import ForbiddenPage from '@/features/system/ForbiddenPage'
import NotFoundPage from '@/features/system/NotFoundPage'
import OfflinePage from '@/features/system/OfflinePage'
import ServerErrorPage from '@/features/system/ServerErrorPage'
import SystemListener from '@/features/system/SystemListener'

/** Petunjuk sesi sebelumnya: menentukan kerangka mana (konten atau masuk) yang ditampilkan saat status login belum diketahui. */
const AUTH_HINT = 'kantong-authed'

export default function App() {
  return (
    <>
      <SystemListener />
      <AppRoutes />
    </>
  )
}

function AppRoutes() {
  const { t } = useTranslation()
  const { data: user, isPending, error, refetch } = useQuery({
    queryKey: ['me'],
    queryFn: () =>
      fetchMe().catch((e) => {
        if (e instanceof ApiError && e.status === 401) return null
        throw e
      }),
  })

  useEffect(() => {
    if (user) localStorage.setItem(AUTH_HINT, '1')
    else if (user === null) localStorage.removeItem(AUTH_HINT)
  }, [user])

  // Bahasa tersimpan di akun mengalahkan localStorage dan bahasa browser.
  const userLocale = user?.locale
  useEffect(() => {
    if (userLocale && isSupported(userLocale) && userLocale !== currentLocale()) void setLocale(userLocale)
  }, [userLocale])

  if (isPending && !localStorage.getItem(AUTH_HINT)) return <AuthSkeleton />
  if (isPending)
    return (
      <div className="shell">
        <header className="topbar">
          <div className="brand">
            <span className="mark" aria-hidden="true">K</span>
            <span className="brand-name">{t('app.name')}</span>
          </div>
        </header>
        <nav className="nav" aria-hidden="true">
          <a><Icon name="home" /><span>{t('nav.home')}</span></a>
          <a><Icon name="wallet" /><span>{t('nav.allotment')}</span></a>
          <span className="fab"><Icon name="plus" /></span>
          <a><Icon name="bag" /><span>{t('nav.savings')}</span></a>
          <a><Icon name="gear" /><span>{t('nav.settings')}</span></a>
        </nav>
        <main className="shell-main">
          <span className="sr-only" role="status" aria-busy="true">{t('common.loading')}</span>
        </main>
      </div>
    )
  if (error) {
    const retry = () => void refetch()
    return (
      <div className="auth">
        {error instanceof ApiError && error.status === 0 ? <OfflinePage onRetry={retry} /> : <ServerErrorPage onRetry={retry} />}
      </div>
    )
  }
  if (!user)
    return (
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/verify-email" element={<VerifyPage />} />
        <Route path="/forgot-password" element={<ForgotPage />} />
        <Route path="/reset-password" element={<ResetPage />} />
        {authLegacyRoutes()}
        <Route path="*" element={<LoginPage />} />
      </Routes>
    )

  return (
    <Routes>
      <Route element={<Shell />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/pockets/:kind" element={<PocketPage />} />
        <Route path="/allotment" element={<AllotmentPage />} />
        <Route path="/savings" element={<SavingsPage />} />
        <Route path="/savings/:id" element={<PocketDetailPage />} />
        <Route path="/history/:id" element={<TransactionDetailPage />} />
        <Route path="/needs/:id" element={<NeedDetailPage />} />
        <Route path="/bills" element={<BillsPage />} />
        <Route path="/period-close" element={<PeriodClosePage />} />
        <Route path="/period-close/balance" element={<PeriodCloseBalance />} />
        <Route path="/reports" element={<ReportsPage />} />
        <Route path="/reports/:section" element={<ReportDetailPage />} />
        <Route path="/history" element={<HistoryPage />} />
        <Route path="/search" element={<SearchPage />} />
        <Route path="/log" element={<LogPage />} />
        <Route path="/log/:id" element={<LogDetailPage />} />
        <Route path="/period-history" element={<PeriodHistoryPage />} />
        <Route path="/period-history/:id" element={<PeriodHistoryDetail />} />
        <Route path="/period-history/:id/balance" element={<PeriodHistoryBalance />} />
        <Route path="/needs" element={<NeedsPage />} />
        <Route path="/settings/notifications" element={<NotificationPrefsPage />} />
        <Route path="/notifications" element={<NotificationsPage />} />
        <Route path="/settings" element={<SettingsPage />} />
        <Route path="/forbidden" element={<ForbiddenPage />} />
        {appLegacyRoutes()}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}
