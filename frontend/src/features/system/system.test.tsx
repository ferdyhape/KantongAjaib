import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from '@/app/App'
import { ApiError, fetchSettings, saveSettings, type Settings } from '@/api/api'
import i18n from '@/i18n'
import ErrorBoundary from './ErrorBoundary'
import ForbiddenPage from './ForbiddenPage'
import NotFoundPage from './NotFoundPage'
import OfflinePage from './OfflinePage'
import ServerErrorPage from './ServerErrorPage'
import SystemListener from './SystemListener'
import { onSystemEvent, type SystemEvent } from './events'

vi.mock('react-chartjs-2', () => ({ Bar: () => <div />, Line: () => <div /> }))

afterEach(() => vi.unstubAllGlobals())

const res = (body: unknown, status = 200, ok = status < 400) => ({ ok, status, json: async () => body })
const client = () => new QueryClient({ defaultOptions: { queries: { retry: false } } })

describe('halaman sistem', () => {
  it.each([
    ['404', <NotFoundPage />, 'Halaman tidak ditemukan', 'page-404'],
    ['403', <ForbiddenPage />, 'Tidak punya akses', 'page-403'],
    ['500', <ServerErrorPage />, 'Terjadi masalah', 'page-500'],
    ['offline', <OfflinePage />, 'Tidak ada koneksi', 'page-offline'],
  ])('menampilkan halaman %s', (_name, page, title, testId) => {
    render(<MemoryRouter>{page}</MemoryRouter>)
    expect(screen.getByRole('heading', { name: title })).toBeInTheDocument()
    expect(screen.getByTestId(testId)).toBeInTheDocument()
  })

  it('teksnya mengikuti bahasa', async () => {
    await i18n.changeLanguage('en')
    render(<MemoryRouter><NotFoundPage /></MemoryRouter>)
    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Go to home' })).toHaveAttribute('href', '/')
  })

  it('halaman 500 punya tombol muat ulang, dan tombol coba lagi bila diberi aksi', async () => {
    const reload = vi.fn()
    vi.stubGlobal('location', { ...window.location, reload })
    const { unmount } = render(<ServerErrorPage />)
    await userEvent.click(screen.getByRole('button', { name: 'Muat ulang' }))
    expect(reload).toHaveBeenCalled()
    unmount()
    const retry = vi.fn()
    render(<OfflinePage onRetry={retry} />)
    await userEvent.click(screen.getByRole('button', { name: 'Coba lagi' }))
    expect(retry).toHaveBeenCalled()
  })
})

describe('ErrorBoundary', () => {
  it('menangkap galat render dan menampilkan halaman 500 dengan tombol muat ulang', () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    function Boom(): never {
      throw new Error('rahasia internal')
    }
    render(<ErrorBoundary><Boom /></ErrorBoundary>)
    expect(screen.getByTestId('page-500')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Muat ulang' })).toBeInTheDocument()
    expect(screen.queryByText(/rahasia internal/)).not.toBeInTheDocument()
  })

  it('menampilkan anak bila tidak ada galat', () => {
    render(<ErrorBoundary><p>aman</p></ErrorBoundary>)
    expect(screen.getByText('aman')).toBeInTheDocument()
  })
})

describe('interseptor api.ts', () => {
  let events: SystemEvent[]
  let off: () => void
  beforeEach(() => {
    events = []
    off = onSystemEvent((e) => events.push(e))
  })
  afterEach(() => off())

  it('401 pada endpoint biasa mengumumkan sesi berakhir', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => res({ message: 'x', code: 'auth.unauthenticated' }, 401)))
    await expect(fetchSettings()).rejects.toMatchObject({ status: 401 })
    expect(events).toEqual([{ type: 'unauthenticated' }])
  })

  it('401 pada /api/me dan /api/login tidak dianggap sesi berakhir', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => res({}, 401)))
    const { fetchMe, login } = await import('@/api/api')
    await expect(fetchMe()).rejects.toBeInstanceOf(ApiError)
    await expect(login('a@b.test', 'x')).rejects.toBeInstanceOf(ApiError)
    expect(events).toEqual([])
  })

  it('419 mengambil token CSRF baru lalu mengulang sekali dan berhasil', async () => {
    const fetchMock = vi.fn(async (url: string) => {
      if (url === '/sanctum/csrf-cookie') return res({})
      return fetchMock.mock.calls.filter((c) => c[0] === '/api/settings').length === 1 ? res({ code: 'csrf.token_mismatch' }, 419) : res({ period_start_day: 1 })
    })
    vi.stubGlobal('fetch', fetchMock)
    await expect(saveSettings({ period_start_day: 1 } as Settings)).resolves.toMatchObject({ period_start_day: 1 })
    expect(fetchMock.mock.calls.map((c) => c[0])).toEqual(['/api/settings', '/sanctum/csrf-cookie', '/api/settings'])
    expect(events).toEqual([])
  })

  it('419 yang berulang berhenti setelah satu kali coba dan memberi tahu pengguna', async () => {
    const fetchMock = vi.fn(async (url: string) => (url === '/sanctum/csrf-cookie' ? res({}) : res({ code: 'csrf.token_mismatch' }, 419)))
    vi.stubGlobal('fetch', fetchMock)
    await expect(saveSettings({ period_start_day: 1 } as Settings)).rejects.toMatchObject({ status: 419, code: 'csrf.token_mismatch' })
    expect(fetchMock.mock.calls.filter((c) => c[0] === '/api/settings')).toHaveLength(2)
    expect(events).toEqual([{ type: 'notice', message: 'Sesi berakhir. Muat ulang halaman lalu coba lagi.' }])
  })

  it('403 umum memunculkan pemberitahuan, kode khusus ditangani halamannya sendiri', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => res({ code: 'auth.forbidden' }, 403)))
    await expect(fetchSettings()).rejects.toMatchObject({ status: 403 })
    expect(events).toEqual([{ type: 'notice', message: 'Kamu tidak punya akses ke sini.' }])

    events.length = 0
    vi.stubGlobal('fetch', vi.fn(async () => res({ code: 'backup.mysql_only' }, 403)))
    await expect(fetchSettings()).rejects.toMatchObject({ code: 'backup.mysql_only' })
    expect(events).toEqual([])
  })

  it('5xx memunculkan pesan katalog, bukan teks dari server', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => res({ message: 'SQLSTATE[HY000] bocor' }, 500)))
    const error = await fetchSettings().catch((e) => e)
    expect(error).toMatchObject({ status: 500, code: 'server.error', message: 'Terjadi masalah di sisi kami. Coba lagi nanti.' })
    expect(events).toEqual([{ type: 'notice', message: 'Terjadi masalah di sisi kami. Coba lagi nanti.' }])
  })

  it('gagal jaringan menjadi ApiError status 0 dan menyalakan keadaan offline, lalu pulih', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))))
    await expect(fetchSettings()).rejects.toMatchObject({ status: 0, code: 'network.offline' })
    expect(events).toEqual([{ type: 'offline' }])

    vi.stubGlobal('fetch', vi.fn(async () => res({ period_start_day: 1 })))
    await fetchSettings()
    expect(events).toEqual([{ type: 'offline' }, { type: 'online' }])
  })

  it('422 validation.failed mempertahankan pesan per kolom', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => res({ message: 'email wajib diisi.', code: 'validation.failed', errors: { email: ['email wajib diisi.'] } }, 422)))
    const error = await fetchSettings().catch((e) => e)
    expect(error.errors).toEqual({ email: ['email wajib diisi.'] })
    expect(error.message).toBe('email wajib diisi.')
  })

  it('429 memakai teks katalog dengan detik tunggu', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => res({ code: 'rate.too_many_requests', params: { seconds: 30 } }, 429)))
    await expect(fetchSettings()).rejects.toMatchObject({ message: 'Terlalu banyak permintaan. Coba lagi dalam 30 detik.' })
  })
})

describe('SystemListener', () => {
  it('sesi berakhir membersihkan data dan menandai pengguna keluar', async () => {
    const qc = client()
    qc.setQueryData(['me'], { id: 1 })
    qc.setQueryData(['pockets'], [1])
    const { emitSystemEvent } = await import('./events')
    render(<QueryClientProvider client={qc}><SystemListener /></QueryClientProvider>)
    act(() => emitSystemEvent({ type: 'unauthenticated' }))
    expect(qc.getQueryData(['me'])).toBeNull()
    expect(qc.getQueryData(['pockets'])).toBeUndefined()
    expect(screen.getByRole('alert')).toHaveTextContent('Sesi berakhir. Masuk lagi untuk melanjutkan.')
  })

  it('menampilkan banner saat browser offline dan menyembunyikannya saat online', () => {
    render(<QueryClientProvider client={client()}><SystemListener /></QueryClientProvider>)
    expect(screen.queryByText(/sedang offline/)).not.toBeInTheDocument()
    act(() => window.dispatchEvent(new Event('offline')))
    expect(screen.getByRole('status')).toHaveTextContent('Kamu sedang offline')
    act(() => window.dispatchEvent(new Event('online')))
    expect(screen.queryByText(/sedang offline/)).not.toBeInTheDocument()
  })
})

describe('App', () => {
  it('server tak terjangkau saat memuat sesi menampilkan halaman offline, bukan layar kosong', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => Promise.reject(new TypeError('Failed to fetch'))))
    render(
      <QueryClientProvider client={client()}>
        <MemoryRouter><App /></MemoryRouter>
      </QueryClientProvider>,
    )
    expect(await screen.findByTestId('page-offline')).toBeInTheDocument()
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent('offline'))
  })

  it('galat server saat memuat sesi menampilkan halaman 500', async () => {
    vi.stubGlobal('fetch', vi.fn(async () => res({}, 500)))
    render(
      <QueryClientProvider client={client()}>
        <MemoryRouter><App /></MemoryRouter>
      </QueryClientProvider>,
    )
    expect(await screen.findByTestId('page-500')).toBeInTheDocument()
  })

  it('halaman 403 dapat dibuka di /forbidden', async () => {
    vi.stubGlobal('fetch', vi.fn(async (url: string) => res(url.startsWith('/api/me') ? { id: 1, name: 'P', email: 'a@b.test' } : url.startsWith('/api/notifications') ? { unread: 0, items: [] } : [])))
    render(
      <QueryClientProvider client={client()}>
        <MemoryRouter initialEntries={['/forbidden']}><App /></MemoryRouter>
      </QueryClientProvider>,
    )
    expect(await screen.findByTestId('page-403')).toBeInTheDocument()
  })
})
