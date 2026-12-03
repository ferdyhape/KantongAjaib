import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'
import { PullToRefresh } from '@/components/PullToRefresh'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { fetchNotifications, logout } from '@/api/api'
import RecordSheet, { type RecordPreset } from '@/features/transactions/RecordSheet'
import Icon from '@/components/Icon'
import { ToastProvider } from '@/components/Toast'

// Halaman detail (di luar tab navigasi) selalu punya satu tombol kembali yang seragam.
/** Tombol kembali sementara disembunyikan (percobaan tanpa tombol back); ubah ke true untuk memunculkannya lagi. */
const SHOW_BACK_LINK = false

function backTarget(pathname: string): { to: string; label: string } | null {
  if (/^\/needs\/[^/]+/.test(pathname)) return { to: '/pockets/token', label: 'Kantong Token' }
  if (/^\/savings\/[^/]+/.test(pathname)) return { to: '/savings', label: 'Tabungan' }
  if (/^\/reports\/[^/]+/.test(pathname)) return { to: '/reports', label: 'Laporan' }
  if (/^\/log\/[^/]+/.test(pathname)) return { to: '/log', label: 'Log perpindahan' }
  if (/^\/history\/[^/]+/.test(pathname)) return { to: '/history', label: 'Semua riwayat' }
  if (/^\/period-history\/[^/]+\/balance$/.test(pathname)) return { to: pathname.replace(/\/balance$/, ''), label: 'Periode' }
  if (pathname === '/period-close/balance') return { to: '/period-close', label: 'Tutup Bulan' }
  if (/^\/period-history\/[^/]+/.test(pathname)) return { to: '/period-history', label: 'Riwayat periode' }
  if (pathname.startsWith('/settings/')) return { to: '/settings', label: 'Pengaturan' }
  if (/^\/(search|pockets|savings|bills|period-close|reports|history|period-history|notifications|log)(\/|$)/.test(pathname)) return { to: '/', label: 'Beranda' }
  return null
}

// Label halaman asal; null = bukan asal yang layak jadi tujuan kembali (mis. halaman detail lain).
function originLabel(path: string): string | null {
  const fixed: Record<string, string> = {
    '/': 'Beranda', '/allotment': 'Jatah', '/savings': 'Tabungan', '/settings': 'Pengaturan',
    '/bills': 'Tagihan', '/period-close': 'Tutup Bulan', '/reports': 'Laporan', '/history': 'Semua riwayat',
    '/period-history': 'Riwayat periode', '/notifications': 'Notifikasi', '/log': 'Log perpindahan', '/search': 'Cari',
    '/needs': 'Kebutuhan', '/settings/notifications': 'Pengaturan notifikasi',
  }
  if (fixed[path]) return fixed[path]
  if (path === '/pockets/token') return 'Kantong Token'
  if (path.startsWith('/pockets/')) return 'Kantong'
  return null
}
export type ShellContext = { openRecord: (preset?: RecordPreset) => void }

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
  const [record, setRecord] = useState<RecordPreset | false>(false)
  const { search } = useLocation()
  const navigate = useNavigate()
  // Tautan dari notifikasi (/?record=1) membuka sheet Catat lalu membersihkan alamat.
  useEffect(() => {
    const params = new URLSearchParams(search)
    const c = params.get('record') ?? params.get('catat')
    if (c) {
      setRecord(c === 'token' ? { kind: 'token' } : {})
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
          <Link to="/search" className="round" aria-label="Cari" title="Cari">
            <Icon name="search" />
          </Link>
          <Link to="/notifications" className="round bell" aria-label={unread ? `Notifikasi, ${unread} belum dibaca` : 'Notifikasi'} title="Notifikasi">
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
        <NavLink to="/allotment">
          <Icon name="wallet" />
          <span>Jatah</span>
        </NavLink>
        <button type="button" className="fab" onClick={() => setRecord(/^\/savings(\/|$)/.test(pathname) ? { kind: 'transfer' } : /^\/(needs|pockets\/token)(\/|$)/.test(pathname) ? { kind: 'token' } : {})} aria-label="Catat transaksi" title="Catat transaksi">
          <Icon name="plus" />
        </button>
        <NavLink to="/needs">
          <Icon name="tag" />
          <span>Kebutuhan</span>
        </NavLink>

        <NavLink to="/settings">
          <Icon name="gear" />
          <span>Pengaturan</span>
        </NavLink>
      </nav>
      <main className="shell-main">
        {SHOW_BACK_LINK && back && <Link to={back.to} className="back-link"><Icon name="chev" />{back.label}</Link>}
        <div key={pathname} className="page-in">
        <PullToRefresh onRefresh={refresh} />
        <Outlet context={{ openRecord: (preset) => setRecord(preset ?? {}) } satisfies ShellContext} />
        </div>
      </main>
      {record && <RecordSheet preset={record} onClose={() => setRecord(false)} />}
    </div>
    </ToastProvider>
  )
}
