import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'
import { normalizeKind } from './kantongGroups'

vi.mock('react-chartjs-2', () => ({ Bar: () => <div />, Line: () => <div /> }))

afterEach(() => vi.unstubAllGlobals())

const json = (body: unknown, status = 200) => ({ ok: status < 400, status, json: async () => body })

function Probe() {
  const loc = useLocation()
  return <output data-testid="loc">{loc.pathname + loc.search}</output>
}

function renderAt(path: string) {
  const responses: Record<string, unknown> = {
    '/api/me': { id: 1, name: 'P', email: 'a@b.test' },
    '/api/allotments/current': {
      period: '2027-01', allotment: null, can_copy: false, previous_period: null, has_template: false, blocked_by: null, utama_balance: '0.00',
    },
    '/api/loans': { loans: [], total_owed: '0.00' },
    '/api/bills': { period: '2027-01', bills: [], fund: '0.00' },
    '/api/notifications': { unread: 0, items: [] },
    '/api/notification-prefs': { groups: [] },
  }
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => Promise.resolve(json(responses[url.split('?')[0]] ?? []))),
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

/** Kontrak route (R1/T6): semua alamat ini adalah bookmark/PWA/notifikasi yang harus tetap hidup sampai R9 (D4). */
const KEPT = [
  '/', '/?catat=1', '/kantong/main', '/kantong/leftover', '/kantong/shortfall', '/kantong/token', '/kantong/utama', '/kantong/sisa', '/kantong/tekor', '/jatah', '/tabungan', '/tabungan/5', '/riwayat/9', '/kebutuhan/3', '/kebutuhan', '/tagihan', '/tutup-bulan', '/tutup-bulan/saldo',
  '/laporan', '/laporan/token', '/riwayat', '/cari', '/log', '/log/7', '/riwayat-periode', '/riwayat-periode/2', '/riwayat-periode/2/saldo',
  '/pengaturan', '/pengaturan/notifikasi', '/notifikasi',
]

it.each(KEPT)('mempertahankan alamat %s (path dan query tidak dialihkan)', async (path) => {
  renderAt(path)
  await waitFor(() => expect(screen.queryByText('Memuat...')).not.toBeInTheDocument())
  await new Promise((r) => setTimeout(r, 30))
  expect(screen.getByTestId('loc').textContent).toBe(path)
})

// Query aksi dipakai halamannya lalu dibersihkan dari alamat; path harus tetap.
it.each([['/tabungan?kembalikan=1', '/tabungan'], ['/tagihan?bayar=4', '/tagihan']])('menerima aksi %s lalu membersihkan query', async (path, settled) => {
  renderAt(path)
  await waitFor(() => expect(screen.getByTestId('loc').textContent).toBe(settled))
})

it('mengalihkan /pengaturan/kebutuhan ke /kebutuhan', async () => {
  renderAt('/pengaturan/kebutuhan')
  await waitFor(() => expect(screen.getByTestId('loc').textContent).toBe('/kebutuhan'))
})

it('alamat tak dikenal kembali ke beranda', async () => {
  renderAt('/halaman-tidak-ada')
  await waitFor(() => expect(screen.getByTestId('loc').textContent).toBe('/'))
})

it('memetakan jenis kantong lama di URL ke nilai baru', () => {
  expect(['utama', 'sisa', 'tekor', 'token', 'main', 'leftover', 'shortfall'].map(normalizeKind)).toEqual(['main', 'leftover', 'shortfall', 'token', 'main', 'leftover', 'shortfall'])
})

it.each([['/kantong/sisa', 'Kantong Sisa'], ['/kantong/utama', 'Dompet Utama'], ['/kantong/tekor', 'Kantong Tekor']])('membuka %s (bookmark lama) sebagai halaman %s', async (path, title) => {
  renderAt(path)
  expect(await screen.findByRole('heading', { name: title })).toBeInTheDocument()
  expect(screen.getByTestId('loc').textContent).toBe(path)
})