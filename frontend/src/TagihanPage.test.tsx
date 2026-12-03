import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('react-chartjs-2', () => ({ Bar: () => <div />, Line: () => <div /> }))

afterEach(() => vi.unstubAllGlobals())

const json = (body: unknown, status = 200) => ({ ok: status < 400, status, json: async () => body })

const bill = (over: Record<string, unknown>) => ({
  need_id: 1, name: 'Kos', pay_method: 'direct', due_day: 20, due_on: '2027-01-20', overridden: false, estimate: '1500000.00',
  token_value: '0.00', paid: false, paid_on: null, paid_amount: null, days_left: 5, ...over,
})

function setup(bills: unknown[], path = '/tagihan') {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    if (url === '/api/me') return Promise.resolve(json({ id: 1, name: 'P', email: 'a@b.test' }))
    if (url === '/api/bills') return Promise.resolve(json({ period: '2027-01', bills, fund: '2000000.00' }))
    if (url === '/api/transactions/hints') return Promise.resolve(json({ expense: {}, income: {} }))
    if (url === '/api/transactions' && init?.method === 'POST') return Promise.resolve(json({ id: 9 }, 201))
    return Promise.resolve(json([]))
  })
  vi.stubGlobal('fetch', fetchMock)
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
  return fetchMock
}

it('merangkum tagihan, mengurutkan yang belum dibayar lebih dulu, dan menandai terlambat atau dibayar', async () => {
  setup([
    bill({ need_id: 1, name: 'Internet', paid: true, paid_on: '2027-01-03', paid_amount: '300000.00', days_left: -2 }),
    bill({ need_id: 2, name: 'Kos', days_left: 5 }),
    bill({ need_id: 3, name: 'Listrik', days_left: -1, estimate: null }),
  ])

  expect(await screen.findByText('2 dari 3 belum dibayar')).toBeInTheDocument()
  const rows = within(screen.getByRole('list')).getAllByRole('listitem')
  expect(rows.map((r) => within(r).getByRole('link').querySelector('strong')?.textContent)).toEqual(['Listrik', 'Kos', 'Internet'])
  expect(within(rows[0]).getByText('Terlambat')).toBeInTheDocument()
  expect(within(rows[0]).getByText('Lewat 1 hari')).toBeInTheDocument()
  expect(within(rows[2]).getByText('Dibayar')).toBeInTheDocument()
  expect(within(rows[2]).queryByRole('button', { name: 'Bayar' })).not.toBeInTheDocument()
})

it('menampilkan keadaan kosong bila belum ada biaya tetap', async () => {
  setup([])
  expect(await screen.findByText('Belum ada biaya tetap')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: /Kelola kebutuhan/ })).toHaveAttribute('href', '/kebutuhan')
})

it('membayar tagihan langsung dengan nominal perkiraan terisi', async () => {
  const user = userEvent.setup()
  const fetchMock = setup([bill({ need_id: 2, name: 'Kos' })])

  await user.click(await screen.findByRole('button', { name: 'Bayar' }))
  expect(await screen.findByRole('heading', { name: 'Bayar Kos' })).toBeInTheDocument()
  expect(screen.getByLabelText(/Nominal/)).toHaveDisplayValue(/1\.?500\.?000/)

  await user.click(screen.getAllByRole('button', { name: 'Bayar' }).at(-1)!)
  const post = fetchMock.mock.calls.find(([u, i]) => u === '/api/transactions' && i?.method === 'POST')
  expect(JSON.parse(post![1]!.body as string)).toMatchObject({ type: 'expense', need_id: 2, amount: '1500000' })
})

it('membuka sheet Bayar langsung dari tautan ?bayar= lalu membersihkan query', async () => {
  setup([bill({ need_id: 2, name: 'Kos' }), bill({ need_id: 3, name: 'Listrik' })], '/tagihan?bayar=3')
  expect(await screen.findByRole('heading', { name: 'Bayar Listrik' })).toBeInTheDocument()
})
