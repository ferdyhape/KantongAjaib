import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ApiError, fetchMe } from './api'
import HomePage from './HomePage'
import HistoryPage from './HistoryPage'
import AllotmentPage from './AllotmentPage'
import SearchPage from './SearchPage'
import PocketPage from './PocketPage'
import ReportsPage, { ReportDetailPage } from './ReportsPage'
import NeedsPage from './NeedsPage'
import LoginPage from './LoginPage'
import { ForgotPage, RegisterPage, ResetPage, VerifyPage } from './AuthPages'
import LogDetailPage from './LogDetailPage'
import LogPage from './LogPage'
import NotificationsPage from './NotificationsPage'
import NotificationPrefsPage from './NotificationPrefsPage'
import SettingsPage from './SettingsPage'
import Shell from './Shell'
import SavingsPage from './SavingsPage'
import BillsPage from './BillsPage'
import PeriodClosePage, { PeriodCloseBalance } from './PeriodClosePage'

import { PeriodHistoryDetail, PeriodHistoryPage, PeriodHistoryBalance } from './PeriodHistoryPage'

import NeedDetailPage from './NeedDetailPage'
import PocketDetailPage from './PocketDetailPage'
import TransactionDetailPage from './TransactionDetailPage'

import { appLegacyRoutes, authLegacyRoutes } from './LegacyRedirects'
import Icon from './Icon'
import { AuthSkeleton } from './Skeletons'

/** Petunjuk sesi sebelumnya: menentukan kerangka mana (konten atau masuk) yang ditampilkan saat status login belum diketahui. */
const AUTH_HINT = 'kantong-authed'

export default function App() {
  const { data: user, isPending, error } = useQuery({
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

  if (isPending && !localStorage.getItem(AUTH_HINT)) return <AuthSkeleton />
  if (isPending)
    return (
      <div className="shell">
        <header className="topbar">
          <div className="brand">
            <span className="mark" aria-hidden="true">K</span>
            <span className="brand-name">Kantong Ajaib</span>
          </div>
        </header>
        <nav className="nav" aria-hidden="true">
          <a><Icon name="home" /><span>Beranda</span></a>
          <a><Icon name="wallet" /><span>Jatah</span></a>
          <span className="fab"><Icon name="plus" /></span>
          <a><Icon name="bag" /><span>Tabungan</span></a>
          <a><Icon name="gear" /><span>Pengaturan</span></a>
        </nav>
        <main className="shell-main">
          <span className="sr-only" role="status" aria-busy="true">Memuat</span>
        </main>
      </div>
    )
  if (error)
    return (
      <div className="auth">
        <p className="error" role="alert">Server tidak terjangkau: {error.message}</p>
      </div>
    )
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
        {appLegacyRoutes()}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
