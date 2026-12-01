import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { fetchNeeds, fetchTransaction, reverseTransaction } from './api'
import { Chip } from './ui'
import { rp } from './money'
import { TransactionDetailSkeleton } from './Skeletons'

const dateLabel = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export default function TransactionDetailPage() {
  const id = Number(useParams().id)
  const qc = useQueryClient()
  const tx = useQuery({ queryKey: ['transactions', 'one', id], queryFn: () => fetchTransaction(id) })
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const cancel = useMutation({
    mutationFn: () => reverseTransaction(id),
    onSuccess: () => {
      for (const key of ['pockets', 'transactions', 'loans', 'bills']) qc.invalidateQueries({ queryKey: [key] })
    },
  })

  if (tx.isError) return <p className="hint">Transaksi tidak ditemukan.</p>
  if (!tx.data) return <TransactionDetailSkeleton />
  const t = tx.data
  const need = needs.data?.find((n) => n.id === t.need_id)

  return (
    <>
      <section className="balance" aria-label="Ringkasan transaksi">
        <div>
          <p className="lbl">{dateLabel(t.occurred_on)}{t.backdated && ' (susulan)'}</p>
          <h1 className="amt">{rp(t.type === 'token' ? t.paid : t.amount)}</h1>
          <p className="hint">{t.title}{t.reversed_at && <> <Chip tone="warn">Dibatalkan</Chip></>}</p>
        </div>
      </section>
      <section aria-labelledby="h-rinci" className="hari">
        <div className="sec-head"><h2 id="h-rinci">Rincian</h2></div>
        <dl className="detail">
          <dt>Jenis</dt><dd>{t.type}</dd>
          <dt>Dibayar</dt><dd>{rp(t.paid)}</dd>
          {Number(t.change) > 0 && (<><dt>Kembalian</dt><dd>{rp(t.change)}</dd></>)}
          {Number(t.shortfall) > 0 && (<><dt>Ditutup dari kantong lain</dt><dd>{rp(t.shortfall)}</dd></>)}
          {t.note && (<><dt>Catatan</dt><dd>{t.note}</dd></>)}
          {need && (<><dt>Kebutuhan</dt><dd><Link to={`/riwayat?need_id=${need.id}`}>{need.name}</Link></dd></>)}
        </dl>
      </section>
      {cancel.error && <p className="error" role="alert">{cancel.error.message}</p>}
      {t.reversed_at ? (
        <p className="hint">Transaksi ini sudah dibatalkan.</p>
      ) : (
        <button className="btn wide soft" type="button" disabled={cancel.isPending} onClick={() => cancel.mutate()}>
          Batalkan transaksi
        </button>
      )}
    </>
  )
}
