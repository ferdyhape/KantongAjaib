import { generatePath, Navigate, Route, useLocation, useParams } from 'react-router-dom'

/** Old routes (bookmarks, notification emails, PWA) -> new routes. Parameter names are the same on both sides. */
const AUTH_LEGACY: [string, string][] = [
  ['/daftar', '/register'],
  ['/verifikasi', '/verify-email'],
  ['/lupa', '/forgot-password'],
  ['/atur-ulang', '/reset-password'],
]

const APP_LEGACY: [string, string][] = [
  ['/kantong/:kind', '/pockets/:kind'],
  ['/jatah', '/allotment'],
  ['/tabungan', '/savings'],
  ['/tabungan/:id', '/savings/:id'],
  ['/riwayat', '/history'],
  ['/riwayat/:id', '/history/:id'],
  ['/kebutuhan', '/needs'],
  ['/kebutuhan/:id', '/needs/:id'],
  ['/tagihan', '/bills'],
  ['/tutup-bulan', '/period-close'],
  ['/tutup-bulan/saldo', '/period-close/balance'],
  ['/laporan', '/reports'],
  ['/laporan/:section', '/reports/:section'],
  ['/cari', '/search'],
  ['/riwayat-periode', '/period-history'],
  ['/riwayat-periode/:id', '/period-history/:id'],
  ['/riwayat-periode/:id/saldo', '/period-history/:id/balance'],
  ['/pengaturan', '/settings'],
  ['/pengaturan/kebutuhan', '/needs'],
  ['/pengaturan/notifikasi', '/settings/notifications'],
  ['/settings/needs', '/needs'],
  ['/notifikasi', '/notifications'],
]

function LegacyRedirect({ to }: { to: string }) {
  const params = useParams()
  const { search, hash } = useLocation()
  return <Navigate replace to={{ pathname: generatePath(to, params), search, hash }} />
}

const redirects = (list: [string, string][]) =>
  list.map(([from, to]) => <Route key={from} path={from} element={<LegacyRedirect to={to} />} />)

export const authLegacyRoutes = () => redirects(AUTH_LEGACY)
export const appLegacyRoutes = () => redirects(APP_LEGACY)
