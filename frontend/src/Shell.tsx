import { useMutation, useQueryClient } from '@tanstack/react-query'
import { NavLink, Outlet } from 'react-router-dom'
import { logout } from './api'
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
      <nav className="nav" aria-label="Navigasi utama">
        <div className="nav-brand">
          <span className="mark" aria-hidden="true">K</span>
          <span className="brand-name">Kantong Ajaib</span>
        </div>
        <NavLink to="/" end>Beranda</NavLink>
        <NavLink to="/pengaturan">Pengaturan</NavLink>
        <span className="nav-spacer" />
        <button type="button" onClick={next}>{themeLabel[theme]}</button>
        <button type="button" onClick={() => out.mutate()}>Keluar</button>
      </nav>
      <main className="shell-main">
        <Outlet />
      </main>
    </div>
  )
}
