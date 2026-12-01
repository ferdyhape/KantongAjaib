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
  expect(await screen.findByLabelText(/Tanggal mulai periode/)).toHaveValue(1)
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

it('menyimpan pilihan tampilan di perangkat dan memasangnya ke html', async () => {
  const user = userEvent.setup()
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) =>
      Promise.resolve(url === '/api/me' ? json({ id: 1, name: 'P', email: 'a@b.test' }) : json(settings)),
    ),
  )
  renderApp('/pengaturan')
  await user.click(await screen.findByLabelText('Besar'))
  await user.click(screen.getByLabelText('Hijau'))
  expect(document.documentElement).toHaveAttribute('data-size', 'besar')
  expect(document.documentElement).toHaveAttribute('data-accent', 'hijau')
  expect(JSON.parse(localStorage.getItem('kantong-appearance')!)).toEqual({ size: 'besar', accent: 'hijau' })
  await user.click(screen.getByRole('button', { name: 'Kembalikan ke bawaan' }))
  expect(document.documentElement).not.toHaveAttribute('data-size')
  expect(localStorage.getItem('kantong-appearance')).toBeNull()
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
  renderApp('/kebutuhan')
  await user.click(await screen.findByRole('button', { name: 'Tambah kebutuhan' }))
  await user.type(await screen.findByLabelText('Nama'), 'Jajan')
  await user.selectOptions(screen.getByLabelText('Kategori'), '5')
  await user.type(screen.getByLabelText(/Nilai satu token/), '10000')
  await user.click(screen.getByRole('button', { name: 'Simpan' }))
  expect(await screen.findByText('Fleksibel')).toBeInTheDocument()
  expect(screen.getByText('Rp 10.000')).toBeInTheDocument()
})