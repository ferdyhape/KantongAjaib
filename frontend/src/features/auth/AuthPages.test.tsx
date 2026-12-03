import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from '@/app/App'

vi.mock('react-chartjs-2', () => ({ Bar: () => <div />, Line: () => <div /> }))

afterEach(() => vi.unstubAllGlobals())

const json = (body: unknown, status = 200) => ({ ok: status < 400, status, json: async () => body })

type Handler = (init?: RequestInit) => ReturnType<typeof json>

function mockApi(handlers: Record<string, Handler>) {
  const fetchMock = vi.fn((url: string, init?: RequestInit) => {
    const key = `${init?.method ?? 'GET'} ${url}`
    if (handlers[key]) return Promise.resolve(handlers[key](init))
    return Promise.resolve(json({ message: 'Unauthenticated.' }, url === '/api/me' ? 401 : 200))
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

const bodyOf = (fetchMock: ReturnType<typeof vi.fn>, key: string) => {
  const call = fetchMock.mock.calls.find(([url, init]) => `${init?.method ?? 'GET'} ${url}` === key)
  return call ? JSON.parse(call[1].body as string) : undefined
}

function renderAt(path: string) {
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <App />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

it('mendaftar lalu berpindah ke verifikasi dengan email di query', async () => {
  const user = userEvent.setup()
  const fetchMock = mockApi({ 'POST /api/register': () => json({ status: 'ok', email: 'a@b.test' }, 201) })
  renderAt('/register')

  await user.type(await screen.findByLabelText('Nama'), '  Budi ')
  await user.type(screen.getByLabelText('Email'), 'a@b.test')
  await user.type(screen.getByLabelText('Kata sandi'), 'rahasia123')
  await user.type(screen.getByLabelText('Ulangi kata sandi'), 'rahasia123')
  await user.click(screen.getByRole('button', { name: 'Daftar' }))

  expect(await screen.findByRole('heading', { name: 'Verifikasi email' })).toBeInTheDocument()
  expect(screen.getByText('Kode 6 digit dikirim ke a@b.test')).toBeInTheDocument()
  expect(bodyOf(fetchMock, 'POST /api/register')).toEqual({
    name: 'Budi', email: 'a@b.test', password: 'rahasia123',     password_confirmation: 'rahasia123', locale: 'id',
  })
})

it('menonaktifkan Daftar dan menampilkan pesan bila kata sandi tidak sama', async () => {
  const user = userEvent.setup()
  mockApi({})
  renderAt('/register')

  await user.type(await screen.findByLabelText('Kata sandi'), 'rahasia123')
  await user.type(screen.getByLabelText('Ulangi kata sandi'), 'beda')

  expect(screen.getByText('Kata sandi tidak sama')).toBeInTheDocument()
  expect(screen.getByRole('button', { name: 'Daftar' })).toBeDisabled()
})

it('verifikasi: hanya menerima angka, tombol aktif pada 6 digit, dan kode salah ditampilkan', async () => {
  const user = userEvent.setup()
  const fetchMock = mockApi({
    'POST /api/verify-email': () => json({ message: 'x', errors: { code: ['Kode salah atau kedaluwarsa.'] } }, 422),
  })
  renderAt('/verify-email?email=a%40b.test')

  const code = await screen.findByLabelText('Kode')
  const submit = screen.getByRole('button', { name: 'Verifikasi' })
  await user.type(code, '12ab345')
  expect(code).toHaveValue('12345')
  expect(submit).toBeDisabled()

  await user.type(code, '6')
  expect(submit).toBeEnabled()
  await user.click(submit)

  expect(await screen.findByRole('alert')).toHaveTextContent('Kode salah atau kedaluwarsa.')
  expect(bodyOf(fetchMock, 'POST /api/verify-email')).toEqual({ email: 'a@b.test', code: '123456' })
})

it('verifikasi: kirim ulang kode baru tersedia setelah hitung mundur', async () => {
  mockApi({})
  renderAt('/verify-email?email=a%40b.test')
  expect(await screen.findByText('Kirim ulang kode dalam 60 detik')).toBeInTheDocument()
  expect(screen.queryByRole('button', { name: 'Kirim ulang kode' })).not.toBeInTheDocument()
})

it('lupa kata sandi: menampilkan pesan netral setelah kirim', async () => {
  const user = userEvent.setup()
  const fetchMock = mockApi({ 'POST /api/forgot-password': () => json({ status: 'ok' }) })
  renderAt('/forgot-password')

  await user.type(await screen.findByLabelText('Email'), 'a@b.test')
  await user.click(screen.getByRole('button', { name: 'Kirim tautan' }))

  expect(await screen.findByRole('status')).toHaveTextContent('Bila email terdaftar')
  expect(bodyOf(fetchMock, 'POST /api/forgot-password')).toEqual({ email: 'a@b.test' })
})

it('atur ulang: tautan tanpa token atau email diminta diulang', async () => {
  mockApi({})
  renderAt('/reset-password?email=a%40b.test')
  expect(await screen.findByText('Tautan tidak lengkap')).toBeInTheDocument()
  expect(screen.getByRole('link', { name: 'Minta tautan baru' })).toHaveAttribute('href', '/forgot-password')
})

it('atur ulang: mengirim token, email, dan kata sandi lalu kembali ke Masuk', async () => {
  const user = userEvent.setup()
  const fetchMock = mockApi({ 'POST /api/reset-password': () => json({ status: 'ok' }) })
  renderAt('/reset-password?token=tok123&email=a%40b.test')

  await user.type(await screen.findByLabelText('Kata sandi baru'), 'rahasia456')
  await user.type(screen.getByLabelText('Ulangi kata sandi'), 'rahasia456')
  await user.click(screen.getByRole('button', { name: 'Simpan' }))

  expect(await screen.findByRole('heading', { name: 'Masuk' })).toBeInTheDocument()
  expect(bodyOf(fetchMock, 'POST /api/reset-password')).toEqual({
    token: 'tok123', email: 'a@b.test', password: 'rahasia456', password_confirmation: 'rahasia456',
  })
})

it('pemilih bahasa di halaman daftar mengganti teks ke Inggris dan menyertakan locale', async () => {
  const user = userEvent.setup()
  const fetchMock = mockApi({ 'POST /api/register': () => json({ status: 'ok', email: 'a@b.test' }, 201) })
  renderAt('/register')
  await user.click(await screen.findByRole('button', { name: 'English' }))
  await user.type(await screen.findByLabelText('Name'), 'Budi')
  await user.type(screen.getByLabelText('Email'), 'a@b.test')
  expect(localStorage.getItem('kantong-locale')).toBe('en')
  expect(screen.getByRole('button', { name: 'Sign up' })).toBeInTheDocument()
  expect(fetchMock).not.toHaveBeenCalledWith('/api/register', expect.anything())
})
