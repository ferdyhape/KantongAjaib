import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useOutletContext, useParams } from 'react-router-dom'
import { ApiError, fetchNeeds, fetchTransaction, reverseTransaction, type Txn } from '@/api/api'
import type { ShellContext } from '@/app/Shell'
import type { RecordPreset } from './RecordSheet'
import Icon from '@/components/Icon'
import { useToast } from '@/components/Toast'
import { Chip, EmptyState, ErrorState } from '@/components/ui'
import { rp } from '@/lib/money'
import { TransactionDetailSkeleton } from '@/components/Skeletons'

/** Bahan sheet Catat untuk "Catat lagi" (S07): jenis, kebutuhan/kategori, jumlah, catatan; tanggal selalu hari ini. */
const TYPE_LABEL: Record<string, string> = { income: 'Pemasukan', expense: 'Pengeluaran', token: 'Token', transfer: 'Pindah' }

function again(t: Txn): RecordPreset | null {
  if (t.reversed_at) return null
  const note = t.note ?? undefined
  if (t.type === 'token' && t.need_id) return { kind: 'token', needId: t.need_id, tokens: t.tokens || 1, note }
  if ((t.type === 'income' || t.type === 'expense') && !t.need_id) {
    return { kind: t.type, amount: String(Number(t.amount)), categoryId: t.category_id ?? undefined, note }
  }
  return null
}

const dateLabel = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })

export default function TransactionDetailPage() {
  const id = Number(useParams().id)
  const { openRecord } = useOutletContext<ShellContext>()
  const qc = useQueryClient()
  const toast = useToast()
  const tx = useQuery({ queryKey: ['transactions', 'one', id], queryFn: () => fetchTransaction(id) })
  const needs = useQuery({ queryKey: ['needs'], queryFn: fetchNeeds })
  const cancel = useMutation({
    meta: { success: 'Transaksi dibatalkan' },
    mutationFn: () => reverseTransaction(id),
    onSuccess: () => {
      for (const key of ['pockets', 'transactions', 'loans', 'bills']) qc.invalidateQueries({ queryKey: [key] })
    },
  })

  if (tx.isError) {
    const missing = tx.error instanceof ApiError && tx.error.status === 404
    return missing ? (
      <EmptyState icon="clock" title="Transaksi tidak ditemukan" hint="Transaksi ini mungkin sudah tidak ada atau tautannya keliru.">
        <Link to="/history" className="btn soft">Kembali ke Riwayat<Icon name="chev" /></Link>
      </EmptyState>
    ) : (
      <ErrorState onRetry={() => tx.refetch()} retrying={tx.isFetching} />
    )
  }
  if (!tx.data || needs.isPending) return <TransactionDetailSkeleton />
  const t = tx.data
  const need = needs.data?.find((n) => n.id === t.need_id)
  const share = async () => {
    const text = `${t.title} · ${rp(t.type === 'token' ? t.paid : t.amount)} · ${dateLabel(t.occurred_on)}${need ? ` · ${need.name}` : ''}`
    try {
      if (navigator.share) await navigator.share({ title: t.title, text })
      else { await navigator.clipboard.writeText(text); toast({ text: 'Ringkasan disalin' }) }
    } catch { /* dibatalkan pengguna */ }
  }

  return (
    <>
      <section className="balance" aria-label="Ringkasan transaksi">
        <div>
          <p className="lbl">{dateLabel(t.occurred_on)}{t.backdated && ' (susulan)'}</p>
          <h1 className="amt">{rp(t.type === 'token' ? t.paid : t.amount)}</h1>
          <p className="hint">{t.title}{t.reversed_at && <> <Chip tone="warn">Dibatalkan</Chip></>}</p>
        </div>
      </section>
      <section aria-labelledby="h-details" className="section-group">
        <div className="sec-head"><h2 id="h-details">Rincian</h2></div>
        <dl className="detail">
          <dt>Jenis</dt><dd>{TYPE_LABEL[t.type] ?? t.type}</dd>
          <dt>Dibayar</dt><dd>{rp(t.paid)}</dd>
          {Number(t.change) > 0 && (<><dt>Kembalian</dt><dd>{rp(t.change)}</dd></>)}
          {Number(t.shortfall) > 0 && (<><dt>Ditutup dari kantong lain</dt><dd>{rp(t.shortfall)}</dd></>)}
          {t.note && (<><dt>Catatan</dt><dd>{t.note}</dd></>)}
          {need && (<><dt>Kebutuhan</dt><dd><Link to={`/needs/${need.id}`}>{need.name}</Link></dd></>)}
        </dl>
      </section>
      {cancel.error && <p className="error" role="alert">{cancel.error.message}</p>}
      <div className="detail-actions">
        {again(t) && (
          <button className="btn wide" type="button" onClick={() => openRecord(again(t)!)}>
            Catat lagi
          </button>
        )}
        <button className="btn wide soft" type="button" onClick={share}>
          Bagikan
        </button>
        {t.reversed_at ? (
          <p className="hint">Transaksi ini sudah dibatalkan.</p>
        ) : (
          <button className="btn wide soft" type="button" aria-busy={cancel.isPending} disabled={cancel.isPending} onClick={() => cancel.mutate()}>
            Batalkan transaksi
          </button>
        )}
      </div>
    </>
  )
}
