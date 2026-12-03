import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, expect, it, vi } from 'vitest'
import RecordSheet from './RecordSheet'
import { ToastProvider } from '@/components/Toast'

afterEach(() => vi.unstubAllGlobals())

const json = (body: unknown, status = 200) => ({ ok: status < 400, status, json: async () => body })

const need = { id: 7, category_id: 1, name: 'Makan harian', token_value: '20000.00', type: 'flexible', pay_method: null, due_day: null, is_shortfall: false, estimate: null, archived: false, freq_times: null, freq_every: null, freq_unit: null, freq_used: null, uses_60d: 0, last_used_on: null, tokens_left: 5 }
const preview = (over: Record<string, unknown> = {}) => ({ title: 'x', value: '0', paid: '0', used_tokens: 0, extra_tokens: 0, change: '0', shortfall: '0', plan: [], uncovered: '0', options: [], borrows: false, ...over })

function setup(previewBody = preview()) {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    const path = url.split('?')[0]
    if (path === '/api/needs') return Promise.resolve(json([need]))
    if (path === '/api/categories') return Promise.resolve(json([{ id: 1, name: 'Makan', kind: 'expense', archived: false, locked: false }, { id: 2, name: 'Lainnya', kind: null, archived: false, locked: true }]))
    if (path === '/api/transactions/hints') return Promise.resolve(json({ expense: {}, income: {} }))
    if (path === '/api/transactions/preview') return Promise.resolve(json(previewBody))
    if (path === '/api/transactions' && init?.method === 'POST') return Promise.resolve(json({ id: 1 }, 201))
    return Promise.resolve(json([]))
  })
  vi.stubGlobal('fetch', fetchMock)
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <ToastProvider>
        <RecordSheet onClose={() => {}} />
      </ToastProvider>
    </QueryClientProvider>,
  )
  const posted = () => {
    const call = fetchMock.mock.calls.find(([u, i]) => u === '/api/transactions' && i?.method === 'POST')
    return call ? JSON.parse(call[1]!.body as string) : null
  }
  return { posted }
}

it('mencatat token dengan uang pas dari nilai token', async () => {
  const user = userEvent.setup()
  const { posted } = setup()
  await screen.findByText(/Makan harian/)

  await user.clear(screen.getByRole('textbox', { name: 'Jumlah token' }))
  await user.type(screen.getByRole('textbox', { name: 'Jumlah token' }), '2')
  await user.click(screen.getByRole('button', { name: 'Simpan' }))

  await vi.waitFor(() => expect(posted()).toMatchObject({ type: 'token', need_id: 7, tokens: 2, paid: '40000' }))
})

it('mewajibkan keterangan untuk pengeluaran Lainnya dan mengirim tanggal mundur', async () => {
  const user = userEvent.setup()
  const { posted } = setup()
  await screen.findByText(/Makan harian/)

  await user.click(screen.getByRole('radio', { name: 'Keluar' }))
  expect(screen.getByLabelText(/Keterangan/)).toBeRequired()

  await user.type(screen.getByLabelText(/Jumlah/), '25000')
  await user.type(screen.getByLabelText(/Keterangan/), 'Parkir')
  fireEvent.change(screen.getByLabelText(/^Tanggal/), { target: { value: '2026-11-02' } })
  await user.click(screen.getByRole('button', { name: 'Simpan' }))

  await vi.waitFor(() => expect(posted()).toMatchObject({ type: 'expense', amount: '25000', note: 'Parkir', occurred_on: '2026-11-02' }))
  expect(posted().category_id).toBeUndefined()
})

it('membuka Tutup kekurangan alih-alih menyimpan bila uang kurang', async () => {
  const user = userEvent.setup()
  const { posted } = setup(preview({ shortfall: '10000', plan: [], uncovered: '10000', paid: '10000', value: '20000' }))
  await screen.findByText(/Makan harian/)

  await user.click(screen.getByRole('button', { name: 'Simpan' }))

  expect(await screen.findByRole('heading', { name: 'Tutup kekurangan' })).toBeInTheDocument()
  expect(posted()).toBeNull()
})
