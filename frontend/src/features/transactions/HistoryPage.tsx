import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { fetchNeeds, fetchTransactionsPage, type Txn } from '@/api/api'
import Icon from '@/components/Icon'
import { Empty, SkeletonRows, TxnList } from './TxnList'
import { EmptyState, ErrorState, MonthStepper, PageTitle, Segmented, TextField } from '@/components/ui'

type TypeFilter = 'all' | Txn['type']

const typeLabel: Record<Txn['type'], string> = { token: 'Token', expense: 'Keluar', income: 'Masuk', transfer: 'Pindah' }
const monthLabel = (m: string) => new Date(`${m}-01T00:00:00`).toLocaleDateString('id-ID', { month: 'long', year: 'numeric' })

export default function HistoryPage() {
  const [page, setPage] = useState(1)
  const [params, setParams] = useSearchParams()
  const initType = params.get('type') as TypeFilter | null
  const [typeFilter, setTypeFilter] = useState<TypeFilter>(initType ?? 'all')
  const [month, setMonth] = useState(params.get('month') ?? '')
  const [search, setSearch] = useState(params.get('q') ?? '')
  const [q, setQ] = useState((params.get('q') ?? '').trim())
  const needId = Number(params.get('need_id')) || undefined
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds, enabled: needId !== undefined })

  useEffect(() => {
    const t = setTimeout(() => { setQ(search.trim()); setPage(1) }, 350)
    return () => clearTimeout(t)
  }, [search])

  // Filter tersimpan di URL agar bisa ditautkan dan bertahan saat dimuat ulang.
  useEffect(() => {
    setParams((prev) => {
      const next = new URLSearchParams(prev)
      const set = (k: string, v: string) => (v ? next.set(k, v) : next.delete(k))
      set('type', typeFilter === 'all' ? '' : typeFilter)
      set('month', month)
      set('q', q)
      return next
    }, { replace: true })
  }, [typeFilter, month, q, setParams])

  const filter = { type: typeFilter === 'all' ? undefined : typeFilter, month: month || undefined, q: q || undefined, need_id: needId }
  const { data, isPending, isError, isFetching, refetch } = useQuery({
    queryKey: ['transactions', 'page', page, filter],
    queryFn: () => fetchTransactionsPage(page, filter),
    placeholderData: (prev) => prev,
  })
  const items = Array.isArray(data?.data) ? data.data : []
  const last = data?.last_page ?? 1
  const go = (p: number) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  const needName = needs.data?.find((n) => n.id === needId)?.name ?? 'Kebutuhan'
  const active = [
    q && { key: 'q', label: `"${q}"`, clear: () => { setSearch(''); setQ(''); setPage(1) } },
    typeFilter !== 'all' && { key: 'type', label: typeLabel[typeFilter], clear: () => { setTypeFilter('all'); setPage(1) } },
    month && { key: 'month', label: monthLabel(month), clear: () => { setMonth(''); setPage(1) } },
    needId !== undefined && { key: 'need', label: needName, clear: () => { setParams((prev) => { const n = new URLSearchParams(prev); n.delete('need_id'); return n }, { replace: true }); setPage(1) } },
  ].filter(Boolean) as { key: string; label: string; clear: () => void }[]
  const reset = () => {
    setSearch(''); setQ(''); setTypeFilter('all'); setMonth(''); setPage(1)
    setParams((prev) => { const n = new URLSearchParams(prev); n.delete('need_id'); return n }, { replace: true })
  }

  return (
    <>
      <PageTitle title="Semua riwayat" hint="Semua transaksi yang tercatat" />
      <p className="hint">Hanya transaksi. Perpindahan uang antar kantong ada di <Link to="/log">Log perpindahan</Link>.</p>
      <section className="filters" aria-label="Saring riwayat">
        <TextField label="Cari catatan" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Segmented
          label="Jenis"
          value={typeFilter}
          onChange={(v) => { setTypeFilter(v); setPage(1) }}
          options={[{ id: 'all', label: 'Semua' }, { id: 'token', label: 'Token' }, { id: 'expense', label: 'Keluar' }, { id: 'income', label: 'Masuk' }, { id: 'transfer', label: 'Pindah' }]}
        />
        <MonthStepper label="Bulan kejadian" value={month} onChange={(v) => { setMonth(v); setPage(1) }} />
      </section>
      {active.length > 0 && (
        <div className="active-filters" role="group" aria-label="Filter aktif">
          {active.map((a) => (
            <button key={a.key} type="button" className="chip-btn removable" onClick={a.clear} aria-label={`Hapus filter ${a.label}`}>
              {a.label}<Icon name="close" />
            </button>
          ))}
          <button type="button" className="chip-btn reset" onClick={reset}>Reset</button>
        </div>
      )}
      <section aria-label="Daftar transaksi" className="section-group" data-busy={isFetching ? '' : undefined}>
        {isPending ? (
          <SkeletonRows />
        ) : isError ? (
          <ErrorState onRetry={() => refetch()} retrying={isFetching} />
        ) : items.length === 0 ? (
          active.length > 0 ? (
            <EmptyState icon="clock" title="Tidak ada transaksi yang cocok" hint="Ubah atau hapus filter untuk melihat lebih banyak.">
              <button type="button" className="btn soft" onClick={reset}>Reset filter</button>
            </EmptyState>
          ) : (
            <Empty />
          )
        ) : (
          <TxnList key={`${page}-${typeFilter}-${month}-${q}-${needId}`} items={items} />
        )}
      </section>
      {last > 1 && (
        <nav className="pager" aria-label="Halaman riwayat">
          <button type="button" className="btn small soft" disabled={page <= 1} onClick={() => go(page - 1)}>Sebelumnya</button>
          <span className="hint">{page} / {last}</span>
          <button type="button" className="btn small soft" disabled={page >= last} onClick={() => go(page + 1)}>Berikutnya</button>
        </nav>
      )}
    </>
  )
}