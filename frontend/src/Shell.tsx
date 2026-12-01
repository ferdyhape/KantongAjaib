import { useMutation, useQueryClient } from '@tanstack/react-query'
import { NavLink, Outlet } from 'react-router-dom'
import { logout } from './api'
import Icon from './Icon'
import { useTheme } from './theme'

const themeLabel = { auto: 'Tema: otomatis', light: 'Tema: terang', dark: 'Tema: gelap' }

export default function Shell() {
  const queryClient = useQueryClient()
  const { theme, next } = useTheme()
  const out = useMutation({
    mutationFn: logout,
    onSuccess: () => queryClient.setQueryData(['me'], null),
  })

  return (
    <div className="shell">
      <header className="topbar">
        <div className="brand">
          <span className="mark" aria-hidden="true">K</span>
          <span className="brand-name">Kantong Ajaib</span>
        </div>
        <div className="topbar-actions">
          <button type="button" className="round" onClick={next} aria-label={themeLabel[theme]} title={themeLabel[theme]}>
            <Icon name="moon" />
          </button>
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
