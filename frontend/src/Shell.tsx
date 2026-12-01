import { useMutation, useQueryClient } from '@tanstack/react-query'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { logout } from './api'
import Icon from './Icon'

const titles: Record<string, string> = { '/pengaturan': 'Pengaturan', '/kebutuhan': 'Kebutuhan' }

export default function Shell() {
  const { pathname } = useLocation()
  const current = titles[pathname]
  const queryClient = useQueryClient()
  const out = useMutation({
    mutationFn: logout,
    onSuccess: () => queryClient.setQueryData(['me'], null),
  })

  return (
    <div className="shell">
      <header className="topbar">
        {current ? (
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link to="/">Beranda</Link>
            <Icon name="chev" />
            <span aria-current="page">{current}</span>
          </nav>
        ) : (
          <div className="brand">
            <span className="mark" aria-hidden="true">K</span>
            <span className="brand-name">Kantong Ajaib</span>
          </div>
        )}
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
        <button type="button" className="fab" disabled aria-label="Catat transaksi (segera hadir)" title="Segera hadir">
          <Icon name="plus" />
        </button>
        <NavLink to="/pengaturan">
          <Icon name="gear" />
          <span>Pengaturan</span>
        </NavLink>
      </nav>
      <main className="shell-main">
        <Outlet />
      </main>
    </div>
  )
}
