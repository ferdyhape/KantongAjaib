import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'

vi.mock('react-chartjs-2', () => ({ Bar: () => <div />, Line: () => <div /> }))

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
  leftover_threshold: null,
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
    { id: 1, kind: 'main', name: 'Dompet Utama', balance: '0.00', archived: false, target: null, is_default_loan: false },
    { id: 2, kind: 'leftover', name: 'Kantong Sisa', balance: '25000.00', archived: false, target: null, is_default_loan: false },
  ]
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/me') return Promise.resolve(json({ id: 1, name: 'P', email: 'a@b.test' }))
      if (url === '/api/pockets' && init?.method === 'POST') {
        const body = JSON.parse(String(init.body))
        const made = { id: 3, kind: 'savings', balance: '0.00', archived: false, ...body }
        pockets.push(made)
        return Promise.resolve(json(made, 201))
      }
      if (url === '/api/loans') return Promise.resolve(json({ loans: [], total_owed: '0.00' }))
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
  expect(screen.getByRole('progressbar', { name: 'Progres Dana Darurat' })).toBeInTheDocument()
})

it('membuat jatah dari nol dan menampilkan draf', async () => {
  const user = userEvent.setup()
  const base = { period: '2026-12', can_copy: false, previous_period: null, has_template: false, blocked_by: null, main_balance: '500000.00' }
  let state: unknown = { ...base, allotment: null }
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/me') return Promise.resolve(json({ id: 1, name: 'P', email: 'a@b.test' }))
      if (url === '/api/allotments' && init?.method === 'POST') {
        state = { ...base, allotment: { id: 1, period: '2026-12', status: 'draft', source: 'blank', items: [], total: '0.00' } }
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
        return Promise.resolve(json([{ id: 5, name: 'Makan', kind: 'expense', archived: false, locked: false }]))
      if (url.startsWith('/api/needs') && init?.method === 'POST') {
        needs.push({ id: 1, ...JSON.parse(String(init.body)), is_shortfall: false, archived: false, due_day: null })
        return Promise.resolve(json(needs[0], 201))
      }
      return Promise.resolve(json(url.startsWith('/api/needs') ? needs : []))
    }),
  )
  renderApp('/kebutuhan')
  await user.click(await screen.findByRole('button', { name: 'Tambah kebutuhan' }))
  await user.type(await screen.findByLabelText('Nama'), 'Jajan')
  await user.click(screen.getByLabelText('Kategori'))
  await user.click(await screen.findByRole('button', { name: 'Makan' }))
  await user.type(screen.getByLabelText(/Nilai satu token/), '10000')
  await user.click(screen.getByRole('button', { name: 'Simpan' }))
  expect(await screen.findByText('Jajan')).toBeInTheDocument()
  expect(screen.getByText('Rp 10.000')).toBeInTheDocument()
})
it('mencatat token yang kurang lalu menutup dari kantong lain', async () => {
  const user = userEvent.setup()
  const need = { id: 3, category_id: 1, name: 'Kopi', token_value: '25000.00', type: 'flexible', pay_method: 'token', due_day: null, is_shortfall: false, archived: false }
  const preview = {
    title: '1 token Kopi', value: '25000.00', paid: '31000.00', used_tokens: 1, extra_tokens: 0, change: '0.00', shortfall: '6000.00',
    plan: [{ pocket_id: 9, name: 'Dompet Utama', kind: 'main', amount: '6000.00', available: '500000.00' }],
    uncovered: '0.00', borrows: false, loan_total: '0.00',
    options: [{ pocket_id: 9, name: 'Dompet Utama', kind: 'main', amount: '0.00', available: '500000.00' }],
  }
  let saved: unknown = null
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/me') return Promise.resolve(json({ id: 1, name: 'P', email: 'a@b.test' }))
      if (url.startsWith('/api/needs')) return Promise.resolve(json([need]))
      if (url === '/api/transactions/preview') return Promise.resolve(json(preview))
      if (url === '/api/transactions' && init?.method === 'POST') {
        saved = JSON.parse(String(init.body))
        return Promise.resolve(json({ id: 1 }, 201))
      }
      return Promise.resolve(json([]))
    }),
  )
  renderApp('/')
  await user.click(await screen.findByRole('button', { name: 'Catat transaksi' }))
  const paid = await screen.findByLabelText(/Uang yang dibayar/)
  await user.clear(paid)
  await user.type(paid, '31000')
  await user.click(screen.getByRole('button', { name: 'Simpan' }))
  expect(await screen.findByText(/Terisi Rp 6\.000 dari Rp 6\.000/)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Simpan transaksi' }))
  await vi.waitFor(() => expect(saved).toMatchObject({ type: 'token', need_id: 3, paid: '31000', sources: [{ pocket_id: 9, amount: '6000' }] }))
})

it('menampilkan riwayat nyata di Beranda', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      if (url === '/api/me') return Promise.resolve(json({ id: 1, name: 'P', email: 'a@b.test' }))
      if (url === '/api/transactions')
        return Promise.resolve(json([{ id: 1, type: 'income', title: 'Bonus', note: null, amount: '250000.00', paid: '250000.00', change: '0.00', shortfall: '0.00', occurred_on: '2026-12-01', backdated: false, reversed_at: null }]))
      return Promise.resolve(json([]))
    }),
  )
  renderApp('/')
  expect(await screen.findByText('Bonus')).toBeInTheDocument()
  expect(screen.getByText('+Rp 250.000')).toBeInTheDocument()
})
const bill = {
  need_id: 5, name: 'Sewa kos', pay_method: 'direct', due_day: 5, due_on: '2026-12-05', overridden: false,
  estimate: '1200000.00', token_value: '0.00', paid: false, paid_on: null, paid_amount: null, days_left: 4,
}

it('menampilkan daftar tagihan dan dana tagihan', async () => {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      if (url === '/api/me') return Promise.resolve(json({ id: 1, name: 'P', email: 'a@b.test' }))
      if (url === '/api/bills') return Promise.resolve(json({ period: '2026-12', bills: [bill], fund: '1200000.00' }))
      return Promise.resolve(json([]))
    }),
  )
  renderApp('/tagihan')
  expect(await screen.findByText('Sewa kos')).toBeInTheDocument()
  expect(screen.getByText('Rp 1.200.000')).toBeInTheDocument()
  expect(screen.getByText('1 dari 1 belum dibayar')).toBeInTheDocument()
})

it('menahan tindakan dengan reminder tagihan lalu mengulang dengan konfirmasi', async () => {
  const user = userEvent.setup()
  const bodies: Record<string, unknown>[] = []
  const reminder = { fund: '1200000.00', balance: '1500000.00', after: '900000.00', bills: [{ need_id: 5, name: 'Sewa kos', estimate: '1200000.00', due_on: '2026-12-05' }] }
  const pockets = [
    { id: 1, kind: 'main', name: 'Dompet Utama', balance: '1500000.00', archived: false, target: null, is_default_loan: false },
    { id: 2, kind: 'savings', name: 'Dana darurat', balance: '0.00', archived: false, target: null, is_default_loan: false },
  ]
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/me') return Promise.resolve(json({ id: 1, name: 'P', email: 'a@b.test' }))
      if (url === '/api/pockets') return Promise.resolve(json(pockets))
      if (url === '/api/loans') return Promise.resolve(json({ loans: [], total_owed: '0.00' }))
      if (url === '/api/transfers') {
        const body = JSON.parse(String(init?.body))
        bodies.push(body)
        return Promise.resolve(body.confirm_bill_reminder ? json({ id: 1 }, 201) : json({ message: 'Konfirmasi dulu.', reminder }, 409))
      }
      return Promise.resolve(json([]))
    }),
  )
  renderApp('/tabungan')
  await user.click(await screen.findByRole('button', { name: 'Pindah' }))
  await user.type(await screen.findByLabelText(/Jumlah/), '600000')
  await user.click(screen.getByRole('button', { name: 'Pindahkan' }))
  expect(await screen.findByText('Ingat tagihanmu')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Lanjutkan' }))
  await vi.waitFor(() => expect(bodies).toHaveLength(2))
  expect(bodies[0].confirm_bill_reminder).toBe(false)
  expect(bodies[1].confirm_bill_reminder).toBe(true)
})
it('menampilkan layar Tutup Bulan dan mengunci tombol sampai tagihan token disetujui', async () => {
  const user = userEvent.setup()
  const summary = {
    period: '2027-01', income: '3000000.00', spending_total: '1000000.00', spending_by_category: [{ category: 'Makan', total: '1000000.00' }],
    change: '5000.00', shortfall_used: '0.00', extra_tokens: 0, loans_taken: '0.00', loans_repaid: '0.00', loans_outstanding: '0.00',
    bills: [], pockets: [{ pocket: 'Dompet Utama', kind: 'main', opening: '0.00', closing: '2000000.00' }], comparison: null,
  }
  const preview = {
    target: { allotment_id: 1, period: '2027-01', starts_on: '2027-01-01', ends_on: '2027-01-31', closable: true },
    unpaid_token_bills: [{ need_id: 3, name: 'Internet', due_on: '2027-01-10' }],
    leftover: [], main: { balance: '2000000.00', new_income: '0.00', splittable: '2000000.00' },
    split_targets: [{ id: 2, name: 'Kantong Sisa', kind: 'leftover' }], leftover_suggestion: null, summary,
  }
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) => {
      if (url === '/api/me') return Promise.resolve(json({ id: 1, name: 'P', email: 'a@b.test' }))
      if (url === '/api/period/close') return Promise.resolve(json(preview))
      return Promise.resolve(json([]))
    }),
  )
  renderApp('/tutup-bulan')
  const btn = await screen.findByRole('button', { name: /Tutup bulan/ })
  expect(screen.getByText('Internet')).toBeInTheDocument()
  expect(screen.getByText('Belum ada periode sebelumnya untuk dibandingkan')).toBeInTheDocument()
  expect(btn).toBeDisabled()
  await user.click(screen.getByRole('switch', { name: /Lanjutkan konversi/ }))
  expect(btn).toBeEnabled()
})

it('menampilkan laporan dengan tanda sementara dan tanpa NaN', async () => {
  const cell = { period: '2026-12', allotment_tokens: 5, allotment_amount: '100000.00', used_tokens: 3, extra_tokens: 1, change: '40000.00', shortfall: '0.00', net: '40000.00', verdict: 'under_budget', backdated_count: 1, backdated_amount: '20000.00' }
  const report = {
    basis: 'record',
    available_periods: [{ period: '2026-12', status: 'open' }],
    range: { from: '2026-12', to: '2026-12' },
    periods: [{ period: '2026-12', status: 'open' }],
    needs: [{ need_id: 1, name: 'Makan', color: null, cells: [cell] }],
    totals: [{ period: '2026-12', change: '40000.00', shortfall: '0.00', net: '40000.00', verdict: 'under_budget', backdated_count: 1, backdated_amount: '20000.00' }],
    balances: [{ period: '2026-12', leftover: '10000.00', loans_outstanding: '0.00', savings: [] }],
  }
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) =>
      Promise.resolve(url === '/api/me' ? json({ id: 1, name: 'P', email: 'a@b.test' }) : url.startsWith('/api/reports') ? json(report) : json([])),
    ),
  )
  renderApp('/laporan/tren')
  expect((await screen.findAllByText('sementara')).length).toBeGreaterThan(0)
  expect(screen.getByText('+1 tambahan')).toBeInTheDocument()
  expect(document.body.textContent).not.toContain('NaN')
})
it('halaman Semua riwayat berpaginasi', async () => {
  const user = userEvent.setup()
  const tx = (id: number) => ({ id, type: 'expense', title: `Jajan ${id}`, amount: '10000.00', paid: '10000.00', change: '0.00', shortfall: '0.00', occurred_on: '2026-12-01', backdated: false, reversed_at: null, note: null })
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string) =>
      Promise.resolve(
        url === '/api/me' ? json({ id: 1, name: 'P', email: 'a@b.test' })
        : url.includes('page=2') ? json({ data: [tx(2)], current_page: 2, last_page: 2 })
        : url.startsWith('/api/transactions?page=') ? json({ data: [tx(1)], current_page: 1, last_page: 2 })
        : json([]),
      ),
    ),
  )
  renderApp('/riwayat')
  expect(await screen.findByText('Jajan 1')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Berikutnya' }))
  expect(await screen.findByText('Jajan 2')).toBeInTheDocument()
})
const quickNeed = { id: 7, name: 'Kopi', type: 'flexible', token_value: '25000.00', archived: false, is_shortfall: false, pay_method: 'token', uses_60d: 3, last_used_on: '2026-12-02', tokens_left: 9 }

function stubQuick(shortfall: string, posts: string[]) {
  vi.stubGlobal(
    'fetch',
    vi.fn((url: string, init?: RequestInit) => {
      if (url === '/api/me') return Promise.resolve(json({ id: 1, name: 'P', email: 'a@b.test' }))
      if (url.startsWith('/api/needs')) return Promise.resolve(json([quickNeed]))
      if (url === '/api/transactions/preview') return Promise.resolve(json({ shortfall }))
      if (url === '/api/transactions' && init?.method === 'POST') {
        posts.push(String(init.body))
        return Promise.resolve(json({ id: 55 }, 201))
      }
      return Promise.resolve(json([]))
    }),
  )
}

it('+1 token menyimpan satu token dan menawarkan Batalkan', async () => {
  const user = userEvent.setup()
  const posts: string[] = []
  stubQuick('0.00', posts)
  renderApp('/kebutuhan')
  expect(await screen.findByText('Sisa 9 token')).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Catat 1 token Kopi' }))
  expect(await screen.findByText('Transaksi tersimpan')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Batalkan' })).toBeInTheDocument()
  expect(JSON.parse(posts[0])).toMatchObject({ type: 'token', need_id: 7, tokens: 1 })
})

it('+1 token tidak menyimpan bila saldo kurang', async () => {
  const user = userEvent.setup()
  const posts: string[] = []
  stubQuick('25000.00', posts)
  renderApp('/kebutuhan')
  await user.click(await screen.findByRole('button', { name: 'Catat 1 token Kopi' }))
  expect(await screen.findByRole('dialog')).toBeInTheDocument()
  expect(posts).toHaveLength(0)
})