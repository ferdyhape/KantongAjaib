import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { fetchTransactionsPage } from './api'
import { Empty, SkeletonRows, TxnList } from './Riwayat'

export default function RiwayatPage() {
  const [page, setPage] = useState(1)
  const { data, isPending, isFetching } = useQuery({
    queryKey: ['transactions', 'page', page],
    queryFn: () => fetchTransactionsPage(page),
    placeholderData: (prev) => prev,
  })
  const items = Array.isArray(data?.data) ? data.data : []
  const last = data?.last_page ?? 1

  return (
    <>
      <h1 className="sr-only">Semua riwayat</h1>
      <section aria-label="Daftar transaksi" className="hari" data-busy={isFetching ? '' : undefined}>
        {isPending ? <SkeletonRows n={6} /> : items.length === 0 ? <Empty /> : <TxnList key={page} items={items} />}
      </section>
      {last > 1 && (
        <nav className="pager" aria-label="Halaman riwayat">
          <button type="button" className="btn small soft" disabled={page <= 1} onClick={() => setPage(page - 1)}>Sebelumnya</button>
          <span className="hint">{page} / {last}</span>
          <button type="button" className="btn small soft" disabled={page >= last} onClick={() => setPage(page + 1)}>Berikutnya</button>
        </nav>
      )}
    </>
  )
}