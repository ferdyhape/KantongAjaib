import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { fetchBills, fetchNeeds, fetchPockets, fetchTransactionsPage } from '@/api/api'
import Icon from '@/components/Icon'
import { PocketLogSection } from '@/features/log/LogList'
import { Chip, EmptyState, ErrorState } from '@/components/ui'
import { TxnList } from '@/features/transactions/TxnList'
import { rp } from '@/lib/money'
import { NeedDetailSkeleton } from '@/components/Skeletons'
import { FreqChip, freqStatus } from './FreqInfo'

const dayLabel = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })

export default function NeedDetailPage() {
  const id = Number(useParams().id)
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const bills = useQuery({ queryKey: ['bills'], queryFn: fetchBills })
  const txns = useQuery({ queryKey: ['transactions', 'page', 1, { need_id: id }], queryFn: () => fetchTransactionsPage(1, { need_id: id }) })

  if (needs.isPending || txns.isPending || pockets.isPending || bills.isPending) return <NeedDetailSkeleton />
  if (needs.isError) return <ErrorState onRetry={() => needs.refetch()} retrying={needs.isFetching} />
  const need = needs.data?.find((n) => n.id === id)
  if (!need) {
    return (
      <EmptyState icon="tag" title="Kebutuhan tidak ditemukan" hint="Kebutuhan ini mungkin sudah dihapus atau tautannya keliru.">
        <Link to="/needs" className="btn soft">Kelola kebutuhan<Icon name="chev" /></Link>
      </EmptyState>
    )
  }

  const pocket = pockets.data?.find((p) => p.kind === 'token' && p.name === need.name && !p.archived)
  const bill = bills.data?.bills.find((b) => b.need_id === id)
  const freq = freqStatus(need)
  const items = Array.isArray(txns.data?.data) ? txns.data.data : []

  return (
    <>
      <section className="balance" aria-label={need.name}>
        <div>
          <p className="lbl">{need.name}</p>
          <h1 className="amt">{rp(pocket ? pocket.balance : need.token_value)}</h1>
          <p className="hint">{pocket ? `Saldo kantong · 1 token = ${rp(need.token_value)}` : `1 token = ${rp(need.token_value)}`}</p>
        </div>
        <div className="acts">
          <Link to="/allotment" className="act"><i><Icon name="wallet" /></i>Jatah</Link>
          <Link to="/needs" className="act"><i><Icon name="gear" /></i>Kelola</Link>
        </div>
      </section>

      <section aria-labelledby="h-info" className="section-group">
        <div className="sec-head"><h2 id="h-info">Rincian</h2></div>
        <dl className="detail">
          <dt>Jenis</dt><dd>{need.type === 'fixed' ? 'Biaya tetap' : 'Fleksibel'}</dd>
          {need.pay_method && (<><dt>Pembayaran</dt><dd>{need.pay_method === 'direct' ? 'Langsung' : 'Lewat token'}</dd></>)}
          {need.estimate && (<><dt>Perkiraan</dt><dd>{rp(need.estimate)}</dd></>)}
          {freq && (
            <>
              <dt>Frekuensi</dt>
              <dd className="stack">
                <span>{freq.label}</span>
                <FreqChip need={need} />
              </dd>
            </>
          )}
          {bill && (
            <>
              <dt>Tagihan</dt>
              <dd className="stack">
                <Link to={bill.paid ? '/bills' : `/bills?pay=${bill.need_id}`}>{bill.paid ? `Dibayar ${bill.paid_on ? dayLabel(bill.paid_on) : ''}` : `Jatuh tempo ${dayLabel(bill.due_on)}`}</Link>
                <Chip tone={bill.paid ? 'accent' : bill.days_left < 0 ? 'bad' : 'warn'}>{bill.paid ? 'Dibayar' : bill.days_left < 0 ? 'Terlambat' : 'Belum'}</Chip>
              </dd>
            </>
          )}
        </dl>
      </section>

      <section aria-labelledby="h-trx" className="section-group">
        <div className="sec-head"><h2 id="h-trx">Transaksi terakhir</h2></div>
        {txns.isError ? (
          <ErrorState onRetry={() => txns.refetch()} retrying={txns.isFetching} title="Transaksi gagal dimuat" />
        ) : items.length === 0 ? (
          <EmptyState compact icon="clock" title="Belum ada transaksi" hint="Transaksi untuk kebutuhan ini akan muncul di sini." />
        ) : (
          <TxnList items={items.slice(0, 4)} />
        )}
        {items.length > 0 && <Link to={`/history?need_id=${id}`} className="btn wide soft">Lihat semua<Icon name="chev" /></Link>}
      </section>

      {pocket && <PocketLogSection pocketId={pocket.id} title="Mutasi kantong" />}
    </>
  )
}
