import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { fetchBills, fetchNeeds, fetchPockets, fetchTransactionsPage } from './api'
import Icon from './Icon'
import { PocketLogSection } from './LogList'
import { Chip, EmptyState, ErrorState } from './ui'
import { TxnList } from './Riwayat'
import { rp } from './money'
import { KebutuhanDetailSkeleton } from './Skeletons'
import { FreqChip, freqStatus } from './FreqInfo'

const dayLabel = (iso: string) => new Date(`${iso}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })

export default function KebutuhanDetailPage() {
  const id = Number(useParams().id)
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const bills = useQuery({ queryKey: ['bills'], queryFn: fetchBills })
  const txns = useQuery({ queryKey: ['transactions', 'page', 1, { need_id: id }], queryFn: () => fetchTransactionsPage(1, { need_id: id }) })

  if (needs.isPending || txns.isPending || pockets.isPending || bills.isPending) return <KebutuhanDetailSkeleton />
  if (needs.isError) return <ErrorState onRetry={() => needs.refetch()} retrying={needs.isFetching} />
  const need = needs.data?.find((n) => n.id === id)
  if (!need) {
    return (
      <EmptyState icon="tag" title="Kebutuhan tidak ditemukan" hint="Kebutuhan ini mungkin sudah dihapus atau tautannya keliru.">
        <Link to="/kebutuhan" className="btn soft">Kelola kebutuhan<Icon name="chev" /></Link>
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
          <Link to="/jatah" className="act"><i><Icon name="wallet" /></i>Jatah</Link>
          <Link to="/kebutuhan" className="act"><i><Icon name="gear" /></i>Kelola</Link>
        </div>
      </section>

      <section aria-labelledby="h-info" className="hari">
        <div className="sec-head"><h2 id="h-info">Rincian</h2></div>
        <dl className="detail">
          <dt>Jenis</dt><dd>{need.type === 'tetap' ? 'Biaya tetap' : 'Fleksibel'}</dd>
          {need.pay_method && (<><dt>Pembayaran</dt><dd>{need.pay_method === 'langsung' ? 'Langsung' : 'Lewat token'}</dd></>)}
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
                <Link to={bill.paid ? '/tagihan' : `/tagihan?bayar=${bill.need_id}`}>{bill.paid ? `Dibayar ${bill.paid_on ? dayLabel(bill.paid_on) : ''}` : `Jatuh tempo ${dayLabel(bill.due_on)}`}</Link>
                <Chip tone={bill.paid ? 'accent' : bill.days_left < 0 ? 'bad' : 'warn'}>{bill.paid ? 'Dibayar' : bill.days_left < 0 ? 'Terlambat' : 'Belum'}</Chip>
              </dd>
            </>
          )}
        </dl>
      </section>

      <section aria-labelledby="h-trx" className="hari">
        <div className="sec-head"><h2 id="h-trx">Transaksi terakhir</h2></div>
        {txns.isError ? (
          <ErrorState onRetry={() => txns.refetch()} retrying={txns.isFetching} title="Transaksi gagal dimuat" />
        ) : items.length === 0 ? (
          <EmptyState compact icon="clock" title="Belum ada transaksi" hint="Transaksi untuk kebutuhan ini akan muncul di sini." />
        ) : (
          <TxnList items={items.slice(0, 4)} />
        )}
        {items.length > 0 && <Link to={`/riwayat?need_id=${id}`} className="btn wide soft">Lihat semua<Icon name="chev" /></Link>}
      </section>

      {pocket && <PocketLogSection pocketId={pocket.id} title="Mutasi kantong" />}
    </>
  )
}
