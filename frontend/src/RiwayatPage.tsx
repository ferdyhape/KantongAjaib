import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { fetchTransactionsPage, type Txn } from './api'
import { Empty, SkeletonRows, TxnList } from './Riwayat'
import { Segmented, TextField } from './ui'

type Jenis = 'semua' | Txn['type']

export default function RiwayatPage() {
  const [page, setPage] = useState(1)
  const [params] = useSearchParams()
  const initType = params.get('type') as Jenis | null
  const [jenis, setJenis] = useState<Jenis>(initType ?? 'semua')
  const [month, setMonth] = useState(params.get('month') ?? '')
  const [search, setSearch] = useState(params.get('q') ?? '')
  const [q, setQ] = useState((params.get('q') ?? '').trim())

  useEffect(() => {
    const t = setTimeout(() => { setQ(search.trim()); setPage(1) }, 350)
    return () => clearTimeout(t)
  }, [search])

  const needId = Number(params.get('need_id')) || undefined
  const filter = { type: jenis === 'semua' ? undefined : jenis, month: month || undefined, q: q || undefined, need_id: needId }
  const { data, isPending, isFetching } = useQuery({
    queryKey: ['transactions', 'page', page, filter],
    queryFn: () => fetchTransactionsPage(page, filter),
    placeholderData: (prev) => prev,
  })
  const items = Array.isArray(data?.data) ? data.data : []
  const last = data?.last_page ?? 1
  const go = (p: number) => { setPage(p); window.scrollTo({ top: 0, behavior: 'smooth' }) }

  return (
    <>
      <h1 className="sr-only">Semua riwayat</h1>
      <section className="filters" aria-label="Saring riwayat">
        <TextField label="Cari judul atau catatan" type="search" value={search} onChange={(e) => setSearch(e.target.value)} />
        <Segmented
          label="Jenis"
          value={jenis}
          onChange={(v) => { setJenis(v); setPage(1) }}
          options={[{ id: 'semua', label: 'Semua' }, { id: 'token', label: 'Token' }, { id: 'keluar', label: 'Keluar' }, { id: 'masuk', label: 'Masuk' }, { id: 'pindah', label: 'Pindah' }]}
        />
        <TextField label="Bulan kejadian" type="month" value={month} onChange={(e) => { setMonth(e.target.value); setPage(1) }} />
      </section>
      <section aria-label="Daftar transaksi" className="hari" data-busy={isFetching ? '' : undefined}>
        {isPending ? <SkeletonRows /> : items.length === 0 ? <Empty /> : <TxnList key={`${page}-${jenis}-${month}-${q}-${needId}`} items={items} />}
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