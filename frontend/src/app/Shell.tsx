import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import type { TFunction } from 'i18next'
import { PullToRefresh } from '@/components/PullToRefresh'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { fetchNotifications, logout } from '@/api/api'
import RecordSheet, { type RecordPreset } from '@/features/transactions/RecordSheet'
import Icon from '@/components/Icon'
import { ToastProvider } from '@/components/Toast'
import ErrorBoundary from '@/features/system/ErrorBoundary'

// Halaman detail (di luar tab navigasi) selalu punya satu tombol kembali yang seragam.
/** Tombol kembali sementara disembunyikan (percobaan tanpa tombol back); ubah ke true untuk memunculkannya lagi. */
const SHOW_BACK_LINK = false

type T = TFunction

function backTarget(pathname: string, t: T): { to: string; label: string } | null {
  if (/^\/needs\/[^/]+/.test(pathname)) return { to: '/pockets/token', label: t('nav.tokenPocket') }
  if (/^\/savings\/[^/]+/.test(pathname)) return { to: '/savings', label: t('nav.savings') }
  if (/^\/reports\/[^/]+/.test(pathname)) return { to: '/reports', label: t('nav.reports') }
  if (/^\/log\/[^/]+/.test(pathname)) return { to: '/log', label: t('nav.log') }
  if (/^\/history\/[^/]+/.test(pathname)) return { to: '/history', label: t('nav.history') }
  if (/^\/period-history\/[^/]+\/balance$/.test(pathname)) return { to: pathname.replace(/\/balance$/, ''), label: t('nav.period') }
  if (pathname === '/period-close/balance') return { to: '/period-close', label: t('nav.periodClose') }
  if (/^\/period-history\/[^/]+/.test(pathname)) return { to: '/period-history', label: t('nav.periodHistory') }
  if (pathname.startsWith('/settings/')) return { to: '/settings', label: t('nav.settings') }
  if (/^\/(search|pockets|savings|bills|period-close|reports|history|period-history|notifications|log)(\/|$)/.test(pathname)) return { to: '/', label: t('nav.home') }
  return null
}

// Label halaman asal; null = bukan asal yang layak jadi tujuan kembali (mis. halaman detail lain).
function originLabel(path: string, t: T): string | null {
  const fixed: Record<string, string> = {
    '/': t('nav.home'), '/allotment': t('nav.allotment'), '/savings': t('nav.savings'), '/settings': t('nav.settings'),
    '/bills': t('nav.bills'), '/period-close': t('nav.periodClose'), '/reports': t('nav.reports'), '/history': t('nav.history'),
    '/period-history': t('nav.periodHistory'), '/notifications': t('nav.notifications'), '/log': t('nav.log'), '/search': t('nav.search'),
    '/needs': t('nav.needs'), '/settings/notifications': t('nav.notificationSettings'),
  }
  if (fixed[path]) return fixed[path]
  if (path === '/pockets/token') return t('nav.tokenPocket')
  if (path.startsWith('/pockets/')) return t('nav.pocket')
  return null
}
export type ShellContext = { openRecord: (preset?: RecordPreset) => void }

export default function Shell() {
  const { t } = useTranslation()
  const queryClient = useQueryClient()
  const { pathname } = useLocation()
  const refresh = useCallback(() => queryClient.refetchQueries({ type: 'active' }), [queryClient])
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  const trail = useRef({ cur: pathname, prev: null as string | null })
  if (trail.current.cur !== pathname) trail.current = { cur: pathname, prev: trail.current.cur }
  // Tombol kembali menunjuk halaman asal pengguna; tujuan induk tetap jadi cadangan (tautan langsung/refresh).
  const parent = backTarget(pathname, t)
  const from = trail.current.prev
  const fromLabel = from && from !== pathname ? originLabel(from, t) : null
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
          <span className="brand-name">{t('app.name')}</span>
        </div>
        <div className="topbar-actions">
          <Link to="/search" className="round" aria-label={t('nav.search')} title={t('nav.search')}>
            <Icon name="search" />
          </Link>
          <Link to="/notifications" className="round bell" aria-label={unread ? t('shell.notificationsUnread', { count: unread }) : t('nav.notifications')} title={t('nav.notifications')}>
            <Icon name="bell" />
            {unread > 0 && <span className="bell-count" aria-hidden="true">{unread > 9 ? '9+' : unread}</span>}
          </Link>
          <button type="button" className="round" onClick={() => out.mutate()} aria-label={t('shell.logout')} title={t('shell.logout')}>
            <Icon name="out" />
          </button>
        </div>
      </header>
      <nav className="nav" aria-label={t('shell.mainNav')}>
        <NavLink to="/" end>
          <Icon name="home" />
          <span>{t('nav.home')}</span>
        </NavLink>
        <NavLink to="/allotment">
          <Icon name="wallet" />
          <span>{t('nav.allotment')}</span>
        </NavLink>
        <button type="button" className="fab" onClick={() => setRecord(/^\/savings(\/|$)/.test(pathname) ? { kind: 'transfer' } : /^\/(needs|pockets\/token)(\/|$)/.test(pathname) ? { kind: 'token' } : {})} aria-label={t('shell.record')} title={t('shell.record')}>
          <Icon name="plus" />
        </button>
        <NavLink to="/needs">
          <Icon name="tag" />
                  <span>{t('nav.needs')}</span>
        </NavLink>

        <NavLink to="/settings">
          <Icon name="gear" />
                  <span>{t('nav.settings')}</span>
        </NavLink>
      </nav>
      <main className="shell-main">
        {SHOW_BACK_LINK && back && <Link to={back.to} className="back-link"><Icon name="chev" />{back.label}</Link>}
        <div key={pathname} className="page-in">
        <PullToRefresh onRefresh={refresh} />
        <ErrorBoundary key={pathname}>
          <Outlet context={{ openRecord: (preset) => setRecord(preset ?? {}) } satisfies ShellContext} />
        </ErrorBoundary>
        </div>
      </main>
      {record && <RecordSheet preset={record} onClose={() => setRecord(false)} />}
    </div>
    </ToastProvider>
  )
}
