import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { afterEach, expect, it, vi } from 'vitest'
import App from './App'
import cfg from '../../vite.config.ts?raw'

vi.mock('react-chartjs-2', () => ({ Bar: () => <div />, Line: () => <div /> }))

afterEach(() => vi.unstubAllGlobals())

const json = (body: unknown) => ({ ok: true, status: 200, json: async () => body })

function Probe() {
  const loc = useLocation()
  return <output data-testid="loc">{loc.pathname + loc.search}</output>
}

function renderAt(path: string) {
  const responses: Record<string, unknown> = {
    '/api/me': { id: 1, name: 'P', email: 'a@b.test' },
    '/api/transactions/hints': { expense: {}, income: {} },
    '/api/notifications': { unread: 0, items: [] },
  }
  vi.stubGlobal('fetch', vi.fn((url: string) => Promise.resolve(json(responses[url.split('?')[0]] ?? []))))
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <MemoryRouter initialEntries={[path]}>
        <App />
        <Probe />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

// R1/T7: tautan yang sudah tersimpan di notifikasi, bookmark, dan PWA harus tetap membuka sheet yang sama.
it.each(['/?catat=1', '/?catat=token', '/?record=1', '/?record=token'])('membuka sheet Catat dari %s lalu membersihkan alamat', async (path) => {
  renderAt(path)
  expect(await screen.findByRole('heading', { name: 'Catat transaksi' })).toBeInTheDocument()
  await waitFor(() => expect(screen.getByTestId('loc').textContent).toBe('/'))
})

it('shortcut PWA di manifest menunjuk alamat yang masih didukung', () => {
  const urls = [...cfg.matchAll(/shortcuts:[\s\S]*?\],\s*\},/g)][0][0].match(/url: '([^']+)'/g)!.map((s) => s.slice(6, -1))
  expect(urls.sort()).toEqual(['/?record=token', '/bills'])
})
