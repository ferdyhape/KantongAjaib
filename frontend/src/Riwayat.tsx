import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Fragment, useState } from 'react'
import { Link, useOutletContext } from 'react-router-dom'
import type { ShellContext } from './Shell'
import { fetchTransactions, reverseTransaction, type Txn } from './api'
import Icon, { type IconName } from './Icon'
import { TxnListSkeleton } from './Skeletons'
import { Chip, Sheet } from './ui'
import { rp } from './money'
import { tone } from './theme'


const look: Record<Txn['type'], { icon: IconName; color: string; sign: -1 | 1 }> = {
  token: { icon: 'tag', color: 'var(--accent)', sign: -1 },
  keluar: { icon: 'up', color: 'var(--bad)', sign: -1 },
  masuk: { icon: 'coin', color: 'var(--good)', sign: 1 },
  pindah: { icon: 'swap', color: 'var(--accent)', sign: -1 },
}

const dateLabel = (d: string) =>
  new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })

const dayHead = (d: string) => {
  const diff = Math.round((new Date(new Date().toLocaleDateString('sv-SE')).getTime() - new Date(d).getTime()) / 86400000)
  if (diff === 0) return 'Hari ini'
  if (diff === 1) return 'Kemarin'
  return new Date(`${d}T00:00:00`).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })
}

function Detail({ tx, onClose }: { tx: Txn; onClose: () => void }) {
  const qc = useQueryClient()
  const cancel = useMutation({
    mutationFn: () => reverseTransaction(tx.id),
    onSuccess: () => {
      for (const key of ['pockets', 'transactions', 'loans', 'bills']) qc.invalidateQueries({ queryKey: [key] })
      onClose()
    },
  })

  return (
    <Sheet title={tx.title} onClose={onClose}>
      <div className="sheet-form">
        <dl className="detail">
          <dt>Tanggal</dt>
          <dd>{dateLabel(tx.occurred_on)}{tx.backdated && ' (susulan)'}</dd>
          <dt>Dibayar</dt>
          <dd>{rp(tx.paid)}</dd>
          {Number(tx.change) > 0 && (<><dt>Kembalian</dt><dd>{rp(tx.change)}</dd></>)}
          {Number(tx.shortfall) > 0 && (<><dt>Ditutup dari kantong lain</dt><dd>{rp(tx.shortfall)}</dd></>)}
          {tx.note && (<><dt>Catatan</dt><dd>{tx.note}</dd></>)}
        </dl>
        {cancel.error && <p className="error" role="alert">{cancel.error.message}</p>}
        {tx.reversed_at ? (
          <p className="hint">Transaksi ini sudah dibatalkan.</p>
        ) : (
          <button className="btn wide soft" type="button" disabled={cancel.isPending} onClick={() => cancel.mutate()}>
            Batalkan transaksi
          </button>
        )}
      </div>
    </Sheet>
  )
}

export function TxnList({ items }: { items: Txn[] }) {
  const [open, setOpen] = useState<Txn | null>(null)
  return (
    <div className="stagger">
      {items.map((t, n) => {
        const v = look[t.type]
        const newDay = n === 0 || items[n - 1].occurred_on !== t.occurred_on
        return (
          <Fragment key={t.id}>
          {newDay && <h3 className="day-head">{dayHead(t.occurred_on)}</h3>}
          <button type="button" className="trx" style={{ ...tone(v.color), '--i': n } as React.CSSProperties} data-reversed={t.reversed_at ? '' : undefined} onClick={() => setOpen(t)}>
            <span className="ic"><Icon name={v.icon} /></span>
            <span className="ket">
              {t.title}
              <small>
                {dateLabel(t.occurred_on)}
                {t.reversed_at && <> <Chip tone="warn">Dibatalkan</Chip></>}
              </small>
            </span>
            <span className={v.sign > 0 ? 'jml masuk' : 'jml'}>{v.sign > 0 ? '+' : '-'}{rp(t.type === 'token' ? t.paid : t.amount)}</span>
          </button>
          </Fragment>
        )
      })}
      {open && <Detail tx={open} onClose={() => setOpen(null)} />}
    </div>
  )
}

export function Empty() {
  const { openCatat } = useOutletContext<ShellContext>()
  return (
    <div className="empty">
      <span className="tile-ic big"><Icon name="clock" /></span>
      <strong>Belum ada transaksi</strong>
      <p className="hint">Catat pemasukan atau pengeluaran pertamamu.</p>
      <button type="button" className="btn" onClick={openCatat}>Catat transaksi</button>
    </div>
  )
}

export function SkeletonRows() {
  return <TxnListSkeleton />
}

export default function Riwayat() {
  const { data, isPending } = useQuery({ queryKey: ['transactions'], queryFn: fetchTransactions })
  const all = Array.isArray(data) ? data : []

  if (isPending) return <SkeletonRows />
  if (all.length === 0) return <Empty />

  return (
    <>
      <TxnList items={all.slice(0, 5)} />
      {all.length > 5 && (
        <Link to="/riwayat" className="btn wide soft">Lihat semua riwayat</Link>
      )}
    </>
  )
}