import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { fetchBills, fetchNeeds, fetchTransactionsPage } from '@/api/api'
import Icon from '@/components/Icon'
import { rp } from '@/lib/money'
import { TxnList } from './TxnList'
import { EmptyState, PageTitle, TextField } from '@/components/ui'

const has = (text: string, q: string) => text.toLowerCase().includes(q.toLowerCase())

export default function SearchPage() {
  const [text, setText] = useState('')
  const [q, setQ] = useState('')
  useEffect(() => {
    const t = setTimeout(() => setQ(text.trim()), 300)
    return () => clearTimeout(t)
  }, [text])

  const needsQ = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const billsQ = useQuery({ queryKey: ['bills'], queryFn: fetchBills })
  const txnQ = useQuery({
    queryKey: ['transactions', 'page', 1, { q }],
    queryFn: () => fetchTransactionsPage(1, { q }),
    enabled: q !== '',
  })

  const needs = q ? (needsQ.data ?? []).filter((n) => !n.archived && has(n.name, q)) : []
  const bills = q ? (billsQ.data?.bills ?? []).filter((b) => has(b.name, q)) : []
  const txns = q && Array.isArray(txnQ.data?.data) ? txnQ.data.data : []
  const empty = q !== '' && !txnQ.isPending && needs.length + bills.length + txns.length === 0

  return (
    <>
      <PageTitle title="Cari" hint="Temukan catatan dengan cepat" />
      <TextField label="Cari transaksi, kebutuhan, tagihan" type="search" autoFocus value={text} onChange={(e) => setText(e.target.value)} />
      {empty && <EmptyState icon="clock" title="Tidak ada yang cocok" hint="Coba kata lain, mis. nama kebutuhan atau isi catatan." />}
      {needs.length > 0 && (
        <section aria-labelledby="h-search-needs" className="section-group">
          <div className="sec-head"><h2 id="h-search-needs">Kebutuhan</h2></div>
          <div className="rows">
            {needs.map((n) => (
              <Link key={n.id} to={`/needs/${n.id}`} className="link-row">
                <span className="tile-ic sm"><Icon name="coin" /></span>
                <span className="row-main"><strong>{n.name}</strong><small>{rp(Number(n.token_value))}/token</small></span>
                <Icon name="chev" />
              </Link>
            ))}
          </div>
        </section>
      )}
      {bills.length > 0 && (
        <section aria-labelledby="h-search-bills" className="section-group">
          <div className="sec-head"><h2 id="h-search-bills">Tagihan bulan ini</h2></div>
          <div className="rows">
            {bills.map((b) => (
              <Link key={b.need_id} to={b.paid ? '/bills' : `/bills?pay=${b.need_id}`} className="link-row">
                <span className="tile-ic sm"><Icon name="calendar" /></span>
                <span className="row-main"><strong>{b.name}</strong><small>{b.paid ? 'Sudah dibayar' : 'Belum dibayar, ketuk untuk bayar'}</small></span>
                <Icon name="chev" />
              </Link>
            ))}
          </div>
        </section>
      )}
      {txns.length > 0 && (
        <section aria-labelledby="h-search-history" className="section-group">
          <div className="sec-head">
            <h2 id="h-search-history">Transaksi</h2>
            <Link to={`/history?q=${encodeURIComponent(q)}`}>Lihat semua</Link>
          </div>
          <TxnList key={q} items={txns} />
        </section>
      )}
    </>
  )
}
