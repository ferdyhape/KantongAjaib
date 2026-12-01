import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'

afterEach(() => vi.unstubAllGlobals())

function renderApp(path = '/') {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const json = (body: unknown, status = 200) => ({ ok: status < 400, status, json: async () => body })

const settings = {
  period_start_day: 1,
  notification_email: null,
  kantong_sisa_threshold: null,
  timezone: null,
  default_send_hour: null,
  salary_day: null,
  salary_estimate: null,
}

it('menampilkan halaman masuk bila belum login', async () => {
  vi.stubGlobal('fetch', vi.fn().mockResolvedValue(json({ message: 'Unauthenticated.' }, 401)))
  renderApp()
  expect(await screen.findByRole('heading', { name: 'Masuk' })).toBeInTheDocument()
})

it('menampilkan pengaturan bila sudah login', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) =>
      Promise.resolve(url === '/api/me' ? json({ id: 1, name: 'P', email: 'a@b.test' }) : json(settings)),
    ),
  )
  renderApp('/pengaturan')
  expect(await screen.findByRole('button', { name: /Tanggal mulai periode/ })).toHaveTextContent('Tanggal 1')
})

it('menampilkan kesalahan dari server saat login gagal', async () => {
  const user = userEvent.setup()
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) =>
      Promise.resolve(
        url === '/api/login'
          ? json({ message: 'x', errors: { email: ['Email atau kata sandi salah.'] } }, 422)
          : json({}, url === '/api/me' ? 401 : 200),
      ),
    ),
  )
  renderApp()
  await user.type(await screen.findByLabelText('Email'), 'a@b.test')
  await user.type(screen.getByLabelText('Kata sandi'), 'salah')
  await user.click(screen.getByRole('button', { name: 'Masuk' }))
  expect(await screen.findByRole('alert')).toHaveTextContent('Email atau kata sandi salah.')
})

it('membuat pecahan tabungan dari halaman Tabungan', async () => {
  const user = userEvent.setup()
  const pockets: unknown[] = [
    { id: 1, kind: 'utama', name: 'Dompet Utama', balance: '0.00', archived: false, target: null, is_default_loan: false },
    { id: 2, kind: 'sisa', name: 'Kantong Sisa', balance: '25000.00', archived: false, target: null, is_default_loan: false },
  ]
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/me') return Promise.resolve(json({ id: 1, name: 'P', email: 'a@b.test' }))
      if (url === '/api/pockets' && init?.method === 'POST') {
        const body = JSON.parse(String(init.body))
        const made = { id: 3, kind: 'tabungan', balance: '0.00', archived: false, ...body }
        pockets.push(made)
        return Promise.resolve(json(made, 201))
      }
      return Promise.resolve(json(url === '/api/pockets' ? pockets : []))
    }),
  )
  renderApp('/tabungan')
  expect(await screen.findByText('Rp 25.000')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Tambah pecahan' }))
  await user.type(await screen.findByLabelText('Nama pecahan'), 'Dana Darurat')
  await user.type(screen.getByLabelText(/Target/), '1000000')
  await user.click(screen.getByRole('button', { name: 'Simpan' }))
  expect(await screen.findByText('Dana Darurat')).toBeInTheDocument()
  expect(screen.getByText(/dari target Rp 1\.000\.000/)).toBeInTheDocument()
})

it('membuat jatah dari nol dan menampilkan draf', async () => {
  const user = userEvent.setup()
  const base = { period: '2026-12', can_copy: false, previous_period: null, has_template: false, blocked_by: null, utama_balance: '500000.00' }
  let state: unknown = { ...base, allotment: null }
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/me') return Promise.resolve(json({ id: 1, name: 'P', email: 'a@b.test' }))
      if (url === '/api/allotments' && init?.method === 'POST') {
        state = { ...base, allotment: { id: 1, period: '2026-12', status: 'draft', source: 'nol', items: [], total: '0.00' } }
        return Promise.resolve(json(state, 201))
      }
      if (url === '/api/allotments/current') return Promise.resolve(json(state))
      return Promise.resolve(json([]))
    }),
  )
  renderApp('/jatah')
  await user.click(await screen.findByRole('button', { name: /Mulai dari nol/ }))
  expect(await screen.findByText('Draf')).toBeInTheDocument()
  expect(screen.getByText('Belum ada butir')).toBeInTheDocument()
})

it('menambah kebutuhan dari halaman Kebutuhan', async () => {
  const user = userEvent.setup()
  const needs: unknown[] = []
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/me') return Promise.resolve(json({ id: 1, name: 'P', email: 'a@b.test' }))
      if (url === '/api/categories')
        return Promise.resolve(json([{ id: 5, name: 'Makan', kind: 'keluar', archived: false, locked: false }]))
      if (url === '/api/needs' && init?.method === 'POST') {
        needs.push({ id: 1, ...JSON.parse(String(init.body)), is_tekor: false, archived: false, due_day: null })
        return Promise.resolve(json(needs[0], 201))
      }
      return Promise.resolve(json(url === '/api/needs' ? needs : []))
    }),
  )
  renderApp('/pengaturan/kebutuhan')
  await user.click(await screen.findByRole('button', { name: 'Tambah kebutuhan' }))
  await user.type(await screen.findByLabelText('Nama'), 'Jajan')
  await user.selectOptions(screen.getByLabelText('Kategori'), '5')
  await user.type(screen.getByLabelText(/Nilai satu token/), '10000')
  await user.click(screen.getByRole('button', { name: 'Simpan' }))
  expect(await screen.findByText('Fleksibel')).toBeInTheDocument()
  expect(screen.getByText('Rp 10.000')).toBeInTheDocument()
})