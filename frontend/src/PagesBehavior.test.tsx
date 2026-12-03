import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('react-chartjs-2', () => ({ Bar: () => <div />, Line: () => <div /> }))

afterEach(() => vi.unstubAllGlobals())

const json = (body: unknown) => ({ ok: true, status: 200, json: async () => body })

function renderAt(path: string, responses: Record<string, unknown>) {
  const all: Record<string, unknown> = {
    '/api/me': { id: 1, name: 'P', email: 'a@b.test' },
    '/api/notifications': { unread: 0, items: [] },
    '/api/transactions/hints': { keluar: {}, masuk: {} },
    ...responses,
  }
  vi.stubGlobal('fetch', vi.fn((url: string) => Promise.resolve(json(all[url.split('?')[0]] ?? []))))
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const pocket = (over: Record<string, unknown>) => ({ id: 1, kind: 'savings', name: 'x', balance: '0.00', archived: false, target: null, is_default_loan: false, ...over })

it('Tabungan: menampilkan pecahan dan pinjaman, dan membuka sheet Tarik dari Kantong Sisa', async () => {
  const user = userEvent.setup()
  renderAt('/tabungan', {
    '/api/pockets': [
      pocket({ id: 1, kind: 'main', name: 'Dompet Utama' }),
      pocket({ id: 2, kind: 'leftover', name: 'Kantong Sisa', balance: '50000.00' }),
      pocket({ id: 3, name: 'Dana Darurat', balance: '300000.00', target: '1000000.00' }),
    ],
    '/api/loans': { loans: [{ pocket_id: 3, name: 'Dana Darurat', owed: '75000.00' }], total_owed: '75000.00' },
    '/api/categories': [],
  })

  expect(await screen.findByRole('heading', { name: 'Pecahan tabungan' })).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Buka Dana Darurat' })).toHaveAttribute('href', '/tabungan/3')
  expect(screen.getByRole('progressbar', { name: 'Progres Dana Darurat' })).toHaveAttribute('aria-valuenow', '30')
  expect(screen.getByRole('button', { name: 'Kembalikan pinjaman Dana Darurat' })).toBeInTheDocument()

  await user.click(screen.getByRole('button', { name: 'Tarik dari Kantong Sisa' }))
  expect(await screen.findByRole('heading', { name: 'Tarik dari Kantong Sisa' })).toBeInTheDocument()
})

it('Jatah: menampilkan butir draf dan membuka sheet Tambah butir jatah', async () => {
  const user = userEvent.setup()
  renderAt('/jatah', {
    '/api/allotments/current': {
      period: '2027-01', can_copy: false, previous_period: null, has_template: false, blocked_by: null, utama_balance: '1000000.00',
      allotment: {
        id: 1, period: '2027-01', status: 'draft', source: 'blank', total: '100000.00',
        items: [{ id: 5, kind: 'token', need_id: 7, pocket_id: null, name: 'Makan harian', category_name: 'Makan', token_value: '20000.00', tokens: 5, amount: '100000.00', inactive: false }],
      },
    },
    '/api/loans': { loans: [], total_owed: '0.00' },
    '/api/needs': [],
    '/api/pockets': [],
  })

  expect(await screen.findByRole('button', { name: 'Ubah Makan harian' })).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Tambah butir' }))
  expect(await screen.findByRole('heading', { name: 'Tambah butir jatah' })).toBeInTheDocument()
})

const settings = { period_start_day: 1, notification_email: null, kantong_sisa_threshold: null, timezone: null, default_send_hour: null, salary_day: null, salary_estimate: null }

it('Pengaturan: memuat kelompok notifikasi dan data master; Cadangan hanya untuk akun yang diizinkan', async () => {
  renderAt('/pengaturan', { '/api/settings': settings })
  expect(await screen.findByText('Jenis notifikasi')).toBeInTheDocument()
  expect(screen.getByText('Data master')).toBeInTheDocument()
  expect(screen.getAllByRole('link', { name: /Kebutuhan/ }).map((a) => a.getAttribute('href'))).toContain('/kebutuhan')
  expect(screen.queryByText('Cadangan')).not.toBeInTheDocument()
})

it('Pengaturan: menampilkan Cadangan bila akun boleh mengunduh', async () => {
  renderAt('/pengaturan', { '/api/settings': settings, '/api/me': { id: 1, name: 'P', email: 'a@b.test', can_backup: true } })
  expect(await screen.findByText('Cadangan')).toBeInTheDocument()
})