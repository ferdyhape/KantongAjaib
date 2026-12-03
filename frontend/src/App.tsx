import { useQuery } from '@tanstack/react-query'
import { useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ApiError, fetchMe } from './api'
import Beranda from './Beranda'
import RiwayatPage from './RiwayatPage'
import JatahPage from './JatahPage'
import SearchPage from './SearchPage'
import KantongPage from './KantongPage'
import LaporanPage, { LaporanRincianPage } from './LaporanPage'
import KebutuhanPage from './KebutuhanPage'
import LoginPage from './LoginPage'
import { ForgotPage, RegisterPage, ResetPage, VerifyPage } from './AuthPages'
import LogDetailPage from './LogDetailPage'
import LogPage from './LogPage'
import NotifikasiPage from './NotifikasiPage'
import NotifikasiPrefsPage from './NotifikasiPrefsPage'
import SettingsPage from './SettingsPage'
import Shell from './Shell'
import TabunganPage from './TabunganPage'
import TagihanPage from './TagihanPage'
import TutupBulanPage, { TutupBulanSaldo } from './TutupBulanPage'

import { RiwayatPeriodeDetail, RiwayatPeriodePage, RiwayatPeriodeSaldo } from './RiwayatPeriodePage'

import KebutuhanDetailPage from './KebutuhanDetailPage'
import PocketDetailPage from './PocketDetailPage'
import TransactionDetailPage from './TransactionDetailPage'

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
        <Route path="/daftar" element={<RegisterPage />} />
        <Route path="/verifikasi" element={<VerifyPage />} />
        <Route path="/lupa" element={<ForgotPage />} />
        <Route path="/atur-ulang" element={<ResetPage />} />
        <Route path="*" element={<LoginPage />} />
      </Routes>
    )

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
        <Route path="/tutup-bulan/saldo" element={<TutupBulanSaldo />} />
        <Route path="/laporan" element={<LaporanPage />} />
        <Route path="/laporan/:bagian" element={<LaporanRincianPage />} />
        <Route path="/riwayat" element={<RiwayatPage />} />
        <Route path="/cari" element={<SearchPage />} />
        <Route path="/log" element={<LogPage />} />
        <Route path="/log/:id" element={<LogDetailPage />} />
        <Route path="/riwayat-periode" element={<RiwayatPeriodePage />} />
        <Route path="/riwayat-periode/:id" element={<RiwayatPeriodeDetail />} />
        <Route path="/riwayat-periode/:id/saldo" element={<RiwayatPeriodeSaldo />} />
        <Route path="/kebutuhan" element={<KebutuhanPage />} />
        <Route path="/pengaturan/kebutuhan" element={<Navigate to="/kebutuhan" replace />} />
        <Route path="/pengaturan/notifikasi" element={<NotifikasiPrefsPage />} />
        <Route path="/notifikasi" element={<NotifikasiPage />} />
        <Route path="/pengaturan" element={<SettingsPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
