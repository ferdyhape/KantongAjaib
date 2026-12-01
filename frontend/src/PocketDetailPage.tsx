import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { fetchPocketLogs, fetchPockets } from './api'
import Icon from './Icon'
import { Chip, EmptyState, ErrorState, Sheet } from './ui'
import { rp } from './money'
import { palet, tone } from './theme'
import { PocketDetailSkeleton } from './Skeletons'
import { SavingForm, TransferForm } from './TabunganPage'

const when = (iso: string) => new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })

export default function PocketDetailPage() {
  const id = Number(useParams().id)
  const pockets = useQuery({ queryKey: ['pockets'], queryFn: fetchPockets })
  const logs = useQuery({ queryKey: ['pockets', id, 'logs'], queryFn: () => fetchPocketLogs(id) })
  const [dialog, setDialog] = useState<'edit' | 'transfer' | null>(null)

  if (pockets.isPending) return <PocketDetailSkeleton />
  if (pockets.isError) return <ErrorState onRetry={() => pockets.refetch()} retrying={pockets.isFetching} />
  const p = pockets.data?.find((x) => x.id === id && x.kind === 'tabungan')
  if (!p) {
    return (
      <EmptyState icon="bag" title="Pecahan tidak ditemukan" hint="Pecahan ini mungkin sudah diarsipkan atau tautannya keliru.">
        <Link to="/tabungan" className="btn soft">Kembali ke Tabungan<Icon name="chev" /></Link>
      </EmptyState>
    )
  }

  const target = p.target ? Number(p.target) : 0
  const pct = target > 0 ? Math.min(100, Math.max(0, (Number(p.balance) / target) * 100)) : 0
  const close = () => setDialog(null)

  return (
    <>
      <section className="balance" aria-label={p.name}>
        <div>
          <p className="lbl">{p.name}</p>
          <p className="amt">{rp(p.balance)}</p>
          <p className="hint">
            {target > 0 ? `${Math.round(pct)}% dari target ${rp(target)}` : 'Tanpa target'}
          </p>
          {p.is_default_loan && <p className="hint"><Chip tone="accent">Pinjaman bawaan</Chip></p>}
        </div>
        <div className="acts">
          {!p.archived && <button type="button" className="act" onClick={() => setDialog('transfer')}><i><Icon name="swap" /></i>Pindah</button>}
          <button type="button" className="act" onClick={() => setDialog('edit')}><i><Icon name="gear" /></i>Ubah</button>
        </div>
      </section>

      <section aria-labelledby="h-mutasi" className="hari">
        <div className="sec-head"><h2 id="h-mutasi">Mutasi terakhir</h2></div>
        {logs.isPending ? null : logs.isError ? (
          <ErrorState onRetry={() => logs.refetch()} retrying={logs.isFetching} title="Mutasi gagal dimuat" />
        ) : (logs.data ?? []).length === 0 ? (
          <EmptyState compact icon="clock" title="Belum ada mutasi" hint="Setiap dana masuk dan keluar pecahan ini tercatat di sini." />
        ) : (
          <ul className="rows">
            {logs.data!.map((l, n) => {
              const inn = l.direction === 'in'
              const body = (
                <>
                  <strong>{l.reason}</strong>
                  <small>{when(l.occurred_at)}</small>
                </>
              )
              return (
                <li key={l.id} className="row" style={tone(inn ? 'var(--good)' : palet[n % palet.length])}>
                  <span className="tile-ic"><Icon name={inn ? 'coin' : 'up'} /></span>
                  {l.transaction_id ? <Link to={`/riwayat/${l.transaction_id}`} className="row-main row-link">{body}</Link> : <span className="row-main">{body}</span>}
                  <b className="row-amt">{inn ? '+' : '-'}{rp(l.amount)}</b>
                </li>
              )
            })}
          </ul>
        )}
      </section>

      {dialog === 'edit' && <Sheet title="Ubah pecahan" onClose={close}><SavingForm saving={p} onDone={close} /></Sheet>}
      {dialog === 'transfer' && <Sheet title="Pindah dana" onClose={close}><TransferForm pockets={pockets.data ?? []} from={p.id} onDone={close} /></Sheet>}
    </>
  )
}
