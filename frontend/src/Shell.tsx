import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useState } from 'react'
import { PullToRefresh } from './PullToRefresh'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { logout } from './api'
import CatatSheet from './CatatSheet'
import Icon from './Icon'
import { ToastProvider } from './Toast'

// Halaman detail (di luar tab navigasi) selalu punya satu tombol kembali yang seragam.
function backTarget(pathname: string): { to: string; label: string } | null {
  if (/^\/kebutuhan\/[^/]+/.test(pathname)) return { to: '/kantong/token', label: 'Kantong Token' }
  if (/^\/tabungan\/[^/]+/.test(pathname)) return { to: '/tabungan', label: 'Tabungan' }
  if (/^\/riwayat\/[^/]+/.test(pathname)) return { to: '/riwayat', label: 'Semua riwayat' }
  if (/^\/riwayat-periode\/[^/]+/.test(pathname)) return { to: '/riwayat-periode', label: 'Riwayat periode' }
  if (pathname.startsWith('/pengaturan/')) return { to: '/pengaturan', label: 'Pengaturan' }
  if (/^\/(kantong|tagihan|tutup-bulan|laporan|riwayat|riwayat-periode)(\/|$)/.test(pathname)) return { to: '/', label: 'Beranda' }
  return null
}

export type ShellContext = { openCatat: () => void }

export default function Shell() {
  const queryClient = useQueryClient()
  const { pathname } = useLocation()
  const refresh = useCallback(() => queryClient.refetchQueries({ type: 'active' }), [queryClient])
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const back = backTarget(pathname)
  const [catat, setCatat] = useState(false)
  const out = useMutation({
    mutationFn: logout,
    onSuccess: () => queryClient.setQueryData(['me'], null),
  })

  return (
    <ToastProvider>
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="mark" aria-hidden="true">K</span>
          <span className="brand-name">Kantong Ajaib</span>
        </div>
        <div className="topbar-actions">
          <button type="button" className="round" onClick={() => out.mutate()} aria-label="Keluar" title="Keluar">
            <Icon name="out" />
          </button>
        </div>
      </header>
      <nav className="nav" aria-label="Navigasi utama">
        <NavLink to="/" end>
          <Icon name="home" />
          <span>Beranda</span>
        </NavLink>
        <NavLink to="/jatah">
          <Icon name="wallet" />
          <span>Jatah</span>
        </NavLink>
        <button type="button" className="fab" onClick={() => setCatat(true)} aria-label="Catat transaksi" title="Catat transaksi">
          <Icon name="plus" />
        </button>
        <NavLink to="/tabungan">
          <Icon name="bag" />
          <span>Tabungan</span>
        </NavLink>

        <NavLink to="/pengaturan">
          <Icon name="gear" />
          <span>Pengaturan</span>
        </NavLink>
      </nav>
      <main className="shell-main">
        {back && <Link to={back.to} className="back-link"><Icon name="chev" />{back.label}</Link>}
        <div key={pathname} className="page-in">
        <PullToRefresh onRefresh={refresh} />
        <Outlet context={{ openCatat: () => setCatat(true) } satisfies ShellContext} />
        </div>
      </main>
      {catat && <CatatSheet onClose={() => setCatat(false)} />}
    </div>
    </ToastProvider>
  )
}
