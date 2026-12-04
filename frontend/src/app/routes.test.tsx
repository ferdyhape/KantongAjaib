import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'
import { normalizeKind } from '@/features/pockets/pocketGroups'

vi.mock('react-chartjs-2', () => ({ Bar: () => <div />, Line: () => <div /> }))

afterEach(() => vi.unstubAllGlobals())

const json = (body: unknown, status = 200) => ({ ok: status < 400, status, json: async () => body })

function Probe() {
  const loc = useLocation()
  return <output data-testid="loc">{loc.pathname + loc.search + loc.hash}</output>
}

function renderAt(path: string, guest = false) {
  const responses: Record<string, unknown> = {
    '/api/me': { id: 1, name: 'P', email: 'a@b.test' },
    '/api/allotments/current': {
      period: '2027-01', allotment: null, can_copy: false, previous_period: null, has_template: false, blocked_by: null, main_balance: '0.00',
    },
    '/api/loans': { loans: [], total_owed: '0.00' },
    '/api/bills': { period: '2027-01', bills: [], fund: '0.00' },
    '/api/notifications': { unread: 0, items: [] },
    '/api/notification-prefs': { groups: [] },
  }
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => Promise.resolve(guest ? json({ message: 'Unauthenticated.' }, 401) : json(responses[url.split('?')[0]] ?? []))),
  )
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <App />
        <Probe />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

/** Route contract (R5): new addresses stay in place; old addresses redirect with param, query, and hash preserved. */
const KEPT = [
  '/', '/?record=1', '/pockets/main', '/pockets/leftover', '/pockets/shortfall', '/pockets/token', '/pockets/utama', '/pockets/sisa', '/pockets/tekor', '/allotment', '/savings', '/savings/5', '/history/9', '/needs/3', '/needs', '/bills', '/period-close', '/period-close/balance',
  '/reports', '/reports/token', '/history', '/search', '/log', '/log/7', '/period-history', '/period-history/2', '/period-history/2/balance',
  '/settings', '/settings/notifications', '/notifications',
]

it.each(KEPT)('mempertahankan alamat %s (path dan query tidak dialihkan)', async (path) => {
  renderAt(path)
  await waitFor(() => expect(screen.queryByText('Memuat...')).not.toBeInTheDocument())
  await new Promise((r) => setTimeout(r, 30))
  expect(screen.getByTestId('loc').textContent).toBe(path)
})

// The action query is used by the page and then removed from the address; the path must stay.
it.each([
  ['/savings?repay=1', '/savings'], ['/bills?pay=4', '/bills'],
  ['/savings?kembalikan=1', '/savings'], ['/savings?pindah=1', '/savings'], ['/savings?tarik=1', '/savings'], ['/tagihan?bayar=4', '/bills'],
])('menerima aksi %s lalu membersihkan query', async (path, settled) => {
  renderAt(path)
  await waitFor(() => expect(screen.getByTestId('loc').textContent).toBe(settled))
})

it.each([
  ['/daftar', '/register'], ['/verifikasi', '/verify-email'], ['/lupa', '/forgot-password'], ['/atur-ulang?token=abc', '/reset-password?token=abc'],
])('mengalihkan %s (tamu) ke %s', async (path, to) => {
  renderAt(path, true)
  await waitFor(() => expect(screen.getByTestId('loc').textContent).toBe(to))
})

it.each([
  ['/jatah', '/allotment'], ['/tabungan', '/savings'], ['/tabungan/5', '/savings/5'], ['/riwayat', '/history'], ['/riwayat/9', '/history/9'],
  ['/kebutuhan', '/needs'], ['/kebutuhan/3', '/needs/3'], ['/tagihan', '/bills'], ['/tutup-bulan', '/period-close'], ['/tutup-bulan/saldo', '/period-close/balance'],
  ['/laporan', '/reports'], ['/laporan/tren', '/reports/tren'], ['/cari', '/search'], ['/riwayat-periode', '/period-history'], ['/riwayat-periode/2/saldo', '/period-history/2/balance'],
  ['/pengaturan', '/settings'], ['/pengaturan/notifikasi', '/settings/notifications'], ['/notifikasi', '/notifications'],
  ['/kantong/utama', '/pockets/utama'], ['/kantong/sisa', '/pockets/sisa'], ['/kantong/3', '/pockets/3'],
  ['/tagihan#x', '/bills#x'], ['/cari?q=listrik#a', '/search?q=listrik#a'], ['/?catat=1', '/'],
])('mengalihkan alamat lama %s ke %s', async (path, to) => {
  renderAt(path)
  await waitFor(() => expect(screen.getByTestId('loc').textContent).toBe(to))
})

it('mengalihkan /pengaturan/kebutuhan ke /needs', async () => {
  renderAt('/pengaturan/kebutuhan')
  await waitFor(() => expect(screen.getByTestId('loc').textContent).toBe('/needs'))
})
it('alamat tak dikenal menampilkan halaman 404 tanpa dialihkan', async () => {
  renderAt('/halaman-tidak-ada')
  expect(await screen.findByRole('heading', { name: 'Halaman tidak ditemukan' })).toBeInTheDocument()
  expect(screen.getByTestId('loc').textContent).toBe('/halaman-tidak-ada')
})

it('tamu di alamat tak dikenal tetap melihat halaman masuk', async () => {
  renderAt('/halaman-tidak-ada', true)
  expect(await screen.findByRole('heading', { name: 'Masuk' })).toBeInTheDocument()
})

it('memetakan jenis kantong lama di URL ke nilai baru', () => {
  expect(['utama', 'sisa', 'tekor', 'token', 'main', 'leftover', 'shortfall'].map(normalizeKind)).toEqual(['main', 'leftover', 'shortfall', 'token', 'main', 'leftover', 'shortfall'])
})

it.each([['/pockets/sisa', 'Kantong Sisa'], ['/pockets/utama', 'Dompet Utama'], ['/pockets/tekor', 'Kantong Tekor']])('membuka %s (bookmark lama) sebagai halaman %s', async (path, title) => {
  renderAt(path)
  expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
  expect(screen.getByTestId('loc').textContent).toBe(path)
})