import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchLogPage, fetchPockets } from '@/api/api'
import { normalizeKind } from '@/features/pockets/pocketGroups'
import LogList, { eventLabel } from './LogList'
import { PocketListSkeleton } from '@/components/Skeletons'
import { EmptyState, ErrorState, FilterSheet, MonthStepper, PageTitle, SelectField } from '@/components/ui'


/** Log perpindahan: seluruh mutasi antarkantong, kronologis, dengan filter kantong, jenis, dan bulan. Filter disimpan di URL. */
export default function LogPage() {
  const [params, setParams] = useSearchParams()
  const [page, setPage] = useState(1)
  const pocketId = Number(params.get('pocket_id')) || undefined
  const kind = normalizeKind(params.get('kind') ?? '')
  const event = params.get('event') ?? ''
  const period = params.get('period') ?? ''

  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['pockets', 'log', 'page', page, pocketId, kind, event, period],
    queryFn: () => fetchLogPage(page, { pocket_id: pocketId, kind: kind || undefined, event: event || undefined, period: period || undefined }),
    placeholderData: (prev) => prev,
  })
  const items = Array.isArray(data?.data) ? data.data : []
  const last = data?.last_page ?? 1

  const set = (k: string, v: string) => {
    setParams((prev) => {
      const n = new URLSearchParams(prev)
      if (v) n.set(k, v)
      else n.delete(k)
      if (k === 'pocket_id') n.delete('kind')
      return n
    }, { replace: true })
    setPage(1)
  }
  const active = pocketId !== undefined || kind !== '' || event !== '' || period !== ''
  const reset = () => { setParams({}, { replace: true }); setPage(1) }
  const go = (p: number) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <>
      <PageTitle title="Log perpindahan" hint="Perpindahan uang antar kantong" />
      <section className="filters log-filters" aria-label="Saring log">
        <FilterSheet count={[pocketId !== undefined || kind !== '', event !== '', period !== ''].filter(Boolean).length} onReset={reset}>
        <SelectField label="Kantong" value={kind ? '' : pocketId ?? ''} onChange={(e) => set('pocket_id', e.target.value)}>
          <option value="">Semua kantong</option>
          {(pockets.data ?? []).map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </SelectField>
        <SelectField label="Jenis" value={event} onChange={(e) => set('event', e.target.value)}>
          <option value="">Semua jenis</option>
          {Object.entries(eventLabel).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </SelectField>
        <MonthStepper label="Bulan" allLabel="Semua bulan" value={period} onChange={(v) => set('period', v)} />
        </FilterSheet>
      </section>
      {active && (
        <div className="active-filters">
          <button type="button" className="chip-btn reset" onClick={reset}>Hapus semua filter</button>
        </div>
      )}
      <section aria-label="Daftar log" className="section-group" data-busy={isFetching ? '' : undefined}>
        {isPending ? (
          <PocketListSkeleton />
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} retrying={isFetching} />
        ) : items.length === 0 ? (
          active ? (
            <EmptyState icon="clock" title="Tidak ada log yang cocok" hint="Ubah atau hapus filter untuk melihat lebih banyak.">
              <button type="button" className="btn soft" onClick={reset}>Reset filter</button>
            </EmptyState>
          ) : (
            <EmptyState icon="clock" title="Belum ada log" hint="Perpindahan uang antar kantong akan tercatat di sini." />
          )
        ) : (
          <LogList key={`${page}-${pocketId}-${kind}-${event}-${period}`} items={items} />
        )}
      </section>
      {last > 1 && (
        <nav className="pager" aria-label="Halaman log">
          <button type="button" className="btn small soft" disabled={page <= 1} onClick={() => go(page - 1)}>Sebelumnya</button>
          <span className="hint">{page} / {last}</span>
          <button type="button" className="btn small soft" disabled={page >= last} onClick={() => go(page + 1)}>Berikutnya</button>
        </nav>
      )}
    </>
  )
}
