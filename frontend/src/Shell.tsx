import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'
import { PullToRefresh } from './PullToRefresh'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { fetchNotifications, logout } from './api'
import CatatSheet, { type CatatPreset } from './CatatSheet'
import Icon from './Icon'
import { ToastProvider } from './Toast'

// Halaman detail (di luar tab navigasi) selalu punya satu tombol kembali yang seragam.
/** Tombol kembali sementara disembunyikan (percobaan tanpa tombol back); ubah ke true untuk memunculkannya lagi. */
const SHOW_BACK_LINK = false

function backTarget(pathname: string): { to: string; label: string } | null {
  if (/^\/kebutuhan\/[^/]+/.test(pathname)) return { to: '/kantong/token', label: 'Kantong Token' }
  if (/^\/tabungan\/[^/]+/.test(pathname)) return { to: '/tabungan', label: 'Tabungan' }
  if (/^\/laporan\/[^/]+/.test(pathname)) return { to: '/laporan', label: 'Laporan' }
  if (/^\/log\/[^/]+/.test(pathname)) return { to: '/log', label: 'Log perpindahan' }
  if (/^\/riwayat\/[^/]+/.test(pathname)) return { to: '/riwayat', label: 'Semua riwayat' }
  if (/^\/riwayat-periode\/[^/]+\/saldo$/.test(pathname)) return { to: pathname.replace(/\/saldo$/, ''), label: 'Periode' }
  if (pathname === '/tutup-bulan/saldo') return { to: '/tutup-bulan', label: 'Tutup Bulan' }
  if (/^\/riwayat-periode\/[^/]+/.test(pathname)) return { to: '/riwayat-periode', label: 'Riwayat periode' }
  if (pathname.startsWith('/pengaturan/')) return { to: '/pengaturan', label: 'Pengaturan' }
  if (/^\/(cari|kantong|tabungan|tagihan|tutup-bulan|laporan|riwayat|riwayat-periode|notifikasi|log)(\/|$)/.test(pathname)) return { to: '/', label: 'Beranda' }
  return null
}

// Label halaman asal; null = bukan asal yang layak jadi tujuan kembali (mis. halaman detail lain).
function originLabel(path: string): string | null {
  const fixed: Record<string, string> = {
    '/': 'Beranda', '/jatah': 'Jatah', '/tabungan': 'Tabungan', '/pengaturan': 'Pengaturan',
    '/tagihan': 'Tagihan', '/tutup-bulan': 'Tutup Bulan', '/laporan': 'Laporan', '/riwayat': 'Semua riwayat',
    '/riwayat-periode': 'Riwayat periode', '/notifikasi': 'Notifikasi', '/log': 'Log perpindahan', '/cari': 'Cari',
    '/kebutuhan': 'Kebutuhan', '/pengaturan/notifikasi': 'Pengaturan notifikasi',
  }
  if (fixed[path]) return fixed[path]
  if (path === '/kantong/token') return 'Kantong Token'
  if (path.startsWith('/kantong/')) return 'Kantong'
  return null
}
export type ShellContext = { openCatat: (preset?: CatatPreset) => void }

export default function Shell() {
  const queryClient = useQueryClient()
  const { pathname } = useLocation()
  const refresh = useCallback(() => queryClient.refetchQueries({ type: 'active' }), [queryClient])
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const trail = useRef({ cur: pathname, prev: null as string | null })
  if (trail.current.cur !== pathname) trail.current = { cur: pathname, prev: trail.current.cur }
  // Tombol kembali menunjuk halaman asal pengguna; tujuan induk tetap jadi cadangan (tautan langsung/refresh).
  const parent = backTarget(pathname)
  const from = trail.current.prev
  const fromLabel = from && from !== pathname ? originLabel(from) : null
  const back = parent && from && fromLabel ? { to: from, label: fromLabel } : parent
  const { data: notif } = useQuery({ queryKey: ['notifications'], queryFn: fetchNotifications, refetchInterval: 60_000 })
  const unread = notif?.unread ?? 0
  const [catat, setCatat] = useState<CatatPreset | false>(false)
  const { search } = useLocation()
  const navigate = useNavigate()
  // Tautan dari notifikasi (/?catat=1) membuka sheet Catat lalu membersihkan alamat.
  useEffect(() => {
    const c = new URLSearchParams(search).get('catat')
    if (c) {
      setCatat(c === 'token' ? { kind: 'token' } : {})
      navigate(pathname, { replace: true })
    }
  }, [search, pathname, navigate])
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
          <Link to="/cari" className="round" aria-label="Cari" title="Cari">
            <Icon name="search" />
          </Link>
          <Link to="/notifikasi" className="round bell" aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'} title="Notifikasi">
            <Icon name="bell" />
            {unread > 0 && <span className="bell-count" aria-hidden="true">{unread > 9 ? '9+' : unread}</span>}
          </Link>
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
        <button type="button" className="fab" onClick={() => setCatat(/^\/tabungan(\/|$)/.test(pathname) ? { kind: 'transfer' } : /^\/(kebutuhan|kantong\/token)(\/|$)/.test(pathname) ? { kind: 'token' } : {})} aria-label="Catat transaksi" title="Catat transaksi">
          <Icon name="plus" />
        </button>
        <NavLink to="/kebutuhan">
          <Icon name="tag" />
          <span>Kebutuhan</span>
        </NavLink>

        <NavLink to="/pengaturan">
          <Icon name="gear" />
          <span>Pengaturan</span>
        </NavLink>
      </nav>
      <main className="shell-main">
        {SHOW_BACK_LINK && back && <Link to={back.to} className="back-link"><Icon name="chev" />{back.label}</Link>}
        <div key={pathname} className="page-in">
        <PullToRefresh onRefresh={refresh} />
        <Outlet context={{ openCatat: (preset) => setCatat(preset ?? {}) } satisfies ShellContext} />
        </div>
      </main>
      {catat && <CatatSheet preset={catat} onClose={() => setCatat(false)} />}
    </div>
    </ToastProvider>
  )
}
