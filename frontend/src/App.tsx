import { useQuery } from '@tanstack/react-query'
import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ApiError, fetchMe } from './api'
import Beranda from './Beranda'
import RiwayatPage from './RiwayatPage'
import JatahPage from './JatahPage'
import KantongPage from './KantongPage'
import KebutuhanPage from './KebutuhanPage'
import LoginPage from './LoginPage'
import SettingsPage from './SettingsPage'
import Shell from './Shell'
import { LaporanSkeleton } from './Skeletons'
import TabunganPage from './TabunganPage'
import TagihanPage from './TagihanPage'
import TutupBulanPage from './TutupBulanPage'

import { RiwayatPeriodeDetail, RiwayatPeriodePage } from './RiwayatPeriodePage'

import KebutuhanDetailPage from './KebutuhanDetailPage'
import PocketDetailPage from './PocketDetailPage'
import TransactionDetailPage from './TransactionDetailPage'
const LaporanPage = lazy(() => import('./LaporanPage'))

import Icon from './Icon'
import { AuthSkeleton, SkHero, SkRows } from './Skeletons'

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
          <div className="skel-page" role="status" aria-busy="true" aria-label="Memuat">
            <SkHero acts={3} />
            <SkRows n={6} />
          </div>
        </main>
      </div>
    )
  if (error)
    return (
      <div className="auth">
        <p className="error" role="alert">Server tidak terjangkau: {error.message}</p>
      </div>
    )
  if (!user) return <LoginPage />

  return (
    <Routes>
      <Route element={<Shell />}>
        <Route path="/" element={<Beranda />} />
        <Route path="/kantong/:kind" element={<KantongPage />} />
        <Route path="/jatah" element={<JatahPage />} />
        <Route path="/tabungan" element={<TabunganPage />} />
        <Route path="/tabungan/:id" element={<PocketDetailPage />} />
        <Route path="/riwayat/:id" element={<TransactionDetailPage />} />
        <Route path="/kebutuhan/:id" element={<KebutuhanDetailPage />} />
        <Route path="/tagihan" element={<TagihanPage />} />
        <Route path="/tutup-bulan" element={<TutupBulanPage />} />
        <Route path="/laporan" element={<Suspense fallback={<LaporanSkeleton />}><LaporanPage /></Suspense>} />
        <Route path="/riwayat" element={<RiwayatPage />} />
        <Route path="/riwayat-periode" element={<RiwayatPeriodePage />} />
        <Route path="/riwayat-periode/:id" element={<RiwayatPeriodeDetail />} />
        <Route path="/pengaturan/kebutuhan" element={<KebutuhanPage />} />
        <Route path="/pengaturan" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
